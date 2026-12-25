/* Health & Fitness Basics track: Foundations lessons (level 'core'): the desk-worker day, sleep, how much movement.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` numbers are 0-indexed note lines.
 * Every step paints its full end state: lesson() shows exactly the items whose [from, to] step range holds the
 * step, and go(a, k) sets every changing value from fixed data, so a jump lands on the same picture as playback.
 * Every number on stage comes from the data arrays at the top of each lesson, with checks that throw if they drift.
 * Every class and id starts with hfb- (CSS: core.css holds the shared pieces).
 * General education, not medical advice. People and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];
  /* o.vis = { id: [fromStep, toStep] } ; o.steps = [[lines, say, wait]] ; o.go(a, k) sets values for step k */
  var lesson = function (o) {
    var ids = Object.keys(o.vis);
    var paint = function (a, k) {
      var on = [], off = [];
      ids.forEach(function (id) { var r = o.vis[id]; (k >= r[0] && k <= (r.length > 1 ? r[1] : 99) ? on : off).push(id); });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    S.push({
      level: 'core', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: o.html,
      steps: o.steps.map(function (s, k) {
        return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { paint(a, k); if (o.go) o.go(a, k); } };
      })
    });
  };
  var H = ' h', MIN = ' min';

  /* ======================= 1. The Desk-Worker Day ======================= */
  var DD_PX = 22;                                   /* px per hour in the 24 h bars */
  var DD_LBL = ['Sleep', 'Sitting', 'Light', 'Exercise'];
  var DD_TONE = ['purple', 'red', 'blue', 'green'];
  var DD_B = [6, 12, 6, 0];                         /* Ken today */
  var DD_A = [7.5, 9.5, 6.5, 0.5];                  /* Ken with small changes */
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var DESK_H = 8, BREAK_EVERY = 30, BREAK_MIN = 2;
  var BREAKS = DESK_H * 60 / BREAK_EVERY, MOVE_MIN = BREAKS * BREAK_MIN;
  if (sum(DD_B) !== 24 || sum(DD_A) !== 24 || BREAKS !== 16 || MOVE_MIN !== 32) throw new Error('hf-desk-day: data drifted');
  var dDelta = DD_A.map(function (v, k) { return v - DD_B[k]; });
  if (dDelta[0] !== 1.5 || dDelta[1] !== -2.5 || dDelta[3] !== 0.5) throw new Error('hf-desk-day: deltas drifted');
  var ddBar = function (p, row) {
    return '<div class="hfb-stack">' + row.map(function (h, k) {
      return '<div class="hfb-seg ' + DD_TONE[k] + '" id="hfb-dd-' + p + k + '" style="width:' + (h * DD_PX) + 'px">' +
        (h >= 3 ? DD_LBL[k] + ' ' + h + H : '') + '</div>';
    }).join('') + '</div>';
  };
  var zcells = '';
  for (var z = 0; z < 6; z++) zcells += (z ? '<i class="hfb-zb"></i>' : '') + '<div class="hfb-zc">' + BREAK_EVERY + MIN + '</div>';
  lesson({
    id: 'hf-desk-day', title: 'The Desk-Worker Day', pillar: 'Big picture', file: 'desk-day.md',
    tag: 'A desk day is mostly <b>sitting</b>; small changes to the mix of 24 hours add up.',
    notes: [
      '# The Desk-Worker Day',
      'A day has 24 hours: sleep + sitting + moving',
      'Many desk workers sit for most of their waking hours',
      '',
      '# Why sitting matters',
      '- Long unbroken sitting is linked to health risks',
      '- Even in people who also exercise',
      '- WHO 2020 guidelines: sit less, move more',
      '',
      '# Break it up',
      '- Stand and move 2 min every 30 min',
      '- 8 h desk day = 16 breaks = 32 min moving',
      '',
      '# Shift the mix',
      '- Sleep a little more',
      '- Swap some sitting for light activity',
      '- Add a short brisk walk',
      '',
      '# Four pillars',
      '- Sleep · Movement · Food · Habits',
      '',
      '# Takeaway',
      '- Small daily changes beat a heroic plan'
    ],
    html:
      I('hfb-dd-before', 20, 20, '<div class="hd">Ken’s day today · 24 h</div>' + ddBar('b', DD_B), { w: 560, cls: 'card gray hidden' }) +
      I('hfb-dd-after', 20, 122, '<div class="hd">Ken’s day with small changes</div>' + ddBar('a', DD_A) +
        '<div class="hfb-cap">Green sliver = 30 min brisk walk</div>', { w: 560, cls: 'card green hidden' }) +
      I('hfb-dd-sitc', 600, 20, '<div class="hd">Sitting per day</div><div class="hfb-big" id="hfb-dd-sit"></div>', { w: 180, cls: 'card red hidden' }) +
      I('hfb-dd-delta', 600, 122, '<div class="hd">Change</div><div class="hfb-chips">' +
        '<span class="chip purple">+' + dDelta[0] + H + ' sleep</span><span class="chip red">' + dDelta[1] + H + ' sitting</span>' +
        '<span class="chip green">+' + (dDelta[3] * 60) + MIN + ' walk</span></div>', { w: 180, cls: 'card green hidden' }) +
      I('hfb-dd-zoom', 20, 256, '<div class="hd">09:00–12:00 at the desk</div><div class="hfb-zrow">' + zcells + '</div>' +
        '<div class="hfb-cap" id="hfb-dd-zcap"></div>', { w: 560, cls: 'card gray hfb-dd-zoom hidden' }) +
      I('hfb-dd-math', 600, 256, '<div class="hd">Breaks</div><div class="hfb-txt">' + DESK_H + ' h ÷ ' + BREAK_EVERY + MIN + ' = <b>' + BREAKS + '</b> breaks</div>' +
        '<div class="hfb-txt">' + BREAKS + ' × ' + BREAK_MIN + MIN + ' = <b>' + MOVE_MIN + MIN + '</b> moving</div>', { w: 180, cls: 'card green hidden' }) +
      I('hfb-dd-p0', 20, 256, '<div class="hfb-ico">☾</div><b>Sleep</b><small>Enough hours, at regular times</small>', { w: 178, cls: 'card purple hfb-pil hidden' }) +
      I('hfb-dd-p1', 214, 256, '<div class="hfb-ico">⇡</div><b>Movement</b><small>Break up sitting, walk, build strength</small>', { w: 178, cls: 'card green hfb-pil hidden' }) +
      I('hfb-dd-p2', 408, 256, '<div class="hfb-ico">◐</div><b>Food</b><small>Balanced plates, enough protein</small>', { w: 178, cls: 'card amber hfb-pil hidden' }) +
      I('hfb-dd-p3', 602, 256, '<div class="hfb-ico">↻</div><b>Habits</b><small>Small routines that run on their own</small>', { w: 178, cls: 'card blue hfb-pil hidden' }) +
      moral('hfb-dd-moral', 'Small daily changes beat a heroic plan'),
    vis: {
      'hfb-dd-before': [0], 'hfb-dd-sitc': [0], 'hfb-dd-after': [4], 'hfb-dd-delta': [5],
      'hfb-dd-zoom': [2, 5], 'hfb-dd-math': [3, 5],
      'hfb-dd-p0': [6], 'hfb-dd-p1': [6], 'hfb-dd-p2': [6], 'hfb-dd-p3': [6], 'hfb-dd-moral': [7]
    },
    go: function (a, k) {
      a.text('hfb-dd-sit', (k >= 4 ? DD_A[1] : DD_B[1]) + '<small>hours</small>');
      tone(a, 'hfb-dd-sitc', k >= 4 ? 'green' : 'red');
      a.rm('hfb-dd-b1', 'hfb-hot'); if (k >= 1 && k < 4) a.add('hfb-dd-b1', 'hfb-hot');
      a.rm('hfb-dd-zoom', 'hfb-solid'); if (k === 2) a.add('hfb-dd-zoom', 'hfb-solid');
      tone(a, 'hfb-dd-zoom', k === 2 ? 'red' : 'green');
      a.text('hfb-dd-zcap', k === 2 ? 'One unbroken block: 3 hours without standing up' : 'Same 3 hours, with a 2-minute walk every 30 minutes');
    },
    steps: [
      [[0, 1, 2], 'Ken is a developer. Today his 24 hours split into <b>6 h sleep, 12 h sitting</b> and 6 h of light activity, with no exercise.'],
      [[4, 5, 6, 7], 'Sitting is the biggest block. Long, <b>unbroken sitting</b> is linked to health risks even in people who exercise, so WHO now advises to sit less.', 4000],
      [[5], 'Most of it comes in long blocks like this one: <b>3 hours</b> at the desk without standing up.'],
      [[9, 10, 11], 'A simple rule: stand up and move for <b>2 minutes every 30 minutes</b>. In an 8-hour desk day that is 16 breaks and 32 minutes of movement.', 4000],
      [[13, 14, 15, 16], 'A few more changes: bed 90 minutes earlier, a <b>30-minute brisk walk</b>, and some sitting swapped for light activity.'],
      [[13], 'Same 24 hours, new mix: <b>+1.5 h sleep, −2.5 h sitting, +30 min walk</b>. Nothing extreme, nothing expensive.'],
      [[18, 19], 'This track works on four pillars: <b>sleep, movement, food and habits</b>. Each one makes the others easier.'],
      [[21, 22], 'The goal is not a perfect day. It is <b>a slightly better mix</b>, repeated most days.']
    ]
  });

  /* ======================= 2. Sleep: Cycles, Hours and Caffeine ======================= */
  /* stage depth: 0 awake, 1 REM, 2 N1, 3 N2, 4 N3 (deep) ; a stylised sample night of five 90-minute cycles */
  var SL_C = [
    [[2, 10], [3, 25], [4, 40], [3, 10], [1, 5]],
    [[2, 5], [3, 30], [4, 30], [3, 10], [1, 15]],
    [[2, 5], [3, 45], [4, 10], [3, 10], [1, 20]],
    [[2, 5], [3, 50], [1, 35]],
    [[2, 5], [3, 45], [1, 40]]
  ];
  var SL_CYCLE = 90, SL_CUT = 360;
  var slTot = function (st, from) {
    var t = 0;
    SL_C.forEach(function (c, ci) { if (ci >= (from || 0)) c.forEach(function (s) { if (s[0] === st) t += s[1]; }); });
    return t;
  };
  SL_C.forEach(function (c) { if (sum(c.map(function (s) { return s[1]; })) !== SL_CYCLE) throw new Error('hf-sleep: cycle length'); });
  var SL_NIGHT = SL_C.length * SL_CYCLE, REM = slTot(1), DEEP = slTot(4), REM_LOST = slTot(1, SL_CUT / SL_CYCLE);
  var DEEP_EARLY = slTot(4) - slTot(4, 2);
  var CUT_PCT = Math.round((SL_NIGHT - SL_CUT) / SL_NIGHT * 100), REM_PCT = Math.round(REM_LOST / REM * 100);
  if (SL_NIGHT !== 450 || REM !== 115 || DEEP !== 80 || REM_LOST !== 40 || CUT_PCT !== 20 || REM_PCT !== 35 || DEEP_EARLY !== 70) throw new Error('hf-sleep: data drifted');
  var SLX = function (m) { return 52 + m * 470 / SL_NIGHT; };
  var SLY = [12, 38, 64, 90, 116];
  var slPath = function (only) {          /* only = stage to draw as separate thick pieces; otherwise the full step line */
    var m = 0, d = only === undefined ? 'M ' + SLX(0) + ' ' + SLY[0] : '', prev = 0;
    SL_C.forEach(function (c) {
      c.forEach(function (s) {
        if (only === undefined) d += ' V ' + SLY[s[0]] + ' H ' + SLX(m + s[1]).toFixed(1);
        else if (s[0] === only) d += ' M ' + SLX(m).toFixed(1) + ' ' + SLY[s[0]] + ' H ' + SLX(m + s[1]).toFixed(1);
        m += s[1]; prev = s[0];
      });
    });
    if (only === undefined) d += ' V ' + SLY[0];
    return d;
  };
  var slCyc = '';
  for (var c = 0; c < SL_C.length; c++) {
    slCyc += '<rect class="hfb-sl-cyc" id="hfb-sl-cy' + c + '" x="' + SLX(c * SL_CYCLE).toFixed(1) + '" y="2" width="' + (SLX(SL_CYCLE) - SLX(0) - 3).toFixed(1) + '" height="124" rx="6"/>' +
      '<text id="hfb-sl-cyt' + c + '" x="' + SLX(c * SL_CYCLE + 45).toFixed(1) + '" y="142" text-anchor="middle">' + (c + 1) + '</text>';
  }
  var slHyp = '<svg class="hfb-svg" width="530" height="150" viewBox="0 0 530 150" aria-hidden="true">' + slCyc +
    '<text x="0" y="16">Awake</text><text x="0" y="42">REM</text><text x="0" y="68">N1</text><text x="0" y="94">N2</text><text x="0" y="120">Deep</text>' +
    '<rect class="hfb-sl-cut" id="hfb-sl-cut" x="' + SLX(SL_CUT).toFixed(1) + '" y="2" width="' + (SLX(SL_NIGHT) - SLX(SL_CUT)).toFixed(1) + '" height="124" rx="6"/>' +
    '<path class="hfb-ln gray" id="hfb-sl-ln" d="' + slPath() + '"/>' +
    '<path class="hfb-ln blue" id="hfb-sl-deep" style="stroke-width:7" d="' + slPath(4) + '"/>' +
    '<path class="hfb-ln red" id="hfb-sl-rem" style="stroke-width:7" d="' + slPath(1) + '"/></svg>';
  /* caffeine: amount left = dose x 0.5^(hours / half-life) */
  var CF_DOSE = 100, CF_HALF = 5, CF_BED = 23, CF_LATE = 15, CF_EARLY = 10, CF_X0 = 8;
  var left = function (from, at) { return at < from ? 0 : CF_DOSE * Math.pow(0.5, (at - from) / CF_HALF); };
  var BED_LATE = Math.round(left(CF_LATE, CF_BED)), BED_EARLY = Math.round(left(CF_EARLY, CF_BED));
  if (BED_LATE !== 33 || BED_EARLY !== 16) throw new Error('hf-sleep: caffeine drifted');
  var CFX = function (h) { return 40 + (h - CF_X0) * 30; }, CFY = function (mg) { return 96 - mg * 0.85; };
  var cfPath = function (from) {
    var d = 'M ' + CFX(from) + ' ' + CFY(0) + ' L ' + CFX(from) + ' ' + CFY(CF_DOSE).toFixed(1);
    for (var t = from + 0.5; t <= 24.001; t += 0.5) d += ' L ' + CFX(t).toFixed(1) + ' ' + CFY(left(from, t)).toFixed(1);
    return d;
  };
  var cfSvg = '<svg class="hfb-svg" width="530" height="118" viewBox="0 0 530 118" aria-hidden="true">' +
    '<path class="hfb-ax" d="M 40 96 H 520"/>' +
    [8, 12, 16, 20, 24].map(function (h) { return '<text x="' + CFX(h) + '" y="112" text-anchor="middle">' + h + ':00</text>'; }).join('') +
    '<text x="0" y="' + CFY(100) + '">100</text><text x="0" y="' + CFY(50) + '">50</text><text x="0" y="99">0 mg</text>' +
    '<path class="hfb-grid" d="M 40 ' + CFY(50) + ' H 520"/>' +
    '<path class="hfb-ln amber" id="hfb-sl-cl" d="' + cfPath(CF_LATE) + '"/>' +
    '<path class="hfb-ln green" id="hfb-sl-ce" d="' + cfPath(CF_EARLY) + '"/>' +
    '<path class="hfb-ax" style="stroke:var(--purple);stroke-dasharray:4 3" d="M ' + CFX(CF_BED) + ' 4 V 96"/>' +
    '<text class="hfb-lbl" x="' + (CFX(CF_BED) - 4) + '" y="12" text-anchor="end">Bed 23:00</text></svg>';
  lesson({
    id: 'hf-sleep', title: 'Sleep: Cycles, Hours and Caffeine', pillar: 'Sleep', file: 'sleep.md',
    tag: 'Sleep runs in <b>cycles</b>: cut the night short and you lose more than the minutes suggest.',
    notes: [
      '# Sleep: Cycles, Hours and Caffeine',
      'Sleep is a sequence of stages, not one state',
      '',
      '# Cycles',
      '- One cycle ≈ 90 min (often 70–120)',
      '- Deep sleep (N3) mostly in the first cycles',
      '- REM sleep grows in the later cycles',
      '- A short night cuts the REM-rich end',
      '',
      '# How much',
      '- US sleep societies: adults 7+ hours',
      '- Regular times matter as much as hours',
      '',
      '# Caffeine',
      '- Half-life about 5 h (varies a lot)',
      '- Coffee at 15:00 is still there at bedtime',
      '- Set an early cut-off time',
      '',
      '# Anchors',
      '- Same wake time, daylight in the morning'
    ],
    html:
      I('hfb-sl-hyp', 20, 16, '<div class="hd">A sample night · 7.5 h</div>' + slHyp, { w: 560, cls: 'card purple hidden' }) +
      I('hfb-sl-info', 600, 16, '<div class="hd">This night</div><div class="hfb-mid" id="hfb-sl-iv"></div><div class="hfb-cap" id="hfb-sl-ic"></div>', { w: 180, cls: 'card purple hidden' }) +
      I('hfb-sl-cf', 20, 224, '<div class="hd">Caffeine left from one 100 mg coffee</div>' + cfSvg, { w: 560, cls: 'card amber hidden' }) +
      I('hfb-sl-cinfo', 600, 224, '<div class="hd">At 23:00</div><div class="hfb-mid" id="hfb-sl-cv"></div><div class="hfb-cap" id="hfb-sl-cc"></div>', { w: 180, cls: 'card amber hidden' }) +
      moral('hfb-sl-moral', 'Protect the whole night: regular hours, daylight early, caffeine early'),
    vis: { 'hfb-sl-hyp': [0], 'hfb-sl-info': [1], 'hfb-sl-cf': [6], 'hfb-sl-cinfo': [6], 'hfb-sl-moral': [8] },
    go: function (a, k) {
      var cy = [0, 1, 2, 3, 4].map(function (i) { return 'hfb-sl-cy' + i + ' hfb-sl-cyt' + i; }).join(' ');
      a.rm(cy + ' hfb-sl-deep hfb-sl-rem hfb-sl-cut hfb-sl-cl hfb-sl-ce', 'hfb-off');
      if (k < 1) a.add(cy, 'hfb-off');
      if (k !== 2) a.add('hfb-sl-deep', 'hfb-off');
      if (k < 3 || k === 5) a.add('hfb-sl-rem', 'hfb-off');
      if (k < 4) a.add('hfb-sl-cut', 'hfb-off');
      if (k < 6) a.add('hfb-sl-cl', 'hfb-off');
      if (k < 7) a.add('hfb-sl-ce', 'hfb-off');
      var info = [null, [SL_C.length + ' cycles', 'about ' + SL_CYCLE + ' min each'],
        [DEEP_EARLY + ' of ' + DEEP + MIN, 'deep sleep in cycles 1–2'],
        [REM + MIN + ' REM', 'longest in cycles 4–5'],
        ['−' + REM_PCT + '% REM', 'a 6 h night cuts ' + CUT_PCT + '% of the time'],
        ['7+' + H, 'recommended for adults']];
      var iv = info[Math.min(k, 5)] || ['', ''];
      a.text('hfb-sl-iv', iv[0]); a.text('hfb-sl-ic', iv[1]);
      tone(a, 'hfb-sl-info', k === 4 ? 'red' : k === 5 ? 'green' : 'purple');
      a.text('hfb-sl-cv', (k >= 7 ? BED_EARLY : BED_LATE) + ' mg left');
      a.text('hfb-sl-cc', k >= 7 ? 'Coffee at 10:00: about half as much' : 'Coffee at 15:00, half-life ' + CF_HALF + H);
      tone(a, 'hfb-sl-cinfo', k >= 7 ? 'green' : 'amber');
    },
    steps: [
      [[0, 1], 'A night of sleep is not one flat state. This sample night shows the brain moving <b>between stages</b> again and again.'],
      [[3, 4], 'The stages repeat in <b>cycles of about 90 minutes</b> (often 70–120). A 7.5-hour night holds about five of them.'],
      [[5], '<b>Deep sleep</b> (N3) comes mostly in the first cycles: here 70 of its 80 minutes fall in cycles 1 and 2.'],
      [[6], '<b>REM sleep</b>, linked to memory and mood, grows longer in the later cycles.'],
      [[7], 'Cut the night to 6 hours and the last cycle is gone: only 20% of the time, but <b>35% of the REM</b> in this night.', 4200],
      [[9, 10, 11], 'US sleep medicine societies recommend <b>7 hours or more</b> for adults. Going to bed and waking at <b>regular times</b> matters too.', 4000],
      [[13, 14, 15], 'Caffeine fades slowly. With a <b>half-life of about 5 hours</b>, a 15:00 coffee still leaves about 33 mg at 23:00.', 4200],
      [[16], 'Drink the same cup at 10:00 and only about 16 mg is left at bedtime. An <b>early cut-off</b> protects your sleep.'],
      [[18, 19], 'Anchor the day: the <b>same wake-up time</b>, daylight soon after waking, and caffeine in the morning only.']
    ]
  });

  /* ======================= 3. How Much Movement Is Enough? ======================= */
  var MV_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var MV_MIN = [30, 0, 30, 0, 30, 25, 20];          /* minutes of activity */
  var MV_VIG = [0, 0, 0, 0, 0, 1, 0];               /* 1 = vigorous (a run) */
  var MV_STR = [0, 1, 0, 1, 0, 0, 0];               /* strength sessions */
  var MV_LOW = 150, MV_HIGH = 300, MV_SCALE = 320, MV_PX = 2.4;
  var mvEq = function (upto, dbl) {
    var t = 0;
    for (var d = 0; d <= upto; d++) t += MV_MIN[d] * (dbl && MV_VIG[d] ? 2 : 1);
    return t;
  };
  var MV_A = mvEq(2), MV_B = mvEq(6), MV_C = mvEq(6, true), MV_S = sum(MV_STR);
  if (MV_A !== 60 || MV_B !== 135 || MV_C !== 160 || MV_S !== 2 || !(MV_B < MV_LOW && MV_C >= MV_LOW)) throw new Error('hf-move: data drifted');
  var pctOf = function (v) { return (v / MV_SCALE * 100).toFixed(1) + '%'; };
  var mvWeek = MV_DAYS.map(function (d, k) {
    return '<div class="hfb-mv-day"><span class="hfb-mv-st" id="hfb-mv-s' + k + '">' + (MV_STR[k] ? 'Strength' : '') + '</span>' +
      '<div class="hfb-mv-blk ' + (MV_VIG[k] ? 'amber' : 'green') + '" id="hfb-mv-b' + k + '"><span id="hfb-mv-v' + k + '"></span></div><em>' + d + '</em></div>';
  }).join('');
  lesson({
    id: 'hf-move', title: 'How Much Movement Is Enough?', pillar: 'Movement', file: 'movement.md',
    tag: 'The WHO target is <b>150–300 minutes</b> of moderate activity a week, plus strength on 2 days.',
    notes: [
      '# How Much Movement Is Enough?',
      'WHO 2020 guidelines, adults 18–64',
      '',
      '# Aerobic activity per week',
      '- 150–300 min moderate, or',
      '- 75–150 min vigorous, or a mix',
      '- 1 vigorous min ≈ 2 moderate min',
      '',
      '# The talk test',
      '- Moderate: you can talk, not sing',
      '- Vigorous: only a few words at a time',
      '',
      '# Strength',
      '- Muscle-strengthening on 2+ days a week',
      '',
      '# Japan (2023 guide, adults)',
      '- About 60 min of walking-level activity a day',
      '- Roughly 8,000 steps; check the official source',
      '',
      '# Takeaway',
      '- Some activity is better than none'
    ],
    html:
      I('hfb-mv-who', 20, 16, '<div class="hd">WHO 2020 · adults 18–64</div>' +
        '<div class="hfb-txt"><b>150–300 min</b> moderate a week</div><div class="hfb-txt">or <b>75–150 min</b> vigorous</div>' +
        '<div class="hfb-txt">+ strength on <b>2 or more</b> days</div>', { w: 360, cls: 'card blue hidden' }) +
      I('hfb-mv-talk', 400, 16, '<div class="hd">The talk test</div>' +
        '<div class="hfb-tk gray"><b>Light</b><span>You could sing</span></div>' +
        '<div class="hfb-tk green"><b>Moderate</b><span>You can talk, not sing</span></div>' +
        '<div class="hfb-tk amber"><b>Vigorous</b><span>Only a few words at a time</span></div>', { w: 380, cls: 'card gray hfb-talk hidden' }) +
      I('hfb-mv-jp', 400, 16, '<div class="hd">Japan · 2023 activity guide</div>' +
        '<div class="hfb-txt">About <b>60 min</b> a day of walking-level activity</div><div class="hfb-txt">Roughly <b>8,000 steps</b> a day</div>' +
        '<div class="hfb-cap">Adults · check the official MHLW guide</div>', { w: 380, cls: 'card purple hidden' }) +
      I('hfb-mv-wk', 20, 150, '<div class="hd">Mia’s week · minutes</div><div class="hfb-mv-week">' + mvWeek + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I('hfb-mv-tot', 560, 150, '<div class="hd">Moderate-equivalent</div><div class="hfb-big" id="hfb-mv-n"></div>' +
        '<div class="hfb-meter"><i class="hfb-fill" id="hfb-mv-f"></i>' +
        '<span class="hfb-mark" style="left:' + pctOf(MV_LOW) + '"><em>150</em></span><span class="hfb-mark" style="left:' + pctOf(MV_HIGH) + '"><em>300</em></span></div>' +
        '<div class="hfb-chk" id="hfb-mv-c1" style="margin-top:28px"><i>✓</i><span>150 min a week</span></div>' +
        '<div class="hfb-chk" id="hfb-mv-c2"><i>✓</i><span>Strength on 2 days</span></div>', { w: 220, cls: 'card gray hidden' }) +
      moral('hfb-mv-moral', 'Some activity is better than none: build up toward the target'),
    vis: { 'hfb-mv-who': [0], 'hfb-mv-talk': [1, 5], 'hfb-mv-jp': [6], 'hfb-mv-wk': [2], 'hfb-mv-tot': [2], 'hfb-mv-moral': [7] },
    go: function (a, k) {
      var upto = k >= 3 ? 6 : k === 2 ? 2 : -1, dbl = k >= 4;
      MV_DAYS.forEach(function (d, i) {
        var m = i <= upto ? MV_MIN[i] * (dbl && MV_VIG[i] ? 2 : 1) : 0;
        a.css('hfb-mv-b' + i, 'height', (m * MV_PX) + 'px');
        a.text('hfb-mv-v' + i, m ? String(m) : '');
        a.rm('hfb-mv-s' + i, 'hfb-off'); if (!MV_STR[i] || k < 5) a.add('hfb-mv-s' + i, 'hfb-off');
      });
      var tot = upto < 0 ? 0 : mvEq(upto, dbl);
      a.text('hfb-mv-n', tot + '<small>min</small>');
      a.css('hfb-mv-f', 'width', pctOf(tot));
      tone(a, 'hfb-mv-f', tot >= MV_LOW ? 'green' : 'amber');
      tone(a, 'hfb-mv-tot', tot >= MV_LOW ? 'green' : 'gray');
      a.rm('hfb-mv-c1 hfb-mv-c2', 'hfb-done');
      if (tot >= MV_LOW) a.add('hfb-mv-c1', 'hfb-done');
      if (k >= 5) a.add('hfb-mv-c2', 'hfb-done');
    },
    steps: [
      [[0, 1, 3, 4, 5], 'WHO’s 2020 guidelines give adults a weekly target: <b>150–300 minutes</b> of moderate activity, or half as much vigorous activity.', 4000],
      [[8, 9, 10], 'How hard is moderate? Use the <b>talk test</b>: at moderate effort you can talk but not sing; at vigorous effort only a few words come out.', 4000],
      [[3, 4], 'Mia (a fictional designer) plans her week. Monday and Wednesday: a <b>30-minute brisk walk</b>. Running total: 60 minutes.'],
      [[4, 5], 'Friday another walk, Saturday a <b>25-minute run</b>, Sunday 20 minutes. Simple counting gives 135: just short of 150.'],
      [[6], 'But the run was vigorous, and <b>1 vigorous minute counts like about 2 moderate</b>. Saturday becomes 50: the week reaches 160.', 4000],
      [[12, 13], 'Tuesday and Thursday hold short <b>strength sessions</b>. Two days a week of muscle-strengthening completes the guideline.'],
      [[15, 16, 17], 'Japan’s 2023 activity guide frames it per day: about <b>60 minutes</b> of walking-level activity, roughly <b>8,000 steps</b> for adults.', 4000],
      [[19, 20], 'Not there yet? WHO is clear that <b>some activity is better than none</b>. Start small and add minutes week by week.']
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hf-desk-day': {
      facts: [
        ['Sedentary time', 'Time sitting or lying with low energy use while awake: desk work, commuting seated, screen time'],
        ['Light activity', 'Standing, slow walking, chores: more than sitting, less than brisk walking'],
        ['Breaking up sitting', 'Short bouts of standing or walking during long sitting periods'],
        ['WHO 2020', 'The guidelines added advice to limit sedentary time and replace it with activity of any intensity']
      ],
      pitfalls: [
        'Thinking one gym session cancels a whole day of unbroken sitting.',
        'Trying to change sleep, food and exercise all in the same week.',
        'Buying gear (a standing desk, a tracker) and expecting it to change behaviour by itself.'
      ],
      uses: [
        'Set a 30-minute timer or use a watch reminder to stand and walk to the water point.',
        'Take calls standing or walking when you do not need the screen.',
        'Get off one station early, or use the stairs, to add light activity to the commute.'
      ],
      interview: [
        { q: 'Why is “I exercise 3 times a week” not the whole story for a desk worker?', a: 'Exercise and sitting are partly separate. Long unbroken sitting is linked to health risks even in people who meet exercise targets, so breaking up sitting matters too.' },
        { q: 'What is the first change you would suggest to a busy desk worker?', a: 'One small, repeatable change, such as a 2-minute walk every 30 minutes or a fixed bedtime, before any big plan.' }
      ]
    },
    'hf-sleep': {
      facts: [
        ['Sleep cycle', 'One pass through light, deep and REM sleep; about 90 minutes, often 70–120'],
        ['N3 (deep sleep)', 'Slow-wave sleep, most of it early in the night'],
        ['REM sleep', 'Rapid eye movement sleep with vivid dreams; longest periods late in the night'],
        ['Half-life', 'Time for the body to clear half of a substance; for caffeine about 5 hours on average, with wide differences between people'],
        ['Circadian rhythm', 'The body’s roughly 24-hour clock; morning light is a strong signal that sets it']
      ],
      pitfalls: [
        'Counting time in bed as sleep time.',
        'Sleeping very late on weekends: it shifts the body clock and makes Monday harder.',
        'Drinking coffee or energy drinks late in the afternoon “because it does not affect me”.',
        'Using alcohol to fall asleep: it can make the second half of the night lighter and more broken.'
      ],
      uses: [
        'Fix a wake-up time first, then move bedtime to get 7+ hours.',
        'Get outside within an hour of waking, even for 10 minutes.',
        'Set a personal caffeine cut-off, for example noon, and test it for two weeks.'
      ],
      interview: [
        { q: 'Why can a 6-hour night cost more than 1.5 hours of sleep suggests?', a: 'Sleep runs in cycles and REM is concentrated in the last ones, so cutting the end of the night removes a bigger share of REM than of total time.' },
        { q: 'How long does caffeine stay in the body?', a: 'On average its half-life is about 5 hours, so a quarter of an afternoon dose can still be there 10 hours later; it varies a lot between people.' }
      ]
    },
    'hf-move': {
      facts: [
        ['Moderate activity', 'Raises breathing and heart rate; you can talk but not sing (brisk walking, easy cycling)'],
        ['Vigorous activity', 'Hard breathing; only a few words at a time (running, fast cycling)'],
        ['Equivalent combination', 'Mixing moderate and vigorous, counting 1 vigorous minute as about 2 moderate'],
        ['Muscle-strengthening', 'Exercise against resistance for the major muscle groups, on 2 or more days a week']
      ],
      pitfalls: [
        'Treating 150 minutes as all-or-nothing and giving up when a week falls short.',
        'Counting only gym visits and ignoring active commuting and walks.',
        'Skipping strength work because cardio feels more like “exercise”.',
        'Jumping straight to vigorous training after years of inactivity; build up gradually and ask a doctor if you have health conditions.'
      ],
      uses: [
        'Split 150 minutes into 30 minutes on 5 days, or shorter walks after meals.',
        'Make the commute count: walk or cycle part of the way.',
        'Book two 20-minute strength sessions in the calendar like meetings.'
      ],
      interview: [
        { q: 'Someone runs 25 minutes and walks briskly 100 minutes in a week. Do they meet the WHO target?', a: 'Yes. 25 vigorous minutes count as about 50 moderate, so 50 + 100 = 150 moderate-equivalent minutes: the lower end of the target.' },
        { q: 'What is the simplest way to judge intensity without a device?', a: 'The talk test: moderate if you can talk but not sing, vigorous if you can only say a few words.' }
      ]
    }
  });
})();
