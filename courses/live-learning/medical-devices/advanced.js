/* Medical Devices track — Advanced lessons (level 'adv'): risk management (ISO 14971), post-market surveillance and
 * field actions, and software, cybersecurity and AI. Notes panel; each step highlights note lines found by their text
 * (throws if missing). Every step paints its full end state (lesson() shows exactly the listed items and draws exactly
 * the listed wires). All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not regulatory or legal advice.
 * CSS: advanced.css (every class and id prefixed tmedicaldev-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tmedicaldev-a-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Beds {0} of {1}', 276, 300): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('medical-devices ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function () { return I($('side'), 470, 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var moral = function (text) { return I($('moral'), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t, st) {
    return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden', style: st });
  };
  var tag = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: P + 'tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, html) { return I($(k), x, y, html, { w: w, cls: P + 'cap hidden' }); };
  var chip = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'pchip ' + (t || 'gray') + ' hidden' }); };
  var cell = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'cell ' + (t || 'gray') + ' hidden' }); };
  var hl = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'hl hidden' }); };
  var blab = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'blab hidden' }); };
  var bar = function (k, x, y, w, h, html, t) { return I($(k), x, y, '<span>' + html + '</span>', { w: w, h: h, cls: P + 'bar ' + (t || 'gray') + ' hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  /* lesson(all, W, at, reset) returns a step maker:
     st([note lines], say, side html, [shown keys], [drawn wires], extra(a), wait).
     Every step resets the lesson, shows exactly `shown` (+ the side card) and draws exactly `drawn`. */
  var lesson = function (all, W, at, reset) {
    return function (lines, say, sideHtml, on, ws, fx, wait) {
      return { line: at.apply(null, lines), say: say, run: function (a) {
        if (reset) reset(a);
        if (sideHtml) a.text($('side'), sideHtml);
        paint(a, all, sideHtml ? on.concat(['side']) : on);
        wires(a, W, ws || []);
        if (fx) fx(a);
      }, wait: wait || 3800 };
    };
  };

  var S = [];
  /* ======================= 1. Risk management ======================= */
  var riCode = [
    '# Risk management runs for the whole life',
    '- ISO 14971: the standard for device risk management',
    '- Plan → analyse → evaluate → control → review → watch the field',
    '',
    '# From hazard to harm',
    '- Hazard: a source of harm (too much drug delivered)',
    '- Hazardous situation: a patient is exposed to it',
    '- Harm: injury or damage to health',
    '',
    '# Estimate the risk',
    '- Risk combines the severity and the probability of harm',
    '- A common score: severity × probability on 1–5 scales',
    '- Over-infusion: severity 5 × probability 3 = 15',
    '',
    '# Control it, in this order',
    '- 1 Inherently safe design',
    '- 2 Protective measures in the device or process',
    '- 3 Information for safety (labels, training)',
    '',
    '# After controls',
    '- Anti-free-flow set + occlusion alarm: probability 3 → 1',
    '- Residual risk 5 × 1 = 5: acceptable, benefits outweigh it',
    '- Check that controls add no new risks (alarm fatigue)',
    '',
    '# Takeaway',
    'Design the risk out first; warnings come last'
  ];
  var riAt = finder('md-risk', riCode);
  var RI_SEV = 5, RI_P0 = 3, RI_P1 = 1;
  var riZone = function (s) { return s >= 15 ? 'red' : s >= 8 ? 'amber' : 'green'; };
  var RI_S0 = RI_SEV * RI_P0, RI_S1 = RI_SEV * RI_P1;
  if (RI_S0 !== 15 || RI_S1 !== 5 || riZone(RI_S0) !== 'red' || riZone(RI_S1) !== 'green' || riZone(12) !== 'amber' || riZone(6) !== 'green') throw new Error('md-risk: data');
  var RI_CX = function (s) { return 200 + (s - 1) * 48; }, RI_CY = function (p) { return 60 + (5 - p) * 48; };
  var RI_CELLS = [];
  range(5).forEach(function (pi) { range(5).forEach(function (si) { RI_CELLS.push('m' + (pi + 1) + (si + 1)); }); });
  var RI_LOOP = ['Plan', 'Analyse', 'Evaluate', 'Control', 'Review', 'Watch the field'];
  var RI_LXY = RI_LOOP.map(function (t, k) {
    var an = (-90 + k * 60) * Math.PI / 180;
    return [Math.round(225 + 160 * Math.cos(an) - 60), Math.round(196 + 120 * Math.sin(an) - 20)];
  });
  var RI_CH = [['Hazard', 'too much drug delivered', 'red'], ['Hazardous situation', 'a patient on a free-flowing line', 'amber'], ['Harm', 'overdose injury', 'red']];
  var RI_H = [['1 Safe design', 'anti-free-flow set', 'green'], ['2 Protection', 'occlusion alarm', 'blue'], ['3 Information', 'warning on the label', 'amber']];
  var RI_Z = [['red: not acceptable', 'red'], ['amber: reduce further', 'amber'], ['green: acceptable', 'green']];
  var RI_ALL = ['lp', 'ex', 'sx', 'py', 'mk', 'sc0', 'sc1', 'nr', 'side', 'moral']
    .concat(keys('l', 6), keys('hz', 3), RI_CELLS, keys('h', 3), keys('z', 3));
  var RI_W = ['ring', 'hw0', 'hw1'];
  var RI_M = RI_CELLS.concat(['sx', 'py']);
  var riMk = function (p) { return function (a) { a.move($('mk'), RI_CX(RI_SEV) - 3, RI_CY(p) - 3); }; };
  var ri = lesson(RI_ALL, RI_W, riAt, function (a) { mark(a, keys('h', 3), [], 'on'); });
  S.push({
    level: 'adv', id: 'md-risk', title: 'Risk Management: From Hazard to Residual Risk', pillar: 'Risk', file: 'risk.md',
    tag: 'Every hazard is scored, controlled <b>in a fixed order</b>, and checked again until what remains is acceptable.',
    code: riCode.join('\n'),
    html: svg(wire($('ring'), 'M 65 196 A 160 120 0 1 1 385 196 A 160 120 0 1 1 65 196', { cls: 'dashed' }) +
        wire($('hw0'), 'M 150 128 L 170 128', {}) + wire($('hw1'), 'M 300 128 L 320 128', {})) +
      RI_LOOP.map(function (t, k) { return chip('l' + k, RI_LXY[k][0], RI_LXY[k][1], 120, 40, t, k === 5 ? 'amber' : 'blue'); }).join('') +
      node('lp', 160, 170, 130, 52, 'Risk file', 'one per device', 'purple') +
      RI_CH.map(function (c, k) { return node('hz' + k, 20 + k * 150, 80, 130, 96, c[0], c[1], c[2]); }).join('') +
      tag('ex', 20, 210, 430, 'A hazard only hurts when someone is exposed to it', 'gray') +
      range(5).map(function (pi) {
        return range(5).map(function (si) {
          var p = pi + 1, s = si + 1;
          return cell('m' + p + s, RI_CX(s), RI_CY(p), 44, 44, String(p * s), riZone(p * s));
        }).join('');
      }).join('') +
      hl('sx', 200, 302, 236, 22, 'severity 1 → 5') + hl('py', 196, 34, 240, 22, 'probability 1 (bottom) → 5 (top)') +
      I($('mk'), RI_CX(RI_SEV) - 3, RI_CY(RI_P0) - 3, '', { w: 50, h: 50, cls: P + 'mk hidden' }) +
      RI_Z.map(function (z, k) { return tag('z' + k, 20, 80 + k * 44, 165, z[0], z[1]); }).join('') +
      RI_H.map(function (h, k) { return node('h' + k, 20, 64 + k * 80, 165, 66, h[0], h[1], h[2]); }).join('') +
      tag('sc0', 20, 334, 430, f('Over-infusion: {0} × {1} = {2} · not acceptable', RI_SEV, RI_P0, RI_S0), 'red') +
      tag('sc1', 20, 334, 430, f('Residual risk: {0} × {1} = {2} · acceptable', RI_SEV, RI_P1, RI_S1), 'green') +
      tag('nr', 20, 334, 430, 'New risk? Too many alarms teach staff to ignore them', 'amber') +
      side() + moral('Design the risk out first; warnings come last'),
    steps: [
      ri(['# Risk management runs for the whole life', '- ISO 14971: the standard for device risk management', '- Plan → analyse → evaluate → control → review → watch the field'],
        'Risk management is not a one-off form: under <b>ISO 14971</b> it runs from the first idea until the last device is retired.',
        hd('ISO 14971') + li('The risk management standard for medical devices.') + li('All results live in one <b>risk management file</b>.'),
        keys('l', 6).concat(['lp']), ['ring'], null, 4000),
      ri(['# From hazard to harm', '- Hazard: a source of harm (too much drug delivered)', '- Hazardous situation: a patient is exposed to it', '- Harm: injury or damage to health'],
        'Risk starts with a <b>hazard</b>; it only hurts someone through a <b>hazardous situation</b> that leads to <b>harm</b>.',
        hd('Hazard → harm') + li('Example: an infusion pump could deliver too much drug.') + li('Harm needs exposure: a patient connected to the line.'),
        keys('hz', 3).concat(['ex']), ['hw0', 'hw1'], null, 4200),
      ri(['# Estimate the risk', '- Risk combines the severity and the probability of harm', '- A common score: severity × probability on 1–5 scales'],
        'Each risk gets a <b>severity</b> and a <b>probability</b> score; together they place it on the risk matrix.',
        hd('Risk matrix') + li('The company defines its scales and zones in a risk management plan.') + li('This 1–5 scoring is a common choice, not a rule of the standard.'),
        RI_M.concat(keys('z', 3)), [], null, 4200),
      ri(['- Over-infusion: severity 5 × probability 3 = 15'],
        f('Over-infusion: severity {0} × probability {1} = <b>{2}</b>, in the red zone. It must be reduced.', RI_SEV, RI_P0, RI_S0),
        hd('Scoring one risk') + li('Severity 5: could cause death or serious injury.') + li('Probability 3: could happen now and then without controls.'),
        RI_M.concat(keys('z', 3), ['mk', 'sc0']), [], riMk(RI_P0), 4000),
      ri(['# Control it, in this order', '- 1 Inherently safe design', '- 2 Protective measures in the device or process', '- 3 Information for safety (labels, training)'],
        'Controls follow a fixed order: <b>safe design first</b>, then protective measures, and information for safety last.',
        hd('Order of controls') + li('Design can remove the hazard or make it far less likely.') + li('A warning alone relies on people never making a mistake.'),
        RI_M.concat(keys('h', 3), ['mk', 'sc0']), [], riMk(RI_P0), 4200),
      ri(['- Anti-free-flow set + occlusion alarm: probability 3 → 1'],
        f('An anti-free-flow set and an occlusion alarm cut the probability from {0} to <b>{1}</b>. Severity stays {2}.', RI_P0, RI_P1, RI_SEV),
        hd('Controls at work') + li('Controls usually lower probability; severity rarely changes.') + li('Each control is <b>verified</b>: does it work every time?'),
        RI_M.concat(keys('h', 3), ['mk']), [], function (a) { riMk(RI_P1)(a); mark(a, keys('h', 3), ['h0', 'h1'], 'on'); }, 4000),
      ri(['- Residual risk 5 × 1 = 5: acceptable, benefits outweigh it'],
        f('Residual risk {0} × {1} = <b>{2}</b>: acceptable, and the benefit of the therapy outweighs it.', RI_SEV, RI_P1, RI_S1),
        hd('Benefit-risk') + li('The medical benefit must outweigh the risk that remains.') + li('Residual risks are disclosed in the instructions for use.'),
        RI_M.concat(keys('h', 3), ['mk', 'sc1']), [], function (a) { riMk(RI_P1)(a); mark(a, keys('h', 3), ['h0', 'h1'], 'on'); }, 4000),
      ri(['- 3 Information for safety (labels, training)', '- Check that controls add no new risks (alarm fatigue)'],
        'Check the controls themselves: <b>too many alarms</b> teach staff to ignore them, which is a new risk.',
        hd('New risks from controls') + li('Information for safety comes last, but it is still needed.') + li('Usability engineering tests alarms with real users.'),
        RI_M.concat(keys('h', 3), ['mk', 'nr']), [], function (a) { riMk(RI_P1)(a); mark(a, keys('h', 3), ['h2'], 'on'); }, 4000),
      ri(['# Takeaway', 'Design the risk out first; warnings come last'],
        'Design the risk out first; <b>warnings come last</b>. Field data keeps the risk file up to date.',
        hd('Remember') + li('Complaints may show that a probability was wrong.') + li('Then the risk file and the controls are updated.'),
        RI_M.concat(['mk', 'sc1', 'moral']), [], riMk(RI_P1), 4200)
    ]
  });

  /* ======================= 2. Post-market surveillance and field actions ======================= */
  var pmCode = [
    '# Watch the device in the field',
    '- Sources: complaints, service, literature, registries',
    '',
    '# Complaint handling',
    '- Log every complaint, assess it, decide if it is reportable',
    '- Serious incidents go to the regulator within set deadlines',
    '',
    '# Trend the signals (fictional IP-3)',
    '- Alarm complaints a month: 6 5 7 6 8 11 15 21',
    '- Baseline 6 a month · alert limit 12',
    '- Month 7 crosses the limit: open an investigation',
    '',
    '# Decide the field action',
    '- Risk assessment: how severe, how many units',
    '- Firmware 3.8 runs on 3,600 of 12,000 pumps',
    '- Options: notice to users, software fix, correction on site, recall',
    '',
    '# Close the loop',
    '- CAPA fixes the cause · risk file and design updated',
    '',
    '# Takeaway',
    'Trends find problems before injuries do'
  ];
  var pmAt = finder('md-postmarket', pmCode);
  var PM_N = [6, 5, 7, 6, 8, 11, 15, 21];
  var PM_BASE = sum(PM_N.slice(0, 4)) / 4, PM_LIM = 2 * PM_BASE;
  var PM_FIRST = PM_N.findIndex(function (n) { return n > PM_LIM; });
  var PM_FLEET = 12000, PM_AFF = 3600, PM_PCT = 100 * PM_AFF / PM_FLEET;
  if (PM_BASE !== 6 || PM_LIM !== 12 || PM_FIRST !== 6 || PM_PCT !== 30) throw new Error('md-postmarket: data');
  var PM_PX = 8, PM_Y0 = 290, PM_CX = function (k) { return 110 + k * 42; };
  var PM_SRC = [['Complaints', 'red'], ['Service reports', 'amber'], ['Literature', 'blue'], ['Registries', 'purple']];
  var PM_FL = [['Log', 'every complaint', 'gray'], ['Assess', 'what happened?', 'blue'], ['Reportable?', 'against the rules', 'amber']];
  var PM_OPT = [['Notice to users', 'interim steps', 'blue'], ['Software fix', 'update the firmware', 'green'],
    ['Correction on site', 'repair at the hospital', 'amber'], ['Recall', 'take units back', 'red']];
  var PM_LOOP = [['Field signal', 'red'], ['CAPA', 'amber'], ['Design and risk file', 'blue'], ['Fix in the field', 'green']];
  var PM_LXY = [[155, 46], [300, 146], [155, 246], [10, 146]];
  var PM_ALL = ['pms', 'f3', 'f4', 'bl', 'lim', 'inv', 'rk', 'ub0', 'ub1', 'side', 'moral']
    .concat(keys('sc', 4), keys('f', 3), keys('c', 8), keys('mo', 8), keys('o', 4), keys('lo', 4));
  var PM_W = ['fw0', 'fw1', 'fw2', 'fw3', 'wb', 'wl'].concat(keys('sw', 4), keys('lw', 4));
  var pmCols = function (n) { return keys('c', n).concat(keys('mo', n)); };
  var pm = lesson(PM_ALL, PM_W, pmAt, function (a) { mark(a, keys('o', 4), [], 'on'); });
  S.push({
    level: 'adv', id: 'md-postmarket', title: 'Post-Market Surveillance and Field Actions', pillar: 'Post-market', file: 'postmarket.md',
    tag: 'After launch, makers <b>trend field signals</b> against limits set in advance and act before patients are hurt.',
    code: pmCode.join('\n'),
    html: svg(PM_SRC.map(function (s, k) { return wire($('sw' + k), 'M 160 ' + (84 + k * 64) + ' C 225 ' + (84 + k * 64) + ' 225 190 290 190', {}); }).join('') +
        wire($('fw0'), 'M 150 105 L 170 105', {}) + wire($('fw1'), 'M 300 105 L 320 105', {}) + wire($('fw2'), 'M 385 140 L 385 210', {}) +
        wire($('fw3'), 'M 345 140 C 330 175 260 180 245 210', { cls: 'dashed' }) +
        wire($('wb'), 'M 104 ' + (PM_Y0 - PM_BASE * PM_PX) + ' L 444 ' + (PM_Y0 - PM_BASE * PM_PX), { cls: 'dashed' }) +
        wire($('wl'), 'M 104 ' + (PM_Y0 - PM_LIM * PM_PX) + ' L 444 ' + (PM_Y0 - PM_LIM * PM_PX), { cls: 'dashed' }) +
        wire($('lw0'), 'M 295 74 C 350 74 370 104 370 146', {}) + wire($('lw1'), 'M 370 202 C 370 256 340 274 295 274', {}) +
        wire($('lw2'), 'M 155 274 C 100 274 80 246 80 202', {}) + wire($('lw3'), 'M 80 146 C 80 100 110 74 155 74', {})) +
      PM_SRC.map(function (s, k) { return chip('sc' + k, 20, 60 + k * 64, 140, 48, s[0], s[1]); }).join('') +
      node('pms', 290, 150, 160, 80, 'Post-market surveillance', 'one plan per product', 'purple') +
      PM_FL.map(function (s, k) { return node('f' + k, 20 + k * 150, 70, 130, 70, s[0], s[1], s[2]); }).join('') +
      node('f3', 320, 210, 130, 60, 'Report to regulator', 'serious incidents', 'red') +
      node('f4', 170, 210, 130, 60, 'Record and trend', 'all the others', 'gray') +
      PM_N.map(function (n, k) {
        return I($('c' + k), PM_CX(k), PM_Y0 - n * PM_PX, '<span>' + n + '</span>', { w: 32, h: n * PM_PX, cls: P + 'col ' + (n > PM_LIM ? 'red' : 'blue') + ' hidden' }) +
          hl('mo' + k, PM_CX(k) - 4, PM_Y0 + 4, 40, 20, f('M{0}', k + 1));
      }).join('') +
      hl('bl', 16, PM_Y0 - PM_BASE * PM_PX - 11, 86, 22, f('baseline {0}', PM_BASE)) +
      hl('lim', 16, PM_Y0 - PM_LIM * PM_PX - 11, 86, 22, f('limit {0}', PM_LIM)) +
      tag('inv', 110, 40, 200, 'Investigation opened', 'red') +
      card('rk', 20, 40, 430, hd('Risk assessment · alarm fault') +
        '<div class="field"><i>Severity</i><b>infusions stop; staff tire of alarms</b></div>' +
        '<div class="field"><i>Scope</i><b>' + f('firmware 3.8 only: {0} pumps', num(PM_AFF)) + '</b></div>', 'amber') +
      bar('ub0', 20, 200, 430, 40, f('{0} pumps in use', num(PM_FLEET)), 'gray') +
      bar('ub1', 20, 252, Math.round(430 * PM_PCT / 100), 40, f('{0}%', PM_PCT), 'red') +
      PM_OPT.map(function (o, k) { return node('o' + k, 20, 50 + k * 64, 300, 52, o[0], o[1], o[2]); }).join('') +
      PM_LOOP.map(function (l, k) { return node('lo' + k, PM_LXY[k][0], PM_LXY[k][1], 140, 56, l[0], '', l[1]); }).join('') +
      side() + moral('Trends find problems before injuries do'),
    steps: [
      pm(['# Watch the device in the field', '- Sources: complaints, service, literature, registries'],
        'After launch the maker must <b>watch its devices in the field</b>, using every source it has.',
        hd('Post-market surveillance') + li('A written plan per product: sources, methods, who reviews.') + li('Results feed the risk file and the next design.'),
        keys('sc', 4).concat(['pms']), keys('sw', 4), null, 3800),
      pm(['# Complaint handling', '- Log every complaint, assess it, decide if it is reportable', '- Serious incidents go to the regulator within set deadlines'],
        'Every complaint is logged and assessed; <b>serious incidents are reported to the regulator</b> within set deadlines.',
        hd('Reportable or not') + li('Deadlines depend on the market and on how serious the event is.') + li('Not reportable still means recorded and trended.'),
        keys('f', 3).concat(['f3', 'f4']), ['fw0', 'fw1', 'fw2', 'fw3'], null, 4200),
      pm(['# Trend the signals (fictional IP-3)', '- Alarm complaints a month: 6 5 7 6 8 11 15 21', '- Baseline 6 a month · alert limit 12'],
        f('Alarm complaints for the IP-3 run at about <b>{0} a month</b>: the baseline.', PM_BASE),
        hd('Trending') + li('One complaint rarely proves a problem; a trend can.') + li('Count by type and by version, not only in total.'),
        pmCols(4).concat(['bl']), ['wb'], null, 3800),
      pm(['- Baseline 6 a month · alert limit 12'],
        f('Months 5 and 6 rise to {0} and {1}, still under the <b>alert limit of {2}</b> (twice the baseline).', PM_N[4], PM_N[5], PM_LIM),
        hd('Alert limit') + li('The limit is set in advance, so nobody argues about it later.') + li('Rising but under the limit: watch closely.'),
        pmCols(6).concat(['bl', 'lim']), ['wb', 'wl'], null, 4000),
      pm(['- Month 7 crosses the limit: open an investigation'],
        f('Month {0} hits <b>{1}</b>, over the limit. An investigation opens the same week.', PM_FIRST + 1, PM_N[PM_FIRST]),
        hd('Investigation') + li('Engineers ask: which units, which version, which settings?') + li('Here every case runs firmware 3.8.'),
        pmCols(7).concat(['bl', 'lim', 'inv']), ['wb', 'wl'], function (a) { a.flash($('c6')); }, 4000),
      pm(['# Decide the field action', '- Risk assessment: how severe, how many units', '- Firmware 3.8 runs on 3,600 of 12,000 pumps'],
        f('Month 8 brings {0}. Firmware 3.8 runs on <b>{1} of {2} pumps</b> ({3}%): those are in scope.', PM_N[7], num(PM_AFF), num(PM_FLEET), PM_PCT),
        hd('Severity and scope') + li('False alarms stop infusions and tire staff.') + li('Only units on the affected version need action.'),
        ['rk', 'ub0', 'ub1'], [], null, 4200),
      pm(['- Options: notice to users, software fix, correction on site, recall'],
        'The action follows the risk: Kumo sends a <b>notice to users and a software fix</b>, not a full recall.',
        hd('Field actions') + li('In Japan, recalls and on-site corrections are reported to the authorities.') + li('Aim for the smallest action that fully controls the risk.'),
        keys('o', 4), [], function (a) { mark(a, keys('o', 4), ['o0', 'o1'], 'on'); }, 4200),
      pm(['# Close the loop', '- CAPA fixes the cause · risk file and design updated'],
        'A CAPA fixes the cause, and the <b>risk file and design are updated</b> with what the field taught.',
        hd('Close the loop') + li('The probability in the risk file was too low; now it is corrected.') + li('Effectiveness check: do alarm complaints fall back to the baseline?'),
        keys('lo', 4), keys('lw', 4), null, 4000),
      pm(['# Takeaway', 'Trends find problems before injuries do'],
        'Trends find problems <b>before injuries do</b>, as long as the data is clean and reviewed.',
        hd('Remember') + li('Set limits in advance.') + li('Review trends every month, by type and version.'),
        pmCols(8).concat(['bl', 'lim', 'moral']), ['wb', 'wl'], null, 4200)
    ]
  });

  /* ======================= 3. Software, cybersecurity and AI ======================= */
  var dgCode = [
    '# When software is the device',
    '- SaMD: software that is a medical device on its own',
    '- Software in a device: the firmware in a pump or monitor',
    '- IEC 62304: life-cycle processes for device software',
    '',
    '# Software safety class (IEC 62304)',
    '- A: no injury possible · B: non-serious injury · C: serious injury or death',
    '- Pump dose control could kill if wrong: class C',
    '',
    '# Connected means exposed',
    '- Threat: an attacker changes a pump’s dose limits',
    '- Controls: authentication, signed updates, network segmentation',
    '- SBOM: a list of every software component, to track vulnerabilities',
    '',
    '# AI in the device (fictional ECG model)',
    '- Test set: 200 AF cases, 800 normal',
    '- Sensitivity 90.0% · specificity 95.0%',
    '',
    '# AI in operations',
    '- AI sorts complaints and drafts reports; people decide',
    '',
    '# Keep AI under control',
    '- Lock the model, or agree a change plan with the regulator first',
    '- Watch real-world performance for drift',
    '',
    '# Takeaway',
    'Treat software and AI as part of the device: designed, tested, watched'
  ];
  var dgAt = finder('md-digital', dgCode);
  var DG_AF = 200, DG_NO = 800, DG_TP = 180, DG_TN = 760;
  var DG_FN = DG_AF - DG_TP, DG_FP = DG_NO - DG_TN;
  var DG_SE = (100 * DG_TP / DG_AF).toFixed(1), DG_SP = (100 * DG_TN / DG_NO).toFixed(1);
  var DG_FTP = 168, DG_FSE = (100 * DG_FTP / DG_AF).toFixed(1);
  if (DG_FN !== 20 || DG_FP !== 40 || DG_SE !== '90.0' || DG_SP !== '95.0' || DG_FSE !== '84.0') throw new Error('md-digital: data');
  var DG_CL = [['Class A', 'no injury possible', 'green', 50, 'basic'], ['Class B', 'non-serious injury', 'amber', 90, 'more'], ['Class C', 'serious injury or death', 'red', 136, 'most']];
  var DG_CT = ['Authentication: only known users and systems', 'Signed updates: only Kumo’s firmware runs', 'Segmentation: pumps on their own network'];
  var DG_SB = [['Real-time OS', '3.2'], ['TLS library', '2.6'], ['Bluetooth stack', '5.0'], ['UI toolkit', '7.1']];
  var DG_CM = [['tp', 150, 80, f('{0} found', DG_TP), 'green'], ['fn', 300, 80, f('{0} missed', DG_FN), 'red'],
    ['fp', 150, 160, f('{0} false alarms', DG_FP), 'amber'], ['tn', 300, 160, f('{0} correct', DG_TN), 'green']];
  var DG_BK = [['Possibly reportable', 'red'], ['Product fault', 'amber'], ['Question, no fault', 'gray']];
  var DG_V = [['Model v1.0', 'locked', 'blue'], ['Change plan', 'agreed in advance', 'purple'], ['Model v1.1', 'retrained within the plan', 'green']];
  var DG_ALL = ['sa', 'si', 'iec', 'pc', 'np', 'nn', 'ns', 'na', 'th', 'bk', 'sb', 'sv', 'cha', 'chn', 'rha', 'rhn', 'se', 'sp',
    'ib', 'ai', 'hu', 'ai2', 'df', 'side', 'moral']
    .concat(keys('k', 3), keys('d', 3), keys('ct', 3), DG_CM.map(function (c) { return c[0]; }), keys('b', 3), keys('v', 3));
  var DG_W = ['nw0', 'nw1', 'nw2', 'aw0', 'aw1', 'aw2', 'aw3', 'aw4', 'vw0', 'vw1'];
  var DG_NET = ['np', 'nn', 'ns', 'na'];
  var DG_CMI = DG_CM.map(function (c) { return c[0]; }).concat(['cha', 'chn', 'rha', 'rhn']);
  var dg = lesson(DG_ALL, DG_W, dgAt, function (a) { mark(a, keys('k', 3), [], 'on'); });
  S.push({
    level: 'adv', id: 'md-digital', title: 'Software, Cybersecurity and AI', pillar: 'Digital', file: 'digital.md',
    tag: 'Software can be the device itself; once connected it must be <b>secured</b>, and AI must be <b>tested and watched</b>.',
    code: dgCode.join('\n'),
    html: svg(wire($('nw0'), 'M 150 222 L 170 222', {}) + wire($('nw1'), 'M 290 212 C 305 170 305 130 320 122', {}) +
        wire($('nw2'), 'M 320 318 C 300 290 300 250 290 232', { cls: 'dashed' }) +
        wire($('aw0'), 'M 150 112 L 170 112', {}) +
        range(3).map(function (k) { return wire($('aw' + (k + 1)), 'M 290 112 C 305 112 305 ' + (68 + k * 70) + ' 320 ' + (68 + k * 70), {}); }).join('') +
        wire($('aw4'), 'M 385 236 L 385 258', {}) +
        wire($('vw0'), 'M 150 95 L 170 95', {}) + wire($('vw1'), 'M 300 95 L 320 95', {})) +
      node('sa', 20, 70, 200, 100, 'HeartScan app', 'SaMD: software alone', 'purple') +
      node('si', 240, 70, 210, 100, 'IP-3 pump firmware', 'software in a device', 'blue') +
      tag('iec', 20, 200, 430, 'Both follow IEC 62304', 'gray') +
      DG_CL.map(function (c, k) {
        return node('k' + k, 20 + k * 146, 50, 136, 140, c[0], c[1], c[2]) + bar('d' + k, 20 + k * 146, 206, c[3], 32, c[4], c[2]);
      }).join('') +
      node('pc', 312, 270, 136, 56, 'IP-3 dose control', 'class C', 'red') +
      DG_CT.map(function (t, k) { return tag('ct' + k, 20, 40 + k * 46, 290, t, 'green'); }).join('') +
      node('np', 20, 190, 130, 64, 'IP-3 pump', 'in the ward', 'blue') +
      node('nn', 170, 190, 120, 64, 'Hospital network', '', 'gray') +
      node('ns', 320, 90, 130, 64, 'Drug library server', 'dose limits', 'purple') +
      node('na', 320, 290, 130, 56, 'Attacker', '', 'red') +
      tag('th', 20, 356, 430, 'Threat: dose limits changed without anyone noticing', 'red') +
      tag('bk', 296, 250, 80, 'blocked', 'gray') +
      card('sb', 20, 40, 430, hd('SBOM · IP-3 firmware 4.2 (fictional)') +
        DG_SB.map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''), 'blue') +
      tag('sv', 20, 250, 430, 'New flaw in TLS library 2.6 → assess the risk → patch in 4.3', 'red') +
      hl('cha', 150, 50, 140, 24, 'model says AF') + hl('chn', 300, 50, 140, 24, 'model says normal') +
      blab('rha', 20, 80, 120, 70, 'truly AF') + blab('rhn', 20, 160, 120, 70, 'truly normal') +
      DG_CM.map(function (c) { return cell(c[0], c[1], c[2], 140, 70, c[3], c[4]); }).join('') +
      tag('se', 20, 256, 210, f('Sensitivity {0} ÷ {1} = {2}%', DG_TP, DG_AF, DG_SE), 'green') +
      tag('sp', 240, 256, 210, f('Specificity {0} ÷ {1} = {2}%', DG_TN, DG_NO, DG_SP), 'green') +
      node('ib', 20, 80, 130, 64, 'New complaints', '', 'gray') + node('ai', 170, 80, 120, 64, 'AI triage', 'sorts and drafts', 'purple') +
      DG_BK.map(function (b, k) { return node('b' + k, 320, 40 + k * 70, 130, 56, b[0], '', b[1]); }).join('') +
      node('hu', 170, 258, 280, 52, 'QA specialist reviews and decides', '', 'green') +
      tag('ai2', 20, 326, 430, 'AI drafts, people decide: every decision is recorded', 'blue') +
      DG_V.map(function (v, k) { return node('v' + k, 20 + k * 150, 60, 130, 70, v[0], v[1], v[2]); }).join('') +
      tag('df', 20, 170, 430, f('Field check: sensitivity {0}% with a new sensor → investigate', DG_FSE), 'amber') +
      side() + moral('Treat software and AI as part of the device: designed, tested, watched'),
    steps: [
      dg(['# When software is the device', '- SaMD: software that is a medical device on its own', '- Software in a device: the firmware in a pump or monitor', '- IEC 62304: life-cycle processes for device software'],
        'Software can be a device on its own (<b>SaMD</b>) or run inside one, like pump firmware. Both follow <b>IEC 62304</b>.',
        hd('Device software') + li('SaMD example: an app that analyses an ECG.') + li('IEC 62304 sets how device software is planned, built, tested and maintained.'),
        ['sa', 'si', 'iec'], [], null, 4200),
      dg(['# Software safety class (IEC 62304)', '- A: no injury possible · B: non-serious injury · C: serious injury or death'],
        'IEC 62304 sorts software into <b>safety classes A, B and C</b> by the worst harm it could contribute to.',
        hd('Safety class') + li('Higher class → more documented design, testing and review.') + li('Risk controls outside the software can lower its class.'),
        keys('k', 3).concat(keys('d', 3)), [], null, 4000),
      dg(['- Pump dose control could kill if wrong: class C'],
        'Pump dose control could cause death if it fails, so it is <b>class C</b>: the most rigorous process.',
        hd('Class C work') + li('Detailed design down to software units.') + li('Unit tests, integration tests and full traceability.'),
        keys('k', 3).concat(keys('d', 3), ['pc']), [], function (a) { mark(a, keys('k', 3), ['k2'], 'on'); }, 3800),
      dg(['# Connected means exposed', '- Threat: an attacker changes a pump’s dose limits'],
        'A connected pump talks to a drug library server. An attacker on the network could <b>change dose limits</b>.',
        hd('Cyber threat = safety risk') + li('Cybersecurity risks go into the risk file like any hazard.') + li('Hospitals run many old devices on shared networks.'),
        DG_NET.concat(['th']), ['nw0', 'nw1', 'nw2'], null, 4000),
      dg(['- Controls: authentication, signed updates, network segmentation'],
        'Layered controls block the attack: <b>authentication, signed updates and a separate network</b> for pumps.',
        hd('Defence in depth') + li('No single control is enough.') + li('Security is designed in and tested, including penetration tests.'),
        DG_NET.concat(keys('ct', 3), ['bk']), ['nw0', 'nw1'], null, 4200),
      dg(['- SBOM: a list of every software component, to track vulnerabilities'],
        'An <b>SBOM</b> lists every component in the firmware, so a newly published flaw is found and patched fast.',
        hd('SBOM') + li('Software bill of materials: names and versions of all components.') + li('Many regulators now expect one in submissions.'),
        ['sb', 'sv'], [], null, 4000),
      dg(['# AI in the device (fictional ECG model)', '- Test set: 200 AF cases, 800 normal', '- Sensitivity 90.0% · specificity 95.0%'],
        f('An ECG model finds {0} of {1} atrial fibrillation cases (<b>sensitivity {2}%</b>) and clears {3} of {4} normal ones ({5}%).', DG_TP, DG_AF, DG_SE, DG_TN, DG_NO, DG_SP),
        hd('Clinical performance') + li('Missed cases (false negatives) and false alarms have different harms.') + li('The test set must match the intended patients.'),
        DG_CMI.concat(['se', 'sp']), [], null, 4400),
      dg(['# AI in operations', '- AI sorts complaints and drafts reports; people decide'],
        'AI also helps inside the company: it <b>sorts complaints and drafts reports</b>, and a specialist decides.',
        hd('AI in the QMS') + li('The AI tool is validated for its use, like any quality system software.') + li('People stay accountable for reportability decisions.'),
        ['ib', 'ai', 'hu', 'ai2'].concat(keys('b', 3)), ['aw0', 'aw1', 'aw2', 'aw3', 'aw4'], null, 4200),
      dg(['# Keep AI under control', '- Lock the model, or agree a change plan with the regulator first', '- Watch real-world performance for drift', '# Takeaway', 'Treat software and AI as part of the device: designed, tested, watched'],
        f('Lock the model or agree a <b>change plan</b> in advance, then watch the field: here sensitivity drops to {0}% with a new sensor.', DG_FSE),
        hd('Drift') + li('New sensors, patients or hospitals can change performance.') + li('Monitoring finds drift before it harms patients.'),
        keys('v', 3).concat(['df', 'moral']), ['vw0', 'vw1'], null, 4400)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'md-risk': {
      facts: [['ISO 14971', 'The international standard for applying risk management to medical devices'],
        ['Hazard / hazardous situation / harm', 'Source of harm / exposure to it / the injury itself'],
        ['Risk', 'The combination of the probability of harm and its severity'],
        ['Order of controls', 'Inherently safe design, then protective measures, then information for safety'],
        ['Residual risk', 'The risk left after controls; judged against the benefit of the device']],
      pitfalls: ['Using a warning label as the first control when a design change was possible.',
        'Lowering severity scores to make a risk look acceptable; controls usually change probability.',
        'Closing the risk file at launch and never updating it from field data.'],
      uses: ['Running an FMEA workshop for a new pump feature.', 'Linking each risk control to a requirement and a test in the ALM tool.'],
      interview: [{ q: 'Why do labels and training come last in the order of controls?', a: 'They depend on people reading and following them every time. Design changes and protective measures work even when people make mistakes, so they are tried first.' },
        { q: 'What is the difference between a hazard and a hazardous situation?', a: 'A hazard is a potential source of harm, such as excess drug delivery. A hazardous situation is when a person is exposed to it, such as a patient connected to a free-flowing line.' }]
    },
    'md-postmarket': {
      facts: [['Post-market surveillance', 'Collecting and reviewing field data for as long as the device is used'],
        ['Complaint', 'Any report that a device on the market fell short in quality, safety or performance'],
        ['Vigilance / adverse event report', 'Reporting serious incidents to regulators within set deadlines'],
        ['Field safety corrective action', 'An action in the field to reduce risk: notice, software fix, correction or recall'],
        ['Alert limit', 'A trend threshold set in advance that triggers an investigation']],
      pitfalls: ['Trending only the total number of complaints and missing one rising type.',
        'Setting the alert limit after the data comes in.',
        'Recalling everything when only one version is affected, or doing too little because a recall is costly.'],
      uses: ['Building a monthly complaint trend report by type, version and site.', 'Using UDI and service data to find every affected unit.'],
      interview: [{ q: 'How would you decide between a software fix and a recall?', a: 'By risk: how severe the harm could be, how likely, how many units, and whether an interim measure plus a fix fully controls it. Choose the smallest action that fully controls the risk and document why.' },
        { q: 'Why set alert limits in advance?', a: 'So the decision to investigate is objective and not argued after the fact; it also shows auditors that trending is systematic.' }]
    },
    'md-digital': {
      facts: [['SaMD', 'Software as a medical device: software that is a device without being part of hardware'],
        ['IEC 62304', 'Life-cycle processes for medical device software; safety classes A, B, C'],
        ['SBOM', 'Software bill of materials: every component and version, used to track vulnerabilities'],
        ['Sensitivity / specificity', 'Share of true cases found / share of non-cases correctly cleared'],
        ['Change plans for AI', 'US: predetermined change control plan; Japan also has a scheme to agree planned changes in advance']],
      pitfalls: ['Treating cybersecurity as IT’s problem instead of a patient-safety risk in the risk file.',
        'Testing an AI model on data that does not match the intended patients or sensors.',
        'Letting an AI tool make reportability decisions with no human review or validation.'],
      uses: ['Maintaining an SBOM and watching vulnerability feeds for each firmware version.', 'Monitoring an AI model’s real-world performance by site and sensor type.'],
      interview: [{ q: 'Why is pump dose-control software class C?', a: 'If it fails it could contribute to death or serious injury, and that risk is not fully controlled outside the software, so IEC 62304 requires the most rigorous process.' },
        { q: 'What is model drift and how would you catch it?', a: 'A change in performance because real-world data shifts (new sensors, patients, sites). Catch it with planned monitoring of performance metrics in the field, compared with the validated values.' }]
    }
  });
})();
