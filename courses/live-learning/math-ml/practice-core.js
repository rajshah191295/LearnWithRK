/* Math for ML track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Numbers match the lessons' fixed data. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'vectors-similarity': {
    quiz: [
      { q: 'What is the dot product of q = [4, 1] and A = [3, 1]?', o: ['7', '13', '16', '4.12'], a: 1,
        why: 'Multiply matching entries and add: 4 × 3 + 1 × 1 = 12 + 1 = 13.' },
      { q: 'Film C = [8, 2] has a much bigger dot product with q than film A = [3, 1]. Why does its cosine similarity barely differ?', o: ['Because C is a newer film', 'Because cosine ignores the second feature', 'Because C points the same way as q; it is only longer, and cosine divides the length out', 'Because the dot product was computed wrongly'], a: 2,
        why: 'C = 2 × q, so the angle between them is 0 and the cosine is 1.000. The raw dot product grows with length; cosine keeps only the direction.' },
      { q: 'q · D = 0 for D = [−1, 4]. What does that mean?', o: ['D and q are at a right angle: D shares nothing with this taste', 'D is the best match', 'D points exactly opposite to q', 'D has length 0'], a: 0,
        why: 'A dot product of 0 means the vectors are orthogonal (90°). Opposite directions would give a negative dot product and a cosine of −1.' },
      { q: 'You need to rank 1 million embeddings by cosine similarity to a query many times a day. What is the efficient approach?', o: ['Compute the angle with arccos for each row', 'Sort the rows by their length', 'Loop over rows in Python and compute each norm every time', 'Normalise every row to length 1 once, then score all rows with one matrix-vector product'], a: 3,
        why: 'Once rows and the query have length 1, cosine equals the dot product, and X @ q scores every row in one fast call.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A small shop has three product vectors <code>[price_level, sportiness]</code>: P1 = [1, 3], P2 = [3, 1], P3 = [2, 6]. A customer’s taste is u = [1, 2]. Print the dot product and the cosine similarity of u with each product, and say which product the two scores each rank first.',
      hint: 'Dot product: sum of products of matching entries. Cosine: dot ÷ (‖u‖ × ‖p‖), with ‖v‖ = √(v · v). Watch P3: it is P1 × 2.',
      solution: [
        'import numpy as np',
        'u = np.array([1, 2])',
        'P = np.array([[1, 3], [3, 1], [2, 6]])',
        'dots = P @ u                          # [ 7  5 14]',
        'cos = dots / (np.linalg.norm(P, axis=1) * np.linalg.norm(u))',
        'print(dots, cos.round(3))             # [0.99  0.707 0.99 ]',
        '# dot ranks P3 first (it is longer);',
        '# cosine ties P1 and P3: same direction'
      ].join('\n'),
      lang: 'python'
    }
  },

  'matrix-transform': {
    quiz: [
      { q: 'In the 2×2 matrix [[2, 0], [0, 1]], what does the first column [2, 0] tell you?', o: ['Where the y-arrow j lands', 'Where the x-arrow i lands: it is stretched to length 2', 'The determinant', 'The rotation angle'], a: 1,
        why: 'Column k of a matrix is where the k-th unit vector lands. Column 1 = M @ [1, 0] = [2, 0], so widths double.' },
      { q: 'Under the shear SH = [[1, 1], [0, 1]], where does v = [2, 1] go?', o: ['[2, 1]', '[2, 3]', '[3, 1]', '[1, 2]'], a: 2,
        why: 'v = 2·i + 1·j lands on 2·(column 1) + 1·(column 2) = 2·[1, 0] + 1·[1, 1] = [3, 1].' },
      { q: 'SH @ R and R @ SH give different matrices. What does SH @ R do?', o: ['Rotate first, then shear', 'Shear first, then rotate', 'The same as R @ SH, only faster', 'Nothing: they cancel'], a: 0,
        why: 'Matrix products act right to left on a vector: (SH @ R) @ v = SH @ (R @ v). Matrix multiplication is generally not commutative.' },
      { q: 'A matrix has determinant 0. Which statement is true?', o: ['It doubles every area', 'It is a pure rotation', 'It flips the plane but keeps areas', 'It squashes the plane onto a line or point, and cannot be inverted'], a: 3,
        why: 'det = the area scale. 0 means areas vanish: the columns are dependent, different points land on the same spot, and no inverse exists.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> An image tool needs to rotate points by 90° and then stretch x by 3. Build the single matrix that does both, apply it to the corner points [1, 0], [0, 1] and [1, 1], and print its determinant. Then check that doing it in the other order gives a different matrix.',
      hint: 'Rotation R = [[0, −1], [1, 0]]; stretch S = [[3, 0], [0, 1]]. “Rotate, then stretch” is S @ R (read right to left). The determinant of a product is the product of determinants.',
      solution: [
        'import numpy as np',
        'R = np.array([[0, -1], [1, 0]])',
        'S = np.array([[3, 0], [0, 1]])',
        'M = S @ R                              # rotate first, then stretch',
        'pts = np.array([[1, 0], [0, 1], [1, 1]]).T',
        'print(M.tolist())                      # [[0, -3], [1, 0]]',
        'print((M @ pts).T.tolist())            # [[0, 1], [-3, 0], [-3, 1]]',
        'print(round(np.linalg.det(M), 3))      # 3.0 = 3 x 1',
        'print(np.array_equal(M, R @ S))        # False'
      ].join('\n'),
      lang: 'python'
    }
  },

  'matmul-shapes': {
    quiz: [
      { q: 'X has shape (4, 3) and W has shape (3, 2). What is the shape of X @ W?', o: ['(3, 3)', '(4, 2)', '(2, 4)', 'It fails'], a: 1,
        why: '(n, k) @ (k, m) → (n, m). The inner 3s match and are used up by the sums; the outer sizes 4 and 2 remain.' },
      { q: 'How many multiply-adds does (4, 3) @ (3, 2) take?', o: ['9', '12', '24', '48'], a: 2,
        why: 'n × k × m = 4 × 3 × 2 = 24: 8 output cells, each a dot product of length 3.' },
      { q: 'Y has shape (4, 2) and b has shape (2,). What does Y + b do in NumPy?', o: ['Adds b to every row of Y (broadcasting)', 'Raises a ValueError', 'Adds b only to the first row', 'Returns shape (4, 4)'], a: 0,
        why: 'Broadcasting compares shapes from the right: (2,) matches the last axis 2, so b is copied to all 4 rows.' },
      { q: 'X @ W.T fails with X (4, 3) and W.T (2, 3). What is the best first debugging step?', o: ['Transpose X until it runs', 'Switch to * instead of @', 'Reinstall NumPy', 'Print the shapes and check which axis means what before changing anything'], a: 3,
        why: 'The inner sizes 3 and 2 differ. Transposing at random may run but mean the wrong thing; * would multiply element-wise. Read the shapes first.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A batch of 32 samples with 128 features goes through a layer with 64 outputs, then a second layer with 10 outputs. Write down the shapes of both weight matrices and of each output, count the multiply-adds of each layer, and check it in NumPy with random arrays.',
      hint: 'Layer 1: (32, 128) @ (128, 64). Layer 2 takes that output. Cost = n × k × m per layer. np.random.rand(a, b) makes an array of shape (a, b).',
      solution: [
        'import numpy as np',
        'X = np.random.rand(32, 128)',
        'W1, W2 = np.random.rand(128, 64), np.random.rand(64, 10)',
        'H = X @ W1                             # (32, 64)',
        'Y = H @ W2                             # (32, 10)',
        'print(H.shape, Y.shape)',
        'print(32 * 128 * 64, 32 * 64 * 10)     # 262144 20480'
      ].join('\n'),
      lang: 'python'
    }
  },

  'derivatives-slope': {
    quiz: [
      { q: 'For L(w) = (w − 3)² + 1, what is the slope of the line from w = 1 to w = 3?', o: ['−4', '−2', '2', '0'], a: 1,
        why: 'Rise over run: (L(3) − L(1)) ÷ (3 − 1) = (1 − 5) ÷ 2 = −2. The derivative at w = 1 itself is −4; this is only a secant.' },
      { q: 'L′(1) = −4. If you nudge w from 1 to 1.01, about how much does the loss change?', o: ['+0.04', '−4', '−0.04', '0'], a: 2,
        why: 'ΔL ≈ L′(w) × Δw = −4 × 0.01 = −0.04. The exact change is −0.0399.' },
      { q: 'The derivative at the current weight is positive. Which way should gradient descent move the weight?', o: ['Decrease it: step against the slope', 'Increase it', 'Leave it: a positive slope means the minimum', 'Double it'], a: 0,
        why: 'A positive slope means the loss rises to the right, so moving left (decreasing w) lowers it.' },
      { q: 'Why use a central difference (L(w + h) − L(w − h)) ÷ 2h with h ≈ 1e-5 to check a derivative, rather than h = 1e-12?', o: ['A smaller h is always better', 'h = 1e-12 is too slow to compute', 'Central differences only work for big h', 'With floats, a tiny h is ruined by rounding error; the central difference is accurate at a safe h'], a: 3,
        why: 'Floating-point numbers have about 16 significant digits. With h = 1e-12 the subtraction loses most of them. The central difference has a small error even at h ≈ 1e-5.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A colleague says the derivative of L(w) = w³ − 2w is 3w² − 2w. Check the claim at w = 0, 1 and 2 with a central difference, and correct it if it is wrong.',
      hint: 'Compare their formula with (L(w + h) − L(w − h)) ÷ (2h) for h = 1e-5. Use the power rule: (wⁿ)′ = n·wⁿ⁻¹, and (c·w)′ = c.',
      solution: [
        'L = lambda w: w**3 - 2*w',
        'claim = lambda w: 3*w**2 - 2*w',
        'right = lambda w: 3*w**2 - 2',
        'h = 1e-5',
        'for w in [0, 1, 2]:',
        '    num = (L(w + h) - L(w - h)) / (2 * h)',
        '    print(w, round(num, 4), claim(w), right(w))',
        '# 0 -2.0 0 -2 · 1 1.0 1 1 · 2 10.0 8 10',
        '# the claim is wrong: (2w)\' = 2, not 2w'
      ].join('\n'),
      lang: 'python'
    }
  }
});
