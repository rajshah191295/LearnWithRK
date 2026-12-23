/* System Design track — practice for the advanced lessons (builder B): 4 quiz questions + 1 Try-it each. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'consistent-hashing': {
    quiz: [
      { q: 'Keys are placed with <code>hash % N</code>. You go from 3 to 4 servers. About how many keys move?', o: ['None', 'About 1/4', 'About 3/4', 'Exactly half'], a: 2,
        why: 'Only keys whose hash gives the same remainder for 3 and 4 stay put — about 1 in 4. In the lesson 6 of 8 keys moved.' },
      { q: 'On a hash ring, which server owns a key?', o: ['The first server clockwise from the key’s spot', 'The server with the lowest load', 'The server with the closest name', 'A random server each time'], a: 0,
        why: 'Each key walks clockwise to the next server spot, wrapping past the top of the ring.' },
      { q: 'Server D is added at spot 55, between A (30) and B (60). Which keys move?', o: ['All keys on B', 'Keys from every server', 'Only keys with spots in (30, 55], from B to D', 'Only keys above 55'], a: 2,
        why: 'D takes over the arc just before it. Everything else keeps its owner.' },
      { q: 'Why use virtual nodes?', o: ['To encrypt keys', 'To even out each server’s share of the ring and spread load when a server leaves', 'To make hashing faster', 'To avoid needing a hash function'], a: 1,
        why: 'Many spots per server average out arc sizes (23–27% instead of 5–40% in the lesson) and split a failed server’s keys among many others.' }
    ],
    tryit: {
      task: 'Build a ring with virtual nodes. Write <code>owner(ring, h)</code> for a sorted list of <code>(spot, server)</code> pairs, then count how many of the 100 spots 0–99 each server owns for the lesson’s 12 vnode spots. Expect A 27, B 27, C 23, D 23.',
      hint: 'Use <code>bisect.bisect_left</code> on the list of spots; an index equal to the length wraps to 0. Then count owners with <code>collections.Counter</code>.',
      solution: [
        'import bisect',
        'from collections import Counter',
        '',
        'RING = sorted([(3, "D"), (13, "B"),',
        '    (30, "A"), (36, "A"), (45, "C"),',
        '    (55, "D"), (60, "B"), (72, "B"),',
        '    (81, "D"), (85, "A"), (90, "C"),',
        '    (99, "C")])',
        'SPOTS = [s for s, _ in RING]',
        '',
        'def owner(h):',
        '    i = bisect.bisect_left(SPOTS, h)',
        '    return RING[i % len(RING)][1]',
        '',
        'share = Counter(map(owner, range(100)))',
        'print(sorted(share.items()))',
        '# [(A, 27), (B, 27), (C, 23), (D, 23)]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'consistency-cap': {
    quiz: [
      { q: 'N = 3 replicas. Which setting guarantees a read sees the latest acknowledged write?', o: ['W = 1, R = 1', 'W = 2, R = 2', 'W = 1, R = 2', 'W = 2, R = 1'], a: 1,
        why: 'W + R = 4 &gt; 3, so every read set overlaps the write set in at least one replica.' },
      { q: 'Replicas answer in 4, 9 and 31 ms. How long does a write with W = 2 wait?', o: ['4 ms', '9 ms', '31 ms', '44 ms'], a: 1,
        why: 'The write waits for the 2nd-fastest acknowledgement: 9 ms. W = 3 would wait for the slow 31 ms replica.' },
      { q: 'During a network partition, a “CP” choice means…', o: ['The write is accepted everywhere', 'Requests that cannot reach a quorum are refused, so data stays consistent', 'The system speeds up', 'Data is deleted'], a: 1,
        why: 'CP gives up availability on the cut-off side to avoid conflicting copies; AP stays available and reconciles later.' },
      { q: 'Which feature can best live with eventual consistency?', o: ['A bank account balance', 'Unique username sign-up', 'A post’s “like” counter', 'Stock left for the last item in a sale'], a: 2,
        why: 'A like count that is briefly a little behind harms nobody. Money, uniqueness and last-item stock need strong consistency.' }
    ],
    tryit: {
      task: 'Write <code>fresh(N, W, R)</code> that returns the fraction of possible read sets (size R) that include at least one of the W replicas that took the write. Print a table for N = 3 and all W, R from 1 to 3, and check that it is 1.0 exactly when W + R &gt; N.',
      hint: 'Say the write went to replicas <code>0 .. W-1</code>. Use <code>itertools.combinations(range(N), R)</code> and test <code>min(s) &lt; W</code>.',
      solution: [
        'from itertools import combinations',
        '',
        'def fresh(N, W, R):',
        '    sets = list(combinations(range(N), R))',
        '    ok = [s for s in sets if min(s) < W]',
        '    return len(ok) / len(sets)',
        '',
        'N = 3',
        'for W in range(1, N + 1):',
        '    for R in range(1, N + 1):',
        '        f = fresh(N, W, R)',
        '        assert (f == 1.0) == (W + R > N)',
        '        print(W, R, round(f, 2))'
      ].join('\n'),
      lang: 'python'
    }
  },

  'rate-limiting': {
    quiz: [
      { q: 'In a token bucket, what does the <b>capacity</b> control?', o: ['The long-run average rate', 'The largest burst allowed at once', 'How long a request takes', 'The number of servers'], a: 1,
        why: 'A full bucket lets up to <i>capacity</i> requests through at once; the refill rate sets the average after that.' },
      { q: 'A bucket refills 2 tokens/s and holds 0.8 tokens. How long until the next request can pass?', o: ['0.1 s', '0.4 s', '0.8 s', '2 s'], a: 0,
        why: '(1 − 0.8) ÷ 2 = 0.1 s. The Retry-After header uses whole seconds, so you would send 1.' },
      { q: 'What is the weakness of a fixed-window counter (4 per second)?', o: ['It never allows bursts', 'It needs a database per user', 'A burst across a window boundary can pass up to 2× the limit', 'It cannot return 429'], a: 2,
        why: '4 requests at the end of one window and 4 at the start of the next all pass: 8 in well under a second.' },
      { q: 'Ten API servers each keep their own limiter of 100 req/min per key. What can one client get?', o: ['100 req/min', 'Up to about 1,000 req/min', '10 req/min', 'Exactly 0'], a: 1,
        why: 'Each server counts separately, so requests spread across servers multiply the limit. Use a shared store or split the limit.' }
    ],
    tryit: {
      task: 'Implement a <b>sliding-window log</b> limiter: <code>allow(t)</code> keeps the times of accepted requests in the last 1 second and allows a request only if fewer than 4 are in the window. Run it on the boundary burst <code>[0.8, 0.85, 0.9, 0.95, 1.0, 1.05, 1.1, 1.15]</code>: only 4 should pass.',
      hint: 'Use a <code>collections.deque</code>. Before deciding, pop from the left while the oldest time is <code>&lt;= t - 1.0</code>.',
      solution: [
        'from collections import deque',
        '',
        'class SlidingLog:',
        '    def __init__(self, limit=4, window=1.0):',
        '        self.limit = limit',
        '        self.window = window',
        '        self.log = deque()',
        '',
        '    def allow(self, t):',
        '        q, lo = self.log, t - self.window',
        '        while q and q[0] <= lo:',
        '            q.popleft()',
        '        if len(self.log) < self.limit:',
        '            self.log.append(t)',
        '            return True',
        '        return False',
        '',
        'T = [0.8, 0.85, 0.9, 0.95,',
        '     1.0, 1.05, 1.1, 1.15]',
        'lim = SlidingLog()',
        'print(sum(lim.allow(t) for t in T))  # 4'
      ].join('\n'),
      lang: 'python'
    }
  }
});
