/* Smart Cities track: Real world lessons (level 'pro').
 * Client-style work: winning a city tender (comprehensive evaluation), an on-demand bus in a shrinking town, an
 * incident review when river data goes silent, and the Japan smart city market (leading into the mini project).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/css), so a deep link or a jump lands on the same picture.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Policies are described as of 2026, by structure only. General education, not legal or financial advice.
 * People, towns, companies and figures are fictional examples; prices are example prices.
 * CSS: realworld.css (ids smc4-); the shared kit (smc-) is in core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="smc-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral smc-moral hidden' }); };
  var side = function (id) { return I(id, 508, 16, '', { w: 274, cls: 'card gray smc-side hidden' }); };
  var box = function (id, x, y, w, h, html, t) { return I(id, x, y, html, { w: w, h: h, cls: 'smc-box ' + (t || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: 'smc-tag ' + (t || 'gray') + ' hidden' }); };
  var bt = function (b, s) { return '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('smart-cities ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var sideSet = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(function (l) { return li(l); }).join('')); };


  var S = [];

  /* ======================= 13. Winning a city tender ======================= */
  /* comprehensive evaluation: technical score (max 70) + price score (max 30 × lowest bid ÷ this bid). ¥ million */
  var TD = { tech: 70, price: 30, cap: 300 };
  var TD_B = [['Hoshino Systems', 58, 280], ['Kawabe Data', 46, 220], ['Sora Cloud', 62, 298]];
  var TD_LOW = Math.min.apply(null, TD_B.map(function (r) { return r[2]; }));
  var tdPrice = function (bid) { return TD.price * TD_LOW / bid; };
  var TD_TOT = TD_B.map(function (r) { return r[1] + tdPrice(r[2]); });
  var TD_GAIN = [['Open API and data export, in the contract', 3], ['Operations plan with response times', 2], ['Support staff based in the city', 1]];
  var TD_NEW = TD_B[0][1] + sum(TD_GAIN.map(function (r) { return r[1]; }));
  var TD_NEWTOT = TD_NEW + tdPrice(TD_B[0][2]);
  var TD_NEED = TD_TOT[2] - TD_B[0][1];                 /* price score Hoshino would need without better tech */
  var TD_MAXBID = Math.floor(TD.price * TD_LOW / TD_NEED);
  if (TD_LOW !== 220 || TD_TOT[0].toFixed(1) !== '81.6' || TD_TOT[1].toFixed(1) !== '76.0' || TD_TOT[2].toFixed(1) !== '84.1' || TD_NEW !== 64 ||
    TD_NEWTOT.toFixed(1) !== '87.6' || TD_MAXBID !== 252) throw new Error('sc-tender: data');
  var td = notes('sc-tender', [
    ['h1', '# Aokawa urban data platform tender'],
    ['s1', f('Build + 5 years of operation · cap ¥{0}M', TD.cap)],
    ['s2', f('Score = technical (max {0}) + price (max {1})', TD.tech, TD.price)],
    ['s3', 'Price score = 30 × lowest bid ÷ your bid'],
    ['b1', ''],
    ['h2', '# First round (draft scores)'],
    ['r1', f('Hoshino {0} · Kawabe {1} · Sora {2}', TD_TOT[0].toFixed(1), TD_TOT[1].toFixed(1), TD_TOT[2].toFixed(1))],
    ['b2', ''],
    ['h3', '# Read what the city values'],
    ['v1', 'Open data rights, operations, local support'],
    ['v2', f('Rewritten proposal: technical {0} → {1}', TD_B[0][1], TD_NEW)],
    ['v3', f('Price cut instead: bid ≤ ¥{0}M to win', TD_MAXBID)],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Win on what the city values; bid what you can deliver']
  ]);
  var TD_R = ids('smc4-td-r', 3), TD_T = ids('smc4-td-t', 3), TD_P = ids('smc4-td-p', 3), TD_G = ids('smc4-td-g', 3);
  var TD_ALL = TD_R.concat(TD_T, TD_P, TD_G, ['smc4-td-rule', 'smc4-td-ax', 'smc4-td-lg', 'smc4-td-win', 'smc4-td-cut', 'smc4-td-side', 'smc4-td-moral']);
  var TD_PX = 3.5, TD_X0 = 170;
  var tdHtml = TD_B.map(function (r, k) {
    var y = 70 + k * 74;
    return I('smc4-td-r' + k, 20, y + 4, bt(r[0], f('bid ¥{0}M', r[2])), { w: 140, cls: 'smc4-name hidden' }) +
      I('smc4-td-t' + k, TD_X0, y, '<span>' + r[1] + '</span>', { w: Math.round(r[1] * TD_PX), h: 40, cls: 'smc-seg blue hidden' }) +
      I('smc4-td-p' + k, TD_X0 + Math.round(r[1] * TD_PX), y, '<span>' + tdPrice(r[2]).toFixed(1) + '</span>', { w: Math.round(tdPrice(r[2]) * TD_PX), h: 40, cls: 'smc-seg amber hidden' });
  }).join('');
  var tdBars = function (a, hoshTech) {
    /* Hoshino's technical bar grows when the proposal is rewritten */
    var t = hoshTech, p = tdPrice(TD_B[0][2]);
    a.css('smc4-td-t0', 'width', Math.round(t * TD_PX) + 'px'); a.text('smc4-td-t0', '<span>' + t + '</span>');
    a.css('smc4-td-p0', 'left', (TD_X0 + Math.round(t * TD_PX)) + 'px');
    a.text('smc4-td-win', t === TD_NEW ? f('Hoshino Systems wins with {0}', (t + p).toFixed(1)) : f('Sora Cloud leads with {0}', TD_TOT[2].toFixed(1)));
  };
  var TD_ROWS = TD_R.concat(TD_T, TD_P).join(' ') + ' smc4-td-ax smc4-td-lg';
  S.push({
    level: 'pro', id: 'sc-tender', title: 'Client Project: Winning a City Tender', pillar: 'Client case', file: 'tender.md',
    tag: 'Public tenders score <b>quality and price</b> together. Read what the city values before you cut your price.',
    code: td.code,
    html:
      tag('smc4-td-rule', 20, 14, 470, f('Total = technical (max {0}) + price (max {1}) · price score = 30 × ¥{2}M ÷ bid', TD.tech, TD.price, TD_LOW), 'gray') +
      I('smc4-td-lg', 170, 46, '<i class="smc-sw blue"></i>Technical <i class="smc-sw amber"></i>Price', { w: 320, cls: 'smc-cap hidden' }) +
      I('smc4-td-ax', TD_X0, 66, '', { w: 2, h: 220, cls: 'smc-axis hidden' }) + tdHtml +
      TD_GAIN.map(function (r, k) { return tag('smc4-td-g' + k, 20, 296 + k * 30, 470, f('+{0} · {1}', r[1], r[0]), 'green'); }).join('') +
      tag('smc4-td-win', 20, 296, 470, '', 'purple') +
      I('smc4-td-cut', 20, 296, f('Price-only route: Hoshino must bid ≤ ¥{0}M, ¥{1}M below its cost estimate. Risky to deliver.', TD_MAXBID, TD_B[0][2] - TD_MAXBID), { w: 470, h: 50, cls: 'smc-alert hidden' }) +
      side('smc4-td-side') +
      moral('smc4-td-moral', 'Win on what the city values; bid what you can deliver'),
    steps: [
      { line: td.at('h1', 's1'), say: f('Aokawa tenders its urban data platform: build plus five years of operation, capped at <b>¥{0} million</b>. You work for Hoshino Systems (fictional).', TD.cap), run: function (a) {
        tdBars(a, TD_B[0][1]);
        sideSet(a, 'smc4-td-side', 'The tender pack', ['Requirements: what the platform must do.', 'Evaluation criteria and their points.', 'Contract terms: data rights, SLA, exit.']);
        paint(a, TD_ALL, 'smc4-td-rule smc4-td-side');
      }, wait: 3800 },
      { line: td.at('s2', 's3'), say: 'The city uses <b>comprehensive evaluation</b>: a technical score up to 70, plus a price score up to 30. Cheapest is not automatically best.', run: function (a) {
        tdBars(a, TD_B[0][1]);
        sideSet(a, 'smc4-td-side', 'Two scores', ['Technical: judged by a panel against published criteria.', 'Price: the lowest bid gets the full 30.', 'Japan\'s public bodies use this method for complex IT work.']);
        paint(a, TD_ALL, 'smc4-td-rule smc4-td-side');
        a.flash('smc4-td-rule');
      }, wait: 4000 },
      { line: td.at('h2'), say: f('Three firms bid. Kawabe Data is cheapest at ¥{0} million, so it gets the full <b>30 price points</b>.', TD_LOW), run: function (a) {
        tdBars(a, TD_B[0][1]);
        sideSet(a, 'smc4-td-side', 'Price scores', TD_B.map(function (r) { return f('{0}: 30 × {1} ÷ {2} = {3}', r[0], TD_LOW, r[2], tdPrice(r[2]).toFixed(1)); }));
        paint(a, TD_ALL, TD_R.concat(TD_P).join(' ') + ' smc4-td-rule smc4-td-side');
        TD_P.forEach(function (id, k) { a.css(id, 'left', TD_X0 + 'px'); });
      }, wait: 4000 },
      { line: td.at('r1'), say: f('Add the technical scores. Sora Cloud leads with <b>{0}</b>; Hoshino is second with {1}.', TD_TOT[2].toFixed(1), TD_TOT[0].toFixed(1)), run: function (a) {
        tdBars(a, TD_B[0][1]);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', 'Totals', TD_B.map(function (r, k) { return f('{0}: {1} + {2} = <b>{3}</b>', r[0], r[1], tdPrice(r[2]).toFixed(1), TD_TOT[k].toFixed(1)); }));
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-win smc4-td-side');
        a.flash('smc4-td-t2 smc4-td-p2');
      }, wait: 4200 },
      { line: td.at('h3', 'v1'), say: 'The sales team wants to cut the price. First, read the criteria: the city gives points for <b>open data rights</b>, operations and local support.', run: function (a) {
        tdBars(a, TD_B[0][1]);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', 'Where points hide', ['Lessons from the last project: lock-in, slow repairs.', 'Ask in the Q&A period what "operations" means.', 'Talk to the department, not only procurement.']);
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-side');
      }, wait: 4200 },
      { line: td.at('v2'), say: f('Hoshino rewrites the proposal: an open API and export clause, an operations plan with response times, and staff in the city. <b>+{0} points</b>.', TD_NEW - TD_B[0][1]), run: function (a) {
        tdBars(a, TD_B[0][1]);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', 'Each change costs little', ['The API already exists: write it into the contract.', 'The ops plan reuses another city\'s runbook.', 'One engineer moves to the city.']);
        paint(a, TD_ALL, TD_ROWS + ' ' + TD_G.join(' ') + ' smc4-td-rule smc4-td-side');
      }, wait: 4200 },
      { line: td.at('v2'), say: f('Same price, technical {0} → {1}. Hoshino\'s total is now <b>{2}</b>, ahead of Sora.', TD_B[0][1], TD_NEW, TD_NEWTOT.toFixed(1)), run: function (a) {
        tdBars(a, TD_NEW);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', 'New totals', [f('Hoshino: {0} + {1} = <b>{2}</b>', TD_NEW, tdPrice(TD_B[0][2]).toFixed(1), TD_NEWTOT.toFixed(1)), f('Sora Cloud: {0}', TD_TOT[2].toFixed(1)), f('Kawabe Data: {0}', TD_TOT[1].toFixed(1))]);
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-win smc4-td-side');
        a.flash('smc4-td-t0 smc4-td-win');
      }, wait: 4200 },
      { line: td.at('v3'), say: f('Cutting price alone would mean bidding <b>¥{0} million</b> or less, ¥{1} million below cost. That wins the tender and loses the project.', TD_MAXBID, TD_B[0][2] - TD_MAXBID), run: function (a) {
        tdBars(a, TD_B[0][1]);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', 'The price trap', [f('Needed price score: {0} − {1} = {2}', TD_TOT[2].toFixed(1), TD_B[0][1], TD_NEED.toFixed(1)), f('Bid ≤ 30 × {0} ÷ {1} = {2}', TD_LOW, TD_NEED.toFixed(1), TD_MAXBID), 'Under-priced projects cut testing and staff first.']);
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-cut smc4-td-side');
        a.flash('smc4-td-cut');
      }, wait: 4400 },
      { line: td.at('h4', 't1'), say: 'Takeaway: score what the city <b>values</b>, write promises you can keep into the contract, and never bid below what delivery costs.', run: function (a) {
        tdBars(a, TD_NEW);
        TD_P.forEach(function (id, k) { if (k) a.css(id, 'left', (TD_X0 + Math.round(TD_B[k][1] * TD_PX)) + 'px'); });
        sideSet(a, 'smc4-td-side', 'Bid checklist', ['Map every criterion to a section.', 'Price from a real cost estimate.', 'Data rights and exit plan stated plainly.']);
        paint(a, TD_ALL, TD_ROWS + ' smc4-td-rule smc4-td-win smc4-td-side smc4-td-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 14. On-demand bus in a shrinking town ======================= */
  /* Kitase Town (fictional): fixed-route bus vs on-demand pilot, one year each. ¥ million, rides */
  var DB = { pop: 18000, fCost: 48, fRides: 30000, dCost: 42, dRides: 35000, phone: 60, vans: 5, runs: 36, empty: 40 };
  var DB_FPER = DB.fCost * 1e6 / DB.fRides, DB_DPER = DB.dCost * 1e6 / DB.dRides;
  /* rides a day by zone, fixed route vs on-demand */
  var DB_Z = [['Station', 40, 38], ['Hospital', 22, 30], ['North hills', 6, 18], ['River side', 9, 14], ['Old town', 18, 20], ['Farms', 3, 9]];
  var DB_FD = sum(DB_Z.map(function (r) { return r[1]; })), DB_DD = sum(DB_Z.map(function (r) { return r[2]; }));
  if (DB_FPER !== 1600 || DB_DPER !== 1200 || DB_FD !== 98 || DB_DD !== 129) throw new Error('sc-demand-bus: data');
  var db = notes('sc-demand-bus', [
    ['h1', f('# Kitase Town (fictional) · population {0}', num(DB.pop))],
    ['p1', f('Fixed-route bus: {0} runs a day, {1}% run nearly empty', DB.runs, DB.empty)],
    ['p2', 'Drivers are scarce; older residents cannot drive'],
    ['b1', ''],
    ['h2', '# On-demand pilot'],
    ['d1', f('{0} vans, book by app or phone, shared rides', DB.vans)],
    ['d2', f('{0}% of bookings come by phone', DB.phone)],
    ['b2', ''],
    ['h3', '# One year each'],
    ['r1', f('Fixed: ¥{0}M · {1} rides · ¥{2} a ride', DB.fCost, num(DB.fRides), num(DB_FPER))],
    ['r2', f('On-demand: ¥{0}M · {1} rides · ¥{2} a ride', DB.dCost, num(DB.dRides), num(DB_DPER))],
    ['b3', ''],
    ['h4', '# Agree it locally'],
    ['l1', 'Local transport council: taxis, bus firm, residents'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Design for the riders you have, including by phone']
  ]);
  var DB_ZB = ids('smc4-db-z', 6);
  var DB_ALL = DB_ZB.concat(['smc4-db-bus', 'smc4-db-van', 'smc4-db-ph', 'smc4-db-k0', 'smc4-db-k1', 'smc4-db-k2', 'smc4-db-cn', 'smc4-db-tot', 'smc4-db-side', 'smc4-db-moral']);
  var dbZones = function (a, mode) {   /* 0 fixed counts, 1 on-demand counts */
    DB_Z.forEach(function (r, k) {
      var v = mode ? r[2] : r[1];
      a.text('smc4-db-z' + k, bt(r[0], f('{0} rides a day', v)));
      tone(a, 'smc4-db-z' + k, v < 10 ? 'red' : v < 20 ? 'amber' : 'green');
    });
    a.text('smc4-db-tot', mode ? f('On-demand: {0} rides a day across the town', DB_DD) : f('Fixed route: {0} rides a day, mostly near the station', DB_FD));
  };
  var DB_MAP = DB_ZB.join(' ') + ' smc4-db-tot';
  var DB_KP = 'smc4-db-k0 smc4-db-k1 smc4-db-k2';
  S.push({
    level: 'pro', id: 'sc-demand-bus', title: 'Client Project: On-Demand Bus in a Shrinking Town', pillar: 'Client case', file: 'demand-bus.md',
    tag: 'Empty fixed-route buses in a small town can become <b>shared vans on request</b>, booked by app or by phone.',
    code: db.code,
    html:
      DB_Z.map(function (r, k) { return box('smc4-db-z' + k, 20 + (k % 3) * 158, 20 + Math.floor(k / 3) * 84, 150, 72, '', 'gray'); }).join('') +
      tag('smc4-db-tot', 20, 196, 470, '', 'gray') +
      box('smc4-db-bus', 20, 238, 225, 58, bt('Fixed-route bus', f('{0} runs a day on 3 set routes', DB.runs)), 'gray') +
      box('smc4-db-van', 265, 238, 225, 58, bt('On-demand vans', f('{0} vans, routes built per booking', DB.vans)), 'blue') +
      tag('smc4-db-ph', 20, 306, 470, f('{0}% of bookings by phone: an operator enters them for older riders', DB.phone), 'purple') +
      I('smc4-db-k0', 20, 238, '<small>Fixed · cost a ride</small><b>' + f('¥{0}', num(DB_FPER)) + '</b><i>' + f('¥{0}M ÷ {1}', DB.fCost, num(DB.fRides)) + '</i>', { w: 150, cls: 'smc-kpi gray hidden' }) +
      I('smc4-db-k1', 180, 238, '<small>On-demand · cost a ride</small><b>' + f('¥{0}', num(DB_DPER)) + '</b><i>' + f('¥{0}M ÷ {1}', DB.dCost, num(DB.dRides)) + '</i>', { w: 150, cls: 'smc-kpi green hidden' }) +
      I('smc4-db-k2', 340, 238, '<small>Rides a day</small><b>' + f('{0} → {1}', DB_FD, DB_DD) + '</b><i>more trips to the hills and farms</i>', { w: 150, cls: 'smc-kpi blue hidden' }) +
      I('smc4-db-cn', 20, 340, 'Taxi firms fear lost fares. The local transport council agrees zones, hours and fares together.', { w: 470, h: 50, cls: 'smc-alert hidden' }) +
      side('smc4-db-side') +
      moral('smc4-db-moral', 'Design for the riders you have, including by phone'),
    steps: [
      { line: db.at('h1', 'p1'), say: f('Kitase Town (fictional) has {0} people and a fixed-route bus. <b>{1}%</b> of its runs carry almost nobody.', num(DB.pop), DB.empty), run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', 'The client', ['The town\'s planning office.', 'Budget: the bus subsidy, rising each year.', 'Ask: "Keep transport, spend less."']);
        paint(a, DB_ALL, 'smc4-db-bus smc4-db-side');
      }, wait: 3800 },
      { line: db.at('p2'), say: 'Two pressures: <b>drivers are scarce</b> (tighter overtime limits since April 2024 made it harder) and older residents who stop driving need trips.', run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', 'Why now', ['Fewer bus and taxi drivers.', 'More residents over 75 giving up their licence.', 'Hospital and shop trips matter most.']);
        paint(a, DB_ALL, 'smc4-db-bus smc4-db-side');
      }, wait: 4000 },
      { line: db.at('p1'), say: f('Ride data by zone shows the problem: busy near the station, <b>almost no rides</b> in the hills and farms the routes barely reach. {0} rides a day in total.', DB_FD), run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', 'Read the data', ['IC card taps and driver counts by stop.', 'Low rides can mean low need, or no service.', 'Ask residents in the red zones.']);
        paint(a, DB_ALL, DB_MAP + ' smc4-db-side');
        a.flash('smc4-db-z2 smc4-db-z5');
      }, wait: 4200 },
      { line: db.at('h2', 'd1'), say: f('The pilot replaces some routes with <b>{0} shared vans</b>. Riders book a trip; software groups nearby requests into one route.', DB.vans), run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', 'How on-demand works', ['Pick-up at set points near homes.', 'Booking up to 30 minutes ahead.', 'Shared rides keep cost per trip down.']);
        paint(a, DB_ALL, DB_MAP + ' smc4-db-bus smc4-db-van smc4-db-side');
        a.flash('smc4-db-van');
      }, wait: 4000 },
      { line: db.at('d2'), say: f('Most riders are older and many have no smartphone: <b>{0}%</b> of bookings come by phone. An operator enters them into the same system.', DB.phone), run: function (a) {
        dbZones(a, 0);
        sideSet(a, 'smc4-db-side', 'Digital divide', ['An app-only service would fail its main users.', 'Phone line during the day, staffed by a local.', 'Train volunteers at community centres.']);
        paint(a, DB_ALL, DB_MAP + ' smc4-db-bus smc4-db-van smc4-db-ph smc4-db-side');
      }, wait: 4200 },
      { line: db.at('h3', 'r1', 'r2'), say: f('After a year: cost per ride fell from <b>¥{0}</b> to <b>¥{1}</b>, and rides went up because vans reach the hills.', num(DB_FPER), num(DB_DPER)), run: function (a) {
        dbZones(a, 1);
        sideSet(a, 'smc4-db-side', 'Cost per ride', ['Total cost ÷ rides, same year length.', 'Lower cost and more rides at once.', 'Fares cover only a small part; the town pays the rest.']);
        paint(a, DB_ALL, DB_MAP + ' ' + DB_KP + ' smc4-db-side');
        a.flash('smc4-db-k1');
      }, wait: 4200 },
      { line: db.at('r2'), say: f('Rides a day rose from {0} to <b>{1}</b>. The red zones turned amber: the need was there, the service was not.', DB_FD, DB_DD), run: function (a) {
        dbZones(a, 1);
        sideSet(a, 'smc4-db-side', 'Outcomes, not only cost', ['Hospital trips up the most.', 'Waiting time: track it as a KPI.', 'Ask riders: did you go out more?']);
        paint(a, DB_ALL, DB_MAP + ' ' + DB_KP + ' smc4-db-side');
        a.flash('smc4-db-z1 smc4-db-z2 smc4-db-z5');
      }, wait: 4200 },
      { line: db.at('h4', 'l1'), say: 'Taxi firms worry about losing fares. In Japan, a <b>local transport council</b> brings operators, residents and the town together to agree zones, hours and fares.', run: function (a) {
        dbZones(a, 1);
        sideSet(a, 'smc4-db-side', 'Stakeholders', ['Taxi and bus operators: often the van operator too.', 'Residents and the hospital.', 'The regional transport bureau.']);
        paint(a, DB_ALL, DB_MAP + ' ' + DB_KP + ' smc4-db-cn smc4-db-side');
      }, wait: 4400 },
      { line: db.at('h5', 't1'), say: 'Takeaway: start from ride data and residents, design for <b>phone bookings</b> too, and agree the service with local operators.', run: function (a) {
        dbZones(a, 1);
        sideSet(a, 'smc4-db-side', 'What to hand the client', ['Cost per ride and rides per zone.', 'Waiting time and rider survey.', 'A decision: extend, change or stop.']);
        paint(a, DB_ALL, DB_MAP + ' ' + DB_KP + ' smc4-db-side smc4-db-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 15. Incident: river data goes silent ======================= */
  /* typhoon night; minutes after 21:00 */
  var IC = { last: 40, seen: 85, fall: 95, power: 130, target: 10 };
  var IC_DET = IC.seen - IC.last, IC_GAP = IC.power - IC.last;
  var icT = function (m) { var h = 21 + Math.floor(m / 60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; };
  if (IC_DET !== 45 || IC_GAP !== 90 || icT(IC.last) !== '21:40' || icT(IC.power) !== '23:10') throw new Error('sc-incident: data');
  var ic = notes('sc-incident', [
    ['h1', '# Incident: river sensors silent'],
    ['e1', f('{0} last reading from 3 upstream sensors', icT(IC.last))],
    ['e2', 'Dashboard still shows the old level: looks calm'],
    ['e3', f('{0} duty officer notices ({1} min later)', icT(IC.seen), IC_DET)],
    ['e4', f('{0} switch to official river data + patrol', icT(IC.fall))],
    ['e5', f('{0} portable battery fitted, data back', icT(IC.power))],
    ['b1', ''],
    ['h2', '# Cause'],
    ['c1', 'Power cut at the gateway; no battery backup'],
    ['b2', ''],
    ['h3', '# Blameless review: actions'],
    ['a1', f('Alert when no data for {0} minutes', IC.target)],
    ['a2', 'Show data age on every reading'],
    ['a3', 'Battery backup at critical gateways'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Silence is a signal: alert on missing data']
  ]);
  var IC_EV = [['e0', IC.last, 'Last data', 'red'], ['e1', IC.seen, 'Noticed', 'amber'], ['e2', IC.fall, 'Fallback', 'blue'], ['e3', IC.power, 'Data back', 'green']];
  var IC_X0 = 40, IC_PX = 3;
  var icX = function (m) { return IC_X0 + (m - 20) * IC_PX; };
  var IC_E = IC_EV.map(function (r) { return 'smc4-ic-' + r[0]; });
  var IC_ALL = IC_E.concat(['smc4-ic-axis', 'smc4-ic-t0', 'smc4-ic-t1', 'smc4-ic-chart', 'smc4-ic-flat', 'smc4-ic-real', 'smc4-ic-gap', 'smc4-ic-det', 'smc4-ic-gw',
    'smc4-ic-a0', 'smc4-ic-a1', 'smc4-ic-a2', 'smc4-ic-side', 'smc4-ic-moral']);
  var IC_W = ['smc4-ic-wf', 'smc4-ic-wr'];
  var IC_TL = 'smc4-ic-axis smc4-ic-t0 smc4-ic-t1';
  S.push({
    level: 'pro', id: 'sc-incident', title: 'Incident Review: When River Data Goes Silent', pillar: 'Operations', file: 'incident.md',
    tag: 'On a typhoon night the river sensors stop, and the dashboard <b>looks calm</b>. Missing data must raise an alarm.',
    code: ic.code,
    html: svg(wire('smc4-ic-wf', 'M 40 150 L 160 140 L 490 140', { cls: 'smc-blue', marker: 'none' }) +
      wire('smc4-ic-wr', 'M 160 140 L 260 110 L 360 72 L 450 56', { cls: 'smc-red dashed', marker: 'none' })) +
      I('smc4-ic-chart', 20, 20, 'River level at the town bridge', { w: 470, cls: 'smc-cap hidden' }) +
      tag('smc4-ic-flat', 300, 150, 190, 'Dashboard: steady (old value)', 'blue') +
      tag('smc4-ic-real', 300, 90, 190, 'Real river: rising fast', 'red') +
      I('smc4-ic-axis', IC_X0 - 20, 240, '', { w: 470, h: 2, cls: 'smc-axis hidden' }) +
      I('smc4-ic-t0', IC_X0 - 30, 248, '21:20', { w: 60, cls: 'smc-cap smc-c hidden' }) +
      I('smc4-ic-t1', icX(140) - 30, 248, '23:20', { w: 60, cls: 'smc-cap smc-c hidden' }) +
      IC_EV.map(function (r, k) { return I('smc4-ic-' + r[0], icX(r[1]) - 40, k % 2 ? 268 : 196, bt(icT(r[1]), r[2]), { w: 80, cls: 'smc4-ev ' + r[3] + ' hidden' }); }).join('') +
      I('smc4-ic-gap', icX(IC.last), 236, '', { w: IC_GAP * IC_PX, h: 10, cls: 'smc4-gap hidden' }) +
      tag('smc4-ic-det', 20, 318, 470, f('Time to notice: {0} min · target: under {1} min', IC_DET, IC.target), 'amber') +
      I('smc4-ic-gw', 20, 318, 'Cause: the power cut reached the gateway that relays the 3 upstream sensors. It had no battery.', { w: 470, h: 50, cls: 'smc-alert hidden' }) +
      tag('smc4-ic-a0', 20, 20, 470, f('1 · Alert when a sensor is silent for {0} minutes', IC.target), 'green') +
      tag('smc4-ic-a1', 20, 56, 470, '2 · Show the age of every reading; grey it out when old', 'green') +
      tag('smc4-ic-a2', 20, 92, 470, '3 · Battery backup for 6 hours at critical gateways', 'green') +
      side('smc4-ic-side') +
      moral('smc4-ic-moral', 'Silence is a signal: alert on missing data'),
    steps: [
      { line: ic.at('h1', 'e1'), say: f('Typhoon night. At <b>{0}</b> the three upstream river sensors send their last reading. Nobody knows yet.', icT(IC.last)), run: function (a) {
        sideSet(a, 'smc4-ic-side', 'The setting', ['Heavy rain, strong wind, power cuts in places.', 'The river team watches the dashboard.', 'Upstream sensors give about an hour of warning.']);
        paint(a, IC_ALL, IC_TL + ' smc4-ic-e0 smc4-ic-side'); wires(a, IC_W, '');
        a.flash('smc4-ic-e0');
      }, wait: 3800 },
      { line: ic.at('e2'), say: 'The dashboard keeps showing the <b>last value</b>. The line looks flat and calm, while the real river is rising.', run: function (a) {
        sideSet(a, 'smc4-ic-side', 'Stale data looks normal', ['No error is shown; the value just stops changing.', 'A flat line in a storm should worry you.', 'The chart hides the age of the data.']);
        paint(a, IC_ALL, 'smc4-ic-chart smc4-ic-flat smc4-ic-real smc4-ic-side'); wires(a, IC_W, IC_W.join(' '));
      }, wait: 4200 },
      { line: ic.at('e3'), say: f('At {0} the duty officer sees the time stamp: <b>{1} minutes</b> without data. On a fast river that is most of the warning time.', icT(IC.seen), IC_DET), run: function (a) {
        sideSet(a, 'smc4-ic-side', 'Detection', [f('{0} minutes to notice.', IC_DET), 'Found by a person, by chance.', 'No alert existed for missing data.']);
        paint(a, IC_ALL, IC_TL + ' smc4-ic-e0 smc4-ic-e1 smc4-ic-det smc4-ic-side'); wires(a, IC_W, '');
        a.flash('smc4-ic-det');
      }, wait: 4200 },
      { line: ic.at('e4'), say: f('At {0} the team switches to <b>official river data</b> and sends a patrol to the bridge. The runbook had this fallback; it just started late.', icT(IC.fall)), run: function (a) {
        sideSet(a, 'smc4-ic-side', 'Fallback', ['National river information still works.', 'A patrol reads the gauge by eye.', 'The decision to warn stays with officials.']);
        paint(a, IC_ALL, IC_TL + ' smc4-ic-e0 smc4-ic-e1 smc4-ic-e2 smc4-ic-side'); wires(a, IC_W, '');
      }, wait: 4200 },
      { line: ic.at('e5'), say: f('At {0} a crew fits a portable battery and data returns: a <b>{1}-minute gap</b> on the worst night of the year.', icT(IC.power), IC_GAP), run: function (a) {
        sideSet(a, 'smc4-ic-side', 'Recovery', ['Data back; the gap is marked in the record.', 'No one was hurt this time.', 'Now find out why, without blame.']);
        paint(a, IC_ALL, IC_TL + ' ' + IC_E.join(' ') + ' smc4-ic-gap smc4-ic-side'); wires(a, IC_W, '');
      }, wait: 4200 },
      { line: ic.at('h2', 'c1'), say: 'Cause: the power cut reached the <b>gateway</b> that relays all three sensors. The sensors had batteries; the gateway did not.', run: function (a) {
        sideSet(a, 'smc4-ic-side', 'Single point of failure', ['Three sensors, one gateway.', 'Designed for normal days, not storms.', 'The asset register did not mark it as critical.']);
        paint(a, IC_ALL, IC_TL + ' ' + IC_E.join(' ') + ' smc4-ic-gap smc4-ic-gw smc4-ic-side'); wires(a, IC_W, '');
        a.flash('smc4-ic-gw');
      }, wait: 4200 },
      { line: ic.at('h3', 'a1'), say: f('A <b>blameless review</b> asks what let it happen, not who. First action: alert when any critical sensor is silent for {0} minutes.', IC.target), run: function (a) {
        sideSet(a, 'smc4-ic-side', 'Blameless review', ['Timeline of facts first.', 'Causes in the system, not in people.', 'Actions with owners and dates.']);
        paint(a, IC_ALL, IC_TL + ' ' + IC_E.join(' ') + ' smc4-ic-a0 smc4-ic-side'); wires(a, IC_W, '');
      }, wait: 4200 },
      { line: ic.at('a2', 'a3'), say: 'Also: show the <b>age</b> of every reading and grey out old ones, and add battery backup at critical gateways.', run: function (a) {
        sideSet(a, 'smc4-ic-side', 'Fix the design', ['Users must see when data is old.', 'Backup power where a failure hurts most.', 'Test it: pull the plug in a drill.']);
        paint(a, IC_ALL, IC_TL + ' ' + IC_E.join(' ') + ' smc4-ic-a0 smc4-ic-a1 smc4-ic-a2 smc4-ic-side'); wires(a, IC_W, '');
      }, wait: 4200 },
      { line: ic.at('h4', 't1'), say: 'Takeaway: in city systems <b>silence is a signal</b>. Alert on missing data, show its age, and remove single points of failure.', run: function (a) {
        sideSet(a, 'smc4-ic-side', 'For every critical feed', ['Expected interval and a silence alert.', 'Data age on screen.', 'A fallback in the runbook, practised.']);
        paint(a, IC_ALL, 'smc4-ic-a0 smc4-ic-a1 smc4-ic-a2 smc4-ic-side smc4-ic-moral'); wires(a, IC_W, '');
      }, wait: 4000 }
    ]
  });

  /* ======================= 16. The Japan market ======================= */
  /* example sales funnel for a small smart-city product in one prefecture (fictional) */
  var JM_F = [['Towns in the target prefecture', 30], ['Came to a seminar', 12], ['Ran a paid pilot', 5], ['Signed a 3-year contract', 2]];
  var JM_RATE = Math.round(100 * JM_F[3][1] / JM_F[0][1]);
  if (JM_RATE !== 7 || JM_F[2][1] !== 5) throw new Error('sc-japan-market: data');
  var jm = notes('sc-japan-market', [
    ['h1', '# Why Japan needs smart cities'],
    ['n1', 'Ageing and shrinking towns; fewer workers'],
    ['n2', 'Earthquakes, typhoons and floods'],
    ['b1', ''],
    ['h2', '# Policy (as of 2026)'],
    ['p1', 'Society 5.0: technology for social problems'],
    ['p2', 'National grants for regional digital projects'],
    ['p3', 'Super City special zones: several rules eased at once'],
    ['b2', ''],
    ['h3', '# Buyers and players'],
    ['m1', 'About 1,700 municipalities, most of them small'],
    ['m2', 'SIers, telecoms, railways, utilities, startups'],
    ['b3', ''],
    ['h4', '# Selling to towns (example funnel)'],
    ['f1', f('{0} towns → {1} contracts ({2}%)', JM_F[0][1], JM_F[3][1], JM_RATE)],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Solve one local problem, then share it across towns']
  ]);
  var JM_N = ids('smc4-jm-n', 4), JM_P = ids('smc4-jm-p', 3), JM_M = ids('smc4-jm-m', 5), JM_FB = ids('smc4-jm-f', 4);
  var JM_ALL = JM_N.concat(JM_P, JM_M, JM_FB, ['smc4-jm-share', 'smc4-jm-side', 'smc4-jm-moral']);
  var JM_NT = [['Ageing', 'nearly 3 in 10 people are 65+'], ['Shrinking towns', 'buses, shops, clinics close'], ['Disasters', 'quakes, typhoons, floods'], ['Fewer workers', 'drivers, carers, inspectors']];
  var JM_PT = [['Society 5.0', 'national vision'], ['Regional grants', 'names and rules change'], ['Super City zones', 'rules eased together']];
  var JM_MT = [['SIers', 'prime contractors'], ['Telecoms', 'networks, data'], ['Railways', 'build towns near stations'], ['Utilities', 'power, gas, water'], ['Startups', 'apps, AI, mobility']];
  S.push({
    level: 'pro', id: 'sc-japan-market', title: 'The Japan Smart City Market', pillar: 'Japan', file: 'japan-market.md',
    tag: 'Japan\'s smart cities are driven by <b>ageing, shrinking towns and disasters</b>, funded by national programmes, bought by many small towns.',
    code: jm.code,
    html:
      JM_NT.map(function (r, k) { return box('smc4-jm-n' + k, 20 + k * 119, 20, 112, 70, bt(r[0], r[1]), 'red'); }).join('') +
      JM_PT.map(function (r, k) { return box('smc4-jm-p' + k, 20 + k * 158, 104, 150, 62, bt(r[0], r[1]), 'purple'); }).join('') +
      JM_MT.map(function (r, k) { return box('smc4-jm-m' + k, 20 + k * 95, 180, 88, 66, bt(r[0], r[1]), 'blue'); }).join('') +
      JM_F.map(function (r, k) {
        var w = Math.round(470 * r[1] / JM_F[0][1]);
        return I('smc4-jm-f' + k, 20, 258 + k * 34, '<span>' + f('{0} · {1}', r[1], r[0]) + '</span>', { w: 470, h: 28, cls: 'smc4-fbar ' + ['gray', 'blue', 'amber', 'green'][k] + ' hidden', style: '--w:' + w + 'px' });
      }).join('') +
      tag('smc4-jm-share', 20, 258, 470, 'Shared service: one platform, run for several neighbouring towns, each paying a share', 'green') +
      side('smc4-jm-side') +
      moral('smc4-jm-moral', 'Solve one local problem, then share it across towns'),
    steps: [
      { line: jm.at('h1', 'n1'), say: 'Japan\'s push for smart cities starts from hard problems: an <b>ageing</b> population, shrinking towns and fewer workers.', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'Social problems first', ['Rural buses and shops close.', 'Fewer staff for care, roads and inspections.', 'Technology is asked to fill the gap.']);
        paint(a, JM_ALL, 'smc4-jm-n0 smc4-jm-n1 smc4-jm-n3 smc4-jm-side');
      }, wait: 3800 },
      { line: jm.at('n2'), say: 'And <b>disasters</b>: earthquakes, typhoons and heavy rain. Warning, evacuation and recovery are core smart city uses here.', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'Disaster resilience', ['River and slope sensors.', 'Evacuation information in several languages.', 'Systems that keep working when power fails.']);
        paint(a, JM_ALL, JM_N.join(' ') + ' smc4-jm-side');
        a.flash('smc4-jm-n2');
      }, wait: 3800 },
      { line: jm.at('h2', 'p1'), say: 'The national vision is <b>Society 5.0</b>: joining cyberspace and physical space to solve social problems, not to show off technology.', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'Society 5.0', ['Set out in Japan\'s science and technology plans.', 'Smart cities are one of its main stages.', 'The Cabinet Office published a smart city reference architecture.']);
        paint(a, JM_ALL, JM_N.join(' ') + ' smc4-jm-p0 smc4-jm-side');
      }, wait: 4000 },
      { line: jm.at('p2', 'p3'), say: 'Money often comes from <b>national grants</b> for regional digital projects, whose names and rules change. <b>Super City</b> zones let chosen areas ease several rules at once.', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'Read the current scheme', ['Grant names change with each government.', 'Check the latest rules, shares and deadlines.', 'Plan running costs after the grant ends.']);
        paint(a, JM_ALL, JM_N.join(' ') + ' ' + JM_P.join(' ') + ' smc4-jm-side');
      }, wait: 4400 },
      { line: jm.at('h3', 'm1'), say: 'The buyers are about <b>1,700 municipalities</b>. Most are small, with a few IT staff and yearly budgets, so deals are small and slow.', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'Selling to towns', ['Decisions follow the fiscal year (April to March).', 'Tenders, reports and meetings are in Japanese.', 'A trusted local partner matters a lot.']);
        paint(a, JM_ALL, JM_N.join(' ') + ' ' + JM_P.join(' ') + ' smc4-jm-side');
      }, wait: 4200 },
      { line: jm.at('m2'), say: 'Players: large <b>SIers</b> as prime contractors, telecoms, utilities, startups, and <b>railway companies</b>, which in Japan often develop whole towns around their stations.', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'Who partners with whom', ['SIers lead tenders and integrate.', 'Railways and developers run districts.', 'Startups supply apps and AI, often under an SIer.']);
        paint(a, JM_ALL, JM_P.join(' ') + ' ' + JM_M.join(' ') + ' smc4-jm-side');
        a.flash('smc4-jm-m2');
      }, wait: 4400 },
      { line: jm.at('h4', 'f1'), say: f('A small firm\'s example funnel: {0} towns, {1} at a seminar, {2} paid pilots, <b>{3} contracts</b>. About {4}% convert, over two years.', JM_F[0][1], JM_F[1][1], JM_F[2][1], JM_F[3][1], JM_RATE), run: function (a) {
        sideSet(a, 'smc4-jm-side', 'A slow funnel', ['Pilots take a fiscal year.', 'Contracts start the year after.', 'Reference towns sell to their neighbours.']);
        paint(a, JM_ALL, JM_M.join(' ') + ' ' + JM_FB.join(' ') + ' smc4-jm-side');
      }, wait: 4400 },
      { line: jm.at('m1', 't1'), say: 'Small towns cannot each run a platform. <b>Shared services</b> across neighbouring towns split the running cost and the staff.', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'Scale by sharing', ['One platform, one operations team.', 'Each town pays a share.', 'Common data models make sharing possible.']);
        paint(a, JM_ALL, JM_N.join(' ') + ' ' + JM_P.join(' ') + ' ' + JM_M.join(' ') + ' smc4-jm-share smc4-jm-side');
        a.flash('smc4-jm-share');
      }, wait: 4200 },
      { line: jm.at('h5', 't1'), say: 'Takeaway: in Japan, start from one real local problem, prove it in a town, then <b>share it</b> across towns. Your mini project does exactly that.', run: function (a) {
        sideSet(a, 'smc4-jm-side', 'Mini project', ['Pick a town problem.', 'Write a one-page plan with KPIs, cost and privacy.', 'See the Project tab.']);
        paint(a, JM_ALL, JM_N.join(' ') + ' ' + JM_P.join(' ') + ' ' + JM_M.join(' ') + ' smc4-jm-share smc4-jm-side smc4-jm-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sc-tender': {
      facts: [['Comprehensive evaluation', 'A tender method that scores technical quality and price together'], ['Price score', 'Often the lowest bid gets full points; others get points in proportion'],
        ['Q&A period', 'The time when bidders can ask the buyer questions about the tender'], ['Exit plan', 'How data and service move to a new supplier when the contract ends']],
      pitfalls: ['Cutting price before reading the criteria.', 'Promising service levels the team cannot staff.', 'Leaving data rights vague to keep the client locked in.'],
      uses: ['Bid teams mapping each criterion to a proposal section and an owner.', 'Cities writing open API and exit clauses into tenders.'],
      interview: [{ q: 'Your bid is second on total score. What do you look at first?', a: 'The criteria and their points: where we lost technical points and whether we can gain them at low cost, such as contract terms, an operations plan or local support. Only then the price, and never below our real delivery cost.' }]
    },
    'sc-demand-bus': {
      facts: [['On-demand transport', 'Shared vehicles that run when booked, on routes built per request'], ['Cost per ride', 'Total yearly cost ÷ rides in the year'],
        ['Local transport council', 'A local body where the town, operators and residents agree public transport'], ['Digital divide', 'Gaps in access to digital services, often by age']],
      pitfalls: ['App-only booking for mostly older riders.', 'Judging success by cost alone, not trips and waiting time.', 'Ignoring taxi and bus operators until they object.'],
      uses: ['Rural towns replacing low-use bus routes with shared vans.', 'Hospital and shopping trips for residents who no longer drive.'],
      interview: [{ q: 'A town wants to replace its bus with on-demand vans. What do you check?', a: 'Ride data by zone and time, who the riders are and how they can book, cost per ride before and after, waiting times, driver supply, and how local operators are involved through the transport council.' }]
    },
    'sc-incident': {
      facts: [['Stale data', 'An old value still shown as if current'], ['Silence alert', 'An alert when a feed sends nothing for longer than expected'],
        ['Single point of failure', 'One part whose failure stops the whole service'], ['Blameless review', 'A post-incident review that looks for system causes, not someone to blame']],
      pitfalls: ['Dashboards with no data age.', 'Only alerting on high values, never on missing ones.', 'Backup plans that were never practised.'],
      uses: ['River, rain and slope monitoring during storms.', 'Any city feed that supports a safety decision.'],
      interview: [{ q: 'How do you design monitoring for a critical sensor feed?', a: 'Know the expected interval and alert when data stops, show data age on screen, mark critical gateways and give them backup power, keep a manual fallback in the runbook, and practise it in drills.' }]
    },
    'sc-japan-market': {
      facts: [['Society 5.0', 'Japan\'s vision of a society where cyber and physical systems are joined to solve social problems'], ['Super City', 'A scheme under National Strategic Special Zones to ease several rules at once in chosen areas'],
        ['Shared service', 'One system run for several towns, sharing cost and staff'], ['Fiscal year', 'April to March for Japanese public bodies']],
      pitfalls: ['Copying a big-city plan into a small town.', 'Depending on one grant with no running budget.', 'Sales material only in English.'],
      uses: ['Shared platforms for neighbouring towns in one prefecture.', 'Disaster information and on-demand transport in rural areas.'],
      interview: [{ q: 'How would you enter the Japanese smart city market as a small firm?', a: 'Pick one local problem with a clear owner and KPI, partner with a trusted local firm or SIer, run a paid pilot in one town within a fiscal year, publish the results, and offer it as a shared service to neighbouring towns.' }]
    }
  });
})();
