/* Search & Ranking track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js).
 * Numbers match the lessons. All products and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'precision-recall': {
    quiz: [
      { q: 'The top 5 results hold 3 relevant items. What is Precision@5?', o: ['0.3', '0.5', '0.6', '3'], a: 2,
        why: 'Precision@5 = relevant in the top 5 ÷ 5 = 3 ÷ 5 = 0.6.' },
      { q: 'A query has 5 relevant items in the catalogue, and the top 10 contains 4 of them. What is Recall@10?', o: ['0.4', '0.5', '0.8', '1.0'], a: 2,
        why: 'Recall@10 = 4 ÷ 5 = 0.8. The fifth relevant item sits below rank 10.' },
      { q: 'For three queries the first relevant result is at ranks 1, 3 and 2. What is the MRR?', o: ['0.5', '0.611', '0.667', '2.0'], a: 1,
        why: '(1/1 + 1/3 + 1/2) ÷ 3 = (1 + 0.333 + 0.5) ÷ 3 ≈ 0.611.' },
      { q: 'You raise k from 5 to 10. What usually happens?', o: ['Precision and recall both rise', 'Recall rises or stays the same, and precision often falls', 'Precision rises and recall falls', 'Both stay the same'], a: 1,
        why: 'Looking deeper can only find more relevant items, but it also brings in more irrelevant ones.' }
    ],
    tryit: {
      task: 'Write <code>precision_at(j, k)</code>, <code>recall_at(j, k, R)</code> and <code>reciprocal_rank(j)</code>. For <code>j = [0, 0, 1, 1, 0, 1, 0, 0]</code> with R = 4, print P@3, R@8 and RR.',
      hint: 'sum(j[:k]) counts relevant items in the top k. RR is 1 ÷ the 1-based position of the first 1.',
      solution: [
        'def precision_at(j, k): return sum(j[:k]) / k',
        'def recall_at(j, k, R): return sum(j[:k]) / R',
        'def reciprocal_rank(j):',
        '    for i, rel in enumerate(j, start=1):',
        '        if rel: return 1 / i',
        '    return 0.0',
        'j = [0, 0, 1, 1, 0, 1, 0, 0]',
        'print(round(precision_at(j, 3), 3))   # 0.333',
        'print(recall_at(j, 8, 4))             # 0.75',
        'print(round(reciprocal_rank(j), 3))   # 0.333'
      ].join('\n'),
      lang: 'python'
    }
  },
  'ndcg': {
    quiz: [
      { q: 'With gain = 2<sup>grade</sup> − 1, what is the gain of a grade 3 result?', o: ['3', '6', '7', '8'], a: 2,
        why: '2³ − 1 = 7. A grade 1 result is worth only 1, so great results dominate.' },
      { q: 'Why divide DCG by the ideal DCG?', o: ['To make the score bigger', 'To put every query on a 0–1 scale so scores can be averaged', 'To remove the discount', 'Because DCG can be negative'], a: 1,
        why: 'Raw DCG depends on how many good items a query has. nDCG = DCG ÷ IDCG is comparable across queries.' },
      { q: 'Ranker A has grades [2, 3, 0, 1, 2], ranker B [3, 2, 1, 2, 0] on the same items. Which has the higher nDCG@5?', o: ['A, because it has a 2 at rank 1', 'B, because the grade 3 result is at rank 1', 'They are equal because the grades are the same', 'It cannot be computed'], a: 1,
        why: 'B gets 0.987 and A 0.832. The biggest gain (7) is discounted least at rank 1.' },
      { q: 'What is the discount at rank 2, using 1 ÷ log₂(rank + 1)?', o: ['0.5', '0.631', '0.75', '1.0'], a: 1,
        why: '1 ÷ log₂(3) ≈ 1 ÷ 1.585 ≈ 0.631.' }
    ],
    tryit: {
      task: 'Write <code>ndcg_at(grades, k)</code> with exponential gain. Check that <code>[2, 3, 0, 1, 2]</code> gives 0.832, then find the order of those five grades that gives exactly 1.0.',
      hint: 'DCG = Σ (2^g − 1) / log2(rank + 1). The ideal order is the grades sorted from high to low.',
      solution: [
        'import math',
        'def dcg(gs):',
        '    return sum((2 ** g - 1) / math.log2(r + 1) for r, g in enumerate(gs, 1))',
        'def ndcg_at(grades, k):',
        '    ideal = sorted(grades, reverse=True)[:k]',
        '    return dcg(grades[:k]) / dcg(ideal)',
        'print(round(ndcg_at([2, 3, 0, 1, 2], 5), 3))   # 0.832',
        'print(ndcg_at([3, 2, 2, 1, 0], 5))             # 1.0'
      ].join('\n'),
      lang: 'python'
    }
  },
  'field-boosts': {
    quiz: [
      { q: 'With equal field weights, why did d2 (Trail shell) come first for “waterproof jacket”?', o: ['Its title matched both words', 'Its long description scored 2.8 and outweighed d1’s strong title', 'It is the cheapest product', 'Its id is lowest'], a: 1,
        why: '0.9 + 2.8 = 3.7 beat d1’s 2.4 + 0.6 = 3.0. The description dominated.' },
      { q: 'What is d1’s score with a title weight of 3 (title 2.4, desc 0.6)?', o: ['3.0', '7.2', '7.8', '9.0'], a: 2,
        why: '3 × 2.4 + 0.6 = 7.8.' },
      { q: 'At title^10 the Jacket hanger jumped to rank 2. What does that show?', o: ['Boosts have no effect', 'Too large a boost lets any short title sharing one word win', 'The hanger is a good answer', 'Descriptions should be removed'], a: 1,
        why: 'The title score drowned the description, the only field that knew which products were waterproof.' },
      { q: 'How should you choose the boost value?', o: ['Raise it until one complaint is fixed', 'Copy another site’s value', 'Sweep several values on a judgment set and pick one on the best plateau', 'Always use 10'], a: 2,
        why: 'Measure each value with nDCG on many judged queries, keep a held-out set, and confirm online.' }
    ],
    tryit: {
      task: 'Using the lesson’s per-field scores and grades, print the ranking and nDCG@4 for title weights 1, 2, 3, 5 and 10. Which weights give 1.0?',
      hint: 'score = w × title + desc. Reuse your ndcg function on the grades in ranked order; the ideal grades are [3, 2, 2, 0].',
      solution: [
        'import math',
        'F = {"d1": (2.4, 0.6), "d2": (0.9, 2.8), "d3": (1.6, 0.9), "d4": (1.8, 0.0)}',
        'G = {"d1": 3, "d2": 2, "d3": 2, "d4": 0}',
        'dcg = lambda gs: sum((2 ** g - 1) / math.log2(r + 1) for r, g in enumerate(gs, 1))',
        'for w in (1, 2, 3, 5, 10):',
        '    order = sorted(F, key=lambda d: w * F[d][0] + F[d][1], reverse=True)',
        '    print(w, order, round(dcg([G[d] for d in order]) / dcg([3, 2, 2, 0]), 3))',
        '# weights 2 and 3 give 1.0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
