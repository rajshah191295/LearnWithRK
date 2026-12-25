/* Microservices & Event-driven Architecture track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'saga-pattern': {
    quiz: [
      { q: 'Order A-3001: the order is created, ¥4,800 is charged, then stock reservation fails. In what order do the compensations run?', o: ['Cancel order, then refund', 'Refund, then cancel order', 'Release stock, refund, cancel order', 'No compensation: the database rolls everything back'], a: 1,
        why: 'Compensations run in reverse over the steps that committed: refund the payment, then cancel the order. Stock never reserved anything, so there is nothing to release.' },
      { q: 'What is a compensating action?', o: ['A database rollback across services', 'A log entry', 'A retry of the failed step', 'A business action that undoes the effect of an earlier step, like a refund'], a: 3,
        why: 'Each local transaction is already committed, so it cannot be rolled back. The saga undoes it with a new business action.' },
      { q: 'What is the main difference between orchestration and choreography?', o: ['Orchestration has a coordinator that runs the steps; in choreography each service reacts to events with no coordinator', 'Orchestration uses events, choreography uses HTTP', 'Choreography is only for two services', 'They are the same thing'], a: 0,
        why: 'Orchestration keeps the flow in one place, which helps with long flows; choreography spreads it across services, which is simple for short flows.' },
      { q: 'Why are orders saved as PENDING during a saga?', o: ['To save storage', 'Because PENDING orders are faster', 'Because other services can see in-between states, so the order must not look confirmed before all steps succeed', 'Databases require it'], a: 2,
        why: 'A saga is not isolated like one transaction. Explicit states like PENDING tell everyone (and the UI) that the outcome is not final yet.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a tiny saga runner: given steps <code>[("book_flight", "cancel_flight"), ("book_hotel", "cancel_hotel"), ("book_car", "cancel_car")]</code> where <code>book_car</code> fails, print what ran, in order.',
      hint: 'Keep a stack of undo actions for the steps that succeeded; on failure, pop and run them.',
      solution: [
        'STEPS = [("book_flight", "cancel_flight"), ("book_hotel", "cancel_hotel"), ("book_car", "cancel_car")]',
        'ran, undo = [], []',
        'try:',
        '    for do, comp in STEPS:',
        '        if do == "book_car":',
        '            raise RuntimeError("no cars left")',
        '        ran.append(do)',
        '        undo.append(comp)',
        'except RuntimeError:',
        '    while undo:',
        '        ran.append(undo.pop())',
        'print(ran)  # [\'book_flight\', \'book_hotel\', \'cancel_hotel\', \'cancel_flight\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'transactional-outbox': {
    quiz: [
      { q: 'A service commits an order and then crashes before publishing OrderPlaced. What is this problem called?', o: ['A hot partition', 'Consumer lag', 'The dual-write problem', 'A retry storm'], a: 2,
        why: 'Two separate writes (database and broker) without a shared transaction can partly fail. The outbox pattern solves it.' },
      { q: 'With an outbox, what is written in one local transaction?', o: ['The order row and the outbox (event) row', 'The event to the broker and the order to the database', 'Only the outbox row', 'Only the order row; the event is built later'], a: 0,
        why: 'Both rows live in the service’s own database, so one local transaction saves both or neither.' },
      { q: 'The relay crashed after publishing ev-A-2001 but before marking it sent. In the lesson, how many messages reached the broker, and how many were unique?', o: ['2 and 2', '3 and 3', '2 and 1', '3 and 2'], a: 3,
        why: 'ev-A-2001 was published twice, then ev-A-2002 once: 3 messages, 2 unique. The outbox gives at-least-once, so consumers must dedupe.' },
      { q: 'What does CDC (change data capture) do in this pattern?', o: ['Compresses the events', 'Reads new outbox rows from the database change log instead of polling the table', 'Deletes old orders', 'Encrypts messages'], a: 1,
        why: 'CDC tools tail the database log and publish changes, which avoids polling queries (Debezium is one open-source example).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Show why “save, then publish” is unsafe. Simulate three orders where publishing the 2nd one crashes. Print orders saved and events published, and compare with an outbox version where the crash only delays publishing until the relay runs again.',
      hint: 'In the naive version the crash skips the publish for that order. In the outbox version rows stay unsent and a second relay run publishes them.',
      solution: [
        'orders, published = [], []',
        'for i, oid in enumerate(["A-1", "A-2", "A-3"]):',
        '    orders.append(oid)                 # save',
        '    if i == 1:',
        '        continue                       # crash before publish',
        '    published.append(oid)',
        'print(len(orders), len(published))    # 3 2  -> one event lost',
        'outbox = [{"id": o, "sent": False} for o in ["A-1", "A-2", "A-3"]]',
        'def relay(crash_at=None):',
        '    for row in outbox:',
        '        if not row["sent"]:',
        '            if row["id"] == crash_at:',
        '                return',
        '            row["sent"] = True',
        'relay(crash_at="A-2"); relay()',
        'print(all(r["sent"] for r in outbox))  # True -> nothing lost'
      ].join('\n'),
      lang: 'python'
    }
  },
  'circuit-breaker': {
    quiz: [
      { q: 'Checkout sends 1,000 req/s to payments, and every failed call is retried 3 times. What can the load on a failing payments service become?', o: ['1,000 req/s', '3,000 req/s', '9,000 req/s', '4,000 req/s'], a: 3,
        why: 'Each request becomes 1 try + 3 retries = 4 calls: 1,000 × 4 = 4,000 req/s on a service that is already struggling.' },
      { q: 'Why add jitter to exponential backoff?', o: ['To make retries faster', 'So clients that failed together do not retry at the same moments', 'To reduce the number of retries', 'To log the delays'], a: 1,
        why: 'Without jitter, retries arrive in synchronised waves. Random delays spread them out.' },
      { q: 'With threshold 5 and cool-down 30 s, the breaker opened at t = 4 s. A call arrives at t = 20 s. What happens?', o: ['It goes to payments normally', 'It is a half-open trial', 'It fails fast without calling payments', 'The breaker closes'], a: 2,
        why: '20 − 4 = 16 s is less than the 30 s cool-down, so the breaker is still OPEN and fails fast.' },
      { q: 'In the HALF-OPEN state, the trial call fails. What does the breaker do?', o: ['Opens again for another cool-down', 'Stays half-open and lets everything through', 'Closes', 'Resets its failure count and does nothing'], a: 0,
        why: 'A failed trial means the service is still sick, so the breaker opens again and protects it for another cool-down period.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Print the backoff caps for 5 retries with base 0.2 s, doubling each time, capped at 2 s. Then print the total worst-case wait if every retry waits its full cap.',
      hint: 'cap_n = min(2.0, 0.2 * 2 ** n) for n = 0..4.',
      solution: [
        'BASE, CAP = 0.2, 2.0',
        'caps = [min(CAP, BASE * 2 ** n) for n in range(5)]',
        'print(caps)                    # [0.2, 0.4, 0.8, 1.6, 2.0]',
        'print(round(sum(caps), 1))     # 5.0 s worst case',
        '# real code sleeps random.uniform(0, cap) ("full jitter")'
      ].join('\n'),
      lang: 'python'
    }
  }
});
