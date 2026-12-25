/* Search & Ranking track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons (advanced.js).
 * Numbers match the lessons. All products and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'dense-retrieval': {
    quiz: [
      { q: 'Keyword search for “sneakers” finds nothing, but the shop sells running shoes. What is this problem called?', o: ['Position bias', 'Vocabulary mismatch', 'Keyword stuffing', 'Sample ratio mismatch'], a: 1,
        why: 'The shopper and the catalogue use different words for the same thing. Embeddings help by matching meaning.' },
      { q: 'What does a cosine similarity of 1 mean?', o: ['The vectors point in exactly the same direction', 'The vectors are unrelated', 'The vectors point in opposite directions', 'The texts have the same length'], a: 0,
        why: 'Cosine measures the angle. 1 = same direction, 0 = at right angles (unrelated), −1 = opposite.' },
      { q: 'Why did “sneaker cleaner” rank third for the query “sneakers”?', o: ['Its title contains the query word', 'Its vector is close in meaning even though it is a different product type', 'It has the most clicks', 'The ANN index failed'], a: 1,
        why: 'Embeddings capture topic, not exact intent. Close in meaning is not always the right product.' },
      { q: 'What does an ANN index such as HNSW trade away for speed?', o: ['Nothing, it is always exact', 'A little recall: it may miss some true nearest neighbours', 'All of its precision', 'The ability to store vectors'], a: 1,
        why: 'It searches a graph of neighbours instead of every vector, so a few true matches can be missed. Measure that recall.' }
    ],
    tryit: {
      task: 'Write <code>cos(a, b)</code> and rank the lesson’s five titles for the query vector <code>(0.95, 0.20)</code>. Then add a new title “canvas trainers” at <code>(0.85, 0.35)</code> and see where it lands.',
      hint: 'cos = (a0·b0 + a1·b1) ÷ (|a| × |b|); math.hypot gives the length of a 2-D vector.',
      solution: [
        'import math',
        'VEC = {"running shoes": (0.90, 0.30), "trail running shoes": (0.80, 0.45),',
        '       "sneaker cleaner": (0.60, -0.10), "blue running jacket": (0.50, 0.80),',
        '       "rain jacket": (0.20, 0.95), "canvas trainers": (0.85, 0.35)}',
        'q = (0.95, 0.20)',
        'def cos(a, b):',
        '    return (a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))',
        'for t in sorted(VEC, key=lambda t: cos(q, VEC[t]), reverse=True):',
        '    print(round(cos(q, VEC[t]), 3), t)',
        '# canvas trainers lands at 0.983, second after running shoes'
      ].join('\n'),
      lang: 'python'
    }
  },
  'hybrid-rrf': {
    quiz: [
      { q: 'Why is adding raw BM25 scores to cosine similarities a bad way to merge results?', o: ['It is too slow', 'The scales differ, so BM25 (often 10+) swamps cosines (below 1)', 'Cosines are always negative', 'BM25 scores are secret'], a: 1,
        why: 'The sum just reproduces the BM25 order. The vector results barely change anything.' },
      { q: 'With k = 60, what does a document ranked 1st in one list and 2nd in another score in RRF?', o: ['1/1 + 1/2 = 1.5', '1/61 + 1/62 ≈ 0.0325', '1/60 + 1/60 ≈ 0.0333', '61 + 62 = 123'], a: 1,
        why: 'Each list adds 1 ÷ (k + rank): 1/61 + 1/62 ≈ 0.01639 + 0.01613 ≈ 0.0325.' },
      { q: 'A document appears in only one list, at rank 1. What does the other list add?', o: ['1/60', '0', '1/61', 'The average of the list'], a: 1,
        why: 'A document missing from a list gets no points from that list.' },
      { q: 'What is the main benefit of RRF over a weighted score blend?', o: ['It needs no score normalisation or weight tuning to work reasonably', 'It is always more accurate', 'It uses more information than the scores', 'It does not need ranks'], a: 0,
        why: 'RRF only uses ranks, so it is robust across retrievers with different score scales. A tuned blend can beat it, but needs a judgment set.' }
    ],
    tryit: {
      task: 'Write <code>rrf(*lists, k=60)</code> and fuse the lesson’s lists. Then fuse again with k = 1 and compare the order. Which documents move?',
      hint: 'Loop over each list with enumerate(lst, start=1) and add 1 / (k + rank) to that document’s score.',
      solution: [
        'def rrf(*lists, k=60):',
        '    score = {}',
        '    for lst in lists:',
        '        for rank, d in enumerate(lst, start=1):',
        '            score[d] = score.get(d, 0) + 1 / (k + rank)',
        '    return sorted(score, key=lambda d: (-score[d], d))',
        'bm25 = ["A", "B", "C", "D"]',
        'vec = ["C", "A", "E", "F"]',
        'print(rrf(bm25, vec))        # [A, C, B, E, D, F]',
        'print(rrf(bm25, vec, k=1))   # [A, C, B, E, D, F]: same here, but the gaps are much larger',
        '# with small k a single first place counts far more than agreement'
      ].join('\n'),
      lang: 'python'
    }
  },
  'learning-to-rank': {
    quiz: [
      { q: 'Ranking by BM25 alone, how many of the six graded pairs were in the wrong order?', o: ['0', '1', '3', '6'], a: 2,
        why: 'd3 below d1, d3 below d2 and d4 below d2: three pairs where a lower grade sat above a higher one.' },
      { q: 'With weights [1.0, 0.2, 3.0, 0.5], what is d3’s score (bm25 0.70, title 1, ctr 0.18, in stock 1)?', o: ['1.40', '1.90', '1.94', '2.10'], a: 2,
        why: '0.70 + 0.2 + 3.0 × 0.18 + 0.5 = 0.70 + 0.20 + 0.54 + 0.50 = 1.94.' },
      { q: 'Why does the learning-to-rank model only re-rank the top ~100 candidates?', o: ['Because users never scroll', 'Its features and inference are too expensive to run on every document, and a cheap first stage already finds the good candidates', 'Because BM25 cannot return more', 'To save disk space'], a: 1,
        why: 'Cascades spend expensive computation only where it changes what users see.' },
      { q: 'Which is an example of label leakage in a ranking feature?', o: ['Using the BM25 score', 'Using whether the item was purchased in this same session', 'Using the product’s price', 'Using whether the title matches'], a: 1,
        why: 'That information is only known after the outcome you are trying to predict, so the model looks great offline and fails in production.' }
    ],
    tryit: {
      task: 'Using the lesson’s features and grades, write <code>wrong_pairs(order)</code>. Try weights <code>[1, 0, 2, 0]</code> and <code>[1, 0.2, 3, 0.5]</code>. How many pairs does each get wrong?',
      hint: 'Sort the docs by the weighted sum of their features, then count pairs (i < j) where grade[order[i]] < grade[order[j]].',
      solution: [
        'X = {"d1": [0.90, 1, 0.10, 1], "d2": [0.85, 1, 0.02, 0],',
        '     "d3": [0.70, 1, 0.18, 1], "d4": [0.60, 0, 0.12, 1]}',
        'G = {"d1": 2, "d2": 0, "d3": 3, "d4": 1}',
        'def order(w):',
        '    return sorted(X, key=lambda d: sum(x * c for x, c in zip(X[d], w)), reverse=True)',
        'def wrong_pairs(o):',
        '    return sum(G[a] < G[b] for i, a in enumerate(o) for b in o[i + 1:])',
        'for w in ([1, 0, 2, 0], [1, 0.2, 3, 0.5]):',
        '    o = order(w)',
        '    print(w, o, wrong_pairs(o))',
        '# [1, 0, 2, 0]: d1 d3 d2 d4 -> 2 wrong;  learned: d3 d1 d4 d2 -> 0 wrong'
      ].join('\n'),
      lang: 'python'
    }
  }
});
