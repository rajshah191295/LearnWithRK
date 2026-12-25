/* Distributed Systems track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples; latencies are example values. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Failure basics',
      rows: [
        ['Partial failure', 'Some parts fail while others run; design for it instead of all-or-nothing'],
        ['Timeout', 'Means "unknown", not "failed": the operation may have happened'],
        ['N+1', 'Run one more machine than the peak needs, so one can fail'],
        ['Independent failures', 'Copies only multiply uptime if they do not share rack, power or zone'],
        ['Idempotency key', 'Same key on every retry; the server replays the first result'],
        ['Backoff + jitter', 'Wait 100 ms × 2ⁿ up to a cap, with a random part; always a retry limit']
      ]
    },
    {
      h: 'Time and order',
      rows: [
        ['Clock skew', 'Clocks on different machines disagree; NTP keeps them close, not equal'],
        ['Last write wins', 'Keeps the highest timestamp; can silently drop newer writes'],
        ['Lamport clock', '+1 per event; on receive <code>max(local, msg) + 1</code>; cause → smaller number'],
        ['Vector clock', 'One counter per node; can detect concurrent events'],
        ['Monotonic clock', 'Use it to measure durations; the wall clock can jump']
      ]
    },
    {
      h: 'Messaging',
      rows: [
        ['At-least-once', 'Never lost, sometimes repeated: make consumers idempotent'],
        ['Ack after work', 'Receive hides the message; ack deletes it once the work is done'],
        ['Visibility timeout', 'Longer than the work takes, or a second worker starts it too'],
        ['Dead-letter queue', 'Where a message goes after too many failures; alert on it'],
        ['Backlog maths', 'growth = in − out; drain time = backlog ÷ (out − in)'],
        ['Outbox', 'Save data and event in one local transaction; a relay publishes later']
      ]
    },
    {
      h: 'Replication and partitioning',
      rows: [
        ['Leader–follower', 'One writer ships its log; followers apply it in order and serve reads'],
        ['Async / semi-sync / sync', 'Confirm after 0, 1 or all follower acks: speed vs data loss on failover'],
        ['Read your writes', 'Send a user\'s reads to a copy that has their last write'],
        ['hash mod N', 'Simple, but changing N moves most keys'],
        ['Consistent hashing', 'Nodes and keys on a ring; adding a node moves one arc; use virtual nodes'],
        ['Hot key', 'One key overloads one shard: cache it or split it']
      ]
    },
    {
      h: 'Consistency and consensus',
      rows: [
        ['Quorum', 'Write W of N, read R of N; <code>W + R &gt; N</code> gives overlap'],
        ['Read repair', 'Fix stale copies found during reads'],
        ['CAP', 'During a partition: refuse (CP) or accept and merge later (AP)'],
        ['PACELC', 'Else, without a partition: latency vs consistency'],
        ['CRDT', 'Merge operations, not totals; copies always converge'],
        ['Raft', 'One leader per term; commit when a majority stores the entry; odd cluster sizes']
      ]
    },
    {
      h: 'Running it for real',
      rows: [
        ['Saga', 'Local steps with compensations in reverse order; PENDING is visible'],
        ['Retry amplification', '(1 + retries) per layer, multiplied across layers; retry in one place'],
        ['Retry budget', 'Retries add at most ~10% load; plus circuit breakers and load shedding'],
        ['RPO / RTO', 'Data you may lose / time you may be down; agree them with the business first'],
        ['DR drills', 'Measure the real RTO regularly; size the standby for the full peak'],
        ['Postmortem', 'Blameless: timeline, impact, causes, dated actions with owners']
      ]
    }
  ],
  project: {
    title: 'Build a tiny replicated key-value store simulator',
    intro: 'Write a single-file Python simulation of three replicas that store versioned values, with quorum reads and writes, read repair, lost messages and idempotent client retries. You will see the lessons\' trade-offs happen in your own terminal, with no servers needed.',
    steps: [
      '<b>Run the starter.</b> It has three replicas, a lossy <code>send()</code> with a fixed random seed, and a client that writes with W = 2.',
      '<b>Add versions.</b> Each write carries a version number; a replica keeps a value only if the version is higher than the one it has.',
      '<b>Add quorum reads.</b> Ask R replicas, return the highest version, and print when a read sees mixed versions.',
      '<b>Add read repair.</b> After a read, send the newest value to the replicas that answered with an older one.',
      '<b>Make retries safe.</b> Give each client write a request id; replicas remember ids and ignore repeats. Retry lost writes with backoff and jitter (simulated time is fine).',
      '<b>Simulate a partition.</b> Mark one replica unreachable; check that W = 2, R = 2 still works, and that W = 3 fails.',
      '<b>Report.</b> Run 1,000 random operations for (W, R) = (1, 1), (2, 2) and (3, 1), and print how many reads returned a stale value.'
    ],
    starter: [
      '# Tiny replicated KV store · standard library only',
      'import random',
      '',
      'random.seed(7)',
      'LOSS = 0.2                    # 20% of messages are lost',
      '',
      'class Replica:',
      '    def __init__(self, name):',
      '        self.name = name',
      '        self.data = {}         # key -> (version, value)',
      '',
      '    def put(self, key, version, value):',
      '        self.data[key] = (version, value)   # TODO: keep only newer versions',
      '        return True',
      '',
      '    def get(self, key):',
      '        return self.data.get(key, (0, None))',
      '',
      'def send(fn, *args):',
      '    """Deliver a call, or lose it (returns None)."""',
      '    if random.random() < LOSS:',
      '        return None',
      '    return fn(*args)',
      '',
      'REPLICAS = [Replica("r1"), Replica("r2"), Replica("r3")]',
      '',
      'def write(key, version, value, w=2):',
      '    acks = sum(1 for r in REPLICAS if send(r.put, key, version, value))',
      '    return acks >= w',
      '',
      'for v in range(1, 6):',
      '    print("write", v, "ok" if write("x", v, f"value-{v}") else "FAILED")',
      'print([r.get("x") for r in REPLICAS])'
    ].join('\n'),
    done: [
      'Writes and reads use W and R, and a read always returns the highest version it saw',
      'Read repair brings stale replicas up to date, and you print when it happens',
      'Repeated request ids do not apply a write twice',
      'With one replica unreachable, W = 2 and R = 2 still succeed and W = 3 fails',
      'The report shows stale reads for (1, 1) and none for (2, 2) when no write is in progress'
    ],
    stretch: [
      'Replace version numbers with vector clocks and detect concurrent writes',
      'Add a PN-counter value type that merges correctly after a partition',
      'Elect a leader with a simplified Raft vote (terms and majority only) and send all writes through it'
    ]
  }
};
