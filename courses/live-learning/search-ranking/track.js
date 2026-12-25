/* Search & Ranking track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All products and figures are fictional examples for teaching. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Indexing and analysis',
      rows: [
        ['Inverted index', 'Term → sorted posting list of document ids (and positions for phrases)'],
        ['Document frequency', 'Length of a posting list: how many documents contain the term'],
        ['Analyser', 'Normalise (NFKC) → lowercase → split → filter/stem; the same chain for index and query'],
        ['Japanese text', 'No spaces: a morphological analyser (MeCab, Sudachi, Kuromoji) plus character bigrams'],
        ['AND / OR / phrase', 'Intersect posting lists / take their union / check neighbouring positions']
      ]
    },
    {
      h: 'Scoring',
      rows: [
        ['TF-IDF', 'Σ tf × ln(N / df): rare words weigh more, but raw tf can be stuffed'],
        ['BM25 idf', 'ln(1 + (N − df + 0.5) / (df + 0.5)), never negative'],
        ['BM25 tf part', 'tf · (k1 + 1) / (tf + k1 · (1 − b + b · |D| / avgdl)); defaults k1 = 1.2, b = 0.75'],
        ['Field boosts', 'Weight title, brand and category above description, e.g. title^3'],
        ['Scores are relative', 'BM25 scores rank results within one query; never compare them across queries']
      ]
    },
    {
      h: 'Measuring relevance',
      rows: [
        ['Judgment set', 'Queries with graded results; pool several rankers’ results before judging'],
        ['Precision@k / Recall@k', 'Relevant in top k ÷ k / relevant in top k ÷ all relevant'],
        ['MRR', 'Mean of 1 ÷ rank of the first relevant result; for “one right answer” queries'],
        ['nDCG@k', 'Σ (2^grade − 1) / log₂(rank + 1), divided by the ideal order’s DCG; 0 to 1'],
        ['Tuning loop', 'Change one knob → measure on judged queries → keep only what the metric supports']
      ]
    },
    {
      h: 'Semantic and hybrid search',
      rows: [
        ['Embedding', 'A vector for a text; similar meaning → similar direction'],
        ['Cosine similarity', 'a · b ÷ (|a| × |b|); 1 = same direction'],
        ['ANN (HNSW)', 'Fast approximate nearest neighbours; trades a little recall for speed'],
        ['RRF', 'Σ 1 ÷ (k + rank) over lists, k = 60; merges by rank, no score scaling needed'],
        ['Re-ranking cascade', 'Cheap retrieval (1,000) → LTR model (100) → cross-encoder (10)']
      ]
    },
    {
      h: 'Running search in production',
      rows: [
        ['A/B test', 'Split by user; check the sample ratio; decide metric and length in advance'],
        ['Significance', 'Two-proportion z-test: |z| > 1.96 ≈ significant at 5% (two-sided)'],
        ['Guardrails', 'Latency p95, zero-result rate, errors and revenue must not get worse'],
        ['Zero-result rate', 'Cheap early health signal; alert on it and look at the failing queries'],
        ['Click bias', 'Debias clicks by examination propensity (1 ÷ p, capped); keep some exploration']
      ]
    }
  ],
  project: {
    title: 'A Tiny Product Search Engine You Can Measure',
    intro: 'Build a small search engine for a fictional shop with nothing but the Python standard library: an analyser, an inverted index and BM25 ranking. Then measure it with nDCG on a judgment set and prove that one tuning change really helps.',
    steps: [
      '<b>Analyse.</b> Write <code>analyse(text)</code>: NFKC, lowercase, split on non-alphanumerics, and a tiny stemmer that strips a final “s”.',
      '<b>Index.</b> Build <code>index[term] = {doc_id: tf}</code> and store each document’s length per field (title, desc).',
      '<b>Rank.</b> Implement BM25 per field with k1 = 1.2 and b = 0.75, and combine fields as <code>w_title × title + desc</code>.',
      '<b>Judge.</b> Use the <code>JUDGED</code> grades in the starter (0–3) and write <code>ndcg_at(ranking, grades, k)</code>.',
      '<b>Measure.</b> Print mean nDCG@5 over all judged queries for title weights 1, 2, 3 and 5. Pick one on the best plateau.',
      '<b>Guard.</b> Add a <code>golden_queries()</code> check: every judged query must return at least one result, and full-width input must give the same top result as normal input.'
    ],
    starter: [
      'import math, re, unicodedata',
      '',
      'DOCS = {  # fictional catalogue: id -> (title, description)',
      '    1: ("Waterproof rain jacket", "Light jacket with taped seams for city rain"),',
      '    2: ("Trail shell", "Waterproof, breathable shell for trail running in wet weather"),',
      '    3: ("Packable jacket", "Folds into its own pocket; water-resistant finish"),',
      '    4: ("Jacket hanger", "Wide wooden hanger for coats and jackets"),',
      '    5: ("Trail running shoes", "Grippy shoes for muddy trails"),',
      '    6: ("Waterproof trail shoes", "Membrane keeps feet dry on wet trails"),',
      '    7: ("Wool socks", "Warm socks for hiking and running"),',
      '}',
      'JUDGED = {  # query -> {doc_id: grade 0-3}; unlisted docs count as 0',
      '    "waterproof jacket": {1: 3, 2: 2, 3: 2, 4: 0},',
      '    "trail shoes": {5: 3, 6: 3, 7: 1},',
      '    "waterproof shoes": {6: 3, 5: 1},',
      '}',
      '',
      'def analyse(text):',
      '    raise NotImplementedError  # step 1',
      '',
      'def search(query, w_title=1.0, k=5):',
      '    raise NotImplementedError  # steps 2-3: return a list of doc ids',
      '',
      'def ndcg_at(ranking, grades, k=5):',
      '    raise NotImplementedError  # step 4',
      '',
      'if __name__ == "__main__":',
      '    for w in (1, 2, 3, 5):',
      '        scores = [ndcg_at(search(q, w), g) for q, g in JUDGED.items()]',
      '        print(w, round(sum(scores) / len(scores), 3))'
    ].join('\n'),
    done: [
      '<code>analyse("ＷＡＴＥＲＰＲＯＯＦ Jackets!")</code> returns the same tokens as <code>analyse("waterproof jacket")</code>.',
      '<code>search("waterproof jacket")</code> returns docs 1, 2 and 3 above the hanger for at least one title weight.',
      'Mean nDCG@5 is printed for title weights 1, 2, 3 and 5, and you can explain which one you chose and why.',
      'The golden-query check passes, and fails if you remove NFKC from the query side.'
    ],
    stretch: [
      'Add a positional index and support quoted phrase queries such as <code>"trail shoes"</code>.',
      'Add toy 2-D vectors for each document and the queries, then merge BM25 and vector results with RRF (k = 60) and compare nDCG.',
      'Add 10 more judged queries, split them into a tuning set and a held-out set, and check that your chosen weight still wins on the held-out set.'
    ]
  }
};
