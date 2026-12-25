/* Manufacturing track — Advanced (level 'adv'): quality with SPC, Pareto and 5 Whys; maintenance from
 * breakdown to predictive (MTBF, MTTR, AI alerts); risk, traceability and recalls (supply, OT security,
 * safety, AI). Stage 800 x 450; notes panel; steps find note lines by exact text (MFG.finder, core.js).
 * Every number on stage comes from the data at the top of each lesson, with a check that throws if it drifts.
 * Classes and ids start with mfg3- (advanced.css). Laws and standards: general education, as of 2026,
 * not legal advice. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var MFG = window.MFG, tone = MFG.tone, moral = MFG.moral, num = MFG.num;
  var S = [];

  /* ======================= 1. Quality: SPC, Defects and 5 Whys ======================= */
  var spL = [
    '# Quality: SPC, Defects and 5 Whys',
    'Hole diameter on SB-100: target 10.00 mm',
    '',
    '# Control chart',
    '- Plot one measured part each hour',
    '- Limits = mean ± 3σ of the process: 9.94 to 10.06',
    '- Control limits come from the process, not the drawing',
    '- Inside the limits: common-cause variation, leave it alone',
    '- Outside (10.08): special cause, stop and investigate',
    '',
    '# Pareto of defects (100 parts)',
    '- Burrs 42, hole size 27: two causes, 69%',
    '',
    '# 5 Whys',
    '- Hole too big ← punch worn ← past its change interval',
    '- ← count kept on paper ← no system tracked tool life',
    '- Countermeasure: tool-life counter in the MES',
    '',
    '# Capability (spec 10.00 ± 0.10)',
    '- σ = 0.02: Cp = Cpk = 1.67 (centered)',
    '- If the mean drifts to 10.04: Cpk = 1.00',
    '',
    '# Standards',
    '- ISO 9001: quality management systems',
    '- IATF 16949: extra rules for automotive suppliers'
  ];
  var spAt = MFG.finder(spL, 'mfg-spc-quality');
  /* all values in 0.01 mm around 10.00 */
  var SIG = 2, UCL = 3 * SIG, LCL = -3 * SIG;
  var PTS = [1, -1, 2, 0, -2, 1, 3, 0, -1, 2, 8];
  var OUT = PTS.map(function (v, i) { return v > UCL || v < LCL ? i : -1; }).filter(function (i) { return i >= 0; });
  var DEF = [['Burrs', 42], ['Hole size', 27], ['Scratches', 18], ['Weld spatter', 9], ['Other', 4]];
  var DEF_TOTAL = DEF.reduce(function (s, d) { return s + d[1]; }, 0);
  var TOP2 = Math.round((DEF[0][1] + DEF[1][1]) / DEF_TOTAL * 100);
  /* capability in 0.001 mm */
  var USL = 10100, LSL = 9900, SD = 20, MU1 = 10000, MU2 = 10040;
  var CP = (USL - LSL) / (6 * SD), cpk = function (mu) { return Math.min(USL - mu, mu - LSL) / (3 * SD); };
  if (UCL !== 6 || OUT.join() !== '10' || DEF_TOTAL !== 100 || TOP2 !== 69 || CP.toFixed(2) !== '1.67' ||
      cpk(MU1).toFixed(2) !== '1.67' || cpk(MU2).toFixed(2) !== '1.00') throw new Error('mfg-spc-quality: data drifted');
  var cy = function (v) { return 80 - v * 7; }, cx = function (i) { return 34 + i * 34; };
  var spChart = '<svg width="440" height="160" viewBox="0 0 440 160" aria-hidden="true">' +
    '<line class="mfg3-cl" x1="20" y1="' + cy(0) + '" x2="392" y2="' + cy(0) + '"/>' +
    '<text class="mfg3-lbl" x="398" y="' + (cy(0) + 4) + '">10.00</text>' +
    '<g id="mfg3-sp-lim" class="hidden">' +
    '<line class="mfg3-lim" x1="20" y1="' + cy(UCL) + '" x2="392" y2="' + cy(UCL) + '"/>' +
    '<line class="mfg3-lim" x1="20" y1="' + cy(LCL) + '" x2="392" y2="' + cy(LCL) + '"/>' +
    '<text class="mfg3-lbl mfg3-red" x="398" y="' + (cy(UCL) + 4) + '">10.06</text>' +
    '<text class="mfg3-lbl mfg3-red" x="398" y="' + (cy(LCL) + 4) + '">9.94</text></g>' +
    PTS.slice(1).map(function (v, k) {
      return wire('mfg3-sp-s' + k, 'M' + cx(k) + ' ' + cy(PTS[k]) + ' L' + cx(k + 1) + ' ' + cy(v), { marker: 'none' });
    }).join('') +
    PTS.map(function (v, i) { return '<circle id="mfg3-sp-p' + i + '" class="mfg3-pt hidden" cx="' + cx(i) + '" cy="' + cy(v) + '" r="5"/>'; }).join('') +
    '</svg>';
  var WHYS = [
    ['1', 'Why too big? The punch was worn.'],
    ['2', 'Why worn? It ran past its change interval.'],
    ['3', 'Why missed? The shot count was kept on paper.'],
    ['4', 'Why paper? Nobody owned the count at shift change.'],
    ['5', 'Why? No system tracked tool life.']
  ];
  S.push({
    level: 'adv', id: 'mfg-spc-quality', title: 'Quality: SPC, Defects and 5 Whys', pillar: 'Quality', file: 'spc-quality.md',
    tag: 'React to <b>signals</b>, not noise, then ask “why?” until you reach a cause you can fix.',
    code: spL.join('\n'),
    html:
      I('mfg3-sp-chart', 20, 30, '<div class="hd">Hole diameter (mm), one part an hour</div>' + spChart, { w: 470, cls: 'card gray mfg3-chart hidden' }) +
      I('mfg3-sp-tag', 380, 46, 'Special cause', { cls: 'mfg-tag red hidden' }) +
      I('mfg3-sp-par', 510, 30, '<div class="hd">Defects in 100 rejected parts</div>' +
        DEF.map(function (d, k) { return MFG.bar('mfg3-sp-d' + k, d[0], k < 2 ? 'red' : 'gray', 96); }).join('') +
        '<div class="mfg-cap">Top 2 = ' + TOP2 + '%</div>', { w: 270, cls: 'card gray hidden' }) +
      I('mfg3-sp-why', 20, 30, '<div class="hd">5 Whys · hole too big</div>' +
        WHYS.map(function (w, k) { return '<div class="mfg3-why hidden" id="mfg3-sp-w' + k + '"><b>' + w[0] + '</b>' + w[1] + '</div>'; }).join('') +
        '<div class="mfg3-why mfg3-fix hidden" id="mfg3-sp-fix"><b>✓</b>Countermeasure: a tool-life counter in the MES warns before the limit.</div>',
        { w: 470, cls: 'card amber hidden' }) +
      I('mfg3-sp-cap', 510, 222, '<div class="hd">Capability · spec 10.00 ± 0.10</div>' +
        '<div class="field"><i>Cp</i><b>' + CP.toFixed(2) + '</b></div>' +
        '<div class="field"><i>Cpk, centered</i><b id="mfg3-sp-k">' + cpk(MU1).toFixed(2) + '</b></div>' +
        '<div class="field hidden" id="mfg3-sp-k2"><i>Cpk, mean 10.04</i><b>' + cpk(MU2).toFixed(2) + '</b></div>',
        { w: 270, cls: 'card blue hidden' }) +
      I('mfg3-sp-std', 20, 330, '<div class="mfg-chips"><span class="chip purple">ISO 9001 · quality management</span>' +
        '<span class="chip purple">IATF 16949 · automotive</span></div>', { w: 470, cls: 'hidden' }) +
      moral('mfg3-sp-moral', 'React to signals, not noise; fix the root cause, not the symptom'),
    steps: [
      { line: spAt('# Quality: SPC, Defects and 5 Whys', 'Hole diameter on SB-100: target 10.00 mm', '# Control chart', '- Plot one measured part each hour'),
        say: 'Line 3 punches a hole in every bracket, target <b>10.00 mm</b>. Each hour an operator measures a part and plots it: <b>statistical process control</b> (SPC).',
        run: function (a) { a.show('mfg3-sp-chart'); }, wait: 3600 },
      { line: spAt('- Limits = mean ± 3σ of the process: 9.94 to 10.06', '- Control limits come from the process, not the drawing'),
        say: 'Past data gives a mean of 10.00 and σ = 0.02 mm, so the <b>control limits</b> are ±3σ: 9.94 to 10.06. They describe the process, not the drawing tolerance.',
        run: function (a) { a.show('mfg3-sp-lim'); }, wait: 4000 },
      { line: spAt('- Inside the limits: common-cause variation, leave it alone'),
        say: 'Points wander inside the limits: <b>common-cause</b> variation, normal noise. Adjusting the machine for every point would make it worse.',
        run: function (a) {
          for (var i = 0; i < 10; i++) (function (i) {
            a.later(120 * i, function () { a.show('mfg3-sp-p' + i); if (i) a.draw('mfg3-sp-s' + (i - 1)); });
          })(i);
        }, wait: 3800 },
      { line: spAt('- Outside (10.08): special cause, stop and investigate'),
        say: 'Part 11 measures <b>10.08</b>, above the upper limit: a <b>special cause</b>. Stop, hold the suspect parts and investigate.',
        run: function (a) { a.draw('mfg3-sp-s9'); a.show('mfg3-sp-p10 mfg3-sp-tag'); a.add('mfg3-sp-p10', 'mfg3-out'); tone(a, 'mfg3-sp-chart', 'red'); }, wait: 3800 },
      { line: spAt('# Pareto of defects (100 parts)', '- Burrs 42, hole size 27: two causes, 69%'),
        say: 'The reject data agrees. Of 100 rejected parts, <b>burrs</b> (42) and <b>hole size</b> (27) make up 69%. A <b>Pareto</b> chart shows where to start.',
        run: function (a) {
          a.show('mfg3-sp-par');
          DEF.forEach(function (d, k) { a.css('mfg3-sp-d' + k + '-f', 'width', MFG.pct(d[1], DEF[0][1])); a.text('mfg3-sp-d' + k + '-v', String(d[1])); });
        }, wait: 4000 },
      { line: spAt('# 5 Whys', '- Hole too big ← punch worn ← past its change interval'),
        say: 'Now ask <b>why</b>, again and again. Hole too big → the punch was worn → it ran past its change interval.',
        run: function (a) { a.hide('mfg3-sp-chart mfg3-sp-tag'); a.show('mfg3-sp-why mfg3-sp-w0 mfg3-sp-w1'); }, wait: 3800 },
      { line: spAt('- ← count kept on paper ← no system tracked tool life', '- Countermeasure: tool-life counter in the MES'),
        say: 'The count was kept on paper, and no system tracked tool life. That is a cause you can fix: a <b>tool-life counter</b> in the MES. Then check it worked (PDCA).',
        run: function (a) {
          [2, 3, 4].forEach(function (k, j) { a.later(300 * j, function () { a.show('mfg3-sp-w' + k); }); });
          a.later(1000, function () { a.show('mfg3-sp-fix'); });
        }, wait: 4400 },
      { line: spAt('# Capability (spec 10.00 ± 0.10)', '- σ = 0.02: Cp = Cpk = 1.67 (centered)', '- If the mean drifts to 10.04: Cpk = 1.00'),
        say: 'Is the process <b>capable</b>? Spec ± 0.10 over 6σ (0.12) gives Cp = 1.67. If the mean drifts to 10.04, <b>Cpk</b> drops to 1.00. Many car makers ask for at least 1.33.',
        run: function (a) { a.show('mfg3-sp-cap'); a.later(900, function () { a.show('mfg3-sp-k2'); }); }, wait: 4600 },
      { line: spAt('# Standards', '- ISO 9001: quality management systems', '- IATF 16949: extra rules for automotive suppliers'),
        say: 'All of this sits in a <b>quality management system</b>. ISO 9001 is the general standard; car makers usually require <b>IATF 16949</b>, which adds automotive requirements on top.',
        run: function (a) { a.show('mfg3-sp-std'); }, wait: 4000 },
      { say: 'React to signals, not noise; fix the <b>root cause</b>, not the symptom.',
        run: function (a) { a.show('mfg3-sp-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Maintenance: From Breakdown to Predictive ======================= */
  var mtL = [
    '# Maintenance: From Breakdown to Predictive',
    'Press P-2 on Line 3',
    '',
    '# Strategies',
    '- Breakdown: run until it fails, then fix',
    '- Preventive: replace parts on a fixed schedule',
    '- Condition-based: act when a measurement crosses a limit',
    '- Predictive: forecast the failure from trends and models',
    '',
    '# Failure log, last 600 running hours',
    '- 4 failures, 8 h of repair in total',
    '- MTBF = 600 ÷ 4 = 150 h',
    '- MTTR = 8 ÷ 4 = 2 h',
    '- Availability = 150 ÷ (150 + 2) = 98.7%',
    '',
    '# AI and IIoT',
    '- Vibration sensor: alert on day 9, repair at a planned stop',
    '- 20 alerts, 14 real: precision 70%',
    '- Needs failure history, labels and human review',
    '',
    '# TPM',
    '- Operators clean, inspect and lubricate (autonomous maintenance)'
  ];
  var mtAt = MFG.finder(mtL, 'mfg-maintenance');
  var HOURS = 600, REP = [15, 25, 30, 10]; /* tenths of an hour */
  var NF = REP.length, REP_H = REP.reduce(function (s, r) { return s + r; }, 0) / 10;
  var MTBF = HOURS / NF, MTTR = REP_H / NF, AVL = Math.round(MTBF / (MTBF + MTTR) * 1000) / 10;
  var VIB = [21, 22, 21, 23, 24, 26, 29, 33, 38, 45], LIM = 35; /* mm/s × 10 */
  var ALERT_DAY = VIB.findIndex(function (v) { return v > LIM; }) + 1;
  var ALERTS = 20, REAL = 14, PREC = Math.round(REAL / ALERTS * 100);
  if (REP_H !== 8 || MTBF !== 150 || MTTR !== 2 || AVL !== 98.7 || ALERT_DAY !== 9 || PREC !== 70) throw new Error('mfg-maintenance: data drifted');
  var STRATS = [['Breakdown', 'Fix when it fails', 'red'], ['Preventive', 'Fixed schedule', 'amber'], ['Condition-based', 'Act at a limit', 'blue'], ['Predictive', 'Forecast the failure', 'green']];
  var tx = function (d) { return 30 + d * 40; }, ty = function (v) { return 90 - (v - 15) * 2.5; };
  var mtTrend = '<svg width="440" height="96" viewBox="0 0 440 96" aria-hidden="true">' +
    '<g id="mfg3-mt-lim" class="hidden"><line class="mfg3-lim" x1="20" y1="' + ty(LIM) + '" x2="420" y2="' + ty(LIM) + '"/>' +
    '<text class="mfg3-lbl mfg3-red" x="22" y="' + (ty(LIM) - 6) + '">limit 3.5 mm/s</text></g>' +
    VIB.slice(1).map(function (v, k) { return wire('mfg3-mt-s' + k, 'M' + tx(k) + ' ' + ty(VIB[k]) + ' L' + tx(k + 1) + ' ' + ty(v), { marker: 'none' }); }).join('') +
    VIB.map(function (v, d) { return '<circle id="mfg3-mt-p' + d + '" class="mfg3-pt hidden" cx="' + tx(d) + '" cy="' + ty(v) + '" r="4"/>'; }).join('') +
    '</svg>';
  S.push({
    level: 'adv', id: 'mfg-maintenance', title: 'Maintenance: From Breakdown to Predictive', pillar: 'Reliability', file: 'maintenance.md',
    tag: 'Measure <b>MTBF</b> and <b>MTTR</b>, then move from fixing breakdowns to predicting them, with people in the loop.',
    code: mtL.join('\n'),
    html:
      I('mfg3-mt-lad', 20, 30, '<div class="hd">Maintenance strategies</div>' +
        STRATS.map(function (s, k) { return '<div class="field ' + s[2] + ' hidden" id="mfg3-mt-r' + k + '"><i>' + s[0] + '</i><b>' + s[1] + '</b></div>'; }).join(''),
        { w: 360, cls: 'card gray mfg3-lad hidden' }) +
      I('mfg3-mt-log', 400, 30, '<div class="hd">Press P-2 · 600 running hours</div>' +
        '<div class="mfg-tbl mfg3-log"><div class="mfg-th">Failure</div>' + REP.map(function (r, k) { return '<div class="mfg-th">#' + (k + 1) + '</div>'; }).join('') +
        '<div class="mfg-rh">Repair (h)</div>' + REP.map(function (r) { return '<div>' + (r / 10) + '</div>'; }).join('') + '</div>' +
        '<div class="field hidden" id="mfg3-mt-f0"><i>MTBF = 600 ÷ 4</i><b>' + MTBF + ' h</b></div>' +
        '<div class="field hidden" id="mfg3-mt-f1"><i>MTTR = 8 ÷ 4</i><b>' + MTTR + ' h</b></div>' +
        '<div class="field hidden" id="mfg3-mt-f2"><i>Availability</i><b>' + AVL + '%</b></div>',
        { w: 380, cls: 'card gray hidden' }) +
      I('mfg3-mt-trend', 20, 240, '<div class="hd">Vibration of P-2, day 1–10</div>' + mtTrend, { w: 470, cls: 'card gray mfg3-trend hidden' }) +
      I('mfg3-mt-alert', 300, 252, 'Alert: day 9', { cls: 'mfg-tag red hidden' }) +
      I('mfg3-mt-ai', 510, 248, '<div class="hd">Model alerts</div>' +
        '<div class="field"><i>Alerts</i><b>' + ALERTS + '</b></div><div class="field"><i>Real problems</i><b>' + REAL + '</b></div>' +
        '<div class="field"><i>Precision</i><b>' + PREC + '%</b></div>', { w: 270, cls: 'card purple hidden' }) +
      I('mfg3-mt-tpm', 510, 248, '<div class="hd">TPM</div><div class="mfg-chips"><span class="chip green">Clean</span>' +
        '<span class="chip green">Inspect</span><span class="chip green">Lubricate</span><span class="chip green">Tighten</span></div>' +
        '<div class="mfg-cap">Operators care for their own machine</div>', { w: 270, cls: 'card green hidden' }) +
      moral('mfg3-mt-moral', 'Measure MTBF and MTTR, then move from fixing to predicting'),
    steps: [
      { line: mtAt('# Maintenance: From Breakdown to Predictive', 'Press P-2 on Line 3', '# Strategies', '- Breakdown: run until it fails, then fix'),
        say: 'Press P-2 runs until it breaks, then maintenance fixes it. <b>Breakdown maintenance</b> looks cheap, but every failure is an unplanned stop of Line 3.',
        run: function (a) { a.show('mfg3-mt-lad mfg3-mt-r0'); a.add('mfg3-mt-r0', 'mfg3-on'); }, wait: 3800 },
      { line: mtAt('# Failure log, last 600 running hours', '- 4 failures, 8 h of repair in total'),
        say: 'The log for the last <b>600 running hours</b>: 4 failures and 8 hours of repair in total.',
        run: function (a) { a.show('mfg3-mt-log'); }, wait: 3200 },
      { line: mtAt('- MTBF = 600 ÷ 4 = 150 h', '- MTTR = 8 ÷ 4 = 2 h', '- Availability = 150 ÷ (150 + 2) = 98.7%'),
        say: '<b>MTBF</b> = 600 ÷ 4 = 150 h between failures. <b>MTTR</b> = 8 ÷ 4 = 2 h to repair. Availability from failures alone: 150 ÷ 152 = 98.7%.',
        run: function (a) { a.show('mfg3-mt-f0'); a.later(400, function () { a.show('mfg3-mt-f1'); }); a.later(800, function () { a.show('mfg3-mt-f2'); }); }, wait: 4400 },
      { line: mtAt('- Preventive: replace parts on a fixed schedule'),
        say: 'One step up: <b>preventive</b> maintenance replaces parts on a calendar or hour count. Fewer surprises, but some good parts are thrown away early.',
        run: function (a) { a.show('mfg3-mt-r1'); a.rm('mfg3-mt-r0', 'mfg3-on'); a.add('mfg3-mt-r1', 'mfg3-on'); }, wait: 3800 },
      { line: mtAt('- Condition-based: act when a measurement crosses a limit'),
        say: '<b>Condition-based</b>: a vibration sensor watches the press, and the team acts when the reading crosses a limit.',
        run: function (a) { a.show('mfg3-mt-r2 mfg3-mt-trend mfg3-mt-lim'); a.rm('mfg3-mt-r1', 'mfg3-on'); a.add('mfg3-mt-r2', 'mfg3-on'); }, wait: 3600 },
      { line: mtAt('# AI and IIoT', '- Vibration sensor: alert on day 9, repair at a planned stop'),
        say: 'Vibration creeps up and crosses the limit on <b>day 9</b>. The repair moves to a planned stop instead of a breakdown in the middle of a shift.',
        run: function (a) {
          VIB.forEach(function (v, d) { a.later(110 * d, function () { a.show('mfg3-mt-p' + d); if (d) a.draw('mfg3-mt-s' + (d - 1)); }); });
          a.later(1200, function () { a.show('mfg3-mt-alert'); a.add('mfg3-mt-p8 mfg3-mt-p9', 'mfg3-out'); });
        }, wait: 4200 },
      { line: mtAt('- Predictive: forecast the failure from trends and models'),
        say: '<b>Predictive</b> maintenance goes further: a model learns from trends and past failures to forecast when a part will fail.',
        run: function (a) { a.show('mfg3-mt-r3'); a.rm('mfg3-mt-r2', 'mfg3-on'); a.add('mfg3-mt-r3', 'mfg3-on'); }, wait: 3600 },
      { line: mtAt('- 20 alerts, 14 real: precision 70%', '- Needs failure history, labels and human review'),
        say: 'Models make mistakes. Of <b>20</b> alerts, 14 were real: precision 70%. Too many false alarms and people stop listening, so keep a human check and feed results back.',
        run: function (a) { a.show('mfg3-mt-ai'); }, wait: 4400 },
      { line: mtAt('# TPM', '- Operators clean, inspect and lubricate (autonomous maintenance)'),
        say: '<b>TPM</b> (total productive maintenance) adds people: operators clean, inspect and lubricate their own machine and spot problems early.',
        run: function (a) { a.hide('mfg3-mt-ai'); a.show('mfg3-mt-tpm'); }, wait: 3800 },
      { say: 'Measure MTBF and MTTR, then move from <b>fixing</b> to <b>predicting</b>.',
        run: function (a) { a.show('mfg3-mt-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 3. Risk, Traceability and Recalls ======================= */
  var rkL = [
    '# Risk, Traceability and Recalls',
    'Genealogy: coil lot → work order → finished lot → shipment',
    '',
    '# A supplier alert',
    '- Coil C-88 may have cracks',
    '- Trace forward: WO-4471 → lots FL-2 and FL-3',
    '- 1,800 parts to hold, not 12,000',
    '',
    '# Supply risk',
    '- Single source → second source, safety stock, BCP',
    '',
    '# OT cybersecurity',
    '- Separate OT networks into zones; control remote access',
    '- IEC 62443: security for industrial control systems',
    '',
    '# Worker safety',
    '- Japan: Industrial Safety and Health Act sets employer duties',
    '- Risk assessment, guards, lockout before maintenance',
    '- General education, not legal advice',
    '',
    '# Digital and AI',
    '- Vision inspection, digital twins: validate before trusting'
  ];
  var rkAt = MFG.finder(rkL, 'mfg-risk-traceability');
  var COILS = ['C-87', 'C-88', 'C-89'];
  var WOS = [['WO-4470', 0], ['WO-4471', 1], ['WO-4472', 2]];               /* [order, coil] */
  var LOTS = [['FL-1', 0, 3000], ['FL-2', 1, 1000], ['FL-3', 1, 800], ['FL-4', 2, 7200]]; /* [lot, order, qty] */
  var SHIPS = [['S-1', [0, 1]], ['S-2', [2, 3]]];
  var BAD = 1;
  var badWo = WOS.map(function (w, k) { return w[1] === BAD ? k : -1; }).filter(function (k) { return k >= 0; });
  var badLots = LOTS.map(function (l, k) { return badWo.indexOf(l[1]) >= 0 ? k : -1; }).filter(function (k) { return k >= 0; });
  var HOLD = badLots.reduce(function (s, k) { return s + LOTS[k][2]; }, 0);
  var MONTH = LOTS.reduce(function (s, l) { return s + l[2]; }, 0);
  var RATIO = (MONTH / HOLD).toFixed(1);
  if (badLots.join() !== '1,2' || HOLD !== 1800 || MONTH !== 12000 || RATIO !== '6.7') throw new Error('mfg-risk-traceability: data drifted');
  var CX = [20, 200, 380, 590], CW = [130, 130, 150, 130];
  var cyC = function (k) { return 46 + k * 58; }, cyL = function (k) { return 36 + k * 44; }, cyS = function (k) { return 66 + k * 88; };
  var gn = function (id, x, y, w, t, sub) { return I(id, x, y, t + (sub ? '<small>' + sub + '</small>' : ''), { w: w, cls: 'card gray mfg3-gn hidden' }); };
  var rkNodes =
    ['Coil lots', 'Work orders', 'Finished lots', 'Shipments'].map(function (h, c) { return I('mfg3-rk-h' + c, CX[c], 12, h, { w: CW[c], cls: 'mfg3-col hidden' }); }).join('') +
    COILS.map(function (c, k) { return gn('mfg3-rk-c' + k, CX[0], cyC(k), CW[0], c, 'Steel coil'); }).join('') +
    WOS.map(function (w, k) { return gn('mfg3-rk-w' + k, CX[1], cyC(k), CW[1], w[0]); }).join('') +
    LOTS.map(function (l, k) { return gn('mfg3-rk-l' + k, CX[2], cyL(k), CW[2], l[0] + ' · ' + num(l[2])); }).join('') +
    SHIPS.map(function (s, k) { return gn('mfg3-rk-s' + k, CX[3], cyS(k), CW[3], s[0], 'To Plant East'); }).join('');
  var mid = function (y) { return y + 15; };
  var rkWires = svg(
    WOS.map(function (w, k) { return wire('mfg3-rk-a' + k, 'M' + (CX[0] + CW[0]) + ' ' + mid(cyC(w[1]) + 6) + ' L' + CX[1] + ' ' + mid(cyC(k)), { marker: 'none' }); }).join('') +
    LOTS.map(function (l, k) { return wire('mfg3-rk-b' + k, 'M' + (CX[1] + CW[1]) + ' ' + mid(cyC(l[1])) + ' L' + CX[2] + ' ' + mid(cyL(k)), { marker: 'none' }); }).join('') +
    SHIPS.map(function (s, k) {
      return s[1].map(function (l) { return wire('mfg3-rk-c' + k + 'l' + l, 'M' + (CX[2] + CW[2]) + ' ' + mid(cyL(l)) + ' L' + CX[3] + ' ' + mid(cyS(k) + 6), { marker: 'none' }); }).join('');
    }).join(''));
  var allWires = WOS.map(function (w, k) { return 'mfg3-rk-a' + k; }).concat(LOTS.map(function (l, k) { return 'mfg3-rk-b' + k; }),
    SHIPS.map(function (s, k) { return s[1].map(function (l) { return 'mfg3-rk-c' + k + 'l' + l; }).join(' '); })).join(' ');
  var RISKS = [
    ['Supply risk', 'C-88 came from the only approved steel supplier. Add a second source, safety stock and a business continuity plan (BCP).', 'amber'],
    ['OT cybersecurity', 'Connected machines can be attacked. Split OT networks into zones, control remote access, patch with care. Standard family: IEC 62443.', 'blue'],
    ['Worker safety', 'In Japan, the Industrial Safety and Health Act sets employer duties to prevent accidents: risk assessment, guards, lockout. General education, not legal advice.', 'red'],
    ['Digital and AI', 'Vision inspection finds cracks; a digital twin tests changes virtually. Validate both against real defects before trusting them.', 'purple']
  ];
  var showRisk = function (a, k) {
    RISKS.forEach(function (r, j) { a[j === k ? 'show' : 'hide']('mfg3-rk-r' + j); });
  };
  S.push({
    level: 'adv', id: 'mfg-risk-traceability', title: 'Risk, Traceability and Recalls', pillar: 'Risk', file: 'risk-traceability.md',
    tag: '<b>Lot genealogy</b> turns a recall of everything into a recall of a few lots; know the other risks too.',
    code: rkL.join('\n'),
    html:
      rkWires + rkNodes +
      I('mfg3-rk-cmp', 20, 248, '<div class="hd">Parts to hold</div>' +
        MFG.bar('mfg3-rk-q0', 'With genealogy', 'green', 120) + MFG.bar('mfg3-rk-q1', 'Without', 'red', 120) +
        '<div class="mfg-cap hidden" id="mfg3-rk-x">' + RATIO + '× more without traceability</div>',
        { w: 360, cls: 'card gray hidden' }) +
      RISKS.map(function (r, k) {
        return I('mfg3-rk-r' + k, 400, 248, '<div class="hd">' + r[0] + '</div><div class="mfg-txt">' + r[1] + '</div>', { w: 380, cls: 'card mfg3-risk ' + r[2] + ' hidden' });
      }).join('') +
      moral('mfg3-rk-moral', 'Trace every lot, know your risks, validate the clever tools'),
    steps: [
      { line: rkAt('# Risk, Traceability and Recalls', 'Genealogy: coil lot → work order → finished lot → shipment'),
        say: 'Every bracket can be traced. <b>Genealogy</b> links each steel coil lot to the work orders, finished lots and shipments it went into.',
        run: function (a) {
          [0, 1, 2, 3].forEach(function (c) { a.show('mfg3-rk-h' + c); });
          COILS.forEach(function (c, k) { a.show('mfg3-rk-c' + k + ' mfg3-rk-w' + k); });
          LOTS.forEach(function (l, k) { a.show('mfg3-rk-l' + k); });
          SHIPS.forEach(function (s, k) { a.show('mfg3-rk-s' + k); });
          a.later(500, function () { a.draw(allWires); });
        }, wait: 4000 },
      { line: rkAt('# A supplier alert', '- Coil C-88 may have cracks'),
        say: 'The steel supplier calls: coil <b>C-88</b> may have cracks. Which brackets are at risk, and where are they now?',
        run: function (a) { tone(a, 'mfg3-rk-c1', 'red'); a.flash('mfg3-rk-c1'); }, wait: 3400 },
      { line: rkAt('- Trace forward: WO-4471 → lots FL-2 and FL-3', '- 1,800 parts to hold, not 12,000'),
        say: 'Trace forward: C-88 → WO-4471 → lots FL-2 and FL-3, <b>1,800</b> brackets in two shipments. Hold and check only those.',
        run: function (a) {
          tone(a, 'mfg3-rk-w1', 'red'); a.add('mfg3-rk-a1 mfg3-rk-b1 mfg3-rk-b2 mfg3-rk-c0l1 mfg3-rk-c1l2', 'mfg-red');
          a.later(400, function () { badLots.forEach(function (k) { tone(a, 'mfg3-rk-l' + k, 'red'); }); });
          a.later(800, function () { tone(a, 'mfg3-rk-s0 mfg3-rk-s1', 'amber'); });
          a.show('mfg3-rk-cmp'); a.css('mfg3-rk-q0-f', 'width', MFG.pct(HOLD, MONTH)); a.text('mfg3-rk-q0-v', num(HOLD));
        }, wait: 4400 },
      { line: rkAt('- 1,800 parts to hold, not 12,000'),
        say: 'Without traceability, Minato would have to recall every bracket made that month: <b>12,000</b>, 6.7 times more parts, cost and customer anger.',
        run: function (a) { a.css('mfg3-rk-q1-f', 'width', '100%'); a.text('mfg3-rk-q1-v', num(MONTH)); a.show('mfg3-rk-x'); }, wait: 4000 },
      { line: rkAt('# Supply risk', '- Single source → second source, safety stock, BCP'),
        say: 'Risk one, <b>supply</b>: C-88 came from the only approved steel supplier. A second source, safety stock and a business continuity plan limit the damage.',
        run: function (a) { showRisk(a, 0); }, wait: 4200 },
      { line: rkAt('# OT cybersecurity', '- Separate OT networks into zones; control remote access', '- IEC 62443: security for industrial control systems'),
        say: 'Risk two, <b>cyber</b>: connected machines can be attacked like any IT system. Zone the OT network and control remote access; IEC 62443 is the standard family for it.',
        run: function (a) { showRisk(a, 1); }, wait: 4400 },
      { line: rkAt('# Worker safety', '- Japan: Industrial Safety and Health Act sets employer duties', '- Risk assessment, guards, lockout before maintenance', '- General education, not legal advice'),
        say: 'Risk three, <b>safety</b>: presses can injure. In Japan the Industrial Safety and Health Act sets employer duties; risk assessment, guards and lockout come first.',
        run: function (a) { showRisk(a, 2); }, wait: 4400 },
      { line: rkAt('# Digital and AI', '- Vision inspection, digital twins: validate before trusting'),
        say: 'Digital tools help: <b>vision inspection</b> spots cracks and a <b>digital twin</b> tests changes virtually. Validate them against real defects before you trust them.',
        run: function (a) { showRisk(a, 3); }, wait: 4200 },
      { say: 'Trace every <b>lot</b>, know your risks, and validate the clever tools.',
        run: function (a) { a.show('mfg3-rk-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mfg-spc-quality': {
      facts: [
        ['Control limits', 'Mean ± 3σ of the process itself; not the specification'],
        ['Common vs special cause', 'Normal noise of the system vs a specific, findable event'],
        ['Cp / Cpk', 'Spec width ÷ 6σ; Cpk also counts how far the mean is off center'],
        ['Pareto', 'Sort causes by size; a few causes usually make most of the defects'],
        ['5 Whys', 'Ask why until you reach a cause you can act on, often a system or process gap'],
        ['ISO 9001 / IATF 16949', 'Quality management standards; IATF 16949 adds automotive requirements (as of 2026)']
      ],
      pitfalls: [
        'Drawing the spec limits on a control chart and calling them control limits.',
        'Adjusting the machine after every point (tampering): variation gets bigger.',
        'A 5 Whys that ends in “operator error”: ask why the system let the error happen.'
      ],
      uses: [
        'SPC on key characteristics agreed with a car maker.',
        'An 8D or A3 report for a customer complaint.',
        'Capability studies before a new part goes into series production.'
      ],
      interview: [
        { q: 'A point falls outside the control limits but inside the specification. What do you do?', a: 'Treat it as a special cause: the process changed. Hold suspect parts, investigate and fix the cause, even though the parts may still meet spec.' },
        { q: 'Cp is 1.67 but Cpk is 1.00. What does that tell you?', a: 'The spread is fine, but the mean is off center (here 10.04 instead of 10.00). Re-center the process before reducing variation.' }
      ]
    },
    'mfg-maintenance': {
      facts: [
        ['MTBF', 'Mean time between failures = running time ÷ number of failures'],
        ['MTTR', 'Mean time to repair = total repair time ÷ number of failures'],
        ['Inherent availability', 'MTBF ÷ (MTBF + MTTR)'],
        ['P–F interval', 'Time between a detectable symptom and the failure; condition monitoring lives here'],
        ['TPM', 'Total productive maintenance: autonomous maintenance, planned maintenance, training and more'],
        ['Precision', 'Real alerts ÷ all alerts; low precision means many false alarms']
      ],
      pitfalls: [
        'Buying sensors and AI before the basic failure log and spare parts are in order.',
        'Over-maintaining: time-based replacement of parts that rarely fail.',
        'Measuring a model only by accuracy: with rare failures, “never fails” is 99% accurate and useless.'
      ],
      uses: [
        'Vibration and temperature monitoring on presses, motors and pumps.',
        'Planning repairs for weekends or planned stops.',
        'Spare-parts planning from MTBF.'
      ],
      interview: [
        { q: '600 running hours, 4 failures, 8 hours of repair. MTBF, MTTR and availability?', a: 'MTBF 150 h, MTTR 2 h, availability 150 ÷ 152 ≈ 98.7%.' },
        { q: 'A predictive model sends 20 alerts and 14 are real. Is that good?', a: 'Precision is 70%. Whether it is good depends on the cost of a check vs a breakdown, and on recall (how many failures it missed). Track both and keep a human review.' }
      ]
    },
    'mfg-risk-traceability': {
      facts: [
        ['Forward trace', 'From a bad input (lot) to every product and customer it reached'],
        ['Backward trace', 'From a bad product to its inputs, machines and people'],
        ['BCP', 'Business continuity plan: how to keep supplying when something fails'],
        ['IEC 62443', 'International standard family for industrial automation and control system security'],
        ['Industrial Safety and Health Act', 'Japanese law (労働安全衛生法) setting employer duties for worker safety and health'],
        ['Digital twin', 'A virtual model of a product, machine or line, fed with real data']
      ],
      pitfalls: [
        'Lots mixed at a step without recording it: genealogy breaks and the recall grows.',
        'Flat networks where office PCs can reach PLCs directly.',
        'Trusting an AI inspection system that was only tested on easy samples.'
      ],
      uses: [
        'Containing a supplier quality problem within hours.',
        'Customer audits of traceability and BCP by car makers.',
        'Vision inspection of welds and surface defects.'
      ],
      interview: [
        { q: 'Why does lot genealogy reduce recall cost?', a: 'You hold only the lots that used the bad input. At Minato: 1,800 parts instead of 12,000, 6.7 times fewer.' },
        { q: 'Name two OT security basics for a factory network.', a: 'Separate OT into zones with controlled conduits (for example a DMZ between IT and OT), and control and log remote access. Also keep an asset inventory and patch carefully.' }
      ]
    }
  });
})();
