/* Database Internals track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Storage and memory',
      rows: [
        ['Page', 'Fixed-size unit of disk I/O: 8 KB in PostgreSQL, 16 KB by default in MySQL InnoDB'],
        ['Slotted page', 'Slots at the front point to rows stored from the back; free space in the middle'],
        ['Row id', 'Page number + slot number (ctid in PostgreSQL); indexes point to it'],
        ['Buffer pool', 'Pages cached in memory; evicts the least recently used; dirty pages are written back'],
        ['Hit ratio', 'Page requests served from memory ÷ all page requests'],
        ['Rows per page', '(page size − header) ÷ (row size + slot), rounded down']
      ]
    },
    {
      h: 'Indexes',
      rows: [
        ['B-tree', 'Sorted, balanced tree of pages; 3–4 levels for very large tables'],
        ['Page split', 'A full page splits in two; a separator key moves up; the tree grows at the root'],
        ['Composite index', 'Sorted by the first column, then the next; seeks only on a leftmost prefix'],
        ['Column order', 'Equality columns first, range column last'],
        ['Covering index', 'Holds every column the query needs (INCLUDE): index-only scan'],
        ['Cost of an index', 'Extra work on every INSERT, UPDATE of the key and DELETE, plus space']
      ]
    },
    {
      h: 'Queries and the planner',
      rows: [
        ['Seq Scan', 'Read every page in order; best when many rows match'],
        ['Index Scan', 'Walk the index, then fetch each row; best when few rows match'],
        ['Statistics', 'Row counts, distinct values, common values, histograms; refreshed by ANALYZE'],
        ['EXPLAIN ANALYZE', 'Runs the query and shows estimated vs actual rows and time per step'],
        ['Bad plan clue', 'Estimated rows far from actual rows: check statistics first'],
        ['PostgreSQL default costs', 'seq_page_cost 1.0 · random_page_cost 4.0 · cpu_tuple_cost 0.01']
      ]
    },
    {
      h: 'Transactions and concurrency',
      rows: [
        ['WAL / redo log', 'Log the change before the page reaches disk; replay it after a crash'],
        ['Commit', 'Durable when the commit record is fsynced to the log'],
        ['MVCC', 'Updates create new versions; readers see the versions their snapshot allows'],
        ['VACUUM', 'Removes dead versions that no open snapshot can see (PostgreSQL)'],
        ['Lost update', 'Two read-modify-writes overwrite each other: use qty = qty − 1 or FOR UPDATE'],
        ['Write skew', 'Two transactions break a rule across rows: SERIALIZABLE + retry on 40001'],
        ['Deadlock', 'Cycle of waiting transactions; one is aborted (40P01): lock in a fixed order and retry']
      ]
    },
    {
      h: 'Engines, replication and operations',
      rows: [
        ['LSM tree', 'Memtable → sorted immutable SSTables → compaction; fast writes'],
        ['Bloom filter', 'Says “maybe” or “definitely not” for a key, so files can be skipped'],
        ['Sync replica', 'Commit waits for it: no data loss on failover, slower commits'],
        ['Async replica', 'Commit does not wait: fast, but failover loses the lag'],
        ['RPO / RTO', 'Data you may lose / time you may be down; prove them with drills'],
        ['Incident habits', 'Measure, find the top query, read the plan, fix safely, write the 障害報告書']
      ]
    }
  ],
  project: {
    title: 'Build a Tiny Crash-Safe Key-Value Store',
    intro: 'Write a small storage engine in plain Python: every write goes to a write-ahead log first, data lives in memory in a sorted structure, and a restart rebuilds the state from the log. You will see durability, recovery and checkpoints work for real.',
    steps: [
      '<b>Log every write.</b> In <code>put</code> and <code>delete</code>, append one JSON line to <code>wal.log</code> and call <code>os.fsync</code> before changing the in-memory dict.',
      '<b>Recover on start.</b> When the store opens, read the log line by line and replay each record, so the dict matches the last committed state.',
      '<b>Add transactions.</b> Support <code>begin()</code>, <code>commit()</code> and <code>rollback()</code>: buffer changes, write them with one COMMIT record, and on recovery apply only transactions that have a COMMIT.',
      '<b>Checkpoint.</b> Write the whole dict to <code>data.json</code> (to a temp file, then rename), then start a new empty log. Recovery loads the snapshot and replays the short log.',
      '<b>Range reads.</b> Keep the keys sorted with <code>bisect</code> so <code>scan(lo, hi)</code> returns keys in order without sorting the whole dict.',
      '<b>Crash test.</b> Write a script that kills the process at random moments with <code>os._exit</code> and checks after every restart that no committed key is lost and no uncommitted key appears.'
    ],
    starter: [
      'import json, os, bisect',
      '',
      'class TinyKV:',
      '    def __init__(self, folder):',
      '        self.folder = folder',
      '        self.data, self.keys = {}, []',
      '        os.makedirs(folder, exist_ok=True)',
      '        self.log_path = os.path.join(folder, "wal.log")',
      '        self._recover()',
      '        self.log = open(self.log_path, "a", encoding="utf-8")',
      '',
      '    def _append(self, record):',
      '        self.log.write(json.dumps(record) + "\\n")',
      '        self.log.flush()',
      '        os.fsync(self.log.fileno())      # durable before we answer',
      '',
      '    def _apply(self, op, key, value=None):',
      '        if op == "put":',
      '            if key not in self.data:',
      '                bisect.insort(self.keys, key)',
      '            self.data[key] = value',
      '        elif op == "del" and key in self.data:',
      '            del self.data[key]',
      '            self.keys.remove(key)',
      '',
      '    def put(self, key, value):',
      '        self._append({"op": "put", "key": key, "value": value})',
      '        self._apply("put", key, value)',
      '',
      '    def get(self, key):',
      '        return self.data.get(key)',
      '',
      '    def _recover(self):',
      '        if not os.path.exists(self.log_path):',
      '            return',
      '        with open(self.log_path, encoding="utf-8") as f:',
      '            for line in f:',
      '                r = json.loads(line)',
      '                self._apply(r["op"], r["key"], r.get("value"))',
      '',
      'kv = TinyKV("tinykv_data")',
      'kv.put("order:72", {"total": 2300})',
      'print(kv.get("order:72"))   # still there after a restart'
    ].join('\n'),
    done: [
      'Restarting the program keeps every value written before the restart',
      'A transaction without a COMMIT record is ignored after a crash',
      'After a checkpoint the log is short and recovery still gives the same data',
      'scan(lo, hi) returns keys in sorted order',
      'The crash test runs 100 random kills without losing a committed key'
    ],
    stretch: [
      'Turn the in-memory dict into an LSM tree: flush the memtable to sorted files and merge them in a background compaction.',
      'Add a simple bloom filter per file and count how many file reads it saves.',
      'Ship the log to a second process that replays it as a read-only replica, and measure its lag.'
    ]
  }
};
