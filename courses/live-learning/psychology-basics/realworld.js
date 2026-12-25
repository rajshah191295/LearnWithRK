/* Psychology Basics track: Real world (level 'pro'): product design, psychological safety, fair hiring.
 * Stage is 800 x 450 px. NOTES panel (lang: 'notes'); steps find their note lines by full text with a finder.
 * Steps build on each other; a jump replays every earlier step at once, so a deep link lands on the same
 * picture as playback. Numbers come from fixed data with checks that throw if they drift.
 * Every class and id starts with psy4- (CSS: realworld.css).
 * People, companies and figures are fictional examples. Not legal advice: check the official source. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var fm = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var FIG = '<svg class="psy4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psy4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psy4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="psy4-eye" cx="27" cy="18.5" r="1.8"/><circle class="psy4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="psy4-mo psy4-mo-ok" d="M27 26.5 L37 26.5"/><path class="psy4-mo psy4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="psy4-mo psy4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + role + '</small>', { w: 56, cls: 'psy4-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'psy4-hap psy4-sad'); if (m) a.add(id, 'psy4-' + m); };
  var bub = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'psy4-bub ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Designing for Real Minds ======================= */
  var uxCode = [
    '# Designing for Real Minds',
    'Case: Kumo Pay, a Tokyo payments app (fictional)',
    'Sign-up completion is only 38%',
    '',
    '# Cognitive load',
    '- Nine fields on one screen overload working memory',
    '- Fix: three short steps of three fields',
    '',
    '# Choice overload',
    '- Twelve plans: slow decisions, many give up',
    '- Hick’s law: time grows with the log of options',
    '- Fix: three plans, one marked “recommended”',
    '',
    '# Defaults',
    '- Most people keep the default',
    '- Choose defaults that serve the user',
    '',
    '# Ethics: no dark patterns',
    '- No pre-ticked paid extras, no hidden cancel',
    '- Consumer rules apply: check the official source',
    '',
    '# Result',
    '- A/B test: completion 38% → 61%'
  ];
  var uxAt = finder(uxCode, 'ux-design');
  var FIELDS = ['Name', 'Name (kana)', 'Birth date', 'Email', 'Phone', 'Postcode', 'Address', 'Password', 'Confirm'];
  var STEPS = 3, PER = FIELDS.length / STEPS;
  var PLANS0 = 12, PLANS1 = 3, B = 0.2; /* Hick's law: T = b * log2(n + 1), b in seconds (example value) */
  var hick = function (n) { return (B * Math.log2(n + 1)).toFixed(2); };
  var DONE0 = 38, DONE1 = 61;
  if (PER !== 3 || hick(PLANS0) !== '0.74' || hick(PLANS1) !== '0.40' || DONE1 - DONE0 !== 23) throw new Error('ux-design: data');
  S.push({
    level: 'pro', id: 'ux-design', title: 'Designing for Real Minds', pillar: 'Product', file: 'ux-design.md',
    tag: 'Design that respects <b>memory, attention and choice</b> limits lifts results, as long as it stays honest.',
    code: uxCode.join('\n'),
    html:
      I('psy4-ux-ph', 20, 40, '<div class="psy4-notch"></div><div class="psy4-ptitle" id="psy4-ux-pt">Create account</div>' +
        FIELDS.map(function (f, k) { return '<div class="psy4-fld" id="psy4-ux-f' + k + '">' + f + '</div>'; }).join('') +
        '<div class="psy4-dots hidden" id="psy4-ux-st">' + range(STEPS).map(function (k) { return '<i class="' + (k ? '' : 'on') + '"></i>'; }).join('') + '</div>', { w: 190, h: 312, cls: 'psy4-phone hidden' }) +
      I('psy4-ux-load', 20, 358, '', { cls: 'chip red hidden' }) +
      I('psy4-ux-pl', 230, 40, '<div class="hd">Choose a plan</div><div class="psy4-grid" id="psy4-ux-g">' +
        range(PLANS0).map(function (k) { return '<i class="psy4-plan" id="psy4-ux-p' + k + '">' + fm('Plan {0}', k + 1) + '</i>'; }).join('') + '</div>' +
        '<div class="psy4-cap" id="psy4-ux-hk"></div>', { w: 310, h: 196, cls: 'card gray hidden' }) +
      I('psy4-ux-df', 230, 250, '<div class="hd">Defaults and ethics</div>' +
        '<div class="psy4-opt hidden" id="psy4-ux-o0"><i class="psy4-tg on"></i>Email receipts (free)</div>' +
        '<div class="psy4-opt hidden" id="psy4-ux-o1"><i class="psy4-tg on" id="psy4-ux-tg1"></i>Phone insurance ¥300/month</div>', { w: 310, h: 134, cls: 'card gray hidden' }) +
      I('psy4-ux-rs', 560, 40, '<div class="hd">Sign-up completion</div><div class="psy4-cols">' +
        '<div class="psy4-colw"><i class="red" id="psy4-ux-c0" style="height:' + DONE0 * 2 + 'px"></i><b>' + DONE0 + '%</b><span>Before</span></div>' +
        '<div class="psy4-colw hidden" id="psy4-ux-cw1"><i class="green" style="height:' + DONE1 * 2 + 'px"></i><b>' + DONE1 + '%</b><span>New flow</span></div></div>', { w: 220, h: 230, cls: 'card gray hidden' }) +
      I('psy4-ux-ab', 560, 284, fm('A/B test: +{0} points', DONE1 - DONE0), { cls: 'chip green hidden' }) +
      moral('psy4-ux-moral', 'Design for real minds, and never against them'),
    steps: [
      { line: uxAt('# Designing for Real Minds', 'Case: Kumo Pay, a Tokyo payments app (fictional)', 'Sign-up completion is only 38%'), say: fm('Kumo Pay, a Tokyo payments app, has a problem: only <b>{0}%</b> of people who start sign-up finish it.', DONE0), run: function (a) {
        a.show('psy4-ux-ph psy4-ux-rs');
      }, wait: 3400 },
      { line: uxAt('# Cognitive load', '- Nine fields on one screen overload working memory'), say: fm('<b>{0} fields</b> on one screen overload working memory, which holds only a few chunks. People stall and leave.', FIELDS.length), run: function (a) {
        a.text('psy4-ux-load', fm('{0} fields at once', FIELDS.length)); a.show('psy4-ux-load'); a.flash('psy4-ux-ph', 'shake');
      }, wait: 3600 },
      { line: uxAt('- Fix: three short steps of three fields'), say: fm('Fix: <b>{0} short steps</b> of {1} fields, with a progress bar. Each screen fits in the mind.', STEPS, PER), run: function (a) {
        range(FIELDS.length).forEach(function (k) { if (k >= PER) a.add('psy4-ux-f' + k, 'psy4-off'); });
        a.show('psy4-ux-st'); a.text('psy4-ux-pt', fm('Step 1 of {0}', STEPS));
        a.text('psy4-ux-load', fm('{0} fields per step', PER)); tone(a, 'psy4-ux-load', 'green');
      }, wait: 3600 },
      { line: uxAt('# Choice overload', '- Twelve plans: slow decisions, many give up'), say: fm('Next screen: <b>{0} plans</b>. Too many options slow people down, and many give up instead of choosing.', PLANS0), run: function (a) {
        a.show('psy4-ux-pl');
      }, wait: 3400 },
      { line: uxAt('- Hick’s law: time grows with the log of options'), say: fm('<b>Hick’s law</b>: choice time grows with the log of the number of options. With an example constant: {0} s for {1} plans.', hick(PLANS0), PLANS0), run: function (a) {
        a.text('psy4-ux-hk', fm('T = b × log₂(n + 1): {0} plans → {1} s', PLANS0, hick(PLANS0)));
      }, wait: 3800 },
      { line: uxAt('- Fix: three plans, one marked “recommended”'), say: fm('Fix: <b>{0} plans</b>, one marked “recommended”. Decision time falls to {1} s, and fewer people quit.', PLANS1, hick(PLANS1)), run: function (a) {
        range(PLANS0).forEach(function (k) { if (k >= PLANS1) a.add('psy4-ux-p' + k, 'psy4-off'); });
        a.add('psy4-ux-g', 'psy4-few'); a.add('psy4-ux-p1', 'psy4-rec');
        a.text('psy4-ux-hk', fm('{0} plans → {1} s', PLANS1, hick(PLANS1)));
      }, wait: 3800 },
      { line: uxAt('# Defaults', '- Most people keep the default', '- Choose defaults that serve the user'), say: '<b>Defaults</b> are powerful because most people keep them. Free email receipts on by default helps users.', run: function (a) {
        a.show('psy4-ux-df psy4-ux-o0');
      }, wait: 3600 },
      { line: uxAt('# Ethics: no dark patterns', '- No pre-ticked paid extras, no hidden cancel', '- Consumer rules apply: check the official source'), say: 'But a <b>pre-ticked paid add-on</b> is a dark pattern. Remove it, make cancelling easy, and check consumer rules at the official source.', run: function (a) {
        a.show('psy4-ux-o1'); a.later(800, function () { a.add('psy4-ux-o1', 'psy4-bad'); a.rm('psy4-ux-tg1', 'on'); });
      }, wait: 4000 },
      { line: uxAt('# Result', '- A/B test: completion 38% → 61%'), say: fm('An A/B test compares old and new flows. Completion rises from {0}% to <b>{1}%</b>.', DONE0, DONE1), run: function (a) {
        a.show('psy4-ux-cw1 psy4-ux-ab'); a.flash('psy4-ux-cw1');
      }, wait: 3600 },
      { say: 'Design for <b>real minds</b>, and never against them.', run: function (a) {
        a.show('psy4-ux-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Psychological Safety ======================= */
  var psCode = [
    '# Psychological Safety',
    'Case: a Sakura Systems team in Osaka (fictional)',
    '',
    '# What it is',
    '- Belief that you can speak up without punishment',
    '- Not “being nice”: high standards plus safety',
    '',
    '# The silent risk',
    '- A junior sees a problem but stays quiet',
    '- The problem is found later, at a higher cost',
    '',
    '# What leaders do',
    '- Frame the work as learning: “we will miss things”',
    '- Ask: “What am I missing?”',
    '- Respond with thanks, not blame',
    '',
    '# Japan context',
    '- Seniority and “reading the air” can mute dissent',
    '- One-to-ones and written input before meetings help',
    '',
    '# Measure it',
    '- A short anonymous survey and issues raised per sprint'
  ];
  var psAt = finder(psCode, 'psych-safety');
  var RAISED = [1, 1, 2, 4, 5, 6], FIX_PROD = 3, FIX_REV = 1;
  if (RAISED.length !== 6 || RAISED[5] / RAISED[0] !== 6) throw new Error('psych-safety: data');
  /* quadrant: x = standards, y = safety; zones are 0 apathy, 1 anxiety, 2 comfort, 3 learning */
  var ZONES = [['Apathy', 0, 1], ['Anxiety', 1, 1], ['Comfort', 0, 0], ['Learning', 1, 0]];
  var QX = function (c) { return 30 + c * 150; }, QY = function (r) { return 30 + r * 72; };
  S.push({
    level: 'pro', id: 'psych-safety', title: 'Psychological Safety at Work', pillar: 'Teams', file: 'psych-safety.md',
    tag: 'Teams learn fastest when people can <b>speak up</b> without fear, and leaders build that on purpose.',
    code: psCode.join('\n'),
    html:
      fig('psy4-ps-mori', 40, 130, 'Mori', 'manager', 'amber hidden') +
      fig('psy4-ps-haru', 150, 130, 'Haruto', 'junior', 'blue hidden') +
      fig('psy4-ps-saki', 260, 130, 'Saki', 'senior', 'purple hidden') +
      bub('psy4-ps-b0', 20, 30, 150, 'amber') +
      bub('psy4-ps-b1', 172, 66, 220, 'blue') +
      I('psy4-ps-cost', 20, 220, '', { cls: 'chip red hidden' }) +
      I('psy4-ps-q', 420, 40, '<div class="hd">Safety × standards</div><div class="psy4-quad">' +
        ZONES.map(function (z, k) { return '<span class="psy4-zone" id="psy4-ps-z' + k + '" style="left:' + QX(z[1]) + 'px;top:' + QY(z[2]) + 'px">' + z[0] + '</span>'; }).join('') +
        '<em class="psy4-qy">Safety ↑</em><em class="psy4-qx">Standards →</em><i class="psy4-qdot hidden" id="psy4-ps-dot" style="left:' + (QX(1) + 100) + 'px;top:' + (QY(1) + 4) + 'px"></i></div>', { w: 360, h: 204, cls: 'card gray hidden' }) +
      I('psy4-ps-ld', 20, 252, '<div class="hd">Leader moves</div>' +
        '<div class="psy4-mv hidden" id="psy4-ps-m0">① Frame as learning</div><div class="psy4-mv hidden" id="psy4-ps-m1">② Ask what is missing</div><div class="psy4-mv hidden" id="psy4-ps-m2">③ Thank, don’t blame</div>' +
        '<div class="psy4-mv amber hidden" id="psy4-ps-m3">Japan: 1:1s and written input first</div>', { w: 380, cls: 'card gray hidden' }) +
      I('psy4-ps-ch', 420, 258, '<div class="hd">Issues raised per sprint</div><div class="psy4-spr">' +
        RAISED.map(function (v, k) { return '<div class="psy4-sb"><i style="height:' + v * 11 + 'px"></i><b>' + v + '</b><span>' + fm('S{0}', k + 1) + '</span></div>'; }).join('') + '</div>', { w: 360, h: 128, cls: 'card gray hidden' }) +
      moral('psy4-ps-moral', 'Make speaking up safe, and keep the bar high'),
    steps: [
      { line: psAt('# Psychological Safety', 'Case: a Sakura Systems team in Osaka (fictional)'), say: 'A Sakura Systems team in Osaka: Mori the manager, Haruto, a junior engineer, and Saki, a senior engineer.', run: function (a) {
        a.show('psy4-ps-mori psy4-ps-haru psy4-ps-saki');
      }, wait: 3400 },
      { line: psAt('# What it is', '- Belief that you can speak up without punishment', '- Not “being nice”: high standards plus safety'), say: '<b>Psychological safety</b>: the shared belief that you can speak up without punishment. With high standards, it puts a team in the <b>learning</b> zone.', run: function (a) {
        a.show('psy4-ps-q'); a.add('psy4-ps-z3', 'psy4-zon');
      }, wait: 4000 },
      { line: psAt('# The silent risk', '- A junior sees a problem but stays quiet'), say: 'Mori asks “Any concerns?” Haruto spots a risk in the payment retry logic, but stays <b>silent</b>. The team is in the anxiety zone.', run: function (a) {
        a.rm('psy4-ps-z3', 'psy4-zon'); a.add('psy4-ps-z1', 'psy4-zon'); a.show('psy4-ps-dot');
        talk(a, 'psy4-ps-b0', 'Any concerns? No? Good.'); a.add('psy4-ps-b1', 'psy4-th'); talk(a, 'psy4-ps-b1', 'The retry could charge twice… but who am I to say?');
        mood(a, 'psy4-ps-haru', 'sad');
      }, wait: 4200 },
      { line: psAt('- The problem is found later, at a higher cost'), say: fm('The bug reaches customers. Fixing it in production takes <b>{0} days</b> and an apology to the client.', FIX_PROD), run: function (a) {
        a.hide('psy4-ps-b0 psy4-ps-b1'); a.text('psy4-ps-cost', fm('Found in production: {0} days to fix', FIX_PROD)); a.show('psy4-ps-cost'); a.flash('psy4-ps-cost', 'shake');
        mood(a, 'psy4-ps-mori', 'sad');
      }, wait: 3800 },
      { line: psAt('# What leaders do', '- Frame the work as learning: “we will miss things”'), say: 'Mori changes how she leads. First, she <b>frames the work as learning</b>: “This is new; we will miss things, so I need your eyes.”', run: function (a) {
        a.show('psy4-ps-ld psy4-ps-m0'); mood(a, 'psy4-ps-mori', null); a.hide('psy4-ps-cost');
        talk(a, 'psy4-ps-b0', 'We will miss things. I need your eyes.');
      }, wait: 4000 },
      { line: psAt('- Ask: “What am I missing?”'), say: 'Second, she <b>asks</b> a real question: “What am I missing?”, and waits. Haruto speaks up.', run: function (a) {
        a.show('psy4-ps-m1'); talk(a, 'psy4-ps-b0', 'What am I missing?');
        a.rm('psy4-ps-b1', 'psy4-th'); a.later(800, function () { talk(a, 'psy4-ps-b1', 'The retry could charge customers twice.'); mood(a, 'psy4-ps-haru', null); });
      }, wait: 4000 },
      { line: psAt('- Respond with thanks, not blame'), say: fm('Third, she <b>responds with thanks</b>. The bug is fixed in review in about {0} hour, not {1} days.', FIX_REV, FIX_PROD), run: function (a) {
        a.show('psy4-ps-m2'); talk(a, 'psy4-ps-b0', 'Thank you, that saves us.'); mood(a, 'psy4-ps-haru', 'hap'); mood(a, 'psy4-ps-mori', 'hap');
        a.text('psy4-ps-cost', fm('Found in review: about {0} hour', FIX_REV)); tone(a, 'psy4-ps-cost', 'green'); a.show('psy4-ps-cost');
      }, wait: 4000 },
      { line: psAt('# Japan context', '- Seniority and “reading the air” can mute dissent', '- One-to-ones and written input before meetings help'), say: 'In Japan, <b>seniority</b> and “reading the air” can make juniors wait. One-to-ones and written input before meetings give them a voice.', run: function (a) {
        a.show('psy4-ps-m3'); a.flash('psy4-ps-m3');
      }, wait: 4000 },
      { line: psAt('# Measure it', '- A short anonymous survey and issues raised per sprint'), say: fm('Measure it: a short anonymous survey and issues raised per sprint, from {0} to <b>{1}</b>. The team moves to the learning zone.', RAISED[0], RAISED[RAISED.length - 1]), run: function (a) {
        a.show('psy4-ps-ch'); a.rm('psy4-ps-z1', 'psy4-zon'); a.add('psy4-ps-z3', 'psy4-zon');
        a.css('psy4-ps-dot', 'top', (QY(0) + 4) + 'px');
      }, wait: 4000 },
      { say: 'Make <b>speaking up</b> safe, and keep the bar <b>high</b>.', run: function (a) {
        a.show('psy4-ps-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Debiasing a Hiring Panel ======================= */
  var hrCode = [
    '# Debiasing a Hiring Panel',
    'Case: Hoshi Apps hires one engineer (fictional)',
    '',
    '# What goes wrong',
    '- Halo effect: one strong trait colours everything',
    '- Similarity bias: “a good fit” can mean “like me”',
    '- The first speaker anchors the panel',
    '',
    '# Structured interviews',
    '- Same questions for every candidate',
    '- A scoring rubric agreed in advance',
    '',
    '# Independent scores first',
    '- Each interviewer scores alone, then they discuss',
    '- Average the scores; discuss the big gaps',
    '',
    '# Japan context',
    '- New-graduate hiring means many interviews at once',
    '- A shared rubric keeps decisions consistent',
    '',
    '# Check the outcome',
    '- Compare scores with later performance'
  ];
  var hrAt = finder(hrCode, 'fair-hiring');
  var CRIT = ['Problem solving', 'Code', 'Teamwork', 'Talk'];
  /* candidates: name, gut score after an unstructured chat, rubric averages per criterion (1-5) */
  var CAND = [['Kenta', 4.6, [3, 3, 3, 5]], ['Lina', 3.4, [4, 4, 4, 3]], ['Maya', 3.6, [5, 4, 4, 4]]];
  var mean = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0) / xs.length; };
  var AVG = CAND.map(function (c) { return mean(c[2]); });
  var best = function (vals) { return vals.indexOf(Math.max.apply(null, vals)); };
  var GUT_TOP = best(CAND.map(function (c) { return c[1]; })), RUB_TOP = best(AVG);
  if (AVG.join(',') !== '3.5,3.75,4.25' || GUT_TOP !== 0 || RUB_TOP !== 2) throw new Error('fair-hiring: data');
  var cell = function (r, c, v) { return '<td class="psy4-c hidden" id="psy4-hr-c' + r + c + '">' + v + '</td>'; };
  S.push({
    level: 'pro', id: 'fair-hiring', title: 'Debiasing a Hiring Panel', pillar: 'Decisions', file: 'fair-hiring.md',
    tag: 'Structured questions, a rubric and <b>independent scores</b> turn a panel’s gut feeling into a fairer decision.',
    code: hrCode.join('\n'),
    html:
      fig('psy4-hr-p0', 30, 54, 'Mori', 'lead', 'amber hidden') +
      fig('psy4-hr-p1', 110, 54, 'Aki', 'engineer', 'gray hidden') +
      fig('psy4-hr-p2', 190, 54, 'Sam', 'engineer', 'gray hidden') +
      bub('psy4-hr-b0', 20, 154, 230, 'amber') +
      I('psy4-hr-tb', 280, 40, '<table class="psy4-tab"><thead><tr><th>Candidate</th><th>Gut</th>' +
        CRIT.map(function (c, k) { return '<th class="psy4-c hidden" id="psy4-hr-h' + k + '">' + c + '</th>'; }).join('') + '<th class="psy4-c hidden" id="psy4-hr-ha">Avg</th></tr></thead><tbody>' +
        CAND.map(function (c, r) {
          return '<tr id="psy4-hr-r' + r + '"><td><b>' + c[0] + '</b></td><td class="psy4-gut" id="psy4-hr-g' + r + '">' + c[1].toFixed(1) + '</td>' +
            c[2].map(function (v, k) { return cell(r, k, v); }).join('') + cell(r, 'a', AVG[r].toFixed(2)) + '</tr>';
        }).join('') + '</tbody></table>', { w: 500, cls: 'card gray hidden' }) +
      I('psy4-hr-k0', 280, 196, 'Halo: confident talk', { cls: 'chip red hidden' }) +
      I('psy4-hr-k1', 460, 196, 'Similarity: same university', { cls: 'chip red hidden' }) +
      I('psy4-hr-k2', 280, 232, 'Anchor: the lead spoke first', { cls: 'chip red hidden' }) +
      I('psy4-hr-q', 20, 230, '<div class="hd">Same questions, rubric</div><div class="psy4-sm">“Tell us about a bug you fixed.”<br>1 = vague · 3 = clear steps · 5 = clear steps + prevention</div>', { w: 240, cls: 'card blue hidden' }) +
      I('psy4-hr-res', 280, 284, '', { w: 500, cls: 'chip green psy4-wide hidden' }) +
      I('psy4-hr-jp', 280, 330, 'Japan: new-graduate season, one rubric', { cls: 'chip amber hidden' }) +
      I('psy4-hr-out', 280, 362, 'Check: scores vs performance after 1 year', { cls: 'chip purple hidden' }) +
      moral('psy4-hr-moral', 'Score alone against a rubric, then talk'),
    steps: [
      { line: hrAt('# Debiasing a Hiring Panel', 'Case: Hoshi Apps hires one engineer (fictional)'), say: 'Hoshi Apps is hiring one engineer. A panel of three meets three candidates in a relaxed, unstructured chat.', run: function (a) {
        a.show('psy4-hr-p0 psy4-hr-p1 psy4-hr-p2 psy4-hr-tb');
      }, wait: 3400 },
      { line: hrAt('# What goes wrong', '- Halo effect: one strong trait colours everything'), say: fm('Kenta is a confident speaker. The <b>halo effect</b> spreads that one trait to everything: gut score <b>{0}</b>.', CAND[0][1].toFixed(1)), run: function (a) {
        a.show('psy4-hr-k0'); a.add('psy4-hr-g0', 'psy4-hi'); a.add('psy4-hr-r0', 'psy4-glow');
      }, wait: 3600 },
      { line: hrAt('- Similarity bias: “a good fit” can mean “like me”'), say: 'He went to the same university as Mori. <b>Similarity bias</b>: “a great fit” can quietly mean “like me”.', run: function (a) {
        a.show('psy4-hr-k1');
      }, wait: 3600 },
      { line: hrAt('- The first speaker anchors the panel'), say: 'Mori speaks first: “Kenta, clearly.” Aki and Sam agree. The first voice <b>anchors</b> the panel.', run: function (a) {
        a.show('psy4-hr-k2'); talk(a, 'psy4-hr-b0', 'Kenta, clearly. Agreed?');
        a.send('psy4-hr-p0', 'psy4-hr-p1', '✓'); a.send('psy4-hr-p0', 'psy4-hr-p2', '✓');
      }, wait: 3800 },
      { line: hrAt('# Structured interviews', '- Same questions for every candidate', '- A scoring rubric agreed in advance'), say: 'Rerun it with a <b>structured interview</b>: the same questions for everyone, and a rubric that says what a 1, 3 or 5 looks like.', run: function (a) {
        a.hide('psy4-hr-b0'); a.show('psy4-hr-q'); a.show(ids('psy4-hr-h', CRIT.length));
        a.add('psy4-hr-k0 psy4-hr-k1 psy4-hr-k2', 'dim');
      }, wait: 4000 },
      { line: hrAt('# Independent scores first', '- Each interviewer scores alone, then they discuss'), say: 'Each interviewer <b>scores alone</b> against the rubric before any discussion, so no one anchors the others.', run: function (a) {
        a.send('psy4-hr-p0', 'psy4-hr-tb', '1–5'); a.send('psy4-hr-p1', 'psy4-hr-tb', '1–5'); a.send('psy4-hr-p2', 'psy4-hr-tb', '1–5');
        CAND.forEach(function (c, r) { CRIT.forEach(function (x, k) { a.later(120 * (r * 4 + k), function () { a.show('psy4-hr-c' + r + k); }); }); });
      }, wait: 4000 },
      { line: hrAt('- Average the scores; discuss the big gaps'), say: fm('Average the scores: Kenta <b>{0}</b>, Lina <b>{1}</b>, Maya <b>{2}</b>. Big gaps between interviewers get discussed.', AVG[0].toFixed(2), AVG[1].toFixed(2), AVG[2].toFixed(2)), run: function (a) {
        a.show('psy4-hr-ha ' + CAND.map(function (c, r) { return 'psy4-hr-c' + r + 'a'; }).join(' '));
      }, wait: 4000 },
      { line: hrAt('- Average the scores; discuss the big gaps'), say: fm('The ranking flips: <b>{0}</b> is strongest on the job skills. {1} talks well but scores {2} on problem solving.', CAND[RUB_TOP][0], CAND[0][0], CAND[0][2][0]), run: function (a) {
        a.rm('psy4-hr-r0', 'psy4-glow'); a.rm('psy4-hr-g0', 'psy4-hi'); a.add('psy4-hr-r' + RUB_TOP, 'psy4-glow');
        a.text('psy4-hr-res', fm('Rubric choice: {0} ({1}) · gut choice was {2}', CAND[RUB_TOP][0], AVG[RUB_TOP].toFixed(2), CAND[GUT_TOP][0])); a.show('psy4-hr-res');
      }, wait: 4000 },
      { line: hrAt('# Japan context', '- New-graduate hiring means many interviews at once', '- A shared rubric keeps decisions consistent', '# Check the outcome', '- Compare scores with later performance'), say: 'In Japan’s <b>new-graduate hiring</b> season, firms run many interviews at once; one rubric keeps them consistent. Later, compare scores with real performance.', run: function (a) {
        a.show('psy4-hr-jp'); a.later(600, function () { a.show('psy4-hr-out'); });
      }, wait: 4200 },
      { say: 'Score <b>alone</b> against a rubric, then talk.', run: function (a) {
        a.show('psy4-hr-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ux-design': {
      facts: [['Cognitive load', 'The mental effort a screen or task demands of working memory'], ['Hick’s law', 'Decision time grows roughly with the logarithm of the number of choices'], ['Choice overload', 'Too many options can delay or prevent a decision'], ['Default effect', 'People tend to keep whatever option is preset'], ['Dark pattern', 'A design that tricks users into choices against their interest']],
      pitfalls: ['Copying “growth hacks” that work by tricking users; they cost trust and can break consumer rules.', 'Claiming a win without an A/B test or with too few users.', 'Cutting options that some users really need; test with real users.'],
      uses: ['Multi-step forms with progress indicators.', 'Plan pages with three options and a clear recommendation.', 'Privacy-friendly defaults; opt-in for marketing.'],
      interview: [{ q: 'Our sign-up has a high drop-off. How would you approach it with psychology?', a: 'Look at the funnel to see where people leave, then reduce load at that step: fewer fields per screen, fewer choices, helpful defaults. Keep it honest, and confirm each change with an A/B test before rolling it out.' }]
    },
    'psych-safety': {
      facts: [['Psychological safety', 'A shared belief that the team is safe for interpersonal risk-taking (Amy Edmondson, 1999)'], ['Project Aristotle', 'Google’s internal study of team effectiveness that found psychological safety the most important of the team dynamics it examined'], ['Learning zone', 'High safety and high standards together'], ['Anxiety zone', 'High standards with low safety: people hide problems'], ['Voice', 'Speaking up with ideas, questions or concerns']],
      pitfalls: ['Confusing safety with comfort or lowering standards.', 'Asking “any concerns?” and moving on after two seconds of silence.', 'Thanking people for raising issues, then blaming them later.'],
      uses: ['Blameless post-incident reviews.', 'Leaders asking “what am I missing?” and speaking last.', 'Anonymous pulse surveys tracked over time.'],
      interview: [{ q: 'How would you build psychological safety in a new team?', a: 'Frame the work as learning, model fallibility (“I may be wrong”), ask open questions and wait, respond to bad news with thanks, and run blameless reviews. Keep standards high, and track it with a short anonymous survey.' }]
    },
    'fair-hiring': {
      facts: [['Halo effect', 'One positive trait makes us rate other traits higher too'], ['Similarity bias', 'Preferring people who resemble us in background or style'], ['Structured interview', 'Same questions, same order, scored against a predefined rubric'], ['Behaviourally anchored rubric', 'Each score level describes concrete, observable behaviour'], ['Independent rating', 'Scores recorded before group discussion to avoid anchoring']],
      pitfalls: ['Using “culture fit” as an unexplained veto.', 'Letting the most senior person speak first in the debrief.', 'Changing the rubric after seeing a candidate you like.'],
      uses: ['Engineering interview loops with written feedback before the debrief.', 'Graduate hiring with a shared rubric across many interviewers.', 'Reviewing hiring scores against later performance to improve the questions.'],
      interview: [{ q: 'How would you make a hiring panel fairer?', a: 'Agree the criteria and a behavioural rubric before interviews, ask every candidate the same core questions, have each interviewer score independently in writing, average the scores, discuss large gaps, and let the most senior person speak last.' }]
    }
  });
})();
