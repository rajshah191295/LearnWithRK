/* Health & Fitness Basics track: Intermediate lessons (level 'mid'): a balanced plate, the desk setup, strength at home.
 * Stage is 800 x 450 px; the right panel is a NOTES panel (step `line` = 0-indexed note lines).
 * Every step paints its full end state (lesson() + go(a, k)); numbers come from fixed data with drift checks.
 * Every class and id starts with hfb- (CSS: intermediate.css, shared pieces in core.css).
 * General education, not medical or nutrition advice. People and food values are fictional or approximate examples. */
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
      level: 'mid', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: o.html,
      steps: o.steps.map(function (s, k) {
        return { line: s[0], say: s[1], wait: s[2] || 3600, run: function (a) { paint(a, k); if (o.go) o.go(a, k); } };
      })
    });
  };
  var G = ' g';

  /* ======================= 4. Building a Balanced Plate ======================= */
  var PL_KG = 70, PL_PER_KG = 0.8;
  var PL_TARGET = Math.round(PL_KG * PL_PER_KG);
  /* approximate protein per serving (grams): example values only */
  var PL_MEALS = [
    ['Breakfast', [['Egg', 6], ['Natto pack', 7]]],
    ['Lunch', [['Salad chicken', 23]]],
    ['Dinner', [['Salmon 80 g', 18], ['Tofu 150 g', 10]]]
  ];
  var plMeal = PL_MEALS.map(function (m) { return sum(m[1].map(function (f) { return f[1]; })); });
  var PL_TOTAL = sum(plMeal), PL_SCALE = 30;
  if (PL_TARGET !== 56 || plMeal.join() !== '13,23,28' || PL_TOTAL !== 64 || PL_TOTAL < PL_TARGET) throw new Error('hf-plate: data drifted');
  var plSvg = '<svg class="hfb-svg" width="250" height="236" viewBox="0 0 250 236" aria-hidden="true">' +
    '<circle class="hfb-pl-rim" cx="112" cy="116" r="108"/><circle class="hfb-pl-in" cx="112" cy="116" r="94"/>' +
    '<path class="hfb-pl-seg hfb-pl-veg" id="hfb-pl-veg" d="M 112 22 A 94 94 0 0 0 112 210 Z"/>' +
    '<path class="hfb-pl-seg hfb-pl-pro" id="hfb-pl-pro" d="M 112 116 L 112 22 A 94 94 0 0 1 206 116 Z"/>' +
    '<path class="hfb-pl-seg hfb-pl-grn" id="hfb-pl-grn" d="M 112 116 L 206 116 A 94 94 0 0 1 112 210 Z"/>' +
    '<text class="hfb-pl-t" id="hfb-pl-tv" x="66" y="120" text-anchor="middle">Vegetables</text>' +
    '<text class="hfb-pl-t" id="hfb-pl-tp" x="150" y="78" text-anchor="middle">Protein</text>' +
    '<text class="hfb-pl-t" id="hfb-pl-tg" x="150" y="162" text-anchor="middle">Grains</text>' +
    '<path class="hfb-pl-glass" id="hfb-pl-gl" d="M 226 150 L 246 150 L 243 196 L 229 196 Z"/></svg>';
  var plRows = PL_MEALS.map(function (m, k) {
    return '<div class="hfb-pl-meal"><span>' + m[0] + '</span><div class="hfb-meter"><i class="hfb-fill red" id="hfb-pl-f' + k + '"></i></div>' +
      '<b id="hfb-pl-v' + k + '"></b><small>' + m[1].map(function (f) { return f[0] + ' ' + f[1] + G; }).join(' · ') + '</small></div>';
  }).join('');
  lesson({
    id: 'hf-plate', title: 'Building a Balanced Plate', pillar: 'Food', file: 'plate.md',
    tag: 'Half vegetables, a quarter protein, a quarter grains: then check <b>protein across the day</b>.',
    notes: [
      '# Building a Balanced Plate',
      'A picture, not a diet: no counting at every meal',
      '',
      '# The plate',
      '- 1/2 vegetables and fruit',
      '- 1/4 protein: fish, eggs, tofu, beans, meat',
      '- 1/4 grains, ideally whole grains',
      '- Water or tea to drink',
      '',
      '# The Japanese version',
      '- Ichiju-sansai: rice, soup, a main and two sides',
      '',
      '# Protein through the day',
      '- Baseline for adults: about 0.8 g per kg body weight',
      '- 70 kg × 0.8 = 56 g a day',
      '- Spread it over meals, not all at dinner',
      '',
      '# Busy days',
      '- Convenience-store picks can still fit the plate',
      '',
      '# Takeaway',
      '- Build the plate first; numbers only to check'
    ],
    html:
      I('hfb-pl-plate', 20, 16, '<div class="hd">One plate</div>' + plSvg, { w: 280, cls: 'card gray hidden' }) +
      I('hfb-pl-jp', 320, 16, '<div class="hd">Ichiju-sansai · one soup, three dishes</div><div class="hfb-pl-jp">' +
        '<div class="amber"><b>Rice</b><small>staple</small></div><div class="blue"><b>Miso soup</b><small>soup</small></div>' +
        '<div class="red"><b>Main</b><small>fish, tofu, meat</small></div><div class="green"><b>Two sides</b><small>vegetables</small></div></div>' +
        '<div class="hfb-cap">Watch the salt: soups and pickles add up</div>', { w: 460, cls: 'card purple hidden' }) +
      I('hfb-pl-pr', 320, 152, '<div class="hd" id="hfb-pl-ph"></div>' + plRows +
        '<div class="hfb-pl-meal"><span>Total</span><div class="hfb-meter"><i class="hfb-fill" id="hfb-pl-ft"></i>' +
        '<span class="hfb-mark" style="left:' + (PL_TARGET / 80 * 100) + '%"><em>' + PL_TARGET + G + '</em></span></div><b id="hfb-pl-vt"></b></div>',
        { w: 460, cls: 'card red hidden' }) +
      I('hfb-pl-kb', 20, 316, '<div class="hd">Busy-day picks</div><div class="hfb-chips">' +
        '<span class="chip red">Boiled egg</span><span class="chip red">Salad chicken</span><span class="chip red">Yogurt</span>' +
        '<span class="chip green">Bagged salad</span><span class="chip amber">Onigiri</span></div>', { w: 280, cls: 'card gray hidden' }) +
      moral('hfb-pl-moral', 'Build the plate first; use numbers only to check'),
    vis: { 'hfb-pl-plate': [0], 'hfb-pl-jp': [4], 'hfb-pl-pr': [5], 'hfb-pl-kb': [7, 7], 'hfb-pl-moral': [8] },
    go: function (a, k) {
      a.rm('hfb-pl-veg hfb-pl-tv hfb-pl-pro hfb-pl-tp hfb-pl-grn hfb-pl-tg hfb-pl-gl', 'hfb-off');
      if (k < 1) a.add('hfb-pl-veg hfb-pl-tv', 'hfb-off');
      if (k < 2) a.add('hfb-pl-pro hfb-pl-tp', 'hfb-off');
      if (k < 3) a.add('hfb-pl-grn hfb-pl-tg hfb-pl-gl', 'hfb-off');
      a.text('hfb-pl-ph', 'Protein today · target ' + PL_KG + ' kg × ' + PL_PER_KG + ' = ' + PL_TARGET + G);
      var run = 0;
      PL_MEALS.forEach(function (m, i) {
        var v = k >= 6 ? plMeal[i] : 0;
        run += v;
        a.css('hfb-pl-f' + i, 'width', (v / PL_SCALE * 100) + '%');
        a.text('hfb-pl-v' + i, v ? v + G : '–');
      });
      a.css('hfb-pl-ft', 'width', (run / 80 * 100) + '%');
      tone(a, 'hfb-pl-ft', run >= PL_TARGET ? 'green' : 'amber');
      a.text('hfb-pl-vt', run + G);
      tone(a, 'hfb-pl-pr', run >= PL_TARGET ? 'green' : 'red');
    },
    steps: [
      [[0, 1], 'Healthy eating does not need an app. Start with <b>one plate</b> and a simple picture of what goes on it.'],
      [[3, 4], 'Fill <b>half the plate with vegetables</b> (and some fruit). They bring fibre, vitamins and volume for few calories.'],
      [[5], 'A <b>quarter for protein</b>: fish, eggs, tofu, beans or meat. It keeps you full and supports your muscles.'],
      [[6, 7], 'The last <b>quarter for grains</b>, ideally whole grains such as brown rice or whole-wheat bread. Drink water or tea.'],
      [[9, 10], 'The traditional Japanese meal already fits: <b>ichiju-sansai</b>, rice with soup, one main dish and two sides. Keep an eye on the salt.', 4000],
      [[12, 13, 14], 'Now check protein. A common baseline for adults is about <b>0.8 g per kg</b>: Yui weighs 70 kg, so about 56 g a day.', 4000],
      [[15], 'Her day: egg and natto at breakfast, salad chicken at lunch, salmon and tofu at dinner. <b>64 g</b>, spread over three meals.', 4200],
      [[17, 18], 'On busy days a <b>convenience store</b> still works: pick a protein, add a bagged salad, then the onigiri.'],
      [[20, 21], 'Use the plate every day; use the numbers <b>only now and then</b>, to check you are not far off.']
    ]
  });

  /* ======================= 5. Desk Setup and Screen Breaks ======================= */
  var EYE_MIN = 20, EYE_M = 6, EYE_S = 20, DS_BLOCK = 30, DS_HOURS = 4;
  var DS_N = DS_HOURS * 60 / DS_BLOCK, EYE_N = DS_HOURS * 60 / EYE_MIN;
  if (DS_N !== 8 || EYE_N !== 12) throw new Error('hf-desk-setup: data drifted');
  var dsSvg = '<svg class="hfb-svg hfb-ds-svg" width="350" height="290" viewBox="0 0 350 290" aria-hidden="true">' +
    '<path class="hfb-ds-furn" d="M 10 272 H 345"/>' +
    '<path class="hfb-ds-furn" id="hfb-ds-chair" d="M 38 208 H 118 M 40 208 L 34 128 M 78 208 V 262 M 52 266 H 104"/>' +
    '<rect class="hfb-ds-desk" x="136" y="168" width="208" height="7" rx="2"/><path class="hfb-ds-furn" d="M 332 175 V 270"/>' +
    /* bad posture + laptop */
    '<g id="hfb-ds-bad" class="red"><path class="hfb-ds-body" d="M 74 200 L 104 132 M 104 132 L 134 160 L 178 163 M 74 200 L 140 202 L 140 262 L 162 264"/>' +
    '<circle class="hfb-ds-head" cx="124" cy="118" r="15"/></g>' +
    '<g id="hfb-ds-lap"><path class="hfb-ds-dev" d="M 182 165 H 232 L 248 128"/></g>' +
    /* good posture + raised monitor */
    '<g id="hfb-ds-good" class="blue"><path class="hfb-ds-body" d="M 74 200 L 82 124 M 82 124 L 92 166 L 150 166 M 74 200 L 140 202 L 140 262 L 162 264"/>' +
    '<circle class="hfb-ds-head" cx="88" cy="100" r="15"/></g>' +
    '<g id="hfb-ds-mon"><rect class="hfb-ds-scr" x="282" y="94" width="7" height="56" rx="2"/><path class="hfb-ds-dev" d="M 285 150 V 166 M 270 166 H 300"/>' +
    '<rect class="hfb-ds-scr" x="148" y="161" width="36" height="5" rx="1"/></g>' +
    '<g id="hfb-ds-eye"><path class="hfb-ds-sight" d="M 100 98 L 280 100"/><text class="hfb-ds-t" x="190" y="90" text-anchor="middle">arm’s length</text></g>' +
    '<g id="hfb-ds-elb"><path class="hfb-ds-mk" d="M 92 150 Q 104 152 106 166"/><text class="hfb-ds-t" x="112" y="150">≈ 90°</text></g>' +
    '<g id="hfb-ds-ft"><ellipse class="hfb-ds-ring" cx="150" cy="264" rx="24" ry="10"/><path class="hfb-ds-mk" d="M 30 200 L 36 136"/></g>' +
    '<g id="hfb-ds-warn"><circle class="hfb-ds-warn" cx="116" cy="126" r="24"/></g></svg>';
  var DS_CHK = ['Top of the screen at or a little below eye level', 'Screen about an arm’s length away', 'Elbows near 90°, shoulders relaxed', 'Feet flat, lower back supported'];
  var dsTicks = '';
  for (var t = 0; t < DS_N; t++) dsTicks += (t ? '<i class="hfb-go"></i>' : '') + '<i></i>';
  lesson({
    id: 'hf-desk-setup', title: 'Desk Setup and Screen Breaks', pillar: 'Movement', file: 'desk-setup.md',
    tag: 'Set the <b>screen, chair and keyboard</b> to fit you, then keep changing position.',
    notes: [
      '# Desk Setup and Screen Breaks',
      'A laptop on a desk pulls the head forward and down',
      '',
      '# Set it up',
      '- Screen top at or a little below eye level',
      '- Screen about an arm’s length away',
      '- Separate keyboard and mouse for a laptop',
      '- Elbows near 90°, shoulders relaxed',
      '- Feet flat (or on a footrest), back supported',
      '',
      '# Eyes: the 20-20-20 rule',
      '- Every 20 min, look 6 m (20 ft) away for 20 s',
      '',
      '# Keep moving',
      '- Change position at least every 30 min',
      '- The best posture is the next one',
      '',
      '# When it hurts',
      '- Pain or numbness that lasts: see a doctor'
    ],
    html:
      I('hfb-ds-scene', 20, 16, '<div class="hd" id="hfb-ds-h"></div>' + dsSvg, { w: 380, cls: 'card gray hidden' }) +
      I('hfb-ds-chk', 420, 16, '<div class="hd">Desk check</div>' + DS_CHK.map(function (c, k) {
        return '<div class="hfb-chk" id="hfb-ds-c' + k + '"><i>✓</i><span>' + c + '</span></div>';
      }).join(''), { w: 360, cls: 'card gray hidden' }) +
      I('hfb-ds-eyes', 420, 200, '<div class="hd">20-20-20 for the eyes</div><div class="hfb-txt">Every <b>' + EYE_MIN + ' min</b>, look <b>' + EYE_M +
        ' m</b> away for <b>' + EYE_S + ' s</b></div><div class="hfb-cap">' + EYE_N + ' short looks in a 4-hour morning</div>', { w: 360, cls: 'card blue hidden' }) +
      I('hfb-ds-move', 420, 298, '<div class="hd">A 4-hour morning</div><div class="hfb-ds-ticks">' + dsTicks + '</div>' +
        '<div class="hfb-cap">' + DS_N + ' blocks of ' + DS_BLOCK + ' min, a stand-up between each</div>', { w: 360, cls: 'card green hidden' }) +
      I('hfb-ds-pain', 420, 200, '<div class="hd">When it hurts</div><div class="hfb-txt">Pain, tingling or numbness that <b>lasts or returns</b>: see a doctor or physiotherapist. A new chair is not a treatment.</div>',
        { w: 360, cls: 'card red hidden' }) +
      moral('hfb-ds-moral', 'Fit the desk to you, then keep moving'),
    vis: { 'hfb-ds-scene': [0], 'hfb-ds-chk': [0], 'hfb-ds-eyes': [5, 6], 'hfb-ds-move': [6, 6], 'hfb-ds-pain': [7], 'hfb-ds-moral': [7] },
    go: function (a, k) {
      a.rm('hfb-ds-bad hfb-ds-lap hfb-ds-good hfb-ds-mon hfb-ds-eye hfb-ds-elb hfb-ds-ft hfb-ds-warn', 'hfb-off');
      if (k >= 1) a.add('hfb-ds-bad hfb-ds-lap hfb-ds-warn', 'hfb-off'); else a.add('hfb-ds-good hfb-ds-mon', 'hfb-off');
      if (k !== 2) a.add('hfb-ds-eye', 'hfb-off');
      if (k !== 3) a.add('hfb-ds-elb', 'hfb-off');
      if (k !== 4) a.add('hfb-ds-ft', 'hfb-off');
      a.text('hfb-ds-h', k >= 1 ? 'Fitted to Daichi' : 'Laptop on the desk');
      tone(a, 'hfb-ds-scene', k >= 1 ? 'green' : 'red');
      DS_CHK.forEach(function (c, i) {
        a.rm('hfb-ds-c' + i, 'hfb-done hfb-bad');
        if (k === 0) a.add('hfb-ds-c' + i, 'hfb-bad');
        else if (k >= i + 1) a.add('hfb-ds-c' + i, 'hfb-done');
      });
      tone(a, 'hfb-ds-chk', k >= 4 ? 'green' : 'gray');
    },
    steps: [
      [[0, 1], 'Daichi works on a laptop flat on the desk. To see the screen his <b>head tips forward and down</b>, for hours.'],
      [[3, 4, 6], 'Raise the screen with a stand or a monitor so its <b>top is at or a little below eye level</b>. A laptop then needs its own keyboard.', 4000],
      [[5], 'Put the screen about an <b>arm’s length</b> away, close enough to read without leaning in.'],
      [[7], 'Keyboard and mouse close to the body: <b>elbows near 90°</b> and shoulders relaxed, not reaching forward.'],
      [[8], 'Adjust the chair so the <b>feet rest flat</b> on the floor or a footrest, and the backrest supports the lower back.'],
      [[10, 11], 'Eyes need breaks too. The <b>20-20-20 rule</b>: every 20 minutes, look about 6 m away for 20 seconds.'],
      [[13, 14, 15], 'No position is good for hours. Stand up and move <b>every 30 minutes</b>: the best posture is the next one.'],
      [[17, 18], 'Setup reduces strain; it does not treat it. Pain that <b>lasts or comes back</b> is a reason to see a professional.']
    ]
  });

  /* ======================= 6. Strength Training at Home ======================= */
  var ST_PAT = [['⤓', 'Squat', 'thighs, glutes', 'blue'], ['⤢', 'Hinge', 'back of legs, back', 'purple'], ['⇥', 'Push', 'chest, shoulders, arms', 'red'],
    ['⇤', 'Pull', 'upper back, arms', 'green'], ['▬', 'Core', 'trunk, posture', 'amber']];
  var ST_WK = [[3, 6, 0], [3, 8, 0], [3, 10, 0], [3, 12, 0], [3, 6, 1]];   /* sets, reps, harder variant */
  var ST_PX = 3.4;
  var stVol = ST_WK.map(function (w) { return w[0] * w[1]; });
  var ST_UP = Math.round((stVol[3] - stVol[0]) / stVol[0] * 100);
  var ST_REPS = 10, ST_RIR = 2;
  if (stVol.join() !== '18,24,30,36,18' || ST_UP !== 100 || ST_REPS - ST_RIR !== 8) throw new Error('hf-strength: data drifted');
  var stBars = ST_WK.map(function (w, k) {
    return '<div class="hfb-st-col"><div class="hfb-st-bar ' + (w[2] ? 'amber' : 'blue') + '" id="hfb-st-b' + k + '"><span id="hfb-st-v' + k + '"></span></div></div>';
  }).join('');
  var stLbls = ST_WK.map(function (w, k) { return '<em>Week ' + (k + 1) + '<br>' + w[0] + '×' + w[1] + '</em>'; }).join('');
  var stReps = '';
  for (var r = 0; r < ST_REPS; r++) stReps += '<i class="' + (r >= ST_REPS - ST_RIR ? 'hfb-res' : '') + '">' + (r + 1) + '</i>';
  var ST_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ST_ON = [0, 3];
  lesson({
    id: 'hf-strength', title: 'Strength Training at Home', pillar: 'Movement', file: 'strength.md',
    tag: 'Five movement patterns, two days a week, and <b>a little more</b> than last time.',
    notes: [
      '# Strength Training at Home',
      'WHO: muscle-strengthening on 2+ days a week',
      'Work all the major muscle groups',
      '',
      '# Five patterns',
      '- Squat · Hinge · Push · Pull · Core',
      '',
      '# Progressive overload',
      '- Do a little more over time',
      '- First more reps, then a harder variant',
      '- Desk push-ups → floor push-ups',
      '',
      '# How hard',
      '- End sets with 1–3 reps left in reserve',
      '- Good form first; stop if it hurts',
      '',
      '# The week',
      '- 2 short sessions, a rest day between',
      '',
      '# Takeaway',
      '- Consistency beats intensity'
    ],
    html:
      ST_PAT.map(function (p, k) {
        return I('hfb-st-p' + k, 20 + k * 154, 16, '<div class="hfb-ico">' + p[0] + '</div><b>' + p[1] + '</b><small>' + p[2] + '</small>',
          { w: 142, cls: 'card ' + p[3] + ' hfb-st-pat hidden' });
      }).join('') +
      I('hfb-st-who', 20, 130, '<div class="hfb-txt"><b>2+ days a week</b> · all major muscle groups (WHO 2020)</div>', { w: 760, cls: 'card blue hidden' }) +
      I('hfb-st-ch', 20, 130, '<div class="hd">Push-ups per session · total reps</div><div class="hfb-st-bars">' + stBars + '</div>' +
        '<div class="hfb-st-lbls">' + stLbls + '</div>', { w: 440, cls: 'card blue hidden' }) +
      I('hfb-st-note', 480, 130, '<div class="hd" id="hfb-st-nh"></div><div class="hfb-txt" id="hfb-st-nt"></div>', { w: 300, cls: 'card gray hidden' }) +
      I('hfb-st-rir', 480, 236, '<div class="hd">One set · reps in reserve</div><div class="hfb-st-reps">' + stReps + '</div>' +
        '<div class="hfb-cap">' + (ST_REPS - ST_RIR) + ' done, about ' + ST_RIR + ' more possible</div>', { w: 300, cls: 'card green hidden' }) +
      I('hfb-st-wkc', 480, 236, '<div class="hd">Mia’s week</div><div class="hfb-st-wk">' + ST_DAYS.map(function (d, k) {
        return '<span class="' + (ST_ON.indexOf(k) >= 0 ? 'hfb-on' : '') + '">' + d + '</span>';
      }).join('') + '</div><div class="hfb-cap">20–30 min, full body, 2 days apart</div>', { w: 300, cls: 'card purple hidden' }) +
      moral('hfb-st-moral', 'A little more than last time, done every week'),
    vis: {
      'hfb-st-p0': [0], 'hfb-st-p1': [0], 'hfb-st-p2': [0], 'hfb-st-p3': [0], 'hfb-st-p4': [0],
      'hfb-st-who': [1, 1], 'hfb-st-ch': [2], 'hfb-st-note': [2], 'hfb-st-rir': [5, 5], 'hfb-st-wkc': [6], 'hfb-st-moral': [7]
    },
    go: function (a, k) {
      var upto = k >= 4 ? 4 : k === 3 ? 3 : k === 2 ? 0 : -1;
      ST_WK.forEach(function (w, i) {
        var v = i <= upto ? stVol[i] : 0;
        a.css('hfb-st-b' + i, 'height', (v * ST_PX) + 'px');
        a.text('hfb-st-v' + i, v ? String(v) : '');
      });
      ST_PAT.forEach(function (p, i) { a.rm('hfb-st-p' + i, 'glow'); if (k === 0 && i === 2) a.add('hfb-st-p' + i, 'glow'); });
      var notes = {
        2: ['Week 1', 'Push-ups with hands on the desk edge: <b>3 sets of 6</b>. Easy enough to do well.'],
        3: ['Weeks 2–4', 'Add 2 reps a week: from 18 to 36 reps per session, <b>+' + ST_UP + '%</b> in a month.'],
        4: ['Week 5', 'Too easy now, so switch to a <b>harder variant</b>: floor push-ups, back to 3 × 6.']
      };
      var n = notes[Math.min(Math.max(k, 2), 4)];
      a.text('hfb-st-nh', n[0]); a.text('hfb-st-nt', n[1]);
      tone(a, 'hfb-st-note', k >= 4 ? 'amber' : 'blue');
    },
    steps: [
      [[4, 5], 'A home routine can cover the whole body with <b>five movement patterns</b>: squat, hinge, push, pull and core.'],
      [[1, 2], 'WHO advises muscle-strengthening on <b>2 or more days a week</b>, working all the major muscle groups.'],
      [[7, 8, 10], 'Start where you are. Week 1: <b>push-ups against a desk</b>, 3 sets of 6 with good form.'],
      [[8, 9], 'Then do <b>a little more</b> each week: 2 extra reps per set. That is progressive overload.'],
      [[9, 10], 'When the reps get easy, make the movement <b>harder</b> instead: floor push-ups. Fewer reps, more load each.', 4000],
      [[12, 13, 14], 'How hard? End most sets with about <b>1–3 reps in reserve</b>, still in good form. Pain is a stop signal.', 4000],
      [[16, 17], 'Book <b>two short sessions</b> a week, with a rest day between them for the same muscles.'],
      [[19, 20], 'Progress comes from <b>showing up every week</b>, not from one exhausting session.']
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hf-plate': {
      facts: [
        ['Plate model', 'A visual guide: half vegetables and fruit, a quarter protein, a quarter (whole) grains'],
        ['Ichiju-sansai', 'Japanese meal pattern: rice, a soup, one main dish and two side dishes'],
        ['Protein baseline', 'About 0.8 g per kg of body weight a day for healthy adults; needs differ with age, activity and health'],
        ['Fibre', 'Found in vegetables, fruit, beans and whole grains; most people eat less than advised'],
        ['Salt', 'Japanese meals can be high in salt (soy sauce, miso, pickles); WHO advises under 5 g a day']
      ],
      pitfalls: [
        'Eating almost all the day’s protein at dinner.',
        'Calling a meal healthy because one ingredient is, while the plate is mostly fried food or sweets.',
        'Cutting out whole food groups after one article, without advice.',
        'Drinking many calories in sweet coffees, juices or energy drinks.'
      ],
      uses: [
        'Look at your lunch photo: is half of it vegetables?',
        'Add one protein food to breakfast (egg, natto, yogurt, tofu).',
        'At a convenience store: protein + salad first, then the rice or bread.'
      ],
      interview: [
        { q: 'How much protein does a 60 kg adult need at the common baseline?', a: 'About 0.8 × 60 = 48 g a day; more may help active or older people, and health conditions change it, so check with a professional.' },
        { q: 'Why use a plate model instead of counting calories?', a: 'It is quick, works for every meal and steers balance without numbers; counting can come later to check.' }
      ]
    },
    'hf-desk-setup': {
      facts: [
        ['Neutral posture', 'Head balanced over the shoulders, shoulders relaxed, wrists straight'],
        ['Screen height', 'Top of the screen at or a little below eye level for most people'],
        ['20-20-20 rule', 'Every 20 minutes, look at something about 20 feet (6 m) away for 20 seconds'],
        ['Laptop setup', 'Raise the screen and use a separate keyboard and mouse'],
        ['Micro-break', 'A short pause (30 s–2 min) to stand, stretch or walk']
      ],
      pitfalls: [
        'Sitting “perfectly” still for hours: movement matters more than one ideal position.',
        'Working all day from a sofa or a bed with the laptop on the lap.',
        'Buying expensive equipment without adjusting it to your body.',
        'Ignoring pain that keeps coming back.'
      ],
      uses: [
        'Use a laptop stand or books plus an external keyboard at home.',
        'Set the 20-20-20 reminder together with the 30-minute stand-up.',
        'Ask about the workplace ergonomics check or occupational health service if your company has one.'
      ],
      interview: [
        { q: 'A colleague works on a laptop at a café table every day. What two changes help most?', a: 'Raise the screen (stand) and add a separate keyboard and mouse, then take regular movement breaks.' },
        { q: 'What does “the best posture is the next one” mean?', a: 'No single position is good for hours; changing position often spreads the load.' }
      ]
    },
    'hf-strength': {
      facts: [
        ['Progressive overload', 'Gradually increasing the challenge: more reps, more sets, more load or a harder variant'],
        ['Reps in reserve (RIR)', 'How many more reps you could do at the end of a set'],
        ['Movement patterns', 'Squat, hinge, push, pull and core cover the major muscle groups'],
        ['Bodyweight training', 'Using your own body as resistance; it can be made harder by changing angles or tempo'],
        ['Recovery', 'Muscles adapt between sessions; a rest day for the same muscles is common']
      ],
      pitfalls: [
        'Going to failure on every set from day one and being too sore to come back.',
        'Training only the “mirror” muscles (chest, arms) and skipping legs and back.',
        'Adding reps with bad form.',
        'Pushing through sharp pain; stop and get advice.'
      ],
      uses: [
        'Two 20-minute full-body sessions at home, no equipment.',
        'A notebook or app log of sets and reps, so you know what “a little more” is.',
        'Squats while the kettle boils, as a tiny extra.'
      ],
      interview: [
        { q: 'Your push-ups went from 3×6 to 3×12 in four weeks. What next?', a: 'Make the variant harder (for example from desk to floor push-ups) and build the reps up again.' },
        { q: 'Why stop a set with 1–3 reps in reserve?', a: 'It is hard enough to drive progress while keeping good form, less soreness and better consistency.' }
      ]
    }
  });
})();
