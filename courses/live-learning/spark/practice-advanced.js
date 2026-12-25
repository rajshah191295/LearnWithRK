/* Spark & Big Data track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'data-skew': {
    quiz: [
      { q: 'Seven tasks take about 18 s and one takes 256 s. How long does the stage take?', o: ['About 18 s', 'About 256 s', 'About 46 s (the average)', 'About 382 s (the sum)'], a: 1,
        why: 'Tasks run in parallel and the stage ends when the last one ends, so the slowest task decides: about 256 s.' },
      { q: 'You double the executors for the skewed stage. What happens?', o: ['The stage takes half the time', 'The hot task is split automatically', 'Almost nothing: the hot key still goes to one task', 'The shuffle is skipped'], a: 2,
        why: 'Hash partitioning sends every row of one key to the same task. More cores only make the fast tasks idle sooner.' },
      { q: 'GUEST orders (2,400 MB) are salted into 8 sub-keys. How much GUEST data does each task get?', o: ['300 MB', '2,400 MB', '8 MB', '150 MB'], a: 0,
        why: '2,400 ÷ 8 = 300 MB per task. In the lesson the slowest task drops from 256 s to 49 s.' },
      { q: 'What does salting cost?', o: ['Nothing at all', 'It turns off AQE', 'The join returns wrong results', 'The other side must be copied once per salt value'], a: 3,
        why: 'Each customer row must exist for every salt value (8 copies here) so the salted keys still match. Salt only as much as needed.' }
    ],
    tryit: {
      task: '<b>Spot the straggler.</b> Given task times in seconds, write <code>skew_report(times)</code> that prints the max, the median and whether the stage is skewed (max more than 5 × median). Try it on <code>[18, 17, 19, 17, 18, 16, 18, 256]</code>.',
      hint: 'Use <code>statistics.median</code>. The ratio max ÷ median is the quick signal people read in the Spark UI.',
      solution: [
        'import statistics',
        'def skew_report(times):',
        '    mx, md = max(times), statistics.median(times)',
        '    print("max", mx, "median", md, "skewed" if mx > 5 * md else "ok")',
        '',
        'skew_report([18, 17, 19, 17, 18, 16, 18, 256])  # max 256 median 18.0 skewed',
        'skew_report([46, 47, 49, 47, 48, 46, 48, 48])   # max 49 median 47.5 ok'
      ].join('\n'),
      lang: 'python'
    }
  },

  'memory-spill': {
    quiz: [
      { q: 'An executor has an 8 GB heap (8,192 MB). With the defaults, how much unified memory does Spark get?', o: ['8,192 MB', '4,915 MB', '3,157 MB', 'About 4,735 MB'], a: 3,
        why: '(8,192 − 300 reserved) × 0.6 (spark.memory.fraction) = 4,735 MB, shared by execution and storage.' },
      { q: 'What is the default memory overhead for that 8 GB executor?', o: ['384 MB', 'About 819 MB', '300 MB', '0 MB'], a: 1,
        why: 'Overhead is 10% of the heap with a minimum of 384 MB: 10% of 8,192 MB ≈ 819 MB.' },
      { q: 'A stage shows large “Spill (disk)” numbers but finishes. What does that mean?', o: ['Tasks held more data than fit in memory and used local disk: slower but correct', 'Data was lost', 'The cache was full', 'The job wrote its output twice'], a: 0,
        why: 'Spilling writes sorted chunks to local disk and merges them later. Results are correct; the extra disk work costs time.' },
      { q: 'What is usually the best first fix for heavy spill?', o: ['Double the executor memory', 'Turn off the shuffle', 'More shuffle partitions so each task holds less data', 'Cache the input'], a: 2,
        why: 'The same data in more partitions means smaller tasks that fit in their share. Change the data shape before buying memory.' }
    ],
    tryit: {
      task: '<b>Will it spill?</b> Write <code>check(heap_mb, cores, shuffle_gb, partitions)</code> that prints the share per task and the data per task, and says <code>fits</code> or <code>spills</code>. Try 200 and 20 partitions for 30 GB on an 8,192 MB, 4-core executor.',
      hint: 'share = (heap − 300) × 0.6 ÷ cores. Data per task = shuffle_gb × 1,024 ÷ partitions.',
      solution: [
        'def check(heap_mb, cores, shuffle_gb, partitions):',
        '    share = (heap_mb - 300) * 0.6 / cores',
        '    per_task = shuffle_gb * 1024 / partitions',
        '    print(round(share), round(per_task), "fits" if per_task <= share else "spills")',
        '',
        'check(8192, 4, 30, 200)   # 1184 154 fits',
        'check(8192, 4, 30, 20)    # 1184 1536 spills'
      ].join('\n'),
      lang: 'python'
    }
  },

  'streaming-watermarks': {
    quiz: [
      { q: 'A click happened at 10:08 and arrived at 10:13. Which 5-minute window does it count in?', o: ['10:10–10:15', '10:05–10:10', 'None: it is late', '10:00–10:05'], a: 1,
        why: 'Windows use event time, when the click happened: 10:08 belongs to 10:05–10:10, which is still open.' },
      { q: 'The newest event time seen is 10:22 and the watermark delay is 10 minutes. What is the watermark?', o: ['10:22', '10:32', '10:12', '10:10'], a: 2,
        why: 'Watermark = newest event time − delay = 10:22 − 10 min = 10:12.' },
      { q: 'In append mode, when is the 10:05–10:10 window written out?', o: ['As soon as its first row arrives', 'Every minute, with updates', 'Only when the query stops', 'Once the watermark passes 10:10'], a: 3,
        why: 'Append mode emits each window once, when it is final, which is when the watermark passes its end.' },
      { q: 'What does the checkpoint folder store?', o: ['Source offsets and state for each batch', 'A copy of every output file', 'The Spark UI history', 'The cluster configuration'], a: 0,
        why: 'With offsets and state saved, a restarted query continues from the last committed batch instead of starting again.' }
    ],
    tryit: {
      task: '<b>Simulate a watermark.</b> Events are <code>(event_minute, arrival_minute)</code>. Write <code>run(events, delay=10)</code> that counts events per 5-minute window and skips events whose event time is below (max event time seen before them − delay). Use the lesson’s list and print the counts.',
      hint: 'Sort by arrival. Keep the max event time seen so far; check each event against it before counting, then update the max.',
      solution: [
        'EV = [(1, 1), (2, 2), (3, 4), (4, 4), (6, 6), (7, 7), (9, 10), (11, 11), (12, 12),',
        '      (8, 13), (14, 15), (16, 16), (18, 18), (19, 19), (21, 21), (22, 22), (4, 23)]',
        'def run(events, delay=10):',
        '    counts, top, dropped = {}, None, []',
        '    for ev, arr in sorted(events, key=lambda e: e[1]):',
        '        if top is not None and ev < top - delay:',
        '            dropped.append((ev, arr))',
        '            continue',
        '        w = ev // 5 * 5',
        '        counts[w] = counts.get(w, 0) + 1',
        '        top = ev if top is None else max(top, ev)',
        '    return counts, dropped',
        '',
        'print(run(EV))  # ({0: 4, 5: 4, 10: 3, 15: 3, 20: 2}, [(4, 23)])'
      ].join('\n'),
      lang: 'python'
    }
  }
});
