/* AI & Machine Learning track — quiz + Try-it for the Intermediate lessons (intermediate.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "logistic-regression": {
    "quiz": [
      {
        "q": "このレッスンで、<b>sigmoid</b> は何をしますか？",
        "o": [
          "任意のスコア z を 0 と 1 の間の数に変える",
          "学生を勉強時間順に並べる",
          "学習率を選ぶ",
          "重なっている学生を取り除く"
        ],
        "a": 0,
        "why": "<code>σ(z) = 1 / (1 + e<sup>−z</sup>)</code> は任意のスコアを (0, 1) に写すので、直線のスコアを確率として読めます。"
      },
      {
        "q": "w = 0、b = 0 のとき、モデルはすべての学生にどんな確率を与え、対数損失はいくつですか？",
        "o": [
          "全員 0、損失 0",
          "全員 0.5、損失 0.69",
          "全員 1、損失 0.25",
          "全員 0.5、損失 0"
        ],
        "a": 1,
        "why": "どの学生も σ(0) = 0.5 で、それぞれのコストは −log 0.5 ≈ 0.69 なので、対数損失の平均は 0.69 です。"
      },
      {
        "q": "学習後のモデルは w = 2.48、b = −6.80 です。決定境界はどこですか？",
        "o": [
          "2.48 時間",
          "6.80 時間",
          "0.5 時間",
          "約 2.74 時間"
        ],
        "a": 3,
        "why": "p = 0.5 になるのはちょうど w·x + b = 0 のときなので、x = −b / w = 6.80 / 2.48 ≈ 2.74 時間です。"
      },
      {
        "q": "最終的な対数損失が 0 にならず約 0.25 で止まるのはなぜですか？",
        "o": [
          "学習率が小さすぎて学習が終わらない",
          "2.5 時間の学生が合格し、3 時間の学生が不合格なので、どの S 字曲線もすべてのラベルには合わない",
          "sigmoid は 0.5 より大きい値を出力できない",
          "対数損失は 0.25 より小さくならない"
        ],
        "a": 1,
        "why": "クラスが重なっているからです。どんな境界でもこの 2 人の少なくとも一方を間違えるので、損失は必ず残ります。"
      }
    ],
    "tryit": {
      "task": "学習済みモデル（w = 2.48、b = −6.80）を使います。<code>predict_proba(x)</code> と <code>predict(x, threshold)</code> を書き、しきい値 0.5 と 0.3 で 10 人の学生に対する正解率を表示してください。どの学生の判定が変わりますか？また、学校が低いしきい値を好むのはなぜでしょうか？",
      "hint": "しきい値 0.3 は、境界を σ(w·x + b) = 0.3 となる位置まで左へ動かします。<code>predict(hours, t) == passed</code> を比べ、その平均をとります。",
      "solution": "import numpy as np\n\nhours = np.array([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5])\npassed = np.array([0, 0, 0, 0, 1, 0, 1, 1, 1, 1])\nw, b = 2.48, -6.80\n\ndef predict_proba(x):\n    return 1 / (1 + np.exp(-(w * x + b)))\n\ndef predict(x, threshold=0.5):\n    return (predict_proba(x) >= threshold).astype(int)\n\nfor t in (0.5, 0.3):\n    acc = (predict(hours, t) == passed).mean()\n    print(t, acc)          # 0.5 0.8   then   0.3 0.9",
      "lang": "python"
    }
  },
  "naive-bayes": {
    "quiz": [
      {
        "q": "この手法が<b>ナイーブ</b>ベイズと呼ばれるのはなぜですか？",
        "o": [
          "クラスの事前確率を無視するから",
          "クラスが分かれば、単語どうしは互いに独立だと仮定するから",
          "短いメールにしか使えないから",
          "学習データが不要だから"
        ],
        "a": 1,
        "why": "単語を独立とみなすことで、単語ごとの尤度を 1 つずつ掛け合わせられます。実際の単語は独立ではありませんが、順位はたいてい正しく保たれます。"
      },
      {
        "q": "ham の単語数は合計 20 で、語彙は 6 単語です。「win」は ham に一度も出てきません。ラプラススムージングを使うと、P(win | ham) はいくつですか？",
        "o": [
          "0",
          "1 / 20 = 0.050",
          "1 / 26 ≈ 0.038",
          "6 / 26 ≈ 0.231"
        ],
        "a": 2,
        "why": "(出現数 + 1) / (合計 + 語彙数) = (0 + 1) / (20 + 6) = 1 / 26 ≈ 0.038。"
      },
      {
        "q": "spam のスコアは 0.00191、ham のスコアは 0.00055 です。P(spam | email) はいくつですか？",
        "o": [
          "0.00191",
          "約 0.78",
          "約 0.22",
          "ちょうど 0.50"
        ],
        "a": 1,
        "why": "正規化します：0.00191 / (0.00191 + 0.00055) ≈ 0.78。生のスコアは互いの比だけが意味を持ちます。"
      },
      {
        "q": "コードで確率を掛け合わせる代わりに<b>対数</b>を足すのはなぜですか？",
        "o": [
          "対数を使えば分類器の精度が上がるから",
          "対数を使えばスムージングが不要になるから",
          "何百もの小さな数を掛けると 0 にアンダーフローするが、対数を足せば同じ順位を安全に保てるから",
          "Python は浮動小数点数を掛け算できないから"
        ],
        "a": 2,
        "why": "log(a × b) = log a + log b で、log は単調増加なので、対数スコアが大きいほうが確率も大きいままです。しかもアンダーフローしません。"
      }
    ],
    "tryit": {
      "task": "クラスごとに単語数と文書数を数える <code>train(emails)</code> と、対数スコアとラプラススムージングで最適なクラスを返す <code>classify(text, ...)</code> を書いてください。解答の冒頭にある 5 通のメールで学習し、<code>\"free meeting\"</code> を分類します。P(spam) も表示してください。",
      "hint": "単語数には <code>defaultdict(Counter)</code> を使います。語彙は、いずれかのクラスに出てきたすべての単語です。スコア = 事前確率の対数 + Σ log((count + 1) / (total + |V|))。",
      "solution": "from collections import Counter, defaultdict\nimport math\n\nemails = [(\"win free money\", \"spam\"), (\"free money now\", \"spam\"),\n          (\"meeting report today\", \"ham\"), (\"lunch meeting\", \"ham\"),\n          (\"report due\", \"ham\")]\n\ndef train(emails):\n    counts, docs = defaultdict(Counter), Counter()\n    for text, label in emails:\n        docs[label] += 1\n        counts[label].update(text.split())\n    vocab = {w for c in counts.values() for w in c}\n    return counts, docs, vocab\n\ndef classify(text, counts, docs, vocab):\n    n = sum(docs.values())\n    scores = {}\n    for c in counts:\n        total = sum(counts[c].values())\n        s = math.log(docs[c] / n)\n        for w in text.split():\n            s += math.log((counts[c][w] + 1) / (total + len(vocab)))\n        scores[c] = s\n    return max(scores, key=scores.get), scores\n\ncounts, docs, vocab = train(emails)\nlabel, scores = classify(\"free meeting\", counts, docs, vocab)\np_spam = 1 / (1 + math.exp(scores[\"ham\"] - scores[\"spam\"]))\nprint(label, round(p_spam, 2))     # ham 0.43",
      "lang": "python"
    }
  },
  "svm": {
    "quiz": [
      {
        "q": "<b>サポートベクター</b>とは何ですか？",
        "o": [
          "学習データのすべての点",
          "マージンの端にあり、それだけで境界を決める点",
          "誤分類された点だけ",
          "重みベクトル w"
        ],
        "a": 1,
        "why": "ほかの点を動かしたり削除したりしても、境界は変わりません。境界を支えているのは、マージンに接する点だけです。"
      },
      {
        "q": "学習済みの SVM は w = [1, 1] です。マージン（道全体）の幅はいくつですか？",
        "o": [
          "1",
          "2",
          "2 / √2 ≈ 1.41",
          "0.5"
        ],
        "a": 2,
        "why": "幅 = 2 / |w| = 2 / √(1² + 1²) ≈ 1.41。直線の両側それぞれで、最も近い点まで約 0.71 です。"
      },
      {
        "q": "f(x) = x₁ + x₂ − 6 のとき、点 (1, 4) はどう分類されますか？",
        "o": [
          "+1、f = 5 だから",
          "−1、f = −1 だから",
          "境界上、f = 0 だから",
          "+1、f = 1 だから"
        ],
        "a": 1,
        "why": "f = 1 + 4 − 6 = −1 &lt; 0 なので、クラスは −1 です。ちょうど道の青い側の端にあるので、ヒンジ損失は 0 です。"
      },
      {
        "q": "ソフトマージン SVM で、非常に<b>大きな C</b> を使うとどうなりますか？",
        "o": [
          "違反を重く罰する：すべての点に合わせようとしてマージンが狭くなり、過学習のおそれがある",
          "すべての外れ値を無視する",
          "常にマージンが広くなる",
          "モデルが RBF カーネルに切り替わる"
        ],
        "a": 0,
        "why": "目的関数は ½|w|² + C·Σ hinge です。C が大きいと違反 1 つあたりのコストが高くなるため、モデルは違反を避けようと狭いマージンを受け入れます。"
      }
    ],
    "tryit": {
      "task": "青の外れ値 (4.5, 4) をデータに加えます。レッスンの直線（w = [1, 1]、b = −6）と、マージンを広げた同じ直線（w = [0.5, 0.5]、b = −3）について、ヒンジ損失の合計を計算してください。次に、C = 0.1 と C = 10 でソフトマージンの目的関数 <code>½|w|² + C·Σ hinge</code> を比べます。それぞれどちらの直線が勝ちますか？",
      "hint": "すべての点のヒンジを一度に計算：<code>np.maximum(0, 1 - y * (X @ w + b))</code>。w と b を半分にすると、直線は同じまま道の幅が 2 倍になります。",
      "solution": "import numpy as np\n\nX = np.array([[2, 3], [3, 2], [1, 2], [2, 1], [0.8, 3.4], [3.4, 0.6],\n              [4, 3], [3, 4], [5, 4], [4, 5], [6, 3], [3, 6], [5.5, 5.5],\n              [4.5, 4]])                     # last row: blue outlier\ny = np.array([-1] * 6 + [1] * 7 + [-1])\n\ndef hinge_total(w, b):\n    return np.maximum(0, 1 - y * (X @ w + b)).sum()\n\ndef objective(w, b, C):\n    return 0.5 * w @ w + C * hinge_total(w, b)\n\nnarrow = (np.array([1.0, 1.0]), -6.0)        # margin 1.41\nwide = (np.array([0.5, 0.5]), -3.0)          # same line, margin 2.83\nprint(hinge_total(*narrow), hinge_total(*wide))   # 3.5 4.35\nfor C in (0.1, 10):\n    print(C, objective(*narrow, C), objective(*wide, C))\n# C=0.1: wide wins (0.685 < 1.35); C=10: narrow wins (36 < 43.75)",
      "lang": "python"
    }
  },
  "pca": {
    "quiz": [
      {
        "q": "PCA の前にデータを<b>中心化</b>するのはなぜですか？",
        "o": [
          "共分散と方向が、原点からの距離ではなく、平均の周りの広がりを表すようにするため",
          "すべての値を正にするため",
          "点を並べ替えるため",
          "固有ベクトルには整数が必要だから"
        ],
        "a": 0,
        "why": "共分散は平均の周りで測ります。中心化しないと、第 1 方向の一部が原点から点群へ向かう方向になってしまいます。"
      },
      {
        "q": "固有値は 4.93 と 0.10 です。PC1 は分散の何割を保持しますか？",
        "o": [
          "約 49%",
          "約 98%",
          "4.93%",
          "約 2%"
        ],
        "a": 1,
        "why": "4.93 / (4.93 + 0.10) ≈ 0.98。PC1 だけを残すと、分散の約 2% が失われます。"
      },
      {
        "q": "PC1 に射影したあと、各サンプルについて何が保存されますか？",
        "o": [
          "元の 2 つの特徴量",
          "PC1 上の位置を表す 1 つの数 z",
          "8 個すべての z の値",
          "何も保存されず、サンプルは削除される"
        ],
        "a": 1,
        "why": "各 2 次元の点は 1 つの座標 z = (x − mean) · pc1 になります。8 個の点が 8 × 2 個から 8 × 1 個の数になります。"
      },
      {
        "q": "特徴量 A はグラム単位の重さ（0〜5000）、特徴量 B は同じ重さのキログラム単位（0〜5）です。スケーリングしないと、PC1 は…",
        "o": [
          "ほぼ B の方向を向く",
          "ちょうど対角線の方向を向く",
          "数値が大きいというだけで、ほぼ A の方向を向く",
          "定義できない"
        ],
        "a": 2,
        "why": "PCA は分散に従い、分散は単位に依存します。先に特徴量を標準化して、どれにも公平な機会を与えましょう。"
      }
    ],
    "tryit": {
      "task": "X を中心化し、共分散行列の固有ベクトルをとって上位 k 個を残し、射影したデータ、寄与率、平均再構成誤差を返す <code>pca(X, k)</code> を書いてください。レッスンの 8 点に k = 1 で実行し、同じ方向を <code>np.linalg.svd</code> からも求めます。",
      "hint": "<code>np.linalg.eigh</code> は固有値を昇順で返すので、逆順にします。復元は <code>mean + Z @ W.T</code>。成分の符号が反転することがありますが、問題ありません。",
      "solution": "import numpy as np\n\nX = np.array([[1.0, 1.4], [1.8, 1.6], [2.4, 2.9], [3.0, 2.6],\n              [3.6, 4.1], [4.4, 3.7], [5.0, 5.2], [5.8, 5.5]])\n\ndef pca(X, k):\n    mean = X.mean(axis=0)\n    Xc = X - mean\n    vals, vecs = np.linalg.eigh(Xc.T @ Xc / (len(X) - 1))\n    order = vals.argsort()[::-1]\n    vals, vecs = vals[order], vecs[:, order]\n    W = vecs[:, :k]\n    Z = Xc @ W\n    X_back = mean + Z @ W.T\n    ratio = vals[:k].sum() / vals.sum()\n    err = ((X - X_back) ** 2).sum(axis=1).mean()\n    return Z, ratio, err\n\nZ, ratio, err = pca(X, 1)\nprint(round(ratio, 3), round(err, 3))      # 0.98 0.087\n\n# the same direction from SVD of the centred data\nU, s, Vt = np.linalg.svd(X - X.mean(axis=0))\nprint(np.round(Vt[0], 2))                  # ±[0.73 0.68]\nprint(np.round(s ** 2 / (len(X) - 1), 2))  # [4.93 0.1]",
      "lang": "python"
    }
  }
});
