/* Insurance track: Real-world lessons (level 'pro'): a client project modernising motor claims, an incident
 * (a typhoon claims surge), and the Japan life insurance market and its sales channels.
 * Stage is 800 x 450 px; NOTES panel, lines found by text. Every step paints its full end state.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Every class and id starts with isr4- (CSS: realworld.css).
 * People, companies and figures are fictional examples; Japan facts are stated in outline as of 2026.
 * General education, not legal or financial advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="isr4-li">' + h + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral isr4-moral hidden' }); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('insurance pro ' + name + ': note line not found: ' + arguments[k]);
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
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 1. Client project: modernising motor claims ======================= */
  var cmCode = [
    '# Client brief',
    'Kaede General: motor claims are slow, costly and full of complaints',
    '',
    '# Baseline (as-is)',
    'Phone FNOL → paper forms → adjuster visit → estimate → approval → payment',
    'Few claims go straight through; most wait for a person',
    '',
    '# Target (to-be)',
    'App FNOL with photos → photo estimate → triage → auto-approve small claims',
    'Adjusters focus on injury, disputes and large losses',
    '',
    '# Business case',
    'Handling cost per claim falls as more claims go straight through',
    'Cycle time falls with it',
    '',
    '# Roadmap',
    'Phase 1 digital FNOL · Phase 2 triage pilot · Phase 3 scale and auto-pay',
    '',
    '# Risks',
    'Leakage and fraud, adjusters’ changing roles, legacy links, consensus',
    '',
    '# Takeaway',
    'Measure the baseline, phase the change, guard against leakage'
  ];
  var cmAt = finder('claims-modernisation', cmCode);
  var CM = { claims: 120000, stp0: 8, stp1: 35, costStp: 4000, costMan: 19000, dayStp: 1, dayMan: 21, invest: 900000000 };
  var cmCost = function (s) { return Math.round((s * CM.costStp + (100 - s) * CM.costMan) / 100); };
  var cmDays = function (s) { return Math.round((s * CM.dayStp + (100 - s) * CM.dayMan) / 10) / 10; };
  var CM_C0 = cmCost(CM.stp0), CM_C1 = cmCost(CM.stp1), CM_SAVE = (CM_C0 - CM_C1) * CM.claims;
  var CM_D0 = cmDays(CM.stp0), CM_D1 = cmDays(CM.stp1);
  var CM_PAY = Math.round(12 * CM.invest / CM_SAVE);
  if (CM_C0 !== 17800 || CM_C1 !== 13750 || CM_SAVE !== 486000000 || CM_D0 !== 19.4 || CM_D1 !== 14 || CM_PAY !== 22) throw new Error('claims-modernisation: data');
  var CM_AS = [['Phone FNOL', 'Call centre'], ['Paper forms', 'By post'], ['Adjuster visit', 'Book a date'], ['Estimate', 'Repair shop'], ['Approval', 'Two stamps'], ['Payment', 'Batch']];
  var CM_TO = [['App FNOL', 'Photos'], ['Photo estimate', 'Model + check'], ['Triage', 'Rules + score'], ['Auto-approve', 'Small, clear'], ['Payment', 'Same day']];
  var CM_AN = ids('isr4-a-s', 6), CM_TN = ids('isr4-a-t', 5);
  var CM_BAD = ['isr4-a-s1', 'isr4-a-s2', 'isr4-a-s4'];
  var CM_KB = ['isr4-a-k0', 'isr4-a-k1', 'isr4-a-kh0', 'isr4-a-kl0', 'isr4-a-kl1'];
  var CM_PH = ids('isr4-a-ph', 3);
  var CM_ALL = CM_AN.concat(CM_TN, CM_KB, CM_PH, ['isr4-a-card', 'isr4-a-ax', 'isr4-a-side', 'isr4-a-moral']);
  var cmBars = function (a, kind) {
    var v0 = kind === 'cost' ? CM_C0 : CM_D0, v1 = kind === 'cost' ? CM_C1 : CM_D1, mx = kind === 'cost' ? 20000 : 22;
    a.text('isr4-a-kh0', kind === 'cost' ? 'Handling cost per claim' : 'Average cycle time (days)');
    a.text('isr4-a-kl0', f('Today · STP {0}%', CM.stp0)); a.text('isr4-a-kl1', f('Target · STP {0}%', CM.stp1));
    a.text('isr4-a-k0', '<span class="isr4-bl">' + (kind === 'cost' ? yen(v0) : v0) + '</span>');
    a.text('isr4-a-k1', '<span class="isr4-bl">' + (kind === 'cost' ? yen(v1) : v1) + '</span>');
    a.css('isr4-a-k0', 'width', Math.round(330 * v0 / mx) + 'px'); a.css('isr4-a-k1', 'width', Math.round(330 * v1 / mx) + 'px');
    return 'isr4-a-k0 isr4-a-k1 isr4-a-kh0 isr4-a-kl0 isr4-a-kl1';
  };
  S.push({
    level: 'pro', id: 'claims-modernisation', title: 'Client Project: Modernising Motor Claims', pillar: 'Client case', file: 'claims-project.md',
    tag: 'A consulting case: measure the <b>baseline</b>, design the <b>target</b>, prove the <b>business case</b>, and phase the change.',
    code: cmCode.join('\n'),
    html:
      CM_AS.map(function (s, k) { return I('isr4-a-s' + k, 20 + k * 85, 24, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 78, h: 64, cls: 'isr4-node gray hidden' }); }).join('') +
      CM_TO.map(function (s, k) { return I('isr4-a-t' + k, 20 + k * 102, 24, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 94, h: 64, cls: 'isr4-node green hidden' }); }).join('') +
      I('isr4-a-card', 20, 106, '', { w: 505, cls: 'card blue hidden' }) +
      I('isr4-a-kh0', 20, 250, '', { w: 505, cls: 'isr4-cap hidden' }) +
      I('isr4-a-kl0', 20, 284, '', { w: 145, cls: 'isr4-bl isr4-r hidden' }) +
      I('isr4-a-kl1', 20, 334, '', { w: 145, cls: 'isr4-bl isr4-r hidden' }) +
      I('isr4-a-k0', 175, 276, '', { w: 100, h: 32, cls: 'isr4-bar red hidden', style: 'padding:6px 8px' }) +
      I('isr4-a-k1', 175, 326, '', { w: 100, h: 32, cls: 'isr4-bar green hidden', style: 'padding:6px 8px' }) +
      I('isr4-a-ax', 260, 250, 'Month 0 → 18', { w: 265, cls: 'isr4-cap hidden' }) +
      [['Phase 1 · digital FNOL', 0, 6, 'blue'], ['Phase 2 · triage + photo pilot', 6, 12, 'amber'], ['Phase 3 · scale + auto-pay', 12, 18, 'green']].map(function (p, k) {
        return I('isr4-a-ph' + k, 20, 278 + k * 40, '<span class="isr4-bl isr4-phl">' + p[0] + '</span><span class="isr4-bar ' + p[3] + ' isr4-phb" style="left:' + (240 + p[1] * 15) + 'px;width:' + ((p[2] - p[1]) * 15) + 'px">' + p[1] + '–' + p[2] + '</span>', { w: 505, h: 32, cls: 'hidden' });
      }).join('') +
      I('isr4-a-side', 540, 20, '', { w: 240, cls: 'card gray isr4-side hidden' }) +
      moral('isr4-a-moral', 0, 400, 800, 'Baseline, target, business case, phased change'),
    steps: [
      { line: cmAt('# Client brief', 'Kaede General:'), say: f('Kaede General hires your team: its <b>{0}</b> motor claims a year are slow and costly, and complaints are rising.', num(CM.claims)), run: function (a) {
        a.text('isr4-a-card', hd('The brief') + li('CEO: “Pay simple claims in days, not weeks, and cut handling cost.”') + li('Scope: own-damage motor claims in Japan; injury claims stay manual for now.') + li('Your team: a project manager, a claims expert, a data analyst, an architect.'));
        side(a, 'isr4-a-side', 'Start with questions', ['What does “slow” mean, in numbers?', 'Where does the time go?', 'Who must agree to change it?']);
        paint(a, CM_ALL, 'isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 20);
      }, wait: 4200 },
      { line: cmAt('# Baseline', 'Phone FNOL →', 'Few claims'), say: 'Map the <b>as-is</b> journey: phone, paper forms, a visit, an estimate, two approvals, a batch payment. Three steps cause most of the waiting.', run: function (a) {
        a.text('isr4-a-card', hd('Pain points (red)') + li('<b>Paper forms</b>: posted to the customer and back, often incomplete.') + li('<b>Adjuster visit</b>: waiting for a free date, even for a dented bumper.') + li('<b>Approval</b>: two stamps (hanko) for every payment, whatever the amount.'));
        side(a, 'isr4-a-side', 'How we learned it', ['Shadowed handlers for a week.', 'Pulled timestamps from the claims system for 12 months.', 'Read 200 complaints.']);
        paint(a, CM_ALL, CM_AN.join(' ') + ' isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 106);
        CM_AN.forEach(function (id) { tone(a, id, CM_BAD.indexOf(id) >= 0 ? 'red' : 'gray'); });
      }, wait: 4600 },
      { line: cmAt('Few claims go straight'), say: f('Baseline numbers: only <b>{0}%</b> of claims go straight through; the average claim costs <b>{1}</b> to handle and takes <b>{2} days</b>.', CM.stp0, yen(CM_C0), CM_D0), run: function (a) {
        a.text('isr4-a-card', hd('Baseline KPIs') + '<div class="field"><i>' + 'Straight-through (STP) share' + '</i><b>' + CM.stp0 + '%</b></div>' +
          '<div class="field"><i>' + f('Cost: STP {0}, manual {1}', yen(CM.costStp), yen(CM.costMan)) + '</i><b>' + yen(CM_C0) + '</b></div>' +
          '<div class="field"><i>' + f('Days: STP {0}, manual {1}', CM.dayStp, CM.dayMan) + '</i><b>' + CM_D0 + '</b></div>');
        side(a, 'isr4-a-side', 'Baseline first', ['Without a baseline nobody can prove the project worked.', 'Agree the definitions with finance and claims now.']);
        paint(a, CM_ALL, CM_AN.join(' ') + ' isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 106);
        CM_AN.forEach(function (id) { tone(a, id, CM_BAD.indexOf(id) >= 0 ? 'red' : 'gray'); });
      }, wait: 4600 },
      { line: cmAt('# Target', 'App FNOL with', 'Adjusters focus'), say: 'The <b>to-be</b> journey: app FNOL with photos, a photo estimate, triage, auto-approval of small clear claims, same-day payment. Adjusters handle the hard cases.', run: function (a) {
        a.text('isr4-a-card', hd('Design principles') + li('Collect the right data once, at FNOL.') + li('Let rules decide small, clear claims; a person checks the rest.') + li('Approval limits by amount, not two stamps for everything.'));
        side(a, 'isr4-a-side', 'Not only technology', ['New approval rules need a decision from the board.', 'Repair-shop partners must accept photo estimates.']);
        paint(a, CM_ALL, CM_TN.join(' ') + ' isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 106);
      }, wait: 4600 },
      { line: cmAt('# Business case', 'Handling cost'), say: f('If STP rises from {0}% to {1}%, cost per claim falls from {2} to <b>{3}</b>: about <b>¥{4}m a year</b>. A ¥{5}m project pays back in about {6} months.', CM.stp0, CM.stp1, yen(CM_C0), yen(CM_C1), CM_SAVE / 1e6, CM.invest / 1e6, CM_PAY), run: function (a) {
        a.text('isr4-a-card', hd('Business case') + '<div class="field"><i>' + f('Saving: ({0} − {1}) × {2} claims', yen(CM_C0), yen(CM_C1), num(CM.claims)) + '</i><b>' + yen(CM_SAVE) + '</b></div>' +
          '<div class="field"><i>' + f('Payback on {0}', yen(CM.invest)) + '</i><b>' + f('{0} months', CM_PAY) + '</b></div>');
        side(a, 'isr4-a-side', 'Make it honest', ['Show the assumptions, and a lower case (STP 25%).', 'Leakage from automation is a cost: include it.', 'Example figures only.']);
        paint(a, CM_ALL, CM_TN.join(' ') + ' isr4-a-card isr4-a-side ' + cmBars(a, 'cost')); a.move('isr4-a-card', 20, 106);
      }, wait: 5000 },
      { line: cmAt('Cycle time falls'), say: f('The average cycle time falls from {0} to <b>{1} days</b>, and the simple claims customers complain about most drop to 1 day.', CM_D0, CM_D1), run: function (a) {
        a.text('isr4-a-card', hd('Customer impact') + li('Report each lane, not only the average.') + li('Track complaints and satisfaction for fast-tracked and manual claims separately.'));
        side(a, 'isr4-a-side', 'KPIs for the steering committee', ['STP share, cycle time, cost per claim.', 'Leakage (sample audits), complaints, reopen rate.']);
        paint(a, CM_ALL, CM_TN.join(' ') + ' isr4-a-card isr4-a-side ' + cmBars(a, 'days')); a.move('isr4-a-card', 20, 106);
      }, wait: 4600 },
      { line: cmAt('# Roadmap', 'Phase 1'), say: 'Phase the change over 18 months: <b>digital FNOL</b> first, then a <b>triage and photo pilot</b> in one region, then <b>scale and auto-pay</b>.', run: function (a) {
        a.text('isr4-a-card', hd('Why phases') + li('Phase 1 brings quick wins and better data for phase 2.') + li('The pilot proves STP rates and leakage before scaling.') + li('Each phase has a go / no-go gate with KPIs.'));
        side(a, 'isr4-a-side', 'Roadmap', ['Integrate with the old claims system through APIs; do not replace it in this project.', 'Train adjusters before their work changes.']);
        paint(a, CM_ALL, CM_PH.join(' ') + ' isr4-a-ax isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 20);
      }, wait: 4600 },
      { line: cmAt('# Risks', 'Leakage and fraud'), say: 'Key risks: <b>leakage and fraud</b> through auto-approval, <b>adjusters’</b> changing roles, links to <b>legacy</b> systems, and getting <b>consensus</b> across departments.', run: function (a) {
        a.text('isr4-a-card', hd('Risks and responses') + li('<b>Leakage</b>: amount limits, fraud score, random audits of STP claims.') + li('<b>People</b>: adjusters move to complex claims and quality checks, not out.') + li('<b>Consensus</b>: in Japanese organisations, talk to each department early (根回し nemawashi) before the formal approval (稟議 ringi).'));
        side(a, 'isr4-a-side', 'Working in Japan', ['Detailed written requirements are expected.', 'Vendors (SIers) often build the systems: agree responsibilities clearly.']);
        paint(a, CM_ALL, CM_PH.join(' ') + ' isr4-a-ax isr4-a-card isr4-a-side'); a.move('isr4-a-card', 20, 20);
      }, wait: 4800 },
      { line: cmAt('# Takeaway', 'Measure the baseline'), say: '<b>Measure</b> the baseline, <b>design</b> the target, prove the <b>business case</b>, and <b>phase</b> the change with leakage controls.', run: function (a) {
        a.text('isr4-a-card', hd('Deliverables to the client') + li('As-is map with timings and pain points.') + li('To-be design with approval rules.') + li(f('Business case: {0}/yr, payback {1} months.', yen(CM_SAVE), CM_PAY)) + li('18-month roadmap with gates, risks and owners.'));
        side(a, 'isr4-a-side', 'Remember', ['Numbers first, then design.', 'Automate the simple; empower people for the hard.', 'Gates and audits keep it honest.']);
        paint(a, CM_ALL, CM_TN.join(' ') + ' isr4-a-card isr4-a-side isr4-a-moral'); a.move('isr4-a-card', 20, 106);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Incident: a typhoon claims surge ======================= */
  var tyCode = [
    '# Before landfall',
    'Cat model estimates the loss; staff, partners and reinsurers on alert',
    '',
    '# The surge',
    'Thousands of property claims in a week',
    'Normal capacity cannot keep up: the backlog grows',
    '',
    '# Response',
    'Surge staff and outside loss adjusters',
    'Triage: small damage paid from photos; severe damage visited',
    'Clear messages; help vulnerable customers first',
    '',
    '# Money',
    'Event reserve: estimate early, update often',
    'Cat excess of loss recovery from reinsurers',
    '',
    '# Japan cover',
    'Fire insurance (火災保険) covers wind and hail; flood depends on the policy',
    'Earthquake damage needs earthquake insurance (地震保険)',
    '',
    '# Takeaway',
    'Prepare before, triage during, reserve and recover after'
  ];
  var tyAt = finder('typhoon-cat-event', tyCode);
  var TY_D = [300, 2400, 3800, 3100, 2200, 1500, 900];
  var TY_N = 600, TY_S = 2000;
  var TY_TOT = sum(TY_D);
  var tyBacklog = function (cap) { var c = 0; return TY_D.map(function (v, i) { c += v; return c - Math.min(c, cap(i)); }); };
  var TY_BN = tyBacklog(function (i) { return TY_N * (i + 1); }), TY_BS = tyBacklog(function (i) { return TY_N + TY_S * i; });
  var TY_RES = [['Day 1 · model', 35], ['Day 7 · claims in', 40], ['Day 30 · assessed', 42]];
  var TY_RE = { ret: 10, lim: 30 };
  var TY_G = TY_RES[2][1], TY_REC = Math.min(Math.max(TY_G - TY_RE.ret, 0), TY_RE.lim), TY_NET = TY_G - TY_REC;
  if (TY_TOT !== 14200 || TY_BN[6] !== 10000 || TY_BS[6] !== 1600 || TY_REC !== 30 || TY_NET !== 12) throw new Error('typhoon-cat-event: data');
  var TY_DB = ids('isr4-b-d', 7), TY_DL = ids('isr4-b-dl', 7);
  var TY_NB = ids('isr4-b-n', 7), TY_SB = ids('isr4-b-s', 7);
  var TY_RB = ids('isr4-b-r', 3), TY_RL = ids('isr4-b-rl', 3);
  var TY_X = 70, TY_DX = 62, TY_BOT = 380;
  var TY_ALL = TY_DB.concat(TY_DL, TY_NB, TY_SB, TY_RB, TY_RL, ['isr4-b-ch', 'isr4-b-ax', 'isr4-b-lg', 'isr4-b-k0', 'isr4-b-k1', 'isr4-b-k2', 'isr4-b-kl', 'isr4-b-card', 'isr4-b-side', 'isr4-b-moral']);
  var TY_DAYS = TY_DB.concat(TY_DL, ['isr4-b-ch', 'isr4-b-ax']).join(' ');
  var TY_BACK = TY_NB.concat(TY_SB, ['isr4-b-ch', 'isr4-b-ax', 'isr4-b-lg']).join(' ');
  var TY_KPX = 14;
  S.push({
    level: 'pro', id: 'typhoon-cat-event', title: 'Incident: A Typhoon Claims Surge', pillar: 'Incident', file: 'typhoon.md',
    tag: 'A typhoon brings a week of claims at <b>20 times</b> the normal rate: surge capacity, triage, reserves and reinsurance.',
    code: tyCode.join('\n'),
    html:
      I('isr4-b-card', 20, 20, '', { w: 505, cls: 'card amber hidden' }) +
      I('isr4-b-ch', 300, 214, '', { w: 225, cls: 'isr4-cap hidden' }) +
      TY_D.map(function (v, k) {
        var h = Math.round(v * 0.04);
        return I('isr4-b-d' + k, TY_X + k * TY_DX, TY_BOT - h, '', { w: 40, h: h, cls: 'isr4-bar amber hidden' }) +
          I('isr4-b-dl' + k, TY_X + k * TY_DX - 12, TY_BOT - h - 18, num(v), { w: 64, cls: 'isr4-bl isr4-c hidden' });
      }).join('') +
      TY_BN.map(function (v, k) {
        return I('isr4-b-n' + k, TY_X + k * TY_DX, TY_BOT - Math.max(2, Math.round(v * 0.015)), '', { w: 22, h: Math.max(2, Math.round(v * 0.015)), cls: 'isr4-bar red hidden' }) +
          I('isr4-b-s' + k, TY_X + k * TY_DX + 24, TY_BOT - Math.max(2, Math.round(TY_BS[k] * 0.015)), '', { w: 22, h: Math.max(2, Math.round(TY_BS[k] * 0.015)), cls: 'isr4-bar green hidden' });
      }).join('') +
      I('isr4-b-ax', TY_X - 10, TY_BOT + 4, '<span>' + 'Day 1' + '</span><span>' + 'Day 7' + '</span>', { w: 6 * TY_DX + 60, cls: 'isr4-ax hidden', style: 'display:flex;justify-content:space-between' }) +
      I('isr4-b-lg', 60, 214, '<span class="chip red">' + f('Normal team: {0} left', num(TY_BN[6])) + '</span><br><span class="chip green" style="margin-top:4px">' + f('With surge: {0} left', num(TY_BS[6])) + '</span>', { w: 225, cls: 'hidden' }) +
      TY_RES.map(function (r, k) {
        return I('isr4-b-rl' + k, 20, 262 + k * 40, r[0], { w: 140, cls: 'isr4-bl isr4-r hidden' }) +
          I('isr4-b-r' + k, 170, 256 + k * 40, '<span class="isr4-bl">' + r[1] + '</span>', { w: r[1] * 8, h: 28, cls: 'isr4-bar purple hidden', style: 'padding:5px 8px' });
      }).join('') +
      I('isr4-b-k0', 40, 280, '<span class="isr4-bl">' + TY_RE.ret + '</span>', { w: TY_RE.ret * TY_KPX, h: 40, cls: 'isr4-bar blue hidden', style: 'padding:10px 6px' }) +
      I('isr4-b-k1', 40 + TY_RE.ret * TY_KPX, 280, '<span class="isr4-bl">' + TY_REC + '</span>', { w: TY_REC * TY_KPX, h: 40, cls: 'isr4-bar purple hidden', style: 'padding:10px 6px' }) +
      I('isr4-b-k2', 40 + (TY_RE.ret + TY_REC) * TY_KPX, 280, '<span class="isr4-bl">' + (TY_G - TY_RE.ret - TY_REC) + '</span>', { w: Math.max(30, (TY_G - TY_RE.ret - TY_REC) * TY_KPX), h: 40, cls: 'isr4-bar blue hidden', style: 'padding:10px 6px' }) +
      I('isr4-b-kl', 20, 334, f('Gross {0} · recovered {1} · net {2} (¥ billion)', TY_G, TY_REC, TY_NET), { w: 505, cls: 'isr4-tag purple hidden' }) +
      I('isr4-b-side', 540, 20, '', { w: 240, cls: 'card gray isr4-side hidden' }) +
      moral('isr4-b-moral', 0, 400, 800, 'Prepare before, triage during, reserve and recover after'),
    steps: [
      { line: tyAt('# Before landfall', 'Cat model estimates'), say: 'Three days before landfall, Kaede’s <b>cat model</b> estimates a loss of ¥30–50 billion. The incident team starts preparing.', run: function (a) {
        a.text('isr4-b-card', hd('T − 3 days') + li('Book outside loss adjusters and call-centre staff.') + li('Warn repair and roofing partners.') + li('Tell reinsurers an event is coming.') + li('Prepare website, app and SMS messages.'));
        side(a, 'isr4-b-side', 'Incident roles', ['Incident lead, claims, customer service, IT, finance and reinsurance, communications.', 'One daily stand-up; one dashboard.']);
        paint(a, TY_ALL, 'isr4-b-card isr4-b-side');
      }, wait: 4400 },
      { line: tyAt('# The surge', 'Thousands of property'), say: f('The typhoon hits. In 7 days <b>{0}</b> property claims arrive, peaking at {1} on day 3, against a normal {2} a day.', num(TY_TOT), num(TY_D[2]), TY_N), run: function (a) {
        a.text('isr4-b-card', hd('The surge') + li('Roof tiles, windows, fences, flooded ground floors, damaged cars.') + li('Phone lines are full; the app takes most first reports.'));
        a.text('isr4-b-ch', 'New claims per day');
        side(a, 'isr4-b-side', 'Peak load', ['Day 3 alone brings six times a normal day.', 'Systems must scale: FNOL, telephony, payments.']);
        paint(a, TY_ALL, TY_DAYS + ' isr4-b-card isr4-b-side');
      }, wait: 4400 },
      { line: tyAt('Normal capacity'), say: f('With the normal team ({0} a day) the <b>backlog</b> reaches {1} by day 7. With surge staff ({2} a day from day 2) it is {3}.', TY_N, num(TY_BN[6]), num(TY_S), num(TY_BS[6])), run: function (a) {
        a.text('isr4-b-card', hd('Capacity plan') + li('Borrow trained staff from other regions and lines.') + li('Outside loss adjusters for site visits.') + li('Simplify forms and approval limits for this event only, with audit.'));
        a.text('isr4-b-ch', 'Claims waiting (backlog) per day');
        side(a, 'isr4-b-side', 'Backlog', ['Backlog = claims received − claims handled.', 'Every day in the backlog is a family waiting with a broken roof.']);
        paint(a, TY_ALL, TY_BACK + ' isr4-b-card isr4-b-side');
      }, wait: 4800 },
      { line: tyAt('# Response', 'Surge staff', 'Triage:'), say: '<b>Triage</b>: small damage (for example, under ¥300,000) is paid from photos within days; severe damage gets a site visit; drone and aerial images help in the worst areas.', run: function (a) {
        a.text('isr4-b-card', hd('Triage rules for this event') + li('<b>Photo claims</b>: small, clear damage; pay quickly, audit a sample later.') + li('<b>Site visit</b>: structural damage, large amounts, disputes.') + li('<b>Priority</b>: homes that cannot be lived in.'));
        side(a, 'isr4-b-side', 'Speed vs leakage', ['Higher fast-pay limits help customers but raise leakage.', 'Set the limit on purpose, write it down, review after.']);
        paint(a, TY_ALL, TY_BACK + ' isr4-b-card isr4-b-side');
      }, wait: 4800 },
      { line: tyAt('Clear messages'), say: 'Tell customers <b>what to do now</b> (photos, keep receipts, emergency repairs) and <b>when</b> they will hear back. Older and vulnerable customers get a call first.', run: function (a) {
        a.text('isr4-b-card', hd('Customer communication') + li('One clear page: how to claim, what is covered, what to keep.') + li('Allow emergency repairs (tarps on roofs) without waiting for approval.') + li('Warn about fake repair contractors who knock on doors after storms.'));
        side(a, 'isr4-b-side', 'Trust is won here', ['How a claim is handled in a disaster is remembered for years.', 'Agents and call staff need the same script.']);
        paint(a, TY_ALL, 'isr4-b-card isr4-b-side');
      }, wait: 4600 },
      { line: tyAt('# Money', 'Event reserve:'), say: f('Finance sets an <b>event reserve</b> early: {0}bn on day 1 from the model, {1}bn on day 7, {2}bn by day 30 as claims are assessed (¥ billion).', TY_RES[0][1], TY_RES[1][1], TY_RES[2][1]), run: function (a) {
        a.text('isr4-b-card', hd('Reserving an event') + li('Most of the early reserve is IBNR: claims not yet reported.') + li('Update it at least weekly; explain each change to management.'));
        side(a, 'isr4-b-side', 'Why early', ['Results, solvency and reinsurance recoveries all depend on it.', 'Better a careful estimate today than an exact one too late.']);
        paint(a, TY_ALL, TY_RB.concat(TY_RL).join(' ') + ' isr4-b-card isr4-b-side');
      }, wait: 4600 },
      { line: tyAt('Cat excess of loss recovery'), say: f('The <b>cat excess of loss</b> ({0} xs {1}) recovers ¥{2}bn of the ¥{3}bn, so Kaede’s net loss is <b>¥{4}bn</b>.', TY_RE.lim, TY_RE.ret, TY_REC, TY_G, TY_NET), run: function (a) {
        a.text('isr4-b-card', hd('Recovering from reinsurers') + li('Notify reinsurers early, as the treaty requires.') + li('Show that the losses belong to <b>one event</b> under the treaty’s hours clause.') + li('Collect recoveries in step with the claims paid, to protect cash.'));
        side(a, 'isr4-b-side', 'Net, not gross', ['The board cares about the net loss and the solvency ratio.', 'Next year the cat cover will cost more.']);
        paint(a, TY_ALL, 'isr4-b-k0 isr4-b-k1 isr4-b-k2 isr4-b-kl isr4-b-card isr4-b-side');
      }, wait: 4600 },
      { line: tyAt('# Japan cover', 'Fire insurance', 'Earthquake damage'), say: 'In Japan, home <b>fire insurance</b> usually covers wind and hail, while <b>flood</b> depends on the policy. Earthquake damage needs separate <b>earthquake insurance</b>.', run: function (a) {
        a.text('isr4-b-card', hd('Japanese home cover') + li('<b>火災保険 fire insurance</b>: fire, wind, hail, snow; flood (水災) only if chosen.') + li('<b>地震保険 earthquake insurance</b>: added to a fire policy; covers earthquake, tsunami and volcanic damage, up to a set share of the fire cover.') + li('It is reinsured through a scheme backed by the government.'));
        side(a, 'isr4-b-side', 'Explain it before', ['After a disaster, customers are upset to learn what is not covered.', 'Clear explanations at sale and renewal prevent this.']);
        paint(a, TY_ALL, 'isr4-b-card isr4-b-side');
      }, wait: 5000 },
      { line: tyAt('# Takeaway', 'Prepare before'), say: '<b>Prepare</b> before landfall, <b>triage</b> during the surge, <b>reserve and recover</b> after; then run a review and update the plan.', run: function (a) {
        a.text('isr4-b-card', hd('After-action review') + li(f('{0} claims, backlog {1} on day 7 with surge staff.', num(TY_TOT), num(TY_BS[6]))) + li(f('Gross ¥{0}bn, net ¥{1}bn after reinsurance.', TY_G, TY_NET)) + li('Lessons: fast-pay limit, partner capacity, app load, message clarity.'));
        side(a, 'isr4-b-side', 'Remember', ['Surge capacity is planned, not improvised.', 'Triage by severity and vulnerability.', 'Reserve early; recover from reinsurers.']);
        paint(a, TY_ALL, 'isr4-b-card isr4-b-side isr4-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Japan: life insurance channels ======================= */
  var jlCode = [
    '# Japan life insurance (as of 2026)',
    'A large, mature market; an ageing, shrinking population',
    'Many large life insurers are mutual companies (相互会社)',
    '',
    '# Sales channels',
    'Sales staff (営業職員): tied staff who visit homes and workplaces',
    'Agencies and walk-in shops (来店型ショップ) that compare insurers',
    'Banks (銀行窓販): fully opened to insurance sales in 2007',
    'Direct and online',
    '',
    '# Rules for selling (2016 law changes)',
    'Grasp the customer’s intent (意向把握)',
    'Give the information needed to decide (情報提供)',
    '',
    '# Persistency by channel',
    'Compare 25th-month persistency and the policies lost',
    '',
    '# Product shift',
    'From large death cover to medical, nursing care and savings',
    '',
    '# Takeaway',
    'Know the channel, follow the conduct rules, watch persistency'
  ];
  var jlAt = finder('japan-life-channels', jlCode);
  /* Hoshi Mutual Life: new policies a year by channel, 25th-month persistency % */
  var JL_NEW = 100000;
  var JL = [['Sales staff', 45, 85, 'blue'], ['Agencies, shops', 25, 88, 'amber'], ['Banks', 20, 92, 'green'], ['Direct, online', 10, 80, 'purple']];
  var JL_N = JL.map(function (c) { return JL_NEW * c[1] / 100; });
  var JL_LOST = JL.map(function (c, k) { return Math.round(JL_N[k] * (100 - c[2]) / 100); });
  var JL_LT = sum(JL_LOST), JL_ALLP = Math.round(1000 * (JL_NEW - JL_LT) / JL_NEW) / 10;
  if (sum(JL.map(function (c) { return c[1]; })) !== 100 || JL_LOST.join() !== '6750,3000,1600,2000' || JL_LT !== 13350 || JL_ALLP !== 86.7) throw new Error('japan-life-channels: data');
  var JL_CN = ids('isr4-c-c', 4);
  var JL_PB = ids('isr4-c-pb', 4), JL_PL = ids('isr4-c-pl', 4), JL_PV = ids('isr4-c-pv', 4);
  var JL_ALL = JL_CN.concat(JL_PB, JL_PL, JL_PV, ['isr4-c-ph', 'isr4-c-card', 'isr4-c-side', 'isr4-c-moral']);
  var JL_PX = 3.2;
  var jlCh = function (a, on) { mark(a, JL_CN, on.map(function (k) { return 'isr4-c-c' + k; }), 'isr4-on'); mark(a, JL_CN, on.length ? JL_CN.filter(function (id, k) { return on.indexOf(k) < 0; }) : [], 'isr4-off'); };
  S.push({
    level: 'pro', id: 'japan-life-channels', title: 'Japan: Life Insurance Channels', pillar: 'Japan market', file: 'japan-life.md',
    tag: 'Japan’s life insurers sell through <b>sales staff, agencies, banks and online</b>; conduct rules and <b>persistency</b> differ by channel.',
    code: jlCode.join('\n'),
    html:
      JL.map(function (c, k) {
        return I('isr4-c-c' + k, 20 + k * 127, 24, '<b>' + c[0] + '</b><small>' + f('{0}% of new policies', c[1]) + '</small>', { w: 118, h: 64, cls: 'isr4-node ' + c[3] + ' hidden' });
      }).join('') +
      I('isr4-c-card', 20, 106, '', { w: 505, cls: 'card blue hidden' }) +
      I('isr4-c-ph', 20, 226, f('Hoshi Mutual · 25th-month persistency · {0} new policies a year', num(JL_NEW)), { w: 505, cls: 'isr4-cap hidden' }) +
      JL.map(function (c, k) {
        var y = 262 + k * 34;
        return I('isr4-c-pl' + k, 20, y + 4, c[0], { w: 120, cls: 'isr4-bl isr4-r hidden' }) +
          I('isr4-c-pb' + k, 150, y, '<span class="isr4-bl">' + c[2] + '%</span>', { w: Math.round(c[2] * JL_PX), h: 26, cls: 'isr4-bar ' + c[3] + ' hidden', style: 'padding:4px 8px' }) +
          I('isr4-c-pv' + k, 160 + Math.round(c[2] * JL_PX), y + 4, f('−{0}', num(JL_LOST[k])), { w: 80, cls: 'isr4-bl hidden' });
      }).join('') +
      I('isr4-c-side', 540, 20, '', { w: 240, cls: 'card gray isr4-side hidden' }) +
      moral('isr4-c-moral', 0, 400, 800, 'Know the channel, follow the rules, watch persistency'),
    steps: [
      { line: jlAt('# Japan life insurance', 'A large, mature', 'Many large life'), say: 'Japan has one of the world’s largest life insurance markets. It is <b>mature</b>, the population is <b>ageing and shrinking</b>, and many big insurers are <b>mutual companies</b>.', run: function (a) {
        a.text('isr4-c-card', hd('Market context') + li('Most households already hold some life cover: growth comes from new needs, not new buyers.') + li('<b>Mutual</b> (相互会社): owned by policyholders, not shareholders. Others are joint-stock companies, and Japan Post Insurance is a large player.') + li('After years of very low rates, the Bank of Japan ended negative interest rates in 2024: savings products look different again.'));
        side(a, 'isr4-c-side', 'Our example', ['<b>Hoshi Mutual Life</b>, a fictional mid-sized mutual.', 'All its figures are example figures.']);
        paint(a, JL_ALL, 'isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4800 },
      { line: jlAt('# Sales channels'), say: 'Hoshi sells through four channels: <b>sales staff</b> 45%, <b>agencies and shops</b> 25%, <b>banks</b> 20%, <b>direct and online</b> 10%.', run: function (a) {
        a.text('isr4-c-card', hd('Four channels') + li('Each channel has its own customers, products, costs and rules.') + li('The mix differs a lot between insurers: some sell only through banks or only online.'));
        side(a, 'isr4-c-side', 'Channel strategy', ['Which customers does each channel reach?', 'What does a policy cost to sell there, and how long does it stay?']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4400 },
      { line: jlAt('Sales staff (営業職員)'), say: '<b>Sales staff</b> (営業職員) are tied to one insurer and visit homes and workplaces. Long relationships, but high cost and high staff turnover.', run: function (a) {
        a.text('isr4-c-card', hd('Sales staff channel') + li('A traditional strength of the large Japanese life insurers.') + li('Strong at after-sales service: reviews, address changes, claims help.') + li('Recruiting and training many new staff each year is expensive.'));
        side(a, 'isr4-c-side', 'Watch for', ['Pressure to sell can lead to unsuitable policies.', 'Insurers now monitor quality, not only sales volume.']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, [0]); a.move('isr4-c-card', 20, 106);
      }, wait: 4600 },
      { line: jlAt('Agencies and walk-in'), say: '<b>Agencies</b>, including <b>walk-in shops</b> (来店型ショップ) in shopping areas, compare products from several insurers for the customer.', run: function (a) {
        a.text('isr4-c-card', hd('Agencies and shops') + li('Customers like seeing several insurers side by side.') + li('Agencies earn commission from insurers, so they must explain why they recommend a product.') + li('Insurers compete for the agency’s attention: products, systems, support.'));
        side(a, 'isr4-c-side', 'Multi-insurer agencies', ['Large agencies have their own compliance duties.', 'Data links to many insurers’ systems are a common IT need.']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, [1]); a.move('isr4-c-card', 20, 106);
      }, wait: 4600 },
      { line: jlAt('Banks (銀行窓販)', 'Direct and online'), say: '<b>Banks</b> have been able to sell all types of insurance since 2007; they often sell savings-type products. <b>Direct and online</b> insurers sell simple products at low cost.', run: function (a) {
        a.text('isr4-c-card', hd('Banks and direct') + li('<b>銀行窓販</b>: savings-type products such as annuities, including foreign-currency products, sold at the bank counter.') + li('Rules limit pressure from a bank’s lending relationship.') + li('<b>Direct / online</b>: simple term and medical cover, low prices, self-service.'));
        side(a, 'isr4-c-side', 'Different risks', ['Bank products: market and currency risk must be explained clearly.', 'Online: easy to buy, easy to lapse.']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, [2, 3]); a.move('isr4-c-card', 20, 106);
      }, wait: 4800 },
      { line: jlAt('# Rules for selling', 'Grasp the customer', 'Give the information'), say: 'Since the <b>2016</b> changes to the Insurance Business Act, sellers must grasp the customer’s <b>intent</b> (意向把握) and give the <b>information</b> needed to decide (情報提供).', run: function (a) {
        a.text('isr4-c-card', hd('Conduct in practice') + li('Record what the customer wants, and check the proposal matches it before the contract.') + li('Explain the important points, including what is <b>not</b> covered.') + li('Agencies that compare insurers explain how they chose what to recommend.'));
        side(a, 'isr4-c-side', 'For IT and data teams', ['Sales apps must capture the intent record.', 'Audits sample these records.', 'General education, not legal advice.']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4800 },
      { line: jlAt('# Persistency by channel', 'Compare 25th-month'), say: f('By channel, 25th-month persistency ranges from 80% (online) to 92% (banks). Overall {0}%: <b>{1}</b> policies lost in two years, half of them from sales staff.', JL_ALLP, num(JL_LT)), run: function (a) {
        a.text('isr4-c-card', hd('What the numbers say') + li(f('Sales staff: {0} lost, because it is the biggest channel.', num(JL_LOST[0]))) + li('Online: the lowest persistency; easy to buy, easy to leave.') + li('Next step: split by product and by agent to find where lapses start.'));
        side(a, 'isr4-c-side', 'Action ideas', ['Call new customers after 3 months.', 'Pay part of commission only if the policy stays.', 'Find agents with unusually high early lapses.']);
        paint(a, JL_ALL, JL_PB.concat(JL_PL, JL_PV).join(' ') + ' isr4-c-ph isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 20);
      }, wait: 5000 },
      { line: jlAt('# Product shift', 'From large death cover'), say: 'Needs are shifting: from large <b>death cover</b> for young families toward <b>medical</b>, <b>nursing care</b> and <b>savings for retirement</b>.', run: function (a) {
        a.text('isr4-c-card', hd('Why the shift') + li('Fewer young families, more older people living longer.') + li('Medical and cancer cover (third sector) became a major line.') + li('Nursing care and retirement income matter more each year.'));
        side(a, 'isr4-c-side', 'For a project', ['New products need new underwriting rules and system changes.', 'Older customers may need simpler explanations and family involvement.']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4600 },
      { line: jlAt('# Takeaway', 'Know the channel'), say: 'Know each <b>channel</b>, follow the <b>conduct rules</b>, and watch <b>persistency</b>: it shows whether customers got what they needed.', run: function (a) {
        a.text('isr4-c-card', hd('Hoshi Mutual’s plan') + li('Quality KPIs for sales staff, not only volume.') + li('Intent records in every sales app.') + li(f('Lift overall persistency from {0}% with early check-in calls.', JL_ALLP)));
        side(a, 'isr4-c-side', 'Remember', ['Sales staff, agencies and shops, banks, online.', '2016: intent and information duties.', 'Persistency by channel, product and agent.']);
        paint(a, JL_ALL, JL_CN.join(' ') + ' isr4-c-card isr4-c-side isr4-c-moral'); jlCh(a, []); a.move('isr4-c-card', 20, 106);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'claims-modernisation': {
      facts: [
        ['As-is / to-be', 'The current process and the designed future process'],
        ['STP', 'Straight-through processing: a claim decided and paid with no human touch'],
        ['Leakage', 'Money paid that should not have been; rises if automation is too loose'],
        ['Payback period', 'Investment ÷ yearly saving'],
        ['根回し nemawashi', 'Informal early consultation with each stakeholder before a decision'],
        ['稟議 ringi', 'The formal written approval that circulates for sign-off']
      ],
      pitfalls: [
        'Starting with technology before measuring the baseline.',
        'Counting savings without the cost of leakage, training and running the new system.',
        'Announcing a big-bang launch without a pilot and gates.'
      ],
      uses: [
        'Consulting firms and SIers run exactly this kind of claims transformation for Japanese non-life insurers.',
        'The same structure (baseline, target, case, roadmap, risks) fits underwriting and policy-admin projects.'
      ],
      interview: [
        { q: 'STP rises from 8% to 35%; STP costs ¥4,000 and manual ¥19,000. What is the new average cost?', a: '0.35 × ¥4,000 + 0.65 × ¥19,000 = ¥13,750, down from ¥17,800.' },
        { q: 'How do you stop automation from paying claims it should not?', a: 'Amount limits, a fraud score with referral, random audits of STP claims to measure leakage, and a gate before scaling.' }
      ]
    },
    'typhoon-cat-event': {
      facts: [
        ['Cat model', 'A model that estimates losses from a natural catastrophe'],
        ['Surge capacity', 'Extra staff and partners ready for a catastrophe'],
        ['Event reserve', 'The estimated total cost of one event, including claims not yet reported'],
        ['Hours clause', 'Treaty wording that defines which losses count as one event'],
        ['火災保険', 'Fire insurance: in Japan also covers wind, hail and snow; flood is optional'],
        ['地震保険', 'Earthquake insurance: an add-on to fire insurance, backed by government reinsurance']
      ],
      pitfalls: [
        'A plan that exists only on paper: practise it every year before typhoon season.',
        'Raising fast-pay limits without recording the decision or auditing a sample.',
        'Reserving late: recoveries, results and solvency reporting all suffer.'
      ],
      uses: [
        'Japanese non-life insurers prepare for typhoon season every summer and autumn.',
        'Satellite, drone and photo analysis speed up assessment after wide-area disasters.'
      ],
      interview: [
        { q: 'Gross loss ¥42bn, cat cover 30 xs 10: what is the net loss?', a: 'Recovery = min(42 − 10, 30) = 30, so net = ¥12bn.' },
        { q: 'Why can’t a normal claims team handle the surge?', a: 'Claims arrive at many times normal capacity; without surge staff and triage the backlog grows every day.' }
      ]
    },
    'japan-life-channels': {
      facts: [
        ['営業職員 eigyō shokuin', 'Tied sales staff of a life insurer'],
        ['来店型ショップ', 'Walk-in insurance shops comparing several insurers'],
        ['銀行窓販 ginkō madohan', 'Insurance sold at bank counters; fully opened in 2007'],
        ['相互会社 sōgo gaisha', 'Mutual company, owned by its policyholders'],
        ['意向把握', 'The duty to grasp and confirm the customer’s intent (2016 law changes)'],
        ['Persistency', 'Share of policies still in force at month 13, 25…']
      ],
      pitfalls: [
        'Judging a channel by sales volume only: early lapses can wipe out the profit.',
        'Treating bank customers like savers in a deposit: market and currency risk must be explained.',
        'Stating market shares or rules from memory: check current statistics and the regulator’s texts (as of 2026).'
      ],
      uses: [
        'Life insurers in Japan build tablets and apps for sales staff that record intent and suitability.',
        'Analytics teams model lapse risk by channel, product and agent.'
      ],
      interview: [
        { q: 'Sales staff sell 45,000 policies with 85% 25th-month persistency. How many are lost?', a: '45,000 × 15% = 6,750 policies.' },
        { q: 'What changed for insurance sales in Japan in 2016?', a: 'Sellers must grasp and confirm the customer’s intent and give the information needed to decide; comparison agencies explain how they recommend.' }
      ]
    }
  });
})();
