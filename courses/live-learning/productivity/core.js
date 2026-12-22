/* Productivity & Habits track — Foundations lessons (level 'core'): the habit loop, prioritising
 * (Eisenhower matrix) and time-blocking. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (pd1-*). */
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
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="pd1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pd1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="pd1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pd1-eye" cx="27" cy="18.5" r="1.8"/><circle class="pd1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pd1-mo pd1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pd1-mo pd1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pd1-mo pd1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'pd1-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'pd1-hap pd1-sad'); if (m) a.add(id, 'pd1-' + m); };

  var S = [];

  /* ======================= 1. The Habit Loop ======================= */
  var hlCode = [
    '# The Habit Loop',
    'A habit: a behaviour your brain runs',
    '  automatically in a familiar context',
    '1. Cue: the trigger',
    '2. Routine: the behaviour',
    '3. Reward: the payoff',
    '(each loop makes the link stronger)',
    '',
    '# Find the cue (5 common kinds)',
    '- Time · Place · Feeling',
    '- Other people · The action just before',
    '',
    '# Change a habit',
    '- Keep the cue and the reward',
    '- Swap the routine for a better one',
    '',
    '# Build a new habit',
    '- Anchor it: “After I ___, I will ___”',
    '- Start tiny: 2 minutes or less',
    '- Make it easy: set things up in advance',
    '- Make the old habit harder: add friction',
    '- Reward it right away',
    '',
    '# How long it takes',
    '- One study (Lally et al., 2010): 18–254 days',
    '- Median about 66 days to feel automatic',
    '- Missing one day did not undo progress',
    '- If you miss a day, start again the next'
  ];
  var hlAt = finder(hlCode, 'habit-loop');
  /* Lally et al. (2010): 96 people, days until a new habit felt automatic */
  var LALLY = { lo: 18, med: 66, hi: 254, n: 96 }, AX = 260;
  var TRACK = [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1];
  var DONE = TRACK.reduce(function (s, v) { return s + v; }, 0);
  if (!(LALLY.lo < LALLY.med && LALLY.med < LALLY.hi && LALLY.hi <= AX) || TRACK.length !== 14 || DONE !== 13) throw new Error('habit-loop: data');
  var pct = function (v) { return (v / AX * 100).toFixed(1) + '%'; };
  var CUES = ['time', 'place', 'feeling', 'other people', 'action just before'], KEN_CUES = [0, 1, 4];
  var NODE = [['1 · cue', 'the trigger', 'blue', 150, 46], ['2 · routine', 'the behaviour', 'amber', 290, 268], ['3 · reward', 'the payoff', 'green', 10, 268]];
  var node = function (a, k, txt) { a.set('pd1-hl-n' + k + 't', txt); };
  var focus = function (a, k) { a.rm('pd1-hl-n0 pd1-hl-n1 pd1-hl-n2', 'glow'); if (k >= 0) a.add('pd1-hl-n' + k, 'glow'); };
  var row = function (a, k, txt, t) { a.show('pd1-hl-r' + k); a.set('pd1-hl-c' + k, txt); if (t) tone(a, 'pd1-hl-r' + k, t); };
  S.push({
    level: 'core', id: 'habit-loop', title: 'The Habit Loop', pillar: 'Habits', file: 'habit-loop.md',
    tag: 'Every habit runs a loop: <b>cue</b>, <b>routine</b>, <b>reward</b>. Keep the cue and reward, swap the routine.',
    code: hlCode.join('\n'),
    html: svg(
      wire('pd1-hl-w0', 'M 302 84 Q 378 120 372 262', { cls: 'pd1-arw blue' }) +
      wire('pd1-hl-w1', 'M 286 312 L 166 312', { cls: 'pd1-arw amber' }) +
      wire('pd1-hl-w2', 'M 80 262 Q 76 120 146 84', { cls: 'pd1-arw green' })) +
      NODE.map(function (n, k) {
        return I('pd1-hl-n' + k, n[3], n[4], '<i>' + n[0] + '</i><b id="pd1-hl-n' + k + 't">' + n[1] + '</b>', { w: 150, cls: 'pd1-node ' + n[2] + ' hidden' });
      }).join('') +
      fig('pd1-hl-ken', 193, 146, 'Ken', 'support lead', 'blue hidden') +
      I('pd1-hl-ph', 262, 170, 'phone', { cls: 'pd1-tag amber hidden' }) +
      I('pd1-hl-cnt', 150, 360, '', { w: 150, cls: 'pd1-tag gray hidden' }) +
      I('pd1-hl-card', 470, 46, '<div class="hd">Ken’s 9:00 loop</div>' +
        ['cue', 'routine', 'reward'].map(function (r, k) {
          return '<div class="pd1-row ' + NODE[k][2] + ' hidden" id="pd1-hl-r' + k + '"><i>' + r + '</i><span id="pd1-hl-c' + k + '">–</span></div>';
        }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('pd1-hl-cues', 470, 196, '<div class="hd">5 common kinds of cue</div><div class="row">' +
        CUES.map(function (c, k) { return '<span class="chip gray" id="pd1-hl-q' + k + '">' + c + '</span>'; }).join('') + '</div>',
        { w: 310, cls: 'card blue hidden' }) +
      I('pd1-hl-stack', 470, 196, '<div class="hd">anchor it to an old habit</div>' +
        '<div class="pd1-sent">After I <b class="pd1-k blue">sit down at my desk</b>,<br>I will <b class="pd1-k green">write my top 3 tasks</b>.</div>',
        { w: 310, cls: 'card green hidden' }) +
      I('pd1-hl-tips', 470, 300, '<div class="row">' +
        '<span class="chip green">tiny: 2 minutes</span><span class="chip blue">sticky note ready</span>' +
        '<span class="chip red">phone in a drawer</span><span class="chip green">tick it off ✓</span></div>', { w: 310, cls: 'hidden' }) +
      I('pd1-hl-chart', 470, 196, '<div class="hd">how long until it feels automatic?</div>' +
        '<div class="pd1-trk">' + TRACK.map(function (v) { return '<span class="' + (v ? 'pd1-y' : 'pd1-n') + '"></span>'; }).join('') + '</div>' +
        '<div class="pd1-cap">Ken: <b>' + DONE + ' of ' + TRACK.length + '</b> days · one miss is fine</div>' +
        '<div class="pd1-axis"><span class="pd1-rng" style="left:' + pct(LALLY.lo) + ';width:' + pct(LALLY.hi - LALLY.lo) + '"></span>' +
        '<span class="pd1-med" style="left:' + pct(LALLY.med) + '"></span></div>' +
        '<div class="pd1-axl"><span style="left:' + pct(LALLY.lo) + '">' + LALLY.lo + '</span>' +
        '<b style="left:' + pct(LALLY.med) + '">' + LALLY.med + ' median</b>' +
        '<span class="pd1-end" style="left:' + pct(LALLY.hi) + '">' + LALLY.hi + ' days</span></div>' +
        '<div class="pd1-cap">' + LALLY.n + ' people · Lally et al., 2010</div>',
        { w: 310, cls: 'card purple hidden' }) +
      moral('pd1-hl-moral', 'Find the cue, swap the routine, keep the reward, repeat'),
    steps: [
      { line: hlAt('A habit:', '  automatically'), say: 'A <b>habit</b> is a behaviour your brain runs on autopilot in a familiar context. Every habit runs the same loop.', run: function (a) {
        a.show('pd1-hl-n0 pd1-hl-n1 pd1-hl-n2 pd1-hl-ken');
        ['pd1-hl-w0', 'pd1-hl-w1', 'pd1-hl-w2'].forEach(function (w, k) { a.later(k * 300, function () { a.draw(w); }); });
      }, wait: 3000 },
      { line: hlAt('1. Cue'), say: '9:00. Ken sits down at the desk. That moment is the <b>cue</b>: the trigger that starts the loop.', run: function (a) {
        a.show('pd1-hl-card'); focus(a, 0); node(a, 0, 'sit down at desk, 9:00'); row(a, 0, 'sit down at desk, 9:00');
      }, wait: 3000 },
      { line: hlAt('2. Routine'), say: 'Without thinking, Ken picks up the phone and scrolls for 20 minutes. That is the <b>routine</b>.', run: function (a) {
        focus(a, 1); node(a, 1, 'scroll phone, 20 min'); row(a, 1, 'scroll phone, 20 min');
        a.show('pd1-hl-ph'); a.flash('pd1-hl-ph');
      }, wait: 3000 },
      { line: hlAt('3. Reward', '(each loop'), say: 'The <b>reward</b>: something new, and a break before the hard first task. Each loop makes the link stronger.', run: function (a) {
        focus(a, 2); node(a, 2, 'news + a short escape'); row(a, 2, 'news + a short escape'); mood(a, 'pd1-hl-ken', 'hap');
        a.show('pd1-hl-cnt'); a.text('pd1-hl-cnt', 'loop × 200 mornings'); tone(a, 'pd1-hl-cnt', 'amber');
        a.add('pd1-hl-w0 pd1-hl-w1 pd1-hl-w2', 'pd1-thick');
      }, wait: 3400 },
      { line: hlAt('# Find the cue', '- Time · Place', '- Other people'), say: 'To change a habit, first <b>find the cue</b>. Most cues are one of five kinds. Ken’s: a time, a place and the action just before.', run: function (a) {
        focus(a, 0); a.show('pd1-hl-cues');
        KEN_CUES.forEach(function (k, i) { a.later(300 + i * 300, function () { tone(a, 'pd1-hl-q' + k, 'blue'); a.flash('pd1-hl-q' + k); }); });
      }, wait: 3600 },
      { line: hlAt('- Keep the cue', '- Swap the routine'), say: 'Keep the cue and the reward; <b>swap the routine</b>. At 9:00 Ken now writes today’s top 3 tasks: a quick win, then coffee.', run: function (a) {
        a.hide('pd1-hl-cues pd1-hl-ph'); focus(a, 1); mood(a, 'pd1-hl-ken', null);
        a.rm('pd1-hl-w0 pd1-hl-w1 pd1-hl-w2', 'pd1-thick');
        node(a, 1, 'write top 3 tasks'); tone(a, 'pd1-hl-n1', 'purple');
        row(a, 1, '<s>scroll phone</s> → write top 3 tasks', 'purple');
        node(a, 2, 'a quick win + coffee'); row(a, 2, 'a quick win + coffee');
        a.text('pd1-hl-cnt', 'new loop × 1'); tone(a, 'pd1-hl-cnt', 'purple');
      }, wait: 3800 },
      { line: hlAt('- Anchor it'), say: '<b>Anchor</b> the new habit to something you already do. A clear sentence works: “After I…, I will…”.', run: function (a) {
        focus(a, -1); a.show('pd1-hl-stack'); a.flash('pd1-hl-stack');
      }, wait: 3200 },
      { line: hlAt('- Start tiny', '- Make it easy', '- Make the old habit harder', '- Reward it'), say: 'Start <b>tiny</b>, make the new habit <b>easy</b> and the old one <b>harder</b>: the phone goes in a drawer. Then tick it off at once.', run: function (a) {
        a.show('pd1-hl-tips'); a.flash('pd1-hl-tips'); mood(a, 'pd1-hl-ken', 'hap');
        a.text('pd1-hl-cnt', 'new loop × 14'); tone(a, 'pd1-hl-cnt', 'green');
      }, wait: 3600 },
      { line: hlAt('# How long it takes', '- One study', '- Median about 66', '- Missing one day', '- If you miss'), say: 'How long? In one study it took <b>18 to 254</b> days, with a median of about <b>66</b>. Missing one day did not undo progress.', run: function (a) {
        a.hide('pd1-hl-stack pd1-hl-tips'); a.show('pd1-hl-chart'); a.flash('pd1-hl-chart');
      }, wait: 4000 },
      { say: 'Find the cue, swap the routine, keep the reward, and <b>repeat</b>.', run: function (a) {
        a.hide('pd1-hl-cnt'); a.show('pd1-hl-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Prioritising ======================= */
  var prCode = [
    '# Prioritising',
    'Busy is not the same as productive',
    'Ask two questions about each task:',
    '  Important? (moves your goals)',
    '  Urgent? (needs action soon)',
    '',
    '# The Eisenhower matrix',
    '1. Do: urgent + important',
    '2. Schedule: important, not urgent',
    '3. Delegate or batch: urgent, not important',
    '4. Drop: neither',
    '',
    '# Where the value is',
    '- Quadrant 2 builds your future:',
    '  planning, learning, relationships',
    '- Book time for it, or urgent work wins',
    '',
    '# The urgency trap',
    '- Urgent tasks feel important',
    '  (the “mere urgency effect”)',
    '- Ask: what happens if this waits a day?',
    '',
    '# Today',
    '- Pick your top 3',
    '- At least one from quadrant 2',
    '(can’t delegate? batch it, shrink it, or ask)'
  ];
  var prAt = finder(prCode, 'prioritising');
  /* [label, urgent, important] */
  var TASKS = [
    ['Fix checkout bug', 1, 1], ['Report due 17:00', 1, 1], ['Plan next quarter', 0, 1], ['Learn SQL', 0, 1],
    ['1:1 with new hire', 0, 1], ['Book a meeting room', 1, 0], ['“Quick question?” pings', 1, 0], ['Tidy old folders', 0, 0]
  ];
  var QD = [['1 · Do now', 'urgent + important', 'red'], ['2 · Schedule', 'important, not urgent', 'blue'],
    ['3 · Delegate / batch', 'urgent, not important', 'amber'], ['4 · Drop', 'neither', 'gray']];
  var quad = function (t) { return t[2] ? (t[1] ? 0 : 1) : (t[1] ? 2 : 3); };
  var QN = [0, 0, 0, 0], SLOT = TASKS.map(function (t) { var q = quad(t); return [q, QN[q]++]; });
  if (QN.join() !== '2,3,2,1' || TASKS.length !== 8) throw new Error('prioritising: data');
  var QX = function (q) { return 290 + (q % 2) * 237; }, QY = function (q) { return 70 + Math.floor(q / 2) * 152; };
  var place = function (a, q) {
    TASKS.forEach(function (t, k) {
      if (SLOT[k][0] !== q) return;
      a.add('pd1-pr-t' + k, 'pd1-gone');
      a.later(SLOT[k][1] * 300, function () { a.spawn('pd1-pr-k' + k, 'pd1-pr-t' + k); });
    });
    a.show('pd1-pr-n' + q); a.flash('pd1-pr-q' + q);
  };
  var PLAN = [[0, '1', 'red'], [1, '1', 'red'], [2, '2', 'blue']];
  S.push({
    level: 'core', id: 'prioritising', title: 'Prioritising (Eisenhower Matrix)', pillar: 'Focus', file: 'prioritising.md',
    tag: 'Sort tasks by <b>important</b> and <b>urgent</b>: do, schedule, delegate or drop, and book time for what matters.',
    code: prCode.join('\n'),
    html:
      I('pd1-pr-list', 20, 46, '<div class="hd">Mei’s tasks today</div>' + TASKS.map(function (t, k) {
        return '<div class="pd1-li" id="pd1-pr-t' + k + '"><i>' + (k + 1) + '</i>' + t[0] + '</div>';
      }).join(''), { w: 226, cls: 'card gray hidden' }) +
      I('pd1-pr-plan', 20, 46, '<div class="hd">Mei’s top 3 today</div>' + PLAN.map(function (p, k) {
        return '<div class="pd1-li ' + p[2] + '"><i>' + (k + 1) + '</i>' + TASKS[p[0]][0] + '<em>Q' + p[1] + '</em></div>';
      }).join('') + '<div class="pd1-cap">Q2 task booked: <b>10:00–11:30</b></div>', { w: 226, cls: 'card green hidden' }) +
      I('pd1-pr-ax0', 290, 44, 'urgent', { w: 233, cls: 'pd1-ax hidden' }) +
      I('pd1-pr-ax1', 527, 44, 'not urgent', { w: 233, cls: 'pd1-ax hidden' }) +
      I('pd1-pr-ay0', 260, 70, '<span>important</span>', { w: 24, h: 148, cls: 'pd1-ay hidden' }) +
      I('pd1-pr-ay1', 260, 222, '<span>not important</span>', { w: 24, h: 148, cls: 'pd1-ay hidden' }) +
      QD.map(function (d, q) {
        return I('pd1-pr-q' + q, QX(q), QY(q), '<b>' + d[0] + '</b><small>' + d[1] + '</small>' +
          '<span class="pd1-qn hidden" id="pd1-pr-n' + q + '">' + QN[q] + '</span>', { w: 233, h: 148, cls: 'pd1-q ' + d[2] + ' hidden' });
      }).join('') +
      TASKS.map(function (t, k) {
        var q = SLOT[k][0];
        return I('pd1-pr-k' + k, QX(q) + 12, QY(q) + 50 + SLOT[k][1] * 31, t[0], { cls: 'pd1-tk ' + QD[q][2] + ' hidden' });
      }).join('') +
      I('pd1-pr-trap', 290, 378, 'urgent tasks shout · important ones wait quietly', { w: 470, cls: 'pd1-tag red hidden' }) +
      moral('pd1-pr-moral', 'Important before urgent: book time for what matters'),
    steps: [
      { line: prAt('# Prioritising', 'Busy is not'), say: 'Mei has <b>8 tasks</b> and one day. Everything shouts “now!”. Being busy is not the same as being productive.', run: function (a) {
        a.show('pd1-pr-list'); a.flash('pd1-pr-list');
      }, wait: 3000 },
      { line: prAt('Ask two questions', '  Important?', '  Urgent?'), say: 'Ask two questions. <b>Important?</b> Does it move my goals? <b>Urgent?</b> Does it need action soon?', run: function (a) {
        a.show('pd1-pr-ax0 pd1-pr-ax1 pd1-pr-ay0 pd1-pr-ay1');
      }, wait: 3200 },
      { line: prAt('# The Eisenhower', '1. Do', '2. Schedule', '3. Delegate', '4. Drop'), say: 'Two questions give four boxes: the <b>Eisenhower matrix</b>. Do, schedule, delegate, drop.', run: function (a) {
        QD.forEach(function (d, q) { a.later(q * 250, function () { a.show('pd1-pr-q' + q); }); });
      }, wait: 3200 },
      { line: prAt('1. Do'), say: 'Urgent <b>and</b> important: customers are blocked, the report is due today. <b>Do</b> these now.', run: function (a) {
        place(a, 0);
      }, wait: 3000 },
      { line: prAt('2. Schedule', '- Quadrant 2 builds', '  planning, learning'), say: 'Important but <b>not</b> urgent: planning, learning, people. Nothing forces them today, so <b>schedule</b> them.', run: function (a) {
        place(a, 1); a.add('pd1-pr-q1', 'glow');
      }, wait: 3400 },
      { line: prAt('3. Delegate'), say: 'Urgent but not important to <b>Mei’s</b> goals: booking a room, “quick question?” pings. <b>Delegate</b> them, or batch them.', run: function (a) {
        a.rm('pd1-pr-q1', 'glow'); place(a, 2);
      }, wait: 3200 },
      { line: prAt('4. Drop'), say: 'Neither urgent nor important: tidying old folders can wait, maybe forever. <b>Drop</b> it.', run: function (a) {
        place(a, 3);
      }, wait: 2800 },
      { line: prAt('# The urgency trap', '- Urgent tasks feel', '  (the “mere', '- Ask: what happens'), say: 'The trap: urgent tasks <b>feel</b> important. Studies call it the “mere urgency effect”. Ask: what happens if this waits a day?', run: function (a) {
        a.show('pd1-pr-trap'); a.flash('pd1-pr-q2', 'shake'); a.add('pd1-pr-q1', 'glow');
      }, wait: 3600 },
      { line: prAt('- Pick your top 3', '- At least one', '- Book time'), say: 'Mei picks a <b>top 3</b>: two from “Do now”, one from “Schedule”, with a time booked for it.', run: function (a) {
        a.hide('pd1-pr-list'); a.show('pd1-pr-plan'); a.flash('pd1-pr-plan');
      }, wait: 3400 },
      { line: prAt('(can’t delegate?'), say: 'No one to delegate to? Batch it, shrink it, or ask. And always put <b>important</b> before urgent.', run: function (a) {
        a.hide('pd1-pr-trap'); a.rm('pd1-pr-q1', 'glow'); a.show('pd1-pr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Time-Blocking ======================= */
  var tbCode = [
    '# Time-Blocking',
    'A to-do list says what; a calendar says when',
    'Give each important task a block of time',
    '',
    '# 1. Place fixed events first',
    '- Meetings, lunch, the school run…',
    '',
    '# 2. Best hours for the most important task',
    '- One task per focus block, 60–120 min',
    '- Many people focus best in the morning;',
    '  find your own peak',
    '',
    '# 3. Pad your estimates',
    '- We often underestimate (planning fallacy)',
    '- Add 25–50% to each estimate',
    '',
    '# 4. Batch shallow work',
    '- Email and chat in 2–3 set slots',
    '',
    '# 5. Leave a buffer',
    '- Unplanned work will come; plan for it',
    '- When it comes, use the buffer;',
    '  if it is big, re-plan the rest of the day',
    '',
    '# 6. Protect the block',
    '- Calendar shows busy, notifications off',
    '',
    '# 7. Shut down and plan tomorrow',
    '- Check what got done, move the rest',
    '(the plan will change; re-plan, don’t quit)'
  ];
  var tbAt = finder(tbCode, 'time-blocking');
  var DAY0 = 540, DAY1 = 1020, PX = 0.7, TOP = 46; /* 9:00–17:00, 0.7 px per minute */
  /* [key, start, end, label, tone, kind] in minutes since midnight */
  var BL = [
    ['su', 540, 570, 'Stand-up', 'purple', 'fixed'], ['e1', 570, 600, 'Email & chat', 'amber', 'shallow'],
    ['fo', 600, 720, 'Focus: write proposal', 'blue', 'task'], ['lu', 720, 780, 'Lunch', 'gray', 'fixed'],
    ['rv', 780, 840, 'Review designs', 'green', 'task'], ['oo', 840, 870, '1:1 with Sam', 'purple', 'fixed'],
    ['bf', 870, 930, 'Buffer', 'gray', 'buffer'], ['ex', 930, 990, 'Expenses & admin', 'green', 'task'],
    ['e2', 990, 1020, 'Email & shutdown', 'amber', 'shallow']
  ];
  /* [task, estimate in min, block key] */
  var TODO = [['Write proposal', 90, 'fo'], ['Review designs', 45, 'rv'], ['Expenses & admin', 45, 'ex']];
  var dur = function (k) { for (var i = 0; i < BL.length; i++) if (BL[i][0] === k) return BL[i][2] - BL[i][1]; return 0; };
  var KIND = { fixed: 0, task: 0, shallow: 0, buffer: 0 };
  BL.forEach(function (b, i) {
    if (b[1] !== (i ? BL[i - 1][2] : DAY0)) throw new Error('time-blocking: data');
    KIND[b[5]] += b[2] - b[1];
  });
  var EST = TODO.reduce(function (s, t) { return s + t[1]; }, 0), BLK = TODO.reduce(function (s, t) { return s + dur(t[2]); }, 0);
  var PAD = Math.round((BLK - EST) / EST * 100), TOTAL = KIND.fixed + KIND.task + KIND.shallow + KIND.buffer;
  if (BL[BL.length - 1][2] !== DAY1 || TOTAL !== DAY1 - DAY0 || BLK !== KIND.task || PAD < 25 || PAD > 50) throw new Error('time-blocking: data');
  var hhmm = function (m) { return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); };
  var blk = function (a, keys) { keys.split(' ').forEach(function (k, i) { a.later(i * 250, function () { a.show('pd1-tb-' + k); a.flash('pd1-tb-' + k); }); }); };
  var side = function (a, id) { a.hide('pd1-tb-cap pd1-tb-int pd1-tb-pro pd1-tb-shut'); if (id) { a.show(id); a.flash(id); } };
  var CAP = [['fixed events', KIND.fixed, 'purple'], ['task blocks', KIND.task, 'green'], ['email batches', KIND.shallow, 'amber'], ['buffer', KIND.buffer, 'gray']];
  S.push({
    level: 'core', id: 'time-blocking', title: 'Time-Blocking', pillar: 'Planning', file: 'time-blocking.md',
    tag: 'Turn a to-do list into a calendar: fixed events first, <b>focus blocks</b> for what matters, and a <b>buffer</b> for surprises.',
    code: tbCode.join('\n'),
    html:
      I('pd1-tb-cal', 70, TOP, '', { w: 260, h: (DAY1 - DAY0) * PX, cls: 'pd1-cal hidden' }) +
      [9, 10, 11, 12, 13, 14, 15, 16, 17].map(function (h) {
        return I('pd1-tb-h' + h, 10, TOP + (h * 60 - DAY0) * PX - 8, h + ':00', { w: 52, cls: 'pd1-hr hidden' });
      }).join('') +
      BL.map(function (b) {
        return I('pd1-tb-' + b[0], 73, TOP + (b[1] - DAY0) * PX + 1, '<span id="pd1-tb-' + b[0] + 'l">' + b[3] + '</span><em>' + hhmm(b[1]) + '</em>',
          { w: 254, h: (b[2] - b[1]) * PX - 2, cls: 'pd1-blk ' + b[4] + (b[5] === 'buffer' ? ' pd1-buf' : '') + ' hidden' });
      }).join('') +
      I('pd1-tb-todo', 370, 46, '<div class="hd">Mei’s to-do · what, not when</div>' + TODO.map(function (t, k) {
        return '<div class="pd1-td"><span>' + t[0] + '</span><i>~' + t[1] + ' min</i><b class="blue hidden" id="pd1-tb-p' + k + '">→ ' + dur(t[2]) + ' min</b></div>';
      }).join('') + '<div class="pd1-td"><span>Email & chat</span><i>all day?</i><b class="blue hidden" id="pd1-tb-p3">→ 2 × 30 min</b></div>',
        { w: 410, cls: 'card gray hidden' }) +
      I('pd1-tb-cap', 370, 222, '<div class="hd">does the day add up?</div>' + CAP.map(function (c) {
        return '<div class="pd1-td ' + c[2] + '"><span>' + c[0] + '</span><b>' + c[1] + ' min</b></div>';
      }).join('') + '<div class="pd1-cap">total <b>' + TOTAL + ' of ' + (DAY1 - DAY0) + ' min</b> · estimates padded +' + PAD + '%</div>',
        { w: 410, cls: 'card blue hidden' }) +
      I('pd1-tb-int', 370, 222, '<div class="hd">14:20 · urgent request</div>' +
        '<div class="pd1-td red"><span>Client: data export is broken</span><b>~45 min</b></div>' +
        '<div class="pd1-cap">→ it goes into the <b>14:30 buffer</b>. Nothing else moves.</div>' +
        '<div class="pd1-cap">Bigger than the buffer? Re-plan the afternoon.</div>', { w: 410, cls: 'card red hidden' }) +
      I('pd1-tb-pro', 370, 222, '<div class="hd">protect the focus block</div><div class="row">' +
        '<span class="chip blue">calendar: busy</span><span class="chip blue">notifications off</span>' +
        '<span class="chip blue">phone away</span><span class="chip blue">one task only</span></div>', { w: 410, cls: 'card blue hidden' }) +
      I('pd1-tb-shut', 370, 222, '<div class="hd">16:30 · shutdown</div>' +
        '<div class="pd1-td green"><span>✓ proposal draft, designs reviewed</span></div>' +
        '<div class="pd1-td amber"><span>→ expenses half done: moved to tomorrow</span></div>' +
        '<div class="pd1-td blue"><span>tomorrow’s focus block booked</span><b>10:00–12:00</b></div>', { w: 410, cls: 'card green hidden' }) +
      moral('pd1-tb-moral', 'Give important work a time, and leave room for the unexpected'),
    steps: [
      { line: tbAt('A to-do list says', 'Give each important'), say: 'A to-do list says <b>what</b>. A calendar says <b>when</b>. Time-blocking gives each important task a slot.', run: function (a) {
        a.show('pd1-tb-todo pd1-tb-cal'); [9, 10, 11, 12, 13, 14, 15, 16, 17].forEach(function (h) { a.show('pd1-tb-h' + h); });
      }, wait: 3000 },
      { line: tbAt('# 1. Place fixed', '- Meetings, lunch'), say: 'First place what is <b>fixed</b>: the stand-up, lunch, a 1:1. The rest of the day is what is really free.', run: function (a) {
        blk(a, 'su lu oo');
      }, wait: 3000 },
      { line: tbAt('# 2. Best hours', '- One task per', '- Many people focus', '  find your own'), say: 'The most important task gets the <b>best hours</b>. For Mei that is the morning: 10:00–12:00, one task only.', run: function (a) {
        blk(a, 'fo'); a.add('pd1-tb-fo', 'glow');
      }, wait: 3200 },
      { line: tbAt('# 3. Pad', '- We often under', '- Add 25–50%'), say: 'We often <b>underestimate</b> (the planning fallacy). Mei pads ' + EST + ' minutes of estimates to ' + BLK + ' (+' + PAD + '%).', run: function (a) {
        a.rm('pd1-tb-fo', 'glow'); TODO.forEach(function (t, k) { a.show('pd1-tb-p' + k); a.flash('pd1-tb-p' + k); });
        blk(a, 'rv ex');
      }, wait: 3600 },
      { line: tbAt('# 4. Batch', '- Email and chat'), say: '<b>Batch</b> shallow work. Email and chat get two set slots instead of the whole day.', run: function (a) {
        a.show('pd1-tb-p3'); a.flash('pd1-tb-p3'); blk(a, 'e1 e2');
      }, wait: 3000 },
      { line: tbAt('# 5. Leave a buffer', '- Unplanned work'), say: 'Leave a <b>buffer</b>: unplanned work will come. Now the whole day adds up: ' + TOTAL + ' of ' + (DAY1 - DAY0) + ' minutes.', run: function (a) {
        blk(a, 'bf'); side(a, 'pd1-tb-cap');
      }, wait: 3400 },
      { line: tbAt('- When it comes', '  if it is big'), say: '14:20: an urgent client request, about 45 minutes. It goes into the <b>buffer</b>, and nothing else moves.', run: function (a) {
        side(a, 'pd1-tb-int'); a.text('pd1-tb-bfl', 'Client fix (was buffer)'); a.rm('pd1-tb-bf', 'pd1-buf'); tone(a, 'pd1-tb-bf', 'red'); a.flash('pd1-tb-bf');
      }, wait: 3600 },
      { line: tbAt('# 6. Protect', '- Calendar shows busy'), say: '<b>Protect</b> the focus block like a meeting: show it as busy, silence notifications, put the phone away.', run: function (a) {
        side(a, 'pd1-tb-pro'); a.add('pd1-tb-fo', 'glow');
      }, wait: 3200 },
      { line: tbAt('# 7. Shut down', '- Check what got done'), say: 'At 16:30, a short <b>shutdown</b>: tick what got done, move the rest, and block tomorrow’s top task.', run: function (a) {
        a.rm('pd1-tb-fo', 'glow'); side(a, 'pd1-tb-shut');
        a.add('pd1-tb-su pd1-tb-e1 pd1-tb-fo pd1-tb-lu pd1-tb-rv pd1-tb-oo pd1-tb-bf', 'pd1-done'); a.add('pd1-tb-ex', 'pd1-half');
      }, wait: 3600 },
      { line: tbAt('(the plan will change'), say: 'The plan will change. That is fine: <b>re-plan</b>, don’t quit the plan.', run: function (a) {
        a.show('pd1-tb-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'habit-loop': {
      facts: [
        ['Habit', 'a behaviour started automatically by a cue in a stable context, learned through repetition'],
        ['Cue → routine → reward', 'the loop popularised by Charles Duhigg’s <i>The Power of Habit</i> (2012); James Clear’s <i>Atomic Habits</i> adds “craving”'],
        ['Automaticity', 'Lally et al. (2010): 96 people, 18–254 days, median about 66 days for a new habit to feel automatic'],
        ['Implementation intention', 'Peter Gollwitzer’s “if-then” plans (“When X happens, I will do Y”) reliably raise follow-through'],
        ['Tiny habits', 'BJ Fogg: anchor a very small behaviour to an existing routine, then celebrate it at once'],
        ['Friction', 'small changes in effort (a phone in another room) change behaviour more than willpower does']
      ],
      pitfalls: [
        'Relying on willpower alone instead of changing the cue and the environment.',
        'Starting too big (“an hour of study a day”) instead of tiny and growing.',
        'Trying to delete a habit without replacing the routine.',
        'Giving up after one missed day: one miss does not reset progress.'
      ],
      uses: [
        'A morning planning habit: top 3 tasks before email.',
        'Learning: “After I pour my coffee, I will review 10 flashcards.”',
        'Health: shoes by the door to cue a walk after work.',
        'Teams: a fixed 9:15 stand-up acts as a shared cue.'
      ],
      interview: [
        { q: 'You keep checking chat every few minutes. How would you change the habit?', a: 'Find the cue (a notification, a boring moment), keep the reward (a quick break, feeling connected), swap the routine (check chat only at set times; stand and stretch instead), and add friction (notifications off).' },
        { q: 'How long does it take to form a habit?', a: 'It varies a lot. In Lally et al. (2010) it took 18–254 days, median about 66. Simple habits form faster; missing a single day did not undo progress.' }
      ]
    },
    'prioritising': {
      facts: [
        ['Eisenhower matrix', 'named after US President Dwight Eisenhower; popularised by Stephen Covey as the “time management matrix”'],
        ['Important', 'moves your goals, your team’s goals or your values forward'],
        ['Urgent', 'needs attention soon, often because someone else is waiting or a deadline is near'],
        ['Quadrant 2', 'important, not urgent: planning, learning, prevention, relationships. Covey argued this is where effectiveness grows'],
        ['Mere urgency effect', 'Zhu, Yang & Hsee (2018): people often choose urgent tasks over more important ones with bigger payoffs']
      ],
      pitfalls: [
        'Putting everything in quadrant 1: if all is urgent, nothing is prioritised.',
        'Never booking time for quadrant 2, so it only happens when it becomes a crisis.',
        'Treating “delegate” as “dump”: hand over context and a clear outcome.',
        'Judging importance by who is shouting loudest.'
      ],
      uses: [
        'A 5-minute morning sort of the day’s list.',
        'Sprint or weekly planning with a team.',
        'Saying no to requests that are urgent for others but not important for your goals.',
        'Spotting recurring quadrant 1 fires that a quadrant 2 fix (automation, training) would prevent.'
      ],
      interview: [
        { q: 'How do you decide what to work on when everything is a priority?', a: 'Sort by importance (impact on goals) and urgency (deadline). Do urgent-important work first, book time for important-not-urgent work, batch or hand off the rest, and agree trade-offs with stakeholders when two “top priorities” clash.' },
        { q: 'Why is quadrant 2 so easy to neglect?', a: 'Nothing forces it today, and urgent tasks feel more important than they are. Booking fixed time for it is the most reliable fix.' }
      ]
    },
    'time-blocking': {
      facts: [
        ['Time-blocking', 'assigning every part of the working day to a specific task or type of work'],
        ['Timeboxing', 'a close cousin: a fixed time limit for a task; when time ends, you stop and review'],
        ['Planning fallacy', 'Kahneman & Tversky (1979): people underestimate how long their own tasks will take'],
        ['Deep vs shallow work', 'focused, demanding work vs. easy logistics like email; batching shallow work protects focus'],
        ['Buffer', 'unscheduled time that absorbs surprises so the rest of the plan survives']
      ],
      pitfalls: [
        'Packing the calendar to 100% with no buffer.',
        'Blocks too short for real focus (15 minutes between meetings).',
        'Giving up the whole plan after the first interruption instead of re-planning.',
        'Hiding focus blocks: if colleagues cannot see them, they will book over them.'
      ],
      uses: [
        'A daily 10-minute plan of tomorrow’s blocks at shutdown.',
        'Theme days or half-days (e.g. meetings Tuesday, writing Thursday).',
        'Shared team “focus hours” with no meetings.',
        'Study plans: fixed blocks for review sessions.'
      ],
      interview: [
        { q: 'Your time-blocked day is wrecked by an urgent issue at 11:00. What do you do?', a: 'Deal with the issue, then spend two minutes re-planning the rest of the day: move or shrink blocks, drop the least important one, and tell anyone affected. The plan is a tool, not a contract.' },
        { q: 'How much of the day should you schedule?', a: 'Not all of it. Leave a buffer (often 10–25%) for the unexpected, and pad estimates because we tend to underestimate.' }
      ]
    }
  });
})();
