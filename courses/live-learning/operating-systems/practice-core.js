/* Operating Systems track: "Check yourself" quiz and "Try it" task for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * Numbers match the lessons (21 bytes, fd 3, pid 412, 3 threads x 1,000). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'os-kernel': {
    quiz: [
      { q: 'Why does the program call os.write() instead of talking to the disk itself?', o: ['Python has no file support', 'Only the kernel, running in kernel mode, may access hardware', 'It is faster to skip the kernel', 'The disk only accepts Python objects'], a: 1,
        why: 'User-mode code cannot run privileged instructions or touch devices. A system call is the controlled way to ask the kernel to do it.' },
      { q: 'A fresh process opens its first file. Which descriptor number does it usually get?', o: ['0', '1', '2', '3'], a: 3,
        why: '0, 1 and 2 are already stdin, stdout and stderr, and the kernel hands out the lowest free number.' },
      { q: 'os.write() returned 21. Where are the bytes most likely right now?', o: ['In the kernel\'s page cache in RAM', 'Already on the disk platter or flash cells', 'Still in the program\'s msg variable only', 'In the CPU registers'], a: 0,
        why: 'write() copies data into the page cache and returns; the kernel writes it to the device later (or on fsync).' },
      { q: 'A program writes 10,000 lines with one write() call per line. What is the main cost?', o: ['Converting text to bytes', 'Disk seek time for each line', '10,000 switches into the kernel and back', 'Python garbage collection'], a: 2,
        why: 'Every system call means a mode switch. Buffering the lines and writing big chunks cuts the calls to a handful.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a script that writes 1,000 short lines to a file twice: once with one <code>os.write</code> per line, once by joining the lines and calling <code>os.write</code> once. Count the system calls in each version.',
      hint: 'Count your own os.write calls in a variable. Join the lines with "".join(...) and encode once for the second version.',
      solution: [
        'import os',
        'lines = [f"line {i}\\n".encode() for i in range(1000)]',
        'calls = 0',
        'fd = os.open("a.txt", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)',
        'for b in lines:',
        '    os.write(fd, b); calls += 1',
        'os.close(fd)',
        'print("one per line:", calls)        # 1000',
        'fd = os.open("b.txt", os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o644)',
        'os.write(fd, b"".join(lines))',
        'os.close(fd)',
        'print("buffered: 1")',
        'print(os.path.getsize("a.txt") == os.path.getsize("b.txt"))  # True'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-process': {
    quiz: [
      { q: 'Pid 412 is in the ready state. What is it waiting for?', o: ['A disk read to finish', 'A free CPU core', 'Its parent to call wait()', 'A user to press a key'], a: 1,
        why: 'Ready means it could run right now; it only needs the scheduler to give it a core.' },
      { q: 'The disk finishes the read that pid 412 asked for. Where does 412 go next?', o: ['Straight to running', 'To terminated', 'Back to new', 'To ready'], a: 3,
        why: 'The interrupt makes it runnable, so it joins the ready queue; the scheduler decides when it actually runs.' },
      { q: 'What moves a running process back to ready without it asking?', o: ['A timer interrupt at the end of its time slice', 'A page of memory being freed', 'Calling read() on a socket', 'Its exit code'], a: 0,
        why: 'Preemption: the timer interrupt lets the kernel take the CPU back so no process can hog it.' },
      { q: 'A finished process still appears with state Z in ps. Why?', o: ['It is still running in the background', 'It is swapped out to disk', 'Its parent has not collected its exit status with wait()', 'It is waiting for I/O'], a: 2,
        why: 'A zombie keeps only its exit status until the parent reads it. Parents that never call wait() leak zombies.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extend the five-state model: write <code>move(p, to)</code> that raises an error for illegal transitions (for example waiting → running, or new → running), and run the lesson\'s sequence through it.',
      hint: 'Keep a dict of allowed next states for each state and check membership before changing p["state"].',
      solution: [
        'ALLOWED = {"new": {"ready"}, "ready": {"running"},',
        '           "running": {"ready", "waiting", "done"},',
        '           "waiting": {"ready"}, "done": set()}',
        'def move(p, to):',
        '    if to not in ALLOWED[p["state"]]:',
        '        raise ValueError(f"{p[\'state\']} -> {to} not allowed")',
        '    p["state"] = to',
        'p = {"pid": 412, "state": "new"}',
        'for s in ["ready", "running", "ready", "running", "waiting",',
        '          "ready", "running", "done"]:',
        '    move(p, s)',
        'print(p)            # state: done',
        'try:',
        '    move({"pid": 9, "state": "waiting"}, "running")',
        'except ValueError as e:',
        '    print(e)        # waiting -> running not allowed'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-threads': {
    quiz: [
      { q: 'Three threads of one process all change a global variable. What do they share?', o: ['Nothing; each has a copy', 'Only the code', 'The heap and globals (and the code)', 'Only the stack'], a: 2,
        why: 'Threads in a process share its address space: code, heap and globals. Each one has its own stack and registers.' },
      { q: 'In the lesson, why did counting into local need no lock?', o: ['local lives on each thread\'s own stack, so no other thread sees it', 'Python locks every variable automatically', 'The loop is too fast to be interrupted', 'local is a constant'], a: 0,
        why: 'Only shared data needs protection. A local variable belongs to one thread\'s stack.' },
      { q: 'One thread in a process crashes with a segmentation fault. What usually happens?', o: ['Only that thread stops', 'The other threads move to a new process', 'The kernel restarts that thread', 'The whole process, with all its threads, dies'], a: 3,
        why: 'Threads share one address space, so a fatal fault ends the process. Processes isolate failures; threads do not.' },
      { q: 'On standard CPython, which work gains most from threads?', o: ['Pure-Python number crunching', 'Many network calls that mostly wait', 'Sorting one huge list', 'Compressing a file in pure Python'], a: 1,
        why: 'The GIL lets one thread run Python bytecode at a time, but it is released while waiting on I/O. For CPU-heavy work use processes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Use <code>concurrent.futures</code> to run the same CPU-heavy function four times, first with a ThreadPoolExecutor, then with a ProcessPoolExecutor, and time both.',
      hint: 'A loop summing squares up to a few million keeps the CPU busy. Protect the process-pool code with if __name__ == "__main__":.',
      solution: [
        'import time',
        'from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor',
        'def work(n):',
        '    return sum(i * i for i in range(n))',
        'def timed(pool_cls):',
        '    t = time.perf_counter()',
        '    with pool_cls(max_workers=4) as pool:',
        '        list(pool.map(work, [3_000_000] * 4))',
        '    return round(time.perf_counter() - t, 2)',
        'if __name__ == "__main__":',
        '    print("threads  ", timed(ThreadPoolExecutor))',
        '    print("processes", timed(ProcessPoolExecutor))',
        '# on a multi-core machine with standard CPython, processes win'
      ].join('\n'),
      lang: 'python'
    }
  }
});
