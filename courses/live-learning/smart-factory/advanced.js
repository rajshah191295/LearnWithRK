/* Industrial IoT & Smart Factory track: Advanced lessons (level 'adv'): OT security with zones and conduits,
 * predictive maintenance, AI visual inspection, and a digital twin used to choose an investment.
 * Uses window.SMF from core.js. Classes and ids start with smf9- … smf12- (CSS: advanced.css).
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var SMF = window.SMF;
  var tone = SMF.tone, moral = SMF.moral, node = SMF.node, num = SMF.num, pct = SMF.pct, mil = SMF.mil, yen = SMF.yen, near = SMF.near;
  var S = [];

  /* ======================= 9. OT Security: Zones and Conduits ======================= */
  var scL = [
    '# OT Security: Zones, Conduits and IEC 62443',
    'One phishing email at Kitaura Kogyo: how far can it travel?',
    '',
    '# The flat network',
    '- Office PCs, servers, HMIs and PLCs share one network',
    '- One infected laptop can reach all 64 devices',
    '',
    '# Zones and conduits (IEC 62443)',
    '- Zone: a group of assets with the same security needs',
    '- Conduit: the only allowed path between two zones',
    '- Office · DMZ · supervisory · control cells',
    '',
    '# The same attack, segmented',
    '- The conduit firewall stops the laptop at the zone edge',
    '- Reachable devices: 64 → 20',
    '',
    '# Security levels (SL 1–4)',
    '- SL 1: mistakes and casual misuse',
    '- SL 2: simple attacks with few resources',
    '- SL 3: skilled attackers who know OT systems',
    '- SL 4: skilled attackers with large resources',
    '- Each zone gets a target level from its risk',
    '',
    '# Rules are arriving',
    '- EU Cyber Resilience Act: security duties for connected products',
    '- Japan: METI guidelines for factory system security',
    '',
    '# Basics still stop most attacks',
    '- Asset list, segmentation, offline backups, a tested recovery plan'
  ];
  var scAt = SMF.finder(scL, 'smf-ot-security');
  /* zones: label, devices, what is inside, region x, region w, grid columns */
  var ZN = [['Office zone', 20, 'PCs, mail, ERP', 10, 190, 5], ['DMZ', 4, 'Historian copy, remote access', 210, 120, 2],
    ['Supervisory', 12, 'SCADA, HMIs', 340, 190, 4], ['Control cells', 28, 'PLCs, drives, robots', 540, 250, 7]];
  var DEVICES = ZN.reduce(function (s, z) { return s + z[1]; }, 0), REACH_SEG = ZN[0][1];
  if (DEVICES !== 64 || REACH_SEG !== 20) throw new Error('smf-ot-security: data drifted');
  var CELL = 21;
  var GRIDS = ZN.map(function (z, k) { return 'smf9-g' + k; }).join(' ');
  var REGS = ZN.map(function (z, k) { return 'smf9-z' + k; }).join(' ');
  var CAPS = ZN.map(function (z, k) { return 'smf9-k' + k; }).join(' ');
  var zoneHtml = ZN.map(function (z, k) {
    var dots = ''; for (var d = 0; d < z[1]; d++) dots += '<i' + (k === 0 && d === 0 ? ' id="smf9-d0"' : '') + '></i>';
    var gw = z[5] * CELL - 5;
    return I('smf9-z' + k, z[3], 12, '<span class="region-l">' + z[0] + '</span>', { w: z[4], h: 222, cls: 'region hidden' }) +
      I('smf9-g' + k, z[3] + (z[4] - gw) / 2, 48, dots, { w: gw, cls: 'smf9-grid hidden' }) +
      I('smf9-k' + k, z[3] + 8, 150, z[2], { w: z[4] - 16, cls: 'smf9-cap hidden' });
  }).join('');
  var conduit = function (k, x) { return I('smf9-c' + k, x - 24, 86, 'FW', { w: 48, cls: 'smf-tag red hidden' }); };
  var SLS = [['SL 1', 'Mistakes, casual misuse'], ['SL 2', 'Simple attacks, few resources'],
    ['SL 3', 'Skilled, know OT systems'], ['SL 4', 'Skilled, large resources']];
  var slTag = function (k, x, text) { return I('smf9-t' + k, x, 18, text, { cls: 'smf-tag purple hidden' }); };
  S.push({
    level: 'adv', id: 'smf-ot-security', title: 'OT Security: Zones, Conduits and IEC 62443', pillar: 'Security', file: 'ot-security.md',
    tag: 'Split the plant network into <b>zones</b> joined only by controlled <b>conduits</b>, so one infected PC cannot reach every machine.',
    code: scL.join('\n'),
    html:
      I('smf9-flat', 10, 12, '<span class="region-l">One flat network</span>', { w: 780, h: 222, cls: 'region hidden' }) +
      zoneHtml +
      conduit(0, 205) + conduit(1, 335) + conduit(2, 535) +
      slTag(1, 282, 'SL 2') + slTag(2, 470, 'SL 2') + slTag(3, 708, 'SL 3') +
      I('smf9-reach', 20, 248, '<div class="hd">Reachable from the laptop</div><div class="smf-big" id="smf9-n" style="--c:var(--red)">1</div>' +
        '<div class="smf-cap">devices</div>', { w: 230, cls: 'card red hidden' }) +
      I('smf9-sl', 265, 248, '<div class="hd">Security levels</div>' + SLS.map(function (s, k) {
        return '<div class="smf9-sl" id="smf9-s' + k + '"><b>' + s[0] + '</b><span>' + s[1] + '</span></div>';
      }).join(''), { w: 270, cls: 'card purple hidden' }) +
      I('smf9-rules', 550, 248, '<div class="hd">Rules are arriving</div><div class="smf-txt"><b>EU:</b> Cyber Resilience Act, security duties for connected products</div>' +
        '<div class="smf-txt" style="margin-top:6px"><b>Japan:</b> METI guidelines for factory system security</div>', { w: 230, cls: 'card amber hidden' }) +
      I('smf9-basics', 550, 248, '<div class="hd">Basics first</div><div class="smf-chips"><span class="chip green">Asset list</span>' +
        '<span class="chip green">Segmentation</span><span class="chip green">Offline backups</span><span class="chip green">Tested recovery</span></div>',
        { w: 230, cls: 'card green hidden' }) +
      moral('smf9-moral', 'Assume one PC will fall; make sure the line does not'),
    steps: [
      { line: scAt('# OT Security: Zones, Conduits and IEC 62443', 'One phishing email at Kitaura Kogyo: how far can it travel?'),
        say: 'Someone at Kitaura Kogyo opens a <b>phishing email</b>, and malware lands on one office laptop. How far can it travel?',
        run: function (a) { a.show('smf9-flat ' + GRIDS + ' ' + CAPS + ' smf9-reach'); a.add('smf9-d0', 'smf9-hot'); a.text('smf9-n', '1'); }, wait: 3600 },
      { line: scAt('# The flat network', '- Office PCs, servers, HMIs and PLCs share one network', '- One infected laptop can reach all 64 devices'),
        say: 'In a <b>flat network</b>, office PCs, HMIs and PLCs all talk to each other freely. The malware can reach all <b>64 devices</b>.',
        run: function (a) {
          ZN.forEach(function (z, k) { a.later(350 * k, function () { a.add('smf9-g' + k, 'smf9-inf'); }); });
          a.set('smf9-n', String(DEVICES));
        }, wait: 4000 },
      { line: scAt('# Zones and conduits (IEC 62443)', '- Zone: a group of assets with the same security needs', '- Office · DMZ · supervisory · control cells'),
        say: 'The IEC 62443 standards split the plant into <b>zones</b>: groups of assets with the same security needs, from the office down to the control cells.',
        run: function (a) { a.hide('smf9-flat'); a.show(REGS); a.rm(GRIDS, 'smf9-inf'); a.text('smf9-n', '1'); }, wait: 4000 },
      { line: scAt('- Conduit: the only allowed path between two zones'),
        say: 'Zones connect only through <b>conduits</b>: controlled paths such as a firewall that allows a short list of named connections.',
        run: function (a) { a.show('smf9-c0 smf9-c1 smf9-c2'); a.flash('smf9-c0 smf9-c1 smf9-c2'); }, wait: 3800 },
      { line: scAt('# The same attack, segmented', '- The conduit firewall stops the laptop at the zone edge', '- Reachable devices: 64 → 20'),
        say: 'The same email again. The office zone is hit, but the conduit firewall blocks the malware at the edge: <b>20</b> devices instead of 64.',
        run: function (a) {
          a.add('smf9-g0', 'smf9-inf'); a.send('smf9-g0', 'smf9-c0', 'blocked', 'bad'); a.flash('smf9-c0');
          a.set('smf9-n', String(REACH_SEG));
        }, wait: 4200 },
      { line: scAt('# Security levels (SL 1–4)', '- SL 1: mistakes and casual misuse', '- SL 2: simple attacks with few resources', '- SL 3: skilled attackers who know OT systems', '- SL 4: skilled attackers with large resources'),
        say: 'How strong should each zone be? IEC 62443 uses <b>security levels</b>: SL 1 resists mistakes, SL 4 resists skilled attackers with large resources.',
        run: function (a) {
          a.show('smf9-sl');
          [0, 1, 2, 3].forEach(function (k) { a.later(250 * k, function () { a.flash('smf9-s' + k); }); });
        }, wait: 4200 },
      { line: scAt('- Each zone gets a target level from its risk'),
        say: 'A risk assessment gives each zone a <b>target level</b>. Here the control cells, which can hurt people and stop the line, aim for SL 3.',
        run: function (a) { a.show('smf9-t1 smf9-t2 smf9-t3'); a.add('smf9-s2', 'smf9-on'); a.flash('smf9-t3'); }, wait: 4000 },
      { line: scAt('# Rules are arriving', '- EU Cyber Resilience Act: security duties for connected products', '- Japan: METI guidelines for factory system security'),
        say: 'Rules are tightening. The EU <b>Cyber Resilience Act</b> puts security duties on makers of connected products; in Japan, METI publishes factory security guidelines.',
        run: function (a) { a.show('smf9-rules'); }, wait: 4200 },
      { line: scAt('# Basics still stop most attacks', '- Asset list, segmentation, offline backups, a tested recovery plan'),
        say: 'Standards help, but the <b>basics</b> do most of the work: know your assets, segment, keep backups offline and practise recovery.',
        run: function (a) { a.hide('smf9-rules'); a.show('smf9-basics'); }, wait: 4000 },
      { line: scAt('- The conduit firewall stops the laptop at the zone edge'),
        say: 'Design as if one PC <b>will</b> be infected. Zones and conduits decide whether that means one bad day in the office, or a stopped plant.',
        run: function (a) { a.show('smf9-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 10. Predictive Maintenance ======================= */
  var pmL = [
    '# Predictive Maintenance: From Vibration to a Work Order',
    'Pump P-07 cools press 3; one bearing is starting to wear',
    '',
    '# Three ways to maintain',
    '- Reactive: fix it when it breaks',
    '- Preventive: replace on a calendar, every 6 months',
    '- Predictive: replace when the data shows wear',
    '',
    '# The P–F interval',
    '- P: the first point where a defect can be detected',
    '- F: functional failure, the pump stops',
    '- Vibration warns weeks before F; heat and noise only days before',
    '',
    '# Reading the trend (mm/s, weekly)',
    '- 2.0 2.1 2.1 2.2 2.6 3.1 3.6 4.1',
    '- Rising 0.5 a week since week 5',
    '- At this rate it hits the 7.1 trip limit in 6 weeks',
    '- The next planned stop is in 3 weeks: swap the bearing then',
    '',
    '# The money (example figures)',
    '- Breakdown: 10 h stop × ¥400,000 + ¥600,000 repair = ¥4.6M',
    '- Planned swap at the stop: ¥250,000',
    '- Calendar swap twice a year: ¥500,000, often too early',
    '',
    '# Turn the alert into work',
    '- Alert → work order in the CMMS → parts → swap at the stop',
    '',
    '# Watch the false alarms',
    '- 20 alerts: 14 real problems, 6 false alarms → precision 70%',
    '- 15 real problems, 14 caught → recall 93.3%',
    '- Too many false alarms and technicians stop looking'
  ];
  var pmAt = SMF.finder(pmL, 'smf-predictive');
  var VIB = [2.0, 2.1, 2.1, 2.2, 2.6, 3.1, 3.6, 4.1], TRIP = 7.1, ALERT = 4.5, STOPW = 11;
  var r2 = function (x) { return Math.round(x * 100) / 100; };
  var SLOPE = r2((VIB[7] - VIB[4]) / 3), WEEKS = r2((TRIP - VIB[7]) / SLOPE), FW = 8 + WEEKS, AT_STOP = r2(VIB[7] + SLOPE * (STOPW - 8));
  var BREAK = 10 * 400000 + 600000, PLANNED = 250000, CAL = 2 * PLANNED;
  var ALERTS = 20, TRUEA = 14, REAL = 15, PREC = TRUEA / ALERTS, REC = TRUEA / REAL;
  if (SLOPE !== 0.5 || WEEKS !== 6 || FW !== 14 || AT_STOP !== 5.6 || AT_STOP >= TRIP || BREAK !== 4600000 || CAL !== 500000 ||
      pct(PREC, 0) !== '70%' || pct(REC) !== '93.3%') throw new Error('smf-predictive: data drifted');
  var PX = function (w) { return 36 + (w - 1) * 29; }, PY = function (v) { return 145 - v * 17; };
  var pmSvg = '<svg class="smf-chart" width="446" height="160" viewBox="0 0 446 160">' +
    [0, 2, 4, 6, 8].map(function (t) { return '<line class="smf-grid" x1="30" x2="420" y1="' + PY(t) + '" y2="' + PY(t) + '"/><text x="8" y="' + (PY(t) + 4) + '">' + t + '</text>'; }).join('') +
    '<path class="smf-ax" d="M30 4 L30 ' + PY(0) + ' L420 ' + PY(0) + '"/>' +
    '<line id="smf10-al" class="smf-lim smf-off" x1="30" x2="420" y1="' + PY(ALERT) + '" y2="' + PY(ALERT) + '" style="stroke:var(--amber)"/>' +
    '<text id="smf10-alt" class="smf-off" x="34" y="' + (PY(ALERT) - 4) + '">alert ' + ALERT + '</text>' +
    '<line id="smf10-tl" class="smf-lim smf-off" x1="30" x2="420" y1="' + PY(TRIP) + '" y2="' + PY(TRIP) + '" style="stroke:var(--red)"/>' +
    '<text id="smf10-tlt" class="smf-off" x="34" y="' + (PY(TRIP) - 4) + '">trip ' + TRIP + '</text>' +
    '<line id="smf10-stop" class="smf-lim smf-off" x1="' + PX(STOPW) + '" x2="' + PX(STOPW) + '" y1="6" y2="' + PY(0) + '" style="stroke:var(--green)"/>' +
    '<text id="smf10-stopt" class="smf-off" x="' + (PX(STOPW) + 4) + '" y="' + (PY(0) - 6) + '">week ' + STOPW + '</text>' +
    '<polyline id="smf10-tr" class="smf10-tr smf-off" points="' + PX(5) + ',' + PY(VIB[4]) + ' ' + PX(FW) + ',' + PY(TRIP) + '"/>' +
    VIB.map(function (v, i) { return '<circle id="smf10-p' + i + '" class="smf10-pt smf-off" cx="' + PX(i + 1) + '" cy="' + PY(v) + '" r="4"/>'; }).join('') +
    '<g id="smf10-pm" class="smf-off"><circle class="smf10-mk" cx="' + PX(5) + '" cy="' + PY(VIB[4]) + '" r="9"/><text class="smf10-mt" x="' + (PX(5) - 4) + '" y="' + (PY(VIB[4]) - 13) + '">P</text></g>' +
    '<g id="smf10-fm" class="smf-off"><circle class="smf10-mk smf10-f" cx="' + PX(FW) + '" cy="' + PY(TRIP) + '" r="9"/><text class="smf10-mt" x="' + (PX(FW) - 4) + '" y="' + (PY(TRIP) - 13) + '">F</text></g>' +
    '<text x="' + (PX(14) - 30) + '" y="' + (PY(0) + 13) + '">week 14</text><text x="' + (PX(1) - 4) + '" y="' + (PY(0) + 13) + '">1</text></svg>';
  var pmPts = VIB.map(function (v, i) { return 'smf10-p' + i; });
  var strat = function (k, x, t, name, line) { return I('smf10-s' + k, x, 10, '<div class="hd">' + name + '</div><div class="smf-txt">' + line + '</div>', { w: 240, cls: 'card ' + t + ' hidden' }); };
  var flow = [['Alert', 'Vibration rising'], ['Work order', 'In the CMMS'], ['Parts', 'Bearing ordered'], ['Swap', 'At the planned stop']];
  S.push({
    level: 'adv', id: 'smf-predictive', title: 'Predictive Maintenance: From Vibration to a Work Order', pillar: 'AI use case', file: 'predictive.md',
    tag: 'A rising vibration trend gives <b>weeks of warning</b>; the value comes from fixing the part at a planned stop.',
    code: pmL.join('\n'),
    html:
      strat(0, 20, 'red', 'Reactive', 'Fix it when it breaks') + strat(1, 280, 'amber', 'Preventive', 'Replace every 6 months') +
      strat(2, 540, 'green', 'Predictive', 'Replace when the data shows wear') +
      I('smf10-chart', 20, 86, '<div class="hd">Pump P-07 · vibration, mm/s</div>' + pmSvg + '<div class="smf-cap" id="smf10-cap">weekly readings</div>', { w: 470, cls: 'card gray hidden' }) +
      I('smf10-cost', 510, 86, '<div class="hd">The money (example)</div>' +
        '<div class="field hidden" id="smf10-c0"><i>Breakdown</i><b>' + mil(BREAK) + '</b></div>' +
        '<div class="field hidden" id="smf10-c1"><i>Planned swap</i><b>' + yen(PLANNED) + '</b></div>' +
        '<div class="field hidden" id="smf10-c2"><i>Calendar, per year</i><b>' + mil(CAL) + '</b></div>', { w: 270, cls: 'card amber hidden' }) +
      svg([0, 1, 2].map(function (k) { var x = 125 + k * 120; return wire('smf10-w' + k, 'M' + x + ' 343 L' + (x + 15) + ' 343', { cls: 'smf-blue', marker: 'm-arrow' }); }).join('')) +
      flow.map(function (f, k) { return node('smf10-f' + k, 20 + k * 120, 318, f[0], f[1], 105, k === 3 ? 'green' : 'blue'); }).join('') +
      I('smf10-pr', 510, 240, '<div class="hd">20 alerts last year</div>' +
        '<div class="field"><i>Real · false alarms</i><b>' + TRUEA + ' · ' + (ALERTS - TRUEA) + '</b></div>' +
        '<div class="field"><i>Precision</i><b>' + pct(PREC, 0) + '</b></div>' +
        '<div class="field"><i>Recall</i><b>' + pct(REC) + '</b></div>', { w: 270, cls: 'card purple hidden' }) +
      moral('smf10-moral', 'Predict early, fix on your own schedule'),
    steps: [
      { line: pmAt('# Predictive Maintenance: From Vibration to a Work Order', 'Pump P-07 cools press 3; one bearing is starting to wear'),
        say: 'Pump P-07 cools press 3. A vibration sensor reads it every week, and for a month the readings sit <b>flat</b> around 2 mm/s.',
        run: function (a) { a.show('smf10-chart'); a.rm('smf10-p0 smf10-p1 smf10-p2 smf10-p3', 'smf-off'); }, wait: 3600 },
      { line: pmAt('# Three ways to maintain', '- Reactive: fix it when it breaks', '- Preventive: replace on a calendar, every 6 months', '- Predictive: replace when the data shows wear'),
        say: 'There are three ways to maintain it: fix it when it <b>breaks</b>, replace parts on a <b>calendar</b>, or replace them when the <b>data</b> shows wear.',
        run: function (a) { [0, 1, 2].forEach(function (k) { a.later(250 * k, function () { a.show('smf10-s' + k); }); }); }, wait: 4000 },
      { line: pmAt('# The P–F interval', '- P: the first point where a defect can be detected', '- F: functional failure, the pump stops'),
        say: 'Engineers draw a <b>P–F interval</b>. P is the first moment a defect can be detected. F is failure: the pump stops.',
        run: function (a) { a.rm(pmPts, 'smf-off'); a.rm('smf10-pm', 'smf-off'); a.text('smf10-cap', 'week 5: the first rise, point P'); }, wait: 4000 },
      { line: pmAt('- Vibration warns weeks before F; heat and noise only days before'),
        say: 'The earlier a signal shows P, the more time you have. Vibration often warns <b>weeks</b> ahead; heat and noise only days ahead.',
        run: function (a) { a.flash('smf10-chart'); tone(a, 'smf10-s2', 'green'); }, wait: 3800 },
      { line: pmAt('# Reading the trend (mm/s, weekly)', '- 2.0 2.1 2.1 2.2 2.6 3.1 3.6 4.1', '- Rising 0.5 a week since week 5', '- At this rate it hits the 7.1 trip limit in 6 weeks'),
        say: 'Since week 5 it rises <b>0.5 mm/s a week</b>. Draw the trend on: it reaches the 7.1 trip limit in <b>6 weeks</b>, at week 14.',
        run: function (a) {
          a.rm('smf10-al smf10-alt smf10-tl smf10-tlt smf10-tr', 'smf-off');
          a.later(500, function () { a.rm('smf10-fm', 'smf-off'); });
          a.text('smf10-cap', WEEKS + ' weeks from now to F, at week ' + FW);
        }, wait: 4400 },
      { line: pmAt('- The next planned stop is in 3 weeks: swap the bearing then'),
        say: 'The next <b>planned stop</b> is at week 11, when vibration should be about 5.6, well below the trip limit. Swap the bearing then.',
        run: function (a) { a.rm('smf10-stop smf10-stopt', 'smf-off'); a.text('smf10-cap', 'swap at week ' + STOPW + ', about ' + AT_STOP + ' mm/s'); }, wait: 4200 },
      { line: pmAt('# The money (example figures)', '- Breakdown: 10 h stop × ¥400,000 + ¥600,000 repair = ¥4.6M', '- Planned swap at the stop: ¥250,000', '- Calendar swap twice a year: ¥500,000, often too early'),
        say: 'Why bother? A breakdown costs about <b>¥4.6M</b> in lost output and repair. The planned swap costs <b>¥250,000</b>. Calendar swaps waste good bearings.',
        run: function (a) {
          a.show('smf10-cost');
          [0, 1, 2].forEach(function (k) { a.later(300 * k, function () { a.show('smf10-c' + k); }); });
        }, wait: 4400 },
      { line: pmAt('# Turn the alert into work', '- Alert → work order in the CMMS → parts → swap at the stop'),
        say: 'An alert alone fixes nothing. It must become a <b>work order</b> in the maintenance system (CMMS), with parts ordered before the stop.',
        run: function (a) {
          [0, 1, 2, 3].forEach(function (k) { a.later(250 * k, function () { a.show('smf10-f' + k); }); });
          a.later(900, function () { a.draw('smf10-w0 smf10-w1 smf10-w2'); });
        }, wait: 4200 },
      { line: pmAt('# Watch the false alarms', '- 20 alerts: 14 real problems, 6 false alarms → precision 70%', '- 15 real problems, 14 caught → recall 93.3%', '- Too many false alarms and technicians stop looking'),
        say: 'Track the model like a colleague. Of 20 alerts, 14 were real: <b>precision 70%</b>. It caught 14 of 15 real problems: <b>recall 93.3%</b>.',
        run: function (a) { a.show('smf10-pr'); }, wait: 4400 },
      { line: pmAt('- Predictive: replace when the data shows wear'),
        say: 'Predictive maintenance pays when early warning turns a breakdown into a <b>planned job</b>, and when the alerts stay worth trusting.',
        run: function (a) { a.show('smf10-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 11. AI Visual Inspection ======================= */
  var viL = [
    '# AI Visual Inspection: Choosing the Threshold',
    'A camera checks 10,000 die-cast housings a day; 1% have cracks',
    '',
    '# How it works',
    '- Camera image → model → defect score from 0 to 1',
    '- Score above the threshold → reject the part',
    '',
    '# Two kinds of mistakes',
    '- Escape (false negative): a cracked part ships to the customer',
    '- False reject (false positive): a good part is scrapped or rechecked',
    '',
    '# Threshold 0.5',
    '- Catches 90 of 100 cracks: 10 escapes',
    '- Rejects 297 good parts (3%)',
    '',
    '# Threshold 0.3',
    '- Catches 98 of 100 cracks: 2 escapes',
    '- Rejects 792 good parts (8%)',
    '',
    '# Price the mistakes (example figures)',
    '- Escape: ¥150,000 (claim and sorting at the customer)',
    '- False reject: ¥500 (a person rechecks it)',
    '- Daily cost at 0.7: ¥3.8M · at 0.5: ¥1.6M · at 0.3: ¥0.7M',
    '',
    '# Keep it honest',
    '- Re-check the model when lighting, material or supplier changes',
    '- People review the rejects; their labels retrain the model'
  ];
  var viAt = SMF.finder(viL, 'smf-vision-ai');
  var NP = 10000, CRK = 100, GOODP = NP - CRK, ESC = 150000, FRC = 500;
  /* threshold: [caught cracks, rejected good parts] */
  var TH = [[0.7, 75, 99], [0.5, 90, 297], [0.3, 98, 792]];
  var vcost = function (t) { return (CRK - t[1]) * ESC + t[2] * FRC; };
  var COSTS = TH.map(vcost);
  if (COSTS[0] !== 3799500 || COSTS[1] !== 1648500 || COSTS[2] !== 696000 || !near(TH[1][2] / GOODP, 0.03) || !near(TH[2][2] / GOODP, 0.08) ||
      CRK / NP !== 0.01) throw new Error('smf-vision-ai: data drifted');
  var VX = function (s) { return 16 + s * 384; }, VB = 128;
  var curve = function (mu, sd, h) {
    var p = []; for (var s = 0; s <= 1.0001; s += 0.02) p.push(VX(s).toFixed(1) + ',' + (VB - h * Math.exp(-Math.pow((s - mu) / sd, 2))).toFixed(1));
    return 'M' + VX(0) + ',' + VB + ' L' + p.join(' L') + ' L' + VX(1) + ',' + VB + ' Z';
  };
  var viSvg = '<svg class="smf-chart" width="416" height="150" viewBox="0 0 416 150">' +
    '<rect id="smf11-z5" class="smf11-zone smf-off" x="' + VX(0.5) + '" y="4" width="' + (VX(1) - VX(0.5)) + '" height="' + (VB - 4) + '"/>' +
    '<rect id="smf11-z3" class="smf11-zone smf-off" x="' + VX(0.3) + '" y="4" width="' + (VX(1) - VX(0.3)) + '" height="' + (VB - 4) + '"/>' +
    '<path class="smf11-good" d="' + curve(0.14, 0.12, 108) + '"/><path class="smf11-crack" d="' + curve(0.72, 0.16, 54) + '"/>' +
    '<path class="smf-ax" d="M' + VX(0) + ' ' + VB + ' L' + VX(1) + ' ' + VB + '"/>' +
    [0, 0.5, 1].map(function (t) { return '<text x="' + (VX(t) - 6) + '" y="' + (VB + 15) + '">' + t + '</text>'; }).join('') +
    '<text x="50" y="12" class="smf11-lg">good parts</text><text x="' + VX(0.66) + '" y="56" class="smf11-lc">cracked (scaled up)</text>' +
    '<g id="smf11-th" class="smf11-th smf-off" style="transform:translateX(' + VX(0.5) + 'px)"><line x1="0" x2="0" y1="0" y2="' + VB + '"/>' +
    '<text x="4" y="10">threshold</text></g></svg>';
  var cell = function (k, label, t) { return '<div class="smf11-c ' + t + '" id="smf11-m' + k + '"><b id="smf11-v' + k + '">–</b><small>' + label + '</small></div>'; };
  var setTh = function (a, i) {
    var t = TH[i];
    a.css('smf11-th', 'transform', 'translateX(' + VX(t[0]) + 'px)');
    a.add('smf11-z5 smf11-z3', 'smf-off'); a.rm(i === 2 ? 'smf11-z3' : 'smf11-z5', 'smf-off');
    a.set('smf11-v0', String(t[1])); a.set('smf11-v1', String(CRK - t[1])); a.set('smf11-v2', num(t[2])); a.set('smf11-v3', num(GOODP - t[2]));
    a.text('smf11-thv', String(t[0]));
  };
  S.push({
    level: 'adv', id: 'smf-vision-ai', title: 'AI Visual Inspection: Choosing the Threshold', pillar: 'AI use case', file: 'vision-ai.md',
    tag: 'An inspection model gives a score; the <b>threshold</b> trades escapes against false rejects, so price both.',
    code: viL.join('\n'),
    html:
      svg(wire('smf11-w0', 'M160 34 L188 34', { cls: 'smf-blue', marker: 'm-arrow' }) + wire('smf11-w1', 'M330 34 L358 34', { cls: 'smf-blue', marker: 'm-arrow' }) +
        wire('smf11-w2', 'M500 34 L528 34', { cls: 'smf-blue', marker: 'm-arrow' })) +
      node('smf11-n0', 20, 10, 'Camera image', '10,000 a day', 140, 'gray') + node('smf11-n1', 190, 10, 'AI model', 'Trained on labels', 140, 'purple') +
      node('smf11-n2', 360, 10, 'Defect score', 'From 0 to 1', 140, 'blue') +
      I('smf11-rule', 530, 10, '<div class="smf-txt">Score above <b id="smf11-thv">0.5</b> → <b>reject</b></div><div class="smf-cap">1% of parts have cracks</div>', { w: 250, cls: 'card red hidden' }) +
      I('smf11-dist', 20, 80, '<div class="hd">Scores of one day’s parts</div>' + viSvg, { w: 440, cls: 'card gray hidden' }) +
      I('smf11-mx', 480, 80, '<div class="hd">Confusion matrix</div><div class="smf11-mx"><span></span><i>Reject</i><i>Pass</i>' +
        '<i>Cracked</i>' + cell(0, 'caught', 'green') + cell(1, 'escape', 'red') +
        '<i>Good</i>' + cell(2, 'false reject', 'amber') + cell(3, 'passed', 'green') + '</div>', { w: 300, cls: 'card blue hidden' }) +
      I('smf11-cost', 480, 252, '<div class="hd">Daily cost of mistakes</div>' +
        TH.map(function (t, k) { return SMF.bar('smf11-b' + k, 'At ' + t[0], k === 2 ? 'green' : 'red', 58); }).join(''), { w: 300, cls: 'card amber hidden' }) +
      I('smf11-ok', 20, 300, '<div class="hd">Keep it honest</div><div class="smf-txt">Re-check the model when lighting, material or a supplier changes.</div>' +
        '<div class="smf-txt" style="margin-top:4px">People review the rejects; their labels retrain the model.</div>', { w: 440, cls: 'card green hidden' }) +
      moral('smf11-moral', 'The threshold is a business decision, not a model setting'),
    steps: [
      { line: viAt('# AI Visual Inspection: Choosing the Threshold', 'A camera checks 10,000 die-cast housings a day; 1% have cracks'),
        say: 'A camera checks <b>10,000</b> die-cast housings a day. About 1% have small cracks that people miss when they get tired.',
        run: function (a) { a.show('smf11-n0'); }, wait: 3600 },
      { line: viAt('# How it works', '- Camera image → model → defect score from 0 to 1'),
        say: 'A model trained on labelled images gives each part a <b>defect score</b> from 0 to 1. Good parts score low, cracked parts mostly high.',
        run: function (a) {
          a.show('smf11-n1 smf11-n2 smf11-dist'); a.draw('smf11-w0 smf11-w1');
          a.send('smf11-n0', 'smf11-n2', '0.82', '');
        }, wait: 4000 },
      { line: viAt('- Score above the threshold → reject the part'),
        say: 'A <b>threshold</b> turns the score into a decision: above it, reject. The two piles overlap, so no threshold is perfect.',
        run: function (a) { a.show('smf11-rule'); a.draw('smf11-w2'); a.rm('smf11-th smf11-z5', 'smf-off'); }, wait: 4000 },
      { line: viAt('# Two kinds of mistakes', '- Escape (false negative): a cracked part ships to the customer', '- False reject (false positive): a good part is scrapped or rechecked'),
        say: 'There are two mistakes: an <b>escape</b>, a cracked part that ships, and a <b>false reject</b>, a good part that is thrown out or rechecked.',
        run: function (a) { a.show('smf11-mx'); a.flash('smf11-m1 smf11-m2'); }, wait: 4200 },
      { line: viAt('# Threshold 0.5', '- Catches 90 of 100 cracks: 10 escapes', '- Rejects 297 good parts (3%)'),
        say: 'At <b>0.5</b> the model catches 90 of 100 cracks, so 10 escape, and it rejects 297 good parts, 3% of them.',
        run: function (a) { setTh(a, 1); }, wait: 4000 },
      { line: viAt('# Threshold 0.3', '- Catches 98 of 100 cracks: 2 escapes', '- Rejects 792 good parts (8%)'),
        say: 'Lower it to <b>0.3</b>: only 2 cracks escape, but 792 good parts are rejected. Fewer escapes always cost more false rejects.',
        run: function (a) { setTh(a, 2); }, wait: 4000 },
      { line: viAt('# Price the mistakes (example figures)', '- Escape: ¥150,000 (claim and sorting at the customer)', '- False reject: ¥500 (a person rechecks it)'),
        say: 'So <b>price</b> them. An escape costs about ¥150,000 in claims and sorting at the customer. A false reject costs ¥500 of rechecking.',
        run: function (a) { a.show('smf11-cost'); }, wait: 4000 },
      { line: viAt('- Daily cost at 0.7: ¥3.8M · at 0.5: ¥1.6M · at 0.3: ¥0.7M'),
        say: 'Add it up per day: <b>¥3.8M</b> at 0.7, ¥1.6M at 0.5, <b>¥0.7M</b> at 0.3. Here escapes are so costly that the low threshold wins.',
        run: function (a) {
          var mx = COSTS[0];
          COSTS.forEach(function (c, k) { a.css('smf11-b' + k + '-f', 'width', (c / mx * 100).toFixed(1) + '%'); a.text('smf11-b' + k + '-v', mil(c)); });
          a.flash('smf11-b2');
        }, wait: 4400 },
      { line: viAt('# Keep it honest', '- Re-check the model when lighting, material or supplier changes', '- People review the rejects; their labels retrain the model'),
        say: 'A model learned from yesterday’s parts. Re-check it when <b>lighting, material or a supplier</b> changes, and feed reviewed rejects back as labels.',
        run: function (a) { a.show('smf11-ok'); }, wait: 4200 },
      { line: viAt('# Price the mistakes (example figures)'),
        say: 'Accuracy alone says little. Choose the threshold from the <b>cost of each mistake</b>, and agree it with quality and the customer.',
        run: function (a) { a.show('smf11-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 12. Digital Twin ======================= */
  var dtL = [
    '# Digital Twin: Test the Line Before You Buy',
    'Kitaura’s housing line: 4 stations in a row',
    '',
    '# What a digital twin is',
    '- A model of the line, kept up to date with real data',
    '- Ask “what if?” on the model, not on the real line',
    '',
    '# The line today (cycle times)',
    '- Cast 40 s → Trim 30 s → Machine 60 s → Inspect 20 s',
    '- The slowest station sets the pace: 1 part every 60 s',
    '- 8 h shift: 28,800 s ÷ 60 s = 480 parts',
    '',
    '# Option A: a faster casting cell (¥30M)',
    '- Cast 40 s → 30 s; output stays 480',
    '',
    '# Option B: a second machining centre (¥25M)',
    '- Two machines share the work: 60 s ÷ 2 = 30 s a part',
    '- Cast becomes the bottleneck: 28,800 ÷ 40 = 720 parts',
    '- +240 parts a shift (+50%) for less money',
    '',
    '# Before you trust it',
    '- Calibrate: the twin must reproduce last month’s real output',
    '- A twin is only as good as its data'
  ];
  var dtAt = SMF.finder(dtL, 'smf-digital-twin');
  var STN = ['Cast', 'Trim', 'Machine', 'Inspect'], CT0 = [40, 30, 60, 20], CTA = [30, 30, 60, 20], CTB = [40, 30, 30, 20], SHIFT = 8 * 3600;
  var pace = function (c) { return Math.max.apply(null, c); };
  var OUT0 = SHIFT / pace(CT0), OUTA = SHIFT / pace(CTA), OUTB = SHIFT / pace(CTB);
  if (SHIFT !== 28800 || OUT0 !== 480 || OUTA !== 480 || OUTB !== 720 || (OUTB - OUT0) / OUT0 !== 0.5) throw new Error('smf-digital-twin: data drifted');
  var stn = function (k) {
    return I('smf12-s' + k, 185 + k * 148, 44, '<div class="hd">' + STN[k] + '</div><div class="smf12-ct" id="smf12-c' + k + '">' + CT0[k] + ' s</div>' +
      '<div class="smf-btr"><i class="smf-bf blue" id="smf12-u' + k + '"></i></div><div class="smf-cap" id="smf12-v' + k + '">busy</div>', { w: 136, cls: 'card gray hidden' });
  };
  var ALLS = 'smf12-s0 smf12-s1 smf12-s2 smf12-s3';
  /* paint cycle times, busy bars and the bottleneck for one set of cycle times */
  var setLine = function (a, c, labels) {
    var p = pace(c);
    c.forEach(function (v, k) {
      a.text('smf12-c' + k, labels && labels[k] ? labels[k] : v + ' s');
      a.css('smf12-u' + k, 'width', (v / p * 100).toFixed(0) + '%');
      a.text('smf12-v' + k, (v / p * 100).toFixed(0) + '% busy');
      tone(a, 'smf12-s' + k, v === p ? 'red' : 'gray');
    });
    a.text('smf12-pace', '1 part every ' + p + ' s');
  };
  S.push({
    level: 'adv', id: 'smf-digital-twin', title: 'Digital Twin: Test the Line Before You Buy', pillar: 'Digital twin', file: 'digital-twin.md',
    tag: 'A calibrated <b>digital twin</b> shows where the bottleneck is, so money goes to the station that limits output.',
    code: dtL.join('\n'),
    html:
      I('smf12-twin', 170, 10, '<span class="region-l">Digital twin · a model of the line</span>', { w: 610, h: 200, cls: 'region hidden' }) +
      svg(wire('smf12-w', 'M150 100 L182 100', { cls: 'smf-purple', marker: 'm-arrow' })) +
      node('smf12-hist', 20, 74, 'Historian', 'Real cycle times', 130, 'purple') +
      stn(0) + stn(1) + stn(2) + stn(3) +
      I('smf12-pace', 185, 166, '1 part every 60 s', { w: 580, cls: 'smf12-pace hidden' }) +
      I('smf12-out', 20, 226, '<div class="hd">Output per shift</div><div class="field"><i>8 h shift</i><b>' + num(SHIFT) + ' s</b></div>' +
        '<div class="smf-big" id="smf12-n" style="--c:var(--blue);margin-top:6px">' + OUT0 + '</div><div class="smf-cap" style="text-align:center">parts</div>', { w: 240, cls: 'card blue hidden' }) +
      I('smf12-a', 280, 226, '<div class="hd">Option A · faster casting</div><div class="field"><i>Cost</i><b>¥30M</b></div>' +
        '<div class="field"><i>Extra parts</i><b>+' + (OUTA - OUT0) + '</b></div>', { w: 240, cls: 'card red hidden' }) +
      I('smf12-b', 540, 226, '<div class="hd">Option B · second machine</div><div class="field"><i>Cost</i><b>¥25M</b></div>' +
        '<div class="field"><i>Extra parts</i><b>+' + (OUTB - OUT0) + ' (+' + pct((OUTB - OUT0) / OUT0, 0) + ')</b></div>', { w: 240, cls: 'card green hidden' }) +
      I('smf12-cal', 20, 352, '<div class="smf-chips"><span class="chip purple">Calibrate on last month’s real output</span>' +
        '<span class="chip purple">Garbage in, garbage out</span></div>', { w: 760, cls: 'hidden' }) +
      moral('smf12-moral', 'Spend on the bottleneck, and test it on the twin first'),
    steps: [
      { line: dtAt('# Digital Twin: Test the Line Before You Buy', 'Kitaura’s housing line: 4 stations in a row'),
        say: 'Kitaura needs more housings. The line has <b>4 stations</b> in a row: cast, trim, machine and inspect. Parts flow left to right.',
        run: function (a) {
          a.show(ALLS);
          [0, 1, 2].forEach(function (k) { a.later(300 * k, function () { a.send('smf12-s' + k, 'smf12-s' + (k + 1), 'part', ''); }); });
        }, wait: 3800 },
      { line: dtAt('# What a digital twin is', '- A model of the line, kept up to date with real data', '- Ask “what if?” on the model, not on the real line'),
        say: 'A <b>digital twin</b> is a model of the line kept up to date with real data from the historian. You try ideas on the model, not on the line.',
        run: function (a) { a.show('smf12-twin smf12-hist'); a.draw('smf12-w'); a.send('smf12-hist', 'smf12-s0', 'data', 'ok'); }, wait: 4200 },
      { line: dtAt('# The line today (cycle times)', '- Cast 40 s → Trim 30 s → Machine 60 s → Inspect 20 s'),
        say: 'Each station has a <b>cycle time</b>: 40, 30, 60 and 20 seconds. The bars show how busy each one is.',
        run: function (a) { setLine(a, CT0); tone(a, ALLS, 'gray'); }, wait: 3800 },
      { line: dtAt('- The slowest station sets the pace: 1 part every 60 s'),
        say: 'A line can only go as fast as its slowest station. Machining at 60 s is the <b>bottleneck</b>; the others wait for it.',
        run: function (a) { setLine(a, CT0); a.show('smf12-pace'); a.flash('smf12-s2'); }, wait: 4000 },
      { line: dtAt('- 8 h shift: 28,800 s ÷ 60 s = 480 parts'),
        say: 'An 8-hour shift is 28,800 seconds. At one part every 60 s, that is <b>480 parts</b>.',
        run: function (a) { a.show('smf12-out'); a.set('smf12-n', String(OUT0)); }, wait: 3600 },
      { line: dtAt('# Option A: a faster casting cell (¥30M)', '- Cast 40 s → 30 s; output stays 480'),
        say: 'The casting supplier offers a faster cell for <b>¥30M</b>. The twin runs it: casting gets faster, but output stays at 480.',
        run: function (a) { setLine(a, CTA); a.show('smf12-a'); a.set('smf12-n', String(OUTA)); a.flash('smf12-s0'); }, wait: 4200 },
      { line: dtAt('# Option B: a second machining centre (¥25M)', '- Two machines share the work: 60 s ÷ 2 = 30 s a part', '- Cast becomes the bottleneck: 28,800 ÷ 40 = 720 parts'),
        say: 'Option B adds a <b>second machining centre</b>. Two machines share the work, 30 s a part, and casting becomes the new bottleneck at 40 s.',
        run: function (a) { setLine(a, CTB, [null, null, '2 × 60 s', null]); }, wait: 4400 },
      { line: dtAt('- +240 parts a shift (+50%) for less money'),
        say: '28,800 ÷ 40 = <b>720 parts</b>: 240 more a shift, +50%, and it costs less than option A.',
        run: function (a) { a.show('smf12-b'); a.set('smf12-n', String(OUTB)); }, wait: 4000 },
      { line: dtAt('# Before you trust it', '- Calibrate: the twin must reproduce last month’s real output', '- A twin is only as good as its data'),
        say: 'Before anyone signs, <b>calibrate</b>: run last month in the twin and check it matches real output. Wrong cycle times mean wrong answers.',
        run: function (a) { a.show('smf12-cal'); }, wait: 4000 },
      { line: dtAt('- The slowest station sets the pace: 1 part every 60 s'),
        say: 'Find the bottleneck, test the fix on the twin, and only then <b>spend the money</b>.',
        run: function (a) { a.show('smf12-moral'); }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'smf-ot-security': {
      facts: [
        ['IEC 62443', 'A series of international standards for the security of industrial automation and control systems'],
        ['Zone', 'A group of assets that share the same security requirements'],
        ['Conduit', 'The controlled communication path between zones, with its own security rules'],
        ['Security level (SL)', 'A target from 1 to 4 for how strong an attacker a zone must resist'],
        ['Jump host', 'A hardened server in the DMZ that remote users must pass through to reach OT']
      ],
      pitfalls: [
        'Adding a firewall but allowing “any to any”: the zones exist only on paper.',
        'A vendor’s permanent remote-access modem that bypasses every conduit.',
        'Backups stored on the same network as the systems they protect, so ransomware encrypts them too.'
      ],
      uses: [
        'Drawing a zone-and-conduit diagram before connecting machines to the cloud.',
        'Setting up time-limited, logged remote access for machine builders through a jump host.',
        'Running a recovery drill: rebuild an HMI and a PLC program from backup within an agreed time.'
      ],
      interview: [
        { q: 'A plant has one flat network. Where do you start?', a: 'Build an asset list, then separate office IT from OT with a firewall and a DMZ, so no direct traffic flows between them. Then split OT into cells by line or risk, and only allow named connections through each conduit.' },
        { q: 'Why does IEC 62443 talk about zones instead of single devices?', a: 'Old OT devices often cannot be secured one by one. Grouping them into zones and protecting the boundaries gives strong protection without changing every device.' }
      ]
    },
    'smf-predictive': {
      facts: [
        ['Predictive maintenance', 'Maintenance timed by measured condition instead of by a calendar or a failure'],
        ['P–F interval', 'Time between the first detectable sign of a defect (P) and functional failure (F)'],
        ['RMS velocity', 'A common overall vibration measure for rotating machines, in mm/s'],
        ['CMMS', 'Computerized maintenance management system: work orders, assets, spare parts'],
        ['Precision / recall', 'Share of alerts that were real / share of real problems that raised an alert']
      ],
      pitfalls: [
        'Building a failure-prediction model with almost no recorded failures to learn from.',
        'Alerts that go to a dashboard nobody watches, instead of becoming work orders.',
        'Tuning for recall only: dozens of false alarms a week, and technicians mute the system.'
      ],
      uses: [
        'Vibration sensors on pumps, fans and motors that are critical and costly to lose.',
        'Oil and temperature monitoring on hydraulic presses.',
        'Timing bearing and belt swaps to fit the next planned stop.'
      ],
      interview: [
        { q: 'When is predictive maintenance not worth it?', a: 'When the part is cheap, failure is harmless or quickly fixed, or failure is random with no warning signal. Then run-to-failure or a simple schedule is better.' },
        { q: 'How would you measure the model’s quality?', a: 'Precision (how many alerts were real) and recall (how many failures were caught), plus the lead time it gives. Then check the money: avoided breakdowns versus the cost of false alarms and sensors.' }
      ]
    },
    'smf-vision-ai': {
      facts: [
        ['Escape (false negative)', 'A defective part the inspection passed'],
        ['False reject (false positive)', 'A good part the inspection rejected'],
        ['Threshold', 'The score above which a part is rejected; it sets the balance of the two mistakes'],
        ['Confusion matrix', 'The 2 × 2 table of caught, escaped, falsely rejected and correctly passed parts'],
        ['Data drift', 'Production images slowly differ from training images, for example after a lighting change']
      ],
      pitfalls: [
        'Reporting “99% accuracy” when only 1% of parts are bad: passing everything also scores 99%.',
        'Training only on images from one shift, one lighting set-up or one material lot.',
        'Changing the threshold without telling quality assurance and the customer.'
      ],
      uses: [
        'Finding cracks, scratches and missing parts on castings, PCBs and assembled products.',
        'Pre-sorting parts so people check only the uncertain middle scores.',
        'Collecting images of rejects to show suppliers the exact defect.'
      ],
      interview: [
        { q: 'Why is accuracy a weak measure for defect detection?', a: 'Defects are rare. A model that passes every part is 99% accurate with 1% defects but catches nothing. Use recall on defects, the false-reject rate, and the cost of each mistake.' },
        { q: 'How do you pick the threshold?', a: 'Measure caught cracks and false rejects at several thresholds on labelled data, put a price on each mistake, and choose the lowest total cost, within any limit the customer sets on escapes.' }
      ]
    },
    'smf-digital-twin': {
      facts: [
        ['Digital twin', 'A digital model of a real asset or process, kept up to date with its data'],
        ['Bottleneck', 'The step with the least capacity; it limits the output of the whole line'],
        ['Cycle time', 'Time a station needs for one part'],
        ['Discrete-event simulation', 'A model that steps from event to event, such as part arrives or machine fails'],
        ['Calibration', 'Tuning the model until it reproduces known real results']
      ],
      pitfalls: [
        'Calling a 3D picture a digital twin: without live data and logic it cannot answer “what if?”.',
        'Using catalogue cycle times instead of measured ones, including stops and changeovers.',
        'Speeding up a station that is not the bottleneck.'
      ],
      uses: [
        'Testing a new line layout or an extra machine before buying it.',
        'Planning shift patterns and buffer sizes.',
        'Training operators and programming robots on the model before the real start-up.'
      ],
      interview: [
        { q: 'How do you know where to invest to raise output?', a: 'Find the bottleneck: the station with the longest effective cycle time, including stops. Improving any other station does not raise output. A twin lets you test the change and see where the bottleneck moves next.' },
        { q: 'What makes a digital twin trustworthy?', a: 'Measured input data, logic that covers stops and variation, and calibration: it must reproduce past real results before you believe its forecasts.' }
      ]
    }
  });
})();
