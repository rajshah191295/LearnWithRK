/* Distributed Systems track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; latencies are example values. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ds-outbox-saga': {
    quiz: [
      { q: 'The order is saved but the publish to the broker fails. What is this problem called?', o: ['A race condition', 'The dual-write problem', 'A deadlock', 'A split brain'], a: 1,
        why: 'Two separate writes (database and broker) without one transaction: one can succeed while the other fails.' },
      { q: 'How does the outbox pattern fix it?', o: ['It writes the event to the broker first', 'It retries the publish forever inside the request', 'It stores the event in the same database transaction as the order, and a relay publishes it later', 'It uses a distributed lock'], a: 2,
        why: 'Both rows commit together or not at all. The relay delivers the event at least once afterwards.' },
      { q: 'In the saga, payment fails after stock was reserved. What runs?', o: ['Nothing; the order stays pending', 'A database rollback across all services', 'The shipping step anyway', 'The compensation: release the stock, then cancel the order'], a: 3,
        why: 'A saga undoes finished steps with compensating actions, in reverse order.' },
      { q: 'Which metric best shows that the outbox relay is stuck?', o: ['Age of the oldest unsent outbox row', 'CPU of the order service', 'Number of orders per day', 'Size of the orders table'], a: 0,
        why: 'If events stop flowing, unsent rows get older. Alert when the oldest one passes a threshold such as 60 s.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>run_saga(steps)</code> where each step is <code>(name, do, undo)</code>. If a step fails, run the undo of every finished step in reverse order and return "CANCELLED".',
      hint: 'Keep a list of finished undo functions; on failure, loop over it reversed.',
      solution: [
        'def run_saga(steps):',
        '    done = []',
        '    for name, do, undo in steps:',
        '        if not do():',
        '            print(name, "failed")',
        '            for u in reversed(done):',
        '                u()',
        '            return "CANCELLED"',
        '        done.append(undo)',
        '    return "CONFIRMED"',
        '',
        'steps = [("reserve", lambda: True, lambda: print("release stock")),',
        '         ("charge", lambda: False, lambda: print("refund")),',
        '         ("label", lambda: True, lambda: print("cancel label"))]',
        'print(run_saga(steps))   # charge failed, release stock, CANCELLED'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-retry-storm': {
    quiz: [
      { q: 'Base load is 1,000 req/s. The API retries each failure 3 times with no backoff. What is the worst-case load during an outage?', o: ['3,000 req/s', '4,000 req/s', '1,300 req/s', '16,000 req/s'], a: 1,
        why: 'One try plus three retries = 4 calls per request: 4 × 1,000 = 4,000 req/s.' },
      { q: 'Both the app and the API retry 3 times. What is the worst-case multiplier?', o: ['×6', '×7', '×16', '×9'], a: 2,
        why: 'Layers multiply: (1 + 3) × (1 + 3) = 16.' },
      { q: 'The database recovered, but the service stays down. What is going on?', o: ['A metastable failure: retry load keeps it overloaded', 'The database is still slow', 'A bad deployment', 'DNS caching'], a: 0,
        why: 'The extra load from retries keeps requests failing, which creates more retries, even though the original cause is gone.' },
      { q: 'With a 10% retry budget on 1,000 req/s, what is the most load retries can create?', o: ['1,000 req/s', '1,300 req/s', '1,010 req/s', '1,100 req/s'], a: 3,
        why: 'Retries may add at most 10%: 1,000 × 1.1 = 1,100 req/s, below the 1,500 capacity.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Implement a retry budget: a token bucket where each normal request adds 0.1 tokens (max 10) and each retry costs 1 token. Show that during an outage of 100 failing requests, at most about 10 retries are allowed.',
      hint: 'Before a retry, check tokens >= 1. Add 0.1 per first attempt, capped at the maximum.',
      solution: [
        'tokens, MAX = 0.0, 10.0',
        'retries = 0',
        'for _ in range(100):           # 100 requests, all failing',
        '    tokens = min(MAX, tokens + 0.1)',
        '    if tokens >= 1:            # allowed to retry once',
        '        tokens -= 1',
        '        retries += 1',
        'print(retries)   # 9: about 10% extra load, not 300%'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-tokyo-osaka': {
    quiz: [
      { q: 'What does RPO measure?', o: ['How long the system may be down', 'How much recent data may be lost', 'Write latency', 'Replication cost'], a: 1,
        why: 'Recovery point objective: the point in time you can recover to. RTO is the time to recover.' },
      { q: 'Peak is 400 writes/s and async replication lags about 1 s. Roughly how many confirmed writes could a sudden loss of Tokyo lose?', o: ['40', '4', '400', '4,000'], a: 2,
        why: '400 writes per second × 1 s of lag ≈ 400 writes.' },
      { q: 'Local commit is 3 ms and the Tokyo–Osaka round trip is 10 ms (example). What is the commit time with sync replication?', o: ['3 ms', '10 ms', '30 ms', '13 ms'], a: 3,
        why: 'Sync waits for one round trip to Osaka: 3 + 10 = 13 ms, inside a 50 ms budget.' },
      { q: 'With sync replication, the link to Osaka fails. What should already be decided?', o: ['A fallback rule agreed with the business, e.g. switch to async after 30 s and page on-call', 'Nothing, sync handles it', 'Shut down Tokyo immediately', 'Delete the Osaka copy'], a: 0,
        why: 'Sync writes cannot finish without the replica. Choosing between stopping writes and accepting RPO > 0 is a business decision, made in advance.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For three systems, write a function that recommends "sync" or "async": use sync when the RPO target is 0 and sync latency fits the budget; otherwise async. Use LOCAL = 3 ms and RTT = 10 ms.',
      hint: 'Sync latency is LOCAL + RTT. Compare the RPO target and the latency budget.',
      solution: [
        'LOCAL, RTT = 3, 10',
        'systems = {"points ledger": (0, 50),     # (RPO seconds, budget ms)',
        '           "catalogue": (300, 20),',
        '           "search index": (3600, 5)}',
        '',
        'def recommend(rpo_s, budget_ms):',
        '    if rpo_s == 0 and LOCAL + RTT <= budget_ms:',
        '        return "sync"',
        '    return "async"',
        '',
        'for name, (rpo, budget) in systems.items():',
        '    print(name, recommend(rpo, budget))',
        '# points ledger sync, catalogue async, search index async'
      ].join('\n'),
      lang: 'python'
    }
  }
});
