/* CRM & Customer Service track — Foundations (level 'core'): what CRM is, the core records, the sales
 * pipeline and the customer journey. Stage is 800 x 450 px. The right panel is a NOTES panel; each step
 * finds its note lines by a fixed KEY (not by text, so the Japanese copy stays aligned).
 * Every number on stage is computed from the fixed data at the top of each lesson, with a check that
 * throws if it drifts. Every step sets its own end state, so a deep link lands on the same picture.
 * All companies, people and figures are fictional. Every class and id starts with tcrm-c- (core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* f('Total: {v}', { v: 3 }) — one whole sentence per translatable string */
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
  var M = function (k) { return '¥' + (k / 1000).toFixed(2) + 'M'; };   /* ¥ thousands -> ¥M */
  var pc = function (x) { return Math.round(x) + '%'; };

  var S = [];

  /* ======================= 1. What Is CRM? ======================= */
  var wN = [
    ['t', '# What Is CRM?'],
    ['t1', 'Customer Relationship Management:'],
    ['t2', 'one shared record of every customer'],
    ['', ''],
    ['p', '# Without it'],
    ['p1', '- Facts sit in sheets, inboxes, notes'],
    ['p2', '- Customers repeat themselves'],
    ['', ''],
    ['d', '# With it'],
    ['d1', '- One record per company and person'],
    ['d2', '- Every call, email and deal logged'],
    ['d3', '- Everyone sees the same history'],
    ['', ''],
    ['u', '# Who uses it'],
    ['u1', '- Sales: leads and deals'],
    ['u2', '- Marketing: campaigns and segments'],
    ['u3', '- Service: cases and tickets'],
    ['', ''],
    ['s', '# It is three things'],
    ['s1', '- Software (e.g. Salesforce, HubSpot,'],
    ['s2', '  Dynamics 365, Zoho)'],
    ['s3', '- A way of working, and clean data']
  ];
  var wAt = finder(wN, 'what-is-crm');
  var W_SRC = ['leads.xlsx', 'Ken’s inbox', 'Sticky note', 'Mia’s phone'];
  var W_FIELDS = [['Company', 'Hoshi Parts'], ['Contact', 'Ms. Mori, buyer'], ['Deals', '1 open · ¥1.20M'], ['Tickets', '1 open · late delivery']];
  var W_HIST = ['May 2 · email: quote sent', 'May 9 · call: order placed', 'May 20 · ticket: delivery late'];
  var W_BEFORE = 15, W_AFTER = 1;   /* minutes to find the history */
  if (W_SRC.length !== 4 || W_FIELDS.length !== 4 || !(W_AFTER < W_BEFORE)) throw new Error('what-is-crm: data');
  var wSrcPos = [[20, 150], [20, 208], [20, 266], [20, 324]];
  S.push({
    level: 'core', id: 'what-is-crm', title: 'What Is CRM?', pillar: 'Basics', file: 'what-is-crm.md',
    tag: '<b>CRM</b> puts every customer fact in one shared record that sales, marketing and service all use.',
    code: notes(wN),
    html:
      svg(wire('tcrm-c-w-w0', 'M530 190 L598 118') + wire('tcrm-c-w-w1', 'M530 215 L598 215') + wire('tcrm-c-w-w2', 'M530 240 L598 312')) +
      I('tcrm-c-w-cust', 20, 40, '<div class="hd">customer</div><b>Hoshi Parts</b><div class="tcrm-c-sub">Ms. Mori calls about an order</div>', { w: 200, cls: 'card amber hidden' }) +
      W_SRC.map(function (s, k) {
        return I('tcrm-c-w-s' + k, wSrcPos[k][0], wSrcPos[k][1], s, { w: 200, cls: 'card gray tcrm-c-src hidden' });
      }).join('') +
      I('tcrm-c-w-time', 250, 40, '<div class="hd">time to find the history</div><div class="tcrm-c-bar"><i id="tcrm-c-w-tf" class="red"></i></div><b id="tcrm-c-w-tv">0 min</b>', { w: 270, cls: 'card gray hidden' }) +
      I('tcrm-c-w-rec', 250, 132, '<div class="hd">CRM record</div>' +
        W_FIELDS.map(function (r, k) { return '<div class="field"><i>' + r[0] + '</i><b id="tcrm-c-w-f' + k + '">—</b></div>'; }).join('') +
        '<div class="tcrm-c-hist" id="tcrm-c-w-hist">' + W_HIST.map(function (h) { return '<div>' + h + '</div>'; }).join('') + '</div>',
        { w: 270, cls: 'card blue hidden' }) +
      I('tcrm-c-w-t0', 600, 88, '<b>Sales</b><div class="tcrm-c-sub">leads, deals, quotes</div>', { w: 180, cls: 'card green hidden' }) +
      I('tcrm-c-w-t1', 600, 186, '<b>Marketing</b><div class="tcrm-c-sub">campaigns, segments</div>', { w: 180, cls: 'card purple hidden' }) +
      I('tcrm-c-w-t2', 600, 284, '<b>Service</b><div class="tcrm-c-sub">cases, tickets</div>', { w: 180, cls: 'card amber hidden' }) +
      I('tcrm-c-w-sys', 20, 40, '<div class="hd">a CRM is</div><span class="chip blue">software</span> <span class="chip green">process</span> <span class="chip purple">clean data</span>', { w: 200, cls: 'card gray hidden' }) +
      moral('tcrm-c-w-moral', 'One shared customer record, used by every team'),
    steps: [
      { line: wAt('p', 'p1'), say: 'Hoshi Parts calls about an order. What they bought and what was promised sit in <b>4 different places</b>.', run: function (a) {
        a.show('tcrm-c-w-cust tcrm-c-w-s0 tcrm-c-w-s1 tcrm-c-w-s2 tcrm-c-w-s3'); tone(a, 'tcrm-c-w-cust', 'amber');
        a.hide('tcrm-c-w-time tcrm-c-w-rec tcrm-c-w-t0 tcrm-c-w-t1 tcrm-c-w-t2 tcrm-c-w-sys tcrm-c-w-moral');
        a.rm('tcrm-c-w-w0 tcrm-c-w-w1 tcrm-c-w-w2', 'drawn');
      }, wait: 3400 },
      { line: wAt('p2'), say: f('Finding the history takes <b>{n} minutes</b>, and Ms. Mori has to explain everything again.', { n: W_BEFORE }), run: function (a) {
        a.show('tcrm-c-w-time'); a.css('tcrm-c-w-tf', 'width', '100%'); a.set('tcrm-c-w-tv', f('{n} min', { n: W_BEFORE }));
        tone(a, 'tcrm-c-w-cust', 'red');
        [0, 1, 2, 3].forEach(function (k) { a.later(200 * k, function () { a.flash('tcrm-c-w-s' + k); }); });
      }, wait: 3600 },
      { line: wAt('t', 't1', 't2'), say: '<b>CRM</b> means Customer Relationship Management: <b>one shared record</b> for every customer.', run: function (a) {
        a.show('tcrm-c-w-rec'); a.add('tcrm-c-w-hist', 'tcrm-c-off');
        W_FIELDS.forEach(function (r, k) { a.text('tcrm-c-w-f' + k, '—'); });
      }, wait: 3400 },
      { line: wAt('d', 'd1'), say: 'The scattered facts move into the record: <b>one company, one contact</b>, their deals and their tickets.', run: function (a) {
        [0, 1, 2, 3].forEach(function (k) { a.move('tcrm-c-w-s' + k, 285, 200); });
        a.later(650, function () {
          a.hide('tcrm-c-w-s0 tcrm-c-w-s1 tcrm-c-w-s2 tcrm-c-w-s3');
          [0, 1, 2, 3].forEach(function (k) { a.move('tcrm-c-w-s' + k, wSrcPos[k][0], wSrcPos[k][1]); });
          W_FIELDS.forEach(function (r, k) { a.set('tcrm-c-w-f' + k, r[1]); });
        });
      }, wait: 3600 },
      { line: wAt('d2', 'd3'), say: 'Every email, call and ticket is <b>logged on the record</b>, so anyone can read the whole story in order.', run: function (a) {
        a.rm('tcrm-c-w-hist', 'tcrm-c-off'); a.flash('tcrm-c-w-hist');
      }, wait: 3400 },
      { line: wAt('u', 'u1', 'u2', 'u3'), say: 'Three teams work from the same record: <b>sales</b> (deals), <b>marketing</b> (campaigns) and <b>service</b> (tickets).', run: function (a) {
        a.show('tcrm-c-w-t0 tcrm-c-w-t1 tcrm-c-w-t2'); a.draw('tcrm-c-w-w0 tcrm-c-w-w1 tcrm-c-w-w2');
        a.later(500, function () { a.send('tcrm-c-w-rec', 'tcrm-c-w-t2', 'History'); });
      }, wait: 3600 },
      { line: wAt('s', 's1', 's2', 's3'), say: 'A CRM is <b>software</b>, but also a <b>way of working</b> and <b>clean data</b>. The tool alone fixes nothing.', run: function (a) {
        a.hide('tcrm-c-w-cust'); a.show('tcrm-c-w-sys'); a.flash('tcrm-c-w-sys');
      }, wait: 3600 },
      { line: wAt('d3'), say: f('Next time Ms. Mori calls, the agent sees the history in <b>{n} minute</b> and fixes the late delivery.', { n: W_AFTER }), run: function (a) {
        a.hide('tcrm-c-w-sys'); a.show('tcrm-c-w-cust'); tone(a, 'tcrm-c-w-cust', 'green');
        a.css('tcrm-c-w-tf', 'width', Math.round(W_AFTER / W_BEFORE * 100) + '%'); a.rm('tcrm-c-w-tf', 'red'); a.add('tcrm-c-w-tf', 'green');
        a.set('tcrm-c-w-tv', f('{n} min', { n: W_AFTER }));
      }, wait: 3400 },
      { say: 'One <b>shared customer record</b>, used by every team.', run: function (a) { a.show('tcrm-c-w-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Leads, Contacts, Accounts, Opportunities ======================= */
  var rN = [
    ['t', '# The Core Records'],
    ['t1', 'Four record types hold most of a CRM'],
    ['', ''],
    ['l', '# Lead'],
    ['l1', '- A possible buyer, not yet checked'],
    ['l2', '- e.g. a web form or a trade-show card'],
    ['', ''],
    ['q', '# Qualify, then convert'],
    ['q1', '- Real need? Budget? Timing? Who decides?'],
    ['q2', '- Convert: lead -> account + contact'],
    ['q3', '  + opportunity'],
    ['', ''],
    ['a', '# Account and contacts'],
    ['a1', '- Account: the company'],
    ['a2', '- Contacts: its people (many per account)'],
    ['', ''],
    ['o', '# Opportunity'],
    ['o1', '- A possible sale: amount, stage, date'],
    ['o2', '- Amount = units x price'],
    ['', ''],
    ['v', '# Activities'],
    ['v1', '- Calls, emails, meetings, tasks'],
    ['v2', '- Linked to the records they are about']
  ];
  var rAt = finder(rN, 'crm-records');
  var R_UNITS = 50, R_PRICE = 50;   /* units, ¥ thousands each */
  var R_AMOUNT = R_UNITS * R_PRICE; /* ¥ thousands */
  var R_Q = ['Need: 50 scanners', 'Budget: approved', 'Timing: by Sept', 'Decides: Ms. Abe'];
  if (R_AMOUNT !== 2500 || R_Q.length !== 4) throw new Error('crm-records: data');
  S.push({
    level: 'core', id: 'crm-records', title: 'Leads, Contacts, Accounts, Opportunities', pillar: 'Records', file: 'crm-records.md',
    tag: 'A checked <b>lead</b> becomes an <b>account</b>, a <b>contact</b> and an <b>opportunity</b>, all linked.',
    code: notes(rN),
    html:
      svg(wire('tcrm-c-r-w0', 'M226 110 L318 80') + wire('tcrm-c-r-w1', 'M226 130 L318 215') + wire('tcrm-c-r-w2', 'M532 80 L582 80') +
        wire('tcrm-c-r-w3', 'M425 132 L425 178', { marker: 'none', cls: 'tcrm-c-link' }) + wire('tcrm-c-r-w4', 'M322 112 C 290 170 290 260 320 300', { marker: 'none', cls: 'tcrm-c-link' })) +
      I('tcrm-c-r-lead', 20, 50, '<div class="hd">lead · web form</div><b>Ken Sato</b><div class="tcrm-c-sub">Kumo Tools · “Need 50 handheld scanners”</div>', { w: 206, cls: 'card gray hidden' }) +
      I('tcrm-c-r-q', 20, 190, '<div class="hd">qualify</div>' + R_Q.map(function (q, k) { return '<div class="tcrm-c-chk" id="tcrm-c-r-q' + k + '">' + q + '</div>'; }).join(''), { w: 206, cls: 'card amber hidden' }) +
      I('tcrm-c-r-acc', 320, 40, '<div class="hd">account</div><b>Kumo Tools</b><div class="tcrm-c-sub">tool maker · Osaka</div>', { w: 212, cls: 'card blue hidden' }) +
      I('tcrm-c-r-c0', 320, 182, '<div class="hd">contact</div><b>Ken Sato</b><div class="tcrm-c-sub">engineer · user</div>', { w: 212, cls: 'card blue hidden' }) +
      I('tcrm-c-r-c1', 320, 278, '<div class="hd">contact</div><b>Yui Abe</b><div class="tcrm-c-sub">purchasing · decides</div>', { w: 212, cls: 'card blue hidden' }) +
      I('tcrm-c-r-opp', 584, 40, '<div class="hd">opportunity</div><b>50 scanners</b>' +
        '<div class="field"><i>amount</i><b id="tcrm-c-r-amt">—</b></div><div class="field"><i>stage</i><b>Qualify</b></div><div class="field"><i>close</i><b>Sept 30</b></div>', { w: 200, cls: 'card green hidden' }) +
      I('tcrm-c-r-act', 584, 236, '<div class="hd">activities</div><div id="tcrm-c-r-a0">☎ call with Ken</div><div id="tcrm-c-r-a1">✉ quote to Ms. Abe</div><div id="tcrm-c-r-a2">◷ demo on Sept 5</div>', { w: 200, cls: 'card purple tcrm-c-acts hidden' }) +
      moral('tcrm-c-r-moral', 'Lead in, then account, contacts and deals, all linked'),
    steps: [
      { line: rAt('t', 't1', 'l', 'l1', 'l2'), say: 'Ken fills in a web form. He becomes a <b>lead</b>: someone who might buy, not checked yet.', run: function (a) {
        a.show('tcrm-c-r-lead'); a.hide('tcrm-c-r-q tcrm-c-r-acc tcrm-c-r-c0 tcrm-c-r-c1 tcrm-c-r-opp tcrm-c-r-act tcrm-c-r-moral');
        a.rm('tcrm-c-r-w0 tcrm-c-r-w1 tcrm-c-r-w2 tcrm-c-r-w3 tcrm-c-r-w4', 'drawn');
      }, wait: 3200 },
      { line: rAt('q', 'q1'), say: 'A sales rep <b>qualifies</b> the lead: is there a real need, a budget, a timeline and a decision maker?', run: function (a) {
        a.show('tcrm-c-r-q'); a.rm('tcrm-c-r-q0 tcrm-c-r-q1 tcrm-c-r-q2 tcrm-c-r-q3', 'tcrm-c-ok');
        [0, 1, 2, 3].forEach(function (k) { a.later(350 * k, function () { a.add('tcrm-c-r-q' + k, 'tcrm-c-ok'); }); });
      }, wait: 3800 },
      { line: rAt('q2', 'q3'), say: 'All four checks pass, so the rep <b>converts</b> the lead. One click makes three linked records.', run: function (a) {
        a.add('tcrm-c-r-q0 tcrm-c-r-q1 tcrm-c-r-q2 tcrm-c-r-q3', 'tcrm-c-ok'); a.add('tcrm-c-r-lead', 'tcrm-c-dim');
        a.spawn('tcrm-c-r-acc', 'tcrm-c-r-lead'); a.spawn('tcrm-c-r-c0', 'tcrm-c-r-lead');
        a.draw('tcrm-c-r-w0 tcrm-c-r-w1');
      }, wait: 3400 },
      { line: rAt('a', 'a1'), say: 'The <b>account</b> is the company, Kumo Tools. Deals, contracts and tickets all hang off it.', run: function (a) {
        a.flash('tcrm-c-r-acc'); a.draw('tcrm-c-r-w3');
      }, wait: 3200 },
      { line: rAt('a2'), say: 'An account has <b>many contacts</b>. Ken uses the scanners, but Ms. Abe in purchasing signs the order.', run: function (a) {
        a.show('tcrm-c-r-c1'); a.draw('tcrm-c-r-w3 tcrm-c-r-w4'); a.flash('tcrm-c-r-c1');
      }, wait: 3400 },
      { line: rAt('o', 'o1'), say: 'The <b>opportunity</b> is the possible sale itself, with an amount, a stage and an expected close date.', run: function (a) {
        a.show('tcrm-c-r-opp'); a.draw('tcrm-c-r-w2'); a.text('tcrm-c-r-amt', '—');
      }, wait: 3200 },
      { line: rAt('o2'), say: f('Amount = {u} units × {p} = <b>{t}</b>. Sales forecasts add up these amounts.', { u: R_UNITS, p: '¥' + R_PRICE + 'k', t: M(R_AMOUNT) }), run: function (a) {
        a.set('tcrm-c-r-amt', M(R_AMOUNT));
      }, wait: 3400 },
      { line: rAt('v', 'v1', 'v2'), say: '<b>Activities</b> (calls, emails, meetings) are logged on the records they concern, so the next person knows what happened.', run: function (a) {
        a.show('tcrm-c-r-act'); a.hide('tcrm-c-r-q');
        a.send('tcrm-c-r-act', 'tcrm-c-r-c1', '✉');
      }, wait: 3600 },
      { say: 'Lead in, then <b>account, contacts and deals</b>, all linked.', run: function (a) { a.show('tcrm-c-r-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 3. The Sales Pipeline ======================= */
  var pN = [
    ['t', '# The Sales Pipeline'],
    ['t1', 'Open deals, grouped by stage'],
    ['', ''],
    ['s', '# Stages and win chance'],
    ['s1', '- Qualify 10% · Discover 25%'],
    ['s2', '- Proposal 50% · Negotiate 75% · Won'],
    ['', ''],
    ['n', '# Two totals'],
    ['n1', '- Pipeline = sum of all amounts'],
    ['n2', '- Weighted = sum of amount x chance'],
    ['', ''],
    ['c', '# Coverage'],
    ['c1', '- Pipeline / target; ~3x is a common'],
    ['c2', '  rule of thumb'],
    ['', ''],
    ['h', '# Keep it healthy'],
    ['h1', '- Flag deals with no activity'],
    ['h2', '- Move deals only on real evidence'],
    ['h3', '- Update the amount and close date']
  ];
  var pAt = finder(pN, 'sales-pipeline');
  var P_ST = [['Qualify', 10], ['Discover', 25], ['Proposal', 50], ['Negotiate', 75], ['Won', 100]];
  /* deals: company, amount (¥ thousands), stage index */
  var P_D = [['Hoshi Parts', 4000, 0], ['Sora Clinic', 3000, 1], ['Kumo Tools', 2500, 2], ['Taka Logistics', 2000, 2], ['Mori Foods', 1200, 3], ['Nami Hotels', 800, 3]];
  var P_TARGET = 4000, P_STUCK = 1, P_STUCK_DAYS = 45, P_WIN = 2;
  var pTotal = P_D.reduce(function (s, d) { return s + d[1]; }, 0);
  var pWeight = function (moved) {
    return P_D.reduce(function (s, d, k) { return s + d[1] * P_ST[k === moved ? 4 : d[2]][1] / 100; }, 0);
  };
  var pW0 = pWeight(-1), pW1 = pWeight(P_WIN);
  var pCov = (pTotal / P_TARGET).toFixed(1);
  if (pTotal !== 13500 || pW0 !== 4900 || pW1 !== 6150 || pCov !== '3.4') throw new Error('sales-pipeline: data');
  var pColX = function (s) { return 10 + s * 158; };
  var pSlot = function (k) {   /* position of deal k inside its column */
    var st = P_D[k][2], row = 0;
    for (var j = 0; j < k; j++) if (P_D[j][2] === st) row++;
    return [pColX(st) + 8, 96 + row * 52];
  };
  S.push({
    level: 'core', id: 'sales-pipeline', title: 'The Sales Pipeline', pillar: 'Sales', file: 'sales-pipeline.md',
    tag: 'Deals move through <b>stages</b>; amount × win chance gives a <b>weighted</b> forecast.',
    code: notes(pN),
    html:
      P_ST.map(function (s, k) {
        return I('tcrm-c-p-col' + k, pColX(k), 40, '<div class="hd">' + s[0] + '</div><div class="tcrm-c-prob">' + s[1] + '%</div>',
          { w: 148, h: 248, cls: 'tcrm-c-col ' + (k === 4 ? 'green' : 'gray') + ' hidden' });
      }).join('') +
      P_D.map(function (d, k) {
        var p = pSlot(k);
        return I('tcrm-c-p-d' + k, p[0], p[1], '<b>' + d[0] + '</b><span>' + M(d[1]) + '</span>', { w: 132, cls: 'tcrm-c-deal blue hidden' });
      }).join('') +
      I('tcrm-c-p-s0', 10, 302, '<div class="hd">pipeline</div><b class="tcrm-c-big" id="tcrm-c-p-v0">—</b>', { w: 250, cls: 'card gray hidden' }) +
      I('tcrm-c-p-s1', 275, 302, '<div class="hd">weighted forecast</div><b class="tcrm-c-big" id="tcrm-c-p-v1">—</b>', { w: 250, cls: 'card purple hidden' }) +
      I('tcrm-c-p-s2', 540, 302, '<div class="hd">coverage of target</div><b class="tcrm-c-big" id="tcrm-c-p-v2">—</b><div class="tcrm-c-sub">' + f('target {t}', { t: M(P_TARGET) }) + '</div>', { w: 250, cls: 'card amber hidden' }) +
      I('tcrm-c-p-flag', 176, 148, f('⚠ {d} days, no activity', { d: P_STUCK_DAYS }), { w: 132, cls: 'tcrm-c-flag hidden' }) +
      moral('tcrm-c-p-moral', 'Weigh every deal by its chance, and keep the data fresh'),
    steps: [
      { line: pAt('t', 't1', 's'), say: 'A <b>pipeline</b> shows every open deal, grouped by how far it has come.', run: function (a) {
        a.show('tcrm-c-p-col0 tcrm-c-p-col1 tcrm-c-p-col2 tcrm-c-p-col3 tcrm-c-p-col4');
        a.hide('tcrm-c-p-d0 tcrm-c-p-d1 tcrm-c-p-d2 tcrm-c-p-d3 tcrm-c-p-d4 tcrm-c-p-d5 tcrm-c-p-s0 tcrm-c-p-s1 tcrm-c-p-s2 tcrm-c-p-flag tcrm-c-p-moral');
      }, wait: 3000 },
      { line: pAt('s1', 's2'), say: 'Each stage has a <b>win chance</b> based on past deals: 10% at Qualify, up to 75% at Negotiate.', run: function (a) {
        a.flash('tcrm-c-p-col0 tcrm-c-p-col1 tcrm-c-p-col2 tcrm-c-p-col3');
        P_D.forEach(function (d, k) { a.later(180 * k, function () { a.show('tcrm-c-p-d' + k); }); });
      }, wait: 3600 },
      { line: pAt('n', 'n1'), say: f('Add up every amount and the pipeline is <b>{v}</b>. But not every deal will close.', { v: M(pTotal) }), run: function (a) {
        a.show('tcrm-c-p-s0'); a.set('tcrm-c-p-v0', M(pTotal));
      }, wait: 3400 },
      { line: pAt('n2'), say: f('Multiply each amount by its stage chance and add up: the <b>weighted forecast</b> is {v}.', { v: M(pW0) }), run: function (a) {
        a.show('tcrm-c-p-s1'); a.set('tcrm-c-p-v1', M(pW0));
        a.flash('tcrm-c-p-d0 tcrm-c-p-d1 tcrm-c-p-d2 tcrm-c-p-d3 tcrm-c-p-d4 tcrm-c-p-d5');
      }, wait: 3800 },
      { line: pAt('c', 'c1', 'c2'), say: f('The quarter target is {t}. {p} ÷ {t} = <b>{c}×</b> coverage, above the common 3× rule of thumb.', { t: M(P_TARGET), p: M(pTotal), c: pCov }), run: function (a) {
        a.show('tcrm-c-p-s2'); a.set('tcrm-c-p-v2', pCov + '×');
      }, wait: 3800 },
      { line: pAt('h', 'h1'), say: f('{c} has had <b>no activity for {d} days</b>. A stuck deal makes the forecast look better than it is.', { c: P_D[P_STUCK][0], d: P_STUCK_DAYS }), run: function (a) {
        a.show('tcrm-c-p-flag'); tone(a, 'tcrm-c-p-d' + P_STUCK, 'red');
      }, wait: 3600 },
      { line: pAt('h2'), say: f('{c} signs. Its deal moves to <b>Won</b>, at 100%, only because the order is signed.', { c: P_D[P_WIN][0] }), run: function (a) {
        a.move('tcrm-c-p-d' + P_WIN, pColX(4) + 8, 96); tone(a, 'tcrm-c-p-d' + P_WIN, 'green');
      }, wait: 3400 },
      { line: pAt('n2'), say: f('The weighted forecast rises from {a} to <b>{b}</b>: the {c} amount now counts in full.', { a: M(pW0), b: M(pW1), c: P_D[P_WIN][0] }), run: function (a) {
        a.set('tcrm-c-p-v1', M(pW1));
      }, wait: 3400 },
      { line: pAt('h3'), say: 'A pipeline is only as good as its data: <b>update amounts, stages and dates</b> after every customer contact.', run: function (a) {
        a.flash('tcrm-c-p-flag');
      }, wait: 3200 },
      { say: 'Weigh every deal by its <b>chance</b>, and keep the data fresh.', run: function (a) { a.show('tcrm-c-p-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 4. The Customer Journey ======================= */
  var jN = [
    ['t', '# The Customer Journey'],
    ['t1', 'Every step from first look to fan'],
    ['', ''],
    ['s', '# Five stages'],
    ['s1', '- Awareness: they hear of you'],
    ['s2', '- Consideration: they compare'],
    ['s3', '- Purchase: they sign'],
    ['s4', '- Onboarding: they start using it'],
    ['s5', '- Loyalty: they renew and refer'],
    ['', ''],
    ['o', '# Touchpoints and owners'],
    ['o1', '- Marketing: ads, web, events'],
    ['o2', '- Sales: demo, quote, contract'],
    ['o3', '- Service: setup, help, renewal'],
    ['', ''],
    ['f', '# Measure each step'],
    ['f1', '- Conversion = next stage / this stage'],
    ['f2', '- Find the step where most people drop'],
    ['', ''],
    ['m', '# Moments of truth'],
    ['m1', '- A bad onboarding undoes a good sale']
  ];
  var jAt = finder(jN, 'customer-journey');
  var J_ST = ['Awareness', 'Consideration', 'Purchase', 'Onboarding', 'Loyalty'];
  var J_TP = ['Ad, website', 'Demo, quote', 'Contract', 'Setup, training', 'Renewal, referral'];
  var J_OWN = [['Marketing', 'purple'], ['Sales', 'green'], ['Sales', 'green'], ['Service', 'amber'], ['Service', 'amber']];
  var J_REC = ['Campaign response', 'Lead → opportunity', 'Won deal', 'Onboarding case', 'Renewal deal'];
  /* people reaching each stage this year */
  var J_N = [2000, 160, 40, 12, 9];
  var J_N2 = 11;   /* loyal customers after the onboarding fix */
  var jRate = function (k, n) { return pc((n === undefined ? J_N[k + 1] : n) / J_N[k] * 100); };
  if (jRate(0) !== '8%' || jRate(1) !== '25%' || jRate(2) !== '30%' || jRate(3) !== '75%' || jRate(3, J_N2) !== '92%') throw new Error('customer-journey: data');
  var jX = function (k) { return 10 + k * 158; };
  S.push({
    level: 'core', id: 'customer-journey', title: 'The Customer Journey', pillar: 'Journey', file: 'customer-journey.md',
    tag: 'Map each <b>stage</b> a customer goes through, who owns it, and where people <b>drop out</b>.',
    code: notes(jN),
    html:
      svg(J_ST.slice(0, 4).map(function (s, k) { return wire('tcrm-c-j-w' + k, 'M' + (jX(k) + 148) + ' 70 L' + (jX(k + 1)) + ' 70'); }).join('')) +
      J_ST.map(function (s, k) {
        return I('tcrm-c-j-s' + k, jX(k), 46, '<b>' + s + '</b>', { w: 148, cls: 'card gray tcrm-c-stg hidden' }) +
          I('tcrm-c-j-tp' + k, jX(k), 104, '<div class="tcrm-c-sub">' + J_TP[k] + '</div><span class="chip ' + J_OWN[k][1] + '">' + J_OWN[k][0] + '</span>', { w: 148, cls: 'tcrm-c-tp hidden' }) +
          I('tcrm-c-j-r' + k, jX(k), 176, '<span>CRM</span> ' + J_REC[k], { w: 148, cls: 'tcrm-c-rec hidden' }) +
          I('tcrm-c-j-n' + k, jX(k), 232, '<div class="tcrm-c-fun"><i id="tcrm-c-j-b' + k + '"></i></div><b id="tcrm-c-j-v' + k + '">' + J_N[k].toLocaleString('en-US') + '</b>', { w: 148, cls: 'tcrm-c-num hidden' }) +
          (k < 4 ? I('tcrm-c-j-c' + k, jX(k) + 104, 282, '<span id="tcrm-c-j-cv' + k + '">' + jRate(k) + '</span>', { w: 96, cls: 'tcrm-c-conv gray hidden' }) : '');
      }).join('') +
      I('tcrm-c-j-dot', jX(0) + 66, 20, '●', { w: 18, cls: 'tcrm-c-dot hidden' }) +
      I('tcrm-c-j-pain', 330, 332, '<b>Pain point:</b> setup took 6 weeks', { w: 300, cls: 'card red hidden' }) +
      moral('tcrm-c-j-moral', 'Know every step, its owner and where people drop out'),
    steps: [
      { line: jAt('t', 't1', 's'), say: 'The <b>customer journey</b> is every step a customer takes, from first hearing of you to recommending you.', run: function (a) {
        a.show('tcrm-c-j-s0 tcrm-c-j-s1 tcrm-c-j-s2 tcrm-c-j-s3 tcrm-c-j-s4 tcrm-c-j-dot'); a.draw('tcrm-c-j-w0 tcrm-c-j-w1 tcrm-c-j-w2 tcrm-c-j-w3');
        a.move('tcrm-c-j-dot', jX(0) + 66, 20);
        a.hide('tcrm-c-j-tp0 tcrm-c-j-tp1 tcrm-c-j-tp2 tcrm-c-j-tp3 tcrm-c-j-tp4 tcrm-c-j-r0 tcrm-c-j-r1 tcrm-c-j-r2 tcrm-c-j-r3 tcrm-c-j-r4');
        a.hide('tcrm-c-j-n0 tcrm-c-j-n1 tcrm-c-j-n2 tcrm-c-j-n3 tcrm-c-j-n4 tcrm-c-j-c0 tcrm-c-j-c1 tcrm-c-j-c2 tcrm-c-j-c3 tcrm-c-j-pain tcrm-c-j-moral');
      }, wait: 3200 },
      { line: jAt('s1', 's2', 's3', 's4', 's5'), say: 'One buyer moves through <b>awareness, consideration, purchase, onboarding and loyalty</b>.', run: function (a) {
        [1, 2, 3, 4].forEach(function (k) { a.later(450 * k, function () { a.move('tcrm-c-j-dot', jX(k) + 66, 20); a.flash('tcrm-c-j-s' + k); }); });
      }, wait: 3800 },
      { line: jAt('o', 'o1', 'o2', 'o3'), say: 'Each stage has <b>touchpoints</b> (an ad, a demo, a setup call) and a team that <b>owns</b> it.', run: function (a) {
        a.show('tcrm-c-j-tp0 tcrm-c-j-tp1 tcrm-c-j-tp2 tcrm-c-j-tp3 tcrm-c-j-tp4');
      }, wait: 3600 },
      { line: jAt('t1'), say: 'The CRM records every stage: a campaign response, then a lead and an opportunity, a won deal, an onboarding case, a <b>renewal</b>.', run: function (a) {
        a.show('tcrm-c-j-r0 tcrm-c-j-r1 tcrm-c-j-r2 tcrm-c-j-r3 tcrm-c-j-r4');
      }, wait: 3800 },
      { line: jAt('f'), say: f('Count the people at each stage this year: {a} saw an ad, and <b>{b}</b> stayed loyal.', { a: J_N[0].toLocaleString('en-US'), b: J_N[4] }), run: function (a) {
        a.show('tcrm-c-j-n0 tcrm-c-j-n1 tcrm-c-j-n2 tcrm-c-j-n3 tcrm-c-j-n4');
        J_N.forEach(function (n, k) { a.css('tcrm-c-j-b' + k, 'width', Math.max(4, Math.round(Math.sqrt(n / J_N[0]) * 100)) + '%'); });
        a.text('tcrm-c-j-v4', String(J_N[4]));
      }, wait: 3600 },
      { line: jAt('f1'), say: f('<b>Conversion</b> = next stage ÷ this stage. Only {r} of new customers stay on after onboarding.', { r: jRate(3) }), run: function (a) {
        a.show('tcrm-c-j-c0 tcrm-c-j-c1 tcrm-c-j-c2 tcrm-c-j-c3'); a.text('tcrm-c-j-cv3', jRate(3));
        tone(a, 'tcrm-c-j-c3', 'red');
      }, wait: 3600 },
      { line: jAt('f2', 'm', 'm1'), say: 'The drop is at <b>onboarding</b>: setup took six weeks. A bad start undoes a good sale.', run: function (a) {
        a.show('tcrm-c-j-pain'); tone(a, 'tcrm-c-j-s3', 'red'); a.flash('tcrm-c-j-s3');
      }, wait: 3600 },
      { line: jAt('o3'), say: f('Service adds a two-week setup plan. Next year {n} of {t} stay: <b>{r}</b> instead of {o}.', { n: J_N2, t: J_N[3], r: jRate(3, J_N2), o: jRate(3) }), run: function (a) {
        a.hide('tcrm-c-j-pain'); tone(a, 'tcrm-c-j-s3', 'green'); tone(a, 'tcrm-c-j-c3', 'green');
        a.set('tcrm-c-j-cv3', jRate(3, J_N2)); a.set('tcrm-c-j-v4', String(J_N2));
        a.css('tcrm-c-j-b4', 'width', Math.max(4, Math.round(Math.sqrt(J_N2 / J_N[0]) * 100)) + '%');
      }, wait: 3800 },
      { say: 'Know every step, its <b>owner</b> and where people <b>drop out</b>.', run: function (a) { a.show('tcrm-c-j-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'what-is-crm': {
      facts: [
        ['CRM', 'Customer Relationship Management: the practice, and the software, of keeping one shared view of every customer'],
        ['Record', 'One entry for a company or person, with fields (name, phone) and a history of activities'],
        ['Operational CRM', 'Runs daily work: sales deals, marketing campaigns, service tickets'],
        ['Analytical CRM', 'Uses the data for reports and insight: who buys, who leaves, what works'],
        ['SaaS CRM', 'Rented in the cloud by user per month, e.g. Salesforce, HubSpot, Microsoft Dynamics 365, Zoho'],
        ['顧客管理 (kokyaku kanri)', 'The everyday Japanese term for customer management; CRM is also used as is']
      ],
      pitfalls: [
        'Buying the software and expecting it to fix messy processes on its own.',
        'Letting each team keep its own spreadsheet “just for now”: the shared view breaks at once.',
        'Logging nothing after calls, so the history is empty when it is needed.',
        'Tracking dozens of fields no one fills in; start with the few that people really use.'
      ],
      uses: [
        'A service agent sees past orders and open tickets before saying hello.',
        'A sales manager reviews every open deal in one meeting, from one screen.',
        'Marketing sends a renewal offer only to customers whose contract ends next quarter.'
      ],
      interview: [
        { q: 'What problem does a CRM solve?', a: 'Customer facts scattered across people and tools. A CRM keeps one shared, up-to-date record per customer, so every team sees the same history and customers do not have to repeat themselves.' },
        { q: 'Why do CRM projects fail even with good software?', a: 'Low adoption and poor data: people keep their own sheets, records are not updated, and the process was never agreed. Success needs a clear process, simple screens, training and leaders who use the data.' }
      ]
    },
    'crm-records': {
      facts: [
        ['Lead', 'A possible buyer not yet checked (qualified); often from a form, event or list'],
        ['Account', 'The company (or household) you sell to; parent of contacts, deals and cases'],
        ['Contact', 'A person, usually linked to an account; one account has many contacts'],
        ['Opportunity', 'A possible sale with an amount, stage and expected close date'],
        ['Conversion', 'Turning a qualified lead into an account, contact and (often) an opportunity'],
        ['BANT', 'A classic qualification check: Budget, Authority, Need, Timing']
      ],
      pitfalls: [
        'Creating a new account for every lead, so one company appears five times.',
        'Converting leads that were never qualified, which fills the pipeline with false deals.',
        'Linking every contact to the deal but not saying who actually decides.',
        'Logging activities only in personal email, where no one else can see them.'
      ],
      uses: [
        'Trade-show business cards are imported as leads and checked within two days.',
        'An account page shows all contacts, open deals and support cases at a glance.',
        'Managers see which opportunities have no activity logged in the last 30 days.'
      ],
      interview: [
        { q: 'What is the difference between a lead and a contact?', a: 'A lead is an unqualified prospect kept apart from your customer data. Once qualified and converted, the person becomes a contact linked to an account, usually with an opportunity.' },
        { q: 'Why separate the account from the opportunity?', a: 'An account lives for years; an opportunity is one possible sale. One account can have many opportunities over time, won or lost, and the history stays on the account.' }
      ]
    },
    'sales-pipeline': {
      facts: [
        ['Pipeline', 'All open opportunities, grouped by stage'],
        ['Stage probability', 'The share of deals at that stage that usually win, from your own history'],
        ['Weighted pipeline', 'Sum of amount × probability; a simple forecast'],
        ['Pipeline coverage', 'Pipeline ÷ target; around 3× is a common rule of thumb, but depends on your win rate'],
        ['Win rate', 'Won deals ÷ (won + lost) deals in a period'],
        ['Sales cycle', 'Average time from opportunity created to won']
      ],
      pitfalls: [
        'Moving deals forward on hope rather than evidence, such as a signed order or agreed proposal.',
        'Keeping dead deals open, which inflates the pipeline and the forecast.',
        'Using made-up stage probabilities instead of your own past win rates.',
        'Close dates that never change: every deal “closes this month”.'
      ],
      uses: [
        'A weekly pipeline review that focuses on deals with no recent activity.',
        'Quarter forecasts built from weighted pipeline plus the sales manager’s judgement.',
        'Spotting a stage where many deals stall, then fixing that step (e.g. slow quotes).'
      ],
      interview: [
        { q: 'A pipeline holds ¥10M at 50% and ¥4M at 25%. What is the weighted value?', a: '¥10M × 0.5 + ¥4M × 0.25 = ¥5M + ¥1M = ¥6M.' },
        { q: 'Coverage is 4× but the team still misses target. Why might that be?', a: 'The pipeline may be inflated with stale or unqualified deals, the win rate may be lower than assumed, or close dates are unrealistic. Clean the pipeline and use your real win rate.' }
      ]
    },
    'customer-journey': {
      facts: [
        ['Customer journey', 'The stages a customer goes through, from awareness to loyalty'],
        ['Touchpoint', 'Any contact between the customer and you: ad, website, call, invoice'],
        ['Journey map', 'A picture of stages, touchpoints, owners, feelings and pain points'],
        ['Conversion rate', 'People who reach the next stage ÷ people at this stage'],
        ['Moment of truth', 'A touchpoint that shapes the customer’s view strongly, e.g. the first problem'],
        ['Funnel', 'The narrowing count of people from first contact to purchase']
      ],
      pitfalls: [
        'Mapping only the sales stages and forgetting onboarding and renewal.',
        'Drawing the journey from inside the company instead of from what customers say.',
        'Measuring each team on its own stage, so no one owns the hand-offs.',
        'Fixing the biggest number (ads) when the real drop is later in the journey.'
      ],
      uses: [
        'Marketing and service agree who calls a new customer in the first week.',
        'A dashboard shows conversion between each stage, month by month.',
        'Interviews with lost customers point to a confusing step in onboarding.'
      ],
      interview: [
        { q: 'How would you find the weakest step in a customer journey?', a: 'Count customers at each stage, compute the conversion to the next stage, and look for the biggest drop. Then talk to customers at that step to learn why.' },
        { q: 'Why does onboarding matter so much in B2B?', a: 'Customers judge the purchase by the first weeks of use. A slow or confusing start leads to low usage and lost renewals, even after a great sale.' }
      ]
    }
  });
})();
