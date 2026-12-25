/* Spark & Big Data track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'shuffle-stages': {
    quiz: [
      { q: 'Which of these causes a shuffle?', o: ['filter(status = paid)', 'select(store, amount)', 'groupBy(store).sum(amount)', 'withColumn(tax, amount * 0.1)'], a: 2,
        why: 'groupBy is wide: rows with the same store must meet in one partition. filter, select and withColumn work on each partition alone.' },
      { q: 'A job reads, filters, groups by store and writes. How many stages does it have?', o: ['1', '2', '3', '4'], a: 1,
        why: 'Read, filter and select pipeline into stage 1. The groupBy shuffle starts stage 2, which aggregates and writes.' },
      { q: '4 map tasks shuffle into 3 reduce partitions. How many bucket fetches happen?', o: ['12', '7', '3', '4'], a: 0,
        why: 'Each of the 3 reduce tasks fetches its bucket from each of the 4 map tasks: 4 × 3 = 12.' },
      { q: 'A shuffle moves 30 GB with the default spark.sql.shuffle.partitions. About how big is each partition?', o: ['About 15 MB', 'About 30 GB', 'About 1.5 GB', 'About 150 MB'], a: 3,
        why: 'The default is 200 partitions: 30 × 1,024 MB ÷ 200 ≈ 154 MB each, a healthy task size.' }
    ],
    tryit: {
      task: '<b>Pick the shuffle partitions.</b> Write <code>parts(shuffle_gb, target_mb=150)</code> that returns how many shuffle partitions give tasks of about the target size (at least 1). Test it on 30 GB, 1 GB and 2,000 GB.',
      hint: 'Convert GB to MB (× 1,024), divide by the target, round up with <code>math.ceil</code>, and never return less than 1.',
      solution: [
        'import math',
        'def parts(shuffle_gb, target_mb=150):',
        '    return max(1, math.ceil(shuffle_gb * 1024 / target_mb))',
        '',
        'print(parts(30))     # 205: close to the default 200',
        'print(parts(1))      # 7: far fewer than 200',
        'print(parts(2000))   # 13654: far more than 200'
      ].join('\n'),
      lang: 'python'
    }
  },

  'join-strategies': {
    quiz: [
      { q: 'Orders is 400 GB and stores is 2 MB. Which join does Spark pick by default?', o: ['Sort-merge join, shuffling both sides', 'Broadcast hash join: stores is copied to every executor', 'A cartesian product', 'It refuses: the sizes differ too much'], a: 1,
        why: '2 MB is under autoBroadcastJoinThreshold (10 MB by default), so Spark broadcasts stores and the 400 GB never moves.' },
      { q: 'With 4 executors, how much data does broadcasting the 2 MB table send?', o: ['2 MB', '400 GB', '8 MB', '402 MB'], a: 2,
        why: 'One full copy per executor: 4 × 2 MB = 8 MB. Compare 460 GB for shuffling orders and customers.' },
      { q: 'Why is broadcast(customers) on a 60 GB table a bad idea?', o: ['Broadcast only works for strings', 'Spark ignores hints on big tables', 'It makes the join return fewer rows', 'The driver and every executor would need the whole 60 GB in memory'], a: 3,
        why: 'A broadcast is collected by the driver and copied whole into each executor. 60 GB does not fit, so the job runs out of memory.' },
      { q: 'A planned sort-merge join turns out to have a 9 MB side after a filter. What can switch it to a broadcast join at run time?', o: ['Adaptive query execution (AQE)', 'cache()', 'Increasing spark.sql.shuffle.partitions', 'Writing the table as CSV'], a: 0,
        why: 'AQE re-plans using real sizes measured after earlier stages and can convert the join to a broadcast hash join.' }
    ],
    tryit: {
      task: '<b>Choose the strategy.</b> Write <code>plan(left_mb, right_mb, executors, threshold_mb=10)</code> that returns the join type and the MB sent over the network: broadcast the smaller side if it is under the threshold, otherwise shuffle both sides.',
      hint: 'Broadcast cost = smaller side × executors. Shuffle cost = left + right.',
      solution: [
        'def plan(left_mb, right_mb, executors, threshold_mb=10):',
        '    small = min(left_mb, right_mb)',
        '    if small < threshold_mb:',
        '        return "broadcast", small * executors',
        '    return "sort-merge", left_mb + right_mb',
        '',
        'print(plan(400 * 1024, 2, 4))          # (\'broadcast\', 8)',
        'print(plan(400 * 1024, 60 * 1024, 4))  # (\'sort-merge\', 471040)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'file-formats': {
    quiz: [
      { q: 'A query needs 3 of 20 columns from 730 GB of Parquet. About how much does Spark read?', o: ['730 GB', '109.5 GB', '36.5 GB', '3,650 GB'], a: 1,
        why: 'Column pruning reads only the needed columns: 730 × 3 ÷ 20 = 109.5 GB (assuming similar column sizes).' },
      { q: 'The table is partitioned by date and the query filters one day of 365. What is that called?', o: ['Predicate pushdown', 'Broadcasting', 'Partition pruning', 'Caching'], a: 2,
        why: 'Spark skips the folders of the other 364 days entirely. Predicate pushdown is the related trick inside files, using row-group statistics.' },
      { q: 'Which column is the best choice for partitionBy on an events table?', o: ['date', 'customer_id', 'event_id', 'amount'], a: 0,
        why: 'Date has a modest number of values and most queries filter on it. Id columns create millions of tiny folders.' },
      { q: '200 tasks each write into all 365 date folders. How many files can that create?', o: ['365', '200', '565', '73,000'], a: 3,
        why: '200 × 365 = 73,000 small files. Repartitioning by date before the write gives about one file per date.' }
    ],
    tryit: {
      task: '<b>Estimate the scan.</b> Write <code>scan_gb(total_gb, cols, used, days=1, filtered_days=1)</code> for a Parquet table partitioned by day. Print the result for 730 GB, 20 columns, 3 used, a 365-day table and 1 day; then for 7 days.',
      hint: 'Start with total × used ÷ cols, then multiply by filtered_days ÷ days.',
      solution: [
        'def scan_gb(total_gb, cols, used, days=1, filtered_days=1):',
        '    return total_gb * used / cols * filtered_days / days',
        '',
        'print(round(scan_gb(730, 20, 3, 365, 1), 2))   # 0.3',
        'print(round(scan_gb(730, 20, 3, 365, 7), 2))   # 2.1'
      ].join('\n'),
      lang: 'python'
    }
  }
});
