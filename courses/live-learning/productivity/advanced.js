/* Productivity & Habits track — Advanced lessons (level 'adv'): task systems, procrastination,
 * preventing burnout. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (managers wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. Numbers on stage come from fixed
 * data below, with checks that throw if they drift. CSS: advanced.css (pd3-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="pd3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pd3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="pd3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="pd3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pd3-eye" cx="27" cy="18.5" r="1.8"/><circle class="pd3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pd3-mo pd3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pd3-mo pd3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pd3-mo pd3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>',
      { w: 64, cls: 'pd3-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'pd3-hap pd3-sad'); if (m) a.add(id, 'pd3-' + m); };
  /* speech / thought bubble; tail: bl (down-left) or th (thought, no tail) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'pd3-bub pd3-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };
  var r1 = function (x) { return Math.round(x * 10) / 10; };

  var S = [];

  /* ======================= 1. Task Systems ======================= */
  var tsCode = [
    '# Task Systems',
    '(based on David Allen’s GTD method)',
    'Open loops: unfinished things in your head',
    '- They nag you and steal attention',
    '',
    '# 1. Capture',
    '- Everything goes into one inbox',
    '- Keep few inboxes: one notes app, one tray',
    '',
    '# 2. Clarify: is it actionable?',
    'No: trash, reference or someday/maybe',
    'Yes: what is the very next action?',
    '- Under 2 minutes? Do it now',
    '- Someone else’s job? Delegate, then track',
    '- Fixed date or time? Calendar',
    '- Otherwise: next actions list',
    '',
    '# 3. Organise',
    '- Project = anything with 2+ steps',
    '- Every project needs one next action',
    '- Write actions as verbs: “send”, “call”',
    '',
    '# 4. Review (weekly)',
    '- Empty the inbox, update every list',
    '- Check “waiting for” and “someday”',
    '',
    '# Why it works',
    '- You trust the lists, so your head can rest'
  ];
  var tsAt = finder(tsCode, 'task-systems');
  /* buckets: key, name, tone */
  var BK = [['now', 'Done (< 2 min)', 'green'], ['next', 'Next actions', 'blue'], ['cal', 'Calendar', 'purple'],
    ['wait', 'Waiting for', 'amber'], ['some', 'Someday / maybe', 'gray'], ['ref', 'Reference', 'gray'], ['trash', 'Trash', 'red']];
  var BIX = {}; BK.forEach(function (b, j) { BIX[b[0]] = j; });
  /* inbox items: text in inbox, bucket, label in bucket, clarify group (1 = not actionable, 2 = 2-min, 3 = delegate, 4 = defer, 5 = project) */
  var TS = [
    ['Email: join Friday demo?', 'now', 'replied “yes”', 2],
    ['Idea: lunch-and-learn', 'some', 'lunch-and-learn', 1],
    ['Client bug report', 'next', 'reproduce bug #212', 4],
    ['Budget mtg, Mon 10:00', 'cal', 'Mon 10:00 budget', 4],
    ['Old newsletter', 'trash', 'newsletter', 1],
    ['Need mock-up from Mia', 'wait', 'Mia: mock-up', 3],
    ['Guest Wi-Fi password', 'ref', 'Wi-Fi password', 1],
    ['Plan Q3 offsite', 'next', 'send date poll', 5]
  ];
  (function () {
    var n = BK.map(function () { return 0; });
    TS.forEach(function (t) { if (BIX[t[1]] === undefined) throw new Error('task-systems: data'); n[BIX[t[1]]]++; });
    if (TS.length !== 8 || n.join(',') !== '1,2,1,1,1,1,1') throw new Error('task-systems: data');
  })();
  var BKY = function (j) { return 96 + j * 41; };
  var tsPill = function (a, k) { a.rm('pd3-ts-p0 pd3-ts-p1 pd3-ts-p2 pd3-ts-p3', 'pd3-on'); if (k >= 0) a.add('pd3-ts-p' + k, 'pd3-on'); };
  var tsQ = function (a, ks) { a.rm('pd3-ts-q0 pd3-ts-q1 pd3-ts-q2 pd3-ts-q3 pd3-ts-q4 pd3-ts-q5', 'pd3-on'); ks.forEach(function (k) { a.add('pd3-ts-q' + k, 'pd3-on'); }); };
  /* fill buckets and the inbox count for every item whose group is <= g */
  var tsFill = function (a, g) {
    BK.forEach(function (b, j) {
      var hit = TS.filter(function (t) { return BIX[t[1]] === j && t[3] <= g; });
      a.text('pd3-ts-bc' + j, String(hit.length));
      a.text('pd3-ts-bl' + j, hit.map(function (t) { return t[2]; }).join(' · '));
    });
    a.text('pd3-ts-ic', String(TS.filter(function (t) { return t[3] > g; }).length));
  };
  /* route group g: fly each item to its bucket, then fold it in */
  var tsRoute = function (a, g) {
    TS.forEach(function (t, k) {
      if (t[3] !== g) return;
      var j = BIX[t[1]];
      a.move('pd3-ts-i' + k, 600, BKY(j) + 6); a.add('pd3-ts-i' + k, 'glow');
      a.later(700, function () { a.hide('pd3-ts-i' + k); });
    });
    TS.forEach(function (t, k) { if (t[3] === g) a.later(700, function () { a.flash('pd3-ts-b' + BIX[t[1]]); }); });
    a.later(700, function () { tsFill(a, g); });
  };
  var tsCard = function (a, k) { a.hide('pd3-ts-clar pd3-ts-proj pd3-ts-rev'); if (k) a.show('pd3-ts-' + k); };
  var QROWS = [['red', 'No → trash · file · someday'], ['blue', 'Yes → next action?'],
    ['green', '< 2 min → do it now'], ['amber', 'someone else → delegate'], ['purple', 'fixed date → calendar'], ['blue', 'otherwise → next actions']];
  S.push({
    level: 'adv', id: 'task-systems', title: 'Task Systems (Capture, Clarify, Organise, Review)', pillar: 'Systems', file: 'task-systems.md',
    tag: 'Get every open loop out of your head: <b>capture</b> it, <b>clarify</b> the next action, <b>organise</b> it into lists, and <b>review</b> weekly.',
    code: tsCode.join('\n'),
    html:
      ['1 Capture', '2 Clarify', '3 Organise', '4 Review'].map(function (p, k) {
        return I('pd3-ts-p' + k, 20 + k * 118, 46, p, { w: 108, cls: 'pd3-pill ' + ['blue', 'amber', 'purple', 'green'][k] + ' hidden' });
      }).join('') +
      fig('pd3-ts-asha', 44, 268, 'Asha', 'team lead', 'blue hidden') +
      bub('pd3-ts-th', 10, 150, 114, 'th', 'blue') +
      I('pd3-ts-inbox', 134, 96, '<div class="hd">inbox · <b id="pd3-ts-ic">0</b></div>', { w: 168, h: 284, cls: 'card blue hidden' }) +
      TS.map(function (t, k) { return I('pd3-ts-i' + k, 66, 190, t[0], { w: 156, cls: 'pd3-it gray hidden' }); }).join('') +
      I('pd3-ts-clar', 314, 96, '<div class="hd">clarify</div><div class="pd3-q0">Is it actionable?</div>' + QROWS.map(function (q, k) {
        return '<div class="pd3-qr ' + q[0] + '" id="pd3-ts-q' + k + '">' + q[1] + '</div>';
      }).join(''), { w: 186, cls: 'card amber hidden' }) +
      I('pd3-ts-proj', 314, 96, '<div class="hd">project</div>' +
        '<div class="pd3-qr purple pd3-on">Plan Q3 offsite<small>many steps = a project</small></div>' +
        '<div class="pd3-arr">↓ next action</div>' +
        '<div class="pd3-qr blue pd3-on">send date poll<small>a verb you can do today</small></div>', { w: 186, cls: 'card purple hidden' }) +
      I('pd3-ts-rev', 314, 96, '<div class="hd">weekly review</div>' +
        ['inbox → zero', 'update next actions', 'check waiting for', 'scan calendar ±2 weeks', 'look at someday'].map(function (r, k) {
          return '<div class="pd3-qr green" id="pd3-ts-r' + k + '"><i>' + (k + 1) + '</i> ' + r + '</div>';
        }).join(''), { w: 186, cls: 'card green hidden' }) +
      BK.map(function (b, j) {
        return I('pd3-ts-b' + j, 512, BKY(j), '<div class="pd3-bt"><b>' + b[1] + '</b><i id="pd3-ts-bc' + j + '">0</i></div><span id="pd3-ts-bl' + j + '"></span>',
          { w: 268, h: 38, cls: 'pd3-bk ' + b[2] + ' hidden' });
      }).join('') +
      moral('pd3-ts-moral', 'Capture everything, decide once, trust the lists'),
    steps: [
      { line: tsAt('Open loops:', '- They nag'), say: 'Asha keeps eight <b>open loops</b> in her head: emails, ideas, requests. Each one quietly nags for attention.', run: function (a) {
        a.show('pd3-ts-asha'); mood(a, 'pd3-ts-asha', 'sad');
        talk(a, 'pd3-ts-th', '<b>8 open loops</b><small>demo? bug? budget? Wi-Fi?…</small>');
      }, wait: 3200 },
      { line: tsAt('# 1. Capture', '- Everything goes', '- Keep few inboxes'), say: '<b>Capture</b>: every loop goes into one trusted inbox. Nothing is decided yet, it is just out of her head.', run: function (a) {
        a.show('pd3-ts-p0 pd3-ts-p1 pd3-ts-p2 pd3-ts-p3 pd3-ts-inbox'); tsPill(a, 0);
        TS.forEach(function (t, k) {
          a.later(k * 120, function () { a.show('pd3-ts-i' + k); a.move('pd3-ts-i' + k, 140, 128 + k * 31); });
        });
        a.text('pd3-ts-ic', String(TS.length));
        mood(a, 'pd3-ts-asha', null);
        talk(a, 'pd3-ts-th', '<b>0 in my head</b><small>all 8 in the inbox</small>');
      }, wait: 3400 },
      { line: tsAt('# 2. Clarify', 'Yes: what is'), say: '<b>Clarify</b> each item once, top to bottom: is it actionable? If yes, what is the very <b>next action</b>?', run: function (a) {
        tsPill(a, 1); tsCard(a, 'clar'); a.show('pd3-ts-b0 pd3-ts-b1 pd3-ts-b2 pd3-ts-b3 pd3-ts-b4 pd3-ts-b5 pd3-ts-b6');
        tsFill(a, 0); tsQ(a, [1]); a.hide('pd3-ts-th');
      }, wait: 3200 },
      { line: tsAt('No: trash'), say: 'Not actionable? <b>Trash</b> it, file it as <b>reference</b>, or park it in <b>someday/maybe</b>.', run: function (a) {
        tsQ(a, [0]); tsRoute(a, 1);
      }, wait: 3200 },
      { line: tsAt('- Under 2 minutes'), say: 'The <b>two-minute rule</b>: if the next action takes less than two minutes, do it now. Tracking it would take longer.', run: function (a) {
        tsQ(a, [2]); tsRoute(a, 2);
      }, wait: 3000 },
      { line: tsAt('- Someone else'), say: 'The mock-up is Mia’s job. Asha asks her, and logs it under <b>waiting for</b> so it is not forgotten.', run: function (a) {
        tsQ(a, [3]); tsRoute(a, 3);
      }, wait: 3000 },
      { line: tsAt('- Fixed date', '- Otherwise: next'), say: 'Only things with a fixed date go on the <b>calendar</b>. Everything else becomes a <b>next action</b>.', run: function (a) {
        tsQ(a, [4, 5]); tsRoute(a, 4);
      }, wait: 3200 },
      { line: tsAt('# 3. Organise', '- Project =', '- Every project', '- Write actions'), say: '“Plan Q3 offsite” is a <b>project</b>: too big to do. Organise it with one concrete next action: “send date poll”.', run: function (a) {
        tsPill(a, 2); tsCard(a, 'proj'); tsQ(a, []); tsRoute(a, 5);
      }, wait: 3600 },
      { line: tsAt('# 4. Review', '- Empty the inbox', '- Check “waiting'), say: 'Once a week, a <b>review</b>: inbox to zero, lists updated, chase “waiting for”, scan “someday”.', run: function (a) {
        tsPill(a, 3); tsCard(a, 'rev');
        a.add('pd3-ts-b1 pd3-ts-b3 pd3-ts-b4', 'glow');
        [0, 1, 2, 3, 4].forEach(function (k) { a.later(k * 250, function () { a.flash('pd3-ts-r' + k); }); });
      }, wait: 3400 },
      { line: tsAt('- You trust the lists'), say: 'Because the lists are complete and reviewed, Asha can <b>trust</b> them, and her head is free to think.', run: function (a) {
        a.rm('pd3-ts-b1 pd3-ts-b3 pd3-ts-b4', 'glow'); mood(a, 'pd3-ts-asha', 'hap');
        talk(a, 'pd3-ts-th', '<b>head clear</b><small>next: reproduce bug #212</small>');
        a.show('pd3-ts-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Why We Procrastinate ======================= */
  var prCode = [
    '# Why We Procrastinate',
    'Procrastinate: delay on purpose,',
    '  even though you expect to be worse off',
    '(it is not laziness, and not just poor planning)',
    '',
    '# A mood problem first',
    '- The task feels bad: boring, unclear, scary',
    '- Escaping gives quick relief',
    '- Then guilt and less time: it feels worse',
    '',
    '# A rough formula (Piers Steel)',
    'Motivation = (Expectancy × Value)',
    '             ÷ (Impulsiveness × Delay)',
    '  (here Delay = days away + 1)',
    '- Far deadline: weak pull',
    '- Near deadline: panic mode',
    '',
    '# Fixes, one factor at a time',
    '- Expectancy: shrink the first step',
    '- Delay: set a closer mini-deadline',
    '- Value: pair it with something you enjoy',
    '- Distraction: add friction, put it away',
    '  “If it is 9:00, then I open the report.”',
    '',
    '# Be kind to yourself',
    '- Forgiving yourself cuts the next delay',
    '- Harsh self-talk feeds the loop',
    '(if it is everywhere and hurting your life,',
    '  talk to a doctor or counsellor)'
  ];
  var prAt = finder(prCode, 'procrastination');
  /* states: report [E, V, I, D], phone [E, V, I, D] ; motivation = E*V / (I*D) */
  var PR = {
    start: [[4, 6, 2, 11], [10, 2, 2, 1]],
    eve: [[4, 6, 2, 2], [10, 2, 2, 1]],
    day: [[4, 6, 2, 1], [10, 2, 2, 1]],
    exp: [[8, 6, 2, 11], [10, 2, 2, 1]],
    del: [[8, 6, 2, 1], [10, 2, 2, 1]],
    val: [[8, 7, 2, 1], [10, 2, 2, 1]],
    fric: [[8, 7, 2, 1], [4, 2, 2, 1]]
  };
  var mot = function (f) { return r1(f[0] * f[1] / (f[2] * f[3])); };
  (function () {
    var got = ['start', 'eve', 'day', 'exp', 'del', 'val', 'fric'].map(function (k) { return mot(PR[k][0]) + '/' + mot(PR[k][1]); }).join(' ');
    if (got !== '1.1/10 6/10 12/10 2.2/10 24/10 28/10 28/4') throw new Error('procrastination: data');
  })();
  var PR_MAX = 30;
  var prSet = function (a, key, hi) {
    var st = PR[key];
    for (var r = 0; r < 4; r++) for (var c = 0; c < 2; c++) {
      a.text('pd3-pr-c' + r + c, String(st[c][r]));
      a.rm('pd3-pr-c' + r + c, 'pd3-on');
    }
    (hi || []).forEach(function (h) { a.add('pd3-pr-c' + h, 'pd3-on'); a.flash('pd3-pr-c' + h); });
    var mt = mot(st[0]), md = mot(st[1]);
    a.css('pd3-pr-bt', 'width', Math.min(mt / PR_MAX, 1) * 100 + '%'); a.text('pd3-pr-vt', String(mt));
    a.css('pd3-pr-bd', 'width', Math.min(md / PR_MAX, 1) * 100 + '%'); a.text('pd3-pr-vd', String(md));
    a.text('pd3-pr-win', mt > md ? 'the report wins' : 'the phone wins'); tone(a, 'pd3-pr-win', mt > md ? 'green' : 'red');
  };
  var prFix = function (a, t, head, body) { a.show('pd3-pr-fix'); tone(a, 'pd3-pr-fix', t); a.set('pd3-pr-fh', head); a.text('pd3-pr-fb', body); };
  var LOOP = [['Task feels bad', 'boring · unclear · scary', 'amber'], ['Escape', 'phone · tidy the desk', 'purple'],
    ['Quick relief', 'feels better… briefly', 'blue'], ['Guilt + less time', 'the task feels worse', 'red']];
  var LOOP_XY = [[555, 50], [646, 178], [555, 300], [484, 178]];
  var LOOP_W = [150, 134, 150, 134];
  var ROWN = [['E', 'expectancy'], ['V', 'value'], ['I', 'impulsiveness'], ['D', 'delay']];
  S.push({
    level: 'adv', id: 'procrastination', title: 'Why We Procrastinate', pillar: 'Motivation', file: 'procrastination.md',
    tag: 'Procrastination is mostly <b>mood repair</b>, not laziness. A simple formula shows which lever to pull: <b>expectancy</b>, <b>value</b>, <b>delay</b> or <b>distraction</b>.',
    code: prCode.join('\n'),
    html: svg(
      wire('pd3-pr-w0', 'M 708 82 Q 742 110 730 172', { cls: 'pd3-lw' }) +
      wire('pd3-pr-w1', 'M 728 232 Q 738 280 708 304', { cls: 'pd3-lw' }) +
      wire('pd3-pr-w2', 'M 552 322 Q 520 300 532 236', { cls: 'pd3-lw' }) +
      wire('pd3-pr-w3', 'M 532 172 Q 520 110 552 82', { cls: 'pd3-lw' }) +
      wire('pd3-pr-w4', 'M 482 205 L 466 205', { cls: 'pd3-lw pd3-lg' })) +
      I('pd3-pr-task', 20, 46, '<b>Quarterly report</b><span id="pd3-pr-due">due in 10 days</span>', { w: 300, cls: 'pd3-task amber hidden' }) +
      I('pd3-pr-fix', 20, 100, '<div class="hd" id="pd3-pr-fh">–</div><div class="pd3-fb" id="pd3-pr-fb"></div>', { w: 300, h: 78, cls: 'card gray hidden' }) +
      fig('pd3-pr-kenji', 52, 282, 'Kenji', 'analyst', 'blue hidden') +
      bub('pd3-pr-by', 36, 200, 250, 'bl', 'blue') +
      I('pd3-pr-ph', 210, 318, 'phone · short videos', { cls: 'chip purple hidden' }) +
      LOOP.map(function (n, k) {
        return I('pd3-pr-n' + k, LOOP_XY[k][0], LOOP_XY[k][1], '<b id="pd3-pr-nb' + k + '">' + n[0] + '</b><small id="pd3-pr-ns' + k + '">' + n[1] + '</small>',
          { w: LOOP_W[k], cls: 'pd3-node ' + n[2] + ' hidden' });
      }).join('') +
      I('pd3-pr-lc', 575, 140, 'the loop', { w: 110, cls: 'pd3-lc hidden' }) +
      I('pd3-pr-n4', 316, 180, '<b>Start small</b><small>10 minutes, now</small>', { w: 146, cls: 'pd3-node green hidden' }) +
      I('pd3-pr-f', 480, 46, '<div class="hd">motivation ≈ (E × V) ÷ (I × D)</div>' +
        '<div class="pd3-ft"><span></span><b>report</b><b>phone</b>' + ROWN.map(function (rn, r) {
          return '<span><b>' + rn[0] + '</b> ' + rn[1] + '</span><i id="pd3-pr-c' + r + '0">0</i><i id="pd3-pr-c' + r + '1">0</i>';
        }).join('') + '</div>' +
        '<div class="pd3-bars"><div class="pd3-brow"><span>report</span><div class="pd3-track"><div class="pd3-fill amber" id="pd3-pr-bt"></div></div><b id="pd3-pr-vt">0</b></div>' +
        '<div class="pd3-brow"><span>phone</span><div class="pd3-track"><div class="pd3-fill purple" id="pd3-pr-bd"></div></div><b id="pd3-pr-vd">0</b></div></div>' +
        '<div class="pd3-win red" id="pd3-pr-win">–</div>', { w: 300, cls: 'card gray hidden' }) +
      moral('pd3-pr-moral', 'Fix the feeling and the first step, not your character'),
    steps: [
      { line: prAt('Procrastinate:', 'even though you', '(it is not laziness'), say: 'Kenji’s report is due in 10 days. He opens it… and picks up his phone. Procrastination is delaying <b>on purpose</b>, knowing it will cost him.', run: function (a) {
        a.show('pd3-pr-task pd3-pr-kenji pd3-pr-ph');
        talk(a, 'pd3-pr-by', '“Just one video, then I’ll start.”');
      }, wait: 3400 },
      { line: prAt('- The task feels bad', '- Escaping gives', '- Then guilt'), say: 'It is mostly a <b>mood</b> problem: the task feels bad, escape brings quick relief, then guilt and less time make it feel even worse.', run: function (a) {
        LOOP.forEach(function (n, k) {
          a.later(k * 450, function () { a.show('pd3-pr-n' + k); a.flash('pd3-pr-n' + k); a.draw('pd3-pr-w' + k); });
        });
        a.later(1800, function () { a.show('pd3-pr-lc'); });
        mood(a, 'pd3-pr-kenji', 'sad');
        talk(a, 'pd3-pr-by', '“I don’t even know where to start…”');
      }, wait: 4200 },
      { line: prAt('# A rough formula', 'Motivation =', '÷ (Impulsiveness', '(here Delay'), say: 'Piers Steel’s rough formula: <b>expectancy × value</b>, divided by <b>impulsiveness × delay</b>. Today the phone pulls ten times harder.', run: function (a) {
        a.hide('pd3-pr-n0 pd3-pr-n1 pd3-pr-n2 pd3-pr-n3 pd3-pr-lc'); a.rm('pd3-pr-w0 pd3-pr-w1 pd3-pr-w2 pd3-pr-w3', 'drawn');
        a.show('pd3-pr-f'); prSet(a, 'start'); a.hide('pd3-pr-by');
      }, wait: 3800 },
      { line: prAt('- Far deadline', '- Near deadline'), say: 'As the deadline gets close, delay shrinks and the report’s pull grows: 6 the day before, 12 on the day. <b>Panic</b> mode.', run: function (a) {
        a.set('pd3-pr-due', 'due tomorrow'); prSet(a, 'eve', ['30']);
        a.later(1200, function () { a.set('pd3-pr-due', 'due today!'); prSet(a, 'day', ['30']); tone(a, 'pd3-pr-task', 'red'); });
        talk(a, 'pd3-pr-by', '“All-nighter. Again.”');
      }, wait: 4000 },
      { line: prAt('# Fixes, one factor', '- Expectancy: shrink'), say: 'Back to day one. Fix <b>expectancy</b>: shrink the first step so he is sure he can do it.', run: function (a) {
        a.text('pd3-pr-due', 'due in 10 days'); tone(a, 'pd3-pr-task', 'amber'); mood(a, 'pd3-pr-kenji', null);
        prSet(a, 'exp', ['00']); prFix(a, 'green', 'E ↑ shrink the first step', 'open the doc, write 3 headings: <b>10 minutes</b>');
        talk(a, 'pd3-pr-by', '“Three headings. I can do that.”');
      }, wait: 3600 },
      { line: prAt('- Delay: set a closer'), say: 'Fix <b>delay</b>: a mini-deadline today makes the payoff close. Now the report pulls harder than the phone.', run: function (a) {
        prSet(a, 'del', ['30']); prFix(a, 'green', 'D ↓ closer mini-deadline', 'draft section 1 by <b>11:00 today</b>, show it to a colleague');
      }, wait: 3400 },
      { line: prAt('- Value: pair it'), say: 'Raise <b>value</b>: pair the dull task with something he enjoys, only while he works on it.', run: function (a) {
        prSet(a, 'val', ['10']); prFix(a, 'green', 'V ↑ pair it with a treat', 'favourite tea and music <b>only</b> while writing');
      }, wait: 3200 },
      { line: prAt('- Distraction: add friction', '“If it is 9:00'), say: 'Add <b>friction</b>: the phone goes in another room, and an <b>if–then plan</b> decides the start in advance.', run: function (a) {
        prSet(a, 'fric', ['01']); prFix(a, 'green', 'friction + an if–then plan', '“If it is <b>9:00</b>, then I open the report.”');
        a.move('pd3-pr-ph', 210, 372); a.add('pd3-pr-ph', 'dim'); a.text('pd3-pr-ph', 'phone · in another room');
        mood(a, 'pd3-pr-kenji', 'hap'); talk(a, 'pd3-pr-by', '“9:00. Doc open. Headings first.”');
      }, wait: 3600 },
      { line: prAt('# Be kind', '- Forgiving yourself', '- Harsh self-talk'), say: 'When he slips, he <b>forgives</b> himself instead of scolding. Research links self-forgiveness to less delay next time.', run: function (a) {
        a.hide('pd3-pr-f pd3-pr-fix');
        LOOP.forEach(function (n, k) { a.show('pd3-pr-n' + k); a.draw('pd3-pr-w' + k); });
        a.show('pd3-pr-lc'); a.text('pd3-pr-lc', 'loop broken');
        a.later(600, function () { a.show('pd3-pr-n4'); a.draw('pd3-pr-w4'); });
        a.set('pd3-pr-nb3', 'Self-forgiveness'); a.text('pd3-pr-ns3', '“human. 10 min now”'); tone(a, 'pd3-pr-n3', 'green');
        a.rm('pd3-pr-w3', 'drawn'); a.add('pd3-pr-n3', 'glow');
        talk(a, 'pd3-pr-by', '“I put it off. That’s human. 10 minutes now.”');
      }, wait: 3800 },
      { line: prAt('(if it is everywhere', 'talk to a doctor'), say: 'If putting things off is everywhere and hurting your life, it can be linked to other issues: talk to a <b>doctor or counsellor</b>.', run: function (a) {
        a.rm('pd3-pr-n3', 'glow'); a.show('pd3-pr-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Preventing Burnout ======================= */
  var boCode = [
    '# Preventing Burnout',
    '(WHO ICD-11: a work-related phenomenon,',
    '  not classed as a medical condition)',
    'Three signs together:',
    '- Exhaustion: energy is drained',
    '- Cynicism: distance from the work',
    '- Less efficacy: “I can’t do this well”',
    '',
    '# Demands vs resources',
    'Demands: workload, pressure, always-on',
    'Resources: support, control, recovery',
    '- Demands > resources for months = drain',
    '',
    '# Early warning signs',
    '- Weekends no longer recharge you',
    '- “What’s the point?” about work you liked',
    '- More small mistakes, shorter temper',
    '',
    '# Six areas (Maslach & Leiter)',
    'workload · control · reward',
    'community · fairness · values',
    '- Find the mismatch, then fix the work',
    '',
    '# Recover on purpose',
    '- Agree priorities and reply hours',
    '- Detach after hours, rest, enjoy a skill',
    '- Small changes, kept up for weeks',
    '',
    '# When to get help',
    '- Signs last weeks, or sleep and mood suffer',
    '- See a doctor, counsellor or your EAP',
    '- Feeling unsafe? Get urgent help now',
    '(general education, not medical advice)'
  ];
  var boAt = finder(boCode, 'burnout-prevention');
  /* illustrative weekly energy: start, then weekly change */
  var BO_START = 82, BO_DELTA = [-6, -8, -8, -9, -7, 6, 9];
  var BO_W = [BO_START];
  BO_DELTA.forEach(function (d, k) { BO_W.push(BO_W[k] + d); });
  if (BO_W.join(',') !== '82,76,68,60,51,44,50,59' || Math.min.apply(null, BO_W) !== 44) throw new Error('burnout-prevention: data');
  var BO_WARN = 50;
  var boTone = function (v) { return v >= 60 ? 'green' : v >= BO_WARN ? 'amber' : 'red'; };
  var boWeeks = function (a, n) {
    BO_W.forEach(function (v, k) {
      if (k < n) { a.show('pd3-bo-w' + k); a.css('pd3-bo-wf' + k, 'height', v + '%'); }
      else { a.hide('pd3-bo-w' + k); a.css('pd3-bo-wf' + k, 'height', '0%'); }
    });
  };
  /* seesaw: demand and resource chips; angle = (resources - demands) * 3 degrees */
  var DEM = ['workload', 'deadlines', 'always-on chat', 'unclear priorities'];
  var RES = ['support', 'recovery', 'control', 'a hobby'];
  var SEE = { calm: [[0, 1], [0, 1]], heavy: [[0, 1, 2, 3], [0]], talk: [[0, 1], [0, 2]], rest: [[0, 1], [0, 1, 2, 3]] };
  var seeAng = function (k) { return (SEE[k][1].length - SEE[k][0].length) * 3; };
  if ([seeAng('calm'), seeAng('heavy'), seeAng('talk'), seeAng('rest')].join(',') !== '0,-9,0,6') throw new Error('burnout-prevention: seesaw');
  var boSee = function (a, k) {
    DEM.forEach(function (d, j) { if (SEE[k][0].indexOf(j) >= 0) a.show('pd3-bo-dk' + j); else a.hide('pd3-bo-dk' + j); });
    RES.forEach(function (d, j) { if (SEE[k][1].indexOf(j) >= 0) a.show('pd3-bo-rk' + j); else a.hide('pd3-bo-rk' + j); });
    a.css('pd3-bo-beam', 'transform', 'rotate(' + seeAng(k) + 'deg)');
  };
  var AREAS = [['workload', 0], ['control', 0], ['reward', 1], ['community', 1], ['fairness', 1], ['values', 1]];
  if (AREAS.filter(function (x) { return !x[1]; }).length !== 2) throw new Error('burnout-prevention: areas');
  var boSlot = function (a, k) { a.hide('pd3-bo-sig pd3-bo-six pd3-bo-rec pd3-bo-help'); if (k) a.show('pd3-bo-' + k); };
  var boDims = function (a, on) { a.rm('pd3-bo-d0 pd3-bo-d1 pd3-bo-d2', 'pd3-on'); if (on) a.add('pd3-bo-d0 pd3-bo-d1 pd3-bo-d2', 'pd3-on'); };
  var li = function (id, t, txt) { return '<div class="pd3-li ' + t + '" id="' + id + '">' + txt + '</div>'; };
  S.push({
    level: 'adv', id: 'burnout-prevention', title: 'Preventing Burnout', pillar: 'Sustainability', file: 'burnout.md',
    tag: 'Burnout grows when <b>demands</b> outweigh <b>resources</b> for months. Spot the early signs, fix the work, recover on purpose, and know when to get help.',
    code: boCode.join('\n'),
    html:
      I('pd3-bo-dims', 20, 46, '<span class="pd3-dim red" id="pd3-bo-d0">exhaustion</span><span class="pd3-dim amber" id="pd3-bo-d1">cynicism</span>' +
        '<span class="pd3-dim purple" id="pd3-bo-d2">less efficacy</span>', { w: 440, cls: 'hidden' }) +
      fig('pd3-bo-leila', 40, 286, 'Leila', 'project lead', 'blue hidden') +
      fig('pd3-bo-omar', 140, 286, 'Omar', 'her manager', 'amber pd3-mgr hidden') +
      bub('pd3-bo-by', 16, 196, 196, 'bl', 'blue') +
      I('pd3-bo-ss', 240, 104, '<div class="pd3-beam" id="pd3-bo-beam">' +
          '<div class="pd3-stk pd3-stl">' + DEM.map(function (d, j) { return '<span class="pd3-ck red hidden" id="pd3-bo-dk' + j + '">' + d + '</span>'; }).join('') + '</div>' +
          '<div class="pd3-stk pd3-str">' + RES.map(function (d, j) { return '<span class="pd3-ck green hidden" id="pd3-bo-rk' + j + '">' + d + '</span>'; }).join('') + '</div>' +
          '<div class="pd3-plank"></div></div>' +
        '<div class="pd3-pivot"></div><span class="pd3-sl pd3-sll">demands</span><span class="pd3-sl pd3-slr">resources</span>',
        { w: 230, h: 250, cls: 'pd3-see hidden' }) +
      I('pd3-bo-ch', 480, 46, '<div class="hd">energy by week · illustrative</div><div class="pd3-plot"><div class="pd3-warn"></div><span class="pd3-wl">below 50: warning zone</span>' +
        BO_W.map(function (v, k) {
          return '<div class="pd3-col"><div class="pd3-wb hidden" id="pd3-bo-w' + k + '"><div class="pd3-wf ' + boTone(v) + '" id="pd3-bo-wf' + k + '"><b>' + v + '</b></div></div><i>W' + (k + 1) + '</i></div>';
        }).join('') + '</div>', { w: 300, h: 196, cls: 'card gray hidden' }) +
      I('pd3-bo-sig', 480, 254, '<div class="hd">early warning signs</div>' +
        li('pd3-bo-s0', 'red', 'weekends no longer recharge') + li('pd3-bo-s1', 'amber', '“what’s the point?”') + li('pd3-bo-s2', 'purple', 'more small mistakes'),
        { w: 300, h: 130, cls: 'card red hidden' }) +
      I('pd3-bo-six', 480, 254, '<div class="hd">six areas · where is the mismatch?</div><div class="pd3-six">' + AREAS.map(function (x, k) {
        return '<span class="' + (x[1] ? 'green' : 'red') + '" id="pd3-bo-a' + k + '"><i>' + (x[1] ? '✓' : '✗') + '</i>' + x[0] + '</span>';
      }).join('') + '</div>', { w: 300, h: 130, cls: 'card amber hidden' }) +
      I('pd3-bo-rec', 480, 254, '<div class="hd">recover on purpose</div>' +
        li('pd3-bo-r0', 'green', 'detach: laptop shut at 18:30') + li('pd3-bo-r1', 'green', 'rest: a walk, real breaks') + li('pd3-bo-r2', 'green', 'mastery: Thursday pottery class'),
        { w: 300, h: 130, cls: 'card green hidden' }) +
      I('pd3-bo-help', 480, 254, '<div class="hd">when to get help</div>' +
        li('pd3-bo-h0', 'amber', 'signs last weeks, sleep or mood suffer') + li('pd3-bo-h1', 'blue', 'doctor · counsellor · EAP') + li('pd3-bo-h2', 'red', 'feeling unsafe? urgent help now'),
        { w: 300, h: 130, cls: 'card blue hidden' }) +
      moral('pd3-bo-moral', 'Balance demands with resources: early, on purpose, together'),
    steps: [
      { line: boAt('(WHO ICD-11', 'not classed', 'Three signs', '- Exhaustion', '- Cynicism', '- Less efficacy'), say: 'The WHO describes burnout as a <b>work-related</b> state with three parts: exhaustion, cynicism, and feeling less effective.', run: function (a) {
        a.show('pd3-bo-dims pd3-bo-leila');
        [0, 1, 2].forEach(function (k) { a.later(k * 350, function () { a.flash('pd3-bo-d' + k); }); });
      }, wait: 3400 },
      { line: boAt('# Demands vs', 'Demands:', 'Resources:'), say: 'Think of a seesaw: <b>demands</b> on one side, <b>resources</b> on the other. In week 1 Leila is balanced, energy 82.', run: function (a) {
        a.show('pd3-bo-ss pd3-bo-ch'); boSee(a, 'calm'); boWeeks(a, 1); mood(a, 'pd3-bo-leila', 'hap');
        talk(a, 'pd3-bo-by', '“Busy, but I love this project.”');
      }, wait: 3400 },
      { line: boAt('- Demands > resources'), say: 'Then demands pile up: always-on chat, unclear priorities. She works evenings, so <b>recovery</b> disappears. Energy drains week by week.', run: function (a) {
        boSee(a, 'heavy'); mood(a, 'pd3-bo-leila', null);
        [2, 3, 4].forEach(function (n, k) { a.later(k * 450, function () { boWeeks(a, n); }); });
        talk(a, 'pd3-bo-by', '“I’ll catch up this weekend.”');
      }, wait: 3800 },
      { line: boAt('# Early warning', '- Weekends no longer', '- “What’s the point', '- More small'), say: 'Weeks 5 and 6 cross into the <b>warning zone</b>. Weekends no longer help, she feels cynical, and small mistakes creep in.', run: function (a) {
        boWeeks(a, 6); boSlot(a, 'sig'); boDims(a, true); mood(a, 'pd3-bo-leila', 'sad');
        [0, 1, 2].forEach(function (k) { a.later(k * 350, function () { a.flash('pd3-bo-s' + k); }); });
        talk(a, 'pd3-bo-by', '“What’s the point? It never ends.”');
      }, wait: 3800 },
      { line: boAt('# Six areas', 'workload · control', 'community · fairness', '- Find the mismatch'), say: 'Check the <b>six areas</b> of work-life. Leila’s mismatch is in <b>workload</b> and <b>control</b>, not in her values or her team.', run: function (a) {
        boSlot(a, 'six'); boDims(a, false);
        a.later(400, function () { a.flash('pd3-bo-a0'); a.flash('pd3-bo-a1'); });
      }, wait: 3600 },
      { line: boAt('- Agree priorities'), say: 'Fix the <b>work</b>, not just the person. Leila talks to Omar early: they agree a top three and reply hours. Demands drop, control rises.', run: function (a) {
        a.show('pd3-bo-omar'); boSee(a, 'talk'); boSlot(a, null);
        talk(a, 'pd3-bo-by', '“Can we agree my top 3, and chat only 9 to 6?”');
        a.later(900, function () { mood(a, 'pd3-bo-omar', 'hap'); mood(a, 'pd3-bo-leila', null); });
      }, wait: 3800 },
      { line: boAt('# Recover on purpose', '- Detach after hours'), say: 'She <b>recovers on purpose</b>: switch off after hours, real rest, and a hobby she is good at. Resources outweigh demands.', run: function (a) {
        boSee(a, 'rest'); boSlot(a, 'rec');
        [0, 1, 2].forEach(function (k) { a.later(k * 350, function () { a.flash('pd3-bo-r' + k); }); });
        talk(a, 'pd3-bo-by', '“Laptop shut at 18:30. Pottery on Thursday.”');
      }, wait: 3600 },
      { line: boAt('- Small changes'), say: 'Energy climbs back: 50, then 59. Recovery takes <b>weeks</b>, so small changes need to be kept up.', run: function (a) {
        a.later(300, function () { boWeeks(a, 7); }); a.later(900, function () { boWeeks(a, 8); });
        mood(a, 'pd3-bo-leila', 'hap');
        talk(a, 'pd3-bo-by', '“Slowly feeling like myself again.”');
      }, wait: 3400 },
      { line: boAt('# When to get help', '- Signs last weeks', '- See a doctor', '- Feeling unsafe', '(general education'), say: 'If signs last for weeks, or sleep and mood suffer, see a <b>doctor, counsellor</b> or your EAP. If you ever feel unsafe, get <b>urgent</b> help now.', run: function (a) {
        boSlot(a, 'help'); a.hide('pd3-bo-by');
        [0, 1, 2].forEach(function (k) { a.later(k * 350, function () { a.flash('pd3-bo-h' + k); }); });
      }, wait: 4000 },
      { say: 'Balance demands with resources: <b>early</b>, on purpose, and together with your manager.', run: function (a) {
        a.show('pd3-bo-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'task-systems': {
      facts: [
        ['GTD', 'David Allen’s “Getting Things Done” (2001): capture, clarify, organise, reflect (review), engage'],
        ['Open loops', 'unfinished commitments you hold in your head. Research on unfinished goals suggests a written plan can ease the mental nagging'],
        ['Two-minute rule', 'if the next action takes under two minutes, doing it is faster than tracking it'],
        ['Next action', 'the very next visible, physical step: “call Lee about dates”, not “offsite”'],
        ['Contexts', 'some people group next actions by place or tool (@computer, @phone, @errands)'],
        ['Tools', 'paper, a notes app or a task app all work. The habit of review matters more than the tool']
      ],
      pitfalls: [
        'Many inboxes (email, chat, sticky notes, three apps) and none of them emptied.',
        'Writing projects as tasks (“website”) instead of next actions (“email Ana the site map”).',
        'Putting “hope to do” items on the calendar. Keep it for fixed times only.',
        'Skipping the weekly review: the lists go stale and you stop trusting them.',
        'Endlessly tweaking the tool instead of doing the work.'
      ],
      uses: [
        'Clearing a messy email inbox to zero once a day.',
        'Running a team “waiting for” list for things you delegated.',
        'Starting a new job: capture everything you hear in week one.',
        'Big projects at home (moving house) broken into next actions.'
      ],
      interview: [
        { q: 'How do you keep track of your work when everything feels urgent?', a: 'I capture everything in one inbox, clarify each item into a next action, keep fixed-date items on the calendar, and do a weekly review so I can choose what matters with a full picture.' },
        { q: 'What is the difference between a project and a next action?', a: 'A project is any outcome that needs more than one step. A next action is the single concrete step you can do now. Every active project should have one.' }
      ]
    },
    'procrastination': {
      facts: [
        ['Definition', 'Piers Steel (2007): voluntarily delaying an intended action despite expecting to be worse off'],
        ['Mood repair', 'Sirois & Pychyl (2013): procrastination trades long-term goals for short-term relief from bad feelings'],
        ['Temporal Motivation Theory', 'Steel & König (2006): motivation rises with expectancy and value, falls with impulsiveness and delay'],
        ['If–then plans', 'Gollwitzer’s implementation intentions: “If situation X, then I do Y” helps people start'],
        ['Temptation bundling', 'Milkman and colleagues: enjoy a treat only while doing the dull task'],
        ['Self-forgiveness', 'Wohl, Pychyl & Bennett (2010): students who forgave themselves for delaying procrastinated less before the next exam']
      ],
      pitfalls: [
        'Calling yourself lazy: shame adds bad feeling and feeds the loop.',
        'Waiting to “feel like it”: motivation often follows starting, not the other way round.',
        'Huge, vague first steps (“write report”).',
        'Relying only on the deadline: panic works, but costs quality and sleep.',
        'Treating the formula as precise maths: it is a thinking tool, not a measurement.'
      ],
      uses: [
        'Starting a dreaded email: write only the first line for 5 minutes.',
        'Study: book a session with a friend to create a closer deadline.',
        'Admin tasks: pair them with a favourite playlist.',
        'Phone in another room or app timers during focus blocks.'
      ],
      interview: [
        { q: 'Is procrastination a time-management problem?', a: 'Mostly not. Research frames it as emotion regulation: we avoid a task because of how it makes us feel. Fixes target the feeling and the first step as well as the plan.' },
        { q: 'You keep putting off a big report. What would you change?', a: 'Shrink the first step to 10 minutes, set a mini-deadline with someone, make the start automatic with an if–then plan, remove the main distraction, and forgive slips instead of scolding myself.' }
      ]
    },
    'burnout-prevention': {
      facts: [
        ['WHO ICD-11', 'burnout is an “occupational phenomenon” (QD85), not classed as a medical condition: exhaustion, mental distance or cynicism, and reduced professional efficacy'],
        ['Maslach Burnout Inventory', 'the most used research measure, built on the same three dimensions'],
        ['Six areas of work-life', 'Maslach & Leiter: workload, control, reward, community, fairness, values. Mismatches predict burnout'],
        ['Job Demands–Resources model', 'Bakker & Demerouti: high demands drain energy; resources (support, autonomy, feedback) protect and motivate'],
        ['Recovery experiences', 'Sonnentag & Fritz: psychological detachment, relaxation, mastery and control during time off'],
        ['Overlap', 'burnout signs overlap with depression and other conditions, which is why a professional check matters']
      ],
      pitfalls: [
        'Treating burnout as personal weakness and only adding yoga, while the workload stays the same.',
        'Waiting for a holiday to fix months of overload: the effect often fades within weeks.',
        'Staying “always on” with chat and email in the evening.',
        'Hiding it from your manager until you are already exhausted.',
        'Self-diagnosing: lasting low mood or sleep problems need a professional.'
      ],
      uses: [
        'Monthly 1:1 check-in: “Which of the six areas is hardest right now?”',
        'Agreeing team reply hours and a top-three priority list.',
        'Planning recovery after a big launch, not just the next project.',
        'Spotting signs in a colleague and pointing them to support (EAP, HR, a doctor).'
      ],
      interview: [
        { q: 'How do you prevent burnout on a long, intense project?', a: 'Watch demands vs resources: agree priorities and reply hours, protect recovery time, check in on early signs, and raise workload issues early with my manager instead of absorbing them.' },
        { q: 'A teammate seems exhausted and cynical for weeks. What do you do?', a: 'Talk privately, listen without judging, ask what would help, look at workload together, and gently point to support such as the EAP or a doctor. If they seem unsafe, help them get urgent help.' }
      ]
    }
  });
})();
