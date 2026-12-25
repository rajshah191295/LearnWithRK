/* Distributed Systems track: Foundations lessons (level 'core'): why distribute, retries and idempotency,
 * clocks and ordering.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code` (found by text with at()).
 * Every step calls D(a, k), which paints the full end state of step k, so jumping lands on the same picture
 * as playback. Every class and id starts with tdistribute- (shared CSS: core.css).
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
  /* paint: show exactly the listed ids out of `all` */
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

  /* ======================= 1. Why distribute? ======================= */
  var W_TRAFFIC = 2000, W_CAP = 800, W_UP = 0.995;
  var W_N = Math.ceil(W_TRAFFIC / W_CAP);                 /* 3 */
  var W_EACH3 = W_TRAFFIC / 3, W_EACH2 = W_TRAFFIC / 2, W_EACH4 = W_TRAFFIC / 4;
  var W_BOTH = (1 - W_UP) * (1 - W_UP);
  if (W_N !== 3 || Math.round(W_EACH3) !== 667 || W_EACH2 !== 1000 || W_EACH4 !== 500 ||
    Math.round(100 * W_EACH3 / W_CAP) !== 83 || Math.round(100 * W_EACH4 / W_CAP) !== 63 ||
    Math.abs(W_BOTH - 0.000025) > 1e-12) throw new Error('ds-why: data');
  var wCode = [
    '# Kumo Tickets · why one server is not enough',
    'TRAFFIC = 2000          # requests per second at peak',
    'CAPACITY = 800          # one server, requests per second',
    'servers = -(-TRAFFIC // CAPACITY)    # ceil → 3',
    'spare = servers + 1                  # N+1 → 4',
    'print(TRAFFIC / (spare - 1))         # one down → 667',
    '',
    'UP = 0.995              # one copy is up 99.5% of the time',
    'both_down = (1 - UP) ** 2',
    'print(1 - both_down)    # 0.999975, if failures are independent',
    '',
    'def reserve(node, seat, timeout=0.5):',
    '    reply = node.send(("reserve", seat), timeout)',
    '    if reply is None:      # lost? slow? crashed?',
    '        return "unknown"   # we cannot tell which',
    '    return reply'
  ];
  var wAt = finder(wCode);
  var wSrv = range(4).map(function (i) { return P + 'w-s' + i; });
  var wWire = range(4).map(function (i) { return P + 'w-l' + i; });
  var wAll = [P + 'w-cl', P + 'w-n', P + 'w-av', P + 'w-req', P + 'w-rep', P + 'w-q0', P + 'w-q1', P + 'w-q2', P + 'w-moral'].concat(wSrv, wWire);
  var wPaint = painter(wAll);
  var wLoad = function (a, i, load, down) {
    var id = wSrv[i];
    if (down) {
      a.add(id, P + 'down'); tone(a, id, 'red');
      a.css(id + 'b', 'width', '0%');
      a.text(id + 'v', 'crashed');
      return;
    }
    a.rm(id, P + 'down');
    var p = load / W_CAP;
    tone(a, id, p > 1 ? 'red' : p > 0.9 ? 'amber' : 'green');
    a.css(id + 'b', 'width', Math.min(100, Math.round(100 * p)) + '%');
    a.text(id + 'v', comma(load) + ' req/s · ' + Math.round(100 * p) + '%');
  };
  var wD = function (a, k) {
    var shown = [P + 'w-cl'];
    var loads = [];
    if (k === 0) loads = [[W_TRAFFIC]];
    else if (k === 1) loads = [[W_EACH3], [W_EACH3], [W_EACH3]];
    else if (k === 2) loads = [[W_EACH2], [0, true], [W_EACH2]];
    else if (k === 3) loads = [[W_EACH3], [0, true], [W_EACH3], [W_EACH3]];
    else if (k === 4) loads = [[W_EACH4], [W_EACH4], [W_EACH4], [W_EACH4]];
    else loads = [[W_EACH4]];
    loads.forEach(function (l, i) { shown.push(wSrv[i], wWire[i]); wLoad(a, i, l[0], l[1]); });
    a.text(P + 'w-clv', comma(W_TRAFFIC) + ' req/s');
    if (k <= 3) shown.push(P + 'w-n');
    if (k === 0) note(a, P + 'w-n', 'red', 'One server handles about <b>800 req/s</b>. The peak is 2,000 req/s: <b>250%</b> of what it can do. Requests queue up and time out.');
    if (k === 1) note(a, P + 'w-n', 'green', 'ceil(2,000 ÷ 800) = <b>3 servers</b>, about 667 req/s each (83%). This is <b>scaling out</b>: more machines, not a bigger one.');
    if (k === 2) note(a, P + 'w-n', 'red', 'server-2 crashed. The other two now get <b>1,000 req/s</b> each (125%) and slow down. Part of the system works, part does not: a <b>partial failure</b>.');
    if (k === 3) note(a, P + 'w-n', 'green', 'With one <b>spare</b> (N+1), four servers run at 63%. When one crashes, the other three take 667 req/s (83%) and stay healthy.');
    if (k === 4) { shown.push(P + 'w-av'); }
    if (k >= 5) {
      shown.push(P + 'w-req');
      a.text(P + 'w-s0v', k === 5 ? 'seat 14C reserved' : 'seat 14C reserved?');
      tone(a, wSrv[0], 'blue');
    }
    if (k >= 6) shown.push(P + 'w-rep');
    if (k === 6) a.text(P + 'w-clv', 'waiting… 500 ms');
    if (k >= 7) { shown.push(P + 'w-q0', P + 'w-q1', P + 'w-q2'); a.text(P + 'w-clv', 'timeout: <b>unknown</b>'); }
    if (k >= 8) shown.push(P + 'w-moral');
    wPaint(a, shown);
  };
  S.push({
    level: 'core', id: 'ds-why', title: 'Why Distribute?', pillar: 'Basics', file: 'why.py',
    tag: 'Several machines give you <b>scale</b> and <b>uptime</b>. The price: <b>partial failure</b> and a network that can lose or delay any message.',
    code: wCode.join('\n'),
    html: svg(wSrv.map(function (s, i) { return wire(wWire[i], 'M 172 190 L 296 ' + (52 + i * 84), { cls: 'drawn hidden' }); }).join('')) +
      I(P + 'w-cl', 20, 150, '<div class="hd">Clients</div><div class="' + P + 'sub">concert sale, peak</div><div class="' + P + 'val" id="' + P + 'w-clv">–</div>', { w: 152, cls: 'card blue ' + P + 'node hidden' }) +
      wSrv.map(function (id, i) {
        return I(id, 300, 18 + i * 84, '<div class="hd">server-' + (i + 1) + '</div><div class="' + P + 'bar"><i id="' + id + 'b"></i></div><div class="' + P + 'val" id="' + id + 'v">–</div>',
          { w: 220, h: 72, cls: 'card gray ' + P + 'node hidden' });
      }).join('') +
      noteBox(P + 'w-n', 550, 36, 226) +
      I(P + 'w-av', 550, 36, '<div class="hd">Two copies of the data</div><div class="' + P + 'sub">one copy up</div><div class="' + P + 'val">99.5%</div>' +
        '<div class="' + P + 'sub">both down at once</div><div class="' + P + 'val">0.5% × 0.5% = 0.0025%</div>' +
        '<div class="' + P + 'sub">at least one up</div><div class="' + P + 'val">99.9975%</div>' +
        '<div class="' + P + 'sub">only if failures are independent: other rack, power, zone</div>', { w: 232, cls: 'card purple ' + P + 'node hidden' }) +
      I(P + 'w-req', 178, 118, 'reserve 14C →', { cls: P + 'chip blue hidden' }) +
      I(P + 'w-rep', 178, 232, '← OK (lost)', { cls: P + 'chip red ' + P + 'lost hidden' }) +
      I(P + 'w-q0', 550, 40, 'request lost?', { w: 232, cls: P + 'box amber hidden' }) +
      I(P + 'w-q1', 550, 90, 'server crashed?', { w: 232, cls: P + 'box amber hidden' }) +
      I(P + 'w-q2', 550, 140, 'reply lost?', { w: 232, cls: P + 'box amber hidden' }) +
      moral(P + 'w-moral', 'More machines buy scale and uptime; you pay with partial failure'),
    steps: [
      { line: wAt('TRAFFIC =', 'CAPACITY ='), say: 'Kumo Tickets runs on <b>one server</b>. At the peak of a concert sale 2,000 requests per second arrive, but one server handles only 800.', run: function (a) { wD(a, 0); }, wait: 3400 },
      { line: wAt('servers ='), say: 'Spread the load over <b>three servers</b> behind a load balancer. Each now carries about 667 req/s, a healthy 83%.', run: function (a) { wD(a, 1); a.flash(wSrv.slice(0, 3)); }, wait: 3200 },
      { line: wAt('servers ='), say: 'Machines fail. When server-2 crashes, its share moves to the others and they overload. This is <b>partial failure</b>: some parts work, some do not.', run: function (a) { wD(a, 2); a.flash(wSrv[1], 'shake'); }, wait: 3600 },
      { line: wAt('spare =', 'print(TRAFFIC /'), say: 'Plan for it: run <b>N+1</b>. Four servers share the load, so losing one still leaves enough capacity.', run: function (a) { wD(a, 3); }, wait: 3400 },
      { line: wAt('UP =', 'both_down', 'print(1 - both_down)'), say: 'Keeping <b>two copies</b> of the data raises uptime from 99.5% to 99.9975%, but only if the copies fail independently.', run: function (a) { wD(a, 4); a.flash(P + 'w-av'); }, wait: 3600 },
      { line: wAt('def reserve', 'reply = node.send'), say: 'Now the parts talk over a <b>network</b>. A client asks server-1 to reserve seat 14C, and the server does it.', run: function (a) { wD(a, 5); a.send(P + 'w-cl', wSrv[0], '14C', ''); }, wait: 3200 },
      { line: wAt('reply = node.send'), say: 'The reply is <b>lost</b> on the way back. The client only sees silence, and its timeout clock runs.', run: function (a) { wD(a, 6); a.flash(P + 'w-rep', 'shake'); }, wait: 3200 },
      { line: wAt('if reply is None', 'return "unknown"'), say: 'After the timeout the client cannot tell <b>which</b> thing went wrong, so the seat may or may not be reserved. Every distributed system must handle this <b>unknown</b> result.', run: function (a) { wD(a, 7); }, wait: 4000 },
      { line: wAt('return "unknown"'), say: 'This is the deal: scale and uptime, paid for with partial failure and unknown results. The next lessons show how to live with them.', run: function (a) { wD(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 2. Timeouts, retries and idempotency ======================= */
  var R_AMT = 3200, R_BASE = 100, R_CAP = 1000, R_TRIES = 5;
  var R_WAIT = range(R_TRIES).map(function (i) { return Math.min(R_BASE * Math.pow(2, i), R_CAP); });
  var R_SUM = R_WAIT.reduce(function (s, v) { return s + v; }, 0);
  if (R_WAIT.join() !== '100,200,400,800,1000' || R_SUM !== 2500 || 2 * R_AMT !== 6400) throw new Error('ds-retries: data');
  /* jitter picture: 6 clients, fixed "random" spreads in ms (inside 0..400) */
  var R_JIT = [40, 310, 150, 380, 95, 230];
  if (R_JIT.some(function (v) { return v < 0 || v > 400; })) throw new Error('ds-retries: jitter');
  var rCode = [
    '# PayLeaf · charge a card safely',
    'import random, time',
    '',
    'def charge(api, order_id, amount_yen):',
    '    key = f"charge-{order_id}"     # same key on every retry',
    '    delay = 0.1                     # 100 ms',
    '    for attempt in range(5):',
    '        try:',
    '            return api.post("/charges", amount=amount_yen,',
    '                            idempotency_key=key, timeout=2.0)',
    '        except TimeoutError:',
    '            time.sleep(random.uniform(0, delay))  # full jitter',
    '            delay = min(delay * 2, 1.0)           # cap at 1 s',
    '    raise RuntimeError("give up and alert a human")',
    '',
    'SEEN = {}                           # server side',
    'def handle(key, amount):',
    '    if key in SEEN:',
    '        return SEEN[key]            # replay the first answer',
    '    SEEN[key] = do_charge(amount)',
    '    return SEEN[key]'
  ];
  var rAt = finder(rCode);
  var rBars = range(R_TRIES).map(function (i) { return P + 'r-b' + i; });
  var rDots = range(12).map(function (i) { return P + 'r-d' + i; });
  var rAll = [P + 'r-w1', P + 'r-w2', P + 'r-shop', P + 'r-api', P + 'r-led', P + 'r-l1', P + 'r-l2', P + 'r-seen', P + 'r-req', P + 'r-rep', P + 'r-n',
    P + 'r-bh', P + 'r-tot', P + 'r-jh0', P + 'r-jh1', P + 'r-ok', P + 'r-no', P + 'r-moral'].concat(rBars, rDots);
  var rPaint = painter(rAll);
  var rD = function (a, k) {
    var shown = [];
    if (k <= 4) {
      shown.push(P + 'r-w1', P + 'r-w2', P + 'r-shop', P + 'r-api', P + 'r-led', P + 'r-l1', P + 'r-n');
      a.text(P + 'r-shopv', k === 0 ? 'POST charge ¥3,200' : k === 1 ? 'timeout after 2 s' : k === 2 ? 'retry, no key' : 'retry, key charge-A1001');
      tone(a, P + 'r-shop', k === 1 ? 'amber' : 'blue');
      shown.push(P + 'r-req');
      a.text(P + 'r-req', k >= 3 ? 'charge-A1001 →' : '¥3,200 →');
      if (k <= 1) shown.push(P + 'r-rep');
      var dup = k === 2;
      if (dup) shown.push(P + 'r-l2');
      a.text(P + 'r-ledt', 'total ' + (dup ? '¥6,400' : '¥3,200'));
      tone(a, P + 'r-led', dup ? 'red' : 'green');
      if (k >= 3) shown.push(P + 'r-seen');
      a.text(P + 'r-seenv', k === 4 ? 'charge-A1001 → <b>seen</b>: replay ch_01' : 'charge-A1001 → ch_01');
      tone(a, P + 'r-seen', k === 4 ? 'green' : 'purple');
    }
    if (k === 0) note(a, P + 'r-n', 'blue', 'The shop asks the payment API to charge order A1001. The API charges the card and writes <b>ch_01</b> to its ledger.');
    if (k === 1) note(a, P + 'r-n', 'amber', 'The reply is lost. After 2 s the shop has a timeout, but the money <b>was</b> taken.');
    if (k === 2) note(a, P + 'r-n', 'red', 'A plain retry is a <b>new</b> request. The customer pays twice: ¥6,400.');
    if (k === 3) note(a, P + 'r-n', 'purple', 'The fix: an <b>idempotency key</b>. The shop sends the same key on every try, and the server remembers each key and its result.');
    if (k === 4) note(a, P + 'r-n', 'green', 'On the retry the server finds the key and <b>replays</b> the first answer. One charge, ¥3,200, and the shop gets its reply.');
    if (k === 5) {
      shown.push(P + 'r-bh', P + 'r-tot');
      shown = shown.concat(rBars);
      R_WAIT.forEach(function (w, i) { a.css(rBars[i] + 'c', 'height', Math.round(100 * w / R_CAP) + '%'); a.text(rBars[i] + 'v', comma(w) + ' ms'); });
    }
    if (k === 6) {
      shown.push(P + 'r-jh0', P + 'r-jh1');
      shown = shown.concat(rDots);
    }
    if (k === 7) shown.push(P + 'r-ok', P + 'r-no');
    if (k >= 8) shown.push(P + 'r-ok', P + 'r-no', P + 'r-moral');
    rPaint(a, shown);
  };
  S.push({
    level: 'core', id: 'ds-retries', title: 'Timeouts, Retries and Idempotency', pillar: 'Basics', file: 'retry.py',
    tag: 'A timeout does not mean "it failed". Retry with <b>backoff and jitter</b>, and make writes safe to repeat with an <b>idempotency key</b>.',
    code: rCode.join('\n'),
    html: svg(wire(P + 'r-w1', 'M 172 120 L 316 120', { cls: 'drawn hidden' }) + wire(P + 'r-w2', 'M 476 120 L 556 120', { cls: 'drawn hidden' })) +
      I(P + 'r-shop', 20, 70, '<div class="hd">Shop</div><div class="' + P + 'sub">order A1001</div><div class="' + P + 'val" id="' + P + 'r-shopv">–</div>', { w: 152, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'r-api', 320, 70, '<div class="hd">Payment API</div><div class="' + P + 'sub">charges the card</div>', { w: 156, h: 96, cls: 'card gray ' + P + 'node hidden' }) +
      I(P + 'r-led', 560, 36, '<div class="hd">Ledger</div><div class="' + P + 'val" id="' + P + 'r-ledt">–</div>', { w: 214, h: 170, cls: 'card green ' + P + 'node hidden' }) +
      I(P + 'r-l1', 572, 100, 'ch_01 · A1001 · ¥3,200', { w: 196, cls: P + 'box green hidden' }) +
      I(P + 'r-l2', 572, 144, 'ch_02 · A1001 · ¥3,200', { w: 196, cls: P + 'box red hidden' }) +
      I(P + 'r-seen', 320, 196, '<div class="hd">SEEN keys</div><div class="' + P + 'val" id="' + P + 'r-seenv">–</div>', { w: 300, cls: 'card purple ' + P + 'node hidden' }) +
      I(P + 'r-req', 186, 80, '¥3,200 →', { cls: P + 'chip blue hidden' }) +
      I(P + 'r-rep', 186, 136, '← ch_01 (lost)', { cls: P + 'chip red ' + P + 'lost hidden' }) +
      noteBox(P + 'r-n', 20, 290, 600) +
      I(P + 'r-bh', 40, 24, 'Backoff: wait before each retry (100 ms × 2ⁿ, cap 1 s)', { cls: 'label hidden' }) +
      rBars.map(function (id, i) {
        return I(id, 60 + i * 110, 60, '<div class="' + P + 'colwrap" style="position:relative;height:200px"><i class="' + P + 'col" id="' + id + 'c"></i></div>' +
          '<div class="' + P + 'axis">retry ' + (i + 1) + '</div><div class="' + P + 'axis" id="' + id + 'v">–</div>', { w: 70, cls: 'blue hidden' });
      }).join('') +
      I(P + 'r-tot', 600, 120, '<div class="hd">Worst case</div><div class="' + P + 'big">' + comma(R_SUM) + ' ms</div><div class="' + P + 'sub">of waiting over 5 retries, then give up and alert</div>', { w: 180, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'r-jh0', 40, 40, '<b>No jitter:</b> 6 clients retry at the same moment, a spike', { cls: 'label hidden' }) +
      I(P + 'r-jh1', 40, 200, '<b>Full jitter:</b> each waits a random time in 0–400 ms', { cls: 'label hidden' }) +
      rDots.map(function (id, i) {
        var j = i % 6, spread = i >= 6;
        return I(id, spread ? 60 + R_JIT[j] * 1.6 : 380, spread ? 250 + (j % 2) * 34 : 74 + j * 22, String(j + 1), { cls: P + 'dot ' + (spread ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I(P + 'r-ok', 40, 50, '<div class="hd">Safe to repeat (idempotent)</div><div class="' + P + 'sub">GET /orders/A1001</div><div class="' + P + 'sub">PUT seat 14C = taken</div><div class="' + P + 'sub">DELETE /cart/7</div><div class="' + P + 'sub">POST with an idempotency key</div>', { w: 330, cls: 'card green ' + P + 'node hidden' }) +
      I(P + 'r-no', 420, 50, '<div class="hd">Not safe as is</div><div class="' + P + 'sub">POST /charges (a new charge each time)</div><div class="' + P + 'sub">points = points + 100</div><div class="' + P + 'sub">send the welcome e-mail</div><div class="' + P + 'sub">append a row to a log</div>', { w: 340, cls: 'card red ' + P + 'node hidden' }) +
      moral(P + 'r-moral', 'Retry with backoff and jitter; make every write safe to repeat'),
    steps: [
      { line: rAt('def charge', 'return api.post'), say: 'The shop charges order A1001 for ¥3,200. The payment API takes the money and records it as <b>ch_01</b>.', run: function (a) { rD(a, 0); a.send(P + 'r-shop', P + 'r-api', '¥3,200', ''); }, wait: 3200 },
      { line: rAt('timeout=2.0', 'except TimeoutError'), say: 'The reply is lost. After 2 seconds the shop sees a <b>timeout</b>, yet the charge happened. A timeout means "I don\'t know", not "it failed".', run: function (a) { rD(a, 1); }, wait: 3600 },
      { line: rAt('return api.post'), say: 'If the shop simply sends the request again, the API sees a brand-new charge. The customer pays <b>twice</b>.', run: function (a) { rD(a, 2); a.flash(P + 'r-l2', 'shake'); }, wait: 3400 },
      { line: rAt('key = f"charge-', 'idempotency_key=key'), say: 'Give the operation an <b>idempotency key</b> made from the order id. Every retry carries the same key.', run: function (a) { rD(a, 3); }, wait: 3400 },
      { line: rAt('if key in SEEN', 'return SEEN[key]'), say: 'The server keeps a table of keys it has seen. A repeated key gets the <b>first answer again</b>, and nothing is charged twice.', run: function (a) { rD(a, 4); a.flash(P + 'r-seen'); }, wait: 3600 },
      { line: rAt('delay = 0.1', 'delay = min('), say: 'Do not retry at once in a tight loop. <b>Exponential backoff</b> doubles the wait each time, up to a cap: 100, 200, 400, 800, 1,000 ms.', run: function (a) { rD(a, 5); }, wait: 3600 },
      { line: rAt('random.uniform'), say: 'If thousands of clients back off by the same amounts, they retry together and hit the server in waves. <b>Jitter</b> picks a random wait, which spreads them out.', run: function (a) { rD(a, 6); }, wait: 3800 },
      { line: rAt('def handle'), say: 'Reads, and writes that <b>set</b> a value, are naturally safe to repeat. Writes that <b>add</b> or create need a key before you retry them.', run: function (a) { rD(a, 7); }, wait: 3600 },
      { line: rAt('raise RuntimeError'), say: 'Retries also need a limit: after the last try, give up and alert someone. Backoff, jitter, a limit and idempotent writes go together.', run: function (a) { rD(a, 8); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Clocks and ordering ======================= */
  var C_AOFF = 120, C_BOFF = -300;                       /* ms: A runs fast, B runs slow */
  var C_W1 = 0 + C_AOFF, C_W2 = 100 + C_BOFF;           /* stamps of write 1 (real 0 ms) and write 2 (real 100 ms) */
  if (C_W1 !== 120 || C_W2 !== -200 || !(C_W1 > C_W2)) throw new Error('ds-clocks: skew');
  /* Lamport run: [node, kind, partner event index] ; kinds: 'local', 'send', 'recv' */
  var C_EV = [['A', 'local'], ['A', 'send'], ['B', 'local'], ['B', 'recv', 1], ['B', 'send'], ['C', 'local'], ['C', 'recv', 4]];
  var C_T = (function () {
    var clk = { A: 0, B: 0, C: 0 }, out = [];
    C_EV.forEach(function (e) {
      if (e[1] === 'recv') clk[e[0]] = Math.max(clk[e[0]], out[e[2]]) + 1;
      else clk[e[0]] += 1;
      out.push(clk[e[0]]);
    });
    return out;
  })();
  if (C_T.join() !== '1,2,1,3,4,1,5') throw new Error('ds-clocks: lamport');
  var C_LANE = { A: 90, B: 190, C: 290 };
  var C_X = [150, 270, 150, 350, 450, 230, 560];         /* x of each event on its lane */
  var cCode = [
    '# Hoshi Notes · two servers, two clocks',
    'A_OFFSET = +0.120    # A runs 120 ms fast',
    'B_OFFSET = -0.300    # B runs 300 ms slow',
    'w1 = ("Aya",    0.000 + A_OFFSET)   # first, on A',
    'w2 = ("Aya K.", 0.100 + B_OFFSET)   # second, on B',
    'winner = max([w1, w2], key=lambda w: w[1])',
    'print(winner)   # ("Aya", 0.12): the newer write is lost',
    '',
    'class Lamport:',
    '    def __init__(self):',
    '        self.t = 0',
    '    def tick(self):          # local event or send',
    '        self.t += 1',
    '        return self.t',
    '    def recv(self, msg_t):   # on receive',
    '        self.t = max(self.t, msg_t) + 1',
    '        return self.t'
  ];
  var cAt = finder(cCode);
  var cEv = C_EV.map(function (e, i) { return P + 'c-e' + i; });
  var cAll = [P + 'c-ca', P + 'c-cb', P + 'c-w1', P + 'c-w2', P + 'c-lww', P + 'c-n', P + 'c-la', P + 'c-lb', P + 'c-lc', P + 'c-m1', P + 'c-m2',
    P + 'c-rules', P + 'c-moral'].concat(cEv);
  var cPaint = painter(cAll);
  var cD = function (a, k) {
    var shown = [];
    if (k <= 3) {
      shown.push(P + 'c-ca', P + 'c-cb', P + 'c-n');
      if (k >= 1) shown.push(P + 'c-w1');
      if (k >= 2) shown.push(P + 'c-w2');
      if (k >= 3) shown.push(P + 'c-lww');
      tone(a, P + 'c-w1', k >= 3 ? 'red' : 'blue');
      tone(a, P + 'c-w2', k >= 3 ? 'gray' : 'blue');
    }
    if (k === 0) note(a, P + 'c-n', 'blue', 'At the same real moment the two clocks disagree. NTP keeps clocks <b>close</b>, never exactly equal, and a clock can even jump backwards when it is corrected.');
    if (k === 1) note(a, P + 'c-n', 'blue', 'Write 1 happens first, on A. A\'s fast clock stamps it <b>10:00:00.120</b>.');
    if (k === 2) note(a, P + 'c-n', 'blue', 'Write 2 happens 100 ms later, on B. B\'s slow clock stamps it <b>09:59:59.800</b>, an earlier time.');
    if (k === 3) note(a, P + 'c-n', 'red', '<b>Last write wins</b> keeps the highest stamp: "Aya". The newer change "Aya K." is silently lost.');
    if (k >= 4) {
      shown.push(P + 'c-la', P + 'c-lb', P + 'c-lc', P + 'c-rules');
      var n = k === 4 ? 0 : k === 5 ? 2 : k === 6 ? 5 : 7;
      C_EV.forEach(function (e, i) {
        if (i < n) { shown.push(cEv[i]); a.text(cEv[i], String(C_T[i])); tone(a, cEv[i], e[1] === 'recv' ? 'green' : e[1] === 'send' ? 'blue' : 'gray'); }
      });
      if (n >= 4) shown.push(P + 'c-m1');
      if (n >= 7) shown.push(P + 'c-m2');
      if (k === 8) { tone(a, [cEv[0], cEv[2], cEv[5]], 'amber'); }
    }
    if (k >= 9) shown.push(P + 'c-moral');
    cPaint(a, shown);
  };
  var clockCard = function (id, x, name, time, sub) {
    return I(id, x, 30, '<div class="hd">server ' + name + '</div><div class="' + P + 'big">' + time + '</div><div class="' + P + 'sub">' + sub + '</div>', { w: 240, cls: 'card gray ' + P + 'node hidden' });
  };
  S.push({
    level: 'core', id: 'ds-clocks', title: 'Clocks and Ordering', pillar: 'Basics', file: 'clocks.py',
    tag: 'Machine clocks <b>drift</b>, so timestamps cannot safely order events across servers. <b>Logical clocks</b> order events by cause instead.',
    code: cCode.join('\n'),
    html: svg(wire(P + 'c-m1', 'M ' + (C_X[1] + 13) + ' ' + (C_LANE.A + 13) + ' L ' + (C_X[3] + 13) + ' ' + (C_LANE.B + 11), { cls: 'drawn ' + P + 'blue hidden' }) +
        wire(P + 'c-m2', 'M ' + (C_X[4] + 13) + ' ' + (C_LANE.B + 13) + ' L ' + (C_X[6] + 13) + ' ' + (C_LANE.C + 11), { cls: 'drawn ' + P + 'blue hidden' })) +
      clockCard(P + 'c-ca', 40, 'A', '10:00:00.120', 'runs 120 ms fast') +
      clockCard(P + 'c-cb', 400, 'B', '09:59:59.700', 'runs 300 ms slow') +
      I(P + 'c-w1', 40, 150, '<div class="hd">write 1 · on A · first</div><div class="' + P + 'val">name = "Aya"</div><div class="' + P + 'sub">stamp 10:00:00.120</div>', { w: 240, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'c-w2', 400, 150, '<div class="hd">write 2 · on B · 100 ms later</div><div class="' + P + 'val">name = "Aya K."</div><div class="' + P + 'sub">stamp 09:59:59.800</div>', { w: 260, cls: 'card blue ' + P + 'node hidden' }) +
      I(P + 'c-lww', 680, 150, 'kept:<br>"Aya"', { w: 100, cls: P + 'box red hidden' }) +
      noteBox(P + 'c-n', 40, 270, 620) +
      ['A', 'B', 'C'].map(function (n) {
        return I(P + 'c-l' + n.toLowerCase(), 40, C_LANE[n] + 12, '<span class="' + P + 'lbl" style="position:absolute;left:0;top:-22px">server ' + n + '</span>', { w: 560, h: 2, cls: P + 'lane hidden' });
      }).join('') +
      cEv.map(function (id, i) { return I(id, C_X[i], C_LANE[C_EV[i][0]], '–', { cls: P + 'dot gray hidden' }); }).join('') +
      I(P + 'c-rules', 616, 70, '<div class="hd">Lamport rules</div><div class="' + P + 'sub">local event or send: <b>t + 1</b></div><div class="' + P + 'sub">a message carries t</div><div class="' + P + 'sub">receive: <b>max(t, msg) + 1</b></div><div class="' + P + 'sub">gray local · blue send · green receive</div>', { w: 170, cls: 'card purple ' + P + 'node hidden' }) +
      moral(P + 'c-moral', 'Order events by cause (logical clocks), not by wall-clock time'),
    steps: [
      { line: cAt('A_OFFSET', 'B_OFFSET'), say: 'Two servers each have their own clock. At the same real moment, A reads 10:00:00.120 and B reads 09:59:59.700.', run: function (a) { cD(a, 0); }, wait: 3600 },
      { line: cAt('w1 ='), say: 'A user changes their name to "Aya". The write lands on <b>server A</b>, which stamps it with its own time.', run: function (a) { cD(a, 1); a.flash(P + 'c-w1'); }, wait: 3000 },
      { line: cAt('w2 ='), say: '100 ms later the user fixes it to "Aya K.", and this write lands on <b>server B</b>. B\'s slow clock gives it an <b>earlier</b> stamp.', run: function (a) { cD(a, 2); a.flash(P + 'c-w2'); }, wait: 3600 },
      { line: cAt('winner =', 'print(winner)'), say: 'Merging by <b>last write wins</b> keeps the higher stamp, the older write. The user\'s fix disappears with no error.', run: function (a) { cD(a, 3); a.flash(P + 'c-lww', 'shake'); }, wait: 3600 },
      { line: cAt('class Lamport', 'self.t = 0'), say: 'A <b>Lamport clock</b> counts events instead of reading time. Each server keeps a counter that starts at 0.', run: function (a) { cD(a, 4); }, wait: 3200 },
      { line: cAt('def tick', 'self.t += 1'), say: 'Every local event or send adds 1. A counts 1, then sends a message stamped <b>2</b>. B has its own local event, 1.', run: function (a) { cD(a, 5); }, wait: 3400 },
      { line: cAt('def recv', 'max(self.t, msg_t)'), say: 'On receive, B jumps past the message: max(1, 2) + 1 = <b>3</b>. Then B sends to C with 4, while C has a local event, 1.', run: function (a) { cD(a, 6); a.flash(cEv[3]); }, wait: 3800 },
      { line: cAt('max(self.t, msg_t)'), say: 'C receives the message: max(1, 4) + 1 = <b>5</b>. Whenever one event caused another, its number is <b>smaller</b>.', run: function (a) { cD(a, 7); a.flash(cEv[6]); }, wait: 3600 },
      { line: cAt('return self.t'), say: 'The reverse is not true: the three amber events each show 1, yet none caused another. They are <b>concurrent</b>. Vector clocks can detect that.', run: function (a) { cD(a, 8); }, wait: 3800 },
      { line: cAt('class Lamport'), say: 'Use wall clocks for logs and humans. To decide which change came first, use cause and effect.', run: function (a) { cD(a, 9); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ds-why': {
      facts: [['Scale out', 'Add more machines instead of a bigger one'], ['Partial failure', 'Some parts fail while others keep running'],
        ['N+1', 'Run one more machine than the load needs, so one can fail'], ['Timeout', 'How long to wait before treating a call as "unknown"']],
      pitfalls: ['Assuming failures are independent when all copies share one rack, power feed or zone.', 'Treating a timeout as a failure and acting as if the operation did not happen.', 'Sizing for the average load instead of the peak plus one failed machine.'],
      uses: ['Web shops and ticket sites that must survive traffic peaks.', 'Databases that keep several copies across data centres.', 'Any service called over a network: a timeout and a plan for "unknown" are always needed.'],
      interview: [{ q: 'Why is a distributed system harder than one big server?', a: 'Parts fail independently and the network can lose, delay or reorder messages, so a caller can get an "unknown" result. You must design for partial failure instead of assuming all or nothing.' },
        { q: 'You need 2,000 req/s and one server does 800. How many do you run?', a: 'Three carry the load, but I would run four (N+1) so a single failure still leaves enough capacity.' }]
    },
    'ds-retries': {
      facts: [['Idempotent', 'Doing it twice has the same effect as doing it once'], ['Idempotency key', 'A unique id sent with a request so the server can replay the first result'],
        ['Exponential backoff', 'Double the wait after each failed try, up to a cap'], ['Jitter', 'A random part of the wait, so clients do not retry together']],
      pitfalls: ['Generating a new idempotency key on each retry, which makes the key useless.', 'Retrying forever, or with no delay, so a slow service gets even more load.', 'Keeping seen keys for too short a time compared with how long clients may retry.'],
      uses: ['Payment APIs accept an idempotency key on create requests.', 'Message consumers store processed message ids to skip duplicates.', 'Cloud SDKs retry throttled calls with backoff and jitter by default.'],
      interview: [{ q: 'A payment call timed out. Is it safe to retry?', a: 'Only if the call is idempotent. Send the same idempotency key so the server can replay the first result instead of charging again.' },
        { q: 'Why add jitter to backoff?', a: 'Without it, many clients that failed together also retry together, creating waves of load. Random waits spread the retries out.' }]
    },
    'ds-clocks': {
      facts: [['Clock skew', 'The difference between two machines\' clocks at the same moment'], ['NTP', 'Network Time Protocol: keeps clocks close to a reference, not identical'],
        ['Happened-before', 'a → b if a could have caused b (same process order, or a message)'], ['Lamport clock', 'A counter: +1 per event, max(local, message) + 1 on receive'],
        ['Vector clock', 'One counter per node; can tell "before", "after" and "concurrent" apart']],
      pitfalls: ['Using last-write-wins on wall-clock stamps for data people edit, which silently drops updates.', 'Measuring durations with the wall clock, which can jump; use a monotonic clock.', 'Reading Lamport numbers as "a < b means a caused b": equal or smaller numbers can be concurrent.'],
      uses: ['Ordering events in logs and traces across services.', 'Version vectors in replicated stores to find conflicting writes.', 'Some databases use bounded clock uncertainty or hybrid logical clocks to order transactions.'],
      interview: [{ q: 'Why not order writes by timestamp?', a: 'Clocks on different machines drift and get corrected, so a later write can carry an earlier stamp. Last-write-wins would then drop the newer value.' },
        { q: 'What does a Lamport clock guarantee?', a: 'If a happened before b, then L(a) < L(b). It does not tell you that two events are concurrent; vector clocks do.' }]
    }
  });
})();
