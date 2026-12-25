/* Automotive track — Advanced (level 'adv'): regulations, risks, digital and AI.
 * Safety, cybersecurity and recalls; EV economics; software-defined vehicles and AI.
 * Same conventions as core.js: helpers from window.AUTV (core.js loads first), notes lines found by exact
 * text, every step paints its full end state, numbers from fixed data with checks that throw.
 * CSS: shared aut-* classes in core.css; this level's classes aua*- in advanced.css.
 * People, companies and figures are fictional examples; prices are example prices. */
(function () {
  'use strict';
  var AUTV = window.AUTV;
  var yen = AUTV.yen, big = AUTV.big, num = AUTV.num, pct = AUTV.pct, tone = AUTV.tone, bar = AUTV.bar, svg = AUTV.svg;
  var S = [];

  /* ======================= 1. Safety, Cybersecurity and Recalls ======================= */
  (function () {
    var L = [
      '# Safety, Cybersecurity and Recalls',
      'Hoshizora adds lane-keeping and over-the-air updates to the Breeze',
      '',
      '# Type approval',
      '- A car type is approved before sale; in Japan by MLIT',
      '',
      '# Functional safety: ISO 26262',
      '- Rate each hazard: severity, exposure, controllability',
      '- Unwanted steering at highway speed: S3, E4, C3 → ASIL D',
      '- ASIL A (lowest) to D (highest) sets how strict the work is',
      '- A radio crash is not a safety hazard: QM, normal quality',
      '',
      '# Cybersecurity and software updates',
      '- UN R155: a certified cybersecurity management system',
      '- UN R156: a managed software update process, including OTA',
      '- The EU and Japan began applying both to new car types in 2022',
      '',
      '# A defect in 80,000 cars',
      '- Recall at the dealer: ¥25,000 per car = ¥2bn',
      '- Fix over the air: about ¥1,500 per car = ¥120M',
      '- Still a recall, reported to the regulator',
      '',
      '# Takeaway',
      '- Safety and security are designed in, proven, and kept up for life'
    ];
    var at = AUTV.finder(L, 'aut-safety-cyber');
    var CARS = 80000, DEALER = 25000, OTA = 1500, C1 = CARS * DEALER, C2 = CARS * OTA;
    if (C1 !== 2e9 || C2 !== 120e6 || Math.round((1 - C2 / C1) * 100) !== 94) throw new Error('aut-safety-cyber: data drifted');
    var R = AUTV.reg();
    var ASIL = [['QM', 'normal quality'], ['A', 'more checks'], ['B', 'more tests'], ['C', 'strict process'], ['D', 'strictest']];
    var html = R.card('aua1-ta', 16, 14, 372, 'Type approval',
      '<div class="aut-txt">A new car type is tested and approved <b>before sale</b>; in Japan by <b>MLIT</b>. Each car built must match it.</div>', 'gray');
    html += R.card('aua1-hz', 16, 124, 372, 'Hazard: unwanted steering at highway speed',
      R.row('aua1-h0', 'Severity', 'aua1-hv0') + R.row('aua1-h1', 'Exposure', 'aua1-hv1') + R.row('aua1-h2', 'Controllability', 'aua1-hv2') +
      R.row('aua1-h3', 'Result', 'aua1-hv3', 'aut-bad'), 'amber');
    html += R.card('aua1-as', 16, 124, 372, 'ASIL: how strict the work must be',
      ASIL.map(function (s, k) { return bar('aua1-a' + k, s[0], k === 0 ? 'gray' : k < 3 ? 'amber' : 'red', 36, 120); }).join(''), 'gray');
    html += R.card('aua1-un', 404, 14, 380, 'UN rules for connected cars',
      R.part('aua1-u0', '<div class="aut-row"><i>R155</i><b>cybersecurity system</b></div>') +
      R.part('aua1-u1', '<div class="aut-row"><i>R156</i><b>software updates, OTA</b></div>') +
      R.part('aua1-u2', '<div class="aut-cap">EU and Japan: new car types from 2022</div>'), 'blue');
    html += R.card('aua1-rc', 404, 150, 380, 'A defect in ' + num(CARS) + ' cars',
      R.part('aua1-c0', bar('aua1-cb0', 'At the dealer', 'red', 100, 110)) + R.part('aua1-c1', bar('aua1-cb1', 'Over the air', 'green', 100, 110)) +
      R.row('aua1-c2', 'Saving', 'aua1-cv2', 'aut-good') +
      R.part('aua1-c3', '<div class="aut-cap">still a recall, reported to the regulator</div>'), 'gray');
    html += R.moral('aua1-moral', 'Safety and security are designed in, proven, and kept up for life');

    S.push(AUTV.lesson({
      level: 'adv', id: 'aut-safety-cyber', title: 'Safety, Cybersecurity and Recalls', pillar: 'Regulation', file: 'safety-cyber.md',
      tag: 'Safety (<b>ISO 26262</b>) and security (<b>UN R155/R156</b>) are planned in; a recall shows what failure costs.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# Safety, Cybersecurity and Recalls', 'Hoshizora adds lane-keeping and over-the-air updates to the Breeze'),
          say: 'Hoshizora adds <b>lane-keeping</b> and <b>over-the-air (OTA) updates</b> to the Breeze. Both touch safety and security rules.' },
        { at: at('# Type approval', '- A car type is approved before sale; in Japan by MLIT'),
          say: 'A new car type must be <b>approved before sale</b>. In Japan this is done by MLIT, the Ministry of Land, Infrastructure, Transport and Tourism.', wait: 4000 },
        { at: at('# Functional safety: ISO 26262', '- Rate each hazard: severity, exposure, controllability'),
          say: '<b>ISO 26262</b> covers functional safety of electronics. Each hazard is rated for <b>severity</b>, <b>exposure</b> and <b>controllability</b>.', wait: 4000 },
        { at: at('- Unwanted steering at highway speed: S3, E4, C3 → ASIL D'),
          say: 'Unwanted steering at highway speed: could kill (S3), happens on every highway drive (E4), hard for a driver to control (C3). The result: <b>ASIL D</b>.', wait: 4400 },
        { at: at('- ASIL A (lowest) to D (highest) sets how strict the work is', '- A radio crash is not a safety hazard: QM, normal quality'),
          say: 'The ASIL sets how strict design, tests and reviews must be, from <b>A</b> to <b>D</b>. A radio crash is not a safety hazard: <b>QM</b>, normal quality management.', wait: 4400 },
        { at: at('# Cybersecurity and software updates', '- UN R155: a certified cybersecurity management system'),
          say: 'Connected cars can be attacked. <b>UN R155</b> requires a certified cybersecurity management system: risks, monitoring and response over the car’s life.', wait: 4200 },
        { at: at('- UN R156: a managed software update process, including OTA', '- The EU and Japan began applying both to new car types in 2022'),
          say: '<b>UN R156</b> requires a managed software update process, including OTA. The EU and Japan began applying both rules to new car types in <b>2022</b>.', wait: 4400 },
        { at: at('# A defect in 80,000 cars', '- Recall at the dealer: ¥25,000 per car = ¥2bn'),
          say: 'A software defect is found in <b>80,000 cars</b>. A dealer recall costs about ¥25,000 per car (labour, parts, letters): <b>¥2bn</b>.', wait: 4000 },
        { at: at('- Fix over the air: about ¥1,500 per car = ¥120M', '- Still a recall, reported to the regulator'),
          say: 'Fixed <b>over the air</b>: about ¥1,500 per car, <b>¥120M</b>, 94% less, and no dealer visit. It is still a recall and must be reported.', wait: 4400 },
        { at: at('# Takeaway', '- Safety and security are designed in, proven, and kept up for life'),
          say: 'Takeaway: safety and security are <b>designed in, proven</b>, and kept up for the whole life of the car.' }
      ],
      render: function (a, k) {
        var v = [];
        if (k >= 1) v.push('aua1-ta');
        if (k === 2 || k === 3) v.push('aua1-hz aua1-h0 aua1-h1 aua1-h2');
        if (k === 3) v.push('aua1-h3');
        if (k >= 4) v.push('aua1-as');
        if (k >= 5) v.push('aua1-un aua1-u0');
        if (k >= 6) v.push('aua1-u1 aua1-u2');
        if (k >= 7) v.push('aua1-rc aua1-c0');
        if (k >= 8) v.push('aua1-c1 aua1-c2 aua1-c3');
        if (k === 9) v.push('aua1-moral');
        a.text('aua1-hv0', 'S3 · life-threatening');
        a.text('aua1-hv1', 'E4 · very often');
        a.text('aua1-hv2', 'C3 · hard to control');
        a.text('aua1-hv3', 'ASIL D');
        ASIL.forEach(function (s, i) {
          a.css('aua1-a' + i + '-f', 'width', (20 + i * 20) + '%');
          a.text('aua1-a' + i + '-v', s[1]);
          if (k === 4 && (i === 0 || i === 4)) a.add('aua1-a' + i, 'aut-hot'); else a.rm('aua1-a' + i, 'aut-hot');
        });
        a.css('aua1-cb0-f', 'width', '100%'); a.text('aua1-cb0-v', big(C1));
        a.css('aua1-cb1-f', 'width', pct(C2, C1, 1)); a.text('aua1-cb1-v', big(C2));
        a.text('aua1-cv2', big(C1 - C2) + ' · 94%');
        return v;
      }
    }));
  })();

  /* ======================= 2. EV Economics ======================= */
  (function () {
    var L = [
      '# EV Economics: Battery, Cost and CO₂',
      'Breeze petrol vs Breeze EV (example figures)',
      '',
      '# Powertrain cost per car',
      '- Petrol: engine, gearbox, exhaust, tank ¥600,000',
      '- EV: battery 60 kWh × ¥15,000 = ¥900,000',
      '- EV: motor, inverter, charger ¥200,000',
      '- The EV costs ¥500,000 more to build',
      '',
      '# Running cost per km',
      '- Petrol: ¥176 per litre ÷ 16 km = ¥11',
      '- EV: ¥30 per kWh ÷ 6 km = ¥5',
      '- 10,000 km a year saves the driver ¥60,000',
      '- If the price gap is the same, payback takes 8.3 years',
      '',
      '# Battery prices fall',
      '- At ¥10,000 per kWh the gap is ¥200,000: payback 3.3 years',
      '',
      '# Fleet CO₂ average',
      '- 3 petrol cars at 130 g/km + 1 EV at 0 g/km = 97.5 g/km',
      '',
      '# Takeaway',
      '- The battery decides the EV business case'
    ];
    var at = AUTV.finder(L, 'aut-ev-economics');
    var ICE = 600000, KWH = 60, P1 = 15000, P2 = 10000, MOTOR = 200000;
    var BAT1 = KWH * P1, BAT2 = KWH * P2, EV1 = BAT1 + MOTOR, EV2 = BAT2 + MOTOR, GAP1 = EV1 - ICE, GAP2 = EV2 - ICE;
    var PKM = 176 / 16, EKM = 30 / 6, KM = 10000, SAVE = (PKM - EKM) * KM, PB1 = GAP1 / SAVE, PB2 = GAP2 / SAVE;
    var FLEET = [130, 130, 130, 0], AVG = FLEET.reduce(function (s, v) { return s + v; }, 0) / FLEET.length;
    if (BAT1 !== 900000 || GAP1 !== 500000 || GAP2 !== 200000 || PKM !== 11 || EKM !== 5 || SAVE !== 60000 ||
      Math.round(PB1 * 10) !== 83 || Math.round(PB2 * 10) !== 33 || AVG !== 97.5) throw new Error('aut-ev-economics: data drifted');
    var R = AUTV.reg();
    var html = R.card('aua2-pt', 16, 14, 470, 'Powertrain cost per car',
      R.part('aua2-b0', bar('aua2-bb0', 'Petrol', 'gray', 90, 92)) +
      R.part('aua2-b1', bar('aua2-bb1', 'EV battery', 'blue', 90, 92)) +
      R.part('aua2-b2', bar('aua2-bb2', 'EV motor etc.', 'purple', 90, 92)) +
      R.part('aua2-b3', bar('aua2-bb3', 'EV total', 'blue', 90, 92)) +
      R.row('aua2-gap', 'EV costs more by', 'aua2-gapv', 'aut-bad'), 'gray');
    html += R.card('aua2-run', 502, 14, 282, 'Running cost',
      R.row('aua2-r0', 'Petrol per km', 'aua2-rv0') + R.row('aua2-r1', 'EV per km', 'aua2-rv1', 'aut-good') +
      R.row('aua2-r2', 'Saving, 10,000 km', 'aua2-rv2') + R.row('aua2-r3', 'Payback', 'aua2-rv3', 'aut-key'), 'green');
    html += R.card('aua2-fall', 16, 222, 470, 'If battery prices fall',
      '<div class="aut-row"><i>' + yen(P1) + ' per kWh</i><b>gap ' + yen(GAP1) + ' · ' + PB1.toFixed(1) + ' yrs</b></div>' +
      '<div class="aut-row aut-good"><i>' + yen(P2) + ' per kWh</i><b>gap ' + yen(GAP2) + ' · ' + PB2.toFixed(1) + ' yrs</b></div>', 'blue');
    html += R.card('aua2-co2', 502, 222, 282, 'Fleet CO₂ (g/km)',
      '<div class="aua2-cars">' + FLEET.map(function (g, k) { return '<span class="' + (g ? 'gray' : 'green') + '">' + (g ? 'Petrol' : 'EV') + '<b>' + g + '</b></span>'; }).join('') + '</div>' +
      '<div class="aut-row aut-key"><i>Fleet average</i><b>' + AVG + '</b></div>', 'purple');
    html += R.moral('aua2-moral', 'The battery decides the EV business case');

    S.push(AUTV.lesson({
      level: 'adv', id: 'aut-ev-economics', title: 'EV Economics: Battery, Cost and CO₂', pillar: 'EV', file: 'ev-economics.md',
      tag: 'An EV costs more to build but less to run; the <b>battery price</b> decides how fast the gap closes.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# EV Economics: Battery, Cost and CO₂', 'Breeze petrol vs Breeze EV (example figures)'),
          say: 'Hoshizora plans an EV version of the Breeze. Compare the two with <b>example figures</b>: build cost, running cost, CO₂.' },
        { at: at('# Powertrain cost per car', '- Petrol: engine, gearbox, exhaust, tank ¥600,000'),
          say: 'The petrol powertrain (engine, gearbox, exhaust, tank) costs about <b>¥600,000</b> per car.' },
        { at: at('- EV: battery 60 kWh × ¥15,000 = ¥900,000'),
          say: 'The EV needs a <b>60 kWh battery</b>. At ¥15,000 per kWh, that alone is <b>¥900,000</b>.' },
        { at: at('- EV: motor, inverter, charger ¥200,000'),
          say: 'Add the electric motor, inverter and on-board charger: <b>¥200,000</b>. They are simpler than an engine, but not free.' },
        { at: at('- The EV costs ¥500,000 more to build'),
          say: 'So the EV costs <b>¥500,000 more</b> to build: more than twice the ¥180,000 profit on a petrol Breeze.' },
        { at: at('# Running cost per km', '- Petrol: ¥176 per litre ÷ 16 km = ¥11', '- EV: ¥30 per kWh ÷ 6 km = ¥5'),
          say: 'On the road it is the other way round: petrol at ¥176 a litre and 16 km/L is <b>¥11 per km</b>; home charging at ¥30 per kWh and 6 km/kWh is <b>¥5</b>.', wait: 4400 },
        { at: at('- 10,000 km a year saves the driver ¥60,000', '- If the price gap is the same, payback takes 8.3 years'),
          say: 'At 10,000 km a year the driver saves <b>¥60,000</b>. If the price gap is also ¥500,000, it takes <b>8.3 years</b> to pay back.', wait: 4200 },
        { at: at('# Battery prices fall', '- At ¥10,000 per kWh the gap is ¥200,000: payback 3.3 years'),
          say: 'Battery prices have been falling. At ¥10,000 per kWh, the gap shrinks to <b>¥200,000</b> and payback to <b>3.3 years</b>.', wait: 4000 },
        { at: at('# Fleet CO₂ average', '- 3 petrol cars at 130 g/km + 1 EV at 0 g/km = 97.5 g/km'),
          say: 'Many markets set targets on a maker’s <b>fleet average</b> CO₂ or fuel economy. One EV in four cars pulls 130 g/km down to <b>97.5</b> (tailpipe).', wait: 4400 },
        { at: at('# Takeaway', '- The battery decides the EV business case'),
          say: 'Takeaway: <b>the battery decides</b> the EV business case: its price, its size and how long it lasts.' }
      ],
      render: function (a, k) {
        var v = [];
        if (k >= 1) v.push('aua2-pt aua2-b0');
        if (k >= 2) v.push('aua2-b1');
        if (k >= 3) v.push('aua2-b2 aua2-b3');
        if (k >= 4) v.push('aua2-gap');
        if (k >= 5) v.push('aua2-run aua2-r0 aua2-r1');
        if (k >= 6) v.push('aua2-r2 aua2-r3');
        if (k >= 7) v.push('aua2-fall');
        if (k >= 8) v.push('aua2-co2');
        if (k === 9) v.push('aua2-moral');
        var cheap = k === 7, bat = cheap ? BAT2 : BAT1, ev = bat + MOTOR, MAX = EV1;
        [[ICE, 'aua2-bb0'], [bat, 'aua2-bb1'], [MOTOR, 'aua2-bb2'], [ev, 'aua2-bb3']].forEach(function (p) {
          a.css(p[1] + '-f', 'width', pct(p[0], MAX, 1)); a.text(p[1] + '-v', yen(p[0]));
        });
        a.text('aua2-gapv', yen(ev - ICE));
        a.text('aua2-rv0', yen(PKM));
        a.text('aua2-rv1', yen(EKM));
        a.text('aua2-rv2', yen(SAVE) + ' / yr');
        a.text('aua2-rv3', ((ev - ICE) / SAVE).toFixed(1) + ' yrs');
        return v;
      }
    }));
  })();

  /* ======================= 3. Software-Defined Vehicles and AI ======================= */
  (function () {
    var L = [
      '# Software-Defined Vehicles and AI',
      '',
      '# From many boxes to a few computers',
      '- Today the Breeze has 80 ECUs, each with its own software',
      '- Breeze NX plan: 1 central computer + 4 zone controllers',
      '- Wiring harness: 4 km → 2.5 km, lighter and cheaper',
      '',
      '# Over-the-air updates',
      '- Fix bugs and add features after the sale',
      '- Paid features: 500,000 cars × 10% × ¥12,000 a year = ¥600M',
      '',
      '# AI along the value chain',
      '- Design: simulation replaces some prototypes',
      '- Plant: cameras inspect paint and panel gaps',
      '- Inspectors catch 90% of paint defects; the model 98%',
      '- Defects that reach customers, per 10,000: 1,000 → 200',
      '- After-sales: predict failures from vehicle data',
      '- Driving: driver assistance (levels 0–5); most new cars are level 2 or below',
      '',
      '# Takeaway',
      '- Software and data become part of the product'
    ];
    var at = AUTV.finder(L, 'aut-sdv-ai');
    var ECU = 80, ZONES = 4, H1 = 4, H2 = 2.5, CARS = 500000, TAKE = 0.1, FEE = 12000, REV = CARS * TAKE * FEE;
    var HUMAN = 0.9, MODEL = 0.98, PER = 10000, ESC1 = Math.round(PER * (1 - HUMAN)), ESC2 = Math.round(PER * (1 - MODEL));
    if (REV !== 600e6 || ESC1 !== 1000 || ESC2 !== 200 || (H1 - H2) / H1 !== 0.375) throw new Error('aut-sdv-ai: data drifted');
    var R = AUTV.reg();
    var dots = ''; for (var d = 0; d < ECU; d++) dots += '<i></i>';
    var html = R.card('aua3-old', 16, 14, 372, 'Breeze today: ' + ECU + ' ECUs',
      '<div class="aua3-ecu">' + dots + '</div><div class="aut-cap">each box: its own supplier, its own software</div>', 'gray');
    html += R.card('aua3-new', 404, 14, 380, 'Breeze NX plan',
      '<div class="aua3-zone"><span>Zone FL</span><span>Zone FR</span><b>Central computer</b><span>Zone RL</span><span>Zone RR</span></div>' +
      R.row('aua3-hr', 'Wiring harness', 'aua3-hrv', 'aut-good'), 'blue');
    html += R.card('aua3-ota', 16, 190, 372, 'Over-the-air updates',
      '<div class="aut-chips"><span class="chip green">Fix bugs</span><span class="chip green">Add features</span><span class="chip blue">Sell features</span></div>' +
      R.part('aua3-rev', '<div class="aut-row"><i>Connected cars</i><b>' + num(CARS) + '</b></div>' +
        '<div class="aut-row"><i>Take rate</i><b>' + Math.round(TAKE * 100) + '%</b></div>' +
        '<div class="aut-row"><i>Fee per year</i><b>' + yen(FEE) + '</b></div>' +
        '<div class="aut-row aut-key"><i>Revenue per year</i><b>' + big(REV) + '</b></div>'), 'green');
    html += R.card('aua3-ai', 404, 190, 380, 'AI along the value chain',
      '<div class="aut-chips">' + R.part('aua3-x0', 'Design: simulation', 'chip purple') + R.part('aua3-x1', 'Plant: camera inspection', 'chip blue') +
      R.part('aua3-x2', 'After-sales: predict failures', 'chip green') + R.part('aua3-x3', 'Driving: assistance, L0–L5', 'chip amber') + '</div>' +
      R.part('aua3-ins', bar('aua3-i0', 'Inspectors', 'amber', 86, 108) + bar('aua3-i1', 'Camera model', 'green', 86, 108) +
        '<div class="aut-cap">defects reaching customers, per 10,000</div>'), 'gray');
    html += R.moral('aua3-moral', 'Software and data become part of the product');

    S.push(AUTV.lesson({
      level: 'adv', id: 'aut-sdv-ai', title: 'Software-Defined Vehicles and AI', pillar: 'Digital', file: 'sdv-ai.md',
      tag: 'Cars move from dozens of <b>ECUs</b> to a few computers updated <b>over the air</b>, and AI works along the whole chain.',
      lines: L, html: html, R: R,
      steps: [
        { at: at('# Software-Defined Vehicles and AI'),
          say: 'A <b>software-defined vehicle</b> gets many of its functions from software that can change after the car is sold.' },
        { at: at('# From many boxes to a few computers', '- Today the Breeze has 80 ECUs, each with its own software'),
          say: 'Today the Breeze has <b>80 ECUs</b>, small computers each bought with a part and running its supplier’s software. Changing one feature can touch many.', wait: 4200 },
        { at: at('- Breeze NX plan: 1 central computer + 4 zone controllers'),
          say: 'The next platform plans <b>one central computer</b> and <b>four zone controllers</b> that connect the sensors and motors in each corner.' },
        { at: at('- Wiring harness: 4 km → 2.5 km, lighter and cheaper'),
          say: 'Fewer boxes means less wiring: the harness drops from 4 km to <b>2.5 km</b>, lighter and easier to build.' },
        { at: at('# Over-the-air updates', '- Fix bugs and add features after the sale'),
          say: 'With one computer, <b>OTA updates</b> can fix bugs and add features while the car sits in the customer’s garage.' },
        { at: at('- Paid features: 500,000 cars × 10% × ¥12,000 a year = ¥600M'),
          say: 'Some features can be sold later. If 10% of 500,000 connected cars pay ¥12,000 a year: <b>¥600M</b> of yearly revenue.', wait: 4000 },
        { at: at('# AI along the value chain', '- Design: simulation replaces some prototypes', '- Plant: cameras inspect paint and panel gaps'),
          say: '<b>AI</b> works along the whole chain. In design, simulation replaces some physical prototypes; in the plant, cameras inspect paint and panel gaps.', wait: 4200 },
        { at: at('- Inspectors catch 90% of paint defects; the model 98%', '- Defects that reach customers, per 10,000: 1,000 → 200'),
          say: 'Inspectors catch 90% of paint defects; a trained camera model 98%. Per 10,000 defects, escapes fall from <b>1,000 to 200</b>.', wait: 4200 },
        { at: at('- After-sales: predict failures from vehicle data', '- Driving: driver assistance (levels 0–5); most new cars are level 2 or below'),
          say: 'After-sales models <b>predict failures</b> from vehicle data. Driver assistance is graded in levels 0–5; most new cars are <b>level 2 or below</b>, so the driver stays responsible.', wait: 4600 },
        { at: at('# Takeaway', '- Software and data become part of the product'),
          say: 'Takeaway: <b>software and data</b> become part of the product, and a car can improve after it is sold.' }
      ],
      render: function (a, k) {
        var v = [];
        if (k >= 1) v.push('aua3-old');
        if (k >= 2) v.push('aua3-new');
        if (k >= 3) v.push('aua3-hr');
        if (k >= 4) v.push('aua3-ota');
        if (k >= 5) v.push('aua3-rev');
        if (k >= 6) v.push('aua3-ai aua3-x0 aua3-x1');
        if (k >= 7) v.push('aua3-ins');
        if (k >= 8) v.push('aua3-x2 aua3-x3');
        if (k === 9) v.push('aua3-moral');
        tone(a, 'aua3-old', k >= 2 ? 'gray' : 'red');
        a.text('aua3-hrv', H1 + ' km → ' + H2 + ' km');
        a.css('aua3-i0-f', 'width', '100%'); a.text('aua3-i0-v', num(ESC1));
        a.css('aua3-i1-f', 'width', pct(ESC2, ESC1)); a.text('aua3-i1-v', num(ESC2));
        return v;
      }
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aut-safety-cyber': {
      facts: [
        ['Type approval', 'Approval of a vehicle type before sale; in Japan by MLIT (国土交通省)'],
        ['ISO 26262', 'Functional safety standard for road vehicle electrical and electronic systems'],
        ['ASIL', 'Automotive Safety Integrity Level, A (lowest) to D (highest); QM = no safety requirement'],
        ['UN R155', 'UN regulation on a cybersecurity management system (CSMS)'],
        ['UN R156', 'UN regulation on a software update management system (SUMS), including OTA']
      ],
      pitfalls: [
        'Treating cybersecurity as a one-off test: R155 expects monitoring and response for the life of the car.',
        'Shipping an OTA update without the same approvals as a dealer update.',
        'Thinking an OTA fix is not a recall: a safety defect fix must still be reported.'
      ],
      uses: [
        'Hazard analysis and risk assessment (HARA) at the start of every new feature.',
        'Security operations centres that watch connected fleets for attacks.',
        'OTA campaigns that fix software defects without a dealer visit.'
      ],
      interview: [
        { q: 'What decides the ASIL of a hazard?', a: 'Its severity, how often the driving situation occurs (exposure) and how well a driver could control it. S3, E4 and C3 together give ASIL D.' },
        { q: '80,000 cars: ¥25,000 per car at a dealer or ¥1,500 over the air. What is the saving?', a: '¥2bn − ¥120M = ¥1.88bn, about 94%. It is still a recall, but the customer does not need to visit a dealer.' }
      ]
    },
    'aut-ev-economics': {
      facts: [
        ['BEV', 'Battery electric vehicle: runs only on a battery'],
        ['HEV / PHEV', 'Hybrid / plug-in hybrid: engine plus electric motor (plug-in can charge from the grid)'],
        ['kWh', 'Unit of battery energy; pack cost is often quoted per kWh'],
        ['Fleet average', 'CO₂ or fuel economy averaged over all cars a maker sells'],
        ['Total cost of ownership (TCO)', 'Price plus running costs minus resale value, over the years of use']
      ],
      pitfalls: [
        'Comparing only the price tag and ignoring running costs and resale value.',
        'Assuming every driver charges cheaply at home: fast-charging prices are higher.',
        'Counting only tailpipe CO₂ and forgetting battery production and the power mix.'
      ],
      uses: [
        'Product planning: choosing battery size per model and market.',
        'Pricing and subsidies: closing the gap for buyers.',
        'Compliance planning: how many EVs and hybrids the fleet target needs.'
      ],
      interview: [
        { q: 'A 60 kWh pack at ¥15,000 per kWh plus ¥200,000 of motor and inverter replaces a ¥600,000 engine. What is the cost gap?', a: '¥900,000 + ¥200,000 − ¥600,000 = ¥500,000 per car.' },
        { q: 'Why does the fleet average matter to a maker?', a: 'Targets apply to the average of all cars sold, so each EV or hybrid lets the maker keep selling larger petrol cars and avoid penalties.' }
      ]
    },
    'aut-sdv-ai': {
      facts: [
        ['ECU', 'Electronic control unit: a small computer that controls one function'],
        ['Zonal architecture', 'Zone controllers by location, linked to a central computer'],
        ['OTA', 'Over-the-air: software updates sent over the mobile network'],
        ['SDV', 'Software-defined vehicle: features are mainly delivered and changed by software'],
        ['SAE levels 0–5', 'Levels of driving automation, from none (0) to full (5)']
      ],
      pitfalls: [
        'Charging for features customers think they already paid for: it harms trust.',
        'Training an inspection model on too few defect images: it misses rare defects.',
        'Treating level 2 assistance as self-driving: the driver must still watch the road.'
      ],
      uses: [
        'Central computing platforms in new vehicle generations.',
        'Camera and AI inspection in paint and body shops.',
        'Predictive maintenance alerts sent to owners and dealers.'
      ],
      interview: [
        { q: 'Why do car makers want fewer, bigger computers?', a: 'Less wiring and fewer boxes, and software can be updated in one place, which makes OTA updates and new features much easier.' },
        { q: 'Inspectors catch 90% of defects and a model 98%. How many escape per 10,000?', a: '1,000 with inspectors and 200 with the model: 80% fewer defects reach customers.' }
      ]
    }
  });
})();
