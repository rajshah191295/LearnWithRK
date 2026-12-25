/* Recommender Systems track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * People, shops and figures are fictional examples (Hanamori Market, Aiko, Ben, Chen, Dai, Emi, Fumi).
 * Numbers come from the lessons' data; every solution runs with the Python standard library. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rs-user-knn': {
    quiz: [
      { q: 'Aiko rated 4 items and Ben rated all 6. On how many items is their Pearson similarity computed?', o: ['6, every item in the shop', '4, the items both of them rated', '2, the items only Ben rated', '10, all of their ratings together'], a: 1,
        why: 'Similarity uses only <b>co-rated</b> items (matcha, mochi, miso, tofu). A blank tells us nothing, so it must not count as 0 stars.' },
      { q: 'Ben’s mean is 3.33. After mean-centring, what does his 3 for tofu become?', o: ['−0.33', '+0.33', '3.00', '0, because it is close to the mean'], a: 0,
        why: '3 − 3.33 = −0.33. For a generous rater a 3 is slightly <b>below</b> his usual, which is exactly what centring is meant to reveal.' },
      { q: 'Similarities to Aiko: Ben 0.93, Dai 0.89, Chen −0.97, Emi −0.97. With k = 2, who predicts Aiko’s yuzu?', o: ['Chen and Emi, because |−0.97| is the largest', 'All four, with equal weight', 'Ben and Dai', 'Only Ben, the single best match'], a: 2,
        why: 'We take the k <b>most similar</b> people who rated yuzu: Ben and Dai. Chen and Emi have opposite taste; using them needs care with signs and usually hurts.' },
      { q: 'Which is a real weakness of user-based CF in a large shop?', o: ['It needs a description of every product', 'It cannot handle people who rate generously', 'It only works with exactly two neighbours', 'Users have few ratings, so neighbours are noisy, costly to find and change with every new rating'], a: 3,
        why: 'Millions of users with a handful of ratings each make similarities unreliable and expensive. That is why large shops usually prefer item-based CF or matrix factorisation.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A new shopper, Fumi, rates matcha 5, mochi 5, miso 1, natto 1, tofu 2 and has not rated yuzu. Find her 2 nearest neighbours who rated yuzu and predict her yuzu star.',
      hint: 'Add Fumi to R with 0 for yuzu, reuse mean() and sim(), keep the people who rated yuzu, sort by similarity and take the last two.',
      solution: [
        'from math import sqrt',
        'R = {"Aiko": [5, 4, 1, 0, 0, 2],',
        '     "Ben":  [5, 5, 2, 4, 1, 3],',
        '     "Chen": [1, 2, 5, 2, 4, 5],',
        '     "Dai":  [4, 3, 1, 5, 2, 0],',
        '     "Emi":  [2, 0, 4, 1, 5, 4],',
        '     "Fumi": [5, 5, 1, 0, 1, 2]}',
        'def mean(u):',
        '    got = [x for x in R[u] if x]',
        '    return sum(got) / len(got)',
        'def sim(u, v):',
        '    co = [i for i in range(6) if R[u][i] and R[v][i]]',
        '    a = [R[u][i] - mean(u) for i in co]',
        '    b = [R[v][i] - mean(v) for i in co]',
        '    top = sum(x * y for x, y in zip(a, b))',
        '    return top / sqrt(sum(x * x for x in a) * sum(y * y for y in b))',
        'YUZU = 3',
        'cands = [(sim("Fumi", v), v) for v in R',
        '         if v != "Fumi" and R[v][YUZU]]',
        'nb = sorted(cands)[-2:]',
        'print([(v, round(s, 2)) for s, v in nb])   # Dai 0.77, Ben 0.96',
        'top = sum(s * (R[v][YUZU] - mean(v)) for s, v in nb)',
        'pred = mean("Fumi") + top / sum(abs(s) for s, _ in nb)',
        'print(round(pred, 2))                      # 4.06'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-item-knn': {
    quiz: [
      { q: 'Aiko’s yuzu score uses yuzu’s neighbours matcha (0.81) and mochi (0.50), which she rated 5 and 4. What is the score?', o: ['4.50', '4.62', '4.32', '5.00'], a: 1,
        why: '(0.81 × 5 + 0.50 × 4) ÷ (0.81 + 0.50) ≈ 4.62. 4.32 is the user-based prediction from the previous lesson.' },
      { q: 'Which part of item-based CF is usually computed offline, for example every night?', o: ['The item–item similarities and each item’s top-k neighbour list', 'Each user’s final scores for every item', 'Nothing: everything is computed when the page loads', 'The users’ similarity to each other'], a: 0,
        why: 'The heavy part is comparing items. Once their neighbour lists are stored, scoring a user is a quick lookup over their own history.' },
      { q: 'Why does the lesson subtract each <b>user’s</b> mean before comparing two items (adjusted cosine)?', o: ['To make every similarity positive', 'Because items have no average rating', 'So a generous rater does not make every item they rated look alike', 'To make the table symmetric'], a: 2,
        why: 'Raw stars are all positive, so plain cosine says almost every pair is similar. Removing each person’s habit leaves only “liked more or less than usual”.' },
      { q: 'A shop has 2,000,000 users and 40,000 items. Why is item-based CF the steadier choice?', o: ['Items have no cold-start problem', 'It never needs to be rebuilt', 'It uses fewer ratings', 'Each item has many raters, so item neighbours change slowly and can be cached'], a: 3,
        why: '60,000,000 ratings give about 1,500 per item but only 30 per user. Long item vectors barely move when one rating arrives. New items still have a cold-start problem.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build the “people who liked this also liked” shelf: write <code>also_liked(i, k=2)</code> that returns item i’s top-k positive neighbours, skipping pairs with fewer than 4 co-raters. Print a shelf for every item.',
      hint: 'Make isim() return the similarity and the number of co-raters, skip a pair when the count is too small or the similarity ≤ 0, then sort what is left.',
      solution: [
        'from math import sqrt',
        'ITEMS = ["matcha", "mochi", "miso", "yuzu", "natto", "tofu"]',
        'R = {"Aiko": [5, 4, 1, 0, 0, 2], "Ben": [5, 5, 2, 4, 1, 3],',
        '     "Chen": [1, 2, 5, 2, 4, 5], "Dai": [4, 3, 1, 5, 2, 0],',
        '     "Emi": [2, 0, 4, 1, 5, 4]}',
        'M = {u: sum(r) / sum(1 for x in r if x) for u, r in R.items()}',
        'MIN_CO = 4',
        'def isim(i, j):',
        '    co = [u for u in R if R[u][i] and R[u][j]]',
        '    if len(co) < MIN_CO:',
        '        return None, len(co)',
        '    a = [R[u][i] - M[u] for u in co]',
        '    b = [R[u][j] - M[u] for u in co]',
        '    top = sum(x * y for x, y in zip(a, b))',
        '    return top / sqrt(sum(x * x for x in a) * sum(y * y for y in b)), len(co)',
        'def also_liked(i, k=2):',
        '    scored = []',
        '    for j in range(len(ITEMS)):',
        '        s, n = isim(i, j)',
        '        if j != i and s is not None and s > 0:',
        '            scored.append((s, ITEMS[j]))',
        '    best = sorted(scored, reverse=True)[:k]',
        '    return [(name, round(s, 2)) for s, name in best]',
        'for i, name in enumerate(ITEMS):',
        '    print(name, "->", also_liked(i))',
        '# matcha -> mochi 0.91, yuzu 0.81',
        '# mochi -> matcha 0.91 (mochi-yuzu has only 3 co-raters)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-mf': {
    quiz: [
      { q: 'With k = 2 factors, how many numbers does the model learn for the 4 × 4 Hanamori table?', o: ['16: 4 people × 2 plus 4 items × 2', '32: two per cell', '12: one per known star', '8: one per person and item'], a: 0,
        why: 'P is 4 × 2 and Q is 4 × 2, so 16 numbers in total. Here that matches the 16 cells, but for a real shop’s table it is tiny, and that squeeze forces general tastes.' },
      { q: 'At the start, Aiko’s p = [1.0, 0.2] and matcha’s q = [1.0, 0.3]. What is the predicted star?', o: ['1.20', '1.06', '1.30', '5.00'], a: 1,
        why: 'Dot product: 1.0 × 1.0 + 0.2 × 0.3 = 1.06. Her true star is 5, so the error e is 3.94 and SGD pushes both vectors up.' },
      { q: 'What does the REG term (λ = 0.02) in the update do?', o: ['It speeds up learning', 'It fills the blanks', 'It pulls the factors a little towards 0 so the few known stars are not memorised', 'It rounds predictions to whole stars'], a: 2,
        why: 'Regularisation penalises large factor values. Without it, people and items with few ratings get extreme vectors that fit their stars exactly but predict badly.' },
      { q: 'After 20 epochs the RMSE on the 12 known stars is 0.08. What does that tell you about the blanks?', o: ['They are just as accurate', 'They are exactly 0.08 stars off', 'Nothing: the blanks are guessed with no error', 'Not much by itself; measure error on stars held out from training'], a: 3,
        why: 'Training error only shows the model fits what it has seen. Hide some known stars, train without them, and measure the error on those to estimate real accuracy.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Check how well the model generalises: hide Ben’s matcha (4 stars), train 20 epochs on the other 11 known stars, then print the prediction for the hidden cell and its error.',
      hint: 'Build the training list without the hidden (user, item) pair, run the same SGD loop, then compare dot(P[1], Q[0]) with 4.',
      solution: [
        'R = [[5, 4, 0, 1], [4, 0, 1, 1], [1, 2, 4, 0], [0, 2, 5, 4]]',
        'P = [[1.0, 0.2], [0.8, 0.4], [0.3, 1.0], [0.2, 0.9]]',
        'Q = [[1.0, 0.3], [0.9, 0.2], [0.2, 1.0], [0.4, 0.8]]',
        'LR, REG = 0.05, 0.02',
        'TEST = (1, 0)                      # hide Ben\'s matcha (4)',
        'train = [(u, i) for u in range(4) for i in range(4)',
        '         if R[u][i] and (u, i) != TEST]',
        'def dot(p, q):',
        '    return p[0] * q[0] + p[1] * q[1]',
        'for epoch in range(20):',
        '    for u, i in train:',
        '        e = R[u][i] - dot(P[u], Q[i])',
        '        for f in range(2):',
        '            pu, qi = P[u][f], Q[i][f]',
        '            P[u][f] += LR * (e * qi - REG * pu)',
        '            Q[i][f] += LR * (e * pu - REG * qi)',
        'u, i = TEST',
        'guess = dot(P[u], Q[i])',
        'print(len(train), round(guess, 2), round(abs(R[u][i] - guess), 2))',
        '# 11 1.55 2.45: the known stars fit, the hidden one does not.',
        '# With so little data, held-out error is what tells the truth.'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rs-implicit': {
    quiz: [
      { q: 'Aiko viewed matcha twice, added it to her cart once and bought it once. With weights view 1, cart 3, purchase 5, what is r?', o: ['4', '8', '10', '21'], a: 2,
        why: '2 × 1 + 1 × 3 + 1 × 5 = 10. 4 just counts events; 21 is the confidence 1 + 2 × 10.' },
      { q: 'With α = 2, what is the confidence c for Aiko · matcha (r = 10)?', o: ['21', '11', '10', '1'], a: 0,
        why: 'c = 1 + α · r = 1 + 2 × 10 = 21. Every cell, even a blank, has at least c = 1.' },
      { q: 'Chen never interacted with yuzu. How should the model treat that cell?', o: ['As a strong dislike: p = 0 with high confidence', 'Remove Chen from training', 'Fill in the average star', 'As a weak “probably not”: p = 0 with c = 1'], a: 3,
        why: 'Unobserved is not disliked: Chen may never have seen yuzu. So p = 0 but with the lowest confidence, and the model can still score it highly.' },
      { q: 'Negative sampling picked yuzu as a negative for Aiko. Why is that a risk?', o: ['Sampling is always slower than using every blank', 'A sampled unobserved item may be something she would like, as user-based CF predicted', 'Negatives must be items nobody has bought', 'Yuzu has a confidence of 0'], a: 1,
        why: 'Sampled negatives are only probably negative. Use several per positive, consider popularity-aware sampling, and judge the model on held-out interactions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> The marketing team wants purchases to count more. Using weights view 1, cart 2, buy 8 and α = 1, write <code>confident(user)</code> that lists a user’s items by confidence, highest first. What tops Dai’s list?',
      hint: 'Add up W[event] × times per item for that user, turn each non-zero r into 1 + α·r, then sort the (confidence, item) pairs in reverse.',
      solution: [
        'ITEMS = ["matcha", "mochi", "miso", "yuzu", "natto"]',
        'LOG = [(0, 0, "view", 2), (0, 0, "cart", 1), (0, 0, "buy", 1),',
        '       (0, 1, "view", 1), (1, 2, "view", 1), (1, 2, "buy", 1),',
        '       (1, 3, "view", 1), (2, 4, "view", 3), (2, 2, "cart", 1),',
        '       (3, 3, "cart", 1), (3, 3, "buy", 1), (3, 1, "view", 1)]',
        'W = {"view": 1, "cart": 2, "buy": 8}',
        'ALPHA = 1',
        'def confident(user):',
        '    r = [0] * len(ITEMS)',
        '    for u, i, ev, n in LOG:',
        '        if u == user:',
        '            r[i] += W[ev] * n',
        '    c = [(1 + ALPHA * x, ITEMS[i]) for i, x in enumerate(r) if x]',
        '    return sorted(c, reverse=True)',
        'for user, name in enumerate(["Aiko", "Ben", "Chen", "Dai"]):',
        '    print(name, confident(user))',
        '# Dai [(11, \'yuzu\'), (2, \'mochi\')]: yuzu tops the list'
      ].join('\n'),
      lang: 'python'
    }
  }
});
