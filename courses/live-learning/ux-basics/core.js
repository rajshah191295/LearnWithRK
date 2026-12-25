/* UX Design Basics track: Foundations lessons (level 'core'): what UX is, users and top tasks, user flows.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes() below), so translated notes stay aligned. Every step only adds to the picture or sets values
 * directly, so a jump (which replays the steps instantly) lands on the same picture as playback.
 * Every number on stage comes from the fixed data at the top of each lesson and is checked (throws on drift).
 * Every class and id starts with uxb (shared CSS in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Text {0} and {1}', x, y): fill numbered holes (keeps whole sentences together for translation) */
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes(name, [[key, line], ...]) -> { code, at(key...) } : at() throws if a key is missing */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  var FIG = '<svg viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="uxb-fb" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="uxb-fh" cx="32" cy="20" r="14"/>' +
    '<circle class="uxb-fe" cx="27" cy="18.5" r="1.8"/><circle class="uxb-fe" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="uxb-fm uxb-fm0" d="M27 26.5 L37 26.5"/>' +
    '<path class="uxb-fm uxb-fm1" d="M26 25 Q32 31 38 25"/>' +
    '<path class="uxb-fm uxb-fm2" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 64, cls: 'uxb-fig ' + cls });
  };
  var mood = function (a, id, m) { a.rm(id, 'uxb-hap uxb-sad'); if (m) a.add(id, 'uxb-' + m); };
  var pct = function (n, d) { return Math.round(n / d * 100); };

  var S = [];

  /* ======================= 1. What UX Design Is ======================= */
  var wN = notes('ux-what', [
    ['t', '# What UX Design Is'],
    ['ux', 'UX = the whole experience of reaching a goal'],
    ['ui', 'UI = the screens and buttons along the way'],
    ['b0', ''],
    ['h1', '# Start from the person'],
    ['p1', '- Who is the user, and what is their goal?'],
    ['p2', '- What gets in the way today?'],
    ['b1', ''],
    ['h2', '# Good UX is'],
    ['q1', '- Useful: it meets a real need'],
    ['q2', '- Usable: easy to learn, hard to get wrong'],
    ['q3', '- Accessible: works for people with disabilities too'],
    ['b2', ''],
    ['h3', '# Five planes (Jesse James Garrett)'],
    ['g1', '- Strategy, Scope, Structure, Skeleton, Surface'],
    ['g2', '- UI work lives mostly on the Surface'],
    ['b3', ''],
    ['h4', '# Measure, do not guess'],
    ['m1', '- Task success, time on task, errors'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['k1', '- Design the journey, not just the screen']
  ]);
  var W_STEPS = ['Find the clinic', 'Open booking', 'Pick a time', 'Enter details', 'Confirm'];
  var W_N = 10, W_OK_B = 6, W_OK_A = 9, W_MIN_B = 6, W_MIN_A = 2, W_ERR_B = 14, W_ERR_A = 2;
  if (pct(W_OK_B, W_N) !== 60 || pct(W_OK_A, W_N) !== 90 || W_STEPS.length !== 5) throw new Error('ux-what: data drifted');
  var wX = function (k) { return 24 + k * 104; };
  var W_PLANES = [['Surface', 'how it looks'], ['Skeleton', 'layout of a screen'], ['Structure', 'flow between screens'], ['Scope', 'features and content'], ['Strategy', 'user and business goals']];
  S.push({
    level: 'core', id: 'ux-what', title: 'What UX Design Is', pillar: 'Basics', file: 'ux-what.md',
    tag: 'UX is the <b>whole journey</b> a person takes to reach a goal; the UI is only the screens on the way.',
    code: wN.code,
    html:
      svg(wire('uxb1-w-path', 'M 70 176 L 520 176', { cls: 'hidden' })) +
      fig('uxb1-w-ken', 24, 14, 'Kenta', 'patient', 'blue hidden') +
      I('uxb1-w-goal', 104, 22, '<b>Goal:</b> book a dental check-up for Saturday morning', { w: 260, cls: 'uxb-bub blue hidden' }) +
      I('uxb1-w-ux', 12, 112, '<span class="uxb-zl">UX = the whole journey</span>', { w: 532, h: 136, cls: 'uxb-zone purple hidden' }) +
      W_STEPS.map(function (s, k) {
        return I('uxb1-w-n' + k, wX(k), 144, s, { w: 92, cls: 'uxb-node gray hidden' });
      }).join('') +
      I('uxb1-w-ui', 330, 114, 'UI = one screen', { w: 110, cls: 'uxb-tag purple hidden' }) +
      I('uxb1-w-f1', wX(1) - 14, 206, 'Times only in a PDF', { w: 120, cls: 'uxb-tag red hidden' }) +
      I('uxb1-w-f3', wX(3) - 14, 206, 'Form clears on error', { w: 120, cls: 'uxb-tag red hidden' }) +
      I('uxb1-w-q', 12, 258, '<div class="hd">Good UX is</div>' +
        '<div class="uxb-row"><span>Useful</span><b>meets a need</b></div>' +
        '<div class="uxb-row"><span>Usable</span><b>few errors</b></div>' +
        '<div class="uxb-row"><span>Accessible</span><b>for everyone</b></div>', { w: 258, cls: 'card green hidden' }) +
      I('uxb1-w-m', 286, 258, '<div class="hd">Test with ' + W_N + ' patients</div>' +
        '<div class="uxb-row"><span>Finished the task</span><b id="uxb1-w-m0">' + pct(W_OK_B, W_N) + '%</b></div>' +
        '<div class="uxb-row"><span>Minutes per booking</span><b id="uxb1-w-m1">' + W_MIN_B + '</b></div>' +
        '<div class="uxb-row"><span>Errors seen</span><b id="uxb1-w-m2">' + W_ERR_B + '</b></div>', { w: 258, cls: 'card amber hidden' }) +
      I('uxb1-w-pl', 566, 14, '<div class="hd">Five planes</div>' + W_PLANES.map(function (p, k) {
        return '<div class="uxb-row' + (k === 0 ? ' uxb1-ui' : '') + '" id="uxb1-w-p' + k + '"><span>' + p[0] + '</span><small>' + p[1] + '</small></div>';
      }).join('') + '<div class="uxb-cap">top = what you see · bottom = why</div>', { w: 220, cls: 'card uxb1-pl purple hidden' }) +
      moral('uxb1-w-moral', 'Design the journey, not just the screen'),
    steps: [
      { line: wN.at('t', 'h1', 'p1'), say: 'Meet Kenta. He has a <b>goal</b>: book a dental check-up for Saturday. UX design starts with a person and a goal, not with a screen.', run: function (a) {
        a.show('uxb1-w-ken uxb1-w-goal'); a.flash('uxb1-w-goal');
      }, wait: 3400 },
      { line: wN.at('ux'), say: 'To reach it he takes <b>five steps</b>, from finding the clinic to the confirmation. This whole path is the experience.', run: function (a) {
        a.show('uxb1-w-path'); a.draw('uxb1-w-path');
        W_STEPS.forEach(function (s, k) { a.later(200 * k, function () { a.show('uxb1-w-n' + k); }); });
      }, wait: 3400 },
      { line: wN.at('p2'), say: 'Two steps hurt: the free times are only in a <b>PDF</b>, and the form <b>clears itself</b> after one mistake. Kenta gives up.', run: function (a) {
        a.show('uxb1-w-f1 uxb1-w-f3'); tone(a, 'uxb1-w-n1 uxb1-w-n3', 'red'); mood(a, 'uxb1-w-ken', 'sad');
        a.flash('uxb1-w-f1 uxb1-w-f3');
      }, wait: 3600 },
      { line: wN.at('ux', 'ui'), say: 'The form screen is <b>UI</b>: buttons, fields, colours. <b>UX</b> covers the whole journey, including the parts outside any one screen.', run: function (a) {
        a.show('uxb1-w-ux uxb1-w-ui'); a.flash('uxb1-w-ui');
      }, wait: 3600 },
      { line: wN.at('h2', 'q1', 'q2', 'q3'), say: 'Good UX is <b>useful</b> (it meets a real need), <b>usable</b> (easy, few errors) and <b>accessible</b> (it works for people with disabilities too).', run: function (a) {
        a.show('uxb1-w-q'); a.flash('uxb1-w-q');
      }, wait: 3800 },
      { line: wN.at('h3', 'g1', 'g2'), say: 'Jesse James Garrett splits the work into <b>five planes</b>: strategy at the bottom, the visible surface on top. Most UI work is on the surface.', run: function (a) {
        a.show('uxb1-w-pl'); a.flash('uxb1-w-p0');
      }, wait: 3800 },
      { line: wN.at('p2', 'g2'), say: 'The fixes are not about colour. Show <b>free times live</b> and <b>keep what he typed</b> when a field is wrong. Kenta books in one go.', run: function (a) {
        a.text('uxb1-w-f1', 'Free times shown live'); a.text('uxb1-w-f3', 'Form keeps input');
        tone(a, 'uxb1-w-f1 uxb1-w-f3', 'green'); tone(a, 'uxb1-w-n0 uxb1-w-n1 uxb1-w-n2 uxb1-w-n3 uxb1-w-n4', 'green');
        mood(a, 'uxb1-w-ken', 'hap'); a.flash('uxb1-w-f1 uxb1-w-f3');
      }, wait: 3800 },
      { line: wN.at('h4', 'm1'), say: f('Measure before and after with <b>{0} test users</b>: finished {1}% → {2}%, minutes {3} → {4}, errors seen {5} → {6}.', W_N, pct(W_OK_B, W_N), pct(W_OK_A, W_N), W_MIN_B, W_MIN_A, W_ERR_B, W_ERR_A), run: function (a) {
        a.show('uxb1-w-m');
        a.later(500, function () {
          a.set('uxb1-w-m0', pct(W_OK_B, W_N) + '% → ' + pct(W_OK_A, W_N) + '%');
          a.set('uxb1-w-m1', W_MIN_B + ' → ' + W_MIN_A);
          a.set('uxb1-w-m2', W_ERR_B + ' → ' + W_ERR_A);
          tone(a, 'uxb1-w-m', 'green');
        });
      }, wait: 4000 },
      { line: wN.at('h5', 'k1'), say: 'Design the <b>journey</b>, not just the screen.', run: function (a) {
        a.show('uxb1-w-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Users and Top Tasks ======================= */
  var tN = notes('ux-users-tasks', [
    ['t', '# Users and Top Tasks'],
    ['i', 'Design for real people doing real tasks'],
    ['b0', ''],
    ['h1', '# Learn about users'],
    ['r1', '- Talk to 5–8 people, watch them do the task'],
    ['r2', '- Write what they do, not what you guess'],
    ['b1', ''],
    ['h2', '# Find patterns'],
    ['a1', '- Group the notes into themes (affinity map)'],
    ['a2', '- A persona = one group, built from evidence'],
    ['b2', ''],
    ['h3', '# Top tasks'],
    ['v1', '- List the tasks; users pick their top 3'],
    ['v2', '- A few tasks get most of the votes'],
    ['v3', '- Make those fast; the long tail can wait'],
    ['b3', ''],
    ['h4', '# Write the need as a job story'],
    ['j1', '- When …, I want to …, so I can …'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['k1', '- Evidence first, then design for the top tasks']
  ]);
  var T_NOTES = [
    ['Reads on the train', 0], ['Renews on the phone', 0], ['Hates queues at the desk', 0],
    ['Brings two kids', 1], ['Looks for story time', 1], ['Reserves picture books', 1]
  ];
  var T_TASKS = [['Renew a loan', 140], ['Search the catalogue', 120], ['Reserve a book', 90], ['Opening hours', 60], ['Events calendar', 25], ['Donate books', 15], ['Library news', 10]];
  var T_VOTERS = 200, T_TOTAL = 0;
  T_TASKS.forEach(function (t) { T_TOTAL += t[1]; });
  var T_TOP = T_TASKS[0][1] + T_TASKS[1][1] + T_TASKS[2][1];
  var T_SHARE = pct(T_TOP, T_TOTAL), T_MAX = T_TASKS[0][1];
  if (T_TOTAL !== 460 || T_TOP !== 350 || T_SHARE !== 76 || T_TOTAL > T_VOTERS * 3) throw new Error('ux-users-tasks: data drifted');
  for (var tk = 1; tk < T_TASKS.length; tk++) if (T_TASKS[tk][1] > T_TASKS[tk - 1][1]) throw new Error('ux-users-tasks: tasks not sorted');
  var tPos = function (k, grouped) {
    if (!grouped) return [[24, 52], [200, 40], [110, 120], [250, 128], [40, 196], [196, 206]][k];
    var g = T_NOTES[k][1], n = 0;
    for (var j = 0; j < k; j++) if (T_NOTES[j][1] === g) n++;
    return [24 + g * 186, 64 + n * 52];
  };
  S.push({
    level: 'core', id: 'ux-users-tasks', title: 'Users and Top Tasks', pillar: 'Research', file: 'users-tasks.md',
    tag: 'Learn what real users do, group it into <b>patterns</b>, and design first for the <b>top tasks</b>.',
    code: tN.code,
    html:
      I('uxb1-t-g0', 14, 34, '<span class="uxb-zl">Commuter readers</span>', { w: 178, h: 214, cls: 'uxb-zone blue hidden' }) +
      I('uxb1-t-g1', 200, 34, '<span class="uxb-zl">Parents with kids</span>', { w: 178, h: 214, cls: 'uxb-zone green hidden' }) +
      T_NOTES.map(function (n, k) {
        var p = tPos(k, false);
        return I('uxb1-t-s' + k, p[0], p[1], n[0], { w: 150, cls: 'uxb-sticky amber hidden' });
      }).join('') +
      I('uxb1-t-home', 24, 40, '<div class="uxb-ph-t">City Library</div>' +
        '<div class="uxb-ph-btn">' + T_TASKS[0][0] + '</div><div class="uxb-ph-btn">' + T_TASKS[1][0] + '</div><div class="uxb-ph-btn">' + T_TASKS[2][0] + '</div>' +
        '<div class="uxb-ph-btn uxb-ghost">More…</div>', { w: 170, cls: 'uxb-phone uxb1-home blue hidden' }) +
      I('uxb1-t-tail', 210, 70, '<div class="hd">Under “More…”</div><div class="uxb-cap">' + T_TASKS.slice(3).map(function (t) { return t[0]; }).join(' · ') + '</div>', { w: 168, cls: 'card gray hidden' }) +
      I('uxb1-t-per', 14, 262, '<div class="hd">Persona: Haruka, 34</div><div class="uxb-cap">Commutes 40 min · borrows e-books · renews on her phone</div>' +
        '<div class="uxb-row"><span>Based on</span><b>4 of 6 interviews</b></div>', { w: 364, cls: 'card blue hidden' }) +
      I('uxb1-t-bars', 396, 34, '<div class="hd">Top 3 tasks · ' + T_VOTERS + ' users</div>' + T_TASKS.map(function (t, k) {
        return '<div class="uxb-brow" id="uxb1-t-r' + k + '"><span>' + t[0] + '</span><div class="uxb-track"><i class="uxb-fill" id="uxb1-t-b' + k + '"></i></div><b>' + t[1] + '</b></div>';
      }).join('') + '<div class="uxb-cap" id="uxb1-t-sum">' + f('Top 3 = {0} of {1} votes = {2}%', T_TOP, T_TOTAL, T_SHARE) + '</div>', { w: 384, cls: 'card gray hidden' }) +
      I('uxb1-t-job', 396, 300, '<div class="hd">Job story</div>When my loan is due on a busy day, I want to renew it in seconds, so I can avoid a late fee.', { w: 384, cls: 'card purple hidden' }) +
      moral('uxb1-t-moral', 'Evidence first, then design for the top tasks'),
    steps: [
      { line: tN.at('t', 'i', 'h1', 'r1'), say: 'A city library wants a new app. The team first <b>talks to six users</b> and watches them borrow and return books.', run: function (a) {
        T_NOTES.forEach(function (n, k) { a.later(160 * k, function () { a.show('uxb1-t-s' + k); }); });
      }, wait: 3400 },
      { line: tN.at('r2'), say: 'Each sticky note is something a user <b>did or said</b>, not a guess like “users want more features”.', run: function (a) {
        a.flash('uxb1-t-s0 uxb1-t-s3');
      }, wait: 3200 },
      { line: tN.at('h2', 'a1'), say: 'Grouping the notes shows <b>two patterns</b>: commuters who read on the train, and parents who come with children. This is an <b>affinity map</b>.', run: function (a) {
        a.show('uxb1-t-g0 uxb1-t-g1');
        T_NOTES.forEach(function (n, k) { var p = tPos(k, true); a.move('uxb1-t-s' + k, p[0], p[1]); tone(a, 'uxb1-t-s' + k, n[1] ? 'green' : 'blue'); });
      }, wait: 3800 },
      { line: tN.at('a2'), say: 'A <b>persona</b> sums up one group as a person. Haruka is built from four real interviews, so the team can trust her.', run: function (a) {
        a.show('uxb1-t-per'); a.flash('uxb1-t-per');
      }, wait: 3600 },
      { line: tN.at('h3', 'v1'), say: f('Next, a <b>top tasks</b> survey: {0} users each pick the three tasks that matter most to them.', T_VOTERS), run: function (a) {
        a.show('uxb1-t-bars'); a.hide('uxb1-t-sum');
        T_TASKS.forEach(function (t, k) { a.later(120 * k, function () { a.css('uxb1-t-b' + k, 'width', pct(t[1], T_MAX) + '%'); }); });
      }, wait: 3600 },
      { line: tN.at('v2'), say: f('The votes are uneven. The top three tasks get <b>{0} of {1}</b> votes: <b>{2}%</b>. The other four share the rest.', T_TOP, T_TOTAL, T_SHARE), run: function (a) {
        a.show('uxb1-t-sum'); a.add('uxb1-t-r0 uxb1-t-r1 uxb1-t-r2', 'uxb-top');
        [3, 4, 5, 6].forEach(function (k) { a.css('uxb1-t-b' + k, '--c', 'var(--gray)'); });
        a.flash('uxb1-t-sum');
      }, wait: 3800 },
      { line: tN.at('v3'), say: 'So the home screen gives the top three tasks <b>big buttons</b>. The long tail still exists, one tap away under “More…”.', run: function (a) {
        T_NOTES.forEach(function (n, k) { a.hide('uxb1-t-s' + k); }); a.hide('uxb1-t-g0 uxb1-t-g1');
        a.show('uxb1-t-home uxb1-t-tail'); a.flash('uxb1-t-home');
      }, wait: 3800 },
      { line: tN.at('h4', 'j1'), say: 'Write the need as a <b>job story</b>: the situation, the goal and the reason. It keeps the team on the user’s real problem.', run: function (a) {
        a.show('uxb1-t-job'); a.flash('uxb1-t-job');
      }, wait: 3600 },
      { line: tN.at('h5', 'k1'), say: 'Gather <b>evidence</b> first, then design for the top tasks.', run: function (a) {
        a.show('uxb1-t-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. User Flows ======================= */
  var fN = notes('ux-flows', [
    ['t', '# User Flows'],
    ['i', 'The path a user takes from entry to goal'],
    ['b0', ''],
    ['h1', '# Draw it'],
    ['d1', '- Entry point: where the user starts'],
    ['d2', '- Boxes = steps, diamonds = decisions'],
    ['d3', '- End: the goal is reached'],
    ['b1', ''],
    ['h2', '# Look for trouble'],
    ['x1', '- Dead ends: no way forward or back'],
    ['x2', '- Steps that only help the system'],
    ['x3', '- Errors the design could prevent'],
    ['b2', ''],
    ['h3', '# Simplify'],
    ['s1', '- Remove or merge steps'],
    ['s2', '- Check input as the user types'],
    ['s3', '- Always offer a way back'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', '- Fewer steps, no dead ends']
  ]);
  var F_OLD = ['Login screen', 'Tap “Forgot?”', 'Enter email', 'Security question', 'Open email', 'Set password', 'Log in again'];
  var F_NEW = ['Tap “Forgot?”', 'Enter email', 'Type 6-digit code', 'Set password'];
  var F_DEC_OLD = 2, F_DEAD_OLD = 1, F_DEC_NEW = 0, F_DEAD_NEW = 0;
  if (F_OLD.length !== 7 || F_NEW.length !== 4 || F_OLD.length - F_NEW.length !== 3) throw new Error('ux-flows: data drifted');
  var fX = function (k) { return 20 + k * 110; };
  var fXn = function (k) { return 130 + k * 140; };
  S.push({
    level: 'core', id: 'ux-flows', title: 'User Flows', pillar: 'Structure', file: 'user-flows.md',
    tag: 'Draw the path from <b>entry</b> to <b>goal</b>, then cut steps and remove dead ends.',
    code: fN.code,
    html:
      svg(wire('uxb1-f-w0', 'M 30 96 L 790 96', { cls: 'hidden' }) +
        wire('uxb1-f-w1', 'M 395 118 L 395 168', { cls: 'hidden' }) +
        wire('uxb1-f-w2', 'M 615 118 L 615 168', { cls: 'hidden' }) +
        wire('uxb1-f-w3', 'M 130 318 L 690 318', { cls: 'hidden' })) +
      I('uxb1-f-start', 20, 34, 'Entry', { w: 90, cls: 'uxb-tag blue hidden' }) +
      I('uxb1-f-goal', 680, 34, 'Goal', { w: 100, cls: 'uxb-tag green hidden' }) +
      F_OLD.map(function (s, k) {
        return I('uxb1-f-o' + k, fX(k), 74, s, { w: 100, cls: 'uxb-node gray hidden' + (k === 0 || k === F_OLD.length - 1 ? ' uxb-end' : '') });
      }).join('') +
      I('uxb1-f-d0', 355, 162, 'Right answer?', { w: 80, h: 80, cls: 'uxb-dec amber hidden' }) +
      I('uxb1-f-d1', 575, 162, 'Strong enough?', { w: 80, h: 80, cls: 'uxb-dec amber hidden' }) +
      I('uxb1-f-dead', 220, 186, 'No → locked out 24 h', { w: 126, cls: 'uxb-tag red hidden' }) +
      I('uxb1-f-err', 440, 186, 'No → start again', { w: 126, cls: 'uxb-tag red hidden' }) +
      I('uxb1-f-cnt', 20, 156, '<div class="hd">Count</div>' +
        '<div class="uxb-row"><span>Steps</span><b id="uxb1-f-c0">' + F_OLD.length + '</b></div>' +
        '<div class="uxb-row"><span>Decisions</span><b id="uxb1-f-c1">' + F_DEC_OLD + '</b></div>' +
        '<div class="uxb-row"><span>Dead ends</span><b id="uxb1-f-c2">' + F_DEAD_OLD + '</b></div>', { w: 190, cls: 'card amber hidden' }) +
      F_NEW.map(function (s, k) {
        return I('uxb1-f-n' + k, fXn(k), 296, s, { w: 120, cls: 'uxb-node green hidden' + (k === F_NEW.length - 1 ? ' uxb-end' : '') });
      }).join('') +
      I('uxb1-f-live', 676, 344, 'Rules tick green as you type', { w: 120, cls: 'uxb-tag green hidden' }) +
      I('uxb1-f-auto', 20, 352, 'Then logged in automatically', { w: 200, cls: 'uxb-tag blue hidden' }) +
      moral('uxb1-f-moral', 'Fewer steps, no dead ends'),
    steps: [
      { line: fN.at('t', 'i'), say: 'A user forgot their password. A <b>user flow</b> shows every step from where they start to the goal: back in their account.', run: function (a) {
        a.show('uxb1-f-start uxb1-f-goal'); a.flash('uxb1-f-start uxb1-f-goal');
      }, wait: 3400 },
      { line: fN.at('h1', 'd1', 'd2', 'd3'), say: f('Today’s flow has <b>{0} steps</b>, from the login screen back to the login screen.', F_OLD.length), run: function (a) {
        a.show('uxb1-f-w0'); a.draw('uxb1-f-w0');
        F_OLD.forEach(function (s, k) { a.later(150 * k, function () { a.show('uxb1-f-o' + k); }); });
      }, wait: 3600 },
      { line: fN.at('d2', 'h2', 'x1'), say: 'Diamonds are <b>decisions</b>. A wrong security answer locks the user out for a day: a <b>dead end</b>.', run: function (a) {
        a.show('uxb1-f-w1 uxb1-f-w2 uxb1-f-d0 uxb1-f-d1 uxb1-f-dead uxb1-f-err'); a.draw('uxb1-f-w1 uxb1-f-w2');
        tone(a, 'uxb1-f-o3 uxb1-f-o5', 'amber'); a.flash('uxb1-f-dead');
      }, wait: 3800 },
      { line: fN.at('x1', 'x2', 'x3'), say: f('Count it: <b>{0} steps</b>, <b>{1} decisions</b>, <b>{2} dead end</b>. Each one is a place where people give up.', F_OLD.length, F_DEC_OLD, F_DEAD_OLD), run: function (a) {
        a.show('uxb1-f-cnt'); a.flash('uxb1-f-cnt');
      }, wait: 3600 },
      { line: fN.at('x2', 's1'), say: 'Some steps only help the system. The security question and the second login can go: the email code already proves who you are.', run: function (a) {
        a.add('uxb1-f-o0 uxb1-f-o3 uxb1-f-o6', 'uxb-cut'); a.hide('uxb1-f-dead'); a.flash('uxb1-f-o3');
      }, wait: 3800 },
      { line: fN.at('h3', 's1'), say: f('The new flow has <b>{0} steps</b>. A short code in the email replaces opening a link in another app.', F_NEW.length), run: function (a) {
        a.show('uxb1-f-w3'); a.draw('uxb1-f-w3');
        F_NEW.forEach(function (s, k) { a.later(180 * k, function () { a.show('uxb1-f-n' + k); }); });
      }, wait: 3600 },
      { line: fN.at('x3', 's2'), say: 'The password rules <b>tick green as you type</b>, so “not strong enough” never sends anyone back to the start.', run: function (a) {
        a.show('uxb1-f-live'); a.add('uxb1-f-o5 uxb1-f-d1 uxb1-f-err', 'uxb-cut'); a.flash('uxb1-f-live');
      }, wait: 3600 },
      { line: fN.at('s3', 's1'), say: f('After the new password the user is <b>logged in automatically</b>. Steps {0} → {1}, dead ends {2} → {3}.', F_OLD.length, F_NEW.length, F_DEAD_OLD, F_DEAD_NEW), run: function (a) {
        a.show('uxb1-f-auto');
        a.set('uxb1-f-c0', F_OLD.length + ' → ' + F_NEW.length); a.set('uxb1-f-c1', F_DEC_OLD + ' → ' + F_DEC_NEW); a.set('uxb1-f-c2', F_DEAD_OLD + ' → ' + F_DEAD_NEW);
        tone(a, 'uxb1-f-cnt', 'green');
      }, wait: 3800 },
      { line: fN.at('h4', 'k1'), say: '<b>Fewer steps</b>, no dead ends.', run: function (a) {
        a.show('uxb1-f-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-what': {
      facts: [
        ['UX', 'user experience: everything a person meets while trying to reach a goal with a product or service'],
        ['UI', 'user interface: the screens, controls and text a person uses'],
        ['Usability', 'how easily people can learn a product, use it without errors and reach their goal (ISO 9241-11 speaks of effectiveness, efficiency and satisfaction)'],
        ['Five planes', 'Jesse James Garrett’s model: strategy, scope, structure, skeleton, surface, from abstract to concrete']
      ],
      pitfalls: [
        'Treating UX as “making it pretty”: most problems sit in the flow, content and rules, not the colours.',
        'Designing for yourself: you know the product too well to see where newcomers get stuck.',
        'Judging a design by opinion in a meeting instead of watching real users try it.'
      ],
      uses: [
        'Booking, sign-up and checkout journeys where every lost user is lost revenue.',
        'Internal tools: a clearer screen saves staff minutes on every task, every day.'
      ],
      interview: [
        { q: 'What is the difference between UX and UI?', a: 'UI is the screens and controls. UX is the whole experience of reaching a goal, including the flow, content, speed, support and what happens outside the screen. A beautiful UI can still give a bad UX.' },
        { q: 'How would you show that a redesign improved UX?', a: 'Test the same tasks before and after with real users and compare task success, time on task and errors, then confirm with live data such as completion rate.' }
      ]
    },
    'ux-users-tasks': {
      facts: [
        ['User interview', 'a one-to-one talk about past behaviour (“tell me about the last time you…”), not about wishes'],
        ['Affinity map', 'research notes grouped by similarity to find themes'],
        ['Persona', 'a short profile of one user group, built from research data'],
        ['Top tasks', 'a survey method: users pick their most important tasks from a long list; a few tasks usually get most votes'],
        ['Job story', '“When [situation], I want to [motivation], so I can [outcome]”']
      ],
      pitfalls: [
        'Personas invented in a meeting with no research behind them.',
        'Asking “Would you use feature X?”: people are poor at predicting their own behaviour.',
        'Giving every task equal space on the home screen, so the important ones get lost.'
      ],
      uses: [
        'Choosing what goes on a home screen or main menu.',
        'Agreeing on priorities with stakeholders using data instead of opinions.'
      ],
      interview: [
        { q: 'How many users do you interview, and what do you ask?', a: 'Often 5–8 per user group, until the answers start to repeat. I ask about real past events and watch them do the task, rather than asking what they would like.' }
      ]
    },
    'ux-flows': {
      facts: [
        ['User flow', 'a diagram of the steps and decisions a user takes from an entry point to a goal'],
        ['Happy path', 'the flow when everything goes right'],
        ['Dead end', 'a state with no clear way forward or back'],
        ['Inline validation', 'checking input while the user types instead of after they submit']
      ],
      pitfalls: [
        'Drawing only the happy path and forgetting errors, timeouts and the back button.',
        'Keeping steps that exist only because of how the back end works.',
        'Counting screens instead of decisions and waits, which are often the real cost.'
      ],
      uses: [
        'Planning sign-up, password reset, checkout and cancellation journeys.',
        'Explaining a change to developers and testers before any screen is drawn.'
      ],
      interview: [
        { q: 'How do you simplify a long flow?', a: 'Map it, count steps, decisions and dead ends, remove steps that do not help the user, prevent errors with inline checks, and always offer a way back.' }
      ]
    }
  });
})();
