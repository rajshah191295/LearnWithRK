/* Logistics & Warehousing track: Advanced lessons (level 'adv'): TMS and route planning, inventory accuracy
 * and cycle counting, and automation, AI and operational risk.
 * Stage is 800 x 450 px. Notes panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules are described in general terms, as of 2026: general education, not legal advice.
 * People, companies and figures are fictional examples. CSS: advanced.css (every class and id starts with lga-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="lga-li' + (c ? ' lga-' + c : '') + '">' + h + '</div>'; };
  var hhmm = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  /* one lesson's stage kit: every id is lga-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'lga-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral lga-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      }
    };
  };
  var S = [];

  /* ======================= 7. TMS and route planning ======================= */
  var N7 = notes('lg-tms-routing', [
    ['h', '# TMS · transport management system'],
    ['orders', 'Input: delivery orders with address, size and time window'],
    ['b1', ''],
    ['h2', '# Route planning'],
    ['naive', 'Driving in the order received wastes kilometres'],
    ['better', 'A routing engine orders the stops to cut distance'],
    ['window', 'Time windows: some stops must be served by a set time'],
    ['b2', ''],
    ['h3', '# Load planning'],
    ['fill', 'Fill rate (積載率) = load ÷ vehicle capacity'],
    ['cons', 'Consolidation: combine half-empty loads into one'],
    ['b3', ''],
    ['h4', '# What else a TMS does'],
    ['func', 'Carrier choice, booking, tracking, freight bill checks'],
    ['real', 'Real roads: traffic, parking, driver hours, local knowledge'],
    ['b4', ''],
    ['take', 'Fewer kilometres and fuller trucks: cheaper and greener']
  ]);
  /* fictional stops: [name, x, y, cases] on a map where 1 px = 0.06 km */
  var R_STOP = [['Café Mori', 90, 110, 14], ['Shop Aoi', 250, 80, 20], ['Hotel Kaze', 400, 130, 24], ['School Midori', 420, 280, 12], ['Clinic Sora', 110, 280, 10], ['Office Nami', 300, 200, 16]];
  var R_DEPOT = [240, 330], R_KM = 0.06, R_KMH = 30, R_SERVICE = 10, R_START = 480;
  var R_NAIVE = [2, 4, 1, 3, 0, 5], R_BEST = [3, 2, 5, 1, 0, 4];
  var R_WIN = 0, R_WEND = 630;                   /* Café Mori must be served by 10:30 */
  var R_CAP = 120;
  var rDist = function (p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) * R_KM; };
  var rPt = function (k) { return [R_STOP[k][1], R_STOP[k][2]]; };
  var rPlan = function (order) {
    var t = R_START, at = R_DEPOT, km = 0, eta = [];
    order.forEach(function (k) { var d = rDist(at, rPt(k)); km += d; t += d / R_KMH * 60; eta.push([k, Math.round(t)]); t += R_SERVICE; at = rPt(k); });
    var back = rDist(at, R_DEPOT); km += back; t += back / R_KMH * 60;
    return { km: km.toFixed(1), eta: eta, end: Math.round(t) };
  };
  var R_A = rPlan(R_NAIVE), R_B = rPlan(R_BEST);
  var rEta = function (p, k) { return p.eta.filter(function (e) { return e[0] === k; })[0][1]; };
  var R_SAVE = Math.round(100 * (1 - R_B.km / R_A.km));
  var R_LOAD = sum(R_STOP.map(function (s) { return s[3]; })), R_FILL = Math.round(100 * R_LOAD / R_CAP);
  var R_CONS = [45, 40], R_CONST = sum(R_CONS);
  if (R_A.km !== '109.9' || R_B.km !== '63.8' || R_SAVE !== 42 || rEta(R_A, R_WIN) !== 695 || rEta(R_B, R_WIN) !== 610 || R_A.end !== 760 || R_B.end !== 668 ||
    R_LOAD !== 96 || R_FILL !== 80 || R_CONST !== 85) throw new Error('lg-tms-routing: data drifted');
  var kr = kit('r');
  var rPath = function (order) {
    var pts = [R_DEPOT].concat(order.map(rPt)).concat([R_DEPOT]);
    return 'M ' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L ');
  };
  var R_MAPK = 'depot s0 s1 s2 s3 s4 s5 sl0 sl1 sl2 sl3 sl4 sl5 mapbox';
  var rTable = function (p, title) {
    return hd(title) + '<table class="lga-tbl"><tr><th>#</th><th>Stop</th><th class="lga-n">Arrive</th></tr>' +
      p.eta.map(function (e, n) {
        var bad = e[0] === R_WIN && e[1] > R_WEND, ok = e[0] === R_WIN && e[1] <= R_WEND;
        return '<tr' + (bad ? ' class="lga-bad"' : ok ? ' class="lga-ok"' : '') + '><td>' + (n + 1) + '</td><td>' + R_STOP[e[0]][0] + '</td><td class="lga-n">' + hhmm(e[1]) + '</td></tr>';
      }).join('') + '<tr><td></td><td>Back at depot</td><td class="lga-n">' + hhmm(p.end) + '</td></tr></table>';
  };
  var rOrders = hd('Today’s orders · 1 van') + '<table class="lga-tbl"><tr><th>Stop</th><th class="lga-n">Cases</th></tr>' +
    R_STOP.map(function (s, k) { return '<tr><td>' + s[0] + (k === R_WIN ? ' · by ' + hhmm(R_WEND) : '') + '</td><td class="lga-n">' + s[3] + '</td></tr>'; }).join('') +
    '<tr><td><b>Total</b></td><td class="lga-n"><b>' + R_LOAD + '</b></td></tr></table>';
  S.push({
    level: 'adv', id: 'lg-tms-routing', title: 'TMS and Route Planning', pillar: 'Transport', file: 'tms.md',
    tag: 'A TMS orders the stops and fills the vehicles: <b>fewer kilometres, fuller trucks</b>.',
    code: N7.code,
    html: kr.box('mapbox', 20, 40, '', { w: 450, h: 340, cls: 'lga-zone gray' }) +
      svg(kr.wire('wa', rPath(R_NAIVE), { cls: 'lga-wr lga-thick', marker: 'none' }) + kr.wire('wb', rPath(R_BEST), { cls: 'lga-wg lga-thick', marker: 'none' })) +
      kr.box('depot', R_DEPOT[0] - 34, R_DEPOT[1] - 16, '<b>Depot</b>', { w: 68, h: 32, cls: 'lga-node blue' }) +
      R_STOP.map(function (s, k) {
        return kr.box('s' + k, s[1] - 15, s[2] - 15, String(k + 1), { w: 30, h: 30, cls: 'lga-dot ' + (k === R_WIN ? 'amber' : 'blue') }) +
          kr.box('sl' + k, s[1] - 60, s[2] + 17, s[0], { w: 120, cls: 'lga-ax lga-c' });
      }).join('') +
      kr.box('ord', 486, 40, rOrders, { w: 296, cls: 'card blue lga-card' }) +
      kr.box('ta', 486, 40, rTable(R_A, 'In the order received'), { w: 296, cls: 'card red lga-card' }) +
      kr.box('tb', 486, 40, rTable(R_B, 'Optimised order'), { w: 296, cls: 'card green lga-card' }) +
      kr.box('ka', 30, 388, 'Order received: <b>' + R_A.km + ' km</b>', { w: 210, cls: 'lga-tag red' }) +
      kr.box('kb', 250, 388, 'Optimised: <b>' + R_B.km + ' km</b> (−' + R_SAVE + '%)', { w: 210, cls: 'lga-tag green' }) +
      kr.box('fh', 486, 50, 'Van load: cases vs capacity', { w: 296, cls: 'lga-cap' }) +
      kr.box('fcap', 486, 80, '', { w: 288, h: 44, cls: 'lga-bar gray' }) +
      kr.box('fbar', 486, 80, '<span>' + R_LOAD + ' / ' + R_CAP + '</span>', { w: Math.round(288 * R_LOAD / R_CAP), h: 44, cls: 'lga-bar green' }) +
      kr.box('ft', 486, 134, 'Fill rate = ' + R_LOAD + ' ÷ ' + R_CAP + ' = <b>' + R_FILL + '%</b>', { w: 288, cls: 'lga-tag green' }) +
      kr.box('ch', 486, 186, 'Two trucks to the same area', { w: 296, cls: 'lga-cap' }) +
      R_CONS.map(function (f, k) {
        return kr.box('cc' + k, 486, 214 + k * 50, '', { w: 288, h: 40, cls: 'lga-bar gray' }) +
          kr.box('cb' + k, 486, 214 + k * 50, '<span>' + f + '%</span>', { w: Math.round(2.88 * f), h: 40, cls: 'lga-bar amber' });
      }).join('') +
      kr.box('cx', 486, 330, 'One truck at <b>' + R_CONST + '%</b>: one trip saved', { w: 288, cls: 'lga-tag green' }) +
      kr.box('fn', 486, 40, hd('A TMS also…') + li('Chooses the <b>carrier</b> and mode by cost and service') + li('<b>Books</b> (tenders) the load and prints labels') + li('<b>Tracks</b> shipments and shares ETAs') + li('<b>Checks freight bills</b> against agreed rates'), { w: 296, cls: 'card purple lga-card' }) +
      kr.box('rl', 486, 40, hd('Real roads') + li('Traffic and road works change travel times') + li('Parking and loading bays at each stop') + li('<b>Driver hours</b> limit the route length') + li('Drivers’ local knowledge still matters', 'ok'), { w: 296, cls: 'card amber lga-card' }) +
      kr.moral('Fewer kilometres, fuller trucks'),
    steps: [
      { line: N7.at('h', 'orders'), say: 'The <b>TMS</b> receives today’s orders for one van: ' + R_STOP.length + ' stops, ' + R_LOAD + ' cases, and one stop with a <b>time window</b>.', run: function (a) {
        kr.paint(a, R_MAPK + ' ord'); kr.wires(a, '');
      }, wait: 3600 },
      { line: N7.at('h2', 'naive'), say: 'Driving the stops in the order they were received zig-zags across town: <b>' + R_A.km + ' km</b>.', run: function (a) {
        kr.paint(a, R_MAPK + ' ka ta'); kr.wires(a, 'wa');
      }, wait: 3600 },
      { line: N7.at('better'), say: 'A routing engine reorders the stops into a loop: <b>' + R_B.km + ' km</b>, ' + R_SAVE + '% less driving.', run: function (a) {
        kr.paint(a, R_MAPK + ' ka kb tb'); kr.wires(a, 'wb');
      }, wait: 3600 },
      { line: N7.at('window'), say: 'Café Mori must be served by ' + hhmm(R_WEND) + '. The old order arrives at <b>' + hhmm(rEta(R_A, R_WIN)) + '</b> (late); the new one at <b>' + hhmm(rEta(R_B, R_WIN)) + '</b>.', run: function (a) {
        kr.paint(a, R_MAPK + ' kb tb'); kr.wires(a, 'wb'); a.flash(kr.id('s' + R_WIN));
      }, wait: 4000 },
      { line: N7.at('h3', 'fill'), say: '<b>Fill rate</b> (積載率): ' + R_LOAD + ' cases in a ' + R_CAP + '-case van is <b>' + R_FILL + '%</b>. Empty space is paid for but earns nothing.', run: function (a) {
        kr.paint(a, R_MAPK + ' fh fcap fbar ft'); kr.wires(a, 'wb'); a.move(kr.id('ft'), 486, 134);
      }, wait: 3800 },
      { line: N7.at('cons'), say: '<b>Consolidation</b>: two trucks to the same area at ' + R_CONS[0] + '% and ' + R_CONS[1] + '% become one truck at <b>' + R_CONST + '%</b>.', run: function (a) {
        kr.paint(a, R_MAPK + ' fh fcap fbar ft ch cc0 cb0 cc1 cb1 cx'); kr.wires(a, 'wb'); a.move(kr.id('ft'), 486, 134);
      }, wait: 3800 },
      { line: N7.at('h4', 'func'), say: 'A TMS also chooses and <b>books carriers</b>, <b>tracks</b> shipments and <b>checks freight bills</b> against agreed rates.', run: function (a) {
        kr.paint(a, R_MAPK + ' fn'); kr.wires(a, 'wb');
      }, wait: 3800 },
      { line: N7.at('real'), say: 'Plans meet <b>real roads</b>: traffic, parking, driver hours. Good teams let drivers report what the map does not know.', run: function (a) {
        kr.paint(a, R_MAPK + ' rl'); kr.wires(a, 'wb');
      }, wait: 3800 },
      { line: N7.at('take'), say: 'Shorter routes and fuller vehicles cut <b>cost, CO₂ and driver hours</b> at the same time.', run: function (a) {
        kr.paint(a, R_MAPK + ' ft moral'); kr.wires(a, 'wb'); a.move(kr.id('ft'), 486, 60);
      }, wait: 3400 }
    ]
  });

  /* ======================= 8. Inventory accuracy and cycle counting ======================= */
  var N8 = notes('lg-inventory-accuracy', [
    ['h', '# Inventory accuracy'],
    ['rec', 'The WMS record says what should be in each location'],
    ['count', 'A count checks what is really there'],
    ['b1', ''],
    ['h2', '# Measure by location'],
    ['acc', 'Location accuracy = locations matching ÷ locations counted'],
    ['units', 'Unit totals can balance while locations are wrong'],
    ['b2', ''],
    ['h3', '# Root causes'],
    ['cause', 'Unscanned moves, wrong put-away, mis-picks, damage, theft'],
    ['fix', 'Fix the process, then correct the record with a reason code'],
    ['b3', ''],
    ['h4', '# Cycle counting'],
    ['abc', 'Count a few locations every day; A items most often'],
    ['vs', 'Instead of closing the site for one big yearly stocktake']
  ]);
  /* [location, SKU, system qty, counted qty] */
  var C_LOC = [
    ['A-01-1', 'TEA-500', 24, 24], ['A-01-2', 'GRN-500', 30, 25], ['A-01-3', 'COF-250', 36, 36], ['A-01-4', 'RICE-2K', 10, 10],
    ['A-02-1', 'MISO-1K', 18, 18], ['A-02-2', 'SOY-1L', 30, 30], ['A-02-3', 'NORI-10', 50, 50], ['A-02-4', 'UDON-5', 40, 40],
    ['B-02-1', 'GRN-500', 20, 25], ['B-02-2', 'SALT-1K', 12, 12], ['B-02-3', 'TEA-350', 22, 22], ['B-02-4', 'MIRIN', 16, 16]
  ];
  var C_BAD = C_LOC.map(function (r, k) { return r[2] !== r[3] ? k : -1; }).filter(function (k) { return k >= 0; });
  var C_OK = C_LOC.length - C_BAD.length, C_PCT = (100 * C_OK / C_LOC.length).toFixed(1);
  var C_SKU = 'GRN-500';
  var C_SYS = sum(C_LOC.filter(function (r) { return r[1] === C_SKU; }).map(function (r) { return r[2]; }));
  var C_CNT = sum(C_LOC.filter(function (r) { return r[1] === C_SKU; }).map(function (r) { return r[3]; }));
  /* cycle count plan: [class, locations, counts per year] */
  var C_PLAN = [['A', 200, 12, 'amber'], ['B', 600, 4, 'blue'], ['C', 1200, 1, 'gray']];
  var C_YEAR = sum(C_PLAN.map(function (p) { return p[1] * p[2]; })), C_DAYS = 250, C_DAY = C_YEAR / C_DAYS;
  if (C_BAD.join() !== '1,8' || C_PCT !== '83.3' || C_SYS !== 50 || C_CNT !== 50 || C_YEAR !== 6000 || C_DAY !== 24) throw new Error('lg-inventory-accuracy: data drifted');
  var ki = kit('i');
  var iX = function (k) { return 20 + (k % 4) * 112; }, iY = function (k) { return 44 + Math.floor(k / 4) * 92; };
  var I_CELLS = C_LOC.map(function (r, k) { return 'c' + k; }).join(' ');
  /* mode: 'sys' | 'count' | 'fixed' */
  var iCells = function (a, mode) {
    C_LOC.forEach(function (r, k) {
      var bad = r[2] !== r[3];
      var body = '<b>' + r[0] + '</b><small>' + r[1] + '</small>' +
        (mode === 'sys' ? '<small>System ' + r[2] + '</small>' : mode === 'count' ? '<small>' + r[2] + ' → ' + r[3] + (bad ? ' ✗' : ' ✓') + '</small>' : '<small>' + r[3] + ' ✓</small>');
      a.text(ki.id('c' + k), body);
      ki.tone(a, 'c' + k, mode === 'count' ? (bad ? 'red' : 'green') : mode === 'fixed' ? 'green' : 'blue');
    });
  };
  /* the unscanned move: a token flies from A-01-2 to B-02-1 and stays there */
  var iMove = function (a) {
    a.move(ki.id('mvt'), iX(1) + 40, iY(1) + 26);
    a.later(300, function () { a.move(ki.id('mvt'), iX(8) + 50, iY(8) - 14); });
  };
  S.push({
    level: 'adv', id: 'lg-inventory-accuracy', title: 'Inventory Accuracy and Cycle Counting', pillar: 'Inventory', file: 'accuracy.md',
    tag: 'Count <b>by location</b>, find the <b>root cause</b>, and count a little every day.',
    code: N8.code,
    html: C_LOC.map(function (r, k) { return ki.box('c' + k, iX(k), iY(k), '', { w: 104, h: 80, cls: 'lga-node blue' }); }).join('') +
      ki.box('mvt', iX(8) + 50, iY(8) - 14, '5 ctn', { w: 62, h: 28, cls: 'lga-tok red' }) +
      ki.box('acc', 470, 50, hd('Location accuracy') + '<div class="lga-big">' + C_PCT + '%</div>' + li(C_OK + ' of ' + C_LOC.length + ' locations match'), { w: 310, cls: 'card red lga-card' }) +
      ki.box('units', 470, 200, hd('Units of ' + C_SKU) + li('System ' + C_SYS + ' · counted ' + C_CNT + ' → <b>0 difference</b>') + li('Yet 2 locations are wrong: 5 cases moved without a scan', 'bad'), { w: 310, cls: 'card amber lga-card' }) +
      ki.box('cause', 470, 50, hd('Root causes') + li('<b>Unscanned move</b> ← this case', 'bad') + li('Wrong put-away location') + li('Mis-pick (wrong item or qty)') + li('Damage not recorded') + li('Theft or loss (shrink)'), { w: 310, cls: 'card amber lga-card' }) +
      ki.box('fix', 470, 50, hd('Fix') + li('Moves only by RF task: <b>scan from, scan to</b>', 'ok') + li('Correct the 2 records with a <b>reason code</b>', 'ok') + li('Recount next week: <b>' + C_LOC.length + ' / ' + C_LOC.length + '</b>', 'ok'), { w: 310, cls: 'card green lga-card' }) +
      ki.box('ph', 20, 50, 'ABC cycle count plan · counts per year', { w: 440, cls: 'lga-cap' }) +
      C_PLAN.map(function (p, k) {
        return ki.box('pl' + k, 20, 90 + k * 70, '<b>' + p[0] + '</b>: ' + num(p[1]) + ' locations × ' + p[2] + '/year', { w: 230, h: 50, cls: 'lga-blab' }) +
          ki.box('pb' + k, 260, 90 + k * 70, '<span>' + num(p[1] * p[2]) + '</span>', { w: Math.round(p[1] * p[2] / 15), h: 50, cls: 'lga-bar ' + p[3] });
      }).join('') +
      ki.box('pt', 20, 300, num(C_YEAR) + ' counts ÷ ' + C_DAYS + ' working days = <b>' + C_DAY + ' locations a day</b>', { w: 440, cls: 'lga-tag green' }) +
      ki.box('vs', 470, 50, hd('Versus a yearly stocktake') + li('No closing the site for a weekend', 'ok') + li('Errors found in weeks, not a year later', 'ok') + li('Fast movers checked every month', 'ok'), { w: 310, cls: 'card blue lga-card' }) +
      ki.moral('Fix the process, not just the number'),
    steps: [
      { line: N8.at('h', 'rec'), say: 'The WMS <b>record</b> says what should be in each of these ' + C_LOC.length + ' locations.', run: function (a) {
        ki.paint(a, I_CELLS); iCells(a, 'sys');
      }, wait: 3200 },
      { line: N8.at('count'), say: 'A counter checks each location <b>blind</b> (without seeing the record) and enters what is really there.', run: function (a) {
        ki.paint(a, I_CELLS); iCells(a, 'count');
      }, wait: 3600 },
      { line: N8.at('h2', 'acc'), say: '<b>' + C_OK + ' of ' + C_LOC.length + '</b> locations match, so location accuracy is <b>' + C_PCT + '%</b>. Many sites aim for 99% or more.', run: function (a) {
        ki.paint(a, I_CELLS + ' acc'); iCells(a, 'count');
      }, wait: 3800 },
      { line: N8.at('units'), say: 'Look at ' + C_SKU + ' in total: system ' + C_SYS + ', counted ' + C_CNT + '. <b>Units balance</b>, but both locations are wrong.', run: function (a) {
        ki.paint(a, I_CELLS + ' units mvt'); iMove(a); iCells(a, 'count');
      }, wait: 4000 },
      { line: N8.at('h3', 'cause'), say: 'Ask <b>why</b>. Here someone moved 5 cases from A-01-2 to B-02-1 <b>without scanning</b>.', run: function (a) {
        ki.paint(a, I_CELLS + ' cause mvt'); iMove(a); iCells(a, 'count');
      }, wait: 3800 },
      { line: N8.at('fix'), say: 'Fix the <b>process</b> (moves only by RF task), then correct the record with a reason code. The recount is clean.', run: function (a) {
        ki.paint(a, I_CELLS + ' fix'); iCells(a, 'fixed');
      }, wait: 3800 },
      { line: N8.at('h4', 'abc'), say: '<b>Cycle counting</b>: count A locations monthly, B quarterly, C yearly. That is <b>' + C_DAY + ' locations a day</b>.', run: function (a) {
        ki.paint(a, 'ph pl0 pl1 pl2 pb0 pb1 pb2 pt'); ki.wires(a, '');
      }, wait: 3800 },
      { line: N8.at('vs'), say: 'Compared with one yearly <b>stocktake</b> (棚卸), errors surface in weeks and the site never has to close.', run: function (a) {
        ki.paint(a, 'ph pl0 pl1 pl2 pb0 pb1 pb2 pt vs'); ki.wires(a, '');
      }, wait: 3600 },
      { line: N8.at('fix', 'abc'), say: 'Accuracy is a <b>process result</b>: count a little every day and fix each cause you find.', run: function (a) {
        ki.paint(a, 'ph pl0 pl1 pl2 pb0 pb1 pb2 pt vs moral'); ki.wires(a, '');
      }, wait: 3400 }
    ]
  });

  /* ======================= 9. Automation, AI and operational risk ======================= */
  var N9 = notes('lg-automation-ai', [
    ['h', '# Where automation fits'],
    ['map', 'Each flow has machines that can help'],
    ['amr', 'AMR goods-to-person: shelves come to the picker'],
    ['case', 'Business case: payback = investment ÷ yearly net saving'],
    ['b1', ''],
    ['h2', '# AI use cases'],
    ['fc', 'Forecast orders → plan staff for each day'],
    ['more', 'Slotting, ETA prediction, image checks for damage'],
    ['b2', ''],
    ['h3', '# Risks'],
    ['spof', 'Single point of failure: plan a manual fallback'],
    ['peak', 'Peak season: size for the peak or plan overflow'],
    ['safe', 'Safety and rules: people near robots, forklifts, hazardous goods'],
    ['data', 'Robots and AI need clean data: sizes, weights, locations'],
    ['b3', ''],
    ['take', 'Automate a stable process, not a broken one']
  ]);
  var X_FLOW = [['Receive', 'Dimension scanner'], ['Put-away', 'Automated storage'], ['Pick', 'AMR goods-to-person'], ['Pack', 'Auto-bagging'], ['Ship', 'Parcel sorter']];
  var X_AI = ['Labour forecast', 'Slotting', 'ETA prediction', 'Damage check'];
  var X_RATE = [120, 280];                                         /* lines/h: manual batch vs AMR pilot */
  var X_INV = 120, X_FTE = 12, X_WAGE = 4.5, X_MAINT = 9;          /* ¥ million */
  var X_SAVE = X_FTE * X_WAGE, X_NET = X_SAVE - X_MAINT, X_PAY = (X_INV / X_NET).toFixed(1);
  var X_CUM = [0, 1, 2, 3, 4].map(function (y) { return y * X_NET - X_INV; });
  var X_FC = [5200, 4800, 6100, 5500, 7000], X_ACT = [5000, 5000, 6000, 5800, 7200], X_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  var X_ERR = (100 * sum(X_FC.map(function (f, k) { return Math.abs(f - X_ACT[k]) / X_ACT[k]; })) / X_FC.length).toFixed(1);
  var X_LPO = 3, X_STAFF = Math.ceil(X_FC[2] * X_LPO / X_RATE[0] / 8);
  var X_UP = 100, X_DOWN = 40, X_CAPD = 8000, X_PEAK = 12000;
  if (X_SAVE !== 54 || X_NET !== 45 || X_PAY !== '2.7' || X_CUM.join() !== '-120,-75,-30,15,60' || X_ERR !== '3.5' || X_STAFF !== 20) throw new Error('lg-automation-ai: data drifted');
  var kx = kit('x');
  var X_FLOWK = 'f0 f1 f2 f3 f4';
  var X_CH = 'a0 a1 a2 a3 a4';
  S.push({
    level: 'adv', id: 'lg-automation-ai', title: 'Automation, AI and Operational Risk', pillar: 'Digital & AI', file: 'automation.md',
    tag: 'Robots and AI pay off on a <b>stable, measured process</b>, with a plan for when they stop.',
    code: N9.code,
    html: X_FLOW.map(function (f, k) {
        return kx.box('f' + k, 20 + k * 154, 44, '<b>' + f[0] + '</b>', { w: 144, h: 40, cls: 'lga-node blue' }) +
          kx.box('a' + k, 20 + k * 154, 92, f[1], { w: 144, cls: 'lga-tag purple' });
      }).join('') +
      X_AI.map(function (n, k) { return kx.box('ai' + k, 20 + k * 192, 160, '🤖 ' + n, { w: 182, cls: 'lga-tag green' }); }).join('') +
      kx.box('amr', 20, 210, hd('AMR pilot at Hikari') + li('Robots carry shelves to a fixed pick station; pickers <b>stop walking</b>.') + li('Pilot: <b>' + X_RATE[0] + ' → ' + X_RATE[1] + ' lines/h</b>. Vendor claims vary, so test on your own orders.'), { w: 440, cls: 'card purple lga-card' }) +
      kx.box('shelf', 520, 230, '🗄️ Shelf', { w: 90, h: 34, cls: 'lga-tok amber' }) +
      kx.box('stn', 660, 300, '<b>Pick station</b>', { w: 120, h: 50, cls: 'lga-node green' }) +
      kx.box('bc', 20, 44, hd('Business case (¥ million)') +
        '<div class="field"><i>Investment</i><b>' + X_INV + '</b></div><div class="field"><i>Labour saved: ' + X_FTE + ' people × ' + X_WAGE + '</i><b>' + X_SAVE + ' / year</b></div>' +
        '<div class="field"><i>Maintenance</i><b>−' + X_MAINT + ' / year</b></div><div class="field"><i><b>Payback</b> = ' + X_INV + ' ÷ ' + X_NET + '</i><b>' + X_PAY + ' years</b></div>', { w: 400, cls: 'card blue lga-card' }) +
      kx.box('cumh', 440, 44, 'Cumulative cash, years 0–4', { w: 340, cls: 'lga-cap' }) +
      X_CUM.map(function (v, k) {
        var h = Math.round(Math.abs(v) * 1.1), y = v < 0 ? 230 : 230 - h;
        return kx.box('cu' + k, 450 + k * 66, y, '', { w: 50, h: h, cls: 'lga-bar ' + (v < 0 ? 'red' : 'green') }) +
          kx.box('cv' + k, 440 + k * 66, v < 0 ? y + h + 4 : y - 20, String(v), { w: 70, cls: 'lga-ax lga-c' });
      }).join('') +
      kx.box('fch', 20, 44, 'Orders per day: forecast vs actual', { w: 440, cls: 'lga-cap' }) +
      X_FC.map(function (f, k) {
        return kx.box('ff' + k, 30 + k * 86, 330 - Math.round(f / 30), '', { w: 32, h: Math.round(f / 30), cls: 'lga-bar purple' }) +
          kx.box('fa' + k, 64 + k * 86, 330 - Math.round(X_ACT[k] / 30), '', { w: 32, h: Math.round(X_ACT[k] / 30), cls: 'lga-bar gray' }) +
          kx.box('fd' + k, 30 + k * 86, 336, X_DAYS[k], { w: 66, cls: 'lga-ax lga-c' });
      }).join('') +
      kx.box('fct', 470, 80, hd('Labour plan') + li('Average forecast error: <b>' + X_ERR + '%</b>') + li('Wednesday: ' + num(X_FC[2]) + ' orders × ' + X_LPO + ' lines ÷ ' + X_RATE[0] + ' lines/h ÷ 8 h → <b>' + X_STAFF + ' pickers</b>') + li('Purple = forecast, gray = actual'), { w: 310, cls: 'card purple lga-card' }) +
      kx.box('more', 470, 230, hd('Other AI uses') + li('<b>Slotting</b>: re-rank locations weekly') + li('<b>ETA</b>: predict delivery time from traffic and history') + li('<b>Images</b>: spot damaged cartons at receiving'), { w: 310, cls: 'card green lga-card' }) +
      kx.box('uh', 20, 190, 'Throughput when the robots stop', { w: 440, cls: 'lga-cap' }) +
      kx.box('u0', 20, 222, '<span>Normal ' + X_UP + '%</span>', { w: X_UP * 4, h: 40, cls: 'lga-bar green' }) +
      kx.box('u1', 20, 272, '<span>Manual fallback ' + X_DOWN + '%</span>', { w: X_DOWN * 4, h: 40, cls: 'lga-bar red' }) +
      kx.box('spof', 470, 190, hd('Plan for failure') + li('Manual fallback process, trained') + li('Spare parts on site, vendor response time in the contract') + li('Batteries, network, software updates'), { w: 310, cls: 'card red lga-card' }) +
      kx.box('peak', 20, 190, hd('Peak season') + li('Robot capacity <b>' + num(X_CAPD) + '</b> orders/day; year-end peak <b>' + num(X_PEAK) + '</b>.') + li('Plan a manual overflow area and temp staff for the extra <b>' + num(X_PEAK - X_CAPD) + '</b>.'), { w: 440, cls: 'card amber lga-card' }) +
      kx.box('safe', 470, 190, hd('Safety and rules (Japan, as of 2026)') + li('Separate robot zones from people') + li('Forklifts of 1 t or more need a skill course licence') + li('Hazardous goods (危険物) storage is regulated') + li('General education, not legal advice'), { w: 310, cls: 'card red lga-card' }) +
      kx.box('data', 20, 190, hd('Data first') + li('Robots need each item’s <b>size and weight</b>; AI needs clean history.') + li('Fix master data and scanning <b>before</b> automating.', 'ok'), { w: 440, cls: 'card blue lga-card' }) +
      kx.moral('Automate a stable process, not a broken one'),
    steps: [
      { line: N9.at('h', 'map'), say: 'Every flow has machines that can help, and <b>AI</b> helps plan them. None of them fixes a messy process on its own.', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' ai0 ai1 ai2 ai3'); kx.mark(a, X_FLOWK, '', 'lga-on');
      }, wait: 3800 },
      { line: N9.at('amr'), say: '<b>Goods-to-person</b>: mobile robots (AMRs) bring shelves to the picker. In the fictional pilot the rate went from ' + X_RATE[0] + ' to <b>' + X_RATE[1] + '</b> lines an hour.', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' amr shelf stn'); kx.mark(a, X_FLOWK, 'f2', 'lga-on'); a.move(kx.id('shelf'), 520, 230);
        a.later(400, function () { a.move(kx.id('shelf'), 675, 250); });
      }, wait: 4000 },
      { line: N9.at('case'), say: 'The business case: ¥' + X_INV + 'M invested, ¥' + X_NET + 'M saved a year after maintenance. <b>Payback ' + X_PAY + ' years</b>.', run: function (a) {
        kx.paint(a, 'bc cumh cu0 cu1 cu2 cu3 cu4 cv0 cv1 cv2 cv3 cv4');
      }, wait: 4000 },
      { line: N9.at('h2', 'fc'), say: 'AI can <b>forecast orders</b> so the site plans staff per day. Here the average error is <b>' + X_ERR + '%</b>: Wednesday needs ' + X_STAFF + ' pickers.', run: function (a) {
        kx.paint(a, 'fch ff0 ff1 ff2 ff3 ff4 fa0 fa1 fa2 fa3 fa4 fd0 fd1 fd2 fd3 fd4 fct');
      }, wait: 4200 },
      { line: N9.at('more'), say: 'Other useful AI: <b>slotting</b>, delivery <b>ETAs</b>, and <b>image checks</b> for damage. Each needs a clear measure of success.', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' ai0 ai1 ai2 ai3 more'); kx.mark(a, X_FLOWK, '', 'lga-on');
      }, wait: 3800 },
      { line: N9.at('h3', 'spof'), say: 'Risk: a robot system is a <b>single point of failure</b>. If it stops, a manual fallback may give only <b>' + X_DOWN + '%</b> of normal output.', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' uh u0 u1 spof'); kx.mark(a, X_FLOWK, 'f2', 'lga-on');
      }, wait: 4000 },
      { line: N9.at('peak'), say: 'Risk: <b>peak season</b>. Machines sized for an average day need an overflow plan for the year-end peak.', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' peak'); kx.mark(a, X_FLOWK, '', 'lga-on');
      }, wait: 3800 },
      { line: N9.at('safe'), say: '<b>Safety and rules</b>: keep people and robots apart, license forklift drivers, follow hazardous-goods storage rules.', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' peak safe'); kx.mark(a, X_FLOWK, '', 'lga-on');
      }, wait: 3800 },
      { line: N9.at('data', 'take'), say: 'Robots and AI run on <b>data</b>. Clean master data and scanning first, then automate a <b>stable process</b>.', run: function (a) {
        kx.paint(a, X_FLOWK + ' ' + X_CH + ' data moral'); kx.mark(a, X_FLOWK, X_FLOWK, 'lga-on');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lg-tms-routing': {
      facts: [
        ['TMS (輸配送管理システム)', 'Plans and executes transport: loads, routes, carriers, tracking and freight bills.'],
        ['VRP', 'Vehicle routing problem: choose stops per vehicle and their order; solved with heuristics.'],
        ['Time window', 'The period in which a stop accepts deliveries.'],
        ['Fill rate (積載率)', 'Load used ÷ vehicle capacity, by weight, volume or pallets.'],
        ['Tendering', 'Offering a load to a carrier, who accepts or rejects at the agreed rate.']
      ],
      pitfalls: [
        'Optimising distance only and missing time windows, so customers refuse late deliveries.',
        'Measuring fill rate by weight for light, bulky goods: the van is full by volume first.',
        'Ignoring driver feedback: the plan sends vans down roads they cannot use.'
      ],
      uses: [
        'Daily route planning for a delivery fleet.',
        'Choosing carriers per lane by cost and on-time record.',
        'Auditing freight invoices against contract rates.'
      ],
      interview: [
        { q: 'How would you raise truck fill rate?', a: 'Consolidate orders to the same area or day, use the right vehicle size, agree delivery days with customers, pallet and stack better, and share loads with other shippers on the same lanes.' },
        { q: 'Why can’t routing be solved perfectly every morning?', a: 'The number of possible stop orders grows explosively. Engines use heuristics that find very good routes quickly, and real-world changes (traffic, cancellations) need re-planning anyway.' }
      ]
    },
    'lg-inventory-accuracy': {
      facts: [
        ['Location accuracy', 'Share of counted locations where SKU and quantity both match the record.'],
        ['Cycle count (循環棚卸)', 'Counting a small set of locations every day instead of all at once.'],
        ['Blind count', 'The counter does not see the expected quantity, so they cannot just confirm it.'],
        ['Reason code', 'Why a stock adjustment was made (damage, found, lost, count error).'],
        ['Shrink', 'Stock lost to theft, damage or errors.']
      ],
      pitfalls: [
        'Reporting only unit or value accuracy: swaps between locations hide inside balanced totals.',
        'Adjusting the record without finding the cause: the same error returns next week.',
        'Letting counters see the expected quantity: counts become confirmations.'
      ],
      uses: [
        'Setting up a daily cycle-count plan in the WMS.',
        'Weekly root-cause review of stock adjustments.',
        'Showing auditors that stock records are reliable without a full stocktake.'
      ],
      interview: [
        { q: 'Why measure inventory accuracy by location?', a: 'Pickers go to locations. If the stock is in the wrong place, the order still fails, even when the total units for the SKU are right.' },
        { q: 'How does ABC cycle counting work?', a: 'Rank SKUs or locations by activity or value. Count A items often (for example monthly), B less, C once a year, so effort goes where errors hurt most.' }
      ]
    },
    'lg-automation-ai': {
      facts: [
        ['AMR', 'Autonomous mobile robot: moves shelves, totes or carts without fixed tracks.'],
        ['Goods-to-person (GTP)', 'Stock comes to a fixed station instead of pickers walking to stock.'],
        ['AS/RS', 'Automated storage and retrieval system: cranes or shuttles in high-density racks.'],
        ['Payback period', 'Investment ÷ yearly net saving; a quick first test of a business case.'],
        ['Forecast error (MAPE)', 'Average of |forecast − actual| ÷ actual; lower is better.']
      ],
      pitfalls: [
        'Automating a process with poor master data: robots stop on unknown sizes and weights.',
        'Sizing machines for the average day and having no plan for the peak.',
        'Counting labour savings that never happen because the people are not redeployed.'
      ],
      uses: [
        'Building the business case for goods-to-person robots.',
        'Planning daily staff from an order forecast.',
        'Designing a manual fallback before go-live.'
      ],
      interview: [
        { q: 'What would you check before buying warehouse robots?', a: 'Order profile and growth, current productivity, master data quality, peak versus average volume, building constraints, fallback and support, and a payback based on your own pilot numbers.' },
        { q: 'Give one realistic AI use case in a warehouse.', a: 'Forecasting daily order volume to plan staff. It uses data the site already has, its value is easy to measure (overtime, idle time), and people stay in control of the final plan.' }
      ]
    }
  });
})();
