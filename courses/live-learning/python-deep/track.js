/* Python Deep Dive track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All companies and figures are fictional examples. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Iteration',
      rows: [
        ['Iterable vs iterator', 'An iterable makes iterators (__iter__); an iterator walks once (__next__)'],
        ['for loop', 'iter() once, then next() until StopIteration'],
        ['Generator function', 'Contains yield; calling it returns a paused generator, nothing runs yet'],
        ['Generator expression', '<code>(x * 2 for x in data)</code>: lazy, one value at a time'],
        ['itertools', 'islice, chain, groupby, batched (3.12+): lazy building blocks']
      ]
    },
    {
      h: 'Typing',
      rows: [
        ['Hints', '<code>def f(price: int) -&gt; int</code>; not enforced at runtime'],
        ['Optional', '<code>int | None</code> (3.10+); narrow with <code>if x is not None</code>'],
        ['Checkers', 'mypy, pyright: run in the editor and in CI'],
        ['Protocol', 'Structural type: anything with the right methods fits, no inheritance'],
        ['Generics', '<code>def first[T](xs: list[T]) -&gt; T</code> (3.12+) or <code>T = TypeVar("T")</code>'],
        ['Avoid Any', 'Any switches checking off; prefer object, a TypeVar or a precise type']
      ]
    },
    {
      h: 'Data and patterns',
      rows: [
        ['@dataclass', 'Generates __init__, __repr__, __eq__ from annotated fields'],
        ['frozen=True', 'Immutable and hashable; change with dataclasses.replace()'],
        ['default_factory', '<code>field(default_factory=list)</code>: a new list per object'],
        ['Decorator', '<code>@d</code> above def means <code>f = d(f)</code>; use functools.wraps'],
        ['Context manager', '<code>with</code> runs set-up and guaranteed clean-up; @contextmanager + try/finally']
      ]
    },
    {
      h: 'Packaging',
      rows: [
        ['pyproject.toml', '[build-system] backend, [project] metadata and dependencies, [project.scripts] commands'],
        ['venv', '<code>python -m venv .venv</code>: packages per project'],
        ['Editable install', '<code>pip install -e .</code> for development'],
        ['Build', '<code>python -m build</code> → wheel (.whl) + sdist (.tar.gz)'],
        ['Versions', 'Libraries: ranges. Applications: ranges + a lock file. SemVer: major.minor.patch']
      ]
    },
    {
      h: 'Async and performance',
      rows: [
        ['await', 'Pauses the task and lets the event loop run others'],
        ['gather / TaskGroup', 'Run awaitables concurrently; total ≈ the slowest one'],
        ['Blocking code', 'CPU work or blocking calls freeze the loop: use run_in_executor or to_thread'],
        ['Semaphore(n)', 'At most n tasks in a block: respect partner rate limits'],
        ['Profile first', 'cProfile + pstats sorted by cumulative time; timeit for small choices'],
        ['Membership', '<code>x in set</code> or dict is about constant time; <code>x in list</code> scans']
      ]
    },
    {
      h: 'At work',
      rows: [
        ['Quadratic smell', '2× data → 4× time: look for list membership or repeated work inside loops'],
        ['Deadline alerts', 'Alert when a batch is at 80% of its window, not after it fails'],
        ['429 handling', 'Exponential backoff + jitter, obey Retry-After, cap the retries'],
        ['Gradual typing', 'Strict for new modules, boundaries first, CI ratchet on the error count'],
        ['Incident reports', 'Timeline, root cause, prevention measures (再発防止策 in Japan)']
      ]
    }
  ],
  project: {
    title: 'A Typed, Async Stock-Sync Tool',
    intro: 'Build a small command-line tool that reads SKUs from a CSV, fetches stock levels from a (fake) partner API within its rate limit, and prints a report. Along the way you use generators, dataclasses, type hints, a retry decorator, asyncio and packaging, all with the standard library.',
    steps: [
      '<b>Model the data.</b> Write a frozen dataclass <code>Stock(sku: str, qty: int, warehouse: str)</code>.',
      '<b>Read lazily.</b> Write a generator <code>read_skus(path)</code> that yields SKUs from a CSV, skipping blank lines and the header.',
      '<b>Fake the partner.</b> Write <code>async def fetch(sku) -&gt; Stock</code> that sleeps 0.2 s and sometimes raises <code>ConnectionError</code> (use a seeded random.Random).',
      '<b>Retry.</b> Write an async <code>@retry(times=3)</code> decorator with exponential backoff (0.1, 0.2, 0.4 s) and functools.wraps.',
      '<b>Respect the limit.</b> Run all fetches with <code>asyncio.gather</code>, but never more than 5 at once (asyncio.Semaphore).',
      '<b>Report.</b> Print the number of SKUs, failures, total quantity, and the 3 lowest-stock SKUs.',
      '<b>Check types.</b> Add hints everywhere and run mypy (or pyright) with no errors.',
      '<b>Package it.</b> Add a pyproject.toml with a <code>stocksync</code> command in [project.scripts] and install it with <code>pip install -e .</code>.'
    ],
    starter: [
      '# stocksync.py: starter (standard library only)',
      'import asyncio, csv, random',
      'from dataclasses import dataclass',
      'from typing import Iterator',
      '',
      'RNG = random.Random(42)',
      'LIMIT = 5',
      '',
      '@dataclass(frozen=True)',
      'class Stock:',
      '    sku: str',
      '    qty: int',
      '    warehouse: str = "chiba-1"',
      '',
      'def read_skus(path: str) -> Iterator[str]:',
      '    with open(path, newline="") as f:',
      '        for row in csv.DictReader(f):',
      '            if row.get("sku"):',
      '                yield row["sku"].strip()',
      '',
      'async def fetch(sku: str) -> Stock:',
      '    await asyncio.sleep(0.2)',
      '    if RNG.random() < 0.2:',
      '        raise ConnectionError(sku)',
      '    return Stock(sku, RNG.randrange(0, 50))',
      '',
      'async def main(path: str) -> None:',
      '    skus = list(read_skus(path))',
      '    # TODO: retry, Semaphore(LIMIT), gather, report',
      '    print(len(skus), "SKUs")',
      '',
      'if __name__ == "__main__":',
      '    asyncio.run(main("skus.csv"))'
    ].join('\n'),
    done: [
      'Running the tool on a 100-SKU CSV takes about 4 seconds, not 20 (5 at a time × 0.2 s, plus retries).',
      'No more than 5 fetches are ever in flight (log a counter to prove it).',
      'A SKU that fails 3 times is listed as a failure, and the run still finishes.',
      'mypy reports no errors, and <code>stocksync</code> works as a command after <code>pip install -e .</code>.'
    ],
    stretch: [
      'Replace gather with asyncio.TaskGroup and add asyncio.timeout() for the whole run.',
      'Profile the report step with cProfile on 100,000 fake SKUs and remove any quadratic code.',
      'Write a Notifier Protocol and send a summary through a fake email or chat notifier.'
    ]
  }
};
