/* Distributed Systems track: Real world lessons (level 'pro'): outbox and saga for orders, a retry-storm
 * incident, Tokyo-Osaka disaster recovery.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * Every step calls D(a, k), which paints the full end state of step k, so jumping lands on the same picture
 * as playback. Every class and id starts with tdistribute- (CSS: core.css shared + realworld.css).
 * People, companies and figures are fictional examples; latencies and lags are example values, not
 * measurements of any real provider. Numbers on stage come from the fixed data below; a check throws if
 * they drift. */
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
  var card = function (id, x, y, w, head, sub) {
    return I(id, x, y, '<div class="hd">' + head + '</div>' + (sub ? '<div class="' + P + 'sub">' + sub + '</div>' : '') +
      '<div class="' + P + 'val" id="' + id + 'v">–</div>', { w: w, cls: 'card gray ' + P + 'node hidden' });
  };
  var S = [];

  /* ======================= 10. Orders: outbox and saga ======================= */
  var OS_AMT = 4800, OS_AGE = 60;
  if (OS_AMT !== 4800 || OS_AGE !== 60) throw new Error('ds-outbox-saga: data');
  var osCode = [
    '# Hanamaru Market · place an order safely',
    'def place_order(db, order):',
    '    with db.transaction():                  # one local transaction',
    '        db.insert("orders", order, status="PENDING")',
    '        db.insert("outbox", event_id=new_id(),',
    '                  type="OrderPlaced", payload=order)',
    '',
    'def relay(db, broker):                      # runs every second',
    '    for ev in db.select("outbox", sent=False, limit=100):',
    '        broker.publish(ev)                  # may repeat after a crash',
    '        db.update("outbox", ev.event_id, sent=True)',
    '',
    'SAGA = [("reserve_stock", "release_stock"),',
    '        ("charge_card",   "refund_card"),',
    '        ("create_label",  "cancel_label")]',
    '',
    'def run_saga(order):',
    '    done = []',
    '    for step, undo in SAGA:',
    '        if not call(step, order):           # e.g. card declined',
    '            for u in reversed(done): call(u, order)',
    '            return "CANCELLED"',
    '        done.append(undo)',
    '    return "CONFIRMED"'
  ];
  var osAt = finder(osCode);
  var osIds = ['or', 'db', 'rl', 'bk', 'inv', 'pay', 'shp'].map(function (s) { return P + 'os-' + s; });
  var osWires = range(6).map(function (i) { return P + 'os-w' + (i + 1); });
  var osAll = osWires.concat([P + 'os-n', P + 'os-ops', P + 'os-moral']).concat(osIds);
  var osPaint = painter(osAll);
  var osD = function (a, k) {
    var sh = [P + 'os-or', P + 'os-db', P + 'os-bk'];
    var v = { or: 'order #5001 · PENDING', db: 'orders: #5001', rl: 'idle', bk: 'up', inv: 'stock 12', pay: '–', shp: '–' };
    var t = { or: 'blue', db: 'blue', rl: 'gray', bk: 'gray', inv: 'gray', pay: 'gray', shp: 'gray' };
    if (k === 0) { v.bk = 'OrderPlaced #5001'; t.bk = 'green'; }
    if (k === 1) { v.bk = '<b>down</b>: publish failed'; t.bk = 'red'; v.inv = 'never heard of #5001'; t.inv = 'red'; t.or = 'red'; }
    if (k >= 2) { v.db = 'orders: #5001<br>outbox: evt-77 (unsent)'; t.db = 'green'; sh.push(P + 'os-rl'); }
    if (k === 2) { v.bk = 'down'; t.bk = 'red'; }
    if (k === 3) { v.db = 'orders: #5001<br>outbox: evt-77 (sent)'; v.rl = 'published evt-77'; t.rl = 'green'; v.bk = 'evt-77'; t.bk = 'green'; }
    if (k === 4) { v.db = 'orders: #5001<br>outbox: evt-77 (unsent!)'; v.rl = 'crashed, re-published evt-77'; t.rl = 'amber'; v.bk = 'evt-77, evt-77'; t.bk = 'amber'; v.inv = 'evt-77 seen: skip'; t.inv = 'green'; }
    if (k >= 5) { v.db = 'orders: #5001<br>outbox: evt-77 (sent)'; v.rl = 'idle'; v.bk = 'saga events'; t.bk = 'gray'; }
    if (k >= 5) sh.push(P + 'os-inv', P + 'os-pay', P + 'os-shp');
    if (k === 4) sh.push(P + 'os-inv');
    if (k === 1) sh.push(P + 'os-inv');
    if (k === 5 || k === 7) { v.inv = 'reserved 1 (stock 11)'; t.inv = 'green'; v.pay = 'charged ¥' + comma(OS_AMT); t.pay = 'green'; v.shp = 'label created'; t.shp = 'green'; v.or = 'order #5001 · CONFIRMED'; t.or = 'green'; }
    if (k === 6 || k >= 8) { v.inv = 'released 1 (stock 12)'; t.inv = 'amber'; v.pay = 'card declined'; t.pay = 'red'; v.shp = 'not started'; t.shp = 'gray'; v.or = 'order #5001 · CANCELLED'; t.or = 'amber'; }
    if (k === 8) sh.push(P + 'os-ops');
    ['or', 'db', 'rl', 'bk', 'inv', 'pay', 'shp'].forEach(function (s) { a.text(P + 'os-' + s + 'v', v[s]); tone(a, P + 'os-' + s, t[s]); });
    var nt = [
      ['blue', 'Year-end sale at Hanamaru Market. The order service must <b>save</b> the order and <b>tell</b> the other services: two writes to two systems.'],
      ['red', 'The order is saved, then the broker is down and the publish fails. Stock is never reserved and nobody knows. This is the <b>dual-write problem</b>.'],
      ['green', '<b>Outbox pattern</b>: write the order and the event into the <b>same database</b> in one local transaction. Both are saved, or neither is.'],
      ['green', 'A <b>relay</b> reads unsent outbox rows and publishes them when the broker is up, then marks them sent. Nothing is lost.'],
      ['amber', 'If the relay crashes between publish and mark, it publishes again. Consumers <b>dedupe by event id</b>, so a repeat does no harm.'],
      ['green', 'Now the <b>saga</b>: a chain of local steps, each in its own service. Reserve stock, charge ¥' + comma(OS_AMT) + ', create the label. Order confirmed.'],
      ['amber', 'The card is declined. The saga runs the <b>compensations</b> of the finished steps in reverse: release the stock, cancel the order. No shipment, no charge.'],
      ['purple', 'Why not one big transaction across services? Each service owns its database, and holding locks over the network for every order is slow and fragile. A saga accepts short <b>in-between states</b> (PENDING) instead.'],
      null
    ];
    if (k <= 7) { sh.push(P + 'os-n'); note(a, P + 'os-n', nt[k][0], nt[k][1]); }
    sh.push(osWires[0]);
    if (k >= 2) sh.push(osWires[1], osWires[2]);
    if (sh.indexOf(P + 'os-inv') >= 0) sh.push(osWires[3]);
    if (k >= 5) sh.push(osWires[4], osWires[5]);
    if (k >= 9) sh.push(P + 'os-moral');
    osPaint(a, sh);
  };
  S.push({
    level: 'pro', id: 'ds-outbox-saga', title: 'Orders: Outbox and Saga', pillar: 'Real world', file: 'orders.py',
    tag: 'Save and publish <b>together</b> with an outbox; run multi-service work as a <b>saga</b> of local steps with compensations.',
    code: osCode.join('\n'),
    html: svg(wire(P + 'os-w1', 'M 105 108 L 105 140', { cls: 'drawn hidden' }) + wire(P + 'os-w2', 'M 196 196 L 226 196', { cls: 'drawn hidden' }) +
        wire(P + 'os-w3', 'M 366 180 L 396 130', { cls: 'drawn hidden' }) + wire(P + 'os-w4', 'M 546 110 L 586 70', { cls: 'drawn hidden' }) +
        wire(P + 'os-w5', 'M 546 120 L 586 170', { cls: 'drawn hidden' }) + wire(P + 'os-w6', 'M 546 130 L 586 270', { cls: 'drawn hidden' })) +
      card(P + 'os-or', 20, 30, 196, 'Order service') +
      card(P + 'os-db', 20, 144, 176, 'Order DB') +
      card(P + 'os-rl', 230, 160, 136, 'Relay') +
      card(P + 'os-bk', 400, 80, 146, 'Broker') +
      card(P + 'os-inv', 590, 30, 192, 'Inventory') +
      card(P + 'os-pay', 590, 134, 192, 'Payment') +
      card(P + 'os-shp', 590, 238, 192, 'Shipping') +
      noteBox(P + 'os-n', 20, 300, 550) +
      I(P + 'os-ops', 20, 270, '<div class="hd">Run it in production</div><div class="' + P + 'sub">alert when the oldest unsent outbox row is older than <b>' + OS_AGE + ' s</b></div>' +
        '<div class="' + P + 'sub">dead-letter failed saga steps; show PENDING honestly on the order page</div><div class="' + P + 'sub">clean sent outbox rows after a few days</div>', { w: 550, cls: 'card purple ' + P + 'node hidden' }) +
      moral(P + 'os-moral', 'Save and publish in one transaction; undo with compensations, not locks'),
    steps: [
      { line: osAt('def place_order'), say: 'Hanamaru Market\'s order service saves order #5001 and announces <b>OrderPlaced</b> so stock, payment and shipping can act.', run: function (a) { osD(a, 0); }, wait: 3400 },
      { line: osAt('def place_order'), say: 'Saving and publishing are two separate systems. If the second fails after the first succeeds, the order exists but <b>no one hears of it</b>.', run: function (a) { osD(a, 1); a.flash(P + 'os-bk', 'shake'); }, wait: 3800 },
      { line: osAt('with db.transaction', 'db.insert("orders"', 'db.insert("outbox"'), say: 'The <b>outbox</b> fix: insert the event into an outbox table in the <b>same transaction</b> as the order. The broker can be down; the event waits safely.', run: function (a) { osD(a, 2); }, wait: 3800 },
      { line: osAt('def relay', 'broker.publish(ev)', 'db.update("outbox"'), say: 'A small <b>relay</b> publishes unsent rows and marks them sent. The event goes out once the broker is back.', run: function (a) { osD(a, 3); a.send(P + 'os-rl', P + 'os-bk', 'evt-77', 'ok'); }, wait: 3400 },
      { line: osAt('may repeat after a crash'), say: 'The relay gives <b>at-least-once</b> delivery: after a crash it may send evt-77 again. Inventory remembers event ids and skips the repeat.', run: function (a) { osD(a, 4); }, wait: 3800 },
      { line: osAt('SAGA = [', 'def run_saga', 'done.append(undo)'), say: 'The order then runs as a <b>saga</b>: each service does its own local step and emits the next event. All three succeed: order confirmed.', run: function (a) { osD(a, 5); a.send(P + 'os-bk', P + 'os-inv', '1', ''); a.send(P + 'os-bk', P + 'os-pay', '2', ''); a.send(P + 'os-bk', P + 'os-shp', '3', ''); }, wait: 3800 },
      { line: osAt('if not call(step', 'for u in reversed(done)', 'return "CANCELLED"'), say: 'This time the card is <b>declined</b>. The saga undoes what already happened, in reverse order: release the stock, then cancel the order.', run: function (a) { osD(a, 6); a.flash(P + 'os-pay', 'shake'); }, wait: 4000 },
      { line: osAt('status="PENDING"'), say: 'No distributed lock and no two-phase commit across services. The price is visible <b>in-between states</b>, so the UI shows PENDING honestly.', run: function (a) { osD(a, 7); }, wait: 4000 },
      { line: osAt('def relay'), say: 'In production, watch the <b>age of the oldest unsent outbox row</b>. If it passes 60 s, the relay or the broker is stuck: page someone.', run: function (a) { osD(a, 8); }, wait: 3600 },
      { line: osAt('return "CONFIRMED"'), say: 'Outbox for "save and tell", saga for "several services, one business action". Both assume repeats and failures.', run: function (a) { osD(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 11. Incident: the retry storm ======================= */
  var RS_BASE = 1000, RS_CAP = 1500, RS_RET = 3, RS_BUD = 0.10;
  var RS_ONE = RS_BASE * (1 + RS_RET), RS_TWO = RS_BASE * Math.pow(1 + RS_RET, 2), RS_AFTER = Math.round(RS_BASE * (1 + RS_BUD));
  var RS_MIN = ['19:58', '19:59', '20:00', '20:01', '20:02', '20:03', '20:04', '20:05', '20:06'];
  var RS_RPS = [1000, 1000, 1900, 4000, 4000, 4000, 1100, 1000, 1000];
  var RS_MAX = 4000;
  if (RS_ONE !== 4000 || RS_TWO !== 16000 || RS_AFTER !== 1100 || Math.round(100 * RS_BASE / RS_CAP) !== 67 ||
    Math.round(100 * RS_ONE / RS_CAP) !== 267 || Math.max.apply(null, RS_RPS) !== RS_MAX || RS_RPS[6] !== RS_AFTER) throw new Error('ds-retry-storm: data');
  var rsCode = [
    '# Yamabiko Travel · postmortem maths for the 20:00 sale',
    'BASE, CAPACITY = 1000, 1500     # requests/s reaching inventory',
    'RETRIES = 3                     # per layer, no backoff (before)',
    '',
    'per_layer = 1 + RETRIES         # one try + three retries',
    'print(BASE * per_layer)         # 4000: the API retries alone',
    'print(BASE * per_layer ** 2)    # 16000: the app AND the API retry',
    '',
    'BUDGET = 0.10                   # retries ≤ 10% of requests (after)',
    'print(BASE * (1 + BUDGET))      # 1100: below capacity',
    '',
    'class Breaker:',
    '    def __init__(self):',
    '        self.state, self.fails, self.calls = "closed", 0, 0',
    '    def allow(self):',
    '        return self.state != "open"     # open: fail fast, no call',
    '    def record(self, ok):',
    '        self.calls += 1; self.fails += (not ok)',
    '        if self.calls >= 20 and self.fails / self.calls > 0.5:',
    '            self.state = "open"         # try half-open after 30 s'
  ];
  var rsAt = finder(rsCode);
  var rsCol = RS_MIN.map(function (m, i) { return P + 'rs-c' + i; });
  var rsSvc = ['app', 'api', 'inv', 'db'].map(function (s) { return P + 'rs-' + s; });
  var rsWires = [P + 'rs-w1', P + 'rs-w2', P + 'rs-w3'];
  var rsAll = rsWires.concat([P + 'rs-cap', P + 'rs-n', P + 'rs-pm', P + 'rs-moral', P + 'rs-ch']).concat(rsCol, rsSvc);
  var rsPaint = painter(rsAll);
  var rsD = function (a, k) {
    var sh = rsSvc.concat([P + 'rs-ch', P + 'rs-cap'], rsWires);
    var nCol = [2, 3, 4, 4, 6, 6, 7, 9, 9, 9][k];
    var v = { app: 'no retries', api: 'retries 3×', inv: '1,000 req/s · 67%', db: '80 ms' };
    var t = { app: 'blue', api: 'blue', inv: 'green', db: 'green' };
    if (k === 0) v.api = 'retries 3×, no backoff';
    if (k === 1) { v.db = '2,500 ms: slow'; t.db = 'red'; v.inv = 'timeouts start'; t.inv = 'amber'; }
    if (k === 2) { v.db = 'slow'; t.db = 'red'; v.inv = comma(RS_ONE) + ' req/s · 267%'; t.inv = 'red'; v.api = 'retries 3× → ×4'; t.api = 'red'; }
    if (k === 3) { v.db = 'slow'; t.db = 'red'; v.inv = 'up to ' + comma(RS_TWO) + ' req/s'; t.inv = 'red'; v.api = '×4'; t.api = 'red'; v.app = 'retries 3× → ×4'; t.app = 'red'; }
    if (k === 4) { v.db = '80 ms: recovered'; t.db = 'green'; v.inv = comma(RS_ONE) + ' req/s · still down'; t.inv = 'red'; v.api = '×4'; t.api = 'red'; v.app = '×4'; t.app = 'red'; }
    if (k >= 5) { v.app = 'no retries'; v.api = 'backoff + jitter'; t.api = 'green'; }
    if (k >= 6) v.api = 'budget 10%';
    if (k >= 7) { v.api = 'budget 10% · breaker'; v.inv = comma(RS_AFTER) + ' req/s · 73%'; t.inv = 'green'; }
    if (k === 5 || k === 6) { v.inv = comma(RS_ONE) + ' req/s → falling'; t.inv = 'amber'; }
    if (k === 6) { v.inv = 'max ' + comma(RS_AFTER) + ' req/s'; t.inv = 'green'; }
    ['app', 'api', 'inv', 'db'].forEach(function (s) { a.text(P + 'rs-' + s + 'v', v[s]); tone(a, P + 'rs-' + s, t[s]); });
    RS_RPS.forEach(function (r, i) {
      var id = rsCol[i];
      if (i < nCol) {
        sh.push(id);
        a.css(id + 'c', 'height', Math.round(100 * r / RS_MAX) + '%');
        tone(a, id, r > RS_CAP ? 'red' : 'green');
      }
    });
    var nt = [
      ['blue', 'Yamabiko Travel, 19:58. Inventory gets 1,000 req/s and can handle 1,500. The API retries failed calls 3 times, at once, with no backoff.'],
      ['amber', '20:00: the sale e-mail lands and the inventory database slows from 80 ms to 2,500 ms. Calls start to <b>time out</b>.'],
      ['red', 'Every timeout is retried 3 more times. Inventory now sees up to <b>4 × 1,000 = 4,000 req/s</b>, 267% of capacity, so even healthy calls fail.'],
      ['red', 'The mobile app <b>also</b> retries 3 times. Retries at two layers multiply: 4 × 4 = <b>16×</b>, up to 16,000 req/s.'],
      ['red', '20:02: the database has recovered, but inventory stays down. The retries alone keep it overloaded: a <b>metastable failure</b>. It will not heal by itself.'],
      ['green', 'Fix 1: retry at <b>one layer only</b> (the API), with exponential backoff and jitter. The app shows "try again" instead of retrying.'],
      ['green', 'Fix 2: a <b>retry budget</b>. Retries may add at most 10% to the traffic: 1,000 × 1.1 = 1,100 req/s, below capacity even in a bad minute.'],
      ['green', 'Fix 3: a <b>circuit breaker</b> stops calling when more than half of recent calls fail, and inventory <b>sheds load</b> with 503 + Retry-After. The graph flattens at 20:04.'],
      null
    ];
    if (k <= 7) { sh.push(P + 'rs-n'); note(a, P + 'rs-n', nt[k][0], nt[k][1]); }
    if (k === 8) sh.push(P + 'rs-pm');
    if (k >= 9) sh.push(P + 'rs-moral');
    rsPaint(a, sh);
  };
  S.push({
    level: 'pro', id: 'ds-retry-storm', title: 'Incident: The Retry Storm', pillar: 'Real world', file: 'postmortem.py',
    tag: 'Unbounded retries turn a slow database into an outage that outlives it. <b>Retry budgets</b>, <b>backoff</b> and <b>circuit breakers</b> stop the storm.',
    code: rsCode.join('\n'),
    html: svg(wire(P + 'rs-w1', 'M 180 60 L 202 60', { cls: 'drawn hidden' }) + wire(P + 'rs-w2', 'M 372 60 L 394 60', { cls: 'drawn hidden' }) + wire(P + 'rs-w3', 'M 584 60 L 606 60', { cls: 'drawn hidden' })) +
      card(P + 'rs-app', 20, 20, 160, 'Mobile app') +
      card(P + 'rs-api', 206, 20, 166, 'API') +
      card(P + 'rs-inv', 398, 20, 186, 'Inventory') +
      card(P + 'rs-db', 610, 20, 170, 'Inventory DB') +
      I(P + 'rs-ch', 20, 130, '<span class="' + P + 'lbl">req/s reaching inventory · capacity line 1,500</span>', { w: 500, h: 20, cls: 'hidden' }) +
      rsCol.map(function (id, i) {
        return I(id, 30 + i * 54, 160, '<div class="' + P + 'colwrap" style="position:relative;height:160px"><i class="' + P + 'col" id="' + id + 'c"></i></div><div class="' + P + 'axis">' + RS_MIN[i] + '</div>', { w: 40, cls: 'green hidden' });
      }).join('') +
      I(P + 'rs-cap', 24, 160 + Math.round(160 * (1 - RS_CAP / RS_MAX)), '', { w: 494, h: 0, cls: 'hidden', style: 'border-top:2px dashed var(--amber)' }) +
      noteBox(P + 'rs-n', 540, 130, 242) +
      I(P + 'rs-pm', 540, 130, '<div class="hd">Blameless postmortem</div><div class="' + P + 'sub">impact: 20:00–20:04, bookings failed</div>' +
        '<div class="' + P + 'sub">cause: retries at 2 layers, no budget</div><div class="' + P + 'sub">actions (owner, date): retry budget in the client library; breaker on inventory calls; load test with a slow database</div>', { w: 242, cls: 'card purple ' + P + 'node hidden' }) +
      moral(P + 'rs-moral', 'Retry at one layer, within a budget, and fail fast when it is hopeless'),
    steps: [
      { line: rsAt('BASE, CAPACITY', 'RETRIES = 3'), say: 'Yamabiko Travel before the 20:00 flash sale: inventory runs at 67% of capacity, and the API retries every failure three times, immediately.', run: function (a) { rsD(a, 0); }, wait: 3600 },
      { line: rsAt('RETRIES = 3'), say: 'The sale starts and the inventory database slows down. Requests begin to <b>time out</b>.', run: function (a) { rsD(a, 1); a.flash(rsSvc[3], 'shake'); }, wait: 3200 },
      { line: rsAt('per_layer =', 'print(BASE * per_layer)'), say: 'Each timeout becomes three more calls. Load on inventory jumps to <b>4,000 req/s</b>, far over capacity, and now everything fails.', run: function (a) { rsD(a, 2); }, wait: 3600 },
      { line: rsAt('print(BASE * per_layer ** 2)'), say: 'The app retries too, so the layers <b>multiply</b>: 16 calls for every user action in the worst case.', run: function (a) { rsD(a, 3); }, wait: 3400 },
      { line: rsAt('print(BASE * per_layer)'), say: 'The database recovers at 20:02, yet inventory stays down. The storm feeds itself: a <b>metastable failure</b>.', run: function (a) { rsD(a, 4); }, wait: 3800 },
      { line: rsAt('RETRIES = 3'), say: 'First fix: retries live in <b>one layer</b> only, with exponential backoff and jitter.', run: function (a) { rsD(a, 5); }, wait: 3200 },
      { line: rsAt('BUDGET = 0.10', 'print(BASE * (1 + BUDGET))'), say: 'Second fix: a <b>retry budget</b> caps retries at 10% of normal calls, so the worst case is 1,100 req/s.', run: function (a) { rsD(a, 6); }, wait: 3600 },
      { line: rsAt('class Breaker', 'return self.state != "open"', 'self.state = "open"'), say: 'Third fix: a <b>circuit breaker</b> fails fast when most calls fail, and the server <b>sheds load</b> with a clear 503. The system recovers in minutes.', run: function (a) { rsD(a, 7); }, wait: 4000 },
      { line: rsAt('# Yamabiko Travel'), say: 'The team writes a <b>blameless postmortem</b>: timeline, impact, causes and dated action items with owners, never a person to blame.', run: function (a) { rsD(a, 8); }, wait: 3800 },
      { line: rsAt('BUDGET = 0.10'), say: 'Retries are medicine with a dose. Too many, in too many places, and they become the outage.', run: function (a) { rsD(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 12. Tokyo-Osaka disaster recovery ======================= */
  var DR_PEAK = 400, DR_LOCAL = 3, DR_RTT = 10, DR_LAG = 1, DR_BUDGET = 50, DR_RTO = 15, DR_LINK = 30;
  var DR_RISK = DR_PEAK * DR_LAG, DR_SYNC = DR_LOCAL + DR_RTT;
  if (DR_RISK !== 400 || DR_SYNC !== 13 || !(DR_SYNC <= DR_BUDGET) || DR_RTO !== 15) throw new Error('ds-tokyo-osaka: data');
  var drCode = [
    '# Sakura Points · Tokyo primary, Osaka standby (example figures)',
    'PEAK_WRITES = 400        # writes per second at peak',
    'LOCAL_MS = 3             # commit inside Tokyo',
    'RTT_MS = 10              # Tokyo ⇄ Osaka round trip (example)',
    'LAG_S = 1.0              # typical async replication lag (example)',
    'BUDGET_MS = 50           # write latency the app can afford',
    '',
    'async_at_risk = PEAK_WRITES * LAG_S       # 400 writes',
    'sync_latency = LOCAL_MS + RTT_MS          # 13 ms, RPO = 0',
    'print(async_at_risk, sync_latency, sync_latency <= BUDGET_MS)',
    '',
    'def on_osaka_link_down(seconds_down):',
    '    if seconds_down > 30:                  # agreed with the business',
    '        switch_to_async()',
    '        page_on_call("RPO > 0 until the link is back")',
    '',
    'HOME = {"user-1001": "tokyo", "user-1002": "osaka"}   # option C',
    'def region_for(user):',
    '    return HOME[user]        # each user writes in one region only'
  ];
  var drAt = finder(drCode);
  var drIds = ['tk', 'os', 'tapp', 'tdb', 'odb', 'oapp', 'rep', 'tst', 'ost'].map(function (s) { return P + 'dr-' + s; });
  var drAll = [P + 'dr-n', P + 'dr-tb', P + 'dr-rec', P + 'dr-moral', P + 'dr-w'].concat(drIds);
  var drPaint = painter(drAll);
  var drD = function (a, k) {
    var sh = [];
    var v = { tapp: 'serving', tdb: 'primary', odb: '–', oapp: 'standby', tst: 'all users', ost: 'empty' };
    var t = { tapp: 'blue', tdb: 'blue', odb: 'gray', oapp: 'gray', tk: 'blue', os: 'gray' };
    var rep = '';
    if (k <= 5) sh = sh.concat(drIds);
    if (k === 0) { v.odb = 'not built'; sh.splice(sh.indexOf(P + 'dr-rep'), 1); }
    if (k === 1) { v.odb = 'replica'; t.odb = 'amber'; rep = 'async · lag ≈ 1 s'; v.tst = 'commit 3 ms'; v.ost = '≈ 400 writes behind at peak'; }
    if (k === 2) { v.tapp = 'down'; v.tdb = 'down'; t.tapp = 'red'; t.tdb = 'red'; t.tk = 'red'; v.odb = 'promoted: primary'; t.odb = 'green'; v.oapp = 'serving'; t.oapp = 'green'; t.os = 'green'; rep = 'link lost'; v.tst = 'earthquake drill'; v.ost = 'back in 15 min (drill)'; }
    if (k === 3) { v.odb = 'replica · in sync'; t.odb = 'green'; rep = 'sync · +10 ms'; v.tst = 'commit 3 + 10 = 13 ms'; v.ost = 'every confirmed write'; t.tdb = 'green'; }
    if (k === 4) { v.odb = 'unreachable'; t.odb = 'red'; rep = 'link down 30 s'; v.tst = 'writes wait… then async'; v.ost = 'RPO > 0 for now'; t.tdb = 'amber'; }
    if (k === 5) { v.tapp = 'serving'; v.tdb = 'primary for Tokyo users'; v.odb = 'primary for Osaka users'; t.odb = 'blue'; v.oapp = 'serving'; t.oapp = 'blue'; t.os = 'blue'; rep = 'async both ways'; v.tst = 'home: Tokyo users'; v.ost = 'home: Osaka users'; }
    ['tapp', 'tdb', 'odb', 'oapp', 'tst', 'ost'].forEach(function (s) { a.text(P + 'dr-' + s + 'v', v[s]); });
    ['tapp', 'tdb', 'odb', 'oapp', 'tk', 'os'].forEach(function (s) { tone(a, P + 'dr-' + s, t[s]); });
    a.text(P + 'dr-rep', rep);
    tone(a, P + 'dr-rep', k === 2 || k === 4 ? 'red' : k === 3 ? 'green' : 'amber');
    if (k >= 1 && k <= 5) sh.push(P + 'dr-w');
    if (k === 6) sh.push(P + 'dr-tb');
    if (k === 7) sh.push(P + 'dr-rec');
    var nt = [
      ['blue', 'Sakura Points runs everything in <b>Tokyo</b>. The board asks for a plan for a large earthquake. First agree two numbers per system: <b>RPO</b> (how much data we may lose) and <b>RTO</b> (how long we may be down).'],
      ['amber', 'Option A: an <b>async</b> copy in Osaka. Writes stay fast (3 ms), but the copy is about 1 s behind: at 400 writes/s, about <b>400 confirmed writes</b> could be lost.'],
      ['green', 'Failover drill: Tokyo is "lost". The team promotes Osaka and moves traffic. The drill measures an RTO of about <b>15 minutes</b>. Run drills regularly, not only on paper.'],
      ['green', 'Option B: <b>sync</b> to Osaka. Each commit waits one round trip: 3 + 10 = <b>13 ms</b>, inside the 50 ms budget. RPO is 0 for confirmed writes.'],
      ['red', 'The risk of sync: if the Tokyo–Osaka link fails, writes wait. Agree a rule in advance: after 30 s, fall back to async and page the on-call, accepting RPO &gt; 0 until it is fixed.'],
      ['blue', 'Option C: <b>active-active</b>. Each user has a home region and writes only there, so there are no conflicts. Both regions serve traffic, at the highest cost and complexity.'],
      ['purple', 'Compare the options on what the business cares about: data loss, write speed and effort.'],
      ['green', 'Recommendation: sync (B) for the <b>points ledger</b>, where money is involved; async (A) for catalogue and search; drills every quarter; runbooks in Japanese and English.'],
      ['purple', 'Japan notes: both regions are in Japan, which keeps data in the country. Financial firms often follow the <b>FISC</b> security guidelines; check the official source. Osaka must be sized for the <b>full peak</b>, not a share.']
    ];
    if (k <= 8) { sh.push(P + 'dr-n'); note(a, P + 'dr-n', nt[k][0], nt[k][1]); }
    if (k >= 9) sh.push(P + 'dr-moral');
    drPaint(a, sh);
  };
  var DR_ROWS = [
    ['A · async', '≈ 1 s (≈ 400 writes)', '3 ms', 'low'],
    ['B · sync', '0', DR_SYNC + ' ms', 'medium: link risk'],
    ['C · active-active', '≈ 1 s for one region\'s users', '3 ms', 'high']
  ];
  S.push({
    level: 'pro', id: 'ds-tokyo-osaka', title: 'Tokyo–Osaka Disaster Recovery', pillar: 'Real world', file: 'dr_plan.py',
    tag: 'A second region turns "what if Tokyo is lost?" into numbers: <b>RPO</b>, <b>RTO</b> and write latency. Async, sync and active-active trade them differently.',
    code: drCode.join('\n'),
    html: svg(wire(P + 'dr-w', 'M 332 112 L 468 112', { cls: 'drawn hidden' })) +
      I(P + 'dr-tk', 20, 30, '<span class="' + P + 'lbl">Tokyo region</span>', { w: 320, h: 200, cls: P + 'qbox blue hidden', style: 'padding:6px 10px;border-color:color-mix(in srgb, var(--c) 60%, transparent)' }) +
      I(P + 'dr-os', 460, 30, '<span class="' + P + 'lbl">Osaka region</span>', { w: 320, h: 200, cls: P + 'qbox gray hidden', style: 'padding:6px 10px;border-color:color-mix(in srgb, var(--c) 60%, transparent)' }) +
      card(P + 'dr-tapp', 34, 62, 136, 'App') +
      card(P + 'dr-tdb', 184, 62, 144, 'Database') +
      card(P + 'dr-odb', 474, 62, 144, 'Database') +
      card(P + 'dr-oapp', 632, 62, 136, 'App') +
      I(P + 'dr-tst', 34, 176, '<span class="' + P + 'val" id="' + P + 'dr-tstv">–</span>', { w: 294, cls: 'hidden' }) +
      I(P + 'dr-ost', 474, 176, '<span class="' + P + 'val" id="' + P + 'dr-ostv">–</span>', { w: 294, cls: 'hidden' }) +
      I(P + 'dr-rep', 340, 124, '', { w: 120, cls: P + 'box amber hidden', style: 'font-size:11px' }) +
      noteBox(P + 'dr-n', 20, 250, 760) +
      I(P + 'dr-tb', 20, 30, '<table><thead><tr><th>option</th><th>RPO (data loss)</th><th class="r">write latency</th><th>complexity</th></tr></thead><tbody>' +
        DR_ROWS.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="r">' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('') +
        '</tbody></table><div class="' + P + 'sub" style="margin-top:6px">RTO depends on automation and drills in every option; all figures are examples</div>', { w: 760, cls: P + 'tbl hidden' }) +
      I(P + 'dr-rec', 20, 30, '<div class="hd">Plan for the board</div>' +
        '<div class="' + P + 'sub"><b>Points ledger</b>: option B, RPO 0, RTO 30 min target</div>' +
        '<div class="' + P + 'sub"><b>Catalogue, search</b>: option A, RPO about 1 s, RTO 1 h target</div>' +
        '<div class="' + P + 'sub"><b>Every quarter</b>: a failover drill, with the measured RTO reported</div>' +
        '<div class="' + P + 'sub"><b>Link-down rule</b>: after 30 s, async + page on-call (signed off by the business)</div>', { w: 760, cls: 'card green ' + P + 'node hidden' }) +
      moral(P + 'dr-moral', 'Agree RPO and RTO first, then pick async, sync or active-active per system'),
    steps: [
      { line: drAt('# Sakura Points'), say: 'Sakura Points runs a loyalty app in one region. A large earthquake could take the region down, so the board wants a <b>disaster recovery</b> plan.', run: function (a) { drD(a, 0); }, wait: 3800 },
      { line: drAt('LAG_S =', 'async_at_risk ='), say: 'The cheapest option is an <b>async replica</b> in Osaka. It costs no write latency, but a sudden loss of Tokyo loses the last second of writes.', run: function (a) { drD(a, 1); }, wait: 4000 },
      { line: drAt('LAG_S ='), say: 'A <b>failover drill</b> turns hope into a number: promote Osaka, move the traffic, and time it. Here it takes about 15 minutes.', run: function (a) { drD(a, 2); a.flash(P + 'dr-os'); }, wait: 3800 },
      { line: drAt('RTT_MS =', 'sync_latency =', 'print(async_at_risk'), say: 'With <b>sync</b> replication every commit also waits for Osaka: 13 ms instead of 3 ms, still well inside the 50 ms budget, and RPO drops to zero.', run: function (a) { drD(a, 3); }, wait: 4000 },
      { line: drAt('def on_osaka_link_down', 'switch_to_async()', 'page_on_call'), say: 'But if the link breaks, sync writes cannot finish. Decide the fallback <b>before</b> the incident and get the business to sign it.', run: function (a) { drD(a, 4); a.flash(P + 'dr-rep', 'shake'); }, wait: 4000 },
      { line: drAt('HOME =', 'def region_for', 'return HOME[user]'), say: 'Option C runs <b>both regions</b> at once. Each user writes only in their home region, which avoids conflicting writes.', run: function (a) { drD(a, 5); }, wait: 3800 },
      { line: drAt('print(async_at_risk'), say: 'Put the options side by side: how much data can be lost, how slow writes get, and how hard each one is to run.', run: function (a) { drD(a, 6); }, wait: 3800 },
      { line: drAt('BUDGET_MS ='), say: 'Pick <b>per system</b>, not one rule for everything: sync for the money ledger, async for data that can be rebuilt.', run: function (a) { drD(a, 7); }, wait: 4000 },
      { line: drAt('# Sakura Points'), say: 'In Japan, keeping both regions in the country helps with data questions; regulated firms check their sector\'s guidelines. And the standby must handle the <b>full load</b>.', run: function (a) { drD(a, 8); }, wait: 4000 },
      { line: drAt('async_at_risk =', 'sync_latency ='), say: 'Disaster recovery is a business decision expressed in RPO, RTO and latency. Measure it in drills.', run: function (a) { drD(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ds-outbox-saga': {
      facts: [['Dual write', 'Writing to two systems without a shared transaction; one can fail'], ['Outbox', 'An events table written in the same transaction as the data, published later'],
        ['Saga', 'A business action split into local steps, each with a compensating step'], ['Compensation', 'A step that semantically undoes an earlier one (refund, release)'],
        ['Orchestration vs choreography', 'A central coordinator runs the saga, or services react to each other\'s events']],
      pitfalls: ['Publishing the event before the database commit, so consumers act on an order that was rolled back.', 'Compensations that are not idempotent, so a retry refunds twice.', 'Forgetting that other users can see PENDING states in the middle of a saga.'],
      uses: ['E-commerce checkout across stock, payment and shipping services.', 'Travel bookings: flight, hotel and car with cancel steps.', 'Change data capture tools that stream the outbox table to a broker.'],
      interview: [{ q: 'What is the outbox pattern for?', a: 'To update a database and publish an event reliably. Write both in one local transaction; a relay publishes the outbox rows afterwards, at least once.' },
        { q: 'How does a saga roll back?', a: 'It cannot roll back like a transaction. It runs compensating actions for the steps that already succeeded, usually in reverse order.' }]
    },
    'ds-retry-storm': {
      facts: [['Retry amplification', 'Each layer that retries multiplies the load: (1 + retries) per layer'], ['Retry budget', 'A cap on retries as a share of normal traffic, e.g. 10%'],
        ['Circuit breaker', 'Stops calls to a failing dependency for a while (closed → open → half-open)'], ['Load shedding', 'Rejecting some requests quickly (503) to protect the rest'],
        ['Metastable failure', 'A failure that keeps itself going after the original cause is gone']],
      pitfalls: ['Retrying at every layer (app, gateway, service, client library) without knowing it.', 'Retries without backoff and jitter during an overload.', 'Writing postmortems that name a person instead of fixing the system.'],
      uses: ['Client libraries with built-in retry budgets and backoff.', 'Service meshes and gateways with circuit breaking.', 'Load tests that inject slow dependencies before a big sale.'],
      interview: [{ q: 'A service gets 1,000 req/s; two layers each retry 3 times. What is the worst case?', a: '(1 + 3) squared = 16 times the traffic, 16,000 req/s. Retry at one layer, with a budget.' },
        { q: 'What does a circuit breaker do?', a: 'After many failures it opens and fails calls immediately, giving the dependency time to recover; later it lets a few test calls through (half-open) before closing.' }]
    },
    'ds-tokyo-osaka': {
      facts: [['RPO', 'Recovery point objective: how much recent data you may lose'], ['RTO', 'Recovery time objective: how long you may be down'],
        ['Failover', 'Moving service to the standby site'], ['Active-active', 'Several regions serve traffic at the same time'], ['BCP', 'Business continuity plan: keep the business running through a disaster']],
      pitfalls: ['A standby that is smaller than the primary and cannot carry the full peak.', 'Never testing failover, so the real RTO is unknown.', 'Using sync replication with no agreed rule for when the link fails.'],
      uses: ['Payment, points and banking apps with a Tokyo primary and an Osaka standby.', 'Japanese firms planning for earthquakes as part of their BCP.', 'Global services choosing a home region per user to keep writes local.'],
      interview: [{ q: 'Explain RPO and RTO with an example.', a: 'RPO 0 means no confirmed write may be lost; RTO 30 minutes means service must be back within 30 minutes. They drive the choice of sync vs async and how much automation you need.' },
        { q: 'Why not always use sync replication across regions?', a: 'Every write waits for the far region, and a broken link can stop writes. It suits data like money ledgers; rebuildable data can go async.' }]
    }
  });
})();
