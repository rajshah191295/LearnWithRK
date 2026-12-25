/* Distributed Systems track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ds-queues': {
    quiz: [
      { q: 'A worker receives a message and crashes before it acks. What happens?', o: ['The message is lost', 'The message reappears after the visibility timeout', 'The queue retries the worker', 'The producer is told to resend'], a: 1,
        why: 'Receiving only hides the message. Without an ack it becomes visible again, and another worker gets it: at-least-once delivery.' },
      { q: '120 msg/s arrive and two workers each handle 50 msg/s. How big is the backlog after 10 minutes?', o: ['1,200', '6,000', '20', '12,000'], a: 3,
        why: '120 − 100 = 20 messages per second more than you handle; 20 × 600 s = 12,000.' },
      { q: 'With four workers (200 msg/s), how long until that 12,000 backlog is gone?', o: ['60 s', '150 s', '100 s', '600 s'], a: 1,
        why: 'Net drain = 200 − 120 = 80 per second; 12,000 ÷ 80 = 150 s.' },
      { q: 'What is the dead-letter queue for?', o: ['Messages that failed too many times', 'Messages older than one day', 'Messages from unknown producers', 'Acked messages kept for audit'], a: 0,
        why: 'A poison message that always fails would loop forever. After the maximum receives it moves aside so the rest can flow, and a human looks at it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a tiny worker loop over a list of message ids that may contain duplicates. Process each id once, skip repeats, and count how many duplicates you skipped.',
      hint: 'Keep a set of done ids. Check the set before handling, add to it after.',
      solution: [
        'delivered = ["m1", "m2", "m3", "m2", "m4", "m1"]  # at-least-once',
        'done, skipped = set(), 0',
        'for mid in delivered:',
        '    if mid in done:',
        '        skipped += 1',
        '        continue            # ack and move on',
        '    print("handle", mid)',
        '    done.add(mid)',
        'print("skipped", skipped)   # 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-replication': {
    quiz: [
      { q: 'The leader writes locally in 2 ms; follower acks take 3 ms and 30 ms. What is the commit latency with semi-sync (wait for one follower)?', o: ['2 ms', '32 ms', '5 ms', '35 ms'], a: 2,
        why: 'Semi-sync waits for the fastest follower: 2 + min(3, 30) = 5 ms. Full sync would be 2 + 30 = 32 ms.' },
      { q: 'Mei saves her bio and reloads the page from a lagging follower. What does she see, and what is the fix?', o: ['Her new bio; no fix needed', 'An error; restart the follower', 'Her old bio; read her own writes from the leader or an up-to-date copy', 'Both bios; merge them'], a: 2,
        why: 'The follower has not applied her write yet. Read-your-writes routing sends her reads to a copy that has reached her write position.' },
      { q: 'With pure async replication, the leader crashes. What can happen?', o: ['Writes that were confirmed to clients are lost', 'Nothing, followers always have everything', 'The followers stop serving reads forever', 'The leader restarts automatically with no loss'], a: 0,
        why: 'Async confirms before followers have the data. The promoted follower may be missing the last confirmed writes.' },
      { q: 'Why fence the old leader after a failover?', o: ['To save money', 'So it cannot accept writes and create a second, conflicting leader', 'To speed up replication', 'Because followers cannot read from it'], a: 1,
        why: 'An old leader that comes back and still accepts writes causes split brain: two histories that cannot be merged cleanly.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Given log positions <code>{"leader": 103, "f1": 102, "f2": 98}</code>, write <code>pick_read_node(my_last_write)</code> that returns a follower that already has the user\'s write, or the leader if none does.',
      hint: 'Loop over the followers and compare their position with the user\'s last write position.',
      solution: [
        'pos = {"leader": 103, "f1": 102, "f2": 98}',
        '',
        'def pick_read_node(my_last_write):',
        '    for node in ("f1", "f2"):',
        '        if pos[node] >= my_last_write:',
        '            return node',
        '    return "leader"',
        '',
        'print(pick_read_node(100))   # f1',
        'print(pick_read_node(103))   # leader'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-sharding': {
    quiz: [
      { q: 'Twelve keys are placed with hash mod 3. After moving to mod 4, how many of the lesson\'s keys changed shard?', o: ['3', '9', '4', '12'], a: 1,
        why: 'Only hashes where h % 3 equals h % 4 stay; in the lesson 9 of 12 keys moved, about 75%.' },
      { q: 'On a ring with nodes at 30, 60 and 90, which node owns a key at 94?', o: ['n3 at 90', 'n2 at 60', 'n1 at 30, wrapping around', 'No node'], a: 2,
        why: 'A key goes to the next node clockwise. Past 99 the ring wraps to 0, so 94 goes to the node at 30.' },
      { q: 'A new node is added at 45. Which keys move?', o: ['All keys', 'Keys between 31 and 45', 'Keys between 45 and 60', 'Keys between 0 and 30'], a: 1,
        why: 'Only the arc the new node takes over changes owner: keys after 30 up to 45, which used to go to the node at 60.' },
      { q: 'One celebrity user gets 40% of all reads. What helps most?', o: ['More virtual nodes', 'A different hash function', 'hash mod N instead of a ring', 'Caching that user\'s data or splitting the key'], a: 3,
        why: 'Every request for one key goes to one shard, whatever the hash. Caching or splitting the key spreads that load.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Implement <code>owner(h, points)</code> for a consistent-hash ring and count how many of the lesson\'s 12 keys move when a node is added at 75.',
      hint: 'Use bisect on the sorted node positions; wrap to the first node when the index runs off the end.',
      solution: [
        'import bisect',
        'H = [5, 12, 23, 31, 38, 47, 55, 63, 70, 78, 86, 94]',
        '',
        'def owner(h, points):',
        '    i = bisect.bisect_left(points, h)',
        '    return points[i % len(points)]',
        '',
        'old, new = [30, 60, 90], [30, 60, 75, 90]',
        'moved = [h for h in H if owner(h, old) != owner(h, new)]',
        'print(moved)   # [63, 70]: 2 of 12'
      ].join('\n'),
      lang: 'python'
    }
  }
});
