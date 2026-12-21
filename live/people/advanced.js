/* Managing People track — advanced lessons (goals & OKRs, difficult conversations, GROW coaching).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of the notes in `code`.
 * Every step sets its own end state directly (a.later runs immediately while fast-forwarding),
 * so deep links land on the same picture as live playback. CSS lives in advanced.css (xpp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var NONE = { marker: 'none' };

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };

  /* a simple person: head + shoulders, tinted by the tone class, name underneath */
  var fig = function (id, x, y, name, t) {
    return I(id, x, y, '<svg viewBox="0 0 64 70" width="64" height="70" aria-hidden="true">' +
      '<circle class="xpp-head" cx="32" cy="16" r="13"/><path class="xpp-body" d="M8 70 C8 44 18 34 32 34 C46 34 56 44 56 70 Z"/></svg>' +
      '<span>' + name + '</span>', { w: 76, cls: 'xpp-fig ' + (t || 'gray') + ' hidden' });
  };
  /* speech bubble: who + text (text lives in #id-t so steps can rewrite it) */
  var bub = function (id, x, y, w, who, tail, t) {
    return I(id, x, y, '<i class="xpp-who">' + who + '</i><span id="' + id + '-t"></span>', { w: w, cls: 'xpp-bub ' + tail + ' ' + (t || 'gray') + ' hidden' });
  };
  var say = function (a, id, text) { a.text(id + '-t', text); a.show(id); };

  var S = [];

  /* ======================= A1. Setting Goals: SMART & OKRs ======================= */
  var KR = [
    { n: 'First reply time', from: 8, to: 2, mid: 5.6, end: 3.2, u: 'h' },
    { n: 'Satisfaction score', from: 80, to: 90, mid: 82, end: 86, u: '%' },
    { n: 'Help articles live', from: 40, to: 100, mid: 64, end: 82, u: '' }
  ];
  var score = function (k, v) { return Math.round((v - k.from) / (k.to - k.from) * 10) / 10; };
  var AVG = KR.reduce(function (s, k) { return s + score(k, k.end); }, 0) / KR.length;   /* 0.70 */
  var krY = function (k) { return 170 + 62 * k; };
  var span = function (k) { return k.from + k.u + ' → ' + k.to + k.u; };
  var WEEKS = 12, MIDWEEK = 6;
  var SMART = ['S', 'M', 'A', 'R', 'T'];

  S.push({
    id: 'goals-okrs', title: 'Setting Goals: SMART & OKRs', pillar: 'Goals', file: 'team-goals.md',
    tag: 'Turn a vague wish into a <b>SMART</b> goal, then align a team with <b>OKRs</b>: one ambitious objective, a few measurable key results.',
    code: [
      '# Setting goals',
      'Vague: “Improve support”',
      '(done when? measured how?)',
      '',
      '# SMART check',
      '- Specific: which metric, which team?',
      '- Measurable: a number to track',
      '- Achievable: a stretch, not a fantasy',
      '- Relevant: it matters to customers',
      '- Time-bound: a clear deadline',
      'SMART: “Cut first reply time',
      '  from 8h to 2h by 30 June”',
      '',
      '# OKR = Objective + Key Results',
      'Objective: “Delight customers with',
      '  fast, friendly help” (inspiring)',
      'KR1: first reply time 8h → 2h',
      'KR2: satisfaction 80% → 90%',
      'KR3: help articles live 40 → 100',
      '',
      '# Cascade and align',
      '- Company objective sits on top',
      '- Team OKRs ladder up to it',
      '- Draft them with the team',
      '',
      '# Check in weekly',
      '- Confidence per KR: on track?',
      '- Change tactics, keep the objective',
      '',
      '# Score at quarter end',
      '- Each KR 0.0–1.0 (share of the gap)',
      '- About 0.7 on a stretch OKR = good',
      '- Always 1.0? Goals were too safe'
    ].join('\n'),
    html: svg(
      wire('go-wc', 'M 535 62 L 535 86') +
      wire('go-trunk', 'M 344 158 L 344 ' + (krY(2) + 28), NONE) +
      range(3).map(function (k) { return wire('go-br' + k, 'M 344 ' + (krY(k) + 28) + ' L 358 ' + (krY(k) + 28)); }).join('')
    ) +
      /* left column: vague -> SMART */
      I('gv', 16, 16, '<div class="hd">Vague goal</div><div class="xpp-big" id="gv-t">“Improve support”' +
        '<span class="xpp-q">?</span><span class="xpp-q">?</span></div>', { w: 296, cls: 'card red hidden' }) +
      I('gl', 16, 96, SMART.map(function (c, k) { return '<span class="xpp-tile" id="gl' + k + '">' + c + '</span>'; }).join(''), { w: 296, cls: 'xpp-tiles hidden' }) +
      I('gh', 16, 146, 'Specific · Measurable · Achievable<br>Relevant · Time-bound', { w: 296, cls: 'xpp-hint hidden' }) +
      I('gs', 16, 190, '<div class="hd">SMART goal</div><div class="xpp-big">Cut <b>first reply time</b><br>from <b>8h to 2h</b> by <b>30 June</b></div>', { w: 296, cls: 'card green hidden' }) +
      I('gc', 16, 286, '<div class="hd" id="gc-h">Check-in · week ' + MIDWEEK + ' of ' + WEEKS + '</div>' +
        '<div class="xpp-weeks">' + range(WEEKS).map(function (w) { return '<i id="gw' + w + '"></i>'; }).join('') + '</div>' +
        '<div class="row">' + range(3).map(function (k) { return '<span class="chip gray xpp-chip" id="gcc' + k + '">KR' + (k + 1) + '</span>'; }).join('') + '</div>',
        { w: 296, cls: 'card blue hidden' }) +
      /* right side: company -> team objective -> key results */
      I('gco', 400, 10, '<div class="hd">Company objective</div><div class="xpp-mid">“Customers love coming back”</div>', { w: 270, cls: 'card purple xpp-tight hidden' }) +
      I('go', 330, 88, '<div class="hd">Objective · support team</div><div class="xpp-big">“Delight customers with fast, friendly help”</div>', { w: 454, cls: 'card blue hidden' }) +
      I('gsc', 676, 98, 'score <b id="gsc-v">–</b>', { w: 96, cls: 'xpp-score green hidden' }) +
      KR.map(function (k, j) {
        return I('gk' + j, 360, krY(j), '<div class="xpp-krh"><span><b>KR' + (j + 1) + '</b> ' + k.n + '</span><small id="gk' + j + '-n">' + span(k) + '</small></div>' +
          '<div class="xpp-krb"><span class="xpp-track"><i id="gk' + j + '-f"></i><em></em></span><b id="gk' + j + '-s">0.0</b></div>',
          { w: 424, cls: 'card gray xpp-kr hidden' });
      }).join('') +
      I('gtick', 360 + 12 + Math.round(0.7 * 358) - 40, krY(2) + 60, '0.7 ≈ good', { w: 80, cls: 'xpp-tag hidden' }) +
      moral(396, 'SMART makes one goal clear; OKRs align a whole team on ambition'),
    steps: [
      { line: [0, 1, 2], say: '“Improve support” sounds fine — but nobody can tell when it’s <b>done</b>, or what to do on Monday.', run: function (a) {
        a.show('gv'); a.add('gv', 'glow');
      }, wait: 2600 },
      { line: [4, 5, 6, 7, 8, 9], say: 'Run it through <b>SMART</b>: Specific, Measurable, Achievable, Relevant, Time-bound.', run: function (a) {
        a.rm('gv', 'glow'); a.show('gl gh');
        SMART.forEach(function (c, k) { a.later(250 + k * 300, function () { a.add('gl' + k, 'xpp-on'); }); });
      }, wait: 3000 },
      { line: [10, 11], say: 'Now it’s testable: cut <b>first reply time from 8h to 2h by 30 June</b>.', run: function (a) {
        a.add('gl', 'dim'); a.add('gv-t', 'xpp-strike'); a.add('gv', 'dim');
        a.show('gs'); a.add('gs', 'glow');
      }, wait: 2800 },
      { line: [13, 14, 15], say: 'An <b>OKR</b> starts with an <b>Objective</b>: short, inspiring, qualitative — where the team is heading.', run: function (a) {
        a.rm('gs', 'glow'); a.show('go'); a.add('go', 'glow');
      }, wait: 2600 },
      { line: [16, 17, 18], say: 'Three <b>Key Results</b> make it measurable — each has a start and a target. KR1 is our SMART goal.', run: function (a) {
        a.rm('go', 'glow'); a.show(ids('gk', 3)); a.draw('go-trunk ' + ids('go-br', 3));
        a.add('gk0 gs', 'glow');
      }, wait: 3000 },
      { line: [20, 21, 22, 23], say: '<b>Cascade</b>: the team objective ladders up to the company’s — drafted <b>with</b> the team, not handed down.', run: function (a) {
        a.rm('gk0 gs', 'glow'); a.show('gco'); a.draw('go-wc'); a.add('gco', 'glow');
      }, wait: 2900 },
      { line: [25, 26, 27], say: 'Weekly <b>check-ins</b>: KR2 is <b>at risk</b>, so the team changes tactics — the objective stays.', run: function (a) {
        a.rm('gco', 'glow'); a.show('gc');
        a.text('gc-h', 'Check-in · week ' + MIDWEEK + ' of ' + WEEKS);
        a.rm(ids('gw', WEEKS), 'xpp-on'); a.add(ids('gw', MIDWEEK), 'xpp-on');
        KR.forEach(function (k, j) {
          var s = score(k, k.mid), risk = j === 1;
          a.css('gk' + j + '-f', 'width', (s * 100) + '%');
          a.text('gk' + j + '-s', s.toFixed(1));
          a.text('gk' + j + '-n', span(k) + ' · now ' + k.mid + k.u);
          tone(a, 'gk' + j + ' gcc' + j, risk ? 'amber' : 'green');
          a.text('gcc' + j, 'KR' + (j + 1) + (risk ? ' at risk' : ' ✓'));
        });
        a.flash('gk1', 'shake');
      }, wait: 3200 },
      { line: [29, 30, 31, 32], say: 'Quarter end: score each KR 0.0–1.0. An average of <b>' + AVG.toFixed(1) + '</b> on a stretch OKR is a <b>good</b> result.', run: function (a) {
        a.text('gc-h', 'Quarter end · week ' + WEEKS + ' of ' + WEEKS);
        a.add(ids('gw', WEEKS), 'xpp-on');
        KR.forEach(function (k, j) {
          var s = score(k, k.end);
          a.css('gk' + j + '-f', 'width', (s * 100) + '%');
          a.text('gk' + j + '-n', span(k) + ' · now ' + k.end + k.u);
          a.set('gk' + j + '-s', s.toFixed(1));
          tone(a, 'gk' + j + ' gcc' + j, s >= 0.7 ? 'green' : 'amber');
          a.text('gcc' + j, 'KR' + (j + 1) + ' ' + s.toFixed(1));
        });
        a.show('gsc gtick'); a.text('gsc-v', AVG.toFixed(2)); a.add('gsc', 'glow');
      }, wait: 3400 },
      { say: 'Clear goals: <b>SMART</b> for a single target, <b>OKRs</b> to point a whole team the same way.', run: function (a) {
        a.rm('gsc', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A2. Difficult Conversations ======================= */
  var GC = { x: 74, y: 74, r: 56 };
  var gp = function (v) { var f = Math.PI * (1 - v / 100); return [GC.x + GC.r * Math.cos(f), GC.y - GC.r * Math.sin(f)]; };
  var arc = function (v0, v1, cls) {
    var p = gp(v0), q = gp(v1);
    return '<path class="xpp-arc ' + cls + '" d="M ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' A ' + GC.r + ' ' + GC.r + ' 0 0 1 ' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + '"/>';
  };
  var gauge = '<svg viewBox="0 0 148 84" width="148" height="84" aria-hidden="true">' +
    arc(0, 39, 'green') + arc(41, 69, 'amber') + arc(71, 100, 'red') +
    '<g class="xpp-needle" id="dc-nd"><line x1="' + GC.x + '" y1="' + GC.y + '" x2="' + GC.x + '" y2="' + (GC.y - GC.r + 10) + '"/>' +
    '<circle cx="' + GC.x + '" cy="' + GC.y + '" r="5"/></g></svg>';
  var stress = function (a, v) {
    a.css('dc-nd', '--a', (-90 + 1.8 * v) + 'deg');
    a.text('dc-gv', String(v));
    tone(a, 'dc-gl', v >= 70 ? 'red' : v >= 40 ? 'amber' : 'green');
  };
  var LAYERS = [
    ['What happened?', 'facts · intentions · blame', 'blue'],
    ['Feelings', 'theirs and yours', 'amber'],
    ['Identity', '“Am I good at my job?”', 'purple']
  ];
  var STEPS3 = ['Move project B to a peer', 'Flag risks early in our weekly 1:1', 'Review together in 2 weeks'];

  S.push({
    id: 'difficult-conversations', title: 'Difficult Conversations', pillar: 'Conversations', file: 'tough-talk.md',
    tag: 'Prepare the facts, open neutrally, <b>listen first</b>, trade blame for contribution — and leave with next steps.',
    code: [
      '# Difficult conversations',
      'Three conversations in one:',
      '- What happened? (facts, blame)',
      '- Feelings (theirs and yours)',
      '- Identity (“Am I good at my job?”)',
      '',
      '# Prepare',
      'Facts: 3 deadlines slipped ~1 week',
      'Intent: help them get back on track',
      '',
      '# Open: neutral and specific',
      '✗ “You’re unreliable.”',
      '✓ “The last three deadlines slipped',
      '  by about a week. Can we talk?”',
      '',
      '# Listen, then acknowledge',
      'Ask: “What’s going on from your side?”',
      'Echo: “That sounds like a lot.”',
      '(acknowledging is not agreeing)',
      '',
      '# From blame to contribution',
      'Blame: “Whose fault is it?”',
      'Contribution: “What did we each add?”',
      '',
      '# Agree next steps',
      '1. ' + STEPS3[0],
      '2. ' + STEPS3[1],
      '3. ' + STEPS3[2]
    ].join('\n'),
    html: svg() +
      LAYERS.map(function (l, k) {
        return I('dl' + k, 16 + 8 * k, 16 + 52 * k, '<b>' + l[0] + '</b><small>' + l[1] + '</small>', { w: 230 - 16 * k, cls: 'xpp-layer ' + l[2] + ' hidden' });
      }).join('') +
      I('dp', 16, 174, '<div class="hd">Prepare</div>' +
        '<div class="xpp-line"><i>Facts</i>3 deadlines, ~1 week late</div>' +
        '<div class="xpp-line"><i>Intent</i>help, not win</div>', { w: 230, cls: 'card blue hidden' }) +
      I('db', 16, 278, '<div class="hd">Blame → contribution</div>' +
        '<div class="xpp-line xpp-strike red">✗ “Whose fault is it?”</div>' +
        '<div class="xpp-line green">✓ “What did we each add?”</div>', { w: 230, cls: 'card green hidden' }) +
      I('dbad', 262, 240, '✗ “You’re unreliable.”', { w: 200, cls: 'xpp-bad red hidden' }) +
      bub('dm', 256, 16, 220, 'Manager', 'xpp-tl', 'blue') +
      bub('de', 488, 16, 190, 'Employee', 'xpp-tl', 'gray') +
      fig('dfm', 290, 120, 'Manager', 'blue') +
      fig('dfe', 520, 120, 'Employee', 'gray') +
      I('dtab', 276, 222, '', { w: 340, h: 12, cls: 'xpp-table hidden' }) +
      I('dg', 636, 112, gauge, { w: 148, h: 84, cls: 'xpp-gauge hidden' }) +
      I('dc-gl', 636, 200, 'stress <b id="dc-gv">0</b>', { w: 148, cls: 'xpp-glabel gray hidden' }) +
      I('dn', 262, 246, '<div class="hd">Next steps · agreed</div>' +
        STEPS3.map(function (s, k) { return '<div class="xpp-line" id="dn' + k + '"><i>' + (k + 1) + '.</i>' + s + '</div>'; }).join(''),
        { w: 360, cls: 'card green hidden' }) +
      moral(396, 'Prepare, open neutrally, listen first, own your part, agree next steps'),
    steps: [
      { line: [0, 1, 2, 3, 4], say: 'Every difficult conversation is really <b>three</b>: what happened, the feelings, and what it means for each person’s <b>identity</b>.', run: function (a) {
        range(3).forEach(function (k) { a.later(k * 450, function () { a.show('dl' + k); }); });
      }, wait: 3000 },
      { line: [6, 7, 8], say: '<b>Prepare</b>: get the facts straight and check your <b>intent</b> — to help, not to win.', run: function (a) {
        a.show('dp dfm dtab'); a.add('dp', 'glow');
      }, wait: 2600 },
      { line: [10, 11, 12, 13], say: 'Open with a <b>neutral, specific</b> statement — facts, not labels like “unreliable”.', run: function (a) {
        a.rm('dp', 'glow'); a.show('dfe dg dc-gl dbad');
        say(a, 'dm', '“The last three deadlines slipped by about a week. Can we talk about it?”');
        a.add('dl0', 'glow'); stress(a, 80);
      }, wait: 3200 },
      { line: [15, 16], say: 'Then <b>listen</b>: ask for their side. As they feel heard, their stress starts to drop.', run: function (a) {
        a.rm('dl0', 'glow'); a.hide('dbad');
        say(a, 'dm', '“What’s going on from your side?”');
        say(a, 'de', '“I’ve been covering two projects since March.”');
        a.add('dfm', 'glow'); stress(a, 62);
      }, wait: 3200 },
      { line: [17, 18], say: '<b>Acknowledge</b> the feelings out loud. It isn’t agreeing — it shows you heard.', run: function (a) {
        say(a, 'dm', '“That sounds like a lot. I didn’t realise.”');
        say(a, 'de', '“Honestly, I was worried you’d think I can’t cope.”');
        a.add('dl1 dl2', 'glow'); stress(a, 45);
      }, wait: 3200 },
      { line: [20, 21, 22], say: 'Move from <b>blame</b> to <b>contribution</b>: what did each of us do that led here?', run: function (a) {
        a.rm('dl1 dl2 dfm', 'glow'); a.show('db');
        say(a, 'dm', '“I added project B without checking your load.”');
        say(a, 'de', '“And I didn’t flag it early.”');
        stress(a, 30);
      }, wait: 3200 },
      { line: [24, 25, 26, 27], say: 'Agree concrete <b>next steps</b> with owners and a date to review — then follow up.', run: function (a) {
        a.show('dn'); a.add('dn', 'glow');
        say(a, 'dm', '“So: B moves to a peer, and we review in two weeks?”');
        say(a, 'de', '“Yes — that works for me.”');
        tone(a, 'dfe', 'green'); stress(a, 20);
      }, wait: 3200 },
      { say: 'Calm, specific, curious: the hard talk becomes a <b>shared plan</b>.', run: function (a) {
        a.rm('dn', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= A3. Coaching with GROW ======================= */
  var MX = [130, 310, 490, 670];   /* milestone centres on the path */
  var PY = 84;
  var MS = [['G', 'Goal'], ['R', 'Reality'], ['O', 'Options'], ['W', 'Will · way forward']];
  var OPTS = [['Rehearse with a peer', 150, 172], ['Cut to 5 slides', 338, 150], ['List likely questions', 504, 182]];
  var SPX = function (f) { return 100 + Math.round(600 * f) - 10; };   /* spectrum 0 (tell) .. 1 (ask) -> marker x */
  var mark = function (a, f) { a.move('cs-m', SPX(f), 334); };
  var lit = function (a, n) {
    range(4).forEach(function (k) {
      a.rm('cm' + k, 'xpp-on glow');
      if (k < n) a.add('cm' + k, 'xpp-on');
      if (k === n - 1) a.add('cm' + k, 'glow');
      if (k < n) a.draw('cp' + k); else a.rm('cp' + k, 'drawn');
    });
  };

  S.push({
    id: 'coaching-grow', title: 'Coaching with GROW', pillar: 'Coaching', file: 'coaching.md',
    tag: 'Walk the path <b>Goal → Reality → Options → Will</b> with open questions, so the answer and the commitment are <b>theirs</b>.',
    code: [
      '# Coaching with GROW',
      '(Alexander, Fine & Whitmore, 1980s)',
      'Tell: “Just cut it to five slides.”',
      '(quick, but it’s your answer)',
      '',
      '# G · Goal',
      'Ask: “What do you want from this?”',
      '',
      '# R · Reality',
      'Ask: “What’s happening right now?”',
      'Ask: “What have you tried so far?”',
      '',
      '# O · Options',
      'Ask: “What could you do?”',
      'Ask: “What else?” (then stay quiet)',
      '',
      '# W · Will (way forward)',
      'Ask: “Which will you do, by when?”',
      'Ask: “How sure are you, 1–10?”',
      '',
      '# Tell ↔ Ask spectrum',
      '- Tell: urgent, safety, brand-new',
      '- Ask: growth, ownership, skill',
      '- Default to asking; tell when needed'
    ].join('\n'),
    html: svg(
      '<path class="xpp-road" d="M 40 ' + PY + ' L 760 ' + PY + '"/>' +
      range(4).map(function (k) { return wire('cp' + k, 'M ' + (k ? MX[k - 1] : 40) + ' ' + PY + ' L ' + MX[k] + ' ' + PY, { marker: 'none', cls: 'xpp-prog' }); }).join('')
    ) +
      MS.map(function (m, k) {
        return I('cm' + k, MX[k] - 24, PY - 24, m[0], { w: 48, h: 48, cls: 'xpp-mile green hidden' }) +
          I('cml' + k, MX[k] - 70, PY + 30, m[1], { w: 140, cls: 'xpp-mlabel hidden' });
      }).join('') +
      fig('cfm', 30, 168, 'Manager', 'blue') +
      fig('cfr', 700, 168, 'Report', 'gray') +
      bub('cq', 116, 150, 262, 'Manager asks', 'xpp-tL', 'blue') +
      bub('ca', 400, 204, 286, 'Report', 'xpp-tR', 'gray') +
      I('cconf', 690, 136, '8/10 sure', { w: 96, cls: 'xpp-score green hidden' }) +
      OPTS.map(function (o, k) { return I('co' + k, o[1], 280, o[0], { w: o[2], cls: 'chip purple xpp-opt hidden' }); }).join('') +
      I('cs-l', 30, 330, 'Tell', { w: 60, cls: 'xpp-end amber hidden' }) +
      I('cs-r', 710, 330, 'Ask', { w: 60, cls: 'xpp-end green hidden' }) +
      I('cs-b', 100, 337, '', { w: 600, h: 12, cls: 'xpp-spec hidden' }) +
      I('cs-m', SPX(0), 334, '', { w: 20, h: 20, cls: 'xpp-knob blue hidden' }) +
      I('cs-tl', 100, 356, 'tell when: urgent · safety · brand-new', { cls: 'xpp-note amber hidden' }) +
      I('cs-tr', 440, 356, 'ask when: growth · ownership', { w: 260, cls: 'xpp-note green xpp-right hidden' }) +
      moral(396, 'Ask, don’t tell: their answer, their commitment'),
    steps: [
      { line: [0, 1], say: '<b>GROW</b> is a coaching path: <b>G</b>oal → <b>R</b>eality → <b>O</b>ptions → <b>W</b>ill, the way forward.', run: function (a) {
        a.show(ids('cm', 4) + ' ' + ids('cml', 4));
        range(4).forEach(function (k) { a.later(k * 300, function () { a.flash('cm' + k, 'pulse'); }); });
      }, wait: 2800 },
      { line: [2, 3], say: 'The habit: <b>tell</b>. It’s quick — but it’s your answer, and they learn to wait for the next one.', run: function (a) {
        a.show('cfm cfr cs-l cs-r cs-b cs-m'); mark(a, 0);
        a.add('cfr', 'dim'); tone(a, 'cq', 'amber');
        a.text('cq', '<i class="xpp-who">Manager tells</i><span id="cq-t">“Just cut it to five slides.”</span>'); a.show('cq');
      }, wait: 3000 },
      { line: [5, 6], say: '<b>Goal</b>: instead, ask what they want from this conversation — and from the presentation.', run: function (a) {
        a.rm('cfr', 'dim'); tone(a, 'cq', 'blue'); lit(a, 1); mark(a, 0.35);
        a.text('cq', '<i class="xpp-who">Manager asks</i><span id="cq-t"></span>');
        say(a, 'cq', '“What do you want to get out of this?”');
        say(a, 'ca', '“Present our quarter results calmly — and handle questions.”');
      }, wait: 3200 },
      { line: [8, 9, 10], say: '<b>Reality</b>: what’s happening now, what they’ve tried. No judging, no fixing yet.', run: function (a) {
        lit(a, 2); mark(a, 0.55);
        say(a, 'cq', '“What happened last time? What have you tried?”');
        say(a, 'ca', '“I rushed, ran over time, and froze on one question.”');
      }, wait: 3200 },
      { line: [12, 13, 14], say: '<b>Options</b>: they generate the ideas. “What else?” — then stay quiet and let them think.', run: function (a) {
        lit(a, 3); mark(a, 0.75);
        say(a, 'cq', '“What could you try? …What else?”');
        say(a, 'ca', '“A few ideas…”');
        a.rm(ids('co', 3), 'dim glow');
        range(3).forEach(function (k) { a.later(200 + k * 420, function () { a.spawn('co' + k, 'cfr'); }); });
      }, wait: 3400 },
      { line: [16, 17, 18], say: '<b>Will</b>: they choose a step, set a date and rate their confidence. Their plan, their commitment.', run: function (a) {
        lit(a, 4); mark(a, 0.85);
        a.show(ids('co', 3));
        say(a, 'cq', '“Which will you do, by when? How sure, 1–10?”');
        say(a, 'ca', '“Rehearse with a peer Thursday, list questions by Friday.”');
        a.add('co1', 'dim'); a.add('co0 co2', 'glow'); tone(a, 'co0 co2', 'green');
        a.show('cconf'); tone(a, 'cfr', 'green');
      }, wait: 3400 },
      { line: [20, 21, 22, 23], say: 'Tell ↔ ask is a <b>spectrum</b>: tell when it’s urgent, a safety issue or they’re brand new; otherwise ask.', run: function (a) {
        a.rm('co0 co2', 'glow'); a.show('cs-tl cs-tr'); mark(a, 0.85);
        a.add('cs-m', 'glow');
      }, wait: 3200 },
      { say: 'Good coaching asks more than it tells — and the person leaves <b>owning</b> the next step.', run: function (a) {
        a.rm('cs-m', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.LL_ADVANCED = S;
})();
