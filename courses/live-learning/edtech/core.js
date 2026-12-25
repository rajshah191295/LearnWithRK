/* Education & EdTech track: Foundations lessons (level 'core').
 * Who pays and who uses in each education market, the education value chain, and how EdTech companies make money.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. Japan facts are structural, as of 2026.
 * CSS: core.css (shared kit classes tedtech-, this level's ids tedtech-c*). */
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
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="tedtech-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tedtech-moral hidden' }); };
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
  var side = function (a, id, html) { a.text(id, html); };

  var S = [];

  /* ======================= 1. Who pays, who decides, who uses ======================= */
  var wp = notes('edu-who-pays', [
    ['h1', '# Who pays, who decides, who uses'],
    ['q1', 'Ask three questions for every segment'],
    ['b1', ''],
    ['h2', '# Five segments'],
    ['s0', 'Public schools: taxpayers pay, boards decide'],
    ['s1', 'Cram schools (juku): parents pay, students use'],
    ['s2', 'Universities: tuition, subsidies and grants'],
    ['s3', 'Corporate learning: employers pay for skills'],
    ['s4', 'Consumer apps: the learner is all three'],
    ['b2', ''],
    ['h3', '# How each is sold'],
    ['m1', 'Tenders (B2G), licences (B2B), app stores (B2C)'],
    ['b3', ''],
    ['h4', '# Why it matters'],
    ['w1', 'Payer and user differ in 4 of 5 segments'],
    ['w2', 'Sell to the buyer, design for the user'],
    ['w3', 'Budgets and the school year set the pace']
  ]);
  /* [segment, payer, decider, user, how sold, Japanese, reading, tone] */
  var WP = [
    ['Public schools', 'Taxpayers, via government', 'Board of education', 'Students and teachers', 'Public tender (B2G)', '公立学校', 'kouritsu gakkou', 'blue'],
    ['Cram schools (juku)', 'Parents', 'Parents', 'Students', 'Local shop-front, word of mouth', '学習塾', 'gakushuu juku', 'amber'],
    ['Universities', 'Students, state, grants', 'IT office and faculty', 'Students and faculty', 'Campus licence (B2B)', '大学', 'daigaku', 'purple'],
    ['Corporate learning', 'Employer', 'HR / learning team', 'Employees', 'Enterprise contract (B2B)', '企業研修', 'kigyou kenshuu', 'green'],
    ['Consumer apps', 'The learner', 'The learner', 'The learner', 'App store, freemium (B2C)', '個人向け学習アプリ', 'kojin-muke gakushuu apuri', 'red']
  ];
  var WP_GAP = WP.filter(function (r) { return r[1] !== r[3]; }).length;
  if (WP.length !== 5 || WP_GAP !== 4) throw new Error('edu-who-pays: data');
  var WP_Y = function (k) { return 66 + k * 58; };
  var WP_S = ids('tedtech-c1-s', 5), WP_P = ids('tedtech-c1-p', 5), WP_D = ids('tedtech-c1-d', 5), WP_U = ids('tedtech-c1-u', 5);
  var WP_H = ['tedtech-c1-h0', 'tedtech-c1-h1', 'tedtech-c1-h2', 'tedtech-c1-h3'];
  var WP_ALL = WP_S.concat(WP_P, WP_D, WP_U, WP_H, ['tedtech-c1-side', 'tedtech-c1-gap', 'tedtech-c1-moral']);
  var wpRows = function (n) { var out = []; for (var k = 0; k < n; k++) out.push(WP_S[k], WP_P[k], WP_D[k], WP_U[k]); return WP_H.join(' ') + ' ' + out.join(' '); };
  /* mode: 'base' | 'sold' | 'jp' */
  var wpCells = function (a, mode) {
    a.text('tedtech-c1-h2', mode === 'sold' ? 'How it is sold' : 'Who decides');
    WP.forEach(function (r, k) {
      a.text(WP_S[k], mode === 'jp' ? '<b>' + r[5] + '</b>' : '<b>' + r[0] + '</b>');
      a.text(WP_D[k], mode === 'sold' ? r[4] : r[2]);
    });
  };
  var wpGap = function (a, on) {
    var all = WP_P.concat(WP_U), hit = [];
    WP.forEach(function (r, k) { if (r[1] !== r[3]) hit.push(WP_P[k], WP_U[k]); });
    mark(a, all, on ? hit : [], 'tedtech-on');
  };
  var wpHtml = function () {
    var cols = [[20, 140], [170, 110], [290, 110], [410, 104]];
    var h = ['Segment', 'Who pays', 'Who decides', 'Who uses'].map(function (t, c) {
      return I(WP_H[c], cols[c][0], 34, t, { w: cols[c][1], cls: 'tedtech-hdr hidden' });
    }).join('');
    return h + WP.map(function (r, k) {
      var y = WP_Y(k), o = { h: 50 };
      return I(WP_S[k], cols[0][0], y, '<b>' + r[0] + '</b>', { w: cols[0][1], h: 50, cls: 'tedtech-cell tedtech-c1-seg ' + r[7] + ' hidden' }) +
        I(WP_P[k], cols[1][0], y, r[1], { w: cols[1][1], h: o.h, cls: 'tedtech-cell red hidden' }) +
        I(WP_D[k], cols[2][0], y, r[2], { w: cols[2][1], h: o.h, cls: 'tedtech-cell gray hidden' }) +
        I(WP_U[k], cols[3][0], y, r[3], { w: cols[3][1], h: o.h, cls: 'tedtech-cell blue hidden' });
    }).join('');
  };
  S.push({
    level: 'core', id: 'edu-who-pays', title: 'Who Pays, Who Decides, Who Uses', pillar: 'Market', file: 'who-pays.md',
    tag: 'Education is five markets, not one. In most of them the person who <b>pays</b> is not the person who <b>uses</b> the product.',
    code: wp.code,
    html: wpHtml() +
      I('tedtech-c1-gap', 20, 360, f('Payer and user differ in {0} of {1} segments', WP_GAP, WP.length), { w: 494, cls: 'tedtech-tag red hidden' }) +
      I('tedtech-c1-side', 530, 34, '', { w: 250, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-c1-moral', 0, 402, 800, 'Sell to the person who decides, design for the person who learns'),
    steps: [
      { line: wp.at('h1', 'q1'), say: 'Before building anything for education, ask three questions: <b>who pays</b>, <b>who decides</b> to buy, and <b>who uses</b> it every day.', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('Three questions') + li('<b>Pays</b>: whose budget the money comes from.') + li('<b>Decides</b>: who signs the order.') + li('<b>Uses</b>: who opens it every day.'));
        paint(a, WP_ALL, WP_H.join(' ') + ' tedtech-c1-side');
      }, wait: 3800 },
      { line: wp.at('s0'), say: 'In <b>public schools</b> taxpayers pay through the government, the <b>board of education</b> decides, and students and teachers use the product.', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('Public schools') + li('Purchases follow the <b>public budget year</b> (April to March in Japan).') + li('Buying is often by <b>tender</b>, with strict rules and long lead times.'));
        paint(a, WP_ALL, wpRows(1) + ' tedtech-c1-side');
        a.flash(WP_S[0]);
      }, wait: 4000 },
      { line: wp.at('s1'), say: 'In <b>cram schools</b> (juku) parents pay the monthly fee and choose the school; the student sits in the class.', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('Cram schools (juku)') + li('Private, after-school classes, often for <b>entrance exams</b>.') + li('Parents judge by <b>results</b>: exam passes and test scores.'));
        paint(a, WP_ALL, wpRows(2) + ' tedtech-c1-side');
        a.flash(WP_S[1]);
      }, wait: 4000 },
      { line: wp.at('s2'), say: '<b>Universities</b> mix tuition, state subsidies and research grants. The IT office and faculty committees choose systems.', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('Universities') + li('Many voices in one decision: IT, faculty, students\' office.') + li('Systems, once chosen, stay for <b>years</b>.'));
        paint(a, WP_ALL, wpRows(3) + ' tedtech-c1-side');
        a.flash(WP_S[2]);
      }, wait: 4000 },
      { line: wp.at('s3'), say: 'In <b>corporate learning</b> the employer pays for skills and compliance training; HR picks the tools; employees take the courses.', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('Corporate learning') + li('Bought for a business goal: <b>skills</b>, onboarding, required compliance courses.') + li('Learners are busy adults: short lessons win.'));
        paint(a, WP_ALL, wpRows(4) + ' tedtech-c1-side');
        a.flash(WP_S[3]);
      }, wait: 4000 },
      { line: wp.at('s4'), say: 'With <b>consumer apps</b> one person pays, decides and learns. Buying is quick, but so is leaving.', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('Consumer apps') + li('Language apps, exam practice, hobby courses.') + li('Usually <b>freemium</b>: free to start, pay to unlock.'));
        paint(a, WP_ALL, wpRows(5) + ' tedtech-c1-side');
        a.flash(WP_S[4]);
      }, wait: 3800 },
      { line: wp.at('w1', 'w2'), say: f('In <b>{0} of {1}</b> segments the payer is not the user. You must convince one person and delight another.', WP_GAP, WP.length), run: function (a) {
        wpCells(a, 'base'); wpGap(a, true);
        side(a, 'tedtech-c1-side', hd('Two audiences') + li('The <b>buyer</b> wants proof: results, safety, price.') + li('The <b>user</b> wants it to be easy and worth the time.'));
        paint(a, WP_ALL, wpRows(5) + ' tedtech-c1-side tedtech-c1-gap');
      }, wait: 4200 },
      { line: wp.at('h3', 'm1', 'w3'), say: 'So each segment is <b>sold differently</b>: public tenders, campus and enterprise licences, or app stores.', run: function (a) {
        wpCells(a, 'sold'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('Sales motion') + li('<b>B2G</b>: business to government, slow and rule-bound.') + li('<b>B2B</b>: business to institution or company.') + li('<b>B2C</b>: business to consumer.'));
        paint(a, WP_ALL, wpRows(5) + ' tedtech-c1-side');
        a.flash(WP_D.join(' '));
      }, wait: 4200 },
      { line: wp.at('h2'), say: 'In Japanese market reports you will meet these segment names.', run: function (a) {
        wpCells(a, 'jp'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('In Japanese') + li(jp('公立学校', 'kouritsu gakkou', 'public school')) + li(jp('学習塾', 'gakushuu juku', 'cram school')) +
          li(jp('教育委員会', 'kyouiku iinkai', 'board of education')) + li(jp('企業研修', 'kigyou kenshuu', 'corporate training')));
        paint(a, WP_ALL, wpRows(5) + ' tedtech-c1-side tedtech-c1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The education value chain ======================= */
  var vc = notes('edu-value-chain', [
    ['h1', '# The education value chain'],
    ['l0', '1. Standards: what must be learned'],
    ['l1', '2. Content: textbooks, video, exercises'],
    ['l2', '3. Delivery: teachers, classes, the LMS'],
    ['l3', '4. Practice and support: homework, tutors'],
    ['l4', '5. Assessment: quizzes, tests, exams'],
    ['l5', '6. Credential and outcome: diploma, job'],
    ['b1', ''],
    ['h2', '# Two kinds of assessment'],
    ['fo', 'Formative: during learning, to adjust teaching'],
    ['su', 'Summative: at the end, to grade or certify'],
    ['b2', ''],
    ['h3', '# Takeaway'],
    ['t1', 'EdTech sells into one link'],
    ['t2', 'but must fit the whole chain']
  ]);
  /* [stage, who does it, where EdTech plugs in, tone] */
  var VC = [
    ['Standards', 'Ministry, exam boards', 'Curriculum mapping, tagging content to standards', 'gray'],
    ['Content', 'Publishers, teachers', 'Digital textbooks, video, item banks', 'blue'],
    ['Delivery', 'Teachers, lecturers', 'LMS, classroom tools, video classes', 'purple'],
    ['Practice & support', 'Juku, tutors, parents', 'Practice apps, AI tutors', 'amber'],
    ['Assessment', 'Teachers, test bodies', 'Online tests, auto-scoring, analytics', 'red'],
    ['Credential & outcome', 'Schools, employers', 'Digital certificates and badges', 'green']
  ];
  if (VC.length !== 6) throw new Error('edu-value-chain: data');
  var VC_X = function (k) { return 20 + k * 132; };
  var VC_B = ids('tedtech-c2-b', 6), VC_W = ids('tedtech-c2-w', 6), VC_E = ids('tedtech-c2-e', 6), VC_A = ids('tedtech-c2-a', 5);
  var VC_WIRES = VC_A.concat(['tedtech-c2-loop']);
  var VC_ALL = VC_B.concat(VC_W, VC_E, ['tedtech-c2-lw', 'tedtech-c2-le', 'tedtech-c2-ll', 'tedtech-c2-note', 'tedtech-c2-moral']);
  var vcUpTo = function (n, extra) {
    var on = [];
    for (var k = 0; k < n; k++) on.push(VC_B[k], VC_W[k], VC_E[k]);
    return on.join(' ') + ' tedtech-c2-lw tedtech-c2-le tedtech-c2-note' + (extra ? ' ' + extra : '');
  };
  var vcArrows = function (n) { return VC_A.slice(0, Math.max(0, n - 1)).join(' '); };
  var vcOn = function (a, k) { mark(a, VC_B, k < 0 ? [] : [VC_B[k]], 'tedtech-on'); };
  var vcNote = function (a, h, t) { a.text('tedtech-c2-note', hd(h) + li(t)); };
  var vcStep = function (k, line, say, h, t) {
    return { line: line, say: say, run: function (a) {
      vcOn(a, k); vcNote(a, h, t);
      paint(a, VC_ALL, vcUpTo(k + 1));
      wires(a, VC_WIRES, vcArrows(k + 1));
    }, wait: 3800 };
  };
  S.push({
    level: 'core', id: 'edu-value-chain', title: 'The Education Value Chain', pillar: 'Market', file: 'value-chain.md',
    tag: 'Learning passes through six links, from <b>standards</b> to <b>outcomes</b>. Every EdTech product lives in one of them.',
    code: vc.code,
    html: svg(VC_A.map(function (id, k) { var x = VC_X(k) + 118; return wire(id, 'M ' + x + ' 106 L ' + (x + 13) + ' 106', {}); }).join('') +
        wire('tedtech-c2-loop', 'M ' + (VC_X(4) + 59) + ' 62 L ' + (VC_X(4) + 59) + ' 38 L ' + (VC_X(2) + 59) + ' 38 L ' + (VC_X(2) + 59) + ' 60', { cls: 'dashed' })) +
      I('tedtech-c2-ll', VC_X(2) + 70, 14, 'Results feed back into teaching', { w: 250, cls: 'tedtech-cap tedtech-c hidden' }) +
      VC.map(function (r, k) {
        return I(VC_B[k], VC_X(k), 64, '<small>' + (k + 1) + '</small><b>' + r[0] + '</b>', { w: 118, h: 84, cls: 'tedtech-box ' + r[3] + ' hidden' }) +
          I(VC_W[k], VC_X(k), 160, r[1], { w: 118, h: 46, cls: 'tedtech-cell gray hidden' }) +
          I(VC_E[k], VC_X(k), 214, r[2], { w: 118, h: 64, cls: 'tedtech-cell purple hidden' });
      }).join('') +
      I('tedtech-c2-lw', 20, 286, 'Gray: who does it', { w: 250, cls: 'tedtech-tag gray hidden' }) +
      I('tedtech-c2-le', 284, 286, 'Purple: where EdTech plugs in', { w: 300, cls: 'tedtech-tag purple hidden' }) +
      I('tedtech-c2-note', 20, 322, '', { w: 760, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-c2-moral', 0, 404, 800, 'EdTech sells into one link, but it must fit the whole chain'),
    steps: [
      vcStep(0, vc.at('h1', 'l0'), 'It starts with <b>standards</b>: what learners must know at each age. In Japan this is the national <b>Course of Study</b>.', 'Standards',
        'Japan\'s Course of Study (学習指導要領) is set by the education ministry and revised about once a decade. Tools that tag content to it are easier to sell to schools.'),
      vcStep(1, vc.at('l1'), '<b>Content</b> turns standards into textbooks, videos and exercises. School textbooks in Japan must pass a government review.', 'Content',
        'Publishers write the textbooks; teachers add their own worksheets. Digital textbooks and item banks are the EdTech version.'),
      vcStep(2, vc.at('l2'), '<b>Delivery</b> is the teaching itself: classes, lectures and the <b>LMS</b> where courses live online.', 'Delivery',
        'An LMS (learning management system) holds course pages, assignments and the gradebook. It is the hub most other tools connect to.'),
      vcStep(3, vc.at('l3'), '<b>Practice and support</b> happens around the class: homework, juku, tutors and practice apps.', 'Practice and support',
        'This link is the biggest consumer market: families pay for extra practice. AI tutors compete here too.'),
      vcStep(4, vc.at('l4'), '<b>Assessment</b> checks what was learned, from quick quizzes to national entrance exams.', 'Assessment',
        'Online tests save marking time and produce data. The data is only useful if the questions are well designed (see the Intermediate level).'),
      vcStep(5, vc.at('l5'), 'Finally a <b>credential</b> (diploma, degree, certificate) leads to an <b>outcome</b>: the next school or a job.', 'Credential and outcome',
        'Employers and universities trust credentials. Digital certificates make them easy to verify and share.'),
      { line: vc.at('h2', 'fo'), say: 'Assessment results should flow <b>back into teaching</b>. A quiz used this way is <b>formative</b> assessment.', run: function (a) {
        vcOn(a, 4); vcNote(a, 'The feedback loop', 'Formative assessment happens during learning: the teacher sees the gaps and changes the next lesson.');
        paint(a, VC_ALL, vcUpTo(6, 'tedtech-c2-ll'));
        wires(a, VC_WIRES, VC_WIRES.join(' '));
      }, wait: 4000 },
      { line: vc.at('su'), say: 'An end-of-term test or an entrance exam is <b>summative</b>: it grades or certifies, and rarely changes teaching.', run: function (a) {
        vcOn(a, 5); vcNote(a, 'Summative', 'Summative assessment judges at the end. High stakes (grades, admission) means security and fairness matter most.');
        paint(a, VC_ALL, vcUpTo(6, 'tedtech-c2-ll'));
        wires(a, VC_WIRES, VC_WIRES.join(' '));
      }, wait: 4000 },
      { line: vc.at('h3', 't1', 't2'), say: 'A product sold into one link must still <b>fit the others</b>: the standards it maps to, the LMS it plugs into, the exams it prepares for.', run: function (a) {
        vcOn(a, -1); vcNote(a, 'Fit the chain', 'Ask of any product: which standard, which content, which LMS, which assessment, which outcome?');
        paint(a, VC_ALL, vcUpTo(6, 'tedtech-c2-ll tedtech-c2-moral'));
        wires(a, VC_WIRES, VC_WIRES.join(' '));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. How EdTech makes money ======================= */
  var rv = notes('edtech-revenue', [
    ['h1', '# How EdTech makes money'],
    ['b1', ''],
    ['h2', '# Consumer app (B2C), Hikari Learn'],
    ['c1', 'Monthly active learners: 20,000'],
    ['c2', 'Paying: 5% = 1,000 at ¥1,200 a month'],
    ['c3', 'MRR = 1,000 × ¥1,200 = ¥1.2 million'],
    ['c4', 'Churn 8% a month: average life 12.5 months'],
    ['c5', 'LTV ¥15,000 vs CAC ¥6,000 = 2.5×'],
    ['b2', ''],
    ['h3', '# School licences (B2B)'],
    ['s1', '40 schools × 500 students × ¥3,000 a year'],
    ['s2', 'ARR = ¥60 million, 92% renew'],
    ['s3', 'Sales cycle about 9 months'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Consumers buy fast and leave fast'],
    ['t2', 'Institutions buy slowly and stay']
  ]);
  var RV = { mal: 20000, conv: 5, price: 1200, churn: 8, cac: 6000, schools: 40, students: 500, fee: 3000, renew: 92, cycle: 9 };
  var RV_PAID = RV.mal * RV.conv / 100, RV_MRR = RV_PAID * RV.price, RV_ARR = RV_MRR * 12;
  var RV_LIFE = 100 / RV.churn, RV_LTV = RV.price * RV_LIFE, RV_RATIO = RV_LTV / RV.cac;
  var RV_B2B = RV.schools * RV.students * RV.fee, RV_SEATS = RV.schools * RV.students;
  if (RV_PAID !== 1000 || RV_MRR !== 1200000 || RV_ARR !== 14400000 || RV_LIFE !== 12.5 || RV_LTV !== 15000 || RV_RATIO !== 2.5 ||
    RV_B2B !== 60000000 || RV_SEATS !== 20000) throw new Error('edtech-revenue: data');
  var RV_BW = 220, RV_PW = Math.max(14, Math.round(RV_BW * RV.conv / 100));
  var RV_CW = Math.round(RV_BW * RV_ARR / RV_B2B);
  var RV_ALL = ['tedtech-c3-hc', 'tedtech-c3-hb', 'tedtech-c3-l0', 'tedtech-c3-b0', 'tedtech-c3-l1', 'tedtech-c3-b1', 'tedtech-c3-mrr', 'tedtech-c3-arr',
    'tedtech-c3-ltv', 'tedtech-c3-cac', 'tedtech-c3-s0', 'tedtech-c3-s1', 'tedtech-c3-s2', 'tedtech-c3-barr', 'tedtech-c3-ren', 'tedtech-c3-side', 'tedtech-c3-moral'];
  var RV_C = 'tedtech-c3-hc tedtech-c3-l0 tedtech-c3-b0 tedtech-c3-l1 tedtech-c3-b1 tedtech-c3-mrr tedtech-c3-arr tedtech-c3-ltv tedtech-c3-cac';
  var RV_B = 'tedtech-c3-hb tedtech-c3-s0 tedtech-c3-s1 tedtech-c3-s2 tedtech-c3-barr tedtech-c3-ren';
  var kpi = function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); };
  var rvSide = function (a, html) { side(a, 'tedtech-c3-side', html); };
  var cmpBar = function (label, w, t, v) {
    return '<div class="tedtech-cap" style="margin-top:6px">' + label + '</div><div class="tedtech-bar ' + t + '" style="position:relative;width:' + w + 'px;height:22px"><span>' + v + '</span></div>';
  };
  S.push({
    level: 'core', id: 'edtech-revenue', title: 'How EdTech Makes Money', pillar: 'Business', file: 'revenue.md',
    tag: 'Two common models side by side: a <b>consumer subscription</b> and <b>per-student school licences</b>, with the numbers that decide if each works.',
    code: rv.code,
    html:
      I('tedtech-c3-hc', 20, 18, 'Consumer app (B2C)', { w: 240, cls: 'tedtech-tag red hidden' }) +
      I('tedtech-c3-hb', 278, 18, 'School licences (B2B)', { w: 230, cls: 'tedtech-tag blue hidden' }) +
      I('tedtech-c3-l0', 20, 56, f('Monthly active learners {0}', num(RV.mal)), { w: 240, cls: 'tedtech-cap hidden' }) +
      I('tedtech-c3-b0', 20, 76, '', { w: RV_BW, h: 22, cls: 'tedtech-bar gray hidden' }) +
      I('tedtech-c3-l1', 20, 106, f('Paying {0} ({1}%)', num(RV_PAID), RV.conv), { w: 240, cls: 'tedtech-cap hidden' }) +
      I('tedtech-c3-b1', 20, 126, '', { w: RV_PW, h: 22, cls: 'tedtech-bar red hidden' }) +
      I('tedtech-c3-mrr', 20, 162, kpi('MRR', '¥' + num(RV_MRR / 1e6, 1) + 'M', f('{0} × ¥{1}', num(RV_PAID), num(RV.price))), { w: 115, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-c3-arr', 145, 162, kpi('ARR', '¥' + num(RV_ARR / 1e6, 1) + 'M', 'MRR × 12'), { w: 115, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-c3-ltv', 20, 252, kpi('LTV', '¥' + num(RV_LTV), f('¥{0} × {1} months', num(RV.price), RV_LIFE)), { w: 115, cls: 'tedtech-kpi amber hidden' }) +
      I('tedtech-c3-cac', 145, 252, kpi('LTV ÷ CAC', RV_RATIO + '×', f('CAC ¥{0}', num(RV.cac))), { w: 115, cls: 'tedtech-kpi amber hidden' }) +
      I('tedtech-c3-s0', 278, 56, kpi('Schools', String(RV.schools), ''), { w: 72, cls: 'tedtech-kpi tedtech-sm blue hidden' }) +
      I('tedtech-c3-s1', 357, 56, kpi('Students each', String(RV.students), ''), { w: 72, cls: 'tedtech-kpi tedtech-sm blue hidden' }) +
      I('tedtech-c3-s2', 436, 56, kpi('Per student', '¥' + num(RV.fee), 'a year'), { w: 72, cls: 'tedtech-kpi tedtech-sm blue hidden' }) +
      I('tedtech-c3-barr', 278, 162, kpi('ARR', '¥' + num(RV_B2B / 1e6) + 'M', f('{0} seats × ¥{1}', num(RV_SEATS), num(RV.fee))), { w: 230, cls: 'tedtech-kpi blue hidden' }) +
      I('tedtech-c3-ren', 278, 252, kpi('Renewal', RV.renew + '%', f('sales cycle about {0} months', RV.cycle)), { w: 230, cls: 'tedtech-kpi green hidden' }) +
      I('tedtech-c3-side', 528, 18, '', { w: 252, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-c3-moral', 0, 402, 800, 'Consumers buy fast and leave fast; institutions buy slowly and stay'),
    steps: [
      { line: rv.at('h1'), say: 'EdTech companies earn money in a few repeatable ways. We follow two fictional products: <b>Hikari Learn</b>, a consumer app, and its <b>school edition</b>.', run: function (a) {
        rvSide(a, hd('Two models') + li('<b>B2C</b>: each learner subscribes.') + li('<b>B2B</b>: a school pays per student per year.'));
        paint(a, RV_ALL, 'tedtech-c3-hc tedtech-c3-hb tedtech-c3-side');
      }, wait: 3600 },
      { line: rv.at('h2', 'c1', 'c2'), say: f('The app is <b>freemium</b>: {0} learners use it each month, and <b>{1}%</b> pay to unlock everything.', num(RV.mal), RV.conv), run: function (a) {
        rvSide(a, hd('Freemium') + li('Free lessons bring learners in.') + li(f('Only {0} of {1} pay: the <b>conversion rate</b> is {2}%.', num(RV_PAID), num(RV.mal), RV.conv)));
        paint(a, RV_ALL, 'tedtech-c3-hc tedtech-c3-hb tedtech-c3-l0 tedtech-c3-b0 tedtech-c3-l1 tedtech-c3-b1 tedtech-c3-side');
        a.flash('tedtech-c3-b1');
      }, wait: 3800 },
      { line: rv.at('c3'), say: f('Monthly recurring revenue (<b>MRR</b>) is {0} × ¥{1} = <b>¥{2}</b>, or ¥{3} million a year (ARR).', num(RV_PAID), num(RV.price), num(RV_MRR), num(RV_ARR / 1e6, 1)), run: function (a) {
        rvSide(a, hd('Recurring revenue') + li('<b>MRR</b>: monthly recurring revenue.') + li('<b>ARR</b>: annual recurring revenue = MRR × 12.'));
        paint(a, RV_ALL, 'tedtech-c3-hc tedtech-c3-hb tedtech-c3-l0 tedtech-c3-b0 tedtech-c3-l1 tedtech-c3-b1 tedtech-c3-mrr tedtech-c3-arr tedtech-c3-side');
        a.flash('tedtech-c3-mrr tedtech-c3-arr');
      }, wait: 3800 },
      { line: rv.at('c4', 'c5'), say: f('But <b>{0}%</b> of payers cancel each month, so a learner stays about {1} months. Lifetime value is ¥{2}, only <b>{3}×</b> the cost of winning them.', RV.churn, RV_LIFE, num(RV_LTV), RV_RATIO), run: function (a) {
        rvSide(a, hd('Unit economics') + li(f('<b>LTV</b> (lifetime value) = price × average life = ¥{0}.', num(RV_LTV))) +
          li(f('<b>CAC</b> (customer acquisition cost) = ¥{0} in ads and promotions.', num(RV.cac))) + li('Investors often look for LTV at least <b>3×</b> CAC.', 'tedtech-bad'));
        paint(a, RV_ALL, RV_C + ' tedtech-c3-hb tedtech-c3-side');
        a.flash('tedtech-c3-cac');
      }, wait: 4400 },
      { line: rv.at('h3', 's1'), say: f('The school edition is priced <b>per student per year</b>: {0} schools × {1} students × ¥{2}.', RV.schools, RV.students, num(RV.fee)), run: function (a) {
        rvSide(a, hd('Per-seat licence') + li('The school pays for every enrolled student, used or not.') + li('One contract brings hundreds of learners at once.'));
        paint(a, RV_ALL, RV_C + ' tedtech-c3-hb tedtech-c3-s0 tedtech-c3-s1 tedtech-c3-s2 tedtech-c3-side');
        a.flash('tedtech-c3-s0 tedtech-c3-s1 tedtech-c3-s2');
      }, wait: 3800 },
      { line: rv.at('s2', 's3'), say: f('That is <b>¥{0} million ARR</b>, and {1}% of schools renew. The catch: a sale takes about <b>{2} months</b> and must fit the budget year.', num(RV_B2B / 1e6), RV.renew, RV.cycle), run: function (a) {
        rvSide(a, hd('Slow but sticky') + li('Teachers build lessons around the tool, so switching is painful.') + li('Budgets are set months ahead: miss the window and wait a year.', 'tedtech-bad'));
        paint(a, RV_ALL, RV_C + ' ' + RV_B + ' tedtech-c3-side');
        a.flash('tedtech-c3-barr tedtech-c3-ren');
      }, wait: 4200 },
      { line: rv.at('h1'), say: 'Other models are common too: <b>per-course fees</b>, exam and certificate fees, marketplace commissions, and devices sold with services.', run: function (a) {
        rvSide(a, hd('Other models') + li('<b>Per course</b>: pay once for a course.') + li('<b>Exam and certificate fees</b>.') + li('<b>Marketplace</b>: a cut of each teacher\'s sale.') + li('<b>Hardware + services</b>: devices, set-up, support.'));
        paint(a, RV_ALL, RV_C + ' ' + RV_B + ' tedtech-c3-side');
      }, wait: 4000 },
      { line: rv.at('s2', 'c3'), say: f('Side by side, the school edition brings in about <b>{0}×</b> the revenue of the app, from the same number of learners.', num(RV_B2B / RV_ARR, 1)), run: function (a) {
        rvSide(a, hd('ARR compared') + cmpBar('Consumer app', RV_CW, 'red', '¥' + num(RV_ARR / 1e6, 1) + 'M') + cmpBar('School licences', RV_BW, 'blue', '¥' + num(RV_B2B / 1e6) + 'M') +
          li(f('Both reach about {0} learners.', num(RV.mal))));
        paint(a, RV_ALL, RV_C + ' ' + RV_B + ' tedtech-c3-side');
      }, wait: 4000 },
      { line: rv.at('h4', 't1', 't2'), say: 'Consumer products win on speed and reach; institutional products win on <b>retention</b>. Many companies end up doing both.', run: function (a) {
        rvSide(a, hd('Choose with care') + li('B2C: marketing, quick product changes, fight churn.') + li('B2B: patient sales, procurement, training and support.'));
        paint(a, RV_ALL, RV_C + ' ' + RV_B + ' tedtech-c3-side tedtech-c3-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'edu-who-pays': {
      facts: [['Payer', 'Whose budget the money comes from: taxpayers, parents, employers or the learner'], ['Decider (buyer)', 'Who signs the order: a board of education, a parent, HR, a university IT office'],
        ['User', 'Who uses the product every day: students, teachers, employees'], ['B2G / B2B / B2C', 'Selling to government, to institutions or companies, or to consumers']],
      pitfalls: ['Designing only for the buyer\'s checklist, so students and teachers avoid the product after the contract is signed.', 'Expecting a public-school deal to close in weeks: budgets are set months ahead and tenders take time.',
        'Treating "education" as one market and using one price and one sales team for all segments.'],
      uses: ['Market sizing for an EdTech start-up: estimate each segment separately.', 'Planning a go-to-market: a different message for parents, boards of education and HR teams.'],
      interview: [{ q: 'Why is selling to public schools slower than selling to consumers?', a: 'Public money follows a fixed budget year and procurement rules (often tenders), several people must approve, and the user (student or teacher) is not the buyer, so you must prove value to both.' }]
    },
    'edu-value-chain': {
      facts: [['Course of Study (学習指導要領)', 'Japan\'s national curriculum standard for schools, revised about once a decade'], ['Formative assessment', 'Checking during learning to adjust teaching'],
        ['Summative assessment', 'Judging at the end: grades, certificates, admission'], ['Credential', 'A diploma, degree, certificate or badge that others trust']],
      pitfalls: ['Building content that does not map to the curriculum, so teachers cannot fit it into their lessons.', 'Using a summative test as if it were formative: results arrive too late to change teaching.'],
      uses: ['Positioning a product: "we are a practice tool that maps to the national curriculum and plugs into the school LMS".', 'Partnering: a content company partners with an LMS vendor to reach classrooms.'],
      interview: [{ q: 'What is the difference between formative and summative assessment?', a: 'Formative assessment happens during learning and feeds back into teaching (a quick quiz, a draft with comments). Summative assessment judges at the end (a final exam, an entrance exam) for a grade or certificate.' }]
    },
    'edtech-revenue': {
      facts: [['MRR / ARR', 'Monthly / annual recurring revenue from subscriptions and licences'], ['Conversion rate', 'Share of free users who start paying'],
        ['Churn', 'Share of paying customers who cancel in a period'], ['LTV ÷ CAC', 'Lifetime value compared with the cost of acquiring a customer; 3× is a common target']],
      pitfalls: ['Counting downloads instead of active, paying learners.', 'Ignoring seasonality: consumer study apps often lose users after exams and in holidays.', 'Pricing a school licence without counting the cost of training and support.'],
      uses: ['Board reports for an EdTech company: MRR, churn, net revenue retention.', 'Deciding whether to add a school edition to a consumer app.'],
      interview: [{ q: 'A consumer study app has 8% monthly churn. What does that imply?', a: 'An average paying learner stays about 1 ÷ 0.08 = 12.5 months, so lifetime value is price × 12.5. If acquisition costs are close to that, growth burns cash; you would work on retention (habits, progress, exam goals) before spending more on ads.' }]
    }
  });
})();
