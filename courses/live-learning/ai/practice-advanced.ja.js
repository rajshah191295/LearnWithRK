/* AI track — quiz + Try-it for the existing ADVANCED lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'gradient-boosting': {
    quiz: [
      { q: '勾配ブースティングで、新しい木はそれぞれ何を予測するように学習しますか？', o: ['元の目標値 y', '残差：ここまでのアンサンブルがまだ間違えている分', '目標値のランダムな部分集合', 'それまでの木の平均'], a: 1,
        why: '各切り株は <code>r = y − pred</code> に当てはめられるので、現在の間違いを修正します。' },
      { q: '目標値は 1、2、4、6、7、10 です。最初の予測 F₀ はいくつですか？', o: ['10', '1', '5.0、平均', '0'], a: 2,
        why: '二乗誤差のブースティングは、それを最小化する定数、つまり平均 30 / 6 = 5.0 から始めます。' },
      { q: '<code>lr = 0.5</code> で、ある点に対して木が −2.67 を予測しました。その点の予測はどれだけ変わりますか？', o: ['−1.33', '−2.67', '−5.33', '−0.5'], a: 0,
        why: '加えられるのは一部だけです：0.5 × −2.67 ≈ −1.33。小さなステップのほうが、アンサンブルの汎化性能が高まります。' },
      { q: 'レッスンでは、学習データの MSE が 9.33 → 4.00 → 1.98 → 0.77 と下がりました。さらに多くのラウンドを追加するリスクは何ですか？', o: ['学習データの MSE が上がり始める', '木がひとりでに深くなる', 'リスクはない：ラウンドは多いほど良い', '過学習：木がノイズに当てはまり始め、テスト誤差が上がりうる'], a: 3,
        why: '学習誤差は下がり続けますが、テスト誤差はいずれ上がります。検証セットと早期終了を使いましょう。' }
    ],
    tryit: {
      task: '<code>x = 1..6</code>、<code>y = [1, 2, 4, 6, 7, 10]</code>、<code>lr = 0.5</code> について、深さ 1 の切り株を使った勾配ブースティングを素の Python で書いてください。3 ラウンドそれぞれの後に学習データの MSE を表示します。4.00、1.98、0.77 になるはずです。',
      hint: '切り株は隣り合う x の値の間であらゆる分割を試し、各側で残差の平均を予測して、二乗誤差が最小の分割を残します。',
      solution: [
        'def fit_stump(xs, r):',
        '    best = None',
        '    for k in range(1, len(xs)):',
        '        th = (xs[k - 1] + xs[k]) / 2',
        '        left = [ri for x, ri in zip(xs, r) if x <= th]',
        '        right = [ri for x, ri in zip(xs, r) if x > th]',
        '        L, R = sum(left) / len(left), sum(right) / len(right)',
        '        sse = sum((ri - L) ** 2 for ri in left) + sum((ri - R) ** 2 for ri in right)',
        '        if best is None or sse < best[0]:',
        '            best = (sse, th, L, R)',
        '    _, th, L, R = best',
        '    return lambda x: L if x <= th else R',
        '',
        'xs, y, lr = [1, 2, 3, 4, 5, 6], [1, 2, 4, 6, 7, 10], 0.5',
        'pred = [sum(y) / len(y)] * len(y)',
        'for m in range(3):',
        '    r = [yi - pi for yi, pi in zip(y, pred)]',
        '    tree = fit_stump(xs, r)',
        '    pred = [pi + lr * tree(x) for pi, x in zip(pred, xs)]',
        '    mse = sum((yi - pi) ** 2 for yi, pi in zip(y, pred)) / len(y)',
        '    print(f"round {m + 1}: MSE {mse:.2f}")   # 4.00, 1.98, 0.77'
      ].join('\n'),
      lang: 'python'
    }
  },
  'regularization': {
    quiz: [
      { q: 'λ = 0 のとき、7 次多項式の学習 MSE は 0 ですが、テスト MSE は 0.531 です。何が起きていますか？', o: ['未学習', '過学習：ノイズを含むすべての点を通っている', 'データにノイズがない', '学習率が高すぎる'], a: 1,
        why: '8 点に 8 個の重みがあると、曲線はノイズも含めてすべての点を通れます。そのとき重みは巨大になり、点の間で大きく波打ちます。' },
      { q: 'L2 ペナルティ <code>λ‖w‖²</code> は何をしますか？', o: ['重みが 0 の特徴量を取り除く', '入力にノイズを加える', '重みを小さく保ち、学習データへの当てはまりを少し犠牲にして滑らかな曲線を得る', '学習を速くする'], a: 2,
        why: '大きな重みにコストがかかるようになるので、学習データでは少し譲り（0.056）、テストでは大きく改善します（0.032）。' },
      { q: 'ドロップアウト p = 0.5 のとき、学習中に残ったユニットはどうなりますか？', o: ['1/(1 − p) = 2 倍される', '半分になる', '変わらない', '1 に設定される'], a: 0,
        why: '逆ドロップアウトは残ったユニットをスケールし、何も落とさない推論時と活性化の期待値が一致するようにします。' },
      { q: '<code>net.eval()</code> はドロップアウト層の何を変えますか？', o: ['より多くのユニットを落とす', '重みを固定する', '固定のマスクを 1 つ選ぶ', 'すべてのユニットが有効になり、落とすこともスケールすることもなくなる'], a: 3,
        why: 'ドロップアウトは学習時の正則化手法です。推論時はネットワーク全体が決定的に動きます。' }
    ],
    tryit: {
      task: 'レッスンの 7 次多項式を、λ を <code>[0, 1e-4, 1e-2, 1]</code> と変えてリッジ回帰で当てはめ、それぞれの学習 MSE とテスト MSE を表示してください。テスト誤差が最小になる λ はどれですか？',
      hint: '<code>X = np.vander(x, 8)</code> として、<code>np.linalg.solve</code> で <code>(XᵀX / n + λI) w = Xᵀy / n</code> を解きます。',
      solution: [
        'import numpy as np',
        'x = np.linspace(0, 1, 8)',
        'noise = np.array([.1, -.2, .25, -.1, .15, -.25, .1, -.15])',
        'y = np.sin(2 * np.pi * x) + noise',
        'x_te = np.array([.07, .36, .64, .93])',
        'y_te = np.sin(2 * np.pi * x_te)',
        'X, X_te = np.vander(x, 8), np.vander(x_te, 8)',
        '',
        'def fit(lam):',
        '    A = X.T @ X / len(x) + lam * np.eye(8)',
        '    return np.linalg.solve(A, X.T @ y / len(x))',
        '',
        'for lam in [0, 1e-4, 1e-2, 1]:',
        '    w = fit(lam)',
        '    tr = ((X @ w - y) ** 2).mean()',
        '    te = ((X_te @ w - y_te) ** 2).mean()',
        '    print(f"lam={lam:g}  train {tr:.3f}  test {te:.3f}")',
        '# テスト誤差が最小なのは lam=1e-4（0.032）。lam が大きすぎると学習不足になる'
      ].join('\n'),
      lang: 'python'
    }
  },
  'diffusion': {
    quiz: [
      { q: '順方向の過程で、t が 0 から T へ進むと何が起きますか？', o: ['画像が鮮明になる', 'ノイズが段階的に取り除かれる', 'ᾱ<sub>t</sub> が 0 に向かって下がり、画像は純粋なノイズになる', '画像のサイズが小さくなる'], a: 2,
        why: '<code>x_t = √ᾱ·x₀ + √(1−ᾱ)·ε</code>。ᾱ が 0 に近づくと、x₀ はほとんど残りません。' },
      { q: '学習中、ネットワークは何を予測するように学習しますか？', o: ['きれいな画像 x₀ を直接', '加えられたノイズ ε', 'タイムステップ t', '次のピクセル'], a: 1,
        why: '損失は <code>mean((model(x_t, t) − ε)²)</code> です：ノイズを予測し、サンプリング時にそれを引きます。' },
      { q: '学習で、ノイズを 1,000 回加える代わりに任意の t へ一気に飛べるのはなぜですか？', o: ['閉形式 x_t = √ᾱ<sub>t</sub>·x₀ + √(1−ᾱ<sub>t</sub>)·ε があるから', 'T が小さいから', 'モデルが線形だから', '飛べない：ノイズは 1 ステップずつ加える必要がある'], a: 0,
        why: 'ガウスノイズを何度加えても結果はガウス分布のままなので、1 つの式で任意の t の x_t が得られます。' },
      { q: '生成はどこから始まりますか？', o: ['学習用の画像から', '真っ黒な空の画像から', '最後に生成した画像から', '新しいランダムノイズ x<sub>T</sub> ~ N(0, I) から'], a: 3,
        why: '各サンプルは新しいノイズから始まるので、結果は学習データのコピーではなく、新しい画像になります。' }
    ],
    tryit: {
      task: 'レッスンのノイズスケジュール（T = 1000、β は 1e-4 から 0.02）を作り、<code>q_sample(x0, t, eps)</code> を書いてください。x₀ = 1、ε = −0.6 のピクセルについて、t = 0、150、400、999 での ᾱ<sub>t</sub> と x<sub>t</sub> を表示します。',
      hint: '<code>abar = np.cumprod(1 - beta)</code>。次に <code>x_t = sqrt(abar[t]) * x0 + sqrt(1 - abar[t]) * eps</code>。',
      solution: [
        'import numpy as np',
        'T = 1000',
        'beta = np.linspace(1e-4, 0.02, T)',
        'abar = np.cumprod(1 - beta)',
        '',
        'def q_sample(x0, t, eps):',
        '    return np.sqrt(abar[t]) * x0 + np.sqrt(1 - abar[t]) * eps',
        '',
        'for t in [0, 150, 400, 999]:',
        '    print(t, round(float(abar[t]), 5), round(float(q_sample(1.0, t, -0.6)), 3))',
        '# 150 -> abar 0.786, x_t 0.609（ほぼ画像）',
        '# 999 -> abar 0.00004, x_t -0.594（ほぼ純粋なノイズ）'
      ].join('\n'),
      lang: 'python'
    }
  }
});
