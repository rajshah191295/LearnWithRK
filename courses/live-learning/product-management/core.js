/* Product Management track — Foundations lessons (level 'core'):
 * what a product manager does, product discovery, user interviews.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing, so notes and
 * steps cannot drift apart). People are simple schematic SVG figures. One fictional product runs through
 * the track: SlotWise, a booking app for small clinics and salons.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (prm-a-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, nm) { if (!ok) throw new Error(nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly one item out of a group (or none) */
  var only = function (a, group, id) { a.hide(group); if (id) a.show(id); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="prm-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="prm-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="prm-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="prm-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="prm-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="prm-a-mo prm-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="prm-a-mo prm-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="prm-a-mo prm-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, nm, role, cls) {
    return I(id, x, y, FIG + '<b>' + nm + '</b><small>' + (role || '') + '</small>', { w: 60, cls: 'prm-a-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'prm-a-hap prm-a-sad'); if (m) a.add(id, 'prm-a-' + m); };
  /* speech bubble; tail: bl / br / bc */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'prm-a-bub prm-a-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, who, html) { a.text(id, '<i class="prm-a-btag">' + who + '</i>' + html); a.show(id); a.flash(id); };
  /* horizontal bar row: label | track | value */
  var bar = function (id, label, cls) {
    return '<div class="prm-a-bar ' + cls + '" id="' + id + '"><span>' + label + '</span><div class="prm-a-bt"><i class="prm-a-bf" id="' + id + '-f"></i></div><b id="' + id + '-v">–</b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.text(id + '-v', val); };

  var S = [];

  /* ======================= 1. What a Product Manager Does ======================= */
  var prCode = [
    '# What a product manager does',
    '- Help the team build the RIGHT thing',
    '- Work where users, business and tech meet',
    '',
    '# Four big product risks',
    '- Value: will people choose it?',
    '- Usability: can they figure out how?',
    '- Feasibility: can we build it?',
    '- Viability: does it work for the business?',
    '',
    '# The product trio',
    '- PM, designer and tech lead decide together',
    '- PM owns WHY and WHAT; the team owns HOW',
    '',
    '# Start from the problem, not the request',
    '- Ask: what problem? whose? how do we know?',
    '',
    '# Measure outcomes, not outputs',
    '- Output: features shipped',
    '- Outcome: a change in what users do',
    '',
    '# What a PM is not',
    '- Not the team’s boss: leads by influence',
    '- Not a project manager (on time, on budget)',
    '- Not a ticket-taker for every request',
    '',
    '# A typical week (illustrative)',
    '- Customers, team, stakeholders,',
    '  data and strategy'
  ];
  var prAt = finder(prCode, 'product-role');
  /* four risks: [letter, name, question, owner, tone] */
  var PR_RISK = [
    ['V', 'Value', 'will clinics choose it?', 'Noor · PM', 'purple'],
    ['U', 'Usability', 'can staff work it out?', 'Lena · design', 'green'],
    ['F', 'Feasibility', 'can we build it?', 'Kai · tech', 'blue'],
    ['B', 'Viability', 'does it work for SlotWise?', 'Noor · PM', 'amber']
  ];
  /* outputs vs outcomes: two half-years */
  var PR_HALF = [
    { lab: 'Jan–Jun', shipped: 12, from: 18, to: 18, t: 'red' },
    { lab: 'Jul–Dec', shipped: 4, from: 18, to: 13, t: 'green' }
  ];
  check(PR_HALF[0].shipped === 3 * PR_HALF[1].shipped && PR_HALF[0].to === PR_HALF[0].from && PR_HALF[1].from - PR_HALF[1].to === 5, 'product-role halves');
  /* a typical week: [label, hours, tone] */
  var PR_WEEK = [['Customers & discovery', 12, 'purple'], ['Team & delivery', 10, 'blue'], ['Stakeholders', 8, 'amber'], ['Data & results', 6, 'green'], ['Strategy', 4, 'gray']];
  var PR_HOURS = sum(PR_WEEK.map(function (w) { return w[1]; }));
  check(PR_HOURS === 40, 'product-role week');
  var prPct = function (h) { return Math.round(h / PR_HOURS * 100); };
  check(sum(PR_WEEK.map(function (w) { return prPct(w[1]); })) === 100, 'product-role week pct');

  var PR_VENN = 'prm-a-pr-v0 prm-a-pr-v1 prm-a-pr-v2 prm-a-pr-ctr prm-a-pr-noor prm-a-pr-b0';
  var PR_TRIO = 'prm-a-pr-t0 prm-a-pr-t1 prm-a-pr-t2 prm-a-pr-r0 prm-a-pr-r1 prm-a-pr-r2 prm-a-pr-tl prm-a-pr-hw';
  var PR_REQ = 'prm-a-pr-sam prm-a-pr-noor2 prm-a-pr-b1 prm-a-pr-b2';
  var PR_LEFT = PR_VENN + ' ' + PR_TRIO + ' ' + PR_REQ + ' prm-a-pr-out';
  var PR_RIGHT = 'prm-a-pr-risk prm-a-pr-req prm-a-pr-oc prm-a-pr-not prm-a-pr-week';
  var prLeft = function (a, grp) { a.hide(PR_LEFT); if (grp) a.show(grp); };
  var prOwners = function (a, on) { PR_RISK.forEach(function (r, k) { a.text('prm-a-pr-ow' + k, on ? r[3] : ''); }); };
  var prRiskOn = function (a, k) { a.rm(ids('prm-a-pr-rk', 4), 'prm-a-on'); if (k >= 0) a.add('prm-a-pr-rk' + k, 'prm-a-on'); };
  var prWeek = function (a, on) { PR_WEEK.forEach(function (w, k) { a.css('prm-a-pr-w' + k, 'width', on ? prPct(w[1]) + '%' : '0'); }); };

  S.push({
    level: 'core', id: 'product-role', title: 'What a Product Manager Does', pillar: 'Role', file: 'product-role.md',
    tag: 'A product manager helps the team build the <b>right</b> thing: valuable, usable, feasible and viable — and measures what changed.',
    code: prCode.join('\n'),
    html:
      /* Venn: users / technology / business */
      I('prm-a-pr-v0', 60, 50, '<span style="left:30px;top:52px">Users</span>', { w: 180, h: 180, cls: 'prm-a-ring green hidden' }) +
      I('prm-a-pr-v1', 190, 50, '<span style="left:84px;top:56px">Technology</span>', { w: 180, h: 180, cls: 'prm-a-ring blue hidden' }) +
      I('prm-a-pr-v2', 125, 160, '<span style="left:58px;top:128px">Business</span>', { w: 180, h: 180, cls: 'prm-a-ring amber hidden' }) +
      I('prm-a-pr-ctr', 173, 166, 'Product', { w: 84, cls: 'prm-a-ctr hidden' }) +
      fig('prm-a-pr-noor', 404, 250, 'Noor', 'PM · SlotWise', 'purple hidden') +
      bub('prm-a-pr-b0', 352, 150, 130, 'bc', 'purple') +
      /* product trio */
      I('prm-a-pr-tl', 20, 90, 'The product trio decides <b>together</b>', { w: 450, cls: 'label hidden' }) +
      [['Noor', 'product manager', 'purple', 'value · viability', 'PM'], ['Lena', 'designer', 'green', 'usability', 'design'], ['Kai', 'tech lead', 'blue', 'feasibility', 'tech']].map(function (p, k) {
        return I('prm-a-pr-r' + k, 13 + k * 155, 150, '<small>' + p[4] + '</small><span>' + p[3] + '</span>', { w: 134, h: 50, cls: 'prm-a-box ' + p[2] + ' hidden' }) +
          fig('prm-a-pr-t' + k, 50 + k * 155, 226, p[0], p[1], p[2] + ' hidden');
      }).join('') +
      I('prm-a-pr-hw', 20, 334, '<b>PM</b>: why and what  ·  <b>whole team</b>: how', { w: 450, cls: 'prm-a-tag purple hidden' }) +
      /* request → problem */
      fig('prm-a-pr-sam', 70, 250, 'Sam', 'sales', 'amber hidden') +
      fig('prm-a-pr-noor2', 360, 250, 'Noor', 'PM', 'purple hidden') +
      bub('prm-a-pr-b1', 20, 120, 210, 'bl', 'amber') +
      bub('prm-a-pr-b2', 250, 120, 220, 'br', 'purple') +
      /* outputs vs outcomes */
      I('prm-a-pr-out', 20, 50, '<div class="hd">Two half-years at SlotWise</div><div class="prm-a-two">' +
        PR_HALF.map(function (h, k) {
          return '<div class="prm-a-half ' + h.t + '"><div class="prm-a-sub">' + h.lab + '</div>' +
            '<div class="prm-a-big blue"><b>' + h.shipped + '</b><small>features shipped<br>(output)</small></div>' +
            '<div class="prm-a-ships">' + range(h.shipped).map(function () { return '<i></i>'; }).join('') + '</div>' +
            '<div class="prm-a-big ' + h.t + ' prm-a-oc hidden" id="prm-a-pr-o' + k + '"><b>' + h.from + '→' + h.to + '%</b><small>no-show rate<br>(outcome)</small></div></div>';
        }).join('') + '</div>', { w: 450, cls: 'card gray hidden' }) +
      /* right-hand cards */
      I('prm-a-pr-risk', 490, 46, '<div class="hd">Four big product risks</div>' +
        PR_RISK.map(function (r, k) {
          return '<div class="prm-a-risk ' + r[4] + '" id="prm-a-pr-rk' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '<small>' + r[2] + '</small></span><em id="prm-a-pr-ow' + k + '"></em></div>';
        }).join('') + '<div class="prm-a-note">Any one of them can sink a feature.</div>', { w: 290, cls: 'card purple hidden' }) +
      I('prm-a-pr-req', 490, 46, '<div class="hd">From request to problem</div>' +
        '<div class="prm-a-kv"><i>request</i><b>Calendar export button</b></div>' +
        '<div class="prm-a-kv"><i>who</i><b>Front-desk staff</b></div>' +
        '<div class="prm-a-kv purple prm-a-on"><i>problem</i><b>Copy tomorrow’s list by hand</b></div>' +
        '<div class="prm-a-kv"><i>cost</i><b>about 40 min a day</b></div>' +
        '<div class="prm-a-kv"><i>evidence</i><b>6 of 8 clinics called</b></div>' +
        '<div class="prm-a-note">Now there are several answers: export, a printable day sheet, a tablet view…</div>', { w: 290, cls: 'card amber hidden' }) +
      I('prm-a-pr-oc', 490, 46, '<div class="hd">Output → outcome → impact</div>' +
        '<div class="prm-a-step blue"><i>1</i><span><b>Output</b>: one-tap reschedule ships</span></div>' +
        '<div class="prm-a-step green"><i>2</i><span><b>Outcome</b>: clients move a visit instead of skipping it</span></div>' +
        '<div class="prm-a-step amber"><i>3</i><span><b>Impact</b>: more paid visits for clinics</span></div>' +
        '<div class="prm-a-note">Shipping is the start. The goal is a change in what people do.</div>', { w: 290, cls: 'card green hidden' }) +
      I('prm-a-pr-not', 490, 46, '<div class="hd">A PM is not…</div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>the team’s boss (people report to their own managers)</span></div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>a project manager (on time, on budget)</span></div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>a ticket-taker for every request</span></div>' +
        '<div class="prm-a-qc green"><i>✓</i><span>leads by influence: evidence, a clear goal, trust</span></div>', { w: 290, cls: 'card gray hidden' }) +
      I('prm-a-pr-week', 490, 46, '<div class="hd">Noor’s week · ' + PR_HOURS + ' h</div>' +
        '<div class="prm-a-stack">' + PR_WEEK.map(function (w, k) { return '<i class="' + w[2] + '" id="prm-a-pr-w' + k + '">' + prPct(w[1]) + '%</i>'; }).join('') + '</div>' +
        '<div class="prm-a-leg">' + PR_WEEK.map(function (w) { return '<span class="' + w[2] + '">' + w[0] + ' · ' + w[1] + ' h</span>'; }).join('') + '</div>' +
        '<div class="prm-a-note">Illustrative. It shifts by company and stage — but customers get real time every week.</div>', { w: 290, cls: 'card blue hidden' }) +
      moral('prm-a-pr-moral', 'Find a problem worth solving, then help the team solve it well'),
    steps: [
      { line: prAt('# What a product manager', '- Help the team build'), say: 'Meet <b>Noor</b>, product manager at SlotWise, a booking app for small clinics. Her job: help the team build the <b>right</b> thing.', run: function (a) {
        prLeft(a, PR_VENN); a.hide('prm-a-pr-v0 prm-a-pr-v1 prm-a-pr-v2 prm-a-pr-ctr'); only(a, PR_RIGHT, null);
        talk(a, 'prm-a-pr-b0', 'Noor', 'Engineers build it right. I help us build the right thing.');
      }, wait: 3200 },
      { line: prAt('- Work where users'), say: 'A PM works where <b>users</b>, <b>business</b> and <b>technology</b> overlap — and keeps all three in view at once.', run: function (a) {
        prLeft(a, PR_VENN); a.hide('prm-a-pr-v1 prm-a-pr-v2 prm-a-pr-ctr'); only(a, PR_RIGHT, null);
        talk(a, 'prm-a-pr-b0', 'Noor', 'Engineers build it right. I help us build the right thing.');
        a.later(400, function () { a.show('prm-a-pr-v1'); });
        a.later(800, function () { a.show('prm-a-pr-v2'); });
        a.later(1300, function () { a.show('prm-a-pr-ctr'); a.flash('prm-a-pr-ctr'); });
      }, wait: 3400 },
      { line: prAt('# Four big', '- Value:', '- Usability:', '- Feasibility:', '- Viability:'), say: 'Every idea carries <b>four risks</b>: will people want it, can they use it, can we build it, and does it work for the business?', run: function (a) {
        prLeft(a, PR_VENN); only(a, PR_RIGHT, 'prm-a-pr-risk'); prOwners(a, false); prRiskOn(a, -1);
        PR_RISK.forEach(function (_, k) { a.later(k * 300, function () { prRiskOn(a, k); }); });
      }, wait: 3600 },
      { line: prAt('# The product trio', '- PM, designer'), say: 'The <b>product trio</b> shares those risks: Noor takes value and viability, Lena (design) usability, Kai (tech lead) feasibility.', run: function (a) {
        prLeft(a, PR_TRIO); a.rm('prm-a-pr-r0', 'glow'); a.hide('prm-a-pr-hw'); only(a, PR_RIGHT, 'prm-a-pr-risk'); prRiskOn(a, -1); prOwners(a, true);
        a.flash('prm-a-pr-r0 prm-a-pr-r1 prm-a-pr-r2');
      }, wait: 3600 },
      { line: prAt('- PM owns WHY'), say: 'Noor owns <b>why</b> and <b>what</b> — the problem and the goal. The whole team owns <b>how</b>. She does not hand over a finished design.', run: function (a) {
        prLeft(a, PR_TRIO); a.rm('prm-a-pr-r0', 'glow'); only(a, PR_RIGHT, 'prm-a-pr-risk'); prRiskOn(a, -1); prOwners(a, true);
        a.flash('prm-a-pr-hw');
      }, wait: 3400 },
      { line: prAt('# Start from the problem', '- Ask: what problem'), say: 'Sales asks for an export button. Noor asks <b>what problem</b> it solves: front desks copy tomorrow’s bookings by hand — about 40 minutes a day.', run: function (a) {
        prLeft(a, PR_REQ); a.hide('prm-a-pr-b2'); only(a, PR_RIGHT, null);
        talk(a, 'prm-a-pr-b1', 'Sam', 'Clinics keep asking for a calendar export button!');
        a.later(900, function () { talk(a, 'prm-a-pr-b2', 'Noor', 'What problem would it solve? For whom? How do we know?'); });
        a.later(1600, function () { only(a, PR_RIGHT, 'prm-a-pr-req'); });
      }, wait: 4000 },
      { line: prAt('# Measure outcomes', '- Output:', '- Outcome:'), say: 'In one half-year the team shipped <b>' + PR_HALF[0].shipped + '</b> features and no-shows stayed at ' + PR_HALF[0].to + '%. Next half: ' + PR_HALF[1].shipped + ' features, no-shows <b>' + PR_HALF[1].to + '%</b>. Outcomes count.', run: function (a) {
        prLeft(a, 'prm-a-pr-out'); only(a, PR_RIGHT, 'prm-a-pr-oc'); a.hide('prm-a-pr-o0 prm-a-pr-o1');
        a.later(700, function () { a.show('prm-a-pr-o0'); });
        a.later(1300, function () { a.show('prm-a-pr-o1'); a.flash('prm-a-pr-o1'); });
      }, wait: 4000 },
      { line: prAt('# What a PM is not', '- Not the team’s', '- Not a project', '- Not a ticket'), say: 'A PM is <b>not</b> the team’s boss, not a project manager and not a ticket-taker. Noor leads by <b>influence</b>: evidence, a clear goal and trust.', run: function (a) {
        prLeft(a, PR_TRIO); a.rm('prm-a-pr-r0', 'glow'); only(a, PR_RIGHT, 'prm-a-pr-not');
        a.later(300, function () { a.add('prm-a-pr-r0', 'glow'); });
      }, wait: 3600 },
      { line: prAt('# A typical week', '- Customers, team', '  data and strategy'), say: 'A typical week: the biggest slice goes to <b>customers and discovery</b>, then the team, stakeholders, data and strategy.', run: function (a) {
        prLeft(a, PR_TRIO); a.add('prm-a-pr-r0', 'glow'); only(a, PR_RIGHT, 'prm-a-pr-week'); prWeek(a, false);
        a.later(300, function () { prWeek(a, true); });
        a.later(1200, function () { a.show('prm-a-pr-moral'); });
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Product Discovery ======================= */
  var dsCode = [
    '# Product discovery',
    '- Learn WHAT to build before you build it',
    '- Many ideas do not work as hoped',
    '- Continuous: talk to customers every week',
    '',
    '# Opportunity solution tree (Teresa Torres)',
    '- Root: one outcome to move',
    '- Opportunities: customer needs and pains',
    '- Solutions: several per opportunity',
    '- Tests: check the riskiest assumptions',
    '',
    '# Pick one opportunity',
    '- How many feel it? Is it served today?',
    '',
    '# Map the assumptions',
    '- Desirable · usable · feasible · viable',
    '- Test important ones with least evidence',
    '',
    '# Test small; set the pass line first',
    '- Decide what “pass” means before you look',
    '- Be honest: a “coming soon” page explains',
    '',
    '# Discovery and delivery run side by side'
  ];
  var dsAt = finder(dsCode, 'discovery');
  /* last year: % of clinics using each of 10 shipped features */
  var DS_USE = [62, 48, 35, 9, 7, 6, 5, 4, 3, 2];
  var DS_LOW = DS_USE.filter(function (u) { return u < 10; }).length;
  check(DS_USE.length === 10 && DS_LOW === 7, 'discovery usage');
  /* tree: outcome, opportunities [text, heard in N of 8 interviews], solutions under the chosen one */
  var DS_INT = 8;
  var DS_OPP = [['Clients forget the time', 5], ['Rescheduling is a hassle, so they skip', 6], ['Freed slots can’t be refilled', 3]];
  var DS_PICK = 1;
  check(DS_OPP[DS_PICK][1] === Math.max.apply(null, DS_OPP.map(function (o) { return o[1]; })), 'discovery pick');
  var DS_SOL = ['One-tap reschedule link', 'Chat with the front desk', 'Self-service client portal'];
  /* assumptions for the one-tap link: [key, text, importance 0–1, evidence 0–1, tone] */
  var DS_AS = [
    ['A', 'Clients tap a link in a text', 0.9, 0.2, 'red'],
    ['B', 'Clinics allow self-rescheduling', 0.8, 0.6, 'amber'],
    ['C', 'We can read free slots live', 0.85, 0.9, 'blue'],
    ['D', 'Clients prefer text to email', 0.3, 0.35, 'gray']
  ];
  var dsRisky = DS_AS.filter(function (s) { return s[2] >= 0.5 && s[3] < 0.5; });
  check(dsRisky.length === 1 && dsRisky[0][0] === 'A', 'discovery riskiest');
  /* fake-door test: texts sent, taps, pass line set in advance */
  var DS_TEST = { clinics: 5, sent: 400, taps: 52, pass: 10, days: 3, buildWeeks: 6 };
  var DS_RATE = DS_TEST.taps / DS_TEST.sent * 100;
  check(DS_RATE === 13 && DS_RATE >= DS_TEST.pass, 'discovery test');

  var dsOx = function (k) { return 20 + k * 166; };
  var DS_WIRES = 'prm-a-ds-w0 prm-a-ds-w1 prm-a-ds-w2 prm-a-ds-w3 prm-a-ds-w4 prm-a-ds-w5 prm-a-ds-w6';
  var DS_RIGHT = 'prm-a-ds-use prm-a-ds-dual prm-a-ds-pick prm-a-ds-map prm-a-ds-test';
  var DS_TREE = 'prm-a-ds-root ' + ids('prm-a-ds-o', 3) + ' ' + ids('prm-a-ds-s', 3) + ' prm-a-ds-t';
  var dsTree = function (a, n) {
    /* n: 0 nothing, 1 root, 2 + opportunities, 3 + solutions, 4 + test */
    a.hide(DS_TREE); a.rm(DS_WIRES, 'drawn');
    if (n >= 1) a.show('prm-a-ds-root');
    if (n >= 2) { a.show(ids('prm-a-ds-o', 3)); a.draw('prm-a-ds-w0 prm-a-ds-w1 prm-a-ds-w2'); }
    if (n >= 3) { a.show(ids('prm-a-ds-s', 3)); a.draw('prm-a-ds-w3 prm-a-ds-w4 prm-a-ds-w5'); }
    if (n >= 4) { a.show('prm-a-ds-t'); a.draw('prm-a-ds-w6'); }
  };
  var dsFocus = function (a, on) {
    a.rm(ids('prm-a-ds-o', 3), 'glow prm-a-x');
    if (on) range(3).forEach(function (k) { a.add('prm-a-ds-o' + k, k === DS_PICK ? 'glow' : 'prm-a-x'); });
  };
  var dsDots = function (a, on) {
    DS_AS.forEach(function (s, k) { if (on) a.show('prm-a-ds-d' + k); else a.hide('prm-a-ds-d' + k); });
    a.rm('prm-a-ds-d0', 'glow');
  };
  /* tree wire paths */
  var dsMid = function (k) { return dsOx(k) + 77; };
  var DS_PATHS = [
    'M 270 98 L ' + dsMid(0) + ' 136', 'M 270 98 L ' + dsMid(1) + ' 136', 'M 270 98 L ' + dsMid(2) + ' 136',
    'M ' + dsMid(1) + ' 190 L ' + dsMid(0) + ' 226', 'M ' + dsMid(1) + ' 190 L ' + dsMid(1) + ' 226', 'M ' + dsMid(1) + ' 190 L ' + dsMid(2) + ' 226',
    'M ' + dsMid(0) + ' 272 L ' + dsMid(0) + ' 310'
  ];

  S.push({
    level: 'core', id: 'discovery', title: 'Product Discovery', pillar: 'Discovery', file: 'discovery.md',
    tag: 'Learn <b>what</b> to build before building it: an outcome, the customer needs behind it, several solutions — and small tests of the riskiest assumption.',
    code: dsCode.join('\n'),
    html: svg(DS_PATHS.map(function (d, k) { return wire('prm-a-ds-w' + k, d, { cls: 'prm-a-ln' + (k === 1 || k === 3 || k === 6 ? ' prm-a-hot' : ''), marker: 'none' }); }).join('')) +
      I('prm-a-ds-root', 150, 50, '<small>Outcome</small><span>Cut no-shows from 18% to 12%</span>', { w: 240, h: 48, cls: 'prm-a-box purple hidden' }) +
      DS_OPP.map(function (o, k) {
        return I('prm-a-ds-o' + k, dsOx(k), 136, '<small>Need · heard ' + o[1] + '/' + DS_INT + '</small><span>' + o[0] + '</span>', { w: 154, h: 54, cls: 'prm-a-box amber hidden' });
      }).join('') +
      DS_SOL.map(function (s, k) {
        return I('prm-a-ds-s' + k, dsOx(k), 226, '<small>Solution</small><span>' + s + '</span>', { w: 154, h: 46, cls: 'prm-a-box blue hidden' });
      }).join('') +
      I('prm-a-ds-t', dsOx(0), 310, '<small>Test · assumption A</small><span>“Coming soon” link in the reminder text</span>', { w: 220, h: 50, cls: 'prm-a-box green hidden' }) +
      /* right cards */
      I('prm-a-ds-use', 140, 60, '<div class="hd">Last year · 10 features shipped</div>' +
        '<div class="prm-a-sub">% of clinics using each one</div>' +
        '<div class="prm-a-vb">' + DS_USE.map(function (u, k) {
          return '<i class="' + (u < 10 ? 'red' : 'green') + '" id="prm-a-ds-u' + k + '" style="height:0"><b>' + u + '</b></i>';
        }).join('') + '</div>' +
        '<div class="prm-a-calc red"><b>' + DS_LOW + ' of ' + DS_USE.length + '</b> used by under 10% of clinics</div>', { w: 380, cls: 'card red hidden' }) +
      I('prm-a-ds-dual', 520, 46, '<div class="hd">Two tracks, every week</div>' +
        '<div class="prm-a-kv purple prm-a-on"><i>Discovery</i><b>is this worth building?</b></div>' +
        '<div class="prm-a-kv blue prm-a-on"><i>Delivery</i><b>build it well</b></div>' +
        '<div class="prm-a-note">Noor, Lena and Kai talk to at least one clinic every week — not one big study a year.</div>', { w: 260, cls: 'card purple hidden' }) +
      I('prm-a-ds-pick', 520, 46, '<div class="hd">Which opportunity first?</div>' +
        '<div class="prm-a-kv"><i>heard in</i><b>' + DS_OPP[DS_PICK][1] + ' of ' + DS_INT + ' interviews</b></div>' +
        '<div class="prm-a-kv"><i>served today?</i><b>no — only phone calls</b></div>' +
        '<div class="prm-a-kv"><i>moves the outcome?</i><b>yes, directly</b></div>' +
        '<div class="prm-a-note">“Forget the time” is real too, but email reminders already exist. Revisit it later.</div>', { w: 260, cls: 'card amber hidden' }) +
      I('prm-a-ds-map', 520, 46, '<div class="hd">Assumption map · one-tap link</div>' +
        '<div class="prm-a-map"><div class="prm-a-q"><span class="prm-a-ql">test first</span></div>' +
        DS_AS.map(function (s, k) {
          return '<i class="prm-a-dot ' + s[4] + ' hidden" id="prm-a-ds-d' + k + '" style="left:' + Math.round((1 - s[3]) * 100) + '%;top:' + Math.round((1 - s[2]) * 100) + '%">' + s[0] + '</i>';
        }).join('') +
        '<span class="prm-a-ax" style="left:-18px;top:-12px">important ↑</span><span class="prm-a-ax" style="right:0;bottom:-14px">little evidence →</span></div>' +
        '<div style="margin-top:18px">' + DS_AS.map(function (s) { return '<div class="prm-a-al ' + s[4] + '"><i>' + s[0] + '</i>' + s[1] + '</div>'; }).join('') + '</div>',
        { w: 260, cls: 'card blue hidden' }) +
      I('prm-a-ds-test', 520, 46, '<div class="hd">Fake-door test · ' + DS_TEST.days + ' days</div>' +
        '<div class="prm-a-kv"><i>pass line (set first)</i><b>' + DS_TEST.pass + '% tap</b></div>' +
        '<div class="prm-a-kv"><i>texts sent · ' + DS_TEST.clinics + ' clinics</i><b>' + DS_TEST.sent + '</b></div>' +
        '<div class="prm-a-kv"><i>taps</i><b>' + DS_TEST.taps + '</b></div>' +
        '<div class="prm-a-kv green prm-a-on hidden" id="prm-a-ds-res"><i>' + DS_TEST.taps + ' ÷ ' + DS_TEST.sent + '</i><b>' + DS_RATE + '% · pass</b></div>' +
        '<div class="prm-a-note">The page says the feature is coming and offers a phone call. ' + DS_TEST.days + ' days to learn, instead of ' + DS_TEST.buildWeeks + ' weeks to build.</div>', { w: 260, cls: 'card green hidden' }) +
      moral('prm-a-ds-moral', 'Discover what is worth building, while you deliver what you already know'),
    steps: [
      { line: dsAt('# Product discovery', '- Many ideas do not'), say: 'Last year SlotWise shipped 10 features. <b>' + DS_LOW + '</b> of them are used by fewer than 10% of clinics. Building was not the problem — choosing was.', run: function (a) {
        dsTree(a, 0); dsFocus(a, false); only(a, DS_RIGHT, 'prm-a-ds-use');
        DS_USE.forEach(function (u, k) { a.css('prm-a-ds-u' + k, 'height', '0'); });
        a.later(300, function () { DS_USE.forEach(function (u, k) { a.css('prm-a-ds-u' + k, 'height', Math.max(4, u) + '%'); }); });
      }, wait: 3800 },
      { line: dsAt('- Learn WHAT to build', '- Continuous:'), say: '<b>Discovery</b> means learning what to build before you build it. It is continuous: the trio talks to customers <b>every week</b>, alongside delivery.', run: function (a) {
        dsTree(a, 0); dsFocus(a, false); only(a, DS_RIGHT, 'prm-a-ds-dual');
      }, wait: 3400 },
      { line: dsAt('# Opportunity solution', '- Root: one outcome'), say: 'Teresa Torres’ <b>opportunity solution tree</b> keeps it organised. The root is one <b>outcome</b>: cut no-shows from 18% to 12%.', run: function (a) {
        dsTree(a, 1); dsFocus(a, false); only(a, DS_RIGHT, null); a.flash('prm-a-ds-root');
      }, wait: 3400 },
      { line: dsAt('- Opportunities: customer'), say: 'Under it go <b>opportunities</b>: customer needs and pains heard in ' + DS_INT + ' interviews. Not features — problems.', run: function (a) {
        dsTree(a, 2); dsFocus(a, false); only(a, DS_RIGHT, null);
      }, wait: 3400 },
      { line: dsAt('# Pick one opportunity', '- How many feel it?'), say: 'Pick <b>one</b>: “rescheduling is a hassle, so they skip” came up in ' + DS_OPP[DS_PICK][1] + ' of ' + DS_INT + ' interviews and nothing serves it today.', run: function (a) {
        dsTree(a, 2); dsFocus(a, true); only(a, DS_RIGHT, 'prm-a-ds-pick');
      }, wait: 3600 },
      { line: dsAt('- Solutions: several'), say: 'Now brainstorm <b>several</b> solutions, not one. Comparing options beats falling for the first idea.', run: function (a) {
        dsTree(a, 3); dsFocus(a, true); only(a, DS_RIGHT, null); a.flash(ids('prm-a-ds-s', 3));
      }, wait: 3200 },
      { line: dsAt('# Map the assumptions', '- Desirable', '- Test important'), say: 'Every solution rests on <b>assumptions</b>. Map them by importance and evidence. “Clients tap a link in a text” is important and unproven — <b>test it first</b>.', run: function (a) {
        dsTree(a, 3); dsFocus(a, true); a.add('prm-a-ds-s0', 'glow'); only(a, DS_RIGHT, 'prm-a-ds-map'); dsDots(a, false);
        DS_AS.forEach(function (_, k) { a.later(k * 300, function () { a.show('prm-a-ds-d' + k); }); });
        a.later(1400, function () { a.add('prm-a-ds-d0', 'glow'); });
      }, wait: 4000 },
      { line: dsAt('- Tests: check', '# Test small', '- Decide what', '- Be honest'), say: 'A small, honest test: a “coming soon” link in ' + DS_TEST.sent + ' reminder texts. The pass line, ' + DS_TEST.pass + '%, was set first. Result: <b>' + DS_RATE + '%</b>.', run: function (a) {
        dsTree(a, 4); dsFocus(a, true); a.rm('prm-a-ds-s0', 'glow'); only(a, DS_RIGHT, 'prm-a-ds-test'); a.hide('prm-a-ds-res');
        a.later(1000, function () { a.show('prm-a-ds-res'); a.flash('prm-a-ds-res'); });
      }, wait: 4000 },
      { line: dsAt('# Discovery and delivery'), say: 'One assumption checked in ' + DS_TEST.days + ' days. Test the next one while Kai’s team builds what is already proven: <b>discovery and delivery run side by side</b>.', run: function (a) {
        dsTree(a, 4); dsFocus(a, true); a.rm('prm-a-ds-s0', 'glow'); only(a, DS_RIGHT, 'prm-a-ds-dual');
        a.later(700, function () { a.show('prm-a-ds-moral'); });
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. User Interviews ======================= */
  var uiCode = [
    '# User interviews',
    '- Learn facts about their life,',
    '  not opinions about your idea',
    '',
    '# Good questions (The Mom Test style)',
    '- Ask about the past, not the future',
    '  “Tell me about the last time…”',
    '- Do not pitch or lead',
    '- Dig: “What did you do then?” “Why?”',
    '- Ask what it costs: time, money, effort',
    '',
    '# Signal vs noise',
    '- Signal: real stories, workarounds, costs',
    '- Noise: compliments, “I would…”, wish lists',
    '- Strongest: a commitment (time, money)',
    '',
    '# A 30-minute plan',
    '- Intro · context · story · next step · wrap',
    '- Two people: one asks, one writes',
    '- Ask before you record',
    '',
    '# Who to talk to',
    '- 5–6 per segment, incl. people who left',
    '',
    '# Make sense of it',
    '- Group notes into themes; count who said it',
    '- Small samples: patterns, not percentages'
  ];
  var uiAt = finder(uiCode, 'user-interviews');
  /* cost of no-shows for Ama's clinic */
  var UI_COST = { slots: 3, price: 60 };
  var UI_WEEK = UI_COST.slots * UI_COST.price;
  check(UI_WEEK === 180, 'user-interviews cost');
  /* 30-minute plan: [label, minutes, tone] */
  var UI_PLAN = [['Intro', 3, 'gray'], ['Context', 5, 'blue'], ['Last-time story', 15, 'purple'], ['Next step', 4, 'green'], ['Wrap', 3, 'gray']];
  var UI_MIN = sum(UI_PLAN.map(function (p) { return p[1]; }));
  check(UI_MIN === 30, 'user-interviews plan');
  /* recruiting: 6 owners, 2 of whom left SlotWise */
  var UI_PEOPLE = [['Ama', 'clinic', 0], ['Ravi', 'salon', 0], ['Jo', 'physio', 0], ['Mei', 'dental', 0], ['Tom', 'salon', 1], ['Ines', 'clinic', 1]];
  var UI_N = UI_PEOPLE.length;
  check(UI_N === 6 && UI_PEOPLE.filter(function (p) { return p[2]; }).length === 2, 'user-interviews people');
  /* themes: [text, how many of the 6 mentioned it, tone] */
  var UI_THEMES = [['Clients cancel by text late at night', 5, 'purple'], ['Keeps a paper waitlist', 4, 'blue'], ['Calls round to fill gaps', 4, 'blue'], ['Wants a chatbot', 1, 'gray']];
  check(UI_THEMES.every(function (t) { return t[1] <= UI_N; }) && UI_THEMES[0][1] === 5, 'user-interviews themes');
  /* signal vs noise notes: [text, 1 = signal, 0 = noise] */
  var UI_NOTES = [['Last Tue: 3 empty slots', 1], ['“I’d love that!”', 0], ['Paper waitlist on the desk', 1], ['“I would pay for it”', 0], ['Loses $' + UI_WEEK + ' a week', 1], ['“Add a chatbot”', 0]];

  var UI_RIGHT = 'prm-a-ui-qs prm-a-ui-sort prm-a-ui-plan prm-a-ui-who prm-a-ui-syn';
  var uiQ = function (a, k, ok) { a.text('prm-a-ui-qi' + k, ok ? '✓' : '✗'); tone(a, 'prm-a-ui-q' + k, ok ? 'green' : 'red'); a.rm('prm-a-ui-q' + k, 'prm-a-x'); if (!ok) a.add('prm-a-ui-q' + k, 'prm-a-x'); };
  var uiQs = function (a, n) { range(4).forEach(function (k) { if (k < n) a.show('prm-a-ui-q' + k); else a.hide('prm-a-ui-q' + k); }); };
  var uiChat = function (a, nq, na) { talk(a, 'prm-a-ui-bn', 'Noor asks', nq); talk(a, 'prm-a-ui-ba', 'Ama', na); };
  var uiSort = function (a, on) {
    UI_NOTES.forEach(function (n, k) {
      a.move('prm-a-ui-n' + k, on ? (n[1] ? 500 : 650) : 500 + (k % 2) * 150, on ? 110 + Math.floor(sum(UI_NOTES.slice(0, k).map(function (m) { return m[1] === n[1] ? 1 : 0; }))) * 46 : 110 + Math.floor(k / 2) * 46);
      tone(a, 'prm-a-ui-n' + k, on ? (n[1] ? 'green' : 'gray') : 'amber');
    });
  };
  var uiTheme = function (a, on) { UI_THEMES.forEach(function (t, k) { a.css('prm-a-ui-th' + k + '-f', 'width', on ? Math.round(t[1] / UI_N * 100) + '%' : '0'); a.text('prm-a-ui-th' + k + '-v', on ? t[1] + '/' + UI_N : '–'); }); };

  S.push({
    level: 'core', id: 'user-interviews', title: 'User Interviews', pillar: 'Discovery', file: 'user-interviews.md',
    tag: 'Ask about <b>real past behaviour</b>, not opinions of your idea — then sort signal from polite noise.',
    code: uiCode.join('\n'),
    html:
      fig('prm-a-ui-noor', 70, 258, 'Noor', 'PM', 'purple') +
      fig('prm-a-ui-ama', 350, 258, 'Ama', 'clinic owner', 'green') +
      bub('prm-a-ui-bn', 20, 66, 220, 'bl', 'purple') +
      bub('prm-a-ui-ba', 252, 150, 220, 'bc', 'green') +
      I('prm-a-ui-flag', 250, 110, '', { cls: 'prm-a-tag red hidden' }) +
      /* question checklist */
      I('prm-a-ui-qs', 500, 46, '<div class="hd">Question check</div>' +
        ['Would you use one-tap rescheduling?', 'Tell me about the last time a client didn’t show up.', 'How do no-shows affect your week?', 'What did you do then? What did it cost?'].map(function (q, k) {
          return '<div class="prm-a-qc red hidden" id="prm-a-ui-q' + k + '"><i id="prm-a-ui-qi' + k + '">✗</i><span>' + q + '</span></div>';
        }).join('') +
        '<div class="prm-a-note" id="prm-a-ui-qn">&nbsp;</div>', { w: 280, cls: 'card purple hidden' }) +
      /* signal vs noise */
      I('prm-a-ui-sort', 490, 46, '<div class="prm-a-two"><b class="prm-a-colh green">Signal</b><b class="prm-a-colh gray">Noise</b></div>', { w: 300, h: 270, cls: 'card gray hidden' }) +
      UI_NOTES.map(function (n, k) { return I('prm-a-ui-n' + k, 500 + (k % 2) * 150, 110 + Math.floor(k / 2) * 46, n[0], { w: 132, h: 38, cls: 'prm-a-sticky amber hidden' }); }).join('') +
      I('prm-a-ui-commit', 500, 262, '★ Agreed to pilot next month', { w: 280, h: 40, cls: 'prm-a-sticky green hidden' }) +
      /* 30-minute plan */
      I('prm-a-ui-plan', 490, 46, '<div class="hd">A ' + UI_MIN + '-minute interview</div>' +
        '<div class="prm-a-tl">' + UI_PLAN.map(function (p, k) { return '<i class="' + p[2] + '" id="prm-a-ui-p' + k + '" style="width:' + (p[1] / UI_MIN * 100) + '%">' + p[1] + '</i>'; }).join('') + '</div>' +
        '<div class="prm-a-tll">' + UI_PLAN.map(function (p) { return '<span style="width:' + (p[1] / UI_MIN * 100) + '%">' + (p[1] >= 4 ? p[0] : '') + '</span>'; }).join('') + '</div>' +
        '<div class="prm-a-sub" style="margin-top:4px">minutes · intro and wrap: 3 each</div>' +
        '<div class="prm-a-kv"><i>asks</i><b>Noor</b></div><div class="prm-a-kv"><i>writes notes</i><b>Lena</b></div>' +
        '<div class="prm-a-kv"><i>recording</i><b>only with consent</b></div>', { w: 300, cls: 'card blue hidden' }) +
      I('prm-a-ui-who', 490, 46, '<div class="hd">Who to talk to · ' + UI_N + ' owners</div>' +
        '<div class="prm-a-chips">' + UI_PEOPLE.map(function (p) { return '<span class="chip ' + (p[2] ? 'red' : 'green') + '">' + p[0] + ' · ' + p[1] + '</span>'; }).join('') + '</div>' +
        '<div class="prm-a-note"><b>Red</b>: two owners who left SlotWise — they often explain the most. 5–6 per segment shows the main patterns.</div>', { w: 300, cls: 'card green hidden' }) +
      I('prm-a-ui-syn', 490, 46, '<div class="hd">Themes · ' + UI_N + ' interviews</div>' +
        UI_THEMES.map(function (t, k) { return bar('prm-a-ui-th' + k, t[0], t[2]); }).join('') +
        '<div class="prm-a-note">Say “5 of 6 owners”, not “83%”: the sample is small. Look for patterns, then test them.</div>', { w: 300, cls: 'card purple hidden prm-a-widebar' }) +
      moral('prm-a-ui-moral', 'Ask about the last time, not about the future — and listen for costs'),
    steps: [
      { line: uiAt('# User interviews', '- Learn facts', '  not opinions'), say: 'Noor visits Ama, who runs a small clinic. The goal is to learn <b>facts about Ama’s week</b> — not to hear an opinion of Noor’s idea.', run: function (a) {
        a.hide('prm-a-ui-bn prm-a-ui-ba prm-a-ui-flag'); only(a, UI_RIGHT, null); uiSort(a, false); a.hide(ids('prm-a-ui-n', 6) + ' prm-a-ui-commit');
        mood(a, 'prm-a-ui-ama', null); a.show('prm-a-ui-noor prm-a-ui-ama'); a.flash('prm-a-ui-noor prm-a-ui-ama');
      }, wait: 3000 },
      { line: uiAt('# Good questions'), say: 'Noor opens with “<b>Would you use</b> one-tap rescheduling?” Ama says “Oh yes!” — a kind answer, but it predicts nothing.', run: function (a) {
        only(a, UI_RIGHT, 'prm-a-ui-qs'); uiQs(a, 1); uiQ(a, 0, false); mood(a, 'prm-a-ui-ama', 'hap');
        a.text('prm-a-ui-qn', 'A future “would you” gets a polite yes.');
        uiChat(a, 'Would you use one-tap rescheduling?', 'Oh yes, I’d love that!');
        a.later(900, function () { a.text('prm-a-ui-flag', 'compliment ≠ evidence'); a.show('prm-a-ui-flag'); a.flash('prm-a-ui-flag', 'shake'); });
      }, wait: 3800 },
      { line: uiAt('- Ask about the past', '  “Tell me about'), say: 'Better: ask about the <b>past</b>. “Tell me about the last time a client didn’t show up.” Now Ama tells a real story.', run: function (a) {
        a.hide('prm-a-ui-flag'); only(a, UI_RIGHT, 'prm-a-ui-qs'); uiQs(a, 2); uiQ(a, 0, false); uiQ(a, 1, true); mood(a, 'prm-a-ui-ama', null);
        a.text('prm-a-ui-qn', 'Past, specific stories are facts.');
        uiChat(a, 'Tell me about the last time a client didn’t show up.', 'Tuesday. Mr Lee texted at 10 pm. I only saw it at 8.');
      }, wait: 3800 },
      { line: uiAt('- Do not pitch'), say: 'Don’t <b>pitch</b> or lead. “Don’t you hate no-shows?” begs a yes. “How do no-shows affect your week?” lets Ama choose the words.', run: function (a) {
        a.hide('prm-a-ui-flag'); only(a, UI_RIGHT, 'prm-a-ui-qs'); uiQs(a, 3); uiQ(a, 0, false); uiQ(a, 1, true); uiQ(a, 2, true); mood(a, 'prm-a-ui-ama', null);
        a.text('prm-a-ui-qn', 'Neutral words; no hint of your answer.');
        uiChat(a, 'How do no-shows affect your week?', 'Mostly Mondays. I end up phoning round to fill the gap.');
      }, wait: 3800 },
      { line: uiAt('- Dig:', '- Ask what it costs'), say: '<b>Dig</b> and ask what it <b>costs</b>: about ' + UI_COST.slots + ' empty slots a week × $' + UI_COST.price + ' = <b>$' + UI_WEEK + ' a week</b>. A real, measurable pain.', run: function (a) {
        a.hide('prm-a-ui-flag'); only(a, UI_RIGHT, 'prm-a-ui-qs'); uiQs(a, 4); uiQ(a, 0, false); uiQ(a, 1, true); uiQ(a, 2, true); uiQ(a, 3, true); mood(a, 'prm-a-ui-ama', 'sad');
        a.text('prm-a-ui-qn', UI_COST.slots + ' slots × $' + UI_COST.price + ' = <b>$' + UI_WEEK + '</b> a week');
        uiChat(a, 'What did you do then? What did it cost?', 'I called my paper waitlist. No luck. About ' + UI_COST.slots + ' empty slots a week, $' + UI_COST.price + ' each.');
      }, wait: 4000 },
      { line: uiAt('# Signal vs noise', '- Signal:', '- Noise:'), say: 'Lena sorts the notes. <b>Signal</b>: real stories, workarounds, costs. <b>Noise</b>: compliments, “I would…”, and wish lists.', run: function (a) {
        a.hide('prm-a-ui-flag prm-a-ui-commit'); mood(a, 'prm-a-ui-ama', null); only(a, UI_RIGHT, 'prm-a-ui-sort');
        a.hide('prm-a-ui-bn prm-a-ui-ba');
        a.show(ids('prm-a-ui-n', 6)); uiSort(a, false);
        a.later(900, function () { uiSort(a, true); });
      }, wait: 4000 },
      { line: uiAt('- Strongest:'), say: 'Noor ends by asking for a <b>next step</b>: “Could we try it at your clinic next month?” Ama gives time and a date — the strongest signal of all.', run: function (a) {
        a.hide('prm-a-ui-flag'); only(a, UI_RIGHT, 'prm-a-ui-sort'); a.show(ids('prm-a-ui-n', 6)); uiSort(a, true); mood(a, 'prm-a-ui-ama', 'hap');
        uiChat(a, 'Could we try it at your clinic next month?', 'Yes. Send me the set-up and I’ll book the time.');
        a.later(800, function () { a.show('prm-a-ui-commit'); a.flash('prm-a-ui-commit'); });
      }, wait: 4000 },
      { line: uiAt('# A 30-minute plan', '- Intro ·', '- Two people', '- Ask before'), say: 'A <b>' + UI_MIN + '-minute</b> plan: most of it on one “last time” story. Two people go: one asks, one writes. Ask before you record.', run: function (a) {
        a.hide('prm-a-ui-flag prm-a-ui-bn prm-a-ui-ba prm-a-ui-commit ' + ids('prm-a-ui-n', 6)); mood(a, 'prm-a-ui-ama', null);
        only(a, UI_RIGHT, 'prm-a-ui-plan'); a.rm(ids('prm-a-ui-p', 5), 'prm-a-on');
        a.later(500, function () { a.add('prm-a-ui-p2', 'prm-a-on'); });
      }, wait: 3600 },
      { line: uiAt('# Who to talk to', '- 5–6 per'), say: 'Talk to <b>' + UI_N + '</b> owners in the segment — including two who <b>left</b> SlotWise. People who left often explain the most.', run: function (a) {
        a.hide('prm-a-ui-flag prm-a-ui-bn prm-a-ui-ba prm-a-ui-commit ' + ids('prm-a-ui-n', 6)); mood(a, 'prm-a-ui-ama', null);
        only(a, UI_RIGHT, 'prm-a-ui-who');
      }, wait: 3400 },
      { line: uiAt('# Make sense of it', '- Group notes', '- Small samples'), say: 'Group the notes into <b>themes</b> and count who said each: ' + UI_THEMES[0][1] + ' of ' + UI_N + ' get late-night cancellations by text. Only 1 asked for a chatbot.', run: function (a) {
        a.hide('prm-a-ui-flag prm-a-ui-bn prm-a-ui-ba prm-a-ui-commit ' + ids('prm-a-ui-n', 6)); mood(a, 'prm-a-ui-ama', null);
        only(a, UI_RIGHT, 'prm-a-ui-syn'); uiTheme(a, false);
        a.later(300, function () { uiTheme(a, true); });
        a.later(1300, function () { a.show('prm-a-ui-moral'); });
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'product-role': {
      facts: [
        ['Core job', 'decide, with the team, which problems are worth solving and what “solved” looks like'],
        ['Four risks', 'value, usability, feasibility, viability — a common framing in product management writing (popularised by Marty Cagan)'],
        ['Product trio', 'PM + designer + tech lead doing discovery together, rather than handing work down a line'],
        ['PM vs project manager', 'a PM decides what and why; a project manager plans who, when and how much'],
        ['PM vs Scrum Product Owner', 'Product Owner is a Scrum role (backlog accountability); many PMs also hold it, but the PM job is wider']
      ],
      pitfalls: [
        'Acting as a feature factory: success = number of things shipped.',
        'Handing engineers a finished solution instead of a problem and a goal.',
        'Saying yes to every loud request, so the roadmap belongs to whoever shouts.',
        'Spending the week in internal meetings and never talking to customers.',
        'Thinking “PM” means “boss” — it is influence, not authority.'
      ],
      uses: [
        'Joining a new team: map the four risks for the current top project.',
        'A stakeholder asks for a feature: turn it into a problem statement first.',
        'Quarterly review: report outcomes (behaviour change), not just releases.'
      ],
      interview: [
        { q: 'What does a product manager do, in one sentence?', a: 'Makes sure the team solves problems that matter to <b>users and the business</b>, in a way that is usable and buildable — and checks the result changed something.' },
        { q: 'Sales brings you an urgent feature request from a big customer. What do you do?', a: 'Thank them, then find the <b>problem</b> behind it: who has it, how often, what it costs, and how many other customers share it. Compare it with current priorities and explain the decision either way.' }
      ]
    },
    'discovery': {
      facts: [
        ['Discovery', 'work to decide what to build: research, prototypes and small tests'],
        ['Delivery', 'work to build and ship it well; the two run in parallel (“dual-track”)'],
        ['Opportunity solution tree', 'Teresa Torres, <i>Continuous Discovery Habits</i> (2021): outcome → opportunities → solutions → assumption tests'],
        ['Assumption types', 'desirability, usability, feasibility, viability (and sometimes ethics)'],
        ['Fake-door test', 'offer an entry point to a feature that does not exist yet and measure interest; be transparent and offer help']
      ],
      pitfalls: [
        'Starting from one favourite solution and only testing it.',
        'Running one big research project a year instead of small weekly contact.',
        'Not setting a pass line before the test, then reading any result as success.',
        'Fake-door tests that mislead or annoy users — always explain and offer an alternative.',
        'Treating a good test result as proof forever; keep watching after launch.'
      ],
      uses: [
        'Before committing a quarter to a big feature.',
        'When a metric is stuck and the team keeps guessing at fixes.',
        'To compare several solution ideas cheaply before building any.'
      ],
      interview: [
        { q: 'How do you decide whether an idea is worth building?', a: 'Tie it to an outcome, check the opportunity is real (interviews, data), list the <b>assumptions</b> behind the idea and test the important, least-proven one with the cheapest honest test — with a pass line set in advance.' },
        { q: 'What is an opportunity solution tree?', a: 'A map from one desired <b>outcome</b> to the customer opportunities that could drive it, to candidate solutions for one opportunity, to the assumption tests for those solutions. It keeps discovery focused and visible.' }
      ]
    },
    'user-interviews': {
      facts: [
        ['The Mom Test', 'Rob Fitzpatrick (2013): talk about their life, ask about specifics in the past, talk less and listen more'],
        ['Good opener', '“Tell me about the last time you…” — a concrete, recent story'],
        ['Signals', 'past behaviour, workarounds, money or time spent, commitments to a next step'],
        ['Noise', 'compliments, hypotheticals (“I would…”), generic praise, feature wish lists'],
        ['Sample', 'roughly 5–6 interviews per segment often reveals the main patterns; keep interviewing continuously']
      ],
      pitfalls: [
        'Pitching your idea in the first five minutes, then counting polite yeses.',
        'Leading questions (“Don’t you hate…?”) that suggest the answer.',
        'Only interviewing happy, active customers; skipping people who left.',
        'Turning 5 of 6 into “83% of users” in a slide.',
        'Recording without asking, or sharing raw notes that identify people.'
      ],
      uses: [
        'Exploring a problem space before any solution exists.',
        'Understanding why customers churned.',
        'Checking whether a pain seen in data is real and how much it costs.'
      ],
      interview: [
        { q: 'How do you avoid biased answers in a user interview?', a: 'Ask about <b>specific past events</b>, not future intentions; avoid leading words; don’t pitch; dig into what they did and what it cost; and treat compliments as noise.' },
        { q: 'You have done 6 interviews. How do you share the results?', a: 'Group notes into themes, count how many people mentioned each (“5 of 6”), include direct quotes and costs, separate facts from interpretations, and state what you will test next.' }
      ]
    }
  });
})();
