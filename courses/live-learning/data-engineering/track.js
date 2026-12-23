/* Data Engineering track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Pipelines, ETL & ELT',
      rows: [
        ['Pipeline', 'Extract from a source → transform → load to a target, on a schedule, the same way every run'],
        ['Batch vs streaming', 'Batch processes a chunk (an hour, a day); streaming handles events as they arrive'],
        ['ETL', 'Transform before the warehouse; only the result is loaded'],
        ['ELT', 'Load raw first, transform inside the warehouse (usually SQL), so you can re-transform later'],
        ['Layers', 'raw (as delivered, never edited) → staging (typed, deduped) → marts (facts and dimensions)']
      ]
    },
    {
      h: 'Files & partitions',
      rows: [
        ['CSV / JSON Lines', 'Row formats: easy to write and read, no or weak types, read every column'],
        ['Parquet / ORC', 'Columnar, typed, compressed: a query reads only the columns and row groups it needs'],
        ['Partitions', 'Folders such as <code>day=2026-05-03/</code>; filters skip folders that cannot match'],
        ['Partition key', 'Pick what most queries filter on (often the date); avoid thousands of tiny files']
      ]
    },
    {
      h: 'Orchestration & reliability',
      rows: [
        ['DAG', 'Tasks as nodes, dependencies as edges, no loops; run in topological order'],
        ['Retries', 'Re-run a failed task a few times with a growing delay for flaky sources'],
        ['Logical date', 'Each run owns one period (e.g. one day), so reruns and backfills target that period'],
        ['High-water mark', 'Batch: the highest <code>updated_at</code> or id already loaded; read only rows above it'],
        ['Idempotent load', 'Running twice = running once: upsert/MERGE by key, or overwrite the whole partition']
      ]
    },
    {
      h: 'Dimensional modelling',
      rows: [
        ['Grain', 'What one fact row means (one order line, one day per store) — decide it first'],
        ['Fact / dimension', 'Facts: keys + numeric measures, long and thin. Dimensions: descriptions, short and wide'],
        ['Surrogate key', 'Warehouse-made integer key for a dimension row'],
        ['SCD type 1 / 2', 'Type 1 overwrites (no history); type 2 adds a row with valid-from / valid-to'],
        ['Unknown member', 'Key −1 for facts whose dimension row is missing; repoint it when the row arrives']
      ]
    },
    {
      h: 'Streaming',
      rows: [
        ['Event time', 'When it happened (not when it arrived); window by this'],
        ['Tumbling / sliding', 'Fixed non-overlapping slots (<code>t // size * size</code>) vs overlapping windows every <i>slide</i> seconds'],
        ['Watermark (stream)', 'max event time − allowed lateness; a window closes when the watermark passes its end'],
        ['Late events', 'Drop and count, route to a side output, or upsert a correction'],
        ['Duplicates', 'At-least-once delivery repeats events: dedupe by a source-made event id, with a TTL on the state'],
        ['Provisional / final', 'Fast stream numbers are provisional; a nightly rebuild from raw makes a day final']
      ]
    },
    {
      h: 'Contracts & quality gates',
      rows: [
        ['Data contract', 'Producer-owned, versioned promise: columns, types, required, allowed values, freshness, volume'],
        ['Row check → quarantine', 'Write good rows, keep bad ones aside for the producer, report them'],
        ['Batch check → stop', 'Too many bad rows, too few rows, or stale data: stop the load (late beats wrong)'],
        ['Breaking change', 'Removed, renamed or retyped column, or newly required; adding an optional column is safe'],
        ['Reconcile', 'Row counts and totals match between layers and with a trusted source before publishing']
      ]
    },
    {
      h: 'Change data capture',
      rows: [
        ['CDC', 'Read inserts, updates and deletes from the database log (WAL / binlog) in order'],
        ['LSN / offset', 'Position in the log; apply changes per key in this order'],
        ['Apply', 'I/U → upsert by key, D → delete; replaying a change is harmless'],
        ['Checkpoint', 'Save the last applied position after the write; restart skips everything at or below it'],
        ['Polling gap', '<code>updated_at &gt; :last_run</code> never sees hard deletes']
      ]
    },
    {
      h: 'Backfills & real-world habits',
      rows: [
        ['Backfill', 'Re-run past periods after a fix: one partition per run, oldest first, in small batches'],
        ['Write–audit–publish', 'Build into a hidden place, check counts and totals, then swap in one atomic step'],
        ['Pure builds', 'A day’s build reads only that day’s inputs and no “now”, so reruns give the same result'],
        ['Never append to fix', 'Re-running an insert job for an old day double counts it'],
        ['Tell people', 'Which days changed, by how much and why; rebuild downstream tables too']
      ]
    }
  ],
  project: {
    title: 'Build a tiny idempotent daily pipeline with a quality check and a backfill',
    intro: 'Put the track into practice with only the Python standard library. The starter makes fake order files for a few days, then runs a daily pipeline that extracts one day, checks it against a small contract, transforms it, and <b>overwrites</b> that day’s partition in a local <code>warehouse/</code> folder. You will make it safe to rerun, add a stop rule, and backfill a range of days after a “bug fix”.',
    steps: [
      '<b>Run the starter.</b> It writes <code>raw/day=…/orders.csv</code> for three days (with one duplicate and one bad row) and loads each day into <code>warehouse/day=…/sales.csv</code>.',
      '<b>Dedupe in staging.</b> Fill in <code>transform()</code>: keep one row per <code>order_id</code> and turn <code>amount</code> into an int.',
      '<b>Add the contract check.</b> In <code>check()</code>, flag rows with a missing order id, a non-numeric amount or a currency other than JPY/USD. Quarantine them to <code>quarantine/</code>; if more than 20% of a day is bad, raise and write nothing.',
      '<b>Make the load atomic.</b> <code>load()</code> writes to a temporary file and then swaps it in with <code>os.replace</code>, so a crash never leaves half a day.',
      '<b>Prove idempotency.</b> Run the same day twice and assert that the warehouse file and the day total are identical.',
      '<b>Reconcile.</b> After each load, assert that the number of loaded rows plus quarantined rows equals the number of distinct orders in raw.',
      '<b>Backfill.</b> Change the business rule (for example, subtract a 10% discount for coupon orders), then call <code>backfill(start, end)</code> to rebuild those days oldest first. Print the before/after total per day.',
      '<b>Write a short run log.</b> For each day print rows in, rows loaded, rows quarantined and the total, so a teammate can see what happened.'
    ],
    starter: [
      'import csv, os, random',
      '',
      'DAYS = ["2026-05-01", "2026-05-02",',
      '        "2026-05-03"]',
      'COLS = ["order_id", "amount", "currency"]',
      '',
      'def make_raw(day, n=20):',
      '    random.seed(day)   # same data each run',
      '    rows = [[f"{day[-2:]}-{i}",',
      '             random.randint(5, 50) * 100,',
      '             random.choice(["JPY", "USD"])]',
      '            for i in range(n)]',
      '    rows.append(rows[0])          # a retry',
      '    rows.append(["x", "oops", "EUR"])  # bad',
      '    path = f"raw/day={day}/orders.csv"',
      '    os.makedirs(os.path.dirname(path),',
      '                exist_ok=True)',
      '    with open(path, "w", newline="") as f:',
      '        w = csv.writer(f)',
      '        w.writerow(COLS)',
      '        w.writerows(rows)',
      '',
      'def extract(day):',
      '    path = f"raw/day={day}/orders.csv"',
      '    with open(path, newline="") as f:',
      '        return list(csv.DictReader(f))',
      '',
      'def check(rows):',
      '    # TODO: split into (good, bad) by the',
      '    # contract; raise if bad share > 0.2',
      '    return rows, []',
      '',
      'def transform(rows):',
      '    # TODO: one row per order_id, int amount',
      '    return rows',
      '',
      'def load(day, rows):',
      '    out = f"warehouse/day={day}"',
      '    os.makedirs(out, exist_ok=True)',
      '    tmp = out + "/sales.tmp"',
      '    with open(tmp, "w", newline="") as f:',
      '        w = csv.DictWriter(f, COLS)',
      '        w.writeheader()',
      '        w.writerows(rows)',
      '    os.replace(tmp, out + "/sales.csv")',
      '',
      'def run(day):',
      '    good, bad = check(extract(day))',
      '    rows = transform(good)',
      '    load(day, rows)            # overwrite',
      '    print(day, len(rows), "rows,",',
      '          len(bad), "quarantined")',
      '',
      'def backfill(days):',
      '    for day in sorted(days):  # oldest first',
      '        run(day)',
      '',
      'for d in DAYS:',
      '    make_raw(d)',
      'backfill(DAYS)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Freshness and volume checks:</b> stop the load if a day has fewer than half the rows of the average of the previous days, and print a warning if the newest order is older than you expect.',
      '<b>Late events:</b> add an <code>event_time</code> column, put a few rows in the wrong day’s file, and route them to the right partition with an upsert instead of dropping them.',
      '<b>CDC-style updates:</b> add a <code>changes.csv</code> with insert/update/delete rows and an increasing <code>lsn</code>; apply them to a customers table with a saved checkpoint, and show that a restart does not apply anything twice.',
      '<b>Columnar output:</b> if you have pandas and pyarrow, write each partition as Parquet and compare file sizes with the CSV version.'
    ]
  }
};
