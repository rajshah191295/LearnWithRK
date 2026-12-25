/* Automotive track — Real world (level 'pro'): an incident, a client project and the Japan market.
 * A chip shortage and the allocation decision; a warranty analytics project at a Tier 1 in Japan;
 * how the Japan market works and what a newcomer must get right.
 * Same conventions as core.js: helpers from window.AUTV (core.js loads first), notes lines found by exact
 * text, every step paints its full end state, numbers from fixed data with checks that throw.
 * CSS: shared aut-* classes in core.css; this level's classes aur*- in realworld.css.
 * People, companies and figures are fictional examples (Hoshizora Motors, Kumo Seats, Kitaura
 * Semiconductor and Nordvik are not real companies); market sizes are rounded, illustrative values. */
(function () {
  'use strict';
  var AUTV = window.AUTV;
  var yen = AUTV.yen, big = AUTV.big, num = AUTV.num, pct = AUTV.pct, tone = AUTV.tone, bar = AUTV.bar, svg = AUTV.svg;
  var S = [];

  /* ======================= 1. Incident: A Chip Shortage ======================= */
  (function () {
    var L = [
      '# Incident: A Chip Shortage',
      'Fire at Kitaura Semiconductor, a Tier 2 chip maker',
      '',
      '# Impact',
      '- One microcontroller sits in ECUs of all three models',
      '- Need 10,000 chips a week; supply 6,000 for 8 weeks',
      '- Chips already in the pipeline cover 2 weeks',
      '',
      '# Who gets the chips? (profit per week)',
      '- A: cut every model to 60%: ¥1.164bn',
      '- B: margin first, no kei cars: ¥1.5bn',
      '- C: margin first, but keep 400 sold kei cars a week: ¥1.444bn',
      '- Decision: C, to keep promises to customers and dealers',
      '',
      '# Recovery',
      '- Qualify a second chip source: 10 weeks',
      '- Build cars without the ECU, park them, fit it later',
      '',
      '# Lessons',
      '- Map critical parts down to Tier 3',
      '- Keep buffer stock of single-source chips',
      '',
      '# Takeaway',
      '- In a shortage, decide fast, with numbers and promises in view'
    ];
    var at = AUTV.finder(L, 'aut-chip-shortage');
    var M = [['Sora SUV', 320000, 3000], ['Breeze', 180000, 5000], ['Mame kei', 40000, 2000]];
    var NEED = 0; M.forEach(function (m) { NEED += m[2]; });
    var SUPPLY = 6000, WEEKS = 8;
    var OPT = [['A · all to 60%', [1800, 3000, 1200]], ['B · margin first', [3000, 3000, 0]], ['C · margin + sold kei', [3000, 2600, 400]]];
    var PROF = OPT.map(function (o) { return o[1].reduce(function (s, n, i) { return s + n * M[i][1]; }, 0); });
    OPT.forEach(function (o) { if (o[1].reduce(function (s, n) { return s + n; }, 0) !== SUPPLY) throw new Error('aut-chip-shortage: data drifted'); });
    if (NEED !== 10000 || PROF[0] !== 1164e6 || PROF[1] !== 1500e6 || PROF[2] !== 1444e6) throw new Error('aut-chip-shortage: data drifted');
    var R = AUTV.reg();
    var html = R.card('aur1-inc', 16, 14, 372, 'Incident: chip supply',
      R.row('aur1-i0', 'Chips needed per week', 'aur1-iv0') + R.row('aur1-i1', 'Supply per week', 'aur1-iv1', 'aut-bad') +
      R.row('aur1-i2', 'Shortage lasts', 'aur1-iv2') + R.row('aur1-i3', 'Pipeline stock covers', 'aur1-iv3'), 'red');
    html += R.card('aur1-mod', 404, 14, 380, 'Models using the chip',
      '<div class="aut-row aut-key"><i>Model</i><b>profit/car · cars/wk</b></div>' +
      M.map(function (m, k) { return R.row('aur1-m' + k, m[0], 'aur1-mv' + k); }).join(''), 'gray');
    html += R.card('aur1-opt', 16, 196, 470, 'Who gets 6,000 chips? Profit per week',
      OPT.map(function (o, k) { return R.part('aur1-o' + k, bar('aur1-ob' + k, o[0], k === 2 ? 'green' : 'blue', 150, 70)); }).join('') +
      R.part('aur1-dec', '<div class="aut-cap">C: sold kei orders kept; ' + big(PROF[1] - PROF[2]) + ' a week less than B</div>'), 'gray');
    html += R.card('aur1-rec', 502, 196, 282, 'Recovery and lessons',
      '<div class="aut-chips">' + R.part('aur1-r0', 'Second source: 10 weeks', 'chip blue') + R.part('aur1-r1', 'Build without ECU, fit later', 'chip amber') +
      R.part('aur1-r2', 'Map parts to Tier 3', 'chip green') + R.part('aur1-r3', 'Buffer single-source chips', 'chip green') + '</div>', 'blue');
    html += R.moral('aur1-moral', 'In a shortage, decide fast, with numbers and promises in view');

    S.push(AUTV.lesson({
      level: 'pro', id: 'aut-chip-shortage', title: 'Incident: A Chip Shortage', pillar: 'Incident', file: 'chip-incident.md',
      tag: 'A fire at a Tier 2 chip maker forces an <b>allocation decision</b>: profit, promises and recovery, in numbers.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# Incident: A Chip Shortage', 'Fire at Kitaura Semiconductor, a Tier 2 chip maker'),
          say: 'Monday 07:00: a <b>fire</b> at Kitaura Semiconductor, a fictional Tier 2 chip maker. Hoshizora has no contract with it, but its Tier 1s do.' },
        { at: at('# Impact', '- One microcontroller sits in ECUs of all three models', '- Need 10,000 chips a week; supply 6,000 for 8 weeks'),
          say: 'One <b>microcontroller</b> from that plant sits in ECUs of all three models. Hoshizora needs 10,000 a week; for 8 weeks it can get only <b>6,000</b>.', wait: 4400 },
        { at: at('- Chips already in the pipeline cover 2 weeks'),
          say: 'Chips already at Tier 1s and in transit cover about <b>2 weeks</b>. The decision must be made now, not when the line stops.' },
        { at: at('# Who gets the chips? (profit per week)'),
          say: 'Each model needs one chip per car. Profit per car differs a lot: Sora SUV <b>¥320,000</b>, Breeze ¥180,000, Mame kei car ¥40,000.', wait: 4200 },
        { at: at('- A: cut every model to 60%: ¥1.164bn'),
          say: 'Option A: cut every model to 60%. Simple and fair-looking: <b>¥1.164bn</b> profit a week.' },
        { at: at('- B: margin first, no kei cars: ¥1.5bn'),
          say: 'Option B: chips to the highest margin first. <b>¥1.5bn</b> a week, but no kei cars at all: customers who already signed would wait two months.', wait: 4200 },
        { at: at('- C: margin first, but keep 400 sold kei cars a week: ¥1.444bn', '- Decision: C, to keep promises to customers and dealers'),
          say: 'Option C keeps the 400 kei cars a week already sold. <b>¥1.444bn</b>, only ¥56M less than B, and promises are kept. The board picks C.', wait: 4600 },
        { at: at('# Recovery', '- Qualify a second chip source: 10 weeks', '- Build cars without the ECU, park them, fit it later'),
          say: 'Recovery: qualify a <b>second chip source</b> (about 10 weeks of tests), and build some cars without the ECU, park them and fit it when chips arrive.', wait: 4400 },
        { at: at('# Lessons', '- Map critical parts down to Tier 3', '- Keep buffer stock of single-source chips'),
          say: 'Lessons: <b>map critical parts</b> down to Tier 3 before a crisis, and keep buffer stock of chips that have only one source.', wait: 4000 },
        { at: at('# Takeaway', '- In a shortage, decide fast, with numbers and promises in view'),
          say: 'Takeaway: in a shortage, <b>decide fast</b>, with the numbers and your promises to customers both in view.' }
      ],
      render: function (a, k) {
        var v = ['aur1-inc aur1-i0'];
        if (k >= 1) v.push('aur1-i1 aur1-i2');
        if (k >= 2) v.push('aur1-i3');
        if (k >= 3) v.push('aur1-mod aur1-m0 aur1-m1 aur1-m2');
        if (k >= 4) v.push('aur1-opt aur1-o0');
        if (k >= 5) v.push('aur1-o1');
        if (k >= 6) v.push('aur1-o2 aur1-dec');
        if (k >= 7) v.push('aur1-rec aur1-r0 aur1-r1');
        if (k >= 8) v.push('aur1-r2 aur1-r3');
        if (k === 9) v.push('aur1-moral');
        a.text('aur1-iv0', num(NEED)); a.text('aur1-iv1', num(SUPPLY)); a.text('aur1-iv2', WEEKS + ' weeks'); a.text('aur1-iv3', '2 weeks');
        M.forEach(function (m, i) { a.text('aur1-mv' + i, yen(m[1]) + ' · ' + num(m[2])); });
        PROF.forEach(function (p, i) {
          a.css('aur1-ob' + i + '-f', 'width', pct(p, PROF[1], 1));
          a.text('aur1-ob' + i + '-v', AUTV.ja ? big(p) : '¥' + (+(p / 1e9).toFixed(3)) + 'bn');
          tone(a, 'aur1-ob' + i + '-f', k >= 6 && i === 2 ? 'green' : k === 5 && i === 1 ? 'amber' : 'blue');
        });
        tone(a, 'aur1-inc', k >= 7 ? 'amber' : 'red');
        return v;
      }
    }));
  })();

  /* ======================= 2. Client Project: Warranty Analytics ======================= */
  (function () {
    var L = [
      '# Client Project: Warranty Analytics',
      'Kumo Seats, a Tier 1 in Aichi; car makers charge back seat warranty costs',
      '- Charge-backs: ¥1.2bn a year, and rising',
      '',
      '# As-is',
      '- Claims in an OEM portal, lots in the quality system, analysis in Excel',
      '- Finding the cause of a claim pattern takes about 90 days',
      '',
      '# Plan: 24 weeks',
      '- Discovery 4 · data platform 8 · early warning 8 · rollout 4',
      '- Ways of working: nemawashi before each steering meeting, ringi for the budget',
      '- Documents in Japanese and English',
      '',
      '# What the data showed',
      '- Join claims to production lots by VIN and seat serial',
      '- Seat heater faults: 70% from one supplier’s heater mats',
      '- Early warning: claims per 1,000 above the limit → alert',
      '- Time to find a cause: 90 days → 30 days',
      '',
      '# Results',
      '- Charge-backs down 25%: ¥300M a year',
      '- Project cost ¥150M: payback in 6 months',
      '',
      '# Takeaway',
      '- Link data to lots, agree how to share it, and act early'
    ];
    var at = AUTV.finder(L, 'aut-client-warranty');
    var CB = 1.2e9, SAVE = CB * 0.25, COST = 150e6, PAYBACK = COST / SAVE * 12;
    var PH = [['Discovery', 4, 'gray'], ['Data platform', 8, 'blue'], ['Early warning', 8, 'purple'], ['Rollout', 4, 'green']];
    var WEEKS = 0, START = []; PH.forEach(function (p) { START.push(WEEKS); WEEKS += p[1]; });
    if (SAVE !== 300e6 || PAYBACK !== 6 || WEEKS !== 24) throw new Error('aut-client-warranty: data drifted');
    var R = AUTV.reg();
    var html = R.card('aur2-cl', 16, 14, 372, 'Client: Kumo Seats (Tier 1)',
      '<div class="aut-row aut-bad"><i>Warranty charge-backs</i><b>' + big(CB) + ' / yr</b></div>' +
      R.part('aur2-as', '<div class="aut-chips"><span class="chip gray">OEM claim portal</span><span class="chip gray">Quality system</span><span class="chip gray">Excel</span></div>' +
        '<div class="aut-row"><i>Time to find a cause</i><b id="aur2-ttv"></b></div>'), 'red');
    html += R.card('aur2-plan', 404, 14, 380, 'Plan: ' + WEEKS + ' weeks',
      PH.map(function (p, k) {
        return '<div class="aur2-row"><span>' + p[0] + '</span><div class="aur2-tr"><i class="aur2-seg ' + p[2] + '" style="left:' + pct(START[k], WEEKS, 2) +
          ';width:' + pct(p[1], WEEKS, 2) + '"></i></div><b>' + p[1] + ' wks</b></div>';
      }).join(''), 'blue');
    html += R.card('aur2-jp', 404, 160, 380, 'Working in Japan',
      '<div class="aut-chips"><span class="chip purple">根回し nemawashi: agree before the meeting</span><span class="chip purple">稟議 ringi: written approval</span><span class="chip blue">Japanese + English documents</span></div>', 'purple');
    html += R.card('aur2-dt', 16, 160, 372, 'What the data showed',
      R.row('aur2-d0', 'Claims joined to lots', 'aur2-dv0') +
      R.row('aur2-d1', 'Heater faults from one mat supplier', 'aur2-dv1', 'aut-bad') +
      R.row('aur2-d2', 'Early warning alert', 'aur2-dv2'), 'amber');
    html += R.card('aur2-res', 16, 290, 372, 'Results',
      R.row('aur2-r0', 'Charge-backs saved', 'aur2-rv0', 'aut-good') + R.row('aur2-r1', 'Project cost · payback', 'aur2-rv1', 'aut-key'), 'green');
    html += R.moral('aur2-moral', 'Link data to lots, agree how to share it, and act early');

    S.push(AUTV.lesson({
      level: 'pro', id: 'aut-client-warranty', title: 'Client Project: Warranty Analytics', pillar: 'Client project', file: 'client-project.md',
      tag: 'A Tier 1 cuts warranty <b>charge-backs</b> by linking claims to production lots, run the Japanese way.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# Client Project: Warranty Analytics', 'Kumo Seats, a Tier 1 in Aichi; car makers charge back seat warranty costs', '- Charge-backs: ¥1.2bn a year, and rising'),
          say: 'Your client: Kumo Seats, a fictional Tier 1 in Aichi. When seats fail under warranty, car makers <b>charge back</b> the cost: <b>¥1.2bn</b> a year, and rising.', wait: 4400 },
        { at: at('# As-is', '- Claims in an OEM portal, lots in the quality system, analysis in Excel', '- Finding the cause of a claim pattern takes about 90 days'),
          say: 'Today, claims sit in each OEM’s portal, lot data in the quality system, analysis in Excel. Finding the cause of a pattern takes about <b>90 days</b>.', wait: 4400 },
        { at: at('# Plan: 24 weeks', '- Discovery 4 · data platform 8 · early warning 8 · rollout 4'),
          say: 'The plan: <b>24 weeks</b> in four phases. Discovery, a small data platform, an early-warning model, then rollout to all plants.' },
        { at: at('- Ways of working: nemawashi before each steering meeting, ringi for the budget', '- Documents in Japanese and English'),
          say: 'In Japan, decisions are prepared before meetings: <b>nemawashi</b>, one-to-one talks with each stakeholder. The budget goes through <b>ringi</b>, a written approval circulated for stamps.', wait: 4600 },
        { at: at('# What the data showed', '- Join claims to production lots by VIN and seat serial'),
          say: 'The team joins each claim to the seat’s <b>production lot</b>, using the VIN and the seat serial number.' },
        { at: at('- Seat heater faults: 70% from one supplier’s heater mats'),
          say: 'A pattern appears: <b>70%</b> of seat heater faults come from heater mats of one sub-supplier, from two months of production.' },
        { at: at('- Early warning: claims per 1,000 above the limit → alert', '- Time to find a cause: 90 days → 30 days'),
          say: 'An <b>early warning</b> rule alerts when claims per 1,000 seats pass a limit. Time to find a cause drops from 90 to <b>30 days</b>.', wait: 4200 },
        { at: at('# Results', '- Charge-backs down 25%: ¥300M a year'),
          say: 'Faster fixes mean fewer bad seats in the field: charge-backs fall <b>25%</b>, ¥300M a year.' },
        { at: at('- Project cost ¥150M: payback in 6 months'),
          say: 'The project cost ¥150M, so it paid back in <b>6 months</b>. Kumo now asks for the same at its other product lines.' },
        { at: at('# Takeaway', '- Link data to lots, agree how to share it, and act early'),
          say: 'Takeaway: <b>link data to lots</b>, agree with the car makers how data is shared, and act early.' }
      ],
      render: function (a, k) {
        var v = ['aur2-cl'];
        if (k >= 1) v.push('aur2-as');
        if (k >= 2) v.push('aur2-plan');
        if (k >= 3) v.push('aur2-jp');
        if (k >= 4) v.push('aur2-dt aur2-d0');
        if (k >= 5) v.push('aur2-d1');
        if (k >= 6) v.push('aur2-d2');
        if (k >= 7) v.push('aur2-res aur2-r0');
        if (k >= 8) v.push('aur2-r1');
        if (k === 9) v.push('aur2-moral');
        a.text('aur2-ttv', k >= 6 ? '90 → 30 days' : '90 days');
        a.text('aur2-dv0', 'VIN + serial');
        a.text('aur2-dv1', '70%');
        a.text('aur2-dv2', 'per 1,000 > limit');
        a.text('aur2-rv0', big(SAVE) + ' / yr');
        a.text('aur2-rv1', big(COST) + ' · ' + PAYBACK + ' months');
        return v;
      }
    }));
  })();

  /* ======================= 3. The Japan Market ======================= */
  (function () {
    var L = [
      '# The Japan Market',
      'Nordvik, a European EV maker, plans to enter Japan',
      '',
      '# Size and mix',
      '- Roughly 4.5 million new vehicles a year (rounded)',
      '- Kei cars: over a third of new vehicle sales',
      '- Hybrids are very popular; full EVs are still a small share',
      '',
      '# Kei cars (軽自動車)',
      '- Engine up to 660 cc; at most 3.4 m long, 1.48 m wide, 2.0 m tall',
      '- Lower taxes and yellow number plates',
      '',
      '# Shaken (車検): the road-worthiness inspection',
      '- New passenger car: first after 3 years, then every 2 years',
      '- A car kept 13 years: 6 inspections, each a visit to the workshop',
      '',
      '# Keiretsu and dealers',
      '- Long supplier relationships around each car maker',
      '- Dealers usually sell one brand and expect high service',
      '',
      '# What Nordvik must get right',
      '- Right-hand drive; narrow enough for tower car parks',
      '- CHAdeMO fast charging, Japanese manuals, a service network',
      '',
      '# Takeaway',
      '- Japan rewards small, reliable cars and long service relationships'
    ];
    var at = AUTV.finder(L, 'aut-japan-market'), JA = AUTV.ja;
    var YEARS = 13, FIRST = 3, EVERY = 2, SHAKEN = [];
    for (var y = FIRST; y <= YEARS; y += EVERY) SHAKEN.push(y);
    var MARKET = 4.5e6, KEI = 1.6e6;
    if (SHAKEN.length !== 6 || SHAKEN[5] !== 13 || KEI / MARKET <= 1 / 3) throw new Error('aut-japan-market: data drifted');
    var R = AUTV.reg();
    var html = R.card('aur3-mk', 16, 14, 372, 'New vehicles a year (rounded, illustrative)',
      '<div class="aut-stack"><i class="amber" id="aur3-s0"></i><i class="blue" id="aur3-s1"></i></div>' +
      '<div class="aut1-legend"><span>' + AUTV.sq('amber') + 'Kei cars, over a third</span><span>' + AUTV.sq('blue') + 'Other cars and trucks</span></div>' +
      R.row('aur3-m0', 'Total', 'aur3-mv0', 'aut-key') +
      R.part('aur3-pw', '<div class="aut-chips"><span class="chip green">Hybrids: very popular</span><span class="chip gray">Full EVs: small share</span></div>'), 'gray');
    html += R.card('aur3-kei', 404, 14, 380, 'Kei car rules (軽自動車)',
      '<div class="aur3-dim"><span>660 cc</span><span>3.4 m</span><span>1.48 m</span><span>2.0 m</span></div>' +
      '<div class="aur3-dl"><span>engine</span><span>length</span><span>width</span><span>height</span></div>' +
      R.part('aur3-kp', '<div class="aut-chips"><span class="chip amber">Lower taxes</span><span class="chip amber">Yellow plates</span></div>'), 'amber');
    html += R.card('aur3-sk', 16, 196, 372, 'Shaken (車検) over 13 years',
      '<div class="aur3-yrs">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(function (n) {
        return '<span class="' + (SHAKEN.indexOf(n) >= 0 ? 'on' : '') + '">' + n + '</span>';
      }).join('') + '</div>' +
      '<div class="aut-row aut-key"><i>Inspections</i><b>' + SHAKEN.length + ' visits</b></div>', 'green');
    html += R.card('aur3-ke', 16, 300, 372, 'Keiretsu and dealers',
      '<div class="aut-chips"><span class="chip purple">Long supplier ties</span><span class="chip purple">One brand per dealer</span><span class="chip purple">High service</span></div>', 'purple');
    html += R.card('aur3-nv', 404, 166, 380, 'Nordvik’s entry checklist',
      '<div class="aut-chips"><span class="chip blue">Right-hand drive</span><span class="chip blue">Fits tower car parks</span>' +
      '<span class="chip blue">CHAdeMO charging</span><span class="chip blue">Japanese manuals</span><span class="chip blue">Service network</span></div>', 'blue');
    html += R.moral('aur3-moral', 'Japan rewards small, reliable cars and long service relationships');

    S.push(AUTV.lesson({
      level: 'pro', id: 'aut-japan-market', title: 'The Japan Market', pillar: 'Japan', file: 'japan-market.md',
      tag: 'Japan has its own rules: <b>kei cars</b>, the <b>shaken</b> inspection, keiretsu and loyal dealers.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# The Japan Market', 'Nordvik, a European EV maker, plans to enter Japan'),
          say: 'Nordvik, a fictional European EV maker, asks you to brief them on <b>the Japan market</b> before they enter.' },
        { at: at('# Size and mix', '- Roughly 4.5 million new vehicles a year (rounded)'),
          say: 'Japan sells roughly <b>4.5 million</b> new vehicles a year (a rounded figure), mostly from Japanese makers.' },
        { at: at('- Kei cars: over a third of new vehicle sales'),
          say: '<b>Kei cars</b>, small cars with their own rules, make up <b>over a third</b> of new vehicle sales.' },
        { at: at('# Kei cars (軽自動車)', '- Engine up to 660 cc; at most 3.4 m long, 1.48 m wide, 2.0 m tall', '- Lower taxes and yellow number plates'),
          say: 'A kei car has an engine of at most <b>660 cc</b> and is at most 3.4 m long, 1.48 m wide and 2.0 m tall. In return: lower taxes, and yellow number plates.', wait: 4600 },
        { at: at('- Hybrids are very popular; full EVs are still a small share'),
          say: 'By powertrain, <b>hybrids</b> are very popular, while full EVs are still a small share. Nordvik sells only EVs, so it starts in a niche.', wait: 4200 },
        { at: at('# Shaken (車検): the road-worthiness inspection', '- New passenger car: first after 3 years, then every 2 years', '- A car kept 13 years: 6 inspections, each a visit to the workshop'),
          say: '<b>Shaken</b> is the road-worthiness inspection: for a new passenger car, first after 3 years, then every 2. A car kept 13 years makes <b>6 workshop visits</b>.', wait: 4600 },
        { at: at('# Keiretsu and dealers', '- Long supplier relationships around each car maker', '- Dealers usually sell one brand and expect high service'),
          say: '<b>Keiretsu</b>: long supplier relationships around each maker. Dealers usually sell one brand, and customers expect very high service.', wait: 4200 },
        { at: at('# What Nordvik must get right', '- Right-hand drive; narrow enough for tower car parks'),
          say: 'Japan drives on the left, so cars need <b>right-hand drive</b>. Many city car parks are mechanical towers with tight width limits.', wait: 4000 },
        { at: at('- CHAdeMO fast charging, Japanese manuals, a service network'),
          say: 'Japan’s fast chargers use <b>CHAdeMO</b>. Manuals, apps and support must be in Japanese, and a service network must handle shaken.' },
        { at: at('# Takeaway', '- Japan rewards small, reliable cars and long service relationships'),
          say: 'Takeaway: Japan rewards <b>small, reliable cars</b> and long service relationships; a newcomer must plan for both.' }
      ],
      render: function (a, k) {
        var v = [];
        if (k >= 1) v.push('aur3-mk aur3-m0');
        if (k >= 3) v.push('aur3-kei aur3-kp');
        if (k >= 4) v.push('aur3-pw');
        if (k >= 5) v.push('aur3-sk');
        if (k >= 6) v.push('aur3-ke');
        if (k >= 7) v.push('aur3-nv');
        if (k === 9) v.push('aur3-moral');
        a.css('aur3-s0', 'width', k >= 2 ? pct(KEI, MARKET, 2) : '0%');
        a.css('aur3-s1', 'width', k >= 2 ? pct(MARKET - KEI, MARKET, 2) : '100%');
        a.text('aur3-mv0', JA ? '約450万台' : '≈ 4.5 million');
        return v;
      }
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aut-chip-shortage': {
      facts: [
        ['Allocation', 'Deciding which models and markets get scarce parts'],
        ['Single source', 'A part with only one qualified supplier'],
        ['Second source', 'Another qualified supplier; qualifying one takes weeks of tests'],
        ['Build shy', 'Building cars without a missing part, then fitting it later'],
        ['Multi-tier mapping', 'Knowing which Tier 2 and Tier 3 suppliers sit behind each part']
      ],
      pitfalls: [
        'Waiting until the line stops before deciding: pipeline stock is the only time you have.',
        'Optimising profit alone and breaking promises to customers who already signed.',
        'Buying chips from unknown brokers: counterfeit and quality risks.'
      ],
      uses: [
        'Crisis rooms with daily supply, allocation and customer updates.',
        'Supplier risk tools that map parts below Tier 1.',
        'Buffer stock policies for critical, single-source parts.'
      ],
      interview: [
        { q: 'You get 6,000 chips for demand of 10,000. How would you allocate them?', a: 'Rank by profit per chip, then protect commitments: sold orders, key fleet customers, safety. Here option C keeps sold kei orders and costs only ¥56M a week against pure margin.' },
        { q: 'Why did a Tier 2 fire stop an OEM that had no contract with it?', a: 'The OEM buys ECUs from Tier 1s, and those ECUs depend on the Tier 2 chip. Risk sits below the contracts the OEM can see.' }
      ]
    },
    'aut-client-warranty': {
      facts: [
        ['Charge-back', 'A car maker passes warranty costs back to the supplier that caused the fault'],
        ['Lot traceability', 'Linking each part to its production lot, date and line'],
        ['Early warning', 'A rule or model that flags rising claims before they become a crisis'],
        ['Nemawashi (根回し)', 'Talking to each stakeholder before a meeting so the decision is prepared'],
        ['Ringi (稟議)', 'A written proposal circulated for approval stamps']
      ],
      pitfalls: [
        'Starting with a model before the data can be joined: most of the work is linking claims to lots.',
        'Skipping nemawashi: a steering meeting then becomes the first time people hear the plan.',
        'Using OEM claim data without agreeing how it may be used.'
      ],
      uses: [
        'Supplier quality teams that track claims per 1,000 by part and lot.',
        'Joint OEM–supplier problem-solving on warranty patterns.',
        'Business cases that compare project cost with yearly savings.'
      ],
      interview: [
        { q: 'Charge-backs are ¥1.2bn a year and drop 25%. The project cost ¥150M. What is the payback?', a: '25% is ¥300M a year, so ¥150M pays back in 6 months.' },
        { q: 'How would you prepare a steering meeting at a Japanese client?', a: 'Meet key people one by one first (nemawashi), send a short Japanese and English summary in advance, and use the meeting to confirm, not to surprise.' }
      ]
    },
    'aut-japan-market': {
      facts: [
        ['Kei car (軽自動車)', 'Up to 660 cc and 3.4 × 1.48 × 2.0 m; lower taxes, yellow plates'],
        ['Shaken (車検)', 'Road-worthiness inspection: new passenger car after 3 years, then every 2'],
        ['Keiretsu (系列)', 'A group of companies with long ties around a central maker'],
        ['CHAdeMO', 'The DC fast-charging standard developed in Japan'],
        ['MLIT (国土交通省)', 'The ministry in charge of vehicle approval and recalls']
      ],
      pitfalls: [
        'Bringing a car that is too wide for tower car parks or narrow streets.',
        'Underestimating after-sales: customers expect shaken, service and quick parts.',
        'Translating manuals late: Japanese documents and support are expected from day one.'
      ],
      uses: [
        'Market entry plans for foreign car and EV makers.',
        'Dealer network and service planning around shaken cycles.',
        'Product planning for kei car and hybrid segments.'
      ],
      interview: [
        { q: 'How many shaken inspections does a new car kept 13 years have?', a: 'Six: at years 3, 5, 7, 9, 11 and 13. Each is a chance for the dealer to keep the customer.' },
        { q: 'What makes a car a kei car?', a: 'An engine of at most 660 cc and size of at most 3.4 m long, 1.48 m wide and 2.0 m tall. In return it gets lower taxes.' }
      ]
    }
  });
})();
