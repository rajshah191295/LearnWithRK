/* Microservices & Event-driven Architecture track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Figures are fictional examples for teaching. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Services and boundaries',
      rows: [
        ['Monolith', 'One deployable, in-process calls, usually one database; simple until teams and load grow'],
        ['Microservice', 'Small, separately deployable, owns one business capability and its data'],
        ['Modular monolith', 'One deployable with strict module boundaries — often the right first step'],
        ['Database per service', 'Only the owner touches its tables; others use its API or events'],
        ['Bounded context', 'Where a word has one meaning (“product” in sales ≠ in shipping)'],
        ['Good boundary', 'Most calls stay inside; few, stable calls cross it']
      ]
    },
    {
      h: 'Communication',
      rows: [
        ['Synchronous call', 'HTTP/gRPC; the caller waits — use when you need the answer now'],
        ['Event', 'A fact (OrderPlaced) published for anyone; publisher does not know subscribers'],
        ['Chain maths', 'Latency adds; availability multiplies (0.995⁴ ≈ 98.0%)'],
        ['Queue', 'Work items, competing consumers, deleted after ack'],
        ['Event log (topic)', 'Append-only, partitioned, kept for a retention time; replayable'],
        ['Eventual consistency', 'Others catch up shortly after, not instantly']
      ]
    },
    {
      h: 'Delivery and ordering',
      rows: [
        ['At-least-once', 'Normal guarantee: nothing lost, duplicates possible'],
        ['Idempotent consumer', 'Store processed ids in the same transaction as the change; skip repeats'],
        ['Visibility timeout', 'Hidden while being worked on; must exceed the processing time'],
        ['Dead-letter queue', 'Parks messages after N failed attempts; alarm, fix, redrive'],
        ['Partition key', 'Same key → same partition → kept in order'],
        ['Consumer lag', 'Unread events; drain time = lag ÷ (out − in); consumers ≤ partitions']
      ]
    },
    {
      h: 'Consistency patterns',
      rows: [
        ['Saga', 'Local transactions in sequence; on failure run compensations in reverse'],
        ['Orchestration vs choreography', 'Coordinator runs the flow vs services react to each other’s events'],
        ['Dual write', 'DB write + publish without one transaction — they can disagree'],
        ['Transactional outbox', 'Save the event row with the data, relay publishes it (at-least-once)'],
        ['CDC', 'Publish changes by reading the database log instead of polling']
      ]
    },
    {
      h: 'Resilience',
      rows: [
        ['Timeout', 'Every remote call has one; a slow answer becomes a quick, handled error'],
        ['Backoff + jitter', 'Wait 0.1, 0.2, 0.4 s … (capped) with randomness; retry only idempotent calls'],
        ['Retry storm', '1,000 req/s × (1 + 3 retries) = 4,000 req/s on a sick service'],
        ['Circuit breaker', 'CLOSED → OPEN after N failures → fail fast → HALF-OPEN trial → CLOSED'],
        ['Fallback', 'What the user sees while a dependency is down (“payment pending”)'],
        ['Bulkhead', 'Separate pools per dependency so one cannot exhaust them all']
      ]
    },
    {
      h: 'At work',
      rows: [
        ['Strangler fig', 'Facade → first slice → sync data → shadow → canary → delete legacy part'],
        ['Canary routing', 'Sticky by user (user_id % 100 &lt; pct); rollback = change one rule'],
        ['Incident maths', 'Compare in-rate and out-rate first; scale within the partition cap; fix the cause'],
        ['障害報告書 / 再発防止策', 'Incident report / preventive measures — often expected by Japanese clients'],
        ['When not to split', 'Small team, one product, no ops platform → modular monolith with split criteria']
      ]
    }
  ],
  project: {
    title: 'Order Flow in Plain Python: Outbox, Broker, Idempotent Consumers and a Saga',
    intro: 'Build a small, in-memory model of an event-driven order system for the fictional shop Sakura Market. You will see the outbox, at-least-once delivery, idempotency and compensation work together — with only the Python standard library.',
    steps: [
      '<b>Orders with an outbox.</b> Write <code>place_order(order_id, amount)</code> that adds the order (status PENDING) and an outbox row in one all-or-nothing <code>transaction()</code>.',
      '<b>A broker.</b> Model a topic as a list of messages; each consumer group keeps its own offset. Add <code>publish()</code> and <code>poll(group)</code>.',
      '<b>A relay.</b> Publish unsent outbox rows and mark them sent. Add a <code>crash_before_mark</code> flag and show it causes a duplicate.',
      '<b>Idempotent consumers.</b> Payments charges the amount and stock reserves one item; both skip event ids they have already processed.',
      '<b>A saga.</b> If stock is empty, stock publishes <code>StockFailed</code>; payments refunds and orders sets the status to CANCELLED. Otherwise orders becomes CONFIRMED.',
      '<b>Run a scenario.</b> Place three orders with only two items in stock, crash the relay once, and print the final orders, charges and stock.'
    ],
    starter: [
      'import copy',
      'from contextlib import contextmanager',
      '',
      'db = {"orders": {}, "outbox": []}',
      'topic = []                      # the broker: one list of messages',
      'offsets = {}                    # consumer group -> next offset',
      '',
      '@contextmanager',
      'def transaction(store):',
      '    snapshot = copy.deepcopy(store)',
      '    try:',
      '        yield',
      '    except Exception:',
      '        store.clear(); store.update(snapshot); raise',
      '',
      'def place_order(order_id, amount):',
      '    with transaction(db):',
      '        db["orders"][order_id] = {"amount": amount, "status": "PENDING"}',
      '        db["outbox"].append({"id": "ev-" + order_id, "type": "OrderPlaced",',
      '                             "order_id": order_id, "amount": amount, "sent": False})',
      '',
      'def poll(group):',
      '    start = offsets.get(group, 0)',
      '    offsets[group] = len(topic)',
      '    return topic[start:]',
      '',
      '# TODO: relay(crash_before_mark=False), payments and stock consumers, the saga',
      'place_order("A-1", 4800)',
      'print(db["orders"], len(db["outbox"]))'
    ].join('\n'),
    done: [
      'An order and its outbox row are always saved together (force an exception and check neither exists)',
      'A relay crash produces a duplicate message, and the balance and stock are still correct',
      'With 3 orders and 2 items in stock, exactly one order ends CANCELLED and its charge is refunded',
      'Total charged equals the sum of CONFIRMED orders',
      'Every consumer can be run twice over the whole topic with no change in the result'
    ],
    stretch: [
      'Add a dead-letter list: a consumer that fails 3 times on a message parks it there',
      'Partition the topic by order id (3 partitions) and keep one offset per partition',
      'Rewrite the saga as an orchestrator class and compare it with the event-driven version',
      'Add a circuit breaker around a fake, sometimes-failing payment gateway'
    ]
  }
};
