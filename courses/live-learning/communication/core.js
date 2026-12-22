/* Communication & Influence track — Foundations (level 'core'): clear messages, active listening,
 * storytelling. Stage is 800 x 450 px. The right panel is a NOTES panel (lang: 'notes'); each step
 * highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a line is
 * missing, so notes and steps cannot drift apart). People are simple schematic SVG figures with
 * fictional names (managers wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (cm1-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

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
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="cm1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cm1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cm1-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cm1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cm1-eye" cx="27" cy="18.5" r="1.8"/><circle class="cm1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cm1-mo cm1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cm1-mo cm1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cm1-mo cm1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'cm1-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'cm1-hap cm1-sad'); if (m) a.add(id, 'cm1-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cm1-bub cm1-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var tag = function (a, id, text, t) { a.text(id, text); tone(a, id, t); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Clear Messages ======================= */
  var clCode = [
    '# Clear Messages',
    'Busy readers decide in seconds',
    'Put the bottom line first',
    '',
    '# The buried message',
    '- Written in time order: first we did…',
    '- The point arrives last, or never',
    '',
    '# Bottom line first',
    '- 1. Main point: what you want or found',
    '- 2. Two or three key reasons',
    '- 3. Details only if they ask',
    '',
    '# Pyramid principle (Barbara Minto)',
    '- One idea at the top',
    '- Supporting points below, grouped',
    '- Each level answers “why?” or “how?”',
    '',
    '# Make it clear',
    '- One message per email or slide',
    '- Say the ask and the deadline',
    '- Short sentences, plain words',
    '',
    '# Quick test',
    '- Can you say it in one sentence?',
    '- Will they know what to do next?'
  ];
  var clAt = finder(clCode, 'clear-message');
  /* reading clock: each line takes READ_S seconds; the manager gives a message BUDGET seconds */
  var READ_S = 8, BUDGET = 30, SCALE = 50;
  var COST_A = 40, COST_B = 28; /* tenths of ¥1M a year: ¥4.0M vs ¥2.8M */
  var SAVE = COST_A - COST_B;
  var OLD = ['Mon: met both vendors', 'Tue: checked their prices', 'Wed: ran our 2 tests', 'Thu: compared the costs', 'So: I suggest Tool B. OK by Friday?'];
  var OLD_POINT = OLD.length - 1, NEW_POINT = 0;
  var tOld = (OLD_POINT + 1) * READ_S, tNew = (NEW_POINT + 1) * READ_S;
  var pct = function (s) { return Math.round(s / SCALE * 100) + '%'; };
  var m1 = function (t) { return '¥' + (t / 10).toFixed(1) + 'M'; };
  if (SAVE !== 12 || tOld !== 40 || tNew !== 8 || !(tOld > BUDGET && tNew < BUDGET)) throw new Error('clear-message: data');
  var NEW = [
    'Let’s choose Tool B. Please OK it by Friday.',
    '• Saves ' + m1(SAVE) + ' a year (' + m1(COST_B) + ' vs ' + m1(COST_A) + ')',
    '• Passed both of our tests',
    '• Ready to start in 2 weeks',
    'Details: test notes attached'
  ];
  var clLines = function (p, rows, key) {
    return rows.map(function (t, k) {
      return '<div class="cm1-ln' + (k === key ? ' cm1-key' : '') + (p === 'n' && k === rows.length - 1 ? ' cm1-det' : '') + '" id="cm1-cl-' + p + k + '">' + t + '</div>';
    }).join('');
  };
  var clBar = function (id, label, sec, t) {
    return '<div class="cm1-brow"><span>' + label + '</span><div class="cm1-track"><i class="cm1-fill ' + t + '" id="' + id + '"></i>' +
      '<em class="cm1-limit" style="left:' + pct(BUDGET) + '"></em></div><b id="' + id + '-v">' + sec + ' s</b></div>';
  };
  S.push({
    level: 'core', id: 'clear-message', title: 'Clear Messages', pillar: 'Structure', file: 'clear-message.md',
    tag: 'Put the <b>bottom line first</b>, then the reasons: the pyramid principle in one email.',
    code: clCode.join('\n'),
    html:
      I('cm1-cl-old', 20, 46, '<div class="hd">To: Leo · Re: this week</div>' + clLines('o', OLD, OLD_POINT), { w: 310, cls: 'card gray cm1-msg hidden' }) +
      I('cm1-cl-new', 20, 46, '<div class="hd">To: Leo · Tool B: your OK by Fri?</div>' + clLines('n', NEW, NEW_POINT), { w: 310, cls: 'card green cm1-msg hidden' }) +
      fig('cm1-cl-leo', 392, 150, 'Leo', 'manager', 'amber cm1-mgr hidden') +
      fig('cm1-cl-mina', 392, 292, 'Mina', 'analyst', 'blue hidden') +
      bub('cm1-cl-bl', 338, 66, 116, 'br', 'amber') +
      I('cm1-cl-clock', 490, 46, '<div class="hd">time until Leo finds the point</div>' +
        clBar('cm1-cl-f0', 'time order', tOld, 'red') + clBar('cm1-cl-f1', 'bottom line first', tNew, 'green') +
        '<div class="cm1-cap">▏ Leo’s ' + BUDGET + ' s budget · ' + READ_S + ' s a line</div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('cm1-cl-pyr', 490, 196, '<div class="hd">pyramid principle</div>' +
        '<div class="cm1-ptop" id="cm1-cl-p0">Choose Tool B</div>' +
        '<svg class="cm1-plink" id="cm1-cl-pl" viewBox="0 0 266 26" aria-hidden="true"><path d="M133 0 L44 26 M133 0 L133 26 M133 0 L222 26"/></svg>' +
        '<div class="cm1-prow" id="cm1-cl-pr"><span>cheaper</span><span>tested</span><span>ready soon</span></div>' +
        '<div class="cm1-cap" id="cm1-cl-pq">each box answers “why?”</div>',
        { w: 290, cls: 'card purple hidden' }) +
      I('cm1-cl-tips', 20, 300, '<span class="chip green">✓ one message</span> <span class="chip green">✓ ask + date</span> <span class="chip green">✓ plain words</span>',
        { w: 370, cls: 'cm1-chips hidden' }) +
      I('cm1-cl-test', 20, 346, '<span class="chip purple">? one sentence</span> <span class="chip purple">? next step clear</span>', { w: 370, cls: 'cm1-chips hidden' }) +
      moral('cm1-cl-moral', 'Lead with the point, then give the reasons'),
    steps: [
      { line: clAt('# Clear Messages', 'Busy readers', 'Put the bottom line'), say: 'Leo is a busy manager. Like most readers, he decides in <b>seconds</b> whether a message needs him.', run: function (a) {
        a.show('cm1-cl-leo cm1-cl-mina cm1-cl-clock');
        a.css('cm1-cl-f0 cm1-cl-f1', 'width', '0%'); a.hide('cm1-cl-f0-v cm1-cl-f1-v');
      }, wait: 3000 },
      { line: clAt('# The buried message', '- Written in time order'), say: 'Mina sends her update in <b>time order</b>: Monday, Tuesday, Wednesday… It feels natural to write that way.', run: function (a) {
        a.show('cm1-cl-old'); a.send('cm1-cl-mina', 'cm1-cl-leo', '✉');
      }, wait: 3200 },
      { line: clAt('- The point arrives last'), say: 'Leo reads for 30 seconds and stops. The <b>point</b> was in the last line, so he never sees the request.', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.later(250 * k, function () { a.add('cm1-cl-o' + k, 'cm1-read'); }); });
        a.add('cm1-cl-o4', 'cm1-miss');
        a.css('cm1-cl-f0', 'width', pct(tOld)); a.show('cm1-cl-f0-v');
        a.later(1100, function () { mood(a, 'cm1-cl-leo', 'sad'); talk(a, 'cm1-cl-bl', 'Too long. What do you need?'); });
      }, wait: 3800 },
      { line: clAt('# Bottom line first', '- 1. Main point'), say: 'Mina rewrites it: the <b>bottom line first</b>. The ask is in the subject and the very first line.', run: function (a) {
        a.hide('cm1-cl-old cm1-cl-bl'); mood(a, 'cm1-cl-leo', null);
        a.show('cm1-cl-new'); a.add('cm1-cl-n1 cm1-cl-n2 cm1-cl-n3 cm1-cl-n4', 'cm1-off');
        a.css('cm1-cl-f1', 'width', pct(tNew)); a.show('cm1-cl-f1-v'); a.flash('cm1-cl-n0');
      }, wait: 3400 },
      { line: clAt('- 2. Two or three key reasons'), say: 'Then <b>three reasons</b>, one per line. The saving is ' + m1(COST_A) + ' − ' + m1(COST_B) + ' = <b>' + m1(SAVE) + '</b> a year.', run: function (a) {
        a.rm('cm1-cl-n1 cm1-cl-n2 cm1-cl-n3', 'cm1-off'); a.flash('cm1-cl-n1 cm1-cl-n2 cm1-cl-n3');
      }, wait: 3400 },
      { line: clAt('- 3. Details only'), say: 'The Monday-to-Thursday story becomes <b>details</b>: attached, for anyone who wants them.', run: function (a) {
        a.rm('cm1-cl-n4', 'cm1-off'); a.flash('cm1-cl-n4');
      }, wait: 3000 },
      { line: clAt('# Pyramid principle', '- One idea at the top', '- Supporting points', '- Each level answers'), say: 'This is the <b>pyramid principle</b>: one idea on top, grouped reasons below. Each box answers “why?”.', run: function (a) {
        a.show('cm1-cl-pyr'); a.flash('cm1-cl-p0');
      }, wait: 3600 },
      { line: clAt('- One message per email', '- Say the ask and', '- Short sentences'), say: 'Keep <b>one message</b> per email, say the ask and the deadline, and use plain words. Leo replies in a minute.', run: function (a) {
        a.show('cm1-cl-tips'); a.send('cm1-cl-leo', 'cm1-cl-mina', 'OK ✓', 'ok');
        mood(a, 'cm1-cl-leo', 'hap'); mood(a, 'cm1-cl-mina', 'hap');
        a.later(600, function () { talk(a, 'cm1-cl-bl', 'Approved. Go ahead!'); });
      }, wait: 3600 },
      { line: clAt('# Quick test', '- Can you say it', '- Will they know'), say: 'Quick test before you send: can you say it in <b>one sentence</b>, and will they know the <b>next step</b>?', run: function (a) {
        a.show('cm1-cl-test'); a.flash('cm1-cl-test');
      }, wait: 3200 },
      { say: 'Lead with the <b>point</b>, then give the reasons.', run: function (a) {
        a.show('cm1-cl-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Active Listening ======================= */
  var alCode = [
    '# Active Listening',
    'Listen to understand, not to reply',
    '(idea from psychologist Carl Rogers)',
    '',
    '# Common traps',
    '- Planning your answer while they talk',
    '- Jumping to advice or fixes',
    '- “Me too” stories that take the floor',
    '',
    '# Three moves',
    '- 1. Listen: full attention, no interrupting',
    '- 2. Paraphrase: “So what I hear is…”',
    '- 3. Ask: open questions, “What…? How…?”',
    '',
    '# Paraphrase well',
    '- Short, in your own words',
    '- Name the feeling too: “sounds stressful”',
    '- Check: “Did I get that right?”',
    '',
    '# Open questions',
    '- “What’s the hardest part?”',
    '- “What would help most?”',
    '- Avoid “Why didn’t you…?” (sounds like blame)',
    '',
    '# Signs it works',
    '- They say “Yes, exactly”',
    '- They talk more and find their own next step'
  ];
  var alAt = finder(alCode, 'active-listening');
  /* talk time in seconds for the two versions of the same 1-minute chat */
  var TALK = [{ you: 42, sam: 18 }, { you: 15, sam: 45 }];
  var share = TALK.map(function (t) { return Math.round(t.you / (t.you + t.sam) * 100); });
  if (TALK[0].you + TALK[0].sam !== 60 || TALK[1].you + TALK[1].sam !== 60 || share[0] !== 70 || share[1] !== 25) throw new Error('active-listening: data');
  var TRAPS = ['planning your answer', 'jumping to advice', '“me too” stories'];
  var MOVES = [['Listen', 'full attention'], ['Paraphrase', 'in your own words'], ['Ask', 'open questions']];
  var alBar = function (k, label) {
    return '<div class="cm1-srow cm1-off" id="cm1-al-s' + k + '"><span>' + label + '</span><div class="cm1-stack">' +
      '<i class="blue" style="width:' + share[k] + '%">' + share[k] + '%</i><i class="purple" style="width:' + (100 - share[k]) + '%">' + (100 - share[k]) + '%</i></div></div>';
  };
  S.push({
    level: 'core', id: 'active-listening', title: 'Active Listening', pillar: 'Listening', file: 'active-listening.md',
    tag: 'Three moves: <b>listen</b>, <b>paraphrase</b>, <b>ask</b>. Understand first, and people find their own way forward.',
    code: alCode.join('\n'),
    html:
      fig('cm1-al-you', 50, 262, 'You', 'team lead', 'blue hidden') +
      fig('cm1-al-sam', 380, 262, 'Sam', 'developer', 'purple hidden') +
      bub('cm1-al-bs', 246, 64, 204, 'br', 'purple') +
      bub('cm1-al-by', 40, 150, 204, 'bl', 'blue') +
      I('cm1-al-th', 30, 52, '', { w: 200, cls: 'cm1-bub cm1-th blue hidden' }) +
      I('cm1-al-tag', 262, 300, '', { cls: 'cm1-tag gray hidden' }) +
      I('cm1-al-card', 490, 46, '<div class="hd" id="cm1-al-hd">common traps</div>' +
        TRAPS.map(function (t, k) { return '<div class="cm1-mv red cm1-off" id="cm1-al-t' + k + '"><i>✗</i>' + t + '</div>'; }).join('') +
        MOVES.map(function (m, k) { return '<div class="cm1-mv green cm1-off" id="cm1-al-m' + k + '"><i>' + (k + 1) + '</i><b>' + m[0] + '</b><span>' + m[1] + '</span></div>'; }).join(''),
        { w: 290, cls: 'card gray hidden' }) +
      I('cm1-al-share', 490, 214, '<div class="hd">who talks in a 1-minute chat</div>' +
        '<div class="cm1-key2"><i class="blue"></i>You <i class="purple"></i>Sam</div>' +
        alBar(0, 'first try') + alBar(1, 'second try'), { w: 290, cls: 'card gray hidden' }) +
      moral('cm1-al-moral', 'Understand first: listen, paraphrase, then ask'),
    steps: [
      { line: alAt('# Active Listening', 'Listen to understand', '(idea from'), say: 'Sam comes to you, worried. <b>Active listening</b> means listening to understand, not to reply.', run: function (a) {
        a.show('cm1-al-you cm1-al-sam'); mood(a, 'cm1-al-sam', 'sad');
        talk(a, 'cm1-al-bs', 'The release is in 3 days and the tests keep failing…');
      }, wait: 3200 },
      { line: alAt('# Common traps', '- Planning your answer'), say: 'Trap one: you are already <b>planning your answer</b> while Sam is still talking.', run: function (a) {
        a.show('cm1-al-card cm1-al-th'); a.text('cm1-al-th', 'I know the fix: add two more people…'); a.flash('cm1-al-th');
        a.rm('cm1-al-t0', 'cm1-off'); a.flash('cm1-al-t0');
      }, wait: 3200 },
      { line: alAt('- Jumping to advice', '- “Me too” stories'), say: 'Then you jump to <b>advice</b> and a “me too” story. Sam goes quiet; you did most of the talking.', run: function (a) {
        a.hide('cm1-al-th');
        talk(a, 'cm1-al-by', 'Just work the weekend. When I had a release like this, I…');
        a.rm('cm1-al-t1 cm1-al-t2', 'cm1-off');
        a.later(700, function () { tag(a, 'cm1-al-tag', 'shuts down', 'red'); a.show('cm1-al-share'); a.rm('cm1-al-s0', 'cm1-off'); a.flash('cm1-al-s0'); });
      }, wait: 3800 },
      { line: alAt('# Three moves', '- 1. Listen'), say: 'Rewind. Move 1: <b>listen</b> with full attention. No phone, no interrupting. Sam says more.', run: function (a) {
        a.hide('cm1-al-by'); a.text('cm1-al-hd', 'three moves'); a.add('cm1-al-t0 cm1-al-t1 cm1-al-t2', 'cm1-off');
        a.rm('cm1-al-m0', 'cm1-off'); a.add('cm1-al-m0', 'cm1-on'); a.add('cm1-al-you', 'glow');
        tag(a, 'cm1-al-tag', 'talking', 'blue');
        talk(a, 'cm1-al-bs', '…the date is fixed, and I feel alone with it.');
      }, wait: 3400 },
      { line: alAt('- 2. Paraphrase', '- Short, in your own', '- Name the feeling'), say: 'Move 2: <b>paraphrase</b>. Say it back, short, in your own words, and name the <b>feeling</b>.', run: function (a) {
        a.rm('cm1-al-you', 'glow'); a.rm('cm1-al-m0', 'cm1-on'); a.rm('cm1-al-m1', 'cm1-off'); a.add('cm1-al-m1', 'cm1-on');
        talk(a, 'cm1-al-by', 'So the tests fail, the date is fixed, and you feel alone with it. Sounds stressful.');
      }, wait: 3800 },
      { line: alAt('- Check: “Did I', '- They say “Yes, exactly”'), say: 'Then <b>check</b>: “Did I get that right?” “Yes, exactly.” Sam feels heard.', run: function (a) {
        talk(a, 'cm1-al-by', 'Did I get that right?');
        a.later(700, function () { talk(a, 'cm1-al-bs', 'Yes, exactly.'); mood(a, 'cm1-al-sam', null); tag(a, 'cm1-al-tag', 'feels heard', 'green'); });
      }, wait: 3200 },
      { line: alAt('- 3. Ask', '- “What would help most?”', '- Avoid “Why didn’t'), say: 'Move 3: <b>ask</b> an open question, “What would help most?”. Avoid “Why didn’t you…?”: it sounds like blame.', run: function (a) {
        a.rm('cm1-al-m1', 'cm1-on'); a.rm('cm1-al-m2', 'cm1-off'); a.add('cm1-al-m2', 'cm1-on');
        talk(a, 'cm1-al-by', 'What would help most?');
        a.later(800, function () { talk(a, 'cm1-al-bs', 'A second reviewer for two days.'); });
      }, wait: 3600 },
      { line: alAt('# Signs it works', '- They talk more'), say: 'Now Sam talks <b>' + (100 - share[1]) + '%</b> of the time, not ' + (100 - share[0]) + '%, and finds the next step alone.', run: function (a) {
        a.rm('cm1-al-m2', 'cm1-on'); a.rm('cm1-al-s1', 'cm1-off'); a.flash('cm1-al-s1');
        a.hide('cm1-al-by'); mood(a, 'cm1-al-sam', 'hap'); mood(a, 'cm1-al-you', 'hap');
        talk(a, 'cm1-al-bs', 'I’ll ask Ana to review today. Thanks!');
        tag(a, 'cm1-al-tag', 'own next step', 'green');
      }, wait: 3600 },
      { say: 'Understand first: <b>listen</b>, <b>paraphrase</b>, then <b>ask</b>.', run: function (a) {
        a.show('cm1-al-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Storytelling ======================= */
  var stCode = [
    '# Storytelling',
    'A list of facts is easy to forget',
    'A short story gives the facts a shape',
    '',
    '# Situation – Complication – Resolution',
    '- Situation: the shared starting point',
    '- Complication: what changed, the problem',
    '- Resolution: your idea, the proof, the ask',
    '',
    '# Situation',
    '- Something the audience already agrees with',
    '  “We answer 200 tickets a day.”',
    '',
    '# Complication',
    '- The tension that makes them care',
    '  “Since March, the wait doubled to 2 days.”',
    '',
    '# Resolution',
    '- Your answer and what it changes',
    '  “A FAQ bot can answer 40%: 80 a day.”',
    '',
    '# Make it human',
    '- One real person: “Kenji waited 3 days”',
    '- Concrete numbers, not vague adjectives',
    '',
    '# Keep it short',
    '- Under a minute for the core story',
    '- End with a clear ask'
  ];
  var stAt = finder(stCode, 'storytelling');
  var TICKETS = 200, BOT_PCT = 40, WAIT0 = 1, WAIT1 = 2, KENJI = 3, WPM = 150;
  var botN = TICKETS * BOT_PCT / 100;
  /* the story as told (English source, used only to estimate speaking time) */
  var STORY = [
    'Our support team answers 200 tickets a day, and customers like us.',
    'But since March, the wait has doubled from 1 day to 2 days.',
    'Last week Kenji waited 3 days for a refund, and he left us.',
    'A FAQ bot can answer 40% of tickets, that is 80 a day, so people with real problems get help fast.',
    'Can I have your OK for a 4-week pilot in May?'
  ];
  var words = STORY.join(' ').split(/\s+/).length;
  var secs = Math.round(words / WPM * 60);
  if (botN !== 80 || WAIT1 / WAIT0 !== 2 || !(secs > 20 && secs < 60) || KENJI <= WAIT1) throw new Error('storytelling: data');
  var SCR = [
    ['S', 'situation', 'We answer <b>' + TICKETS + ' tickets</b> a day, and customers like us.', 'blue'],
    ['C', 'complication', 'Since March, the wait has <b>doubled</b>: ' + WAIT0 + ' day → ' + WAIT1 + ' days.', 'amber'],
    ['R', 'resolution', 'A FAQ bot can answer <b>' + BOT_PCT + '%</b>: ' + botN + ' tickets a day.', 'green']
  ];
  var AUD = [['cm1-st-a0', 196, 'Ivo', 'finance', 'gray'], ['cm1-st-a1', 290, 'Lin', 'operations', 'gray'], ['cm1-st-a2', 384, 'Omar', 'sales', 'gray']];
  var audIds = AUD.map(function (p) { return p[0]; }).join(' ');
  S.push({
    level: 'core', id: 'storytelling', title: 'Storytelling', pillar: 'Story', file: 'storytelling.md',
    tag: '<b>Situation, complication, resolution</b>: turn a list of facts into a short story people remember.',
    code: stCode.join('\n'),
    html:
      svg(wire('cm1-st-arc', 'M30 200 L140 200 C205 200 225 76 290 76 C350 76 375 150 455 158', { cls: 'cm1-arc', marker: 'none' })) +
      I('cm1-st-dull', 30, 56, '<div class="hd">Support update</div><ul class="cm1-ul"><li>' + TICKETS + ' tickets a day</li><li>average wait: ' + WAIT1 +
        ' days</li><li>FAQ bot could answer ' + BOT_PCT + '%</li><li>pilot possible in May</li></ul>', { w: 300, cls: 'card gray hidden' }) +
      I('cm1-st-ls', 36, 212, '<b>S</b> situation', { cls: 'cm1-al blue hidden' }) +
      I('cm1-st-lc', 236, 44, '<b>C</b> complication', { cls: 'cm1-al amber hidden' }) +
      I('cm1-st-lr', 336, 170, '<b>R</b> resolution', { cls: 'cm1-al green hidden' }) +
      fig('cm1-st-nora', 40, 280, 'Nora', 'support lead', 'blue hidden') +
      AUD.map(function (p) { return fig(p[0], p[1], 280, p[2], p[3], p[4] + ' hidden'); }).join('') +
      I('cm1-st-tag', 264, 244, '', { cls: 'cm1-tag gray hidden' }) +
      I('cm1-st-card', 490, 46, '<div class="hd">the story</div>' + SCR.map(function (s, k) {
        return '<div class="cm1-scr ' + s[3] + ' cm1-off" id="cm1-st-r' + k + '"><i>' + s[0] + '</i><div><small>' + s[1] + '</small>' + s[2] +
          (k === 1 ? '<em class="cm1-off" id="cm1-st-hum">Kenji waited ' + KENJI + ' days for a refund, and left.</em>' : '') + '</div></div>';
      }).join('') + '<div class="cm1-ask cm1-off" id="cm1-st-ask">Ask: OK for a 4-week pilot in May?</div>', { w: 290, cls: 'card gray hidden' }) +
      I('cm1-st-vs', 30, 52, '<div class="cm1-xrow red">✗ “waits are really bad”</div><div class="cm1-xrow green">✓ “doubled to ' + WAIT1 + ' days”</div>',
        { w: 200, cls: 'hidden' }) +
      I('cm1-st-time', 196, 244, '', { cls: 'hidden' }) +
      moral('cm1-st-moral', 'Situation, complication, resolution: then ask'),
    steps: [
      { line: stAt('# Storytelling', 'A list of facts'), say: 'Nora shows a slide of <b>facts</b>. All true, all useful, and the room is already drifting.', run: function (a) {
        a.show('cm1-st-nora cm1-st-dull ' + audIds);
        AUD.forEach(function (p) { mood(a, p[0], 'sad'); });
        tag(a, 'cm1-st-tag', 'bored', 'gray');
      }, wait: 3200 },
      { line: stAt('A short story gives', '# Situation – Complication', '- Situation: the shared', '- Complication: what changed', '- Resolution: your idea'), say: 'A story gives the facts a <b>shape</b>: situation, complication, resolution. Tension rises, then resolves.', run: function (a) {
        a.hide('cm1-st-dull cm1-st-tag'); a.draw('cm1-st-arc');
        a.show('cm1-st-ls cm1-st-lc cm1-st-lr cm1-st-card');
        AUD.forEach(function (p) { mood(a, p[0], null); });
      }, wait: 3600 },
      { line: stAt('# Situation', '- Something the audience', '“We answer 200'), say: '<b>Situation</b>: start where everyone agrees. “We answer ' + TICKETS + ' tickets a day, and customers like us.”', run: function (a) {
        a.rm('cm1-st-r0', 'cm1-off'); a.flash('cm1-st-r0'); a.add('cm1-st-ls', 'glow'); a.add('cm1-st-nora', 'glow');
      }, wait: 3400 },
      { line: stAt('# Complication', '- The tension', '“Since March'), say: '<b>Complication</b>: what changed. The wait has <b>doubled</b>. Now the room leans in: there is a problem to solve.', run: function (a) {
        a.rm('cm1-st-ls', 'glow'); a.rm('cm1-st-r1', 'cm1-off'); a.flash('cm1-st-r1'); a.add('cm1-st-lc', 'glow');
        tag(a, 'cm1-st-tag', 'leaning in', 'amber');
      }, wait: 3400 },
      { line: stAt('# Resolution', '- Your answer', '“A FAQ bot'), say: '<b>Resolution</b>: your idea and what it changes. ' + BOT_PCT + '% of ' + TICKETS + ' is <b>' + botN + ' tickets</b> a day handled for us.', run: function (a) {
        a.rm('cm1-st-lc', 'glow'); a.rm('cm1-st-r2', 'cm1-off'); a.flash('cm1-st-r2'); a.add('cm1-st-lr', 'glow');
        AUD.forEach(function (p) { mood(a, p[0], 'hap'); });
        tag(a, 'cm1-st-tag', 'interested', 'green');
      }, wait: 3600 },
      { line: stAt('# Make it human', '- One real person'), say: 'Make it <b>human</b>: one person people can picture. “Kenji waited ' + KENJI + ' days for a refund, and left.”', run: function (a) {
        a.rm('cm1-st-lr', 'glow'); a.rm('cm1-st-hum', 'cm1-off'); a.flash('cm1-st-hum');
      }, wait: 3400 },
      { line: stAt('- Concrete numbers'), say: 'Use <b>concrete numbers</b>, not vague adjectives. “Doubled to 2 days” beats “really bad”.', run: function (a) {
        a.show('cm1-st-vs'); a.flash('cm1-st-vs');
      }, wait: 3200 },
      { line: stAt('# Keep it short', '- Under a minute', '- End with a clear ask'), say: 'Keep the core story <b>under a minute</b> (about ' + secs + ' seconds here), and end with a clear <b>ask</b>.', run: function (a) {
        a.rm('cm1-st-ask', 'cm1-off'); a.flash('cm1-st-ask'); a.rm('cm1-st-nora', 'glow');
        a.hide('cm1-st-tag'); a.text('cm1-st-time', '<span class="chip purple">⏱ ≈ ' + secs + ' s · ' + words + ' words</span>'); a.show('cm1-st-time');
      }, wait: 3400 },
      { say: '<b>Situation</b>, <b>complication</b>, <b>resolution</b>: then ask.', run: function (a) {
        a.show('cm1-st-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'clear-message': {
      facts: [
        ['Bottom line first', 'also called BLUF (“bottom line up front”): the main point or request comes in the first sentence'],
        ['Pyramid principle', 'Barbara Minto’s method: one governing idea on top, grouped supporting points below'],
        ['Why / how', 'each level of the pyramid answers the question the level above raises'],
        ['MECE', 'good groups are “mutually exclusive, collectively exhaustive”: no overlap, nothing big missing'],
        ['Subject line', 'a subject that carries the ask (“Tool B: your OK by Fri?”) is often the only line read']
      ],
      pitfalls: [
        'Telling the story in the order it happened to you instead of the order the reader needs.',
        'Putting the request in the last paragraph, or hiding two different asks in one email.',
        'Reasons that overlap (“cheaper” and “lower cost”) or are just a list of activities.',
        'Bottom line first does not mean blunt: you can still be warm and polite.'
      ],
      uses: [
        'Status updates, emails and chat messages to busy people.',
        'The first slide of a presentation (“executive summary”).',
        'Escalations: the problem and the decision needed, first.',
        'Answering a question in a meeting: answer, then why.'
      ],
      interview: [
        { q: 'Your manager asks “How is the project going?” How do you answer?', a: 'Bottom line first: “On track for the 30th, with one risk.” Then two or three supporting points, and the one thing I need from them. Details only if they ask.' },
        { q: 'What is the pyramid principle?', a: 'A way to structure a message (from Barbara Minto): start with one main idea, then group the supporting points under it so each level answers “why?” or “how?” for the level above.' }
      ]
    },
    'active-listening': {
      facts: [
        ['Active listening', 'a term from psychologists Carl Rogers and Richard Farson (1957): listening to understand the speaker’s meaning and feelings'],
        ['Paraphrase', 'restating the message in your own words, so the speaker can confirm or correct it'],
        ['Reflecting feelings', 'naming the emotion you hear (“sounds frustrating”) often matters more than the facts'],
        ['Open questions', 'start with “what” or “how”; they invite more than yes or no'],
        ['Talk ratio', 'when someone brings you a problem, letting them do most of the talking usually helps more']
      ],
      pitfalls: [
        'Parroting their exact words: paraphrase in your own words, briefly.',
        'Telling people how they feel (“you’re angry”) instead of checking (“sounds frustrating?”).',
        'Fake listening: nodding while checking your phone.',
        'Never giving advice at all: once they feel heard, it is fine to offer ideas, if they want them.'
      ],
      uses: [
        'One-to-ones, when a teammate brings a problem.',
        'Customer calls and requirement interviews.',
        'Tense conversations: paraphrasing slows things down.',
        'Remote calls, where body language is harder to read.'
      ],
      interview: [
        { q: 'A colleague is upset that their idea was ignored in a meeting. How do you respond?', a: 'Listen without interrupting, then paraphrase: “So you shared it twice and nobody picked it up, which felt dismissive?” Check I got it right, then ask an open question: “What would you like to happen next?”' },
        { q: 'What is the difference between hearing and active listening?', a: 'Hearing is passive. Active listening shows understanding: full attention, paraphrasing the content and the feeling, checking, and asking open questions.' }
      ]
    },
    'storytelling': {
      facts: [
        ['SCR', 'situation, complication, resolution: a story frame used in Barbara Minto’s work and by many consultants'],
        ['Situation', 'common ground the audience already accepts'],
        ['Complication', 'the change or problem that creates tension and makes people care'],
        ['Resolution', 'your answer, the evidence and the ask'],
        ['Concrete detail', 'one named example and real numbers are easier to remember than general claims']
      ],
      pitfalls: [
        'A long situation: keep it to one or two sentences.',
        'Exaggerating the complication: people stop trusting you.',
        'A resolution with no ask: the room agrees, then nothing happens.',
        'Using a customer’s real name or private details without permission: change the name or ask first.'
      ],
      uses: [
        'Opening a presentation or a proposal.',
        'Pitching an idea to a manager in two minutes.',
        'Explaining a project’s “why” to a new team member.',
        'Job interviews: describing a result you achieved.'
      ],
      interview: [
        { q: 'Tell me about a problem you solved. How would you structure the answer?', a: 'Situation (context in one sentence), complication (what went wrong and why it mattered), resolution (what I did and the measurable result). Keep it under a minute, then stop.' },
        { q: 'Why do stories work better than lists of facts?', a: 'A story gives the facts an order and a reason to care: tension, then a way out. A concrete example and numbers make it easier to picture and remember.' }
      ]
    }
  });
})();
