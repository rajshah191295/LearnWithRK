/* Logistics & Warehousing track: Real world lessons (level 'pro'): the last mile, Japan's 2024 logistics
 * problem, and a client case rescuing a late-shipping DC.
 * Stage is 800 x 450 px. Notes panel; steps find their note lines by fixed keys (notes().at).
 * Every step paints its full end state (kit().paint shows exactly the listed items).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Japan rules and estimates are stated as of 2026 in general terms: general education, not legal advice.
 * People, companies and figures are fictional examples. CSS: realworld.css (every class and id starts with lgp-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="lgp-li' + (c ? ' lgp-' + c : '') + '">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is lgp-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'lgp-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral lgp-moral hidden' }); },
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

  /* ======================= 10. The last mile ======================= */
  var N10 = notes('lg-last-mile', [
    ['h', '# The last mile'],
    ['cost', 'One van + driver costs about the same each day'],
    ['per', 'Cost per parcel = day cost ÷ parcels delivered'],
    ['dense', 'Dense areas: many parcels per km, low cost per parcel'],
    ['b1', ''],
    ['h2', '# Failed deliveries'],
    ['fail', 'Nobody home → the parcel comes back and goes out again'],
    ['jp', 'In Japan, redelivery (再配達) is a known national issue'],
    ['opt', 'Fixes: time slots, lockers, store pickup, leave at door (置き配)'],
    ['b2', ''],
    ['h3', '# Lockers and pickup points'],
    ['lock', 'Many parcels, one stop, no failed attempt'],
    ['after', 'Fewer stops and fewer failures → lower cost per parcel'],
    ['trade', 'Trade-offs: theft and weather risk, locker rent, customer choice'],
    ['b3', ''],
    ['take', 'Deliver right the first time']
  ]);
  var L_DAY = 30000;                              /* example cost of one van + driver per day, ¥ */
  /* [area, parcels, failed first attempts] */
  var L_AREA = [['Urban', 150, 18, 'green'], ['Suburban', 90, 9, 'amber'], ['Rural', 50, 3, 'red']];
  var lPer = function (r) { return Math.round(L_DAY / (r[1] - r[2])); };
  var L_PER = L_AREA.map(lPer);
  var L_FAILPCT = Math.round(100 * L_AREA[0][2] / L_AREA[0][1]);
  var L_LOCK = 30, L_FAIL2 = 6, L_DEL2 = L_AREA[0][1] - L_FAIL2, L_PER2 = Math.round(L_DAY / L_DEL2);
  var L_STOPS = 110, L_STOPS2 = L_STOPS - 29 + 1;
  var L_PD = 6;                                   /* parcels per dot on the map */
  var L_DOTS = L_AREA[0][1] / L_PD, L_FD = L_AREA[0][2] / L_PD, L_LD = L_LOCK / L_PD, L_FD2 = L_FAIL2 / L_PD;
  if (L_PER.join() !== '227,370,638' || L_FAILPCT !== 12 || L_DEL2 !== 144 || L_PER2 !== 208 || L_STOPS2 !== 82 || L_DOTS !== 25 || L_FD !== 3 || L_LD !== 5 || L_FD2 !== 1) throw new Error('lg-last-mile: data drifted');
  var kl = kit('l');
  var lX = function (k) { return 40 + (k % 5) * 80; }, lY = function (k) { return 56 + Math.floor(k / 5) * 52; };
  var L_DOTK = []; for (var q = 0; q < L_DOTS; q++) L_DOTK.push('d' + q);
  var L_FAILK = [3, 11, 22], L_LOCKK = [0, 1, 5, 6, 10], L_FAIL2K = [22];
  var L_LOCKER = [180, 330];
  /* paint the 25 house dots: mode 'plain' | 'fail' | 'locker' | 'after' */
  var lDots = function (a, mode) {
    L_DOTK.forEach(function (key, k) {
      var t = 'blue';
      if (mode === 'fail' && L_FAILK.indexOf(k) >= 0) t = 'red';
      if ((mode === 'locker' || mode === 'after') && L_LOCKK.indexOf(k) >= 0) t = 'gray';
      if (mode === 'after' && L_FAIL2K.indexOf(k) >= 0) t = 'red';
      kl.tone(a, key, t);
    });
  };
  S.push({
    level: 'pro', id: 'lg-last-mile', title: 'The Last Mile: Density, Failed Deliveries and Lockers', pillar: 'Last mile', file: 'last-mile.md',
    tag: 'The last mile costs the most per parcel; <b>density</b> and <b>first-time delivery</b> decide the price.',
    code: N10.code,
    html: kl.box('area', 20, 40, '', { w: 440, h: 340, cls: 'lgp-zone gray' }) +
      L_DOTK.map(function (key, k) { return kl.box(key, lX(k), lY(k), '🏠', { w: 34, h: 34, cls: 'lgp-dot blue' }); }).join('') +
      kl.box('van', 340, 336, '🚐 Van', { w: 90, h: 32, cls: 'lgp-tok amber' }) +
      kl.box('lk', L_LOCKER[0], L_LOCKER[1], '<b>Locker</b>', { w: 110, h: 36, cls: 'lgp-node purple' }) +
      kl.box('key', 30, 388, '1 house = ' + L_PD + ' parcels · ' + L_AREA[0][0] + ' route: ' + L_AREA[0][1] + ' parcels', { w: 420, cls: 'lgp-ax' }) +
      kl.box('dc', 480, 48, hd('One van, one day') + '<div class="lgp-big">' + yen(L_DAY) + '</div>' + li('Driver, van, fuel, insurance: an <b>example</b> day cost') + li('Cost per parcel = ' + yen(L_DAY) + ' ÷ parcels delivered'), { w: 300, cls: 'card blue lgp-card' }) +
      kl.box('bh', 480, 48, 'Cost per delivered parcel', { w: 300, cls: 'lgp-cap' }) +
      L_AREA.map(function (r, k) {
        return kl.box('bl' + k, 480, 80 + k * 62, r[0] + '<br><small>' + (r[1] - r[2]) + ' delivered</small>', { w: 90, h: 46, cls: 'lgp-blab' }) +
          kl.box('bb' + k, 580, 80 + k * 62, '<span>' + yen(L_PER[k]) + '</span>', { w: Math.round(L_PER[k] / 3.4), h: 46, cls: 'lgp-bar ' + r[3] });
      }).join('') +
      kl.box('ft', 480, 48, hd('Failed first attempts') + '<div class="lgp-big">' + L_AREA[0][2] + ' parcels</div>' + li(L_FAILPCT + '% of the urban route: nobody home') + li('Each one goes out <b>again</b> tomorrow, using another slot on a van', 'bad'), { w: 300, cls: 'card red lgp-card' }) +
      kl.box('jp', 480, 48, hd('Japan: 再配達 (redelivery)') + li('A known national issue: wasted driver time and CO₂') + li('The government runs campaigns to cut it') + li('Fixes: <b>time slots</b>, <b>lockers</b> (宅配ボックス), <b>store pickup</b>, <b>leave at door</b> (置き配)'), { w: 300, cls: 'card amber lgp-card' }) +
      kl.box('lt', 480, 48, hd('Locker') + li('<b>' + L_LOCK + ' parcels</b> in one stop') + li('Customers collect when they like: no failed attempt', 'ok'), { w: 300, cls: 'card purple lgp-card' }) +
      kl.box('af', 480, 48, hd('Urban route, after') +
        '<div class="field"><i>Stops</i><b>' + L_STOPS + ' → ' + L_STOPS2 + '</b></div><div class="field"><i>Failed attempts</i><b>' + L_AREA[0][2] + ' → ' + L_FAIL2 + '</b></div>' +
        '<div class="field"><i>Delivered</i><b>' + (L_AREA[0][1] - L_AREA[0][2]) + ' → ' + L_DEL2 + '</b></div><div class="field"><i>Cost per parcel</i><b>' + yen(L_PER[0]) + ' → ' + yen(L_PER2) + '</b></div>', { w: 300, cls: 'card green lgp-card' }) +
      kl.box('tr', 480, 48, hd('Trade-offs') + li('置き配: theft and rain risk; needs photos and clear rules') + li('Lockers: rent and space; some customers will not walk') + li('Time slots: narrow slots cut route efficiency') + li('ETA messages help on every option', 'ok'), { w: 300, cls: 'card gray lgp-card' }) +
      kl.moral('Deliver right the first time'),
    steps: [
      { line: N10.at('h', 'cost'), say: 'One van and driver cost roughly the same every day: here an example <b>' + yen(L_DAY) + '</b>.', run: function (a) {
        kl.paint(a, 'area van key dc ' + L_DOTK.join(' ')); lDots(a, 'plain'); a.move(kl.id('van'), 340, 336);
      }, wait: 3400 },
      { line: N10.at('per'), say: 'So the <b>cost per parcel</b> depends on how many parcels that day delivers. The urban route delivers ' + (L_AREA[0][1] - L_AREA[0][2]) + ': <b>' + yen(L_PER[0]) + '</b> each.', run: function (a) {
        kl.paint(a, 'area van key dc ' + L_DOTK.join(' ')); lDots(a, 'plain');
        a.move(kl.id('van'), 340, 336); a.later(300, function () { a.move(kl.id('van'), 40, 336); });
      }, wait: 3800 },
      { line: N10.at('dense'), say: '<b>Density</b> decides the price: the same day cost spread over fewer parcels gives <b>' + yen(L_PER[2]) + '</b> per parcel in a rural area.', run: function (a) {
        kl.paint(a, 'area van key bh bl0 bl1 bl2 bb0 bb1 bb2 ' + L_DOTK.join(' ')); lDots(a, 'plain'); a.move(kl.id('van'), 40, 336);
      }, wait: 3800 },
      { line: N10.at('h2', 'fail'), say: '<b>' + L_AREA[0][2] + ' parcels</b> (' + L_FAILPCT + '%) fail because nobody is home. Each goes out again tomorrow, taking another van slot.', run: function (a) {
        kl.paint(a, 'area van key ft ' + L_DOTK.join(' ')); lDots(a, 'fail'); a.move(kl.id('van'), 40, 336);
        L_FAILK.forEach(function (k) { a.flash(kl.id('d' + k)); });
      }, wait: 3800 },
      { line: N10.at('jp', 'opt'), say: 'In Japan, <b>redelivery</b> (再配達) is a national issue. Time slots, lockers, store pickup and <b>置き配</b> all help.', run: function (a) {
        kl.paint(a, 'area van key jp ' + L_DOTK.join(' ')); lDots(a, 'fail'); a.move(kl.id('van'), 40, 336);
      }, wait: 4000 },
      { line: N10.at('h3', 'lock'), say: 'A <b>locker</b> takes ' + L_LOCK + ' parcels in one stop, and customers collect when they like: no failed attempt.', run: function (a) {
        kl.paint(a, 'area van key lk lt ' + L_DOTK.join(' ')); lDots(a, 'locker'); a.move(kl.id('van'), 40, 336);
        L_LOCKK.forEach(function (k, n) { a.later(120 * n, function () { a.send(kl.id('d' + k), kl.id('lk'), '📦'); }); });
      }, wait: 3800 },
      { line: N10.at('after'), say: 'After lockers, time slots and ETA messages: failures drop from ' + L_AREA[0][2] + ' to <b>' + L_FAIL2 + '</b> and cost per parcel from ' + yen(L_PER[0]) + ' to <b>' + yen(L_PER2) + '</b>.', run: function (a) {
        kl.paint(a, 'area van key lk af ' + L_DOTK.join(' ')); lDots(a, 'after'); a.move(kl.id('van'), 40, 336);
      }, wait: 4000 },
      { line: N10.at('trade'), say: 'Every fix has a <b>trade-off</b>: theft and rain for 置き配, rent for lockers, efficiency for narrow time slots.', run: function (a) {
        kl.paint(a, 'area van key lk tr ' + L_DOTK.join(' ')); lDots(a, 'after'); a.move(kl.id('van'), 40, 336);
      }, wait: 3800 },
      { line: N10.at('take'), say: 'The cheapest delivery is the one that succeeds <b>the first time</b>.', run: function (a) {
        kl.paint(a, 'area van key lk af moral ' + L_DOTK.join(' ')); lDots(a, 'after'); a.move(kl.id('van'), 40, 336);
      }, wait: 3400 }
    ]
  });

  /* ======================= 11. Japan's 2024 logistics problem ======================= */
  var N11 = notes('lg-japan-2024', [
    ['h', '# Japan’s “2024 problem” (as of 2026)'],
    ['cap', 'From April 2024: truck drivers’ overtime capped at 960 h a year'],
    ['gen', '(Most other workers: 720 h a year under the same reform)'],
    ['std', 'Working-time standards for drivers (改善基準告示) also tightened'],
    ['gap', 'A government study: capacity short ~14% in 2024, ~34% by 2030 if nothing changes'],
    ['b1', ''],
    ['h2', '# One driver, Tokyo → Osaka (~500 km)'],
    ['wait', 'Waiting at the shipper’s dock (荷待ち) burns hours'],
    ['fix', 'Booked dock slots and pallets cut waiting and hand loading'],
    ['relay', 'Relay (中継輸送): swap trailers halfway, both drivers go home'],
    ['b2', ''],
    ['h3', '# Other responses'],
    ['modal', 'Modal shift to rail and ship, joint delivery, fair freight rates'],
    ['law', 'Revised logistics laws: shippers and carriers must improve efficiency'],
    ['clo', 'Large shippers appoint a chief logistics officer (phased in 2025–2026)'],
    ['b3', ''],
    ['note', 'General education, not legal advice'],
    ['take', 'Waiting time is lost capacity: shippers are part of the fix']
  ]);
  var J_OT = [['Most workers', 720, 'gray'], ['Truck drivers', 960, 'amber']];
  var J_GAP = [['2024', 14], ['2030', 34]];
  /* one-way day, hours: [label, hours, tone] */
  var J_KM = 500, J_KMH = 62.5, J_DRIVE = J_KM / J_KMH;
  var J_OLD = [['Check', 0.5, 'gray'], ['Wait', 2, 'red'], ['Hand load', 1, 'amber'], ['Drive', J_DRIVE, 'blue'], ['Breaks', 1, 'gray'], ['Unload', 1, 'amber'], ['Check', 0.5, 'gray']];
  var J_NEW = [['Check', 0.5, 'gray'], ['Wait', 0.5, 'red'], ['Pallets', 0.5, 'amber'], ['Drive', J_DRIVE, 'blue'], ['Breaks', 1, 'gray'], ['Pallets', 0.5, 'amber'], ['Check', 0.5, 'gray']];
  var J_RELAY = [['Check', 0.5, 'gray'], ['Load', 0.5, 'amber'], ['Drive', J_DRIVE / 2, 'blue'], ['Swap', 1, 'purple'], ['Drive back', J_DRIVE / 2, 'blue'], ['Unload', 0.5, 'amber'], ['Check', 0.5, 'gray']];
  var J_DAYMAX = 13;                              /* basic daily limit on restraint time, hours */
  var jSum = function (r) { return sum(r.map(function (x) { return x[1]; })); };
  var J_T = [jSum(J_OLD), jSum(J_NEW), jSum(J_RELAY)];
  if (J_DRIVE !== 8 || J_T[0] !== 14 || J_T[1] !== 11.5 || J_T[2] !== 11 || J_OT[1][1] - J_OT[0][1] !== 240) throw new Error('lg-japan-2024: data drifted');
  var kj = kit('j');
  var J_HPX = 50, J_X0 = 30;
  var jBars = function (pre, y, rows) {
    var x = J_X0, out = '';
    rows.forEach(function (r, k) {
      out += kj.box(pre + k, x, y, r[1] >= 1 ? r[0] + '<br>' + r[1] + ' h' : '', { w: r[1] * J_HPX - 2, h: 46, cls: 'lgp-seg ' + r[2] });
      x += r[1] * J_HPX;
    });
    return out;
  };
  var jk = function (pre, n) { var o = []; for (var k = 0; k < n; k++) o.push(pre + k); return o.join(' '); };
  var J_MAP = 'tok osk line';
  S.push({
    level: 'pro', id: 'lg-japan-2024', title: 'Japan’s 2024 Logistics Problem', pillar: 'Japan market', file: 'japan-2024.md',
    tag: 'Since April 2024, truck drivers’ hours are capped; <b>waiting time, relay transport and shippers</b> decide whether goods still move.',
    code: N11.code,
    html: svg(kj.wire('rd', 'M 110 80 L 690 80', { cls: 'lgp-thick', marker: 'none' })) +
      kj.box('tok', 20, 58, '<b>Tokyo</b>', { w: 90, h: 44, cls: 'lgp-node blue' }) +
      kj.box('osk', 690, 58, '<b>Osaka</b>', { w: 90, h: 44, cls: 'lgp-node blue' }) +
      kj.box('line', 300, 32, '~' + J_KM + ' km by expressway', { w: 200, cls: 'lgp-ax lgp-c' }) +
      kj.box('mid', 355, 58, '<b>Relay</b>', { w: 90, h: 44, cls: 'lgp-node purple' }) +
      kj.box('t1', 112, 64, '🚛', { w: 44, h: 32, cls: 'lgp-tok amber' }) +
      kj.box('t2', 644, 64, '🚛', { w: 44, h: 32, cls: 'lgp-tok green' }) +
      kj.box('oth', 30, 140, '', { w: 740, cls: 'lgp-cap' }) +
      J_OT.map(function (r, k) {
        return kj.box('ol' + k, 30, 180 + k * 64, r[0], { w: 130, h: 48, cls: 'lgp-blab' }) +
          kj.box('ob' + k, 170, 180 + k * 64, '<span>' + r[1] + ' h</span>', { w: Math.round(r[1] * 0.6), h: 48, cls: 'lgp-bar ' + r[2] });
      }).join('') +
      kj.box('std', 30, 140, hd('Truck driver working-time standards (from April 2024)') +
        li('Restraint time (拘束時間: on duty, incl. breaks): in principle <b>3,300 h a year</b>') +
        li('A day: basically <b>13 h</b> or less, up to 15 h in some cases') +
        li('Rest between days: aim for <b>11 h</b>, never under <b>9 h</b>') +
        li('Driving: a 30-minute break within every 4 hours'), { w: 740, cls: 'card blue lgp-card' }) +
      J_GAP.map(function (g, k) {
        return kj.box('gl' + k, 30, 180 + k * 64, g[0], { w: 80, h: 48, cls: 'lgp-blab' }) +
          kj.box('gb' + k, 120, 180 + k * 64, '<span>−' + g[1] + '%</span>', { w: g[1] * 12, h: 48, cls: 'lgp-bar red' });
      }).join('') +
      kj.box('gt', 30, 320, 'Estimated shortfall of trucking capacity if nothing changes (government study)', { w: 740, cls: 'lgp-tag red' }) +
      jBars('o', 190, J_OLD) + jBars('n', 190, J_NEW) + jBars('r', 190, J_RELAY) +
      kj.box('lim', J_X0 + J_DAYMAX * J_HPX - 1, 150, '', { w: 4, h: 130, cls: 'lgp-bar red', style: 'padding:0' }) +
      kj.box('liml', J_X0 + J_DAYMAX * J_HPX - 70, 284, J_DAYMAX + ' h basic day limit', { w: 140, cls: 'lgp-ax lgp-c' }) +
      kj.box('tt', 30, 316, '', { w: 740, cls: 'lgp-tag gray' }) +
      kj.box('resp', 30, 140, hd('Other responses') + li('<b>Modal shift</b>: long legs by rail or coastal ship') + li('<b>Joint delivery</b>: competitors share trucks on thin routes') + li('<b>Fair freight rates</b> that pay for waiting and loading work'), { w: 360, cls: 'card green lgp-card' }) +
      kj.box('law', 410, 140, hd('Laws (as of 2026)') + li('Revised logistics laws (物流効率化法, 2024) put efficiency duties on <b>shippers and carriers</b>') + li('Large shippers appoint a <b>chief logistics officer</b> (物流統括管理者), phased in 2025–2026') + li('General education, not legal advice'), { w: 360, cls: 'card purple lgp-card' }) +
      kj.moral('Waiting time is lost capacity'),
    steps: [
      { line: N11.at('h', 'cap'), say: 'From <b>April 2024</b>, the overtime cap of Japan’s Work Style Reform started to apply to truck drivers: <b>960 hours a year</b>.', run: function (a) {
        kj.paint(a, J_MAP + ' oth ol1 ob1'); kj.wires(a, 'rd'); a.text(kj.id('oth'), 'Overtime cap per year, from April 2024');
        a.move(kj.id('t1'), 112, 64);
      }, wait: 4000 },
      { line: N11.at('gen'), say: 'Most other workers had a cap of <b>720 hours</b> since earlier; drivers got a higher cap and a five-year delay.', run: function (a) {
        kj.paint(a, J_MAP + ' oth ol0 ob0 ol1 ob1'); kj.wires(a, 'rd'); a.text(kj.id('oth'), 'Overtime cap per year, from April 2024');
      }, wait: 3800 },
      { line: N11.at('std'), say: 'The drivers’ <b>working-time standards</b> (改善基準告示) were tightened at the same time: yearly, daily and rest limits.', run: function (a) {
        kj.paint(a, J_MAP + ' std'); kj.wires(a, 'rd');
      }, wait: 4400 },
      { line: N11.at('gap'), say: 'A government study estimated that, with no action, trucking capacity would fall short by about <b>14% in 2024</b> and <b>34% by 2030</b>.', run: function (a) {
        kj.paint(a, J_MAP + ' gl0 gb0 gl1 gb1 gt'); kj.wires(a, 'rd');
      }, wait: 4200 },
      { line: N11.at('h2', 'wait'), say: 'A fictional one-way day, Tokyo to Osaka: <b>2 hours waiting</b> and hand loading push the day to <b>' + J_T[0] + ' hours</b>, over the basic 13.', run: function (a) {
        kj.paint(a, J_MAP + ' t1 lim liml tt ' + jk('o', J_OLD.length)); kj.wires(a, 'rd');
        a.text(kj.id('tt'), 'One driver, one way: <b>' + J_T[0] + ' h</b> on duty, and no way home today'); kj.tone(a, 'tt', 'red');
        a.move(kj.id('t1'), 112, 64); a.later(300, function () { a.move(kj.id('t1'), 644, 64); });
      }, wait: 4400 },
      { line: N11.at('fix'), say: 'Booked dock slots cut waiting to 30 minutes, and <b>pallets</b> replace hand loading: <b>' + J_T[1] + ' hours</b>. Shippers control most of this.', run: function (a) {
        kj.paint(a, J_MAP + ' t1 lim liml tt ' + jk('n', J_NEW.length)); kj.wires(a, 'rd');
        a.text(kj.id('tt'), 'Same trip with slots and pallets: <b>' + J_T[1] + ' h</b>'); kj.tone(a, 'tt', 'amber');
        a.move(kj.id('t1'), 644, 64);
      }, wait: 4200 },
      { line: N11.at('relay'), say: '<b>Relay transport</b> (中継輸送): drivers from Tokyo and Osaka meet halfway, swap trailers and drive home. Each day: <b>' + J_T[2] + ' hours</b>.', run: function (a) {
        kj.paint(a, J_MAP + ' mid t1 t2 lim liml tt ' + jk('r', J_RELAY.length)); kj.wires(a, 'rd');
        a.text(kj.id('tt'), 'Relay: each driver <b>' + J_T[2] + ' h</b> and home every night'); kj.tone(a, 'tt', 'green');
        a.move(kj.id('t1'), 112, 64); a.move(kj.id('t2'), 644, 64);
        a.later(300, function () { a.move(kj.id('t1'), 306, 64); a.move(kj.id('t2'), 450, 64); });
      }, wait: 4600 },
      { line: N11.at('h3', 'modal', 'law', 'clo'), say: 'Other responses: <b>modal shift</b>, joint delivery, fair rates. Revised laws now put duties on <b>shippers</b> as well as carriers.', run: function (a) {
        kj.paint(a, J_MAP + ' mid t1 t2 resp law'); kj.wires(a, 'rd'); a.move(kj.id('t1'), 306, 64); a.move(kj.id('t2'), 450, 64);
      }, wait: 4600 },
      { line: N11.at('note', 'take'), say: 'The lesson for any project in Japan: driver time is scarce, so <b>waiting time is lost capacity</b>, and shippers are part of the fix.', run: function (a) {
        kj.paint(a, J_MAP + ' mid t1 t2 resp law moral'); kj.wires(a, 'rd'); a.move(kj.id('t1'), 306, 64); a.move(kj.id('t2'), 450, 64);
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Client case: rescuing a late-shipping DC ======================= */
  var N12 = notes('lg-client-case', [
    ['h', '# Client: Kumo Mart (fictional), DC in Chiba'],
    ['brief', '6,000 online orders a day, carrier cut-off 15:00'],
    ['goal', 'Only 88% ship on time; target 98% before the year-end peak'],
    ['b1', ''],
    ['h2', '# Diagnose with data'],
    ['curve', 'Orders arrive in a hump; staff is flat all day'],
    ['backlog', 'Backlog grows from 09:00 and is still there at 15:00'],
    ['slot', 'Fast movers far from packing: pick rate only 85 lines/h'],
    ['b2', ''],
    ['h3', '# Plan in three phases'],
    ['plan', '1 staff to the curve · 2 re-slot A items · 3 dock schedule'],
    ['result', 'Result: 98% on time with fewer picker hours'],
    ['b3', ''],
    ['h4', '# Hand over'],
    ['hand', 'Freeze changes before peak, SOPs, a weekly KPI review'],
    ['take', 'Measure, fix one cause at a time, leave a routine behind']
  ]);
  var K_HR = ['07', '08', '09', '10', '11', '12', '13', '14'];
  var K_ARR = [300, 600, 900, 1100, 1100, 900, 700, 400];
  var K_CAP1 = [730, 730, 730, 730, 730, 730, 730, 730];
  var K_CAP2 = [450, 650, 850, 1000, 1000, 850, 700, 580];
  var kSim = function (cap) { var b = 0; return K_ARR.map(function (x, k) { b += x; b -= Math.min(b, cap[k]); return b; }); };
  var K_B1 = kSim(K_CAP1), K_B2 = kSim(K_CAP2);
  var K_ORD = sum(K_ARR), K_LATE1 = K_B1[7], K_LATE2 = K_B2[7];
  var K_OT1 = (100 * (K_ORD - K_LATE1) / K_ORD).toFixed(1), K_OT2 = (100 * (K_ORD - K_LATE2) / K_ORD).toFixed(1);
  var K_LPO = 3, K_RATE = [85, 110], K_WAGE = 2000;
  var K_HRS = [sum(K_CAP1) * K_LPO / K_RATE[0], sum(K_CAP2) * K_LPO / K_RATE[1]];
  var K_CPO = K_HRS.map(function (h) { return (h * K_WAGE / K_ORD).toFixed(1); });
  if (K_ORD !== 6000 || K_LATE1 !== 720 || K_LATE2 !== 120 || K_OT1 !== '88.0' || K_OT2 !== '98.0' || K_HRS[0].toFixed(1) !== '206.1' || K_HRS[1].toFixed(1) !== '165.8' ||
    K_CPO.join() !== '68.7,55.3') throw new Error('lg-client-case: data drifted');
  var kc = kit('c');
  var K_SC = 0.2, K_BASE = 340;
  var kBar = function (pre, k, v, dx, tone) {
    var h = Math.round(v * K_SC);
    return kc.box(pre + k, 40 + k * 52 + dx, K_BASE - h, '', { w: 20, h: h, cls: 'lgp-bar ' + tone });
  };
  /* bars that change height between steps: set height and top for each */
  var kSet = function (a, pre, vals) {
    vals.forEach(function (v, k) { var h = Math.round(v * K_SC); a.css(kc.id(pre + k), 'height', h + 'px'); a.move(kc.id(pre + k), 40 + k * 52 + 22, K_BASE - h); });
  };
  var K_AX = K_HR.map(function (h, k) { return 'x' + k; }).join(' ');
  var K_A = jkC('a'), K_C = jkC('p'), K_BL = jkC('b');
  function jkC(pre) { return K_HR.map(function (h, k) { return pre + k; }).join(' '); }
  S.push({
    level: 'pro', id: 'lg-client-case', title: 'Client Case: Rescuing a Late-Shipping DC', pillar: 'Client project', file: 'client-case.md',
    tag: 'A consultant’s path: <b>measure</b> the problem, find the causes in the data, fix them in <b>phases</b>, hand over a routine.',
    code: N12.code,
    html: kc.box('brief', 30, 50, hd('Brief · Kumo Mart, Chiba DC') +
        '<div class="field"><i>Orders a day</i><b>' + num(K_ORD) + '</b></div><div class="field"><i>Carrier cut-off</i><b>15:00</b></div>' +
        '<div class="field"><i>Shipped on time</i><b>' + K_OT1 + '%</b></div><div class="field"><i>Target before peak</i><b>98%</b></div>' +
        li('Ask: “Fix it in 10 weeks, before the year-end peak.”'), { w: 380, cls: 'card blue lgp-card' }) +
      kc.box('ch', 30, 44, '', { w: 430, cls: 'lgp-cap' }) +
      K_HR.map(function (h, k) {
        return kBar('a', k, K_ARR[k], 0, 'blue') + kBar('p', k, K_CAP1[k], 22, 'green') + kBar('b', k, K_B1[k], 0, 'red') +
          kc.box('x' + k, 30 + k * 52, K_BASE + 6, h + ':00', { w: 62, cls: 'lgp-ax lgp-c' });
      }).join('') +
      kc.box('leg', 30, 376, '', { w: 430, cls: 'lgp-ax' }) +
      kc.box('late', 480, 60, '', { w: 300, cls: 'card red lgp-card' }) +
      kc.box('slot', 480, 60, hd('Cause 2 · slotting') + li('Top sellers stored in the far aisles') + li('Walking is about two thirds of picking time') + li('Pick rate only <b>' + K_RATE[0] + ' lines/h</b>', 'bad'), { w: 300, cls: 'card amber lgp-card' }) +
      kc.box('dock', 480, 60, hd('Cause 3 · dock') + li('One carrier collection at 15:00') + li('Loading starts late; trucks wait at the gate') + li('Late orders have no second chance', 'bad'), { w: 300, cls: 'card amber lgp-card' }) +
      kc.box('plan', 480, 50, hd('Plan · 10 weeks') + li('<b>Weeks 1–3</b>: shift start times to follow the order curve; first wave at 07:00') + li('<b>Weeks 4–7</b>: ABC re-slot, A items next to packing') + li('<b>Weeks 8–10</b>: dock slots; a second pickup at 16:30 for late orders') + li('Then <b>freeze</b> changes for the peak'), { w: 300, cls: 'card purple lgp-card' }) +
      kc.box('res', 480, 50, hd('After 10 weeks') +
        '<div class="field"><i>On time</i><b>' + K_OT1 + '% → ' + K_OT2 + '%</b></div><div class="field"><i>Late orders a day</i><b>' + K_LATE1 + ' → ' + K_LATE2 + '</b></div>' +
        '<div class="field"><i>Pick rate (lines/h)</i><b>' + K_RATE[0] + ' → ' + K_RATE[1] + '</b></div><div class="field"><i>Picker hours a day</i><b>' + K_HRS[0].toFixed(1) + ' → ' + K_HRS[1].toFixed(1) + '</b></div>' +
        '<div class="field"><i>Picking cost per order</i><b>¥' + K_CPO[0] + ' → ¥' + K_CPO[1] + '</b></div>', { w: 300, cls: 'card green lgp-card' }) +
      kc.box('hand', 480, 50, hd('Hand over') + li('<b>Risks</b>: peak volume, temp staff, change fatigue on the floor (現場)') + li('Involve shift leaders; explain changes at the morning meeting (朝礼)') + li('Leave SOPs, a KPI dashboard and a <b>weekly review</b> the site runs itself', 'ok'), { w: 300, cls: 'card gray lgp-card' }) +
      kc.moral('Measure, fix one cause at a time, leave a routine'),
    steps: [
      { line: N12.at('h', 'brief', 'goal'), say: 'Kumo Mart’s DC ships only <b>' + K_OT1 + '%</b> of ' + num(K_ORD) + ' daily orders before the 15:00 cut-off. The target is <b>98%</b> before the peak.', run: function (a) {
        kc.paint(a, 'brief');
      }, wait: 4000 },
      { line: N12.at('h2', 'curve'), say: 'First, data. Orders arrive in a <b>hump</b> (blue), peaking at 10–11:00, but picking capacity is <b>flat</b> (green) all day.', run: function (a) {
        kc.paint(a, 'ch leg ' + K_AX + ' ' + K_A + ' ' + K_C); kSet(a, 'p', K_CAP1);
        a.text(kc.id('ch'), 'Orders per hour: arriving (blue) vs capacity (green)'); a.text(kc.id('leg'), 'Capacity ' + K_CAP1[0] + ' orders/h every hour');
      }, wait: 4200 },
      { line: N12.at('backlog'), say: 'So a <b>backlog</b> (red) builds from 09:00. At 15:00, <b>' + K_LATE1 + ' orders</b> are still waiting: they miss the truck.', run: function (a) {
        kc.paint(a, 'ch leg late ' + K_AX + ' ' + K_BL + ' ' + K_C); kSet(a, 'p', K_CAP1); kSet(a, 'b', K_B1); kc.tone(a, 'late', 'red');
        K_B1.forEach(function (v, k) { a.move(kc.id('b' + k), 40 + k * 52, K_BASE - Math.round(v * K_SC)); });
        a.text(kc.id('ch'), 'Backlog at the end of each hour (red)'); a.text(kc.id('leg'), 'Capacity ' + K_CAP1[0] + ' orders/h every hour');
        a.text(kc.id('late'), hd('Cause 1 · staffing') + li('Backlog at 15:00: <b>' + K_LATE1 + '</b> orders', 'bad') + li('On time = (' + num(K_ORD) + ' − ' + K_LATE1 + ') ÷ ' + num(K_ORD) + ' = <b>' + K_OT1 + '%</b>'));
      }, wait: 4400 },
      { line: N12.at('slot'), say: 'Second cause: the top sellers sit in the far aisles. Walking dominates, and the pick rate is only <b>' + K_RATE[0] + '</b> lines per hour.', run: function (a) {
        kc.paint(a, 'ch leg slot ' + K_AX + ' ' + K_BL + ' ' + K_C); kSet(a, 'p', K_CAP1); kSet(a, 'b', K_B1);
        K_B1.forEach(function (v, k) { a.move(kc.id('b' + k), 40 + k * 52, K_BASE - Math.round(v * K_SC)); });
        a.text(kc.id('ch'), 'Backlog at the end of each hour (red)'); a.text(kc.id('leg'), 'Capacity ' + K_CAP1[0] + ' orders/h every hour');
      }, wait: 4000 },
      { line: N12.at('slot'), say: 'Third cause: there is only <b>one carrier pickup</b>, and loading starts late, so any order after the rush has no second chance.', run: function (a) {
        kc.paint(a, 'ch leg dock ' + K_AX + ' ' + K_BL + ' ' + K_C); kSet(a, 'p', K_CAP1); kSet(a, 'b', K_B1);
        K_B1.forEach(function (v, k) { a.move(kc.id('b' + k), 40 + k * 52, K_BASE - Math.round(v * K_SC)); });
        a.text(kc.id('ch'), 'Backlog at the end of each hour (red)'); a.text(kc.id('leg'), 'Capacity ' + K_CAP1[0] + ' orders/h every hour');
      }, wait: 4000 },
      { line: N12.at('h3', 'plan'), say: 'The plan has <b>three phases</b>, one cause each, so every change can be measured before the next.', run: function (a) {
        kc.paint(a, 'ch leg plan ' + K_AX + ' ' + K_A + ' ' + K_C); kSet(a, 'p', K_CAP1);
        a.text(kc.id('ch'), 'Orders per hour: arriving (blue) vs capacity (green)'); a.text(kc.id('leg'), 'Capacity ' + K_CAP1[0] + ' orders/h every hour');
      }, wait: 4200 },
      { line: N12.at('result'), say: 'Capacity now <b>follows the curve</b>. The backlog at 15:00 falls from ' + K_LATE1 + ' to <b>' + K_LATE2 + '</b>: <b>' + K_OT2 + '%</b> on time.', run: function (a) {
        kc.paint(a, 'ch leg ' + K_AX + ' ' + K_A + ' ' + K_C + ' late'); kSet(a, 'p', K_CAP2);
        a.text(kc.id('ch'), 'Orders per hour: arriving (blue) vs new capacity (green)'); a.text(kc.id('leg'), 'Same people, new start times; capacity follows the orders');
        a.text(kc.id('late'), hd('Phase 1 result') + li('Backlog at 15:00: <b>' + K_LATE2 + '</b> orders', 'ok') + li('On time = (' + num(K_ORD) + ' − ' + K_LATE2 + ') ÷ ' + num(K_ORD) + ' = <b>' + K_OT2 + '%</b>'));
        kc.tone(a, 'late', 'green');
      }, wait: 4400 },
      { line: N12.at('result'), say: 'With re-slotting the pick rate rises to <b>' + K_RATE[1] + '</b>, so picker hours fall from ' + K_HRS[0].toFixed(1) + ' to <b>' + K_HRS[1].toFixed(1) + '</b> a day.', run: function (a) {
        kc.paint(a, 'ch leg res ' + K_AX + ' ' + K_A + ' ' + K_C); kSet(a, 'p', K_CAP2); kc.tone(a, 'late', 'red');
        a.text(kc.id('ch'), 'Orders per hour: arriving (blue) vs new capacity (green)'); a.text(kc.id('leg'), 'Same people, new start times; capacity follows the orders');
      }, wait: 4200 },
      { line: N12.at('h4', 'hand', 'take'), say: 'Before the peak, <b>freeze</b> changes and hand over SOPs and a weekly KPI review that the site team runs itself.', run: function (a) {
        kc.paint(a, 'ch leg hand moral ' + K_AX + ' ' + K_A + ' ' + K_C); kSet(a, 'p', K_CAP2); kc.tone(a, 'late', 'red');
        a.text(kc.id('ch'), 'Orders per hour: arriving (blue) vs new capacity (green)'); a.text(kc.id('leg'), 'Same people, new start times; capacity follows the orders');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lg-last-mile': {
      facts: [
        ['Last mile (ラストワンマイル)', 'The final delivery leg to the customer; often the costliest per parcel.'],
        ['Drop density', 'Parcels or stops per km or per hour; the main driver of cost per parcel.'],
        ['First-attempt delivery rate', 'Share of parcels delivered on the first try.'],
        ['再配達 (redelivery)', 'Second delivery after a failed attempt; a long-running public issue in Japan.'],
        ['置き配', 'Leaving the parcel at the door or another agreed place without a signature.']
      ],
      pitfalls: [
        'Comparing cost per parcel across areas without adjusting for density.',
        'Offering very narrow time slots for free: routes become inefficient.',
        'Introducing 置き配 without photo proof or clear rules for theft and damage.'
      ],
      uses: [
        'Pricing delivery for an online shop by area.',
        'Choosing where to place lockers or pickup points.',
        'Designing customer messages (ETA, reschedule links) to cut failed attempts.'
      ],
      interview: [
        { q: 'How would you cut failed deliveries?', a: 'Give customers choices before the van leaves: time slots, a reschedule link, lockers, store pickup or leave-at-door. Send an ETA on the day. Measure first-attempt success per area and option.' },
        { q: 'Why is the last mile so expensive?', a: 'Each stop serves only one or a few parcels, so the driver’s time, the van and the walk to the door are shared by very little volume. Failed attempts add whole extra stops.' }
      ]
    },
    'lg-japan-2024': {
      facts: [
        ['物流の2024年問題', 'The “2024 problem”: capacity risk after the overtime cap started to apply to truck drivers in April 2024.'],
        ['Overtime cap', '960 hours a year for truck drivers (720 for most workers under the same reform).'],
        ['改善基準告示', 'Working-time standards for drivers: restraint time, rest periods, driving time.'],
        ['荷待ち', 'Waiting at the shipper’s or consignee’s site before loading or unloading.'],
        ['中継輸送', 'Relay transport: drivers swap loads or trailers at a midpoint so each can return home.'],
        ['物流統括管理者', 'Chief logistics officer that large shippers must appoint under the revised law.']
      ],
      pitfalls: [
        'Treating it as a carriers-only problem: waiting time and loading work are set by shippers.',
        'Quoting old figures as current: rules and estimates change; check the latest official guidance.',
        'Planning long single-driver routes that only work by breaking the limits.'
      ],
      uses: [
        'Redesigning a shipper’s dock schedule with a booking system.',
        'Building a relay or modal-shift plan for a long-haul lane.',
        'Explaining to a client why freight rates and lead times changed.'
      ],
      interview: [
        { q: 'What is Japan’s 2024 logistics problem?', a: 'From April 2024 the overtime cap (960 hours a year) applied to truck drivers, and their working-time standards were tightened. With an ageing, shrinking driver pool, the same freight needs more drivers or more efficient work, so capacity and lead times are at risk.' },
        { q: 'What can a shipper do about it?', a: 'Cut waiting at its docks with booked slots, use pallets instead of hand loading, order earlier and in fuller loads, accept longer lead times where possible, support relay and modal shift, and pay fair rates. Large shippers must also appoint a chief logistics officer.' }
      ]
    },
    'lg-client-case': {
      facts: [
        ['On-time shipping', 'Orders shipped before the carrier cut-off ÷ orders due that day.'],
        ['Order profile', 'How orders arrive over the day and their size; shapes staffing.'],
        ['Labour planning', 'Matching staff hours to the expected work curve, not a flat shift.'],
        ['Peak freeze', 'No process or system changes in the weeks before and during peak.'],
        ['SOP', 'Standard operating procedure: the agreed way of doing a task.']
      ],
      pitfalls: [
        'Starting with a solution (more people, a new system) before measuring the cause.',
        'Changing everything at once: nobody can tell which change helped.',
        'Leaving without a routine: results fade when the project team goes.'
      ],
      uses: [
        'Running a 3PL improvement project for a client.',
        'Preparing a site for the year-end peak.',
        'Presenting a before/after case to a steering committee.'
      ],
      interview: [
        { q: 'A DC misses its cut-off every day. Where do you start?', a: 'Measure orders arriving per hour against capacity per hour, then look at where time goes in picking and at the dock. Fix the largest cause first and measure again.' },
        { q: 'How do you make improvements stick on a Japanese site?', a: 'Involve shift leaders early, explain each change at the morning meeting, write simple SOPs with the floor team, and hand over a weekly KPI review the site runs without you.' }
      ]
    }
  });
})();
