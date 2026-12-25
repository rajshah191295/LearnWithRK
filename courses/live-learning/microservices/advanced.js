/* Microservices & Event-driven Architecture track: Advanced lessons (level 'adv').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Uses the shared kit window.MSV from core.js; every lesson has one render(a, k) that paints the full
 * picture of step k, so jumping lands on the same picture as playback. Packets are decoration only.
 * Numbers on stage come from fixed data; a check throws if they drift.
 * Every class and id starts with msv- (CSS: core.css + advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire, K = window.MSV;
  var S = [];
  var yen = function (n) { return '¥' + K.comma(n); };

  /* ======================= 7. Sagas and compensation ======================= */
  (function () {
    var PRICE = 4800;
    var PLAN = [['create order', 'cancel order'], ['charge ' + yen(PRICE), 'refund ' + yen(PRICE)], ['reserve stock', 'release stock']];
    /* simulate: step 3 fails, undo the done steps in reverse */
    var charged = 0, undone = [], doneU = [];
    PLAN.forEach(function (p, i) {
      if (undone.length || doneU === null) return;
      if (i === 2) { for (var j = doneU.length - 1; j >= 0; j--) { undone.push(doneU[j]); if (j === 1) charged -= PRICE; } doneU = null; return; }
      if (i === 1) charged += PRICE;
      doneU.push(p[1]);
    });
    if (charged !== 0 || undone.join('|') !== [PLAN[1][1], PLAN[0][1]].join('|') || PLAN[1][1].indexOf('4,800') < 0) throw new Error('saga: data');
    var SX = [40, 300, 560], SN = ['orders', 'payments', 'stock'], ST = ['blue', 'green', 'amber'];
    var svcs = K.ids('msv-sg-s', 3), logs = K.ids('msv-sg-l', 3);
    var W_ORC = ['msv-sg-w0', 'msv-sg-w1', 'msv-sg-w2'], W_CHO = ['msv-sg-c0', 'msv-sg-c1', 'msv-sg-c2'];
    var ALL = ['msv-sg-lbl', 'msv-sg-o', 'msv-sg-n', 'msv-sg-ro', 'msv-sg-lh', 'msv-sg-moral', 'msv-sg-e0', 'msv-sg-e1', 'msv-sg-e2'].concat(svcs, logs);
    var paint = K.painter(ALL);
    /* per step: sub-text of each service, tone of each service, log marks */
    var SUB = [
      ['orders_db', 'payments_db', 'stock_db'],
      ['orders_db', 'payments_db', 'stock_db'],
      ['order A-3001 · PENDING', 'payments_db', 'stock_db'],
      ['order A-3001 · PENDING', 'charged ' + yen(PRICE), 'stock_db'],
      ['order A-3001 · PENDING', 'charged ' + yen(PRICE), 'tea set: 0 left ✗'],
      ['order A-3001 · PENDING', 'refunded ' + yen(PRICE), 'nothing reserved'],
      ['order A-3001 · CANCELLED', 'refunded ' + yen(PRICE), 'nothing reserved'],
      ['reacts to events', 'reacts to events', 'reacts to events'],
      ['order A-3001 · CANCELLED', 'refunded ' + yen(PRICE), 'nothing reserved']
    ];
    var TN = [
      ['gray', 'gray', 'gray'], ['gray', 'gray', 'gray'], ['blue', 'gray', 'gray'], ['blue', 'green', 'gray'], ['blue', 'green', 'red'],
      ['blue', 'amber', 'red'], ['amber', 'amber', 'red'], ST, ['amber', 'amber', 'red']];
    var MARK = [['', '', ''], ['', '', ''], ['✓', '', ''], ['✓', '✓', ''], ['✓', '✓', '✗'], ['✓', '↩', '✗'], ['↩', '↩', '✗'], ['', '', ''], ['↩', '↩', '✗']];
    var render = function (a, k) {
      var on = ['msv-sg-lbl'].concat(svcs);
      if (k !== 7) on.push('msv-sg-o');
      if (k >= 1 && k !== 7) on = on.concat(logs, ['msv-sg-lh']);
      if (k >= 1) on.push('msv-sg-n');
      if (k === 7) on.push('msv-sg-e0', 'msv-sg-e1', 'msv-sg-e2');
      if (k >= 3 && k !== 7) on.push('msv-sg-ro');
      if (k === 8) on.push('msv-sg-moral');
      paint(a, on);
      var wOn = [];
      if (k >= 2 && k <= 6) for (var i = 0; i < 3; i++) if (MARK[k][i]) wOn.push(W_ORC[i]);
      K.wires(a, W_ORC.concat(W_CHO), k === 7 ? W_CHO : wOn);
      svcs.forEach(function (id, i) { a.text(id + '-s', SUB[k][i]); K.tone(a, id, TN[k][i]); });
      logs.forEach(function (id, i) {
        var m = MARK[k][i];
        a.text(id, '<b>' + (m || '·') + '</b> ' + (i + 1) + '. ' + PLAN[i][0] + ' <i>undo: ' + PLAN[i][1] + '</i>');
        K.tone(a, id, m === '✓' ? 'green' : m === '✗' ? 'red' : m === '↩' ? 'amber' : 'gray');
      });
      var ch = k >= 3 && k <= 4 ? PRICE : 0;
      a.text('msv-sg-ro', '<i>money taken from the customer</i><b id="msv-sg-ro-v">' + yen(ch) + '</b>');
      K.tone(a, 'msv-sg-ro', ch ? 'amber' : 'green');
      a.text('msv-sg-o-s', k >= 5 && k <= 6 || k === 8 ? 'compensating ↩' : k === 4 ? 'step 3 failed' : 'runs the plan');
      K.tone(a, 'msv-sg-o', k >= 4 && k !== 7 ? 'red' : 'purple');
      var NOTE = ['',
        'A saga is a <b>sequence of local transactions</b>. Every step has a <b>compensating</b> step that undoes its business effect.',
        'The orchestrator tells orders to create A-3001. It is saved as <b>PENDING</b>, not yet confirmed.',
        'Payments charges ' + yen(PRICE) + ' and commits in its own database.',
        'Stock has no tea sets left: step 3 <b>fails</b>. Steps 1 and 2 are already committed — no rollback can reach them.',
        'So the orchestrator runs the compensations <b>in reverse</b>: first refund the ' + yen(PRICE) + '.',
        'Then cancel the order. The customer sees “cancelled, refunded”. Money taken: ' + yen(charged) + '.',
        '<b>Choreography</b> is the other style: no coordinator; each service reacts to the previous one’s event. Simple for 2–3 steps, hard to follow for many.',
        'Sagas trade one big transaction for steps that can be undone. Design the undo before the do.'];
      if (k >= 1) K.say(a, 'msv-sg-n', ['', 'purple', 'blue', 'green', 'red', 'amber', 'amber', 'purple', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'adv', id: 'saga-pattern', title: 'Sagas and Compensation', pillar: 'Consistency', file: 'saga.py',
      tag: 'No transaction can span three services’ databases. A <b>saga</b> runs local steps one by one and, when one fails, runs <b>compensating</b> steps in reverse.',
      code: [
        'PRICE = 4800',
        'STEPS = [("create_order", "cancel_order"),      # (do, undo)',
        '         ("charge_payment", "refund_payment"),',
        '         ("reserve_stock", "release_stock")]',
        'stock = {"tea-set": 0}',
        'charged = 0',
        'def run(action):',
        '    global charged',
        '    if action == "charge_payment": charged += PRICE',
        '    if action == "refund_payment": charged -= PRICE',
        '    if action == "reserve_stock" and stock["tea-set"] == 0:',
        '        raise RuntimeError("out of stock")',
        'undo_stack = []',
        'try:',
        '    for do, undo in STEPS:',
        '        run(do)',
        '        undo_stack.append(undo)            # committed: remember the undo',
        'except RuntimeError as e:',
        '    for undo in reversed(undo_stack):      # compensate in reverse',
        '        run(undo)',
        '    print("saga failed:", e, list(reversed(undo_stack)))',
        'print("charged:", charged)                 # 0'
      ].join('\n'),
      html: svg(
        SX.map(function (x, i) { return wire('msv-sg-w' + i, 'M 400 118 L ' + (x + 100) + ' 168'); }).join('') +
        wire('msv-sg-c0', 'M 240 200 L 300 200', { cls: 'msv-async' }) + wire('msv-sg-c1', 'M 500 200 L 560 200', { cls: 'msv-async' }) +
        wire('msv-sg-c2', 'M 660 166 C 600 100, 200 100, 140 166', { cls: 'msv-async' })
      ) +
        K.label('msv-sg-lbl', 20, 12, 'Kaede Crafts · order <b>A-3001</b> · one tea set · ' + yen(PRICE)) +
        I('msv-sg-o', 300, 48, '<div class="msv-t">orchestrator</div><div class="msv-s" id="msv-sg-o-s"></div>', { w: 200, cls: 'card msv-svc purple hidden' }) +
        SN.map(function (n, i) { return K.svc('msv-sg-s' + i, SX[i], 170, 200, n, '', ST[i], 64); }).join('') +
        K.chip('msv-sg-e0', 214, 138, 'OrderCreated', 'purple') + K.chip('msv-sg-e1', 474, 138, 'PaymentTaken', 'purple') +
        K.chip('msv-sg-e2', 340, 92, 'StockFailed → undo', 'red') +
        K.label('msv-sg-lh', 20, 254, 'saga log') +
        logs.map(function (l, i) { return I(l, 20, 274 + i * 34, '', { w: 400, cls: 'msv-msg gray hidden' }); }).join('') +
        K.note('msv-sg-n', 440, 254, 340) +
        I('msv-sg-ro', 440, 340, '', { w: 340, cls: 'msv-ro hidden' }) +
        K.moral('msv-sg-moral', 'Design the undo for every step before you build the do'),
      steps: K.steps(render, [
        [[0, 1, 2, 3], 'Placing order A-3001 touches three services, each with its <b>own database</b>. There is no single transaction that covers all three.'],
        [[1, 2, 3, 12], 'A <b>saga</b> writes the plan as steps, each with an <b>undo</b>. An orchestrator runs it and remembers what is done.'],
        [[14, 15, 16], 'Step 1: create the order as <b>PENDING</b> and commit.', function (a) { a.send('msv-sg-o', 'msv-sg-s0', 'create'); }],
        [[6, 7, 8], 'Step 2: charge ' + yen(PRICE) + ' and commit. The money is really taken.', function (a) { a.send('msv-sg-o', 'msv-sg-s1', 'charge'); }],
        [[4, 10, 11], 'Step 3: reserve stock — <b>out of stock</b>. The earlier commits cannot be rolled back.', function (a) { a.send('msv-sg-o', 'msv-sg-s2', 'reserve'); a.flash('msv-sg-s2', 'shake'); }],
        [[17, 18, 19, 9], 'Compensate in <b>reverse order</b>: refund the payment first.', function (a) { a.send('msv-sg-o', 'msv-sg-s1', 'refund', 'bad'); }],
        [[19, 20, 21], 'Then cancel the order. Every effect is undone: money taken ' + yen(charged) + '.', function (a) { a.send('msv-sg-o', 'msv-sg-s0', 'cancel', 'bad'); }],
        [[2], '<b>Choreography</b>: OrderCreated → payments, PaymentTaken → stock, StockFailed → back. No coordinator, but the flow is spread over services.'],
        [[0], 'A saga is not a rollback: it is a set of business steps that can each be undone.', null, 4000]
      ])
    });
  })();

  /* ======================= 8. Transactional outbox ======================= */
  (function () {
    var IDS = ['A-2001', 'A-2002'];
    /* relay run 1 crashes after publishing the first row, run 2 publishes all unsent rows */
    var sent = [false, false], broker = [];
    var relay = function (crash) { for (var i = 0; i < 2; i++) if (!sent[i]) { broker.push('ev-' + IDS[i]); if (crash) return; sent[i] = true; } };
    relay(true); relay(false);
    var uniq = broker.filter(function (v, i, arr) { return arr.indexOf(v) === i; });
    if (broker.join() !== 'ev-A-2001,ev-A-2001,ev-A-2002' || uniq.length !== 2) throw new Error('outbox: data');
    var ALL = ['msv-ob-lbl', 'msv-ob-s', 'msv-ob-db', 'msv-ob-t1', 'msv-ob-t2', 'msv-ob-r', 'msv-ob-b', 'msv-ob-x', 'msv-ob-n', 'msv-ob-tx', 'msv-ob-moral',
      'msv-ob-o0', 'msv-ob-o1', 'msv-ob-x0', 'msv-ob-x1', 'msv-ob-e0', 'msv-ob-e1', 'msv-ob-e2', 'msv-ob-cdc'];
    var WIRES = ['msv-ob-w0', 'msv-ob-w1', 'msv-ob-w2', 'msv-ob-w3'];
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-ob-lbl', 'msv-ob-s', 'msv-ob-db', 'msv-ob-t1', 'msv-ob-b'];
      var ob = k >= 3;
      if (k >= 1) on.push('msv-ob-n');
      if (k === 1 || k === 2) on.push('msv-ob-x', 'msv-ob-o0');
      if (k === 2) on.splice(on.indexOf('msv-ob-o0'), 1);
      if (k === 2) on.push('msv-ob-e0');
      if (ob) on.push('msv-ob-t2', 'msv-ob-o0', 'msv-ob-x0');
      if (ob && k !== 3) on.push('msv-ob-o1', 'msv-ob-x1');
      if (k === 3) on.push('msv-ob-tx');
      if (k >= 4 && k !== 7) on.push('msv-ob-r');
      if (k === 7) on.push('msv-ob-cdc');
      if (k >= 4) on.push('msv-ob-e0');
      if (k >= 6) on.push('msv-ob-e1', 'msv-ob-e2');
      if (k === 5) on.push('msv-ob-e1');
      if (k === 8) on.push('msv-ob-moral');
      paint(a, on);
      K.wires(a, WIRES, k === 0 || k === 1 || k === 2 ? ['msv-ob-w0', 'msv-ob-w1'] : k === 3 ? ['msv-ob-w0'] : k === 7 ? ['msv-ob-w0', 'msv-ob-w3'] : ['msv-ob-w0', 'msv-ob-w2', 'msv-ob-w3']);
      a.rm('msv-ob-w1', 'msv-hot');
      if (k === 1 || k === 2) a.add('msv-ob-w1', 'msv-hot');
      /* outbox rows */
      var st = [null, null, null, ['new', ''], ['new', 'new'], ['sent', 'new'], ['new', 'new'], ['sent', 'sent'], ['sent', 'sent']][k];
      if (k === 6) st = ['new', 'new'];
      [0, 1].forEach(function (i) {
        var s = st ? st[i] : '';
        a.text('msv-ob-x' + i, 'ev-' + IDS[i] + ' · ' + (s === 'sent' ? 'sent ✓' : 'unsent'));
        K.tone(a, 'msv-ob-x' + i, s === 'sent' ? 'green' : 'amber');
      });
      /* events on the broker */
      var ev = [['ev-A-2001', 'green'], ['ev-A-2001 (again)', 'amber'], ['ev-A-2002', 'green']];
      if (k === 2) ev[0] = ['ev-A-2001 · no order!', 'red'];
      if (k === 5) ev[1] = ['ev-A-2002', 'green'];
      ev.forEach(function (e, i) { a.text('msv-ob-e' + i, e[0]); K.tone(a, 'msv-ob-e' + i, e[1]); });
      a.text('msv-ob-o0', 'A-2001' + (k === 2 ? '' : ''));
      K.tone(a, 'msv-ob-o0', 'blue');
      a.text('msv-ob-x', k === 1 ? '✗ crash before publish' : '✗ commit failed');
      a.text('msv-ob-r-s', k === 6 ? 'crashed after publish, retried' : 'polls unsent rows');
      K.tone(a, 'msv-ob-r', k === 6 ? 'amber' : 'purple');
      var NOTE = ['',
        'Save, then publish? The order is committed, then the process <b>crashes</b>. The event is never sent: stock and mail never hear of A-2001.',
        'Publish, then save? The event goes out, then the database commit <b>fails</b>. Others now act on an order that does not exist.',
        'Outbox: write the order <b>and</b> an outbox row in <b>one local transaction</b>. Both are saved, or neither.',
        'A separate <b>relay</b> reads unsent outbox rows and publishes them to the broker.',
        'After the broker confirms, the relay marks the row <b>sent</b>.',
        'If the relay crashes after publishing but before marking, it publishes the row <b>again</b>: ' + broker.length + ' messages, ' + uniq.length + ' unique. Consumers dedupe by event id.',
        'Instead of polling, <b>change data capture</b> (CDC) can read new outbox rows from the database’s change log (Debezium is one open-source tool).',
        'The outbox turns two writes that can disagree into one write plus a reliable, repeatable copy.'];
      if (k >= 1) K.say(a, 'msv-ob-n', ['', 'red', 'red', 'blue', 'purple', 'green', 'amber', 'purple', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'adv', id: 'transactional-outbox', title: 'The Transactional Outbox', pillar: 'Consistency', file: 'outbox.py',
      tag: 'Writing to the database and publishing to the broker are <b>two writes</b> that can disagree. The <b>outbox</b> saves the event in the same transaction as the data and publishes it afterwards.',
      code: [
        'import copy',
        'from contextlib import contextmanager',
        'db = {"orders": [], "outbox": []}',
        '@contextmanager',
        'def transaction(db):                 # all-or-nothing, like a real database',
        '    snapshot = copy.deepcopy(db)',
        '    try:',
        '        yield',
        '    except Exception:',
        '        db.clear(); db.update(snapshot); raise',
        'def place_order(oid):',
        '    with transaction(db):            # ONE local transaction',
        '        db["orders"].append(oid)',
        '        db["outbox"].append({"id": "ev-" + oid, "sent": False})',
        'broker = []',
        'def relay(crash_before_mark=False):',
        '    for row in db["outbox"]:',
        '        if not row["sent"]:',
        '            broker.append(row["id"])  # publish',
        '            if crash_before_mark: return',
        '            row["sent"] = True',
        'place_order("A-2001"); place_order("A-2002")',
        'relay(crash_before_mark=True); relay()',
        'print(broker)            # [\'ev-A-2001\', \'ev-A-2001\', \'ev-A-2002\']',
        'print(len(set(broker)))  # 2 unique: consumers must dedupe'
      ].join('\n'),
      html: svg(
        wire('msv-ob-w0', 'M 180 110 L 236 110') + wire('msv-ob-w1', 'M 120 140 C 120 250, 560 250, 600 150') +
        wire('msv-ob-w2', 'M 420 240 L 420 262') + wire('msv-ob-w3', 'M 520 296 C 560 296, 580 200, 600 160')
      ) +
        K.label('msv-ob-lbl', 20, 4, 'Orders service · save order + publish <b>OrderPlaced</b>') +
        K.svc('msv-ob-s', 20, 80, 160, 'orders', 'service', 'blue', 64) +
        I('msv-ob-db', 240, 38, '<span>orders_db</span>', { w: 330, h: 202, cls: 'msv-reg gray hidden' }) +
        I('msv-ob-t1', 256, 64, '<span>orders</span>', { w: 130, h: 160, cls: 'msv-rail blue hidden' }) +
        I('msv-ob-t2', 400, 64, '<span>outbox</span>', { w: 156, h: 160, cls: 'msv-rail amber hidden' }) +
        I('msv-ob-o0', 268, 76, 'A-2001', { cls: 'msv-msg blue hidden' }) +
        I('msv-ob-o1', 268, 112, 'A-2002', { cls: 'msv-msg blue hidden' }) +
        I('msv-ob-x0', 408, 76, '', { cls: 'msv-msg amber hidden' }) +
        I('msv-ob-x1', 408, 112, '', { cls: 'msv-msg amber hidden' }) +
        I('msv-ob-tx', 256, 186, 'one transaction: both rows or neither', { w: 300, cls: 'msv-msg blue msv-solid hidden' }) +
        I('msv-ob-x', 20, 160, '', { cls: 'msv-msg red msv-solid hidden' }) +
        K.svc('msv-ob-r', 340, 264, 180, 'relay', '', 'purple', 64) +
        I('msv-ob-cdc', 340, 264, '<div class="msv-t">CDC</div><div class="msv-s">reads the change log</div>', { w: 180, h: 64, cls: 'card msv-svc purple hidden' }) +
        I('msv-ob-b', 600, 44, '<span>broker</span>', { w: 180, h: 196, cls: 'msv-rail purple hidden' }) +
        [0, 1, 2].map(function (i) { return I('msv-ob-e' + i, 612, 64 + i * 40, '', { cls: 'msv-msg green hidden' }); }).join('') +
        K.note('msv-ob-n', 20, 300, 300) +
        K.moral('msv-ob-moral', 'Never write to two systems and hope; write once, then relay'),
      steps: K.steps(render, [
        [[2], 'When an order is placed, the service must <b>save</b> it and <b>publish</b> OrderPlaced. That is two different systems.'],
        [[12], 'Save first, then publish: a crash in between leaves a saved order with <b>no event</b>.', function (a) { a.flash('msv-ob-x', 'shake'); }],
        [[18], 'Publish first, then save: a failed commit leaves an event for an order that <b>does not exist</b>.', function (a) { a.flash('msv-ob-e0', 'shake'); }],
        [[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], 'The fix: an <b>outbox table</b> in the same database. Order row and event row commit <b>together</b>.', function (a) { a.flash('msv-ob-tx'); }],
        [[14, 15, 16, 17, 18], 'A <b>relay</b> process picks up unsent rows and publishes them.', function (a) { a.send('msv-ob-r', 'msv-ob-b', 'ev-A-2001'); }],
        [[20], 'Once the broker accepts a message, the row is marked <b>sent</b>.'],
        [[19, 21, 22, 23, 24], 'A crash between publish and mark means a <b>re-publish</b>. The outbox gives at-least-once, so consumers must be idempotent.', function (a) { a.flash('msv-ob-e1'); }],
        [[16], 'Polling works; <b>CDC</b> tails the database log instead and avoids extra queries.'],
        [[11], 'One atomic write, then a relay that may repeat: reliable events without distributed transactions.', null, 4000]
      ])
    });
  })();

  /* ======================= 9. Timeouts, retries and circuit breakers ======================= */
  (function () {
    var RPS = 1000, RETRIES = 3, BASE = 0.1, CAP = 2.0, THRESH = 5, COOL = 30;
    var BACK = K.range(RETRIES).map(function (n) { return Math.min(CAP, BASE * Math.pow(2, n)); });
    var LOAD = RPS * (1 + RETRIES);
    /* request outcomes: payments is failing for r1..r8, recovered from r9 */
    var REQ = 10, T = [0, 1, 2, 3, 4, 10, 20, 35, 37, 40];
    var healthy = function (i) { return i >= 7; };
    var state = 'CLOSED', fails = 0, opened = null, out = [], states = [];
    T.forEach(function (t, i) {
      if (state === 'OPEN') {
        if (t - opened < COOL) { out.push('fast'); states.push(state); return; }
        state = 'HALF';
      }
      if (!healthy(i)) {
        fails++;
        if (state === 'HALF' || fails >= THRESH) { state = 'OPEN'; opened = t; }
        out.push('fail');
      } else { out.push(state === 'HALF' ? 'trial' : 'ok'); state = 'CLOSED'; fails = 0; }
      states.push(state);
    });
    if (BACK.map(function (b) { return b.toFixed(1); }).join() !== '0.1,0.2,0.4' || LOAD !== 4000 ||
      out.join() !== 'fail,fail,fail,fail,fail,fast,fast,trial,ok,ok' || states[4] !== 'OPEN' || states[7] !== 'CLOSED') throw new Error('breaker: data');
    var reqs = K.ids('msv-cb-r', REQ), stn = ['msv-cb-st0', 'msv-cb-st1', 'msv-cb-st2'];
    var WIRES = ['msv-cb-w0', 'msv-cb-w1', 'msv-cb-w2', 'msv-cb-w3'];
    var ALL = ['msv-cb-lbl', 'msv-cb-c', 'msv-cb-p', 'msv-cb-n', 'msv-cb-ro', 'msv-cb-bo', 'msv-cb-tl', 'msv-cb-fb', 'msv-cb-moral'].concat(reqs, stn);
    var paint = K.painter(ALL);
    var OUTT = { fail: 'red', fast: 'gray', trial: 'amber', ok: 'green' };
    var render = function (a, k) {
      var on = ['msv-cb-lbl', 'msv-cb-c', 'msv-cb-p'];
      if (k >= 1) on.push('msv-cb-n');
      if (k <= 3 && k >= 0) on.push('msv-cb-ro');
      if (k === 2) on.push('msv-cb-bo');
      if (k >= 4) on = on.concat(stn, ['msv-cb-tl']);
      var nreq = [0, 0, 0, 0, 5, 7, 8, 10, 10][k];
      on = on.concat(reqs.slice(0, nreq));
      if (k === 5) on.push('msv-cb-fb');
      if (k === 8) on.push('msv-cb-moral');
      paint(a, on);
      K.wires(a, WIRES, k >= 4 ? WIRES : []);
      reqs.forEach(function (id, i) {
        a.text(id, 'r' + (i + 1) + ' <small>t=' + T[i] + 's</small> ' + out[i]);
        K.tone(a, id, OUTT[out[i]]);
      });
      var cur = k < 4 ? -1 : k === 4 ? 1 : k === 5 ? 1 : k === 6 ? 2 : 0;
      stn.forEach(function (id, i) { K.tone(a, id, i === cur ? ['green', 'red', 'amber'][i] : 'gray'); a.rm(id, 'glow'); if (i === cur) a.add(id, 'glow'); });
      a.text('msv-cb-p-s', k === 0 ? 'slow: answers in 30 s' : k >= 7 ? 'recovered' : 'failing');
      K.tone(a, 'msv-cb-p', k >= 7 ? 'green' : 'red');
      var ro = [['callers waiting, no timeout', '200 threads stuck', 'red'], ['timeout per call', '0.8 s, then give up', 'amber'],
        ['backoff caps (s) + jitter', BACK.map(function (b) { return b.toFixed(1); }).join(' · '), 'blue'],
        ['load on payments with ' + RETRIES + ' retries', K.comma(RPS) + ' → ' + K.comma(LOAD) + ' req/s', 'red']][Math.min(k, 3)];
      a.text('msv-cb-ro', '<i>' + ro[0] + '</i><b id="msv-cb-ro-v">' + ro[1] + '</b>');
      K.tone(a, 'msv-cb-ro', ro[2]);
      var NOTE = ['',
        'First defence: a <b>timeout</b>. Give up after a set time and free the thread, instead of waiting forever.',
        'Retry blips with <b>exponential backoff</b> (' + BACK.map(function (b) { return b.toFixed(1); }).join(', ') + ' s caps) plus random <b>jitter</b>, so thousands of clients do not retry at the same instant.',
        'But retries <b>multiply load</b>: with ' + RETRIES + ' retries, ' + K.comma(RPS) + ' req/s can become ' + K.comma(LOAD) + ' req/s on a service that is already sick.',
        'A <b>circuit breaker</b> counts failures. After ' + THRESH + ' in a row it <b>opens</b>.',
        'While OPEN, calls <b>fail fast</b> for ' + COOL + ' s without touching payments. The caller shows a fallback.',
        'After the cool-down the breaker goes <b>HALF-OPEN</b> and lets one trial call through.',
        'The trial succeeds, so the breaker <b>closes</b> and traffic flows again. Had it failed, it would open for another ' + COOL + ' s.',
        'Timeouts free threads, backoff spreads retries, the breaker gives a sick service room to recover.'];
      if (k >= 1) K.say(a, 'msv-cb-n', ['', 'amber', 'blue', 'red', 'red', 'gray', 'amber', 'green', 'green'][k], NOTE[k]);
    };
    var SX = [300, 460, 620];
    S.push({
      level: 'adv', id: 'circuit-breaker', title: 'Timeouts, Retries and Circuit Breakers', pillar: 'Resilience', file: 'breaker.py',
      tag: 'A slow dependency can sink its callers. <b>Timeouts</b>, <b>backoff with jitter</b> and a <b>circuit breaker</b> stop one sick service from taking the others down.',
      code: [
        'BASE, CAP = 0.1, 2.0',
        'caps = [min(CAP, BASE * 2 ** n) for n in range(3)]',
        'print(caps)          # [0.1, 0.2, 0.4]; sleep random.uniform(0, cap)',
        'print(1000 * (1 + 3))  # 4000 req/s if every call retries 3 times',
        'class Breaker:',
        '    def __init__(self, threshold=5, cooldown=30):',
        '        self.threshold, self.cooldown = threshold, cooldown',
        '        self.state, self.fails, self.opened = "CLOSED", 0, None',
        '    def call(self, fn, now):',
        '        if self.state == "OPEN":',
        '            if now - self.opened < self.cooldown:',
        '                return "fast"                    # fail fast, no call',
        '            self.state = "HALF_OPEN"             # let one trial through',
        '        try:',
        '            fn()',
        '        except Exception:',
        '            self.fails += 1',
        '            if self.state == "HALF_OPEN" or self.fails >= self.threshold:',
        '                self.state, self.opened = "OPEN", now',
        '            return "fail"',
        '        trial = self.state == "HALF_OPEN"',
        '        self.state, self.fails = "CLOSED", 0',
        '        return "trial" if trial else "ok"'
      ].join('\n'),
      html: svg(
        wire('msv-cb-w0', 'M 180 110 L 296 110') + wire('msv-cb-w1', 'M 430 110 L 456 110') + wire('msv-cb-w2', 'M 590 110 L 616 110') +
        wire('msv-cb-w3', 'M 685 140 C 640 190, 420 190, 368 140', { cls: 'msv-ok' })
      ) +
        K.label('msv-cb-lbl', 20, 12, 'Checkout → payments · ' + K.comma(RPS) + ' req/s at peak') +
        K.svc('msv-cb-c', 20, 80, 160, 'checkout', 'caller', 'blue', 64) +
        K.svc('msv-cb-p', 620, 210, 160, 'payments', '', 'red', 64) +
        ['CLOSED', 'OPEN', 'HALF-OPEN'].map(function (s, i) {
          return I('msv-cb-st' + i, SX[i], 84, '<div class="msv-t">' + s + '</div>', { w: 130, h: 52, cls: 'card msv-svc gray hidden' });
        }).join('') +
        K.label('msv-cb-tl', 20, 210, 'requests through the breaker') +
        reqs.map(function (r, i) { return I(r, 20 + (i % 5) * 118, 232 + Math.floor(i / 5) * 34, '', { cls: 'msv-msg gray hidden' }); }).join('') +
        I('msv-cb-ro', 220, 80, '', { w: 300, cls: 'msv-ro hidden' }) +
        I('msv-cb-bo', 220, 150, '<span class="msv-seg blue" style="display:inline-block;width:24px"></span> <span class="msv-seg blue" style="display:inline-block;width:48px"></span> <span class="msv-seg blue" style="display:inline-block;width:96px"></span>', { w: 300, cls: 'hidden' }) +
        I('msv-cb-fb', 20, 160, 'fallback: “payment pending — we will email you”', { cls: 'msv-msg gray hidden' }) +
        K.note('msv-cb-n', 20, 310, 560) +
        K.moral('msv-cb-moral', 'Fail fast, back off, and give a sick service room to heal'),
      steps: K.steps(render, [
        [[0], 'Payments becomes slow. Checkout waits with no limit, and soon <b>200 threads</b> are stuck — checkout is down too.'],
        [[13, 14], 'Set a <b>timeout</b> on every remote call (here 0.8 s, an example). A slow answer turns into a quick, handled error.'],
        [[0, 1, 2], 'Retry only safe (idempotent) calls, with <b>exponential backoff</b> and <b>jitter</b>.'],
        [[3], 'Unlimited retries are a <b>retry storm</b>: ' + K.comma(RPS) + ' req/s turns into ' + K.comma(LOAD) + ' req/s against a struggling service.', function (a) { a.flash('msv-cb-ro', 'shake'); }],
        [[4, 5, 6, 7, 15, 16, 17, 18, 19], 'A <b>circuit breaker</b> wraps the call. Five failures in a row and it <b>opens</b>.', function (a) { a.flash('msv-cb-st1'); }],
        [[9, 10, 11], 'OPEN: calls <b>fail fast</b> without reaching payments; checkout shows a fallback.', function (a) { a.flash('msv-cb-fb'); }],
        [[12], 'After ' + COOL + ' s the breaker goes <b>HALF-OPEN</b> and lets a single trial call through.', function (a) { a.flash('msv-cb-st2'); }],
        [[20, 21, 22], 'The trial works, so it <b>closes</b>; normal calls resume.', function (a) { a.flash('msv-cb-st0'); }],
        [[8], 'Timeouts, backoff with jitter and a breaker keep one failure from spreading.', null, 4000]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'saga-pattern': {
      facts: [
        ['Saga', 'A sequence of local transactions, each with a compensating action'],
        ['Compensation', 'A business action that undoes an earlier step (refund, cancel, release) — not a database rollback'],
        ['Orchestration', 'A coordinator tells each service what to do next and tracks the saga’s state'],
        ['Choreography', 'Each service listens for events and decides its own next step; no coordinator'],
        ['Two-phase commit (2PC)', 'A protocol for one transaction over several databases; rarely used between microservices because it blocks and couples them']
      ],
      pitfalls: [
        'Compensations that cannot really undo: an email already sent needs a follow-up email, not a delete.',
        'Forgetting that other services see the in-between states (PENDING); design the UI and rules for them.',
        'Non-idempotent steps: the orchestrator retries, so each step and each compensation must be safe to repeat.',
        'Long choreographed chains that nobody can trace; switch to orchestration when the flow grows.'
      ],
      uses: [
        'Order → payment → stock → shipping flows in e-commerce.',
        'Travel bookings that reserve a flight, a hotel and a car, and release them if one fails.'
      ],
      interview: [
        { q: 'Orchestration or choreography?', a: 'Choreography is simple and loosely coupled for a few steps. Orchestration puts the flow in one place, which makes long or branching sagas easier to understand, monitor and change. Many teams use orchestration for core business flows.' },
        { q: 'Why not use a distributed transaction?', a: 'Two-phase commit locks resources across services while it waits, needs every participant to support it, and makes all of them depend on each other’s availability. Sagas accept temporary inconsistency in exchange for independence.' }
      ]
    },
    'transactional-outbox': {
      facts: [
        ['Dual write', 'Writing to two systems (database and broker) without a shared transaction; they can disagree'],
        ['Outbox table', 'A table in the service’s own database where events are stored in the same transaction as the data'],
        ['Relay', 'A process that publishes unsent outbox rows and marks them sent'],
        ['CDC', 'Change data capture: reading committed changes from the database log (for example with Debezium)']
      ],
      pitfalls: [
        'Publishing inside the database transaction: if the commit then fails, the event is already out.',
        'Expecting exactly-once from the relay; it can publish twice, so consumers must dedupe.',
        'Letting the outbox grow forever; delete or archive sent rows.',
        'Running several relays without coordination, which can reorder or multiply events.'
      ],
      uses: [
        'Any service that changes its data and must tell others: orders, payments, user sign-ups.',
        'The publishing side of a saga, so each step’s event is never lost.'
      ],
      interview: [
        { q: 'What problem does the outbox pattern solve?', a: 'The dual-write problem: saving data and publishing an event are two operations that can partly fail. Writing the event to an outbox table in the same local transaction makes them atomic; a relay then publishes it.' },
        { q: 'What guarantee does an outbox give consumers?', a: 'At-least-once delivery: every committed event is eventually published, but possibly more than once. Consumers handle that with idempotency.' }
      ]
    },
    'circuit-breaker': {
      facts: [
        ['Timeout', 'The longest you wait for a remote call before treating it as failed'],
        ['Exponential backoff', 'Wait longer after each failed try (0.1, 0.2, 0.4 s …), up to a cap'],
        ['Jitter', 'Randomness added to the wait so clients do not retry in sync'],
        ['Circuit breaker', 'CLOSED → OPEN after repeated failures; fails fast; HALF-OPEN trial; CLOSED on success'],
        ['Bulkhead', 'Separate pools (threads, connections) per dependency so one cannot use them all']
      ],
      pitfalls: [
        'No timeout at all, or a default of many seconds: threads pile up and the caller dies too.',
        'Retrying at every layer: 3 retries at each of 3 layers can turn one request into dozens of calls.',
        'Retrying non-idempotent calls (a charge) without an idempotency key.',
        'A breaker with no fallback; decide what the user sees while it is open.'
      ],
      uses: [
        'Calls to payment gateways, shipping APIs and other third parties.',
        'Service meshes and client libraries (for example Resilience4j in Java) that add these policies consistently.'
      ],
      interview: [
        { q: 'Why add jitter to backoff?', a: 'Without it, many clients that failed at the same moment retry at the same moments too, hitting the service in waves. Random jitter spreads the retries out.' },
        { q: 'What does HALF-OPEN mean in a circuit breaker?', a: 'After the open period, the breaker lets a limited number of trial calls through. If they succeed it closes; if they fail it opens again, so a still-sick service is not flooded.' }
      ]
    }
  });
})();
