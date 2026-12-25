/* Spark & Big Data track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'why-distribute': {
    quiz: [
      { q: 'Kumo Retail has 2,000 GB of logs. One machine reads 0.5 GB per second. How long does reading alone take?', o: ['400 s', '1,000 s', '4,000 s', '40,000 s'], a: 2,
        why: '2,000 ÷ 0.5 = 4,000 s, about 67 minutes. Shared across 10 machines it drops to 400 s.' },
      { q: 'With the default split size of about 128 MB, how many partitions does 2,000 GB become?', o: ['16,000', '2,000', '128', '160,000'], a: 0,
        why: '2,000 GB × 1,024 MB/GB ÷ 128 MB = 16,000 partitions. One task processes one partition.' },
      { q: 'One of the 10 machines dies halfway through. What does Spark do?', o: ['Restarts the whole job from the beginning', 'Re-runs only the partitions that machine had, on other machines', 'Skips the lost data and reports a smaller total', 'Waits for the machine to come back'], a: 1,
        why: 'Spark knows how each partition is built (its lineage), so only the lost partitions are recomputed elsewhere.' },
      { q: 'Your data is 5 GB. What is usually the best choice?', o: ['A 50-machine Spark cluster, to be safe', 'Spark with more partitions', 'Split it into 5 files first', 'A single-machine tool such as pandas, Polars or DuckDB'], a: 3,
        why: '5 GB fits in one machine’s memory. A cluster adds start-up, scheduling and network costs that small data never earns back.' }
    ],
    tryit: {
      task: '<b>Size it.</b> A table is 600 GB. Each machine reads 0.4 GB/s. Print the number of 128 MB partitions, the read time on one machine, and how many machines you need to read it in <b>under 5 minutes</b>.',
      hint: 'Partitions = GB × 1,024 ÷ 128. Time on n machines = GB ÷ (speed × n). Try n = 1, 2, 3… until the time is below 300 s.',
      solution: [
        'GB, SPEED, PART_MB = 600, 0.4, 128',
        'print(GB * 1024 // PART_MB)      # 4800 partitions',
        'print(GB / SPEED)                # 1500.0 s on one machine',
        'n = 1',
        'while GB / (SPEED * n) >= 300:',
        '    n += 1',
        'print(n, GB / (SPEED * n))       # 6 machines, 250.0 s'
      ].join('\n'),
      lang: 'python'
    }
  },

  'driver-executors': {
    quiz: [
      { q: 'A cluster has 4 executors with 4 cores each. How many tasks can run at the same time?', o: ['4', '8', '16', '48'], a: 2,
        why: 'Each core runs one task at a time: 4 executors × 4 cores = 16 task slots.' },
      { q: 'A stage has 48 partitions, 16 slots, and each task takes about 20 s. How long does the stage take?', o: ['20 s', '60 s', '48 s', '960 s'], a: 1,
        why: '48 ÷ 16 = 3 waves, and each wave takes about 20 s: about 60 s.' },
      { q: 'What happens with 50 partitions on the same 16 slots?', o: ['The stage takes about 80 s: a 4th wave runs just 2 tasks', 'It is faster, because there are more tasks', 'Spark refuses to run it', 'Nothing changes: still 60 s'], a: 0,
        why: '50 ÷ 16 rounds up to 4 waves. In the last wave 2 cores work and 14 sit idle, so the stage takes about 80 s.' },
      { q: 'Which call is most likely to crash the driver on a 500 GB DataFrame?', o: ['df.write.parquet(path)', 'df.count()', 'df.collect()', 'df.filter(...)'], a: 2,
        why: '<code>collect()</code> brings every row back to the driver, which is a single machine. <code>count()</code> only returns a number; <code>write</code> stays on the executors.' }
    ],
    tryit: {
      task: '<b>Count the waves.</b> Write a function <code>stage_seconds(parts, executors, cores, task_s)</code> that returns how long a stage takes, and print it for 48, 50 and 64 partitions on 4 executors × 4 cores with 20 s tasks.',
      hint: 'Slots = executors × cores. Waves = parts ÷ slots, rounded <b>up</b> (use <code>math.ceil</code>). Time = waves × task_s.',
      solution: [
        'import math',
        '',
        'def stage_seconds(parts, executors, cores, task_s):',
        '    slots = executors * cores',
        '    return math.ceil(parts / slots) * task_s',
        '',
        'for p in (48, 50, 64):',
        '    print(p, stage_seconds(p, 4, 4, 20))',
        '# 48 60 · 50 80 · 64 80'
      ].join('\n'),
      lang: 'python'
    }
  },

  'lazy-eval': {
    quiz: [
      { q: 'Which line makes Spark actually read the files?', o: ['orders.filter(orders.status == "paid")', 'paid.select("store", "amount")', 'small.groupBy("store").sum("amount")', 'by_store.count()'], a: 3,
        why: 'filter, select and groupBy are transformations: they only extend the plan. <code>count()</code> is an action, so it starts a job.' },
      { q: 'Without caching, you call count() and then show() on the same DataFrame. Each job takes 40 s. How long in total?', o: ['40 s', '80 s', '42 s', '0 s'], a: 1,
        why: 'Spark does not keep results by default, so each action re-runs the whole plan: 40 s + 40 s.' },
      { q: 'You call df.cache() and nothing seems to happen. Why?', o: ['cache() failed silently', 'The data was too big', 'cache() is lazy: the next action computes and stores the data', 'cache() only works on SQL tables'], a: 2,
        why: 'Like transformations, <code>cache()</code> only marks the DataFrame. The next action fills the cache; later actions read it.' },
      { q: 'Why does lazy evaluation make queries faster?', o: ['Spark sees the whole plan first, so it can read fewer columns and push filters into the scan', 'It runs every line on a separate machine', 'It skips the shuffle', 'It always caches results'], a: 0,
        why: 'With the full plan in hand, the optimiser can prune columns (3 of 20 in the lesson), push filters down and combine steps before anything runs.' }
    ],
    tryit: {
      task: '<b>Imitate laziness.</b> Write a tiny <code>Plan</code> class in plain Python: <code>filter()</code> and <code>map()</code> only record steps and return a new Plan; <code>collect()</code> runs them and counts each run. Show that two <code>collect()</code> calls run the steps twice.',
      hint: 'Store the list of steps (tuples of kind and function). Each method that adds a step returns <code>Plan(self.data, self.steps + [step])</code>. Only <code>collect()</code> loops over the data.',
      solution: [
        'class Plan:',
        '    runs = 0',
        '    def __init__(self, data, steps=()):',
        '        self.data, self.steps = data, list(steps)',
        '    def filter(self, f):',
        '        return Plan(self.data, self.steps + [("f", f)])',
        '    def map(self, f):',
        '        return Plan(self.data, self.steps + [("m", f)])',
        '    def collect(self):',
        '        Plan.runs += 1',
        '        out = self.data',
        '        for kind, f in self.steps:',
        '            out = [x for x in out if f(x)] if kind == "f" else [f(x) for x in out]',
        '        return out',
        '',
        'p = Plan(range(10)).filter(lambda x: x % 2).map(lambda x: x * 10)',
        'print(Plan.runs)                    # 0: nothing ran yet',
        'print(p.collect(), p.collect()[:1])',
        'print(Plan.runs)                    # 2: every action re-runs'
      ].join('\n'),
      lang: 'python'
    }
  }
});
