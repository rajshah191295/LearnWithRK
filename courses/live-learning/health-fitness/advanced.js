/* Health & Fitness Basics track: Advanced lessons (level 'adv'): energy balance, heart-rate zones, habits that stick.
 * Stage is 800 x 450 px; the right panel is a NOTES panel (step `line` = 0-indexed note lines).
 * Every step paints its full end state (lesson() + go(a, k)); numbers come from fixed data with drift checks.
 * Every class and id starts with hfb- (CSS: advanced.css, shared pieces in core.css).
 * General education, not medical advice. People and figures are fictional examples; the weight model is illustrative. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var S = [];
  var lesson = function (o) {
    var ids = Object.keys(o.vis);
    var paint = function (a, k) {
      var on = [], off = [];
      ids.forEach(function (id) { var r = o.vis[id]; (k >= r[0] && k <= (r.length > 1 ? r[1] : 99) ? on : off).push(id); });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    S.push({
      level: 'adv', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: o.html,
      steps: o.steps.map(function (s, k) {
        return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { paint(a, k); if (o.go) o.go(a, k); } };
      })
    });
  };
  var KCAL = ' kcal';

  /* ======================= 7. Energy Balance Without Myths ======================= */
  var EN_LBL = ['BMR', 'Digestion', 'NEAT', 'Exercise'];
  var EN_TONE = ['purple', 'amber', 'blue', 'green'];
  var EN = [1600, 240, 400, 160];                     /* Ren’s energy out, kcal a day */
  var EN_OUT = sum(EN), EN_IN = 2100, EN_GAP = EN_OUT - EN_IN, EN_NEAT_UP = 300;
  var EN_PX = 0.24, KG_KCAL = 7700, ADAPT = 22, DAYS = 365;
  var EN_BMR_PCT = Math.round(EN[0] / EN_OUT * 100), EN_TEF_PCT = Math.round(EN[1] / EN_OUT * 100);
  var ruleKg = function (d) { return d * EN_GAP / KG_KCAL; };
  /* illustrative model: the daily gap shrinks by ADAPT kcal for every kg lost */
  var EN_CURVE = [0], lost = 0;
  for (var d = 1; d <= DAYS; d++) { lost += (EN_GAP - ADAPT * lost) / KG_KCAL; EN_CURVE.push(lost); }
  var EN_RULE_Y = ruleKg(DAYS), EN_REAL_Y = EN_CURVE[DAYS], EN_MONTH = ruleKg(30);
  if (EN_OUT !== 2400 || EN_GAP !== 300 || EN_BMR_PCT !== 67 || EN_TEF_PCT !== 10 ||
      EN_MONTH.toFixed(1) !== '1.2' || EN_RULE_Y.toFixed(1) !== '14.2' || EN_REAL_Y.toFixed(1) !== '8.8') throw new Error('hf-energy: data drifted');
  var enSeg = function (p, k, v) {
    return '<div class="hfb-seg ' + EN_TONE[k] + '" id="hfb-en-' + p + k + '" style="width:' + Math.round(v * EN_PX) + 'px">' + (v >= 400 ? EN_LBL[k] : '') + '</div>';
  };
  var ENX = function (day) { return 40 + day / DAYS * 470; }, ENY = function (kg) { return 12 + kg * 5.6; };
  var enPath = function (f) {
    var s = 'M ' + ENX(0) + ' ' + ENY(0);
    for (var m = 15; m <= DAYS; m += 15) s += ' L ' + ENX(m).toFixed(1) + ' ' + ENY(f(m)).toFixed(1);
    return s + ' L ' + ENX(DAYS).toFixed(1) + ' ' + ENY(f(DAYS)).toFixed(1);
  };
  var enSvg = '<svg class="hfb-svg" width="530" height="132" viewBox="0 0 530 132" aria-hidden="true">' +
    '<path class="hfb-ax" d="M 40 12 H 515 M 40 12 V 98"/>' +
    [0, 5, 10, 15].map(function (kg) { return '<text x="0" y="' + (ENY(kg) + 4) + '">' + (kg ? '−' : '') + kg + ' kg</text>'; }).join('') +
    [0, 3, 6, 9, 12].map(function (m) { return '<text x="' + ENX(m * DAYS / 12) + '" y="128" text-anchor="middle">' + m + ' mo</text>'; }).join('') +
    '<path class="hfb-ln gray" id="hfb-en-rule" style="stroke-dasharray:6 5" d="' + enPath(ruleKg) + '"/>' +
    '<path class="hfb-ln green" id="hfb-en-real" d="' + enPath(function (m) { return EN_CURVE[m]; }) + '"/>' +
    '<text class="hfb-lbl" id="hfb-en-rt" x="505" y="' + (ENY(EN_RULE_Y) + 15) + '" text-anchor="end">7,700 rule: −' + EN_RULE_Y.toFixed(1) + ' kg</text>' +
    '<text class="hfb-lbl" id="hfb-en-ct" x="505" y="' + (ENY(EN_REAL_Y) - 8) + '" text-anchor="end">With adaptation: about −' + EN_REAL_Y.toFixed(1) + ' kg</text></svg>';
  lesson({
    id: 'hf-energy', title: 'Energy Balance Without Myths', pillar: 'Food', file: 'energy.md',
    tag: 'Most of the energy you burn is <b>the body at rest</b>; weight change slows as the body adapts.',
    notes: [
      '# Energy Balance Without Myths',
      'Energy out = BMR + digestion + NEAT + exercise',
      '',
      '# The parts',
      '- BMR: the body at rest, often 60–70%',
      '- Digestion (thermic effect of food): about 10%',
      '- NEAT: daily movement that is not exercise',
      '- Exercise: often the smallest part',
      '',
      '# A small gap',
      '- 300 kcal a day under your needs',
      '- Old rule: 7,700 kcal ≈ 1 kg of body fat',
      '- 30 days × 300 = 9,000 kcal ≈ 1.2 kg',
      '',
      '# The body adapts',
      '- A lighter body needs less energy',
      '- So the same habit gives slower loss',
      '- The straight-line rule overestimates',
      '',
      '# Takeaway',
      '- Small, steady changes; ask a doctor first if you have conditions'
    ],
    html:
      I('hfb-en-bars', 20, 16, '<div class="hd">Ren’s day · energy in and out</div>' +
        '<div class="hfb-en-row"><span>Out</span><div class="hfb-stack" style="width:' + Math.round((EN_OUT + EN_NEAT_UP) * EN_PX) + 'px;background:none">' +
        EN.map(function (v, k) { return enSeg('o', k, v); }).join('') +
        '<div class="hfb-seg hfb-en-x" id="hfb-en-x" style="width:' + Math.round(EN_NEAT_UP * EN_PX) + 'px">+NEAT</div></div></div>' +
        '<div class="hfb-en-row" id="hfb-en-inr"><span>In</span><div class="hfb-stack" style="width:' + Math.round(EN_IN * EN_PX) + 'px">' +
        '<div class="hfb-seg red hfb-hot" style="width:100%">Food ' + EN_IN + KCAL + '</div></div></div>' +
        '<div class="hfb-chips" style="margin:8px 0 0 78px">' + EN.map(function (v, k) { return '<span class="chip ' + EN_TONE[k] + '">' + EN_LBL[k] + ' ' + v + '</span>'; }).join('') + '</div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('hfb-en-info', 20, 172, '<div class="hd" id="hfb-en-ih"></div><div class="hfb-big" id="hfb-en-iv"></div><div class="hfb-cap" id="hfb-en-ic"></div>',
        { w: 210, cls: 'card gray hidden' }) +
      I('hfb-en-ch', 250, 172, '<div class="hd">One year with a 300 kcal daily gap · illustrative</div>' + enSvg, { w: 530, cls: 'card green hidden' }) +
      moral('hfb-en-moral', 'Aim for a small gap you can keep for years'),
    vis: { 'hfb-en-bars': [0], 'hfb-en-info': [0], 'hfb-en-ch': [5], 'hfb-en-moral': [7] },
    go: function (a, k) {
      EN.forEach(function (v, i) {
        a.rm('hfb-en-o' + i, 'hfb-hot hfb-dim');
        var hot = (k === 1 && i === 0) || (k === 2 && i === 1) || (k === 3 && i === 2) || (k === 4 && i === 3);
        a.add('hfb-en-o' + i, hot ? 'hfb-hot' : (k >= 1 && k <= 4 ? 'hfb-dim' : 'hfb-hot'));
      });
      a.rm('hfb-en-x hfb-en-inr', 'hfb-off');
      if (k !== 3) a.add('hfb-en-x', 'hfb-off');
      if (k < 5) a.add('hfb-en-inr', 'hfb-off');
      a.rm('hfb-en-real hfb-en-ct', 'hfb-off'); if (k < 6) a.add('hfb-en-real hfb-en-ct', 'hfb-off');
      var info = {
        0: ['Energy out', EN_OUT + KCAL, 'a fictional desk worker'],
        1: ['BMR', EN_BMR_PCT + '%', 'breathing, heart, brain, body heat'],
        2: ['Digestion', EN_TEF_PCT + '%', 'the cost of digesting food'],
        3: ['NEAT', EN[2] + KCAL, 'can differ by hundreds of kcal'],
        4: ['Exercise', EN[3] + KCAL, 'about a 30-minute brisk walk'],
        5: ['Daily gap', EN_GAP + KCAL, '≈ ' + EN_MONTH.toFixed(1) + ' kg a month by the old rule'],
        6: ['After 1 year', '−' + EN_REAL_Y.toFixed(1) + ' kg', 'not −' + EN_RULE_Y.toFixed(1) + ' kg']
      };
      var n = info[Math.min(k, 6)];
      a.text('hfb-en-ih', n[0]); a.text('hfb-en-iv', n[1]); a.text('hfb-en-ic', n[2]);
      tone(a, 'hfb-en-info', k === 0 ? 'gray' : k <= 4 ? EN_TONE[k - 1] : 'green');
    },
    steps: [
      [[0, 1], 'Ren (a fictional desk worker) burns about <b>2,400 kcal</b> a day. Where does that energy go?'],
      [[3, 4], 'Two thirds is <b>BMR</b>, the energy to keep the body running at rest: breathing, heart, brain, body heat.'],
      [[5], 'About <b>10%</b> goes on digesting food. Protein costs more to digest than fat or carbs.'],
      [[6], '<b>NEAT</b> is all the movement that is not exercise: walking, standing, chores. An active day can add a few hundred kcal.', 4000],
      [[7], 'Planned <b>exercise</b> is often the smallest part: a 30-minute brisk walk is about 160 kcal for Ren.'],
      [[9, 10, 11, 12], 'If Ren eats 2,100 kcal, the gap is <b>300 kcal a day</b>. The old 7,700 kcal rule predicts 1.2 kg a month.', 4000],
      [[14, 15, 16, 17], 'But a lighter body needs less energy, so the gap <b>shrinks</b>. In this illustrative model a year gives about 8.8 kg, not 14.2.', 4400],
      [[19, 20], 'So aim for a <b>small gap you can keep</b>, with protein and strength training. With a health condition, talk to a doctor first.', 4000]
    ]
  });

  /* ======================= 8. Intensity and Heart-Rate Zones ======================= */
  var HR_AGE = 40, HR_MAX = 220 - HR_AGE;
  var HR_MOD = [Math.round(0.64 * HR_MAX), Math.round(0.76 * HR_MAX)], HR_VIG = [Math.round(0.77 * HR_MAX), Math.round(0.93 * HR_MAX)];
  var HR = [95, 105, 112, 118, 122,
    126, 128, 130, 131, 130, 129, 131, 132, 130, 131, 129, 130, 131, 130, 132,
    148, 154, 132, 150, 156, 134,
    125, 115, 104, 96];
  var HR_PH = [5, 20, 26, 30];                         /* end minute of warm-up, steady, intervals, cool-down */
  var zoneOf = function (h) { return h >= HR_VIG[0] && h <= HR_VIG[1] ? 2 : h >= HR_MOD[0] && h <= HR_MOD[1] ? 1 : 0; };
  var HR_CNT = [0, 0, 0];
  HR.forEach(function (h) {
    if (h > HR_MOD[1] && h < HR_VIG[0]) throw new Error('hf-heart: value between zones');
    HR_CNT[zoneOf(h)]++;
  });
  var HR_EQ = HR_CNT[1] + 2 * HR_CNT[2];
  if (HR_MAX !== 180 || HR_MOD.join() !== '115,137' || HR_VIG.join() !== '139,167' || HR.length !== 30 ||
      HR_CNT.join() !== '5,21,4' || HR_EQ !== 29) throw new Error('hf-heart: data drifted');
  var HRX = function (m) { return 44 + m * 16; }, HRY = function (h) { return 150 - (h - 80) * 1.25; };
  var hrPath = function (upto) {
    var s = 'M ' + HRX(0) + ' ' + HRY(HR[0]);
    for (var m = 1; m < upto; m++) s += ' L ' + HRX(m) + ' ' + HRY(HR[m]).toFixed(1);
    return s;
  };
  var hrBand = function (id, r, cls) {
    return '<rect class="hfb-band" id="' + id + '" x="44" y="' + HRY(r[1]) + '" width="464" height="' + (HRY(r[0]) - HRY(r[1])) + '" style="fill:color-mix(in srgb, var(--' + cls + ') 16%, transparent)"/>';
  };
  var hrSvg = '<svg class="hfb-svg" width="530" height="176" viewBox="0 0 530 176" aria-hidden="true">' +
    hrBand('hfb-hr-bm', HR_MOD, 'green') + hrBand('hfb-hr-bv', HR_VIG, 'amber') +
    '<path class="hfb-ax" d="M 44 ' + HRY(80) + ' H 512"/>' +
    '<path class="hfb-ax" id="hfb-hr-max" style="stroke:var(--red);stroke-dasharray:5 4" d="M 44 ' + HRY(HR_MAX) + ' H 512"/>' +
    [100, 120, 140, 160, 180].map(function (h) { return '<text x="0" y="' + (HRY(h) + 4) + '">' + h + '</text>'; }).join('') +
    [0, 10, 20, 30].map(function (m) { return '<text x="' + HRX(m) + '" y="170" text-anchor="middle">' + m + ' min</text>'; }).join('') +
    HR_PH.map(function (e, k) { return '<path class="hfb-ln blue" id="hfb-hr-l' + k + '" d="' + hrPath(e) + '"/>'; }).join('') + '</svg>';
  lesson({
    id: 'hf-heart', title: 'Intensity and Heart-Rate Zones', pillar: 'Movement', file: 'heart-rate.md',
    tag: 'Turn “moderate” and “vigorous” into <b>heart-rate zones</b>, then cross-check with how you feel.',
    notes: [
      '# Intensity and Heart-Rate Zones',
      'Estimated max heart rate ≈ 220 − age',
      'A rough guess: real values can differ a lot',
      '',
      '# Zones (share of max)',
      '- Moderate: about 64–76%',
      '- Vigorous: about 77–93%',
      '- Age 40: max ≈ 180 → 115–137 and 139–167',
      '',
      '# One 30-minute session',
      '- Warm-up, steady part, intervals, cool-down',
      '- Count minutes per zone',
      '- Vigorous minutes count about double',
      '',
      '# Cross-check',
      '- Talk test and effort (RPE 0–10)',
      '- Some medicines change heart rate',
      '',
      '# Safety',
      '- Chest pain, dizziness, faintness: stop',
      '- Heart condition: ask a doctor first'
    ],
    html:
      I('hfb-hr-ch', 20, 16, '<div class="hd">Kenji, 40 · a 30-minute session · bpm</div>' + hrSvg +
        '<div class="hfb-chips" id="hfb-hr-lg"><span class="chip green">Moderate ' + HR_MOD[0] + '–' + HR_MOD[1] + '</span>' +
        '<span class="chip amber">Vigorous ' + HR_VIG[0] + '–' + HR_VIG[1] + '</span><span class="chip red">Max ≈ ' + HR_MAX + '</span></div>', { w: 560, cls: 'card blue hidden' }) +
      I('hfb-hr-calc', 600, 16, '<div class="hd">Estimated max</div><div class="hfb-txt">220 − ' + HR_AGE + ' =</div><div class="hfb-big">' + HR_MAX + '<small>bpm</small></div>' +
        '<div class="hfb-cap">a rough estimate</div>', { w: 180, cls: 'card red hidden' }) +
      I('hfb-hr-cnt', 600, 150, '<div class="hd">Minutes in zone</div>' +
        '<div class="hfb-row" style="grid-template-columns:70px 1fr 30px"><span>Moderate</span><div class="hfb-meter"><i class="hfb-fill green" id="hfb-hr-fm"></i></div><b id="hfb-hr-vm"></b></div>' +
        '<div class="hfb-row" style="grid-template-columns:70px 1fr 30px"><span>Vigorous</span><div class="hfb-meter"><i class="hfb-fill amber" id="hfb-hr-fv"></i></div><b id="hfb-hr-vv"></b></div>' +
        '<div class="hfb-cap" id="hfb-hr-eq"></div>', { w: 180, cls: 'card green hidden' }) +
      I('hfb-hr-x', 20, 282, '<div class="hd">Cross-check</div><div class="hfb-chips"><span class="chip green">Talk test: talk, not sing</span>' +
        '<span class="chip amber">RPE 5–6 moderate · 7–8 vigorous</span><span class="chip red">Some medicines lower heart rate</span></div>', { w: 560, cls: 'card gray hidden' }) +
      I('hfb-hr-safe', 20, 282, '<div class="hd">Stop and get help if</div><div class="hfb-txt">Chest pain or pressure, unusual breathlessness, dizziness or faintness. ' +
        'With a heart condition or other health problems, <b>ask a doctor before vigorous exercise</b>.</div>', { w: 560, cls: 'card red hidden' }) +
      moral('hfb-hr-moral', 'Zones guide the effort; your body has the final say'),
    vis: { 'hfb-hr-ch': [0], 'hfb-hr-calc': [0], 'hfb-hr-cnt': [5], 'hfb-hr-x': [6, 6], 'hfb-hr-safe': [7], 'hfb-hr-moral': [7] },
    go: function (a, k) {
      a.rm('hfb-hr-bm hfb-hr-bv hfb-hr-lg', 'hfb-off');
      if (k < 1) a.add('hfb-hr-bm hfb-hr-bv hfb-hr-lg', 'hfb-off');
      HR_PH.forEach(function (e, i) { a.rm('hfb-hr-l' + i, 'hfb-off'); if (k !== i + 2 && !(k >= 5 && i === 3)) a.add('hfb-hr-l' + i, 'hfb-off'); });
      a.css('hfb-hr-fm', 'width', (HR_CNT[1] / 30 * 100) + '%'); a.css('hfb-hr-fv', 'width', (HR_CNT[2] / 30 * 100) + '%');
      a.text('hfb-hr-vm', String(HR_CNT[1])); a.text('hfb-hr-vv', String(HR_CNT[2]));
      a.text('hfb-hr-eq', HR_CNT[1] + ' + 2 × ' + HR_CNT[2] + ' = ' + HR_EQ + ' moderate-equivalent min');
    },
    steps: [
      [[0, 1, 2], 'A common estimate of maximum heart rate is <b>220 minus age</b>. For Kenji, 40, that is about 180 bpm. It is only a rough guess.', 4000],
      [[4, 5, 6, 7], 'Moderate effort is about <b>64–76% of max</b> (115–137 bpm for Kenji); vigorous about 77–93% (139–167 bpm).', 4200],
      [[9, 10], 'His session starts with a <b>5-minute warm-up</b>: heart rate climbs from 95 into the moderate zone.'],
      [[10], 'Then 15 minutes of <b>steady brisk cycling</b>, held around 130 bpm, in the middle of the moderate band.'],
      [[10], 'Three short <b>intervals</b>: 1 minute hard, 1 minute easy. The hard minutes reach the vigorous zone.'],
      [[10, 11, 12], 'After the cool-down, count: <b>21 moderate and 4 vigorous minutes</b>, about 29 moderate-equivalent minutes.', 4000],
      [[14, 15, 16], 'Cross-check with the <b>talk test</b> and perceived effort. Watches can be wrong, and some medicines lower heart rate.', 4000],
      [[18, 19, 20], 'Chest pain, dizziness or faintness means <b>stop</b>. With a heart condition, ask a doctor before vigorous exercise.', 4000]
    ]
  });

  /* ======================= 9. Habits That Stick ======================= */
  var HB_DAYS = 66, HB_MAX = 120, HB_MISS = [9, 30, 47];
  var HB_TAU = HB_DAYS / Math.log(20);                 /* 95% of the plateau at day 66 */
  var auto = function (d) { return 1 - Math.exp(-d / HB_TAU); };
  if (Math.round(auto(HB_DAYS) * 100) !== 95 || Math.round(auto(21) * 100) !== 61) throw new Error('hf-habits: data drifted');
  var HBX = function (d) { return 40 + d / HB_MAX * 300; }, HBY = function (v) { return 104 - v * 92; };
  var hbPath = 'M ' + HBX(0) + ' ' + HBY(0);
  for (var hd = 4; hd <= HB_MAX; hd += 4) hbPath += ' L ' + HBX(hd).toFixed(1) + ' ' + HBY(auto(hd)).toFixed(1);
  var hbSvg = '<svg class="hfb-svg" width="350" height="124" viewBox="0 0 350 124" aria-hidden="true">' +
    '<path class="hfb-ax" d="M 40 8 V 104 H 345"/>' +
    '<text x="0" y="16">auto</text><text x="0" y="104">new</text>' +
    [0, 30, 60, 90, 120].map(function (dd) { return '<text x="' + HBX(dd) + '" y="119" text-anchor="middle">' + dd + '</text>'; }).join('') +
    '<path class="hfb-ln green" d="' + hbPath + '"/>' +
    '<path class="hfb-grid" id="hfb-hb-21" style="stroke:var(--red)" d="M ' + HBX(21) + ' 8 V 104"/>' +
    '<text class="hfb-lbl" id="hfb-hb-21t" x="' + (HBX(21) + 4) + '" y="70">21 days?</text>' +
    '<path class="hfb-grid" style="stroke:var(--green);stroke-dasharray:none" d="M ' + HBX(HB_DAYS) + ' 8 V 104"/>' +
    '<text class="hfb-lbl" x="' + (HBX(HB_DAYS) + 4) + '" y="40">66 days</text></svg>';
  var hbGrid = '';
  for (var g = 1; g <= HB_DAYS; g++) hbGrid += '<i id="hfb-hb-d' + g + '"></i>';
  lesson({
    id: 'hf-habits', title: 'Habits That Stick', pillar: 'Habits', file: 'habits.md',
    tag: 'Keep the <b>cue and the reward</b>, swap the routine, and expect about two months, not 21 days.',
    notes: [
      '# Habits That Stick',
      'Habit loop: cue → routine → reward',
      '',
      '# Swap, do not just stop',
      '- Keep the cue and the reward',
      '- Change only the routine',
      '',
      '# Plan it',
      '- If-then plan: “If X, then I will Y”',
      '- Stack it on a habit you already have',
      '- Start tiny: 10 squats, not 100',
      '- Make it easy: shoes by the door',
      '',
      '# How long',
      '- One study: median 66 days (18–254)',
      '- “21 days” is a myth',
      '- Missing one day did not undo progress',
      '',
      '# Takeaway',
      '- Repeat in the same context; never miss twice'
    ],
    html:
      I('hfb-hb-cue', 20, 16, '<b>Cue</b><span>15:00, energy dips</span>', { w: 180, cls: 'card blue hfb-hb-node hidden' }) +
      I('hfb-hb-rt', 230, 16, '<b>Routine</b><span id="hfb-hb-rtv"></span>', { w: 200, cls: 'card red hfb-hb-node hidden' }) +
      I('hfb-hb-rw', 460, 16, '<b>Reward</b><span>A break, feeling awake</span>', { w: 180, cls: 'card green hfb-hb-node hidden' }) +
      I('hfb-hb-arr', 0, 0, '<svg class="hfb-svg hfb-hb-arrows" width="800" height="110" aria-hidden="true"><path d="M 202 44 H 226 M 220 38 L 228 44 L 220 50"/>' +
        '<path d="M 432 44 H 456 M 450 38 L 458 44 L 450 50"/><path d="M 550 92 Q 330 124 110 92 M 117 86 L 108 92 L 117 98"/></svg>', { w: 800, cls: 'hidden' }) +
      I('hfb-hb-if', 20, 130, '<div class="hd">If-then plan</div><div class="hfb-hb-if">If it is <em class="blue">15:00</em>, then I <em class="green">walk to the window and drink water</em>.</div>' +
        '<div class="hfb-hb-if" style="margin-top:6px">After I <em class="purple">pour my morning coffee</em>, I do <em class="amber">10 squats</em>.</div>', { w: 450, cls: 'card purple hidden' }) +
      I('hfb-hb-env', 490, 130, '<div class="hd">Make it easy</div><div class="hfb-txt">✓ Shoes by the door</div><div class="hfb-txt">✓ Water bottle on the desk</div>' +
        '<div class="hfb-txt">✗ Snacks out of sight</div><div class="hfb-txt">✗ Phone out of the bedroom</div>',
        { w: 290, cls: 'card green hidden' }) +
      I('hfb-hb-ch', 20, 264, '<div class="hd">How automatic it feels · days</div>' + hbSvg, { w: 380, cls: 'card green hidden' }) +
      I('hfb-hb-trk', 420, 264, '<div class="hd" id="hfb-hb-th"></div><div class="hfb-hb-grid">' + hbGrid + '</div><div class="hfb-cap" id="hfb-hb-tc"></div>', { w: 360, cls: 'card gray hidden' }) +
      moral('hfb-hb-moral', 'Same cue, same place, small action: then never miss twice'),
    vis: {
      'hfb-hb-cue': [0], 'hfb-hb-rt': [0], 'hfb-hb-rw': [0], 'hfb-hb-arr': [0], 'hfb-hb-if': [2], 'hfb-hb-env': [4],
      'hfb-hb-ch': [5, 6], 'hfb-hb-trk': [6], 'hfb-hb-moral': [7]
    },
    go: function (a, k) {
      a.text('hfb-hb-rtv', k >= 1 ? '<s>Sweet canned coffee</s> 5-min walk + water' : 'Sweet canned coffee');
      tone(a, 'hfb-hb-rt', k >= 1 ? 'amber' : 'red');
      a.rm('hfb-hb-if', 'hfb-off');
      a.rm('hfb-hb-21 hfb-hb-21t', 'hfb-off'); if (k !== 5) a.add('hfb-hb-21 hfb-hb-21t', 'hfb-off');
      var done = 0, miss = 0;
      for (var dd = 1; dd <= HB_DAYS; dd++) {
        var id = 'hfb-hb-d' + dd, m = HB_MISS.indexOf(dd) >= 0;
        a.rm(id, 'hfb-y hfb-n');
        if (k >= 6) { a.add(id, m ? 'hfb-n' : 'hfb-y'); if (m) miss++; else done++; }
      }
      a.text('hfb-hb-th', 'Daichi’s 66-day tracker');
      a.text('hfb-hb-tc', k >= 6 ? done + ' days done, ' + miss + ' missed, never twice in a row' : '');
    },
    steps: [
      [[0, 1], 'Daichi’s habit has three parts: a <b>cue</b> (the 15:00 energy dip), a routine (sweet canned coffee) and a <b>reward</b> (a break).'],
      [[3, 4, 5], 'Willpower alone rarely deletes a habit. Keep the cue and the reward, and <b>swap the routine</b>: a 5-minute walk and water.', 4000],
      [[7, 8, 9], 'Write an <b>if-then plan</b>, and stack new habits on old ones: after the morning coffee, 10 squats.'],
      [[10], 'Start <b>tiny</b>. Ten squats is easy on a bad day; a plan that needs a perfect day will break.'],
      [[11], 'Change the room, not just your mind: <b>make the good choice easy</b> and the bad one a little harder.'],
      [[13, 14, 15], 'How long? In one well-known study, habits took a <b>median of 66 days</b> to become automatic, with a range of 18 to 254. Not 21.', 4400],
      [[16], 'Daichi missed 3 days in 66. Missing <b>one day</b> did not undo progress in that study; a long gap is what hurts.'],
      [[18, 19], 'Repeat in the <b>same context</b> until it runs on its own, and if you miss a day, never miss twice.']
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hf-energy': {
      facts: [
        ['BMR', 'Basal metabolic rate: energy used at complete rest; the largest part of daily energy use for most people'],
        ['Thermic effect of food', 'Energy used to digest and absorb food, roughly 10% of intake'],
        ['NEAT', 'Non-exercise activity thermogenesis: walking, standing, fidgeting, chores'],
        ['TDEE', 'Total daily energy expenditure: BMR + digestion + NEAT + exercise'],
        ['Adaptive change', 'As body weight falls, energy needs fall too, so progress slows on the same intake']
      ],
      pitfalls: [
        'Trusting calorie numbers on watches and machines as exact.',
        'Eating back every calorie shown for a workout.',
        'Very low-calorie crash diets without medical supervision.',
        'Expecting the scale to fall in a straight line; water and food in the gut move it day to day.'
      ],
      uses: [
        'Raise NEAT at a desk job: walking calls, stairs, a walk after lunch.',
        'Keep protein up and keep strength training while eating a little less.',
        'Judge trends over weeks (weekly average weight, waist), not single days.'
      ],
      interview: [
        { q: 'Why does the 7,700 kcal per kg rule overestimate long-term weight loss?', a: 'It ignores that a lighter body burns less energy, so a fixed daily gap shrinks over time.' },
        { q: 'Which part of energy use can a desk worker change most easily?', a: 'NEAT: daily movement such as walking, standing and taking stairs, which can vary by hundreds of kcal.' }
      ]
    },
    'hf-heart': {
      facts: [
        ['Max heart rate estimate', '220 − age; a population average with large individual error'],
        ['Moderate zone', 'About 64–76% of maximum heart rate'],
        ['Vigorous zone', 'About 77–93% of maximum heart rate'],
        ['RPE', 'Rating of perceived exertion; on a 0–10 scale, moderate ≈ 5–6, vigorous ≈ 7–8'],
        ['Interval training', 'Alternating harder and easier bouts']
      ],
      pitfalls: [
        'Treating a wrist-worn heart-rate reading as exact, especially during intervals.',
        'Forcing heart rate into a zone while feeling unwell.',
        'Ignoring medicines (for example beta-blockers) that keep heart rate low.',
        'Skipping warm-up and cool-down.'
      ],
      uses: [
        'Keep easy sessions honest: stay in the moderate band and able to talk.',
        'Use short intervals to add a few vigorous minutes to a busy week.',
        'Use RPE when the watch disagrees with how you feel.'
      ],
      interview: [
        { q: 'A 50-year-old wants a moderate heart-rate range. What do you estimate?', a: 'Max ≈ 220 − 50 = 170; 64–76% gives about 109–129 bpm, checked against the talk test.' },
        { q: 'Why cross-check heart rate with the talk test?', a: 'The 220 − age estimate and wrist sensors can both be off, and medicines can change heart rate.' }
      ]
    },
    'hf-habits': {
      facts: [
        ['Habit loop', 'Cue → routine → reward; the cue triggers the routine, the reward reinforces it'],
        ['Implementation intention', 'An if-then plan: “If situation X happens, I will do Y”'],
        ['Habit stacking', 'Linking a new habit to an existing one (“after I …, I will …”)'],
        ['Automaticity', 'How much a behaviour runs without thinking; it grows with repetition in the same context'],
        ['66 days', 'Median time to reach automaticity in a study by Lally and colleagues, published 2010 (range 18–254 days)']
      ],
      pitfalls: [
        'Relying on motivation instead of a cue.',
        'Starting with a big goal (“gym every day”) instead of a tiny action.',
        'Quitting after one missed day.',
        'Changing many habits at once.'
      ],
      uses: [
        'A walk after lunch triggered by closing the lunch box.',
        'Stretching while the kettle boils.',
        'A simple tick tracker on paper or in an app.'
      ],
      interview: [
        { q: 'How would you replace a 15:00 snack habit?', a: 'Keep the cue (15:00) and the reward (a break), swap the routine (walk, water or fruit), and write it as an if-then plan.' },
        { q: 'How long does a habit take to form?', a: 'It varies widely; one study found a median of 66 days with a range of 18 to 254, so 21 days is a myth.' }
      ]
    }
  });
})();
