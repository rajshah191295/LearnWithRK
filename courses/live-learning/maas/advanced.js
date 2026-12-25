/* Mobility & MaaS track: Advanced lessons (level 'adv'): the rules on who may carry paying passengers (with the
 * Japan changes of 2023–2024), dynamic pricing with its feedback loop and limits, and an AI use case:
 * forecasting demand to rebalance shared scooters, judged in rides and yen.
 * Stage is 800 x 450 px. NOTES panel; steps find note lines by fixed keys (notes().at). Every step paints its
 * full end state (kit().paint). All numbers come from the fixed data below, with checks that throw on drift.
 * Laws are described as of 2026, by structure only. General education, not legal advice.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared) + advanced.css; every class and id starts with tmaas-. */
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


  /* ======================= 1. Rules of the road: regulation ======================= */
  var N1 = notes('maas-rules', [
    ['h', '# Paid passenger transport needs permission'],
    ['taxi', 'Taxi and bus operators are licensed; drivers hold a professional licence'],
    ['shiro', 'Japan: carrying paying passengers in a private car without permission is illegal (白タク)'],
    ['b1', ''],
    ['h2', '# Japan opened two doors'],
    ['jrs', '2024: taxi companies may run private cars and drivers in set areas and hours'],
    ['pub', 'Towns and NPOs may run paid transport with private cars where service is scarce'],
    ['b2', ''],
    ['h3', '# Other modes'],
    ['share', 'Car sharing is treated as car rental and needs that permission'],
    ['sc', 'Since July 2023: small e-scooters, age 16+, no licence, top speed 20 km/h, helmet advised'],
    ['b3', ''],
    ['h4', '# Data rules'],
    ['data', 'Trip and location data is personal data: purpose, consent, retention'],
    ['b4', ''],
    ['h5', '# As of 2026; check the current rules before any launch']
  ]);
  /* rows: [icon, mode, status text, tone] */
  var RG = [
    ['🚕', 'Taxi', 'Operator licence + professional driver licence', 'green'],
    ['🚗', 'Private car, paid ride', 'Not allowed without permission (白タク)', 'red'],
    ['🏢', 'Japan-style ride-share', 'Taxi company runs private drivers · set areas and hours', 'amber'],
    ['🏘️', 'Public ride-share', 'Town or NPO · where transport is scarce', 'amber'],
    ['🔑', 'Car sharing', 'Rental permission · rider holds a normal licence', 'blue'],
    ['🛴', 'Small e-scooter', '16+ · no licence · max 20 km/h', 'purple']
  ];
  var RG_CHK = ['Licence or permission for the mode', 'Insurance that covers paying passengers', 'Personal data: purpose, consent, deletion', 'Accessibility and support by phone', 'Agreement with the town and local operators'];
  if (RG.length !== 6 || RG_CHK.length !== 5) throw new Error('maas-rules: data drifted');
  var k1 = kit('rg');
  var RG_Y = function (k) { return 22 + k * 60; };
  var RG_ROWS = list('r', 6), RG_VALS = list('v', 6);
  var rgOn = function (a, n) {
    var on = [];
    for (var k = 0; k < n; k++) on.push('r' + k + ' v' + k);
    return on.join(' ');
  };
  var rgSel = function (a, k) { k1.mark(a, RG_ROWS, k < 0 ? '' : 'r' + k, 'tmaas-on'); };
  var rgInfo = function (a, title, body, tone) { a.text(k1.id('info'), hd(title) + body); k1.tone(a, 'info', tone || 'gray'); };
  S.push({
    level: 'adv', id: 'maas-rules', title: 'Rules of the Road: Licences, Ride-Share and Scooters', pillar: 'Regulation', file: 'rules.md',
    tag: 'In mobility, <b>who may carry paying passengers</b> is set by law. In Japan the rules opened step by step.',
    code: N1.code,
    html: RG.map(function (r, k) {
        return k1.box('r' + k, 16, RG_Y(k), '<span class="tmaas-ico">' + r[0] + '</span><span><b>' + r[1] + '</b></span>', { w: 196, h: 50, cls: 'tmaas-node tmaas-row ' + r[3] }) +
          k1.box('v' + k, 222, RG_Y(k), r[2], { w: 236, h: 50, cls: 'tmaas-verdict ' + r[3] });
      }).join('') +
      k1.box('info', 476, 22, '', { w: 308, cls: 'card tmaas-card gray' }) +
      k1.box('chk', 476, 22, hd('Before launch: five checks') + RG_CHK.map(function (c, k) { return li('☐ ' + c); }).join(''), { w: 308, cls: 'card tmaas-card green' }) +
      k1.moral('Design the service around the law, not the app around a loophole', 392),
    steps: [
      { line: N1.at('h', 'taxi'), say: 'Carrying people for money is <b>regulated</b> everywhere. A taxi needs an operator licence, and its driver a <b>professional licence</b>.', run: function (a) {
        k1.paint(a, rgOn(a, 1) + ' info'); rgSel(a, 0);
        rgInfo(a, 'Why the rules exist', li('Safety: trained drivers, checked vehicles.') + li('Insurance for passengers.') + li('Fair fares and service for everyone.'), 'green');
      }, wait: 3800 },
      { line: N1.at('shiro'), say: 'In Japan, a private car carrying paying passengers without permission is illegal: the well-known <b>白タク</b> (unlicensed taxi).', run: function (a) {
        k1.paint(a, rgOn(a, 2) + ' info'); rgSel(a, 1);
        rgInfo(a, 'Why global ride-hailing looked different here', li('Apps in Japan mostly dispatch <b>licensed taxis</b> instead.') + li('Private-driver ride-hailing, common abroad, was not allowed.'), 'red');
      }, wait: 4000 },
      { line: N1.at('h2', 'jrs'), say: 'In <b>2024</b> Japan allowed taxi companies to run <b>private cars and drivers</b> in areas and hours where taxis are short. The taxi company stays responsible.', run: function (a) {
        k1.paint(a, rgOn(a, 3) + ' info'); rgSel(a, 2);
        rgInfo(a, 'Japan-style ride-share (2024)', li('The taxi company trains drivers, checks cars and manages operations.') + li('Limited to set areas, days and hours with a shortage.'), 'amber');
      }, wait: 4200 },
      { line: N1.at('pub'), say: '<b>Public ride-share</b> lets towns and NPOs run paid rides with private cars where buses and taxis are scarce, often for older residents.', run: function (a) {
        k1.paint(a, rgOn(a, 4) + ' info'); rgSel(a, 3);
        rgInfo(a, 'Public ride-share', li('Run by a town or a non-profit, not for profit.') + li('Fills gaps in rural areas and tourist spots.'), 'amber');
      }, wait: 4000 },
      { line: N1.at('h3', 'share'), say: '<b>Car sharing</b> is treated as car rental: the operator needs the rental permission, and members drive with a normal licence.', run: function (a) {
        k1.paint(a, rgOn(a, 5) + ' info'); rgSel(a, 4);
        rgInfo(a, 'Car sharing', li('Members are checked once (licence, payment), then unlock by app.') + li('The operator keeps cars inspected and insured.'), 'blue');
      }, wait: 3800 },
      { line: N1.at('sc'), say: 'Since <b>July 2023</b>, small e-scooters form a new class: riders aged <b>16+</b> need no licence, top speed is <b>20 km/h</b>, and helmets are advised.', run: function (a) {
        k1.paint(a, rgOn(a, 6) + ' info'); rgSel(a, 5);
        rgInfo(a, 'Small e-scooters (2023)', li('Number plate and insurance are still required.') + li('Sharing operators added speed limits and parking rules in the app.'), 'purple');
      }, wait: 4200 },
      { line: N1.at('h4', 'data'), say: 'Every mode collects <b>location data</b>, which is personal data. State the purpose, get consent and delete it on a schedule.', run: function (a) {
        k1.paint(a, rgOn(a, 6) + ' info'); rgSel(a, -1);
        rgInfo(a, 'Data rules apply to all rows', li('Japan: the personal information protection law (APPI).') + li('EU riders: GDPR.') + li('Share trip data with towns only in aggregated form unless agreed.'), 'gray');
      }, wait: 4200 },
      { line: N1.at('h5'), say: 'Rules change, so a real team writes <b>“as of”</b> on every rule and checks the current text with the authorities or a lawyer before launch.', run: function (a) {
        k1.paint(a, rgOn(a, 6) + ' info'); rgSel(a, -1);
        rgInfo(a, 'As of 2026', li('This lesson describes the structure, not the legal clauses.') + li('General education, not legal advice.'), 'amber');
      }, wait: 3800 },
      { line: N1.at('h5'), say: 'Turn it into a <b>launch checklist</b>: permission, insurance, data, accessibility and a local agreement, before a single ride.', run: function (a) {
        k1.paint(a, rgOn(a, 6) + ' chk moral'); rgSel(a, -1);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Dynamic pricing: surge and its limits ======================= */
  var N2 = notes('maas-pricing', [
    ['h', '# Surge pricing balances demand and supply'],
    ['ratio', 'Ratio = open requests ÷ free drivers, per zone'],
    ['rule', 'Multiplier = 1 + 0.5 × (ratio − 1), between 1.0 and a cap of 2.0'],
    ['b1', ''],
    ['h2', '# Both sides react'],
    ['ride', 'Some riders wait or choose another mode'],
    ['drv', 'Drivers move towards the higher price'],
    ['loop', 'The ratio falls, so the multiplier falls: a feedback loop'],
    ['b2', ''],
    ['h3', '# Limits'],
    ['cap', 'Caps, no surge in emergencies, price shown before booking'],
    ['reg', 'Where fares are regulated (such as taxis in Japan) surge is limited']
  ]);
  /* zones at 18:00 in the rain: [name, open requests, free drivers] */
  var DY = [['Station', 60, 20], ['Offices', 30, 25], ['Suburb', 12, 15]];
  var DY_BASE = 2000, DY_CAP = 2.0;
  var mult = function (r) { return Math.min(DY_CAP, Math.max(1, Math.round((1 + 0.5 * (r - 1)) * 100) / 100)); };
  var DY_R = DY.map(function (z) { return Math.round(z[1] / z[2] * 100) / 100; });
  var DY_M = DY_R.map(mult);
  /* after 10 minutes: 30% of station riders wait, 5 suburb drivers move to the station */
  var DY_REQ2 = Math.round(DY[0][1] * 0.7), DY_MOVE = 5;
  var DY_R2 = [Math.round(DY_REQ2 / (DY[0][2] + DY_MOVE) * 100) / 100, DY_R[1], Math.round(DY[2][1] / (DY[2][2] - DY_MOVE) * 100) / 100];
  var DY_M2 = DY_R2.map(mult);
  if (DY_R.join() !== '3,1.2,0.8' || DY_M.join() !== '2,1.1,1' || DY_REQ2 !== 42 || DY_R2.join() !== '1.68,1.2,1.2' || DY_M2.join() !== '1.34,1.1,1.1') throw new Error('maas-pricing: data drifted');
  var k2 = kit('dy');
  var DY_X = function (k) { return 16 + k * 260; }, DY_BPX = 3;
  var DY_Z = list('z', 3), DY_Q = list('q', 3), DY_D = list('d', 3), DY_RA = list('ra', 3), DY_P = list('p', 3);
  var dyZones = function (a, req, drv, ratio, m, showR, showP) {
    DY.forEach(function (z, k) {
      a.css(k2.id('q' + k), 'width', (req[k] * DY_BPX) + 'px'); a.text(k2.id('q' + k), '<span>' + req[k] + '</span>');
      a.css(k2.id('d' + k), 'width', (drv[k] * DY_BPX) + 'px'); a.text(k2.id('d' + k), '<span>' + drv[k] + '</span>');
      a.text(k2.id('ra' + k), showR ? 'ratio <b>' + ratio[k] + '</b> → ×' + m[k].toFixed(2) : '');
      a.text(k2.id('p' + k), showP ? yen(DY_BASE * m[k]) : '');
      k2.tone(a, 'p' + k, m[k] >= 1.5 ? 'red' : m[k] > 1 ? 'amber' : 'green');
    });
  };
  var DY_REQ = DY.map(function (z) { return z[1]; }), DY_DRV = DY.map(function (z) { return z[2]; });
  var DY_DRV2 = [DY_DRV[0] + DY_MOVE, DY_DRV[1], DY_DRV[2] - DY_MOVE], DY_REQS2 = [DY_REQ2, DY_REQ[1], DY_REQ[2]];
  var dyInfo = function (a, title, body, tone) { a.text(k2.id('info'), hd(title) + body); k2.tone(a, 'info', tone || 'gray'); };
  var DY_ALL = DY_Z + ' ' + DY_Q + ' ' + DY_D + ' ' + list('ql', 3) + ' ' + list('dl', 3);
  S.push({
    level: 'adv', id: 'maas-pricing', title: 'Dynamic Pricing: Surge and Its Limits', pillar: 'Pricing', file: 'surge.md',
    tag: 'Surge raises the price where <b>requests outrun drivers</b>; both sides react, and the price comes back down.',
    code: N2.code,
    html: DY.map(function (z, k) {
        var x = DY_X(k);
        return k2.box('z' + k, x, 18, '<b>' + z[0] + '</b>', { w: 248, h: 238, cls: 'tmaas-zone' }) +
          k2.box('ql' + k, x + 12, 56, '🙋 open requests', { w: 220, cls: 'tmaas-ax' }) +
          k2.box('q' + k, x + 12, 74, '', { w: 10, h: 28, cls: 'tmaas-bar blue' }) +
          k2.box('dl' + k, x + 12, 114, '🚗 free drivers', { w: 220, cls: 'tmaas-ax' }) +
          k2.box('d' + k, x + 12, 132, '', { w: 10, h: 28, cls: 'tmaas-bar amber' }) +
          k2.box('ra' + k, x + 12, 176, '', { w: 224, cls: 'tmaas-cap' }) +
          k2.box('p' + k, x + 44, 204, '', { w: 160, cls: 'tmaas-tag' });
      }).join('') +
      k2.box('info', 16, 270, '', { w: 768, cls: 'card tmaas-card gray' }) +
      k2.moral('Surge is a signal to both sides, and it needs limits people accept'),
    steps: [
      { line: N2.at('h'), say: 'It is 18:00 and raining. Each zone has <b>open requests</b> and <b>free drivers</b>; at the station, requests far outnumber drivers.', run: function (a) {
        k2.paint(a, DY_ALL + ' info'); dyZones(a, DY_REQ, DY_DRV, DY_R, DY_M, false, false);
        dyInfo(a, 'Same fare everywhere today', li('Base fare ' + yen(DY_BASE) + '. Station riders wait, suburb drivers sit idle.'));
      }, wait: 3800 },
      { line: N2.at('ratio'), say: 'The system computes a <b>ratio</b> per zone: requests ÷ drivers. Station ' + DY_R[0] + ', offices ' + DY_R[1] + ', suburb ' + DY_R[2] + '.', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' info'); dyZones(a, DY_REQ, DY_DRV, DY_R, DY_M, true, false);
        dyInfo(a, 'Ratio = requests ÷ drivers', li('Above 1: riders wait. Below 1: drivers wait.'));
      }, wait: 3800 },
      { line: N2.at('rule'), say: 'A simple rule turns the ratio into a <b>multiplier</b>, never below 1.0 and capped at <b>' + DY_CAP.toFixed(1) + '</b>. The station hits the cap.', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' info'); dyZones(a, DY_REQ, DY_DRV, DY_R, DY_M, true, false);
        dyInfo(a, 'The multiplier rule', li('Multiplier = 1 + 0.5 × (ratio − 1), kept between 1.0 and 2.0.') + li('Station: 1 + 0.5 × 2 = 2.0, the cap.'), 'amber');
      }, wait: 4000 },
      { line: N2.at('rule'), say: 'Prices follow: <b>' + yen(DY_BASE * DY_M[0]) + '</b> at the station, ' + yen(DY_BASE * DY_M[1]) + ' at the offices, the normal ' + yen(DY_BASE) + ' in the suburb.', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQ, DY_DRV, DY_R, DY_M, true, true);
        dyInfo(a, 'Price shown before booking', li('The rider sees the full price up front and decides.'));
      }, wait: 3800 },
      { line: N2.at('h2', 'ride'), say: 'Some station riders <b>wait</b> or take the train instead: requests fall from ' + DY[0][1] + ' to <b>' + DY_REQ2 + '</b>.', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQS2, DY_DRV, DY_R, DY_M, true, true);
        dyInfo(a, 'Riders react', li('30% of station requests are dropped or delayed.'), 'blue');
      }, wait: 3800 },
      { line: N2.at('drv'), say: 'Drivers react too: <b>' + DY_MOVE + ' drivers</b> leave the quiet suburb for the station, where each trip pays more.', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQS2, DY_DRV2, DY_R, DY_M, true, true);
        dyInfo(a, 'Drivers react', li('Supply moves to where it is needed most, without anyone ordering it.'), 'amber');
        a.send(k2.id('d2'), k2.id('d0'), '🚗 ×' + DY_MOVE, 'amber');
      }, wait: 4000 },
      { line: N2.at('loop'), say: 'The station ratio falls to <b>' + DY_R2[0] + '</b>, so the multiplier drops to <b>×' + DY_M2[0].toFixed(2) + '</b>: ' + yen(DY_BASE * DY_M2[0]) + '. The suburb now surges a little.', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQS2, DY_DRV2, DY_R2, DY_M2, true, true);
        dyInfo(a, 'A feedback loop', li('Price → behaviour → new ratio → new price, every minute or two.') + li('Smoothing stops prices from jumping up and down.'), 'green');
      }, wait: 4200 },
      { line: N2.at('h3', 'cap', 'reg'), say: 'Surge needs <b>limits</b>: a cap, no surge in emergencies, the price shown first. Where fares are regulated, as for taxis in Japan, surge is limited.', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' info'); dyZones(a, DY_REQS2, DY_DRV2, DY_R2, DY_M2, true, true);
        dyInfo(a, 'Limits', li('Fairness: a storm or a disaster is not a chance to charge more.') + li('Trust: a surprise price loses the rider for good.') + li('Rules: approved fares cap how far prices may move.'), 'red');
      }, wait: 4400 },
      { line: N2.at('loop', 'cap'), say: 'Used well, surge is a <b>signal</b>: it brings drivers in and spreads demand. Used badly, it is a headline about price gouging.', run: function (a) {
        k2.paint(a, DY_ALL + ' ' + DY_RA + ' ' + DY_P + ' moral'); dyZones(a, DY_REQS2, DY_DRV2, DY_R2, DY_M2, true, true);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. AI use case: forecast demand, rebalance scooters ======================= */
  var N3 = notes('maas-ai', [
    ['h', '# Put scooters where tomorrow’s riders will be'],
    ['in', 'Inputs: past rides by zone and hour, weather, calendar, events'],
    ['fc', 'Forecast: rides per zone for 7–9 am'],
    ['gap', 'Gap = forecast − scooters parked there tonight'],
    ['plan', 'Plan: van moves from surplus to shortfall zones, 15 per trip'],
    ['b1', ''],
    ['h2', '# Did it work?'],
    ['err', 'Compare forecast with actual: error per zone, MAPE'],
    ['val', 'Value = rides saved × fare − van cost'],
    ['b2', ''],
    ['h3', '# Risks'],
    ['risk', 'Event days, new zones with no history, bias towards busy areas'],
    ['human', 'Keep a human check and a simple fallback plan']
  ]);
  /* zones: [name, forecast, parked tonight, actual next morning, x, y] */
  var FC = [['Station', 48, 20, 44, 40, 40], ['University', 30, 25, 33, 270, 40], ['Riverside', 10, 30, 9, 40, 200], ['Mall', 12, 25, 14, 270, 200]];
  var FC_VAN = 15, FC_FARE = 200, FC_TRIP = 1500;
  /* moves: [from, to, scooters] */
  var FC_MV = [[2, 0, 20], [3, 0, 8], [3, 1, 5]];
  var FC_AFTER = FC.map(function (z) { return z[2]; });
  FC_MV.forEach(function (m) { FC_AFTER[m[0]] -= m[2]; FC_AFTER[m[1]] += m[2]; });
  var FC_GAP = FC.map(function (z) { return z[1] - z[2]; });
  var FC_VTRIPS = Math.ceil(20 / FC_VAN) + Math.ceil(13 / FC_VAN); /* riverside 20; mall 8 + 5 in one van */
  var lost = function (park) { return sum(FC.map(function (z, k) { return Math.max(0, z[3] - park[k]); })); };
  var FC_LOST0 = lost(FC.map(function (z) { return z[2]; })), FC_LOST1 = lost(FC_AFTER);
  var FC_ERR = FC.map(function (z) { return Math.abs(z[1] - z[3]); });
  var FC_MAPE = Math.round(1000 * sum(FC.map(function (z, k) { return FC_ERR[k] / z[3]; })) / FC.length) / 10;
  var FC_GAIN = (FC_LOST0 - FC_LOST1) * FC_FARE, FC_COST = FC_VTRIPS * FC_TRIP, FC_NET = FC_GAIN - FC_COST;
  if (sum(FC.map(function (z) { return z[1]; })) !== 100 || sum(FC_AFTER) !== 100 || FC_AFTER.join() !== '48,30,10,12' || FC_GAP.join() !== '28,5,-20,-13' ||
      FC_VTRIPS !== 3 || FC_LOST0 !== 32 || FC_LOST1 !== 5 || FC_ERR.join() !== '4,3,1,2' || FC_MAPE !== 10.9 || FC_GAIN !== 5400 || FC_COST !== 4500 || FC_NET !== 900) throw new Error('maas-ai: data drifted');
  var k3 = kit('fc');
  var FC_ZB = list('z', 4);
  var fcZones = function (a, park, mode) {
    FC.forEach(function (z, k) {
      var t = '<b>' + z[0] + '</b>' + '<small>🛴 parked: <b>' + park[k] + '</b></small>';
      if (mode === 'fc' || mode === 'gap' || mode === 'plan') t += '<small>forecast: <b>' + z[1] + '</b></small>';
      if (mode === 'gap') t += '<small>' + (FC_GAP[k] > 0 ? 'short <b>' + FC_GAP[k] + '</b>' : 'extra <b>' + (-FC_GAP[k]) + '</b>') + '</small>';
      if (mode === 'act') t += '<small>forecast ' + z[1] + ' · actual <b>' + z[3] + '</b></small>';
      a.text(k3.id('z' + k), t);
      k3.tone(a, 'z' + k, mode === 'gap' ? (FC_GAP[k] > 0 ? 'red' : 'green') : mode === 'act' ? 'blue' : 'gray');
    });
  };
  var fcInfo = function (a, title, body, tone) { a.text(k3.id('info'), hd(title) + body); k3.tone(a, 'info', tone || 'gray'); };
  S.push({
    level: 'adv', id: 'maas-ai', title: 'AI Use Case: Forecast Demand, Rebalance Scooters', pillar: 'AI', file: 'forecast.md',
    tag: 'A demand forecast is only worth something if moving vehicles on it <b>saves more rides than the vans cost</b>.',
    code: N3.code,
    html: k3.box('map', 20, 20, '', { w: 460, h: 340, cls: 'tmaas-map' }) +
      svg(k3.wire('m0', 'M 135 200 L 135 152', { cls: 'tmaas-wg tmaas-thick' }) + k3.wire('m1', 'M 290 200 L 228 152', { cls: 'tmaas-wg tmaas-thick' }) +
        k3.wire('m2', 'M 365 200 L 365 152', { cls: 'tmaas-wg tmaas-thick' })) +
      FC.map(function (z, k) { return k3.box('z' + k, z[4], z[5], '', { w: 190, h: 110, cls: 'tmaas-zone' }); }).join('') +
      k3.box('ml0', 146, 163, '20 (×2)', { w: 76, cls: 'tmaas-tag green' }) +
      k3.box('ml1', 252, 163, '8', { w: 36, cls: 'tmaas-tag green' }) +
      k3.box('ml2', 376, 163, '5', { w: 36, cls: 'tmaas-tag green' }) +
      k3.box('feat', 500, 20, hd('Model inputs') + '<div class="tmaas-chips"><span>📈 rides by zone and hour</span><span>🌧️ weather</span><span>📅 weekday, holiday</span><span>🎓 university term</span><span>🎪 events</span></div>', { w: 284, cls: 'card tmaas-card purple' }) +
      k3.box('info', 500, 190, '', { w: 284, cls: 'card tmaas-card gray' }) +
      k3.moral('Forecast, act, measure: the money is in the action, not the model'),
    steps: [
      { line: N3.at('h'), say: 'Tonight 100 scooters are parked in four zones. Most sit at <b>Riverside</b> and the <b>Mall</b>, where last evening’s rides ended.', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC.map(function (z) { return z[2]; }), '');
        fcInfo(a, 'Overnight', li('Riders leave scooters where their trip ends, not where the next one starts.'));
      }, wait: 3800 },
      { line: N3.at('in'), say: 'A model learns from <b>past rides</b> by zone and hour, plus weather, the calendar, university terms and events.', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' feat info'); k3.wires(a, ''); fcZones(a, FC.map(function (z) { return z[2]; }), '');
        fcInfo(a, 'Features', li('Simple models with good inputs often beat complex ones with poor data.'), 'purple');
      }, wait: 3800 },
      { line: N3.at('fc'), say: 'It forecasts morning rides: <b>' + FC[0][1] + '</b> at the station, ' + FC[1][1] + ' at the university, few by the river and the mall.', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' feat info'); k3.wires(a, ''); fcZones(a, FC.map(function (z) { return z[2]; }), 'fc');
        fcInfo(a, 'Forecast 7–9 am', FC.map(function (z) { return fld(z[0], z[1] + ' rides'); }).join(''), 'blue');
      }, wait: 3800 },
      { line: N3.at('gap'), say: 'The <b>gap</b> shows the problem: the station is short <b>' + FC_GAP[0] + '</b>, while Riverside has ' + (-FC_GAP[2]) + ' extra.', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC.map(function (z) { return z[2]; }), 'gap');
        fcInfo(a, 'Gap = forecast − parked', FC.map(function (z, k) { return fld(z[0], (FC_GAP[k] > 0 ? '+' : '') + FC_GAP[k]); }).join(''), 'red');
      }, wait: 3800 },
      { line: N3.at('plan'), say: 'The night crew moves 33 scooters in <b>' + FC_VTRIPS + ' van trips</b> of up to ' + FC_VAN + ': 20 from Riverside, 13 from the Mall.', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info ml0 ml1 ml2'); k3.wires(a, 'm0 m1 m2'); fcZones(a, FC_AFTER, 'plan');
        fcInfo(a, 'Rebalancing plan', fld('Riverside → Station', '20 (2 vans)') + fld('Mall → Station', '8') + fld('Mall → University', '5 (same van)') + fld('Van trips', FC_VTRIPS), 'green');
      }, wait: 4200 },
      { line: N3.at('h2', 'err'), say: 'Next morning, actual rides were close: errors of ' + FC_ERR.join(', ') + '. The average error (<b>MAPE</b>) is <b>' + FC_MAPE + '%</b>.', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC_AFTER, 'act');
        fcInfo(a, 'Forecast vs actual', FC.map(function (z, k) { return fld(z[0], z[1] + ' vs ' + z[3] + ' (off ' + FC_ERR[k] + ')'); }).join('') + fld('MAPE', FC_MAPE + '%'), 'blue');
      }, wait: 4200 },
      { line: N3.at('val'), say: 'Without moving, <b>' + FC_LOST0 + ' rides</b> would have found no scooter; now only ' + FC_LOST1 + '. That earns ' + yen(FC_GAIN) + ', the vans cost ' + yen(FC_COST) + ': net <b>' + yen(FC_NET) + '</b>.', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC_AFTER, 'act');
        fcInfo(a, 'Value of one morning', fld('Lost rides before', FC_LOST0) + fld('Lost rides after', FC_LOST1) + fld('Extra fares', yen(FC_GAIN)) + fld('Van cost', '−' + yen(FC_COST)) + fld('<b>Net</b>', '<b>' + yen(FC_NET) + '</b>'), 'green');
      }, wait: 4400 },
      { line: N3.at('h3', 'risk', 'human'), say: 'The margin is thin, so <b>risks</b> matter: event days, new zones without history, and a model that only serves already busy areas.', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' info'); k3.wires(a, ''); fcZones(a, FC_AFTER, 'act');
        fcInfo(a, 'Guardrails', li('A planner reviews the plan before the vans go out.') + li('Fallback: last week’s average when data is missing.') + li('Check service in quieter areas too, not only revenue.'), 'amber');
      }, wait: 4200 },
      { line: N3.at('val', 'human'), say: 'AI in mobility pays when it changes an <b>action</b> and you <b>measure</b> the result in rides and yen, not only in forecast accuracy.', run: function (a) {
        k3.paint(a, 'map ' + FC_ZB + ' feat moral'); k3.wires(a, ''); fcZones(a, FC_AFTER, 'act');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'maas-rules': {
      facts: [
        ['白タク (shiro-taku)', 'An unlicensed taxi: a private car carrying paying passengers without permission, illegal in Japan.'],
        ['Japan-style ride-share (2024)', 'Taxi companies may use private cars and drivers in areas and hours with a taxi shortage, and remain responsible for them.'],
        ['Public ride-share', 'Paid transport with private cars run by towns or non-profits where buses and taxis are scarce.'],
        ['Small e-scooter class (2023)', 'Riders aged 16 and over, no licence, top speed 20 km/h, helmets advised; plate and insurance still needed.'],
        ['APPI', 'Japan’s Act on the Protection of Personal Information, which covers location and trip data.']
      ],
      pitfalls: [
        'Copying a business model from abroad without checking who may carry paying passengers locally.',
        'Writing exact legal clauses into a lesson or proposal instead of “as of” plus a check with the authorities.',
        'Treating location data as anonymous because it has no name attached; trips home and to work identify people.'
      ],
      uses: [
        'Screening a new mobility idea for legal blockers before any design work.',
        'Explaining to a foreign client why ride-hailing in Japan works through taxi companies.',
        'Writing the regulatory section and launch checklist of a proposal.'
      ],
      interview: [
        { q: 'Why did ride-hailing apps in Japan mainly dispatch taxis?', a: 'Carrying paying passengers in a private car without permission is illegal, so apps partnered with licensed taxi companies. In 2024 Japan opened a limited scheme in which taxi companies may also run private drivers.' },
        { q: 'What would you check before launching shared e-scooters in a Japanese city?', a: 'That the vehicles meet the small e-scooter class rules, insurance and plates, parking agreements with the city and landowners, speed limits and age checks in the app, and data protection for trip records.' }
      ]
    },
    'maas-pricing': {
      facts: [
        ['Surge pricing', 'Raising the price in a zone when requests outnumber free drivers.'],
        ['Multiplier', 'The factor applied to the base fare, usually capped.'],
        ['Price elasticity', 'How much demand drops when the price rises.'],
        ['Upfront price', 'The full price shown and fixed before the rider books.'],
        ['Feedback loop', 'Price changes behaviour, which changes the ratio, which changes the price.']
      ],
      pitfalls: [
        'Surging during emergencies or disasters, which looks like exploiting people.',
        'Changing prices too often, so the price flickers while the rider decides.',
        'Assuming surge is allowed everywhere; regulated fares limit it.'
      ],
      uses: [
        'Setting the cap and the smoothing of a surge rule.',
        'Offering riders a cheaper option to wait for the normal price.',
        'Explaining to drivers where demand is high without a price change (heat maps).'
      ],
      interview: [
        { q: 'Why does a surge price usually fall back on its own?', a: 'Higher prices make some riders wait or switch modes, and draw drivers into the zone. The request-to-driver ratio falls, and with it the multiplier.' },
        { q: 'What limits would you put on surge pricing?', a: 'A cap on the multiplier, no surge in emergencies, smoothing so prices do not jump, the full price shown before booking, and compliance with any regulated fares.' }
      ]
    },
    'maas-ai': {
      facts: [
        ['Demand forecast', 'A prediction of rides per zone and time window from history and context.'],
        ['Rebalancing', 'Moving vehicles from surplus to shortfall zones, usually at night by van.'],
        ['MAPE', 'Mean absolute percentage error: the average of |forecast − actual| ÷ actual.'],
        ['Lost demand', 'Rides that did not happen because no vehicle was available.'],
        ['Fallback plan', 'A simple rule (such as last week’s average) used when the model or its data fails.']
      ],
      pitfalls: [
        'Judging the model only by accuracy, not by rides saved and cost.',
        'Missing one-off events (a festival, a concert) that history cannot see.',
        'Letting the model starve quiet areas because they earn less, which hurts service and the city relationship.'
      ],
      uses: [
        'Planning night rebalancing routes for a scooter or bike fleet.',
        'Setting how many vehicles to place at a station before the morning peak.',
        'Showing a client the business case for a forecasting project.'
      ],
      interview: [
        { q: 'How would you measure whether a rebalancing model is worth it?', a: 'Compare lost rides with and without the moves, value the saved rides at the average fare, subtract the van and staff cost, and track it over several weeks against a simple baseline.' },
        { q: 'What is a risk of optimising rebalancing only for revenue?', a: 'Vehicles gather in busy, profitable zones and quieter areas lose service, which can break agreements with the city and hurt riders who depend on it.' }
      ]
    }
  });
})();
