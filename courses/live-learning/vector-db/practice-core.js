/* Vector Databases track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Numbers come from the lessons. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'embeddings-as-points': {
    quiz: [
      { q: 'What does an embedding model return for a piece of text?', o: ['A list of the words it contains', 'A fixed-length list of numbers (a vector)', 'A single similarity score', 'A database row id'], a: 1,
        why: 'The model maps text to a vector of fixed length. Similar meanings end up as nearby vectors; the words themselves are not stored in it.' },
      { q: 'The query “I want my money returned” is at [3, 8]; “refund my order” is at [2, 8]. What is their L2 distance?', o: ['0', '1.41', '5.00', '1.00'], a: 3,
        why: '√((3 − 2)² + (8 − 8)²) = √1 = 1.00. It was the nearest article, though the two texts share no key word.' },
      { q: 'Why did the query find “money back, please” when the two texts share no words?', o: ['Both texts have similar meaning, so their vectors lie close together', 'The engine looked up synonyms in a dictionary', 'The two texts have the same length', 'Both texts were written by the same customer'], a: 0,
        why: 'Semantic search compares positions in meaning space. A keyword search would miss this pair; vector search finds it.' },
      { q: 'Your team embeds documents with model X and queries with model Y (same vector length). What happens?', o: ['Results are as good as before', 'The database converts one space to the other', 'Distances are meaningless, because the vectors come from different spaces', 'Only the scores change; the order stays right'], a: 2,
        why: 'Each model has its own space. Same length does not mean same meaning per number, so query and documents must use the same model.' }
    ],
    tryit: {
      task: 'PaperKite adds two articles: “track my parcel” at <code>(7, 7)</code> and “change my email” at <code>(9, 4)</code>. Using the toy vectors from the lesson, print the <b>2 nearest</b> articles for the query “where is my package?” at <code>(7, 9)</code>.',
      hint: 'Put all eight articles in a dict, compute <code>math.dist(q, v)</code> for each, sort by distance and take the first two.',
      solution: [
        'import math',
        'VECS = {"refund my order": (2, 8),',
        '        "money back, please": (4, 9),',
        '        "return a broken item": (3, 6),',
        '        "reset my password": (8, 3),',
        '        "cannot log in": (9, 2),',
        '        "when will it ship?": (7, 8),',
        '        "track my parcel": (7, 7),',
        '        "change my email": (9, 4)}',
        'q = (7, 9)  # "where is my package?"',
        'near = sorted(VECS, key=lambda t: math.dist(q, VECS[t]))',
        'for t in near[:2]:',
        '    print(round(math.dist(q, VECS[t]), 2), t)',
        '# 1.0 when will it ship?',
        '# 2.0 track my parcel'
      ].join('\n'),
      lang: 'python'
    }
  },

  'distance-metrics': {
    quiz: [
      { q: 'q = (3, 4) and A = (6, 8). What is their cosine similarity?', o: ['0.50', '0.96', '1.00', '50'], a: 2,
        why: 'A points in exactly the same direction as q (it is 2 × q), so the angle is 0 and the cosine is 1.00. Length does not matter to cosine.' },
      { q: 'Which document wins by <b>L2 distance</b> to q = (3, 4): A (6, 8), B (4, 3) or C (1, 1)?', o: ['B, distance 1.41', 'A, distance 5.00', 'C, distance 3.61', 'They tie'], a: 0,
        why: 'L2 is the straight gap between tips. B’s tip is closest (1.41), even though A has the same direction as q.' },
      { q: 'After normalising every vector to length 1, how do cosine and dot product compare?', o: ['Dot product becomes 0', 'Cosine becomes the L2 distance', 'They rank in opposite order', 'They give exactly the same numbers'], a: 3,
        why: 'cos = dot / (|a|·|b|), and both lengths are 1, so cos = dot. L2 then gives the same order too, since L2² = 2 − 2·cos.' },
      { q: 'Your embedding model was trained with cosine similarity. Which index setup is a safe choice?', o: ['L2 on the raw, unnormalised vectors', 'Dot product on raw vectors, to reward longer texts', 'Normalise vectors, then use dot product (or cosine)', 'Any metric; the ranking never changes'], a: 2,
        why: 'Normalised vectors make dot product equal to cosine and it is the cheapest to compute. On raw vectors the lesson showed three different rankings.' }
    ],
    tryit: {
      task: 'Write <code>rank(q, docs, metric)</code> that returns doc names best-first for <code>"cos"</code>, <code>"dot"</code> or <code>"l2"</code>. Check it with the lesson’s q = (3, 4) and A, B, C, then show all three agree after normalising.',
      hint: 'For cos and dot, higher is better (sort with <code>reverse=True</code>); for l2, lower is better. Normalise with <code>v / |v|</code>.',
      solution: [
        'import math',
        'def score(m, a, b):',
        '    d = sum(x * y for x, y in zip(a, b))',
        '    if m == "dot": return d',
        '    if m == "cos": return d / (math.hypot(*a) * math.hypot(*b))',
        '    return -math.dist(a, b)  # l2: lower is better',
        'def rank(q, docs, m):',
        '    return sorted(docs, key=lambda n: -score(m, q, docs[n]))',
        'unit = lambda v: tuple(x / math.hypot(*v) for x in v)',
        'q = (3, 4)',
        'docs = {"A": (6, 8), "B": (4, 3), "C": (1, 1)}',
        'for m in ("cos", "dot", "l2"):',
        '    print(m, rank(q, docs, m),',
        '          rank(unit(q), {n: unit(v) for n, v in docs.items()}, m))',
        "# cos ['A','C','B'] ['A','C','B']  dot ['A','B','C'] ['A','C','B']",
        "# l2 ['B','C','A'] ['A','C','B']"
      ].join('\n'),
      lang: 'python'
    }
  },

  'brute-force-knn': {
    quiz: [
      { q: 'Scores so far in a k = 3 heap are 0.81, 0.67 and 0.33. The next score is 0.90. What happens?', o: ['0.90 replaces 0.33, the weakest', '0.90 is dropped because the heap is full', '0.90 replaces 0.81', 'The heap grows to 4 items'], a: 0,
        why: 'The heap keeps the weakest of the best k on top. A new score that beats it replaces it, so the heap stays at k items.' },
      { q: 'What is the recall of brute-force kNN?', o: ['About 90%', 'It depends on k', '100%, because every vector is scored', 'It depends on the metric'], a: 2,
        why: 'Brute force checks every vector, so it can never miss a true neighbour. That makes it the ground truth for testing approximate indexes.' },
      { q: 'How many multiply-adds does one brute-force query need over 1,000,000 vectors of 768 numbers?', o: ['768,000', '1,000,768', '3,072,000,000', '768,000,000'], a: 3,
        why: 'N × d = 1,000,000 × 768 = 768 million. (3,072,000,000 is the number of bytes of float32 data, not the work.)' },
      { q: 'You have 5,000 product vectors and 2 queries per second. What is a sensible first design?', o: ['A sharded cluster with an ANN index', 'Brute-force (flat) search', 'Product quantisation to save memory', 'A graph index rebuilt every minute'], a: 1,
        why: '5,000 × d multiply-adds per query is tiny. Exact search is simple and has perfect recall; add an ANN index only when measurements say you need one.' }
    ],
    tryit: {
      task: 'PaperKite has 12 scores for one query (from the lesson). Return the <b>top 3</b> using <code>heapq.nlargest</code>, then check it matches the heap version. Finally, print how many GB of float32 data a scan reads for <b>2,000,000</b> vectors of <b>1,024</b> numbers.',
      hint: '<code>heapq.nlargest(3, enumerate(SCORES), key=lambda p: p[1])</code>. Bytes = N × d × 4.',
      solution: [
        'import heapq',
        'SCORES = [0.12, 0.81, 0.33, 0.67, 0.90, 0.05,',
        '          0.74, 0.41, 0.58, 0.88, 0.22, 0.63]',
        'top = heapq.nlargest(3, enumerate(SCORES),',
        '                     key=lambda p: p[1])',
        'print(top)  # [(4, 0.9), (9, 0.88), (1, 0.81)]',
        'print(2_000_000 * 1024 * 4 / 1e9, "GB")  # 8.192 GB'
      ].join('\n'),
      lang: 'python'
    }
  }
});
