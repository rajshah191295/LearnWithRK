/* How to Learn a New Domain Fast track: Foundations lessons (level 'core'):
 * why domain knowledge matters, the five questions, building a glossary.
 * Running example: Hoshi Foods (a regional food wholesaler in Osaka) and its vendor Sakura Systems
 * (Aya, team lead; Ken, developer). People, companies and figures are fictional examples.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by their FULL
 * text (at(...) throws if a line is missing, and identical strings translate identically).
 * Every step paints its full end state from a visibility table (VIS: key -> [first step, last step]),
 * so a deep link lands on the same picture as playback. Every class and id starts with tlearnadoma-c-
 * (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tlearnadoma-c-';
  var TONES = 'gray blue green red amber purple';

  /* ids('a b') -> 'tlearnadoma-c-a tlearnadoma-c-b' */
  var ids = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var tone = function (a, keys, t) { a.rm(ids(keys), TONES); a.add(ids(keys), t); };
  /* show every key whose [from, to] range holds step k, hide the rest */
  var vis = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      if (k >= r[0] && k <= r[1]) a.show(P + key); else a.hide(P + key);
    });
  };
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
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  /* run fn(a, k) for every step k of a lesson, so each step repaints everything */
  var steps = function (list, paint) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { paint(a, k); } };
    });
  };

  var S = [];

  /* ======================= 1. Why Domain Knowledge Matters ======================= */
  var N1 = [
    '# Why Domain Knowledge Matters',
    'Code does what we understood, not what the business needs',
    '',
    '# The invoice ticket',
    '- Ticket: one monthly invoice per customer',
    '- Ken sums deliveries by calendar month',
    '- Tests pass: the code does what Ken wrote',
    '',
    '# The missing rule',
    '- Hoshi Foods closes its books on the 20th (締め日)',
    '- Nov 21 and Nov 28 belong on the next invoice',
    '- Same clean code, wrong answer: ¥250,000 vs ¥120,000',
    '',
    '# Cost of finding it late',
    '- Found in a requirements talk: a few minutes',
    '- Found after go-live: fixes, new invoices, lost trust',
    '',
    '# Ask better questions',
    '- “When do you close the month?”',
    '- “What if the 20th is a holiday?”',
    '- “Who checks an invoice before it goes out?”',
    '',
    '# Takeaway',
    '- Learn the business rules before you trust your code'
  ];
  var at1 = finder(N1, 'why-domain-knowledge');
  var CLOSE = 20;
  var DELIV = [{ label: 'Nov 18', day: 18, yen: 120000 }, { label: 'Nov 21', day: 21, yen: 80000 }, { label: 'Nov 28', day: 28, yen: 50000 }];
  var sum = function (rows) { return rows.reduce(function (s, r) { return s + r.yen; }, 0); };
  var IN_P = DELIV.filter(function (d) { return d.day <= CLOSE; }), NEXT_P = DELIV.filter(function (d) { return d.day > CLOSE; });
  /* illustrative relative cost of fixing one wrong rule, by the phase where it is found */
  var COST = [1, 3, 10, 25, 60];
  var PHASE = ['Requirements', 'Design', 'Build', 'Test', 'Live'];
  if (sum(DELIV) !== 250000 || sum(IN_P) !== 120000 || sum(NEXT_P) !== 130000 || NEXT_P.length !== 2 ||
      COST[4] / COST[0] !== 60 || COST.length !== PHASE.length) throw new Error('why-domain-knowledge: data drifted');
  var HOME1 = DELIV.map(function (d, k) { return [34, 150 + k * 40]; });
  var DEST1 = DELIV.map(function (d, k) { return d.day <= CLOSE ? [554, 96] : [554, 252 + (k - IN_P.length) * 40]; });
  var V1 = {
    tk: [0, 6], dv: [0, 2], d0: [0, 7], d1: [0, 7], d2: [0, 7], ken: [1, 6], rule: [2, 5],
    ba: [3, 7], bb: [3, 7], sa: [4, 7], sb: [4, 7], cost: [6, 7], qs: [7, 7], m1: [8, 8]
  };
  var paint1 = function (a, k) {
    vis(a, k, V1);
    DELIV.forEach(function (d, j) { var p = k >= 3 ? DEST1[j] : HOME1[j]; a.move(P + 'd' + j, p[0], p[1]); });
    tone(a, 'ken', k >= 3 ? 'red' : 'blue');
    a.text(P + 'kst', k >= 5 ? 'code ✓ · business rule ✗' : k >= 3 ? '✗ 2 deliveries billed too early' : 'tests pass ✓');
    tone(a, 'kst', k >= 3 ? 'red' : 'green');
    a[k >= 5 && k <= 6 ? 'add' : 'rm'](P + 'rule', 'glow');
    COST.forEach(function (c, j) { a.css(P + 'cb' + j, 'height', (k >= 6 ? Math.round(c / COST[4] * 120) : 2) + 'px'); });
    a[k >= 6 ? 'add' : 'rm'](P + 'cc4', 'tlearnadoma-c-hot');
    if (k === 1) a.flash(P + 'kst');
    if (k === 2) a.flash(P + 'rule');
    if (k === 4) a.flash(ids('sa sb'));
    if (k === 7) a.flash(P + 'qs');
  };
  S.push({
    level: 'core', id: 'why-domain-knowledge', title: 'Why Domain Knowledge Matters', pillar: 'Mindset', file: 'why-domain-knowledge.md',
    tag: 'Clean code can still give the <b>wrong answer</b> when one business rule is missing.',
    code: N1.join('\n'),
    html:
      I(P + 'tk', 20, 20, '<div class="hd">ticket #112 · Ken</div><div class="tlearnadoma-c-big">One monthly invoice per customer</div>', { w: 250, cls: 'card blue hidden' }) +
      I(P + 'dv', 20, 106, '<div class="hd">Café Mori · deliveries</div>', { w: 250, h: 170, cls: 'card gray hidden' }) +
      DELIV.map(function (d, k) {
        return I(P + 'd' + k, HOME1[k][0], HOME1[k][1], '<b>' + d.label + '</b><span>' + yen(d.yen) + '</span>', { w: 222, cls: 'tlearnadoma-c-dl hidden' });
      }).join('') +
      I(P + 'ken', 290, 20, '<div class="hd">Ken’s code</div><div class="tlearnadoma-c-mono">sum(deliveries in Nov)</div>' +
        '<div class="tlearnadoma-c-tot">= <b>' + yen(sum(DELIV)) + '</b></div><div class="tlearnadoma-c-st green" id="' + P + 'kst"></div>', { w: 230, cls: 'card blue hidden' }) +
      I(P + 'rule', 290, 176, '<div class="hd">Hoshi Foods accounting</div><div>Closing date (締め日): the <b>20th</b></div>' +
        '<div class="tlearnadoma-c-sm">One invoice covers Oct 21 – Nov 20</div>', { w: 230, cls: 'card amber hidden' }) +
      I(P + 'ba', 540, 20, '<div class="hd">invoice to Nov 20</div><div class="tlearnadoma-c-sum hidden" id="' + P + 'sa">' + yen(sum(IN_P)) + '</div>', { w: 242, h: 136, cls: 'card green hidden' }) +
      I(P + 'bb', 540, 170, '<div class="hd">invoice to Dec 20</div><div class="tlearnadoma-c-sum hidden" id="' + P + 'sb">' + yen(sum(NEXT_P)) + '</div>', { w: 242, h: 174, cls: 'card purple hidden' }) +
      I(P + 'cost', 20, 176, '<div class="hd">cost to fix one wrong rule (illustrative)</div><div class="tlearnadoma-c-cols">' +
        COST.map(function (c, j) {
          return '<div class="tlearnadoma-c-col" id="' + P + 'cc' + j + '"><i id="' + P + 'cb' + j + '"></i><span>' + PHASE[j] + '</span></div>';
        }).join('') + '</div>', { w: 500, h: 208, cls: 'card gray hidden' }) +
      I(P + 'qs', 20, 20, '<div class="hd">Ken’s better questions</div>' +
        '<div class="tlearnadoma-c-q">When do you close the month?</div>' +
        '<div class="tlearnadoma-c-q">What if the 20th is a holiday?</div>' +
        '<div class="tlearnadoma-c-q">Who checks an invoice before it goes out?</div>', { w: 500, cls: 'card blue hidden' }) +
      moral('m1', 'Learn the business rules before you trust your code'),
    steps: steps([
      [at1('# Why Domain Knowledge Matters', '# The invoice ticket', '- Ticket: one monthly invoice per customer'), 'Ken, a developer at Sakura Systems, gets a simple ticket from Hoshi Foods: <b>one monthly invoice</b> per customer.'],
      [at1('- Ken sums deliveries by calendar month', '- Tests pass: the code does what Ken wrote'), 'Ken adds up all of November’s deliveries for Café Mori: <b>¥250,000</b>. The tests pass, because they test what Ken wrote.'],
      [at1('# The missing rule', '- Hoshi Foods closes its books on the 20th (締め日)'), 'Then Hoshi Foods accounting reviews it. Their invoices do not follow the calendar: the <b>closing date (締め日) is the 20th</b>.'],
      [at1('- Nov 21 and Nov 28 belong on the next invoice'), 'So the deliveries on <b>Nov 21 and Nov 28</b> belong on the next invoice, which closes on Dec 20.', 3800],
      [at1('- Same clean code, wrong answer: ¥250,000 vs ¥120,000'), 'The right invoice is <b>¥120,000</b>, not ¥250,000. Café Mori would have been billed ¥130,000 too early.', 3800],
      [at1('Code does what we understood, not what the business needs'), 'Nothing was wrong with the code. The <b>business rule</b> was missing. Code does what we understood.', 3600],
      [at1('# Cost of finding it late', '- Found in a requirements talk: a few minutes', '- Found after go-live: fixes, new invoices, lost trust'), 'The later a wrong rule is found, the more it costs: a question in week one versus <b>new invoices and lost trust</b> after go-live.', 3800],
      [at1('# Ask better questions', '- “When do you close the month?”', '- “What if the 20th is a holiday?”', '- “Who checks an invoice before it goes out?”'), 'An engineer who knows the domain asks <b>better questions</b> before writing a single line.', 3600],
      [at1('# Takeaway', '- Learn the business rules before you trust your code'), 'Learn the <b>business rules</b> before you trust your code.', 3200]
    ], paint1)
  });

  /* ======================= 2. The Five Questions ======================= */
  var N2 = [
    '# The Five Questions',
    'Answer five questions in your first week',
    '',
    '# 1. Who pays?',
    '- About 1,200 supermarkets and restaurants',
    '# 2. For what?',
    '- Fresh and frozen food, next-morning delivery, small lots',
    '# 3. How does money flow?',
    '- Customers pay Hoshi; Hoshi pays the makers',
    '- Invoices close on the 20th, paid by the end of next month',
    '# 4. Key processes?',
    '- Order → pick → ship → deliver → invoice → collect',
    '# 5. Key numbers?',
    '- Sales ¥4,800M a year, gross margin 15% = ¥720M',
    '- 40 trucks, about 3,000 products',
    '',
    '# One-page canvas',
    '- One cell per question, checked with the client',
    '- Unknowns written as questions, not guesses',
    '',
    '# Takeaway',
    '- Follow the customer, the goods and the money first'
  ];
  var at2 = finder(N2, 'five-questions');
  var SALES = 4800, MARGIN = 15, GP = SALES * MARGIN / 100, CUSTOMERS = 1200, TRUCKS = 40;
  var PROC = ['Order', 'Pick', 'Ship', 'Deliver', 'Invoice', 'Collect'];
  if (GP !== 720 || 100 - MARGIN !== 85 || PROC.length !== 6 || CUSTOMERS !== 1200 || TRUCKS !== 40) throw new Error('five-questions: data drifted');
  var cell = function (n, x, y, w, h, q, ans) {
    return I(P + 'c' + n, x, y, '<div class="hd">' + q + '</div><div class="tlearnadoma-c-ans hidden" id="' + P + 'a' + n + '">' + ans + '</div>', { w: w, h: h, cls: 'card gray hidden' });
  };
  var node = function (key, x, title, sub) {
    return I(P + key, x, 24, '<div class="hd center">' + title + '</div><div class="tlearnadoma-c-sub">' + sub + '</div>', { w: 190, cls: 'card blue hidden' });
  };
  var V2 = {
    c1: [0, 7], c2: [0, 7], c3: [0, 7], c4: [0, 7], c5: [0, 7],
    a1: [1, 7], cu: [1, 7], a2: [2, 7], mk: [2, 7], hs: [2, 7], lg: [2, 7], lm: [3, 7],
    a3: [3, 7], a4: [4, 7], a5: [5, 7], bar: [6, 7], rv: [7, 7], m2: [8, 8]
  };
  var paint2 = function (a, k) {
    vis(a, k, V2);
    a[k >= 2 && k <= 7 ? 'add' : 'rm'](ids('g0 g1'), 'drawn');
    a[k >= 3 && k <= 7 ? 'add' : 'rm'](ids('w0 w1'), 'drawn');
    for (var n = 1; n <= 5; n++) tone(a, 'c' + n, k >= 7 ? 'green' : k >= n ? 'blue' : 'gray');
    if (k === 3) { a.send(P + 'cu', P + 'hs', '¥'); a.later(800, function () { a.send(P + 'hs', P + 'mk', '¥'); }); }
    if (k === 4) PROC.forEach(function (p, j) { a.later(200 * j, function () { a.flash(P + 'p' + j); }); });
    if (k === 6) a.flash(P + 'bk');
    if (k >= 1 && k <= 5) a.flash(P + 'a' + k);
  };
  S.push({
    level: 'core', id: 'five-questions', title: 'The Five Questions', pillar: 'Framework', file: 'five-questions.md',
    tag: 'Who pays, for what, how money flows, the key processes and the key numbers: a <b>one-page canvas</b> of the business.',
    code: N2.join('\n'),
    html:
      svg(wire(P + 'g0', 'M212 50 L298 50', { cls: 'tlearnadoma-c-wg' }) + wire(P + 'g1', 'M502 50 L588 50', { cls: 'tlearnadoma-c-wg' }) +
        wire(P + 'w1', 'M588 82 L502 82', { cls: 'tlearnadoma-c-wm' }) + wire(P + 'w0', 'M298 82 L212 82', { cls: 'tlearnadoma-c-wm' })) +
      node('mk', 20, 'Makers', 'farms · food factories') +
      node('hs', 305, 'Hoshi Foods', 'wholesaler · Osaka') +
      node('cu', 590, 'Customers', 'shops · restaurants') +
      I(P + 'lg', 20, 114, '<span class="chip green">goods →</span>', { cls: 'hidden' }) +
      I(P + 'lm', 140, 114, '<span class="chip amber">← money</span>', { cls: 'hidden' }) +
      I(P + 'rv', 540, 114, '<span class="chip green">✓ checked with Hoshi Foods</span>', { cls: 'hidden' }) +
      cell(1, 20, 152, 245, 102, '1 · Who pays?', 'About <b>1,200</b> supermarkets and restaurants') +
      cell(2, 277, 152, 245, 102, '2 · For what?', 'Fresh and frozen food, delivered next morning in small lots') +
      cell(3, 534, 152, 246, 102, '3 · How does money flow?', 'Invoices close on the 20th, paid by the end of next month') +
      I(P + 'c4', 20, 264, '<div class="hd">4 · Key processes?</div><div class="tlearnadoma-c-flow hidden" id="' + P + 'a4">' +
        PROC.map(function (p, j) { return '<span class="chip blue" id="' + P + 'p' + j + '">' + p + '</span>'; }).join('<i>→</i>') +
        '</div>', { w: 502, h: 128, cls: 'card gray hidden' }) +
      I(P + 'c5', 534, 264, '<div class="hd">5 · Key numbers?</div><div class="tlearnadoma-c-ans hidden" id="' + P + 'a5">' +
        '<div>Sales <b>¥4,800M</b> a year</div><div>Gross margin 15% = <b>¥720M</b></div><div>40 trucks · ~3,000 products</div></div>' +
        '<div class="tlearnadoma-c-bar hidden" id="' + P + 'bar"><i style="width:' + (100 - MARGIN) + '%">¥85 to makers</i><i id="' + P + 'bk" style="width:' + MARGIN + '%">¥15</i></div>',
        { w: 246, h: 128, cls: 'card gray hidden' }) +
      moral('m2', 'Follow the customer, the goods and the money first'),
    steps: steps([
      [at2('# The Five Questions', 'Answer five questions in your first week'), 'Aya’s team starts on the Hoshi Foods project. Before any code, Aya answers <b>five questions</b> on one page.'],
      [at2('# 1. Who pays?', '- About 1,200 supermarkets and restaurants'), '<b>Who pays?</b> About 1,200 supermarkets and restaurants. They are the customers whose orders drive everything.'],
      [at2('# 2. For what?', '- Fresh and frozen food, next-morning delivery, small lots'), '<b>For what?</b> Not just food: fresh and frozen goods, delivered <b>next morning</b>, in small lots. That is the service they pay for.', 3800],
      [at2('# 3. How does money flow?', '- Customers pay Hoshi; Hoshi pays the makers', '- Invoices close on the 20th, paid by the end of next month'), '<b>How does money flow?</b> Goods go one way, money comes back the other. Invoices close on the 20th and are paid by the end of next month.', 4000],
      [at2('# 4. Key processes?', '- Order → pick → ship → deliver → invoice → collect'), '<b>Key processes:</b> order, pick, ship, deliver, invoice, collect. Every system the team builds touches one of these.', 3800],
      [at2('# 5. Key numbers?', '- Sales ¥4,800M a year, gross margin 15% = ¥720M', '- 40 trucks, about 3,000 products'), '<b>Key numbers:</b> ¥4,800M of sales a year, 40 trucks, about 3,000 products.'],
      [at2('- Sales ¥4,800M a year, gross margin 15% = ¥720M'), 'Of every ¥100 of sales, about ¥85 goes to the makers. Hoshi keeps <b>¥15</b>: ¥720M a year pays every truck, warehouse and salary.', 4000],
      [at2('# One-page canvas', '- One cell per question, checked with the client', '- Unknowns written as questions, not guesses'), 'Aya checks the page <b>with the client</b>. Anything still unknown is written as a question, not a guess.', 3600],
      [at2('# Takeaway', '- Follow the customer, the goods and the money first'), 'Follow the <b>customer, the goods and the money</b> first.', 3200]
    ], paint2)
  });

  /* ======================= 3. Building a Glossary ======================= */
  var N3 = [
    '# Building a Glossary',
    'Every domain has its own words',
    '',
    '# Collect',
    '- Write down every new word you hear',
    '- From mails, forms, screens and meetings',
    '',
    '# Define',
    '- Term (日本語) · English · meaning · owner',
    '- 受注 juchū = order received',
    '',
    '# Synonyms: many words, one thing',
    '- “PO”, “order” and 受注: pick one preferred term',
    '',
    '# Homonyms: one word, two things',
    '- “delivery”: the truck leaves (出荷) or arrives (納品)?',
    '- Hoshi bills on the 納品 date: Nov 21 goes on the next invoice',
    '',
    '# Keep it alive',
    '- 請求 invoice · 締め日 closing date (the 20th)',
    '- Each term has an owner, an example and a version',
    '- Use the same words in tickets, screens and tests',
    '',
    '# Takeaway',
    '- One word, one meaning, written down'
  ];
  var at3 = finder(N3, 'glossary-building');
  var SHIP_DAY = 20, ARRIVE_DAY = 21;
  if (!(SHIP_DAY <= CLOSE && ARRIVE_DAY > CLOSE)) throw new Error('glossary-building: data drifted');
  /* stickies: text, home x, y, row they end in */
  var STK = [['受注', 38, 60, 0], ['PO', 150, 70, 0], ['order', 50, 128, 0], ['出荷', 150, 138, 1],
    ['delivery', 36, 200, 2], ['納品', 150, 212, 2], ['請求', 46, 270, 3], ['締め日', 140, 278, 4]];
  var ROWS = [
    ['受注', 'juchū', 'order received', 'A customer order accepted by Sales', 'Sales'],
    ['出荷', 'shukka', 'shipment', 'Goods leave our warehouse', 'Warehouse'],
    ['納品', 'nōhin', 'delivery', 'Goods arrive at the customer', 'Sales'],
    ['請求', 'seikyū', 'invoice', 'Monthly bill sent to a customer', 'Accounting'],
    ['締め日', 'shimebi', 'closing date', 'Last day of a billing period: the 20th', 'Accounting']
  ];
  var ROW_Y = function (r) { return 56 + r * 50; };
  /* the step at which each row appears, and each sticky is filed */
  var ROW_AT = [1, 4, 4, 5, 5];
  var STK_AT = [1, 2, 2, 4, 4, 4, 5, 5];
  if (ROWS.length !== ROW_AT.length || STK.length !== STK_AT.length) throw new Error('glossary-building: tables drifted');
  var V3 = { heard: [0, 7], th: [1, 7], syn: [2, 7], hm: [3, 5], hr: [4, 5], ft: [6, 7], use: [7, 7], m3: [8, 8] };
  ROWS.forEach(function (r, j) { V3['r' + j] = [ROW_AT[j], 7]; });
  STK.forEach(function (s, j) { V3['s' + j] = [0, STK_AT[j] - 1]; });
  var paint3 = function (a, k) {
    vis(a, k, V3);
    STK.forEach(function (s, j) {
      if (k >= STK_AT[j]) a.move(P + 's' + j, 280, ROW_Y(s[3]) + 6); else a.move(P + 's' + j, s[1], s[2]);
    });
    tone(a, 's4', k === 3 ? 'red' : 'amber');
    a[k === 3 ? 'add' : 'rm'](ids('s3 s5'), 'glow');
    ROWS.forEach(function (r, j) { tone(a, 'r' + j, k >= 7 ? 'green' : 'blue'); a[k >= 6 ? 'add' : 'rm'](P + 'r' + j, 'tlearnadoma-c-own'); });
    if (k === 3) a.flash(P + 's4', 'shake');
    if (k === 2) a.flash(P + 'r0');
    if (k === 4) a.flash(ids('r1 r2'));
    if (k === 5) a.flash(ids('r3 r4'));
  };
  S.push({
    level: 'core', id: 'glossary-building', title: 'Building a Glossary', pillar: 'Language', file: 'glossary-building.md',
    tag: 'Collect every new word, define it once in Japanese and English, and fix <b>synonyms and homonyms</b>: one word, one meaning.',
    code: N3.join('\n'),
    html:
      I(P + 'heard', 20, 20, '<div class="region-l">heard in week 1</div>', { w: 224, h: 310, cls: 'region hidden' }) +
      STK.map(function (s, j) { return I(P + 's' + j, s[1], s[2], s[0], { cls: 'tlearnadoma-c-stk amber hidden' }); }).join('') +
      I(P + 'th', 258, 20, '<span>Term</span><span>English</span><span>Meaning</span><span>Owner</span>', { w: 522, cls: 'tlearnadoma-c-gr tlearnadoma-c-th hidden' }) +
      ROWS.map(function (r, j) {
        return I(P + 'r' + j, 258, ROW_Y(j), '<span><b>' + r[0] + '</b><small>' + r[1] + '</small></span><span>' + r[2] +
          (j === 0 ? '<small class="hidden" id="' + P + 'syn">also: PO, order</small>' : '') + '</span><span>' + r[3] + '</span><span class="tlearnadoma-c-ow">' + r[4] + '</span>',
          { w: 522, cls: 'tlearnadoma-c-gr blue hidden' });
      }).join('') +
      I(P + 'hm', 258, 310, '<div class="hd">“delivery” = ?</div><div class="tlearnadoma-c-two">' +
        '<span>Warehouse: the truck leaves on <b>Nov 20</b> (出荷)</span><span>Sales: the customer receives it on <b>Nov 21</b> (納品)</span></div>' +
        '<div class="tlearnadoma-c-sm hidden" id="' + P + 'hr">Hoshi bills on the 納品 date, so it goes on the invoice that closes Dec 20.</div>',
        { w: 522, cls: 'card red hidden' }) +
      I(P + 'ft', 258, 312, '<div class="hd">glossary v1.0 · reviewed by Hoshi Foods ✓</div><div>Each term has an <b>owner</b>, an example and a version.</div>', { w: 522, cls: 'card green hidden' }) +
      I(P + 'use', 20, 346, '<span class="chip purple">Used in tickets · screens · tests · DB columns</span>', { cls: 'hidden' }) +
      moral('m3', 'One word, one meaning, written down'),
    steps: steps([
      [at3('# Building a Glossary', 'Every domain has its own words', '# Collect', '- Write down every new word you hear', '- From mails, forms, screens and meetings'), 'After week one, Ken’s notebook is full of new words from mails, forms and meetings. Step one: <b>collect</b> them all.', 3600],
      [at3('# Define', '- Term (日本語) · English · meaning · owner', '- 受注 juchū = order received'), 'Step two: <b>define</b> each one. A row has the Japanese term, the English, a plain meaning and an owner.', 3600],
      [at3('# Synonyms: many words, one thing', '- “PO”, “order” and 受注: pick one preferred term'), '<b>Synonyms:</b> “PO”, “order” and 受注 all mean the same thing. Pick one preferred term and list the others.', 3600],
      [at3('# Homonyms: one word, two things', '- “delivery”: the truck leaves (出荷) or arrives (納品)?'), '<b>Homonyms</b> are worse. To the warehouse, “delivery” means the truck leaves; to Sales, it means the customer receives the goods.', 4000],
      [at3('- Hoshi bills on the 納品 date: Nov 21 goes on the next invoice'), 'Split it into two terms: <b>出荷 shipment</b> on Nov 20 and <b>納品 delivery</b> on Nov 21. With a closing date of the 20th, that one day moves the sale to the next invoice.', 4400],
      [at3('# Keep it alive', '- 請求 invoice · 締め日 closing date (the 20th)'), 'Add <b>請求 invoice</b> and <b>締め日 closing date</b>. Now the money words are as clear as the goods words.'],
      [at3('- Each term has an owner, an example and a version'), 'Each term has an <b>owner</b> who can answer questions, an example and a version. Hoshi Foods reviews the list.', 3600],
      [at3('- Use the same words in tickets, screens and tests'), 'Then the team uses the <b>same words</b> everywhere: tickets, screen labels, tests and database columns.', 3600],
      [at3('# Takeaway', '- One word, one meaning, written down'), '<b>One word, one meaning</b>, written down.', 3200]
    ], paint3)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-domain-knowledge': {
      facts: [
        ['Business rule', 'A rule the business follows, such as a closing date, a price rule or an approval limit'],
        ['Closing date (締め日)', 'In Japan many B2B invoices are grouped by a closing date (for example the 20th or month end), not the calendar month'],
        ['Requirements defect', 'A mistake in what was asked for or understood; code can pass every test and still be wrong'],
        ['Cost of late fixes', 'A rule of thumb: the later a defect is found, the more it costs to fix, because more work is built on it']
      ],
      pitfalls: [
        'Assuming the calendar month, the normal tax rate or the normal working day without asking.',
        'Writing tests from your own understanding: they then confirm the same mistake.',
        'Treating domain questions as “not my job” because a business analyst exists.'
      ],
      uses: [
        'Before estimating a ticket, list the business rules it depends on and check each one with the client.',
        'In design reviews, ask for one real example (a real invoice, a real order) and walk it through the design.'
      ],
      interview: [
        { q: 'Tell me about a bug that was not a coding mistake.', a: 'Describe a case where the code did what was written but the rule was misunderstood, how you found it, and the question you now ask early to prevent it.' },
        { q: 'Why should a developer learn the business?', a: 'Because the right answer depends on rules the code cannot know. Knowing them lets you ask better questions, spot wrong requirements early and avoid expensive rework.' }
      ]
    },
    'five-questions': {
      facts: [
        ['Who pays?', 'The customer whose money keeps the business alive; it may not be the user'],
        ['For what?', 'The value they really buy, often a service (speed, reliability), not just the product'],
        ['Money flow', 'Who pays whom, when, and on what terms; follow it opposite to the goods'],
        ['Gross margin', 'Sales minus the cost of goods, as a share of sales: (sales − cost) ÷ sales'],
        ['Value chain', 'The steps from supplier to customer that add value: buy, store, pick, ship, deliver, bill']
      ],
      pitfalls: [
        'Mixing up the user and the payer: in many systems they are different people.',
        'Copying numbers without units or a period (“4,800” of what, per what?).',
        'Writing guesses as facts on the canvas instead of open questions.'
      ],
      uses: [
        'First week on any client project: fill the canvas and review it with the client.',
        'Onboarding a new team member: hand them the one-page canvas before the code.'
      ],
      interview: [
        { q: 'You join a project in an industry you do not know. What do you do first?', a: 'Find out who pays, for what, how money flows, the key processes and the key numbers; put them on one page and check it with the client.' },
        { q: 'Why does a developer need the margin of the business?', a: 'It shows what really matters: in a low-margin business small errors or delays eat the profit, so accuracy and efficiency features carry great value.' }
      ]
    },
    'glossary-building': {
      facts: [
        ['Glossary (用語集)', 'A shared list of terms with one agreed meaning each'],
        ['Synonym', 'Several words for one thing: choose one preferred term, list the others'],
        ['Homonym', 'One word for several things: split it into separate terms'],
        ['Ubiquitous language', 'An idea from domain-driven design: the same terms in talk, documents and code'],
        ['出荷 / 納品', 'Shipment (leaves our warehouse) / delivery (arrives at the customer)']
      ],
      pitfalls: [
        'Translating word by word: the English word “delivery” hides two different Japanese terms.',
        'A glossary nobody owns: it goes stale within weeks.',
        'Defining terms with other undefined terms.'
      ],
      uses: [
        'Naming database columns and API fields (shipped_at vs delivered_at).',
        'Keeping Japanese and English documents, UI labels and tests consistent across a bilingual team.'
      ],
      interview: [
        { q: 'How do you handle terms that mean different things to different departments?', a: 'Treat it as a homonym: split it into two named terms, write a definition and owner for each, and use the new names in tickets, code and screens.' },
        { q: 'What goes into a good glossary entry?', a: 'The term (and its Japanese form), a plain definition, synonyms, an example, an owner who can answer questions, and a version or date.' }
      ]
    }
  });
})();
