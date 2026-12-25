/* Healthcare & Hospitals track — Foundations lessons (level 'core'): how a hospital gets paid, patient flow
 * (outpatient, emergency, inpatient), departments and roles.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: core.css (every class and id prefixed thealthcare-c-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'thealthcare-c-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Beds {0} of {1}', 276, 300): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="' + P + 'li' + (c ? ' ' + P + c : '') + '">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('healthcare ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function (k) { return I($(k), 470, 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };

  var S = [];

  /* ======================= 1. How a hospital gets paid ======================= */
  var mnCode = [
    '# How a hospital gets paid',
    'A hospital sells care: visits, tests, stays, surgery',
    'The patient receives the care; others pay most of it',
    '',
    '# Who pays',
    '- Insurer (public or private): the largest share',
    '- Patient: a copay at the desk',
    '- Government: subsidies and public programmes',
    '',
    '# One visit at Aozora General (fictional)',
    'Bill ¥10,000 = patient ¥3,000 (30%) + insurer ¥7,000',
    '',
    '# How prices are set',
    '- Fee-for-service: a price for each item of care',
    '- Per case or per day: one price per diagnosis group',
    '- Japan: a national fee schedule in points, 1 point = ¥10',
    '',
    '# Where the money goes',
    '- Revenue: inpatient care is the largest part',
    '- Staff are about half of all costs',
    '- Margins are thin: often only a few percent',
    '',
    '# The value chain',
    'Access → Diagnose → Treat → Discharge → Bill & collect',
    '',
    '# Takeaway',
    'Care is given once but paid by several parties, by rules'
  ];
  var mnAt = finder('hc-money', mnCode);
  var MN_BILL = 10000, MN_COPAY = 30, MN_PT = MN_BILL * MN_COPAY / 100, MN_INS = MN_BILL - MN_PT;
  var MN_POINTS = 1000, MN_YEN_PER_POINT = 10;
  /* one month at Aozora General, ¥ million: [name, value, tone] */
  var MN_REV = [['Inpatient', 600, 'blue'], ['Outpatient', 260, 'green'], ['Other', 40, 'gray']];
  var MN_COST = [['Staff', 486, 'purple'], ['Drugs & supplies', 234, 'amber'], ['Buildings, IT & other', 162, 'gray']];
  var MN_RT = sum(MN_REV.map(function (r) { return r[1]; })), MN_CT = sum(MN_COST.map(function (r) { return r[1]; }));
  var MN_MARGIN = MN_RT - MN_CT, MN_MPCT = (100 * MN_MARGIN / MN_RT).toFixed(1), MN_STAFF = Math.round(100 * MN_COST[0][1] / MN_CT);
  var MN_CHAIN = [['Access', 'appointment, referral, ambulance', 'blue'], ['Diagnose', 'consult, tests, imaging', 'purple'],
    ['Treat', 'drugs, surgery, nursing', 'green'], ['Discharge', 'home, rehab, follow-up', 'amber'], ['Bill & collect', 'copay + insurance claim', 'gray']];
  if (MN_PT !== 3000 || MN_INS !== 7000 || MN_POINTS * MN_YEN_PER_POINT !== MN_BILL || MN_RT !== 900 || MN_CT !== 882 ||
    MN_MARGIN !== 18 || MN_MPCT !== '2.0' || MN_STAFF !== 55) throw new Error('hc-money: data');
  var MN_PX = 0.5, MN_SEGW = 420;
  var MN_SEG_PT = Math.round(MN_SEGW * MN_COPAY / 100);
  var MN_ALL = ['pt', 'hosp', 'ins', 'bh', 'bp', 'bi', 'ffs', 'case', 'pts', 'rh', 'rt', 'ch', 'ct', 'side', 'moral']
    .concat(keys('rl', 3), keys('r', 3), keys('cl', 3), keys('c', 3), keys('v', 5));
  var MN_W = ['w0', 'w1'].concat(keys('vw', 4));
  var MN_FLOW = ['pt', 'hosp', 'ins', 'side'];
  var MN_BILLS = ['bh', 'bp', 'bi'];
  S.push({
    level: 'core', id: 'hc-money', title: 'How a Hospital Gets Paid', pillar: 'Business', file: 'money.md',
    tag: 'The patient receives the care, but <b>insurers pay most of the bill</b>, at prices set by rules.',
    code: mnCode.join('\n'),
    html: svg(wire($('w0'), 'M 95 126 L 190 190', { marker: 'none' }) + wire($('w1'), 'M 270 190 L 365 126', { marker: 'none' }) +
        range(4).map(function (k) { return wire($('vw' + k), 'M 230 ' + (88 + k * 66) + ' L 230 ' + (106 + k * 66), {}); }).join('')) +
      I($('pt'), 20, 60, '<b>Patient</b><small>receives care</small>', { w: 150, h: 66, cls: P + 'node blue hidden' }) +
      I($('ins'), 290, 60, '<b>Insurer</b><small>pays most of the bill</small>', { w: 150, h: 66, cls: P + 'node purple hidden' }) +
      I($('hosp'), 140, 190, '<b>Aozora General</b><small>hospital · 300 beds</small>', { w: 180, h: 70, cls: P + 'node green hidden' }) +
      I($('bh'), 20, 296, f('One outpatient visit · bill {0}', yen(MN_BILL)), { w: 420, cls: P + 'cap hidden' }) +
      I($('bp'), 20, 324, '<span>' + f('patient {0}%', MN_COPAY) + '</span><b>' + yen(MN_PT) + '</b>', { w: MN_SEG_PT, h: 52, cls: P + 'seg blue hidden' }) +
      I($('bi'), 20 + MN_SEG_PT, 324, '<span>' + f('insurer {0}%', 100 - MN_COPAY) + '</span><b>' + yen(MN_INS) + '</b>', { w: MN_SEGW - MN_SEG_PT, h: 52, cls: P + 'seg purple hidden' }) +
      I($('ffs'), 20, 40, hd('Fee-for-service') + li('A price for <b>each item</b>: each visit, test, X-ray, drug.') +
        li('More items → more revenue, so volume can grow.'), { w: 420, cls: 'card blue hidden' }) +
      I($('case'), 20, 200, hd('Per case or per day') + li('One price for the <b>diagnosis group</b> (e.g. a hip replacement), per case or per day.') +
        li('Rewards efficient care; the hospital carries the risk of a long stay.'), { w: 420, cls: 'card purple hidden' }) +
      I($('pts'), 20, 40, hd('Japan · national fee schedule (診療報酬)') +
        li(f('Every item of care has a price in <b>points</b>; 1 point = {0}.', yen(MN_YEN_PER_POINT))) +
        li(f('This visit: {0} points × {1} = <b>{2}</b>.', MN_POINTS.toLocaleString('en-US'), yen(MN_YEN_PER_POINT), yen(MN_BILL))) +
        li('Same price at every hospital; the government revises it, usually every two years.'), { w: 420, cls: 'card amber hidden' }) +
      I($('rh'), 20, 50, 'Aozora General · revenue in one month (¥ million)', { w: 420, cls: P + 'cap hidden' }) +
      I($('ch'), 20, 50, 'Aozora General · costs in the same month (¥ million)', { w: 420, cls: P + 'cap hidden' }) +
      MN_REV.map(function (r, k) {
        return I($('rl' + k), 20, 96 + k * 50, r[0], { w: 110, h: 34, cls: P + 'blab hidden' }) +
          I($('r' + k), 140, 96 + k * 50, '<span>' + r[1] + '</span>', { w: Math.max(40, r[1] * MN_PX), h: 34, cls: P + 'bar ' + r[2] + ' hidden' });
      }).join('') +
      MN_COST.map(function (r, k) {
        return I($('cl' + k), 20, 96 + k * 50, r[0], { w: 110, h: 34, cls: P + 'blab hidden' }) +
          I($('c' + k), 140, 96 + k * 50, '<span>' + r[1] + '</span>', { w: Math.max(40, r[1] * MN_PX), h: 34, cls: P + 'bar ' + r[2] + ' hidden' });
      }).join('') +
      I($('rt'), 20, 260, f('Total revenue: ¥{0} million in one month', MN_RT), { w: 420, cls: P + 'tag blue hidden' }) +
      I($('ct'), 20, 260, f('Revenue {0} − costs {1} = {2} → margin {3}%', MN_RT, MN_CT, MN_MARGIN, MN_MPCT), { w: 420, cls: P + 'tag red hidden' }) +
      MN_CHAIN.map(function (c, k) {
        return I($('v' + k), 40, 40 + k * 66, '<b>' + (k + 1) + ' · ' + c[0] + '</b><small>' + c[1] + '</small>', { w: 380, h: 48, cls: P + 'node ' + c[2] + ' hidden' });
      }).join('') +
      side('side') +
      moral('moral', 'Care is given once — and paid by several parties, by rules'),
    steps: [
      { line: mnAt('# How a hospital gets paid', 'A hospital sells care: visits, tests, stays, surgery'), say: 'A hospital sells <b>care</b>: visits, tests, stays and surgery. Unlike a shop, the person who gets it is not the main payer.', run: function (a) {
        a.text($('side'), hd('Three parties') + li('<b>Patient</b>: receives the care.') + li('<b>Hospital</b> (the provider): gives the care.') +
          li('<b>Insurer</b> (the payer): pays most of the bill.'));
        paint(a, MN_ALL, MN_FLOW); wires(a, MN_W, []);
      }, wait: 3600 },
      { line: mnAt('The patient receives the care; others pay most of it'), say: 'Care flows from the hospital to the patient — but <b>money mostly comes from somewhere else</b>.', run: function (a) {
        a.text($('side'), hd('Care flows one way') + li('Doctors and nurses treat the patient.') +
          li('In most countries the patient pays only a <b>part</b> at the desk.'));
        paint(a, MN_ALL, MN_FLOW); wires(a, MN_W, ['w0']);
        a.send($('hosp'), $('pt'), 'treatment');
      }, wait: 3400 },
      { line: mnAt('# Who pays', '- Insurer (public or private): the largest share', '- Patient: a copay at the desk', '- Government: subsidies and public programmes'), say: 'The hospital sends a <b>claim</b> to the insurer, which pays the largest share; the patient pays a <b>copay</b>.', run: function (a) {
        a.text($('side'), hd('Who pays') + li('<b>Insurer</b>: public or private; pays the largest share after checking the claim.') +
          li('<b>Patient</b>: a copay (a fixed share) at the desk.') + li('<b>Government</b>: subsidies, public programmes, some building costs.'));
        paint(a, MN_ALL, MN_FLOW); wires(a, MN_W, ['w0', 'w1']);
        a.send($('hosp'), $('ins'), 'claim');
        a.later(900, function () { a.send($('ins'), $('hosp'), 'payment'); });
      }, wait: 3800 },
      { line: mnAt('# One visit at Aozora General (fictional)', 'Bill ¥10,000 = patient ¥3,000 (30%) + insurer ¥7,000'), say: f('One visit costs {0}. With a {1}% copay the patient pays <b>{2}</b> at the desk; the insurer pays <b>{3}</b> later.', yen(MN_BILL), MN_COPAY, yen(MN_PT), yen(MN_INS)), run: function (a) {
        a.text($('side'), hd('Splitting one bill') + li(f('Copay {0}% → patient {1}.', MN_COPAY, yen(MN_PT))) +
          li(f('The other {0}% → insurer {1}, paid a month or two later.', 100 - MN_COPAY, yen(MN_INS))) +
          li('So a hospital always waits for most of its money.'));
        paint(a, MN_ALL, MN_FLOW.concat(MN_BILLS)); wires(a, MN_W, ['w0', 'w1']);
        a.send($('pt'), $('hosp'), yen(MN_PT));
        a.later(700, function () { a.send($('ins'), $('hosp'), yen(MN_INS)); });
      }, wait: 4000 },
      { line: mnAt('# How prices are set', '- Fee-for-service: a price for each item of care', '- Per case or per day: one price per diagnosis group'), say: 'Prices follow rules: <b>fee-for-service</b> pays per item; <b>per case or per day</b> pays one price for a diagnosis group.', run: function (a) {
        a.text($('side'), hd('Two ways to set a price') + li('<b>Fee-for-service</b>: simple, but rewards volume.') +
          li('<b>Per case / per day</b>: rewards efficiency; a stay that runs long costs the hospital.') +
          li('Most countries mix both.'));
        paint(a, MN_ALL, ['ffs', 'case', 'side']); wires(a, MN_W, []);
        a.flash($('case'));
      }, wait: 4000 },
      { line: mnAt('- Japan: a national fee schedule in points, 1 point = ¥10'), say: f('Japan uses one <b>national fee schedule</b>: every item has a price in points, and 1 point = {0}.', yen(MN_YEN_PER_POINT)), run: function (a) {
        a.text($('side'), hd('Japan in short') + li('Prices are the <b>same everywhere</b>; hospitals compete on quality and access, not price.') +
          li('Many acute hospitals are paid <b>per day by diagnosis group</b> (DPC) for inpatient stays.') +
          li('As of 2025; details change with each revision.'));
        paint(a, MN_ALL, ['pts', 'side'].concat(MN_BILLS)); wires(a, MN_W, []);
      }, wait: 4000 },
      { line: mnAt('# Where the money goes', '- Revenue: inpatient care is the largest part'), say: f('In one month Aozora General earns ¥{0} million; <b>inpatient care</b> brings ¥{1} million of it.', MN_RT, MN_REV[0][1]), run: function (a) {
        a.text($('side'), hd('Revenue') + li('<b>Inpatient</b>: bed-days, surgery, drugs during a stay.') +
          li('<b>Outpatient</b>: visits, tests, prescriptions.') + li('<b>Other</b>: health checks, private rooms, documents.'));
        paint(a, MN_ALL, ['rh', 'rt', 'side'].concat(keys('rl', 3), keys('r', 3))); wires(a, MN_W, []);
        a.flash($('r0'));
      }, wait: 3800 },
      { line: mnAt('- Staff are about half of all costs', '- Margins are thin: often only a few percent'), say: f('<b>Staff</b> are {0}% of costs. After all costs, only ¥{1} million is left: a margin of <b>{2}%</b>.', MN_STAFF, MN_MARGIN, MN_MPCT), run: function (a) {
        a.text($('side'), hd('Thin margins') + li('Care is made by people: doctors, nurses, technologists.') +
          li('Prices are fixed by rules, so a hospital improves results by <b>using beds and staff well</b>.') +
          li('That is why flow and KPIs matter so much.'));
        paint(a, MN_ALL, ['ch', 'ct', 'side'].concat(keys('cl', 3), keys('c', 3))); wires(a, MN_W, []);
        a.flash($('ct'));
      }, wait: 4000 },
      { line: mnAt('# The value chain', 'Access → Diagnose → Treat → Discharge → Bill & collect', '# Takeaway', 'Care is given once but paid by several parties, by rules'), say: 'The value chain runs from <b>access to billing</b>; money arrives only at the end, after the care is documented and claimed.', run: function (a) {
        a.text($('side'), hd('The value chain') + li('Each step makes <b>data</b>: the record, orders, results, codes.') +
          li('Missing data at any step means a claim that is late, reduced or rejected.'));
        paint(a, MN_ALL, keys('v', 5).concat(['side', 'moral'])); wires(a, MN_W, keys('vw', 4));
        range(4).forEach(function (k) { a.later(k * 350, function () { a.send($('v' + k), $('v' + (k + 1)), '▪'); }); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Patient flow ======================= */
  var flCode = [
    '# Three doors into a hospital',
    'Outpatient, emergency and inpatient care',
    '',
    '# Outpatient (外来)',
    '- Check-in → wait → consult → tests → pay',
    '',
    '# One outpatient morning (fictional)',
    '- 140 minutes in the hospital in total',
    '- Waiting 85 min (61%), care 30 min (21%)',
    '- An old joke: "a 3-hour wait for a 3-minute visit"',
    '',
    '# Emergency (救急)',
    '- Triage first: the sickest are seen first',
    '- Japan uses JTAS: 5 levels, 1 = most urgent',
    '- Treat, then send home or admit',
    '',
    '# Inpatient (入院)',
    '- Admit → ward bed → daily care → discharge',
    '- Beds are the scarce resource',
    '- A full ward makes the ER wait (boarding)',
    '',
    '# Takeaway',
    'Three flows, one system: they share beds and staff'
  ];
  var flAt = finder('hc-patient-flow', flCode);
  /* lanes: [label, sub, tone, nodes] */
  var FL_LANES = [
    ['Outpatient', '外来', 'blue', ['Check-in', 'Wait', 'Consult', 'Tests', 'Pay & pharmacy']],
    ['Emergency', '救急', 'red', ['Arrive', 'Triage', 'Treat', 'Home or admit']],
    ['Inpatient', '入院', 'green', ['Admit', 'Ward bed', 'Daily care', 'Discharge']]
  ];
  var FL_Y = [30, 105, 180], FL_X0 = 130, FL_DX = 128, FL_NW = 116, FL_NH = 52;
  /* one outpatient morning: [label, minutes, kind] — kind: care | wait | admin */
  var FL_TL = [['Check-in', 10, 'admin'], ['Wait for doctor', 55, 'wait'], ['Consult', 10, 'care'], ['Blood test', 15, 'care'],
    ['Wait for results', 30, 'wait'], ['Second consult', 5, 'care'], ['Pay & pharmacy', 15, 'admin']];
  var flMin = function (kind) { return sum(FL_TL.filter(function (s) { return s[2] === kind; }).map(function (s) { return s[1]; })); };
  var FL_TOTAL = sum(FL_TL.map(function (s) { return s[1]; })), FL_WAIT = flMin('wait'), FL_CARE = flMin('care'), FL_ADMIN = flMin('admin');
  var FL_WPCT = Math.round(100 * FL_WAIT / FL_TOTAL), FL_CPCT = Math.round(100 * FL_CARE / FL_TOTAL);
  var FL_KTONE = { care: 'green', wait: 'red', admin: 'gray' };
  /* ER arrivals in order: [name, time, JTAS level, tone] */
  var FL_Q = [['Patient A', '09:02', 4, 'green'], ['Patient B', '09:05', 2, 'red'], ['Patient C', '09:07', 3, 'amber']];
  var FL_ORDER = FL_Q.map(function (q, k) { return k; }).sort(function (x, y) { return FL_Q[x][2] - FL_Q[y][2]; });
  /* beds today */
  var FL_BEDS = 300, FL_OCC = 280, FL_ER_ADMIT = 12, FL_PLANNED = 14;
  var FL_FREE = FL_BEDS - FL_OCC, FL_NEED = FL_ER_ADMIT + FL_PLANNED, FL_WAITING = FL_NEED - FL_FREE, FL_OPCT = Math.round(100 * FL_OCC / FL_BEDS);
  var FL_SQ = 30, FL_PER = FL_BEDS / FL_SQ, FL_FILLED = FL_OCC / FL_PER;
  if (FL_TOTAL !== 140 || FL_WAIT !== 85 || FL_CARE !== 30 || FL_ADMIN !== 25 || FL_WPCT !== 61 || FL_CPCT !== 21 ||
    FL_ORDER.join('') !== '120' || FL_FREE !== 20 || FL_NEED !== 26 || FL_WAITING !== 6 || FL_OPCT !== 93 || FL_FILLED !== 28) throw new Error('hc-patient-flow: data');
  var FL_PX = 440 / FL_TOTAL;
  var FL_SEGX = []; (function () { var t = 0; FL_TL.forEach(function (s) { FL_SEGX.push(Math.round(20 + t * FL_PX)); t += s[1]; }); FL_SEGX.push(460); })();
  var flNode = function (l, s) { return 'n' + l + s; };
  var FL_NODES = []; FL_LANES.forEach(function (ln, l) { ln[3].forEach(function (n, s) { FL_NODES.push(flNode(l, s)); }); });
  var flLane = function (l) { return FL_LANES[l][3].map(function (n, s) { return flNode(l, s); }); };
  var FL_LABELS = keys('lb', 3);
  var FL_ALL = FL_NODES.concat(FL_LABELS, keys('t', FL_TL.length), keys('q', 3), keys('bd', FL_SQ),
    ['tlh', 'tll', 'qh', 'bdh', 'bdt', 'note', 'moral']);
  var FL_W = ['wa'];
  var flBase = function (a, onLanes) {
    var on = []; onLanes.forEach(function (l) { on = on.concat(flLane(l)); });
    mark(a, FL_NODES, FL_NODES.filter(function (k) { return on.indexOf(k) < 0; }), 'dim');
    return FL_NODES.concat(FL_LABELS);
  };
  var flQueue = function (a, sorted) {
    FL_Q.forEach(function (q, k) {
      var pos = sorted ? FL_ORDER.indexOf(k) : k;
      a.move($('q' + k), 20 + pos * 148, 290);
    });
  };
  var flNote = function (a, title, html) { a.text($('note'), hd(title) + html); };
  S.push({
    level: 'core', id: 'hc-patient-flow', title: 'Patient Flow: Outpatient, Emergency, Inpatient', pillar: 'Flow', file: 'flow.md',
    tag: 'Patients enter by <b>three doors</b>; the flows share beds and staff, so one blocked flow backs up the others.',
    code: flCode.join('\n'),
    html: svg(wire($('wa'), 'M 572 157 C 572 172, 188 166, 188 180', { cls: 'dashed' })) +
      FL_LANES.map(function (ln, l) {
        return I($('lb' + l), 20, FL_Y[l], ln[0] + '<small>' + ln[1] + '</small>', { w: 100, h: FL_NH, cls: P + 'lane hidden' }) +
          ln[3].map(function (n, s) {
            return I($(flNode(l, s)), FL_X0 + s * FL_DX, FL_Y[l], '<b>' + n + '</b>', { w: FL_NW, h: FL_NH, cls: P + 'node ' + ln[2] + ' hidden' });
          }).join('');
      }).join('') +
      I($('tlh'), 20, 252, f('One outpatient morning: {0} minutes in the hospital', FL_TOTAL), { w: 440, cls: P + 'cap hidden' }) +
      FL_TL.map(function (s, k) {
        return I($('t' + k), FL_SEGX[k], 280, '<b>' + s[1] + '</b>', { w: FL_SEGX[k + 1] - FL_SEGX[k], h: 46, cls: P + 'seg ' + FL_KTONE[s[2]] + ' hidden' });
      }).join('') +
      I($('tll'), 20, 336, f('waiting {0} min ({1}%) · care {2} min ({3}%) · admin {4} min', FL_WAIT, FL_WPCT, FL_CARE, FL_CPCT, FL_ADMIN), { w: 440, cls: P + 'tag red hidden' }) +
      I($('qh'), 20, 256, 'ER arrivals, in order of arrival', { w: 440, cls: P + 'cap hidden' }) +
      FL_Q.map(function (q, k) {
        return I($('q' + k), 20 + k * 148, 290, '<i>' + q[2] + '</i><span>' + q[0] + '<br><small>' + q[1] + '</small></span>', { w: 136, h: 50, cls: P + 'pchip ' + q[3] + ' hidden' });
      }).join('') +
      I($('bdh'), 20, 252, f('Ward beds today: {0} of {1} occupied ({2}%) · one square = {3} beds', FL_OCC, FL_BEDS, FL_OPCT, FL_PER), { w: 440, cls: P + 'cap hidden' }) +
      range(FL_SQ).map(function (k) {
        return I($('bd' + k), 20 + (k % 15) * 29, 286 + Math.floor(k / 15) * 26, '', { w: 23, h: 19, cls: P + 'bed ' + (k < FL_FILLED ? 'green' : 'gray ' + P + 'free') + ' hidden' });
      }).join('') +
      I($('bdt'), 20, 346, f('Admissions today {0} ({1} from the ER) · free beds {2} → {3} wait for a discharge', FL_NEED, FL_ER_ADMIT, FL_FREE, FL_WAITING), { w: 440, cls: P + 'tag amber hidden' }) +
      I($('note'), 480, 250, '', { w: 300, cls: 'card gray ' + P + 'side hidden' }) +
      moral('moral', 'Three flows, one system: they share beds and staff'),
    steps: [
      { line: flAt('# Three doors into a hospital', 'Outpatient, emergency and inpatient care'), say: 'Patients come in through <b>three doors</b>: outpatient clinics, the emergency department, and inpatient wards.', run: function (a) {
        flNote(a, 'Three doors', li('<b>Outpatient</b>: planned visits, home the same day.') + li('<b>Emergency</b>: unplanned, any hour.'));
        paint(a, FL_ALL, flBase(a, []).concat(['note'])); wires(a, FL_W, []);
      }, wait: 3600 },
      { line: flAt('# Outpatient (外来)', '- Check-in → wait → consult → tests → pay'), say: 'An <b>outpatient</b> checks in, waits, sees a doctor, has tests, and pays — all on the same day.', run: function (a) {
        flNote(a, 'Outpatient · 外来', li('Most visits are planned or referred.') + li('Busy clinics see many patients each morning.'));
        paint(a, FL_ALL, flBase(a, [0]).concat(['note'])); wires(a, FL_W, []);
        range(4).forEach(function (s) { a.later(s * 380, function () { a.send($(flNode(0, s)), $(flNode(0, s + 1)), '●'); }); });
      }, wait: 3800 },
      { line: flAt('# One outpatient morning (fictional)', '- 140 minutes in the hospital in total'), say: f('Follow one patient: <b>{0} minutes</b> from check-in to leaving. Each block is one part of the morning.', FL_TOTAL), run: function (a) {
        flNote(a, 'Timestamps tell the story', li('Check-in, call-in, test and payment times come from the hospital systems.'));
        paint(a, FL_ALL, flBase(a, [0]).concat(['note', 'tlh']).concat(keys('t', FL_TL.length))); wires(a, FL_W, []);
      }, wait: 3600 },
      { line: flAt('- Waiting 85 min (61%), care 30 min (21%)', '- An old joke: "a 3-hour wait for a 3-minute visit"'), say: f('<b>{0}% of the time is waiting</b>; only {1}% is care. That is the target of most flow projects.', FL_WPCT, FL_CPCT), run: function (a) {
        flNote(a, 'Where the time goes', li('<b>Red</b> = waiting, <b>green</b> = care, gray = admin.') + li('Cutting waits rarely needs more doctors: it needs better flow.'));
        paint(a, FL_ALL, flBase(a, [0]).concat(['note', 'tlh', 'tll']).concat(keys('t', FL_TL.length))); wires(a, FL_W, []);
        a.flash($$(['t1', 't4']));
      }, wait: 4000 },
      { line: flAt('# Emergency (救急)', '- Triage first: the sickest are seen first'), say: 'In the <b>emergency department</b> (ER) patients arrive unplanned. A nurse first does <b>triage</b>: a quick check of how urgent each case is.', run: function (a) {
        flNote(a, 'Emergency · 救急', li('Walk-ins and ambulances, day and night.') + li('Order of arrival is <b>not</b> the order of care.'));
        paint(a, FL_ALL, flBase(a, [1]).concat(['note', 'qh']).concat(keys('q', 3))); wires(a, FL_W, []);
        a.text($('qh'), 'ER arrivals, in order of arrival');
        flQueue(a, false);
      }, wait: 3800 },
      { line: flAt('- Japan uses JTAS: 5 levels, 1 = most urgent'), say: 'Triage sorts by <b>urgency</b>: Patient B (level 2) is seen before Patient A, who came first but is level 4.', run: function (a) {
        flNote(a, 'Triage scales', li('Japan uses <b>JTAS</b>, a 5-level scale based on Canada’s CTAS.') + li('Each level has a target time to see a doctor.'));
        paint(a, FL_ALL, flBase(a, [1]).concat(['note', 'qh']).concat(keys('q', 3))); wires(a, FL_W, []);
        a.text($('qh'), 'Seen by triage level (1 = most urgent)');
        flQueue(a, true);
      }, wait: 3800 },
      { line: flAt('- Treat, then send home or admit'), say: 'After treatment, most ER patients go home; the sickest are <b>admitted</b> to a ward bed.', run: function (a) {
        flNote(a, 'The ER feeds the wards', li(f('Today {0} ER patients need a ward bed.', FL_ER_ADMIT)) + li('Admission is where the ER and the wards meet.'));
        paint(a, FL_ALL, flBase(a, [1, 2]).concat(['note'])); wires(a, FL_W, ['wa']);
        a.send($(flNode(1, 3)), $(flNode(2, 0)), 'admit');
      }, wait: 3600 },
      { line: flAt('# Inpatient (入院)', '- Admit → ward bed → daily care → discharge', '- Beds are the scarce resource', '- A full ward makes the ER wait (boarding)'), say: f('Wards are <b>{0}% full</b>. {1} patients need a bed but only {2} are free, so {3} wait in the ER until someone is discharged — <b>boarding</b>.', FL_OPCT, FL_NEED, FL_FREE, FL_WAITING), run: function (a) {
        flNote(a, 'Inpatient · 入院', li('A bed is free only after a <b>discharge</b>, often late in the day.') + li('Early discharges free beds for the ER.'));
        paint(a, FL_ALL, flBase(a, [2]).concat(['note', 'bdh', 'bdt']).concat(keys('bd', FL_SQ))); wires(a, FL_W, []);
        a.flash($('bdt'));
      }, wait: 4200 },
      { line: flAt('# Takeaway', 'Three flows, one system: they share beds and staff'), say: 'The three flows are <b>one system</b>: they share beds, staff, labs and scanners. Fix flow end to end, not one door at a time.', run: function (a) {
        flNote(a, 'Think in flows', li('Measure <b>waits</b> at each hand-off.') + li('The bottleneck is often far from where people complain.'));
        paint(a, FL_ALL, flBase(a, [0, 1, 2]).concat(['note', 'moral'])); wires(a, FL_W, ['wa']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Departments and roles ======================= */
  var dpCode = [
    '# A hospital is many teams',
    'Each department owns one part of the patient journey',
    '',
    '# Clinical departments (診療科)',
    '- Doctors by specialty: internal medicine, surgery …',
    '- The emergency department takes walk-ins and ambulances',
    '',
    '# Clinical support (中央診療部門)',
    '- Laboratory, radiology, pharmacy, rehabilitation',
    '- They serve every clinical department',
    '',
    '# Nursing (看護部)',
    '- The largest team: at the bedside 24 hours a day',
    '',
    '# Administration (事務部)',
    '- Medical affairs (医事課): registration and billing',
    '- Health records and IT keep the data right',
    '',
    '# One patient, many departments',
    'ER → lab → radiology → cardiology → ward → pharmacy → billing',
    '',
    '# Staff at Aozora General (fictional)',
    '- 500 staff; nurses are 56%',
    '',
    '# Takeaway',
    'Care is a relay: the hand-offs are where things go wrong'
  ];
  var dpAt = finder('hc-departments', dpCode);
  /* groups: [title, Japanese, tone, x, y, [departments]] */
  var DP_G = [
    ['Clinical departments', '診療科', 'blue', 20, 40, ['Internal medicine', 'Surgery', 'Pediatrics', 'Emergency']],
    ['Clinical support', '中央診療部門', 'purple', 240, 40, ['Laboratory', 'Radiology', 'Pharmacy', 'Rehabilitation']],
    ['Nursing', '看護部', 'green', 20, 206, ['Wards', 'Outpatient', 'Operating room', 'ICU']],
    ['Administration', '事務部', 'amber', 240, 206, ['Medical affairs', 'Health records', 'IT', 'Finance & HR']]
  ];
  var dpD = function (g) { return range(4).map(function (j) { return 'd' + (g * 4 + j); }); };
  var DP_DEPTS = [].concat(dpD(0), dpD(1), dpD(2), dpD(3));
  /* one patient's path (department index) and what happens there */
  var DP_PATH = [[3, 'chest pain'], [4, 'blood test'], [5, 'chest CT'], [0, 'cardiology'], [8, 'ward stay'], [6, 'medicines'], [12, 'the bill'], [13, 'coding']];
  var DP_STAFF = [['Doctors', 60, 'blue'], ['Nurses', 280, 'green'], ['Pharmacists', 12, 'purple'], ['Lab & radiology', 40, 'amber'],
    ['Therapists', 25, 'gray'], ['Admin & other', 83, 'red']];
  var DP_TOTAL = sum(DP_STAFF.map(function (s) { return s[1]; })), DP_NPCT = Math.round(100 * DP_STAFF[1][1] / DP_TOTAL);
  if (DP_TOTAL !== 500 || DP_NPCT !== 56 || DP_PATH.length !== 8 || DP_DEPTS.length !== 16) throw new Error('hc-departments: data');
  var DP_ALL = keys('g', 4).concat(DP_DEPTS, keys('sl', 6), keys('s', 6), ['sh', 'st', 'side', 'moral']);
  var DP_GRID = keys('g', 4).concat(DP_DEPTS);
  var dpOn = function (a, on) { mark(a, DP_DEPTS, on, 'on'); mark(a, DP_DEPTS, DP_DEPTS.filter(function (k) { return on.indexOf(k) < 0; }), 'dim'); };
  S.push({
    level: 'core', id: 'hc-departments', title: 'Hospital Departments and Who Does What', pillar: 'Organisation', file: 'departments.md',
    tag: 'A hospital is <b>many teams</b> — clinical, support, nursing and administration — passing one patient between them.',
    code: dpCode.join('\n'),
    html: DP_G.map(function (g, gi) {
      return I($('g' + gi), g[3], g[4], hd(g[0] + '<small>' + g[1] + '</small>'), { w: 210, h: 156, cls: 'card ' + g[2] + ' ' + P + 'grp hidden' }) +
        g[5].map(function (d, j) {
          return I($('d' + (gi * 4 + j)), g[3] + 8 + (j % 2) * 100, g[4] + 54 + Math.floor(j / 2) * 50, '<b>' + d + '</b>', { w: 94, h: 42, cls: P + 'node ' + P + 'dept ' + g[2] + ' hidden' });
        }).join('');
    }).join('') +
      I($('sh'), 20, 40, 'Aozora General · staff by job (people)', { w: 420, cls: P + 'cap hidden' }) +
      DP_STAFF.map(function (s, k) {
        return I($('sl' + k), 20, 76 + k * 44, s[0], { w: 110, h: 32, cls: P + 'blab hidden' }) +
          I($('s' + k), 140, 76 + k * 44, '<span>' + s[1] + '</span>', { w: Math.max(36, s[1]), h: 32, cls: P + 'bar ' + s[2] + ' hidden' });
      }).join('') +
      I($('st'), 20, 346, f('{0} staff in total · nurses {1}%', DP_TOTAL, DP_NPCT), { w: 420, cls: P + 'tag green hidden' }) +
      side('side') +
      moral('moral', 'Care is a relay: the hand-offs are where things go wrong'),
    steps: [
      { line: dpAt('# A hospital is many teams', 'Each department owns one part of the patient journey'), say: 'A hospital is not one team but <b>four groups</b> of departments, each owning one part of the patient journey.', run: function (a) {
        a.text($('side'), hd('Four groups') + li('<b>Clinical</b>: doctors by specialty.') + li('<b>Support</b>: tests, images, drugs.') +
          li('<b>Nursing</b>: care at the bedside.') + li('<b>Administration</b>: money, records, IT.'));
        paint(a, DP_ALL, keys('g', 4).concat(['side'])); dpOn(a, []);
      }, wait: 3600 },
      { line: dpAt('# Clinical departments (診療科)', '- Doctors by specialty: internal medicine, surgery …'), say: '<b>Clinical departments</b> (診療科) group doctors by specialty. Each owns its patients’ diagnosis and treatment plan.', run: function (a) {
        a.text($('side'), hd('Clinical departments') + li('A 300-bed hospital may have 15–25 specialties.') +
          li('The <b>attending doctor</b> (主治医) decides the plan and writes the orders.'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, dpD(0));
      }, wait: 3600 },
      { line: dpAt('- The emergency department takes walk-ins and ambulances'), say: 'The <b>emergency department</b> is the door that never closes: walk-ins and ambulances, day and night.', run: function (a) {
        a.text($('side'), hd('Emergency') + li('Stabilise first, then hand over to a specialty.') +
          li('Japan grades emergency hospitals by the level of care they can give.'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, ['d3']);
        a.flash($('d3'));
      }, wait: 3400 },
      { line: dpAt('# Clinical support (中央診療部門)', '- Laboratory, radiology, pharmacy, rehabilitation', '- They serve every clinical department'), say: '<b>Clinical support</b> departments — lab, radiology, pharmacy, rehab — serve every specialty. They run on <b>orders</b> from doctors.', run: function (a) {
        a.text($('side'), hd('Clinical support') + li('<b>Laboratory</b>: blood and urine tests.') + li('<b>Radiology</b>: X-ray, CT, MRI.') +
          li('<b>Pharmacy</b>: checks and dispenses drugs.') + li('<b>Rehabilitation</b>: physical and occupational therapy.'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, dpD(1));
      }, wait: 3800 },
      { line: dpAt('# Nursing (看護部)', '- The largest team: at the bedside 24 hours a day'), say: '<b>Nursing</b> is the largest team. Nurses are with patients 24 hours a day, in shifts, and carry out most orders.', run: function (a) {
        a.text($('side'), hd('Nursing') + li('Ward nurses give drugs, check vital signs and watch for change.') +
          li('Shift hand-overs pass the patient from one nurse to the next.'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, dpD(2));
      }, wait: 3600 },
      { line: dpAt('# Administration (事務部)', '- Medical affairs (医事課): registration and billing', '- Health records and IT keep the data right'), say: '<b>Administration</b> keeps money and data right: registration and billing (医事課), health records, IT, finance and HR.', run: function (a) {
        a.text($('side'), hd('Administration') + li('<b>Medical affairs</b> (医事課): registration, billing, insurance claims.') +
          li('<b>Health records</b>: coding and record quality.') + li('<b>IT</b>: the electronic records and every system around them.'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, dpD(3));
      }, wait: 3800 },
      { line: dpAt('# One patient, many departments', 'ER → lab → radiology → cardiology → ward → pharmacy → billing'), say: 'Follow one patient with chest pain: <b>eight departments</b> touch the case, each one handing it to the next.', run: function (a) {
        a.text($('side'), hd('Mr. Mori, 58, chest pain') + li(DP_PATH.map(function (p) { return p[1]; }).join(' → ')) +
          li('Each hand-off passes <b>information</b>: an order, a result, a note.'));
        paint(a, DP_ALL, DP_GRID.concat(['side'])); dpOn(a, DP_PATH.map(function (p) { return 'd' + p[0]; }));
        range(DP_PATH.length - 1).forEach(function (k) { a.later(k * 330, function () { a.send($('d' + DP_PATH[k][0]), $('d' + DP_PATH[k + 1][0]), '●'); }); });
      }, wait: 4200 },
      { line: dpAt('# Staff at Aozora General (fictional)', '- 500 staff; nurses are 56%'), say: f('Aozora General has {0} staff. <b>Nurses are {1}%</b>; doctors are only {2}.', DP_TOTAL, DP_NPCT, DP_STAFF[0][1]), run: function (a) {
        a.text($('side'), hd('Staff mix') + li('Staffing rules (e.g. nurses per patient) also affect how much a hospital is paid.') +
          li('IT systems must work for <b>nurses</b> first: they use them most.'));
        paint(a, DP_ALL, keys('sl', 6).concat(keys('s', 6), ['sh', 'st', 'side'])); dpOn(a, []);
        a.flash($('s1'));
      }, wait: 3800 },
      { line: dpAt('# Takeaway', 'Care is a relay: the hand-offs are where things go wrong'), say: 'Care is a <b>relay</b>. Most errors and delays happen at hand-offs, so good systems make hand-offs clear.', run: function (a) {
        a.text($('side'), hd('Why it matters for IT') + li('Each department has its own system, but the <b>patient record</b> must be one.') +
          li('Next level: the electronic record, orders and results.'));
        paint(a, DP_ALL, DP_GRID.concat(['side', 'moral'])); dpOn(a, DP_PATH.map(function (p) { return 'd' + p[0]; }));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hc-money': {
      facts: [
        ['Provider', 'whoever gives the care: hospital, clinic, pharmacy'],
        ['Payer', 'whoever pays most of the bill: a public or private insurer, or the state'],
        ['Copay', 'the share the patient pays at the desk (a fixed amount or a percentage)'],
        ['Fee-for-service', 'a price for each item of care; simple, but rewards volume'],
        ['Per case / per diem', 'one price per diagnosis group, per stay or per day (e.g. DRG in the US, DPC in Japan)']
      ],
      pitfalls: [
        'Thinking the patient is the main customer for revenue: in most systems the payer’s rules decide the price.',
        'Forgetting the delay: insurers pay weeks after the care, so cash flow needs planning.',
        'Treating “more volume” as always good: under per-case payment a longer stay can lose money.',
        'Quoting another country’s prices or rules for Japan: fee schedules and copays differ by country and change over time.'
      ],
      uses: [
        'Explaining to an IT team why billing data must be complete before the month closes.',
        'Sizing a project’s value: a 1% gain in bed use matters when margins are about 2%.',
        'Reading a hospital’s annual report: revenue by inpatient/outpatient and the staff-cost ratio.'
      ],
      interview: [
        { q: 'Who pays a hospital, and how are prices set?', a: 'Mostly insurers (public or private), plus the patient’s copay and some government money. Prices are set by rules: fee-for-service per item, or one price per diagnosis group per case or per day. Japan uses a national fee schedule in points.' },
        { q: 'Why are hospital margins so thin?', a: 'Prices are fixed by payers, while costs — mostly staff — are high and hard to cut. Results improve mainly by using beds, staff and equipment well.' }
      ]
    },
    'hc-patient-flow': {
      facts: [
        ['Outpatient (外来)', 'care without an overnight stay: planned visits, tests, prescriptions'],
        ['Inpatient (入院)', 'care that needs a hospital bed for at least one night'],
        ['Triage', 'a quick check that sorts emergency patients by urgency, not arrival time'],
        ['JTAS', 'Japan Triage and Acuity Scale: 5 levels, based on Canada’s CTAS'],
        ['Boarding', 'an admitted patient waiting in the ER because no ward bed is free']
      ],
      pitfalls: [
        'Fixing one department’s queue while the real bottleneck is elsewhere (often ward beds).',
        'Measuring only averages: a few very long waits hurt the most.',
        'Discharging late in the day, so beds free up after the ER has already filled.',
        'Treating triage order as unfair: it is a safety rule, and patients need it explained.'
      ],
      uses: [
        'Mapping timestamps from check-in to payment to find where outpatients wait.',
        'A bed board that shows free, cleaning and soon-to-be-discharged beds.',
        'Planning discharges before noon so ER admissions get beds sooner.'
      ],
      interview: [
        { q: 'What is boarding, and why does it matter?', a: 'An admitted patient who waits in the ER for a ward bed. It fills ER spaces, so new patients wait longer; the fix is usually on the wards (earlier discharges, bed management), not in the ER.' },
        { q: 'How would you find where outpatients lose time?', a: 'Pull timestamps for each step (check-in, call-in, tests, results, payment), compute waiting versus care time per step, and look at the biggest waits and their variation.' }
      ]
    },
    'hc-departments': {
      facts: [
        ['診療科 (shinryōka)', 'clinical department: doctors grouped by specialty'],
        ['中央診療部門', 'central clinical support: lab, radiology, pharmacy, rehab, operating theatres'],
        ['看護部 (kangobu)', 'the nursing department, usually the largest group of staff'],
        ['医事課 (ijika)', 'medical affairs: registration, billing and insurance claims'],
        ['主治医 (shujii)', 'the attending doctor responsible for a patient’s plan']
      ],
      pitfalls: [
        'Designing a system around doctors only; nurses and clerks use it far more.',
        'Assuming one department knows what another did: hand-offs need explicit information.',
        'Ignoring night and weekend shifts when planning staffing or system downtime.',
        'Forgetting health records and billing staff in IT projects — they own data quality.'
      ],
      uses: [
        'Choosing whom to interview in a hospital IT project: every group on the patient path.',
        'Explaining why an order system touches lab, radiology, pharmacy and nursing at once.',
        'Mapping one patient journey across departments to find hand-off delays.'
      ],
      interview: [
        { q: 'Name the main groups of hospital departments.', a: 'Clinical departments (specialties), clinical support (lab, radiology, pharmacy, rehab), nursing, and administration (medical affairs and billing, health records, IT, finance, HR).' },
        { q: 'Why do hand-offs matter in a hospital?', a: 'A patient passes through many teams; each hand-off can lose information or time. Clear orders, results and notes in one shared record make hand-offs safer.' }
      ]
    }
  });
})();
