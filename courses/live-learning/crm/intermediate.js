/* CRM & Customer Service track — Intermediate (level 'mid'): service desks and tickets, SLAs, contact
 * centres (IVR, queues, AHT, FCR) and omnichannel support. Stage is 800 x 450 px. Notes panel; steps find
 * their note lines by a fixed KEY. Every number on stage is computed from the data at the top of each
 * lesson, with a check that throws if it drifts. Every step sets its own end state.
 * All companies, people and figures are fictional. Every class and id starts with tcrm-m- (intermediate.css). */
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

  var S = [];

  /* ======================= 5. Service Desks & Tickets ======================= */
  var tN = [
    ['t', '# Service Desks & Tickets'],
    ['t1', 'Every request becomes one ticket'],
    ['', ''],
    ['f', '# A ticket holds'],
    ['f1', '- Requester (linked to the CRM account)'],
    ['f2', '- Subject, channel, priority'],
    ['f3', '- Group, assignee, status, history'],
    ['', ''],
    ['p', '# Priority = impact x urgency'],
    ['p1', '- Impact: how many are affected'],
    ['p2', '- Urgency: how fast it hurts'],
    ['', ''],
    ['l', '# Lifecycle'],
    ['l1', '- New -> Open -> Pending -> Solved'],
    ['l2', '  -> Closed'],
    ['l3', '- Pending = waiting for the customer'],
    ['', ''],
    ['e', '# Escalation'],
    ['e1', '- Functional: to a more expert tier'],
    ['e2', '- Hierarchical: to a manager']
  ];
  var tAt = finder(tN, 'tickets');
  var T_ST = ['New', 'Open', 'Pending', 'Solved', 'Closed'];
  var T_IMP = ['High', 'Medium', 'Low'], T_URG = ['High', 'Medium', 'Low'];
  var T_P = [[1, 2, 3], [2, 3, 4], [3, 4, 5]];
  var T_HIT = [1, 0];   /* impact Medium (one site), urgency High (orders stopped) */
  var T_PRI = T_P[T_HIT[0]][T_HIT[1]];
  var T_AUTO = 3;       /* days before a solved ticket closes */
  if (T_PRI !== 2 || T_ST.length !== 5) throw new Error('tickets: data');
  var tStX = function (k) { return 20 + k * 154; };
  S.push({
    level: 'mid', id: 'tickets', title: 'Service Desks & Tickets', pillar: 'Service', file: 'tickets.md',
    tag: 'Each request becomes a <b>ticket</b> with a priority, an owner and a <b>status</b> that moves to closed.',
    code: notes(tN),
    html:
      svg(T_ST.slice(0, 4).map(function (s, k) { return wire('tcrm-m-t-w' + k, 'M' + (tStX(k) + 132) + ' 58 L' + (tStX(k + 1) - 2) + ' 58'); }).join('')) +
      T_ST.map(function (s, k) { return I('tcrm-m-t-s' + k, tStX(k), 38, s, { w: 130, cls: 'tcrm-m-st gray hidden' }); }).join('') +
      I('tcrm-m-t-cust', 20, 110, '<div class="hd">email in</div><b>Ms. Mori · Hoshi Parts</b><div class="tcrm-m-sub">“Our 40 scanners stopped syncing. Orders are stuck.”</div>', { w: 220, cls: 'card amber hidden' }) +
      I('tcrm-m-t-tk', 270, 100, '<div class="hd">ticket #4821</div>' +
        '<div class="field"><i>requester</i><b>Ms. Mori</b></div>' +
        '<div class="field"><i>account</i><b>Hoshi Parts</b></div>' +
        '<div class="field"><i>channel</i><b>Email</b></div>' +
        '<div class="field"><i>priority</i><b id="tcrm-m-t-pri">—</b></div>' +
        '<div class="field"><i>group</i><b id="tcrm-m-t-grp">—</b></div>' +
        '<div class="field"><i>status</i><b id="tcrm-m-t-stv">New</b></div>', { w: 250, cls: 'card blue hidden' }) +
      I('tcrm-m-t-mx', 550, 100, '<div class="hd">impact × urgency</div><table class="tcrm-m-mx"><tr><th></th>' +
        T_URG.map(function (u) { return '<th>' + u + '</th>'; }).join('') + '</tr>' +
        T_IMP.map(function (im, r) {
          return '<tr><th>' + im + '</th>' + T_P[r].map(function (p, c) { return '<td id="tcrm-m-t-m' + r + c + '">P' + p + '</td>'; }).join('') + '</tr>';
        }).join('') + '</table><div class="tcrm-m-sub">rows: impact · columns: urgency</div>', { w: 230, cls: 'card gray hidden' }) +
      I('tcrm-m-t-tiers', 550, 100, '<div class="hd">escalation</div>' +
        '<div class="tcrm-m-tier" id="tcrm-m-t-t1">Tier 1 · service desk</div><div class="tcrm-m-tier" id="tcrm-m-t-t2">Tier 2 · device experts</div>' +
        '<div class="tcrm-m-tier" id="tcrm-m-t-t3">Manager · if P1 or SLA at risk</div>', { w: 230, cls: 'card purple hidden' }) +
      I('tcrm-m-t-note', 20, 290, '<b>Ben:</b> “Please send the sync log.”', { w: 220, cls: 'card gray hidden' }) +
      moral('tcrm-m-t-moral', 'One ticket per request, with an owner and a clear status'),
    steps: [
      { line: tAt('t', 't1'), say: 'Ms. Mori emails the service desk. Her request becomes <b>one ticket</b>, so nothing gets lost in an inbox.', run: function (a) {
        a.show('tcrm-m-t-s0 tcrm-m-t-s1 tcrm-m-t-s2 tcrm-m-t-s3 tcrm-m-t-s4 tcrm-m-t-cust tcrm-m-t-tk');
        a.draw('tcrm-m-t-w0 tcrm-m-t-w1 tcrm-m-t-w2 tcrm-m-t-w3');
        a.hide('tcrm-m-t-mx tcrm-m-t-tiers tcrm-m-t-note tcrm-m-t-moral');
        T_ST.forEach(function (s, k) { tone(a, 'tcrm-m-t-s' + k, k === 0 ? 'blue' : 'gray'); });
        a.text('tcrm-m-t-pri tcrm-m-t-grp', '—'); a.text('tcrm-m-t-stv', T_ST[0]);
        a.send('tcrm-m-t-cust', 'tcrm-m-t-tk', '✉');
      }, wait: 3400 },
      { line: tAt('f', 'f1', 'f2', 'f3'), say: 'The ticket links to the <b>CRM account</b>, so the agent sees Hoshi Parts’ contract and past issues.', run: function (a) {
        a.flash('tcrm-m-t-tk');
      }, wait: 3200 },
      { line: tAt('p', 'p1', 'p2'), say: f('Priority = <b>impact × urgency</b>. One site is affected (medium) but orders are stuck (high): <b>P{p}</b>.', { p: T_PRI }), run: function (a) {
        a.show('tcrm-m-t-mx'); a.hide('tcrm-m-t-tiers');
        a.add('tcrm-m-t-m' + T_HIT[0] + T_HIT[1], 'tcrm-m-hit'); a.set('tcrm-m-t-pri', 'P' + T_PRI);
      }, wait: 3800 },
      { line: tAt('f3', 'l', 'l1'), say: 'It is routed to the <b>Devices</b> group and Ben takes it. The status moves to <b>Open</b>.', run: function (a) {
        a.set('tcrm-m-t-grp', 'Devices · Ben'); a.set('tcrm-m-t-stv', T_ST[1]);
        tone(a, 'tcrm-m-t-s0', 'gray'); tone(a, 'tcrm-m-t-s1', 'blue');
      }, wait: 3400 },
      { line: tAt('l3'), say: 'Ben needs the sync log, so the ticket is <b>Pending</b>: the ball is in the customer’s court.', run: function (a) {
        a.show('tcrm-m-t-note'); a.set('tcrm-m-t-stv', T_ST[2]);
        tone(a, 'tcrm-m-t-s1', 'gray'); tone(a, 'tcrm-m-t-s2', 'amber');
        a.send('tcrm-m-t-tk', 'tcrm-m-t-cust', '?');
      }, wait: 3400 },
      { line: tAt('l1'), say: 'Ms. Mori replies with the log. The ticket goes <b>back to Open</b> on its own.', run: function (a) {
        a.hide('tcrm-m-t-note'); a.set('tcrm-m-t-stv', T_ST[1]);
        tone(a, 'tcrm-m-t-s2', 'gray'); tone(a, 'tcrm-m-t-s1', 'blue');
        a.send('tcrm-m-t-cust', 'tcrm-m-t-tk', '📄');
      }, wait: 3200 },
      { line: tAt('e', 'e1', 'e2'), say: 'The log shows a firmware bug. Ben <b>escalates</b> to the tier-2 device experts; a manager would join only for a P1.', run: function (a) {
        a.hide('tcrm-m-t-mx'); a.show('tcrm-m-t-tiers');
        a.add('tcrm-m-t-t1', 'tcrm-m-done'); a.add('tcrm-m-t-t2', 'tcrm-m-now');
        a.set('tcrm-m-t-grp', 'Tier 2 · Devices');
      }, wait: 3800 },
      { line: tAt('l1', 'l2'), say: f('Tier 2 pushes a fix and Ms. Mori confirms. <b>Solved</b>; it closes after {d} days if she does not reopen it.', { d: T_AUTO }), run: function (a) {
        a.set('tcrm-m-t-stv', T_ST[3]); tone(a, 'tcrm-m-t-s1', 'gray'); tone(a, 'tcrm-m-t-s3', 'green');
        tone(a, 'tcrm-m-t-cust', 'green');
        a.later(1500, function () { a.set('tcrm-m-t-stv', T_ST[4]); tone(a, 'tcrm-m-t-s4', 'green'); });
      }, wait: 3800 },
      { say: 'One ticket per request, with an <b>owner</b> and a clear <b>status</b>.', run: function (a) { a.show('tcrm-m-t-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 6. SLAs ======================= */
  var sN = [
    ['t', '# Service Level Agreements'],
    ['t1', 'A promise: how fast we answer and fix'],
    ['', ''],
    ['g', '# Targets by priority'],
    ['g1', '- P1: respond 15 min, resolve 4 h'],
    ['g2', '- P2: respond 1 h, resolve 8 h'],
    ['g3', '- P3: respond 4 h, resolve 3 days'],
    ['', ''],
    ['b', '# Business hours'],
    ['b1', '- Clock runs Mon-Fri 9:00-18:00'],
    ['b2', '- Pending pauses the clock'],
    ['', ''],
    ['w', '# Warn before you breach'],
    ['w1', '- At risk at 75% of the time used'],
    ['', ''],
    ['m', '# Report the month'],
    ['m1', '- % met = met / all tickets'],
    ['m2', '- OLA: internal teams’ own targets']
  ];
  var sAt = finder(sN, 'slas');
  /* times are business-hour offsets on a 2-day axis: 0 = Mon 9:00, 9 = Tue 9:00, 18 = Tue 18:00 */
  var SL_C = 7, SL_RESP = 1, SL_FIRST = 7 + 40 / 60, SL_RES = 8, SL_P0 = 10, SL_P1 = 12, SL_DONE = 16.5, SL_RISK = 0.75;
  var SL_DUE0 = SL_C + SL_RES, SL_DUE = SL_DUE0 + (SL_P1 - SL_P0), SL_AT = SL_C + SL_RES * SL_RISK + (SL_P1 - SL_P0);
  var SL_USED = SL_DONE - SL_C - (SL_P1 - SL_P0);
  var SL_N = 40, SL_MET = 34, SL_GOAL = 90;
  if (SL_DUE0 !== 15 || SL_DUE !== 17 || SL_AT !== 15 || SL_USED !== 7.5 || !(SL_FIRST - SL_C <= SL_RESP) || pc(SL_MET / SL_N * 100) !== '85%') throw new Error('slas: data');
  var slX = function (t) { return 40 + t * 40; };
  var slT = function (t) {
    var d = t < 9 ? 'Mon' : 'Tue', h = 9 + (t < 9 ? t : t - 9), hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return d + ' ' + hh + ':' + (mm < 10 ? '0' : '') + mm;
  };
  S.push({
    level: 'mid', id: 'slas', title: 'Service Level Agreements', pillar: 'Service', file: 'slas.md',
    tag: 'An <b>SLA</b> sets response and resolution targets; the clock counts <b>business hours</b> and pauses while pending.',
    code: notes(sN),
    html:
      I('tcrm-m-s-tbl', 20, 30, '<div class="hd">targets</div><table class="tcrm-m-tbl"><tr><th></th><th>respond</th><th>resolve</th></tr>' +
        '<tr id="tcrm-m-s-r1"><th>P1</th><td>15 min</td><td>4 h</td></tr><tr id="tcrm-m-s-r2"><th>P2</th><td>1 h</td><td>8 h</td></tr>' +
        '<tr id="tcrm-m-s-r3"><th>P3</th><td>4 h</td><td>3 days</td></tr></table>', { w: 260, cls: 'card gray hidden' }) +
      I('tcrm-m-s-tk', 300, 30, '<div class="hd">ticket #5107 · P2</div><div class="field"><i>first reply</i><b id="tcrm-m-s-v0">—</b></div><div class="field"><i>due</i><b id="tcrm-m-s-v1">—</b></div><div class="field"><i>result</i><b id="tcrm-m-s-v2">—</b></div>', { w: 240, cls: 'card blue hidden' }) +
      I('tcrm-m-s-mon', 570, 30, '<div class="hd">this month · P2</div><b class="tcrm-m-big" id="tcrm-m-s-pct">—</b><div class="tcrm-m-sub" id="tcrm-m-s-pcs">—</div>', { w: 210, cls: 'card gray hidden' }) +
      I('tcrm-m-s-axis', 40, 230, '<div class="tcrm-m-day">Mon 9:00–18:00</div><div class="tcrm-m-day">Tue 9:00–18:00</div>', { w: 720, cls: 'tcrm-m-axis hidden' }) +
      I('tcrm-m-s-night', slX(9) - 14, 222, 'Night', { w: 28, cls: 'tcrm-m-night hidden' }) +
      I('tcrm-m-s-pause', slX(SL_P0), 226, 'Paused', { w: (SL_P1 - SL_P0) * 40, cls: 'tcrm-m-pause hidden' }) +
      I('tcrm-m-s-run', slX(SL_C), 232, '', { w: 0, cls: 'tcrm-m-run hidden' }) +
      I('tcrm-m-s-mc', slX(SL_C) - 50, 270, '▲ ' + slT(SL_C) + '<br>created', { w: 100, cls: 'tcrm-m-mk blue hidden' }) +
      I('tcrm-m-s-mf', slX(SL_FIRST) - 50, 186, f('first reply<br>{t} ▼', { t: slT(SL_FIRST) }), { w: 100, cls: 'tcrm-m-mk green hidden' }) +
      I('tcrm-m-s-md', slX(SL_DUE0) - 50, 270, '▲ ' + slT(SL_DUE0) + '<br>due', { w: 100, cls: 'tcrm-m-mk amber hidden' }) +
      I('tcrm-m-s-mr', slX(SL_AT) - 50, 316, f('▲ {t}<br>at risk', { t: slT(SL_AT) }), { w: 100, cls: 'tcrm-m-mk red hidden' }) +
      I('tcrm-m-s-ms', slX(SL_DONE) - 70, 186, f('solved<br>{t} ▼', { t: slT(SL_DONE) }), { w: 100, cls: 'tcrm-m-mk green hidden' }) +
      I('tcrm-m-s-ola', 20, 330, '<b>OLA</b> · Tier 2 agrees to answer the desk within 2 h, so the desk can keep its SLA', { w: 520, cls: 'card purple hidden' }) +
      moral('tcrm-m-s-moral', 'Clear targets, a fair clock and early warnings'),
    steps: [
      { line: sAt('t', 't1', 'g', 'g1', 'g2', 'g3'), say: 'An <b>SLA</b> (service level agreement) promises how fast you <b>respond</b> and <b>resolve</b>, by priority.', run: function (a) {
        a.show('tcrm-m-s-tbl'); a.rm('tcrm-m-s-r2', 'tcrm-m-hl');
        a.hide('tcrm-m-s-tk tcrm-m-s-mon tcrm-m-s-axis tcrm-m-s-night tcrm-m-s-pause tcrm-m-s-run tcrm-m-s-mc tcrm-m-s-mf tcrm-m-s-md tcrm-m-s-mr tcrm-m-s-ms tcrm-m-s-ola tcrm-m-s-moral');
      }, wait: 3400 },
      { line: sAt('b', 'b1'), say: 'The clock counts only <b>business hours</b>. Nights and weekends do not use up the target.', run: function (a) {
        a.show('tcrm-m-s-axis tcrm-m-s-night'); a.flash('tcrm-m-s-night');
      }, wait: 3200 },
      { line: sAt('g2'), say: f('A P2 ticket arrives {c}. Response target 1 h: Ben replies at {r}, <b>40 minutes</b> later. Met.', { c: slT(SL_C), r: slT(SL_FIRST) }), run: function (a) {
        a.add('tcrm-m-s-r2', 'tcrm-m-hl'); a.show('tcrm-m-s-tk tcrm-m-s-mc tcrm-m-s-mf tcrm-m-s-run');
        a.css('tcrm-m-s-run', 'width', Math.round((SL_FIRST - SL_C) * 40) + 'px');
        a.set('tcrm-m-s-v0', '40 min ✓');
      }, wait: 3600 },
      { line: sAt('g2', 'b1'), say: f('Resolve within 8 business hours: 2 h on Monday, 6 h on Tuesday. Due <b>{d}</b>, not midnight.', { d: slT(SL_DUE0) }), run: function (a) {
        a.show('tcrm-m-s-md'); a.move('tcrm-m-s-md', slX(SL_DUE0) - 50, 270); a.text('tcrm-m-s-md', '▲ ' + slT(SL_DUE0) + '<br>due');
        a.set('tcrm-m-s-v1', slT(SL_DUE0));
      }, wait: 3600 },
      { line: sAt('b2'), say: f('Tue 10:00 to 12:00 the ticket is <b>pending</b> on the customer. The clock pauses, so the due time moves to <b>{d}</b>.', { d: slT(SL_DUE) }), run: function (a) {
        a.show('tcrm-m-s-pause'); a.move('tcrm-m-s-md', slX(SL_DUE) - 50, 270); a.text('tcrm-m-s-md', '▲ ' + slT(SL_DUE) + '<br>due');
        a.set('tcrm-m-s-v1', slT(SL_DUE));
        a.css('tcrm-m-s-run', 'width', Math.round((SL_P0 - SL_C) * 40) + 'px');
      }, wait: 3800 },
      { line: sAt('w', 'w1'), say: f('At 75% of the time used ({t}) the ticket turns <b>at risk</b> and the team lead is alerted.', { t: slT(SL_AT) }), run: function (a) {
        a.show('tcrm-m-s-mr'); a.css('tcrm-m-s-run', 'width', Math.round((SL_AT - SL_C) * 40) + 'px'); a.add('tcrm-m-s-run', 'tcrm-m-warn');
        tone(a, 'tcrm-m-s-tk', 'amber');
      }, wait: 3600 },
      { line: sAt('g2'), say: f('Solved at {t}: <b>{u} business hours</b> used out of 8. The SLA is met.', { t: slT(SL_DONE), u: SL_USED }), run: function (a) {
        a.show('tcrm-m-s-ms'); a.css('tcrm-m-s-run', 'width', Math.round((SL_DONE - SL_C) * 40) + 'px'); a.rm('tcrm-m-s-run', 'tcrm-m-warn');
        tone(a, 'tcrm-m-s-tk', 'green'); a.set('tcrm-m-s-v2', f('met · {u} h', { u: SL_USED }));
      }, wait: 3600 },
      { line: sAt('m', 'm1'), say: f('Over the month {m} of {n} P2 tickets met the target: <b>{p}</b>, below the {g}% goal. Time to find out why.', { m: SL_MET, n: SL_N, p: pc(SL_MET / SL_N * 100), g: SL_GOAL }), run: function (a) {
        a.show('tcrm-m-s-mon'); tone(a, 'tcrm-m-s-mon', 'red');
        a.set('tcrm-m-s-pct', pc(SL_MET / SL_N * 100)); a.text('tcrm-m-s-pcs', f('{m} of {n} met · goal {g}%', { m: SL_MET, n: SL_N, g: SL_GOAL }));
      }, wait: 3800 },
      { line: sAt('m2'), say: 'Most misses waited on tier 2. An <b>OLA</b> (operational level agreement) gives internal teams their own targets.', run: function (a) {
        a.show('tcrm-m-s-ola'); a.flash('tcrm-m-s-ola');
      }, wait: 3600 },
      { say: 'Clear <b>targets</b>, a fair <b>clock</b> and early <b>warnings</b>.', run: function (a) { a.show('tcrm-m-s-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 7. Contact Centres ======================= */
  var cN = [
    ['t', '# Contact Centres'],
    ['t1', 'Many calls, few agents: plan the flow'],
    ['', ''],
    ['i', '# IVR (phone menu)'],
    ['i1', '- “Press 1 for orders, 2 for repairs”'],
    ['i2', '- Some callers self-serve and hang up'],
    ['', ''],
    ['q', '# Queues and routing'],
    ['q1', '- One queue per reason'],
    ['q2', '- Skills-based: right agent, right call'],
    ['', ''],
    ['k', '# Key numbers'],
    ['k1', '- AHT = talk + hold + after-call work'],
    ['k2', '- Workload = calls x AHT'],
    ['k3', '- Service level: % answered in 20 s'],
    ['k4', '- Abandon rate: hung up while waiting'],
    ['k5', '- FCR: solved on the first contact'],
    ['', ''],
    ['b', '# Balance'],
    ['b1', '- Rushing calls lowers AHT and FCR']
  ];
  var cAt = finder(cN, 'contact-centre');
  var C_CALLS = 120, C_TALK = 300, C_HOLD = 30, C_ACW = 60;   /* per hour; seconds */
  var C_AHT = C_TALK + C_HOLD + C_ACW;
  var C_WORK = C_CALLS * C_AHT / 3600;                          /* agent-hours of work per hour */
  var C_AGENTS = 17;                                            /* Erlang C result for 80/20 at 13 Erlangs */
  var C_IN20 = 96, C_ABAN = 6, C_FCR_N = 100, C_FCR_OK = 70;
  var C_Q = [['1 · Orders', 50, 'green'], ['2 · Repairs', 40, 'amber'], ['3 · Billing', 30, 'purple']];
  if (C_AHT !== 390 || C_WORK !== 13 || pc(C_IN20 / C_CALLS * 100) !== '80%' || pc(C_ABAN / C_CALLS * 100) !== '5%' ||
      pc(C_WORK / C_AGENTS * 100) !== '76%' || C_Q.reduce(function (s, q) { return s + q[1]; }, 0) !== C_CALLS) throw new Error('contact-centre: data');
  S.push({
    level: 'mid', id: 'contact-centre', title: 'Contact Centres: IVR, Queues, AHT, FCR', pillar: 'Contact centre', file: 'contact-centre.md',
    tag: 'Calls flow through an <b>IVR</b> into <b>queues</b> and to agents; AHT, service level and <b>FCR</b> tell you how well.',
    code: notes(cN),
    html:
      svg(wire('tcrm-m-c-w0', 'M130 150 L178 150') + C_Q.map(function (q, k) { return wire('tcrm-m-c-wq' + k, 'M318 150 L368 ' + (78 + k * 64)); }).join('') +
        C_Q.map(function (q, k) { return wire('tcrm-m-c-wa' + k, 'M548 ' + (78 + k * 64) + ' L598 ' + (78 + k * 64)); }).join('')) +
      I('tcrm-m-c-in', 20, 110, '<div class="hd">calls</div><b class="tcrm-m-big">' + C_CALLS + '</b><div class="tcrm-m-sub">per hour, 10:00–11:00</div>', { w: 110, cls: 'card gray hidden' }) +
      I('tcrm-m-c-ivr', 180, 96, '<div class="hd">IVR</div><div class="tcrm-m-sub">1 Orders<br>2 Repairs<br>3 Billing<br>✓ order status by phone</div>', { w: 138, cls: 'card blue hidden' }) +
      C_Q.map(function (q, k) {
        return I('tcrm-m-c-q' + k, 370, 54 + k * 64, '<b>' + q[0] + '</b><span class="tcrm-m-qd" id="tcrm-m-c-qd' + k + '"></span><em>' + q[1] + '/h</em>', { w: 178, cls: 'tcrm-m-q ' + q[2] + ' hidden' }) +
          I('tcrm-m-c-a' + k, 600, 54 + k * 64, '<b>' + ['Agents: orders', 'Agents: repairs', 'Agents: billing'][k] + '</b><span>' + ['skill: orders', 'skill: devices', 'skill: billing + Chinese'][k] + '</span>', { w: 180, cls: 'tcrm-m-ag ' + q[2] + ' hidden' });
      }).join('') +
      I('tcrm-m-c-k0', 20, 262, '<div class="hd">AHT</div><b class="tcrm-m-big" id="tcrm-m-c-v0">—</b><div class="tcrm-m-sub" id="tcrm-m-c-s0"></div>', { w: 180, cls: 'card gray hidden' }) +
      I('tcrm-m-c-k1', 214, 262, '<div class="hd">workload</div><b class="tcrm-m-big" id="tcrm-m-c-v1">—</b><div class="tcrm-m-sub" id="tcrm-m-c-s1"></div>', { w: 180, cls: 'card gray hidden' }) +
      I('tcrm-m-c-k2', 408, 262, '<div class="hd">service level</div><b class="tcrm-m-big" id="tcrm-m-c-v2">—</b><div class="tcrm-m-sub" id="tcrm-m-c-s2"></div>', { w: 180, cls: 'card gray hidden' }) +
      I('tcrm-m-c-k3', 602, 262, '<div class="hd">FCR</div><b class="tcrm-m-big" id="tcrm-m-c-v3">—</b><div class="tcrm-m-sub" id="tcrm-m-c-s3"></div>', { w: 178, cls: 'card gray hidden' }) +
      moral('tcrm-m-c-moral', 'Staff for the workload, and solve it the first time'),
    steps: [
      { line: cAt('t', 't1'), say: f('Kumo Tools’ support line gets <b>{n} calls</b> between 10:00 and 11:00. They must reach the right person fast.', { n: C_CALLS }), run: function (a) {
        a.show('tcrm-m-c-in');
        a.hide('tcrm-m-c-ivr tcrm-m-c-q0 tcrm-m-c-q1 tcrm-m-c-q2 tcrm-m-c-a0 tcrm-m-c-a1 tcrm-m-c-a2 tcrm-m-c-k0 tcrm-m-c-k1 tcrm-m-c-k2 tcrm-m-c-k3 tcrm-m-c-moral');
        a.rm('tcrm-m-c-w0 tcrm-m-c-wq0 tcrm-m-c-wq1 tcrm-m-c-wq2 tcrm-m-c-wa0 tcrm-m-c-wa1 tcrm-m-c-wa2', 'drawn');
      }, wait: 3200 },
      { line: cAt('i', 'i1', 'i2'), say: 'The <b>IVR</b> (interactive voice response) asks why they call. Some just check an order status and never need an agent.', run: function (a) {
        a.show('tcrm-m-c-ivr'); a.draw('tcrm-m-c-w0'); a.send('tcrm-m-c-in', 'tcrm-m-c-ivr', '☎');
      }, wait: 3600 },
      { line: cAt('q', 'q1'), say: 'Callers wait in <b>one queue per reason</b>: orders, repairs, billing.', run: function (a) {
        a.show('tcrm-m-c-q0 tcrm-m-c-q1 tcrm-m-c-q2'); a.draw('tcrm-m-c-wq0 tcrm-m-c-wq1 tcrm-m-c-wq2');
        [0, 1, 2].forEach(function (k) { a.text('tcrm-m-c-qd' + k, ['●●●●', '●●●', '●●'][k]); });
      }, wait: 3200 },
      { line: cAt('q2'), say: '<b>Skills-based routing</b> sends each call to an agent who has the right skill, such as devices or a language.', run: function (a) {
        a.show('tcrm-m-c-a0 tcrm-m-c-a1 tcrm-m-c-a2'); a.draw('tcrm-m-c-wa0 tcrm-m-c-wa1 tcrm-m-c-wa2');
        [0, 1, 2].forEach(function (k) { a.later(300 * k, function () { a.send('tcrm-m-c-q' + k, 'tcrm-m-c-a' + k, '☎'); }); });
      }, wait: 3600 },
      { line: cAt('k', 'k1'), say: f('<b>AHT</b> (average handle time) = talk {t} s + hold {h} s + after-call work {w} s = <b>{a} s</b>.', { t: C_TALK, h: C_HOLD, w: C_ACW, a: C_AHT }), run: function (a) {
        a.show('tcrm-m-c-k0'); a.set('tcrm-m-c-v0', C_AHT + ' s'); a.text('tcrm-m-c-s0', f('{t} + {h} + {w} s', { t: C_TALK, h: C_HOLD, w: C_ACW }));
      }, wait: 3600 },
      { line: cAt('k2'), say: f('{n} calls × {a} s = <b>{w} hours</b> of work every hour. To answer fast you need more than {w} agents: Erlang C says <b>{g}</b>.', { n: C_CALLS, a: C_AHT, w: C_WORK, g: C_AGENTS }), run: function (a) {
        a.show('tcrm-m-c-k1'); a.set('tcrm-m-c-v1', C_WORK + ' h/h'); a.text('tcrm-m-c-s1', f('{g} agents · {o} busy', { g: C_AGENTS, o: pc(C_WORK / C_AGENTS * 100) }));
      }, wait: 4000 },
      { line: cAt('k3', 'k4'), say: f('{i} of {n} calls were answered within 20 s: a <b>service level of {p}</b>. {b} callers hung up while waiting ({r}).', { i: C_IN20, n: C_CALLS, p: pc(C_IN20 / C_CALLS * 100), b: C_ABAN, r: pc(C_ABAN / C_CALLS * 100) }), run: function (a) {
        a.show('tcrm-m-c-k2'); tone(a, 'tcrm-m-c-k2', 'green'); a.set('tcrm-m-c-v2', pc(C_IN20 / C_CALLS * 100));
        a.text('tcrm-m-c-s2', f('in 20 s · abandon {r}', { r: pc(C_ABAN / C_CALLS * 100) }));
      }, wait: 4000 },
      { line: cAt('k5'), say: f('<b>FCR</b> (first contact resolution): {o} of {n} surveyed callers were helped in one go, so <b>{p}</b>. The rest call again.', { o: C_FCR_OK, n: C_FCR_N, p: pc(C_FCR_OK / C_FCR_N * 100) }), run: function (a) {
        a.show('tcrm-m-c-k3'); tone(a, 'tcrm-m-c-k3', 'amber'); a.set('tcrm-m-c-v3', pc(C_FCR_OK / C_FCR_N * 100)); a.text('tcrm-m-c-s3', 'Repeat calls add load');
      }, wait: 3800 },
      { line: cAt('b', 'b1'), say: 'Pushing agents to cut AHT backfires: rushed calls are not solved, <b>FCR falls</b> and the same customers call back.', run: function (a) {
        a.flash('tcrm-m-c-k0 tcrm-m-c-k3'); tone(a, 'tcrm-m-c-k0', 'red');
      }, wait: 3600 },
      { say: 'Staff for the <b>workload</b>, and solve it the <b>first time</b>.', run: function (a) { a.show('tcrm-m-c-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 8. Omnichannel Support ======================= */
  var oN = [
    ['t', '# Omnichannel Support'],
    ['t1', 'Many channels, one conversation'],
    ['', ''],
    ['c', '# Channels'],
    ['c1', '- Phone, email, web chat, LINE, social'],
    ['', ''],
    ['m', '# Multichannel (silos)'],
    ['m1', '- Each channel has its own tool and team'],
    ['m2', '- The customer repeats the story'],
    ['', ''],
    ['o', '# Omnichannel'],
    ['o1', '- All channels into one platform'],
    ['o2', '- One history on the CRM record'],
    ['o3', '- Context follows the customer'],
    ['', ''],
    ['a', '# Architecture'],
    ['a1', '- Channels -> routing -> agent desktop'],
    ['a2', '- Desktop reads CRM, orders, knowledge'],
    ['', ''],
    ['k', '# Measure'],
    ['k1', '- Per issue, across channels']
  ];
  var oAt = finder(oN, 'omnichannel');
  var O_CH = ['Phone', 'Email', 'Web chat', 'LINE', 'Social'];
  var O_PATH = [2, 1, 0];      /* Aiko: chat, then email, then phone */
  var O_MIN0 = 9, O_MIN1 = 5;  /* phone call minutes without / with context */
  if (O_CH.length !== 5 || O_PATH.length !== 3 || O_MIN1 >= O_MIN0) throw new Error('omnichannel: data');
  var oY = function (k) { return 40 + k * 62; };
  S.push({
    level: 'mid', id: 'omnichannel', title: 'Omnichannel Support', pillar: 'Channels', file: 'omnichannel.md',
    tag: 'Every channel feeds <b>one conversation</b> on the customer record, so the context follows the customer.',
    code: notes(oN),
    html:
      svg(O_CH.map(function (c, k) { return wire('tcrm-m-o-w' + k, 'M150 ' + (oY(k) + 20) + ' L318 ' + (150 + (k - 2) * 12)); }).join('') +
        wire('tcrm-m-o-wd', 'M470 152 L528 152') + wire('tcrm-m-o-wc', 'M394 182 L394 262', { marker: 'none' }) +
        wire('tcrm-m-o-wk', 'M394 262 L548 262', { marker: 'none' }) + wire('tcrm-m-o-wr', 'M394 262 L230 262', { marker: 'none' })) +
      O_CH.map(function (c, k) { return I('tcrm-m-o-c' + k, 20, oY(k), c, { w: 130, cls: 'tcrm-m-ch gray hidden' }); }).join('') +
      O_CH.map(function (c, k) {
        return I('tcrm-m-o-t' + k, 190, oY(k), ['Phone team', 'Email team', 'Chat team', 'LINE team', 'Social team'][k], { w: 130, cls: 'tcrm-m-silo hidden' });
      }).join('') +
      I('tcrm-m-o-aiko', 600, 40, '<div class="hd">customer</div><b>Aiko Ueda</b><div class="tcrm-m-sub">broken scanner</div><div class="tcrm-m-rep">repeats her story: <b id="tcrm-m-o-rep">0</b>×</div>', { w: 180, cls: 'card amber hidden' }) +
      I('tcrm-m-o-hub', 320, 110, '<div class="hd">service platform</div><div class="tcrm-m-sub">routing · one queue</div>', { w: 150, cls: 'card blue hidden' }) +
      I('tcrm-m-o-desk', 530, 110, '<div class="hd">agent desktop</div><div class="tcrm-m-tl" id="tcrm-m-o-tl"><div>◷ chat: scanner won’t turn on</div><div>✉ email: photo of the error</div><div>☎ phone: now</div></div>', { w: 250, cls: 'card green hidden' }) +
      I('tcrm-m-o-crm', 172, 274, '<b>CRM record</b><span>history</span>', { w: 116, cls: 'tcrm-m-sys hidden' }) +
      I('tcrm-m-o-ord', 336, 274, '<b>Orders</b><span>warranty</span>', { w: 116, cls: 'tcrm-m-sys hidden' }) +
      I('tcrm-m-o-kb', 490, 274, '<b>Knowledge base</b><span>fixes</span>', { w: 116, cls: 'tcrm-m-sys hidden' }) +
      I('tcrm-m-o-call', 618, 296, '<div class="hd">phone call</div><b class="tcrm-m-big" id="tcrm-m-o-min">—</b><div class="tcrm-m-sub" id="tcrm-m-o-was"></div>', { w: 162, cls: 'card gray hidden' }) +
      I('tcrm-m-o-kpi', 20, 350, '<b>Measure per issue:</b> 1 issue · 3 contacts · solved ✓', { w: 520, cls: 'card purple hidden' }) +
      moral('tcrm-m-o-moral', 'Many channels, one conversation, no repeating'),
    steps: [
      { line: oAt('t', 'c', 'c1'), say: 'Customers reach you by <b>phone, email, chat, LINE and social media</b>. In Japan, LINE is a major messaging channel.', run: function (a) {
        a.show('tcrm-m-o-c0 tcrm-m-o-c1 tcrm-m-o-c2 tcrm-m-o-c3 tcrm-m-o-c4');
        a.hide('tcrm-m-o-t0 tcrm-m-o-t1 tcrm-m-o-t2 tcrm-m-o-t3 tcrm-m-o-t4 tcrm-m-o-aiko tcrm-m-o-hub tcrm-m-o-desk tcrm-m-o-crm tcrm-m-o-ord tcrm-m-o-kb tcrm-m-o-call tcrm-m-o-kpi tcrm-m-o-moral');
        a.rm('tcrm-m-o-w0 tcrm-m-o-w1 tcrm-m-o-w2 tcrm-m-o-w3 tcrm-m-o-w4 tcrm-m-o-wd tcrm-m-o-wc tcrm-m-o-wk tcrm-m-o-wr', 'drawn');
        a.text('tcrm-m-o-rep', '0');
      }, wait: 3600 },
      { line: oAt('m', 'm1'), say: 'In <b>multichannel</b> support, each channel has its own team and tool. They cannot see each other’s conversations.', run: function (a) {
        a.show('tcrm-m-o-t0 tcrm-m-o-t1 tcrm-m-o-t2 tcrm-m-o-t3 tcrm-m-o-t4');
      }, wait: 3400 },
      { line: oAt('m2'), say: 'Aiko chats, then emails a photo, then calls. Each team starts from zero: she tells her story <b>three times</b>.', run: function (a) {
        a.show('tcrm-m-o-aiko'); tone(a, 'tcrm-m-o-aiko', 'red'); a.text('tcrm-m-o-rep', '0');
        O_PATH.forEach(function (c, k) { a.later(700 * k, function () { a.send('tcrm-m-o-aiko', 'tcrm-m-o-t' + c, '!'); a.flash('tcrm-m-o-t' + c); a.set('tcrm-m-o-rep', String(k + 1)); }); });
      }, wait: 3800 },
      { line: oAt('o', 'o1'), say: 'In <b>omnichannel</b> support, every channel flows into <b>one platform</b> with one queue.', run: function (a) {
        a.hide('tcrm-m-o-t0 tcrm-m-o-t1 tcrm-m-o-t2 tcrm-m-o-t3 tcrm-m-o-t4'); tone(a, 'tcrm-m-o-aiko', 'amber'); a.text('tcrm-m-o-rep', '0');
        a.show('tcrm-m-o-hub'); a.draw('tcrm-m-o-w0 tcrm-m-o-w1 tcrm-m-o-w2 tcrm-m-o-w3 tcrm-m-o-w4');
      }, wait: 3400 },
      { line: oAt('a', 'a1', 'a2'), say: 'A simple architecture: channels → <b>routing</b> → the agent desktop, which reads the CRM record, orders and the <b>knowledge base</b>.', run: function (a) {
        a.show('tcrm-m-o-desk tcrm-m-o-crm tcrm-m-o-ord tcrm-m-o-kb'); a.draw('tcrm-m-o-wd tcrm-m-o-wc tcrm-m-o-wk tcrm-m-o-wr');
        a.hide('tcrm-m-o-aiko');
      }, wait: 4000 },
      { line: oAt('o2', 'o3'), say: 'Now Aiko’s chat and email sit on <b>one timeline</b>. When she calls, the agent already knows the story.', run: function (a) {
        a.flash('tcrm-m-o-tl'); a.send('tcrm-m-o-c0', 'tcrm-m-o-hub', '☎'); a.later(700, function () { a.send('tcrm-m-o-hub', 'tcrm-m-o-desk', '☎'); });
      }, wait: 3600 },
      { line: oAt('o3'), say: f('She repeats nothing, and the call takes <b>{b} minutes</b> instead of {a}: the agent sends a replacement under warranty.', { a: O_MIN0, b: O_MIN1 }), run: function (a) {
        a.show('tcrm-m-o-call'); tone(a, 'tcrm-m-o-call', 'green');
        a.set('tcrm-m-o-min', f('{b} min', { b: O_MIN1 })); a.text('tcrm-m-o-was', f('was {a} min', { a: O_MIN0 }));
      }, wait: 3800 },
      { line: oAt('k', 'k1'), say: 'Measure per <b>issue</b>, not per channel: one issue, three contacts, solved. Counting each channel alone hides the repeats.', run: function (a) {
        a.show('tcrm-m-o-kpi'); a.flash('tcrm-m-o-kpi');
      }, wait: 3600 },
      { say: 'Many channels, <b>one conversation</b>, no repeating.', run: function (a) { a.show('tcrm-m-o-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tickets': {
      facts: [
        ['Ticket (case)', 'One record per customer request or problem, with an owner and a status'],
        ['Incident vs request', 'An incident is something broken; a service request is asking for something (ITIL terms)'],
        ['Priority matrix', 'Priority from impact (how many are affected) and urgency (how fast it hurts)'],
        ['Pending / on hold', 'Waiting for the customer or a third party; often pauses the SLA clock'],
        ['Functional escalation', 'Passing the ticket to a more skilled team (tier 2, tier 3)'],
        ['Hierarchical escalation', 'Bringing in a manager, e.g. for a P1 or an unhappy key customer']
      ],
      pitfalls: [
        'Setting every ticket to high priority, so priority means nothing.',
        'Keeping tickets in Pending for weeks to stop the clock.',
        'Escalating without notes, so tier 2 asks the customer the same questions again.',
        'Closing tickets without the customer confirming the fix.'
      ],
      uses: [
        'IT service desks (ServiceNow, Jira Service Management) and customer support tools (Zendesk, Freshdesk, Salesforce Service Cloud).',
        'Auto-routing tickets to a group by product and language.',
        'Reports of ticket volume by category to find the products that cause the most work.'
      ],
      interview: [
        { q: 'How do you set the priority of a ticket?', a: 'From impact and urgency: how many users or how much business is affected, and how quickly the harm grows. A matrix turns the two into P1–P5 so everyone scores the same way.' },
        { q: 'What is the difference between Solved and Closed?', a: 'Solved means the agent believes it is fixed; the customer can still reopen it. Closed is final, often set automatically a few days after Solved; a new problem then needs a new ticket.' }
      ]
    },
    'slas': {
      facts: [
        ['SLA', 'Service level agreement: agreed targets for response and resolution, often in a contract'],
        ['First response time', 'Time from ticket creation to the first human reply'],
        ['Resolution time', 'Time from creation to solved, counted in business hours and minus pauses'],
        ['Business hours', 'The calendar the clock runs on, including holidays (e.g. Japan’s public holidays)'],
        ['OLA', 'Operational level agreement: targets between internal teams that support the SLA'],
        ['SLA attainment', 'Tickets that met the target ÷ all tickets in the period']
      ],
      pitfalls: [
        'Measuring only the average: one very late P1 can hide inside a good average.',
        'Gaming the clock with fake “pending” states.',
        'Promising 24/7 targets in the contract while staffing only office hours.',
        'Green SLA reports while customers are still unhappy: also measure satisfaction.'
      ],
      uses: [
        'B2B support contracts with service credits if targets are missed.',
        'Dashboards that show at-risk tickets to team leads before they breach.',
        'Monthly service reviews with key customers built from SLA reports.'
      ],
      interview: [
        { q: 'A P2 ticket arrives Monday 16:00; resolution target is 8 business hours, 9:00–18:00. When is it due?', a: 'Two hours on Monday (16:00–18:00) plus six on Tuesday from 9:00, so Tuesday 15:00, plus any time spent pending on the customer.' },
        { q: 'Why have OLAs as well as SLAs?', a: 'The front-line desk often depends on other teams. If tier 2 or a vendor has no target, the desk cannot keep its promise. OLAs give each internal step a target that adds up to the SLA.' }
      ]
    },
    'contact-centre': {
      facts: [
        ['IVR', 'Interactive voice response: the phone menu that routes or self-serves callers'],
        ['ACD', 'Automatic call distributor: places calls in queues and hands them to free agents'],
        ['AHT', 'Average handle time = talk + hold + after-call work'],
        ['Service level', 'Share of calls answered within a time, e.g. 80/20 = 80% in 20 seconds'],
        ['Erlang C', 'A queueing formula that estimates agents needed for a service level'],
        ['FCR', 'First contact resolution: issues solved without the customer contacting again']
      ],
      pitfalls: [
        'Deep IVR menus with many levels; callers press 0 or hang up.',
        'Targeting low AHT alone, which hurts FCR and satisfaction.',
        'Staffing for the daily average instead of the busiest half-hours.',
        'Ignoring abandoned calls: those customers often call back, adding load.'
      ],
      uses: [
        'Workforce management tools forecast calls per 30 minutes and build shift plans.',
        'Callback options (“we will call you back”) instead of long waits in queue.',
        'Real-time wallboards showing queue length and service level.'
      ],
      interview: [
        { q: '120 calls an hour with an AHT of 390 seconds. What is the workload?', a: '120 × 390 = 46,800 seconds = 13 hours of work each hour, so at least 13 agents fully busy; to answer quickly you need more, about 17 for 80/20 by Erlang C.' },
        { q: 'Why can lowering AHT make things worse?', a: 'Agents rush and do not solve the problem, so FCR falls and customers call again. Total work and customer effort go up even though each call is shorter.' }
      ]
    },
    'omnichannel': {
      facts: [
        ['Multichannel', 'Several channels, each run separately; history is split'],
        ['Omnichannel', 'All channels share one platform, queue and customer history'],
        ['Channel escalation', 'Moving the same conversation from chat to a call without losing context'],
        ['Agent desktop', 'One screen showing the conversation, CRM record, orders and knowledge'],
        ['Knowledge base', 'Approved articles agents and customers use to solve common issues'],
        ['LINE', 'A messaging app widely used in Japan; many companies offer support through official accounts']
      ],
      pitfalls: [
        'Adding channels faster than the team can answer them well.',
        'Linking channels without matching the customer: chat and phone records are never joined.',
        'Different answers in different channels because each team has its own knowledge.',
        'Measuring each channel’s speed but not whether the issue was solved.'
      ],
      uses: [
        'A customer starts in web chat, the bot passes the transcript to an agent, who calls back.',
        'Social media complaints are turned into tickets in the same queue as email.',
        'Japanese retailers answer delivery questions on LINE and log them on the CRM record.'
      ],
      interview: [
        { q: 'What is the difference between multichannel and omnichannel support?', a: 'Multichannel offers many channels but runs them as separate silos. Omnichannel joins them: one queue, one customer history and context that follows the customer from channel to channel.' },
        { q: 'What do you need to link a chat and a phone call to the same customer?', a: 'A way to identify the customer in each channel (login, phone number, email, LINE ID) and match it to one CRM record, plus a platform that stores every interaction on that record.' }
      ]
    }
  });
})();
