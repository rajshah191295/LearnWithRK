/* Growth & Product Analytics track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step calls one paint(a, k) that sets the whole picture for step k, so jumping lands on the
 * same picture as playback. Every class and id starts with tgrowthanal- (CSS: core.css).
 * This file also defines window.TGRA, the small stage toolkit the other level files reuse.
 * People, companies and figures are fictional examples (TabiLog is an invented travel-planning app). */
(function () {
  'use strict';
  var I = LL.item, PFX = 'tgrowthanal-';
  var TONES = 'gray blue green red amber purple';
  var list = function (v) { return typeof v === 'string' ? v.split(/\s+/).filter(Boolean) : (v || []); };

  /* one lesson = one id namespace; L.only(a, shown) shows exactly the listed items (and draws listed wires) */
  function lesson(key) {
    var pre = PFX + key + '-', items = [], wires = [];
    var full = function (v) { return list(v).map(function (s) { return pre + s; }); };
    var L = {
      pre: pre,
      id: function (s) { return pre + s; },
      I: function (s, x, y, html, o) { items.push(s); return I(pre + s, x, y, html, o); },
      W: function (s, d, cls) { wires.push(s); return LL.wire(pre + s, d, { cls: 'hidden ' + (cls || ''), marker: 'none' }); },
      A: function (s, d, cls) { wires.push(s); return LL.wire(pre + s, d, { cls: 'hidden ' + (cls || '') }); },
      only: function (a, shown) {
        var on = list(shown);
        var offI = items.filter(function (s) { return on.indexOf(s) < 0; });
        var onI = items.filter(function (s) { return on.indexOf(s) >= 0; });
        var offW = wires.filter(function (s) { return on.indexOf(s) < 0; });
        var onW = wires.filter(function (s) { return on.indexOf(s) >= 0; });
        if (offI.length) a.hide(full(offI));
        if (onI.length) a.show(full(onI));
        if (offW.length) { a.rm(full(offW), 'drawn'); a.add(full(offW), 'hidden'); }
        if (onW.length) { a.rm(full(onW), 'hidden'); a.add(full(onW), 'drawn'); }
      },
      t: function (a, s, html) { a.text(full(s), html); },
      tone: function (a, s, t) { a.rm(full(s), TONES); if (t) a.add(full(s), t); },
      on: function (a, s, cls, yes) { if (yes) a.add(full(s), cls); else a.rm(full(s), cls); },
      css: function (a, s, p, v) { a.css(full(s), p, v); },
      flash: function (a, s) { a.flash(full(s)); },
      move: function (a, s, x, y) { a.move(full(s), x, y); }
    };
    return L;
  }

  /* steps from [line, say, wait] rows; every step paints its full end state */
  function steps(rows, paint) {
    return rows.map(function (r, k) {
      return { line: r[0], say: r[1], wait: r[2] || 3600, run: function (a) { paint(a, k); } };
    });
  }

  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pct = function (v, d) { return (100 * v).toFixed(d || 0) + '%'; };
  var frac = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(2) + '%'; };
  var yen = function (v) { return '¥' + comma(v); };

  /* building blocks (all hidden until painted) */
  var cell = function (w, html, cls, id) {
    return '<span class="' + PFX + 'c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  var row = function (L, s, x, y, w, cells, tone, h) {
    return L.I(s, x, y, cells, { w: w, h: h || 28, cls: PFX + 'row ' + (tone || '') + ' hidden' });
  };
  var head = function (L, s, x, y, w, cells) {
    return L.I(s, x, y, cells, { w: w, h: 20, cls: PFX + 'row ' + PFX + 'head hidden' });
  };
  /* label · track · value; fill id = <s>-f, value id = <s>-v */
  var bar = function (L, s, x, y, w, label, tone, o) {
    o = o || {};
    return L.I(s, x, y, '<b class="' + PFX + 'bl" style="width:' + (o.lw != null ? o.lw : 110) + 'px">' + label + '</b>' +
      '<span class="' + PFX + 'bt"><i id="' + L.id(s) + '-f"></i></span><b class="' + PFX + 'bv" id="' + L.id(s) + '-v" style="min-width:' + (o.vw != null ? o.vw : 56) + 'px">–</b>',
      { w: w, h: o.h || 30, cls: PFX + 'bar ' + (tone || 'blue') + ' hidden' });
  };
  var setBar = function (a, L, s, v, text) { a.css(L.id(s) + '-f', 'width', frac(v)); a.text(L.id(s) + '-v', text); };
  /* dashed note; text id = <s>-t */
  var note = function (L, s, x, y, w, tone, h) {
    return L.I(s, x, y, '<span id="' + L.id(s) + '-t">–</span>', { w: w, h: h, cls: PFX + 'note ' + (tone || 'gray') + ' hidden' });
  };
  var setNote = function (a, L, s, tone, html) { L.tone(a, s, tone); L.t(a, s + '-t', html); };
  /* a metric tile: small label, big value (value id = <s>-v) */
  var kpi = function (L, s, x, y, w, label, tone, h) {
    return L.I(s, x, y, '<i>' + label + '</i><b id="' + L.id(s) + '-v">–</b>', { w: w, h: h || 64, cls: PFX + 'kpi ' + (tone || 'blue') + ' hidden' });
  };
  var label = function (L, s, x, y, html, w) { return L.I(s, x, y, html, { w: w, cls: 'label hidden' }); };
  var moral = function (L, s, text, y) { return L.I(s, 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var dot = function (L, s, x, y, tone) { return L.I(s, x - 7, y - 7, '', { w: 14, h: 14, cls: PFX + 'dot ' + (tone || 'blue') + ' hidden' }); };

  window.TGRA = {
    lesson: lesson, steps: steps, comma: comma, pct: pct, frac: frac, yen: yen, cell: cell, row: row, head: head,
    bar: bar, setBar: setBar, note: note, setNote: setNote, kpi: kpi, label: label, moral: moral, dot: dot, TONES: TONES
  };

  var S = [];

  /* ======================= 1. Events ======================= */
  (function () {
    var L = lesson('ev');
    /* user, event, time (JST), shown properties */
    var EV = [
      ['u1', 'app_opened', '09:02', ''],
      ['u1', 'trip_created', '09:05', 'city: Kyoto'],
      ['u2', 'app_opened', '09:40', ''],
      ['u3', 'app_opened', '10:15', ''],
      ['u3', 'trip_created', '10:21', 'city: Osaka'],
      ['u3', 'friend_invited', '10:30', 'via: link'],
      ['u1', 'app_opened', '18:12', ''],
      ['u4', 'app_opened', '20:47', '']
    ];
    var NAMES = ['app_opened', 'trip_created', 'friend_invited'];
    var users = [];
    EV.forEach(function (e) { if (users.indexOf(e[0]) < 0) users.push(e[0]); });
    var COUNT = NAMES.map(function (n) { return EV.filter(function (e) { return e[1] === n; }).length; });
    var creators = [];
    EV.forEach(function (e) { if (e[1] === 'trip_created' && creators.indexOf(e[0]) < 0) creators.push(e[0]); });
    if (EV.length !== 8 || users.length !== 4 || COUNT.join() !== '5,2,1' || creators.length / users.length !== 0.5) throw new Error('ga-events: data');
    var W = [46, 132, 58, 176];
    var rows = EV.map(function (e, i) { return 'r' + i; });
    var PROPS = [1, 4, 5], U1 = [0, 1, 6];

    S.push({
      level: 'core', id: 'ga-events', title: 'Events: The Raw Material', pillar: 'Tracking', file: 'events.py',
      tag: 'Product analytics starts with <b>events</b>: one row per action, saying who did what and when. Every metric is a <b>question asked of those rows</b>.',
      code: [
        '# TabiLog · raw events, one row per action',
        'EVENTS = [  # user, event, time (JST), props',
        '  ("u1", "app_opened",     "09:02", {}),',
        '  ("u1", "trip_created",   "09:05", {"city": "Kyoto"}),',
        '  ("u2", "app_opened",     "09:40", {}),',
        '  ("u3", "app_opened",     "10:15", {}),',
        '  ("u3", "trip_created",   "10:21", {"city": "Osaka"}),',
        '  ("u3", "friend_invited", "10:30", {"via": "link"}),',
        '  ("u1", "app_opened",     "18:12", {}),',
        '  ("u4", "app_opened",     "20:47", {}),',
        ']',
        'users = {u for u, *_ in EVENTS}',
        'print(len(EVENTS), len(users))      # 8 4',
        'counts = {}',
        'for _, name, *_ in EVENTS:',
        '    counts[name] = counts.get(name, 0) + 1',
        'print(counts)  # app_opened 5, trip_created 2, friend_invited 1',
        'creators = {u for u, n, *_ in EVENTS if n == "trip_created"}',
        'print(len(creators) / len(users))   # 0.5'
      ].join('\n'),
      html:
        label(L, 'cap', 20, 10, 'TabiLog · one day of <b>raw events</b>') +
        head(L, 'hd', 20, 38, 470, cell(W[0], 'user') + cell(W[1], 'event') + cell(W[2], 'time') + cell(W[3], 'properties')) +
        EV.map(function (e, i) {
          return row(L, 'r' + i, 20, 62 + i * 32, 470, cell(W[0], '<b>' + e[0] + '</b>', 'm') + cell(W[1], e[1], 'm') + cell(W[2], e[2], 'm') +
            cell(W[3], e[3] ? '<span class="' + PFX + 'prop">' + e[3] + '</span>' : '<small>—</small>', 'm'), 'gray');
        }).join('') +
        note(L, 'n', 20, 330, 470, 'amber') +
        kpi(L, 'ke', 510, 38, 128, 'events (rows)', 'gray') +
        kpi(L, 'ku', 652, 38, 128, 'active users', 'blue') +
        label(L, 'bl', 510, 114, 'events by name') +
        NAMES.map(function (n, i) { return bar(L, 'b' + i, 510, 136 + i * 34, 270, n, ['blue', 'green', 'purple'][i], { lw: 112, vw: 24 }); }).join('') +
        note(L, 'm', 510, 248, 270, 'green') +
        moral(L, 'moral', 'Events are facts; metrics are questions you ask of them'),
      steps: steps([
        [[1, 2], 'An <b>event</b> is one row: <b>who</b> did <b>what</b>, and <b>when</b>. Here user u1 opened the TabiLog app at 09:02.'],
        [[2, 3, 4, 5, 6, 7, 8, 9], 'Every action that matters becomes a row. One day of TabiLog gives <b>8 events</b> from a handful of people.'],
        [[3, 6, 7], '<b>Properties</b> add context: which city the trip is for, how the invite was sent. They let you slice the data later.'],
        [[11, 12], 'Counting rows gives <b>8 events</b>. Counting distinct people gives <b>4 active users</b>. Keep the two numbers apart.'],
        [[2, 3, 8], 'u1 acted three times, but is still <b>one</b> daily active user. Activity metrics count people, not taps.'],
        [[13, 14, 15, 16], 'Group by event name to see what people do: <b>5</b> app opens, <b>2</b> trips created, <b>1</b> friend invited.'],
        [[17, 18], 'A metric is a question asked of the events: <b>2 of 4</b> active users created a trip, so the rate is <b>50%</b>.'],
        [[3], 'Name events as <b>object_action</b> in the past tense, like <b>trip_created</b>. A name like "Click Button 2" breaks the day the button moves.'],
        [[0], 'Collect clean events first; every funnel, retention curve and North Star in this track is built from rows like these.', 3400]
      ], function (a, k) {
        var on = ['cap', 'hd', 'r0'];
        if (k >= 1) on = on.concat(rows);
        if (k >= 3) on.push('ke', 'ku');
        if (k === 2 || k === 4) on.push('n');
        if (k >= 5) on.push('bl', 'b0', 'b1', 'b2');
        if (k >= 6) on.push('m');
        if (k === 8) on.push('moral');
        L.only(a, on);
        rows.forEach(function (r, i) {
          L.on(a, r, PFX + 'hot', (k === 2 && PROPS.indexOf(i) >= 0) || (k === 4 && U1.indexOf(i) >= 0));
          L.tone(a, r, k === 0 && i === 0 ? 'blue' : 'gray');
        });
        L.t(a, 'ke-v', k >= 3 ? '8' : '–');
        L.t(a, 'ku-v', k >= 3 ? '4' : '–');
        NAMES.forEach(function (n, i) { setBar(a, L, 'b' + i, k >= 5 ? COUNT[i] / 5 : 0, k >= 5 ? String(COUNT[i]) : '–'); });
        if (k === 2) setNote(a, L, 'n', 'amber', 'Properties ride along with the event: <b>city</b>, <b>via</b>, plan, platform, app version.');
        if (k === 4) setNote(a, L, 'n', 'blue', 'u1: 3 rows → <b>1</b> active user. 8 rows → <b>4</b> people.');
        if (k === 6) setNote(a, L, 'm', 'green', 'Created a trip: <b>2 / 4</b> users = <b>50%</b>');
        if (k >= 7) setNote(a, L, 'm', 'purple', '✓ <b>trip_created</b>, <b>friend_invited</b><br>✗ "Click Button 2", "tripCreate", "NewTrip"');
        if (k === 1) L.flash(a, 'r7');
        if (k === 3) L.flash(a, 'ke ku');
        if (k === 6) L.flash(a, 'm');
      })
    });
  })();

  /* ======================= 2. Funnels ======================= */
  (function () {
    var L = lesson('fn');
    var F = [['visited_lp', 2000], ['signed_up', 640], ['trip_created', 320], ['friend_invited', 96]];
    var RATE = [1, 2, 3].map(function (i) { return F[i][1] / F[i - 1][1]; });
    var LOST = [1, 2, 3].map(function (i) { return F[i - 1][1] - F[i][1]; });
    var endOf = function (r) { return Math.round(2000 * r[0] * r[1] * r[2]); };
    var A = [2000, 800, 400, 120], B = [2000, 640, 320, 120];
    if (RATE.map(function (r) { return pct(r); }).join() !== '32%,50%,30%' || pct(96 / 2000, 1) !== '4.8%' || LOST.join() !== '1360,320,224' ||
      endOf(RATE) !== 96 || endOf([0.40, 0.50, 0.30]) !== A[3] || endOf([0.32, 0.50, 0.375]) !== B[3] || A[3] / 96 !== 1.25) throw new Error('ga-funnel: data');
    var TONE = ['gray', 'blue', 'green', 'purple'];
    var Y = [44, 114, 184, 254];

    S.push({
      level: 'core', id: 'ga-funnel', title: 'Funnels: Where Users Drop Off', pillar: 'Conversion', file: 'funnel.py',
      tag: 'A <b>funnel</b> follows users through the steps toward value. Read the <b>step rates</b>, the <b>overall rate</b> and the <b>people lost</b>, then pick the cheapest big lever.',
      code: [
        '# TabiLog sign-up funnel · last 30 days',
        'FUNNEL = [("visited_lp", 2000), ("signed_up", 640),',
        '          ("trip_created", 320), ("friend_invited", 96)]',
        'for (a, na), (b, nb) in zip(FUNNEL, FUNNEL[1:]):',
        '    print(f"{a} -> {b}: {nb / na:.0%}")   # 32% 50% 30%',
        'print(f"overall: {96 / 2000:.1%}")        # 4.8%',
        'lost = [na - nb for (_, na), (_, nb) in zip(FUNNEL, FUNNEL[1:])]',
        'print(lost)                               # [1360, 320, 224]',
        'def end_count(rates, top=2000):',
        '    n = top',
        '    for r in rates:',
        '        n *= r',
        '    return round(n)',
        'print(end_count([0.32, 0.50, 0.30]))      # 96',
        'print(end_count([0.40, 0.50, 0.30]))      # 120 (+25%)',
        'print(end_count([0.32, 0.50, 0.375]))     # 120 (+25%)'
      ].join('\n'),
      html:
        label(L, 'cap', 20, 12, 'TabiLog · same users, step by step · last 30 days') +
        F.map(function (f, i) { return bar(L, 'b' + i, 20, Y[i], 580, f[0], TONE[i], { lw: 122, vw: 64, h: 40 }); }).join('') +
        [0, 1, 2].map(function (i) {
          return L.I('c' + i, 620, Y[i] + 44, '<b id="' + L.id('c' + i) + '-r">–</b><small id="' + L.id('c' + i) + '-l"></small>', { w: 160, h: 24, cls: PFX + 'conv gray hidden' });
        }).join('') +
        kpi(L, 'ov', 620, 254, 160, 'overall', 'blue', 60) +
        note(L, 'n', 20, 322, 760, 'amber') +
        moral(L, 'moral', 'Measure every step, then fix the cheapest big lever'),
      steps: steps([
        [[1, 2], 'A <b>funnel</b> follows the same users through the steps toward value. 2,000 visited the landing page, 640 signed up, 320 created a trip, 96 invited a friend.'],
        [[3, 4], '<b>Step conversion</b> is each step divided by the one before it: <b>32%</b>, then <b>50%</b>, then <b>30%</b>.'],
        [[5], '<b>Overall conversion</b> is the end over the start: 96 of 2,000 is <b>4.8%</b>.'],
        [[6, 7], 'Now count the people lost at each step: <b>1,360</b> leave before signing up. That is the biggest leak in people.'],
        [[3, 4], 'The lowest <b>rate</b> is the invite step at 30%. Biggest leak and lowest rate are different questions, so look at both.'],
        [[8, 9, 10, 11, 12, 14], 'What if sign-up rose from 32% to <b>40%</b>? Later steps keep their rates, so the end grows to <b>120</b> invites: +25%.'],
        [[15], 'Lifting the invite step from 30% to <b>37.5%</b> also gives <b>120</b>. The same relative lift at any step gives the same end result.'],
        [[13, 14, 15], 'So choose the step by <b>cost and confidence</b>: which lift is cheapest and most likely to work? Not by which bar looks worst.'],
        [[0], 'A funnel is only honest when it counts the same users, in order, within a time window. The SQL lesson shows how.', 3400]
      ], function (a, k) {
        var on = ['cap', 'b0', 'b1', 'b2', 'b3'];
        if (k >= 1) on.push('c0', 'c1', 'c2');
        if (k >= 2) on.push('ov');
        if (k >= 3) on.push('n');
        if (k === 8) on.push('moral');
        L.only(a, on);
        var cur = k === 5 ? A : k === 6 ? B : F.map(function (f) { return f[1]; });
        F.forEach(function (f, i) { setBar(a, L, 'b' + i, cur[i] / 2000, comma(cur[i])); });
        L.on(a, 'b1', PFX + 'hot', k === 5);
        L.on(a, 'b3', PFX + 'hot', k === 5 || k === 6);
        var rates = k === 5 ? ['40%', '50%', '30%'] : k === 6 ? ['32%', '50%', '37.5%'] : ['32%', '50%', '30%'];
        [0, 1, 2].forEach(function (i) {
          L.t(a, 'c' + i + '-r', '↓ ' + rates[i]);
          L.t(a, 'c' + i + '-l', k >= 3 && k <= 4 ? '−' + comma(LOST[i]) : '');
          L.tone(a, 'c' + i, (k === 3 && i === 0) || (k === 4 && i === 2) || (k === 5 && i === 0) || (k === 6 && i === 2) ? 'amber' : 'gray');
        });
        L.t(a, 'ov-v', k >= 5 && k <= 6 ? '6.0%' : '4.8%');
        if (k === 3) setNote(a, L, 'n', 'amber', 'People lost: <b>1,360</b> before sign-up · <b>320</b> before the first trip · <b>224</b> before an invite');
        if (k === 4) setNote(a, L, 'n', 'amber', 'Biggest leak in people: <b>visit → sign-up</b>. Lowest rate: <b>trip → invite</b> (30%).');
        if (k === 5) setNote(a, L, 'n', 'green', 'Sign-up 32% → <b>40%</b>: 2,000 → 800 → 400 → <b>120</b> invites (+25%)');
        if (k === 6) setNote(a, L, 'n', 'green', 'Invite 30% → <b>37.5%</b>: 2,000 → 640 → 320 → <b>120</b> invites (+25%)');
        if (k >= 7) setNote(a, L, 'n', 'blue', 'Same +25% at the end either way. Ask: which change is <b>cheaper</b>, and which are we more <b>confident</b> will work?');
        if (k === 2) L.flash(a, 'ov');
        if (k === 5) L.flash(a, 'b3');
      })
    });
  })();

  /* ======================= 3. Retention curves ======================= */
  (function () {
    var L = lesson('rt');
    var DAYS = [0, 1, 7, 14, 30, 60];
    var ACT = [1000, 420, 260, 210, 180, 170];
    var OTH = [1000, 380, 150, 70, 30, 10];
    var CUR = ACT.map(function (v) { return v / 1000; }), OC = OTH.map(function (v) { return v / 1000; });
    var DROP = CUR.slice(1).map(function (v, i) { return Math.round(100 * (CUR[i] - v)); });
    if (DROP.join() !== '58,16,5,3,1' || OC[5] !== 0.01 || CUR.map(function (v) { return pct(v); }).join() !== '100%,42%,26%,21%,18%,17%') throw new Error('ga-retention: data');
    var X0 = 80, YB = 320, CW = 420, CH = 270;
    var px = function (i) { return X0 + i * CW / 5; };
    var py = function (v) { return Math.round(YB - v * CH); };
    var path = function (c, n) { return c.slice(0, n).map(function (v, i) { return (i ? 'L ' : 'M ') + px(i) + ' ' + py(v); }).join(' '); };

    S.push({
      level: 'core', id: 'ga-retention', title: 'Retention Curves', pillar: 'Retention', file: 'retention.py',
      tag: 'Follow one <b>cohort</b> over time and plot the share still active. A curve that <b>flattens</b> means a core of users keeps finding value.',
      code: [
        '# TabiLog · users who signed up in week 1 (n = 1000)',
        '# active = opened a trip plan that day',
        'DAYS   = [0, 1, 7, 14, 30, 60]',
        'ACTIVE = [1000, 420, 260, 210, 180, 170]',
        'curve = [a / ACTIVE[0] for a in ACTIVE]',
        'for d, r in zip(DAYS, curve):',
        '    print(f"day {d}: {r:.0%}")    # 100% 42% 26% 21% 18% 17%',
        'drop = [round(100 * (x - y)) for x, y in zip(curve, curve[1:])]',
        'print(drop)                       # [58, 16, 5, 3, 1] points',
        '# an app whose curve never flattens',
        'OTHER = [1000, 380, 150, 70, 30, 10]',
        'print(OTHER[-1] / OTHER[0])       # 0.01'
      ].join('\n'),
      html: LL.svg(
        L.W('ax', 'M ' + X0 + ' ' + (YB - CH - 6) + ' L ' + X0 + ' ' + YB + ' L ' + (X0 + CW + 20) + ' ' + YB, PFX + 'ax') +
        [0.25, 0.5, 0.75, 1].map(function (v, i) { return L.W('g' + i, 'M ' + X0 + ' ' + py(v) + ' L ' + (X0 + CW + 20) + ' ' + py(v), PFX + 'grid'); }).join('') +
        L.W('ln', path(CUR, 6), PFX + 'ln blue') +
        L.W('lo', path(OC, 6), PFX + 'ln red ' + PFX + 'dash')) +
        L.I('flat', px(3) - 16, py(0.23), '', { w: px(5) - px(3) + 32, h: py(0.15) - py(0.23), cls: PFX + 'band hidden' }) +
        [0, 25, 50, 75, 100].map(function (v, i) { return L.I('y' + i, X0 - 50, py(v / 100) - 8, v + '%', { w: 42, cls: PFX + 'tick r hidden' }); }).join('') +
        DAYS.map(function (d, i) { return L.I('x' + i, px(i) - 30, YB + 8, 'day {n}'.replace('{n}', d), { w: 60, cls: PFX + 'tick c hidden' }); }).join('') +
        CUR.map(function (v, i) { return dot(L, 'd' + i, px(i), py(v), 'blue') + L.I('v' + i, px(i) - 26, py(v) - 30, pct(v), { w: 52, cls: PFX + 'val blue hidden' }); }).join('') +
        OC.map(function (v, i) { return i ? dot(L, 'o' + i, px(i), py(v), 'red') : ''; }).join('') +
        L.I('vo', px(5) - 26, py(OC[5]) - 30, '1%', { w: 52, cls: PFX + 'val red hidden' }) +
        kpi(L, 'co', 560, 30, 220, 'week-1 cohort', 'blue', 64) +
        note(L, 'n', 560, 112, 220, 'gray') +
        L.I('lg', 560, 262, '<span class="' + PFX + 'key blue">TabiLog</span><span class="' + PFX + 'key red">other app</span>', { w: 220, cls: PFX + 'legend hidden' }) +
        moral(L, 'moral', 'Make the curve flatten before you pour in more users'),
      steps: steps([
        [[0, 1, 2, 3], 'A <b>cohort</b> is a group that started together: 1,000 users who signed up in the same week. On day 0 every one of them counts: <b>100%</b>.'],
        [[4, 5, 6], 'On day 1 only <b>42%</b> come back. The first drop is almost always the biggest one.'],
        [[4, 5, 6], 'By day 7 it is <b>26%</b>, by day 14 <b>21%</b>. Each loss is smaller than the one before.'],
        [[4, 5, 6], 'Day 30: <b>18%</b>. Day 60: <b>17%</b>. The curve has almost stopped falling: it <b>flattens</b>.'],
        [[7, 8], 'Join the points into a <b>retention curve</b>. The drops between checkpoints shrink: 58, 16, 5, 3 and 1 points.'],
        [[9, 10, 11], 'Now an app whose curve never flattens: it slides to <b>1%</b> by day 60. Almost no one finds lasting value there.'],
        [[7, 8], 'A flat tail means a core of users keeps coming back, a strong sign of <b>product–market fit</b>. Only then do new users add up instead of leaking away.'],
        [[1], 'Define <b>active</b> with care. "Opened the app" looks better than "opened a trip plan". Pick the action that shows real value and keep it fixed.'],
        [[0], 'Retention is the base of growth: acquisition fills the bucket, retention decides whether it holds water.', 3400]
      ], function (a, k) {
        var on = ['ax', 'g0', 'g1', 'g2', 'g3', 'y0', 'y1', 'y2', 'y3', 'y4', 'x0', 'x1', 'x2', 'x3', 'x4', 'x5', 'co', 'd0', 'v0'];
        var shown = k === 0 ? 1 : k === 1 ? 2 : k === 2 ? 4 : 6;
        for (var i = 1; i < shown; i++) on.push('d' + i, 'v' + i);
        if (k >= 1) on.push('n');
        if (k >= 4) on.push('ln');
        if (k >= 3) on.push('flat');
        if (k >= 5) on.push('lo', 'o1', 'o2', 'o3', 'o4', 'o5', 'vo', 'lg');
        if (k === 8) on.push('moral');
        L.only(a, on);
        L.t(a, 'co-v', '1,000 → ' + pct(CUR[shown - 1]));
        if (k === 1) setNote(a, L, 'n', 'red', 'Day 0 → day 1: <b>−58</b> points. Most people decide in the first session.');
        if (k === 2) setNote(a, L, 'n', 'amber', 'Day 1 → 7: −16 points. Day 7 → 14: −5 points.');
        if (k === 3) setNote(a, L, 'n', 'green', 'Day 14 → 30 → 60: −3, then −1 point. A <b>flat tail</b> near 17%.');
        if (k === 4) setNote(a, L, 'n', 'blue', 'Drops: <b>58 · 16 · 5 · 3 · 1</b> points. The losses shrink toward zero.');
        if (k === 5) setNote(a, L, 'n', 'red', 'Other app: 100% → 38% → 15% → 7% → 3% → <b>1%</b>. No flat tail.');
        if (k === 6) setNote(a, L, 'n', 'green', 'About <b>170</b> of 1,000 users stay. That core is what growth builds on.');
        if (k >= 7) setNote(a, L, 'n', 'purple', '"Active" = <b>opened a trip plan</b>, not just opened the app. Fix the definition before you compare.');
        if (k >= 1 && k <= 3) L.flash(a, 'v' + (shown - 1));
      })
    });
  })();

  /* ======================= 4. North Star ======================= */
  (function () {
    var L = lesson('ns');
    var REACH = 5000, DEPTH = 0.8, SHARE = 0.30;
    var NS = Math.round(REACH * DEPTH * SHARE);
    if (NS !== 1200 || Math.round(REACH * DEPTH) !== 4000 || Math.round(5500 * DEPTH * SHARE) !== 1320 || Math.round(REACH * DEPTH * 0.36) !== 1440) throw new Error('ga-north-star: data');
    var IN = [
      ['i0', 30, 'reach', 'active planners / week', '5,000', 'growth team'],
      ['i1', 290, 'depth', 'trips per planner', '0.8', 'product team'],
      ['i2', 550, 'social', 'trips shared with a friend', '30%', 'social squad']
    ];

    S.push({
      level: 'core', id: 'ga-north-star', title: 'North Star and Input Metrics', pillar: 'Metrics', file: 'north_star.py',
      tag: 'A <b>North Star metric</b> counts the value users get. Break it into <b>inputs</b> that teams can move, and add <b>guardrails</b> so nobody wins the wrong way.',
      code: [
        '# TabiLog North Star: shared trips per week',
        'active_planners = 5000     # input 1: reach',
        'trips_per_planner = 0.8    # input 2: depth',
        'share_rate = 0.30          # input 3: social',
        'north_star = active_planners * trips_per_planner * share_rate',
        'print(round(north_star))   # 1200 shared trips / week',
        '',
        '# vanity: a running total only ever goes up',
        '# (it never tells you whether users got value)',
        'downloads_total = 50000',
        '# which lever moves the North Star more?',
        'print(round(5500 * 0.8 * 0.30))   # 1320  (+10% reach)',
        'print(round(5000 * 0.8 * 0.36))   # 1440  (+20% share)',
        'GUARDRAILS = {"push_optout": 0.04, "crash_free": 0.995}'
      ].join('\n'),
      html: LL.svg(
        L.A('w0', 'M 140 148 L 330 112') + L.A('w1', 'M 400 148 L 400 112') + L.A('w2', 'M 660 148 L 470 112')) +
        L.I('top', 270, 18, '<div class="hd center">North Star</div><div class="' + PFX + 'big" id="' + L.id('top') + '-v">?</div><small>shared trips per week</small>', { w: 260, h: 90, cls: 'card blue hidden', style: 'text-align:center' }) +
        L.I('van', 566, 18, '<div class="hd">vanity</div><b class="' + PFX + 'mono">downloads: 50,000 ↑</b><br><small>only ever goes up</small>', { w: 186, h: 90, cls: 'card red hidden' }) +
        IN.map(function (n) {
          return L.I(n[0], n[1], 150, '<div class="hd">' + n[2] + '</div><small>' + n[3] + '</small><div class="' + PFX + 'big" id="' + L.id(n[0]) + '-v">' + n[4] + '</div>', { w: 220, h: 84, cls: 'card green hidden' }) +
            L.I(n[0] + 'o', n[1], 242, '<span class="chip">' + n[5] + '</span>', { w: 220, cls: 'hidden', style: 'text-align:center' });
        }).join('') +
        L.I('eq', 20, 284, '<span id="' + L.id('eq') + '-t">–</span>', { w: 760, h: 32, cls: PFX + 'eq hidden' }) +
        note(L, 'wf', 20, 326, 370, 'green') +
        note(L, 'gd', 410, 326, 370, 'amber') +
        moral(L, 'moral', 'One North Star, a few inputs with owners, and guardrails'),
      steps: steps([
        [[0], 'A <b>North Star metric</b> counts the value users get, in one number the whole team can steer by. For TabiLog: <b>shared trips per week</b>.'],
        [[7, 8, 9], 'Why not total downloads? It only ever goes up and says nothing about value. That is a <b>vanity metric</b>.'],
        [[1], 'Break the North Star into <b>inputs</b> a team can move. First, reach: <b>5,000</b> active planners this week.'],
        [[2], 'Then depth: each active planner makes <b>0.8</b> trips a week, so <b>4,000</b> trips in total.'],
        [[3, 4, 5], 'Then the social step: <b>30%</b> of trips are shared with a friend. 5,000 × 0.8 × 30% = <b>1,200</b> shared trips.'],
        [[1, 2, 3], 'Give each input an owner: growth owns reach, product owns depth, the social squad owns sharing. Everyone sees how their number feeds the top.'],
        [[10, 11, 12], 'Compare levers: +10% reach gives <b>1,320</b>, while lifting the share rate to 36% (+20%) gives <b>1,440</b>.'],
        [[13], 'Add <b>guardrails</b> so no one wins by spamming: push opt-out must stay low (now 4%) and crash-free sessions high (99.5%).'],
        [[0], 'Review the North Star and its inputs every week; when it moves, the inputs tell you why.', 3400]
      ], function (a, k) {
        var on = ['top'];
        if (k >= 1) on.push('van');
        if (k >= 2) on.push('i0', 'w0', 'eq');
        if (k >= 3) on.push('i1', 'w1');
        if (k >= 4) on.push('i2', 'w2');
        if (k >= 5) on.push('i0o', 'i1o', 'i2o');
        if (k >= 6) on.push('wf');
        if (k >= 7) on.push('gd');
        if (k === 8) on.push('moral');
        L.only(a, on);
        L.on(a, 'van', PFX + 'cross', k >= 1);
        L.t(a, 'top-v', k >= 4 ? '1,200' : '?');
        L.t(a, 'eq-t', k === 2 ? '<b>5,000</b> planners × ? × ?' : k === 3 ? '5,000 × <b>0.8</b> = 4,000 trips × ?' : '5,000 × 0.8 × <b>30%</b> = <b>1,200</b> shared trips / week');
        L.on(a, 'i0', 'glow', k === 6);
        L.on(a, 'i2', 'glow', k === 6);
        if (k >= 6) setNote(a, L, 'wf', 'green', 'Reach +10% → <b>1,320</b><br>Share rate 30% → 36% → <b>1,440</b>');
        if (k >= 7) setNote(a, L, 'gd', 'amber', 'Guardrails: push opt-out <b>4%</b> (keep low) · crash-free sessions <b>99.5%</b> (keep high)');
        if (k === 4) L.flash(a, 'top');
      })
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ga-events': {
      facts: [['Event', 'One recorded action: user id, event name, timestamp and properties'], ['Property', 'Extra context on an event, such as city, plan or app version'],
        ['DAU / WAU / MAU', 'Distinct users active in a day, week or month'], ['Tracking plan', 'The agreed list of event names and their required properties']],
      pitfalls: ['Counting events when the question is about people: one busy user can look like ten.', 'Naming events after the UI ("Click Button 2") so the data breaks when the screen changes.',
        'Putting emails or phone numbers into properties; use internal ids instead.'],
      uses: ['Product teams answer "how many people used the new feature this week?" from events.', 'Growth teams build funnels and retention curves from the same event stream.'],
      interview: [{ q: 'What is the difference between an event count and an active-user count?', a: 'Events count actions, active users count distinct people who did at least one qualifying action. One person can create many events, so the two can differ a lot.' },
        { q: 'How would you name a tracking event for creating a trip?', a: 'object_action in the past tense, such as trip_created, with properties like trip_id and city. It stays stable when the UI changes.' }]
    },
    'ga-funnel': {
      facts: [['Step conversion', 'Users at a step ÷ users at the step before'], ['Overall conversion', 'Users at the last step ÷ users at the first step'],
        ['Drop-off', 'Users lost between two steps'], ['Conversion window', 'How long a user has to finish the steps (e.g. 7 days)']],
      pitfalls: ['Mixing people who did the steps in any order, or months apart, into one funnel.', 'Working only on the step with the lowest rate without asking what a change there would cost.',
        'Comparing funnels with different time windows or different first steps.'],
      uses: ['Onboarding reviews: where do new users stop before their first real success?', 'Checkout and sign-up flows in e-commerce and SaaS.'],
      interview: [{ q: 'A funnel has rates of 32%, 50% and 30%. Where would you work first?', a: 'Where a lift is cheapest and most likely, because the same relative lift at any step gives the same relative change at the end. I would look at drop-off size, qualitative reasons and effort.' }]
    },
    'ga-retention': {
      facts: [['Cohort', 'Users grouped by when they started (e.g. sign-up week)'], ['Day-N retention', 'Share of the cohort active on day N'],
        ['Unbounded retention', 'Share active on day N or any later day (always looks higher)'], ['Flattening', 'The curve stops falling: a lasting core of users']],
      pitfalls: ['Changing the definition of "active" between reports.', 'Averaging cohorts of very different sizes as if they were equal.',
        'Reading a young cohort as flat just because it has few data points.'],
      uses: ['Judging product–market fit before spending on acquisition.', 'Checking whether a new onboarding flow keeps more users after 30 days.'],
      interview: [{ q: 'What does a flattening retention curve tell you?', a: 'That a stable share of users keeps getting value. Growth can compound on that base; if the curve goes to zero, more acquisition only fills a leaking bucket.' }]
    },
    'ga-north-star': {
      facts: [['North Star metric', 'One number that tracks value delivered to users'], ['Input metric', 'A driver of the North Star that a team can move directly'],
        ['Vanity metric', 'A number that looks good but does not guide decisions (e.g. total downloads)'], ['Guardrail metric', 'A number that must not get worse while you push the goal']],
      pitfalls: ['Choosing revenue as the North Star: it lags value and invites short-term tricks.', 'Having five "North Stars" so no one knows what matters.',
        'Pushing an input with no guardrail, for example sending more notifications until users turn them off.'],
      uses: ['Quarterly planning: each team commits to moving one input metric.', 'Weekly reviews that explain North Star moves through their inputs.'],
      interview: [{ q: 'How do you check that a North Star metric is a good one?', a: 'It reflects value users actually get, it leads revenue rather than lagging it, teams can influence it through clear inputs, and it is hard to game without hurting users.' }]
    }
  });
})();
