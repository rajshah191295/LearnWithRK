/* Microservices & Event-driven Architecture track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every lesson has one render(a, k) that paints the full picture of step k (what is shown, tones, texts,
 * positions), so jumping lands on the same picture as playback; packets (a.send) are decoration only.
 * Numbers on stage come from fixed data in each lesson; a check throws if they drift.
 * Every class and id starts with msv- (CSS: core.css holds the shared pieces used by all levels).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- shared kit (also used by intermediate.js, advanced.js, realworld.js) ---------- */
  var K = window.MSV = window.MSV || {};
  K.TONES = 'gray blue green red amber purple';
  K.tone = function (a, ids, t) { a.rm(ids, K.TONES); if (t) a.add(ids, t); };
  K.list = function (x) { return (Array.isArray(x) ? x : String(x || '').split(/\s+/)).filter(Boolean); };
  K.range = function (n) { var r = []; for (var i = 0; i < n; i++) r.push(i); return r; };
  K.ids = function (p, n) { return K.range(n).map(function (i) { return p + i; }); };
  K.comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  K.svc = function (id, x, y, w, title, sub, t, h) {
    return I(id, x, y, '<div class="msv-t">' + title + '</div><div class="msv-s" id="' + id + '-s">' + (sub || '') + '</div>',
      { w: w, h: h, cls: 'card msv-svc ' + (t || 'gray') + ' hidden' });
  };
  K.db = function (id, x, y, w, text, t) { return I(id, x, y, text, { w: w, cls: 'msv-db ' + (t || 'gray') + ' hidden' }); };
  K.chip = function (id, x, y, html, t) { return I(id, x, y, html, { cls: 'msv-msg ' + (t || 'gray') + ' hidden' }); };
  K.note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + '-t"></span>', { w: w, cls: 'msv-note hidden' }); };
  K.ro = function (id, x, y, w, label) { return I(id, x, y, '<i>' + label + '</i><b id="' + id + '-v">–</b>', { w: w, cls: 'msv-ro hidden' }); };
  K.label = function (id, x, y, html) { return I(id, x, y, html, { cls: 'label hidden' }); };
  K.reg = function (id, x, y, w, h, title, t) { return I(id, x, y, '<span>' + title + '</span>', { w: w, h: h, cls: 'msv-reg ' + (t || 'gray') + ' hidden' }); };
  K.moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  K.say = function (a, id, t, html) { a.show(id); K.tone(a, id, t); a.text(id + '-t', html); };
  K.val = function (a, id, t, html) { K.tone(a, id, t); a.text(id + '-v', html); };
  /* paint(a, shown): show exactly `shown` of `all` */
  K.painter = function (all) {
    all = K.list(all);
    return function (a, shown) {
      var on = K.list(shown);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  /* wires: draw exactly `on` of `all` */
  K.wires = function (a, all, on) {
    all = K.list(all); on = K.list(on);
    var off = all.filter(function (id) { return on.indexOf(id) < 0; });
    if (off.length) a.rm(off, 'drawn');
    if (on.length) a.add(on, 'drawn');
  };
  /* steps from [line, say, fx?, wait?]; every run calls render(a, k) first */
  K.steps = function (render, defs) {
    return defs.map(function (d, k) {
      return {
        line: d[0], say: d[1], wait: d[3] || 3600,
        run: function (a) { render(a, k); if (d[2] && !a.instant) d[2](a); }
      };
    });
  };
  K.pct = function (v, d) { return (100 * v).toFixed(d === undefined ? 1 : d) + '%'; };

  var S = [];

  /* ======================= 1. Monolith vs microservices ======================= */
  (function () {
    var MOD = ['orders', 'payments', 'stock', 'mail'];
    var MT = ['blue', 'green', 'amber', 'purple'];
    var IN_MS = 0.01, NET_MS = 2.0, CALLS = 3, ORDERS_COPIES = 3;
    var LOCAL = Math.round(CALLS * IN_MS * 100) / 100, REMOTE = CALLS * NET_MS;
    if (LOCAL !== 0.03 || REMOTE !== 6 || MOD.length !== 4) throw new Error('monolith: data');
    var mods = K.ids('msv-mo-m', 4), dbs = K.ids('msv-mo-d', 4);
    var ALL = ['msv-mo-box', 'msv-mo-db1', 'msv-mo-lbl', 'msv-mo-n', 'msv-mo-x', 'msv-mo-r1', 'msv-mo-r2', 'msv-mo-moral'].concat(mods, dbs);
    var paint = K.painter(ALL);
    var inX = 60, inY = function (i) { return 92 + i * 50; };
    var outX = function (i) { return 30 + i * 190; }, outY = 84;
    var render = function (a, k) {
      var split = k >= 2;
      var on = ['msv-mo-lbl'].concat(mods);
      on.push(split ? '' : 'msv-mo-box');
      if (!split) on.push('msv-mo-db1'); else on = on.concat(dbs);
      if (k >= 1) on.push('msv-mo-n');
      if (k === 5) on.push('msv-mo-x');
      if (k >= 6 && k <= 7) on.push('msv-mo-r1', 'msv-mo-r2');
      if (k === 8) on.push('msv-mo-moral', 'msv-mo-r1', 'msv-mo-r2');
      paint(a, on);
      a.text('msv-mo-lbl', split ? 'Sakura Market · <b>four services</b>, four databases' : 'Sakura Market · <b>one app</b>, one database, one deploy');
      mods.forEach(function (id, i) {
        a.move(id, split ? outX(i) : inX, split ? outY : inY(i));
        a.css(id, 'width', (split ? 160 : 200) + 'px');
        K.tone(a, id, MT[i]);
        a.text(id + '-s', split ? 'service · own deploy' : 'module');
      });
      /* step 1: everything redeploys; step 4: only mail */
      if (k === 1) { mods.forEach(function (id) { K.tone(a, id, 'amber'); a.text(id + '-s', 'redeploy'); }); }
      if (k === 4) {
        mods.forEach(function (id, i) { a.text(id + '-s', i === 3 ? 'redeploy v2' : 'running v1'); K.tone(a, id, i === 3 ? 'green' : 'gray'); });
      }
      if (k === 5) { mods.forEach(function (id, i) { a.text(id + '-s', i === 0 ? 'scaled to ×' + ORDERS_COPIES : 'running ×1'); }); }
      if (k === 3) dbs.forEach(function (id, i) { K.tone(a, id, MT[i]); });
      else dbs.forEach(function (id) { K.tone(a, id, 'gray'); });
      var notes = [
        '',
        'Four teams share one code base. A one-line change to <b>mail</b> means testing and redeploying <b>all four</b> modules together.',
        'Split along the modules: each one becomes a <b>service</b>, a separate program the team builds, deploys and runs on its own.',
        'Each service <b>owns its data</b>. Payments may not read <b>stock_db</b> directly; it asks the stock service through its API or listens to its events.',
        'Now a change to mail ships alone: <b>mail v2</b> goes out while the other three keep running v1.',
        'Black Friday load hits orders only, so you run <b>' + ORDERS_COPIES + ' copies of orders</b> and one of everything else.',
        'The price: what was a function call is now a <b>network call</b>. It is slower, and it can time out or fail halfway.',
        'More moving parts: 4 deploy pipelines, 4 databases, network, tracing and on-call for each. Worth it only when teams and load need it.',
        'Microservices trade simple in-process calls for independent teams, deploys and scaling.'
      ];
      if (k >= 1) K.say(a, 'msv-mo-n', ['gray', 'amber', 'blue', 'purple', 'green', 'blue', 'red', 'amber', 'green'][k], notes[k]);
      K.val(a, 'msv-mo-r1', 'green', LOCAL + ' ms');
      K.val(a, 'msv-mo-r2', 'red', REMOTE.toFixed(1) + ' ms');
    };
    S.push({
      level: 'core', id: 'monolith-vs-services', title: 'Monolith vs Microservices', pillar: 'Basics', file: 'split.py',
      tag: 'A <b>monolith</b> is one program with one database and one deploy. <b>Microservices</b> split it into small services that each own their data and ship on their own — at the price of network calls.',
      code: [
        '# Sakura Market: one app vs four services',
        'MODULES = ["orders", "payments", "stock", "mail"]',
        '# monolith: one process, one database, one deploy',
        'monolith = {"deploys": 1, "databases": 1}',
        '# microservices: each module runs alone, owns its data',
        'services = {m: {"db": m + "_db"} for m in MODULES}',
        'print(len(services), "services,", len(services), "databases")',
        '# a change to mail: redeploy only that service',
        'changed = "mail"',
        'redeploy = [m for m in MODULES if m == changed]',
        'print("redeploy:", redeploy)          # [\'mail\']',
        'copies = {"orders": 3, "payments": 1, "stock": 1, "mail": 1}',
        '# the price: calls now go over the network',
        'IN_PROCESS_MS = 0.01                   # function call (rough)',
        'NETWORK_MS = 2.0                       # service call (example)',
        'CALLS = 3                              # checkout touches 3 parts',
        'print(round(CALLS * IN_PROCESS_MS, 2), "ms vs", CALLS * NETWORK_MS, "ms")'
      ].join('\n'),
      html: svg() +
        K.label('msv-mo-lbl', 30, 14, '') +
        I('msv-mo-box', 40, 50, '<span>monolith · app.war</span>', { w: 240, h: 300, cls: 'msv-reg blue hidden' }) +
        MOD.map(function (m, i) { return K.svc('msv-mo-m' + i, inX, inY(i), 200, m, 'module', MT[i]); }).join('') +
        K.db('msv-mo-db1', 70, 300, 180, '▤ one shared database') +
        MOD.map(function (m, i) { return K.db('msv-mo-d' + i, outX(i) + 20, 168, 120, '▤ ' + m + '_db'); }).join('') +
        K.chip('msv-mo-x', outX(0) + 118, 64, '×' + ORDERS_COPIES, 'blue') +
        K.note('msv-mo-n', 330, 230, 440) +
        K.ro('msv-mo-r1', 330, 318, 210, CALLS + ' in-process calls') +
        K.ro('msv-mo-r2', 560, 318, 210, CALLS + ' network calls') +
        K.moral('msv-mo-moral', 'Split for independent teams and deploys, not for fashion'),
      steps: K.steps(render, [
        [[0, 1, 2, 3], 'Sakura Market starts as a <b>monolith</b>: orders, payments, stock and mail are modules of <b>one program</b> with one database and one deploy.'],
        [[7, 8], 'The team grows to four squads. A small change to <b>mail</b> still means building, testing and redeploying <b>everything</b>.', function (a) { a.flash(mods); }],
        [[4, 5], 'Microservices split the program along those modules. Each becomes a <b>service</b>: a separate process with its own code, pipeline and team.'],
        [[5, 6], 'Each service <b>owns its database</b>. No other service reads those tables; it asks the owner through an API or listens to its events.', function (a) { a.flash(dbs); }],
        [[8, 9, 10], 'Now mail ships <b>alone</b>. The other services keep running their current version.', function (a) { a.flash('msv-mo-m3'); }],
        [[11], 'Services also <b>scale alone</b>: busy orders runs ' + ORDERS_COPIES + ' copies while the others stay at one.', function (a) { a.flash('msv-mo-x'); }],
        [[12, 13, 14, 15, 16], 'The price is the <b>network</b>. ' + CALLS + ' calls cost about ' + LOCAL + ' ms in one process, but about ' + REMOTE.toFixed(1) + ' ms between services — and each can fail.', function (a) {
          a.send('msv-mo-m0', 'msv-mo-m1', 'pay?'); a.later(700, function () { a.send('msv-mo-m1', 'msv-mo-m2', 'stock?'); });
        }],
        [[3, 5], 'And far more to run: four pipelines, four databases, tracing across services, on-call for each one.'],
        [[0], 'Split when <b>teams and load</b> need independence; until then a well-structured monolith is simpler.', null, 4000]
      ])
    });
  })();

  /* ======================= 2. Finding service boundaries ======================= */
  (function () {
    var N = ['cart', 'orders', 'payments', 'invoices', 'stock', 'shipping'];
    /* grid: column, row */
    var POS = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]];
    var GRP = [0, 0, 1, 1, 2, 2];
    var GNAME = ['Sales', 'Billing', 'Fulfilment'], GT = ['blue', 'green', 'amber'];
    /* calls per 100 orders, measured by tracing: from, to, count */
    var E = [[0, 1, 100], [0, 4, 300], [1, 2, 100], [2, 3, 100], [1, 4, 100], [4, 5, 100], [1, 5, 100]];
    var HOT = 1;
    var total = E.reduce(function (s, e) { return s + e[2]; }, 0);
    var cross = E.reduce(function (s, e) { return s + (GRP[e[0]] !== GRP[e[1]] ? e[2] : 0); }, 0);
    var afterEvt = cross - E[HOT][2];
    if (total !== 900 || cross !== 600 || afterEvt !== 300 || GRP[E[HOT][0]] === GRP[E[HOT][1]]) throw new Error('boundaries: data');
    var CX = [80, 335, 590], RY = [96, 206], NW = 130, NH = 44;
    var cx = function (i) { return CX[POS[i][0]] + NW / 2; }, cy = function (i) { return RY[POS[i][1]] + NH / 2; };
    /* edge paths (hand-routed so they do not cross the boxes) */
    var PATH = [
      'M 145 140 L 145 206',
      'M 145 96 C 145 50, 655 50, 655 96',
      'M 210 228 C 270 228, 290 118, 335 118',
      'M 400 140 L 400 206',
      'M 210 220 C 380 170, 470 150, 590 124',
      'M 655 140 L 655 206',
      'M 145 250 C 145 300, 655 300, 655 250'
    ];
    var WPOS = [[150, 162], [380, 46], [262, 160], [406, 162], [470, 150], [662, 162], [380, 280]];
    var nodes = K.ids('msv-bd-n', 6), edges = K.ids('msv-bd-e', E.length), ws = K.ids('msv-bd-w', E.length), regs = K.ids('msv-bd-g', 3);
    var ALL = ['msv-bd-lbl', 'msv-bd-ro', 'msv-bd-c1', 'msv-bd-c2', 'msv-bd-moral'].concat(nodes, ws, regs, K.ids('msv-bd-t', 3));
    var paint = K.painter(ALL);
    var render = function (a, k) {
      var on = ['msv-bd-lbl'].concat(nodes, ws);
      if (k >= 2 && k <= 6 || k === 8) on = on.concat(regs);
      if (k === 6) on = on.concat(K.ids('msv-bd-t', 3));
      if (k >= 1 && k !== 7) on.push('msv-bd-ro');
      if (k === 7) on.push('msv-bd-c1', 'msv-bd-c2');
      if (k === 8) on.push('msv-bd-moral');
      paint(a, on);
      K.wires(a, edges, edges);
      E.forEach(function (e, j) {
        var id = 'msv-bd-e' + j, crossing = GRP[e[0]] !== GRP[e[1]];
        a.rm(id, 'msv-hot msv-ok msv-cold msv-async');
        a.rm('msv-bd-w' + j, K.TONES);
        if (k === 1) { a.add(id, 'msv-hot'); a.add('msv-bd-w' + j, 'red'); }
        else if (k >= 3) {
          if (j === HOT && k >= 5) { a.add(id, 'msv-async'); a.add('msv-bd-w' + j, 'purple'); }
          else if (crossing) { a.add(id, 'msv-hot'); a.add('msv-bd-w' + j, 'red'); }
          else { a.add(id, 'msv-cold'); a.add('msv-bd-w' + j, 'gray'); }
        }
        a.text('msv-bd-w' + j, j === HOT && k >= 5 ? 'event' : String(e[2]));
      });
      a.rm('msv-bd-w' + HOT + ' msv-bd-e' + HOT, 'glow');
      if (k === 4) a.add('msv-bd-w' + HOT, 'glow');
      nodes.forEach(function (id, i) { K.tone(a, id, k >= 2 ? GT[GRP[i]] : 'gray'); });
      var ro = k === 1 ? [total, 'red', 'network calls per 100 orders · 6 services'] :
        k >= 5 ? [afterEvt, 'green', 'sync calls across services · 3 services + events'] :
        k >= 3 ? [cross, 'amber', 'network calls per 100 orders · 3 services'] :
        [total, 'gray', 'calls per 100 orders · all modules'];
      a.text('msv-bd-ro', '<i>' + ro[2] + '</i><b id="msv-bd-ro-v">' + ro[0] + '</b>');
      K.tone(a, 'msv-bd-ro', ro[1]);
    };
    S.push({
      level: 'core', id: 'service-boundaries', title: 'Finding Service Boundaries', pillar: 'Design', file: 'boundaries.py',
      tag: 'Draw boundaries around <b>business capabilities</b>: things that change together stay together, so most calls stay <b>inside</b> a service and few cross the network.',
      code: [
        '# calls per 100 orders, measured by tracing',
        'CALLS = {("cart", "orders"): 100, ("cart", "stock"): 300,',
        '         ("orders", "payments"): 100, ("payments", "invoices"): 100,',
        '         ("orders", "stock"): 100, ("stock", "shipping"): 100,',
        '         ("orders", "shipping"): 100}',
        'def crossing(group):',
        '    return sum(n for (a, b), n in CALLS.items() if group[a] != group[b])',
        'one_each = {m: m for pair in CALLS for m in pair}',
        'print(crossing(one_each))        # 900: every call is remote',
        'SALES, BILLING, FULFIL = "sales", "billing", "fulfilment"',
        'by_capability = {"cart": SALES, "orders": SALES,',
        '                 "payments": BILLING, "invoices": BILLING,',
        '                 "stock": FULFIL, "shipping": FULFIL}',
        'print(crossing(by_capability))   # 600',
        '# hottest crossing: cart asks stock 300 times',
        '# fix: stock publishes StockChanged; cart keeps a local copy',
        'del CALLS[("cart", "stock")]',
        'print(crossing(by_capability))   # 300 sync calls left'
      ].join('\n'),
      html: svg(E.map(function (e, j) { return wire('msv-bd-e' + j, PATH[j], { marker: 'none' }); }).join('')) +
        K.label('msv-bd-lbl', 20, 12, 'Sakura Market · six modules · <b>calls per 100 orders</b>') +
        GNAME.map(function (g, i) { return K.reg('msv-bd-g' + i, CX[i] - 14, 80, NW + 28, 188, g, GT[i]); }).join('') +
        N.map(function (n, i) { return I('msv-bd-n' + i, CX[POS[i][0]], RY[POS[i][1]], '<div class="msv-t">' + n + '</div>', { w: NW, h: NH, cls: 'card msv-svc gray hidden' }); }).join('') +
        E.map(function (e, j) { return I('msv-bd-w' + j, WPOS[j][0], WPOS[j][1], String(e[2]), { cls: 'msv-w hidden' }); }).join('') +
        GNAME.map(function (g, i) { return K.chip('msv-bd-t' + i, CX[i] + 10, 276, 'team ' + String.fromCharCode(65 + i), GT[i]); }).join('') +
        I('msv-bd-ro', 520, 318, '', { w: 260, cls: 'msv-ro hidden' }) +
        I('msv-bd-c1', 20, 312, '<div class="msv-t">Sales: product</div><div class="msv-s">name · price · photos</div>', { w: 230, cls: 'card msv-svc blue hidden' }) +
        I('msv-bd-c2', 270, 312, '<div class="msv-t">Fulfilment: product</div><div class="msv-s">weight · size · shelf</div>', { w: 230, cls: 'card msv-svc amber hidden' }) +
        K.moral('msv-bd-moral', 'Boundaries follow capabilities: busy talk inside, little across'),
      steps: K.steps(render, [
        [[0, 1, 2, 3, 4], 'Before cutting, <b>measure</b>. Tracing shows how often each module calls another, per 100 orders.'],
        [[5, 6, 7, 8], 'The naive cut — one service per module — turns <b>every</b> call into a network call: ' + total + ' per 100 orders.'],
        [[9, 10, 11, 12], 'Look instead for <b>business capabilities</b>: selling, billing, fulfilling. Modules that change together go together.'],
        [[13], 'Calls inside a capability stay local. Only the <b>red</b> ones cross a boundary: ' + cross + ' per 100 orders.'],
        [[14], 'The hottest crossing is <b>cart → stock</b>: ' + E[HOT][2] + ' availability checks while people browse.', function (a) { a.flash('msv-bd-w' + HOT); }],
        [[15, 16, 17], 'Stock <b>publishes</b> a StockChanged event; cart keeps its own copy. That edge becomes an event, and only ' + afterEvt + ' sync calls remain.'],
        [[10, 11, 12], 'Each capability gets <b>one team</b> that owns its service end to end: code, data, deploys and on-call.'],
        [[9], 'Words help too: “product” means name and price in Sales but weight and size in Fulfilment — a sign of two <b>bounded contexts</b>.'],
        [[0], 'Measure the talk, group by capability, and make the remaining hot links asynchronous.', null, 4000]
      ])
    });
  })();

  /* ======================= 3. Synchronous calls vs events ======================= */
  (function () {
    var SV = ['checkout', 'payments', 'stock', 'mail'];
    var AV = 0.995, MS = [40, 120, 60, 200];
    var prod = function (n) { var p = 1; for (var i = 0; i < n; i++) p *= AV; return p; };
    var CH_A = prod(4), PATH_A = prod(2);
    var CH_MS = MS.reduce(function (s, m) { return s + m; }, 0), PATH_MS = MS[0] + MS[1];
    var MIN30 = 30 * 24 * 60;
    var downH = function (av) { return ((1 - av) * MIN30 / 60).toFixed(1); };
    if (CH_A.toFixed(4) !== '0.9801' || PATH_A.toFixed(4) !== '0.9900' || CH_MS !== 420 || PATH_MS !== 160 ||
      downH(CH_A) !== '14.3' || downH(PATH_A) !== '7.2') throw new Error('calls-events: data');
    var SC = 1.5;
    var sv = K.ids('msv-ce-s', 4), segs = K.ids('msv-ce-t', 4), wsync = K.ids('msv-ce-w', 3);
    var ALL = ['msv-ce-lbl', 'msv-ce-bk', 'msv-ce-ev', 'msv-ce-n', 'msv-ce-r1', 'msv-ce-r2', 'msv-ce-tl', 'msv-ce-moral', 'msv-ce-x'].concat(sv, segs);
    var WALL = wsync.concat(['msv-ce-p1', 'msv-ce-p2', 'msv-ce-p3']);
    var paint = K.painter(ALL);
    var rowX = function (i) { return 30 + i * 190; };
    var render = function (a, k) {
      var evt = k >= 5;
      var on = ['msv-ce-lbl'].concat(sv);
      if (k >= 1) on.push('msv-ce-tl');
      if (k >= 1) on = on.concat(evt ? segs.slice(0, 2) : segs);
      if (k >= 2) on.push('msv-ce-r1', 'msv-ce-r2');
      if (k >= 3) on.push('msv-ce-n');
      if (evt) on.push('msv-ce-bk');
      if (k === 7) on.push('msv-ce-ev');
      if (k === 3) on.push('msv-ce-x');
      if (k === 8) on.push('msv-ce-moral');
      paint(a, on);
      /* positions: in event mode stock and mail move under the broker */
      sv.forEach(function (id, i) {
        var x = rowX(i), y = 70;
        if (evt && i >= 2) { x = i === 2 ? 410 : 600; y = 220; }
        a.move(id, x, y);
        K.tone(a, id, ['blue', 'green', 'amber', 'purple'][i]);
        a.rm(id, 'msv-down');
        a.text(id + '-s', '99.5% · ' + MS[i] + ' ms');
      });
      K.wires(a, WALL, evt ? ['msv-ce-w0', 'msv-ce-p1', 'msv-ce-p2', 'msv-ce-p3'] : wsync);
      if (k === 3 || k === 7) { a.add('msv-ce-s3', 'msv-down'); a.text('msv-ce-s3-s', 'DOWN'); }
      if (k === 3) { sv.slice(0, 3).forEach(function (id) { K.tone(a, id, 'red'); }); }
      if (k === 4) { K.tone(a, 'msv-ce-s2 msv-ce-s3', 'gray'); a.text('msv-ce-s2-s', 'can wait'); a.text('msv-ce-s3-s', 'can wait'); }
      segs.forEach(function (id, i) { a.css(id, 'width', (MS[i] * SC - 2) + 'px'); });
      var av = evt ? PATH_A : CH_A, ms = evt ? PATH_MS : CH_MS;
      K.val(a, 'msv-ce-r1', evt ? 'green' : k >= 2 ? 'red' : 'gray', ms + ' ms');
      a.text('msv-ce-r2', '<i>' + (evt ? 'user path: 2 must be up' : 'chance all 4 are up') + ' · ~' + downH(av) + ' h down per 30 days</i><b id="msv-ce-r2-v">' + K.pct(av, 2) + '</b>');
      K.tone(a, 'msv-ce-r2', evt ? 'green' : 'red');
      var NOTE = ['', '', '',
        'Mail is down, so stock’s call fails, so payments fails, so <b>checkout fails</b> — for an email nobody reads in the first second.',
        'What must the shopper <b>wait for</b>? Only the payment answer. Stock and the email can happen a moment later.',
        'Checkout publishes one <b>OrderPlaced</b> event to a broker. Stock and mail <b>subscribe</b>; checkout does not even know they exist.',
        'The shopper now waits ' + PATH_MS + ' ms instead of ' + CH_MS + ' ms, and only 2 services must be up.',
        'Mail is down again: the event simply <b>waits</b> in the broker. Checkout still succeeds, and mail catches up when it returns.',
        'Use a call when you need the answer now; publish an event when others only need to know.'];
      if (k >= 3) K.say(a, 'msv-ce-n', ['', '', '', 'red', 'amber', 'purple', 'green', 'purple', 'green'][k], NOTE[k]);
    };
    S.push({
      level: 'core', id: 'calls-vs-events', title: 'Calls vs Events', pillar: 'Communication', file: 'calls.py',
      tag: 'A chain of <b>synchronous calls</b> adds up latency and multiplies failure. An <b>event</b> lets other services react later, so the user waits only for what truly matters.',
      code: [
        'from math import prod',
        'UP = 0.995                     # each service is up 99.5% of the time',
        'MS = {"checkout": 40, "payments": 120, "stock": 60, "mail": 200}',
        'chain = ["checkout", "payments", "stock", "mail"]',
        'print(sum(MS[s] for s in chain))              # 420 ms',
        'print(round(prod(UP for s in chain), 4))      # 0.9801',
        'MINUTES = 30 * 24 * 60',
        'print(round((1 - UP ** 4) * MINUTES / 60, 1)) # 14.3 h down',
        '# events: only what the user must wait for stays in the call path',
        'path = ["checkout", "payments"]',
        'print(sum(MS[s] for s in path))               # 160 ms',
        'print(round(prod(UP for s in path), 4))       # 0.99',
        'event = {"type": "OrderPlaced", "order_id": "A-1001"}',
        'for sub in ["stock", "mail"]:                 # subscribers',
        '    print(sub, "handles", event["type"], "later")'
      ].join('\n'),
      html: svg(
        wire('msv-ce-w0', 'M 190 100 L 220 100') + wire('msv-ce-w1', 'M 380 100 L 410 100') + wire('msv-ce-w2', 'M 570 100 L 600 100') +
        wire('msv-ce-p1', 'M 110 130 L 110 245 L 220 245') + wire('msv-ce-p2', 'M 380 250 L 410 250', { cls: 'msv-async' }) + wire('msv-ce-p3', 'M 380 238 C 450 200, 560 200, 600 236', { cls: 'msv-async' })
      ) +
        K.label('msv-ce-lbl', 30, 22, 'Placing one order · each service up <b>99.5%</b>') +
        SV.map(function (s, i) { return K.svc('msv-ce-s' + i, rowX(i), 70, 160, s, '', 'gray'); }).join('') +
        I('msv-ce-bk', 220, 222, '<div class="msv-t">broker</div><div class="msv-s">OrderPlaced topic</div>', { w: 160, cls: 'card msv-svc purple hidden' }) +
        K.chip('msv-ce-ev', 30, 262, '▣ OrderPlaced · waiting', 'purple') +
        I('msv-ce-x', 748, 78, '✗', { cls: 'msv-mark red hidden' }) +
        K.label('msv-ce-tl', 30, 168, 'what the shopper waits for, call by call (colour = service)') +
        (function () {
          var x = 30, h = '';
          MS.forEach(function (m, i) { h += I('msv-ce-t' + i, x, 188, m + ' ms', { cls: 'msv-seg ' + ['blue', 'green', 'amber', 'purple'][i] + ' hidden' }); x += m * SC; });
          return h;
        })() +
        K.note('msv-ce-n', 30, 300, 350) +
        K.ro('msv-ce-r1', 395, 300, 140, 'shopper waits') +
        I('msv-ce-r2', 550, 300, '', { w: 230, cls: 'msv-ro hidden' }) +
        K.moral('msv-ce-moral', 'Call when you need the answer now; publish when others just need to know'),
      steps: K.steps(render, [
        [[2, 3], 'Placing an order: checkout <b>calls</b> payments, which calls stock, which calls mail. Each waits for the next to answer.', function (a) {
          a.send('msv-ce-s0', 'msv-ce-s1', 'call'); a.later(500, function () { a.send('msv-ce-s1', 'msv-ce-s2', 'call'); });
          a.later(1000, function () { a.send('msv-ce-s2', 'msv-ce-s3', 'call'); });
        }],
        [[4], 'Latency <b>adds up</b>: 40 + 120 + 60 + 200 = <b>' + CH_MS + ' ms</b> before the shopper sees “thank you”.'],
        [[1, 5, 6, 7], 'Availability <b>multiplies</b>: 0.995⁴ = ' + K.pct(CH_A, 2) + '. Four good services make a worse chain — about ' + downH(CH_A) + ' hours down in 30 days.'],
        [[3], 'When the last link fails, <b>every</b> caller above it fails too.', function (a) { a.flash('msv-ce-s3', 'shake'); }],
        [[8, 9], 'Ask what the shopper truly needs <b>now</b>: the payment result. The rest can follow.'],
        [[12, 13, 14], 'So checkout publishes <b>OrderPlaced</b> to a broker. Stock and mail subscribe and react on their own.', function (a) {
          a.send('msv-ce-s0', 'msv-ce-bk', 'OrderPlaced'); a.later(800, function () { a.send('msv-ce-bk', 'msv-ce-s2', 'event'); a.send('msv-ce-bk', 'msv-ce-s3', 'event'); });
        }],
        [[9, 10, 11], 'The shopper waits <b>' + PATH_MS + ' ms</b> and needs only two services up: ' + K.pct(PATH_A, 2) + '.'],
        [[13, 14], 'If mail is down, the event <b>waits</b> in the broker and is handled later. This is <b>eventual consistency</b>.', function (a) { a.flash('msv-ce-ev'); }],
        [[0], 'Calls for answers you need now; events for news others react to.', null, 4000]
      ])
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'monolith-vs-services': {
      facts: [
        ['Monolith', 'One deployable program; modules call each other in-process and usually share one database'],
        ['Microservice', 'A small, separately deployable service that owns one business capability and its data'],
        ['Modular monolith', 'One deploy, but strict module boundaries inside — often the best first step'],
        ['Database per service', 'Only the owning service touches its tables; others use its API or events']
      ],
      pitfalls: [
        'Splitting the code but keeping one shared database: you get the network cost without the independence.',
        'Splitting before the team and the domain are understood; wrong boundaries are expensive to move later.',
        'Forgetting the new operating cost: pipelines, monitoring, tracing and on-call multiply with each service.'
      ],
      uses: [
        'Several teams that must ship on their own schedule without waiting for one big release.',
        'Parts with very different load (a busy order API next to a quiet admin tool) that need to scale separately.'
      ],
      interview: [
        { q: 'When would you not choose microservices?', a: 'With a small team, an unclear domain or no automated deploys and monitoring. A modular monolith gives clean boundaries without network calls, and modules can be split out later when a real need appears.' },
        { q: 'Why does each service own its database?', a: 'So it can change its schema and deploy on its own. If others read its tables, every schema change becomes a cross-team change and the services are coupled again.' }
      ]
    },
    'service-boundaries': {
      facts: [
        ['Business capability', 'Something the business does (sell, bill, ship) — a stable basis for a service'],
        ['Bounded context', 'A boundary inside which a word (like “product”) has one clear meaning and model'],
        ['Cohesion', 'Things that change together live together'],
        ['Coupling', 'How much one service must know or wait for another; aim for low']
      ],
      pitfalls: [
        'Cutting by technical layer (UI service, logic service, data service): every feature then touches all of them.',
        'One service per table: most calls become network calls, as the 900-call example shows.',
        'Guessing instead of measuring; tracing or logs show which modules really talk.'
      ],
      uses: [
        'Planning which part of a legacy system to extract first.',
        'Deciding team ownership: one team per bounded context keeps decisions local.'
      ],
      interview: [
        { q: 'How do you find good service boundaries?', a: 'Start from business capabilities and the language people use, check how often parts change and talk together (tracing, commit history), and draw boundaries so most calls stay inside one service.' },
        { q: 'What is a bounded context?', a: 'A part of the domain where terms have one meaning and one model. “Product” in sales (name, price) and in shipping (weight, size) are different models, which hints at two contexts.' }
      ]
    },
    'calls-vs-events': {
      facts: [
        ['Synchronous call', 'Caller waits for the answer (HTTP/REST, gRPC)'],
        ['Event', 'A fact that something happened (OrderPlaced), published for anyone interested'],
        ['Broker', 'Middleware that stores and delivers messages (e.g. Kafka, RabbitMQ, a cloud queue service)'],
        ['Eventual consistency', 'Other services catch up a little later instead of instantly']
      ],
      pitfalls: [
        'Long call chains: availability multiplies down and latency adds up.',
        'Making everything asynchronous, even where the user needs an answer now (a payment result).',
        'Forgetting that an event-driven system needs monitoring of queues and lag, or failures hide.'
      ],
      uses: [
        'Sending emails, updating search indexes or analytics after an order, without slowing checkout.',
        'Letting a new service (say, loyalty points) react to orders without changing checkout.'
      ],
      interview: [
        { q: 'Four services each 99.5% available are called in a chain. What is the chain’s availability?', a: '0.995⁴ ≈ 98.0%. Availabilities multiply, so long synchronous chains are less reliable than any of their parts.' },
        { q: 'When is a synchronous call the right choice?', a: 'When the caller needs the answer to continue — for example the payment result before showing “order confirmed”. Side effects others only need to know about fit events better.' }
      ]
    }
  });
})();
