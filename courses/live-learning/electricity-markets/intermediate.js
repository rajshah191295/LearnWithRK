/* Electricity Markets & Retail track: Intermediate lessons (level 'mid'):
 * core processes, systems, data and KPIs: forecasting, plans and imbalance; the meter-to-cash system map
 * (the track's sample architecture diagram); and a retail KPI dashboard.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes lines are found by key (N.at('k')).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with telectricit- (kit in core.css, this level in intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telectricit-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more) { return I(id, x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('electricity-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var S = [];

  /* ======================= 1. Forecast, plan and imbalance ======================= */
  (function () {
    var p = P + 'm1-', ids = mk(p);
    var HOURS = ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30'];
    var F = [4.8, 5.2, 5.6, 5.7, 5.5, 5.0];        /* plan (MWh per slot) */
    var A = [4.9, 5.5, 5.9, 5.6, 5.4, 5.1];        /* metered actual (MWh) */
    var SP = [17, 19, 24, 22, 17, 14];             /* JEPX spot price, ¥/kWh */
    var IP = [20, 26, 35, 21, 15, 13];             /* imbalance price, ¥/kWh */
    var D = A.map(function (v, i) { return r1(v - F[i]); });   /* + = short (used more than planned) */
    var SHORT = r1(sum(D.filter(function (d) { return d > 0; })));
    var LONG = r1(-sum(D.filter(function (d) { return d < 0; })));
    var PAY = Math.round(sum(D.map(function (d, i) { return d > 0 ? d * 1000 * IP[i] : 0; })));
    var GET = Math.round(sum(D.map(function (d, i) { return d < 0 ? -d * 1000 * IP[i] : 0; })));
    var NET = PAY - GET;
    var ATSPOT = Math.round(sum(D.map(function (d, i) { return d * 1000 * SP[i]; })));
    var EXTRA = NET - ATSPOT;
    var ABS = r1(sum(D.map(Math.abs))), TOT = r1(sum(A));
    var ERR = r1(100 * ABS / TOT);
    if (D.join() !== '0.1,0.3,0.3,-0.1,-0.1,0.1' || SHORT !== 0.8 || LONG !== 0.2 || PAY !== 21600 || GET !== 3600 ||
      NET !== 18000 || ATSPOT !== 12100 || EXTRA !== 5900 || ABS !== 1 || TOT !== 32.4 || ERR !== 3.1) throw new Error('em-forecast: data');

    var BASE = 352, K = 30, GX = function (g) { return 44 + 72 * g; };
    var PB = HOURS.map(function (h, g) { return p + 'p' + g; }), AB = HOURS.map(function (h, g) { return p + 'a' + g; });
    var DC = HOURS.map(function (h, g) { return p + 'd' + g; }), PR = HOURS.map(function (h, g) { return p + 'i' + g; });
    var W = ids('w0 w1 w2');
    var ALL = ids('inp fc bid gc axl lgp lga sh lo net moral').concat(PB, AB, DC, PR);
    var html = svg(
      wire(W[0], 'M 178 50 L 200 50', { cls: P + 'wm' }) +
      wire(W[1], 'M 372 50 L 394 50', { cls: P + 'wm' }) +
      wire(W[2], 'M 566 50 L 588 50', { cls: P + 'wm' }) +
      tf('<path id="{0}axis" class="{1}axis" d="M 36 352 L 480 352"></path>', p, P));
    html += box(p + 'inp', 14, 14, 164, hd('Inputs') + '<small>Weather, calendar, past 30-min meter data</small>', 'gray');
    html += box(p + 'fc', 202, 14, 170, hd('Forecast') + '<small>MWh for each of the 48 slots</small>', 'blue');
    html += box(p + 'bid', 396, 14, 170, hd('Buy day-ahead') + '<small>JEPX spot, bids close 10:00 the day before</small>', 'purple');
    html += box(p + 'gc', 590, 14, 196, hd('Plan to OCCTO') + '<small>Final at gate closure, 1 h before each slot</small>', 'amber');
    HOURS.forEach(function (h, g) {
      var x = GX(g), hp = Math.round(K * F[g]), ha = Math.round(K * A[g]);
      html += I(PB[g], x, BASE - hp, '', { w: 26, h: hp, cls: P + 'blk gray ' + p + 'plan hidden' });
      html += I(AB[g], x + 28, BASE - ha, '', { w: 26, h: ha, cls: P + 'blk blue hidden' });
      html += I(DC[g], x - 4, BASE - Math.max(hp, ha) - 26, (D[g] > 0 ? '+' : '−') + Math.abs(D[g]).toFixed(1), { w: 62, cls: P + 'lbl ' + P + 'c ' + p + 'dv hidden' });
      html += I(PR[g], x - 4, 374, '¥' + IP[g], { w: 62, cls: P + 'lbl ' + P + 'c ' + p + 'ip hidden' });
    });
    html += I(p + 'axl', 40, 356, HOURS.map(function (h, g) {
      return tf('<span class="{0}lbl" style="position:absolute;left:{1}px;width:62px;text-align:center">{2}</span>', P, 72 * g, h);
    }).join(''), { w: 440, cls: 'hidden' });
    html += chip(p + 'lgp', 40, 110, 150, 'Gray: plan', 'gray');
    html += chip(p + 'lga', 200, 110, 150, 'Blue: actual', 'blue');
    html += box(p + 'sh', 500, 106, 286, hd('Short 0.8 MWh') + field('Pay at imbalance price', '¥' + fmt(PAY)), 'red');
    html += box(p + 'lo', 500, 196, 286, hd('Long 0.2 MWh') + field('Receive', '¥' + fmt(GET)), 'green');
    html += box(p + 'net', 500, 286, 286, field('Net paid', '¥' + fmt(NET)) + field('Bought at spot instead', '¥' + fmt(ATSPOT)) +
      field('Cost of the miss', '+¥' + fmt(EXTRA)), 'purple');
    html += moral(p + 'moral', 'Every missed kWh is settled at a price you did not choose.');

    var N = notes('em-forecast', [
      ['h1', '# Forecast, plan, imbalance'],
      ['in', 'Inputs: weather, calendar, past 30-min meter data'],
      ['fc', 'Forecast: MWh for each of the 48 slots'],
      ['b1', ''],
      ['h2', '# Buying and the plan'],
      ['da', 'Day-ahead: JEPX spot bids close 10:00 the day before'],
      ['id', 'Intraday: adjust until gate closure, 1 h before the slot'],
      ['pl', 'The balancing group\'s plan goes to OCCTO'],
      ['b2', ''],
      ['h3', '# 17:00–20:00, plan vs actual (MWh)'],
      ['pv', 'Plan   4.8 5.2 5.6 5.7 5.5 5.0'],
      ['av', 'Actual 4.9 5.5 5.9 5.6 5.4 5.1'],
      ['b3', ''],
      ['h4', '# Imbalance, settled at the imbalance price'],
      ['sh', 'Short 0.8 MWh: pay ¥21,600'],
      ['lo', 'Long 0.2 MWh: receive ¥3,600'],
      ['nt', 'Net ¥18,000 vs ¥12,100 at spot: +¥5,900'],
      ['er', 'Forecast error 1.0 ÷ 32.4 = 3.1%'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['tk', 'Every missed kWh is settled at a price you did not choose']
    ]);
    var chart = ['axl', 'lgp', 'lga'];
    var st = function (a, on, w, bars, extra) {
      var show = ids(on);
      if (bars) show = show.concat(ids(chart), PB);
      if (bars === 2) show = show.concat(AB, DC);
      if (extra) show = show.concat(PR);
      paint(a, ALL, show);
      wires(a, W, ids(w));
      if (bars) a.show(p + 'axis'); else a.hide(p + 'axis');
      AB.forEach(function (id, g) { tone(a, id, extra === 'short' && D[g] > 0 ? 'red' : extra === 'long' && D[g] < 0 ? 'green' : extra === 'all' ? (D[g] > 0 ? 'red' : 'green') : 'blue'); });
    };
    var top = 'inp fc bid gc', W3 = 'w0 w1 w2';

    S.push({
      level: 'mid', id: 'em-forecast', title: 'Forecasts, Plans and Imbalance', pillar: 'Operations', file: 'forecast-imbalance.md',
      tag: 'A retailer forecasts every slot, buys to that forecast and files a <b>plan</b>. Whatever its customers use beyond or below the plan is settled at the <b>imbalance price</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'in', 'fc'), say: 'Every day Hoshizora\'s team <b>forecasts</b> demand for each of tomorrow\'s 48 slots from the weather, the calendar and past meter data.',
          run: function (a) { st(a, 'inp fc', 'w0'); a.flash(p + 'fc'); }, wait: 4000 },
        { line: N.at('h2', 'da'), say: 'It buys most of that energy on the JEPX <b>day-ahead</b> (spot) market. Bids for all 48 slots close at 10:00 on the day before delivery.',
          run: function (a) { st(a, 'inp fc bid', 'w0 w1'); a.flash(p + 'bid'); }, wait: 4200 },
        { line: N.at('id', 'pl'), say: 'As the weather forecast changes it trades on the <b>intraday</b> market. At <b>gate closure</b>, one hour before each slot, its plan with OCCTO is final.',
          run: function (a) { st(a, top, W3); a.flash(p + 'gc'); }, wait: 4400 },
        { line: N.at('h3', 'pv'), say: 'Here is the plan for a cold evening, 17:00 to 20:00: six slots, between 4.8 and 5.7 MWh each.',
          run: function (a) { st(a, top, W3, 1); }, wait: 3600 },
        { line: N.at('av'), say: 'The next morning the grid company sends the <b>metered actuals</b>. The customers used a little more than planned in four slots and less in two.',
          run: function (a) { st(a, top, W3, 2); }, wait: 4200 },
        { line: N.at('h4', 'sh'), say: 'Where use beat the plan, Hoshizora was <b>short</b> 0.8 MWh in total. The grid company covered it, and Hoshizora pays the <b>imbalance price</b> for that slot: ¥21,600.',
          run: function (a) { st(a, top, W3, 2, 'short'); a.flash(p + 'sh'); }, wait: 4800 },
        { line: N.at('lo'), say: 'Where use fell below the plan it was <b>long</b> 0.2 MWh, and it is paid the imbalance price for that energy: ¥3,600.',
          run: function (a) { st(a, top + ' sh lo', W3, 2, 'long'); a.flash(p + 'lo'); }, wait: 4200 },
        { line: N.at('nt', 'er'), say: 'Net ¥18,000. Buying the same energy at spot would have cost ¥12,100, so the miss cost <b>¥5,900</b> in three hours, from a forecast error of only <b>3.1%</b>.',
          run: function (a) { st(a, top + ' sh lo net', W3, 2, 'all'); a.flash(p + 'net'); }, wait: 4800 },
        { line: N.at('h5', 'tk'), say: 'The imbalance price is often worst exactly when you are short. A better forecast is money, slot by slot.',
          run: function (a) { st(a, top + ' sh lo net moral', W3, 2, 'all'); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. The meter-to-cash system map ======================= */
  (function () {
    var p = P + 'm2-', ids = mk(p);
    var CUST = 20000, SLOTS = 48, DAYS = 30;
    var DAY = CUST * SLOTS, MONTH = DAY * DAYS;
    if (DAY !== 960000 || MONTH !== 28800000) throw new Error('em-systems: data');

    var W = ids('w0 w1 w2 w3 w4 w5 w6 w7 w8 w9');
    var NODES = ids('cust web cis occto grid dp bill pay etrm jepx');
    var ALL = ids('frame moral').concat(NODES);
    var html = svg(
      wire(W[0], 'M 608 76 L 564 76', { cls: P + 'wb' }) +
      wire(W[1], 'M 408 76 L 394 76', { cls: P + 'wb' }) +
      wire(W[2], 'M 240 76 L 182 76', { cls: P + 'wa' }) +
      wire(W[3], 'M 96 112 L 96 160', { cls: P + 'wa' }) +
      wire(W[4], 'M 182 196 L 238 196', { cls: P + 'wg' }) +
      wire(W[5], 'M 394 196 L 406 196', { cls: P + 'wg' }) +
      wire(W[6], 'M 564 196 L 606 196', { cls: P + 'wg' }) +
      wire(W[7], 'M 316 232 L 316 278', { cls: P + 'wp' }) +
      wire(W[8], 'M 394 312 L 606 312', { cls: P + 'wp' }) +
      wire(W[9], 'M 240 330 L 200 330 L 200 100 L 184 100', { cls: P + 'wa' }));
    html += I(p + 'frame', 220, 14, '<span class="region-l">Retailer: Hoshizora Denki</span>', { w: 362, h: 360, cls: 'region hidden' });
    html += box(p + 'cust', 610, 40, 176, hd('Customer') + '<small>Home with a smart meter</small>', 'blue');
    html += box(p + 'web', 410, 40, 154, hd('Web & app') + '<small>Sign-up, my page</small>', 'blue');
    html += box(p + 'cis', 240, 40, 154, hd('CIS / CRM') + '<small>Customers, contracts, menus</small>', 'green');
    html += box(p + 'occto', 14, 40, 168, hd('OCCTO') + '<small>Switching system, plans</small>', 'amber');
    html += box(p + 'grid', 14, 160, 168, hd('Grid company') + '<small>Meters, wires, 30-min data</small>', 'gray');
    html += box(p + 'dp', 240, 160, 154, hd('Data platform') + '<small>30-min readings</small>', 'purple');
    html += box(p + 'bill', 410, 160, 154, hd('Billing') + '<small>Rates × kWh, invoices</small>', 'green');
    html += box(p + 'pay', 610, 160, 176, hd('Payments') + '<small>Bank debit, card, konbini</small>', 'gray');
    html += box(p + 'etrm', 240, 278, 154, hd('Forecast & trading') + '<small>Bids, positions</small>', 'purple');
    html += box(p + 'jepx', 610, 278, 176, hd('JEPX') + '<small>Day-ahead and intraday</small>', 'purple');
    html += moral(p + 'moral', 'One meter reading feeds billing, forecasting and settlement.');

    var N = notes('em-systems', [
      ['h1', '# From sign-up to cash'],
      ['su', 'Sign-up: web or app → CIS (customer, contract, menu)'],
      ['sw', 'Switching: request via OCCTO\'s switching system'],
      ['id', '  key: the 22-digit supply point ID (供給地点特定番号)'],
      ['b1', ''],
      ['h2', '# Data'],
      ['md', 'Grid company → 30-min meter data for every customer'],
      ['nm', '20,000 × 48 = 960,000 readings a day (28.8M a month)'],
      ['bl', 'Billing: tariff × kWh at each meter reading date'],
      ['py', 'Payments: bank debit, card, convenience store'],
      ['b2', ''],
      ['h3', '# Supply side'],
      ['fc', 'History → forecast → bids on JEPX'],
      ['pl', 'Plans → OCCTO before gate closure'],
      ['b3', ''],
      ['h4', '# Systems of record'],
      ['sr', 'CIS: who the customer is · data platform: what they used'],
      ['tk', 'Takeaway: one meter reading feeds many systems']
    ]);
    var st = function (a, on, w, hl) {
      paint(a, ALL, ids('frame ' + on));
      wires(a, W, ids(w));
      mark(a, NODES, ids(hl || ''), P + 'hl');
    };
    var all = 'cust web cis occto grid dp bill pay etrm jepx';

    S.push({
      level: 'mid', id: 'em-systems', title: 'Meter to Cash: The Retail System Map', pillar: 'Systems', file: 'system-map.md',
      tag: 'A retailer runs on a few core systems: <b>CIS</b> for customers, a <b>data platform</b> for 30-minute readings, <b>billing</b>, and <b>forecast & trading</b>, linked to OCCTO, the grid company and JEPX.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'su'), say: 'A family signs up on Hoshizora\'s website. The <b>CIS</b> (customer information system) stores who they are, their contract and their menu.',
          run: function (a) { st(a, 'cust web cis', 'w0 w1', 'cis'); a.send(p + 'cust', p + 'web', 'sign-up'); }, wait: 4200 },
        { line: N.at('sw', 'id'), say: 'To take over the supply, Hoshizora files a <b>switching request</b> through OCCTO\'s switching system, keyed by the 22-digit supply point ID printed on old bills.',
          run: function (a) { st(a, 'cust web cis occto', 'w0 w1 w2', 'occto'); a.send(p + 'cis', p + 'occto', 'switch'); }, wait: 4600 },
        { line: N.at('sw'), say: 'The request reaches the <b>grid company</b>, which owns the meter and the wires. Nothing changes at the house: the power arrives on the same wires.',
          run: function (a) { st(a, 'cust web cis occto grid', 'w0 w1 w2 w3', 'grid'); }, wait: 4000 },
        { line: N.at('h2', 'md', 'nm'), say: 'From then on the grid company sends <b>30-minute meter data</b> for every customer. For 20,000 homes that is 960,000 readings a day, 28.8 million a month.',
          run: function (a) { st(a, 'cust web cis occto grid dp', 'w0 w1 w2 w3 w4', 'dp'); a.send(p + 'grid', p + 'dp', '30-min'); }, wait: 4600 },
        { line: N.at('bl'), say: 'At each customer\'s meter reading date, <b>billing</b> takes the month\'s kWh from the data platform and the menu from CIS, and makes the invoice.',
          run: function (a) { st(a, 'cust web cis occto grid dp bill', 'w0 w1 w2 w3 w4 w5', 'bill'); }, wait: 4400 },
        { line: N.at('py'), say: 'Cash comes in by bank debit, card or a slip paid at a convenience store. Unpaid bills start a collection process.',
          run: function (a) { st(a, 'cust web cis occto grid dp bill pay', 'w0 w1 w2 w3 w4 w5 w6', 'pay'); a.send(p + 'bill', p + 'pay', '¥'); }, wait: 4200 },
        { line: N.at('h3', 'fc'), say: 'The same readings train the <b>forecast</b>. The trading desk turns it into bids on JEPX for tomorrow\'s 48 slots.',
          run: function (a) { st(a, all, 'w0 w1 w2 w3 w4 w5 w6 w7 w8', 'etrm jepx'); a.send(p + 'etrm', p + 'jepx', 'bids'); }, wait: 4400 },
        { line: N.at('pl'), say: 'And the final <b>plans</b> go to OCCTO before gate closure, closing the loop with the lesson on imbalance.',
          run: function (a) { st(a, all, 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9', 'occto etrm'); }, wait: 4000 },
        { line: N.at('h4', 'sr', 'tk'), say: 'Two systems of record hold it together: <b>CIS</b> knows who the customer is, the <b>data platform</b> knows what they used. Bad data in either shows up as a wrong bill.',
          run: function (a) { st(a, all + ' moral', 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9', 'cis dp'); }, wait: 4400 }
      ]
    });
  })();

  /* ======================= 3. Retail KPIs ======================= */
  (function () {
    var p = P + 'm3-', ids = mk(p);
    var CUST = 20000, LEFT = 300, KWH = 250, MARGIN = 2.0, OWN = 4.0, CAC = 12000;
    var BILLED = 170, BADPCT = 0.4;                        /* ¥M billed a month, bad debt % */
    var PAID = 12.7, AVG = 11.8, ERR = 3.1;
    var CHURN = r1(100 * LEFT / CUST);
    var PERCUST = KWH * MARGIN;
    var LTV = Math.round(PERCUST / (CHURN / 100) / 100) * 100;
    var PAYBACK = CAC / PERCUST;
    var SERVE = KWH * OWN;
    var PREM = r1(100 * (PAID - AVG) / AVG);
    var BAD = Math.round(BILLED * 1e6 * BADPCT / 100);
    var RATIO = r1(LTV / CAC);
    var CHURN2 = CHURN * 2, LTV2 = Math.round(PERCUST / (CHURN2 / 100) / 100) * 100, RATIO2 = r1(LTV2 / CAC);
    if (CHURN !== 1.5 || PERCUST !== 500 || LTV !== 33300 || PAYBACK !== 24 || SERVE !== 1000 || PREM !== 7.6 ||
      BAD !== 680000 || RATIO !== 2.8 || LTV2 !== 16700 || RATIO2 !== 1.4) throw new Error('em-kpis: data');

    /* [key, name, value, formula, tone] */
    var T = [
      ['mg', 'Margin per kWh', '¥' + MARGIN.toFixed(1), 'Price − all costs', 'green'],
      ['ch', 'Churn', CHURN + '%', '300 ÷ 20,000 a month', 'amber'],
      ['lt', 'Lifetime value', '¥' + fmt(LTV), '¥500 ÷ 1.5%', 'blue'],
      ['pb', 'CAC payback', PAYBACK + ' months', '¥12,000 ÷ ¥500', 'blue'],
      ['cs', 'Cost to serve', '¥' + fmt(SERVE), 'Per customer a month', 'gray'],
      ['fe', 'Forecast error', ERR + '%', 'Missed ÷ actual kWh', 'purple'],
      ['pp', 'Procurement premium', '+' + PREM + '%', '¥12.7 vs ¥11.8', 'purple'],
      ['bd', 'Bad debt', '¥' + fmt(BAD), '0.4% of ¥170M', 'red']
    ];
    var TI = T.map(function (t) { return p + t[0]; });
    var ALL = ids('wi moral').concat(TI);
    var html = '';
    T.forEach(function (t, k) {
      html += box(TI[k], 14 + 196 * (k % 4), 18 + 142 * Math.floor(k / 4), 184,
        hd(t[1]) + tf('<div class="{0}big" id="{1}v">{2}</div>', p, TI[k], t[2]) + '<small>' + t[3] + '</small>', t[4]);
    });
    html += box(p + 'wi', 14, 302, 772, hd('What if churn doubles to 3%?') +
      tf('<div class="{0}row" style="margin:0"><b>Lifetime value ¥33,300 → ¥16,700 · LTV ÷ CAC 2.8 → 1.4</b></div>', P), 'red');
    html += moral(p + 'moral', 'Read the KPIs together, not one by one.');

    var N = notes('em-kpis', [
      ['h1', '# Retail KPIs: Hoshizora, one month'],
      ['mg', 'Margin per kWh: price − all costs = ¥2.0'],
      ['ch', 'Churn: 300 left ÷ 20,000 = 1.5% a month'],
      ['pc', 'Margin per customer: 250 kWh × ¥2 = ¥500'],
      ['lt', 'Lifetime value: ¥500 ÷ 1.5% ≈ ¥33,300'],
      ['pb', 'CAC ¥12,000 → payback 24 months'],
      ['cs', 'Cost to serve: 250 × ¥4.0 = ¥1,000 a month'],
      ['b1', ''],
      ['h2', '# Supply side'],
      ['fe', 'Forecast error: 3.1%'],
      ['pp', 'Procurement premium: ¥12.7 vs ¥11.8 = +7.6%'],
      ['b2', ''],
      ['h3', '# Cash'],
      ['bd', 'Bad debt: 0.4% of ¥170M billed = ¥680,000'],
      ['b3', ''],
      ['h4', '# What if churn doubles?'],
      ['wi', '3% churn: LTV ≈ ¥16,700, LTV ÷ CAC 2.8 → 1.4'],
      ['b4', ''],
      ['tk', 'Takeaway: read the KPIs together, not one by one']
    ]);
    var st = function (a, n, more, hl, bad) {
      paint(a, ALL, TI.slice(0, n).concat(ids(more || '')));
      mark(a, TI, ids(hl || ''), P + 'hl');
      a.text(TI[1] + 'v', (bad ? CHURN2 : CHURN) + '%');
      a.text(TI[2] + 'v', '¥' + fmt(bad ? LTV2 : LTV));
      tone(a, TI[1], bad ? 'red' : 'amber');
      tone(a, TI[2], bad ? 'red' : 'blue');
    };

    S.push({
      level: 'mid', id: 'em-kpis', title: 'Retail KPIs: Margin, Churn and Lifetime Value', pillar: 'KPIs', file: 'retail-kpis.md',
      tag: 'A retailer watches a handful of numbers: <b>margin per kWh</b>, <b>churn</b>, <b>lifetime value</b> against acquisition cost, forecast error and bad debt.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'mg'), say: 'Start with <b>margin per kWh</b>: the ¥2.0 left from ¥34 after energy, wheeling, pass-through and own costs (the first lesson\'s stack).',
          run: function (a) { st(a, 1, '', 'mg'); }, wait: 4000 },
        { line: N.at('ch'), say: '<b>Churn</b> is the share of customers who leave each month: 300 of 20,000 is 1.5%. Switching is free in Japan, so churn is a constant threat.',
          run: function (a) { st(a, 2, '', 'ch'); }, wait: 4200 },
        { line: N.at('pc', 'lt'), say: 'A home using 250 kWh brings ¥500 margin a month. At 1.5% churn a customer stays about 67 months on average, so the <b>lifetime value</b> is about ¥33,300.',
          run: function (a) { st(a, 3, '', 'lt'); }, wait: 4600 },
        { line: N.at('pb'), say: 'Winning a customer (ads, comparison-site fees, sales) costs ¥12,000: the <b>CAC</b>. At ¥500 a month it takes <b>24 months</b> to earn it back.',
          run: function (a) { st(a, 4, '', 'pb'); }, wait: 4400 },
        { line: N.at('cs'), say: '<b>Cost to serve</b>: billing, the call centre and systems spread over use come to ¥1,000 per customer a month. Digital self-service pushes it down.',
          run: function (a) { st(a, 5, '', 'cs'); }, wait: 4200 },
        { line: N.at('h2', 'fe', 'pp'), say: 'On the supply side: <b>forecast error</b> drives imbalance costs, and the <b>procurement premium</b> shows Hoshizora paid 7.6% above the plain market average because of its evening-heavy demand.',
          run: function (a) { st(a, 7, '', 'fe pp'); }, wait: 4800 },
        { line: N.at('h3', 'bd'), say: '<b>Bad debt</b>: 0.4% of ¥170M billed is ¥680,000 a month, about 7% of the ¥10M monthly margin. Collection matters.',
          run: function (a) { st(a, 8, '', 'bd'); }, wait: 4400 },
        { line: N.at('h4', 'wi'), say: 'Now let churn double to 3%. Customers stay half as long, <b>lifetime value halves</b> to ¥16,700, and LTV ÷ CAC drops from 2.8 to 1.4: growth barely pays.',
          run: function (a) { st(a, 8, 'wi', 'ch lt', true); a.flash(p + 'wi'); }, wait: 4800 },
        { line: N.at('tk'), say: 'No single number tells the story. A cheap menu can win customers and still lose money once churn, CAC and imbalance are counted.',
          run: function (a) { st(a, 8, 'wi moral', 'ch lt', true); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'em-forecast': {
      facts: [['Balancing group (BG)', 'A group of customers and supply that one retailer plans and settles as a unit'],
        ['Gate closure (GC)', 'The deadline, one hour before each slot, after which plans can no longer change'],
        ['Imbalance', 'Metered use minus planned supply in a slot; short or long'],
        ['Imbalance price', 'The price at which each slot\'s imbalance is settled; often high when the system is tight'],
        ['Day-ahead / intraday', 'JEPX spot market for the next day, and the market for adjusting until gate closure']],
      pitfalls: ['Judging a forecast by its daily total: errors cancel across the day but are settled slot by slot.',
        'Ignoring weather updates after the day-ahead auction instead of trading intraday.',
        'Treating imbalance as a small rounding item; in a tight week it can exceed the month\'s margin.'],
      uses: ['Trading desks re-forecast through the day and adjust positions before gate closure.',
        'Finance tracks imbalance cost per kWh as a KPI next to procurement cost.',
        'Data teams test new forecast models on past slots before using them live.'],
      interview: [{ q: 'Why is a 3% forecast error more costly than 3% of the energy bill?', a: 'Because the error is settled at the imbalance price, which is usually unfavourable: high when you are short and lower when you are long. The miss costs the difference, slot by slot.' }]
    },
    'em-systems': {
      facts: [['CIS', 'Customer information system: customers, contracts, menus, supply points'],
        ['MDM / data platform', 'Stores and validates 30-minute meter readings for billing and forecasting'],
        ['Supply point ID (供給地点特定番号)', '22-digit number that identifies one supply point; the key for switching'],
        ['Switching support system', 'OCCTO system through which retailers file switching requests'],
        ['ETRM', 'Energy trading and risk management: positions, bids, hedges and their value']],
      pitfalls: ['Keying customers by name and address instead of the supply point ID, which breaks switching.',
        'Letting billing read raw meter data without validation, so gaps become wrong bills.',
        'Building forecasting on a separate copy of meter data that drifts from the billing copy.'],
      uses: ['System integrators design the CIS, billing and data-platform interfaces for new retailers.',
        'Operations teams reconcile switching requests, meter data and bills every day.',
        'Analysts use the data platform to price new menus from real 30-minute profiles.'],
      interview: [{ q: 'Which two systems would you protect most in a power retailer, and why?', a: 'The CIS, because it knows which customer and contract each supply point belongs to, and the meter data platform, because every bill and forecast starts from its 30-minute readings.' }]
    },
    'em-kpis': {
      facts: [['Churn (解約率)', 'Customers lost in a period ÷ customers at the start'],
        ['CAC', 'Customer acquisition cost: marketing and sales spend ÷ customers won'],
        ['LTV', 'Lifetime value: monthly margin per customer ÷ monthly churn (a simple form)'],
        ['Cost to serve', 'Own operating cost per customer: billing, service, systems'],
        ['Procurement premium', 'What you paid per kWh compared with the plain market average']],
      pitfalls: ['Celebrating customer growth while LTV ÷ CAC falls below about 1.',
        'Measuring margin per kWh only in an average month, not a cold one.',
        'Tracking churn as one number instead of by channel and menu.'],
      uses: ['Monthly management packs show margin, churn and imbalance side by side.',
        'Marketing sets acquisition budgets from LTV and payback.',
        'Credit teams adjust deposits or payment methods when bad debt rises.'],
      interview: [{ q: 'A cheap menu doubled sign-ups. Why might the CFO still be unhappy?', a: 'If those customers churn faster, cost more to acquire or use power at expensive times, lifetime value can fall below acquisition cost, so growth destroys value.' }]
    }
  });
})();
