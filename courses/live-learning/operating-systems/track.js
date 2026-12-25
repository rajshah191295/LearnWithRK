/* Operating Systems track: cheat sheet + mini project (rendered by renderResource in player.js).
 * Facts are general Linux / POSIX behaviour; check your own system's documentation for exact defaults. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Kernel and processes',
      rows: [
        ['Kernel / user mode', 'Kernel code runs privileged and owns the hardware; programs run in user mode and ask via system calls'],
        ['System call', 'open, read, write, close, fork, exec, mmap, exit …; each one is a switch into the kernel and back'],
        ['File descriptor', 'Small per-process number for a file, pipe or socket; 0 stdin, 1 stdout, 2 stderr'],
        ['Process states', 'new → ready ⇄ running → waiting → ready … → terminated (zombie until the parent calls wait())'],
        ['Process vs thread', 'Processes have separate memory; threads of one process share heap and code, each with its own stack'],
        ['Context switch', 'Save one task\'s registers, load another\'s; caused by time slices, blocking I/O or interrupts']
      ]
    },
    {
      h: 'Scheduling',
      rows: [
        ['FCFS', 'Run in arrival order to completion; simple, but short jobs wait behind long ones (convoy effect)'],
        ['SJF', 'Shortest burst first; lowest average wait when bursts are known, but long jobs can starve'],
        ['Round robin', 'Fixed time slice, then back of the queue; good response time, more switches'],
        ['Waiting / response time', 'Waiting = time ready but not running; response = time until the first run'],
        ['Linux', 'Fair share of CPU by weight (CFS, EEVDF from kernel 6.6); nice values and cgroup weights adjust shares']
      ]
    },
    {
      h: 'Memory',
      rows: [
        ['Virtual memory', 'Every process has private addresses; the MMU translates them with page tables'],
        ['Page and offset', '4 KiB pages: low 12 bits = offset, the rest = page number → frame number'],
        ['TLB', 'CPU cache of recent translations; a miss means a page-table walk'],
        ['Page fault', 'Page not mapped or not in RAM; the kernel loads it (major) or maps it (minor), or kills a bad access'],
        ['Replacement', 'FIFO (oldest), LRU (least recently used, approximated by accessed bits), optimal = yardstick'],
        ['RSS vs VSZ', 'RSS = resident in RAM now; VSZ = all virtual memory reserved. Limits and OOM care about real usage']
      ]
    },
    {
      h: 'Concurrency',
      rows: [
        ['Race condition', 'Result depends on timing; read-modify-write (x += 1) is several steps'],
        ['Mutex', 'One holder at a time; keep the critical section short; never do slow I/O inside it'],
        ['Deadlock', 'Needs mutual exclusion, hold and wait, no preemption and circular wait, all at once'],
        ['Lock ordering', 'Take locks in one global order (for example by id) to rule out circular wait'],
        ['Python', 'Standard CPython has a GIL: threads for I/O-bound work, processes for CPU-bound work']
      ]
    },
    {
      h: 'Files and storage',
      rows: [
        ['Inode', 'Metadata and block list of a file; the name lives in the directory entry'],
        ['Hard link / symlink', 'Hard link: another name, same inode. Symlink: a file holding a path'],
        ['Page cache', 'write() lands in RAM first (dirty pages); the kernel writes back later'],
        ['fsync', 'Wait until the file\'s data is on stable storage; flush user-space buffers first'],
        ['Atomic save', 'Write a temp file, fsync it, then os.replace() it over the old one']
      ]
    },
    {
      h: 'Linux tools for incidents',
      rows: [
        ['ps / top', 'State column R, S, D, Z; CPU and memory per process'],
        ['/proc/<pid>/', 'fd/ (open descriptors), status (memory), limits (ulimits) of a running process'],
        ['lsof -p <pid>', 'Which files and sockets a process holds'],
        ['strace -p <pid>', 'Live trace of system calls (Linux); shows where a process waits'],
        ['cgroup files', 'memory.max, cpu.max, cpu.stat (nr_throttled, throttled_usec) in cgroup v2'],
        ['Exit codes', '128 + n = killed by signal n: 137 = SIGKILL (often OOM), 143 = SIGTERM']
      ]
    }
  ],
  project: {
    title: 'Build a tiny OS simulator: scheduler + pager',
    intro: 'You will write a small Python program that schedules processes with round robin and, at the same time, manages their memory pages with LRU replacement. Seeing both at work in one log is the best way to understand how an OS juggles CPU and memory.',
    steps: [
      '<b>Model processes.</b> Each process has a pid, the CPU ticks it needs and the pages it touches, in order. Start from the starter code.',
      '<b>Schedule them.</b> Implement round robin with a time slice of 2 ticks; log which pid runs at each tick and when each one finishes.',
      '<b>Add memory.</b> Give the whole machine 4 frames. Every slice, the running process touches its next page; count a fault when the page is not in RAM.',
      '<b>Replace pages.</b> When RAM is full, evict with LRU across all processes. Record (pid, page) so two processes\' page 0 are different pages.',
      '<b>Block on faults.</b> A page fault costs 3 ticks: move the process to waiting and run someone else meanwhile, then back to ready.',
      '<b>Report.</b> Print average waiting time, total faults and CPU utilisation (ticks running ÷ total ticks). Try slice 1 and 4 and compare.'
    ],
    starter: [
      'from collections import deque, OrderedDict',
      '',
      'SLICE, FRAMES, FAULT_COST = 2, 4, 3',
      '# pid: (CPU ticks needed, pages touched in order)',
      'PROCS = {',
      '    1: (6, [0, 1, 0, 2]),',
      '    2: (4, [0, 0, 1]),',
      '    3: (3, [5, 6]),',
      '}',
      '',
      'ready = deque(PROCS)          # pids ready to run',
      'left = {p: PROCS[p][0] for p in PROCS}',
      'ram = OrderedDict()           # (pid, page) -> True, oldest first',
      'faults, tick, log = 0, 0, []',
      '',
      'def touch(pid, page):',
      '    """Return True on a page fault. TODO: LRU update and eviction."""',
      '    key = (pid, page)',
      '    if key in ram:',
      '        ram.move_to_end(key)     # now most recently used',
      '        return False',
      '    # TODO: evict the least recently used entry if RAM is full',
      '    ram[key] = True',
      '    return True',
      '',
      'while ready:',
      '    pid = ready.popleft()',
      '    run = min(SLICE, left[pid])',
      '    # TODO: touch the next page, handle faults (waiting), log ticks',
      '    tick += run; left[pid] -= run',
      '    if left[pid]:',
      '        ready.append(pid)',
      '    log.append((tick, pid))',
      'print(log, "faults:", faults)'
    ].join('\n'),
    done: [
      'The log shows round robin order with a 2-tick slice and every process finishing',
      'With 4 frames, RAM never holds more than 4 (pid, page) entries',
      'The least recently used entry is evicted, checked by a small assert on a known sequence',
      'A faulting process waits 3 ticks while another process runs',
      'The program prints average waiting time, total faults and CPU utilisation'
    ],
    stretch: [
      'Add a FIFO replacement option and compare faults on the same workload.',
      'Add priorities or a multi-level feedback queue that demotes CPU-heavy processes.',
      'Detect thrashing: warn when more than half of all ticks are spent waiting on faults.'
    ]
  }
};
