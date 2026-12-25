/* Mobility & MaaS track: Foundations lessons (level 'core'): the five mobility business models, where the
 * money of one ride goes, and the MaaS integration levels 0–4.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared by all levels; every class and id starts with tmaas-). */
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

  /* ======================= 1. Five mobility business models ======================= */
  var N1 = notes('maas-models', [
    ['h', '# Five ways to sell a ride'],
    ['taxi', '- Taxi: licensed operator owns the cars, pays the drivers, metered fare'],
    ['hail', '- Ride-hailing: an app matches riders with drivers, keeps a commission'],
    ['share', '- Car sharing: rent a parked car by the minute or hour, you drive'],
    ['micro', '- Bike & scooter sharing: unlock by app, pay per minute, short hops'],
    ['drt', '- On-demand bus: shared van, the route follows the bookings'],
    ['b1', ''],
    ['h2', '# Two questions decide the model'],
    ['q', 'Who owns the vehicle? Who drives it?'],
    ['light', 'Asset-light platforms own no cars; operators carry the fleet cost'],
    ['b2', ''],
    ['h3', '# How each one earns'],
    ['earn', 'Fare, commission (take rate), time rental, or a contract with a town'],
    ['b3', ''],
    ['h4', '# Each mode fits a trip length'],
    ['len', 'Micromobility for 1–3 km, cars and taxis for longer, door-to-door trips']
  ]);
  /* [icon, name, short line, tone, owns, drives, charges, example, note] */
  var MO = [
    ['🚕', 'Taxi', 'licensed fleet, metered fare', 'amber', 'Taxi company', 'Employed, licensed driver', 'Metered or fixed fare', 'fare ¥1,800',
      'Hailed on the street, at a rank, by phone or by app. Fares are regulated in many countries, including Japan.'],
    ['📱', 'Ride-hailing', 'an app matches rider and driver', 'purple', 'Usually the driver', 'Driver, often self-employed', 'App sets the fare, keeps a commission', '25% of ¥2,000 = ¥500',
      'An <b>asset-light marketplace</b>: the platform owns no cars. In Japan, ride-hailing apps mostly dispatch licensed taxis.'],
    ['🚗', 'Car sharing', 'rent by the minute, you drive', 'blue', 'Operator (cars in parking spots)', 'The rider', 'Per minute or hour', '60 min × ¥15 = ¥900',
      '<b>Round-trip</b> (return to the same spot) or <b>one-way</b> (leave it anywhere in a zone). Members are checked once, then unlock by app.'],
    ['🛴', 'Bike & scooter sharing', 'unlock, ride, park', 'green', 'Operator', 'The rider', 'Unlock fee + per minute, or a pass', '¥50 + 10 min × ¥15 = ¥200',
      '<b>Micromobility</b>: short hops, and the first or last mile to a station. Docked (fixed racks) or dockless.'],
    ['🚐', 'On-demand bus', 'shared van, flexible route', 'red', 'Operator or town', 'Professional driver', 'Low flat fare; the town pays the rest', '¥300 fare + ¥900 town contract',
      'Also called <b>demand-responsive transport</b> (DRT; デマンド交通 in Japan). Riders book; the route is planned around the bookings.']
  ];
  /* revenue the operator books per trip, from the example prices above */
  var MO_REV = [1800, 0.25 * 2000, 60 * 15, 50 + 10 * 15, 300 + 900];
  /* typical trip length range in km (rough guide) */
  var MO_LEN = [[1, 15], [2, 20], [3, 20], [0.5, 3], [1, 8]];
  if (MO.length !== 5 || MO_REV.join() !== '1800,500,900,200,1200' || MO_LEN.length !== 5) throw new Error('maas-models: data drifted');
  var k1 = kit('mo');
  var MO_Y = function (k) { return 24 + k * 70; };
  var MO_BX = 450, MO_PX = 1 / 7, MO_KM = 15, MO_RY = function (k) { return 64 + k * 58; };
  var moCard = function (k) {
    var m = MO[k];
    return hd(m[0] + ' ' + m[1]) + fld('Owns the vehicle', m[4]) + fld('Drives', m[5]) + fld('Charges', m[6]) + fld('Example', m[7]) + li(m[8]);
  };
  var MO_CARDS = list('m', 5);
  var MO_LABS = list('l', 5);
  var MO_BARS = list('r', 5) + ' ' + list('rv', 5) + ' rh rt';
  var MO_LENS = list('g', 5) + ' ' + list('t', 5) + ' gh';
  var MO_MAP = 'q0 q1 q2 q3 qa qb qc qd c0 c1 c2 c3 c4 c5';
  var moSel = function (a, on) { k1.mark(a, MO_CARDS, on, 'tmaas-on'); };
  /* map chips: [mode index or -1, x, y] */
  var MO_CHIP = [[2, 304, 66], [3, 304, 116], [0, 548, 66], [4, 548, 116], [1, 548, 244], [-1, 304, 244]];
  S.push({
    level: 'core', id: 'maas-models', title: 'Five Ways to Sell a Ride', pillar: 'Business', file: 'models.md',
    tag: 'Mobility firms differ in <b>who owns the vehicle</b> and <b>who drives it</b>, and that decides how they earn.',
    code: N1.code,
    html: svg(k1.wire('ax', 'M 536 56 L 536 200 M 536 228 L 536 326', { cls: 'tmaas-wl tmaas-thin', marker: 'none' }) + k1.wire('ay', 'M 292 196 L 780 196', { cls: 'tmaas-wl tmaas-thin', marker: 'none' })) +
      MO.map(function (m, k) {
        return k1.box('m' + k, 16, MO_Y(k), '<span class="tmaas-ico">' + m[0] + '</span><span><b>' + m[1] + '</b><small>' + m[2] + '</small></span>', { w: 250, cls: 'tmaas-node tmaas-row tmaas-mode ' + m[3] });
      }).join('') +
      k1.box('d', 286, 24, '', { w: 496, cls: 'card tmaas-card' }) +
      /* positioning map */
      k1.box('q0', 292, 28, '', { w: 240, h: 164, cls: 'tmaas-quad blue' }) +
      k1.box('q1', 540, 28, '', { w: 240, h: 164, cls: 'tmaas-quad amber' }) +
      k1.box('q2', 292, 200, '', { w: 240, h: 160, cls: 'tmaas-quad gray' }) +
      k1.box('q3', 540, 200, '', { w: 240, h: 160, cls: 'tmaas-quad purple' }) +
      k1.box('qa', 300, 34, '▲ Operator owns the fleet', { w: 470, cls: 'tmaas-qlab tmaas-c' }) +
      k1.box('qb', 300, 206, '▼ Drivers or owners bring their own car', { w: 470, cls: 'tmaas-qlab tmaas-c' }) +
      k1.box('qc', 300, 330, '◀ Rider drives', { w: 224, cls: 'tmaas-qlab' }) +
      k1.box('qd', 548, 330, 'Professional driver ▶', { w: 224, cls: 'tmaas-qlab tmaas-r' }) +
      MO_CHIP.map(function (c, k) {
        var t = c[0] < 0 ? '👥 Peer-to-peer car sharing' : MO[c[0]][0] + ' ' + MO[c[0]][1];
        return k1.box('c' + k, c[1], c[2], t, { w: 224, cls: 'tmaas-tag ' + (c[0] < 0 ? 'gray' : MO[c[0]][3]) });
      }).join('') +
      /* revenue per trip and trip length */
      MO.map(function (m, k) {
        var lo = MO_BX + MO_LEN[k][0] * MO_KM, hi = MO_BX + MO_LEN[k][1] * MO_KM, w = Math.round(MO_REV[k] * MO_PX);
        return k1.box('l' + k, 290, MO_RY(k), m[1], { w: 150, h: 36, cls: 'tmaas-blab' }) +
          k1.box('r' + k, MO_BX, MO_RY(k), '', { w: w, h: 36, cls: 'tmaas-bar ' + m[3] }) +
          k1.box('rv' + k, MO_BX + w + 8, MO_RY(k) + 11, '<b>' + yen(MO_REV[k]) + '</b>', { w: 90, cls: 'tmaas-ax' }) +
          k1.box('g' + k, lo, MO_RY(k) + 6, '', { w: hi - lo, h: 24, cls: 'tmaas-bar ' + m[3] }) +
          k1.box('t' + k, Math.min(hi + 6, 746), MO_RY(k) + 9, MO_LEN[k][1] === 20 ? '→' : '', { w: 24, cls: 'tmaas-ax' });
      }).join('') +
      k1.box('rh', 290, 26, 'Revenue the operator books per trip (example prices)', { w: 490, cls: 'tmaas-cap' }) +
      k1.box('rt', 290, 350, 'Asset-light: the platform keeps less per trip but owns no cars', { w: 490, cls: 'tmaas-tag purple' }) +
      k1.box('gh', 290, 26, 'Typical trip length · 0 to 20 km (rough guide)', { w: 490, cls: 'tmaas-cap' }) +
      [0, 5, 10, 15, 20].map(function (v) { return k1.box('x' + v, MO_BX + v * MO_KM - 20, 356, v + ' km', { w: 40, cls: 'tmaas-ax tmaas-c' }); }).join('') +
      k1.moral('Who owns and who drives decides the business'),
    steps: [
      { line: N1.at('h', 'taxi'), say: 'A <b>taxi</b> company owns the cars and pays licensed drivers. It earns the <b>fare</b>, and carries every cost.', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm0'); a.text(k1.id('d'), moCard(0));
      }, wait: 3600 },
      { line: N1.at('hail'), say: '<b>Ride-hailing</b> is a marketplace: the app matches riders with drivers and keeps a <b>commission</b>, here 25%.', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm1'); a.text(k1.id('d'), moCard(1));
      }, wait: 3800 },
      { line: N1.at('share'), say: '<b>Car sharing</b> rents a parked car by the minute or hour. The operator owns the cars, but <b>you drive</b>.', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm2'); a.text(k1.id('d'), moCard(2));
      }, wait: 3600 },
      { line: N1.at('micro'), say: '<b>Bike and scooter sharing</b> (micromobility) sells short hops: an unlock fee plus a price per minute.', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm3'); a.text(k1.id('d'), moCard(3));
      }, wait: 3600 },
      { line: N1.at('drt'), say: 'An <b>on-demand bus</b> is a shared van whose route follows the bookings. Fares are low, so a <b>town contract</b> often pays most of the cost.', run: function (a) {
        k1.paint(a, MO_CARDS + ' d'); k1.wires(a, ''); moSel(a, 'm4'); a.text(k1.id('d'), moCard(4));
      }, wait: 4000 },
      { line: N1.at('h2', 'q', 'light'), say: 'Two questions place every model: <b>who owns the vehicle</b> and <b>who drives</b>. The empty corner holds peer-to-peer car sharing.', run: function (a) {
        k1.paint(a, MO_CARDS + ' ' + MO_MAP); k1.wires(a, 'ax ay'); moSel(a, MO_CARDS);
      }, wait: 4200 },
      { line: N1.at('h3', 'earn'), say: 'Revenue per trip differs a lot: the taxi books the whole <b>' + yen(MO_REV[0]) + '</b> fare, the ride-hailing platform only its <b>' + yen(MO_REV[1]) + '</b> commission.', run: function (a) {
        k1.paint(a, MO_CARDS + ' ' + MO_LABS + ' ' + MO_BARS); k1.wires(a, ''); moSel(a, '');
      }, wait: 4200 },
      { line: N1.at('h4', 'len'), say: 'Each mode fits a <b>trip length</b>: scooters for a few kilometres, cars and taxis for longer door-to-door trips.', run: function (a) {
        k1.paint(a, MO_CARDS + ' ' + MO_LABS + ' ' + MO_LENS + ' x0 x5 x10 x15 x20'); k1.wires(a, ''); moSel(a, '');
      }, wait: 4000 },
      { line: N1.at('q', 'earn'), say: 'So before any app or algorithm, ask: <b>who owns, who drives, who pays</b>. The answers set the costs and the margin.', run: function (a) {
        k1.paint(a, MO_CARDS + ' ' + MO_MAP + ' moral'); k1.wires(a, 'ax ay'); moSel(a, MO_CARDS);
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Where the money of one ride goes ======================= */
  var N2 = notes('maas-ride-money', [
    ['h', '# One ride-hailing trip'],
    ['flow', 'Rider pays the app; the app pays the driver'],
    ['split', 'Fare ¥2,400 = driver ¥1,800 + platform ¥600 (take rate 25%)'],
    ['b1', ''],
    ['h2', '# The platform’s ¥600 is not profit'],
    ['costs', 'Card fees, insurance, promotions, incentives, support'],
    ['contr', 'What is left is the contribution per trip'],
    ['terms', 'Gross bookings → net revenue → contribution margin'],
    ['b2', ''],
    ['h3', '# The driver’s side'],
    ['hour', 'Paid only while carrying someone; waiting earns nothing'],
    ['b3', ''],
    ['h4', '# Two-sided marketplace'],
    ['fly', 'More riders → more drivers → shorter waits → more riders'],
    ['cold', 'A new city needs both sides at once: promotions cost money'],
    ['b4', ''],
    ['h5', '# In Japan'],
    ['jp', 'Apps mostly dispatch licensed taxis and earn fees, not a cut of private drivers']
  ]);
  var RM_FARE = 2400, RM_TAKE = 0.25, RM_PLAT = RM_FARE * RM_TAKE, RM_DRV = RM_FARE - RM_PLAT;
  /* platform cost per trip: [label, yen, tone] */
  var RM_COST = [['Card fees (3.5%)', RM_FARE * 0.035, 'gray'], ['Insurance', 60, 'blue'], ['Rider promotions', 90, 'amber'], ['Driver incentives', 120, 'purple'], ['Support & operations', 102, 'red']];
  var RM_CT = sum(RM_COST.map(function (r) { return r[1]; })), RM_CONTR = RM_PLAT - RM_CT, RM_PCT = Math.round(100 * RM_CONTR / RM_FARE);
  /* launch city: rider promotions rise from ¥90 to ¥300 per trip */
  var RM_PROMO2 = 300, RM_CONTR2 = RM_CONTR - (RM_PROMO2 - RM_COST[2][1]);
  /* driver: one online hour */
  var RM_TPH = 1.5, RM_TRIP_MIN = 18, RM_FUEL = 300, RM_CAR = 400;
  var RM_GROSS = RM_TPH * RM_DRV, RM_NET = RM_GROSS - RM_FUEL - RM_CAR, RM_BUSY = RM_TPH * RM_TRIP_MIN, RM_UTIL = Math.round(100 * RM_BUSY / 60);
  if (RM_PLAT !== 600 || RM_DRV !== 1800 || RM_CT !== 456 || RM_CONTR !== 144 || RM_PCT !== 6 || RM_CONTR2 !== -66 ||
      RM_GROSS !== 2700 || RM_NET !== 2000 || RM_BUSY !== 27 || RM_UTIL !== 45) throw new Error('maas-ride-money: data drifted');
  var k2 = kit('rm');
  var RM_SX = 40, RM_SPX = 0.3, RM_WX = 180, RM_WPX = 0.95, RM_WY = function (k) { return 128 + k * 36; };
  var RM_TOP = 'rider app drv';
  var RM_WF = list('wl', 7) + ' ' + list('wb', 7);
  /* lay out the waterfall for a given promotion cost */
  var rmWater = function (a, promo) {
    var left = RM_PLAT, rows = [];
    rows.push([0, RM_PLAT, 'blue', yen(RM_PLAT)]);
    RM_COST.forEach(function (r, k) {
      var c = k === 2 ? promo : r[1];
      rows.push([left - c, c, r[2], '−' + yen(c)]);
      left -= c;
    });
    rows.push([0, Math.abs(left), left < 0 ? 'red' : 'green', yen(left)]);
    rows.forEach(function (r, k) {
      a.move(k2.id('wb' + k), RM_WX + Math.round(Math.max(0, r[0]) * RM_WPX), RM_WY(k));
      a.css(k2.id('wb' + k), 'width', Math.max(2, Math.round(r[1] * RM_WPX)) + 'px');
      k2.tone(a, 'wb' + k, r[2]);
      a.text(k2.id('wb' + k), '<span>' + r[3] + '</span>');
    });
    a.text(k2.id('wl3'), promo === RM_COST[2][1] ? 'Rider promotions' : 'Launch promotions');
    return left;
  };
  var RM_FLY = [['More riders', 310, 128], ['More drivers online', 584, 214], ['Shorter waits', 310, 300], ['Better service', 36, 214]];
  var rmNodes = function (a, jp) {
    a.text(k2.id('rider'), '<span class="tmaas-ico">🙋</span><b>Rider</b><small>pays ' + yen(RM_FARE) + '</small>');
    a.text(k2.id('app'), '<span class="tmaas-ico">📱</span><b>' + (jp ? 'Taxi app' : 'Ride-hailing app') + '</b><small>' + (jp ? 'booking fees' : 'matches and charges') + '</small>');
    a.text(k2.id('drv'), '<span class="tmaas-ico">' + (jp ? '🚕' : '🚗') + '</span><b>' + (jp ? 'Licensed taxi' : 'Driver') + '</b><small>' + (jp ? 'taxi company fare' : 'gets ' + yen(RM_DRV)) + '</small>');
  };
  S.push({
    level: 'core', id: 'maas-ride-money', title: 'Where the Money of One Ride Goes', pillar: 'Economics', file: 'ride-money.md',
    tag: 'A platform’s commission is <b>not profit</b>: fees, insurance and incentives leave a thin <b>contribution</b> per trip.',
    code: N2.code,
    html: svg(k2.wire('w0', 'M 202 70 L 312 70', {}) + k2.wire('w1', 'M 488 70 L 598 70', {}) +
        k2.wire('f0', 'M 492 152 Q 640 152 668 210', { cls: 'tmaas-wg' }) + k2.wire('f1', 'M 668 270 Q 640 326 492 326', { cls: 'tmaas-wg' }) +
        k2.wire('f2', 'M 308 326 Q 160 326 132 270', { cls: 'tmaas-wg' }) + k2.wire('f3', 'M 132 210 Q 160 152 308 152', { cls: 'tmaas-wg' })) +
      k2.box('rider', 30, 30, '', { w: 170, h: 80, cls: 'tmaas-node blue' }) +
      k2.box('app', 315, 30, '', { w: 170, h: 80, cls: 'tmaas-node purple' }) +
      k2.box('drv', 600, 30, '', { w: 170, h: 80, cls: 'tmaas-node amber' }) +
      k2.box('s0', RM_SX, 146, 'Driver ' + yen(RM_DRV) + ' · 75%', { w: Math.round(RM_DRV * RM_SPX), h: 50, cls: 'tmaas-seg amber' }) +
      k2.box('s1', RM_SX + Math.round(RM_DRV * RM_SPX), 146, 'Platform ' + yen(RM_PLAT) + ' · 25%', { w: Math.round(RM_PLAT * RM_SPX), h: 50, cls: 'tmaas-seg purple' }) +
      k2.box('sh', RM_SX, 206, 'Fare ' + yen(RM_FARE) + ' = gross booking', { w: 720, cls: 'tmaas-cap tmaas-c' }) +
      k2.box('terms', 40, 240, hd('Three numbers investors ask for') +
        fld('Gross bookings', 'all fares paid · ' + yen(RM_FARE)) + fld('Net revenue (take rate)', yen(RM_PLAT) + ' · 25%') +
        fld('Contribution', yen(RM_CONTR) + ' · ' + RM_PCT + '% of the fare'), { w: 720, cls: 'card purple tmaas-card' }) +
      ['Take', 'Card fees (3.5%)', 'Insurance', 'Rider promotions', 'Driver incentives', 'Support & operations', 'Contribution'].map(function (t, k) {
        return k2.box('wl' + k, 14, RM_WY(k), t, { w: 156, h: 28, cls: 'tmaas-blab' }) + k2.box('wb' + k, RM_WX, RM_WY(k), '', { w: 10, h: 28, cls: 'tmaas-bar' });
      }).join('') +
      k2.box('pc', 440, 386, '', { w: 330, cls: 'tmaas-tag green' }) +
      /* driver hour */
      k2.box('hour', 30, 140, hd('One online hour for the driver') + fld('Trips', RM_TPH + ' × ' + yen(RM_DRV)) + fld('Gross', yen(RM_GROSS)) +
        fld('Fuel and car', '−' + yen(RM_FUEL + RM_CAR)) + fld('Net per hour', yen(RM_NET)), { w: 400, cls: 'card amber tmaas-card' }) +
      k2.box('hb0', 460, 190, '<span>' + RM_BUSY + ' min</span>', { w: RM_BUSY * 5, h: 40, cls: 'tmaas-bar green' }) +
      k2.box('hb1', 460 + RM_BUSY * 5, 190, '<span>' + (60 - RM_BUSY) + ' min</span>', { w: (60 - RM_BUSY) * 5, h: 40, cls: 'tmaas-bar gray' }) +
      k2.box('hl', 460, 150, 'With a passenger · empty', { w: 300, cls: 'tmaas-cap' }) +
      k2.box('ht', 460, 250, 'Utilisation <b>' + RM_UTIL + '%</b> of online time', { w: 300, cls: 'tmaas-tag green' }) +
      /* flywheel */
      RM_FLY.map(function (f, k) { return k2.box('n' + k, f[1], f[2], '<b>' + f[0] + '</b>', { w: 180, h: 52, cls: 'tmaas-node green' }); }).join('') +
      k2.box('fc', 300, 205, 'network effect', { w: 200, cls: 'tmaas-cap tmaas-c' }) +
      k2.box('jp', 30, 140, hd('Japan: apps that call taxis') +
        li('Private drivers may not carry paying passengers, so apps mostly <b>dispatch licensed taxis</b>.') +
        li('The app usually earns <b>booking fees</b> and fees from taxi companies. The fare follows the approved taxi fare.') +
        li('The 2024 limited ride-share scheme is covered in the Real world level.'), { w: 740, cls: 'card amber tmaas-card' }) +
      k2.moral('Commission is revenue; contribution is what is left'),
    steps: [
      { line: N2.at('h', 'flow'), say: 'A rider pays <b>' + yen(RM_FARE) + '</b> in the app. The app charges the card and pays the driver later.', run: function (a) {
        k2.paint(a, RM_TOP); k2.wires(a, 'w0 w1'); rmNodes(a, false); a.send(k2.id('rider'), k2.id('app'), yen(RM_FARE));
      }, wait: 3400 },
      { line: N2.at('split'), say: 'The fare splits in two: <b>' + yen(RM_DRV) + '</b> for the driver and <b>' + yen(RM_PLAT) + '</b> for the platform. That 25% is the <b>take rate</b>.', run: function (a) {
        k2.paint(a, RM_TOP + ' s0 s1 sh'); k2.wires(a, 'w0 w1'); rmNodes(a, false); a.send(k2.id('app'), k2.id('drv'), yen(RM_DRV));
      }, wait: 3800 },
      { line: N2.at('h2', 'costs'), say: 'But the platform pays for every trip too: <b>card fees, insurance, promotions, driver incentives</b> and support.', run: function (a) {
        k2.paint(a, RM_TOP + ' ' + RM_WF); k2.wires(a, ''); rmNodes(a, false); rmWater(a, RM_COST[2][1]);
      }, wait: 4000 },
      { line: N2.at('contr'), say: 'What is left is the <b>contribution</b>: <b>' + yen(RM_CONTR) + '</b> per trip, only <b>' + RM_PCT + '%</b> of the fare. Offices and engineers are still to be paid from it.', run: function (a) {
        k2.paint(a, RM_TOP + ' ' + RM_WF + ' pc'); k2.wires(a, ''); rmNodes(a, false); rmWater(a, RM_COST[2][1]);
        a.text(k2.id('pc'), 'Contribution <b>' + yen(RM_CONTR) + '</b> = ' + RM_PCT + '% of the fare'); a.flash(k2.id('wb6'));
      }, wait: 4000 },
      { line: N2.at('terms'), say: 'Three terms you will hear: <b>gross bookings</b> (all fares), <b>net revenue</b> (the take) and <b>contribution margin</b>.', run: function (a) {
        k2.paint(a, RM_TOP + ' s0 s1 sh terms'); k2.wires(a, 'w0 w1'); rmNodes(a, false);
      }, wait: 3800 },
      { line: N2.at('h3', 'hour'), say: 'The driver is paid only while carrying someone: ' + RM_BUSY + ' of 60 minutes, a <b>utilisation of ' + RM_UTIL + '%</b>, nets about <b>' + yen(RM_NET) + '</b> an hour.', run: function (a) {
        k2.paint(a, RM_TOP + ' hour hb0 hb1 hl ht'); k2.wires(a, 'w0 w1'); rmNodes(a, false);
      }, wait: 4200 },
      { line: N2.at('h4', 'fly'), say: 'It is a <b>two-sided marketplace</b>: more riders bring more drivers, which means shorter waits, which brings more riders.', run: function (a) {
        k2.paint(a, 'n0 n1 n2 n3 fc'); k2.wires(a, 'f0 f1 f2 f3');
        [0, 1, 2, 3].forEach(function (k) { a.later(k * 450, function () { a.flash(k2.id('n' + k)); }); });
      }, wait: 4000 },
      { line: N2.at('cold'), say: 'In a new city, neither side exists yet. Promotions of <b>' + yen(RM_PROMO2) + '</b> a trip turn the contribution into <b>' + yen(RM_CONTR2) + '</b>: every ride loses money.', run: function (a) {
        k2.paint(a, RM_TOP + ' ' + RM_WF + ' pc'); k2.wires(a, ''); rmNodes(a, false); rmWater(a, RM_PROMO2);
        a.text(k2.id('pc'), 'Launch: contribution <b>' + yen(RM_CONTR2) + '</b> per trip'); a.flash(k2.id('wb3'));
      }, wait: 4200 },
      { line: N2.at('h5', 'jp'), say: 'In Japan the picture differs: apps mostly call <b>licensed taxis</b>, and earn booking fees rather than a cut of a private driver’s fare.', run: function (a) {
        k2.paint(a, RM_TOP + ' jp moral'); k2.wires(a, 'w0 w1'); rmNodes(a, true);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. MaaS levels 0 to 4 ======================= */
  var N3 = notes('maas-levels', [
    ['h', '# MaaS: Mobility as a Service'],
    ['idea', 'Plan, book and pay for every mode in one place'],
    ['b1', ''],
    ['h2', '# Integration levels'],
    ['l0', '0 · No integration: separate apps, tickets and payments'],
    ['l1', '1 · Information: one planner shows all modes, times and prices'],
    ['l2', '2 · Booking & payment: find, book and pay once for the whole trip'],
    ['l3', '3 · Service offer: bundles and subscriptions, contracts with operators'],
    ['l4', '4 · Societal goals: the city steers travel with prices and rules'],
    ['b2', ''],
    ['h3', '# Why most stop at level 1 or 2'],
    ['hard', 'Who owns the customer? Who shares data? How is revenue split?'],
    ['b3', ''],
    ['h4', '# In Japan'],
    ['jp', 'Since 2019 the transport ministry has funded many regional MaaS pilots']
  ]);
  var LV = [['L0', 'No integration', 'gray'], ['L1', 'Information', 'blue'], ['L2', 'Booking & payment', 'green'], ['L3', 'Service bundle', 'purple'], ['L4', 'Societal goals', 'amber']];
  var LV_LEG = [['🚲', 'Bike share', '1.2 km', 'green'], ['🚆', 'Train', '4 stops', 'blue'], ['🚐', 'On-demand bus', 'to the hospital', 'red']];
  /* monthly use of a regular traveller: [mode, trips, price per trip] */
  var LV_USE = [['Bus', 20, 300], ['Bike share', 10, 200], ['Taxi', 2, 1500]];
  var LV_PAYG = sum(LV_USE.map(function (r) { return r[1] * r[2]; })), LV_BUNDLE = 9800, LV_SAVE = LV_PAYG - LV_BUNDLE;
  /* apps / payments / accounts per level */
  var LV_CNT = [[3, 3, 3], [1, 3, 3], [1, 1, 1], [1, 1, 1], [1, 1, 1]];
  if (LV.length !== 5 || LV_PAYG !== 11000 || LV_SAVE !== 1200 || LV_CNT.length !== 5) throw new Error('maas-levels: data drifted');
  var k3 = kit('lv');
  var LV_X = function (k) { return 20 + k * 78; }, LV_H = function (k) { return 70 + k * 42; }, LV_BASE = 386;
  var LV_STAIRS = list('st', 5);
  var LV_LEGS = list('lg', 3);
  var LV_APPS = list('ap', 3);
  var lvStairs = function (a, k) {
    k3.mark(a, LV_STAIRS, k < 0 ? '' : 'st' + k, 'tmaas-on');
    k3.mark(a, LV_STAIRS, k < 0 ? '' : list('st', 5).split(' ').slice(k + 1).join(' '), 'tmaas-dim');
  };
  var lvCount = function (a, k) {
    var c = LV_CNT[k];
    a.text(k3.id('cnt'), hd('Aiko’s trip at level ' + k) + fld('Apps to open', c[0]) + fld('Payments', c[1]) + fld('Accounts', c[2]));
  };
  var lvInfo = function (a, title, body) { a.text(k3.id('info'), hd(title) + body); };
  /* app boxes: per leg (separate) or one wide box spanning the legs */
  var lvApps = function (a, one, label) {
    if (one) {
      a.move(k3.id('ap0'), 420, 124); a.css(k3.id('ap0'), 'width', '360px'); a.text(k3.id('ap0'), label);
    } else {
      LV_LEG.forEach(function (g, k) { a.move(k3.id('ap' + k), 420 + k * 124, 124); a.css(k3.id('ap' + k), 'width', '112px'); a.text(k3.id('ap' + k), label[k]); });
    }
  };
  var LV_SEP = ['Bike app', 'Ticket machine', 'Phone booking'];
  var LV_BASEON = LV_STAIRS + ' ' + LV_LEGS + ' cnt info';
  S.push({
    level: 'core', id: 'maas-levels', title: 'MaaS Levels 0 to 4', pillar: 'MaaS', file: 'levels.md',
    tag: '<b>MaaS</b> joins modes into one service; the <b>levels</b> say how deep the joining goes.',
    code: N3.code,
    html: LV.map(function (l, k) {
        return k3.box('st' + k, LV_X(k), LV_BASE - LV_H(k), '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 74, h: LV_H(k), cls: 'tmaas-step ' + l[2] });
      }).join('') +
      k3.box('info', 20, 20, '', { w: 380, cls: 'card tmaas-card gray' }) +
      LV_LEG.map(function (g, k) {
        return k3.box('lg' + k, 420 + k * 124, 30, '<span class="tmaas-ico">' + g[0] + '</span>' + g[1] + '<br><small>' + g[2] + '</small>', { w: 112, h: 78, cls: 'tmaas-leg ' + g[3] });
      }).join('') +
      LV_LEG.map(function (g, k) { return k3.box('ap' + k, 420 + k * 124, 124, '', { w: 112, cls: 'tmaas-app ' + g[3] }); }).join('') +
      k3.box('cnt', 420, 172, '', { w: 360, cls: 'card blue tmaas-card' }) +
      k3.box('qr', 420, 318, '🎫 One QR ticket · valid on all three legs', { w: 360, cls: 'tmaas-tag green' }) +
      k3.box('bun', 420, 162, hd('Pay as you go vs a bundle (one month)') +
        LV_USE.map(function (u) { return fld(u[0] + ' · ' + u[1] + ' × ' + yen(u[2]), yen(u[1] * u[2])); }).join('') +
        fld('<b>Pay as you go</b>', yen(LV_PAYG)) + fld('<b>Bundle price</b>', yen(LV_BUNDLE)), { w: 360, cls: 'card purple tmaas-card' }) +
      k3.box('save', 420, 374, 'The bundle saves <b>' + yen(LV_SAVE) + '</b> a month', { w: 360, cls: 'tmaas-tag purple' }) +
      k3.box('why', 420, 30, hd('Why going higher is hard') + li('<b>Customer</b>: whose app does the rider use?') + li('<b>Data</b>: will operators share live data?') +
        li('<b>Money</b>: who pays the fees and the discounts?') + li('Japan: many regional pilots since 2019, most at level 1 or 2.'), { w: 360, cls: 'card amber tmaas-card' }) +
      k3.moral('Each level joins one more layer: data, payment, offer, policy'),
    steps: [
      { line: N3.at('h', 'idea'), say: '<b>MaaS</b> (Mobility as a Service) means planning, booking and paying for every mode in one place. Aiko’s trip has three legs.', run: function (a) {
        k3.paint(a, LV_LEGS + ' ' + LV_APPS + ' cnt info'); lvStairs(a, -1); lvApps(a, false, LV_SEP); lvCount(a, 0);
        lvInfo(a, 'Aiko goes to the hospital', li('Bike share to the station, a train for four stops, then an on-demand bus.') + li('Today each leg is a <b>separate</b> service.'));
      }, wait: 4000 },
      { line: N3.at('h2', 'l0'), say: '<b>Level 0</b>: no integration. Three apps or counters, three accounts, three payments. Aiko joins the legs herself.', run: function (a) {
        k3.paint(a, LV_BASEON + ' ' + LV_APPS); lvStairs(a, 0); lvApps(a, false, LV_SEP); lvCount(a, 0);
        lvInfo(a, 'Level 0 · No integration', li('Each operator has its own timetable, ticket and payment.'));
      }, wait: 3800 },
      { line: N3.at('l1'), say: '<b>Level 1</b>: one <b>journey planner</b> shows every mode with times and prices. She still pays each operator separately.', run: function (a) {
        k3.paint(a, LV_BASEON + ' ' + LV_APPS); lvStairs(a, 1); lvApps(a, false, ['Planner ✓ · pay in bike app', 'Planner ✓ · pay at gate', 'Planner ✓ · pay by phone']); lvCount(a, 1);
        lvInfo(a, 'Level 1 · Information', li('Shared timetable and price data, often from open feeds.'));
      }, wait: 4000 },
      { line: N3.at('l2'), say: '<b>Level 2</b>: find, book and <b>pay once</b> for the whole trip. One app, one account, one payment.', run: function (a) {
        k3.paint(a, LV_BASEON + ' ap0'); lvStairs(a, 2); lvApps(a, true, '📱 One app: plan · book · pay'); lvCount(a, 2);
        lvInfo(a, 'Level 2 · Booking & payment', li('The app holds the bike, books the bus seat and charges one card.'));
      }, wait: 3800 },
      { line: N3.at('l2'), say: 'Behind one <b>QR ticket</b>, the platform pays each operator its share. Aiko never sees that split.', run: function (a) {
        k3.paint(a, LV_BASEON + ' ap0 qr'); lvStairs(a, 2); lvApps(a, true, '📱 One app: plan · book · pay'); lvCount(a, 2);
        lvInfo(a, 'Level 2 · Behind the ticket', li('The platform <b>settles</b> with the bike, rail and bus operators.'));
        a.flash(k3.id('qr'));
      }, wait: 3800 },
      { line: N3.at('l3'), say: '<b>Level 3</b>: the offer itself is joined. A <b>monthly bundle</b> mixes bus rides, bike minutes and taxi credit.', run: function (a) {
        k3.paint(a, LV_STAIRS + ' ' + LV_LEGS + ' info ap0 bun'); lvStairs(a, 3); lvApps(a, true, '📱 One app + a monthly bundle');
        lvInfo(a, 'Level 3 · Service offer', li('The platform signs <b>contracts</b> with operators to sell packages.'));
      }, wait: 3800 },
      { line: N3.at('l3'), say: 'For Aiko’s month, pay as you go costs <b>' + yen(LV_PAYG) + '</b>; the bundle costs <b>' + yen(LV_BUNDLE) + '</b>, saving <b>' + yen(LV_SAVE) + '</b>.', run: function (a) {
        k3.paint(a, LV_STAIRS + ' ' + LV_LEGS + ' info ap0 bun save'); lvStairs(a, 3); lvApps(a, true, '📱 One app + a monthly bundle');
        lvInfo(a, 'Level 3 · Service offer', li('A bundle is cheaper per trip, and the platform gets <b>steady monthly revenue</b>.'));
      }, wait: 4000 },
      { line: N3.at('l4'), say: '<b>Level 4</b>: the city uses MaaS for <b>public goals</b>, such as off-peak discounts, support for older riders or fewer car trips.', run: function (a) {
        k3.paint(a, LV_STAIRS + ' ' + LV_LEGS + ' info ap0 cnt'); lvStairs(a, 4); lvApps(a, true, '📱 One app, steered by city policy'); lvCount(a, 4);
        lvInfo(a, 'Level 4 · Societal goals', li('Prices and rules nudge travel; trip data helps <b>plan the network</b>.'));
      }, wait: 4000 },
      { line: N3.at('h3', 'hard', 'h4', 'jp'), say: 'Most real services stop at <b>level 1 or 2</b>: operators must agree on data, the customer relationship and how revenue is split.', run: function (a) {
        k3.paint(a, LV_STAIRS + ' info why moral'); lvStairs(a, 2);
        lvInfo(a, 'Where most services stop', li('Level 2: one app and one payment for the trip.'));
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'maas-models': {
      facts: [
        ['Ride-hailing', 'An app matches riders with nearby drivers and charges the fare; the platform keeps a commission (take rate).'],
        ['Car sharing (カーシェア)', 'Short-term rental of parked cars by the minute or hour; round-trip or one-way (free-floating).'],
        ['Micromobility', 'Shared bikes, e-bikes and e-scooters for short trips; docked or dockless.'],
        ['DRT (デマンド交通)', 'Demand-responsive transport: shared vans or buses that run to bookings instead of a fixed timetable.'],
        ['Asset-light vs asset-heavy', 'Platforms that own no vehicles grow fast but keep less per trip; fleet owners carry vehicle cost but control quality.']
      ],
      pitfalls: [
        'Comparing revenue across models without asking who pays for the vehicle and the driver.',
        'Assuming ride-hailing works the same in every country: in Japan, private cars may not carry paying passengers except under specific schemes.',
        'Planning micromobility for long trips: most rides are a few kilometres, often to or from a station.'
      ],
      uses: [
        'Choosing which modes a city MaaS app should include first.',
        'Explaining to a client why a car-sharing fleet needs high utilisation to pay back the cars.',
        'Writing a market overview for a new mobility service.'
      ],
      interview: [
        { q: 'What is the main difference between a taxi company and a ride-hailing platform?', a: 'A taxi company owns or leases the cars and employs licensed drivers, so it keeps the whole fare and carries all costs. A ride-hailing platform is a marketplace: drivers usually bring the cars and the platform keeps a commission.' },
        { q: 'Why do towns often pay for on-demand buses?', a: 'Rural demand is thin and fares are kept low, so fare revenue covers only part of the cost. Towns pay a contract or subsidy because the service keeps residents, especially older people, able to reach shops and hospitals.' }
      ]
    },
    'maas-ride-money': {
      facts: [
        ['Gross bookings (GMV)', 'The total of all fares paid by riders, before anyone is paid.'],
        ['Take rate', 'The share of gross bookings the platform keeps: net revenue ÷ gross bookings.'],
        ['Contribution per trip', 'Net revenue minus the costs that come with each trip (fees, insurance, incentives, support).'],
        ['Utilisation', 'Share of a driver’s online time spent carrying a passenger.'],
        ['Network effect', 'Each new rider makes the service better for drivers and the other way round.']
      ],
      pitfalls: [
        'Reporting gross bookings as revenue: most of it belongs to drivers.',
        'Ignoring promotions and incentives when quoting the take rate.',
        'Judging driver pay per trip instead of per online hour, which includes waiting time.'
      ],
      uses: [
        'Building a per-trip profit and loss for a new city launch.',
        'Deciding how long a launch promotion can run before the city must reach positive contribution.',
        'Explaining platform economics to a client in a board meeting.'
      ],
      interview: [
        { q: 'A platform has a 25% take rate. Why can it still lose money on each ride?', a: 'The take is revenue, not profit. Card fees, insurance, rider promotions, driver incentives and support are paid per trip; if they add up to more than the take, the contribution is negative.' },
        { q: 'What is the cold-start problem in a two-sided marketplace?', a: 'Riders will not come without drivers and drivers will not come without riders. Platforms solve it with temporary incentives on both sides, which costs money until the network is dense enough.' }
      ]
    },
    'maas-levels': {
      facts: [
        ['MaaS', 'Mobility as a Service: one service to plan, book and pay for trips across modes.'],
        ['Level 1', 'Information integration: a multimodal journey planner with times and prices.'],
        ['Level 2', 'Booking and payment integration: one account and one payment for the trip.'],
        ['Level 3', 'Service integration: bundles, subscriptions and contracts with operators.'],
        ['Level 4', 'Societal integration: public goals shape the offer, prices and data use.']
      ],
      pitfalls: [
        'Calling a journey planner “MaaS” and promising level 2 features without payment agreements.',
        'Starting with an app before the data and the revenue-sharing contracts are agreed.',
        'Designing bundles that cost operators more than they earn, so they leave the scheme.'
      ],
      uses: [
        'Describing where a city’s current service stands and what the next level needs.',
        'Scoping a MaaS project by level: data first, then payment, then bundles.',
        'Comparing regional MaaS pilots.'
      ],
      interview: [
        { q: 'What does it take to move from MaaS level 1 to level 2?', a: 'Booking and payment interfaces with each operator, one customer account, a payment provider, and agreements on how money is collected and passed on to each operator, including fees and refunds.' },
        { q: 'Why do most MaaS services stay at level 1 or 2?', a: 'Higher levels need operators to share customers, data and revenue, and need someone to pay for discounts. Those agreements are harder than the technology.' }
      ]
    }
  });
})();
