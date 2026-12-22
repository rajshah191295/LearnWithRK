/* Human Philosophy — core lessons as looping, step-synced animations.
 * Stage is 800 x 450 px. The right panel shows plain-language NOTES (lang: 'notes');
 * a step's `line` is the 0-indexed notes line it highlights.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on exactly the picture live playback shows. Styles: track.css (ph-*).
 * Quotes are limited to well-attested lines, each with its source. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, list) { return list.map(function (k) { return pre + k; }).join(' '); };
  var off = function (a, s) { a.add(s, 'ph-off'); };
  var on = function (a, s) { a.rm(s, 'ph-off'); };

  /* stick figure (viewBox 40 x 90). ph-a1 = arms down, ph-a2 = one arm raised (toggle with .ph-alt) */
  var FIG = function (beard) {
    return '<svg viewBox="0 0 40 90" aria-hidden="true">' +
      '<path class="ph-limb" d="M20 23 V56 M20 56 L10 86 M20 56 L30 86"/>' +
      '<path class="ph-limb ph-a1" d="M20 33 L8 51 M20 33 L32 51"/>' +
      '<path class="ph-limb ph-a2" d="M20 33 L8 51 M20 33 L37 22"/>' +
      '<circle class="ph-head" cx="20" cy="12" r="10"/>' +
      (beard ? '<path class="ph-beard" d="M12 15 Q20 31 28 15 Q20 20 12 15 Z"/>' : '') +
      '<path class="ph-smile" d="M15.5 11.5 Q20 15.5 24.5 11.5"/><path class="ph-frown" d="M15.5 14.5 Q20 10.5 24.5 14.5"/></svg>';
  };
  var fig = function (id, x, y, w, cls, beard) { return I(id, x, y, FIG(beard), { w: w, h: Math.round(w * 90 / 40), cls: 'ph-fig ' + (cls || 'gray') }); };
  var bub = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'ph-bub ' + (cls || 'gray') + ' hidden' }); };
  var lab = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'ph-lab ' + (cls || '') }); };
  var ttl = function (id, x, y, html, cls) { return I(id, x, y, html, { cls: 'ph-ttl ' + (cls || '') }); };
  var quote = function (id, x, y, w, q, src, cls) { return I(id, x, y, '<q>' + q + '</q><small>' + src + '</small>', { w: w, cls: 'ph-quote ' + (cls || 'purple') + ' hidden' }); };
  var meter = function (id, x, y, w, label, pct, val, cls) {
    return I(id, x, y, '<span class="ph-ml">' + label + '</span><span><i id="' + id + '-i" style="width:' + pct + '%"></i></span><em id="' + id + '-v">' + val + '</em>', { w: w, cls: 'ph-meter ' + (cls || 'amber') });
  };
  var setMeter = function (a, id, pct, val, t) { a.css(id + '-i', 'width', pct + '%'); a.set(id + '-v', val); if (t) tone(a, id, t); };

  var S = [];

  /* ======================= 1. The Socratic Method ======================= */
  var claim = function (id, x, n, text) {
    return I(id, x, 22, '<small>Definition ' + n + '</small><b>' + text + '</b><span class="ph-st" id="' + id + '-st">on trial</span>', { w: 340, cls: 'card ph-claim amber hidden' });
  };

  S.push({
    id: 'socratic-method', title: 'The Socratic Method', pillar: 'Questioning', file: 'socratic-method.md',
    tag: 'Socrates taught by <b>asking</b>: draw out a definition, test it with examples, and follow the argument — even into honest confusion.',
    code: [
      '# The Socratic method (elenchus)',
      'Socrates (c. 470–399 BCE), Athens',
      '- wrote nothing; we know him through Plato',
      '',
      '# The pattern',
      '1. Ask for a definition: “What is courage?”',
      '2. Take the answer seriously',
      '3. Test it against an example',
      '4. Revise the definition, test again',
      '5. Aporia: “I no longer know”',
      '',
      '# Example (Plato’s Laches)',
      'Laches: courage = standing firm in battle',
      'Socrates: some armies win by retreating',
      'Laches: courage = endurance of the soul',
      'Socrates: is foolish endurance courage?',
      '',
      '# Why it matters',
      'False certainty blocks learning',
      '“The unexamined life is not worth living”',
      '(Plato, Apology 38a)'
    ].join('\n'),
    html: claim('sm-c1', 40, 1, 'Courage = standing firm in battle') +
      claim('sm-c2', 420, 2, 'Courage = endurance of the soul') +
      bub('sm-qs', 60, 146, 320, '', 'blue') +
      bub('sm-qa', 420, 146, 320, '', 'amber ph-tr') +
      I('sm-q1', 96, 200, '?', { w: 30, cls: 'ph-q blue hidden' }) +
      I('sm-q2', 705, 200, '?', { w: 30, cls: 'ph-q hidden' }) +
      fig('sm-soc', 82, 238, 44, 'blue', true) +
      fig('sm-lac', 682, 238, 44, 'amber') +
      lab('sm-ls', 54, 342, 100, 'Socrates', 'blue') +
      lab('sm-ll', 654, 342, 100, 'Laches, a general', 'amber') +
      meter('sm-m', 214, 272, 372, 'Laches’ certainty', 0, '–') +
      quote('sm-qt', 214, 300, 372, 'The unexamined life is not worth living.', 'Socrates in Plato’s <i>Apology</i> (38a)', 'blue') +
      moral(398, 'Questioning a belief is where real understanding starts'),
    steps: [
      { line: [0, 1, 2, 5], say: 'Socrates did not lecture. He asked a simple-sounding question: <b>“What is courage?”</b>', run: function (a) {
        a.set('sm-qs', 'What is <b>courage</b>? Tell me what it is.'); a.show('sm-qs');
      }, wait: 2600 },
      { line: [6, 11, 12], say: 'The general Laches answers with confidence: courage is <b>standing firm in battle</b>.', run: function (a) {
        a.hide('sm-qs');
        a.set('sm-qa', 'Easy: a brave man <b>holds his post</b> and does not run away.'); a.show('sm-qa');
        a.show('sm-c1'); setMeter(a, 'sm-m', 90, '90%', 'amber');
      }, wait: 2800 },
      { line: [7, 13], say: 'A <b>counter-example</b>: some soldiers win by retreating and then turning to fight. Are they not brave?', run: function (a) {
        a.hide('sm-qa');
        a.set('sm-qs', 'Some armies win by <b>retreating</b>, then turning to fight. Not brave?'); a.show('sm-qs');
        a.later(700, function () {
          a.add('sm-c1', 'ph-struck'); tone(a, 'sm-c1', 'red'); a.set('sm-c1-st', '✗ fails a counter-example');
          setMeter(a, 'sm-m', 55, '55%');
        });
      }, wait: 3000 },
      { line: [8, 14], say: 'Laches <b>revises</b>: then courage must be a kind of <b>endurance of the soul</b>.', run: function (a) {
        a.hide('sm-qs');
        a.set('sm-qa', 'Then courage is a sort of <b>endurance</b> of the soul.'); a.show('sm-qa');
        a.show('sm-c2'); setMeter(a, 'sm-m', 70, '70%');
      }, wait: 2800 },
      { line: [7, 15], say: 'Test it again: <b>foolish</b>, reckless endurance can be harmful — and courage is meant to be something fine.', run: function (a) {
        a.hide('sm-qa');
        a.set('sm-qs', 'Is <b>foolish</b> endurance courage? Surely courage is something fine.'); a.show('sm-qs');
        a.later(700, function () {
          a.add('sm-c2', 'ph-struck'); tone(a, 'sm-c2', 'red'); a.set('sm-c2-st', '✗ fails a counter-example');
          setMeter(a, 'sm-m', 25, '25%', 'red');
        });
      }, wait: 3000 },
      { line: 9, say: '<b>Aporia</b>: both definitions failed. They end puzzled — “we have not found what courage is.”', run: function (a) {
        a.hide('sm-qs');
        a.set('sm-qa', 'I thought I knew… but I <b>can’t say</b> what courage is.'); a.show('sm-qa');
        a.add('sm-lac', 'ph-sad'); a.show('sm-q1 sm-q2');
        setMeter(a, 'sm-m', 8, 'aporia', 'red');
      }, wait: 3000 },
      { line: [17, 18, 19, 20], say: 'That is not failure. Clearing out <b>false certainty</b> is what makes real inquiry possible.', run: function (a) {
        a.hide('sm-qa sm-m sm-q1 sm-q2'); a.rm('sm-lac', 'ph-sad');
        a.add('sm-soc sm-lac', 'ph-happy'); a.show('sm-qt');
      }, wait: 3200 },
      { line: [4, 5, 6, 7, 8], say: 'The method in one line: <b>define → test → revise</b>, and be willing to say “I don’t know”.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Plato's Cave ======================= */
  var TREE = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect class="ph-trunk" x="-4" y="0" width="8" height="28"/><circle class="ph-leaf" cx="0" cy="-10" r="17"/></g>'; };
  var AMPH = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path class="ph-amph" d="M-7 -26 H7 L5 -20 Q16 -10 10 6 Q6 14 0 15 Q-6 14 -10 6 Q-16 -10 -5 -20 Z"/></g>'; };
  var BIRD = function (x, y, s) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path class="ph-bird" d="M-18 0 Q-9 -11 0 0 Q9 -11 18 0 Q9 -4 0 5 Q-9 -4 -18 0 Z"/></g>'; };
  var SEAT = '<svg viewBox="0 0 40 70" aria-hidden="true"><path class="ph-limb" d="M22 20 L24 46 L8 48 L8 68 M21 28 L6 38"/><circle class="ph-head" cx="18" cy="10" r="9"/>' +
    '<path class="ph-frown" d="M12 13 Q16 10 20 13"/></svg>';
  var FIRE = '<svg viewBox="0 0 50 60" aria-hidden="true"><rect class="ph-log" x="4" y="50" width="42" height="8" rx="3"/>' +
    '<path class="ph-flame ph-out" d="M25 4 C36 20 44 30 40 42 C37 50 13 50 10 42 C6 30 15 20 25 4 Z"/>' +
    '<path class="ph-flame ph-in" d="M25 20 C31 30 34 36 32 42 C30 47 20 47 18 42 C16 36 19 30 25 20 Z"/></svg>';
  var SUN = '<g id="pc-sun" class="ph-sunwrap ph-t ph-off">' + range(8).map(function (k) {
    var t = k * Math.PI / 4, c = Math.cos(t), s = Math.sin(t);
    return '<line class="ph-sunray" x1="' + (735 + 34 * c).toFixed(1) + '" y1="' + (82 + 34 * s).toFixed(1) + '" x2="' + (735 + 46 * c).toFixed(1) + '" y2="' + (82 + 46 * s).toFixed(1) + '"/>';
  }).join('') + '<circle class="ph-sun" cx="735" cy="82" r="26"/></g>';

  S.push({
    id: 'plato-cave', title: 'Plato’s Cave', pillar: 'Reality', file: 'allegory-of-the-cave.md',
    tag: 'Prisoners mistake <b>shadows</b> for reality. Plato’s allegory of education: turning from appearances toward what is truly real.',
    code: [
      '# Plato’s allegory of the cave',
      '(Republic, Book VII)',
      '- Prisoners chained since childhood',
      '- They can only see shadows on a wall',
      '- Behind them: a fire and a low wall',
      '- People carry objects past the fire',
      'Prisoners: “The shadows are real!”',
      '',
      '# Leaving the cave',
      '1. Freed, he turns: the fire dazzles',
      '2. Shadows still seem more real',
      '3. Dragged up into the sunlight',
      '4. Reflections first, then real things',
      '5. At last, the sun itself',
      'Sun: the Form of the Good',
      '',
      '# The return',
      '- Back in the dark he is half-blind',
      '- The others mock him',
      'Education: turning the soul toward the light'
    ].join('\n'),
    html: svg(
      '<path class="ph-rock" d="M0 0 H604 V100 L566 118 V392 H0 Z"/>' +
      '<path class="ph-hollow" d="M14 28 H604 V94 L540 110 V376 H14 Z"/>' +
      '<rect class="ph-ledge" x="14" y="318" width="526" height="58"/>' +
      '<path class="ph-ground" d="M604 320 H792"/>' +
      '<rect id="pc-wall" class="ph-wall ph-flick" x="30" y="56" width="152" height="226" rx="6"/>' +
      '<polygon id="pc-cone" class="ph-cone ph-t ph-off" points="446,262 182,58 182,282"/>' +
      '<g id="pc-shd" class="ph-shadow ph-obj ph-t ph-off">' + TREE(72, 168, 1.5) + AMPH(118, 214, 1.4) + BIRD(150, 112, 1.3) + '</g>' +
      '<g id="pc-objs" class="ph-obj ph-t ph-off">' +
        '<line class="ph-stick" x1="302" y1="222" x2="302" y2="284"/><line class="ph-stick" x1="340" y1="230" x2="340" y2="284"/><line class="ph-stick" x1="378" y1="196" x2="378" y2="284"/>' +
        TREE(302, 194, 0.85) + AMPH(340, 214, 0.75) + BIRD(378, 190, 0.75) + '</g>' +
      '<rect id="pc-par" class="ph-parapet ph-t ph-off" x="284" y="282" width="112" height="36" rx="3"/>' +
      '<path class="ph-chain" d="M226 280 Q252 296 280 282 M272 280 Q276 290 280 284"/><rect class="ph-post" x="276" y="268" width="8" height="50" rx="2"/>' +
      '<g id="pc-real" class="ph-real ph-t ph-off">' + TREE(650, 290, 1.7) + BIRD(718, 176, 1.1) + '</g>' + SUN +
      '<circle id="pc-dz1" class="ph-dazzle" cx="484" cy="170" r="20"/><circle id="pc-dz2" class="ph-dazzle" cx="748" cy="240" r="20"/>'
    ) +
      I('pc-fire', 422, 256, FIRE, { w: 50, h: 60, cls: 'ph-fire hidden' }) +
      I('pc-p1', 196, 250, SEAT, { w: 40, h: 70, cls: 'ph-fig gray' }) +
      I('pc-p2', 240, 250, SEAT, { w: 40, h: 70, cls: 'ph-fig gray' }) +
      fig('pc-free', 240, 230, 40, 'blue ph-walk hidden') +
      ttl('pc-tw', 48, 36, 'the wall') +
      lab('pc-tp', 176, 336, 120, 'prisoners', 'gray') +
      lab('pc-tf', 380, 336, 140, 'fire + carriers', 'amber hidden') +
      bub('pc-say', 190, 150, 150, 'That’s a <b>bird</b>! It’s real!', 'gray') +
      bub('pc-mock', 196, 150, 200, 'His eyes are <b>ruined</b> up there. Don’t go!', 'red') +
      I('pc-leg', 612, 330, '<div><b class="gray">shadows</b>appearances</div><div><b class="blue">objects</b>things</div><div><b class="amber">sun</b>the Good</div>', { w: 180, cls: 'ph-legend hidden' }) +
      moral(398, 'Education turns the soul from shadows toward the light'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Prisoners have been chained since childhood, facing a wall. All they have ever seen are <b>shadows</b>.', run: function (a) {
        on(a, 'pc-shd');
      }, wait: 2800 },
      { line: [4, 5], say: 'Behind them burns a <b>fire</b>. People carry objects along a low wall, and the shadows fall on the cave wall.', run: function (a) {
        a.show('pc-fire pc-tf'); on(a, 'pc-objs pc-par pc-cone');
        a.css('pc-objs', 'transform', 'translate(-14px,0)'); a.css('pc-shd', 'transform', 'translate(-10px,0)');
      }, wait: 3000 },
      { line: 6, say: 'The prisoners name the shadows and take them for <b>reality</b> — it is all they know.', run: function (a) {
        a.show('pc-say'); a.flash('pc-wall');
      }, wait: 2800 },
      { line: [8, 9, 10], say: 'One prisoner is freed and turns around. The firelight <b>hurts his eyes</b>; the objects seem less real than the shadows.', run: function (a) {
        a.hide('pc-say'); a.add('pc-p2', 'ph-off'); a.show('pc-free'); a.add('pc-free', 'ph-sad');
        a.move('pc-free', 466, 160); a.later(600, function () { a.add('pc-dz1', 'ph-on'); });
      }, wait: 3000 },
      { line: [11, 12], say: 'He is dragged up the steep path into <b>sunlight</b>. First reflections, then the real things themselves.', run: function (a) {
        a.rm('pc-dz1', 'ph-on');
        a.move('pc-free', 728, 230); on(a, 'pc-real');
        a.later(700, function () { a.add('pc-dz2', 'ph-on'); });
      }, wait: 3000 },
      { line: [13, 14], say: 'At last he can look at the <b>sun</b> — for Plato, the Form of the Good, which makes everything else visible.', run: function (a) {
        a.rm('pc-dz2', 'ph-on'); on(a, 'pc-sun'); a.add('pc-sun', 'ph-blaze');
        a.rm('pc-free', 'ph-sad'); a.add('pc-free', 'ph-happy ph-lit'); a.show('pc-leg');
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'He goes back down to free the others. Half-blind in the dark, he is <b>mocked</b> — they would resist anyone who tried to lead them out.', run: function (a) {
        a.rm('pc-free', 'ph-happy ph-lit'); a.add('pc-free', 'ph-sad');
        a.move('pc-free', 146, 230); a.later(800, function () { a.show('pc-mock'); });
      }, wait: 3200 },
      { line: 19, say: 'Education is not pouring facts in — it is <b>turning</b> someone toward what is real.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Aristotle's Golden Mean ======================= */
  var GM = [
    { y: 24, v: 'Courage', s: 'facing danger', z: ['Cowardice', 'Courage', 'Rashness'] },
    { y: 104, v: 'Generosity', s: 'giving money', z: ['Stinginess', 'Generosity', 'Wastefulness'] },
    { y: 184, v: 'Truthfulness', s: 'about yourself', z: ['Mock modesty', 'Truthfulness', 'Boastfulness'] }
  ];
  var BX = 200, BW = 420;
  var gmRow = function (r, k) {
    var by = r.y + 14;
    return I('gm-l' + k, 24, r.y + 4, '<b>' + r.v + '</b><small>' + r.s + '</small>', { w: 170, cls: 'ph-lab2 ' + (k ? 'hidden' : 'hidden') }) +
      I('gm-b' + k, BX, by, '<i class="ph-zl" style="width:30%"></i><i class="ph-zm" style="width:40%"></i><i class="ph-zr" style="width:30%"></i>', { w: BW, h: 22, cls: 'ph-gbar hidden' }) +
      I('gm-zl' + k, BX + 0.15 * BW - 70, by + 28, r.z[0], { w: 140, cls: 'ph-zone red hidden' }) +
      I('gm-zm' + k, BX + 0.5 * BW - 70, by + 28, r.z[1], { w: 140, cls: 'ph-zone green hidden' }) +
      I('gm-zr' + k, BX + 0.85 * BW - 70, by + 28, r.z[2], { w: 140, cls: 'ph-zone red hidden' }) +
      I('gm-p' + k, BX + 0.5 * BW - 10, by + 1, '', { w: 20, h: 20, cls: 'ph-pin green hidden' }) +
      I('gm-t' + k, 636, by - 1, '', { w: 150, cls: 'ph-tag green hidden' });
  };
  var gmPin = function (a, k, f, t, text) {
    a.move('gm-p' + k, BX + f * BW - 10, GM[k].y + 15); tone(a, 'gm-p' + k + ' gm-t' + k, t); a.set('gm-t' + k, text);
    a.rm(ids('gm-z', ['l' + k, 'm' + k, 'r' + k]), 'ph-hot');
    a.add('gm-z' + (f < 0.3 ? 'l' : f > 0.7 ? 'r' : 'm') + k, 'ph-hot');
  };
  var GMX = function (lb) { return 24 + lb * 30; };
  var PETALS = range(6).map(function (k) { return '<ellipse class="ph-petal" cx="700" cy="296" rx="8" ry="15" transform="rotate(' + (k * 60) + ' 700 312)"/>'; }).join('');

  S.push({
    id: 'golden-mean', title: 'Aristotle’s Golden Mean', pillar: 'Virtue', file: 'virtue-ethics.md',
    tag: 'For Aristotle a virtue is a <b>mean</b> between two vices, found by practical wisdom and built by <b>habit</b> into a flourishing life.',
    code: [
      '# Aristotle: virtue as a mean',
      '(Nicomachean Ethics, 4th century BCE)',
      'Virtue: a mean between two vices',
      'Scene: a colleague is mocked in a meeting',
      '- too little: freeze, say nothing',
      '- too much: shout and storm out',
      '- the mean: speak up, calmly',
      '',
      '# The same pattern again',
      '- Stinginess | Generosity | Wastefulness',
      '- Mock modesty | Truthfulness | Boastfulness',
      '',
      '# Relative to us',
      'Not the arithmetic middle:',
      '- 6 lb of food: too little for Milo',
      '  the wrestler, too much for a beginner',
      '',
      '# Habit',
      '“We become just by doing just acts”',
      '',
      '# The goal: eudaimonia',
      'Flourishing — a whole life lived well',
      'Phronesis: practical wisdom to judge'
    ].join('\n'),
    html: svg(
      '<g id="gm-milo" class="ph-t ph-off"><path class="ph-ground" d="M24 304 H384"/>' +
        [0, 4, 8, 12].map(function (v) { return '<path class="ph-ground" d="M' + GMX(v) + ' 298 V310"/>'; }).join('') +
        '<rect class="ph-band blue" x="' + GMX(2.5) + '" y="294" width="60" height="20" rx="4"/>' +
        '<rect class="ph-band amber" x="' + GMX(8) + '" y="294" width="60" height="20" rx="4"/>' +
        '<path class="ph-six" d="M' + GMX(6) + ' 288 V318"/></g>' +
      wire('gm-stem', 'M700 352 V318', { cls: 'ph-stem', marker: 'none' }) +
      '<g id="gm-fl" class="ph-t ph-off"><ellipse class="ph-leafs" cx="688" cy="338" rx="11" ry="5" transform="rotate(-25 688 338)"/>' +
        '<ellipse class="ph-leafs" cx="712" cy="332" rx="11" ry="5" transform="rotate(25 712 332)"/>' + PETALS + '<circle class="ph-core" cx="700" cy="312" r="8"/></g>'
    ) +
      GM.map(gmRow).join('') +
      ttl('gm-mt', 24, 254, 'Relative to us · Milo', 'gray hidden') +
      lab('gm-mb', GMX(3.5) - 40, 274, 80, 'beginner', 'blue hidden') +
      lab('gm-m6', GMX(6) - 30, 274, 60, '6 lb?', 'red hidden') +
      lab('gm-mm', GMX(9) - 40, 274, 80, 'Milo', 'amber hidden') +
      lab('gm-mx', GMX(0) - 10, 316, 40, '0', 'gray hidden') + lab('gm-my', GMX(12) - 30, 316, 60, '12 lb', 'gray hidden') +
      I('gm-mc', 24, 340, 'Too much for a beginner, too little for Milo: the mean is <b>relative to us</b>.', { w: 370, cls: 'ph-cmx hidden' }) +
      ttl('gm-ht', 420, 254, 'Habit', 'gray hidden') +
      range(4).map(function (k) { return I('gm-br' + k, 420, 356 - k * 24, 'brave act ' + (k + 1), { w: 140, h: 22, cls: 'ph-brick hidden' }); }).join('') +
      I('gm-pot', 665, 352, '', { w: 70, h: 34, cls: 'ph-pot hidden' }) +
      I('gm-eu', 590, 252, '<b>Eudaimonia</b><small>flourishing</small>', { cls: 'ph-lab2 green hidden' }) +
      moral(398, 'Virtue is a well-judged middle, built by habit'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'A colleague is mocked in a meeting. <b>Too little</b> courage: you freeze and say nothing — cowardice.', run: function (a) {
        a.show('gm-l0 gm-b0 gm-zl0 gm-zm0 gm-zr0 gm-p0 gm-t0'); gmPin(a, 0, 0.1, 'red', 'freeze, say nothing');
      }, wait: 2800 },
      { line: 5, say: '<b>Too much</b>: you shout and storm out — rashness. Also a vice, just on the other side.', run: function (a) {
        gmPin(a, 0, 0.9, 'red', 'shout, storm out');
      }, wait: 2600 },
      { line: 6, say: 'The <b>mean</b>: speak up, firmly and calmly. That is courage — the right act, at the right time, in the right way.', run: function (a) {
        gmPin(a, 0, 0.5, 'green', 'speak up calmly'); a.add('gm-b0', 'glow');
      }, wait: 2800 },
      { line: [8, 9, 10], say: 'Many virtues share the pattern: <b>generosity</b> sits between stinginess and waste; <b>truthfulness</b> between mock modesty and boasting.', run: function (a) {
        a.rm('gm-b0', 'glow');
        [1, 2].forEach(function (k, i) {
          a.later(i * 500, function () {
            a.show(ids('gm-', ['l' + k, 'b' + k, 'zl' + k, 'zm' + k, 'zr' + k, 'p' + k, 't' + k]));
            gmPin(a, k, 0.5, 'green', k === 1 ? 'give what fits' : 'own it, no more');
          });
        });
      }, wait: 3000 },
      { line: [12, 13, 14, 15], say: 'The mean is <b>relative to us</b>, not the arithmetic middle: Aristotle’s example is food for Milo the wrestler versus a beginner.', run: function (a) {
        on(a, 'gm-milo'); a.show('gm-mt gm-mb gm-m6 gm-mm gm-mx gm-my gm-mc');
      }, wait: 3400 },
      { line: [17, 18], say: '<b>Habit</b>: “we become just by doing just acts”. Each brave act makes the next one easier — virtue becomes character.', run: function (a) {
        a.show('gm-ht');
        range(4).forEach(function (k) { a.later(k * 350, function () { a.show('gm-br' + k); }); });
      }, wait: 3000 },
      { line: [20, 21, 22], say: 'The aim is <b>eudaimonia</b> — flourishing, a whole life lived well — guided by <b>practical wisdom</b>.', run: function (a) {
        a.show('gm-pot gm-eu'); a.draw('gm-stem');
        a.later(600, function () { on(a, 'gm-fl'); });
      }, wait: 3200 },
      { line: 2, say: 'Virtue ethics asks not “which rule?” but “<b>what would a good person do</b>, here, now?”', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Ethics: the Trolley Problem ======================= */
  var TROLLEY = '<svg viewBox="0 0 70 40" aria-hidden="true"><rect class="ph-body" x="2" y="3" width="66" height="26" rx="5"/>' +
    '<rect class="ph-win2" x="9" y="8" width="14" height="10" rx="2"/><rect class="ph-win2" x="28" y="8" width="14" height="10" rx="2"/><rect class="ph-win2" x="47" y="8" width="14" height="10" rx="2"/>' +
    '<circle class="ph-wheel" cx="16" cy="34" r="5"/><circle class="ph-wheel" cx="54" cy="34" r="5"/></svg>';
  var LEVER = '<svg viewBox="0 0 30 44" aria-hidden="true"><rect class="ph-base" x="4" y="36" width="20" height="8" rx="2"/>' +
    '<g class="ph-arm"><line x1="14" y1="38" x2="6" y2="8"/><circle class="ph-knob" cx="6" cy="8" r="4"/></g></svg>';
  var FIVE = [600, 628, 656, 684, 712];

  S.push({
    id: 'ethics-trolley', title: 'Ethics & the Trolley Problem', pillar: 'Ethics', file: 'ethics.md',
    tag: 'Two great moral theories — <b>consequences</b> (utilitarianism) and <b>duties</b> (Kant) — tested on one famous thought experiment.',
    code: [
      '# The trolley problem',
      '(Philippa Foot 1967; Judith Jarvis Thomson)',
      'A runaway trolley heads for five people',
      'Lever: switch it to a side track',
      '- one person is on the side track',
      '',
      '# Utilitarianism (Bentham, Mill)',
      'Right act = best overall outcome',
      '- 5 saved > 1 lost',
      'Verdict: pull the lever',
      '',
      '# Deontology (Kant)',
      'Some duties hold whatever the outcome',
      '- never treat a person merely as a means',
      'Lever: the death is a side effect',
      '',
      '# The footbridge (Thomson)',
      'Push a large man to stop the trolley',
      'Utilitarian: same numbers, so push',
      'Kant: he is used as a means, so don’t',
      '',
      'Most people pull, but won’t push',
      '(Theories as lenses on our intuitions)'
    ].join('\n'),
    html: svg(
      '<path class="ph-ties" d="M20 250 H780"/><path id="tp-main" class="ph-rail" d="M20 250 H780"/>' +
      '<g id="tp-branch" class="ph-t"><path class="ph-ties" d="M300 250 C380 250 420 320 500 320 H780"/><path id="tp-side" class="ph-rail" d="M300 250 C380 250 420 320 500 320 H780"/></g>' +
      '<g id="tp-bridge" class="ph-t ph-off"><rect class="ph-bridge" x="490" y="186" width="110" height="10" rx="2"/>' +
        '<rect class="ph-bridge" x="496" y="196" width="8" height="54"/><rect class="ph-bridge" x="586" y="196" width="8" height="54"/></g>'
    ) +
      I('tp-u', 16, 6, '<div class="hd">Utilitarianism<small>Bentham · Mill</small></div>' +
        '<div class="ph-fld" id="tp-u1">Count outcomes: <b>5 saved vs 1 lost</b></div><div class="ph-fld ph-hard" id="tp-u2">Verdict: <b>pull the lever</b></div>', { w: 372, cls: 'card ph-card blue hidden' }) +
      I('tp-d', 412, 6, '<div class="hd">Deontology<small>Kant</small></div>' +
        '<div class="ph-fld" id="tp-d1">Duty: <b>never use a person merely as a means</b></div><div class="ph-fld ph-hard" id="tp-d2">Lever: <b>a side effect, often allowed</b></div>', { w: 372, cls: 'card ph-card purple hidden' }) +
      FIVE.map(function (x, k) { return fig('tp-f' + k, x, 200, 22, 'amber'); }).join('') +
      fig('tp-one', 650, 270, 22, 'amber') +
      lab('tp-l5', 600, 178, 134, '5 people', 'amber') +
      lab('tp-l1', 680, 296, 80, '1 person', 'amber') +
      I('tp-lev', 262, 256, LEVER, { w: 30, h: 44, cls: 'ph-lever hidden' }) +
      fig('tp-you', 224, 262, 28, 'blue hidden') + lab('tp-ly', 206, 330, 64, 'you', 'blue hidden') +
      fig('tp-man', 532, 124, 28, 'purple hidden') +
      I('tp-tr', 30, 211, TROLLEY, { w: 70, h: 40, cls: 'ph-trolley red' }) +
      I('tp-sv', 200, 350, 'Typical result: most people <b>pull the lever</b> but <b>won’t push</b>', { w: 400, cls: 'ph-tag gray hidden' }) +
      moral(398, 'Outcomes matter — and so does how we treat each person'),
    steps: [
      { line: [0, 1, 2], say: 'A runaway trolley is heading for <b>five people</b> on the track. They cannot get out of the way.', run: function (a) {
        a.move('tp-tr', 170, 211); a.add('tp-main', 'ph-hot');
      }, wait: 2600 },
      { line: [3, 4], say: 'You stand by a <b>lever</b>. Pull it, and the trolley switches to a side track — where <b>one</b> person stands.', run: function (a) {
        a.show('tp-lev tp-you tp-ly'); a.flash('tp-one');
      }, wait: 2800 },
      { line: [6, 7, 8, 9], say: '<b>Utilitarianism</b> (Bentham, Mill): judge acts by their results. Five saved, one lost — <b>pull</b>.', run: function (a) {
        a.show('tp-u'); a.add('tp-lev', 'ph-pulled'); a.rm('tp-main', 'ph-hot'); a.add('tp-side', 'ph-hot');
        a.move('tp-tr', 400, 264); a.css('tp-tr', 'transform', 'rotate(18deg)');
        a.add(ids('tp-f', range(5)), 'ph-happy'); a.add('tp-one', 'ph-sad');
      }, wait: 3200 },
      { line: [11, 12, 13, 14], say: '<b>Deontology</b> (Kant): some duties hold whatever the outcome. Here the one dies as a <b>side effect</b>, so many still allow pulling.', run: function (a) {
        a.show('tp-d'); a.add('tp-d', 'glow');
      }, wait: 3200 },
      { line: [16, 17], say: 'Now the <b>footbridge</b> (Thomson): no side track. Pushing a large man off the bridge would stop the trolley — he would die, five live.', run: function (a) {
        a.rm('tp-d', 'glow'); a.hide('tp-lev tp-you tp-ly tp-one tp-l1');
        a.rm('tp-side', 'ph-hot'); a.add('tp-branch', 'ph-faded'); on(a, 'tp-bridge'); a.show('tp-man');
        a.rm(ids('tp-f', range(5)), 'ph-happy');
        a.css('tp-tr', 'transform', 'none'); a.move('tp-tr', 170, 211); a.add('tp-main', 'ph-hot');
        a.set('tp-d2', 'Footbridge: <b>?</b>'); tone(a, 'tp-d2', '');
      }, wait: 3200 },
      { line: 18, say: 'For the utilitarian the numbers are <b>the same</b>: five against one, so push.', run: function (a) {
        a.set('tp-u2', 'Verdict: <b>push</b> — same 5 vs 1'); a.add('tp-u', 'glow');
      }, wait: 2800 },
      { line: 19, say: 'For Kant, pushing <b>uses</b> him merely as a means to stop the trolley — that is wrong, whatever the total.', run: function (a) {
        a.rm('tp-u', 'glow'); a.add('tp-d', 'glow');
        a.set('tp-d2', 'Footbridge: <b>don’t push</b> — he’d be a mere means'); tone(a, 'tp-d2', 'red');
        a.flash('tp-man', 'shake');
      }, wait: 3000 },
      { line: [21, 22], say: 'Most people <b>pull</b> but <b>won’t push</b>. The theories help explain why the two cases feel different.', run: function (a) {
        a.rm('tp-d', 'glow'); a.show('tp-sv moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 5. Stoicism: the dichotomy of control ======================= */
  var SC = { cx: 250, cy: 208, R: 182, r: 78 };
  /* [text, up to us?, start x, start y, width, sorted x, sorted y] */
  var WOR = [
    ['their opinion', 0, 452, 120, 116, 192, 46],
    ['my preparation', 1, 620, 120, 122, 189, 152],
    ['traffic', 0, 452, 150, 80, 84, 195],
    ['my effort', 1, 620, 150, 96, 202, 180],
    ['the result', 0, 452, 180, 92, 336, 195],
    ['my response', 1, 620, 180, 110, 195, 208],
    ['the weather', 0, 452, 210, 104, 198, 344],
    ['my judgments', 1, 620, 210, 116, 192, 236]
  ];
  var IN = [1, 3, 5, 7], OUT = [0, 2, 4, 6];
  var CLOUD = '<svg viewBox="0 0 100 70" aria-hidden="true"><path class="ph-cloud" d="M22 46 Q8 46 10 34 Q12 22 26 24 Q30 8 48 10 Q64 10 68 24 Q84 22 88 34 Q90 46 76 46 Z"/>' +
    '<line class="ph-drop" x1="32" y1="52" x2="29" y2="62"/><line class="ph-drop ph-d2" x1="50" y1="52" x2="47" y2="62"/><line class="ph-drop ph-d3" x1="68" y1="52" x2="65" y2="62"/></svg>';
  var VIRT = ['wisdom', 'courage', 'justice', 'temperance'];

  S.push({
    id: 'stoicism', title: 'Stoicism', pillar: 'Living well', file: 'stoicism.md',
    tag: 'The Stoic core: sort what is <b>up to you</b> from what is <b>not</b>, and put your energy where it can matter.',
    code: [
      '# Stoicism (Athens, c. 300 BCE)',
      'Zeno, later Seneca, Epictetus, Marcus Aurelius',
      'Night before an interview: 8 worries',
      '',
      '# The dichotomy of control',
      '“Some things are up to us and some are not”',
      '(Epictetus, Enchiridion 1)',
      '',
      'Not up to us:',
      '- the weather, traffic',
      '- their opinion, the result',
      '',
      'Up to us:',
      '- my preparation, my effort',
      '- my response, my judgments',
      '',
      '# Where to put your energy',
      'Act well on what is yours;',
      'accept the rest calmly',
      '- we are upset by our judgments, not things',
      '(Enchiridion 5)',
      '',
      '# Four virtues',
      'Wisdom, courage, justice, temperance'
    ].join('\n'),
    html: svg(
      '<circle id="st-ro" class="ph-ring-out ph-t ph-off" cx="' + SC.cx + '" cy="' + SC.cy + '" r="' + SC.R + '"/>' +
      '<circle id="st-ri" class="ph-ring-in ph-t ph-off" cx="' + SC.cx + '" cy="' + SC.cy + '" r="' + SC.r + '"/>'
    ) +
      ttl('st-lo', 14, 8, '○ not up to us', 'gray hidden') +
      ttl('st-li', 14, 30, '● up to us', 'green hidden') +
      WOR.map(function (w, k) { return I('st-c' + k, w[2], w[3], w[0], { w: w[4], h: 28, cls: 'ph-ch amber hidden' }); }).join('') +
      quote('st-q', 452, 44, 330, 'Some things are up to us and some are not.', 'Epictetus, <i>Enchiridion</i> 1', 'green') +
      I('st-cl', 676, 246, CLOUD, { w: 90, h: 63, cls: 'ph-cloudi' }) +
      fig('st-me', 708, 304, 34, 'blue ph-sad') +
      VIRT.map(function (v, k) { return I('st-v' + k, 452 + (k % 2) * 112, 262 + Math.floor(k / 2) * 40, v, { w: 104, h: 30, cls: 'ph-ch purple hidden' }); }).join('') +
      meter('st-m', 452, 372, 232, 'calm', 15, '15%', 'red') +
      moral(398, 'Act on what is yours; meet the rest with calm'),
    steps: [
      { line: [0, 1, 2], say: 'The night before a job interview. <b>Eight worries</b> swirl at once, and calm drains away.', run: function (a) {
        range(8).forEach(function (k) { a.later(k * 140, function () { a.show('st-c' + k); }); });
      }, wait: 2800 },
      { line: [4, 5, 6], say: 'Epictetus: <b>some things are up to us, and some are not</b>. Draw the two circles.', run: function (a) {
        on(a, 'st-ro st-ri'); a.show('st-lo st-li st-q');
      }, wait: 3000 },
      { line: [8, 9, 10], say: '<b>Not up to us</b>: the weather, traffic, the interviewer’s opinion, the final result.', run: function (a) {
        OUT.forEach(function (k, i) {
          a.later(i * 260, function () { a.move('st-c' + k, WOR[k][5], WOR[k][6]); tone(a, 'st-c' + k, 'gray'); });
        });
      }, wait: 3000 },
      { line: [12, 13, 14], say: '<b>Up to us</b>: how we prepare, our effort, our response, and our judgments about what happens.', run: function (a) {
        IN.forEach(function (k, i) {
          a.later(i * 260, function () { a.move('st-c' + k, WOR[k][5], WOR[k][6]); tone(a, 'st-c' + k, 'green'); });
        });
      }, wait: 3000 },
      { line: [16, 17, 18], say: 'Put your energy <b>inside</b> the small circle. Stop staking your peace on the outer one — calm rises.', run: function (a) {
        a.add(ids('st-c', IN), 'glow'); a.add(ids('st-c', OUT), 'dim');
        setMeter(a, 'st-m', 70, '70%', 'green'); a.rm('st-me', 'ph-sad'); a.add('st-me', 'ph-happy');
      }, wait: 3000 },
      { line: [19, 20], say: 'It still rains — that is not up to you. What disturbs us, says Epictetus, is our <b>judgment</b> about things.', run: function (a) {
        a.flash('st-cl'); a.flash('st-c7'); setMeter(a, 'st-m', 85, '85%', 'green');
      }, wait: 3000 },
      { line: [22, 23], say: 'Stoics aimed to live by four virtues: <b>wisdom, courage, justice, temperance</b> — all of them up to us.', run: function (a) {
        a.rm(ids('st-c', IN), 'glow');
        range(4).forEach(function (k) { a.later(k * 220, function () { a.show('st-v' + k); }); });
      }, wait: 3000 },
      { line: [17, 18], say: 'Stoicism is not feeling nothing. It is <b>acting well</b> on what is yours, and accepting the rest.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Existentialism ======================= */
  var KNIFE = '<svg viewBox="0 0 260 56" aria-hidden="true"><path class="ph-blade" d="M6 28 L150 14 L172 18 L172 38 L150 42 Z"/>' +
    '<rect class="ph-handle" x="172" y="16" width="80" height="24" rx="10"/></svg>';
  var BOULDER = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle class="ph-stone" cx="30" cy="30" r="27"/><path class="ph-crack" d="M18 20 L28 30 L24 42 M36 14 L40 26"/></svg>';
  var CH = ['to study medicine', 'to tell the truth', 'to stand by a friend'];
  var XA = 'ex-r1 ex-r2 ex-t1 ex-bp ex-kn ex-t2 ex-c1 ex-t3 ex-me ex-t4 ex-t5 ex-ch ex-c2 ex-bf';

  S.push({
    id: 'existentialism', title: 'Existentialism', pillar: 'Freedom', file: 'existentialism.md',
    tag: 'Sartre: <b>existence precedes essence</b> — no blueprint comes first, so we make ourselves by our choices. Camus: meet the absurd with revolt.',
    code: [
      '# Existentialism (Sartre, 1945)',
      'Paper-knife: designed before it is made',
      '- idea (essence) → object (existence)',
      'Essence precedes existence',
      '',
      '# Humans are the other way round',
      '“Existence precedes essence”',
      '- no fixed nature comes first',
      '- we make ourselves by our choices',
      '- each choice shows what we value',
      '',
      '# Condemned to be free',
      'We cannot avoid choosing',
      'Bad faith: “I had no choice”',
      '',
      '# Camus: the absurd (1942)',
      'Sisyphus pushes a boulder up a hill',
      '- it rolls down, again and again',
      '“One must imagine Sisyphus happy”',
      '- meaning lives in the struggle itself'
    ].join('\n'),
    html: svg(
      wire('ex-a1', 'M150 196 V224', {}) +
      '<circle class="ph-ripple" id="ex-rp1" cx="462" cy="120" r="58"/><circle class="ph-ripple ph-r2" id="ex-rp2" cx="462" cy="120" r="58"/><circle class="ph-ripple ph-r3" id="ex-rp3" cx="462" cy="120" r="58"/>' +
      '<path id="ex-hill" class="ph-hill ph-t ph-off" d="M20 384 L520 114 L604 114 L604 384 Z"/>'
    ) +
      I('ex-r1', 16, 16, '', { w: 376, h: 368, cls: 'region' }) +
      I('ex-r2', 408, 16, '', { w: 376, h: 368, cls: 'region' }) +
      ttl('ex-t1', 32, 30, 'A paper-knife') +
      I('ex-bp', 40, 60, '<div class="hd">1 · Essence: the idea</div><div class="ph-bp"><i>purpose:</i> cut paper</div><div class="ph-bp"><i>shape:</i> a flat blade</div><div class="ph-bp"><i>made by:</i> an artisan</div>', { w: 230, cls: 'card blue hidden' }) +
      I('ex-kn', 50, 230, KNIFE, { w: 260, h: 56, cls: 'ph-knife hidden' }) +
      ttl('ex-t2', 40, 300, '2 · Existence: the object', 'blue hidden') +
      I('ex-c1', 40, 326, '<b>Essence precedes existence</b>', { w: 330, cls: 'ph-cmx hidden' }) +
      ttl('ex-t3', 424, 30, 'A human being') +
      fig('ex-me', 440, 70, 44, 'purple hidden') +
      ttl('ex-t4', 424, 180, '1 · exists', 'purple hidden') + ttl('ex-t5', 424, 198, 'no blueprint', 'purple hidden') +
      I('ex-ch', 530, 56, '<div class="hd">2 · Essence: made by choices</div>' + CH.map(function (c, k) {
        return '<div class="ph-bp hidden" id="ex-b' + k + '"><i>chose:</i> ' + c + '</div>';
      }).join(''), { w: 246, cls: 'card purple hidden' }) +
      I('ex-bf', 424, 212, '<small>Bad faith</small><b>“I had no choice — that’s just who I am.”</b><span class="ph-st">✗ you chose, and you are responsible</span>', { w: 344, cls: 'card red ph-claim hidden' }) +
      I('ex-c2', 424, 326, '<b>Existence precedes essence</b>', { w: 330, cls: 'ph-cmx hidden' }) +
      I('ex-bo', 130, 248, BOULDER, { w: 60, h: 60, cls: 'ph-boulder ph-roll hidden' }) +
      fig('ex-sy', 82, 250, 40, 'amber ph-alt ph-walk hidden') +
      quote('ex-q', 616, 112, 172, 'One must imagine Sisyphus happy.', 'Camus, <i>The Myth of Sisyphus</i> (1942)', 'amber') +
      I('ex-ab', 616, 236, 'The <b>absurd</b>: we long for meaning; the world stays silent. Camus’ answer: <b>revolt</b>, freedom, passion — live fully anyway.', { w: 172, cls: 'ph-cmx hidden' }) +
      moral(398, 'You are what you make of yourself — so choose'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Sartre’s example: a <b>paper-knife</b>. Someone designs it first — purpose and shape — then makes it. Its essence comes first.', run: function (a) {
        a.show('ex-bp');
        a.later(600, function () { a.draw('ex-a1'); a.show('ex-kn ex-t2 ex-c1'); });
      }, wait: 3200 },
      { line: [5, 6, 7], say: 'Humans are the other way round: we <b>exist first</b>, with no blueprint telling us what we are for.', run: function (a) {
        a.show('ex-me ex-t4 ex-t5 ex-c2'); a.flash('ex-me');
      }, wait: 3000 },
      { line: [8, 9], say: 'We become who we are through our <b>choices</b>. Each one ripples out and shows what we value.', run: function (a) {
        a.show('ex-ch'); a.add('ex-rp1 ex-rp2 ex-rp3', 'ph-on');
        range(3).forEach(function (k) { a.later(400 + k * 450, function () { a.show('ex-b' + k); }); });
      }, wait: 3400 },
      { line: [11, 12, 13], say: '“Condemned to be free”: not choosing is also a choice. <b>Bad faith</b> is pretending we have no choice.', run: function (a) {
        a.rm('ex-rp1 ex-rp2 ex-rp3', 'ph-on'); a.hide('ex-c2'); a.show('ex-bf');
        a.later(800, function () { a.add('ex-bf', 'ph-struck'); });
      }, wait: 3200 },
      { line: [15, 16], say: 'Camus’ image of the <b>absurd</b>: Sisyphus, condemned to push a boulder up a hill forever.', run: function (a) {
        a.hide(XA + ' ex-c2'); a.rm('ex-a1', 'drawn'); on(a, 'ex-hill'); a.show('ex-bo ex-sy');
        a.later(500, function () { a.move('ex-bo', 440, 81); a.move('ex-sy', 392, 82); });
      }, wait: 3000 },
      { line: 17, say: 'At the top it <b>rolls back down</b>. Again. And again. No final result ever arrives.', run: function (a) {
        a.add('ex-bo', 'ph-rolled'); a.move('ex-bo', 130, 248); a.add('ex-sy', 'ph-sad');
      }, wait: 2800 },
      { line: [18, 19], say: '“One must imagine Sisyphus <b>happy</b>.” He owns the struggle — and walks back down to his rock.', run: function (a) {
        a.rm('ex-sy', 'ph-sad'); a.add('ex-sy', 'ph-happy'); a.move('ex-sy', 82, 250); a.show('ex-q ex-ab');
      }, wait: 3400 },
      { line: [6, 8], say: 'Existentialism is not despair: it hands you <b>responsibility</b> for who you become.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.PHIL_SCENES = S;
})();
