/* Time & Energy Management track: Intermediate lessons (level 'mid').
 * Lessons: the weekly review and big rocks, time blocks with buffers, and protecting focus.
 * Stage is 800 x 450 px; the right panel is a NOTES panel. Steps point at note lines by fixed keys.
 * Every step calls R(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with tem2- (CSS: intermediate.css). Numbers come from fixed data, checked in code.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* F('Saved <b>{0} h</b>', 5): one translatable sentence with numbered slots */
  var F = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function (list) {
        return (list || []).map(function (key) {
          var i = keys.indexOf(key);
          if (i < 0) throw new Error(name + ': note key not found: ' + key);
          return i;
        });
      }
    };
  };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* vis(k, [[from, 'ids'], [from, 'ids', to]]) -> the ids visible at step k */
  var vis = function (k, map) {
    return map.filter(function (m) { return k >= m[0] && (m[2] === undefined || k <= m[2]); }).map(function (m) { return m[1]; }).join(' ');
  };
  var build = function (o) {
    var all = o.ids.split(/\s+/).filter(Boolean);
    var paint = function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      var off = all.filter(function (x) { return on.indexOf(x) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.N.code, html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: o.N.at(s.l), say: s.say, wait: s.w || 3400,
          run: function (a) { o.R(a, k, paint); if (s.fx) s.fx(a); }
        };
      })
    };
  };
  var S = [];

  /* ======================= 4. Plan the Week (weekly review + big rocks) ======================= */
  (function () {
    var GX = 74, GY = 70, CW = 82, RH = 36;
    var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    /* [day, first hour slot (0 = 9:00), length in hours, label] */
    var MEET = [[0, 4, 2, 'Team planning'], [1, 5, 2, 'Client call'], [2, 0, 1, 'Design review'], [2, 6, 2, 'All-hands'],
      [3, 4, 2, 'Vendor demo'], [4, 1, 1, '1:1'], [4, 5, 2, 'Sprint review']];
    var ROCKS = ['Pricing page live', 'Hiring plan drafted', 'Usability test done'];
    var RB = [[0, 0, 2, 0], [1, 0, 2, 0], [2, 1, 2, 1], [3, 0, 2, 1], [3, 6, 2, 2], [4, 2, 2, 2]]; /* [day, slot, len, rock] */
    var PEB = [[0, 2], [0, 6], [1, 2], [1, 7], [2, 3], [2, 4], [3, 2], [4, 4]];
    var FIRE = [1, 3, 2]; /* Tuesday 12:00, 2 h urgent client fix, lands in the buffer */
    var used = {};
    var take = function (d, s, n) { for (var i = 0; i < n; i++) { var key = d + '-' + (s + i); if (used[key]) throw new Error('te-weekly-plan: overlap ' + key); used[key] = 1; } };
    MEET.forEach(function (m) { take(m[0], m[1], m[2]); });
    var MH = MEET.reduce(function (s, m) { return s + m[2]; }, 0);
    RB.forEach(function (r) { take(r[0], r[1], r[2]); });
    var RH_ = RB.reduce(function (s, r) { return s + r[2]; }, 0);
    PEB.forEach(function (p) { take(p[0], p[1], 1); });
    var BUF = [];
    for (var d = 0; d < 5; d++) for (var s = 0; s < 8; s++) if (!used[d + '-' + s]) BUF.push([d, s]);
    var isBuf = function (d, s) { return BUF.some(function (b) { return b[0] === d && b[1] === s; }); };
    var BUF_AFTER = BUF.length - FIRE[2];
    if (MH !== 12 || RH_ !== 12 || PEB.length !== 8 || BUF.length !== 8 || !isBuf(1, 3) || !isBuf(1, 4) || BUF_AFTER !== 6)
      throw new Error('te-weekly-plan: data drifted');
    var FREE = 40 - MH;
    var pos = function (d, s) { return [GX + d * CW + 2, GY + s * RH + 2]; };
    var blk = function (id, d, s, n, html, cls) { var p = pos(d, s); return I(id, p[0], p[1], html, { w: CW - 4, h: n * RH - 4, cls: 'tem2-blk ' + cls + ' hidden' }); };

    var N = notes('te-weekly-plan', [
      ['h', '# Plan the Week'],
      ['h2', 'A week is the right size: long enough to matter, short enough to see'],
      ['', ''],
      ['r', '# Weekly review (30 minutes, Friday)'],
      ['r1', '- Look back: what got done, what slipped, why'],
      ['r2', '- Look ahead: next week’s calendar and deadlines'],
      ['', ''],
      ['o', '# Choose 3 outcomes, not 30 tasks'],
      ['o1', '- An outcome is a result: “pricing page live”'],
      ['', ''],
      ['b', '# Big rocks first'],
      ['b1', '- Block time for each outcome before anything else'],
      ['b2', '- Then fit small tasks into the gaps'],
      ['b3', '- Leave about 20% empty as a buffer'],
      ['b4', '- (the “big rocks” image is from Stephen Covey)'],
      ['', ''],
      ['m', '# Midweek check'],
      ['m1', '- Surprises use the buffer, not the rocks'],
      ['m2', '- If a rock slips, move it on purpose']
    ]);

    var head = DAYS.map(function (dn, i) { return I('tem2-w-d' + i, GX + i * CW, GY - 22, dn, { w: CW, cls: 'tem2-dh' }); }).join('');
    var rows = '';
    for (var h = 0; h < 8; h++) rows += I('tem2-w-hr' + h, 22, GY + h * RH + 8, (9 + h) + ':00', { w: 46, cls: 'tem2-hl' });
    var meet = MEET.map(function (m, i) { return blk('tem2-w-m' + i, m[0], m[1], m[2], m[3], 'gray'); }).join('');
    var rocks = RB.map(function (r, i) { return blk('tem2-w-r' + i, r[0], r[1], r[2], '★ ' + ROCKS[r[3]], 'green tem2-rock'); }).join('');
    var pebs = PEB.map(function (p, i) { return blk('tem2-w-p' + i, p[0], p[1], 1, 'task', 'blue'); }).join('');
    var bufs = BUF.map(function (b, i) { return blk('tem2-w-b' + i, b[0], b[1], 1, 'buffer', 'amber tem2-buf'); }).join('');
    var ID = function (p, n) { var out = []; for (var i = 0; i < n; i++) out.push(p + i); return out.join(' '); };
    var M_IDS = ID('tem2-w-m', MEET.length), R_IDS = ID('tem2-w-r', RB.length), P_IDS = ID('tem2-w-p', PEB.length), B_IDS = ID('tem2-w-b', BUF.length);
    var FB = BUF.map(function (b, i) { return (b[0] === FIRE[0] && b[1] >= FIRE[1] && b[1] < FIRE[1] + FIRE[2]) ? 'tem2-w-b' + i : ''; }).filter(Boolean).join(' ');
    var ids = 'tem2-w-cal tem2-w-rev tem2-w-cap tem2-w-out tem2-w-jar tem2-w-fire tem2-w-mid tem2-w-done tem2-w-moral ' + M_IDS + ' ' + R_IDS + ' ' + P_IDS + ' ' + B_IDS;
    var outs = ROCKS.map(function (r, i) { return '<div class="tem2-out" id="tem2-w-o' + i + '"><i>★</i>' + r + '</div>'; }).join('');

    S.push(build({
      level: 'mid', id: 'te-weekly-plan', title: 'Plan the Week', pillar: 'Planning', file: 'weekly-plan.md',
      tag: 'A 30-minute <b>weekly review</b>: pick three outcomes, block them first, then fit the rest around them.',
      N: N, ids: ids,
      html:
        I('tem2-w-cal', 14, 16, '<div class="hd">Next week · Sora’s calendar</div>', { w: 484, h: 368, cls: 'card gray hidden' }) +
        head + rows + meet + rocks + pebs + bufs +
        blk('tem2-w-fire', FIRE[0], FIRE[1], FIRE[2], '⚠ Urgent client fix', 'red tem2-fire') +
        I('tem2-w-rev', 516, 16, '<div class="hd">Friday 16:30 · weekly review</div><div class="tem2-list"><span>✓ Done: 2 of 3 outcomes</span><span>✗ Slipped: hiring plan</span><span>? Why: too many meetings</span></div>',
          { w: 268, cls: 'card purple hidden' }) +
        I('tem2-w-cap', 516, 16, '<div class="hd">Capacity</div><div class="tem2-cap" id="tem2-w-cv"></div>', { w: 268, cls: 'card blue hidden' }) +
        I('tem2-w-out', 516, 120, '<div class="hd">3 outcomes for the week</div>' + outs, { w: 268, cls: 'card green hidden' }) +
        I('tem2-w-jar', 516, 266, '<div class="hd">Rocks, then pebbles</div><div class="tem2-small">Put the big things in first and the small ones flow around them. Small things first, and the rocks no longer fit.</div>',
          { w: 268, cls: 'card amber hidden' }) +
        I('tem2-w-mid', 516, 266, F('<div class="hd">Tuesday surprise</div><div class="tem2-small">A {0} h fix lands. It takes buffer, not rocks: buffer <b>{1} h → {2} h</b>.</div>', FIRE[2], BUF.length, BUF_AFTER),
          { w: 268, cls: 'card red hidden' }) +
        I('tem2-w-done', 516, 266, '<div class="hd">Next Friday</div><div class="tem2-small"><b>3 of 3</b> outcomes done. Review again, plan again: the loop.</div>', { w: 268, cls: 'card green hidden' }) +
        moral('tem2-w-moral', 'Block your big rocks before the week fills up'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem2-w-cal'], [0, 'tem2-w-rev', 0], [1, 'tem2-w-cap'], [1, M_IDS], [2, 'tem2-w-out'], [3, R_IDS], [4, P_IDS], [5, B_IDS],
          [6, 'tem2-w-jar', 6], [7, 'tem2-w-fire'], [7, 'tem2-w-mid', 7], [8, 'tem2-w-done'], [9, 'tem2-w-moral']]));
        if (k >= 7) a.hide(FB);
        var cap = k >= 5 ? F('{0} h meetings · {1} h rocks · {2} h tasks · <b>{3} h buffer</b>', MH, RH_, PEB.length, k >= 7 ? BUF_AFTER : BUF.length)
          : k >= 4 ? F('{0} h meetings · {1} h rocks · {2} h tasks · <b>{3} h free</b>', MH, RH_, PEB.length, FREE - RH_ - PEB.length)
            : k >= 3 ? F('{0} h meetings · {1} h rocks · <b>{2} h free</b>', MH, RH_, FREE - RH_)
              : F('40 h − {0} h meetings = <b>{1} h free</b>', MH, FREE);
        a.text('tem2-w-cv', cap);
        ROCKS.forEach(function (r, i) { a.rm('tem2-w-o' + i, 'tem2-ok'); if (k >= 8) a.add('tem2-w-o' + i, 'tem2-ok'); });
      },
      steps: [
        { l: ['h', 'r', 'r1'], say: 'Friday, 16:30. Sora takes 30 minutes for a <b>weekly review</b>: what got done, what slipped, and why.', w: 3600 },
        { l: ['r2'], say: F('Next week already holds <b>{0} h</b> of meetings, so only {1} of 40 hours are free.', MH, FREE) },
        { l: ['o', 'o1'], say: 'She picks <b>three outcomes</b>: results she can check on Friday, not a long list of tasks.' },
        { l: ['b', 'b1'], say: F('<b>Big rocks first</b>: each outcome gets two 2-hour blocks, in the mornings. That is {0} h, booked before anyone else books it.', RH_), w: 3800 },
        { l: ['b2'], say: F('Then the <b>small tasks</b>: {0} one-hour jobs go into the gaps that are left.', PEB.length) },
        { l: ['b3'], say: F('The last <b>{0} h</b>, one fifth of the week, stay empty on purpose: a <b>buffer</b> for the unplanned.', BUF.length), w: 3600 },
        { l: ['b4'], say: 'Why this order? Put the rocks in first and the pebbles flow around them. Small things first, and the <b>rocks no longer fit</b>.', w: 3800 },
        { l: ['m', 'm1'], say: F('Tuesday: an urgent client fix, {0} hours. It goes into the <b>buffer</b>; the rocks do not move.', FIRE[2]) },
        { l: ['m2'], say: 'Next Friday: all three outcomes are done. She reviews again and plans again: a <b>weekly loop</b>.' },
        { l: [], say: 'Block your <b>big rocks</b> before the week fills up.' }
      ]
    }));
  })();

  /* ======================= 5. Time Blocks and Buffers (planning fallacy) ======================= */
  (function () {
    var NAMES = ['Spec draft', 'Code review', 'Slides', 'Bug fixes', 'Report'];
    var EST = [120, 60, 60, 90, 90];
    var ACT = [150, 75, 80, 125, 116];
    var DAY = 420; /* focus time 9:00-16:00, meetings after */
    var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
    var RATIO = sum(ACT) / sum(EST);
    var KEEP = [0, 1, 3];
    var BUFM = 30;
    var NEWEST = KEEP.map(function (i) { return Math.round(EST[i] * RATIO); });
    var PLAN2 = sum(NEWEST) + 2 * BUFM;
    var REAL2 = sum(KEEP.map(function (i) { return ACT[i]; })) + 2 * BUFM;
    var OVER = sum(ACT) - DAY;
    if (sum(EST) !== DAY || sum(ACT) !== 546 || RATIO !== 1.3 || NEWEST.join() !== '156,78,117' || PLAN2 !== 411 || REAL2 !== 410 || OVER !== 126)
      throw new Error('te-time-blocks: data drifted');
    var clock = function (m) { var t = 9 * 60 + m; return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
    var X0 = 40, PX = 1.2;
    var x = function (m) { return X0 + m * PX; };
    var ROWY = [70, 140, 240, 310];
    var TONE = ['purple', 'blue', 'amber', 'green', 'gray'];
    /* each row: list of [minutes, kind (task index or 'b'), start] */
    var seq = function (list) { var t = 0; return list.map(function (b) { var r = [b[0], b[1], t]; t += b[0]; return r; }); };
    var R0 = seq(EST.map(function (m, i) { return [m, i]; }));
    var R1 = seq(ACT.map(function (m, i) { return [m, i]; }));
    var R2 = seq([[NEWEST[0], 0], [BUFM, 'b'], [NEWEST[1], 1], [NEWEST[2], 3], [BUFM, 'b']]);
    var R3 = seq([[ACT[0], 0], [BUFM, 'b'], [ACT[1], 1], [ACT[3], 3], [BUFM, 'b']]);
    var ROWS = [R0, R1, R2, R3];
    var html = '';
    ROWS.forEach(function (row, r) {
      row.forEach(function (b, j) {
        var isB = b[1] === 'b', late = !isB && b[2] + b[0] > DAY;
        html += I('tem2-t-' + r + j, x(b[2]), ROWY[r], isB ? '' : NAMES[b[1]], {
          w: Math.round(b[0] * PX) - 3, h: 40,
          cls: 'tem2-tb ' + (isB ? 'amber tem2-buf' : TONE[b[1]]) + (late ? ' tem2-late' : '') + ' hidden'
        });
      });
    });
    var rowIds = function (r) { return ROWS[r].map(function (b, j) { return 'tem2-t-' + r + j; }).join(' '); };
    var ticks = '';
    for (var hh = 0; hh <= 9; hh++) ticks += I('tem2-t-k' + hh, x(hh * 60) - 20, 36, (9 + hh) + ':00', { w: 40, cls: 'tem2-tick' });
    var LBL = ['Plan', 'Reality', 'New plan (× 1.3, with buffers)', 'Reality, day 2'];
    var labels = LBL.map(function (l, r) { return I('tem2-t-l' + r, X0, ROWY[r] - 19, l, { cls: 'tem2-rl hidden' }); }).join('');
    var ids = 'tem2-t-end tem2-t-zero tem2-t-late tem2-t-pf tem2-t-tue tem2-t-ok tem2-t-tips tem2-t-moral tem2-t-l0 tem2-t-l1 tem2-t-l2 tem2-t-l3 ' +
      [0, 1, 2, 3].map(rowIds).join(' ');

    var N = notes('te-time-blocks', [
      ['h', '# Time Blocks and Buffers'],
      ['h2', 'A to-do list says what; a calendar says when'],
      ['', ''],
      ['t', '# Time blocking'],
      ['t1', '- Give each task a block on the calendar'],
      ['t2', '- Name the block by its result, e.g. “spec draft sent”'],
      ['', ''],
      ['f', '# The planning fallacy'],
      ['f1', '- We plan for the best case, so tasks run long'],
      ['f2', '- One overrun pushes every later block'],
      ['f3', '- (term from Daniel Kahneman and Amos Tversky)'],
      ['', ''],
      ['x', '# Plan with your real ratio'],
      ['x1', '- Track estimate vs actual for a few weeks'],
      ['x2', '- Multiply new estimates by your ratio'],
      ['x3', '- Plan fewer tasks; move the rest on purpose'],
      ['', ''],
      ['b', '# Add buffers'],
      ['b1', '- Leave 30 minutes after big blocks'],
      ['b2', '- An unused buffer is a gift, not waste']
    ]);

    S.push(build({
      level: 'mid', id: 'te-time-blocks', title: 'Time Blocks and Buffers', pillar: 'Scheduling', file: 'time-blocks.md',
      tag: 'Tasks run longer than we think: plan with your <b>real estimate ratio</b> and leave <b>buffers</b>.',
      N: N, ids: ids,
      html: ticks + labels + html +
        I('tem2-t-end', x(DAY) - 1, 30, '', { w: 2, h: 330, cls: 'tem2-endl' }) +
        I('tem2-t-zero', 420, 186, F('<b>{0} of {0} min</b> booked · 0 min slack', DAY), { w: 300, cls: 'card gray tem2-small hidden' }) +
        I('tem2-t-late', 420, 186, F('Day ends <b>{0}</b>: {1} min late', clock(sum(ACT)), OVER), { w: 300, cls: 'card red tem2-small hidden' }) +
        I('tem2-t-pf', 40, 186, F('Ren’s last 4 weeks: actual ÷ estimate = <b>{0}</b>', RATIO), { w: 360, cls: 'card purple tem2-small hidden' }) +
        I('tem2-t-tue', 600, 230, F('→ Tuesday: {0}, {1}', NAMES[2], NAMES[4]), { w: 180, cls: 'card gray tem2-small hidden' }) +
        I('tem2-t-ok', 560, 300, F('Ends <b>{0}</b>, on time', clock(REAL2)), { w: 220, cls: 'card green tem2-small hidden' }) +
        I('tem2-t-tips', 40, 186, '<span class="chip">result in the name</span> <span class="chip">an appointment with yourself</span> <span class="chip">ratio checked monthly</span>',
          { w: 720, cls: 'tem2-chips hidden' }) +
        moral('tem2-t-moral', 'Plan with your real ratio, and leave buffers'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, rowIds(0) + ' tem2-t-l0 tem2-t-end'], [1, 'tem2-t-zero', 1], [2, 'tem2-t-l1 tem2-t-10'], [3, rowIds(1)], [3, 'tem2-t-late', 3],
          [4, 'tem2-t-pf', 4], [5, 'tem2-t-l2 tem2-t-20 tem2-t-22 tem2-t-23 tem2-t-tue'], [6, 'tem2-t-21 tem2-t-24'], [7, rowIds(3) + ' tem2-t-l3 tem2-t-ok'],
          [8, 'tem2-t-tips', 8], [9, 'tem2-t-moral']]));
      },
      steps: [
        { l: ['h', 't', 't1'], say: 'Ren <b>time-blocks</b> Monday: five tasks, each with its own block on the calendar, back to back.' },
        { l: ['t2'], say: F('It looks perfect: {0} of {0} minutes booked. But there is <b>zero slack</b>.', DAY) },
        { l: ['f', 'f1'], say: F('The spec draft takes {0} minutes, not {1}. That is the <b>planning fallacy</b>: we plan for the best case.', ACT[0], EST[0]), w: 3800 },
        { l: ['f2'], say: F('Every later block slides. The last two tasks land after 16:00; the day ends at <b>{0}</b>.', clock(sum(ACT))), w: 3800 },
        { l: ['f3', 'x', 'x1'], say: F('Ren checks his last four weeks: on average, tasks take <b>{0}×</b> his estimate. That is his real ratio.', RATIO), w: 3800 },
        { l: ['x2', 'x3'], say: F('He multiplies by {0}. Only <b>three tasks</b> fit now; two move to Tuesday, on purpose and not by accident.', RATIO), w: 3800 },
        { l: ['b', 'b1'], say: F('He adds two <b>{0}-minute buffers</b> after the big blocks. The plan uses {1} of {2} minutes.', BUFM, PLAN2, DAY), w: 3600 },
        { l: ['b2'], say: F('Day 2: tasks still vary, but the buffers soak it up. The day ends at <b>{0}</b>.', clock(REAL2)) },
        { l: ['t2', 'x1'], say: 'Habits that keep it working: name blocks by their <b>result</b>, treat them like a meeting, and check your ratio every month.', w: 3800 },
        { l: [], say: 'Plan with your <b>real ratio</b>, and leave buffers.' }
      ]
    }));
  })();

  /* ======================= 6. Protect Your Focus (interruptions) ======================= */
  (function () {
    var BLOCK = 120, PINGS = [12, 25, 41, 60, 78, 97], REPLY = 2, REFOCUS = 10, BATCH = 15;
    var LOST = PINGS.length * (REPLY + REFOCUS), FOCUS = BLOCK - LOST;
    PINGS.forEach(function (p, i) { if (i && p - PINGS[i - 1] < REPLY + REFOCUS) throw new Error('te-focus: pings overlap'); });
    if (LOST !== 72 || FOCUS !== 48 || PINGS[PINGS.length - 1] + REPLY + REFOCUS > BLOCK) throw new Error('te-focus: data drifted');
    var X0 = 40, PX = 6, BY = 140;
    var x = function (m) { return X0 + m * PX; };
    var clock = function (m) { var t = 10 * 60 + m; return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); };
    var TRAY = [560, 300];
    var html = I('tem2-f-bar', X0, BY, '', { w: BLOCK * PX, h: 50, cls: 'tem2-fbar hidden' }) +
      I('tem2-f-lab', X0, BY - 26, F('10:00–12:00 · Hana · design spec'), { cls: 'tem2-rl hidden' });
    PINGS.forEach(function (p, i) {
      html += I('tem2-f-r' + i, x(p), BY, '', { w: (REPLY + REFOCUS) * PX, h: 50, cls: 'tem2-lost hidden' });
      html += I('tem2-f-p' + i, x(p) - 14, BY + 60, '💬', { cls: 'tem2-ping hidden' });
    });
    var ticks = '';
    for (var m = 0; m <= BLOCK; m += 30) ticks += I('tem2-f-k' + m, x(m) - 20, BY + 54 + 46, clock(m), { w: 40, cls: 'tem2-tick hidden' });
    var R_IDS = PINGS.map(function (p, i) { return 'tem2-f-r' + i; }).join(' ');
    var P_IDS = PINGS.map(function (p, i) { return 'tem2-f-p' + i; }).join(' ');
    var K_IDS = [0, 30, 60, 90, 120].map(function (mm) { return 'tem2-f-k' + mm; }).join(' ');
    var ids = 'tem2-f-bar tem2-f-lab tem2-f-cnt tem2-f-math tem2-f-res tem2-f-fix tem2-f-tray tem2-f-out tem2-f-urg tem2-f-moral ' + R_IDS + ' ' + P_IDS + ' ' + K_IDS;

    var N = notes('te-focus', [
      ['h', '# Protect Your Focus'],
      ['h2', 'Deep work needs long, unbroken time'],
      ['', ''],
      ['c', '# What one interruption costs'],
      ['c1', '- The reply itself: a minute or two'],
      ['c2', '- Getting back into the task: often much longer'],
      ['c3', '- Attention residue: part of your mind stays on the last thing'],
      ['c4', '- (term from researcher Sophie Leroy)'],
      ['', ''],
      ['f', '# Guard the block'],
      ['f1', '- Notifications off, chat closed, phone away'],
      ['f2', '- Show it: status “Focus until 12:00”'],
      ['', ''],
      ['b', '# Batch the shallow work'],
      ['b1', '- Answer messages at set times, e.g. 12:00 and 16:00'],
      ['b2', '- Agree an urgent channel: “if it is on fire, call me”']
    ]);

    S.push(build({
      level: 'mid', id: 'te-focus', title: 'Protect Your Focus', pillar: 'Focus', file: 'focus.md',
      tag: 'Each interruption costs the reply <b>plus the time to refocus</b>: guard focus blocks and batch messages.',
      N: N, ids: ids,
      html: html + ticks +
        I('tem2-f-cnt', 40, 20, '<div class="hd">Real focus time</div><b class="tem2-big" id="tem2-f-cv"></b>', { w: 220, cls: 'card green hidden' }) +
        I('tem2-f-math', 280, 20, F('<div class="hd">Cost of the pings</div>{0} × ({1} min reply + {2} min to refocus) = <b>{3} min</b>', PINGS.length, REPLY, REFOCUS, LOST) +
          '<div class="tem2-tiny">10 min to refocus is an example; it varies by person and task</div>', { w: 480, cls: 'card red tem2-small hidden' }) +
        I('tem2-f-res', 40, 260, '<div class="hd">Attention residue</div><div class="tem2-small">Back on the spec, but part of her mind is still on the last message.</div>', { w: 340, cls: 'card purple hidden' }) +
        I('tem2-f-fix', 40, 260, '<span class="chip">🔕 notifications off</span> <span class="chip">✕ chat closed</span> <span class="chip">📵 phone away</span> <span class="chip purple">Focus until 12:00</span>',
          { w: 480, cls: 'tem2-chips hidden' }) +
        I('tem2-f-tray', TRAY[0], TRAY[1], F('<div class="hd">Batch at 12:00</div><div class="tem2-small">{0} messages wait here</div>', PINGS.length), { w: 200, cls: 'card amber hidden' }) +
        I('tem2-f-out', 40, 300, F('Focus block: <b>{0} min</b>. Then {1} messages answered in one {2}-min batch.', BLOCK, PINGS.length, BATCH), { w: 480, cls: 'card green tem2-small hidden' }) +
        I('tem2-f-urg', 40, 300, '<div class="hd">The urgent path</div><div class="tem2-small">The team agrees: real emergencies are a phone call. Almost nothing else is hurt by a 2-hour wait.</div>',
          { w: 480, cls: 'card blue hidden' }) +
        moral('tem2-f-moral', 'Guard long blocks for deep work; batch the rest'),
      R: function (a, k, paint) {
        var pingVis = k >= 2 && k <= 5 ? R_IDS + ' ' + P_IDS : k === 1 ? 'tem2-f-r0 tem2-f-p0' : '';
        paint(a, vis(k, [[0, 'tem2-f-bar tem2-f-lab tem2-f-cnt ' + K_IDS], [3, 'tem2-f-math', 3], [4, 'tem2-f-res', 4], [5, 'tem2-f-fix'], [6, 'tem2-f-tray'],
          [7, 'tem2-f-out', 7], [8, 'tem2-f-urg'], [9, 'tem2-f-moral']]) + ' ' + pingVis);
        var f = k === 0 || k >= 6 ? BLOCK : k === 1 ? BLOCK - REPLY - REFOCUS : FOCUS;
        a.text('tem2-f-cv', f + ' / ' + BLOCK + ' min');
        tone(a, 'tem2-f-cnt', f === BLOCK ? 'green' : 'red');
        PINGS.forEach(function (p, i) { a.move('tem2-f-p' + i, x(p) - 14, BY + 60); });
      },
      steps: [
        { l: ['h', 'h2'], say: F('Hana blocks <b>{0} minutes</b>, 10:00 to 12:00, to write a design spec. Chat stays open.', BLOCK) },
        { l: ['c', 'c1', 'c2'], say: F('10:12: a message. The reply takes {0} minutes, but getting back into the spec takes about <b>{1} more</b>.', REPLY, REFOCUS), w: 3800 },
        { l: ['c2'], say: F('By noon there have been <b>{0} pings</b>. Each one breaks the block in two.', PINGS.length) },
        { l: ['c1', 'c2'], say: F('The bill: {0} minutes lost. Of a {1}-minute block, only <b>{2} minutes</b> were real focus.', LOST, BLOCK, FOCUS), w: 3800 },
        { l: ['c3', 'c4'], say: 'Worse, after each switch part of her mind stays on the last message: <b>attention residue</b>. Even the focus minutes are thinner.', w: 4000 },
        { l: ['f', 'f1', 'f2'], say: 'Next day she guards the block: <b>notifications off</b>, chat closed, phone away, and a status that says so.' },
        { l: ['b', 'b1'], say: 'Messages still arrive, but they <b>wait in a batch</b> until 12:00. Nothing breaks the block.', fx: function (a) { PINGS.forEach(function (p, i) { a.send('tem2-f-bar', 'tem2-f-tray', '💬'); }); } },
        { l: ['b1'], say: F('Result: <b>{0} focus minutes</b>, and all {1} messages answered in one {2}-minute batch.', BLOCK, PINGS.length, BATCH) },
        { l: ['b2'], say: 'And for real emergencies the team agrees on an <b>urgent path</b>: a phone call. Very little else needs an answer within 2 hours.', w: 3800 },
        { l: [], say: 'Guard <b>long blocks</b> for deep work; batch the rest.' }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'te-weekly-plan': {
      facts: [['Weekly review', 'A short, regular look back at the week and ahead at the next one'],
        ['Outcome', 'A result you can check (“page live”), not an activity (“work on page”)'],
        ['Big rocks', 'The few important outcomes you block time for first'],
        ['Buffer', 'Time left empty on purpose for the unplanned, often about 20%']],
      pitfalls: ['Planning 100% of the week: the first surprise breaks the plan.',
        'Choosing ten “priorities”: if everything is a priority, nothing is.',
        'Skipping the review when the week was bad, which is when it helps most.'],
      uses: ['A Friday or Monday 30-minute planning slot on your calendar, every week.',
        'Team leads share their three outcomes in the weekly meeting so trade-offs are visible.'],
      interview: [{ q: 'How do you plan your week?', a: 'I do a short weekly review: I check what slipped and why, pick three outcomes, block time for them first, fit small tasks around them and keep a buffer for surprises.' }]
    },
    'te-time-blocks': {
      facts: [['Time blocking', 'Giving each task its own slot on the calendar'],
        ['Planning fallacy', 'The habit of underestimating how long our own tasks take'],
        ['Estimate ratio', 'Actual time ÷ estimated time, tracked over several weeks'],
        ['Buffer block', 'An empty slot after big tasks that absorbs overruns']],
      pitfalls: ['Booking blocks back to back with no slack.',
        'Treating your own blocks as free time that anyone can book over.',
        'Never comparing estimates with actuals, so the ratio never improves.'],
      uses: ['Engineers plan a sprint with their team’s real velocity instead of hopes.',
        'Consultants quote projects using their own estimate ratio from past jobs.'],
      interview: [{ q: 'Your tasks keep running late. What do you change?', a: 'I track estimates against actuals to find my real ratio, plan with it, schedule fewer tasks per day, and add buffers after the big ones.' }]
    },
    'te-focus': {
      facts: [['Deep work', 'Hard, focused work on one task without distraction (Cal Newport’s term)'],
        ['Context switch', 'Moving your attention from one task to another'],
        ['Attention residue', 'Thoughts about the previous task that stay after you switch'],
        ['Batching', 'Doing similar small tasks together at set times']],
      pitfalls: ['Counting the reply time and forgetting the refocus time.',
        'Keeping chat open “just in case” during a focus block.',
        'Batching without telling the team, so people think you ignore them.'],
      uses: ['Team “focus hours” where nobody books meetings or expects replies.',
        'A support rota, so one person handles interruptions and the rest can focus.'],
      interview: [{ q: 'How do you handle interruptions?', a: 'I protect focus blocks: notifications off and a visible status. I answer messages in batches at set times, and the team has a phone call for real emergencies.' }]
    }
  });
})();
