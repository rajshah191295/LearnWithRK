/* Prompt Engineering track: Foundations lessons (level 'core'): what a prompt is, clear instructions,
 * context and roles, output format. Stage is 800 x 450 px. The right panel is a NOTES panel: each step
 * finds its note lines by their full text with a finder (it throws if a line is missing).
 * Every step paints its full end state through `director` (visibility windows per item), so a deep link
 * or a jump lands on the same picture as live playback. Every class and id starts with pe1- (core.css).
 * Provider-neutral: "the model" is any large language model. All people, companies and figures are fictional. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var MARKS = 'pe1-ok pe1-no pe1-cov pe1-half';

  /* at('full line', ...) -> index (or array of indexes) of the note line equal to each text */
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

  /* director(vis, inner, extra)(k) -> run function for step k.
   * vis:   stage item id -> [from, to]: shown (no `hidden`) while from <= k <= to (to defaults to the end)
   * inner: inner element id -> [from, to]: present (no `pe1-off`) in that window
   * extra(a, k): sets texts, tones and widths for step k */
  var director = function (vis, inner, extra) {
    var inWin = function (r, k) { return k >= r[0] && k <= (r.length > 1 ? r[1] : 99); };
    return function (k) {
      return function (a) {
        var on = [], off = [];
        Object.keys(vis).forEach(function (id) { (inWin(vis[id], k) ? on : off).push(id); });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
        Object.keys(inner).forEach(function (id) { if (inWin(inner[id], k)) a.rm(id, 'pe1-off'); else a.add(id, 'pe1-off'); });
        if (extra) extra(a, k);
      };
    };
  };
  /* one check row: mark + text */
  var ck = function (id, text) { return '<div class="pe1-ck" id="' + id + '"><b id="' + id + '-m">·</b><span>' + text + '</span></div>'; };
  var mark = function (a, id, state) {
    a.rm(id, MARKS); a.add(id, 'pe1-' + state);
    a.text(id + '-m', { ok: '✓', no: '✗', cov: '◐', half: '?' }[state]);
  };
  /* one prompt line with a coloured part tag */
  var pl = function (id, kind, label, text) {
    return '<div class="pe1-ln pe1-k-' + kind + ' pe1-off" id="' + id + '"><i>' + label + '</i><span>' + text + '</span></div>';
  };
  var model = function (id, x, y) {
    return I(id, x, y, '<div class="pe1-mdl">◆</div><b>Model</b><small>Reads only the prompt</small>', { w: 112, cls: 'card blue pe1-model hidden' });
  };

  var S = [];

  /* ======================= 1. What Is a Prompt? ======================= */
  var wpCode = [
    '# What Is a Prompt?',
    'The model only sees the text you send',
    'It cannot read your mind or your meeting notes',
    '',
    '# A vague prompt',
    '- “Write a post about our new drink.”',
    '- The model fills every gap with a guess',
    '- Result: generic, 1 of 5 needs met',
    '',
    '# Four parts of a full prompt',
    '- Instruction: what to do',
    '- Context: facts and background',
    '- Input: the material to work on',
    '- Format: the shape of the answer',
    '',
    '# Same model, better prompt',
    '- Result: 5 of 5 needs met',
    '- The model did not change; the prompt did',
    '',
    '# Takeaway',
    '- If it is not in the prompt, the model does not know it'
  ];
  var wpAt = finder(wpCode, 'what-is-a-prompt');
  /* Kenta's five needs; COVER = which prompt part (0 instruction, 1 context, 2 input, 3 format) covers each */
  var WP_NEEDS = ['An Instagram post', 'Names Yuzu Cold Brew', 'Says ¥520, from 1 June', 'Describes the taste', 'Under 50 words, with the sign-off'];
  var WP_COVER = [0, 1, 1, 2, 3];
  var WP_VAGUE = [1, 0, 0, 0, 0];
  var wpSum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  if (WP_NEEDS.length !== 5 || wpSum(WP_VAGUE) !== 1 || [0, 1, 2, 3].some(function (p) { return WP_COVER.indexOf(p) < 0; })) throw new Error('what-is-a-prompt: data');
  var wpNeeds = WP_NEEDS.map(function (t, k) { return ck('pe1-wp-c' + k, t); }).join('');
  var wpRun = director({
    'pe1-wp-model': [0], 'pe1-wp-head': [0, 3], 'pe1-wp-pr': [1], 'pe1-wp-out': [2], 'pe1-wp-chk': [3],
    'pe1-wp-tag': [3, 3], 'pe1-wp-moral': [9]
  }, {
    'pe1-wp-v': [1, 3], 'pe1-wp-p0': [4], 'pe1-wp-p1': [5], 'pe1-wp-p2': [6], 'pe1-wp-p3': [7],
    'pe1-wp-o0': [2, 7], 'pe1-wp-o1': [8]
  }, function (a, k) {
    tone(a, 'pe1-wp-out', k >= 8 ? 'green' : (k >= 4 ? 'gray' : 'red'));
    if (k >= 4 && k < 8) a.add('pe1-wp-out', 'pe1-old'); else a.rm('pe1-wp-out', 'pe1-old');
    var parts = k - 3; /* prompt parts written so far (step 4 -> 1 part) */
    WP_NEEDS.forEach(function (t, j) {
      var id = 'pe1-wp-c' + j;
      if (k >= 8) mark(a, id, 'ok');
      else if (k >= 4 && WP_COVER[j] < parts) mark(a, id, 'cov');
      else mark(a, id, WP_VAGUE[j] ? 'ok' : 'no');
    });
    var met = k >= 8 ? WP_NEEDS.length : wpSum(WP_VAGUE);
    a.text('pe1-wp-score', met + ' / ' + WP_NEEDS.length);
    tone(a, 'pe1-wp-chk', k >= 8 ? 'green' : (k >= 4 ? 'blue' : 'red'));
    if (k >= 1) a.add('pe1-wp-w0', 'drawn'); else a.rm('pe1-wp-w0', 'drawn');
    if (k >= 2) a.add('pe1-wp-w1', 'drawn'); else a.rm('pe1-wp-w1', 'drawn');
  });
  S.push({
    level: 'core', id: 'what-is-a-prompt', title: 'What Is a Prompt?', pillar: 'Basics', file: 'what-is-a-prompt.md',
    tag: 'The model only sees the <b>text you send</b>: instruction, context, input and format.',
    code: wpCode.join('\n'),
    html:
      I('pe1-wp-pr', 20, 26, '<div class="hd">Prompt</div>' +
        '<div class="pe1-ln pe1-k-vg pe1-off" id="pe1-wp-v"><i>Prompt</i><span>Write a post about our new drink.</span></div>' +
        pl('pe1-wp-p0', 'ins', 'Instruction', 'Write an Instagram post announcing our new drink.') +
        pl('pe1-wp-p1', 'ctx', 'Context', 'We are Hoshi Coffee, a small café. The drink is Yuzu Cold Brew, ¥520, on sale from 1 June.') +
        pl('pe1-wp-p2', 'inp', 'Input', 'Barista notes: “bright citrus, smooth, light, not too sweet”.') +
        pl('pe1-wp-p3', 'fmt', 'Format', 'Under 50 words. End with “See you at the counter!”'),
        { w: 300, cls: 'card gray pe1-prompt hidden' }) +
      I('pe1-wp-head', 20, 176, '<div class="hd">Only in Kenta’s head</div>' +
        '<div class="pe1-fact">Drink: Yuzu Cold Brew</div><div class="pe1-fact">Price: ¥520, from 1 June</div>' +
        '<div class="pe1-fact">Taste: bright citrus, light</div><div class="pe1-fact">Under 50 words</div>',
        { w: 300, cls: 'card amber pe1-head hidden' }) +
      I('pe1-wp-tag', 196, 162, 'Not sent', { w: 110, cls: 'pe1-tag red hidden' }) +
      svg(wire('pe1-wp-w0', 'M 322 100 L 352 168') + wire('pe1-wp-w1', 'M 468 168 L 490 100')) +
      model('pe1-wp-model', 354, 150) +
      I('pe1-wp-out', 494, 26, '<div class="hd">Output</div>' +
        '<div class="pe1-o" id="pe1-wp-o0">Something new is brewing! ☕ Come and try our exciting new drink today. You will love it!</div>' +
        '<div class="pe1-o pe1-off" id="pe1-wp-o1">New at Hoshi Coffee: Yuzu Cold Brew! 🍋 Bright citrus over smooth cold brew, light and not too sweet. ¥520, from 1 June. See you at the counter!</div>',
        { w: 286, cls: 'card red pe1-out hidden' }) +
      I('pe1-wp-chk', 494, 196, '<div class="hd">Kenta’s needs <b class="pe1-score" id="pe1-wp-score">1 / 5</b></div>' + wpNeeds,
        { w: 286, cls: 'card red pe1-chk hidden' }) +
      moral('pe1-wp-moral', 'If it is not in the prompt, the model does not know it'),
    steps: [
      { line: wpAt('# What Is a Prompt?', 'The model only sees the text you send', 'It cannot read your mind or your meeting notes'),
        say: 'Kenta runs a café and wants a post about a new drink. The <b>model</b> only sees the text he sends, not what is in his head.', run: wpRun(0), wait: 3600 },
      { line: wpAt('# A vague prompt', '- “Write a post about our new drink.”'),
        say: 'He types one short line: <b>“Write a post about our new drink.”</b> and sends it.', run: function (a) { wpRun(1)(a); a.send('pe1-wp-pr', 'pe1-wp-model', '✉'); }, wait: 3000 },
      { line: wpAt('- The model fills every gap with a guess'),
        say: 'The model does not know the drink, the price or the taste, so it <b>fills every gap with a guess</b>.', run: function (a) { wpRun(2)(a); a.flash('pe1-wp-out'); }, wait: 3400 },
      { line: wpAt('- Result: generic, 1 of 5 needs met'),
        say: 'The post is fluent but generic: <b>1 of 5</b> needs met. The facts never left Kenta’s head.', run: function (a) { wpRun(3)(a); a.flash('pe1-wp-head pe1-wp-tag'); }, wait: 3600 },
      { line: wpAt('# Four parts of a full prompt', '- Instruction: what to do'),
        say: 'Part 1, the <b>instruction</b>: what to do. “Write an Instagram post announcing our new drink.”', run: function (a) { wpRun(4)(a); a.flash('pe1-wp-p0'); }, wait: 3400 },
      { line: wpAt('- Context: facts and background'),
        say: 'Part 2, the <b>context</b>: the facts the model cannot know. Café name, drink, price and date.', run: function (a) { wpRun(5)(a); a.flash('pe1-wp-p1'); }, wait: 3400 },
      { line: wpAt('- Input: the material to work on'),
        say: 'Part 3, the <b>input</b>: the material to work on. Here, the barista’s tasting notes.', run: function (a) { wpRun(6)(a); a.flash('pe1-wp-p2'); }, wait: 3200 },
      { line: wpAt('- Format: the shape of the answer'),
        say: 'Part 4, the <b>format</b>: the shape of the answer. Under 50 words, with a fixed sign-off.', run: function (a) { wpRun(7)(a); a.flash('pe1-wp-p3'); }, wait: 3200 },
      { line: wpAt('# Same model, better prompt', '- Result: 5 of 5 needs met', '- The model did not change; the prompt did'),
        say: 'Same model, new prompt: <b>5 of 5</b> needs met. The model did not change; the prompt did.', run: function (a) { wpRun(8)(a); a.send('pe1-wp-pr', 'pe1-wp-model', '✉'); a.flash('pe1-wp-out pe1-wp-score'); }, wait: 3800 },
      { line: wpAt('# Takeaway', '- If it is not in the prompt, the model does not know it'),
        say: 'A prompt is <b>everything</b> the model knows about your task. Write down what is in your head.', run: wpRun(9), wait: 3600 }
    ]
  });

  /* ======================= 2. Clear Instructions ======================= */
  var ciCode = [
    '# Clear Instructions',
    'A short prompt leaves the model to guess',
    '',
    '# The new-colleague test',
    '- Imagine a smart colleague on day one',
    '- They have only your prompt',
    '- Every question they would ask is a gap',
    '',
    '# Fill the gaps',
    '- Task and reader: what, and for whom',
    '- Length: how many points, how long',
    '- Focus: what matters most',
    '- Words: the style to use',
    '',
    '# Say what to do',
    '- “Don’t be technical” leaves a guess',
    '- “Use everyday words” gives a target',
    '',
    '# Takeaway',
    '- Write for a smart new colleague'
  ];
  var ciAt = finder(ciCode, 'clear-instructions');
  var CI_Q = ['Who will read it?', 'How long should it be?', 'What matters most?', 'What words should I use?'];
  var CI_ANSWERED = [0, 0, 0, 1, 2, 3, 3, 4, 4, 4]; /* questions answered at each step */
  if (CI_Q.length !== 4 || CI_ANSWERED.length !== 10 || CI_ANSWERED[9] !== 4 || CI_ANSWERED[2] !== 0) throw new Error('clear-instructions: data');
  var ciRun = director({
    'pe1-ci-doc': [0], 'pe1-ci-pr': [0], 'pe1-ci-col': [1], 'pe1-ci-gs': [1], 'pe1-ci-out': [2, 2], 'pe1-ci-out2': [8],
    'pe1-ci-dont': [6, 6], 'pe1-ci-moral': [9]
  }, {
    'pe1-ci-v': [0, 2], 'pe1-ci-r0': [3], 'pe1-ci-r1': [4], 'pe1-ci-r2': [5], 'pe1-ci-r3': [6, 6], 'pe1-ci-r3b': [7]
  }, function (a, k) {
    var n = CI_ANSWERED[k];
    CI_Q.forEach(function (q, j) {
      var id = 'pe1-ci-q' + j;
      if (j < n) mark(a, id, 'ok'); else if (j === 3 && k === 6) mark(a, id, 'half'); else mark(a, id, 'no');
    });
    var left = CI_Q.length - n;
    a.text('pe1-ci-gn', String(left));
    a.css('pe1-ci-gf', 'width', Math.round(left / CI_Q.length * 100) + '%');
    tone(a, 'pe1-ci-gs', left === 0 ? 'green' : (left <= 2 ? 'amber' : 'red'));
  });
  S.push({
    level: 'core', id: 'clear-instructions', title: 'Clear Instructions', pillar: 'Clarity', file: 'clear-instructions.md',
    tag: 'Pass the <b>new-colleague test</b>: task, reader, length and focus, said as what to do.',
    code: ciCode.join('\n'),
    html:
      I('pe1-ci-pr', 20, 26, '<div class="hd">Aiko’s prompt</div>' +
        '<div class="pe1-ln pe1-k-vg pe1-off" id="pe1-ci-v"><i>Prompt</i><span>Summarize this report.</span></div>' +
        pl('pe1-ci-r0', 'ins', 'Task + reader', 'Summarize the attached incident report for our sales team.') +
        pl('pe1-ci-r1', 'fmt', 'Length', 'Write 3 bullet points, one short sentence each.') +
        pl('pe1-ci-r2', 'ctx', 'Focus', 'Start with whether customers were affected.') +
        pl('pe1-ci-r3', 'bad', 'Words', 'Don’t be technical.') +
        pl('pe1-ci-r3b', 'fmt', 'Words', 'Use everyday words a customer would use. Leave out server names.'),
        { w: 330, cls: 'card gray pe1-prompt hidden' }) +
      I('pe1-ci-dont', 238, 236, 'Says what not to do', { w: 150, cls: 'pe1-tag amber hidden' }) +
      I('pe1-ci-doc', 380, 26, '<div class="pe1-doc">▤</div><b>Incident report</b><small>6 pages, technical</small>', { w: 170, cls: 'card gray pe1-docc hidden' }) +
      I('pe1-ci-col', 380, 118, '<div class="hd">New colleague asks</div>' + CI_Q.map(function (q, j) { return ck('pe1-ci-q' + j, q); }).join(''),
        { w: 240, cls: 'card purple pe1-chk hidden' }) +
      I('pe1-ci-gs', 636, 118, '<div class="hd">Guesses left</div><div class="pe1-big" id="pe1-ci-gn">4</div>' +
        '<div class="pe1-track"><i class="pe1-fill" id="pe1-ci-gf"></i></div>', { w: 144, cls: 'card red pe1-gs hidden' }) +
      I('pe1-ci-out', 380, 278, '<div class="hd">Output · 310 words</div><div class="pe1-o">The incident began at 02:14 when db-west-2 hit its connection-pool limit, and retries from the payment gateway then caused a queue backlog…</div>',
        { w: 400, cls: 'card red pe1-out hidden' }) +
      I('pe1-ci-out2', 380, 278, '<div class="hd">Output · 3 bullets</div>' +
        '<div class="pe1-o">• Customers: yes, about 300 could not pay by card for 40 minutes.</div>' +
        '<div class="pe1-o">• Cause: the payment system was overloaded. It is fixed.</div>' +
        '<div class="pe1-o">• What to say: apologize and offer a ¥500 coupon.</div>',
        { w: 400, cls: 'card green pe1-out hidden' }) +
      moral('pe1-ci-moral', 'Write for a smart new colleague: task, reader, length, focus'),
    steps: [
      { line: ciAt('# Clear Instructions', 'A short prompt leaves the model to guess'),
        say: 'Aiko needs a 6-page incident report summed up for the sales team. She types: <b>“Summarize this report.”</b>', run: ciRun(0), wait: 3400 },
      { line: ciAt('# The new-colleague test', '- Imagine a smart colleague on day one', '- They have only your prompt'),
        say: 'Try the <b>new-colleague test</b>: a smart person on day one, with only this prompt. What would they ask?', run: function (a) { ciRun(1)(a); a.flash('pe1-ci-col'); }, wait: 3600 },
      { line: ciAt('- Every question they would ask is a gap'),
        say: 'Each question is a <b>gap</b> the model fills with a guess. Result: 310 technical words no salesperson will read.', run: function (a) { ciRun(2)(a); a.flash('pe1-ci-out'); }, wait: 3600 },
      { line: ciAt('# Fill the gaps', '- Task and reader: what, and for whom'),
        say: 'Gap 1: the <b>task and the reader</b>. Summarize for the sales team. One guess gone.', run: function (a) { ciRun(3)(a); a.flash('pe1-ci-r0 pe1-ci-q0'); }, wait: 3200 },
      { line: ciAt('- Length: how many points, how long'),
        say: 'Gap 2: the <b>length</b>. Three bullet points, one short sentence each.', run: function (a) { ciRun(4)(a); a.flash('pe1-ci-r1 pe1-ci-q1'); }, wait: 3000 },
      { line: ciAt('- Focus: what matters most'),
        say: 'Gap 3: the <b>focus</b>. Sales care first about one thing: were customers affected?', run: function (a) { ciRun(5)(a); a.flash('pe1-ci-r2 pe1-ci-q2'); }, wait: 3200 },
      { line: ciAt('- Words: the style to use', '- “Don’t be technical” leaves a guess'),
        say: 'Gap 4: the words. “Don’t be technical” only says what to <b>avoid</b>, so the model still guesses what to write.', run: function (a) { ciRun(6)(a); a.flash('pe1-ci-r3 pe1-ci-dont'); }, wait: 3800 },
      { line: ciAt('# Say what to do', '- “Use everyday words” gives a target'),
        say: 'Say what <b>to do</b> instead: “Use everyday words a customer would use.” Now there is a target. 0 guesses left.', run: function (a) { ciRun(7)(a); a.flash('pe1-ci-r3b pe1-ci-gs'); }, wait: 3800 },
      { line: ciAt('- Task and reader: what, and for whom', '- Length: how many points, how long', '- Focus: what matters most', '- Words: the style to use'),
        say: 'Same report, same model: <b>3 short bullets</b> the sales team can use right away.', run: function (a) { ciRun(8)(a); a.flash('pe1-ci-out2'); }, wait: 3600 },
      { line: ciAt('# Takeaway', '- Write for a smart new colleague'),
        say: 'Before you send, ask: <b>what would a new colleague need?</b> Then write it down.', run: ciRun(9), wait: 3400 }
    ]
  });

  /* ======================= 3. Context and Roles ======================= */
  var crCode = [
    '# Context and Roles',
    'A role sets the voice',
    'Context supplies the facts',
    '',
    '# Role only',
    '- “You are a friendly support agent.”',
    '- Friendly tone, but no real facts',
    '- The model invents a plausible answer',
    '',
    '# Add context',
    '- Background: the facts and policies',
    '- Goal: what a good reply achieves',
    '- Audience: who reads it, and where',
    '',
    '# System and user messages',
    '- System: role and rules, set once by the app',
    '- User: the question, new each turn',
    '',
    '# Takeaway',
    '- Role for tone, context for facts'
  ];
  var crAt = finder(crCode, 'context-and-roles');
  var CR_FACTS = 3, CR_USED = [0, 3], CR_INVENTED = 2;
  var CR_TONE = 90; /* percent, the same with and without context */
  if (CR_USED[1] !== CR_FACTS || CR_INVENTED !== 2) throw new Error('context-and-roles: data');
  var crRun = director({
    'pe1-cr-cust': [0], 'pe1-cr-pr': [1], 'pe1-cr-out': [2], 'pe1-cr-meter': [2], 'pe1-cr-guess': [3, 3],
    'pe1-cr-sys': [8], 'pe1-cr-usr': [8], 'pe1-cr-moral': [9]
  }, {
    'pe1-cr-r0': [1], 'pe1-cr-f': [4], 'pe1-cr-g': [5], 'pe1-cr-a': [6],
    'pe1-cr-o0': [2, 6], 'pe1-cr-o1': [7]
  }, function (a, k) {
    var good = k >= 7;
    tone(a, 'pe1-cr-out', good ? 'green' : (k >= 4 ? 'gray' : 'red'));
    if (k >= 4 && k < 7) a.add('pe1-cr-out', 'pe1-old'); else a.rm('pe1-cr-out', 'pe1-old');
    var used = good ? CR_USED[1] : CR_USED[0];
    a.text('pe1-cr-fv', used + ' / ' + CR_FACTS);
    a.css('pe1-cr-ff', 'width', Math.round(used / CR_FACTS * 100) + '%');
    a.css('pe1-cr-tf', 'width', CR_TONE + '%');
    tone(a, 'pe1-cr-ff', good ? 'green' : 'red');
    if (k === 3) a.add('pe1-cr-o0', 'pe1-mark'); else a.rm('pe1-cr-o0', 'pe1-mark');
  });
  S.push({
    level: 'core', id: 'context-and-roles', title: 'Context and Roles', pillar: 'Context', file: 'context-and-roles.md',
    tag: 'A <b>role</b> sets the voice; only <b>context</b> gives the model the facts.',
    code: crCode.join('\n'),
    html:
      I('pe1-cr-pr', 20, 26, '<div class="hd">Prompt for the support bot</div>' +
        pl('pe1-cr-r0', 'role', 'Role', 'You are a friendly support agent for Kumo Mobile.') +
        '<div class="pe1-ln pe1-k-ctx pe1-off" id="pe1-cr-f"><i>Background</i><span>Numbers move free of charge inside Japan. Update the address in the app: Settings › Address. The change takes 1 business day.</span></div>' +
        pl('pe1-cr-g', 'ins', 'Goal', 'Answer fully in one reply, so they do not need to call.') +
        pl('pe1-cr-a', 'fmt', 'Audience', 'The customer reads on a phone. Max 4 short sentences.'),
        { w: 330, cls: 'card gray pe1-prompt hidden' }) +
      I('pe1-cr-sys', 196, 8, 'System · set once', { w: 150, cls: 'pe1-tag purple hidden' }) +
      I('pe1-cr-cust', 380, 26, '<div class="hd">Customer · Ms. Sato</div><div class="pe1-o">I am moving to Osaka next month. Can I keep my phone number?</div>',
        { w: 230, cls: 'card amber pe1-out hidden' }) +
      I('pe1-cr-usr', 470, 8, 'User · each turn', { w: 136, cls: 'pe1-tag amber hidden' }) +
      I('pe1-cr-meter', 630, 26, '<div class="hd">Reply check</div>' +
        '<div class="pe1-mrow"><span>Tone</span><div class="pe1-track"><i class="pe1-fill green" id="pe1-cr-tf"></i></div></div>' +
        '<div class="pe1-mrow"><span>Facts</span><div class="pe1-track"><i class="pe1-fill red" id="pe1-cr-ff"></i></div></div>' +
        '<div class="pe1-cap">Real facts used: <b id="pe1-cr-fv">0 / 3</b></div>',
        { w: 150, cls: 'card blue pe1-meter hidden' }) +
      I('pe1-cr-out', 380, 170, '<div class="hd">Bot reply</div>' +
        '<div class="pe1-o" id="pe1-cr-o0">Great news! 😊 You can keep your number when you move. <em class="pe1-bad">There is a small ¥3,000 transfer fee,</em> <em class="pe1-bad">and it takes about a week.</em></div>' +
        '<div class="pe1-o pe1-off" id="pe1-cr-o1">Yes, you can keep your number! 😊 Moving inside Japan is free. Just update your address in the app under Settings › Address. The change takes 1 business day.</div>',
        { w: 400, cls: 'card red pe1-out hidden' }) +
      I('pe1-cr-guess', 560, 296, 'Plausible guess', { w: 140, cls: 'pe1-tag red hidden' }) +
      moral('pe1-cr-moral', 'Role sets the tone; context supplies the facts'),
    steps: [
      { line: crAt('# Context and Roles'),
        say: 'Kumo Mobile is building a support bot. Ms. Sato asks: can she <b>keep her number</b> after moving to Osaka?', run: function (a) { crRun(0)(a); a.flash('pe1-cr-cust'); }, wait: 3400 },
      { line: crAt('# Role only', '- “You are a friendly support agent.”'),
        say: 'The first prompt gives the model only a <b>role</b>: a friendly support agent for Kumo Mobile.', run: function (a) { crRun(1)(a); a.flash('pe1-cr-r0'); }, wait: 3200 },
      { line: crAt('- Friendly tone, but no real facts'),
        say: 'The reply sounds warm: the role worked for <b>tone</b>. But it uses <b>0 of 3</b> real facts.', run: function (a) { crRun(2)(a); a.flash('pe1-cr-meter'); }, wait: 3600 },
      { line: crAt('- The model invents a plausible answer', 'A role sets the voice'),
        say: 'Worse, it <b>invents</b> a fee and a waiting time. A role is a voice, not a source of facts, so the model guessed.', run: function (a) { crRun(3)(a); a.flash('pe1-cr-guess'); }, wait: 3800 },
      { line: crAt('# Add context', '- Background: the facts and policies', 'Context supplies the facts'),
        say: 'Add <b>background</b>: the real policy. Free inside Japan, change it in the app, 1 business day.', run: function (a) { crRun(4)(a); a.flash('pe1-cr-f'); }, wait: 3600 },
      { line: crAt('- Goal: what a good reply achieves'),
        say: 'Add the <b>goal</b>: answer fully in one reply, so she does not need to call.', run: function (a) { crRun(5)(a); a.flash('pe1-cr-g'); }, wait: 3200 },
      { line: crAt('- Audience: who reads it, and where'),
        say: 'Add the <b>audience</b>: a customer on a phone. Four short sentences at most.', run: function (a) { crRun(6)(a); a.flash('pe1-cr-a'); }, wait: 3200 },
      { line: crAt('# Add context'),
        say: 'Same friendly tone, now with <b>3 of 3</b> real facts and nothing invented.', run: function (a) { crRun(7)(a); a.flash('pe1-cr-out pe1-cr-fv'); }, wait: 3600 },
      { line: crAt('# System and user messages', '- System: role and rules, set once by the app', '- User: the question, new each turn'),
        say: 'In an app, role and context go in the <b>system</b> message, set once. Each customer question is a <b>user</b> message.', run: function (a) { crRun(8)(a); a.flash('pe1-cr-sys pe1-cr-usr'); }, wait: 4000 },
      { line: crAt('# Takeaway', '- Role for tone, context for facts'),
        say: 'Use a role for the <b>voice</b>; give context for the <b>facts</b>. Never expect a role to know your policies.', run: crRun(9), wait: 3600 }
    ]
  });

  /* ======================= 4. Output Format ======================= */
  var ofCode = [
    '# Output Format',
    'Ask for the shape you need',
    '',
    '# Free text',
    '- A paragraph hides the numbers',
    '- The reader hunts through sentences',
    '',
    '# Name the shape',
    '- A table with named columns',
    '- A rule and a one-line recommendation',
    '- A limit: no other text',
    '',
    '# Give a template',
    '- Show the exact layout to copy',
    '',
    '# Easy to check',
    '- Fixed shape: a person or a script can check it',
    '',
    '# Takeaway',
    '- Ask for the shape: easy to read, easy to check'
  ];
  var ofAt = finder(ofCode, 'output-format');
  /* quotes: vendor, price per laptop (yen), warranty (years), delivery (days) */
  var QUOTES = [['Asahi PC', 128000, 3, 5], ['Nami Tech', 119000, 1, 10], ['Sora Systems', 124000, 2, 3]];
  var MIN_WARRANTY = 2;
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var ok = QUOTES.filter(function (q) { return q[2] >= MIN_WARRANTY; });
  var PICK = ok.reduce(function (b, q) { return q[1] < b[1] ? q : b; }, ok[0]);
  var CHEAPEST = QUOTES.reduce(function (b, q) { return q[1] < b[1] ? q : b; }, QUOTES[0]);
  if (PICK[0] !== 'Sora Systems' || PICK[1] !== 124000 || CHEAPEST[0] !== 'Nami Tech') throw new Error('output-format: data');
  var PARA = ['Asahi PC offers a solid option at ¥128,000 with a generous warranty of 3 years, though delivery takes 5 days.',
    'Nami Tech is the most affordable at ¥119,000, but its warranty is only 1 year and delivery takes 10 days.',
    'Sora Systems sits in between at ¥124,000, with 2 years of cover and the fastest delivery, in 3 days.'].join(' ');
  var OF_REC = 'Recommendation: Sora Systems, the cheapest with at least 2 years’ warranty.';
  var OF_RULE = 'Rule followed: Sora Systems';
  if (OF_REC.indexOf(PICK[0]) < 0 || OF_RULE.indexOf(PICK[0]) < 0 || OF_REC.indexOf(String(MIN_WARRANTY)) < 0) throw new Error('output-format: recommendation drifted');
  QUOTES.forEach(function (q) { if (PARA.indexOf(yen(q[1])) < 0) throw new Error('output-format: paragraph drifted'); });
  var ofRows = QUOTES.map(function (q, j) {
    return '<tr id="pe1-of-t' + j + '"><td>' + q[0] + '</td><td>' + yen(q[1]) + '</td><td>' + q[2] + '</td><td>' + q[3] + '</td></tr>';
  }).join('');
  var ofPick = QUOTES.indexOf(PICK), ofCheap = QUOTES.indexOf(CHEAPEST);
  var ofRun = director({
    'pe1-of-pr': [0], 'pe1-of-out': [0], 'pe1-of-tpl': [7], 'pe1-of-chk': [8], 'pe1-of-hunt': [1, 1], 'pe1-of-moral': [9]
  }, {
    'pe1-of-r1': [2], 'pe1-of-r2': [4], 'pe1-of-r3': [6],
    'pe1-of-para': [0, 2], 'pe1-of-tab': [3], 'pe1-of-rec': [5], 'pe1-of-chat': [3, 5]
  }, function (a, k) {
    tone(a, 'pe1-of-out', k >= 6 ? 'green' : (k >= 3 ? 'blue' : 'gray'));
    if (k === 1) a.add('pe1-of-para', 'pe1-hunt'); else a.rm('pe1-of-para', 'pe1-hunt');
    if (k >= 5) { a.add('pe1-of-t' + ofPick, 'pe1-pick'); a.add('pe1-of-t' + ofCheap, 'pe1-drop'); }
    else { a.rm('pe1-of-t' + ofPick, 'pe1-pick'); a.rm('pe1-of-t' + ofCheap, 'pe1-drop'); }
    [0, 1, 2].forEach(function (j) { mark(a, 'pe1-of-c' + j, 'ok'); });
  });
  S.push({
    level: 'core', id: 'output-format', title: 'Output Format', pillar: 'Format', file: 'output-format.md',
    tag: 'Name the <b>shape</b> of the answer (table, sections, limits) so it is easy to read and to check.',
    code: ofCode.join('\n'),
    html:
      I('pe1-of-pr', 20, 26, '<div class="hd">Ren’s prompt</div>' +
        '<div class="pe1-ln pe1-k-ins" id="pe1-of-r0"><i>Task</i><span>Compare these three laptop quotes. [quotes attached]</span></div>' +
        pl('pe1-of-r1', 'fmt', 'Shape', 'Return a table: Vendor | Price | Warranty (years) | Delivery (days).') +
        pl('pe1-of-r2', 'ctx', 'Rule', 'Then one line: “Recommendation: vendor, reason”. Pick the cheapest with at least 2 years’ warranty.') +
        pl('pe1-of-r3', 'fmt', 'Limit', 'No other text.'),
        { w: 300, cls: 'card gray pe1-prompt hidden' }) +
      I('pe1-of-tpl', 20, 286, '<div class="hd">Template</div><div class="pe1-tpl">| Vendor | Price | Warranty | Delivery |<br>| … | ¥… | … | … |<br>Recommendation: …, …</div>',
        { w: 300, cls: 'card purple pe1-tplc hidden' }) +
      I('pe1-of-out', 344, 26, '<div class="hd">Output</div>' +
        '<div class="pe1-o pe1-para" id="pe1-of-para">' + PARA.replace(/(¥[\d,]+|\d+ (years?|days))/g, '<em>$1</em>') + '</div>' +
        '<table class="pe1-tab pe1-off" id="pe1-of-tab"><tr><th>Vendor</th><th>Price</th><th>Warranty (years)</th><th>Delivery (days)</th></tr>' + ofRows + '</table>' +
        '<div class="pe1-o pe1-rec pe1-off" id="pe1-of-rec">' + OF_REC + '</div>' +
        '<div class="pe1-o pe1-chat pe1-off" id="pe1-of-chat">I hope this helps! Let me know if you need anything else.</div>',
        { w: 436, cls: 'card gray pe1-out hidden' }) +
      I('pe1-of-hunt', 600, 176, 'Where is the answer?', { w: 170, cls: 'pe1-tag amber hidden' }) +
      I('pe1-of-chk', 344, 286, '<div class="hd">Check</div>' +
        ck('pe1-of-c0', 'One row per quote: 3 rows') + ck('pe1-of-c1', 'Prices match the quotes') + ck('pe1-of-c2', OF_RULE),
        { w: 436, cls: 'card green pe1-chk hidden' }) +
      moral('pe1-of-moral', 'Ask for the shape: easy to read, easy to check'),
    steps: [
      { line: ofAt('# Output Format', '# Free text', '- A paragraph hides the numbers'),
        say: 'Ren asks the model to compare three laptop quotes. Back comes a <b>paragraph</b>: correct, but hard to use.', run: function (a) { ofRun(0)(a); a.flash('pe1-of-out'); }, wait: 3400 },
      { line: ofAt('- The reader hunts through sentences'),
        say: 'To find the cheapest laptop with 2 or more years of warranty, Ren must <b>hunt</b> for numbers in sentences.', run: function (a) { ofRun(1)(a); a.flash('pe1-of-hunt'); }, wait: 3600 },
      { line: ofAt('# Name the shape', '- A table with named columns', 'Ask for the shape you need'),
        say: 'So he <b>names the shape</b>: a table, with the four columns he needs, in that order.', run: function (a) { ofRun(2)(a); a.flash('pe1-of-r1'); }, wait: 3200 },
      { line: ofAt('- A table with named columns'),
        say: 'Now the numbers line up in <b>columns</b>. Comparing takes seconds. But a chatty line slipped in at the end.', run: function (a) { ofRun(3)(a); a.flash('pe1-of-tab'); }, wait: 3600 },
      { line: ofAt('- A rule and a one-line recommendation'),
        say: 'He adds a <b>rule</b> and a one-line section: “Recommendation: vendor, reason.”', run: function (a) { ofRun(4)(a); a.flash('pe1-of-r2'); }, wait: 3200 },
      { line: ofAt('- A rule and a one-line recommendation'),
        say: 'Nami Tech is cheapest but has only 1 year of warranty, so the rule picks <b>Sora Systems</b> at ¥124,000.', run: function (a) { ofRun(5)(a); a.flash('pe1-of-rec'); }, wait: 3800 },
      { line: ofAt('- A limit: no other text'),
        say: 'A <b>limit</b> removes the extra chatter: “No other text.” The answer is just the table and one line.', run: function (a) { ofRun(6)(a); a.flash('pe1-of-r3'); }, wait: 3400 },
      { line: ofAt('# Give a template', '- Show the exact layout to copy'),
        say: 'Even clearer: show a <b>template</b>. The model copies the layout and fills the gaps.', run: function (a) { ofRun(7)(a); a.flash('pe1-of-tpl'); }, wait: 3400 },
      { line: ofAt('# Easy to check', '- Fixed shape: a person or a script can check it'),
        say: 'A fixed shape is <b>easy to check</b>: 3 rows, prices that match the quotes, the rule followed. Even a script could do it.', run: function (a) { ofRun(8)(a); a.flash('pe1-of-chk'); }, wait: 3800 },
      { line: ofAt('# Takeaway', '- Ask for the shape: easy to read, easy to check'),
        say: 'Do not just ask for an answer: ask for its <b>shape</b>. Then people can read it and check it fast.', run: ofRun(9), wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-a-prompt': {
      facts: [['Prompt', 'All the text the model receives for one request'], ['Instruction', 'What you want done'],
        ['Context', 'Facts and background the model cannot know'], ['Input', 'The material to work on: notes, a report, data'],
        ['Format', 'The shape and length of the answer']],
      pitfalls: ['Assuming the model knows your company, product or meeting.', 'Writing one short line and blaming the model for a generic answer.',
        'Mixing the material and the instruction so the model cannot tell them apart.'],
      uses: ['Drafting posts, emails and replies from your own facts.', 'Any request to a chat assistant at work: check the four parts before you send.'],
      interview: [{ q: 'A colleague says the model “gives generic answers”. What do you check first?', a: 'The prompt. I check that it has a clear instruction, the context the model cannot know, the input to work on, and the format wanted. Generic output usually means missing facts, not a weak model.' }]
    },
    'clear-instructions': {
      facts: [['New-colleague test', 'Would a smart newcomer with only this prompt know what to do?'], ['Audience', 'Who reads the result; it sets words and depth'],
        ['Constraint', 'A limit such as length, words to use, or what to leave out'], ['Positive instruction', 'Says what to do, not only what to avoid']],
      pitfalls: ['“Make it better” without saying better for whom, or how.', 'Only listing don’ts: the model knows what to avoid, but not what to aim for.',
        'Asking for a length in vague words such as “short” instead of a number of bullets or sentences.'],
      uses: ['Summaries of long documents for a specific team.', 'Rewriting text for customers, managers or engineers.'],
      interview: [{ q: 'How do you make a prompt clearer?', a: 'I read it as a new colleague would and list the questions they would ask: for whom, how long, what matters most, what style. Then I answer each one in the prompt, phrased as what to do.' }]
    },
    'context-and-roles': {
      facts: [['Role', 'A framing such as “You are a support agent”; sets voice and focus'], ['Background', 'Facts, policies and data the answer must use'],
        ['Goal', 'What a good answer achieves'], ['System message', 'Instructions an app sets once for every turn'], ['User message', 'The person’s request in each turn']],
      pitfalls: ['Expecting a role to supply facts: the model then invents plausible ones.', 'Long backstory that is not needed, which hides the facts that are.',
        'Putting changing customer data in the system message instead of the turn where it is used.'],
      uses: ['Support bots that must follow company policy.', 'Internal assistants that write in a team’s voice.'],
      interview: [{ q: 'Our bot invents policies. Why, and what do you change?', a: 'It probably has a role but not the facts, so it fills the gap with a plausible guess. I add the real policy as background, tell it to use only that, and to say so when a question is not covered.' }]
    },
    'output-format': {
      facts: [['Output format', 'The shape of the answer: bullets, table, sections, length'], ['Template', 'An example layout the model copies and fills in'],
        ['Length limit', 'A number of words, bullets or sentences'], ['Checkable output', 'A fixed shape that a person or a script can verify']],
      pitfalls: ['Asking for “a comparison” and getting an essay.', 'Forgetting to say “no other text”, so polite filler gets in the way.',
        'Describing the format in words when a short template would be clearer.'],
      uses: ['Comparing quotes, products or options as a table.', 'Reports with fixed sections that a team reads every week.'],
      interview: [{ q: 'Why specify the output format?', a: 'It makes the answer easy to read and easy to check. A table with named columns or fixed sections can be compared at a glance, and a fixed shape can even be checked by a script.' }]
    }
  });
})();
