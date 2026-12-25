/* Working in Japan as an Engineer track: Real-world lessons (level 'pro'):
 * a first-90-days plan, a production incident at a client with an incident report, planning a career and
 * permanent residence. Stage is 800 x 450 px; NOTES panel lines are found by key with `at`.
 * Every step paints its full end state. All numbers on stage come from the fixed data below, with checks
 * that throw if they drift. People, companies and figures are fictional examples. Visa rules and points are
 * simplified for education as of 2026, not legal advice: check the Immigration Services Agency.
 * CSS: core.css (wj-) + realworld.css (wj4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="wj-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral wj-moral hidden' }); };
  /* notes rows are [key, text]; at('key', ...) returns their line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': missing note key ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add(k, c); else a.rm(k, c); }); };
  /* grow a bar segment to w px (from 0 during playback) */
  var grow = function (a, id, w) { a.css(id, 'width', '0px'); a.later(80, function () { a.css(id, 'width', w + 'px'); }); };

  var S = [];

  /* ======================= 10. Case: your first 90 days ======================= */
  var nN = notes('wij-first-90-days', [
    ['h1', '# Case: Arun’s first 90 days at Kumo Labs'],
    ['', ''],
    ['h2', '# Weeks 1–3: life admin'],
    ['a1', '- Address at city hall within 14 days'],
    ['a2', '- Bank account and phone; a seal (inkan) if asked'],
    ['a3', '- My Number notice arrives by post'],
    ['', ''],
    ['h3', '# Weeks 1–4: learn the team'],
    ['m1', '- Meet everyone; ask who decides what'],
    ['m2', '- Read the docs and past 議事録 (minutes)'],
    ['', ''],
    ['h4', '# Months 2–3: deliver'],
    ['d1', '- Start with a small task, finished well'],
    ['d2', '- Daily 報告; ask for review early (相談)'],
    ['', ''],
    ['h5', '# Day 90: probation review'],
    ['p1', '- Agree written goals with your manager'],
    ['p2', '- Plan your Japanese study'],
    ['', ''],
    ['h6', '# Takeaway'],
    ['t1', '- Admin first, people second, delivery third']
  ]);
  /* [column, day, text] */
  var N_TASKS = [
    [0, 1, 'Residence card at the airport'], [0, 4, 'Address registered at city hall'], [0, 10, 'Bank account and phone'], [0, 18, 'My Number notice arrives'],
    [1, 2, 'Meets the team: who decides what?'], [1, 7, 'Reads the docs and past 議事録'], [1, 15, 'First 1on1 with his manager'],
    [2, 30, 'First small task merged'], [2, 45, 'Daily 報告 in the team chat'], [2, 60, 'Owns a small feature'], [2, 90, 'Probation review']
  ];
  var N_DAYS = 90, N_REG_LIMIT = 14, N_PX = 8, N_X0 = 40;
  var nx = function (d) { return N_X0 + d * N_PX; };
  if (N_TASKS.length !== 11 || N_TASKS[1][1] > N_REG_LIMIT || nx(N_DAYS) !== 760) throw new Error('wij-first-90-days: data');
  var N_COLS = [['Life admin', 'amber'], ['People', 'blue'], ['Delivery', 'green']];
  var N_T = N_TASKS.map(function (t, k) { return 'wj4-nt' + k; });
  var N_D = N_TASKS.map(function (t, k) { return 'wj4-nd' + k; });
  var N_TRUST = [0, 15, 30, 50, 70, 85];             /* trust meter, % of width at each stage (illustration) */
  var N_ALL = N_T.concat(N_D, ['wj4-naxis', 'wj4-ntok', 'wj4-nc0', 'wj4-nc1', 'wj4-nc2', 'wj4-ntrust', 'wj4-nrev', 'wj4-nmoral']);
  var N_BASE = 'wj4-naxis wj4-ntok wj4-nc0 wj4-nc1 wj4-nc2 wj4-ntrust';
  var nOn = function (list) { return list.map(function (k) { return N_T[k] + ' ' + N_D[k]; }).join(' '); };
  var nState = function (a, day, trust) { a.move('wj4-ntok', Math.min(nx(day) - 40, 690), 10); a.css('wj4-ntf', 'width', N_TRUST[trust] + '%'); };
  S.push({
    level: 'pro', id: 'wij-first-90-days', title: 'Case: Your First 90 Days', pillar: 'Onboarding', file: 'first-90-days.md',
    tag: 'A simple order for a new job in Japan: <b>admin first</b>, people second, delivery third.',
    code: nN.code,
    html:
      I('wj4-naxis', N_X0, 64, '<div class="wj4-axis"></div><div class="wj-axis"><span>day 0</span><span>30</span><span>60</span><span>90</span></div>', { w: N_DAYS * N_PX, cls: 'hidden' }) +
      N_TASKS.map(function (t, k) { return I('wj4-nd' + k, nx(t[1]) - 6, 59, '', { w: 12, h: 12, cls: 'wj4-dot ' + N_COLS[t[0]][1] + ' hidden' }); }).join('') +
      I('wj4-ntok', nx(0) - 40, 10, '👤 Arun', { w: 80, cls: 'wj-tok hidden' }) +
      N_COLS.map(function (c, k) {
        return I('wj4-nc' + k, 20 + k * 260, 104, hd(c[0]) +
          N_TASKS.map(function (t, j) { return t[0] === k ? '<div class="wj-li" id="wj4-nt' + j + '"><b>' + f('Day {0}', t[1]) + '</b> · ' + t[2] + '</div>' : ''; }).join(''),
          { w: 240, cls: 'card ' + c[1] + ' hidden' });
      }).join('') +
      I('wj4-ntrust', 20, 350, '<div class="wj-cap">Trust in the team</div><div class="wj4-meter"><i id="wj4-ntf"></i></div>', { w: 500, cls: 'hidden' }) +
      I('wj4-nrev', 540, 300, hd('Day 90 · review') + li('3 written goals for the next 6 months') + li('Japanese: aim for the next JLPT level'), { w: 240, cls: 'card purple hidden' }) +
      moral('wj4-nmoral', 'Admin first, people second, delivery third'),
    steps: [
      { line: nN.at('h1'), say: 'Arun starts at Kumo Labs in Tokyo. He sketches a <b>90-day plan</b> in three lanes: life admin, people and delivery.', run: function (a) {
        paint(a, N_ALL, N_BASE); nState(a, 0, 0);
      }, wait: 3600 },
      { line: nN.at('h2', 'a1'), say: f('Week 1 is paperwork. Residence card at the airport, then his <b>address at city hall</b> on day {0}, well inside the {1}-day limit.', N_TASKS[1][1], N_REG_LIMIT), run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1])); nState(a, 4, 0);
      }, wait: 4000 },
      { line: nN.at('a2', 'a3'), say: 'Then a <b>bank account</b> and phone, which salary and many services need, and his My Number notice arrives by post.', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3])); nState(a, 18, 1);
      }, wait: 3800 },
      { line: nN.at('h3', 'm1'), say: 'In parallel he learns the people: who decides what, who reviews code, who talks to the client. A <b>1on1</b> with his manager sets expectations.', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3, 4, 6])); nState(a, 18, 2);
      }, wait: 4000 },
      { line: nN.at('m2'), say: 'He reads the design docs and the past <b>議事録</b> (minutes). They show why decisions were made, so he asks better questions.', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3, 4, 5, 6])); nState(a, 18, 2);
      }, wait: 3800 },
      { line: nN.at('h4', 'd1'), say: 'Day 30: his first <b>small task</b> is merged. Small and finished well beats big and late: the team starts to trust him.', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3, 4, 5, 6, 7])); nState(a, 30, 3);
      }, wait: 3800 },
      { line: nN.at('d2'), say: 'He posts a short <b>daily report</b> and asks for review early. By day 60 he owns a small feature end to end.', run: function (a) {
        paint(a, N_ALL, N_BASE + ' ' + nOn([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])); nState(a, 60, 4);
      }, wait: 4000 },
      { line: nN.at('h5', 'p1', 'p2'), say: 'Day 90: the <b>probation review</b>. They agree three written goals, and Arun plans his Japanese study for the next JLPT, held in July and December.', run: function (a) {
        paint(a, N_ALL, N_BASE + ' wj4-nrev ' + nOn(range(11))); nState(a, 90, 5);
      }, wait: 4400 },
      { line: nN.at('h6', 't1'), say: 'The order matters: settle the <b>paperwork</b> fast, invest in <b>people</b> early, then deliver small wins that build trust.', run: function (a) {
        paint(a, N_ALL, N_BASE + ' wj4-nmoral ' + nOn(range(11))); nState(a, 90, 5);
      }, wait: 3600 }
    ]
  });

  /* ======================= 11. Case: a production incident at a client ======================= */
  var iN = notes('wij-incident-report', [
    ['h1', '# Case: the client’s order screen fails'],
    ['i1', '- First tell your leader and the client contact'],
    ['i2', '- A short first report beats a perfect late one'],
    ['', ''],
    ['h2', '# 障害報告書 · incident report'],
    ['r1', '- 発生日時: when it started and ended'],
    ['r2', '- 影響範囲: who and what was affected'],
    ['r3', '- 原因: the root cause'],
    ['r4', '- 暫定対応: the quick fix'],
    ['r5', '- 恒久対策: the permanent fix'],
    ['r6', '- 再発防止策: how it will not happen again'],
    ['', ''],
    ['h3', '# Apology and trust'],
    ['a1', '- Apologise for the impact, then give the facts'],
    ['a2', '- Fix the process; do not blame a person'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t1', '- Report fast, fix fast, then prevent']
  ]);
  var I_T0 = 0;                                       /* 10:00 = minute 0 */
  var I_EV = [[5, 'start', 'red'], [12, 'alert', 'amber'], [20, '1st report', 'blue'], [48, 'roll back', 'purple'], [55, 'recovered', 'green']];
  var I_FAILED = 340;
  var I_DUR = I_EV[4][0] - I_EV[0][0], I_DETECT = I_EV[1][0] - I_EV[0][0], I_REPORT = I_EV[2][0] - I_EV[1][0];
  var clock = function (m) { return '10:' + (m < 10 ? '0' : '') + m; };
  if (I_DUR !== 50 || I_DETECT !== 7 || I_REPORT !== 8 || I_T0 !== 0) throw new Error('wij-incident-report: data');
  var I_PX = 12, I_X0 = 40;
  var ix = function (m) { return I_X0 + m * I_PX; };
  var I_WHY = ['Order screen shows errors', 'Database connections ran out', 'A config change cut the pool from 50 to 5', 'The change skipped review', 'No checklist for config changes'];
  var I_SEC = [
    ['発生日時 · when', f('{0}–{1} ({2} min)', clock(I_EV[0][0]), clock(I_EV[4][0]), I_DUR)],
    ['影響範囲 · impact', f('{0} orders failed; order screen only', I_FAILED)],
    ['原因 · cause', 'Connection pool set to 5 by an unreviewed change'],
    ['暫定対応 · quick fix', f('Config rolled back at {0}', clock(I_EV[3][0]))],
    ['恒久対策 · permanent fix', 'Correct value in code; alert at 80% pool use'],
    ['再発防止策 · prevention', 'Config changes need review and a checklist']
  ];
  var I_E = ids('wj4-ie', 5), I_S = ids('wj4-is', 6), I_W = ids('wj4-iw', 5);
  var I_ALL = I_E.concat(I_S, I_W, ['wj4-iaxis', 'wj4-imsg', 'wj4-idoc', 'wj4-iapo', 'wj4-imoral']);
  var iEv = function (n) { return I_E.slice(0, n).join(' '); };
  var iSec = function (n) { return I_S.slice(0, n).join(' '); };
  S.push({
    level: 'pro', id: 'wij-incident-report', title: 'Case: A Production Incident at a Client', pillar: 'Incidents', file: 'incident.md',
    tag: 'In Japanese client work, how you <b>report</b> an incident matters as much as how you fix it.',
    code: iN.code,
    html:
      I('wj4-iaxis', I_X0, 50, '<div class="wj4-axis"></div><div class="wj-axis"><span>10:00</span><span>10:20</span><span>10:40</span><span>11:00</span></div>', { w: 60 * I_PX, cls: 'hidden' }) +
      I_EV.map(function (e, k) {
        return I('wj4-ie' + k, ix(e[0]) - 36, 16, '<b>' + clock(e[0]) + '</b><small>' + e[1] + '</small>', { w: 72, cls: 'wj4-ev ' + e[2] + ' hidden' });
      }).join('') +
      I('wj4-imsg', 460, 96, hd('第一報 · first report, 10:20') +
        '<div class="wj4-jp">10:05頃から注文画面でエラーが発生しています。影響を調査中です。次回は10:50にご報告します。</div>' +
        li('What happened, what we are doing, when the next update comes'), { w: 320, cls: 'card blue hidden' }) +
      I('wj4-idoc', 20, 96, hd('障害報告書 · Tsubame order system') +
        I_SEC.map(function (s, k) { return '<div class="field" id="wj4-is' + k + '"><i>' + s[0] + '</i><b>' + s[1] + '</b></div>'; }).join(''), { w: 420, cls: 'card gray wj4-doc hidden' }) +
      I_WHY.map(function (w, k) {
        return I('wj4-iw' + k, 460, 96 + k * 58, '<small>' + (k ? f('why? {0}', k) : 'symptom') + '</small><b>' + w + '</b>', { w: 320, cls: 'wj4-why' + (k === 4 ? ' red' : '') + ' hidden' });
      }).join('') +
      I('wj4-iapo', 460, 96, hd('Meeting with the client') +
        '<div class="wj4-jp">ご迷惑をおかけし、誠に申し訳ございません。</div>' +
        li('1. Apologise for the impact') + li('2. Facts: time, impact, cause') + li('3. What changes so it cannot recur'), { w: 320, cls: 'card amber hidden' }) +
      moral('wj4-imoral', 'Report fast, fix fast, then prevent'),
    steps: [
      { line: iN.at('h1', 'i1'), say: f('At {0} the order screen of Tsubame, a client, starts failing. The alert fires at {1}, {2} minutes later. Ren tells his leader and the client contact at once.', clock(I_EV[0][0]), clock(I_EV[1][0]), I_DETECT), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis ' + iEv(2));
      }, wait: 4200 },
      { line: iN.at('i2'), say: f('The <b>first report</b> (第一報) goes out at {0}: what happened, what they are doing and when the next update comes. No cause yet, and that is fine.', clock(I_EV[2][0])), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-imsg ' + iEv(3));
      }, wait: 4400 },
      { line: iN.at('h2', 'r1'), say: f('Afterwards the team writes an <b>incident report</b> (障害報告書). It has a fixed shape. First, when: {0} minutes in total.', I_DUR), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(1));
      }, wait: 4000 },
      { line: iN.at('r2'), say: f('Then the <b>impact</b>, in numbers: {0} orders failed, and only the order screen was affected.', I_FAILED), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(2));
      }, wait: 3600 },
      { line: iN.at('r3'), say: 'The <b>cause</b> is found by asking “why?” until a process appears: errors, because connections ran out, because a config change cut the pool, because it skipped review…', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(3));
        I_W.forEach(function (id, k) { a.hide(id); a.later(250 + 500 * k, function () { a.show(id); }); });
      }, wait: 5000 },
      { line: iN.at('r3'), say: 'The root cause is not a person: there was <b>no checklist</b> for config changes. That is what the report must fix.', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(3) + ' ' + I_W.join(' ')); a.flash('wj4-iw4');
      }, wait: 3800 },
      { line: iN.at('r4'), say: f('The <b>quick fix</b> was the rollback at {0}; the service recovered at {1}.', clock(I_EV[3][0]), clock(I_EV[4][0])), run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(4) + ' ' + I_W.join(' '));
      }, wait: 3600 },
      { line: iN.at('r5', 'r6'), say: 'The <b>permanent fix</b> puts the right value in code with an alert; <b>prevention</b> adds a review rule and a checklist. Japanese clients read this part most closely.', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc ' + iEv(5) + ' ' + iSec(6) + ' ' + I_W.join(' '));
      }, wait: 4400 },
      { line: iN.at('h3', 'a1', 'a2'), say: 'In the meeting, the leader <b>apologises</b> for the impact first, then gives facts and the prevention plan. Nobody is named or blamed.', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc wj4-iapo ' + iEv(5) + ' ' + iSec(6));
      }, wait: 4200 },
      { line: iN.at('h4', 't1'), say: 'Report fast, fix fast, then prevent. A clear report and a real prevention plan can leave the client <b>trusting you more</b> than before.', run: function (a) {
        paint(a, I_ALL, 'wj4-iaxis wj4-idoc wj4-iapo wj4-imoral ' + iEv(5) + ' ' + iSec(6));
      }, wait: 3600 }
    ]
  });

  /* ======================= 12. Case: planning a career in Japan ======================= */
  var pN = notes('wij-career-paths', [
    ['h1', '# Paths inside a company'],
    ['c1', '- Manager track: people, budgets, hiring'],
    ['c2', '- Specialist track: architect, staff engineer'],
    ['c3', '- Many Japanese firms also rotate generalists'],
    ['', ''],
    ['h2', '# Paths outside'],
    ['o1', '- Change jobs: in-house, foreign firm, startup'],
    ['o2', '- Freelance: check your status of residence first'],
    ['', ''],
    ['h3', '# Permanent residence (永住許可), simplified'],
    ['p1', '- Usually 10 years in Japan, 5 of them working'],
    ['p2', '- Highly Skilled Professional points: 70+ for 3 years'],
    ['p3', '- Or 80+ points for 1 year'],
    ['p4', '- Also: taxes, pension and insurance paid on time'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t1', '- Pick a direction; keep your record clean']
  ]);
  var R_ROUTES = [['Standard route', 10, 'gray'], ['70+ points', 3, 'amber'], ['80+ points', 1, 'green']];
  /* example points for Arun (illustration only; check the official points table) */
  var R_PTS = [['Master’s degree', 20], ['7 years’ experience', 15], ['Annual salary', 20], ['Age 32', 10], ['JLPT N2', 10]];
  var R_N1 = 15;
  var R_SUM = sum(R_PTS.map(function (p) { return p[1]; })), R_SUM_N1 = R_SUM - R_PTS[4][1] + R_N1;
  if (R_SUM !== 75 || R_SUM_N1 !== 80 || R_ROUTES[0][1] !== 10 || R_ROUTES[1][1] !== 3 || R_ROUTES[2][1] !== 1) throw new Error('wij-career-paths: data');
  var R_YPX = 46, R_X0 = 200;
  var R_B = ids('wj4-rb', 3);
  var R_N = ['wj4-rnow', 'wj4-rmgr', 'wj4-rspec', 'wj4-rrot', 'wj4-rjob', 'wj4-rfree'];
  var R_W = ids('wj4-rw', 5);
  var R_ALL = R_N.concat(R_B, ['wj4-ryears', 'wj4-rpts', 'wj4-rcond', 'wj4-rplan', 'wj4-rmoral']);
  var rWires = function (a, n) { R_W.forEach(function (id, k) { if (k < n) a.draw(id); else a.rm(id, 'drawn'); }); };
  var rRoutes = function (a, n) { R_B.forEach(function (id, k) { a.css(id + 'f', 'width', (k < n ? R_ROUTES[k][1] * R_YPX : 0) + 'px'); if (k < n) a.show(id); else a.hide(id); }); };
  var rPts = function (a, n1) {
    a.text('wj4-rpts', hd('Arun’s points (example values)') +
      R_PTS.map(function (p, k) {
        var n1row = k === 4 && n1;
        return '<div class="field' + (n1row ? ' wj-hot' : '') + '"><i>' + (n1row ? 'JLPT N1' : p[0]) + '</i><b>' + (n1row ? R_N1 : p[1]) + '</b></div>';
      }).join('') +
      '<div class="field wj4-total"><i>Total</i><b>' + (n1 ? R_SUM_N1 : R_SUM) + '</b></div>');
  };
  S.push({
    level: 'pro', id: 'wij-career-paths', title: 'Case: Planning a Career in Japan', pillar: 'Career', file: 'career.md',
    tag: 'Choose a <b>track</b> inside or outside a company, and understand the routes to permanent residence.',
    code: pN.code,
    html:
      svg(wire('wj4-rw0', 'M 300 250 L 300 156', {}) + wire('wj4-rw1', 'M 360 250 L 470 156', {}) + wire('wj4-rw2', 'M 240 250 L 130 156', {}) +
        wire('wj4-rw3', 'M 360 300 L 470 330', {}) + wire('wj4-rw4', 'M 240 300 L 130 330', {})) +
      I('wj4-rnow', 220, 250, '<b>Arun · year 3</b><small>backend engineer</small>', { w: 160, h: 56, cls: 'wj-node wj-on hidden' }) +
      I('wj4-rmgr', 220, 96, '<b>Manager track</b><small>people, budgets, hiring</small>', { w: 160, h: 58, cls: 'wj-node hidden' }) +
      I('wj4-rspec', 430, 96, '<b>Specialist track</b><small>architect, staff engineer</small>', { w: 170, h: 58, cls: 'wj-node hidden' }) +
      I('wj4-rrot', 20, 96, '<b>Rotation</b><small>a new department every few years</small>', { w: 170, h: 58, cls: 'wj-node hidden' }) +
      I('wj4-rjob', 430, 320, '<b>Change jobs</b><small>in-house, foreign, startup</small>', { w: 170, h: 58, cls: 'wj-node hidden' }) +
      I('wj4-rfree', 20, 320, '<b>Freelance</b><small>check the status first</small>', { w: 170, h: 58, cls: 'wj-node wj-bad hidden' }) +
      I('wj4-ryears', R_X0, 20, '<div class="wj-axis" style="width:' + (10 * R_YPX) + 'px">' + range(11).map(function (y) { return '<span>' + y + '</span>'; }).join('') + '</div><div class="wj-cap">years before applying (simplified)</div>', { w: 10 * R_YPX + 10, cls: 'hidden' }) +
      R_ROUTES.map(function (r, k) {
        return I('wj4-rb' + k, 20, 76 + k * 46, '<span class="wj4-rl">' + r[0] + '</span><i class="wj-seg ' + r[2] + '" id="wj4-rb' + k + 'f"><span>' + f('{0} yr', r[1]) + '</span></i>', { w: 680, cls: 'wj4-route hidden' });
      }).join('') +
      I('wj4-rpts', 20, 220, '', { w: 340, cls: 'card amber wj-compact hidden' }) +
      I('wj4-rcond', 380, 220, hd('Also checked') + li('Taxes paid on time') + li('Pension and health insurance paid on time') + li('Good conduct; a stable income'), { w: 400, cls: 'card gray hidden' }) +
      I('wj4-rplan', 380, 220, hd('Arun’s plan') + li('Pass JLPT N1 in December: +5 points') + li(f('Keep {0}+ points for a year', R_SUM_N1)) + li('Then check the official rules and apply'), { w: 400, cls: 'card green hidden' }) +
      moral('wj4-rmoral', 'Pick a direction; keep your record clean'),
    steps: [
      { line: pN.at('h1', 'c1', 'c2'), say: 'Arun is in year 3. Inside his company he sees two tracks: <b>manager</b>, leading people and budgets, or <b>specialist</b>, going deeper as an architect.', run: function (a) {
        paint(a, R_ALL, 'wj4-rnow wj4-rmgr wj4-rspec'); rWires(a, 2);
      }, wait: 4200 },
      { line: pN.at('c3'), say: 'Many traditional Japanese firms also <b>rotate</b> staff between departments to build generalists. Ask how your company does it.', run: function (a) {
        paint(a, R_ALL, 'wj4-rnow wj4-rmgr wj4-rspec wj4-rrot'); rWires(a, 3);
      }, wait: 3800 },
      { line: pN.at('h2', 'o1', 'o2'), say: 'Outside: he can <b>change jobs</b>, or go freelance. Freelance work must still fit his status of residence, so he would check with Immigration first.', run: function (a) {
        paint(a, R_ALL, R_N.join(' ')); rWires(a, 5);
      }, wait: 4200 },
      { line: pN.at('h3', 'p1'), say: 'Many engineers also plan for <b>permanent residence</b>. The usual guideline: 10 years in Japan, with at least 5 of them working.', run: function (a) {
        paint(a, R_ALL, 'wj4-ryears'); rWires(a, 0); rRoutes(a, 0);
        a.later(100, function () { rRoutes(a, 1); });
      }, wait: 4200 },
      { line: pN.at('p2'), say: 'The Highly Skilled Professional <b>points</b> system offers shorter routes: with 70 points or more for 3 years.', run: function (a) {
        paint(a, R_ALL, 'wj4-ryears'); rWires(a, 0); rRoutes(a, 1);
        a.later(100, function () { rRoutes(a, 2); });
      }, wait: 3800 },
      { line: pN.at('p2'), say: f('Arun adds up his points with example values: degree, experience, salary, age and Japanese. He has <b>{0}</b>: the 3-year route.', R_SUM), run: function (a) {
        paint(a, R_ALL, 'wj4-ryears wj4-rpts'); rWires(a, 0); rRoutes(a, 2); rPts(a, false);
      }, wait: 4200 },
      { line: pN.at('p3'), say: f('With <b>80 points</b> the route is 1 year. Passing JLPT N1 instead of N2 would take him from {0} to {1}.', R_SUM, R_SUM_N1), run: function (a) {
        paint(a, R_ALL, 'wj4-ryears wj4-rpts wj4-rplan'); rWires(a, 0); rRoutes(a, 3); rPts(a, true);
      }, wait: 4400 },
      { line: pN.at('p4'), say: 'Points are not enough. Immigration also checks that <b>taxes, pension and insurance</b> were paid on time. A missed payment can sink an application.', run: function (a) {
        paint(a, R_ALL, 'wj4-ryears wj4-rpts wj4-rcond'); rWires(a, 0); rRoutes(a, 3); rPts(a, true);
      }, wait: 4200 },
      { line: pN.at('h4', 't1'), say: 'Choose a direction you can explain, keep your payment record clean, and read the <b>official rules</b> before you apply: they change.', run: function (a) {
        paint(a, R_ALL, 'wj4-ryears wj4-rpts wj4-rplan wj4-rmoral'); rWires(a, 0); rRoutes(a, 3); rPts(a, true);
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'wij-first-90-days': {
      facts: [
        ['住民登録', 'Address registration at city hall within 14 days of moving in'],
        ['マイナンバー', 'My Number: a 12-digit number for tax and social security, sent by post'],
        ['1on1', 'A regular one-to-one meeting with your manager'],
        ['試用期間', 'Probation period, often ending with a review'],
        ['JLPT', 'Japanese-Language Proficiency Test, held in July and December']
      ],
      pitfalls: [
        'Starting with a big task to impress, and finishing it late.',
        'Staying quiet in the first weeks instead of asking who decides what.',
        'Leaving paperwork until it blocks salary payment or insurance.'
      ],
      uses: [
        'A one-page 30-60-90 plan shared with your manager.',
        'A checklist of admin tasks with their deadlines.'
      ],
      interview: [
        { q: 'What would you do in your first month on a Japanese team?', a: 'Finish the admin, meet everyone and learn who decides what, read the docs and minutes, and deliver one small task well with daily reports.' }
      ]
    },
    'wij-incident-report': {
      facts: [
        ['第一報', 'First report: what happened, what we are doing, when the next update is'],
        ['障害報告書', 'Incident report with a fixed structure'],
        ['暫定対応', 'Quick fix that restores service'],
        ['恒久対策', 'Permanent fix of the cause'],
        ['再発防止策', 'Changes to the process so it does not happen again']
      ],
      pitfalls: [
        'Waiting for the cause before telling the client anything.',
        'Stopping the analysis at a person’s mistake.',
        'A prevention plan that only says “be more careful”.'
      ],
      uses: [
        'A template for the first report with the next update time.',
        'Asking “why?” until you reach a process you can change.'
      ],
      interview: [
        { q: 'What goes into a Japanese incident report?', a: 'When it happened, the impact, the root cause, the quick fix, the permanent fix and the prevention measures, with times and numbers.' }
      ]
    },
    'wij-career-paths': {
      facts: [
        ['永住許可', 'Permanent residence permission; no time limit on stay, no limit on activities'],
        ['10 years', 'Usual residence guideline, including 5 years in work or resident status'],
        ['高度専門職ポイント', 'Highly Skilled Professional points: 70+ or 80+ open shorter routes'],
        ['Payment record', 'Taxes, pension and health insurance paid on time are checked'],
        ['専門職コース', 'Specialist track offered by some companies next to management']
      ],
      pitfalls: [
        'Treating example points as the official table.',
        'Missing pension or tax payments in the years before applying.',
        'Going freelance without checking that the work fits your status.'
      ],
      uses: [
        'A yearly check of your points and payment record.',
        'Asking your manager which tracks the company offers.'
      ],
      interview: [
        { q: 'Where do you see yourself in five years?', a: 'Name a direction (specialist or manager), the skills you are building toward it, and how your current role helps; keep it tied to the company.' }
      ]
    }
  });
})();
