/* Psychology Basics track: Intermediate (level 'mid'): motivation, learning and habits, emotion and stress.
 * Stage is 800 x 450 px. NOTES panel (lang: 'notes'); steps find their note lines by full text with a finder.
 * Steps build on each other; a jump replays every earlier step at once, so a deep link lands on the same
 * picture as playback. Numbers come from fixed data with checks that throw if they drift.
 * Every class and id starts with psy2- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. General education, not medical advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fm = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var FIG = '<svg class="psy2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psy2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psy2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="psy2-eye" cx="27" cy="18.5" r="1.8"/><circle class="psy2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="psy2-mo psy2-mo-ok" d="M27 26.5 L37 26.5"/><path class="psy2-mo psy2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="psy2-mo psy2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 64, cls: 'psy2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'psy2-hap psy2-sad'); if (m) a.add(id, 'psy2-' + m); };
  var say = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. What Drives Us ======================= */
  var mvCode = [
    '# What Drives Us',
    'Motivation: what starts behaviour and keeps it going',
    '',
    '# Intrinsic and extrinsic',
    '- Extrinsic: done for a reward or to avoid a cost',
    '- Intrinsic: the activity itself is rewarding',
    '',
    '# Self-determination theory',
    '- Autonomy: some choice over how you work',
    '- Competence: feeling able, and getting better',
    '- Relatedness: being connected to others',
    '',
    '# Rewards can backfire',
    '- Expected rewards for a liked task can lower interest',
    '- Use them for dull tasks; praise effort and progress',
    '',
    '# Pressure and performance',
    '- Too little or too much pressure hurts',
    '- A moderate level works best, lower for hard tasks'
  ];
  var mvAt = finder(mvCode, 'motivation');
  /* team pulse survey, average score out of 5, before and after three changes */
  var NEEDS = [['Autonomy', 2.1, 3.9, 'Picks own approach'], ['Competence', 2.6, 3.8, 'Skill goal + feedback'], ['Relatedness', 3.0, 4.1, 'Pairing on Fridays']];
  var avg = function (k) { return NEEDS.reduce(function (s, n) { return s + n[k]; }, 0) / NEEDS.length; };
  var AVG0 = avg(1).toFixed(1), AVG1 = avg(2).toFixed(1);
  if (AVG0 !== '2.6' || AVG1 !== '3.9') throw new Error('motivation: data');
  var BARW = 200, pw = function (v) { return Math.round(v / 5 * BARW) + 'px'; };
  /* inverted U: performance = 1 - ((p - 0.5) / 0.5)^2 for pressure p in 0..1 */
  var UX = function (p) { return 30 + p * 300; }, UY = function (p) { return 104 - (1 - Math.pow((p - 0.5) / 0.5, 2)) * 76; };
  var uPath = range(21).map(function (k) { var p = k / 20; return (k ? 'L ' : 'M ') + UX(p).toFixed(1) + ' ' + UY(p).toFixed(1); }).join(' ');
  var UPTS = [0.1, 0.92, 0.5];
  S.push({
    level: 'mid', id: 'motivation', title: 'What Drives Us', pillar: 'Motivation', file: 'motivation.md',
    tag: 'People bring more energy when work meets three needs: <b>autonomy</b>, <b>competence</b> and <b>relatedness</b>.',
    code: mvCode.join('\n'),
    html:
      fig('psy2-mv-riku', 40, 66, 'Riku', 'developer', 'blue hidden') +
      I('psy2-mv-bub', 124, 44, '', { w: 260, cls: 'psy2-bub blue hidden' }) +
      I('psy2-mv-con', 20, 176, '<div class="hd">Why he does it</div><div class="psy2-scale"><i id="psy2-mv-dot" class="psy2-pt"></i></div>' +
        '<div class="psy2-ends"><span>For a reward</span><span>For its own sake</span></div>', { w: 380, cls: 'card gray hidden' }) +
      I('psy2-mv-nd', 420, 40, '<div class="hd">Team pulse survey (out of 5)</div>' + NEEDS.map(function (n, k) {
        return '<div class="psy2-need"><span>' + n[0] + '</span><div class="psy2-trk"><i id="psy2-mv-b' + k + '" class="red" style="width:' + pw(n[1]) + '"></i></div><b id="psy2-mv-v' + k + '">' + n[1].toFixed(1) + '</b></div>' +
          '<div class="psy2-act hidden" id="psy2-mv-a' + k + '">✓ ' + n[3] + '</div>';
      }).join('') + '<div class="psy2-avg" id="psy2-mv-avg">' + fm('Average: {0}', AVG0) + '</div>', { w: 360, cls: 'card gray hidden' }) +
      I('psy2-mv-bf', 20, 274, '<div class="hd">Rewards can backfire</div><div class="psy2-sm">Classic study: children who were promised a prize for drawing later drew less in free time than children with no promise.</div>', { w: 380, cls: 'card amber hidden' }) +
      I('psy2-mv-u', 420, 274, '<svg class="psy2-u" viewBox="0 0 360 120" aria-hidden="true"><path class="psy2-ax" d="M30 106 L340 106"/><path class="psy2-uc" d="' + uPath + '"/>' +
        '<text x="30" y="119">Low pressure</text><text x="330" y="119" text-anchor="end">High pressure</text><text x="180" y="18" text-anchor="middle">Performance</text>' +
        '<circle id="psy2-mv-up" class="psy2-upt" r="7" cx="' + UX(UPTS[0]) + '" cy="' + UY(UPTS[0]) + '"/></svg>', { w: 360, cls: 'card gray hidden' }) +
      I('psy2-mv-ul', 444, 290, '', { cls: 'chip gray hidden' }) +
      moral('psy2-mv-moral', 'Give choice, growth and connection, not just rewards'),
    steps: [
      { line: mvAt('# What Drives Us', 'Motivation: what starts behaviour and keeps it going'), say: '<b>Motivation</b> is what starts behaviour and keeps it going. Riku, a developer at Hoshi Apps, has lost his spark.', run: function (a) {
        a.show('psy2-mv-riku'); mood(a, 'psy2-mv-riku', 'sad'); say(a, 'psy2-mv-bub', 'I just close tickets now.');
      }, wait: 3400 },
      { line: mvAt('# Intrinsic and extrinsic', '- Extrinsic: done for a reward or to avoid a cost'), say: '<b>Extrinsic</b> motivation comes from outside: a bonus, a deadline, avoiding blame.', run: function (a) {
        a.show('psy2-mv-con'); say(a, 'psy2-mv-bub', 'Bonus if we ship by Friday…'); a.css('psy2-mv-dot', 'left', '8%');
      }, wait: 3200 },
      { line: mvAt('- Intrinsic: the activity itself is rewarding'), say: '<b>Intrinsic</b> motivation comes from the work itself: a puzzle you enjoy solving. It tends to last longer.', run: function (a) {
        say(a, 'psy2-mv-bub', 'This bug is a fun puzzle!'); a.css('psy2-mv-dot', 'left', '88%'); mood(a, 'psy2-mv-riku', 'hap');
      }, wait: 3400 },
      { line: mvAt('# Self-determination theory'), say: fm('<b>Self-determination theory</b> names three needs. The team survey scores them low: an average of <b>{0}</b> out of 5.', AVG0), run: function (a) {
        a.show('psy2-mv-nd'); mood(a, 'psy2-mv-riku', 'sad'); a.hide('psy2-mv-bub');
      }, wait: 3600 },
      { line: mvAt('- Autonomy: some choice over how you work'), say: fm('<b>Autonomy</b>: the lead sets the goal, Riku picks the approach. Score {0} → <b>{1}</b>.', NEEDS[0][1].toFixed(1), NEEDS[0][2].toFixed(1)), run: function (a) {
        a.css('psy2-mv-b0', 'width', pw(NEEDS[0][2])); tone(a, 'psy2-mv-b0', 'green'); a.set('psy2-mv-v0', NEEDS[0][2].toFixed(1)); a.show('psy2-mv-a0');
      }, wait: 3400 },
      { line: mvAt('- Competence: feeling able, and getting better'), say: fm('<b>Competence</b>: a monthly skill goal and quick feedback, so he sees progress. {0} → <b>{1}</b>.', NEEDS[1][1].toFixed(1), NEEDS[1][2].toFixed(1)), run: function (a) {
        a.css('psy2-mv-b1', 'width', pw(NEEDS[1][2])); tone(a, 'psy2-mv-b1', 'green'); a.set('psy2-mv-v1', NEEDS[1][2].toFixed(1)); a.show('psy2-mv-a1');
      }, wait: 3400 },
      { line: mvAt('- Relatedness: being connected to others'), say: fm('<b>Relatedness</b>: pairing on Fridays. All three needs are met; the average rises from {0} to <b>{1}</b>.', AVG0, AVG1), run: function (a) {
        a.css('psy2-mv-b2', 'width', pw(NEEDS[2][2])); tone(a, 'psy2-mv-b2', 'green'); a.set('psy2-mv-v2', NEEDS[2][2].toFixed(1)); a.show('psy2-mv-a2');
        a.set('psy2-mv-avg', fm('Average: {0} → {1}', AVG0, AVG1)); mood(a, 'psy2-mv-riku', 'hap');
      }, wait: 3800 },
      { line: mvAt('# Rewards can backfire', '- Expected rewards for a liked task can lower interest', '- Use them for dull tasks; praise effort and progress'), say: 'Careful: an <b>expected reward</b> for a task people already like can lower their interest. Save rewards for dull tasks.', run: function (a) {
        a.show('psy2-mv-bf');
      }, wait: 3800 },
      { line: mvAt('# Pressure and performance', '- Too little or too much pressure hurts', '- A moderate level works best, lower for hard tasks'), say: 'Pressure follows an <b>inverted U</b>: too little is dull, too much causes panic. A moderate level works best.', run: function (a) {
        a.show('psy2-mv-u psy2-mv-ul');
        a.text('psy2-mv-ul', 'Bored'); tone(a, 'psy2-mv-ul', 'gray');
        a.later(900, function () { a.css('psy2-mv-up', 'cx', UX(UPTS[1])); a.css('psy2-mv-up', 'cy', UY(UPTS[1])); a.text('psy2-mv-ul', 'Panic'); tone(a, 'psy2-mv-ul', 'red'); });
        a.later(2000, function () { a.css('psy2-mv-up', 'cx', UX(UPTS[2])); a.css('psy2-mv-up', 'cy', UY(UPTS[2])); a.text('psy2-mv-ul', 'Focused'); tone(a, 'psy2-mv-ul', 'green'); });
      }, wait: 4000 },
      { say: 'Give <b>choice</b>, <b>growth</b> and <b>connection</b>, not just rewards.', run: function (a) {
        a.show('psy2-mv-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. How Habits Form ======================= */
  var hbCode = [
    '# How Habits Form',
    'We learn from links and from consequences',
    '',
    '# Classical conditioning',
    '- A neutral cue is paired with something that matters',
    '- After pairings, the cue alone triggers the response',
    '',
    '# Operant conditioning',
    '- Behaviour followed by a reward becomes more likely',
    '- Behaviour followed by a cost becomes less likely',
    '',
    '# Reward schedules',
    '- Every time: learned fast, dropped fast',
    '- Unpredictable: the hardest habit to stop',
    '',
    '# The habit loop',
    '- Cue → routine → reward',
    '- To change a habit, keep the cue, swap the routine'
  ];
  var hbAt = finder(hbCode, 'habits');
  /* illustrative learning curve: link strength after n pairings = 1 - 0.6^n */
  var PAIRS = 6, KEEP = 0.6;
  var STR = range(PAIRS).map(function (k) { return Math.round((1 - Math.pow(KEEP, k + 1)) * 100); });
  if (STR.join(',') !== '40,64,78,87,92,95') throw new Error('habits: data');
  var FIXED = [1, 1, 1, 1, 1, 1, 1, 1], VAR = [1, 0, 0, 1, 0, 1, 0, 0];
  if (FIXED.length !== VAR.length) throw new Error('habits: schedules');
  var sched = function (p, arr) { return arr.map(function (v, k) { return '<i class="psy2-sq ' + (v ? 'on' : '') + '" id="' + p + k + '">' + (v ? '★' : '·') + '</i>'; }).join(''); };
  S.push({
    level: 'mid', id: 'habits', title: 'How Habits Form', pillar: 'Learning', file: 'habits.md',
    tag: 'Habits grow from <b>links</b> between cues and feelings, and from the <b>consequences</b> that follow what we do.',
    code: hbCode.join('\n'),
    html:
      I('psy2-hb-cl', 20, 40, '<div class="hd">Classical: learning a link</div>' +
        '<div class="psy2-flow"><span class="psy2-ic" id="psy2-hb-cue">🔔 Chime</span><span class="psy2-plus" id="psy2-hb-plus">+</span><span class="psy2-ic" id="psy2-hb-msg">💬 Friend’s message</span><span class="psy2-arr">→</span><span class="psy2-ic" id="psy2-hb-feel">🙂 Lift</span></div>' +
        '<div class="psy2-bars">' + STR.map(function (v, k) { return '<div class="psy2-col hidden" id="psy2-hb-p' + k + '"><i style="height:' + Math.round(v * 0.7) + 'px"></i><span>' + (k + 1) + '</span></div>'; }).join('') + '</div>' +
        '<div class="psy2-sm" id="psy2-hb-cap">Link strength after each pairing</div>', { w: 380, h: 214, cls: 'card gray hidden' }) +
      I('psy2-hb-op', 420, 40, '<div class="hd">Operant: learning from results</div>' +
        '<div class="psy2-op hidden" id="psy2-hb-o0"><span>Mei sends her report early</span><em>→ “Thanks, very clear!”</em><b class="green">More likely ↑</b></div>' +
        '<div class="psy2-op hidden" id="psy2-hb-o1"><span>She sends it late</span><em>→ Extra checks, a long meeting</em><b class="red">Less likely ↓</b></div>', { w: 360, h: 214, cls: 'card gray hidden' }) +
      I('psy2-hb-sc', 20, 266, '<div class="hd">Reward schedules</div>' +
        '<div class="psy2-srow hidden" id="psy2-hb-s0"><span>Every time</span>' + sched('psy2-hb-f', FIXED) + '</div>' +
        '<div class="psy2-srow hidden" id="psy2-hb-s1"><span>Unpredictable</span>' + sched('psy2-hb-v', VAR) + '</div>', { w: 380, h: 120, cls: 'card gray hidden' }) +
      I('psy2-hb-lp', 420, 266, '<div class="hd">The habit loop</div><div class="psy2-loop">' +
        '<span class="psy2-ln blue" id="psy2-hb-l0">After lunch</span><span class="psy2-arr">→</span>' +
        '<span class="psy2-ln red" id="psy2-hb-l1">Scroll phone</span><span class="psy2-arr">→</span>' +
        '<span class="psy2-ln green" id="psy2-hb-l2">A break</span></div><div class="psy2-back">↺ Repeat daily, it gets automatic</div>', { w: 360, h: 120, cls: 'card gray hidden' }) +
      moral('psy2-hb-moral', 'Keep the cue, swap the routine, keep a reward'),
    steps: [
      { line: hbAt('# How Habits Form', 'We learn from links and from consequences'), say: 'Much of what we do every day was <b>learned</b>: from links between things, and from what happened after we acted.', run: function (a) {
        a.show('psy2-hb-cl psy2-hb-op'); a.add('psy2-hb-plus psy2-hb-msg psy2-hb-feel', 'dim');
      }, wait: 3200 },
      { line: hbAt('# Classical conditioning', '- A neutral cue is paired with something that matters'), say: 'A phone <b>chime</b> means nothing at first. But it keeps arriving with a friend’s message, which lifts your mood.', run: function (a) {
        a.rm('psy2-hb-plus psy2-hb-msg psy2-hb-feel', 'dim'); a.flash('psy2-hb-cue psy2-hb-msg');
      }, wait: 3400 },
      { line: hbAt('- After pairings, the cue alone triggers the response'), say: fm('With each pairing the link grows: {0}% after one, <b>{1}%</b> after {2} (an illustrative curve).', STR[0], STR[PAIRS - 1], PAIRS), run: function (a) {
        range(PAIRS).forEach(function (k) { a.later(220 * k, function () { a.show('psy2-hb-p' + k); }); });
      }, wait: 3600 },
      { line: hbAt('- After pairings, the cue alone triggers the response'), say: 'Now the <b>chime alone</b> gives the lift, even before you read anything. Pavlov showed this with dogs and a sound.', run: function (a) {
        a.add('psy2-hb-plus psy2-hb-msg', 'dim'); a.flash('psy2-hb-cue psy2-hb-feel');
        a.text('psy2-hb-cap', 'Now the cue alone brings the feeling');
      }, wait: 3600 },
      { line: hbAt('# Operant conditioning', '- Behaviour followed by a reward becomes more likely'), say: '<b>Operant</b> learning: Mei sends her report early and gets thanked. That behaviour becomes <b>more likely</b>.', run: function (a) {
        a.show('psy2-hb-o0'); a.flash('psy2-hb-o0');
      }, wait: 3400 },
      { line: hbAt('- Behaviour followed by a cost becomes less likely'), say: 'Sending it late brings extra checks and a long meeting. That becomes <b>less likely</b>.', run: function (a) {
        a.show('psy2-hb-o1'); a.flash('psy2-hb-o1');
      }, wait: 3400 },
      { line: hbAt('# Reward schedules', '- Every time: learned fast, dropped fast', '- Unpredictable: the hardest habit to stop'), say: 'Rewards <b>every time</b> teach fast but stop working fast. <b>Unpredictable</b> rewards, like a social feed, build the stickiest habits.', run: function (a) {
        a.show('psy2-hb-sc psy2-hb-s0'); a.later(700, function () { a.show('psy2-hb-s1'); a.flash('psy2-hb-s1'); });
      }, wait: 4000 },
      { line: hbAt('# The habit loop', '- Cue → routine → reward'), say: 'A habit is a loop: a <b>cue</b> (after lunch), a <b>routine</b> (scroll the phone), a <b>reward</b> (a break).', run: function (a) {
        a.show('psy2-hb-lp'); a.flash('psy2-hb-l0 psy2-hb-l1 psy2-hb-l2');
      }, wait: 3600 },
      { line: hbAt('- To change a habit, keep the cue, swap the routine'), say: 'To change it, keep the cue and the reward, and <b>swap the routine</b>: after lunch, a 10-minute walk.', run: function (a) {
        a.set('psy2-hb-l1', '10-min walk'); tone(a, 'psy2-hb-l1', 'green');
      }, wait: 3600 },
      { say: 'Keep the <b>cue</b>, swap the <b>routine</b>, keep a <b>reward</b>.', run: function (a) {
        a.show('psy2-hb-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Emotion and Stress ======================= */
  var esCode = [
    '# Emotion and Stress',
    'Feelings depend on how we read events',
    '',
    '# Appraisal',
    '- Event → appraisal → feeling → action',
    '- The same event can feel like a threat or a challenge',
    '',
    '# The stress response',
    '- The body gets ready: faster heart and breath',
    '- Hormones such as adrenaline and cortisol rise',
    '- Short bursts help; constant stress harms health',
    '',
    '# Regulating emotion',
    '- Reappraisal: change how you read the event',
    '- Suppression: hiding the feeling, costly over time',
    '',
    '# Recovery',
    '- Sleep, movement and talking to someone help',
    '- Lasting distress: talk to a doctor or counsellor'
  ];
  var esAt = finder(esCode, 'emotion-stress');
  var THREAT = ['“I’m in trouble.”', 'Anxious', 'Avoids, can’t focus'];
  var CHALL = ['“Maybe feedback on the launch.”', 'Alert, curious', 'Prepares notes'];
  /* illustrative heart rate (beats per minute) over 10 time points */
  var HR_SHORT = [70, 72, 95, 92, 84, 78, 74, 72, 71, 70], HR_LONG = [70, 72, 95, 92, 90, 89, 88, 89, 88, 88];
  var peak = Math.max.apply(null, HR_SHORT), endS = HR_SHORT[9], endL = HR_LONG[9];
  if (peak !== 95 || endS !== 70 || endL !== 88 || HR_SHORT.length !== HR_LONG.length) throw new Error('emotion-stress: data');
  var hx = function (k) { return (34 + k * 26).toFixed(0); }, hy = function (v) { return (112 - (v - 60) * 2.4).toFixed(1); };
  var hPath = function (arr) { return arr.map(function (v, k) { return (k ? 'L ' : 'M ') + hx(k) + ' ' + hy(v); }).join(' '); };
  var chain = function (p, arr, y, t) {
    return arr.map(function (txt, k) { return I(p + k, 236 + k * 184, y, txt, { w: 164, cls: 'card ' + t + ' psy2-step hidden' }); }).join('');
  };
  S.push({
    level: 'mid', id: 'emotion-stress', title: 'Emotion and Stress', pillar: 'Emotion', file: 'emotion-stress.md',
    tag: 'How you <b>read</b> an event shapes the feeling, and the body’s stress response is built for short bursts.',
    code: esCode.join('\n'),
    html:
      svg(wire('psy2-es-w0', 'M 198 74 L 232 60') + wire('psy2-es-w1', 'M 198 104 L 232 130')) +
      I('psy2-es-ev', 20, 52, '<div class="hd">Event</div><div class="psy2-sm">Nana’s manager: “Can we talk at 5 pm?”</div>', { w: 176, cls: 'card gray hidden' }) +
      chain('psy2-es-t', THREAT, 36, 'red') + chain('psy2-es-c', CHALL, 110, 'green') +
      I('psy2-es-hr', 20, 192, '<div class="hd">Heart rate (illustrative)</div><svg class="psy2-hrs" viewBox="0 0 380 130" aria-hidden="true">' +
        '<path class="psy2-ax" d="M30 112 L360 112"/><text x="26" y="' + hy(95) + '" text-anchor="end">95</text><text x="26" y="' + hy(70) + '" text-anchor="end">70</text>' +
        '<path id="psy2-es-h0" class="wire psy2-hg" pathLength="1" d="' + hPath(HR_SHORT) + '"/>' +
        '<path id="psy2-es-h1" class="wire psy2-hr" pathLength="1" d="' + hPath(HR_LONG) + '"/>' +
        '<text id="psy2-es-ho" class="psy2-tho hidden" x="140" y="20">' + 'Adrenaline, cortisol ↑' + '</text>' +
        '<text id="psy2-es-k0" class="psy2-tg hidden" x="' + (+hx(9) + 8) + '" y="' + (+hy(endS) + 4) + '">' + fm('Short: {0}', endS) + '</text>' +
        '<text id="psy2-es-k1" class="psy2-tr hidden" x="' + (+hx(9) + 8) + '" y="' + (+hy(endL) + 4) + '">' + fm('Constant: {0}', endL) + '</text>' +
        '</svg>', { w: 380, h: 190, cls: 'card gray hidden' }) +
      I('psy2-es-rg', 420, 192, '<div class="hd">Regulating emotion</div>' +
        '<div class="psy2-rg hidden" id="psy2-es-r0"><b class="green">Reappraisal</b><span>Reread the event: “It might be good news.”</span></div>' +
        '<div class="psy2-rg hidden" id="psy2-es-r1"><b class="red">Suppression</b><span>Smile, hide it: the body stays tense</span></div>' +
        '<div class="psy2-rg hidden" id="psy2-es-r2"><b class="blue">Recovery</b><span>Sleep, a walk, talk to a friend</span></div>' +
        '<div class="psy2-note hidden" id="psy2-es-r3">Lasting distress? See a doctor or counsellor.</div>', { w: 360, h: 190, cls: 'card gray hidden' }) +
      moral('psy2-es-moral', 'Reread the event, and give the body time to recover'),
    steps: [
      { line: esAt('# Emotion and Stress', 'Feelings depend on how we read events'), say: 'Nana gets a short message from her manager: “Can we talk at 5 pm?” Nothing else.', run: function (a) {
        a.show('psy2-es-ev'); a.flash('psy2-es-ev');
      }, wait: 3200 },
      { line: esAt('# Appraisal', '- Event → appraisal → feeling → action'), say: 'The feeling does not come from the event itself but from her <b>appraisal</b>: “I’m in trouble.” Then anxiety, then avoidance.', run: function (a) {
        a.draw('psy2-es-w0'); range(3).forEach(function (k) { a.later(400 * k, function () { a.show('psy2-es-t' + k); }); });
      }, wait: 3800 },
      { line: esAt('- The same event can feel like a threat or a challenge'), say: 'Read as a <b>challenge</b> (“maybe feedback on the launch”), the same message brings alert curiosity and preparation.', run: function (a) {
        a.draw('psy2-es-w1'); range(3).forEach(function (k) { a.later(400 * k, function () { a.show('psy2-es-c' + k); }); });
      }, wait: 3800 },
      { line: esAt('# The stress response', '- The body gets ready: faster heart and breath'), say: fm('The body gets ready either way: the heart speeds up, here from 70 to <b>{0}</b> beats a minute.', peak), run: function (a) {
        a.show('psy2-es-hr'); a.draw('psy2-es-h0');
      }, wait: 3600 },
      { line: esAt('- Hormones such as adrenaline and cortisol rise'), say: 'Stress hormones such as <b>adrenaline</b> and <b>cortisol</b> rise, moving energy to muscles and focus.', run: function (a) {
        a.show('psy2-es-ho'); a.flash('psy2-es-ho');
      }, wait: 3400 },
      { line: esAt('- Short bursts help; constant stress harms health'), say: fm('A short burst settles back to {0}: useful. When stress never stops, the body stays near {1}, and over months that harms health.', endS, endL), run: function (a) {
        a.show('psy2-es-k0'); a.draw('psy2-es-h1'); a.later(800, function () { a.show('psy2-es-k1'); });
      }, wait: 4000 },
      { line: esAt('# Regulating emotion', '- Reappraisal: change how you read the event'), say: '<b>Reappraisal</b> means rereading the event. Nana thinks of other reasons for the talk, and the threat path turns calmer.', run: function (a) {
        a.show('psy2-es-rg psy2-es-r0'); tone(a, 'psy2-es-t0 psy2-es-t1 psy2-es-t2', 'amber');
        a.set('psy2-es-t1', 'Uneasy, but OK');
      }, wait: 3800 },
      { line: esAt('- Suppression: hiding the feeling, costly over time'), say: '<b>Suppression</b>, hiding the feeling behind a smile, leaves the body tense and tends to cost more over time.', run: function (a) {
        a.show('psy2-es-r1'); a.flash('psy2-es-r1');
      }, wait: 3600 },
      { line: esAt('# Recovery', '- Sleep, movement and talking to someone help', '- Lasting distress: talk to a doctor or counsellor'), say: 'Recovery matters: sleep, movement, talking to someone. If distress lasts, talk to a <b>doctor or counsellor</b>.', run: function (a) {
        a.show('psy2-es-r2 psy2-es-r3');
      }, wait: 3600 },
      { say: '<b>Reread</b> the event, and give the body time to <b>recover</b>.', run: function (a) {
        a.show('psy2-es-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'motivation': {
      facts: [['Intrinsic motivation', 'Doing something because it is interesting or satisfying in itself'], ['Extrinsic motivation', 'Doing something for an outside result: pay, grades, approval, avoiding a cost'], ['Self-determination theory', 'Deci and Ryan: autonomy, competence and relatedness support lasting motivation'], ['Overjustification effect', 'An expected reward for a liked task can reduce interest in it later'], ['Yerkes–Dodson pattern', 'Performance rises with arousal up to a point, then falls; the best level is lower for complex tasks']],
      pitfalls: ['Using only bonuses and targets for creative work.', 'Micromanaging how a task is done, which removes autonomy.', 'Giving vague praise (“great job”) instead of specific feedback on progress.'],
      uses: ['Managers setting the goal and letting the team choose the method.', 'Learning plans with small, visible milestones.', 'Pairing, mentoring and team rituals that build connection.'],
      interview: [{ q: 'A strong engineer seems disengaged. What would you look at first?', a: 'I would check the three needs: does she have a say in how she works (autonomy), is she learning and getting feedback (competence), and does she feel part of the team (relatedness)? Then agree one concrete change for each gap rather than offering only a bonus.' }]
    },
    'habits': {
      facts: [['Classical conditioning', 'Learning that a neutral cue predicts something meaningful (Pavlov)'], ['Operant conditioning', 'Learning from consequences: rewarded behaviour increases (Skinner)'], ['Reinforcement', 'Anything that makes a behaviour more likely to happen again'], ['Variable-ratio schedule', 'Rewards after an unpredictable number of actions; very resistant to stopping'], ['Extinction', 'A learned response fades when the reward or link stops']],
      pitfalls: ['Trying to remove a habit by willpower alone, without changing the cue or routine.', 'Rewarding the wrong behaviour by accident, for example only noticing people when things go wrong.', 'Punishing mistakes so hard that people hide them instead of fixing them.'],
      uses: ['Product design: clear cues and quick rewards for helpful actions (used ethically).', 'Personal habits: tie a new routine to an existing cue (“after I make coffee, I plan my day”).', 'Teams: recognise the behaviour you want soon after it happens.'],
      interview: [{ q: 'Why are social media feeds so hard to stop checking?', a: 'They give unpredictable rewards: sometimes a check shows something interesting, often not. Variable schedules build very persistent habits because any next check might pay off.' }]
    },
    'emotion-stress': {
      facts: [['Appraisal', 'Your judgement of what an event means for you; it shapes the emotion'], ['Stress response', 'The sympathetic nervous system prepares the body to act: heart rate, breathing, alertness'], ['Cortisol', 'A stress hormone that helps mobilise energy; long-term high levels are linked to health problems'], ['Reappraisal', 'Changing how you interpret a situation to change how you feel'], ['Suppression', 'Hiding the outward signs of a feeling; it often leaves the inner stress unchanged']],
      pitfalls: ['Telling someone “just calm down”, which ignores their appraisal.', 'Treating constant overload as normal until health suffers.', 'Using this lesson to diagnose yourself or others: it is general education only.'],
      uses: ['Managers giving context with meeting invites (“quick chat about the launch, good news”).', 'Pre-presentation nerves reframed as energy.', 'Team norms that protect rest and recovery after crunch periods.'],
      interview: [{ q: 'How can a team lead reduce needless stress in a team?', a: 'Remove ambiguity that invites threat appraisals (give context with requests), keep workloads sustainable, encourage recovery after peaks, and make it normal to ask for support. For lasting distress, point people to professional help.' }]
    }
  });
})();
