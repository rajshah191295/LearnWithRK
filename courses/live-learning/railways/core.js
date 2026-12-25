/* Transportation & Railways track: Foundations lessons (level 'core'): how a railway makes money (fares plus
 * real estate and retail), the value chain from track to ticket, and ridership, peaks and crowding.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with trailways-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var bn = function (n) { return '¥' + n + 'bn'; };
  var pct = function (a, b) { return Math.round(100 * a / b); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="trailways-li">' + h + '</div>'; };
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
  /* one lesson's stage kit: every id is trailways-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'trailways-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral trailways-moral hidden' }); },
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

  /* ======================= 1. How a railway makes money ======================= */
  var N1 = notes('rw-money', [
    ['h', '# Hoshino Railway: a private line into the city'],
    ['fare', 'Fares: commuter passes (定期券) + ordinary tickets'],
    ['homes', 'Real estate: the railway builds and sells homes along its own line'],
    ['store', 'Retail: a department store and shops at the terminal'],
    ['b1', ''],
    ['h2', '# The loop'],
    ['loop', 'New line → homes sell → residents ride daily → shops and land values rise'],
    ['b2', ''],
    ['h3', '# One year (¥bn, example figures)'],
    ['rev', 'Revenue 125: fares 60, real estate 25, retail 30, other 10'],
    ['profit', 'Operating profit 17: rail 9, real estate 6, retail 1.5, other 0.5'],
    ['b3', ''],
    ['h4', '# Fill the trains both ways'],
    ['counter', 'A campus and a park at the outer end fill the off-direction trains']
  ]);
  /* Hoshino Railway, one year, ¥bn: [label, revenue, tone]; profit per segment */
  var M_REV = [['Passes', 24, 'blue'], ['Tickets', 36, 'blue'], ['Real estate', 25, 'green'], ['Retail', 30, 'purple'], ['Other', 10, 'gray']];
  var M_PRO = [['Rail', 9, 'blue'], ['Real estate', 6, 'green'], ['Retail', 1.5, 'purple'], ['', 0.5, 'gray']];
  var M_RT = sum(M_REV.map(function (r) { return r[1]; })), M_FARE = M_REV[0][1] + M_REV[1][1];
  var M_PT = sum(M_PRO.map(function (r) { return r[1]; }));
  var M_STN = [['Central', 'terminal'], ['Kita', ''], ['Midori', ''], ['Oka', ''], ['Sakura', ''], ['Hoshino-mori', 'outer end']];
  var M_SX = [70, 202, 334, 466, 598, 730];
  var M_OUT = [30, 70];                      /* outbound morning load, % of capacity, before / after the campus */
  if (M_RT !== 125 || M_FARE !== 60 || M_PT !== 17 || pct(M_FARE, M_RT) !== 48 || pct(9, M_PT) !== 53 ||
      pct(25, M_RT) !== 20 || pct(6, M_PT) !== 35) throw new Error('rw-money: data drifted');
  var km = kit('money');
  var mBar = function (pre, rows, y, scale, fmt) {
    var x = 20, out = '';
    rows.forEach(function (r, k) {
      var w = Math.round(r[1] * scale);
      out += km.box(pre + k, x, y, w >= 56 && r[0] ? r[0] + '<br>' + fmt(r[1]) : '', { w: w, h: 46, cls: 'trailways-seg ' + r[2] });
      x += w;
    });
    return out;
  };
  var M_MAP = 'track s0 s1 s2 s3 s4 s5 l0 l1 l2 l3 l4 l5';
  var M_REVB = 'rl r0 r1 r2 r3 r4', M_PROB = 'pl p0 p1 p2 p3';
  var M_LOOP = 'c0 c1 c2 c3';
  S.push({
    level: 'core', id: 'rw-money', title: 'How a Railway Makes Money', pillar: 'Business', file: 'money.md',
    tag: 'A railway sells <b>trips</b>, but many private railways also earn from the <b>land and shops</b> their trains bring to life.',
    code: N1.code,
    html: svg(km.wire('track', 'M 70 92 L 730 92', { cls: 'trailways-track', marker: 'none' }) +
        km.wire('a0', 'M 196 228 L 214 228', {}) + km.wire('a1', 'M 391 228 L 409 228', {}) + km.wire('a2', 'M 586 228 L 604 228', {}) +
        km.wire('a3', 'M 692 266 C 692 330 108 330 108 270', { cls: 'trailways-dash' })) +
      M_SX.map(function (x, k) {
        return km.box('s' + k, x - 9, 83, '', { w: 18, h: 18, cls: 'trailways-dot blue' }) +
          km.box('l' + k, x - 60, 108, M_STN[k][0] + (M_STN[k][1] ? '<small>' + M_STN[k][1] + '</small>' : ''), { w: 120, cls: 'trailways-stn' });
      }).join('') +
      [1, 2, 3, 4].map(function (k) { return km.box('h' + k, M_SX[k] - 40, 44, '🏠🏠', { w: 80, cls: 'trailways-home' }); }).join('') +
      km.box('store', 10, 16, '<span class="trailways-ico">🏬</span><b>Terminal store</b>', { w: 120, h: 58, cls: 'trailways-node purple' }) +
      km.box('dest', 640, 16, '<span class="trailways-ico">🎓 🎡</span><b>Campus + park</b>', { w: 150, h: 58, cls: 'trailways-node amber' }) +
      km.box('htag', 210, 6, 'Homes built and sold by the railway', { w: 380, cls: 'trailways-tag green' }) +
      km.box('c0', 20, 192, '<b>New line opens</b><small>fast trips to the city</small>', { w: 176, h: 72, cls: 'trailways-node blue' }) +
      km.box('c1', 215, 192, '<b>Homes sell</b><small>land near stations</small>', { w: 176, h: 72, cls: 'trailways-node green' }) +
      km.box('c2', 410, 192, '<b>Residents ride</b><small>every working day</small>', { w: 176, h: 72, cls: 'trailways-node blue' }) +
      km.box('c3', 605, 192, '<b>Shops and land gain</b><small>footfall, higher value</small>', { w: 176, h: 72, cls: 'trailways-node purple' }) +
      km.box('ctag', 230, 338, 'Each part feeds the next', { w: 340, cls: 'trailways-tag gray' }) +
      km.box('rl', 20, 168, 'Revenue <b>' + bn(M_RT) + '</b> · fares ' + bn(M_FARE) + ' = ' + pct(M_FARE, M_RT) + '%', { w: 600, cls: 'trailways-cap' }) +
      mBar('r', M_REV, 192, 6, bn) +
      km.box('pl', 20, 262, 'Operating profit <b>' + bn(M_PT) + '</b>', { w: 600, cls: 'trailways-cap' }) +
      mBar('p', M_PRO, 286, 44, bn) +
      km.box('ptag', 110, 346, 'Real estate: <b>' + pct(25, M_RT) + '%</b> of revenue but <b>' + pct(6, M_PT) + '%</b> of profit', { w: 580, cls: 'trailways-tag green' }) +
      km.box('in', 120, 176, hd('Morning, to the city') + li('Inbound trains are full: commuters ride to offices and schools.'), { w: 270, cls: 'card blue trailways-card' }) +
      km.box('out', 410, 176, hd('Morning, outbound') + li('Without the campus <b>' + M_OUT[0] + '%</b> full → with it <b>' + M_OUT[1] + '%</b>'), { w: 270, cls: 'card amber trailways-card' }) +
      km.moral('Fares fill the trains; the land and shops around them pay too'),
    steps: [
      { line: N1.at('h'), say: '<b>Hoshino Railway</b> (fictional) runs one line from the outer suburbs into the city terminal, <b>Central</b>.', run: function (a) {
        km.paint(a, M_MAP); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', '', 'trailways-on');
      }, wait: 3400 },
      { line: N1.at('fare'), say: 'The core income is <b>fares</b>: discounted <b>commuter passes</b> (定期券) for daily riders, and ordinary tickets for the rest.', run: function (a) {
        km.paint(a, M_MAP + ' rl r0 r1'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's0 s1 s2 s3 s4 s5', 'trailways-on');
      }, wait: 3600 },
      { line: N1.at('homes'), say: 'Many Japanese private railways also <b>developed housing</b> along their own line. Every new home brings riders for decades.', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 htag'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's1 s2 s3 s4', 'trailways-on');
      }, wait: 3800 },
      { line: N1.at('store'), say: 'At the <b>terminal</b>, where all those riders arrive, the railway runs a department store and station shops.', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's0', 'trailways-on'); a.flash(km.id('store'));
      }, wait: 3600 },
      { line: N1.at('h2', 'loop'), say: 'Together they form a <b>loop</b>: the line sells the homes, the residents ride, and the riders become shoppers.', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store ' + M_LOOP + ' ctag'); km.wires(a, 'track a0 a1 a2 a3'); km.mark(a, 's0 s1 s2 s3 s4 s5', '', 'trailways-on');
      }, wait: 4000 },
      { line: N1.at('h3', 'rev'), say: 'One year: <b>' + bn(M_RT) + '</b> of revenue. Fares are <b>' + pct(M_FARE, M_RT) + '%</b>; the rest comes from real estate, retail and other business.', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store ' + M_REVB); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', '', 'trailways-on');
      }, wait: 4000 },
      { line: N1.at('profit'), say: 'Profit tells a different story: real estate earns <b>' + pct(6, M_PT) + '%</b> of the profit from only <b>' + pct(25, M_RT) + '%</b> of the revenue.', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store ' + M_REVB + ' ' + M_PROB + ' ptag'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', '', 'trailways-on');
      }, wait: 4200 },
      { line: N1.at('h4', 'counter'), say: 'Morning trains are full <b>into</b> the city and empty going out. A campus and a park at the outer end fill the <b>outbound</b> trains too.', run: function (a) {
        km.paint(a, M_MAP + ' dest in out'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's0 s5', 'trailways-on');
        a.send(km.id('s4'), km.id('s0'), 'to the city'); a.later(900, function () { a.send(km.id('s1'), km.id('s5'), 'to campus'); });
      }, wait: 4200 },
      { line: N1.at('h2', 'loop', 'profit'), say: 'The trains carry people; the <b>land and shops</b> they reach turn those people into a second income.', run: function (a) {
        km.paint(a, M_MAP + ' h1 h2 h3 h4 store dest ' + M_PROB + ' moral'); km.wires(a, 'track'); km.mark(a, 's0 s1 s2 s3 s4 s5', 's0 s1 s2 s3 s4 s5', 'trailways-on');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. From track to ticket ======================= */
  var N2 = notes('rw-chain', [
    ['h', '# Five layers, track to ticket'],
    ['infra', '1 Infrastructure: track, stations, power, signals (lasts decades)'],
    ['stock', '2 Rolling stock: the trains (also decades of service)'],
    ['ops', '3 Operations: timetable, crews, control centre'],
    ['sales', '4 Sales and service: tickets, IC cards, station staff'],
    ['pax', '5 The passenger'],
    ['b1', ''],
    ['h2', '# Who owns what'],
    ['vi', 'Integrated: one company owns the track and runs the trains (common in Japan)'],
    ['sep', 'Separated: an infrastructure manager charges train operators a track access fee'],
    ['b2', ''],
    ['h3', '# Costs at Hoshino Railway (rail only, ¥bn)'],
    ['fixed', 'Track and stations 14, depreciation 12, staff 16, admin 4: fixed'],
    ['var', 'Power 5: grows with train-km'],
    ['margin', 'One more rider on a running train costs almost nothing']
  ]);
  var C_LAY = [['Infrastructure', 'track · stations · power · signals', 'gray'], ['Rolling stock', 'the trains', 'blue'],
    ['Operations', 'timetable · crews · control', 'amber'], ['Sales and service', 'tickets · IC cards · staff', 'purple'], ['Passenger', 'pays the fare', 'green']];
  var C_COST = [['Track & stations', 14, 'gray'], ['Depreciation', 12, 'gray'], ['Staff', 16, 'gray'], ['Admin', 4, 'gray'], ['Power', 5, 'amber']];
  var C_CT = sum(C_COST.map(function (r) { return r[1]; })), C_FIX = C_CT - C_COST[4][1], C_REV = 60;
  var C_FARE = 230;                                    /* example fare of one extra rider, ¥ */
  if (C_CT !== 51 || C_FIX !== 46 || pct(C_FIX, C_CT) !== 90 || C_REV - C_CT !== 9) throw new Error('rw-chain: data drifted');
  var kc = kit('chain');
  var cLay = C_LAY.map(function (r, k) {
    return kc.box('y' + k, 40, 30 + k * 66, hd(r[0]) + '<div class="trailways-cap">' + r[1] + '</div>', { w: 330, h: 58, cls: 'card ' + r[2] + ' trailways-card' });
  }).join('');
  var C_ALL = 'y0 y1 y2 y3 y4';
  var cCost = kc.box('kl', 410, 30, hd('Rail cost <b>' + bn(C_CT) + '</b> · fares ' + bn(C_REV)) +
    C_COST.map(function (r, k) {
      return '<div class="field"' + (k === 4 ? ' id="' + kc.id('pw') + '" style="--c: var(--amber)"' : '') + '><i>' + r[0] + '</i><b>' + bn(r[1]) + ' · ' + (k === 4 ? 'variable' : 'fixed') + '</b></div>';
    }).join(''), { w: 370, cls: 'card gray trailways-card' });
  var C_COSTS = 'kl kf';
  S.push({
    level: 'core', id: 'rw-chain', title: 'From Track to Ticket: The Rail Value Chain', pillar: 'Value chain', file: 'chain.md',
    tag: 'A railway stacks <b>five layers</b>, from the track to the passenger, and most of its cost is <b>fixed</b>.',
    code: N2.code,
    html: cLay +
      kc.box('br', 380, 30, '<b>One company</b><small>owns the track and runs the trains</small>', { w: 160, h: 322, cls: 'trailways-node blue' }) +
      kc.box('im', 410, 30, hd('Infrastructure manager') + li('Owns and maintains track, stations and signals.'), { w: 360, cls: 'card gray trailways-card' }) +
      kc.box('op', 410, 186, hd('Train operators A and B') + li('Run trains on that track and sell the tickets.'), { w: 360, cls: 'card blue trailways-card' }) +
      kc.box('fee', 470, 138, 'Track access fee ↑', { w: 240, cls: 'trailways-tag amber' }) +
      cCost +
      kc.box('kf', 410, 300, 'Fixed: <b>' + bn(C_FIX) + ' = ' + pct(C_FIX, C_CT) + '%</b>', { w: 340, cls: 'trailways-tag gray' }) +
      kc.box('m1', 410, 40, hd('+1 rider on a running train') + li('Revenue <b>+¥' + C_FARE + '</b> · cost about <b>¥0</b>'), { w: 370, cls: 'card green trailways-card' }) +
      kc.box('m2', 410, 120, hd('+1 extra train') + li('Power, a crew and wear on track and cars: a real cost.'), { w: 370, cls: 'card red trailways-card' }) +
      kc.moral('Most cost is fixed: fill the trains you already run'),
    steps: [
      { line: N2.at('h', 'infra'), say: 'The bottom layer is <b>infrastructure</b>: track, stations, power supply and signals. It is the most expensive part and lasts for decades.', run: function (a) {
        kc.paint(a, 'y0'); kc.mark(a, C_ALL, 'y0', 'trailways-on');
      }, wait: 3800 },
      { line: N2.at('stock'), say: 'On top runs the <b>rolling stock</b>: the trains. They are bought for decades of service, so the fleet size is a long-term bet.', run: function (a) {
        kc.paint(a, 'y0 y1'); kc.mark(a, C_ALL, 'y1', 'trailways-on');
      }, wait: 3600 },
      { line: N2.at('ops'), say: '<b>Operations</b> turns track and trains into service: the timetable, the drivers and conductors, and the control centre.', run: function (a) {
        kc.paint(a, 'y0 y1 y2'); kc.mark(a, C_ALL, 'y2', 'trailways-on');
      }, wait: 3600 },
      { line: N2.at('sales', 'pax'), say: '<b>Sales and service</b> meet the customer: fares, IC cards, gates and station staff. Only here does money come in.', run: function (a) {
        kc.paint(a, C_ALL); kc.mark(a, C_ALL, 'y3 y4', 'trailways-on');
      }, wait: 3800 },
      { line: N2.at('h2', 'vi'), say: 'In Japan, most big railways are <b>integrated</b>: one company owns the track and runs the trains, so it plans all layers together.', run: function (a) {
        kc.paint(a, C_ALL + ' br'); kc.mark(a, C_ALL, '', 'trailways-on'); kc.mark(a, 'br', 'br', 'trailways-on');
      }, wait: 4000 },
      { line: N2.at('sep'), say: 'In the <b>separated</b> model (usual in the EU), an infrastructure manager owns the track and operators pay a <b>track access fee</b> to use it.', run: function (a) {
        kc.paint(a, C_ALL + ' im op fee'); kc.mark(a, C_ALL, 'y0', 'trailways-on'); kc.mark(a, 'br', '', 'trailways-on');
      }, wait: 4200 },
      { line: N2.at('h3', 'fixed'), say: 'Hoshino’s rail business costs <b>' + bn(C_CT) + '</b> a year. Track, depreciation, staff and admin do not change with the number of riders.', run: function (a) {
        kc.paint(a, C_ALL + ' ' + C_COSTS); kc.mark(a, C_ALL, '', 'trailways-on'); kc.mark(a, 'br', '', 'trailways-on');
      }, wait: 4000 },
      { line: N2.at('var'), say: 'Only <b>power</b> grows directly with train-km. So <b>' + pct(C_FIX, C_CT) + '%</b> of the cost is fixed, and fares of ' + bn(C_REV) + ' leave ' + bn(C_REV - C_CT) + '.', run: function (a) {
        kc.paint(a, C_ALL + ' ' + C_COSTS); kc.mark(a, C_ALL, '', 'trailways-on'); a.flash(kc.id('pw'));
      }, wait: 4000 },
      { line: N2.at('margin'), say: 'So one more rider on a running train is almost <b>pure profit</b>, while one more train adds real cost. Fill the trains first.', run: function (a) {
        kc.paint(a, C_ALL + ' m1 m2 moral'); kc.mark(a, C_ALL, 'y4', 'trailways-on');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Ridership, peaks and crowding ======================= */
  var N3 = notes('rw-peaks', [
    ['h', '# Riders per hour at the busiest section (inbound)'],
    ['peak', 'Morning peak: one hour carries the most riders of the day'],
    ['b1', ''],
    ['h2', '# Congestion rate (混雑率)'],
    ['rate', 'Congestion rate = riders ÷ capacity × 100%'],
    ['cap', 'Peak: 24 trains × 10 cars × 140 per car = 33,600'],
    ['mid', 'Midday: 8 trains an hour, capacity 11,200'],
    ['fleet', 'The peak sets how many trains and crews you need'],
    ['b2', ''],
    ['h3', '# More terms'],
    ['pass', 'Commuter passes: 60% of trips, 40% of fare revenue'],
    ['pkm', 'Passenger-km = riders × distance each one travels'],
    ['shift', 'Off-peak passes and points move some riders out of the peak']
  ]);
  var P_HR = [1200, 9000, 30000, 50400, 26000, 10800, 9000, 8500, 8200, 8400, 9000, 10500, 13000, 15000, 12000, 9000, 6500, 4200, 1800];
  var P_START = 5;                                       /* first bar = 05:00–06:00 */
  var P_PEAK = 3, P_MID = 8;                             /* 08:00 and 13:00 */
  var P_TPH = [24, 8], P_CARS = 10, P_PER = 140;
  var P_CAP = P_TPH[0] * P_CARS * P_PER, P_CAPM = P_TPH[1] * P_CARS * P_PER;
  var P_RATE = pct(P_HR[P_PEAK], P_CAP), P_RATEM = pct(P_HR[P_MID], P_CAPM);
  var P_SHIFT = 0.10, P_RATE2 = pct(P_HR[P_PEAK] * (1 - P_SHIFT), P_CAP);
  var P_TRIPS = [10, 25, 5], P_PKM = sum(P_TRIPS);
  var P_DAY = sum(P_HR);
  if (P_CAP !== 33600 || P_CAPM !== 11200 || P_RATE !== 150 || P_RATEM !== 73 || P_RATE2 !== 135 || P_PKM !== 40 ||
      P_DAY !== 242500 || pct(24, 60) !== 40) throw new Error('rw-peaks: data drifted');
  var kp = kit('peaks');
  var G_X = 70, G_Y = 340, G_W = 34, G_SC = 270 / 54000;     /* bar width, px per rider */
  var pY = function (v) { return Math.round(G_Y - v * G_SC); };
  var pBars = P_HR.map(function (v, k) {
    var h = Math.round(v * G_SC), t = k === P_PEAK ? 'red' : k === P_MID ? 'green' : 'blue';
    return kp.box('b' + k, G_X + k * G_W + 3, G_Y - h, '', { w: G_W - 6, h: h, cls: 'trailways-bar ' + t });
  }).join('');
  var pAx = [0, 4, 8, 12, 16].map(function (k) {
    var h = P_START + k;
    return kp.box('x' + k, G_X + k * G_W - 6, G_Y + 6, (h < 10 ? '0' : '') + h + ':00', { w: 48, cls: 'trailways-ax' });
  }).join('');
  var P_BARS = P_HR.map(function (v, k) { return 'b' + k; }).join(' ') + ' x0 x4 x8 x12 x16 grid ylab';
  S.push({
    level: 'core', id: 'rw-peaks', title: 'Ridership, Peaks and Crowding', pillar: 'Terms', file: 'peaks.md',
    tag: 'One morning hour decides how big a railway must be: the <b>peak</b> sets the fleet, the crews and the crowding.',
    code: N3.code,
    html: kp.box('grid', G_X, 60, '', { w: P_HR.length * G_W, h: G_Y - 60, cls: 'trailways-grid' }) +
      kp.box('ylab', 14, 26, 'Riders per hour, inbound, busiest section · Hoshino line', { w: 700, cls: 'trailways-cap' }) +
      pBars + pAx +
      kp.box('capl', G_X, pY(P_CAP), '', { w: P_HR.length * G_W, cls: 'trailways-line red' }) +
      kp.box('capt', 300, pY(P_CAP) - 24, 'Peak capacity ' + num(P_CAP), { w: 250, cls: 'trailways-cap trailways-r' }) +
      kp.box('capm', G_X + 5 * G_W, pY(P_CAPM), '', { w: 7 * G_W, cls: 'trailways-line green' }) +
      kp.box('capmt', G_X + 3 * G_W, pY(P_CAPM) - 24, 'Midday capacity ' + num(P_CAPM), { w: 11 * G_W, cls: 'trailways-cap trailways-c' }) +
      kp.box('pk', 40, 50, 'Peak hour <b>' + num(P_HR[P_PEAK]) + '</b> riders', { w: 240, cls: 'trailways-tag red' }) +
      kp.box('rt', 300, 50, 'Congestion <b>' + P_RATE + '%</b>', { w: 210, cls: 'trailways-tag red' }) +
      kp.box('rtm', 530, 50, 'Midday <b>' + P_RATEM + '%</b>', { w: 210, cls: 'trailways-tag green' }) +
      kp.box('fl', 420, 100, hd('Trains an hour') + '<div class="field"><i>Peak</i><b>' + P_TPH[0] + '</b></div><div class="field"><i>Midday</i><b>' + P_TPH[1] + '</b></div>' +
        li('Two out of three peak trains sit in the depot at midday.'), { w: 330, cls: 'card amber trailways-card' }) +
      kp.box('ps', 420, 100, hd('Commuter passes') + '<div class="field"><i>Share of trips</i><b>60%</b></div><div class="field"><i>Share of fare revenue</i><b>' + pct(24, 60) + '%</b></div>' +
        li('A pass is a big discount for the daily rider.'), { w: 340, cls: 'card blue trailways-card' }) +
      kp.box('pk2', 420, 100, hd('Passenger-km') + P_TRIPS.map(function (d, k) { return '<div class="field"><i>Rider ' + (k + 1) + '</i><b>' + d + ' km</b></div>'; }).join('') +
        '<div class="field"><i>Total</i><b>' + P_PKM + ' pkm</b></div>', { w: 340, cls: 'card purple trailways-card' }) +
      kp.box('sh', 300, 50, 'Move ' + Math.round(P_SHIFT * 100) + '% off peak → <b>' + P_RATE2 + '%</b>', { w: 330, cls: 'trailways-tag green' }) +
      kp.moral('The peak sets the size of the railway'),
    steps: [
      { line: N3.at('h'), say: 'Count riders <b>each hour</b> at the busiest point of the line, heading into the city. The day has a very uneven shape.', run: function (a) {
        kp.paint(a, P_BARS);
      }, wait: 3600 },
      { line: N3.at('peak'), say: 'The <b>morning peak</b> hour carries <b>' + num(P_HR[P_PEAK]) + '</b> riders, about six times the midday hour.', run: function (a) {
        kp.paint(a, P_BARS + ' pk'); a.flash(kp.id('b' + P_PEAK));
      }, wait: 3600 },
      { line: N3.at('h2', 'rate', 'cap'), say: 'Capacity at the peak: ' + P_TPH[0] + ' trains × ' + P_CARS + ' cars × ' + P_PER + ' people = <b>' + num(P_CAP) + '</b>. Riders ÷ capacity gives a <b>congestion rate</b> of ' + P_RATE + '%.', run: function (a) {
        kp.paint(a, P_BARS + ' pk capl capt rt');
      }, wait: 4400 },
      { line: N3.at('mid'), say: 'At midday the line runs <b>' + P_TPH[1] + ' trains</b> an hour. ' + num(P_HR[P_MID]) + ' riders fill only <b>' + P_RATEM + '%</b> of the space.', run: function (a) {
        kp.paint(a, P_BARS + ' capl capt rt capm capmt rtm'); a.flash(kp.id('b' + P_MID));
      }, wait: 4000 },
      { line: N3.at('fleet'), say: 'The fleet, the depots and the crews must cover the <b>peak</b>. For the rest of the day, most of them wait.', run: function (a) {
        kp.paint(a, P_BARS + ' fl');
      }, wait: 3800 },
      { line: N3.at('h3', 'pass'), say: '<b>Commuter passes</b> are discounted: here they make 60% of trips but only <b>' + pct(24, 60) + '%</b> of fare revenue. Employers usually pay for them.', run: function (a) {
        kp.paint(a, P_BARS + ' ps');
      }, wait: 4000 },
      { line: N3.at('pkm'), say: '<b>Passenger-km</b> weighs each trip by its length: three riders going 10, 25 and 5 km make <b>' + P_PKM + ' pkm</b>.', run: function (a) {
        kp.paint(a, P_BARS + ' pk2');
      }, wait: 3800 },
      { line: N3.at('shift'), say: 'Some Tokyo railways now sell <b>off-peak passes</b>. Moving ' + Math.round(P_SHIFT * 100) + '% of peak riders would cut crowding from ' + P_RATE + '% to <b>' + P_RATE2 + '%</b>.', run: function (a) {
        kp.paint(a, P_BARS + ' capl capt sh');
      }, wait: 4200 },
      { line: N3.at('fleet', 'shift'), say: 'Every big rail decision starts from the <b>peak</b>: the trains to buy, the crews to hire and the crowding riders feel.', run: function (a) {
        kp.paint(a, P_BARS + ' capl capt rt moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rw-money': {
      facts: [
        ['Fare revenue (運輸収入)', 'Money from commuter passes and ordinary tickets; the base of every railway.'],
        ['Commuter pass (定期券)', 'A discounted pass for a fixed route and period; in Japan, employers usually pay commuting costs.'],
        ['Non-rail business', 'Real estate, retail, hotels, buses and leisure run by a railway group.'],
        ['Private railway model', 'Build a line, develop homes along it, put a store at the terminal and a destination at the outer end.'],
        ['Operating profit', 'Revenue minus operating costs, by segment; shows where the group really earns.']
      ],
      pitfalls: [
        'Judging a railway group by fare revenue alone: non-rail segments can earn a large share of the profit.',
        'Forgetting that real estate depends on the line: if service gets worse, land along it loses value.',
        'Planning only for inbound demand: trains run back empty unless something pulls riders the other way.'
      ],
      uses: [
        'Railway groups decide where to build stations, homes and shopping centres together.',
        'Consultants read segment reports to see how exposed a railway is to falling ridership.',
        'Cities partner with railways on development around stations (transit-oriented development).'
      ],
      interview: [
        { q: 'Why do Japanese private railways own department stores and housing?', a: 'The line creates demand for land and shopping, and the residents and shoppers create riders. Owning both sides captures the value the line creates.' },
        { q: 'Revenue is ¥125bn and fares are ¥60bn. Is this a rail company?', a: 'It is a railway group: fares are 48% of revenue, but real estate and retail matter for profit, so you look at segment profit, not just revenue.' }
      ]
    },
    'rw-chain': {
      facts: [
        ['Infrastructure', 'Track, stations, power supply and signalling; long-lived, high fixed cost.'],
        ['Rolling stock (車両)', 'Trains and cars; bought for decades of service.'],
        ['Vertical integration', 'One company owns the track and runs the trains; common for Japanese railways.'],
        ['Vertical separation', 'An infrastructure manager owns the track; train operators pay track access fees (EU model).'],
        ['Upper–lower separation (上下分離)', 'In Japan, a public body owns the track of a local line and the operator runs the trains.']
      ],
      pitfalls: [
        'Treating an extra train as cheap because an extra rider is cheap: trains need power, crews and maintenance.',
        'Cutting maintenance to save fixed cost: the cost comes back later as slow orders, faults and delays.',
        'Ignoring depreciation: new trains and signals cost money for years after the purchase.'
      ],
      uses: [
        'Business cases for new stations or trains split cost into fixed and variable parts.',
        'Track access charges are negotiated where several operators share the same track.',
        'Local governments take over track ownership to keep a local line running.'
      ],
      interview: [
        { q: 'Why is rail profitable at high ridership and painful at low ridership?', a: 'Most cost is fixed (track, staff, depreciation). High ridership spreads it over many fares; low ridership leaves the same cost on few fares.' },
        { q: 'What does a track access fee pay for?', a: 'The infrastructure manager’s cost of maintaining and running the track, signals and stations that operators use.' }
      ]
    },
    'rw-peaks': {
      facts: [
        ['Peak hour', 'The busiest hour of the day at the busiest section; it sets fleet and capacity.'],
        ['Congestion rate (混雑率)', 'Riders ÷ capacity × 100%; 100% means the train is full to its design capacity.'],
        ['Capacity', 'Trains per hour × cars per train × design capacity per car.'],
        ['Passenger-km', 'Riders × distance travelled; the standard measure of transport output.'],
        ['Off-peak pass', 'A cheaper pass valid outside the peak, used to spread demand.']
      ],
      pitfalls: [
        'Averaging the whole day: a line can be half empty on average and dangerously full at 08:00.',
        'Measuring at the wrong place: crowding is highest at one section, usually just before the city centre.',
        'Counting boardings but not distance: two lines with equal riders can carry very different passenger-km.'
      ],
      uses: [
        'Planners size fleets and depots for the peak hour.',
        'Governments and operators publish congestion rates to track crowding on city lines.',
        'Fare teams design off-peak passes and point schemes to flatten the peak.'
      ],
      interview: [
        { q: 'Peak riders 50,400, capacity 33,600. What is the congestion rate?', a: '50,400 ÷ 33,600 = 150%.' },
        { q: 'Why is the peak expensive?', a: 'You buy trains and hire crews for one or two hours a day; for the rest of the day most of them are idle.' }
      ]
    }
  });
})();
