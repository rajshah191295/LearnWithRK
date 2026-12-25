/* Chemicals & Materials track — Intermediate (level 'mid'): recipes and ISA-88, the plant IT stack
 * (DCS, SIS, historian, LIMS, MES, ERP: the sample architecture diagram), and plant KPIs.
 * Uses window.CHM from core.js. Every step calls one paint(a, k) that sets the full end state of step k.
 * Classes and ids start with chm2- (CSS: intermediate.css). People, companies and figures are fictional. */
(function () {
  'use strict';
  var C = window.CHM, I = C.I, svg = C.svg, wire = C.wire;
  var card = C.card, moral = C.moral, bar = C.bar, setBar = C.setBar, vis = C.vis, ids = C.ids, tone = C.tone, num = C.num;
  var S = [];

  /* ======================= 4. Recipes and ISA-88 ======================= */
  var raL = [
    '# Recipes and ISA-88',
    'ISA-88 (also IEC 61512) is a common model for batch control',
    '',
    '# Four recipe levels',
    '- General: the chemistry, no equipment (from R&D)',
    '- Site: adapted to one site’s raw materials and rules',
    '- Master: written for one process cell and its equipment',
    '- Control: one copy per batch, with a batch ID',
    '',
    '# The procedure, broken down',
    '- Procedure → unit procedure → operation → phase',
    '- Make resin R-7 → in reactor R-101 → React → Heat to 85 °C',
    '',
    '# Equipment does the work',
    '- A phase is a reusable function in the DCS: Charge, Heat, Agitate',
    '- The recipe only passes parameters: 1,200 kg, 85 °C, 5 h',
    '- New product = new recipe parameters, not new control code',
    '',
    '# The batch record',
    '- Every phase logs set points, actual values and times',
    '- Key terms: recipe, unit, phase, electronic batch record'
  ];
  var raAt = C.finder(raL, 'chm-isa88-recipes');
  var LEVELS = [['General recipe', 'Chemistry only · R&D', 'gray'], ['Site recipe', 'Local materials and rules', 'blue'],
    ['Master recipe', 'One process cell', 'purple'], ['Control recipe', 'Batch B-24117', 'green']];
  var PROC = [['Procedure', 'Make resin R-7'], ['Unit procedure', 'In reactor R-101'], ['Operation', 'React'], ['Phase', 'Heat to 85 °C']];
  var PHASES = ['Charge', 'Heat', 'Agitate', 'Cool', 'Discharge'];
  /* [phase, parameter label, R-7 value, R-9 value, actual for batch B-24117 (R-7)] */
  var PARAMS = [['Charge', 'Amount', '1,200 kg', '900 kg', '1,198 kg'], ['Heat', 'Target', '85 °C', '70 °C', '85.4 °C'], ['React', 'Time', '5 h', '3 h', '5.2 h']];
  if (LEVELS.length !== 4 || PROC.length !== 4 || PARAMS.length !== 3) throw new Error('chm-isa88-recipes: data drifted');
  var raHtml =
    LEVELS.map(function (l, k) {
      return I('chm2-ra-l' + k, 20, 16 + k * 72, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 260, cls: 'card chm-c chm2-lv ' + l[2] + ' hidden' });
    }).join('') +
    card('chm2-ra-pr', 300, 16, 480, 'Procedural model',
      PROC.map(function (p, k) {
        return '<div class="chm2-pr" id="chm2-ra-p' + k + '" style="margin-left:' + (k * 22) + 'px"><i>' + p[0] + '</i><b id="chm2-ra-pv' + k + '">' + p[1] + '</b></div>';
      }).join(''), 'blue') +
    card('chm2-ra-ph', 300, 214, 480, 'Phases in the DCS, reactor R-101',
      '<div class="chm-chips">' + PHASES.map(function (p, k) { return '<span class="chip gray" id="chm2-ra-c' + k + '">' + p + '</span>'; }).join('') + '</div>' +
      '<div id="chm2-ra-pa">' + PARAMS.map(function (p, k) {
        return '<div class="field"><i>' + p[0] + ' · ' + p[1] + '</i><b id="chm2-ra-v' + k + '"></b></div>';
      }).join('') + '</div>', 'amber') +
    I('chm2-ra-r9', 640, 222, 'Resin R-9', { cls: 'chm-tag purple hidden' }) +
    card('chm2-ra-rec', 20, 16, 260, 'Batch record B-24117',
      '<div class="chm-tbl chm2-rec"><div class="chm-th">Phase</div><div class="chm-th">Set</div><div class="chm-th">Actual</div>' +
      PARAMS.map(function (p) { return '<div class="chm-rh">' + p[0] + '</div><div>' + p[2] + '</div><div class="chm-ok">' + p[4] + '</div>'; }).join('') +
      '</div><div class="chm-cap">Signed electronically, kept for audits and complaints</div>', 'green') +
    moral('chm2-ra-moral', 'Recipes say what to make; equipment phases know how');
  var raAll = ids('chm2-ra-l', 4).concat(['chm2-ra-pr', 'chm2-ra-pa', 'chm2-ra-ph', 'chm2-ra-r9', 'chm2-ra-rec', 'chm2-ra-moral'], ids('chm2-ra-p', 4));
  var raPaint = function (a, k) {
    var on = k < 9 ? ids('chm2-ra-l', Math.min(4, k + 1)) : ['chm2-ra-rec', 'chm2-ra-moral'];
    if (k >= 4) on = on.concat(['chm2-ra-pr'], ids('chm2-ra-p', 4));
    if (k >= 6) on.push('chm2-ra-ph');
    if (k >= 7) on.push('chm2-ra-pa');
    if (k === 8) on.push('chm2-ra-r9');
    vis(a, raAll, on);
    PROC.forEach(function (p, j) { a[k >= 5 ? 'rm' : 'add']('chm2-ra-pv' + j, 'chm-off'); });
    PHASES.forEach(function (p, j) { tone(a, 'chm2-ra-c' + j, k >= 7 && j <= 1 ? 'amber' : 'gray'); });
    PARAMS.forEach(function (p, j) { a.text('chm2-ra-v' + j, k === 8 ? p[3] : p[2]); });
    if (k <= 3) a.flash('chm2-ra-l' + k);
    if (k === 8) a.flash('chm2-ra-pa');
  };
  S.push({
    level: 'mid', id: 'chm-isa88-recipes', title: 'Recipes and ISA-88', pillar: 'Processes', file: 'isa88-recipes.md',
    tag: 'ISA-88 splits batch control into <b>recipes</b> that say what to make and <b>equipment phases</b> that know how.',
    code: raL.join('\n'),
    html: raHtml,
    steps: C.steps([
      { line: raAt('# Recipes and ISA-88', 'ISA-88 (also IEC 61512) is a common model for batch control', '# Four recipe levels', '- General: the chemistry, no equipment (from R&D)'),
        say: '<b>ISA-88</b> is a common model for batch control. It starts with the <b>general recipe</b>: the chemistry from R&D, with no equipment in it.', wait: 4000 },
      { line: raAt('- Site: adapted to one site’s raw materials and rules'),
        say: 'The <b>site recipe</b> adapts it to one site: the raw materials it can buy, its local rules and language.' },
      { line: raAt('- Master: written for one process cell and its equipment'),
        say: 'The <b>master recipe</b> is written for one process cell: these reactors, these pumps, these sizes.' },
      { line: raAt('- Control: one copy per batch, with a batch ID'),
        say: 'Each batch gets its own <b>control recipe</b>, a copy of the master with a batch ID such as <b>B-24117</b>.' },
      { line: raAt('# The procedure, broken down', '- Procedure → unit procedure → operation → phase'),
        say: 'Inside, the procedure is broken down in four levels: <b>procedure → unit procedure → operation → phase</b>.' },
      { line: raAt('- Make resin R-7 → in reactor R-101 → React → Heat to 85 °C'),
        say: 'For example: make resin R-7, in reactor R-101, the React operation, and its phase <b>Heat to 85 °C</b>.' },
      { line: raAt('# Equipment does the work', '- A phase is a reusable function in the DCS: Charge, Heat, Agitate'),
        say: 'A <b>phase</b> is a reusable function in the control system: Charge, Heat, Agitate. It is written and tested once per piece of equipment.', wait: 4000 },
      { line: raAt('- The recipe only passes parameters: 1,200 kg, 85 °C, 5 h'),
        say: 'The recipe only passes <b>parameters</b> to the phases: 1,200 kg, 85 °C, 5 hours.' },
      { line: raAt('- New product = new recipe parameters, not new control code'),
        say: 'Resin R-9 uses the same phases with different values. A <b>new product is a new recipe</b>, not new control code.', wait: 4000 },
      { line: raAt('# The batch record', '- Every phase logs set points, actual values and times', '- Key terms: recipe, unit, phase, electronic batch record'),
        say: 'Every phase logs set points and actual values into the <b>electronic batch record</b>. Recipes say what to make; phases know how.', wait: 4200 }
    ], raPaint)
  });

  /* ======================= 5. DCS, Historian and Lab Systems ======================= */
  var dsL = [
    '# DCS, Historian and Lab Systems',
    'A sample architecture of a chemical plant',
    '',
    '# Control layer (OT)',
    '- Field: transmitters and valves, e.g. TT-101 reactor temperature',
    '- DCS: controllers run each loop every second; operators use the HMI',
    '- SIS: a separate safety system that trips the plant at a hard limit',
    '',
    '# Data layer',
    '- Historian: stores every tag as a time series for years',
    '- 600 tags × 1 value a second = 51.8 million values a day',
    '- Compression keeps only the points that change the trend',
    '',
    '# Lab and business layer',
    '- LIMS: samples, tests, specs and certificates of analysis',
    '- MES / batch system: orders, recipes and batch records',
    '- ERP: sales orders, stock and costs',
    '',
    '# Between OT and IT',
    '- A DMZ holds a copy of the historian for office users',
    '- No direct path from the office network to the DCS',
    '- Key terms: tag, loop, interlock, DMZ'
  ];
  var dsAt = C.finder(dsL, 'chm-dcs-historian');
  var TAGS = 600, PER_DAY = 86400, VALUES = TAGS * PER_DAY, KEPT = 2400;
  var SAVED = Math.round((1 - KEPT / PER_DAY) * 100);
  if (VALUES !== 51840000 || SAVED !== 97) throw new Error('chm-dcs-historian: data drifted');
  var node = function (id, x, y, name, sub, t) {
    return I(id, x, y, name + '<small>' + sub + '</small>', { w: 150, cls: 'card chm2-nd ' + t + ' hidden' });
  };
  var dsHtml =
    I('chm2-ds-dmz', 10, 92, '<span class="region-l">DMZ</span>', { w: 510, h: 66, cls: 'region hidden' }) +
    svg(
      wire('chm2-ds-w0', 'M95 270 L250 232', { cls: 'chm-w-blue hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w1', 'M280 232 L280 268', { cls: 'chm-w-blue hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w2', 'M435 268 L435 234', { cls: 'chm-w-red hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w3', 'M190 202 L172 202', { cls: 'chm-w-green hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w4', 'M95 172 L95 125 L188 125', { cls: 'chm-w-green hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w5', 'M265 100 L265 72', { cls: 'chm-w-green hidden', marker: 'url(#m-arrow)' }) +
      wire('chm2-ds-w6', 'M190 42 L172 42', { cls: 'chm-w-purple hidden', marker: 'url(#m-arrow)' })) +
    node('chm2-ds-erp', 20, 14, 'ERP', 'Orders, stock, cost', 'purple') +
    node('chm2-ds-mes', 190, 14, 'MES / batch', 'Recipes, records', 'purple') +
    node('chm2-ds-lims', 360, 14, 'LIMS', 'Samples, specs', 'purple') +
    node('chm2-ds-cp', 190, 100, 'Historian copy', 'Read-only', 'green') +
    node('chm2-ds-his', 20, 174, 'Historian', 'Time series', 'green') +
    node('chm2-ds-dcs', 190, 174, 'DCS + HMI', 'Control loops', 'blue') +
    node('chm2-ds-sis', 360, 174, 'SIS', 'Safety trips', 'red') +
    node('chm2-ds-tt', 20, 270, 'TT-101', 'Temperature', 'gray') +
    node('chm2-ds-tv', 190, 270, 'TV-101', 'Cooling valve', 'gray') +
    node('chm2-ds-tz', 360, 270, 'TT-102', 'SIS sensor', 'gray') +
    card('chm2-ds-d0', 540, 14, 240, 'Loop TIC-101',
      '<div class="field"><i>Set point</i><b>85.0 °C</b></div><div class="field"><i>Measured</i><b>85.3 °C</b></div>' +
      '<div class="field"><i>Valve</i><b>42% open</b></div><div class="field"><i>Runs every</i><b>1 s</b></div>', 'blue') +
    card('chm2-ds-d1', 540, 14, 240, 'SIS: separate and simple',
      '<div class="field"><i>Own sensor</i><b>TT-102</b></div><div class="field"><i>Trips at</i><b>105 °C</b></div>' +
      '<div class="chm-txt">Stops the feed and opens full cooling, even if the DCS has failed.</div>', 'red') +
    card('chm2-ds-d2', 540, 14, 240, 'Historian load',
      '<div class="field"><i>Tags</i><b>' + num(TAGS) + '</b></div><div class="field"><i>Values a tag a day</i><b>' + num(PER_DAY) + '</b></div>' +
      '<div class="field"><i>Values a day</i><b>51.8 M</b></div>', 'green') +
    card('chm2-ds-d3', 540, 14, 240, 'One steady tag, one day',
      bar('chm2-ds-b0', 'Raw', 'gray', 54) + bar('chm2-ds-b1', 'Kept', 'green', 54) +
      '<div class="chm-txt" style="margin-top:8px"><b>' + SAVED + '%</b> fewer values, same trend.</div>', 'green') +
    card('chm2-ds-d4', 540, 14, 240, 'LIMS sample S-5531',
      '<div class="field"><i>Sampled</i><b>08:00</b></div><div class="field"><i>Viscosity</i><b>320 mPa·s</b></div>' +
      '<div class="field"><i>Spec</i><b>280–340</b></div><div class="field"><i>Result</i><b>Pass → CoA</b></div>', 'purple') +
    card('chm2-ds-d5', 540, 14, 240, 'From order to batch',
      '<div class="chm2-flow"><span class="chip purple">ERP order</span><span class="chip purple">MES batch</span>' +
      '<span class="chip blue">DCS recipe</span><span class="chip green">Record back</span></div>', 'purple') +
    card('chm2-ds-d6', 540, 14, 240, 'Security rule',
      '<div class="chm-txt">Office users read the <b>copy</b> in the DMZ. Nothing on the office network can write to the DCS directly.</div>', 'amber') +
    card('chm2-ds-terms', 20, 336, 500, '', '<div class="chm-chips"><span class="chip purple">Tag</span><span class="chip purple">Loop</span>' +
      '<span class="chip purple">Interlock</span><span class="chip purple">DMZ</span></div>', 'purple') +
    moral('chm2-ds-moral', 'Control in the DCS, safety in the SIS, memory in the historian');
  var dsDet = ids('chm2-ds-d', 7);
  var dsAll = ['chm2-ds-dmz', 'chm2-ds-erp', 'chm2-ds-mes', 'chm2-ds-lims', 'chm2-ds-cp', 'chm2-ds-his', 'chm2-ds-dcs', 'chm2-ds-sis',
    'chm2-ds-tt', 'chm2-ds-tv', 'chm2-ds-tz', 'chm2-ds-terms', 'chm2-ds-moral'].concat(dsDet, ids('chm2-ds-w', 7));
  /* detail card shown at each step (-1 = none) */
  var DET = [-1, 0, 1, 2, 3, 4, 5, 6, 6, 6];
  var dsPaint = function (a, k) {
    var on = ['chm2-ds-tt', 'chm2-ds-tv'];
    if (k >= 1) on.push('chm2-ds-dcs', 'chm2-ds-w0', 'chm2-ds-w1');
    if (k >= 2) on.push('chm2-ds-sis', 'chm2-ds-tz', 'chm2-ds-w2');
    if (k >= 3) on.push('chm2-ds-his', 'chm2-ds-w3');
    if (k >= 5) on.push('chm2-ds-lims');
    if (k >= 6) on.push('chm2-ds-mes', 'chm2-ds-erp', 'chm2-ds-w6');
    if (k >= 7) on.push('chm2-ds-dmz', 'chm2-ds-cp', 'chm2-ds-w4', 'chm2-ds-w5');
    if (k >= 8) on.push('chm2-ds-terms');
    if (k >= 9) on.push('chm2-ds-moral');
    if (DET[k] >= 0) on.push('chm2-ds-d' + DET[k]);
    vis(a, dsAll, on);
    setBar(a, 'chm2-ds-b0', 100, num(PER_DAY));
    setBar(a, 'chm2-ds-b1', k >= 4 ? KEPT / PER_DAY * 100 : 0, num(KEPT));
    if (k === 1 && !a.instant) { a.send('chm2-ds-tt', 'chm2-ds-dcs', '85.3'); a.later(800, function () { a.send('chm2-ds-dcs', 'chm2-ds-tv', '42%'); }); }
    if (k === 3 && !a.instant) a.send('chm2-ds-dcs', 'chm2-ds-his', 'tags');
    if (k === 7) a.flash('chm2-ds-cp');
  };
  S.push({
    level: 'mid', id: 'chm-dcs-historian', title: 'DCS, Historian and Lab Systems', pillar: 'Systems', file: 'plant-it-stack.md',
    tag: 'A sample plant architecture: the <b>DCS</b> controls, the <b>SIS</b> protects, the <b>historian</b> remembers, and the <b>LIMS</b> holds lab results.',
    code: dsL.join('\n'),
    html: dsHtml,
    steps: C.steps([
      { line: dsAt('# DCS, Historian and Lab Systems', 'A sample architecture of a chemical plant', '# Control layer (OT)', '- Field: transmitters and valves, e.g. TT-101 reactor temperature'),
        say: 'Let’s build a sample plant architecture from the bottom. In the <b>field</b>: transmitters such as TT-101 measure, and valves such as TV-101 act.', wait: 4000 },
      { line: dsAt('- DCS: controllers run each loop every second; operators use the HMI'),
        say: 'The <b>DCS</b> (distributed control system) reads 85.3 °C, compares it with the set point and moves the cooling valve, every second. Operators watch it on the <b>HMI</b> screens.', wait: 4400 },
      { line: dsAt('- SIS: a separate safety system that trips the plant at a hard limit'),
        say: 'The <b>SIS</b> (safety instrumented system) is separate, with its own sensor. At 105 °C it trips the reactor, even if the DCS has failed.', wait: 4200 },
      { line: dsAt('# Data layer', '- Historian: stores every tag as a time series for years', '- 600 tags × 1 value a second = 51.8 million values a day'),
        say: 'The <b>historian</b> stores every tag as a time series. 600 tags, one value a second: <b>51.8 million values a day</b>, kept for years.', wait: 4200 },
      { line: dsAt('- Compression keeps only the points that change the trend'),
        say: 'A steady temperature barely changes, so the historian <b>compresses</b>: 2,400 points rebuild the same trend as 86,400, 97% fewer.', wait: 4200 },
      { line: dsAt('# Lab and business layer', '- LIMS: samples, tests, specs and certificates of analysis'),
        say: 'Quality lives in the <b>LIMS</b> (lab information system): sample S-5531 was tested at 320 mPa·s, inside spec, so the batch gets its certificate of analysis.', wait: 4400 },
      { line: dsAt('- MES / batch system: orders, recipes and batch records', '- ERP: sales orders, stock and costs'),
        say: 'The <b>ERP</b> holds sales orders and stock; the <b>MES or batch system</b> turns an order into a batch, sends the recipe down, and gets the record back.', wait: 4400 },
      { line: dsAt('# Between OT and IT', '- A DMZ holds a copy of the historian for office users', '- No direct path from the office network to the DCS'),
        say: 'Between the plant (OT) and the office (IT) sits a <b>DMZ</b>. Office users read a copy of the historian; nothing in the office can write to the DCS directly.', wait: 4400 },
      { line: dsAt('- Key terms: tag, loop, interlock, DMZ'),
        say: 'A <b>tag</b> is one measured or set value; a <b>loop</b> is sensor, controller and valve; an <b>interlock</b> blocks an unsafe action automatically.', wait: 4000 },
      { say: '<b>Control in the DCS, safety in the SIS, memory in the historian.</b> Every AI project in a plant starts by knowing which box holds the data.', wait: 3600 }
    ], dsPaint)
  });

  /* ======================= 6. Plant KPIs ======================= */
  var kpL = [
    '# Plant KPIs: Yield, Uptime and Energy',
    'One week on reactor line 2 at Asanagi Chemical (fictional)',
    '',
    '# Conversion, selectivity, yield (per 100 kg of feed)',
    '- Conversion: 90 kg of the feed reacted = 90%',
    '- Selectivity: 72 kg of the 90 kg became product = 80%',
    '- Yield = conversion × selectivity = 72%',
    '',
    '# Batches',
    '- 16 batches started, 14 met spec first time, 2 reworked',
    '- First-time-right = 14 ÷ 16 = 87.5%',
    '',
    '# Uptime and energy',
    '- On-stream factor = 151 running h ÷ 168 h = 89.9%',
    '- Energy intensity = 96 GJ ÷ 30 t of good product = 3.2 GJ/t',
    '',
    '# Reading the numbers',
    '- Yield and first-time-right cost raw material; downtime costs capacity',
    '- Compare the same product over time, not a plant average',
    '- Key terms: conversion, selectivity, yield, on-stream factor'
  ];
  var kpAt = C.finder(kpL, 'chm-plant-kpis');
  var FEED = 100, REACTED = 90, PRODUCT = 72, BATCHES = 16, FTR_OK = 14, RUN_H = 151, WEEK_H = 168, GJ = 96, GOOD_T = 30;
  var CONV = REACTED / FEED, SEL = PRODUCT / REACTED, YIELD = PRODUCT / FEED, FTR = FTR_OK / BATCHES;
  var OSF = Math.round(RUN_H / WEEK_H * 1000) / 10, EI = GJ / GOOD_T;
  if (CONV !== 0.9 || SEL !== 0.8 || YIELD !== 0.72 || Math.abs(CONV * SEL - YIELD) > 1e-9 || FTR !== 0.875 || OSF !== 89.9 || EI !== 3.2)
    throw new Error('chm-plant-kpis: data drifted');
  var kpHtml =
    card('chm2-kp-y', 20, 14, 440, 'Per 100 kg of feed',
      bar('chm2-kp-b0', 'Feed', 'gray', 70) + bar('chm2-kp-b1', 'Reacted', 'blue', 70) + bar('chm2-kp-b2', 'Product', 'green', 70) +
      '<div class="field" id="chm2-kp-f0"><i>Conversion</i><b>90 ÷ 100 = 90%</b></div>' +
      '<div class="field" id="chm2-kp-f1"><i>Selectivity</i><b>72 ÷ 90 = 80%</b></div>' +
      '<div class="field" id="chm2-kp-f2"><i>Yield</i><b>90% × 80% = 72%</b></div>' +
      '<div class="chm-chips" id="chm2-kp-ch" style="margin-top:6px"><span class="chip gray">10 kg unreacted → recycle</span><span class="chip amber">18 kg by-products</span></div>', 'blue') +
    card('chm2-kp-bt', 480, 14, 300, 'Batches this week',
      '<div class="chm2-sqs">' + ids('chm2-kp-q', BATCHES).map(function (id, j) { return '<i id="' + id + '"' + (j >= FTR_OK ? ' class="chm2-rw"' : '') + '></i>'; }).join('') + '</div>' +
      '<div class="field"><i>First-time-right</i><b>14 ÷ 16 = 87.5%</b></div>', 'green') +
    card('chm2-kp-os', 480, 140, 145, 'On-stream', '<div class="chm-big">' + OSF + '%</div><div class="chm-cap">151 h ÷ 168 h</div>', 'blue') +
    card('chm2-kp-en', 635, 140, 145, 'Energy', '<div class="chm-big">' + EI + '</div><div class="chm-cap">GJ per tonne</div>', 'amber') +
    card('chm2-kp-rd', 20, 272, 760, 'Reading the numbers', '<div class="chm2-g3">' +
      '<div class="field chm2-cell" id="chm2-kp-r0"><i>Low yield or first-time-right</i><b>Costs raw material</b></div>' +
      '<div class="field chm2-cell" id="chm2-kp-r1"><i>Low on-stream factor</i><b>Costs capacity</b></div>' +
      '<div class="field chm2-cell" id="chm2-kp-r2"><i>Compare</i><b>Same product, week by week</b></div></div>', 'purple') +
    moral('chm2-kp-moral', 'Yield, first-time-right, uptime, energy: four numbers run a plant');
  var kpAll = ['chm2-kp-y', 'chm2-kp-f0', 'chm2-kp-f1', 'chm2-kp-f2', 'chm2-kp-ch', 'chm2-kp-bt', 'chm2-kp-os', 'chm2-kp-en', 'chm2-kp-rd', 'chm2-kp-r0', 'chm2-kp-r1', 'chm2-kp-r2', 'chm2-kp-moral'];
  var kpPaint = function (a, k) {
    var on = ['chm2-kp-y'];
    if (k >= 1) on.push('chm2-kp-f0');
    if (k >= 2) on.push('chm2-kp-f1');
    if (k >= 3) on.push('chm2-kp-f2', 'chm2-kp-ch');
    if (k >= 4) on.push('chm2-kp-bt');
    if (k >= 5) on.push('chm2-kp-os');
    if (k >= 6) on.push('chm2-kp-en');
    if (k >= 7) on.push('chm2-kp-rd', 'chm2-kp-r0', 'chm2-kp-r1');
    if (k >= 8) on.push('chm2-kp-r2');
    if (k >= 9) on.push('chm2-kp-moral');
    vis(a, kpAll, on);
    setBar(a, 'chm2-kp-b0', 100, FEED + ' kg');
    setBar(a, 'chm2-kp-b1', k >= 1 ? REACTED : 0, REACTED + ' kg');
    setBar(a, 'chm2-kp-b2', k >= 3 ? PRODUCT : 0, PRODUCT + ' kg');
    ids('chm2-kp-q', BATCHES).forEach(function (id, j) { a[k >= 4 ? 'rm' : 'add'](id, 'chm-off'); });
    if (k === 3) a.flash('chm2-kp-f2');
  };
  S.push({
    level: 'mid', id: 'chm-plant-kpis', title: 'Plant KPIs: Yield, Uptime and Energy', pillar: 'KPIs', file: 'plant-kpis.md',
    tag: 'Four numbers run a chemical plant: <b>yield</b>, <b>first-time-right</b>, <b>on-stream factor</b> and <b>energy intensity</b>.',
    code: kpL.join('\n'),
    html: kpHtml,
    steps: C.steps([
      { line: kpAt('# Plant KPIs: Yield, Uptime and Energy', 'One week on reactor line 2 at Asanagi Chemical (fictional)', '# Conversion, selectivity, yield (per 100 kg of feed)'),
        say: 'One week on reactor line 2 at the fictional Asanagi Chemical. Start with what happens to <b>100 kg of feed</b>.', wait: 3400 },
      { line: kpAt('- Conversion: 90 kg of the feed reacted = 90%'),
        say: '<b>Conversion</b>: how much of the feed reacted at all. 90 kg of 100, so 90%.' },
      { line: kpAt('- Selectivity: 72 kg of the 90 kg became product = 80%'),
        say: '<b>Selectivity</b>: how much of what reacted became the product you want. 72 of 90 kg, so 80%; the rest is by-product.', wait: 4000 },
      { line: kpAt('- Yield = conversion × selectivity = 72%'),
        say: '<b>Yield</b> = conversion × selectivity = <b>72%</b>. The unreacted 10 kg can be recycled; the 18 kg of by-products cannot.', wait: 4200 },
      { line: kpAt('# Batches', '- 16 batches started, 14 met spec first time, 2 reworked', '- First-time-right = 14 ÷ 16 = 87.5%'),
        say: '16 batches started and 14 met spec at the first test. <b>First-time-right</b> is 87.5%; the 2 reworked batches cost time, energy and reactor hours.', wait: 4400 },
      { line: kpAt('# Uptime and energy', '- On-stream factor = 151 running h ÷ 168 h = 89.9%'),
        say: 'The line ran 151 of 168 hours: an <b>on-stream factor</b> of 89.9%. Lost hours are lost capacity.' },
      { line: kpAt('- Energy intensity = 96 GJ ÷ 30 t of good product = 3.2 GJ/t'),
        say: '<b>Energy intensity</b>: 96 GJ of steam and power for 30 t of good product, 3.2 GJ per tonne. It drives cost and CO₂.', wait: 4000 },
      { line: kpAt('# Reading the numbers', '- Yield and first-time-right cost raw material; downtime costs capacity'),
        say: 'Low yield or first-time-right wastes <b>raw material</b>; low uptime wastes <b>capacity</b>. Which one hurts more depends on whether the plant is sold out.', wait: 4200 },
      { line: kpAt('- Compare the same product over time, not a plant average', '- Key terms: conversion, selectivity, yield, on-stream factor'),
        say: 'Compare <b>the same product</b> week by week. A plant average hides a product mix change: easy products make the plant look better.', wait: 4000 },
      { say: '<b>Yield, first-time-right, uptime and energy</b>: four numbers run a plant, and the historian and LIMS hold all of them.', wait: 3400 }
    ], kpPaint)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chm-isa88-recipes': {
      facts: [
        ['ISA-88 / IEC 61512', 'Standard models and terms for batch control: recipes, procedures and equipment'],
        ['Recipe levels', 'General → site → master → control; each more specific than the last'],
        ['Procedural model', 'Procedure → unit procedure → operation → phase'],
        ['Physical model', 'Process cell → unit → equipment module → control module'],
        ['Electronic batch record', 'The signed record of what really happened in one batch']
      ],
      pitfalls: [
        'Writing product logic into the control code, so every new product needs a programmer and a re-test.',
        'Making phases too big (“make the whole product”), so they cannot be reused by other recipes.',
        'Letting master recipes be edited without version control and approval.'
      ],
      uses: [
        'Adding a new product in days by writing a recipe that reuses tested phases.',
        'Answering a customer complaint by pulling the batch record of the exact lot.'
      ],
      interview: [
        { q: 'What is the difference between a master recipe and a control recipe?', a: 'The master recipe is the approved template for one process cell; a control recipe is the copy made for one batch, with its batch ID and actual values.' },
        { q: 'Why does ISA-88 separate recipes from equipment?', a: 'So products can change without changing control code: recipes pass parameters to phases that are written and tested once per piece of equipment.' }
      ]
    },
    'chm-dcs-historian': {
      facts: [
        ['DCS', 'Distributed control system: controllers and operator screens that run the plant’s loops'],
        ['SIS', 'Safety instrumented system: independent sensors, logic and valves that bring the plant to a safe state'],
        ['Historian', 'A time-series database of tag values, compressed and kept for years'],
        ['LIMS', 'Laboratory information management system: samples, tests, specs, certificates of analysis'],
        ['DMZ', 'A buffer network between plant and office, so office users never reach control systems directly']
      ],
      pitfalls: [
        'Pulling data straight from the DCS for an analytics project instead of from the historian copy.',
        'Joining lab results to process data by the test time instead of the sample time.',
        'Assuming compressed historian data has a value every second: it stores only points that change the trend.'
      ],
      uses: [
        'Drawing this diagram in the first week of any plant project to agree where each piece of data lives.',
        'Feeding historian and LIMS data to a soft sensor or an energy dashboard through the DMZ.'
      ],
      interview: [
        { q: 'Why is the SIS separate from the DCS?', a: 'So one failure cannot disable both control and protection: the SIS has its own sensors, logic and final elements and acts at hard limits.' },
        { q: 'Where would you get two years of reactor temperatures for a model?', a: 'From the historian, through its copy in the DMZ, never by querying the DCS controllers.' }
      ]
    },
    'chm-plant-kpis': {
      facts: [
        ['Conversion', 'Share of the feed that reacted'],
        ['Selectivity', 'Share of the reacted feed that became the wanted product'],
        ['Yield', 'Product made ÷ feed used (= conversion × selectivity for one pass)'],
        ['First-time-right', 'Batches in spec at the first test ÷ batches started'],
        ['On-stream factor', 'Running hours ÷ hours in the period'],
        ['Energy intensity', 'Energy used ÷ tonnes of good product']
      ],
      pitfalls: [
        'Reporting conversion as if it were yield: high conversion with poor selectivity still wastes feed.',
        'Using a plant average when the product mix changes from week to week.',
        'Dividing energy by all tonnes made, including off-spec, which flatters the number.'
      ],
      uses: [
        'Building a weekly KPI board from historian (hours, energy) and LIMS (first-time-right) data.',
        'Sizing an improvement: one point of yield on a high-volume line can be worth more than a new product.'
      ],
      interview: [
        { q: 'Conversion is 90% and selectivity 80%. What is the yield?', a: '72%: 90% of the feed reacts and 80% of that becomes product.' },
        { q: 'Uptime or yield: which matters more?', a: 'If the plant is sold out, uptime (capacity) usually matters most; if demand is weak, yield and cost per tonne matter more.' }
      ]
    }
  });
})();
