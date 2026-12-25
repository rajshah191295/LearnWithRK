/* How to Learn a New Domain Fast track: Real world lessons (level 'pro'):
 * the first two weeks on a client project in Japan (業務ヒアリング, 業務フロー図), a misunderstanding
 * that cost a sprint, and the domain map deliverable.
 * Running example: Hoshi Foods (a regional food wholesaler in Osaka) and its vendor Sakura Systems
 * (Aya, team lead; Ken, developer). People, companies and figures are fictional examples.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by their FULL
 * text (at(...) throws if a line is missing, and identical strings translate identically).
 * Every step paints its full end state from a visibility table (VIS: key -> [first step, last step]),
 * so a deep link lands on the same picture as playback. Every class and id starts with tlearnadoma-p-
 * (CSS: realworld.css). */
(function () {
  'use strict';
  var I = LL.item;
  var P = 'tlearnadoma-p-';
  var TONES = 'gray blue green red amber purple';

  var ids = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var tone = function (a, keys, t) { a.rm(ids(keys), TONES); a.add(ids(keys), t); };
  var vis = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      if (k >= r[0] && k <= r[1]) a.show(P + key); else a.hide(P + key);
    });
  };
  var onIf = function (a, cond, keys, cls) { a[cond ? 'add' : 'rm'](ids(keys), cls); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var j = lines.indexOf(arguments[k]);
        if (j < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(j);
      }
      return out;
    };
  };
  var moral = function (key, text) { return I(P + key, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var steps = function (list, paint) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { paint(a, k); } };
    });
  };
  var num = function (n) { return n.toLocaleString('en-US'); };
  /* rows that appear one by one: rows(a, prefix, count, shownCount) */
  var rows = function (a, pre, n, shown) { for (var j = 0; j < n; j++) a[j < shown ? 'rm' : 'add'](P + pre + j, 'tlearnadoma-p-off'); };

  var S = [];

  /* ======================= 1. The First Two Weeks on a Client Project in Japan ======================= */
  var N1 = [
    '# The First Two Weeks on a Client Project in Japan',
    'Ten working days to learn how Hoshi Foods works',
    '',
    '# Days 1–2: read first',
    '- Proposal, old system manuals, sample forms',
    '- Kickoff (キックオフ): goals, contacts, schedule',
    '',
    '# Send questions in advance',
    '- A question sheet (質問票) of 42 questions',
    '- People can check with colleagues before the session',
    '',
    '# Days 3–5: 業務ヒアリング',
    '- One session per department: Sales, Warehouse, Accounting',
    '- 30 questions answered in the room',
    '- 12 taken back to check (持ち帰り)',
    '',
    '# Minutes every day',
    '- 議事録 sent the next morning',
    '- The client confirms or corrects in writing',
    '',
    '# Days 6–7: draw it',
    '- 業務フロー図 (business flow diagram), as-is',
    '- 用語集 (glossary): 48 terms',
    '',
    '# Days 8–10: review and report',
    '- Review (レビュー) with the client: 9 corrections',
    '- 7 taken-back answers arrive, 5 still open',
    '- Week-2 report: flow v1.0, glossary, open questions',
    '',
    '# Takeaway',
    '- Prepare, write it down, and review it with the client'
  ];
  var at1 = finder(N1, 'first-two-weeks-japan');
  var DAYS = 10, DX = 76, DW = 70;
  var Q = { sent: 42, room: 30, back: 12, later: 7 };
  var OPEN = Q.back - Q.later, CORR = 9, TERMS = 48;
  if (Q.room + Q.back !== Q.sent || OPEN !== 5 || DAYS * DX - (DX - DW) !== 754) throw new Error('first-two-weeks-japan: data drifted');
  /* blocks: [key, first day (0-based), days spanned, row, html, tone] */
  var BLOCKS = [
    ['b0', 0, 2, 0, 'Read docs · kickoff', 'blue'],
    ['b1', 1, 1, 1, 'Send 質問票', 'amber'],
    ['b2', 2, 1, 0, '<small>Hearing</small>Sales', 'purple'],
    ['b3', 3, 1, 0, '<small>Hearing</small>Warehouse', 'purple'],
    ['b4', 4, 1, 0, '<small>Hearing</small>Accounting', 'purple'],
    ['b5', 2, 3, 1, '議事録 every next morning', 'gray'],
    ['b6', 5, 2, 0, '業務フロー図 + 用語集', 'green'],
    ['b7', 7, 1, 0, 'Review', 'amber'],
    ['b8', 8, 1, 0, 'Fix · confirm', 'blue'],
    ['b9', 9, 1, 0, 'Week-2 report', 'green']
  ];
  var DAYL = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7', 'Day 8', 'Day 9', 'Day 10'];
  if (DAYL.length !== DAYS) throw new Error('first-two-weeks-japan: day labels');
  var dayX = function (d) { return 20 + d * DX; };
  var V1 = {
    days: [0, 8], b0: [1, 7], b1: [2, 7], b2: [3, 7], b3: [3, 7], b4: [3, 7], b5: [5, 7], b6: [6, 7], b7: [7, 7], b8: [7, 7], b9: [7, 7],
    qs: [2, 7], dl: [5, 7], m1: [8, 8]
  };
  var paint1 = function (a, k) {
    vis(a, k, V1);
    rows(a, 'q', 5, k >= 7 ? 5 : k >= 4 ? 3 : k >= 3 ? 2 : 1);
    rows(a, 'd', 4, k >= 7 ? 4 : k >= 6 ? 3 : 1);
    a.text(P + 'fv', k >= 7 ? 'v1.0 · ' + CORR + ' corrections fixed' : 'v0.9 draft');
    for (var d = 0; d < DAYS; d++) {
      var on = (k === 1 && d < 2) || (k === 2 && d === 1) || ((k === 3 || k === 4) && d >= 2 && d <= 4) || (k === 5 && d >= 3 && d <= 5) || (k === 6 && d >= 5 && d <= 6) || (k === 7 && d >= 7);
      onIf(a, on, 'dy' + d, 'tlearnadoma-p-now');
    }
    if (k === 2) a.flash(P + 'q0');
    if (k === 4) a.flash(P + 'q2');
    if (k === 5) a.flash(P + 'b5');
    if (k === 7) a.flash(ids('q3 q4'));
  };
  S.push({
    level: 'pro', id: 'first-two-weeks-japan', title: 'The First Two Weeks on a Client Project in Japan', pillar: 'Japan', file: 'first-two-weeks-japan.md',
    tag: 'Ten days: read, send questions early, run <b>業務ヒアリング</b>, write minutes, draw the <b>業務フロー図</b> and review it.',
    code: N1.join('\n'),
    html:
      I(P + 'days', 20, 20, Array.apply(null, Array(DAYS)).map(function (x, d) {
        return '<div class="tlearnadoma-p-day" id="' + P + 'dy' + d + '" style="left:' + d * DX + 'px;width:' + DW + 'px">' + DAYL[d] + '</div>';
      }).join('') + '<div class="tlearnadoma-p-wk" style="left:0;width:' + (5 * DX - 6) + 'px">Week 1</div><div class="tlearnadoma-p-wk" style="left:' + 5 * DX + 'px;width:' + (5 * DX - 6) + 'px">Week 2</div>',
        { w: 760, h: 50, cls: 'tlearnadoma-p-tl hidden' }) +
      BLOCKS.map(function (b) {
        return I(P + b[0], dayX(b[1]), 82 + b[3] * 54, b[4], { w: b[2] * DX - (DX - DW), cls: 'tlearnadoma-p-blk ' + b[5] + ' hidden' });
      }).join('') +
      I(P + 'qs', 20, 200, '<div class="hd">Question sheet (質問票)</div>' + [
        ['Sent before the hearings', Q.sent],
        ['Answered in the room', Q.room],
        ['Taken back (持ち帰り)', Q.back],
        ['Answered later in writing', Q.later],
        ['Still open after 2 weeks', OPEN]
      ].map(function (r, j) { return '<div class="field tlearnadoma-p-off" id="' + P + 'q' + j + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''),
        { w: 370, cls: 'card amber hidden' }) +
      I(P + 'dl', 410, 200, '<div class="hd">Deliverables so far</div>' + [
        '議事録 × 3, confirmed by the client',
        '業務フロー図 (as-is) <b id="' + P + 'fv"></b>',
        '用語集: ' + TERMS + ' terms',
        'Q&amp;A list: ' + OPEN + ' open questions with owners'
      ].map(function (t, j) { return '<div class="tlearnadoma-p-li tlearnadoma-p-off" id="' + P + 'd' + j + '">' + t + '</div>'; }).join(''),
        { w: 370, cls: 'card green hidden' }) +
      moral('m1', 'Prepare, write it down, and review it with the client'),
    steps: steps([
      [at1('# The First Two Weeks on a Client Project in Japan', 'Ten working days to learn how Hoshi Foods works'), 'Aya’s team joins the Hoshi Foods project. They have <b>ten working days</b> to understand the business before design starts.', 3800],
      [at1('# Days 1–2: read first', '- Proposal, old system manuals, sample forms', '- Kickoff (キックオフ): goals, contacts, schedule'), 'Days 1–2: <b>read first</b>. The proposal, the old system’s manuals and real sample forms. Then the kickoff sets goals and contacts.', 4000],
      [at1('# Send questions in advance', '- A question sheet (質問票) of 42 questions', '- People can check with colleagues before the session'), 'Aya sends a <b>question sheet</b> of 42 questions in advance. People can check with colleagues before the session.', 4000],
      [at1('# Days 3–5: 業務ヒアリング', '- One session per department: Sales, Warehouse, Accounting', '- 30 questions answered in the room'), 'Days 3–5: <b>業務ヒアリング</b>, one per department. 30 questions are answered in the room.', 3800],
      [at1('- 12 taken back to check (持ち帰り)'), '12 questions are <b>taken back</b> (持ち帰り). The person in the room checks with others before answering. Plan for that delay.', 4000],
      [at1('# Minutes every day', '- 議事録 sent the next morning', '- The client confirms or corrects in writing'), 'After each session, Ken sends the <b>議事録</b> (minutes) the next morning. The client confirms or corrects them in writing.', 4000],
      [at1('# Days 6–7: draw it', '- 業務フロー図 (business flow diagram), as-is', '- 用語集 (glossary): 48 terms'), 'Days 6–7: the team draws the as-is <b>業務フロー図</b> and grows the 用語集 to 48 terms.', 3800],
      [at1('# Days 8–10: review and report', '- Review (レビュー) with the client: 9 corrections', '- 7 taken-back answers arrive, 5 still open', '- Week-2 report: flow v1.0, glossary, open questions'), 'Day 8: <b>review</b> with the client brings 9 corrections. By day 10, 7 taken-back answers have arrived and 5 questions are still open, each with an owner.', 4400],
      [at1('# Takeaway', '- Prepare, write it down, and review it with the client'), '<b>Prepare</b>, write it down, and review it with the client.', 3200]
    ], paint1)
  });

  /* ======================= 2. The Misunderstanding That Cost a Sprint ======================= */
  var N2 = [
    '# The Misunderstanding That Cost a Sprint',
    'One missing word in a ticket: the unit',
    '',
    '# The ticket',
    '- “Staff enter the order quantity”',
    '- The team assumed pieces (バラ)',
    '- Test data was made up: 1, 2, 3',
    '',
    '# Sprint review demo',
    '- Ueno-san orders 10 tofu',
    '- System: 10 pieces, ¥800',
    '- Ueno-san meant 10 cases (ケース) of 12',
    '- Right answer: 120 pieces, ¥9,600',
    '',
    '# The ripple',
    '- Stock, prices, invoices and reports all wrong',
    '- Next sprint spent on rework: 4 people × 10 days',
    '',
    '# Root cause',
    '- No glossary entry for the unit',
    '- Nobody asked “10 of what?”',
    '- No real orders used as examples',
    '',
    '# The fix',
    '- Glossary: quantity has a unit; 入数 = pieces per case',
    '- Real orders from last week as test data',
    '- An acceptance test with cases and pieces',
    '',
    '# Takeaway',
    '- Ask “10 of what?”: units hide in plain sight'
  ];
  var at2 = finder(N2, 'misunderstanding-sprint');
  var QTY = 10, IRISU = 12, PRICE = 80, TEAM = 4, SPRINT_DAYS = 10, DAY_RATE = 60000;
  var WRONG = { pcs: QTY, yen: QTY * PRICE }, RIGHT = { pcs: QTY * IRISU, yen: QTY * IRISU * PRICE };
  var PDAYS = TEAM * SPRINT_DAYS, COST = PDAYS * DAY_RATE;
  if (WRONG.yen !== 800 || RIGHT.pcs !== 120 || RIGHT.yen !== 9600 || RIGHT.yen / WRONG.yen !== IRISU || PDAYS !== 40 || COST !== 2400000)
    throw new Error('misunderstanding-sprint: data drifted');
  var RIPPLE = ['Stock reserved: 12× too low', 'Price per order line', 'Invoices and the 締め日 run', 'Sales reports and KPIs'];
  var V2 = {
    tk: [0, 7], scr: [2, 4], ue: [2, 3], rip: [4, 5], cost: [5, 6], root: [6, 7], fix: [7, 7], m2: [8, 8]
  };
  var paint2 = function (a, k) {
    vis(a, k, V2);
    rows(a, 't', 3, k >= 1 ? 3 : 1);
    a.text(P + 'ue', k >= 3 ? '10 means 10 <b>cases</b>! A case holds ' + IRISU + '.' : 'Ten tofu, please.');
    tone(a, 'ue', k >= 3 ? 'red' : 'purple');
    a.text(P + 'sp', num(WRONG.pcs) + ' pcs' + (k >= 3 ? ' ✗ → ' + num(RIGHT.pcs) + ' pcs' : ''));
    a.text(P + 'sy', '¥' + num(WRONG.yen) + (k >= 3 ? ' ✗ → ¥' + num(RIGHT.yen) : ''));
    tone(a, 'scr', k >= 3 ? 'red' : 'blue');
    onIf(a, k >= 1 && k <= 6, 't1 t2', 'tlearnadoma-p-bad');
    onIf(a, k === 7, 'tk', 'tlearnadoma-p-fixed');
    a.text(P + 't1', k === 7 ? 'Quantity in cases (ケース); 入数 from the product master' : 'Assumed: quantity = pieces (バラ)');
    a.text(P + 't2', k === 7 ? 'Test data: real orders from last week' : 'Test data: 1, 2, 3 (made up)');
    a.text(P + 'tkh', k === 7 ? 'Ticket #207 · rewritten' : 'Ticket #207 · Sprint 3');
    tone(a, 'tk', k === 7 ? 'green' : 'blue');
    if (k === 2) a.flash(P + 'scr');
    if (k === 3) a.flash(ids('sp sy'));
    if (k === 4) RIPPLE.forEach(function (r, j) { a.later(250 * j, function () { a.flash(P + 'r' + j); }); });
    if (k === 5) a.flash(P + 'cv');
  };
  S.push({
    level: 'pro', id: 'misunderstanding-sprint', title: 'The Misunderstanding That Cost a Sprint', pillar: 'Case study', file: 'misunderstanding-sprint.md',
    tag: 'The team counted <b>pieces</b>; the client meant <b>cases</b>. One missing unit cost a whole sprint.',
    code: N2.join('\n'),
    html:
      I(P + 'tk', 20, 20, '<div class="hd" id="' + P + 'tkh"></div>' +
        '<div class="tlearnadoma-p-li" id="' + P + 't0">Staff enter the order quantity</div>' +
        '<div class="tlearnadoma-p-li tlearnadoma-p-off" id="' + P + 't1">Assumed: quantity = pieces (バラ)</div>' +
        '<div class="tlearnadoma-p-li tlearnadoma-p-off" id="' + P + 't2">Test data: 1, 2, 3 (made up)</div>', { w: 290, cls: 'card blue hidden' }) +
      I(P + 'scr', 326, 20, '<div class="hd">Order entry · demo</div>' +
        '<div class="field"><i>Item</i><b>Tofu (絹ごし)</b></div><div class="field"><i>Quantity</i><b>' + QTY + '</b></div>' +
        '<div class="field"><i>Stock reserved</i><b id="' + P + 'sp"></b></div><div class="field"><i>Invoice line</i><b id="' + P + 'sy"></b></div>',
        { w: 300, cls: 'card blue hidden' }) +
      I(P + 'ue', 642, 30, '', { w: 138, cls: 'tlearnadoma-p-bub purple hidden' }) +
      I(P + 'rip', 20, 226, '<div class="hd">The ripple: rework list</div>' + RIPPLE.map(function (r, j) {
        return '<div class="tlearnadoma-p-li tlearnadoma-p-red" id="' + P + 'r' + j + '">' + r + '</div>';
      }).join(''), { w: 370, cls: 'card red hidden' }) +
      I(P + 'cost', 410, 226, '<div class="hd">Cost of one missing word</div>' +
        '<div class="field"><i>Rework</i><b>' + TEAM + ' people × ' + SPRINT_DAYS + ' days = ' + PDAYS + ' person-days</b></div>' +
        '<div class="tlearnadoma-p-big" id="' + P + 'cv">≈ ¥' + num(COST) + '</div>' +
        '<div class="tlearnadoma-p-sm">at an example rate of ¥' + num(DAY_RATE) + ' a day · one question would have cost 5 minutes</div>', { w: 370, cls: 'card amber hidden' }) +
      I(P + 'root', 20, 226, '<div class="hd">Root cause</div>' +
        '<div class="tlearnadoma-p-li">No glossary entry for the unit</div>' +
        '<div class="tlearnadoma-p-li">Nobody asked “10 of what?”</div>' +
        '<div class="tlearnadoma-p-li">No real orders used as examples</div>', { w: 370, cls: 'card purple hidden' }) +
      I(P + 'fix', 410, 226, '<div class="hd">The fix</div>' +
        '<div class="tlearnadoma-p-li">用語集: 数量 + unit (ケース / バラ), 入数 = ' + IRISU + '</div>' +
        '<div class="tlearnadoma-p-li">Test data: real orders from last week</div>' +
        '<div class="tlearnadoma-p-li tlearnadoma-p-code">Given 入数 ' + IRISU + ', order ' + QTY + ' cases → ' + RIGHT.pcs + ' pcs, ¥' + num(RIGHT.yen) + '</div>', { w: 370, cls: 'card green hidden' }) +
      moral('m2', 'Ask “10 of what?”: units hide in plain sight'),
    steps: steps([
      [at2('# The Misunderstanding That Cost a Sprint', 'One missing word in a ticket: the unit', '# The ticket', '- “Staff enter the order quantity”'), 'Sprint 3. Ticket #207 looks simple: “Staff enter the <b>order quantity</b>.”', 3400],
      [at2('- The team assumed pieces (バラ)', '- Test data was made up: 1, 2, 3'), 'The team assumes quantity means <b>pieces</b> (バラ). Their test data is made up: 1, 2, 3. Every test passes.', 3800],
      [at2('# Sprint review demo', '- Ueno-san orders 10 tofu', '- System: 10 pieces, ¥800'), 'At the sprint review, Ueno-san enters a real order: <b>10 tofu</b>. The system reserves 10 pieces and bills ¥800.', 3800],
      [at2('- Ueno-san meant 10 cases (ケース) of 12', '- Right answer: 120 pieces, ¥9,600'), 'Ueno-san frowns: 10 means 10 <b>cases</b> (ケース) of 12. The right answer is 120 pieces and ¥9,600: twelve times more.', 4200],
      [at2('# The ripple', '- Stock, prices, invoices and reports all wrong'), 'The <b>ripple</b>: stock reservation, pricing, invoices and reports all used the wrong unit.', 3800],
      [at2('- Next sprint spent on rework: 4 people × 10 days'), 'The next sprint goes to rework: 4 people × 10 days = <b>40 person-days</b>, about ¥2.4M at an example rate.', 4000],
      [at2('# Root cause', '- No glossary entry for the unit', '- Nobody asked “10 of what?”', '- No real orders used as examples'), '<b>Root cause</b>: no glossary entry for the unit, nobody asked “10 of what?”, and no real orders were used as examples.', 4200],
      [at2('# The fix', '- Glossary: quantity has a unit; 入数 = pieces per case', '- Real orders from last week as test data', '- An acceptance test with cases and pieces'), '<b>The fix</b>: a glossary entry with the unit and 入数 (pieces per case), real orders as test data, and an acceptance test.', 4200],
      [at2('# Takeaway', '- Ask “10 of what?”: units hide in plain sight'), 'Ask <b>“10 of what?”</b> Units hide in plain sight.', 3200]
    ], paint2)
  });

  /* ======================= 3. The Domain Map Deliverable ======================= */
  var N3 = [
    '# The Domain Map Deliverable',
    'One page that sums up how the business works',
    '',
    '# Build it from what you learned',
    '- Actors and money: who pays whom, for what',
    '- Key processes: order to cash',
    '- Systems and data: 5 systems, 3 retyped flows',
    '- KPIs with formulas, rules and risks',
    '- Top glossary terms and open questions',
    '',
    '# Review it with the client',
    '- 6 comments in the review, all fixed',
    '- v1.0 saved with a date and an owner',
    '',
    '# Who uses it',
    '- New joiners: first real ticket in 4 days, not 10',
    '- Estimates and change requests',
    '- Choosing where IT and AI can help',
    '',
    '# Takeaway',
    '- One page the client and the team both agree on'
  ];
  var at3 = finder(N3, 'domain-map-deliverable');
  var MAP = { sales: 4800, margin: 15, procs: 6, systems: 5, retyped: 3, kpis: 4, risks: 5, terms: 48, open: 5 };
  var REVIEW = 6, ONBOARD = [10, 4];
  if (MAP.sales * MAP.margin / 100 !== 720 || MAP.retyped > MAP.systems || ONBOARD[0] - ONBOARD[1] !== 6 || REVIEW !== 6)
    throw new Error('domain-map-deliverable: data drifted');
  /* tiles: [key, x, y, w, h, title, body, tone] */
  var TILES = [
    ['t0', 34, 62, 256, 84, 'Actors &amp; money', 'Makers → Hoshi Foods → ' + num(1200) + ' customers · ¥' + num(MAP.sales) + 'M sales, ' + MAP.margin + '% margin', 'blue'],
    ['t1', 302, 62, 246, 84, 'Key processes', 'Order → pick → ship → deliver → invoice → collect', 'blue'],
    ['t2', 34, 154, 256, 74, 'Systems &amp; data', MAP.systems + ' systems · ' + MAP.retyped + ' flows retyped', 'purple'],
    ['t3', 302, 154, 246, 74, 'KPIs', MAP.kpis + ' KPIs, each with a formula', 'green'],
    ['t4', 34, 236, 256, 66, 'Rules &amp; risks', 'Invoice rule, HACCP, recalls · ' + MAP.risks + ' risks', 'amber'],
    ['t5', 302, 236, 246, 66, 'Glossary', MAP.terms + ' terms · JP / EN', 'green'],
    ['t6', 34, 310, 514, 66, 'Open questions', MAP.open + ' open, each with an owner and a date: returns, recalls…', 'red']
  ];
  var V3 = {
    page: [0, 7], t0: [1, 7], t1: [2, 7], t2: [3, 7], t3: [4, 7], t4: [4, 7], t5: [5, 7], t6: [5, 7], rev: [6, 7], use: [7, 7], m3: [8, 8]
  };
  var paint3 = function (a, k) {
    vis(a, k, V3);
    a.text(P + 'pv', k >= 6 ? 'v1.0 · reviewed' : 'v0.9 · draft');
    tone(a, 'pv', k >= 6 ? 'green' : 'amber');
    onIf(a, k >= 6, 'page', 'tlearnadoma-p-ok');
    var fl = [null, 't0', 't1', 't2', 't3 t4', 't5 t6', null, null, null][k];
    if (fl) a.flash(ids(fl));
    if (k === 6) a.flash(P + 'rev');
    if (k === 7) a.flash(P + 'use');
  };
  S.push({
    level: 'pro', id: 'domain-map-deliverable', title: 'The Domain Map Deliverable', pillar: 'Deliverable', file: 'domain-map-deliverable.md',
    tag: 'Put everything you learned on <b>one page</b>, review it with the client, and keep it versioned.',
    code: N3.join('\n'),
    html:
      I(P + 'page', 20, 16, '<div class="tlearnadoma-p-ph"><b>Hoshi Foods · Domain map</b><span class="chip amber" id="' + P + 'pv"></span></div>', { w: 540, h: 372, cls: 'tlearnadoma-p-page hidden' }) +
      TILES.map(function (t) {
        return I(P + t[0], t[1], t[2], '<div class="hd">' + t[5] + '</div><div class="tlearnadoma-p-tb">' + t[6] + '</div>', { w: t[3], h: t[4], cls: 'card ' + t[7] + ' tlearnadoma-p-tile hidden' });
      }).join('') +
      I(P + 'rev', 580, 16, '<div class="hd">Client review</div>' +
        '<div class="tlearnadoma-p-li">' + REVIEW + ' comments, all fixed</div>' +
        '<div class="tlearnadoma-p-li">v1.0 · dated · owner: Aya</div>' +
        '<div class="tlearnadoma-p-li">Stored with the project documents</div>', { w: 200, cls: 'card green hidden' }) +
      I(P + 'use', 580, 196, '<div class="hd">Who uses it</div>' +
        '<div class="tlearnadoma-p-li">New joiner Rin: first ticket in <b>' + ONBOARD[1] + '</b> days, not ' + ONBOARD[0] + ' days</div>' +
        '<div class="tlearnadoma-p-li">Estimates and change requests</div>' +
        '<div class="tlearnadoma-p-li">Where IT and AI can help</div>', { w: 200, cls: 'card blue hidden' }) +
      moral('m3', 'One page the client and the team both agree on'),
    steps: steps([
      [at3('# The Domain Map Deliverable', 'One page that sums up how the business works', '# Build it from what you learned'), 'At the end of discovery, Aya’s team delivers a <b>domain map</b>: one page that sums up how Hoshi Foods works.', 3800],
      [at3('- Actors and money: who pays whom, for what'), 'First, <b>actors and money</b>: makers, Hoshi Foods and 1,200 customers, with ¥4,800M of sales at a 15% margin.', 3800],
      [at3('- Key processes: order to cash'), 'Then the <b>key processes</b>, from order to cash, linked to the full 業務フロー図.', 3400],
      [at3('- Systems and data: 5 systems, 3 retyped flows'), '<b>Systems and data</b>: 5 systems, and the 3 flows still retyped by hand.', 3400],
      [at3('- KPIs with formulas, rules and risks'), 'The <b>KPIs</b> with their formulas, and the <b>rules and risks</b> that shape the work.', 3600],
      [at3('- Top glossary terms and open questions'), 'The <b>glossary</b> and the open questions, each with an owner and a date. Unknowns are shown, not hidden.', 3800],
      [at3('# Review it with the client', '- 6 comments in the review, all fixed', '- v1.0 saved with a date and an owner'), 'The client <b>reviews</b> it: 6 comments, all fixed. Version 1.0 is saved with a date and an owner.', 3800],
      [at3('# Who uses it', '- New joiners: first real ticket in 4 days, not 10', '- Estimates and change requests', '- Choosing where IT and AI can help'), '<b>Who uses it?</b> New joiners like Rin start faster, and the team uses it for estimates, change requests and choosing where IT and AI can help.', 4400],
      [at3('# Takeaway', '- One page the client and the team both agree on'), 'One page the <b>client and the team</b> both agree on.', 3200]
    ], paint3)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'first-two-weeks-japan': {
      facts: [
        ['業務ヒアリング', 'Business hearing: structured interviews with each department about how work is done today'],
        ['業務フロー図', 'Business flow diagram, usually swimlanes by department; drawn as-is (現行) and to-be (新)'],
        ['議事録', 'Minutes of a meeting, sent soon after and confirmed by the client; the written record of what was agreed'],
        ['持ち帰り', 'Taking a question back to check internally before answering; common and normal, so plan time for it'],
        ['質問票 / QA表', 'Question sheet sent in advance, and a Q&A list that tracks each open question, owner and answer']
      ],
      pitfalls: [
        'Expecting final answers in the first meeting: decisions often need internal agreement first.',
        'Skipping minutes because “everyone was there”: memories differ two weeks later.',
        'Asking only the project contact, not the people who do the daily work.',
        'Drawing the flow diagram alone and showing it only when it is “finished”.'
      ],
      uses: [
        'Planning the discovery phase of a system project in Japan.',
        'Setting client expectations: what you need from them, and when.',
        'Producing inputs for requirements and basic design (要件定義 / 基本設計).'
      ],
      interview: [
        { q: 'How would you plan the first two weeks on a new client project in Japan?', a: 'Read existing documents, hold a kickoff, send questions in advance, run hearings per department, send minutes the next morning, draw the as-is flow and glossary, review them with the client, and track open questions with owners.' },
        { q: 'A client contact keeps saying they will check and come back. How do you handle it?', a: 'Treat it as normal: log each item in the Q&A list with an owner and a date, follow up politely, and keep work moving on the confirmed parts.' }
      ]
    },
    'misunderstanding-sprint': {
      facts: [
        ['ケース / バラ', 'Case and loose pieces: wholesale quantities are often in cases, retail in pieces'],
        ['入数 (irisu)', 'Number of pieces in one case or pack; a key product master field'],
        ['Unit of measure', 'Every quantity needs one: pieces, cases, kg, litres; conversions belong in master data'],
        ['Acceptance test', 'A test written with the client’s real example: given, when, then'],
        ['Sprint review', 'The end-of-sprint demo where users try the increment; the last cheap moment to catch a misunderstanding']
      ],
      pitfalls: [
        'Made-up test data (1, 2, 3) that hides scale and unit errors.',
        'Tickets that name a field (“quantity”) without its unit, range or example.',
        'Blaming the client for not saying it: asking is the team’s job.',
        'Fixing the code but not the glossary, so the next team repeats the mistake.'
      ],
      uses: [
        'Writing tickets with a real example and units in the acceptance criteria.',
        'Running a short retrospective with a root cause and a process change.',
        'Adding unit and conversion fields to the data model early.'
      ],
      interview: [
        { q: 'Tell me about a requirement misunderstanding and what you changed afterwards.', a: 'Describe the assumption, how it was found, the cost, the root cause (no glossary entry, invented test data), and the fix: glossary, real examples, acceptance tests.' },
        { q: 'How do you catch unit and meaning errors before the demo?', a: 'Ask “of what?” for every number, use real client documents as examples, and write acceptance tests with the client’s own numbers.' }
      ]
    },
    'domain-map-deliverable': {
      facts: [
        ['Domain map', 'A one-page overview of a business: actors, money, processes, systems, KPIs, rules, terms and open questions'],
        ['Context diagram', 'A picture of the system or business with the people and systems around it'],
        ['Versioning', 'Each release has a version, a date, an owner and a change list'],
        ['Living document', 'Updated as the team learns, instead of written once and forgotten'],
        ['Traceability', 'Each part links to the detailed source: flow diagrams, glossary, KPI sheet, risk register']
      ],
      pitfalls: [
        'Too much detail: the map points to the details; it does not replace them.',
        'Hiding open questions to look finished; they are the most useful part.',
        'No owner, so it is out of date a month later.',
        'Writing it only in the vendor’s language; use the client’s own terms (JP / EN).'
      ],
      uses: [
        'Onboarding new team members in a day instead of weeks.',
        'Scoping estimates, change requests and AI use cases.',
        'A shared starting point for requirements and basic design reviews.'
      ],
      interview: [
        { q: 'What would you put on a one-page domain map for a new client?', a: 'Who pays whom and for what, the key processes, systems and data flows, the main KPIs with formulas, key rules and risks, top glossary terms, and open questions with owners.' },
        { q: 'How do you keep a domain map useful after the first month?', a: 'Give it an owner, version it, update it after each hearing or change request, and use it in onboarding and estimates so people notice when it is wrong.' }
      ]
    }
  });
})();
