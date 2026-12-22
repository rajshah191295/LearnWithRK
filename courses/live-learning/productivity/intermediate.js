/* Productivity & Habits track — Intermediate lessons (level 'mid'): deep work, managing energy,
 * saying no kindly. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (managers wear a tie); moods change the mouth.
 * Every number on stage is computed from fixed data below, with checks that throw if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (pd2-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };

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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="pd2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pd2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="pd2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="pd2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pd2-eye" cx="27" cy="18.5" r="1.8"/><circle class="pd2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pd2-mo pd2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pd2-mo pd2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pd2-mo pd2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'pd2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'pd2-hap pd2-sad'); if (m) a.add(id, 'pd2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pd2-bub pd2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  /* show exactly one of a set of right-hand cards */
  var only = function (a, prefix, n, k) {
    for (var j = 0; j < n; j++) { if (j === k) a.show(prefix + j); else a.hide(prefix + j); }
  };
  /* a segment inside a bar: from/to in units, total = full bar */
  var seg = function (id, from, to, total, t, label, extra) {
    return '<i id="' + id + '" class="pd2-seg ' + t + ' ' + (extra || '') + '" style="left:' + (100 * from / total) + '%;width:' + (100 * (to - from) / total) + '%">' + (label || '') + '</i>';
  };

  var S = [];

  /* ======================= 1. Deep Work & Focus ======================= */
  var dwCode = [
    '# Deep Work & Focus',
    'Deep work: hard thinking with no distractions',
    'Shallow work: email, chat, admin (easy, often urgent)',
    '(term from Cal Newport, 2016)',
    '',
    '# Why switching costs so much',
    '- Each interruption takes time to handle',
    '- Then your mind needs time to get back in',
    '- “Attention residue” (Sophie Leroy, 2009)',
    '',
    '# Plan a focus block',
    '- ONE task with a clear finish line',
    '- 60–90 minutes, booked in your calendar',
    '- Put it at your high-energy hours',
    '',
    '# Remove distractions first',
    '- Phone in another room, notifications off',
    '- Close chat and email',
    '- Set a status: “Focusing until 10:30”',
    '',
    '# During the block',
    '- Stray thought? Write it down, carry on',
    '- Stuck? Stay with it a few minutes more',
    '',
    '# After the block',
    '- Take a real break: move, water, daylight',
    '- Batch shallow work into set slots',
    '',
    '# Start small',
    '- One block a day is a strong start',
    '- Many people manage 2–4 deep hours a day, not 8'
  ];
  var dwAt = finder(dwCode, 'deep-work');
  /* One morning, 9:00–12:00 (180 min). Illustrative costs: 5 min to handle a ping, 10 min to get back in. */
  var DW_MIN = 180, PINGS = [15, 35, 50, 80, 100, 125, 150, 165], REPLY = 5, REFOCUS = 10;
  var SEG_A = [], tA = 0;
  PINGS.forEach(function (p) {
    if (p < tA) throw new Error('deep-work: data');
    if (p > tA) SEG_A.push([tA, p, 'green']);
    SEG_A.push([p, p + REPLY, 'red']); SEG_A.push([p + REPLY, p + REPLY + REFOCUS, 'amber']);
    tA = p + REPLY + REFOCUS;
  });
  if (tA < DW_MIN) SEG_A.push([tA, DW_MIN, 'green']);
  /* protected morning: deep 90, break 15, shallow batch 30, deep 45 */
  var SEG_B = [[0, 90, 'green', 'deep · 90 min'], [90, 105, 'gray', ''], [105, 135, 'blue', 'email'], [135, 180, 'green', 'deep · 45']];
  var mins = function (segs, t) { return sum(segs.filter(function (s) { return s[2] === t; }).map(function (s) { return s[1] - s[0]; })); };
  var FOCUS_A = mins(SEG_A, 'green'), FOCUS_B = mins(SEG_B, 'green');
  var LOST_A = PINGS.length * (REPLY + REFOCUS);
  SEG_B.forEach(function (s, k) { if (s[0] !== (k ? SEG_B[k - 1][1] : 0)) throw new Error('deep-work: data'); });
  if (tA > DW_MIN || FOCUS_A !== 60 || FOCUS_A + LOST_A !== DW_MIN || FOCUS_B !== 135 || SEG_B[SEG_B.length - 1][1] !== DW_MIN || PINGS.length !== 8) throw new Error('deep-work: data');
  var PCH = [['chat · “quick q?”', 150, 50, 'blue'], ['email · invoice', 316, 50, 'amber'],
    ['phone · news alert', 150, 92, 'red'], ['chat · “lunch?”', 316, 92, 'blue']];
  var TICKS = [0, 60, 120, 180], TL = ['9:00', '10:00', '11:00', '12:00'];
  var dwCard = function (a, k) { only(a, 'pd2-dw-c', 6, k); };
  S.push({
    level: 'mid', id: 'deep-work', title: 'Deep Work & Focus', pillar: 'Focus', file: 'deep-work.md',
    tag: 'Protect <b>one long, quiet block</b> for your hardest work, and batch the small stuff into its own slot.',
    code: dwCode.join('\n'),
    html:
      fig('pd2-dw-asha', 40, 46, 'Asha', 'developer', 'blue hidden') +
      PCH.map(function (p, k) { return I('pd2-dw-p' + k, p[1], p[2], p[0], { cls: 'chip ' + p[3] + ' hidden' }); }).join('') +
      I('pd2-dw-st', 150, 50, 'status · focusing until 10:30', { cls: 'chip blue big hidden' }) +
      I('pd2-dw-ph', 150, 96, 'phone · other room', { cls: 'chip gray hidden' }) +
      I('pd2-dw-nt', 306, 96, 'notifications · off', { cls: 'chip gray hidden' }) +
      I('pd2-dw-note', 150, 46, '<b>later</b><span>book dentist</span><span>ask Ravi about the API</span>', { w: 170, cls: 'pd2-note hidden' }) +
      I('pd2-dw-stuck', 150, 122, 'stuck? stay 5 more min', { cls: 'pd2-tag purple hidden' }) +
      I('pd2-dw-ra', 40, 162, '<div class="pd2-bh"><b>Interrupted morning</b><span id="pd2-dw-ra-v">–</span></div>' +
        '<div class="pd2-bar">' + SEG_A.map(function (s, k) { return seg('pd2-dw-a' + k, s[0], s[1], DW_MIN, s[2], '', 'pd2-off'); }).join('') + '</div>',
        { w: 400, cls: 'hidden' }) +
      I('pd2-dw-rb', 40, 236, '<div class="pd2-bh"><b>Protected morning</b><span id="pd2-dw-rb-v">–</span></div>' +
        '<div class="pd2-bar">' + SEG_B.map(function (s, k) { return seg('pd2-dw-b' + k, s[0], s[1], DW_MIN, s[2], s[3], 'pd2-off'); }).join('') + '</div>' +
        '<div class="pd2-axis">' + TICKS.map(function (t, k) { return '<span style="left:' + (100 * t / DW_MIN) + '%">' + TL[k] + '</span>'; }).join('') + '</div>',
        { w: 400, cls: 'hidden' }) +
      I('pd2-dw-leg', 40, 330, '<span class="pd2-key green">focused</span><span class="pd2-key red">handling a ping</span>' +
        '<span class="pd2-key amber">getting back in</span><span class="pd2-key blue">email batch</span><span class="pd2-key gray">break</span>', { w: 420, cls: 'pd2-legend hidden' }) +
      I('pd2-dw-c0', 490, 46, '<div class="hd">two kinds of work</div>' +
        '<div class="pd2-li green"><b>Deep</b> · fix the checkout bug<small>hard, valuable, needs quiet</small></div>' +
        '<div class="pd2-li gray"><b>Shallow</b> · email, chat, admin<small>easy, often urgent, needed too</small></div>', { w: 290, cls: 'card green hidden' }) +
      I('pd2-dw-c1', 490, 46, '<div class="hd">this morning, 9:00–12:00</div>' +
        '<div class="pd2-li red pd2-off" id="pd2-dw-c1a"><b>' + PINGS.length + '</b> interruptions</div>' +
        '<div class="pd2-li red pd2-off" id="pd2-dw-c1b"><b>~' + REPLY + ' min</b> to handle each</div>' +
        '<div class="pd2-li amber pd2-off" id="pd2-dw-c1c"><b>~' + REFOCUS + ' min</b> to get back in each time</div>' +
        '<div class="pd2-li green pd2-off" id="pd2-dw-c1d"><b>' + FOCUS_A + ' of ' + DW_MIN + ' min</b> truly focused</div>' +
        '<div class="pd2-fine">illustrative numbers</div>', { w: 290, cls: 'card red hidden' }) +
      I('pd2-dw-c2', 490, 46, '<div class="hd">focus block plan</div>' +
        '<div class="pd2-kv"><i>task</i><b>fix the checkout bug</b></div>' +
        '<div class="pd2-kv"><i>finish line</i><b>tests pass, PR opened</b></div>' +
        '<div class="pd2-kv"><i>when</i><b>9:00–10:30 (90 min)</b></div>' +
        '<div class="pd2-kv"><i>why then</i><b>her energy peaks</b></div>' +
        '<div class="pd2-kv"><i>calendar</i><b>booked ✓</b></div>', { w: 290, cls: 'card blue hidden' }) +
      I('pd2-dw-c3', 490, 46, '<div class="hd">before the block starts</div>' +
        ['phone in another room', 'notifications off', 'chat and email closed', 'status set', 'paper for stray thoughts'].map(function (t, k) {
          return '<div class="pd2-chk pd2-off" id="pd2-dw-k' + k + '"><i>✓</i>' + t + '</div>';
        }).join(''), { w: 290, cls: 'card blue hidden' }) +
      I('pd2-dw-c4', 490, 46, '<div class="hd">after the block</div>' +
        '<div class="pd2-li gray"><b>10:30</b> · 15 min break: walk, water</div>' +
        '<div class="pd2-li blue"><b>10:45</b> · email + chat batch, 30 min<small>all ' + PINGS.length + ' messages answered</small></div>' +
        '<div class="pd2-li green"><b>11:15</b> · second block, 45 min</div>', { w: 290, cls: 'card blue hidden' }) +
      I('pd2-dw-c5', 490, 46, '<div class="hd">same morning, same messages</div>' +
        '<div class="pd2-big"><div class="red"><b>' + FOCUS_A + '</b><span>min focused</span><small>interrupted</small></div>' +
        '<div class="green"><b>' + FOCUS_B + '</b><span>min focused</span><small>protected</small></div></div>' +
        '<div class="pd2-li green pd2-off" id="pd2-dw-c5s"><b>start small</b> · one block a day, then grow it</div>', { w: 290, cls: 'card green hidden' }) +
      moral('pd2-dw-moral', 'Guard one quiet block for your hardest work; batch the rest'),
    steps: [
      { line: dwAt('Deep work:', 'Shallow work:', '(term from'), say: '<b>Deep work</b> is hard thinking with no distractions. <b>Shallow work</b> (email, chat, admin) is easy and often urgent.', run: function (a) {
        a.show('pd2-dw-asha'); dwCard(a, 0); a.flash('pd2-dw-c0');
      }, wait: 3200 },
      { line: dwAt('- Each interruption'), say: 'Asha’s morning: <b>8 pings</b> in 3 hours. Each one takes a few minutes to handle.', run: function (a) {
        a.show('pd2-dw-ra pd2-dw-leg'); dwCard(a, 1); mood(a, 'pd2-dw-asha', 'sad');
        PCH.forEach(function (p, k) { a.later(k * 250, function () { a.show('pd2-dw-p' + k); a.flash('pd2-dw-p' + k); }); });
        SEG_A.forEach(function (s, k) { a.later(150 + k * 60, function () { a.rm('pd2-dw-a' + k, 'pd2-off'); }); });
        a.later(600, function () { a.rm('pd2-dw-c1a', 'pd2-off'); });
        a.later(900, function () { a.rm('pd2-dw-c1b', 'pd2-off'); });
      }, wait: 3600 },
      { line: dwAt('- Then your mind', '“Attention residue”'), say: 'Worse, her mind needs time to <b>get back in</b> (attention residue). Only <b>' + FOCUS_A + ' of ' + DW_MIN + '</b> minutes were truly focused.', run: function (a) {
        SEG_A.forEach(function (s, k) { if (s[2] === 'amber') a.add('pd2-dw-a' + k, 'pd2-hl'); });
        a.rm('pd2-dw-c1c', 'pd2-off');
        a.later(600, function () { a.rm('pd2-dw-c1d', 'pd2-off'); a.set('pd2-dw-ra-v', FOCUS_A + ' min focused'); tone(a, 'pd2-dw-ra-v', 'red'); });
      }, wait: 3600 },
      { line: dwAt('- ONE task', '- 60–90 minutes', '- Put it at your'), say: 'Next day she plans a <b>focus block</b>: one task, a clear finish line, 90 minutes at her best hours, booked in the calendar.', run: function (a) {
        a.hide('pd2-dw-p0 pd2-dw-p1 pd2-dw-p2 pd2-dw-p3'); mood(a, 'pd2-dw-asha', null);
        SEG_A.forEach(function (s, k) { a.rm('pd2-dw-a' + k, 'pd2-hl'); });
        a.show('pd2-dw-rb'); a.rm('pd2-dw-b0', 'pd2-off'); a.flash('pd2-dw-b0');
        dwCard(a, 2);
      }, wait: 3600 },
      { line: dwAt('- Phone in another', '- Close chat', '- Set a status'), say: 'Before starting she <b>removes distractions</b>: phone away, notifications off, chat closed, a status that says when she is back.', run: function (a) {
        a.hide('pd2-dw-note pd2-dw-stuck'); a.show('pd2-dw-st pd2-dw-ph pd2-dw-nt'); dwCard(a, 3);
        [0, 1, 2, 3, 4].forEach(function (k) { a.later(k * 280, function () { a.rm('pd2-dw-k' + k, 'pd2-off'); }); });
      }, wait: 3600 },
      { line: dwAt('- Stray thought', '- Stuck?'), say: 'A stray thought? She <b>writes it down</b> and carries on. Stuck? She stays with the problem a few minutes more.', run: function (a) {
        a.hide('pd2-dw-st pd2-dw-ph pd2-dw-nt'); a.show('pd2-dw-note'); a.flash('pd2-dw-note');
        a.later(700, function () { a.show('pd2-dw-stuck'); });
        mood(a, 'pd2-dw-asha', 'hap');
      }, wait: 3400 },
      { line: dwAt('- Take a real break', '- Batch shallow'), say: 'Then a <b>real break</b>, one batch for email and chat (all 8 answered), and a second, shorter block.', run: function (a) {
        a.hide('pd2-dw-note pd2-dw-stuck'); dwCard(a, 4);
        [1, 2, 3].forEach(function (k, j) { a.later(j * 350, function () { a.rm('pd2-dw-b' + k, 'pd2-off'); a.flash('pd2-dw-b' + k); }); });
      }, wait: 3600 },
      { line: dwAt('# Plan a focus block', '- Batch shallow'), say: 'Same morning, same messages: <b>' + FOCUS_B + '</b> focused minutes instead of <b>' + FOCUS_A + '</b>.', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.rm('pd2-dw-b' + k, 'pd2-off'); });
        a.set('pd2-dw-rb-v', FOCUS_B + ' min focused'); tone(a, 'pd2-dw-rb-v', 'green');
        dwCard(a, 5); a.flash('pd2-dw-c5');
      }, wait: 3600 },
      { line: dwAt('- One block a day', '- Many people manage'), say: 'Start small: <b>one block a day</b>. Many people manage 2–4 deep hours a day, not 8.', run: function (a) {
        dwCard(a, 5); a.rm('pd2-dw-c5s', 'pd2-off'); a.show('pd2-dw-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Managing Energy, Not Just Time ======================= */
  var enCode = [
    '# Managing Energy, Not Just Time',
    '- Time is fixed: 24 hours for everyone',
    '- Energy rises and falls, and can be renewed',
    '(idea from Loehr & Schwartz, 2003)',
    '',
    '# Four sources of energy',
    '- Body: sleep, food, movement',
    '- Emotions: how you feel about the work',
    '- Mind: focus on one thing at a time',
    '- Purpose: why the work matters to you',
    '',
    '# Find your daily curve',
    '- Score your energy 1–5 each hour for a week',
    '- Many people peak in the late morning',
    '- A dip after lunch is common',
    '- Some people are larks, some are owls',
    '',
    '# Match tasks to energy',
    '- High energy: hard, creative work',
    '- Medium energy: meetings, working together',
    '- Low energy: email, admin, tidying up',
    '',
    '# Work in waves',
    '- Focus 60–90 minutes, then a real break',
    '- Breaks: a walk, water, daylight, a chat',
    '',
    '# Notice drains and boosts',
    '- Drains: back-to-back calls, skipped lunch',
    '- Boosts: good sleep, a short walk, helping someone',
    '(general advice: if tiredness lasts for weeks, talk to a doctor)'
  ];
  var enAt = finder(enCode, 'energy-management');
  /* Ken's average energy score (1-5) for each hour, 8:00 to 17:00, from one week of tracking */
  var HRS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17], EN = [3, 4, 5, 5, 3, 2, 2, 3, 4, 3];
  var band = function (e) { return e >= 4 ? 'hard' : e === 3 ? 'med' : 'low'; };
  var hx = function (k) { return 70 + k * 42; }, ey = function (e) { return 274 - e * 38; };
  var hi = function (h) { var k = HRS.indexOf(h); if (k < 0) throw new Error('energy-management: data'); return k; };
  /* tasks: label, kind, chip row; hours in Ken's old plan and the new plan */
  var TASK = [['Design doc', 'hard', 0], ['Code review', 'hard', 1], ['Team meeting', 'med', 0], ['Email & admin', 'low', 1]];
  var OLD = [13, 16, 10, 9], NEW = [10, 16, 15, 13];
  var fits = function (plan, k) { return band(EN[hi(plan[k])]) === TASK[k][1]; };
  var matched = function (plan) { return TASK.filter(function (t, k) { return fits(plan, k); }).length; };
  var EMAX = Math.max.apply(null, EN), EMIN = Math.min.apply(null, EN);
  var PEAK = HRS.filter(function (h, k) { return EN[k] === EMAX; }), DIP = HRS.filter(function (h, k) { return EN[k] === EMIN; });
  var hlab = function (hs) { return hs[0] + ':00–' + (hs[hs.length - 1] + 1) + ':00'; };
  if (EN.length !== HRS.length || matched(OLD) !== 1 || matched(NEW) !== 4 || PEAK.join() !== '10,11' || DIP.join() !== '13,14') throw new Error('energy-management: data');
  var TW = 108;
  var chipX = function (plan, k) { return hx(hi(plan[k])) - TW / 2; }, chipY = function (k) { return 292 + TASK[k][2] * 36; };
  var place = function (a, plan) {
    TASK.forEach(function (t, k) {
      var ok = fits(plan, k);
      a.move('pd2-en-t' + k, chipX(plan, k), chipY(k)); tone(a, 'pd2-en-t' + k, ok ? 'green' : 'red');
      a.text('pd2-en-t' + k + 'm', ok ? '✓' : '✗');
    });
  };
  var KIND = { hard: 'needs high', med: 'needs medium', low: 'fine when low' };
  var CURVE = 'M ' + EN.map(function (e, k) { return hx(k) + ' ' + ey(e); }).join(' L ');
  var SRC = [['Body', 'sleep · food · movement', 'green'], ['Emotions', 'how you feel', 'red'], ['Mind', 'one thing at a time', 'blue'], ['Purpose', 'why it matters', 'purple']];
  var enCard = function (a, k) { only(a, 'pd2-en-c', 6, k); };
  var WAVE = [[90, 'green', 'focus 90'], [15, 'gray', ''], [90, 'green', 'focus 90'], [15, 'gray', ''], [60, 'green', 'focus 60']];
  var WAVE_T = sum(WAVE.map(function (w) { return w[0]; }));
  if (WAVE_T !== 270) throw new Error('energy-management: data');
  S.push({
    level: 'mid', id: 'energy-management', title: 'Managing Energy, Not Just Time', pillar: 'Energy', file: 'energy.md',
    tag: 'Your hours are fixed but your <b>energy</b> is not: find your daily curve and put the hardest work at the top of it.',
    code: enCode.join('\n'),
    html: svg(
      '<g id="pd2-en-grid" class="pd2-grid pd2-off">' +
        [1, 2, 3, 4, 5].map(function (e) { return '<line x1="50" x2="470" y1="' + ey(e) + '" y2="' + ey(e) + '"/><text x="38" y="' + (ey(e) + 4) + '">' + e + '</text>'; }).join('') +
        HRS.map(function (h, k) { return '<text class="pd2-hx" x="' + hx(k) + '" y="' + (ey(0) + 2) + '">' + h + '</text>'; }).join('') +
      '</g>' +
      '<rect id="pd2-en-bh" class="pd2-band green pd2-off" x="50" y="' + ey(5.5) + '" width="420" height="' + (ey(3.5) - ey(5.5)) + '"/>' +
      '<rect id="pd2-en-bl" class="pd2-band amber pd2-off" x="50" y="' + ey(2.5) + '" width="420" height="' + (ey(0.6) - ey(2.5)) + '"/>' +
      wire('pd2-en-curve', CURVE, { marker: 'none', cls: 'pd2-curve' }) +
      EN.map(function (e, k) { return '<circle id="pd2-en-d' + k + '" class="pd2-dot pd2-off" cx="' + hx(k) + '" cy="' + ey(e) + '" r="5"/>'; }).join('')) +
      I('pd2-en-blab', 54, ey(5.5) + 3, 'high', { cls: 'pd2-lab green hidden' }) +
      I('pd2-en-llab', 54, ey(0.6) - 19, 'low', { cls: 'pd2-lab amber hidden' }) +
      I('pd2-en-ylab', 276, 44, 'Ken’s energy (1–5) by hour', { cls: 'pd2-lab hidden' }) +
      I('pd2-en-peak', hx(hi(PEAK[0])) - 4, ey(EMAX) - 32, 'peak ' + hlab(PEAK), { cls: 'pd2-tag green hidden' }) +
      I('pd2-en-dip', hx(hi(DIP[0])) - 10, ey(EMIN) + 12, 'dip ' + hlab(DIP), { cls: 'pd2-tag amber hidden' }) +
      TASK.map(function (t, k) {
        return I('pd2-en-t' + k, chipX(OLD, k), chipY(k), '<b>' + t[0] + '</b><i id="pd2-en-t' + k + 'm">–</i>', { w: TW, cls: 'pd2-task gray hidden' });
      }).join('') +
      fig('pd2-en-ken', 60, 170, 'Ken', 'product designer', 'purple hidden') +
      I('pd2-en-clock', 170, 144, '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26"/><path d="M30 30 L30 12 M30 30 L42 36"/></svg><b>24 h</b><small>same for all</small>', { w: 96, cls: 'pd2-clock hidden' }) +
      I('pd2-en-batt', 300, 132, '<div class="pd2-cap"></div><div class="pd2-cell"><i id="pd2-en-fill" style="height:80%"></i></div><b>energy</b><small id="pd2-en-bv">goes up and down</small>', { w: 130, cls: 'pd2-batt hidden' }) +
      I('pd2-en-c0', 490, 46, '<div class="hd">time vs energy</div>' +
        '<div class="pd2-li gray"><b>Time</b> is fixed<small>24 hours, for everyone</small></div>' +
        '<div class="pd2-li green"><b>Energy</b> rises and falls<small>and you can renew it</small></div>' +
        '<div class="pd2-li purple">Same hour, different output<small>a tired hour does less</small></div>', { w: 290, cls: 'card purple hidden' }) +
      I('pd2-en-c1', 490, 46, '<div class="hd">four sources of energy</div><div class="pd2-tiles">' +
        SRC.map(function (s, k) { return '<div class="pd2-tile ' + s[2] + '" id="pd2-en-s' + k + '"><b>' + s[0] + '</b><small>' + s[1] + '</small></div>'; }).join('') +
        '</div>', { w: 290, cls: 'card purple hidden' }) +
      I('pd2-en-c2', 490, 46, '<div class="hd">a week of tracking</div>' +
        '<div class="pd2-li gray">Each hour, Ken scores his energy <b>1–5</b>; this is his weekly average</div>' +
        '<div class="pd2-li green pd2-off" id="pd2-en-c2p"><b>peak</b> · ' + hlab(PEAK) + ' (score ' + EMAX + ')</div>' +
        '<div class="pd2-li amber pd2-off" id="pd2-en-c2d"><b>dip</b> · ' + hlab(DIP) + ' (score ' + EMIN + ')</div>' +
        '<div class="pd2-li purple pd2-off" id="pd2-en-c2l">Ken is a <b>lark</b>; an owl’s peak comes later</div>', { w: 290, cls: 'card purple hidden' }) +
      I('pd2-en-c3', 490, 46, '<div class="hd" id="pd2-en-c3h">Ken’s old plan</div>' +
        TASK.map(function (t, k) { return '<div class="pd2-kv"><i>' + t[0] + '</i><b>' + KIND[t[1]] + '</b></div>'; }).join('') +
        '<div class="pd2-score"><span id="pd2-en-sc">' + matched(OLD) + ' of ' + TASK.length + '</span> tasks match his energy</div>', { w: 290, cls: 'card gray hidden' }) +
      I('pd2-en-c4', 490, 46, '<div class="hd">work in waves</div>' +
        '<div class="pd2-wave">' + WAVE.map(function (w) { return '<i class="' + w[1] + '" style="flex:' + w[0] + '">' + w[2] + '</i>'; }).join('') + '</div>' +
        '<div class="pd2-li gray"><b>break</b> = a real break: walk, water, daylight, a chat</div>' +
        '<div class="pd2-li red">not a break: scrolling at your desk</div>', { w: 290, cls: 'card green hidden' }) +
      I('pd2-en-c5', 490, 46, '<div class="hd">Ken’s drains and boosts</div>' +
        '<div class="pd2-two"><div><div class="pd2-sub red">drains</div>' +
        ['back-to-back calls', 'skipped lunch', 'late screens'].map(function (t) { return '<div class="pd2-li red">− ' + t + '</div>'; }).join('') +
        '</div><div><div class="pd2-sub green">boosts</div>' +
        ['good sleep', '10-min walk', 'helping someone'].map(function (t) { return '<div class="pd2-li green">+ ' + t + '</div>'; }).join('') +
        '</div></div>', { w: 290, cls: 'card purple hidden' }) +
      moral('pd2-en-moral', 'Do your hardest work when your energy is highest'),
    steps: [
      { line: enAt('- Time is fixed', '- Energy rises', '(idea from'), say: 'Everyone gets <b>24 hours</b>. What changes is your <b>energy</b>: it rises and falls, and you can renew it.', run: function (a) {
        a.show('pd2-en-ken pd2-en-clock pd2-en-batt'); enCard(a, 0);
        a.css('pd2-en-fill', 'height', '80%'); a.later(900, function () { a.css('pd2-en-fill', 'height', '35%'); });
        a.later(1800, function () { a.css('pd2-en-fill', 'height', '80%'); });
      }, wait: 3400 },
      { line: enAt('- Body:', '- Emotions:', '- Mind:', '- Purpose:'), say: 'Energy has <b>four sources</b>: body, emotions, mind and purpose. Each one can drain or refill you.', run: function (a) {
        enCard(a, 1);
        SRC.forEach(function (s, k) { a.later(k * 300, function () { a.flash('pd2-en-s' + k); }); });
      }, wait: 3400 },
      { line: enAt('- Score your energy'), say: 'For a week, Ken scores his energy <b>1 to 5</b> every hour. The average makes his <b>daily curve</b>.', run: function (a) {
        a.hide('pd2-en-ken pd2-en-clock pd2-en-batt'); a.show('pd2-en-ylab'); a.rm('pd2-en-grid', 'pd2-off'); enCard(a, 2);
        EN.forEach(function (e, k) { a.later(k * 120, function () { a.rm('pd2-en-d' + k, 'pd2-off'); }); });
        a.later(1300, function () { a.draw('pd2-en-curve'); });
      }, wait: 3600 },
      { line: enAt('- Many people peak', '- A dip after lunch', '- Some people are larks'), say: 'His <b>peak</b> is ' + hlab(PEAK) + ', with a <b>dip</b> after lunch. Larks peak early; owls peak later.', run: function (a) {
        a.show('pd2-en-peak'); a.flash('pd2-en-peak'); a.rm('pd2-en-c2p', 'pd2-off');
        a.later(500, function () { a.show('pd2-en-dip'); a.flash('pd2-en-dip'); a.rm('pd2-en-c2d', 'pd2-off'); });
        a.later(1000, function () { a.rm('pd2-en-c2l', 'pd2-off'); });
      }, wait: 3600 },
      { line: enAt('# Match tasks to energy'), say: 'Ken’s old plan: email at his peak, the design doc in his dip. Only <b>' + matched(OLD) + ' of ' + TASK.length + '</b> tasks fit his energy.', run: function (a) {
        a.add('pd2-en-c3', 'gray'); a.rm('pd2-en-c3', 'green'); a.set('pd2-en-c3h', 'Ken’s old plan'); a.text('pd2-en-sc', matched(OLD) + ' of ' + TASK.length);
        a.hide('pd2-en-blab pd2-en-llab'); a.add('pd2-en-bh pd2-en-bl', 'pd2-off');
        enCard(a, 3); a.show('pd2-en-t0 pd2-en-t1 pd2-en-t2 pd2-en-t3'); place(a, OLD);
      }, wait: 3800 },
      { line: enAt('- High energy:', '- Medium energy:', '- Low energy:'), say: 'Match them: <b>hard</b> work at the peak, <b>meetings</b> in the middle, <b>email</b> in the dip. Now ' + matched(NEW) + ' of ' + TASK.length + ' fit.', run: function (a) {
        a.rm('pd2-en-bh pd2-en-bl', 'pd2-off'); a.show('pd2-en-blab pd2-en-llab'); enCard(a, 3);
        a.later(500, function () {
          place(a, NEW); a.set('pd2-en-c3h', 'Ken’s new plan'); a.text('pd2-en-sc', matched(NEW) + ' of ' + TASK.length);
          a.rm('pd2-en-c3', 'gray'); a.add('pd2-en-c3', 'green');
        });
      }, wait: 3800 },
      { line: enAt('- Focus 60–90', '- Breaks: a walk'), say: 'He works in <b>waves</b>: 60–90 minutes of focus, then a real break to refill.', run: function (a) {
        enCard(a, 4); a.flash('pd2-en-c4');
      }, wait: 3400 },
      { line: enAt('- Drains:', '- Boosts:'), say: 'He notices what <b>drains</b> him and what <b>boosts</b> him, and plans small boosts into the day.', run: function (a) {
        enCard(a, 5); a.flash('pd2-en-c5');
      }, wait: 3400 },
      { line: enAt('(general advice'), say: 'Hardest work at your highest energy. This is general advice: if tiredness lasts for <b>weeks</b>, talk to a doctor.', run: function (a) {
        a.show('pd2-en-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Saying No Kindly ======================= */
  var snCode = [
    '# Saying No Kindly',
    '- Every yes spends time you can’t use twice',
    '- A kind no protects your top priorities',
    '- Say no to the request, not to the person',
    '',
    '# Before you answer',
    '- Pause: “Let me check and reply by 3 pm”',
    '- Does it fit my top priorities?',
    '- Do I really have the time?',
    '',
    '# A kind no has three parts',
    '1. Thanks: show you value them',
    '2. A clear no, with a short honest reason',
    '3. An alternative, if you have one',
    '',
    '# Useful alternatives',
    '- Not now: offer a later date',
    '- Not all: do a smaller part',
    '- Not me: suggest someone better placed',
    '',
    '# When your manager asks',
    '- “Which should I drop to fit this in?”',
    '- Show the trade-off; let them choose',
    '',
    '# Avoid',
    '- Long excuses or white lies',
    '- A vague “maybe” that turns into a late no',
    '',
    '(“Yes–No–Yes”: William Ury, The Power of a Positive No, 2007)'
  ];
  var snAt = finder(snCode, 'saying-no');
  /* Mei's week in hours. The bar shows 0–48 h so overload past the 40 h limit is visible. */
  var CAP = 40, SCALE = 48;
  var WK = [['launch', 22, 'blue'], ['cleanup', 8, 'purple'], ['meet', 6, 'gray']];
  var BASE = sum(WK.map(function (w) { return w[1]; }));
  var ASK_R = 6, ALT_R = 1, ASK_L = 8;
  var CLEAN = WK[1][1];
  var T_ASK = BASE + ASK_R, T_ALT = BASE + ALT_R, T_LENA = T_ALT + ASK_L, T_SWAP = T_ALT + ASK_L - CLEAN;
  if (BASE !== 36 || T_ASK !== 42 || T_ALT !== 37 || T_LENA !== 45 || T_SWAP !== 37 || CLEAN !== ASK_L || CAP - BASE !== 4) throw new Error('saying-no: data');
  var wkFrom = function (k) { return sum(WK.slice(0, k).map(function (w) { return w[1]; })); };
  var hrs = function (a, total) {
    a.set('pd2-sn-tot', total + ' / ' + CAP + ' h'); tone(a, 'pd2-sn-tot', total > CAP ? 'red' : 'green');
  };
  var setFree = function (a, from) {
    a.css('pd2-sn-free', 'left', (100 * from / SCALE) + '%'); a.css('pd2-sn-free', 'width', (100 * (CAP - from) / SCALE) + '%');
    a.text('pd2-sn-free', (CAP - from) + 'h');
  };
  var snCard = function (a, k) { only(a, 'pd2-sn-c', 5, k); };
  var part = function (a, n) { [0, 1, 2].forEach(function (k) { if (k < n) a.add('pd2-sn-pt' + k, 'pd2-on'); else a.rm('pd2-sn-pt' + k, 'pd2-on'); }); };
  var PARTS = [['1', 'Thanks', 'show you value them'], ['2', 'Clear no', 'short, honest reason'], ['3', 'Alternative', 'if you have one']];
  var ALTS = [['Not now', '“I can do it next week.”', 'blue'], ['Not all', '“I can review, not build.”', 'green'], ['Not me', '“Aiko knows that tool best.”', 'purple']];
  S.push({
    level: 'mid', id: 'saying-no', title: 'Saying No Kindly', pillar: 'Boundaries', file: 'saying-no.md',
    tag: 'Pause, check your priorities, then say a <b>kind, clear no</b> with an alternative, and let your manager choose the trade-off.',
    code: snCode.join('\n'),
    html:
      I('pd2-sn-week', 20, 46, '<div class="pd2-bh"><b>Mei’s week</b><span id="pd2-sn-tot" class="green">' + BASE + ' / ' + CAP + ' h</span></div>' +
        '<div class="pd2-bar pd2-tall">' +
        WK.map(function (w, k) { return seg('pd2-sn-' + w[0], wkFrom(k), wkFrom(k) + w[1], SCALE, w[2], w[1] + 'h'); }).join('') +
        seg('pd2-sn-rep', wkFrom(1), wkFrom(1) + ASK_L, SCALE, 'amber', ASK_L + 'h', 'pd2-off') +
        seg('pd2-sn-free', BASE, CAP, SCALE, 'gray', (CAP - BASE) + 'h', 'pd2-free') +
        seg('pd2-sn-gr', BASE, T_ASK, SCALE, 'red', '+' + ASK_R + 'h', 'pd2-ghost pd2-off') +
        seg('pd2-sn-rv', BASE, T_ALT, SCALE, 'green', '', 'pd2-off') +
        seg('pd2-sn-gl', T_ALT, T_LENA, SCALE, 'red', '+' + ASK_L + 'h', 'pd2-ghost pd2-off') +
        '<span class="pd2-cap40" style="left:' + (100 * CAP / SCALE) + '%"></span></div>' +
        '<div class="pd2-legend pd2-wkleg"><span class="pd2-key blue">launch (Fri)</span><span class="pd2-key purple" id="pd2-sn-k1">cleanup</span>' +
        '<span class="pd2-key gray">meetings</span><span class="pd2-lim">│ ' + CAP + ' h limit</span></div>',
        { w: 440, cls: 'hidden' }) +
      fig('pd2-sn-mei', 60, 262, 'Mei', 'engineer (you)', 'blue hidden') +
      fig('pd2-sn-ravi', 380, 262, 'Ravi', 'colleague', 'green hidden') +
      fig('pd2-sn-lena', 380, 262, 'Lena', 'your manager', 'amber pd2-mgr hidden') +
      bub('pd2-sn-bm', 20, 160, 220, 'bl', 'blue') +
      bub('pd2-sn-bo', 250, 160, 210, 'br', 'green') +
      I('pd2-sn-c0', 490, 46, '<div class="hd">Mei’s top priorities</div>' +
        '<div class="pd2-li blue"><b>1</b> · ship the launch on Friday</div>' +
        '<div class="pd2-li purple"><b>2</b> · dashboard cleanup</div>' +
        '<div class="pd2-li gray">+ team meetings</div>' +
        '<div class="pd2-fine">' + (CAP - BASE) + ' h left free for surprises</div>', { w: 290, cls: 'card blue hidden' }) +
      I('pd2-sn-c1', 490, 46, '<div class="hd">before you answer</div>' +
        '<div class="pd2-li gray"><b>pause</b> · “I’ll reply by 3 pm”</div>' +
        '<div class="pd2-li red pd2-off" id="pd2-sn-q1"><b>✗</b> fits my priorities?<small>slides are not on the list</small></div>' +
        '<div class="pd2-li red pd2-off" id="pd2-sn-q2"><b>✗</b> really have the time?<small>needs ' + ASK_R + ' h, only ' + (CAP - BASE) + ' h free</small></div>', { w: 290, cls: 'card amber hidden' }) +
      I('pd2-sn-c2', 490, 46, '<div class="hd">a kind no: three parts</div>' +
        PARTS.map(function (p, k) { return '<div class="pd2-part" id="pd2-sn-pt' + k + '"><i>' + p[0] + '</i><b>' + p[1] + '</b><small>' + p[2] + '</small></div>'; }).join(''),
        { w: 290, cls: 'card green hidden' }) +
      I('pd2-sn-c3', 490, 46, '<div class="hd">useful alternatives</div>' +
        ALTS.map(function (p, k) { return '<div class="pd2-li ' + p[2] + '" id="pd2-sn-al' + k + '"><b>' + p[0] + '</b><small>' + p[1] + '</small></div>'; }).join(''),
        { w: 290, cls: 'card green hidden' }) +
      I('pd2-sn-c4', 490, 46, '<div class="hd">avoid</div>' +
        '<div class="pd2-li red">✗ long excuses or white lies</div>' +
        '<div class="pd2-li red">✗ a vague “maybe” that becomes a late no</div>' +
        '<div class="hd pd2-mt">do</div>' +
        '<div class="pd2-li green">✓ answer early and clearly</div>' +
        '<div class="pd2-li green">✓ be warm to the person</div>', { w: 290, cls: 'card gray hidden' }) +
      moral('pd2-sn-moral', 'No to the request, yes to the person and your priorities'),
    steps: [
      { line: snAt('# Saying No Kindly', '- A kind no protects', '- Say no to the request'), say: 'Mei’s week is already <b>' + BASE + ' of ' + CAP + '</b> hours planned. A kind no protects her top priorities, and keeps the relationship.', run: function (a) {
        a.show('pd2-sn-week pd2-sn-mei'); snCard(a, 0); hrs(a, BASE); setFree(a, BASE);
        a.text('pd2-sn-k1', 'cleanup'); tone(a, 'pd2-sn-k1', 'purple');
      }, wait: 3400 },
      { line: snAt('- Every yes spends'), say: 'Ravi asks for <b>' + ASK_R + ' hours</b> of help. A quick yes would push her week to <b>' + T_ASK + ' h</b>, past her limit.', run: function (a) {
        a.show('pd2-sn-ravi'); talk(a, 'pd2-sn-bo', '“Could you build my slides for Friday? About ' + ASK_R + ' hours.”');
        a.later(700, function () { a.rm('pd2-sn-gr', 'pd2-off'); hrs(a, T_ASK); a.flash('pd2-sn-week', 'shake'); mood(a, 'pd2-sn-mei', 'sad'); });
      }, wait: 3600 },
      { line: snAt('- Pause:'), say: 'First, she <b>pauses</b> instead of answering on the spot.', run: function (a) {
        talk(a, 'pd2-sn-bm', '“Let me check my week and reply by 3 pm.”'); mood(a, 'pd2-sn-mei', null);
        snCard(a, 1);
      }, wait: 3000 },
      { line: snAt('- Does it fit', '- Do I really'), say: 'Two checks: does it fit her <b>priorities</b>? Does she really have the <b>time</b>? Both say no.', run: function (a) {
        snCard(a, 1); a.rm('pd2-sn-q1', 'pd2-off');
        a.later(600, function () { a.rm('pd2-sn-q2', 'pd2-off'); });
      }, wait: 3400 },
      { line: snAt('1. Thanks', '2. A clear no'), say: 'Her answer starts with <b>thanks</b>, then a <b>clear no</b> with a short, honest reason.', run: function (a) {
        snCard(a, 2); part(a, 2); mood(a, 'pd2-sn-ravi', null);
        talk(a, 'pd2-sn-bm', '“Thanks for asking me! I can’t build them this week: the launch is Friday.”');
      }, wait: 3600 },
      { line: snAt('3. An alternative', '- Not all'), say: 'Then an <b>alternative</b>: a smaller part she can do. Her week lands at <b>' + T_ALT + ' h</b>, and Ravi still gets help.', run: function (a) {
        snCard(a, 2); part(a, 3);
        talk(a, 'pd2-sn-bm', '“I could review them for an hour on Thursday.”');
        a.add('pd2-sn-gr', 'pd2-off'); a.rm('pd2-sn-rv', 'pd2-off'); setFree(a, T_ALT); hrs(a, T_ALT);
        a.later(800, function () { talk(a, 'pd2-sn-bo', '“That helps, thanks!”'); mood(a, 'pd2-sn-ravi', 'hap'); mood(a, 'pd2-sn-mei', 'hap'); });
      }, wait: 3800 },
      { line: snAt('- Not now', '- Not all', '- Not me'), say: 'Three useful alternatives: <b>not now</b> (later), <b>not all</b> (a part), <b>not me</b> (someone better placed).', run: function (a) {
        snCard(a, 3);
        [0, 1, 2].forEach(function (k) { a.later(k * 300, function () { a.flash('pd2-sn-al' + k); }); });
      }, wait: 3400 },
      { line: snAt('# When your manager', '- “Which should I drop'), say: 'Her manager Lena asks for an <b>' + ASK_L + '-hour</b> report. Mei doesn’t refuse: she asks which priority to <b>drop</b>.', run: function (a) {
        a.hide('pd2-sn-ravi pd2-sn-bo'); a.show('pd2-sn-lena'); mood(a, 'pd2-sn-mei', null);
        a.rm('pd2-sn-gl', 'pd2-off'); hrs(a, T_LENA); a.flash('pd2-sn-week', 'shake');
        talk(a, 'pd2-sn-bo', '“Can you write the Q3 report this week? About ' + ASK_L + ' hours.”'); tone(a, 'pd2-sn-bo', 'amber');
        a.later(800, function () { talk(a, 'pd2-sn-bm', '“Happy to. Which should I drop: the launch or the cleanup?”'); });
      }, wait: 4000 },
      { line: snAt('- Show the trade-off'), say: 'The trade-off is visible, so Lena can <b>choose</b>: pause the cleanup. The week is back to <b>' + T_SWAP + ' h</b>.', run: function (a) {
        talk(a, 'pd2-sn-bo', '“Good point. Pause the cleanup until next week.”'); mood(a, 'pd2-sn-lena', 'hap'); mood(a, 'pd2-sn-mei', 'hap');
        a.add('pd2-sn-gl pd2-sn-cleanup', 'pd2-off'); a.rm('pd2-sn-rep', 'pd2-off');
        a.text('pd2-sn-k1', 'Q3 report'); tone(a, 'pd2-sn-k1', 'amber'); hrs(a, T_SWAP);
      }, wait: 3600 },
      { line: snAt('- Long excuses', '- A vague “maybe”', '(“Yes–No–Yes”'), say: 'Avoid long excuses and a vague “maybe”. A clear, early, warm no is easier for everyone.', run: function (a) {
        snCard(a, 4); a.show('pd2-sn-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'deep-work': {
      facts: [
        ['Deep work', 'Cal Newport’s term (Deep Work, 2016): focused, distraction-free work that pushes your skills and is hard to copy'],
        ['Shallow work', 'easy, logistical tasks that can be done while distracted: email, chat, scheduling, most admin'],
        ['Attention residue', 'Sophie Leroy (2009): after switching tasks, part of your attention stays on the old one, so the new one suffers'],
        ['Flow', 'Mihaly Csikszentmihalyi’s idea: deep absorption when a task is hard but doable and goals are clear'],
        ['Batching', 'handling similar small tasks together (all email at 11:00 and 16:00) so they interrupt less']
      ],
      pitfalls: [
        'Blocking 4 hours on day one: most people can’t focus that long at first; grow from 60 minutes.',
        'A vague task (“work on the project”): without a finish line you drift to shallow work.',
        'Leaving the phone face-down on the desk: it still pulls attention. Put it out of reach.',
        'Treating every message as urgent: agree response times with your team instead (e.g. chat within 2 hours).',
        'Feeling guilty about shallow work: it is needed too; the aim is to put it in its own slot.'
      ],
      uses: [
        'Writing a design doc, a proposal or a hard email.',
        'Debugging, data analysis, studying for an exam (e.g. JLPT kanji review).',
        'Team “focus hours”: no meetings 9:00–11:00 for everyone.',
        'Calendar blocks that colleagues can see, with a status message.'
      ],
      interview: [
        { q: 'How do you protect time for hard work when you get a lot of messages?', a: 'I book one 60–90 minute block for one clear task, turn off notifications and set a status. I batch email and chat into two or three slots a day and agree response times with my team.' },
        { q: 'Why can a 2-minute interruption cost much more than 2 minutes?', a: 'Because of the time to get back in: attention residue from the switch means it takes a while to reach full focus again. Many small interruptions can eat most of a morning.' }
      ]
    },
    'energy-management': {
      facts: [
        ['Energy, not time', 'Jim Loehr & Tony Schwartz, The Power of Full Engagement (2003): manage energy across body, emotions, mind and purpose'],
        ['Ultradian rhythm', 'Nathaniel Kleitman described ~90-minute rest–activity cycles; many people find 60–90 min focus blocks work well'],
        ['Chronotype', 'your natural timing: “larks” peak early, “owls” later; most people are somewhere in between'],
        ['Post-lunch dip', 'a common drop in alertness in the early afternoon, partly from the body clock, not only from food'],
        ['Energy audit', 'score energy 1–5 each hour for a week; look for your peak, your dip, and what came before each']
      ],
      pitfalls: [
        'Doing email at your peak and hard work in your dip.',
        'Counting scrolling at your desk as a break: real breaks involve moving, water, daylight or people.',
        'Copying someone else’s routine: your curve may be different.',
        'Using caffeine to cover lost sleep for weeks instead of fixing sleep.',
        'Ignoring long-lasting tiredness: if it lasts for weeks, talk to a doctor.'
      ],
      uses: [
        'Planning your week: put deep work at your peak hours.',
        'Scheduling meetings in your medium-energy times.',
        'Team agreements: no meetings in the shared peak morning.',
        'Study plans: hard new material when fresh, review when tired.'
      ],
      interview: [
        { q: 'How do you plan your day for your best work?', a: 'I know my energy curve: my peak is late morning, so I protect that for the hardest task. Meetings go in the middle of the day and email in my afternoon dip. I take a real break every 60–90 minutes.' },
        { q: 'Why is managing time alone not enough?', a: 'Every hour is not equal. A tired hour gets much less done than a fresh one, so when you do a task matters as much as how long you spend on it.' }
      ]
    },
    'saying-no': {
      facts: [
        ['Positive no', 'William Ury (2007): Yes (to your interests) – No (to the request) – Yes (to the relationship, with an alternative)'],
        ['Opportunity cost', 'every yes uses time you could spend on something else; the cost is the best thing you give up'],
        ['Buy time', '“Let me check and reply by 3 pm” avoids a rushed yes without leaving people waiting'],
        ['Trade-off question', '“Which should I drop to fit this in?” turns a no into a shared decision with your manager'],
        ['Not now / not all / not me', 'three alternatives that keep helping without overcommitting']
      ],
      pitfalls: [
        'Saying yes on the spot, then delivering late or poorly.',
        'Long excuses or white lies: they invite debate and can damage trust.',
        'A vague “maybe”: people plan around it, and a late no hurts more.',
        'Refusing your manager outright instead of showing the trade-off.',
        'Always saying no: generosity matters too; save your no for things that hurt your priorities.'
      ],
      uses: [
        'Colleague requests and “quick favours” that are not quick.',
        'Meeting invites where you are not needed: ask for notes instead.',
        'Scope creep in projects: “Not in this release; let’s add it to the next one.”',
        'Cross-cultural teams: in some cultures a direct no feels harsh, so a warm opening and an alternative matter even more.'
      ],
      interview: [
        { q: 'Your manager gives you a new urgent task when you are already full. What do you do?', a: 'I don’t refuse or silently overload myself. I show my current priorities and ask which one to drop or delay, so the manager makes the trade-off with full information.' },
        { q: 'How do you say no to a colleague without hurting the relationship?', a: 'Thank them, give a clear no with a short honest reason, and offer an alternative: a later date, a smaller part, or someone better placed. I answer early so they can plan.' }
      ]
    }
  });
})();
