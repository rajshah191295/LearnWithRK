/* Database Internals track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'lost-update': {
    quiz: [
      { q: 'Stock is 5. Two transactions both read 5 and both write 4. What is this?', o: ['A dirty read', 'A deadlock', 'A lost update', 'A phantom read'], a: 2,
        why: 'Two sales happened but the second write overwrote the first. The correct value was 3.' },
      { q: 'Which statement prevents that lost update without any extra locking code?', o: ['UPDATE stock SET qty = qty - 1 WHERE item = \'A\' AND qty > 0', 'SELECT qty FROM stock', 'UPDATE stock SET qty = 4', 'SET TRANSACTION READ ONLY'], a: 0,
        why: 'The database computes the new value from the current one under a row lock, so the second update sees 4 and writes 3.' },
      { q: 'Aiko and Ben each check “2 people on call”, then each takes themself off. Both commit under snapshot isolation. What is this called?', o: ['A lost update', 'Write skew', 'A dirty write', 'Replication lag'], a: 1,
        why: 'They updated different rows, so no row conflict was seen, yet together they broke the rule.' },
      { q: 'Under SERIALIZABLE in PostgreSQL, one of them gets SQLSTATE 40001. What should the application do?', o: ['Show a fatal error and give up', 'Switch to READ UNCOMMITTED', 'Restart the database', 'Retry the transaction from the beginning'], a: 3,
        why: 'A serialization failure is expected under SERIALIZABLE. On retry, the transaction sees the new state and makes the right decision.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A seat booking reads <code>SELECT booked FROM seats WHERE id = 12</code> and, if false, sets it to true. Two users sometimes get the same seat. Rewrite it so that only one can win, in a single statement.',
      hint: 'Make the condition part of the UPDATE and check how many rows changed.',
      solution: [
        'UPDATE seats',
        'SET booked = TRUE, booked_by = :user_id',
        'WHERE id = 12 AND booked = FALSE;',
        '-- 1 row updated: this user got the seat',
        '-- 0 rows updated: someone else was faster'
      ].join('\n'),
      lang: 'sql'
    }
  },
  'deadlocks': {
    quiz: [
      { q: 'T1 holds row A and waits for row B. T2 holds row B and waits for row A. What happens next in PostgreSQL?', o: ['Both wait forever', 'Both are committed', 'The deadlock detector aborts one of them', 'The rows are merged'], a: 2,
        why: 'After deadlock_timeout the detector finds the cycle in the wait-for graph and rolls back a victim.' },
      { q: 'Which change prevents deadlocks between transfers in opposite directions?', o: ['Lock both rows in the same order, for example by account id', 'Use a bigger buffer pool', 'Add more replicas', 'Turn off the write-ahead log'], a: 0,
        why: 'If everyone locks A before B, nobody can hold B while waiting for A, so no cycle can form.' },
      { q: 'Which pair of lock modes can both be granted on the same row at once?', o: ['Exclusive + exclusive', 'Shared + exclusive', 'Exclusive + shared', 'Shared + shared'], a: 3,
        why: 'Shared locks are compatible with each other; an exclusive lock conflicts with any other lock.' },
      { q: 'The application receives SQLSTATE 40P01. What is the right reaction?', o: ['Restore last night’s backup', 'Retry the transaction, and log it so lock order can be reviewed', 'Ignore it; the change was saved', 'Drop the table’s indexes'], a: 1,
        why: 'The victim was rolled back, so nothing was saved. A retry usually succeeds; many deadlocks point to a lock-order bug.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a Python helper <code>transfer(conn, src, dst, amount)</code> that locks both account rows in a fixed order with <code>SELECT … FOR UPDATE</code> before changing them. Use a DB-API style connection.',
      hint: 'Sort the two ids, lock them in that order, then do both UPDATEs and commit.',
      solution: [
        'def transfer(conn, src, dst, amount):',
        '    first, second = sorted([src, dst])',
        '    with conn:                        # commit or roll back',
        '        cur = conn.cursor()',
        '        for acc in (first, second):   # same order for everyone',
        '            cur.execute("SELECT balance FROM accounts"',
        '                        " WHERE id = %s FOR UPDATE", (acc,))',
        '        cur.execute("UPDATE accounts SET balance = balance - %s"',
        '                    " WHERE id = %s", (amount, src))',
        '        cur.execute("UPDATE accounts SET balance = balance + %s"',
        '                    " WHERE id = %s", (amount, dst))'
      ].join('\n'),
      lang: 'python'
    }
  },
  'lsm-tree': {
    quiz: [
      { q: 'Where does a new write go first in an LSM tree?', o: ['Straight into the oldest SSTable', 'Into the log and the in-memory memtable', 'Into a B-tree page on disk', 'Into a bloom filter only'], a: 1,
        why: 'The memtable collects writes in sorted order; the log protects them until the memtable is flushed.' },
      { q: 'SSTable 2 (newer) has k3 = e and SSTable 1 (older) has k3 = a. What does GET k3 return?', o: ['a', 'Both values', 'e', 'An error'], a: 2,
        why: 'Reads search from newest to oldest and stop at the first match.' },
      { q: 'A bloom filter for a file answers “no” for key k5. What does that mean?', o: ['k5 is definitely not in that file', 'k5 might be in that file', 'k5 was deleted', 'The file is corrupted'], a: 0,
        why: 'A bloom filter can give false “maybe” answers but never a false “no”, so the file can be skipped safely.' },
      { q: 'What does compaction do?', o: ['Compresses the memtable in RAM', 'Deletes the write-ahead log', 'Sorts the bloom filters', 'Merges SSTables, keeping the newest values and dropping overwritten keys and tombstones'], a: 3,
        why: 'Compaction keeps the number of files small so reads stay fast, at the cost of rewriting data (write amplification).' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a tiny bloom filter to each SSTable in the lesson code: a set of <code>h(key) % 16</code> values, where <code>h</code> adds up the character codes. In <code>get</code>, skip a file when the key’s bit is not set. Count how many files are skipped for <code>get("k5")</code>.',
      hint: 'Store each SSTable as a pair (bits, data). A missing bit means “definitely not here”.',
      solution: [
        'def h(k):',
        '    return sum(map(ord, k)) % 16      # tiny, stable hash',
        'def make_sst(items):',
        '    data = dict(sorted(items))',
        '    bits = {h(k) for k in data}',
        '    return bits, data',
        'ssts = [make_sst([("k1", None), ("k3", "e"), ("k4", "g"), ("k9", "f")]),',
        '        make_sst([("k1", "b"), ("k3", "a"), ("k5", "d"), ("k7", "c")])]',
        'def get(k):',
        '    skipped = 0',
        '    for bits, data in ssts:           # newest first',
        '        if h(k) not in bits:',
        '            skipped += 1; continue    # definitely not here',
        '        if k in data:',
        '            return data[k], skipped',
        '    return None, skipped',
        'print(get("k5"))   # (\'d\', 1): the newer file was skipped'
      ].join('\n'),
      lang: 'python'
    }
  },
  'replication': {
    quiz: [
      { q: 'What does a synchronous replica guarantee?', o: ['Reads are always faster', 'A confirmed commit is already on the replica, so failing over to it loses nothing', 'The replica can accept writes too', 'Commits are faster than without replicas'], a: 1,
        why: 'The commit waits for the replica’s confirmation, which costs a network round trip on every commit.' },
      { q: 'The primary is at LSN 1000 and an async replica at 960. The primary dies and you must promote that replica. What is lost?', o: ['Nothing', 'Everything after LSN 1000', 'The 40 records it had not received yet', 'The whole database'], a: 2,
        why: 'An async failover loses whatever the replica had not replayed: the lag.' },
      { q: 'A user saves their profile and the next page shows old data. The page reads from a lagging replica. What is a good fix?', o: ['Read that user’s data from the primary for a short time after a write', 'Turn off replication', 'Increase the replica’s disk size', 'Use SERIALIZABLE'], a: 0,
        why: 'This is the read-your-writes problem. Route recent writers to the primary, or wait for the replica to reach their LSN.' },
      { q: 'Why must an old primary be fenced after a failover?', o: ['To save electricity', 'To make it faster', 'Because it holds the only backup', 'So two servers never accept writes at the same time (split brain)'], a: 3,
        why: 'Two primaries create conflicting histories that are very hard to merge.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Replicas report LSNs <code>{"r1": 1000, "r2": 960, "r3": 995}</code> and the dead primary was at 1000. Write code that picks the failover target and reports how many records each choice would lose.',
      hint: 'Loss = primary LSN − replica LSN. Pick the smallest loss.',
      solution: [
        'primary = 1000',
        'lsn = {"r1": 1000, "r2": 960, "r3": 995}',
        'loss = {r: primary - l for r, l in lsn.items()}',
        'best = min(loss, key=loss.get)',
        'print(loss)          # {\'r1\': 0, \'r2\': 40, \'r3\': 5}',
        'print("promote", best)   # promote r1'
      ].join('\n'),
      lang: 'python'
    }
  }
});
