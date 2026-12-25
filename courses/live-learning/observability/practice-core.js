/* Observability track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js).
 * Numbers match the lesson data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'obv-why': {
    quiz: [
      { q: 'CPU, memory and uptime are all green, yet customers say checkout is slow. What does this show?', o: ['The dashboard is broken', 'The customers are wrong', 'Host metrics answer only the questions someone planned; they can miss user-facing problems', 'CPU must be measured more often'], a: 2,
        why: 'Pre-built host dashboards watch known failure signs. A slow code path in one app version can leave CPU and memory perfectly normal.' },
      { q: 'Eight requests average 1,020 ms. Three took over 2 s and five took about 0.2 s. What is wrong with reporting “1,020 ms”?', o: ['No request actually took about 1 s; the average hides two very different groups', 'It should be rounded to 1 s', 'Nothing, it is exact', 'Averages are always too low'], a: 0,
        why: 'The mean mixes the fast and slow groups into a number that describes nobody. Slicing by a field revealed the slow group.' },
      { q: 'Grouping by region showed Tokyo 1,042 ms and Osaka 983 ms. Grouping by app version showed v2.2 180 ms and v2.3 2,420 ms. What is the likely cause?', o: ['The Tokyo data center', 'The network between regions', 'Too many users in Osaka', 'The new app version v2.3'], a: 3,
        why: 'Both regions had slow requests, so region does not explain it. Every slow request ran v2.3, so the version is the strong lead.' },
      { q: 'Which statement best describes observability?', o: ['Having more dashboards than monitoring', 'Being able to ask new questions of your telemetry without shipping new code', 'Alerting on every CPU spike', 'Collecting only metrics'], a: 1,
        why: 'Observability is about rich data (events with many fields, traces) that lets you explore unknown problems. Monitoring of known signals is still part of it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have request events <code>(version, region, plan, ms)</code>. Write a function that groups by <b>any</b> field index and prints the average and the slowest request per group, then use it to find which field explains the slow requests.',
      hint: 'Build a dict from group value to a list of durations. Try each field in turn; the field where one group is much slower than the others is your lead.',
      solution: [
        'EVENTS = [("v2.2", "tokyo", "free", 170), ("v2.3", "tokyo", "pro", 2300),',
        '          ("v2.2", "osaka", "pro", 190), ("v2.3", "osaka", "free", 2560),',
        '          ("v2.2", "tokyo", "pro", 160), ("v2.3", "tokyo", "free", 2400)]',
        'NAMES = ["version", "region", "plan"]',
        'def by(field):',
        '    groups = {}',
        '    for e in EVENTS:',
        '        groups.setdefault(e[field], []).append(e[3])',
        '    return {k: (round(sum(v) / len(v)), max(v)) for k, v in groups.items()}',
        'for f, name in enumerate(NAMES):',
        '    print(name, by(f))',
        '# version {"v2.2": (173, 190), "v2.3": (2420, 2560)}  <- the cause'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-logs': {
    quiz: [
      { q: 'Eight plain-text log lines contain 3 failed requests. Why does <code>grep "fail"</code> find only 1?', o: ['Each developer described failures in different words (“failed”, “502”, “crashed”)', 'grep is case-sensitive', 'Two failures were not logged', 'grep only reads the first match'], a: 0,
        why: 'Free text has no fixed vocabulary. Structured logs put the outcome in a named field such as level or status, so one filter finds all of them.' },
      { q: 'What makes a log “structured”?', o: ['It is shorter than 80 characters', 'It is written to a database', 'It has the same named fields on every line, usually as JSON', 'It uses only uppercase letters'], a: 2,
        why: 'Named fields (ts, level, route, status, ms) can be indexed, filtered and aggregated reliably.' },
      { q: 'A payment took 1.8 s but succeeded. Which level fits best?', o: ['DEBUG', 'WARN', 'ERROR', 'FATAL'], a: 1,
        why: 'WARN means odd but handled. ERROR should mean the request really failed, so it stays meaningful for alerts and counts.' },
      { q: 'Which field should you add to every log line, and which should you never log in clear text?', o: ['Add the server’s IP; never log the time', 'Add the user’s password hash; never log the route', 'Add the full request body; never log the status', 'Add a trace_id; never log passwords or card numbers'], a: 3,
        why: 'A trace or request id links the line to its request across services. Secrets and personal data must be dropped or masked before logging.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a small <code>log()</code> helper that prints one JSON object per line with <code>ts</code>, <code>level</code> and any extra fields, and that <b>masks</b> an <code>email</code> field (keep the first letter and the domain). Then count ERROR lines per route from a list of such lines.',
      hint: 'Use json.dumps for output and json.loads to read lines back. For masking, split the email at “@”.',
      solution: [
        'import json',
        'def mask_email(e):',
        '    name, domain = e.split("@")',
        '    return name[0] + "***@" + domain',
        'def log(ts, level, **fields):',
        '    if "email" in fields:',
        '        fields["email"] = mask_email(fields["email"])',
        '    return json.dumps({"ts": ts, "level": level, **fields})',
        'lines = [log("09:00:02", "ERROR", route="/pay", email="aiko@example.com"),',
        '         log("09:00:03", "INFO", route="/cart"),',
        '         log("09:00:05", "ERROR", route="/pay")]',
        'print(lines[0])  # ... "email": "a***@example.com"',
        'counts = {}',
        'for s in lines:',
        '    e = json.loads(s)',
        '    if e["level"] == "ERROR":',
        '        counts[e["route"]] = counts.get(e["route"], 0) + 1',
        'print(counts)  # {"/pay": 2}'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-metrics': {
    quiz: [
      { q: 'A request counter reads 1,000 and, 15 s later, 1,090. What is the request rate?', o: ['0.06 requests per second', '90 requests per second', '1,090 requests per second', '6 requests per second'], a: 3,
        why: 'Rate = Δcount ÷ Δtime = 90 ÷ 15 s = 6 requests per second.' },
      { q: 'Which value should be a gauge, not a counter?', o: ['Total requests served', 'Requests in flight right now', 'Total bytes sent', 'Total errors since start'], a: 1,
        why: 'Requests in flight go up and down; a gauge records the current level. Totals that only grow are counters.' },
      { q: 'Cumulative histogram buckets are le=100: 620, le=250: 860, le=500: 950, le=1000: 990, +Inf: 1,000. What can you say about p95?', o: ['p95 ≤ 250 ms', 'p95 = exactly 475 ms', 'p95 ≤ 500 ms', 'p95 ≤ 1,000 ms'], a: 2,
        why: 'Request number 950 is the first one counted in le=500, so the 95th percentile is at most 500 ms. The exact value is only known to the bucket edge.' },
      { q: 'A service restarts and its counter drops from 52,000 to 0. What should the rate chart show?', o: ['A reset, handled so the rate stays correct', 'Zero traffic for the rest of the day', 'The chart should stop', 'A huge negative rate'], a: 0,
        why: 'Rate functions in metric systems treat a drop in a counter as a reset and continue counting from the new value.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given histogram bucket edges and per-bucket counts from two servers, merge them and compute p50 and p95 for the whole service.',
      hint: 'Add counts bucket by bucket (same edges), build cumulative counts, then find the first bucket whose cumulative count reaches p × total.',
      solution: [
        'EDGES = [100, 250, 500, 1000, "+Inf"]',
        'A = [300, 120, 50, 25, 5]',
        'B = [320, 120, 40, 15, 5]',
        'merged = [a + b for a, b in zip(A, B)]  # [620, 240, 90, 40, 10]',
        'cum, total = [], 0',
        'for c in merged:',
        '    total += c',
        '    cum.append(total)',
        'def pct(p):',
        '    rank = p * total / 100',
        '    return next(e for e, c in zip(EDGES, cum) if c >= rank)',
        'print(pct(50), pct(95))  # 100 500'
      ].join('\n'),
      lang: 'python'
    }
  },
  'obv-traces': {
    quiz: [
      { q: 'payment.charge lasts 1,020 ms and its only child, gateway.post, lasts 960 ms. What is the self time of payment.charge?', o: ['1,020 ms', '60 ms', '960 ms', '1,980 ms'], a: 1,
        why: 'Self time = duration − time in children = 1,020 − 960 = 60 ms. The payment service mostly waits for the gateway.' },
      { q: 'How do spans created in different services end up in one trace?', o: ['They share the same server clock', 'The database joins them by timestamp', 'Each service sends its logs to the same file', 'The trace context is passed in headers such as W3C traceparent'], a: 3,
        why: 'Every outgoing call carries the trace id and parent span id; the receiving service creates child spans under that parent.' },
      { q: 'The whole request took 1,240 ms and gateway.post took 960 ms. What share of the request is the gateway call?', o: ['about 77%', 'about 66%', 'about 50%', 'about 96%'], a: 0,
        why: '960 ÷ 1,240 ≈ 0.77. That single external call is most of the latency.' },
      { q: 'One service in the middle of the call chain does not propagate trace context. What happens?', o: ['Nothing; tracing still works', 'All spans are dropped', 'The trace breaks into separate pieces after that service', 'The request fails'], a: 2,
        why: 'Without the incoming context, the downstream service starts a new trace, so you lose the end-to-end view.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given spans <code>(name, parent, start, duration)</code>, print each span indented under its parent with its self time, and name the span with the largest self time.',
      hint: 'Write a recursive function that prints a span, then calls itself for every span whose parent is this span’s name, with more indent.',
      solution: [
        'SPANS = [("checkout", None, 0, 1240), ("cart.load", "checkout", 60, 90),',
        '         ("db.select", "cart.load", 70, 70), ("payment", "checkout", 160, 1020),',
        '         ("gateway.post", "payment", 180, 960)]',
        'def kids(name):',
        '    return [s for s in SPANS if s[1] == name]',
        'def self_time(s):',
        '    return s[3] - sum(c[3] for c in kids(s[0]))',
        'def show(s, depth=0):',
        '    print("  " * depth + s[0], s[3], "self", self_time(s))',
        '    for c in kids(s[0]):',
        '        show(c, depth + 1)',
        'show(SPANS[0])',
        'print(max(SPANS, key=self_time)[0])  # gateway.post'
      ].join('\n'),
      lang: 'python'
    }
  }
});
