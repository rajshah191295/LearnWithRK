/* Mobility & MaaS track: Real-world lessons (level 'pro'): a client case (an on-demand bus for a rural town),
 * the Japan mobility market with an entry case for a foreign firm, and an operations incident with its
 * blameless review and measured fix.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by fixed keys (notes().at). Every step paints its
 * full end state (kit().paint). All numbers come from the fixed data below, with checks that throw on drift.
 * Laws are described as of 2026, by structure only. General education, not legal advice.
 * People, companies, towns and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared) + realworld.css; every class and id starts with tmaas-. */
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


  /* ======================= 1. Client case: an on-demand bus for a rural town ======================= */
  var N1 = notes('maas-town-drt', [
    ['h', '# Client: Minamikawa town (fictional), 9,000 people'],
    ['brief', 'Brief: the bus loop runs nearly empty; older residents cannot reach the clinic'],
    ['b1', ''],
    ['h2', '# Today: fixed-route bus'],
    ['now', '2 buses, 12 loops a day, ¥36M cost, 30,000 riders a year'],
    ['sub', 'Town pays ¥32.4M: ¥1,080 per rider'],
    ['b2', ''],
    ['h3', '# Option: on-demand vans'],
    ['drt', '3 vans go only where bookings are; app or phone'],
    ['dsub', '¥27M cost, 36,000 riders, ¥250 average fare → ¥500 per rider'],
    ['b3', ''],
    ['h4', '# Risks'],
    ['risk', 'Phone booking for older riders, local taxi firms, drivers'],
    ['b4', ''],
    ['h5', '# Pilot: 6 months, then decide'],
    ['kpi', 'Rides per van-hour ≥ 3, booking success ≥ 90%, wait ≤ 20 min']
  ]);
  var TD_OLD = { cost: 36e6, riders: 30000, fare: 120 };
  var TD_NEW = { cost: 27e6, riders: 36000, fare: 250, vans: 3, hours: 10, days: 300 };
  var subsidy = function (o) { return o.cost - o.riders * o.fare; };
  var TD_S0 = subsidy(TD_OLD), TD_S1 = subsidy(TD_NEW);
  var TD_P0 = TD_S0 / TD_OLD.riders, TD_P1 = TD_S1 / TD_NEW.riders, TD_SAVE = TD_S0 - TD_S1;
  var TD_VH = TD_NEW.vans * TD_NEW.hours * TD_NEW.days, TD_RVH = TD_NEW.riders / TD_VH;
  var mY = function (v) { return '¥' + (Math.round(v / 1e5) / 10) + 'M'; };
  if (TD_S0 !== 32.4e6 || TD_P0 !== 1080 || TD_S1 !== 18e6 || TD_P1 !== 500 || TD_SAVE !== 14.4e6 || TD_VH !== 9000 || TD_RVH !== 4) throw new Error('maas-town-drt: data drifted');
  var k1 = kit('td');
  /* stops of the fixed loop and booked pickup points: [x, y] */
  var TD_STOP = [[60, 60], [200, 40], [340, 70], [400, 190], [330, 310], [180, 330], [50, 220]];
  var TD_BOOK = [[120, 120], [290, 150], [240, 270], [90, 300]];
  var TD_LOOP = 'M ' + TD_STOP.map(function (p) { return (p[0] + 9) + ' ' + (p[1] + 9); }).join(' L ') + ' Z';
  var TD_STOPS = list('s', 7), TD_BOOKS = list('k', 4);
  var TD_PX = 250 / 1080;
  var tdInfo = function (a, title, body, tone) { a.text(k1.id('info'), hd(title) + body); k1.tone(a, 'info', tone || 'gray'); };
  var tdBars = function (a, both) {
    a.css(k1.id('b0'), 'width', Math.round(TD_P0 * TD_PX) + 'px');
    a.css(k1.id('b1'), 'width', Math.round((both ? TD_P1 : 0) * TD_PX) + 'px');
  };
  S.push({
    level: 'pro', id: 'maas-town-drt', title: 'Client Case: An On-Demand Bus for a Rural Town', pillar: 'Client case', file: 'town-drt.md',
    tag: 'Replacing an empty bus loop with <b>on-demand vans</b> can serve more people for less subsidy, if older riders can still book.',
    code: N1.code,
    html: k1.box('map', 20, 20, '', { w: 440, h: 352, cls: 'tmaas-map' }) +
      svg(k1.wire('loop', TD_LOOP, { cls: 'tmaas-wa tmaas-thick', marker: 'none' })) +
      TD_STOP.map(function (p, k) { return k1.box('s' + k, p[0] + 20, p[1] + 20, '', { w: 18, h: 18, cls: 'tmaas-stop' }); }).join('') +
      TD_BOOK.map(function (p, k) { return k1.box('k' + k, p[0] + 20, p[1] + 20, '📍', { w: 26, h: 26, cls: 'tmaas-dot green' }); }).join('') +
      k1.box('bus', 80, 80, '🚌 4 riders', { w: 92, h: 28, cls: 'tmaas-tok amber' }) +
      k1.box('van', 140, 140, '🚐', { w: 40, h: 28, cls: 'tmaas-tok green' }) +
      k1.box('cl', 380, 200, '🏥 clinic', { w: 70, h: 28, cls: 'tmaas-tok blue' }) +
      k1.box('info', 476, 20, '', { w: 308, cls: 'card tmaas-card gray' }) +
      k1.box('bh', 476, 228, 'Town subsidy per rider', { w: 308, cls: 'tmaas-cap' }) +
      k1.box('bl0', 476, 254, 'Fixed bus', { w: 60, h: 30, cls: 'tmaas-blab' }) +
      k1.box('b0', 544, 254, '<span>' + yen(TD_P0) + '</span>', { w: 10, h: 30, cls: 'tmaas-bar red' }) +
      k1.box('bl1', 476, 294, 'On-demand', { w: 60, h: 30, cls: 'tmaas-blab' }) +
      k1.box('b1', 544, 294, '<span>' + yen(TD_P1) + '</span>', { w: 10, h: 30, cls: 'tmaas-bar green' }) +
      k1.box('rec', 476, 20, hd('Recommendation') + li('Run a <b>6-month pilot</b> with 3 vans and phone booking.', 'ok') + li('Hire the local taxi firm as the operator.') + li('Decide on the KPIs, not on opinions.'), { w: 308, cls: 'card tmaas-card green' }) +
      k1.moral('Start from the residents’ trips, then prove it with a pilot'),
    steps: [
      { line: N1.at('h', 'brief'), say: 'The client is <b>Minamikawa</b>, a fictional town of 9,000. Its bus loop runs nearly empty, yet older residents struggle to reach the clinic.', run: function (a) {
        k1.paint(a, 'map cl info'); k1.wires(a, '');
        tdInfo(a, 'The brief', li('Budget is tight; the bus contract ends next year.') + li('Many residents have returned their driving licence.') + li('Question: keep, cut or change the bus?'));
      }, wait: 4000 },
      { line: N1.at('h2', 'now'), say: 'Today two buses drive a <b>fixed loop</b> 12 times a day. A typical run carries only a handful of riders.', run: function (a) {
        k1.paint(a, 'map cl info bus ' + TD_STOPS); k1.wires(a, 'loop');
        a.move(k1.id('bus'), 80, 80);
        if (!a.instant) a.later(600, function () { a.move(k1.id('bus'), 350, 100); });
        else a.move(k1.id('bus'), 350, 100);
        tdInfo(a, 'Fixed-route bus', fld('Buses', 2) + fld('Loops per day', 12) + fld('Riders per year', TD_OLD.riders.toLocaleString('en-US')) + fld('Yearly cost', mY(TD_OLD.cost)), 'amber');
      }, wait: 3800 },
      { line: N1.at('sub'), say: 'Fares bring in little (average ' + yen(TD_OLD.fare) + ', many with senior discounts). The town pays <b>' + mY(TD_S0) + '</b>, or <b>' + yen(TD_P0) + ' per rider</b>.', run: function (a) {
        k1.paint(a, 'map cl info bus bh bl0 b0 ' + TD_STOPS); k1.wires(a, 'loop'); a.move(k1.id('bus'), 350, 100); tdBars(a, false);
        tdInfo(a, 'Cost to the town', fld('Cost', mY(TD_OLD.cost)) + fld('Fares', '−' + mY(TD_OLD.riders * TD_OLD.fare)) + fld('<b>Subsidy</b>', '<b>' + mY(TD_S0) + '</b>') + fld('Per rider', yen(TD_P0)), 'red');
      }, wait: 4000 },
      { line: N1.at('h3', 'drt'), say: 'The option: <b>on-demand vans</b>. Residents book by app or phone, and the van only goes where someone is waiting.', run: function (a) {
        k1.paint(a, 'map cl info van ' + TD_BOOKS); k1.wires(a, '');
        a.move(k1.id('van'), 140, 140);
        if (!a.instant) a.later(700, function () { a.move(k1.id('van'), 300, 170); });
        else a.move(k1.id('van'), 300, 170);
        tdInfo(a, 'On-demand (DRT)', li('Virtual stops near homes, the clinic, the station and shops.') + li('Pickup windows of 15–20 minutes, shared with others going the same way.'), 'green');
      }, wait: 3800 },
      { line: N1.at('dsub'), say: 'Three vans cost ' + mY(TD_NEW.cost) + '. With ' + TD_NEW.riders.toLocaleString('en-US') + ' riders at ' + yen(TD_NEW.fare) + ', the subsidy is <b>' + mY(TD_S1) + '</b>: <b>' + yen(TD_P1) + ' per rider</b>.', run: function (a) {
        k1.paint(a, 'map cl info van bh bl0 b0 bl1 b1 ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170); tdBars(a, true);
        tdInfo(a, 'Cost to the town', fld('Cost', mY(TD_NEW.cost)) + fld('Fares', '−' + mY(TD_NEW.riders * TD_NEW.fare)) + fld('<b>Subsidy</b>', '<b>' + mY(TD_S1) + '</b>') + fld('Saving per year', mY(TD_SAVE)), 'green');
      }, wait: 4200 },
      { line: N1.at('dsub'), say: 'Is ' + TD_NEW.riders.toLocaleString('en-US') + ' riders realistic? 3 vans × 10 h × 300 days = ' + TD_VH.toLocaleString('en-US') + ' van-hours, so <b>' + TD_RVH + ' rides per van-hour</b>. That is ambitious, so it must be tested.', run: function (a) {
        k1.paint(a, 'map cl info van bh bl0 b0 bl1 b1 ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170); tdBars(a, true);
        tdInfo(a, 'Check the assumption', fld('Van-hours per year', TD_VH.toLocaleString('en-US')) + fld('Rides per van-hour', TD_RVH) + li('Below about 3, the subsidy per rider climbs fast.', 'bad'), 'amber');
      }, wait: 4400 },
      { line: N1.at('h4', 'risk'), say: 'The <b>risks</b> are human: older riders who will not use an app, the local taxi firm losing trips, and finding drivers at all.', run: function (a) {
        k1.paint(a, 'map cl info van ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170);
        tdInfo(a, 'Risks and answers', li('📞 Phone booking desk and booking at the clinic counter.') + li('🚕 Contract the <b>local taxi firm</b> to run the vans.') + li('👥 Shared drivers with the school bus.'), 'red');
      }, wait: 4200 },
      { line: N1.at('h5', 'kpi'), say: 'Propose a <b>6-month pilot</b> with clear KPIs: rides per van-hour at least 3, booking success 90%, waits under 20 minutes.', run: function (a) {
        k1.paint(a, 'map cl info van ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170);
        tdInfo(a, 'Pilot KPIs', fld('Rides per van-hour', '≥ 3') + fld('Booking success', '≥ 90%') + fld('Average wait', '≤ 20 min') + fld('Riders over 75 using it', 'tracked monthly'), 'blue');
      }, wait: 4200 },
      { line: N1.at('kpi'), say: 'The recommendation: pilot first, run it with the <b>local taxi firm</b>, keep phone booking, and let the numbers decide the next contract.', run: function (a) {
        k1.paint(a, 'map cl van rec bh bl0 b0 bl1 b1 moral ' + TD_BOOKS); k1.wires(a, ''); a.move(k1.id('van'), 300, 170); tdBars(a, true);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The Japan mobility market ======================= */
  var N2 = notes('maas-japan', [
    ['h', '# Japan: two mobility markets'],
    ['city', 'Big cities: dense rail, IC cards, taxis hailed by app'],
    ['rural', 'Regions: car-dependent, shrinking bus networks, older residents'],
    ['short', 'Both: driver shortages in taxis and buses'],
    ['b1', ''],
    ['h2', '# Milestones'],
    ['m19', '2019: national support for regional MaaS pilots starts'],
    ['m23a', 'April 2023: law allows Level 4 driverless services with a permit'],
    ['m23b', 'July 2023: new class for small e-scooters'],
    ['m24', 'April 2024: Japan-style ride-share via taxi companies'],
    ['b2', ''],
    ['h3', '# Entry case: Velora (fictional) enters Japan'],
    ['opt', 'Score each option on fit, rules and partners'],
    ['win', 'Partner first: rail and taxi firms own the customer today']
  ]);
  var JP_TL = [['2019', 'Regional MaaS pilots', 'blue'], ['2023', 'Level 4 driverless, with a permit', 'purple'], ['2023', 'Small e-scooter class', 'green'], ['2024', 'Japan-style ride-share', 'amber']];
  /* entry options: [name, fit, rules, partners] scored 1–5 */
  var JP_OPT = [['Own private-driver ride-hailing', 2, 1, 2], ['Taxi dispatch app with taxi firms', 4, 5, 4], ['MaaS app for a rail operator', 4, 4, 5], ['On-demand vans for towns', 5, 4, 4]];
  var JP_SC = JP_OPT.map(function (o) { return o[1] + o[2] + o[3]; });
  if (JP_TL.length !== 4 || JP_SC.join() !== '5,13,13,13') throw new Error('maas-japan: data drifted');
  var k2 = kit('jp');
  var JP_TX = function (k) { return 40 + k * 186; };
  var jpInfo = function (a, title, body, tone) { a.text(k2.id('info'), hd(title) + body); k2.tone(a, 'info', tone || 'gray'); };
  var JP_TLS = 'tl ' + list('t', 4);
  var jpOpts = function (a, n, best) {
    for (var k = 0; k < 4; k++) {
      var o = JP_OPT[k];
      a.text(k2.id('o' + k), '<b>' + o[0] + '</b><small>fit ' + o[1] + ' · rules ' + o[2] + ' · partners ' + o[3] + '</small>');
      a.css(k2.id('ob' + k), 'width', (k < n ? JP_SC[k] * 10 : 0) + 'px');
      a.text(k2.id('ob' + k), k < n ? '<span>' + JP_SC[k] + '</span>' : '');
      k2.tone(a, 'ob' + k, !best ? 'gray' : JP_SC[k] >= 13 ? 'green' : 'red');
    }
  };
  S.push({
    level: 'pro', id: 'maas-japan', title: 'The Japan Mobility Market', pillar: 'Japan', file: 'japan.md',
    tag: 'Japan is <b>two markets</b>: rail-rich cities and car-dependent regions. Recent rule changes open new doors, mostly <b>through partners</b>.',
    code: N2.code,
    html: k2.box('city', 20, 20, '<span class="tmaas-ico">🏙️</span><b>Big cities</b><small>dense rail · IC cards · taxis by app</small>', { w: 370, h: 96, cls: 'tmaas-node blue' }) +
      k2.box('rural', 410, 20, '<span class="tmaas-ico">🏡</span><b>Regions</b><small>car-dependent · fewer buses · older residents</small>', { w: 370, h: 96, cls: 'tmaas-node green' }) +
      k2.box('short', 20, 128, '👤 Driver shortage in taxis and buses, in both markets', { w: 760, cls: 'tmaas-tag red' }) +
      k2.box('tl', 40, 190, '', { w: 720, h: 4, cls: 'tmaas-line' }) +
      JP_TL.map(function (t, k) { return k2.box('t' + k, JP_TX(k), 176, '<span class="tmaas-yr">' + t[0] + '</span>' + t[1], { w: 160, h: 82, cls: 'tmaas-ms ' + t[2] }); }).join('') +
      JP_OPT.map(function (o, k) {
        return k2.box('o' + k, 20, 176 + k * 52, '', { w: 300, h: 46, cls: 'tmaas-node tmaas-row tmaas-opt gray' }) +
          k2.box('ob' + k, 330, 184 + k * 52, '', { w: 10, h: 30, cls: 'tmaas-bar' });
      }).join('') +
      k2.box('info', 480, 176, '', { w: 300, cls: 'card tmaas-card gray' }) +
      k2.moral('In Japan, win with the operators who already own the trip', 392),
    steps: [
      { line: N2.at('h', 'city'), say: 'In <b>big cities</b>, trains carry most trips, IC cards pay for rail and bus, and taxi apps dispatch <b>licensed taxis</b>.', run: function (a) {
        k2.paint(a, 'city'); k2.mark(a, 'city rural', 'city', 'tmaas-on');
      }, wait: 3600 },
      { line: N2.at('rural'), say: 'In the <b>regions</b>, people depend on cars. Bus routes shrink, and older residents who give up driving lose their mobility.', run: function (a) {
        k2.paint(a, 'city rural'); k2.mark(a, 'city rural', 'rural', 'tmaas-on');
      }, wait: 3800 },
      { line: N2.at('short'), say: 'Both markets share one constraint: a <b>shortage of professional drivers</b>, as many taxi and bus drivers are near retirement.', run: function (a) {
        k2.paint(a, 'city rural short'); k2.mark(a, 'city rural', '', 'tmaas-on');
      }, wait: 3800 },
      { line: N2.at('h2', 'm19'), say: 'Policy has moved. From <b>2019</b>, national support funded many regional MaaS pilots.', run: function (a) {
        k2.paint(a, 'city rural short ' + JP_TLS); k2.mark(a, list('t', 4), 't0', 'tmaas-on'); k2.mark(a, list('t', 4), 't1 t2 t3', 'tmaas-dim');
      }, wait: 3600 },
      { line: N2.at('m23a', 'm23b'), say: 'In <b>2023</b> the law began allowing <b>Level 4</b> driverless services with a permit, and created a class for small <b>e-scooters</b>.', run: function (a) {
        k2.paint(a, 'city rural short ' + JP_TLS); k2.mark(a, list('t', 4), 't1 t2', 'tmaas-on'); k2.mark(a, list('t', 4), 't3', 'tmaas-dim');
      }, wait: 4000 },
      { line: N2.at('m24'), say: 'In <b>2024</b>, Japan-style ride-share let taxi companies add private drivers where taxis are short.', run: function (a) {
        k2.paint(a, 'city rural short ' + JP_TLS); k2.mark(a, list('t', 4), 't3', 'tmaas-on'); k2.mark(a, list('t', 4), '', 'tmaas-dim');
      }, wait: 3800 },
      { line: N2.at('h3', 'opt'), say: '<b>Velora</b>, a fictional foreign mobility firm, wants in. We score four entry options on market fit, rules and partners (1–5 each).', run: function (a) {
        k2.paint(a, 'city rural ' + list('o', 4) + ' ' + list('ob', 4) + ' info'); jpOpts(a, 0, false);
        jpInfo(a, 'How we score', fld('Fit', 'does Japan need it?') + fld('Rules', 'allowed today?') + fld('Partners', 'who opens doors?'));
      }, wait: 4000 },
      { line: N2.at('opt'), say: 'Running its <b>own private-driver ride-hailing</b> scores only <b>' + JP_SC[0] + '</b>: the rules do not allow it. The partner options score <b>' + JP_SC[1] + '</b>.', run: function (a) {
        k2.paint(a, 'city rural ' + list('o', 4) + ' ' + list('ob', 4) + ' info'); jpOpts(a, 4, true);
        jpInfo(a, 'Scores (max 15)', JP_OPT.map(function (o, k) { return fld(['Own ride-hailing', 'Taxi dispatch', 'Rail MaaS app', 'Town vans'][k], JP_SC[k]); }).join(''), 'amber');
      }, wait: 4200 },
      { line: N2.at('win'), say: 'The advice: enter <b>through partners</b>. Rail and taxi companies own the customer today; bring them technology, not competition.', run: function (a) {
        k2.paint(a, 'city rural ' + list('o', 4) + ' ' + list('ob', 4) + ' info moral'); jpOpts(a, 4, true);
        jpInfo(a, 'Entry plan', li('Year 1: dispatch and booking tech for taxi firms.', 'ok') + li('Pilot on-demand vans with two towns.', 'ok') + li('Watch ride-share and Level 4 rules as they evolve.'), 'green');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: scooters block the station exit ======================= */
  var N3 = notes('maas-incident', [
    ['h', '# Monday 08:10: complaint from the city'],
    ['what', '70 Kumo Scoot scooters block the north exit of the station'],
    ['sev', 'Severity 1: blocks a wheelchair route, public complaint'],
    ['b1', ''],
    ['h2', '# Respond'],
    ['geo', 'Contain: no-parking zone in the app, rides cannot end there'],
    ['crew', 'Clear: 2 vans, 15 scooters a load, 5 loads'],
    ['tell', 'Tell: the city, riders in the app, the status page'],
    ['b2', ''],
    ['h3', '# Root cause (blameless)'],
    ['root', 'Weekend event moved the parking port; app map not updated'],
    ['fix', 'Fix: ports as data with owner and end date, photo at end of ride'],
    ['b3', ''],
    ['h4', '# Measure'],
    ['res', 'Parking compliance and complaints per 1,000 rides']
  ]);
  var IN_N = 70, IN_VAN = 15, IN_LOADS = Math.ceil(IN_N / IN_VAN);
  var IN_RIDES = 25000, IN_OK0 = 20500, IN_OK1 = 24250, IN_C0 = 100, IN_C1 = 15;
  var IN_COMP0 = Math.round(100 * IN_OK0 / IN_RIDES), IN_COMP1 = Math.round(100 * IN_OK1 / IN_RIDES);
  var IN_PER0 = IN_C0 * 1000 / IN_RIDES, IN_PER1 = IN_C1 * 1000 / IN_RIDES;
  if (IN_LOADS !== 5 || IN_COMP0 !== 82 || IN_COMP1 !== 97 || IN_PER0 !== 4 || IN_PER1 !== 0.6) throw new Error('maas-incident: data drifted');
  var k3 = kit('in');
  /* the 70 scooters drawn as 14 icons (1 icon = 5 scooters) */
  var IN_IC = 14;
  var IN_ICS = list('i', IN_IC);
  var IN_TL = [['08:10', 'City calls'], ['08:15', 'Sev 1 declared'], ['08:25', 'No-parking zone live'], ['08:40', 'Vans arrive'], ['10:30', 'Exit clear']];
  var inShow = function (a, left) {
    var n = Math.round(left / 5);
    var on = []; for (var k = 0; k < n; k++) on.push('i' + k);
    return on.join(' ');
  };
  var inTl = function (a, n) { k3.mark(a, list('tl', 5), list('tl', 5).split(' ').slice(0, n).join(' '), 'tmaas-on'); };
  var inInfo = function (a, title, body, tone) { a.text(k3.id('info'), hd(title) + body); k3.tone(a, 'info', tone || 'gray'); };
  var IN_BASE = 'stn exit path ' + list('tl', 5) + ' info cnt';
  S.push({
    level: 'pro', id: 'maas-incident', title: 'Incident: Scooters Block the Station Exit', pillar: 'Operations', file: 'incident.md',
    tag: 'An operations incident: <b>contain, clear, tell</b>, then find the root cause and <b>prove the fix</b> with numbers.',
    code: N3.code,
    html: k3.box('stn', 20, 20, '<b>🚉 Station · north exit</b>', { w: 440, h: 60, cls: 'tmaas-zone blue' }) +
      k3.box('exit', 170, 80, '', { w: 140, h: 200, cls: 'tmaas-plaza' }) +
      k3.box('path', 225, 80, '♿', { w: 30, h: 200, cls: 'tmaas-path' }) +
      k3.box('geo', 150, 90, '🚫 no-parking zone', { w: 180, h: 180, cls: 'tmaas-geo' }) +
      Array.apply(null, Array(IN_IC)).map(function (_, k) {
        return k3.box('i' + k, 180 + (k % 4) * 32, 110 + Math.floor(k / 4) * 36, '🛴', { w: 28, h: 28, cls: 'tmaas-dot red' });
      }).join('') +
      k3.box('port', 340, 220, '🅿️ port moved here for the weekend', { w: 120, h: 60, cls: 'tmaas-tok purple' }) +
      k3.box('van', 30, 230, '🚐 ×2', { w: 70, h: 30, cls: 'tmaas-tok green' }) +
      k3.box('cnt', 20, 300, '', { w: 440, cls: 'tmaas-tag red' }) +
      IN_TL.map(function (t, k) { return k3.box('tl' + k, 20 + k * 88, 342, '<b>' + t[0] + '</b><br>' + t[1], { w: 84, h: 46, cls: 'tmaas-tl' }); }).join('') +
      k3.box('info', 476, 20, '', { w: 308, cls: 'card tmaas-card gray' }) +
      k3.box('res', 476, 20, hd('Four weeks later (per week)') +
        '<table class="tmaas-tbl"><tr><th>KPI</th><th class="tmaas-n">Before</th><th class="tmaas-n">After</th></tr>' +
        '<tr class="tmaas-ok"><td>Parked correctly</td><td class="tmaas-n">' + IN_COMP0 + '%</td><td class="tmaas-n">' + IN_COMP1 + '%</td></tr>' +
        '<tr class="tmaas-ok"><td>Complaints / 1,000 rides</td><td class="tmaas-n">' + IN_PER0.toFixed(1) + '</td><td class="tmaas-n">' + IN_PER1 + '</td></tr></table>' +
        li('From ' + IN_OK0.toLocaleString('en-US') + ' to ' + IN_OK1.toLocaleString('en-US') + ' of ' + IN_RIDES.toLocaleString('en-US') + ' rides parked correctly.'), { w: 308, cls: 'card tmaas-card green' }) +
      k3.moral('Contain fast, explain honestly, fix the system, measure the fix', 400),
    steps: [
      { line: N3.at('h', 'what'), say: 'Monday 08:10. The city calls <b>Kumo Scoot</b> (fictional): about <b>' + IN_N + ' scooters</b> block the north exit of the station.', run: function (a) {
        k3.paint(a, IN_BASE + ' ' + inShow(a, IN_N)); inTl(a, 1);
        a.text(k3.id('cnt'), '🛴 <b>' + IN_N + '</b> scooters at the exit');
        inInfo(a, 'What we know', li('Commuters must step around them.') + li('Photos already on social media.'), 'red');
      }, wait: 3800 },
      { line: N3.at('sev'), say: 'The on-call lead declares <b>Severity 1</b>: the scooters block a <b>wheelchair route</b>, and the city is complaining.', run: function (a) {
        k3.paint(a, IN_BASE + ' ' + inShow(a, IN_N)); inTl(a, 2); k3.mark(a, 'path', 'path', 'tmaas-on');
        a.text(k3.id('cnt'), '🛴 <b>' + IN_N + '</b> scooters at the exit');
        inInfo(a, 'Why Severity 1', li('Safety and accessibility come first.') + li('Our licence to operate depends on the city.') + li('One lead, one channel, notes with times.'), 'red');
      }, wait: 4000 },
      { line: N3.at('h2', 'geo'), say: 'First <b>contain</b>: a no-parking zone goes live in the app. Riders can no longer end a ride at the exit, so the pile stops growing.', run: function (a) {
        k3.paint(a, IN_BASE + ' geo ' + inShow(a, IN_N)); inTl(a, 3); k3.mark(a, 'path', '', 'tmaas-on');
        a.text(k3.id('cnt'), '🛴 <b>' + IN_N + '</b> scooters · no new ones');
        inInfo(a, 'Contain', li('Geofence: a map area with its own rules.') + li('The app shows the nearest legal parking instead.'), 'amber');
      }, wait: 4000 },
      { line: N3.at('crew'), say: 'Then <b>clear</b>: two vans take ' + IN_VAN + ' scooters a load, so ' + IN_LOADS + ' loads move all ' + IN_N + ' to proper ports.', run: function (a) {
        k3.paint(a, IN_BASE + ' geo van ' + inShow(a, a.instant ? 0 : IN_N)); inTl(a, 4);
        a.text(k3.id('cnt'), '🛴 ' + IN_N + ' → 0 · ' + IN_LOADS + ' van loads');
        if (!a.instant) for (var j = IN_IC - 1; j >= 0; j--) (function (j) { a.later(150 * (IN_IC - j), function () { a.hide(k3.id('i' + j)); }); })(j);
        inInfo(a, 'Clear', fld('Scooters', IN_N) + fld('Per van load', IN_VAN) + fld('Loads', IN_LOADS), 'green');
      }, wait: 4200 },
      { line: N3.at('tell'), say: 'While crews work, <b>tell</b> people: call the city back with a time, post a notice in the app, update the status page.', run: function (a) {
        k3.paint(a, IN_BASE + ' geo'); inTl(a, 5);
        a.text(k3.id('cnt'), '✅ Exit clear at 10:30');
        k3.tone(a, 'cnt', 'green');
        inInfo(a, 'Tell', li('City: what happened, what we did, when we report back.') + li('Riders: why the zone is closed and where to park.'), 'blue');
      }, wait: 4000 },
      { line: N3.at('h3', 'root'), say: 'The <b>blameless</b> review finds the cause: a weekend event moved the parking port, and nobody changed the app map back.', run: function (a) {
        k3.paint(a, IN_BASE + ' port ' + inShow(a, IN_N)); inTl(a, 5);
        a.text(k3.id('cnt'), 'The app still sent riders to the old port');
        k3.tone(a, 'cnt', 'amber');
        inInfo(a, 'Root cause', li('Port changes were edited by hand, with no owner and no end date.') + li('Nothing checked where rides actually ended.') + li('Ask “what let this happen”, not “who”.'), 'amber');
      }, wait: 4400 },
      { line: N3.at('fix'), say: 'The <b>fix</b> changes the system: ports become data with an owner and an end date, and riders take a <b>photo</b> when they park.', run: function (a) {
        k3.paint(a, IN_BASE + ' geo'); inTl(a, 5);
        a.text(k3.id('cnt'), 'Fixes go to the system, not to a person');
        k3.tone(a, 'cnt', 'green');
        inInfo(a, 'Fixes', li('Port changes expire automatically.', 'ok') + li('End-of-ride photo, checked by a model and by staff.', 'ok') + li('Alert when 20+ rides end in one spot within an hour.', 'ok'), 'green');
      }, wait: 4200 },
      { line: N3.at('h4', 'res'), say: 'Four weeks later: parked correctly rose from <b>' + IN_COMP0 + '%</b> to <b>' + IN_COMP1 + '%</b>, complaints fell from ' + IN_PER0.toFixed(1) + ' to <b>' + IN_PER1 + ' per 1,000 rides</b>.', run: function (a) {
        k3.paint(a, IN_BASE.replace(' info', '') + ' res'); inTl(a, 5);
        a.text(k3.id('cnt'), '📉 Complaints ' + IN_C0 + ' → ' + IN_C1 + ' a week');
        k3.tone(a, 'cnt', 'green');
      }, wait: 4200 },
      { line: N3.at('res'), say: 'Share the review with the city. An honest report with numbers often <b>builds more trust</b> than a perfect record nobody believes.', run: function (a) {
        k3.paint(a, IN_BASE.replace(' info', '') + ' res moral'); inTl(a, 5);
        a.text(k3.id('cnt'), '📉 Complaints ' + IN_C0 + ' → ' + IN_C1 + ' a week');
        k3.tone(a, 'cnt', 'green');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'maas-town-drt': {
      facts: [
        ['DRT (デマンド交通)', 'Demand-responsive transport: vehicles run to bookings within a zone instead of a fixed timetable.'],
        ['Subsidy per rider', '(Operating cost − fare revenue) ÷ riders: the number towns compare across options.'],
        ['Rides per vehicle-hour', 'Riders carried ÷ vehicle hours in service; the main productivity KPI of DRT.'],
        ['Virtual stop', 'A pickup point in the app without a physical sign, close to homes and destinations.'],
        ['Pilot', 'A time-limited trial with agreed KPIs and a decision date.']
      ],
      pitfalls: [
        'Assuming ridership will grow without checking rides per vehicle-hour is achievable.',
        'Launching app-only booking in a town where most riders are over 75.',
        'Leaving the local taxi firm out, so the pilot competes with the town’s only other operator.'
      ],
      uses: [
        'Writing the options paper for a town council.',
        'Designing a pilot with KPIs and a go / no-go date.',
        'Choosing between app, phone and counter booking for different riders.'
      ],
      interview: [
        { q: 'How would you compare a fixed bus and an on-demand service for a town?', a: 'On subsidy per rider, coverage and wait times, using the same cost basis. Then test the key assumption, usually rides per vehicle-hour, in a pilot before signing a long contract.' },
        { q: 'Why involve the local taxi company?', a: 'It has drivers, vehicles and local knowledge, and on-demand vans would otherwise take its trips. As the operator it gains steady work instead of losing customers.' }
      ]
    },
    'maas-japan': {
      facts: [
        ['IC cards', 'Prepaid transport cards used for trains and buses, and often in shops, across Japan.'],
        ['Taxi dispatch apps', 'In Japan, apps mainly send licensed taxis; the app earns fees from riders or taxi firms.'],
        ['Level 4 (2023)', 'Since April 2023, driverless operation in set conditions is possible with a permit.'],
        ['Japan-style ride-share (2024)', 'Taxi companies may add private drivers in areas and hours with a shortage.'],
        ['Licence return (免許返納)', 'Older drivers voluntarily giving up their licence, which raises the need for local transport.']
      ],
      pitfalls: [
        'Planning to copy a foreign private-driver model directly.',
        'Treating Japan as one market: Tokyo and a rural town need very different services.',
        'Ignoring the railway companies, who own stations, land and the daily customer relationship.'
      ],
      uses: [
        'Market-entry advice for a foreign mobility company.',
        'Choosing pilot regions for a MaaS or on-demand service.',
        'Briefing a team on recent rule changes before a proposal.'
      ],
      interview: [
        { q: 'What makes the Japanese mobility market different?', a: 'Dense, reliable rail in cities, strict rules on paid passenger transport, strong taxi and rail incumbents, and an ageing, shrinking population in the regions with driver shortages everywhere.' },
        { q: 'How would you enter Japan as a mobility tech company?', a: 'Through partners: sell dispatch, booking or on-demand technology to taxi firms, rail operators and towns, and run pilots, rather than competing with them head-on.' }
      ]
    },
    'maas-incident': {
      facts: [
        ['Severity level', 'A shared scale that sets who responds and how fast; safety and accessibility issues rank highest.'],
        ['Geofence', 'A map area with rules in the app, such as no parking or a lower speed.'],
        ['Blameless review', 'A review that looks for the conditions that allowed the failure, not a person to blame.'],
        ['Parking compliance', 'Rides ended at an allowed spot ÷ all rides.'],
        ['Complaints per 1,000 rides', 'A normalised measure, so growth in rides does not hide or inflate the trend.']
      ],
      pitfalls: [
        'Clearing the scooters without blocking new parking, so the pile builds up again.',
        'Fixing the one port by hand and closing the incident without changing the process.',
        'Reporting raw complaint counts while ride volume changes.'
      ],
      uses: [
        'Running an incident call for a shared-mobility operator.',
        'Writing the post-incident report the city asks for.',
        'Choosing which KPIs prove that a fix worked.'
      ],
      interview: [
        { q: 'What are the first three things you do in an operations incident like this?', a: 'Contain it so it stops getting worse (the no-parking zone), clear the impact (move the scooters), and communicate with the city and riders with a time for the next update.' },
        { q: 'How do you show the fix worked?', a: 'Pick normalised KPIs set before the fix, such as parking compliance and complaints per 1,000 rides, and compare several weeks before and after.' }
      ]
    }
  });
})();
