/* Vector Databases track: "Check yourself" quizzes and "Try it" tasks for the Real-world lessons.
 * Numbers come from the lessons; prices are example prices. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'choosing-a-store': {
    quiz: [
      { q: 'In pgvector, which operator orders results by <b>cosine distance</b>?', o: ['<code>&lt;-&gt;</code>', '<code>&lt;#&gt;</code>', '<code>&lt;=&gt;</code>', '<code>@@</code>'], a: 2,
        why: '<code>&lt;=&gt;</code> is cosine distance, <code>&lt;-&gt;</code> is L2 distance and <code>&lt;#&gt;</code> is the negative inner product. <code>@@</code> is Postgres full-text matching.' },
      { q: 'Hikari Support scored pgvector 48 and a dedicated store 31. Raising the scale weight from 2 to 5 gave 57 vs 46. What does that tell you?', o: ['The decision is robust: it holds even if scale matters much more', 'The scores are wrong', 'They must switch to the dedicated store', 'Weights do not matter'], a: 0,
        why: 'A sensitivity check changes the uncertain weight and sees whether the winner changes. Here it did not.' },
      { q: 'What is a hidden ongoing cost of adding a separate vector database next to Postgres?', o: ['Vectors become less accurate', 'SQL stops working', 'It cannot store metadata', 'Keeping it in sync: every insert, update and delete must reach both systems'], a: 3,
        why: 'Two stores mean a sync pipeline, plus another system to secure, monitor and back up.' },
      { q: 'Why write exit triggers (such as “more than 20M vectors”) into the decision record?', o: ['To make the document longer', 'So the choice is revisited on agreed facts, not feelings', 'Because pgvector cannot pass 20M vectors', 'To satisfy the database vendor'], a: 1,
        why: 'Triggers are example thresholds agreed up front. They turn a future debate into a measurement.' }
    ],
    tryit: {
      task: 'Write <code>decide(criteria)</code> that returns both weighted totals and the winner. Then loop the weight of “scale to 50M vectors” from 1 to 10 and print the first weight (if any) where the dedicated store wins.',
      hint: 'Total = Σ weight × score for each option. Copy the dict, change one weight, recompute.',
      solution: [
        'CR = {"ops": (3, 5, 2), "joins": (3, 5, 2), "scale": (2, 3, 5),',
        '      "features": (1, 2, 5), "skills": (2, 5, 2)}',
        'def decide(c):',
        '    pg = sum(w * a for w, a, _ in c.values())',
        '    dd = sum(w * b for w, _, b in c.values())',
        '    return pg, dd, "pgvector" if pg >= dd else "dedicated"',
        'print(decide(CR))              # (48, 31, \'pgvector\')',
        'for w in range(1, 11):',
        '    c = dict(CR, scale=(w, 3, 5))',
        '    if decide(c)[2] == "dedicated":',
        '        print("flips at", w); break',
        'else:',
        '    print("never flips up to 10")   # gap shrinks 2 per step: still 1 at 10'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sizing-cost': {
    quiz: [
      { q: 'How many GB are 20,000,000 vectors of 1,024 float32 numbers, before overhead?', o: ['20.48 GB', '40.96 GB', '81.92 GB', '163.84 GB'], a: 2,
        why: '20M × 1,024 × 4 bytes = 81,920,000,000 bytes = 81.92 GB.' },
      { q: 'With ×1.5 overhead and 2 replicas, the total is 245.76 GB. At 48 GB usable per node, how many nodes?', o: ['5', '6', '7', '10'], a: 1,
        why: '245.76 ÷ 48 = 5.12, and you cannot buy 0.12 of a node, so round up to 6.' },
      { q: 'Moving from float32 to float16 does what to RAM?', o: ['Halves it', 'Quarters it', 'Leaves it the same', 'Doubles it'], a: 0,
        why: 'float16 uses 2 bytes per number instead of 4. In the lesson: 245.76 GB → 122.88 GB, 6 nodes → 3.' },
      { q: 'PQ was cheapest ($381 a month) with recall 0.95; float16 cost $1,095 with recall 0.98. The target is 0.95. Why was float16 recommended first?', o: ['PQ is not real', 'float16 is always cheaper', 'Recall does not matter', 'PQ only just meets the target, so float16 leaves safety margin while PQ is trialled'], a: 3,
        why: 'A choice right at the threshold has no room for drift. Trial the cheaper option on a copy before switching.' }
    ],
    tryit: {
      task: 'Write <code>plan(n, d, bytes_per_num, overhead, replicas, node_gb)</code> returning RAM in GB and node count. Size 8,000,000 vectors of 768 numbers in float32 and float16 with ×1.5 overhead, 2 replicas and 48 GB nodes.',
      hint: 'RAM = n × d × bytes × overhead × replicas ÷ 1e9; nodes = ceil(RAM ÷ node_gb).',
      solution: [
        'import math',
        'def plan(n, d, b, overhead=1.5, replicas=2, node_gb=48):',
        '    ram = n * d * b * overhead * replicas / 1e9',
        '    return round(ram, 2), math.ceil(ram / node_gb)',
        'print(plan(8_000_000, 768, 4))   # (73.73, 2)',
        'print(plan(8_000_000, 768, 2))   # (36.86, 1)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'stale-embeddings': {
    quiz: [
      { q: 'Why did no error appear when the query model switched from embed-v1 to embed-v2?', o: ['Errors were turned off', 'The database converted the vectors', 'The deploy failed silently', 'Both models return 768 numbers, so every operation was still valid'], a: 3,
        why: 'Same size, different meaning. The system had no check that query and index came from the same model.' },
      { q: 'Deploy at 10:00, tickets spike at 13:40, rollback at 14:05. How long was the impact?', o: ['3 h 40 min', '25 min', '4 h 05 min', '14 h 05 min'], a: 2,
        why: '10:00 → 14:05 is 245 minutes = 4 h 05 min. Detection alone took 3 h 40 min.' },
      { q: 'What is the safe way to move all documents to the new model?', o: ['Build a new index with the new model, test it, then switch an alias', 'Re-embed in place, overwriting the live index', 'Only embed new documents with the new model', 'Mix both models and average the vectors'], a: 0,
        why: 'A parallel index keeps the old one serving, lets you test on the golden set (0.94 here) and gives a one-step rollback.' },
      { q: 'Which monitoring would have caught this incident within minutes?', o: ['CPU usage alerts', 'A golden-set recall check after every deploy', 'Disk space alerts', 'Error-rate alerts'], a: 1,
        why: 'The only signal was quality. A canary that runs known queries would have shown recall falling from 0.92 to 0.11.' }
    ],
    tryit: {
      task: 'Write a guard: <code>Index</code> stores its <code>model</code>; <code>search(index, query_model)</code> raises an error when they differ. Then write <code>reembed_minutes(docs, per_sec)</code> and print it for 2,400,000 documents at 800 per second.',
      hint: 'Compare the two model ids before searching. Minutes = docs ÷ per_sec ÷ 60.',
      solution: [
        'class Index:',
        '    def __init__(self, name, model):',
        '        self.name, self.model = name, model',
        'def search(index, query_model):',
        '    if query_model != index.model:',
        '        raise ValueError(f"{query_model} query on {index.model} index")',
        '    return f"searching {index.name}"',
        'docs_v1 = Index("docs_v1", "embed-v1")',
        'print(search(docs_v1, "embed-v1"))',
        'try:',
        '    search(docs_v1, "embed-v2")',
        'except ValueError as e:',
        '    print("blocked:", e)',
        'def reembed_minutes(docs, per_sec):',
        '    return docs / per_sec / 60',
        'print(reembed_minutes(2_400_000, 800))   # 50.0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'multi-tenancy': {
    quiz: [
      { q: 'Where should the search API take the tenant id from?', o: ['A field in the request body', 'The authenticated, signed token', 'A query-string parameter', 'The first word of the query'], a: 1,
        why: 'Anything in the request can be changed by the caller. The signed token is what proves who they are.' },
      { q: 'A new endpoint forgot the tenant filter on a shared index. What is the right fix?', o: ['Add the filter to that endpoint only', 'Move to a bigger server', 'Lower k to 1', 'Enforce the filter in one server-side layer, reject queries without a tenant, and test it in CI'], a: 3,
        why: 'Fixing one endpoint leaves the next one exposed. One enforced layer plus a test makes the filter impossible to forget.' },
      { q: 'Hikari Support has 1,180 small tenants and 20 large ones. Which layout fits best?', o: ['1,200 separate indexes', 'One shared index for everyone, no filter', 'Small tenants shared with an enforced filter; large tenants in their own indexes', 'One index per region'], a: 2,
        why: 'Tiering keeps cost low for the many small tenants and isolates the heavy ones that would be noisy neighbours.' },
      { q: 'A tenant leaves and asks for deletion. Why is a shared index harder than a per-tenant index?', o: ['You must delete by filter and then compact to remove the tombstones; a per-tenant index is simply dropped', 'It is not harder', 'Shared indexes cannot delete', 'You must re-embed every other tenant'], a: 0,
        why: 'Deletes in a shared index leave tombstones until compaction. Dropping a dedicated index removes everything at once.' }
    ],
    tryit: {
      task: 'Write <code>search(docs, token, k)</code> over a list of <code>(id, tenant)</code> rows that takes the tenant only from <code>token</code>, refuses a missing tenant, and returns the first k rows of that tenant. Add a check that a tenant-A token never returns a tenant-B row.',
      hint: 'Raise <code>PermissionError</code> when the token has no tenant. Use an <code>assert</code> as the cross-tenant test.',
      solution: [
        'DOCS = [("A-12", "A"), ("B-31", "B"), ("A-40", "A"),',
        '        ("C-08", "C"), ("A-07", "A")]',
        'def search(docs, token, k=3):',
        '    tenant = token.get("tenant")',
        '    if not tenant:',
        '        raise PermissionError("no tenant in token")',
        '    return [d for d in docs if d[1] == tenant][:k]',
        'res = search(DOCS, {"tenant": "A"})',
        'assert all(t == "A" for _, t in res), "cross-tenant leak!"',
        'print(res)   # A-12, A-40, A-07',
        'try:',
        '    search(DOCS, {})',
        'except PermissionError as e:',
        '    print("refused:", e)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
