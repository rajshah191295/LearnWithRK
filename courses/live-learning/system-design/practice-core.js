/* System Design track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'envelope-math': {
    quiz: [
      { q: 'SnapNote has 2,000,000 daily users who each post 2 notes a day. About how many writes per second is that on average?', o: ['About 4', 'About 46', 'About 460', 'About 4,600'], a: 1,
        why: '4,000,000 writes ÷ 86,400 s ≈ 46 per second. Quick check: 4×10⁶ ÷ 10⁵ = 40.' },
      { q: 'Reads are 25× the writes. What does that suggest first?', o: ['Shard the write database at once', 'Caches, read replicas and a CDN', 'A bigger write queue', 'Nothing — ratios do not matter'], a: 1,
        why: 'A read-heavy system gains most from serving reads close to the user and away from the primary database.' },
      { q: 'Why multiply the average rate by a peak factor?', o: ['To make the numbers look bigger', 'Because traffic is uneven: the busiest hour can be several times the daily average', 'To convert bytes to bits', 'To count weekends'], a: 1,
        why: 'Systems fail at the peak, not on average. Size capacity for the busiest hour.' },
      { q: '0.8 TB of photos a day for 5 years is about 1.5 PB. Where should the photos live?', o: ['In the relational database rows', 'In object storage, with only links in the database', 'On each web server’s disk', 'In the browser cache'], a: 1,
        why: 'Large files belong in object storage; the database keeps small rows such as owner, time and the file’s key.' }
    ],
    tryit: {
      task: 'Estimate a chat app: <b>10,000,000</b> daily users, <b>40</b> messages each per day, <b>100 bytes</b> per message, peak factor <b>4</b>. Print the average and peak messages per second and the storage per year in TB.',
      hint: 'Messages per day ÷ 86,400 gives the average rate. Bytes per year ÷ 10¹² gives TB.',
      solution: [
        'DAU = 10_000_000',
        'MSGS = 40              # per user per day',
        'BYTES = 100            # per message',
        'PEAK = 4',
        'DAY = 86_400',
        '',
        'avg = DAU * MSGS / DAY',
        'print(round(avg), "msg/s")    # 4630',
        'print(round(avg * PEAK))      # 18519',
        'per_day = DAU * MSGS * BYTES  # bytes',
        'tb = per_day * 365 / 1e12',
        'print(round(tb, 1), "TB/yr")  # 14.6'
      ].join('\n'),
      lang: 'python'
    }
  },

  'scaling-out': {
    quiz: [
      { q: 'What is the main risk of serving everything from one very large machine?', o: ['It is too fast', 'It is a single point of failure and has a size ceiling', 'It cannot run Python', 'It needs a load balancer'], a: 1,
        why: 'If it dies, capacity drops to zero; and when traffic outgrows the biggest machine you can buy, you are stuck.' },
      { q: 'Peak needs 3,600 req/s and a small box does 500. How many boxes for N+1?', o: ['7', '8', '9', '10'], a: 2,
        why: '3,600 ÷ 500 = 7.2 → 8 boxes for the peak, plus 1 spare = 9.' },
      { q: 'Kai logs in on box 1, then the next request goes to box 5 and Kai is “logged out”. Why?', o: ['Box 5 is slower', 'The session was stored in box 1’s memory', 'The password changed', 'The load balancer is broken'], a: 1,
        why: 'State kept inside one server breaks scale-out. Put sessions in a shared store so every box can serve every request.' },
      { q: 'Which part is usually hardest to scale out?', o: ['Stateless web servers', 'The relational database', 'Static images on a CDN', 'The load balancer’s health checks'], a: 1,
        why: 'Databases hold state and must keep it consistent; they are usually scaled up first, then given read replicas, then sharded.' }
    ],
    tryit: {
      task: 'Small boxes do <b>500 req/s</b> and the peak is <b>3,600 req/s</b>. Find the smallest number of boxes that still meets the peak when <b>2</b> boxes are down at once (one failing, one being deployed). Print the count and total capacity.',
      hint: 'Start from <code>math.ceil(PEAK / RPS)</code> and add boxes while <code>(n - 2) * RPS &lt; PEAK</code>.',
      solution: [
        'import math',
        'RPS, PEAK = 500, 3_600',
        '',
        'def ok(n, lost):',
        '    return (n - lost) * RPS >= PEAK',
        '',
        'n = math.ceil(PEAK / RPS)    # 8',
        'while not ok(n, lost=2):',
        '    n += 1',
        'print(n, n * RPS)            # 10 5000'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cache-layers': {
    quiz: [
      { q: '10,000 req/s; the browser serves 30%, the CDN 50% of the rest, the app cache 80% of what is left. How many reach the database?', o: ['2,000', '1,400', '700', '0'], a: 2,
        why: '10,000 → 7,000 → 3,500 → 700. Each layer only sees the misses of the layer before.' },
      { q: 'In cache-aside, what happens on a miss?', o: ['The request fails', 'The app reads the database, stores a copy in the cache, then returns it', 'The cache asks the browser', 'The database writes to the CDN'], a: 1,
        why: 'The application owns the logic: check cache → on miss read the DB → fill the cache with a TTL.' },
      { q: 'The price changes in the database but the cache still serves the old one. What is the usual fix?', o: ['Turn off caching', 'Delete (invalidate) the cached key on every write, and keep a TTL as a safety net', 'Make the TTL one year', 'Restart the cache every hour'], a: 1,
        why: 'Invalidate on write so the next read fetches fresh data; the TTL limits damage if an invalidation is missed.' },
      { q: 'Which data should NOT go in a shared CDN cache?', o: ['A product photo', 'A JavaScript file', 'A user’s shopping cart', 'The public home page'], a: 2,
        why: 'Private, per-user data must never be served from a shared cache — another user could receive it.' }
    ],
    tryit: {
      task: 'Replay a list of <code>(key, time)</code> requests through a cache-aside cache with a TTL. Return the hit ratio. Compare a TTL of <b>60 s</b> with a TTL of <b>2 s</b>.',
      hint: 'Store <code>(value, expires)</code>. It is a hit only if the key is there <b>and</b> <code>expires &gt; now</code>; otherwise read <code>DB</code> and store a new copy.',
      solution: [
        'DB = {"p1": "Pen", "p2": "Mug", "p3": "Hat"}',
        'REQS = [("p1", 0), ("p2", 1), ("p1", 2),',
        '        ("p1", 3), ("p3", 4), ("p2", 5),',
        '        ("p1", 70), ("p1", 71)]',
        '',
        'def replay(ttl):',
        '    cache, hits = {}, 0',
        '    for key, now in REQS:',
        '        hit = cache.get(key)',
        '        if hit and hit[1] > now:',
        '            hits += 1',
        '            continue',
        '        cache[key] = (DB[key], now + ttl)',
        '    return hits / len(REQS)',
        '',
        'print(replay(60))   # 0.5',
        'print(replay(2))    # 0.25'
      ].join('\n'),
      lang: 'python'
    }
  }
});
