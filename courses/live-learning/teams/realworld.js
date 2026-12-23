/* Managing Teams track — Real world lessons (level 'pro'): merging two teams, onboarding a new engineer,
 * running a team health check, and moving from handoffs to a cross-functional team.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang 'notes'); each step's `line`
 * (0-indexed) highlights the note it illustrates. Every number on stage is computed from the fixed data
 * below, with a check that throws if it drifts. Every step sets its own end state (a.later runs at once
 * while fast-forwarding), so a deep link lands on the same picture as live playback.
 * Companies and people are fictional. People figures reuse track.css (tm-fig, tm-name, tm-bub);
 * everything new lives in realworld.css, and every class and id here is prefixed dtm-p-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, idl, t) { a.rm(idl, TONES); if (t) a.add(idl, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var chk = function (ok, msg) { if (!ok) throw new Error('teams realworld: ' + msg); };
  /* id helper: pre('mg')('a b') -> 'dtm-p-mg-a dtm-p-mg-b' */
  var pre = function (p) {
    return function (s) { return String(s).trim().split(/\s+/).map(function (x) { return 'dtm-p-' + p + '-' + x; }).join(' '); };
  };
  var many = function (f, p, n) { return range(n).map(function (k) { return f(p + k); }).join(' '); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fig = function (id, x, y, t, cls) { return I(id, x, y, '', { w: 34, h: 44, cls: 'tm-fig ' + t + (cls ? ' ' + cls : '') }); };
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var lines = function (n) { return n * (n - 1) / 2; };
  /* top-left of a 34x44 figure on an ellipse, slot k of n, starting at the top */
  var ell = function (cx, cy, rx, ry, k, n) {
    var t = (-90 + 360 * k / n) * Math.PI / 180;
    return [Math.round(cx + rx * Math.cos(t) - 17), Math.round(cy + ry * Math.sin(t) - 22)];
  };
  var mesh = function (pts) {
    var d = '';
    for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
      d += 'M' + (pts[i][0] + 17) + ' ' + (pts[i][1] + 22) + 'L' + (pts[j][0] + 17) + ' ' + (pts[j][1] + 22);
    }
    return d;
  };
  var kv = function (id, k, v, cls) {
    return '<div class="dtm-p-kv' + (cls ? ' ' + cls : '') + '" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Case: merging two teams ======================= */
  var MG = pre('mg');
  var MG_ATLAS = { n: 5, out: 8 }, MG_BIRCH = { n: 4, out: 6 };
  var MG_N = MG_ATLAS.n + MG_BIRCH.n;
  var MG_L0 = lines(MG_ATLAS.n) + lines(MG_BIRCH.n);                 /* 16 */
  var MG_LA = lines(MG_N);                                            /* 36 */
  var MG_SQ = [[0, 1, 5, 2, 6], [3, 7, 4, 8]];                        /* figure indexes per mixed squad */
  var MG_LB = lines(MG_SQ[0].length) + lines(MG_SQ[1].length) + 1;    /* 17: + one lead-to-lead link */
  var MG_OUT0 = MG_ATLAS.out + MG_BIRCH.out;                          /* 14 items a week before */
  var MG_WK = [9, 10, 12, 13, 15, 16];                                /* items a week after the merge */
  var MG_LOW = Math.min.apply(null, MG_WK);
  var MG_DIP = Math.round((MG_OUT0 - MG_LOW) / MG_OUT0 * 100);        /* 36 */
  var MG_BACK = (function () { for (var k = 0; k < MG_WK.length; k++) if (MG_WK[k] >= MG_OUT0) return k + 1; return -1; })();
  var MG_ROTA = [MG_ATLAS.n, MG_BIRCH.n, MG_N].map(function (n) { return Math.round(52 / n); });   /* on-call weeks a year */
  var MG_MAXW = Math.max.apply(null, MG_WK.concat([MG_OUT0]));
  chk(MG_L0 === 16 && MG_LA === 36 && MG_LB === 17 && MG_OUT0 === 14 && MG_DIP === 36 && MG_BACK === 5 &&
    MG_ROTA.join() === '10,13,6' && MG_SQ[0].length + MG_SQ[1].length === MG_N, 'merge data');

  var MG_P0 = range(MG_N).map(function (k) { return k < 5 ? ell(107, 130, 52, 44, k, 5) : ell(292, 130, 46, 40, k - 5, 4); });
  var MG_PA = range(MG_N).map(function (k) { return ell(200, 132, 140, 52, k, MG_N); });
  var MG_PB = [];
  MG_SQ[0].forEach(function (f, s) { MG_PB[f] = ell(107, 130, 52, 44, s, 5); });
  MG_SQ[1].forEach(function (f, s) { MG_PB[f] = ell(292, 130, 46, 40, s, 4); });
  var MG_F = many(MG, 'f', MG_N);
  var mgPlace = function (a, P) { range(MG_N).forEach(function (k) { a.move(MG('f' + k), P[k][0], P[k][1]); }); };
  var MG_H = [
    { k: 'Planning', a: 'Scrum · 2-week sprints', b: 'Kanban · WIP limit 3', d: 'Kanban, plus a review every 2 weeks' },
    { k: 'Code review', a: '2 approvals', b: '1 approval', d: '1 approval; pair on risky changes' },
    { k: 'Stand-up', a: '09:30 · 15 min', b: 'async in chat', d: 'one 15-minute stand-up per squad' },
    { k: 'On-call', a: 'own rota of 5', b: 'own rota of 4', d: 'one shared rota of 9' }
  ];
  var mgBar = function (k, label, v, t) {
    return '<div class="dtm-p-brow ' + t + ' hidden" id="' + MG('r' + k) + '"><span class="dtm-p-bl">' + label + '</span>' +
      '<span class="dtm-p-trk"><i style="width:' + (v / MG_LA * 100).toFixed(1) + '%"></i></span><b>' + v + '</b></div>';
  };
  var mgCol = function (k, label, v) {
    var t = v >= MG_OUT0 ? 'green' : (k <= 3 ? 'red' : 'amber');
    if (k === 0) t = 'blue';
    return '<span class="dtm-p-col ' + t + ' hidden" id="' + MG('c' + k) + '"><b>' + v + '</b>' +
      '<i style="height:' + Math.round(v / MG_MAXW * 52) + 'px"></i><small>' + label + '</small></span>';
  };

  S.push({
    level: 'pro', id: 'tm-merging-teams', title: 'Case: Merging Two Teams', pillar: 'Reorg', file: 'merge-plan.md',
    tag: 'Hikari Pay folds two payment teams into one product group: choose the shape with numbers, settle clashing habits openly, and plan for the dip.',
    code: [
      '# Case: Hikari Pay merges two teams',
      'Atlas: 5 people, Scrum, 8 items a week',
      'Birch: 4 people, Kanban, 6 items a week',
      'Lines today: 10 + 6 = 16',
      '# Option A: one team of 9',
      '- 9×8/2 = 36 lines, a 9-person stand-up',
      '# Option B: two squads by customer flow',
      '- pay-in (5) + pay-out (4), mixed members',
      '- 10 + 6 + 1 lead link = 17 lines ✓',
      '# Habits that clash: decide each one',
      '- planning, code review, stand-up, on-call',
      '- Pick one, trial 4 weeks, review at retro',
      '- Not “the bigger team’s way wins”',
      '# One on-call rota for all 9',
      '- Was 1 week in 5 (Atlas), 1 in 4 (Birch)',
      '- Now 1 week in 9: about 6 weeks a year',
      '# Expect the dip, then measure',
      '- Weeks 1–3: 9, 10, 12 items (−36% at worst)',
      '- Week 5: 15 items, above the old 14',
      '(Mixing people early stops “us vs them”)'
    ].join('\n'),
    html: svg(
      path(MG('m0'), mesh(MG_P0.slice(0, 5)) + mesh(MG_P0.slice(5)), 'dtm-p-mesh green dtm-p-off') +
      path(MG('ma'), mesh(MG_PA), 'dtm-p-mesh red dtm-p-off') +
      path(MG('mb'), mesh(MG_SQ[0].map(function (f) { return MG_PB[f]; })) + mesh(MG_SQ[1].map(function (f) { return MG_PB[f]; })), 'dtm-p-mesh green dtm-p-off') +
      path(MG('ml'), 'M 107 86 Q 200 38 292 90', 'dtm-p-mesh dtm-p-link purple dtm-p-off')) +
      I(MG('z0'), 20, 36, '<span class="region-l" id="' + MG('z0l') + '">Atlas · 5 people</span>', { w: 175, h: 188, cls: 'region dtm-p-zone blue hidden' }) +
      I(MG('z1'), 205, 36, '<span class="region-l" id="' + MG('z1l') + '">Birch · 4 people</span>', { w: 175, h: 188, cls: 'region dtm-p-zone amber hidden' }) +
      I(MG('za'), 20, 36, '<span class="region-l">one team · 9 people</span>', { w: 360, h: 188, cls: 'region dtm-p-zone red hidden' }) +
      range(MG_N).map(function (k) { return fig(MG('f' + k), MG_P0[k][0], MG_P0[k][1], k < 5 ? 'blue' : 'amber', 'hidden'); }).join('') +
      I(MG('lines'), 20, 236, '<div class="hd">lines of communication</div>' +
        mgBar(0, 'before · two teams', MG_L0, 'blue') + mgBar(1, 'A · one team of 9', MG_LA, 'red') + mgBar(2, 'B · two mixed squads', MG_LB, 'green') +
        '<div class="dtm-p-verdict green hidden" id="' + MG('pick') + '">Choose B: 17 lines instead of 36</div>', { w: 360, cls: 'card gray hidden' }) +
      I(MG('tbl'), 404, 28, '<div class="dtm-p-hrow dtm-p-hhead"><span></span><span>Atlas</span><span>Birch</span></div>' +
        MG_H.map(function (h, k) {
          return '<div class="dtm-p-hrow gray" id="' + MG('h' + k) + '"><b class="dtm-p-hk">' + h.k + '</b>' +
            '<span class="dtm-p-hc blue" id="' + MG('ha' + k) + '">' + h.a + '</span><span class="dtm-p-hc amber" id="' + MG('hb' + k) + '">' + h.b + '</span>' +
            '<span class="dtm-p-hd hidden" id="' + MG('hd' + k) + '">✓ ' + h.d + '</span></div>';
        }).join(''), { w: 376, cls: 'card purple dtm-p-tbl hidden' }) +
      I(MG('rota'), 20, 236, '<div class="hd">on-call · one shared rota</div><div class="dtm-p-rota">' +
        range(MG_N).map(function (k) { return '<span class="dtm-p-rc ' + (MG_SQ[0].concat(MG_SQ[1])[k] < 5 ? 'blue' : 'amber') + '">' + (k + 1) + '</span>'; }).join('') + '</div>' +
        kv(MG('rk0'), 'before · each person', '10–13 weeks a year') + kv(MG('rk1'), 'after · each person', 'about 6 weeks a year', 'green'),
        { w: 360, cls: 'card green hidden' }) +
      I(MG('chart'), 20, 236, '<div class="hd">items finished per week</div><div class="dtm-p-chart">' +
        '<i class="dtm-p-base" style="bottom:' + (16 + Math.round(MG_OUT0 / MG_MAXW * 52)) + 'px"></i>' +
        mgCol(0, 'before', MG_OUT0) + MG_WK.map(function (v, k) { return mgCol(k + 1, 'wk ' + (k + 1), v); }).join('') +
        '</div><div class="dtm-p-note" id="' + MG('cn') + '">–</div>', { w: 360, cls: 'card blue hidden' }) +
      moral(MG('moral'), 'Choose the shape with numbers, settle habits openly, expect the dip'),
    steps: [
      { line: [0, 1, 2, 3], say: 'Hikari Pay has two payment teams: <b>Atlas</b> (5 people) and <b>Birch</b> (4). Inside them there are 10 + 6 = <b>' + MG_L0 + '</b> lines of communication.', run: function (a) {
        a.show(MG('z0 z1') + ' ' + MG_F + ' ' + MG('lines r0'));
        a.rm(MG('m0'), 'dtm-p-off');
      }, wait: 3000 },
      { line: [4, 5], say: 'A reorg puts both on one product. <b>Option A</b>: one team of 9 — that is <b>' + MG_LA + '</b> lines and a 9-person stand-up.', run: function (a) {
        a.hide(MG('z0 z1')); a.show(MG('za'));
        a.add(MG('m0'), 'dtm-p-off'); mgPlace(a, MG_PA);
        a.later(600, function () { a.rm(MG('ma'), 'dtm-p-off'); });
        a.show(MG('r1')); a.flash(MG('r1'), 'shake');
      }, wait: 3000 },
      { line: [6, 7, 8], say: '<b>Option B</b>: two squads split by customer flow, each with people from both old teams — only <b>' + MG_LB + '</b> lines.', run: function (a) {
        a.hide(MG('za')); a.add(MG('ma'), 'dtm-p-off');
        a.text(MG('z0l'), 'squad · pay-in · 5'); a.text(MG('z1l'), 'squad · pay-out · 4');
        tone(a, MG('z0 z1'), 'green'); a.show(MG('z0 z1'));
        mgPlace(a, MG_PB);
        a.later(600, function () { a.rm(MG('mb ml'), 'dtm-p-off'); });
        a.show(MG('r2 pick'));
      }, wait: 3200 },
      { line: [9, 10], say: 'Next, the <b>habits</b>. The two teams plan, review, meet and run on-call in different ways.', run: function (a) {
        a.show(MG('tbl'));
        tone(a, many(MG, 'h', 4), 'red'); a.flash(MG('tbl'), 'shake');
      }, wait: 2800 },
      { line: [11, 12], say: 'Decide each one in the open: <b>pick one, trial it for 4 weeks, review it</b> at the retro — not “the bigger team’s way wins”.', run: function (a) {
        range(4).forEach(function (k) {
          a.later(k * 350, function () { a.show(MG('hd' + k)); tone(a, MG('h' + k), 'green'); a.add(MG('ha' + k + ' hb' + k), 'dim'); });
        });
      }, wait: 3200 },
      { line: [13, 14, 15], say: 'One shared <b>on-call rota of 9</b>: each person is on call about ' + MG_ROTA[2] + ' weeks a year instead of ' + MG_ROTA[0] + '–' + MG_ROTA[1] + '.', run: function (a) {
        a.hide(MG('lines')); a.show(MG('rota')); a.flash(MG('rk1'), 'changed');
      }, wait: 3000 },
      { line: [16, 17], say: 'Expect a <b>dip</b>: the group finished 14 items a week before; in week 1 it is ' + MG_LOW + ' (−' + MG_DIP + '%). That is storming, not failure.', run: function (a) {
        a.hide(MG('rota')); a.show(MG('chart'));
        range(4).forEach(function (k) { a.later(k * 220, function () { a.show(MG('c' + k)); }); });
        a.set(MG('cn'), '−' + MG_DIP + '% at worst, in week 1');
        tone(a, MG('cn'), 'red');
      }, wait: 3200 },
      { line: [18], say: 'Measure, don’t guess: by <b>week ' + MG_BACK + '</b> the merged group is back above its old 14 items a week.', run: function (a) {
        range(3).forEach(function (k) { a.later(k * 220, function () { a.show(MG('c' + (k + 4))); }); });
        a.set(MG('cn'), 'week ' + MG_BACK + ': back above the old ' + MG_OUT0);
        tone(a, MG('cn'), 'green');
      }, wait: 3000 },
      { line: [19], say: 'Mixing people across the old teams from day one stops “us vs them” before it starts.', run: function (a) {
        a.show(MG('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Case: onboarding a new engineer ======================= */
  var OB = pre('ob');
  var OB_ADHOC = [0, 10, 20, 30, 40, 50, 60, 70];      /* % of a full teammate’s output, weeks 1–8 */
  var OB_PLAN = [10, 30, 50, 65, 80, 90, 100, 100];
  var lost = function (r) { return sum(r.map(function (p) { return 100 - p; })) / 100; };   /* person-weeks */
  var OB_LOST = [lost(OB_ADHOC), lost(OB_PLAN)];
  var OB_BUDDY_H = 4 * 4, OB_WEEK_H = 40;
  var OB_BUDDY = OB_BUDDY_H / OB_WEEK_H;
  var OB_NET = r2(OB_LOST[0] - OB_LOST[1] - OB_BUDDY);
  var OB_FIRST = [12, 2];                               /* day the first change is merged */
  var OB_FULL = OB_PLAN.indexOf(100) + 1;               /* week 7 */
  chk(OB_LOST[0] === 5.2 && OB_LOST[1] === 2.75 && OB_BUDDY === 0.4 && OB_NET === 2.05 && OB_FULL === 7 &&
    OB_ADHOC[7] === 70, 'onboarding data');
  var obX = function (w) { return 74 + (w - 1) * 54; };
  var obY = function (p) { return 222 - p * 1.6; };
  var obCurve = function (r) { return r.map(function (p, k) { return (k ? 'L ' : 'M ') + obX(k + 1) + ' ' + obY(p); }).join(' '); };
  var obGap = function (r) {
    return 'M ' + obX(1) + ' ' + obY(100) + ' L ' + obX(8) + ' ' + obY(100) + ' ' +
      r.slice().reverse().map(function (p, k) { return 'L ' + obX(8 - k) + ' ' + obY(p); }).join(' ') + ' Z';
  };
  /* area between the two curves: the output the plan wins back */
  var obBetween = function () {
    return obCurve(OB_PLAN) + ' ' + OB_ADHOC.slice().reverse().map(function (p, k) { return 'L ' + obX(8 - k) + ' ' + obY(p); }).join(' ') + ' Z';
  };
  var OB_ROWS = [
    ['laptop + access', 'day 3 ✗', 'ready on day 1 ✓'],
    ['buddy', 'nobody ✗', 'Ken, 4 h a week ✓'],
    ['starter task', 'none ✗', 'a small real bug ✓'],
    ['first change merged', 'day 12', 'day 2 ✓']
  ];
  chk(OB_ROWS[3][1] === 'day ' + OB_FIRST[0] && OB_ROWS[3][2] === 'day ' + OB_FIRST[1] + ' ✓', 'onboarding rows');
  var obSet = function (a, k, v) { a.set(OB('k' + k + '-v'), OB_ROWS[k][v + 1]); tone(a, OB('k' + k), v ? 'green' : 'red'); };
  var OB_GOALS = [
    ['30 days', 'Ship 3 small fixes'],
    ['60 days', 'Own a medium feature'],
    ['90 days', 'Join the on-call rota']
  ];

  S.push({
    level: 'pro', id: 'tm-onboarding', title: 'Case: Onboarding a New Engineer', pillar: 'Onboarding', file: 'onboarding-plan.md',
    tag: 'Nori Health hires Mia twice — once with no plan, once with a buddy, a starter task and 30-60-90 goals — and counts what the plan saves.',
    code: [
      '# Case: Nori Health hires Mia',
      'Day 1 with no plan: laptop on day 3,',
      '“ask anyone” — and nobody owns her start',
      '- Ramp: 0% → 70% of full output by week 8',
      '- First change merged: day 12',
      '',
      '# Before day 1',
      '- Laptop, accounts, repo access ready',
      '- A named buddy: Ken, 4 h a week, 4 weeks',
      '- A small, real starter task',
      '# 30 · 60 · 90 days',
      '30: ship small fixes, draw the system map',
      '60: own a medium feature, with review',
      '90: join on-call, work on her own',
      '# The numbers over 8 weeks',
      '- Lost output: 5.2 → 2.75 person-weeks',
      '- Buddy cost: 16 h = 0.4 person-weeks',
      '- Net: about 2 person-weeks saved per hire',
      '# Week-2 check-in: “What confused you?”',
      '- Fix the docs she tripped over',
      '(Each hire makes the next one easier)'
    ].join('\n'),
    html: svg(
      path(OB('ax'), 'M 62 50 L 62 222 L 470 222', 'dtm-p-axis hidden') +
      path(OB('top'), 'M 62 ' + obY(100) + ' L 470 ' + obY(100), 'dtm-p-gridl hidden') +
      path(OB('g0'), obBetween(), 'dtm-p-gap green dtm-p-off') +
      path(OB('g1'), obGap(OB_PLAN), 'dtm-p-gap gray dtm-p-off') +
      wire(OB('c0'), obCurve(OB_ADHOC), { cls: 'dtm-p-curve red', marker: 'none' }) +
      wire(OB('c1'), obCurve(OB_PLAN), { cls: 'dtm-p-curve green', marker: 'none' })) +
      I(OB('yl'), 70, 30, '↑ <b>% of a full teammate’s output</b>', { cls: 'label hidden' }) +
      I(OB('y100'), 18, obY(100) - 8, '100%', { w: 40, cls: 'dtm-p-tick hidden' }) +
      I(OB('y0'), 18, obY(0) - 8, '0%', { w: 40, cls: 'dtm-p-tick hidden' }) +
      range(8).map(function (k) { return I(OB('x' + k), obX(k + 1) - 12, 228, String(k + 1), { w: 24, cls: 'dtm-p-tick dtm-p-c hidden' }); }).join('') +
      I(OB('xl'), 230, 244, 'weeks after the start date →', { w: 240, cls: 'dtm-p-tick dtm-p-r hidden' }) +
      I(OB('l0'), 360, 140, 'no plan', { w: 92, cls: 'dtm-p-clab red hidden' }) +
      I(OB('l1'), 330, 36, 'with a plan', { w: 104, cls: 'dtm-p-clab green hidden' }) +
      fig(OB('mia'), 500, 30, 'blue') + I(OB('mian'), 483, 76, 'Mia', { w: 68, cls: 'tm-name' }) +
      fig(OB('ken'), 742, 30, 'green', 'hidden') + I(OB('kenn'), 725, 76, 'Ken', { w: 68, cls: 'tm-name hidden' }) +
      I(OB('bub'), 548, 34, '“Who do I ask?”', { w: 180, cls: 'tm-bub tm-think gray hidden' }) +
      I(OB('list'), 490, 100, '<div class="hd" id="' + OB('lh') + '">Mia’s start · no plan</div>' +
        OB_ROWS.map(function (r, k) { return kv(OB('k' + k), r[0], '–'); }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I(OB('goals'), 20, 262, '<div class="hd">goals agreed in week 1</div><div class="dtm-p-goals">' +
        OB_GOALS.map(function (g, k) { return '<div class="dtm-p-goal hidden" id="' + OB('gl' + k) + '"><b>' + g[0] + '</b><span>' + g[1] + '</span></div>'; }).join('') +
        '</div><div class="dtm-p-note hidden" id="' + OB('fix') + '">week-2 check-in → 3 confusing docs fixed</div>', { w: 450, cls: 'card purple hidden' }) +
      I(OB('num'), 490, 252, '<div class="hd">cost over 8 weeks · person-weeks</div>' +
        kv(OB('n0'), 'lost output · no plan', String(OB_LOST[0]), 'red') +
        kv(OB('n1'), 'lost output · with a plan', String(OB_LOST[1]), 'green') +
        kv(OB('n2'), 'buddy time · ' + OB_BUDDY_H + ' h', String(OB_BUDDY), 'amber') +
        '<div class="dtm-p-verdict green">net saving: ' + OB_NET + ' person-weeks</div>', { w: 290, cls: 'card green hidden' }) +
      moral(OB('moral'), 'Onboarding is a plan with an owner, not “ask anyone”'),
    steps: [
      { line: [0, 1, 2], say: 'Mia joins Nori Health. With <b>no plan</b>, her laptop arrives on day 3 and she is told to “ask anyone”.', run: function (a) {
        a.show(OB('list bub'));
        range(3).forEach(function (k) { obSet(a, k, 0); });
        a.set(OB('k3-v'), '…'); tone(a, OB('k3'), null);
      }, wait: 3000 },
      { line: [3, 4], say: 'Her output climbs slowly: only <b>70%</b> of a full teammate by week 8. Her first change is merged on <b>day ' + OB_FIRST[0] + '</b>.', run: function (a) {
        a.show(OB('ax top yl y100 y0 xl') + ' ' + many(OB, 'x', 8));
        a.draw(OB('c0'));
        a.later(700, function () { a.show(OB('l0')); });
        obSet(a, 3, 0);
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: 'Run it again <b>with a plan</b>: access is ready before day 1, <b>Ken</b> is her named buddy, and a small real task is waiting.', run: function (a) {
        a.text(OB('lh'), 'Mia’s start · with a plan'); tone(a, OB('list'), 'green');
        a.show(OB('ken kenn'));
        range(3).forEach(function (k) { a.later(k * 300, function () { obSet(a, k, 1); }); });
        a.text(OB('bub'), '“Ken, can you look at my fix?”'); a.rm(OB('bub'), 'tm-think'); tone(a, OB('bub'), 'blue');
      }, wait: 3200 },
      { line: [9], say: 'She pairs with Ken on the starter task, and her first change is merged on <b>day ' + OB_FIRST[1] + '</b>.', run: function (a) {
        a.send(OB('mia'), OB('ken'), 'PR', 'ok');
        a.later(700, function () { obSet(a, 3, 1); });
        a.text(OB('bub'), '“My first change is live!”'); tone(a, OB('bub'), 'green');
      }, wait: 2800 },
      { line: [10, 11, 12, 13], say: 'In week 1 they agree <b>30 · 60 · 90-day goals</b>, so Mia knows what “doing well” means.', run: function (a) {
        a.show(OB('goals'));
        range(3).forEach(function (k) { a.later(k * 300, function () { a.show(OB('gl' + k)); }); });
      }, wait: 3000 },
      { line: [14, 15], say: 'With the plan she reaches <b>full output in week ' + OB_FULL + '</b>. The grey gap is output still lost while she ramps up; the green area is what the plan wins back.', run: function (a) {
        a.draw(OB('c1'));
        a.later(700, function () { a.show(OB('l1')); a.rm(OB('g0 g1'), 'dtm-p-off'); });
      }, wait: 3200 },
      { line: [15, 16, 17], say: 'Lost output falls from ' + OB_LOST[0] + ' to ' + OB_LOST[1] + ' person-weeks. Ken’s ' + OB_BUDDY_H + ' hours cost ' + OB_BUDDY + ', so the plan saves about <b>' + OB_NET + '</b>.', run: function (a) {
        a.show(OB('num'));
        range(3).forEach(function (k) { a.later(k * 250, function () { a.flash(OB('n' + k), 'changed'); }); });
      }, wait: 3400 },
      { line: [18, 19], say: 'At the week-2 check-in, ask “what confused you?” — then <b>fix those docs</b>, so the next hire starts faster.', run: function (a) {
        a.text(OB('bub'), '“The deploy guide was out of date.”'); tone(a, OB('bub'), 'purple');
        a.show(OB('fix'));
      }, wait: 3000 },
      { line: [20], say: 'Good onboarding has an owner and a plan — and every new hire makes it a little better.', run: function (a) {
        a.show(OB('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Case: a team health check ======================= */
  var HC = pre('hc');
  var HC_N = 7;
  /* votes are [green, amber, red] counts from 7 people */
  var HC_A = [
    { name: 'Delivering value', q2: [5, 2, 0], q3: [5, 2, 0] },
    { name: 'Easy to release', q2: [4, 3, 0], q3: [1, 3, 3] },
    { name: 'Fun', q2: [4, 2, 1], q3: [4, 3, 0] },
    { name: 'Learning', q2: [3, 4, 0], q3: [3, 3, 1] },
    { name: 'Clear mission', q2: [5, 2, 0], q3: [6, 1, 0] },
    { name: 'Support from others', q2: [3, 3, 1], q3: [2, 4, 1] }
  ];
  var HC_Q4 = [4, 3, 0];                     /* Easy to release, next quarter */
  var hcScore = function (v) { return Math.round((2 * v[0] + v[1]) / (2 * HC_N) * 100); };
  var HC_S2 = HC_A.map(function (r) { return hcScore(r.q2); });
  var HC_S3 = HC_A.map(function (r) { return hcScore(r.q3); });
  var HC_D = HC_S3.map(function (s, k) { return s - HC_S2[k]; });
  var HC_DROP = HC_D.indexOf(Math.min.apply(null, HC_D));
  var HC_LOW2 = range(HC_A.length).sort(function (x, y) { return HC_S3[x] - HC_S3[y]; }).slice(0, 2);
  var HC_S4 = hcScore(HC_Q4);
  chk(HC_A.every(function (r) { return sum(r.q2) === HC_N && sum(r.q3) === HC_N; }) && sum(HC_Q4) === HC_N &&
    HC_S2.join() === '86,79,71,71,86,64' && HC_S3.join() === '86,36,79,64,93,57' &&
    HC_DROP === 1 && HC_D[1] === -43 && HC_LOW2.join() === '1,5' && HC_S4 === 79, 'health data');
  var HC_TONE = ['green', 'amber', 'red'];
  var hcDots = function (v) {
    var out = '';
    v.forEach(function (n, c) { for (var j = 0; j < n; j++) out += '<i class="dtm-p-vote ' + HC_TONE[c] + '"></i>'; });
    return out;
  };
  var hcTone = function (s) { return s >= 75 ? 'green' : s >= 50 ? 'amber' : 'red'; };
  var hcDelta = function (d) { return d > 0 ? '↑ +' + d : d < 0 ? '↓ ' + d : '→ 0'; };
  var HC_ROWS = many(HC, 'r', HC_A.length);

  S.push({
    level: 'pro', id: 'tm-health-check', title: 'Case: Running a Team Health Check', pillar: 'Team health', file: 'health-check.md',
    tag: 'Kaze Logistics’ Orbit team votes on six areas each quarter, finds what dropped, asks why, and acts on at most two things.',
    code: [
      '# Case: Kaze Logistics · team Orbit',
      'Each quarter, 7 people vote on 6 areas',
      '- Green: fine · Amber: some problems',
      '- Red: really not good',
      '- Votes are anonymous',
      '# Score = (2 × green + amber) ÷ (2 × 7)',
      '- 100% = all green, 0% = all red',
      '# Compare with last quarter',
      '- Easy to release: 79% → 36% (−43)',
      '# Ask why before fixing anything',
      '- “Deploys are manual: 2 hours each”',
      '- “Flaky tests fail 1 run in 4”',
      '# Act on at most two areas',
      '- The lowest two: release, support',
      '- Each action has an owner and a date',
      '# Check again next quarter',
      '- Easy to release: 36% → 79%',
      '# Never rank teams by these scores',
      '- People vote green to look good',
      '- Compare a team only with its own past'
    ].join('\n'),
    html: svg() +
      I(HC('head'), 20, 30, '<span>area</span><span>7 votes</span><span>score</span><span>vs Q2</span>', { w: 484, cls: 'dtm-p-arow dtm-p-ahead hidden' }) +
      HC_A.map(function (r, k) {
        return I(HC('r' + k), 20, 54 + k * 42, '<b class="dtm-p-an">' + r.name + '</b>' +
          '<span class="dtm-p-dots hidden" id="' + HC('d' + k) + '">' + hcDots(r.q3) + '</span>' +
          '<span class="dtm-p-sc"><span class="dtm-p-trk"><i id="' + HC('b' + k) + '"></i></span><b id="' + HC('s' + k) + '">–</b></span>' +
          '<b class="dtm-p-dl" id="' + HC('x' + k) + '"></b>', { w: 484, h: 34, cls: 'dtm-p-arow gray hidden' });
      }).join('') +
      I(HC('why'), 520, 26, '<div class="hd">Why the drop? Ask the team</div>' +
        '<div class="dtm-p-quote">“Deploys are manual: 2 hours each.”</div>' +
        '<div class="dtm-p-quote">“Flaky tests fail 1 run in 4.”</div>', { w: 260, cls: 'card red hidden' }) +
      I(HC('act'), 520, 140, '<div class="hd">Act on at most two</div>' +
        '<div class="dtm-p-act hidden" id="' + HC('a0') + '"><b>Easy to release</b><span>Automate deploys, fix flaky tests</span><small>Lina · by 30 Sep</small></div>' +
        '<div class="dtm-p-act hidden" id="' + HC('a1') + '"><b>Support from others</b><span>Weekly platform office hour</span><small>Tom · by 15 Sep</small></div>',
        { w: 260, cls: 'card amber hidden' }) +
      I(HC('q4'), 520, 302, '<div class="hd">Checked again next quarter</div>' +
        '<div class="dtm-p-brow red"><span class="dtm-p-bl" style="width:96px">Q3 · before</span><span class="dtm-p-trk"><i style="width:' + HC_S3[1] + '%"></i></span><b>' + HC_S3[1] + '%</b></div>' +
        '<div class="dtm-p-brow green"><span class="dtm-p-bl" style="width:96px">Q4 · after</span><span class="dtm-p-trk"><i style="width:' + HC_S4 + '%"></i></span><b>' + HC_S4 + '%</b></div>',
        { w: 260, cls: 'card green hidden' }) +
      I(HC('warn'), 20, 314, '<div class="hd">⚠ Never rank teams by these scores</div>' +
        '<p class="dtm-p-p">If a manager compares teams, people vote green to look good, and the check stops telling the truth. Compare a team only with its own past.</p>',
        { w: 484, cls: 'card red hidden' }) +
      moral(HC('moral'), 'A health check starts a conversation — it is not a scoreboard'),
    steps: [
      { line: [0, 1], say: 'Once a quarter, the 7 people in Kaze Logistics’ <b>Orbit</b> team rate <b>six areas</b> of team life.', run: function (a) {
        a.show(HC('head'));
        range(HC_A.length).forEach(function (k) { a.later(k * 140, function () { a.show(HC('r' + k)); }); });
      }, wait: 2800 },
      { line: [2, 3, 4], say: 'Each person votes <b>green, amber or red</b> for each area — anonymously, so the votes stay honest.', run: function (a) {
        range(HC_A.length).forEach(function (k) { a.later(k * 160, function () { a.show(HC('d' + k)); }); });
      }, wait: 2900 },
      { line: [5, 6], say: 'Turn the votes into a score: <b>(2 × green + amber) ÷ 14</b>. All green is 100%, all red is 0%.', run: function (a) {
        HC_A.forEach(function (r, k) {
          a.css(HC('b' + k), 'width', HC_S3[k] + '%'); a.set(HC('s' + k), HC_S3[k] + '%');
          tone(a, HC('r' + k), hcTone(HC_S3[k]));
        });
      }, wait: 3000 },
      { line: [7, 8], say: 'Compare with last quarter. Most areas moved a little, but <b>Easy to release</b> fell from ' + HC_S2[1] + '% to ' + HC_S3[1] + '% (' + HC_D[1] + ').', run: function (a) {
        HC_D.forEach(function (d, k) { a.set(HC('x' + k), hcDelta(d)); tone(a, HC('x' + k), d > 0 ? 'green' : d < 0 ? 'red' : 'gray'); });
        a.add(HC('r' + HC_DROP), 'glow'); a.flash(HC('r' + HC_DROP), 'shake');
      }, wait: 3200 },
      { line: [9, 10, 11], say: 'Before fixing anything, <b>ask why</b>. The team names two causes: manual deploys and flaky tests.', run: function (a) {
        a.show(HC('why'));
      }, wait: 3000 },
      { line: [12, 13, 14], say: 'Act on <b>at most two</b> areas — the two lowest — and give each action an <b>owner and a date</b>.', run: function (a) {
        a.rm(HC('r' + HC_DROP), 'glow');
        a.add(HC_ROWS, 'dim'); a.rm(HC_LOW2.map(function (k) { return HC('r' + k); }).join(' '), 'dim');
        a.show(HC('act'));
        range(2).forEach(function (k) { a.later(k * 400, function () { a.show(HC('a' + k)); }); });
      }, wait: 3200 },
      { line: [15, 16], say: 'Next quarter, check again: <b>Easy to release</b> is back to ' + HC_S4 + '%. The actions worked.', run: function (a) {
        a.rm(HC_ROWS, 'dim');
        a.show(HC('q4')); a.flash(HC('q4'), 'changed');
      }, wait: 3000 },
      { line: [17, 18, 19], say: 'One trap: if a manager <b>ranks teams</b> by these scores, people vote green to look good — and the check stops working.', run: function (a) {
        a.show(HC('warn'));
      }, wait: 3200 },
      { say: 'The check is for the team: a way to start the right conversation, not a scoreboard.', run: function (a) {
        a.show(HC('moral'));
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Case: from handoffs to a cross-functional team ======================= */
  var CF = pre('cf');
  var CF_SK = ['design', 'backend', 'frontend', 'QA'];
  /* component teams: [lane, wait days, work days]; the last two are the bug bouncing back */
  var CF_PATH = [[0, 4, 3], [1, 6, 5], [2, 5, 4], [3, 4, 2], [1, 3, 2], [3, 0, 1]];
  var CF_FIRST = 4;                                   /* first pass = the first four handoffs */
  var cfSegs = (function () {
    var t = 0, out = [];
    CF_PATH.forEach(function (p, j) {
      if (p[1]) out.push({ lane: p[0], s: t, n: p[1], wait: true, j: j });
      out.push({ lane: p[0], s: t + p[1], n: p[2], wait: false, j: j });
      t += p[1] + p[2];
    });
    return out;
  })();
  var CF_LEAD0 = sum(CF_PATH.map(function (p) { return p[1] + p[2]; }));
  var CF_PASS = sum(CF_PATH.slice(0, CF_FIRST).map(function (p) { return p[1] + p[2]; }));
  var CF_WORK1 = sum(CF_PATH.slice(0, CF_FIRST).map(function (p) { return p[2]; }));
  var CF_WAIT1 = sum(CF_PATH.slice(0, CF_FIRST).map(function (p) { return p[1]; }));
  var CF_HAND = CF_PATH.length;
  /* one team: [row, start, days, skill index or -1 for waiting] */
  var CF_TEAM = [[0, 0, 1, -1], [0, 1, 3, 0], [0, 4, 5, 1], [1, 4, 4, 2], [0, 9, 2, 3], [0, 11, 1, 1]];
  var CF_LEAD1 = Math.max.apply(null, CF_TEAM.map(function (s) { return s[1] + s[2]; }));
  var CF_X = r2(CF_LEAD0 / CF_LEAD1);
  var CF_PPL = [['Aiko', [0]], ['Ben', [1]], ['Chen', [1, 2]], ['Dana', [2]], ['Eli', [3]], ['Fumi', [1]]];
  var CF_NEW = [[2, 0], [3, 3]];                        /* [person, skill] learned by pairing */
  var cfCount = function (extra) {
    return CF_SK.map(function (_, s) {
      return CF_PPL.filter(function (p, i) { return p[1].indexOf(s) !== -1 || (extra && extra.some(function (e) { return e[0] === i && e[1] === s; })); }).length;
    });
  };
  var CF_C0 = cfCount(null), CF_C1 = cfCount(CF_NEW);
  var CF_BUS0 = Math.min.apply(null, CF_C0), CF_BUS1 = Math.min.apply(null, CF_C1);
  chk(CF_LEAD0 === 39 && CF_PASS === 33 && CF_WORK1 === 14 && CF_WAIT1 === 19 && CF_HAND === 6 && CF_LEAD1 === 12 && CF_X === 3.25 &&
    CF_C0.join() === '1,3,2,1' && CF_C1.join() === '2,3,2,2' && CF_BUS0 === 1 && CF_BUS1 === 2, 'cross-functional data');
  var cfx = function (d) { return 132 + d * 16; };
  var CF_LY = function (l) { return 52 + l * 26; };
  var CF_TY = function (r) { return 186 + r * 26; };
  var CF_TONE = ['purple', 'blue', 'green', 'amber'];
  var seg = function (id, x, y, n, t, wait, txt) {
    return I(id, x, y, txt, { w: n * 16 - 2, h: 22, cls: 'dtm-p-seg ' + t + (wait ? ' dtm-p-wait' : '') + ' hidden' });
  };
  var CF_S0 = cfSegs.map(function (g, k) { return CF('s' + k); });
  var cfShow = function (a, from, to) {
    cfSegs.forEach(function (g, k) { if (g.j >= from && g.j < to) a.later(g.j * 260 - from * 260 + (g.wait ? 0 : 130), function () { a.show(CF_S0[k]); }); });
  };
  var CF_COLS = 'grid-template-columns:80px repeat(' + CF_PPL.length + ', 1fr) 62px';

  S.push({
    level: 'pro', id: 'tm-cross-functional', title: 'Case: From Handoffs to a Cross-Functional Team', pillar: 'Structure', file: 'feature-team.md',
    tag: 'Sora Travel ships “group booking” through four skill teams, then through one team that holds every skill — and checks its bus factor.',
    code: [
      '# Case: Sora Travel · “group booking”',
      'Four component teams, one per skill:',
      'design → backend → frontend → QA',
      '- Each handoff waits in a queue',
      '- Work 14 days, waiting 19 days',
      '# QA finds a bug → back to backend',
      '- Lead time 39 days, 6 handoffs',
      '# One cross-functional team of 6',
      '- All four skills, one backlog',
      '- Owns the feature from idea to release',
      '# Same work, no queues between teams',
      '- Backend + frontend in parallel: 12 days',
      '# Skills matrix → bus factor',
      '- Design and QA rest on one person each',
      '# Pair to grow T-shaped people',
      '- Chen learns design, Dana learns testing',
      '# Trade-off: rare experts stay shared',
      '- Security, data: book them early',
      '(Fewer handoffs beat faster hands)'
    ].join('\n'),
    html: svg(
      wire(CF('back'), 'M ' + cfx(33) + ' ' + (CF_LY(3) + 11) + ' C ' + (cfx(33) + 26) + ' ' + (CF_LY(3) + 11) + ', ' + (cfx(33) + 6) + ' ' + (CF_LY(1) + 11) + ', ' + (cfx(33) + 2) + ' ' + (CF_LY(1) + 22),
        { cls: 'dtm-p-bounce' })) +
      I(CF('h0'), 20, 26, '<b>Component teams</b> · one feature, four queues', { cls: 'label hidden' }) +
      I(CF('leg'), 376, 26, '<i class="dtm-p-lw"></i> waiting · <i class="dtm-p-lk"></i> working · numbers are days', { w: 360, cls: 'dtm-p-legend hidden' }) +
      CF_SK.map(function (s, l) { return I(CF('ln' + l), 20, CF_LY(l), s + ' team', { w: 104, h: 22, cls: 'dtm-p-lane ' + CF_TONE[l] + ' hidden' }); }).join('') +
      cfSegs.map(function (g, k) {
        return seg(CF_S0[k], cfx(g.s), CF_LY(g.lane), g.n, g.j >= CF_FIRST ? 'red' : CF_TONE[g.lane], g.wait, String(g.n));
      }).join('') +
      I(CF('t0'), 560, 156, '–', { w: 220, cls: 'dtm-p-tot gray hidden' }) +
      I(CF('h1'), 20, 164, '<b>One cross-functional team</b> · one backlog', { cls: 'label hidden' }) +
      I(CF('ln4'), 20, CF_TY(0), 'one team', { w: 104, h: 48, cls: 'dtm-p-lane green hidden' }) +
      CF_TEAM.map(function (s, k) {
        return seg(CF('u' + k), cfx(s[1]), CF_TY(s[0]), s[2], s[3] < 0 ? 'gray' : CF_TONE[s[3]], s[3] < 0, String(s[2]));
      }).join('') +
      I(CF('t1'), 540, 190, CF_LEAD1 + ' days · 0 handoffs', { w: 220, cls: 'dtm-p-tot green hidden' }) +
      I(CF('cmp'), 540, 214, CF_X + '× shorter lead time', { w: 240, cls: 'dtm-p-tot purple hidden' }) +
      I(CF('mx'), 20, 246, '<div class="dtm-p-mx dtm-p-mxh" style="' + CF_COLS + '"><span>skill</span>' +
        CF_PPL.map(function (p) { return '<span>' + p[0] + '</span>'; }).join('') + '<span class="hidden" id="' + CF('ch') + '">people</span></div>' +
        CF_SK.map(function (s, si) {
          return '<div class="dtm-p-mx ' + CF_TONE[si] + '" id="' + CF('m' + si) + '" style="' + CF_COLS + '"><b>' + s + '</b>' +
            CF_PPL.map(function (p, i) {
              var has = p[1].indexOf(si) !== -1, nw = CF_NEW.some(function (e) { return e[0] === i && e[1] === si; });
              return '<span>' + (has ? '<i class="dtm-p-dot"></i>' : nw ? '<i class="dtm-p-dot dtm-p-new hidden" id="' + CF('n' + si + '-' + i) + '"></i>' : '') + '</span>';
            }).join('') + '<b class="dtm-p-cnt hidden" id="' + CF('k' + si) + '">' + CF_C0[si] + '</b></div>';
        }).join('') +
        '<div class="dtm-p-mx dtm-p-mxs hidden" id="' + CF('sec') + '" style="grid-template-columns:80px 1fr"><b>security</b><span>shared expert from the platform team · booked early</span></div>',
        { w: 446, cls: 'hidden' }) +
      I(CF('bus'), 486, 252, '<div class="hd">bus factor</div>' +
        '<div class="dtm-p-big"><b id="' + CF('bv') + '">' + CF_BUS0 + '</b><span id="' + CF('bt') + '">Design and QA each rest on one person.</span></div>' +
        '<p class="dtm-p-p">The fewest people who hold any one skill.</p>', { w: 294, cls: 'card red hidden' }) +
      moral(CF('moral'), 'Fewer handoffs beat faster hands'),
    steps: [
      { line: [0, 1, 2], say: 'Sora Travel builds “group booking” through <b>four component teams</b>: design, backend, frontend and QA.', run: function (a) {
        a.show(CF('h0 leg') + ' ' + many(CF, 'ln', 4));
      }, wait: 2800 },
      { line: [3, 4], say: 'At every handoff the ticket <b>waits in the next team’s queue</b>: 14 days of work, but ' + CF_WAIT1 + ' days of waiting.', run: function (a) {
        cfShow(a, 0, CF_FIRST);
        a.show(CF('t0')); a.set(CF('t0'), 'first pass: ' + CF_PASS + ' days'); tone(a, CF('t0'), 'amber');
      }, wait: 3400 },
      { line: [5, 6], say: 'QA finds a bug, so it <b>bounces back</b> to the backend queue. Lead time: <b>' + CF_LEAD0 + ' days</b>, with ' + CF_HAND + ' handoffs.', run: function (a) {
        a.draw(CF('back'));
        cfShow(a, CF_FIRST, CF_PATH.length);
        a.set(CF('t0'), CF_LEAD0 + ' days · ' + CF_HAND + ' handoffs'); tone(a, CF('t0'), 'red');
      }, wait: 3200 },
      { line: [7, 8, 9], say: 'Now one <b>cross-functional team</b> of six holds all four skills and owns the feature from idea to release.', run: function (a) {
        a.show(CF('h1 ln4 mx'));
      }, wait: 3000 },
      { line: [10, 11], say: 'Same work, but no queues between teams: backend and frontend build in parallel, and the tester finds the bug the same week. <b>' + CF_LEAD1 + ' days.</b>', run: function (a) {
        CF_TEAM.forEach(function (s, k) { a.later(k * 220, function () { a.show(CF('u' + k)); }); });
        a.later(CF_TEAM.length * 220, function () { a.show(CF('t1 cmp')); });
      }, wait: 3400 },
      { line: [12, 13], say: 'Count people per skill in the <b>skills matrix</b>. Design and QA rest on one person each: the <b>bus factor is ' + CF_BUS0 + '</b>.', run: function (a) {
        a.show(CF('ch') + ' ' + many(CF, 'k', 4) + ' ' + CF('bus'));
        CF_C0.forEach(function (c, s) { tone(a, CF('k' + s), c < 2 ? 'red' : 'green'); });
        a.flash(CF('bus'), 'shake');
      }, wait: 3200 },
      { line: [14, 15], say: 'Pairing grows <b>T-shaped</b> people: Chen learns design, Dana learns testing. Every skill now has two people.', run: function (a) {
        CF_NEW.forEach(function (e, k) { a.later(k * 400, function () { a.show(CF('n' + e[1] + '-' + e[0])); }); });
        CF_C1.forEach(function (c, s) { a.set(CF('k' + s), String(c)); tone(a, CF('k' + s), c < 2 ? 'red' : 'green'); });
        a.set(CF('bv'), String(CF_BUS1)); a.text(CF('bt'), 'Every skill has at least two people.');
        tone(a, CF('bus'), 'green');
      }, wait: 3200 },
      { line: [16, 17], say: 'The trade-off: rare experts such as <b>security</b> cannot sit in every team. Keep them shared, and book them early.', run: function (a) {
        a.show(CF('sec'));
      }, wait: 3000 },
      { line: [18], say: 'Most of the time is lost <b>between</b> people, not in their hands — so remove handoffs first.', run: function (a) {
        a.show(CF('moral'));
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- "Go deeper" for the real-world lessons ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tm-merging-teams': {
      facts: [
        ['Lines of communication', 'n(n−1)/2: one team of 9 has 36; two squads of 5 and 4 have 10 + 6, plus one link between them'],
        ['Shape first', 'decide the team shape (one team or several squads) before you merge backlogs and rituals'],
        ['Habit clashes', 'list every practice that differs, decide each one openly, and set a date to review it'],
        ['The dip', 'a merged group goes back to storming; a few weeks of lower output is normal and should be planned for']
      ],
      pitfalls: [
        'Letting the bigger or older team’s way win by default, so the other team feels taken over.',
        'Keeping the old teams intact inside the new one, so “us vs them” never ends.',
        'Merging into one large team because it looks simple, then running a 9-person stand-up that nobody enjoys.',
        'Promising leaders that output will not drop, then panicking in week 2.'
      ],
      uses: [
        'Planning a reorg or an acquisition where two teams now share one product.',
        'Combining two small teams after people leave.',
        'Explaining to leaders why output will dip for a few weeks, and when it should recover.'
      ],
      interview: [
        { q: 'You must merge two teams that work very differently. Where do you start?', a: 'Choose the shape first (one team or mixed squads, using team size and lines of communication). Then list the practices that differ, decide each one openly with a trial period, set up one shared on-call rota, and measure output weekly so the dip is visible and expected.' },
        { q: 'Why mix people across squads instead of keeping the old teams together?', a: 'Keeping old teams intact keeps old loyalties and “us vs them”. Mixing them builds new relationships and spreads knowledge of both codebases.' }
      ]
    },
    'tm-onboarding': {
      facts: [
        ['Before day 1', 'laptop, accounts and access ready; a named buddy; a small real starter task'],
        ['Buddy', 'a peer (not the manager) who answers the “silly” questions; a few hours a week for the first month'],
        ['30-60-90 goals', 'what “doing well” looks like at each point, agreed in week 1'],
        ['Ramp cost', 'lost output = the gap between the ramp curve and full output, summed over the weeks']
      ],
      pitfalls: [
        'Saying “ask anyone”, which means nobody owns the new person’s start.',
        'Giving weeks of reading before any real work; a small real change builds confidence faster.',
        'Forgetting the buddy’s time when planning the sprint.',
        'Never asking the new hire what confused them, so the same gaps hurt the next person.'
      ],
      uses: [
        'Writing an onboarding checklist and plan for your team.',
        'Making the case to a manager that a buddy’s hours are worth it.',
        'Improving docs using the questions new people actually ask.'
      ],
      interview: [
        { q: 'How would you onboard a new engineer?', a: 'Have access and a laptop ready before day 1, name a buddy, prepare a small real starter task so they ship in the first days, agree 30-60-90 goals, and hold check-ins where you ask what confused them and fix those docs.' },
        { q: 'Is a buddy worth the time?', a: 'Usually yes. A few hours a week for a month costs far less than weeks of slow ramp-up and interruptions to the whole team. You can estimate both in person-weeks.' }
      ]
    },
    'tm-health-check': {
      facts: [
        ['Format', 'a team rates a few areas (for example value, release, fun, learning, mission, support) as green, amber or red'],
        ['Score', '(2 × green + amber) ÷ (2 × people) gives 0–100% per area'],
        ['Use', 'look at the trend for the same team, ask why, then act on one or two areas'],
        ['Goodhart’s law', '“When a measure becomes a target, it ceases to be a good measure.” Ranking teams by scores breaks the check']
      ],
      pitfalls: [
        'Comparing or ranking teams, which makes people vote to look good.',
        'Running the survey and never acting on it, which teaches people not to bother.',
        'Trying to fix all six areas at once.',
        'Reading the colours without asking the team why they voted that way.'
      ],
      uses: [
        'A quarterly check of team health alongside delivery metrics.',
        'Spotting a problem (such as painful releases) before it shows up in output.',
        'Starting a focused improvement conversation with the team.'
      ],
      interview: [
        { q: 'Your team’s health check shows one area fell sharply. What do you do?', a: 'Ask the team why before suggesting fixes, agree one or two concrete actions with an owner and date, and check the same area again next quarter.' },
        { q: 'Your director wants to rank teams by their health-check scores. How do you respond?', a: 'Explain that the check only works if votes are honest. Once it is used for ranking, people vote green and the data becomes useless. Offer trends per team and the actions taken instead.' }
      ]
    },
    'tm-cross-functional': {
      facts: [
        ['Component teams', 'organised by skill or layer; a feature passes through several queues'],
        ['Cross-functional team', 'has every skill a feature needs, works from one backlog, owns the result end to end'],
        ['Bus factor', 'how many people could leave before a skill or piece of knowledge is gone; aim for at least 2'],
        ['T-shaped people', 'deep in one skill, able to help in others; grown by pairing and rotation']
      ],
      pitfalls: [
        'Calling a team cross-functional while it still waits on another team for every release.',
        'Expecting everyone to be good at everything; T-shaped is not “all-shaped”.',
        'Putting a rare expert in one team, so every other team waits for them.',
        'Measuring how busy each specialist is instead of how long a feature takes end to end.'
      ],
      uses: [
        'Reducing lead time when work waits between teams.',
        'Finding single points of failure with a skills matrix.',
        'Planning pairing and rotation so knowledge spreads.'
      ],
      interview: [
        { q: 'Why can a cross-functional team be faster with the same people?', a: 'Most lead time is waiting between teams, not working. Removing handoffs removes queues and rework loops, and lets parts of the work run in parallel.' },
        { q: 'What is a bus factor and how do you raise it?', a: 'It is the fewest people who hold a key skill or piece of knowledge. Raise it with a skills matrix, pairing, rotation and written docs, until every key skill has at least two people.' }
      ]
    }
  });
})();
