/* Cloud Computing track — intermediate lessons: scaling policies, managed databases, queues & pub/sub, cost basics.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number on stage is computed from the fixed data next to each lesson (with a check that throws if it
 * drifts), and every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback.
 * CSS: intermediate.css. Every class and element id is prefixed dcl-m-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'dcl-m-';
  var TONES = 'gray blue green red amber purple';
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  /* short ids → prefixed element ids */
  var q = function (s) { return Array.isArray(s) ? s : String(s).trim().split(/\s+/).map(function (k) { return P + k; }); };
  var t1 = function (x) { return Array.isArray(x) ? x : P + x; };
  var hid = function (id) { return ' id="' + P + id + '"'; };
  var it = function (id, x, y, html, o) { return I(P + id, x, y, html, o); };
  var wr = function (id, d, o) { return wire(P + id, d, o); };
  var sid = function (pre, n, from) { return range(n).map(function (k) { return pre + (k + (from || 0)); }).join(' '); };
  var moral = function (id, text) { return it(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return it(id, x, y, '<b' + hid(id + '-b') + '>' + title + '</b><small' + hid(id + '-s') + '>' + sub + '</small>',
      { w: w, h: h, cls: 'dcl-m-box ' + (cls || 'gray') });
  };
  var kv = function (id, k, v, cls) {
    return '<div class="dcl-m-kv ' + (cls || '') + '"' + hid(id) + '><i>' + k + '</i><b' + hid(id + '-v') + '>' + v + '</b></div>';
  };
  /* the player API, but every id is prefixed */
  var wrap = function (a) {
    var w = {
      show: function (s) { a.show(q(s)); }, hide: function (s) { a.hide(q(s)); },
      add: function (s, c) { a.add(q(s), c); }, rm: function (s, c) { a.rm(q(s), c); },
      css: function (s, p, v) { a.css(q(s), p, v); }, text: function (s, h) { a.text(q(s), h); },
      set: function (s, h) { a.set(q(s), h); }, draw: function (s) { a.draw(q(s)); },
      undraw: function (s) { a.rm(q(s), 'drawn'); },
      flash: function (s, c) { a.flash(q(s), c); },
      spawn: function (id, from) { a.spawn(P + id, t1(from)); },
      send: function (from, to, label, cls) { a.send(t1(from), t1(to), label, cls); },
      later: function (ms, fn) { a.later(ms, fn); },
      tone: function (s, c) { a.rm(q(s), TONES); if (c) a.add(q(s), c); }
    };
    return w;
  };
  var step = function (line, say, fn, wait) {
    var s = { say: say, run: function (a) { fn(wrap(a)); }, wait: wait || 2800 };
    if (line !== null) s.line = line;
    return s;
  };
  var status = function (a, list, t, sub, title) {
    list.split(' ').forEach(function (id) {
      a.tone(id, t);
      if (sub !== undefined && sub !== null) a.set(id + '-s', sub);
      if (title) a.set(id + '-b', title);
    });
  };
  var usd = function (v) { return '$' + Math.round(v).toLocaleString('en-US'); };

  var S = [];

  /* ======================= M1. Scaling policies: datapoints, warm-up, cooldown ======================= */
  var AS = { cap: 100, hi: 70, lo: 30, need: 2, add: 2, warm: 3, cool: 4, start: 4, inNeed: 5 };
  var AS_LOAD = [240, 250, 340, 360, 370, 380, 380, 370, 360, 200, 150, 140];   /* req/s each minute */
  /* one datapoint a minute: CPU = load / (serving x capacity); new instances serve only after warm-up */
  var asSim = function (cool) {
    var launches = [], streak = 0, low = 0, until = -1;
    return AS_LOAD.map(function (load, t) {
      var serving = AS.start, pending = 0;
      launches.forEach(function (r) { if (r <= t) serving += AS.add; else pending += AS.add; });
      var cpu = Math.round(load / (serving * AS.cap) * 100);
      streak = cpu > AS.hi ? streak + 1 : 0;
      low = cpu < AS.lo ? low + 1 : 0;
      var fire = streak >= AS.need, act = fire && t >= until;
      if (act) { launches.push(t + AS.warm); streak = 0; until = t + (cool ? AS.cool : 0); pending += AS.add; }
      return { cpu: cpu, serving: serving, pending: pending, act: act, blocked: fire && !act, low: low };
    });
  };
  var AS_OK = asSim(true), AS_NO = asSim(false);
  var AS_END = AS_OK[AS_OK.length - 1], NO_END = AS_NO[AS_NO.length - 1];
  var NO_ACTS = range(AS_NO.length).filter(function (t) { return AS_NO[t].act; });
  if (AS_OK.map(function (r) { return r.cpu; }).join() !== '60,63,85,90,93,95,63,62,60,33,25,23' || !AS_OK[3].act || !AS_OK[5].blocked ||
    AS_END.serving !== 6 || NO_END.serving !== 8 || AS_NO[8].cpu !== 45 || NO_ACTS.join() !== '3,5' || AS_END.low !== 2) throw new Error('autoscaling: data');

  var asX = function (k) { return 36 + k * 39; };
  var AS_TOP = 92, AS_H = 150;                                   /* bar area: 100% = 150 px */
  var asY = function (p) { return AS_TOP + AS_H - p * AS_H / 100; };
  var asTone = function (c) { return c > AS.hi ? 'red' : c < AS.lo ? 'blue' : 'green'; };
  var asCols = function (a, n) {
    range(n).forEach(function (k) {
      var c = AS_OK[k].cpu;
      a.show('as-c' + k + ' as-v' + k + ' as-t' + k);
      a.css('as-c' + k + 'b', 'height', c + '%');
      a.tone('as-c' + k + ' as-v' + k, asTone(c));
      a.text('as-v' + k, String(c));
    });
  };
  var asRow = function (a, k) { a.rm(sid('as-p', 4), 'dcl-m-on'); if (k !== null) a.add('as-p' + k, 'dcl-m-on'); };
  var asDec = function (a, text, t) { a.show('as-dec'); a.set('as-dt', text); a.tone('as-dec', t); };
  var asChip = function (k, sub, cls) {
    return it('as-i' + k, 20 + k * 64, 316, '<b>i' + (k + 1) + '</b><small' + hid('as-i' + k + '-s') + '>' + sub + '</small>', { w: 60, h: 44, cls: 'dcl-m-chip ' + cls });
  };
  var AS_ROWS = [
    ['scale out', '&gt;' + AS.hi + '% ×' + AS.need + ' → +' + AS.add],
    ['warm-up', (AS.warm * 60) + ' s'],
    ['cooldown', (AS.cool * 60) + ' s'],
    ['scale in', '&lt;' + AS.lo + '% ×' + AS.inNeed + ' → −1']
  ];

  S.push({
    level: 'mid', id: 'autoscaling', title: 'Scaling Policies: Warm-up & Cooldown', pillar: 'Compute', file: 'scaling.yml', lang: 'yaml',
    tag: 'Auto scaling acts on <b>minutes</b> of data: it waits for enough datapoints, gives new instances time to <b>warm up</b>, and pauses in a <b>cooldown</b>.',
    code: [
      '# scaling policy for group "web" (generic)',
      'group: web',
      'capacity: {min: 2, max: 10, start: 4}',
      'metric:',
      '  name: avg_cpu_percent  # serving only',
      '  period_s: 60       # 1 datapoint a minute',
      'scale_out:',
      '  when: avg_cpu_percent > 70',
      '  datapoints: 2      # 2 minutes in a row',
      '  add_instances: 2',
      '  cooldown_s: 240    # then wait 4 minutes',
      'instance_warmup_s: 180  # not counted yet',
      'scale_in:',
      '  when: avg_cpu_percent < 30',
      '  datapoints: 5      # slower on purpose',
      '  remove_instances: 1',
      'scheduled:',
      '  - cron: "50 8 * * MON-FRI" # before 9:00',
      '    min: 6',
      '  - cron: "0 19 * * MON-FRI" # evening',
      '    min: 2'
    ].join('\n'),
    html:
      it('as-ch', 20, 44, '<span class="region-l">avg CPU · one datapoint a minute</span>', { w: 516, h: 240, cls: 'region' }) +
      it('as-hi', 30, asY(AS.hi), '', { w: 470, cls: 'dcl-m-thr red hidden' }) +
      it('as-hil', 502, asY(AS.hi) - 8, AS.hi + '%', { w: 32, cls: 'dcl-m-thl red hidden' }) +
      it('as-lo', 30, asY(AS.lo), '', { w: 470, cls: 'dcl-m-thr blue hidden' }) +
      it('as-lol', 502, asY(AS.lo) - 8, AS.lo + '%', { w: 32, cls: 'dcl-m-thl blue hidden' }) +
      range(AS_LOAD.length).map(function (k) {
        return it('as-c' + k, asX(k), AS_TOP, '<i' + hid('as-c' + k + 'b') + '></i>', { w: 32, h: AS_H, cls: 'dcl-m-col gray hidden' }) +
          it('as-v' + k, asX(k) - 4, 247, '–', { w: 40, cls: 'dcl-m-v hidden' }) +
          it('as-t' + k, asX(k) - 4, 263, 't' + k, { w: 40, cls: 'dcl-m-tk hidden' });
      }).join('') +
      it('as-dec', 292, 54, '<b' + hid('as-dt') + '>–</b>', { w: 236, cls: 'dcl-m-pill gray hidden' }) +
      it('as-pl', 20, 294, '<b>instances</b> · serving / booting', { cls: 'label' }) +
      range(AS.start).map(function (k) { return asChip(k, 'serving', 'green'); }).join('') +
      asChip(4, 'booting', 'amber hidden') + asChip(5, 'booting', 'amber hidden') +
      asChip(6, 'extra', 'red dcl-m-ghost hidden') + asChip(7, 'extra', 'red dcl-m-ghost hidden') +
      it('as-pol', 556, 44, '<div class="hd">policy · web</div>' + AS_ROWS.map(function (r, k) {
        return '<div class="dcl-m-pr"' + hid('as-p' + k) + '><span>' + r[0] + '</span><b>' + r[1] + '</b></div>';
      }).join(''), { w: 228, cls: 'card gray' }) +
      it('as-no', 556, 214, '<div class="hd">without a cooldown</div>' +
        kv('as-no0', 'scale-outs', 't' + NO_ACTS.join(' + t')) +
        kv('as-no1', 'instances at t8', String(AS_NO[8].serving)) +
        kv('as-no2', 'CPU at t8', AS_NO[8].cpu + '%'), { w: 228, cls: 'card red hidden' }) +
      it('as-sc', 556, 214, '<div class="hd">scheduled scaling</div>' +
        kv('as-sc0', 'Mon–Fri 08:50', 'min 6') +
        kv('as-sc1', 'Mon–Fri 19:00', 'min 2') +
        '<div class="dcl-m-txt">warm before the 9:00 rush</div>', { w: 228, cls: 'card purple hidden' }) +
      moral('as-moral', 'Tune datapoints, warm-up and cooldown — not just the threshold'),
    steps: [
      step([1, 2, 3, 4, 5], 'The group starts with <b>4 instances</b>. Every minute it records one datapoint: the <b>average CPU</b> of the serving instances.', function (a) {
        a.show('as-hi as-hil as-lo as-lol');
        asCols(a, 2); asRow(a, null);
        asDec(a, 't1 · ' + AS_OK[1].cpu + '% · no action', 'gray');
      }, 2700),
      step([6, 7, 8], 'Load climbs: t2 is <b>' + AS_OK[2].cpu + '%</b>, above 70%. One high minute is not enough — the rule wants <b>2 in a row</b>, so a short spike is ignored.', function (a) {
        asCols(a, 3); asRow(a, 0);
        asDec(a, 't2 · ' + AS_OK[2].cpu + '% · 1 of 2 high', 'amber');
      }, 3000),
      step([8, 9], 't3 is <b>' + AS_OK[3].cpu + '%</b>: the second high datapoint. The policy adds <b>2 instances</b>, from 4 to 6.', function (a) {
        asCols(a, 4); asRow(a, 0);
        asDec(a, 't3 · 2 of 2 high → +2', 'red');
        a.spawn('as-i4', 'as-dec'); a.spawn('as-i5', 'as-dec');
        status(a, 'as-i4', 'amber', 'booting'); status(a, 'as-i5', 'amber', 'booting');
      }, 2900),
      step(11, 'New instances need <b>3 minutes</b> to boot and warm up. They get no traffic yet, so CPU stays high: ' + AS_OK[4].cpu + '%, then ' + AS_OK[5].cpu + '%.', function (a) {
        asCols(a, 6); asRow(a, 1);
        asDec(a, 't5 · 2 more high minutes', 'amber');
        a.flash('as-i4 as-i5', 'pulse');
      }, 3000),
      step(10, 'Without a cooldown the alarm fires <b>again</b> at t5. Those 2 extra instances arrive after the problem is solved: <b>8 instances</b>, CPU ' + AS_NO[8].cpu + '%.', function (a) {
        asRow(a, 2);
        a.hide('as-sc'); a.show('as-no');
        a.spawn('as-i6', 'as-no'); a.spawn('as-i7', 'as-no');
      }, 3300),
      step(10, 'With the <b>cooldown</b> (4 min after t3) the second action is blocked. At t6 the new instances serve and CPU falls to <b>' + AS_OK[6].cpu + '%</b>.', function (a) {
        a.hide('as-no as-i6 as-i7');
        asCols(a, 9); asRow(a, 2);
        asDec(a, 't5 blocked · t8 ' + AS_OK[8].cpu + '% with 6', 'green');
        status(a, 'as-i4', 'green', 'serving'); status(a, 'as-i5', 'green', 'serving');
      }, 3300),
      step([12, 13, 14, 15], 'Load drops: ' + AS_OK[9].cpu + '%, ' + AS_OK[10].cpu + '%, ' + AS_OK[11].cpu + '%. Scale-in needs <b>5 low minutes</b>, so after 2 it waits. Scale out fast, scale in slowly.', function (a) {
        asCols(a, AS_LOAD.length); asRow(a, 3);
        asDec(a, 't11 · 2 of 5 low · wait', 'blue');
      }, 3300),
      step([16, 17, 18, 19, 20], 'For a peak you can <b>predict</b>, schedule it: min 6 at 08:50 means the instances are warm before the 9:00 rush.', function (a) {
        asRow(a, null);
        a.hide('as-no'); a.show('as-sc'); a.add('as-sc', 'glow');
      }, 3200),
      step(null, 'Scaling reacts to minutes of data — so tune <b>datapoints</b>, <b>warm-up</b> and <b>cooldown</b>.', function (a) {
        a.rm('as-sc', 'glow'); a.show('as-moral');
      }, 3400)
    ]
  });

  /* ======================= M2. Managed databases: standby, replicas, backups ======================= */
  var DB = { local: 2, sync: 1, lag: 0.8, readAt: 0.3, detect: 20, promote: 10, ttl: 30, snapH: 3, logMin: 5, keep: 7 };
  var DB_COMMIT = DB.local + DB.sync;
  var DB_FAIL = DB.detect + DB.promote + DB.ttl;
  var DB_TO = 10 * 3600 + 41 * 60 + 59;                        /* restore target 10:41:59, in seconds */
  var DB_SEGS = Math.ceil((DB_TO - DB.snapH * 3600) / (DB.logMin * 60));
  if (DB_COMMIT !== 3 || DB_FAIL !== 60 || DB_SEGS !== 93 || !(DB.readAt < DB.lag)) throw new Error('managed-databases: data');
  var dbX = function (h) { return Math.round(40 + (h - 2) * 72); };   /* 02:00 → x 40, 12:00 → x 760 */
  var DB_BAD = 10 + 42 / 60;

  S.push({
    level: 'mid', id: 'managed-databases', title: 'Managed Databases: Replicas & Backups', pillar: 'Databases', file: 'database.yml', lang: 'yaml',
    tag: 'A <b>standby</b> survives a zone failure, <b>read replicas</b> spread reads, and only <b>backups</b> undo a mistake.',
    code: [
      '# managed database (generic settings)',
      'database: orders-db',
      'engine: postgres-16',
      'size: 4 vCPU / 16 GB',
      'multi_zone:',
      '  standby_zone: zone-b  # sync copy',
      '  failover: automatic   # promote, move DNS',
      'endpoints:',
      '  writer: db-w.internal  # the primary',
      '  reader: db-r.internal  # read replicas',
      'read_replicas:',
      '  - zone: zone-c         # async copy',
      'backups:',
      '  snapshot_window: "03:00-03:30"',
      '  log_upload_min: 5      # transaction logs',
      '  retention_days: 7',
      'maintenance_window: "sun 04:00-04:30"',
      '# point-in-time restore = NEW instance',
      'restore:',
      '  source: orders-db',
      '  to_time: "10:41:59"  # before the DELETE',
      '  new_name: orders-db-restored'
    ].join('\n'),
    html: svg(
      wr('db-aw', 'M 144 154 C 156 154, 154 104, 166 104', { cls: 'dcl-m-w' }) +
      wr('db-wp', 'M 348 104 L 380 104', { cls: 'dcl-m-w' }) +
      wr('db-ps', 'M 554 103 L 598 103', { cls: 'dcl-m-w' }) +
      wr('db-pr', 'M 468 134 L 468 190', { cls: 'dcl-m-w dashed' }) +
      wr('db-ar', 'M 144 176 C 156 176, 154 223, 166 223', { cls: 'dcl-m-w' }) +
      wr('db-rr', 'M 348 223 L 380 223', { cls: 'dcl-m-w' }) +
      wr('db-ws', 'M 348 96 C 380 -20, 640 -20, 686 70', { cls: 'dcl-m-w dcl-m-wnew' })) +
      box('db-app', 20, 132, 124, 64, 'app', 'orders API', 'gray') +
      it('db-ew', 168, 88, '<span><b>writer</b> · <span' + hid('db-ewv') + '>db-w.internal</span></span>', { w: 180, h: 32, cls: 'dcl-m-ep blue hidden' }) +
      it('db-er', 168, 207, '<span><b>reader</b> · db-r.internal</span>', { w: 180, h: 32, cls: 'dcl-m-ep purple hidden' }) +
      it('db-za', 366, 44, '<span class="region-l">zone-a</span>', { w: 204, h: 108, cls: 'region' }) +
      it('db-zb', 586, 44, '<span class="region-l">zone-b</span>', { w: 200, h: 108, cls: 'region hidden' }) +
      it('db-zc', 366, 164, '<span class="region-l">zone-c</span>', { w: 204, h: 108, cls: 'region hidden' }) +
      box('db-pri', 382, 72, 172, 62, 'primary', 'read + write', 'blue') +
      box('db-sb', 600, 72, 172, 62, 'standby', 'sync copy · no reads', 'gray hidden') +
      box('db-rp', 382, 192, 172, 62, 'read replica', 'async · lag ' + DB.lag + ' s', 'purple hidden') +
      it('db-cm', 586, 164, '<div class="hd">commit · ' + DB_COMMIT + ' ms</div>' +
        kv('db-cm0', 'write on primary', DB.local + ' ms') + kv('db-cm1', 'standby ack', DB.sync + ' ms') +
        kv('db-cm2', 'read replica', 'later · async', 'dcl-m-dimr'), { w: 200, cls: 'card blue hidden' }) +
      it('db-fo', 586, 164, '<div class="hd">failover ≈ ' + DB_FAIL + ' s</div>' +
        kv('db-fo0', 'detect', DB.detect + ' s') + kv('db-fo1', 'promote', DB.promote + ' s', 'dcl-m-dimr') +
        kv('db-fo2', 'DNS TTL', DB.ttl + ' s', 'dcl-m-dimr'), { w: 200, cls: 'card red hidden' }) +
      it('db-rs', 586, 164, '<div class="hd">point-in-time restore</div>' +
        kv('db-rs0', 'from', 'snapshot 03:00') + kv('db-rs1', 'replay', DB_SEGS + ' log segments') +
        kv('db-rs2', 'into', 'a new instance'), { w: 200, cls: 'card green hidden' }) +
      it('db-bk', 20, 302, '<span class="region-l">backups · kept ' + DB.keep + ' days</span>', { w: 766, h: 86, cls: 'region hidden' }) +
      it('db-tl', 40, 362, '', { w: 720, h: 6, cls: 'dcl-m-tl hidden' }) +
      it('db-lg', dbX(DB.snapH), 359, '', { w: dbX(DB_BAD) - dbX(DB.snapH), h: 12, cls: 'dcl-m-logs hidden' }) +
      it('db-m0', dbX(DB.snapH) - 2, 354, '', { w: 4, h: 22, cls: 'dcl-m-mk amber hidden' }) +
      it('db-m1', dbX(DB_BAD) - 2, 354, '', { w: 4, h: 22, cls: 'dcl-m-mk red hidden' }) +
      it('db-snap', dbX(DB.snapH) - 50, 326, '◆ snapshot 03:00', { w: 150, cls: 'chip amber dcl-m-c hidden' }) +
      it('db-bad', dbX(DB_BAD) - 70, 326, '✗ DELETE at 10:42', { w: 150, cls: 'chip red dcl-m-c hidden' }) +
      it('db-rst', dbX(DB_BAD) - 262, 326, '↺ restore to 10:41:59', { w: 180, cls: 'chip green dcl-m-c hidden' }) +
      moral('db-moral', 'Standby for failover, replicas for reads, backups for mistakes'),
    steps: [
      step([0, 1, 2, 3, 7, 8], 'A <b>managed database</b>: you pick the engine and size; the provider runs patching, backups and failover. The app connects to the <b>writer</b> endpoint.', function (a) {
        a.show('db-ew'); a.draw('db-aw db-wp');
        a.send('db-app', 'db-ew', 'SQL', '');
        a.later(700, function () { a.send('db-ew', 'db-pri', 'SQL', ''); });
      }, 2800),
      step([4, 5], 'Multi-zone: every commit is copied <b>synchronously</b> to a standby in zone-b. The commit returns only when the standby has it: ' + DB.local + ' + ' + DB.sync + ' = <b>' + DB_COMMIT + ' ms</b>.', function (a) {
        a.show('db-zb db-sb db-cm'); a.draw('db-ps');
        status(a, 'db-sb', 'green', 'in sync');
        a.send('db-app', 'db-pri', 'INSERT 1041', '');
        a.later(750, function () { a.send('db-pri', 'db-sb', '1041', ''); });
        a.later(1450, function () { a.send('db-sb', 'db-pri', 'ack', 'ok'); });
        a.later(2100, function () { a.send('db-pri', 'db-app', 'COMMIT', 'ok'); });
      }, 3300),
      step([9, 10, 11], 'A <b>read replica</b> gets changes <b>asynchronously</b>, about ' + DB.lag + ' s behind. Reports and searches use it through the <b>reader</b> endpoint.', function (a) {
        a.show('db-zc db-rp db-er'); a.draw('db-pr db-ar db-rr');
        a.rm('db-cm2', 'dcl-m-dimr');
        a.send('db-pri', 'db-rp', 'changes', '');
        a.later(800, function () { a.send('db-app', 'db-er', 'report', ''); });
        a.later(1450, function () { a.send('db-er', 'db-rp', 'SELECT', ''); });
      }, 3000),
      step([8, 9], 'A trap: order 1041 is committed, but a read from the replica ' + DB.readAt + ' s later finds <b>nothing</b>. Read your own fresh writes from the <b>writer</b>.', function (a) {
        status(a, 'db-rp', 'amber', '1041 not there yet');
        a.send('db-er', 'db-rp', 'GET 1041', '');
        a.later(750, function () { a.send('db-rp', 'db-app', '0 rows', 'bad'); });
        a.later(1500, function () { a.flash('db-rp', 'shake'); });
      }, 3200),
      step(6, 'Zone-a fails. Health checks notice in about <b>' + DB.detect + ' s</b>; until then, writes fail.', function (a) {
        status(a, 'db-rp', 'purple', 'async · lag ' + DB.lag + ' s');
        a.add('db-za', 'dcl-m-down'); status(a, 'db-pri', 'red', 'zone-a down ✗');
        a.undraw('db-wp db-ps db-pr');
        a.hide('db-cm'); a.show('db-fo');
        a.send('db-app', 'db-ew', 'SQL', 'bad');
        a.flash('db-pri', 'shake');
      }, 2900),
      step([6, 8], 'The standby is <b>promoted</b> (' + DB.promote + ' s) and the writer name moves to it (TTL ' + DB.ttl + ' s): about <b>' + DB_FAIL + ' s</b> of errors, and no committed data lost.', function (a) {
        a.rm('db-fo1 db-fo2', 'dcl-m-dimr');
        status(a, 'db-sb', 'blue', 'read + write', 'new primary');
        a.text('db-ewv', 'zone-b');
        a.draw('db-ws'); a.add('db-fo', 'glow');
        status(a, 'db-rp', 'purple', 'follows new primary');
        a.later(900, function () { a.send('db-app', 'db-ew', 'retry', ''); });
        a.later(1600, function () { a.send('db-ew', 'db-sb', 'SQL', 'ok'); });
      }, 3400),
      step(17, 'A bad <code>DELETE</code> at 10:42 empties the orders table. Replication copies the mistake to <b>every</b> copy in milliseconds — replicas are not backups.', function (a) {
        a.rm('db-fo', 'glow');
        a.show('db-bk db-tl db-m1 db-bad');
        status(a, 'db-sb', 'red', 'orders: 0 rows');
        status(a, 'db-rp', 'red', 'orders: 0 rows');
        a.send('db-sb', 'db-rp', 'DELETE', 'bad');
        a.flash('db-sb db-rp', 'shake');
      }, 3200),
      step([12, 13, 14, 15, 18, 19, 20, 21], 'Backups save you: start from the 03:00 <b>snapshot</b>, replay ' + DB_SEGS + ' log segments up to <b>10:41:59</b> — into a <b>new</b> instance.', function (a) {
        a.show('db-snap db-m0 db-lg db-rst');
        a.hide('db-fo'); a.show('db-rs'); a.add('db-rs', 'glow');
      }, 3400),
      step(null, 'A <b>standby</b> for failover, <b>replicas</b> for reads, <b>backups</b> for mistakes.', function (a) {
        a.rm('db-rs', 'glow'); a.show('db-moral');
      }, 3400)
    ]
  });

  /* ======================= M3. Queues & pub/sub ======================= */
  var QU = { burst: 600, batch: 10, rate: 5, w1: 2, w2: 6, vis: 30, tries: 3, outage: 40 };
  var drain = function (n, w) { return n / (w * QU.rate); };
  /* counters after each queue step: [visible, in flight, done] */
  var QS = [
    [QU.burst, 0, 0],
    [QU.burst - QU.w1 * QU.batch, QU.w1 * QU.batch, 0],
    [QU.burst - QU.w1 * QU.batch, 0, QU.w1 * QU.batch]
  ];
  /* both workers take 10 more; worker 1 finishes, worker 2 crashes and its 10 come back */
  QS.push([QS[2][0] - QU.batch, 0, QS[2][2] + QU.batch]);
  QS.push([QS[3][0] - 1, 0, QS[3][2]]);                       /* poison message m7 → dead-letter queue */
  if (drain(QU.burst, QU.w1) !== 60 || drain(QU.burst, QU.w2) !== 20 || QS[3].join() !== '570,0,30' || QS[4][0] !== 569) throw new Error('queues-pubsub: data');
  var quK = function (a, k) {
    a.set('qu-k0', String(QS[k][0])); a.set('qu-k1', String(QS[k][1])); a.set('qu-k2', String(QS[k][2]));
  };
  var quT = function (a, tiles, t) { a.show(tiles); a.tone(tiles, t); };
  var QW = function (k) { return [452 + (k % 2) * 96, 54 + Math.floor(k / 2) * 52]; };
  var SUBS = ['email-q', 'billing-q', 'analytics-q'], SUBX = [420, 540, 660];

  S.push({
    level: 'mid', id: 'queues-pubsub', title: 'Queues & Pub/Sub', pillar: 'Messaging', file: 'worker.py', lang: 'python',
    tag: 'A <b>queue</b> holds work until a worker is free and gives it back if the worker dies; a <b>topic</b> copies one event to every subscriber.',
    code: [
      '# producer: put the job on the queue',
      'queue.send({"order": 1041})',
      'VISIBILITY_S = 30  # hidden while worked on',
      'MAX_TRIES = 3      # then: dead-letter',
      '',
      'def work(queue, dlq, handle):',
      '    while True:',
      '        batch = queue.receive(max_n=10,',
      '            visibility_s=VISIBILITY_S,',
      '            wait_s=20)  # long poll',
      '        for m in batch:',
      '            if m.receive_count > MAX_TRIES:',
      '                dlq.send(m.body)  # park',
      '                queue.delete(m.receipt)',
      '                continue',
      '            handle(m.body)  # idempotent!',
      '            queue.delete(m.receipt)  # ack',
      '            # crash before delete: retry',
      '',
      '# pub/sub: each subscription gets a copy',
      'topic.publish("order-placed", order)',
      '# subs: email-q, billing-q, analytics-q',
      '# drain = backlog / (workers x rate)',
      '# 600/(2x5) = 60 s · 600/(6x5) = 20 s'
    ].join('\n'),
    html: svg(
      wr('qu-wp', 'M 140 120 L 158 120', { cls: 'dcl-m-w' }) +
      wr('qu-w0', 'M 156 334 L 208 334', { cls: 'dcl-m-w' }) +
      wr('qu-w1', 'M 360 334 L 418 334', { cls: 'dcl-m-w' }) +
      wr('qu-w2', 'M 360 320 C 400 292, 560 292, 594 304', { cls: 'dcl-m-w' }) +
      wr('qu-w3', 'M 360 348 C 400 382, 700 382, 714 364', { cls: 'dcl-m-w' })) +
      box('qu-pr', 20, 92, 120, 56, 'orders API', 'producer', 'gray') +
      it('qu-q', 160, 50, '<span class="region-l">queue · jobs</span>', { w: 272, h: 152, cls: 'region' }) +
      range(10).map(function (k) { return it('qu-t' + k, 174 + k * 25, 80, '', { w: 20, h: 34, cls: 'dcl-m-tile blue hidden' }); }).join('') +
      it('qu-k', 172, 128, '<div class="dcl-m-kpis">' +
        '<div class="dcl-m-kpi blue"><i>visible</i><b' + hid('qu-k0') + '>0</b></div>' +
        '<div class="dcl-m-kpi amber"><i>in flight</i><b' + hid('qu-k1') + '>0</b></div>' +
        '<div class="dcl-m-kpi green"><i>done</i><b' + hid('qu-k2') + '>0</b></div></div>', { w: 248 }) +
      range(QU.w2).map(function (k) {
        var p = QW(k);
        return box('qu-w' + k + 'x', p[0], p[1], 88, 44, 'worker ' + (k + 1), 'idle', 'gray' + (k < QU.w1 ? '' : ' hidden'));
      }).join('') +
      box('qu-dl', 646, 54, 140, 56, 'dead-letter', '0 messages', 'gray') +
      it('qu-m', 646, 122, '<div class="hd">message m7</div>' + kv('qu-m0', 'tries', '0 / ' + QU.tries) +
        '<div class="dcl-m-txt"' + hid('qu-ms') + '>visible</div>', { w: 140, cls: 'card amber hidden' }) +
      it('qu-dr', 160, 214, '<b' + hid('qu-drv') + '>–</b>', { w: 272, cls: 'dcl-m-pill gray hidden' }) +
      it('qu-ps', 20, 276, '<span class="region-l">pub/sub · fan-out</span>', { w: 766, h: 110, cls: 'region hidden' }) +
      box('qu-pb', 36, 306, 120, 56, 'checkout', 'publisher', 'gray hidden') +
      box('qu-tp', 210, 306, 150, 56, 'topic', 'order-placed', 'purple hidden') +
      range(3).map(function (k) { return box('qu-s' + k, SUBX[k], 306, 108, 56, SUBS[k], '0 waiting', 'blue hidden'); }).join('') +
      moral('qu-moral', 'Queues absorb bursts and failures; topics fan one event out'),
    steps: [
      step([0, 1], 'The API puts a <b>burst of ' + QU.burst + '</b> invoice jobs on a queue and returns at once. The queue holds them until a worker is free.', function (a) {
        a.draw('qu-wp');
        quT(a, sid('qu-t', 10), 'blue'); quK(a, 0);
        range(4).forEach(function (i) { a.later(i * 250, function () { a.send('qu-pr', 'qu-q', 'job', ''); }); });
      }, 2800),
      step([5, 6, 7, 8, 9], 'Each worker <b>receives</b> up to 10 messages. They are not deleted, only <b>hidden</b> for ' + QU.vis + ' s, so no other worker takes them.', function (a) {
        quT(a, sid('qu-t', 4), 'amber'); quK(a, 1);
        status(a, 'qu-w0x', 'amber', '10 hidden'); status(a, 'qu-w1x', 'amber', '10 hidden');
        a.send('qu-q', 'qu-w0x', '×10', ''); a.send('qu-q', 'qu-w1x', '×10', '');
      }, 2900),
      step([15, 16], 'After handling a message the worker <b>deletes</b> it — that is the acknowledgement. ' + QS[2][2] + ' done, ' + QS[2][0] + ' waiting.', function (a) {
        a.hide(sid('qu-t', 4)); quK(a, 2);
        status(a, 'qu-w0x', 'green', 'deleted 10'); status(a, 'qu-w1x', 'green', 'deleted 10');
        a.send('qu-w0x', 'qu-q', 'delete', 'ok'); a.send('qu-w1x', 'qu-q', 'delete', 'ok');
      }, 2900),
      step([17, 2], 'Worker 2 <b>crashes</b> before deleting its 10 messages. After ' + QU.vis + ' s they become <b>visible</b> again, so nothing is lost — but a message can arrive <b>twice</b>.', function (a) {
        status(a, 'qu-w0x', 'green', 'deleted 10');
        status(a, 'qu-w1x', 'red', 'crashed ✗');
        a.flash('qu-w1x', 'shake');
        quT(a, sid('qu-t', 2, 4), 'blue');
        a.later(900, function () { a.send('qu-w1x', 'qu-q', '×10 back', 'bad'); });
        a.later(1300, function () { quK(a, 3); a.flash('qu-t4 qu-t5', 'pulse'); });
      }, 3300),
      step([10, 11, 12, 13, 14, 3], 'Message m7 has bad data and fails <b>every</b> time. After ' + QU.tries + ' tries it moves to the <b>dead-letter queue</b> instead of blocking work forever.', function (a) {
        status(a, 'qu-w1x', 'gray', 'restarted');
        a.show('qu-m'); a.tone('qu-t6', 'red');
        range(QU.tries).forEach(function (i) {
          a.later(i * 500, function () { a.set('qu-m0-v', (i + 1) + ' / ' + QU.tries); });
        });
        a.later(QU.tries * 500, function () {
          a.hide('qu-t6'); quK(a, 4);
          a.text('qu-ms', 'moved to dead-letter'); a.tone('qu-m', 'red');
          status(a, 'qu-dl', 'red', '1 message');
          a.send('qu-q', 'qu-dl', 'm7', 'bad');
        });
      }, 3300),
      step([22, 23], 'How long to clear ' + QU.burst + ' jobs? ' + QU.burst + ' ÷ (2 workers × ' + QU.rate + '/s) = <b>' + drain(QU.burst, QU.w1) + ' s</b>. Scale workers on <b>queue depth</b>: 6 workers take <b>' + drain(QU.burst, QU.w2) + ' s</b>.', function (a) {
        a.show('qu-dr'); a.tone('qu-dr', 'amber');
        a.set('qu-drv', QU.burst + ' ÷ (2 × ' + QU.rate + '/s) = ' + drain(QU.burst, QU.w1) + ' s');
        a.later(1200, function () {
          range(QU.w2 - QU.w1).forEach(function (j) { var k = QU.w1 + j; a.spawn('qu-w' + k + 'x', 'qu-dr'); status(a, 'qu-w' + k + 'x', 'blue', 'working'); });
          status(a, 'qu-w0x qu-w1x', 'blue', 'working');
          a.tone('qu-dr', 'green');
          a.set('qu-drv', QU.burst + ' ÷ (6 × ' + QU.rate + '/s) = ' + drain(QU.burst, QU.w2) + ' s');
        });
      }, 3400),
      step([19, 20, 21], '<b>Pub/sub</b>: checkout publishes one <code>order-placed</code> event. The topic copies it to <b>every</b> subscription, and each has its own queue.', function (a) {
        a.show('qu-ps qu-pb qu-tp'); a.show(sid('qu-s', 3)); a.draw('qu-w0 qu-w1 qu-w2 qu-w3');
        a.send('qu-pb', 'qu-tp', '1041', '');
        a.later(750, function () { range(3).forEach(function (k) { a.send('qu-tp', 'qu-s' + k, '1041', ''); }); });
        a.later(1500, function () { status(a, 'qu-s0 qu-s1 qu-s2', 'blue', '1 waiting'); });
      }, 3200),
      step(21, 'Analytics is down for an hour. Its queue keeps the events (<b>' + QU.outage + ' waiting</b>) while email and billing carry on — checkout never notices.', function (a) {
        status(a, 'qu-s0 qu-s1', 'green', '0 waiting');
        status(a, 'qu-s2', 'amber', QU.outage + ' waiting');
        a.flash('qu-s2', 'pulse');
        range(3).forEach(function (i) {
          a.later(i * 350, function () { a.send('qu-tp', 'qu-s' + i, '', 'dcl-m-dot'); });
        });
      }, 3200),
      step(null, '<b>Queues</b> absorb bursts and crashes; <b>topics</b> fan one event out to many independent consumers.', function (a) {
        a.show('qu-moral');
      }, 3400)
    ]
  });

  /* ======================= M4. Cloud cost basics ======================= */
  var H = 730;                                                   /* hours in an average month */
  var CO_KEYS = ['web', 'db', 'storage', 'egress', 'dev'];
  var CO0 = { web: 4 * 0.20 * H, db: 1 * 0.50 * H, storage: 2000 * 0.023, egress: 3000 * 0.09, dev: 2 * 0.20 * H };
  var CO_LEVERS = [                                              /* [row changed, new value] */
    ['web', 4 * 0.10 * H],                                       /* 1. right-size: half-size VMs */
    ['dev', 2 * 0.20 * 260],                                     /* 2. schedule: 12 h x 5 days */
    ['web', 4 * 0.10 * H * (1 - 0.40)],                          /* 3. commit 1 year: 40% off */
    ['storage', 500 * 0.023 + 1500 * 0.004],                     /* 4. cold tier for old files */
    ['egress', 3000 * 0.6 * 0.09]                                /* 5. compress: 40% less data out */
  ];
  var CO = [CO0];
  CO_LEVERS.forEach(function (l) { var b = Object.assign({}, CO[CO.length - 1]); b[l[0]] = l[1]; CO.push(b); });
  var coSum = function (b) { return CO_KEYS.reduce(function (s, k) { return s + b[k]; }, 0); };
  var CO_SAVE = CO_LEVERS.map(function (l, i) { return CO[i][l[0]] - l[1]; });
  var CO_T0 = coSum(CO[0]), CO_T5 = coSum(CO[5]);
  var CO_PCT = Math.round((CO_T0 - CO_T5) / CO_T0 * 100);
  if (Math.round(CO_T0) !== 1557 || Math.round(CO_T5) !== 824 || CO_PCT !== 47 || Math.round(CO_SAVE[2]) !== 117 ||
    Math.round(CO[5].storage) !== 18) throw new Error('cost-basics: data');
  var CO_MAX = 600;
  var coW = function (v) { return (v / CO_MAX * 100).toFixed(1) + '%'; };
  var CO_NAMES = ['1 · right-size web', '2 · schedule dev', '3 · commit 1 year', '4 · cold storage tier', '5 · compress egress'];
  var CO_NOTES = [
    'web = 4 VMs × $0.20/h × 730 h = ' + usd(CO0.web),
    'web = 4 VMs × $0.10/h × 730 h = ' + usd(CO[1].web),
    'dev = 2 VMs × $0.20/h × 260 h = ' + usd(CO[2].dev),
    'web = ' + usd(CO[2].web) + ' × (1 − 0.40) = ' + usd(CO[3].web),
    'storage = 500 GB × $0.023 + 1,500 GB × $0.004 = ' + usd(CO[4].storage),
    'egress = 1,800 GB × $0.09 = ' + usd(CO[5].egress),
    'saved ' + usd(CO_T0 - CO_T5) + ' a month = ' + CO_PCT + '%'
  ];
  /* apply lever k (1..5): bill state CO[k] */
  var coState = function (a, k) {
    CO_KEYS.forEach(function (key, r) {
      a.css('co-r' + r + 'b', 'width', coW(CO[k][key]));
      a.text('co-r' + r + 'v', usd(CO[k][key]));
      a.tone('co-r' + r, CO[k][key] < CO0[key] ? 'green' : 'gray');
    });
    a.rm(sid('co-r', 5), 'glow');
    range(5).forEach(function (j) {
      a[j < k ? 'rm' : 'add']('co-l' + j, 'dcl-m-dimr');
      a[j === k - 1 ? 'add' : 'rm']('co-l' + j, 'dcl-m-on');
    });
    a.text('co-now', usd(coSum(CO[k])));
    a.text('co-pct', Math.round((CO_T0 - coSum(CO[k])) / CO_T0 * 100) + '%');
  };
  var coLever = function (a, k) {
    coState(a, k);
    var r = CO_KEYS.indexOf(CO_LEVERS[k - 1][0]);
    a.add('co-r' + r, 'glow'); a.flash('co-r' + r + 'v co-now', 'changed');
    a.set('co-nt', CO_NOTES[k]);
  };

  S.push({
    level: 'mid', id: 'cost-basics', title: 'Cloud Cost Basics', pillar: 'Cost', file: 'bill.py', lang: 'python',
    tag: 'A cloud bill is <b>price × quantity × time</b>. Right-size, switch off, commit to the steady base, and watch storage and data out.',
    code: [
      '# monthly bill (illustrative prices)',
      'HOURS = 730              # hours a month',
      'bill = {',
      '    "web": 4 * 0.20 * HOURS,  # 4 VMs',
      '    "db": 1 * 0.50 * HOURS,   # managed',
      '    "storage": 2000 * 0.023,  # GB-month',
      '    "egress": 3000 * 0.09,    # GB out',
      '    "dev": 2 * 0.20 * HOURS,  # on 24/7',
      '}',
      'print(round(sum(bill.values())))  # 1557',
      '# 1. right-size: web CPU averages 15%',
      'bill["web"] = 4 * 0.10 * HOURS',
      '# 2. schedule: dev on 12 h x 5 days',
      'bill["dev"] = 2 * 0.20 * 260  # h a month',
      '# 3. commit 1 year: 40% off the base',
      'bill["web"] *= 1 - 0.40',
      '# 4. move old 1,500 GB to a cold tier',
      'bill["storage"] = 500*0.023 + 1500*0.004',
      '# 5. compress: 40% less data out',
      'bill["egress"] = 3000 * 0.6 * 0.09',
      'print(round(sum(bill.values())))  # 824'
    ].join('\n'),
    html:
      it('co-bg', 20, 44, '<span class="region-l">monthly bill · illustrative prices</span>', { w: 516, h: 336, cls: 'region' }) +
      CO_KEYS.map(function (key, r) {
        return it('co-r' + r, 36, 74 + r * 50, '<b class="dcl-m-rn">' + key + '</b><span class="dcl-m-trk"><i class="dcl-m-gh" style="width:' + coW(CO0[key]) + '"></i>' +
          '<i class="dcl-m-now"' + hid('co-r' + r + 'b') + ' style="width:0%"></i></span><b class="dcl-m-rv"' + hid('co-r' + r + 'v') + '>–</b>',
          { w: 484, h: 40, cls: 'dcl-m-row gray hidden' });
      }).join('') +
      it('co-n', 36, 330, '<span' + hid('co-nt') + '>–</span>', { w: 484, cls: 'dcl-m-note gray hidden' }) +
      it('co-lv', 556, 44, '<div class="hd">savings levers</div>' + CO_NAMES.map(function (n, j) {
        return '<div class="dcl-m-pr dcl-m-dimr"' + hid('co-l' + j) + '><span>' + n + '</span><b>−' + usd(CO_SAVE[j]) + '</b></div>';
      }).join(''), { w: 228, cls: 'card green' }) +
      it('co-tot', 556, 254, '<div class="hd">monthly total</div>' + kv('co-b4', 'before', usd(CO_T0)) +
        kv('co-nw', 'now', '<span' + hid('co-now') + '>' + usd(CO_T0) + '</span>') + kv('co-sv', 'saved', '<span' + hid('co-pct') + '>0%</span>'),
        { w: 228, cls: 'card blue hidden' }) +
      moral('co-moral', 'Pay for what you use: right-size, switch off, then commit'),
    steps: [
      step([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 'A small team’s monthly bill: <b>' + usd(CO_T0) + '</b>. Most cloud prices are <b>unit price × quantity × time</b>, and a month is about 730 hours.', function (a) {
        a.show(sid('co-r', 5) + ' co-n co-tot');
        coState(a, 0);
        a.set('co-nt', CO_NOTES[0]);
      }, 3000),
      step([3, 4, 7], 'Start with the biggest rows: web <b>' + usd(CO0.web) + '</b>, db ' + usd(CO0.db) + ', dev ' + usd(CO0.dev) + '. Tags such as <code>team</code> and <code>env</code> show who owns each one.', function (a) {
        coState(a, 0);
        a.add('co-r0 co-r1 co-r4', 'glow');
        a.set('co-nt', CO_NOTES[0]);
      }, 3000),
      step([10, 11], 'The web servers average <b>15% CPU</b>, so half-size VMs are enough. Web: ' + usd(CO0.web) + ' → <b>' + usd(CO[1].web) + '</b>.', function (a) {
        coLever(a, 1);
      }, 3000),
      step([12, 13], 'Dev VMs ran 24/7 but people use them 12 h × 5 days. Stop them at night: 730 → 260 hours, ' + usd(CO0.dev) + ' → <b>' + usd(CO[2].dev) + '</b>.', function (a) {
        coLever(a, 2);
      }, 3200),
      step([14, 15], 'The web base runs all year, so <b>commit</b> to 1 year for 40% off: ' + usd(CO[2].web) + ' → <b>' + usd(CO[3].web) + '</b>. Right-size first, then commit.', function (a) {
        coLever(a, 3);
      }, 3200),
      step([16, 17], '1,500 GB of old files are rarely read. A <b>cold tier</b> costs $0.004 instead of $0.023 per GB: storage ' + usd(CO0.storage) + ' → <b>' + usd(CO[4].storage) + '</b>.', function (a) {
        coLever(a, 4);
      }, 3200),
      step([18, 19], '<b>Data out</b> to the internet is billed per GB. Compressing responses cuts it by 40%: ' + usd(CO0.egress) + ' → <b>' + usd(CO[5].egress) + '</b>.', function (a) {
        coLever(a, 5);
      }, 3000),
      step(20, 'New total <b>' + usd(CO_T5) + '</b> a month — <b>' + CO_PCT + '% less</b> for the same app and the same users.', function (a) {
        coState(a, 5); a.rm(sid('co-l', 5), 'dcl-m-on');
        a.set('co-nt', CO_NOTES[6]); a.tone('co-n', 'green');
        a.add('co-tot', 'glow');
      }, 3200),
      step(null, 'Pay for what you <b>use</b>: right-size, switch off idle things, then commit to the steady base.', function (a) {
        a.rm('co-tot', 'glow'); a.show('co-moral');
      }, 3400)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'autoscaling': {
      facts: [
        ['Datapoints', 'an alarm fires only after N periods in breach (e.g. 2 of 2 one-minute points), which filters out short spikes'],
        ['Warm-up', 'time a new instance needs to boot, load code and pass health checks; its metrics should not count before that'],
        ['Cooldown', 'a pause after a scaling action so the next decision sees the effect of the last one'],
        ['Policy types', '<b>target tracking</b> (hold a value), <b>step</b> (add more for bigger breaches), <b>scheduled</b> (known peaks), <b>predictive</b> (forecast from history)']
      ],
      pitfalls: [
        'Scaling on CPU when the real bottleneck is something else (database connections, queue depth, memory).',
        'A warm-up shorter than real boot time: the group keeps adding instances that cannot help yet.',
        'Symmetric rules (scale in as fast as out): capacity flaps up and down every few minutes.',
        'A max size that is too low to survive a real peak — or too high to protect your budget from a runaway loop.'
      ],
      uses: [
        'Web and API tiers with daily traffic waves.',
        'Worker fleets that scale on queue depth instead of CPU.',
        'Scheduled scaling before known events: office hours, a sale, a TV advert.'
      ],
      interview: [
        { q: 'Why can auto scaling over-provision during a spike?', a: 'Metrics keep breaching while new instances boot, so without a warm-up or cooldown each evaluation adds more capacity. When the instances arrive, there are more than needed.' },
        { q: 'Why scale in more slowly than you scale out?', a: 'Too little capacity causes errors for users; a few extra minutes of capacity only costs a little money. Slow scale-in also stops flapping.' }
      ]
    },
    'managed-databases': {
      facts: [
        ['Managed', 'the provider handles hardware, OS and engine patching, backups and failover; you own schema, queries, users and data'],
        ['Standby', 'a synchronous copy in another zone; not readable on most engines; promoted on failover (RPO ≈ 0, RTO ≈ a minute or two)'],
        ['Read replica', 'an asynchronous, readable copy; can lag seconds behind; may be in another region'],
        ['Point-in-time restore', 'snapshot + transaction logs replayed to a chosen second; always creates a new instance']
      ],
      pitfalls: [
        'Reading your own write from a replica and showing the user stale data.',
        'Caching the database IP or a long DNS TTL in the app, so it keeps calling the dead primary after failover.',
        'Treating replicas as backups: a bad DELETE or DROP is replicated everywhere.',
        'Never testing a restore — the first real one is not the time to learn how long it takes.'
      ],
      uses: [
        'Relational data for web apps without a database team on call.',
        'Read-heavy reporting moved to replicas to protect the primary.',
        'Cloning a production snapshot to test a migration safely.'
      ],
      interview: [
        { q: 'What is the difference between a standby and a read replica?', a: 'A standby is a synchronous copy kept for failover and usually not readable. A read replica is an asynchronous copy you can read from to scale reads; it can lag behind the primary.' },
        { q: 'How do you recover from an accidental DELETE?', a: 'Use point-in-time restore to a new instance just before the mistake, then copy the lost rows back or switch the app to the restored instance.' }
      ]
    },
    'queues-pubsub': {
      facts: [
        ['Queue', 'point-to-point: each message is handled by one of many competing consumers'],
        ['Visibility timeout', 'a received message is hidden, not deleted; if it is not deleted in time it reappears (at-least-once delivery)'],
        ['Dead-letter queue', 'where messages go after too many failed receives, so one bad message does not block the rest'],
        ['Topic', 'publish/subscribe: every subscription gets its own copy; subscribers do not know about each other']
      ],
      pitfalls: [
        'A visibility timeout shorter than the processing time: the same message is handled twice in parallel.',
        'Non-idempotent handlers (e.g. charging a card) that misbehave when a message arrives twice.',
        'Nobody watching the dead-letter queue, so failed work silently piles up.',
        'Assuming strict order: most queues are only roughly first-in, first-out unless you choose a FIFO type.'
      ],
      uses: [
        'Smoothing bursts: sign-ups, uploads, invoice jobs.',
        'Decoupling services so one slow or broken consumer does not break the producer.',
        'Event fan-out: one “order placed” event triggers email, billing and analytics.'
      ],
      interview: [
        { q: 'What does at-least-once delivery mean for your code?', a: 'A message can be delivered more than once (for example after a crash before the delete), so handlers must be idempotent — processing the same message twice must have the same effect as once.' },
        { q: 'When do you choose a topic instead of a queue?', a: 'When several independent consumers each need every event. A queue gives each message to one consumer; a topic copies it to every subscription.' }
      ]
    },
    'cost-basics': {
      facts: [
        ['Pricing shape', 'compute by the hour or second, storage by GB-month, requests per million, data out per GB'],
        ['On-demand', 'no commitment, highest unit price'],
        ['Commitments', '1- or 3-year commitments (reserved / savings plans) cut the price for steady usage, often 30–60%'],
        ['Spot / preemptible', 'spare capacity at a large discount, but it can be taken back at short notice — fine for batch, bad for a database']
      ],
      pitfalls: [
        'Committing before right-sizing, which locks in the waste for years.',
        'Forgotten resources: idle disks, old snapshots, unattached IPs, test environments left on.',
        'Ignoring data transfer: traffic out to the internet or across regions can grow faster than compute.',
        'No tags, so nobody knows which team owns a cost and nobody acts on it.'
      ],
      uses: [
        'A monthly cost review: biggest rows first, then the levers.',
        'Budgets and alerts per team or project, based on tags.',
        'Schedules that stop dev and test environments at night and at weekends.'
      ],
      interview: [
        { q: 'In what order would you reduce a cloud bill?', a: 'Remove waste first (idle and forgotten resources), then right-size, then schedule non-production, and only then commit to the steady base that remains.' },
        { q: 'When is spot capacity a good choice?', a: 'For work that can be interrupted and retried: batch jobs, CI builds, rendering, stateless workers behind a queue. Not for a single database or anything that cannot stop at short notice.' }
      ]
    }
  });
})();
