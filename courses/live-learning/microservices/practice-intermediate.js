/* Microservices & Event-driven Architecture track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'queues-and-retries': {
    quiz: [
      { q: 'When should a worker ack a message?', o: ['As soon as it receives it', 'After the work is done and saved', 'Before calling any other service', 'Only if the message failed'], a: 1,
        why: 'Acking first means a crash loses the message. Ack after the work is done; a crash before that makes the message come back.' },
      { q: 'A job takes up to 90 s, but the visibility timeout is 30 s. What will happen?', o: ['The job is faster', 'Nothing special', 'The message goes straight to the DLQ', 'Another worker may receive the same message while the first is still working'], a: 3,
        why: 'After 30 s without an ack the message becomes visible again, so a second worker can start the same job. Set the timeout above the real processing time.' },
      { q: 'In the lesson, m4 failed with MAX_ATTEMPTS = 3. Where did it end up, and after how many tries?', o: ['In the dead-letter queue after 3 tries', 'Back at the end of the queue forever', 'Done, after 1 try', 'Deleted after 2 tries'], a: 0,
        why: 'Each failure put m4 back; on the 3rd failed attempt it was moved to the DLQ, while the other 5 jobs finished.' },
      { q: 'What should happen to messages in a dead-letter queue?', o: ['Nothing; they expire on their own', 'They are retried automatically every second', 'An alarm alerts a person, who finds the cause, fixes it and redrives them', 'They are deleted every night'], a: 2,
        why: 'A DLQ is an inbox for people. Alarm on its depth, fix the cause (often bad data or a bug), then move the messages back.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Simulate a queue of jobs <code>["a", "b", "c", "d"]</code> where job "c" fails on its first 2 attempts and then succeeds. With MAX_ATTEMPTS = 3, print the finished jobs in order and the attempts per job.',
      hint: 'Use a deque. Count attempts per job; a failed job goes back to the end unless it has reached the maximum.',
      solution: [
        'from collections import deque',
        'q = deque(["a", "b", "c", "d"])',
        'MAX_ATTEMPTS, attempts, done, dlq = 3, {}, [], []',
        'while q:',
        '    job = q.popleft()',
        '    attempts[job] = attempts.get(job, 0) + 1',
        '    failed = job == "c" and attempts[job] <= 2',
        '    if not failed:',
        '        done.append(job)',
        '    elif attempts[job] >= MAX_ATTEMPTS:',
        '        dlq.append(job)',
        '    else:',
        '        q.append(job)',
        'print(done)      # [\'a\', \'b\', \'d\', \'c\']',
        'print(attempts)  # {\'a\': 1, \'b\': 1, \'c\': 3, \'d\': 1}'
      ].join('\n'),
      lang: 'python'
    }
  },
  'idempotent-consumers': {
    quiz: [
      { q: 'Rin starts at 1,000 points. Events e-101 (+48) and e-102 (+30) arrive, and e-102 is delivered again. What does a naive consumer end with?', o: ['1,078', '1,048', '1,108', '1,126'], a: 2,
        why: '1,000 + 48 + 30 + 30 = 1,108. The duplicate adds 30 a second time; the correct balance is 1,078.' },
      { q: 'Why did the broker deliver e-102 twice?', o: ['The consumer’s ack was lost, so the broker could not know it was processed', 'The producer sent it twice by mistake', 'Brokers always send each message twice', 'The consumer asked for it again'], a: 0,
        why: 'With at-least-once delivery, a message without an ack is delivered again. The broker cannot tell a lost ack from a failed consumer.' },
      { q: 'Where should the processed-event ids be stored?', o: ['In memory in the consumer process', 'In a log file', 'In the broker', 'In the same database as the data they protect, written in the same transaction'], a: 3,
        why: 'Same transaction means the change and the record of it are saved together or not at all, so a crash cannot split them.' },
      { q: 'Which update is naturally idempotent?', o: ['points += 30', 'set order status to "PAID"', 'append a row to the payments table', 'balance -= price'], a: 1,
        why: 'Setting a value gives the same result however often it runs. Adding, subtracting and appending change the result each time.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A payments consumer receives <code>[("p-1", 500), ("p-2", 1200), ("p-1", 500), ("p-3", 300), ("p-2", 1200)]</code> (payment id, yen). Make it idempotent and print the total charged and the skipped ids.',
      hint: 'Keep a set of processed ids; skip an id already in it.',
      solution: [
        'EVENTS = [("p-1", 500), ("p-2", 1200), ("p-1", 500), ("p-3", 300), ("p-2", 1200)]',
        'seen, total, skipped = set(), 0, []',
        'for pid, yen in EVENTS:',
        '    if pid in seen:',
        '        skipped.append(pid)',
        '        continue',
        '    seen.add(pid)          # in real code: same transaction as the charge',
        '    total += yen',
        'print(total, skipped)      # 2000 [\'p-1\', \'p-2\']'
      ].join('\n'),
      lang: 'python'
    }
  },
  'partitions-ordering': {
    quiz: [
      { q: 'Why use the order id as the event key?', o: ['It makes messages smaller', 'Keys are required to delete events', 'It spreads one order over all partitions', 'All events of one order go to the same partition, so they stay in order'], a: 3,
        why: 'Same key → same partition → kept in order. That is how “created, paid, shipped” stays in sequence for each order.' },
      { q: 'A topic has 3 partitions. A consumer group has 4 consumers. What happens?', o: ['All 4 share the partitions evenly', 'One consumer is idle', 'The topic gets a 4th partition automatically', 'Each partition is read twice'], a: 1,
        why: 'Within a group each partition goes to one consumer, so a 4th consumer has nothing to read.' },
      { q: 'In the lesson, partition 0 holds 3 events and its consumer committed offset 1. What is its lag?', o: ['0', '1', '2', '3'], a: 2,
        why: 'Lag = events in the partition − committed (next) offset = 3 − 1 = 2.' },
      { q: 'Analytics wants all past order events. Why is that possible with an event log but not a classic queue?', o: ['Reading a log does not delete events, so a new group can start from offset 0 within the retention time', 'Logs are faster', 'Queues have no messages', 'Logs keep events only in memory'], a: 0,
        why: 'A log keeps events for the retention period and each group tracks its own offset; a queue usually deletes a message once it is acked.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> With 4 partitions and <code>partition = sum(map(ord, key)) % 4</code>, place the keys <code>["U-10", "U-11", "U-12", "U-10", "U-13", "U-11"]</code>. Print each partition’s list and say which partition is busiest.',
      hint: 'Compute the partition for each key, append to that list, then compare lengths.',
      solution: [
        'P = 4',
        'KEYS = ["U-10", "U-11", "U-12", "U-10", "U-13", "U-11"]',
        'log = {p: [] for p in range(P)}',
        'for k in KEYS:',
        '    log[sum(map(ord, k)) % P].append(k)',
        'print(log)   # {0: [\'U-11\', \'U-11\'], 1: [\'U-12\'], 2: [\'U-13\'], 3: [\'U-10\', \'U-10\']}',
        'print(max(log, key=lambda p: len(log[p])))   # 0 (ties with 3; max keeps the first)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
