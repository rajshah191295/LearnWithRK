/* Microservices & Event-driven Architecture track: Intermediate lessons (level 'mid').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the shared kit window.MSV from core.js; every lesson has one render(a, k) that paints the full
 * picture of step k, so jumping lands on the same picture as playback. Packets are decoration only.
 * Numbers on stage come from fixed data; a check throws if they drift.
 * Every class and id starts with msv- (CSS: core.css + intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.MSV;
  var S = [];

  /* ======================= 4. Queues, acks and dead letters ======================= */
  (function () {
    var M = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'];
    var POISON = 3, MAX = 3;
    /* simulate exactly what the code panel does */
    var q = M.slice(), att = {}, done = [], dlq = [];
    while (q.length) {
      var m = q.shift();
      att[m] = (att[m] || 0) + 1;
      if (m !== M[POISON]) done.push(m);
      else if (att[m] >= MAX) dlq.push(m);
      else q.push(m);
    }
    if (done.join() !== 'm1,m2,m3,m5,m6' || dlq.join() !== 'm4' || att.m4 !== 3) throw new Error('queues: data');
    var RX = 200, RY = 96, SLOT = 52;
    var WK = [[640, 56], [640, 150]];
    /* place of every message per step: ['q', slot] | ['w', worker] | ['d', doneIndex] | ['x'] (dead-letter queue)
       and its label (attempts) and tone */
    var PLAN = [
      [['q', 0], ['q', 1], ['q', 2], ['q', 3], ['q', 4], ['q', 5]],
      [['w', 0], ['w', 1], ['q', 0], ['q', 1], ['q', 2], ['q', 3]],
      [['d', 0], ['d', 1], ['w', 0], ['w', 1], ['q', 0], ['q', 1]],
      [['d', 0], ['d', 1], ['d', 2], ['q', 2], ['q', 0], ['q', 1]],
      [['d', 0], ['d', 1], ['d', 2], ['w', 0], ['d', 3], ['d', 4]],
      [['d', 0], ['d', 1], ['d', 2], ['x'], ['d', 3], ['d', 4]],
      [['d', 0], ['d', 1], ['d', 2], ['x'], ['d', 3], ['d', 4]],
      [['d', 0], ['d', 1], ['d', 2], ['x'], ['d', 3], ['d', 4]],
      [['d', 0], ['d', 1], ['d', 2], ['x'], ['d', 3], ['d', 4]]
    ];
    var M4LBL = ['m4', 'm4', 'm4 · try 1', 'm4 · retry', 'm4 · try 2 ✗', 'm4 · try 3 ✗', 'm4 · try 3 ✗', 'm4 · try 3 ✗', 'm4 · try 3 ✗'];
    var msgs = K.ids('msv-qu-m', 6);
    var ALL = ['msv-qu-lbl', 'msv-qu-dn', 'msv-qu-p', 'msv-qu-q', 'msv-qu-w0', 'msv-qu-w1', 'msv-qu-dl', 'msv-qu-x', 'msv-qu-n', 'msv-qu-r1', 'msv-qu-r2', 'msv-qu-r3', 'msv-qu-al', 'msv-qu-moral'].concat(msgs);
    var paint = K.painter(ALL);
    var pos = function (p) {
      if (p[0] === 'q') return [RX + 14 + p[1] * SLOT, RY + 12];
      if (p[0] === 'w') return [548, WK[p[1]][1] + 22];
      if (p[0] === 'd') return [520 + p[1] * 52, 274];
      return [RX + 14, 286];
    };
    var render = function (a, k) {
      var on = ['msv-qu-lbl', 'msv-qu-dn', 'msv-qu-p', 'msv-qu-q', 'msv-qu-w0', 'msv-qu-w1', 'msv-qu-dl', 'msv-qu-x'].concat(msgs);
      if (k >= 1) on.push('msv-qu-n');
      if (k === 6) on.push('msv-qu-al');
      if (k >= 7) on.push('msv-qu-r1', 'msv-qu-r2', 'msv-qu-r3');
      if (k === 8) on.push('msv-qu-moral');
      paint(a, on);
      PLAN[k].forEach(function (p, i) {
        var xy = pos(p), id = msgs[i];
        a.move(id, xy[0], xy[1]);
        var t = p[0] === 'd' ? 'green' : p[0] === 'x' ? 'red' : p[0] === 'w' ? 'blue' : 'gray';
        if (i === POISON && (k === 3)) t = 'amber';
        if (i === POISON && k === 4) t = 'red';
        K.tone(a, id, t);
        a.text(id, i === POISON ? M4LBL[k] : M[i]);
      });
      var busy = [[], [0, 1], [2, 3], [], [3], [], [], [], []][k];
      [0, 1].forEach(function (w) {
        var mi = PLAN[k].map(function (p) { return p[0] === 'w' && p[1] === w; }).indexOf(true);
        a.text('msv-qu-w' + w + '-s', mi < 0 ? 'idle' : 'working on ' + M[mi]);
        K.tone(a, 'msv-qu-w' + w, mi < 0 ? 'gray' : 'blue');
      });
      if (busy.indexOf(POISON) >= 0 && k === 4) K.tone(a, 'msv-qu-w0', 'red');
      K.tone(a, 'msv-qu-dl', k >= 5 ? 'red' : 'gray');
      var NOTE = ['',
        'Two workers <b>compete</b> for messages. A received message becomes <b>invisible</b> to others while it is being worked on.',
        'When a worker finishes it sends an <b>ack</b>, and only then is the message deleted. m1 and m2 are done.',
        'm4 has bad data and throws. No ack, so after the <b>visibility timeout</b> it becomes visible again for a retry.',
        'A crash looks the same as a failure: no ack, so the message comes back. That is <b>at-least-once</b> delivery.',
        'After <b>' + MAX + ' attempts</b> m4 is moved to the <b>dead-letter queue</b> (DLQ) so it stops blocking work.',
        'An alarm fires when the DLQ is not empty. A person reads the error, fixes the data, then <b>redrives</b> the message.',
        'The queue is also a <b>buffer</b>: a spike of orders waits in line, and more workers drain it faster.',
        'Retries handle blips, the DLQ catches the hopeless cases — and every handler must be safe to run twice.'];
      if (k >= 1) K.say(a, 'msv-qu-n', ['', 'blue', 'green', 'amber', 'amber', 'red', 'red', 'blue', 'green'][k], NOTE[k]);
      K.val(a, 'msv-qu-r1', 'green', String(done.length));
      K.val(a, 'msv-qu-r2', 'red', String(dlq.length));
      K.val(a, 'msv-qu-r3', 'amber', String(att.m4));
    };
    S.push({
      level: 'mid', id: 'queues-and-retries', title: 'Queues, Acks and Dead Letters', pillar: 'Messaging', file: 'worker.py',
      tag: 'A <b>queue</b> holds work until a worker takes it. The message is deleted only after an <b>ack</b>; failures come back for a retry, and hopeless ones go to a <b>dead-letter queue</b>.',
      code: [
        'from collections import deque',
        'queue = deque(["m1", "m2", "m3", "m4", "m5", "m6"])',
        'MAX_ATTEMPTS = 3',
        'attempts, done, dlq = {}, [], []',
        'def handle(msg):',
        '    if msg == "m4":                 # bad data: fails every time',
        '        raise ValueError("no such product")',
        'while queue:',
        '    msg = queue.popleft()           # receive: now invisible to others',
        '    attempts[msg] = attempts.get(msg, 0) + 1',
        '    try:',
        '        handle(msg)',
        '        done.append(msg)            # ack: delete from the queue',
        '    except ValueError:',
        '        if attempts[msg] >= MAX_ATTEMPTS:',
        '            dlq.append(msg)         # park it for a person',
        '        else:',
        '            queue.append(msg)       # visible again after the timeout',
        'print(done)                 # [\'m1\', \'m2\', \'m3\', \'m5\', \'m6\']',
        'print(dlq, attempts["m4"])  # [\'m4\'] 3'
      ].join('\n'),
      html: svg(wire('msv-qu-x', 'M 170 116 L 196 116')) +
        K.label('msv-qu-lbl', 20, 14, 'Sakura Market · order jobs · <b>2 workers</b>') +
        K.svc('msv-qu-p', 20, 86, 150, 'orders', 'producer', 'blue') +
        I('msv-qu-q', RX, RY, '<span>queue · jobs</span>', { w: 330, h: 44, cls: 'msv-rail purple hidden' }) +
        K.svc('msv-qu-w0', WK[0][0], WK[0][1], 140, 'worker A', 'idle', 'gray', 70) +
        K.svc('msv-qu-w1', WK[1][0], WK[1][1], 140, 'worker B', 'idle', 'gray', 70) +
        K.label('msv-qu-dn', 520, 250, 'done · acked and deleted') +
        I('msv-qu-dl', RX, 276, '<span>dead-letter queue</span>', { w: 260, h: 44, cls: 'msv-rail gray hidden' }) +
        M.map(function (m, i) { return I('msv-qu-m' + i, RX + 14 + i * SLOT, RY + 12, m, { cls: 'msv-msg gray hidden' }); }).join('') +
        I('msv-qu-al', 480, 330, '🔔 alarm · DLQ depth = 1', { cls: 'msv-msg red msv-solid hidden' }) +
        K.note('msv-qu-n', 20, 162, 390) +
        K.ro('msv-qu-r1', 480, 330, 90, 'done') +
        K.ro('msv-qu-r2', 585, 330, 90, 'in DLQ') +
        K.ro('msv-qu-r3', 690, 330, 90, 'm4 tries') +
        K.moral('msv-qu-moral', 'Ack after the work, retry the blips, park the poison'),
      steps: K.steps(render, [
        [[1], 'The orders service drops six jobs on a <b>queue</b> and moves on. It does not wait for anyone to do them.', function (a) { a.send('msv-qu-p', 'msv-qu-q', 'jobs'); }],
        [[7, 8, 9], 'Two workers take one message each. While a message is taken it is <b>invisible</b>, so nobody else does the same job.'],
        [[11, 12], 'Done? The worker sends an <b>ack</b> and the queue deletes the message. Workers then take m3 and m4.', function (a) { a.send('msv-qu-w0', 'msv-qu-q', 'ack', 'ok'); }],
        [[4, 5, 6, 13, 16, 17], 'm4 throws. With no ack, the message reappears after the <b>visibility timeout</b> and waits for a retry.', function (a) { a.flash('msv-qu-m3', 'shake'); }],
        [[9, 11], 'm5 and m6 are done; m4 fails again. A crashed worker would look the same: the queue only knows “no ack yet”.'],
        [[14, 15], 'After <b>' + MAX + ' attempts</b> the queue gives up and moves m4 to the <b>dead-letter queue</b>.', function (a) { a.flash('msv-qu-m3'); }],
        [[15], 'A DLQ is an inbox for people: alarm on its depth, read the error, fix the cause, then <b>redrive</b> the message.', function (a) { a.flash('msv-qu-al'); }],
        [[18, 19], 'Result: ' + done.length + ' jobs done, ' + dlq.length + ' parked after ' + att.m4 + ' tries, and nothing lost.'],
        [[0], 'Ack only after the work is done, retry a few times, then park it for a person.', null, 4000]
      ])
    });
  })();

  /* ======================= 5. Duplicates and idempotency ======================= */
  (function () {
    var START = 1000;
    var EV = [['e-101', 48], ['e-102', 30], ['e-102', 30]];
    var naive = START, safe = START, seen = {};
    var naiveTrail = [], safeTrail = [];
    EV.forEach(function (e) {
      naive += e[1]; naiveTrail.push(naive);
      if (!seen[e[0]]) { seen[e[0]] = 1; safe += e[1]; safeTrail.push('applied'); } else safeTrail.push('skip');
    });
    if (naive !== 1108 || safe !== 1078 || naiveTrail.join() !== '1048,1078,1108' || safeTrail.join() !== 'applied,applied,skip') throw new Error('idempotency: data');
    var evs = K.ids('msv-id-e', 3), rows = K.ids('msv-id-r', 2);
    var ALL = ['msv-id-lbl', 'msv-id-bk', 'msv-id-c', 'msv-id-db', 'msv-id-bal', 'msv-id-tbl', 'msv-id-n', 'msv-id-ack', 'msv-id-x', 'msv-id-s1', 'msv-id-s2', 'msv-id-moral'].concat(evs, rows);
    var paint = K.painter(ALL);
    var EX = function (i) { return 40; }, EY = function (i) { return 92 + i * 44; };
    var render = function (a, k) {
      var on = ['msv-id-lbl', 'msv-id-bk', 'msv-id-c', 'msv-id-db', 'msv-id-bal'];
      /* which events exist / where they are: 'b' broker, 'c' consumed */
      var st = [
        ['b', 'b', ''], ['c', 'b', ''], ['c', 'c', ''], ['c', 'c', 'b'], ['c', 'c', 'c'],
        ['b', 'b', 'b'], ['c', 'c', 'c'], ['c', 'c', 'c'], ['c', 'c', 'c']][k];
      st.forEach(function (s, i) { if (s) on.push(evs[i]); });
      if (k >= 1) on.push('msv-id-n');
      if (k === 2) on.push('msv-id-ack', 'msv-id-x');
      if (k >= 5) on.push('msv-id-tbl');
      if (k >= 6) on = on.concat(rows);
      if (k === 7) on.push('msv-id-s1', 'msv-id-s2');
      if (k === 8) on.push('msv-id-moral');
      paint(a, on);
      K.wires(a, 'msv-id-ack', k === 2 ? 'msv-id-ack' : '');
      st.forEach(function (s, i) {
        a.move(evs[i], s === 'c' ? 260 : EX(i), s === 'c' ? 146 + i * 36 : EY(i));
        var t = 'purple';
        if (s === 'c') t = (k >= 6 && i === 2) || (k === 4 && false) ? 'gray' : 'green';
        if (k === 4 && i === 2) t = 'red';
        if (k >= 6 && i === 2) t = 'gray';
        K.tone(a, evs[i], t);
        a.text(evs[i], EV[i][0] + ' · +' + EV[i][1] + (i === 2 && k >= 3 ? ' (again)' : '') + (k >= 6 && s === 'c' ? (safeTrail[i] === 'skip' ? ' · skip' : ' · applied') : ''));
      });
      /* balance */
      var bal = [START, naiveTrail[0], naiveTrail[1], naiveTrail[1], naiveTrail[2], START, safe, safe, safe][k];
      var bt = k === 4 ? 'red' : k >= 6 ? 'green' : 'gray';
      a.text('msv-id-bal', '<i>rin’s points</i><b id="msv-id-bal-v">' + K.comma(bal) + (k === 4 ? ' ✗' : k >= 6 ? ' ✓' : '') + '</b>');
      K.tone(a, 'msv-id-bal', bt);
      a.text('msv-id-c-s', k >= 5 ? 'checks processed ids' : 'adds points');
      K.tone(a, 'msv-id-c', k === 4 ? 'red' : k >= 5 ? 'green' : 'blue');
      var NOTE = ['',
        'e-101 arrives: +48 points, balance 1,048, and the consumer acks.',
        'e-102 arrives: +30 points, balance 1,078. But the <b>ack is lost</b> on the network.',
        'The broker never heard the ack, so it <b>delivers e-102 again</b>. Most brokers promise <b>at-least-once</b>, not exactly-once.',
        'The naive consumer adds 30 again: <b>1,108</b>. Rin got free points; in a payment service this would be a <b>double charge</b>.',
        'Fix: keep a <b>processed_events</b> table in the same database as the balance, keyed by event id.',
        'Replay: e-101 applied, e-102 applied, the copy of e-102 is <b>skipped</b>. Balance 1,078 ✓.',
        'Record the id and apply the change in <b>one transaction</b>. And prefer changes that are safe to repeat by nature.',
        'At-least-once delivery + idempotent consumer = the effect happens exactly once.'];
      if (k >= 1) K.say(a, 'msv-id-n', ['', 'green', 'amber', 'amber', 'red', 'blue', 'green', 'blue', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'mid', id: 'idempotent-consumers', title: 'Duplicates and Idempotency', pillar: 'Reliability', file: 'loyalty.py',
      tag: 'Brokers deliver <b>at least once</b>, so the same event can arrive twice. An <b>idempotent</b> consumer remembers what it has done, so a duplicate changes nothing.',
      code: [
        'balance = {"rin": 1000}',
        'processed = set()            # lives in the same database as balance',
        'EVENTS = [{"id": "e-101", "user": "rin", "points": 48},',
        '          {"id": "e-102", "user": "rin", "points": 30},',
        '          {"id": "e-102", "user": "rin", "points": 30}]  # redelivered',
        'def naive(e):',
        '    balance[e["user"]] += e["points"]',
        'def idempotent(e):',
        '    if e["id"] in processed:',
        '        return "skip"',
        '    # one transaction: record the id AND apply the change',
        '    processed.add(e["id"])',
        '    balance[e["user"]] += e["points"]',
        '    return "applied"',
        'for e in EVENTS:',
        '    naive(e)',
        'print(balance)               # {\'rin\': 1108}  wrong',
        'balance = {"rin": 1000}',
        'for e in EVENTS:',
        '    print(e["id"], idempotent(e))',
        'print(balance)               # {\'rin\': 1078}'
      ].join('\n'),
      html: svg(wire('msv-id-ack', 'M 258 112 C 236 118, 228 150, 212 160', { cls: 'msv-hot' })) +
        K.label('msv-id-lbl', 20, 14, 'Loyalty service · consumes <b>OrderPlaced</b> · adds points') +
        I('msv-id-bk', 20, 56, '<span>broker</span>', { w: 190, h: 150, cls: 'msv-rail purple hidden' }) +
        EV.map(function (e, i) { return I('msv-id-e' + i, EX(i), EY(i), e[0], { cls: 'msv-msg purple hidden' }); }).join('') +
        K.svc('msv-id-c', 260, 60, 170, 'loyalty', 'adds points', 'blue', 70) +
        I('msv-id-x', 96, 216, '✗ ack lost', { cls: 'msv-msg red msv-solid hidden' }) +
        K.db('msv-id-db', 480, 56, 300, '▤ loyalty_db', 'gray') +
        I('msv-id-bal', 480, 96, '', { w: 300, cls: 'msv-ro hidden' }) +
        I('msv-id-tbl', 480, 166, '<span>processed_events</span>', { w: 300, h: 96, cls: 'msv-rail gray hidden' }) +
        rows.map(function (r, i) { return I(r, 496, 182 + i * 36, ['e-101', 'e-102'][i], { cls: 'msv-msg green hidden' }); }).join('') +
        K.note('msv-id-n', 20, 300, 440) +
        I('msv-id-s1', 480, 290, 'status = "PAID" · safe to repeat', { cls: 'msv-msg green hidden' }) +
        I('msv-id-s2', 480, 330, 'points += 30 · not safe to repeat', { cls: 'msv-msg red hidden' }) +
        K.moral('msv-id-moral', 'Expect duplicates; make every handler safe to run twice'),
      steps: K.steps(render, [
        [[0, 2, 3], 'The loyalty service turns each <b>OrderPlaced</b> event into points. Rin starts with 1,000.'],
        [[5, 6], 'e-101 arrives: +48. The consumer acks it.', function (a) { a.send('msv-id-bk', 'msv-id-c', 'e-101'); }],
        [[6], 'e-102 arrives: +30 → 1,078. The ack back to the broker is <b>lost</b>.', function (a) { a.send('msv-id-c', 'msv-id-bk', 'ack', 'bad'); }],
        [[4], 'No ack, so the broker <b>delivers e-102 again</b>. This is normal for at-least-once delivery.', function (a) { a.flash('msv-id-e2'); }],
        [[14, 15, 16], 'A naive consumer adds the points again: <b>1,108</b>. Wrong, and with money it would be a double charge.', function (a) { a.flash('msv-id-bal', 'shake'); }],
        [[1, 7, 8, 9], 'Make the consumer <b>idempotent</b>: store each processed event id next to the data it changes.'],
        [[17, 18, 19, 20], 'Replay all three: applied, applied, <b>skip</b>. Balance 1,078 — correct.'],
        [[10, 11, 12], 'Write the id and the change in <b>one transaction</b>; prefer “set to” over “add to” where you can.'],
        [[13], 'Duplicates will happen; idempotent handlers make them harmless.', null, 4000]
      ])
    });
  })();

  /* ======================= 6. Topics, partitions and ordering ======================= */
  (function () {
    var P = 3;
    var hash = function (key) { var s = 0; for (var i = 0; i < key.length; i++) s += key.charCodeAt(i); return s % P; };
    var EV = [['A-1', 'created'], ['B-2', 'created'], ['A-1', 'paid'], ['C-3', 'created'], ['B-2', 'paid'], ['A-1', 'shipped']];
    var log = [[], [], []], place = [];
    EV.forEach(function (e, i) { var p = hash(e[0]); place.push([p, log[p].length]); log[p].push(i); });
    var COMMIT = [1, 1, 0];
    var lag = log.map(function (l, p) { return l.length - COMMIT[p]; });
    if (hash('A-1') !== 0 || hash('C-3') !== 1 || hash('B-2') !== 2 || lag.join() !== '2,0,2' ||
      log.map(function (l) { return l.length; }).join() !== '3,1,2') throw new Error('partitions: data');
    var KT = { 'A-1': 'blue', 'B-2': 'amber', 'C-3': 'green' };
    var RX = 196, RY = function (p) { return 80 + p * 78; }, CW = 104;
    var evs = K.ids('msv-pt-e', 6), rails = K.ids('msv-pt-p', 3), cons = K.ids('msv-pt-c', 4), offs = K.ids('msv-pt-o', 3);
    var keys = K.ids('msv-pt-k', 3);
    var WIRES = K.ids('msv-pt-w', 3).concat(['msv-pt-w3']);
    var ALL = ['msv-pt-lbl', 'msv-pt-prod', 'msv-pt-n', 'msv-pt-an', 'msv-pt-moral'].concat(evs, rails, cons, offs, keys);
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-pt-lbl', 'msv-pt-prod'].concat(rails);
      if (k === 1) on = on.concat(keys);
      if (k >= 2) on = on.concat(evs);
      if (k >= 4) on = on.concat(cons.slice(0, 3));
      if (k >= 5) on = on.concat(offs);
      if (k === 6) on.push('msv-pt-an');
      if (k === 7) on.push('msv-pt-c3');
      if (k >= 1) on.push('msv-pt-n');
      if (k === 8) on.push('msv-pt-moral');
      paint(a, on);
      K.wires(a, WIRES, k >= 4 ? WIRES.slice(0, 3) : []);
      evs.forEach(function (id, i) {
        var pl = place[i];
        a.move(id, RX + 14 + pl[1] * CW, RY(pl[0]) + 9);
        K.tone(a, id, KT[EV[i][0]]);
        var dim = (k === 3 && EV[i][0] !== 'A-1') || (k >= 5 && k <= 6 && pl[1] < COMMIT[pl[0]]);
        a.rm(id, 'dim glow');
        if (dim) a.add(id, 'dim');
        if (k === 3 && EV[i][0] === 'A-1') a.add(id, 'glow');
      });
      offs.forEach(function (id, p) {
        a.move(id, RX + 8 + COMMIT[p] * CW, RY(p) + 44);
        a.text(id, '▲ next ' + COMMIT[p] + ' · lag ' + lag[p]);
        K.tone(a, id, lag[p] ? 'amber' : 'green');
      });
      cons.forEach(function (id, c) { K.tone(a, id, c === 3 ? 'gray' : 'blue'); a.text(id + '-s', c === 3 ? 'idle: no partition left' : 'reads partition ' + c); });
      var NOTE = ['',
        'Each event has a <b>key</b> (the order id). Partition = hash(key) % ' + P + ', so one key always lands in the same partition.',
        'Events are <b>appended</b> in the order they happen. Nothing is moved or deleted when it is read.',
        'Inside one partition the order is kept: A-1 is <b>created → paid → shipped</b>. Across partitions there is no global order.',
        'A <b>consumer group</b> shares the work: each partition is read by exactly one consumer in the group.',
        'Each consumer <b>commits its offset</b> (where to continue). Lag = events not yet read: ' + lag.join(' / ') + '.',
        'Because the log is kept, a new group such as <b>analytics</b> can start at offset 0 and replay everything.',
        'A 4th consumer gets <b>no partition</b> and sits idle: parallelism is capped by the partition count.',
        'Choose the key for the order you need, and enough partitions for the parallelism you need.'];
      if (k >= 1) K.say(a, 'msv-pt-n', ['', 'blue', 'blue', 'green', 'blue', 'amber', 'purple', 'gray', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'mid', id: 'partitions-ordering', title: 'Topics, Partitions and Ordering', pillar: 'Streaming', file: 'topic.py',
      tag: 'An event log splits a <b>topic</b> into <b>partitions</b>. The key decides the partition, order is kept <b>per key</b>, and a consumer group reads each partition with one consumer.',
      code: [
        'P = 3                                # partitions in topic "orders"',
        'def partition(key):                  # toy hash; real clients use e.g. murmur2',
        '    return sum(map(ord, key)) % P',
        'EVENTS = [("A-1", "created"), ("B-2", "created"), ("A-1", "paid"),',
        '          ("C-3", "created"), ("B-2", "paid"), ("A-1", "shipped")]',
        'log = {p: [] for p in range(P)}',
        'for key, what in EVENTS:',
        '    log[partition(key)].append((key, what))  # append-only',
        'for p in range(P):',
        '    print(p, log[p])',
        '# consumer group: one consumer per partition',
        'committed = {0: 1, 1: 1, 2: 0}       # next offset to read',
        'lag = {p: len(log[p]) - committed[p] for p in range(P)}',
        'print(lag)                           # {0: 2, 1: 0, 2: 2}'
      ].join('\n'),
      html: svg(K.range(4).map(function (c) {
        var y = c < 3 ? RY(c) + 22 : RY(2) + 22;
        return wire('msv-pt-w' + c, 'M 542 ' + y + ' L 586 ' + y);
      }).join('')) +
        K.label('msv-pt-lbl', 20, 14, 'Topic <b>orders</b> · ' + P + ' partitions · key = order id') +
        K.svc('msv-pt-prod', 20, 140, 150, 'orders', 'producer', 'blue') +
        rails.map(function (r, p) { return I(r, RX, RY(p), '<span>partition ' + p + '</span>', { w: 346, h: 44, cls: 'msv-rail purple hidden' }); }).join('') +
        ['A-1', 'C-3', 'B-2'].map(function (key, p) { return I('msv-pt-k' + p, RX + 120, RY(p) + 9, key + ' → partition ' + p, { cls: 'msv-msg ' + KT[key] + ' hidden' }); }).join('') +
        EV.map(function (e, i) { return I('msv-pt-e' + i, RX + 14, RY(0) + 9, e[0] + ' ' + e[1], { cls: 'msv-msg gray hidden' }); }).join('') +
        offs.map(function (o) { return I(o, RX, 0, '', { cls: 'msv-w hidden' }); }).join('') +
        cons.map(function (c, i) { return K.svc(c, 590, i < 3 ? RY(i) - 4 : RY(2) + 72, 190, 'consumer ' + (i + 1), '', 'blue'); }).join('') +
        I('msv-pt-an', 20, 230, '<div class="msv-t">analytics</div><div class="msv-s">new group · from offset 0</div>', { w: 160, cls: 'card msv-svc purple hidden' }) +
        K.note('msv-pt-n', 20, 322, 520) +
        K.moral('msv-pt-moral', 'The key sets the order; the partition count sets the parallelism'),
      steps: K.steps(render, [
        [[0], 'A topic in an event log (Kafka-style) is split into <b>partitions</b>: separate append-only logs that can live on different machines.'],
        [[1, 2], 'The producer picks the partition from the event <b>key</b>. Same key, same partition — every time.'],
        [[3, 4, 5, 6, 7, 8, 9], 'Six events are appended in time order. Each gets the next <b>offset</b> in its partition.', function (a) { a.send('msv-pt-prod', 'msv-pt-p0', 'A-1'); a.later(300, function () { a.send('msv-pt-prod', 'msv-pt-p2', 'B-2'); }); }],
        [[7], 'Order is guaranteed <b>within</b> a partition, so all of A-1’s events are read in order. That is why the key matters.'],
        [[10], 'A <b>consumer group</b> splits the partitions among its members: three consumers, one partition each.'],
        [[11, 12, 13], 'Each consumer commits the offset it will read next. <b>Lag</b> per partition: ' + lag.join(', ') + ' — a key health metric.'],
        [[5], 'Reading does not delete. Within the retention time, a new group can <b>replay</b> the topic from the start.', function (a) { a.flash('msv-pt-an'); }],
        [[0, 10], 'Add a 4th consumer and it waits idle: at most one consumer per partition within a group.', function (a) { a.flash('msv-pt-c3'); }],
        [[1], 'Pick the key for the ordering you need and the partition count for the parallelism you need.', null, 4000]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'queues-and-retries': {
      facts: [
        ['Competing consumers', 'Several workers read one queue; each message goes to one of them'],
        ['Ack', 'The worker confirms success; only then is the message deleted'],
        ['Visibility timeout', 'How long a received message stays hidden before it can be delivered again'],
        ['Dead-letter queue', 'Where messages go after too many failed attempts, for a person to inspect and redrive']
      ],
      pitfalls: [
        'Acking before the work is done: a crash then loses the message for good.',
        'A visibility timeout shorter than the real processing time: a second worker picks up the same job.',
        'Retrying forever: one poison message keeps failing and wastes workers; set a maximum and a DLQ.',
        'A DLQ nobody watches. Alarm on its depth.'
      ],
      uses: [
        'Sending emails, resizing images, generating invoices — work that can happen after the user’s request.',
        'Absorbing a traffic spike (a sale or campaign) so the backend works at a steady pace.'
      ],
      interview: [
        { q: 'Why can a queue deliver the same message twice?', a: 'If the worker crashes, times out or its ack is lost, the queue cannot tell the work was done, so it makes the message visible again. That is at-least-once delivery; consumers must be idempotent.' },
        { q: 'What is a dead-letter queue for?', a: 'To take messages that keep failing out of the main flow after a set number of attempts, so they do not block or waste workers, and so a person can inspect, fix and redrive them.' }
      ]
    },
    'idempotent-consumers': {
      facts: [
        ['At-least-once', 'Every message is delivered, but some may arrive more than once'],
        ['Idempotent', 'Doing it twice has the same effect as doing it once'],
        ['Deduplication table', 'Stores processed message ids; checked before applying a change'],
        ['Idempotency key', 'A unique id a client sends with a request so a retry is recognised (common in payment APIs)']
      ],
      pitfalls: [
        'Saving the processed id and the change in separate transactions: a crash between them gives a skip without the change, or a double change.',
        'Using a timestamp or the payload as the id; two different events can look the same. Use a unique event id.',
        'Keeping processed ids forever without a plan; keep them at least as long as redeliveries can happen.'
      ],
      uses: [
        'Payments and points: a retry must never charge or credit twice.',
        'Webhooks from outside services, which are commonly retried on timeouts.'
      ],
      interview: [
        { q: 'How do you make a consumer idempotent?', a: 'Give each message a unique id and store processed ids in the same database transaction as the change; skip ids already seen. Where possible, use naturally idempotent writes like “set status to PAID” or upserts.' },
        { q: 'Is exactly-once delivery possible?', a: 'Across a network you cannot guarantee a message is delivered exactly once in general. You get at-least-once delivery and make the effect exactly once with idempotent processing (some platforms offer exactly-once within their own boundaries).' }
      ]
    },
    'partitions-ordering': {
      facts: [
        ['Topic', 'A named stream of events, e.g. “orders”'],
        ['Partition', 'An ordered, append-only part of a topic; the unit of parallelism'],
        ['Offset', 'The position of an event in its partition; consumers commit the next offset to read'],
        ['Consumer lag', 'Latest offset minus committed offset: how far behind a consumer is']
      ],
      pitfalls: [
        'Expecting global order across partitions; order holds only within one partition.',
        'A poor key: one very busy key (a “hot” customer) overloads one partition while others are idle.',
        'Adding partitions later changes hash(key) % P, so a key can move partition and per-key order may break during the change.',
        'More consumers than partitions: the extra ones sit idle.'
      ],
      uses: [
        'Order and payment events keyed by order id, so each order’s story is processed in sequence.',
        'Feeding the same events to several teams (search, analytics, notifications), each as its own consumer group.'
      ],
      interview: [
        { q: 'How do you keep events for one order in sequence?', a: 'Use the order id as the key, so all its events go to the same partition, which keeps order; one consumer per partition in the group processes them in sequence.' },
        { q: 'What does consumer lag tell you?', a: 'How many events are waiting unread. Rising lag means consumers are slower than producers: scale consumers (up to the partition count), speed up processing, or investigate a stuck consumer.' }
      ]
    }
  });
})();
