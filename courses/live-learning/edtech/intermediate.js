/* Education & EdTech track: Intermediate lessons (level 'mid').
 * Core processes, systems, data and KPIs: the school systems map (the track's sample architecture diagram),
 * reading test results with item analysis, and the KPIs that show whether an EdTech product works.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * People, companies and figures are fictional examples. Standards named (LTI, OneRoster, xAPI, Caliper) are real.
 * CSS: intermediate.css (ids tedtech-m*); shared kit classes come from core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="tedtech-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tedtech-moral hidden' }); };
  var kpi = function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); };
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
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var bar = function (w, t, v) { return '<div class="tedtech-bar ' + t + '" style="position:relative;width:' + Math.max(46, w) + 'px;height:20px;margin-top:3px"><span>' + v + '</span></div>'; };

  var S = [];

  /* ======================= 1. The school systems map ======================= */
  var sm = notes('edu-systems-map', [
    ['h1', '# The school systems map'],
    ['s1', 'SIS: who is enrolled, classes, guardians'],
    ['s2', 'Identity: one account, single sign-on (SSO)'],
    ['s3', 'Rosters flow from the SIS to the LMS (OneRoster)'],
    ['s4', 'LMS: courses, assignments, gradebook'],
    ['b1', ''],
    ['h2', '# Plugging in tools'],
    ['t1', 'LTI: launch a tool from inside the LMS'],
    ['t2', 'Scores flow back to the gradebook'],
    ['b2', ''],
    ['h3', '# Data'],
    ['d1', 'Learning events: xAPI or Caliper'],
    ['d2', 'The warehouse joins data by student ID'],
    ['d3', 'Dashboards for teachers and leaders'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', 'Integrate through standards,'],
    ['k2', 'or teachers copy data by hand']
  ]);
  /* [key, title, subtitle, x, y, w, h, tone] */
  var SM = [
    ['sis', 'SIS', 'Student information system', 20, 150, 170, 80, 'blue'],
    ['lms', 'LMS', 'Learning management system', 300, 150, 200, 80, 'purple'],
    ['idp', 'Identity (SSO)', 'One account per person', 300, 26, 200, 66, 'gray'],
    ['tool', 'Practice tool', 'Added as an LTI tool', 610, 150, 170, 80, 'amber'],
    ['dw', 'Data warehouse', 'Joined by student ID', 300, 262, 200, 60, 'green'],
    ['dash', 'Dashboards', 'Teachers, principals', 610, 262, 170, 60, 'green']
  ];
  if (SM.length !== 6) throw new Error('edu-systems-map: data');
  var SMB = {}; SM.forEach(function (r) { SMB[r[0]] = 'tedtech-m1-' + r[0]; });
  var SM_W = { ros: 'tedtech-m1-wros', sso: 'tedtech-m1-wsso', sso2: 'tedtech-m1-wsso2', sso3: 'tedtech-m1-wsso3', lti: 'tedtech-m1-wlti', ags: 'tedtech-m1-wags',
    ev: 'tedtech-m1-wev', sdw: 'tedtech-m1-wsdw', dash: 'tedtech-m1-wdash' };
  var SM_WALL = Object.keys(SM_W).map(function (k) { return SM_W[k]; });
  var SM_L = ['tedtech-m1-lros', 'tedtech-m1-lsso', 'tedtech-m1-llti', 'tedtech-m1-lags', 'tedtech-m1-lev'];
  var SM_BOX = SM.map(function (r) { return SMB[r[0]]; });
  var SM_ALL = SM_BOX.concat(SM_L, ['tedtech-m1-note', 'tedtech-m1-moral']);
  var smB = function (keys) { return keys.split(' ').map(function (k) { return SMB[k]; }).join(' '); };
  var smW = function (keys) { return keys ? keys.split(' ').map(function (k) { return SM_W[k]; }).join(' ') : ''; };
  var smStep = function (line, say, boxes, wk, labels, hot, h, t, extra) {
    return { line: line, say: say, run: function (a) {
      a.text('tedtech-m1-note', hd(h) + li(t));
      mark(a, SM_BOX, hot ? [SMB[hot]] : [], 'tedtech-on');
      paint(a, SM_ALL, smB(boxes) + ' ' + labels + ' tedtech-m1-note' + (extra ? ' ' + extra : ''));
      wires(a, SM_WALL, smW(wk));
    }, wait: 4000 };
  };
  S.push({
    level: 'mid', id: 'edu-systems-map', title: 'The School Systems Map', pillar: 'Systems', file: 'systems-map.md',
    tag: 'A school runs on a few connected systems. Open <b>standards</b> move rosters, logins, scores and learning events between them.',
    code: sm.code,
    html: svg(
        wire(SM_W.ros, 'M 190 190 L 298 190', {}) +
        wire(SM_W.sso, 'M 400 92 L 400 148', {}) +
        wire(SM_W.sso3, 'M 300 59 L 105 59 L 105 148', {}) +
        wire(SM_W.sso2, 'M 500 59 L 695 59 L 695 148', {}) +
        wire(SM_W.lti, 'M 500 176 L 608 176', {}) +
        wire(SM_W.ags, 'M 610 206 L 502 206', {}) +
        wire(SM_W.ev, 'M 400 230 L 400 260', {}) +
        wire(SM_W.sdw, 'M 105 230 L 105 292 L 298 292', {}) +
        wire(SM_W.dash, 'M 500 292 L 608 292', {})) +
      SM.map(function (r) {
        return I(SMB[r[0]], r[3], r[4], '<b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: r[5], h: r[6], cls: 'tedtech-box ' + r[7] + ' hidden' });
      }).join('') +
      I('tedtech-m1-lros', 194, 160, 'Rosters', { w: 100, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-m1-lsso', 408, 106, 'Sign-on', { w: 90, cls: 'tedtech-cap hidden' }) +
      I('tedtech-m1-llti', 504, 150, 'Launch', { w: 102, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-m1-lags', 504, 212, 'Scores', { w: 102, cls: 'tedtech-cap tedtech-c hidden' }) +
      I('tedtech-m1-lev', 408, 236, 'Events', { w: 90, cls: 'tedtech-cap hidden' }) +
      I('tedtech-m1-note', 20, 328, '', { w: 760, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-m1-moral', 0, 410, 800, 'Integrate through standards, or teachers copy data by hand'),
    steps: [
      smStep(sm.at('h1', 's1'), 'Start with the <b>SIS</b> (student information system): the official record of who is enrolled, in which class, and who their guardians are.',
        'sis', '', '', 'sis', 'Student information system', 'Enrolment, classes, timetable, attendance, guardians\' contacts. Japanese schools use a school-affairs system (校務支援システム) for this role.'),
      smStep(sm.at('s4'), 'The <b>LMS</b> is where teaching happens online: course pages, assignments, submissions and the gradebook.',
        'sis lms', '', '', 'lms', 'Learning management system', 'Teachers post work, students hand it in, grades are recorded. Most other learning tools connect to it.'),
      smStep(sm.at('s3'), 'Classes should not be typed in twice. The SIS sends <b>rosters</b> (classes, students, teachers) to the LMS, often with the <b>OneRoster</b> standard.',
        'sis lms', 'ros', 'tedtech-m1-lros', 'lms', 'Roster sync', 'When a student changes class in the SIS, the LMS updates by itself. A broken sync is the most common cause of "my class is missing".'),
      smStep(sm.at('s2'), 'An <b>identity</b> service gives each person one account. With single sign-on (SSO), one login opens every system.',
        'sis lms idp', 'ros sso sso3', 'tedtech-m1-lros tedtech-m1-lsso', 'idp', 'Single sign-on', 'Fewer passwords for young students, and one place to switch an account off when someone leaves. SSO commonly uses SAML or OpenID Connect.'),
      smStep(sm.at('h2', 't1'), 'A teacher adds a <b>practice tool</b> inside the LMS with <b>LTI</b> (Learning Tools Interoperability). Students click a link and the tool opens, already signed in.',
        'sis lms idp tool', 'ros sso sso3 sso2 lti', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti', 'tool', 'LTI launch', 'The LMS tells the tool who the user is, their role and their course. No second account, no class list to upload.'),
      smStep(sm.at('t2'), 'When the student finishes, the tool sends the <b>score back</b> to the LMS gradebook, so the teacher sees one list of grades.',
        'sis lms idp tool', 'ros sso sso3 sso2 lti ags', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti tedtech-m1-lags', 'lms', 'Grade passback', 'LTI Advantage includes a grade service for this. Without it, teachers copy scores by hand.'),
      smStep(sm.at('h3', 'd1'), 'Every click can become a <b>learning event</b> ("Aoi completed quiz 3"). Standards such as <b>xAPI</b> and <b>Caliper</b> give events one shape.',
        'sis lms idp tool dw', 'ros sso sso3 sso2 lti ags ev sdw', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti tedtech-m1-lags tedtech-m1-lev', 'dw', 'Learning events', 'An event says who did what, to which item, when, with what result. The warehouse also copies SIS data such as class and grade.'),
      smStep(sm.at('d2', 'd3'), 'The warehouse joins it all by <b>student ID</b> and feeds <b>dashboards</b>: who is stuck, which class needs help, which tool is used.',
        'sis lms idp tool dw dash', 'ros sso sso3 sso2 lti ags ev sdw dash', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti tedtech-m1-lags tedtech-m1-lev', 'dash', 'One ID everywhere', 'If the SIS, LMS and tools use different IDs for the same student, nothing joins. Agree on the ID before building any dashboard.'),
      smStep(sm.at('h4', 'k1', 'k2'), 'Every arrow here is a <b>standard</b> or a manual chore. When choosing a product, ask which standards it supports before you ask about features.',
        'sis lms idp tool dw dash', 'ros sso sso3 sso2 lti ags ev sdw dash', 'tedtech-m1-lros tedtech-m1-lsso tedtech-m1-llti tedtech-m1-lags tedtech-m1-lev', '', 'Buying checklist', 'Rosters from the SIS? Single sign-on? LTI launch and grade passback? Event export? Data deleted when the contract ends?', 'tedtech-m1-moral')
    ]
  });

  /* ======================= 2. Item analysis ======================= */
  var ia = notes('item-analysis', [
    ['h1', '# Reading test results: item analysis'],
    ['l1', 'Quiz of 5 questions, 40 students'],
    ['b1', ''],
    ['h2', '# Difficulty (p)'],
    ['p1', 'p = students correct ÷ students'],
    ['p2', 'Most useful between about 0.3 and 0.8'],
    ['b2', ''],
    ['h3', '# Discrimination (D)'],
    ['d1', 'Rank by total; take the top 10 and bottom 10'],
    ['d2', 'D = top share correct − bottom share correct'],
    ['d3', 'Rule of thumb: 0.3+ good, under 0.2 review'],
    ['b3', ''],
    ['h4', '# Act on it'],
    ['f1', 'Negative D: check the answer key'],
    ['f2', 'Look at which wrong option strong students chose'],
    ['f3', 'Weak items: rewrite; hard but fair: re-teach'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['k1', 'Data grades the test, not only the students']
  ]);
  /* [item, correct of 40, correct in top 10, correct in bottom 10] */
  var IA_N = 40, IA_G = 10;
  var IA = [['Q1', 36, 10, 8], ['Q2', 26, 9, 3], ['Q3', 18, 8, 2], ['Q4', 8, 1, 3], ['Q5', 22, 6, 5]];
  var IA_P = IA.map(function (r) { return r[1] / IA_N; });
  var IA_D = IA.map(function (r) { return Math.round((r[2] - r[3]) / IA_G * 100) / 100; });
  /* Q4 options: key A; [option, all 40, top 10] */
  var IA_Q4 = [['A (key)', 8, 1], ['B', 6, 0], ['C', 22, 8], ['D', 4, 1]];
  var q4all = IA_Q4.reduce(function (s, r) { return s + r[1]; }, 0), q4top = IA_Q4.reduce(function (s, r) { return s + r[2]; }, 0);
  if (IA_P.join() !== '0.9,0.65,0.45,0.2,0.55' || IA_D.join() !== '0.2,0.6,0.6,-0.2,0.1' || q4all !== IA_N || q4top !== IA_G ||
    IA_Q4[0][1] !== IA[3][1] || IA_Q4[0][2] !== IA[3][2]) throw new Error('item-analysis: data');
  IA.forEach(function (r) { if (r[2] > IA_G || r[3] > IA_G || r[2] + r[3] > r[1]) throw new Error('item-analysis: group data'); });
  var IA_Y = function (k) { return 66 + k * 50; };
  var IA_BW = 190;
  var IA_I = ids('tedtech-m2-i', 5), IA_PB = ids('tedtech-m2-p', 5), IA_T = ids('tedtech-m2-t', 5), IA_B = ids('tedtech-m2-b', 5), IA_DD = ids('tedtech-m2-d', 5);
  var IA_H = ids('tedtech-m2-h', 5);
  var IA_ALL = IA_I.concat(IA_PB, IA_T, IA_B, IA_DD, IA_H, ['tedtech-m2-band', 'tedtech-m2-rule', 'tedtech-m2-flag', 'tedtech-m2-side', 'tedtech-m2-moral']);
  var pTone = function (p) { return p >= 0.3 && p <= 0.8 ? 'green' : 'amber'; };
  var dTone = function (d) { return d < 0 ? 'red' : d < 0.2 ? 'amber' : d < 0.3 ? 'gray' : 'green'; };
  var fmt = function (v) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(2); };
  /* paints the table: cols = how many columns are visible (1 items, 2 +p, 3 +groups, 4 +D); tones on/off */
  var iaTable = function (a, cols, tones) {
    IA.forEach(function (r, k) {
      tone(a, IA_PB[k], tones ? pTone(IA_P[k]) : 'blue');
      tone(a, IA_DD[k], tones ? dTone(IA_D[k]) : 'gray');
    });
    var on = [IA_H[0]].concat(IA_I);
    if (cols >= 2) on = on.concat([IA_H[1]], IA_PB);
    if (cols >= 3) on = on.concat([IA_H[2], IA_H[3]], IA_T, IA_B);
    if (cols >= 4) on = on.concat([IA_H[4]], IA_DD);
    return on.join(' ');
  };
  var iaSide = function (a, html) { a.text('tedtech-m2-side', html); };
  var iaHot = function (a, rows) { mark(a, IA_I, rows.map(function (k) { return IA_I[k]; }), 'tedtech-on'); };
  S.push({
    level: 'mid', id: 'item-analysis', title: 'Reading Test Results: Item Analysis', pillar: 'Assessment data', file: 'item-analysis.md',
    tag: 'Two simple numbers per question, <b>difficulty</b> and <b>discrimination</b>, show which questions work and which need fixing.',
    code: ia.code,
    html:
      ['Item', 'Share correct (p)', 'Top 10', 'Bottom 10', 'D'].map(function (t, c) {
        var x = [20, 90, 296, 372, 452][c], w = [60, 196, 70, 74, 70][c];
        return I(IA_H[c], x, 34, t, { w: w, cls: 'tedtech-hdr hidden' });
      }).join('') +
      I('tedtech-m2-band', 90 + Math.round(IA_BW * 0.3), 60, '', { w: Math.round(IA_BW * 0.5), h: 248, cls: 'tedtech-m2-band hidden' }) +
      IA.map(function (r, k) {
        var y = IA_Y(k), p = IA_P[k];
        return I(IA_I[k], 20, y, '<b>' + r[0] + '</b>', { w: 60, h: 40, cls: 'tedtech-cell blue hidden' }) +
          I(IA_PB[k], 90, y + 9, '<span>' + p.toFixed(2) + '</span>', { w: Math.round(IA_BW * p), h: 22, cls: 'tedtech-bar blue hidden' }) +
          I(IA_T[k], 296, y, r[2] + ' / ' + IA_G, { w: 70, h: 40, cls: 'tedtech-cell green hidden' }) +
          I(IA_B[k], 372, y, r[3] + ' / ' + IA_G, { w: 74, h: 40, cls: 'tedtech-cell amber hidden' }) +
          I(IA_DD[k], 452, y, '<b>' + fmt(IA_D[k]) + '</b>', { w: 70, h: 40, cls: 'tedtech-cell gray hidden' });
      }).join('') +
      I('tedtech-m2-rule', 20, 324, 'D: 0.3+ good · 0.2–0.3 fair · under 0.2 review · negative: check', { w: 502, cls: 'tedtech-tag gray hidden' }) +
      I('tedtech-m2-flag', 20, 360, 'Q4: strong students got it wrong more often than weak ones', { w: 502, cls: 'tedtech-alert hidden' }) +
      I('tedtech-m2-side', 540, 30, '', { w: 240, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-m2-moral', 0, 404, 800, 'Test data grades the questions, not only the students'),
    steps: [
      { line: ia.at('h1', 'l1'), say: f('A teacher gives a {0}-question quiz to <b>{1} students</b>. Before grading, she checks how each question behaved.', IA.length, IA_N), run: function (a) {
        iaHot(a, []);
        iaSide(a, hd('Item analysis') + li('An <b>item</b> is one test question.') + li('Two numbers per item: <b>p</b> (difficulty) and <b>D</b> (discrimination).'));
        paint(a, IA_ALL, iaTable(a, 1, false) + ' tedtech-m2-side');
      }, wait: 3600 },
      { line: ia.at('h2', 'p1'), say: f('<b>p</b> is the share of students who got the item right. Q1: {0} of {1} = <b>{2}</b>, an easy item. Q4: only <b>{3}</b>.', IA[0][1], IA_N, IA_P[0].toFixed(2), IA_P[3].toFixed(2)), run: function (a) {
        iaHot(a, [0, 3]);
        iaSide(a, hd('Difficulty p') + li('High p = easy, low p = hard.') + li(f('Q1: {0} ÷ {1} = {2}', IA[0][1], IA_N, IA_P[0].toFixed(2))) + li(f('Q4: {0} ÷ {1} = {2}', IA[3][1], IA_N, IA_P[3].toFixed(2))));
        paint(a, IA_ALL, iaTable(a, 2, false) + ' tedtech-m2-side');
      }, wait: 4000 },
      { line: ia.at('p2'), say: 'Items that almost everyone gets right, or almost no one does, tell the teacher little. A class test learns most from items between about <b>0.3 and 0.8</b>.', run: function (a) {
        iaHot(a, [0, 3]);
        iaSide(a, hd('Useful range') + li('Shaded band: p from 0.3 to 0.8.') + li('An easy item can still be a fine <b>warm-up</b>; a very hard one may test something not taught.'));
        paint(a, IA_ALL, iaTable(a, 2, true) + ' tedtech-m2-band tedtech-m2-side');
      }, wait: 4000 },
      { line: ia.at('h3', 'd1'), say: f('Now rank the students by total score and take the <b>top {0}</b> and <b>bottom {0}</b>. Count how many in each group got each item right.', IA_G), run: function (a) {
        iaHot(a, []);
        iaSide(a, hd('Two groups') + li(f('Top {0}: the strongest students on the whole quiz.', IA_G)) + li(f('Bottom {0}: the weakest.', IA_G)) + li('A good item is answered correctly more often by the top group.'));
        paint(a, IA_ALL, iaTable(a, 3, true) + ' tedtech-m2-band tedtech-m2-side');
      }, wait: 4000 },
      { line: ia.at('d2', 'd3'), say: f('<b>D</b> = top share correct − bottom share correct. Q2: {0}/{2} − {1}/{2} = <b>{3}</b>. Q2 and Q3 separate strong from weak students well.', IA[1][2], IA[1][3], IA_G, fmt(IA_D[1])), run: function (a) {
        iaHot(a, [1, 2]);
        iaSide(a, hd('Discrimination D') + li('Ranges from −1 to +1.') + li('<b>0.3 or more</b>: the item works.', 'tedtech-ok') + li('<b>Under 0.2</b>: review it.'));
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-band tedtech-m2-rule tedtech-m2-side');
      }, wait: 4200 },
      { line: ia.at('h4', 'f1'), say: f('Q4 has <b>D = {0}</b>: the bottom group did better than the top group. That is a warning sign about the item, not the students.', fmt(IA_D[3])), run: function (a) {
        iaHot(a, [3]);
        iaSide(a, hd('Negative D') + li('Possible causes: a <b>wrong answer key</b>, two correct options, or confusing wording.', 'tedtech-bad'));
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-band tedtech-m2-rule tedtech-m2-flag tedtech-m2-side');
        a.flash(IA_DD[3]);
      }, wait: 4000 },
      { line: ia.at('f2'), say: f('Look at the options. <b>{0} of {1}</b> top students chose <b>C</b>, not the key A. Either the key is wrong, or C is also defensible.', IA_Q4[2][2], IA_G), run: function (a) {
        iaHot(a, [3]);
        var html = hd('Q4: who chose what') + IA_Q4.map(function (r, k) {
          return '<div class="tedtech-cap" style="margin-top:4px">' + f('{0}: {1} of {2} · top group {3}', r[0], r[1], IA_N, r[2]) + '</div>' + bar(Math.max(10, r[1] * 5), k === 2 ? 'red' : k === 0 ? 'green' : 'gray', String(r[1]));
        }).join('');
        iaSide(a, html);
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-rule tedtech-m2-flag tedtech-m2-side');
      }, wait: 4400 },
      { line: ia.at('f3'), say: f('Q5 (<b>D = {0}</b>) barely separates students: rewrite it. Q3 is hard (p = {1}) but fair (D = {2}): keep it and <b>re-teach</b> the topic.', fmt(IA_D[4]), IA_P[2].toFixed(2), fmt(IA_D[2])), run: function (a) {
        iaHot(a, [2, 4]);
        iaSide(a, hd('Decisions') + li('<b>Q1</b>: easy warm-up, keep.') + li('<b>Q2, Q3</b>: keep; Q3 shows a gap to re-teach.', 'tedtech-ok') +
          li('<b>Q4</b>: check the key before grading.', 'tedtech-bad') + li('<b>Q5</b>: rewrite the options.'));
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-band tedtech-m2-rule tedtech-m2-side');
      }, wait: 4400 },
      { line: ia.at('h5', 'k1'), say: 'Online tests compute p and D for free. Use them to <b>fix the test</b> before it decides anyone\'s grade, and to choose what to re-teach.', run: function (a) {
        iaHot(a, []);
        iaSide(a, hd('In an item bank') + li('Store p and D with every item.') + li('Retire items that keep failing.') + li('Adaptive tests need well-measured items (see Advanced).'));
        paint(a, IA_ALL, iaTable(a, 4, true) + ' tedtech-m2-band tedtech-m2-rule tedtech-m2-side tedtech-m2-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. EdTech KPIs ======================= */
  var kp = notes('edtech-kpis', [
    ['h1', '# EdTech KPIs: from usage to outcomes'],
    ['c1', 'Sakuragawa City, Hikari Learn school edition'],
    ['b1', ''],
    ['h2', '# Engagement'],
    ['e1', 'Activation = logged in at least once ÷ licensed'],
    ['e2', 'Weekly active = active this week ÷ licensed'],
    ['e3', 'Teacher adoption = teachers assigning work weekly'],
    ['e4', 'Completion = assigned units finished'],
    ['b2', ''],
    ['h3', '# Outcomes'],
    ['o1', 'Learning gain vs a comparison group'],
    ['o2', 'Net revenue retention (NRR)'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['k1', 'Logins are not learning;'],
    ['k2', 'measure the chain up to outcomes']
  ]);
  var KP = { lic: 6000, act: 5100, wau: 3300, tlic: 240, tact: 150, units: 1200, done: 780, pre: 52, post: 64, cpre: 54, cpost: 61,
    arr0: 60, lost: 4.8, grow: 9 };
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var KP_ACT = r1(KP.act / KP.lic * 100), KP_WAU = r1(KP.wau / KP.lic * 100), KP_TEA = r1(KP.tact / KP.tlic * 100), KP_COMP = r1(KP.done / KP.units * 100);
  var KP_G = KP.post - KP.pre, KP_CG = KP.cpost - KP.cpre, KP_EFF = KP_G - KP_CG;
  var KP_ARR1 = Math.round((KP.arr0 - KP.lost + KP.grow) * 10) / 10, KP_NRR = Math.round(KP_ARR1 / KP.arr0 * 100);
  if (KP_ACT !== 85 || KP_WAU !== 55 || KP_TEA !== 62.5 || KP_COMP !== 65 || KP_G !== 12 || KP_CG !== 7 || KP_EFF !== 5 || KP_ARR1 !== 64.2 || KP_NRR !== 107)
    throw new Error('edtech-kpis: data');
  var KP_SC = 300 / KP.lic;
  var KP_F = [['Licensed students', KP.lic, 'gray'], ['Activated', KP.act, 'blue'], ['Weekly active', KP.wau, 'purple']];
  var KP_FL = ids('tedtech-m3-fl', 3), KP_FB = ids('tedtech-m3-fb', 3);
  var KP_T = ['tedtech-m3-tact', 'tedtech-m3-twau', 'tedtech-m3-ttea', 'tedtech-m3-tcomp'];
  var KP_O = ['tedtech-m3-og', 'tedtech-m3-oc', 'tedtech-m3-oe'];
  var KP_ALL = KP_FL.concat(KP_FB, KP_T, KP_O, ['tedtech-m3-side', 'tedtech-m3-moral']);
  var kpFun = function (n) { var on = []; for (var k = 0; k < n; k++) on.push(KP_FL[k], KP_FB[k]); return on.join(' '); };
  var kpHot = function (a, list) { mark(a, KP_T.concat(KP_O), list, 'tedtech-on'); };
  var kpSide = function (a, html) { a.text('tedtech-m3-side', html); };
  var pct = function (v) { return (v % 1 ? v.toFixed(1) : String(v)) + '%'; };
  var KP_BASE = kpFun(3) + ' ' + KP_T.join(' ') + ' ' + KP_O.join(' ') + ' tedtech-m3-side';
  S.push({
    level: 'mid', id: 'edtech-kpis', title: 'EdTech KPIs: From Usage to Outcomes', pillar: 'KPIs', file: 'kpis.md',
    tag: 'A school contract is renewed when learners use the product <b>and</b> learn more. The KPIs follow that chain.',
    code: kp.code,
    html:
      KP_F.map(function (r, k) {
        var y = 34 + k * 38;
        return I(KP_FL[k], 20, y, r[0], { w: 150, h: 28, cls: 'tedtech-blab hidden' }) +
          I(KP_FB[k], 180, y, '<span>' + num(r[1]) + '</span>', { w: Math.round(r[1] * KP_SC), h: 28, cls: 'tedtech-bar ' + r[2] + ' hidden' });
      }).join('') +
      I(KP_T[0], 20, 158, kpi('Activation', pct(KP_ACT), f('{0} ÷ {1}', num(KP.act), num(KP.lic))), { w: 118, cls: 'tedtech-kpi blue hidden' }) +
      I(KP_T[1], 146, 158, kpi('Weekly active', pct(KP_WAU), f('{0} ÷ {1}', num(KP.wau), num(KP.lic))), { w: 118, cls: 'tedtech-kpi purple hidden' }) +
      I(KP_T[2], 272, 158, kpi('Teacher adoption', pct(KP_TEA), f('{0} ÷ {1} teachers', KP.tact, KP.tlic)), { w: 118, cls: 'tedtech-kpi amber hidden' }) +
      I(KP_T[3], 398, 158, kpi('Completion', pct(KP_COMP), f('{0} ÷ {1} units', num(KP.done), num(KP.units))), { w: 118, cls: 'tedtech-kpi gray hidden' }) +
      I(KP_O[0], 20, 270, kpi('Gain, Hikari classes', '+' + KP_G, f('test {0} → {1}', KP.pre, KP.post)), { w: 160, cls: 'tedtech-kpi green hidden' }) +
      I(KP_O[1], 188, 270, kpi('Gain, comparison', '+' + KP_CG, f('test {0} → {1}', KP.cpre, KP.cpost)), { w: 160, cls: 'tedtech-kpi gray hidden' }) +
      I(KP_O[2], 356, 270, kpi('Difference', '+' + KP_EFF, 'points'), { w: 160, cls: 'tedtech-kpi green hidden' }) +
      I('tedtech-m3-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-m3-moral', 0, 404, 800, 'Logins are not learning: measure the whole chain up to outcomes'),
    steps: [
      { line: kp.at('h1', 'c1'), say: f('Sakuragawa City (fictional) licenses Hikari Learn for <b>{0}</b> students. The city will renew only if the product is used and helps.', num(KP.lic)), run: function (a) {
        kpHot(a, []);
        kpSide(a, hd('Vanity vs value') + li('<b>Vanity</b>: downloads, accounts created, total logins.', 'tedtech-bad') + li('<b>Value</b>: regular use, finished work, learning gain, renewal.', 'tedtech-ok'));
        paint(a, KP_ALL, kpFun(1) + ' tedtech-m3-side');
      }, wait: 3800 },
      { line: kp.at('h2', 'e1'), say: f('<b>Activation</b>: {0} students logged in at least once, so {1} of seats are activated. Seats never used are a renewal risk.', num(KP.act), pct(KP_ACT)), run: function (a) {
        kpHot(a, [KP_T[0]]);
        kpSide(a, hd('Activation') + li('Low activation usually means set-up problems: missing rosters, no logins, no device time.'));
        paint(a, KP_ALL, kpFun(2) + ' ' + KP_T[0] + ' tedtech-m3-side');
      }, wait: 3800 },
      { line: kp.at('e2'), say: f('<b>Weekly active</b> learners: {0}, or {1} of licensed students. Define "active" as real learning (a lesson or quiz), not just opening the app.', num(KP.wau), pct(KP_WAU)), run: function (a) {
        kpHot(a, [KP_T[1]]);
        kpSide(a, hd('Weekly active') + li('Weekly fits the school rhythm better than daily.') + li('Track it per class: one keen teacher can hide ten idle classes.'));
        paint(a, KP_ALL, kpFun(3) + ' ' + KP_T.slice(0, 2).join(' ') + ' tedtech-m3-side');
      }, wait: 4000 },
      { line: kp.at('e3'), say: f('In schools, students use what <b>teachers assign</b>. {0} of {1} teachers assign work each week: adoption is {2}.', KP.tact, KP.tlic, pct(KP_TEA)), run: function (a) {
        kpHot(a, [KP_T[2]]);
        kpSide(a, hd('Teacher adoption') + li('The strongest early signal in school EdTech.') + li('Low adoption: look at training, time, and fit with the curriculum.'));
        paint(a, KP_ALL, kpFun(3) + ' ' + KP_T.slice(0, 3).join(' ') + ' tedtech-m3-side');
      }, wait: 4000 },
      { line: kp.at('e4'), say: f('<b>Completion</b>: of {0} assigned units, {1} were finished, {2}. It shows whether assigned work actually gets done.', num(KP.units), num(KP.done), pct(KP_COMP)), run: function (a) {
        kpHot(a, [KP_T[3]]);
        kpSide(a, hd('Completion') + li('For self-paced adult courses, completion is often far lower than in classes with a teacher.'));
        paint(a, KP_ALL, kpFun(3) + ' ' + KP_T.join(' ') + ' tedtech-m3-side');
      }, wait: 3800 },
      { line: kp.at('h3', 'o1'), say: f('Outcomes: Hikari classes rose <b>{0} points</b> on the city test; similar classes without it rose {1}. The difference, <b>+{2}</b>, is the honest claim.', KP_G, KP_CG, KP_EFF), run: function (a) {
        kpHot(a, [KP_O[2]]);
        kpSide(a, hd('Learning gain') + li('Scores rise anyway as students grow; compare with a <b>similar group</b>.') + li('Even then, keen teachers may choose the tool: be careful claiming cause.', 'tedtech-bad'));
        paint(a, KP_ALL, KP_BASE);
      }, wait: 4400 },
      { line: kp.at('o2'), say: f('For the business, <b>net revenue retention</b>: start at ¥{0}M ARR, lose ¥{1}M from schools that leave, add ¥{2}M from schools that expand. NRR = <b>{3}%</b>.', KP.arr0, KP.lost, KP.grow, KP_NRR), run: function (a) {
        kpHot(a, []);
        var sc = 2.6;
        kpSide(a, hd('Net revenue retention') +
          '<div class="tedtech-cap" style="margin-top:4px">' + f('Start ARR ¥{0}M', KP.arr0) + '</div>' + bar(Math.round(KP.arr0 * sc), 'blue', '¥' + KP.arr0 + 'M') +
          '<div class="tedtech-cap" style="margin-top:4px">' + f('Lost −¥{0}M', KP.lost) + '</div>' + bar(Math.round(KP.lost * sc * 2), 'red', '−' + KP.lost) +
          '<div class="tedtech-cap" style="margin-top:4px">' + f('Expansion +¥{0}M', KP.grow) + '</div>' + bar(Math.round(KP.grow * sc * 2), 'green', '+' + KP.grow) +
          '<div class="tedtech-cap" style="margin-top:4px">' + f('A year later ¥{0}M · NRR {1}%', KP_ARR1, KP_NRR) + '</div>' + bar(Math.round(KP_ARR1 * sc), 'purple', '¥' + KP_ARR1 + 'M'));
        paint(a, KP_ALL, KP_BASE);
      }, wait: 4600 },
      { line: kp.at('h2', 'h3'), say: 'Read the KPIs as a <b>chain</b>: teachers assign, students practise, work gets finished, learning improves, and schools renew. A break early in the chain shows up later.', run: function (a) {
        kpHot(a, [KP_T[2], KP_T[1], KP_T[3], KP_O[2]]);
        kpSide(a, hd('The KPI chain') + li('1. Teacher adoption') + li('2. Weekly active learners') + li('3. Completion') + li('4. Learning gain') + li('5. Renewal and NRR', 'tedtech-ok'));
        paint(a, KP_ALL, KP_BASE);
      }, wait: 4200 },
      { line: kp.at('h4', 'k1', 'k2'), say: 'Report all of them together. A rise in logins with flat learning gain is a warning, not a win.', run: function (a) {
        kpHot(a, []);
        kpSide(a, hd('Good dashboards') + li('Show the chain, per school and per class.') + li('Explain how each KPI is defined.') + li('Pair every engagement number with an outcome.'));
        paint(a, KP_ALL, KP_BASE + ' tedtech-m3-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'edu-systems-map': {
      facts: [['SIS', 'Student information system: the record of enrolment, classes, attendance and guardians'], ['LMS', 'Learning management system: courses, assignments, submissions and the gradebook'],
        ['OneRoster', 'A 1EdTech standard for sending rosters (and grades) between the SIS and other systems'], ['LTI', 'Learning Tools Interoperability: a 1EdTech standard to launch a tool inside an LMS with the user already identified'],
        ['xAPI / Caliper', 'Standards that give learning events one shape (actor, verb, object, result)']],
      pitfalls: ['Buying a tool that has no roster sync or SSO, so teachers create classes and passwords by hand.', 'Different student IDs in each system, so nothing can be joined for reporting.',
        'Forgetting off-boarding: accounts and data that stay after a student leaves.'],
      uses: ['Writing the integration section of a school RFP (request for proposal).', 'Planning a data dashboard for a board of education.'],
      interview: [{ q: 'A teacher says "my class list in the practice app is wrong". Where do you look first?', a: 'The roster flow: is the student correct in the SIS, did the last OneRoster (or CSV) sync run, did it fail on that record, and does the app map the class by the same ID? Most roster bugs are sync or ID mismatches, not the app itself.' }]
    },
    'item-analysis': {
      facts: [['Item', 'One question in a test'], ['Difficulty (p)', 'Share of test-takers who answer correctly; high p means an easy item'],
        ['Discrimination (D)', 'Share correct in the top group minus share correct in the bottom group'], ['Distractor', 'A wrong option in a multiple-choice question']],
      pitfalls: ['Grading before checking items, so a wrong answer key costs students marks.', 'Removing every hard item: a hard item with good D is useful.', 'Reading p and D from a tiny group: with 10 students one answer moves p by 0.1.'],
      uses: ['Reviewing a school test before marks are released.', 'Keeping an item bank healthy: storing p and D and retiring weak items.'],
      interview: [{ q: 'An item has p = 0.2 and D = −0.2. What do you do?', a: 'Hold it before grading. Negative D means strong students did worse than weak ones, which usually points to a wrong key, a second correct option or confusing wording. Check which distractor the top group chose, fix the key or drop the item, then regrade.' }]
    },
    'edtech-kpis': {
      facts: [['Activation rate', 'Learners who logged in at least once ÷ licensed learners'], ['Weekly active rate', 'Learners who did real learning this week ÷ licensed learners'],
        ['Teacher adoption', 'Teachers who assign work regularly ÷ licensed teachers'], ['Net revenue retention (NRR)', '(start ARR − lost + expansion) ÷ start ARR; above 100% means existing customers grow']],
      pitfalls: ['Reporting logins or downloads as success.', 'Claiming learning gain without a comparison group.', 'Averages that hide classes where nobody uses the product.'],
      uses: ['Quarterly reports to a school customer before renewal.', 'Customer-success teams choosing which schools need help first.'],
      interview: [{ q: 'Weekly active learners rose 20% but test results are flat. What do you do?', a: 'Check what "active" counts (opening the app vs finishing practice), whether the new activity is the kind that builds the tested skills, and which classes drive it. Then pair usage with outcomes per class before claiming impact.' }]
    }
  });
})();
