/* User Research track: Intermediate lessons (level 'mid'): running an interview, usability testing, surveys.
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by full text with `at`.
 * Every step calls view(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with uxr2- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'uxr2-off'); else a.rm(ids, 'uxr2-off'); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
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
  var steps = function (list, view) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { view(a, k); } }; });
  };
  var S = [];

  /* ======================= 4. Running an Interview ======================= */
  var ivCode = [
    '# Running an Interview',
    'A 45-minute conversation with a plan',
    '',
    '# Before',
    '- Discussion guide: topics and prompts, not a script',
    '- Consent: recording, notes, how the data is used',
    '',
    '# Five parts',
    '- 1. Welcome and consent (5 min)',
    '- 2. Warm-up: their role, their day (5 min)',
    '- 3. Main story: the last time it happened (20 min)',
    '- 4. Deep dive: “Can you show me?” (10 min)',
    '- 5. Wrap-up: “Anything we didn’t ask?” (5 min)',
    '',
    '# During',
    '- They talk about 80% of the time, you about 20%',
    '- A second person takes notes',
    '- Write what they did and said, not your opinion',
    '',
    '# After',
    '- Write a short summary within the hour',
    '- Thank them and send the thank-you payment'
  ];
  var ivAt = finder(ivCode, 'interviews');
  var IV_MIN = [5, 5, 20, 10, 5];
  var IV_LBL = ['Welcome', 'Warm-up', 'Main story', 'Deep dive', 'Wrap-up'];
  var IV_TONE = ['gray', 'blue', 'purple', 'green', 'amber'];
  var IV_TOTAL = IV_MIN.reduce(function (s, m) { return s + m; }, 0);
  var IV_THEM = 80;
  if (IV_TOTAL !== 45 || IV_MIN[2] !== 20 || IV_THEM + 20 !== 100) throw new Error('interviews: data drifted');
  var ivSegs = IV_MIN.map(function (m, k) {
    return '<div class="uxr2-seg ' + IV_TONE[k] + '" id="uxr2-iv-g' + k + '" style="width:' + (m / IV_TOTAL * 100).toFixed(3) + '%"><b>' + IV_LBL[k] + '</b><small>' + m + ' min</small></div>';
  }).join('');
  var IV_ALL = 'uxr2-iv-time uxr2-iv-guide uxr2-iv-cons uxr2-iv-room uxr2-iv-notes uxr2-iv-after uxr2-iv-moral';
  S.push({
    level: 'mid', id: 'interviews', title: 'Running an Interview', pillar: 'Interviews', file: 'interviews.md',
    tag: 'A good interview has a <b>plan in five parts</b>, and the participant does most of the talking.',
    code: ivCode.join('\n'),
    html:
      I('uxr2-iv-time', 20, 28, '<div class="hd">45-minute interview · Kumo Kitchen</div><div class="uxr2-tl">' + ivSegs + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('uxr2-iv-guide', 20, 128, '<div class="hd">discussion guide</div><div class="uxr2-li">Topics and prompts: “Tell me about…”</div><div class="uxr2-li">Not a script to read out</div>', { w: 240, cls: 'card blue hidden' }) +
      I('uxr2-iv-cons', 20, 240, '<div class="hd">consent</div><div class="uxr2-li">✓ OK to record?</div><div class="uxr2-li">✓ Who will see the notes</div><div class="uxr2-li">✓ You can stop at any time</div>', { w: 240, cls: 'card green hidden' }) +
      I('uxr2-iv-room', 280, 128, '<div class="hd">in the room</div><div class="uxr2-ppl"><span><i class="uxr2-av blue">M</i>moderator</span><span><i class="uxr2-av purple">P</i>participant</span><span><i class="uxr2-av gray">N</i>note-taker</span></div>' +
        '<div class="uxr2-ratio"><i class="uxr2-r-them" id="uxr2-iv-them">participant 80%</i><i class="uxr2-r-us" id="uxr2-iv-us">20%</i></div>', { w: 240, cls: 'card purple hidden' }) +
      I('uxr2-iv-notes', 540, 128, '<div class="hd">notes</div><div class="uxr2-li uxr2-ok">✓ Scrolled past the price twice</div><div class="uxr2-li uxr2-ok">✓ “I need it by 6 pm”</div><div class="uxr2-li uxr2-no">✗ She hates our prices</div>', { w: 240, cls: 'card amber hidden' }) +
      I('uxr2-iv-after', 280, 300, '<div class="hd">after the session</div><span class="chip blue">summary within 1 hour</span> <span class="chip green">thank-you payment sent</span>', { w: 500, cls: 'card gray hidden' }) +
      moral('uxr2-iv-moral', 'Plan the conversation, then let them tell the story'),
    steps: steps([
      [ivAt('# Running an Interview', 'A 45-minute conversation with a plan', '# Before', '- Discussion guide: topics and prompts, not a script'), 'Before the session, write a <b>discussion guide</b>: the topics and good prompts. It is a map, not a script.', 3600],
      [ivAt('- Consent: recording, notes, how the data is used', '- 1. Welcome and consent (5 min)'), 'The first 5 minutes: welcome them and get <b>consent</b>. Say what you record, who sees it, and that they can stop.', 3600],
      [ivAt('- 2. Warm-up: their role, their day (5 min)'), 'A short <b>warm-up</b> about their day helps them relax and gives you context.'],
      [ivAt('- 3. Main story: the last time it happened (20 min)'), 'The heart of it, <b>20 minutes</b>: the story of the last time they had the problem, step by step.', 3600],
      [ivAt('- 4. Deep dive: “Can you show me?” (10 min)', '- 5. Wrap-up: “Anything we didn’t ask?” (5 min)'), 'Then a <b>deep dive</b> (“Can you show me?”) and a wrap-up. Total: 5 + 5 + 20 + 10 + 5 = <b>45 minutes</b>.', 3800],
      [ivAt('# During', '- They talk about 80% of the time, you about 20%'), 'During the session the participant talks about <b>80%</b> of the time. If you talk more, you are pitching, not learning.', 3600],
      [ivAt('- A second person takes notes', '- Write what they did and said, not your opinion'), 'A <b>note-taker</b> writes what people did and said. “She hates our prices” is an opinion; write the facts.', 3800],
      [ivAt('# After', '- Write a short summary within the hour', '- Thank them and send the thank-you payment'), 'Within the hour, write a <b>short summary</b> while memory is fresh, and send the thank-you payment.'],
      [ivAt('A 45-minute conversation with a plan'), 'Plan the conversation, then let them <b>tell the story</b>.']
    ], function (a, k) {
      var on = ['uxr2-iv-time', 'uxr2-iv-guide'];
      if (k >= 1) on.push('uxr2-iv-cons');
      if (k >= 5) on.push('uxr2-iv-room');
      if (k >= 6) on.push('uxr2-iv-notes');
      if (k >= 7) on.push('uxr2-iv-after');
      if (k >= 8) on.push('uxr2-iv-moral');
      a.hide(IV_ALL); a.show(on.join(' '));
      var lit = k >= 4 ? 5 : k >= 3 ? 3 : k >= 2 ? 2 : k >= 1 ? 1 : 0;
      IV_MIN.forEach(function (m, i) { a.rm('uxr2-iv-g' + i, 'uxr2-lit uxr2-now'); if (i < lit) a.add('uxr2-iv-g' + i, 'uxr2-lit'); });
      if (k >= 1 && k <= 4) a.add('uxr2-iv-g' + (k === 4 ? 3 : lit - 1), 'uxr2-now');
      a.css('uxr2-iv-them', 'width', k >= 5 ? IV_THEM + '%' : '50%');
      a.css('uxr2-iv-us', 'width', k >= 5 ? (100 - IV_THEM) + '%' : '50%');
      if (k === 6) a.flash('uxr2-iv-notes');
    })
  });

  /* ======================= 5. Usability Testing ======================= */
  var utCode = [
    '# Usability Testing',
    'Watch real people try real tasks',
    '',
    '# Set up',
    '- 3 tasks, written as goals, not clicks',
    '- Think aloud: say what you look for',
    '- Don’t help; ask “What would you do?”',
    '',
    '# Measure',
    '- Success: done without help?',
    '- Issues and how bad they are',
    '',
    '# Five users per round',
    '- Nielsen & Landauer: one user shows ~31% of issues',
    '- 5 users find about 84%',
    '- Then fix and test again',
    '',
    '# Severity',
    '- Blocker: cannot finish',
    '- Major: slow, or needs help',
    '- Minor: an annoyance'
  ];
  var utAt = finder(utCode, 'usability-test');
  var UT_TASKS = ['Find a vegan recipe', 'Change the delivery day', 'Pause the plan for a week'];
  /* rows = participants P1..P5, cols = tasks; ok = done alone, help = needed a hint, fail = gave up */
  var UT = [['ok', 'ok', 'fail'], ['ok', 'help', 'fail'], ['ok', 'ok', 'ok'], ['ok', 'help', 'fail'], ['ok', 'ok', 'fail']];
  var UT_RATE = [0, 1, 2].map(function (t) { return Math.round(UT.filter(function (r) { return r[t] === 'ok'; }).length / UT.length * 100); });
  var UT_L = 0.31; /* average share of issues one user reveals (Nielsen & Landauer, 1993) */
  var utFound = function (n) { return Math.round((1 - Math.pow(1 - UT_L, n)) * 100); };
  if (UT_RATE.join() !== '100,60,20' || utFound(1) !== 31 || utFound(5) !== 84) throw new Error('usability-test: data drifted');
  var UT_SYM = { ok: '✓', help: 'H', fail: '✗' };
  var UT_TONE = { ok: 'green', help: 'amber', fail: 'red' };
  var utGrid = '<div class="uxr2-gr uxr2-gh"><span></span><span>T1</span><span>T2</span><span>T3</span></div>' +
    UT.map(function (r, p) {
      return '<div class="uxr2-gr"><span>P' + (p + 1) + '</span>' + r.map(function (c, t) { return '<i class="uxr2-cell" id="uxr2-ut-c' + p + t + '"></i>'; }).join('') + '</div>';
    }).join('') +
    '<div class="uxr2-gr uxr2-gs" id="uxr2-ut-rate"><span>success</span>' + UT_RATE.map(function (v) { return '<b class="' + (v >= 80 ? 'green' : v >= 50 ? 'amber' : 'red') + '">' + v + '%</b>'; }).join('') + '</div>';
  /* discovery curve: n = 1..10 users */
  var CW = 330, CH = 120, cx = function (n) { return 14 + (n - 1) * 34; }, cy = function (p) { return 10 + CH - p * 1.1; };
  var pts = [];
  for (var n = 1; n <= 10; n++) pts.push(cx(n) + ',' + cy(utFound(n)).toFixed(1));
  var curve = '<svg class="uxr2-curve" viewBox="0 0 ' + CW + ' ' + (CH + 22) + '" aria-hidden="true">' +
    '<line class="uxr2-axis" x1="10" y1="' + (CH + 10) + '' + '" x2="' + CW + '" y2="' + (CH + 10) + '"/>' +
    '<polyline id="uxr2-ut-line" class="uxr2-pl" pathLength="1" points="' + pts.join(' ') + '"/>' +
    '<circle id="uxr2-ut-dot" class="uxr2-dot" r="6" cx="' + cx(5) + '" cy="' + cy(utFound(5)).toFixed(1) + '"/>' +
    '<text class="uxr2-tx" x="' + cx(1) + '" y="' + (CH + 21) + '">1</text><text class="uxr2-tx" x="' + cx(5) + '" y="' + (CH + 21) + '">5</text><text class="uxr2-tx" x="' + cx(10) + '" y="' + (CH + 21) + '">10</text></svg>';
  var UT_ALL = 'uxr2-ut-tasks uxr2-ut-grid uxr2-ut-say uxr2-ut-curve uxr2-ut-iss uxr2-ut-moral';
  S.push({
    level: 'mid', id: 'usability-test', title: 'Usability Testing', pillar: 'Testing', file: 'usability-test.md',
    tag: 'Watch five people try <b>real tasks</b>; you will see most of the big problems.',
    code: utCode.join('\n'),
    html:
      I('uxr2-ut-tasks', 20, 26, '<div class="hd">tasks (goals, not clicks)</div>' + UT_TASKS.map(function (t, k) { return '<div class="uxr2-li"><b>T' + (k + 1) + '</b> ' + t + '</div>'; }).join(''), { w: 370, cls: 'card blue hidden' }) +
      I('uxr2-ut-grid', 20, 156, '<div class="hd">results · H = needed help</div>' + utGrid, { w: 370, cls: 'card gray hidden' }) +
      I('uxr2-ut-say', 412, 26, '<b>P2, thinking aloud:</b> “Delivery day… maybe under Account? No… Settings?”', { w: 368, cls: 'uxr2-bub purple hidden' }) +
      I('uxr2-ut-curve', 412, 26, '<div class="hd">share of issues found</div>' + curve + '<div class="uxr2-cap" id="uxr2-ut-cv">5 users → about 84%</div>', { w: 368, cls: 'card purple hidden' }) +
      I('uxr2-ut-iss', 412, 236, '<div class="hd">issues by severity</div>' +
        '<div class="uxr2-li"><b class="uxr2-sev red">blocker</b> Pause option hidden in Help pages</div>' +
        '<div class="uxr2-li"><b class="uxr2-sev amber">major</b> Delivery day is under Account</div>' +
        '<div class="uxr2-li"><b class="uxr2-sev gray">minor</b> Icons have no labels</div>', { w: 368, cls: 'card red hidden' }) +
      moral('uxr2-ut-moral', 'Test with five, fix what you saw, then test again'),
    steps: steps([
      [utAt('# Usability Testing', 'Watch real people try real tasks', '# Set up', '- 3 tasks, written as goals, not clicks'), 'Write <b>tasks as goals</b>: “Pause the plan for a week”, not “Click Settings, then Pause”. Clicks would give the answer away.', 3800],
      [utAt('- Think aloud: say what you look for', '- Don’t help; ask “What would you do?”'), 'Participants <b>think aloud</b> while they try. You do not help; if asked, reply “What would you do?”', 3600],
      [utAt('# Measure', '- Success: done without help?'), 'Record each attempt: done alone (✓), needed help (H) or gave up (✗). P1 and P2 finish.'],
      [utAt('- Success: done without help?'), 'After five people, the pattern is clear. Each task gets a <b>success rate</b>.'],
      [utAt('- Success: done without help?'), 'T1: <b>100%</b>. T2: 60%. T3, pausing the plan: only <b>20%</b>. That is where to look first.', 3600],
      [utAt('- Issues and how bad they are', '# Severity', '- Blocker: cannot finish', '- Major: slow, or needs help', '- Minor: an annoyance'), 'Each problem gets a <b>severity</b>: a blocker stops people, a major slows them, a minor annoys them.', 3800],
      [utAt('# Five users per round', '- Nielsen & Landauer: one user shows ~31% of issues'), 'Why five? In Nielsen and Landauer’s studies, one user showed about <b>31%</b> of the issues on average. Each new user shows fewer new ones.', 4000],
      [utAt('- 5 users find about 84%', '- Then fix and test again'), 'Five users find about <b>84%</b>: 1 − 0.69<sup>5</sup>. Better to fix and run another small round than to test 15 people once.', 4000],
      [utAt('Watch real people try real tasks'), 'Test with <b>five</b>, fix what you saw, then test again.']
    ], function (a, k) {
      var on = ['uxr2-ut-tasks'];
      if (k >= 1 && k <= 5) on.push('uxr2-ut-say');
      if (k >= 2) on.push('uxr2-ut-grid');
      if (k >= 5) on.push('uxr2-ut-iss');
      if (k >= 6) on.push('uxr2-ut-curve');
      if (k >= 8) on.push('uxr2-ut-moral');
      a.hide(UT_ALL); a.show(on.join(' '));
      var rows = k >= 3 ? 5 : k >= 2 ? 2 : 0;
      UT.forEach(function (r, p) {
        r.forEach(function (c, t) {
          var id = 'uxr2-ut-c' + p + t;
          a.text(id, p < rows ? UT_SYM[c] : '');
          tone(a, id, p < rows ? UT_TONE[c] : 'gray');
        });
      });
      off(a, 'uxr2-ut-rate', k < 4);
      a.rm('uxr2-ut-c02 uxr2-ut-c12 uxr2-ut-c32 uxr2-ut-c42', 'glow');
      if (k === 4) a.add('uxr2-ut-c02 uxr2-ut-c12 uxr2-ut-c32 uxr2-ut-c42', 'glow');
      a.rm('uxr2-ut-line', 'uxr2-on'); if (k >= 6) a.add('uxr2-ut-line', 'uxr2-on');
      a.rm('uxr2-ut-dot', 'uxr2-on'); if (k >= 7) a.add('uxr2-ut-dot', 'uxr2-on');
      off(a, 'uxr2-ut-cv', k < 7);
    })
  });

  /* ======================= 6. Surveys That Work ======================= */
  var svCode = [
    '# Surveys That Work',
    'Many answers, but only to the questions you ask',
    '',
    '# Write clear questions',
    '- One idea per question',
    '- “Is the app fast and easy?” asks two things',
    '- Balanced scale: 1 very hard … 5 very easy',
    '',
    '# Who answers?',
    '- 2,000 invited, 400 replied: a 20% response rate',
    '- Very happy and very angry users reply more',
    '',
    '# How sure are we?',
    '- Margin of error (95%): about 1.96 × √(p(1−p)/n)',
    '- 400 replies, worst case p = 50% → about ±4.9 points',
    '- 4 times the replies halves the margin',
    '',
    '# Use surveys for',
    '- How many, how often, how satisfied',
    '- Not for “why”: follow up with interviews'
  ];
  var svAt = finder(svCode, 'surveys');
  var SV_INV = 2000, SV_REP = 400, SV_DOT = 10, SV_SAT = 62;
  var moe = function (n) { return Math.round(1.96 * Math.sqrt(0.25 / n) * 1000) / 10; };
  var SV_M1 = moe(SV_REP), SV_M2 = moe(SV_REP * 4);
  if (SV_REP / SV_INV !== 0.2 || SV_M1 !== 4.9 || SV_M2 !== 2.5 || SV_INV / SV_DOT !== 200) throw new Error('surveys: data drifted');
  /* which dots reply: a fixed pseudo-random pick of 40 of the 200 */
  var SV_LIT = {}, seed = 7, picked = 0;
  for (var guard = 0; picked < SV_REP / SV_DOT && guard < 1000; guard++) { seed = (seed * 21 + 41) % 200; if (!SV_LIT[seed]) { SV_LIT[seed] = 1; picked++; } }
  if (picked !== SV_REP / SV_DOT) throw new Error("surveys: dot pick");
  var svDots = '';
  for (var d = 0; d < SV_INV / SV_DOT; d++) svDots += '<i class="uxr2-d' + (SV_LIT[d] ? ' uxr2-rep' : '') + '"></i>';
  var band = function (m) { /* scale 40%..80% → 0..100% of the track */
    var lo = SV_SAT - m, hi = SV_SAT + m;
    return { left: ((lo - 40) / 40 * 100).toFixed(2) + '%', width: ((hi - lo) / 40 * 100).toFixed(2) + '%', txt: lo.toFixed(1) + '–' + hi.toFixed(1) + '%' };
  };
  var B1 = band(SV_M1), B2 = band(SV_M2);
  var SV_ALL = 'uxr2-sv-q uxr2-sv-scale uxr2-sv-dots uxr2-sv-bias uxr2-sv-moe uxr2-sv-moral';
  S.push({
    level: 'mid', id: 'surveys', title: 'Surveys That Work', pillar: 'Surveys', file: 'surveys.md',
    tag: 'Clear questions, an honest look at <b>who answered</b>, and a margin of error before you trust the number.',
    code: svCode.join('\n'),
    html:
      I('uxr2-sv-q', 20, 26, '<div class="hd">survey question</div>' +
        '<div class="uxr2-sq uxr2-bad" id="uxr2-sv-bad">Is the app fast and easy to use? <b class="chip red" id="uxr2-sv-two">two questions in one</b></div>' +
        '<div class="uxr2-sq uxr2-good" id="uxr2-sv-g1">Q1 · How fast does the app feel?</div><div class="uxr2-sq uxr2-good" id="uxr2-sv-g2">Q2 · How easy was it to order?</div>', { w: 370, cls: 'card gray hidden' }) +
      I('uxr2-sv-scale', 20, 166, '<div class="uxr2-scale"><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i></div><div class="uxr2-ends"><span>very hard</span><span>neutral</span><span>very easy</span></div>', { w: 370, cls: 'card blue hidden' }) +
      I('uxr2-sv-dots', 410, 26, '<div class="hd">2,000 invited · 1 dot = 10 people</div><div class="uxr2-dots" id="uxr2-sv-grid">' + svDots + '</div><div class="uxr2-cap" id="uxr2-sv-rr">400 replied → 20% response rate</div>', { w: 370, cls: 'card purple hidden' }) +
      I('uxr2-sv-bias', 410, 262, '<span class="chip green">very happy: reply</span> <span class="chip red">very angry: reply</span> <span class="chip gray">the quiet middle: often silent</span>', { w: 370, cls: 'uxr2-chips hidden' }) +
      I('uxr2-sv-moe', 20, 256, '<div class="hd">“satisfied”: 62% of replies</div>' +
        '<div class="uxr2-mrow"><span>400 replies</span><div class="uxr2-mtrack"><i class="uxr2-band" id="uxr2-sv-b1" style="left:' + B1.left + ';width:' + B1.width + '"></i><em style="left:' + ((SV_SAT - 40) / 40 * 100) + '%"></em></div><b>±' + SV_M1 + '</b></div>' +
        '<div class="uxr2-mrow" id="uxr2-sv-r2"><span>1,600 replies</span><div class="uxr2-mtrack"><i class="uxr2-band green" id="uxr2-sv-b2" style="left:' + B2.left + ';width:' + B2.width + '"></i><em style="left:' + ((SV_SAT - 40) / 40 * 100) + '%"></em></div><b>±' + SV_M2 + '</b></div>' +
        '<div class="uxr2-cap" id="uxr2-sv-rng">true value likely ' + B1.txt + '</div>', { w: 370, cls: 'card amber hidden' }) +
      moral('uxr2-sv-moral', 'Surveys count; interviews explain. Know who answered'),
    steps: steps([
      [svAt('# Surveys That Work', 'Many answers, but only to the questions you ask'), 'Kumo Kitchen wants to survey its customers. A survey gets many answers, but <b>only to the questions you ask</b>.'],
      [svAt('# Write clear questions', '- “Is the app fast and easy?” asks two things'), 'The first draft asks two things at once. If someone answers 2, is the app slow, or hard, or both?', 3600],
      [svAt('- One idea per question'), 'Split it: <b>one idea per question</b>. Now each answer means one thing.'],
      [svAt('- Balanced scale: 1 very hard … 5 very easy'), 'Use a <b>balanced scale</b>: as many negative as positive options, with a neutral middle.'],
      [svAt('# Who answers?'), 'The survey goes to <b>2,000</b> customers. Each dot is 10 people.'],
      [svAt('- 2,000 invited, 400 replied: a 20% response rate'), 'Only <b>400</b> reply: a 20% response rate. The other 1,600 are invisible in the results.', 3600],
      [svAt('- Very happy and very angry users reply more'), 'People with <b>strong feelings</b> reply more. That is non-response bias, and no formula fixes it.', 3800],
      [svAt('# How sure are we?', '- Margin of error (95%): about 1.96 × √(p(1−p)/n)', '- 400 replies, worst case p = 50% → about ±4.9 points'), '62% say they are satisfied. With 400 replies the <b>margin of error</b> is about ±4.9 points: the true value is likely 57.1–66.9%.', 4200],
      [svAt('- 4 times the replies halves the margin'), 'With <b>4 times</b> the replies (1,600), the margin halves to about ±2.5. Precision gets expensive fast.', 3800],
      [svAt('# Use surveys for', '- How many, how often, how satisfied', '- Not for “why”: follow up with interviews'), 'Surveys <b>count</b>; interviews explain. And always ask who answered.']
    ], function (a, k) {
      var on = ['uxr2-sv-q'];
      if (k >= 3) on.push('uxr2-sv-scale');
      if (k >= 4) on.push('uxr2-sv-dots');
      if (k >= 6) on.push('uxr2-sv-bias');
      if (k >= 7) on.push('uxr2-sv-moe');
      if (k >= 9) on.push('uxr2-sv-moral');
      a.hide(SV_ALL); a.show(on.join(' '));
      off(a, 'uxr2-sv-bad', k >= 2); off(a, 'uxr2-sv-two', k < 1);
      off(a, 'uxr2-sv-g1 uxr2-sv-g2', k < 2);
      tone(a, 'uxr2-sv-q', k >= 2 ? 'green' : k >= 1 ? 'red' : 'gray');
      a.rm('uxr2-sv-grid', 'uxr2-show'); if (k >= 5) a.add('uxr2-sv-grid', 'uxr2-show');
      off(a, 'uxr2-sv-rr', k < 5);
      off(a, 'uxr2-sv-r2', k < 8);
      a.text('uxr2-sv-rng', k >= 8 ? 'true value likely ' + B2.txt : 'true value likely ' + B1.txt);
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'interviews': {
      facts: [
        ['Discussion guide', 'The topics, prompts and timing for a session; you follow the conversation, not the order'],
        ['Informed consent', 'The participant knows why, what is recorded, who sees it, and can stop at any time'],
        ['Note-taker', 'A second person who records quotes and actions so the moderator can listen'],
        ['Thank-you payment', 'An incentive for their time; agree the amount and form in the invitation'],
        ['Debrief', 'A short talk right after the session to capture first impressions']
      ],
      pitfalls: [
        'Reading the guide word for word and missing the interesting thread.',
        'Explaining or defending the product during the session.',
        'Writing interpretations instead of observations.',
        'Waiting days to write the summary; details fade fast.'
      ],
      uses: [
        'Discovery interviews before a new feature.',
        'Customer interviews in B2B sales and account management.',
        'Exit interviews with customers who cancelled.'
      ],
      interview: [
        { q: 'How do you structure a one-hour user interview?', a: 'Welcome and consent, warm-up, the main story of a recent real event, a deep dive with artefacts or screens, and a wrap-up question, with a note-taker present.' },
        { q: 'The participant keeps asking how the product works. What do you do?', a: 'Turn the question back gently (“What would you expect?”) and offer to explain at the end, so the session stays about their behaviour.' }
      ]
    },
    'usability-test': {
      facts: [
        ['Think-aloud protocol', 'Participants say what they are looking for and thinking while they work'],
        ['Task success rate', 'Share of attempts finished without help'],
        ['Severity', 'How much an issue hurts: blocker, major, minor'],
        ['Moderated vs unmoderated', 'With a facilitator present (live) vs recorded by a tool without one'],
        ['5-user rule', 'Nielsen & Landauer model: about 31% of issues per user on average, so 5 users find about 84%, for one user group']
      ],
      pitfalls: [
        'Writing tasks with the words from the menu labels (“Go to Settings”).',
        'Helping as soon as someone struggles; you lose the evidence.',
        'Testing five users from five very different groups and calling it complete.',
        'Reporting every small issue with the same weight.'
      ],
      uses: [
        'Testing a prototype before development.',
        'Benchmarking a key flow before and after a redesign.',
        'Checking accessibility with users of screen readers.'
      ],
      interview: [
        { q: 'Why test with about five users?', a: 'For one user group, a few users reveal most of the big issues; after that each new user adds little. It is better to fix and run another small round.' },
        { q: 'How do you write a good usability task?', a: 'As a realistic goal in the user’s words, without naming the UI path, with a clear end so you can judge success.' }
      ]
    },
    'surveys': {
      facts: [
        ['Response rate', 'Replies ÷ invitations; here 400 ÷ 2,000 = 20%'],
        ['Margin of error', 'At 95% confidence, about 1.96 × √(p(1−p)/n) for a simple random sample'],
        ['Non-response bias', 'People who reply differ from those who do not; the margin of error does not cover it'],
        ['Likert scale', 'A balanced agree–disagree or easy–hard scale, often 5 or 7 points'],
        ['Double-barrelled question', 'Asks two things at once, so the answer cannot be read']
      ],
      pitfalls: [
        'Treating the margin of error as covering all error; it only covers random sampling.',
        'Leading wording (“How much do you love…”).',
        'Long surveys: people quit or click anything.',
        'Comparing two groups whose ranges overlap and calling the difference real.'
      ],
      uses: [
        'Measuring how common a problem found in interviews is.',
        'Tracking satisfaction (for example CSAT or NPS) over time.',
        'Screening people for a usability study.'
      ],
      interview: [
        { q: 'A survey of 400 says 62% are satisfied. How confident are you?', a: 'For a random sample the 95% margin is about ±4.9 points, so roughly 57–67%. But I would also ask who replied, because non-response bias is not in that number.' },
        { q: 'When would you not use a survey?', a: 'When you need to understand why or how people do something, or do not yet know the right answer options; interviews or observation come first.' }
      ]
    }
  });
})();
