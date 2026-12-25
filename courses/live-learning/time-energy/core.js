/* Time & Energy Management track: Foundations lessons (level 'core').
 * Lessons: a one-week time audit, the daily energy curve, and the urgent/important matrix.
 * Stage is 800 x 450 px; the right panel is a NOTES panel. Each note line has a fixed key, and steps point
 * at lines by key (N.at throws if a key is missing), so translations never break the links.
 * Every step calls R(a, k): it paints the whole picture for step k, so a deep link or a jump lands on
 * the same picture as playback. Every class and id starts with tem1- (CSS: core.css).
 * All numbers come from the fixed data at the top of each lesson and are checked (throw on drift).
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

  /* ======================= 1. Where the Week Really Goes (time audit) ======================= */
  (function () {
    var CATS = ['D', 'M', 'E', 'A', 'L'];
    var NAMES = ['Deep work', 'Meetings', 'Email & chat', 'Admin', 'Learning'];
    var PLAN = [20, 8, 5, 4, 3];
    /* Mei's logged week: one letter per hour, 9:00 to 17:00, Monday to Friday */
    var WEEK = ['MEDEMADE', 'EMMDEAMA', 'DDEMMEAL', 'MEDMEDAM', 'EMDMEADM'];
    var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var ACT = CATS.map(function (c) { return WEEK.join('').split(c).length - 1; });
    var sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };
    /* longest focus: count deep-work runs of 2 h or more */
    var RUNS = WEEK.reduce(function (n, d) { return n + (d.match(/D{2,}/g) || []).length; }, 0);
    var MOVE = 5; /* batching email moves 5 h back to deep work */
    var AFTER = ACT.slice(); AFTER[0] += MOVE; AFTER[2] -= MOVE;
    if (sum(PLAN) !== 40 || sum(ACT) !== 40 || ACT.join() !== '9,13,11,6,1' || RUNS !== 1 || sum(AFTER) !== 40 || AFTER[0] !== 14 || AFTER[2] !== 6)
      throw new Error('te-time-audit: data drifted');
    var GAP = PLAN[0] - ACT[0];
    var MAXH = 20;
    var pct = function (h) { return Math.round(h / MAXH * 100) + '%'; };

    var N = notes('te-time-audit', [
      ['h', '# Where the Week Really Goes'],
      ['h2', 'Feeling busy is not the same as knowing'],
      ['', ''],
      ['a', '# Run a one-week time audit'],
      ['a1', '- Log what you do in 30- or 60-minute blocks'],
      ['a2', '- Log as you go, not from memory on Friday'],
      ['a3', '- Use 4 to 6 simple categories'],
      ['', ''],
      ['c', '# Compare with your plan'],
      ['c1', '- Planned vs actual hours per category'],
      ['c2', '- The biggest gap is your first target'],
      ['c3', '- Look for leaks: what grew without a decision?'],
      ['', ''],
      ['p', '# Look at the shape, not just totals'],
      ['p1', '- How many 2-hour blocks of focus did you get?'],
      ['p2', '- Scattered single hours rarely hold deep work'],
      ['', ''],
      ['f', '# Fix one thing, then measure again'],
      ['f1', '- One change per week, e.g. batch email 3 times a day'],
      ['f2', '- Re-audit to see if it worked']
    ]);

    var grid = '<div class="tem1-gh"><span></span>' + DAYS.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>';
    for (var h = 0; h < 8; h++) {
      grid += '<div class="tem1-gr"><span>' + (9 + h) + ':00</span>';
      for (var d = 0; d < 5; d++) grid += '<i class="tem1-c tem1-k' + WEEK[d][h] + '" style="--i:' + (d * 8 + h) + '"></i>';
      grid += '</div>';
    }
    var bars = NAMES.map(function (n, i) {
      return '<div class="tem1-br" id="tem1-a-r' + i + '"><span>' + n + '</span><div class="tem1-tr"><i class="tem1-pl" id="tem1-a-p' + i + '"></i>' +
        '<i class="tem1-ac tem1-k' + CATS[i] + '" id="tem1-a-f' + i + '"></i></div><b id="tem1-a-v' + i + '"></b></div>';
    }).join('');
    var legend = NAMES.map(function (n, i) { return '<span class="tem1-lg"><i class="tem1-k' + CATS[i] + '"></i>' + n + '</span>'; }).join('');
    var ids = 'tem1-a-week tem1-a-q tem1-a-leg tem1-a-bars tem1-a-gap tem1-a-run tem1-a-fix tem1-a-next tem1-a-moral';

    S.push(build({
      level: 'core', id: 'te-time-audit', title: 'Where the Week Really Goes', pillar: 'Awareness', file: 'time-audit.md',
      tag: 'A one-week <b>time audit</b> shows where the hours really go, so you fix the biggest gap first.',
      N: N, ids: ids,
      html:
        I('tem1-a-week', 20, 16, '<div class="hd">Mei’s week, hour by hour</div><div class="tem1-grid" id="tem1-a-grid">' + grid + '</div>', { w: 360, cls: 'card gray hidden' }) +
        I('tem1-a-q', 70, 150, 'Busy all week… but where did <b>40 hours</b> go?', { w: 260, cls: 'tem1-bub amber hidden' }) +
        I('tem1-a-leg', 20, 346, legend, { w: 370, cls: 'tem1-legend hidden' }) +
        I('tem1-a-bars', 400, 16, '<div class="hd">Hours: actual vs plan <small class="tem1-key">▯ plan</small></div>' + bars, { w: 380, cls: 'card blue hidden' }) +
        I('tem1-a-gap', 400, 232, F('Deep work: <b>{0} h</b> of {1} h planned (<b>−{2} h</b>)', ACT[0], PLAN[0], GAP), { w: 380, cls: 'card red tem1-note hidden' }) +
        I('tem1-a-run', 400, 290, F('Focus blocks of 2 h or more: <b>{0}</b> all week', RUNS), { w: 380, cls: 'card purple tem1-note hidden' }) +
        I('tem1-a-fix', 400, 232, F('One fix: check email at 3 set times a day → <b>{0} h</b> back to deep work', MOVE), { w: 380, cls: 'card green tem1-note hidden' }) +
        I('tem1-a-next', 400, 310, F('Next week’s audit: deep work <b>{0} h → {1} h</b>', ACT[0], AFTER[0]), { w: 380, cls: 'card green tem1-note hidden' }) +
        moral('tem1-a-moral', 'Measure first, then fix the biggest gap'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem1-a-week'], [0, 'tem1-a-q', 0], [1, 'tem1-a-leg'], [2, 'tem1-a-bars'], [3, 'tem1-a-gap', 4],
          [5, 'tem1-a-run', 5], [6, 'tem1-a-fix'], [7, 'tem1-a-next'], [8, 'tem1-a-moral']]));
        a.rm('tem1-a-grid', 'tem1-on tem1-fme tem1-fd');
        if (k >= 1) a.add('tem1-a-grid', 'tem1-on');
        if (k === 4) a.add('tem1-a-grid', 'tem1-fme');
        if (k === 5) a.add('tem1-a-grid', 'tem1-fd');
        var vals = k >= 7 ? AFTER : ACT;
        NAMES.forEach(function (n, i) {
          a.css('tem1-a-f' + i, 'width', k >= 2 ? pct(vals[i]) : '0%');
          a.css('tem1-a-p' + i, 'width', k >= 3 ? pct(PLAN[i]) : '0%');
          a.text('tem1-a-v' + i, k >= 3 ? vals[i] + '/' + PLAN[i] : String(vals[i]));
          tone(a, 'tem1-a-r' + i, null);
        });
        if (k === 3) tone(a, 'tem1-a-r0', 'red');
        if (k === 4) tone(a, 'tem1-a-r1 tem1-a-r2', 'red');
        if (k >= 6) tone(a, 'tem1-a-r0 tem1-a-r2', 'green');
      },
      steps: [
        { l: ['h', 'h2'], say: 'Mei, a product designer, is busy all week but ships little. <b>Feeling busy</b> does not tell her where the time went.' },
        { l: ['a', 'a1', 'a2', 'a3'], say: 'She runs a <b>time audit</b>: for one week she logs every hour as it happens, in five simple categories.', w: 3800 },
        { l: ['c1'], say: 'Adding up the hours gives the <b>actual</b> split: meetings and email take more than half of the week.' },
        { l: ['c', 'c2'], say: F('Next to her plan, the biggest gap jumps out: deep work got <b>{0} h</b> instead of {1} h.', ACT[0], PLAN[0]), w: 3600 },
        { l: ['c3'], say: F('The <b>leaks</b>: meetings grew by {0} h and email by {1} h. Nobody decided that; it just happened.', ACT[1] - PLAN[1], ACT[2] - PLAN[2]), w: 3800 },
        { l: ['p', 'p1', 'p2'], say: F('The shape matters too. Deep work came in single scattered hours: only <b>{0}</b> block of 2 h or more.', RUNS), w: 3800 },
        { l: ['f', 'f1'], say: 'Mei picks <b>one fix</b>: email at three set times a day instead of all day long.' },
        { l: ['f2'], say: F('She audits again the next week. Deep work rises from {0} h to <b>{1} h</b>; email drops to {2} h.', ACT[0], AFTER[0], AFTER[2]) },
        { l: [], say: '<b>Measure first</b>, then fix the biggest gap, one change at a time.' }
      ]
    }));
  })();

  /* ======================= 2. Energy, Not Just Hours (energy curve) ======================= */
  (function () {
    var HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
    var E = [4, 6, 8, 9, 7, 5, 4, 5, 7, 6, 5, 3]; /* Ken's self-rated energy, average of one week (1-10) */
    var PEAK = Math.max.apply(null, E), DIP = Math.min.apply(null, E.slice(3, 8));
    var at = function (hr) { return E[HOURS.indexOf(hr)]; };
    var HARD_OLD = at(14), HARD_NEW = (at(10) + at(11)) / 2;
    if (PEAK !== 9 || HOURS[E.indexOf(PEAK)] !== 11 || DIP !== 4 || HARD_OLD !== 4 || HARD_NEW !== 8.5 || at(16) !== 7)
      throw new Error('te-energy-curve: data drifted');
    /* chart geometry inside the card's svg (440 x 270) */
    var X0 = 40, DX = 34, Y0 = 240, DY = 20;
    var px = function (hr) { return X0 + (hr - 8) * DX; };
    var py = function (e) { return Y0 - e * DY; };
    var path = E.map(function (e, i) { return (i ? 'L' : 'M') + px(HOURS[i]) + ' ' + py(e); }).join(' ');
    var OWL = 3; /* a later chronotype: same shape, three hours later */
    var owl = E.map(function (e, i) { return (i ? 'L' : 'M') + px(HOURS[i] + OWL) + ' ' + py(e); })
      .filter(function (s, i) { return HOURS[i] + OWL <= 19; }).join(' ').replace(/^L/, 'M');
    var CX = 20, CY = 16; /* card position: chips are placed in stage coordinates */
    var chipAt = function (hr, e) { return [CX + 12 + px(hr) - 60, CY + 30 + py(e) - 44]; };

    var N = notes('te-energy-curve', [
      ['h', '# Energy, Not Just Hours'],
      ['h2', 'An hour at your best is worth more than an hour at your worst'],
      ['', ''],
      ['c', '# Find your energy curve'],
      ['c1', '- Rate your energy 1–10 every hour for a week'],
      ['c2', '- Many people peak in the late morning'],
      ['c3', '- and dip in the early afternoon'],
      ['', ''],
      ['m', '# Match the task to the energy'],
      ['m1', '- Hardest thinking work → your peak'],
      ['m2', '- Routine tasks, email, admin → your dip'],
      ['m3', '- Talks and brainstorms → your second wind'],
      ['', ''],
      ['s', '# Four sources of energy'],
      ['s1', '- Body: sleep, food, movement'],
      ['s2', '- Emotion, mind (focus) and meaning'],
      ['s3', '- (a model from Loehr and Schwartz)'],
      ['', ''],
      ['r', '# Recharge on purpose'],
      ['r1', '- Short breaks, a walk, lunch away from the desk'],
      ['r2', '- Your curve is yours: night owls peak later'],
      ['r3', '- General education, not medical advice']
    ]);

    var axis = '';
    HOURS.forEach(function (hr) { if (hr % 2 === 0) axis += '<text class="tem1-ax" x="' + px(hr) + '" y="262">' + hr + ':00</text>'; });
    var chart = '<svg class="tem1-svg" width="440" height="270" viewBox="0 0 440 270" aria-hidden="true">' +
      '<rect id="tem1-e-pk" class="tem1-zone tem1-zg hidden" x="' + (px(10) - 10) + '" y="20" width="' + (2 * DX + 20) + '" height="225"/>' +
      '<rect id="tem1-e-dp" class="tem1-zone tem1-zr hidden" x="' + (px(13) - 10) + '" y="20" width="' + (2 * DX + 20) + '" height="225"/>' +
      '<line class="tem1-base" x1="30" y1="' + Y0 + '" x2="430" y2="' + Y0 + '"/>' + axis +
      '<path id="tem1-e-owl" class="tem1-owl hidden" d="' + owl + '" pathLength="1"/>' +
      '<path id="tem1-e-ln" class="tem1-line" d="' + path + '" pathLength="1"/>' +
      '</svg>';
    var srcs = [['Body', 6], ['Emotion', 7], ['Mind', 5], ['Meaning', 8]];
    var srcHtml = srcs.map(function (s, i) {
      return '<div class="tem1-src"><span>' + s[0] + '</span><div class="tem1-tr"><i class="tem1-sf" id="tem1-e-s' + i + '" style="width:' + s[1] * 10 + '%"></i></div></div>';
    }).join('');
    var p0 = chipAt(14, at(14)), p1 = chipAt(10, at(10)), p2 = chipAt(16, at(16));
    var ids = 'tem1-e-chart tem1-e-clk tem1-e-pkl tem1-e-dpl tem1-e-hard tem1-e-easy tem1-e-team tem1-e-score tem1-e-rule tem1-e-src ' +
      'tem1-e-pk tem1-e-dp tem1-e-owl tem1-e-b1 tem1-e-b2 tem1-e-own tem1-e-moral';

    S.push(build({
      level: 'core', id: 'te-energy-curve', title: 'Energy, Not Just Hours', pillar: 'Energy', file: 'energy-curve.md',
      tag: 'Not all hours are equal: put your <b>hardest work in your peak energy</b> and easy work in the dip.',
      N: N, ids: ids,
      html:
        I('tem1-e-chart', CX, CY, '<div class="hd">Ken’s energy through the day (1–10)</div>' + chart, { w: 470, cls: 'card gray hidden' }) +
        I('tem1-e-pkl', CX + px(10) - 4, CY + 250, F('peak · {0}', PEAK), { cls: 'tem1-tag green hidden' }) +
        I('tem1-e-dpl', CX + px(13) - 4, CY + 250, F('dip · {0}', DIP), { cls: 'tem1-tag red hidden' }) +
        I('tem1-e-hard', p0[0], p0[1], '✎ Proposal (hard)', { w: 128, cls: 'tem1-task purple hidden' }) +
        I('tem1-e-easy', p1[0], p1[1], '✉ Email (easy)', { w: 128, cls: 'tem1-task gray hidden' }) +
        I('tem1-e-team', p2[0], p2[1], '☺ Team brainstorm', { w: 128, cls: 'tem1-task blue hidden' }) +
        I('tem1-e-b1', CX + 12 + px(12) - 14, CY + 268, '☕', { cls: 'tem1-brk hidden' }) +
        I('tem1-e-b2', CX + 12 + px(15) - 14, CY + 268, '🚶', { cls: 'tem1-brk hidden' }) +
        I('tem1-e-clk', 510, 16, '<div class="hd">Same 60 minutes?</div><div class="tem1-two"><span>10:00–11:00</span><span>14:00–15:00</span></div>' +
          '<div class="tem1-small">Same length on the calendar. Not the same value.</div>', { w: 270, cls: 'card amber hidden' }) +
        I('tem1-e-score', 510, 136, '<div class="hd">Energy for the hard task</div><b id="tem1-e-sv" class="tem1-big"></b>', { w: 270, cls: 'card purple hidden' }) +
        I('tem1-e-rule', 510, 136, '<div class="hd">Match demand to energy</div><div class="tem1-small">hard thinking → peak<br>routine work → dip<br>people, ideas → second wind</div>',
          { w: 270, cls: 'card green hidden' }) +
        I('tem1-e-src', 510, 136, '<div class="hd">Four sources of energy</div>' + srcHtml, { w: 270, cls: 'card blue hidden' }) +
        I('tem1-e-own', 510, 136, '<div class="hd">Your curve is yours</div><div class="tem1-small">Dashed line: a night owl, same shape <b>' + OWL + ' h later</b>. Log a week to find yours.</div>',
          { w: 270, cls: 'card amber hidden' }) +
        moral('tem1-e-moral', 'Spend your best hours on your hardest work'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem1-e-chart'], [0, 'tem1-e-clk', 1], [2, 'tem1-e-pk tem1-e-dp tem1-e-pkl tem1-e-dpl'], [3, 'tem1-e-hard tem1-e-easy'],
          [3, 'tem1-e-score', 4], [5, 'tem1-e-team'], [5, 'tem1-e-rule', 5], [6, 'tem1-e-src', 6], [7, 'tem1-e-b1 tem1-e-b2'], [8, 'tem1-e-owl tem1-e-own'], [9, 'tem1-e-moral']]));
        a.rm('tem1-e-ln', 'tem1-drawn'); if (k >= 1) a.add('tem1-e-ln', 'tem1-drawn');
        a.rm('tem1-e-owl', 'tem1-drawn'); if (k >= 8) a.add('tem1-e-owl', 'tem1-drawn');
        var hard = k >= 4 ? chipAt(10.5, HARD_NEW) : p0, easy = k >= 4 ? chipAt(14, at(14)) : p1;
        a.move('tem1-e-hard', hard[0], hard[1]); a.move('tem1-e-easy', easy[0], easy[1]);
        a.text('tem1-e-sv', k >= 4 ? HARD_OLD + ' → ' + HARD_NEW : String(HARD_OLD));
        tone(a, 'tem1-e-score', k >= 4 ? 'green' : 'red');
      },
      steps: [
        { l: ['h', 'h2'], say: 'Ken has two free hours: one at 10:00, one at 14:00. On the calendar they look the same. Are they <b>worth</b> the same?' },
        { l: ['c', 'c1'], say: 'For a week Ken rates his energy every hour. The average gives his <b>energy curve</b>.', fx: function (a) { a.flash('tem1-e-chart'); } },
        { l: ['c2', 'c3'], say: F('A common shape: a <b>peak</b> in the late morning ({0} at 11:00) and a <b>dip</b> after lunch ({1} at 14:00).', PEAK, DIP), w: 3800 },
        { l: ['m'], say: F('But Ken writes his big proposal at 14:00, in the dip, and does email at 10:00. The hard task gets energy <b>{0}</b>.', HARD_OLD), w: 3800 },
        { l: ['m1', 'm2'], say: F('He swaps them: the proposal moves to 10–12, email to the dip. Energy for the hard task: <b>{0} → {1}</b>.', HARD_OLD, HARD_NEW), w: 3800 },
        { l: ['m3'], say: 'Talks and brainstorms fit the <b>second wind</b> late in the afternoon, when energy rises again.' },
        { l: ['s', 's1', 's2', 's3'], say: 'Energy has <b>four sources</b>: body, emotion, mind and meaning. A low battery in any one drains the rest.', w: 3800 },
        { l: ['r', 'r1'], say: 'Ken adds <b>real breaks</b>: lunch away from the desk and a short walk at 15:00. Rest is part of the plan.' },
        { l: ['r2', 'r3'], say: F('Curves differ. A <b>night owl</b> may have the same shape {0} hours later. Log your own week before you plan.', OWL), w: 3800 },
        { l: [], say: 'Spend your <b>best hours</b> on your hardest work.' }
      ]
    }));
  })();

  /* ======================= 3. Urgent vs Important (Eisenhower matrix) ======================= */
  (function () {
    /* [label, urgent, important, hours] */
    var T = [
      ['Fix client login bug', 1, 1, 2],
      ['Board report, due 17:00', 1, 1, 1],
      ['Plan next quarter', 0, 1, 3],
      ['Learn the new API', 0, 1, 2],
      ['Prepare 1:1 with Ren', 0, 1, 1],
      ['Vendor survey reply', 1, 0, 1],
      ['Weekly status call', 1, 0, 1],
      ['Sort old folders', 0, 0, 1]
    ];
    var q = function (t) { return t[2] ? (t[1] ? 0 : 1) : (t[1] ? 2 : 3); };
    var QH = [0, 0, 0, 0];
    T.forEach(function (t) { QH[q(t)] += t[3]; });
    if (QH.join() !== '3,6,2,1' || T.length !== 8) throw new Error('te-priorities: data drifted');
    var QX = [290, 540, 290, 540], QY = [40, 40, 220, 220];
    var QW = 240, QHT = 172;
    var home = function (i) { return [32, 52 + i * 38]; };
    var slot = function (i) {
      var qi = q(T[i]), n = 0;
      for (var j = 0; j < i; j++) if (q(T[j]) === qi) n++;
      return [QX[qi] + 10, QY[qi] + 58 + n * 36];
    };
    var STEP_OF_Q = [3, 4, 5, 6];
    var QN = [['Do now', 'urgent + important'], ['Schedule', 'important, not urgent'], ['Delegate or batch', 'urgent, not important'], ['Drop', 'neither']];
    var QT = ['red', 'green', 'amber', 'gray'];

    var N = notes('te-priorities', [
      ['h', '# Urgent vs Important'],
      ['h2', 'Urgent things shout; important things rarely do'],
      ['', ''],
      ['q', '# Ask two questions'],
      ['q1', '- Important: does it move my goals?'],
      ['q2', '- Urgent: is there a near deadline or someone waiting?'],
      ['', ''],
      ['x', '# The four boxes (the Eisenhower matrix)'],
      ['x1', '- Urgent + important → do it now'],
      ['x2', '- Important, not urgent → schedule it'],
      ['x3', '- Urgent, not important → delegate, batch or shrink'],
      ['x4', '- Neither → drop it'],
      ['', ''],
      ['f', '# Where the future lives'],
      ['f1', '- Box 2 (planning, learning, people) prevents fires'],
      ['f2', '- Book box 2 time first, before the week fills up']
    ]);

    var quads = QN.map(function (n, i) {
      return I('tem1-p-q' + i, QX[i], QY[i], '<div class="hd">' + n[0] + '</div><div class="tem1-qs">' + n[1] + '</div><b class="tem1-qh" id="tem1-p-h' + i + '"></b>',
        { w: QW, h: QHT, cls: 'card ' + QT[i] + ' tem1-quad hidden' });
    }).join('');
    var chips = T.map(function (t, i) {
      var p = home(i);
      return I('tem1-p-t' + i, p[0], p[1], t[0] + ' <em>' + t[3] + ' h</em>', { w: 210, cls: 'tem1-chip hidden' });
    }).join('');
    var ids = 'tem1-p-inbox tem1-p-ask tem1-p-q0 tem1-p-q1 tem1-p-q2 tem1-p-q3 tem1-p-t0 tem1-p-t1 tem1-p-t2 tem1-p-t3 tem1-p-t4 tem1-p-t5 tem1-p-t6 tem1-p-t7 tem1-p-fut tem1-p-moral';

    S.push(build({
      level: 'core', id: 'te-priorities', title: 'Urgent vs Important', pillar: 'Priorities', file: 'priorities.md',
      tag: 'Sort tasks by <b>urgent</b> and <b>important</b>, then protect the important work that never shouts.',
      N: N, ids: ids,
      html:
        I('tem1-p-inbox', 20, 16, '<div class="hd">Monday 9:00 · Mina’s list</div>', { w: 236, h: 368, cls: 'card gray hidden' }) +
        I('tem1-p-ask', 330, 110, '<div class="hd">Two questions</div><div class="tem1-small"><b>Important?</b> Does it move my goals?<br><b>Urgent?</b> A near deadline, someone waiting?</div>',
          { w: 380, cls: 'card blue hidden' }) +
        quads + chips +
        I('tem1-p-fut', 548, 18, 'Book this box first', { cls: 'tem1-tag green hidden' }) +
        moral('tem1-p-moral', 'Do the urgent, but book time for the important'),
      R: function (a, k, paint) {
        var shown = vis(k, [[0, 'tem1-p-inbox tem1-p-t0 tem1-p-t1 tem1-p-t2 tem1-p-t3 tem1-p-t4 tem1-p-t5 tem1-p-t6 tem1-p-t7'], [1, 'tem1-p-ask', 1],
          [2, 'tem1-p-q0 tem1-p-q1 tem1-p-q2 tem1-p-q3'], [8, 'tem1-p-fut'], [9, 'tem1-p-moral']]);
        paint(a, shown);
        T.forEach(function (t, i) {
          var p = k >= STEP_OF_Q[q(t)] ? slot(i) : home(i);
          a.move('tem1-p-t' + i, p[0], p[1]);
          tone(a, 'tem1-p-t' + i, k >= STEP_OF_Q[q(t)] ? QT[q(t)] : null);
        });
        QH.forEach(function (h, i) { a.text('tem1-p-h' + i, k >= 7 ? h + ' h' : ''); });
        a.rm('tem1-p-q1', 'glow'); if (k >= 8) a.add('tem1-p-q1', 'glow');
      },
      steps: [
        { l: ['h', 'h2'], say: 'Monday morning. Mina has <b>eight tasks</b> and all of them feel like “now”.' },
        { l: ['q', 'q1', 'q2'], say: 'Two questions sort them: is it <b>important</b> (does it move my goals)? Is it <b>urgent</b> (is a deadline close, is someone waiting)?', w: 4000 },
        { l: ['x'], say: 'The answers give <b>four boxes</b>: the urgent/important matrix, often named after US president Eisenhower.' },
        { l: ['x1'], say: F('<b>Do now</b>: the client bug and the report due today. {0} hours that cannot wait.', QH[0]) },
        { l: ['x2'], say: F('<b>Schedule</b>: planning, learning and the 1:1. Important, but nothing forces them, so they slip. {0} hours.', QH[1]), w: 3800 },
        { l: ['x3'], say: 'Urgent but not important to <b>her</b> goals: the survey and the status call. Delegate, batch or make them shorter.' },
        { l: ['x4'], say: '<b>Drop</b>: sorting old folders can wait for ever. Dropping is a valid decision.' },
        { l: ['x1', 'x2', 'x3', 'x4'], say: F('The hours per box: {0} h now, {1} h to schedule, {2} h to hand off, {3} h to drop.', QH[0], QH[1], QH[2], QH[3]) },
        { l: ['f', 'f1', 'f2'], say: 'Box 2 is where the <b>future</b> lives: planning and learning prevent tomorrow’s fires. Book it first.', w: 3800 },
        { l: [], say: 'Do the urgent, but <b>book time</b> for the important.' }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'te-time-audit': {
      facts: [['Time audit', 'A log of what you actually did, kept for a set period (often one week)'],
        ['Category', 'A bucket of similar work; 4 to 6 is enough to see a pattern'],
        ['Leak', 'Time a category gained without anyone deciding it'],
        ['Focus block', 'An unbroken stretch for one demanding task, often 90 minutes to 2 hours']],
      pitfalls: ['Filling in the log from memory at the end of the week: memory flatters you.',
        'Too many categories: the log takes too long and you stop after two days.',
        'Changing five habits at once, so you cannot tell which one worked.'],
      uses: ['Before asking for more people or overtime, show where the current hours go.',
        'Freelancers use the same log to see which clients and tasks really pay.'],
      interview: [{ q: 'How do you know your time is going to the right things?', a: 'I audit a normal week now and then: I log my hours in a few categories, compare them with my plan, and fix the biggest gap first, then check again.' }]
    },
    'te-energy-curve': {
      facts: [['Energy curve', 'How your alertness rises and falls through the day'],
        ['Peak', 'Your best hours for hard thinking; for many people the late morning'],
        ['Post-lunch dip', 'A drop in alertness in the early afternoon that many people notice'],
        ['Chronotype', 'Your natural timing: some people peak early, some late']],
      pitfalls: ['Copying someone else’s routine instead of measuring your own curve.',
        'Filling your peak with email and meetings because they arrive first.',
        'Treating breaks as lost time instead of part of the work.'],
      uses: ['Book focus work in your peak and put routine admin in the dip.',
        'Teams set meeting-free mornings so everyone keeps their peak for deep work.'],
      interview: [{ q: 'How do you plan your day?', a: 'Around energy as well as time. My hardest work goes in my best hours, usually the late morning; routine tasks go in the afternoon dip, and I take real breaks.' }]
    },
    'te-priorities': {
      facts: [['Important', 'Moves your goals or the team’s goals forward'],
        ['Urgent', 'Has a near deadline or someone waiting'],
        ['Eisenhower matrix', 'A 2 × 2 grid of urgent / important used to sort tasks'],
        ['Box 2', 'Important, not urgent: planning, learning, relationships, prevention']],
      pitfalls: ['Treating every request as urgent because the sender says so.',
        'Never scheduling box 2, so it only happens when it turns into a crisis.',
        'Feeling guilty about dropping box 4 tasks instead of dropping them.'],
      uses: ['A Monday sort of the week’s task list in five minutes.',
        'Explaining to a manager why a request waits: it is urgent for them, not important for the team goal.'],
      interview: [{ q: 'You have more work than time. What do you do?', a: 'I sort it by urgency and importance: do the urgent and important, book time for the important but not urgent, delegate or batch the rest, and drop what is neither, then agree the trade-offs with my manager.' }]
    }
  });
})();
