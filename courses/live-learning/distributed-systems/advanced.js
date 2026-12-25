/* Distributed Systems track: Advanced lessons (level 'adv'): quorums, partitions and CAP with eventual
 * consistency, consensus with Raft.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * Every step calls D(a, k), which paints the full end state of step k, so jumping lands on the same picture
 * as playback. Every class and id starts with tdistribute- (CSS: core.css shared + advanced.css).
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

  /* ======================= 7. Quorums: N, W and R ======================= */
  var QN = 3, QW = 2, QR = 2;
  var Q5 = [[3, 3], [5, 1], [1, 5], [2, 2]].map(function (o) { return { w: o[0], r: o[1], ok: o[0] + o[1] > 5, wd: 5 - o[0], rd: 5 - o[1] }; });
  if (!(QW + QR > QN) || Q5.map(function (o) { return [o.ok ? 1 : 0, o.wd, o.rd].join(''); }).join() !== '122,104,140,033') throw new Error('ds-quorums: data');
  var qrCode = [
    '# Tsuki KV · N copies, W to write, R to read',
    'N, W, R = 3, 2, 2',
    'replicas = [{"v": 1}, {"v": 1}, {"v": 1}]',
    '',
    'def write(version, alive):',
    '    acks = 0',
    '    for r in alive:                  # send to all, count replies',
    '        r["v"] = version; acks += 1',
    '        if acks >= W: return "OK"    # the rest catch up later',
    '    return "FAIL"',
    '',
    'def read(chosen):',
    '    seen = [r["v"] for r in chosen[:R]]',
    '    newest = max(seen)               # highest version wins',
    '    for r in chosen[:R]:',
    '        r["v"] = newest              # read repair',
    '    return newest',
    '',
    'print(W + R > N)   # True: every read set meets every write set',
    'for w, r in [(3, 3), (5, 1), (1, 5), (2, 2)]:    # N = 5',
    '    print(w, r, w + r > 5, "write survives", 5 - w, "down")'
  ];
  var qrAt = finder(qrCode);
  var qrRep = range(3).map(function (i) { return P + 'k-r' + i; });
  var qrWire = range(3).map(function (i) { return P + 'k-l' + i; });
  var qrAll = [P + 'k-co', P + 'k-n', P + 'k-ov', P + 'k-tb', P + 'k-moral'].concat(qrRep, qrWire);
  var qrPaint = painter(qrAll);
  var qrD = function (a, k) {
    var shown = [P + 'k-co'].concat(qrRep, qrWire);
    /* per replica: version, tone, extra label, down */
    var v = [1, 1, 1], t = ['gray', 'gray', 'gray'], ex = ['', '', ''], dn = [false, false, false], co = 'N = 3 · W = 2 · R = 2', cot = 'blue';
    var wt = ['', '', ''];
    if (k >= 1) { v = [2, 2, 1]; }
    if (k === 1) { t = ['green', 'green', 'amber']; ex = ['ack', 'ack', 'slow']; co = 'write v2: 2 acks ≥ W → <b>OK</b>'; }
    if (k === 2) { t = ['gray', 'blue', 'blue']; ex = ['', 'read', 'read']; co = 'read: saw v2 and v1 → return <b>v2</b>'; }
    if (k === 3) { t = ['purple', 'green', 'blue']; ex = ['write set', 'write + read', 'read set']; co = 'W + R = 4 > N = 3'; }
    if (k === 4) { v = [2, 2, 2]; t = ['gray', 'gray', 'green']; ex = ['', '', 'repaired']; co = 'read repair: r3 ← v2'; cot = 'green'; }
    if (k === 5) { v = [3, 2, 2]; t = ['green', 'gray', 'red']; ex = ['write v3', '', 'read: v2 (stale)']; co = 'W = 1 · R = 1 → 1 + 1 ≤ 3'; cot = 'red'; }
    if (k === 6) { v = [2, 2, 2]; t = ['green', 'green', 'red']; ex = ['', '', 'down']; dn[2] = true; co = '2 of 3 alive → reads and writes OK'; cot = 'green'; }
    if (k >= 7) { v = [2, 2, 2]; }
    qrRep.forEach(function (id, i) {
      a.text(id + 'v', 'x = v' + v[i] + (ex[i] ? ' · ' + ex[i] : ''));
      tone(a, id, t[i]);
      if (dn[i]) a.add(id, P + 'down'); else a.rm(id, P + 'down');
      a.rm(qrWire[i], P + 'red ' + P + 'green ' + P + 'blue');
      var wc = k === 1 && i < 2 ? 'green' : (k === 2 && i > 0) ? 'blue' : k === 5 && i === 0 ? 'green' : k === 5 && i === 2 ? 'red' : wt[i];
      if (wc) a.add(qrWire[i], P + wc);
    });
    a.text(P + 'k-cov', co); tone(a, P + 'k-co', cot);
    if (k === 3) shown.push(P + 'k-ov');
    if (k === 7 || k === 8) shown.push(P + 'k-tb');
    var nt = [
      ['blue', 'Tsuki KV keeps <b>N = 3</b> copies of every key. A write must reach <b>W</b> copies, a read asks <b>R</b> copies.'],
      ['green', 'Write v2 goes to all three. Two answer at once, which meets W = 2, so the client gets OK. r3 is slow and still holds v1.'],
      ['blue', 'A read asks R = 2 copies: r2 says v2, r3 says v1. Every value carries a <b>version</b>, so the newest one wins.'],
      null,
      ['green', 'The reader noticed r3 was behind and wrote v2 back to it: <b>read repair</b>. Copies heal as they are read.'],
      ['red', 'With W = 1 and R = 1, 1 + 1 is not more than 3. A read can hit only r3 and miss the new value: fast, but <b>stale</b>.'],
      ['green', 'Back to W = R = 2. One copy can be down and both reads and writes still work. With two down, both stop.'],
      ['purple', 'With N = 5 you tune the balance. W + R &gt; 5 keeps reads fresh; the leftovers say how many copies can be down.'],
      ['amber', 'Quorums are not the whole story: two writes at the same time, or a "sloppy" quorum on stand-in nodes, can still give surprises. For strict order, use consensus (next lesson).']
    ];
    if (k <= 8 && nt[k]) { shown.push(P + 'k-n'); note(a, P + 'k-n', nt[k][0], nt[k][1]); }
    if (k >= 8) shown.push(P + 'k-moral');
    qrPaint(a, shown);
  };
  S.push({
    level: 'adv', id: 'ds-quorums', title: 'Quorums: N, W and R', pillar: 'Consistency', file: 'quorum.py',
    tag: 'With N copies, write to <b>W</b> and read from <b>R</b>. When <b>W + R &gt; N</b>, every read meets at least one copy with the latest write.',
    code: qrCode.join('\n'),
    html: svg(qrRep.map(function (id, i) { return wire(qrWire[i], 'M 192 196 L 326 ' + (68 + i * 120), { cls: 'drawn hidden' }); }).join('')) +
      I(P + 'k-co', 20, 150, '<div class="hd">Coordinator</div><div class="' + P + 'val" id="' + P + 'k-cov">–</div>', { w: 172, cls: 'card blue ' + P + 'node hidden' }) +
      qrRep.map(function (id, i) {
        return I(id, 330, 30 + i * 120, '<div class="hd">replica r' + (i + 1) + '</div><div class="' + P + 'val" id="' + id + 'v">–</div>', { w: 210, cls: 'card gray ' + P + 'node hidden' });
      }).join('') +
      noteBox(P + 'k-n', 566, 36, 216) +
      I(P + 'k-ov', 566, 36, '<div class="hd">Why it works</div><div class="' + P + 'sub">write set {r1, r2} · read set {r2, r3}</div><div class="' + P + 'val">they share r2</div>' +
        '<div class="' + P + 'sub">W + R &gt; N means any 2 copies and any other 2 copies out of 3 must overlap</div>', { w: 216, cls: 'card purple ' + P + 'node hidden' }) +
      I(P + 'k-tb', 566, 170, '<table><thead><tr><th>W, R</th><th>fresh</th><th class="r">W ok</th><th class="r">R ok</th></tr></thead><tbody>' +
        Q5.map(function (o) { return '<tr class="' + (o.ok ? '' : P + 'bad') + '"><td>' + o.w + ', ' + o.r + '</td><td class="r">' + (o.ok ? 'yes' : 'no') + '</td><td class="r">' + o.wd + '</td><td class="r">' + o.rd + '</td></tr>'; }).join('') +
        '</tbody></table><div class="' + P + 'sub" style="margin-top:6px">N = 5 · "W ok" = writes still work with this many copies down</div>', { w: 216, cls: P + 'tbl hidden' }) +
      moral(P + 'k-moral', 'W + R > N buys fresh reads; the rest of N buys fault tolerance'),
    steps: [
      { line: qrAt('N, W, R =', 'replicas ='), say: 'Leaderless stores like Tsuki KV write to several copies at once. Three replicas all hold version 1 of key x.', run: function (a) { qrD(a, 0); }, wait: 3200 },
      { line: qrAt('def write', 'if acks >= W'), say: 'A write of v2 goes to every replica, and the client hears OK after <b>W = 2</b> acks. The slow replica catches up later.', run: function (a) { qrD(a, 1); qrRep.slice(0, 2).forEach(function (r) { a.send(P + 'k-co', r, 'v2', 'ok'); }); }, wait: 3400 },
      { line: qrAt('def read', 'seen =', 'newest = max'), say: 'A read asks <b>R = 2</b> replicas. It gets v2 and v1, and returns the <b>highest version</b>.', run: function (a) { qrD(a, 2); }, wait: 3400 },
      { line: qrAt('print(W + R > N)'), say: 'This always works because <b>W + R &gt; N</b>: 2 + 2 &gt; 3, so the copies read and the copies written must share at least one.', run: function (a) { qrD(a, 3); a.flash(qrRep[1]); }, wait: 3800 },
      { line: qrAt('for r in chosen', 'read repair'), say: 'Seeing the old v1, the reader writes v2 back to r3. <b>Read repair</b> fixes lagging copies along the way.', run: function (a) { qrD(a, 4); }, wait: 3400 },
      { line: qrAt('N, W, R ='), say: 'Lower the numbers to W = 1 and R = 1 and the overlap is gone. Faster, but a read can return an <b>old value</b>.', run: function (a) { qrD(a, 5); a.flash(qrRep[2], 'shake'); }, wait: 3600 },
      { line: qrAt('def write', 'return "FAIL"'), say: 'Quorums also give <b>fault tolerance</b>. With N = 3, W = 2, R = 2, one replica can be down and the system still works.', run: function (a) { qrD(a, 6); }, wait: 3400 },
      { line: qrAt('for w, r in', 'print(w, r, w + r > 5'), say: 'With five copies you choose: W = 3, R = 3 survives two failures either way; W = 5, R = 1 gives fast reads but writes stop if any copy is down.', run: function (a) { qrD(a, 7); }, wait: 4000 },
      { line: qrAt('print(W + R > N)'), say: 'Quorums trade freshness, speed and fault tolerance with two numbers. They overlap copies, but they do not order concurrent writes.', run: function (a) { qrD(a, 8); }, wait: 4000 }
    ]
  });

  /* ======================= 8. Partitions, CAP and eventual consistency ======================= */
  var CP_STOCK = 10, CP_SL = 3, CP_SR = 2, CP_N = 5;
  var CP_MAJ = Math.floor(CP_N / 2) + 1;
  var CP_LWW = Math.max(CP_STOCK - CP_SL, CP_STOCK - CP_SR), CP_MERGE = CP_STOCK - CP_SL - CP_SR, CP_OVER = 4 - 3 - 3;
  if (CP_MAJ !== 3 || CP_LWW !== 8 || CP_MERGE !== 5 || CP_OVER !== -2) throw new Error('ds-cap: data');
  var cpCode = [
    '# Kirin Store · a limited item, five nodes',
    'STOCK = 10',
    'left, right = ["n1", "n2", "n3"], ["n4", "n5"]   # network partition',
    '',
    'def can_write(side, n=5):',
    '    return len(side) > n // 2        # a majority: 3 of 5',
    'print(can_write(left), can_write(right))   # True False  (CP)',
    '',
    '# AP: both sides keep selling, then merge',
    'sold = {"left": 3, "right": 2}       # each side counts its own sales',
    'lww = max(STOCK - 3, STOCK - 2)      # last write wins → 8 (wrong)',
    'merged = STOCK - sum(sold.values())  # merge the operations → 5',
    'print(lww, merged)',
    '',
    'stock, sold = 4, {"left": 3, "right": 3}',
    'print(stock - sum(sold.values()))    # -2: oversold, needs a business fix'
  ];
  var cpAt = finder(cpCode);
  var cpN = range(5).map(function (i) { return P + 'p5-n' + i; });
  var CP_XY = [[30, 24], [30, 132], [30, 240], [330, 70], [330, 200]];
  var cpAll = [P + 'p5-cut', P + 'p5-n', P + 'p5-cl', P + 'p5-moral', P + 'p5-gl', P + 'p5-gr'].concat(cpN);
  var cpPaint = painter(cpAll);
  var cpD = function (a, k) {
    var shown = cpN.slice();
    var s = [10, 10, 10, 10, 10], t = ['blue', 'blue', 'blue', 'blue', 'blue'], ex = ['', '', '', '', ''];
    if (k >= 1 && k <= 4) shown.push(P + 'p5-cut', P + 'p5-gl', P + 'p5-gr');
    if (k === 2) { t = ['blue', 'blue', 'blue', 'red', 'red']; ex[3] = 'write refused'; ex[4] = 'write refused'; }
    if (k === 3) { s = [7, 7, 7, 10, 10]; t = ['green', 'green', 'green', 'red', 'red']; ex[0] = 'sold 3'; ex[3] = 'read-only'; ex[4] = 'read-only'; }
    if (k === 4) { s = [7, 7, 7, 8, 8]; t = ['amber', 'amber', 'amber', 'amber', 'amber']; ex[0] = 'sold 3'; ex[3] = 'sold 2'; }
    if (k === 5) { s = [8, 8, 8, 8, 8]; t = ['red', 'red', 'red', 'red', 'red']; ex[0] = 'last write won'; }
    if (k === 6 || k >= 8) { s = [5, 5, 5, 5, 5]; t = ['green', 'green', 'green', 'green', 'green']; ex[0] = '10 − 3 − 2'; }
    if (k === 7) { s = [-2, -2, -2, -2, -2]; t = ['red', 'red', 'red', 'red', 'red']; ex[0] = '4 − 3 − 3'; }
    cpN.forEach(function (id, i) {
      a.text(id + 'v', 'stock ' + (s[i] < 0 ? '−' + Math.abs(s[i]) : s[i]) + (ex[i] ? ' · ' + ex[i] : ''));
      tone(a, id, t[i]);
    });
    var cl = { 2: 'buy on n4 → <b>error</b>: no majority', 3: 'buy on n1 → OK (3 of 5)', 4: 'both sides say OK' };
    if (cl[k]) { shown.push(P + 'p5-cl'); a.text(P + 'p5-clv', cl[k]); tone(a, P + 'p5-cl', k === 2 ? 'red' : k === 3 ? 'green' : 'amber'); }
    var nt = [
      ['blue', 'Kirin Store keeps the stock of a limited item on <b>five nodes</b>. All copies agree: 10 left.'],
      ['red', 'A switch fails: <b>a network partition</b>. Both groups still run, but cannot reach each other. The system must now choose.'],
      ['red', '<b>Choose consistency (CP):</b> the small side (2 of 5) has no majority, so it refuses writes. Customers there see an error.'],
      ['green', 'The big side (3 of 5) has a majority and keeps selling: stock 7. Every answer is correct, but part of the system is <b>unavailable</b>.'],
      ['amber', '<b>Choose availability (AP):</b> both sides accept orders. Left sells 3, right sells 2. The copies now <b>disagree</b>: 7 and 8.'],
      ['red', 'The network heals. If the copies merge by <b>last write wins</b>, the result is 7 or 8. Both are wrong: 5 items were sold.'],
      ['green', 'Merge the <b>operations</b>, not the totals. Each side kept its own sales count: 10 − 3 − 2 = 5. All copies <b>converge</b>: eventual consistency (a CRDT counter does exactly this).'],
      ['red', 'AP has a business cost. With only 4 left, both sides sell 3: stock −2. Someone must apologise, back-order or refund. Decide that rule <b>with the business</b>.'],
      ['purple', 'CAP only applies <b>during</b> a partition. The rest of the time the trade is latency against consistency (PACELC): waiting for other copies is slower.']
    ];
    if (k <= 8) { shown.push(P + 'p5-n'); note(a, P + 'p5-n', nt[k][0], nt[k][1]); }
    if (k >= 9) shown.push(P + 'p5-moral');
    cpPaint(a, shown);
  };
  S.push({
    level: 'adv', id: 'ds-cap', title: 'Partitions, CAP and Eventual Consistency', pillar: 'Consistency', file: 'cap.py',
    tag: 'When the network splits, a system either <b>refuses</b> some requests (consistent) or <b>accepts</b> them and merges later (available, eventually consistent).',
    code: cpCode.join('\n'),
    html: cpN.map(function (id, i) {
      return I(id, CP_XY[i][0], CP_XY[i][1], '<div class="hd">node n' + (i + 1) + '</div><div class="' + P + 'val" id="' + id + 'v">–</div>', { w: 190, cls: 'card blue ' + P + 'node hidden' });
    }).join('') +
      I(P + 'p5-cut', 268, 14, '', { w: 4, h: 310, cls: P + 'cut hidden' }) +
      I(P + 'p5-gl', 30, 330, 'majority side · 3 of 5', { cls: 'label hidden' }) +
      I(P + 'p5-gr', 330, 330, 'minority side · 2 of 5', { cls: 'label hidden' }) +
      I(P + 'p5-cl', 330, 14, '<div class="' + P + 'val" id="' + P + 'p5-clv">–</div>', { w: 190, cls: 'card gray ' + P + 'node hidden', style: 'padding:6px 10px' }) +
      noteBox(P + 'p5-n', 546, 36, 236) +
      moral(P + 'p5-moral', 'In a partition: refuse to stay correct, or accept and merge later'),
    steps: [
      { line: cpAt('STOCK = 10'), say: 'Five nodes share the stock count for a limited item. While the network is healthy, every copy says 10.', run: function (a) { cpD(a, 0); }, wait: 3000 },
      { line: cpAt('left, right ='), say: 'A <b>network partition</b> splits the cluster into three nodes and two nodes. Nobody crashed; the messages just stop arriving.', run: function (a) { cpD(a, 1); a.flash(P + 'p5-cut'); }, wait: 3400 },
      { line: cpAt('def can_write', 'return len(side) > n // 2'), say: 'A <b>CP</b> system only accepts writes where it has a majority. The two-node side refuses: correct, but unavailable to its customers.', run: function (a) { cpD(a, 2); a.flash([cpN[3], cpN[4]], 'shake'); }, wait: 3800 },
      { line: cpAt('print(can_write'), say: 'The three-node side has a majority and keeps selling. When the partition heals, the minority simply copies the majority.', run: function (a) { cpD(a, 3); }, wait: 3400 },
      { line: cpAt('# AP:', 'sold = {"left": 3'), say: 'An <b>AP</b> system keeps both sides open. Left sells 3, right sells 2, and the copies drift apart.', run: function (a) { cpD(a, 4); }, wait: 3400 },
      { line: cpAt('lww ='), say: 'After the heal the copies must <b>merge</b>. Last write wins keeps one total and throws the other side\'s sales away.', run: function (a) { cpD(a, 5); a.flash(cpN, 'shake'); }, wait: 3600 },
      { line: cpAt('merged =', 'print(lww, merged)'), say: 'Merging the <b>operations</b> gives the right answer, 5, on every node. Copies that disagree for a while and then converge are <b>eventually consistent</b>.', run: function (a) { cpD(a, 6); }, wait: 4000 },
      { line: cpAt('stock, sold = 4', 'print(stock - sum'), say: 'But availability can sell what does not exist. With 4 left, two sides selling 3 each give −2. That needs a <b>business rule</b>, not just code.', run: function (a) { cpD(a, 7); }, wait: 4000 },
      { line: cpAt('# Kirin Store'), say: 'CAP is about the partition moment. In normal times the trade-off is speed: every extra copy you wait for adds <b>latency</b>.', run: function (a) { cpD(a, 8); }, wait: 3600 },
      { line: cpAt('def can_write', 'merged ='), say: 'Pick per feature: stock and payments often go CP; carts, likes and counters often go AP with a good merge.', run: function (a) { cpD(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 9. Consensus with Raft ======================= */
  var RF_N = 5, RF_MAJ = Math.floor(RF_N / 2) + 1;
  var RF_TO = [0, 210, 260, 168, 285];                  /* example election timeouts in ms (s1 is the leader) */
  var RF_FIRST = RF_TO.slice(1).indexOf(Math.min.apply(null, RF_TO.slice(1))) + 1;
  var RF_TOL = [3, 4, 5, 7].map(function (n) { return n - (Math.floor(n / 2) + 1); });
  if (RF_MAJ !== 3 || RF_FIRST !== 3 || RF_TOL.join() !== '1,1,2,3' ||
    RF_TO.slice(1).some(function (v) { return v < 150 || v > 300; })) throw new Error('ds-raft: data');
  var rfCode = [
    '# Raft in brief · 5 servers',
    'import random',
    'N = 5',
    'MAJORITY = N // 2 + 1                       # 3',
    '',
    'def election_timeout():',
    '    return random.uniform(0.150, 0.300)     # seconds, differs per server',
    '',
    'def on_timeout(me):',
    '    me.term += 1; me.role = "candidate"',
    '    votes = 1                                # it votes for itself',
    '    for peer in me.peers:',
    '        if peer.request_vote(me.term, me.last_log): votes += 1',
    '    if votes >= MAJORITY:',
    '        me.role = "leader"                   # starts heartbeats',
    '',
    'def replicate(leader, entry):',
    '    leader.log.append(entry)                 # not committed yet',
    '    acks = 1 + sum(p.append(entry) for p in leader.peers)',
    '    if acks >= MAJORITY:',
    '        leader.commit_index = len(leader.log)   # safe: apply and reply',
    '',
    'for n in (3, 4, 5, 7):',
    '    print(n, "tolerates", n - (n // 2 + 1), "failures")   # 1 1 2 3'
  ];
  var rfAt = finder(rfCode);
  var rfS = range(5).map(function (i) { return P + 'rf-s' + i; });
  var RF_XY = [[215, 14], [400, 110], [340, 258], [90, 258], [30, 110]];
  var rfAll = [P + 'rf-n', P + 'rf-cl', P + 'rf-tb', P + 'rf-moral'].concat(rfS);
  var rfPaint = painter(rfAll);
  var rfD = function (a, k) {
    var shown = rfS.slice();
    /* role, term, log text, tone, down, timer % */
    var st = rfS.map(function (id, i) { return { role: i === 0 ? 'leader' : 'follower', term: 1, log: '1–5', t: i === 0 ? 'purple' : 'blue', dn: false, tm: '' }; });
    if (k === 1) rfS.forEach(function (id, i) { if (i) st[i].tm = 'timer ' + RF_TO[i] + ' ms'; });
    if (k >= 2) { st[0].dn = true; st[0].t = 'red'; st[0].role = 'crashed'; }
    if (k === 2) rfS.forEach(function (id, i) { if (i) { st[i].tm = i === RF_FIRST ? 'timer 0 ms: fires!' : 'timer ' + (RF_TO[i] - RF_TO[RF_FIRST]) + ' ms left'; } });
    if (k === 2) st[RF_FIRST].t = 'amber';
    if (k === 3) { st[RF_FIRST].role = 'candidate'; st[RF_FIRST].term = 2; st[RF_FIRST].t = 'amber'; st[RF_FIRST].tm = 'votes 1 (itself)'; }
    if (k >= 4) {
      st[RF_FIRST].role = 'leader'; st[RF_FIRST].t = 'purple';
      rfS.forEach(function (id, i) { if (i) st[i].term = 2; });
    }
    if (k === 4) { st[RF_FIRST].tm = 'votes 4 ≥ 3'; [1, 2, 4].forEach(function (i) { st[i].tm = 'voted s4'; st[i].t = 'green'; }); }
    if (k === 5) st[RF_FIRST].log = '1–5, <b>6?</b>';
    if (k === 6) { st[RF_FIRST].log = '1–6 ✓'; [1, 2].forEach(function (i) { st[i].log = '1–6'; st[i].t = 'green'; }); st[4].log = '1–5 (slow)'; }
    if (k >= 7) [1, 2, 3, 4].forEach(function (i) { st[i].log = '1–6'; });
    if (k >= 7) st[RF_FIRST].log = '1–6 ✓';
    if (k >= 8) { st[0] = { role: 'follower', term: 2, log: '1–6', t: 'blue', dn: false, tm: k === 8 ? 'saw term 2: steps down' : '' }; }
    rfS.forEach(function (id, i) {
      var x = st[i];
      a.text(id + 'h', 's' + (i + 1) + ' · ' + x.role);
      a.text(id + 'v', 'term ' + x.term + ' · log ' + x.log + (x.tm ? '<br>' + x.tm : ''));
      tone(a, id, x.t);
      if (x.dn) a.add(id, P + 'down'); else a.rm(id, P + 'down');
    });
    if (k >= 5 && k <= 7) {
      shown.push(P + 'rf-cl');
      a.text(P + 'rf-clv', k === 5 ? 'SET x = 7 → waiting' : 'SET x = 7 → <b>OK</b> (committed)');
      tone(a, P + 'rf-cl', k === 5 ? 'amber' : 'green');
    }
    var nt = [
      ['blue', 'Five servers must agree on <b>one log</b> of commands, in the same order, even when some fail. s1 is the leader of <b>term 1</b>.'],
      ['blue', 'The leader sends <b>heartbeats</b>. Each follower has an election timer with a <b>random</b> length (here 150–300 ms) that restarts on every heartbeat.'],
      ['red', 's1 crashes and the heartbeats stop. The timers run down; s4 has the shortest one and fires first.'],
      ['amber', 's4 becomes a <b>candidate</b>: it starts term 2, votes for itself and asks the others for votes.'],
      ['green', 'Each server gives <b>one vote per term</b>, and only to a candidate whose log is at least as complete as its own. s4 gets 4 votes, a majority: leader of term 2.'],
      ['amber', 'A client sends SET x = 7. The leader adds it as entry 6, but does <b>not</b> answer yet: one copy is not safe.'],
      ['green', 's2 and s3 store entry 6. With the leader that is 3 of 5, a <b>majority</b>: the entry is committed, applied, and the client gets OK.'],
      ['blue', 's5 catches up a moment later. A committed entry is never lost, because any future leader needs votes from a majority, and that majority includes a server with entry 6.'],
      ['purple', 's1 restarts with term 1, hears term 2 and <b>steps down</b> to follower. A higher term always wins, so two leaders cannot both commit.']
    ];
    if (k <= 8) { shown.push(P + 'rf-n'); note(a, P + 'rf-n', nt[k][0], nt[k][1]); }
    if (k >= 9) shown.push(P + 'rf-tb', P + 'rf-moral');
    rfPaint(a, shown);
  };
  S.push({
    level: 'adv', id: 'ds-raft', title: 'Consensus with Raft', pillar: 'Consensus', file: 'raft.py',
    tag: 'Raft elects one <b>leader</b> per term and commits a log entry once a <b>majority</b> has stored it, so the cluster agrees even when servers fail.',
    code: rfCode.join('\n'),
    html: rfS.map(function (id, i) {
      return I(id, RF_XY[i][0], RF_XY[i][1], '<div class="hd" id="' + id + 'h">s' + (i + 1) + '</div><div class="' + P + 'val" id="' + id + 'v">–</div>', { w: 176, cls: 'card blue ' + P + 'node hidden' });
    }).join('') +
      noteBox(P + 'rf-n', 596, 36, 188) +
      I(P + 'rf-cl', 596, 300, '<div class="hd">Client</div><div class="' + P + 'val" id="' + P + 'rf-clv">–</div>', { w: 188, cls: 'card gray ' + P + 'node hidden' }) +
      I(P + 'rf-tb', 596, 36, '<table><thead><tr><th>servers</th><th class="r">majority</th><th class="r">can fail</th></tr></thead><tbody>' +
        [3, 4, 5, 7].map(function (n, i) { return '<tr' + (n === 4 ? ' class="' + P + 'bad"' : '') + '><td>' + n + '</td><td class="r">' + (Math.floor(n / 2) + 1) + '</td><td class="r">' + RF_TOL[i] + '</td></tr>'; }).join('') +
        '</tbody></table><div class="' + P + 'sub" style="margin-top:6px">4 servers tolerate no more failures than 3: use odd sizes</div>', { w: 188, cls: P + 'tbl hidden' }) +
      moral(P + 'rf-moral', 'One leader per term, commit on a majority: agreement that survives failures'),
    steps: [
      { line: rfAt('N = 5', 'MAJORITY ='), say: 'Raft keeps a <b>replicated log</b> on five servers. Every server applies the same commands in the same order, so all copies match.', run: function (a) { rfD(a, 0); }, wait: 3400 },
      { line: rfAt('def election_timeout', 'random.uniform'), say: 'The leader sends heartbeats. Followers wait a <b>random</b> timeout; random lengths make it unlikely that two of them start an election together.', run: function (a) { rfD(a, 1); rfS.slice(1).forEach(function (s) { a.send(rfS[0], s, '♥', ''); }); }, wait: 3800 },
      { line: rfAt('def election_timeout'), say: 'The leader <b>crashes</b>. No heartbeats arrive, and s4, with the shortest timer (168 ms), runs out first.', run: function (a) { rfD(a, 2); a.flash(rfS[0], 'shake'); }, wait: 3400 },
      { line: rfAt('def on_timeout', 'me.term += 1', 'votes = 1'), say: 's4 starts <b>term 2</b> as a candidate, votes for itself and sends vote requests to everyone.', run: function (a) { rfD(a, 3); }, wait: 3400 },
      { line: rfAt('peer.request_vote', 'if votes >= MAJORITY', 'me.role = "leader"'), say: 'Three servers vote yes. With 4 votes, more than half of 5, s4 is the <b>leader of term 2</b>.', run: function (a) { rfD(a, 4); [1, 2, 4].forEach(function (i) { a.send(rfS[i], rfS[RF_FIRST], 'vote', 'ok'); }); }, wait: 3600 },
      { line: rfAt('def replicate', 'leader.log.append'), say: 'A client asks for SET x = 7. The leader appends it as entry 6, still <b>uncommitted</b>.', run: function (a) { rfD(a, 5); }, wait: 3200 },
      { line: rfAt('acks = 1 + sum', 'if acks >= MAJORITY:', 'leader.commit_index'), say: 'Once a <b>majority</b> (s4, s2, s3) holds entry 6, it is <b>committed</b>: the leader applies it and answers the client.', run: function (a) { rfD(a, 6); a.send(rfS[RF_FIRST], rfS[1], '6', ''); a.send(rfS[RF_FIRST], rfS[2], '6', ''); }, wait: 3800 },
      { line: rfAt('leader.commit_index'), say: 'Slow servers catch up later. Committed entries survive any later election, because voters refuse a candidate whose log is less up to date than their own.', run: function (a) { rfD(a, 7); }, wait: 3800 },
      { line: rfAt('me.term += 1'), say: 'The old leader comes back still thinking it leads term 1. It sees term 2 and <b>steps down</b>. Terms act as a logical clock for leadership.', run: function (a) { rfD(a, 8); }, wait: 3800 },
      { line: rfAt('for n in', 'print(n, "tolerates"'), say: 'A cluster of 5 survives 2 failures, a cluster of 3 survives 1. Raft runs inside etcd, Consul and many databases.', run: function (a) { rfD(a, 9); }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ds-quorums': {
      facts: [['N', 'How many copies of each key'], ['W', 'Copies that must confirm a write'], ['R', 'Copies asked on a read'],
        ['W + R > N', 'Read and write sets overlap, so a read sees the latest confirmed write'], ['Read repair', 'Fixing stale copies found during a read']],
      pitfalls: ['Believing W + R > N gives full linearizability; concurrent writes and sloppy quorums break that.', 'Setting W = N for safety and then losing all writes when one node is down.', 'Comparing values by wall-clock time instead of versions.'],
      uses: ['Leaderless key-value and wide-column stores let you set the consistency level per request.', 'Choosing R = 1 for fast, slightly stale reads on product pages.', 'Choosing quorum reads and writes for account settings.'],
      interview: [{ q: 'N = 3. Which W and R give fresh reads?', a: 'Any with W + R > 3, for example W = 2, R = 2. Then every read set shares at least one node with every write set.' },
        { q: 'What happens with W = 2, R = 2 if two of three nodes are down?', a: 'Both reads and writes fail, because neither can reach two nodes. One node down is fine.' }]
    },
    'ds-cap': {
      facts: [['Partition', 'Nodes are running but cannot reach each other'], ['CP', 'During a partition, refuse some requests to stay consistent'],
        ['AP', 'During a partition, answer everywhere and reconcile later'], ['Eventual consistency', 'If writes stop, all copies converge to the same value'],
        ['CRDT', 'A data type whose copies can always be merged without conflicts (counters, sets)'], ['PACELC', 'If Partition: A or C; Else: Latency or Consistency']],
      pitfalls: ['Saying a system is "CA": partitions happen, so the real choice is what to do during one.', 'Merging with last-write-wins and silently dropping updates.', 'Choosing AP for stock or money without a business rule for oversells.'],
      uses: ['Shopping carts and likes counters that stay open during network trouble.', 'Bank balances and seat booking that prefer refusing over being wrong.', 'Collaborative editors that merge changes made offline.'],
      interview: [{ q: 'Explain CAP in one sentence.', a: 'When a network partition happens, a system must choose between answering every request (availability) and every answer being up to date (consistency).' },
        { q: 'How can an AP system merge a counter correctly?', a: 'Keep per-node counts of increments and decrements (a PN-counter CRDT) and add them up, instead of copying one node\'s total over the others.' }]
    },
    'ds-raft': {
      facts: [['Term', 'A numbered period with at most one leader'], ['Election timeout', 'Random wait after which a follower starts an election'],
        ['Majority (quorum)', 'floor(N / 2) + 1 servers'], ['Committed', 'Stored on a majority; safe to apply and answer'], ['Log matching', 'Followers keep the same entries in the same order as the leader']],
      pitfalls: ['Running 2 or 4 servers: an even size adds cost but no extra fault tolerance.', 'Spreading a 3-node cluster so far apart that every commit waits for a slow link.', 'Putting large, high-volume data in a consensus store meant for small, critical metadata.'],
      uses: ['etcd (the store behind Kubernetes) and Consul use Raft.', 'Distributed SQL databases use Raft per data range.', 'Leader election and configuration for other systems.'],
      interview: [{ q: 'Why are election timeouts random?', a: 'So followers rarely time out at the same moment and split the vote. One usually wins quickly.' },
        { q: 'When is an entry committed in Raft?', a: 'When the leader has stored it on a majority of servers for its current term. Then it is applied and the client gets a reply.' }]
    }
  });
})();
