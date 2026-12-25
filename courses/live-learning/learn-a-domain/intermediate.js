/* How to Learn a New Domain Fast track: Intermediate lessons (level 'mid'):
 * reading a business process (swimlanes, as-is / to-be), interviewing clients and users,
 * mapping systems and data.
 * Running example: Hoshi Foods (a regional food wholesaler in Osaka) and its vendor Sakura Systems
 * (Aya, team lead; Ken, developer). People, companies and figures are fictional examples.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by their FULL
 * text (at(...) throws if a line is missing, and identical strings translate identically).
 * Every step paints its full end state from a visibility table (VIS: key -> [first step, last step]),
 * so a deep link lands on the same picture as playback. Every class and id starts with tlearnadoma-m-
 * (CSS: intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tlearnadoma-m-';
  var TONES = 'gray blue green red amber purple';

  var ids = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var tone = function (a, keys, t) { a.rm(ids(keys), TONES); a.add(ids(keys), t); };
  var vis = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      if (k >= r[0] && k <= r[1]) a.show(P + key); else a.hide(P + key);
    });
  };
  var drawn = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      a[k >= r[0] && k <= r[1] ? 'add' : 'rm'](P + key, 'drawn');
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
  var steps = function (list, paint) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { paint(a, k); } };
    });
  };

  var S = [];

  /* ======================= 1. Reading a Business Process ======================= */
  var N1 = [
    '# Reading a Business Process',
    'A swimlane shows who does what, in order',
    '',
    '# Swimlanes',
    '- One lane per role or department',
    '- Boxes are tasks, diamonds are decisions',
    '- An arrow that crosses lanes is a handoff',
    '',
    '# As-is: how it works today',
    '- The customer faxes the order',
    '- Sales retypes it into the order system',
    '- Out of stock? Sales phones the customer',
    '- Accounting retypes the delivery slips',
    '',
    '# Count what hurts',
    '- Handoffs: 3, each a place to wait or lose data',
    '- Retyping: 6 min × 300 orders = 30 hours a day',
    '',
    '# To-be: how it should work',
    '- Orders arrive by web or EDI',
    '- The system checks stock; Sales handles exceptions',
    '- The invoice is built from the delivery data',
    '',
    '# Takeaway',
    '- Draw the as-is with the people who do the work'
  ];
  var at1 = finder(N1, 'reading-a-process');
  var LANES = ['Customer', 'Sales', 'Warehouse', 'Accounting'];
  var LANE_Y = 14, LANE_H = 70, COL_X = 132, COL_W = 108, BOX_W = 96;
  /* [lane, column, label, kind]  kind: t = task, m = manual retype, d = decision */
  /* [lane, column, label, kind, minutes of retyping per order] */
  var ASIS = [[0, 0, 'Fax order', 't', 0], [1, 1, 'Retype order', 'm', 4], [2, 2, 'In stock?', 'd', 0], [2, 3, 'Pick &amp; ship', 't', 0], [3, 4, 'Retype slips', 'm', 2], [3, 5, 'Send invoice', 't', 0]];
  var EXC = [1, 3, 'Phone customer', 't'];
  var TOBE = [[0, 0, 'Web / EDI order', 't'], [2, 2, 'Auto stock check', 't'], [2, 3, 'Pick &amp; ship', 't'], [3, 5, 'Invoice from data', 't']];
  var TOBE_EXC = [1, 3, 'Exceptions only', 't'];
  var handoffs = function (list) { var n = 0; for (var j = 1; j < list.length; j++) if (list[j][0] !== list[j - 1][0]) n++; return n; };
  var manual = function (list) { return list.filter(function (b) { return b[3] === 'm'; }).length; };
  var ORDERS = 300;
  var RETYPE_MIN = ASIS.filter(function (b) { return b[3] === 'm'; }).reduce(function (s, b) { return s + b[4]; }, 0);
  var HOURS = RETYPE_MIN * ORDERS / 60;
  if (handoffs(ASIS) !== 3 || handoffs(TOBE) !== 2 || manual(ASIS) !== 2 || manual(TOBE) !== 0 || RETYPE_MIN !== 6 || HOURS !== 30)
    throw new Error('reading-a-process: data drifted');
  var bx = function (b) { return [COL_X + b[1] * COL_W, LANE_Y + b[0] * LANE_H + 13]; };
  var BOX_H = 44;
  var box = function (key, b, extra) {
    var p = bx(b);
    return I(P + key, p[0], p[1], '<span>' + b[2] + '</span>', { w: BOX_W, h: BOX_H, cls: 'tlearnadoma-m-bx tlearnadoma-m-' + b[3] + ' ' + (extra || '') + ' hidden' });
  };
  /* elbow arrow from the right edge of box b0 to the left edge of box b1 (or down into it when same column) */
  var link = function (key, b0, b1, cls) {
    var p0 = bx(b0), p1 = bx(b1), y0 = p0[1] + BOX_H / 2, y1 = p1[1] + BOX_H / 2;
    var x0 = p0[0] + BOX_W, x1 = p1[0], xm = Math.round((x0 + x1) / 2);
    var d = y0 === y1 ? 'M' + x0 + ' ' + y0 + ' L' + x1 + ' ' + y1 : 'M' + x0 + ' ' + y0 + ' L' + xm + ' ' + y0 + ' L' + xm + ' ' + y1 + ' L' + x1 + ' ' + y1;
    return wire(P + key, d, { cls: cls || '' });
  };
  var excLink = function (key, from, to) {
    var p0 = bx(from), p1 = bx(to), x = p0[0] + BOX_W / 2;
    return wire(P + key, 'M' + x + ' ' + p0[1] + ' L' + x + ' ' + (p1[1] + BOX_H / 2) + ' L' + p1[0] + ' ' + (p1[1] + BOX_H / 2), { cls: 'tlearnadoma-m-wx' });
  };
  var stat = function (key, label) {
    return '<div class="tlearnadoma-m-srow"><span>' + label + '</span><b id="' + P + key + '"></b></div>';
  };
  var V1 = {
    lanes: [0, 8],
    a0: [1, 5], a1: [1, 5], a2: [2, 5], ax: [2, 5], a3: [3, 5], a4: [3, 5], a5: [3, 5],
    t0: [6, 8], t1: [6, 8], t2: [6, 8], t3: [6, 8], tx: [6, 8],
    st: [4, 8], m1: [8, 8]
  };
  var W1 = { l0: [1, 5], l1: [2, 5], lx: [2, 5], l2: [3, 5], l3: [3, 5], l4: [3, 5], k0: [6, 8], k1: [6, 8], k2: [6, 8], kx: [6, 8] };
  var paint1 = function (a, k) {
    vis(a, k, V1); drawn(a, k, W1);
    a[k >= 4 && k <= 5 ? 'add' : 'rm'](ids('l0 l1 l3'), 'tlearnadoma-m-hand');
    a[k === 5 ? 'add' : 'rm'](ids('a1 a4'), 'glow');
    a[k === 6 ? 'add' : 'rm'](ids('tx'), 'glow');
    a.text(P + 'sh', k >= 4 ? String(handoffs(ASIS)) + (k >= 6 ? ' → ' + handoffs(TOBE) : '') : '…');
    a.text(P + 'sm', k >= 5 ? String(manual(ASIS)) + (k >= 6 ? ' → ' + manual(TOBE) : '') : '…');
    a.text(P + 'sl', k >= 5 ? HOURS + ' h' + (k >= 6 ? ' → 0 h' : '') : '…');
    a.text(P + 'sth', k >= 6 ? 'As-is → to-be' : 'As-is (today)');
    tone(a, 'st', k >= 6 ? 'green' : 'red');
    if (k === 1) a.send(P + 'a0', P + 'a1', 'Fax');
    if (k === 4) a.flash(P + 'sh');
    if (k === 5) a.flash(ids('sm sl'));
    if (k === 7) a.flash(P + 'st');
  };
  S.push({
    level: 'mid', id: 'reading-a-process', title: 'Reading a Business Process', pillar: 'Process', file: 'reading-a-process.md',
    tag: 'A <b>swimlane</b> diagram shows who does what. Count the handoffs and the retyping, then draw the <b>to-be</b>.',
    code: N1.join('\n'),
    html:
      I(P + 'lanes', 20, LANE_Y, LANES.map(function (l, j) {
        return '<div class="tlearnadoma-m-lane" style="top:' + j * LANE_H + 'px;height:' + LANE_H + 'px"><b>' + l + '</b></div>';
      }).join(''), { w: 760, h: LANES.length * LANE_H, cls: 'tlearnadoma-m-pool hidden' }) +
      svg(
        link('l0', ASIS[0], ASIS[1]) + link('l1', ASIS[1], ASIS[2]) + link('l2', ASIS[2], ASIS[3]) +
        link('l3', ASIS[3], ASIS[4]) + link('l4', ASIS[4], ASIS[5]) + excLink('lx', ASIS[2], EXC) +
        link('k0', TOBE[0], TOBE[1]) + link('k1', TOBE[1], TOBE[2]) + link('k2', TOBE[2], TOBE[3]) + excLink('kx', TOBE[1], TOBE_EXC)
      ) +
      ASIS.map(function (b, j) { return box('a' + j, b); }).join('') + box('ax', EXC, 'tlearnadoma-m-exc') +
      TOBE.map(function (b, j) { return box('t' + j, b, 'tlearnadoma-m-new'); }).join('') + box('tx', TOBE_EXC, 'tlearnadoma-m-exc tlearnadoma-m-new') +
      I(P + 'st', 132, 304, '<div class="hd" id="' + P + 'sth"></div><div class="tlearnadoma-m-stats">' +
        stat('sh', 'Handoffs') + stat('sm', 'Manual retypes') + stat('sl', 'Retyping a day') + '</div>', { w: 648, cls: 'card red hidden' }) +
      moral('m1', 'Draw the as-is with the people who do the work'),
    steps: steps([
      [at1('# Reading a Business Process', 'A swimlane shows who does what, in order', '# Swimlanes', '- One lane per role or department'), 'Ken must understand how an order moves through Hoshi Foods. A <b>swimlane</b> diagram gives one lane to each role.', 3600],
      [at1('# As-is: how it works today', '- The customer faxes the order', '- Sales retypes it into the order system'), 'Start with the <b>as-is</b>: how it works today. The customer faxes an order, and Sales types it into the system again.', 3800],
      [at1('- Boxes are tasks, diamonds are decisions', '- Out of stock? Sales phones the customer'), 'A diamond is a <b>decision</b>. If an item is out of stock, Sales phones the customer: an exception path.', 3800],
      [at1('- Accounting retypes the delivery slips'), 'The warehouse picks and ships. Then Accounting <b>retypes the delivery slips</b> to build the invoice.', 3600],
      [at1('- An arrow that crosses lanes is a handoff', '# Count what hurts', '- Handoffs: 3, each a place to wait or lose data'), 'Every arrow that crosses a lane is a <b>handoff</b>. There are 3, and each is a place where work waits or data gets lost.', 4000],
      [at1('- Retyping: 6 min × 300 orders = 30 hours a day'), 'Two steps are <b>manual retyping</b>: 4 + 2 = 6 minutes per order. At 300 orders a day, that is <b>30 hours</b> of typing.', 4000],
      [at1('# To-be: how it should work', '- Orders arrive by web or EDI', '- The system checks stock; Sales handles exceptions', '- The invoice is built from the delivery data'), 'Now the <b>to-be</b>: orders come by web or EDI, stock is checked automatically, and the invoice is built from the delivery data.', 4200],
      [at1('# Count what hurts', '# To-be: how it should work'), 'Compare the two: handoffs 3 → 2, retypes 2 → 0. Sales now handles only the <b>exceptions</b>.', 3800],
      [at1('# Takeaway', '- Draw the as-is with the people who do the work'), 'Draw the <b>as-is</b> with the people who do the work, before you draw the to-be.', 3400]
    ], paint1)
  });

  /* ======================= 2. Interviewing Clients and Users ======================= */
  var N2 = [
    '# Interviewing Clients and Users',
    'Ask about real work, not opinions',
    '',
    '# Prepare',
    '- A goal, three themes, 45 minutes',
    '- Send the questions in advance',
    '',
    '# Ask open questions',
    '- ✗ “Do you use the system?” → “Yes.”',
    '- ✓ “Walk me through yesterday’s first order.”',
    '',
    '# Talk to both levels',
    '- Manager: “Most orders come by EDI.”',
    '- Clerk’s tally: 120 EDI, 135 fax, 45 phone',
    '- 60% of orders are not EDI',
    '',
    '# Ask for exceptions',
    '- “What went wrong last week?”',
    '- Workarounds show where the system fails',
    '',
    '# Play it back',
    '- “So what I heard is… is that right?”',
    '- Write it down and send the summary',
    '',
    '# Takeaway',
    '- Real examples beat general answers'
  ];
  var at2 = finder(N2, 'interviewing-users');
  var CH = [['EDI', 120, 'green'], ['Fax', 135, 'amber'], ['Phone', 45, 'red']];
  var TOTAL = CH.reduce(function (s, c) { return s + c[1]; }, 0);
  var NOT_EDI = Math.round((TOTAL - CH[0][1]) / TOTAL * 100);
  var SHORT_CALLS = 14;
  if (TOTAL !== 300 || NOT_EDI !== 60) throw new Error('interviewing-users: data drifted');
  var person = function (key, x, y, name, role, t) {
    return I(P + key, x, y, '<i class="tlearnadoma-m-av">' + name.charAt(0) + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 130, cls: 'tlearnadoma-m-who ' + t + ' hidden' });
  };
  var V2 = {
    ken: [0, 8], prep: [0, 0], q0: [1, 1], q1: [2, 7], uen: [1, 7], r0: [1, 1], r1: [2, 2],
    oda: [3, 7], r2: [3, 3], tally: [4, 7], r3: [5, 6], wk: [6, 7], pb: [7, 7], r4: [7, 7], m2: [8, 8]
  };
  var paint2 = function (a, k) {
    vis(a, k, V2);
    var Q = ['', 'Do you use the system?', 'Walk me through yesterday’s first order.', 'Walk me through yesterday’s first order.',
      'Walk me through yesterday’s first order.', 'What went wrong last week?', 'Why phone the warehouse?', 'So what I heard is… is that right?', ''];
    a.text(P + 'q1', Q[k]);
    tone(a, 'q1', k === 7 ? 'purple' : 'green');
    CH.forEach(function (c, j) { a.css(P + 'b' + j, 'width', (k >= 4 ? Math.round(c[1] / TOTAL * 100) : 0) + '%'); });
    a[k >= 4 ? 'rm' : 'add'](P + 'tv', 'tlearnadoma-m-off');
    a.text(P + 'r3', k === 6 ? 'The screen is a day behind, so I phone to be sure.' : 'Tofu was short. I made ' + SHORT_CALLS + ' calls.');
    a[k >= 4 && k <= 7 ? 'add' : 'rm'](P + 'oda', 'tlearnadoma-m-dim');
    if (k === 1) a.flash(P + 'r0');
    if (k === 2) a.flash(P + 'r1');
    if (k === 4) a.flash(P + 'tv');
    if (k === 6) a.flash(P + 'wk');
  };
  S.push({
    level: 'mid', id: 'interviewing-users', title: 'Interviewing Clients and Users', pillar: 'Interviews', file: 'interviewing-users.md',
    tag: 'Ask for a <b>real, recent example</b>, talk to managers and front-line staff, and <b>play it back</b>.',
    code: N2.join('\n'),
    html:
      person('ken', 20, 300, 'Ken', 'Sakura Systems', 'blue') +
      person('uen', 340, 300, 'Ueno-san', 'Order clerk', 'purple') +
      person('oda', 640, 300, 'Oda-san', 'Sales manager', 'amber') +
      I(P + 'prep', 20, 20, '<div class="hd">Ken’s interview plan</div>' +
        '<div class="tlearnadoma-m-li">Goal: how an order is taken today</div>' +
        '<div class="tlearnadoma-m-li">Themes: a normal day · exceptions · tools</div>' +
        '<div class="tlearnadoma-m-li">45 min · questions sent 2 days before</div>', { w: 380, cls: 'card blue hidden' }) +
      I(P + 'q0', 20, 160, 'Do you use the system?', { w: 250, cls: 'tlearnadoma-m-bub red hidden' }) +
      I(P + 'q1', 20, 160, '', { w: 250, cls: 'tlearnadoma-m-bub green hidden' }) +
      I(P + 'r0', 330, 200, 'Yes.', { w: 120, cls: 'tlearnadoma-m-bub gray hidden' }) +
      I(P + 'r1', 300, 20, 'A fax at 6:40. I typed it in, then phoned the warehouse to check the tofu…', { w: 270, cls: 'tlearnadoma-m-bub purple hidden' }) +
      I(P + 'r2', 520, 190, 'Most orders come by EDI.', { w: 260, cls: 'tlearnadoma-m-bub amber hidden' }) +
      I(P + 'tally', 300, 20, '<div class="hd">Ueno-san’s tally · yesterday</div>' + CH.map(function (c, j) {
        return '<div class="tlearnadoma-m-bar"><span>' + c[0] + '</span><div class="tlearnadoma-m-track"><i class="' + c[2] + '" id="' + P + 'b' + j + '"></i></div><b>' + c[1] + '</b></div>';
      }).join('') + '<div class="tlearnadoma-m-note tlearnadoma-m-off" id="' + P + 'tv">' + NOT_EDI + '% of ' + TOTAL + ' orders are not EDI</div>', { w: 300, cls: 'card purple hidden' }) +
      I(P + 'r3', 330, 200, '', { w: 260, cls: 'tlearnadoma-m-bub purple hidden' }) +
      I(P + 'wk', 620, 20, '<div class="hd">Workaround</div>Phone calls instead of the stock screen', { w: 160, cls: 'card red hidden' }) +
      I(P + 'pb', 20, 20, '<div class="hd">Playback</div><div class="tlearnadoma-m-li">60% fax or phone</div><div class="tlearnadoma-m-li">Stock screen is a day late</div>', { w: 260, cls: 'card green hidden' }) +
      I(P + 'r4', 330, 200, 'Yes, exactly. And Monday is the worst day.', { w: 210, cls: 'tlearnadoma-m-bub purple hidden' }) +
      moral('m2', 'Real examples beat general answers'),
    steps: steps([
      [at2('# Interviewing Clients and Users', 'Ask about real work, not opinions', '# Prepare', '- A goal, three themes, 45 minutes', '- Send the questions in advance'), 'Ken prepares an interview: one <b>goal</b>, three themes, 45 minutes, and the questions sent in advance.', 3800],
      [at2('# Ask open questions', '- ✗ “Do you use the system?” → “Yes.”'), 'A <b>closed question</b> gets a one-word answer. Ken learns nothing new.', 3200],
      [at2('- ✓ “Walk me through yesterday’s first order.”'), 'An <b>open question</b> about a real, recent case gets the full story: a fax, retyping, a phone call.', 3800],
      [at2('# Talk to both levels', '- Manager: “Most orders come by EDI.”'), 'The sales manager, Oda-san, gives the <b>official view</b>: “Most orders come by EDI.”', 3400],
      [at2('- Clerk’s tally: 120 EDI, 135 fax, 45 phone', '- 60% of orders are not EDI'), 'Ueno-san counts yesterday’s orders: 120 EDI, 135 fax, 45 phone. <b>60%</b> of the 300 orders are not EDI.', 4000],
      [at2('# Ask for exceptions', '- “What went wrong last week?”'), 'Ask for <b>exceptions</b>: last week the tofu ran short, and Ueno-san made 14 phone calls.', 3600],
      [at2('- Workarounds show where the system fails'), 'Why phone at all? The stock screen is a day behind. A <b>workaround</b> points straight at a system problem.', 3800],
      [at2('# Play it back', '- “So what I heard is… is that right?”', '- Write it down and send the summary'), 'Ken <b>plays it back</b>. Ueno-san confirms and adds one more fact. Ken sends the summary in writing.', 3800],
      [at2('# Takeaway', '- Real examples beat general answers'), '<b>Real examples</b> beat general answers.', 3200]
    ], paint2)
  });

  /* ======================= 3. Mapping Systems and Data ======================= */
  var N3 = [
    '# Mapping Systems and Data',
    'Follow the data from system to system',
    '',
    '# Inventory',
    '- List every system, sheet and paper form',
    '- Owner, users and what it stores',
    '',
    '# Data flows',
    '- EDI → order system: orders, automatic',
    '- Order system → WMS: pick lists, every 30 min',
    '- WMS → accounting: delivery slips, retyped',
    '- Price sheet → order system: prices, retyped',
    '',
    '# Master data',
    '- Customers live in two systems: 1,200 vs 1,186',
    '- 14 customers differ: which copy is right?',
    '',
    '# Source of truth',
    '- One system owns each kind of data',
    '- The others read it, never retype it',
    '',
    '# Takeaway',
    '- Every retyped flow is a future bug'
  ];
  var at3 = finder(N3, 'mapping-systems-data');
  var SYS = {
    edi: [20, 30, 'EDI gateway', 'From big chains'],
    ord: [300, 30, 'Order system', 'Sales · since 2009'],
    wms: [590, 30, 'WMS', 'Warehouse stock'],
    xls: [20, 170, 'Price sheet', 'Excel · Sales'],
    acc: [590, 170, 'Accounting', 'Invoices · ledger']
  };
  var FLOWS = [
    ['f0', 'edi', 'ord', 'Orders', true, 'M190 62 L300 62', [198, 36]],
    ['f1', 'ord', 'wms', 'Pick lists', true, 'M470 62 L590 62', [478, 36]],
    ['f2', 'wms', 'acc', 'Delivery slips', false, 'M675 100 L675 170', [520, 118]],
    ['f3', 'xls', 'ord', 'Prices', false, 'M190 205 L360 205 L360 100', [200, 212]],
    ['f4', 'ord', 'acc', 'Customers', false, 'M440 100 L440 240 L590 240', [452, 246]]
  ];
  var CUST = { ord: 1200, acc: 1186 };
  var DIFF = CUST.ord - CUST.acc;
  var NMAN = FLOWS.filter(function (f) { return !f[4]; }).length;
  var NSYS = Object.keys(SYS).length;
  if (DIFF !== 14 || NMAN !== 3 || FLOWS.length !== 5 || NSYS !== 5) throw new Error('mapping-systems-data: data drifted');
  var TRUTH = [['Customer', 'Order system'], ['Product', 'WMS'], ['Price', 'Price sheet → order system']];
  var V3 = {
    edi: [0, 8], ord: [0, 8], wms: [0, 8], xls: [0, 8], acc: [0, 8],
    c0: [1, 7], c1: [2, 7], c2: [3, 7], c3: [4, 7], c4: [5, 7],
    md: [5, 7], tr: [6, 7], sum: [7, 7], m3: [8, 8]
  };
  var W3 = { f0: [1, 7], f1: [2, 7], f2: [3, 7], f3: [4, 7], f4: [5, 7] };
  var paint3 = function (a, k) {
    vis(a, k, V3); drawn(a, k, W3);
    tone(a, 'ord', k >= 5 && k <= 6 ? 'amber' : 'blue');
    tone(a, 'acc', k >= 5 && k <= 6 ? 'amber' : 'blue');
    tone(a, 'xls', k === 4 ? 'red' : 'gray');
    a[k >= 6 && k <= 7 ? 'rm' : 'add'](P + 'mdok', 'tlearnadoma-m-off');
    if (k === 1) a.send(P + 'edi', P + 'ord', 'Order');
    if (k === 2) a.send(P + 'ord', P + 'wms', 'Pick list');
    if (k === 3) a.flash(P + 'c2');
    if (k === 4) a.flash(P + 'c3');
    if (k === 5) a.flash(P + 'mdn');
    if (k === 6) a.flash(P + 'tr');
  };
  S.push({
    level: 'mid', id: 'mapping-systems-data', title: 'Mapping Systems and Data', pillar: 'Systems', file: 'mapping-systems-data.md',
    tag: 'List the systems, draw how data moves, and find the <b>source of truth</b> for each kind of data.',
    code: N3.join('\n'),
    html:
      svg(FLOWS.map(function (f) { return wire(P + f[0], f[5], { cls: f[4] ? 'tlearnadoma-m-wa' : 'tlearnadoma-m-wm' }); }).join('')) +
      Object.keys(SYS).map(function (key) {
        var s = SYS[key];
        return I(P + key, s[0], s[1], '<div class="hd">' + s[2] + '</div><div class="tlearnadoma-m-sub">' + s[3] + '</div>', { w: 170, cls: 'card ' + (key === 'xls' ? 'gray' : 'blue') + ' hidden' });
      }).join('') +
      FLOWS.map(function (f, j) {
        return I(P + 'c' + j, f[6][0], f[6][1], (f[4] ? '⚙ ' : '✎ ') + f[3], { cls: 'chip ' + (f[4] ? 'green' : 'red') + ' hidden' });
      }).join('') +
      I(P + 'md', 20, 272, '<div class="hd">Customer master</div>' +
        '<div class="field"><i>Order system</i><b>' + CUST.ord.toLocaleString('en-US') + '</b></div>' +
        '<div class="field"><i>Accounting</i><b>' + CUST.acc.toLocaleString('en-US') + '</b></div>' +
        '<div class="tlearnadoma-m-note" id="' + P + 'mdn">' + DIFF + ' customers differ</div>' +
        '<div class="tlearnadoma-m-note tlearnadoma-m-ok tlearnadoma-m-off" id="' + P + 'mdok">Owner: Order system</div>', { w: 250, cls: 'card amber hidden' }) +
      I(P + 'tr', 290, 272, '<div class="hd">Source of truth</div>' + TRUTH.map(function (t) {
        return '<div class="tlearnadoma-m-tr"><span>' + t[0] + '</span><b>' + t[1] + '</b></div>';
      }).join(''), { w: 300, cls: 'card green hidden' }) +
      I(P + 'sum', 610, 290, '<div class="tlearnadoma-m-big">' + NSYS + '</div><div>Systems</div><div class="tlearnadoma-m-big red">' + NMAN + ' / ' + FLOWS.length + '</div><div>Flows retyped</div>', { w: 170, cls: 'card red hidden' }) +
      moral('m3', 'Every retyped flow is a future bug'),
    steps: steps([
      [at3('# Mapping Systems and Data', 'Follow the data from system to system', '# Inventory', '- List every system, sheet and paper form', '- Owner, users and what it stores'), 'Aya’s team lists every <b>system</b> at Hoshi Foods, including the Excel sheet Sales keeps on a shared drive.', 3800],
      [at3('# Data flows', '- EDI → order system: orders, automatic'), 'Then they follow the data. Orders from the big chains arrive by <b>EDI</b> and flow into the order system automatically.', 3800],
      [at3('- Order system → WMS: pick lists, every 30 min'), 'Every 30 minutes the order system sends <b>pick lists</b> to the warehouse system (WMS).', 3400],
      [at3('- WMS → accounting: delivery slips, retyped'), 'But delivery slips reach accounting on paper and are <b>retyped</b>. A red line is a flow done by hand.', 3600],
      [at3('- Price sheet → order system: prices, retyped'), 'Prices live in an <b>Excel sheet</b> and are retyped into the order system. Two copies of every price.', 3600],
      [at3('# Master data', '- Customers live in two systems: 1,200 vs 1,186', '- 14 customers differ: which copy is right?'), 'The customer <b>master data</b> lives in two systems: 1,200 vs 1,186 customers. 14 differ. Which copy is right?', 4000],
      [at3('# Source of truth', '- One system owns each kind of data', '- The others read it, never retype it'), 'Agree a <b>source of truth</b>: one system owns each kind of data, and the others read from it.', 3800],
      [at3('# Data flows', '# Source of truth'), 'The map shows 5 systems and 5 flows, and <b>3 of them are retyped</b>. That is where errors and delays live.', 3600],
      [at3('# Takeaway', '- Every retyped flow is a future bug'), 'Every <b>retyped flow</b> is a future bug.', 3200]
    ], paint3)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'reading-a-process': {
      facts: [
        ['Swimlane diagram', 'A flow chart with one lane per role or department, so you see who does each step'],
        ['BPMN', 'Business Process Model and Notation: an OMG standard notation for process diagrams (tasks, gateways, events, pools and lanes)'],
        ['Handoff', 'Work passing from one lane to another: a common place for waiting, lost data and blame'],
        ['As-is / to-be', 'Today’s real process versus the target process after the change (現行業務 / 新業務)'],
        ['Exception path', 'What happens when the normal case fails: out of stock, a wrong price, a late truck']
      ],
      pitfalls: [
        'Drawing the process from the manual or the manager’s memory instead of watching the work.',
        'Skipping exception paths: they are often where most of the effort and the cost sit.',
        'Jumping to the to-be before the client has agreed the as-is is right.',
        'Too much detail on one page: keep one level per diagram and link to sub-processes.'
      ],
      uses: [
        'Scoping a system project: each manual step is a candidate for automation.',
        'Estimating savings: minutes per step × volume gives hours a day.',
        'Onboarding new team members to a client’s business in one picture.'
      ],
      interview: [
        { q: 'How do you find improvement points in a process diagram?', a: 'Count handoffs, manual retyping, waiting and exception paths; then size them with volume × time per case.' },
        { q: 'Why draw the as-is if we are replacing it anyway?', a: 'It shows the hidden rules and exceptions the new system must still handle, and gives a baseline to measure the improvement.' }
      ]
    },
    'interviewing-users': {
      facts: [
        ['Open question', 'Cannot be answered with yes or no: “How…?”, “Walk me through…”'],
        ['Critical incident', 'Asking about one specific, recent event; memories of real events are more accurate than general opinions'],
        ['Playback', 'Repeating what you understood so the person can correct it'],
        ['Contextual inquiry', 'Interviewing people at their desk while they do the real work'],
        ['Say vs do', 'What people say they do and what they actually do often differ; watch when you can']
      ],
      pitfalls: [
        'Asking only managers: the official process and the real one can be very different.',
        'Leading questions (“You would like EDI, right?”) that put your answer in their mouth.',
        'Asking people to design the solution instead of describing the problem.',
        'Not writing the summary down: two weeks later nobody remembers the same thing.'
      ],
      uses: [
        'Requirements hearings at the start of a project.',
        'Finding the real volume of each channel before sizing a system.',
        'Discovering workarounds and side spreadsheets that hide in daily work.'
      ],
      interview: [
        { q: 'A manager and a clerk describe the process differently. What do you do?', a: 'Do not pick a side. Ask both for real recent examples and data, show the gap neutrally, and agree the facts together.' },
        { q: 'How do you end a requirements interview well?', a: 'Play back the key points, confirm open items and owners, and send a written summary the same day.' }
      ]
    },
    'mapping-systems-data': {
      facts: [
        ['Systems inventory', 'A list of every system, spreadsheet and paper form, with owner, users and data stored'],
        ['Master data', 'Slow-changing core data shared by many processes: customers, products, prices, suppliers'],
        ['Transaction data', 'Records of events: orders, shipments, invoices, payments'],
        ['Source of truth', 'The one system that owns a kind of data; others read from it (also “system of record”)'],
        ['WMS', 'Warehouse Management System: stock, locations, picking and shipping']
      ],
      pitfalls: [
        'Forgetting spreadsheets and paper: they often hold the most important business rules.',
        'Mapping only the systems in scope; the data enters and leaves through the ones outside it.',
        'Two systems both “owning” the same data, so nobody fixes the differences.',
        'Taking system names from IT without asking the business what each one is used for.'
      ],
      uses: [
        'Planning integrations and data migration for a new system.',
        'Finding retyped flows to automate first.',
        'Explaining to a client why their reports do not match.'
      ],
      interview: [
        { q: 'Two systems show different customer counts. How do you approach it?', a: 'Compare the records by key, list the differences, find how each copy is created, and agree with the business which system owns customer data.' },
        { q: 'What do you put on a system context map?', a: 'Each system with its owner, the data flows between them with direction, frequency and method (automatic or manual), and the source of truth for each key data type.' }
      ]
    }
  });
})();
