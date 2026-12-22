/* RAG & Knowledge Systems track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-rag': {
    quiz: [
      { q: 'What are the three steps of RAG, in order?', o: ['Train, test, deploy', 'Generate, then retrieve, then check', 'Retrieve relevant text, add it to the prompt, then generate the answer', 'Embed the model, index the prompt, fine-tune the answer'], a: 2,
        why: 'Retrieve → augment → generate. The model answers from the text placed in its prompt.' },
      { q: 'Why did the model alone answer “Maybe 15 days?”', o: ['The question was too long', 'It never saw ShopCo’s private handbook, so it guessed', 'The temperature was too high', 'RAG was switched on'], a: 1,
        why: 'A model only knows its training data. Private and recent facts are missing, so it fills the gap with a plausible guess.' },
      { q: 'The vacation policy changes from 20 to 22 days. What is the RAG way to update the answers?', o: ['Retrain the model', 'Edit the document (and re-index it)', 'Add “22” to every prompt by hand', 'Nothing can be done'], a: 1,
        why: 'Knowledge lives in the documents. Change the document, and the next retrieval brings back the new fact.' },
      { q: 'In the lesson, why were only doc 0 and doc 3 put in the prompt?', o: ['They were the shortest', 'They had the highest retrieval scores (top k = 2)', 'The model asked for them', 'They were added most recently'], a: 1,
        why: 'Retrieval scores every doc and keeps the top k. doc 0 shared 5 words with the question and doc 3 shared 2.' }
    ],
    tryit: {
      task: 'Make the RAG pipeline honest. Add a <code>min_score</code> to <code>retrieve()</code> so docs that share fewer than 2 words are dropped. If nothing is left, <code>rag()</code> must return <code>"I don\'t know"</code> instead of calling the model. Test with “How many vacation days do new staff get?” and “Where is the car park?”.',
      hint: 'Keep <code>(score, i)</code> pairs, filter with <code>if s >= min_score</code>, then sort. In <code>rag()</code>, check <code>if not hits</code> before building the prompt.',
      solution: [
        'import re',
        'DOCS = ["Vacation: new staff get 20 days a year.",',
        '        "Office: open 9 am to 6 pm on weekdays.",',
        '        "Laptops: ask IT for one on day one.",',
        '        "Vacation days roll over, up to 5 days."]',
        'words = lambda t: set(re.findall(r"[a-z0-9]+", t.lower()))',
        '',
        'def llm(prompt):                       # stand-in model',
        '    return "Per " + prompt.splitlines()[1]',
        '',
        'def retrieve(question, k=2, min_score=2):',
        '    q = words(question)',
        '    scored = [(len(q & words(d)), i) for i, d in enumerate(DOCS)]',
        '    kept = [(s, i) for s, i in scored if s >= min_score]',
        '    return [i for s, i in sorted(kept, reverse=True)[:k]]',
        '',
        'def rag(question):',
        '    hits = retrieve(question)',
        '    if not hits:',
        '        return "I don\'t know"         # nothing relevant found',
        '    context = "\\n".join(f"[doc {i}] {DOCS[i]}" for i in hits)',
        '    return llm(f"Context:\\n{context}\\nQuestion: {question}")',
        '',
        'print(rag("How many vacation days do new staff get?"))',
        '# Per [doc 0] Vacation: new staff get 20 days a year.',
        'print(rag("Where is the car park?"))   # I don\'t know'
      ].join('\n'),
      lang: 'python'
    }
  },

  'chunking': {
    quiz: [
      { q: 'With 18 words, size 8 and no overlap, how many chunks does <code>chunk()</code> make?', o: ['2', '3', '4', '18'], a: 1,
        why: 'Chunks start at words 0, 8 and 16: 8 + 8 + 2 words = 3 chunks.' },
      { q: 'Why did fixed-size chunking give the wrong answer “30 days”?', o: ['The model cannot read numbers', 'The cut split the refund sentence, so the best-matching chunk held the returns window instead', 'The chunks were too small to embed', 'Overlap was too large'], a: 1,
        why: '“Refunds reach” ended chunk 0 and “your card in 5 days” started chunk 1. Chunk 0 matched best, and its only number was 30.' },
      { q: 'With size 8 and overlap 2, how many words does each new chunk move forward?', o: ['2', '6', '8', '10'], a: 1,
        why: '<code>step = size - overlap = 8 - 2 = 6</code>, so chunks start at words 0, 6 and 12.' },
      { q: 'What is the main cost of overlap?', o: ['Answers become wrong', 'More text is stored and near-duplicate chunks can be returned', 'The model needs fine-tuning', 'Chunks lose their headings'], a: 1,
        why: 'In the lesson 22 words were stored instead of 18. At scale that means more vectors, more storage and some repeated hits.' }
    ],
    tryit: {
      task: 'Write <code>chunk_by_sentence(text, max_words=12)</code>: split the text into sentences, then <b>merge</b> neighbouring sentences into one chunk while the total stays at or under <code>max_words</code>. A sentence is never cut. Print each chunk with its word count.',
      hint: 'Split on <code>". "</code> and add the full stop back. Keep a <code>current</code> list of sentences; if adding the next one would pass the limit, close the chunk and start a new one.',
      solution: [
        'def chunk_by_sentence(text, max_words=12):',
        '    sentences = [s.strip().rstrip(".") + "." for s in text.split(". ") if s.strip()]',
        '    chunks, current = [], []',
        '    for s in sentences:',
        '        size = sum(len(c.split()) for c in current)',
        '        if current and size + len(s.split()) > max_words:',
        '            chunks.append(" ".join(current))   # close the chunk',
        '            current = []',
        '        current.append(s)',
        '    if current:',
        '        chunks.append(" ".join(current))',
        '    return chunks',
        '',
        'text = ("Returns are free within 30 days. "',
        '        "Refunds reach your card in 5 days. "',
        '        "Gift cards cannot be refunded.")',
        'for c in chunk_by_sentence(text):',
        '    print(len(c.split()), c)',
        '# 6 + 7 = 13 words would pass 12, so:',
        '# 6 Returns are free within 30 days.',
        '# 12 Refunds reach your card in 5 days. Gift cards cannot be refunded.'
      ].join('\n'),
      lang: 'python'
    }
  },

  'embeddings-search': {
    quiz: [
      { q: 'What is an embedding?', o: ['A compressed copy of the document', 'A list of numbers that represents the meaning of a text', 'A keyword index', 'The model’s answer'], a: 1,
        why: 'An embedding model maps text to a vector. Texts with similar meaning get vectors that point in similar directions.' },
      { q: 'Why did keyword search pick “Laptop bags for sale”?', o: ['It had the highest cosine score', 'It was the only doc sharing a word (“laptop”) with the query', 'It was the newest doc', 'It was the shortest doc'], a: 1,
        why: 'Keyword search matches exact words, not meaning. “Computer won’t power up?” shares no words with “laptop will not turn on”.' },
      { q: 'Cosine similarity of q = [0.8, 0.1, 0.1, 0] and d0 = [0.9, 0.1, 0, 0] is about…', o: ['0.73', '0.85', '0.99', '1.62'], a: 2,
        why: 'Dot product 0.73, lengths 0.81 and 0.91: 0.73 / (0.81 × 0.91) ≈ 0.99.' },
      { q: 'The pizza question’s best score was 0.13. What should the system do?', o: ['Answer from the travel doc anyway', 'Treat it as no good match (below the minimum score) and say it does not know', 'Raise the score to 0.5', 'Use keyword search instead and answer from any hit'], a: 1,
        why: 'Nearest-neighbour search always returns a “best” doc. A minimum score stops weak matches from becoming confident wrong answers.' }
    ],
    tryit: {
      task: 'Write <code>top_k(query_vec, docs, k=2, min_score=0.5)</code> that returns up to k <code>(score, text)</code> pairs, best first, keeping only scores ≥ <code>min_score</code>. Normalise every vector to length 1 first, so cosine is a plain dot product. Test with the lesson’s laptop and pizza vectors.',
      hint: 'A unit vector is <code>[x / length for x in v]</code>. After normalising, <code>cosine(a, b) == sum(x * y for x, y in zip(a, b))</code>.',
      solution: [
        'import math',
        '',
        'def unit(v):',
        '    n = math.hypot(*v)',
        '    return [x / n for x in v]',
        '',
        'DOCS = {"Computer won\'t power up?": [.9, .1, 0, 0],',
        '        "Refunds take 5 days":      [.1, .9, .1, 0],',
        '        "Book trips in the portal": [0, .2, .9, 0],',
        '        "Laptop bags for sale":     [.5, .4, .1, 0]}',
        'UNIT = {t: unit(v) for t, v in DOCS.items()}     # normalise once',
        '',
        'def top_k(query_vec, k=2, min_score=0.5):',
        '    q = unit(query_vec)',
        '    scored = [(sum(a * b for a, b in zip(q, v)), t)',
        '              for t, v in UNIT.items()]',
        '    good = [(round(s, 2), t) for s, t in scored if s >= min_score]',
        '    return sorted(good, reverse=True)[:k]',
        '',
        'print(top_k([.8, .1, .1, 0]))',
        '# [(0.99, "Computer won\'t power up?"), (0.85, "Laptop bags for sale")]',
        'print(top_k([0, .1, .1, .9]))   # [] - no good match'
      ].join('\n'),
      lang: 'python'
    }
  },

  'vector-index': {
    quiz: [
      { q: 'How many distance calculations does brute force need for one query over 16 vectors?', o: ['3', '4', '8', '16'], a: 3,
        why: 'Brute force compares the query with every stored vector: 16 calculations, and the result is exact.' },
      { q: 'With 4 clusters of 4 vectors and nprobe = 1, how many calculations does the cluster index need?', o: ['4', '8', '12', '16'], a: 1,
        why: '4 to compare with the centres, plus 4 inside the nearest cluster = 8.' },
      { q: 'Why was recall@3 only 2/3 with nprobe = 1?', o: ['The index was built wrong', 'The true nearest vector was in cluster B, which was never searched', 'Distances were rounded', 'k was too small'], a: 1,
        why: 'Near a cluster border, a true neighbour can belong to a cluster whose centre is not the closest. Searching only cluster A missed it.' },
      { q: 'What happens when you raise nprobe?', o: ['Faster and lower recall', 'Slower and higher recall', 'No change', 'The index must be rebuilt'], a: 1,
        why: 'More clusters searched means more calculations but fewer missed neighbours. nprobe is the speed ↔ recall dial.' }
    ],
    tryit: {
      task: 'Measure recall properly. Generate 2,000 random 2-D points and 50 random queries (use <code>random.seed(1)</code>). Group the points into 20 clusters by assigning each to the nearest of 20 random “centres”. For nprobe = 1, 2 and 4, print the average recall@5 against brute force and the average number of distance calculations.',
      hint: 'Pick the 20 centres with <code>random.sample(points, 20)</code>. Build <code>clusters = {c: [points...]}</code> once. Recall for one query = <code>len(set(found) & set(exact)) / 5</code>.',
      solution: [
        'import random',
        'from math import dist',
        'random.seed(1)',
        'pts = [(random.random(), random.random()) for _ in range(2000)]',
        'queries = [(random.random(), random.random()) for _ in range(50)]',
        'centres = random.sample(pts, 20)',
        'clusters = {c: [] for c in range(20)}',
        'for p in pts:                         # build the index once',
        '    c = min(range(20), key=lambda c: dist(p, centres[c]))',
        '    clusters[c].append(p)',
        '',
        'def search(q, k=5, nprobe=1):',
        '    near = sorted(range(20), key=lambda c: dist(q, centres[c]))[:nprobe]',
        '    cand = [p for c in near for p in clusters[c]]',
        '    return sorted(cand, key=lambda p: dist(q, p))[:k], 20 + len(cand)',
        '',
        'for nprobe in (1, 2, 4):',
        '    rec, calcs = 0, 0',
        '    for q in queries:',
        '        exact = sorted(pts, key=lambda p: dist(q, p))[:5]',
        '        found, n = search(q, nprobe=nprobe)',
        '        rec += len(set(found) & set(exact)) / 5',
        '        calcs += n',
        '    print(nprobe, round(rec / 50, 2), calcs // 50, "vs", len(pts))'
      ].join('\n'),
      lang: 'python'
    }
  }
});
