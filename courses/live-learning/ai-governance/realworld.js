/* AI Governance track — Real world lessons (level 'pro'): writing a company AI policy, assessing an AI vendor,
 * getting ready for an audit. General education, not legal advice.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css + shared pieces in advanced.css (every class and id prefixed agv-b-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-governance realworld: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var FIG = '<svg class="agv-b-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="agv-b-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="agv-b-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="agv-b-eye" cx="27" cy="18.5" r="1.8"/><circle class="agv-b-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="agv-b-mo agv-b-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="agv-b-mo agv-b-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="agv-b-mo agv-b-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'agv-b-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'agv-b-hap agv-b-sad'); if (m) a.add(id, 'agv-b-' + m); };
  var li = function (text, kind) { return '<div class="agv-b-li' + (kind ? ' agv-b-' + kind : '') + '">' + text + '</div>'; };
  var pct = function (n, d) { return Math.round(100 * n / d); };
  var meter = function (v, t) { return '<div class="agv-b-meter ' + (t || 'green') + '"><i style="width:' + v + '%"></i></div>'; };
  var kv = function (k, v, t) { return '<div class="agv-b-kv ' + (t || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var NOTICE = 'General education, not legal advice';

  var S = [];

  /* ======================= 1. Case: writing a company AI policy ======================= */
  var yCode = [
    '# Kumo Logistics · AI policy v1 (draft)',
    NOTICE,
    '',
    '# 1 · Purpose and scope',
    '- All staff, contractors and AI tools',
    '# 2 · Principles',
    '- A named person owns every AI use',
    '- Fair, transparent, secure, private',
    '# 3 · Green / amber / red uses',
    '- Green: approved tools, no personal data',
    '- Amber: personal data, customers, new tools',
    '- Red: client secrets in public tools',
    '- Red: AI alone decides about people',
    '# 4 · Roles',
    '- An owner per AI use; an AI council',
    '# 5 · Process',
    '- Register in the AI inventory first',
    '- Risk tier sets the depth of review',
    '# 6 · Incidents and exceptions',
    '- Report AI incidents within 1 working day',
    '- Exceptions: written, approved, dated',
    '# 7 · Training and review',
    '- Short yearly training for everyone',
    '- Review the policy every year',
    '',
    '# Style: one page, plain words, examples'
  ];
  var yAt = finder(yCode);
  var Y_SECT = ['1 · Purpose and scope', '2 · Principles', '3 · Green / amber / red', '4 · Roles', '5 · Process', '6 · Incidents and exceptions', '7 · Training and review'];
  var Y_SURVEY = { staff: 50, use: 32, unsure: 20, near: 3 };
  var Y_USE = pct(Y_SURVEY.use, Y_SURVEY.staff), Y_UNSURE = pct(Y_SURVEY.unsure, Y_SURVEY.staff);
  if (Y_USE !== 64 || Y_UNSURE !== 40) throw new Error('gv-policy: survey data');
  /* example uses from the survey: [text, column 0 green / 1 amber / 2 red] */
  var Y_UC = [
    ['Draft an internal email with the approved assistant', 0],
    ['Summarise a public market report', 0],
    ['Brainstorm slide titles', 0],
    ['Summarise customer complaints', 1],
    ['Try a new AI route-planning tool', 1],
    ['A chatbot that answers customers', 1],
    ['Paste a client contract into a public chatbot', 2],
    ['Let AI alone reject job applicants', 2]
  ];
  var Y_COLS = [['Green', 'go ahead', 'green'], ['Amber', 'ask first', 'amber'], ['Red', 'not allowed', 'red']];
  var Y_CNT = [0, 1, 2].map(function (c) { return Y_UC.filter(function (u) { return u[1] === c; }).length; });
  if (Y_CNT.join() !== '3,3,2') throw new Error('gv-policy: use-case data');
  var Y_COLX = [300, 460, 620];
  var yUcPos = (function () {
    var seen = [0, 0, 0];
    return Y_UC.map(function (u) { var r = seen[u[1]]++; return { x: Y_COLX[u[1]] + 4, y: 112 + r * 76 }; });
  })();
  var Y_ROLES = [['Yui', 'owner (ops)', 'green'], ['Mei', 'policy', 'purple'], ['Ravi', 'legal', 'blue'], ['Sam', 'security', 'amber']];
  var Y_FLOW = [['Idea', 'someone wants to use AI', 'gray', 300, 70], ['Register', 'AI inventory entry', 'blue', 465, 70], ['Tier', 'low / medium / high', 'amber', 630, 70],
    ['Review', 'depth set by tier', 'purple', 630, 170], ['Approve', 'owner + conditions', 'green', 465, 170], ['Monitor', 'issues, changes, yearly check', 'blue', 300, 170]];
  var Y_PLAN = [['Week 1', 'draft one page'], ['Week 2', 'feedback from teams'], ['Week 3', 'leadership approves'], ['Week 4', 'launch + training']];
  var Y_ALL = ['agv-b-y-hd', 'agv-b-y-doc', 'agv-b-y-card', 'agv-b-y-mei', 'agv-b-y-bub', 'agv-b-y-inbox', 'agv-b-y-tier', 'agv-b-y-moral']
    .concat(ids('agv-b-y-ch', 3), ids('agv-b-y-cb', 3), ids('agv-b-y-u', Y_UC.length), ids('agv-b-y-r', 4), ids('agv-b-y-f', 6), ids('agv-b-y-p', 4));
  var Y_FW = ['agv-b-y-w0', 'agv-b-y-w1', 'agv-b-y-w2', 'agv-b-y-w3', 'agv-b-y-w4'];
  var yHd = function (a, t) { a.text('agv-b-y-hd', t); };
  var yDoc = function (a, k) {
    range(Y_SECT.length).forEach(function (j) {
      a.rm('agv-b-y-d' + j, 'agv-b-on agv-b-off');
      if (k < 0 || j > k) a.add('agv-b-y-d' + j, 'agv-b-off');
      else if (j === k) a.add('agv-b-y-d' + j, 'agv-b-on');
    });
  };
  var yFlow = function (a, on) { if (on) a.draw(Y_FW.join(' ')); else a.rm(Y_FW.join(' '), 'drawn'); };
  var yCard = function (a, html, t) { a.text('agv-b-y-card', html); tone(a, 'agv-b-y-card', t); };
  S.push({
    level: 'pro', id: 'gv-policy', title: 'Case: Writing a Company AI Policy', pillar: 'Policy', file: 'ai-policy.md',
    tag: 'Kumo Logistics turns AI confusion into a <b>one-page policy</b>: scope, principles, green/amber/red uses, roles and a process.',
    code: yCode.join('\n'),
    html: svg(
      wire('agv-b-y-w0', 'M 440 102 L 461 102', {}) + wire('agv-b-y-w1', 'M 605 102 L 626 102', {}) +
      wire('agv-b-y-w2', 'M 700 134 L 700 166', {}) + wire('agv-b-y-w3', 'M 630 202 L 609 202', {}) + wire('agv-b-y-w4', 'M 465 202 L 444 202', {})) +
      I('agv-b-y-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip purple hidden' }) +
      I('agv-b-y-doc', 30, 66, '<div class="agv-b-doch">Kumo Logistics · AI policy<small>v1 · draft · one page</small></div>' +
        Y_SECT.map(function (t, k) { return '<div id="agv-b-y-d' + k + '" class="agv-b-drow agv-b-off">' + t + '</div>'; }).join(''), { w: 250, cls: 'agv-b-doc hidden' }) +
      I('agv-b-y-card', 300, 66, '', { w: 470, cls: 'card gray hidden' }) +
      fig('agv-b-y-mei', 330, 290, 'Mei', 'policy lead', 'purple') +
      I('agv-b-y-bub', 420, 262, '“Let’s write <b>one page</b> that everyone can follow.”', { w: 330, cls: 'agv-b-bub agv-b-bl purple hidden' }) +
      Y_COLS.map(function (c, k) {
        return I('agv-b-y-ch' + k, Y_COLX[k], 66, c[0] + '<small>' + c[1] + ' · ' + Y_CNT[k] + ' uses</small>', { w: 150, cls: 'agv-b-colh ' + c[2] + ' hidden' }) +
          I('agv-b-y-cb' + k, Y_COLX[k], 106, '', { w: 150, h: 236, cls: 'agv-b-col ' + c[2] + ' hidden' });
      }).join('') +
      Y_UC.map(function (u, k) {
        return I('agv-b-y-u' + k, yUcPos[k].x, yUcPos[k].y, u[0], { w: 142, cls: 'agv-b-tag agv-b-sq agv-b-uc ' + Y_COLS[u[1]][2] + ' hidden' });
      }).join('') +
      I('agv-b-y-inbox', 300, 350, Y_UC.length + ' example uses from the staff survey', { w: 470, cls: 'agv-b-inbox hidden' }) +
      Y_ROLES.map(function (r, k) { return fig('agv-b-y-r' + k, 330 + k * 112, 84, r[0], r[1], r[2]); }).join('') +
      Y_FLOW.map(function (f, k) { return I('agv-b-y-f' + k, f[3], f[4], '<b>' + f[0] + '</b><small>' + f[1] + '</small>', { w: 140, h: 64, cls: 'agv-b-box ' + f[2] + ' hidden' }); }).join('') +
      I('agv-b-y-tier', 300, 262, '<div class="hd">Risk tier → depth of review</div>' + li('<b>Low</b>: owner self-check with a short form') +
        li('<b>Medium</b>: AI council review') + li('<b>High</b>: council + legal + impact assessment'), { w: 470, cls: 'card amber hidden' }) +
      Y_PLAN.map(function (p, k) { return I('agv-b-y-p' + k, 300 + k * 120, 70, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 110, h: 70, cls: 'agv-b-box ' + ['gray', 'amber', 'purple', 'green'][k] + ' hidden' }); }).join('') +
      moral('agv-b-y-moral', 'A good AI policy is short, concrete and lived: examples, owners, a process'),
    steps: [
      { line: yAt('# Kumo Logistics', NOTICE), say: 'Kumo Logistics (fictional) has no AI policy. A staff survey: <b>' + Y_USE + '%</b> already use AI tools at work, and <b>' + Y_UNSURE + '%</b> are unsure what is allowed.', run: function (a) {
        yHd(a, 'Why Kumo needs an AI policy');
        yDoc(a, -1); yFlow(a, false); mood(a, 'agv-b-y-mei', null);
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">Staff survey <small>' + Y_SURVEY.staff + ' people</small></div>' +
          kv('use AI tools at work', Y_SURVEY.use + ' / ' + Y_SURVEY.staff + ' = ' + Y_USE + '%', 'blue') + meter(Y_USE, 'blue') +
          kv('unsure what is allowed', Y_SURVEY.unsure + ' / ' + Y_SURVEY.staff + ' = ' + Y_UNSURE + '%', 'amber') + meter(Y_UNSURE, 'amber') +
          kv('near-misses this quarter (client data in public tools)', Y_SURVEY.near, 'red'), 'gray');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card agv-b-y-mei agv-b-y-bub');
      }, wait: 4400 },
      { line: yAt('# 1 · Purpose', '- All staff'), say: 'Section 1, <b>scope</b>: who it covers and which tools — including AI features hidden inside everyday software.', run: function (a) {
        yHd(a, 'Section 1 · purpose and scope');
        yDoc(a, 0); yFlow(a, false);
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">Purpose and scope</div>' + li('<b>Why</b>: use AI safely and well, and protect customers and Kumo') +
          li('<b>Who</b>: all staff, contractors and temporary workers') + li('<b>What</b>: chat assistants, AI features in other software, our own models') +
          li('<b>Where</b>: any work task or work data, on any device'), 'blue');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card');
      }, wait: 4000 },
      { line: yAt('# 2 · Principles', '- A named person', '- Fair, transparent'), say: 'Section 2, <b>principles</b>: few and concrete. The most important one — a named person is accountable for every AI use.', run: function (a) {
        yHd(a, 'Section 2 · principles');
        yDoc(a, 1); yFlow(a, false);
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">Principles <small>each with a “this means…”</small></div>' +
          li('<b>Accountable</b>: a named person owns every AI use and its output') + li('<b>Fair</b>: test for unfair outcomes when AI affects people') +
          li('<b>Transparent</b>: tell customers when they deal with AI') + li('<b>Secure and private</b>: only approved tools for work data') +
          li('<b>Checked</b>: a person reviews important outputs before use'), 'purple');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card');
      }, wait: 4200 },
      { line: yAt('# 3 · Green', '- Green:', '- Amber:', '- Red: client', '- Red: AI alone'), say: 'Section 3 is what staff read most: <b>green, amber, red</b> uses with real examples — ' + Y_CNT[0] + ' green, ' + Y_CNT[1] + ' amber, ' + Y_CNT[2] + ' red.', run: function (a) {
        yHd(a, 'Section 3 · green / amber / red, with examples');
        yDoc(a, 2); yFlow(a, false);
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-inbox ' + ids('agv-b-y-ch', 3).join(' ') + ' ' + ids('agv-b-y-cb', 3).join(' '));
        Y_UC.forEach(function (u, k) { a.later(250 + k * 280, function () { a.spawn('agv-b-y-u' + k, 'agv-b-y-inbox'); }); });
      }, wait: 4800 },
      { line: yAt('# 4 · Roles', '- An owner per'), say: 'Section 4, <b>roles</b>: an owner for each AI use (here Yui in operations) and a small AI council for reviews and exceptions.', run: function (a) {
        yHd(a, 'Section 4 · roles');
        yDoc(a, 3); yFlow(a, false);
        yCard(a, '<div class="hd">Who decides</div>' + li('<b>Owner</b>: one named person per AI use; answers for it') +
          li('<b>AI council</b>: policy, legal, security; meets monthly') + li('Council reviews amber uses and decides exceptions'), 'green');
        a.move('agv-b-y-card', 300, 214);
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card ' + ids('agv-b-y-r', 4).join(' '));
      }, wait: 4200 },
      { line: yAt('# 5 · Process', '- Register', '- Risk tier'), say: 'Section 5, <b>process</b>: register the use in the AI inventory first; its <b>risk tier</b> sets how deep the review goes.', run: function (a) {
        yHd(a, 'Section 5 · from idea to approved use');
        yDoc(a, 4); yFlow(a, true);
        a.move('agv-b-y-card', 300, 66);
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-tier ' + ids('agv-b-y-f', 6).join(' '));
      }, wait: 4400 },
      { line: yAt('# 6 · Incidents', '- Report AI', '- Exceptions:'), say: 'Section 6: what counts as an <b>AI incident</b>, report it within one working day (Kumo’s own rule), and how to ask for an <b>exception</b>.', run: function (a) {
        yHd(a, 'Section 6 · incidents and exceptions');
        yDoc(a, 5); yFlow(a, false);
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">Incidents</div>' + li('Wrong or harmful AI output reached a customer') + li('Work data put into an unapproved tool') +
          li('<b>Report within 1 working day</b> to the AI council — no blame for reporting') +
          '<div class="hd" style="margin-top:10px">Exceptions</div>' + li('Written: what, why, risk, owner, <b>end date</b>; council approves'), 'red');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card');
      }, wait: 4400 },
      { line: yAt('# 7 · Training', '- Short yearly', '- Review the policy', '# Style'), say: 'Section 7: short <b>training</b> and a yearly <b>review</b>. Then a four-week path to launch, with feedback from the teams who will use it.', run: function (a) {
        yHd(a, 'Section 7 · training, review — and launch');
        yDoc(a, 6); yFlow(a, false);
        a.move('agv-b-y-card', 300, 166);
        yCard(a, '<div class="hd">Keep it usable</div>' + li('One page, plain words, ' + Y_UC.length + ' real examples') + li('Links to the AI inventory form') +
          li('30-minute yearly training for everyone') + li('Review every 12 months, or sooner when laws or tools change'), 'green');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card ' + ids('agv-b-y-p', 4).join(' '));
      }, wait: 4400 },
      { say: 'Seven short sections, real examples, named owners and a process people can follow: a policy that is <b>lived</b>, not filed.', run: function (a) {
        yHd(a, 'Kumo’s AI policy v1 · ready for approval');
        yDoc(a, Y_SECT.length); yFlow(a, false); mood(a, 'agv-b-y-mei', 'hap');
        a.move('agv-b-y-card', 300, 66);
        yCard(a, '<div class="hd">Before and after</div>' + li('Before: ' + Y_UNSURE + '% unsure what is allowed', 'no') + li('After: one page with ' + Y_UC.length + ' examples', 'ok') +
          li('Every AI use has an owner and an inventory entry', 'ok') + li('Not legal advice: legal reviews the final text', 'part'), 'purple');
        paint(a, Y_ALL, 'agv-b-y-hd agv-b-y-doc agv-b-y-card agv-b-y-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Case: assessing an AI vendor ======================= */
  var vCode = [
    '# Case: Sakura Travel picks a bot vendor',
    NOTICE,
    '(due diligence, not price talks)',
    '',
    '# Questions to ask',
    '- Data use: do they train on our data?',
    '- Security: certifications, access, logs',
    '- Location: where is data stored, used?',
    '- Transparency: model card, test results',
    '- Incidents: how fast do they tell us?',
    '- Exit: can we get data back, then deleted?',
    '',
    '# Score, but gate first',
    '- Weighted score across the criteria',
    '- Must-have fail = no, whatever the score',
    '',
    '# Put it in the contract',
    '- No training on our data without consent',
    '- Incident notice time',
    '- Audit or evidence rights',
    '- Deletion and return on exit',
    '- Notice before the model changes'
  ];
  var vAt = finder(vCode);
  /* criteria: [label, weight, must-have minimum score (0 = none)]; scores are 0–5 */
  var V_CRIT = [['Data use', 25, 3], ['Security', 20, 3], ['Location', 15, 0], ['Transparency', 15, 0], ['Incidents', 10, 0], ['Exit', 10, 0], ['Cost', 5, 0]];
  var V_VEND = [
    { n: 'ChatNova', t: 'blue', pitch: 'Polished demo, fast set-up, a large model', s: [1, 5, 5, 5, 5, 5, 5],
      ans: ['Chats improve our models by default; opt-out only on the top plan', 'Independent security certification; SSO; access logs', 'Stored and processed in Japan',
        'Full model card, test results, known limits', 'Tells customers within 24 hours', 'Export + deletion proof in 30 days', 'Lowest price'] },
    { n: 'HelpLoop', t: 'purple', pitch: 'Smaller vendor, privacy-first pitch', s: [5, 4, 4, 3, 3, 4, 2],
      ans: ['Never trains on customer data — in the standard contract', 'Independent security certification; access logs; SSO later', 'Japan region; support staff abroad may view tickets',
        'Short fact sheet; full test report on request', '“Without undue delay” — no fixed time', 'Export; deletion within 60 days', 'Highest price'] }
  ];
  var vTotal = function (v) { return V_CRIT.reduce(function (s, c, k) { return s + c[1] * v.s[k]; }, 0) / 5; };
  var vFails = function (v) { return V_CRIT.filter(function (c, k) { return c[2] && v.s[k] < c[2]; }).length; };
  var V_TOT = V_VEND.map(vTotal), V_FAIL = V_VEND.map(vFails);
  if (V_CRIT.reduce(function (s, c) { return s + c[1]; }, 0) !== 100 || V_TOT[0] !== 80 || V_TOT[1] !== 78 || V_FAIL[0] !== 1 || V_FAIL[1] !== 0) throw new Error('gv-vendor: score data');
  var scTone = function (s) { return s >= 4 ? 'green' : s >= 3 ? 'amber' : 'red'; };
  var vCard = function (v, n) {
    return '<div class="hd">' + v.n + '</div>' + range(n).map(function (k) {
      return '<div class="agv-b-li agv-b-ans"><span><b>' + V_CRIT[k][0] + '</b> · ' + v.ans[k] + '</span><i class="agv-b-sc ' + scTone(v.s[k]) + '">' + v.s[k] + '/5</i></div>';
    }).join('');
  };
  var vTable = '<div class="hd">Weighted score <small>score 0–5 × weight, total out of 100</small></div><table class="agv-b-tbl"><tr><th>criterion</th><th class="agv-b-n">weight</th><th class="agv-b-n">must-have</th>' +
    V_VEND.map(function (v, j) { return '<th class="agv-b-n agv-b-colx' + (j === 0 ? ' agv-b-cn' : '') + '">' + v.n + '</th>'; }).join('') + '</tr>' +
    V_CRIT.map(function (c, k) {
      return '<tr><td>' + c[0] + '</td><td class="agv-b-n">' + c[1] + '</td><td class="agv-b-n">' + (c[2] ? '<span class="agv-b-must">≥ ' + c[2] + '</span>' : '—') + '</td>' +
        V_VEND.map(function (v, j) { return '<td class="agv-b-n agv-b-colx' + (j === 0 ? ' agv-b-cn' : '') + (c[2] && v.s[k] < c[2] ? ' agv-b-bad' : '') + '">' + v.s[k] + '</td>'; }).join('') + '</tr>';
    }).join('') +
    '<tr class="agv-b-tot"><td>total</td><td class="agv-b-n">100</td><td></td>' + V_VEND.map(function (v, j) { return '<td class="agv-b-n agv-b-colx' + (j === 0 ? ' agv-b-cn' : '') + '">' + V_TOT[j] + '</td>'; }).join('') + '</tr></table>';
  var V_ALL = ['agv-b-v-hd', 'agv-b-v-c0', 'agv-b-v-c1', 'agv-b-v-nao', 'agv-b-v-pri', 'agv-b-v-q', 'agv-b-v-tbl', 'agv-b-v-stamp', 'agv-b-v-verd', 'agv-b-v-ctr', 'agv-b-v-moral'];
  var vHd = function (a, t) { a.text('agv-b-v-hd', t); };
  var vShow = function (a, n) { V_VEND.forEach(function (v, j) { a.text('agv-b-v-c' + j, n ? vCard(v, n) : '<div class="hd">' + v.n + '</div><div class="agv-b-p">' + v.pitch + '</div>'); }); };
  var vGate = function (a, on) { if (on) a.add('agv-b-v-tbl', 'agv-b-gate'); else a.rm('agv-b-v-tbl', 'agv-b-gate'); };
  var vVerd = function (a, k) {
    a.text('agv-b-v-verd', k ? 'Choose <b>HelpLoop</b>, with conditions: full test report + 24-hour incident notice in the contract'
      : 'Highest score: <b>ChatNova ' + V_TOT[0] + '</b> vs HelpLoop ' + V_TOT[1] + ' — but check the gates first');
    tone(a, 'agv-b-v-verd', k ? 'green' : 'amber');
  };
  S.push({
    level: 'pro', id: 'gv-vendor', title: 'Case: Assessing an AI Vendor', pillar: 'Vendors', file: 'vendor-review.md',
    tag: 'Sakura Travel compares two support-bot vendors: ask the right questions, <b>score</b> them, and let <b>must-haves</b> overrule the score.',
    code: vCode.join('\n'),
    html: I('agv-b-v-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip blue hidden' }) +
      I('agv-b-v-c0', 30, 66, '', { w: 360, cls: 'card blue hidden' }) +
      I('agv-b-v-c1', 410, 66, '', { w: 360, cls: 'card purple hidden' }) +
      fig('agv-b-v-nao', 250, 250, 'Nao', 'customer service lead', 'green') +
      fig('agv-b-v-pri', 486, 250, 'Priya', 'privacy & security', 'amber') +
      I('agv-b-v-q', 160, 180, V_CRIT.length + ' criteria · 2 must-haves · same questions to both', { w: 480, cls: 'agv-b-tag gray hidden' }) +
      I('agv-b-v-tbl', 110, 58, vTable, { w: 580, cls: 'card gray hidden' }) +
      I('agv-b-v-stamp', 470, 196, 'MUST-HAVE FAIL', { w: 160, cls: 'agv-b-stamp hidden' }) +
      I('agv-b-v-verd', 70, 350, '', { w: 660, cls: 'agv-b-tag agv-b-sq amber hidden' }) +
      I('agv-b-v-ctr', 110, 66, '<div class="hd">Contract clauses for HelpLoop</div>' +
        li('No training on Sakura Travel data without written consent', 'ok') + li('Incidents reported within 24 hours', 'ok') +
        li('Evidence rights: test reports, audit summaries on request', 'ok') + li('On exit: data returned, then deleted, with proof', 'ok') +
        li('Notice before a model change that affects quality', 'ok') + '<div class="agv-b-note">Legal and procurement own the final wording.</div>', { w: 480, cls: 'card green hidden' }) +
      moral('agv-b-v-moral', 'Score to compare, gate to protect: a must-have fail beats a high score'),
    steps: [
      { line: vAt('# Case: Sakura', NOTICE, '(due diligence'), say: 'Sakura Travel (fictional) wants a support bot. Nao needs it fast; Priya must make sure it is safe. Two vendors, <b>the same questions</b> to both.', run: function (a) {
        vHd(a, 'Two vendors, one checklist');
        vShow(a, 0); vGate(a, false);
        a.move('agv-b-v-c0', 30, 66); a.move('agv-b-v-c1', 410, 66);
        a.move('agv-b-v-pri', 486, 250); mood(a, 'agv-b-v-pri', null);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1 agv-b-v-nao agv-b-v-pri agv-b-v-q');
      }, wait: 4000 },
      { line: vAt('# Questions', '- Data use'), say: 'First and most important: <b>what happens to our data?</b> ChatNova trains on customer chats by default; HelpLoop never does.', run: function (a) {
        vHd(a, 'Data use · do they train on our customers’ chats?');
        vShow(a, 1); vGate(a, false);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1');
      }, wait: 4200 },
      { line: vAt('- Security', '- Location'), say: '<b>Security</b> and <b>location</b>: both have an independent security certification. Where is data stored — and who can see it from where?', run: function (a) {
        vHd(a, 'Security and location');
        vShow(a, 3); vGate(a, false);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1');
      }, wait: 4200 },
      { line: vAt('- Transparency'), say: '<b>Transparency</b>: ask for a model card and test results on tasks like yours. HelpLoop only has a short fact sheet so far.', run: function (a) {
        vHd(a, 'Transparency · can they show how the model behaves?');
        vShow(a, 4); vGate(a, false);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1');
      }, wait: 4000 },
      { line: vAt('- Incidents', '- Exit'), say: '<b>Incidents</b> and <b>exit</b>: how fast will they tell you, and can you leave with your data — and proof it was deleted?', run: function (a) {
        vHd(a, 'Incidents and exit');
        vShow(a, 6); vGate(a, false);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-c0 agv-b-v-c1');
      }, wait: 4200 },
      { line: vAt('# Score, but gate', '- Weighted score'), say: 'Weighted score out of 100: <b>ChatNova ' + V_TOT[0] + '</b>, HelpLoop ' + V_TOT[1] + '. On points alone, ChatNova wins…', run: function (a) {
        vHd(a, 'Score the answers');
        vGate(a, false); vVerd(a, 0);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-tbl agv-b-v-verd');
      }, wait: 4400 },
      { line: vAt('- Must-have fail'), say: '…but data use is a <b>must-have</b> (at least 3). ChatNova scores 1, so it is out — whatever its total. HelpLoop goes ahead, with conditions.', run: function (a) {
        vHd(a, 'Gate first: must-haves overrule the score');
        vVerd(a, 0);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-tbl agv-b-v-verd');
        a.later(500, function () { vGate(a, true); a.show('agv-b-v-stamp'); vVerd(a, 1); });
      }, wait: 4600 },
      { line: vAt('# Put it in the contract', '- No training', '- Incident notice', '- Audit or', '- Deletion', '- Notice before'), say: 'Promises in a sales call are not enough: put the important answers <b>in the contract</b> — and close HelpLoop’s gaps there.', run: function (a) {
        vHd(a, 'Write it into the contract');
        vGate(a, true); mood(a, 'agv-b-v-pri', 'hap');
        a.move('agv-b-v-pri', 650, 250);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-ctr agv-b-v-pri');
      }, wait: 4400 },
      { say: 'Score to compare, <b>gate to protect</b>: one failed must-have beats a high score.', run: function (a) {
        vHd(a, 'Decision: HelpLoop, with contract conditions');
        vGate(a, true); vVerd(a, 1); mood(a, 'agv-b-v-pri', 'hap');
        a.move('agv-b-v-pri', 650, 250);
        paint(a, V_ALL, 'agv-b-v-hd agv-b-v-ctr agv-b-v-pri agv-b-v-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Case: getting ready for an audit ======================= */
  var aCode = [
    '# Case: Hoshi Insurance gets audit-ready',
    NOTICE,
    '(evidence readiness, not a bias audit)',
    '',
    '# 1 · Know the audit',
    '- Who audits, against what, scope, when',
    '# 2 · Gather evidence',
    '- Policy, AI inventory, risk register',
    '- Impact assessments, model cards',
    '- Test results, monitoring logs',
    '- Training records, incident log',
    '# 3 · Trace one system end to end',
    '- Every link has a record',
    '# 4 · Gap analysis',
    '- Each control: evidenced/partial/missing',
    '# 5 · Fix plan',
    '- An owner and a date for each gap',
    '- Fix the process, not just the paper',
    '# 6 · Audit day',
    '- One coordinator; answer what is asked',
    '- Show real records; never backdate',
    '# 7 · After the audit',
    '- Findings → corrective actions → follow-up'
  ];
  var aAt = finder(aCode);
  var A_BIND = [['AI policy', 'purple'], ['AI inventory', 'blue'], ['Risk register', 'amber'], ['Impact assessments', 'red'], ['Model cards', 'blue'], ['Test results', 'green'], ['Monitoring logs', 'amber'], ['Training + incidents', 'purple']];
  /* controls: [name, status before, status after fix plan] · E evidenced, P partial, M missing */
  var A_CTL = [
    ['AI policy approved', 'E', 'E'], ['AI inventory current', 'E', 'E'], ['Risk register', 'E', 'E'], ['Impact assessments', 'P', 'E'],
    ['Model cards', 'P', 'E'], ['Pre-release tests', 'E', 'E'], ['Change approval', 'E', 'E'], ['Monitoring reviewed', 'M', 'E'],
    ['Supplier reviews', 'P', 'P'], ['Incident log', 'E', 'E'], ['Staff training', 'E', 'E'], ['Management review', 'M', 'E']
  ];
  var A_ST = { E: ['evidenced', 'green'], P: ['partial', 'amber'], M: ['missing', 'red'] };
  var aCount = function (col) { var c = { E: 0, P: 0, M: 0 }; A_CTL.forEach(function (r) { c[r[col]]++; }); return c; };
  var aReady = function (c) { return Math.round(100 * (c.E + 0.5 * c.P) / A_CTL.length); };
  var A_C1 = aCount(1), A_C2 = aCount(2), A_R1 = aReady(A_C1), A_R2 = aReady(A_C2);
  if (A_C1.E !== 7 || A_C1.P !== 3 || A_C1.M !== 2 || A_R1 !== 71 || A_C2.E !== 11 || A_C2.P !== 1 || A_R2 !== 96) throw new Error('gv-audit: control data');
  var A_FIX = A_CTL.map(function (r, k) { return k; }).filter(function (k) { return A_CTL[k][1] !== 'E'; });
  var A_OWN = { 3: ['Kai', 'wk 2', 'template + sign-off step in the release checklist'], 4: ['Rina', 'wk 3', 'no release without a model card'],
    7: ['Rina', 'wk 1', 'weekly alert review, recorded'], 8: ['Ota', 'wk 6', 'yearly vendor check in procurement'], 11: ['Jun', 'wk 4', 'first quarterly review meeting, minuted'] };
  if (A_FIX.length !== 5 || A_FIX.some(function (k) { return !A_OWN[k]; })) throw new Error('gv-audit: fix plan data');
  var A_TRACE = [['AI policy', 'v2, approved', 'E'], ['Inventory entry', 'owner: Rina', 'E'], ['Risk register', '4 risks, rated', 'E'],
    ['Impact assessment', 'draft, not signed', 'P'], ['Model card', 'v4.2', 'E'], ['Monitoring log', 'no review record', 'M']];
  var A_TPOS = [[40, 76], [300, 76], [560, 76], [560, 196], [300, 196], [40, 196]];
  var A_TW = ['agv-b-a-w0', 'agv-b-a-w1', 'agv-b-a-w2', 'agv-b-a-w3', 'agv-b-a-w4'];
  var A_GRID = ids('agv-b-a-g', A_CTL.length).join(' ');
  var A_ALL = ['agv-b-a-hd', 'agv-b-a-scope', 'agv-b-a-cd', 'agv-b-a-kai', 'agv-b-a-ask', 'agv-b-a-ttag', 'agv-b-a-leg', 'agv-b-a-ready', 'agv-b-a-plan',
    'agv-b-a-rules', 'agv-b-a-dana', 'agv-b-a-bd', 'agv-b-a-bk', 'agv-b-a-find', 'agv-b-a-ca', 'agv-b-a-q3', 'agv-b-a-loop', 'agv-b-a-moral']
    .concat(ids('agv-b-a-b', A_BIND.length), ids('agv-b-a-t', A_TRACE.length), ids('agv-b-a-g', A_CTL.length));
  var aHd = function (a, t) { a.text('agv-b-a-hd', t); };
  var aGrid = function (a, col) {
    A_CTL.forEach(function (r, k) { var st = A_ST[r[col]]; a.text('agv-b-a-g' + k, '<small>' + st[0] + '</small>' + r[0]); tone(a, 'agv-b-a-g' + k, st[1]); });
  };
  var aTrace = function (a, on) { if (on) a.draw(A_TW.join(' ')); else a.rm(A_TW.join(' '), 'drawn'); };
  var aReadyCard = function (a, c, r) {
    a.text('agv-b-a-ready', '<div class="hd">Readiness <small>partial counts as half</small></div>' +
      kv('evidenced ' + c.E + ' · partial ' + c.P + ' · missing ' + c.M, '(' + c.E + ' + 0.5 × ' + c.P + ') / ' + A_CTL.length + ' = ' + r + '%', r >= 90 ? 'green' : 'amber') +
      meter(r, r >= 90 ? 'green' : 'amber'));
  };
  S.push({
    level: 'pro', id: 'gv-audit', title: 'Case: Getting Ready for an Audit', pillar: 'Assurance', file: 'audit-ready.md',
    tag: 'Hoshi Insurance has eight weeks before an AI audit: gather evidence, trace one system, close the <b>gaps</b>, and handle audit day calmly.',
    code: aCode.join('\n'),
    html: svg(
      wire('agv-b-a-w0', 'M 240 107 L 296 107', {}) + wire('agv-b-a-w1', 'M 500 107 L 556 107', {}) + wire('agv-b-a-w2', 'M 660 138 L 660 192', {}) +
      wire('agv-b-a-w3', 'M 560 227 L 504 227', {}) + wire('agv-b-a-w4', 'M 300 227 L 244 227', {})) +
      I('agv-b-a-hd', 40, 10, '', { w: 600, cls: 'agv-b-strip green hidden' }) +
      I('agv-b-a-scope', 40, 66, '<div class="hd">The audit</div>' +
        '<div class="field"><i>who</i><b>external certification body</b></div>' + '<div class="field"><i>against</i><b>ISO/IEC 42001</b></div>' +
        '<div class="field"><i>scope</i><b>claims triage model · customer chatbot</b></div>' + '<div class="field"><i>when</i><b>8 weeks from today</b></div>', { w: 460, cls: 'card green hidden' }) +
      I('agv-b-a-cd', 540, 80, '<div class="agv-b-cap">time left</div><div class="agv-b-big">8 wk</div>', { w: 150, cls: 'card amber hidden', style: 'text-align:center' }) +
      fig('agv-b-a-kai', 584, 250, 'Kai', 'AI governance lead', 'green') +
      I('agv-b-a-ask', 40, 270, '<div class="agv-b-p">Kai’s first questions: <b>which standard</b>, <b>which systems</b>, <b>which dates</b> — and who will be interviewed?</div>', { w: 460, cls: 'agv-b-tag agv-b-sq gray hidden' }) +
      A_BIND.map(function (b, k) { return I('agv-b-a-b' + k, 36 + k * 93, 80, b[0], { w: 84, h: 110, cls: 'agv-b-binder ' + b[1] + ' hidden' }); }).join('') +
      I('agv-b-a-q3', 130, 230, '<div class="agv-b-p">For every record: <b>where is it</b>, <b>who owns it</b>, and <b>is it current</b>? A record made after the fact is not evidence.</div>', { w: 540, cls: 'agv-b-tag agv-b-sq blue hidden' }) +
      A_TRACE.map(function (t, k) { var st = A_ST[t[2]]; return I('agv-b-a-t' + k, A_TPOS[k][0], A_TPOS[k][1], '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 200, h: 62, cls: 'agv-b-box ' + st[1] + ' hidden' }); }).join('') +
      I('agv-b-a-ttag', 130, 300, 'Claims triage model: ' + A_TRACE.filter(function (t) { return t[2] === 'E'; }).length + ' of ' + A_TRACE.length + ' links fully evidenced', { w: 540, cls: 'agv-b-tag amber hidden' }) +
      A_CTL.map(function (r, k) { return I('agv-b-a-g' + k, 40 + (k % 4) * 184, 66 + Math.floor(k / 4) * 62, '', { w: 172, h: 52, cls: 'agv-b-tile gray hidden' }); }).join('') +
      I('agv-b-a-leg', 40, 256, '<span class="chip green">evidenced: record exists and is current</span><span class="chip amber">partial: exists but incomplete</span><span class="chip red">missing</span>', { w: 720, cls: 'agv-b-row hidden' }) +
      I('agv-b-a-ready', 130, 296, '', { w: 540, cls: 'card gray hidden' }) +
      I('agv-b-a-plan', 40, 62, '<div class="hd">Fix plan <small>owner · week · the process change</small></div><table class="agv-b-tbl"><tr><th>gap</th><th>owner</th><th>when</th><th>fix the process</th></tr>' +
        A_FIX.map(function (k) { var o = A_OWN[k]; return '<tr><td>' + A_CTL[k][0] + '</td><td>' + o[0] + '</td><td>' + o[1] + '</td><td>' + o[2] + '</td></tr>'; }).join('') + '</table>', { w: 720, cls: 'card blue hidden' }) +
      I('agv-b-a-rules', 130, 52, '<div class="hd">Audit-day rules</div>' + li('One coordinator (Kai) books rooms, people and records') + li('Answer what is asked; “I’ll check and come back” is fine') +
        li('Show real records — never write or backdate them for the audit'), { w: 540, cls: 'card purple hidden' }) +
      fig('agv-b-a-dana', 664, 286, 'Dana', 'auditor', 'gray') +
      I('agv-b-a-bd', 410, 214, '“Show me how a model change is approved.”', { w: 340, cls: 'agv-b-bub agv-b-br gray hidden' }) +
      I('agv-b-a-bk', 50, 214, '“Here is the change record for v4.2: tests, approver, date.”', { w: 340, cls: 'agv-b-bub agv-b-bl green hidden' }) +
      I('agv-b-a-find', 30, 66, '<div class="hd">Finding <small>minor nonconformity</small></div>' + li('Supplier reviews: done for 2 of 3 AI vendors', 'no') +
        '<div class="agv-b-note">Everything else in scope was evidenced.</div>', { w: 360, cls: 'card red hidden' }) +
      I('agv-b-a-ca', 410, 66, '<div class="hd">Corrective action</div>' + li('<b>Cause</b>: no trigger for yearly vendor checks') + li('<b>Fix</b>: check added to procurement calendar') +
        li('<b>Owner</b>: Ota · deadline agreed with the auditor') + li('<b>Proof</b>: third review sent at follow-up'), { w: 360, cls: 'card green hidden' }) +
      I('agv-b-a-loop', 100, 300, 'finding → root cause → corrective action → evidence → follow-up', { w: 600, cls: 'agv-b-tag gray hidden' }) +
      moral('agv-b-a-moral', 'Audit readiness is a habit: keep evidence as you work, not the week before'),
    steps: [
      { line: aAt('# Case: Hoshi', NOTICE, '(evidence readiness', '# 1 · Know', '- Who audits'), say: 'Hoshi Insurance (fictional) has an AI audit in <b>8 weeks</b>. Step one: know exactly who audits, against what, which systems, and when.', run: function (a) {
        aHd(a, 'Know the audit before you prepare');
        aTrace(a, false); mood(a, 'agv-b-a-kai', null);
        a.move('agv-b-a-kai', 584, 250);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-scope agv-b-a-cd agv-b-a-kai agv-b-a-ask');
      }, wait: 4200 },
      { line: aAt('# 2 · Gather', '- Policy, AI inventory', '- Impact assessments', '- Test results', '- Training records'), say: 'Gather the <b>evidence</b> into one place: policy, inventory, risk register, assessments, model cards, tests, logs, training and incidents.', run: function (a) {
        aHd(a, 'Gather evidence in one place');
        aTrace(a, false);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-q3');
        A_BIND.forEach(function (b, k) { a.later(200 + k * 220, function () { a.show('agv-b-a-b' + k); a.flash('agv-b-a-b' + k); }); });
      }, wait: 4200 },
      { line: aAt('# 3 · Trace', '- Every link'), say: 'Auditors often <b>trace one system</b> end to end. For the claims model, the impact assessment is unsigned and the monitoring log has no review record.', run: function (a) {
        aHd(a, 'Trace one system: claims triage model');
        aTrace(a, true);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-ttag ' + ids('agv-b-a-t', A_TRACE.length).join(' '));
      }, wait: 4400 },
      { line: aAt('# 4 · Gap', '- Each control'), say: '<b>Gap analysis</b>: mark every control evidenced, partial or missing. ' + A_C1.E + ' evidenced, ' + A_C1.P + ' partial, ' + A_C1.M + ' missing.', run: function (a) {
        aHd(a, 'Gap analysis · ' + A_CTL.length + ' controls');
        aTrace(a, false); aGrid(a, 1);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-leg ' + A_GRID);
      }, wait: 4200 },
      { line: aAt('- Each control'), say: 'One honest number for leaders: counting partial as half, readiness is <b>' + A_R1 + '%</b>. Not ready yet — but now the gaps are known.', run: function (a) {
        aHd(a, 'How ready are we?');
        aTrace(a, false); aGrid(a, 1); aReadyCard(a, A_C1, A_R1); tone(a, 'agv-b-a-ready', 'amber');
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-ready ' + A_GRID);
      }, wait: 4200 },
      { line: aAt('# 5 · Fix', '- An owner', '- Fix the process'), say: 'A <b>fix plan</b>: an owner and a week for each gap, and a change to the <b>process</b> so the record keeps appearing after the audit.', run: function (a) {
        aHd(a, 'Fix plan · ' + A_FIX.length + ' gaps');
        aTrace(a, false); aGrid(a, 2); aReadyCard(a, A_C2, A_R2); tone(a, 'agv-b-a-ready', 'green');
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-plan agv-b-a-ready');
      }, wait: 4600 },
      { line: aAt('# 6 · Audit day', '- One coordinator', '- Show real records'), say: 'Audit day: one coordinator, answer what is asked, <b>show real records</b>. The auditor asks for a change approval — and Kai can show it.', run: function (a) {
        aHd(a, 'Audit day');
        aTrace(a, false); mood(a, 'agv-b-a-kai', 'hap');
        a.move('agv-b-a-kai', 120, 286);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-rules agv-b-a-kai agv-b-a-dana agv-b-a-bd agv-b-a-bk');
      }, wait: 4600 },
      { line: aAt('# 7 · After', '- Findings'), say: 'One <b>minor finding</b>: supplier reviews were still partial. Fix the cause, agree a deadline, send the evidence at follow-up.', run: function (a) {
        aHd(a, 'After the audit');
        aTrace(a, false);
        a.move('agv-b-a-kai', 584, 250);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-find agv-b-a-ca agv-b-a-loop');
      }, wait: 4400 },
      { say: 'Readiness went from ' + A_R1 + '% to ' + A_R2 + '% because the <b>processes</b> changed, not just the paperwork. Keep evidence as you work.', run: function (a) {
        aHd(a, 'From ' + A_R1 + '% to ' + A_R2 + '% ready');
        aTrace(a, false); aGrid(a, 2);
        a.move('agv-b-a-kai', 584, 250);
        paint(a, A_ALL, 'agv-b-a-hd agv-b-a-leg agv-b-a-moral ' + A_GRID);
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gv-policy': {
      facts: [
        ['Status', 'General education, not legal advice; have legal review your final policy'],
        ['Policy vs standard vs guide', 'the policy says what must happen and who owns it; standards and guides give the detailed how'],
        ['Traffic-light uses', 'green / amber / red examples are what most staff actually read and remember'],
        ['Accountability', 'every AI use has a named owner; an AI council (or similar) reviews higher-risk uses and exceptions'],
        ['Links', 'the policy points to the AI inventory, the review process, privacy rules and the incident process']
      ],
      pitfalls: [
        'A long list of values with no examples and no owner.',
        'Banning all AI — people use it anyway, without any controls.',
        'Writing it without the teams who will follow it.',
        'Forgetting AI features inside software you already buy.',
        'No review date, so it is out of date within a year.'
      ],
      uses: [
        'A first one-page AI policy for a mid-sized company.',
        'Refreshing a policy when a new kind of tool (for example AI agents) arrives.',
        'Turning the red list into tool settings, such as blocking unapproved AI sites on work devices.'
      ],
      interview: [
        { q: 'What would you put in a first company AI policy?', a: 'Purpose and scope, a few concrete principles, green/amber/red examples, roles (owners and a review group), the process (inventory, risk tier, review), incidents and exceptions, and training and review dates — on about one page.' },
        { q: 'How do you make people actually follow it?', a: 'Short and concrete, real examples, an easy process, approved tools that are good enough, training, and leaders who follow it too.' }
      ]
    },

    'gv-vendor': {
      facts: [
        ['Status', 'General education, not legal advice; contract terms need legal and procurement review'],
        ['Due diligence', 'checking a vendor before you buy: data use, security, location, transparency, incidents, exit'],
        ['Weighted scoring', 'score each criterion, multiply by its weight, add up — good for comparing, not for deciding alone'],
        ['Must-haves (gates)', 'criteria where a fail rules a vendor out, whatever the total'],
        ['Contract', 'turns sales answers into obligations: data use, incident notice, evidence rights, exit, change notice']
      ],
      pitfalls: [
        'Judging by the demo instead of written answers.',
        'Letting a high total hide a failed must-have.',
        'Not asking where support staff can see data from.',
        'Forgetting exit: how to get data back and proof of deletion.',
        'No re-check after the vendor changes its model.'
      ],
      uses: [
        'Choosing a support-bot, transcription or document-AI vendor.',
        'Reviewing an existing SaaS tool that has just added AI features.',
        'Feeding the vendor answers into your AI inventory and risk register.'
      ],
      interview: [
        { q: 'What are the first questions you ask an AI vendor?', a: 'Do you train on our data? How is it secured and where is it stored and processed? What evidence of model behaviour can you share? How fast do you report incidents? How do we leave with our data?' },
        { q: 'Vendor A scores higher but fails a must-have. What do you do?', a: 'Rule it out, or require a binding fix before signing. A must-have protects something the business cannot trade for points.' }
      ]
    },

    'gv-audit': {
      facts: [
        ['Status', 'General education, not legal advice'],
        ['Audit types', 'internal audit, customer audit, certification audit (for example against ISO/IEC 42001), or a regulator’s inspection'],
        ['Evidence', 'records made as the work happened: approvals, test results, logs, minutes, training records'],
        ['Nonconformity', 'a requirement not met; minor ones usually need a corrective action plan, major ones can block certification'],
        ['Corrective action', 'fix the root cause, show evidence it works, and follow up']
      ],
      pitfalls: [
        'Writing or backdating records just before the audit.',
        'Several people answering at once and contradicting each other.',
        'Fixing the document but not the process that should produce it.',
        'A scope so broad the team cannot gather evidence in time.'
      ],
      uses: [
        'A first ISO/IEC 42001 certification audit.',
        'A large customer’s AI due-diligence audit of a supplier.',
        'A yearly internal audit before the management review.'
      ],
      interview: [
        { q: 'You have eight weeks before an AI audit. What is your plan?', a: 'Confirm standard, scope and dates; gather evidence into one place; trace one system end to end; run a gap analysis; give each gap an owner and date and fix the process behind it; brief people; run a short mock audit.' },
        { q: 'The auditor asks for a record you do not have. What do you say?', a: 'Say so honestly, explain what does exist, and note it as a gap to fix. Never create or backdate a record for the audit.' }
      ]
    }
  });
})();
