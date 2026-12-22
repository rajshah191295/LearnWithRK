/* RAG & Knowledge Systems track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'hybrid-search': {
    quiz: [
      { q: 'A user searches for the error code <code>E42</code>. Which retriever is most likely to rank the exact article first?',
        o: ['Vector search, because embeddings understand codes', 'Keyword search (BM25), because it matches the exact rare token', 'Neither: codes cannot be searched', 'Whichever one has the larger index'], a: 1,
        why: 'A rare exact token like E42 gets a high idf in BM25. Embeddings blur such tokens, so the exact match can sink in a vector ranking.' },
      { q: 'In BM25, why does the word <b>e42</b> add more score than the word <b>sync</b>?',
        o: ['It is shorter', 'It appears first in the query', 'It appears in fewer documents, so its idf is higher', 'BM25 gives codes a fixed bonus'], a: 2,
        why: 'idf grows as a word gets rarer across the collection. Common words like “sync” separate documents less, so they count less.' },
      { q: 'With RRF and k = 60, a doc is #1 in the keyword list and #3 in the vector list. What is its fused score?',
        o: ['1/61 + 1/63', '1/1 + 1/3', '(1 + 3) / 60', '1/60 × 1/60'], a: 0,
        why: 'RRF adds 1 / (k + rank) for each list: 1/(60+1) + 1/(60+3) ≈ 0.0323.' },
      { q: 'Why is RRF popular for combining keyword and vector results?',
        o: ['It is the only method that works with embeddings', 'It makes BM25 scores fall between 0 and 1', 'It always returns fewer documents', 'It uses only ranks, so you do not have to calibrate two different score scales'], a: 3,
        why: 'BM25 scores are unbounded and cosine scores are 0–1. RRF ignores the raw scores and needs no weights or tuning to start with.' }
    ],
    tryit: {
      task: 'Write <code>rrf(rankings, k=60)</code> that takes a list of ranked doc-id lists and returns the doc ids sorted by fused score (highest first). Test with keyword <code>["D1", "D4", "D2", "D6"]</code> and vector <code>["D5", "D2", "D1", "D4"]</code>: the top three should be D1, D2, D4.',
      hint: 'Loop over each list with <code>enumerate(ranking, start=1)</code> and add <code>1 / (k + rank)</code> to a dictionary entry for that doc. Then sort the keys by their value.',
      solution: [
        'def rrf(rankings, k=60):',
        '    fused = {}',
        '    for ranking in rankings:',
        '        for rank, doc in enumerate(ranking, start=1):',
        '            fused[doc] = fused.get(doc, 0) + 1 / (k + rank)',
        '    return sorted(fused, key=fused.get, reverse=True)',
        '',
        'kw = ["D1", "D4", "D2", "D6"]',
        'vec = ["D5", "D2", "D1", "D4"]',
        'print(rrf([kw, vec]))   # [\'D1\', \'D2\', \'D4\', \'D5\', \'D6\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'reranking': {
    quiz: [
      { q: 'What does a <b>cross-encoder</b> do differently from a bi-encoder?',
        o: ['It reads the query and one document together and outputs a relevance score', 'It embeds documents in advance so search is faster', 'It splits documents into chunks', 'It translates the query into keywords'], a: 0,
        why: 'A bi-encoder embeds query and doc separately. A cross-encoder sees both at once, so it can judge whether the doc really answers the query.' },
      { q: 'A cross-encoder takes 30 ms per (query, doc) pair. How long does it take to rerank 6 candidates?',
        o: ['30 ms', '5 ms', '180 ms', '25 minutes'], a: 2,
        why: 'One call per candidate: 6 × 30 ms = 180 ms. Doing all 50,000 docs would take 25 minutes, which is why it only runs on a short list.' },
      { q: 'Stage 1 retrieves 20 candidates, but the right document is not among them. What can the reranker do?',
        o: ['Move it to #1', 'Nothing: a reranker can only re-order the candidates it gets', 'Search the index again by itself', 'Raise its similarity score'], a: 1,
        why: 'Reranking improves order, not recall. If stage 1 misses the doc, fix retrieval first (hybrid search, more candidates, better chunks).' },
      { q: 'Why keep only the top 3–8 chunks after reranking instead of all 20?',
        o: ['The LLM cannot read more than 8 chunks', 'Reranked chunks are larger', 'Rules require it', 'A short, well-ordered context puts the best evidence first and adds less noise and cost'], a: 3,
        why: 'Extra loosely related chunks cost tokens and can distract the model. The reranker already told you which few matter most.' }
    ],
    tryit: {
      task: 'Write <code>rerank(q, docs, score, keep=3)</code> that scores each doc with <code>score(q, doc)</code> and returns the <code>keep</code> best docs, highest first. Use the fake scorer given in the starter: it should return the two Dog Friday docs first.',
      hint: 'Build a list of <code>(score, doc)</code> pairs, sort it with <code>reverse=True</code>, and return the doc part of the first <code>keep</code> pairs.',
      solution: [
        'FAKE = {"Friday team lunch schedule": 0.08,',
        '        "Pets at work: dogs allowed on Fridays": 0.96,',
        '        "Office access and badge rules": 0.35,',
        '        "Dog Friday: sign-up form and rules": 0.88}',
        '',
        'def score(q, doc):          # stand-in cross-encoder',
        '    return FAKE[doc]',
        '',
        'def rerank(q, docs, score, keep=3):',
        '    pairs = sorted(((score(q, d), d) for d in docs), reverse=True)',
        '    return [d for s, d in pairs[:keep]]',
        '',
        'print(rerank("Dog at work on Fridays?", list(FAKE), score))',
        '# [\'Pets at work: dogs allowed on Fridays\', \'Dog Friday: sign-up form and rules\', \'Office access and badge rules\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'query-rewriting': {
    quiz: [
      { q: 'What does <b>HyDE</b> search with?',
        o: ['The user’s raw words', 'The embedding of a short fake answer written by the LLM', 'Only the keywords of the query', 'The previous user’s query'], a: 1,
        why: 'Hypothetical Document Embeddings: the LLM writes what an answer might look like, and that text is embedded and used for search.' },
      { q: 'Why does a fake answer often find better documents than the question itself?',
        o: ['Answers look like documents in wording and style, so their embeddings land closer to them', 'Fake answers are always correct', 'It is longer, so it matches more keywords', 'Embedding models only work on answers'], a: 0,
        why: 'Questions and documents are written differently. An answer-shaped text closes that gap in embedding space.' },
      { q: 'In multi-query retrieval, how are the results of the different queries combined?',
        o: ['Only the first query’s results are kept', 'The longest list wins', 'By merging the lists, e.g. counting votes or using RRF', 'By averaging the query embeddings'], a: 2,
        why: 'Each phrasing finds a slightly different set. Fusing the lists rewards docs that several queries agree on and adds coverage.' },
      { q: 'What is the main risk of HyDE?',
        o: ['It needs a bigger index', 'It cannot handle short questions', 'It removes the citations', 'The fake answer can contain made-up facts, so it must never be shown as the answer'], a: 3,
        why: 'The hypothetical answer is just a search probe. The final answer must come from the real documents it helps find.' }
    ],
    tryit: {
      task: 'Write <code>multi_query(queries, search, k=3)</code> that runs <code>search(q)</code> for every query, counts in how many result lists each doc appears, and returns the top <code>k</code> docs by votes. Test with the fake <code>search</code> in the solution: the answer should be <code>["C", "A", "B"]</code>.',
      hint: 'Keep a dict <code>votes</code>; for each hit do <code>votes[d] = votes.get(d, 0) + 1</code>. Python’s <code>sorted</code> is stable, so ties keep the order in which docs were first seen.',
      solution: [
        'RESULTS = {"session timeout length": ["A", "B", "C"],',
        '           "stay signed in option": ["C", "B", "A"],',
        '           "signed out after password change": ["C", "G", "H"]}',
        '',
        'def search(q):              # stand-in retriever',
        '    return RESULTS[q]',
        '',
        'def multi_query(queries, search, k=3):',
        '    votes = {}',
        '    for q in queries:',
        '        for d in search(q):',
        '            votes[d] = votes.get(d, 0) + 1',
        '    return sorted(votes, key=votes.get, reverse=True)[:k]',
        '',
        'print(multi_query(list(RESULTS), search))   # [\'C\', \'A\', \'B\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'grounded-answers': {
    quiz: [
      { q: 'Why number the sources (<code>[1]</code>, <code>[2]</code>, …) in the prompt?',
        o: ['It makes the prompt shorter', 'The model can cite them, and the app can link each claim to its source', 'Models only read numbered text', 'It sorts the sources by date'], a: 1,
        why: 'Numbers give the model a simple way to cite, and give users and checkers a way to verify every claim.' },
      { q: 'The draft says “Unused days are paid out in cash [2]”, but source [2] only says up to 5 days carry over. What should happen?',
        o: ['Keep it: it has a citation', 'Change the citation to [1]', 'Drop or flag the claim, because its source does not support it', 'Ask the user to check it'], a: 2,
        why: 'A citation is not proof. Check each claim against the source it cites and remove the ones that are not supported.' },
      { q: 'The best retrieval score is 0.31 and the threshold is 0.50. What should the bot do?',
        o: ['Say it cannot find the answer in the handbook', 'Answer from the model’s general knowledge', 'Use the 0.31 chunk anyway', 'Lower the threshold for this question'], a: 0,
        why: 'Below the threshold, the sources are probably unrelated. An honest “I don’t know” beats a confident guess.' },
      { q: 'Which is the best way to check whether a cited source supports a claim, beyond exact matching?',
        o: ['Count the words in both', 'Check that the citation number exists', 'Trust the model if it sounds sure', 'Ask a judge model (or entailment model) whether the passage supports the claim'], a: 3,
        why: 'Exact matching only works for numbers and fixed phrases. A judge or entailment check handles paraphrased claims.' }
    ],
    tryit: {
      task: 'Write <code>check(claims, sources)</code>. Each claim is a dict with <code>text</code>, <code>cite</code> (a source number) and <code>fact</code> (a key phrase). Keep a claim only if its <code>fact</code> appears in the cited source. Return the kept claim texts with their citation, like <code>"New staff get 20 vacation days a year. [1]"</code>.',
      hint: 'Use <code>sources.get(c["cite"], "")</code> so a citation to a missing source simply fails, then test <code>c["fact"] in ...</code>.',
      solution: [
        'sources = {1: "New staff get 20 vacation days per year.",',
        '           2: "Up to 5 unused days carry over to next year."}',
        'claims = [',
        '    {"text": "New staff get 20 vacation days a year.", "cite": 1, "fact": "20 vacation days"},',
        '    {"text": "Up to 5 unused days carry over.", "cite": 2, "fact": "5 unused days carry over"},',
        '    {"text": "Unused days are paid out in cash.", "cite": 2, "fact": "paid out"},',
        ']',
        '',
        'def check(claims, sources):',
        '    kept = []',
        '    for c in claims:',
        '        if c["fact"] in sources.get(c["cite"], ""):',
        '            kept.append(f\'{c["text"]} [{c["cite"]}]\')',
        '    return kept',
        '',
        'for line in check(claims, sources):',
        '    print(line)            # 2 lines; the cash claim is dropped'
      ].join('\n'),
      lang: 'python'
    }
  }
});
