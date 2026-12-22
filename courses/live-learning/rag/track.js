/* RAG & Knowledge Systems track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'RAG basics',
      rows: [
        ['RAG', 'Retrieval-augmented generation: <b>retrieve</b> passages from your documents, put them in the prompt, then <b>generate</b> an answer from them'],
        ['Why', 'The model does not know your private or recent documents; RAG adds them at question time, with sources you can check'],
        ['Pipeline', 'Ingest: parse → chunk → embed → index. Query: embed the question → search → (rerank) → prompt with chunks → answer'],
        ['Prompt shape', '<code>SYSTEM + "Answer only from these sources:" + chunks + question</code>']
      ]
    },
    {
      h: 'Chunking',
      rows: [
        ['Chunk', 'A small piece of a document that is embedded and retrieved on its own (often 200–800 tokens)'],
        ['Size trade-off', 'Too small: facts lose their context. Too big: noisy matches and wasted prompt tokens'],
        ['Overlap', 'Repeat a little text between neighbours so a fact cut at a boundary still appears whole once'],
        ['Structure-aware', 'Split on headings, paragraphs and list items; carry the heading into every chunk']
      ]
    },
    {
      h: 'Embeddings & vector indexes',
      rows: [
        ['Embedding', 'A vector of numbers that captures meaning; similar texts get nearby vectors'],
        ['Cosine similarity', '<code>dot(a, b) / (|a| · |b|)</code>: 1 = same direction, 0 = unrelated'],
        ['Brute force', 'Compare the query with every vector: exact, but slow for millions'],
        ['Approximate (ANN)', 'Search only promising regions or graph neighbours: much faster, slightly lower recall'],
        ['Recall vs speed', 'Tune the index (lists probed, neighbours visited) and measure recall against brute force']
      ]
    },
    {
      h: 'Better retrieval',
      rows: [
        ['BM25', 'Keyword scoring: rare words that match count more; great for codes, names and exact terms'],
        ['Hybrid search', 'Run keyword and vector search, then merge the lists'],
        ['RRF', 'Reciprocal rank fusion: <code>score = Σ 1 / (60 + rank)</code> across the lists — no score scaling needed'],
        ['Reranking', 'Retrieve many fast (e.g. 50), then a cross-encoder reads question + chunk together and re-sorts; keep the top few'],
        ['Query rewriting', 'Let the LLM clarify the question, write several versions (multi-query), or a fake answer to search with (HyDE)']
      ]
    },
    {
      h: 'Grounded answers',
      rows: [
        ['Citations', 'Number the sources in the prompt and ask for <code>[id]</code> after each claim'],
        ['Check claims', 'Verify each cited id was retrieved and that the source supports the sentence'],
        ['“I don’t know”', 'If the best score is under a threshold, or the sources do not answer it, say so and point to a person'],
        ['Conflicts', 'Prefer the newest or most authoritative source, or show both and say they differ']
      ]
    },
    {
      h: 'Advanced retrieval',
      rows: [
        ['Metadata', 'Store source, date, owner, product, access group with every chunk'],
        ['Filters', 'Apply them <b>inside</b> the search, before ranking; add a freshness boost for newer chunks'],
        ['GraphRAG', 'Extract entity → relation → entity facts; walk the links for questions that need several hops'],
        ['PDFs & tables', 'Parse the layout; keep table headers with every row; turn figures into captions'],
        ['Long context vs RAG', 'Small, rarely asked, stable → read it all. Big, busy or changing → retrieve. Count tokens, money and seconds']
      ]
    },
    {
      h: 'Evaluating RAG',
      rows: [
        ['Eval set', 'Real questions + the gold chunks that answer them (+ a reference answer)'],
        ['Recall@k', 'Share of gold chunks in the top k: <code>len(set(got[:k]) &amp; gold) / len(gold)</code>'],
        ['MRR', 'Mean of 1 / rank of the first relevant chunk (0 if none)'],
        ['Faithfulness', 'Share of the answer’s claims supported by the retrieved context'],
        ['Answer relevance', 'Does the answer address the question? Check LLM judges against human labels'],
        ['Rule', 'Score retrieval and generation separately so you know which half to fix']
      ]
    },
    {
      h: 'Security',
      rows: [
        ['Access control', 'Copy source permissions onto chunks; filter by the user’s groups in the search'],
        ['Prompt injection', 'Retrieved text can carry instructions. Wrap it as data, prefer trusted sources, guard the output'],
        ['Output guard', 'Links and e-mails on an allow-list; cited ids must be ones you retrieved'],
        ['PII', 'Redact at ingestion, before embedding; keep it out of prompts and logs'],
        ['Audit log', 'Who asked, which chunks were used, what was answered or blocked']
      ]
    },
    {
      h: 'Cost, latency & production',
      rows: [
        ['Cost driver', 'Input tokens = system + question + k × chunk size, on every question'],
        ['Cut cost', 'Retrieve wide, rerank, send few; shorter prompts; cache repeated questions'],
        ['Cut wait', 'Stream the answer: first words in under a second'],
        ['Answer cache', 'Key = normalized question + index version (+ access group); semantic caches need very high thresholds'],
        ['Ingestion', 'Nightly, incremental (hash compare), delete removed docs, bump the index version'],
        ['Watch', 'Answer rate, “I don’t know” rate, thumbs down, latency p50 / p95, cost per question, source freshness'],
        ['Feedback loop', 'Thumbs down → read the trace → fix → add an eval case']
      ]
    }
  ],
  project: {
    title: 'Build a small RAG over your own notes',
    intro: 'Put the whole track into practice: build a tiny RAG system over a folder of your own notes (Markdown or text files). It chunks, embeds, retrieves and answers with citations, and you measure it with recall@k on questions you write yourself. The starter runs with only the Python standard library: <code>embed()</code> is a toy bag-of-words vector and <code>llm()</code> is a stand-in, so everything works offline; swap in a real embedding model and LLM later.',
    steps: [
      '<b>Load your notes.</b> Read every <code>.md</code> / <code>.txt</code> file in a folder into <code>{"id": filename, "text": ...}</code> records.',
      '<b>Chunk.</b> Split each note on blank lines (paragraphs), merge short ones up to ~120 words, and give each chunk an id like <code>notes.md#3</code>.',
      '<b>Embed and index.</b> Turn each chunk into a vector with <code>embed()</code> and keep a list of <code>(chunk_id, vector, text)</code>. That list is your vector index.',
      '<b>Retrieve.</b> Embed the question, score every chunk with cosine similarity, and return the top k. Add a keyword score and fuse the two lists with RRF for a hybrid search.',
      '<b>Answer with citations.</b> Build a prompt that numbers the chunks and asks for <code>[chunk_id]</code> after each claim. If the best score is under a threshold, answer “I don’t know”.',
      '<b>Write an eval set.</b> Write 10 questions about your notes and, for each, the chunk ids that answer it.',
      '<b>Measure recall@k.</b> Run every question, compute recall@3 and MRR, and print the questions that missed.',
      '<b>Improve and re-measure.</b> Change one thing at a time — chunk size, overlap, hybrid search, query rewriting — and keep the change only if recall goes up.'
    ],
    starter: [
      'import math, re, pathlib',
      'from collections import Counter',
      '',
      'NOTES = pathlib.Path("notes")          # a folder of .md / .txt files',
      'MIN_SCORE = 0.15',
      '',
      'def chunk(doc_id, text, max_words=120):',
      '    parts, cur = [], []',
      '    for para in re.split(r"\\n\\s*\\n", text):',
      '        cur += para.split()',
      '        if len(cur) >= max_words:',
      '            parts.append(" ".join(cur)); cur = []',
      '    if cur:',
      '        parts.append(" ".join(cur))',
      '    return [(f"{doc_id}#{i}", p) for i, p in enumerate(parts)]',
      '',
      'def embed(text):                       # toy: word counts as a vector',
      '    return Counter(re.findall(r"[a-z0-9]+", text.lower()))',
      '',
      'def cosine(a, b):',
      '    dot = sum(a[w] * b[w] for w in a)',
      '    na = math.sqrt(sum(v * v for v in a.values()))',
      '    nb = math.sqrt(sum(v * v for v in b.values()))',
      '    return dot / (na * nb) if na and nb else 0.0',
      '',
      'INDEX = []                             # (chunk_id, vector, text)',
      'for f in NOTES.glob("*.*"):',
      '    for cid, text in chunk(f.name, f.read_text(encoding="utf-8")):',
      '        INDEX.append((cid, embed(text), text))',
      '',
      'def retrieve(question, k=3):',
      '    q = embed(question)',
      '    scored = sorted(((cosine(q, v), cid, t) for cid, v, t in INDEX), reverse=True)',
      '    return scored[:k]',
      '',
      'def llm(prompt):                       # stand-in: swap for a real model',
      '    return "(model answer here, with [chunk_id] citations)"',
      '',
      'def answer(question):',
      '    hits = retrieve(question)',
      '    if not hits or hits[0][0] < MIN_SCORE:',
      '        return "I don\'t know: nothing in my notes matches."',
      '    sources = "\\n".join(f"[{cid}] {t}" for _, cid, t in hits)',
      '    return llm(f"Answer only from these sources and cite them.\\n{sources}\\n\\nQ: {question}")',
      '',
      'EVAL = [  # TODO: 10 questions about your notes and the chunk ids that answer them',
      '    ("What did I decide about the budget?", {"meeting.md#2"}),',
      ']',
      '',
      'def recall_at(k, got, gold):',
      '    return len(set(got[:k]) & gold) / len(gold)',
      '',
      'scores = [recall_at(3, [cid for _, cid, _ in retrieve(q)], gold) for q, gold in EVAL]',
      'print(f"recall@3 = {sum(scores) / len(scores):.2f}")',
      'for (q, gold), s in zip(EVAL, scores):',
      '    if s < 1:',
      '        print("missed:", q)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Hybrid search:</b> add a BM25 keyword score, fuse it with the vector ranking using RRF, and compare recall@3.',
      '<b>Real embeddings:</b> replace <code>embed()</code> with any sentence-embedding model and see how recall changes on questions that use different words from your notes.',
      '<b>Faithfulness check:</b> split each answer into sentences and check that every <code>[chunk_id]</code> it cites was retrieved and contains the key words.',
      '<b>Fresh index:</b> store a hash of each file and only re-chunk and re-embed files that changed since the last run.'
    ]
  }
};
