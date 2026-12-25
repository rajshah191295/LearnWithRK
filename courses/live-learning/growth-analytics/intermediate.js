/* Growth & Product Analytics track: Intermediate lessons (level 'mid').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one paint(a, k) that sets the whole picture for step k (toolkit TGRA from core.js).
 * Every class and id starts with tgrowthanal- (CSS: intermediate.css + shared pieces in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var T = window.TGRA, PFX = 'tgrowthanal-';
  var lesson = T.lesson, steps = T.steps, cell = T.cell, pct = T.pct, comma = T.comma;
  var S = [];

  /* ======================= 5. Cohort tables ======================= */
  (function () {
    var L = lesson('ct');
    var NAMES = ['W1', 'W2', 'W3', 'W4'];
    var C = [[400, 160, 120, 108], [500, 225, 170], [450, 216], [600]];
    var R = C.map(function (r) { return r.map(function (n) { return n / r[0]; }); });
    var old = C.filter(function (r) { return r.length > 1; });
    var wk1 = old.reduce(function (s, r) { return s + r[1]; }, 0) / old.reduce(function (s, r) { return s + r[0]; }, 0);
    var plain = (R[0][1] + R[1][1] + R[2][1]) / 3;
    if (R.map(function (r) { return r.map(function (v) { return pct(v); }).join(' '); }).join('|') !== '100% 40% 30% 27%|100% 45% 34%|100% 48%|100%' ||
      pct(wk1, 1) !== '44.5%' || pct(plain, 1) !== '44.3%') throw new Error('ga-cohort-table: data');
    var X = function (c) { return 196 + c * 92; }, Y = function (r) { return 62 + r * 54; };
    var cells = [];
    C.forEach(function (r, i) { r.forEach(function (n, c) { cells.push([i, c]); }); });
    var cid = function (i, c) { return 'c' + i + c; };
    var ROW1 = [[0, 0], [0, 1], [0, 2], [0, 3]], COL1 = [[0, 1], [1, 1], [2, 1]], DIAG = [[0, 3], [1, 2], [2, 1], [3, 0]];
    var inSet = function (set, i, c) { return set.some(function (p) { return p[0] === i && p[1] === c; }); };

    S.push({
      level: 'mid', id: 'ga-cohort-table', title: 'Cohort Tables', pillar: 'Retention', file: 'cohorts.py',
      tag: 'A <b>cohort table</b> puts one sign-up group per row and its age in weeks across. Read <b>rows</b>, <b>columns</b> and <b>diagonals</b> for three different stories.',
      code: [
        '# TabiLog weekly cohorts: active users N weeks after sign-up',
        'COHORTS = {        # sign-up week: active in week 0, 1, 2, 3',
        '    "W1": [400, 160, 120, 108],',
        '    "W2": [500, 225, 170],',
        '    "W3": [450, 216],',
        '    "W4": [600],',
        '}',
        'for week, row in COHORTS.items():',
        '    print(week, [f"{n / row[0]:.0%}" for n in row])',
        '# W1 100% 40% 30% 27% | W2 100% 45% 34% | W3 100% 48%',
        '# a column = same age, different cohorts',
        'old = [row for row in COHORTS.values() if len(row) > 1]',
        'wk1 = sum(r[1] for r in old) / sum(r[0] for r in old)',
        'print(f"{wk1:.1%}")    # 44.5% (weighted by cohort size)',
        '# a diagonal = same calendar week, different ages:',
        '# W1 week 3, W2 week 2, W3 week 1, W4 week 0'
      ].join('\n'),
      html:
        T.label(L, 'cap', 20, 10, 'TabiLog · share of each cohort still active') +
        L.I('h0', 20, 38, 'Cohort', { w: 76, cls: PFX + 'tick hidden' }) +
        L.I('h1', 100, 38, 'Users', { w: 80, cls: PFX + 'tick hidden' }) +
        [0, 1, 2, 3].map(function (c) { return L.I('w' + c, X(c), 38, 'Week {n}'.replace('{n}', c), { w: 84, cls: PFX + 'tick c hidden' }); }).join('') +
        NAMES.map(function (n, i) {
          return L.I('n' + i, 20, Y(i), '<b>' + n + '</b>', { w: 70, h: 46, cls: PFX + 'ctl hidden' }) +
            L.I('s' + i, 100, Y(i), comma(C[i][0]), { w: 80, h: 46, cls: PFX + 'ctl m hidden' });
        }).join('') +
        cells.map(function (p) { return L.I(cid(p[0], p[1]), X(p[1]), Y(p[0]), '<b id="' + L.id(cid(p[0], p[1])) + '-v">–</b>', { w: 84, h: 46, cls: PFX + 'cell hidden' }); }).join('') +
        L.I('dg', X(0) - 6, Y(0) - 6, '', { w: 4 * 92 + 4, h: 4 * 54 + 4, cls: PFX + 'diag hidden' }) +
        T.kpi(L, 'k', 584, 62, 196, 'Week-1 retention', 'blue', 70) +
        T.note(L, 'n', 584, 146, 196, 'gray') +
        T.note(L, 'b', 20, 288, 760, 'gray') +
        T.moral(L, 'moral', 'Rows show a cohort, columns compare cohorts, diagonals show calendar time'),
      steps: steps([
        [[1, 2, 3, 4, 5, 6], 'A <b>cohort table</b> puts one cohort per row: users grouped by the week they signed up. The second column says how many started.'],
        [[2, 7, 8], 'Fill row W1 as a share of its own start: <b>100%, 40%, 30%, 27%</b> still active in weeks 0 to 3.'],
        [[3, 4, 5, 8, 9], 'Fill every row. Newer cohorts have had less time, so the table is a <b>triangle</b>.'],
        [[2, 9], 'Read a <b>row</b> to see one cohort\'s retention curve: W1 falls from 100% to 27% in three weeks.'],
        [[10, 11, 12], 'Read a <b>column</b> to compare cohorts at the same age. Week-1 retention climbs <b>40% → 45% → 48%</b>: the new onboarding is working.'],
        [[11, 12, 13], 'To average a column, weight by cohort size: 601 of 1,350 users is <b>44.5%</b>. A plain average of the three percentages gives 44.3%.'],
        [[14, 15], 'A <b>diagonal</b> is one calendar week seen at different ages. An outage or a public holiday shows up as a dip along a diagonal.'],
        [[5], 'Be careful with the newest cohort: W4 has only week 0. One data point is not a trend yet.'],
        [[0], 'Most product analytics tools draw this table for you; knowing how to read it is the skill.', 3400]
      ], function (a, k) {
        var on = ['cap', 'h0', 'h1', 'w0', 'w1', 'w2', 'w3', 'n0', 'n1', 'n2', 'n3', 's0', 's1', 's2', 's3'];
        cells.forEach(function (p) { if (k >= 2 || (k === 1 && p[0] === 0)) on.push(cid(p[0], p[1])); });
        if (k >= 4) on.push('k');
        if (k >= 3 && k <= 7) on.push('n');
        if (k >= 1 && k <= 7) on.push('b');
        if (k === 6) on.push('dg');
        if (k === 8) on.push('moral');
        L.only(a, on);
        cells.forEach(function (p) {
          var id = cid(p[0], p[1]), v = R[p[0]][p[1]];
          L.t(a, id + '-v', pct(v));
          L.css(a, id, '--v', String(Math.round(v * 100)));
          var hot = (k === 3 && inSet(ROW1, p[0], p[1])) || ((k === 4 || k === 5) && inSet(COL1, p[0], p[1])) || (k === 6 && inSet(DIAG, p[0], p[1])) || (k === 7 && p[0] === 3);
          L.on(a, id, PFX + 'hot', hot);
          L.on(a, id, PFX + 'off', (k >= 3 && k <= 7) && !hot);
        });
        L.t(a, 'k-v', k === 5 ? '44.5%' : '40 → 45 → 48%');
        if (k === 1) T.setNote(a, L, 'b', 'gray', 'Each cell = active users ÷ the cohort\'s week-0 size. W1: 160 ÷ 400 = <b>40%</b>.');
        if (k === 2) T.setNote(a, L, 'b', 'gray', 'W1 has four weeks of data, W4 only one: older rows are longer.');
        if (k === 3) T.setNote(a, L, 'b', 'blue', '<b>Row</b> = one cohort over time (a retention curve).');
        if (k === 4) T.setNote(a, L, 'b', 'green', '<b>Column</b> = same age, different cohorts. Better onboarding shows up here.');
        if (k === 5) T.setNote(a, L, 'b', 'green', '(160 + 225 + 216) ÷ (400 + 500 + 450) = 601 ÷ 1,350 = <b>44.5%</b>');
        if (k === 6) T.setNote(a, L, 'b', 'amber', '<b>Diagonal</b> = the same calendar week (here week 4 of the year so far).');
        if (k === 7) T.setNote(a, L, 'b', 'red', 'W4: 600 users, week 0 only. Wait before you judge it.');
        if (k === 3) T.setNote(a, L, 'n', 'blue', 'W1: 100% → 40% → 30% → 27%');
        if (k === 4) T.setNote(a, L, 'n', 'green', 'Week 1: W1 40% · W2 45% · W3 48%');
        if (k === 5) T.setNote(a, L, 'n', 'gray', 'Weighted 44.5% vs plain 44.3%. With very different cohort sizes the gap grows.');
        if (k === 6) T.setNote(a, L, 'n', 'amber', 'W1 wk 3 · W2 wk 2 · W3 wk 1 · W4 wk 0');
        if (k === 7) T.setNote(a, L, 'n', 'red', 'Young cohort: too early.');
        if (k === 4) L.flash(a, 'k');
      })
    });
  })();

  /* ======================= 6. Funnels in SQL ======================= */
  (function () {
    var L = lesson('fq');
    /* per user: [event, day]; S = signed_up, T = trip_created, I = friend_invited */
    var U = [
      ['u1', [['S', 1], ['T', 2], ['I', 3]]],
      ['u2', [['S', 1], ['T', 3]]],
      ['u3', [['S', 2]]],
      ['u4', [['S', 1], ['I', 2], ['T', 4]]],
      ['u5', [['S', 2], ['T', 12]]]
    ];
    var WIN = 7;
    var first = function (ev, e) { var d = ev.filter(function (x) { return x[0] === e; }).map(function (x) { return x[1]; }); return d.length ? Math.min.apply(null, d) : null; };
    var naive = ['S', 'T', 'I'].map(function (e) { return U.filter(function (u) { return first(u[1], e) !== null; }).length; });
    var t1 = U.map(function (u) { return first(u[1], 'S'); });
    var t2 = U.map(function (u, i) { var d = u[1].filter(function (x) { return x[0] === 'T' && x[1] >= t1[i] && x[1] < t1[i] + WIN; }).map(function (x) { return x[1]; }); return d.length ? Math.min.apply(null, d) : null; });
    var inv = U.map(function (u, i) { return t2[i] !== null && u[1].some(function (x) { return x[0] === 'I' && x[1] >= t2[i] && x[1] < t1[i] + WIN; }); });
    var ordered = [t1.length, t2.filter(function (v) { return v !== null; }).length, inv.filter(Boolean).length];
    if (naive.join() !== '5,4,2' || ordered.join() !== '5,3,1' || t2[4] !== null || inv[3] !== false) throw new Error('ga-funnel-sql: data');
    var DX = function (d) { return Math.round(96 + (d - 1) * 32); }, UY = function (i) { return 66 + i * 42; };
    var TONE = { S: 'blue', T: 'green', I: 'purple' };
    var mk = [];
    U.forEach(function (u, i) { u[1].forEach(function (x, j) { mk.push(['m' + i + j, i, x[0], x[1]]); }); });
    var OUT_T = 'm41', OUT_I = 'm31';

    S.push({
      level: 'mid', id: 'ga-funnel-sql', title: 'Funnels in SQL', pillar: 'Conversion', file: 'funnel.sql', lang: 'sql',
      tag: 'An honest funnel counts the <b>same users</b>, doing the steps <b>in order</b>, inside a <b>time window</b>. In SQL that means one CTE per step.',
      code: [
        '-- naive: any order, any time',
        'SELECT event, COUNT(DISTINCT user_id) AS users',
        'FROM events GROUP BY event;            -- 5, 4, 2',
        '',
        '-- ordered funnel, 7-day window from sign-up (PostgreSQL)',
        'WITH s AS (                     -- step 1: first sign-up',
        '  SELECT user_id, MIN(ts) AS t1 FROM events',
        "  WHERE event = 'signed_up' GROUP BY user_id",
        '), t AS (                       -- step 2: trip inside the window',
        '  SELECT s.user_id, s.t1, MIN(e.ts) AS t2',
        '  FROM s JOIN events e ON e.user_id = s.user_id',
        "  WHERE e.event = 'trip_created' AND e.ts >= s.t1",
        "    AND e.ts < s.t1 + INTERVAL '7 days'",
        '  GROUP BY s.user_id, s.t1',
        '), i AS (                       -- step 3: invite after the trip',
        '  SELECT DISTINCT t.user_id',
        '  FROM t JOIN events e ON e.user_id = t.user_id',
        "  WHERE e.event = 'friend_invited' AND e.ts >= t.t2",
        "    AND e.ts < t.t1 + INTERVAL '7 days'",
        ')',
        'SELECT (SELECT COUNT(*) FROM s) AS signed_up,',
        '       (SELECT COUNT(*) FROM t) AS created_trip,',
        '       (SELECT COUNT(*) FROM i) AS invited;   -- 5, 3, 1'
      ].join('\n'),
      html:
        T.label(L, 'cap', 20, 10, 'Events per user · day 1 to 14') +
        [1, 4, 7, 10, 13].map(function (d) { return L.I('d' + d, DX(d) - 20, 36, 'day {n}'.replace('{n}', d), { w: 40, cls: PFX + 'tick c hidden' }); }).join('') +
        U.map(function (u, i) {
          return L.I('u' + i, 20, UY(i) + 6, '<b>' + u[0] + '</b>', { w: 50, cls: PFX + 'mono hidden' }) +
            L.I('lane' + i, 76, UY(i) + 16, '', { w: 440, h: 2, cls: PFX + 'lane hidden' }) +
            L.I('win' + i, DX(t1[i]) - 14, UY(i), '', { w: WIN * 32, h: 34, cls: PFX + 'win hidden' });
        }).join('') +
        mk.map(function (m) { return L.I(m[0], DX(m[3]) - 13, UY(m[1]) + 4, m[2], { w: 26, h: 26, cls: PFX + 'ev ' + TONE[m[2]] + ' hidden' }); }).join('') +
        L.I('lg', 20, 282, '<span class="' + PFX + 'key blue">S = signed_up</span><span class="' + PFX + 'key green">T = trip_created</span><span class="' + PFX + 'key purple">I = friend_invited</span>', { w: 500, cls: PFX + 'legend hidden' }) +
        T.bar(L, 'r0', 556, 40, 224, 'signed_up', 'blue', { lw: 96, vw: 46 }) +
        T.bar(L, 'r1', 556, 78, 224, 'trip_created', 'green', { lw: 96, vw: 46 }) +
        T.bar(L, 'r2', 556, 116, 224, 'invited', 'purple', { lw: 96, vw: 46 }) +
        T.kpi(L, 'nv', 556, 160, 108, 'Naive', 'gray', 60) +
        T.kpi(L, 'od', 672, 160, 108, 'Ordered', 'green', 60) +
        T.note(L, 'n', 20, 312, 760, 'gray') +
        T.moral(L, 'moral', 'A funnel needs the same users, in order, inside a window'),
      steps: steps([
        [[4], 'Here are the raw events of five users over two weeks. <b>S</b> = signed up, <b>T</b> = created a trip, <b>I</b> = invited a friend.'],
        [[0, 1, 2], 'The naive query counts distinct users per event: <b>5 → 4 → 2</b>. It ignores order and timing, so it flatters the funnel.'],
        [[5, 6, 7], 'Step 1 finds each user\'s first sign-up time, <b>t1</b>. All five users enter the funnel.'],
        [[12], 'Give each user a <b>7-day window</b> that starts at their own sign-up. Steps outside it do not count.'],
        [[8, 9, 10, 11, 12, 13], 'Step 2 keeps a trip only inside the window. u5 created a trip on day 12, ten days after signing up: <b>3</b> users remain.'],
        [[14, 15, 16, 17, 18], 'Step 3 needs an invite <b>after</b> the trip. u4 invited a friend before creating any trip, so only <b>1</b> user finishes.'],
        [[20, 21, 22], 'The honest funnel is <b>5 → 3 → 1</b>, not 5 → 4 → 2. Same data, a very different story.'],
        [[4], 'Choose the order and the window from the product question, write them next to the chart, and keep them fixed when you compare months.'],
        [[22], 'Most analytics tools have a funnel report with these settings; SQL lets you check what they really count.', 3400]
      ], function (a, k) {
        var on = ['cap', 'd1', 'd4', 'd7', 'd10', 'd13', 'lg'];
        U.forEach(function (u, i) { on.push('u' + i, 'lane' + i); if (k >= 3) on.push('win' + i); });
        mk.forEach(function (m) { on.push(m[0]); });
        if (k >= 1) on.push('r0', 'r1', 'r2', 'nv');
        if (k >= 6) on.push('od');
        if (k >= 1) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        var vals = k <= 1 ? naive : k === 2 || k === 3 ? [5, null, null] : k === 4 ? [5, 3, null] : ordered;
        ['r0', 'r1', 'r2'].forEach(function (r, i) { T.setBar(a, L, r, vals[i] === null ? 0 : vals[i] / 5, vals[i] === null ? '–' : String(vals[i])); });
        L.t(a, 'nv-v', '5 · 4 · 2');
        L.t(a, 'od-v', '5 · 3 · 1');
        mk.forEach(function (m) {
          L.on(a, m[0], PFX + 'hot', k === 2 && m[2] === 'S');
          L.on(a, m[0], PFX + 'out', (k >= 4 && m[0] === OUT_T) || (k >= 5 && m[0] === OUT_I));
        });
        L.on(a, 'win4', PFX + 'hot', k === 4);
        if (k === 1) T.setNote(a, L, 'n', 'red', 'Naive: anyone who <i>ever</i> did each event. u4 and u5 count as finishing steps they did not finish in order or in time.');
        if (k === 2) T.setNote(a, L, 'n', 'blue', 't1 = first signed_up per user · 5 users');
        if (k === 3) T.setNote(a, L, 'n', 'blue', 'Window = [t1, t1 + 7 days). u5 signed up on day 2, so the window closes before day 9.');
        if (k === 4) T.setNote(a, L, 'n', 'amber', 'u5: trip on day 12 is outside the window → dropped. Trips: u1, u2, u4 = <b>3</b>.');
        if (k === 5) T.setNote(a, L, 'n', 'amber', 'u4: invite on day 2, trip on day 4 → invite came first → dropped. Invites: u1 = <b>1</b>.');
        if (k === 6) T.setNote(a, L, 'n', 'green', 'Ordered with a 7-day window: <b>5 → 3 → 1</b> (100% → 60% → 20%).');
        if (k >= 7) T.setNote(a, L, 'n', 'purple', 'Write the rules next to the chart: <b>order: strict · window: 7 days from sign-up · unit: users</b>.');
        if (k === 6) L.flash(a, 'od');
      })
    });
  })();

  /* ======================= 7. Activation ======================= */
  (function () {
    var L = lesson('ac');
    var B = [[1200, 180], [400, 200], [250, 150], [150, 99]];
    var TOTAL = B.reduce(function (s, b) { return s + b[0]; }, 0);
    var sum = function (arr, j) { return arr.reduce(function (s, b) { return s + b[j]; }, 0); };
    var TH = [1, 2, 3].map(function (k) {
      var hit = B.slice(k), miss = B.slice(0, k);
      return [sum(hit, 0) / TOTAL, sum(hit, 1) / sum(hit, 0), sum(miss, 1) / sum(miss, 0)];
    });
    var SHOW = TH.map(function (t) { return [pct(t[0], 1), pct(t[1]), pct(t[2])]; });
    if (TOTAL !== 2000 || SHOW.map(function (s) { return s.join(' '); }).join('|') !== '40.0% 56% 15%|20.0% 62% 24%|7.5% 66% 29%' ||
      B.map(function (b) { return pct(b[1] / b[0]); }).join() !== '15%,50%,60%,66%') throw new Error('ga-activation: data');
    var LBL = ['0 invites', '1 invite', '2 invites', '3+ invites'];
    var Y = function (i) { return 64 + i * 50; };

    S.push({
      level: 'mid', id: 'ga-activation', title: 'Activation and the Aha Moment', pillar: 'Activation', file: 'activation.py',
      tag: '<b>Activation</b> is the early action that marks a user who will stay. Find a threshold that <b>separates</b> stayers, that many users can <b>reach</b>, then <b>test</b> it.',
      code: [
        '# TabiLog: invites in the first 7 days vs. active in week 4',
        'BUCKETS = {0: (1200, 180), 1: (400, 200),   # invites: (users, retained)',
        '           2: (250, 150), 3: (150, 99)}     # 3 means 3 or more',
        'total = sum(n for n, _ in BUCKETS.values())  # 2000',
        'for k in (1, 2, 3):',
        '    hit = [BUCKETS[b] for b in BUCKETS if b >= k]',
        '    miss = [BUCKETS[b] for b in BUCKETS if b < k]',
        '    reach = sum(n for n, _ in hit) / total',
        '    ret_hit = sum(r for _, r in hit) / sum(n for n, _ in hit)',
        '    ret_miss = sum(r for _, r in miss) / sum(n for n, _ in miss)',
        '    print(k, f"{reach:.1%} {ret_hit:.0%} {ret_miss:.0%}")',
        '# 1 40.0% 56% 15%',
        '# 2 20.0% 62% 24%',
        '# 3 7.5% 66% 29%'
      ].join('\n'),
      html:
        T.label(L, 'cap', 20, 10, '2,000 new users · friends invited in the first 7 days') +
        L.I('hu', 116, 40, 'Users', { w: 120, cls: PFX + 'tick hidden' }) +
        L.I('hr', 380, 40, 'Active in week 4', { w: 200, cls: PFX + 'tick hidden' }) +
        B.map(function (b, i) {
          return T.bar(L, 'u' + i, 20, Y(i), 340, LBL[i], 'blue', { lw: 86, vw: 46, h: 40 }) +
            T.bar(L, 'r' + i, 372, Y(i), 210, '', 'green', { lw: 0, vw: 40, h: 40 });
        }).join('') +
        L.I('cut', 14, Y(1) - 7, '<span id="' + L.id('cut') + '-t">≥ 1</span>', { w: 576, h: 4, cls: PFX + 'cut hidden' }) +
        T.kpi(L, 'k0', 604, 64, 176, 'Reach the threshold', 'blue', 58) +
        T.kpi(L, 'k1', 604, 130, 176, 'Stay · reached it', 'green', 58) +
        T.kpi(L, 'k2', 604, 196, 176, 'Stay · did not', 'gray', 58) +
        T.note(L, 'n', 20, 276, 760, 'gray') +
        T.moral(L, 'moral', 'Find the early action that separates stayers, then prove it with a test'),
      steps: steps([
        [[0, 1, 2], 'Which early action predicts that a new user stays? Take <b>2,000</b> new users and count the friends each invited in their first 7 days.'],
        [[1, 2, 3], 'Most invite no one: <b>1,200</b> users. Then 400 invite one friend, 250 invite two, and 150 invite three or more.'],
        [[1, 2], 'Now week-4 retention per bucket: <b>15%</b> with zero invites, then 50%, 60% and 66%. The big jump is at the first invite.'],
        [[4, 5, 6, 7, 8, 9, 10, 11], 'Try the threshold <b>1 invite or more</b>: 40% of users reach it, 56% of them stay, against 15% of everyone else.'],
        [[4, 10, 12], 'Threshold <b>2 or more</b>: only 20% reach it. They stay at 62%, and the rest now stay at 24%.'],
        [[4, 10, 13], 'Threshold <b>3 or more</b>: just 7.5% reach it, at 66%. The gap is smaller and almost no one gets there.'],
        [[11], 'Pick <b>one invite in the first week</b>: a wide gap (56% vs 15%), many users can reach it, and the message is simple. That is the candidate aha moment.'],
        [[0], 'Careful: people who invite may simply be keener. <b>Correlation is not cause.</b> Test it: nudge half of new users to invite, then compare retention.'],
        [[0], 'Once the test confirms it, the activation rate becomes an input metric that onboarding owns.', 3400]
      ], function (a, k) {
        var on = ['cap', 'hu', 'u0', 'u1', 'u2', 'u3'];
        if (k >= 2) on.push('hr', 'r0', 'r1', 'r2', 'r3');
        if (k >= 3 && k <= 6) on.push('cut', 'k0', 'k1', 'k2');
        if (k >= 1 && k !== 8) on.push('n');
        if (k === 8) on.push('moral', 'k0', 'k1', 'k2', 'cut');
        L.only(a, on);
        var th = k === 4 ? 2 : k === 5 ? 3 : 1;
        B.forEach(function (b, i) {
          T.setBar(a, L, 'u' + i, k >= 1 ? b[0] / 1200 : 0, k >= 1 ? comma(b[0]) : '–');
          T.setBar(a, L, 'r' + i, k >= 2 ? b[1] / b[0] : 0, k >= 2 ? pct(b[1] / b[0]) : '–');
          var hit = k >= 3 && i >= th;
          L.tone(a, 'u' + i, hit ? 'green' : 'blue');
          L.on(a, 'u' + i, PFX + 'off', k >= 3 && !hit);
          L.on(a, 'r' + i, PFX + 'off', k >= 3 && !hit);
        });
        L.move(a, 'cut', 14, Y(th) - 7);
        L.t(a, 'cut-t', '≥ ' + th);
        var s = SHOW[th - 1];
        L.t(a, 'k0-v', s[0]);
        L.t(a, 'k1-v', s[1]);
        L.t(a, 'k2-v', s[2]);
        if (k === 1) T.setNote(a, L, 'n', 'blue', '1,200 + 400 + 250 + 150 = <b>2,000</b> users. 60% never invite anyone in week one.');
        if (k === 2) T.setNote(a, L, 'n', 'green', '180 of 1,200 = 15% · 200 of 400 = 50% · 150 of 250 = 60% · 99 of 150 = 66%');
        if (k === 3) T.setNote(a, L, 'n', 'green', '≥ 1: 800 users reach it (40%). 449 of 800 stay = <b>56%</b>; 180 of 1,200 stay = <b>15%</b>.');
        if (k === 4) T.setNote(a, L, 'n', 'amber', '≥ 2: 400 users (20%). 249 of 400 = <b>62%</b>; the rest: 380 of 1,600 = <b>24%</b>.');
        if (k === 5) T.setNote(a, L, 'n', 'amber', '≥ 3: 150 users (7.5%). 99 of 150 = <b>66%</b>; the rest: 530 of 1,850 = <b>29%</b>.');
        if (k === 6) T.setNote(a, L, 'n', 'green', 'A good activation threshold: <b>big gap</b> + <b>many can reach it</b> + <b>early</b> + <b>easy to explain</b>.');
        if (k === 7) T.setNote(a, L, 'n', 'red', 'Run an A/B test: half of new users see an "invite a travel buddy" step. If their week-4 retention rises, the link is causal.');
        if (k >= 3 && k <= 5) L.flash(a, 'k1');
      })
    });
  })();

  /* ======================= 8. Tracking plans ======================= */
  (function () {
    var L = lesson('tp');
    var PLAN = { trip_created: ['trip_id', 'city'], friend_invited: ['trip_id', 'via'] };
    var IN = [
      ['e1', 'trip_created', ['trip_id', 'city'], 'trip_id, city'],
      ['e2', 'TripCreated', ['trip_id'], 'trip_id'],
      ['e3', 'friend_invited', ['trip_id', 'via'], 'trip_id, via'],
      ['e3', 'friend_invited', ['trip_id', 'via'], 'trip_id, via'],
      ['e4', 'trip_created', ['trip_id'], 'trip_id']
    ];
    var seen = [], RES = [];
    IN.forEach(function (e) {
      if (seen.indexOf(e[0]) >= 0) { RES.push('dup'); return; }
      seen.push(e[0]);
      if (!PLAN[e[1]]) RES.push('unknown');
      else if (PLAN[e[1]].some(function (p) { return e[2].indexOf(p) < 0; })) RES.push('missing');
      else RES.push('ok');
    });
    var CNT = ['ok', 'unknown', 'missing', 'dup'].map(function (r) { return RES.filter(function (x) { return x === r; }).length; });
    if (RES.join() !== 'ok,unknown,ok,dup,missing' || CNT.join() !== '2,1,1,1') throw new Error('ga-tracking-plan: data');
    /* 16:30 UTC on 1 March 2026 seen from Japan (UTC+9, no daylight saving) */
    var jst = new Date(Date.UTC(2026, 2, 1, 16, 30) + 9 * 3600 * 1000);
    if (jst.getUTCDate() !== 2 || jst.getUTCHours() !== 1 || jst.getUTCMinutes() !== 30) throw new Error('ga-tracking-plan: time');
    var STAT = {
      ok: ['✓ accepted', 'green'], unknown: ['✗ unknown name', 'red'], missing: ['✗ missing city', 'red'], dup: ['duplicate', 'amber']
    };
    var W = [36, 126, 112, 140];
    var STEP_OF = [1, 2, 3, 3, 4];

    S.push({
      level: 'mid', id: 'ga-tracking-plan', title: 'Tracking Plans and Data Quality', pillar: 'Tracking', file: 'tracking_plan.py',
      tag: 'A <b>tracking plan</b> is the contract for your events. <b>Validate</b> every event against it, drop <b>duplicates</b>, and store time in <b>UTC</b>.',
      code: [
        '# TabiLog tracking plan: event names and required properties',
        'PLAN = {"trip_created":   {"trip_id", "city"},',
        '        "friend_invited": {"trip_id", "via"}}',
        'INCOMING = [   # event id, name, properties',
        '  ("e1", "trip_created",   {"trip_id": "t9", "city": "Kyoto"}),',
        '  ("e2", "TripCreated",    {"trip_id": "t10"}),',
        '  ("e3", "friend_invited", {"trip_id": "t9", "via": "line"}),',
        '  ("e3", "friend_invited", {"trip_id": "t9", "via": "line"}),',
        '  ("e4", "trip_created",   {"trip_id": "t11"}),',
        ']',
        'seen, good, bad = set(), [], []',
        'for eid, name, props in INCOMING:',
        '    if eid in seen:',
        '        continue                    # retry: drop the duplicate',
        '    seen.add(eid)',
        '    if name not in PLAN:',
        '        bad.append((eid, "unknown event"))',
        '    elif PLAN[name] - props.keys():',
        '        missing = sorted(PLAN[name] - props.keys())',
        '        bad.append((eid, "missing " + ", ".join(missing)))',
        '    else:',
        '        good.append(eid)',
        'print(good, bad)  # [e1, e3]  [(e2, unknown event), (e4, missing city)]',
        'from datetime import datetime, timedelta, timezone',
        'JST = timezone(timedelta(hours=9))',
        't = datetime(2026, 3, 1, 16, 30, tzinfo=timezone.utc)',
        'print(t.astimezone(JST))   # 2026-03-02 01:30:00+09:00'
      ].join('\n'),
      html:
        T.label(L, 'cap', 20, 10, 'Incoming events from the apps') +
        T.head(L, 'hd', 20, 34, 470, cell(W[0], 'id') + cell(W[1], 'event') + cell(W[2], 'properties') + cell(W[3], 'check')) +
        IN.map(function (e, i) {
          return T.row(L, 'r' + i, 20, 58 + i * 40, 470, cell(W[0], '<b>' + e[0] + '</b>', 'm') + cell(W[1], e[1], 'm') + cell(W[2], e[3], 'm') +
            cell(W[3], '<span id="' + L.id('r' + i) + '-s">…</span>', PFX + 'stat'), 'gray', 32);
        }).join('') +
        L.I('plan', 510, 30, '<div class="hd">Tracking plan</div><div class="' + PFX + 'mono">trip_created<br><small>· trip_id · city</small><br>friend_invited<br><small>· trip_id · via</small></div>', { w: 270, h: 118, cls: 'card purple hidden' }) +
        T.kpi(L, 'ka', 510, 160, 84, 'Accepted', 'green', 58) +
        T.kpi(L, 'kr', 603, 160, 84, 'Rejected', 'red', 58) +
        T.kpi(L, 'kd', 696, 160, 84, 'Dupes', 'amber', 58) +
        L.I('tz', 510, 230, '<div class="hd">Same moment</div><div class="' + PFX + 'mono">16:30 UTC · 1 Mar<br>01:30 JST · <b>2 Mar</b></div>', { w: 270, h: 86, cls: 'card blue hidden' }) +
        T.note(L, 'n', 20, 268, 470, 'gray') +
        T.moral(L, 'moral', 'Agree the plan, validate every event, store time in UTC'),
      steps: steps([
        [[0, 1, 2], 'A <b>tracking plan</b> is the contract for your data: each event name and the properties it must carry. Engineering, analytics and product agree on it.'],
        [[4, 11, 14, 15, 17, 20, 21], 'Events arrive from the apps. e1 has a known name and both required properties: <b>accepted</b>.'],
        [[5, 15, 16], 'e2 says <b>TripCreated</b>, a name not in the plan. Accepting it would split one action across two names, so it is <b>rejected</b>.'],
        [[6, 7, 12, 13], 'e3 is fine. Then e3 arrives <b>again</b>: a mobile retry after a weak signal. Same event id means a duplicate, so it is dropped.'],
        [[8, 17, 18, 19], 'e4 is a trip with no <b>city</b>. A missing required property is rejected and reported to the team that sent it.'],
        [[22], 'Result: 2 accepted, 2 rejected, 1 duplicate dropped. Alert when the reject rate jumps, for example right after an app release.'],
        [[23, 24, 25, 26], 'Time zones: 16:30 UTC on 1 March is <b>01:30 on 2 March</b> in Japan (UTC+9, no daylight saving). Store UTC, report in the team\'s zone.'],
        [[1, 2], 'Keep personal data out of events: ids, not emails or phone numbers. In Japan the APPI governs personal information, so check the official guidance first.'],
        [[0], 'Treat the plan like code: review changes, version it, and test events before each release.', 3400]
      ], function (a, k) {
        var on = ['cap', 'hd', 'plan'];
        IN.forEach(function (e, i) { if (k >= 1) on.push('r' + i); });
        if (k >= 1) on.push('ka', 'kr', 'kd');
        if (k >= 6) on.push('tz');
        if (k >= 1 && k <= 7) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        var c = { ok: 0, unknown: 0, missing: 0, dup: 0 };
        IN.forEach(function (e, i) {
          var done = k >= STEP_OF[i], st = STAT[RES[i]];
          if (done) c[RES[i]]++;
          L.t(a, 'r' + i + '-s', done ? st[0] : '…');
          L.tone(a, 'r' + i, done ? st[1] : 'gray');
          L.on(a, 'r' + i, PFX + 'off', done && RES[i] === 'dup');
          L.on(a, 'r' + i, PFX + 'hot', k === STEP_OF[i] && k <= 4);
        });
        L.t(a, 'ka-v', String(c.ok));
        L.t(a, 'kr-v', String(c.unknown + c.missing));
        L.t(a, 'kd-v', String(c.dup));
        if (k === 1) T.setNote(a, L, 'n', 'green', 'e1: name is in the plan ✓ · trip_id ✓ · city ✓');
        if (k === 2) T.setNote(a, L, 'n', 'red', 'e2: "TripCreated" is not in the plan. Fix the app to send <b>trip_created</b>.');
        if (k === 3) T.setNote(a, L, 'n', 'amber', 'Second e3: id already seen → drop. Without this, retries inflate invites.');
        if (k === 4) T.setNote(a, L, 'n', 'red', 'e4: required property <b>city</b> is missing → reject and report.');
        if (k === 5) T.setNote(a, L, 'n', 'purple', 'Watch the <b>reject rate</b> per app version: 2 of 4 unique events here. A jump after a release means a tracking bug.');
        if (k === 6) T.setNote(a, L, 'n', 'blue', 'A "daily" count cut at UTC midnight splits a Japanese day at 09:00. Convert to JST before grouping by day.');
        if (k === 7) T.setNote(a, L, 'n', 'red', 'No PII in properties: use <b>user_id</b>, never email or phone. Japan: APPI rules apply (see the PPC\'s official guidance).');
        if (k >= 1 && k <= 4) L.flash(a, 'r' + IN.map(function (e, i) { return i; }).filter(function (i) { return STEP_OF[i] === k; }).pop());
      })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ga-cohort-table': {
      facts: [['Cohort table', 'Rows = start groups, columns = age, cells = share still active'], ['Weighted average', 'Sum of active ÷ sum of cohort sizes, not the mean of percentages'],
        ['Diagonal', 'Cells that happened in the same calendar period'], ['Young cohort', 'A recent group with only a few data points']],
      pitfalls: ['Averaging percentages from cohorts of very different sizes.', 'Calling a trend from the newest one or two cohorts.',
        'Mixing weekly and monthly cohorts in one view.'],
      uses: ['Checking whether a product change improved early retention for new users.', 'Spotting outages, holidays (e.g. Golden Week) or campaigns as diagonal patterns.'],
      interview: [{ q: 'How do you read a cohort table?', a: 'Rows show one cohort over time, columns compare cohorts at the same age to see whether the product improved, and diagonals show calendar effects such as outages or holidays.' }]
    },
    'ga-funnel-sql': {
      facts: [['CTE', 'A named sub-query (WITH ... AS) used as one step of a query'], ['Ordered funnel', 'Each step must happen after the previous one'],
        ['Conversion window', 'Time allowed from the first step, e.g. 7 days'], ['COUNT(DISTINCT user_id)', 'Counts people, not events']],
      pitfalls: ['Counting events instead of distinct users.', 'Letting each step have its own window instead of one window from the first step.',
        'Forgetting that time zones change which day an event lands on.'],
      uses: ['Checking a vendor funnel report against your own warehouse.', 'Building onboarding funnels in a data warehouse such as PostgreSQL, BigQuery or Snowflake.'],
      interview: [{ q: 'Why can a naive funnel overstate conversion?', a: 'It counts anyone who ever did each event, ignoring order and timing. Users who did the steps out of order or weeks later inflate the later steps.' }]
    },
    'ga-activation': {
      facts: [['Activation', 'The early action that marks a new user who is likely to stay'], ['Aha moment', 'When a user first feels the product\'s core value'],
        ['Activation rate', 'Share of new users who reach the activation threshold in time'], ['Confounding', 'A hidden factor (like motivation) that drives both the action and retention']],
      pitfalls: ['Choosing a threshold that almost nobody can reach.', 'Treating a correlation as proof and forcing the action on everyone.',
        'Picking an action that happens too late to help onboarding.'],
      uses: ['Designing onboarding around one clear first success.', 'Making the activation rate an input metric for the onboarding team.'],
      interview: [{ q: 'How would you find an activation metric?', a: 'List early actions, compare later retention of users who did and did not do each one at several thresholds, prefer a big gap with wide reach, then confirm cause with an experiment.' }]
    },
    'ga-tracking-plan': {
      facts: [['Tracking plan', 'The agreed list of event names, properties, types and owners'], ['Event id', 'A unique id per event, used to drop retries'],
        ['Schema validation', 'Checking each event against the plan before it reaches reports'], ['UTC', 'The time standard to store; Japan Standard Time is UTC+9 with no daylight saving']],
      pitfalls: ['Letting each platform invent its own names (tripCreated vs trip_created).', 'Grouping by day in UTC for a team that works in Japan time.',
        'Sending personal data such as emails in event properties.'],
      uses: ['Release checklists that include a tracking test for new screens.', 'Data quality alerts when the reject rate rises after an app update.'],
      interview: [{ q: 'An event count doubled overnight. What do you check first?', a: 'Whether it is real or a tracking change: duplicates from retries, a new app version sending the event twice, renamed events, and the reject and duplicate rates by platform and version.' }]
    }
  });
})();
