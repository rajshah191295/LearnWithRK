/* Python Deep Dive track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'py-asyncio': {
    quiz: [
      { q: 'Three calls take 1.0 s, 1.5 s and 0.5 s of pure waiting. How long does <code>asyncio.gather</code> of all three take?', o: ['About 3.0 s', 'About 1.0 s', 'About 0.5 s', 'About 1.5 s'], a: 3,
        why: 'The waits overlap, so the total is roughly the slowest call: 1.5 s. Awaiting them one by one would take 3.0 s.' },
      { q: 'What happens when a coroutine runs a long CPU loop without awaiting?', o: ['The event loop is blocked and no other task runs', 'asyncio moves it to another core', 'The other tasks run in parallel anyway', 'Python raises a TimeoutError'], a: 0,
        why: 'The event loop can only switch tasks at an await. CPU work should go to a process pool (run_in_executor) instead.' },
      { q: 'Which work benefits most from asyncio?', o: ['Resizing 10,000 images', 'Calling 200 web APIs that each wait on the network', 'Training a machine-learning model', 'Computing prime numbers'], a: 1,
        why: 'asyncio overlaps waiting. Image resizing, training and prime numbers are CPU-bound and need processes or native code.' },
      { q: 'You write <code>fetch("osaka", 1.0)</code> inside an async function but forget await. What happens?', o: ['It runs in the background', 'It runs synchronously', 'A coroutine object is created and never runs (Python warns)', 'A SyntaxError is raised'], a: 2,
        why: 'Calling a coroutine function only creates the coroutine. Without await (or create_task) it never runs, and Python warns "coroutine was never awaited".' }
    ],
    tryit: {
      task: '<b>Measure the overlap.</b> Write <code>fetch(name, secs)</code> with <code>asyncio.sleep</code>, run three calls one by one and then with <code>asyncio.gather</code>, and print both durations.',
      hint: 'Use time.perf_counter() around each version, and asyncio.run() to start each top-level coroutine.',
      solution: [
        'import asyncio, time',
        '',
        'JOBS = [("osaka", 1.0), ("kobe", 1.5), ("nara", 0.5)]',
        '',
        'async def fetch(name: str, secs: float) -> str:',
        '    await asyncio.sleep(secs)',
        '    return name',
        '',
        'async def one_by_one():',
        '    return [await fetch(n, s) for n, s in JOBS]',
        '',
        'async def together():',
        '    return await asyncio.gather(',
        '        *(fetch(n, s) for n, s in JOBS))',
        '',
        'for main in (one_by_one, together):',
        '    t0 = time.perf_counter()',
        '    asyncio.run(main())',
        '    print(main.__name__,',
        '          round(time.perf_counter() - t0, 1))',
        '# one_by_one 3.0, together 1.5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-profiling': {
    quiz: [
      { q: 'What is the first step when a report is slow?', o: ['Rewrite the slowest-looking loop', 'Measure with a profiler to find where the time goes', 'Add more servers', 'Switch to a faster language'], a: 1,
        why: 'Intuition about hot spots is often wrong. In the lesson, the team blamed CSV parsing, which was only 4% of the time.' },
      { q: 'For 20,000 unique ids, about how many comparisons does <code>x not in seen</code> on a growing list make?', o: ['20,000', '400,000', '199,990,000', '40,000,000,000'], a: 2,
        why: 'Each new id is compared with every id stored so far: 0 + 1 + … + 19,999 = n(n − 1)/2 = 199,990,000.' },
      { q: 'In cProfile output, what does <b>cumtime</b> include?', o: ['Time in the function and all functions it calls', 'Only time in the function’s own lines', 'Only the number of calls', 'Time spent waiting for input'], a: 0,
        why: 'cumtime is cumulative: own time plus callees. tottime is the function’s own time only.' },
      { q: 'A function takes 0.26 s of a 12.40 s run. If you make it 10× faster, what is the saving?', o: ['About 11 s', 'About 1.2 s', 'About 2.6 s', 'About 0.23 s'], a: 3,
        why: 'It saves 0.26 × 0.9 = 0.234 s: under 2% of the run. Only speeding up big parts moves the total.' }
    ],
    tryit: {
      task: '<b>Prove the speed-up.</b> Time <code>dedupe_slow</code> (list) and <code>dedupe_fast</code> (set) on 5,000 random ids with <code>timeit</code>, and check both return the same list.',
      hint: 'timeit.timeit(lambda: f(ids), number=3) returns seconds for three runs. Compare the outputs with == before comparing times.',
      solution: [
        'import random, timeit',
        '',
        'def dedupe_slow(ids):',
        '    seen, out = [], []',
        '    for x in ids:',
        '        if x not in seen:',
        '            seen.append(x)',
        '            out.append(x)',
        '    return out',
        '',
        'def dedupe_fast(ids):',
        '    return list(dict.fromkeys(ids))',
        '',
        'ids = [random.randrange(4000) for _ in range(5000)]',
        'assert dedupe_slow(ids) == dedupe_fast(ids)',
        'for f in (dedupe_slow, dedupe_fast):',
        '    t = timeit.timeit(lambda: f(ids), number=3)',
        '    print(f.__name__, round(t, 3), "s")'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-protocols-generics': {
    quiz: [
      { q: 'EmailNotifier does not inherit from Notifier (a Protocol) but has a matching send(). What does mypy say when you pass it to alert()?', o: ['Error: it must inherit from Notifier', 'Error only at runtime', 'Warning: implicit Protocol', 'Nothing: it fits structurally'], a: 3,
        why: 'Protocols use structural typing: having the right methods with compatible types is enough.' },
      { q: 'What does <code>def first[T](items: list[T]) -&gt; T</code> tell the checker?', o: ['The result has the same type as the list’s elements', 'The result is always an object', 'T must be a class you define', 'The list must contain types'], a: 0,
        why: 'T is a type parameter. first([3, 1, 4]) is int; first(["a"]) is str.' },
      { q: 'Why is returning <code>Any</code> from a helper risky?', o: ['It is slower at runtime', 'It switches off checking for everything that uses the result', 'Any is deprecated', 'It forces callers to cast'], a: 1,
        why: 'Any is compatible with everything, so mistakes downstream pass silently. A TypeVar or a precise type keeps checks working.' },
      { q: 'When is a Protocol a better fit than an abstract base class?', o: ['When you want shared method code in the base', 'When you need an error as soon as an incomplete class is instantiated', 'When existing or third-party classes must fit without changing them', 'When you want to register classes at runtime'], a: 2,
        why: 'A Protocol matches by shape, so classes you cannot edit still fit. ABCs suit shared code and runtime enforcement.' }
    ],
    tryit: {
      task: '<b>Type a plug-in point.</b> Define a <code>Storage</code> Protocol with <code>save(key: str, data: bytes) -&gt; None</code>, a <code>MemoryStorage</code> that fits it without inheriting, and a function <code>backup(s: Storage)</code>. Use it in a tiny test.',
      hint: 'Copy the Notifier pattern from the lesson. A dict inside MemoryStorage makes a perfect fake for tests.',
      solution: [
        'from typing import Protocol',
        '',
        'class Storage(Protocol):',
        '    def save(self, key: str, data: bytes) -> None: ...',
        '',
        'class MemoryStorage:          # no base class',
        '    def __init__(self) -> None:',
        '        self.items: dict[str, bytes] = {}',
        '',
        '    def save(self, key: str, data: bytes) -> None:',
        '        self.items[key] = data',
        '',
        'def backup(s: Storage) -> None:',
        '    s.save("orders.csv", b"id,total\\nA-1001,4800")',
        '',
        'mem = MemoryStorage()',
        'backup(mem)',
        'assert "orders.csv" in mem.items'
      ].join('\n'),
      lang: 'python'
    }
  }
});
