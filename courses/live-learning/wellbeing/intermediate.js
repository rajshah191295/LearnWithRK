/* Mindfulness & Wellbeing track — Intermediate lessons (level 'mid'): a simple mindfulness practice,
 * noticing & reframing thoughts, movement & energy. General education, not medical advice.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a looked-up line is missing,
 * so notes and steps cannot drift apart). People are simple schematic SVG figures; moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding), so a deep
 * link lands on the same picture as live playback. Numbers on stage come from fixed data below, with
 * checks that throw if they drift. CSS: intermediate.css (wb2-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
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

  /* ---- a person: head, body, open or closed eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="wb2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="wb2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="wb2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="wb2-eye" cx="27" cy="18.5" r="1.8"/><circle class="wb2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="wb2-shut" d="M24.5 18.5 Q27 20.5 29.5 18.5"/><path class="wb2-shut" d="M34.5 18.5 Q37 20.5 39.5 18.5"/>' +
    '<path class="wb2-mo wb2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="wb2-mo wb2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="wb2-mo wb2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'wb2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'wb2-hap wb2-sad'); if (m) a.add(id, 'wb2-' + m); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. A Simple Mindfulness Practice ======================= */
  var mpCode = [
    '# A Simple Mindfulness Practice',
    'Mindfulness: paying attention to the present,',
    '  on purpose, without judging it',
    '(Jon Kabat-Zinn’s MBSR course made it widely known)',
    '',
    '# Set up (1 minute)',
    '- Sit comfortably, back upright, not stiff',
    '- Set a timer: 5 minutes is enough to start',
    '- Pick an anchor: the breath at nose or belly',
    '',
    '# The loop',
    '1 Anchor: rest attention on the breath',
    '2 Wander: the mind drifts (this is normal)',
    '3 Notice: “ah, thinking”',
    '4 Return: gently back to the breath',
    '',
    '# Each return is one rep',
    '- Like a muscle: noticing IS the practice',
    '- A “busy” session = many reps, not a failure',
    '',
    '# Be kind to yourself',
    '- “I’m bad at this” is just another thought',
    '- Label it and return, no scolding',
    '',
    '# Make it stick',
    '- Same time each day (e.g. after morning coffee)',
    '- Informal practice: one mindful cup or walk',
    '- If it stirs up distress, stop and seek support',
    '(general education, not medical advice)'
  ];
  var mpAt = finder(mpCode, 'mindfulness-practice');
  /* a 5-minute session: the mind wanders 4 times; each return is one rep */
  var SESSION = 300, WANDER = [40, 95, 170, 240];
  if (WANDER.length !== 4 || WANDER.some(function (t, k) { return t <= 0 || t >= SESSION || (k && t <= WANDER[k - 1]); }))
    throw new Error('mindfulness-practice: data');
  var fmt = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  var LOOP = [['Anchor', 'breath', 'blue'], ['Wander', 'drift', 'amber'], ['Notice', '“thinking”', 'purple'], ['Return', 'gently', 'green']];
  var mpLoop = function (a, k) { for (var j = 0; j < LOOP.length; j++) a.rm('wb2-mp-l' + j, 'wb2-on'); if (k >= 0) a.add('wb2-mp-l' + k, 'wb2-on'); };
  var mpTime = function (a, t) {
    a.css('wb2-mp-fill', 'width', (t / SESSION * 100) + '%');
    a.text('wb2-mp-tm', '⏱ ' + fmt(t) + ' / ' + fmt(SESSION) + (t === SESSION ? ' ✓' : '') + ' · anchor: breath');
  };
  var mpThink = function (a, html) { a.show('wb2-mp-d1 wb2-mp-d2'); talk(a, 'wb2-mp-th', '<i class="wb2-btag">thought</i>' + html); };
  S.push({
    level: 'mid', id: 'mindfulness-practice', title: 'A Simple Mindfulness Practice', pillar: 'Mindfulness', file: 'mindfulness-practice.md',
    tag: 'Anchor, wander, notice, return: every time you bring attention back is <b>one rep</b>.',
    code: mpCode.join('\n'),
    html:
      I('wb2-mp-tm', 20, 44, '', { cls: 'chip blue big wb2-timer hidden' }) +
      I('wb2-mp-ring', 130, 110, '', { w: 180, h: 180, cls: 'wb2-ring blue hidden' }) +
      fig('wb2-mp-asha', 188, 168, 'Asha', 'practising', 'blue hidden') +
      I('wb2-mp-d1', 256, 150, '', { w: 12, h: 12, cls: 'wb2-dot purple hidden' }) +
      I('wb2-mp-d2', 246, 166, '', { w: 8, h: 8, cls: 'wb2-dot purple hidden' }) +
      I('wb2-mp-th', 270, 96, '', { w: 196, cls: 'wb2-bub wb2-th purple hidden' }) +
      I('wb2-mp-tag', 312, 168, '', { cls: 'wb2-tag purple hidden' }) +
      I('wb2-mp-tl', 20, 312, '<div class="hd">one 5-minute session</div>' +
        '<div class="wb2-tl"><span class="wb2-tlf" id="wb2-mp-fill" style="width:0%"></span>' +
        WANDER.map(function (t, k) {
          return '<span class="wb2-mk amber hidden" id="wb2-mp-m' + k + '" style="left:' + (t / SESSION * 100) + '%">' + (k + 1) + '</span>';
        }).join('') + '</div>' +
        '<div class="wb2-tls"><span>0:00</span><span>wander → notice → return</span><span>' + fmt(SESSION) + '</span></div>',
        { w: 440, cls: 'card blue hidden' }) +
      I('wb2-mp-loop', 490, 46, '<div class="hd">the practice loop</div>' + LOOP.map(function (l, k) {
        return '<div class="wb2-row ' + l[2] + '" id="wb2-mp-l' + k + '"><i>' + (k + 1) + '</i><b>' + l[0] + '</b><small>' + l[1] + '</small></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('wb2-mp-reps', 490, 248, '<div class="hd">returns = reps</div><div class="wb2-kv"><b class="wb2-big green" id="wb2-mp-rn">0</b>' +
        '<span>each return strengthens attention</span></div>', { w: 290, cls: 'card green hidden' }) +
      I('wb2-mp-tips', 490, 336, '<div class="row"><span class="chip blue">same time daily</span><span class="chip green">one mindful cup</span></div>' +
        '<div class="row"><span class="chip amber">distress? stop · seek support</span></div>', { w: 290, cls: 'hidden' }) +
      moral('wb2-mp-moral', 'The mind will wander. Noticing and coming back is the practice.'),
    steps: [
      { line: mpAt('Mindfulness: paying', 'on purpose', '(Jon Kabat'), say: '<b>Mindfulness</b> means paying attention to the present moment, on purpose, <b>without judging</b> it.', run: function (a) {
        a.show('wb2-mp-asha wb2-mp-ring wb2-mp-loop'); mpLoop(a, -1);
      }, wait: 3000 },
      { line: mpAt('# Set up', '- Sit comfortably', '- Set a timer', '- Pick an anchor'), say: 'Asha sits comfortably, sets a <b>5-minute</b> timer and picks an <b>anchor</b>: the feeling of the breath.', run: function (a) {
        a.show('wb2-mp-tm wb2-mp-tl'); mpTime(a, 0); a.add('wb2-mp-asha', 'wb2-calm');
      }, wait: 3200 },
      { line: mpAt('1 Anchor'), say: 'She rests attention on the breath: in… and out. No need to change it, just <b>feel</b> it.', run: function (a) {
        a.add('wb2-mp-ring', 'wb2-br'); a.rm('wb2-mp-ring', 'wb2-dim'); mpLoop(a, 0); mpTime(a, 20);
      }, wait: 3400 },
      { line: mpAt('2 Wander'), say: 'At 0:40 the mind <b>wanders</b> to an email. This is what minds do; it is not a mistake.', run: function (a) {
        mpThink(a, 'Did I reply to Ken’s email?');
        a.rm('wb2-mp-ring', 'wb2-br'); a.add('wb2-mp-ring', 'wb2-dim'); mpLoop(a, 1); mpTime(a, WANDER[0]);
        a.show('wb2-mp-m0'); tone(a, 'wb2-mp-m0', 'amber');
      }, wait: 3400 },
      { line: mpAt('3 Notice'), say: 'She <b>notices</b> and gives it a soft label: “ah, <b>thinking</b>”.', run: function (a) {
        a.text('wb2-mp-tag', 'thinking'); tone(a, 'wb2-mp-tag', 'purple'); a.show('wb2-mp-tag'); a.flash('wb2-mp-tag'); mpLoop(a, 2);
      }, wait: 3000 },
      { line: mpAt('4 Return', '# Each return is one rep'), say: 'Then she <b>returns</b> gently to the breath. That return is <b>one rep</b>, like lifting a weight once.', run: function (a) {
        a.hide('wb2-mp-th wb2-mp-d1 wb2-mp-d2 wb2-mp-tag');
        a.add('wb2-mp-ring', 'wb2-br'); a.rm('wb2-mp-ring', 'wb2-dim'); mpLoop(a, 3);
        tone(a, 'wb2-mp-m0', 'green'); a.show('wb2-mp-reps'); a.set('wb2-mp-rn', '1');
      }, wait: 3400 },
      { line: mpAt('- Like a muscle', '- A “busy” session'), say: 'It happens again and again: <b>' + WANDER.length + ' wanders</b>, so <b>' + WANDER.length + ' reps</b>. A busy session is good training, not a failure.', run: function (a) {
        mpLoop(a, -1);
        WANDER.forEach(function (t, k) { a.later(250 * k, function () { a.show('wb2-mp-m' + k); tone(a, 'wb2-mp-m' + k, 'green'); }); });
        mpTime(a, SESSION); a.set('wb2-mp-rn', String(WANDER.length));
      }, wait: 3600 },
      { line: mpAt('# Be kind', '- “I’m bad at this”', '- Label it'), say: 'A common thought: “I’m <b>bad</b> at this.” That is just another thought. Label it and return, <b>kindly</b>.', run: function (a) {
        mpThink(a, 'I’m bad at this…');
        a.text('wb2-mp-tag', 'judging · a thought'); tone(a, 'wb2-mp-tag', 'amber'); a.show('wb2-mp-tag'); a.flash('wb2-mp-tag');
      }, wait: 3400 },
      { line: mpAt('# Make it stick', '- Same time each day', '- Informal practice', '- If it stirs up', '(general education'), say: 'Make it a habit: <b>same time</b> each day, plus informal moments. If practice stirs up distress, stop and <b>seek support</b>.', run: function (a) {
        a.hide('wb2-mp-th wb2-mp-d1 wb2-mp-d2 wb2-mp-tag'); a.show('wb2-mp-tips'); a.flash('wb2-mp-tips');
        a.rm('wb2-mp-asha', 'wb2-calm'); mood(a, 'wb2-mp-asha', 'hap');
      }, wait: 3600 },
      { say: 'The mind will wander. <b>Noticing and coming back</b> is the practice.', run: function (a) {
        a.show('wb2-mp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Noticing & Reframing Thoughts ======================= */
  var rfCode = [
    '# Noticing & Reframing Thoughts',
    'The ABC model (Albert Ellis; used in CBT):',
    'A  Activating event: what happened',
    'B  Belief: the thought about it',
    'C  Consequence: feeling and action',
    '(B, not A alone, drives much of C)',
    '',
    '# 1. Catch the automatic thought',
    '- Fast, believable, often extreme',
    '- Rate the feeling: 0–100',
    '',
    '# 2. Step back from it',
    '“I notice I’m having the thought that…”',
    '',
    '# 3. Name the thinking trap',
    '- Catastrophising: jump to the worst case',
    '- Mind-reading: assume what others think',
    '- (others: all-or-nothing, labelling)',
    '',
    '# 4. Check the evidence',
    '- What supports the thought?',
    '- What does not?',
    '',
    '# 5. A balanced thought',
    '- Realistic, not forced-positive',
    '- Re-rate the feeling',
    '',
    '# 6. Take one helpful action',
    '',
    '# When to get help',
    '- Low or anxious most days for 2+ weeks',
    '- Thoughts of harming yourself: get help now',
    '  (doctor, crisis line, emergency services)'
  ];
  var rfAt = finder(rfCode, 'reframing-thoughts');
  /* feeling intensity before and after reframing (0-100), and the evidence */
  var FEEL = [80, 40];
  var EV_FOR = ['Short message, no topic given'];
  var EV_AG = ['Last review was good', 'Mira often books quick chats', 'No warning signs or complaints'];
  if (FEEL[0] - FEEL[1] !== 40 || EV_FOR.length !== 1 || EV_AG.length !== 3) throw new Error('reframing-thoughts: data');
  var rfFeel = function (a, k, t) { a.css('wb2-rf-mi', 'width', FEEL[k] + '%'); a.set('wb2-rf-mv', FEEL[k] + ' / 100'); tone(a, 'wb2-rf-meter', t); };
  var abc = function (id, x, w, letter, name) {
    return I(id, x, 44, '<div class="hd">' + letter + ' · ' + name + '</div><div class="wb2-note" id="' + id + '-t">…</div>',
      { w: w, h: 106, cls: 'card wb2-abc gray hidden' });
  };
  S.push({
    level: 'mid', id: 'reframing-thoughts', title: 'Noticing & Reframing Thoughts', pillar: 'Thinking', file: 'reframing-thoughts.md',
    tag: 'Catch the <b>automatic thought</b>, check it against the evidence, and find a more <b>balanced</b> one.',
    code: rfCode.join('\n'),
    html:
      abc('wb2-rf-a', 20, 130, 'A', 'event') +
      I('wb2-rf-ar1', 151, 84, '→', { cls: 'label hidden' }) +
      abc('wb2-rf-b', 166, 146, 'B', 'thought') +
      I('wb2-rf-ar2', 313, 84, '→', { cls: 'label hidden' }) +
      abc('wb2-rf-c', 328, 132, 'C', 'feeling') +
      I('wb2-rf-traps', 20, 162, '<span class="chip red">catastrophising</span> <span class="chip red">mind-reading</span>', { w: 440, cls: 'hidden' }) +
      fig('wb2-rf-ravi', 40, 244, 'Ravi', 'developer', 'blue hidden') +
      I('wb2-rf-d1', 112, 238, '', { w: 8, h: 8, cls: 'wb2-dot red hidden' }) +
      I('wb2-rf-d2', 124, 224, '', { w: 12, h: 12, cls: 'wb2-dot red hidden' }) +
      I('wb2-rf-th', 140, 204, '', { w: 320, cls: 'wb2-bub wb2-th red hidden' }) +
      I('wb2-rf-say', 20, 196, '', { w: 300, cls: 'wb2-bub wb2-bl blue hidden' }) +
      I('wb2-rf-meter', 140, 300, '<div class="wb2-mv"><span>anxiety (self-rated)</span><b id="wb2-rf-mv">0 / 100</b></div>' +
        '<div class="wb2-meter"><i id="wb2-rf-mi" style="width:0%"></i></div>', { w: 320, cls: 'card red hidden' }) +
      I('wb2-rf-ev', 490, 46, '<div class="hd">check the evidence</div><div class="wb2-sub">supports the thought</div>' +
        EV_FOR.map(function (e, k) { return '<div class="wb2-row red wb2-ev" id="wb2-rf-f' + k + '"><i>+</i>' + e + '</div>'; }).join('') +
        '<div class="wb2-sub">does not support it</div>' +
        EV_AG.map(function (e, k) { return '<div class="wb2-row green wb2-ev hidden" id="wb2-rf-g' + k + '"><i>–</i>' + e + '</div>'; }).join(''),
        { w: 290, cls: 'card amber hidden' }) +
      I('wb2-rf-bal', 490, 292, '<div class="hd">balanced thought</div><div class="wb2-note">“It’s probably about the project. ' +
        'If it’s feedback, I can handle it and learn.”</div>', { w: 290, cls: 'card green hidden' }) +
      moral('wb2-rf-moral', 'Thoughts are guesses, not facts: check them, then act'),
    steps: [
      { line: rfAt('The ABC model', 'A  Activating', 'B  Belief', 'C  Consequence', '(B, not A'), say: 'The <b>ABC</b> model: an event (A) leads to a feeling (C) <b>through</b> the thought about it (B).', run: function (a) {
        a.show('wb2-rf-a wb2-rf-b wb2-rf-c wb2-rf-ar1 wb2-rf-ar2 wb2-rf-ravi');
        a.set('wb2-rf-a-t', 'Mira (manager): “Can we talk tomorrow?”'); tone(a, 'wb2-rf-a', 'blue');
      }, wait: 3400 },
      { line: rfAt('# 1. Catch', '- Fast, believable'), say: 'Ravi’s <b>automatic thought</b> arrives fast and feels true: “I’m in trouble.”', run: function (a) {
        a.show('wb2-rf-d1 wb2-rf-d2'); tone(a, 'wb2-rf-th', 'red');
        talk(a, 'wb2-rf-th', '<i class="wb2-btag">automatic thought</i>I’m in trouble. They’re going to let me go.');
        a.set('wb2-rf-b-t', 'I’m in trouble.'); tone(a, 'wb2-rf-b', 'red'); mood(a, 'wb2-rf-ravi', 'sad');
      }, wait: 3400 },
      { line: rfAt('C  Consequence', '- Rate the feeling'), say: 'The feeling follows: anxious, tight chest, hard to focus. He <b>rates</b> it: ' + FEEL[0] + ' out of 100.', run: function (a) {
        a.set('wb2-rf-c-t', 'anxious, tight chest, can’t focus'); tone(a, 'wb2-rf-c', 'red');
        a.show('wb2-rf-meter'); rfFeel(a, 0, 'red');
      }, wait: 3400 },
      { line: rfAt('# 2. Step back', '“I notice'), say: 'He <b>steps back</b>: “I notice I’m having the thought that…”. A thought is something he has, not a fact.', run: function (a) {
        tone(a, 'wb2-rf-th', 'gray');
        talk(a, 'wb2-rf-th', '<i class="wb2-btag">noticed</i>I notice I’m having the thought that I’m in trouble.');
      }, wait: 3400 },
      { line: rfAt('# 3. Name the thinking trap', '- Catastrophising', '- Mind-reading'), say: 'He names the <b>thinking traps</b>: jumping to the worst case, and guessing what Mira thinks.', run: function (a) {
        a.show('wb2-rf-traps'); a.flash('wb2-rf-traps');
      }, wait: 3200 },
      { line: rfAt('# 4. Check', '- What supports', '- What does not'), say: 'He <b>checks the evidence</b>: ' + EV_FOR.length + ' point for the thought, ' + EV_AG.length + ' against it.', run: function (a) {
        a.show('wb2-rf-ev');
        EV_AG.forEach(function (e, k) { a.later(400 + 350 * k, function () { a.show('wb2-rf-g' + k); }); });
      }, wait: 3600 },
      { line: rfAt('# 5. A balanced', '- Realistic, not forced'), say: 'A <b>balanced</b> thought: realistic, not forced-positive. It allows that it might be feedback.', run: function (a) {
        a.show('wb2-rf-bal'); a.flash('wb2-rf-bal');
        a.set('wb2-rf-b-t', 'Probably about the project.'); tone(a, 'wb2-rf-b', 'green');
        tone(a, 'wb2-rf-th', 'green'); talk(a, 'wb2-rf-th', '<i class="wb2-btag">balanced</i>It’s probably about the project. I can handle feedback.');
      }, wait: 3600 },
      { line: rfAt('- Re-rate'), say: 'He <b>re-rates</b> the feeling: ' + FEEL[0] + ' → ' + FEEL[1] + '. Still a little nervous, and that is fine.', run: function (a) {
        rfFeel(a, 1, 'amber'); mood(a, 'wb2-rf-ravi', null);
        a.set('wb2-rf-c-t', 'a bit nervous, can focus'); tone(a, 'wb2-rf-c', 'amber');
      }, wait: 3200 },
      { line: rfAt('# 6. Take one'), say: 'Then one <b>helpful action</b>: he asks what the meeting is about, so he can prepare.', run: function (a) {
        a.hide('wb2-rf-th wb2-rf-d1 wb2-rf-d2'); mood(a, 'wb2-rf-ravi', 'hap');
        talk(a, 'wb2-rf-say', '“Sure! What’s it about, so I can prepare?”');
      }, wait: 3200 },
      { line: rfAt('# When to get help', '- Low or anxious', '- Thoughts of harming', '(doctor'), say: 'This is a self-help skill, not therapy. If low or anxious mood lasts for <b>weeks</b>, talk to a doctor; thoughts of self-harm need help <b>now</b>.', run: function (a) {
        a.show('wb2-rf-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Movement & Energy ======================= */
  /* an example week (moderate minutes, Mon..Sun) and strength days, checked against the WHO range */
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var WEEK = [30, 20, 30, 0, 30, 40, 0], STRENGTH = [1, 5], ENERGY = [4, 7];
  var SNACKS = [10, 11, 12.5, 14, 15, 16], LUNCH = 2;
  var TOTAL = WEEK.reduce(function (s, m) { return s + m; }, 0);
  if (TOTAL !== 150 || TOTAL > 300 || STRENGTH.length < 2 || WEEK.length !== 7 || ENERGY[1] <= ENERGY[0]) throw new Error('movement-energy: data');
  var wk = function (from, to) {
    return '  ' + DAYS.slice(from, to).map(function (d, k) { return d + ' ' + WEEK[from + k]; }).join(' · ');
  };
  var meCode = [
    '# Movement & Energy',
    '- Long sitting: stiffness and energy dips',
    '- Short movement often lifts energy and mood',
    '',
    '# Movement snacks',
    '- Every 30–60 min: move for 2–5 min',
    '- Stand, stretch, take stairs, refill water',
    '- Walk after lunch (10 min)',
    '',
    '# The talk test (intensity)',
    '- Light: you could sing',
    '- Moderate: you can talk, not sing',
    '- Vigorous: only a few words',
    '',
    '# WHO guideline for adults (2020)',
    '- 150–300 min moderate per week',
    '  (or 75–150 min vigorous)',
    '- Muscle strengthening on 2+ days',
    '- Sit less; every bit of movement counts',
    '',
    '# Example week (minutes)',
    wk(0, 4),
    wk(4, 7) + ' = ' + TOTAL + ' min',
    '',
    '# Start small',
    '- Stack it on a habit: walk after lunch',
    '- Walking 1:1s, stand for calls',
    '',
    '# Safety first',
    '- Build up gradually',
    '- Ask a doctor first if you have a health',
    '  condition, pain, dizziness or are pregnant',
    '- Stop if you feel chest pain or faint'
  ];
  var meAt = finder(meCode, 'movement-energy');
  var BAT_IN = 86; /* inner height of the battery in px */
  var meBat = function (a, k, t) {
    a.css('wb2-me-batf', 'height', Math.round(BAT_IN * ENERGY[k] / 10) + 'px'); tone(a, 'wb2-me-batf', t);
    a.set('wb2-me-bv', ENERGY[k] + '/10'); tone(a, 'wb2-me-batl', t);
  };
  var hourPct = function (h) { return ((h - 9) / 8 * 100) + '%'; };
  var BAR_MAX = 40, BAR_PX = 86;
  S.push({
    level: 'mid', id: 'movement-energy', title: 'Movement & Energy', pillar: 'Body', file: 'movement-energy.md',
    tag: 'Short <b>movement snacks</b> through the day, and ' + TOTAL + '+ minutes a week, often lift energy and mood.',
    code: meCode.join('\n'),
    html:
      I('wb2-me-sit', 20, 44, '', { cls: 'chip gray hidden' }) +
      fig('wb2-me-lena', 50, 150, 'Lena', 'analyst', 'purple hidden') +
      I('wb2-me-bat', 164, 136, '<span class="wb2-batf gray" id="wb2-me-batf" style="height:0px"></span>', { w: 56, h: 100, cls: 'wb2-bat hidden' }) +
      I('wb2-me-batl', 132, 244, 'energy <b id="wb2-me-bv">–</b><br>self-rated', { w: 120, cls: 'wb2-batl gray hidden' }) +
      I('wb2-me-talk', 256, 44, '<div class="hd">the talk test</div>' +
        '<div class="wb2-row blue"><b>light</b><small>could sing</small></div>' +
        '<div class="wb2-row green"><b>moderate</b><small>talk, not sing</small></div>' +
        '<div class="wb2-row amber"><b>vigorous</b><small>a few words</small></div>', { w: 204, cls: 'card blue hidden' }) +
      I('wb2-me-idea', 256, 44, '<div class="hd">start small</div>' +
        '<div class="wb2-row green">walk after lunch</div><div class="wb2-row green">walking 1:1s</div>' +
        '<div class="wb2-row green">stand for calls</div>', { w: 204, cls: 'card green hidden' }) +
      I('wb2-me-safe', 256, 44, '<div class="hd">safety first</div><div class="wb2-note">Build up gradually. Ask a doctor first if you have a health ' +
        'condition, pain, dizziness or are pregnant. <b>Stop</b> if you feel chest pain or faint.</div>', { w: 204, cls: 'card red hidden' }) +
      I('wb2-me-day', 20, 300, '<div class="hd">a workday · movement snacks</div><div class="wb2-day">' +
        SNACKS.map(function (h, k) {
          return '<span class="wb2-snk hidden' + (k === LUNCH ? ' wb2-lunch' : '') + '" id="wb2-me-s' + k + '" style="left:' + hourPct(h) + '"></span>';
        }).join('') + '</div><div class="wb2-hrs">' +
        [9, 11, 13, 15, 17].map(function (h) { return '<span style="left:' + hourPct(h) + '">' + h + ':00</span>'; }).join('') + '</div>',
        { w: 440, cls: 'card green hidden' }) +
      I('wb2-me-week', 490, 46, '<div class="hd">example week · moderate minutes</div><div class="wb2-chart">' +
        WEEK.map(function (m, k) {
          return '<div class="wb2-col"><em>' + m + '</em><span class="wb2-bar" id="wb2-me-b' + k + '" style="height:0px"></span></div>';
        }).join('') + '</div><div class="wb2-days">' + DAYS.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
        '<div class="wb2-str">' + DAYS.map(function (d, k) {
          return '<span>' + (STRENGTH.indexOf(k) !== -1 ? '<b class="hidden" id="wb2-me-st' + k + '">S</b>' : '') + '</span>';
        }).join('') + '</div>' +
        '<div class="wb2-tot"><span>total</span><b class="green" id="wb2-me-tot">0 min</b></div>', { w: 290, cls: 'card green hidden' }) +
      I('wb2-me-who', 490, 296, '<div class="hd">WHO guideline · adults</div>' +
        '<div class="wb2-row green"><b>150–300</b>min moderate / week</div>' +
        '<div class="wb2-row purple"><b>2+ days</b>muscle strengthening</div>', { w: 290, cls: 'card gray hidden' }) +
      moral('wb2-me-moral', 'Move a little, often: energy tends to follow'),
    steps: [
      { line: meAt('# Movement & Energy', '- Long sitting'), say: 'Lena has sat for over two hours. She feels <b>stiff</b> and her energy dips: about ' + ENERGY[0] + ' out of 10.', run: function (a) {
        a.show('wb2-me-sit wb2-me-lena wb2-me-bat wb2-me-batl'); a.text('wb2-me-sit', '⏱ sitting 2 h 10 min'); tone(a, 'wb2-me-sit', 'gray');
        mood(a, 'wb2-me-lena', 'sad'); meBat(a, 0, 'amber');
      }, wait: 3200 },
      { line: meAt('- Short movement', '- Every 30–60 min', '- Stand, stretch'), say: 'She takes a <b>movement snack</b>: stands, stretches and walks for 3 minutes. Many people feel a lift: ' + ENERGY[1] + ' out of 10.', run: function (a) {
        a.set('wb2-me-sit', '🚶 moved 3 min'); tone(a, 'wb2-me-sit', 'green');
        mood(a, 'wb2-me-lena', 'hap'); meBat(a, 1, 'green');
      }, wait: 3400 },
      { line: meAt('# Movement snacks', '- Walk after lunch'), say: 'Spread through the day: a short move roughly <b>every hour</b>, plus a 10-minute walk after lunch.', run: function (a) {
        a.show('wb2-me-day');
        SNACKS.forEach(function (h, k) { a.later(200 * k, function () { a.show('wb2-me-s' + k); }); });
      }, wait: 3400 },
      { line: meAt('# The talk test', '- Light', '- Moderate', '- Vigorous'), say: 'How hard is “moderate”? Use the <b>talk test</b>: you can talk, but not sing.', run: function (a) {
        a.show('wb2-me-talk'); a.flash('wb2-me-talk');
      }, wait: 3200 },
      { line: meAt('# WHO guideline', '- 150–300 min', '(or 75–150', '- Sit less'), say: 'The <b>WHO</b> (2020) suggests 150–300 minutes of moderate activity a week for adults, and says every bit counts.', run: function (a) {
        a.show('wb2-me-who'); a.flash('wb2-me-who');
      }, wait: 3400 },
      { line: meAt('# Example week', 'Mon ', 'Fri '), say: 'Small pieces add up: ' + WEEK.join(' + ') + ' = <b>' + TOTAL + ' minutes</b>. Walking counts.', run: function (a) {
        a.show('wb2-me-week');
        a.later(300, function () {
          WEEK.forEach(function (m, k) { a.css('wb2-me-b' + k, 'height', Math.round(m / BAR_MAX * BAR_PX) + 'px'); });
          a.set('wb2-me-tot', TOTAL + ' min ✓');
        });
      }, wait: 3600 },
      { line: meAt('- Muscle strengthening'), say: 'Add <b>muscle strengthening</b> on 2 or more days: body-weight squats, a band, or carrying shopping.', run: function (a) {
        STRENGTH.forEach(function (d) { a.show('wb2-me-st' + d); a.flash('wb2-me-st' + d); });
      }, wait: 3200 },
      { line: meAt('# Start small', '- Stack it', '- Walking 1:1s'), say: 'Start <b>small</b> and attach movement to habits you already have.', run: function (a) {
        a.hide('wb2-me-talk wb2-me-safe'); a.show('wb2-me-idea'); a.flash('wb2-me-idea');
      }, wait: 3200 },
      { line: meAt('# Safety first', '- Build up', '- Ask a doctor', 'condition, pain', '- Stop if'), say: '<b>Safety first</b>: build up gradually, check with a doctor if you have a health condition, and stop if you feel unwell.', run: function (a) {
        a.hide('wb2-me-talk wb2-me-idea'); a.show('wb2-me-safe'); a.flash('wb2-me-safe');
      }, wait: 3600 },
      { line: meAt('- Sit less'), say: 'Move a little, <b>often</b>: energy tends to follow.', run: function (a) {
        a.show('wb2-me-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mindfulness-practice': {
      facts: [
        ['Definition', 'paying attention to the present moment, on purpose, without judging it'],
        ['MBSR', 'Mindfulness-Based Stress Reduction: an 8-week course developed by Jon Kabat-Zinn in 1979'],
        ['MBCT', 'Mindfulness-Based Cognitive Therapy: combines mindfulness with CBT; NICE in the UK recommends it to help prevent depression relapse'],
        ['Anchor', 'any steady object of attention: breath, sounds, the feet on the floor'],
        ['Formal vs informal', 'formal = a timed sit; informal = full attention on an everyday task (tea, a walk, washing up)'],
        ['Evidence', 'reviews find modest benefits for stress and anxiety on average; effects vary from person to person']
      ],
      pitfalls: [
        'Thinking the goal is an empty mind. The goal is noticing and returning.',
        'Scolding yourself for wandering: it builds tension, not attention.',
        'Long sessions too soon. Five steady minutes beats an occasional hour.',
        'Pushing through strong distress. Some people (e.g. after trauma) may need a trained teacher or therapist; open eyes or a sound anchor can feel safer.'
      ],
      uses: [
        'A one-minute reset before a meeting or a difficult email.',
        'Noticing tension early in a stressful day.',
        'Falling back to sleep without fighting your thoughts.',
        'A mindful first sip of coffee as a daily cue.'
      ],
      interview: [
        { q: 'A friend says “I can’t meditate, my mind never stops.” What do you tell them?', a: 'That is normal; minds wander. Each time they notice and come back is a rep, so a busy session is still practice. Start with 3–5 minutes.' },
        { q: 'When should someone stop a practice and get support?', a: 'If it brings up strong distress, flashbacks or panic. Stop, ground yourself (open eyes, feel your feet) and talk to a qualified professional.' }
      ]
    },
    'reframing-thoughts': {
      facts: [
        ['ABC model', 'Albert Ellis (REBT): Activating event → Belief → Consequence'],
        ['Cognitive therapy', 'Aaron Beck: automatic thoughts and “cognitive distortions” shape feelings; CBT builds on this'],
        ['Thought record', 'a CBT worksheet: situation, thought, feeling (0–100), evidence for/against, balanced thought, re-rate'],
        ['Common traps', 'catastrophising, mind-reading, all-or-nothing thinking, labelling, “should” statements'],
        ['Defusion', '“I notice I’m having the thought that…” creates distance from a thought (from ACT)'],
        ['Not a cure-all', 'self-help tools support wellbeing; they do not replace professional treatment']
      ],
      pitfalls: [
        'Forced positivity (“Everything is great!”): it rarely feels believable.',
        'Arguing with every thought all day. Use it for thoughts that are strong and sticky.',
        'Skipping the evidence step and jumping straight to a new thought.',
        'Using reframing to ignore a real problem that needs action.'
      ],
      uses: [
        'A vague message from a manager or client.',
        'Rumination after a mistake or a tough meeting.',
        'Pre-presentation nerves (“everyone will think I’m useless”).',
        'Noticing a pattern in your own thinking traps over weeks.'
      ],
      interview: [
        { q: 'What is the difference between a balanced thought and positive thinking?', a: 'A balanced thought fits the evidence, including the uncomfortable parts. Positive thinking can ignore evidence, so it often feels false and does not stick.' },
        { q: 'When is a thought record not enough?', a: 'When low mood or anxiety lasts weeks or affects daily life, or with any thoughts of self-harm. Then speak to a doctor or mental health professional, or a crisis line if urgent.' }
      ]
    },
    'movement-energy': {
      facts: [
        ['WHO 2020 (adults)', '150–300 min moderate or 75–150 min vigorous aerobic activity a week, or a mix'],
        ['Strength', 'muscle-strengthening activity on 2 or more days a week'],
        ['Sedentary time', 'WHO advises limiting it and replacing it with activity of any intensity'],
        ['Talk test', 'moderate: you can talk but not sing; vigorous: only a few words between breaths'],
        ['Older adults', 'the guideline adds balance training (falls prevention) on 3+ days'],
        ['Mood', 'many studies link regular activity with better mood and sleep']
      ],
      pitfalls: [
        'All or nothing: skipping the walk because there is no time for the gym.',
        'Doing too much too soon after a long break, then getting sore or injured.',
        'Ignoring warning signs such as chest pain, faintness or unusual breathlessness.',
        'Making it a punishment. Pick activities you can enjoy and repeat.'
      ],
      uses: [
        'A 3-minute move every hour on long desk days.',
        'Walking one-to-ones instead of a meeting room.',
        'A 10-minute walk after lunch to soften the afternoon dip.',
        'Two short strength sessions at home each week.'
      ],
      interview: [
        { q: 'Someone has 15 minutes a day. Can they meet the guideline?', a: 'Yes: 15 minutes × 7 days = 105, so add a couple of longer walks or use vigorous minutes (which count double). Every bit counts.' },
        { q: 'Who should check with a doctor before starting?', a: 'People with heart or other health conditions, pain, dizziness, pregnancy, or who have been inactive for a long time. Build up gradually either way.' }
      ]
    }
  });
})();
