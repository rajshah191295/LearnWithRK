/* Education & EdTech track: Real-world lessons (level 'pro').
 * The Japan education market and its yearly rhythm, a client case (a city-wide learning platform rollout),
 * and an incident (a mock exam where 4,800 students log in at once).
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * People, companies, cities and figures are fictional examples. Japan facts are structural, as of 2026.
 * CSS: realworld.css (ids tedtech-p*); shared kit classes come from core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="tedtech-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tedtech-moral hidden' }); };
  var kpi = function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); };
  var jp = function (j, r, e) { return '<span class="tedtech-jp">' + j + '</span> <span class="tedtech-ro">' + r + '</span>' + (e ? ' <span class="tedtech-en">· ' + e + '</span>' : ''); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('edtech ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. The Japan education market ======================= */
  var jm = notes('japan-edtech-market', [
    ['h1', '# The Japan education market: a year in the life'],
    ['y1', 'School year: April to March, three terms'],
    ['y2', 'Public budget year: also April to March'],
    ['b1', ''],
    ['h2', '# Selling to a board of education'],
    ['p1', 'Summer to autumn: budget requests'],
    ['p2', 'Winter: council approves, tender opens'],
    ['p3', 'Spring break: set up before April'],
    ['b2', ''],
    ['h3', '# Structural facts'],
    ['g1', 'GIGA School: one device per student'],
    ['g2', 'Devices from 2020–21 are now being replaced'],
    ['g3', 'Digital English textbooks, grade 5 to junior high, from 2024'],
    ['g4', 'Juku and exam prep: parents pay; fewer children each year'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Plan sales a year ahead of the April start']
  ]);
  var JM_M = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
  /* bands: [id suffix, label, from month index, to month index (inclusive), row, tone] */
  var JM_B = [
    ['t1', 'Term 1', 0, 3, 0, 'blue'], ['t2', 'Term 2', 5, 8, 0, 'blue'], ['t3', 'Term 3', 9, 11, 0, 'blue'],
    ['hol', 'Summer break', 4, 4, 0, 'gray'],
    ['req', 'Budget request', 3, 7, 1, 'amber'], ['dec', 'Budget vote', 10, 11, 1, 'amber'],
    ['ten', 'Tender, contract', 10, 11, 2, 'purple'], ['set', 'Set-up', 11, 11, 3, 'green'],
    ['exm', 'Entrance exams', 9, 10, 3, 'red']
  ];
  var JM_X = function (m) { return 110 + m * 40; }, JM_Y = function (r) { return 70 + r * 46; };
  if (JM_M.length !== 12 || JM_X(12) !== 590) throw new Error('japan-edtech-market: data');
  var JM_BID = {}; JM_B.forEach(function (b) { JM_BID[b[0]] = 'tedtech-p1-b' + b[0]; });
  var JM_MID = ids('tedtech-p1-m', 12), JM_RL = ids('tedtech-p1-r', 4);
  var JM_RT = ['School year', 'City budget', 'Purchasing', 'Key dates'];
  /* fictional city for the cycle */
  var JM_C = { schools: 30, students: 12000, life: 5, bought: 2020 };
  var JM_NEXT = JM_C.bought + JM_C.life;
  if (JM_NEXT !== 2025) throw new Error('japan-edtech-market: city');
  var JM_ALL = JM_MID.concat(JM_RL, JM_B.map(function (b) { return JM_BID[b[0]]; }), ['tedtech-p1-now', 'tedtech-p1-side', 'tedtech-p1-moral']);
  var JM_AX = JM_MID.join(' ') + ' ' + JM_RL.join(' ');
  var jmB = function (keys) { return keys.split(' ').map(function (k) { return JM_BID[k]; }).join(' '); };
  var jmSide = function (a, html) { a.text('tedtech-p1-side', html); };
  var jmHot = function (a, keys) { mark(a, JM_B.map(function (b) { return JM_BID[b[0]]; }), keys ? keys.split(' ').map(function (k) { return JM_BID[k]; }) : [], 'tedtech-on'); };
  var JM_ALLB = 't1 t2 t3 hol req dec ten set exm';
  S.push({
    level: 'pro', id: 'japan-edtech-market', title: 'The Japan Education Market', pillar: 'Japan market', file: 'japan-market.md',
    tag: 'Japanese schools run on an <b>April to March</b> year, and so do public budgets. Selling to them means planning a year ahead.',
    code: jm.code,
    html:
      JM_M.map(function (m, k) { return I(JM_MID[k], JM_X(k), 36, m, { w: 40, cls: 'tedtech-hdr tedtech-c hidden' }); }).join('') +
      JM_RT.map(function (t, r) { return I(JM_RL[r], 10, JM_Y(r) + 4, t, { w: 94, h: 32, cls: 'tedtech-blab hidden' }); }).join('') +
      JM_B.map(function (b) {
        return I(JM_BID[b[0]], JM_X(b[2]) + 1, JM_Y(b[4]), b[1], { w: (b[3] - b[2] + 1) * 40 - 2, h: 38, cls: 'tedtech-cell tedtech-p1-band ' + b[5] + ' hidden' });
      }).join('') +
      I('tedtech-p1-now', 110, 260, '', { w: 480, cls: 'tedtech-tag gray hidden' }) +
      I('tedtech-p1-side', 604, 30, '', { w: 186, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-p1-moral', 0, 404, 800, 'Plan sales a year ahead of the April start'),
    steps: [
      { line: jm.at('h1', 'y1'), say: 'The Japanese school year starts in <b>April</b> and ends in <b>March</b>, in three terms with a long summer break.', run: function (a) {
        jmHot(a, 't1 t2 t3');
        jmSide(a, hd('School year') + li(jp('学期', 'gakki', 'term')) + li('Graduation in March, entrance ceremonies in April.'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB('t1 t2 t3 hol') + ' tedtech-p1-side');
      }, wait: 3800 },
      { line: jm.at('y2'), say: 'The public <b>budget year</b> also runs April to March. Money for next April must be requested months before.', run: function (a) {
        jmHot(a, '');
        jmSide(a, hd('Budget year') + li(jp('年度', 'nendo', 'fiscal year')) + li('Unspent money usually cannot roll over, so purchases bunch up near March.'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB('t1 t2 t3 hol') + ' tedtech-p1-side');
      }, wait: 3800 },
      { line: jm.at('h2', 'p1'), say: 'From <b>summer to autumn</b> the board of education writes its budget request. A vendor must be known, with a price, by then.', run: function (a) {
        jmHot(a, 'req');
        jmSide(a, hd('Budget request') + li('Demo, pilot and quote before summer.') + li('No quote in the request: no money next year.', 'tedtech-bad'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB('t1 t2 t3 hol req') + ' tedtech-p1-side');
      }, wait: 4000 },
      { line: jm.at('p2'), say: 'In <b>winter</b> the city council approves the budget and the board runs a <b>tender</b> or another procurement process.', run: function (a) {
        jmHot(a, 'dec ten');
        jmSide(a, hd('Procurement') + li(jp('入札', 'nyuusatsu', 'tender')) + li('Specs often list required standards, security rules and support.'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB('t1 t2 t3 hol req dec ten') + ' tedtech-p1-side');
      }, wait: 4000 },
      { line: jm.at('p3'), say: 'Set-up happens in the short <b>spring break</b>: accounts, rosters, training, all before the first April lesson.', run: function (a) {
        jmHot(a, 'set exm');
        jmSide(a, hd('Spring break') + li('A few weeks for accounts, devices and teacher training.') + li('Avoid changes during entrance exams in January and February.'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-side');
      }, wait: 4000 },
      { line: jm.at('h3', 'g1'), say: 'Under the <b>GIGA School</b> program, public elementary and junior high schools gave one device to every student, mostly in 2020 and 2021.', run: function (a) {
        jmHot(a, '');
        a.text('tedtech-p1-now', f('Example city: {0} schools, {1} student devices bought in {2}', JM_C.schools, num(JM_C.students), JM_C.bought));
        jmSide(a, hd('GIGA School') + li('One device per student plus school networks.') + li('Planned from 2019, sped up in 2020 when schools closed.') + li('Made the LMS and learning apps part of daily school life.'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-now tedtech-p1-side');
      }, wait: 4400 },
      { line: jm.at('g2'), say: f('Devices last about <b>{0} years</b>, so the first wave is being replaced from the mid-2020s. Replacement brings new tenders for software too.', JM_C.life), run: function (a) {
        jmHot(a, 'ten');
        a.text('tedtech-p1-now', f('Bought {0} + about {1} years = replacement from about {2}', JM_C.bought, JM_C.life, JM_NEXT));
        jmSide(a, hd('Replacement cycle') + li('A window to switch platforms, or to lose a customer.') + li('Boards compare total cost: devices, licences, support, training.'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-now tedtech-p1-side');
      }, wait: 4400 },
      { line: jm.at('g3', 'g4'), say: 'Digital textbooks are growing: digital <b>English</b> textbooks reached grade 5 to junior high from 2024. Outside school, families pay for <b>juku</b>, in a market with fewer children each year.', run: function (a) {
        jmHot(a, 'exm');
        a.text('tedtech-p1-now', 'Juku demand peaks before entrance exams');
        jmSide(a, hd('Other segments') + li(jp('デジタル教科書', 'dejitaru kyoukasho', 'digital textbook'))  + li(jp('学習塾', 'gakushuu juku', 'cram school')) + li('Fewer children: juku and universities compete harder for each student.'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-now tedtech-p1-side');
      }, wait: 4600 },
      { line: jm.at('h4', 't1'), say: 'Work backwards from April: pilot in spring, quote by summer, tender in winter, set up in spring break. Miss a step and you wait a year.', run: function (a) {
        jmHot(a, 'req ten set');
        a.text('tedtech-p1-now', 'Pilot → quote → budget → tender → set-up → April');
        jmSide(a, hd('Sales plan') + li('Spring: pilot in a few schools.') + li('Summer: quote in the budget request.') + li('Winter: tender.') + li('March: set-up.'));
        paint(a, JM_ALL, JM_AX + ' ' + jmB(JM_ALLB) + ' tedtech-p1-now tedtech-p1-side tedtech-p1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Client case: city-wide platform rollout ======================= */
  var rc = notes('platform-rollout-case', [
    ['h1', '# Case: rolling out a learning platform in Kawanami City'],
    ['c1', '24 schools, about 9,600 students'],
    ['b1', ''],
    ['h2', '# Plan in waves'],
    ['w1', 'Pilot: 3 schools, then 9, then 12'],
    ['w2', 'Gate: fix problems before the next wave'],
    ['b2', ''],
    ['h3', '# What went wrong in the pilot'],
    ['i1', 'Roster sync: student IDs did not match'],
    ['i2', 'Wi-Fi slowed when 40 classes logged in at 9:00'],
    ['i3', 'Teacher adoption only 40%'],
    ['b3', ''],
    ['h4', '# Fixes'],
    ['f1', 'One student ID, nightly sync, error report'],
    ['f2', 'Network upgrade and staggered logins'],
    ['f3', 'A champion teacher in every school'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Pilot small, fix, then scale']
  ]);
  var RC_W = [['Pilot', 3, 'Apr–Jun'], ['Wave 2', 9, 'Sep–Oct'], ['Wave 3', 12, 'Jan–Feb']];
  var RC_STU = 400, RC_SCH = sum(RC_W.map(function (w) { return w[1]; })), RC_TOT = RC_SCH * RC_STU;
  /* teacher adoption % per wave, after the wave's training */
  var RC_AD = [40, 68, 74], RC_TGT = 60;
  /* roster errors per 1,000 students: pilot before fix, after fix */
  var RC_ERR = [38, 2];
  if (RC_SCH !== 24 || RC_TOT !== 9600 || RC_AD.length !== RC_W.length || RC_AD[0] >= RC_TGT || RC_AD[1] < RC_TGT) throw new Error('platform-rollout-case: data');
  var RC_X = function (k) { return 20 + k * 170; };
  var RC_WI = ids('tedtech-p2-w', 3), RC_A = ids('tedtech-p2-a', 3), RC_AL = ids('tedtech-p2-al', 3), RC_G = ids('tedtech-p2-g', 2);
  var RC_IS = ids('tedtech-p2-i', 3);
  var RC_ISS = [['Roster IDs mismatch', 'red'], ['Wi-Fi slow at 9:00', 'red'], ['Teacher adoption 40%', 'red']];
  var RC_FIX = ['One ID, nightly sync', 'Upgrade, stagger logins', 'Champion teachers'];
  var RC_ALL = RC_WI.concat(RC_A, RC_AL, RC_G, RC_IS, ['tedtech-p2-tl', 'tedtech-p2-ax', 'tedtech-p2-side', 'tedtech-p2-moral']);
  var RC_BH = 110, RC_BASE = 310;
  var rcWaves = function (n) { return RC_WI.slice(0, n).concat(RC_G.slice(0, Math.max(0, n - 1))).join(' '); };
  var rcBars = function (n) { var on = ['tedtech-p2-tl', 'tedtech-p2-ax']; for (var k = 0; k < n; k++) on.push(RC_A[k], RC_AL[k]); return on.join(' '); };
  /* issues: state per issue: '' hidden, 'bad', 'fixed' */
  var rcIssues = function (a, st) {
    var on = [];
    RC_ISS.forEach(function (r, k) {
      if (!st[k]) return;
      on.push(RC_IS[k]);
      a.text(RC_IS[k], st[k] === 'fixed' ? '✓ ' + RC_FIX[k] : r[0]);
      tone(a, RC_IS[k], st[k] === 'fixed' ? 'green' : 'red');
    });
    return on.join(' ');
  };
  var rcSide = function (a, html) { a.text('tedtech-p2-side', html); };
  S.push({
    level: 'pro', id: 'platform-rollout-case', title: 'Case: A City-Wide Platform Rollout', pillar: 'Client project', file: 'rollout-case.md',
    tag: 'A board of education rolls out a learning platform to <b>24 schools</b>. A small pilot finds the problems while they are still cheap to fix.',
    code: rc.code,
    html: svg(RC_G.map(function (id, k) { var x = RC_X(k) + 150; return wire(id, 'M ' + x + ' 64 L ' + (x + 18) + ' 64', {}); }).join('')) +
      RC_W.map(function (w, k) {
        return I(RC_WI[k], RC_X(k), 30, '<b>' + w[0] + '</b><small>' + f('{0} schools · {1}', w[1], w[2]) + '</small>', { w: 150, h: 66, cls: 'tedtech-box ' + (k ? 'purple' : 'amber') + ' hidden' });
      }).join('') +
      RC_ISS.map(function (r, k) { return I(RC_IS[k], 20, 112 + k * 40, r[0], { w: 210, h: 32, cls: 'tedtech-cell red hidden' }); }).join('') +
      I('tedtech-p2-tl', 250, 112, f('Teacher adoption by wave (target {0}%)', RC_TGT), { w: 270, cls: 'tedtech-cap hidden' }) +
      I('tedtech-p2-ax', 250, RC_BASE + 2, '', { w: 270, h: 3, cls: 'tedtech-axis hidden' }) +
      RC_AD.map(function (v, k) {
        var h = Math.round(RC_BH * v / 100 * 1.6), x = 270 + k * 84;
        return I(RC_A[k], x, RC_BASE - h, '<span>' + v + '%</span>', { w: 60, h: h, cls: 'tedtech-bar tedtech-vbar ' + (v >= RC_TGT ? 'green' : 'red') + ' hidden' }) +
          I(RC_AL[k], x - 10, RC_BASE + 10, RC_W[k][0], { w: 80, cls: 'tedtech-cap tedtech-c hidden' });
      }).join('') +
      I('tedtech-p2-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-p2-moral', 0, 404, 800, 'Pilot small, fix what breaks, then scale'),
    steps: [
      { line: rc.at('h1', 'c1'), say: f('Kawanami City (fictional) bought a learning platform for <b>{0} schools</b>, about {1} students. You lead the rollout for the vendor.', RC_SCH, num(RC_TOT)), run: function (a) {
        rcSide(a, hd('The brief') + li('LMS with practice tools, SSO and roster sync from the city SIS.') + li('Go live in every school within one school year.') + li('Success: teachers use it weekly; renewal next year.'));
        paint(a, RC_ALL, 'tedtech-p2-side');
      }, wait: 3800 },
      { line: rc.at('h2', 'w1'), say: f('Roll out in <b>waves</b>: a pilot in {0} schools, then {1}, then {2}. Each wave starts after a school holiday, not mid-term.', RC_W[0][1], RC_W[1][1], RC_W[2][1]), run: function (a) {
        rcSide(a, hd('Why waves') + li('Problems hit 3 schools, not 24.') + li('Each wave learns from the last.') + li('Support staff are not flooded on one day.'));
        paint(a, RC_ALL, rcWaves(3) + ' tedtech-p2-side');
      }, wait: 4000 },
      { line: rc.at('w2'), say: 'Between waves sits a <b>gate</b>: the next wave starts only when agreed checks pass, such as roster errors near zero and adoption above target.', run: function (a) {
        rcSide(a, hd('Gate criteria') + li(f('Roster errors below {0} per 1,000 students.', 5)) + li(f('Teacher adoption at least {0}%.', RC_TGT)) + li('No open high-priority issues.'));
        paint(a, RC_ALL, rcWaves(3) + ' tedtech-p2-side');
        a.flash(RC_G.join(' '));
      }, wait: 4000 },
      { line: rc.at('h3', 'i1'), say: f('Pilot, week one: <b>{0} roster errors per 1,000</b> students. The SIS and the platform used different student ID formats.', RC_ERR[0]), run: function (a) {
        rcSide(a, hd('Roster problem') + li('Students missing from classes, duplicates after class changes.', 'tedtech-bad') + li('Teachers fixed lists by hand and lost trust.'));
        paint(a, RC_ALL, rcWaves(1) + ' ' + rcIssues(a, ['bad']) + ' tedtech-p2-side');
      }, wait: 4000 },
      { line: rc.at('i2'), say: 'At <b>9:00</b>, when 40 classes logged in together, the school Wi-Fi slowed to a crawl and lessons lost ten minutes.', run: function (a) {
        rcSide(a, hd('Network problem') + li('Many devices signing in and loading video at the same minute.', 'tedtech-bad') + li('Looks like a platform bug to teachers, but starts in the school network.'));
        paint(a, RC_ALL, rcWaves(1) + ' ' + rcIssues(a, ['bad', 'bad']) + ' tedtech-p2-side');
      }, wait: 4000 },
      { line: rc.at('i3'), say: f('After the pilot term only <b>{0}%</b> of teachers used it weekly, below the {1}% target. The gate stays closed.', RC_AD[0], RC_TGT), run: function (a) {
        rcSide(a, hd('Adoption problem') + li('One two-hour training before April, then nothing.') + li('Teachers were unsure how it fitted their lessons.', 'tedtech-bad'));
        paint(a, RC_ALL, rcWaves(1) + ' ' + rcIssues(a, ['bad', 'bad', 'bad']) + ' ' + rcBars(1) + ' tedtech-p2-side');
      }, wait: 4000 },
      { line: rc.at('h4', 'f1', 'f2'), say: f('Fixes: one student ID with a nightly sync and an error report (errors fell to <b>{0} per 1,000</b>), plus a network upgrade and staggered logins.', RC_ERR[1]), run: function (a) {
        rcSide(a, hd('Technical fixes') + li('The city SIS ID is the only ID; the sync rejects mismatches and reports them.', 'tedtech-ok') + li('Classes log in over five minutes; videos cached at school.', 'tedtech-ok'));
        paint(a, RC_ALL, rcWaves(1) + ' ' + rcIssues(a, ['fixed', 'fixed', 'bad']) + ' ' + rcBars(1) + ' tedtech-p2-side');
      }, wait: 4400 },
      { line: rc.at('f3'), say: f('A <b>champion teacher</b> in each school ran short weekly sessions with ready-made lessons. Wave 2 reached <b>{0}%</b>, wave 3 <b>{1}%</b>.', RC_AD[1], RC_AD[2]), run: function (a) {
        rcSide(a, hd('People fix') + li('Champions: one teacher per school, given time to help peers.', 'tedtech-ok') + li('Lesson templates mapped to the Course of Study.') + li('Adoption reported per school every month.'));
        paint(a, RC_ALL, rcWaves(3) + ' ' + rcIssues(a, ['fixed', 'fixed', 'fixed']) + ' ' + rcBars(3) + ' tedtech-p2-side');
      }, wait: 4400 },
      { line: rc.at('h5', 't1'), say: 'The pilot cost a term but saved the year. Most rollout problems are <b>data, network and people</b>, not features.', run: function (a) {
        rcSide(a, hd('Lessons learned') + li('Agree the student ID first.') + li('Load-test the school network, not only the cloud.') + li('Budget for teacher time, not only licences.'));
        paint(a, RC_ALL, rcWaves(3) + ' ' + rcIssues(a, ['fixed', 'fixed', 'fixed']) + ' ' + rcBars(3) + ' tedtech-p2-side tedtech-p2-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: mock exam login spike ======================= */
  var ex = notes('mock-exam-incident', [
    ['h1', '# Incident: 4,800 students start a mock exam at 10:00'],
    ['b1', ''],
    ['h2', '# What happened'],
    ['a1', 'All students log in within 2 minutes'],
    ['a2', 'Demand 2,400 logins a minute, capacity 1,500'],
    ['a3', 'Queue grows; timers start for some, not others'],
    ['b2', ''],
    ['h3', '# Response'],
    ['r1', 'Pause the clock; one message to all centres'],
    ['r2', 'Extra time for every affected student'],
    ['b3', ''],
    ['h4', '# Prevention'],
    ['p1', 'Stagger starts: 3 groups, 10 minutes apart'],
    ['p2', 'Scale up before the start, load-test at 2×'],
    ['p3', 'Timer starts at first question, not at login'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Exams are planned spikes: plan for them']
  ]);
  var EX = { students: 4800, window: 2, cap: 1500, groups: 3 };
  var EX_DEM = EX.students / EX.window, EX_OVER = EX_DEM - EX.cap, EX_G = EX.students / EX.groups, EX_GDEM = EX_G / EX.window;
  var EX_WAIT = Math.round(EX.students / EX.cap * 10) / 10;
  if (EX_DEM !== 2400 || EX_OVER !== 900 || EX_G !== 1600 || EX_GDEM !== 800 || EX_WAIT !== 3.2 || EX_GDEM > EX.cap) throw new Error('mock-exam-incident: data');
  var EX_SC = 120 / 2400, EX_BASE = 250;
  var EX_ALL = ['tedtech-p3-cap', 'tedtech-p3-capl', 'tedtech-p3-dem', 'tedtech-p3-deml', 'tedtech-p3-ovr', 'tedtech-p3-g0', 'tedtech-p3-g1', 'tedtech-p3-g2', 'tedtech-p3-gl',
    'tedtech-p3-ax', 'tedtech-p3-q', 'tedtech-p3-k0', 'tedtech-p3-k1', 'tedtech-p3-k2', 'tedtech-p3-side', 'tedtech-p3-moral'];
  var EX_AX = 'tedtech-p3-ax tedtech-p3-cap tedtech-p3-capl';
  var EX_KP = 'tedtech-p3-k0 tedtech-p3-k1 tedtech-p3-k2';
  var exSide = function (a, html) { a.text('tedtech-p3-side', html); };
  var exK = function (a, mode) {
    a.text('tedtech-p3-k0', kpi('Students', num(EX.students), f('in {0} minutes', EX.window)));
    a.text('tedtech-p3-k1', mode === 'fix' ? kpi('Logins a minute', num(EX_GDEM), f('per group of {0}', num(EX_G))) : kpi('Logins a minute', num(EX_DEM), f('capacity {0}', num(EX.cap))));
    a.text('tedtech-p3-k2', mode === 'fix' ? kpi('Headroom', num(EX.cap - EX_GDEM), 'logins a minute spare') : kpi('Over capacity', num(EX_OVER), 'logins a minute'));
    tone(a, 'tedtech-p3-k1 tedtech-p3-k2', mode === 'fix' ? 'green' : 'red');
  };
  var ex3 = function (k) { return 230 + k * 92; };
  S.push({
    level: 'pro', id: 'mock-exam-incident', title: 'Incident: Mock Exam Login Spike', pillar: 'Operations', file: 'exam-incident.md',
    tag: 'A juku chain runs an online mock exam for <b>4,800 students</b> at one start time. The login spike is predictable, so the outage was preventable.',
    code: ex.code,
    html:
      I('tedtech-p3-ax', 20, EX_BASE, '', { w: 500, h: 3, cls: 'tedtech-axis hidden' }) +
      I('tedtech-p3-dem', 40, EX_BASE - Math.round(EX_DEM * EX_SC), '<span>' + num(EX_DEM) + '</span>', { w: 120, h: Math.round(EX_DEM * EX_SC), cls: 'tedtech-bar tedtech-vbar red hidden' }) +
      I('tedtech-p3-deml', 30, EX_BASE + 8, 'All at 10:00', { w: 140, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-p3-ovr', 40, EX_BASE - Math.round(EX_DEM * EX_SC) - 30, f('{0} over', num(EX_OVER)), { w: 120, cls: 'tedtech-tag red hidden' }) +
      [0, 1, 2].map(function (k) {
        var h = Math.round(EX_GDEM * EX_SC);
        return I('tedtech-p3-g' + k, ex3(k), EX_BASE - h, '<span>' + num(EX_GDEM) + '</span>', { w: 80, h: h, cls: 'tedtech-bar tedtech-vbar green hidden' });
      }).join('') +
      I('tedtech-p3-gl', 220, EX_BASE + 8, 'Staggered: 10:00 · 10:10 · 10:20', { w: 280, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-p3-cap', 20, EX_BASE - Math.round(EX.cap * EX_SC), '', { w: 500, h: 2, cls: 'tedtech-p3-line hidden' }) +
      I('tedtech-p3-capl', 300, EX_BASE - Math.round(EX.cap * EX_SC) - 22, f('Capacity {0} a minute', num(EX.cap)), { w: 220, cls: 'tedtech-cap hidden' }) +
      I('tedtech-p3-q', 20, 40, f('Queue: the last student waits about {0} minutes', EX_WAIT), { w: 500, cls: 'tedtech-alert hidden' }) +
      I('tedtech-p3-k0', 20, 296, '', { w: 160, cls: 'tedtech-kpi gray hidden' }) +
      I('tedtech-p3-k1', 190, 296, '', { w: 160, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-p3-k2', 360, 296, '', { w: 160, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-p3-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-p3-moral', 0, 404, 800, 'Exams are planned spikes: plan capacity and timing for them'),
    steps: [
      { line: ex.at('h1'), say: f('Midori Juku (fictional) holds its autumn mock exam online. <b>{0} students</b> in {1} centres start at 10:00 sharp.', num(EX.students), 60), run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('The setting') + li('A high-stakes practice test before entrance exams.') + li('Parents and students watch the result closely.') + li('Every centre starts at the same time.'));
        paint(a, EX_ALL, 'tedtech-p3-k0 tedtech-p3-side');
      }, wait: 3800 },
      { line: ex.at('h2', 'a1'), say: f('Nearly everyone logs in within <b>{0} minutes</b>: {1} ÷ {0} = <b>{2} logins a minute</b>.', EX.window, num(EX.students), num(EX_DEM)), run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('Demand') + li('Normal days spread logins over hours.') + li('Exam days pack them into minutes.'));
        paint(a, EX_ALL, 'tedtech-p3-ax tedtech-p3-dem tedtech-p3-deml tedtech-p3-k0 tedtech-p3-k1 tedtech-p3-side');
      }, wait: 4000 },
      { line: ex.at('a2'), say: f('The login service handles <b>{0} a minute</b>. Demand is {1} over capacity.', num(EX.cap), num(EX_OVER)), run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('Capacity') + li('Sized for a normal weekday peak.') + li('Nobody load-tested the exam start.', 'tedtech-bad'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-dem tedtech-p3-deml tedtech-p3-ovr ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4000 },
      { line: ex.at('a3'), say: f('Requests queue up; at {0} a minute the last student waits about <b>{1} minutes</b>. Worse, each exam timer started at login, so some students lost time.', num(EX.cap), EX_WAIT), run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('Impact') + li('Some students start late; some time out and retry, adding load.', 'tedtech-bad') + li('Timers differ between students: the test is no longer fair.', 'tedtech-bad'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-dem tedtech-p3-deml tedtech-p3-ovr tedtech-p3-q ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4400 },
      { line: ex.at('h3', 'r1'), say: 'The incident lead <b>pauses the exam clock</b> for everyone and sends one clear message to all centres: wait, do not refresh.', run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('First minutes') + li('One incident lead, one channel to centres.') + li('Stop retries: "Please wait, do not refresh."') + li('Protect fairness before speed.'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-dem tedtech-p3-deml tedtech-p3-ovr tedtech-p3-q ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4000 },
      { line: ex.at('r2'), say: 'Every affected student gets <b>extra time</b>, and results are marked so teachers know the conditions. Parents get an honest note the same day.', run: function (a) {
        exK(a, 'bad');
        exSide(a, hd('Recovery') + li('Extra time based on each student\'s actual start.') + li('A note to families: what happened, what we did, what changes.') + li('Blameless postmortem within a week.'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-dem tedtech-p3-deml tedtech-p3-ovr ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4000 },
      { line: ex.at('h4', 'p1'), say: f('Prevention 1: <b>stagger</b> the start in {0} groups of {1}, ten minutes apart. Each group needs {2} logins a minute, well under capacity.', EX.groups, num(EX_G), num(EX_GDEM)), run: function (a) {
        exK(a, 'fix');
        exSide(a, hd('Stagger') + li('Same exam, three start times by centre.') + li('Different question order or forms if content must stay secret.'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-g0 tedtech-p3-g1 tedtech-p3-g2 tedtech-p3-gl ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4400 },
      { line: ex.at('p2', 'p3'), say: 'Prevention 2: <b>scale up</b> before the start and load-test at twice the expected peak. Prevention 3: start each timer at the <b>first question</b>, not at login.', run: function (a) {
        exK(a, 'fix');
        exSide(a, hd('Capacity and fairness') + li('Exam calendar shared with the ops team.') + li('Load test at 2× peak a week before.', 'tedtech-ok') + li('Timer per student, from the first question.', 'tedtech-ok'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-g0 tedtech-p3-g1 tedtech-p3-g2 tedtech-p3-gl ' + EX_KP + ' tedtech-p3-side');
      }, wait: 4400 },
      { line: ex.at('h5', 't1'), say: 'In education, peaks are on the <b>calendar</b>: exam starts, term starts, report-card weeks. Plan for them like a shop plans for a sale.', run: function (a) {
        exK(a, 'fix');
        exSide(a, hd('Known peaks') + li('Exam and quiz start times.') + li('First school day of April.') + li('Grade deadlines at term end.'));
        paint(a, EX_ALL, EX_AX + ' tedtech-p3-g0 tedtech-p3-g1 tedtech-p3-g2 tedtech-p3-gl ' + EX_KP + ' tedtech-p3-side tedtech-p3-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-edtech-market': {
      facts: [['年度 nendo', 'The fiscal year, April to March, used by schools and public budgets'], ['教育委員会 kyouiku iinkai', 'Board of education: buys systems for public schools'],
        ['GIGA School program', 'National program giving one device per student in public elementary and junior high schools, mostly delivered in 2020–21'],
        ['入札 nyuusatsu', 'Tender: a formal, rule-based purchase process']],
      pitfalls: ['Starting sales talks in winter and missing the budget request.', 'Planning a big change during entrance exams or the first week of April.', 'Ignoring total cost: training and support matter to boards as much as licence price.'],
      uses: ['Building a yearly sales and implementation calendar for the public school segment.', 'Planning product releases around school holidays.'],
      interview: [{ q: 'When should an EdTech vendor start talking to a board of education for an April launch?', a: 'About a year ahead: a pilot or demo in spring, a quote included in the budget request in summer or autumn, procurement in winter, and set-up during the spring break.' }]
    },
    'platform-rollout-case': {
      facts: [['Wave rollout', 'Going live in groups of sites, learning from each before the next'], ['Gate', 'Agreed criteria that must pass before the next wave starts'],
        ['Champion', 'A local user given time to help peers adopt the tool'], ['Roster error rate', 'Wrong or missing class records per 1,000 students']],
      pitfalls: ['Going live everywhere on the first day of April.', 'A single training session and no follow-up.', 'Blaming the platform for problems in the school network or the SIS data.'],
      uses: ['Planning a rollout for a city, a university or a juku chain.', 'Writing a pilot report with go / no-go criteria.'],
      interview: [{ q: 'Teacher adoption after a pilot is 40% against a 60% target. What do you do?', a: 'Keep the gate closed, find out why (training, time, fit with lessons, technical friction), fix those, for example with champion teachers and ready-made lessons, and measure adoption per school before opening the next wave.' }]
    },
    'mock-exam-incident': {
      facts: [['Capacity', 'The most requests a service can handle in a period without slowing down'], ['Staggered start', 'Spreading start times so demand stays below capacity'],
        ['Load test', 'Simulating expected peak traffic, often at 2× or more, before the real event'], ['Blameless postmortem', 'A review that finds causes in systems and processes, not people']],
      pitfalls: ['Sizing for normal days and ignoring calendar peaks.', 'Starting the exam timer at login, so queues steal test time.', 'Letting clients retry aggressively, which adds load during the outage.'],
      uses: ['Running online exams, quizzes and enrolment days.', 'Writing an exam-day runbook with an incident lead and a message template.'],
      interview: [{ q: '4,800 students log in within 2 minutes and the service handles 1,500 logins a minute. What would you change?', a: 'Demand is 2,400 a minute, 900 over capacity. Stagger starts (3 groups of 1,600 is 800 a minute each), scale up before the start, load-test at twice the peak, and start each student\'s timer at the first question so any queue does not cost test time.' }]
    }
  });
})();
