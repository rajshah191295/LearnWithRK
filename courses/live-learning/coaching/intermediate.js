/* Coaching & Mentoring track — Intermediate lessons (level 'mid'): levels of listening, feedforward,
 * coaching goals that stick. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a
 * looked-up line is missing, so notes and steps cannot drift apart). People are simple schematic SVG
 * figures; moods change the mouth. Every step sets its end state directly (a.later runs immediately
 * while fast-forwarding), so a deep link lands on the same picture as live playback.
 * CSS: intermediate.css (co2-*). */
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="co2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="co2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="co2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="co2-eye" cx="27" cy="18.5" r="1.8"/><circle class="co2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="co2-mo co2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="co2-mo co2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="co2-mo co2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b id="' + id + '-n">' + name + '</b><small id="' + id + '-r">' + (role || '') + '</small>',
      { w: 64, cls: 'co2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'co2-hap co2-sad'); if (m) a.add(id, 'co2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'co2-bub co2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Levels of Listening ======================= */
  var llCode = [
    '# Levels of Listening',
    '(from the Co-Active coaching model)',
    '',
    '# Level 1: internal',
    '- Attention on yourself: “What do I think?”',
    '- Planning your reply, judging, fixing',
    '- Fine in daily life; weak in coaching',
    '',
    '# Level 2: focused',
    '- Attention fully on them',
    '- Paraphrase: “So what I hear is…”',
    '- Their words, not your own story',
    '',
    '# Level 3: global',
    '- Tone, energy, pauses, body language',
    '- What is not said',
    '- Share it lightly: “I noticed…”',
    '',
    '# Signs you slipped to Level 1',
    '- You interrupt or finish their sentence',
    '- You give advice in the first minute',
    '- You start telling your own story',
    '',
    '# Talk-time check',
    '- The coach talks about a third or less',
    '- Silence is fine: count to five',
    '',
    '# Practice',
    '- Notice your level, then come back'
  ];
  var llAt = finder(llCode, 'listening-levels');
  /* levels: name, focus, tone, coach share of talk time (%) in the scene */
  var LVL = [['Level 1', 'internal · on me', 'red', 70], ['Level 2', 'focused · on them', 'blue', 30], ['Level 3', 'global · on everything', 'green', 20]];
  var MAX_SHARE = 34;
  if (LVL.length !== 3 || LVL[0][3] <= MAX_SHARE || LVL[1][3] > MAX_SHARE || LVL[2][3] > MAX_SHARE ||
      LVL.some(function (l) { return l[3] < 0 || l[3] > 100; })) throw new Error('listening-levels: data');
  var llLvl = function (a, k) {
    a.rm('co2-ll-l0 co2-ll-l1 co2-ll-l2', 'co2-on');
    if (k >= 0) { a.add('co2-ll-l' + k, 'co2-on'); a.show('co2-ll-t' + k); }
  };
  var CUES = ['voice drops', 'long pause', 'looks away'];
  S.push({
    level: 'mid', id: 'listening-levels', title: 'Levels of Listening', pillar: 'Listening', file: 'listening-levels.md',
    tag: 'Listening to <b>yourself</b>, to <b>them</b>, or to <b>everything</b> in the room: three levels, and why coaches live at 2 and 3.',
    code: llCode.join('\n'),
    html:
      fig('co2-ll-lena', 48, 262, 'Lena', 'coach · team lead', 'blue hidden') +
      fig('co2-ll-sam', 380, 262, 'Sam', 'coachee · engineer', 'purple hidden') +
      I('co2-ll-th', 20, 52, '', { w: 220, cls: 'co2-bub co2-th red hidden' }) +
      bub('co2-ll-bl', 20, 168, 206, 'bl', 'blue') +
      bub('co2-ll-bs', 236, 168, 206, 'br', 'purple') +
      I('co2-ll-cues', 236, 112, CUES.map(function (c, k) {
        return '<span class="chip green hidden" id="co2-ll-c' + k + '">' + c + '</span>';
      }).join(' '), { w: 220, cls: 'co2-cues' }) +
      I('co2-ll-tag', 136, 300, '', { cls: 'co2-tag gray hidden' }) +
      I('co2-ll-lv', 490, 46, '<div class="hd">where is your attention?</div>' + LVL.map(function (l, k) {
        return '<div class="co2-row ' + l[2] + '" id="co2-ll-l' + k + '"><i>' + (k + 1) + '</i><b>' + l[0] + '</b><span>' + l[1] + '</span></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('co2-ll-tt', 490, 214, '<div class="hd">coach talk time</div>' + LVL.map(function (l, k) {
        return '<div class="co2-bar ' + l[2] + ' hidden" id="co2-ll-t' + k + '"><b>' + (k + 1) + '</b><div class="co2-trk"><span style="width:' + l[3] + '%"></span>' +
          '<em class="co2-mark" style="left:' + MAX_SHARE + '%"></em></div><i>' + l[3] + '%</i></div>';
      }).join('') + '<div class="co2-note hidden" id="co2-ll-third">dashed line ≈ one third</div>', { w: 290, cls: 'card gray hidden' }) +
      I('co2-ll-signs', 20, 46, '<div class="hd">signs you slipped to Level 1</div>' +
        '<div class="co2-chk red">✗ interrupt or finish their sentence</div>' +
        '<div class="co2-chk red">✗ advice in the first minute</div>' +
        '<div class="co2-chk red">✗ telling your own story</div>', { w: 420, cls: 'card red hidden' }) +
      moral('co2-ll-moral', 'Listen at Level 2, notice at Level 3, and catch yourself at Level 1'),
    steps: [
      { line: llAt('# Levels of Listening', '(from the Co-Active'), say: 'Coaches listen at <b>three levels</b>. The level decides what you hear, and what you say next.', run: function (a) {
        a.show('co2-ll-lena co2-ll-sam co2-ll-lv');
        LVL.forEach(function (l, k) { a.later(k * 250, function () { a.flash('co2-ll-l' + k); }); });
      }, wait: 3000 },
      { line: llAt('# Level 1: internal', '- Attention on yourself', '- Planning your reply'), say: 'Sam says the migration keeps slipping. Lena is at <b>Level 1</b>: thinking about <b>her own</b> past project.', run: function (a) {
        talk(a, 'co2-ll-bs', '“The migration keeps slipping. I’m behind again.”');
        a.later(700, function () { talk(a, 'co2-ll-th', '<i class="co2-btag">Level 1</i>Same as my project last year… I just worked weekends.'); llLvl(a, 0); });
      }, wait: 3400 },
      { line: llAt('- Fine in daily life', '- You give advice in the first'), say: 'She jumps to <b>advice</b>. She talks most of the time, and Sam feels unheard.', run: function (a) {
        talk(a, 'co2-ll-bl', '“Just block your mornings and say no to meetings.”');
        a.later(700, function () {
          mood(a, 'co2-ll-sam', 'sad'); a.show('co2-ll-tt co2-ll-tag'); a.text('co2-ll-tag', 'unheard'); tone(a, 'co2-ll-tag', 'red');
          a.flash('co2-ll-t0');
        });
      }, wait: 3400 },
      { line: llAt('# Level 2: focused', '- Attention fully on them', '- Paraphrase', '- Their words'), say: 'Level 2: attention fully on <b>Sam</b>. Lena paraphrases his words instead of telling her story.', run: function (a) {
        a.hide('co2-ll-th'); mood(a, 'co2-ll-sam', null); llLvl(a, 1);
        talk(a, 'co2-ll-bl', '“So it keeps slipping, and it’s wearing you down?”');
        a.later(700, function () { talk(a, 'co2-ll-bs', '“Yes. Exactly that.”'); a.text('co2-ll-tag', 'heard'); tone(a, 'co2-ll-tag', 'blue'); a.flash('co2-ll-t1'); });
      }, wait: 3600 },
      { line: llAt('# Level 3: global', '- Tone, energy', '- What is not said'), say: 'Sam adds: “…and the review is on Friday.” At <b>Level 3</b> Lena notices tone, pauses and body language.', run: function (a) {
        a.hide('co2-ll-bl'); llLvl(a, 2);
        talk(a, 'co2-ll-bs', '“…and the review is on Friday.”');
        CUES.forEach(function (c, k) { a.later(400 + k * 350, function () { a.show('co2-ll-c' + k); a.flash('co2-ll-c' + k); }); });
      }, wait: 3600 },
      { line: llAt('- Share it lightly'), say: 'She shares it <b>lightly</b>: “I noticed…”. Now the real issue comes out: presenting to the steering group.', run: function (a) {
        talk(a, 'co2-ll-bl', '“I noticed your voice dropped when you said ‘review’.”');
        a.later(800, function () {
          talk(a, 'co2-ll-bs', '“Honestly… I dread presenting to the steering group.”');
          a.text('co2-ll-tag', 'real issue'); tone(a, 'co2-ll-tag', 'green'); a.flash('co2-ll-t2');
        });
      }, wait: 3800 },
      { line: llAt('# Signs you slipped', '- You interrupt', '- You give advice', '- You start telling'), say: 'Everyone slips to Level 1. Learn the <b>signs</b>, so you can notice and come back.', run: function (a) {
        a.hide('co2-ll-bl co2-ll-bs co2-ll-cues co2-ll-tag'); mood(a, 'co2-ll-sam', 'hap');
        a.show('co2-ll-signs'); a.flash('co2-ll-signs');
      }, wait: 3200 },
      { line: llAt('# Talk-time check', '- The coach talks about', '- Silence is fine'), say: 'A quick check: the coach talks about a <b>third</b> or less. Silence is fine; count to five before you fill it.', run: function (a) {
        a.show('co2-ll-third'); a.flash('co2-ll-tt');
      }, wait: 3400 },
      { line: llAt('- Notice your level'), say: 'Listen at Level 2, notice at Level 3, and <b>catch yourself</b> at Level 1.', run: function (a) {
        llLvl(a, -1); a.show('co2-ll-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Feedforward ======================= */
  var ffCode = [
    '# Feedforward',
    '(Marshall Goldsmith’s exercise)',
    'Feedback looks back: what went wrong',
    'Feedforward looks ahead: what could help next',
    '',
    '# Why it helps',
    '- The past is fixed; next week is not',
    '- Less defending, more listening',
    '- Ideas, not judgements',
    '',
    '# How it works',
    '1. Pick one behaviour to improve',
    '2. Ask: “Two ideas for next time?”',
    '3. Listen and take notes',
    '4. Say only “Thank you”',
    '5. Don’t judge or defend',
    '6. Repeat with other people',
    '',
    '# Then',
    '- Choose the ideas you will try',
    '- Tell people what you picked',
    '- Check back in a few weeks',
    '',
    '# Keep in mind',
    '- Feedback on the past still matters',
    '- Use both: learn from it, then look ahead'
  ];
  var ffAt = finder(ffCode, 'feedforward');
  var PEOPLE = [['Ben', 'colleague', 'green'], ['Kai', 'product owner', 'amber'], ['Mo', 'designer', 'purple']];
  /* [person index, idea] — two ideas per person */
  var IDEAS = [[0, 'Send the agenda a day before'], [0, 'Put a time on each topic'],
    [1, 'Start with the decision needed'], [1, 'Stand-ups for quick updates'],
    [2, 'End five minutes early'], [2, 'Park side topics in a list']];
  var PICK = [1, 2];
  var ON_TIME = { before: 1, after: 4, of: 5 };
  if (IDEAS.length !== PEOPLE.length * 2 || PEOPLE.some(function (p, k) { return IDEAS.filter(function (d) { return d[0] === k; }).length !== 2; }) ||
      PICK.length !== 2 || ON_TIME.after <= ON_TIME.before || ON_TIME.after > ON_TIME.of) throw new Error('feedforward: data');
  var ffWho = function (a, k) {
    var p = PEOPLE[k]; a.text('co2-ff-oth-n', p[0]); a.text('co2-ff-oth-r', p[1]); tone(a, 'co2-ff-oth co2-ff-bo', p[2]); a.flash('co2-ff-oth');
  };
  var ffIdea = function (a, k) { a.show('co2-ff-i' + k); a.flash('co2-ff-i' + k); };
  var ffCount = function (a, n) { a.set('co2-ff-cnt', n + ' / ' + IDEAS.length); };
  var ffMeter = function (a, key) {
    var M = { def: ['defending', 'red', 'sad'], lis: ['listening', 'green', null], hap: ['open', 'green', 'hap'] }[key];
    a.show('co2-ff-tag'); a.text('co2-ff-tag', M[0]); tone(a, 'co2-ff-tag', M[1]); mood(a, 'co2-ff-ana', M[2]);
  };
  S.push({
    level: 'mid', id: 'feedforward', title: 'Feedforward', pillar: 'Feedback', file: 'feedforward.md',
    tag: 'Ask for <b>ideas for next time</b> instead of judgements about last time, listen, and just say “thank you”.',
    code: ffCode.join('\n'),
    html:
      I('co2-ff-line', 20, 46, '<div class="co2-half red" id="co2-ff-past"><b>← past</b><span>feedback: what went wrong</span></div>' +
        '<div class="co2-now">now</div>' +
        '<div class="co2-half green" id="co2-ff-fut"><b>future →</b><span>feedforward: what could help</span></div>', { w: 440, cls: 'co2-line hidden' }) +
      fig('co2-ff-ana', 48, 262, 'Ana', 'wants to improve', 'blue hidden') +
      fig('co2-ff-oth', 380, 262, 'Ben', 'colleague', 'green hidden') +
      bub('co2-ff-ba', 20, 168, 206, 'bl', 'blue') +
      bub('co2-ff-bo', 236, 168, 206, 'br', 'green') +
      I('co2-ff-tag', 136, 300, '', { cls: 'co2-tag gray hidden' }) +
      I('co2-ff-back', 20, 112, '<div class="hd">3 weeks later · meetings that end on time</div>' +
        '<div class="co2-cmp"><span class="chip gray">before: <b>' + ON_TIME.before + ' of ' + ON_TIME.of + '</b></span> → ' +
        '<span class="chip green">after: <b>' + ON_TIME.after + ' of ' + ON_TIME.of + '</b></span></div>', { w: 420, cls: 'card green hidden' }) +
      I('co2-ff-goal', 490, 46, '<div class="hd">one behaviour to improve</div><div class="co2-goal">Run shorter, focused meetings</div>', { w: 290, cls: 'card blue hidden' }) +
      I('co2-ff-ideas', 490, 132, '<div class="hd">ideas collected <b class="co2-hb" id="co2-ff-cnt">0 / ' + IDEAS.length + '</b></div>' + IDEAS.map(function (d, k) {
        var p = PEOPLE[d[0]];
        return '<div class="co2-idea ' + p[2] + ' hidden" id="co2-ff-i' + k + '"><i>' + p[0] + '</i><span>' + d[1] + '</span><b class="co2-star">★</b></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      moral('co2-ff-moral', 'Look back to learn, look ahead to improve, and say “thank you”'),
    steps: [
      { line: ffAt('# Feedforward', '(Marshall', 'Feedback looks back', 'Feedforward looks ahead'), say: '<b>Feedback</b> looks back at what went wrong. <b>Feedforward</b> asks what could help <b>next</b> time.', run: function (a) {
        a.show('co2-ff-line co2-ff-ana co2-ff-oth');
        a.later(300, function () { a.flash('co2-ff-past'); });
        a.later(800, function () { a.flash('co2-ff-fut'); });
      }, wait: 3200 },
      { line: ffAt('Feedback looks back'), say: 'Ben gives feedback on <b>last week</b>. Ana starts to <b>defend</b>, and stops listening.', run: function (a) {
        a.add('co2-ff-past', 'co2-on');
        talk(a, 'co2-ff-bo', '“Last week’s meeting ran 40 minutes over.”');
        a.later(800, function () { talk(a, 'co2-ff-ba', '“That wasn’t my fault, the demo broke!”'); ffMeter(a, 'def'); });
      }, wait: 3400 },
      { line: ffAt('- The past is fixed', '1. Pick one behaviour'), say: 'Feedforward starts with <b>one behaviour</b> Ana wants to improve: shorter, focused meetings.', run: function (a) {
        a.hide('co2-ff-ba co2-ff-bo co2-ff-tag'); mood(a, 'co2-ff-ana', null);
        a.rm('co2-ff-past', 'co2-on'); a.add('co2-ff-fut', 'co2-on');
        a.show('co2-ff-goal'); a.flash('co2-ff-goal');
      }, wait: 3200 },
      { line: ffAt('2. Ask: “Two ideas', '3. Listen and take notes', '- Ideas, not judgements'), say: 'She asks Ben for <b>two ideas</b> for next time, listens, and writes them down.', run: function (a) {
        talk(a, 'co2-ff-ba', '“Any two ideas to make my meetings shorter?”');
        a.later(800, function () {
          talk(a, 'co2-ff-bo', '“Send the agenda a day before. And put a time on each topic.”');
          a.show('co2-ff-ideas'); ffIdea(a, 0); ffIdea(a, 1); ffCount(a, 2);
        });
      }, wait: 3800 },
      { line: ffAt('4. Say only', '5. Don’t judge', '- Less defending'), say: 'Her only answer: “<b>Thank you</b>.” No “yes, but…”. No defending, so she keeps listening.', run: function (a) {
        talk(a, 'co2-ff-ba', '“Thank you.”'); a.hide('co2-ff-bo'); ffMeter(a, 'lis');
      }, wait: 3000 },
      { line: ffAt('6. Repeat with other people'), say: 'She repeats it with <b>Kai</b> and <b>Mo</b>. A few minutes each, and she has six ideas.', run: function (a) {
        a.hide('co2-ff-ba');
        ffWho(a, 1); ffIdea(a, 2); ffIdea(a, 3); ffCount(a, 4);
        a.later(900, function () { ffWho(a, 2); ffIdea(a, 4); ffIdea(a, 5); ffCount(a, 6); });
      }, wait: 3400 },
      { line: ffAt('- Choose the ideas', '- Tell people what'), say: 'Ana <b>chooses two</b> ideas to try, and tells everyone what she picked.', run: function (a) {
        a.add('co2-ff-ideas', 'co2-picking');
        PICK.forEach(function (k) { a.add('co2-ff-i' + k, 'co2-pick'); a.flash('co2-ff-i' + k); });
        talk(a, 'co2-ff-ba', '“Thanks all. I’m trying the topic times and the decision first.”'); ffMeter(a, 'hap');
      }, wait: 3600 },
      { line: ffAt('- Check back in a few weeks'), say: 'Three weeks later she <b>checks back</b>: more meetings now end on time.', run: function (a) {
        a.hide('co2-ff-ba co2-ff-tag'); a.show('co2-ff-back'); a.flash('co2-ff-back');
        mood(a, 'co2-ff-oth', 'hap');
      }, wait: 3200 },
      { line: ffAt('- Feedback on the past', '- Use both'), say: 'Feedback still matters. Use <b>both</b>: learn from the past, then look ahead.', run: function (a) {
        a.add('co2-ff-past', 'co2-on'); a.show('co2-ff-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Coaching Goals that Stick ======================= */
  var gsCode = [
    '# Coaching Goals that Stick',
    '(the G in GROW, done well)',
    '',
    '# A good goal is',
    '- Owned: the coachee chose it',
    '- Positive: toward something, not away',
    '- Specific: what, how much, by when',
    '- In their control',
    '',
    '# Three kinds of goal',
    '- End goal: the big outcome',
    '- Performance goal: a level you reach',
    '- Process goal: what you do each week',
    '',
    '# If–then plans',
    '- “If <moment>, then I will <action>”',
    '- Ties the goal to a real moment',
    '(implementation intentions, Gollwitzer)',
    '',
    '# Check commitment',
    '- “On 1–10, how committed are you?”',
    '- Below 8? Ask what would raise it',
    '- Or make the goal smaller',
    '',
    '# Remember',
    '- The coach asks; the coachee decides'
  ];
  var gsAt = finder(gsCode, 'goal-setting');
  var CHK = ['owned', 'positive', 'specific', 'in their control'];
  /* each draft goal: label, text, pass/fail per check */
  var DRAFT = [
    ['draft 1', '“My manager says I must be less bad at presenting.”', [0, 0, 0, 1]],
    ['draft 2', '“I want everyone to love my talk.”', [1, 1, 0, 0]],
    ['draft 3', '“Give the 10-minute team update at the March all-hands, after two rehearsals.”', [1, 1, 1, 1]]
  ];
  var SCORE = DRAFT.map(function (d) { return d[2].reduce(function (s, v) { return s + v; }, 0); });
  var COMMIT = [6, 8], COMMIT_OK = 8;
  if (SCORE.join() !== '1,2,4' || DRAFT.some(function (d) { return d[2].length !== CHK.length; }) ||
      COMMIT[0] >= COMMIT_OK || COMMIT[1] < COMMIT_OK) throw new Error('goal-setting: data');
  var gsDraft = function (a, k) {
    var d = DRAFT[k];
    a.show('co2-gs-goal'); a.set('co2-gs-gl', d[0]); a.text('co2-gs-gt', d[1]);
    d[2].forEach(function (v, j) {
      a.text('co2-gs-m' + j, v ? '✓' : '✗'); tone(a, 'co2-gs-c' + j, v ? 'green' : 'red');
      a.later(300 + j * 200, function () { a.flash('co2-gs-c' + j); });
    });
    a.set('co2-gs-sc', SCORE[k] + ' / ' + CHK.length); tone(a, 'co2-gs-sc', SCORE[k] === CHK.length ? 'green' : SCORE[k] > 1 ? 'amber' : 'red');
  };
  var gsCommit = function (a, n) {
    for (var k = 0; k < 10; k++) { if (k < n) a.add('co2-gs-s' + k, 'co2-fill'); else a.rm('co2-gs-s' + k, 'co2-fill'); }
    a.set('co2-gs-cv', n + ' / 10'); tone(a, 'co2-gs-cm', n >= COMMIT_OK ? 'green' : 'amber');
  };
  var LADDER = [['end goal', 'become a team lead next year', 'purple'], ['performance goal', 'a clear 10-minute March update', 'blue'], ['process goal', 'rehearse out loud twice a week', 'green']];
  S.push({
    level: 'mid', id: 'goal-setting', title: 'Coaching Goals that Stick', pillar: 'Goals', file: 'goal-setting.md',
    tag: 'Help the coachee turn a vague wish into a goal that is <b>theirs</b>, clear, in their control, and tied to a real moment.',
    code: gsCode.join('\n'),
    html:
      fig('co2-gs-lena', 48, 262, 'Lena', 'coach', 'blue hidden') +
      fig('co2-gs-tom', 380, 262, 'Tom', 'coachee · analyst', 'purple hidden') +
      I('co2-gs-goal', 20, 46, '<div class="hd">goal · <b class="co2-hb" id="co2-gs-gl">–</b></div><div class="co2-goal" id="co2-gs-gt"></div>', { w: 420, cls: 'card purple hidden' }) +
      bub('co2-gs-bl', 20, 172, 206, 'bl', 'blue') +
      bub('co2-gs-bt', 236, 172, 206, 'br', 'purple') +
      I('co2-gs-chk', 490, 46, '<div class="hd">a good goal is… <b id="co2-gs-sc" class="co2-sc gray">– / ' + CHK.length + '</b></div>' + CHK.map(function (c, k) {
        return '<div class="co2-row gray" id="co2-gs-c' + k + '"><i id="co2-gs-m' + k + '">·</i><b>' + c + '</b></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('co2-gs-lad', 490, 46, '<div class="hd">three kinds of goal</div>' + LADDER.map(function (l, k) {
        return '<div class="co2-rung ' + l[2] + '" id="co2-gs-r' + k + '"><b>' + l[0] + '</b><span>' + l[1] + '</span></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('co2-gs-if', 490, 240, '<div class="hd">if–then plan</div><div class="co2-if"><b>IF</b> it’s Tuesday, 8:30 at my desk,<br><b>THEN</b> I rehearse out loud for 15 min.</div>', { w: 290, cls: 'card green hidden' }) +
      I('co2-gs-cm', 490, 324, '<div class="hd">commitment <b class="co2-hb" id="co2-gs-cv">– / 10</b></div><div class="co2-scale">' +
        Array.apply(null, Array(10)).map(function (x, k) { return '<span id="co2-gs-s' + k + '"' + (k + 1 === COMMIT_OK ? ' class="co2-ok"' : '') + '>' + (k + 1) + '</span>'; }).join('') +
        '</div>', { w: 290, cls: 'card amber hidden' }) +
      moral('co2-gs-moral', 'The coach asks; the coachee decides. Theirs, clear, and tied to a moment'),
    steps: [
      { line: gsAt('# Coaching Goals that Stick', '(the G in GROW'), say: 'The <b>G</b> in GROW is the goal. A weak goal makes the rest of the session drift.', run: function (a) {
        a.show('co2-gs-lena co2-gs-tom co2-gs-chk');
        talk(a, 'co2-gs-bl', '“What would you like to work on?”');
      }, wait: 2800 },
      { line: gsAt('- Owned', '- Positive'), say: 'Tom’s first goal is <b>not his</b>, and it is about moving <b>away</b> from something. Only 1 of 4.', run: function (a) {
        talk(a, 'co2-gs-bt', '“My manager says I must be less bad at presenting.”'); mood(a, 'co2-gs-tom', 'sad');
        a.later(600, function () { gsDraft(a, 0); });
      }, wait: 3600 },
      { line: gsAt('- In their control'), say: 'Lena asks what <b>he</b> wants. Better, but “everyone loves it” is <b>not in his control</b>.', run: function (a) {
        talk(a, 'co2-gs-bl', '“And what do <i>you</i> want from it?”'); mood(a, 'co2-gs-tom', null);
        a.later(700, function () { talk(a, 'co2-gs-bt', '“I want everyone to love my talk.”'); gsDraft(a, 1); });
      }, wait: 3600 },
      { line: gsAt('- Specific'), say: '“What would you <b>see</b>, and by when?” Now the goal is specific, dated and his: <b>4 of 4</b>.', run: function (a) {
        talk(a, 'co2-gs-bl', '“What would you see, and by when?”');
        a.later(700, function () { talk(a, 'co2-gs-bt', '“The March update, rehearsed twice.”'); gsDraft(a, 2); mood(a, 'co2-gs-tom', 'hap'); });
      }, wait: 3800 },
      { line: gsAt('# Three kinds of goal', '- End goal', '- Performance goal', '- Process goal'), say: 'Link <b>three kinds</b> of goal: the big outcome, a level to reach, and what he <b>does</b> each week.', run: function (a) {
        a.hide('co2-gs-chk co2-gs-bl co2-gs-bt'); a.show('co2-gs-lad');
        LADDER.forEach(function (l, k) { a.later(k * 300, function () { a.flash('co2-gs-r' + k); }); });
      }, wait: 3400 },
      { line: gsAt('# If–then plans', '- “If <moment>', '- Ties the goal', '(implementation'), say: 'An <b>if–then</b> plan ties the process goal to a real moment, so it doesn’t depend on willpower alone.', run: function (a) {
        a.add('co2-gs-r2', 'co2-on'); a.show('co2-gs-if'); a.flash('co2-gs-if');
      }, wait: 3400 },
      { line: gsAt('- “On 1–10'), say: 'Lena checks <b>commitment</b>: “On 1 to 10?” Tom says <b>' + COMMIT[0] + '</b>.', run: function (a) {
        talk(a, 'co2-gs-bl', '“On 1 to 10, how committed are you?”');
        a.later(700, function () { talk(a, 'co2-gs-bt', '“About a ' + COMMIT[0] + '.”'); a.show('co2-gs-cm'); gsCommit(a, COMMIT[0]); });
      }, wait: 3400 },
      { line: gsAt('- Below 8?', '- Or make the goal smaller'), say: 'Below 8, so she asks what would <b>raise</b> it. A rehearsal partner takes it to <b>' + COMMIT[1] + '</b>.', run: function (a) {
        talk(a, 'co2-gs-bl', '“What would make it an ' + COMMIT_OK + '?”');
        a.later(700, function () { talk(a, 'co2-gs-bt', '“If Jo rehearses with me. Then ' + COMMIT[1] + '.”'); gsCommit(a, COMMIT[1]); mood(a, 'co2-gs-tom', 'hap'); });
      }, wait: 3600 },
      { line: gsAt('- The coach asks'), say: 'Throughout, the coach only <b>asks</b>. The goal and the plan are Tom’s, which is why they stick.', run: function (a) {
        a.hide('co2-gs-bl co2-gs-bt'); a.show('co2-gs-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'listening-levels': {
      facts: [
        ['Level 1 · internal', 'attention on your own thoughts, opinions and next reply'],
        ['Level 2 · focused', 'attention on the other person’s words, meaning and feelings'],
        ['Level 3 · global', 'attention on everything: tone, energy, pace, pauses, posture, the mood in the room'],
        ['Source', 'the three levels come from the Co-Active coaching model (Kimsey-House and colleagues)'],
        ['Paraphrase', 'say back what you heard in your own words; it shows you listened and lets them correct you'],
        ['Talk time', 'many coaches aim to speak a third of the time or less']
      ],
      pitfalls: [
        'Thinking Level 1 is “bad”: you need it to notice your own reactions. Just don’t stay there while coaching.',
        'Guessing at Level 3 and stating it as fact (“You’re scared”). Offer it lightly: “I noticed…”.',
        'Paraphrasing like a parrot, word for word. Use your own words and check: “Is that right?”',
        'Filling every silence. A pause is often where the thinking happens.'
      ],
      uses: [
        'One-to-ones and coaching conversations.',
        'Mentoring: hear the question behind the question.',
        'Stand-ups and retros: notice who is quiet, not just who speaks.',
        'Video calls: watch energy and pauses, since body language is harder to read.'
      ],
      interview: [
        { q: 'A team member brings you a problem and you already know the answer. What do you do?', a: 'Notice the pull to Level 1 and hold the advice. Paraphrase first, ask an open question, and see what they come up with. Offer your idea later, as one option, if they still need it.' },
        { q: 'How do you know you are listening well?', a: 'They talk most of the time, you can summarise what they said in a way they agree with, and you notice more than the words: tone, pauses and what is not said.' }
      ]
    },
    'feedforward': {
      facts: [
        ['Feedforward', 'asking for suggestions for the future rather than judgements about the past'],
        ['Origin', 'an exercise made popular by executive coach Marshall Goldsmith'],
        ['The rule', 'the receiver only listens, takes notes and says “thank you”; no defending'],
        ['Small and fast', 'one behaviour, two ideas, a few minutes per person'],
        ['Follow-up', 'tell people what you chose and check back; it makes change visible']
      ],
      pitfalls: [
        'Saying “yes, but…” or explaining why an idea won’t work.',
        'Picking a vague behaviour (“be better”) that people can’t give ideas for.',
        'Trying every idea at once. Choose one or two.',
        'Dropping feedback completely: some past events still need to be discussed and learned from.'
      ],
      uses: [
        'Personal development goals and performance reviews.',
        'Team retros: “one idea for next sprint” instead of blame.',
        'Mentoring: the mentor offers ideas, the mentee chooses.',
        'Leadership workshops: pairs swap feedforward in quick rounds.'
      ],
      interview: [
        { q: 'What is the difference between feedback and feedforward?', a: 'Feedback looks at what already happened and often triggers defence. Feedforward asks for ideas for next time, which you can’t argue with, so people listen and act more easily.' },
        { q: 'A colleague gives you a feedforward idea you think is poor. How do you respond?', a: 'Say “thank you” and write it down. You don’t have to use it; you choose later which ideas to try.' }
      ]
    },
    'goal-setting': {
      facts: [
        ['G in GROW', 'Goal, Reality, Options, Will: John Whitmore’s coaching model starts with the goal'],
        ['Owned', 'people work harder for goals they chose than for goals handed to them'],
        ['Approach goals', 'goals toward something (“present clearly”) tend to motivate better than avoid goals (“stop being bad”)'],
        ['End / performance / process', 'the outcome you want, the level you can reach, the actions you control each week'],
        ['If–then plans', 'Peter Gollwitzer’s “implementation intentions”: research shows they make follow-through more likely'],
        ['Commitment scale', 'a quick 1–10 check; a low score means change the goal or the plan, not push harder']
      ],
      pitfalls: [
        'Writing the goal for the coachee.',
        'Accepting a goal about other people’s reactions (“everyone loves it”).',
        'Stopping at the end goal with no weekly process goal.',
        'Ignoring a low commitment score and hoping for the best.'
      ],
      uses: [
        'The opening of any coaching session.',
        'Development plans and one-to-ones.',
        'Mentoring agreements: what the mentee wants by the end.',
        'Your own goals: write an if–then plan for one habit this week.'
      ],
      interview: [
        { q: 'A coachee says “I want to be more confident.” How do you help them sharpen it?', a: 'Ask what they would see or do if they were more confident, in which situation, and by when. Then check it is in their control and link a weekly action and an if–then plan.' },
        { q: 'The coachee rates their commitment 5 out of 10. What next?', a: 'Ask what would raise it by two or three points, or make the goal smaller. Don’t push; the coachee decides.' }
      ]
    }
  });
})();
