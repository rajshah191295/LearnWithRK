/* System Design track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'choose-db': {
    quiz: [
      { q: 'Paying for an order and reducing stock must both happen or neither. Which database feature matters most?', o: ['Full-text search', 'Transactions (ACID)', 'Flexible JSON fields', 'Very high write rate'], a: 1,
        why: 'A transaction makes several changes succeed or fail together — the core strength of a relational database.' },
      { q: 'A shopping cart is always read and written by the shopper’s id. Which store fits best?', o: ['Search index', 'Wide-column', 'Key-value', 'Graph'], a: 2,
        why: 'Single-key get/put at high speed is exactly what a key-value store does.' },
      { q: 'Why not start a new product with five different databases?', o: ['Databases cannot work together', 'Each engine must be run, backed up, secured and learned — most needs fit one relational DB at first', 'It is against the law', 'Five databases are always slower'], a: 1,
        why: 'Every extra engine is operations work. Split a workload out when its numbers clearly demand it.' },
      { q: 'Click events arrive at 40,000 writes/s and are read by time range. A good fit is…', o: ['A single relational table with many indexes', 'A wide-column or time-series store', 'A document store', 'The browser cache'], a: 1,
        why: 'Wide-column and time-series stores spread huge append streams over many machines and read by key + time.' }
    ],
    tryit: {
      task: 'Extend <code>choose()</code> with a fifth need, <code>hops</code>: how many relationship steps a query follows (e.g. “friends of friends” = 2). If <code>hops &gt;= 2</code>, return <code>"graph"</code> (check it right after transactions). Add a <code>"social"</code> workload and print every choice.',
      hint: 'Add <code>hops</code> as the last tuple item for every workload (0 for the old ones) and one new <code>if</code> after <code>if tx</code>.',
      solution: [
        '# tx, text, writes/s, key-only, hops',
        'WORK = {',
        '    "orders": (True, False, 300, False, 0),',
        '    "cart": (False, False, 2_000, True, 0),',
        '    "social": (False, False, 500, False, 2),',
        '    "search": (False, True, 100, False, 0)}',
        '',
        'def choose(tx, text, writes, by_key, hops):',
        '    if tx:',
        '        return "relational"',
        '    if hops >= 2:          # walk relations',
        '        return "graph"',
        '    if text:',
        '        return "search index"',
        '    if writes > 10_000:',
        '        return "wide-column"',
        '    if by_key:',
        '        return "key-value"',
        '    return "document"',
        '',
        'for name, need in WORK.items():',
        '    print(name, "->", choose(*need))',
        '# social -> graph'
      ].join('\n'),
      lang: 'python'
    }
  },

  'queues-async': {
    quiz: [
      { q: 'Jobs arrive at 25/s on average. Each worker does 10/s. What happens with 2 workers?', o: ['Nothing, the queue absorbs it', 'The backlog grows forever, because 20/s is below the 25/s average', 'Jobs are processed twice', 'The queue empties faster'], a: 1,
        why: 'A queue only absorbs bursts. If capacity is below the average arrival rate, the backlog never drains.' },
      { q: '100 jobs are waiting and workers finish 20 per second. About how long does a new job wait?', o: ['0.2 s', '5 s', '20 s', '100 s'], a: 1,
        why: 'Little’s law: wait ≈ backlog ÷ throughput = 100 ÷ 20 = 5 s.' },
      { q: 'Why wait 2, 4, then 8 seconds between retries instead of retrying at once?', o: ['To save memory', 'To give a struggling service time to recover and avoid a retry storm', 'Because queues are slow', 'To keep job order'], a: 1,
        why: 'Exponential backoff (ideally with jitter) spreads retries out instead of hammering the failing dependency.' },
      { q: 'A worker sends an email, then crashes before acknowledging the job. The job is delivered again. How do you avoid a second email?', o: ['Use a bigger queue', 'Make the handler idempotent: record finished job ids and skip repeats', 'Turn off retries', 'Use more workers'], a: 1,
        why: 'Queues deliver at least once. An idempotent handler makes a repeated delivery harmless.' }
    ],
    tryit: {
      task: 'With <code>ARRIVALS = [40]*5 + [10]*5</code> and <b>10 jobs/s</b> per worker, find the smallest number of workers whose backlog never goes above <b>60</b>. Print the workers, the peak backlog and the wait at the peak (Little’s law).',
      hint: 'Track the backlog as a number: <code>q = max(0, q + n - workers * RATE)</code>. Try 1, 2, 3… workers until the peak is ≤ 60.',
      solution: [
        'ARRIVALS = [40] * 5 + [10] * 5',
        'RATE = 10                # jobs/s each',
        '',
        'def peak_backlog(workers):',
        '    q = peak = 0',
        '    for n in ARRIVALS:',
        '        q = max(0, q + n - workers * RATE)',
        '        peak = max(peak, q)',
        '    return peak',
        '',
        'w = 1',
        'while peak_backlog(w) > 60:',
        '    w += 1',
        'p = peak_backlog(w)',
        'wait = p / (w * RATE)',
        'print(w, p, round(wait, 1))  # 3 50 1.7'
      ].join('\n'),
      lang: 'python'
    }
  },

  'load-balancing-sd': {
    quiz: [
      { q: 'Every third request takes 9 s and the rest take 1 s. With 3 servers and round-robin, what goes wrong?', o: ['Nothing', 'All the slow requests land on the same server', 'Requests are dropped', 'Health checks fail'], a: 1,
        why: 'Round-robin balances the number of requests, not their cost. Here every 9-second request goes to server A.' },
      { q: 'What does “least connections” do?', o: ['Sends to the server that started first', 'Sends each request to the server with the fewest open requests', 'Closes idle connections', 'Picks a random server'], a: 1,
        why: 'It reacts to real load, so slow requests spread out across servers.' },
      { q: 'Checks run every 5 s and a server is removed after 3 failures in a row. How long can it take to notice a dead server?', o: ['5 s', 'Up to 15 s', '3 s', 'It is instant'], a: 1,
        why: 'Interval × threshold = 5 × 3 = 15 s. Lower either one to detect faster, with more risk of false alarms.' },
      { q: 'Why not remove a server after a single failed check?', o: ['It is not allowed', 'One slow reply would eject healthy servers and traffic would flap', 'Health checks are free', 'The load balancer would crash'], a: 1,
        why: 'Requiring several failures (and several passes to return) avoids flapping on random blips.' }
    ],
    tryit: {
      task: 'Write <b>weighted round-robin</b>: server C is twice as big as A and B, so it should get 2 of every 4 requests. Print which server gets the first 8 requests.',
      hint: 'Build a repeating order list where each server appears <code>weight</code> times, then use <code>t % len(order)</code>.',
      solution: [
        'WEIGHTS = {"A": 1, "B": 1, "C": 2}',
        'ORDER = [s for s, w in WEIGHTS.items()',
        '         for _ in range(w)]   # A B C C',
        '',
        'def wrr(t):',
        '    return ORDER[t % len(ORDER)]',
        '',
        'print([wrr(t) for t in range(8)])',
        '# A B C C A B C C'
      ].join('\n'),
      lang: 'python'
    }
  }
});
