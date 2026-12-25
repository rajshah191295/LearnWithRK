/* CRM & Customer Service track — Real world (level 'pro'): a CRM rollout at a Japanese B2B distributor,
 * a ticket backlog crisis, and privacy rules for customer data (Japan's APPI and the EU GDPR at a high
 * level). Stage is 800 x 450 px. Notes panel; steps find their note lines by a fixed KEY. Every number on
 * stage is computed from the data at the top of each lesson, with a check that throws if it drifts. Every
 * step sets its own end state. All companies, people and figures are fictional; legal points are a summary,
 * not legal advice. Every class and id starts with tcrm-r- (realworld.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var pc = function (x) { return Math.round(x) + '%'; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var num = function (n) { return n.toLocaleString('en-US'); };

  var S = [];

  /* ======================= 13. CRM Rollout at a Japanese B2B Distributor ======================= */
  var jN = [
    ['t', '# Case: CRM at Hikari Kiki'],
    ['t1', 'Industrial parts distributor, Nagoya'],
    ['t2', '120 sales reps, one Excel file each'],
    ['', ''],
    ['g', '# Goals'],
    ['g1', '- One customer master for all branches'],
    ['g2', '- Pipeline visible to HQ'],
    ['g3', '- Less time on weekly reports'],
    ['', ''],
    ['a', '# Getting agreement'],
    ['a1', '- Nemawashi: talk one by one first'],
    ['a2', '- Ringi: approval form, stamped in order'],
    ['', ''],
    ['d', '# Data'],
    ['d1', '- Excel rows + business cards (meishi)'],
    ['d2', '- Standardise, dedupe, build hierarchy'],
    ['', ''],
    ['r', '# Rollout'],
    ['r1', '- Pilot 1 branch -> region -> nationwide'],
    ['r2', '- Track weekly active reps'],
    ['', ''],
    ['s', '# What made it stick'],
    ['s1', '- Managers run meetings from the CRM'],
    ['s2', '- The old Excel report was stopped'],
    ['s3', '- Mobile entry and card scanning']
  ];
  var jAt = finder(jN, 'japan-b2b-rollout');
  var J_REPS = 120, J_ROWS = 38000, J_CARDS = 9000, J_CONTACTS = 21500, J_ACCOUNTS = 6200;
  var J_RINGI = ['Section chief', 'Sales director', 'IT director', 'President'];
  var J_PH = [['Pilot', 'Osaka branch', 15], ['Region', 'West Japan', 45], ['Nationwide', 'All 9 branches', 120]];
  var J_WK = [6, 7, 8, 9, 10, 11, 12, 13];   /* pilot reps active each week, of 15 */
  var J_NAT = 104, J_REP0 = 5, J_REP1 = 1.5;   /* nationwide active reps; report hours per rep per week */
  var jDup = pc((1 - J_CONTACTS / (J_ROWS + J_CARDS)) * 100);
  if (J_ROWS + J_CARDS !== 47000 || jDup !== '54%' || J_PH[2][2] !== J_REPS || pc(J_WK[0] / 15 * 100) !== '40%' ||
      pc(J_WK[7] / 15 * 100) !== '87%' || pc(J_NAT / J_REPS * 100) !== '87%') throw new Error('japan-b2b-rollout: data');
  S.push({
    level: 'pro', id: 'japan-b2b-rollout', title: 'Case: A CRM Rollout in Japan', pillar: 'Client project', file: 'japan-b2b-rollout.md',
    tag: 'Agree first, clean the data, <b>pilot</b> one branch, and make the CRM the place where managers <b>run the business</b>.',
    code: notes(jN),
    html:
      I('tcrm-r-j-co', 20, 30, '<div class="hd">client · Hikari Kiki</div><div class="tcrm-r-sub">Industrial parts distributor, Nagoya</div>' +
        '<div class="tcrm-r-xl">' + range(12).map(function () { return '<i>xlsx</i>'; }).join('') + '</div>' +
        '<div class="tcrm-r-sub">' + f('{n} reps, one sheet each · HQ sees no pipeline', { n: J_REPS }) + '</div>', { w: 250, cls: 'card gray hidden' }) +
      I('tcrm-r-j-goal', 20, 200, '<div class="hd">goals</div><div class="tcrm-r-li">One customer master</div><div class="tcrm-r-li">Pipeline visible to HQ</div><div class="tcrm-r-li" id="tcrm-r-j-gl">' + f('Reports: {a} h → {b} h a week', { a: J_REP0, b: J_REP1 }) + '</div>', { w: 250, cls: 'card blue hidden' }) +
      I('tcrm-r-j-ringi', 290, 30, '<div class="hd">ringi (稟議) · approval route</div><div class="tcrm-r-route">' +
        J_RINGI.map(function (r, k) { return '<div class="tcrm-r-stamp" id="tcrm-r-j-st' + k + '"><i>印</i><span>' + r + '</span></div>'; }).join('') + '</div>' +
        '<div class="tcrm-r-sub" id="tcrm-r-j-nm">Nemawashi first: each approver heard the plan one by one</div>', { w: 490, cls: 'card purple hidden' }) +
      I('tcrm-r-j-data', 290, 30, '<div class="hd">data migration</div><div class="tcrm-r-flow">' +
        '<span>' + f('{n} Excel rows', { n: num(J_ROWS) }) + '</span><span>' + f('{n} business cards', { n: num(J_CARDS) }) + '</span><b>→</b><span class="tcrm-r-ok">' +
        f('{c} contacts in {a} accounts', { c: num(J_CONTACTS), a: num(J_ACCOUNTS) }) + '</span></div>' +
        '<div class="tcrm-r-sub">' + f('{d} of the rows were duplicates', { d: jDup }) + '</div>', { w: 490, cls: 'card amber hidden' }) +
      I('tcrm-r-j-tree', 290, 150, '<div class="hd">account hierarchy</div><div class="tcrm-r-tree"><b>Tokai Motors Group</b>' +
        '<div><span>Toyohashi plant</span><span>Gifu plant</span></div><em>sold via distributor: Chubu Trading</em></div>', { w: 490, cls: 'card gray hidden' }) +
      J_PH.map(function (p, k) {
        return I('tcrm-r-j-p' + k, 290 + k * 166, 150, '<b>' + p[0] + '</b><div class="tcrm-r-sub">' + p[1] + '</div><em>' + f('{n} reps', { n: p[2] }) + '</em>', { w: 158, cls: 'tcrm-r-ph gray hidden' });
      }).join('') +
      I('tcrm-r-j-chart', 290, 236, '<div class="hd">pilot · reps active each week (of 15)</div><div class="tcrm-r-cols">' +
        J_WK.map(function (n, k) { return '<div><i id="tcrm-r-j-c' + k + '"></i><span>' + pc(n / 15 * 100) + '</span></div>'; }).join('') + '</div>', { w: 490, cls: 'card gray hidden' }) +
      I('tcrm-r-j-res', 20, 300, '<div class="hd">nationwide · 6 months later</div><b class="tcrm-r-big" id="tcrm-r-j-rv">—</b>', { w: 250, cls: 'card green hidden' }) +
      moral('tcrm-r-j-moral', 'Agree first, pilot small, make the CRM where work happens'),
    steps: [
      { line: jAt('t', 't1', 't2'), say: f('Hikari Kiki sells industrial parts through <b>{n} reps</b>. Each keeps customers in their own Excel file, so HQ cannot see the pipeline.', { n: J_REPS }), run: function (a) {
        a.show('tcrm-r-j-co'); a.hide('tcrm-r-j-goal tcrm-r-j-ringi tcrm-r-j-data tcrm-r-j-tree ' + ids('tcrm-r-j-p', 3) + ' tcrm-r-j-chart tcrm-r-j-res tcrm-r-j-moral');
      }, wait: 3600 },
      { line: jAt('g', 'g1', 'g2', 'g3'), say: f('The project agrees three goals with the client. One is plain to every rep: weekly reports from <b>{a} hours to {b}</b>.', { a: J_REP0, b: J_REP1 }), run: function (a) {
        a.show('tcrm-r-j-goal'); a.flash('tcrm-r-j-gl');
      }, wait: 3600 },
      { line: jAt('a', 'a1'), say: 'Before any formal meeting, the sponsor does <b>nemawashi</b>: one-to-one talks with each manager to hear concerns and adjust the plan.', run: function (a) {
        a.show('tcrm-r-j-ringi'); a.rm(ids('tcrm-r-j-st', 4), 'tcrm-r-on'); a.flash('tcrm-r-j-nm');
      }, wait: 3800 },
      { line: jAt('a2'), say: 'Then the <b>ringi</b> form goes round for approval. Because the talks came first, each stamp comes quickly.', run: function (a) {
        J_RINGI.forEach(function (r, k) { a.later(450 * k, function () { a.add('tcrm-r-j-st' + k, 'tcrm-r-on'); }); });
      }, wait: 3800 },
      { line: jAt('d', 'd1', 'd2'), say: f('{r} Excel rows and {c} business cards are standardised and deduplicated: <b>{d}</b> were duplicates, leaving {n} contacts.', { r: num(J_ROWS), c: num(J_CARDS), d: jDup, n: num(J_CONTACTS) }), run: function (a) {
        a.hide('tcrm-r-j-ringi'); a.show('tcrm-r-j-data tcrm-r-j-tree');
      }, wait: 4000 },
      { line: jAt('d2'), say: 'Accounts get a <b>hierarchy</b>: a group company with its plants, and the distributor it buys through, so every branch sees the whole customer.', run: function (a) {
        a.flash('tcrm-r-j-tree');
      }, wait: 3600 },
      { line: jAt('r', 'r1'), say: 'Rollout in <b>phases</b>: a pilot in the Osaka branch with 15 reps, then West Japan, then all nine branches.', run: function (a) {
        a.hide('tcrm-r-j-tree'); a.show(ids('tcrm-r-j-p', 3)); tone(a, 'tcrm-r-j-p0', 'blue');
      }, wait: 3600 },
      { line: jAt('r2'), say: f('The pilot tracks <b>weekly active reps</b>: from {a} in week 1 to {b} in week 8, after fixes the reps asked for.', { a: pc(J_WK[0] / 15 * 100), b: pc(J_WK[7] / 15 * 100) }), run: function (a) {
        a.show('tcrm-r-j-chart');
        J_WK.forEach(function (n, k) { a.later(150 * k, function () { a.css('tcrm-r-j-c' + k, 'height', Math.round(n / 15 * 100) + '%'); }); });
      }, wait: 3800 },
      { line: jAt('s', 's1', 's2', 's3'), say: 'What made it stick: managers run the weekly meeting <b>from the CRM</b>, the old Excel report is stopped, and reps log visits on their phones.', run: function (a) {
        a.hide('tcrm-r-j-goal'); a.show('tcrm-r-j-res'); tone(a, 'tcrm-r-j-p0 tcrm-r-j-p1 tcrm-r-j-p2', 'green');
        a.set('tcrm-r-j-rv', f('{n} of {t} reps active ({p})', { n: J_NAT, t: J_REPS, p: pc(J_NAT / J_REPS * 100) }));
      }, wait: 4000 },
      { say: 'Agree first, <b>pilot small</b>, make the CRM where work happens.', run: function (a) { a.show('tcrm-r-j-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 14. A Ticket Backlog Crisis ======================= */
  var bN = [
    ['t', '# Case: The Backlog Crisis'],
    ['t1', 'Sora Mobile launches a new app version'],
    ['', ''],
    ['m', '# The maths'],
    ['m1', '- Backlog grows by inflow - outflow'],
    ['m2', '- 600 in, 450 out = +150 a day'],
    ['', ''],
    ['x', '# Stop the bleeding'],
    ['x1', '- Declare an incident, one lead'],
    ['x2', '- Triage: priority first, then oldest'],
    ['x3', '- Link duplicates to one problem'],
    ['', ''],
    ['f', '# Fix the flow'],
    ['f1', '- Cut inflow: banner, help article'],
    ['f2', '- Raise outflow: swarm, temps'],
    ['f3', '- Fix the root cause (the bug)'],
    ['', ''],
    ['c', '# Communicate'],
    ['c1', '- Status page, honest dates'],
    ['', ''],
    ['l', '# Learn'],
    ['l1', '- Review: plan capacity for launches']
  ];
  var bAt = finder(bN, 'backlog-crisis');
  /* phases: [last day, inflow per day, outflow per day] */
  var B_PH = [[10, 600, 450], [14, 400, 550], [17, 250, 550]];
  var B_START = 300, B_NORMAL = 300, B_BUG = 70;
  var bLog = [B_START];
  (function () {
    var d = 1;
    B_PH.forEach(function (p) { for (; d <= p[0]; d++) bLog.push(bLog[d - 1] + p[1] - p[2]); });
  })();
  var B_PEAK = bLog[10], B_MID = bLog[14], B_END = bLog[17];
  if (bLog.length !== 18 || B_PEAK !== 1800 || B_MID !== 1200 || B_END !== B_NORMAL || (B_MID - B_NORMAL) / (B_PH[2][2] - B_PH[2][1]) !== 3) throw new Error('backlog-crisis: data');
  var bMax = 2000;
  S.push({
    level: 'pro', id: 'backlog-crisis', title: 'Case: A Ticket Backlog Crisis', pillar: 'Incident', file: 'backlog-crisis.md',
    tag: 'A backlog grows by <b>inflow − outflow</b>. Cut the inflow, raise the outflow, fix the cause and <b>tell customers</b>.',
    code: notes(bN),
    html:
      I('tcrm-r-b-chart', 20, 30, '<div class="hd">open tickets by day</div><div class="tcrm-r-bl">' +
        bLog.map(function (n, k) { return '<div><i id="tcrm-r-b-d' + k + '"></i><span>' + k + '</span></div>'; }).join('') +
        '<em style="bottom:' + Math.round(B_NORMAL / bMax * 100) + '%"></em></div>', { w: 470, cls: 'card gray hidden' }) +
      I('tcrm-r-b-flow', 510, 30, '<div class="hd">per day</div><div class="field"><i>in</i><b id="tcrm-r-b-in">—</b></div><div class="field"><i>out</i><b id="tcrm-r-b-out">—</b></div>' +
        '<div class="field"><i>backlog</i><b id="tcrm-r-b-bk">—</b></div>', { w: 270, cls: 'card gray hidden' }) +
      I('tcrm-r-b-cmd', 510, 172, '<div class="hd">incident</div><div class="tcrm-r-li">Lead: Rina (support manager)</div><div class="tcrm-r-li">Stand-up 9:00 and 16:00</div>', { w: 270, cls: 'card red hidden' }) +
      I('tcrm-r-b-tri', 20, 252, '<div class="hd">triage</div><div class="tcrm-r-q"><span class="chip red">P1–P2 first</span> <span class="chip amber">then oldest</span> <span class="chip purple" id="tcrm-r-b-dup">' +
        f('{p}% = same login bug → 1 problem', { p: B_BUG }) + '</span></div>', { w: 470, cls: 'card gray hidden' }) +
      I('tcrm-r-b-act', 510, 172, '<div class="hd">actions</div><div class="tcrm-r-li" id="tcrm-r-b-a0">In-app banner + help article</div><div class="tcrm-r-li" id="tcrm-r-b-a1">Swarm: product experts + temps</div><div class="tcrm-r-li" id="tcrm-r-b-a2">Bug fix released day 14</div>', { w: 270, cls: 'card blue hidden' }) +
      I('tcrm-r-b-msg', 20, 252, '<div class="hd">status page</div><div class="tcrm-r-sub" id="tcrm-r-b-mt">—</div>', { w: 470, cls: 'card green hidden' }) +
      moral('tcrm-r-b-moral', 'Do the maths, cut inflow, raise outflow, fix the cause'),
    steps: [
      { line: bAt('t', 't1', 'm', 'm1', 'm2'), say: f('After a launch, <b>{i} tickets a day</b> arrive but the team closes only {o}. The backlog grows by {g} every day.', { i: B_PH[0][1], o: B_PH[0][2], g: B_PH[0][1] - B_PH[0][2] }), run: function (a) {
        a.show('tcrm-r-b-chart tcrm-r-b-flow'); a.hide('tcrm-r-b-cmd tcrm-r-b-tri tcrm-r-b-act tcrm-r-b-msg tcrm-r-b-moral');
        bLog.forEach(function (n, k) { a.css('tcrm-r-b-d' + k, 'height', k <= 10 ? Math.round(n / bMax * 100) + '%' : '0%'); a.rm('tcrm-r-b-d' + k, 'tcrm-r-hi tcrm-r-dn'); });
        a.text('tcrm-r-b-in', String(B_PH[0][1])); a.text('tcrm-r-b-out', String(B_PH[0][2]));
        tone(a, 'tcrm-r-b-flow', 'red');
      }, wait: 3800 },
      { line: bAt('m1'), say: f('By day 10 there are <b>{n} open tickets</b>, six times normal. Customers wait over a week; the angry ones open second tickets.', { n: num(B_PEAK) }), run: function (a) {
        a.set('tcrm-r-b-bk', num(B_PEAK)); a.add('tcrm-r-b-d10', 'tcrm-r-hi');
      }, wait: 3800 },
      { line: bAt('x', 'x1'), say: 'Rina <b>declares an incident</b>: one lead, two stand-ups a day, one shared plan instead of everyone working harder alone.', run: function (a) {
        a.show('tcrm-r-b-cmd');
      }, wait: 3600 },
      { line: bAt('x2', 'x3'), say: f('<b>Triage</b>: urgent first, then oldest. {p}% of tickets are the same login bug, so they are linked to <b>one problem</b> record.', { p: B_BUG }), run: function (a) {
        a.show('tcrm-r-b-tri'); a.flash('tcrm-r-b-dup');
      }, wait: 3800 },
      { line: bAt('f', 'f1', 'f2'), say: f('An in-app banner and a help article cut inflow to <b>{i}</b>; a swarm of experts and temps lifts outflow to <b>{o}</b>.', { i: B_PH[1][1], o: B_PH[1][2] }), run: function (a) {
        a.hide('tcrm-r-b-cmd'); a.show('tcrm-r-b-act'); a.add('tcrm-r-b-a0 tcrm-r-b-a1', 'tcrm-r-done'); a.rm('tcrm-r-b-a2', 'tcrm-r-done');
        a.set('tcrm-r-b-in', String(B_PH[1][1])); a.set('tcrm-r-b-out', String(B_PH[1][2])); tone(a, 'tcrm-r-b-flow', 'amber');
      }, wait: 3800 },
      { line: bAt('f2'), say: f('Now the backlog <b>falls</b> by {g} a day: {a} on day 14.', { g: B_PH[1][2] - B_PH[1][1], a: num(B_MID) }), run: function (a) {
        range(4).forEach(function (j) { var k = 11 + j; a.later(200 * j, function () { a.css('tcrm-r-b-d' + k, 'height', Math.round(bLog[k] / bMax * 100) + '%'); a.add('tcrm-r-b-d' + k, 'tcrm-r-dn'); }); });
        a.set('tcrm-r-b-bk', num(B_MID));
      }, wait: 3600 },
      { line: bAt('f3'), say: f('On day 14 the <b>bug fix</b> ships. Inflow drops to {i}, the backlog falls {g} a day and is back to normal ({n}) on day 17.', { i: B_PH[2][1], g: B_PH[2][2] - B_PH[2][1], n: B_NORMAL }), run: function (a) {
        a.add('tcrm-r-b-a2', 'tcrm-r-done');
        range(3).forEach(function (j) { var k = 15 + j; a.later(200 * j, function () { a.css('tcrm-r-b-d' + k, 'height', Math.round(bLog[k] / bMax * 100) + '%'); a.add('tcrm-r-b-d' + k, 'tcrm-r-dn'); }); });
        a.set('tcrm-r-b-in', String(B_PH[2][1])); a.set('tcrm-r-b-bk', String(B_END)); tone(a, 'tcrm-r-b-flow', 'green');
      }, wait: 4000 },
      { line: bAt('c', 'c1'), say: 'Throughout, a <b>status page</b> and emails give honest dates from the burn-down maths, which cuts “any update?” tickets.', run: function (a) {
        a.hide('tcrm-r-b-tri'); a.show('tcrm-r-b-msg');
        a.set('tcrm-r-b-mt', f('Login issue: fix released. Replies to all open tickets by day {d}.', { d: 17 }));
      }, wait: 3800 },
      { line: bAt('l', 'l1'), say: 'The <b>review</b> asks why, not who: launches now get extra capacity, and an alert fires when inflow beats outflow two days running.', run: function (a) {
        a.flash('tcrm-r-b-chart');
      }, wait: 3800 },
      { say: 'Do the <b>maths</b>, cut inflow, raise outflow, fix the <b>cause</b>.', run: function (a) { a.show('tcrm-r-b-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 15. Privacy Rules for Customer Data ======================= */
  var pN = [
    ['t', '# Privacy Rules for Customer Data'],
    ['t1', 'Japan: APPI · EU: GDPR (summary only;'],
    ['t2', 'check current guidance and your lawyers)'],
    ['', ''],
    ['u', '# Purpose and minimum data'],
    ['u1', '- State the purpose of use; stick to it'],
    ['u2', '- Collect only what that purpose needs'],
    ['', ''],
    ['c', '# Consent'],
    ['c1', '- Marketing email: opt-in'],
    ['c2', '- Giving data to third parties: usually'],
    ['c3', '  consent (APPI), a lawful basis (GDPR)'],
    ['', ''],
    ['a', '# Access and retention'],
    ['a1', '- Each role sees only what it needs'],
    ['a2', '- Delete or anonymise when no longer needed'],
    ['', ''],
    ['r', '# People’s requests'],
    ['r1', '- See, correct, stop use, delete'],
    ['', ''],
    ['b', '# Breaches'],
    ['b1', '- APPI: report to the PPC and tell people'],
    ['b2', '  (e.g. over 1,000 people affected)'],
    ['b3', '- GDPR: authority within 72 hours'],
    ['', ''],
    ['x', '# Cross-border'],
    ['x1', '- Check transfer rules for SaaS abroad']
  ];
  var pAt = finder(pN, 'customer-data-privacy');
  var P_F = [['Name', 'Aiko Ueda', 'Aiko Ueda'], ['Email', 'aiko@mail.example', 'aiko@mail.example'], ['Phone', '090-1234-5678', '090-••••-5678'],
    ['Orders', '23 orders', '23 orders'], ['Card', '4111 1111 1111 1111', '•••• 1111'], ['Annual income', '¥6–8M', ''], ['Family', '2 children', '']];
  var P_DROP = [5, 6];
  var P_LEAK = 1200, P_PPC = 1000, P_GDPR_H = 72, P_FINAL = 30;
  if (P_F.length !== 7 || !(P_LEAK > P_PPC) || P_DROP.some(function (k) { return P_F[k][2] !== ''; })) throw new Error('customer-data-privacy: data');
  S.push({
    level: 'pro', id: 'customer-data-privacy', title: 'Privacy Rules for Customer Data', pillar: 'Privacy', file: 'customer-data-privacy.md',
    tag: 'Collect for a <b>stated purpose</b>, keep only what you need, limit who sees it, and be ready for <b>requests and breaches</b>.',
    code: notes(pN),
    html:
      I('tcrm-r-p-rec', 20, 30, '<div class="hd">member record · Mirai Mart</div>' +
        P_F.map(function (r, k) { return '<div class="field" id="tcrm-r-p-f' + k + '"><i>' + r[0] + '</i><b id="tcrm-r-p-v' + k + '">' + r[1] + '</b></div>'; }).join(''), { w: 280, cls: 'card blue hidden' }) +
      I('tcrm-r-p-pur', 330, 30, '<div class="hd">purpose of use (privacy notice)</div><div class="tcrm-r-li">Deliver orders and handle support</div><div class="tcrm-r-li">Send offers, if you agree</div><div class="tcrm-r-li">Improve our service (statistics)</div>', { w: 450, cls: 'card purple hidden' }) +
      I('tcrm-r-p-con', 330, 168, '<div class="hd">consent</div><div class="tcrm-r-tg"><span class="tcrm-r-on">Email offers</span><span>LINE offers</span><span>Share with partners</span></div>', { w: 450, cls: 'card gray hidden' }) +
      I('tcrm-r-p-role', 330, 30, '<div class="hd">who sees what</div><div class="tcrm-r-roles"><div><b>Support agent</b><span>masked phone and card</span></div>' +
        '<div><b>Marketing</b><span>segments, no card, no phone</span></div><div><b>Data export</b><span>2 named people, logged</span></div></div>', { w: 450, cls: 'card gray hidden' }) +
      I('tcrm-r-p-ret', 330, 168, '<div class="hd">retention rule (company policy)</div><div class="tcrm-r-sub">No purchase for 3 years → anonymise; keep order totals for statistics</div>', { w: 450, cls: 'card gray hidden' }) +
      I('tcrm-r-p-req', 330, 260, '<div class="hd">request from Aiko</div><div class="tcrm-r-sub" id="tcrm-r-p-rq">“Send me my data, and stop marketing to me.”</div><div class="tcrm-r-steps"><span id="tcrm-r-p-s0">Verify identity</span><span id="tcrm-r-p-s1">Export copy</span><span id="tcrm-r-p-s2">Consent off</span></div>', { w: 450, cls: 'card gray hidden' }) +
      I('tcrm-r-p-brc', 330, 30, '<div class="hd">breach · day 0</div><div class="tcrm-r-sub">' + f('A staff member uploaded an export of {n} members to a personal cloud drive.', { n: num(P_LEAK) }) + '</div>' +
        '<div class="tcrm-r-dl" id="tcrm-r-p-d0"><b>1</b>Contain: remove the file, reset access</div>' +
        '<div class="tcrm-r-dl" id="tcrm-r-p-d1"><b>2</b>' + f('APPI: over {p} people → report to the PPC promptly; final report within {d} days', { p: num(P_PPC), d: P_FINAL }) + '</div>' +
        '<div class="tcrm-r-dl" id="tcrm-r-p-d2"><b>3</b>Tell the affected members</div>' +
        '<div class="tcrm-r-dl" id="tcrm-r-p-d3"><b>4</b>' + f('EU residents in it? GDPR: authority within {h} h', { h: P_GDPR_H }) + '</div>', { w: 450, cls: 'card red hidden' }) +
      I('tcrm-r-p-xb', 20, 330, '<b>Cross-border:</b> CRM hosted abroad → check APPI rules for foreign transfers; Japan and the EU recognise each other’s protection (2019).', { w: 760, cls: 'card amber hidden' }) +
      moral('tcrm-r-p-moral', 'Purpose, minimum, access, retention, and a plan for requests and breaches'),
    steps: [
      { line: pAt('t', 't1', 't2'), say: 'Mirai Mart’s CRM holds 500,000 members. Names, emails, phones and order histories are <b>personal information</b> under Japan’s APPI.', run: function (a) {
        a.show('tcrm-r-p-rec'); a.hide('tcrm-r-p-pur tcrm-r-p-con tcrm-r-p-role tcrm-r-p-ret tcrm-r-p-req tcrm-r-p-brc tcrm-r-p-xb tcrm-r-p-moral');
        P_F.forEach(function (r, k) { a.text('tcrm-r-p-v' + k, r[1]); a.rm('tcrm-r-p-f' + k, 'tcrm-r-gone'); });
      }, wait: 3800 },
      { line: pAt('u', 'u1'), say: 'The company must state its <b>purpose of use</b> and tell members, usually in a privacy notice. Using data for a new purpose needs consent.', run: function (a) {
        a.show('tcrm-r-p-pur');
      }, wait: 3800 },
      { line: pAt('u2'), say: 'Income and family details serve none of those purposes, so they are <b>no longer collected</b> and are deleted.', run: function (a) {
        P_DROP.forEach(function (k) { a.add('tcrm-r-p-f' + k, 'tcrm-r-gone'); });
      }, wait: 3600 },
      { line: pAt('c', 'c1', 'c2', 'c3'), say: 'Aiko agreed to <b>email offers</b> only. No LINE offers, and no sharing with partners without her consent.', run: function (a) {
        a.show('tcrm-r-p-con');
      }, wait: 3800 },
      { line: pAt('a', 'a1'), say: 'Each <b>role</b> sees only what it needs: agents see a masked phone and card, marketing sees segments, exports are limited and logged.', run: function (a) {
        a.hide('tcrm-r-p-pur tcrm-r-p-con'); a.show('tcrm-r-p-role');
        P_F.forEach(function (r, k) { if (P_DROP.indexOf(k) < 0) a.set('tcrm-r-p-v' + k, r[2]); });
      }, wait: 3800 },
      { line: pAt('a2'), say: 'Data is kept only as long as needed. Here the company’s own rule is to <b>anonymise</b> members after 3 years without a purchase.', run: function (a) {
        a.show('tcrm-r-p-ret');
      }, wait: 3600 },
      { line: pAt('r', 'r1'), say: 'Aiko asks for a copy of her data and to stop marketing. Under both laws people can make such <b>requests</b>; verify who she is, then act without delay.', run: function (a) {
        a.show('tcrm-r-p-req'); a.rm('tcrm-r-p-s0 tcrm-r-p-s1 tcrm-r-p-s2', 'tcrm-r-done');
        [0, 1, 2].forEach(function (k) { a.later(450 * k, function () { a.add('tcrm-r-p-s' + k, 'tcrm-r-done'); }); });
      }, wait: 4000 },
      { line: pAt('b', 'b1', 'b2', 'b3'), say: f('An export of <b>{n} members</b> leaks. Over {p} people means a report to the PPC and notice to those affected; GDPR adds a 72-hour clock.', { n: num(P_LEAK), p: num(P_PPC) }), run: function (a) {
        a.hide('tcrm-r-p-role tcrm-r-p-ret tcrm-r-p-req'); a.show('tcrm-r-p-brc');
        [0, 1, 2, 3].forEach(function (k) { a.later(350 * k, function () { a.add('tcrm-r-p-d' + k, 'tcrm-r-on'); }); });
      }, wait: 4200 },
      { line: pAt('x', 'x1'), say: 'The CRM is a SaaS hosted abroad, so <b>cross-border transfer</b> rules apply too. Check contracts and the latest guidance with your legal team.', run: function (a) {
        a.show('tcrm-r-p-xb');
      }, wait: 3800 },
      { say: 'Purpose, minimum, access, retention, and a <b>plan</b> for requests and breaches.', run: function (a) { a.show('tcrm-r-p-moral'); }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-b2b-rollout': {
      facts: [
        ['Nemawashi (根回し)', 'Informal one-to-one talks to build agreement before a formal decision'],
        ['Ringi (稟議)', 'A written proposal that circulates for approval stamps up the hierarchy'],
        ['Meishi (名刺)', 'Business cards; in Japan often the main source of contact data, scanned with apps'],
        ['Account hierarchy', 'Parent group → subsidiaries and plants, plus links to distributors (代理店)'],
        ['Weekly active users', 'Share of users who logged in and did real work that week; the core adoption KPI'],
        ['Hypercare', 'Extra support in the first weeks after go-live in each phase']
      ],
      pitfalls: [
        'Skipping nemawashi and surprising managers in the formal meeting: the ringi then stalls.',
        'Migrating every Excel column “just in case”, which brings the old mess into the new system.',
        'Keeping the old Excel weekly report, so reps must enter everything twice.',
        'A big-bang launch to all branches before the screens are proven with real reps.'
      ],
      uses: [
        'A pilot branch whose top performer becomes the internal champion for the next phases.',
        'Business-card scanning straight into CRM contacts after trade shows.',
        'Managers’ pipeline meetings run from a CRM dashboard instead of slides.'
      ],
      interview: [
        { q: 'How would you drive CRM adoption in a traditional Japanese sales team?', a: 'Win the managers first through nemawashi, remove double entry by stopping the old reports, make entry quick (mobile, card scanning), pilot with a respected branch, and have leaders use CRM data in every meeting.' },
        { q: 'Which KPIs would you track during a CRM rollout?', a: 'Weekly active users, activities logged per rep, share of opportunities updated in the last 14 days, data quality (duplicates, missing fields), and a business result such as report time saved or forecast accuracy.' }
      ]
    },
    'backlog-crisis': {
      facts: [
        ['Backlog', 'Open tickets not yet solved; grows when inflow is above outflow'],
        ['Burn-down', 'The daily fall in the backlog: outflow − inflow'],
        ['Problem record', 'One record for the root cause, with many incident tickets linked to it (ITIL)'],
        ['Swarming', 'Bringing experts together on one issue instead of passing tickets between tiers'],
        ['Deflection', 'Answering the need before a ticket is created: banner, help article, status page'],
        ['Blameless review', 'A post-incident review that looks for causes in the system, not people to blame']
      ],
      pitfalls: [
        'Asking everyone to “work harder” without changing inflow or capacity.',
        'Working the newest tickets first, so the oldest customers wait longest.',
        'Answering each duplicate ticket by hand instead of linking them to one problem.',
        'Giving customers optimistic dates the maths cannot support.'
      ],
      uses: [
        'Launch-day staffing plans based on the last launch’s ticket curve.',
        'Bulk replies to all tickets linked to a problem once the fix ships.',
        'Alerts when inflow is above outflow for two days in a row.'
      ],
      interview: [
        { q: '1,800 open tickets, 400 arriving and 550 solved a day. When are you back to 300?', a: 'The backlog falls by 150 a day. 1,800 − 300 = 1,500, and 1,500 ÷ 150 = 10 days, if nothing else changes.' },
        { q: 'What do you do first in a ticket backlog crisis?', a: 'Name one lead and a rhythm, measure inflow and outflow, triage by priority and age, find the top cause and link its duplicates, then attack both sides: cut inflow and raise capacity, while telling customers honest dates.' }
      ]
    },
    'customer-data-privacy': {
      facts: [
        ['APPI', 'Japan’s Act on the Protection of Personal Information; overseen by the Personal Information Protection Commission (PPC)'],
        ['Purpose of use', 'Under APPI the purpose must be specified and made known; other uses generally need consent'],
        ['Breach reporting (APPI)', 'Since April 2022, certain leaks (e.g. over 1,000 people, sensitive data, possible financial harm) must be reported to the PPC and people told'],
        ['GDPR', 'The EU General Data Protection Regulation; applies to data of people in the EU'],
        ['72 hours', 'GDPR deadline to notify the supervisory authority of a personal data breach, where it is a risk to people'],
        ['EU–Japan adequacy', 'Since 2019 the EU and Japan recognise each other’s data protection as adequate']
      ],
      pitfalls: [
        'Collecting “nice to have” fields with no stated purpose.',
        'Giving every user full access and unlimited exports.',
        'Keeping inactive customers’ data forever.',
        'Having no tested breach plan, so the reporting clock runs out while people argue.'
      ],
      uses: [
        'Masked fields and role-based views in the CRM for agents and marketing.',
        'A consent field per channel (email, LINE, phone) that automation always checks.',
        'A request process with identity checks and a log of every disclosure and deletion.'
      ],
      interview: [
        { q: 'A CRM export with 1,200 customers leaked. What do you do in Japan?', a: 'Contain it, assess what was exposed, and because it is over 1,000 people, report to the PPC (a prompt preliminary report, then a final report) and notify the affected people. If EU residents are included, the GDPR 72-hour notice to the authority may apply. Involve legal early.' },
        { q: 'How do you design CRM access with privacy in mind?', a: 'Least privilege: each role sees only the fields it needs, sensitive data is masked, exports are limited and logged, and access is reviewed regularly.' }
      ]
    }
  });
})();
