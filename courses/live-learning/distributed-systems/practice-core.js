/* Distributed Systems track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ds-why': {
    quiz: [
      { q: 'Peak traffic is 2,000 req/s and one server handles 800 req/s. How many servers do you need to survive one server failing?', o: ['2', '3', '4', '5'], a: 2,
        why: 'Three carry the load (ceil of 2,000 ÷ 800). One spare (N+1) makes four, so after a failure three servers still take 667 req/s each.' },
      { q: 'A client calls a server and gets no reply before the timeout. What does it know?', o: ['The request was lost', 'The server crashed', 'Nothing for sure: the request, the server or the reply may have failed', 'The operation did not happen'], a: 2,
        why: 'Silence looks the same for all three causes. The operation may have happened, so the result is "unknown".' },
      { q: 'One copy is up 99.5% of the time. When is "two copies → 99.9975%" true?', o: ['When the copies fail independently', 'Always', 'Only on the same server', 'Only with a load balancer'], a: 0,
        why: '0.5% × 0.5% assumes independent failures. Copies sharing one rack, power feed or zone can fail together.' },
      { q: 'What is a partial failure?', o: ['A bug in part of the code', 'Some components fail while others keep running', 'A server that is slow but correct', 'A failed deployment'], a: 1,
        why: 'In one machine, a crash stops everything. In a distributed system some parts work and some do not, and callers must cope with that.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Kumo Tickets expects 3,300 req/s at the next sale. One server handles 800 req/s and you want N+1. Write a function that returns how many servers to run and the load per server after one fails.',
      hint: 'Round up the division for the base count, add one spare, then divide the traffic by (servers − 1).',
      solution: [
        'import math',
        '',
        'def plan(traffic, capacity):',
        '    base = math.ceil(traffic / capacity)   # 5',
        '    servers = base + 1                     # N+1 → 6',
        '    after_failure = traffic / (servers - 1)',
        '    return servers, round(after_failure)',
        '',
        'print(plan(3300, 800))   # (6, 660): 660 of 800 = 83%'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-retries': {
    quiz: [
      { q: 'A charge request timed out. What is the safe way to retry it?', o: ['Retry at once with a new request', 'Retry with the same idempotency key', 'Never retry payments', 'Retry with a longer timeout only'], a: 1,
        why: 'The first charge may have happened. The same key lets the server see the repeat and replay the first result instead of charging again.' },
      { q: 'Backoff starts at 100 ms, doubles, and is capped at 1 s. What are the waits for 5 retries?', o: ['100, 200, 300, 400, 500 ms', '100, 200, 400, 800, 1,600 ms', '100, 200, 400, 800, 1,000 ms', '1,000 ms each'], a: 2,
        why: 'Doubling gives 100, 200, 400, 800, then 1,600, which the cap cuts to 1,000. Total: 2,500 ms.' },
      { q: 'Why add jitter to backoff?', o: ['To make each retry faster', 'So clients that failed together do not retry together', 'To hide errors from users', 'Because servers need random input'], a: 1,
        why: 'Without jitter, many clients wait the same amounts and hit the server in synchronised waves.' },
      { q: 'Which operation is naturally idempotent?', o: ['points = points + 100', 'Send a welcome e-mail', 'POST /charges without a key', 'PUT seat 14C = taken'], a: 3,
        why: 'Setting a value to the same thing twice has the same effect as once. Adding, sending and creating repeat their effect.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>handle(key, amount)</code> for a payment server so that repeated keys return the first result, and print the ledger after the same key arrives three times.',
      hint: 'Keep a dict from key to result. Check it before you charge; store the result after.',
      solution: [
        'SEEN = {}',
        'LEDGER = []',
        '',
        'def handle(key, amount):',
        '    if key in SEEN:',
        '        return SEEN[key]          # replay',
        '    charge_id = f"ch_{len(LEDGER) + 1:02d}"',
        '    LEDGER.append((charge_id, amount))',
        '    SEEN[key] = charge_id',
        '    return charge_id',
        '',
        'for _ in range(3):',
        '    print(handle("charge-A1001", 3200))   # ch_01 each time',
        'print(LEDGER)    # [("ch_01", 3200)]: charged once'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-clocks': {
    quiz: [
      { q: 'Write 1 is stamped 10:00:00.120 by a fast clock; write 2, made later, is stamped 09:59:59.800 by a slow clock. What does last-write-wins keep?', o: ['Write 2, because it was later', 'Write 1, the older write', 'Both', 'Neither'], a: 1,
        why: 'Last-write-wins compares stamps, and write 1 has the higher stamp. The newer change is lost.' },
      { q: 'B\'s Lamport clock is 1 and it receives a message stamped 2. What is B\'s clock after the receive?', o: ['2', '3', '1', '4'], a: 1,
        why: 'On receive: max(local, message) + 1 = max(1, 2) + 1 = 3.' },
      { q: 'Event a has Lamport time 1 and event b has time 3. What can you conclude?', o: ['a caused b', 'b caused a', 'b did not cause a', 'a and b are concurrent'], a: 2,
        why: 'If b had caused a, then L(b) would be smaller than L(a). Smaller numbers do not prove cause, so a may have caused b, or the two may be concurrent.' },
      { q: 'Which tool can tell that two events are concurrent?', o: ['A Lamport clock', 'NTP', 'A vector clock', 'A monotonic clock'], a: 2,
        why: 'A vector clock keeps one counter per node; if neither vector is less than or equal to the other, the events are concurrent.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Simulate Lamport clocks for three servers. Events: A local, A sends to B, B local, B receives, B sends to C, C local, C receives. Print the stamp of each event.',
      hint: 'Keep a dict of counters. Local or send: +1. Receive: max(own, message) + 1. Remember the stamp of each send.',
      solution: [
        'clock = {"A": 0, "B": 0, "C": 0}',
        'events = [("A", "local"), ("A", "send"), ("B", "local"),',
        '          ("B", "recv", 1), ("B", "send"), ("C", "local"),',
        '          ("C", "recv", 4)]',
        'stamps = []',
        'for e in events:',
        '    node = e[0]',
        '    if e[1] == "recv":',
        '        clock[node] = max(clock[node], stamps[e[2]]) + 1',
        '    else:',
        '        clock[node] += 1',
        '    stamps.append(clock[node])',
        'print(stamps)   # [1, 2, 1, 3, 4, 1, 5]'
      ].join('\n'),
      lang: 'python'
    }
  }
});
