/* Vector Databases track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core ideas',
      rows: [
        ['Embedding', 'A fixed-length vector a model makes from text or images; similar meaning → nearby vectors'],
        ['Vector database', 'Stores vectors with ids and metadata, and finds the nearest ones fast'],
        ['kNN', 'The k nearest neighbours of a query vector'],
        ['Brute force (flat)', 'Score every vector: exact, recall 100%, cost N × d per query'],
        ['Same model rule', 'Queries and documents must be embedded with the same model and version']
      ]
    },
    {
      h: 'Similarity metrics',
      rows: [
        ['Cosine', 'Angle only; from −1 to 1; higher = more similar'],
        ['Dot product', 'Angle × lengths; equals cosine on unit vectors'],
        ['L2 (Euclidean)', 'Straight-line distance; lower = more similar'],
        ['Normalise', 'v / |v|; then cosine, dot and L2 rank the same (L2² = 2 − 2·cos)'],
        ['pgvector operators', '<code>&lt;-&gt;</code> L2 · <code>&lt;#&gt;</code> negative inner product · <code>&lt;=&gt;</code> cosine distance']
      ]
    },
    {
      h: 'Indexes and tuning',
      rows: [
        ['IVF', 'k-means cells; search the nprobe nearest cells'],
        ['HNSW', 'Layered graph, greedy walk; knobs M, ef_construction, ef_search'],
        ['Recall@k', '|true top-k ∩ returned top-k| ÷ k, measured against brute force'],
        ['Golden set', 'Fixed, representative queries re-run after every change'],
        ['Pick a setting', 'The cheapest one that meets the recall target and the latency SLO']
      ]
    },
    {
      h: 'Retrieval quality',
      rows: [
        ['Filtered search', 'Apply metadata filters inside the search, not after it'],
        ['Selectivity', 'Very selective filter → scan the small subset exactly'],
        ['Hybrid search', 'Keyword (BM25) + vectors; fuse with RRF: Σ 1 / (60 + rank)'],
        ['Re-ranking', 'Retrieve wide (e.g. 50), re-rank with a cross-encoder, keep the best few']
      ]
    },
    {
      h: 'Scale and operations',
      rows: [
        ['Memory', 'N × d × bytes × index overhead × replicas'],
        ['PQ', 'Pieces → 1-byte centroid ids; e.g. 3,072 B → 96 B (32×); re-score the short list'],
        ['Sharding', 'Split data; scatter-gather every query; slowest shard sets latency'],
        ['Replicas', 'Copies for throughput and failover; hedge slow requests'],
        ['Deletes', 'Tombstones until compaction; alert on deleted share'],
        ['Model upgrade', 'Re-embed into a new index, test, switch an alias, keep the old one']
      ]
    },
    {
      h: 'Multi-tenancy checklist',
      rows: [
        ['Tenant source', 'From the signed auth token, never from the request body'],
        ['Enforcement', 'One server-side layer adds the filter; no tenant → refuse'],
        ['Test', 'A CI test that tenant A can never see tenant B'],
        ['Layout', 'Small tenants shared + filter; large or regulated tenants in their own index']
      ]
    }
  ],
  project: {
    title: 'Build a Tiny Vector Search Engine',
    intro: 'Build a small vector search engine for PaperKite’s help centre with only the Python standard library: a stand-in embedding, exact search, filters, an IVF index and a recall report. You will see every trade-off from the track in under 200 lines.',
    steps: [
      '<b>Embed and normalise.</b> Use the starter’s <code>embed()</code> (a hashing stand-in for a model) on 30 short help articles; store id, text, lang and the unit vector.',
      '<b>Exact search.</b> Write <code>knn(q, k)</code> with a heap. This is your ground truth.',
      '<b>Filters.</b> Add <code>where={"lang": "ja"}</code>. Compare post-filtering the top-k with filtering inside the scan.',
      '<b>IVF index.</b> Pick 4 centroids (simple k-means, a few rounds), file each vector in a list, and search the <code>nprobe</code> nearest lists.',
      '<b>Recall report.</b> For 10 golden queries, print recall@5 and the number of distances computed for nprobe = 1, 2, 4.',
      '<b>Hybrid.</b> Add a keyword score (count of shared words) and fuse it with the vector ranking using RRF (k = 60).',
      '<b>Updates.</b> Support upsert and delete with tombstones, plus a <code>compact()</code> that rebuilds the lists.'
    ],
    starter: [
      '# Tiny vector search · standard library only',
      'import hashlib, heapq, math',
      '',
      'DIM = 64',
      '',
      'def embed(text):',
      '    """Stand-in for a model: hash word trigrams into DIM buckets."""',
      '    v = [0.0] * DIM',
      '    words = text.lower().split()',
      '    for w in words:',
      '        for i in range(max(1, len(w) - 2)):',
      '            h = int(hashlib.md5(w[i:i + 3].encode()).hexdigest(), 16)',
      '            v[h % DIM] += 1.0',
      '    n = math.sqrt(sum(x * x for x in v)) or 1.0',
      '    return [x / n for x in v]          # unit length',
      '',
      'def dot(a, b):',
      '    return sum(x * y for x, y in zip(a, b))',
      '',
      'DOCS = [  # (id, lang, text)',
      '    (1, "en", "how to get a refund for my order"),',
      '    (2, "en", "reset a forgotten password"),',
      '    (3, "en", "track where my parcel is"),',
      '    (4, "ja", "refund policy for japan customers"),',
      '    (5, "ja", "password reset for japan accounts")]',
      'INDEX = [(i, lang, embed(t)) for i, lang, t in DOCS]',
      '',
      'def knn(q, k=3):',
      '    qv = embed(q)',
      '    return heapq.nlargest(k, ((round(dot(qv, v), 3), i) for i, _, v in INDEX))',
      '',
      'print(knn("money back on an order"))   # TODO: steps 3-7'
    ].join('\n'),
    done: [
      '<code>knn()</code> returns the same ids as sorting every score.',
      'Filtered search always returns k results when k matching documents exist.',
      'The recall report shows recall rising and work growing as nprobe goes 1 → 2 → 4.',
      'Hybrid search ranks an article containing an exact code above a vague one.',
      'After deletes and <code>compact()</code>, deleted ids never appear and the deleted count is 0.'
    ],
    stretch: [
      'Add a simple HNSW-style graph (one layer, greedy walk with a candidate list) and compare it with IVF.',
      'Add 8-bit scalar quantisation and measure memory saved against recall lost.',
      'Store a model id with the index and refuse queries from a different <code>embed()</code> version.',
      'Shard the index into 3 parts and merge the results with scatter-gather.'
    ]
  }
};
