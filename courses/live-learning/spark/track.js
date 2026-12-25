/* Spark & Big Data track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. Defaults are as of Spark 3.x. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Core ideas',
      rows: [
        ['Partition', 'A slice of the data; one task processes one partition'],
        ['Driver / executor', 'The driver plans and schedules; executors run tasks on their cores'],
        ['Job → stage → task', 'An action starts a job; shuffles split it into stages; one task per partition'],
        ['Transformation vs action', 'filter, select, join build the plan; count, show, write run it'],
        ['Lazy evaluation', 'Nothing runs until an action, so the optimiser sees the whole plan'],
        ['cache() / unpersist()', 'Keep a reused result in memory; free it when done']
      ]
    },
    {
      h: 'Shuffles and joins',
      rows: [
        ['Narrow transformation', 'Works per partition, no data moves: filter, select, withColumn'],
        ['Wide transformation', 'Needs a shuffle: groupBy, join, distinct, orderBy, repartition'],
        ['spark.sql.shuffle.partitions', 'Partitions after a shuffle; 200 by default; aim for about 100–200 MB each'],
        ['Broadcast hash join', 'Copy the small side to every executor; automatic under 10 MB by default'],
        ['Sort-merge join', 'Shuffle and sort both sides by key; the default for two big tables'],
        ['AQE', 'Adaptive query execution: merges small partitions, switches joins, splits skew at run time']
      ]
    },
    {
      h: 'Storage and layout',
      rows: [
        ['Parquet', 'Columnar, typed, compressed: read only the columns you need'],
        ['Partition pruning', 'partitionBy("date") lets a date filter skip whole folders'],
        ['Predicate pushdown', 'Row-group min/max statistics let the scan skip blocks'],
        ['Small files', 'Too many tiny files slow listing and planning; compact them'],
        ['Table format', 'Delta Lake, Apache Iceberg, Apache Hudi: transaction log, MERGE, time travel'],
        ['OPTIMIZE / VACUUM', 'Compact small files; delete files no version within the retention needs']
      ]
    },
    {
      h: 'Performance and memory',
      rows: [
        ['Stage time', 'Equals the slowest task; compare max and median task time'],
        ['Data skew', 'One hot key in one task; fix by special-casing, salting or AQE skew join'],
        ['Unified memory', '(heap − 300 MB) × spark.memory.fraction (0.6), shared by execution and storage'],
        ['Memory overhead', 'Outside the heap: 10% of executor memory, at least 384 MB, by default'],
        ['Spill', 'Task data written to local disk when memory runs out: correct but slow'],
        ['OOM', 'An object that cannot fit or spill kills the executor; tasks retry up to 4 times']
      ]
    },
    {
      h: 'Streaming',
      rows: [
        ['Micro-batch', 'A small batch job per trigger over newly arrived rows'],
        ['Event time', 'When the event happened; group windows by it, not by arrival time'],
        ['withWatermark(col, delay)', 'Bounds lateness; older windows are finalised and their state dropped'],
        ['Output modes', 'append (final rows), update (changed rows), complete (whole result)'],
        ['checkpointLocation', 'Offsets and state per query, so a restart resumes where it stopped']
      ]
    },
    {
      h: 'Operations and cost',
      rows: [
        ['Spark UI', 'Jobs, stages, task summary, shuffle read/write, spill: start every investigation here'],
        ['collect() / toPandas()', 'Brings all rows to the driver; only for small results'],
        ['Job cluster', 'Created for a run and terminated after; no idle hours'],
        ['Spot executors', 'Cheaper but can be reclaimed; keep the driver on-demand and leave an SLA buffer'],
        ['Incident order', 'Communicate, find the slow stage, fix the cause, add an alert, write a blameless postmortem']
      ]
    }
  ],
  project: {
    title: 'Simulate and Tune a Spark Stage',
    intro: 'Kumo Retail’s nightly join is slow and nobody knows why. Without a cluster, you will build a small <b>Python simulator</b> of how Spark splits rows into tasks, runs them in waves and suffers from skew, then use it to compare fixes and write a short tuning note.',
    steps: [
      '<b>Generate orders.</b> Make 200,000 fake orders with a customer id; give 35% of them the id <code>GUEST</code>. Use a fixed random seed.',
      '<b>Hash-partition them.</b> Send each row to <code>hash(key) % partitions</code> and count rows per partition (use <code>zlib.crc32</code> so results repeat).',
      '<b>Estimate the stage time.</b> Turn rows into seconds (for example 1 s per 1,000 rows) and schedule tasks onto a fixed number of cores in waves. The stage ends when the last core finishes.',
      '<b>Find the skew.</b> Print max and median task time and the top 3 keys by row count.',
      '<b>Try three fixes.</b> (a) Remove GUEST rows from the join, (b) salt GUEST into 8 sub-keys, (c) double the partitions. Print the new stage time for each.',
      '<b>Compare join costs.</b> For a 2 MB and a 60 GB dimension table, compute the bytes sent by a broadcast (size × executors) versus a shuffle (both sides).',
      '<b>Write a tuning note.</b> Five lines: what was slow, the evidence, the fix you choose, its trade-off and how you would confirm it in the Spark UI.'
    ],
    starter: [
      'import random, statistics, zlib',
      '',
      'random.seed(7)',
      'ROWS, PARTS, CORES = 200_000, 16, 8',
      'ROWS_PER_SEC = 1_000          # example speed per task',
      '',
      'def make_orders(n, guest_share=0.35):',
      '    return ["GUEST" if random.random() < guest_share else f"C{random.randint(1, 50_000)}"',
      '            for _ in range(n)]',
      '',
      'def partition(keys, parts):',
      '    counts = [0] * parts',
      '    for k in keys:',
      '        counts[zlib.crc32(k.encode()) % parts] += 1',
      '    return counts',
      '',
      'def stage_time(counts, cores):',
      '    # TODO: give each task to the core that frees up first; return the finish time',
      '    return max(counts) / ROWS_PER_SEC',
      '',
      'keys = make_orders(ROWS)',
      'counts = partition(keys, PARTS)',
      'secs = [c / ROWS_PER_SEC for c in counts]',
      'print("max", max(secs), "median", statistics.median(secs))',
      'print("stage", stage_time(counts, CORES))'
    ].join('\n'),
    done: [
      'The simulator prints rows per partition and the same numbers on every run (fixed seed, crc32).',
      'stage_time schedules tasks onto cores in waves and returns the finish time of the last core.',
      'The report shows max vs median task time and names GUEST as the hot key.',
      'Each of the three fixes prints a new stage time, and the note says which one you pick and why.',
      'The broadcast vs shuffle comparison prints bytes sent for both dimension tables.'
    ],
    stretch: [
      'Add a cores-per-executor setting and a memory share per task; flag tasks whose data would spill.',
      'Simulate a lost executor halfway through and re-run only its tasks.',
      'Run the same experiment in real PySpark on a laptop (local[*]) and compare the Spark UI with your simulator.'
    ]
  }
};
