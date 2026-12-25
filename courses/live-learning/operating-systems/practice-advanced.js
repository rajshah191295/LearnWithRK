/* Operating Systems track: "Check yourself" quiz and "Try it" task for the Advanced lessons.
 * Numbers match the lessons: balance 41 + two deposits; locks A and B; a 10,000-byte file in 4 KiB blocks. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'os-race': {
    quiz: [
      { q: 'Two threads each run balance += 1 on 41 without a lock. Which final values are possible?', o: ['Only 43', '42 or 43', 'Only 42', '41, 42 or 43'], a: 1,
        why: 'If the updates do not overlap you get 43; if both load 41 before either stores, one update is lost and you get 42.' },
      { q: 'Why does balance += 1 race at all?', o: ['Python integers are mutable', 'The GIL is released forever', 'It is really load, add and store, and a switch can fall between them', 'Integers above 40 are not atomic'], a: 2,
        why: 'The read-modify-write is several steps. Another thread can run between the load and the store.' },
      { q: 'With the mutex, what does T2 do while T1 holds the lock?', o: ['Blocks until T1 releases it', 'Runs the update anyway', 'Spins forever at 100% CPU', 'Exits with an error'], a: 0,
        why: 'Acquiring a held lock puts the thread to sleep (blocked) until the lock is released.' },
      { q: 'Which change makes the locked section shorter without breaking correctness?', o: ['Move the store outside the lock', 'Do slow I/O (like logging to a remote server) outside the lock and keep only the shared update inside', 'Use two different locks for the load and the store', 'Remove the lock but add sleep(0)'], a: 1,
        why: 'Hold the lock only for the code that touches shared state. Load and store must stay together inside it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Make the race visible: start 8 threads that each do 10,000 unsafe increments with a tiny pause between load and store, print the total, then repeat with a lock.',
      hint: 'Put time.sleep(0) between reading the value and writing it back: it invites a thread switch at the worst moment.',
      solution: [
        'import threading, time',
        'N, T = 10_000, 8',
        'count = 0',
        'lock = threading.Lock()',
        'def unsafe():',
        '    global count',
        '    for _ in range(N):',
        '        tmp = count',
        '        time.sleep(0)          # invite a switch here',
        '        count = tmp + 1',
        'def safe():',
        '    global count',
        '    for _ in range(N):',
        '        with lock:',
        '            count += 1',
        'for fn in (unsafe, safe):',
        '    count = 0',
        '    ts = [threading.Thread(target=fn) for _ in range(T)]',
        '    for t in ts: t.start()',
        '    for t in ts: t.join()',
        '    print(fn.__name__, count, "expected", N * T)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-deadlock': {
    quiz: [
      { q: 'T1 holds lock A and waits for B; T2 holds B and waits for A. What is this?', o: ['A race condition', 'Starvation', 'A deadlock', 'Thrashing'], a: 2,
        why: 'A cycle of tasks, each holding something the next one needs, and none can proceed.' },
      { q: 'Which is NOT one of the four conditions needed for deadlock?', o: ['Mutual exclusion', 'Hold and wait', 'Circular wait', 'High CPU usage'], a: 3,
        why: 'The four are mutual exclusion, hold and wait, no preemption and circular wait. CPU usage plays no part; deadlocked threads are usually idle.' },
      { q: 'transfer_ok() locks sorted([src, dst]). Which condition does that remove?', o: ['Circular wait', 'Mutual exclusion', 'No preemption', 'Hold and wait'], a: 0,
        why: 'If every thread takes locks in the same global order, no thread can wait for a lock "earlier" than one it holds, so no cycle forms.' },
      { q: 'What does a database usually do when two transactions deadlock?', o: ['Waits forever', 'Detects the cycle and aborts one transaction so the other can continue', 'Restarts the server', 'Merges the two transactions'], a: 1,
        why: 'Databases keep a wait-for graph, pick a victim and roll it back; the application should retry it.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>transfer(src, dst)</code> that tries the second lock with a timeout. If it cannot get it within 0.1 s, it releases the first lock, waits a short random time and tries again.',
      hint: 'lock.acquire(timeout=0.1) returns False on timeout. Always release what you hold before retrying; random back-off avoids retrying in lockstep.',
      solution: [
        'import threading, time, random',
        'locks = {"A": threading.Lock(), "B": threading.Lock()}',
        'def transfer(src, dst, tries=50):',
        '    for _ in range(tries):',
        '        with locks[src]:',
        '            if locks[dst].acquire(timeout=0.1):',
        '                try:',
        '                    return f"moved {src} -> {dst}"',
        '                finally:',
        '                    locks[dst].release()',
        '        time.sleep(random.uniform(0, 0.05))   # back off',
        '    raise TimeoutError("gave up")',
        'out = []',
        'ts = [threading.Thread(target=lambda s=s, d=d: out.append(transfer(s, d)))',
        '      for s, d in (("A", "B"), ("B", "A"))]',
        'for t in ts: t.start()',
        'for t in ts: t.join()',
        'print(out)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-filesystem': {
    quiz: [
      { q: 'Where is a file\'s name stored?', o: ['In its inode', 'In the first data block', 'In the directory entry that points to the inode', 'In the page cache'], a: 2,
        why: 'Directories map names to inode numbers. The inode has no name, which is why one inode can have several names.' },
      { q: 'How many 4 KiB blocks does a 10,000-byte file need?', o: ['2', '3', '4', '10'], a: 1,
        why: '10,000 ÷ 4,096 ≈ 2.44, rounded up to 3 blocks; the last one holds 1,808 bytes.' },
      { q: 'write() returned successfully and then the power failed. Is the data safe?', o: ['Not necessarily: it may still be only in the page cache', 'Yes, write() always waits for the disk', 'Yes, if the file was opened in binary mode', 'Only if the file is under 4 KiB'], a: 0,
        why: 'write() normally returns once data is in RAM. Call fsync() (after flushing user-space buffers) to wait for stable storage.' },
      { q: 'A file has two hard links and you remove one name. What happens to the data?', o: ['It is deleted at once', 'It moves to the trash', 'It becomes read-only', 'It stays; the link count drops to 1'], a: 3,
        why: 'Data blocks are freed only when the link count reaches 0 and no process has the file open.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>save_atomic(path, text)</code> that never leaves a half-written file: write to a temporary file in the same folder, flush and fsync it, then replace the old file in one step.',
      hint: 'os.replace() renames atomically on the same file system. tempfile.NamedTemporaryFile(dir=..., delete=False) gives you the temporary file.',
      solution: [
        'import os, tempfile',
        'def save_atomic(path, text):',
        '    folder = os.path.dirname(os.path.abspath(path))',
        '    with tempfile.NamedTemporaryFile("w", dir=folder, delete=False) as f:',
        '        f.write(text)',
        '        f.flush()',
        '        os.fsync(f.fileno())',
        '        tmp = f.name',
        '    os.replace(tmp, path)     # readers see old or new, never half',
        'save_atomic("settings.json", \'{"theme": "dark"}\')',
        'print(open("settings.json").read())'
      ].join('\n'),
      lang: 'python'
    }
  }
});
