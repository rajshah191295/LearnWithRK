/* Vector Databases track: "Check yourself" quizzes and "Try it" tasks for the Advanced lessons.
 * Numbers come from the lessons (example figures). People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'product-quantization': {
    quiz: [
      { q: 'A 768-number float32 vector is compressed with PQ into 96 one-byte codes. How big is it now, and how much smaller?', o: ['768 bytes, 4×', '96 bytes, 32×', '384 bytes, 8×', '96 bytes, 8×'], a: 1,
        why: '768 × 4 bytes = 3,072 bytes before; 96 × 1 byte = 96 bytes after; 3,072 ÷ 96 = 32.' },
      { q: 'Why does each PQ code fit in exactly one byte?', o: ['Because each piece has 8 numbers', 'Because float32 is 4 bytes', 'Because each codebook has 256 centroids, and 256 ids fit in 8 bits', 'Because vectors are normalised'], a: 2,
        why: 'A code is the id of a centroid. 256 possible ids = 2⁸, exactly one byte.' },
      { q: 'With PQ codes alone, recall@10 fell from 0.97 to 0.78 in the example. What restored most of it?', o: ['Re-scoring the top 100 PQ candidates with the original vectors', 'Adding more shards', 'Lowering ef_search', 'Switching from cosine to L2'], a: 0,
        why: 'PQ picks a short list cheaply; exact distances on that list fix the ordering. Recall went back to 0.95.' },
      { q: 'How does a PQ index score a stored vector against a query quickly?', o: ['It decompresses every vector to float32 first', 'It compares the code numbers directly', 'It uses BM25', 'It sums distances looked up in a small per-query table, one lookup per piece'], a: 3,
        why: 'Per query, distances from each query piece to all 256 centroids are computed once. Each stored vector then costs M lookups and adds.' }
    ],
    tryit: {
      task: 'Size an index for <b>50 million</b> vectors of <b>1,024</b> numbers: print the RAM in GB for float32, for float16 (2 bytes per number), and for PQ with <b>128</b> one-byte codes. Which fits in a 64 GB machine?',
      hint: 'Bytes = vectors × bytes per vector. float32: d × 4; float16: d × 2; PQ: M × 1.',
      solution: [
        'N, D, M = 50_000_000, 1024, 128',
        'sizes = {"float32": D * 4, "float16": D * 2, "pq": M}',
        'for name, b in sizes.items():',
        '    gb = N * b / 1e9',
        '    print(name, round(gb, 1), "GB", "fits" if gb < 64 else "too big")',
        '# float32 204.8 GB too big · float16 102.4 GB too big',
        '# pq 6.4 GB fits (index overhead not included)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sharding-replication': {
    quiz: [
      { q: 'Shards answer in 8, 11 and 35 ms, and merging takes 2 ms. How long does the query take?', o: ['18 ms', '37 ms', '54 ms', '56 ms'], a: 1,
        why: 'Shards work in parallel, so the query waits for the slowest (35 ms) plus the merge (2 ms) = 37 ms.' },
      { q: 'Why must each shard return a full top-k, not k divided by the number of shards?', o: ['To use more network', 'Because replicas need it', 'To make merging faster', 'The best k results overall might all be on one shard'], a: 3,
        why: 'Vectors are spread by id, not meaning. If shard C holds all three best matches, asking it for only one loses two.' },
      { q: 'What do replicas add?', o: ['Throughput and failover: copies serve reads and take over when one fails', 'More storage for new vectors', 'Better recall', 'Smaller vectors'], a: 0,
        why: 'A replica is a full copy of a shard. It does not hold new data; it serves the same data for more traffic and safety.' },
      { q: 'Shard C’s first copy is slow. The coordinator also asks C’s second copy and takes the first answer (12 ms). What is this called?', o: ['Re-ranking', 'Compaction', 'A hedged request', 'Over-fetching'], a: 2,
        why: 'Hedging trades a little extra load for a much shorter tail. Here the query fell from 37 ms to 14 ms.' }
    ],
    tryit: {
      task: 'Write <code>scatter_gather(shards, k)</code> that merges each shard’s local results into a global top-k and returns the query time (slowest shard + 2 ms merge). Test it with the lesson’s three shards, then with shard C answering in 12 ms.',
      hint: '<code>heapq.nlargest(k, ...)</code> over all (score, shard) pairs; <code>max()</code> over latencies.',
      solution: [
        'import heapq',
        'def scatter_gather(shards, k=3, merge_ms=2):',
        '    hits = [(s, n) for n, (top, _) in shards.items() for s in top]',
        '    slowest = max(ms for _, ms in shards.values())',
        '    return heapq.nlargest(k, hits), slowest + merge_ms',
        'SH = {"A": ([0.91, 0.84, 0.70], 8), "B": ([0.88, 0.86, 0.61], 11),',
        '      "C": ([0.93, 0.79, 0.75], 35)}',
        'print(scatter_gather(SH))      # C .93, A .91, B .88 · 37',
        'SH["C"] = (SH["C"][0], 12)',
        'print(scatter_gather(SH)[1])   # 14'
      ].join('\n'),
      lang: 'python'
    }
  },

  'updates-deletes': {
    quiz: [
      { q: 'What does a delete usually do inside a graph-based vector index?', o: ['Marks it with a tombstone; it is skipped at query time and removed at compaction', 'Removes the vector and repairs the graph at once', 'Moves it to another shard', 'Sets its vector to zeros'], a: 0,
        why: 'Other nodes link through it, so removing it immediately is expensive. Tombstones are cheap; compaction cleans up later.' },
      { q: 'A query wants 5 results and meets 2 tombstones among its candidates. How many candidates must it fetch?', o: ['3', '5', '7', '10'], a: 2,
        why: '5 live results + 2 skipped tombstones = 7 fetched. Tombstones are wasted work.' },
      { q: 'In the example, deleted share rose to 30%. What happened?', o: ['Nothing; tombstones are free', 'Recall slipped (0.96 → 0.89) and p95 grew (2.0 → 3.1 ms)', 'The index got smaller', 'Writes stopped'], a: 1,
        why: 'Searches walk and score dead entries. Compaction brought recall and latency back to 0.96 and 2.0 ms.' },
      { q: 'A user exercises their right to erasure. When is their vector physically gone?', o: ['As soon as the delete call returns', 'Never, vectors cannot be deleted', 'After the next query', 'After compaction rewrites the segment without it (and backups age out)'], a: 3,
        why: 'A tombstone hides the data but it is still stored. Make sure compaction runs, and check backups and replicas too.' }
    ],
    tryit: {
      task: 'Simulate a segment of 10 ids with tombstones. Write <code>search(cands, k)</code> that skips dead ids, and <code>deleted_share()</code>. Delete 3 ids, print the share, and compact when it is above 20%.',
      hint: 'Keep a set of dead ids. Share = dead ÷ total stored. Compaction = rebuild the set without dead ids, then clear them.',
      solution: [
        'seg = {3, 7, 12, 19, 25, 31, 42, 56, 63, 77}',
        'dead = set()',
        'def search(cands, k=5):',
        '    return [c for c in cands if c not in dead][:k]',
        'def deleted_share():',
        '    return len(dead) / len(seg)',
        'for i in (7, 31, 63):',
        '    dead.add(i)',
        'print(search([7, 19, 31, 56, 25, 63, 12, 3]))  # [19, 56, 25, 12, 3]',
        'print(deleted_share())                         # 0.3',
        'if deleted_share() > 0.20:',
        '    seg -= dead; dead.clear()',
        'print(len(seg), deleted_share())               # 7 0.0'
      ].join('\n'),
      lang: 'python'
    }
  },

  're-ranking': {
    quiz: [
      { q: 'What does a cross-encoder re-ranker do that the first-stage vector search does not?', o: ['It stores vectors more compactly', 'It reads the query and document together to judge relevance', 'It searches the whole corpus faster', 'It removes duplicates'], a: 1,
        why: 'The first stage compares two separately made vectors. The re-ranker sees both texts at once, so it can judge whether the document answers the question.' },
      { q: 'Re-ranking costs 1.2 ms per candidate and ANN takes 8 ms. What is the total for the top 50?', o: ['9.2 ms', '60 ms', '68 ms', '400 ms'], a: 2,
        why: '50 × 1.2 = 60 ms for re-ranking, plus 8 ms ANN = 68 ms, inside the 150 ms budget.' },
      { q: 'With a 150 ms budget, which list size breaks it? (8 ms ANN + 1.2 ms per candidate)', o: ['20', '50', '100', '200'], a: 3,
        why: '8 + 200 × 1.2 = 248 ms > 150. 100 gives 128 ms, which still fits.' },
      { q: 'The right document is ranked #80 by stage 1 and you re-rank the top 50. What happens?', o: ['It is never shown: the re-ranker only reorders what stage 1 passed on', 'The re-ranker finds it anyway', 'Stage 1 re-runs automatically', 'It moves to #1'], a: 0,
        why: 'Re-ranking cannot add documents. Stage-1 recall at the chosen list size still sets the ceiling.' }
    ],
    tryit: {
      task: 'Given stage-1 candidates and re-ranker scores, return the final top 3. Then write <code>max_candidates(budget_ms, ann_ms, per_doc_ms)</code> and print the largest list that fits a 150 ms budget.',
      hint: 'Sort by the re-ranker score. For the budget: (budget − ann) ÷ per-doc, rounded down.',
      solution: [
        'STAGE1 = ["c1", "c2", "c3", "c4", "c5", "c6"]',
        'RR = {"c1": 0.42, "c2": 0.91, "c3": 0.30,',
        '      "c4": 0.15, "c5": 0.88, "c6": 0.60}',
        'print(sorted(STAGE1, key=lambda d: -RR[d])[:3])  # c2 c5 c6',
        'def max_candidates(budget_ms, ann_ms, per_doc_ms):',
        '    return int((budget_ms - ann_ms) // per_doc_ms)',
        'print(max_candidates(150, 8, 1.2))   # 118'
      ].join('\n'),
      lang: 'python'
    }
  }
});
