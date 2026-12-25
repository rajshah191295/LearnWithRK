/* Operating Systems track: Advanced lessons (level 'adv'): race conditions, deadlock, files and fsync.
 * Stage is 800 x 450 px. Steps name their code lines by text (step.code -> step.line, see fin()).
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tos- (CSS: core.css + advanced.css). People and figures are fictional examples. */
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

  /* ======================= 7. Race conditions and mutexes ======================= */
  var R_START = 41, R_DEPOSITS = 2;
  /* the bad interleaving: T1 load, T2 load, T2 add, T2 store, T1 add, T1 store */
  var lost = (function () { var b = R_START, t1 = b, t2 = b; t2 = t2 + 1; b = t2; t1 = t1 + 1; b = t1; return b; })();
  var safe = R_START + R_DEPOSITS;
  if (lost !== 42 || safe !== 43) throw new Error('os-race: data drifted');
  (function () {
    var L = lesson('tos-x-');
    var BASE = 'mem t1 t2 tl res';
    var chip = function (c) { return '<span class="chip ' + (c[1] || 'gray') + '">' + c[0] + '</span>'; };
    /* o: bal, a/b = [tmp, step] of T1/T2, lock 0/1/2, wait (T2 blocked), tl = list of [text, tone], res = [text, tone] */
    var set = function (a, o) {
      L.put(a, 'balv', String(o.bal));
      L.tone(a, 'mem', o.res && o.res[1] === 'red' ? 'red' : o.res && o.res[1] === 'green' ? 'green' : 'blue');
      [['t1', o.a], ['t2', o.b]].forEach(function (t, k) {
        var v = t[1] || ['–', 'ready'];
        L.put(a, t[0] + 'tmp', String(v[0]));
        L.put(a, t[0] + 'st', v[1]);
        L.glow(a, t[0], o.run === k + 1);
      });
      L.put(a, 'lockv', o.lock ? 'held by T' + o.lock : 'free');
      L.tone(a, 'lock', o.lock ? 'amber' : 'gray');
      L.put(a, 'tlv', (o.tl || []).map(chip).join(' '));
      L.put(a, 'resv', o.res ? o.res[0] : '');
      L.tone(a, 'res', o.res ? o.res[1] : 'gray');
    };
    var EXPECT = ['Two deposits of 1 each: we expect 43.', 'gray'];
    var BAD = ['Expected 43, got 42: one deposit was lost.', 'red'];
    var tlBad = [['T1 load 41', 'blue'], ['T2 load 41', 'purple'], ['T2 add → 42', 'purple'], ['T2 store 42', 'purple'], ['T1 add → 42', 'blue'], ['T1 store 42', 'red']];
    S.push(fin({
      level: 'adv', id: 'os-race', title: 'Race Conditions and Mutexes', pillar: 'Concurrency', file: 'race.py',
      tag: 'When two threads update shared data and the result depends on <b>who runs when</b>, you have a <b>race condition</b>. A <b>mutex</b> makes the update one indivisible step.',
      code: [
        'import threading',
        'balance = 41',
        'lock = threading.Lock()',
        'def deposit_unsafe():',
        '    global balance',
        '    tmp = balance        # 1. load',
        '    tmp = tmp + 1        # 2. add',
        '    balance = tmp        # 3. store',
        'def deposit_safe():',
        '    global balance',
        '    with lock:           # one at a time',
        '        tmp = balance',
        '        balance = tmp + 1',
        'ts = [threading.Thread(target=deposit_safe)',
        '      for _ in range(2)]',
        'for t in ts: t.start()',
        'for t in ts: t.join()',
        'print(balance)           # always 43'
      ].join('\n'),
      html:
        L.i('mem', 300, 24, '<div class="hd">shared memory</div><div class="field"><i>balance</i><b class="tos-big" id="tos-x-balv">41</b></div>', { w: 200, cls: 'card blue' }) +
        L.i('t1', 40, 120, '<div class="hd">thread T1</div><div class="field"><i>tmp</i><b id="tos-x-t1tmp">–</b></div><div class="field"><i>doing</i><b id="tos-x-t1st">ready</b></div>', { w: 220, cls: 'card blue' }) +
        L.i('t2', 540, 120, '<div class="hd">thread T2</div><div class="field"><i>tmp</i><b id="tos-x-t2tmp">–</b></div><div class="field"><i>doing</i><b id="tos-x-t2st">ready</b></div>', { w: 220, cls: 'card purple' }) +
        L.i('lock', 300, 150, '<div class="hd">mutex</div><b id="tos-x-lockv">free</b>', { w: 200, cls: 'card gray' }) +
        L.i('tl', 30, 262, '<div class="tos-lbl">what the CPU ran, in order</div><div class="row" id="tos-x-tlv"></div>', { w: 740 }) +
        L.i('res', 30, 340, '<span id="tos-x-resv"></span>', { w: 740, cls: 'tos-note gray' }) +
        moral(L, 'Shared and changing? Then lock it, and keep the locked part short.'),
      steps: [
        { code: 'balance = 41', say: 'A shared <b>balance</b> of 41 and two threads, each depositing 1. Whatever the timing, the answer should be <b>43</b>.',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 41, res: EXPECT }); }, wait: 3400 },
        { code: ['# 1. load', '# 2. add', '# 3. store'], say: '<b>balance += 1</b> looks like one step, but the CPU does three: <b>load</b> the value into a register, <b>add</b> 1, <b>store</b> it back.',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 41, res: EXPECT, tl: [['load'], ['add'], ['store']] }); }, wait: 3800 },
        { code: '# 1. load', say: 'T1 loads <b>41</b> into its tmp. Then the scheduler switches threads, which it may do between any two instructions.',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 41, a: [41, 'loaded'], run: 1, res: EXPECT, tl: tlBad.slice(0, 1) }); a.send(L.id('mem'), L.id('t1'), '41'); }, wait: 3600 },
        { code: '# 1. load', say: 'T2 also loads <b>41</b>. Both threads now hold the same old value. Nothing has gone wrong yet.',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 41, a: [41, 'paused'], b: [41, 'loaded'], run: 2, res: EXPECT, tl: tlBad.slice(0, 2) }); a.send(L.id('mem'), L.id('t2'), '41'); }, wait: 3400 },
        { code: ['# 2. add', '# 3. store'], say: 'T2 adds and stores <b>42</b>. Correct so far: one deposit is done.',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 42, a: [41, 'paused'], b: [42, 'stored'], run: 2, res: EXPECT, tl: tlBad.slice(0, 4) }); a.send(L.id('t2'), L.id('mem'), '42'); }, wait: 3400 },
        { code: ['# 2. add', '# 3. store'], say: 'T1 wakes up with its stale 41, adds 1 and stores <b>42</b> on top. T2\'s deposit is gone: a <b>lost update</b>.',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 42, a: [42, 'stored'], b: [42, 'done'], run: 1, res: BAD, tl: tlBad }); a.send(L.id('t1'), L.id('mem'), '42'); a.flash(L.id('mem'), 'shake'); }, wait: 3800 },
        { code: 'def deposit_unsafe', say: 'That is a <b>race condition</b>: most runs give 43, and it fails only when a switch lands between load and store. Tests pass; production loses money.',
          run: function (a) { L.paint(a, BASE); set(a, { bal: 42, a: [42, 'done'], b: [42, 'done'], res: BAD, tl: tlBad }); }, wait: 4000 },
        { code: 'with lock:', say: 'Fix it with a <b>mutex</b>. Start again at 41: T1 takes the lock and loads. T2 asks for the lock, finds it held and <b>blocks</b>.',
          run: function (a) { L.paint(a, BASE + ' lock'); set(a, { bal: 41, a: [41, 'loaded'], b: ['–', 'blocked'], lock: 1, run: 1, res: EXPECT, tl: [['T1 lock', 'amber'], ['T1 load 41', 'blue'], ['T2 lock? waits', 'gray']] }); a.send(L.id('t1'), L.id('lock'), 'lock'); }, wait: 4000 },
        { code: ['balance = tmp + 1', 'print(balance)'], say: 'T1 stores 42 and unlocks. Only then does T2 get in, load <b>42</b> and store <b>43</b>. The three steps now act as one.',
          run: function (a) {
            L.paint(a, BASE + ' lock');
            set(a, { bal: 43, a: [42, 'done'], b: [43, 'done'], res: ['Always 43: the lock serialised the two updates.', 'green'],
              tl: [['T1 lock', 'amber'], ['T1 load 41', 'blue'], ['T1 store 42', 'blue'], ['T1 unlock', 'amber'], ['T2 lock', 'amber'], ['T2 load 42', 'purple'], ['T2 store 43', 'green']] });
          }, wait: 4200 },
        { code: 'print(balance)', say: 'The takeaway: <b>shared and changing means locked</b>. Keep the locked part short, or avoid sharing: queues, atomics, or one owner per piece of data.',
          run: function (a) {
            L.paint(a, BASE + ' lock moral');
            set(a, { bal: 43, a: [42, 'done'], b: [43, 'done'], res: ['Always 43: the lock serialised the two updates.', 'green'],
              tl: [['T1 lock', 'amber'], ['T1 load 41', 'blue'], ['T1 store 42', 'blue'], ['T1 unlock', 'amber'], ['T2 lock', 'amber'], ['T2 load 42', 'purple'], ['T2 store 43', 'green']] });
          }, wait: 3800 }
      ]
    }));
  })();

  /* ======================= 8. Deadlock ======================= */
  var COFFMAN = ['mutual exclusion', 'hold and wait', 'no preemption', 'circular wait'];
  if (COFFMAN.length !== 4) throw new Error('os-deadlock: data drifted');
  (function () {
    var L = lesson('tos-d-');
    var WS = 'h1a h1b h2a h2b q1a q1b q2a q2b';
    var BASE = 'lg t1 t2 la lb';
    var CH = 'c0 c1 c2 c3';
    var html = svg(
      L.w('h1a', 'M 330 72 L 212 158') + L.w('h1b', 'M 330 270 L 212 204') + L.w('h2a', 'M 470 72 L 588 158') + L.w('h2b', 'M 470 270 L 588 204') +
      L.w('q1a', 'M 212 166 L 328 84', { cls: 'dashed' }) + L.w('q1b', 'M 212 196 L 328 262', { cls: 'dashed' }) +
      L.w('q2a', 'M 588 166 L 472 84', { cls: 'dashed' }) + L.w('q2b', 'M 588 196 L 472 262', { cls: 'dashed' }));
    html += L.i('lg', 20, 14, 'solid arrow: lock → thread that <b>holds</b> it · dashed: thread <b>waits</b> for lock', { w: 560, cls: 'tos-lbl' });
    html += L.i('t1', 40, 142, '<div class="hd">T1 · move A → B</div><div class="field"><i>state</i><b id="tos-d-t1v">running</b></div>', { w: 172, cls: 'card blue' });
    html += L.i('t2', 588, 142, '<div class="hd">T2 · move B → A</div><div class="field"><i>state</i><b id="tos-d-t2v">running</b></div>', { w: 172, cls: 'card purple' });
    html += L.i('la', 330, 44, '<div class="hd center">lock A</div><div class="tos-axis" id="tos-d-lav">free</div>', { w: 140, cls: 'card gray' });
    html += L.i('lb', 330, 242, '<div class="hd center">lock B</div><div class="tos-axis" id="tos-d-lbv">free</div>', { w: 140, cls: 'card gray' });
    COFFMAN.forEach(function (c, k) { html += L.i('c' + k, 20 + k * 195, 334, c, { w: 180, h: 40, cls: 'tos-cell gray' }); });
    html += L.i('tools', 20, 330, 'Other defences: a <b>timeout</b> on acquire, one coarser lock, or <b>detection</b>: databases spot the cycle and abort one transaction.', { w: 760, cls: 'tos-note green' });
    html += moral(L, 'Take locks in one global order and a waiting cycle can never form.');
    /* o: t1/t2 state text + tone, a/b holder text, chips tone list, wires on */
    var set = function (a, o) {
      L.put(a, 't1v', o.s1[0]); L.tone(a, 't1', o.s1[1]);
      L.put(a, 't2v', o.s2[0]); L.tone(a, 't2', o.s2[1]);
      L.put(a, 'lav', o.la ? 'held by ' + o.la : 'free'); L.tone(a, 'la', o.la ? 'amber' : 'gray');
      L.put(a, 'lbv', o.lb ? 'held by ' + o.lb : 'free'); L.tone(a, 'lb', o.lb ? 'amber' : 'gray');
      L.wc(a, 'h1a h1b h2a h2b', 'tos-okw'); L.wc(a, 'q1a q1b q2a q2b', o.cycle ? 'tos-badw' : 'tos-hot');
      COFFMAN.forEach(function (_, k) {
        var t = o.ch ? o.ch[k] : 'gray';
        L.tone(a, 'c' + k, t);
        a.rm(L.id('c' + k), 'tos-strike'); if (t === 'green') a.add(L.id('c' + k), 'tos-strike');
      });
    };
    var RUN = ['running', 'blue'], RUN2 = ['running', 'purple'];
    var STUCK = ['waiting forever', 'red'];
    S.push(fin({
      level: 'adv', id: 'os-deadlock', title: 'Deadlock and Lock Ordering', pillar: 'Concurrency', file: 'deadlock.py',
      tag: 'Two threads each hold one lock and wait for the other\'s. Neither can move, ever. That is a <b>deadlock</b>, and a fixed <b>lock order</b> prevents it.',
      code: [
        'import threading',
        'locks = {"A": threading.Lock(),',
        '         "B": threading.Lock()}',
        'def transfer_bad(src, dst):',
        '    with locks[src]:      # T1: A, then B',
        '        with locks[dst]:  # T2: B, then A',
        '            pass          # may wait forever',
        'def transfer_ok(src, dst):',
        '    first, second = sorted([src, dst])',
        '    with locks[first]:    # always A first',
        '        with locks[second]:',
        '            pass',
        't1 = threading.Thread(target=transfer_ok,',
        '                      args=("A", "B"))',
        't2 = threading.Thread(target=transfer_ok,',
        '                      args=("B", "A"))',
        't1.start(); t2.start(); t1.join(); t2.join()',
        'print("no deadlock")'
      ].join('\n'),
      html: html,
      steps: [
        { code: ['locks = {', 'def transfer_bad'], say: 'A bank moves money A → B and, at the same moment, B → A. Each transfer needs <b>both</b> account locks.',
          run: function (a) { L.paint(a, BASE); set(a, { s1: RUN, s2: RUN2 }); }, wait: 3600 },
        { code: 'with locks[src]', say: 'T1 locks its source, <b>A</b>.',
          run: function (a) { L.paint(a, BASE + ' h1a'); set(a, { s1: RUN, s2: RUN2, la: 'T1' }); }, wait: 2800 },
        { code: 'with locks[src]', say: 'At the same time T2 locks its source, <b>B</b>.',
          run: function (a) { L.paint(a, BASE + ' h1a h2b'); set(a, { s1: RUN, s2: RUN2, la: 'T1', lb: 'T2' }); }, wait: 2800 },
        { code: 'with locks[dst]', say: 'T1 now asks for B. B is held by T2, so T1 <b>waits</b>, still holding A.',
          run: function (a) { L.paint(a, BASE + ' h1a h2b q1b'); set(a, { s1: ['waits for B', 'amber'], s2: RUN2, la: 'T1', lb: 'T2' }); }, wait: 3400 },
        { code: ['with locks[dst]', 'may wait forever'], say: 'T2 asks for A, held by T1. Each waits for the other: a <b>cycle</b>. No timeout, so both wait <b>forever</b>.',
          run: function (a) { L.paint(a, BASE + ' h1a h2b q1b q2a'); set(a, { s1: STUCK, s2: STUCK, la: 'T1', lb: 'T2', cycle: 1 }); a.flash(L.id('t1') + ' ' + L.id('t2'), 'shake'); }, wait: 3800 },
        { code: 'may wait forever', say: 'Deadlock needs <b>all four</b> conditions at once: exclusive locks, holding while waiting, no forced release, and a circular wait. Break any one and it cannot happen.',
          run: function (a) { L.paint(a, BASE + ' h1a h2b q1b q2a ' + CH); set(a, { s1: STUCK, s2: STUCK, la: 'T1', lb: 'T2', cycle: 1, ch: ['red', 'red', 'red', 'red'] }); }, wait: 4400 },
        { code: ['sorted([src, dst])', 'always A first'], say: 'The usual fix: everyone takes locks in <b>one global order</b>, A before B. Now T2 also asks for A first, and waits while holding <b>nothing</b>.',
          run: function (a) { L.paint(a, BASE + ' h1a q2a ' + CH); set(a, { s1: RUN, s2: ['waits for A', 'amber'], la: 'T1', ch: ['red', 'red', 'red', 'green'] }); }, wait: 4200 },
        { code: 'with locks[second]', say: 'T1 takes B too, finishes and releases both. Then T2 takes A, then B, and finishes. No cycle is possible.',
          run: function (a) {
            L.paint(a, BASE + ' h1a h1b q2a ' + CH); set(a, { s1: RUN, s2: ['waits for A', 'amber'], la: 'T1', lb: 'T1', ch: ['red', 'red', 'red', 'green'] });
            if (a.instant) { L.paint(a, BASE + ' h2a h2b ' + CH); set(a, { s1: ['done', 'green'], s2: RUN2, la: 'T2', lb: 'T2', ch: ['red', 'red', 'red', 'green'] }); return; }
            a.later(1600, function () { L.paint(a, BASE + ' h2a h2b ' + CH); set(a, { s1: ['done', 'green'], s2: RUN2, la: 'T2', lb: 'T2', ch: ['red', 'red', 'red', 'green'] }); });
          }, wait: 4000 },
        { code: 'print("no deadlock")', say: 'Both transfers are done. Other defences: a <b>timeout</b> on acquire, one coarser lock, or <b>detection</b> as databases do: find the cycle, abort one side.',
          run: function (a) { L.paint(a, BASE + ' tools'); set(a, { s1: ['done', 'green'], s2: ['done', 'green'] }); }, wait: 4200 },
        { code: 'print("no deadlock")', say: 'The takeaway: <b>take locks in one global order</b>, and a waiting cycle can never form.',
          run: function (a) { L.paint(a, BASE + ' tools moral'); set(a, { s1: ['done', 'green'], s2: ['done', 'green'] }); }, wait: 3400 }
      ]
    }));
  })();

  /* ======================= 9. Files, inodes and fsync ======================= */
  var F_SIZE = 10000, F_BLOCK = 4096, F_BLOCKS = [812, 813, 2051];
  var F_LAST = F_SIZE - (F_BLOCKS.length - 1) * F_BLOCK;
  if (Math.ceil(F_SIZE / F_BLOCK) !== F_BLOCKS.length || F_LAST !== 1808) throw new Error('os-filesystem: data drifted');
  (function () {
    var L = lesson('tos-f-');
    var html = svg(L.w('w0', 'M 130 76 L 130 96') + L.w('w1', 'M 130 152 L 130 172') + L.w('w2', 'M 232 222 L 268 120') +
      L.w('w3', 'M 502 112 L 528 112') + L.w('wa', 'M 182 306 L 258 306') + L.w('wb', 'M 462 306 L 538 306'));
    html += L.i('d0', 30, 24, '<div class="hd">/ · inode 2</div><small>home → 131</small>', { w: 200, cls: 'card gray' });
    html += L.i('d1', 30, 98, '<div class="hd">home · inode 131</div><small>aki → 2201</small>', { w: 200, cls: 'card gray' });
    html += L.i('d2', 30, 174, '<div class="hd">aki · inode 2201</div><small id="tos-f-d2v"></small>', { w: 200, cls: 'card gray' });
    html += L.i('ino', 270, 24, '<div class="hd">inode 1834</div><div class="tos-rows">' +
      '<div><i>size</i><span>' + F_SIZE + ' B</span></div><div><i>owner</i><span>aki</span></div><div><i>mode</i><span>rw-r--r--</span></div>' +
      '<div><i>links</i><b id="tos-f-lnv">1</b></div><div><i>blocks</i><span>' + F_BLOCKS.join(' ') + '</span></div><div><i>name</i><span>none</span></div></div>', { w: 232, cls: 'card purple' });
    F_BLOCKS.forEach(function (b, k) {
      var used = k < F_BLOCKS.length - 1 ? F_BLOCK : F_LAST;
      html += L.i('b' + k, 530, 48 + k * 44, 'block ' + b + '<small>' + used + ' of ' + F_BLOCK + ' B used</small>', { w: 240, h: 38, cls: 'tos-cell blue' });
    });
    html += L.i('bl', 530, 18, 'disk blocks of 4 KiB', { cls: 'tos-lbl' });
    html += L.i('app', 30, 284, '<div class="hd">python</div><small>f.write()</small>', { w: 150, cls: 'card blue' });
    html += L.i('pc', 260, 284, '<div class="hd">page cache (RAM)</div><b id="tos-f-pcv">clean</b>', { w: 200, cls: 'card gray' });
    html += L.i('dk', 540, 284, '<div class="hd">disk</div><b id="tos-f-dkv">old data</b>', { w: 200, cls: 'card gray' });
    html += L.i('nt', 30, 350, '<span id="tos-f-ntv"></span>', { w: 740, cls: 'tos-note amber' });
    html += moral(L, 'A name points to an inode; data is safe on disk only after fsync.');
    var TREE = 'd0 d1 d2 w0 w1 w2';
    var IO = 'app pc dk wa wb';
    /* o: names 1 | 2 | 'link', links, pc 'clean'|'dirty', dk 'old'|'new', note */
    var set = function (a, o) {
      L.put(a, 'd2v', o.names === 2 ? 'notes.txt → 1834<br>notes-link.txt → 1834' : o.names === 'link' ? 'notes-link.txt → 1834' : 'notes.txt → 1834');
      L.put(a, 'lnv', String(o.links || 1));
      L.put(a, 'pcv', o.pc === 'dirty' ? 'dirty: 10000 B not on disk' : 'clean');
      L.tone(a, 'pc', o.pc === 'dirty' ? 'amber' : 'gray');
      L.put(a, 'dkv', o.dk === 'new' ? 'new data, durable' : 'old data');
      L.tone(a, 'dk', o.dk === 'new' ? 'green' : 'gray');
      L.put(a, 'ntv', o.note || '');
    };
    S.push(fin({
      level: 'adv', id: 'os-filesystem', title: 'Files, Inodes and fsync', pillar: 'Storage', file: 'files.py',
      tag: 'A file name is just a pointer to an <b>inode</b>, which holds the metadata and block list. Writes go to RAM first; <b>fsync</b> is what makes them survive a power cut.',
      code: [
        'import os',
        'path = "notes.txt"',
        'with open(path, "w") as f:',
        '    f.write("x" * 10000)  # to page cache',
        '    f.flush()             # to the kernel',
        '    os.fsync(f.fileno())  # to the disk',
        'st = os.stat(path)',
        'print(st.st_ino, st.st_size, st.st_nlink)',
        'os.link(path, "notes-link.txt")  # 2nd name',
        'print(os.stat(path).st_nlink)    # 2',
        'os.remove(path)          # name gone',
        'print(open("notes-link.txt").read(3))  # xxx'
      ].join('\n'),
      html: html,
      steps: [
        { code: 'path = "notes.txt"', say: 'Opening <b>/home/aki/notes.txt</b> starts at the root directory, inode 2. A directory is a table of <b>name → inode number</b>.',
          run: function (a) { L.paint(a, 'd0'); set(a, {}); }, wait: 3600 },
        { code: 'path = "notes.txt"', say: 'The kernel follows the chain: / → home → aki, and finds <b>notes.txt → inode 1834</b>. Each step checks permissions.',
          run: function (a) { L.paint(a, TREE); set(a, {}); }, wait: 3600 },
        { code: ['st = os.stat', 'print(st.st_ino'], say: 'The <b>inode</b> holds size, owner, mode, link count and where the data lives. Note what it does <b>not</b> hold: the file\'s name.',
          run: function (a) { L.paint(a, TREE + ' ino'); set(a, {}); a.flash(L.id('ino')); }, wait: 3800 },
        { code: 'st = os.stat', say: '10,000 bytes need <b>3 blocks</b> of 4 KiB. The last one is only partly used (1,808 bytes), and the blocks need not sit side by side.',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2'); set(a, {}); }, wait: 3800 },
        { code: 'f.write(', say: '<b>write()</b> returns as soon as the bytes are in the <b>page cache</b> in RAM. The page is marked <b>dirty</b>: the disk still has the old data.',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 nt ' + IO); set(a, { pc: 'dirty', note: 'Fast, but if the power fails now, these bytes are gone.' }); a.send(L.id('app'), L.id('pc'), '10000 B'); }, wait: 4000 },
        { code: ['f.flush()', 'os.fsync'], say: '<b>flush()</b> empties Python\'s own buffer into the kernel; <b>fsync()</b> makes the kernel write to the disk and waits. Only now is the data durable.',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 nt ' + IO); set(a, { pc: 'clean', dk: 'new', note: 'Databases call fsync on commit for exactly this reason.' }); a.send(L.id('pc'), L.id('dk'), 'fsync'); }, wait: 4000 },
        { code: 'os.link(', say: 'A <b>hard link</b> adds a second name for the same inode. The link count goes to <b>2</b>; there is still only one copy of the data.',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 ' + IO); set(a, { names: 2, links: 2, dk: 'new' }); a.flash(L.id('lnv')); }, wait: 3600 },
        { code: 'os.remove(', say: '<b>remove()</b> deletes a <b>name</b>, not the data. Links drop to 1 and the file is still readable as notes-link.txt.',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 nt ' + IO); set(a, { names: 'link', links: 1, dk: 'new', note: 'Blocks are freed only when links reach 0 and no process still has the file open.' }); }, wait: 4000 },
        { code: 'read(3)', say: 'The takeaway: <b>a name points to an inode</b>, and data is safe on disk only after <b>fsync</b>.',
          run: function (a) { L.paint(a, TREE + ' ino w3 bl b0 b1 b2 ' + IO + ' moral'); set(a, { names: 'link', links: 1, dk: 'new' }); }, wait: 3400 }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'os-race': {
      facts: [['Race condition', 'The result depends on the timing of threads or processes'],
        ['Critical section', 'Code that touches shared data and must not run in two threads at once'],
        ['Mutex', 'A lock that one thread holds at a time; others block until it is released'],
        ['Atomic operation', 'An update the hardware performs as one indivisible step (compare-and-swap, fetch-add)']],
      pitfalls: ['Believing "x += 1" is safe because it is one line of source code.',
        'Locking when writing but not when reading a multi-field value.',
        'Holding a lock during slow I/O, so every other thread queues behind it.'],
      uses: ['Protecting an in-memory cache or counter shared by request threads.',
        'Preventing double booking or double spending: the same race appears between two web requests and a database row.'],
      interview: [{ q: 'Why can a race pass every test?', a: 'It needs a context switch at an exact point; that is rare on a quiet test machine and common under real load on many cores.' },
        { q: 'Name alternatives to a mutex.', a: 'Atomic operations, message passing through a queue, immutable data, or giving each piece of data a single owner thread.' }]
    },
    'os-deadlock': {
      facts: [['Deadlock', 'A set of tasks each waiting for a resource another one holds'],
        ['Coffman conditions', 'Mutual exclusion, hold and wait, no preemption, circular wait: all four are needed'],
        ['Lock ordering', 'Always acquire locks in one global order; removes circular wait'],
        ['Livelock', 'Tasks keep reacting to each other and change state, yet make no progress']],
      pitfalls: ['Calling unknown code (callbacks, logging) while holding a lock; it may take another lock.',
        'Ordering locks by something that differs per call, such as argument order.',
        'Retrying on timeout in lockstep, which can turn a deadlock into a livelock.'],
      uses: ['Database transactions updating rows in a consistent order (for example, by primary key).',
        'Reading a thread dump to find two threads each "waiting to lock" what the other holds.'],
      interview: [{ q: 'How do you prevent deadlock in practice?', a: 'Use a global lock order, hold as few locks as possible for as short as possible, and use timeouts with back-off where ordering is impossible.' },
        { q: 'What do databases do about deadlocks?', a: 'They detect cycles in the wait-for graph and abort one transaction, which the application should retry.' }]
    },
    'os-filesystem': {
      facts: [['Inode', 'Per-file record: size, owner, mode, times, link count, block pointers'],
        ['Directory', 'A special file mapping names to inode numbers'],
        ['Hard link / symlink', 'Hard link: another name for the same inode. Symlink: a small file holding a path'],
        ['fsync', 'Asks the kernel to write a file\'s dirty data (and metadata) to stable storage and wait']],
      pitfalls: ['Assuming close() or write() makes data durable.',
        'Deleting a huge log file that a process still holds open: disk space is not freed until it closes.',
        'Writing a config file in place; write a temp file, fsync it, then rename it over the old one.'],
      uses: ['Atomic file updates with write-temp, fsync, rename.',
        'Running out of inodes (many tiny files) while df still shows free space; check with df -i.'],
      interview: [{ q: 'Where is a file\'s name stored?', a: 'In the directory entry, not in the inode. That is why one inode can have several names (hard links).' },
        { q: 'Why might df show a full disk after you deleted a big file?', a: 'A process still has it open; the inode and blocks stay allocated until the last descriptor is closed.' }]
    }
  });
})();
