/* Education & EdTech track: Advanced lessons (level 'adv').
 * Regulations, risks, digital and AI use cases: student data privacy and security, adaptive learning and mastery,
 * and generative AI in education with guardrails and a pilot evaluation.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * Laws are described by structure only, as of 2026; this is general education, not legal advice.
 * People, companies and figures are fictional examples.
 * CSS: advanced.css (ids tedtech-a*); shared kit classes come from core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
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
  var cap = function (t) { return '<div class="tedtech-cap" style="margin-top:5px">' + t + '</div>'; };

  var S = [];

  /* ======================= 1. Student data: privacy and security ======================= */
  var pv = notes('student-data-privacy', [
    ['h1', '# Student data: privacy and security'],
    ['c1', 'Three tiers of student data'],
    ['c2', 'Directory: name, class, student ID'],
    ['c3', 'Learning records: scores, activity logs'],
    ['c4', 'Sensitive: health, support needs, family'],
    ['b1', ''],
    ['h2', '# Laws (structure, as of 2026)'],
    ['l1', 'Japan: Act on the Protection of Personal Information'],
    ['l2', 'US: FERPA (school records), COPPA (under 13)'],
    ['l3', 'EU: GDPR, parental consent below 13 to 16'],
    ['b2', ''],
    ['h3', '# Controls'],
    ['k1', 'Collect the minimum, for a stated purpose'],
    ['k2', 'Access by role: a teacher sees own class'],
    ['k3', 'Vendor contract: no ads, delete at the end'],
    ['k4', 'Plan for a breach before it happens'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Children\'s data needs the strictest care']
  ]);
  /* [tier, examples, risk, tone] */
  var PV = [
    ['Directory', 'Name, class, student ID, photo', 'Can locate a child', 'blue'],
    ['Learning records', 'Scores, answers, activity logs', 'Can label a child for years', 'amber'],
    ['Sensitive', 'Health, support needs, family', 'Serious harm if exposed', 'red']
  ];
  var PV_CLASSES = 20, PV_PER = 30, PV_SCHOOL = PV_CLASSES * PV_PER, PV_X = PV_SCHOOL / PV_PER, PV_DEL = 30;
  if (PV.length !== 3 || PV_SCHOOL !== 600 || PV_X !== 20) throw new Error('student-data-privacy: data');
  var PV_T = ids('tedtech-a1-t', 3), PV_G = ids('tedtech-a1-g', PV_CLASSES);
  var PV_CH = ['Collect the minimum', 'State the purpose', 'Access by role', 'Delete on time', 'Vendor contract', 'Breach plan'];
  var PV_C = ids('tedtech-a1-k', PV_CH.length);
  var PV_ALL = PV_T.concat(PV_G, PV_C, ['tedtech-a1-gl', 'tedtech-a1-gs', 'tedtech-a1-side', 'tedtech-a1-moral']);
  var PV_GRID = PV_G.join(' ') + ' tedtech-a1-gl tedtech-a1-gs';
  var pvTier = function (a, on) { mark(a, PV_T, on.map(function (k) { return PV_T[k]; }), 'tedtech-on'); mark(a, PV_T, on.length ? PV_T.filter(function (x, k) { return on.indexOf(k) < 0; }) : [], 'tedtech-dim'); };
  /* role: '' none, 'teacher' one class, 'principal' all classes */
  var pvGrid = function (a, role) {
    var on = role === 'teacher' ? [PV_G[0]] : role === 'principal' ? PV_G : [];
    mark(a, PV_G, on, 'tedtech-on');
    a.text('tedtech-a1-gs', role === 'teacher' ? f('Teacher account: {0} students visible', PV_PER) : role === 'principal' ? f('Principal account: {0} students visible', PV_SCHOOL) : f('{0} classes × {1} students', PV_CLASSES, PV_PER));
    tone(a, 'tedtech-a1-gs', role === 'principal' ? 'red' : role === 'teacher' ? 'green' : 'gray');
  };
  var pvChips = function (n) { return PV_C.slice(0, n).join(' '); };
  var pvSide = function (a, html) { a.text('tedtech-a1-side', html); };
  S.push({
    level: 'adv', id: 'student-data-privacy', title: 'Student Data: Privacy and Security', pillar: 'Regulation', file: 'student-data.md',
    tag: 'Schools and EdTech vendors hold data about <b>children</b>. Know what you hold, which laws apply, and the controls that limit harm.',
    code: pv.code,
    html:
      PV.map(function (r, k) {
        return I(PV_T[k], 20, 30 + k * 92, '<b>' + r[0] + '</b><small>' + r[1] + '</small><small>' + r[2] + '</small>', { w: 230, h: 80, cls: 'tedtech-box ' + r[3] + ' hidden' });
      }).join('') +
      I('tedtech-a1-gl', 270, 30, 'One school: each square is a class', { w: 250, cls: 'tedtech-cap hidden' }) +
      PV_G.map(function (id, k) {
        return I(id, 270 + (k % 5) * 50, 56 + Math.floor(k / 5) * 46, String(k + 1), { w: 42, h: 38, cls: 'tedtech-cell tedtech-a1-sq gray hidden' });
      }).join('') +
      I('tedtech-a1-gs', 270, 246, '', { w: 242, cls: 'tedtech-tag gray hidden' }) +
      PV_CH.map(function (t, k) {
        return I(PV_C[k], 20 + k * 128, 322, t, { w: 120, h: 46, cls: 'tedtech-cell purple tedtech-c tedtech-a1-chip hidden' });
      }).join('') +
      I('tedtech-a1-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-a1-moral', 0, 404, 800, 'Children\'s data needs the strictest care: collect less, show less, delete on time'),
    steps: [
      { line: pv.at('h1', 'c1'), say: 'Start with an inventory. Student data falls into <b>three tiers</b>, and each needs more protection than the one before.', run: function (a) {
        pvTier(a, []); pvGrid(a, '');
        pvSide(a, hd('Why it is special') + li('Children cannot judge the risk themselves.') + li('School use is often <b>not optional</b>: students cannot simply refuse an app.') + li('Records can follow a child for years.'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4000 },
      { line: pv.at('c2'), say: '<b>Directory</b> data looks harmless, but a name, class and photo together can locate a child at school.', run: function (a) {
        pvTier(a, [0]); pvGrid(a, '');
        pvSide(a, hd('Directory data') + li('Needed for almost every system (rosters, sign-on).') + li('Still personal data: share only with systems that need it.'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 3800 },
      { line: pv.at('c3'), say: '<b>Learning records</b> such as scores and activity logs can label a child ("weak at maths") long after they have improved.', run: function (a) {
        pvTier(a, [1]); pvGrid(a, '');
        pvSide(a, hd('Learning records') + li('Use them for the <b>stated purpose</b>: teaching and support.') + li('Not for advertising, and not for unrelated profiling.', 'tedtech-bad') + li('Set how long logs are kept.'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4000 },
      { line: pv.at('c4'), say: '<b>Sensitive</b> data, such as health, special support needs or family situations, needs the fewest people with access and the strongest protection.', run: function (a) {
        pvTier(a, [2]); pvGrid(a, '');
        pvSide(a, hd('Sensitive data') + li('Ask first: does the product need it at all?') + li('If yes: encrypt it, restrict it, log every access.'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4000 },
      { line: pv.at('h2', 'l1'), say: 'In Japan the main law is the <b>Act on the Protection of Personal Information</b> (個人情報保護法). Schools also follow the education ministry\'s security guidelines.', run: function (a) {
        pvTier(a, []); pvGrid(a, '');
        pvSide(a, hd('Japan') + li('The Act covers businesses, including EdTech vendors, and now also public bodies such as local governments that run schools.') +
          li('The ministry publishes guidelines for school information security (教育情報セキュリティポリシーに関するガイドライン).'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4400 },
      { line: pv.at('l2', 'l3'), say: 'Selling abroad adds more rules: in the US, <b>FERPA</b> for school records and <b>COPPA</b> for online services aimed at children under 13; in the EU, the <b>GDPR</b>.', run: function (a) {
        pvTier(a, []); pvGrid(a, '');
        pvSide(a, hd('Other markets') + li('<b>FERPA</b>: rights over education records at schools that receive US federal education funds.') +
          li('<b>COPPA</b>: verifiable parental consent for collecting data from children under 13.') + li('<b>GDPR</b>: parental consent for online services below 16, or a lower age (not under 13) set by each country.'));
        paint(a, PV_ALL, PV_T.join(' ') + ' tedtech-a1-side');
      }, wait: 4600 },
      { line: pv.at('h3', 'k1', 'k2'), say: f('Controls limit the damage. With <b>role-based access</b> a teacher sees one class of {0}; if that account is stolen, {0} records leak, not {1}.', PV_PER, PV_SCHOOL), run: function (a) {
        pvTier(a, []); pvGrid(a, 'teacher');
        pvSide(a, hd('Least privilege') + li(f('Teacher: own class, {0} students.', PV_PER), 'tedtech-ok') + li(f('Principal: whole school, {0} students.', PV_SCHOOL)) +
          li(f('A stolen principal account exposes {0}× more records.', PV_X), 'tedtech-bad'));
        paint(a, PV_ALL, PV_T.join(' ') + ' ' + PV_GRID + ' ' + pvChips(3) + ' tedtech-a1-side');
        a.flash(PV_G[0]);
      }, wait: 4400 },
      { line: pv.at('k3', 'k4'), say: f('A <b>vendor contract</b> should forbid ads and resale and require deletion, for example within {0} days of the contract ending. And rehearse a <b>breach plan</b> before you need it.', PV_DEL), run: function (a) {
        pvTier(a, []); pvGrid(a, 'principal');
        pvSide(a, hd('Contract and breach plan') + li('Data used only to provide the service.') + li(f('Deletion within {0} days of the end, with proof.', PV_DEL)) +
          li('Breach plan: who decides, who tells the school, guardians and the regulator, and by when.'));
        paint(a, PV_ALL, PV_T.join(' ') + ' ' + PV_GRID + ' ' + pvChips(6) + ' tedtech-a1-side');
      }, wait: 4600 },
      { line: pv.at('h4', 't1'), say: 'Privacy is a product feature in education. Boards of education check it <b>before</b> they look at anything else.', run: function (a) {
        pvTier(a, []); pvGrid(a, 'teacher');
        pvSide(a, hd('Vendor checklist') + li('Data inventory by tier.') + li('Role-based access, encryption, access logs.') + li('Retention and deletion rules.') + li('Breach plan tested once a year.'));
        paint(a, PV_ALL, PV_T.join(' ') + ' ' + PV_GRID + ' ' + pvChips(6) + ' tedtech-a1-side tedtech-a1-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Adaptive learning and mastery ======================= */
  var ad = notes('adaptive-learning', [
    ['h1', '# Adaptive learning and mastery'],
    ['g1', 'Skills form a map of prerequisites'],
    ['g2', 'Fractions → Ratios → Percentages'],
    ['b1', ''],
    ['h2', '# Mastery rule'],
    ['m1', 'Mastered = 4 of the last 5 correct (80%)'],
    ['m2', 'Not yet? Check the prerequisite first'],
    ['m3', 'Practise the gap, then return'],
    ['b2', ''],
    ['h3', '# Spaced review'],
    ['r1', 'Review after 1, 3, 7 and 14 days'],
    ['b3', ''],
    ['h4', '# Watch out'],
    ['w1', 'Items must be tagged to skills correctly'],
    ['w2', 'Teachers can see and change the path'],
    ['w3', 'Do not trap students in easy work'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'Adapt the path, keep the goal']
  ]);
  /* skill nodes: [key, name, x, y] */
  var AD_N = [['fr', 'Fractions', 30, 40], ['de', 'Decimals', 30, 150], ['ra', 'Ratios', 220, 40], ['pc', 'Percentages', 400, 95]];
  var AD_NID = {}; AD_N.forEach(function (r) { AD_NID[r[0]] = 'tedtech-a2-n' + r[0]; });
  var AD_NIDS = AD_N.map(function (r) { return AD_NID[r[0]]; });
  var AD_WR = ['tedtech-a2-wfr', 'tedtech-a2-wfd', 'tedtech-a2-wdp', 'tedtech-a2-wrp'];
  /* answer runs: [skill, label, last five answers (1 = correct)] */
  var AD_RUNS = {
    pc1: ['pc', 'Percentages, first try', [1, 0, 0, 1, 0]],
    ra1: ['ra', 'Ratios, quick check', [0, 1, 0, 0, 1]],
    ra2: ['ra', 'Ratios, after practice', [1, 1, 0, 1, 1]],
    pc2: ['pc', 'Percentages, second try', [1, 1, 1, 0, 1]]
  };
  var AD_NEED = 4, AD_WIN = 5, AD_DAYS = [1, 3, 7, 14];
  var score = function (k) { return AD_RUNS[k][2].reduce(function (s, v) { return s + v; }, 0); };
  var mastered = function (k) { return score(k) >= AD_NEED; };
  if (score('pc1') !== 2 || score('ra1') !== 2 || score('ra2') !== 4 || score('pc2') !== 4 || mastered('pc1') || mastered('ra1') || !mastered('ra2') || !mastered('pc2') ||
    AD_NEED / AD_WIN !== 0.8 || AD_DAYS[AD_DAYS.length - 1] !== 14) throw new Error('adaptive-learning: data');
  var AD_R = ids('tedtech-a2-r', AD_WIN), AD_D = ids('tedtech-a2-d', AD_DAYS.length);
  var AD_ALL = AD_NIDS.concat(AD_R, AD_D, ['tedtech-a2-rl', 'tedtech-a2-rs', 'tedtech-a2-ax', 'tedtech-a2-dz', 'tedtech-a2-dl', 'tedtech-a2-side', 'tedtech-a2-moral']);
  var AD_ANS = AD_R.join(' ') + ' tedtech-a2-rl tedtech-a2-rs';
  var AD_TL = 'tedtech-a2-ax tedtech-a2-dz tedtech-a2-dl ' + AD_D.join(' ');
  /* node states: { fr: 'green', ... }; missing = gray */
  var adNodes = function (a, st, hot) {
    AD_N.forEach(function (r) { tone(a, AD_NID[r[0]], st[r[0]] || 'gray'); });
    mark(a, AD_NIDS, hot ? [AD_NID[hot]] : [], 'tedtech-on');
  };
  var adRun = function (a, k) {
    var r = AD_RUNS[k], s = score(k), ok = s >= AD_NEED;
    r[2].forEach(function (v, i) { a.text(AD_R[i], v ? '✓' : '✗'); tone(a, AD_R[i], v ? 'green' : 'red'); });
    a.text('tedtech-a2-rl', f('Aoi · {0}', r[1]));
    a.text('tedtech-a2-rs', ok ? f('{0} of {1}: mastered', s, AD_WIN) : f('{0} of {1}: not yet', s, AD_WIN));
    tone(a, 'tedtech-a2-rs', ok ? 'green' : 'red');
  };
  var adSide = function (a, html) { a.text('tedtech-a2-side', html); };
  var AD_GRAPH = AD_NIDS.join(' ');
  var AD_TLX = function (d) { return 60 + Math.round(d / 14 * 430); };
  S.push({
    level: 'adv', id: 'adaptive-learning', title: 'Adaptive Learning and Mastery', pillar: 'Digital & AI', file: 'adaptive.md',
    tag: 'An adaptive product changes the <b>path</b> for each learner: it finds the missing skill underneath, fixes it, then comes back.',
    code: ad.code,
    html: svg(
        wire(AD_WR[0], 'M 170 66 L 218 66', {}) +
        wire(AD_WR[1], 'M 100 92 L 100 148', {}) +
        wire(AD_WR[2], 'M 170 176 L 470 176 L 470 149', {}) +
        wire(AD_WR[3], 'M 360 66 L 470 66 L 470 93', {})) +
      AD_N.map(function (r) { return I(AD_NID[r[0]], r[2], r[3], '<b>' + r[1] + '</b>', { w: 140, h: 52, cls: 'tedtech-box gray hidden' }); }).join('') +
      I('tedtech-a2-rl', 30, 214, '', { w: 300, cls: 'tedtech-cap hidden' }) +
      AD_R.map(function (id, k) { return I(id, 30 + k * 48, 238, '', { w: 40, h: 38, cls: 'tedtech-cell tedtech-c tedtech-a2-ans gray hidden' }); }).join('') +
      I('tedtech-a2-rs', 280, 244, '', { w: 220, cls: 'tedtech-tag gray hidden' }) +
      I('tedtech-a2-dl', 30, 296, 'Spaced review after mastery (days)', { w: 300, cls: 'tedtech-cap hidden' }) +
      I('tedtech-a2-ax', 60, 340, '', { w: 430, h: 3, cls: 'tedtech-axis hidden' }) +
      I('tedtech-a2-dz', 4, 333, 'Day 0', { w: 52, cls: 'tedtech-cap hidden' }) +
      AD_DAYS.map(function (d, k) { return I(AD_D[k], AD_TLX(d) - 20, 322, String(d), { w: 40, h: 38, cls: 'tedtech-cell tedtech-a2-day purple hidden' }); }).join('') +
      I('tedtech-a2-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-a2-moral', 0, 404, 800, 'Adapt the path, keep the goal: every learner still reaches the same skill'),
    steps: [
      { line: ad.at('h1', 'g1'), say: 'Adaptive learning starts with a <b>skill map</b>: which skills depend on which. Each practice item is tagged to one skill.', run: function (a) {
        adNodes(a, {}, '');
        adSide(a, hd('Adaptive learning') + li('The next question depends on the learner\'s last answers.') + li('Same goal for everyone, different routes.'));
        paint(a, AD_ALL, AD_GRAPH + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 3800 },
      { line: ad.at('g2'), say: 'To work with <b>percentages</b> a learner needs <b>ratios</b>, and ratios need <b>fractions</b>. These are prerequisites.', run: function (a) {
        adNodes(a, {}, 'pc');
        adSide(a, hd('Prerequisites') + li('A skill you need before another makes sense.') + li('When a learner is stuck, the gap is often one level <b>below</b>.'));
        paint(a, AD_ALL, AD_GRAPH + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 3800 },
      { line: ad.at('h2', 'm1'), say: f('Aoi (fictional) practises percentages. The rule: <b>{0} of the last {1}</b> correct means mastered. She has {2} of {1}: not yet.', AD_NEED, AD_WIN, score('pc1')), run: function (a) {
        adNodes(a, { pc: 'red' }, 'pc'); adRun(a, 'pc1');
        adSide(a, hd('Mastery rule') + li(f('Look at a moving window of the last {0} answers.', AD_WIN)) + li(f('{0} of {1} = {2}% or more: mastered.', AD_NEED, AD_WIN, AD_NEED / AD_WIN * 100)) + li('Real products often use a probability model instead; the idea is the same.'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4400 },
      { line: ad.at('m2'), say: f('Instead of more of the same, the system checks the prerequisite. A quick ratios check: {0} of {1}. <b>The gap is in ratios.</b>', score('ra1'), AD_WIN), run: function (a) {
        adNodes(a, { fr: 'green', pc: 'red', ra: 'red' }, 'ra'); adRun(a, 'ra1');
        adSide(a, hd('Diagnose') + li('Fractions were mastered last month (green).') + li('Ratios: not yet, so percentages cannot work.', 'tedtech-bad'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4400 },
      { line: ad.at('m3'), say: f('Aoi gets short ratio lessons and practice. Her last five: <b>{0} of {1}</b>. Ratios mastered.', score('ra2'), AD_WIN), run: function (a) {
        adNodes(a, { fr: 'green', pc: 'red', ra: 'green' }, 'ra'); adRun(a, 'ra2');
        adSide(a, hd('Fix the gap') + li('Short lessons on the missing skill.') + li('One wrong answer is allowed inside the window.') + li('The goal is still percentages.'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4000 },
      { line: ad.at('m3', 'm1'), say: f('Back to percentages: <b>{0} of {1}</b>. Mastered, because the foundation underneath is now solid.', score('pc2'), AD_WIN), run: function (a) {
        adNodes(a, { fr: 'green', pc: 'green', ra: 'green' }, 'pc'); adRun(a, 'pc2');
        adSide(a, hd('Return to the goal') + li('Aoi went down one level and came back up.') + li('A fixed course would have kept her on percentages, failing.', 'tedtech-ok'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4000 },
      { line: ad.at('h3', 'r1'), say: f('Mastered skills fade without use, so the system schedules <b>spaced reviews</b>: after {0}, {1}, {2} and {3} days, each gap longer than the last.', AD_DAYS[0], AD_DAYS[1], AD_DAYS[2], AD_DAYS[3]), run: function (a) {
        adNodes(a, { fr: 'green', pc: 'green', ra: 'green' }, 'pc'); adRun(a, 'pc2');
        adSide(a, hd('Spaced review') + li('Reviewing just before forgetting makes memory last longer.') + li('A wrong review answer can bring the skill back into practice.'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_ANS + ' ' + AD_TL + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4200 },
      { line: ad.at('h4', 'w1', 'w2', 'w3'), say: 'It only works if items are <b>tagged correctly</b>, teachers can <b>see and change</b> the path, and nobody is kept on easy work for weeks.', run: function (a) {
        adNodes(a, { fr: 'green', pc: 'green', ra: 'green' }, '');
        adSide(a, hd('Watch out') + li('A mis-tagged item sends learners down the wrong path.', 'tedtech-bad') + li('Teachers need a view of each path and an override.') +
          li('Cap remedial loops: after a few tries, flag the learner for a teacher.') + li('Check that groups of learners are not routed unfairly.'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_TL + ' tedtech-a2-side');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4400 },
      { line: ad.at('h5', 't1'), say: 'Adaptive learning changes the <b>route</b>, not the destination. Good item data (from item analysis) and teacher oversight make it trustworthy.', run: function (a) {
        adNodes(a, { fr: 'green', pc: 'green', ra: 'green' }, '');
        adSide(a, hd('Building blocks') + li('A skill map with prerequisites.') + li('Items tagged to skills, with p and D.') + li('A mastery rule and a review schedule.') + li('A teacher dashboard.'));
        paint(a, AD_ALL, AD_GRAPH + ' ' + AD_TL + ' tedtech-a2-side tedtech-a2-moral');
        wires(a, AD_WR, AD_WR.join(' '));
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Generative AI in education ======================= */
  var ai = notes('genai-in-education', [
    ['h1', '# Generative AI in education'],
    ['u1', 'Students: hints, practice, feedback on drafts'],
    ['u2', 'Teachers: question drafts, feedback, admin'],
    ['b1', ''],
    ['h2', '# Risks'],
    ['r1', 'Wrong answers stated with confidence'],
    ['r2', 'Cheating: AI writes the homework'],
    ['r3', 'Privacy: student data in prompts'],
    ['r4', 'Bias and over-reliance'],
    ['b2', ''],
    ['h3', '# Guardrails'],
    ['g1', 'Strip personal data before the prompt'],
    ['g2', 'Tutor rules: hints, not answers'],
    ['g3', 'Check the output, then a teacher reviews'],
    ['b3', ''],
    ['h4', '# Pilot at Midori Juku'],
    ['p1', '200 essays: AI and teacher scores compared'],
    ['p2', 'Same score 62%, within 1 point 92%'],
    ['p3', 'Tutor gave full answers: 3.0% → 0.6%'],
    ['b4', ''],
    ['h5', '# Takeaway'],
    ['t1', 'AI drafts, people decide']
  ]);
  var AI_U = [['For students', 'Step-by-step hints, extra practice, feedback on a draft essay', 'blue'], ['For teachers', 'Draft questions and rubric feedback, letters, lesson plans', 'green']];
  var AI_R = [['Wrong but confident', 'red'], ['Cheating', 'amber'], ['Privacy', 'purple'], ['Bias, over-reliance', 'gray']];
  var AI_G = [['Strip personal data', 'gray'], ['Tutor rules', 'blue'], ['Output check', 'amber'], ['Teacher review', 'green']];
  var AI_P = { essays: 200, exact: 124, within1: 184, chats: 1000, leak0: 30, leak1: 6 };
  var AI_OFF2 = AI_P.essays - AI_P.within1, AI_EX = AI_P.exact / AI_P.essays * 100, AI_W1 = AI_P.within1 / AI_P.essays * 100;
  var AI_L0 = AI_P.leak0 / AI_P.chats * 100, AI_L1 = AI_P.leak1 / AI_P.chats * 100;
  if (AI_OFF2 !== 16 || AI_EX !== 62 || AI_W1 !== 92 || AI_L0 !== 3 || AI_L1 !== 0.6 || AI_P.exact > AI_P.within1) throw new Error('genai-in-education: data');
  var AI_UI = ids('tedtech-a3-u', 2), AI_RI = ids('tedtech-a3-r', 4), AI_GI = ids('tedtech-a3-g', 4), AI_GW = ids('tedtech-a3-gw', 3);
  var AI_ALL = AI_UI.concat(AI_RI, AI_GI, ['tedtech-a3-gl', 'tedtech-a3-l0', 'tedtech-a3-l1', 'tedtech-a3-side', 'tedtech-a3-moral']);
  var aiSide = function (a, html) { a.text('tedtech-a3-side', html); };
  var aiHot = function (a, list) { mark(a, AI_UI.concat(AI_RI, AI_GI), list, 'tedtech-on'); };
  var AI_GX = function (k) { return 20 + k * 128; };
  var AI_BASE = AI_UI.concat(AI_RI).join(' ');
  var AI_PIPE = AI_GI.join(' ') + ' tedtech-a3-gl';
  S.push({
    level: 'adv', id: 'genai-in-education', title: 'Generative AI in Education', pillar: 'Digital & AI', file: 'genai.md',
    tag: 'Generative AI can tutor and save teachers time, but it can also be wrong, help cheating and leak data. <b>Guardrails and evaluation</b> decide if it helps.',
    code: ai.code,
    html: svg(AI_GW.map(function (id, k) { var x = AI_GX(k) + 118; return wire(id, 'M ' + x + ' 254 L ' + (x + 8) + ' 254', {}); }).join('')) +
      AI_U.map(function (r, k) {
        return I(AI_UI[k], 20, 30 + k * 84, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 240, h: 74, cls: 'tedtech-box ' + r[2] + ' hidden' });
      }).join('') +
      AI_R.map(function (r, k) {
        return I(AI_RI[k], 276 + (k % 2) * 124, 30 + Math.floor(k / 2) * 84, '<b>' + r[0] + '</b>', { w: 116, h: 74, cls: 'tedtech-box ' + r[1] + ' hidden' });
      }).join('') +
      I('tedtech-a3-gl', 20, 202, 'Guardrail pipeline: request → answer', { w: 400, cls: 'tedtech-cap hidden' }) +
      AI_G.map(function (r, k) {
        return I(AI_GI[k], AI_GX(k), 226, '<b>' + r[0] + '</b>', { w: 118, h: 56, cls: 'tedtech-box ' + r[1] + ' hidden' });
      }).join('') +
      I('tedtech-a3-l0', 20, 302, kpi('Full answers, before', AI_L0.toFixed(1) + '%', f('{0} of {1} chats', AI_P.leak0, num(AI_P.chats))), { w: 180, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-a3-l1', 212, 302, kpi('After new tutor rules', AI_L1.toFixed(1) + '%', f('{0} of {1} chats', AI_P.leak1, num(AI_P.chats))), { w: 180, cls: 'tedtech-kpi green hidden' }) +
      I('tedtech-a3-side', 536, 30, '', { w: 244, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-a3-moral', 0, 404, 800, 'AI drafts, people decide: measure it before you trust it'),
    steps: [
      { line: ai.at('h1', 'u1'), say: 'For <b>students</b>, generative AI can give step-by-step hints, endless practice, and quick feedback on a draft.', run: function (a) {
        aiHot(a, [AI_UI[0]]);
        aiSide(a, hd('Good student uses') + li('Hints that make the learner think.') + li('Practice at the right level.') + li('Feedback before the teacher sees the final draft.'));
        paint(a, AI_ALL, AI_UI[0] + ' tedtech-a3-side');
      }, wait: 3800 },
      { line: ai.at('u2'), say: 'For <b>teachers</b>, it drafts questions, rubric feedback and letters home, giving back time for teaching.', run: function (a) {
        aiHot(a, [AI_UI[1]]);
        aiSide(a, hd('Good teacher uses') + li('First drafts of quizzes, checked by the teacher.') + li('Rubric-based comments on essays.') + li('Admin: notices, summaries, translations for families.'));
        paint(a, AI_ALL, AI_UI.join(' ') + ' tedtech-a3-side');
      }, wait: 3800 },
      { line: ai.at('h2', 'r1', 'r2'), say: 'Risks: the model can be <b>wrong with confidence</b>, and students can let it <b>write the homework</b>.', run: function (a) {
        aiHot(a, [AI_RI[0], AI_RI[1]]);
        aiSide(a, hd('Accuracy and integrity') + li('A wrong explanation can teach a misconception.', 'tedtech-bad') + li('Redesign tasks: drafts, oral checks, work done in class.'));
        paint(a, AI_ALL, AI_UI.join(' ') + ' ' + AI_RI.slice(0, 2).join(' ') + ' tedtech-a3-side');
      }, wait: 4000 },
      { line: ai.at('r3', 'r4'), say: 'Student names and personal details typed into prompts are a <b>privacy</b> risk. Bias in outputs and <b>over-reliance</b> also harm learning.', run: function (a) {
        aiHot(a, [AI_RI[2], AI_RI[3]]);
        aiSide(a, hd('Privacy, bias, reliance') + li('Know where prompts go and whether they are used to train models.') + li('Check outputs for unfair assumptions.') + li('Learners must still do the thinking.'));
        paint(a, AI_ALL, AI_BASE + ' tedtech-a3-side');
      }, wait: 4000 },
      { line: ai.at('h3', 'g1', 'g2'), say: 'Guardrails form a pipeline. First <b>strip personal data</b> from the request, then apply <b>tutor rules</b>: give hints and ask questions, never the full answer.', run: function (a) {
        aiHot(a, [AI_GI[0], AI_GI[1]]);
        aiSide(a, hd('Before the model') + li('Replace names with placeholders.') + li('System instructions: "Guide with hints; do not give the final answer."'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-side');
        wires(a, AI_GW, AI_GW.join(' '));
        a.send(AI_GI[0], AI_GI[1], 'Q', 'blue');
      }, wait: 4200 },
      { line: ai.at('g3'), say: 'After the model, an <b>output check</b> catches full answers and unsafe text, and a <b>teacher reviews</b> anything that counts toward a grade.', run: function (a) {
        aiHot(a, [AI_GI[2], AI_GI[3]]);
        aiSide(a, hd('After the model') + li('Automatic checks: a full solution? off-topic? unsafe?') + li('Teacher review for grades and reports.') + li('Keep logs to find problems.'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-side');
        wires(a, AI_GW, AI_GW.join(' '));
        a.send(AI_GI[2], AI_GI[3], 'A', 'green');
      }, wait: 4200 },
      { line: ai.at('h4', 'p1', 'p2'), say: f('Midori Juku (fictional) tested AI essay scoring on <b>{0} essays</b>. Same score as the teacher: {1}%. Within one point: {2}%. Off by two or more: {3} essays.', AI_P.essays, AI_EX, AI_W1, AI_OFF2), run: function (a) {
        aiHot(a, []);
        var sc = 1;
        aiSide(a, hd('Essay pilot') + cap(f('Same score: {0} ({1}%)', AI_P.exact, AI_EX)) + bar(Math.round(AI_P.exact * sc), 'green', String(AI_P.exact)) +
          cap(f('Within 1 point: {0} ({1}%)', AI_P.within1, AI_W1)) + bar(Math.round(AI_P.within1 * sc), 'blue', String(AI_P.within1)) +
          cap(f('Off by 2+: {0}', AI_OFF2)) + bar(Math.round(AI_OFF2 * sc), 'red', String(AI_OFF2)) +
          li('Decision: AI writes a <b>draft</b>; the teacher sets the final score.', 'tedtech-ok'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-side');
        wires(a, AI_GW, AI_GW.join(' '));
      }, wait: 4800 },
      { line: ai.at('p3'), say: f('They also read <b>{0}</b> hint-tutor chats. In {1}% the tutor gave the full answer; after rewriting the tutor rules, <b>{2}%</b>.', num(AI_P.chats), AI_L0.toFixed(1), AI_L1.toFixed(1)), run: function (a) {
        aiHot(a, [AI_GI[1]]);
        aiSide(a, hd('Measure, change, measure') + li('Sample real chats, label them, count failures.') + li('Change one thing, re-measure.') + li('Keep the test set to check every new model version.'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-l0 tedtech-a3-l1 tedtech-a3-side');
        wires(a, AI_GW, AI_GW.join(' '));
      }, wait: 4400 },
      { line: ai.at('h5', 't1'), say: 'Use AI where a person stays in charge. Japan\'s education ministry has published guidelines for generative AI in schools (2023, revised 2024).', run: function (a) {
        aiHot(a, []);
        aiSide(a, hd('Before rollout') + li('Clear use policy for students and teachers.') + li('Data and privacy terms checked.') + li('An evaluation set with pass/fail targets.') + li('Teacher training on limits.'));
        paint(a, AI_ALL, AI_BASE + ' ' + AI_PIPE + ' tedtech-a3-l0 tedtech-a3-l1 tedtech-a3-side tedtech-a3-moral');
        wires(a, AI_GW, AI_GW.join(' '));
      }, wait: 4200 }
    ]
  });

  function num(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'student-data-privacy': {
      facts: [['個人情報保護法', 'Japan\'s Act on the Protection of Personal Information'], ['FERPA', 'US law on the privacy of student education records'],
        ['COPPA', 'US law requiring verifiable parental consent before collecting data from children under 13 online'], ['GDPR Article 8', 'EU rule: parental consent for online services below 16, or a national age between 13 and 16'],
        ['Least privilege', 'Each account can see only what its role needs']],
      pitfalls: ['Collecting data "in case it is useful later", with no stated purpose.', 'Giving every staff account access to the whole school.', 'A vendor contract that says nothing about deletion when the contract ends.',
        'Using learning data for advertising or unrelated profiling.'],
      uses: ['Answering the security questionnaire of a board of education.', 'Writing a data inventory and retention policy for an EdTech product.'],
      interview: [{ q: 'A board of education asks how you protect student data. What do you say?', a: 'We keep an inventory by tier (directory, learning records, sensitive), collect only what the service needs, use role-based access so a teacher sees only their class, encrypt data and log access, use data only to provide the service, delete it on a fixed schedule after the contract ends, and have a tested breach plan with clear notification steps.' }]
    },
    'adaptive-learning': {
      facts: [['Skill map', 'A graph of skills and their prerequisites'], ['Mastery', 'Evidence that a learner can reliably use a skill, e.g. 4 of the last 5 correct'],
        ['Spaced review', 'Reviews at growing intervals to slow forgetting'], ['Knowledge tracing', 'Models that estimate the probability a learner knows each skill']],
      pitfalls: ['Mis-tagged items that send learners down the wrong path.', 'Endless remedial loops with no teacher alert.', 'A black-box path that teachers cannot see or change.'],
      uses: ['Maths and language practice apps.', 'Corporate compliance training that skips modules a learner already knows.'],
      interview: [{ q: 'A learner keeps failing percentages. What should an adaptive system do?', a: 'Check the prerequisites (ratios, fractions) with a short diagnostic, teach the gap, then return to percentages. It should cap remedial loops and alert the teacher if the learner is still stuck.' }]
    },
    'genai-in-education': {
      facts: [['Hallucination', 'Fluent but false output from a language model'], ['Guardrail', 'A rule or check before or after the model that limits harmful outputs'],
        ['Evaluation set', 'Fixed, labelled examples used to measure a system before and after each change'], ['Human in the loop', 'A person reviews or approves AI output before it has effect']],
      pitfalls: ['Letting AI scores count toward grades without teacher review.', 'Typing student names and details into tools with unclear data terms.', 'Judging quality from a few demos instead of a measured sample.'],
      uses: ['Hint tutors in practice apps.', 'Drafting rubric feedback that teachers edit.', 'Translating school notices for families.'],
      interview: [{ q: 'How would you check that an AI hint tutor does not give away answers?', a: 'Build a labelled sample of real chats, count how often the tutor gives a full solution, change the instructions or add an output check, then measure again on the same set. Keep the set to re-test every model update, and keep logs so teachers can report problems.' }]
    }
  });
})();
