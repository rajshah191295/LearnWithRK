/* System Design track — cheat sheet (all 12 lessons) + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Requirements & estimates',
      rows: [
        ['Functional vs non-functional', 'What it does (post, view) vs how well: users, latency, availability, cost'],
        ['Requests per second', 'Events per day ÷ 86,400 (≈ 10⁵ s for mental maths); size for the <b>peak</b> (2–10× average)'],
        ['Read : write ratio', 'Read-heavy → caches, replicas, CDN. Write-heavy → queues, sharding'],
        ['Storage', 'Items per day × size × days kept; 1 KB × 1 M = 1 GB, 1 MB × 1 M = 1 TB'],
        ['Servers', 'Peak requests/s ÷ requests one server handles, rounded up, plus N+1 spare']
      ]
    },
    {
      h: 'Scaling & traffic',
      rows: [
        ['Scale up', 'Bigger machine: no code change, but a ceiling and a single point of failure'],
        ['Scale out', 'More machines behind a load balancer; needs <b>stateless</b> servers (sessions in a shared store)'],
        ['Round-robin', 'Next server in turn; blind to slow requests'],
        ['Least connections / two choices', 'Send to the less busy server; power-of-two-choices is near-optimal and cheap'],
        ['Health checks', 'Probe <code>/health</code>; N failures → out, M passes → back in'],
        ['L4 vs L7', 'L4 balances TCP connections; L7 sees HTTP and can route by path or header']
      ]
    },
    {
      h: 'Caching',
      rows: [
        ['Layers', 'Browser → CDN → app cache → database cache; each answers its hits, misses go deeper'],
        ['Cache-aside', 'Read cache; on a miss read the database and fill the cache'],
        ['TTL & invalidation', 'Expire copies after a time, or delete them when the source changes'],
        ['Write-through', 'Write cache and database together: fresh reads, slower writes'],
        ['Hit-rate maths', 'Database load = requests × (1 − hit rate): 90% hits → 10× fewer reads']
      ]
    },
    {
      h: 'Data stores',
      rows: [
        ['Relational', 'Tables, joins, ACID transactions — default for money, orders, users'],
        ['Key-value', 'get/put by key, very fast — sessions, carts, caches, short links'],
        ['Document', 'JSON with varying fields — catalogues, profiles, content'],
        ['Wide-column / time-series', 'Huge write rates read by key + time — events, metrics, chat logs'],
        ['Search index', 'Words → documents with ranking and typo tolerance'],
        ['Polyglot', 'Several stores, each for its job; every engine adds operations work']
      ]
    },
    {
      h: 'Async work & queues',
      rows: [
        ['Enqueue and return', 'The request stores a job and replies (often 202); workers do the slow part'],
        ['Stability', 'Worker throughput must beat the average arrival rate, or the backlog grows forever'],
        ['Little’s law', 'Waiting items = arrival rate × wait time'],
        ['Retries', 'Exponential backoff with jitter; after N tries → dead-letter queue'],
        ['At-least-once', 'Jobs can arrive twice — make handlers <b>idempotent</b> (skip IDs already done)']
      ]
    },
    {
      h: 'Sharding & replication',
      rows: [
        ['Shard key', 'Many distinct values, even traffic, in most queries (e.g. <code>user_id</code>); avoid ever-growing keys'],
        ['Modulo', '<code>hash % N</code>: changing N moves most keys (6 of 8 from 3 → 4 servers)'],
        ['Hash ring', 'Key walks clockwise to the next server; adding one moves ~1/N of the keys'],
        ['Virtual nodes', 'Many spots per server even out the arcs and spread a failed server’s load'],
        ['Quorum', 'N replicas, W write acks, R read replies: <code>W + R &gt; N</code> → reads see the latest write'],
        ['Latency of W', 'A write waits for the W-th fastest replica'],
        ['CAP / PACELC', 'In a partition: refuse (CP) or accept and reconcile (AP); otherwise trade latency vs consistency']
      ]
    },
    {
      h: 'Protection',
      rows: [
        ['Token bucket', 'Capacity = largest burst, refill rate = average; empty → <b>429</b>'],
        ['Retry-After', '(1 − tokens) ÷ rate seconds, rounded up to whole seconds in the header'],
        ['Fixed window', 'Cheap, but a burst over a boundary passes up to 2× the limit'],
        ['Sliding window', 'Log or weighted counts remove the boundary spike'],
        ['Where', 'Per API key, at the gateway, with counters in a shared store']
      ]
    },
    {
      h: 'Case patterns',
      rows: [
        ['URL shortener', 'Base-62 codes from ID blocks; cache hot codes; 302 redirect; clicks to a queue'],
        ['Chat', 'WebSocket gateways + presence map; store first, then push; per-chat sequence; sync after last seen'],
        ['News feed', 'Push post IDs to followers; pull posts from huge accounts; merge newest k with a heap'],
        ['Interview flow', 'Requirements → estimates → API → data model → high-level diagram → deep dives → bottlenecks']
      ]
    }
  ],
  project: {
    title: 'Design a small service: capacity sheet, diagram and a simulated load test',
    intro: 'Pick a small service — a link shortener, a polls app or a comment system for a fictional site — and design it the way the case lessons do. You will write the numbers down, draw the design in plain-text notes, and then check one decision with a load test that runs entirely in Python (standard library only, no network).',
    steps: [
      '<b>Write the requirements.</b> Three functional ones (e.g. create a poll, vote, see results) and three non-functional ones (daily users, read : write ratio, a latency target such as p95 &lt; 200 ms).',
      '<b>Capacity sheet.</b> Compute average and peak requests/s, storage for 5 years and the number of servers. Keep the formulas in a small Python dict so you can change one input and rerun.',
      '<b>Sketch the API.</b> List 3–5 endpoints with method, path, input and output, e.g. <code>POST /polls</code>, <code>POST /polls/{id}/votes</code>, <code>GET /polls/{id}</code>.',
      '<b>Pick the stores.</b> Choose a database for each kind of data and say why, using the “Choosing a Database” lesson. Name the shard key you would use if it grows.',
      '<b>Draw the diagram in notes.</b> A plain-text box diagram: clients → load balancer → app servers → cache → database, plus any queue and workers. Mark which parts are stateless.',
      '<b>Simulate the load.</b> Use the starter: requests arrive at your peak rate, a cache answers hits, misses wait on a database with a fixed capacity. Measure average and p95 latency.',
      '<b>Test one decision.</b> Change one thing — cache hit rate, number of database replicas or a rate limit per client — and compare the p95 before and after.',
      '<b>Write it up.</b> One page: requirements, the capacity table, the diagram, the load-test numbers and the two biggest risks with how you would handle them.'
    ],
    starter: [
      'import random, statistics',
      '',
      'random.seed(7)',
      'PEAK_RPS = 400       # from your sheet',
      'HIT_RATE = 0.8       # cache hits',
      'CACHE_MS = 2',
      'DB_MS = 20           # one DB query',
      'DB_SLOTS = 4         # parallel queries',
      'SECONDS = 10',
      '',
      'def simulate(hit_rate, slots):',
      '    free_at = [0.0] * slots  # per slot',
      '    lat = []',
      '    n = PEAK_RPS * SECONDS',
      '    for i in range(n):',
      '        t = i / PEAK_RPS * 1000  # ms',
      '        if random.random() < hit_rate:',
      '            lat.append(CACHE_MS)',
      '            continue',
      '        k = free_at.index(min(free_at))',
      '        start = max(t, free_at[k])',
      '        free_at[k] = start + DB_MS',
      '        lat.append(free_at[k] - t)',
      '    return lat',
      '',
      'def report(lat):',
      '    q = statistics.quantiles(lat, n=20)',
      '    p95, avg = q[18], statistics.mean(lat)',
      '    return f"avg {avg:.0f} p95 {p95:.0f} ms"',
      '',
      'lat = simulate(HIT_RATE, DB_SLOTS)',
      'print("base:", report(lat))',
      '# TODO: try HIT_RATE 0.6 and DB_SLOTS 8',
      '# TODO: add a token bucket per client'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Burst test:</b> make arrivals random (exponential gaps) instead of evenly spaced and see how much p95 grows at the same average rate.',
      '<b>Cache warm-up:</b> start with an empty cache whose hit rate rises over the first seconds, and plot latency per second.',
      '<b>Failure drill:</b> remove one database slot halfway through the run, as if a replica died, and watch the queue build up.',
      '<b>Rate limit:</b> give each of 20 fake clients a token bucket and let one of them send 10× more; check that the others’ p95 stays low.'
    ]
  }
};
