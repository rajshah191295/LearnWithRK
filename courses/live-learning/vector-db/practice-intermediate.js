/* Vector Databases track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Numbers come from the lessons (example benchmark figures). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ann-indexes': {
    quiz: [
      { q: 'An IVF index has 4 cells and nprobe = 1. How many distances does one query compute if the probed cell holds 4 vectors?', o: ['8', '4', '12', '16'], a: 0,
        why: '4 to the centroids (to choose the cell) + 4 to the vectors inside it = 8, instead of 16 for brute force.' },
      { q: 'In the lesson, IVF with nprobe = 1 returned (4, 7) at 1.00, but the true nearest was (5.4, 6) at 0.82. Why?', o: ['The distance metric was wrong', 'The true neighbour was filed in a neighbouring cell that was not probed', 'The centroids were not normalised', 'HNSW should have been used for small data'], a: 1,
        why: 'Queries near a cell border often have neighbours on the other side. Probing more cells (nprobe = 2) found it.' },
      { q: 'What does a larger <b>ef_search</b> do in an HNSW index?', o: ['Adds more layers to the graph', 'Reduces memory use', 'Keeps more candidates during the walk: higher recall, slower queries', 'Changes the distance metric'], a: 2,
        why: 'ef_search is the size of the candidate list. A bigger list explores more of the graph, finding more true neighbours at a higher cost.' },
      { q: 'Why does HNSW have upper layers with few nodes?', o: ['To store metadata', 'To keep deleted vectors', 'To hold the centroids of IVF', 'For long jumps that get the walk close to the target quickly'], a: 3,
        why: 'Upper layers are sparse “express” links. The walk crosses the space in a few hops, then refines on the dense bottom layer.' }
    ],
    tryit: {
      task: 'Using the lesson’s 16 points and 4 centroids, write <code>ivf_search(q, nprobe)</code> that also returns <b>how many distances</b> it computed. Print the result for q = (4.6, 6.2) with nprobe 1, 2 and 4.',
      hint: 'Count 4 for the centroid comparisons, plus the size of each probed list.',
      solution: [
        'import math',
        'P = [(1, 9), (2, 6), (3, 8), (4, 7), (5.4, 6), (8, 9), (9, 6), (7, 8),',
        '     (1, 1), (2, 4), (4, 3), (3, 1), (6, 2), (8, 4), (9, 1), (7, 3)]',
        'C = [(2.5, 7.5), (7.5, 7.5), (2.5, 2.5), (7.5, 2.5)]',
        'near = lambda p: min(range(4), key=lambda j: math.dist(p, C[j]))',
        'lists = {j: [p for p in P if near(p) == j] for j in range(4)}',
        'def ivf_search(q, nprobe):',
        '    cells = sorted(range(4), key=lambda j: math.dist(q, C[j]))[:nprobe]',
        '    cand = [p for j in cells for p in lists[j]]',
        '    best = min(cand, key=lambda p: math.dist(q, p))',
        '    return best, len(C) + len(cand)',
        'for n in (1, 2, 4):',
        '    print(n, ivf_search((4.6, 6.2), n))',
        '# 1 ((4, 7), 8) · 2 ((5.4, 6), 12) · 4 ((5.4, 6), 20)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'recall-vs-speed': {
    quiz: [
      { q: 'The exact top-10 and the index’s top-10 share 9 ids, in a different order. What is recall@10?', o: ['0.10', '0.81', '0.90', '1.00'], a: 2,
        why: 'Recall@10 = overlap / 10 = 9 / 10 = 0.90. Order inside the top-10 does not affect recall.' },
      { q: 'Target: recall ≥ 0.95 and p95 ≤ 5 ms. Which ef_search do you choose? (16: 0.82/0.6 ms, 32: 0.91/1.0, 64: 0.96/1.8, 128: 0.985/3.4, 256: 0.995/6.5)', o: ['32', '64', '128', '256'], a: 1,
        why: '64 is the cheapest setting that meets both. 128 also passes but costs almost twice the latency; 256 breaks the SLO.' },
      { q: 'Where does the “true” top-10 come from when you measure recall?', o: ['From brute-force (exact) search on the same data', 'From user clicks', 'From the index with a larger ef', 'From the embedding model'], a: 0,
        why: 'Recall compares the index with exact search. Clicks measure relevance, a different (also useful) question.' },
      { q: 'Going from ef 64 to ef 256 raised recall from 0.96 to 0.995 and p95 from 1.8 ms to 6.5 ms. What does this show?', o: ['A bug in the benchmark', 'That ef has no effect', 'That recall falls as ef grows', 'Diminishing returns: each extra point of recall costs more'], a: 3,
        why: '+3.5 points of recall for 3.6× the latency. Near the top of the curve, recall gets expensive.' }
    ],
    tryit: {
      task: 'Write <code>recall_at_k(exact, approx, k)</code>, then average it over three queries of a small golden set. Finally pick the cheapest setting from <code>RUNS</code> that meets a recall target of <b>0.90</b> with p95 ≤ 2 ms.',
      hint: 'Recall per query = size of the set intersection / k. Filter RUNS by both conditions, then take the minimum latency.',
      solution: [
        'def recall_at_k(exact, approx, k=10):',
        '    return len(set(exact[:k]) & set(approx[:k])) / k',
        'GOLD = [([1, 2, 3, 4], [1, 2, 4, 9]),',
        '        ([5, 6, 7, 8], [5, 6, 7, 8]),',
        '        ([9, 3, 1, 2], [9, 3, 5, 6])]',
        'avg = sum(recall_at_k(e, a, 4) for e, a in GOLD) / len(GOLD)',
        'print(round(avg, 3))   # 0.75',
        'RUNS = {16: (0.82, 0.6), 32: (0.91, 1.0), 64: (0.96, 1.8),',
        '        128: (0.985, 3.4), 256: (0.995, 6.5)}',
        'ok = [ef for ef, (r, ms) in RUNS.items() if r >= 0.90 and ms <= 2]',
        'print(min(ok, key=lambda ef: RUNS[ef][1]))   # 32'
      ].join('\n'),
      lang: 'python'
    }
  },

  'metadata-filtering': {
    quiz: [
      { q: 'An ANN search returns 10 results, then a filter keeps only Japanese ones. 2 survive. What is this approach called?', o: ['Pre-filtering', 'Post-filtering', 'Hybrid search', 'Re-ranking'], a: 1,
        why: 'Filtering after the search is post-filtering. It can return far fewer than k results.' },
      { q: '20% of 1,000,000 articles are Japanese. If you over-fetch 50 and post-filter, how many Japanese results do you get?', o: ['Exactly 10, always', 'Exactly 50', 'Always 0', 'About 10 on average, but it varies by query'], a: 3,
        why: '50 × 20% = 10 on average. Real result sets are not random samples, so some queries get fewer. Over-fetching is a guess.' },
      { q: 'A filter <code>product = K-200</code> keeps only 1,000 of 1,000,000 vectors. What is a good plan?', o: ['Find the 1,000 with a metadata index and scan them exactly', 'ANN over all vectors, then post-filter', 'Raise ef_search to 10,000', 'Drop the filter'], a: 0,
        why: '1,000 exact distances are cheap and give perfect recall. Graph walks struggle when matching vectors are that rare.' },
      { q: 'Why must a tenant or permission filter never be “approximate” or post-filtered alone?', o: ['It makes queries slower', 'Vector databases do not support it', 'A missed or failed filter can show one customer another customer’s data', 'It lowers recall slightly'], a: 2,
        why: 'Security filters are a data-protection control. They must be exact and enforced on every query.' }
    ],
    tryit: {
      task: 'Given a list of results <code>(id, lang, score)</code> from an unfiltered search, show what post-filtering returns for <code>lang = "ja"</code>, and write <code>plan(share, n)</code> that chooses “exact scan” when the filtered subset has ≤ 10,000 vectors, else “ANN + filter”.',
      hint: 'A list comprehension for the filter; <code>round(share * n)</code> for the subset size.',
      solution: [
        'TOP = [("doc-118", "en", 0.91), ("doc-502", "en", 0.90),',
        '       ("doc-733", "ja", 0.89), ("doc-090", "en", 0.88),',
        '       ("doc-804", "ja", 0.84), ("doc-129", "en", 0.83)]',
        'post = [r for r in TOP if r[1] == "ja"]',
        'print(len(post), post[0][0])     # 2 doc-733',
        'def plan(share, n=1_000_000):',
        '    size = round(share * n)',
        '    return ("exact scan" if size <= 10_000 else "ANN + filter", size)',
        'print(plan(0.20))    # (\'ANN + filter\', 200000)',
        'print(plan(0.001))   # (\'exact scan\', 1000)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'hybrid-search': {
    quiz: [
      { q: 'Why did vector search rank the exact error-code article d1 only third?', o: ['BM25 was run first', 'Embeddings capture overall meaning and blur rare tokens like E-4012', 'The article was too short', 'Cosine similarity cannot compare codes'], a: 1,
        why: 'Embeddings are good at meaning, weak at exact identifiers. Keyword search weights the rare term E-4012 highly.' },
      { q: 'With RRF and k = 60, a document ranked #1 by BM25 and #3 by vectors scores…', o: ['1/61 + 1/63 ≈ 0.0323', '1 + 3 = 4', '1/1 + 1/3 ≈ 1.33', '12.4 + 0.81'], a: 0,
        why: 'RRF adds 1 / (k + rank) from each list: 1/61 + 1/63 ≈ 0.01639 + 0.01587 = 0.03227.' },
      { q: 'Why not simply add the BM25 score and the cosine score?', o: ['It is too slow', 'Cosine scores are always negative', 'BM25 has no scores', 'They are on different, uncalibrated scales'], a: 3,
        why: 'BM25 scores have no fixed maximum (12.4 in the lesson) while cosine stays within −1 to 1. Rank fusion avoids calibrating them.' },
      { q: 'd3 (“Why my payment does not go through”) was found only by vector search. What did RRF give it?', o: ['Nothing, it was removed', 'The highest score', 'Only the vector list’s share, so it ranked last', 'The same score as d1'], a: 2,
        why: 'A list that misses a document contributes 0. d3 got 1/62 ≈ 0.0161, half of what documents found by both lists got.' }
    ],
    tryit: {
      task: 'Implement <code>rrf(*rankings, k=60)</code> and fuse the lesson’s two lists. Then add a <b>weight</b> parameter so the keyword list counts three times as much, and print the new order.',
      hint: 'Pass weights as a list matching the rankings; multiply each 1 / (k + rank) by its weight.',
      solution: [
        'def rrf(rankings, weights=None, k=60):',
        '    weights = weights or [1] * len(rankings)',
        '    score = {}',
        '    for w, ranking in zip(weights, rankings):',
        '        for r, doc in enumerate(ranking, start=1):',
        '            score[doc] = score.get(doc, 0) + w / (k + r)',
        '    return [d for d, _ in sorted(score.items(), key=lambda kv: -kv[1])]',
        'BM25 = ["d1", "d4", "d5", "d2"]',
        'VEC = ["d2", "d3", "d1", "d5", "d4"]',
        'print(rrf([BM25, VEC]))           # d1 d2 d4 d5 d3',
        'print(rrf([BM25, VEC], [3, 1]))   # d1 d4 d2 d5 d3'
      ].join('\n'),
      lang: 'python'
    }
  }
});
