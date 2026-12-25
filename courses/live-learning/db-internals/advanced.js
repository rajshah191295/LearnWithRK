/* Database Internals track: Advanced lessons (level 'adv'): lost updates and write skew, locks and deadlocks, LSM trees, replication.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state, so jumping lands on the same picture as playback.
 * Uses the shared helpers window.DBI from core.js. Every class and id starts with dbi- (CSS: core.css, advanced.css).
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var H = window.DBI, svg = LL.svg;
  var tone = H.tone, range = H.range;
  var S = [];

  /* ======================= 9. Lost updates and write skew ======================= */
  var LU_QTY = 5, LU_SALES = 2, LU_RIGHT = LU_QTY - LU_SALES, LU_LOST = LU_QTY - 1;
  var LU_ONCALL = ['Aiko', 'Ben'], LU_MIN = 1;
  if (LU_RIGHT !== 3 || LU_LOST !== 4 || LU_ONCALL.length - 2 >= LU_MIN) throw new Error('lost-update: data');
  var LU_EX = [150, 275, 400, 525], LU_EY = [40, 120, 40, 120];
  var LU_TXT = {
    lost: ['read 5', 'read 5', 'write 4 · commit', 'write 4 · commit'],
    fix1: ['qty − 1 → 4', 'waits for lock', 'commit', 'qty − 1 → 3'],
    fix2: ['read 5 FOR UPDATE', 'waits for lock', 'write 4 · commit', 'read 4 · write 3'],
    skew: ['count = 2', 'count = 2', 'Aiko off · commit', 'Ben off · commit'],
    ser: ['count = 2', 'count = 2', 'Aiko off · commit', 'ERROR 40001']
  };
  var LU_TONE = {
    lost: ['blue', 'purple', 'blue', 'red'], fix1: ['blue', 'amber', 'green', 'green'], fix2: ['blue', 'amber', 'green', 'green'],
    skew: ['blue', 'purple', 'blue', 'red'], ser: ['blue', 'purple', 'green', 'red']
  };
  var lu = H.reg();
  var luEv = range(4).map(function (i) { return 'dbi-lu-e' + i; });
  /* st: mode, n events shown, card 'stock'|'oncall', value fields */
  var luPaint = function (a, st, extra) {
    var on = ['dbi-lu-t1', 'dbi-lu-t2', 'dbi-lu-l1', 'dbi-lu-l2', 'dbi-lu-time', 'dbi-lu-n'].concat(luEv.slice(0, st.n));
    on.push(st.card === 'oncall' ? 'dbi-lu-oc' : 'dbi-lu-st');
    lu.paint(a, on.concat(extra || []));
    luEv.forEach(function (id, i) { a.text(id, LU_TXT[st.mode][i]); tone(a, id, LU_TONE[st.mode][i]); a.rm(id, 'glow'); });
    if (st.n) a.add(luEv[st.n - 1], 'glow');
    if (st.card === 'oncall') {
      a.text('dbi-lu-oa', st.a ? 'on duty' : 'off'); a.text('dbi-lu-ob', st.b ? 'on duty' : 'off');
      a.text('dbi-lu-ov', String((st.a ? 1 : 0) + (st.b ? 1 : 0)));
      tone(a, 'dbi-lu-oc', st.bad ? 'red' : st.good ? 'green' : 'blue');
    } else {
      a.text('dbi-lu-sv', String(st.qty));
      tone(a, 'dbi-lu-st', st.bad ? 'red' : st.good ? 'green' : 'blue');
    }
  };

  S.push({
    level: 'adv', id: 'lost-update', title: 'Lost Updates and Write Skew', pillar: 'Transactions', file: 'anomalies.sql', lang: 'sql',
    tag: 'Snapshots stop readers from blocking, but two <b>writers</b> can still step on each other. Learn the two classic bugs, the <b>lost update</b> and <b>write skew</b>, and how to prevent them.',
    code: [
      '-- stock: item \'A\' has qty = 5',
      '-- LOST UPDATE: both read 5, both write 4',
      '-- T1: SELECT qty FROM stock WHERE item=\'A\';',
      '-- T2: SELECT qty FROM stock WHERE item=\'A\';',
      '-- T1: UPDATE stock SET qty = 4 ...; COMMIT;',
      '-- T2: UPDATE stock SET qty = 4 ...; COMMIT;',
      '-- Fix 1: let the database do the math',
      'UPDATE stock SET qty = qty - 1',
      'WHERE item = \'A\' AND qty > 0;',
      '-- Fix 2: lock the row you read',
      'BEGIN;',
      'SELECT qty FROM stock',
      'WHERE item = \'A\' FOR UPDATE;  -- T2 waits',
      'UPDATE stock SET qty = 4 WHERE item = \'A\';',
      'COMMIT;',
      '-- WRITE SKEW: rule "at least 1 on call"',
      'BEGIN ISOLATION LEVEL SERIALIZABLE;',
      'SELECT COUNT(*) FROM oncall',
      'WHERE on_duty;                -- 2',
      'UPDATE oncall SET on_duty = FALSE',
      'WHERE name = \'Aiko\';',
      'COMMIT;  -- one of the two fails: retry'
    ].join('\n'),
    html: svg() +
      lu.I('dbi-lu-t1', 20, 50, '<b>T1</b> · clerk 1', { cls: 'dbi-lbl', style: 'font-size:12px' }) +
      lu.I('dbi-lu-t2', 20, 130, '<b>T2</b> · clerk 2', { cls: 'dbi-lbl', style: 'font-size:12px' }) +
      lu.I('dbi-lu-l1', 140, 62, '', { w: 640, h: 2, style: 'background:var(--line-strong)' }) +
      lu.I('dbi-lu-l2', 140, 142, '', { w: 640, h: 2, style: 'background:var(--line-strong)' }) +
      lu.I('dbi-lu-time', 700, 12, 'time →', { cls: 'dbi-lbl' }) +
      luEv.map(function (id, i) { return lu.I(id, LU_EX[i], LU_EY[i], '', { w: 120, h: 44, cls: 'dbi-cell gray' }); }).join('') +
      lu.I('dbi-lu-st', 20, 196, '<div class="hd">stock · item A</div><div class="dbi-big" id="dbi-lu-sv">5</div><small class="dbi-lbl">2 sales → should be ' + LU_RIGHT + '</small>', { w: 240, cls: 'card blue' }) +
      lu.I('dbi-lu-oc', 20, 196, '<div class="hd">on call tonight</div>' +
        '<div class="dbi-kv"><i>' + LU_ONCALL[0] + '</i><b id="dbi-lu-oa">on duty</b></div>' +
        '<div class="dbi-kv"><i>' + LU_ONCALL[1] + '</i><b id="dbi-lu-ob">on duty</b></div>' +
        '<div class="dbi-kv"><i>on duty (need ≥ 1)</i><b id="dbi-lu-ov">2</b></div>', { w: 240, cls: 'card blue' }) +
      lu.note('dbi-lu-n', 280, 196, 500) +
      lu.moral('dbi-lu-moral', 400, 'Read-then-write needs a lock, an atomic update, or SERIALIZABLE with retries'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Two clerks sell the last items of product A at the same moment. Stock is 5. Both transactions <b>read 5</b>.', run: function (a) {
        luPaint(a, { mode: 'lost', n: 2, qty: 5 });
        H.say(a, 'dbi-lu-n', 'blue', 'Each app computes the new stock itself: 5 − 1 = 4.');
      }, wait: 3400 },
      { line: 4, say: 'T1 writes <b>4</b> and commits. So far, so good.', run: function (a) {
        luPaint(a, { mode: 'lost', n: 3, qty: 4 });
        H.say(a, 'dbi-lu-n', 'blue', 'One sale recorded.');
      }, wait: 2800 },
      { line: 5, say: 'T2 also writes <b>4</b>, based on its old read, and commits. Two items sold, but stock went down by one: a <b>lost update</b>.', run: function (a) {
        luPaint(a, { mode: 'lost', n: 4, qty: LU_LOST, bad: true });
        a.flash('dbi-lu-st', 'shake');
        H.say(a, 'dbi-lu-n', 'red', 'READ COMMITTED (the default in PostgreSQL) allows this. Nothing crashed; the number is just wrong.');
      }, wait: 3800 },
      { line: [6, 7, 8], say: 'Fix 1: let the database do the math with <b>qty = qty − 1</b>. The UPDATE locks the row; T2’s UPDATE waits, then works on the new value: <b>3</b>.', run: function (a) {
        luPaint(a, { mode: 'fix1', n: 4, qty: LU_RIGHT, good: true });
        H.say(a, 'dbi-lu-n', 'green', 'The <b>AND qty > 0</b> check also stops the stock from going below zero.');
      }, wait: 4000 },
      { line: [9, 10, 11, 12, 13, 14], say: 'Fix 2: when the app must compute, read with <b>SELECT … FOR UPDATE</b>. T2 waits at its read until T1 commits, then reads 4 and writes 3.', run: function (a) {
        luPaint(a, { mode: 'fix2', n: 4, qty: LU_RIGHT, good: true });
        H.say(a, 'dbi-lu-n', 'green', 'The row lock turns “read, think, write” into one step nobody can interleave.');
      }, wait: 4000 },
      { line: [15, 17, 18], say: 'Write skew is sneakier. Rule: at least one engineer on call. Aiko and Ben are both on duty and both ask to leave. Each transaction counts: <b>2</b>, so leaving looks safe.', run: function (a) {
        luPaint(a, { mode: 'skew', n: 2, card: 'oncall', a: true, b: true });
        H.say(a, 'dbi-lu-n', 'blue', 'Each one reads the same rows and plans to change a <b>different</b> row.');
      }, wait: 4000 },
      { line: [19, 20], say: 'T1 sets Aiko off, T2 sets Ben off. They update <b>different rows</b>, so there is no row lock conflict at all.', run: function (a) {
        luPaint(a, { mode: 'skew', n: 4, card: 'oncall', a: false, b: false, bad: true });
        H.say(a, 'dbi-lu-n', 'red', 'Under snapshot isolation (REPEATABLE READ in PostgreSQL) both commit. Now <b>nobody</b> is on call.');
      }, wait: 3800 },
      { line: [16, 21], say: 'With <b>SERIALIZABLE</b>, PostgreSQL tracks who read what. It sees that the two transactions depend on each other and fails one with <b>SQLSTATE 40001</b>.', run: function (a) {
        luPaint(a, { mode: 'ser', n: 4, card: 'oncall', a: false, b: true, good: true });
        H.say(a, 'dbi-lu-n', 'green', 'The app <b>retries</b> T2: it now counts 1 on duty, so Ben must stay. The rule holds.');
      }, wait: 4000 },
      { line: 21, say: 'SERIALIZABLE is safest, but every transaction must be ready to be <b>retried</b>. Build a retry loop for error 40001 into the data layer.', run: function (a) {
        luPaint(a, { mode: 'ser', n: 4, card: 'oncall', a: false, b: true, good: true });
        H.say(a, 'dbi-lu-n', 'amber', 'Other options for write skew: lock the rows you counted (FOR UPDATE), or put the rule into a constraint.');
      }, wait: 3800 },
      { line: [7, 12, 16], say: 'Whenever code reads a value, decides, and writes back, ask: <b>what if another transaction does the same in between?</b>', run: function (a) {
        luPaint(a, { mode: 'fix1', n: 4, qty: LU_RIGHT, good: true }, ['dbi-lu-moral']);
        a.hide('dbi-lu-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 10. Locks and deadlocks ======================= */
  var DL_SIM = (function () {
    var locks = {}, waits = {}, out = [];
    var lock = function (tx, row) {
      var owner = locks[row];
      if (!owner || owner === tx) { locks[row] = tx; return 'granted'; }
      waits[tx] = owner;
      var t = tx, seen = {};
      while (waits[t]) { if (seen[t] || waits[t] === tx) return 'deadlock'; seen[t] = 1; t = waits[t]; }
      return 'wait';
    };
    [['T1', 'A'], ['T2', 'B'], ['T1', 'B'], ['T2', 'A']].forEach(function (r) { out.push(lock(r[0], r[1])); });
    return out;
  })();
  if (DL_SIM.join() !== 'granted,granted,wait,deadlock') throw new Error('deadlock: data');
  var dl = H.reg();
  var DL_W = ['dbi-dl-ha', 'dbi-dl-hb', 'dbi-dl-wb', 'dbi-dl-wa', 'dbi-dl-hb1'];
  var dlTx = function (id, x, name, job) {
    return dl.I(id, x, 112, '<div class="hd">' + name + '</div><small class="dbi-lbl">' + job + '</small><div class="dbi-kv"><b id="' + id + 's">–</b></div>', { w: 160, cls: 'card gray' });
  };
  /* st: wires on, t1/t2 status + tone, cycle (bool), extra */
  var dlPaint = function (a, st, extra) {
    var on = ['dbi-dl-leg', 'dbi-dl-ra', 'dbi-dl-rb', 'dbi-dl-t1', 'dbi-dl-t2', 'dbi-dl-n'].concat(st.w || []);
    if (st.cycle) on.push('dbi-dl-cy');
    dl.paint(a, on.concat(extra || []));
    a.text('dbi-dl-t1s', st.s1 || 'idle'); a.text('dbi-dl-t2s', st.s2 || 'idle');
    tone(a, 'dbi-dl-t1', st.c1 || 'blue'); tone(a, 'dbi-dl-t2', st.c2 || 'purple');
    a.rm(DL_W, 'dbi-wire-on dbi-wire-bad');
    a.add('dbi-dl-ha dbi-dl-hb dbi-dl-hb1', 'dbi-wire-on');
    if (st.cycle) a.add('dbi-dl-wa dbi-dl-wb', 'dbi-wire-bad');
    tone(a, 'dbi-dl-ra', st.ra || 'gray'); tone(a, 'dbi-dl-rb', st.rb || 'gray');
  };

  S.push({
    level: 'adv', id: 'deadlocks', title: 'Locks and Deadlocks', pillar: 'Concurrency', file: 'deadlock.py',
    tag: 'Two transactions that lock the same rows in <b>opposite order</b> can wait for each other forever. The database finds the <b>cycle</b> and kills one of them.',
    code: [
      'locks, waits = {}, {}  # row->tx, tx->tx',
      'def lock(tx, row):',
      '    owner = locks.get(row)',
      '    if owner in (None, tx):',
      '        locks[row] = tx',
      '        return "granted"',
      '    waits[tx] = owner     # tx waits for owner',
      '    t, seen = tx, set()',
      '    while t in waits:     # follow the chain',
      '        if t in seen or waits[t] == tx:',
      '            return "DEADLOCK: abort " + tx',
      '        seen.add(t); t = waits[t]',
      '    return "waiting for " + owner',
      'print(lock("T1", "A"))   # granted',
      'print(lock("T2", "B"))   # granted',
      'print(lock("T1", "B"))   # waiting for T2',
      'print(lock("T2", "A"))   # DEADLOCK: abort T2',
      'def lock_order(src, dst):  # the fix',
      '    return sorted([src, dst])',
      'print(lock_order("B", "A"))  # [\'A\', \'B\']'
    ].join('\n'),
    html: svg(
      dl.W('dbi-dl-ha', 'M 330 88 L 202 140', { marker: 'none' }) +
      dl.W('dbi-dl-hb', 'M 470 228 L 598 160', { marker: 'none' }) +
      dl.W('dbi-dl-wb', 'M 202 166 L 326 222', { cls: 'dashed' }) +
      dl.W('dbi-dl-wa', 'M 598 136 L 474 92', { cls: 'dashed' }) +
      dl.W('dbi-dl-hb1', 'M 330 228 L 202 170', { marker: 'none' })) +
      dl.I('dbi-dl-leg', 20, 12, 'green line = holds the lock · dashed arrow = waits for it', { cls: 'dbi-lbl' }) +
      dl.I('dbi-dl-ra', 330, 60, '<b>row A</b><small>account 1001</small>', { w: 140, h: 56, cls: 'dbi-cell gray' }) +
      dl.I('dbi-dl-rb', 330, 200, '<b>row B</b><small>account 2002</small>', { w: 140, h: 56, cls: 'dbi-cell gray' }) +
      dlTx('dbi-dl-t1', 40, 'T1', 'transfer A → B') + dlTx('dbi-dl-t2', 600, 'T2', 'transfer B → A') +
      dl.I('dbi-dl-cy', 290, 140, '<span class="dbi-badge red">wait-for cycle: T1 → T2 → T1</span>', { w: 220, style: 'text-align:center' }) +
      dl.I('dbi-dl-mx', 20, 286, '<div class="hd">lock modes</div>' +
        '<div class="dbi-kv"><i>shared + shared</i><b>both granted</b></div>' +
        '<div class="dbi-kv"><i>shared + exclusive</i><b>wait</b></div>' +
        '<div class="dbi-kv"><i>exclusive + exclusive</i><b>wait</b></div>', { w: 300, cls: 'card purple' }) +
      dl.note('dbi-dl-n', 340, 290, 440) +
      dl.moral('dbi-dl-moral', 400, 'Lock rows in one fixed order, keep transactions short, and retry victims'),
    steps: [
      { line: [0, 1], say: 'Rows are locked before they change. A <b>shared</b> lock lets others read; an <b>exclusive</b> lock (for writes) makes every other locker wait.', run: function (a) {
        dlPaint(a, {}, ['dbi-dl-mx']);
        H.say(a, 'dbi-dl-n', 'blue', 'With MVCC, plain reads usually take no row lock at all. Writes and SELECT … FOR UPDATE do.');
      }, wait: 3800 },
      { line: [2, 3, 4, 5, 13], say: 'T1 transfers money from A to B. It locks <b>row A</b> first: granted.', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha'], s1: 'holds A', ra: 'blue' });
        H.say(a, 'dbi-dl-n', 'blue', 'T1 now holds an exclusive lock on A until it commits or rolls back.');
      }, wait: 3200 },
      { line: 14, say: 'At the same moment T2 transfers from B to A. It locks <b>row B</b> first: granted.', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-hb'], s1: 'holds A', s2: 'holds B', ra: 'blue', rb: 'purple' });
        H.say(a, 'dbi-dl-n', 'blue', 'Both are fine so far. Each holds one row.');
      }, wait: 3200 },
      { line: [6, 7, 8, 12, 15], say: 'T1 now needs <b>row B</b>, but T2 holds it. T1 <b>waits</b> for T2.', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-hb', 'dbi-dl-wb'], s1: 'waits for T2', c1: 'amber', s2: 'holds B', ra: 'blue', rb: 'purple' });
        H.say(a, 'dbi-dl-n', 'amber', 'Waiting is normal: usually T2 would finish soon and release B.');
      }, wait: 3200 },
      { line: [8, 9, 10, 16], say: 'But T2 now needs <b>row A</b>, held by T1. T1 waits for T2, T2 waits for T1: a <b>deadlock</b>. Neither can ever continue.', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-hb', 'dbi-dl-wb', 'dbi-dl-wa'], s1: 'waits for T2', s2: 'waits for T1', c1: 'red', c2: 'red', cycle: true, ra: 'blue', rb: 'purple' });
        H.say(a, 'dbi-dl-n', 'red', 'The database keeps a <b>wait-for graph</b>: an arrow from each waiter to the holder. A cycle in it is a deadlock.');
      }, wait: 4000 },
      { line: 10, say: 'After waiting a moment (deadlock_timeout, 1 second by default in PostgreSQL), the database checks the graph, finds the cycle, and <b>aborts one transaction</b>: T2.', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-hb1'], s1: 'holds A + B', c1: 'green', s2: 'ERROR 40P01', c2: 'red', ra: 'blue', rb: 'blue' });
        H.say(a, 'dbi-dl-n', 'green', 'T2 is rolled back and its lock on B is released. T1 gets B, finishes and commits.');
      }, wait: 4000 },
      { line: 16, say: 'The application gets a <b>deadlock error</b> (SQLSTATE 40P01 in PostgreSQL) and should simply <b>retry</b> T2, which now runs alone and succeeds.', run: function (a) {
        dlPaint(a, { w: [], s1: 'committed', c1: 'green', s2: 'retried · OK', c2: 'green' });
        H.say(a, 'dbi-dl-n', 'blue', 'MySQL InnoDB detects deadlocks at once by default and also rolls back one victim.');
      }, wait: 3800 },
      { line: [17, 18, 19], say: 'The real fix: lock rows in a <b>fixed order</b>, for example by account id. Both transfers lock A first, so T2 waits at A while holding nothing.', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-wa'], s1: 'holds A', s2: 'waits for T1', c2: 'amber', ra: 'blue' });
        H.say(a, 'dbi-dl-n', 'green', 'A wait without a cycle always ends: T1 finishes, then T2 goes. No deadlock is possible.');
      }, wait: 4000 },
      { line: [17, 18], say: 'More habits: keep transactions <b>short</b>, never wait for a user while holding locks, and index your WHERE columns so UPDATEs lock only the rows they need.', run: function (a) {
        dlPaint(a, { w: ['dbi-dl-ha', 'dbi-dl-wa'], s1: 'holds A', s2: 'waits for T1', c2: 'amber', ra: 'blue' });
        H.say(a, 'dbi-dl-n', 'amber', 'A lock_timeout setting stops a transaction from waiting too long for any lock.');
      }, wait: 4000 },
      { line: 19, say: 'Deadlocks are not data corruption. They are a normal event to <b>log, count and retry</b>, and a hint to fix lock order.', run: function (a) {
        dlPaint(a, { w: [], s1: 'committed', c1: 'green', s2: 'committed', c2: 'green' }, ['dbi-dl-moral']);
        a.hide('dbi-dl-n');
      }, wait: 3600 }
    ]
  });

  /* ======================= 11. LSM trees ======================= */
  var LS_W = [['k3', 'a'], ['k1', 'b'], ['k7', 'c'], ['k5', 'd'], ['k3', 'e'], ['k9', 'f'], ['k1', null], ['k4', 'g']];
  var lsSort = function (list) { return list.slice().sort(function (x, y) { return x[0] < y[0] ? -1 : 1; }); };
  var LS_M1 = lsSort(LS_W.slice(0, 4)), LS_M2 = lsSort(LS_W.slice(4, 8));
  var LS_GET = function (k) {
    var f = [LS_M2, LS_M1];
    for (var i = 0; i < f.length; i++) for (var j = 0; j < f[i].length; j++) if (f[i][j][0] === k) return f[i][j][1];
    return undefined;
  };
  var LS_MERGED = (function () {
    var m = {}; LS_M1.concat(LS_M2).forEach(function (e) { m[e[0]] = e[1]; });
    return Object.keys(m).sort().filter(function (k) { return m[k] !== null; }).map(function (k) { return [k, m[k]]; });
  })();
  if (LS_GET('k3') !== 'e' || LS_GET('k5') !== 'd' || LS_GET('k1') !== null ||
    LS_MERGED.map(function (e) { return e.join('='); }).join() !== 'k3=e,k4=g,k5=d,k7=c,k9=f') throw new Error('lsm: data');
  var ls = H.reg();
  var lsList = function (list, mark) {
    return list.map(function (e) {
      var cls = mark && mark[e[0]] ? ' ' + mark[e[0]] : '';
      return '<div class="dbi-kv' + cls + '"><i>' + e[0] + '</i><b>' + (e[1] === null ? '✝ deleted' : e[1]) + '</b></div>';
    }).join('');
  };
  /* st: mem list, s1/s2 shown, marks, read {k, res}, merged */
  var lsPaint = function (a, st, extra) {
    var on = ['dbi-ls-ml', 'dbi-ls-dl', 'dbi-ls-mem', 'dbi-ls-n'];
    if (st.s1) on.push('dbi-ls-s1'); if (st.s2) on.push('dbi-ls-s2');
    if (st.read) on.push('dbi-ls-rd'); if (st.merged) on.push('dbi-ls-mg');
    ls.paint(a, on.concat(extra || []));
    a.text('dbi-ls-memc', (st.mem || []).length ? lsList(st.mem) : '<small class="dbi-lbl">empty</small>');
    a.text('dbi-ls-s1c', lsList(LS_M1, st.m1)); a.text('dbi-ls-s2c', lsList(LS_M2, st.m2));
    if (st.read) { a.text('dbi-ls-rdk', 'GET ' + st.read[0]); a.text('dbi-ls-rdv', st.read[1]); }
    tone(a, 'dbi-ls-s1', st.t1 || 'purple'); tone(a, 'dbi-ls-s2', st.t2 || 'purple');
    tone(a, 'dbi-ls-mem', st.mt || 'blue');
    a.rm('dbi-ls-s1 dbi-ls-s2 dbi-ls-mem', 'glow dim');
    (st.glow || []).forEach(function (id) { a.add(id, 'glow'); });
    (st.dim || []).forEach(function (id) { a.add(id, 'dim'); });
    a.text('dbi-ls-b2', st.bloom2 || 'bloom filter');
  };
  var LS_HIT = 'dbi-ls-hit', LS_OLD = 'dbi-ls-old';

  S.push({
    level: 'adv', id: 'lsm-tree', title: 'LSM Trees: Built for Writes', pillar: 'Storage engines', file: 'lsm.py',
    tag: 'A B-tree updates pages <b>in place</b>. A <b>log-structured merge tree</b> only appends: writes collect in memory, are flushed as sorted files, and are <b>merged</b> later.',
    code: [
      'CAP = 4',
      'memtable, ssts = {}, []   # newest SST first',
      'def put(k, v):            # (+ WAL append)',
      '    memtable[k] = v',
      '    if len(memtable) == CAP:     # full: flush',
      '        sst = dict(sorted(memtable.items()))',
      '        ssts.insert(0, sst)   # immutable',
      '        memtable.clear()',
      'def get(k):',
      '    if k in memtable:',
      '        return memtable[k]',
      '    for sst in ssts:          # newest first',
      '        if k in sst:          # (bloom filter)',
      '            return sst[k]',
      'W = "k3=a k1=b k7=c k5=d k3=e k9=f k1= k4=g"',
      'for kv in W.split():',
      '    k, v = kv.split("=")',
      '    put(k, v or None)     # None = tombstone',
      'print(get("k3"), get("k5"), get("k1"))',
      'merged = {}',
      'for sst in reversed(ssts):  # compaction',
      '    merged.update(sst)',
      'live = {k: v for k, v in merged.items() if v}',
      'print(sorted(live))  # k3 k4 k5 k7 k9'
    ].join('\n'),
    html: svg() +
      ls.I('dbi-ls-ml', 20, 10, 'memory', { cls: 'dbi-lbl' }) +
      ls.I('dbi-ls-dl', 300, 10, 'disk · immutable sorted files (SSTables)', { cls: 'dbi-lbl' }) +
      ls.I('dbi-ls-mem', 20, 32, '<div class="hd">memtable · sorted</div><div id="dbi-ls-memc"></div>', { w: 250, cls: 'card blue' }) +
      ls.I('dbi-ls-s2', 300, 32, '<div class="hd">SSTable 2 · newer</div><span class="dbi-badge gray" id="dbi-ls-b2">bloom filter</span><div id="dbi-ls-s2c"></div>', { w: 228, cls: 'card purple' }) +
      ls.I('dbi-ls-s1', 548, 32, '<div class="hd">SSTable 1 · older</div><span class="dbi-badge gray">bloom filter</span><div id="dbi-ls-s1c"></div>', { w: 228, cls: 'card purple' }) +
      ls.I('dbi-ls-rd', 20, 238, '<div class="hd" id="dbi-ls-rdk">GET</div><div class="dbi-kv"><i>result</i><b id="dbi-ls-rdv">–</b></div>', { w: 250, cls: 'card green' }) +
      ls.I('dbi-ls-mg', 300, 238, '<div class="hd">after compaction · one file, 5 keys</div><div class="row">' +
        LS_MERGED.map(function (e) { return '<span class="chip green">' + e[0] + ' = ' + e[1] + '</span>'; }).join('') + '</div>', { w: 476, cls: 'card green' }) +
      ls.note('dbi-ls-n', 20, 332, 760) +
      ls.moral('dbi-ls-moral', 400, 'LSM trees trade read work and background merging for very fast writes'),
    steps: [
      { line: [0, 1], say: 'A B-tree changes pages where they are, which means <b>random writes</b>. An LSM tree never changes a file once written; it only <b>appends</b> and later <b>merges</b>.', run: function (a) {
        lsPaint(a, { mem: [] });
        H.say(a, 'dbi-ls-n', 'blue', 'RocksDB, LevelDB, Cassandra and ScyllaDB are built on LSM trees.');
      }, wait: 3600 },
      { line: [2, 3, 14, 15, 16, 17], say: 'Writes go to the log (for crash safety) and into the <b>memtable</b>, a sorted structure in memory. Four writes arrive: k3, k1, k7, k5.', run: function (a) {
        lsPaint(a, { mem: LS_M1, glow: ['dbi-ls-mem'] });
        H.say(a, 'dbi-ls-n', 'blue', 'The memtable keeps them sorted by key, whatever order they came in.');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: 'The memtable is full, so it is written to disk in one go as <b>SSTable 1</b>: a sorted file that will <b>never change</b>. The memtable starts empty again.', run: function (a) {
        lsPaint(a, { mem: [], s1: true, glow: ['dbi-ls-s1'] });
        a.spawn('dbi-ls-s1', 'dbi-ls-mem');
        H.say(a, 'dbi-ls-n', 'purple', 'One big sequential write instead of many small random ones: this is why LSM writes are fast.');
      }, wait: 3600 },
      { line: [15, 16, 17], say: 'More writes: a new value for k3, k9, a <b>delete</b> of k1, and k4. A delete is just another write: a <b>tombstone</b> marker.', run: function (a) {
        lsPaint(a, { mem: LS_M2, s1: true, glow: ['dbi-ls-mem'] });
        H.say(a, 'dbi-ls-n', 'amber', 'Old k3 = a and k1 = b still sit in SSTable 1. Nothing is overwritten.');
      }, wait: 3600 },
      { line: [4, 5, 6, 7], say: 'Flush again: <b>SSTable 2</b>, newer than SSTable 1. Now the same key can live in several files.', run: function (a) {
        lsPaint(a, { mem: [], s1: true, s2: true, glow: ['dbi-ls-s2'] });
        a.spawn('dbi-ls-s2', 'dbi-ls-mem');
        H.say(a, 'dbi-ls-n', 'purple', 'Reads must look at the newest data first.');
      }, wait: 3200 },
      { line: [8, 9, 10, 11, 13, 18], say: 'GET k3: not in the memtable; SSTable 2 has <b>k3 = e</b>. Newest wins, so the old “a” in SSTable 1 is ignored.', run: function (a) {
        var m2 = {}; m2.k3 = LS_HIT; var m1 = {}; m1.k3 = LS_OLD;
        lsPaint(a, { mem: [], s1: true, s2: true, m1: m1, m2: m2, read: ['k3', 'e'], glow: ['dbi-ls-s2'] });
        H.say(a, 'dbi-ls-n', 'green', 'Search order: memtable → newest SSTable → older SSTables.');
      }, wait: 3600 },
      { line: [11, 12, 13, 18], say: 'GET k5: SSTable 2’s <b>bloom filter</b> answers “definitely not here”, so that file is skipped without reading it. SSTable 1 has <b>k5 = d</b>.', run: function (a) {
        var m1 = {}; m1.k5 = LS_HIT;
        lsPaint(a, { mem: [], s1: true, s2: true, m1: m1, read: ['k5', 'd'], glow: ['dbi-ls-s1'], dim: ['dbi-ls-s2'], bloom2: 'bloom: no k5', t2: 'gray' });
        H.say(a, 'dbi-ls-n', 'green', 'A bloom filter is a small bit array: it can say “maybe” or “no”, never a wrong “no”. It saves most useless file reads.');
      }, wait: 4000 },
      { line: [12, 13, 18], say: 'GET k1: SSTable 2 has a <b>tombstone</b> for k1, so the answer is “not found”, even though SSTable 1 still holds k1 = b.', run: function (a) {
        var m2 = {}; m2.k1 = LS_HIT; var m1 = {}; m1.k1 = LS_OLD;
        lsPaint(a, { mem: [], s1: true, s2: true, m1: m1, m2: m2, read: ['k1', 'not found'], glow: ['dbi-ls-s2'] });
        H.say(a, 'dbi-ls-n', 'red', 'The tombstone hides older values until compaction removes them for good.');
      }, wait: 3800 },
      { line: [19, 20, 21, 22, 23], say: '<b>Compaction</b> merges the files in the background: newer values win, overwritten values and tombstones disappear. Two files become one with <b>5 keys</b>.', run: function (a) {
        lsPaint(a, { mem: [], s1: true, s2: true, merged: true, dim: ['dbi-ls-s1', 'dbi-ls-s2'] });
        H.say(a, 'dbi-ls-n', 'amber', 'Data is rewritten several times over its life: <b>write amplification</b>. Compaction also uses disk bandwidth and CPU.');
      }, wait: 4000 },
      { line: 18, say: 'Trade-off: LSM trees win on <b>write-heavy</b> loads and compress well; B-trees give more predictable <b>reads</b>. Many systems offer both.', run: function (a) {
        lsPaint(a, { mem: [], merged: true }, ['dbi-ls-moral']);
        H.say(a, 'dbi-ls-n', 'blue', 'Example: MyRocks puts an LSM engine (RocksDB) under MySQL for write-heavy tables.');
      }, wait: 3800 }
    ]
  });

  /* ======================= 12. Replication and failover ======================= */
  var RP_P = 1000, RP_R1 = 1000, RP_R2 = 960, RP_FSYNC = 2, RP_RTT = 1, RP_NEED = 990;
  var RP_LAG2 = RP_P - RP_R2;
  if (RP_LAG2 !== 40 || RP_FSYNC + RP_RTT !== 3 || RP_R2 >= RP_NEED || RP_P - RP_R1 !== 0) throw new Error('replication: data');
  var rp = H.reg();
  var rpCard = function (id, x, y, title, w) {
    return rp.I(id, x, y, '<div class="hd">' + title + '</div><div class="dbi-kv"><i>WAL position (LSN)</i><b id="' + id + 'l">–</b></div><div class="dbi-kv"><i id="' + id + 'k">lag</i><b id="' + id + 'v">–</b></div>', { w: w, cls: 'card gray' });
  };
  /* st: lsns, lag texts, tones, primary down, client shown */
  var rpPaint = function (a, st, extra) {
    var on = ['dbi-rp-p', 'dbi-rp-r1', 'dbi-rp-r2', 'dbi-rp-n'].concat(st.down ? [] : ['dbi-rp-w1', 'dbi-rp-w2']);
    if (st.client) on.push('dbi-rp-app');
    if (st.down) on.push('dbi-rp-x');
    rp.paint(a, on.concat(extra || []));
    a.text('dbi-rp-pl', String(RP_P)); a.text('dbi-rp-pk', 'commit waits'); a.text('dbi-rp-pv', st.commit || '2 ms');
    a.text('dbi-rp-r1l', String(st.l1 || RP_R1)); a.text('dbi-rp-r1v', st.v1 || '0 records');
    a.text('dbi-rp-r2l', String(st.l2 || RP_R2)); a.text('dbi-rp-r2v', st.v2 || RP_LAG2 + ' records');
    tone(a, 'dbi-rp-p', st.pt || 'blue'); tone(a, 'dbi-rp-r1', st.t1 || 'green'); tone(a, 'dbi-rp-r2', st.t2 || 'amber');
    a.text('dbi-rp-r1h', st.h1 || 'replica r1 · sync'); a.text('dbi-rp-ph', st.ph || 'primary');
    a.rm('dbi-rp-p dbi-rp-r1 dbi-rp-r2', 'glow');
    (st.glow || []).forEach(function (id) { a.add(id, 'glow'); });
  };

  S.push({
    level: 'adv', id: 'replication', title: 'Replication and Failover', pillar: 'Availability', file: 'replication.py',
    tag: 'The primary streams its <b>write-ahead log</b> to replicas. <b>Synchronous</b> replicas lose nothing but slow commits; <b>asynchronous</b> ones are fast but can lag, and lag decides what a failover loses.',
    code: [
      'primary = 1000            # last LSN written',
      'R = {"r1": {"mode": "sync", "lsn": 1000},',
      '     "r2": {"mode": "async", "lsn": 960}}',
      'FSYNC, RTT = 2, 1         # ms, examples',
      'def commit_ms():',
      '    sync = any(r["mode"] == "sync"',
      '               for r in R.values())',
      '    return FSYNC + (RTT if sync else 0)',
      'print(commit_ms())               # 3',
      'def lag(name):',
      '    return primary - R[name]["lsn"]',
      'print(lag("r1"), lag("r2"))      # 0 40',
      'def can_read(name, need):  # read-your-writes',
      '    return R[name]["lsn"] >= need',
      'print(can_read("r2", 990))  # False: primary',
      'best = min(R, key=lag)    # failover target',
      'print(best, lag(best))    # r1 0: no loss'
    ].join('\n'),
    html: svg(rp.W('dbi-rp-w1', 'M 250 150 L 516 86') + rp.W('dbi-rp-w2', 'M 250 196 L 516 252')) +
      rp.I('dbi-rp-app', 30, 30, '<span class="dbi-badge blue">app servers</span>', {}) +
      rp.I('dbi-rp-p', 30, 120, '<div class="hd" id="dbi-rp-ph">primary</div><div class="dbi-kv"><i>WAL position (LSN)</i><b id="dbi-rp-pl">–</b></div><div class="dbi-kv"><i id="dbi-rp-pk">commit waits</i><b id="dbi-rp-pv">–</b></div>', { w: 220, cls: 'card blue' }) +
      rp.I('dbi-rp-x', 30, 120, 'primary DOWN', { w: 220, h: 112, cls: 'dbi-crash' }) +
      rpCard('dbi-rp-r1', 520, 30, '<span id="dbi-rp-r1h">replica r1 · sync</span>', 260) +
      rpCard('dbi-rp-r2', 520, 196, 'replica r2 · async', 260) +
      rp.note('dbi-rp-n', 30, 300, 470) +
      rp.moral('dbi-rp-moral', 400, 'Sync for zero loss, async for speed: replication lag is your possible data loss'),
    steps: [
      { line: [0, 1, 2], say: 'One <b>primary</b> takes all writes. Two <b>replicas</b> keep copies. Each server’s progress is its position in the write-ahead log, the <b>LSN</b>.', run: function (a) {
        rpPaint(a, { l2: RP_P, v2: '0 records' });
        H.say(a, 'dbi-rp-n', 'blue', 'Replicas are read-only copies. They exist for failover and to spread read traffic.');
      }, wait: 3600 },
      { line: [0, 11], say: 'The primary <b>streams WAL records</b> to the replicas, which replay them, exactly like crash recovery that never ends.', run: function (a) {
        rpPaint(a, { l2: RP_P, v2: '0 records' });
        a.send('dbi-rp-p', 'dbi-rp-r1', 'WAL'); a.later(250, function () { a.send('dbi-rp-p', 'dbi-rp-r2', 'WAL'); });
        H.say(a, 'dbi-rp-n', 'blue', 'This is physical (WAL) replication. Logical replication sends row changes instead, and can copy single tables.');
      }, wait: 3400 },
      { line: [2, 9, 10, 11], say: 'Replica r2 is <b>asynchronous</b>: the primary does not wait for it. Under heavy load it falls behind: LSN ' + RP_R2 + ', a lag of <b>' + RP_LAG2 + ' records</b>.', run: function (a) {
        rpPaint(a, { glow: ['dbi-rp-r2'] });
        H.say(a, 'dbi-rp-n', 'amber', 'Lag is often measured in seconds or bytes of WAL. Watch it on a dashboard.');
      }, wait: 3600 },
      { line: [1, 3, 4, 5, 6, 7, 8], say: 'Replica r1 is <b>synchronous</b>: a commit is confirmed only after r1 has the record too. Commits take <b>' + (RP_FSYNC + RP_RTT) + ' ms instead of ' + RP_FSYNC + ' ms</b> (example numbers), but r1 never lags.', run: function (a) {
        rpPaint(a, { commit: (RP_FSYNC + RP_RTT) + ' ms', glow: ['dbi-rp-r1'] });
        a.send('dbi-rp-r1', 'dbi-rp-p', 'ack');
        H.say(a, 'dbi-rp-n', 'green', 'The extra time is one network round trip. Across regions it grows, which is why sync replicas are usually nearby.');
      }, wait: 4000 },
      { line: 12, say: 'Replicas can serve <b>reads</b>, taking load off the primary: reports, search pages, dashboards.', run: function (a) {
        rpPaint(a, { commit: '3 ms', client: true });
        a.send('dbi-rp-r1', 'dbi-rp-app', 'rows'); a.later(250, function () { a.send('dbi-rp-r2', 'dbi-rp-app', 'rows'); });
        H.say(a, 'dbi-rp-n', 'blue', 'Writes still go only to the primary.');
      }, wait: 3200 },
      { line: [12, 13, 14], say: 'A user saves a profile (LSN ' + RP_NEED + ') and reloads the page, which reads from r2, still at ' + RP_R2 + '. The <b>old data</b> comes back: a read-your-writes problem.', run: function (a) {
        rpPaint(a, { commit: '3 ms', client: true, t2: 'red', glow: ['dbi-rp-r2'] });
        H.say(a, 'dbi-rp-n', 'red', 'Fixes: read your own recent writes from the primary, or wait until the replica has reached the LSN you wrote.');
      }, wait: 4000 },
      { line: 15, say: 'The primary’s server dies. Writes stop. Someone, or an automated tool, must choose a new primary.', run: function (a) {
        rpPaint(a, { commit: '3 ms', down: true });
        a.flash('dbi-rp-x', 'shake');
        H.say(a, 'dbi-rp-n', 'red', 'Tools such as Patroni (PostgreSQL) or managed cloud databases automate this decision.');
      }, wait: 3400 },
      { line: [15, 16], say: '<b>Failover</b>: promote the most up-to-date replica, r1 (LSN 1000). It had every commit, so <b>nothing is lost</b> (RPO = 0). Promoting r2 would lose 40 records.', run: function (a) {
        rpPaint(a, { commit: '3 ms', down: true, h1: 'r1 · NEW PRIMARY', l1: RP_R1, v1: 'takes writes', t1: 'green', glow: ['dbi-rp-r1'] });
        H.say(a, 'dbi-rp-n', 'green', 'RPO = how much data you may lose; RTO = how long you may be down. Lag sets the RPO of async replicas.');
      }, wait: 4200 },
      { line: 15, say: 'Danger: if the old primary comes back still thinking it is primary, two servers accept writes: <b>split brain</b>. It must be <b>fenced</b> off first.', run: function (a) {
        rpPaint(a, { commit: 'fenced', ph: 'old primary', pt: 'gray', h1: 'r1 · NEW PRIMARY', v1: 'takes writes', t1: 'green' });
        H.say(a, 'dbi-rp-n', 'amber', 'Fencing = cutting the old primary off (power, network or storage) so it cannot accept writes. It rejoins later as a replica.');
      }, wait: 4000 },
      { line: 16, say: 'Choose per system: a sync replica nearby for zero loss, async replicas far away for disasters and reads.', run: function (a) {
        rpPaint(a, { commit: '3 ms' }, ['dbi-rp-moral']);
        a.hide('dbi-rp-n');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lost-update': {
      facts: [['Lost update', 'Two read-modify-write transactions overwrite each other; one change vanishes.'],
        ['Write skew', 'Two transactions read the same data and update different rows, together breaking a rule.'],
        ['SELECT … FOR UPDATE', 'Reads rows and locks them, so other writers wait.'],
        ['SQLSTATE 40001', 'Serialization failure: the transaction must be retried.']],
      pitfalls: ['Computing new values in application code from a plain SELECT.',
        'Turning on SERIALIZABLE without adding retry logic.',
        'Believing REPEATABLE READ prevents write skew: under snapshot isolation it does not.'],
      uses: ['Stock and seat counts in shops and ticket systems.',
        'Rules across rows: on-call rosters, account limits, booking overlaps.'],
      interview: [{ q: 'How do you prevent a lost update on a counter?', a: 'Use an atomic UPDATE (SET n = n − 1), or lock the row with SELECT … FOR UPDATE, or use SERIALIZABLE with retries.' },
        { q: 'What is write skew?', a: 'Two transactions each read a shared condition, then update different rows; each is valid alone, together they break the rule.' }]
    },
    'deadlocks': {
      facts: [['Shared / exclusive lock', 'Shared locks are compatible with each other; exclusive locks conflict with everything.'],
        ['Wait-for graph', 'Edges from waiting transactions to the ones holding the locks they need.'],
        ['deadlock_timeout', 'PostgreSQL waits this long (1 s by default) before checking for a deadlock.'],
        ['SQLSTATE 40P01', 'PostgreSQL error code for a detected deadlock.']],
      pitfalls: ['Updating rows in whatever order the request lists them.',
        'Holding a transaction open while calling another service or waiting for a user.',
        'Treating deadlock errors as fatal instead of retrying.'],
      uses: ['Money transfers between two accounts.',
        'Batch jobs that update many rows while users edit the same rows.'],
      interview: [{ q: 'How does a database resolve a deadlock?', a: 'It detects a cycle in the wait-for graph and rolls back one transaction (the victim), releasing its locks.' },
        { q: 'How do you prevent deadlocks in transfers?', a: 'Always lock the rows in the same global order, for example by ascending account id.' }]
    },
    'lsm-tree': {
      facts: [['Memtable', 'Sorted in-memory buffer for recent writes, protected by a log.'],
        ['SSTable', 'Sorted String Table: an immutable sorted file on disk.'],
        ['Tombstone', 'A marker that records a delete until compaction removes the key.'],
        ['Bloom filter', 'Small probabilistic structure: “maybe present” or “definitely absent”.']],
      pitfalls: ['Ignoring compaction: when it falls behind, reads slow down and disk use grows.',
        'Workloads with many deletes leave many tombstones that slow range reads.',
        'Comparing engines on a short benchmark that ends before compaction starts.'],
      uses: ['Write-heavy systems: event logs, time series, messaging, metrics.',
        'Embedded key-value stores inside other databases (RocksDB is widely embedded).'],
      interview: [{ q: 'Why are LSM writes fast?', a: 'Writes go to memory and the log, and flushes are large sequential writes; nothing is updated in place.' },
        { q: 'What is the main read cost of an LSM tree?', a: 'A key may be in several files, so a read may check the memtable and several SSTables; bloom filters and compaction limit this.' }]
    },
    'replication': {
      facts: [['Synchronous replica', 'Commit waits until the replica has the record: no loss, slower commits.'],
        ['Asynchronous replica', 'Commit does not wait: fast, but a failover can lose the lag.'],
        ['RPO / RTO', 'Recovery point objective (data you may lose) and recovery time objective (time you may be down).'],
        ['Fencing', 'Making sure the old primary cannot accept writes after a failover.']],
      pitfalls: ['Reading from replicas right after a write and showing users old data.',
        'Making a far-away replica synchronous and slowing every commit.',
        'Failing over without fencing and ending up with two primaries.'],
      uses: ['High availability inside one region with a sync standby.',
        'Disaster recovery in another region with an async replica.'],
      interview: [{ q: 'What decides the data loss in an async failover?', a: 'The replica’s lag at the moment the primary failed: everything not yet replayed is lost.' },
        { q: 'How do you give users read-your-writes with replicas?', a: 'Route a user’s reads to the primary for a short time after they write, or wait until the replica reaches the LSN of their write.' }]
    }
  });
})();
