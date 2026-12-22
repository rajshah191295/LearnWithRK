/* RAG & Knowledge Systems track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'metadata-filters': {
    quiz: [
      { q: 'An EU customer asks about refunds, and the top 3 results are all US or outdated pages. What is the best first fix?', o: ['Use a bigger model', 'Store a region field with each chunk and filter on it before ranking', 'Raise k from 3 to 4', 'Ask the customer to rephrase'], a: 1,
        why: 'Similarity cannot tell regions apart when the text is almost the same. Metadata saved at index time lets the search skip chunks that do not apply.' },
      { q: 'Why can filtering <b>after</b> the search (post-filter) be a problem?', o: ['It is slower than no filter', 'It can throw away most of the top k and leave too few results', 'It changes the embeddings', 'It ignores the region field'], a: 1,
        why: 'Post-filtering removes items from a top k chosen without the filter. With a small k you may keep one result, or none. Pre-filtering picks the top k only from allowed chunks.' },
      { q: 'Freshness = 0.5<sup>age / 12</sup> with age in months. What is the freshness of a chunk updated 24 months ago?', o: ['0.5', '0.25', '0.125', '0'], a: 1,
        why: '24 / 12 = 2 half-lives, so 0.5 × 0.5 = 0.25.' },
      { q: 'You <b>know</b> an old policy page was replaced by a new one. What should you do?', o: ['Rely on the freshness boost', 'Delete or archive the old page in the index', 'Give the old page a lower k', 'Nothing — the model will notice'], a: 1,
        why: 'Freshness is a soft hint for when you cannot tell. If you know a page is replaced, remove or mark it at index time so it can never win.' }
    ],
    tryit: {
      task: 'Write <code>rank(chunks, region, k=3, half_life=12)</code>: keep chunks whose <code>region</code> is the user’s region or <code>"ALL"</code>, take the top k by <code>sim</code>, then sort them by <code>0.8 * sim + 0.2 * 0.5 ** (age / half_life)</code>. Return the ids. With the lesson’s six chunks and region <code>"EU"</code> it should return <code>["refund-eu-2026", "refund-eu-2023", "shipping-eu"]</code>.',
      hint: 'Filter with a list comprehension first, then <code>sorted(..., key=lambda c: c["sim"], reverse=True)[:k]</code>, then sort again with a <code>score</code> function.',
      solution: [
        'CHUNKS = [',
        '    {"id": "refund-us",      "region": "US",  "age": 3,  "sim": 0.91},',
        '    {"id": "refund-us-faq",  "region": "US",  "age": 8,  "sim": 0.90},',
        '    {"id": "refund-eu-2023", "region": "EU",  "age": 36, "sim": 0.89},',
        '    {"id": "refund-eu-2026", "region": "EU",  "age": 2,  "sim": 0.86},',
        '    {"id": "shipping-eu",    "region": "EU",  "age": 5,  "sim": 0.52},',
        '    {"id": "warranty",       "region": "ALL", "age": 10, "sim": 0.48},',
        ']',
        '',
        'def rank(chunks, region, k=3, half_life=12):',
        '    pool = [c for c in chunks if c["region"] in (region, "ALL")]',
        '    top = sorted(pool, key=lambda c: c["sim"], reverse=True)[:k]',
        '    def score(c):',
        '        return 0.8 * c["sim"] + 0.2 * 0.5 ** (c["age"] / half_life)',
        '    return [c["id"] for c in sorted(top, key=score, reverse=True)]',
        '',
        'print(rank(CHUNKS, "EU"))',
        '# [\'refund-eu-2026\', \'refund-eu-2023\', \'shipping-eu\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'graph-rag': {
    quiz: [
      { q: 'Why did plain vector search miss “Team Atlas is led by Mina Sato.”?', o: ['The chunk was too long', 'It does not mention Billing, so it is not similar to the question', 'Names cannot be embedded', 'The index was out of date'], a: 1,
        why: 'Vector search scores each chunk against the question. The second fact never mentions Billing, so it scores low and stays out of the top k.' },
      { q: 'What is a triple in a knowledge graph?', o: ['Three chunks merged into one', 'A fact written as subject → relation → object', 'A three-layer neural network', 'Three copies of a document'], a: 1,
        why: 'Each fact is one edge: for example Billing → owned by → Team Atlas. Entities become nodes, relations become edges.' },
      { q: 'Starting at Billing with hops = 2, which node is <b>not</b> reached? (Billing → Team Atlas → Mina Sato → Tokyo)', o: ['Team Atlas', 'Mina Sato', 'Refunds', 'Tokyo'], a: 3,
        why: 'Team Atlas is 1 hop away; Mina Sato and Refunds are 2 hops; Tokyo is 3 hops, so a 2-hop walk stops before it.' },
      { q: 'Which question benefits most from GraphRAG’s <b>community summaries</b>?', o: ['“What is the refund window?”', '“What are the main themes across all incident reports?”', '“What is 2 + 2?”', '“Who wrote page 3?”'], a: 1,
        why: 'Global, big-picture questions need information spread across the whole collection. Pre-written community summaries cover that; single-fact lookups do not need them.' }
    ],
    tryit: {
      task: 'Write <code>walk(triples, start, hops)</code> that returns the facts reached by a breadth-first walk: at each hop, take every triple whose subject is in the current frontier, then move the frontier to their objects. Check that <code>walk(TRIPLES, "Billing", 2)</code> returns 4 facts and that <code>hops=3</code> also reaches Tokyo.',
      hint: 'Keep two lists: <code>found</code> and <code>frontier</code>. In each loop: <code>step = [t for t in triples if t[0] in frontier]</code>.',
      solution: [
        'TRIPLES = [("Billing", "owned by", "Team Atlas"),',
        '           ("Team Atlas", "led by", "Mina Sato"),',
        '           ("Billing", "sends", "Invoices"),',
        '           ("Team Atlas", "owns", "Refunds"),',
        '           ("Mina Sato", "based in", "Tokyo")]',
        '',
        'def walk(triples, start, hops):',
        '    found, frontier = [], [start]',
        '    for _ in range(hops):',
        '        step = [t for t in triples if t[0] in frontier]',
        '        found += step',
        '        frontier = [t[2] for t in step]',
        '    return found',
        '',
        'print(len(walk(TRIPLES, "Billing", 2)))             # 4',
        'print(walk(TRIPLES, "Billing", 3)[-1])              # (\'Mina Sato\', \'based in\', \'Tokyo\')'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tables-pdfs': {
    quiz: [
      { q: 'A table is extracted as plain text and cut every 12 words. What usually goes wrong?', o: ['Nothing — numbers are numbers', 'Rows end up in chunks without their header, so the model cannot tell the columns apart', 'The file gets bigger', 'The embeddings become negative'], a: 1,
        why: 'A chunk like “120 140 South 95 80” has no column names. The model has to guess whether 95 or 80 is the Q2 figure.' },
      { q: 'What is a good way to chunk a table for RAG?', o: ['One chunk per row with the header repeated in each', 'Drop the table and keep only the text', 'One chunk per number', 'Turn the table into an image'], a: 0,
        why: 'Each row chunk then makes sense alone: “Region: South | Q1: 95 | Q2: 80”. Many teams also add one summary chunk for the whole table.' },
      { q: 'How do you make a chart in a PDF searchable?', o: ['You can’t', 'Ask a vision model for a text caption, embed the caption and keep a link to the image', 'Embed the file name', 'Increase the chunk size'], a: 1,
        why: 'Text search needs text. A caption describes the chart in words; the image link lets you show or re-check it later.' },
      { q: 'A user asks for the total of the Q2 column. What is the most reliable approach?', o: ['Let the model add the numbers in its head', 'Keep the table as structured data and compute the sum in code', 'Retrieve more chunks', 'Round the numbers first'], a: 1,
        why: 'Models can slip on arithmetic, especially with many numbers. Code over the stored table is exact: 140 + 80 + 75 = 295.' }
    ],
    tryit: {
      task: 'Write <code>table_chunks(table, page)</code> that turns a table (first row = header) into one text chunk per row, with the header repeated: <code>"Region: South | Q1: 95 | Q2: 80"</code>. Return a list of <code>(text, page)</code> pairs. Then compute the Q2 total from the same table in code.',
      hint: 'Use <code>zip(header, row)</code> and <code>" | ".join(...)</code>. For the total: <code>sum(row[2] for row in table[1:])</code>.',
      solution: [
        'TABLE = [["Region", "Q1", "Q2"],',
        '         ["North", 120, 140],',
        '         ["South", 95, 80],',
        '         ["West", 60, 75]]',
        '',
        'def table_chunks(table, page):',
        '    head = table[0]',
        '    out = []',
        '    for row in table[1:]:',
        '        text = " | ".join(f"{h}: {v}" for h, v in zip(head, row))',
        '        out.append((text, page))',
        '    return out',
        '',
        'for c in table_chunks(TABLE, page=3):',
        '    print(c)          # (\'Region: South | Q1: 95 | Q2: 80\', 3) ...',
        'print(sum(row[2] for row in TABLE[1:]))   # 295'
      ].join('\n'),
      lang: 'python'
    }
  },

  'long-context-vs-rag': {
    quiz: [
      { q: 'A 60k-token contract, a 200k-token window, and 10 questions in total. What is a sensible choice?', o: ['RAG — always', 'Long context: it fits and costs little for so few questions', 'Neither — split the contract into 10 files', 'Fine-tune a model on the contract'], a: 1,
        why: 'It fits in 30% of the window and 10 questions cost about $1.80 at the toy price. The model sees every clause, so nothing is missed by retrieval.' },
      { q: 'The same contract gets 1,000 questions a day. Long context sends 60k tokens per question; RAG sends 3k. How much cheaper is RAG?', o: ['2×', '10×', '20×', 'The same'], a: 2,
        why: '60,000 / 3,000 = 20. Input tokens are paid on every call, so re-reading the whole document each time adds up fast.' },
      { q: 'A company wiki has 3.6M tokens and the window is 200k. What follows?', o: ['Send it in one call anyway', 'It is 18× too big, so you must retrieve (or summarise) first', 'Lower the temperature', 'Use a smaller embedding'], a: 1,
        why: '3,600,000 / 200,000 = 18. It cannot fit, so RAG chooses what to send.' },
      { q: 'What does “lost in the middle” warn about?', o: ['Chunks lost during indexing', 'Facts in the middle of a very long prompt are easier for the model to miss', 'Network packets dropped mid-call', 'Middle-sized models are worse'], a: 1,
        why: 'Models tend to use the start and end of long inputs better than the middle, so stuffing the window can hide key facts.' }
    ],
    tryit: {
      task: 'Write <code>plan(corpus, questions, window=200_000, k=5, chunk=600)</code> that returns <code>"rag"</code> if the corpus does not fit or if there are more than 100 questions, otherwise <code>"long"</code>. Then write <code>cost(tokens, questions, price=3 / 1_000_000)</code> and print the plan and cost for the three cases in the lesson.',
      hint: 'Tokens per question are <code>k * chunk</code> for RAG and the whole corpus for long context. Cost = tokens per question × questions × price.',
      solution: [
        'def plan(corpus, questions, window=200_000, k=5, chunk=600):',
        '    if corpus > window or questions > 100:',
        '        return "rag", k * chunk',
        '    return "long", corpus',
        '',
        'def cost(tokens, questions, price=3 / 1_000_000):',
        '    return tokens * questions * price',
        '',
        'for corpus, questions in [(60_000, 10), (60_000, 1_000), (3_600_000, 1_000)]:',
        '    mode, per_q = plan(corpus, questions)',
        '    print(mode, f"${cost(per_q, questions):.2f}")',
        '# long $1.80 · rag $9.00 · rag $9.00'
      ].join('\n'),
      lang: 'python'
    }
  }
});
