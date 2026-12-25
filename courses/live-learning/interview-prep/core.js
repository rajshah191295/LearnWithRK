/* Interview Prep track: Foundations (level 'core'): the hiring loop, STAR stories, solving out loud.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each note line has a fixed key, and steps find
 * their lines by key with `at(...)` (it throws if a key is missing), so translations never break the links.
 * Every number on stage comes from the fixed data at the top of each lesson, checked with a throw.
 * Steps build on each other; a jump replays them instantly, so a deep link lands on the same picture.
 * People, companies and figures are fictional examples. CSS: core.css (ipp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* f('{n} people', { n: 3 }) fills placeholders; the template is one string, so Japanese can reorder it */
  var f = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  /* notes([[key, line], ...]) -> { code, at(key...) } */
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var li = function (id, html, cls) { return '<div class="ipp-li ' + (cls || '') + '" id="' + id + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. The Hiring Loop ======================= */
  var L1 = notes([
    ['h', '# The Hiring Loop'],
    ['why', 'Each stage tests something different'],
    ['', ''],
    ['h2', '# Typical stages (example company)'],
    ['s0', '- Recruiter call: motivation, fit, salary range'],
    ['s1', '- Technical screen: one problem, 45–60 min'],
    ['s2', '- Onsite loop: 4–5 interviews in a day'],
    ['s3', '- Debrief: interviewers compare written notes'],
    ['s4', '- Offer: references, then the numbers'],
    ['', ''],
    ['h3', '# The funnel'],
    ['f0', '- Most candidates stop at an early stage'],
    ['f1', '- Each stage is its own pass / no pass'],
    ['', ''],
    ['h4', '# What helps'],
    ['w0', '- Ask the recruiter what each round covers'],
    ['w1', '- Prepare for each stage, not "in general"']
  ], 'hiring-loop');
  var ST = [
    { k: 'Recruiter', s: 'call · 30 min' },
    { k: 'Tech screen', s: 'coding · 60 min' },
    { k: 'Onsite', s: '4–5 interviews' },
    { k: 'Debrief', s: 'notes + vote' },
    { k: 'Offer', s: 'terms + references' }
  ];
  var FUN = [['applied', 200], ['recruiter call', 60], ['tech screen', 24], ['onsite loop', 8], ['offer', 2]];
  var RATE = FUN.map(function (r, i) { return i ? Math.round(r[1] / FUN[i - 1][1] * 100) : 100; });
  var OVERALL = FUN[4][1] / FUN[0][1] * 100;
  if (RATE.join() !== '100,30,40,33,25' || OVERALL !== 1) throw new Error('hiring-loop: data drifted');
  var CHK = [
    ['Recruiter call', 'Why this company, why now?', 'Role fit and work history', 'Salary range, start date, visa'],
    ['Technical screen', 'Solve one problem live', 'Explain while you code', 'Test your own code'],
    ['Onsite loop', 'Two coding rounds, one system design', 'One behavioural interview', 'A talk with the hiring manager'],
    ['Debrief', 'Each interviewer writes notes first', 'Then they compare evidence', 'Hire / no hire, with reasons'],
    ['Offer', 'References are checked', 'A written offer with numbers', 'Time to compare and ask questions']
  ];
  var l1Html = function () {
    var h = '', w = '';
    ST.forEach(function (s, i) {
      var x = 20 + i * 156;
      h += I('ipp-l1-s' + i, x, 20, '<div class="hd center">' + s.k + '</div><div class="ipp-sm">' + s.s + '</div>', { w: 136, cls: 'card gray ipp-step hidden' });
      if (i < 4) w += wire('ipp-l1-w' + i, 'M' + (x + 138) + ' 52 L' + (x + 155) + ' 52');
    });
    var rows = FUN.map(function (r, i) {
      return '<div class="ipp-bar hidden" id="ipp-l1-r' + i + '" style="--lw:118px"><span>' + r[0] + '</span><div class="ipp-trk"><i class="ipp-fill blue" id="ipp-l1-f' + i + '"></i></div><b id="ipp-l1-v' + i + '">' + r[1] + '</b></div>';
    }).join('');
    return svg(w) + h +
      I('ipp-l1-fun', 20, 112, '<div class="hd">Hoshi Robotics · 1 backend role</div>' + rows, { w: 470, cls: 'card gray hidden' }) +
      I('ipp-l1-chk', 510, 112, '<div class="hd" id="ipp-l1-ch">This stage checks</div>' + li('ipp-l1-c0', '') + li('ipp-l1-c1', '') + li('ipp-l1-c2', ''), { w: 270, cls: 'card blue hidden' }) +
      I('ipp-l1-all', 20, 300, f('Overall: {a} applicants → {b} offers = {p}%', { a: FUN[0][1], b: FUN[4][1], p: OVERALL }), { cls: 'ipp-tag amber hidden' }) +
      I('ipp-l1-help', 20, 344, '<div class="ipp-chips"><span class="chip green">✓ ask what each round covers</span><span class="chip green">✓ prepare per stage</span><span class="chip green">✓ treat “no” as normal</span></div>', { w: 760, cls: 'hidden' }) +
      moral('ipp-l1-moral', 'Know the stages, and prepare for each one');
  };
  /* stage i is current: earlier stages green, later gray; funnel shows rows 0..k */
  var l1Stage = function (a, i, k) {
    ST.forEach(function (s, j) {
      tone(a, 'ipp-l1-s' + j, j < i ? 'green' : j === i ? 'blue' : 'gray');
      if (j === i) a.add('ipp-l1-s' + j, 'ipp-now'); else a.rm('ipp-l1-s' + j, 'ipp-now');
    });
    FUN.forEach(function (r, j) {
      if (j <= k) { a.show('ipp-l1-r' + j); a.css('ipp-l1-f' + j, 'width', (r[1] / FUN[0][1] * 100) + '%'); }
      else { a.hide('ipp-l1-r' + j); a.css('ipp-l1-f' + j, 'width', '0%'); }
    });
    if (i >= 0) {
      a.show('ipp-l1-chk'); a.text('ipp-l1-ch', CHK[i][0]);
      [0, 1, 2].forEach(function (n) { a.text('ipp-l1-c' + n, CHK[i][n + 1]); });
      a.flash('ipp-l1-chk');
    }
  };
  S.push({
    level: 'core', id: 'hiring-loop', title: 'The Hiring Loop', pillar: 'Process', file: 'hiring-loop.md',
    tag: 'An interview is a <b>chain of stages</b>, and each stage checks something different.',
    code: L1.code,
    html: l1Html(),
    steps: [
      { line: L1.at('h', 'why'), say: f('Hoshi Robotics (a fictional company) has one backend role and <b>{n} applicants</b>. Their hiring loop has five stages.', { n: FUN[0][1] }), run: function (a) {
        a.show('ipp-l1-s0 ipp-l1-s1 ipp-l1-s2 ipp-l1-s3 ipp-l1-s4 ipp-l1-fun'); a.draw('ipp-l1-w0 ipp-l1-w1 ipp-l1-w2 ipp-l1-w3');
        l1Stage(a, -1, 0);
      }, wait: 3200 },
      { line: L1.at('h2', 's0'), say: f('First a <b>recruiter call</b>. It checks motivation, fit and the salary range. {n} people get this far.', { n: FUN[1][1] }), run: function (a) {
        l1Stage(a, 0, 1);
      }, wait: 3400 },
      { line: L1.at('s1'), say: f('The <b>technical screen</b> is one live problem. Can you code it and explain it? {n} people reach it.', { n: FUN[2][1] }), run: function (a) {
        l1Stage(a, 1, 2);
      }, wait: 3400 },
      { line: L1.at('s2'), say: f('The <b>onsite loop</b> is 4–5 interviews in one day, often online now. Only {n} people get here.', { n: FUN[3][1] }), run: function (a) {
        l1Stage(a, 2, 3);
      }, wait: 3400 },
      { line: L1.at('s3'), say: 'In the <b>debrief</b>, each interviewer writes notes first, then they compare evidence. One good chat is not enough.', run: function (a) {
        l1Stage(a, 3, 3);
      }, wait: 3600 },
      { line: L1.at('s4'), say: f('<b>{n} offers</b> go out after reference checks. Now the candidate has time to compare and ask.', { n: FUN[4][1] }), run: function (a) {
        l1Stage(a, 4, 4);
      }, wait: 3400 },
      { line: L1.at('h3', 'f0', 'f1'), say: f('Each stage is its own pass or no pass. Overall only <b>{p}%</b> reach an offer, so a “no” is normal, not a verdict on you.', { p: OVERALL }), run: function (a) {
        FUN.forEach(function (r, j) { if (j) a.text('ipp-l1-v' + j, r[1] + ' · ' + RATE[j] + '%'); });
        a.show('ipp-l1-all'); a.flash('ipp-l1-all');
      }, wait: 3800 },
      { line: L1.at('h4', 'w0', 'w1'), say: 'So ask the recruiter what each round covers, and <b>prepare for each stage</b> on its own.', run: function (a) {
        a.show('ipp-l1-help');
      }, wait: 3200 },
      { say: 'Know the stages, and <b>prepare for each one</b>.', run: function (a) {
        a.show('ipp-l1-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 2. STAR Stories ======================= */
  var L2 = notes([
    ['h', '# STAR Stories'],
    ['why', 'Past behaviour is the evidence they look for'],
    ['', ''],
    ['h2', '# The four parts'],
    ['s', 'S · Situation: the short background'],
    ['t', 'T · Task: your goal or responsibility'],
    ['a', 'A · Action: what you did (say "I")'],
    ['r', 'R · Result: the outcome, with a number'],
    ['', ''],
    ['h3', '# Timing (about 2 minutes)'],
    ['m0', '- Situation + Task: short, under 30 s'],
    ['m1', '- Action: at least half of the time'],
    ['m2', '- Result: a number, and what you learned'],
    ['', ''],
    ['h4', '# Be ready for follow-ups'],
    ['u0', '- "What would you do differently?"'],
    ['u1', '- "How did you find the cause?"']
  ], 'star-stories');
  var WEAK = [70, 20, 20, 0], STRONG = [15, 10, 60, 20], PX = 4;
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var A_SHARE = Math.round(STRONG[2] / sum(STRONG) * 100);
  var STORY = { peak: 9, roll: 6, after: 0.5, fix: 10 };
  if (sum(WEAK) !== 110 || sum(STRONG) !== 105 || A_SHARE !== 57 || STRONG[0] + STRONG[1] >= 30 || STORY.roll >= STORY.fix) throw new Error('star-stories: data drifted');
  var LET = ['S', 'T', 'A', 'R'], STONE = ['blue', 'purple', 'green', 'amber'];
  var PART = ['Situation', 'Task', 'Action', 'Result'];
  var BODY = [
    f('A Friday release. Checkout errors jumped to {p}%.', { p: STORY.peak }),
    'I was on call. My goal: get checkout working again, fast.',
    f('I rolled back in {m} min, found a missing config value, then added a test and an alert.', { m: STORY.roll }),
    f('Errors were under {p}% within {m} min, and the bug never came back.', { p: STORY.after, m: STORY.fix })
  ];
  var segs = function (p, r) {
    return r.map(function (v, i) {
      return v ? '<i class="ipp-seg ' + STONE[i] + ' hidden" id="ipp-l2-' + p + i + '" style="width:' + (v * PX) + 'px">' + LET[i] + '</i>' : '';
    }).join('');
  };
  S.push({
    level: 'core', id: 'star-stories', title: 'STAR Stories', pillar: 'Behavioural', file: 'star-stories.md',
    tag: 'Answer “Tell me about a time…” with <b>Situation, Task, Action, Result</b>, and spend most of the time on the action.',
    code: L2.code,
    html:
      I('ipp-l2-q', 20, 16, '<div class="hd">Interviewer</div><div class="ipp-q">“Tell me about a time you handled a problem in production.”</div>', { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l2-weak', 20, 100, '<div class="hd">Ren’s first try</div><div class="ipp-t">“So, our system was quite old, and the team had been talking about it for months, and there were many services, and the history is that…”</div>', { w: 760, cls: 'card red hidden' }) +
      LET.map(function (l, i) {
        return I('ipp-l2-c' + i, 20 + i * 194, 100, '<div class="hd"><em>' + l + '</em>' + PART[i] + '</div><div class="ipp-t" id="ipp-l2-b' + i + '">…</div>', { w: 178, cls: 'card ipp-star ' + STONE[i] + ' hidden' });
      }).join('') +
      I('ipp-l2-time', 20, 230, '<div class="hd">Where the 2 minutes go</div>' +
        '<div class="ipp-trow hidden" id="ipp-l2-rw"><span>first try</span><div class="ipp-stack">' + segs('w', WEAK) + '</div><b>' + sum(WEAK) + ' s</b></div>' +
        '<div class="ipp-trow hidden" id="ipp-l2-rs"><span>STAR answer</span><div class="ipp-stack">' + segs('s', STRONG) + '</div><b id="ipp-l2-ts">' + sum(STRONG) + ' s</b></div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l2-share', 560, 236, f('Action = {p}% of the answer', { p: A_SHARE }), { cls: 'ipp-tag green hidden' }) +
      I('ipp-l2-fu', 20, 360, '<div class="ipp-chips"><span class="chip purple">? What would you do differently</span><span class="chip purple">? How did you find the cause</span></div>', { w: 760, cls: 'hidden' }) +
      moral('ipp-l2-moral', 'Short setup, long action, a result with a number'),
    steps: [
      { line: L2.at('h', 'why'), say: 'A <b>behavioural question</b> asks about real past events. Interviewers use what you did before as evidence for what you will do.', run: function (a) {
        a.show('ipp-l2-q'); a.flash('ipp-l2-q');
      }, wait: 3400 },
      { line: L2.at('h3'), say: f('Ren’s first try spends <b>{s} s</b> on background. After {t} s the interviewer still does not know what Ren did.', { s: WEAK[0], t: sum(WEAK) }), run: function (a) {
        a.show('ipp-l2-weak ipp-l2-time ipp-l2-rw ipp-l2-w0 ipp-l2-w1 ipp-l2-w2');
      }, wait: 3800 },
      { line: L2.at('h2'), say: '<b>STAR</b> gives the answer a shape: Situation, Task, Action, Result.', run: function (a) {
        a.hide('ipp-l2-weak'); a.show('ipp-l2-c0 ipp-l2-c1 ipp-l2-c2 ipp-l2-c3 ipp-l2-rs');
      }, wait: 3000 },
      { line: L2.at('s', 'm0'), say: f('<b>Situation</b>: one or two sentences of background. About {n} s.', { n: STRONG[0] }), run: function (a) {
        a.set('ipp-l2-b0', BODY[0]); a.show('ipp-l2-s0');
      }, wait: 3200 },
      { line: L2.at('t', 'm0'), say: f('<b>Task</b>: what you were responsible for. About {n} s.', { n: STRONG[1] }), run: function (a) {
        a.set('ipp-l2-b1', BODY[1]); a.show('ipp-l2-s1');
      }, wait: 3000 },
      { line: L2.at('a', 'm1'), say: f('<b>Action</b> is the core: about {n} s of what <b>you</b> did. Say “I”, not “we”, so they can credit you.', { n: STRONG[2] }), run: function (a) {
        a.set('ipp-l2-b2', BODY[2]); a.show('ipp-l2-s2'); a.add('ipp-l2-c2', 'ipp-now');
      }, wait: 3800 },
      { line: L2.at('r', 'm2'), say: '<b>Result</b>: the outcome with a number, plus what you learned or changed.', run: function (a) {
        a.rm('ipp-l2-c2', 'ipp-now'); a.set('ipp-l2-b3', BODY[3]); a.show('ipp-l2-s3');
      }, wait: 3400 },
      { line: L2.at('h3', 'm1'), say: f('Almost the same length ({a} s vs {b} s), but a very different shape: the action is now <b>{p}%</b> of the answer.', { a: sum(STRONG), b: sum(WEAK), p: A_SHARE }), run: function (a) {
        a.show('ipp-l2-share'); a.flash('ipp-l2-s2');
      }, wait: 3800 },
      { line: L2.at('h4', 'u0', 'u1'), say: 'Expect <b>follow-up questions</b>. They test that the story is real, so know the details behind it.', run: function (a) {
        a.show('ipp-l2-fu');
      }, wait: 3200 },
      { say: 'Short setup, <b>long action</b>, a result with a number.', run: function (a) {
        a.show('ipp-l2-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 3. Solving Out Loud ======================= */
  var L3 = notes([
    ['h', '# Solving Out Loud'],
    ['why', 'They grade your thinking, not only the code'],
    ['', ''],
    ['h2', '# A 45-minute plan'],
    ['p0', '- Clarify (5 min): inputs, edge cases, output'],
    ['p1', '- Example: solve one small case by hand'],
    ['p2', '- Plan (10 min): brute force first, then improve'],
    ['p3', '- Code (20 min): say what each part does'],
    ['p4', '- Test (5 min): your example, then edge cases'],
    ['', ''],
    ['h3', '# Example: two orders that add up to a target'],
    ['e0', '- Brute force: check every pair, O(n²)'],
    ['e1', '- Better: remember seen values in a hash map, O(n)'],
    ['', ''],
    ['h4', '# Habits'],
    ['b0', '- Think out loud, even when unsure'],
    ['b1', '- Ask before you assume']
  ], 'solve-out-loud');
  var PH = [['Intro', 5, 'gray'], ['Clarify', 5, 'purple'], ['Plan', 10, 'blue'], ['Code', 20, 'green'], ['Test', 5, 'amber']];
  var MIN_PX = 15, TOTAL_MIN = PH.reduce(function (s, p) { return s + p[1]; }, 0);
  var ARR = [12, 7, 30, 18], TARGET = 25;
  var PAIRS = ARR.length * (ARR.length - 1) / 2;
  /* brute force answer */
  var BF = null;
  for (var i3 = 0; i3 < ARR.length && !BF; i3++) for (var j3 = i3 + 1; j3 < ARR.length; j3++) if (ARR[i3] + ARR[j3] === TARGET) { BF = [i3, j3]; break; }
  /* hash-map walk: what is seen after each element, and where it stops */
  var WALK = [], seen = {}, HM = null;
  ARR.forEach(function (x, i) {
    if (HM) return;
    var need = TARGET - x;
    if (need in seen) HM = [seen[need], i];
    else seen[x] = i;
    WALK.push({ x: x, need: need, hit: !!HM });
  });
  if (TOTAL_MIN !== 45 || PAIRS !== 6 || !BF || BF.join() !== '1,3' || !HM || HM.join() !== BF.join() || WALK.length !== 4) throw new Error('solve-out-loud: data drifted');
  var arrBoxes = function (p) {
    return '<div class="ipp-arr">' + ARR.map(function (v, i) { return '<span id="ipp-l3-' + p + i + '">' + v + '</span>'; }).join('') + '</div>' +
      '<div class="ipp-idx">' + ARR.map(function (v, i) { return '<span>[' + i + ']</span>'; }).join('') + '</div>';
  };
  var PANELS = [
    '<div class="hd">Clarify: ask first</div>' + li('ipp-l3-q0', 'Can totals be negative?') + li('ipp-l3-q1', 'Is there always exactly one pair?') + li('ipp-l3-q2', 'Return the positions or the values?'),
    '<div class="hd">' + f('Example: target = {t}', { t: TARGET }) + '</div>' + arrBoxes('e') +
      '<div class="ipp-t" style="margin-top:10px">' + f('{a} + {b} = {t} → positions {i} and {j}', { a: ARR[BF[0]], b: ARR[BF[1]], t: TARGET, i: BF[0], j: BF[1] }) + '</div>',
    '<div class="hd">Plan: brute force first</div>' + li('ipp-l3-bf0', f('Check every pair: {n} items → {p} pairs', { n: ARR.length, p: PAIRS })) +
      li('ipp-l3-bf1', 'Time: O(n²). Too slow for a big list.') + li('ipp-l3-bf2', 'Say it out loud, then look for better.'),
    '<div class="hd">Better: a hash map of seen values</div>' + arrBoxes('h') +
      '<div class="ipp-t" style="margin-top:8px" id="ipp-l3-need">…</div><div class="ipp-chips" style="margin-top:6px" id="ipp-l3-seen"></div>',
    '<div class="hd">Code: narrate each part</div><div class="ipp-code">' +
      ['for i, x in enumerate(totals):', '    need = target - x', '    if need in seen:', '        return seen[need], i', '    seen[x] = i']
        .map(function (c, i) { return '<span id="ipp-l3-k' + i + '">' + c + '</span>'; }).join('') + '</div>',
    '<div class="hd">Test: example, then edge cases</div>' + li('ipp-l3-t0', f('[{a}], {t} → ({i}, {j}) ✓', { a: ARR.join(', '), t: TARGET, i: HM[0], j: HM[1] })) +
      li('ipp-l3-t1', 'Empty list → “no pair” ✓') + li('ipp-l3-t2', '[5, 5], 10 → (0, 1): duplicates work ✓')
  ];
  var SIG = ['Communication', 'Problem solving', 'Coding', 'Testing'];
  var l3Panel = function (a, k) { PANELS.forEach(function (p, i) { if (i === k) a.rm('ipp-l3-p' + i, 'ipp-off'); else a.add('ipp-l3-p' + i, 'ipp-off'); }); a.flash('ipp-l3-left'); };
  var l3Sig = function (a, n, t) { tone(a, 'ipp-l3-g' + n, t); a.text('ipp-l3-gv' + n, t === 'green' ? '✓' : t === 'amber' ? '~' : '·'); };
  var seenChips = function (k) {
    var out = [];
    for (var i = 0; i <= k; i++) if (!WALK[i].hit) out.push('<span class="chip blue">' + WALK[i].x + ' → [' + i + ']</span>');
    return out.join('');
  };
  var walkTo = function (a, k) {
    ARR.forEach(function (v, i) { a.rm('ipp-l3-h' + i, 'ipp-cur ipp-win'); });
    a.add('ipp-l3-h' + k, WALK[k].hit ? 'ipp-win' : 'ipp-cur');
    if (WALK[k].hit) a.add('ipp-l3-h' + HM[0], 'ipp-win');
    a.text('ipp-l3-need', WALK[k].hit
      ? f('{x}: need {n}, seen at [{i}] → answer ({i}, {j})', { x: WALK[k].x, n: WALK[k].need, i: HM[0], j: HM[1] })
      : f('{x}: need {n}, not seen yet → remember {x}', { x: WALK[k].x, n: WALK[k].need }));
    a.text('ipp-l3-seen', seenChips(k));
  };
  S.push({
    level: 'core', id: 'solve-out-loud', title: 'Solving Out Loud', pillar: 'Coding', file: 'solve-out-loud.md',
    tag: 'A coding interview grades <b>how you think</b>: clarify, plan, code and test, all out loud.',
    code: L3.code,
    html:
      I('ipp-l3-tl', 20, 14, '<div class="hd">' + f('A {m}-minute coding interview', { m: TOTAL_MIN }) + '</div><div class="ipp-stack">' +
        PH.map(function (p, i) { return '<i class="ipp-seg ' + p[2] + ' hidden" id="ipp-l3-s' + i + '" style="width:' + (p[1] * MIN_PX) + 'px">' + f('{k} {m}', { k: p[0], m: p[1] }) + '</i>'; }).join('') +
        '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l3-left', 20, 112, PANELS.map(function (p, i) { return '<div class="ipp-off" id="ipp-l3-p' + i + '">' + p + '</div>'; }).join(''), { w: 470, cls: 'card blue hidden' }) +
      I('ipp-l3-sig', 510, 112, '<div class="hd">The interviewer notes</div>' +
        SIG.map(function (s, n) { return '<div class="ipp-li gray" id="ipp-l3-g' + n + '" style="display:flex;justify-content:space-between"><span>' + s + '</span><b id="ipp-l3-gv' + n + '">·</b></div>'; }).join(''),
        { w: 270, cls: 'card gray hidden' }) +
      I('ipp-l3-done', 510, 300, 'All four signals ✓', { cls: 'ipp-tag green hidden' }) +
      moral('ipp-l3-moral', 'Think out loud: the process is the answer'),
    steps: [
      { line: L3.at('h', 'why', 'h2'), say: f('A coding interview is about <b>{m} minutes</b>. The interviewer takes notes on four signals, not only “did it run”.', { m: TOTAL_MIN }), run: function (a) {
        a.show('ipp-l3-tl ipp-l3-sig');
      }, wait: 3400 },
      { line: L3.at('p0'), say: f('After a short intro, spend about {m} minutes to <b>clarify</b>: inputs, edge cases and what to return.', { m: PH[1][1] }), run: function (a) {
        a.show('ipp-l3-s0 ipp-l3-s1 ipp-l3-left'); l3Panel(a, 0); l3Sig(a, 0, 'amber');
      }, wait: 3600 },
      { line: L3.at('p1', 'h3'), say: f('Solve one <b>small example</b> by hand: {a} + {b} = {t}. Now you both agree on the problem.', { a: ARR[BF[0]], b: ARR[BF[1]], t: TARGET }), run: function (a) {
        l3Panel(a, 1); a.add('ipp-l3-e' + BF[0] + ' ipp-l3-e' + BF[1], 'ipp-win'); l3Sig(a, 0, 'green');
      }, wait: 3600 },
      { line: L3.at('p2', 'e0'), say: f('<b>Plan</b>: say the brute force first. Checking all {p} pairs works, but it is O(n²).', { p: PAIRS }), run: function (a) {
        a.show('ipp-l3-s2'); l3Panel(a, 2); l3Sig(a, 1, 'amber');
      }, wait: 3600 },
      { line: L3.at('e1'), say: 'Then improve: walk once and <b>remember what you have seen</b> in a hash map. That is O(n).', run: function (a) {
        l3Panel(a, 3);
        WALK.forEach(function (w, k) { a.later(700 * k, function () { walkTo(a, k); }); });
        l3Sig(a, 1, 'green');
      }, wait: 4400 },
      { line: L3.at('p3', 'b0'), say: f('<b>Code</b> for about {m} minutes, and say what each line does. Silence hides your thinking.', { m: PH[3][1] }), run: function (a) {
        a.show('ipp-l3-s3'); l3Panel(a, 4);
        [0, 1, 2, 3, 4].forEach(function (k) { a.later(450 * k, function () { a.rm('ipp-l3-k0 ipp-l3-k1 ipp-l3-k2 ipp-l3-k3 ipp-l3-k4', 'ipp-hit'); a.add('ipp-l3-k' + k, 'ipp-hit'); }); });
        l3Sig(a, 2, 'green');
      }, wait: 3600 },
      { line: L3.at('p4'), say: '<b>Test</b> before they ask: run your example by hand, then the edge cases.', run: function (a) {
        a.show('ipp-l3-s4'); l3Panel(a, 5); l3Sig(a, 3, 'green');
      }, wait: 3400 },
      { line: L3.at('h4', 'b0', 'b1'), say: 'Every phase gave the interviewer <b>evidence</b>. Ask before you assume, and keep talking when unsure.', run: function (a) {
        a.show('ipp-l3-done'); a.flash('ipp-l3-sig');
      }, wait: 3400 },
      { say: 'Think out loud: <b>the process is the answer</b>.', run: function (a) {
        a.show('ipp-l3-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hiring-loop': {
      facts: [
        ['Recruiter screen', 'A short call about motivation, background, salary range and timing'],
        ['Technical screen', 'One live problem, often in a shared editor, about 45–60 minutes'],
        ['Onsite / final loop', 'Several interviews in one day, each owned by one interviewer and one skill'],
        ['Debrief', 'Interviewers share written notes and decide; the hiring manager often has the final say'],
        ['Bar raiser', 'At some companies, an interviewer from outside the team who guards the hiring standard']
      ],
      pitfalls: [
        'Preparing “in general” instead of asking what each round covers.',
        'Treating the recruiter call as small talk: it can end the process.',
        'Reading one rejection as proof you are not good enough; funnels reject most people.'
      ],
      uses: [
        'Before you apply, map the stages of each company in a simple table.',
        'After each round, write down the questions while you still remember them.'
      ],
      interview: [
        { q: 'Do you have any questions about the process?', a: 'Ask how many rounds there are, what each one covers, and when you can expect to hear back.' },
        { q: 'What salary are you expecting?', a: 'Give a researched range, or ask for the band of the role first; say you care about the whole package.' }
      ]
    },
    'star-stories': {
      facts: [
        ['STAR', 'Situation, Task, Action, Result: a shape for answers about past events'],
        ['Behavioural question', '“Tell me about a time…”: asks for a real example, not a theory'],
        ['Competency', 'The skill a question looks for, e.g. ownership, conflict, learning'],
        ['Follow-up', 'A deeper question that checks the story is real and yours']
      ],
      pitfalls: [
        'Long background, short action: the interviewer cannot see what you did.',
        'Saying “we” the whole time, so your own part is invisible.',
        'No result, or a result with no number or lesson.',
        'Inventing or inflating a story: follow-up questions expose it fast.'
      ],
      uses: [
        'Write each story as four short lines first, then practise it aloud in about 2 minutes.',
        'Reuse one strong story for several questions by stressing a different part.'
      ],
      interview: [
        { q: 'Tell me about a time you made a mistake.', a: 'Pick a real one, own it in one sentence, spend most time on how you fixed it, and end with what you changed.' },
        { q: 'What was your exact role?', a: 'Name your own decisions and actions, and give credit to others for theirs.' }
      ]
    },
    'solve-out-loud': {
      facts: [
        ['Clarify', 'Ask about input size, edge cases and output format before coding'],
        ['Brute force', 'The simple, slow solution; say it first to show you can solve it'],
        ['Big-O', 'How time or memory grows with input size, e.g. O(n) vs O(n²)'],
        ['Hash map', 'Key → value lookup in about constant time on average'],
        ['Dry run', 'Walking through your code by hand with a small input']
      ],
      pitfalls: [
        'Starting to code in the first minute, then solving the wrong problem.',
        'Long silences: the interviewer cannot give credit for thinking they cannot hear.',
        'Saying “done” without testing; finding your own bug is a good signal.'
      ],
      uses: [
        'Practise with a timer and speak out loud, even alone.',
        'Record one practice session and listen for long silences.'
      ],
      interview: [
        { q: 'What is the time complexity of your solution?', a: 'O(n) time: one pass, each lookup about constant time on average; O(n) extra memory for the map.' },
        { q: 'How would you test this?', a: 'The given example, an empty list, no valid pair, duplicates and negative numbers.' }
      ]
    }
  });
})();
