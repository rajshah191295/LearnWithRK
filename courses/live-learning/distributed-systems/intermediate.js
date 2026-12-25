/* Distributed Systems track: Intermediate lessons (level 'mid'): queues and at-least-once delivery,
 * leader-follower replication, partitioning with hashing.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * Every step calls D(a, k), which paints the full end state of step k, so jumping lands on the same picture
 * as playback. Every class and id starts with tdistribute- (CSS: core.css shared + intermediate.css).
 * People, companies and figures are fictional examples. Numbers on stage come from the fixed data below;
 * a check throws if they drift. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tdistribute-';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't"></span>', { w: w, cls: P + 'note gray hidden' }); };
  var note = function (a, id, t, html) { a.show(id); tone(a, id, t); a.text(id + 't', html); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var painter = function (all) {
    return function (a, shown) {
      var on = shown.filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  var finder = function (code) {
    return function () {
      var out = [];
      [].slice.call(arguments).forEach(function (t) {
        var i = code.findIndex(function (l) { return l.indexOf(t) >= 0; });
        if (i < 0) throw new Error('distributed-systems: no code line ' + t);
        out.push(i);
      });
      return out;
    };
  };
  var S = [];

  /* ======================= 4. Queues and at-least-once delivery ======================= */
  var Q_IN = 120, Q_PER = 50, Q_VIS = 30, Q_MAX = 3, Q_MIN = 10;
  var Q_GROW = Q_IN - 2 * Q_PER, Q_BACK = Q_GROW * Q_MIN * 60, Q_DRAIN = 4 * Q_PER - Q_IN, Q_SEC = Q_BACK / Q_DRAIN;
  if (Q_GROW !== 20 || Q_BACK !== 12000 || Q_DRAIN !== 80 || Q_SEC !== 150) throw new Error('ds-queues: data');
  var qCode = [
    '# Hanami Mart · order events through a queue',
    'VISIBILITY = 30     # seconds a received message stays hidden',
    'MAX_RECEIVES = 3    # then move it to the dead-letter queue',
    '',
    'def worker(queue, dlq, done_ids):',
    '    while True:',
    '        msg = queue.receive(visibility=VISIBILITY)',
    '        if msg.id in done_ids:          # seen before: skip',
    '            queue.ack(msg); continue',
    '        if msg.receive_count > MAX_RECEIVES:',
    '            dlq.send(msg); queue.ack(msg); continue',
    '        handle(msg.body)                # may crash before ack!',
    '        done_ids.add(msg.id)',
    '        queue.ack(msg)                  # delete it for good',
    '',
    'IN_RATE, PER_WORKER = 120, 50          # messages per second',
    'growth = IN_RATE - 2 * PER_WORKER      # +20/s with 2 workers',
    'print(growth * 600)                    # 12000 after 10 minutes',
    'drain = 4 * PER_WORKER - IN_RATE       # 80/s with 4 workers',
    'print(12000 / drain)                   # 150.0 seconds'
  ];
  var qAt = finder(qCode);
  var qMsg = range(6).map(function (i) { return P + 'q-m' + i; });
  var qCon = range(4).map(function (i) { return P + 'q-c' + i; });
  var qAll = [P + 'q-w1', P + 'q-w2', P + 'q-pr', P + 'q-qb', P + 'q-dlq', P + 'q-n', P + 'q-rate', P + 'q-moral'].concat(qMsg, qCon);
  var qPaint = painter(qAll);
  var Q_SLOT = function (i) { return [222 + i * 50, 92]; };
  var Q_AT_C = function (c) { return [510, 46 + c * 76]; };
  var qD = function (a, k) {
    var shown = [P + 'q-w1', P + 'q-w2', P + 'q-pr', P + 'q-qb'];
    var nCon = k >= 7 && k <= 8 ? 4 : 2;
    if (k === 8) nCon = 2;
    for (var c = 0; c < nCon; c++) shown.push(qCon[c]);
    var ctext = ['idle', 'idle', 'idle', 'idle'], ctone = ['blue', 'blue', 'blue', 'blue'];
    /* message state: [slot or consumer or 'dlq' or 'gone', label, tone] */
    var ms = qMsg.map(function (id, i) { return ['q', 'm' + (i + 1), 'blue']; });
    if (k === 1) { ms[0] = ['c0', 'm1', 'amber']; ctext[0] = 'working on m1 (hidden 30 s)'; }
    if (k >= 2) { ms[0] = ['gone']; }
    if (k === 2) ctext[0] = 'm1 done · ack → deleted';
    if (k === 3) { ms[1] = ['c1', 'm2', 'amber']; ctext[1] = 'crashed before ack'; ctone[1] = 'red'; }
    if (k === 4) { ms[1] = ['c0', 'm2', 'amber']; ctext[0] = 'm2 again (2nd delivery)'; ctext[1] = 'restarted'; }
    if (k >= 5) ms[1] = ['gone'];
    if (k === 5) { ms[2] = ['dlq', 'm3', 'red']; ctext[0] = 'm3 failed 3 times'; ctone[0] = 'amber'; }
    if (k >= 6) ms[2] = ['dlq', 'm3', 'red'];
    if (k === 6 || k === 7) {
      ms = ms.map(function (m, i) { return i === 2 ? m : ['q', '…', 'amber']; });
      for (var c2 = 0; c2 < nCon; c2++) { ctext[c2] = '50 msg/s'; ctone[c2] = 'green'; }
    }
    if (k === 8) {
      var keys = ['A1', 'B1', null, 'A2', 'B2', 'A3'];
      ms = ms.map(function (m, i) { return i === 2 ? m : ['q', keys[i], keys[i].charAt(0) === 'A' ? 'purple' : 'green']; });
      ctext[0] = 'key A: A1 → A2 → A3'; ctone[0] = 'purple';
      ctext[1] = 'key B: B1 → B2'; ctone[1] = 'green';
    }
    if (k >= 9) ms = ms.map(function (m, i) { return i === 2 ? m : ['gone']; });
    var qPos = 0;
    ms.forEach(function (m, i) {
      var id = qMsg[i];
      if (m[0] === 'gone') return;
      shown.push(id);
      a.text(id, m[1]); tone(a, id, m[2]);
      var xy = m[0] === 'q' ? Q_SLOT(qPos++) : m[0] === 'dlq' ? [222, 212] : Q_AT_C(+m[0].charAt(1));
      a.move(id, xy[0], xy[1]);
    });
    qCon.forEach(function (id, c) {
      a.text(id + 'v', ctext[c]); tone(a, id, ctone[c]);
      if (ctone[c] === 'red') a.add(id, P + 'down'); else a.rm(id, P + 'down');
    });
    if (k >= 5) shown.push(P + 'q-dlq');
    if (k === 6 || k === 7) {
      shown.push(P + 'q-rate');
      a.text(P + 'q-ratev', k === 6
        ? 'in <b>120/s</b> · out 2 × 50 = <b>100/s</b><br>backlog grows <b>+20/s</b> → <b>' + comma(Q_BACK) + '</b> after 10 min'
        : 'in <b>120/s</b> · out 4 × 50 = <b>200/s</b><br>backlog shrinks <b>80/s</b> → empty in <b>' + Q_SEC + ' s</b>');
      tone(a, P + 'q-rate', k === 6 ? 'red' : 'green');
      a.text(P + 'q-qbv', 'backlog: ' + comma(k === 6 ? Q_BACK : Q_BACK) + ' messages');
    } else a.text(P + 'q-qbv', 'queue');
    if (k <= 5 || k === 8) shown.push(P + 'q-n');
    if (k === 0) note(a, P + 'q-n', 'blue', 'The checkout service drops order events into a <b>queue</b> and moves on. Workers take them when they are ready, so a slow worker never slows checkout.');
    if (k === 1) note(a, P + 'q-n', 'amber', 'Receiving does <b>not</b> delete. m1 is only hidden for 30 s (the visibility timeout) while worker-1 handles it.');
    if (k === 2) note(a, P + 'q-n', 'green', 'Done: worker-1 sends an <b>ack</b>, and only then is m1 deleted.');
    if (k === 3) note(a, P + 'q-n', 'red', 'worker-2 takes m2 and crashes before its ack. Maybe it finished the work, maybe not.');
    if (k === 4) note(a, P + 'q-n', 'amber', 'After 30 s m2 becomes visible again and worker-1 gets it: <b>at-least-once</b> delivery. The work may run twice, so the worker skips ids in <b>done_ids</b>.');
    if (k === 5) note(a, P + 'q-n', 'red', 'm3 is a <b>poison message</b>: it fails every time. After 3 receives it goes to the <b>dead-letter queue</b> for a human to inspect, so it cannot block the rest.');
    if (k === 8) note(a, P + 'q-n', 'purple', 'Several workers do not keep order. When order matters per customer, use a <b>key</b> (here A, B) so one group handles each key in order: FIFO groups or partitions.');
    if (k >= 9) shown.push(P + 'q-moral');
    qPaint(a, shown);
  };
  S.push({
    level: 'mid', id: 'ds-queues', title: 'Queues and At-Least-Once Delivery', pillar: 'Messaging', file: 'queue.py',
    tag: 'A queue <b>decouples</b> producers from workers. Messages can arrive <b>more than once</b>, so workers must be idempotent, and you watch the <b>backlog</b>.',
    code: qCode.join('\n'),
    html: svg(wire(P + 'q-w1', 'M 162 110 L 196 110', { cls: 'drawn hidden' }) + wire(P + 'q-w2', 'M 506 110 L 556 110', { cls: 'drawn hidden' })) +
      I(P + 'q-pr', 20, 60, '<div class="hd">Checkout</div><div class="' + P + 'sub">producer</div><div class="' + P + 'val">120 msg/s</div>', { w: 142, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'q-qb', 200, 50, '<span class="' + P + 'lbl" id="' + P + 'q-qbv">queue</span>', { w: 306, h: 96, cls: P + 'qbox hidden', style: 'padding:6px 10px' }) +
      I(P + 'q-dlq', 200, 180, '<span class="' + P + 'lbl">dead-letter queue</span>', { w: 306, h: 76, cls: P + 'qbox hidden', style: 'padding:6px 10px;border-color:var(--red)' }) +
      qMsg.map(function (id, i) { var xy = Q_SLOT(i); return I(id, xy[0], xy[1], 'm' + (i + 1), { cls: P + 'msg blue hidden' }); }).join('') +
      qCon.map(function (id, c) {
        return I(id, 560, 32 + c * 76, '<div class="hd">worker-' + (c + 1) + '</div><div class="' + P + 'val" id="' + id + 'v">idle</div>', { w: 222, cls: 'card blue ' + P + 'node hidden' });
      }).join('') +
      noteBox(P + 'q-n', 20, 290, 520) +
      I(P + 'q-rate', 20, 280, '<div class="hd">Backlog maths</div><div class="' + P + 'val" id="' + P + 'q-ratev">–</div>', { w: 520, cls: 'card gray ' + P + 'node hidden' }) +
      moral(P + 'q-moral', 'Ack after the work, make workers idempotent, watch the backlog'),
    steps: [
      { line: qAt('# Hanami Mart'), say: 'Checkout publishes <b>order events</b> to a queue at 120 messages per second. Workers pull them at their own pace.', run: function (a) { qD(a, 0); }, wait: 3400 },
      { line: qAt('VISIBILITY =', 'msg = queue.receive'), say: 'worker-1 receives m1. The message is <b>hidden</b>, not deleted, for the visibility timeout of 30 s.', run: function (a) { qD(a, 1); }, wait: 3400 },
      { line: qAt('handle(msg.body)', 'queue.ack(msg)                  #'), say: 'When the work is done the worker <b>acks</b>, and the queue deletes m1 for good.', run: function (a) { qD(a, 2); }, wait: 3000 },
      { line: qAt('may crash before ack'), say: 'worker-2 takes m2 and <b>crashes</b> before it can ack. The queue does not know whether the work happened.', run: function (a) { qD(a, 3); a.flash(qCon[1], 'shake'); }, wait: 3400 },
      { line: qAt('if msg.id in done_ids', 'queue.ack(msg); continue', 'done_ids.add'), say: 'The timeout ends and m2 comes back. This is <b>at-least-once</b> delivery: never lost, sometimes repeated, so the worker checks <b>done_ids</b> first.', run: function (a) { qD(a, 4); }, wait: 4000 },
      { line: qAt('MAX_RECEIVES = 3', 'if msg.receive_count', 'dlq.send'), say: 'A message that fails every time would loop forever. After 3 receives it moves to a <b>dead-letter queue</b> and raises an alert.', run: function (a) { qD(a, 5); a.flash(qMsg[2]); }, wait: 3600 },
      { line: qAt('IN_RATE', 'growth =', 'print(growth'), say: 'During a sale 120 msg/s arrive but two workers handle only 100. The <b>backlog</b> grows by 20 every second: 12,000 messages after 10 minutes.', run: function (a) { qD(a, 6); }, wait: 3800 },
      { line: qAt('drain =', 'print(12000'), say: 'Add two workers: 200 out, 120 in, so the backlog shrinks by 80 per second and is gone in <b>150 s</b>. Scale on backlog and message age, not on CPU.', run: function (a) { qD(a, 7); a.flash(qCon.slice(2)); }, wait: 3800 },
      { line: qAt('def worker'), say: 'With many workers the order is lost. Give each message a <b>key</b> (the customer or order id) so that one worker handles each key in order.', run: function (a) { qD(a, 8); }, wait: 3800 },
      { line: qAt('queue.ack(msg)                  #'), say: 'A queue buys calm producers and elastic workers. In return, expect duplicates and watch the backlog.', run: function (a) { qD(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 5. Leader-follower replication ======================= */
  var RP_LOCAL = 2, RP_ACK = { f1: 3, f2: 30 };
  var RP_ASYNC = RP_LOCAL, RP_SEMI = RP_LOCAL + Math.min(RP_ACK.f1, RP_ACK.f2), RP_SYNC = RP_LOCAL + Math.max(RP_ACK.f1, RP_ACK.f2);
  var RP_POS = { leader: 103, f1: 102, f2: 98 };
  if (RP_ASYNC !== 2 || RP_SEMI !== 5 || RP_SYNC !== 32 || RP_POS.leader - RP_POS.f2 !== 5) throw new Error('ds-replication: data');
  var pCode = [
    '# Hanami Mart · one leader, two followers',
    'LOCAL_MS = 2                  # leader writes to its own disk',
    'ACK_MS = {"f1": 3, "f2": 30}  # follower round trip (f2 far away)',
    '',
    'def commit_latency(mode):',
    '    if mode == "async":       # confirm at once, ship later',
    '        return LOCAL_MS',
    '    if mode == "semi-sync":   # wait for the fastest follower',
    '        return LOCAL_MS + min(ACK_MS.values())',
    '    return LOCAL_MS + max(ACK_MS.values())   # sync: wait for all',
    '',
    'for m in ("async", "semi-sync", "sync"):',
    '    print(m, commit_latency(m))    # 2, 5, 32 ms',
    '',
    'pos = {"leader": 103, "f1": 102, "f2": 98}',
    'def can_read_own_write(node, my_write_pos):',
    '    return pos[node] >= my_write_pos   # else ask the leader'
  ];
  var pAt = finder(pCode);
  var pAll = [P + 'p-cl', P + 'p-ld', P + 'p-f1', P + 'p-f2', P + 'p-w0', P + 'p-w1', P + 'p-w2', P + 'p-n', P + 'p-lat', P + 'p-moral'];
  var pPaint = painter(pAll);
  var pNode = function (a, id, pos, extra, t, down) {
    a.text(id + 'v', 'log … ' + pos + (extra ? ' · ' + extra : ''));
    tone(a, id, t);
    if (down) a.add(id, P + 'down'); else a.rm(id, P + 'down');
  };
  var pD = function (a, k) {
    var shown = [P + 'p-cl', P + 'p-ld', P + 'p-f1', P + 'p-f2', P + 'p-w0', P + 'p-w1', P + 'p-w2'];
    var L = 101, F1 = k === 0 ? 100 : 101, F2 = k === 0 ? 100 : 101, ex = ['', '', ''], tn = ['purple', 'blue', 'blue'], down = [false, false, false];
    var cl = k === 0 ? 'write: bio = "hi"' : k === 2 ? 'reads → followers' : 'user Mei';
    if (k >= 3) { L = RP_POS.leader; F1 = RP_POS.f1; F2 = RP_POS.f2; ex[2] = 'lag 5'; tn[2] = 'amber'; }
    if (k === 4) { cl = 'wrote 103, read f2: <b>old bio!</b>'; tn[2] = 'red'; }
    if (k === 5) { F1 = 103; F2 = 103; ex = ['', 'ack 3 ms', 'ack 30 ms']; tn = ['purple', 'green', 'green']; }
    if (k === 6) { F1 = 103; F2 = 98; ex = ['', 'ack 3 ms', 'later']; tn = ['purple', 'green', 'amber']; }
    if (k === 7) { ex = ['crashed', 'promoted', '']; tn = ['red', 'purple', 'amber']; down[0] = true; cl = 'write 103 was confirmed…'; }
    if (k >= 8) { F1 = 103; ex = ['crashed', 'promoted', '']; tn = ['red', 'purple', 'amber']; down[0] = true; cl = 'write 103 is safe'; }
    pNode(a, P + 'p-ld', L, ex[0], tn[0], down[0]);
    pNode(a, P + 'p-f1', F1, ex[1], tn[1], down[1]);
    pNode(a, P + 'p-f2', F2, ex[2], tn[2], down[2]);
    a.text(P + 'p-ldh', k >= 7 ? 'old leader' : 'leader');
    a.text(P + 'p-f1h', k >= 7 ? 'f1 → new leader' : 'follower f1');
    a.text(P + 'p-clv', cl);
    tone(a, P + 'p-cl', k === 4 || k === 7 ? 'red' : k >= 8 ? 'green' : 'blue');
    if (k >= 5 && k <= 6) {
      shown.push(P + 'p-lat');
      a.text(P + 'p-latv', k === 5 ? '<b>sync</b>: 2 + max(3, 30) = <b>' + RP_SYNC + ' ms</b> per write. If f2 is down, writes stop.'
        : '<b>semi-sync</b>: 2 + min(3, 30) = <b>' + RP_SEMI + ' ms</b>. Each write is on 2 machines before the OK.');
      tone(a, P + 'p-lat', k === 5 ? 'amber' : 'green');
    } else shown.push(P + 'p-n');
    if (k === 0) note(a, P + 'p-n', 'blue', 'All <b>writes</b> go to one node, the leader. It appends each change to its log as entry 101.');
    if (k === 1) note(a, P + 'p-n', 'blue', 'The leader streams its log; followers apply the <b>same entries in the same order</b>, so all copies end up equal.');
    if (k === 2) note(a, P + 'p-n', 'green', '<b>Reads</b> can go to any copy, so read traffic spreads over three machines.');
    if (k === 3) note(a, P + 'p-n', 'amber', '<b>Async</b>: the leader says OK after its own write (2 ms) and ships later. f2 is busy and <b>5 entries behind</b>.');
    if (k === 4) note(a, P + 'p-n', 'red', 'Mei saves her bio (103) and reloads from f2 (98): her change is gone. Fix: read <b>your own writes</b> from the leader, or from a follower that has reached 103.');
    if (k === 7) note(a, P + 'p-n', 'red', 'The leader dies. f1 is the most up to date (102) and is promoted, but entry 103 was already confirmed to Mei and is <b>lost</b>.');
    if (k >= 8) note(a, P + 'p-n', 'green', 'With semi-sync f1 already had 103, so nothing confirmed is lost. Also <b>fence</b> the old leader so it cannot accept writes if it comes back.');
    if (k >= 9) shown.push(P + 'p-moral');
    pPaint(a, shown);
  };
  var pCard = function (id, x, y, head, w) {
    return I(id, x, y, '<div class="hd" id="' + id + 'h">' + head + '</div><div class="' + P + 'val" id="' + id + 'v">–</div>', { w: w || 210, cls: 'card blue ' + P + 'node hidden' });
  };
  S.push({
    level: 'mid', id: 'ds-replication', title: 'Leader–Follower Replication', pillar: 'Replication', file: 'replica.py',
    tag: 'One leader takes the writes and ships its log to followers. <b>Async</b> is fast but can lag and lose data; <b>sync</b> is safe but slower.',
    code: pCode.join('\n'),
    html: svg(wire(P + 'p-w0', 'M 182 190 L 236 190', { cls: 'drawn hidden' }) + wire(P + 'p-w1', 'M 450 170 L 556 90', { cls: 'drawn hidden' }) +
        wire(P + 'p-w2', 'M 450 210 L 556 278', { cls: 'drawn hidden' })) +
      I(P + 'p-cl', 20, 150, '<div class="hd">App</div><div class="' + P + 'val" id="' + P + 'p-clv">–</div>', { w: 162, cls: 'card blue ' + P + 'node hidden' }) +
      pCard(P + 'p-ld', 240, 150, 'leader') +
      pCard(P + 'p-f1', 560, 50, 'follower f1', 222) +
      pCard(P + 'p-f2', 560, 240, 'follower f2', 222) +
      noteBox(P + 'p-n', 20, 290, 520) +
      I(P + 'p-lat', 20, 290, '<div class="hd">Commit latency</div><div class="' + P + 'val" id="' + P + 'p-latv">–</div>', { w: 520, cls: 'card gray ' + P + 'node hidden' }) +
      moral(P + 'p-moral', 'Choose how many copies must confirm before you say OK'),
    steps: [
      { line: pAt('# Hanami Mart'), say: 'Hanami Mart keeps three copies of its database. One node, the <b>leader</b>, accepts every write and records it in a log.', run: function (a) { pD(a, 0); }, wait: 3400 },
      { line: pAt('# Hanami Mart'), say: 'The followers replay the leader\'s log <b>in order</b>. Same start, same changes, same order: same data.', run: function (a) { pD(a, 1); a.send(P + 'p-ld', P + 'p-f1', '101', ''); a.send(P + 'p-ld', P + 'p-f2', '101', ''); }, wait: 3200 },
      { line: pAt('# Hanami Mart'), say: 'Reads can be served by followers too. That is the main way to <b>scale reads</b> without touching the writer.', run: function (a) { pD(a, 2); }, wait: 3000 },
      { line: pAt('if mode == "async"', 'return LOCAL_MS'), say: 'In <b>async</b> mode the leader confirms after its own disk write, only 2 ms. A busy follower can fall behind: <b>replication lag</b>.', run: function (a) { pD(a, 3); }, wait: 3600 },
      { line: pAt('pos = {', 'def can_read_own_write', 'return pos[node]'), say: 'Lag hurts users. Mei saves, reloads from the lagging follower, and sees the old value. Route her own reads to a copy that has her write.', run: function (a) { pD(a, 4); a.flash(P + 'p-f2', 'shake'); }, wait: 4000 },
      { line: pAt('return LOCAL_MS + max'), say: 'In <b>sync</b> mode the leader waits for every follower. No lag, but each write costs 32 ms, and one dead follower stops all writes.', run: function (a) { pD(a, 5); }, wait: 3600 },
      { line: pAt('if mode == "semi-sync"', 'return LOCAL_MS + min'), say: 'The common middle: <b>semi-sync</b>. Wait for the fastest follower only. 5 ms, and every confirmed write is on two machines.', run: function (a) { pD(a, 6); }, wait: 3600 },
      { line: pAt('pos = {'), say: 'Now the leader crashes. With pure async, the promoted follower is missing entry 103, a write the user was told had succeeded.', run: function (a) { pD(a, 7); a.flash(P + 'p-ld', 'shake'); }, wait: 3800 },
      { line: pAt('return LOCAL_MS + min'), say: 'Failover promotes the most up-to-date follower. With semi-sync it already holds every confirmed write. The old leader must be <b>fenced off</b>.', run: function (a) { pD(a, 8); }, wait: 3800 },
      { line: pAt('for m in'), say: 'Async, semi-sync and sync trade write speed against how much data a failover can lose.', run: function (a) { pD(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 6. Partitioning with hashing ======================= */
  var H_KEYS = ['aki', 'ben', 'chie', 'dan', 'emi', 'fumi', 'gen', 'hana', 'iku', 'jun', 'kai', 'ren'];
  var H_H = [5, 12, 23, 31, 38, 47, 55, 63, 70, 78, 86, 94];
  var H_OLD = [30, 60, 90], H_NEW = [30, 45, 60, 90];
  var ring = function (h, pts) { for (var i = 0; i < pts.length; i++) if (pts[i] >= h) return pts[i]; return pts[0]; };
  var H_M3 = H_H.map(function (h) { return h % 3; }), H_M4 = H_H.map(function (h) { return h % 4; });
  var H_R3 = H_H.map(function (h) { return ring(h, H_OLD); }), H_R4 = H_H.map(function (h) { return ring(h, H_NEW); });
  var H_MMOVE = H_H.filter(function (h, i) { return H_M3[i] !== H_M4[i]; }).length;
  var H_RMOVE = H_H.filter(function (h, i) { return H_R3[i] !== H_R4[i]; }).length;
  if (H_MMOVE !== 9 || H_RMOVE !== 2 || H_R4[3] !== 45 || H_R4[4] !== 45 || H_R3[11] !== 30) throw new Error('ds-sharding: data');
  var H_NODE = { 30: ['n1', 'blue'], 45: ['n4', 'amber'], 60: ['n2', 'green'], 90: ['n3', 'purple'] };
  var H_SH = ['blue', 'green', 'purple', 'amber'];
  var H_CX = 600, H_CY = 172, H_R = 118;
  var hxy = function (h, r) { var t = h / 100 * 2 * Math.PI; return [H_CX + r * Math.sin(t), H_CY - r * Math.cos(t)]; };
  var hCode = [
    '# Komorebi Chat · which shard holds a user?',
    'KEYS = {"aki": 5, "ben": 12, "chie": 23, "dan": 31,',
    '        "emi": 38, "fumi": 47, "gen": 55, "hana": 63,',
    '        "iku": 70, "jun": 78, "kai": 86, "ren": 94}',
    '# values = hash(user) on a 0-99 scale, kept small to read',
    '',
    'def by_mod(h, n):',
    '    return h % n',
    'moved = [k for k, h in KEYS.items() if by_mod(h, 3) != by_mod(h, 4)]',
    'print(len(moved))       # 9 of 12 move when 3 → 4 shards',
    '',
    'import bisect',
    'def by_ring(h, points):  # sorted node positions on the ring',
    '    i = bisect.bisect_left(points, h)',
    '    return points[i % len(points)]   # next node clockwise',
    'old, new = [30, 60, 90], [30, 45, 60, 90]',
    'moved = [k for k, h in KEYS.items()',
    '         if by_ring(h, old) != by_ring(h, new)]',
    'print(len(moved))       # 2 of 12: only dan and emi'
  ];
  var hAt = finder(hCode);
  var hKd = H_H.map(function (h, i) { return P + 'h-k' + i; });
  var hNd = [30, 45, 60, 90].map(function (p) { return P + 'h-n' + p; });
  var hAll = [P + 'h-tb', P + 'h-ring', P + 'h-n', P + 'h-moral'].concat(hKd, hNd);
  var hPaint = painter(hAll);
  var hCell = function (i, c) { return P + 'h-t' + i + c; };
  var hD = function (a, k) {
    var shown = [P + 'h-tb'];
    a.text(P + 'h-th3', k >= 3 ? 'ring 3' : 'mod 3');
    a.text(P + 'h-th4', k >= 3 ? 'ring 4' : 'mod 4');
    H_H.forEach(function (h, i) {
      var c3 = '', c4 = '', mv = false;
      if (k >= 1 && k < 3) c3 = 'shard ' + H_M3[i];
      if (k === 2) { c4 = 'shard ' + H_M4[i]; mv = H_M3[i] !== H_M4[i]; }
      if (k >= 4) c3 = H_NODE[H_R3[i]][0];
      if (k >= 5) { c4 = H_NODE[H_R4[i]][0]; mv = H_R3[i] !== H_R4[i]; }
      a.text(hCell(i, 3), c3); a.text(hCell(i, 4), c4);
      if (mv) a.add(hCell(i, 4), P + 'mv'); else a.rm(hCell(i, 4), P + 'mv');
      if (mv) a.add(P + 'h-r' + i, P + 'bad'); else a.rm(P + 'h-r' + i, P + 'bad');
      if (k === 7 && i === 7) a.add(P + 'h-r' + i, P + 'bad');
    });
    if (k >= 3) {
      shown.push(P + 'h-ring');
      hKd.forEach(function (id, i) {
        shown.push(id);
        var t = k < 4 ? 'gray' : H_NODE[k >= 5 ? H_R4[i] : H_R3[i]][1];
        if (k === 7) t = i === 7 ? 'red' : 'gray';
        tone(a, id, t);
      });
      shown.push(hNd[0], hNd[2], hNd[3]);
      if (k >= 5) shown.push(hNd[1]);
    }
    var nt = [
      ['blue', 'Komorebi Chat has too many users for one database. Split them into <b>shards</b> by a hash of the user key, so each machine holds a part.'],
      ['blue', 'Simple rule: shard = hash <b>mod 3</b>. Each key lands on shard 0, 1 or 2, and the load spreads out.'],
      ['red', 'Add a fourth shard and the rule becomes mod 4: <b>' + H_MMOVE + ' of 12</b> keys (75%) change shard. Moving 75% of the data is a huge job.'],
      ['blue', '<b>Consistent hashing</b> puts nodes and keys on the same ring (0–99). Nodes n1, n2, n3 sit at 30, 60 and 90.'],
      ['green', 'Each key belongs to the <b>next node clockwise</b>: 31–60 go to n2, and ren (94) wraps around to n1.'],
      ['amber', 'Add n4 at 45: only keys between 31 and 45 move, <b>' + H_RMOVE + ' of 12</b> (dan and emi). Everything else stays put.'],
      ['purple', 'Arcs are uneven: n1 owns 40% of the ring. Real systems give each server many <b>virtual nodes</b> (for example 100 points), which evens out the load.'],
      ['red', 'A <b>hot key</b> beats any hash: if hana is a celebrity with 40% of all reads, her one shard melts. Cache her data, or split the key (hana#0 … hana#9).']
    ];
    if (k <= 7) { shown.push(P + 'h-n'); note(a, P + 'h-n', nt[k][0], nt[k][1]); }
    if (k >= 8) shown.push(P + 'h-moral');
    hPaint(a, shown);
  };
  S.push({
    level: 'mid', id: 'ds-sharding', title: 'Partitioning with Hashing', pillar: 'Partitioning', file: 'shard.py',
    tag: 'Split data by a hash of the key. <b>hash mod N</b> moves most keys when N changes; a <b>consistent-hash ring</b> moves only a small share.',
    code: hCode.join('\n'),
    html: I(P + 'h-tb', 20, 14, '<table><thead><tr><th>user</th><th class="r">hash</th><th id="' + P + 'h-th3">mod 3</th><th id="' + P + 'h-th4">mod 4</th></tr></thead><tbody>' +
        H_KEYS.map(function (n, i) {
          return '<tr id="' + P + 'h-r' + i + '"><td>' + n + '</td><td class="r">' + H_H[i] + '</td><td id="' + hCell(i, 3) + '"></td><td id="' + hCell(i, 4) + '"></td></tr>';
        }).join('') + '</tbody></table>', { w: 300, cls: P + 'tbl hidden' }) +
      I(P + 'h-ring', H_CX - H_R, H_CY - H_R, '', { w: 2 * H_R, h: 2 * H_R, cls: P + 'ringd hidden' }) +
      hKd.map(function (id, i) { var xy = hxy(H_H[i], H_R); return I(id, Math.round(xy[0] - 12), Math.round(xy[1] - 12), String(H_H[i]), { cls: P + 'kd gray hidden' }); }).join('') +
      [30, 45, 60, 90].map(function (p, i) { var xy = hxy(p, H_R - 46); return I(hNd[i], Math.round(xy[0]), Math.round(xy[1]), H_NODE[p][0] + ' · ' + p, { cls: P + 'nd ' + H_NODE[p][1] + ' hidden' }); }).join('') +
      noteBox(P + 'h-n', 340, 318, 440) +
      moral(P + 'h-moral', 'Hash to spread data; use a ring so growth moves little'),
    steps: [
      { line: hAt('KEYS = {', '# values = hash'), say: 'Twelve users, each with a <b>hash</b> of their key. The hash scatters similar names, so the data spreads evenly.', run: function (a) { hD(a, 0); }, wait: 3200 },
      { line: hAt('def by_mod', 'return h % n'), say: 'The simplest placement is <b>hash mod N</b>. With 3 shards, aki (5) goes to shard 2, ben (12) to shard 0.', run: function (a) { hD(a, 1); }, wait: 3400 },
      { line: hAt('moved = [k for k, h in KEYS.items() if', 'print(len(moved))       # 9'), say: 'Growth breaks it. Going from 3 to 4 shards changes the answer for <b>9 of 12 keys</b>, and all that data must move.', run: function (a) { hD(a, 2); }, wait: 3600 },
      { line: hAt('import bisect', 'def by_ring'), say: 'A <b>consistent-hash ring</b> maps both nodes and keys onto one circle of positions 0–99.', run: function (a) { hD(a, 3); }, wait: 3200 },
      { line: hAt('i = bisect.bisect_left', 'return points[i % len'), say: 'A key belongs to the first node at or after its position, going clockwise, and wraps past 99 back to the start.', run: function (a) { hD(a, 4); }, wait: 3600 },
      { line: hAt('old, new =', 'if by_ring(h, old)', 'print(len(moved))       # 2'), say: 'Add node n4 at 45. Only the keys between 31 and 45 change owner: <b>2 of 12</b>. The other nodes keep their data.', run: function (a) { hD(a, 5); a.flash(hNd[1]); }, wait: 3800 },
      { line: hAt('old, new ='), say: 'Three points make uneven arcs. Giving each server many <b>virtual nodes</b> on the ring evens out both data and load.', run: function (a) { hD(a, 6); }, wait: 3600 },
      { line: hAt('KEYS = {'), say: 'No hash fixes a <b>hot key</b>. One very popular user can overload a single shard, so cache it or split it into sub-keys.', run: function (a) { hD(a, 7); a.flash(hKd[7], 'shake'); }, wait: 3800 },
      { line: hAt('def by_ring'), say: 'Hashing spreads the data; the ring keeps growth cheap; hot keys still need their own plan.', run: function (a) { hD(a, 8); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ds-queues': {
      facts: [['At-least-once', 'Every message is delivered, some more than once'], ['Visibility timeout', 'How long a received message stays hidden before it can be delivered again'],
        ['Ack', 'The worker tells the queue the message is done, so it can be deleted'], ['Dead-letter queue', 'Where messages go after too many failed tries'],
        ['Backlog / lag', 'Messages waiting; with rates in and out it tells you when you catch up']],
      pitfalls: ['Acking before the work is done: a crash then loses the message.', 'A visibility timeout shorter than the work, so a second worker starts the same message.', 'Scaling workers on CPU while the real signal, backlog age, keeps growing.', 'Promising "exactly once" to the business when only at-least-once plus idempotency is real.'],
      uses: ['Order, e-mail and invoice processing after checkout.', 'Smoothing traffic peaks so a database is not flooded.', 'Fan-out of events to several services (one topic, many subscribers).'],
      interview: [{ q: 'How do you get "exactly once" processing from an at-least-once queue?', a: 'You do not get it from the queue. Make the handler idempotent: record processed message ids (or use a natural key) in the same transaction as the work, and skip repeats.' },
        { q: 'Producers send 120 msg/s and each worker does 50. How many workers?', a: 'At least 3 to keep up (150/s); more to drain a backlog. With 4 workers a 12,000 backlog drains at 80/s in 150 s.' }]
    },
    'ds-replication': {
      facts: [['Leader (primary)', 'The one node that accepts writes'], ['Follower (replica)', 'Applies the leader\'s log in order; can serve reads'],
        ['Replication lag', 'How far a follower is behind the leader'], ['Semi-sync', 'Wait for at least one follower before confirming a write'],
        ['Fencing', 'Stopping an old leader from accepting writes after failover']],
      pitfalls: ['Reading from a follower right after a write and showing the user stale data.', 'Using pure async for money data, then losing confirmed writes on failover.', 'Two leaders at once (split brain) because the old one was not fenced.'],
      uses: ['Read replicas behind a web app to scale reads.', 'A standby in another zone for fast failover.', 'Feeding analytics from a replica so reports do not slow the main database.'],
      interview: [{ q: 'What is read-your-writes consistency and how do you provide it?', a: 'A user always sees their own changes. Route their reads to the leader for a short time, or to a follower whose log position is at least their last write.' },
        { q: 'Sync vs async replication?', a: 'Sync waits for followers before confirming: no data loss on failover, but slower and blocked if a follower is down. Async confirms at once: fast, but recent writes can be lost.' }]
    },
    'ds-sharding': {
      facts: [['Shard (partition)', 'A part of the data held by one node or group'], ['Partition key', 'The field whose hash decides the shard'],
        ['Consistent hashing', 'Nodes and keys on a ring; adding a node moves about 1/N of keys'], ['Virtual nodes', 'Many ring points per server, for an even spread'],
        ['Hot key', 'One key with far more traffic than others']],
      pitfalls: ['Choosing a partition key with few values (country, status), so some shards get most of the data.', 'Queries that need all shards for every request (scatter-gather) because the key does not match the access pattern.', 'Using hash mod N and then needing to grow N.'],
      uses: ['Key-value and wide-column stores spread keys on a hash ring.', 'Chat and social apps shard by user or conversation id.', 'Caches spread keys over many cache servers with consistent hashing.'],
      interview: [{ q: 'Why not hash mod N?', a: 'Changing N remaps most keys (here 9 of 12), so growing the cluster means moving most of the data. A consistent-hash ring moves only the keys in one arc.' },
        { q: 'How do you handle a hot key?', a: 'Cache it close to readers, add read replicas for its shard, or split it into sub-keys and combine on read.' }]
    }
  });
})();
