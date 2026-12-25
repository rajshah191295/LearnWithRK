/* Operating Systems track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lessons: jobs A 8 / B 4 / C 2 ms; 4 KiB pages; access string 1 2 3 1 4 1 2 5 1 2 with 3 frames. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'os-scheduling': {
    quiz: [
      { q: 'Jobs A (8 ms), B (4 ms) and C (2 ms) arrive together and run FCFS in that order. What is C\'s waiting time?', o: ['2 ms', '8 ms', '12 ms', '14 ms'], a: 2,
        why: 'C starts only after A (8 ms) and B (4 ms) finish: 8 + 4 = 12 ms of waiting.' },
      { q: 'Which order gives the lowest average waiting time for these three jobs?', o: ['C, B, A', 'A, B, C', 'B, A, C', 'A, C, B'], a: 0,
        why: 'Shortest job first: waits 0, 2 and 6 ms, average 2.67 ms. Running short jobs first helps more jobs finish early.' },
      { q: 'With round robin and a 2 ms slice, when does B first get the CPU?', o: ['At 0 ms', 'At 2 ms', 'At 4 ms', 'At 8 ms'], a: 1,
        why: 'The order is A (0–2), B (2–4), C (4–6), and so on. Every job starts within one round.' },
      { q: 'What happens if the round-robin slice is made very large?', o: ['It becomes SJF', 'Context switches increase', 'It becomes the same as FCFS', 'Jobs can never finish'], a: 2,
        why: 'If every job finishes inside one slice, nobody is ever preempted, so the result is plain first come, first served.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Add a fourth job D (3 ms) that arrives with the others, and print the average waiting time for FCFS, SJF and round robin (q = 2). Which policy wins now?',
      hint: 'Reuse the three functions from the lesson; only JOBS and the divisor change (use len(w)).',
      solution: [
        'JOBS = [("A", 8), ("B", 4), ("C", 2), ("D", 3)]',
        'def fcfs(jobs):',
        '    t, wait = 0, {}',
        '    for name, burst in jobs:',
        '        wait[name] = t; t += burst',
        '    return wait',
        'def sjf(jobs):',
        '    return fcfs(sorted(jobs, key=lambda j: j[1]))',
        'def rr(jobs, q=2):',
        '    left, t, done = dict(jobs), 0, {}',
        '    queue = [n for n, _ in jobs]',
        '    while queue:',
        '        n = queue.pop(0); run = min(q, left[n])',
        '        t += run; left[n] -= run',
        '        if left[n]: queue.append(n)',
        '        else: done[n] = t',
        '    return {n: done[n] - b for n, b in jobs}',
        'for f in (fcfs, sjf, rr):',
        '    w = f(JOBS)',
        '    print(f.__name__, round(sum(w.values()) / len(w), 2))',
        '# fcfs 8.5, sjf 4.0, rr 7.75 -> SJF still has the lowest average wait'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-virtual-memory': {
    quiz: [
      { q: 'With 4 KiB pages, which page and offset does virtual address 0x2A3C have?', o: ['Page 0x2A, offset 0x3C', 'Page 2, offset 0xA3C', 'Page 0xA3C, offset 2', 'Page 3, offset 0xA3C'], a: 1,
        why: '4 KiB = 2^12, so the low 12 bits (three hex digits, 0xA3C) are the offset and the rest (0x2) is the page number.' },
      { q: 'Page 2 maps to frame 3. What is the physical address of 0x2A3C?', o: ['0x2A3C', '0x3000', '0xA3C3', '0x3A3C'], a: 3,
        why: 'Swap the page number for the frame number and keep the offset: 3 × 0x1000 + 0xA3C = 0x3A3C.' },
      { q: 'What does the TLB do?', o: ['Caches recent page-to-frame translations inside the CPU', 'Stores pages that were swapped out', 'Schedules threads on cores', 'Encrypts memory'], a: 0,
        why: 'Walking page tables on every access would be slow; the TLB keeps recent translations so most accesses skip the walk.' },
      { q: 'A program touches a page that is valid but not in RAM. What happens?', o: ['The program crashes at once', 'The CPU reads the disk directly', 'A page fault: the kernel loads the page, updates the table and restarts the instruction', 'The address is rounded to the nearest valid frame'], a: 2,
        why: 'The fault is handled by the kernel and is invisible to the program, apart from the time it takes.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>split(vaddr, page_size)</code> that returns (page, offset) using bit operations instead of divmod, and check it gives the same answers for 0x2A3C and 0x3010 with 4 KiB pages.',
      hint: 'For a power-of-two page size, offset = vaddr &amp; (size − 1) and page = vaddr &gt;&gt; log2(size). int.bit_length() helps find the shift.',
      solution: [
        'def split(vaddr, page_size=4096):',
        '    shift = page_size.bit_length() - 1      # 12 for 4096',
        '    return vaddr >> shift, vaddr & (page_size - 1)',
        'for va in (0x2A3C, 0x3010):',
        '    page, off = split(va)',
        '    assert (page, off) == divmod(va, 4096)',
        '    print(hex(va), "-> page", page, "offset", hex(off))',
        '# 0x2a3c -> page 2 offset 0xa3c',
        '# 0x3010 -> page 3 offset 0x10'
      ].join('\n'),
      lang: 'python'
    }
  },

  'os-page-replacement': {
    quiz: [
      { q: 'With 3 frames and the access string 1 2 3 1 4 …, which page does FIFO evict when 4 arrives?', o: ['1', '2', '3', 'None; there is room'], a: 0,
        why: 'FIFO evicts the page that was loaded first, which is 1, even though 1 was just used.' },
      { q: 'At the same moment, which page does LRU evict?', o: ['1', '2', '3', '4'], a: 1,
        why: 'Page 1 was used one step earlier, so the least recently used page is 2.' },
      { q: 'On the lesson\'s access string, how many faults do FIFO, LRU and the optimal policy cause?', o: ['6, 7, 5', '7, 7, 5', '7, 6, 4', '7, 6, 5'], a: 3,
        why: 'FIFO 7, LRU 6, optimal 5. Optimal needs to know the future, so it is only a yardstick.' },
      { q: 'A server spends most of its time reading pages from disk while the CPU is nearly idle. What is this?', o: ['Thrashing: the busy pages do not fit in RAM', 'A deadlock', 'CPU throttling', 'A race condition'], a: 0,
        why: 'When the working set is larger than RAM, pages are evicted and needed again almost at once. Reduce load or add memory.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Count FIFO faults on the string <code>1 2 3 4 1 2 5 1 2 3 4 5</code> with 3 frames and then with 4 frames. Does more memory always help FIFO?',
      hint: 'Reuse the lesson\'s fifo() and pass the frame count as a parameter.',
      solution: [
        'def fifo(refs, frames):',
        '    mem, faults = [], 0',
        '    for p in refs:',
        '        if p in mem: continue',
        '        faults += 1',
        '        if len(mem) == frames: mem.pop(0)',
        '        mem.append(p)',
        '    return faults',
        'REFS = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]',
        'print(fifo(REFS, 3), fifo(REFS, 4))   # 9 10',
        '# More frames, more faults: Belady\'s anomaly. LRU never does this.'
      ].join('\n'),
      lang: 'python'
    }
  }
});
