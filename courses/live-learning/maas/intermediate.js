/* Mobility & MaaS track: Intermediate lessons (level 'mid'): how dispatch matches a ride, the parts of a MaaS
 * platform (planner, booking, payment, settlement, data), and fleet KPIs with break-even utilisation.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared) + intermediate.css; every class and id starts with tmaas-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−' : '') + '¥' + Math.abs(Math.round(n)).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="tmaas-li' + (c ? ' tmaas-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
  /* one lesson's stage kit: every id is tmaas-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'tmaas-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral tmaas-moral hidden' }); },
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
  var list = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
  var S = [];


  /* ======================= 1. Matching a ride: dispatch and ETA ======================= */
  var N1 = notes('maas-dispatch', [
    ['h', '# The life of one ride'],
    ['req', '1 · Request: the rider sets pickup and drop-off; the app quotes a fare'],
    ['match', '2 · Match: dispatch picks a driver by ETA, not by straight-line distance'],
    ['pick', '3 · Pickup: the driver drives to the rider; the wait is the pickup ETA'],
    ['trip', '4 · Trip: the GPS trace records route, distance and time'],
    ['pay', '5 · Pay and rate: card charged, driver paid, both sides rate'],
    ['b1', ''],
    ['h2', '# Why ETA beats distance'],
    ['eta', 'Rivers, one-way streets and traffic change the real drive time'],
    ['b2', ''],
    ['h3', '# Batch matching'],
    ['batch', 'Collect requests for a few seconds, then match everyone together'],
    ['b3', ''],
    ['h4', '# Dispatch KPIs'],
    ['kpi', 'Pickup ETA, match rate, cancellations, driver idle time']
  ]);
  /* cars: [name, straight-line km, ETA min, x, y] */
  var DP_CAR = [['A', 0.8, 9, 196, 120], ['B', 1.9, 4, 410, 300], ['C', 1.4, 6, 400, 44]];
  var DP_FARE = 1900, DP_DRV = DP_FARE * 0.75;
  var DP_NEAR = 0, DP_BEST = 0;
  DP_CAR.forEach(function (c, k) { if (c[1] < DP_CAR[DP_NEAR][1]) DP_NEAR = k; if (c[2] < DP_CAR[DP_BEST][2]) DP_BEST = k; });
  /* batch matching: ETA minutes, rows = riders R1, R2; columns = cars X, Y */
  var DP_M = [[4, 5], [6, 11]];
  var DP_GREEDY = DP_M[0][0] + DP_M[1][1], DP_BATCH = DP_M[0][1] + DP_M[1][0];
  if (DP_NEAR !== 0 || DP_BEST !== 1 || DP_DRV !== 1425 || DP_GREEDY !== 15 || DP_BATCH !== 11) throw new Error('maas-dispatch: data drifted');
  var k1 = kit('dp');
  var DP_RX = 330, DP_RY = 170, DP_DX = 52, DP_DY = 60;
  var DP_MAP = 'map riv brg rid';
  var DP_CARS = list('c', 3);
  var dpCars = function (a, done) {
    DP_CAR.forEach(function (c, k) { a.move(k1.id('c' + k), c[3], c[4]); });
    if (done === 'pick') a.move(k1.id('c1'), DP_RX + 30, DP_RY - 2);
    if (done === 'trip') a.move(k1.id('c1'), DP_DX + 30, DP_DY - 2);
  };
  var dpMark = function (a, near, best) {
    DP_CAR.forEach(function (c, k) {
      k1.tone(a, 'c' + k, k === best ? 'green' : k === near ? 'red' : 'amber');
    });
  };
  var dpCard = function (a, title, rows) { a.text(k1.id('info'), hd(title) + rows); };
  var dpTable = function (eta) {
    return '<table class="tmaas-tbl"><tr><th>Car</th><th class="tmaas-n">Straight line</th><th class="tmaas-n">Drive time (ETA)</th></tr>' +
      DP_CAR.map(function (c, k) {
        return '<tr class="' + (eta && k === DP_BEST ? 'tmaas-ok' : !eta && k === DP_NEAR ? 'tmaas-hi' : '') + '"><td>' + c[0] + '</td><td class="tmaas-n">' + c[1] + ' km</td><td class="tmaas-n">' + (eta ? c[2] + ' min' : '?') + '</td></tr>';
      }).join('') + '</table>';
  };
  S.push({
    level: 'mid', id: 'maas-dispatch', title: 'Matching a Ride: Dispatch and ETA', pillar: 'Operations', file: 'dispatch.md',
    tag: 'Dispatch matches a rider with the driver who can arrive <b>soonest</b>, which is not always the <b>nearest</b>.',
    code: N1.code,
    html: k1.box('map', 16, 20, '', { w: 470, h: 360, cls: 'tmaas-map' }) +
      k1.box('riv', 250, 20, '', { w: 30, h: 360, cls: 'tmaas-river' }) +
      k1.box('brg', 238, 318, '', { w: 54, h: 26, cls: 'tmaas-bridge' }) +
      k1.box('rid', DP_RX, DP_RY, '🙋', { w: 30, h: 30, cls: 'tmaas-dot blue' }) +
      k1.box('dst', DP_DX, DP_DY, '🏁', { w: 30, h: 30, cls: 'tmaas-dot green' }) +
      DP_CAR.map(function (c, k) { return k1.box('c' + k, c[3], c[4], '🚗 ' + c[0], { w: 54, h: 28, cls: 'tmaas-tok amber' }); }).join('') +
      k1.box('lb', 292, 350, 'Only bridge', { w: 120, cls: 'tmaas-ax' }) +
      k1.box('info', 504, 20, '', { w: 280, cls: 'card tmaas-card blue' }) +
      k1.box('bt', 504, 20, '', { w: 280, cls: 'card tmaas-card purple' }) +
      k1.moral('Match by arrival time, and match many riders at once'),
    steps: [
      { line: N1.at('h', 'req'), say: 'A rider sets a pickup and a drop-off. Before any driver is found, the app <b>quotes a fare</b> of ' + yen(DP_FARE) + '.', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info'); dpCars(a, '');
        dpCard(a, '1 · Request', fld('Pickup', 'by the river, east side') + fld('Drop-off', 'old town, west side') + fld('Quoted fare', yen(DP_FARE)));
      }, wait: 3600 },
      { line: N1.at('match'), say: 'Three cars are free nearby. Dispatch must pick one in a second or two, so it compares them on the map.', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info lb ' + DP_CARS); dpCars(a, ''); dpMark(a, -1, -1);
        dpCard(a, '2 · Match: three free cars', dpTable(false));
      }, wait: 3600 },
      { line: N1.at('match', 'eta'), say: 'Car <b>A</b> is only ' + DP_CAR[0][1] + ' km away in a straight line, but it is on the <b>other side of the river</b>.', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info lb ' + DP_CARS); dpCars(a, ''); dpMark(a, DP_NEAR, -1);
        dpCard(a, '2 · Nearest is not fastest', dpTable(false) + li('To reach the rider, A must drive down to the <b>only bridge</b> and back up.'));
      }, wait: 3800 },
      { line: N1.at('match', 'eta'), say: 'The routing engine turns each car into a <b>drive time</b>. Car <b>B</b> arrives in ' + DP_CAR[1][2] + ' minutes, so B gets the ride.', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info lb ' + DP_CARS); dpCars(a, ''); dpMark(a, DP_NEAR, DP_BEST);
        dpCard(a, '2 · Match by ETA', dpTable(true) + li('ETA = estimated time of arrival, from a road map plus live traffic.', 'ok'));
      }, wait: 4000 },
      { line: N1.at('pick'), say: 'B drives to the pickup. The rider’s wait is the <b>pickup ETA</b>: ' + DP_CAR[1][2] + ' minutes, the number riders watch most.', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info c1'); dpCars(a, 'pick'); dpMark(a, -1, DP_BEST);
        dpCard(a, '3 · Pickup', fld('Driver', 'car B') + fld('Pickup ETA', DP_CAR[1][2] + ' min') + li('If the wait is long, riders <b>cancel</b>, and the driver drove for nothing.'));
      }, wait: 3800 },
      { line: N1.at('trip'), say: 'During the trip the app records a <b>GPS trace</b>: route, distance and time. It is the evidence for the fare and for any complaint.', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info c1'); dpMark(a, -1, DP_BEST);
        if (a.instant) dpCars(a, 'trip');
        else { a.move(k1.id('c1'), 262, 316); a.later(1200, function () { a.move(k1.id('c1'), DP_DX + 30, DP_DY - 2); }); }
        dpCard(a, '4 · Trip', fld('Route', 'over the bridge to old town') + fld('Recorded', 'GPS points every few seconds') + li('The trace also trains future ETAs.'));
      }, wait: 4000 },
      { line: N1.at('pay'), say: 'At drop-off the card is charged, the driver earns <b>' + yen(DP_DRV) + '</b> (75%), and both sides <b>rate</b> each other.', run: function (a) {
        k1.paint(a, DP_MAP + ' dst info c1'); dpCars(a, 'trip'); dpMark(a, -1, DP_BEST);
        dpCard(a, '5 · Pay and rate', fld('Rider pays', yen(DP_FARE)) + fld('Driver earns', yen(DP_DRV)) + fld('Platform keeps', yen(DP_FARE - DP_DRV)) + li('Ratings help keep quality high on both sides.'));
      }, wait: 3800 },
      { line: N1.at('h3', 'batch'), say: 'At busy times, matching one by one wastes time. With two riders and two cars, <b>first come</b> gives ' + DP_GREEDY + ' minutes of waiting in total.', run: function (a) {
        k1.paint(a, 'bt'); dpCars(a, '');
        a.text(k1.id('bt'), hd('Two riders, two cars (ETA in min)') +
          '<table class="tmaas-tbl"><tr><th></th><th class="tmaas-n">Car X</th><th class="tmaas-n">Car Y</th></tr>' +
          '<tr><td>Rider 1</td><td class="tmaas-n"><b>' + DP_M[0][0] + '</b></td><td class="tmaas-n">' + DP_M[0][1] + '</td></tr>' +
          '<tr><td>Rider 2</td><td class="tmaas-n">' + DP_M[1][0] + '</td><td class="tmaas-n"><b>' + DP_M[1][1] + '</b></td></tr></table>' +
          li('First come: rider 1 grabs X (' + DP_M[0][0] + '), rider 2 is left with Y (' + DP_M[1][1] + '). Total <b>' + DP_GREEDY + ' min</b>.', 'bad'));
      }, wait: 4200 },
      { line: N1.at('batch', 'h4', 'kpi'), say: '<b>Batch matching</b> waits a few seconds and pairs everyone at once: ' + DP_M[0][1] + ' + ' + DP_M[1][0] + ' = <b>' + DP_BATCH + ' minutes</b>. Fewer long waits, fewer cancellations.', run: function (a) {
        k1.paint(a, 'bt moral'); dpCars(a, '');
        a.text(k1.id('bt'), hd('Batch: pair everyone together') +
          '<table class="tmaas-tbl"><tr><th></th><th class="tmaas-n">Car X</th><th class="tmaas-n">Car Y</th></tr>' +
          '<tr><td>Rider 1</td><td class="tmaas-n">' + DP_M[0][0] + '</td><td class="tmaas-n"><b>' + DP_M[0][1] + '</b></td></tr>' +
          '<tr><td>Rider 2</td><td class="tmaas-n"><b>' + DP_M[1][0] + '</b></td><td class="tmaas-n">' + DP_M[1][1] + '</td></tr></table>' +
          li('Total <b>' + DP_BATCH + ' min</b> instead of ' + DP_GREEDY + ' min.', 'ok') + li('KPIs: pickup ETA, match rate, cancellations, driver idle time.'));
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Inside a MaaS platform ======================= */
  var N2 = notes('maas-platform', [
    ['h', '# A MaaS platform in five parts'],
    ['app', 'Rider app → API gateway: one front door for every request'],
    ['plan', 'Journey planner: static timetables (GTFS) + live feeds'],
    ['live', 'Live data: delays (GTFS-Realtime), free bikes (GBFS), taxi ETAs'],
    ['book', 'Booking: calls each operator’s API, holds a bike, books a seat'],
    ['pay', 'Payment: one card charge for the whole trip'],
    ['settle', 'Settlement: pass each operator its share, minus the platform fee'],
    ['b1', ''],
    ['h2', '# Data and trust'],
    ['acct', 'Account and consent: personal data only for a stated purpose'],
    ['dw', 'Data warehouse: trip records → KPIs and network planning']
  ]);
  /* trip legs: [operator, fare] and the platform fee from operators */
  var PF_LEG = [['Bike share', 200], ['Rail', 280], ['Bus', 300]];
  var PF_FEE = 0.05;
  var PF_TOTAL = sum(PF_LEG.map(function (l) { return l[1]; }));
  var PF_NET = PF_LEG.map(function (l) { return l[1] * (1 - PF_FEE); });
  var PF_KEEP = PF_TOTAL - sum(PF_NET);
  if (PF_TOTAL !== 780 || PF_NET.join() !== '190,266,285' || Math.round(PF_KEEP) !== 39) throw new Error('maas-platform: data drifted');
  var k2 = kit('pf');
  var PF_SVC = [['plan', '🗺️', 'Journey planner', 'routes, times, prices'], ['book', '🎫', 'Booking', 'holds and tickets'], ['pay', '💳', 'Payment and settlement', 'charge once, pay out'], ['acct', '🔐', 'Account and consent', 'ID, purpose, retention']];
  var PF_OPS = [['rail', '🚆', 'Rail operator', 'GTFS + GTFS-RT'], ['bus', '🚌', 'Bus operator', 'GTFS + GTFS-RT'], ['bike', '🚲', 'Bike share', 'GBFS + unlock API'], ['taxi', '🚕', 'Taxi dispatch', 'ETA + booking API']];
  var PF_Y = function (k) { return 24 + k * 86; };
  var pfNode = function (r, tone) { return '<span class="tmaas-ico">' + r[1] + '</span><b>' + r[2] + '</b><small>' + r[3] + '</small>'; };
  var PF_ALLW = 'wa wg0 wg1 wg2 wg3 wf0 wf1 wf2 wb0 wb1 wb2 wp0 wp1 wp2 wd';
  var PF_BASE = 'app gw info plan book pay acct rail bus bike taxi';
  var pfInfo = function (a, title, body) { a.text(k2.id('info'), hd(title) + body); };
  var pfWire = function (k, x1, y1, x2, y2, cls) { return k2.wire(k, 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2, { cls: cls }); };
  S.push({
    level: 'mid', id: 'maas-platform', title: 'Inside a MaaS Platform', pillar: 'Systems', file: 'platform.md',
    tag: 'A MaaS app is a thin front on <b>planner, booking, payment and settlement</b> services that talk to every operator.',
    code: N2.code,
    html: svg(
        pfWire('wa', 140, 271, 166, 271, 'tmaas-wb') +
        [0, 1, 2, 3].map(function (k) { return pfWire('wg' + k, 276, 271, 316, PF_Y(k) + 34, 'tmaas-wb'); }).join('') +
        [0, 1, 2].map(function (k) { return pfWire('wf' + k, 606, PF_Y(k) + 30, 486, PF_Y(0) + 30, 'tmaas-wa'); }).join('') +
        [0, 1, 2].map(function (k) { return pfWire('wb' + k, 486, PF_Y(1) + 40, 606, PF_Y(k) + 44, 'tmaas-wg'); }).join('') +
        [0, 1, 2].map(function (k) { return pfWire('wp' + k, 486, PF_Y(2) + 34, 606, PF_Y(k) + 38, 'tmaas-wp'); }).join('') +
        pfWire('wd', 148, 306, 148, 318, 'tmaas-wl')) +
      k2.box('app', 20, 236, '<span class="tmaas-ico">📱</span><b>Rider app</b><small>one screen</small>', { w: 120, h: 70, cls: 'tmaas-node blue' }) +
      k2.box('gw', 168, 236, '<span class="tmaas-ico">🚪</span><b>API gateway</b><small>auth, limits</small>', { w: 108, h: 70, cls: 'tmaas-node gray' }) +
      PF_SVC.map(function (r, k) { return k2.box(r[0], 318, PF_Y(k), pfNode(r), { w: 168, h: 68, cls: 'tmaas-node purple' }); }).join('') +
      PF_OPS.map(function (r, k) { return k2.box(r[0], 608, PF_Y(k), pfNode(r), { w: 172, h: 68, cls: 'tmaas-node amber' }); }).join('') +
      k2.box('info', 20, 24, '', { w: 256, cls: 'card tmaas-card gray' }) +
      k2.box('dw', 20, 318, '<span class="tmaas-ico">🗄️</span><b>Data warehouse</b><small>trips → KPIs, planning</small>', { w: 256, h: 66, cls: 'tmaas-node green' }) +
      k2.moral('Data comes in from operators; money goes back out to them'),
    steps: [
      { line: N2.at('h', 'app'), say: 'Every tap in the <b>rider app</b> goes through one <b>API gateway</b>. It checks who is calling and limits abuse.', run: function (a) {
        k2.paint(a, 'app gw info'); k2.wires(a, 'wa');
        pfInfo(a, 'Front door', li('The app holds no business rules: it only shows what the services return.'));
      }, wait: 3600 },
      { line: N2.at('app'), say: 'Behind the gateway sit four services, and behind them the <b>operators</b>, each with its own systems.', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg0 wg1 wg2 wg3');
        pfInfo(a, 'Four services, four operators', li('The platform does not run trains or bikes. It <b>connects</b> to those who do.'));
      }, wait: 3800 },
      { line: N2.at('plan'), say: 'The <b>journey planner</b> reads each operator’s timetable in <b>GTFS</b>, an open format for stops, routes and times.', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg0 wf0 wf1'); k2.mark(a, 'plan rail bus', 'plan rail bus', 'tmaas-on');
        pfInfo(a, 'Static data', li('GTFS = General Transit Feed Specification: plain text files, refreshed when timetables change.'));
      }, wait: 3800 },
      { line: N2.at('live'), say: 'Live feeds add what is happening now: train delays (<b>GTFS-Realtime</b>), free bikes per dock (<b>GBFS</b>) and taxi ETAs.', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg0 wf0 wf1 wf2'); k2.mark(a, 'plan rail bus bike', 'plan rail bus bike', 'tmaas-on');
        pfInfo(a, 'Live data', li('A plan built only on timetables breaks on the first delay.') + li('Feeds are polled every few seconds to minutes.'));
        a.send(k2.id('bike'), k2.id('plan'), '12 bikes', 'amber');
      }, wait: 4000 },
      { line: N2.at('book'), say: '<b>Booking</b> calls each operator’s API: it holds a bike, reserves a bus seat and issues a ticket. If one leg fails, the others are released.', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg1 wb0 wb1 wb2'); k2.mark(a, 'plan book rail bus bike', 'book rail bus bike', 'tmaas-on');
        pfInfo(a, 'Booking', li('All legs or none: a half-booked trip is worse than no booking.'));
        a.send(k2.id('book'), k2.id('bike'), 'hold', 'green');
      }, wait: 4000 },
      { line: N2.at('pay'), say: '<b>Payment</b> charges the rider once: ' + PF_LEG.map(function (l) { return yen(l[1]); }).join(' + ') + ' = <b>' + yen(PF_TOTAL) + '</b>.', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg2'); k2.mark(a, 'plan book pay rail bus bike', 'pay', 'tmaas-on');
        pfInfo(a, 'One charge', PF_LEG.map(function (l) { return fld(l[0], yen(l[1])); }).join('') + fld('<b>Rider pays</b>', '<b>' + yen(PF_TOTAL) + '</b>'));
        a.send(k2.id('app'), k2.id('pay'), yen(PF_TOTAL), 'purple');
      }, wait: 3800 },
      { line: N2.at('settle'), say: '<b>Settlement</b> pays each operator its fare minus a ' + Math.round(PF_FEE * 100) + '% platform fee. The platform keeps <b>' + yen(PF_KEEP) + '</b> of this trip.', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wg2 wp0 wp1 wp2'); k2.mark(a, 'plan book pay rail bus bike', 'pay rail bus bike', 'tmaas-on');
        pfInfo(a, 'Settlement (5% fee)', PF_LEG.map(function (l, k) { return fld(l[0], yen(PF_NET[k])); }).join('') + fld('<b>Platform</b>', '<b>' + yen(PF_KEEP) + '</b>'));
        a.send(k2.id('pay'), k2.id('rail'), yen(PF_NET[1]), 'purple');
      }, wait: 4200 },
      { line: N2.at('h2', 'acct'), say: 'The <b>account</b> service holds identity and consent. Location data is personal data: use it only for the purpose the rider agreed to.', run: function (a) {
        k2.paint(a, PF_BASE); k2.wires(a, 'wa wg3'); k2.mark(a, 'plan book pay acct rail bus bike', 'acct', 'tmaas-on');
        pfInfo(a, 'Trust', li('Store the minimum, say why, delete on schedule.') + li('Operators get what they need for the trip, not the whole profile.'));
      }, wait: 4000 },
      { line: N2.at('dw'), say: 'Every trip lands in a <b>data warehouse</b>. From it come the KPIs, the settlement reports and the evidence to plan the network.', run: function (a) {
        k2.paint(a, PF_BASE + ' dw moral'); k2.wires(a, PF_ALLW); k2.mark(a, 'plan book pay acct rail bus bike', '', 'tmaas-on');
        pfInfo(a, 'The whole picture', li('In: timetables, live feeds, bookings.') + li('Out: tickets, payouts, KPIs.'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Fleet KPIs: utilisation and cost per car ======================= */
  var N3 = notes('maas-kpis', [
    ['h', '# A car-sharing fleet in one day'],
    ['hours', 'Capacity = cars × 24 h (car-hours)'],
    ['util', 'Utilisation = booked hours ÷ car-hours'],
    ['rev', 'Revenue per car per day = booked hours × price ÷ cars'],
    ['cost', 'Cost per car per day: lease, insurance, cleaning, parking, tech'],
    ['b1', ''],
    ['h2', '# Break-even utilisation'],
    ['be', 'Cost per car per day ÷ (24 h × price per hour)'],
    ['b2', ''],
    ['h3', '# The trade-off'],
    ['trade', 'More cars → a car is closer to more people, but each car earns less'],
    ['b3', ''],
    ['h4', '# KPI set'],
    ['set', 'Utilisation, revenue per car-day, availability, damage rate, NPS']
  ]);
  var FK_CARS = 40, FK_BOOKED = 288, FK_PRICE = 900; /* ¥15 a minute */
  var FK_COST = [['Lease', 2400, 'gray'], ['Insurance', 600, 'blue'], ['Cleaning and charging', 900, 'green'], ['Parking', 1200, 'amber'], ['Tech and support', 600, 'purple']];
  var FK_CH = FK_CARS * 24, FK_UTIL = FK_BOOKED / FK_CH, FK_REV = FK_BOOKED * FK_PRICE / FK_CARS;
  var FK_CT = sum(FK_COST.map(function (c) { return c[1]; })), FK_MG = FK_REV - FK_CT;
  var FK_BE = FK_CT / (24 * FK_PRICE);
  var FK_RAIN = 0.25, FK_RREV = FK_RAIN * 24 * FK_PRICE, FK_RMG = FK_RREV - FK_CT;
  var FK_CARS2 = 50, FK_BOOKED2 = 330, FK_UTIL2 = FK_BOOKED2 / (FK_CARS2 * 24), FK_REV2 = FK_BOOKED2 * FK_PRICE / FK_CARS2, FK_MG2 = FK_REV2 - FK_CT;
  var FK_AV = [62, 74]; /* % of members with a free car within a 5-minute walk */
  var pct = function (v) { return (Math.round(v * 1000) / 10) + '%'; };
  if (FK_CH !== 960 || pct(FK_UTIL) !== '30%' || FK_REV !== 6480 || FK_CT !== 5700 || FK_MG !== 780 || pct(FK_BE) !== '26.4%' ||
      FK_RREV !== 5400 || FK_RMG !== -300 || pct(FK_UTIL2) !== '27.5%' || FK_REV2 !== 5940 || FK_MG2 !== 240) throw new Error('maas-kpis: data drifted');
  var k3 = kit('fk');
  var FK_DOTS = list('d', 50), FK_D40 = list('d', 40);
  var FK_GX = 22, FK_PX = 280, FK_MX = 340, FK_MPX = 0.062;
  var fkBusy = function (a, n, total) {
    for (var k = 0; k < 50; k++) {
      a.rm(k3.id('d' + k), 'tmaas-busy tmaas-new');
      if (k < n) a.add(k3.id('d' + k), 'tmaas-busy');
      else if (k >= 40 && k < total) a.add(k3.id('d' + k), 'tmaas-new');
    }
  };
  var fkUtil = function (a, u, label) {
    a.css(k3.id('uf'), 'width', Math.round(u * FK_PX) + 'px');
    k3.tone(a, 'uf', u >= FK_BE ? 'green' : 'red');
    a.text(k3.id('ul'), label);
  };
  var fkMoney = function (a, rev) {
    a.css(k3.id('rev'), 'width', Math.round(rev * FK_MPX) + 'px');
    a.text(k3.id('rev'), '<span>' + yen(rev) + '</span>');
  };
  var fkInfo = function (a, title, body) { a.text(k3.id('info'), hd(title) + body); };
  var FK_CX = [];
  (function () { var x = FK_MX; FK_COST.forEach(function (c) { FK_CX.push(x); x += Math.round(c[1] * FK_MPX); }); })();
  var FK_MONEY = 'rl rev cl ' + list('c', 5) + ' ct';
  S.push({
    level: 'mid', id: 'maas-kpis', title: 'Fleet KPIs: Utilisation and Cost per Car', pillar: 'KPIs', file: 'fleet-kpis.md',
    tag: 'A shared car pays for itself only above a <b>break-even utilisation</b>; adding cars helps riders but lowers it.',
    code: N3.code,
    html: k3.box('gh', 20, 16, 'Fleet: ' + FK_CARS + ' cars × 24 h = <b>' + FK_CH + ' car-hours</b>', { w: 300, cls: 'tmaas-cap' }) +
      Array.apply(null, Array(50)).map(function (_, k) {
        return k3.box('d' + k, FK_GX + (k % 10) * 28, 46 + Math.floor(k / 10) * 28, '', { w: 22, h: 22, cls: 'tmaas-car' });
      }).join('') +
      k3.box('ut', FK_GX, 222, '', { w: FK_PX, h: 30, cls: 'tmaas-track' }) +
      k3.box('uf', FK_GX, 222, '', { w: 10, h: 30, cls: 'tmaas-bar green' }) +
      k3.box('be', FK_GX + Math.round(FK_BE * FK_PX) - 1, 214, '', { w: 3, h: 46, cls: 'tmaas-mark' }) +
      k3.box('bl', FK_GX + Math.round(FK_BE * FK_PX) - 60, 264, 'break-even ' + pct(FK_BE), { w: 120, cls: 'tmaas-ax tmaas-c' }) +
      k3.box('ul', FK_GX, 194, '', { w: 300, cls: 'tmaas-cap' }) +
      k3.box('rl', FK_MX, 16, 'Revenue per car per day', { w: 300, cls: 'tmaas-cap' }) +
      k3.box('rev', FK_MX, 40, '', { w: 10, h: 34, cls: 'tmaas-bar blue' }) +
      k3.box('cl', FK_MX, 86, 'Cost per car per day · ' + yen(FK_CT), { w: 300, cls: 'tmaas-cap' }) +
      FK_COST.map(function (c, k) { return k3.box('c' + k, FK_CX[k], 110, '', { w: Math.round(c[1] * FK_MPX), h: 34, cls: 'tmaas-seg ' + c[2] }); }).join('') +
      k3.box('ct', FK_MX, 150, FK_COST.map(function (c) { return '<span class="tmaas-key ' + c[2] + '">' + c[0] + ' ' + yen(c[1]) + '</span>'; }).join(''), { w: 440, cls: 'tmaas-keys' }) +
      k3.box('info', FK_MX, 214, '', { w: 440, cls: 'card tmaas-card gray' }) +
      k3.box('tbl', FK_MX, 16, hd('KPI set for a car-sharing fleet') +
        '<table class="tmaas-tbl"><tr><th>KPI</th><th>Formula</th><th>Ours</th></tr>' +
        '<tr><td>Utilisation</td><td>booked h ÷ car-hours</td><td>' + pct(FK_UTIL) + '</td></tr>' +
        '<tr><td>Revenue per car-day</td><td>revenue ÷ cars</td><td>' + yen(FK_REV) + '</td></tr>' +
        '<tr><td>Availability</td><td>members with a car in 5 min</td><td>' + FK_AV[0] + '%</td></tr>' +
        '<tr><td>Damage rate</td><td>damage reports ÷ trips</td><td>track weekly</td></tr></table>', { w: 440, cls: 'card tmaas-card purple' }) +
      k3.moral('Know your break-even utilisation before you buy one more car'),
    steps: [
      { line: N3.at('h', 'hours'), say: 'A fleet of <b>' + FK_CARS + ' cars</b> can be rented 24 hours a day: that is <b>' + FK_CH + ' car-hours</b> of capacity each day.', run: function (a) {
        k3.paint(a, 'gh ' + FK_D40); fkBusy(a, 0, 40);
      }, wait: 3400 },
      { line: N3.at('util'), say: 'Members booked <b>' + FK_BOOKED + ' hours</b> today. Utilisation = ' + FK_BOOKED + ' ÷ ' + FK_CH + ' = <b>' + pct(FK_UTIL) + '</b>: at any moment, about 12 of 40 cars are out.', run: function (a) {
        k3.paint(a, 'gh ut uf ul ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, 'Utilisation <b>' + pct(FK_UTIL) + '</b>');
      }, wait: 4000 },
      { line: N3.at('rev'), say: 'At ¥15 a minute (' + yen(FK_PRICE) + ' an hour), the fleet earns ' + yen(FK_BOOKED * FK_PRICE) + ', or <b>' + yen(FK_REV) + ' per car per day</b>.', run: function (a) {
        k3.paint(a, 'gh ut uf ul rl rev ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, 'Utilisation <b>' + pct(FK_UTIL) + '</b>'); fkMoney(a, FK_REV);
      }, wait: 3800 },
      { line: N3.at('cost'), say: 'Each car also <b>costs</b> money every day, booked or not: lease, insurance, cleaning, parking and tech add up to <b>' + yen(FK_CT) + '</b>.', run: function (a) {
        k3.paint(a, 'gh ut uf ul ' + FK_MONEY + ' ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, 'Utilisation <b>' + pct(FK_UTIL) + '</b>'); fkMoney(a, FK_REV);
      }, wait: 4000 },
      { line: N3.at('rev', 'cost'), say: 'Revenue minus cost leaves <b>' + yen(FK_MG) + ' per car per day</b>, about ' + yen(FK_MG * FK_CARS) + ' for the fleet. Thin, but positive.', run: function (a) {
        k3.paint(a, 'gh ut uf ul info ' + FK_MONEY + ' ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, 'Utilisation <b>' + pct(FK_UTIL) + '</b>'); fkMoney(a, FK_REV);
        fkInfo(a, 'Margin per car per day', fld('Revenue', yen(FK_REV)) + fld('Cost', '−' + yen(FK_CT)) + fld('<b>Margin</b>', '<b>' + yen(FK_MG) + '</b>'));
        k3.tone(a, 'info', 'green');
      }, wait: 4000 },
      { line: N3.at('h2', 'be'), say: '<b>Break-even utilisation</b> = ' + yen(FK_CT) + ' ÷ (24 h × ' + yen(FK_PRICE) + ') = <b>' + pct(FK_BE) + '</b>. Below that line, every car loses money.', run: function (a) {
        k3.paint(a, 'gh ut uf ul be bl info ' + FK_MONEY + ' ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, 'Utilisation <b>' + pct(FK_UTIL) + '</b>'); fkMoney(a, FK_REV);
        fkInfo(a, 'Break-even', li('Cost per car-day ÷ what one fully booked day would earn.') + fld('Break-even utilisation', '<b>' + pct(FK_BE) + '</b>'));
        k3.tone(a, 'info', 'amber');
      }, wait: 4200 },
      { line: N3.at('be'), say: 'A rainy week drops utilisation to <b>' + pct(FK_RAIN) + '</b>. Revenue falls to ' + yen(FK_RREV) + ' and each car now <b>loses ' + yen(-FK_RMG) + '</b> a day.', run: function (a) {
        k3.paint(a, 'gh ut uf ul be bl info ' + FK_MONEY + ' ' + FK_D40); fkBusy(a, 10, 40); fkUtil(a, FK_RAIN, 'Rainy week: utilisation <b>' + pct(FK_RAIN) + '</b>'); fkMoney(a, FK_RREV);
        fkInfo(a, 'Below break-even', fld('Revenue', yen(FK_RREV)) + fld('Cost', '−' + yen(FK_CT)) + fld('<b>Margin</b>', '<b>' + yen(FK_RMG) + '</b>'));
        k3.tone(a, 'info', 'red');
      }, wait: 4200 },
      { line: N3.at('h3', 'trade'), say: 'Add 10 cars: more members find a car within 5 minutes (<b>' + FK_AV[0] + '% → ' + FK_AV[1] + '%</b>), but utilisation falls to ' + pct(FK_UTIL2) + ' and margin to <b>' + yen(FK_MG2) + '</b>.', run: function (a) {
        k3.paint(a, 'ut uf ul be bl info ' + FK_MONEY + ' ' + FK_DOTS); fkBusy(a, 14, 50); fkUtil(a, FK_UTIL2, FK_CARS2 + ' cars: utilisation <b>' + pct(FK_UTIL2) + '</b>'); fkMoney(a, FK_REV2);
        fkInfo(a, FK_CARS2 + ' cars instead of ' + FK_CARS, fld('Availability (car within 5 min)', FK_AV[0] + '% → ' + FK_AV[1] + '%') + fld('Margin per car-day', yen(FK_MG) + ' → ' + yen(FK_MG2)) +
          li('Better service, thinner margin: a <b>trade-off</b>, not a free win.'));
        k3.tone(a, 'info', 'amber');
      }, wait: 4400 },
      { line: N3.at('h4', 'set'), say: 'So a fleet team watches a small <b>KPI set</b> together: utilisation, revenue per car-day, availability and damage, never one number alone.', run: function (a) {
        k3.paint(a, 'gh ut uf ul be bl tbl moral ' + FK_D40); fkBusy(a, 12, 40); fkUtil(a, FK_UTIL, 'Utilisation <b>' + pct(FK_UTIL) + '</b>');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'maas-dispatch': {
      facts: [
        ['Dispatch', 'The system that assigns a driver or vehicle to each request.'],
        ['ETA', 'Estimated time of arrival: drive time from a road network plus live traffic.'],
        ['Batch matching', 'Collecting requests for a short window and solving the assignment for all of them together.'],
        ['Match rate', 'Share of requests that get a driver.'],
        ['GPS trace', 'The recorded positions of a trip, used for fares, disputes and better ETAs.']
      ],
      pitfalls: [
        'Assigning by straight-line distance, which ignores rivers, rail lines and one-way streets.',
        'Matching one rider at a time at peak, which leaves a few riders with very long waits.',
        'Showing an optimistic ETA to win the booking, then losing the rider to a cancellation.'
      ],
      uses: [
        'Tuning a taxi app’s dispatch rules for a city with a river or a rail line cutting it in two.',
        'Setting the batch window (a few seconds) so waits fall without riders noticing the delay.',
        'Explaining cancellation spikes by comparing quoted and real pickup times.'
      ],
      interview: [
        { q: 'Why match by ETA rather than distance?', a: 'Riders care about how long they wait. The road network, traffic and barriers such as rivers make drive time very different from straight-line distance.' },
        { q: 'What does batch matching trade off?', a: 'It adds a few seconds before a match, but by pairing all waiting riders and free drivers together it lowers the total and the worst waits.' }
      ]
    },
    'maas-platform': {
      facts: [
        ['GTFS', 'General Transit Feed Specification: an open format for public transport stops, routes and timetables.'],
        ['GTFS-Realtime', 'An extension for live data: delays, vehicle positions and service alerts.'],
        ['GBFS', 'General Bikeshare Feed Specification: an open format for shared bikes and scooters, such as free vehicles per station.'],
        ['Settlement', 'Splitting what the rider paid and passing each operator its share, minus fees.'],
        ['API gateway', 'The single entry point that authenticates and rate-limits calls to the services.']
      ],
      pitfalls: [
        'Booking legs one by one with no way to release the others when one fails.',
        'Planning on static timetables only, so plans break on the first delay.',
        'Collecting more personal data than the trip needs, or keeping it without a deletion schedule.'
      ],
      uses: [
        'Drawing the target architecture for a city MaaS app in a proposal.',
        'Writing the integration list: which operators offer feeds and booking APIs.',
        'Designing the settlement report each operator receives every month.'
      ],
      interview: [
        { q: 'What is the difference between GTFS and GTFS-Realtime?', a: 'GTFS describes the planned service (stops, routes, timetables) as files that change rarely. GTFS-Realtime streams what is happening now: delays, vehicle positions and alerts.' },
        { q: 'Why is settlement a separate service from payment?', a: 'Payment is one charge to the rider; settlement is many payouts to operators with fees, refunds and reports. They run on different schedules and need their own audit trail.' }
      ]
    },
    'maas-kpis': {
      facts: [
        ['Utilisation', 'Booked vehicle hours ÷ available vehicle hours.'],
        ['Revenue per vehicle per day', 'Fleet revenue ÷ number of vehicles; compare it with daily cost per vehicle.'],
        ['Break-even utilisation', 'Daily cost per vehicle ÷ revenue of a fully booked day.'],
        ['Availability', 'Share of members who find a free vehicle within a short walk.'],
        ['Rebalancing', 'Moving vehicles to where demand will be; a cost that rises with fleet size.']
      ],
      pitfalls: [
        'Growing the fleet to raise availability without checking utilisation stays above break-even.',
        'Looking at averages only: weekdays may be fine while weekends lose money, or the other way round.',
        'Leaving out cleaning, charging and parking costs, which are paid per car whether it is booked or not.'
      ],
      uses: [
        'Deciding how many cars to place in a new neighbourhood.',
        'Setting a minimum utilisation target in a fleet business plan.',
        'Explaining to a landlord why a parking spot must cost less for the station to pay back.'
      ],
      interview: [
        { q: 'How do you compute break-even utilisation?', a: 'Take the full daily cost of one vehicle and divide it by what the vehicle would earn if booked all day. Below that share of hours, each vehicle loses money.' },
        { q: 'Why can adding vehicles hurt margins even if bookings rise?', a: 'Bookings usually grow slower than the fleet, so each vehicle is booked fewer hours while its fixed daily cost stays the same.' }
      ]
    }
  });
})();
