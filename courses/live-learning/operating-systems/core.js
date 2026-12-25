/* Operating Systems track: Foundations lessons (level 'core'): kernel & system calls, process states, threads.
 * Stage is 800 x 450 px. Steps name their code lines by text (step.code -> step.line, see fin()).
 * Every step paints its full end state (L.paint shows exactly the listed items, set() writes every value),
 * so jumping lands on the same picture as playback. Every class and id starts with tos- (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* one helper per lesson: registers items (all start hidden) and paints an exact set of them */
  var lesson = function (p) {
    var all = [], wires = [];
    var full = function (s) { return String(s).split(' ').filter(Boolean).map(function (k) { return p + k; }); };
    return {
      id: function (k) { return p + k; },
      i: function (k, x, y, html, o) {
        o = o || {}; all.push(p + k);
        return I(p + k, x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      w: function (k, d, o) { o = o || {}; wires.push(p + k); return wire(p + k, d, { cls: o.cls, marker: o.marker }); },
      paint: function (a, s) {
        var on = full(s);
        var off = all.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        wires.forEach(function (id) { if (on.indexOf(id) >= 0) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
        var show = on.filter(function (id) { return wires.indexOf(id) < 0; });
        if (show.length) a.show(show.join(' '));
      },
      tone: function (a, s, t) { var ids = full(s).join(' '); a.rm(ids, TONES); if (t) a.add(ids, t); },
      glow: function (a, s, on) { var ids = full(s).join(' '); if (on) a.add(ids, 'tos-on'); else a.rm(ids, 'tos-on'); },
      put: function (a, k, html) { a.text(p + k, html); }
    };
  };
  /* steps say which code lines they light by text: { code: ['fd = os.open'] } becomes { line: [4] } */
  var fin = function (s) {
    var lines = s.code.split('\n');
    s.steps.forEach(function (st) {
      if (!st.code) return;
      st.line = [].concat(st.code).map(function (t) {
        for (var k = 0; k < lines.length; k++) if (lines[k].indexOf(t) >= 0) return k;
        throw new Error(s.id + ': no code line ' + t);
      });
      delete st.code;
    });
    return s;
  };
  var moral = function (L, text) { return L.i('moral', 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral' }); };
  var S = [];

  /* ======================= 1. Kernel, user mode and system calls ======================= */
  var MSG = 'hello from user mode\n';
  if (MSG.length !== 21) throw new Error('os-kernel: data drifted');
  (function () {
    var L = lesson('tos-k-');
    var BASE = 'ub kb hw bnd app mode cnt fs mm dr cpu ram dsk';
    var FD3 = ['<div><i>0</i><span>stdin</span></div>', '<div><i>1</i><span>stdout</span></div>', '<div><i>2</i><span>stderr</span></div>'];
    var set = function (a, o) {
      L.put(a, 'modev', o.kernel ? 'kernel' : 'user'); L.tone(a, 'mode', o.kernel ? 'amber' : 'green');
      L.put(a, 'cntv', String(o.cnt || 0));
      L.put(a, 'msgv', o.msg ? MSG.length + ' bytes' : '–');
      L.put(a, 'nv', o.n ? String(o.n) : '–');
      var fd = FD3.slice();
      if (o.fd) fd.push('<div class="' + (o.fd === 'closed' ? 'tos-strike' : '') + '"><i>3</i><span>note.txt</span></div>');
      L.put(a, 'fdv', fd.join(''));
      L.put(a, 'fsv', o.fs ? 'note.txt · 0o644 ✓' : 'paths, permissions');
      L.put(a, 'mmv', o.mm ? 'page cache: 21 B' : 'page cache');
      L.glow(a, 'fs mm dsk', false);
      if (o.glow) L.glow(a, o.glow, true);
    };
    S.push(fin({
      level: 'core', id: 'os-kernel', title: 'Kernel, User Mode and System Calls', pillar: 'Kernel', file: 'syscall.py',
      tag: 'A program never touches the disk itself. It asks the <b>kernel</b> with a <b>system call</b>, and the CPU switches from user mode to kernel mode to do the work.',
      code: [
        'import os',
        '# user mode: plain Python, no privileges',
        'msg = b"hello from user mode\\n"  # 21 B',
        '# system call 1: open (checks rights)',
        'flags = os.O_WRONLY | os.O_CREAT',
        'fd = os.open("note.txt", flags, 0o644)',
        '# 2nd: write the bytes through the kernel',
        'n = os.write(fd, msg)',
        '# 3rd: give the descriptor back',
        'os.close(fd)',
        'print("pid", os.getpid(), "wrote", n)'
      ].join('\n'),
      html:
        svg(L.w('bnd', 'M 20 147 L 780 147', { cls: 'dashed', marker: 'none' })) +
        L.i('ub', 20, 12, '<span class="region-l">User space · user mode</span>', { w: 760, h: 126, cls: 'tos-band' }) +
        L.i('kb', 20, 156, '<span class="region-l">Kernel space · kernel mode</span>', { w: 760, h: 146, cls: 'tos-band' }) +
        L.i('hw', 20, 310, '<span class="region-l">Hardware</span>', { w: 760, h: 76, cls: 'tos-band' }) +
        L.i('app', 40, 40, '<div class="hd">python app · pid 4127</div><div class="field"><i>msg</i><b id="tos-k-msgv">–</b></div><div class="field"><i>n</i><b id="tos-k-nv">–</b></div>', { w: 250, cls: 'card blue' }) +
        L.i('cnt', 320, 52, 'System calls so far: <b id="tos-k-cntv">0</b>', { w: 210, cls: 'tos-note blue' }) +
        L.i('mode', 560, 40, '<div class="hd">CPU mode</div><span class="tos-big" id="tos-k-modev">user</span>', { w: 200, cls: 'card green' }) +
        L.i('fs', 40, 186, '<div class="hd">file system</div><small id="tos-k-fsv">paths, permissions</small>', { w: 160, cls: 'card gray' }) +
        L.i('mm', 210, 186, '<div class="hd">memory</div><small id="tos-k-mmv">page cache</small>', { w: 150, cls: 'card gray' }) +
        L.i('dr', 370, 186, '<div class="hd">drivers</div><small>disk, network</small>', { w: 150, cls: 'card gray' }) +
        L.i('fd', 560, 166, '<div class="hd">fd table · pid 4127</div><div class="tos-rows" id="tos-k-fdv"></div>', { w: 200, cls: 'card purple' }) +
        L.i('cost', 40, 256, 'Each switch costs far more than a function call, so batch small writes.', { w: 480, cls: 'tos-note amber' }) +
        L.i('cpu', 90, 336, 'CPU', { w: 150, h: 38, cls: 'tos-cell blue' }) +
        L.i('ram', 325, 336, 'RAM', { w: 150, h: 38, cls: 'tos-cell blue' }) +
        L.i('dsk', 560, 336, 'disk (SSD)', { w: 150, h: 38, cls: 'tos-cell blue' }) +
        moral(L, 'User mode asks, kernel mode does: files, network and processes all go through system calls.'),
      steps: [
        { code: 'import os', say: 'Three layers: your program in <b>user space</b>, the <b>kernel</b>, and the <b>hardware</b>. Only the kernel may touch the hardware directly.',
          run: function (a) { L.paint(a, BASE); set(a, {}); }, wait: 3600 },
        { code: 'msg = b"', say: 'Building a message is plain user-mode work: the bytes sit in the program\'s own memory. No kernel needed, so it is fast.',
          run: function (a) { L.paint(a, BASE); set(a, { msg: 1 }); a.flash(L.id('app')); }, wait: 3200 },
        { code: ['flags =', 'fd = os.open'], say: '<b>open()</b> is a system call. The CPU traps into <b>kernel mode</b>, and the file system checks the path and the permissions.',
          run: function (a) { L.paint(a, BASE); set(a, { msg: 1, cnt: 1, kernel: 1, fs: 1, glow: 'fs' }); a.send(L.id('app'), L.id('fs'), 'open()'); }, wait: 3600 },
        { code: 'fd = os.open', say: 'The kernel answers with a <b>file descriptor</b>, a small number. 0, 1 and 2 are already stdin, stdout and stderr, so the lowest free one is <b>3</b>.',
          run: function (a) { L.paint(a, BASE + ' fd'); set(a, { msg: 1, cnt: 1, fs: 1, fd: 1 }); a.send(L.id('fs'), L.id('app'), 'fd = 3'); a.flash(L.id('fd')); }, wait: 3800 },
        { code: 'n = os.write', say: '<b>write()</b> copies the 21 bytes into the kernel. They land in the <b>page cache</b> in RAM; the disk driver writes them out a little later.',
          run: function (a) {
            L.paint(a, BASE + ' fd'); set(a, { msg: 1, cnt: 2, kernel: 1, fs: 1, fd: 1, mm: 1, glow: 'mm' });
            a.send(L.id('app'), L.id('mm'), 'write(3, 21 B)');
            a.later(900, function () { a.send(L.id('mm'), L.id('dsk'), 'flush'); });
          }, wait: 3800 },
        { code: ['n = os.write', 'print('], say: 'Control returns to <b>user mode</b> with the result: <b>n = 21</b> bytes written. The program never saw the disk.',
          run: function (a) { L.paint(a, BASE + ' fd'); set(a, { msg: 1, n: 21, cnt: 2, fs: 1, fd: 1, mm: 1 }); a.flash(L.id('nv')); }, wait: 3200 },
        { code: 'os.close(fd)', say: '<b>close()</b> is system call number three. The kernel frees slot 3, so the next open() can reuse the number.',
          run: function (a) { L.paint(a, BASE + ' fd'); set(a, { msg: 1, n: 21, cnt: 3, fs: 1, fd: 'closed', mm: 1 }); a.send(L.id('app'), L.id('fd'), 'close(3)'); }, wait: 3400 },
        { code: 'print(', say: 'Every switch into the kernel and back costs far more than a normal function call. That is why libraries <b>buffer</b> output and write it in big pieces.',
          run: function (a) { L.paint(a, BASE + ' fd cost'); set(a, { msg: 1, n: 21, cnt: 3, fs: 1, fd: 'closed', mm: 1 }); }, wait: 3800 },
        { code: 'print(', say: 'The takeaway: <b>user mode asks, kernel mode does</b>. Files, network, memory and processes all go through system calls.',
          run: function (a) { L.paint(a, BASE + ' fd cost moral'); set(a, { msg: 1, n: 21, cnt: 3, fs: 1, fd: 'closed', mm: 1 }); }, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 2. Process states ======================= */
  /* state key, x, y of each state box */
  var PS = { nw: [30, 66], rd: [200, 66], rn: [420, 66], wt: [310, 196], dn: [630, 66] };
  var P_PATH = ['nw', 'rd', 'rn', 'rd', 'rn', 'wt', 'rd', 'rn', 'dn'];
  if (P_PATH.length !== 9 || P_PATH.filter(function (s) { return s === 'rn'; }).length !== 3) throw new Error('os-process: data drifted');
  (function () {
    var L = lesson('tos-p-');
    var NAMES = { nw: 'new', rd: 'ready', rn: 'running', wt: 'waiting', dn: 'terminated' };
    var BASE = 'nw rd rn wt dn w1 w2 w3 w4 w5 w6 l1 l2 l3 l4 l5 l6 pcb cpu dsk hist';
    /* k = how far along P_PATH we are; cpu / disk text for the two resource cards */
    var set = function (a, k, cpu, dsk, extra) {
      var cur = P_PATH[k];
      Object.keys(PS).forEach(function (s) { L.tone(a, s, s === cur ? (s === 'wt' ? 'amber' : s === 'dn' ? 'gray' : 'green') : 'gray'); L.glow(a, s, s === cur); });
      L.put(a, 'stv', NAMES[cur]);
      L.put(a, 'cpuv', cpu === 412 ? 'pid 412' : cpu === 77 ? 'pid 77 · editor' : 'idle');
      L.tone(a, 'cpu', cpu === 412 ? 'green' : 'gray');
      L.put(a, 'dskv', dsk ? 'reading for 412' : 'idle');
      L.tone(a, 'dsk', dsk ? 'amber' : 'gray');
      L.put(a, 'histv', P_PATH.slice(0, k + 1).map(function (s) { return NAMES[s]; }).join(' → '));
      L.put(a, 'exv', extra || '–');
    };
    var box = function (k, label) { return L.i(k, PS[k][0], PS[k][1], label, { w: 120, cls: 'card gray tos-st' }); };
    S.push(fin({
      level: 'core', id: 'os-process', title: 'Processes and Their States', pillar: 'Processes', file: 'states.py',
      tag: 'A <b>process</b> is a running program plus everything the kernel tracks about it. It moves between <b>ready</b>, <b>running</b> and <b>waiting</b> many times a second.',
      code: [
        '# five states of a process (simplified)',
        'p = {"pid": 412, "state": "new"}',
        'def move(p, to, why):',
        '    print(p["pid"], p["state"], "->", to)',
        '    p["state"] = to',
        'move(p, "ready", "admitted")',
        'move(p, "running", "dispatched")',
        'move(p, "ready", "timer interrupt")',
        'move(p, "running", "dispatched again")',
        'move(p, "waiting", "read() on disk")',
        'move(p, "ready", "disk interrupt")',
        'move(p, "running", "dispatched last")',
        'move(p, "done", "exit(0)")'
      ].join('\n'),
      html:
        svg(
          L.w('w1', 'M 150 96 L 198 96') + L.w('w2', 'M 320 104 L 418 104') +
          L.w('w3', 'M 470 64 Q 370 14 270 64') + L.w('w4', 'M 470 124 L 410 194') +
          L.w('w5', 'M 320 196 L 272 126') + L.w('w6', 'M 540 96 L 628 96')) +
        box('nw', 'new') + box('rd', 'ready') + box('rn', 'running') + box('wt', 'waiting') + box('dn', 'terminated') +
        L.i('l1', 152, 58, 'admit', { cls: 'tos-lbl' }) + L.i('l2', 332, 110, 'dispatch', { cls: 'tos-lbl' }) +
        L.i('l3', 300, 18, 'timer interrupt', { cls: 'tos-lbl' }) + L.i('l4', 448, 160, 'I/O request', { cls: 'tos-lbl' }) +
        L.i('l5', 196, 160, 'I/O done', { cls: 'tos-lbl' }) + L.i('l6', 566, 58, 'exit', { cls: 'tos-lbl' }) +
        L.i('pcb', 590, 166, '<div class="hd">PCB · pid 412</div><div class="tos-rows"><div><i>state</i><b id="tos-p-stv">new</b></div>' +
          '<div><i>registers</i><span>saved</span></div><div><i>memory map</i><span>pages</span></div><div><i>open files</i><span>0 1 2</span></div>' +
          '<div><i>note</i><span id="tos-p-exv">–</span></div></div>', { w: 190, cls: 'card purple' }) +
        L.i('cpu', 30, 270, '<div class="hd">CPU core 0</div><b id="tos-p-cpuv">idle</b>', { w: 250, cls: 'card gray' }) +
        L.i('dsk', 300, 270, '<div class="hd">disk</div><b id="tos-p-dskv">idle</b>', { w: 250, cls: 'card gray' }) +
        L.i('hist', 30, 350, '<span class="tos-lbl" id="tos-p-histv">new</span>', { w: 740 }) +
        moral(L, 'Ready waits for a CPU, waiting waits for I/O: the scheduler only picks from ready.'),
      steps: [
        { code: 'p = {', say: 'The kernel keeps a <b>process control block</b> (PCB) for every process: its id, state, saved registers, memory map and open files. Pid 412 starts in <b>new</b>.',
          run: function (a) { L.paint(a, BASE); set(a, 0, 0, 0); a.flash(L.id('pcb')); }, wait: 3800 },
        { code: 'admitted', say: 'Once loaded into memory it is <b>ready</b>: it could run right now and only waits for a free CPU core.',
          run: function (a) { L.paint(a, BASE); set(a, 1, 77, 0); }, wait: 3200 },
        { code: '"dispatched")', say: 'The scheduler <b>dispatches</b> it: its saved registers are loaded into the core and it runs.',
          run: function (a) { L.paint(a, BASE); set(a, 2, 412, 0); a.flash(L.id('cpu')); }, wait: 3200 },
        { code: 'timer interrupt', say: 'A <b>timer interrupt</b> fires when its time slice is used up. The kernel saves its registers and puts it back in <b>ready</b>; another process gets the core.',
          run: function (a) { L.paint(a, BASE); set(a, 3, 77, 0); a.flash(L.id('w3')); }, wait: 3800 },
        { code: 'dispatched again', say: 'Later it is picked again. This save-and-restore is a <b>context switch</b>: invisible to the program, but not free.',
          run: function (a) { L.paint(a, BASE); set(a, 4, 412, 0); }, wait: 3400 },
        { code: 'read() on disk', say: 'It calls <b>read()</b> on a file. Disks are slow, so instead of spinning it moves to <b>waiting</b> and the core runs someone else.',
          run: function (a) { L.paint(a, BASE); set(a, 5, 77, 1); a.send(L.id('rn'), L.id('dsk'), 'read()'); }, wait: 3800 },
        { code: 'disk interrupt', say: 'The disk finishes and raises an interrupt. Pid 412 goes back to <b>ready</b>, not straight to running: it must wait its turn.',
          run: function (a) { L.paint(a, BASE); set(a, 6, 77, 0); a.send(L.id('dsk'), L.id('rd'), 'done'); }, wait: 3600 },
        { code: ['dispatched last', 'exit(0)'], say: 'It runs once more and calls <b>exit(0)</b>. It stays a <b>zombie</b>, holding only its exit code, until the parent collects it with wait().',
          run: function (a) { L.paint(a, BASE); set(a, 8, 0, 0, 'zombie until wait()'); }, wait: 4000 },
        { code: 'exit(0)', say: '<b>Ready</b> waits for a CPU, <b>waiting</b> waits for I/O. The scheduler only ever picks from the ready queue.',
          run: function (a) { L.paint(a, BASE + ' moral'); set(a, 8, 0, 0, 'zombie until wait()'); }, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 3. Threads vs processes ======================= */
  var T_N = 3, T_EACH = 1000, T_TOTAL = T_N * T_EACH;
  if (T_TOTAL !== 3000) throw new Error('os-threads: data drifted');
  (function () {
    var L = lesson('tos-t-');
    var TWO = 'pa pb pac pah pas pbc pbh pbs';
    var ONE = 'one cd hp lock t0 t1 t2';
    var set = function (a, o) {
      L.put(a, 'hitsv', String(o.hits || 0));
      L.tone(a, 'hp', o.hits === T_TOTAL ? 'green' : 'blue');
      L.put(a, 'lockv', o.lock ? 'held by T' + o.lock : 'free');
      L.tone(a, 'lock', o.lock ? 'amber' : 'gray');
      for (var k = 0; k < T_N; k++) {
        L.put(a, 't' + k + 'v', String(o.local || 0));
        L.glow(a, 't' + k, o.lock === k + 1);
      }
    };
    var proc = function (k, x, name) {
      return L.i(k, x, 30, '<span class="region-l">' + name + '</span>', { w: 340, h: 230, cls: 'tos-band' }) +
        L.i(k + 'c', x + 20, 70, 'code', { w: 300, h: 40, cls: 'tos-cell blue' }) +
        L.i(k + 'h', x + 20, 122, 'heap', { w: 300, h: 40, cls: 'tos-cell blue' }) +
        L.i(k + 's', x + 20, 174, 'stack', { w: 300, h: 40, cls: 'tos-cell purple' });
    };
    var thr = function (k, x) {
      return L.i('t' + k, x, 196, '<div class="hd">thread T' + (k + 1) + '</div><div class="field"><i>stack: local</i><b id="tos-t-t' + k + 'v">0</b></div>' +
        '<div class="field"><i>own</i><span>pc · registers</span></div>', { w: 210, cls: 'card purple' });
    };
    S.push(fin({
      level: 'core', id: 'os-threads', title: 'Threads vs Processes', pillar: 'Threads', file: 'threads.py',
      tag: 'Processes get <b>separate memory</b>; threads inside one process <b>share</b> it. Sharing makes threads cheap and fast to talk, and also easy to break.',
      code: [
        'import threading',
        'hits = 0       # shared, in the heap',
        'lock = threading.Lock()',
        'def worker(n):',
        '    global hits',
        '    local = 0  # private, on this stack',
        '    for _ in range(n):',
        '        local += 1',
        '    with lock: # one thread at a time',
        '        hits += local',
        'ts = [threading.Thread(target=worker,',
        '                       args=(1000,))',
        '      for _ in range(3)]',
        'for t in ts: t.start()',
        'for t in ts: t.join()',
        'print(hits)    # 3000'
      ].join('\n'),
      html:
        svg(L.w('pipe', 'M 382 145 L 428 145', { cls: 'dashed' })) +
        proc('pa', 40, 'process A · pid 501') + proc('pb', 420, 'process B · pid 502') +
        L.i('pl', 250, 276, 'Processes talk only through the kernel: a pipe, a socket or a file.', { w: 300, cls: 'tos-note gray' }) +
        L.i('one', 30, 20, '<span class="region-l">one process · pid 610 · three threads</span>', { w: 740, h: 330, cls: 'tos-band' }) +
        L.i('cd', 50, 56, '<div class="hd">code</div><small>worker()</small>', { w: 210, cls: 'card blue' }) +
        L.i('hp', 295, 56, '<div class="hd">heap (shared)</div><div class="field"><i>hits</i><b id="tos-t-hitsv">0</b></div>', { w: 210, cls: 'card blue' }) +
        L.i('lock', 540, 56, '<div class="hd">lock</div><b id="tos-t-lockv">free</b>', { w: 210, cls: 'card gray' }) +
        thr(0, 50) + thr(1, 295) + thr(2, 540) +
        L.i('tbl', 60, 40, '<div class="hd">processes vs threads</div><div class="tos-grid3">' +
          '<i></i><b>processes</b><b>threads</b>' +
          '<i>memory</i><span>separate</span><span>shared</span>' +
          '<i>create / switch</i><span>heavier</span><span>lighter</span>' +
          '<i>one crashes</i><span>others live</span><span>all die</span>' +
          '<i>talk through</i><span>kernel (pipe)</span><span>variables + locks</span></div>', { w: 680, cls: 'card gray' }) +
        L.i('gil', 60, 296, 'In standard CPython the <b>GIL</b> lets one thread run Python code at a time: threads suit waiting on I/O; for CPU-heavy work use processes.', { w: 680, cls: 'tos-note amber' }) +
        moral(L, 'Threads share memory, processes do not: share less, lock what you share.'),
      steps: [
        { code: 'import threading', say: 'Two <b>processes</b> each get their own address space: code, heap and stack. A bug in A cannot overwrite B\'s memory.',
          run: function (a) { L.paint(a, TWO); set(a, {}); }, wait: 3600 },
        { code: 'import threading', say: 'The price of that safety: to share data, processes must go <b>through the kernel</b>, with a pipe, a socket or a file.',
          run: function (a) { L.paint(a, TWO + ' pipe pl'); set(a, {}); a.send(L.id('pas'), L.id('pbs'), 'bytes'); }, wait: 3600 },
        { code: 'hits = 0', say: 'Now <b>one process with three threads</b>. They share the same code and the same heap, so <b>hits</b> is one variable seen by all.',
          run: function (a) { L.paint(a, ONE); set(a, {}); a.flash(L.id('hp')); }, wait: 3600 },
        { code: 'local = 0', say: 'Each thread has its <b>own stack</b> and its own registers and program counter. <b>local</b> lives on that stack: private to one thread.',
          run: function (a) { L.paint(a, ONE); set(a, {}); a.flash(L.id('t0') + ' ' + L.id('t1') + ' ' + L.id('t2')); }, wait: 3600 },
        { code: ['for t in ts: t.start()', 'local += 1'], say: 'Started, each thread counts to <b>1,000</b> in its private variable. No lock is needed for that: nobody else can see it.',
          run: function (a) { L.paint(a, ONE); set(a, { local: T_EACH }); }, wait: 3400 },
        { code: ['with lock:', 'hits += local'], say: 'To add into the shared <b>hits</b>, each thread takes the <b>lock</b> in turn: 1,000, then 2,000, then 3,000.',
          run: function (a) {
            L.paint(a, ONE); set(a, { local: T_EACH, hits: T_TOTAL });
            if (a.instant) return;
            set(a, { local: T_EACH, hits: T_EACH, lock: 1 });
            a.later(1000, function () { set(a, { local: T_EACH, hits: 2 * T_EACH, lock: 2 }); });
            a.later(2000, function () { set(a, { local: T_EACH, hits: T_TOTAL, lock: 3 }); });
            a.later(3000, function () { set(a, { local: T_EACH, hits: T_TOTAL }); });
          }, wait: 4000 },
        { code: ['for t in ts: t.join()', 'print(hits)'], say: '<b>join()</b> waits for all three. The result is exactly <b>3,000</b>, every time, because every shared update was locked.',
          run: function (a) { L.paint(a, ONE); set(a, { local: T_EACH, hits: T_TOTAL }); a.flash(L.id('hitsv')); }, wait: 3400 },
        { code: 'print(hits)', say: 'Side by side: threads are lighter and share data easily; processes are isolated, so one crash does not take the others down.',
          run: function (a) { L.paint(a, 'tbl'); set(a, { local: T_EACH, hits: T_TOTAL }); }, wait: 4000 },
        { code: 'print(hits)', say: 'A Python detail: in standard CPython the <b>GIL</b> runs one thread\'s Python code at a time. Threads help I/O-bound work; use processes for CPU-heavy work.',
          run: function (a) { L.paint(a, 'tbl gil moral'); set(a, { local: T_EACH, hits: T_TOTAL }); }, wait: 4200 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'os-kernel': {
      facts: [['Kernel', 'The core of the OS; runs in a privileged CPU mode and owns the hardware'],
        ['User mode / kernel mode', 'CPU privilege levels; user code cannot run privileged instructions or touch devices'],
        ['System call', 'A controlled entry into the kernel (open, read, write, fork, mmap …)'],
        ['File descriptor', 'A small per-process number that names an open file, pipe or socket']],
      pitfalls: ['Thinking a write() has reached the disk: it usually sits in the page cache first.',
        'Making one system call per byte or per line; buffering cuts thousands of calls to a few.',
        'Forgetting that 0, 1 and 2 are taken, then being surprised that the first new descriptor is 3.'],
      uses: ['Tracing a slow program with strace (Linux) to see which system calls it makes and how long they take.',
        'Explaining why containers share the host kernel: they are processes, not separate kernels.'],
      interview: [{ q: 'What happens when a program calls read()?', a: 'The C library issues a system call; the CPU traps into kernel mode; the kernel checks the descriptor, copies data from the page cache (or starts disk I/O and blocks the caller), then returns to user mode with a byte count.' },
        { q: 'Why can\'t user programs access hardware directly?', a: 'Isolation and safety: the kernel enforces permissions and shares devices fairly. The CPU blocks privileged instructions in user mode.' }]
    },
    'os-process': {
      facts: [['PCB', 'Process control block: id, state, saved registers, memory map, open files, scheduling data'],
        ['Context switch', 'Saving one task\'s CPU state and loading another\'s'],
        ['Preemption', 'The kernel takes the CPU away on a timer interrupt, so no process can hog it'],
        ['Zombie', 'A finished process whose exit code the parent has not collected yet']],
      pitfalls: ['Confusing waiting (needs I/O) with ready (needs only a CPU).',
        'Parents that never call wait(), leaving zombies that fill the process table.',
        'Reading a high load average as "CPU busy": on Linux it also counts tasks stuck in uninterruptible I/O waits.'],
      uses: ['Reading the STAT column of ps (R running/runnable, S sleeping, D uninterruptible, Z zombie).',
        'Diagnosing a "hung" service by checking whether its threads are running or blocked on I/O.'],
      interview: [{ q: 'Why does a woken process go to ready rather than running?', a: 'The CPU may be busy with another task; the scheduler decides who runs next, so the woken process joins the ready queue.' },
        { q: 'What is a zombie process?', a: 'A process that has exited but whose parent has not yet read its exit status with wait(); only a small entry remains.' }]
    },
    'os-threads': {
      facts: [['Thread', 'A path of execution with its own stack, registers and program counter'],
        ['Shared', 'Threads of one process share code, heap, globals and open files'],
        ['GIL', 'CPython\'s global interpreter lock: one thread runs Python bytecode at a time (standard build)'],
        ['multiprocessing', 'Python module that runs work in separate processes to use several cores']],
      pitfalls: ['Updating shared data from threads without a lock.',
        'Expecting CPU-bound Python threads to use all cores on standard CPython.',
        'Starting a thread per request with no limit; use a pool.'],
      uses: ['A web server handling many slow network clients with a thread pool.',
        'Splitting CPU-heavy image processing across processes, one per core.'],
      interview: [{ q: 'When would you choose processes over threads?', a: 'When you need isolation (a crash must not kill the rest), CPU parallelism under a GIL, or different privileges. Threads win when tasks share lots of data and mostly wait on I/O.' },
        { q: 'What do threads in one process not share?', a: 'Their stacks, registers and program counters (and thread-local storage).' }]
    }
  });
})();
