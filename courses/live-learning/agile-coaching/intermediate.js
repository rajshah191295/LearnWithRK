/* Agile Coaching & Scrum Master track: Intermediate lessons (level 'mid'): Sprint Planning with real capacity,
 * a Daily Scrum that helps, a Retrospective that changes things. Uses the stage kit from core.js (window.TAGILECOACH).
 * Every step paints its full end state; every number comes from the fixed data below, checked at load.
 * People and teams are fictional. Every class and id starts with tagilecoach- (CSS: intermediate.css). */
(function () {
  'use strict';
  var K = window.TAGILECOACH, hd = K.hd, li = K.li;
  var S = [];

  /* ======================= 4. Sprint Planning with real capacity ======================= */
  (function () {
    var L = K.lesson('m1');
    var N = K.notes('sprint-planning', [
      ['t', '# Sprint Planning: three topics'],
      ['why', '- Why is this Sprint valuable? → Sprint Goal'],
      ['what', '- What can be Done this Sprint? → selected items'],
      ['how', '- How will the work get done? → the plan'],
      ['', ''],
      ['fc', '# Forecast from data'],
      ['vel', '- Velocity: points Done in recent Sprints'],
      ['cap', '- Capacity: who is really available'],
      ['fc1', '- Forecast = average velocity × availability'],
      ['', ''],
      ['sel', '# Select for the goal'],
      ['sel1', '- Pull in order while it serves the goal and fits'],
      ['sel2', '- Skip what does not fit; take a smaller item'],
      ['', ''],
      ['plan', '# Make a plan'],
      ['plan1', '- Developers split items into small tasks'],
      ['plan2', '- A forecast, not a promise: the goal stays fixed'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Goal first, then data, then a plan the team owns']
    ]);
    var VEL = [24, 19, 23];
    var AVG = K.sum(VEL) / VEL.length;
    var PEOPLE = [['Aya', 10], ['Ben', 10], ['Chen', 7], ['Dai', 10], ['Emi', 5]];
    var DAYS = 10, AV = K.sum(PEOPLE.map(function (p) { return p[1]; })), MAXD = PEOPLE.length * DAYS;
    var PCT = Math.round(100 * AV / MAXD);
    var FC = Math.round(AVG * AV / MAXD);
    /* candidates in Product Backlog order: [title, points, serves the goal?] */
    var ITEMS = [['Order history list', 8, 1], ['Order detail page', 5, 1], ['Reorder button', 3, 1], ['Coupon wallet', 5, 0], ['Fix receipt font', 2, 1]];
    var PICK = [0, 1, 2, 4];
    var PICKED = K.sum(PICK.map(function (k) { return ITEMS[k][1]; }));
    var FIRST3 = ITEMS[0][1] + ITEMS[1][1] + ITEMS[2][1];
    if (AVG !== 22 || AV !== 42 || PCT !== 84 || FC !== 18 || FIRST3 !== 16 || PICKED !== 18 || FIRST3 + ITEMS[3][1] <= FC) throw new Error('sprint-planning: data');
    var VB = 292, VPX = 6;
    var itemRow = function (k) { return L.I('i' + k, 532, 132 + k * 34, ITEMS[k][0] + '<b style="float:right">' + ITEMS[k][1] + '</b>', { w: 236, h: 28, cls: 'tagilecoach-row gray' }); };
    var IK = 'i0 i1 i2 i3 i4';
    var items = function (a, state) {
      /* state: per item '' (candidate), 'in', 'out' */
      ITEMS.forEach(function (it, k) {
        var s = state[k] || '';
        L.tone(a, 'i' + k, s === 'in' ? 'green' : s === 'out' ? 'red' : 'gray');
        if (s === 'out') a.add(L.id('i' + k), 'tagilecoach-strike'); else a.rm(L.id('i' + k), 'tagilecoach-strike');
      });
    };
    var VEL_K = 'vel v0 v1 v2 vl0 vl1 vl2 avg';
    var CAP_K = 'cap c0 c1 c2 c3 c4 ctot';
    S.push({
      level: 'mid', id: 'sprint-planning', title: 'Sprint Planning with Real Capacity', pillar: 'Planning', file: 'sprint-planning.md',
      tag: 'Start from a <b>Sprint Goal</b>, forecast from velocity and real availability, then let the team plan the how.',
      code: N.code,
      html:
        L.I('why', 20, 12, '<b>Why?</b> → Sprint Goal', { w: 240, cls: 'tagilecoach-tag purple' }) +
        L.I('what', 280, 12, '<b>What?</b> → selected items', { w: 240, cls: 'tagilecoach-tag blue' }) +
        L.I('how', 540, 12, '<b>How?</b> → the plan', { w: 240, cls: 'tagilecoach-tag green' }) +
        L.I('vel', 20, 56, hd('Velocity · points Done'), { w: 220, h: 262, cls: 'card blue tagilecoach-box' }) +
        VEL.map(function (v, k) {
          return L.I('v' + k, 44 + k * 62, VB - v * VPX, v, { w: 46, h: v * VPX, cls: 'tagilecoach-vbar blue' }) +
            L.I('vl' + k, 44 + k * 62, VB + 4, 'S' + (7 + k), { w: 46, cls: 'tagilecoach-cap tagilecoach-m1-vl' });
        }).join('') +
        L.I('avg', 30, VB - AVG * VPX, '<span>average ' + AVG + '</span>', { w: 200, cls: 'tagilecoach-m1-avg' }) +
        L.I('cap', 256, 56, hd('Availability · days of ' + DAYS), { w: 260, h: 262, cls: 'card amber tagilecoach-box' }) +
        PEOPLE.map(function (p, k) {
          return L.I('c' + k, 268, 100 + k * 34, '<span class="tagilecoach-m1-nm">' + p[0] + '</span><i class="tagilecoach-bar amber" style="width:' + p[1] * 17 + 'px">' + p[1] + '</i>', { w: 236, cls: 'tagilecoach-m1-crow' });
        }).join('') +
        L.I('ctot', 268, 280, AV + ' of ' + MAXD + ' days = <b>' + PCT + '%</b>', { w: 236, cls: 'tagilecoach-tag amber' }) +
        L.I('sb', 520, 56, hd('Product Backlog → Sprint'), { w: 260, h: 262, cls: 'card green tagilecoach-box' }) +
        L.I('goal', 532, 92, 'Goal: <b>members see past orders</b>', { w: 236, cls: 'tagilecoach-tag purple' }) +
        ITEMS.map(function (it, k) { return itemRow(k); }).join('') +
        L.I('fc', 20, 330, 'Forecast: ' + AVG + ' × ' + PCT + '% ≈ <b>' + FC + ' points</b>', { w: 300, cls: 'tagilecoach-tag blue' }) +
        L.I('tot', 520, 330, 'Selected: <b>' + PICKED + ' of ' + FC + '</b> points', { w: 260, cls: 'tagilecoach-tag green' }) +
        L.I('tot16', 520, 330, 'Selected: <b>' + FIRST3 + ' of ' + FC + '</b> points', { w: 260, cls: 'tagilecoach-tag green' }) +
        L.I('tasks', 256, 56, hd('How · “Order history list”') +
          li('API: list orders for a member') + li('Screen: list with date and total') + li('Test with 3 real accounts') + li('Each task ≤ 1 day'),
          { w: 260, h: 262, cls: 'card green tagilecoach-box' }) +
        L.I('note', 330, 330, 'A <b>forecast</b>, not a promise', { w: 180, cls: 'tagilecoach-tag gray' }) +
        L.moral('Goal first, then data, then a plan the team owns'),
      steps: [
        { line: N.at('t', 'why', 'what', 'how'), say: 'Sprint Planning answers three questions: <b>why</b> this Sprint matters, <b>what</b> can be Done, and <b>how</b> the work will get done.', run: function (a) {
          L.show(a, 'why what how');
        }, wait: 3600 },
        { line: N.at('vel'), say: 'Start from data. The team finished 24, 19 and 23 points in the last three Sprints: an <b>average of 22</b>.', run: function (a) {
          L.show(a, 'why what how ' + VEL_K);
        }, wait: 3600 },
        { line: N.at('cap'), say: 'But this Sprint is not normal: Chen has 3 days off and Emi is on support half the time. <b>42 of 50</b> days: 84%.', run: function (a) {
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K);
        }, wait: 3800 },
        { line: N.at('fc1'), say: 'A simple forecast: 22 × 84% ≈ <b>18 points</b>. It is a rough guide for the conversation, not a quota.', run: function (a) {
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K + ' fc');
        }, wait: 3600 },
        { line: N.at('why', 'sel1'), say: 'The Product Owner proposes a <b>Sprint Goal</b>: members can see their past orders. The top three items serve it: <b>16 points</b>.', run: function (a) {
          items(a, ['in', 'in', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K + ' fc sb goal tot16 ' + IK);
        }, wait: 4000 },
        { line: N.at('sel2'), say: '“Coupon wallet” (5) would make 21 and does not serve the goal: skip it. “Fix receipt font” (2) fits: <b>18 of 18</b>.', run: function (a) {
          items(a, ['in', 'in', 'in', 'out', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K + ' fc sb goal tot ' + IK);
        }, wait: 4000 },
        { line: N.at('how', 'plan1'), say: 'Now the <b>Developers</b> plan the how: they split each item into tasks of a day or less. Nobody assigns them work.', run: function (a) {
          items(a, ['in', 'in', 'in', 'out', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' tasks fc sb goal tot ' + IK);
        }, wait: 3800 },
        { line: N.at('plan2'), say: 'The result is a <b>forecast</b>. If they learn something mid-Sprint, scope is renegotiated with the Product Owner; the Sprint Goal stays.', run: function (a) {
          items(a, ['in', 'in', 'in', 'out', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' tasks fc note sb goal tot ' + IK);
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'As Scrum Master, protect the order: <b>goal first</b>, then data, then a plan the Developers own.', run: function (a) {
          items(a, ['in', 'in', 'in', 'out', 'in']);
          L.show(a, 'why what how ' + VEL_K + ' ' + CAP_K + ' sb goal tot moral ' + IK);
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 5. A Daily Scrum that helps ======================= */
  (function () {
    var L = K.lesson('m2');
    var N = K.notes('daily-scrum', [
      ['t', '# Daily Scrum'],
      ['t1', 'For the Developers, 15 minutes, every day'],
      ['t2', 'Inspect progress toward the Sprint Goal, adapt the plan'],
      ['', ''],
      ['anti', '# Anti-pattern: a status report'],
      ['a1', '- Everyone reports to the Scrum Master'],
      ['a2', '- Nobody hears the blocked item'],
      ['', ''],
      ['walk', '# Walk the board'],
      ['w1', '- Start from the Sprint Goal'],
      ['w2', '- Right to left: finish before you start'],
      ['w3', '- Blocked items first: who can help?'],
      ['', ''],
      ['park', '# Keep it short'],
      ['p1', '- Long topics go to a parking lot, right after'],
      ['p2', '- The Scrum Master teaches, then steps back'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- Talk about the work, not to the Scrum Master']
    ]);
    var COLS = ['To do', 'Doing', 'Review', 'Done'];
    /* cards: [title, column at the start, column at the end, tone] */
    var CARDS = [['Coupon rules', 0, 0, 'amber'], ['Order API', 1, 1, 'red'], ['History screen', 1, 1, 'amber'], ['Receipt font', 2, 3, 'amber'], ['Detail page', 2, 2, 'amber'], ['Login fix', 3, 3, 'amber']];
    /* minutes: status round vs walking the board, against the 15-minute timebox */
    var T_OLD = 27, T_NEW = 11, LIMIT = 15, MPX = 6;
    if (!(T_OLD > LIMIT && T_NEW < LIMIT) || CARDS.length !== 6) throw new Error('daily-scrum: data');
    var CX = 20, CW = 122, CG = 6;
    var slot = function (col, n) { return { x: CX + col * (CW + CG) + 8, y: 100 + n * 80 }; };
    var place = function (a, end) {
      var count = [0, 0, 0, 0];
      CARDS.forEach(function (c, k) {
        var col = end ? c[2] : c[1], p = slot(col, count[col]++);
        L.move(a, 'k' + k, p.x, p.y);
      });
    };
    var CK = 'col0 col1 col2 col3 k0 k1 k2 k3 k4 k5';
    var DEVS = 'd0 d1 d2';
    var devsAt = function (a, mode) {
      var P = mode === 'report' ? [[560, 210], [650, 236], [720, 186]] : mode === 'pair' ? [[556, 120], [618, 120], [700, 196]] : [[556, 120], [640, 120], [700, 196]];
      P.forEach(function (p, k) { L.move(a, 'd' + k, p[0], p[1]); });
    };
    S.push({
      level: 'mid', id: 'daily-scrum', title: 'Facilitating a Daily Scrum That Helps', pillar: 'Facilitation', file: 'daily-scrum.md',
      tag: 'Fifteen minutes to inspect progress toward the <b>Sprint Goal</b>: walk the board, not a status round.',
      code: N.code,
      html:
        LL.svg(L.W('r0', 'M 600 214 L 662 120', { marker: 'm-arrow' }) + L.W('r1', 'M 690 236 L 686 140', { marker: 'm-arrow' }) + L.W('r2', 'M 750 188 L 710 120', { marker: 'm-arrow' })) +
        L.I('goal', 20, 14, 'Sprint Goal: <b>members see past orders</b>', { w: 506, cls: 'tagilecoach-tag purple' }) +
        COLS.map(function (c, k) { return L.I('col' + k, CX + k * (CW + CG), 60, '<span class="tagilecoach-rl">' + c + '</span>', { w: CW, h: 260, cls: 'tagilecoach-region gray' }); }).join('') +
        CARDS.map(function (c, k) { var p = slot(c[1], 0); return L.I('k' + k, p.x, p.y, c[0], { w: CW - 16, h: 50, cls: 'tagilecoach-note ' + c[3] }); }).join('') +
        L.I('blk', CX + CW + CG + 8, 142, '⛔ waiting for API key', { w: CW - 16, cls: 'tagilecoach-m2-blk' }) +
        L.I('timer', 556, 14, '<div class="tagilecoach-m2-tt"><i class="tagilecoach-m2-lim" style="left:' + LIMIT * MPX + 'px"></i>' +
          '<i class="tagilecoach-m2-fill red" style="width:' + T_OLD * MPX + 'px"></i></div><span>' + T_OLD + ' min · limit ' + LIMIT + '</span>', { w: 224, cls: 'tagilecoach-m2-timer' }) +
        L.I('timer2', 556, 14, '<div class="tagilecoach-m2-tt"><i class="tagilecoach-m2-lim" style="left:' + LIMIT * MPX + 'px"></i>' +
          '<i class="tagilecoach-m2-fill green" style="width:' + T_NEW * MPX + 'px"></i></div><span>' + T_NEW + ' min · limit ' + LIMIT + '</span>', { w: 224, cls: 'tagilecoach-m2-timer' }) +
        L.fig('sm', 640, 62, 'Kai', 'Scrum Master', 'green') +
        L.fig('d0', 560, 210, 'Ren', '', 'blue') + L.fig('d1', 650, 236, 'Sae', '', 'blue') + L.fig('d2', 720, 186, 'Tomo', '', 'blue') +
        L.I('bub', 548, 330, '“Yesterday I worked on the API. Today I will keep working on the API.”', { w: 236, cls: 'tagilecoach-bub gray' }) +
        L.I('swarm', 548, 216, 'Ren + Sae pair on the blocked Order API', { w: 140, cls: 'tagilecoach-tag red' }) +
        L.I('park', 548, 300, hd('Parking lot · after') + li('Coupon rules design: Tomo, Ren'), { w: 236, cls: 'card amber tagilecoach-box' }) +
        L.I('step', 20, 330, 'Kai taught the format in Sprint 1; now he mostly listens.', { w: 506, cls: 'tagilecoach-tag green' }) +
        L.moral('Talk about the work, not to the Scrum Master'),
      steps: [
        { line: N.at('t', 't1', 't2'), say: 'The <b>Daily Scrum</b> is for the Developers: 15 minutes to inspect progress toward the Sprint Goal and adapt today’s plan.', run: function (a) {
          place(a, false); devsAt(a, 'board');
          L.show(a, 'goal ' + CK + ' ' + DEVS);
        }, wait: 3600 },
        { line: N.at('anti', 'a1'), say: 'A common trap: each person reports to the <b>Scrum Master</b>, one by one. It turns into a status meeting and runs to <b>27 minutes</b>.', run: function (a) {
          place(a, false); devsAt(a, 'report');
          L.show(a, CK + ' sm ' + DEVS + ' bub timer', 'r0 r1 r2');
        }, wait: 4000 },
        { line: N.at('a2'), say: 'Worse, “Order API” has been <b>blocked</b> for two days and nobody noticed. Nobody mentioned the Sprint Goal either.', run: function (a) {
          place(a, false); devsAt(a, 'report');
          L.show(a, CK + ' sm ' + DEVS + ' bub timer blk', 'r0 r1 r2');
          L.flash(a, 'k1');
        }, wait: 3800 },
        { line: N.at('walk', 'w1'), say: 'Better: the Developers stand at the board and start from the <b>Sprint Goal</b>. The Scrum Master is not the audience.', run: function (a) {
          place(a, false); devsAt(a, 'board');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk');
        }, wait: 3600 },
        { line: N.at('w2'), say: 'Walk the board <b>right to left</b>: what is nearly done? “Receipt font” needs one review, so Tomo reviews it first and it moves to Done.', run: function (a) {
          place(a, true); devsAt(a, 'board');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk');
        }, wait: 4000 },
        { line: N.at('w3'), say: 'Then the <b>blocked</b> item: Ren and Sae pair on it today instead of starting “Coupon rules”. Finishing beats starting.', run: function (a) {
          place(a, true); devsAt(a, 'pair');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk swarm');
        }, wait: 3800 },
        { line: N.at('p1'), say: 'A design debate starts. It goes to the <b>parking lot</b>: only the people who need it stay after the Daily Scrum.', run: function (a) {
          place(a, true); devsAt(a, 'pair');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk swarm park');
        }, wait: 3600 },
        { line: N.at('p2'), say: 'Done in <b>11 minutes</b>. Kai taught the format early on; now he only steps in when the event loses focus.', run: function (a) {
          place(a, true); devsAt(a, 'pair');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk swarm park timer2 step');
        }, wait: 3800 },
        { line: N.at('take', 'take1'), say: 'Ask one question at the end: <b>are we still on track for the Sprint Goal?</b> If not, what do we change today?', run: function (a) {
          place(a, true); devsAt(a, 'pair');
          L.show(a, 'goal ' + CK + ' ' + DEVS + ' blk timer2 moral');
        }, wait: 3400 }
      ]
    });
  })();

  /* ======================= 6. A Retrospective that changes things ======================= */
  (function () {
    var L = K.lesson('m3');
    var N = K.notes('retrospective', [
      ['t', '# Retrospective in five phases'],
      ['t0', '(Esther Derby and Diana Larsen, “Agile Retrospectives”)'],
      ['ph1', '1. Set the stage: purpose, safety check'],
      ['ph2', '2. Gather data: facts and feelings'],
      ['ph3', '3. Generate insights: why did it happen?'],
      ['ph4', '4. Decide what to do: one or two actions'],
      ['ph5', '5. Close: thank people, improve the Retro'],
      ['', ''],
      ['vote', '# Focus'],
      ['v1', '- Cluster notes, then dot-vote'],
      ['v2', '- Ask “why?” until you reach a cause you can change'],
      ['', ''],
      ['act', '# A good action'],
      ['a1', '- Small, with an owner and a check date'],
      ['a2', '- Fewer actions, more of them done'],
      ['', ''],
      ['take', '# Takeaway'],
      ['take1', '- One finished improvement beats six good ideas']
    ]);
    var PH = ['Set the stage', 'Gather data', 'Insights', 'Decide', 'Close'];
    var SAFE = [4, 3, 4, 2, 4];
    var SAFE_AVG = K.sum(SAFE) / SAFE.length;
    /* notes: [text, column (0 went well, 1 puzzles, 2 to change), cluster (0 reviews, 1 meetings, 2 other)] */
    var NOTES = [['Demo went well', 0, 2], ['Pairing helped', 0, 2], ['Reviews wait 2+ days', 2, 0], ['Too many meetings', 2, 1], ['PRs too big', 1, 0], ['Nobody free to review', 2, 0], ['Planning ran long', 1, 1]];
    var PEOPLE = 5, DOTS = 3;
    var VOTES = [7, 5, 3];
    var CL = ['Slow reviews', 'Meetings', 'Other'];
    var WHY = ['Reviews wait 2+ days', 'Everyone is busy on their own story', 'We start a new story before finishing', 'No limit on work in progress'];
    var BEFORE = [18, 3], AFTER = [5, 4];
    var PB = Math.round(100 * BEFORE[1] / BEFORE[0]), PA = Math.round(100 * AFTER[1] / AFTER[0]);
    if (K.sum(VOTES) !== PEOPLE * DOTS || SAFE_AVG !== 3.4 || PB !== 17 || PA !== 80) throw new Error('retrospective: data');
    var COLX = [20, 192, 364], COLW = 164;
    var spot = function (col, n) { return { x: COLX[col] + 10, y: 98 + n * 46 }; };
    var cluster = function (c, n) { return { x: COLX[c] + 10, y: 98 + n * 46 }; };
    var place = function (a, clustered) {
      var cnt = [0, 0, 0];
      NOTES.forEach(function (nt, k) {
        var g = clustered ? nt[2] : nt[1], p = clustered ? cluster(g, cnt[g]++) : spot(g, cnt[g]++);
        L.move(a, 'n' + k, p.x, p.y);
      });
    };
    var NK = NOTES.map(function (n, k) { return 'n' + k; }).join(' ');
    var PK = PH.map(function (p, k) { return 'p' + k; }).join(' ');
    var phase = function (a, k) { L.mark(a, PK, k < 0 ? '' : 'p' + k, 'tagilecoach-on'); L.mark(a, PK, PH.map(function (p, j) { return j < k ? 'p' + j : ''; }).join(' '), 'tagilecoach-m3-past'); };
    var cols = function (a, clustered) {
      var names = clustered ? CL : ['Went well', 'Puzzles', 'To change'];
      names.forEach(function (n, k) { L.text(a, 'col' + k, '<span class="tagilecoach-rl">' + n + '</span>'); });
    };
    var CK = 'col0 col1 col2';
    S.push({
      level: 'mid', id: 'retrospective', title: 'Running a Retrospective That Changes Things', pillar: 'Retrospective', file: 'retrospective.md',
      tag: 'Five phases, one focus, one owned action: a <b>Retrospective</b> is judged by what changes afterwards.',
      code: N.code,
      html:
        PH.map(function (p, k) { return L.I('p' + k, 20 + k * 154, 12, (k + 1) + ' · ' + p, { w: 146, cls: 'tagilecoach-tag blue tagilecoach-m3-ph' }); }).join('') +
        [0, 1, 2].map(function (k) { return L.I('col' + k, COLX[k], 60, '', { w: COLW, h: 330, cls: 'tagilecoach-region gray' }); }).join('') +
        NOTES.map(function (nt, k) { var p = spot(nt[1], 0); return L.I('n' + k, p.x, p.y, nt[0], { w: COLW - 20, h: 40, cls: 'tagilecoach-note ' + (nt[1] === 0 ? 'green' : 'amber') }); }).join('') +
        VOTES.map(function (v, k) { return L.I('dot' + k, COLX[k] + 10, 344, '●'.repeat(v) + ' <b>' + v + '</b>', { w: COLW - 20, cls: 'tagilecoach-m3-dots' }); }).join('') +
        L.I('safe', 548, 60, hd('Safety check · anonymous, 1–5') + '<div class="row">' + SAFE.map(function (s) { return '<span class="chip blue">' + s + '</span>'; }).join('') + '</div>' +
          li('Average <b>' + SAFE_AVG + '</b>: safe enough to talk openly'), { w: 232, cls: 'card blue tagilecoach-box' }) +
        L.I('why', 548, 60, hd('Ask “why?”') + WHY.map(function (w, k) { return li((k ? '↓ ' : '') + w, k === WHY.length - 1 ? 'tagilecoach-no' : ''); }).join(''), { w: 232, cls: 'card purple tagilecoach-box' }) +
        L.I('act', 548, 60, hd('Action · Sprint 13') + li('Max <b>3 stories</b> in progress; review before starting new') + li('Owner: <b>Sae</b>') + li('Check: next Retro'),
          { w: 232, cls: 'card green tagilecoach-box' }) +
        L.I('fb', 548, 226, hd('Actions done') +
          '<div class="tagilecoach-m3-fr"><span>' + BEFORE[1] + ' of ' + BEFORE[0] + '</span><i class="tagilecoach-bar red" style="width:' + Math.round(PB * 1.2) + 'px"></i><b>' + PB + '%</b></div>' +
          '<div class="tagilecoach-m3-fr"><span>' + AFTER[1] + ' of ' + AFTER[0] + '</span><i class="tagilecoach-bar green" style="width:' + Math.round(PA * 1.2) + 'px"></i><b>' + PA + '%</b></div>' +
          '<div class="tagilecoach-cap">last 3 Retros, then the next 3</div>', { w: 232, cls: 'card gray tagilecoach-box' }) +
        L.I('close', 548, 226, hd('Close') + li('Thank you: Ren covered support') + li('Rate this Retro 1–5'), { w: 232, cls: 'card blue tagilecoach-box' }) +
        L.moral('One finished improvement beats six good ideas'),
      steps: [
        { line: N.at('t', 't0'), say: 'A widely used structure has <b>five phases</b>. Each one prepares the next, so the team does not jump straight to solutions.', run: function (a) {
          phase(a, -1); place(a, false); cols(a, false);
          L.show(a, PK);
        }, wait: 3600 },
        { line: N.at('ph1'), say: '<b>Set the stage</b>: say the purpose, then an anonymous safety check. An average of 3.4 out of 5: people will speak, carefully.', run: function (a) {
          phase(a, 0); place(a, false); cols(a, false);
          L.show(a, PK + ' safe');
        }, wait: 3800 },
        { line: N.at('ph2'), say: '<b>Gather data</b>: everyone writes notes on their own first, so quiet people are heard too.', run: function (a) {
          phase(a, 1); place(a, false); cols(a, false);
          L.show(a, PK + ' safe ' + CK + ' ' + NK);
        }, wait: 3600 },
        { line: N.at('v1'), say: 'Group similar notes into <b>clusters</b>. Three notes are really one problem: slow code reviews.', run: function (a) {
          phase(a, 1); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK);
        }, wait: 3600 },
        { line: N.at('v1'), say: 'Each of the 5 people gets <b>3 dots</b>. 15 dots: slow reviews get 7, meetings 5, other 3. The team picks its own focus.', run: function (a) {
          phase(a, 1); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' dot0 dot1 dot2');
        }, wait: 3800 },
        { line: N.at('ph3', 'v2'), say: '<b>Generate insights</b>: ask “why?” until you reach a cause the team can change. Here: there is no limit on work in progress.', run: function (a) {
          phase(a, 2); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' dot0 dot1 dot2 why');
        }, wait: 4000 },
        { line: N.at('ph4', 'a1'), say: '<b>Decide what to do</b>: one small action with an <b>owner</b> and a check date. It goes into the next Sprint Backlog.', run: function (a) {
          phase(a, 3); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' dot0 dot1 dot2 act');
        }, wait: 3800 },
        { line: N.at('a2'), say: 'The proof: 18 actions in three Retros, only 3 done (<b>17%</b>). One or two a time: 4 of 5 done (<b>80%</b>).', run: function (a) {
          phase(a, 3); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' dot0 dot1 dot2 act fb');
        }, wait: 4000 },
        { line: N.at('ph5', 'take', 'take1'), say: '<b>Close</b>: thank people and ask how to improve the Retro itself. Then make sure the action really happens.', run: function (a) {
          phase(a, 4); place(a, true); cols(a, true);
          L.show(a, PK + ' ' + CK + ' ' + NK + ' act close moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sprint-planning': {
      facts: [
        ['Three topics', 'Why is the Sprint valuable, what can be Done, how will it get done (Scrum Guide 2020)'],
        ['Timebox', 'At most 8 hours for a one-month Sprint; usually shorter for shorter Sprints'],
        ['Velocity', 'Points Done per Sprint; a team’s own planning aid, not a performance score'],
        ['Sprint Goal', 'The single objective for the Sprint; it gives the team flexibility on the exact work']
      ],
      pitfalls: ['Filling the Sprint to 100% of the average with no room for surprises.', 'Picking items first and inventing a goal afterwards.', 'A manager or the Scrum Master assigning tasks to people.'],
      uses: ['Adjusting for holidays such as Golden Week or year-end in Japan.', 'Explaining to stakeholders why the team takes less this Sprint.'],
      interview: [{ q: 'The team’s average is 30 points but two people are away. What do you do?', a: 'Scale the forecast by availability, choose a Sprint Goal that fits, and treat the number as a guide, not a quota. The Developers decide how much they can take.' }]
    },
    'daily-scrum': {
      facts: [
        ['Timebox', '15 minutes, same time and place, every working day of the Sprint'],
        ['Who', 'The Developers; others may attend, but it is their planning event'],
        ['Format', 'Any structure that inspects progress toward the Sprint Goal; the three questions are optional'],
        ['Parking lot', 'A list of topics for a smaller group right after the event']
      ],
      pitfalls: ['A status report to the Scrum Master or a manager.', 'Solving problems in the meeting while everyone else waits.', 'Never mentioning the Sprint Goal.'],
      uses: ['Spotting a blocked item early and swarming on it.', 'Remote teams walking a shared digital board.'],
      interview: [{ q: 'Your Daily Scrum keeps running over 25 minutes. What would you try?', a: 'Walk the board right to left with the Sprint Goal visible, move detailed talks to a parking lot, and ask the team to design its own fix in a Retro.' }]
    },
    'retrospective': {
      facts: [
        ['Five phases', 'Set the stage, gather data, generate insights, decide what to do, close (Derby and Larsen, 2006)'],
        ['Timebox', 'At most 3 hours for a one-month Sprint (Scrum Guide 2020)'],
        ['Dot voting', 'Each person spreads a few votes to choose the focus'],
        ['Safety check', 'An anonymous 1–5 score of how safe people feel to speak']
      ],
      pitfalls: ['The same complaints every Sprint with no action.', 'Too many actions, none with an owner.', 'Managers present who make people afraid to speak.'],
      uses: ['Changing the format every few Sprints to keep it fresh.', 'Putting the top improvement into the next Sprint Backlog.'],
      interview: [{ q: 'How do you know a Retrospective worked?', a: 'Something changes. Track whether the actions were done and whether the problem they targeted got smaller.' }]
    }
  });
})();
