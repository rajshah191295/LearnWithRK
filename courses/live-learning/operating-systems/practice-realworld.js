/* Operating Systems track: "Check yourself" quiz and "Try it" task for the Real-world lessons.
 * Numbers match the lessons: 512 MiB limit and exit 137; cpu.max 50000 100000 with 4 threads x 15 ms;
 * 24 + 125 descriptors an hour against a 1024 limit. Companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'os-oom-incident': {
    quiz: [
      { q: 'A container exits with code 137. What does that tell you?', o: ['It returned 137 from main()', 'It was killed by signal 9 (SIGKILL): 128 + 9', 'It ran out of disk space', 'It was stopped by Ctrl+C'], a: 1,
        why: 'Codes above 128 mean "killed by signal (code − 128)". With reason OOMKilled, the kernel\'s OOM killer sent the SIGKILL.' },
      { q: 'Why was there no error message from the job itself?', o: ['Logging was disabled at night', 'Python hides memory errors', 'SIGKILL cannot be caught, so the process had no chance to log', 'The log file was full'], a: 2,
        why: 'SIGKILL ends the process immediately; no handler, no finally blocks, no flush of buffered logs.' },
      { q: 'Memory climbs steadily with the amount of data each night. What is the best fix?', o: ['Process the data in fixed-size chunks so memory stays flat', 'Raise the limit to 2 GiB', 'Restart the pod every hour', 'Run the job twice'], a: 0,
        why: 'Streaming removes the link between input size and memory. A bigger limit only postpones the crash.' },
      { q: 'With a 512 MiB limit and an alert at 80%, at what memory level does the alert fire?', o: ['256 MiB', '400 MiB', '512 MiB', 'About 410 MiB'], a: 3,
        why: '0.8 × 512 = 409.6 MiB. In the lesson that line was crossed at 01:00, an hour before the kill.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a generator <code>chunks(rows, size)</code> and use it to "export" 2,100,000 fake rows in chunks of 10,000. Print how many chunks you wrote and the largest chunk held in memory.',
      hint: 'Yield a list when it reaches size, then start a new one; yield the last partial list at the end.',
      solution: [
        'def chunks(rows, size):',
        '    batch = []',
        '    for r in rows:',
        '        batch.append(r)',
        '        if len(batch) == size:',
        '            yield batch',
        '            batch = []',
        '    if batch:',
        '        yield batch',
        'written, biggest = 0, 0',
        'for part in chunks(range(2_100_000), 10_000):',
        '    written += 1',
        '    biggest = max(biggest, len(part))',
        'print(written, biggest)    # 210 10000'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-cpu-throttling': {
    quiz: [
      { q: 'What does cpu.max = "50000 100000" mean?', o: ['50% of every core at all times', '50,000 threads in 100,000 µs', 'Up to 50 ms of CPU time per 100 ms period for the whole group', 'A 50 MHz clock'], a: 2,
        why: 'cgroup v2 cpu.max is "quota period" in microseconds: 0.5 CPU worth of time per period, shared by all threads in the group.' },
      { q: 'Four threads each need 15 ms of CPU under that limit. When do they first get throttled?', o: ['After 12.5 ms of wall-clock time', 'After 50 ms', 'After 15 ms', 'Never'], a: 0,
        why: 'Running in parallel they use 4 ms of quota per ms; the 50 ms budget is gone after 12.5 ms.' },
      { q: 'Why did the 1-minute CPU average look harmless?', o: ['The metric was broken', 'Throttling does not use CPU', 'Bursts of a few milliseconds are smoothed away in a long average', 'Containers do not report CPU'], a: 2,
        why: 'Throttling happens inside 100 ms periods; a one-minute average hides the short bursts and pauses.' },
      { q: 'Which signal confirms throttling directly?', o: ['Rising nr_throttled and throttled_usec in cpu.stat', 'High memory usage', 'Exit code 137', 'Many open file descriptors'], a: 0,
        why: 'cpu.stat counts how many periods were throttled and for how long. Compare it with latency.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Using the lesson\'s model, print the finish time of one request for CPU limits of 0.5, 1, 1.5 and 2 CPUs (quota 50, 100, 150, 200 ms per 100 ms period). Where does throttling stop?',
      hint: 'Call finish_time(quota) in a loop. Throttling stops once the quota covers all 60 ms of work in one period.',
      solution: [
        'PERIOD_MS, THREADS, WORK_MS = 100, 4, 15',
        'def finish_time(quota):',
        '    t, left = 0.0, THREADS * WORK_MS',
        '    while True:',
        '        burst = min(quota, left)',
        '        if burst == left:',
        '            return t + burst / THREADS',
        '        left -= burst',
        '        t += PERIOD_MS',
        'for quota in (50, 100, 150, 200):',
        '    print(quota / 100, "CPU ->", finish_time(quota), "ms")',
        '# 0.5 -> 102.5 ms; 1.0, 1.5 and 2.0 -> 15.0 ms (60 ms of work fits)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-fd-leak': {
    quiz: [
      { q: 'What does "OSError: [Errno 24] Too many open files" mean?', o: ['The disk is full', 'The process reached its open file descriptor limit', 'The file is locked by another user', 'The path is too long'], a: 1,
        why: 'Errno 24 (EMFILE) means the process has as many descriptors open as RLIMIT_NOFILE allows.' },
      { q: 'Open descriptors rose from 24 to 1,024 in 8 hours while traffic went up and down. What does that suggest?', o: ['Normal load', 'A leak: something opens without closing', 'A slow disk', 'CPU throttling'], a: 1,
        why: 'Load follows traffic up and down; a straight climb that never falls back is the signature of a leak.' },
      { q: 'Why is raising the limit to 65,536 not a fix here?', o: ['The kernel forbids it', 'It slows every open()', 'At 125 leaks an hour it fills again in about 21 days', 'It closes existing files'], a: 2,
        why: '(65,536 − 24) ÷ 125 ≈ 524 hours ≈ 21 days. The leak continues; only the failure moves.' },
      { q: 'Which Python pattern guarantees the file is closed even when an exception is raised?', o: ['Calling close() at the end of the function', 'Setting the variable to None', 'Calling gc.collect()', 'A with statement (or try/finally)'], a: 3,
        why: 'The context manager closes the file on every exit path, including exceptions.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> On Linux, write <code>open_fds()</code> that counts entries in /proc/self/fd, then prove the leak: call a leaky function 50 times on a non-PNG file and compare the count before and after; repeat with the safe version.',
      hint: 'Catch the ValueError around each call. os.listdir("/proc/self/fd") lists one entry per open descriptor.',
      solution: [
        'import os',
        'def open_fds():',
        '    return len(os.listdir("/proc/self/fd"))',
        'def leaky(path):',
        '    fd = os.open(path, os.O_RDONLY)',
        '    if os.read(fd, 4) != b"\\x89PNG":',
        '        raise ValueError("not a PNG")   # fd stays open',
        '    os.close(fd)',
        'def safe(path):',
        '    with open(path, "rb") as f:',
        '        if f.read(4) != b"\\x89PNG":',
        '            raise ValueError("not a PNG")',
        'with open("photo.heic", "wb") as f:',
        '    f.write(b"not a png")',
        'for fn in (leaky, safe):',
        '    before = open_fds()',
        '    for _ in range(50):',
        '        try: fn("photo.heic")',
        '        except ValueError: pass',
        '    print(fn.__name__, open_fds() - before)   # leaky 50, safe 0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
