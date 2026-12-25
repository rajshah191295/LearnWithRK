/* Travel & Airlines track: Advanced lessons (level 'adv'): irregular operations, overbooking and passenger rights, and digital/AI offers with guardrails. General education, not legal advice.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Hoshi Air, airline code ZZ). CSS: core.css + advanced.css (prefix tvl-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var f = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="tvl-li' + (c ? ' tvl-' + c : '') + '">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is tvl-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'tvl-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral tvl-moral hidden' }); },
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

  /* ======================= 1. Irregular operations ======================= */
  var N1 = notes('ta-irops', [
    ['h', '# One aircraft, four flights a day'],
    ['turn', 'Minimum turn 35 min; scheduled turn 40 min = 5 min buffer'],
    ['b1', ''],
    ['h2', '# A delay spreads'],
    ['hit', 'Fog: the first flight leaves 60 min late'],
    ['prop', 'Each turn absorbs only its buffer: the delay rolls on'],
    ['crew', 'Crew B must finish by 16:30: flight 4 now breaks the limit'],
    ['b2', ''],
    ['h3', '# Recovery'],
    ['opts', 'Options: swap aircraft, cancel a round trip, call reserve crew'],
    ['swap', 'Swap: the spare aircraft takes flights 3 and 4 on time'],
    ['trade', 'Buffers and spares cost money; delays cost more']
  ]);
  /* minutes after 06:00. legs: [route, scheduled departure, block minutes, passengers] */
  var R_LEGS = [['HND–CTS', 60, 95, 160], ['CTS–HND', 195, 95, 150], ['HND–FUK', 330, 115, 170], ['FUK–HND', 485, 105, 165]];
  var R_MINT = 35, R_DLY = 60, R_LIMIT = 630;
  var R_ACT = (function () {
    var out = [], ready = -1;
    R_LEGS.forEach(function (l, k) {
      var dep = k === 0 ? l[1] + R_DLY : Math.max(l[1], ready + R_MINT);
      out.push([dep, dep - l[1]]); ready = dep + l[2];
    });
    return out;
  })();
  var R_DELAYS = R_ACT.map(function (x) { return x[1]; });
  var R_TOT = sum(R_DELAYS), R_PAX = sum(R_LEGS.map(function (l) { return l[3]; }));
  var R_END = R_ACT[3][0] + R_LEGS[3][2], R_PLANEND = R_LEGS[3][1] + R_LEGS[3][2];
  var R_TOT2 = R_DELAYS[0] + R_DELAYS[1], R_PAX2 = R_LEGS[0][3] + R_LEGS[1][3];
  var R_FREE = R_ACT[1][0] + R_LEGS[1][2];
  var hm = function (m) { var t = 360 + m, h = Math.floor(t / 60), mm = t % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
  if (R_DELAYS.join() !== '60,55,50,45' || R_TOT !== 210 || R_PAX !== 645 || hm(R_END) !== '16:35' || hm(R_PLANEND) !== '15:50' ||
      R_TOT2 !== 115 || R_PAX2 !== 310 || hm(R_FREE) !== '11:45' || R_LEGS[1][1] - (R_LEGS[0][1] + R_LEGS[0][2]) !== 40) throw new Error('ta-irops: data drifted');
  var kr = kit('r');
  var RX = function (m) { return 110 + m; };
  var R_Y = [90, 158, 226];
  var leg = function (k, row, l, dep, late, tone) {
    return kr.box(k, RX(dep), R_Y[row], l[0] + (late ? '<span class="tvl-late">+' + late + '</span>' : ''), { w: l[2], h: 30, cls: 'tvl-bar tvl-leg ' + tone });
  };
  var rHtml = '';
  [60, 180, 300, 420, 540, 660].forEach(function (m, k) { rHtml += kr.box('t' + k, RX(m) - 20, 58, hm(m), { w: 40, cls: 'tvl-ax tvl-c' }); });
  R_LEGS.forEach(function (l, k) {
    rHtml += leg('p' + k, 0, l, l[1], 0, 'blue');
    if (k < 3) rHtml += kr.box('g' + k, RX(l[1] + l[2]), R_Y[0], '40', { w: 40, h: 30, cls: 'tvl-bar tvl-hollow tvl-mid gray' });
    rHtml += leg('a' + k, 1, l, R_ACT[k][0], R_DELAYS[k], k ? 'amber' : 'red');
    if (k >= 2) rHtml += leg('x' + k, 2, l, l[1], 0, 'green');
  });
  var R_P = 'p0 p1 p2 p3', R_A = 'a0 a1 a2 a3', R_AX = 't0 t1 t2 t3 t4 t5 lp la';
  var rCard = function (k, x, title, tone, rows) {
    return kr.box(k, x, 268, hd(title) + rows.map(function (r) { return fld(r[0], r[1]); }).join(''), { w: 370, cls: 'card ' + tone + ' tvl-card tvl-tight' });
  };
  S.push({
    level: 'adv', id: 'ta-irops', title: 'Irregular Operations: How One Delay Spreads', pillar: 'Operations risk', file: 'irops.md',
    tag: 'One late morning flight can delay a whole day: <b>buffers, spares and crew limits</b> decide how far it spreads.',
    code: N1.code,
    html:
      kr.box('ttl', 20, 16, f('Aircraft JA01ZZ · Hoshi Air · minimum turn {0} min', R_MINT), { w: 470, cls: 'tvl-tag blue' }) +
      kr.box('lp', 14, R_Y[0] + 4, 'Plan', { w: 90, cls: 'tvl-cap' }) +
      kr.box('la', 14, R_Y[1] + 4, 'Actual', { w: 90, cls: 'tvl-cap' }) +
      kr.box('ls', 14, R_Y[2] - 2, 'Spare JA02ZZ', { w: 90, cls: 'tvl-cap' }) +
      rHtml +
      kr.box('lim', RX(R_LIMIT), 52, '', { w: 2, h: 210, cls: 'tvl-vline red' }) +
      kr.box('liml', RX(R_LIMIT) - 150, 22, 'Crew B limit 16:30', { w: 146, cls: 'tvl-ax tvl-r' }) +
      kr.box('spa', RX(0), R_Y[2] + 6, f('JA01ZZ is free at {0} and becomes the spare', hm(R_FREE)), { w: 320, cls: 'tvl-cap' }) +
      rCard('c1', 20, 'No action: the delay rolls on', 'red', [['Delay minutes (arrivals)', R_TOT], ['Passengers delayed', R_PAX], ['Flight 4 lands', hm(R_END)]]) +
      rCard('c2', 410, 'Swap to the spare aircraft', 'green', [['Delay minutes (arrivals)', R_TOT2], ['Passengers delayed', R_PAX2], ['Flight 4 lands', hm(R_PLANEND)]]) +
      kr.box('opt', 410, 268, hd('Recovery options') + li('Swap to a spare aircraft') + li('Cancel one round trip') + li('Call a reserve crew'), { w: 370, cls: 'card purple tvl-card' }) +
      kr.moral('Buffers and spares cost money; delays cost more', 412),
    steps: [
      { line: N1.at('h'), say: f('Aircraft JA01ZZ flies <b>four flights</b> today: Haneda–Sapporo and back, then Haneda–Fukuoka and back, carrying {0} passengers.', R_PAX), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P);
      }, wait: 3800 },
      { line: N1.at('turn'), say: f('Between flights it needs at least <b>{0} minutes</b> to unload, clean, refuel and board. The schedule gives 40, so each turn has a <b>5-minute buffer</b>.', R_MINT), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2'); a.flash(kr.id('g0'));
      }, wait: 4000 },
      { line: N1.at('h2', 'hit'), say: f('Morning fog at Haneda: the first flight leaves <b>{0} minutes late</b>.', R_DLY), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 a0');
      }, wait: 3400 },
      { line: N1.at('prop'), say: f('Each turn absorbs only its 5 minutes, so the delay <b>rolls on</b>: +{0}, +{1}, +{2}. This is <b>knock-on</b> (reactionary) delay.', R_DELAYS[1], R_DELAYS[2], R_DELAYS[3]), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 ' + R_A);
      }, wait: 4000 },
      { line: N1.at('prop'), say: f('Without action: <b>{0} delay minutes</b> on arrival and <b>{1} passengers</b> late. Connections and the next morning’s first flights are at risk too.', R_TOT, R_PAX), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 ' + R_A + ' c1');
      }, wait: 4000 },
      { line: N1.at('crew'), say: f('Worse, the crew of flights 3–4 must finish by <b>16:30</b>. Flight 4 would land at <b>{0}</b>: the duty limit makes it impossible with this crew.', hm(R_END)), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 ' + R_A + ' c1 lim liml'); a.flash(kr.id('a3'));
      }, wait: 4200 },
      { line: N1.at('h3', 'opts'), say: 'The <b>operations control centre</b> (OCC) looks at its options: swap aircraft, cancel a round trip, or call a reserve crew. Each has a cost.', run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ' + R_P + ' g0 g1 g2 ' + R_A + ' c1 lim liml opt');
      }, wait: 4000 },
      { line: N1.at('swap'), say: f('A spare aircraft, JA02ZZ, waits at Haneda. It takes flights 3 and 4 <b>on time</b>; JA01ZZ lands at {0} and becomes the new spare. Delay minutes fall to <b>{1}</b>.', hm(R_FREE), R_TOT2), run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ls ' + R_P + ' a0 a1 x2 x3 spa c1 c2 lim liml');
      }, wait: 4400 },
      { line: N1.at('trade'), say: 'Longer buffers waste aircraft time and a spare aircraft earns nothing most days. Airlines pay for both because a spreading delay costs more: hotels, missed connections, crew and trust.', run: function (a) {
        kr.paint(a, 'ttl ' + R_AX + ' ls ' + R_P + ' a0 a1 x2 x3 c1 c2 lim liml moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Overbooking ======================= */
  var N2 = notes('ta-overbooking', [
    ['h', '# Some booked passengers never show'],
    ['ns', 'Show-up rate 94%: 180 bookings → about 169 passengers'],
    ['spoil', 'An empty seat loses a fare (¥16,400)'],
    ['db', 'Denied boarding costs more (¥40,000 here)'],
    ['b1', ''],
    ['h2', '# Pick the booking limit'],
    ['tbl', 'Expected cost = empty seats × fare + denied × cost'],
    ['best', 'The lowest expected cost wins, not zero risk'],
    ['b2', ''],
    ['h3', '# Rules and fairness'],
    ['vol', 'Ask for volunteers first, with an offer'],
    ['law', 'EU: fixed compensation by law · Japan: airline’s own rules'],
    ['move', 'A higher denied-boarding cost lowers the best limit']
  ]);
  var O_CAP = 180, O_SHOW = 0.94, O_FARE = 16400, O_DB = 40000, O_DB2 = 80000;
  var O_N = [180, 184, 188, 190, 192, 196];
  var oStats = function (n) {
    var q = 1 - O_SHOW, pr = Math.pow(q, n), e = 0, d = 0, pd = 0;
    for (var k = 0; k <= n; k++) {
      if (k > 0) pr = pr * (n - k + 1) / k * O_SHOW / q;
      if (k < O_CAP) e += pr * (O_CAP - k);
      if (k > O_CAP) { d += pr * (k - O_CAP); pd += pr; }
    }
    return { e: e, d: d, pd: pd };
  };
  var O_ST = O_N.map(oStats);
  var oCost = function (s, db) { return Math.round(O_FARE * s.e + db * s.d); };
  var O_C = O_ST.map(function (s) { return oCost(s, O_DB); }), O_C2 = O_ST.map(function (s) { return oCost(s, O_DB2); });
  var oBest = function (c) { var b = 0; c.forEach(function (v, k) { if (v < c[b]) b = k; }); return b; };
  var O_B = oBest(O_C), O_B2 = oBest(O_C2);
  if (O_C.join() !== '177120,115739,66394,61920,80444,180159' || O_N[O_B] !== 190 || O_N[O_B2] !== 188 || O_C2[O_B2] !== 75331 ||
      O_ST[0].e.toFixed(1) !== '10.8' || (100 * O_ST[O_B].pd).toFixed(1) !== '29.1' || Math.round(O_CAP * O_SHOW) !== 169) throw new Error('ta-overbooking: data drifted');
  var ko = kit('o');
  var O_COLS = ['Booking limit', 'Empty seats', 'Denied', 'Expected cost'];
  var oRow = function (cells, b) { return '<div class="tvl-orow' + (b ? ' tvl-oh' : '') + '">' + cells.map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>'; };
  var O_PX = 250 / 182000;
  var oHtml = ko.box('hdr', 20, 56, oRow(O_COLS, 1), { w: 440, cls: 'tvl-otab' });
  O_N.forEach(function (n, k) {
    oHtml += ko.box('r' + k, 20, 86 + 34 * k, oRow([n, O_ST[k].e.toFixed(1), O_ST[k].d.toFixed(2), yen(O_C[k])]), { w: 440, cls: 'tvl-otab card gray' });
    oHtml += ko.box('b' + k, 480, 92 + 34 * k, yen(O_C[k]), { w: Math.round(O_C[k] * O_PX), h: 22, cls: 'tvl-bar ' + (k === O_B ? 'green' : 'gray') });
  });
  var O_R = 'r1 r2 r3 r4 r5', O_BS = 'b0 b1 b2 b3 b4 b5';
  S.push({
    level: 'adv', id: 'ta-overbooking', title: 'Overbooking, No-Shows and Passenger Rights', pillar: 'Regulation & risk', file: 'overbooking.md',
    tag: 'Airlines sell more seats than they have because some passengers never show: the limit is a <b>priced risk</b> with rules attached.',
    code: N2.code,
    html:
      ko.box('ttl', 20, 16, f('ZZ 101 · {0} seats · show-up rate {1}% · fare {2} · denied boarding {3}', O_CAP, Math.round(100 * O_SHOW), yen(O_FARE), yen(O_DB)), { w: 760, cls: 'tvl-tag blue' }) +
      oHtml +
      ko.box('bh', 480, 60, 'Expected cost per flight', { w: 300, cls: 'tvl-cap' }) +
      ko.box('risk', 480, 300, f('At {0}: a <b>{1}%</b> chance that someone is denied boarding', O_N[O_B], (100 * O_ST[O_B].pd).toFixed(1)), { w: 300, cls: 'tvl-tag amber' }) +
      ko.box('vol', 20, 292, hd('Volunteers first') + li('Gate asks: “Fly later for a voucher?”') + li('Only then deny boarding, by clear rules'), { w: 440, cls: 'card purple tvl-card' }) +
      ko.box('law', 20, 292, hd('Rules differ by market') + li('<b>EU</b>: fixed compensation by law (€250, €400 or €600 by distance)') + li('<b>Japan</b>: no EU-style law; each airline’s conditions of carriage'), { w: 760, cls: 'card gray tvl-card' }) +
      ko.box('mv', 480, 300, f('Denied boarding at {0}: best limit falls to <b>{1}</b>', yen(O_DB2), O_N[O_B2]), { w: 300, cls: 'tvl-tag red' }) +
      ko.moral('Overbooking is a priced risk: model it, ask volunteers, follow the rules', 410),
    steps: [
      { line: N2.at('h', 'ns'), say: f('Hoshi Air’s history shows <b>{0}%</b> of booked passengers show up. Sell exactly {1} seats and about <b>{2}</b> passengers come: {3} seats fly empty on average.', Math.round(100 * O_SHOW), O_CAP, Math.round(O_CAP * O_SHOW), O_ST[0].e.toFixed(1)), run: function (a) {
        ko.paint(a, 'ttl hdr r0'); ko.mark(a, 'r0 ' + O_R, '', 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('spoil'), say: f('Each empty seat is a lost fare of {0}. Expected cost with no overbooking: {1} × {0} = <b>{2}</b> per flight.', yen(O_FARE), O_ST[0].e.toFixed(1), yen(O_C[0])), run: function (a) {
        ko.paint(a, 'ttl hdr r0'); ko.mark(a, 'r0 ' + O_R, 'r0', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('db'), say: f('So the airline accepts more bookings than seats. If more than {0} show, someone is <b>denied boarding</b>: compensation, rebooking and goodwill, here <b>{1}</b> per person.', O_CAP, yen(O_DB)), run: function (a) {
        ko.paint(a, 'ttl hdr r0'); ko.mark(a, 'r0 ' + O_R, '', 'tvl-on');
      }, wait: 4000 },
      { line: N2.at('h2', 'tbl'), say: 'For each booking limit, the expected empty seats and denied passengers follow from the 94% show-up rate (a binomial model). More bookings: fewer empty seats, more denials.', run: function (a) {
        ko.paint(a, 'ttl hdr r0 ' + O_R); ko.mark(a, 'r0 ' + O_R, '', 'tvl-on');
      }, wait: 4400 },
      { line: N2.at('best'), say: f('Add both costs: the cheapest limit is <b>{0}</b>, at <b>{1}</b> per flight, about a third of the cost of not overbooking.', O_N[O_B], yen(O_C[O_B])), run: function (a) {
        ko.paint(a, 'ttl hdr bh r0 ' + O_R + ' ' + O_BS); ko.mark(a, 'r0 ' + O_R, 'r' + O_B, 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('best'), say: f('The best limit is not risk-free: at {0} there is a <b>{1}%</b> chance that at least one passenger is denied. The model minimises the average, not the worst day.', O_N[O_B], (100 * O_ST[O_B].pd).toFixed(1)), run: function (a) {
        ko.paint(a, 'ttl hdr bh r0 ' + O_R + ' ' + O_BS + ' risk'); ko.mark(a, 'r0 ' + O_R, 'r' + O_B, 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('h3', 'vol'), say: 'When the flight is oversold, the gate first asks for <b>volunteers</b> with an offer (a voucher, miles, a later flight). Most oversales end here, with no one forced off.', run: function (a) {
        ko.paint(a, 'ttl hdr r0 ' + O_R + ' vol risk'); ko.mark(a, 'r0 ' + O_R, 'r' + O_B, 'tvl-on');
      }, wait: 4200 },
      { line: N2.at('law'), say: 'Rules differ: in the <b>EU</b> a regulation sets fixed compensation by distance. <b>Japan</b> has no EU-style law, so each airline’s conditions of carriage and volunteer schemes apply.', run: function (a) {
        ko.paint(a, 'ttl hdr r0 ' + O_R + ' law'); ko.mark(a, 'r0 ' + O_R, 'r' + O_B, 'tvl-on');
      }, wait: 4400 },
      { line: N2.at('move'), say: f('A stricter law or a worse PR risk raises the cost of a denial. At {0}, the best limit falls to <b>{1}</b>. The model turns policy into a number.', yen(O_DB2), O_N[O_B2]), run: function (a) {
        ko.paint(a, 'ttl hdr bh r0 ' + O_R + ' ' + O_BS + ' vol mv moral'); ko.mark(a, 'r0 ' + O_R, 'r' + O_B2, 'tvl-on');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Digital and AI: offers and orders ======================= */
  var N3 = notes('ta-ai-offers', [
    ['h', '# From filed fares to offers'],
    ['old', 'Old: fares filed in advance; extras sold separately'],
    ['offer', 'New: the airline builds bundles for each request (NDC)'],
    ['order', 'One order instead of PNR + ticket + EMD (IATA ONE Order)'],
    ['b1', ''],
    ['h2', '# Where AI helps'],
    ['fc', 'Demand forecasting for revenue management'],
    ['rank', 'Personalised offers, tested against a control group'],
    ['ops', 'Disruption rebooking, chat assistants, predictive maintenance'],
    ['b2', ''],
    ['h3', '# Guardrails'],
    ['guard', 'Total price shown, no sensitive data, privacy law (APPI, GDPR)'],
    ['human', 'Humans decide on safety; models are monitored for drift']
  ]);
  var D_BUN = [['Light', 14000, 'Seat only · no bag', 'gray'], ['Standard', 16500, 'Bag + seat choice', 'blue'], ['Flex', 23000, 'Bag + seat + free changes', 'purple']];
  var D_OLD = [['Fare K', 17000], ['Checked bag', 2000], ['Seat choice', 1000]];
  var D_V = 10000, D_FARE = 15000, D_A = { conv: 0.030, anc: 900 }, D_B = { conv: 0.033, anc: 1050 };
  var dRev = function (g) { return Math.round(D_V * g.conv) * (D_FARE + g.anc); };
  var D_RA = dRev(D_A), D_RB = dRev(D_B), D_UP = (100 * (D_RB / D_RA - 1)).toFixed(1);
  if (D_RA !== 4770000 || D_RB !== 5296500 || D_UP !== '11.0' || sum(D_OLD.map(function (r) { return r[1]; })) !== 20000) throw new Error('ta-ai-offers: data drifted');
  var kd = kit('d');
  var dHtml = D_BUN.map(function (b, k) {
    return kd.box('u' + k, 20 + 180 * k, 20, hd(b[0]) + '<div class="tvl-kv">' + yen(b[1]) + '</div><div class="tvl-kf">' + b[2] + '</div>', { w: 168, style: 'min-height:104px', cls: 'card ' + b[3] + ' tvl-card tvl-tile' });
  }).join('');
  var D_AI = [['fc', '📈', 'Demand forecasting', 'Revenue management'], ['rk', '🎯', 'Offer ranking', 'Which bundle to show first'], ['dis', '🔁', 'Disruption rebooking', 'Options before the queue'], ['mx', '🔧', 'Predictive maintenance', 'Sensor data → checks']];
  dHtml += D_AI.map(function (x, k) { return kd.box(x[0], 570, 20 + 60 * k, '<b>' + x[1] + ' ' + x[2] + '</b><small>' + x[3] + '</small>', { w: 210, h: 52, cls: 'tvl-node green' }); }).join('');
  var D_ALLAI = 'fc rk dis mx', D_U = 'u0 u1 u2';
  S.push({
    level: 'adv', id: 'ta-ai-offers', title: 'Digital and AI: From Fares to Offers', pillar: 'Digital & AI', file: 'ai-offers.md',
    tag: 'Airlines are moving from <b>filed fares</b> to <b>offers and orders</b>, with AI choosing and pricing, inside clear guardrails.',
    code: N3.code,
    html: dHtml +
      kd.box('old', 20, 20, hd('Old way: one fare, extras later') + D_OLD.map(function (r) { return fld(r[0], yen(r[1])); }).join(''), { w: 528, cls: 'card gray tvl-card' }) +
      kd.box('ord', 20, 134, hd('One order record') + li('Replaces PNR + e-ticket + EMDs') + li('Every product and payment in one place'), { w: 528, cls: 'card blue tvl-card' }) +
      kd.box('ab', 20, 134, hd(f('A/B test · revenue per {0} visitors', num(D_V))) +
        fld(f('Control: {0}% buy · {1} extras', (100 * D_A.conv).toFixed(1), yen(D_A.anc)), yen(D_RA)) +
        fld(f('AI ranking: {0}% buy · {1} extras', (100 * D_B.conv).toFixed(1), yen(D_B.anc)), yen(D_RB)) +
        fld('<b>Uplift</b>', '+' + D_UP + '%'), { w: 528, cls: 'card green tvl-card' }) +
      kd.box('grd', 20, 276, hd('Guardrails') + li('Show the total price; never price on sensitive personal data') + li('Follow privacy law: APPI in Japan, GDPR in the EU') + li('Certified engineers sign off maintenance; watch models for drift'), { w: 760, cls: 'card red tvl-card' }) +
      kd.box('drift', 570, 270, 'A sudden shock (a pandemic) breaks forecasts built on history', { w: 210, cls: 'tvl-tag amber' }) +
      kd.moral('AI picks and prices the offer; rules decide what it may use', 414),
    steps: [
      { line: N3.at('h', 'old'), say: f('The old way: fares are <b>filed in advance</b> with a fare distributor and shown the same to everyone. Bags and seats are sold later, often invisible in agency screens. Total here: {0}.', yen(20000)), run: function (a) {
        kd.paint(a, 'old');
      }, wait: 4200 },
      { line: N3.at('offer'), say: 'With <b>NDC</b> the airline builds <b>offers</b> per request: bundles such as Light, Standard and Flex, with pictures and seat maps, to its own site and to agencies alike.', run: function (a) {
        kd.paint(a, D_U); kd.mark(a, D_U, 'u1', 'tvl-on');
      }, wait: 4200 },
      { line: N3.at('order'), say: 'IATA’s <b>ONE Order</b> idea goes further: one <b>order</b> record holds every product and payment, replacing the separate PNR, e-ticket and EMDs.', run: function (a) {
        kd.paint(a, D_U + ' ord'); kd.mark(a, D_U, '', 'tvl-on');
      }, wait: 4200 },
      { line: N3.at('h2', 'fc'), say: 'AI use case 1: <b>demand forecasting</b>. Revenue management systems forecast bookings per flight and class to set the limits you met in the fare lessons.', run: function (a) {
        kd.paint(a, D_U + ' ord fc'); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, 'fc', 'tvl-on');
      }, wait: 4000 },
      { line: N3.at('rank'), say: f('Use case 2: <b>offer ranking</b>. A model picks which bundle to show first. Against a control group, more visitors buy and add extras: revenue per {0} visitors rises <b>{1}%</b>.', num(D_V), D_UP), run: function (a) {
        kd.paint(a, D_U + ' ab fc rk'); kd.mark(a, D_U, 'u1', 'tvl-on'); kd.mark(a, D_ALLAI, 'rk', 'tvl-on');
      }, wait: 4400 },
      { line: N3.at('ops'), say: 'Use cases 3 and 4: <b>disruption rebooking</b> offers new flights in the app before passengers queue, and <b>predictive maintenance</b> flags parts from sensor data before they fail.', run: function (a) {
        kd.paint(a, D_U + ' ab ' + D_ALLAI); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, 'dis mx', 'tvl-on');
      }, wait: 4400 },
      { line: N3.at('h3', 'guard'), say: 'Guardrails come first: show the <b>total price</b>, never price on sensitive personal data, and follow privacy law such as <b>APPI</b> in Japan and <b>GDPR</b> in the EU.', run: function (a) {
        kd.paint(a, D_U + ' ab ' + D_ALLAI + ' grd'); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, '', 'tvl-on');
      }, wait: 4400 },
      { line: N3.at('human'), say: 'Models trained on history fail when the world changes: a pandemic broke most demand forecasts. Monitor for <b>drift</b>, keep a fallback, and leave safety decisions to certified people.', run: function (a) {
        kd.paint(a, D_U + ' ab fc rk dis drift'); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, 'fc', 'tvl-on');
      }, wait: 4400 },
      { line: N3.at('offer', 'human'), say: 'So AI is a strong helper for <b>choosing and pricing offers</b> and for disruption, but the airline’s rules decide what data it may use and who signs off.', run: function (a) {
        kd.paint(a, D_U + ' ab ' + D_ALLAI + ' grd moral'); kd.mark(a, D_U, '', 'tvl-on'); kd.mark(a, D_ALLAI, '', 'tvl-on');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ta-irops': {
      facts: [['IROPS', 'Irregular operations: delays, diversions, cancellations'], ['Turnaround', 'Ground time between arrival and next departure'], ['Knock-on delay', 'Delay caused by an earlier late flight (reactionary delay)'], ['OCC', 'Operations control centre: decides swaps, cancellations, crew changes'], ['Crew duty limit', 'Legal maximum duty time for pilots and cabin crew']],
      pitfalls: ['Fixing the first flight and ignoring the rest of the rotation.', 'Forgetting crew duty limits until the crew times out at the gate.', 'Cutting buffers to raise aircraft use without measuring the delay cost.'],
      uses: ['OCC teams re-plan rotations several times on a bad-weather day.', 'Schedule planners set block times and turn buffers from delay history.', 'Recovery tools suggest swaps and cancellations with the lowest total cost.'],
      interview: [{ q: 'Why might an airline cancel a round trip on purpose during a delay?', a: 'Cancelling one round trip lets the aircraft skip ahead and get back on schedule, protecting the rest of the day’s flights and crew limits. Fewer passengers are hurt overall than if every later flight runs late.' }]
    },
    'ta-overbooking': {
      facts: [['No-show', 'A booked passenger who does not travel'], ['Authorisation level', 'How many bookings to accept above capacity'], ['Spoilage', 'Seats that fly empty although demand existed'], ['Denied boarding', 'Refusing a confirmed passenger because the flight is full'], ['EU261', 'EU regulation on compensation for denied boarding, cancellation and long delay']],
      pitfalls: ['Using one show-up rate for every route, day and fare class.', 'Optimising only the average and ignoring the worst-case days.', 'Denying boarding before asking for volunteers.'],
      uses: ['Revenue management systems set overbooking limits per flight automatically.', 'Gate staff run volunteer offers on oversold flights.', 'Legal teams map passenger-rights rules for every market the airline flies to.'],
      interview: [{ q: 'Why not just stop overbooking to avoid bad press?', a: 'Then empty seats from no-shows become a large, certain loss, and fares rise to cover it. A model with a sensible limit, volunteer offers and fair rules keeps both costs low.' }]
    },
    'ta-ai-offers': {
      facts: [['Offer', 'A priced bundle built for one request'], ['Order', 'One record of everything bought and paid'], ['ONE Order', 'IATA programme to replace PNR, e-ticket and EMD with orders'], ['A/B test', 'Compare a change against a control group'], ['Model drift', 'A model gets worse because the world changed']],
      pitfalls: ['Personalised pricing that customers see as unfair or that uses sensitive data.', 'Claiming uplift without a control group.', 'Trusting a forecast after a shock without checking it.'],
      uses: ['Airlines test bundles and ranking on their websites.', 'Revenue management uses machine-learning forecasts.', 'Chat assistants and apps rebook passengers during disruption.'],
      interview: [{ q: 'A vendor says its AI pricing raised revenue 15%. What do you ask?', a: 'Compared with what control group, over what period and routes? Did load factor or yield move, and what happened to complaints? Which data does it use, and is it allowed under privacy law?' }]
    }
  });
})();
