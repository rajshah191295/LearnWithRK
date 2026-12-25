/* Distributed Systems track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples; numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ds-quorums': {
    quiz: [
      { q: 'N = 3. Which setting makes every read see the latest confirmed write?', o: ['W = 1, R = 1', 'W = 2, R = 2', 'W = 1, R = 2', 'W = 2, R = 1'], a: 1,
        why: 'You need W + R > N. Only 2 + 2 = 4 is more than 3; the others sum to 2 or 3.' },
      { q: 'A read gets v2 from one replica and v1 from another. What should it return and do?', o: ['Return v2 and write it back to the stale replica', 'Return v1 because it is older and safer', 'Return an error', 'Return both and let the user choose'], a: 0,
        why: 'The highest version is the newest. Writing it back to the lagging replica is read repair.' },
      { q: 'N = 5, W = 3, R = 3. How many replicas can be down while writes still succeed?', o: ['0', '1', '3', '2'], a: 3,
        why: 'Writes need 3 of 5, so 5 − 3 = 2 replicas may be down.' },
      { q: 'Why do quorums alone not give a strict order of writes?', o: ['Because W + R is always too small', 'Concurrent writes and sloppy quorums can still conflict', 'Because replicas never agree', 'Because reads are not counted'], a: 1,
        why: 'Overlap guarantees a read sees a recent write, not a single agreed order. For that you need consensus or careful versioning.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> For N = 5, list every (W, R) pair with W + R &gt; N, and for each print how many replicas may be down for writes and for reads. Which pair is most balanced?',
      hint: 'Two nested loops from 1 to N; keep pairs where w + r > n; down for writes = n − w.',
      solution: [
        'N = 5',
        'for w in range(1, N + 1):',
        '    for r in range(1, N + 1):',
        '        if w + r > N:',
        '            print(w, r, "write ok if down <=", N - w,',
        '                  "read ok if down <=", N - r)',
        '# W = 3, R = 3 is the most balanced: 2 down either way'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-cap': {
    quiz: [
      { q: 'Five nodes split into groups of 3 and 2. In a CP system, which side accepts writes?', o: ['Both sides', 'The 2-node side', 'The 3-node side, which has a majority', 'Neither side'], a: 2,
        why: 'A majority of 5 is 3. Only the side with 3 nodes can keep accepting writes without risking two conflicting histories.' },
      { q: 'In an AP system the left side sold 3 and the right side sold 2 from a stock of 10. What is the correct merged stock?', o: ['5', '7', '8', '10'], a: 0,
        why: 'Merge the operations: 10 − 3 − 2 = 5. Last-write-wins would keep 7 or 8 and lose sales.' },
      { q: 'What does "eventually consistent" mean?', o: ['Data is never consistent', 'Reads are always fresh after a short delay', 'If writes stop, all copies converge to the same value', 'Writes are applied in a fixed order'], a: 2,
        why: 'Copies may disagree for a while, but with no new writes they all end up the same.' },
      { q: 'What does PACELC add to CAP?', o: ['A third option during partitions', 'That even without a partition you trade latency against consistency', 'That partitions never happen in the cloud', 'A rule for picking leaders'], a: 1,
        why: 'Else (no partition): waiting for other copies makes answers consistent but slower.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Build a small PN-counter: each node keeps its own increments and decrements. Let two nodes sell items during a partition, merge them, and print the stock.',
      hint: 'Store per-node dicts for plus and minus. Merge by taking the max per node of each dict, then value = start + sum(plus) − sum(minus).',
      solution: [
        'def merge(a, b):',
        '    return {n: max(a.get(n, 0), b.get(n, 0)) for n in set(a) | set(b)}',
        '',
        'START = 10',
        'left = {"plus": {}, "minus": {"n1": 3}}    # sold 3',
        'right = {"plus": {}, "minus": {"n4": 2}}   # sold 2',
        'plus = merge(left["plus"], right["plus"])',
        'minus = merge(left["minus"], right["minus"])',
        'print(START + sum(plus.values()) - sum(minus.values()))   # 5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ds-raft': {
    quiz: [
      { q: 'A Raft cluster has 5 servers. How many must store an entry before it is committed?', o: ['2', '3', '4', '5'], a: 1,
        why: 'A majority: 5 // 2 + 1 = 3, counting the leader itself.' },
      { q: 'Why are Raft election timeouts random?', o: ['To make elections fair to slow servers', 'To save network traffic', 'So followers rarely start elections at the same moment and split the vote', 'Because clocks are not synchronised'], a: 2,
        why: 'If all followers timed out together, they would all become candidates and nobody might win. Random waits let one usually go first.' },
      { q: 'An old leader comes back with term 1 and sees a message with term 2. What does it do?', o: ['Steps down and becomes a follower', 'Starts a new election at once', 'Keeps leading and ignores the message', 'Deletes its whole log'], a: 0,
        why: 'A higher term always wins. The old leader updates its term and follows the new leader, which then fixes its log.' },
      { q: 'Why is a 4-server cluster not better than 3 for fault tolerance?', o: ['4 servers cannot elect a leader', 'Both tolerate exactly 1 failure, and 4 costs more', '4 servers tolerate 0 failures', 'Even numbers break log matching'], a: 1,
        why: 'A majority of 4 is 3, so only 1 server may fail, the same as with 3 servers. Use odd sizes: 3, 5, 7.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>commit_index(match)</code>: given how far each server\'s log matches the leader (a list, leader included), return the highest index stored on a majority.',
      hint: 'Sort the match positions from high to low; the value at position majority − 1 is on at least a majority of servers.',
      solution: [
        'def commit_index(match):',
        '    n = len(match)',
        '    majority = n // 2 + 1',
        '    return sorted(match, reverse=True)[majority - 1]',
        '',
        '# leader s4 has 6, s2 and s3 have 6, s5 has 5, s1 has 5',
        'print(commit_index([5, 6, 6, 6, 5]))   # 6: committed',
        'print(commit_index([5, 6, 5, 6, 5]))   # 5: entry 6 not yet'
      ].join('\n'),
      lang: 'python'
    }
  }
});
