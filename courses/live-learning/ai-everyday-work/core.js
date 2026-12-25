/* AI for Everyday Work track: Foundations lessons (level 'core'): what assistants are good and bad at,
 * asking good questions, iterating on a draft, checking answers before you use them.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines,
 * looked up by their full text with `at` (it throws if a line is missing, so notes and steps cannot drift).
 * Every lesson draws its picture with one scene(a, k) function: step k paints the whole end state of
 * step k, so a deep link or a jump lands on the same picture as playback.
 * Every class and id starts with taieveryday-core- (CSS: core.css).
 * The assistant is provider-neutral. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taieveryday-core-';
  var ST = 'taieveryday-core-ok taieveryday-core-bad taieveryday-core-warn taieveryday-core-info';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('full line a', 'full line b') -> index (or array of indexes) of each note line */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly the stage items listed in `on`; hide the other items of the lesson */
  var painter = function (all) {
    return function (a, on) {
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
  };
  /* inner elements: on / off without leaving a gap */
  var vis = function (a, id, on) { if (on) a.rm(id, P + 'off'); else a.add(id, P + 'off'); };
  /* row status: '' | ok | bad | warn | info, with a badge text */
  var mark = function (a, row, badge, st, label) { a.rm(row, ST); if (st) a.add(row, P + st); a.text(badge, st ? label : ''); };
  var range = function (n) { var r = []; for (var j = 0; j < n; j++) r.push(j); return r; };

  var S = [];

  /* ======================= 1. What Assistants Are Good and Bad At ======================= */
  var glCode = [
    '# Good at, bad at',
    'An assistant predicts likely words from patterns',
    'Likely is not the same as true',
    '',
    '# Good at',
    '- First drafts: emails, reports, outlines',
    '- Working on text you give it: summarise, reword',
    '- Ideas, options and plain explanations',
    '',
    '# Be careful with',
    '- Recent facts: news, prices, rules',
    '- Exact figures and sources: it may invent them',
    '- Your private context: it only knows what you tell it',
    '',
    '# Rule of thumb',
    '- It drafts, you decide',
    '- The cost of a mistake sets how much you check'
  ];
  var glAt = finder(glCode, 'ai-strengths-limits');
  /* the next-word demo: likely continuations of one sentence, in percent */
  var NEXT = [['Friday', 46], ['Monday', 31], ['next week', 23]];
  var nextSum = NEXT.reduce(function (s, n) { return s + n[1]; }, 0);
  /* tasks sorted into the two columns: g = good at, c = be careful */
  var TASKS = [
    ['g', '✎ Draft a polite reminder email'],
    ['g', '≡ Summarise notes you paste in'],
    ['g', '↺ Reword: shorter, politer, clearer'],
    ['g', '✦ List ideas for a team event'],
    ['g', '? Explain a term in plain words'],
    ['c', '⏱ Today’s prices, news and rules'],
    ['c', '# Exact figures and their sources'],
    ['c', '⌂ Facts about your client or team']
  ];
  var nGood = TASKS.filter(function (t) { return t[0] === 'g'; }).length;
  var nCare = TASKS.length - nGood;
  if (nextSum !== 100 || nGood !== 5 || nCare !== 3) throw new Error('ai-strengths-limits: data');
  /* which tasks are on stage after each step */
  var GL_TASKS = [0, 0, 1, 3, 5, 6, 7, 8, 8, 8];
  var glCol = { g: 0, c: 0 };
  var glPos = TASKS.map(function (t) { var r = glCol[t[0]]++; return { x: t[0] === 'g' ? 32 : 422, y: 194 + r * 37 }; });
  var glAll = [P + 'gl-q', P + 'gl-eng', P + 'gl-good', P + 'gl-care', P + 'gl-rule', P + 'gl-moral']
    .concat(TASKS.map(function (t, j) { return P + 'gl-t' + j; }));
  var glPaint = painter(glAll);
  var glScene = function (a, k) {
    var on = [P + 'gl-q'];
    if (k >= 1) on.push(P + 'gl-eng');
    if (k >= 2) on.push(P + 'gl-good', P + 'gl-care');
    for (var j = 0; j < GL_TASKS[k]; j++) on.push(P + 'gl-t' + j);
    if (k >= 8) on.push(P + 'gl-rule');
    if (k >= 9) on.push(P + 'gl-moral');
    glPaint(a, on);
    vis(a, P + 'gl-warn', k >= 6);
    a.text(P + 'gl-ng', String(Math.min(GL_TASKS[k], nGood)));
    a.text(P + 'gl-nc', String(Math.max(GL_TASKS[k] - nGood, 0)));
  };
  S.push({
    level: 'core', id: 'ai-strengths-limits', title: 'What Assistants Are Good and Bad At', pillar: 'Basics', file: 'ai-strengths-limits.md',
    tag: 'An assistant predicts <b>likely</b> words. That makes it a great drafter and a risky source of <b>facts</b>.',
    code: glCode.join('\n'),
    html:
      I(P + 'gl-q', 20, 18, '<div class="hd">Aiko · Bluepine Consulting</div><div class="' + P + 'txt">Our team now has an AI assistant. What should I use it for, and what not?</div>',
        { w: 230, cls: 'card blue hidden' }) +
      I(P + 'gl-eng', 270, 18, '<div class="hd">How it writes: one likely word at a time</div>' +
        '<div class="' + P + 'eng"><div><div class="' + P + 'txt">“The client meeting has moved to …”</div>' +
        '<div class="' + P + 'flag ' + P + 'off" id="' + P + 'gl-warn">⚠ It picks the likely word, not the checked one</div></div><div>' +
        NEXT.map(function (n, j) {
          return '<div class="' + P + 'bar"><span>' + n[0] + '</span><i style="width:' + (n[1] * 2) + 'px"></i><b>' + n[1] + '%</b></div>';
        }).join('') + '</div></div>',
        { w: 510, cls: 'card purple hidden' }) +
      I(P + 'gl-good', 20, 152, '<div class="hd">✓ Good at · <b id="' + P + 'gl-ng">0</b></div>', { w: 370, h: 238, cls: 'card green hidden' }) +
      I(P + 'gl-care', 410, 152, '<div class="hd">⚠ Be careful · <b id="' + P + 'gl-nc">0</b></div>', { w: 370, h: 238, cls: 'card amber hidden' }) +
      TASKS.map(function (t, j) {
        return I(P + 'gl-t' + j, glPos[j].x, glPos[j].y, t[1], { w: 346, cls: P + 'task ' + (t[0] === 'g' ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I(P + 'gl-rule', 422, 312, '<b>It drafts, you decide.</b><br>Check more when a mistake costs more.', { w: 346, cls: P + 'note hidden' }) +
      moral(P + 'gl-moral', 'Use it to draft and think; check every fact before you use it'),
    steps: [
      { line: glAt('# Good at, bad at'), say: 'Aiko’s team at Bluepine Consulting has a new AI assistant. Her first question: <b>what is it good for</b>, and what not?', run: function (a) { glScene(a, 0); }, wait: 3200 },
      { line: glAt('An assistant predicts likely words from patterns', 'Likely is not the same as true'), say: 'An assistant writes by predicting a <b>likely next word</b>, learned from huge amounts of text. “Friday” is most likely here, but is it true?', run: function (a) { glScene(a, 1); a.flash(P + 'gl-eng'); }, wait: 4000 },
      { line: glAt('# Good at', '- First drafts: emails, reports, outlines'), say: 'Writing a <b>first draft</b> plays to that strength: a polite reminder email in seconds, ready for Aiko to edit.', run: function (a) { glScene(a, 2); a.flash(P + 'gl-t0'); }, wait: 3400 },
      { line: glAt('- Working on text you give it: summarise, reword'), say: 'It is strong when it works on <b>text you give it</b>: summarise these notes, make this shorter or politer.', run: function (a) { glScene(a, 3); a.flash(P + 'gl-t1 ' + P + 'gl-t2'); }, wait: 3400 },
      { line: glAt('- Ideas, options and plain explanations'), say: 'It is also a good partner for <b>ideas and explanations</b>: ten options for a team event, or a term explained simply.', run: function (a) { glScene(a, 4); a.flash(P + 'gl-t3 ' + P + 'gl-t4'); }, wait: 3400 },
      { line: glAt('# Be careful with', '- Recent facts: news, prices, rules'), say: 'Be careful with <b>recent facts</b>. Its knowledge stops at a training date, and tools to search the web can still pick a stale page.', run: function (a) { glScene(a, 5); a.flash(P + 'gl-t5'); }, wait: 3800 },
      { line: glAt('- Exact figures and sources: it may invent them'), say: '<b>Exact figures and sources</b> are risky: a likely-looking number or link can be made up, and it sounds just as sure.', run: function (a) { glScene(a, 6); a.flash(P + 'gl-t6 ' + P + 'gl-warn'); }, wait: 3800 },
      { line: glAt('- Your private context: it only knows what you tell it'), say: 'It knows nothing about <b>your client or team</b> unless you tell it. Without context, it fills the gap with a guess.', run: function (a) { glScene(a, 7); a.flash(P + 'gl-t7'); }, wait: 3600 },
      { line: glAt('# Rule of thumb', '- It drafts, you decide', '- The cost of a mistake sets how much you check'), say: 'Rule of thumb: <b>it drafts, you decide</b>. The more a mistake would cost, the more carefully you check.', run: function (a) { glScene(a, 8); a.flash(P + 'gl-rule'); }, wait: 3600 },
      { say: 'Use it to <b>draft and think</b>; check every <b>fact</b> before you use it.', run: function (a) { glScene(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 2. Asking Good Questions ======================= */
  var aqCode = [
    '# Asking Good Questions',
    'A vague question gets a generic answer',
    '',
    '# Five parts of a good request',
    '- Goal: what you need and why',
    '- Context: the facts it cannot know',
    '- Audience: who will read it',
    '- Format: length, structure, subject line',
    '- Tone and limits: polite, no blame, no made-up facts',
    '',
    '# Let it ask you',
    '- “Before you write, ask me up to 3 questions”',
    '',
    '# Quick test',
    '- Could a new colleague do the task from your words alone?'
  ];
  var aqAt = finder(aqCode, 'ask-good-questions');
  var WORDS_V = 320, LIMIT = 120, WORDS_S = 96;
  var PARTS = [
    ['Goal', 'Ask Kawabe Foods for feedback on the menu draft by Friday'],
    ['Context', 'Feedback is 3 days late; friendly project; launch is 1 May'],
    ['Audience', 'Mr Tanaka, marketing manager, reads on his phone'],
    ['Format', 'Under 120 words, a subject line, one clear ask'],
    ['Tone', 'Polite, no blame, do not invent dates']
  ];
  if (PARTS.length !== 5 || LIMIT !== 120 || WORDS_V !== 320 || WORDS_S !== 96 || !(WORDS_S <= LIMIT && LIMIT < WORDS_V)) throw new Error('ask-good-questions: data');
  var aqAll = [P + 'aq-p', P + 'aq-out', P + 'aq-fit', P + 'aq-tip', P + 'aq-moral'];
  var aqPaint = painter(aqAll);
  /* parts added after each step */
  var AQ_PARTS = [0, 0, 1, 2, 3, 4, 5, 5, 5, 5];
  var aqScene = function (a, k) {
    var on = [P + 'aq-p'];
    if (k >= 1) on.push(P + 'aq-out', P + 'aq-fit');
    if (k >= 8) on.push(P + 'aq-tip');
    if (k >= 9) on.push(P + 'aq-moral');
    aqPaint(a, on);
    var n = AQ_PARTS[k];
    PARTS.forEach(function (p, j) { vis(a, P + 'aq-r' + j, j < n); });
    vis(a, P + 'aq-vague', k >= 1 && n === 0);
    var good = k >= 7;
    vis(a, P + 'aq-o0', !good); vis(a, P + 'aq-o1', good);
    tone(a, P + 'aq-out', k < 1 ? 'gray' : good ? 'green' : 'red');
    a.text(P + 'aq-n', n + ' / ' + PARTS.length);
    a.css(P + 'aq-fill', 'width', (n / PARTS.length * 100) + '%');
    a.text(P + 'aq-w', String(good ? WORDS_S : WORDS_V));
    tone(a, P + 'aq-fit', n === PARTS.length ? 'green' : n >= 3 ? 'amber' : 'red');
  };
  S.push({
    level: 'core', id: 'ask-good-questions', title: 'Asking Good Questions', pillar: 'Prompting', file: 'ask-good-questions.md',
    tag: 'Give the assistant five things: <b>goal, context, audience, format, tone</b>. A vague request gets a generic answer.',
    code: aqCode.join('\n'),
    html:
      I(P + 'aq-p', 20, 18, '<div class="hd">Aiko’s request</div>' +
        '<div class="' + P + 'line ' + P + 'off" id="' + P + 'aq-vague">“Write an email about the feedback.”</div>' +
        PARTS.map(function (p, j) {
          return '<div class="' + P + 'part ' + P + 'off" id="' + P + 'aq-r' + j + '"><b>' + p[0] + '</b><span>' + p[1] + '</span></div>';
        }).join(''),
        { w: 380, cls: 'card blue hidden' }) +
      I(P + 'aq-out', 420, 18, '<div class="hd">Assistant’s email · <b id="' + P + 'aq-w">0</b> words</div>' +
        '<div id="' + P + 'aq-o0"><div class="' + P + 'line">Dear Sir or Madam,</div><div class="' + P + 'line">I hope this email finds you well. I am writing regarding the feedback…</div>' +
        '<div class="' + P + 'flag">✗ who? what feedback? by when?</div></div>' +
        '<div class="' + P + 'off" id="' + P + 'aq-o1"><div class="' + P + 'line"><b>Subject: Menu draft: your feedback by Friday?</b></div>' +
        '<div class="' + P + 'line">Dear Mr Tanaka, thank you for your help so far. Could you send your comments on the menu draft by Friday, so we stay on track for 1 May?</div>' +
        '<div class="' + P + 'flag ' + P + 'good">✓ clear ask · right reader · short</div></div>',
        { w: 360, cls: 'card gray hidden' }) +
      I(P + 'aq-fit', 420, 270, '<div class="hd">Parts given · <b id="' + P + 'aq-n">0 / 5</b></div><div class="' + P + 'meter"><i id="' + P + 'aq-fill"></i></div>',
        { w: 360, cls: 'card red hidden' }) +
      I(P + 'aq-tip', 20, 330, '💬 “Before you write, ask me up to 3 questions.”', { w: 380, cls: P + 'note hidden' }) +
      moral(P + 'aq-moral', 'Brief it like a new colleague: goal, context, audience, format, tone'),
    steps: [
      { line: aqAt('# Asking Good Questions'), say: 'Client Kawabe Foods is 3 days late with feedback. Aiko wants the assistant to draft a <b>reminder email</b>.', run: function (a) { aqScene(a, 0); }, wait: 3200 },
      { line: aqAt('A vague question gets a generic answer'), say: 'She types one vague line. The reply is <b>320 words</b> of “Dear Sir or Madam”: it had to guess who, what and when.', run: function (a) { aqScene(a, 1); a.flash(P + 'aq-out'); }, wait: 3800 },
      { line: aqAt('# Five parts of a good request', '- Goal: what you need and why'), say: 'Start again with the <b>goal</b>: what you need, from whom, and by when.', run: function (a) { aqScene(a, 2); a.flash(P + 'aq-r0'); }, wait: 3200 },
      { line: aqAt('- Context: the facts it cannot know'), say: 'Add the <b>context</b> it cannot know: how late, how friendly, and why the date matters.', run: function (a) { aqScene(a, 3); a.flash(P + 'aq-r1'); }, wait: 3200 },
      { line: aqAt('- Audience: who will read it'), say: 'Say who the <b>audience</b> is. A manager reading on a phone needs something short and easy to answer.', run: function (a) { aqScene(a, 4); a.flash(P + 'aq-r2'); }, wait: 3200 },
      { line: aqAt('- Format: length, structure, subject line'), say: 'Set the <b>format</b>: under 120 words, a subject line, one clear ask.', run: function (a) { aqScene(a, 5); a.flash(P + 'aq-r3'); }, wait: 3200 },
      { line: aqAt('- Tone and limits: polite, no blame, no made-up facts'), say: 'Add <b>tone and limits</b>: polite, no blame, and do not invent dates. All five parts are now given.', run: function (a) { aqScene(a, 6); a.flash(P + 'aq-r4 ' + P + 'aq-fit'); }, wait: 3400 },
      { line: aqAt('# Five parts of a good request'), say: 'The new draft is <b>96 words</b>, names the right person and makes one clear ask. Aiko only changes one word.', run: function (a) { aqScene(a, 7); a.flash(P + 'aq-out'); }, wait: 3800 },
      { line: aqAt('# Let it ask you', '- “Before you write, ask me up to 3 questions”'), say: 'Not sure what to include? Let the assistant <b>ask you questions</b> first. It shows you the gaps.', run: function (a) { aqScene(a, 8); a.flash(P + 'aq-tip'); }, wait: 3400 },
      { line: aqAt('# Quick test', '- Could a new colleague do the task from your words alone?'), say: 'Quick test: could a <b>new colleague</b> do the task from your words alone? Then the assistant can too.', run: function (a) { aqScene(a, 9); }, wait: 3600 }
    ]
  });

  /* ======================= 3. Iterating on a Draft ======================= */
  var itCode = [
    '# Iterating on a Draft',
    'The first answer is a starting point',
    '',
    '# The loop',
    '- Draft → review → specific feedback → revise',
    '',
    '# Feedback that works',
    '- Vague: “make it better” changes little',
    '- Specific: what to cut, add and change',
    '- Ask it to check the draft against your list',
    '',
    '# Know when to stop',
    '- Long thread drifting? Start fresh with the best version',
    '- Good enough? Do the last edits yourself'
  ];
  var itAt = finder(itCode, 'iterate-drafts');
  var CHECKS = ['On topic', 'Facts match my notes', 'Under 200 words', 'Next steps with owners', 'Plain, calm tone'];
  var LIMIT_W = 200;
  /* versions: words, and which checks pass */
  var VERS = [
    { v: 'v1', w: 410, pass: [1, 1, 0, 0, 0] },
    { v: 'v1′', w: 395, pass: [1, 1, 0, 0, 0] },
    { v: 'v2', w: 260, pass: [1, 1, 0, 1, 1] },
    { v: 'v3', w: 180, pass: [1, 1, 1, 1, 1] }
  ];
  var score = function (v) { return v.pass.reduce(function (s, p) { return s + p; }, 0); };
  VERS.forEach(function (v) { if ((v.w <= LIMIT_W) !== !!v.pass[2]) throw new Error('iterate-drafts: word check'); });
  if (VERS[0].w !== 410 || VERS[2].w !== 260 || VERS[3].w !== 180 || score(VERS[0]) !== 2 || score(VERS[1]) !== 2 || score(VERS[2]) !== 4 || score(VERS[3]) !== 5) throw new Error('iterate-drafts: data');
  /* version shown after each step (-1 = none); active loop node; feedback text shown */
  var IT_VER = [-1, 0, 1, 1, 2, 2, 3, 3, 3, 3];
  var IT_NODE = [-1, 0, 2, 2, 3, 1, 3, -1, -1, -1];
  var IT_FB = [-1, -1, 0, 1, 1, 2, 2, 2, 2, 2];
  var FEED = [
    ['red', '“Make it better.”'],
    ['blue', '“Cut to under 200 words. Add next steps, each with an owner and a date. Calmer tone: no ‘urgent’.”'],
    ['purple', '“Check your draft against my 5-point list. Which points fail?” → “Point 3: 260 words.”']
  ];
  var NODES = [['Draft', 20, 60], ['Review', 170, 60], ['Feedback', 170, 165], ['Revise', 20, 165]];
  var itAll = [P + 'it-loop', P + 'it-ver', P + 'it-fb', P + 'it-tip0', P + 'it-tip1', P + 'it-moral'];
  var itPaint = painter(itAll);
  var itScene = function (a, k) {
    var on = [P + 'it-loop'];
    if (IT_VER[k] >= 0) on.push(P + 'it-ver');
    if (IT_FB[k] >= 0) on.push(P + 'it-fb');
    if (k >= 7) on.push(P + 'it-tip0');
    if (k >= 8) on.push(P + 'it-tip1');
    if (k >= 9) on.push(P + 'it-moral');
    itPaint(a, on);
    NODES.forEach(function (n, j) { a.rm(P + 'it-n' + j, 'glow'); if (j === IT_NODE[k]) a.add(P + 'it-n' + j, 'glow'); });
    var v = VERS[Math.max(IT_VER[k], 0)];
    a.text(P + 'it-vn', v.v); a.text(P + 'it-vw', String(v.w)); a.text(P + 'it-vs', score(v) + ' / ' + CHECKS.length);
    CHECKS.forEach(function (c, j) { mark(a, P + 'it-c' + j, P + 'it-b' + j, v.pass[j] ? 'ok' : 'bad', v.pass[j] ? '✓' : '✗'); });
    tone(a, P + 'it-ver', score(v) === CHECKS.length ? 'green' : score(v) >= 4 ? 'amber' : 'red');
    var f = FEED[Math.max(IT_FB[k], 0)];
    a.text(P + 'it-ft', f[1]); tone(a, P + 'it-fb', f[0]);
  };
  S.push({
    level: 'core', id: 'iterate-drafts', title: 'Iterating on a Draft', pillar: 'Iteration', file: 'iterate-drafts.md',
    tag: 'Treat the first answer as <b>version 1</b>. Specific feedback and a short checklist get you to a usable draft fast.',
    code: itCode.join('\n'),
    html:
      I(P + 'it-loop', 20, 18, '<div class="hd">The loop</div>' +
        svg(wire(P + 'it-w0', 'M 124 77 L 164 77', { cls: 'drawn' }) + wire(P + 'it-w1', 'M 220 98 L 220 159', { cls: 'drawn' }) +
          wire(P + 'it-w2', 'M 166 182 L 126 182', { cls: 'drawn' }) + wire(P + 'it-w3', 'M 70 161 L 70 100', { cls: 'drawn' })) +
        NODES.map(function (n, j) { return '<div class="' + P + 'node" id="' + P + 'it-n' + j + '" style="left:' + n[1] + 'px;top:' + n[2] + 'px">' + n[0] + '</div>'; }).join(''),
        { w: 310, h: 240, cls: 'card purple hidden' }) +
      I(P + 'it-ver', 350, 18, '<div class="hd">Report draft <b id="' + P + 'it-vn">v1</b> · <b id="' + P + 'it-vw">0</b> words · <b id="' + P + 'it-vs">0</b></div>' +
        CHECKS.map(function (c, j) { return '<div class="' + P + 'row" id="' + P + 'it-c' + j + '"><span>' + c + '</span><em id="' + P + 'it-b' + j + '"></em></div>'; }).join(''),
        { w: 430, cls: 'card gray hidden' }) +
      I(P + 'it-fb', 20, 272, '<div class="hd">Aiko’s feedback</div><div class="' + P + 'txt" id="' + P + 'it-ft"></div>', { w: 310, cls: 'card gray hidden' }) +
      I(P + 'it-tip0', 350, 262, '↻ Long thread drifting? Start a fresh chat with the best version and your list.', { w: 430, cls: P + 'note hidden' }) +
      I(P + 'it-tip1', 350, 326, '✎ Good enough? Do the last small edits yourself.', { w: 430, cls: P + 'note hidden' }) +
      moral(P + 'it-moral', 'Draft, review, give specific feedback, revise: then you finish it'),
    steps: [
      { line: itAt('# Iterating on a Draft', 'The first answer is a starting point'), say: 'Aiko needs a weekly project report for her manager, Ken. The first answer is a <b>starting point</b>, not the result.', run: function (a) { itScene(a, 0); }, wait: 3400 },
      { line: itAt('# The loop', '- Draft → review → specific feedback → revise'), say: 'Draft <b>v1</b>: 410 words. Against her 5-point list it passes only <b>2</b>: too long, no next steps, a stressed tone.', run: function (a) { itScene(a, 1); a.flash(P + 'it-ver'); }, wait: 3800 },
      { line: itAt('- Vague: “make it better” changes little'), say: '“Make it better” gives the assistant nothing to aim at. The new draft has new words but the <b>same problems</b>.', run: function (a) { itScene(a, 2); a.flash(P + 'it-fb'); }, wait: 3600 },
      { line: itAt('- Specific: what to cut, add and change'), say: 'Specific feedback says what to <b>cut, add and change</b>: a word limit, next steps with owners, a calmer tone.', run: function (a) { itScene(a, 3); a.flash(P + 'it-fb'); }, wait: 3600 },
      { line: itAt('- Draft → review → specific feedback → revise'), say: 'Draft <b>v2</b>: 260 words, 4 of 5 checks pass. Much better, but still over the limit.', run: function (a) { itScene(a, 4); a.flash(P + 'it-ver'); }, wait: 3400 },
      { line: itAt('- Ask it to check the draft against your list'), say: 'Aiko asks the assistant to <b>check the draft against her list</b>. It finds the failing point itself.', run: function (a) { itScene(a, 5); a.flash(P + 'it-fb'); }, wait: 3600 },
      { line: itAt('- Draft → review → specific feedback → revise'), say: 'Draft <b>v3</b>: 180 words, all 5 checks pass. Three rounds took a few minutes.', run: function (a) { itScene(a, 6); a.flash(P + 'it-ver'); }, wait: 3400 },
      { line: itAt('# Know when to stop', '- Long thread drifting? Start fresh with the best version'), say: 'If a long thread starts to <b>drift</b> or repeat old mistakes, start fresh with the best version and the checklist.', run: function (a) { itScene(a, 7); a.flash(P + 'it-tip0'); }, wait: 3600 },
      { line: itAt('- Good enough? Do the last edits yourself'), say: 'Stop when it is <b>good enough</b>. The last small edits are faster by hand, and the report goes out in Aiko’s voice.', run: function (a) { itScene(a, 8); a.flash(P + 'it-tip1'); }, wait: 3600 },
      { say: 'Draft, review, give <b>specific feedback</b>, revise: then you finish it.', run: function (a) { itScene(a, 9); }, wait: 3400 }
    ]
  });

  /* ======================= 4. Checking Answers ======================= */
  var caCode = [
    '# Checking Answers',
    'Fluent is not the same as correct',
    '',
    '# Four quick checks',
    '- Numbers: redo the sum',
    '- Dates: check the calendar',
    '- Facts: compare with the real source',
    '- Fit: does it answer what you asked?',
    '',
    '# Ask where it came from',
    '- “What is this based on?” A guess has no source',
    '',
    '# Check as much as it matters',
    '- Low: an internal idea list, a quick skim',
    '- Medium: an internal report, check every number',
    '- High: a client, money or law, check every claim and ask a colleague'
  ];
  var caAt = finder(caCode, 'check-answers');
  var TEAMS = 3, PER_TEAM = 14, SEATS_SAID = 52, SEATS = TEAMS * PER_TEAM;
  var ROOM_SAID = 60, ROOM_REAL = 40;
  /* the date the assistant gave, and the weekday it named (0 = Sunday) */
  var DAY = [2027, 3, 2], DAY_SAID = 2, DAY_REAL = new Date(Date.UTC(DAY[0], DAY[1] - 1, DAY[2])).getUTCDay();
  var CLAIMS = [
    { t: 'Seats: 3 teams × 14 = 52', st: 'bad', b: '✗ ' + SEATS, how: 'Redo the sum: 3 × 14 = 42' },
    { t: 'Date: Tuesday 2 March 2027', st: 'ok', b: '✓ Tuesday', how: 'Calendar: 2 March 2027 is a Tuesday' },
    { t: 'Room Asahi holds 60 people', st: 'bad', b: '✗ ' + ROOM_REAL, how: 'Facilities list: Asahi holds 40, too small for 42' },
    { t: 'Lunch included, as you asked', st: 'ok', b: '✓ fits', how: 'Matches the request' }
  ];
  var caErr = CLAIMS.filter(function (c) { return c.st === 'bad'; }).length;
  if (TEAMS !== 3 || PER_TEAM !== 14 || SEATS_SAID !== 52 || ROOM_SAID !== 60 || ROOM_REAL !== 40 || CLAIMS.length !== 4 || SEATS !== 42 || SEATS === SEATS_SAID || DAY_REAL !== DAY_SAID || !(ROOM_REAL < SEATS && SEATS < ROOM_SAID) || caErr !== 2) throw new Error('check-answers: data');
  var TIERS = [['green', 'Low', 'skim'], ['amber', 'Medium', 'check numbers'], ['red', 'High', 'check all + a colleague']];
  /* claims checked after each step */
  var CA_DONE = [0, 0, 1, 2, 3, 4, 4, 4, 4, 4];
  var caAll = [P + 'ca-ans', P + 'ca-list', P + 'ca-how', P + 'ca-src', P + 'ca-tier', P + 'ca-sum', P + 'ca-moral'];
  var caPaint = painter(caAll);
  var caScene = function (a, k) {
    var on = [P + 'ca-ans'];
    if (k >= 1) on.push(P + 'ca-list');
    if (k >= 2 && k <= 5) on.push(P + 'ca-how');
    if (k >= 6) on.push(P + 'ca-src');
    if (k >= 7) on.push(P + 'ca-tier');
    if (k >= 8) on.push(P + 'ca-sum');
    if (k >= 9) on.push(P + 'ca-moral');
    caPaint(a, on);
    var done = CA_DONE[k];
    CLAIMS.forEach(function (c, j) { mark(a, P + 'ca-c' + j, P + 'ca-b' + j, j < done ? c.st : '', c.b); });
    range(4).forEach(function (j) { a.rm(P + 'ca-k' + j, 'glow'); });
    if (k >= 2 && k <= 5) { a.add(P + 'ca-k' + (k - 2), 'glow'); a.text(P + 'ca-ht', CLAIMS[k - 2].how); tone(a, P + 'ca-how', CLAIMS[k - 2].st === 'ok' ? 'green' : 'red'); }
  };
  S.push({
    level: 'core', id: 'check-answers', title: 'Checking Answers', pillar: 'Checking', file: 'check-answers.md',
    tag: 'An answer can be <b>fluent and wrong</b>. Four quick checks (numbers, dates, facts, fit) catch most mistakes.',
    code: caCode.join('\n'),
    html:
      I(P + 'ca-ans', 20, 18, '<div class="hd">Plan for Dev’s training day</div>' +
        CLAIMS.map(function (c, j) { return '<div class="' + P + 'row" id="' + P + 'ca-c' + j + '"><span>' + c.t + '</span><em id="' + P + 'ca-b' + j + '"></em></div>'; }).join(''),
        { w: 400, cls: 'card gray hidden' }) +
      I(P + 'ca-list', 440, 18, '<div class="hd">Four quick checks</div>' +
        ['# Numbers', '▦ Dates', '⌕ Facts', '◎ Fit'].map(function (t, j) { return '<span class="chip ' + P + 'chk" id="' + P + 'ca-k' + j + '">' + t + '</span>'; }).join(''),
        { w: 340, cls: 'card purple hidden' }) +
      I(P + 'ca-how', 440, 140, '<div class="hd">Check</div><div class="' + P + 'txt" id="' + P + 'ca-ht"></div>', { w: 340, cls: 'card gray hidden' }) +
      I(P + 'ca-src', 440, 140, '<div class="hd">“What is the room size based on?”</div><div class="' + P + 'txt">“I don’t have your facilities list; 60 was an estimate.”</div>', { w: 340, cls: 'card amber hidden' }) +
      I(P + 'ca-tier', 20, 214, '<div class="hd">Check as much as it matters</div>' +
        TIERS.map(function (t) { return '<div class="' + P + 'tier ' + t[0] + '"><b>' + t[1] + '</b><span>' + t[2] + '</span></div>'; }).join(''),
        { w: 400, cls: 'card gray hidden' }) +
      I(P + 'ca-sum', 440, 240, '<b>2 of 4</b> claims were wrong. Dev books a bigger room before anyone sees the plan.', { w: 340, cls: P + 'note hidden' }) +
      moral(P + 'ca-moral', 'Fluent is not correct: check numbers, dates, facts and fit'),
    steps: [
      { line: caAt('# Checking Answers'), say: 'Dev asked the assistant to plan a training day for three teams. The plan <b>reads well</b>. Is it right?', run: function (a) { caScene(a, 0); }, wait: 3200 },
      { line: caAt('Fluent is not the same as correct', '# Four quick checks'), say: '<b>Fluent is not the same as correct.</b> Four quick checks catch most mistakes: numbers, dates, facts and fit.', run: function (a) { caScene(a, 1); a.flash(P + 'ca-list'); }, wait: 3600 },
      { line: caAt('- Numbers: redo the sum'), say: '<b>Numbers:</b> redo the sum. 3 × 14 is <b>42</b>, not 52. Assistants often slip on arithmetic.', run: function (a) { caScene(a, 2); a.flash(P + 'ca-c0'); }, wait: 3600 },
      { line: caAt('- Dates: check the calendar'), say: '<b>Dates:</b> a calendar shows 2 March 2027 really is a Tuesday. A check can also <b>confirm</b> a claim.', run: function (a) { caScene(a, 3); a.flash(P + 'ca-c1'); }, wait: 3600 },
      { line: caAt('- Facts: compare with the real source'), say: '<b>Facts:</b> the facilities list says room Asahi holds <b>40</b>, not 60. With 42 people, it is too small.', run: function (a) { caScene(a, 4); a.flash(P + 'ca-c2'); }, wait: 3800 },
      { line: caAt('- Fit: does it answer what you asked?'), say: '<b>Fit:</b> Dev asked for lunch, and the plan includes it. The answer fits the request.', run: function (a) { caScene(a, 5); a.flash(P + 'ca-c3'); }, wait: 3200 },
      { line: caAt('# Ask where it came from', '- “What is this based on?” A guess has no source'), say: 'Dev asks <b>what the room size was based on</b>. The answer: an estimate. It never had the facilities list.', run: function (a) { caScene(a, 6); a.flash(P + 'ca-src'); }, wait: 3800 },
      { line: caAt('# Check as much as it matters', '- Low: an internal idea list, a quick skim', '- Medium: an internal report, check every number', '- High: a client, money or law, check every claim and ask a colleague'), say: 'Check as much as it <b>matters</b>: skim an idea list, check every number in a report, and check everything twice for clients, money or law.', run: function (a) { caScene(a, 7); a.flash(P + 'ca-tier'); }, wait: 4000 },
      { line: caAt('# Four quick checks'), say: 'Result: <b>2 of 4</b> claims were wrong, and both were caught in five minutes, before the plan went out.', run: function (a) { caScene(a, 8); a.flash(P + 'ca-sum'); }, wait: 3600 },
      { say: 'Fluent is not correct: check <b>numbers, dates, facts and fit</b>.', run: function (a) { caScene(a, 9); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-strengths-limits': {
      facts: [
        ['Language model', 'The engine behind an assistant: trained on large amounts of text to predict likely next words'],
        ['Hallucination', 'A fluent answer that is false: a made-up figure, quote, name or link'],
        ['Training cut-off', 'The date its built-in knowledge stops; later events are unknown unless a tool fetches them'],
        ['Context', 'Everything in the current conversation: your request, pasted text and files. It only knows your situation from this']
      ],
      pitfalls: [
        'Asking it for today’s prices or rules and using the answer without checking a current source.',
        'Taking a confident tone as a sign that the answer is correct.',
        'Expecting it to know your client, project or team without telling it.',
        'Avoiding it for drafting, where it saves the most time, because it once got a fact wrong.'
      ],
      uses: [
        'First drafts of emails, reports, agendas and job posts that a person then edits.',
        'Summarising, shortening or changing the tone of text you paste in.',
        'Brainstorming options and explaining unfamiliar terms before a meeting.'
      ],
      interview: [
        { q: 'Where would you use an AI assistant in your work, and where not?', a: 'For drafting, summarising text I provide, rewording and brainstorming. Not as the source of exact facts, recent information or anything about our clients unless I check it against a real source.' },
        { q: 'Why can an assistant give a wrong answer so confidently?', a: 'It generates the most likely-sounding text. Likely and true often match, but not always, and the style sounds equally sure either way.' }
      ]
    },
    'ask-good-questions': {
      facts: [
        ['Prompt', 'What you type to the assistant: your request plus any context and examples'],
        ['Five parts', 'Goal, context, audience, format, tone and limits: a checklist for any request'],
        ['Example', 'Pasting a sample of the style or format you want is often clearer than describing it'],
        ['Reverse questions', 'Asking the assistant to ask you questions first, to surface what you forgot to say']
      ],
      pitfalls: [
        'One-line requests that leave the assistant to guess the reader, length and purpose.',
        'Forgetting the facts only you know: names, dates, history, what was already agreed.',
        'Asking for several unrelated things in one request.',
        'Not saying what to avoid, such as made-up dates or a formal tone for a friendly client.'
      ],
      uses: [
        'Reminder and follow-up emails that need the right tone for a client.',
        'Meeting agendas: goal, attendees, time limit and the decisions needed.',
        'Briefing an assistant to explain a topic at the right level for a new team member.'
      ],
      interview: [
        { q: 'How do you get useful output from an AI assistant?', a: 'I brief it like a new colleague: the goal, the context it cannot know, who will read the result, the format and the tone and limits. If I am unsure, I let it ask me questions first.' },
        { q: 'The assistant gave a generic answer. What do you change?', a: 'Usually the request, not the tool: I add the missing context, the audience and a clear format, and often an example of what good looks like.' }
      ]
    },
    'iterate-drafts': {
      facts: [
        ['Iteration', 'Improving a draft in rounds: review it, give feedback, ask for a revision'],
        ['Specific feedback', 'Names what to cut, add or change, with a measurable target such as a word limit'],
        ['Checklist', 'A short list of what “good” means for this piece; you and the assistant can both test against it'],
        ['Fresh start', 'A new conversation that carries only the best version and the rules, when a long thread drifts']
      ],
      pitfalls: [
        'Accepting the first draft because it looks polished.',
        'Vague feedback such as “better” or “more professional” with no target.',
        'Going round in circles for twenty rounds instead of finishing the last edits by hand.',
        'Letting earlier mistakes carry on in a long thread instead of starting fresh.'
      ],
      uses: [
        'Weekly status reports that must be short and end with owners and dates.',
        'Rewriting a long email into three clear bullet points.',
        'Turning rough meeting notes into a tidy summary in two or three rounds.'
      ],
      interview: [
        { q: 'The assistant’s first draft is not good enough. What do you do?', a: 'Compare it with a short checklist, then give specific feedback: what to cut, add and change, with targets. I ask it to check against the list too, and stop when the last edits are quicker by hand.' },
        { q: 'When would you start a new conversation?', a: 'When a long thread drifts, repeats old mistakes or mixes up versions. I start fresh with the best version and my checklist.' }
      ]
    },
    'check-answers': {
      facts: [
        ['Four quick checks', 'Numbers (redo the sum), dates (calendar), facts (real source), fit (answers the request)'],
        ['Ask for the basis', '“What is this based on?” separates facts from estimates and guesses'],
        ['Risk-based checking', 'Low stakes: skim. Internal reports: check numbers. Clients, money, law: check everything, and get a second reader'],
        ['Confirming', 'A check that finds no error still adds value: you can now stand behind the claim']
      ],
      pitfalls: [
        'Checking only the parts that look wrong; the most dangerous errors look fine.',
        'Asking the assistant “are you sure?” instead of checking a real source.',
        'Treating internal facts (rooms, prices, names) as known when the assistant never saw them.',
        'Spending the same effort on a brainstorm as on a client proposal.'
      ],
      uses: [
        'Event and travel plans: headcounts, dates, room sizes, budgets.',
        'Reports and slides with totals and percentages.',
        'Any answer that will be sent to a client or used for a decision about money.'
      ],
      interview: [
        { q: 'How do you check an assistant’s answer before using it?', a: 'Numbers, dates, facts and fit: I redo the sums, check dates on a calendar, compare facts with the real source, and confirm it answers what I asked. How deep I go depends on the stakes.' },
        { q: 'Is asking the assistant “Are you sure?” a good check?', a: 'No. It may agree or change its answer without any new evidence. A real check uses something outside the conversation: a calculator, a calendar, the source document or a colleague.' }
      ]
    }
  });
})();
