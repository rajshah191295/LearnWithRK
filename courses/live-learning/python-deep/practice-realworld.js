/* Python Deep Dive track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * All companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'py-batch-incident': {
    quiz: [
      { q: 'A job took 20 minutes for 200,000 members and has quadratic cost. Roughly how long for 800,000?', o: ['80 minutes', '160 minutes', '320 minutes', '40 minutes'], a: 2,
        why: '4× the data with O(n²) work means 4² = 16× the time: 20 × 16 = 320 minutes.' },
      { q: 'Which line caused the quadratic cost in the points batch?', o: ['grant(m, purchases[m.id])', 'if m.id in done, with done a list', 'for m in members', 'done.append(m.id)'], a: 1,
        why: 'Membership in a list scans every stored id. Inside a loop over all members, the total work grows with n².' },
      { q: 'The window is 01:00–06:00 and the alert fires at 80%. When does it fire if the job is still running?', o: ['05:00', '04:00', '05:48', '06:00'], a: 0,
        why: 'The window is 300 minutes; 80% is 240 minutes after 01:00, which is 05:00. That leaves an hour to act.' },
      { q: 'Which prevention measure would have caught the problem before the campaign?', o: ['Restarting the server every night', 'Adding more log lines', 'Running the job earlier', 'Testing the batch with production-size data'], a: 3,
        why: 'Quadratic code looks fine on small samples. A test at real (or expected) size shows the runtime curve early.' }
    ],
    tryit: {
      task: '<b>Spot quadratic growth.</b> Time a list-based and a set-based dedupe for n = 2,000, 4,000 and 8,000 ids. Print how much the time grows each time n doubles.',
      hint: 'If doubling n roughly quadruples the time, the code is quadratic. If the time roughly doubles, it is linear.',
      solution: [
        'import time',
        '',
        'def with_list(ids):',
        '    done = []',
        '    for x in ids:',
        '        if x not in done:',
        '            done.append(x)',
        '',
        'def with_set(ids):',
        '    done = set()',
        '    for x in ids:',
        '        if x not in done:',
        '            done.add(x)',
        '',
        'for f in (with_list, with_set):',
        '    prev = None',
        '    for n in (2000, 4000, 8000):',
        '        t0 = time.perf_counter()',
        '        f(list(range(n)))',
        '        t = time.perf_counter() - t0',
        '        grow = f"x{t / prev:.1f}" if prev else ""',
        '        print(f.__name__, n, grow)',
        '        prev = t'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-rate-limit-client': {
    quiz: [
      { q: '1,200 requests take 0.4 s each and the partner allows 5 at once. What is the best-case total time?', o: ['480 s', '240 s', '96 s', '48 s'], a: 2,
        why: '1,200 ÷ 5 = 240 rounds of 0.4 s = 96 s. One by one it would be 480 s.' },
      { q: 'What does HTTP status 429 mean?', o: ['Too Many Requests: you hit a rate limit', 'The resource was not found', 'The server crashed', 'Your login expired'], a: 0,
        why: '429 asks the client to slow down. Often a Retry-After header says how long to wait.' },
      { q: 'With base 0.5 s and doubling, what are the waits for retries 1, 2 and 3?', o: ['0.5 s, 0.5 s, 0.5 s', '0.5 s, 1.5 s, 4.5 s', '1 s, 2 s, 3 s', '0.5 s, 1 s, 2 s'], a: 3,
        why: '0.5 × 2⁰, 0.5 × 2¹, 0.5 × 2² = 0.5, 1 and 2 seconds: 3.5 s in total.' },
      { q: 'Why release the semaphore before sleeping for a retry?', o: ['Sleeping inside it would raise an error', 'So a waiting request does not block one of the 5 slots', 'To make the request faster', 'Because Retry-After requires it'], a: 1,
        why: 'A task that is only waiting should not hold a slot. In the lesson, async with LIMIT wraps only the request itself.' }
    ],
    tryit: {
      task: '<b>Simulate the limit.</b> Without a real API, run 20 fake requests of 0.2 s through <code>asyncio.Semaphore(5)</code> and record the highest number in flight at once. It must never be above 5.',
      hint: 'Keep a counter: add 1 after entering the semaphore, subtract 1 before leaving, and remember the maximum.',
      solution: [
        'import asyncio',
        '',
        'LIMIT = asyncio.Semaphore(5)',
        'now = peak = 0',
        '',
        'async def fake_request(i: int) -> int:',
        '    global now, peak',
        '    async with LIMIT:',
        '        now += 1',
        '        peak = max(peak, now)',
        '        await asyncio.sleep(0.2)',
        '        now -= 1',
        '    return i',
        '',
        'async def main():',
        '    await asyncio.gather(*(fake_request(i)',
        '                           for i in range(20)))',
        '',
        'asyncio.run(main())',
        'print("peak in flight:", peak)   # 5'
      ].join('\n'),
      lang: 'python'
    }
  },

  'py-gradual-typing': {
    quiz: [
      { q: 'With default settings, what does mypy do with the body of a function that has no annotations?', o: ['Checks it strictly', 'Reports every line as an error', 'Skips checking inside it', 'Refuses to run'], a: 2,
        why: 'By default mypy does not check inside unannotated functions; check_untyped_defs turns that on. That is why a first run on legacy code is calm.' },
      { q: 'What is a typing “ratchet” in CI?', o: ['A rule that the error count may never go up', 'A tool that adds hints automatically', 'Running mypy only on Fridays', 'Deleting code without hints'], a: 0,
        why: 'CI stores the current count and fails when it rises, so every change keeps or improves quality while old errors are fixed over time.' },
      { q: 'Where should a team add types first in a legacy system?', o: ['Small private helper functions', 'Test files', 'Comments and docstrings', 'Boundaries: database rows, API payloads, config'], a: 3,
        why: 'Boundaries are where wrong shapes and None enter. Typing them makes every caller checkable.' },
      { q: 'Errors fell from 1,240 to 160. What is the reduction?', o: ['About 77%', 'About 87.1%', 'About 92%', 'About 13%'], a: 1,
        why: '(1,240 − 160) ÷ 1,240 = 1,080 ÷ 1,240 ≈ 0.871, so 87.1% fewer errors.' }
    ],
    tryit: {
      task: '<b>Write the ratchet.</b> Given the error count from a mypy run and a saved baseline, exit with code 1 if the count went up, and lower the baseline when it went down.',
      hint: 'Store the baseline in a small text file. Compare, print a clear message, and use sys.exit(1) to fail the CI job.',
      solution: [
        'import sys',
        'from pathlib import Path',
        '',
        'BASE = Path("mypy-baseline.txt")',
        '',
        'def ratchet(count: int) -> None:',
        '    base = int(BASE.read_text()) if BASE.exists() else count',
        '    if count > base:',
        '        print(f"mypy errors rose: {base} -> {count}")',
        '        sys.exit(1)',
        '    BASE.write_text(str(count))',
        '    print(f"ok: {count} errors (baseline {base})")',
        '',
        'ratchet(int(sys.argv[1]))  # e.g. python ratchet.py 710'
      ].join('\n'),
      lang: 'python'
    }
  }
});
