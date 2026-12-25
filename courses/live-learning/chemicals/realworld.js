/* Chemicals & Materials track — Real world (level 'pro'): a client soft-sensor project, the Japan market,
 * and an incident review of a change made without MOC.
 * Uses window.CHM from core.js. Every step calls one paint(a, k) that sets the full end state of step k.
 * Classes and ids start with chm4- (CSS: realworld.css). People, companies and figures are fictional
 * (Asanagi Chemical is not a real company); Japan facts are general and structural. */
(function () {
  'use strict';
  var C = window.CHM, I = C.I, svg = C.svg, wire = C.wire;
  var card = C.card, moral = C.moral, bar = C.bar, setBar = C.setBar, vis = C.vis, ids = C.ids, tone = C.tone, num = C.num;
  var S = [];
  /* a polyline path from [[x, y], ...] in stage pixels */
  var path = function (pts) { return pts.map(function (p, k) { return (k ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' '); };

  /* ======================= 10. Client Case: a Soft Sensor ======================= */
  var ssL = [
    '# Client Case: A Soft Sensor for Batch Quality',
    'Asanagi Chemical (fictional), resin line 2: too many reworked batches',
    '',
    '# The problem',
    '- Viscosity is tested in the lab every 4 hours',
    '- By the time a result comes back, the batch is already off spec',
    '- Last year: 120 reworked batches × ¥1.5 million = ¥180 million',
    '',
    '# Discovery (weeks 1–3)',
    '- Walk the plant with operators and the lab team',
    '- Join 2 years of historian data to LIMS results by sample time',
    '',
    '# Model and pilot (weeks 4–12)',
    '- Predict viscosity every minute from temperature, torque and feed',
    '- Pilot: shown as advice on the HMI; operators decide',
    '- Error: ±12 mPa·s against a spec window of 60 (280–340)',
    '',
    '# Results and rollout',
    '- Pilot: reworked batches fell from 10 to 6 a month',
    '- 48 fewer a year × ¥1.5 million = ¥72 million a year',
    '- Rollout needs MOC, model monitoring and a fallback to lab tests',
    '',
    '# Lesson',
    '- Start from the operator’s problem, not from the algorithm'
  ];
  var ssAt = C.finder(ssL, 'chm-soft-sensor-case');
  var REWORK_YR = 120, COST_M = 1.5, BEFORE_MO = 10, AFTER_MO = 6, SPEC = [280, 340], ERR = 12;
  var SAVED_YR = (BEFORE_MO - AFTER_MO) * 12;
  if (REWORK_YR * COST_M !== 180 || SAVED_YR !== 48 || SAVED_YR * COST_M !== 72 || SPEC[1] - SPEC[0] !== 60) throw new Error('chm-soft-sensor-case: data drifted');
  /* chart: hours 0..8 → x 60..430; viscosity 260..360 → y 250..100 */
  var cx = function (h) { return 60 + h * 46.25; }, cy = function (v) { return 250 - (v - 260) * 1.5; };
  var LAB = [[0, 300], [4, 318], [8, 352]];
  var SOFT = [[0, 300], [1, 302], [2, 305], [3, 309], [4, 316], [5, 324], [6, 333], [7, 342], [8, 352]];
  var ALERT_H = 6;
  if (SOFT[8][1] !== LAB[2][1] || LAB[2][1] <= SPEC[1] || SOFT[ALERT_H][1] >= SPEC[1]) throw new Error('chm-soft-sensor-case: chart drifted');
  var PH = ['Problem', 'Discovery', 'Model', 'Pilot', 'Rollout'];
  var ssHtml =
    '<div class="chm4-ph item" id="chm4-ss-ph" style="left:20px;top:14px;width:760px">' +
      PH.map(function (p, k) { return '<span class="chip gray" id="chm4-ss-p' + k + '">' + (k + 1) + '. ' + p + '</span>'; }).join('') + '</div>' +
    card('chm4-ss-ch', 20, 56, 440, 'Viscosity, batch B-25031 (mPa·s)', '<div class="chm4-plot"></div>', 'gray') +
    svg(
      wire('chm4-ss-s0', path([[cx(0), cy(SPEC[1])], [cx(8), cy(SPEC[1])]]), { cls: 'chm-w-red dashed hidden', marker: 'none' }) +
      wire('chm4-ss-s1', path([[cx(0), cy(SPEC[0])], [cx(8), cy(SPEC[0])]]), { cls: 'chm-w-red dashed hidden', marker: 'none' }) +
      wire('chm4-ss-ln', path(SOFT.map(function (p) { return [cx(p[0]), cy(p[1])]; })), { cls: 'chm-w-green chm4-thick hidden', marker: 'none' })) +
    I('chm4-ss-sl', 66, cy(SPEC[1]) - 22, 'Spec 340', { cls: 'label hidden' }) +
    I('chm4-ss-sl2', 380, cy(SPEC[0]) + 4, 'Spec 280', { cls: 'label hidden' }) +
    LAB.map(function (p, k) {
      return I('chm4-ss-l' + k, cx(p[0]) - 9, cy(p[1]) - 9, '', { w: 18, h: 18, cls: 'chm4-dot ' + (p[1] > SPEC[1] ? 'chm4-bad' : '') + ' hidden' });
    }).join('') +
    I('chm4-ss-lt', 70, 232, 'Lab sample every 4 h', { cls: 'label hidden' }) +
    I('chm4-ss-al', cx(ALERT_H) - 180, cy(SOFT[ALERT_H][1]) - 36, 'Trend → limit: act', { cls: 'chm-tag amber hidden' }) +
    card('chm4-ss-d0', 480, 56, 300, 'The problem',
      '<div class="field"><i>Reworked batches</i><b>' + REWORK_YR + ' a year</b></div>' +
      '<div class="field" id="chm4-ss-c0"><i>Cost each</i><b>¥1.5 M</b></div>' +
      '<div class="field" id="chm4-ss-c1"><i>Cost a year</i><b>¥180 M</b></div>', 'red') +
    card('chm4-ss-d1', 480, 56, 300, 'Discovery, weeks 1–3',
      '<div class="field" id="chm4-ss-c2"><i>Gemba walk</i><b>Operators, lab</b></div>' +
      '<div class="field" id="chm4-ss-c3"><i>Data</i><b>2 years</b></div>' +
      '<div class="field" id="chm4-ss-c4"><i>Join on</i><b>Sample time</b></div>', 'blue') +
    card('chm4-ss-d2', 480, 56, 300, 'Model, weeks 4–8',
      '<div class="field"><i>Inputs</i><b>Temp · torque · feed</b></div>' +
      '<div class="field"><i>Output</i><b>Every minute</b></div>', 'green') +
    card('chm4-ss-d3', 480, 56, 300, 'Pilot, weeks 9–12',
      '<div class="field"><i>Shown as</i><b>Advice on HMI</b></div>' +
      '<div class="field"><i>Error</i><b>±' + ERR + ' of 60</b></div>' +
      '<div class="field"><i>Decides</i><b>Operator</b></div>', 'purple') +
    card('chm4-ss-d4', 480, 56, 300, 'Before rollout',
      '<div class="chm-chips"><span class="chip amber">MOC</span><span class="chip blue">Model monitoring</span>' +
      '<span class="chip gray">Fallback: lab tests</span></div>', 'amber') +
    card('chm4-ss-v', 480, 240, 300, 'Reworked batches a month',
      bar('chm4-ss-b0', 'Before', 'red', 60) + bar('chm4-ss-b1', 'Pilot', 'green', 60) +
      '<div class="field" id="chm4-ss-sv"><i>Saved a year</i><b>48 × ¥1.5 M = ¥72 M</b></div>', 'green') +
    moral('chm4-ss-moral', 'Start from the operator’s problem, not from the algorithm');
  var ssAll = ['chm4-ss-ch', 'chm4-ss-s0', 'chm4-ss-s1', 'chm4-ss-ln', 'chm4-ss-sl', 'chm4-ss-sl2', 'chm4-ss-lt', 'chm4-ss-al', 'chm4-ss-v', 'chm4-ss-sv', 'chm4-ss-moral']
    .concat(ids('chm4-ss-l', 3), ids('chm4-ss-d', 5), ['chm4-ss-c1', 'chm4-ss-c3', 'chm4-ss-c4']);
  /* phase lit at each step, and detail card shown */
  var SPH = [0, 0, 0, 1, 1, 2, 3, 3, 4, 4], SDET = [0, 0, 0, 1, 1, 2, 3, 3, 4, 4];
  var ssPaint = function (a, k) {
    var on = ['chm4-ss-ch', 'chm4-ss-d' + SDET[k]];
    if (k >= 1) on.push('chm4-ss-s0', 'chm4-ss-s1', 'chm4-ss-sl', 'chm4-ss-sl2', 'chm4-ss-l0', 'chm4-ss-l1', 'chm4-ss-lt');
    if (k >= 2) on.push('chm4-ss-l2', 'chm4-ss-c1');
    if (k >= 4) on.push('chm4-ss-c3', 'chm4-ss-c4');
    if (k === 3) on.push('chm4-ss-c3');
    if (k >= 5) on.push('chm4-ss-ln', 'chm4-ss-al');
    if (k >= 7) on.push('chm4-ss-v');
    if (k >= 8) on.push('chm4-ss-sv');
    if (k >= 9) on.push('chm4-ss-moral');
    vis(a, ssAll, on);
    PH.forEach(function (p, j) { tone(a, 'chm4-ss-p' + j, j === SPH[k] ? 'blue' : j < SPH[k] ? 'green' : 'gray'); });
    setBar(a, 'chm4-ss-b0', k >= 7 ? BEFORE_MO * 10 : 0, String(BEFORE_MO));
    setBar(a, 'chm4-ss-b1', k >= 7 ? AFTER_MO * 10 : 0, String(AFTER_MO));
    if (k === 2) a.flash('chm4-ss-l2');
    if (k === 4) a.flash('chm4-ss-c4');
    if (k === 5) a.flash('chm4-ss-al');
  };
  S.push({
    level: 'pro', id: 'chm-soft-sensor-case', title: 'Client Case: A Soft Sensor for Batch Quality', pillar: 'Client project', file: 'soft-sensor-case.md',
    tag: 'A 12-week project that turns historian and LIMS data into a <b>viscosity prediction every minute</b>, and cuts reworked batches.',
    code: ssL.join('\n'),
    html: ssHtml,
    steps: C.steps([
      { line: ssAt('# Client Case: A Soft Sensor for Batch Quality', 'Asanagi Chemical (fictional), resin line 2: too many reworked batches', '# The problem'),
        say: 'The fictional <b>Asanagi Chemical</b> calls: resin line 2 has too many <b>reworked batches</b>. You lead a 12-week project.', wait: 3800 },
      { line: ssAt('- Viscosity is tested in the lab every 4 hours'),
        say: 'The key quality value, <b>viscosity</b>, is tested in the lab only <b>every 4 hours</b>. Between samples, operators are blind.', wait: 4000 },
      { line: ssAt('- By the time a result comes back, the batch is already off spec', '- Last year: 120 reworked batches × ¥1.5 million = ¥180 million'),
        say: 'The 8-hour sample reads 352, above the 340 limit: <b>too late</b>. Last year 120 batches were reworked at ¥1.5 million each: <b>¥180 million</b>.', wait: 4600 },
      { line: ssAt('# Discovery (weeks 1–3)', '- Walk the plant with operators and the lab team'),
        say: 'Discovery starts on the floor, not in a notebook. Walk the plant with <b>operators and the lab</b>: what do they watch, and what do they do when viscosity drifts?', wait: 4400 },
      { line: ssAt('- Join 2 years of historian data to LIMS results by sample time'),
        say: 'Join <b>2 years</b> of historian data to LIMS results by the <b>sample time</b>, not the test time, or the model learns from the wrong minutes.', wait: 4400 },
      { line: ssAt('# Model and pilot (weeks 4–12)', '- Predict viscosity every minute from temperature, torque and feed'),
        say: 'The model predicts viscosity <b>every minute</b> from temperature, agitator torque and feed. At hour 6 the trend points at the limit: <b>act now</b>.', wait: 4600 },
      { line: ssAt('- Pilot: shown as advice on the HMI; operators decide', '- Error: ±12 mPa·s against a spec window of 60 (280–340)'),
        say: 'In the pilot it is <b>advice on the HMI</b>; operators decide. Its error is ±12 against a spec window of 60: good enough to steer, not to release a batch.', wait: 4600 },
      { line: ssAt('# Results and rollout', '- Pilot: reworked batches fell from 10 to 6 a month'),
        say: 'Results: reworked batches fell from <b>10 to 6 a month</b> during the pilot.' },
      { line: ssAt('- 48 fewer a year × ¥1.5 million = ¥72 million a year', '- Rollout needs MOC, model monitoring and a fallback to lab tests'),
        say: 'That is 48 fewer a year, about <b>¥72 million</b>. Rollout still needs <b>MOC</b>, model monitoring and a fallback to lab tests if the model drifts.', wait: 4600 },
      { line: ssAt('# Lesson', '- Start from the operator’s problem, not from the algorithm'),
        say: 'The model was the easy part. <b>Start from the operator’s problem</b>, and the value and the adoption follow.', wait: 3600 }
    ], ssPaint)
  });

  /* ======================= 11. The Japan Market ======================= */
  var jpL = [
    '# The Japan Market: Kombinats and Specialties',
    'Japan’s chemical industry is large, mature and changing',
    '',
    '# Kombinats',
    '- Coastal complexes built around refineries and crackers',
    '- Many companies share one site, pipelines and utilities',
    '',
    '# Pressure on base chemicals',
    '- Large new crackers in China and the Middle East',
    '- Demand at home is shrinking as the population falls',
    '- Example region (fictional): 3 crackers of 500 kt, demand 960 kt',
    '- 3 crackers run at 64%; after closing one, 2 run at 96%',
    '',
    '# Strength in specialties',
    '- Japanese firms are strong in semiconductor and electronic materials',
    '- Long customer approvals protect a supplier once qualified',
    '- Asanagi (fictional) plan: specialty share of profit from 40% to 65%',
    '',
    '# Carbon neutrality by 2050',
    '- Crackers are big CO₂ emitters: new fuels, recycling, bio-based feeds',
    '',
    '# Working with Japanese clients',
    '- Consensus first (nemawashi), then written approval (ringi)',
    '- Safety and quality first; a pilot before a big rollout'
  ];
  var jpAt = C.finder(jpL, 'chm-japan-market');
  var CAP = 500, DEMAND = 960, N0 = 3, N1 = 2;
  var U0 = Math.round(DEMAND / (CAP * N0) * 100), U1 = Math.round(DEMAND / (CAP * N1) * 100);
  var MIX0 = [60, 40], MIX1 = [35, 65];
  if (U0 !== 64 || U1 !== 96 || MIX0[0] + MIX0[1] !== 100 || MIX1[0] + MIX1[1] !== 100) throw new Error('chm-japan-market: data drifted');
  var jpHtml =
    card('chm4-jp-k', 20, 14, 370, 'A kombinat on the coast',
      '<div class="chm4-kb"><span class="chip gray" id="chm4-jp-k0">Refinery</span><i class="chm1-pipe"></i>' +
      '<span class="chip blue" id="chm4-jp-k1">Cracker</span><i class="chm1-pipe"></i>' +
      '<span class="chip blue" id="chm4-jp-k2">Polymers</span><i class="chm1-pipe"></i>' +
      '<span class="chip purple" id="chm4-jp-k3">Specialty</span></div>' +
      '<div class="field" id="chm4-jp-sh"><i>Shared</i><b>Pipes · steam · port</b></div>' +
      '<div class="chm-chips" id="chm4-jp-co" style="margin-top:7px"><span class="chip green">New fuels</span>' +
      '<span class="chip green">Recycling</span><span class="chip green">Bio-based feeds</span></div>', 'blue') +
    card('chm4-jp-u', 410, 14, 370, 'Example region: cracker utilisation',
      '<div class="chm-chips" id="chm4-jp-pr"><span class="chip red">New capacity abroad</span><span class="chip amber">Demand at home ↓</span></div>' +
      ['A', 'B', 'C'].map(function (n, k) { return bar('chm4-jp-b' + k, 'Cracker ' + n, 'amber', 86); }).join(''), 'gray') +
    card('chm4-jp-s', 20, 214, 370, 'Asanagi (fictional): share of profit',
      '<div class="chm4-mix"><span>Today</span><div class="chm1-stack"><i class="chm1-s-f" id="chm4-jp-m0"></i><i class="chm1-s-r" id="chm4-jp-m1"></i></div><b id="chm4-jp-mv0"></b></div>' +
      '<div class="chm4-mix" id="chm4-jp-row1"><span>Plan</span><div class="chm1-stack"><i class="chm1-s-f" id="chm4-jp-m2"></i><i class="chm1-s-r" id="chm4-jp-m3"></i></div><b id="chm4-jp-mv1"></b></div>' +
      '<div class="chm-cap"><span class="chm1-key chm1-s-f"></span>Commodity <span class="chm1-key chm1-s-r" style="margin-left:10px"></span>Specialty</div>' +
      '<div class="field" id="chm4-jp-ap"><i>Moat</i><b>Long customer approval</b></div>', 'purple') +
    card('chm4-jp-w', 410, 214, 370, 'Working with Japanese clients',
      '<div class="field"><i>Nemawashi</i><b>Consensus first</b></div>' +
      '<div class="field"><i>Ringi</i><b>Written approval</b></div>' +
      '<div class="field"><i>Rollout</i><b>Pilot first</b></div>', 'green') +
    moral('chm4-jp-moral', 'Fewer, bigger base plants; more specialties; patient, consensus-led clients');
  var jpAll = ['chm4-jp-k', 'chm4-jp-sh', 'chm4-jp-co', 'chm4-jp-u', 'chm4-jp-pr', 'chm4-jp-b0', 'chm4-jp-b1', 'chm4-jp-b2', 'chm4-jp-s', 'chm4-jp-row1', 'chm4-jp-ap', 'chm4-jp-w', 'chm4-jp-moral'];
  var jpPaint = function (a, k) {
    var on = ['chm4-jp-k'];
    if (k >= 1) on.push('chm4-jp-sh');
    if (k >= 2) on.push('chm4-jp-u', 'chm4-jp-pr');
    if (k >= 3) on.push('chm4-jp-b0', 'chm4-jp-b1', 'chm4-jp-b2');
    if (k >= 5) on.push('chm4-jp-s');
    if (k >= 6) on.push('chm4-jp-ap', 'chm4-jp-row1');
    if (k >= 7) on.push('chm4-jp-co');
    if (k >= 8) on.push('chm4-jp-w');
    if (k >= 9) on.push('chm4-jp-moral');
    vis(a, jpAll, on);
    var u = k >= 4 ? U1 : U0;
    [0, 1].forEach(function (j) { setBar(a, 'chm4-jp-b' + j, k >= 3 ? u : 0, u + '%'); });
    setBar(a, 'chm4-jp-b2', k >= 3 && k < 4 ? U0 : 0, k >= 4 ? 'Closed' : U0 + '%');
    a[k >= 4 ? 'add' : 'rm']('chm4-jp-b2', 'chm-off');
    [0, 1].forEach(function (j) { tone(a, 'chm4-jp-b' + j + '-f', k >= 4 ? 'green' : 'amber'); });
    a.css('chm4-jp-m0', 'width', (k >= 5 ? MIX0[0] : 0) + '%'); a.css('chm4-jp-m1', 'width', (k >= 5 ? MIX0[1] : 0) + '%');
    a.css('chm4-jp-m2', 'width', (k >= 6 ? MIX1[0] : 0) + '%'); a.css('chm4-jp-m3', 'width', (k >= 6 ? MIX1[1] : 0) + '%');
    a.text('chm4-jp-mv0', MIX0[1] + '%'); a.text('chm4-jp-mv1', MIX1[1] + '%');
    tone(a, 'chm4-jp-k', k === 7 ? 'green' : 'blue');
    if (k === 1) a.flash('chm4-jp-sh');
    if (k === 4) a.flash('chm4-jp-b0');
  };
  S.push({
    level: 'pro', id: 'chm-japan-market', title: 'The Japan Market: Kombinats and Specialties', pillar: 'Japan', file: 'japan-market.md',
    tag: 'Japan is <b>consolidating base chemicals</b> and leaning into <b>specialties</b>, under a 2050 carbon-neutral goal.',
    code: jpL.join('\n'),
    html: jpHtml,
    steps: C.steps([
      { line: jpAt('# The Japan Market: Kombinats and Specialties', 'Japan’s chemical industry is large, mature and changing', '# Kombinats', '- Coastal complexes built around refineries and crackers'),
        say: 'Japan’s chemical industry grew up in <b>kombinats</b>: coastal complexes built around a refinery and a cracker, with polymer and specialty plants downstream.', wait: 4400 },
      { line: jpAt('- Many companies share one site, pipelines and utilities'),
        say: 'Unlike one company’s site, a kombinat often joins <b>several companies</b>. They share pipelines, steam and the port, so one plant’s decision affects its neighbours.', wait: 4600 },
      { line: jpAt('# Pressure on base chemicals', '- Large new crackers in China and the Middle East', '- Demand at home is shrinking as the population falls'),
        say: 'Base chemicals are under pressure: <b>large new crackers</b> abroad, and <b>shrinking demand</b> at home as the population falls.', wait: 4200 },
      { line: jpAt('- Example region (fictional): 3 crackers of 500 kt, demand 960 kt'),
        say: 'A fictional region has <b>3 crackers</b> of 500 kt but needs only 960 kt. Each runs at <b>64%</b>, far too low to cover fixed costs.', wait: 4200 },
      { line: jpAt('- 3 crackers run at 64%; after closing one, 2 run at 96%'),
        say: 'Companies agree to <b>close one</b> and share the other two. Now they run at <b>96%</b>. This is why Japanese firms discuss cracker consolidation.', wait: 4400 },
      { line: jpAt('# Strength in specialties', '- Japanese firms are strong in semiconductor and electronic materials'),
        say: 'Japan’s strength is <b>specialties</b>, above all semiconductor and electronic materials, where purity and consistency matter more than price.', wait: 4200 },
      { line: jpAt('- Long customer approvals protect a supplier once qualified', '- Asanagi (fictional) plan: specialty share of profit from 40% to 65%'),
        say: 'A chip maker takes a long time to <b>approve</b> a new material, which protects the supplier once it is in. Asanagi plans to lift specialty profit from <b>40% to 65%</b>.', wait: 4600 },
      { line: jpAt('# Carbon neutrality by 2050', '- Crackers are big CO₂ emitters: new fuels, recycling, bio-based feeds'),
        say: 'Japan aims for <b>carbon neutrality by 2050</b>. Crackers burn a lot of fuel, so kombinats test new fuels, plastic recycling and bio-based feeds.', wait: 4400 },
      { line: jpAt('# Working with Japanese clients', '- Consensus first (nemawashi), then written approval (ringi)', '- Safety and quality first; a pilot before a big rollout'),
        say: 'With Japanese clients, build <b>consensus first</b> (nemawashi) before the written approval (ringi), and expect <b>a pilot</b> before any big rollout.', wait: 4600 },
      { say: '<b>Fewer, bigger base plants; more specialties; patient clients.</b> Proposals that respect all three land well in Japan.', wait: 3600 }
    ], jpPaint)
  });

  /* ======================= 12. Incident Review: a Change Without MOC ======================= */
  var inL = [
    '# Incident Review: A Change Without MOC',
    'Night shift, reactor R-204, Asanagi Chemical (fictional): a near miss',
    '',
    '# What happened (from the historian)',
    '- 01:10 batch charged with a new, more active catalyst grade',
    '- 02:05 temperature starts to climb faster than normal',
    '- 02:12 high-temperature alarm at 98 °C; operator opens full cooling',
    '- 02:18 SIS trips at 105 °C: feed stopped, nobody hurt',
    '',
    '# Why? (5 whys, short)',
    '- The catalyst grade was changed to save cost',
    '- Purchasing saw it as “the same product”, so no MOC was raised',
    '- Nobody checked that a faster reaction needs more cooling',
    '',
    '# Actions',
    '- Raw material changes go through management of change',
    '- Re-run the HAZOP node with the new reaction rate',
    '- Share the lesson across sites: near misses are free lessons',
    '',
    '# Key terms',
    '- Near miss, root cause, MOC, just culture'
  ];
  var inAt = C.finder(inL, 'chm-moc-incident');
  /* [minutes after 02:00, °C] */
  var TEMP = [[0, 85], [5, 86], [8, 90], [10, 94], [12, 98], [15, 102], [18, 105], [22, 95], [26, 84]];
  var ALARM = 98, TRIP = 105;
  var at = function (m) { for (var q = 0; q < TEMP.length; q++) if (TEMP[q][0] === m) return TEMP[q][1]; throw new Error('chm-moc-incident: no point ' + m); };
  if (at(12) !== ALARM || at(18) !== TRIP || Math.max.apply(null, TEMP.map(function (p) { return p[1]; })) !== TRIP) throw new Error('chm-moc-incident: data drifted');
  /* chart: minutes 0..26 → x 56..470; °C 80..110 → y 210..75 */
  var tx = function (m) { return Math.round(56 + m * 15.9); }, ty = function (c) { return Math.round(210 - (c - 80) * 4.5); };
  /* the trend is drawn in three parts: to 02:10, to 02:18, and the fall after the trip */
  var SEGS = [TEMP.slice(0, 4), TEMP.slice(3, 7), TEMP.slice(6)];
  var inHtml =
    card('chm4-in-ch', 20, 14, 470, 'Reactor R-204 temperature, 02:00–02:26', '<div class="chm4-plot"></div>', 'gray') +
    svg(
      wire('chm4-in-nm', path([[tx(0), ty(85)], [tx(26), ty(85)]]), { cls: 'chm-w-gray dashed hidden', marker: 'none' }) +
      wire('chm4-in-a', path([[tx(0), ty(ALARM)], [tx(26), ty(ALARM)]]), { cls: 'chm-w-amber dashed hidden', marker: 'none' }) +
      wire('chm4-in-t', path([[tx(0), ty(TRIP)], [tx(26), ty(TRIP)]]), { cls: 'chm-w-red dashed hidden', marker: 'none' }) +
      SEGS.map(function (sg, k) {
        return wire('chm4-in-g' + k, path(sg.map(function (p) { return [tx(p[0]), ty(p[1])]; })), { cls: (k === 2 ? 'chm-w-green' : 'chm-w-red') + ' chm4-thick hidden', marker: 'none' });
      }).join('')) +
    I('chm4-in-nl', tx(0) + 4, ty(85) + 4, 'Normal batch 85 °C', { cls: 'label hidden' }) +
    I('chm4-in-al', tx(0) + 4, ty(ALARM) - 20, 'Alarm 98', { cls: 'label hidden' }) +
    I('chm4-in-tl', tx(0) + 4, ty(TRIP) - 20, 'SIS trip 105', { cls: 'label hidden' }) +
    card('chm4-in-ev', 510, 14, 270, 'Timeline',
      [['01:10', 'New catalyst'], ['02:05', 'Faster climb'], ['02:12', 'Alarm, full cooling'], ['02:18', 'SIS trip, safe']].map(function (e, k) {
        return '<div class="field" id="chm4-in-e' + k + '"><i>' + e[0] + '</i><b>' + e[1] + '</b></div>';
      }).join(''), 'blue') +
    card('chm4-in-why', 20, 236, 470, 'Why? (5 whys, short)',
      '<div class="chm4-why">' + ['Cheaper catalyst', '“Same product”', 'Cooling not checked'].map(function (w, k) {
        return '<span class="chip gray" id="chm4-in-y' + k + '">' + w + '</span>';
      }).join('<i>→</i>') + '</div>' +
      '<div class="field" id="chm4-in-rc"><i>Root cause</i><b>Change made without MOC</b></div>', 'amber') +
    card('chm4-in-ac', 510, 236, 270, 'Actions',
      '<div class="field"><i>1</i><b>Materials into MOC</b></div><div class="field"><i>2</i><b>Re-run HAZOP node</b></div>' +
      '<div class="field"><i>3</i><b>Share across sites</b></div>', 'green') +
    I('chm4-in-ok', 250, 145, 'Nobody hurt', { cls: 'chm-tag green hidden' }) +
    moral('chm4-in-moral', 'Every change is a change: if it can alter the chemistry, it needs MOC');
  var inAll = ['chm4-in-ch', 'chm4-in-nm', 'chm4-in-a', 'chm4-in-t', 'chm4-in-nl', 'chm4-in-al', 'chm4-in-tl', 'chm4-in-ev', 'chm4-in-why', 'chm4-in-rc', 'chm4-in-ac', 'chm4-in-ok', 'chm4-in-moral']
    .concat(ids('chm4-in-g', 3), ids('chm4-in-e', 4), ids('chm4-in-y', 3));
  var inPaint = function (a, k) {
    var on = ['chm4-in-ch', 'chm4-in-nm', 'chm4-in-nl', 'chm4-in-a', 'chm4-in-t', 'chm4-in-al', 'chm4-in-tl'];
    if (k >= 1) on = on.concat(['chm4-in-ev'], ids('chm4-in-e', Math.min(4, k)));
    if (k >= 2) on.push('chm4-in-g0');
    if (k >= 3) on.push('chm4-in-g1');
    if (k >= 4) on.push('chm4-in-g2', 'chm4-in-ok');
    if (k >= 5) on.push('chm4-in-why', 'chm4-in-y0');
    if (k >= 6) on.push('chm4-in-y1', 'chm4-in-rc');
    if (k >= 7) on.push('chm4-in-y2');
    if (k >= 8) on.push('chm4-in-ac');
    if (k >= 9) on.push('chm4-in-moral');
    vis(a, inAll, on);
    tone(a, 'chm4-in-y1', k >= 6 ? 'red' : 'gray');
    tone(a, 'chm4-in-ch', k === 3 ? 'amber' : k === 4 ? 'red' : 'gray');
    if (k === 6) a.flash('chm4-in-rc');
    if (k >= 1 && k <= 4) a.flash('chm4-in-e' + (k - 1));
  };
  S.push({
    level: 'pro', id: 'chm-moc-incident', title: 'Incident Review: A Change Without MOC', pillar: 'Incident', file: 'moc-incident.md',
    tag: 'A cheaper catalyst, no <b>management of change</b>, and a reactor saved by its <b>SIS</b>: how to review a near miss.',
    code: inL.join('\n'),
    html: inHtml,
    steps: C.steps([
      { line: inAt('# Incident Review: A Change Without MOC', 'Night shift, reactor R-204, Asanagi Chemical (fictional): a near miss', '# What happened (from the historian)'),
        say: 'A <b>near miss</b> on the night shift at reactor R-204. The review starts with facts, and the <b>historian</b> holds them.', wait: 3800 },
      { line: inAt('- 01:10 batch charged with a new, more active catalyst grade'),
        say: 'At 01:10 the batch is charged with a <b>new catalyst grade</b>. It is more active, but nobody on shift knows that.', wait: 4000 },
      { line: inAt('- 02:05 temperature starts to climb faster than normal'),
        say: 'From 02:05 the temperature climbs <b>faster than a normal batch</b>: the reaction is releasing heat faster than the cooling removes it.', wait: 4200 },
      { line: inAt('- 02:12 high-temperature alarm at 98 °C; operator opens full cooling'),
        say: 'At 02:12 the <b>98 °C alarm</b> sounds and the operator opens full cooling. The temperature keeps rising.', wait: 4000 },
      { line: inAt('- 02:18 SIS trips at 105 °C: feed stopped, nobody hurt'),
        say: 'At 02:18 the <b>SIS trips at 105 °C</b>, stops the feed, and the reactor cools. Nobody is hurt: the last layer did its job.', wait: 4200 },
      { line: inAt('# Why? (5 whys, short)', '- The catalyst grade was changed to save cost'),
        say: 'Now ask <b>why</b>, without blame. Why a new catalyst? Purchasing found a <b>cheaper grade</b>.', wait: 3800 },
      { line: inAt('- Purchasing saw it as “the same product”, so no MOC was raised'),
        say: 'Why was it not reviewed? It looked like <b>“the same product”</b>, so no <b>MOC</b> was raised. That is the root cause.', wait: 4200 },
      { line: inAt('- Nobody checked that a faster reaction needs more cooling'),
        say: 'So nobody checked that a <b>faster reaction needs more cooling</b> than the reactor can give.', wait: 3800 },
      { line: inAt('# Actions', '- Raw material changes go through management of change', '- Re-run the HAZOP node with the new reaction rate', '- Share the lesson across sites: near misses are free lessons'),
        say: 'Actions: put <b>raw material changes into MOC</b>, re-run the HAZOP node with the new rate, and <b>share the lesson</b> across sites.', wait: 4400 },
      { line: inAt('# Key terms', '- Near miss, root cause, MOC, just culture'),
        say: 'A <b>just culture</b> rewards reporting near misses. <b>Every change is a change</b>: if it can alter the chemistry, it needs MOC.', wait: 3800 }
    ], inPaint)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chm-soft-sensor-case': {
      facts: [
        ['Soft sensor', 'A model that estimates a lab value from process data in real time'],
        ['Gemba walk', 'Going to the place where work happens to see it first-hand'],
        ['Sample time vs test time', 'When the material was taken vs when the lab tested it; join on the sample time'],
        ['Model drift', 'Accuracy falls as raw materials, equipment or recipes change'],
        ['Fallback', 'What the plant does when the model is wrong or down: here, lab tests']
      ],
      pitfalls: [
        'Promising a model before checking that lab and historian data can be joined reliably.',
        'Letting the model release batches when its error is too large compared with the spec window.',
        'Measuring success by model accuracy instead of fewer reworked batches.'
      ],
      uses: [
        'A first AI project at a client plant: clear value, data already exists, low safety risk.',
        'A template proposal: discovery, model, pilot and rollout phases with a value case in yen.'
      ],
      interview: [
        { q: 'How would you prove a soft sensor saves money?', a: 'Compare reworked batches before and during the pilot on the same products, multiply by the cost per rework, and check other causes did not change.' },
        { q: 'What must be in place before rollout?', a: 'MOC approval, monitoring of model error against lab results, retraining rules, and a fallback to lab tests if the model drifts or fails.' }
      ]
    },
    'chm-japan-market': {
      facts: [
        ['Kombinat (コンビナート)', 'A coastal industrial complex where refineries, crackers and chemical plants share pipes and utilities'],
        ['Cracker consolidation', 'Closing or sharing crackers so the remaining ones run at high utilisation'],
        ['Utilisation', 'Output ÷ capacity; low utilisation spreads fixed costs over fewer tonnes'],
        ['Nemawashi (根回し)', 'Building informal agreement with stakeholders before a decision meeting'],
        ['Ringi (稟議)', 'A written proposal passed around for approval by each level']
      ],
      pitfalls: [
        'Pitching a big-bang rollout to a Japanese client before a pilot has shown results on site.',
        'Treating a kombinat as one company: decisions often need several firms to agree.',
        'Assuming low prices win in electronic materials, where purity and supply stability matter most.'
      ],
      uses: [
        'Framing a proposal around consolidation, specialty growth or carbon reduction, the three themes clients care about.',
        'Planning time for nemawashi and ringi in the project schedule.'
      ],
      interview: [
        { q: 'Three crackers of 500 kt serve 960 kt of demand. Why consolidate?', a: 'Each runs at 64%, so fixed costs are spread thin; closing one lets the other two run at 96% and lowers cost per tonne.' },
        { q: 'Why are Japanese chemical firms moving toward specialties?', a: 'Base chemicals face new large plants abroad and falling demand at home, while specialties such as electronic materials reward know-how, purity and long customer approvals.' }
      ]
    },
    'chm-moc-incident': {
      facts: [
        ['Near miss', 'An event that could have caused harm but did not'],
        ['Root cause', 'The underlying reason that, if fixed, stops the event happening again'],
        ['5 whys', 'Asking “why?” repeatedly to move from symptoms to causes'],
        ['MOC', 'Management of change: hazard review and approval before any change to process, equipment or materials'],
        ['Just culture', 'People are not blamed for honest mistakes, so they report problems early']
      ],
      pitfalls: [
        'Stopping at “operator error” instead of asking why the system allowed the situation.',
        'Defining “change” narrowly, so like-for-like swaps of materials skip review.',
        'Closing actions on paper without checking that they work in practice.'
      ],
      uses: [
        'Using historian trends to build an exact incident timeline.',
        'Adding raw material and supplier changes to the MOC system with a hazard checklist.'
      ],
      interview: [
        { q: 'A reactor tripped on high temperature after a supplier change. What do you check first?', a: 'Whether the change went through MOC and whether the new material changes reaction rate, heat release or impurities, then the historian timeline.' },
        { q: 'Why report near misses?', a: 'They show weak layers before an accident does, at no cost in harm, and sharing them prevents repeats at other sites.' }
      ]
    }
  });
})();
