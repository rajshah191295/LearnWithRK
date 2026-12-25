/* Operating Systems track: Intermediate lessons (level 'mid'): CPU scheduling, virtual memory, page replacement.
 * Stage is 800 x 450 px. Steps name their code lines by text (step.code -> step.line, see fin()).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * All numbers on stage are computed from the fixed data below; a check throws if they drift.
 * Every class and id starts with tos- (CSS: core.css + intermediate.css). Figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var WTONES = 'tos-hot tos-okw tos-badw';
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
      wc: function (a, s, c) { var ids = full(s).join(' '); a.rm(ids, WTONES); if (c) a.add(ids, c); },
      put: function (a, k, html) { a.text(p + k, html); }
    };
  };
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
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var S = [];

  /* ======================= 4. CPU scheduling ======================= */
  var JOBS = [['A', 8, 'blue'], ['B', 4, 'purple'], ['C', 2, 'green']];
  var Q = 2;
  /* each schedule: list of [job index, start, end] */
  var fcfsOf = function (order) {
    var t = 0;
    return order.map(function (j) { var seg = [j, t, t + JOBS[j][1]]; t += JOBS[j][1]; return seg; });
  };
  var SCH_FCFS = fcfsOf([0, 1, 2]);
  var SCH_SJF = fcfsOf([0, 1, 2].sort(function (x, y) { return JOBS[x][1] - JOBS[y][1]; }));
  var SCH_RR = (function () {
    var left = JOBS.map(function (j) { return j[1]; }), q = [0, 1, 2], t = 0, out = [];
    while (q.length) {
      var j = q.shift(), run = Math.min(Q, left[j]);
      out.push([j, t, t + run]); t += run; left[j] -= run;
      if (left[j]) q.push(j);
    }
    return out;
  })();
  var finish = function (sch) { var f = [0, 0, 0]; sch.forEach(function (s) { f[s[0]] = Math.max(f[s[0]], s[2]); }); return f; };
  var firstRun = function (sch) { var f = [-1, -1, -1]; sch.forEach(function (s) { if (f[s[0]] < 0) f[s[0]] = s[1]; }); return f; };
  var waits = function (sch) { return finish(sch).map(function (t, j) { return t - JOBS[j][1]; }); };
  var avg = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0) / xs.length; };
  var W_F = waits(SCH_FCFS), W_S = waits(SCH_SJF), W_R = waits(SCH_RR), R_R = firstRun(SCH_RR);
  if (W_F.join() !== '0,8,12' || W_S.join() !== '6,2,0' || W_R.join() !== '6,6,4' || SCH_RR.length !== 7 ||
    avg(W_F).toFixed(2) !== '6.67' || avg(W_S).toFixed(2) !== '2.67' || avg(W_R).toFixed(2) !== '5.33' ||
    R_R.join() !== '0,2,4' || finish(SCH_RR)[0] !== 14) throw new Error('os-scheduling: data drifted');
  (function () {
    var L = lesson('tos-s-');
    var X0 = 130, SC = 34, ROWS = [['f', SCH_FCFS, W_F, 98], ['s', SCH_SJF, W_S, 168], ['r', SCH_RR, W_R, 238]];
    var segIds = function (r) { var row = ROWS[r]; return row[1].map(function (_, k) { return row[0] + k; }).join(' '); };
    var waitTxt = function (w) { return JOBS.map(function (j, k) { return j[0] + ' ' + w[k]; }).join(' · '); };
    var html = '';
    JOBS.forEach(function (j, k) {
      html += L.i('q' + k, 200 + k * 112, 22, j[0] + ' · ' + j[1] + ' ms', { w: 100, h: 34, cls: 'tos-cell ' + j[2] });
    });
    html += L.i('ql', 20, 32, 'ready queue, t = 0', { cls: 'tos-lbl' });
    ROWS.forEach(function (row) {
      html += L.i(row[0] + 'l', 20, row[3] + 7, row[0] === 'f' ? 'FCFS' : row[0] === 's' ? 'SJF' : 'Round robin q = 2', { w: 106, cls: 'tos-lbl' });
      row[1].forEach(function (s, k) {
        html += L.i(row[0] + k, X0 + s[1] * SC, row[3], JOBS[s[0]][0], { w: (s[2] - s[1]) * SC - 2, cls: 'tos-seg ' + JOBS[s[0]][2] });
      });
      html += L.i(row[0] + 'v', 628, row[3] - 8, '<b>avg wait ' + avg(row[2]).toFixed(2) + ' ms</b><br><small>' + waitTxt(row[2]) + '</small>', { w: 160, cls: 'tos-note gray' });
    });
    var axis = '';
    for (var t = 0; t <= 14; t += 2) axis += '<span class="tos-axis" style="position:absolute;left:' + (t * SC - 10) + 'px;top:8px;width:20px">' + t + '</span><i class="tos-tick" style="left:' + (t * SC) + 'px"></i>';
    html += L.i('ax', X0, 280, axis + '<span class="tos-axis" style="position:absolute;left:' + (14 * SC + 16) + 'px;top:8px">ms</span>', { w: 14 * SC, h: 24, style: 'border-top:1.5px solid var(--line-strong)' });
    html += L.i('nt', 20, 330, '<span id="tos-s-ntv"></span>', { w: 760, cls: 'tos-note amber' });
    html += moral(L, 'No scheduler wins everywhere: SJF minimises waiting, round robin keeps everyone responsive.');
    var BASE = 'q0 q1 q2 ql fl sl rl ax';
    var note = function (a, txt) { L.put(a, 'ntv', txt); };
    var reveal = function (a, r) {
      var ids = segIds(r).split(' ');
      if (a.instant) return;
      a.hide(ids.map(L.id).join(' '));
      ids.forEach(function (id, k) { a.later(350 * (k + 1), function () { a.show(L.id(id)); }); });
    };
    S.push(fin({
      level: 'mid', id: 'os-scheduling', title: 'CPU Scheduling: FCFS, SJF and Round Robin', pillar: 'Scheduling', file: 'schedule.py',
      tag: 'When several processes are ready, the <b>scheduler</b> decides who runs. The same three jobs wait very different times under <b>FCFS</b>, <b>SJF</b> and <b>round robin</b>.',
      code: [
        'JOBS = [("A", 8), ("B", 4), ("C", 2)]',
        '# CPU burst in ms; all arrive at t = 0',
        'def fcfs(jobs):',
        '    t, wait = 0, {}',
        '    for name, burst in jobs:',
        '        wait[name] = t',
        '        t += burst',
        '    return wait',
        'def sjf(jobs):',
        '    jobs = sorted(jobs, key=lambda j: j[1])',
        '    return fcfs(jobs)',
        'def rr(jobs, q=2):',
        '    left, t, done = dict(jobs), 0, {}',
        '    queue = [n for n, _ in jobs]',
        '    while queue:',
        '        n = queue.pop(0)',
        '        run = min(q, left[n])',
        '        t += run; left[n] -= run',
        '        if left[n]: queue.append(n)',
        '        else: done[n] = t',
        '    return {n: done[n]-b for n, b in jobs}',
        'for f in (fcfs, sjf, rr):',
        '    w = f(JOBS)',
        '    avg = sum(w.values()) / len(w)',
        '    print(f.__name__, w, round(avg, 2))'
      ].join('\n'),
      html: html,
      steps: [
        { code: ['JOBS =', '# CPU burst'], say: 'Three jobs are ready at the same moment: <b>A</b> needs 8 ms of CPU, <b>B</b> 4 ms, <b>C</b> 2 ms. One core, so they must take turns.',
          run: function (a) { L.paint(a, BASE); }, wait: 3600 },
        { code: ['def fcfs', 'for name, burst'], say: '<b>First come, first served</b>: run each job to the end, in arrival order. Simple and fair in one sense.',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0)); reveal(a, 0); }, wait: 3400 },
        { code: 'wait[name] = t', say: 'Waits: A 0, B 8, C 12 ms, an average of <b>6.67 ms</b>. Tiny C waits behind long A: the <b>convoy effect</b>.',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv nt'); note(a, 'Convoy effect: the 2 ms job waits 12 ms behind the 8 ms job.'); }, wait: 3800 },
        { code: ['def sjf', 'sorted('], say: '<b>Shortest job first</b>: C, then B, then A. Waits 0, 2 and 6 ms: average <b>2.67 ms</b>, the lowest possible when all arrive together.',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv'); reveal(a, 1); }, wait: 4000 },
        { code: 'sorted(', say: 'The catch: the OS <b>cannot know</b> burst lengths in advance, and a stream of short jobs can <b>starve</b> a long one forever.',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv nt'); note(a, 'Real schedulers can only estimate bursts, for example from past behaviour.'); }, wait: 3800 },
        { code: ['def rr', 'run = min(q', 'queue.append(n)'], say: '<b>Round robin</b> gives each job a <b>2 ms</b> slice, then sends it to the back of the queue: A B C A B A A.',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv ' + segIds(2)); reveal(a, 2); }, wait: 4000 },
        { code: 'done[n]-b', say: 'Average wait is <b>5.33 ms</b>, but every job starts within 4 ms: first runs at 0, 2 and 4. That quick <b>response</b> is what makes a desktop feel alive.',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv ' + segIds(2) + ' rv nt'); note(a, 'First run: A at 0 ms, B at 2 ms, C at 4 ms (average 2 ms).'); }, wait: 4200 },
        { code: 'def rr(jobs, q=2)', say: 'The slice size matters. Too small and the CPU wastes time on <b>context switches</b>; too large and round robin turns back into FCFS.',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv ' + segIds(2) + ' rv nt'); note(a, 'Each switch saves and loads registers and cools the CPU caches.'); }, wait: 3800 },
        { code: ['for f in', 'print(f.__name__'], say: 'Real kernels mix these ideas. Linux shares CPU time fairly by weight (CFS, replaced by <b>EEVDF</b> in kernel 6.6) and favours tasks that slept.',
          run: function (a) { L.paint(a, BASE + ' ' + segIds(0) + ' fv ' + segIds(1) + ' sv ' + segIds(2) + ' rv nt moral'); note(a, 'Nice values and cgroup weights let you change a task\'s share.'); }, wait: 4200 }
      ]
    }));
  })();

  /* ======================= 5. Virtual memory and paging ======================= */
  var PAGE = 4096;
  var VM_TABLE = [5, 9, 3, -1];          /* page -> frame of process A; -1 = not in RAM */
  var VM_FREE = 7, VM_B = 1;              /* the free frame; process B's page 0 */
  var tr = function (va, table) { var pg = Math.floor(va / PAGE), off = va % PAGE; return table[pg] < 0 ? -1 : table[pg] * PAGE + off; };
  var VA1 = 0x2A3C, VA2 = 0x3010;
  var hx = function (n, w) { var s = n.toString(16).toUpperCase(); while (s.length < (w || 0)) s = '0' + s; return '0x' + s; };
  if (Math.floor(VA1 / PAGE) !== 2 || VA1 % PAGE !== 0xA3C || tr(VA1, VM_TABLE) !== 0x3A3C || tr(VA2, VM_TABLE) !== -1 ||
    tr(VA2, [5, 9, 3, VM_FREE]) !== 0x7010 || PAGE !== Math.pow(2, 12)) throw new Error('os-virtual-memory: data drifted');
  (function () {
    var L = lesson('tos-v-');
    var vy = function (k) { return 100 + k * 56; };
    var fy = function (f) { return 92 + f * 30; };
    /* who uses frame f: [kind, label]; kind is a fixed key (never translated), label is display text */
    var owner = function (f, faulted, showB) {
      for (var k = 0; k < 4; k++) if (VM_TABLE[k] === f || (k === 3 && faulted && f === VM_FREE)) return [1, 'A · page ' + k];
      if (f === VM_FREE) return [0, 'free'];
      if (f === VM_B && showB) return [2, 'B · page 0'];
      return [3, 'other'];
    };
    var html = svg(
      range(3).map(function (k) { return L.w('pw' + k, 'M 190 ' + (vy(k) + 22) + ' L 278 ' + (vy(k) + 22)); }).join('') +
      L.w('pw3', 'M 190 ' + (vy(3) + 22) + ' L 278 ' + (vy(3) + 22)) +
      range(3).map(function (k) { return L.w('fw' + k, 'M 450 ' + (vy(k) + 22) + ' L 558 ' + (fy(VM_TABLE[k]) + 13)); }).join('') +
      L.w('dw', 'M 365 ' + (vy(3) + 46) + ' L 365 344') +
      L.w('fw3', 'M 450 ' + (vy(3) + 22) + ' L 558 ' + (fy(VM_FREE) + 13)));
    html += L.i('va', 20, 10, '<span class="tos-lbl">virtual</span> <span class="tos-big" id="tos-v-vav">–</span>', { w: 200, cls: 'card blue' });
    html += L.i('pg', 232, 16, '<span id="tos-v-pgv">page 2</span>', { w: 96, h: 40, cls: 'tos-cell purple' });
    html += L.i('off', 336, 16, '<span id="tos-v-offv">offset 0xA3C</span>', { w: 124, h: 40, cls: 'tos-cell amber' });
    html += L.i('pa', 470, 10, '<span class="tos-lbl">physical</span> <span class="tos-big" id="tos-v-pav">–</span>', { w: 210, cls: 'card green' });
    html += L.i('vl', 30, 76, 'process A · virtual pages', { cls: 'tos-lbl' });
    html += L.i('tl', 280, 76, 'page table (MMU)', { cls: 'tos-lbl' });
    html += L.i('rl', 560, 70, 'RAM · frames of 4 KiB', { cls: 'tos-lbl' });
    range(4).forEach(function (k) {
      html += L.i('v' + k, 30, vy(k), 'page ' + k + '<small>' + hx(k * PAGE, 4) + '–' + hx(k * PAGE + PAGE - 1, 4) + '</small>', { w: 160, h: 44, cls: 'tos-cell blue' });
      html += L.i('t' + k, 280, vy(k), '<span id="tos-v-t' + k + 'v"></span>', { w: 170, h: 44, cls: 'tos-cell gray' });
    });
    range(10).forEach(function (f) { html += L.i('f' + f, 560, fy(f), '<span id="tos-v-f' + f + 'v"></span>', { w: 220, h: 26, cls: 'tos-cell gray' }); });
    html += L.i('dk', 280, 346, 'disk (file or swap)', { w: 170, h: 36, cls: 'tos-cell gray' });
    html += L.i('tlb', 30, 340, '<b>TLB</b> cache: page 2 → frame 3', { w: 230, cls: 'tos-note green' });
    html += L.i('pb', 30, 340, '<b>process B</b>: its page 0 → frame 1', { w: 230, cls: 'tos-note purple' });
    html += moral(L, 'Every address is virtual: the MMU maps pages to frames, and the kernel fills the gaps.');
    var FR = range(10).map(function (f) { return 'f' + f; }).join(' ');
    var BASE = 'vl tl rl v0 v1 v2 v3 ' + FR;
    var TB = ' t0 t1 t2 t3 pw0 pw1 pw2 pw3 fw0 fw1 fw2';
    /* o: va (number), hot page, fault state 0 none / 1 fault / 2 loaded, showB */
    var set = function (a, o) {
      var faulted = o.fault === 2;
      L.put(a, 'vav', o.va ? hx(o.va, 4) : '–');
      var pg = o.va ? Math.floor(o.va / PAGE) : 0;
      L.put(a, 'pgv', 'page ' + pg);
      L.put(a, 'offv', 'offset ' + hx(o.va ? o.va % PAGE : 0, 3));
      var phys = o.va ? tr(o.va, faulted ? [5, 9, 3, VM_FREE] : VM_TABLE) : -1;
      L.put(a, 'pav', o.phys && phys >= 0 ? hx(phys, 4) : '–');
      range(4).forEach(function (k) {
        var f = k === 3 ? (faulted ? VM_FREE : -1) : VM_TABLE[k];
        L.put(a, 't' + k + 'v', f < 0 ? 'page 3 → on disk' : 'page ' + k + ' → frame ' + f);
        L.tone(a, 't' + k, o.hot === k ? (f < 0 ? 'red' : 'green') : (f < 0 ? 'amber' : 'gray'));
        L.tone(a, 'v' + k, o.hot === k ? 'green' : 'blue');
      });
      range(10).forEach(function (f) {
        var w = owner(f, faulted, o.showB);
        L.put(a, 'f' + f + 'v', 'frame ' + f + ' · ' + w[1]);
        L.tone(a, 'f' + f, ['gray', 'blue', 'purple', 'gray'][w[0]]);
        a.rm(L.id('f' + f), 'tos-empty'); if (w[0] === 0) a.add(L.id('f' + f), 'tos-empty');
        L.glow(a, 'f' + f, o.phys && phys >= 0 && Math.floor(phys / PAGE) === f);
      });
      L.wc(a, 'pw0 pw1 pw2 pw3 fw0 fw1 fw2 fw3', '');
      if (o.hot !== undefined) {
        L.wc(a, 'pw' + o.hot, o.hot === 3 && !faulted ? 'tos-badw' : 'tos-hot');
        if (o.hot < 3) L.wc(a, 'fw' + o.hot, 'tos-hot'); else if (faulted) L.wc(a, 'fw3', 'tos-okw');
      }
    };
    S.push(fin({
      level: 'mid', id: 'os-virtual-memory', title: 'Virtual Memory and Paging', pillar: 'Memory', file: 'paging.py',
      tag: 'Each process sees its own private addresses. The <b>MMU</b> splits every address into a <b>page</b> and an <b>offset</b> and looks the page up in a <b>page table</b>.',
      code: [
        'PAGE = 4096    # 4 KiB pages',
        'table = {0: 5, 1: 9, 2: 3}  # page->frame',
        'free = [7]     # one free frame',
        'def translate(vaddr):',
        '    page, off = divmod(vaddr, PAGE)',
        '    if page not in table:    # page fault!',
        '        table[page] = free.pop()  # load',
        '    return table[page] * PAGE + off',
        'print(hex(translate(0x2A3C)))  # 0x3a3c',
        'print(hex(translate(0x3010)))  # 0x7010'
      ].join('\n'),
      html: html,
      steps: [
        { code: 'PAGE = 4096', say: 'Process A sees four <b>virtual pages</b> of 4 KiB, one after another. Real memory is a row of <b>frames</b> of the same size, shared by everyone.',
          run: function (a) { L.paint(a, BASE); set(a, {}); }, wait: 3600 },
        { code: 'table = {', say: 'A <b>page table</b> maps each page to a frame. The frames are scattered (5, 9, 3) and page 3 is not in RAM at all.',
          run: function (a) { L.paint(a, BASE + TB); set(a, {}); }, wait: 3600 },
        { code: ['def translate', 'divmod('], say: 'The program reads address <b>0x2A3C</b>. With 4 KiB pages the low 12 bits are the offset: <b>page 2</b>, <b>offset 0xA3C</b>.',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off'); set(a, { va: VA1, hot: 2 }); a.flash(L.id('pg') + ' ' + L.id('off')); }, wait: 3800 },
        { code: 'return table[page]', say: 'The MMU looks up page 2 in the table and finds <b>frame 3</b>. This happens in hardware, on every memory access.',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off'); set(a, { va: VA1, hot: 2 }); a.flash(L.id('t2')); }, wait: 3400 },
        { code: ['return table[page]', '0x2A3C'], say: 'Physical address = frame × 4096 + offset = <b>0x3A3C</b>. The offset never changes; only the page number is swapped for a frame number.',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off pa'); set(a, { va: VA1, hot: 2, phys: 1 }); a.flash(L.id('pa')); }, wait: 3800 },
        { code: '0x2A3C', say: 'Walking the table each time would be slow, so the CPU caches recent translations in the <b>TLB</b>. The next access to page 2 skips the walk.',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off pa tlb'); set(a, { va: VA1, hot: 2, phys: 1 }); }, wait: 3600 },
        { code: ['0x3010', 'if page not in'], say: 'Now <b>0x3010</b>: page 3, which is not in RAM. The MMU raises a <b>page fault</b> and the CPU traps into the kernel.',
          run: function (a) { L.paint(a, BASE + TB + ' va pg off pa dk dw'); set(a, { va: VA2, hot: 3, fault: 1 }); a.add(L.id('t3'), 'shake'); }, wait: 3800 },
        { code: 'free.pop()', say: 'The kernel reads the page from disk into free <b>frame 7</b>, fixes the table and restarts the instruction. Result: <b>0x7010</b>. The program never noticed.',
          run: function (a) {
            a.rm(L.id('t3'), 'shake');
            L.paint(a, BASE + TB + ' fw3 va pg off pa dk dw'); set(a, { va: VA2, hot: 3, fault: 2, phys: 1 });
            a.send(L.id('dk'), L.id('f7'), 'page 3');
          }, wait: 4200 },
        { code: 'table = {', say: 'Process B has its own table: <b>its</b> page 0 lives in frame 1. Same virtual numbers, different RAM, so processes cannot see each other\'s memory.',
          run: function (a) { a.rm(L.id('t3'), 'shake'); L.paint(a, BASE + TB + ' fw3 pb'); set(a, { fault: 2, showB: 1 }); a.flash(L.id('f1')); }, wait: 4000 },
        { code: 'print(hex(translate(0x3010', say: 'The takeaway: <b>every address is virtual</b>. The MMU maps pages to frames, and the kernel loads missing pages on demand.',
          run: function (a) { a.rm(L.id('t3'), 'shake'); L.paint(a, BASE + TB + ' fw3 pb moral'); set(a, { fault: 2, showB: 1 }); }, wait: 3600 }
      ]
    }));
  })();

  /* ======================= 6. Page replacement: FIFO vs LRU ======================= */
  var REFS = [1, 2, 3, 1, 4, 1, 2, 5, 1, 2], FRAMES = 3;
  /* returns per access: { slots: [...], hit, slot } with pages kept in fixed slots */
  var simulate = function (policy) {
    var slots = [], order = [], out = [];
    REFS.forEach(function (p) {
      var at = slots.indexOf(p), hit = at >= 0, slot = at;
      if (hit) { if (policy === 'lru') { order.splice(order.indexOf(p), 1); order.push(p); } }
      else {
        if (slots.length < FRAMES) { slot = slots.length; slots.push(p); }
        else { var victim = order.shift(); slot = slots.indexOf(victim); slots[slot] = p; }
        order.push(p);
      }
      out.push({ slots: slots.slice(), hit: hit, slot: slot });
    });
    return out;
  };
  var optFaults = function () {
    var mem = [], f = 0;
    REFS.forEach(function (p, i) {
      if (mem.indexOf(p) >= 0) return;
      f++;
      if (mem.length < FRAMES) { mem.push(p); return; }
      var next = mem.map(function (m) { var j = REFS.indexOf(m, i + 1); return j < 0 ? 1e9 : j; });
      mem.splice(next.indexOf(Math.max.apply(null, next)), 1, p);
    });
    return f;
  };
  var SIM_F = simulate('fifo'), SIM_L = simulate('lru');
  var faults = function (sim) { return sim.filter(function (x) { return !x.hit; }).length; };
  if (faults(SIM_F) !== 7 || faults(SIM_L) !== 6 || optFaults() !== 5 || SIM_F[5].hit || !SIM_L[5].hit ||
    SIM_F[4].slots.join() !== '4,2,3' || SIM_L[4].slots.join() !== '1,4,3') throw new Error('os-page-replacement: data drifted');
  (function () {
    var L = lesson('tos-r-');
    var X0 = 126, DX = 56, GF = 96, GL = 226;
    var html = L.i('al', 20, 30, 'access', { w: 110, cls: 'tos-lbl' });
    REFS.forEach(function (p, c) { html += L.i('r' + c, X0 + c * DX, 22, String(p), { w: 50, h: 34, cls: 'tos-cell blue' }); });
    [['f', GF, 'FIFO'], ['l', GL, 'LRU']].forEach(function (g) {
      html += L.i(g[0] + 'lb', 20, g[1] + 10, '<b>' + g[2] + '</b><br><span id="tos-r-' + g[0] + 'cnt">faults: 0</span>', { w: 110, cls: 'tos-lbl' });
      REFS.forEach(function (_, c) {
        for (var r = 0; r < FRAMES; r++) html += L.i(g[0] + r + '_' + c, X0 + c * DX, g[1] + r * 30, '', { w: 50, h: 26, cls: 'tos-cell gray' });
        html += L.i(g[0] + 'm' + c, X0 + c * DX, g[1] + 92, '', { w: 50, cls: 'tos-axis' });
      });
    });
    html += L.i('nt', 20, 340, '<span id="tos-r-ntv"></span>', { w: 760, cls: 'tos-note amber' });
    html += moral(L, 'Keep what you will use soon: recent use is the best cheap guess.');
    var colIds = function (c) {
      var ids = ['r' + c];
      ['f', 'l'].forEach(function (g) { for (var r = 0; r < FRAMES; r++) ids.push(g + r + '_' + c); ids.push(g + 'm' + c); });
      return ids;
    };
    var upTo = function (n) { var ids = []; for (var c = 0; c < n; c++) ids = ids.concat(colIds(c)); return ids.join(' '); };
    var REFROW = range(REFS.length).map(function (c) { return 'r' + c; }).join(' ');
    /* fill all columns < n; mark column `hot` */
    var set = function (a, n, hot) {
      [['f', SIM_F], ['l', SIM_L]].forEach(function (g) {
        var cnt = 0;
        g[1].forEach(function (x, c) {
          if (c < n && !x.hit) cnt++;
          for (var r = 0; r < FRAMES; r++) {
            var id = g[0] + r + '_' + c, v = x.slots[r];
            L.put(a, id, v === undefined ? '' : String(v));
            L.tone(a, id, r === x.slot ? (x.hit ? 'green' : 'red') : 'gray');
            a.rm(L.id(id), 'tos-empty'); if (v === undefined) a.add(L.id(id), 'tos-empty');
          }
          L.put(a, g[0] + 'm' + c, x.hit ? 'hit' : 'fault');
          L.tone(a, g[0] + 'm' + c, x.hit ? 'green' : 'red');
        });
        L.put(a, g[0] + 'cnt', 'faults: ' + cnt);
      });
      range(REFS.length).forEach(function (c) { L.glow(a, 'r' + c, hot !== undefined && hot.indexOf(c) >= 0); L.tone(a, 'r' + c, c < n ? 'blue' : 'gray'); });
    };
    var note = function (a, t) { L.put(a, 'ntv', t); };
    var BASE = 'al flb llb ' + REFROW;
    S.push(fin({
      level: 'mid', id: 'os-page-replacement', title: 'Page Faults and Replacement: FIFO vs LRU', pillar: 'Memory', file: 'replace.py',
      tag: 'When RAM is full and a missing page is needed, the kernel must <b>evict</b> one. Which one it picks decides how many slow <b>page faults</b> follow.',
      code: [
        'REFS = [1, 2, 3, 1, 4, 1, 2, 5, 1, 2]',
        'FRAMES = 3',
        'def fifo(refs):',
        '    mem, faults = [], 0',
        '    for p in refs:',
        '        if p in mem: continue',
        '        faults += 1',
        '        if len(mem) == FRAMES:',
        '            mem.pop(0)  # oldest arrival',
        '        mem.append(p)',
        '    return faults',
        'def lru(refs):',
        '    mem, faults = [], 0',
        '    for p in refs:',
        '        if p in mem: mem.remove(p)  # hit',
        '        else:',
        '            faults += 1',
        '            if len(mem) == FRAMES:',
        '                mem.pop(0)  # least recent',
        '        mem.append(p)   # now most recent',
        '    return faults',
        'print(fifo(REFS), lru(REFS))   # 7 6'
      ].join('\n'),
      html: html,
      steps: [
        { code: ['REFS =', 'FRAMES = 3'], say: 'A process touches pages in this order, and it may keep only <b>3 frames</b> in RAM. Every miss is a page fault: a slow trip to disk.',
          run: function (a) { L.paint(a, BASE); set(a, 0); }, wait: 3600 },
        { code: ['faults += 1', 'mem.append(p)'], say: 'The first three accesses always miss: RAM starts empty. These are <b>compulsory</b> faults for both policies.',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(3)); set(a, 3, [0, 1, 2]); }, wait: 3400 },
        { code: 'if p in mem', say: 'Page 1 again: it is in RAM, a <b>hit</b> for both. LRU notes that 1 is now the most recently used page.',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(4)); set(a, 4, [3]); }, wait: 3400 },
        { code: ['oldest arrival', 'least recent'], say: 'Page 4, RAM full. <b>FIFO</b> evicts 1, the oldest arrival. <b>LRU</b> evicts 2, the page unused for longest.',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(5)); set(a, 5, [4]); }, wait: 4000 },
        { code: 'if p in mem: mem.remove(p)', say: 'Page 1 once more. FIFO just threw it out, so it <b>faults</b>; LRU kept it, so it <b>hits</b>. Busy pages stay busy.',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(6)); set(a, 6, [5]); }, wait: 3800 },
        { code: ['faults += 1', 'mem.append(p)'], say: 'Pages 2 and 5 are both misses for each policy, and each one evicts something.',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(8)); set(a, 8, [6, 7]); }, wait: 3400 },
        { code: 'print(fifo(REFS)', say: 'Pages 1 and 2 hit in both. Totals: <b>FIFO 7 faults</b>, <b>LRU 6</b>. Each fault can cost milliseconds on disk, while a hit costs nanoseconds.',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(10)); set(a, 10, [8, 9]); }, wait: 4000 },
        { code: 'print(fifo(REFS)', say: 'The perfect policy evicts the page used <b>furthest in the future</b>: only 5 faults here. Nobody knows the future, so it is just a yardstick.',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(10) + ' nt'); set(a, 10); note(a, 'Optimal (Belady): 5 faults · LRU: 6 · FIFO: 7, on this access string.'); }, wait: 4000 },
        { code: 'least recent', say: 'Exact LRU is too costly per access, so kernels approximate it with <b>accessed bits</b> (clock-style algorithms). If the busy set of pages does not fit, the system <b>thrashes</b>.',
          run: function (a) { L.paint(a, BASE + ' ' + upTo(10) + ' nt moral'); set(a, 10); note(a, 'Thrashing: more time spent loading pages than running code. The fix is more RAM or less work at once.'); }, wait: 4400 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'os-scheduling': {
      facts: [['Waiting time', 'Time spent ready but not running; finish − burst when all arrive at 0'],
        ['Response time', 'Time from arrival until the first run; what users feel'],
        ['Time slice (quantum)', 'How long round robin lets a task run before switching'],
        ['Linux scheduler', 'Fair-share by weight: CFS, then EEVDF from kernel 6.6; real-time classes exist too']],
      pitfalls: ['Judging a scheduler only by average waiting time and ignoring response time and starvation.',
        'Making the slice tiny "for responsiveness" and losing throughput to context switches.',
        'Running batch jobs at the same priority as latency-sensitive services; use nice values or cgroup weights.'],
      uses: ['Giving a nightly report a lower priority (nice) so the web server stays fast.',
        'Explaining why a CPU-bound task makes a laptop feel slow, and how the scheduler limits the damage.'],
      interview: [{ q: 'Why is SJF hard to use in a real OS?', a: 'Burst lengths are unknown in advance (they can only be estimated) and long jobs can starve when short ones keep arriving.' },
        { q: 'What does round robin trade off?', a: 'Better response time and fairness in exchange for more context switches and usually higher average turnaround than SJF.' }]
    },
    'os-virtual-memory': {
      facts: [['Page / frame', 'Fixed-size block of virtual / physical memory (often 4 KiB)'],
        ['MMU', 'Hardware that translates virtual to physical addresses using page tables'],
        ['TLB', 'Small cache of recent translations inside the CPU'],
        ['Page fault', 'Trap raised when a page is not mapped or not in RAM; the kernel resolves it or kills the access']],
      pitfalls: ['Thinking addresses printed by a program are physical RAM locations.',
        'Reading a page fault as always bad: minor faults (page already in RAM) are cheap and normal.',
        'Confusing virtual size (VSZ) with memory really in use (RSS).'],
      uses: ['Memory-mapping a large file so only the parts touched are loaded.',
        'Using huge pages for databases to reduce TLB misses.'],
      interview: [{ q: 'How does a 4 KiB page split an address?', a: 'The low 12 bits are the offset inside the page; the remaining high bits are the page number that the page table maps to a frame.' },
        { q: 'Why can two processes use the same virtual address safely?', a: 'Each has its own page table, so the same virtual page maps to different physical frames.' }]
    },
    'os-page-replacement': {
      facts: [['Compulsory fault', 'First touch of a page; unavoidable'],
        ['FIFO', 'Evict the page loaded earliest; simple but can evict busy pages'],
        ['LRU', 'Evict the page unused for longest; good but costly to track exactly'],
        ['Working set', 'The pages a process uses in a short window; if it does not fit, thrashing follows']],
      pitfalls: ['Assuming more frames always means fewer faults: FIFO can get worse with more frames (Belady\'s anomaly).',
        'Treating swap as extra RAM; heavy swapping makes everything slow.',
        'Ignoring the page cache: file data competes for the same RAM.'],
      uses: ['Sizing a cache (Redis, a CDN, a database buffer pool) with an LRU-like policy.',
        'Spotting thrashing from a high major-fault rate and disk reads while the CPU sits idle.'],
      interview: [{ q: 'Why don\'t kernels implement exact LRU?', a: 'Updating an ordered list on every memory access is far too slow; hardware accessed bits plus a clock sweep give a cheap approximation.' },
        { q: 'What is thrashing and how do you fix it?', a: 'The system spends most of its time moving pages in and out. Reduce the number of active processes or memory use, or add RAM.' }]
    }
  });
})();
