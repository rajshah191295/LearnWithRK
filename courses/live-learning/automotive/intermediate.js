/* Automotive track — Intermediate (level 'mid'): core processes, IT systems, data and KPIs.
 * Takt time and OEE on the line, order to delivery, the systems map (the track's sample architecture
 * diagram) and a plant KPI review with a Pareto drill-down.
 * Same conventions as core.js: helpers from window.AUTV (core.js loads first), notes lines found by exact
 * text, every step paints its full end state, numbers from fixed data with checks that throw.
 * CSS: shared aut-* classes in core.css; this level's classes aum-* in intermediate.css.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var AUTV = window.AUTV;
  var yen = AUTV.yen, big = AUTV.big, num = AUTV.num, pct = AUTV.pct, tone = AUTV.tone, bar = AUTV.bar, svg = AUTV.svg;
  var S = [];

  /* ======================= 1. Takt Time, Kanban and OEE ======================= */
  (function () {
    var L = [
      '# Takt Time, Kanban and OEE',
      'Hoshizora Tahara plant, final assembly line 2',
      '',
      '# Takt time: the beat of demand',
      '- Two shifts × 450 minutes = 900 minutes a day',
      '- Demand: 1,080 cars a day',
      '- Takt = 54,000 s ÷ 1,080 cars = 50 s per car',
      '',
      '# Line balancing',
      '- Every station must finish inside the takt',
      '- Dashboard needs 56 s: move 6 s of work to Seats',
      '',
      '# Pull, not push',
      '- Kanban: an empty bin sends a card to refill it',
      '- Andon: any worker can call for help or stop the line',
      '',
      '# OEE: how well the line really runs',
      '- Availability: 810 of 900 minutes running = 90%',
      '- Performance: 918 cars of 972 possible = 94.4%',
      '- Quality: 900 good of 918 built = 98.0%',
      '- OEE = 90% × 94.4% × 98.0% = 83.3%; 180 cars short',
      '',
      '# Takeaway',
      '- Build to the beat of demand, and make every loss visible'
    ];
    var at = AUTV.finder(L, 'aut-takt-oee');
    var PLAN_MIN = 2 * 450, DEMAND = 1080, TAKT = PLAN_MIN * 60 / DEMAND;
    var RUN_MIN = 810, MAXCARS = RUN_MIN * 60 / TAKT, BUILT = 918, GOOD = 900;
    var AV = RUN_MIN / PLAN_MIN, PE = BUILT / MAXCARS, QU = GOOD / BUILT, OEE = AV * PE * QU;
    var ST = [['Doors off', 46], ['Wiring', 49], ['Dashboard', 56], ['Seats', 44], ['Wheels', 48], ['Final check', 47]];
    var ST2 = ST.map(function (s, k) { return k === 2 || k === 3 ? 50 : s[1]; });   /* Dashboard gives 6 s to Seats */
    if (TAKT !== 50 || MAXCARS !== 972 || Math.round(OEE * 1000) !== 833 || DEMAND - GOOD !== 180 ||
      Math.round(GOOD * TAKT / (PLAN_MIN * 60) * 1000) !== 833 || ST2.some(function (s) { return s > TAKT; })) throw new Error('aut-takt-oee: data drifted');
    var R = AUTV.reg();
    var html = R.card('aum1-takt', 16, 14, 250, 'Takt time, line 2',
      R.row('aum1-r0', 'Planned time', 'aum1-v0') + R.row('aum1-r1', 'Demand', 'aum1-v1') +
      R.row('aum1-r2', 'Takt', 'aum1-v2', 'aut-key'), 'blue');
    html += R.card('aum1-st', 282, 14, 502, 'Work per station (seconds)',
      ST.map(function (s, k) { return bar('aum1-b' + k, s[0], 'blue', 100, 52); }).join('') +
      '<div class="aut-cap" id="aum1-cap"></div>', 'gray');
    html += R.node('aum1-k0', 16, 218, 120, 'Parts store', 'refills bins', 'gray');
    html += R.node('aum1-k1', 196, 218, 120, 'Line side', 'bin is empty', 'blue');
    html += svg(R.w('aum1-kw', 'M138 244 L194 244', { cls: 'aut-blue' }));
    html += R.I('aum1-kc', 140, 290, 'Kanban card', { cls: 'aut-tag amber' });
    html += R.card('aum1-and', 16, 300, 350, 'Andon',
      '<div class="aut-txt" id="aum1-at"></div>', 'amber');
    html += R.card('aum1-oee', 392, 218, 392, 'OEE, one day',
      R.row('aum1-o0', 'Availability', 'aum1-ov0') + R.row('aum1-o1', 'Performance', 'aum1-ov1') +
      R.row('aum1-o2', 'Quality', 'aum1-ov2') + R.row('aum1-o3', 'OEE', 'aum1-ov3', 'aut-key') +
      R.row('aum1-o4', 'Cars short of demand', 'aum1-ov4', 'aut-bad'), 'purple');
    html += R.moral('aum1-moral', 'Build to the beat of demand, and make every loss visible');

    S.push(AUTV.lesson({
      level: 'mid', id: 'aut-takt-oee', title: 'Takt Time, Kanban and OEE', pillar: 'Production', file: 'assembly-line.md',
      tag: 'An assembly line runs to the <b>takt</b> of demand, pulls parts with <b>kanban</b> and measures its losses with <b>OEE</b>.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# Takt Time, Kanban and OEE', 'Hoshizora Tahara plant, final assembly line 2', '# Takt time: the beat of demand', '- Two shifts × 450 minutes = 900 minutes a day', '- Demand: 1,080 cars a day'),
          say: 'Line 2 at Hoshizora’s Tahara plant runs <b>two shifts of 450 minutes</b>: 900 minutes a day. Dealers want <b>1,080 cars</b> a day.' },
        { at: at('- Takt = 54,000 s ÷ 1,080 cars = 50 s per car'),
          say: '<b>Takt time</b> is the beat of demand: 54,000 seconds ÷ 1,080 cars = <b>one car every 50 s</b>. Every station gets 50 s.' },
        { at: at('# Line balancing', '- Every station must finish inside the takt'),
          say: 'Each station’s work is timed. Five fit inside 50 s, but <b>Dashboard needs 56 s</b>: it would slow the whole line.' },
        { at: at('- Dashboard needs 56 s: move 6 s of work to Seats'),
          say: '<b>Line balancing</b>: move 6 s of work (one connector) from Dashboard to Seats, which had spare time. Now every station fits.', wait: 4000 },
        { at: at('# Pull, not push', '- Kanban: an empty bin sends a card to refill it'),
          say: 'Parts are <b>pulled</b>, not pushed. When a line-side bin empties, its <b>kanban card</b> goes back to the store, which refills exactly that bin.', wait: 4000 },
        { at: at('- Andon: any worker can call for help or stop the line'),
          say: 'If a worker sees a problem, they pull the <b>andon</b> cord. The team leader comes at once; if it cannot be fixed in time, the line stops. Defects are not passed on.', wait: 4400 },
        { at: at('# OEE: how well the line really runs', '- Availability: 810 of 900 minutes running = 90%'),
          say: '<b>OEE</b> (overall equipment effectiveness) multiplies three losses. Breakdowns and changeovers stopped the line for 90 minutes: <b>availability 90%</b>.', wait: 4000 },
        { at: at('- Performance: 918 cars of 972 possible = 94.4%'),
          say: 'In 810 minutes at 50 s, 972 cars were possible; small stops meant <b>918</b> were built: <b>performance 94.4%</b>.' },
        { at: at('- Quality: 900 good of 918 built = 98.0%', '- OEE = 90% × 94.4% × 98.0% = 83.3%; 180 cars short'),
          say: '18 cars needed rework, so <b>quality is 98.0%</b>. OEE = 90% × 94.4% × 98.0% = <b>83.3%</b>, and the plant is 180 cars short of demand.', wait: 4400 },
        { at: at('# Takeaway', '- Build to the beat of demand, and make every loss visible'),
          say: 'Takeaway: <b>build to the beat of demand</b>, and make every loss visible so it can be fixed.' }
      ],
      render: function (a, k) {
        var v = ['aum1-takt aum1-r0 aum1-r1'];
        if (k >= 1) v.push('aum1-r2');
        if (k >= 2) v.push('aum1-st');
        if (k >= 4) v.push('aum1-k0 aum1-k1 aum1-kw');
        if (k === 4) v.push('aum1-kc');
        if (k >= 5) v.push('aum1-and');
        if (k >= 6) v.push('aum1-oee aum1-o0');
        if (k >= 7) v.push('aum1-o1');
        if (k >= 8) v.push('aum1-o2 aum1-o3 aum1-o4');
        if (k === 9) v.push('aum1-moral');
        a.text('aum1-v0', num(PLAN_MIN) + ' min');
        a.text('aum1-v1', num(DEMAND) + ' cars');
        a.text('aum1-v2', TAKT + ' s');
        var bal = k >= 3;
        ST.forEach(function (s, i) {
          var t = bal ? ST2[i] : s[1];
          a.css('aum1-b' + i + '-f', 'width', pct(t, 60, 1));
          a.text('aum1-b' + i + '-v', t + ' s');
          tone(a, 'aum1-b' + i + '-f', t > TAKT ? 'red' : (bal && (i === 2 || i === 3)) ? 'green' : 'blue');
          if (t > TAKT) a.add('aum1-b' + i, 'aut-hot'); else a.rm('aum1-b' + i, 'aut-hot');
        });
        a.text('aum1-cap', bal ? 'all stations ≤ 50 s takt' : 'takt = 50 s; bars to 60 s');
        a.text('aum1-at', k === 5 ? '<b>Station 3 pulls the cord.</b> Team leader comes; not fixed in time → line stops.' : 'Any worker can stop the line; problems are fixed where they start.');
        tone(a, 'aum1-and', k === 5 ? 'red' : 'amber');
        a.text('aum1-ov0', pct(AV, 1));
        a.text('aum1-ov1', pct(PE, 1, 1));
        a.text('aum1-ov2', (QU * 100).toFixed(1) + '%');
        a.text('aum1-ov3', pct(OEE, 1, 1));
        a.text('aum1-ov4', num(DEMAND - GOOD));
        if (k === 4) a.send('aum1-k1', 'aum1-k0', 'Kanban');
        return v;
      }
    }));
  })();

  /* ======================= 2. From Order to Delivery ======================= */
  (function () {
    var L = [
      '# From Order to Delivery',
      'A customer orders a red Breeze with a sunroof',
      '',
      '# The steps (days)',
      '- Order bank: wait for a build slot, 14 days',
      '- Frozen sequence: suppliers get the call-off, 3 days',
      '- Build: body, paint, assembly, 1 day',
      '- Transport by truck and ship, 5 days',
      '- Dealer preparation and handover, 2 days',
      '- Total: 25 days from order to keys',
      '',
      '# Build to order or build to stock?',
      '- To order: the right car, but the customer waits',
      '- To stock: delivery today, but cars wait and lose value',
      '',
      '# Days of supply',
      '- Dealer stock 6,000 cars ÷ sales 200 a day = 30 days',
      '- Each day in stock costs about ¥1,000 per car',
      '- 30 days × ¥1,000 = ¥30,000 per car sold',
      '',
      '# Takeaway',
      '- Every day between order and keys is cost or a lost sale'
    ];
    var at = AUTV.finder(L, 'aut-order-to-delivery');
    var PH = [['Order bank', 14, 'gray'], ['Frozen sequence', 3, 'amber'], ['Build', 1, 'blue'], ['Transport', 5, 'purple'], ['Dealer prep', 2, 'green']];
    var TOTAL = 0, START = [];
    PH.forEach(function (p) { START.push(TOTAL); TOTAL += p[1]; });
    var STOCK = 6000, SALES = 200, DAYCOST = 1000, DOS = STOCK / SALES, PERCAR = DOS * DAYCOST;
    if (TOTAL !== 25 || DOS !== 30 || PERCAR !== 30000) throw new Error('aut-order-to-delivery: data drifted');
    var R = AUTV.reg();
    var html = R.card('aum2-g', 16, 14, 768, 'One order, day by day (0 → ' + TOTAL + ')',
      PH.map(function (p, k) {
        return R.part('aum2-p' + k, '<span>' + p[0] + '</span><div class="aum2-tr"><i class="aum2-seg ' + p[2] + '" style="left:' + pct(START[k], TOTAL, 2) +
          ';width:' + pct(p[1], TOTAL, 2) + '"></i></div><b>' + p[1] + (p[1] === 1 ? ' day' : ' days') + '</b>', 'aum2-row');
      }).join('') +
      R.row('aum2-tot', 'Order to keys', 'aum2-tv', 'aut-key'), 'gray');
    html += R.card('aum2-bto', 16, 232, 372, 'Build to order or to stock?',
      '<div class="aut-row aut-good"><i>To order</i><b>right car, waits ' + TOTAL + ' days</b></div>' +
      '<div class="aut-row aut-bad"><i>To stock</i><b>today, cars wait</b></div>' +
      '<div class="aut-cap">most makers mix both</div>', 'blue');
    html += R.card('aum2-dos', 404, 232, 380, 'Days of supply at dealers',
      R.row('aum2-d0', 'Stock ÷ daily sales', 'aum2-dv0') +
      R.row('aum2-d1', 'Cost per car per day', 'aum2-dv1') +
      R.row('aum2-d2', 'Stock cost per car sold', 'aum2-dv2', 'aut-key'), 'amber');
    html += R.moral('aum2-moral', 'Every day between order and keys is cost or a lost sale');

    S.push(AUTV.lesson({
      level: 'mid', id: 'aut-order-to-delivery', title: 'From Order to Delivery', pillar: 'Operations', file: 'order-to-delivery.md',
      tag: 'An order passes the <b>order bank</b>, a frozen sequence, the line and logistics; <b>days of supply</b> show the cost of waiting.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# From Order to Delivery', 'A customer orders a red Breeze with a sunroof'),
          say: 'A customer at Hoshizora Minato orders a <b>red Breeze with a sunroof</b>. What happens before they get the keys?' },
        { at: at('# The steps (days)', '- Order bank: wait for a build slot, 14 days'),
          say: 'The order joins the <b>order bank</b>. Production planning gives it a build slot that matches capacity and parts: here, <b>14 days</b> away.', wait: 4000 },
        { at: at('- Frozen sequence: suppliers get the call-off, 3 days'),
          say: '3 days before build, the sequence is <b>frozen</b>. Suppliers get the call-off, so the red seats and the sunroof arrive in build order.', wait: 4000 },
        { at: at('- Build: body, paint, assembly, 1 day'),
          say: 'The car itself takes about <b>1 day</b>: body shop, paint shop, then final assembly and inspection.' },
        { at: at('- Transport by truck and ship, 5 days'),
          say: 'Outbound logistics: by truck and coastal ship to the dealer’s region, <b>5 days</b>.' },
        { at: at('- Dealer preparation and handover, 2 days', '- Total: 25 days from order to keys'),
          say: 'The dealer cleans, checks and registers the car: 2 days. Total: <b>25 days</b>, and only 1 of them is building.', wait: 4000 },
        { at: at('# Build to order or build to stock?', '- To order: the right car, but the customer waits', '- To stock: delivery today, but cars wait and lose value'),
          say: '<b>Build to order</b> gives the exact car but the customer waits. <b>Build to stock</b> hands over keys today, but cars sit in yards and often need discounts.', wait: 4400 },
        { at: at('# Days of supply', '- Dealer stock 6,000 cars ÷ sales 200 a day = 30 days'),
          say: 'Stock is measured in <b>days of supply</b>: 6,000 cars at dealers ÷ 200 sold a day = <b>30 days</b>.' },
        { at: at('- Each day in stock costs about ¥1,000 per car', '- 30 days × ¥1,000 = ¥30,000 per car sold'),
          say: 'Each day costs about ¥1,000 per car in interest, space and ageing. 30 days = <b>¥30,000</b> per car sold, a sixth of the OEM’s ¥180,000 profit.', wait: 4400 },
        { at: at('# Takeaway', '- Every day between order and keys is cost or a lost sale'),
          say: 'Takeaway: <b>every day between order and keys</b> is either cost in stock or a customer who may walk away.' }
      ],
      render: function (a, k) {
        var v = ['aum2-g'];
        for (var i = 0; i < 5; i++) if (k >= i + 1) v.push('aum2-p' + i);
        if (k >= 5) v.push('aum2-tot');
        if (k >= 6) v.push('aum2-bto');
        if (k >= 7) v.push('aum2-dos aum2-d0');
        if (k >= 8) v.push('aum2-d1 aum2-d2');
        if (k === 9) v.push('aum2-moral');
        a.text('aum2-tv', TOTAL + ' days · build 1');
        a.text('aum2-dv0', num(STOCK) + ' ÷ ' + SALES + ' = ' + DOS + ' days');
        a.text('aum2-dv1', yen(DAYCOST));
        a.text('aum2-dv2', yen(PERCAR));
        return v;
      }
    }));
  })();

  /* ======================= 3. IT Systems and Data Flow (sample architecture) ======================= */
  (function () {
    var L = [
      '# IT Systems and Data Flow',
      'Follow one change: a new seat motor, part 7120-B',
      '',
      '# Engineering',
      '- PLM: designs, the bill of materials (BOM), change orders',
      '',
      '# Enterprise',
      '- ERP: orders, purchasing, stock, cost, finance',
      '- EDI to suppliers: forecasts and daily call-offs',
      '',
      '# Plant',
      '- MES: build sequence, work instructions, quality checks',
      '- Traceability: which part lot went into which VIN',
      '',
      '# Market',
      '- DMS at dealers: sales, service orders, warranty claims',
      '- Connected-car cloud: vehicle data sent over the air',
      '',
      '# Data platform',
      '- Join BOM, VIN, warranty and vehicle data in one place',
      '- 37 claims, all from motor lot L-0912: 4,800 cars, not 120,000',
      '',
      '# Takeaway',
      '- The VIN is the key that links every system'
    ];
    var at = AUTV.finder(L, 'aut-systems-map');
    var BUILT = 120000, CLAIMS = 37, LOT = 4800;
    if (LOT / BUILT !== 0.04 || CLAIMS > LOT) throw new Error('aut-systems-map: data drifted');
    var R = AUTV.reg();
    var N = [['PLM', 'BOM, changes', 'purple'], ['ERP', 'orders, purchasing', 'blue'], ['MES', 'plant floor', 'green'], ['DMS', 'dealers, warranty', 'amber'], ['Connected cloud', 'vehicle data', 'blue']];
    var X = [16, 172, 328, 484, 640];
    var html = N.map(function (n, k) { return R.node('aum3-n' + k, X[k], 100, 144, n[0], n[1], n[2], 60); }).join('');
    html += R.node('aum3-t1', 238, 14, 150, 'Tier 1 supplier', 'via EDI', 'gray', 52);
    html += R.I('aum3-chg', 430, 22, 'Change: seat motor 7120-B', { cls: 'aut-tag purple' });
    html += svg(
      R.w('aum3-w0', 'M161 130 L170 130', { cls: 'aut-blue' }) +
      R.w('aum3-w1', 'M260 99 L280 68', { cls: 'aut-amber' }) +
      R.w('aum3-w2', 'M350 68 L372 99', { cls: 'aut-amber' }) +
      R.w('aum3-w3', 'M317 130 L326 130', { cls: 'aut-blue' }) +
      R.w('aum3-w4', 'M473 130 L482 130', { cls: 'aut-blue' }) +
      R.w('aum3-w5', 'M629 130 L638 130', { cls: 'aut-blue' }) +
      X.map(function (x, k) { return R.w('aum3-f' + k, 'M' + (x + 72) + ' 162 L' + (x + 72) + ' 226', { cls: 'aut-green dashed' }); }).join(''));
    html += R.card('aum3-dp', 16, 228, 768, 'Data platform: one place to join the data',
      '<div class="aut-chips"><span class="chip purple">BOM</span><span class="chip blue">VIN</span><span class="chip amber">Warranty claims</span><span class="chip blue">Vehicle signals</span></div>' +
      R.row('aum3-q0', 'Cars built with motor 7120-B', 'aum3-qv0') +
      R.row('aum3-q1', 'Warranty claims, all from lot L-0912', 'aum3-qv1', 'aut-bad') +
      R.row('aum3-q2', 'Cars with that lot (by VIN)', 'aum3-qv2', 'aut-key'), 'green');
    html += R.moral('aum3-moral', 'The VIN is the key that links every system');
    var HL = ['', 'aum3-n0', 'aum3-n1', 'aum3-t1', 'aum3-n2', 'aum3-n2', 'aum3-n3', 'aum3-n4', 'aum3-dp', ''];

    S.push(AUTV.lesson({
      level: 'mid', id: 'aut-systems-map', title: 'IT Systems and Data Flow', pillar: 'Systems', file: 'systems-map.md',
      tag: 'PLM, ERP, MES, DMS and the connected-car cloud each own part of the data; the <b>VIN</b> links them.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# IT Systems and Data Flow', 'Follow one change: a new seat motor, part 7120-B'),
          say: 'Let us follow <b>one engineering change</b> through Hoshizora’s systems: a new seat motor, part 7120-B.' },
        { at: at('# Engineering', '- PLM: designs, the bill of materials (BOM), change orders'),
          say: '<b>PLM</b> (product lifecycle management) holds the designs and the <b>bill of materials</b>. The change order replaces the old motor in the BOM from a set date.', wait: 4000 },
        { at: at('# Enterprise', '- ERP: orders, purchasing, stock, cost, finance'),
          say: 'The new part flows into <b>ERP</b>: a part number, a price, a purchase contract, stock planning and the new cost of the car.' },
        { at: at('- EDI to suppliers: forecasts and daily call-offs'),
          say: 'ERP talks to suppliers by <b>EDI</b> (electronic data interchange): forecasts for months ahead, call-offs for each day.' },
        { at: at('# Plant', '- MES: build sequence, work instructions, quality checks'),
          say: 'In the plant, <b>MES</b> (manufacturing execution system) runs the build sequence, shows the new work instruction at the Seats station and records checks.', wait: 4000 },
        { at: at('- Traceability: which part lot went into which VIN'),
          say: 'MES also records <b>traceability</b>: which motor lot went into which car, by its 17-character <b>VIN</b> (vehicle identification number).', wait: 4000 },
        { at: at('# Market', '- DMS at dealers: sales, service orders, warranty claims'),
          say: 'After sale, the dealer’s <b>DMS</b> records service orders and <b>warranty claims</b>, each with the VIN.' },
        { at: at('- Connected-car cloud: vehicle data sent over the air'),
          say: 'Connected cars send signals to the <b>cloud</b>: fault codes, mileage, motor current. Also keyed by VIN.' },
        { at: at('# Data platform', '- Join BOM, VIN, warranty and vehicle data in one place', '- 37 claims, all from motor lot L-0912: 4,800 cars, not 120,000'),
          say: 'A <b>data platform</b> joins them. 37 seat claims all trace to motor lot L-0912, so the fix targets <b>4,800 cars</b> (4%), not all 120,000.', wait: 4600 },
        { at: at('# Takeaway', '- The VIN is the key that links every system'),
          say: 'Takeaway: each system owns part of the story, and <b>the VIN is the key</b> that links them all.' }
      ],
      render: function (a, k) {
        var v = ['aum3-chg'];
        var on = [[0], [0], [0, 1, 'w0'], [0, 1, 't', 'w0', 'w1'], [0, 1, 2, 't', 'w0', 'w1', 'w2', 'w3']];
        var shown = k >= 4 ? [0, 1, 2, 't', 'w0', 'w1', 'w2', 'w3'] : on[k];
        if (k >= 6) shown = shown.concat([3, 'w4']);
        if (k >= 7) shown = shown.concat([4, 'w5']);
        if (k === 0) shown = [];
        shown.forEach(function (s) {
          if (typeof s === 'number') v.push('aum3-n' + s);
          else if (s === 't') v.push('aum3-t1');
          else v.push('aum3-' + s);
        });
        if (k >= 8) v.push('aum3-dp aum3-q0 aum3-q1 aum3-q2 aum3-f0 aum3-f1 aum3-f2 aum3-f3 aum3-f4');
        if (k === 9) v.push('aum3-moral');
        N.forEach(function (n, i) { a.rm('aum3-n' + i, 'glow'); });
        a.rm('aum3-t1 aum3-dp', 'glow');
        if (HL[k]) a.add(HL[k], 'glow');
        a.text('aum3-qv0', num(BUILT));
        a.text('aum3-qv1', String(CLAIMS));
        a.text('aum3-qv2', num(LOT) + ' · ' + pct(LOT, BUILT));
        if (k === 2) a.send('aum3-n0', 'aum3-n1', 'BOM');
        if (k === 3) a.send('aum3-n1', 'aum3-t1', 'EDI');
        if (k === 5) a.send('aum3-t1', 'aum3-n2', 'L-0912');
        return v;
      }
    }));
  })();

  /* ======================= 4. Plant and Quality KPIs ======================= */
  (function () {
    var L = [
      '# Plant and Quality KPIs',
      'Monthly review, Tahara plant: 20,000 cars built',
      '',
      '# Four KPIs (actual vs target)',
      '- First pass yield: 17,600 ÷ 20,000 = 88% (target 92%)',
      '- Hours per vehicle: 430,000 h ÷ 20,000 = 21.5 (target 20)',
      '- Claims per 1,000 cars at 3 months in service: 14 (target 10)',
      '- Warranty cost per car: ¥180M ÷ 20,000 = ¥9,000 (target ¥8,000)',
      '',
      '# Drill down: why 2,400 cars needed rework',
      '- Wiring connector 960 · paint run 480 · door gap 240 · other 720',
      '- Top three causes: 70% of all rework',
      '- Fix the connector: first pass yield 88% → 92.8%',
      '',
      '# Leading and lagging',
      '- Plant KPIs move today; warranty shows up months later',
      '',
      '# Takeaway',
      '- Watch few KPIs, drill to the cause, fix the biggest first'
    ];
    var at = AUTV.finder(L, 'aut-plant-kpis');
    var BUILT = 20000, FIRST = 17600, HOURS = 430000, CLAIMS = 280, WCOST = 180e6;
    var FPY = FIRST / BUILT, HPV = HOURS / BUILT, CPK = CLAIMS / BUILT * 1000, WPC = WCOST / BUILT;
    var CAUSE = [['Wiring connector', 960], ['Paint run', 480], ['Door gap', 240], ['Other', 720]];
    var REWORK = 0; CAUSE.forEach(function (c) { REWORK += c[1]; });
    var TOP3 = 960 + 480 + 240, FPY2 = (FIRST + 960) / BUILT;
    if (FPY !== 0.88 || HPV !== 21.5 || CPK !== 14 || WPC !== 9000 || REWORK !== BUILT - FIRST || TOP3 / REWORK !== 0.7 || FPY2 !== 0.928)
      throw new Error('aut-plant-kpis: data drifted');
    var K = [['First pass yield', pct(FPY, 1), '92%'], ['Hours per vehicle', String(HPV), '20'], ['Claims / 1,000 cars', String(CPK), '10'], ['Warranty cost / car', yen(WPC), yen(8000)]];
    var R = AUTV.reg();
    var html = K.map(function (q, k) {
      return R.card('aum4-k' + k, 16 + k * 194, 14, 182, q[0],
        '<div class="aut-big" id="aum4-kv' + k + '"></div><div class="aut-cap">target ' + q[2] + '</div>', 'gray');
    }).join('');
    html += R.card('aum4-par', 16, 150, 470, 'Why 2,400 cars needed rework (Pareto)',
      CAUSE.map(function (c, k) { return bar('aum4-c' + k, c[0], k < 3 ? 'red' : 'gray', 128, 80); }).join('') +
      R.row('aum4-t3', 'Top three causes', 'aum4-t3v', 'aut-key'), 'gray');
    html += R.card('aum4-fix', 502, 150, 282, 'Fix the connector first',
      '<div class="aut-row"><i>First pass yield now</i><b>' + pct(FPY, 1) + '</b></div>' +
      '<div class="aut-row aut-good"><i>Without connector rework</i><b>' + pct(FPY2, 1, 1) + '</b></div>', 'green');
    html += R.card('aum4-lag', 502, 262, 282, 'Leading vs lagging',
      '<div class="aut-chips"><span class="chip blue">FPY, HPV: today</span><span class="chip amber">Warranty: months later</span></div>', 'blue');
    html += R.moral('aum4-moral', 'Watch few KPIs, drill to the cause, fix the biggest first');

    S.push(AUTV.lesson({
      level: 'mid', id: 'aut-plant-kpis', title: 'Plant and Quality KPIs', pillar: 'KPIs', file: 'kpi-review.md',
      tag: 'A few <b>KPIs</b> show plant health; a <b>Pareto</b> drill-down shows which cause to fix first.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# Plant and Quality KPIs', 'Monthly review, Tahara plant: 20,000 cars built'),
          say: 'Monthly review at the Tahara plant: <b>20,000 cars</b> built. Four KPIs go on the board.' },
        { at: at('# Four KPIs (actual vs target)', '- First pass yield: 17,600 ÷ 20,000 = 88% (target 92%)'),
          say: '<b>First pass yield</b> (FPY): cars that passed every check without rework. 17,600 of 20,000 = <b>88%</b>, against a 92% target.', wait: 4000 },
        { at: at('- Hours per vehicle: 430,000 h ÷ 20,000 = 21.5 (target 20)'),
          say: '<b>Hours per vehicle</b> (HPV): 430,000 labour hours ÷ 20,000 cars = <b>21.5</b>. Rework costs hours too.' },
        { at: at('- Claims per 1,000 cars at 3 months in service: 14 (target 10)'),
          say: 'Warranty <b>claims per 1,000 cars</b> after 3 months in service (3 MIS): <b>14</b>, target 10. Customers are finding faults.', wait: 4000 },
        { at: at('- Warranty cost per car: ¥180M ÷ 20,000 = ¥9,000 (target ¥8,000)'),
          say: '<b>Warranty cost per car</b>: ¥180M ÷ 20,000 = <b>¥9,000</b>, against ¥8,000. All four are red.' },
        { at: at('# Drill down: why 2,400 cars needed rework', '- Wiring connector 960 · paint run 480 · door gap 240 · other 720'),
          say: 'Drill down into the 2,400 reworked cars, sorted by cause: a <b>Pareto</b> chart. A wiring connector leads with <b>960</b>.', wait: 4000 },
        { at: at('- Top three causes: 70% of all rework'),
          say: 'The top three causes make <b>70%</b> of all rework. A long list of small causes makes the rest.' },
        { at: at('- Fix the connector: first pass yield 88% → 92.8%'),
          say: 'Fixing only the connector (a clip that is not pushed home) would lift FPY from 88% to <b>92.8%</b>, above target.', wait: 4000 },
        { at: at('# Leading and lagging', '- Plant KPIs move today; warranty shows up months later'),
          say: 'FPY and HPV are <b>leading</b>: they move today. Warranty KPIs are <b>lagging</b>: today’s loose connector becomes a claim months later.', wait: 4200 },
        { at: at('# Takeaway', '- Watch few KPIs, drill to the cause, fix the biggest first'),
          say: 'Takeaway: watch <b>a few KPIs</b>, drill down to the cause, and fix the biggest first.' }
      ],
      render: function (a, k) {
        var v = [];
        for (var i = 0; i < 4; i++) if (k >= i + 1) v.push('aum4-k' + i);
        var vals = [pct(FPY, 1), String(HPV), String(CPK), yen(WPC)];
        vals.forEach(function (t, i) { a.text('aum4-kv' + i, t); tone(a, 'aum4-k' + i, k >= 4 ? 'red' : 'gray'); });
        if (k >= 5) v.push('aum4-par');
        if (k >= 6) v.push('aum4-t3');
        if (k >= 7) v.push('aum4-fix');
        if (k >= 8) v.push('aum4-lag');
        if (k === 9) v.push('aum4-moral');
        CAUSE.forEach(function (c, i) {
          a.css('aum4-c' + i + '-f', 'width', pct(c[1], 960, 1));
          a.text('aum4-c' + i + '-v', num(c[1]) + ' · ' + pct(c[1], REWORK));
        });
        a.text('aum4-t3v', num(TOP3) + ' · ' + pct(TOP3, REWORK));
        return v;
      }
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aut-takt-oee': {
      facts: [
        ['Takt time', 'Available production time ÷ customer demand; the pace the line must keep'],
        ['Cycle time', 'The time a station really needs; it must not exceed the takt'],
        ['Kanban', 'A card or signal that pulls a refill only when parts are used'],
        ['Andon', 'A cord or button that calls for help and can stop the line'],
        ['OEE', 'Availability × performance × quality; world class is often quoted near 85%']
      ],
      pitfalls: [
        'Measuring only output: OEE hides in three separate losses, and each needs a different fix.',
        'Balancing the line once and forgetting it: model mix and options change station times.',
        'Punishing andon pulls: people stop reporting and defects travel down the line.'
      ],
      uses: [
        'Daily production meetings that start from yesterday’s OEE losses.',
        'Line balancing when a new model or option is added.',
        'Electronic kanban linked to supplier call-offs.'
      ],
      interview: [
        { q: 'A plant has 900 minutes and demand of 1,080 cars. What is the takt?', a: '54,000 s ÷ 1,080 = 50 s per car. Every station must finish its work in 50 s or less.' },
        { q: 'Why can OEE be low while each factor looks fine?', a: 'It multiplies: 90% × 94% × 98% is only about 83%. Three small losses add up to one big one.' }
      ]
    },
    'aut-order-to-delivery': {
      facts: [
        ['Order bank', 'All customer and dealer orders waiting for a build slot'],
        ['Frozen period', 'Days before build when the sequence can no longer change'],
        ['Call-off', 'A supplier’s daily or hourly order, in build sequence'],
        ['Days of supply', 'Stock ÷ daily sales: how long stock lasts'],
        ['Order to delivery (OTD)', 'Days from customer order to handover']
      ],
      pitfalls: [
        'Changing orders inside the frozen period: suppliers have already built in sequence.',
        'Pushing stock to dealers to hit plant volume: discounts follow.',
        'Counting only build time: most of the 25 days is waiting and transport.'
      ],
      uses: [
        'Sales and operations planning (S&OP) that matches demand, capacity and parts.',
        'Order tracking apps that show the customer where their car is.',
        'Stock targets per dealer in days of supply.'
      ],
      interview: [
        { q: 'Stock is 6,000 cars and sales are 200 a day. Days of supply?', a: '6,000 ÷ 200 = 30 days. At about ¥1,000 a day per car, that is ¥30,000 of cost per car sold.' },
        { q: 'Why freeze the sequence before build?', a: 'Suppliers deliver parts in build order just in time. They need a fixed sequence a few days ahead to build and ship them.' }
      ]
    },
    'aut-systems-map': {
      facts: [
        ['PLM', 'Product lifecycle management: designs, BOM, engineering changes'],
        ['ERP', 'Enterprise resource planning: orders, purchasing, stock, finance'],
        ['MES', 'Manufacturing execution system: sequence, instructions, quality, traceability'],
        ['DMS', 'Dealer management system: sales, service, parts, warranty claims'],
        ['VIN', 'Vehicle identification number: 17 characters, unique to each car']
      ],
      pitfalls: [
        'Separate part numbers in PLM and ERP: the BOM and the purchase order stop matching.',
        'Traceability only at batch level: a recall then covers far more cars than needed.',
        'Collecting connected-car data without a plan, a legal basis or customer consent.'
      ],
      uses: [
        'Targeted recalls and service campaigns by VIN list.',
        'Engineering changes with a clear cut-in date across PLM, ERP and MES.',
        'Early warning: joining warranty claims and vehicle signals.'
      ],
      interview: [
        { q: 'Which system knows which motor lot is in a given car?', a: 'MES traceability, which records part lots against the VIN as the car is built.' },
        { q: '37 claims trace to one lot used in 4,800 of 120,000 cars. Why does that matter?', a: 'The campaign can cover 4,800 cars (4%) instead of all 120,000: far less cost and fewer customers bothered.' }
      ]
    },
    'aut-plant-kpis': {
      facts: [
        ['First pass yield (FPY)', 'Units that pass every check without rework ÷ units built'],
        ['Hours per vehicle (HPV)', 'Labour hours ÷ cars built; a productivity measure'],
        ['Claims per 1,000 (3 MIS)', 'Warranty claims per 1,000 cars after 3 months in service'],
        ['Pareto', 'Sort causes by size; a few causes usually make most of the problem'],
        ['Leading / lagging KPI', 'Leading moves before the result; lagging shows it afterwards']
      ],
      pitfalls: [
        'Too many KPIs on one board: nobody knows which one to act on.',
        'Chasing the long tail of small causes before the biggest one.',
        'Judging this month’s quality by warranty data that reflects cars built months ago.'
      ],
      uses: [
        'Daily and monthly plant reviews with targets and owners per KPI.',
        'Pareto charts in quality circles and problem-solving reports.',
        'Supplier scorecards: defects per million parts, delivery on time.'
      ],
      interview: [
        { q: '17,600 of 20,000 cars pass without rework. What is FPY?', a: '88%. If the 960 connector reworks disappear, it becomes 18,560 ÷ 20,000 = 92.8%.' },
        { q: 'Why is warranty a lagging KPI?', a: 'Faults reach customers weeks or months after build, so claims describe the plant as it was, not as it is today.' }
      ]
    }
  });
})();
