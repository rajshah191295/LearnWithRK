/* AI & Machine Learning track — quiz + Try-it for every Foundations lesson (scenes-a..d.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "gradient-descent": {
    "quiz": [
      {
        "q": "<code>loss(w) = (w − 3)²</code> で w = −1 のとき、<code>grad(w)</code> はいくつですか？",
        "o": [
          "−8",
          "8",
          "16",
          "−4"
        ],
        "a": 0,
        "why": "grad(w) = 2·(w − 3) = 2·(−4) = −8。傾きが負ということは、w を増やすと損失が下がるので、下り坂は右方向です。"
      },
      {
        "q": "lr = 0.25 のとき、−1 から 1 ステップ進むと w はどこになりますか？",
        "o": [
          "−3",
          "0",
          "1",
          "2"
        ],
        "a": 2,
        "why": "w − lr·grad = −1 − 0.25·(−8) = −1 + 2 = 1。"
      },
      {
        "q": "学習率は 0.25 のままなのに、w = 3 に近づくとステップが小さくなります。なぜですか？",
        "o": [
          "コードが毎ステップ lr を下げているから",
          "ステップは lr × 勾配で、曲線が平らになるほど勾配が小さくなるから",
          "Python が小さな数を丸めるから",
          "学習中に損失関数が変わるから"
        ],
        "a": 1,
        "why": "最小値の近くでは傾きがほぼ 0 なので、lr × 傾きも小さくなります。収束に近づくほど降下が遅くなるのはこのためです。"
      },
      {
        "q": "この損失で lr = 1.0 にするとどうなりますか？",
        "o": [
          "1 ステップで w = 3 に到達する",
          "−1 と 7 の間を永遠に行き来する",
          "ゆっくり 3 に収束する",
          "w = 0 で止まる"
        ],
        "a": 1,
        "why": "w − 1.0·2(w − 3) = 6 − w なので、−1 → 7 → −1 … となります。損失は 16 のままです。ステップが大きすぎると谷を飛び越えてしまいます。"
      }
    ],
    "tryit": {
      "task": "w = −1 から始めて、レッスンの損失に対する <code>descend(lr, steps)</code> を書き、lr = 0.25、0.5、1.0、1.1 での経路を表示してください。それぞれの学習率で何が起きるかを説明しましょう。",
      "hint": "各ステップは <code>w = w - lr * grad(w)</code> です。経路が見えるように、すべての w をリストに保存します。",
      "solution": "def grad(w):\n    return 2 * (w - 3)\n\ndef descend(lr, steps=5, w=-1.0):\n    path = [w]\n    for _ in range(steps):\n        w = w - lr * grad(w)\n        path.append(round(w, 3))\n    return path\n\nfor lr in (0.25, 0.5, 1.0, 1.1):\n    print(lr, descend(lr))\n# 0.25 creeps in, 0.5 lands on 3 in one step,\n# 1.0 bounces -1 <-> 7, 1.1 runs away",
      "lang": "python"
    }
  },
  "linear-regression": {
    "quiz": [
      {
        "q": "コードの中で、<b>残差</b>とは何ですか？",
        "o": [
          "<code>pred − y</code>、直線と点の縦方向の差",
          "2 つの点の横方向の差",
          "傾き w",
          "学習率"
        ],
        "a": 0,
        "why": "残差はアニメーションの縦の破線です。MSE はその二乗の平均です。"
      },
      {
        "q": "開始時（w = 0、b = 0）の MSE が 23.83 なのはなぜですか？",
        "o": [
          "ランダムな初期値だから",
          "x の分散だから",
          "直線がどこでも 0 を予測するので、MSE は y² の平均 143 / 6 になるから",
          "y の値の合計だから"
        ],
        "a": 2,
        "why": "pred = 0 なら、どの残差も −y です。(9 + 4 + 16 + 25 + 25 + 64) / 6 = 143 / 6 ≈ 23.83。"
      },
      {
        "q": "<b>b</b> を更新する式はどれですか？",
        "o": [
          "<code>2 · mean(err · x)</code>",
          "<code>2 · mean(err)</code>",
          "<code>mean(y)</code>",
          "<code>err²</code>"
        ],
        "a": 1,
        "why": "MSE を b で微分すると 2·mean(err) になります。b はすべての予測を同じだけずらすからです。"
      },
      {
        "q": "最良の直線は y = 1.00·x + 1.00 で、MSE は 0.67 です。0 にならないのはなぜですか？",
        "o": [
          "勾配降下法の停止が早すぎた",
          "学習率が高すぎた",
          "更新式にバグがある",
          "点が 1 本の直線上に並んでいない。残りは直線では取り除けないノイズ"
        ],
        "a": 3,
        "why": "2000 回の更新後、直線は真の最小二乗解になっています。残った誤差はデータに由来するもので、学習のせいではありません。"
      }
    ],
    "tryit": {
      "task": "勾配降下法を使わずに、1 特徴量の閉形式の公式でレッスンの 6 点に対する最良の w と b を計算し、MSE を表示して、<code>np.polyfit</code> で答えを確かめてください。",
      "hint": "<code>w = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)²</code>、<code>b = ȳ − w·x̄</code>。",
      "solution": "import numpy as np\n\nx = np.array([1, 2, 3, 4, 5, 6])\ny = np.array([3, 2, 4, 5, 5, 8])\n\n# closed form for one feature\nw = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean()) ** 2).sum()\nb = y.mean() - w * x.mean()\nmse = ((w * x + b - y) ** 2).mean()\nprint(w, b, round(mse, 2))        # 1.0 1.0 0.67\n\nprint(np.polyfit(x, y, 1))        # [1. 1.]",
      "lang": "python"
    }
  },
  "knn": {
    "quiz": [
      {
        "q": "k-NN は学習時に何をしますか？",
        "o": [
          "勾配降下法で重みを当てはめる",
          "ラベル付きの点を保存するだけ",
          "決定木を作る",
          "点をクラスタにまとめる"
        ],
        "a": 1,
        "why": "k-NN は「怠惰な」学習器です：すべての計算（距離、並べ替え、投票）は、新しい点を分類するときに行われます。"
      },
      {
        "q": "クエリ (5, 4)、k = 3 のとき、票は青 2、琥珀 1 です。予測はどうなりますか？",
        "o": [
          "琥珀",
          "引き分け",
          "青",
          "予測なし、k が小さすぎる"
        ],
        "a": 2,
        "why": "k 個の最近傍の多数派ラベルが勝つので、この点は青に分類されます。"
      },
      {
        "q": "2 クラスのとき、<b>奇数</b>の k がよく使われるのはなぜですか？",
        "o": [
          "票の同数を避けられるから",
          "コードが速くなるから",
          "<code>math.dist</code> は奇数を必要とするから",
          "距離が小さくなるから"
        ],
        "a": 0,
        "why": "2 クラスで k が奇数なら、必ずどちらかのクラスの票が多くなります。"
      },
      {
        "q": "特徴量は年齢（20〜60 歳）と年収（2,000,000〜9,000,000 円）です。スケーリングしないと何が問題になりますか？",
        "o": [
          "年齢が距離を支配する",
          "年収が距離を支配し、年齢はほとんど影響しない",
          "問題ない。k-NN は単位を無視する",
          "k を大きくしなければならない"
        ],
        "a": 1,
        "why": "距離は生の差を足し合わせます。年収の差は数百万、年齢の差は数十です。先に特徴量を標準化しましょう。"
      }
    ],
    "tryit": {
      "task": "レッスンの 12 点を使って <code>knn(points, query, k, weighted)</code> を書いてください。(5, 4) に対して k = 1、3、5 のどれでも青になることを確認します。次に<b>距離で重み付けした</b>投票（各近傍が 1 / 距離の票を持つ）を加え、k = 5 で (5, 4.5) の答えがどう変わるかを見ます。",
      "hint": "<code>(distance, label)</code> のペアを並べ替え、先頭の k 個を残します。重み付き投票では、ラベルの合計に 1 ではなく <code>1 / d</code> を加えます。",
      "solution": "from collections import Counter\nimport math\n\nblue = [(1.5, 5.5), (2.5, 6.5), (3, 4.5), (4.2, 5.2), (2, 3.5), (1, 6.8)]\namber = [(7, 2.2), (7.5, 1.4), (8.4, 3), (6.5, 4.8), (8.6, 1.2), (7.6, 5.6)]\npoints = [(p, \"blue\") for p in blue] + [(p, \"amber\") for p in amber]\n\ndef knn(points, query, k=3, weighted=False):\n    near = sorted((math.dist(p, query), l) for p, l in points)[:k]\n    votes = Counter()\n    for d, l in near:\n        votes[l] += 1 / (d + 1e-9) if weighted else 1\n    return votes.most_common(1)[0][0]\n\nfor k in (1, 3, 5):\n    print(k, knn(points, (5, 4), k))           # blue each time\nprint(knn(points, (5, 4.5), 5),                 # amber: 3 far ambers outvote\n      knn(points, (5, 4.5), 5, weighted=True))  # blue: 2 close blues win",
      "lang": "python"
    }
  },
  "k-means": {
    "quiz": [
      {
        "q": "k-means が繰り返す 2 つのステップはどれですか？",
        "o": [
          "並べ替えと投票",
          "各点を最も近い重心に割り当て、各重心をその点群の平均へ動かす",
          "クラスタの分割と統合",
          "順伝播と逆伝播"
        ],
        "a": 1,
        "why": "割り当てには <code>d.argmin(axis=1)</code> を使い、更新には各グループの平均を使います。"
      },
      {
        "q": "レッスンのループはいつ止まりますか？",
        "o": [
          "毎回ちょうど 10 回の反復後",
          "損失が 0 になったとき",
          "2 つの重心が重なったとき",
          "新しい重心が古い重心と等しくなったとき（どの点もクラスタが変わらない）、または max_iter に達したとき"
        ],
        "a": 3,
        "why": "<code>np.allclose(new_C, C)</code> は何も動かなかったことを意味するので、それ以上反復しても何も変わりません。"
      },
      {
        "q": "初期の重心が違うと、結果が悪くなることがあります。一般的な対処法は何ですか？",
        "o": [
          "k-means++ で初期点を選び、何度か再実行して、慣性が最小の結果を残す",
          "常に k を大きくする",
          "平均のステップを省く",
          "先に点にラベルを付ける"
        ],
        "a": 0,
        "why": "k-means は局所最適解しか見つけません。賢い初期化と再実行を組み合わせれば、良い答えが得られる可能性が非常に高くなります。"
      },
      {
        "q": "k-means が苦手なデータはどれですか？",
        "o": [
          "同じくらいの大きさの丸い塊",
          "細長いクラスタやリング状のクラスタ",
          "ちょうど 3 つのクラスタ",
          "2 次元の点"
        ],
        "a": 1,
        "why": "中心までの距離で割り当てるので、まとまった、ほぼ丸いグループを前提としています。リングや細長い形には、DBSCAN など別の手法が必要です。"
      }
    ],
    "tryit": {
      "task": "レッスンの 17 点で k-means を 2 回実行してください。1 回はレッスンの初期重心から、もう 1 回は悪い初期値 <code>[[1, 7], [1.5, 6], [6, 2]]</code> からです。反復回数、最終的な重心、<b>慣性</b>（割り当てられた重心までの距離の二乗和）を表示します。どちらの実行が良いでしょうか？",
      "hint": "慣性は <code>((X - C[labels]) ** 2).sum()</code> です。同じ k なら小さいほど良い結果です。",
      "solution": "import numpy as np\n\nX = np.array([[1.5, 6], [2.2, 7], [1, 7.4], [2.6, 6.2], [1.8, 5.2], [3, 7.3],\n              [6.5, 6.8], [7.4, 7.5], [7.8, 6.4], [6.8, 5.8], [8.4, 7.2],\n              [4.6, 2], [5.4, 1.2], [6, 2.4], [4.8, 0.9], [5.8, 3.2], [4.2, 3]])\n\ndef kmeans(X, C, max_iter=10):\n    for it in range(max_iter):\n        labels = np.linalg.norm(X[:, None] - C, axis=2).argmin(axis=1)\n        new_C = np.array([X[labels == j].mean(axis=0) for j in range(len(C))])\n        if np.allclose(new_C, C):\n            break\n        C = new_C\n    inertia = ((X - C[labels]) ** 2).sum()\n    return labels, C, inertia, it + 1\n\nfor start in ([[1, 4], [4.4, 6.6], [7.6, 2]], [[1, 7], [1.5, 6], [6, 2]]):\n    labels, C, inertia, iters = kmeans(X, np.array(start, float))\n    print(iters, np.round(C, 2).tolist(), round(inertia, 1))",
      "lang": "python"
    }
  },
  "decision-tree": {
    "quiz": [
      {
        "q": "レッスンの木を使うと、晴れ、湿度は普通、風は強い、の予測はどうなりますか？",
        "o": [
          "いいえ",
          "はい",
          "風によって決まる",
          "曇り"
        ],
        "a": 1,
        "why": "天気 = 晴れ → 湿度を問う → 普通 → 葉「はい」。この経路では風は問われません。"
      },
      {
        "q": "<b>曇り</b>の日に、木はいくつ質問をしますか？",
        "o": [
          "0",
          "1",
          "2",
          "3"
        ],
        "a": 1,
        "why": "天気だけです。曇りの枝はそのまま葉「はい」へ進みます。"
      },
      {
        "q": "学習中、各ノードの質問はどのように選ばれますか？",
        "o": [
          "ランダムに",
          "アルファベット順で",
          "ラベルを最もよく分ける分割。たとえばジニ不純度が最小、または情報利得が最大のもの",
          "異なる値が最も多い特徴量"
        ],
        "a": 2,
        "why": "学習器は候補となる分割を試し、子グループが最も純粋になるものを残します。"
      },
      {
        "q": "すべての葉が純粋になるまで育てた木は、たいてい…",
        "o": [
          "過学習する。深さを制限するか枝刈りする",
          "未学習になる",
          "線形モデルになる",
          "すべての特徴量を無視する"
        ],
        "a": 0,
        "why": "純粋な葉は学習データのノイズを丸暗記してしまうことがあります。深さの制限、葉の最小サイズ、枝刈りが汎化を助けます。"
      }
    ],
    "tryit": {
      "task": "<code>gini(labels)</code> と <code>split_gini(groups)</code>（子グループのジニをサイズで重み付けしたもの）を書いてください。古典的なテニスのデータは Yes 9 件、No 5 件です。天気で分割すると、晴れ Yes 2 / No 3、曇り 4 / 0、雨 3 / 2 になります。分割前と分割後のジニを計算します。",
      "hint": "ジニ = 1 − Σ pᵢ²。各子をサンプル数に占める割合で重み付けします。",
      "solution": "from collections import Counter\n\ndef gini(labels):\n    n = len(labels)\n    return 1 - sum((c / n) ** 2 for c in Counter(labels).values())\n\ndef split_gini(groups):\n    n = sum(len(g) for g in groups)\n    return sum(len(g) / n * gini(g) for g in groups)\n\nplay = [\"Yes\"] * 9 + [\"No\"] * 5\nby_outlook = {\"Sunny\": [\"Yes\"] * 2 + [\"No\"] * 3,\n              \"Overcast\": [\"Yes\"] * 4,\n              \"Rain\": [\"Yes\"] * 3 + [\"No\"] * 2}\nprint(round(gini(play), 3))                           # 0.459\nprint(round(split_gini(list(by_outlook.values())), 3)) # 0.343",
      "lang": "python"
    }
  },
  "neural-network": {
    "quiz": [
      {
        "q": "各ニューロンは何を計算しますか？",
        "o": [
          "入力のうち最大のもの",
          "ランダムな数",
          "前の層の重み付き和にバイアスを足し、活性化をかけたもの",
          "すべての重みの平均"
        ],
        "a": 2,
        "why": "<code>z = W @ x + b</code>、続いて ReLU などの活性化。"
      },
      {
        "q": "ニューロン h2 の重み付き和は −0.09 です。ReLU は何を出力しますか？",
        "o": [
          "−0.09",
          "0",
          "0.09",
          "1"
        ],
        "a": 1,
        "why": "ReLU = max(0, z) なので、負の和はすべて 0 になります。"
      },
      {
        "q": "softmax は出力について何を保証しますか？",
        "o": [
          "足して 1 になる確率であること",
          "整数であること",
          "どんな大きさにもなりうること",
          "重みと等しいこと"
        ],
        "a": 0,
        "why": "softmax はスコアを指数関数にかけて正規化するので、出力は正で、合計は 1 になります。ここでは「cat」が 0.80 を得ます。"
      },
      {
        "q": "W1 の形は 4 × 3 で、入力は 3 つの値です。隠れ層のニューロンはいくつありますか？",
        "o": [
          "3",
          "2",
          "12",
          "4"
        ],
        "a": 3,
        "why": "W1 @ x は 3 つの入力を 4 つの出力に写します：隠れニューロン 1 つにつき W1 の 1 行です。"
      }
    ],
    "tryit": {
      "task": "解答の冒頭にある重みを使い、入力 x = [2, 1] に対して 2 → 3 → 2 ネットワークの順伝播をコードで書いてください。隠れ層の値、確率、予測クラスを表示します。ReLU によって無効になる隠れニューロンはどれですか？",
      "hint": "W1 = [[0.5, −1], [1, 0.5], [−0.5, 0.5]], b1 = [0, 0.1, 0], W2 = [[1, 1, −1], [−1, 0.5, 1]], b2 = [0, 0].",
      "solution": "import numpy as np\n\ndef relu(z):\n    return np.maximum(0, z)\n\ndef softmax(z):\n    e = np.exp(z - z.max())\n    return e / e.sum()\n\nW1 = np.array([[0.5, -1.0], [1.0, 0.5], [-0.5, 0.5]])\nb1 = np.array([0.0, 0.1, 0.0])\nW2 = np.array([[1.0, 1.0, -1.0], [-1.0, 0.5, 1.0]])\nb2 = np.array([0.0, 0.0])\n\nx = np.array([2.0, 1.0])\nh = relu(W1 @ x + b1)\ny = softmax(W2 @ h + b2)\nprint(h, np.round(y, 3), y.argmax())",
      "lang": "python"
    }
  },
  "backpropagation": {
    "quiz": [
      {
        "q": "ネットワークの予測は y = 0.50、目標は 1.0 です。二乗誤差の損失はいくつですか？",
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
        "q": "ここで <code>dy = 2·(y − t)</code> はいくつですか？",
        "o": [
          "1.0",
          "0.5",
          "−1.0",
          "−0.5"
        ],
        "a": 2,
        "why": "2·(0.50 − 1.0) = −1.0。負の符号は「y を増やせ」という意味です。"
      },
      {
        "q": "逆伝播で <code>(h &gt; 0)</code> を掛けるのはなぜですか？",
        "o": [
          "勾配を正規化するため",
          "ReLU の傾きは正の入力では 1、それ以外では 0 なので、無効になったユニットは勾配を通さないから",
          "ランダムなノイズを加えるため",
          "ニューロンの半分を落とすため"
        ],
        "a": 1,
        "why": "これは ReLU を通る連鎖律です。0 を出力したユニットは y に影響しなかったので、その重みには勾配が流れません。"
      },
      {
        "q": "レッスンでは、重みの勾配は何に等しいですか？",
        "o": [
          "その重み自体",
          "損失",
          "そこに届いた誤差 × その重みが前に運んだ値",
          "学習率"
        ],
        "a": 2,
        "why": "たとえば <code>dW2 = dy * h</code>：誤差に、そのエッジを流れた入力を掛けたものです。"
      }
    ],
    "tryit": {
      "task": "x = [1, 0.5]、目標 1.0、W1 = [[0.4, 0.2], [−0.2, 0.6]]、W2 = [0.5, 0.5] について、レッスンと同じように解析的な勾配 <code>dW1</code> を計算してください。次に 1 つの要素を<b>数値勾配</b>で確認します：W1[0, 0] をごく小さな eps だけずらし、損失がどう変わるかを測ります。",
      "hint": "数値勾配 ≈ (loss(W1 + eps) − loss(W1)) / eps。<code>dW1[0, 0]</code> と小数点以下 3 桁程度まで一致するはずです。",
      "solution": "import numpy as np\n\nx, t = np.array([1.0, 0.5]), 1.0\nW1 = np.array([[0.4, 0.2], [-0.2, 0.6]])\nW2 = np.array([0.5, 0.5])\n\ndef loss(W1, W2):\n    h = np.maximum(0, W1 @ x)\n    return (W2 @ h - t) ** 2\n\n# analytic gradients (as in the lesson)\nh = np.maximum(0, W1 @ x)\ny = W2 @ h\ndy = 2 * (y - t)\ndW2 = dy * h\ndz = dy * W2 * (h > 0)\ndW1 = np.outer(dz, x)\n\n# numeric check: nudge one weight by eps\neps = 1e-6\nW1p = W1.copy(); W1p[0, 0] += eps\nnum = (loss(W1p, W2) - loss(W1, W2)) / eps\nprint(round(y, 3), np.round(dW1, 3).tolist(), round(num, 3))",
      "lang": "python"
    }
  },
  "convolution": {
    "quiz": [
      {
        "q": "6 × 6 の画像、3 × 3 のカーネル、ストライド 1、パディングなし。出力のサイズはいくつですか？",
        "o": [
          "6 × 6",
          "4 × 4",
          "3 × 3",
          "2 × 2"
        ],
        "a": 1,
        "why": "各方向で n − k + 1 = 6 − 3 + 1 = 4。"
      },
      {
        "q": "位置 (0, 0) では、カーネルの下のピクセルがすべて 10 です。出力はいくつですか？",
        "o": [
          "0",
          "30",
          "10",
          "−30"
        ],
        "a": 0,
        "why": "各行は 10·1 + 10·0 + 10·(−1) = 0 なので、合計は 0 です。平らな領域にはエッジがありません。"
      },
      {
        "q": "エッジのある位置で出力が 30 になるのはなぜですか？",
        "o": [
          "カーネルが 9 ピクセルすべてを足し合わせるから",
          "+1 の列は明るいピクセル（10）を、−1 の列は暗いピクセル（0）を見るので、3 行 × 10 = 30",
          "ストライドが 3 だから",
          "画像が 10 でパディングされているから"
        ],
        "a": 1,
        "why": "左右の列が打ち消し合わなくなるので、エッジをまたぐ差が現れます。"
      },
      {
        "q": "<b>水平</b>のエッジを検出するカーネルはどれですか？",
        "o": [
          "同じカーネルを 90° 回転させたもの：行が [1, 1, 1]、[0, 0, 0]、[−1, −1, −1]",
          "すべて 1 のカーネル",
          "すべて 0 のカーネル",
          "同じカーネルでストライドを大きくしたもの"
        ],
        "a": 0,
        "why": "カーネルを回転させると、左右の列ではなく上下の行を比べるようになります。"
      }
    ],
    "tryit": {
      "task": "レッスンのループを <code>conv2d(img, k, stride, pad)</code> に拡張してください。ストライド 1、ストライド 2、パディング 1 の出力の形を確認し、ストライド 2 の結果を表示します。",
      "hint": "パディングは <code>np.pad(img, pad)</code> で行います。出力サイズ = (n + 2p − k) // s + 1 で、出力 (i, j) のパッチは (i·s, j·s) から始まります。",
      "solution": "import numpy as np\n\ndef conv2d(img, k, stride=1, pad=0):\n    img = np.pad(img, pad)\n    n, f = img.shape[0], k.shape[0]\n    m = (n - f) // stride + 1          # (n + 2p - f) / s + 1\n    out = np.zeros((m, m))\n    for i in range(m):\n        for j in range(m):\n            r, c = i * stride, j * stride\n            out[i, j] = np.sum(img[r:r+f, c:c+f] * k)\n    return out\n\nimg = np.array([[10, 10, 10, 0, 0, 0]] * 6)\nk = np.array([[1, 0, -1]] * 3)\nprint(conv2d(img, k).shape, conv2d(img, k, stride=2).shape,\n      conv2d(img, k, pad=1).shape)     # (4, 4) (2, 2) (6, 6)\nprint(conv2d(img, k, stride=2))",
      "lang": "python"
    }
  },
  "cnn-pipeline": {
    "quiz": [
      {
        "q": "28 × 28 × 1 の画像に <code>Conv2D(8, 3)</code> をかけると…",
        "o": [
          "28 × 28 × 8",
          "26 × 26 × 8",
          "26 × 26 × 1",
          "13 × 13 × 8"
        ],
        "a": 1,
        "why": "パディングなしでは 28 − 3 + 1 = 26 で、特徴マップはフィルタ 1 つにつき 1 枚なので 8 枚です。"
      },
      {
        "q": "26 × 26 × 8 に <code>MaxPooling2D(2)</code> をかけると…",
        "o": [
          "13 × 13 × 8",
          "24 × 24 × 8",
          "26 × 26 × 4",
          "13 × 13 × 4"
        ],
        "a": 0,
        "why": "プーリングは幅と高さを半分にし、チャネル数はそのままです。"
      },
      {
        "q": "<code>Flatten()</code> から出てくる数はいくつですか？",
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
        "q": "ここで <code>Dense(10)</code> の学習可能なパラメータはいくつですか？",
        "o": [
          "13,520",
          "13,530",
          "1,362",
          "10"
        ],
        "a": 1,
        "why": "入力 1352 × 出力 10 = 13,520 個の重みに、10 個のバイアスを足して 13,530。"
      }
    ],
    "tryit": {
      "task": "TensorFlow を使わずに、CNN を通る形とパラメータ数を追跡する小さな関数を書いてください：28 × 28 × 1 の入力に対して Conv2D(8, 3) → MaxPool(2) → Conv2D(16, 3) → MaxPool(2) → Flatten → Dense(10)。最終的な形、Flatten 後のサイズ、パラメータの合計を表示します。",
      "hint": "畳み込み層の重みは filters × (k × k × channels_in) 個で、さらにフィルタごとにバイアスが 1 つあります。プーリングにはパラメータがありません。",
      "solution": "def conv(shape, filters, k):\n    h, w, c = shape\n    params = filters * (k * k * c) + filters\n    return (h - k + 1, w - k + 1, filters), params\n\ndef pool(shape, p=2):\n    h, w, c = shape\n    return (h // p, w // p, c), 0\n\ndef dense(n_in, n_out):\n    return n_out * n_in + n_out\n\ns, p1 = conv((28, 28, 1), 8, 3)    # (26, 26, 8), 80\ns, _ = pool(s)                     # (13, 13, 8)\ns, p2 = conv(s, 16, 3)             # (11, 11, 16), 1168\ns, _ = pool(s)                     # (5, 5, 16)\nflat = s[0] * s[1] * s[2]          # 400\np3 = dense(flat, 10)               # 4010\nprint(s, flat, p1 + p2 + p3)       # 5258",
      "lang": "python"
    }
  },
  "word-embeddings": {
    "quiz": [
      {
        "q": "<b>コサイン類似度</b>は何を比べますか？",
        "o": [
          "2 つのベクトルの長さ",
          "2 つのベクトルの向き（両者のなす角）",
          "2 つの単語が出現する頻度",
          "2 つの単語のアルファベット順"
        ],
        "a": 1,
        "why": "cos = a·b / (|a|·|b|)。同じ向きのベクトルは、長さに関係なく 1 に近いスコアになります。"
      },
      {
        "q": "レッスンで king − man + woman に最も近い単語はどれですか？",
        "o": [
          "man",
          "king",
          "queen",
          "woman"
        ],
        "a": 2,
        "why": "オフセット king − man は「王族」を意味します。これを woman に足すと [6.2, 7.6] に着き、最も近いのは queen（0.997）です。"
      },
      {
        "q": "検索のとき、コードが king、man、woman をスキップするのはなぜですか？",
        "o": [
          "結果のベクトルはたいてい入力単語のどれかに最も近く、それでは役に立たない答えになるから",
          "語彙に含まれていないから",
          "時間を節約するため",
          "それらに対してはコサインが定義されないから"
        ],
        "a": 0,
        "why": "スキップしないと、アナロジーはしばしば「king」そのものを返します。入力単語を除外するのは標準的なやり方です。"
      },
      {
        "q": "word2vec は単語を空間にどう配置しますか？",
        "o": [
          "アルファベット順に",
          "1 単語ずつ手作業で",
          "単語の長さで",
          "周囲の単語から単語を予測するように学習し、似た文脈で使われる単語が近くに来るようにする"
        ],
        "a": 3,
        "why": "似た文脈に現れる単語は似たベクトルになります。「cat」と「dog」が近くに来るのはこのためです。"
      }
    ],
    "tryit": {
      "task": "レッスンのおもちゃのベクトルを使って、<code>nearest(v, skip, n)</code> と <code>analogy(a, b, c)</code>（「a に対する b は、c に対する何か？」）を書いてください。「pear」に最も近い 3 単語を表示し、man : king :: woman : ? を解きます。",
      "hint": "単語をコサイン類似度の高い順に並べます。アナロジーのベクトルは <code>E[b] − E[a] + E[c]</code> です。",
      "solution": "import numpy as np\n\nE = {\"cat\": [1.5, 7.5], \"dog\": [2.2, 8.0], \"horse\": [1.0, 6.4],\n     \"apple\": [8.0, 1.6], \"pear\": [7.4, 2.8], \"banana\": [8.8, 2.4],\n     \"king\": [7.0, 6.0], \"queen\": [5.6, 8.0],\n     \"man\": [5.0, 3.0], \"woman\": [4.2, 4.6]}\nE = {w: np.array(v) for w, v in E.items()}\n\ndef cos(a, b):\n    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))\n\ndef nearest(v, skip=(), n=3):\n    ws = [w for w in E if w not in skip]\n    return sorted(ws, key=lambda w: -cos(v, E[w]))[:n]\n\ndef analogy(a, b, c):           # a is to b as c is to ?\n    return nearest(E[b] - E[a] + E[c], skip={a, b, c}, n=1)[0]\n\nprint(nearest(E[\"pear\"], skip={\"pear\"}))   # ['apple', 'banana', 'man']\nprint(analogy(\"man\", \"king\", \"woman\"))     # queen",
      "lang": "python"
    }
  },
  "rnn": {
    "quiz": [
      {
        "q": "RNN で、あるステップから次のステップへ情報を運ぶのは何ですか？",
        "o": [
          "隠れ状態 h",
          "出力 y",
          "語彙",
          "学習率"
        ],
        "a": 0,
        "why": "<code>h = tanh(Wx @ x + Wh @ h + b)</code> は前の h を使うので、h が記憶として働きます。"
      },
      {
        "q": "ステップ 3 と 4 はどちらも「l」を読みますが、予測は「l」、次に「o」です。なぜですか？",
        "o": [
          "ステップごとに重みが変わるから",
          "隠れ状態が異なるから：「hel」を見たか「hell」を見たか",
          "softmax がランダムだから",
          "2 つ目の「l」は別の one-hot ベクトルだから"
        ],
        "a": 1,
        "why": "入力が同じでも記憶が違えば、出力も違います。それこそが再帰型ネットワークの要点です。"
      },
      {
        "q": "展開図にある 4 つのセルのコピーは、それぞれ独自の重みを持っていますか？",
        "o": [
          "はい、ステップごとに 1 セットずつ",
          "Wh だけが共有される",
          "いいえ、すべて同じ Wx、Wh、b を共有する",
          "学習中だけ"
        ],
        "a": 2,
        "why": "1 つのセルを各ステップで使い回すので、モデルはどんな長さの系列にも使えます。"
      },
      {
        "q": "素の RNN が離れた文脈を忘れてしまうのはなぜですか？",
        "o": [
          "語彙が小さすぎるから",
          "tanh は正の値しか出力しないから",
          "隠れ状態がステップごとにリセットされるから",
          "1 ステップさかのぼるごとに勾配に Wh と tanh′ が掛かり、急速に小さくなるから（勾配消失）"
        ],
        "a": 3,
        "why": "レッスンでは、数ステップで 1.00 から 0.04 まで下がるので、初期の入力はほとんど学習されません。"
      }
    ],
    "tryit": {
      "task": "勾配消失をシミュレーションしてください。1 ステップさかのぼるごとに勾配に 0.35 が掛かるなら、何ステップで 0.01 を下回りますか？次に、係数 0.35、0.9、1.1 で 20 ステップ後の値を比べます。",
      "hint": "勾配が 0.01 以上の間ループし、係数を掛けてステップ数を数えます。係数が 1 より大きいと、逆に爆発します。",
      "solution": "grad, factor, steps = 1.0, 0.35, 0\nwhile grad >= 0.01:\n    grad *= factor\n    steps += 1\nprint(steps, round(grad, 4))     # 5 0.0053\n\nfor f in (0.35, 0.9, 1.1):\n    print(f, f\"{f ** 20:.2g}\")   # vanishes, fades, explodes",
      "lang": "python"
    }
  },
  "lstm": {
    "quiz": [
      {
        "q": "忘却ゲートは 0.90、古いセル状態は 0.80 です。どれだけの記憶が残りますか？",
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
        "q": "入力ゲートが 0.27、候補が 0.46 のとき、新しいセル状態はいくつですか？",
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
        "q": "記憶のうちどれだけを h として見せるかを決めるゲートはどれですか？",
        "o": [
          "忘却ゲート",
          "入力ゲート",
          "候補",
          "出力ゲート"
        ],
        "a": 3,
        "why": "<code>h = o * tanh(c)</code>：出力ゲートが、ベルトから読み出す量をスケールします。"
      },
      {
        "q": "LSTM が素の RNN より長い距離にわたって情報を保持できるのはなぜですか？",
        "o": [
          "セル状態はスケールと加算しかされないので、記憶と勾配が多くのステップを通り抜けられるから",
          "層が多いから",
          "ReLU を使うから",
          "文を逆向きに読むから"
        ],
        "a": 0,
        "why": "忘却ゲートが 1 に近ければ、ベルトの値はほとんど変わらず保たれ、それに沿った勾配も同様に保たれます。"
      }
    ],
    "tryit": {
      "task": "スカラー版の <code>lstm_step(c, zf, zi, zg, zo)</code> を書き、c = 0.80、活性化前の値 zf = 2.2、zi = −1.0、zg = 0.5、zo = 1.0 でレッスンの数値を再現してください。次に、忘却ゲートが 0.98 のとき、c = 0.95 が 10 ステップ後にどれだけ残るかを示します。",
      "hint": "f、i、o は sigmoid、g は tanh を使います。c = f·c + i·g、h = o·tanh(c)。",
      "solution": "import math\n\ndef sigmoid(z):\n    return 1 / (1 + math.exp(-z))\n\ndef lstm_step(c, zf, zi, zg, zo):\n    f, i, o = sigmoid(zf), sigmoid(zi), sigmoid(zo)\n    g = math.tanh(zg)\n    c = f * c + i * g\n    h = o * math.tanh(c)\n    return round(f, 2), round(c, 2), round(h, 2)\n\nprint(lstm_step(0.80, 2.2, -1.0, 0.5, 1.0))\nc = 0.95\nfor _ in range(10):               # forget gate 0.98, nothing new\n    c = 0.98 * c\nprint(round(c, 3))                # 0.776",
      "lang": "python"
    }
  },
  "attention": {
    "quiz": [
      {
        "q": "アテンションで、単語の<b>クエリ</b>とは何ですか？",
        "o": [
          "その単語がほかの単語に提供するもの",
          "混ぜ合わされる内容",
          "その単語が探しているもの。すべてのキーと比較される",
          "その単語の位置番号"
        ],
        "a": 2,
        "why": "クエリ =「探しているもの」、キー =「提供するもの」、バリュー =「渡す内容」。"
      },
      {
        "q": "スコアを √d で割るのはなぜですか？",
        "o": [
          "整数にするため",
          "内積がベクトルの次元とともに大きくなって、softmax を 0/1 の極端な重みに押しやらないようにするため",
          "負のスコアを取り除くため",
          "単語を並べ替えるため"
        ],
        "a": 1,
        "why": "スコアが大きいと softmax はほぼ one-hot になり、勾配がごく小さくなります。スケーリングすると学習が安定します。"
      },
      {
        "q": "softmax の後、「it」の重みは…",
        "o": [
          "合計が 1 になり、「cat」が最大の割合（0.51）を得る",
          "すべて等しくなる",
          "負になることがある",
          "合計が単語数になる"
        ],
        "a": 0,
        "why": "softmax はスコアを分布に変えるので、新しいベクトルは重み付き平均になります。"
      },
      {
        "q": "「it」の新しいベクトルは何ですか？",
        "o": [
          "「it」のクエリ",
          "「cat」のキー",
          "最大のスコア",
          "すべてのバリューベクトルの重み付き和 <code>w @ V</code>"
        ],
        "a": 3,
        "why": "各単語が、アテンションの重みでスケールした自分のバリューを寄与します。"
      }
    ],
    "tryit": {
      "task": "多数のクエリを一度に扱う（行ごとに softmax をかける）<code>attention(Q, K, V)</code> を書いてください。ヒントにある小さな行列で実行し、重みと出力を表示します。",
      "hint": "Q = [[1, 0], [0, 2]]、K = [[1, 0], [0, 1], [1, 1]]、V = [[10, 0], [0, 10], [5, 5]]。各行の合計が 1 になるよう、softmax では <code>axis=-1</code> を使います。",
      "solution": "import numpy as np\n\ndef softmax(z):\n    e = np.exp(z - z.max(axis=-1, keepdims=True))\n    return e / e.sum(axis=-1, keepdims=True)\n\ndef attention(Q, K, V):\n    d = Q.shape[-1]\n    w = softmax(Q @ K.T / np.sqrt(d))   # one row per query\n    return w @ V, w\n\nQ = np.array([[1.0, 0.0], [0.0, 2.0]])\nK = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])\nV = np.array([[10.0, 0.0], [0.0, 10.0], [5.0, 5.0]])\nout, w = attention(Q, K, V)\nprint(np.round(w, 2))       # each row sums to 1\nprint(np.round(out, 2))",
      "lang": "python"
    }
  },
  "gan": {
    "quiz": [
      {
        "q": "生成器 G は何を入力として受け取りますか？",
        "o": [
          "本物の数字の画像",
          "ランダムノイズ z（ここでは 16 個の数）",
          "識別器の重み",
          "クラスラベル"
        ],
        "a": 1,
        "why": "<code>z = torch.randn(n, 16)</code>：G はノイズを画像に変える方法を学習します。"
      },
      {
        "q": "識別器の損失に、コードが <code>D(fake.detach())</code> を使うのはなぜですか？",
        "o": [
          "メモリを節約するためだけ",
          "偽物の見た目を良くするため",
          "識別器の損失が G に勾配を流さないようにするため",
          "D はテンソルを読めないから"
        ],
        "a": 2,
        "why": "detach で計算グラフが切れるので、D の学習では D の重みだけが更新されます。"
      },
      {
        "q": "生成器の損失 <code>bce(D(fake), ones)</code> は何を意味しますか？",
        "o": [
          "G は、D に自分の偽物を本物と判定させたい",
          "G は、D に正解してほしい",
          "G は本物の画像をコピーする",
          "G は、ノイズを 1 にしたい"
        ],
        "a": 0,
        "why": "G は、自分の偽物に対して D が「本物」（1）と答えると報われます。"
      },
      {
        "q": "学習の最後に、D は本物にも偽物にも約 0.5 と答えます。これは何を意味しますか？",
        "o": [
          "学習に失敗した",
          "D は完璧だ",
          "G が 1 枚の画像に崩壊した",
          "D はもう両者を区別できず、当て推量をしている"
        ],
        "a": 3,
        "why": "正解率が 0.5 付近というのはコイン投げと同じです：D から見て、偽物が本物のデータのように見えています。"
      }
    ],
    "tryit": {
      "task": "<code>bce(p, target)</code> を書き、レッスンの最初の損失を再現してください：D は本物の数字に 0.92、偽物に 0.08 と答えます。次に、D がどちらにも 0.5 と答える均衡点で、両方の損失を計算します。",
      "hint": "bce(p, 1) = −log p、bce(p, 0) = −log(1 − p)。loss_d = bce(real, 1) + bce(fake, 0)、loss_g = bce(fake, 1)。",
      "solution": "import math\n\ndef bce(p, target):\n    return -(target * math.log(p) + (1 - target) * math.log(1 - p))\n\nfor d_real, d_fake in ((0.92, 0.08), (0.5, 0.5)):\n    loss_d = bce(d_real, 1) + bce(d_fake, 0)\n    loss_g = bce(d_fake, 1)\n    print(round(loss_d, 2), round(loss_g, 2))\n# (0.17, 2.53) at the start; (1.39, 0.69) at the 50/50 balance",
      "lang": "python"
    }
  },
  "a-star": {
    "quiz": [
      {
        "q": "A* で、f = g + h とは何ですか？",
        "o": [
          "ここまでのステップ数 + 残りのステップ数の推定値",
          "壁の数",
          "グリッドの幅",
          "残り距離の 2 つの推定値"
        ],
        "a": 0,
        "why": "g は正確な値（ここまでのコスト）で、h はゴールまでのコストのヒューリスティックな推定です。"
      },
      {
        "q": "h が残り距離を決して<b>過大評価</b>してはいけないのはなぜですか？",
        "o": [
          "コードを短くするため",
          "そうしないと、A* が本当の最短経路を見逃すことがあるから",
          "f が常に偶数になるように",
          "ヒープを使わずに済むように"
        ],
        "a": 1,
        "why": "許容的な h なら、ゴールが最初に取り出された時点で、その経路が最適であることが保証されます。"
      },
      {
        "q": "h = 0 のとき、A* は何になりますか？",
        "o": [
          "深さ優先探索",
          "貪欲な最良優先探索",
          "ダイクストラ法",
          "ランダムサーチ"
        ],
        "a": 2,
        "why": "推定がなければ、ここまでのコストだけでセルを展開するので、ダイクストラ法になります。最短経路は見つかりますが、調べるセルが増えます。"
      },
      {
        "q": "マンハッタン距離を使うと、(0, 0) から (3, 3) への h はいくつですか？",
        "o": [
          "3",
          "4.24",
          "9",
          "6"
        ],
        "a": 3,
        "why": "|3 − 0| + |3 − 0| = 6。マンハッタン距離は、上下左右の移動しかできないグリッドに適しています。"
      }
    ],
    "tryit": {
      "task": "解答の冒頭にある小さなテキストのグリッド（S = スタート、G = ゴール、# = 壁）で A* を実装してください。経路の長さと、展開したセルの数を返します。h = 0（ダイクストラ法）でもう一度実行して比較しましょう。",
      "hint": "<code>(g + h, cell)</code> をヒープに積み、すでに閉じたセルはスキップし、G が取り出されたら止めます。",
      "solution": "from heapq import heappush, heappop\n\nGRID = [\"..........\",\n        \"S...#.....\",\n        \"....#....G\",\n        \"....#.....\",\n        \"..........\"]\n\ndef find(ch):\n    for r, row in enumerate(GRID):\n        if ch in row:\n            return (r, row.index(ch))\n\ndef neighbors(p):\n    r, c = p\n    for nr, nc in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):\n        inside = 0 <= nr < len(GRID) and 0 <= nc < len(GRID[0])\n        if inside and GRID[nr][nc] != \"#\":\n            yield (nr, nc)\n\ndef a_star(S, G, use_h=True):\n    h = lambda p: abs(p[0]-G[0]) + abs(p[1]-G[1]) if use_h else 0\n    pq, g, came, closed = [(h(S), S)], {S: 0}, {}, set()\n    while pq:\n        _, cur = heappop(pq)\n        if cur == G:\n            return g[G], len(closed)   # steps, cells expanded\n        if cur in closed:\n            continue\n        closed.add(cur)\n        for nb in neighbors(cur):\n            if g[cur] + 1 < g.get(nb, 99):\n                g[nb], came[nb] = g[cur] + 1, cur\n                heappush(pq, (g[nb] + h(nb), nb))\n\nS, G = find(\"S\"), find(\"G\")\nprint(a_star(S, G))               # (12, 27)\nprint(a_star(S, G, use_h=False))  # (12, 43): Dijkstra",
      "lang": "python"
    }
  },
  "q-learning": {
    "quiz": [
      {
        "q": "Q[(1,2), →] は 0、報酬は −10、次の状態は終端で、α = 0.5 です。新しい値はいくつですか？",
        "o": [
          "−10",
          "−5",
          "0",
          "5"
        ],
        "a": 1,
        "why": "Q += α·(r + γ·best − Q) = 0 + 0.5·(−10 + 0 − 0) = −5。"
      },
      {
        "q": "eps = 0.2 のとき、エージェントはどう行動を選びますか？",
        "o": [
          "常に既知の最良の行動",
          "20% の確率でランダムな行動（探索）、それ以外は既知の最良の行動（活用）",
          "常にランダム",
          "最良の行動は 20% の確率でのみ"
        ],
        "a": 1,
        "why": "ε-greedy は、新しいことを試すことと、表がすでに知っていることを使うことのバランスをとります。"
      },
      {
        "q": "Q[(0,2), →] = 5 です。次のエピソードで、その 1 つ手前のステップでは Q[(0,1), →] = 0 + 0.5·(0 + 0.9·5 − 0) となります。値はいくつですか？",
        "o": [
          "4.5",
          "5",
          "2.25",
          "0.45"
        ],
        "a": 2,
        "why": "0.5 × 0.9 × 5 = 2.25。報酬は訪問のたびに 1 ステップずつ前へ染み出していきます。"
      },
      {
        "q": "収束した値にとって、γ = 0.9 は何を意味しますか？",
        "o": [
          "ゴールから 1 ステップ離れるごとに、価値が 0.9 倍になる",
          "エージェントは 90% の確率で探索する",
          "学習が 90% 完了した",
          "報酬の 90% がランダムだ"
        ],
        "a": 0,
        "why": "将来の報酬は割り引かれます。学習後の値は、ゴールから 1 ステップ離れるごとに ×0.9 で下がります。"
      }
    ],
    "tryit": {
      "task": "5 マスの廊下で Q 学習をコードで書いてください：マス 0 からスタートし、マス 4 に着くと +10、行動は左と右です。300 エピソード後、マス 0〜3 の「右」の Q と貪欲方策を表示します。値は 10 × 0.9<sup>k</sup> に従っていますか？",
      "hint": "レッスンの更新式を使います。ゴールには次の値がないので、<code>best</code> には 0 を使います。実行を再現できるよう <code>random</code> にシードを設定します。",
      "solution": "import random\nfrom collections import defaultdict\n\nrandom.seed(0)\nN, GOAL = 5, 4                       # cells 0..4, reward +10 at cell 4\nACTS = (-1, +1)                      # left, right\nQ = defaultdict(float)\nalpha, gamma, eps = 0.5, 0.9, 0.2\n\ndef greedy(s):\n    return max(ACTS, key=lambda a: Q[s, a])\n\nfor episode in range(300):\n    s = 0\n    while s != GOAL:\n        a = random.choice(ACTS) if random.random() < eps else greedy(s)\n        s2 = min(max(s + a, 0), N - 1)\n        r = 10 if s2 == GOAL else 0\n        best = 0 if s2 == GOAL else max(Q[s2, b] for b in ACTS)\n        Q[s, a] += alpha * (r + gamma * best - Q[s, a])\n        s = s2\n\nprint([round(Q[s, +1], 2) for s in range(GOAL)])  # [7.29, 8.1, 9.0, 10.0]\nprint([greedy(s) for s in range(GOAL)])           # [1, 1, 1, 1]",
      "lang": "python"
    }
  }
});
