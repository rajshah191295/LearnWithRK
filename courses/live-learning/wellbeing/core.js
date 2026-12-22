/* Mindfulness & Wellbeing track — Foundations lessons (level 'core'): the stress response,
 * breathing & attention, sleep basics. General education, not medical advice.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights
 * the note line(s) it illustrates, looked up by text with `at` (throws if a line is missing).
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. Charts are drawn from fixed data
 * with checks that throw if the numbers drift. CSS: core.css (wb1-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };

  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="wb1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="wb1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="wb1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="wb1-eye" cx="27" cy="18.5" r="1.8"/><circle class="wb1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="wb1-mo wb1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="wb1-mo wb1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="wb1-mo wb1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'wb1-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'wb1-hap wb1-sad'); if (m) a.add(id, 'wb1-' + m); };
  var bub = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'wb1-bub ' + (cls || 'gray') + ' hidden' }); };
  /* a chart box whose inner SVG is drawn 1:1 in px (item is w x h incl. a 2px border) */
  var chart = function (id, x, y, w, h, inner, cls) {
    return I(id, x, y, '<svg class="wb1-csvg" width="' + (w - 4) + '" height="' + (h - 4) + '" viewBox="0 0 ' + (w - 4) + ' ' + (h - 4) + '" aria-hidden="true">' + inner + '</svg>',
      { w: w, h: h, cls: 'wb1-chart ' + (cls || 'gray') + ' hidden' });
  };
  var pts = function (arr) { return arr.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); };
  var txt = function (x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || 'wb1-ax') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; };

  var S = [];

  /* ======================= 1. The Stress Response ======================= */
  var srCode = [
    '# The Stress Response',
    'Stress = body + mind getting ready for a demand',
    'Built for short, physical threats',
    '(a deadline can trigger the same system)',
    '',
    '# Fight-or-flight (acute stress)',
    '- Brain spots a threat (amygdala)',
    '- Adrenaline: heart and breathing speed up',
    '- Cortisol: extra fuel for a longer demand',
    '- Focus narrows; digestion and calm thinking wait',
    '',
    '# Rest-and-digest',
    '- When the demand ends, the body recovers',
    '- Heart rate settles, thinking widens again',
    '',
    '# Some stress helps',
    '- Short, manageable stress can sharpen focus',
    '- Too little = bored; too much = overwhelmed',
    '(the Yerkes–Dodson curve: a rough guide)',
    '',
    '# When it doesn’t switch off',
    '- Chronic stress: no recovery between demands',
    '- Often: poor sleep, tension, irritability, low mood',
    '- Recovery gaps matter: breaks, sleep, movement',
    '',
    '# Get help when',
    '- It lasts for weeks or stops you coping',
    '- Talk to a doctor or mental-health professional',
    '- Education only, not medical advice'
  ];
  var srAt = finder(srCode, 'stress-response');

  /* body signals: [value, tone] per row (heart rate, breathing, focus, digestion) */
  var BODY = {
    calm: [['68 bpm', 'green'], ['12 / min', 'green'], ['wide', 'green'], ['on', 'green']],
    alarm: [['112 bpm', 'red'], ['22 / min', 'red'], ['wide', 'amber'], ['on', 'amber']],
    fuel: [['112 bpm', 'red'], ['22 / min', 'red'], ['narrow', 'red'], ['paused', 'red']],
    rest: [['74 bpm', 'green'], ['13 / min', 'green'], ['wide', 'green'], ['on', 'green']],
    chronic: [['82 bpm', 'amber'], ['shallow', 'amber'], ['scattered', 'red'], ['upset', 'amber']]
  };
  var HR = { calm: 68, alarm: 112, rest: 74, chronic: 82 };
  if (!(HR.alarm > HR.chronic && HR.chronic > HR.rest && HR.rest > HR.calm) ||
      BODY.calm[0][0] !== HR.calm + ' bpm' || BODY.alarm[0][0] !== HR.alarm + ' bpm' ||
      BODY.rest[0][0] !== HR.rest + ' bpm' || BODY.chronic[0][0] !== HR.chronic + ' bpm') throw new Error('stress-response: body data');
  var body = function (a, k) {
    BODY[k].forEach(function (v, i) { a.text('wb1-sr-v' + i, v[0]); tone(a, 'wb1-sr-r' + i, v[1]); });
    if (GAUGE[k]) gauge(a, k);
  };
  /* gauges: [heart rate bpm, breaths per minute, what it feels like]; max 140 bpm / 30 breaths */
  var GAUGE = {
    calm: [68, 12, 'calm, thinking clearly', 'green'],
    alarm: [112, 22, 'a jolt: heart pounding', 'red'],
    fuel: [112, 22, 'wired, tunnel vision, no appetite', 'red'],
    rest: [74, 13, 'relief: settling down', 'green']
  };
  Object.keys(GAUGE).forEach(function (k) {
    if (BODY[k][0][0] !== GAUGE[k][0] + ' bpm' || BODY[k][1][0] !== GAUGE[k][1] + ' / min') throw new Error('stress-response: gauge data');
  });
  var gauge = function (a, k) {
    var g = GAUGE[k];
    a.css('wb1-sr-gf0', 'width', (100 * g[0] / 140).toFixed(1) + '%'); a.css('wb1-sr-gf1', 'width', (100 * g[1] / 30).toFixed(1) + '%');
    a.text('wb1-sr-gv0', g[0] + ' bpm'); a.text('wb1-sr-gv1', g[1] + ' / min'); a.text('wb1-sr-gfeel', g[2]);
    tone(a, 'wb1-sr-gauge', g[3]);
  };
  var ROWS = ['heart rate', 'breathing', 'focus', 'digestion'];

  /* phases */
  var PH = [['1 · Threat', 'amygdala alarm', 'red'], ['2 · Adrenaline', 'in seconds', 'amber'],
    ['3 · Cortisol', 'minutes to hours', 'purple'], ['4 · Recovery', 'rest-and-digest', 'green']];
  var phase = function (a, n) {
    for (var i = 0; i < PH.length; i++) {
      var id = 'wb1-sr-p' + i;
      a.rm(id, 'glow wb1-dim');
      tone(a, id, i <= n ? PH[i][2] : 'gray');
      if (i > n) a.add(id, 'wb1-dim');
      if (i === n) a.add(id, 'glow');
    }
  };

  /* Yerkes–Dodson inverted U (svg 466 x 231): arousal 0..100 -> x, performance 0..100 -> y */
  var perf = function (x) { return 10 + 85 * (1 - Math.pow((x - 50) / 50, 2)); };
  var cX = function (x) { return 40 + 4 * x; }, cY = function (p) { return 196 - 1.6 * p; };
  var curve = [];
  for (var cx = 0; cx <= 100; cx += 5) curve.push([cX(cx), cY(perf(cx))]);
  var ZONE = [12, 50, 90];  /* bored, sweet spot, overwhelmed */
  if (!(perf(50) > perf(ZONE[0]) && perf(50) > perf(ZONE[2]) && perf(50) === 95)) throw new Error('stress-response: curve data');
  var dotAt = function (a, z) {
    var x = ZONE[z];
    a.css('wb1-sr-dot', 'transform', 'translate(' + cX(x).toFixed(1) + 'px,' + cY(perf(x)).toFixed(1) + 'px)');
    for (var i = 0; i < 3; i++) a.rm('wb1-sr-z' + i, 'wb1-on');
    a.add('wb1-sr-z' + z, 'wb1-on');
  };
  var cvInner =
    '<line class="wb1-axis" x1="40" y1="196" x2="446" y2="196"/><line class="wb1-axis" x1="40" y1="196" x2="40" y2="30"/>' +
    txt(46, 24, 'performance', 'wb1-ax', 'start') + txt(446, 229, 'pressure →', 'wb1-ax', 'end') +
    '<polyline class="wb1-line purple" points="' + pts(curve) + '"/>' +
    txt(cX(ZONE[0]), 211, 'bored', 'wb1-zn', 'middle').replace('<text', '<text id="wb1-sr-z0"') +
    txt(cX(ZONE[1]), 211, 'focused', 'wb1-zn', 'middle').replace('<text', '<text id="wb1-sr-z1"') +
    txt(cX(ZONE[2]), 211, 'overwhelmed', 'wb1-zn', 'middle').replace('<text', '<text id="wb1-sr-z2"') +
    '<circle id="wb1-sr-dot" class="wb1-dot" cx="0" cy="0" r="9"/>';

  /* a week of stress: 14 points per week (start-of-day level, daytime peak) per day; weekday start levels must recover (healthy) or creep up (chronic) */
  var WEEK = {
    healthy: [30, 75, 30, 80, 32, 70, 30, 78, 30, 72, 28, 40, 25, 35],
    chronic: [30, 75, 50, 82, 62, 85, 70, 88, 75, 90, 78, 80, 76, 78]
  };
  (function () {
    if (WEEK.healthy.length !== 14 || WEEK.chronic.length !== 14) throw new Error('stress-response: week data');
    for (var i = 2; i < 12; i += 2) {
      if (WEEK.healthy[i] > 35) throw new Error('stress-response: healthy week should recover');
      if (WEEK.chronic[i] < WEEK.chronic[i - 2]) throw new Error('stress-response: chronic baseline should rise');
    }
    if (WEEK.chronic[12] <= 70) throw new Error('stress-response: chronic end level');
  })();
  var wX = function (i) { return 40 + i * (400 / 13); }, wY = function (v) { return 166 - 1.36 * v; };
  var wkLine = function (k) { return pts(WEEK[k].map(function (v, i) { return [wX(i), wY(v)]; })); };
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var wkInner =
    '<rect class="wb1-band" x="40" y="' + wY(35).toFixed(1) + '" width="400" height="' + (wY(0) - wY(35)).toFixed(1) + '"/>' +
    txt(436, wY(0) - 6, 'recovery zone', 'wb1-ax wb1-gtx', 'end') +
    '<line class="wb1-axis" x1="40" y1="' + wY(0) + '" x2="446" y2="' + wY(0) + '"/>' +
    DAYS.map(function (d, i) { return txt(((wX(2 * i) + wX(2 * i + 1)) / 2).toFixed(1), 184, d); }).join('') +
    '<polyline id="wb1-sr-lc" class="wb1-line red" points="' + wkLine('chronic') + '"/>' +
    '<polyline id="wb1-sr-lh" class="wb1-line green hidden" points="' + wkLine('healthy') + '"/>' +
    txt(46, 22, 'stress level, one week', 'wb1-ax', 'start') +
    '<text id="wb1-sr-lgc" x="250" y="22" class="wb1-lg wb1-rtx" text-anchor="start">— no recovery</text>' +
    '<text id="wb1-sr-lgh" x="250" y="40" class="wb1-lg wb1-gtx hidden" text-anchor="start">— with recovery gaps</text>';

  S.push({
    level: 'core', id: 'stress-response', title: 'The Stress Response', pillar: 'Stress', file: 'stress-response.md',
    tag: 'Your body’s alarm is built for <b>short</b> demands; the trouble starts when it never <b>switches off</b>.',
    code: srCode.join('\n'),
    html:
      bub('wb1-sr-mail', 24, 52, 266, 'amber') +
      fig('wb1-sr-asha', 70, 122, 'Asha', 'product designer', 'blue') +
      I('wb1-sr-alarm', 150, 140, 'ALARM', { cls: 'wb1-tag red hidden' }) +
      I('wb1-sr-body', 24, 236, '<div class="hd">body signals</div>' + ROWS.map(function (r, i) {
        return '<div class="wb1-row green" id="wb1-sr-r' + i + '"><i>' + r + '</i><b id="wb1-sr-v' + i + '">–</b></div>';
      }).join(''), { w: 266, cls: 'card blue' }) +
      PH.map(function (p, i) {
        return I('wb1-sr-p' + i, 310 + i * 118, 64, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 108, cls: 'wb1-ph gray wb1-dim hidden' });
      }).join('') +
      I('wb1-sr-gauge', 310, 146, '<div class="hd">inside Asha’s body</div>' +
        '<div class="wb1-gl">heart rate<b id="wb1-sr-gv0">–</b></div><div class="wb1-gt"><i id="wb1-sr-gf0"></i></div>' +
        '<div class="wb1-gl">breathing<b id="wb1-sr-gv1">–</b></div><div class="wb1-gt"><i id="wb1-sr-gf1"></i></div>' +
        '<div class="wb1-gl">feels like<b id="wb1-sr-gfeel">–</b></div>', { w: 470, h: 236, cls: 'card green' }) +
      chart('wb1-sr-cv', 310, 146, 470, 236, cvInner, 'purple') +
      chart('wb1-sr-wk', 310, 146, 470, 236, wkInner, 'gray') +
      I('wb1-sr-signs', 322, 340, '<span class="chip red">poor sleep</span><span class="chip red">tension</span><span class="chip red">irritability</span><span class="chip red">low mood</span>',
        { w: 450, cls: 'wb1-chips hidden' }) +
      I('wb1-sr-fix', 322, 340, '<span class="chip green">breaks</span><span class="chip green">sleep</span><span class="chip green">movement</span><span class="chip green">time off</span>',
        { w: 450, cls: 'wb1-chips hidden' }) +
      I('wb1-sr-help', 310, 146, '<div class="hd">get help when</div>' +
        '<div class="wb1-li red">it lasts for <b>weeks</b>, or stops you coping with daily life</div>' +
        '<div class="wb1-li red">sleep, appetite or mood change a lot</div>' +
        '<div class="wb1-li green">talk to a <b>doctor</b> or a <b>mental-health professional</b>; many workplaces also offer a confidential support line</div>' +
        '<div class="wb1-note">This lesson is general education, not medical advice.</div>',
        { w: 470, h: 236, cls: 'card purple hidden' }) +
      moral('wb1-sr-moral', 'Stress is a tool for short demands: build in recovery'),
    steps: [
      { line: srAt('# The Stress Response', 'Stress = body', 'Built for short', '(a deadline'), say: 'Stress is your body and mind <b>getting ready</b> for a demand. The system was built for short, physical threats, but a deadline can switch it on too.', run: function (a) {
        a.hide('wb1-sr-mail wb1-sr-alarm'); a.show('wb1-sr-gauge'); mood(a, 'wb1-sr-asha', null); body(a, 'calm');
        a.show('wb1-sr-p0 wb1-sr-p1 wb1-sr-p2 wb1-sr-p3'); phase(a, -1);
      }, wait: 3400 },
      { line: srAt('# Fight-or-flight', '- Brain spots a threat'), say: 'A message lands: the demo moved to <b>today</b>. The brain’s alarm (the <b>amygdala</b>) flags a threat before Asha has even thought it through.', run: function (a) {
        a.text('wb1-sr-mail', '<small>new message · 09:02</small>Client demo moved to <b>today, 3 pm</b>!');
        a.show('wb1-sr-mail wb1-sr-alarm'); a.flash('wb1-sr-alarm');
        tone(a, 'wb1-sr-mail', 'amber'); mood(a, 'wb1-sr-asha', 'sad'); body(a, 'calm'); phase(a, 0);
      }, wait: 3400 },
      { line: srAt('- Adrenaline'), say: 'Within seconds <b>adrenaline</b> kicks in: heart rate jumps from ' + HR.calm + ' to ' + HR.alarm + ' bpm and breathing speeds up.', run: function (a) {
        a.show('wb1-sr-mail wb1-sr-alarm'); mood(a, 'wb1-sr-asha', 'sad'); tone(a, 'wb1-sr-mail', 'amber'); body(a, 'alarm'); phase(a, 1);
        a.flash('wb1-sr-r0 wb1-sr-r1');
      }, wait: 3400 },
      { line: srAt('- Cortisol', '- Focus narrows'), say: '<b>Cortisol</b> adds fuel for a longer push. Focus narrows to the threat; digestion and calm, wide thinking are put on hold.', run: function (a) {
        a.show('wb1-sr-mail wb1-sr-alarm'); mood(a, 'wb1-sr-asha', 'sad'); tone(a, 'wb1-sr-mail', 'amber'); body(a, 'fuel'); phase(a, 2);
        a.flash('wb1-sr-r2 wb1-sr-r3');
      }, wait: 3600 },
      { line: srAt('# Rest-and-digest', '- When the demand ends', '- Heart rate settles'), say: 'The demo goes well. The demand ends and the body switches to <b>rest-and-digest</b>: heart rate settles and thinking widens again.', run: function (a) {
        a.text('wb1-sr-mail', '<small>message · 15:40</small>Great demo, thank you!');
        a.show('wb1-sr-mail'); a.hide('wb1-sr-alarm'); tone(a, 'wb1-sr-mail', 'green');
        mood(a, 'wb1-sr-asha', 'hap'); body(a, 'rest'); phase(a, 3);
      }, wait: 3600 },
      { line: srAt('# Some stress helps', '- Short, manageable', '- Too little', '(the Yerkes'), say: 'Some stress <b>helps</b>. Too little and we are bored; too much and we are overwhelmed. In between, focus is sharpest. Treat the curve as a rough guide.', run: function (a) {
        a.hide('wb1-sr-gauge wb1-sr-mail wb1-sr-alarm wb1-sr-wk wb1-sr-help wb1-sr-signs wb1-sr-fix'); mood(a, 'wb1-sr-asha', null); body(a, 'calm');
        a.show('wb1-sr-cv'); phase(a, -1); dotAt(a, 0);
        a.later(900, function () { dotAt(a, 2); });
        a.later(1900, function () { dotAt(a, 1); a.flash('wb1-sr-cv'); });
      }, wait: 4200 },
      { line: srAt('# When it doesn', '- Chronic stress', '- Often: poor sleep'), say: 'Trouble starts when the alarm <b>never switches off</b>. With no recovery between demands, the evening level creeps up all week. That is <b>chronic</b> stress.', run: function (a) {
        a.hide('wb1-sr-cv wb1-sr-help wb1-sr-fix wb1-sr-lh wb1-sr-lgh'); a.show('wb1-sr-wk wb1-sr-lc wb1-sr-lgc wb1-sr-signs');
        a.rm('wb1-sr-lc', 'wb1-faint'); phase(a, -1); mood(a, 'wb1-sr-asha', 'sad'); body(a, 'chronic');
      }, wait: 4000 },
      { line: srAt('- Recovery gaps matter'), say: 'Same demands, but with <b>recovery gaps</b>: breaks, sleep, movement, time off. Each evening the level drops back into the recovery zone.', run: function (a) {
        a.hide('wb1-sr-cv wb1-sr-help wb1-sr-signs'); a.show('wb1-sr-wk wb1-sr-lc wb1-sr-lgc wb1-sr-lh wb1-sr-lgh wb1-sr-fix');
        a.add('wb1-sr-lc', 'wb1-faint'); phase(a, -1); mood(a, 'wb1-sr-asha', 'hap'); body(a, 'rest');
      }, wait: 3800 },
      { line: srAt('# Get help when', '- It lasts for weeks', '- Talk to a doctor', '- Education only'), say: 'If stress lasts for <b>weeks</b> or stops you coping, talk to a <b>doctor</b> or a mental-health professional. Asking early is a strength.', run: function (a) {
        a.hide('wb1-sr-cv wb1-sr-wk wb1-sr-signs wb1-sr-fix'); a.show('wb1-sr-help'); phase(a, -1); mood(a, 'wb1-sr-asha', null); body(a, 'rest');
      }, wait: 3800 },
      { say: 'The idea: stress is a <b>tool</b> for short demands. Protect the <b>recovery</b> after it.', run: function (a) {
        a.show('wb1-sr-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Breathing & Attention ======================= */
  var baCode = [
    '# Breathing & Attention',
    'Breath: the stress signal you can steer',
    'Attention: a spotlight you can move back',
    '',
    '# Slow breathing',
    '- Breathe in through the nose, about 4 s',
    '- Breathe out slowly, about 6 s',
    '- About 6 breaths a minute (4 + 6 = 10 s each)',
    '- A longer out-breath often helps you settle',
    '',
    '# Box breathing (an option)',
    '- In 4 · hold 4 · out 4 · hold 4',
    '- Skip the holds if they feel uncomfortable',
    '',
    '# Attention wanders: that’s normal',
    '- Pick an anchor: breath at the nose or belly',
    '- Notice when the mind drifts (a thought, a ping)',
    '- Name it lightly: “planning”, “worrying”',
    '- Come back to the anchor, kindly',
    '- Each return is one “rep” of attention training',
    '',
    '# Try it at work',
    '- 1 minute before a meeting or a hard email',
    '- 3 slow breaths when you notice tension',
    '- Dizzy or light-headed? Stop, breathe normally'
  ];
  var baAt = finder(baCode, 'breathing-attention');

  var PACE = { inS: 4, outS: 6 };
  var BPM = 60 / (PACE.inS + PACE.outS);
  var BOX = [4, 4, 4, 4];
  var BOXS = BOX.reduce(function (s, v) { return s + v; }, 0);
  if (BPM !== 6 || PACE.outS <= PACE.inS || BOXS !== 16) throw new Error('breathing-attention: pace data');

  /* box breathing square in svg (196 x 140): corners top-left, top-right, bottom-right, bottom-left */
  var CORN = [[55, 22], [145, 22], [145, 112], [55, 112]];
  var boxDot = function (a, k) { var c = CORN[k % 4]; a.css('wb1-ba-bd', 'transform', 'translate(' + c[0] + 'px,' + c[1] + 'px)'); };
  var boxSvg =
    '<rect class="wb1-sq" x="55" y="22" width="90" height="90" rx="4"/>' +
    txt(100, 14, 'in 4') + txt(152, 71, 'hold 4', 'wb1-ax', 'start') + txt(100, 132, 'out 4') + txt(48, 71, 'hold 4', 'wb1-ax', 'end') +
    '<circle id="wb1-ba-bd" class="wb1-dot" cx="0" cy="0" r="8"/>';

  /* attention field: anchor + three drifts (stage coordinates, item boxes 170 x 46) */
  var ANC = { x: 460, y: 206, w: 170 };
  var DRIFT = [
    { x: 340, y: 112, t: 'Did I reply to Ken?', n: 'planning', c: 'blue' },
    { x: 592, y: 128, t: 'ping! new message', n: 'sound', c: 'amber' },
    { x: 350, y: 300, t: 'That call went badly…', n: 'worrying', c: 'purple' }
  ];
  if (DRIFT.length !== 3) throw new Error('breathing-attention: drift data');
  var spotOn = function (a, k) {   /* k = -1: anchor, else drift index */
    var b = k < 0 ? { x: ANC.x, y: ANC.y, w: ANC.w } : { x: DRIFT[k].x, y: DRIFT[k].y, w: 170 };
    a.move('wb1-ba-spot', b.x + b.w / 2 - 105, b.y + 23 - 40);
  };
  var reps = function (a, n) { a.text('wb1-ba-reps', 'returns: <b>' + n + '</b>'); };
  var drift = function (a, k, named) {
    a.show('wb1-ba-t' + k); if (named) a.show('wb1-ba-n' + k); else a.hide('wb1-ba-n' + k);
  };
  var orb = function (a, s, cue) { a.rm('wb1-ba-orb', 'wb1-in wb1-out wb1-live'); if (s) a.add('wb1-ba-orb', 'wb1-' + s); a.text('wb1-ba-cue', cue); };
  var segs = function (a, n) { for (var i = 0; i < PACE.inS + PACE.outS; i++) { if (i < n) a.add('wb1-ba-s' + i, 'wb1-lit'); else a.rm('wb1-ba-s' + i, 'wb1-lit'); } };
  var attOff = function (a) {
    a.hide('wb1-ba-att wb1-ba-anc wb1-ba-spot wb1-ba-reps');
    DRIFT.forEach(function (d, k) { a.hide('wb1-ba-t' + k); });
  };

  S.push({
    level: 'core', id: 'breathing-attention', title: 'Breathing & Attention', pillar: 'Attention', file: 'breathing-attention.md',
    tag: 'Slow the <b>out-breath</b> to settle, and train attention by <b>coming back</b> each time it wanders.',
    code: baCode.join('\n'),
    html:
      I('wb1-ba-orb', 40, 70, '<div class="wb1-orbc"></div>', { w: 250, h: 250, cls: 'wb1-orb blue' }) +
      fig('wb1-ba-ravi', 133, 158, 'Ravi', '', 'blue') +
      I('wb1-ba-cue', 40, 334, 'breathing normally', { w: 250, cls: 'wb1-cue' }) +
      I('wb1-ba-pace', 320, 64, '<div class="hd">one slow breath = ' + (PACE.inS + PACE.outS) + ' s</div><div class="wb1-segs">' +
        (function () { var h = ''; for (var i = 0; i < PACE.inS + PACE.outS; i++) h += '<span id="wb1-ba-s' + i + '" class="' + (i < PACE.inS ? 'blue' : 'green') + '">' + (i < PACE.inS ? i + 1 : i - PACE.inS + 1) + '</span>'; return h; })() +
        '</div><div class="wb1-seglab"><b class="wb1-btx">in ' + PACE.inS + ' s</b><b class="wb1-gtx">out ' + PACE.outS + ' s</b></div>' +
        '<div class="wb1-form" id="wb1-ba-form">60 s ÷ (' + PACE.inS + ' s + ' + PACE.outS + ' s) = <b>' + BPM + '</b> breaths a minute<small>at rest, adults often breathe about 12–20 times a minute</small></div>',
        { w: 450, cls: 'card blue hidden' }) +
      I('wb1-ba-box', 320, 236, '<svg class="wb1-csvg wb1-boxsvg" width="196" height="140" viewBox="0 0 196 140" aria-hidden="true">' + boxSvg + '</svg>' +
        '<div class="wb1-boxt"><div class="hd">box breathing</div><div>4 sides × 4 s = <b>' + BOXS + ' s</b> a round</div>' +
        '<div class="wb1-note">An option, not a must. Skip the holds if they feel uncomfortable.</div></div>',
        { w: 450, h: 150, cls: 'card purple wb1-boxc hidden' }) +
      I('wb1-ba-att', 320, 64, '<div class="hd">attention training</div>', { w: 456, h: 322, cls: 'card gray hidden' }) +
      I('wb1-ba-spot', ANC.x + ANC.w / 2 - 105, ANC.y - 17, '', { w: 210, h: 80, cls: 'wb1-spot hidden' }) +
      I('wb1-ba-anc', ANC.x, ANC.y, 'anchor: <b>the breath</b>', { w: ANC.w, cls: 'wb1-anc green hidden' }) +
      DRIFT.map(function (d, k) {
        return I('wb1-ba-t' + k, d.x, d.y, '<span>' + d.t + '</span><b id="wb1-ba-n' + k + '" class="hidden">' + d.n + '</b>', { w: 170, cls: 'wb1-th ' + d.c + ' hidden' });
      }).join('') +
      I('wb1-ba-reps', 618, 344, 'returns: <b>0</b>', { w: 140, cls: 'wb1-reps hidden' }) +
      I('wb1-ba-work', 320, 64, '<div class="hd">try it at work</div>' +
        '<div class="wb1-li blue"><b>before</b> a meeting or a hard email → 1 minute of slow breathing</div>' +
        '<div class="wb1-li green"><b>notice tension</b> (jaw, shoulders) → 3 slow breaths, then carry on</div>' +
        '<div class="wb1-li purple"><b>mind drifts</b> while you work → notice, name it, come back</div>' +
        '<div class="wb1-li amber hidden" id="wb1-ba-safe"><b>dizzy or light-headed?</b> Stop and breathe normally. Breathing exercises are not a treatment; see a doctor for breathing or heart concerns.</div>',
        { w: 456, cls: 'card blue hidden' }) +
      moral('wb1-ba-moral', 'Lengthen the out-breath; every return to the anchor is a rep'),
    steps: [
      { line: baAt('# Breathing & Attention', 'Breath: the stress', 'Attention: a spotlight'), say: 'Most stress signals happen by themselves. <b>Breathing</b> is one you can steer. And <b>attention</b> is a spotlight you can bring back.', run: function (a) {
        orb(a, null, 'breathing normally'); a.hide('wb1-ba-pace wb1-ba-box wb1-ba-work'); attOff(a);
      }, wait: 3200 },
      { line: baAt('# Slow breathing', '- Breathe in through'), say: 'Breathe <b>in</b> gently through the nose for about ' + PACE.inS + ' seconds…', run: function (a) {
        a.show('wb1-ba-pace'); a.hide('wb1-ba-form'); segs(a, 0); orb(a, 'in', 'breathe in · ' + PACE.inS + ' s');
        for (var i = 1; i <= PACE.inS; i++) (function (n) { a.later(n * 450, function () { segs(a, n); }); })(i);
      }, wait: 3000 },
      { line: baAt('- Breathe out slowly', '- About 6 breaths', '- A longer out-breath'), say: '…then <b>out</b> slowly for about ' + PACE.outS + '. That is ' + (PACE.inS + PACE.outS) + ' seconds a breath, so about <b>' + BPM + ' breaths a minute</b>. A longer out-breath often helps the body settle.', run: function (a) {
        a.show('wb1-ba-pace'); segs(a, PACE.inS); orb(a, 'out', 'breathe out · ' + PACE.outS + ' s');
        for (var i = PACE.inS + 1; i <= PACE.inS + PACE.outS; i++) (function (n) { a.later((n - PACE.inS) * 350, function () { segs(a, n); }); })(i);
        a.later(2300, function () { a.show('wb1-ba-form'); orb(a, 'live', 'in ' + PACE.inS + ' · out ' + PACE.outS); });
      }, wait: 4400 },
      { line: baAt('# Box breathing', '- In 4 · hold 4', '- Skip the holds'), say: '<b>Box breathing</b> is another option: in 4, hold 4, out 4, hold 4. If the holds feel uncomfortable, skip them.', run: function (a) {
        a.show('wb1-ba-pace wb1-ba-box wb1-ba-form'); segs(a, PACE.inS + PACE.outS); orb(a, 'live', 'in ' + PACE.inS + ' · out ' + PACE.outS);
        boxDot(a, 0);
        for (var k = 1; k <= 4; k++) (function (n) { a.later(n * 700, function () { boxDot(a, n); }); })(k);
      }, wait: 4200 },
      { line: baAt('# Attention wanders', '- Pick an anchor'), say: 'Now attention. Pick an <b>anchor</b>, such as the breath at the nose or belly, and rest the spotlight there.', run: function (a) {
        a.hide('wb1-ba-pace wb1-ba-box wb1-ba-work'); attOff(a); orb(a, 'live', 'anchor: the breath');
        a.show('wb1-ba-att wb1-ba-anc wb1-ba-spot wb1-ba-reps'); spotOn(a, -1); reps(a, 0);
      }, wait: 3200 },
      { line: baAt('- Notice when the mind drifts', '- Name it lightly'), say: 'Soon a thought pulls the spotlight away. That is <b>normal</b>, not failure. Notice it and <b>name</b> it lightly: “planning”.', run: function (a) {
        a.hide('wb1-ba-pace wb1-ba-box wb1-ba-work'); attOff(a); orb(a, 'live', 'anchor: the breath');
        a.show('wb1-ba-att wb1-ba-anc wb1-ba-spot wb1-ba-reps'); reps(a, 0);
        drift(a, 0, false); spotOn(a, 0);
        a.later(1200, function () { drift(a, 0, true); });
      }, wait: 3600 },
      { line: baAt('- Come back to the anchor', '- Each return'), say: 'Then come <b>back</b> to the breath, kindly. Each return is one rep, like lifting a weight. Drifting ' + DRIFT.length + ' times means ' + DRIFT.length + ' reps.', run: function (a) {
        a.hide('wb1-ba-pace wb1-ba-box wb1-ba-work'); attOff(a); orb(a, 'live', 'anchor: the breath');
        a.show('wb1-ba-att wb1-ba-anc wb1-ba-spot wb1-ba-reps');
        drift(a, 0, true); spotOn(a, -1); reps(a, 1);
        a.later(900, function () { drift(a, 1, false); spotOn(a, 1); });
        a.later(1500, function () { drift(a, 1, true); });
        a.later(2100, function () { spotOn(a, -1); reps(a, 2); });
        a.later(2800, function () { drift(a, 2, false); spotOn(a, 2); });
        a.later(3400, function () { drift(a, 2, true); });
        a.later(4000, function () { spotOn(a, -1); reps(a, DRIFT.length); a.flash('wb1-ba-reps'); });
      }, wait: 5400 },
      { line: baAt('# Try it at work', '- 1 minute before', '- 3 slow breaths'), say: 'You don’t need a cushion. Try <b>1 minute</b> before a meeting or a hard email, or <b>3 slow breaths</b> when you notice tension.', run: function (a) {
        attOff(a); a.hide('wb1-ba-pace wb1-ba-box wb1-ba-safe'); a.show('wb1-ba-work'); orb(a, 'live', '1 minute, before the meeting');
      }, wait: 3800 },
      { line: baAt('- Dizzy or light-headed'), say: 'Keep it gentle. If you feel <b>dizzy</b> or light-headed, stop and breathe normally.', run: function (a) {
        attOff(a); a.hide('wb1-ba-pace wb1-ba-box'); a.show('wb1-ba-work wb1-ba-safe'); orb(a, null, 'breathing normally');
      }, wait: 3400 },
      { say: 'The idea: a longer <b>out-breath</b> helps you settle, and every <b>return</b> to the anchor trains attention.', run: function (a) {
        a.show('wb1-ba-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Sleep Basics ======================= */
  var slCode = [
    '# Sleep Basics',
    'Most adults need about 7–9 hours a night',
    'Sleep is when the brain and body recover',
    '',
    '# Sleep pressure + body clock',
    '- Sleep pressure builds the longer you’re awake',
    '- Body clock (circadian rhythm): ~24-hour cycle',
    '- Morning daylight helps set the clock',
    '',
    '# Sleep cycles',
    '- About 90 minutes each, 4–6 a night',
    '- Light → deep → REM (dreaming)',
    '- More deep sleep early, more REM near morning',
    '',
    '# Habits that often help',
    '- Same wake-up time, even on weekends',
    '- Caffeine: stop about 8 hours before bed',
    '- Dim screens and lights in the last hour',
    '- Cool, dark, quiet bedroom',
    '- Awake ~20 min? Get up, do something calm',
    '',
    '# Sleep debt',
    '- Short nights add up across the week',
    '- One long lie-in doesn’t fully fix it',
    '',
    '# Talk to a doctor if',
    '- Poor sleep lasts for weeks and affects your day',
    '- Loud snoring with pauses in breathing',
    '- Education only, not medical advice'
  ];
  var slAt = finder(slCode, 'sleep-basics');

  /* Mei's night: 23:00 -> 06:30 */
  var BED = 23, WAKE = 6.5;
  var NIGHT_H = (24 - BED) + WAKE;
  /* five 90-minute cycles: [stage, minutes]; stages: W wake, R REM, L light, D deep */
  var CYC = [
    [['L', 20], ['D', 45], ['L', 15], ['R', 10]],
    [['L', 25], ['D', 35], ['L', 15], ['R', 15]],
    [['L', 40], ['D', 15], ['L', 15], ['R', 20]],
    [['L', 50], ['D', 5], ['L', 10], ['R', 25]],
    [['L', 50], ['R', 35], ['W', 5]]
  ];
  var mins = function (c, st) { return c.reduce(function (s, x) { return s + (st && x[0] !== st ? 0 : x[1]); }, 0); };
  (function () {
    var tot = 0;
    CYC.forEach(function (c) { if (mins(c) !== 90) throw new Error('sleep-basics: cycle length'); tot += mins(c); });
    if (tot !== NIGHT_H * 60 || NIGHT_H !== 7.5) throw new Error('sleep-basics: night length');
    if (!(mins(CYC[0], 'D') > mins(CYC[4], 'D') && mins(CYC[4], 'R') > mins(CYC[0], 'R'))) throw new Error('sleep-basics: deep/REM pattern');
  })();

  /* 24 h chart (svg 472 x 196): h = hours since 07:00 */
  var dX = function (h) { return 36 + h * 17.5; }, dY = function (v) { return 160 - 1.2 * v; };
  var SLEEP0 = BED - 7, SLEEP1 = SLEEP0 + NIGHT_H;          /* 16 .. 23.5 */
  var press = function (h) {
    if (h <= SLEEP0) return 10 + 80 * h / SLEEP0;
    if (h <= SLEEP1) return 90 - 80 * (h - SLEEP0) / NIGHT_H;
    return 10 + 80 * (h - SLEEP1) / SLEEP0;
  };
  var alert = function (h) { return 50 + 35 * Math.sin(2 * Math.PI * (h - 3) / 24); };
  var pPts = [], aPts = [];
  for (var hh = 0; hh <= 24; hh += 0.5) { pPts.push([dX(hh), dY(press(hh))]); aPts.push([dX(hh), dY(alert(hh))]); }
  if (!(press(SLEEP0) === 90 && Math.abs(press(SLEEP1) - 10) < 1e-9 && alert(SLEEP0) < 50 && alert(21) < alert(9))) throw new Error('sleep-basics: day curves');
  var dayInner =
    '<rect class="wb1-sleepband" x="' + dX(SLEEP0) + '" y="34" width="' + (dX(SLEEP1) - dX(SLEEP0)).toFixed(1) + '" height="126"/>' +
    txt(((dX(SLEEP0) + dX(SLEEP1)) / 2).toFixed(1), 50, 'sleep', 'wb1-ax wb1-ptx') +
    '<line class="wb1-axis" x1="36" y1="160" x2="456" y2="160"/>' +
    [[0, '07:00'], [6, '13:00'], [12, '19:00'], [16, '23:00']].map(function (t) { return txt(dX(t[0]), 178, t[1]); }).join('') + txt(dX(24), 178, '07:00', 'wb1-ax', 'end') +
    '<polyline id="wb1-sl-pl" class="wb1-line purple" points="' + pts(pPts) + '"/>' +
    '<polyline id="wb1-sl-al" class="wb1-line amber hidden" points="' + pts(aPts) + '"/>' +
    '<g id="wb1-sl-sun" class="hidden"><circle class="wb1-sun" cx="' + dX(0.6) + '" cy="44" r="9"/>' + txt(dX(0.6) + 16, 48, 'daylight', 'wb1-ax wb1-atx', 'start') + '</g>' +
    txt(36, 18, '— sleep pressure', 'wb1-lg wb1-ptx', 'start') +
    '<text id="wb1-sl-lga" x="190" y="18" class="wb1-lg wb1-atx hidden" text-anchor="start">— body clock: alertness</text>';

  /* hypnogram (svg 472 x 196) */
  var LV = { W: 38, R: 68, L: 102, D: 140 };
  var hX = function (m) { return 70 + m * (386 / 450); };
  var hypInner = (function () {
    var s = '', t = 0, path = [];
    [['W', 'awake'], ['R', 'REM'], ['L', 'light'], ['D', 'deep']].forEach(function (l) { s += txt(62, LV[l[0]] + 4, l[1], 'wb1-ax', 'end'); });
    CYC.forEach(function (c, ci) {
      s += '<line class="wb1-sep" x1="' + hX(ci * 90).toFixed(1) + '" y1="22" x2="' + hX(ci * 90).toFixed(1) + '" y2="156"/>';
      s += txt(hX(ci * 90 + 45).toFixed(1), 18, 'cycle ' + (ci + 1));
      c.forEach(function (seg) {
        var y = LV[seg[0]], x0 = hX(t), x1 = hX(t + seg[1]);
        path.push([x0, y], [x1, y]);
        if (seg[0] !== 'L') s += '<line class="wb1-seg wb1-k' + seg[0] + '" x1="' + x0.toFixed(1) + '" y1="' + y + '" x2="' + x1.toFixed(1) + '" y2="' + y + '"/>';
        t += seg[1];
      });
    });
    s = '<polyline class="wb1-line gray wb1-thin" points="' + pts(path) + '"/>' + s;
    s += txt(70, 178, '23:00', 'wb1-ax', 'start') + txt(456, 178, '06:30', 'wb1-ax', 'end');
    return s;
  })();

  /* caffeine: half-life about 5 h (varies a lot between people) */
  var CAF = { at: 15, half: 5 };
  var cafLeft = function (h) { return Math.round(100 * Math.pow(0.5, h / CAF.half)); };
  if (cafLeft(CAF.half) !== 50 || cafLeft(BED - CAF.at) !== 33) throw new Error('sleep-basics: caffeine data');

  /* a week of nights vs a 7.5 h need */
  var NEED = 7.5, NIGHTS = [7.5, 6, 6.5, 5.5, 6, 8, 9];
  var DEBT = NIGHTS.slice(0, 5).reduce(function (s, h) { return s + Math.max(0, NEED - h); }, 0);
  var EXTRA = NIGHTS.slice(5).reduce(function (s, h) { return s + Math.max(0, h - NEED); }, 0);
  var OWED = DEBT - EXTRA;
  if (DEBT !== 6 || EXTRA !== 2 || OWED !== 4) throw new Error('sleep-basics: debt data');
  var bY = function (h) { return 214 - 21 * h; };
  var debtInner =
    '<line class="wb1-axis" x1="86" y1="214" x2="452" y2="214"/>' +
    NIGHTS.map(function (h, i) {
      var x = 98 + i * 52, short = h < NEED;
      return '<rect class="wb1-bar ' + (short ? 'red' : 'green') + '" x="' + x + '" y="' + bY(h).toFixed(1) + '" width="36" height="' + (214 - bY(h)).toFixed(1) + '" rx="4"/>' +
        txt(x + 18, bY(h) - 6, h + ' h') + txt(x + 18, 232, DAYS[i]);
    }).join('') +
    '<line class="wb1-need" x1="86" y1="' + bY(NEED) + '" x2="452" y2="' + bY(NEED) + '"/>' +
    txt(8, bY(NEED) + 4, 'need ' + NEED + ' h', 'wb1-ax wb1-btx', 'start');

  var LEFT = {
    need: '<div class="hd">how much sleep?</div><div class="wb1-li blue">most adults: about <b>7–9 h</b> a night</div>' +
      '<div class="wb1-li purple">Mei: 23:00 → 06:30 = <b>' + NIGHT_H + ' h</b></div><div class="wb1-note">Needs vary a little from person to person.</div>',
    habits2: '<div class="hd">Mei’s sleep habits</div><div class="wb1-li green">wake at <b>06:30</b>, weekends too</div>' +
      '<div class="wb1-li green">last coffee by <b>15:00</b></div>',
    habits5: '<div class="hd">Mei’s sleep habits</div><div class="wb1-li green">wake at <b>06:30</b>, weekends too</div>' +
      '<div class="wb1-li green">last coffee by <b>15:00</b></div><div class="wb1-li green">screens and lights dim from <b>22:00</b></div>' +
      '<div class="wb1-li green">bedroom cool, dark, quiet</div><div class="wb1-li green">awake ~20 min? get up, read, return</div>',
    help: '<div class="hd">talk to a doctor if</div><div class="wb1-li red">poor sleep lasts for <b>weeks</b> and hurts your day</div>' +
      '<div class="wb1-li red">loud snoring with <b>pauses</b> in breathing</div><div class="wb1-li red">you feel very sleepy in the day, e.g. while driving</div>' +
      '<div class="wb1-note">General education, not medical advice.</div>'
  };
  var left = function (a, k) { a.text('wb1-sl-left', LEFT[k]); };
  var clock = function (a, t, c) { a.text('wb1-sl-clock', t); tone(a, 'wb1-sl-clock', c); };
  var rightOff = function (a, keep) {
    ['wb1-sl-day', 'wb1-sl-hyp', 'wb1-sl-caf', 'wb1-sl-debt'].forEach(function (id) { if ((keep || []).indexOf(id) < 0) a.hide(id); });
  };

  S.push({
    level: 'core', id: 'sleep-basics', title: 'Sleep Basics', pillar: 'Sleep', file: 'sleep-basics.md',
    tag: 'Sleep runs on <b>pressure</b> and a <b>body clock</b>; steady habits beat a weekend lie-in.',
    code: slCode.join('\n'),
    html:
      fig('wb1-sl-mei', 54, 70, 'Mei', 'data analyst', 'purple') +
      I('wb1-sl-clock', 140, 92, '07:00 · awake', { w: 140, cls: 'wb1-tag amber' }) +
      I('wb1-sl-left', 24, 182, '', { w: 262, cls: 'card blue' }) +
      chart('wb1-sl-day', 300, 64, 476, 200, dayInner, 'purple') +
      chart('wb1-sl-hyp', 300, 64, 476, 200, hypInner, 'blue') +
      I('wb1-sl-caf', 300, 276, '<div class="hd">coffee at 15:00, bed at 23:00</div><div class="wb1-caf">' +
        '<span class="chip amber">15:00 · 100%</span><i>→</i><span class="chip amber">' + (CAF.at + CAF.half) + ':00 · ' + cafLeft(CAF.half) + '%</span><i>→</i>' +
        '<span class="chip red">23:00 · about ' + cafLeft(BED - CAF.at) + '%</span></div>' +
        '<div class="wb1-note">Caffeine’s half-life is about ' + CAF.half + ' h on average; it varies a lot between people.</div>',
        { w: 476, cls: 'card amber hidden' }) +
      I('wb1-sl-debt', 300, 64, '<svg class="wb1-csvg" width="472" height="244" viewBox="0 0 472 244" aria-hidden="true">' + debtInner + '</svg>' +
        '<div class="wb1-caf"><span class="chip red">weekday debt: ' + DEBT + ' h</span><span class="chip green">weekend extra: ' + EXTRA + ' h</span>' +
        '<span class="chip amber" id="wb1-sl-owed">still owed: ' + OWED + ' h</span></div>',
        { w: 476, h: 322, cls: 'wb1-chart gray wb1-debtc hidden' }) +
      moral('wb1-sl-moral', 'Protect a steady wake time; habits beat lie-ins'),
    steps: [
      { line: slAt('# Sleep Basics', 'Most adults need', 'Sleep is when'), say: 'Most adults need about <b>7–9 hours</b>. Sleep is when the brain sorts memories and the body repairs. Mei sleeps 23:00 to 06:30: ' + NIGHT_H + ' hours.', run: function (a) {
        rightOff(a); left(a, 'need'); tone(a, 'wb1-sl-left', 'blue'); clock(a, '07:00 · awake', 'amber'); mood(a, 'wb1-sl-mei', 'hap');
      }, wait: 3600 },
      { line: slAt('# Sleep pressure', '- Sleep pressure builds'), say: '<b>Sleep pressure</b> builds the longer you are awake, and drains away while you sleep.', run: function (a) {
        rightOff(a, ['wb1-sl-day']); a.show('wb1-sl-day'); a.hide('wb1-sl-al wb1-sl-lga wb1-sl-sun');
        left(a, 'need'); tone(a, 'wb1-sl-left', 'blue'); clock(a, '23:00 · sleepy', 'purple'); mood(a, 'wb1-sl-mei', null);
      }, wait: 3400 },
      { line: slAt('- Body clock', '- Morning daylight'), say: 'Your <b>body clock</b> runs a roughly 24-hour cycle of alertness. It dips at night. Morning <b>daylight</b> helps keep it on time.', run: function (a) {
        rightOff(a, ['wb1-sl-day']); a.show('wb1-sl-day wb1-sl-al wb1-sl-lga wb1-sl-sun');
        left(a, 'need'); tone(a, 'wb1-sl-left', 'blue'); clock(a, '07:00 · daylight', 'amber'); mood(a, 'wb1-sl-mei', 'hap');
      }, wait: 3800 },
      { line: slAt('# Sleep cycles', '- About 90 minutes', '- Light → deep', '- More deep sleep early'), say: 'A night is about <b>' + CYC.length + ' cycles</b> of 90 minutes: light, deep, then REM. Deep sleep comes mostly <b>early</b> (' + mins(CYC[0], 'D') + ' min in cycle 1); REM grows toward <b>morning</b>.', run: function (a) {
        rightOff(a, ['wb1-sl-hyp']); a.show('wb1-sl-hyp');
        left(a, 'need'); tone(a, 'wb1-sl-left', 'blue'); clock(a, '02:00 · asleep', 'blue'); mood(a, 'wb1-sl-mei', null);
      }, wait: 4200 },
      { line: slAt('# Habits that often help', '- Same wake-up time', '- Caffeine'), say: 'Two strong habits: the <b>same wake time</b> every day, and an early last coffee. A 15:00 coffee is still about <b>' + cafLeft(BED - CAF.at) + '%</b> active at 23:00.', run: function (a) {
        rightOff(a, ['wb1-sl-hyp', 'wb1-sl-caf']); a.show('wb1-sl-hyp wb1-sl-caf');
        left(a, 'habits2'); tone(a, 'wb1-sl-left', 'green'); clock(a, '15:00 · last coffee', 'amber'); mood(a, 'wb1-sl-mei', null);
      }, wait: 4000 },
      { line: slAt('- Dim screens', '- Cool, dark', '- Awake ~20 min'), say: 'Wind down: <b>dim</b> screens and lights in the last hour, keep the bedroom cool and dark. Lying awake ~20 minutes? Get up, do something calm, then try again.', run: function (a) {
        rightOff(a, ['wb1-sl-hyp', 'wb1-sl-caf']); a.show('wb1-sl-hyp wb1-sl-caf');
        left(a, 'habits5'); tone(a, 'wb1-sl-left', 'green'); clock(a, '22:00 · wind down', 'purple'); mood(a, 'wb1-sl-mei', 'hap');
      }, wait: 4000 },
      { line: slAt('# Sleep debt', '- Short nights add up', '- One long lie-in'), say: 'Short nights <b>add up</b>: ' + DEBT + ' hours of debt by Friday. The weekend lie-in wins back ' + EXTRA + ', so ' + OWED + ' are still owed, and a late Sunday makes Monday harder.', run: function (a) {
        rightOff(a, ['wb1-sl-debt']); a.show('wb1-sl-debt'); a.flash('wb1-sl-owed');
        left(a, 'habits5'); tone(a, 'wb1-sl-left', 'green'); clock(a, 'Sunday · lie-in', 'red'); mood(a, 'wb1-sl-mei', 'sad');
      }, wait: 4200 },
      { line: slAt('# Talk to a doctor', '- Poor sleep lasts', '- Loud snoring', '- Education only'), say: 'Habits help many people, but not every sleep problem. If poor sleep lasts for <b>weeks</b>, or there is loud snoring with pauses in breathing, talk to a <b>doctor</b>.', run: function (a) {
        rightOff(a, ['wb1-sl-debt']); a.show('wb1-sl-debt');
        left(a, 'help'); tone(a, 'wb1-sl-left', 'red'); clock(a, 'book a check-up', 'red'); mood(a, 'wb1-sl-mei', null);
      }, wait: 4000 },
      { say: 'The idea: sleep runs on <b>pressure</b> and a <b>clock</b>. Protect a steady wake time; habits beat lie-ins.', run: function (a) {
        a.show('wb1-sl-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stress-response': {
      facts: [
        ['Fight-or-flight', 'a term from physiologist Walter Cannon (1915): the sympathetic nervous system readies the body to act'],
        ['Two speeds', 'adrenaline (from the adrenal glands) acts in seconds; cortisol, via the HPA axis, rises over minutes and lasts longer'],
        ['Rest-and-digest', 'the parasympathetic nervous system brings heart rate and breathing back down after the demand'],
        ['Yerkes–Dodson', 'a 1908 study; the inverted-U shape is a useful rough picture, not a precise law, and the peak depends on the task'],
        ['Selye', 'Hans Selye popularised “stress” and described how long, unbroken stress wears the body down']
      ],
      pitfalls: [
        'Treating all stress as bad: short, manageable stress can help you focus and grow.',
        'Waiting for the weekend to recover instead of building small recovery gaps into each day.',
        'Ignoring early signs (poor sleep, irritability, constant tension) until they pile up.',
        'Trying to fix lasting distress alone; a doctor or professional can help.'
      ],
      uses: [
        'Before a deadline: notice the alarm, then plan the next small step.',
        'After a hard day: a deliberate wind-down (walk, call a friend) to switch off.',
        'Team planning: avoid back-to-back crunch weeks with no recovery.',
        'Spotting when a colleague may be overloaded, and checking in kindly.'
      ],
      interview: [
        { q: 'Why does a stressful email make your heart race?', a: 'The brain’s threat system can’t tell a deadline from a physical danger, so it triggers the same fight-or-flight response: adrenaline raises heart rate and breathing to prepare you to act.' },
        { q: 'What makes stress harmful rather than helpful?', a: 'Mostly duration and recovery. Short stress followed by recovery is normal. Stress that never switches off (chronic stress) is linked to poor sleep, low mood and health problems.' }
      ]
    },
    'breathing-attention': {
      facts: [
        ['Slow breathing', 'about 6 breaths a minute is widely studied; it often raises heart-rate variability, a marker of calm regulation'],
        ['Longer exhale', 'heart rate tends to dip slightly on the out-breath, which is why a longer exhale often feels settling'],
        ['Mind-wandering', 'one large study found people’s minds wandered in nearly half of sampled moments: drifting is normal'],
        ['Anchor', 'any steady sensation works: breath at the nose or belly, the feet on the floor, or sounds'],
        ['Not a cure', 'breathing exercises are a self-care tool, not a treatment for anxiety disorders or breathing conditions']
      ],
      pitfalls: [
        'Forcing big, deep breaths; this can cause light-headedness. Keep it gentle.',
        'Judging yourself for drifting. The return, not the stillness, is the training.',
        'Only trying it in a crisis. Short daily practice makes it easier to use under pressure.',
        'Holding the breath when holds feel uncomfortable; skip them.'
      ],
      uses: [
        'One minute of slow breathing before a presentation or interview.',
        'Three breaths before replying to a frustrating message.',
        'A one-minute reset between meetings.',
        'Bringing attention back to the task after a notification.'
      ],
      interview: [
        { q: 'How many breaths a minute is a 4-second in, 6-second out pattern?', a: 'Each breath takes 10 seconds, so 60 ÷ 10 = 6 breaths a minute.' },
        { q: 'Your mind wanders 20 times in a 5-minute practice. Did you fail?', a: 'No. Each time you notice and come back is a rep of attention training. Twenty returns means twenty reps.' }
      ]
    },
    'sleep-basics': {
      facts: [
        ['How much', 'adult guidelines (e.g. sleep medicine bodies in the US) recommend at least 7 hours; 7–9 is a common range'],
        ['Two-process model', 'Borbély (1982): sleep pressure (Process S) plus the circadian clock (Process C) time our sleep'],
        ['Adenosine', 'a chemical that builds up while awake and adds to sleep pressure; caffeine blocks its effect'],
        ['Cycles', 'roughly 90 minutes (often 70–120), with more deep sleep early in the night and more REM later'],
        ['Insomnia help', 'for long-lasting insomnia, CBT-I (cognitive behavioural therapy for insomnia) is a recommended first-line treatment']
      ],
      pitfalls: [
        'Big weekend lie-ins that shift the body clock (“social jet lag”) and make Monday harder.',
        'Afternoon coffee you no longer “feel” but that still affects sleep depth.',
        'Lying in bed for hours trying hard to sleep; it can teach the brain that bed means being awake.',
        'Ignoring loud snoring with pauses in breathing; it can be a sign of sleep apnoea.'
      ],
      uses: [
        'Planning a wind-down hour before bed.',
        'Moving the last coffee earlier and seeing what changes.',
        'Getting outside in morning light, especially after travel or a late week.',
        'Spotting sleep debt before an important week and protecting a few early nights.'
      ],
      interview: [
        { q: 'Why can’t one lie-in fully cancel a week of short nights?', a: 'The debt is often bigger than one extra lie-in can repay, and sleeping very late shifts the body clock, making it harder to sleep on time the next night.' },
        { q: 'A 15:00 coffee, half-life ~5 h: how much is left at 23:00?', a: 'Eight hours is 1.6 half-lives: 0.5^1.6 ≈ 0.33, so roughly a third is still active at bedtime (it varies a lot between people).' }
      ]
    }
  });
})();
