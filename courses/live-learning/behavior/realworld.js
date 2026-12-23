/* How Human Behaviour Works — Real world lessons (level 'pro'): behaviour science applied at work.
 * 1. a habit app that keeps users, 2. getting a team to adopt a new tool (COM-B),
 * 3. pricing plans and the decoy effect, 4. nudge or dark pattern? (an ethics audit).
 * Stage is 800 x 450 px. The right panel shows plain-language NOTES (lang: 'notes'); a step's `line`
 * is the 0-indexed notes line it highlights.
 * Every number on stage is computed from the fixed data next to its lesson, with a check that throws
 * if it drifts. Every step paints its full end state through a view() function, so a deep link or
 * fast-forward lands on the same picture as live playback.
 * All companies and people are fictional. CSS: realworld.css (every class and id prefixed dbh-p-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, idl, t) { a.rm(idl, TONES); if (t) a.add(idl, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var pc = function (n, d) { return Math.round(100 * n / d); };
  var money = function (v) { return '$' + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* show exactly the ids in `on` among the toggleable ids in `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  /* a horizontal meter row: label · track · value */
  var mrow = function (id, label, cls) {
    return '<div class="dbh-p-mr ' + (cls || '') + '" id="' + id + '"><i>' + label + '</i><span class="dbh-p-tr"><i id="' + id + '-b"></i></span><b id="' + id + '-v">–</b></div>';
  };
  var setRow = function (a, id, w, label) { a.css(id + '-b', 'width', w + '%'); a.text(id + '-v', label); };
  /* the track's person figure (styled by track.css .bh-p) */
  var FIG = '<svg viewBox="0 0 30 46" aria-hidden="true"><circle cx="15" cy="9" r="8"/><path d="M2 46 V33 a13 13 0 0 1 26 0 V46 Z"/></svg>';
  var person = function (id, x, y, w, cls) { return I(id, x, y, FIG, { w: w, h: Math.round(w * 46 / 30), cls: 'bh-p ' + (cls || 'gray') }); };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small>' + sub + '</small>', { w: w, h: h, cls: 'dbh-p-box ' + (cls || 'gray') + ' hidden' });
  };

  var S = [];

  /* ======================= 1. Case: a habit app that keeps users ======================= */
  /* still active out of 1,000 sign-ups on [day 0, day 1, day 7, day 30] */
  var HA = { A: [1000, 520, 210, 80], B: [1000, 610, 330, 150] };
  var HA_DAYS = ['Day 1', 'Day 7', 'Day 30'];
  var HA_R30 = [pc(HA.A[3], HA.A[0]), pc(HA.B[3], HA.B[0])];
  var HA_BRK = { n: 400, quitNo: 180, quitFr: 100 };      /* users who broke a streak; quit within a week */
  var HA_Q = [pc(HA_BRK.quitNo, HA_BRK.n), pc(HA_BRK.quitFr, HA_BRK.n)];
  var HA_LIFT = (HA.B[3] / HA.A[3]).toFixed(1);
  if (HA_R30.join() !== '8,15' || HA_Q.join() !== '45,25' || HA_LIFT !== '1.9' ||
      HA.A.some(function (v, k) { return k && v > HA.A[k - 1]; }) || HA.B.some(function (v, k) { return k && v > HA.B[k - 1]; })) throw new Error('bh-habit-app: data');

  var HA_ROWS = [
    ['Cue', 'a random push at noon', 'after my morning coffee'],
    ['Effort', 'a 15-minute first lesson', 'a 2-minute first lesson'],
    ['Reward', 'points at the very end', 'progress bar fills at once'],
    ['Repeat', 'whenever there is time', 'same time, same place']
  ];
  var HA_BASE = 260, HA_SC = 0.2, HA_GX = [446, 562, 678], HA_BW = 38;
  var haBarX = function (g, v) { return HA_GX[g] + v * (HA_BW + 6); };
  var haBar = function (v, g) {
    var id = 'dbh-p-hb' + v + g, x = haBarX(g, v);
    return I(id, x, HA_BASE, '', { w: HA_BW, h: 0, cls: 'dbh-p-bar dbh-p-zero ' + (v ? 'green' : 'gray') }) +
      I(id + 'v', x - 6, HA_BASE - 20, '–', { w: HA_BW + 12, cls: 'dbh-p-bv ' + (v ? 'green' : 'gray') + ' hidden' });
  };
  var haSetBars = function (a, v, on) {
    var d = v ? HA.B : HA.A;
    range(3).forEach(function (g) {
      var id = 'dbh-p-hb' + v + g, h = on ? Math.round(d[g + 1] * HA_SC) : 0;
      a.css(id, 'height', h + 'px'); a.css(id, 'top', (HA_BASE - h) + 'px');
      if (on) a.rm(id, 'dbh-p-zero'); else a.add(id, 'dbh-p-zero');
      a.move(id + 'v', haBarX(g, v) - 6, HA_BASE - h - 20);
      a.text(id + 'v', String(d[g + 1]));
      if (on) a.show(id + 'v'); else a.hide(id + 'v');
    });
  };
  var HA_ALL = ['dbh-p-hl', 'dbh-p-hc', 'dbh-p-hs', 'dbh-p-hm'];
  /* s: { loop: rows redesigned (-1 = card hidden), A, B: bars shown, r30: show day-30 rates, streak: 0 | 1 | 2, moral } */
  var haView = function (a, s) {
    var on = ['dbh-p-hc'];
    if (s.loop >= 0) on.push('dbh-p-hl');
    if (s.streak) on.push('dbh-p-hs');
    if (s.moral) on.push('dbh-p-hm');
    paint(a, HA_ALL, on);
    HA_ROWS.forEach(function (r, k) {
      if (k < s.loop) a.add('dbh-p-hr' + k, 'dbh-p-done'); else a.rm('dbh-p-hr' + k, 'dbh-p-done');
      a.rm('dbh-p-hr' + k, 'glow');
    });
    if (s.loop > 0 && s.loop <= HA_ROWS.length && !s.B) a.add('dbh-p-hr' + (s.loop - 1), 'glow');
    haSetBars(a, 0, s.A); haSetBars(a, 1, s.B);
    a.text('dbh-p-h30', s.r30 ? '<span class="gray">A · ' + HA_R30[0] + '%</span> → <span class="green">B · ' + HA_R30[1] + '%</span>' : '');
    setRow(a, 'dbh-p-hq0', s.streak >= 1 ? HA_Q[0] : 0, s.streak >= 1 ? HA_Q[0] + '%' : '–');
    setRow(a, 'dbh-p-hq1', s.streak >= 2 ? HA_Q[1] : 0, s.streak >= 2 ? HA_Q[1] + '%' : '–');
  };

  S.push({
    level: 'pro', id: 'bh-habit-app', title: 'Case: A Habit App That Keeps Users', pillar: 'Product',
    file: 'pebble-habits.md',
    tag: 'Pebble, a language app, loses most new users in a week. Redesigning the <b>cue, effort and reward</b> nearly doubles day-30 retention.',
    code: [
      '# Case: Pebble, a language-learning app',
      'Goal: more learners still active on day 30',
      'Cohort A (old onboarding): 1,000 sign-ups',
      '- Day 1: 520 · Day 7: 210 · Day 30: 80',
      'Diagnosis: no stable cue, a big first task',
      '',
      '# Redesign with the habit loop',
      '1. Cue: “After my morning coffee…”',
      '2. Easy: a 2-minute first lesson',
      '3. Reward: progress shown at once',
      '4. Repeat: same time, same place each day',
      '',
      '# Test it: cohort B, 1,000 sign-ups',
      '- Day 1: 610 · Day 7: 330 · Day 30: 150',
      'Day-30 retention: 8% → 15%',
      '',
      '# Trade-off: streaks',
      '- Streaks lift daily opens…',
      '- …but a broken streak can make people quit',
      '- Fix: one “streak freeze” per week',
      'Quit after a break: 45% → 25%',
      '',
      'Lesson: design the cue and the first win'
    ].join('\n'),
    html: svg() +
      I('dbh-p-hl', 20, 30, '<div class="hd">habit loop · before → after</div>' +
        HA_ROWS.map(function (r, k) {
          return '<div class="dbh-p-lr" id="dbh-p-hr' + k + '"><span class="dbh-p-lk">' + r[0] + '</span>' +
            '<span class="dbh-p-lt"><s>' + r[1] + '</s><b>' + r[2] + '</b></span></div>';
        }).join(''), { w: 370, cls: 'card blue hidden' }) +
      I('dbh-p-hc', 410, 30, '<div class="hd">still active · of 1,000 sign-ups</div>' +
        '<div class="dbh-p-leg"><span class="dbh-p-key gray"></span>A · old onboarding<span class="dbh-p-key green"></span>B · new</div>' +
        '<div class="dbh-p-r30" id="dbh-p-h30"></div>', { w: 370, h: 262, cls: 'card gray hidden' }) +
      I('dbh-p-hax', 426, HA_BASE, '', { w: 338, h: 2, cls: 'dbh-p-axis' }) +
      HA_DAYS.map(function (d, g) { return I('dbh-p-hd' + g, HA_GX[g] - 6, HA_BASE + 6, d, { w: 2 * HA_BW + 18, cls: 'dbh-p-tick' }); }).join('') +
      range(3).map(function (g) { return haBar(0, g) + haBar(1, g); }).join('') +
      I('dbh-p-hs', 20, 306, '<div class="hd">after a broken streak · ' + HA_BRK.n + ' users · quit within a week</div>' +
        '<div class="dbh-p-two">' + mrow('dbh-p-hq0', 'no freeze', 'red') + mrow('dbh-p-hq1', '1 freeze a week', 'green') + '</div>',
        { w: 760, cls: 'card amber hidden' }) +
      moral('dbh-p-hm', 'Design the cue and the first easy win — then count who is still there on day 30'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Pebble gets 1,000 sign-ups a week. With the old onboarding only <b>' + HA.A[3] + '</b> are still active on day 30: <b>' + HA_R30[0] + '%</b>.', run: function (a) {
        haView(a, { loop: -1, A: true });
        a.flash('dbh-p-hb02v', 'pulse');
      }, wait: 3000 },
      { line: [4], say: 'Look at the old design through the habit loop: a random cue, a <b>big</b> first task, a late reward, no fixed time. Nothing can become automatic.', run: function (a) {
        haView(a, { loop: 0, A: true });
      }, wait: 3200 },
      { line: [6, 7], say: '<b>Cue:</b> the learner ties the lesson to something they already do every day — “after my morning coffee”.', run: function (a) {
        haView(a, { loop: 1, A: true });
      }, wait: 2800 },
      { line: [8], say: '<b>Effort:</b> the first lesson shrinks from 15 minutes to <b>2</b>. Starting is the hard part, so make it tiny.', run: function (a) {
        haView(a, { loop: 2, A: true });
      }, wait: 2800 },
      { line: [9], say: '<b>Reward:</b> progress shows the moment a lesson ends, not after a long session.', run: function (a) {
        haView(a, { loop: 3, A: true });
      }, wait: 2600 },
      { line: [10], say: '<b>Repeat:</b> the same time and place each day. A stable context is what turns a choice into a habit.', run: function (a) {
        haView(a, { loop: 4, A: true });
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'Cohort B, 1,000 new sign-ups with the new design: <b>' + HA.B[3] + '</b> still active on day 30. Retention goes from ' + HA_R30[0] + '% to <b>' + HA_R30[1] + '%</b>, about ' + HA_LIFT + '×.', run: function (a) {
        haView(a, { loop: 4, A: true, B: true, r30: true });
        a.flash('dbh-p-hb12v', 'pulse');
      }, wait: 3400 },
      { line: [16, 17, 18], say: 'A trade-off: streaks bring people back daily, but of ' + HA_BRK.n + ' users who broke a streak, <b>' + HA_Q[0] + '%</b> quit within a week. The loss felt bigger than the habit.', run: function (a) {
        haView(a, { loop: 4, A: true, B: true, r30: true, streak: 1 });
        a.flash('dbh-p-hq0', 'shake');
      }, wait: 3400 },
      { line: [19, 20], say: 'One “streak freeze” per week lets a missed day pass without losing everything. Quitting after a break falls to <b>' + HA_Q[1] + '%</b>.', run: function (a) {
        haView(a, { loop: 4, A: true, B: true, r30: true, streak: 2 });
      }, wait: 3200 },
      { line: [22], say: 'A habit app wins on the <b>cue</b> and the <b>first easy win</b>, and checks every “sticky” feature against who stays.', run: function (a) {
        haView(a, { loop: 4, A: true, B: true, r30: true, streak: 2, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Case: getting a team to adopt a new tool (COM-B) ======================= */
  var CW = { staff: 200, weeks: ['week 0', 'week 2', 'week 4', 'week 6'], users: [60, 116, 144, 172] };
  /* why non-adopters (staff - users[0]) still used the old form: [barrier, quote, count, tone] */
  var CW_WHY = [
    ['Capability', '“I don’t know how”', 28, 'blue'],
    ['Opportunity', '“The old form is easier”', 70, 'amber'],
    ['Motivation', '“I don’t see the point”', 42, 'purple']
  ];
  var CW_NON = CW.staff - CW.users[0];
  var CW_PCT = CW.users.map(function (u) { return pc(u, CW.staff); });
  var CW_WP = CW_WHY.map(function (w) { return pc(w[2], CW_NON); });
  var CW_FIG = CW.users.map(function (u) { return Math.round(u / 10); });
  var CW_TOP = CW_WP.indexOf(Math.max.apply(null, CW_WP));
  if (sum(CW_WHY.map(function (w) { return w[2]; })) !== CW_NON || CW_PCT.join() !== '30,58,72,86' || CW_WP.join() !== '20,50,30' ||
      CW_FIG.join() !== '6,12,14,17' || CW_TOP !== 1 || 100 - CW_PCT[3] !== 14) throw new Error('bh-change-at-work: data');

  /* [step barrier index, title, sub] — fixed in order of the biggest barrier first */
  var CW_FIX = [
    [1, '1 · Opportunity', 'default link · old form retired'],
    [0, '2 · Capability', '10-min demo · one-page guide'],
    [2, '3 · Motivation', 'leads go first · team progress']
  ];
  var CW_FX = [20, 280, 540];
  var cwY = function (k) { return 30 + 74 * k; };
  var CW_ALL = ['dbh-p-cp', 'dbh-p-ca', 'dbh-p-cb0', 'dbh-p-cb1', 'dbh-p-cb2', 'dbh-p-cbh', 'dbh-p-cmemo', 'dbh-p-cfair',
    'dbh-p-cf0', 'dbh-p-cf1', 'dbh-p-cf2', 'dbh-p-cm'].concat(range(20).map(function (k) { return 'dbh-p-cg' + k; }));
  /* s: { wk: weeks reached (0..3), com: show COM-B, why: survey filled, memo, fix: fixes shown (0..3), fair, moral } */
  var cwView = function (a, s) {
    var on = ['dbh-p-cp', 'dbh-p-ca'].concat(range(20).map(function (k) { return 'dbh-p-cg' + k; }));
    if (s.com) on.push('dbh-p-cb0', 'dbh-p-cb1', 'dbh-p-cb2', 'dbh-p-cbh');
    if (s.memo) on.push('dbh-p-cmemo');
    if (s.fair) on.push('dbh-p-cfair');
    range(s.fix || 0).forEach(function (k) { on.push('dbh-p-cf' + k); });
    if (s.moral) on.push('dbh-p-cm');
    paint(a, CW_ALL, on);
    range(20).forEach(function (k) {
      tone(a, 'dbh-p-cg' + k, k < CW_FIG[s.wk] ? 'green' : (s.fair ? 'amber' : 'gray'));
    });
    a.text('dbh-p-cpn', CW.users[s.wk] + ' of ' + CW.staff + ' use it');
    range(4).forEach(function (w) {
      if (w <= s.wk) a.rm('dbh-p-cw' + w, 'dbh-p-off'); else a.add('dbh-p-cw' + w, 'dbh-p-off');
      setRow(a, 'dbh-p-cw' + w, w <= s.wk ? CW_PCT[w] : 0, w <= s.wk ? CW_PCT[w] + '%' : '–');
    });
    CW_WHY.forEach(function (w, k) {
      a.css('dbh-p-cb' + k + '-b', 'width', (s.why ? CW_WP[k] * 2 : 0) + '%');
      a.text('dbh-p-cb' + k + '-v', s.why ? CW_WP[k] + '%' : '–');
      var fixed = CW_FIX.some(function (f, j) { return j < (s.fix || 0) && f[0] === k; });
      tone(a, 'dbh-p-cb' + k, fixed ? 'green' : w[3]);
      a.rm('dbh-p-cb' + k, 'glow');
    });
    if (s.why && !s.fix && !s.memo) a.add('dbh-p-cb' + CW_TOP, 'glow');
    if (s.memo && !s.fix) a.add('dbh-p-cb2', 'glow');
    a.rm('dbh-p-cf0 dbh-p-cf1 dbh-p-cf2', 'glow');
    if (s.fix && !s.fair) a.add('dbh-p-cf' + (s.fix - 1), 'glow');
    if (s.com) a.draw('dbh-p-cw-0 dbh-p-cw-1 dbh-p-cw-2'); else a.rm('dbh-p-cw-0 dbh-p-cw-1 dbh-p-cw-2', 'drawn');
  };

  S.push({
    level: 'pro', id: 'bh-change-at-work', title: 'Case: Getting a Team to Adopt a New Tool', pillar: 'Change',
    file: 'ridgeline-change.md',
    tag: 'A memo got 30% of Ridgeline Freight onto a new expense tool. Finding the <b>real barrier</b> with COM-B got it to 86%.',
    code: [
      '# Case: Ridgeline Freight’s new expense tool',
      '200 staff · a memo: “please use the new tool”',
      'Week 0 adoption: 60 of 200 = 30%',
      '',
      '# Diagnose with COM-B (Michie et al., 2011)',
      'Behaviour needs all three at once:',
      '- Capability: “I don’t know how” (20%)',
      '- Opportunity: “the old form is easier” (50%)',
      '- Motivation: “I don’t see the point” (30%)',
      'A memo only touches motivation',
      '',
      '# Fix the biggest barrier first',
      '1. Opportunity: the tool is the default link,',
      '   the old form is retired → week 2: 58%',
      '2. Capability: 10-minute demo + one-page guide',
      '   → week 4: 72%',
      '3. Motivation: team leads go first, and',
      '   each team sees its progress → week 6: 86%',
      '',
      '# Keep it fair',
      '- Keep a fallback for rare cases',
      '- Ask the last 14% what still blocks them',
      '',
      'Lesson: change the situation, not just the memo'
    ].join('\n'),
    html: svg(range(3).map(function (k) {
        return wire('dbh-p-cw-' + k, 'M 640 ' + (cwY(k) + 32) + ' C 660 ' + (cwY(k) + 32) + ', 662 ' + (130 + 20 * k) + ', 684 ' + (130 + 20 * k));
      }).join('')) +
      I('dbh-p-cp', 20, 30, '<div class="hd">200 staff · one figure = 10 people</div>', { w: 370, h: 126, cls: 'card gray hidden' }) +
      range(20).map(function (k) { return person('dbh-p-cg' + k, 34 + (k % 10) * 35, 62 + Math.floor(k / 10) * 42, 22, 'gray hidden'); }).join('') +
      I('dbh-p-ca', 20, 168, '<div class="hd">adoption by week</div><div class="dbh-p-big" id="dbh-p-cpn">–</div>' +
        CW.weeks.map(function (w, k) { return mrow('dbh-p-cw' + k, w, 'green dbh-p-off'); }).join(''), { w: 370, cls: 'card green hidden' }) +
      CW_WHY.map(function (w, k) {
        return I('dbh-p-cb' + k, 420, cwY(k), '<b>' + w[0] + '</b><small>' + w[1] + '</small>' +
          '<span class="dbh-p-tr"><i id="dbh-p-cb' + k + '-b"></i></span><em id="dbh-p-cb' + k + '-v">–</em>',
          { w: 220, h: 64, cls: 'dbh-p-com ' + w[3] + ' hidden' });
      }).join('') +
      I('dbh-p-cbh', 686, 98, '<b>Behaviour</b><small>uses the tool</small>', { w: 94, h: 84, cls: 'dbh-p-box green hidden' }) +
      I('dbh-p-cmemo', 420, 256, '✉ The memo only touched <b>motivation</b>', { w: 360, cls: 'dbh-p-note red hidden' }) +
      I('dbh-p-cfair', 420, 256, '✓ Keep a fallback · ask the last <b>' + (100 - CW_PCT[3]) + '%</b> why', { w: 360, cls: 'dbh-p-note amber hidden' }) +
      CW_FIX.map(function (f, k) { return box('dbh-p-cf' + k, CW_FX[k], 306, 240, 64, f[1], f[2], 'green'); }).join('') +
      moral('dbh-p-cm', 'Change the situation, not just the memo — fix the biggest barrier first'),
    steps: [
      { line: [0, 1, 2], say: 'Ridgeline Freight sends a memo: “please use the new expense tool.” A week later <b>' + CW.users[0] + ' of ' + CW.staff + '</b> staff use it: ' + CW_PCT[0] + '%.', run: function (a) {
        cwView(a, { wk: 0 });
      }, wait: 3000 },
      { line: [4, 5], say: '<b>COM-B</b>: a behaviour happens only with <b>capability</b> (can I?), <b>opportunity</b> (does the setting allow it?) and <b>motivation</b> (do I want to?).', run: function (a) {
        cwView(a, { wk: 0, com: true });
      }, wait: 3200 },
      { line: [6, 7, 8], say: 'Ask the ' + CW_NON + ' who still use paper why. The biggest barrier is <b>opportunity</b>: ' + CW_WP[1] + '% say the old form is simply easier to reach.', run: function (a) {
        cwView(a, { wk: 0, com: true, why: true });
      }, wait: 3200 },
      { line: [9], say: 'The memo only tried to raise <b>motivation</b>, the smallest problem after capability. No wonder it stalled.', run: function (a) {
        cwView(a, { wk: 0, com: true, why: true, memo: true });
        a.flash('dbh-p-cmemo', 'shake');
      }, wait: 3000 },
      { line: [11, 12, 13], say: 'Fix opportunity first: the tool becomes the <b>default</b> link and the old form is retired. Week 2: <b>' + CW_PCT[1] + '%</b>.', run: function (a) {
        cwView(a, { wk: 1, com: true, why: true, fix: 1 });
      }, wait: 3200 },
      { line: [14, 15], say: 'Then capability: a 10-minute demo and a one-page guide. Week 4: <b>' + CW_PCT[2] + '%</b>.', run: function (a) {
        cwView(a, { wk: 2, com: true, why: true, fix: 2 });
      }, wait: 3000 },
      { line: [16, 17], say: 'Then motivation: team leads go first, and each team sees its own progress. Week 6: <b>' + CW_PCT[3] + '%</b>.', run: function (a) {
        cwView(a, { wk: 3, com: true, why: true, fix: 3 });
      }, wait: 3200 },
      { line: [19, 20, 21], say: 'Keep it fair: a fallback for rare cases, and <b>ask</b> the last ' + (100 - CW_PCT[3]) + '% what still blocks them. They may have a real reason.', run: function (a) {
        cwView(a, { wk: 3, com: true, why: true, fix: 3, fair: true });
      }, wait: 3200 },
      { line: [23], say: 'People rarely resist change for no reason. Find the <b>barrier</b>, and change the setting before you push harder.', run: function (a) {
        cwView(a, { wk: 3, com: true, why: true, fix: 3, fair: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Case: pricing plans and the decoy effect ======================= */
  /* plans: [name, $ per month, storage, sharing (1/0), tone] */
  var PL = [
    ['Basic', 5, '5 GB', 0, 'gray'],
    ['Plus Storage', 11, '100 GB', 0, 'amber'],
    ['Plus', 12, '100 GB', 1, 'blue']
  ];
  var PA = [64, 0, 36], PB = [42, 4, 54];                 /* buyers per 100 on price page A / B */
  var PCH = { A: [8, 10, 10], B: [8, 10, 15] };           /* % cancelled by month 3, per plan */
  var plRev = function (sh) { return sum(sh.map(function (n, k) { return n * PL[k][1]; })); };
  var plKept = function (sh, ch) { return sum(sh.map(function (n, k) { return n * (100 - ch[k]) * PL[k][1] / 100; })); };
  var PR = [plRev(PA), plRev(PB)];
  var PK = [plKept(PA, PCH.A), plKept(PB, PCH.B)];
  var PR_UP = pc(PR[1] - PR[0], PR[0]), PK_UP = pc(PK[1] - PK[0], PK[0]);
  if (sum(PA) !== 100 || sum(PB) !== 100 || PR.join() !== '752,902' || Math.round(PK[0]) !== 683 || Math.round(PK[1]) !== 784 ||
      PR_UP !== 20 || PK_UP !== 15) throw new Error('bh-pricing: data');

  var PX = [20, 150, 280], PW = 118, P_MAX = 1000;
  var plCard = function (p, k) {
    return I('dbh-p-pc' + k, PX[k], 30, '<b class="dbh-p-pn">' + p[0] + '</b><div class="dbh-p-pp">$' + p[1] + '<small>/mo</small></div>' +
      '<div class="dbh-p-pf">' + p[2] + '</div><div class="dbh-p-pf ' + (p[3] ? 'dbh-p-yes' : 'dbh-p-no') + '">' + (p[3] ? '✓ sharing' : '✗ sharing') + '</div>',
      { w: PW, h: 126, cls: 'dbh-p-plan ' + p[4] + (k === 1 ? ' dbh-p-decoy' : '') + ' hidden' }) +
      I('dbh-p-ps' + k, PX[k], 166, '<span class="dbh-p-tr"><i id="dbh-p-ps' + k + '-b"></i></span><b id="dbh-p-ps' + k + '-v">–</b>',
        { w: PW, cls: 'dbh-p-share ' + p[4] + ' hidden' });
  };
  var P_ALL = ['dbh-p-pc0', 'dbh-p-pc1', 'dbh-p-pc2', 'dbh-p-ps0', 'dbh-p-ps1', 'dbh-p-ps2', 'dbh-p-pvs', 'dbh-p-prv', 'dbh-p-pk',
    'dbh-p-pr1', 'dbh-p-pkc', 'dbh-p-pkr', 'dbh-p-pkrw', 'dbh-p-ph0', 'dbh-p-ph1', 'dbh-p-ph2', 'dbh-p-pm'];
  /* s: { page: 'A' | 'B', decoy, rev: 0..2 rows, kept: 0..2, honest, moral } */
  var plView = function (a, s) {
    var sh = s.page === 'B' ? PB : PA;
    var on = ['dbh-p-pc0', 'dbh-p-pc2', 'dbh-p-ps0', 'dbh-p-ps2'];
    if (s.decoy) on.push('dbh-p-pc1', 'dbh-p-pvs');
    if (s.page === 'B') on.push('dbh-p-ps1');
    if (s.rev) on.push('dbh-p-prv');
    if (s.rev >= 2) on.push('dbh-p-pr1');
    if (s.kept) on.push('dbh-p-pk', 'dbh-p-pkc');
    if (s.kept >= 2) on.push('dbh-p-pkr', 'dbh-p-pkrw');
    if (s.honest) on.push('dbh-p-ph0', 'dbh-p-ph1', 'dbh-p-ph2');
    if (s.moral) on.push('dbh-p-pm');
    paint(a, P_ALL, on);
    PL.forEach(function (p, k) { setRow(a, 'dbh-p-ps' + k, sh[k], sh[k] + ' of 100'); });
    if (s.decoy && !s.rev2) a.add('dbh-p-pc1 dbh-p-pc2', 'dbh-p-vs'); else a.rm('dbh-p-pc1 dbh-p-pc2', 'dbh-p-vs');
    setRow(a, 'dbh-p-pr0', s.rev ? 100 * PR[0] / P_MAX : 0, s.rev ? money(PR[0]) : '–');
    setRow(a, 'dbh-p-pr1', s.rev >= 2 ? 100 * PR[1] / P_MAX : 0, s.rev >= 2 ? money(PR[1]) + ' · +' + PR_UP + '%' : '–');
    setRow(a, 'dbh-p-pkc0', s.kept ? PCH.A[2] * 4 : 0, s.kept ? PCH.A[2] + '%' : '–');
    setRow(a, 'dbh-p-pkc1', s.kept ? PCH.B[2] * 4 : 0, s.kept ? PCH.B[2] + '%' : '–');
    setRow(a, 'dbh-p-pkr0', s.kept >= 2 ? 100 * PK[0] / P_MAX : 0, s.kept >= 2 ? money(PK[0]) : '–');
    setRow(a, 'dbh-p-pkr1', s.kept >= 2 ? 100 * PK[1] / P_MAX : 0, s.kept >= 2 ? money(PK[1]) + ' · +' + PK_UP + '%' : '–');
  };

  S.push({
    level: 'pro', id: 'bh-pricing', title: 'Case: Pricing Plans and the Decoy', pillar: 'Pricing',
    file: 'cloudjar-pricing.md',
    tag: 'CloudJar adds a plan almost nobody buys — and Plus sales jump. The <b>decoy effect</b> works, but check what it costs you three months later.',
    code: [
      '# Case: CloudJar storage plans',
      'Price page A, per 100 buyers:',
      '- Basic $5: 64 · Plus $12: 36',
      'Revenue: $752 a month per 100 buyers',
      '',
      '# Decoy effect (Huber, Payne & Puto, 1982)',
      'Add an option a bit worse than one plan,',
      'at almost the same price:',
      '- Plus Storage $11: 100 GB, no sharing',
      'Next to it, Plus looks like a bargain',
      '',
      '# Test it: price page B',
      '- Basic: 42 · Plus Storage: 4 · Plus: 54',
      'Revenue: $902 per 100 buyers (+20%)',
      '',
      '# Check before you celebrate',
      '- Month 3: Plus cancellations 10% → 15%',
      '- Kept revenue: $683 → $784 (+15%)',
      '- Effects vary by market: always A/B test',
      '',
      '# Keep it honest',
      '- Every plan is real and sold as shown',
      '- No hidden fees, easy to downgrade',
      '',
      'Lesson: shape the comparison, then measure'
    ].join('\n'),
    html: svg() +
      PL.map(plCard).join('') +
      I('dbh-p-pvs', 20, 212, '<b>Plus Storage</b> vs <b>Plus</b>: one dollar more adds sharing', { w: 378, cls: 'dbh-p-note amber hidden' }) +
      I('dbh-p-prv', 420, 30, '<div class="hd">revenue a month · per 100 buyers</div>' +
        mrow('dbh-p-pr0', 'page A', 'gray') + '<div id="dbh-p-pr1w">' + mrow('dbh-p-pr1', 'page B', 'blue hidden') + '</div>', { w: 360, cls: 'card blue hidden' }) +
      I('dbh-p-pk', 420, 128, '<div class="hd">month 3 check</div>' +
        '<div class="dbh-p-sub" id="dbh-p-pkc">Plus cancellations</div>' + mrow('dbh-p-pkc0', 'page A', 'gray') + mrow('dbh-p-pkc1', 'page B', 'red') +
        '<div class="dbh-p-sub hidden" id="dbh-p-pkr">revenue still paying</div>' +
        '<div class="dbh-p-pkrw hidden" id="dbh-p-pkrw">' + mrow('dbh-p-pkr0', 'page A', 'gray') + mrow('dbh-p-pkr1', 'page B', 'blue') + '</div>', { w: 360, cls: 'card amber hidden' }) +
      box('dbh-p-ph0', 20, 312, 240, 60, 'Every plan is real', 'sold exactly as shown', 'green') +
      box('dbh-p-ph1', 280, 312, 240, 60, 'No hidden fees', 'easy to downgrade', 'green') +
      box('dbh-p-ph2', 540, 312, 240, 60, 'A/B test it', 'then check month 3', 'green') +
      moral('dbh-p-pm', 'Shape the comparison honestly — then measure what people keep'),
    steps: [
      { line: [0, 1, 2], say: 'CloudJar sells two plans. Out of every 100 buyers, <b>' + PA[0] + '</b> pick Basic and <b>' + PA[2] + '</b> pick Plus.', run: function (a) {
        plView(a, { page: 'A' });
      }, wait: 2800 },
      { line: [3], say: 'That is <b>' + money(PR[0]) + '</b> a month per 100 buyers. The team wants more people on Plus.', run: function (a) {
        plView(a, { page: 'A', rev: 1 });
      }, wait: 2600 },
      { line: [5, 6, 7, 8, 9], say: 'The <b>decoy</b>: “Plus Storage” at $11 has the same space as Plus but no sharing. Few will buy it, but next to it Plus looks like a clear bargain.', run: function (a) {
        plView(a, { page: 'A', rev: 1, decoy: true });
        a.flash('dbh-p-pc1', 'pulse');
      }, wait: 3400 },
      { line: [11, 12], say: 'Price page B, tested on new visitors: only <b>' + PB[1] + '</b> in 100 take the decoy, but Plus rises from ' + PA[2] + ' to <b>' + PB[2] + '</b>.', run: function (a) {
        plView(a, { page: 'B', rev: 1, decoy: true, rev2: true });
      }, wait: 3200 },
      { line: [13], say: 'Revenue per 100 buyers: ' + money(PR[0]) + ' → <b>' + money(PR[1]) + '</b>, up ' + PR_UP + '%. Time to celebrate?', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true });
      }, wait: 3000 },
      { line: [15, 16], say: 'Not yet. By month 3, <b>' + PCH.B[2] + '%</b> of the new Plus buyers have cancelled, against ' + PCH.A[2] + '% before. Some were nudged into a plan they did not need.', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true, kept: 1 });
        a.flash('dbh-p-pkc1', 'shake');
      }, wait: 3400 },
      { line: [17, 18], say: 'Revenue from people still paying: ' + money(PK[0]) + ' → <b>' + money(PK[1]) + '</b>. Still up, but <b>' + PK_UP + '%</b>, not ' + PR_UP + '%. The size of the effect also varies by market, so test it.', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true, kept: 2 });
      }, wait: 3600 },
      { line: [20, 21, 22], say: 'Keep it honest: every plan is real and sold as shown, there are no hidden fees, and downgrading is easy.', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true, kept: 2, honest: true });
      }, wait: 3000 },
      { line: [24], say: 'Prices are always seen <b>in comparison</b>. Design the comparison on purpose, then judge it by what customers keep.', run: function (a) {
        plView(a, { page: 'B', rev: 2, decoy: true, rev2: true, kept: 2, honest: true, moral: true });
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Case: nudge or dark pattern? ======================= */
  /* design choices and the three checks: [open, free, for them] (1 = passes) */
  var EP = [
    ['Paper-free e-ticket by default', [1, 1, 1]],
    ['Reminder email 24 h before check-in', [1, 1, 1]],
    ['Insurance box pre-ticked (+$19)', [0, 1, 0]],
    ['“Only 2 left!” on every hotel', [0, 1, 0]],
    ['“No thanks, I like paying more”', [1, 0, 0]],
    ['Cancel only by phone', [1, 0, 0]]
  ];
  var EP_OK = EP.map(function (e) { return e[1].every(Boolean); });
  var EP_NOK = EP_OK.filter(Boolean).length;
  /* insurance per 1,000 bookings: [pre-ticked, clear opt-in] */
  var INS = { buy: [380, 150], refund: [160, 6], price: 19, repeat: [240, 310], margin: 40 };
  var INS_KEPT = [0, 1].map(function (v) { return INS.buy[v] - INS.refund[v]; });
  var INS_REV = INS_KEPT.map(function (n) { return n * INS.price; });
  var INS_REP = INS.repeat.map(function (n) { return n * INS.margin; });
  var INS_TOT = [0, 1].map(function (v) { return INS_REV[v] + INS_REP[v]; });
  var INS_MAX = 16000;
  if (EP_NOK !== 2 || INS_KEPT.join() !== '220,144' || INS_REV.join() !== '4180,2736' || INS_REP.join() !== '9600,12400' ||
      INS_TOT.join() !== '13780,15136' || INS_TOT[1] <= INS_TOT[0] || INS_TOT[1] > INS_MAX) throw new Error('bh-ethical-persuasion: data');

  var epRow = function (e, k) {
    return I('dbh-p-er' + k, 20, 62 + k * 38, '<span class="dbh-p-en">' + e[0] + '</span>' +
      range(3).map(function (c) { return '<span class="dbh-p-ec" id="dbh-p-er' + k + 'c' + c + '">·</span>'; }).join('') +
      '<span class="dbh-p-ev" id="dbh-p-er' + k + 'v">?</span>', { w: 480, h: 32, cls: 'dbh-p-erow gray hidden' });
  };
  var INS_ROWS = [
    ['buy the insurance', INS.buy],
    ['ask for a refund', INS.refund],
    ['kept policies', INS_KEPT],
    ['repeat bookings next year', INS.repeat]
  ];
  var E_ALL = ['dbh-p-eh', 'dbh-p-et', 'dbh-p-ei', 'dbh-p-ey', 'dbh-p-em'].concat(range(EP.length).map(function (k) { return 'dbh-p-er' + k; }))
    .concat(range(INS_ROWS.length).map(function (k) { return 'dbh-p-ei' + k; }));
  /* s: { judged: rows with verdicts (0..6), ins: insurance rows shown (0..4), total, moral } */
  var epView = function (a, s) {
    var on = ['dbh-p-eh'].concat(range(EP.length).map(function (k) { return 'dbh-p-er' + k; }));
    if (s.test) on.push('dbh-p-et');
    if (s.ins) on.push('dbh-p-ei');
    range(s.ins || 0).forEach(function (k) { on.push('dbh-p-ei' + k); });
    if (s.total) on.push('dbh-p-ey');
    if (s.moral) on.push('dbh-p-em');
    paint(a, E_ALL, on);
    EP.forEach(function (e, k) {
      var done = k < (s.judged || 0);
      range(3).forEach(function (c) {
        var id = 'dbh-p-er' + k + 'c' + c;
        a.text(id, done ? (e[1][c] ? '✓' : '✗') : '·');
        tone(a, id, done ? (e[1][c] ? 'green' : 'red') : null);
      });
      a.text('dbh-p-er' + k + 'v', done ? (EP_OK[k] ? 'nudge' : 'dark') : '?');
      tone(a, 'dbh-p-er' + k, done ? (EP_OK[k] ? 'green' : 'red') : 'gray');
      a.rm('dbh-p-er' + k, 'glow');
    });
    (s.hi || []).forEach(function (k) { a.add('dbh-p-er' + k, 'glow'); });
    setRow(a, 'dbh-p-ey0', s.total ? 100 * INS_TOT[0] / INS_MAX : 0, s.total ? money(INS_TOT[0]) : '–');
    setRow(a, 'dbh-p-ey1', s.total ? 100 * INS_TOT[1] / INS_MAX : 0, s.total ? money(INS_TOT[1]) : '–');
  };

  S.push({
    level: 'pro', id: 'bh-ethical-persuasion', title: 'Case: Nudge or Dark Pattern?', pillar: 'Ethics',
    file: 'fernway-audit.md',
    tag: 'Fernway Travel audits its booking flow with a <b>three-question test</b> — and the numbers show the honest design also wins over a year.',
    code: [
      '# Case: Fernway Travel’s booking flow',
      'Six design choices: nudge or dark pattern?',
      '',
      '# A three-question test',
      '1. Open: would it still work if users saw it?',
      '2. Free: is it easy to say no or undo?',
      '3. For them: would users thank you later?',
      'Fail one → fix it before launch',
      '',
      '# The audit',
      '- E-ticket by default; reminder email → pass',
      '- Insurance box pre-ticked (+$19) → fail',
      '- “Only 2 left!” on every hotel → fail',
      '- “No thanks, I like paying more” → fail',
      '- Cancel only by phone → fail',
      '',
      '# Insurance, per 1,000 bookings',
      '- Pre-ticked: 380 buy, 160 ask for refunds',
      '- Clear opt-in: 150 buy, 6 ask for refunds',
      '- Repeat bookings next year: 240 vs 310',
      'One-year total: $13,780 vs $15,136',
      '(EU law already bans pre-ticked paid extras)',
      '',
      'Lesson: persuade in ways you could explain on stage'
    ].join('\n'),
    html: svg() +
      I('dbh-p-eh', 20, 34, '<span class="dbh-p-en">design choice</span><span class="dbh-p-ec">open</span><span class="dbh-p-ec">free</span>' +
        '<span class="dbh-p-ec">for them</span><span class="dbh-p-ev">verdict</span>', { w: 480, h: 22, cls: 'dbh-p-erow dbh-p-ehd hidden' }) +
      EP.map(epRow).join('') +
      I('dbh-p-et', 520, 34, '<div class="hd">three-question test</div>' +
        '<p class="dbh-p-q"><b>1 · Open</b> Would it still work if users saw it clearly?</p>' +
        '<p class="dbh-p-q"><b>2 · Free</b> Is it easy to say no or undo?</p>' +
        '<p class="dbh-p-q"><b>3 · For them</b> Would users thank you later?</p>' +
        '<p class="dbh-p-q dbh-p-qr">Fail one → fix it before launch</p>', { w: 260, cls: 'card purple hidden' }) +
      I('dbh-p-ei', 520, 34, '<div class="hd">insurance · per 1,000</div>' +
        '<div class="dbh-p-ig dbh-p-igh"><span></span><b class="red">pre-ticked</b><b class="green">opt-in</b></div>' +
        INS_ROWS.map(function (r, k) {
          return '<div class="dbh-p-ig hidden" id="dbh-p-ei' + k + '"><span>' + r[0] + '</span><b class="red">' + r[1][0] + '</b><b class="green">' + r[1][1] + '</b></div>';
        }).join(''), { w: 260, cls: 'card amber hidden' }) +
      I('dbh-p-ey', 20, 306, '<div class="hd">one-year total per 1,000 bookings · kept policies × $' + INS.price + ' + repeat bookings × $' + INS.margin + ' margin</div>' +
        '<div class="dbh-p-two">' + mrow('dbh-p-ey0', 'pre-ticked', 'red') + mrow('dbh-p-ey1', 'clear opt-in', 'green') + '</div>', { w: 760, cls: 'card green hidden' }) +
      moral('dbh-p-em', 'Persuade only in ways you could explain on stage'),
    steps: [
      { line: [0, 1], say: 'Fernway Travel’s booking flow has six design choices that steer people. Which are fair <b>nudges</b>, and which are <b>dark patterns</b>?', run: function (a) {
        epView(a, {});
      }, wait: 3000 },
      { line: [3, 4, 5, 6, 7], say: 'A simple test with three questions: is it <b>open</b>, is the user <b>free</b> to say no, and is it <b>for them</b>? Failing any one is enough to fix it.', run: function (a) {
        epView(a, { test: true });
      }, wait: 3400 },
      { line: [9, 10], say: 'The paper-free default and the reminder email pass all three. Users can see them, change them, and are glad of them.', run: function (a) {
        epView(a, { test: true, judged: 2, hi: [0, 1] });
      }, wait: 3000 },
      { line: [11], say: 'The <b>pre-ticked</b> insurance box works only because people miss it, and many did not want it. It fails <b>open</b> and <b>for them</b>.', run: function (a) {
        epView(a, { test: true, judged: 3, hi: [2] });
        a.flash('dbh-p-er2', 'shake');
      }, wait: 3200 },
      { line: [12, 13], say: '“Only 2 left!” shown on <b>every</b> hotel is false urgency. “No thanks, I like paying more” shames people for saying no.', run: function (a) {
        epView(a, { test: true, judged: 5, hi: [3, 4] });
      }, wait: 3200 },
      { line: [14], say: 'Cancelling only by phone makes leaving hard on purpose. Final count: <b>' + EP_NOK + '</b> nudges, <b>' + (EP.length - EP_NOK) + '</b> dark patterns to fix.', run: function (a) {
        epView(a, { test: true, judged: 6, hi: [5] });
      }, wait: 3200 },
      { line: [16, 17, 18], say: 'But the pre-tick “makes money”. Per 1,000 bookings it sells <b>' + INS.buy[0] + '</b> policies, yet ' + INS.refund[0] + ' ask for refunds. A clear opt-in sells ' + INS.buy[1] + ', with only ' + INS.refund[1] + ' refunds.', run: function (a) {
        epView(a, { judged: 6, ins: 3 });
      }, wait: 3600 },
      { line: [19], say: 'Customers who felt tricked come back less: <b>' + INS.repeat[0] + '</b> repeat bookings next year against <b>' + INS.repeat[1] + '</b>.', run: function (a) {
        epView(a, { judged: 6, ins: 4 });
      }, wait: 3000 },
      { line: [20, 21], say: 'Over a year the honest flow earns more: <b>' + money(INS_TOT[1]) + '</b> against ' + money(INS_TOT[0]) + '. And in the EU, pre-ticked boxes for paid extras are already illegal.', run: function (a) {
        epView(a, { judged: 6, ins: 4, total: true });
      }, wait: 3600 },
      { line: [23], say: 'If you would be embarrassed to explain a design to your users on stage, it is not a nudge.', run: function (a) {
        epView(a, { judged: 6, ins: 4, total: true, moral: true });
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" for the Real world lessons ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'bh-habit-app': {
      facts: [
        ['Retention', 'the share of a sign-up cohort still active after N days; day 1, day 7 and day 30 are common checkpoints'],
        ['Habit = context + repetition', 'Lally et al. (2010): automaticity grew over a median of about 66 days, faster when the action was repeated in the same context'],
        ['Implementation intention', '“After I [existing routine], I will [new action]” (Gollwitzer): ties the cue to something stable'],
        ['Tiny first step', 'shrinking the first action lowers the effort barrier (the “make it easy” step of the habit loop)'],
        ['Streak risk', 'a long streak becomes something to lose, so one missed day can feel like failure and end the habit']
      ],
      pitfalls: [
        'Measuring opens instead of the behaviour you want — a notification can lift opens while learning stays flat.',
        'Adding more push notifications as the “cue”. A cue the user chose and already lives with beats a random alert.',
        'Comparing cohorts from different seasons or ad campaigns. Run A and B at the same time on randomly split sign-ups.',
        'Building features that work by guilt or fear of loss. They lift short-term numbers and hurt trust.'
      ],
      uses: [
        'Onboarding for any app or internal tool that must be used often (time sheets, learning platforms, fitness).',
        'Designing your own habits: pick the anchor, shrink the first step, make progress visible.',
        'Reviewing a “gamification” proposal: ask what happens to people the day the streak breaks.'
      ],
      interview: [
        { q: 'Day-7 retention is low. Where do you look first?', a: 'At the first session: is the first task small, is there an early reward, and is there a stable cue to come back? Then check the funnel step where most people drop.' },
        { q: 'Are streaks good or bad?', a: 'Both. They add a daily cue and a reward, but a broken streak feels like a loss. Soften it (freezes, weekly goals) and measure quitting after breaks.' },
        { q: 'How would you prove the redesign worked?', a: 'Randomly split new sign-ups into old and new onboarding at the same time, fix the metric (day-30 active) in advance, and check the result holds in a second run.' }
      ]
    },
    'bh-change-at-work': {
      facts: [
        ['COM-B', 'Michie, van Stralen & West (2011): Behaviour happens when Capability, Opportunity and Motivation are all present'],
        ['Capability', 'physical and psychological: skills, knowledge, knowing how'],
        ['Opportunity', 'physical (time, tools, defaults, access) and social (what others around you do)'],
        ['Motivation', 'reflective (plans, beliefs) and automatic (habits, emotions)'],
        ['Behaviour Change Wheel', 'links each barrier to intervention types: training, environmental change, persuasion, modelling, and more']
      ],
      pitfalls: [
        'Treating every adoption problem as a motivation problem and sending more memos.',
        'Guessing the barrier instead of asking — a five-minute survey or a few interviews often changes the plan.',
        'Removing the old way with no fallback, which punishes people with real edge cases.',
        'Calling the last holdouts “resistant” without asking why; they often know about a real gap.'
      ],
      uses: [
        'Rolling out a new tool, process or policy at work.',
        'Planning training: only worth it when capability is the real barrier.',
        'Change requests in client projects: list what makes the new way harder than the old one.'
      ],
      interview: [
        { q: 'Adoption of a new system is stuck. What do you do?', a: 'Ask non-users why, sort the answers into capability, opportunity and motivation, and fix the biggest one first — often by making the new way the easy default.' },
        { q: 'Why might training not help?', a: 'If people already know how but the old way is closer to hand, the barrier is opportunity. Training then costs time and changes little.' },
        { q: 'What is social opportunity?', a: 'The influence of the people around you — norms, what your team lead does. Leads going first is a way to change it.' }
      ]
    },
    'bh-pricing': {
      facts: [
        ['Decoy effect', 'asymmetric dominance: an option clearly worse than one plan (but not the other) shifts choices toward the plan it makes look good (Huber, Payne & Puto, 1982)'],
        ['Compromise effect', 'adding an extreme option makes the middle one look safer (Simonson, 1989)'],
        ['Relative judgement', 'people judge value by comparing options on the page, not against an absolute scale'],
        ['Replication', 'the effect is real but often smaller with rich, real-world products than in lab tasks (e.g. Frederick, Lee & Baskin, 2014)'],
        ['Revenue per buyer', 'Σ (share × price); check it again after cancellations and refunds']
      ],
      pitfalls: [
        'Copying a famous example and assuming the same lift — test it on your own visitors.',
        'Judging the test by first-month revenue only; nudging people into a plan they do not need shows up later as cancellations.',
        'A decoy that is not really for sale, or hidden fees that change the comparison — that is misleading, and in many places illegal.',
        'Too many plans: a long list can make people choose nothing.'
      ],
      uses: [
        'Designing a pricing page with two or three tiers.',
        'Menu design, bundles and subscription offers.',
        'Reading other companies’ prices: which option is there mainly to make another look good?'
      ],
      interview: [
        { q: 'What makes an option a decoy?', a: 'It is worse than one target option on every important attribute but close to it in price, so it makes the target look like a clear win.' },
        { q: 'The decoy test raised revenue 20%. Ship it?', a: 'Check longer-term numbers first: cancellations, refunds, support contacts. Here kept revenue rose 15%, so it still helps, but by less.' },
        { q: 'Is using a decoy ethical?', a: 'It can be, if every option is real, clearly described and fairly priced, and people can downgrade easily. It becomes manipulation when it hides information or traps people.' }
      ]
    },
    'bh-ethical-persuasion': {
      facts: [
        ['Nudge', 'a change in how a choice is presented that steers people without banning options or changing incentives much (Thaler & Sunstein, 2008)'],
        ['Publicity test', 'a nudge should be one you would be willing to defend in public (Thaler; based on Rawls’s publicity principle)'],
        ['Dark pattern', 'a design that tricks people into choices they would not make if they understood them (term coined by Harry Brignull, 2010)'],
        ['Common types', 'sneaking into the basket, false urgency, confirmshaming, hard-to-cancel “roach motel”, hidden costs'],
        ['Law', 'the EU Consumer Rights Directive (2011) requires express consent for extra payments, so pre-ticked boxes for paid extras are not allowed']
      ],
      pitfalls: [
        'Judging a design only by its conversion rate — refunds, complaints, chargebacks and lost repeat business come later.',
        'Thinking “true but always shown” is fine: a scarcity message that never changes is not information.',
        'Assuming a design is fair because users can technically opt out — if saying no is hidden or shamed, it is not free.',
        'Leaving ethics to one review at the end instead of adding the three questions to every design review.'
      ],
      uses: [
        'A checklist for design and product reviews.',
        'Arguing for the honest option with numbers: refunds, repeat rate, support cost, legal risk.',
        'Auditing your own sign-up, upgrade and cancel flows.'
      ],
      interview: [
        { q: 'What is the difference between a nudge and a dark pattern?', a: 'A nudge is transparent, easy to refuse and in the person’s interest. A dark pattern depends on people not noticing or not being able to say no, and serves the company at their cost.' },
        { q: 'The pre-ticked box sells more. How do you argue against it?', a: 'Count the full cost: refunds, complaints, repeat bookings and legal risk. Here the clear opt-in earned more over a year.' },
        { q: 'Name three dark patterns.', a: 'Sneaking items into the basket (pre-ticked extras), false urgency (“only 2 left!” always), confirmshaming, and making cancellation much harder than sign-up.' }
      ]
    }
  });
})();
