/* Chemicals & Materials track — Advanced (level 'adv'): chemical regulation (REACH, CSCL, TSCA, GHS),
 * process safety (HAZOP, risk matrix, LOPA) and digital and AI use cases.
 * Uses window.CHM from core.js. Every step calls one paint(a, k) that sets the full end state of step k.
 * Classes and ids start with chm3- (CSS: advanced.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var C = window.CHM, I = C.I, svg = C.svg, wire = C.wire;
  var card = C.card, moral = C.moral, bar = C.bar, setBar = C.setBar, vis = C.vis, ids = C.ids, tone = C.tone, num = C.num;
  var S = [];

  /* ======================= 7. Chemical Regulation ======================= */
  var rgL = [
    '# Chemical Regulation: REACH, CSCL and GHS',
    'Before a chemical is sold, the law asks: what is it, and is it safe?',
    '',
    '# Know the substance',
    '- Every substance is checked against each country’s inventory',
    '- A new substance must be notified or registered before it is made or imported',
    '',
    '# EU: REACH',
    '- Register with ECHA from 1 tonne a year per company',
    '- “No data, no market”: no registration, no sales',
    '- Substances of very high concern (SVHC) can need authorisation',
    '',
    '# Japan and the US',
    '- Japan: Chemical Substances Control Law (CSCL)',
    '- US: TSCA, run by the EPA; new substances need a pre-manufacture notice',
    '',
    '# Hazard communication: GHS',
    '- Safety data sheet (SDS) with 16 sections',
    '- Label: pictograms, signal word, hazard statements',
    '',
    '# Example: additive AX-12 (fictional)',
    '- Sales plan: EU 15 t, Japan 40 t, US 8 t a year',
    '- Key terms: inventory, registration, SVHC, SDS'
  ];
  var rgAt = C.finder(rgL, 'chm-regulation');
  /* [market, law, tonnes a year, tone] */
  var MK = [['EU', 'REACH', 15, 'blue'], ['Japan', 'CSCL', 40, 'red'], ['US', 'TSCA', 8, 'purple']];
  var REACH_MIN = 1, SDS_SECTIONS = 16;
  var TOTAL_T = MK.reduce(function (s, m) { return s + m[2]; }, 0);
  if (TOTAL_T !== 63 || MK[0][2] < REACH_MIN || SDS_SECTIONS !== 16) throw new Error('chm-regulation: data drifted');
  /* per market: [check row text, new-substance row text] */
  var MROWS = [['Inventory: not listed', 'Register: 15 t ≥ 1 t'], ['Inventory: not listed', 'Notify before making'], ['Inventory: not listed', 'Pre-manufacture notice']];
  var rgHtml =
    card('chm3-rg-ax', 20, 16, 200, 'Additive AX-12',
      '<div class="chm-cap">Anti-corrosion additive</div>' +
      '<div class="field" id="chm3-rg-new"><i>New?</i><b>Yes</b></div>' +
      MK.map(function (m, k) { return '<div class="field"><i>' + m[0] + '</i><b>' + m[2] + ' t</b></div>'; }).join(''), 'gray') +
    MK.map(function (m, k) {
      return card('chm3-rg-m' + k, 236 + k * 184, 16, 172, m[0] + ' · ' + m[1],
        '<div class="field chm3-row" id="chm3-rg-r' + k + 'a"><i>' + MROWS[k][0] + '</i></div>' +
        '<div class="field chm3-row" id="chm3-rg-r' + k + 'b"><i>' + MROWS[k][1] + '</i></div>' +
        (k === 0 ? '<div class="field chm3-row" id="chm3-rg-r0c"><i>SVHC: checked, none</i></div>' : ''), m[3]);
    }).join('') +
    I('chm3-rg-nd', 254, 176, 'No data, no market', { cls: 'chm-tag red hidden' }) +
    card('chm3-rg-terms', 20, 236, 200, 'Key terms', '<div class="chm-chips"><span class="chip purple">Inventory</span>' +
      '<span class="chip purple">Registration</span><span class="chip purple">SVHC</span><span class="chip purple">SDS</span></div>', 'purple') +
    card('chm3-rg-sds', 236, 236, 260, 'Safety data sheet',
      '<div class="chm3-sds">' + ids('chm3-rg-q', SDS_SECTIONS).map(function (id, j) { return '<i id="' + id + '">' + (j + 1) + '</i>'; }).join('') + '</div>' +
      '<div class="chm-cap">16 sections: hazards, first aid, storage, transport…</div>', 'amber') +
    card('chm3-rg-lab', 512, 236, 268, 'GHS label',
      '<div class="chm3-lab"><span class="chm3-dia"><span>!</span></span><div><b>Warning</b><div class="chm-cap">Causes skin irritation</div></div></div>' +
      '<div class="chm-cap">Same pictograms worldwide, local language</div>', 'red') +
    moral('chm3-rg-moral', 'No inventory check, no SDS, no sale: in every market');
  var rgAll = ['chm3-rg-ax', 'chm3-rg-nd', 'chm3-rg-terms', 'chm3-rg-sds', 'chm3-rg-lab', 'chm3-rg-moral'].concat(ids('chm3-rg-m', 3));
  var rgRows = ['chm3-rg-r0a', 'chm3-rg-r0b', 'chm3-rg-r0c', 'chm3-rg-r1a', 'chm3-rg-r1b', 'chm3-rg-r2a', 'chm3-rg-r2b'];
  var rgPaint = function (a, k) {
    var on = ['chm3-rg-ax'];
    if (k >= 1) on = on.concat(ids('chm3-rg-m', 3));
    if (k === 3) on.push('chm3-rg-nd');
    if (k >= 7) on.push('chm3-rg-sds');
    if (k >= 8) on.push('chm3-rg-lab');
    if (k >= 9) on.push('chm3-rg-terms', 'chm3-rg-moral');
    vis(a, rgAll, on);
    /* which rows are lit at step k */
    var lit = [];
    if (k >= 1) lit.push('chm3-rg-r0a', 'chm3-rg-r1a', 'chm3-rg-r2a');
    if (k >= 2) lit.push('chm3-rg-r0b');
    if (k >= 4) lit.push('chm3-rg-r0c');
    if (k >= 5) lit.push('chm3-rg-r1b');
    if (k >= 6) lit.push('chm3-rg-r2b');
    rgRows.forEach(function (id) { a[lit.indexOf(id) >= 0 ? 'rm' : 'add'](id, 'chm-off'); });
    tone(a, 'chm3-rg-m0', k === 3 ? 'red' : 'blue');
    tone(a, 'chm3-rg-new', k === 1 ? 'amber' : '');
    ids('chm3-rg-q', SDS_SECTIONS).forEach(function (id) { a[k >= 7 ? 'rm' : 'add'](id, 'chm-off'); });
    if (k === 2) a.flash('chm3-rg-r0b');
    if (k === 5) a.flash('chm3-rg-r1b');
    if (k === 6) a.flash('chm3-rg-r2b');
  };
  S.push({
    level: 'adv', id: 'chm-regulation', title: 'Chemical Regulation: REACH, CSCL and GHS', pillar: 'Regulation', file: 'regulation.md',
    tag: 'Every market asks <b>what the substance is</b> before it is sold, and <b>GHS</b> tells workers and customers how to handle it.',
    code: rgL.join('\n'),
    html: rgHtml,
    steps: C.steps([
      { line: rgAt('# Chemical Regulation: REACH, CSCL and GHS', 'Before a chemical is sold, the law asks: what is it, and is it safe?', '# Example: additive AX-12 (fictional)', '- Sales plan: EU 15 t, Japan 40 t, US 8 t a year'),
        say: 'The fictional additive <b>AX-12</b> is ready to sell: 15 t a year in the EU, 40 t in Japan and 8 t in the US. First, the law asks: <b>what is it, and is it safe?</b>', wait: 4400 },
      { line: rgAt('# Know the substance', '- Every substance is checked against each country’s inventory', '- A new substance must be notified or registered before it is made or imported'),
        say: 'Each country keeps an <b>inventory</b> of known substances. AX-12 is in none of them, so it is a <b>new substance</b> everywhere.', wait: 4200 },
      { line: rgAt('# EU: REACH', '- Register with ECHA from 1 tonne a year per company'),
        say: 'In the EU, <b>REACH</b> asks each maker or importer to register a substance with ECHA from <b>1 tonne a year</b>. At 15 t, AX-12 needs a registration dossier.', wait: 4400 },
      { line: rgAt('- “No data, no market”: no registration, no sales'),
        say: 'The rule is short: <b>“no data, no market”</b>. Without a registration, the substance cannot be made or sold in the EU.' },
      { line: rgAt('- Substances of very high concern (SVHC) can need authorisation'),
        say: 'Substances of <b>very high concern</b> (SVHC) can need special authorisation for each use. The team checks AX-12 against the list: none.', wait: 4000 },
      { line: rgAt('# Japan and the US', '- Japan: Chemical Substances Control Law (CSCL)'),
        say: 'In Japan, the <b>Chemical Substances Control Law</b> (CSCL) asks for a notification and review <b>before</b> a new substance is made or imported.', wait: 4200 },
      { line: rgAt('- US: TSCA, run by the EPA; new substances need a pre-manufacture notice'),
        say: 'In the US, <b>TSCA</b> is run by the EPA. A new substance needs a <b>pre-manufacture notice</b> before production starts.', wait: 4000 },
      { line: rgAt('# Hazard communication: GHS', '- Safety data sheet (SDS) with 16 sections'),
        say: 'The UN <b>GHS</b> sets how hazards are told. Every product gets a <b>safety data sheet</b> with 16 sections, from hazards and first aid to transport.', wait: 4200 },
      { line: rgAt('- Label: pictograms, signal word, hazard statements'),
        say: 'The <b>label</b> carries a pictogram, a signal word (<b>Danger</b> or <b>Warning</b>) and hazard statements, in the local language.', wait: 4000 },
      { line: rgAt('- Key terms: inventory, registration, SVHC, SDS'),
        say: 'Regulatory work starts months before the first sale. <b>No inventory check, no SDS, no sale</b>, in every market.', wait: 3600 }
    ], rgPaint)
  });

  /* ======================= 8. Process Safety ======================= */
  var psL = [
    '# Process Safety: HAZOP and Layers of Protection',
    'Process safety prevents fires, explosions and toxic releases',
    '',
    '# HAZOP: what if the process goes wrong?',
    '- Split the plant into nodes, e.g. reactor R-101 cooling',
    '- Guide word + parameter = deviation: No flow, More temperature',
    '- For each deviation: causes, consequences, safeguards',
    '',
    '# Rank the risk',
    '- Risk = likelihood × severity, often on a 5 × 5 matrix',
    '',
    '# Layers of protection (LOPA)',
    '- Cooling failure starts 0.1 times a year',
    '- DCS alarm + operator: 1 in 10 fails → 0.01',
    '- SIS trip (SIL 2): 1 in 100 fails → 0.0001',
    '- Relief valve: 1 in 100 fails → 0.000001 a year',
    '- Target: below 0.00001 a year → met',
    '',
    '# Keep the layers healthy',
    '- Test trips, inspect relief valves, review every change (MOC)',
    '- Key terms: HAZOP, deviation, LOPA, SIL'
  ];
  var psAt = C.finder(psL, 'chm-process-safety');
  /* frequencies as powers of ten, to avoid float drift: start 10^-1, each layer divides */
  var START_E = -1, LAYERS = [['DCS alarm', 1], ['SIS trip', 2], ['Relief valve', 2]], TARGET_E = -5;
  var FREQ_E = [START_E];
  LAYERS.forEach(function (l) { FREQ_E.push(FREQ_E[FREQ_E.length - 1] - l[1]); });
  var fmtE = function (e) { return '0.' + new Array(-e).join('0') + '1'; };
  if (FREQ_E.join() !== '-1,-2,-4,-6' || !(FREQ_E[3] < TARGET_E) || fmtE(-4) !== '0.0001') throw new Error('chm-process-safety: data drifted');
  var GW = ['No', 'More', 'Less', 'Reverse', 'Other than'];
  var RISK_BEFORE = [4, 5], RISK_AFTER = [1, 5]; /* [likelihood, severity] */
  var cellCls = function (l, s) { var r = l * s; return r >= 15 ? 'chm-bad' : r >= 8 ? 'chm-hot' : 'chm-ok'; };
  var matrix = '<div class="chm-tbl chm3-mx"><div class="chm-th"></div>' + [1, 2, 3, 4, 5].map(function (s) { return '<div class="chm-th">' + s + '</div>'; }).join('') +
    [5, 4, 3, 2, 1].map(function (l) {
      return '<div class="chm-th">' + l + '</div>' + [1, 2, 3, 4, 5].map(function (s) { return '<div class="' + cellCls(l, s) + '" id="chm3-ps-x' + l + s + '"></div>'; }).join('');
    }).join('') + '</div><div class="chm-cap">Up: likelihood · across: severity</div>';
  var LN = [['Cooling fails', 'Start'], ['DCS alarm', 'Operator acts'], ['SIS trip', 'SIL 2'], ['Relief valve', 'Mechanical'], ['Release', 'Outcome']];
  var psHtml =
    card('chm3-ps-hz', 20, 16, 400, 'HAZOP node: R-101 cooling',
      '<div class="chm-chips" id="chm3-ps-gw">' + GW.map(function (g, j) { return '<span class="chip gray" id="chm3-ps-g' + j + '">' + g + '</span>'; }).join('') + '</div>' +
      '<div class="field" id="chm3-ps-f0"><i>Deviation</i><b>More temperature</b></div>' +
      '<div class="field" id="chm3-ps-f1"><i>Cause</i><b>Cooling pump stops</b></div>' +
      '<div class="field" id="chm3-ps-f2"><i>Consequence</i><b>Runaway, overpressure</b></div>' +
      '<div class="field" id="chm3-ps-f3"><i>Safeguards</i><b>Alarm · SIS · relief</b></div>', 'blue') +
    card('chm3-ps-rk', 440, 16, 340, 'Risk matrix', matrix, 'gray') +
    svg([0, 1, 2, 3].map(function (k) {
      var x = 20 + k * 152 + 140;
      return wire('chm3-ps-w' + k, 'M' + x + ' 296 L' + (x + 12) + ' 296', { cls: 'chm-w-red hidden', marker: 'url(#m-arrow)' });
    }).join('')) +
    LN.map(function (n, k) {
      return I('chm3-ps-n' + k, 20 + k * 152, 250, n[0] + '<small>' + n[1] + '</small><div class="chm3-fq" id="chm3-ps-v' + k + '"></div>',
        { w: 140, cls: 'card chm-node chm3-ln ' + (k === 0 ? 'red' : k === 4 ? 'gray' : 'green') + ' hidden' });
    }).join('') +
    I('chm3-ps-tg', 580, 358, 'Target 0.00001 → met', { cls: 'chm-tag green hidden' }) +
    moral('chm3-ps-moral', 'Find the deviations, then stack independent layers');
  var psAll = ['chm3-ps-hz', 'chm3-ps-rk', 'chm3-ps-gw', 'chm3-ps-f0', 'chm3-ps-f1', 'chm3-ps-f2', 'chm3-ps-f3', 'chm3-ps-tg', 'chm3-ps-moral'].concat(ids('chm3-ps-n', 5), ids('chm3-ps-w', 4));
  var psPaint = function (a, k) {
    var on = ['chm3-ps-hz'];
    if (k >= 2) on.push('chm3-ps-gw', 'chm3-ps-f0');
    if (k >= 3) on.push('chm3-ps-f1', 'chm3-ps-f2', 'chm3-ps-f3');
    if (k >= 4) on.push('chm3-ps-rk');
    if (k >= 5) on.push('chm3-ps-n0');
    if (k >= 6) on.push('chm3-ps-n1', 'chm3-ps-w0');
    if (k >= 7) on.push('chm3-ps-n2', 'chm3-ps-w1');
    if (k >= 8) on.push('chm3-ps-n3', 'chm3-ps-w2', 'chm3-ps-n4', 'chm3-ps-w3', 'chm3-ps-tg');
    if (k >= 9) on.push('chm3-ps-moral');
    vis(a, psAll, on);
    GW.forEach(function (g, j) { tone(a, 'chm3-ps-g' + j, j === 1 && k >= 2 ? 'red' : 'gray'); });
    tone(a, 'chm3-ps-hz', k === 1 ? 'amber' : 'blue');
    /* frequency after each layer */
    var shown = k >= 8 ? 4 : k >= 7 ? 3 : k >= 6 ? 2 : k >= 5 ? 1 : 0;
    for (var j = 0; j < 4; j++) a.text('chm3-ps-v' + j, j < shown ? fmtE(FREQ_E[j]) + ' /yr' : '');
    a.text('chm3-ps-v4', k >= 8 ? fmtE(FREQ_E[3]) + ' /yr' : '');
    /* the marker in the risk matrix */
    var at = k >= 8 ? RISK_AFTER : RISK_BEFORE;
    [1, 2, 3, 4, 5].forEach(function (l) { [1, 2, 3, 4, 5].forEach(function (s) { a.text('chm3-ps-x' + l + s, l === at[0] && s === at[1] ? '●' : ''); }); });
    if (k === 4) a.flash('chm3-ps-x' + RISK_BEFORE[0] + RISK_BEFORE[1]);
    if (k === 8) a.flash('chm3-ps-tg');
  };
  S.push({
    level: 'adv', id: 'chm-process-safety', title: 'Process Safety: HAZOP and Layers of Protection', pillar: 'Risk', file: 'process-safety.md',
    tag: '<b>HAZOP</b> finds what can go wrong; <b>layers of protection</b> make it rare enough to accept.',
    code: psL.join('\n'),
    html: psHtml,
    steps: C.steps([
      { line: psAt('# Process Safety: HAZOP and Layers of Protection', 'Process safety prevents fires, explosions and toxic releases'),
        say: '<b>Process safety</b> is about the rare, big events: fires, explosions and toxic releases. It is a different job from everyday workplace safety.', wait: 4000 },
      { line: psAt('# HAZOP: what if the process goes wrong?', '- Split the plant into nodes, e.g. reactor R-101 cooling'),
        say: 'A <b>HAZOP</b> study splits the plant into <b>nodes</b>, such as the cooling of reactor R-101, and asks a team of engineers and operators what could go wrong there.', wait: 4400 },
      { line: psAt('- Guide word + parameter = deviation: No flow, More temperature'),
        say: 'A <b>guide word</b> plus a parameter gives a <b>deviation</b>: “No” + flow, “More” + temperature. Here: <b>more temperature</b>.', wait: 4000 },
      { line: psAt('- For each deviation: causes, consequences, safeguards'),
        say: 'For each deviation the team writes the <b>cause</b> (cooling pump stops), the <b>consequence</b> (a runaway reaction) and the <b>safeguards</b> already there.', wait: 4400 },
      { line: psAt('# Rank the risk', '- Risk = likelihood × severity, often on a 5 × 5 matrix'),
        say: 'Then they rank the risk: <b>likelihood × severity</b>. A runaway is severity 5; without protection it sits in the <b>red</b>.', wait: 4000 },
      { line: psAt('# Layers of protection (LOPA)', '- Cooling failure starts 0.1 times a year'),
        say: '<b>LOPA</b> (layer of protection analysis) puts numbers on it. The cooling pump fails about <b>0.1 times a year</b>: once in ten years.', wait: 4000 },
      { line: psAt('- DCS alarm + operator: 1 in 10 fails → 0.01'),
        say: 'First layer: a <b>DCS alarm</b> and the operator. It fails about 1 time in 10, so only <b>0.01</b> a year get past it.' },
      { line: psAt('- SIS trip (SIL 2): 1 in 100 fails → 0.0001'),
        say: 'Second layer: the independent <b>SIS trip</b>, built to safety integrity level <b>SIL 2</b>. 1 in 100 fails: <b>0.0001</b> a year.', wait: 4000 },
      { line: psAt('- Relief valve: 1 in 100 fails → 0.000001 a year', '- Target: below 0.00001 a year → met'),
        say: 'Third layer: a mechanical <b>relief valve</b>. A release now happens about once in a million years, below the <b>0.00001</b> target. The risk moves to green.', wait: 4400 },
      { line: psAt('# Keep the layers healthy', '- Test trips, inspect relief valves, review every change (MOC)', '- Key terms: HAZOP, deviation, LOPA, SIL'),
        say: 'The numbers hold only if the layers work: <b>test the trips, inspect the valves</b> and review every change through <b>MOC</b> (management of change).', wait: 4200 }
    ], psPaint)
  });

  /* ======================= 9. Digital and AI Use Cases ======================= */
  var aiL = [
    '# Digital and AI Use Cases in Chemicals',
    'Pick use cases by value and by how ready the data is',
    '',
    '# Five common use cases',
    '- Soft sensor: predict a lab result from process data',
    '- Predictive maintenance: spot pump and compressor faults early',
    '- Advanced process control: run closer to the best point',
    '- Materials informatics: choose the next experiment with a model',
    '- Generative AI: draft SDS and regulatory text for experts to check',
    '',
    '# Size the value (fictional line, 300 kt of feed a year)',
    '- +0.5 point of yield = 1.5 kt more product from the same feed',
    '- 1.5 kt × ¥200 per kg = ¥300 million more sales a year',
    '',
    '# Check readiness',
    '- Data: years of historian and LIMS data, joined by sample time',
    '- People: operators trust and use the result',
    '- Safety: a model advises; the DCS and SIS still decide',
    '',
    '# Materials informatics (fictional lab)',
    '- Target found in 40 experiments instead of 200',
    '- Key terms: soft sensor, APC, materials informatics, MLOps'
  ];
  var aiAt = C.finder(aiL, 'chm-digital-ai');
  /* [name, x, y on stage (right = more ready, up = more value), tone, input, output] */
  var UC = [
    ['Soft sensor', 262, 116, 'green', 'Temperature, torque, feed', 'Viscosity every minute'],
    ['Predictive maintenance', 226, 176, 'blue', 'Vibration, current', 'Fault warning weeks early'],
    ['Process control', 140, 76, 'purple', 'Live plant data', 'Better set points'],
    ['Materials informatics', 44, 116, 'amber', 'Past experiments', 'The next recipe to test'],
    ['Generative AI', 300, 220, 'gray', 'Specs, test data', 'A draft SDS to check']
  ];
  var FEED_KT = 300, YIELD_PT = 0.5, PRICE = 200;
  var EXTRA_T = FEED_KT * 1000 * YIELD_PT / 100, SALES = EXTRA_T * 1000 * PRICE;
  var EXP_OLD = 200, EXP_NEW = 40;
  if (EXTRA_T !== 1500 || SALES !== 300000000 || EXP_OLD / EXP_NEW !== 5) throw new Error('chm-digital-ai: data drifted');
  var aiHtml =
    card('chm3-ai-mx', 20, 16, 440, 'Value vs readiness', '<div class="chm3-mxa"></div>', 'gray') +
    I('chm3-ai-q', 372, 56, 'Start here', { cls: 'chm-tag green hidden' }) +
    I('chm3-ai-ax', 300, 258, 'Readiness →', { cls: 'label hidden' }) +
    I('chm3-ai-ay', 32, 44, '↑ Value', { cls: 'label hidden' }) +
    UC.map(function (u, k) { return I('chm3-ai-u' + k, u[1], u[2], u[0], { cls: 'chip ' + u[3] + ' hidden' }); }).join('') +
    UC.map(function (u, k) {
      return card('chm3-ai-d' + k, 480, 16, 300, u[0],
        '<div class="field"><i>In</i><b>' + u[4] + '</b></div><div class="field"><i>Out</i><b>' + u[5] + '</b></div>', u[3]);
    }).join('') +
    card('chm3-ai-mi', 480, 16, 300, 'Materials informatics',
      bar('chm3-ai-e0', 'Trial and error', 'gray', 110) + bar('chm3-ai-e1', 'With a model', 'amber', 110) +
      '<div class="chm-cap">Experiments to reach the target (fictional lab)</div>', 'amber') +
    card('chm3-ai-val', 20, 290, 440, 'Size the value: 300 kt of feed a year',
      '<div class="field"><i>+0.5 point of yield</i><b>+' + num(EXTRA_T) + ' t product</b></div>' +
      '<div class="field"><i>× ¥200 per kg</i><b>¥300 M a year</b></div>', 'green') +
    card('chm3-ai-rd', 480, 150, 300, 'Readiness check',
      '<div class="field" id="chm3-ai-r0"><i>Data</i><b>Historian + LIMS</b></div>' +
      '<div class="field" id="chm3-ai-r1"><i>People</i><b>Operators trust it</b></div>' +
      '<div class="field" id="chm3-ai-r2"><i>Safety</i><b>Model advises only</b></div>', 'blue') +
    moral('chm3-ai-moral', 'High value and ready data first; the model advises, the plant decides');
  var aiAll = ['chm3-ai-mx', 'chm3-ai-q', 'chm3-ai-ax', 'chm3-ai-ay', 'chm3-ai-mi', 'chm3-ai-val', 'chm3-ai-rd', 'chm3-ai-r0', 'chm3-ai-r1', 'chm3-ai-r2', 'chm3-ai-moral']
    .concat(ids('chm3-ai-u', 5), ids('chm3-ai-d', 5));
  var aiPaint = function (a, k) {
    var on = ['chm3-ai-mx', 'chm3-ai-ax', 'chm3-ai-ay'].concat(ids('chm3-ai-u', Math.min(5, k)));
    if (k >= 1 && k <= 5) on.push('chm3-ai-d' + (k - 1));
    if (k >= 6) on.push('chm3-ai-q', 'chm3-ai-val');
    if (k >= 7 && k !== 8) on.push('chm3-ai-rd', 'chm3-ai-r0', 'chm3-ai-r1', 'chm3-ai-r2');
    if (k === 8) on.push('chm3-ai-mi');
    if (k >= 9) on.push('chm3-ai-moral');
    vis(a, aiAll, on);
    setBar(a, 'chm3-ai-e0', k === 8 ? 100 : 0, String(EXP_OLD));
    setBar(a, 'chm3-ai-e1', k === 8 ? EXP_NEW / EXP_OLD * 100 : 0, String(EXP_NEW));
    UC.forEach(function (u, j) { a[k >= 6 && k !== 8 && j !== 0 && j !== 2 ? 'add' : 'rm']('chm3-ai-u' + j, 'chm-off'); });
    if (k >= 1 && k <= 5) a.flash('chm3-ai-u' + (k - 1));
  };
  S.push({
    level: 'adv', id: 'chm-digital-ai', title: 'Digital and AI Use Cases in Chemicals', pillar: 'AI', file: 'digital-ai.md',
    tag: 'Rank AI use cases by <b>value</b> and by <b>data readiness</b>, and keep the model in an <b>advisory</b> role.',
    code: aiL.join('\n'),
    html: aiHtml,
    steps: C.steps([
      { line: aiAt('# Digital and AI Use Cases in Chemicals', 'Pick use cases by value and by how ready the data is', '# Five common use cases'),
        say: 'Chemical companies hear about AI every week. The useful question is: <b>how much value</b>, and <b>how ready is the data</b>?', wait: 3800 },
      { line: aiAt('- Soft sensor: predict a lab result from process data'),
        say: 'A <b>soft sensor</b> predicts a lab result, such as viscosity, every minute from process data the historian already has. High value, high readiness.', wait: 4400 },
      { line: aiAt('- Predictive maintenance: spot pump and compressor faults early'),
        say: '<b>Predictive maintenance</b> watches vibration and motor current to warn of a pump or compressor fault weeks before it fails.', wait: 4000 },
      { line: aiAt('- Advanced process control: run closer to the best point'),
        say: '<b>Advanced process control</b> (APC) moves set points so the unit runs closer to its best point. Big value, but it needs skilled engineers.', wait: 4200 },
      { line: aiAt('- Materials informatics: choose the next experiment with a model'),
        say: '<b>Materials informatics</b> uses models of past experiments to pick the next recipe to test. High value in R&D, but data is often scattered.', wait: 4400 },
      { line: aiAt('- Generative AI: draft SDS and regulatory text for experts to check'),
        say: '<b>Generative AI</b> can draft safety data sheets and regulatory text from test data. Experts must still check every line.', wait: 4000 },
      { line: aiAt('# Size the value (fictional line, 300 kt of feed a year)', '- +0.5 point of yield = 1.5 kt more product from the same feed', '- 1.5 kt × ¥200 per kg = ¥300 million more sales a year'),
        say: 'Size it in money. On a line using 300 kt of feed, half a point of yield is <b>1.5 kt more product</b>: about <b>¥300 million</b> a year at ¥200 per kg.', wait: 4600 },
      { line: aiAt('# Check readiness', '- Data: years of historian and LIMS data, joined by sample time', '- People: operators trust and use the result', '- Safety: a model advises; the DCS and SIS still decide'),
        say: 'Then check readiness: <b>data</b> joined by sample time, <b>people</b> who trust the result, and <b>safety</b>: the model advises; the DCS and SIS still decide.', wait: 4600 },
      { line: aiAt('# Materials informatics (fictional lab)', '- Target found in 40 experiments instead of 200'),
        say: 'In R&D the gain is speed. A fictional lab reached its target in <b>40 experiments instead of 200</b>, five times fewer.', wait: 4000 },
      { line: aiAt('- Key terms: soft sensor, APC, materials informatics, MLOps'),
        say: '<b>MLOps</b> keeps models monitored and retrained. Start with <b>high value and ready data</b>; the model advises, the plant decides.', wait: 3800 }
    ], aiPaint)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chm-regulation': {
      facts: [
        ['REACH', 'EU regulation for registration, evaluation, authorisation and restriction of chemicals; dossiers go to ECHA'],
        ['CSCL', 'Japan’s Chemical Substances Control Law: new substances are notified and reviewed before they are made or imported'],
        ['TSCA', 'US Toxic Substances Control Act, run by the EPA; new substances need a pre-manufacture notice'],
        ['Inventory', 'A country’s list of substances already on its market'],
        ['GHS', 'UN Globally Harmonized System for classifying hazards and showing them on labels and SDSs'],
        ['SDS', 'Safety data sheet with 16 sections, from identification to transport and other information']
      ],
      pitfalls: [
        'Starting regulatory work after the sales launch is planned: registrations and reviews can take months.',
        'Assuming one registration covers every country: each market has its own inventory and rules.',
        'Translating an SDS word by word instead of following the local format and classification rules.'
      ],
      uses: [
        'Building a regulatory checklist per product and market into the product launch process.',
        'Linking the product master in the ERP to SDS versions, so the right sheet ships with every order.'
      ],
      interview: [
        { q: 'What does “no data, no market” mean under REACH?', a: 'A substance made or imported in the EU at 1 tonne a year or more per company must be registered with data on its properties; without registration it cannot be sold there.' },
        { q: 'Why does a global chemical company need a regulatory system?', a: 'Each product must be checked against many inventories, with SDSs and labels per country and language, and the data must stay in step with formulation changes.' }
      ]
    },
    'chm-process-safety': {
      facts: [
        ['HAZOP', 'A structured team review that applies guide words to each node to find deviations'],
        ['Deviation', 'Guide word + parameter, e.g. “No flow” or “More temperature”'],
        ['LOPA', 'Layer of protection analysis: multiplies event frequency by each layer’s chance of failure'],
        ['SIL', 'Safety integrity level of a safety function; SIL 2 fails on demand between 1 in 100 and 1 in 1,000'],
        ['MOC', 'Management of change: review of any change to process, equipment or materials before it is made']
      ],
      pitfalls: [
        'Counting two layers that share a sensor or a power supply as independent.',
        'Bypassing a trip “just for this batch” and forgetting to restore it.',
        'Running a HAZOP once and never revisiting it after changes to the plant or the chemistry.'
      ],
      uses: [
        'Deciding whether a new SIS function is needed and what SIL it must meet.',
        'Feeding HAZOP actions into a tracking system with owners and dates.'
      ],
      interview: [
        { q: 'An event happens 0.1 times a year. Two independent layers each fail 1 time in 100. What is the result?', a: '0.1 × 0.01 × 0.01 = 0.00001 a year, about once in 100,000 years.' },
        { q: 'Why must protection layers be independent?', a: 'If one failure, such as a shared sensor, can disable two layers, the real risk is far higher than the multiplied numbers show.' }
      ]
    },
    'chm-digital-ai': {
      facts: [
        ['Soft sensor', 'A model that estimates a hard-to-measure value from process data in real time'],
        ['Predictive maintenance', 'Using condition data to repair equipment before it fails'],
        ['APC', 'Advanced process control: multivariable control that moves set points toward an optimum'],
        ['Materials informatics', 'Data science and models used to design materials and choose experiments'],
        ['MLOps', 'Practices to deploy, monitor and retrain models safely']
      ],
      pitfalls: [
        'Starting from an algorithm instead of a costly problem the plant already knows.',
        'Training on lab data joined at the test time rather than the sample time.',
        'Letting a model write directly to the control system without MOC and a safe fallback.'
      ],
      uses: [
        'Building a use-case portfolio ranked by value and readiness for a client’s plant.',
        'Using generative AI to draft regulatory documents, with expert review and change records.'
      ],
      interview: [
        { q: 'Which AI use case would you start with in a resin plant, and why?', a: 'Often a soft sensor for a key quality value: the data is already in the historian and LIMS, the value is clear in fewer reworked batches, and it can run as advice.' },
        { q: 'How do you keep an AI model safe in a plant?', a: 'Keep it advisory or within limits set by the DCS, keep the SIS independent, go through MOC, and monitor its accuracy with a fallback to lab tests.' }
      ]
    }
  });
})();
