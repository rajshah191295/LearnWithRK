/* Medical Devices track — Intermediate lessons (level 'mid'): the quality system and design controls, the IT systems
 * and data flow (sample architecture), and the KPIs that matter. Notes panel; each step highlights note lines found by
 * their text (throws if missing). Every step paints its full end state (lesson() shows exactly the listed items and
 * draws exactly the listed wires). All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not regulatory or legal advice.
 * CSS: intermediate.css (every class and id prefixed tmedicaldev-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tmedicaldev-m-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Beds {0} of {1}', 276, 300): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('medical-devices ' + name + ': note line not found: ' + arguments[k]);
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
  var side = function () { return I($('side'), 470, 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var moral = function (text) { return I($('moral'), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t, st) {
    return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden', style: st });
  };
  var tag = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: P + 'tag ' + (t || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, html) { return I($(k), x, y, html, { w: w, cls: P + 'cap hidden' }); };
  var chip = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'pchip ' + (t || 'gray') + ' hidden' }); };
  var cell = function (k, x, y, w, h, html, t) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'cell ' + (t || 'gray') + ' hidden' }); };
  var hl = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'hl hidden' }); };
  var blab = function (k, x, y, w, h, html) { return I($(k), x, y, html, { w: w, h: h, cls: P + 'blab hidden' }); };
  var bar = function (k, x, y, w, h, html, t) { return I($(k), x, y, '<span>' + html + '</span>', { w: w, h: h, cls: P + 'bar ' + (t || 'gray') + ' hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  /* lesson(all, W, at, reset) returns a step maker:
     st([note lines], say, side html, [shown keys], [drawn wires], extra(a), wait).
     Every step resets the lesson, shows exactly `shown` (+ the side card) and draws exactly `drawn`. */
  var lesson = function (all, W, at, reset) {
    return function (lines, say, sideHtml, on, ws, fx, wait) {
      return { line: at.apply(null, lines), say: say, run: function (a) {
        if (reset) reset(a);
        if (sideHtml) a.text($('side'), sideHtml);
        paint(a, all, sideHtml ? on.concat(['side']) : on);
        wires(a, W, ws || []);
        if (fx) fx(a);
      }, wait: wait || 3800 };
    };
  };

  var S = [];
  /* ======================= 1. The quality system and design controls ======================= */
  var qmCode = [
    '# The quality system',
    'A documented way of working for every step of the device’s life',
    '- ISO 13485: the international QMS standard for devices',
    '- Japan’s QMS ordinance and the US QMSR both build on it',
    '',
    '# Design controls',
    '- User needs → design inputs → design outputs',
    '- Verification: outputs meet inputs',
    '- Validation: the device meets user needs',
    '- Design transfer: hand the design to production',
    '',
    '# Three records you will hear about',
    '- DHF: how the design was made',
    '- DMR: how to make it (the recipe)',
    '- DHR: how each lot or unit was made',
    '',
    '# CAPA: corrective and preventive action',
    '- Problem → root cause → fix → check it worked',
    '- Kumo IP-3 (fictional): 6 opened · 4 closed effective · 2 open',
    '',
    '# Takeaway',
    'If it is not documented, it did not happen'
  ];
  var qmAt = finder('md-qms', qmCode);
  var QM_PROC = [['Documents', 'gray'], ['Training', 'blue'], ['Design', 'purple'], ['Purchasing', 'amber'],
    ['Production', 'blue'], ['Complaints', 'red'], ['CAPA', 'green'], ['Audits', 'gray']];
  var QM_DC = [['User needs', 'what users must achieve', 'green'], ['Design inputs', 'measurable requirements', 'blue'],
    ['Design process', 'build, prototype, review', 'gray'], ['Design outputs', 'drawings, code, specs', 'blue'], ['Medical device', 'the finished product', 'purple']];
  var QM_REC = [['DHF', 'Design history file · how the design was made', 'one per design', 'purple'],
    ['DMR', 'Device master record · how to make it', 'one per model', 'blue'],
    ['DHR', 'Device history record · how each lot was made', 'one per lot or unit', 'green']];
  var QM_CAPA = [['Problem', 'red'], ['Root cause', 'amber'], ['Fix', 'blue'], ['Check it worked', 'green']];
  var QM_OPEN = 6, QM_CLOSED = 4, QM_LEFT = 2;
  if (QM_OPEN !== QM_CLOSED + QM_LEFT || QM_DC.length !== 5 || QM_PROC.length !== 8) throw new Error('md-qms: data');
  var QM_DY = function (k) { return 50 + k * 62; };
  var QM_CP = [[155, 46], [300, 146], [155, 246], [10, 146]];
  var QM_ALL = ['qs', 'iso', 'jp', 'us', 'vft', 'vdt', 'tt', 'rc', 'co', 'cc', 'cp', 'side', 'moral']
    .concat(keys('p', 8), keys('b', 5), keys('r', 3), keys('rt', 3), keys('c', 4));
  var QM_W = ['vf', 'vd'].concat(keys('dw', 4), keys('cw', 4));
  var QM_P = ['qs'].concat(keys('p', 8));
  var QM_C = keys('c', 4), QM_CW = keys('cw', 4);
  var qm = lesson(QM_ALL, QM_W, qmAt, null);
  S.push({
    level: 'mid', id: 'md-qms', title: 'The Quality System and Design Controls', pillar: 'Quality', file: 'qms.md',
    tag: 'A device is built inside a <b>quality system</b>: design controls prove it is right, records prove it was done.',
    code: qmCode.join('\n'),
    html: svg(range(4).map(function (k) { return wire($('dw' + k), 'M 130 ' + (QM_DY(k) + 46) + ' L 130 ' + QM_DY(k + 1), {}); }).join('') +
        wire($('vf'), 'M 232 259 C 290 259 290 135 232 135', { cls: 'dashed' }) +
        wire($('vd'), 'M 232 321 C 430 321 430 73 232 73', { cls: 'dashed' }) +
        wire($('cw0'), 'M 295 74 C 350 74 370 104 370 146', {}) + wire($('cw1'), 'M 370 202 C 370 256 340 274 295 274', {}) +
        wire($('cw2'), 'M 155 274 C 100 274 80 246 80 202', {}) + wire($('cw3'), 'M 80 146 C 80 100 110 74 155 74', {})) +
      cap('qs', 20, 34, 430, 'One quality system, many processes') +
      QM_PROC.map(function (p, k) { return chip('p' + k, 20 + (k % 4) * 108, 70 + Math.floor(k / 4) * 72, 100, 56, p[0], p[1]); }).join('') +
      tag('iso', 20, 236, 430, 'ISO 13485 · the shared standard', 'blue') +
      tag('jp', 20, 280, 210, 'Japan: QMS ordinance', 'red') + tag('us', 240, 280, 210, 'US: QMSR', 'purple') +
      QM_DC.map(function (d, k) { return node('b' + k, 30, QM_DY(k), 200, 46, d[0], d[1], d[2]); }).join('') +
      tag('vft', 236, 184, 120, 'Verification', 'purple') + tag('vdt', 330, 234, 120, 'Validation', 'green') +
      tag('tt', 30, 352, 200, 'Design transfer → production', 'amber') +
      QM_REC.map(function (r, k) {
        return node('r' + k, 20 + k * 146, 60, 136, 140, r[0], r[1], r[3]) + tag('rt' + k, 20 + k * 146, 214, 136, r[2], r[3]);
      }).join('') +
      cap('rc', 20, 280, 430, 'Newer rules use other names, but auditors still ask for all three') +
      QM_CAPA.map(function (c, k) { return node('c' + k, QM_CP[k][0], QM_CP[k][1], 140, 56, c[0], '', c[1]); }).join('') +
      tag('co', 155, 120, 140, f('opened: {0}', QM_OPEN), 'gray') + tag('cc', 155, 156, 140, f('closed effective: {0}', QM_CLOSED), 'green') +
      tag('cp', 155, 204, 140, f('still open: {0}', QM_LEFT), 'amber') +
      side() + moral('If it is not documented, it did not happen'),
    steps: [
      qm(['# The quality system', 'A documented way of working for every step of the device’s life'],
        'A <b>quality management system</b> (QMS) is the company’s documented way of working: design, buying, making, complaints, all of it.',
        hd('QMS in one line') + li('Written procedures, trained people and <b>records</b> that prove the work was done.') + li('Regulators and auditors check it.'),
        QM_P, [], null, 3800),
      qm(['- ISO 13485: the international QMS standard for devices', '- Japan’s QMS ordinance and the US QMSR both build on it'],
        '<b>ISO 13485</b> is the common QMS standard; Japan’s QMS ordinance and the US QMSR both build on it.',
        hd('One standard, local rules') + li('A well-built QMS can serve many markets, with local additions.') + li('Auditors visit regularly; findings must be fixed.'),
        QM_P.concat(['iso', 'jp', 'us']), [], function (a) { a.flash($('iso')); }, 4000),
      qm(['# Design controls', '- User needs → design inputs → design outputs'],
        'Design controls turn <b>user needs</b> into measurable <b>design inputs</b>, and the design work into <b>outputs</b>: drawings, code, specifications.',
        hd('Inputs and outputs') + li('An input is testable: “flow accurate to ±5%”, not “accurate”.') + li('Each stage ends with a documented <b>design review</b>.'),
        keys('b', 4), keys('dw', 3), null, 4000),
      qm(['- Verification: outputs meet inputs'],
        '<b>Verification</b> checks that the outputs meet the inputs: bench tests, software tests, measurements.',
        hd('Did we build it right?') + li('Every input needs a test that proves it.') + li('A <b>traceability matrix</b> links each input to its tests.'),
        keys('b', 4).concat(['vft']), keys('dw', 3).concat(['vf']), null, 3800),
      qm(['- Validation: the device meets user needs'],
        '<b>Validation</b> checks the finished device against the user needs, with real users in real or simulated settings.',
        hd('Did we build the right thing?') + li('Usability tests and clinical evaluation belong here.') + li('Validation uses production-equivalent units.'),
        keys('b', 5).concat(['vft', 'vdt']), keys('dw', 4).concat(['vf', 'vd']), null, 3800),
      qm(['- Design transfer: hand the design to production'],
        '<b>Design transfer</b> hands a proven design to production, so every unit is made the same way.',
        hd('Design transfer') + li('Production specs, test methods, supplier controls.') + li('A weak transfer shows up later as factory defects.'),
        keys('b', 5).concat(['vft', 'vdt', 'tt']), keys('dw', 4).concat(['vf', 'vd']), function (a) { a.flash($('tt')); }, 3800),
      qm(['# Three records you will hear about', '- DHF: how the design was made', '- DMR: how to make it (the recipe)', '- DHR: how each lot or unit was made'],
        'Three records follow a device: the <b>DHF</b> (how it was designed), the <b>DMR</b> (how to make it) and the <b>DHR</b> (how each lot was made).',
        hd('Records, not memories') + li('The names come from older US rules and are still used every day.') + li('Auditors pick one lot and follow its records back to the design.'),
        keys('r', 3).concat(keys('rt', 3), ['rc']), [], null, 4200),
      qm(['# CAPA: corrective and preventive action', '- Problem → root cause → fix → check it worked'],
        '<b>CAPA</b> fixes problems at the root: find the cause, fix it, then <b>prove the fix worked</b>.',
        hd('CAPA') + li('Corrective: stop it happening again. Preventive: stop it happening at all.') +
          li('Closing a CAPA without an effectiveness check is a classic audit finding.'),
        QM_C, QM_CW, null, 4000),
      qm(['- Kumo IP-3 (fictional): 6 opened · 4 closed effective · 2 open', '# Takeaway', 'If it is not documented, it did not happen'],
        f('Kumo opened {0} CAPAs this year: {1} closed as effective, {2} still open. <b>Records prove each step.</b>', QM_OPEN, QM_CLOSED, QM_LEFT),
        hd('Remember') + li('Open CAPAs are reviewed by management.') + li('If it is not written down, an auditor treats it as not done.'),
        QM_C.concat(['co', 'cc', 'cp', 'moral']), QM_CW, null, 4200)
    ]
  });

  /* ======================= 2. IT systems and data flow ======================= */
  var syCode = [
    '# Six systems, one device',
    '- PLM: design data, parts lists, drawings, design history',
    '- eQMS: documents, training, changes, CAPA, complaints',
    '- MES: work orders, checks, device history records',
    '- ERP: orders, stock, lots, shipments',
    '- CRM and service: installed base, visits, complaints',
    '- RIM: submissions and registrations per country',
    '',
    '# Data that must line up',
    '- One part number and one UDI from design to shipping',
    '- A change in PLM opens change control in the eQMS',
    '',
    '# Trace a lot (fictional)',
    '- Lot S2407: 1,200 infusion sets',
    '- Shipped to 5 hospitals',
    '- Found in minutes, not days',
    '',
    '# Validated systems',
    '- Software that holds quality records is validated for its use',
    '',
    '# Takeaway',
    'Traceability is the backbone of device IT'
  ];
  var syAt = finder('md-systems', syCode);
  /* systems: [key, name, data, x, y, tone] */
  var SY_SYS = [['PLM', 'design data, DHF', 20, 60, 'purple'], ['eQMS', 'CAPA, complaints', 170, 60, 'green'], ['RIM', 'registrations', 320, 60, 'red'],
    ['MES', 'work orders, DHR', 20, 210, 'blue'], ['ERP', 'orders, stock, lots', 170, 210, 'amber'], ['CRM', 'installed base, service', 320, 210, 'gray']];
  /* lot S2407: [hospital, sets] */
  var SY_H = [['Aozora', 400], ['Minato', 300], ['Hikari', 250], ['Sakura', 150], ['Kawabe', 100]];
  var SY_LOT = 1200, SY_HT = sum(SY_H.map(function (h) { return h[1]; }));
  if (SY_HT !== SY_LOT || SY_H.length !== 5) throw new Error('md-systems: data');
  var SY_ALL = ['l2', 'l5', 'one', 'val', 'lot', 'tr', 'side', 'moral'].concat(keys('s', 6), keys('h', 5));
  var SY_W = keys('w', 6).concat(keys('tw', 5));
  var SY_FULL = keys('s', 6).concat(['l2', 'l5']), SY_FW = keys('w', 6);
  var SY_TR = ['lot'].concat(keys('h', 5)), SY_TW = keys('tw', 5);
  var sy = lesson(SY_ALL, SY_W, syAt, null);
  S.push({
    level: 'mid', id: 'md-systems', title: 'IT Systems and Data Flow', pillar: 'Systems', file: 'systems.md',
    tag: 'Six systems carry a device from design to the hospital, and <b>traceability</b> ties them together.',
    code: syCode.join('\n'),
    html: svg(wire($('w0'), 'M 140 96 L 170 96', {}) + wire($('w1'), 'M 290 96 L 320 96', {}) + wire($('w2'), 'M 80 132 L 80 210', {}) +
        wire($('w3'), 'M 140 246 L 170 246', {}) + wire($('w4'), 'M 290 246 L 320 246', {}) +
        wire($('w5'), 'M 380 210 C 380 172 262 172 252 132', { cls: 'dashed' }) +
        SY_H.map(function (h, k) { return wire($('tw' + k), 'M 150 190 C 205 190 205 ' + (71 + k * 64) + ' 260 ' + (71 + k * 64), {}); }).join('')) +
      SY_SYS.map(function (s, k) { return node('s' + k, s[2], s[3], 120, 72, s[0], s[1], s[4]); }).join('') +
      hl('l2', 86, 158, 80, 24, 'the recipe') + hl('l5', 318, 150, 110, 22, 'complaints') +
      tag('one', 20, 320, 430, 'One part number and one UDI, from design to shipping', 'blue') +
      tag('val', 20, 320, 430, 'Validated for intended use, with an audit trail', 'purple') +
      node('lot', 20, 150, 130, 80, 'Lot S2407', f('{0} infusion sets', num(SY_LOT)), 'amber') +
      SY_H.map(function (h, k) { return node('h' + k, 260, 46 + k * 64, 190, 50, f('{0} Hospital', h[0]), f('{0} sets', h[1]), 'blue'); }).join('') +
      tag('tr', 20, 250, 130, f('{0} hospitals · {1} sets · 0 unknown', SY_H.length, num(SY_HT)), 'green') +
      side() + moral('Traceability is the backbone of device IT'),
    steps: [
      sy(['# Six systems, one device', '- PLM: design data, parts lists, drawings, design history'],
        'Device companies run on a few core systems. <b>PLM</b> holds the design: parts, drawings, software versions and design history.',
        hd('PLM · product lifecycle management') + li('The single source of truth for “what is the product”.') + li('Every change goes through a controlled change order.'),
        ['s0'], [], null, 3800),
      sy(['- eQMS: documents, training, changes, CAPA, complaints'],
        'The <b>eQMS</b> (electronic QMS) runs documents, training, changes, CAPAs and complaints.',
        hd('eQMS') + li('A design change in PLM opens <b>change control</b> in the eQMS.') + li('Approvals carry e-signatures and an audit trail.'),
        ['s0', 's1'], ['w0'], null, 3800),
      sy(['- MES: work orders, checks, device history records', '- ERP: orders, stock, lots, shipments'],
        '<b>MES</b> runs the factory floor and writes each device history record; <b>ERP</b> tracks orders, stock and lots.',
        hd('MES and ERP') + li('MES checks each step against the recipe from PLM.') + li('ERP knows which lot went to which customer.'),
        ['s0', 's1', 's3', 's4', 'l2'], ['w0', 'w2', 'w3'], null, 4000),
      sy(['- CRM and service: installed base, visits, complaints'],
        '<b>CRM and service</b> know the installed base: which unit sits in which hospital, its visits and its complaints.',
        hd('CRM and service') + li('A service call that mentions a fault is a <b>complaint</b> and must reach the eQMS.') + li('Missed hand-offs here are a common audit finding.'),
        ['s0', 's1', 's3', 's4', 's5', 'l2', 'l5'], ['w0', 'w2', 'w3', 'w4', 'w5'], null, 4000),
      sy(['- RIM: submissions and registrations per country'],
        '<b>RIM</b> (regulatory information management) tracks submissions and registrations country by country.',
        hd('RIM') + li('Which version is approved in which country?') + li('One change may need a new filing in some countries, not others.'),
        SY_FULL, SY_FW, function (a) { a.flash($('s2')); }, 3800),
      sy(['# Data that must line up', '- One part number and one UDI from design to shipping', '- A change in PLM opens change control in the eQMS'],
        'The systems must agree: <b>one part number and one UDI</b> flow from design to the label to the shipment.',
        hd('Master data') + li('Mismatched master data breaks traceability.') + li('Integration projects spend most of their time here.'),
        SY_FULL.concat(['one']), SY_FW, function (a) { a.send($('s0'), $('s3'), 'part no.'); }, 4000),
      sy(['# Trace a lot (fictional)', '- Lot S2407: 1,200 infusion sets', '- Shipped to 5 hospitals'],
        f('A supplier warns about lot S2407: {0} infusion sets. ERP shows they went to <b>{1} hospitals</b>.', num(SY_LOT), SY_H.length),
        hd('Lot trace') + li('Lot number on the label → ERP shipment records → customers.') + li('Units still in the warehouse are put on hold.'),
        SY_TR, SY_TW, null, 4000),
      sy(['- Found in minutes, not days'],
        'With linked systems the trace takes <b>minutes, not days</b>, so hospitals hear quickly.',
        hd('Speed matters') + li('Paper or separate spreadsheets make this slow and error-prone.') + li('Mock recalls test the trace once or twice a year.'),
        SY_TR.concat(['tr']), SY_TW, function (a) { a.flash($('tr')); }, 3800),
      sy(['# Validated systems', '- Software that holds quality records is validated for its use', '# Takeaway', 'Traceability is the backbone of device IT'],
        'Systems that hold quality records are <b>validated for their intended use</b>, with risk-based testing and records.',
        hd('Validation of systems') + li('This includes configured cloud (SaaS) tools.') + li('Data integrity: complete, accurate, traceable, with an audit trail.'),
        SY_FULL.concat(['val', 'moral']), SY_FW, null, 4200)
    ]
  });

  /* ======================= 3. KPIs that matter ======================= */
  var kpCode = [
    '# Measure quality, factory, supply and the field',
    '',
    '# Quality',
    '- Complaint rate = complaints ÷ units sold × 1,000,000',
    '- 90 complaints on 2,000,000 sets = 45 per million',
    '- CAPA cycle time: days from open to closed effective',
    '',
    '# Factory',
    '- First-pass yield = passed first time ÷ built',
    '- 4,750 of 5,000 pumps = 95.0%',
    '',
    '# Supply',
    '- On-time delivery = on-time orders ÷ all orders',
    '- 1,880 of 2,000 orders = 94.0%',
    '',
    '# Field',
    '- Field failure rate = failures ÷ pumps in use, a year',
    '- 180 of 12,000 pumps = 1.5%',
    '',
    '# Read KPIs together',
    '- Compare each with its target: green met, amber watch',
    '- A falling complaint rate can mean fewer reports, not fewer faults',
    '',
    '# Takeaway',
    'Pick a few KPIs, define them once, trend them monthly'
  ];
  var kpAt = finder('md-kpis', kpCode);
  var KP_SETS = 2000000, KP_CMP = 90, KP_RATE = KP_CMP / KP_SETS * 1000000;
  var KP_CAPA = [40, 55, 62, 70, 85, 108], KP_CT = sum(KP_CAPA) / KP_CAPA.length, KP_CMAX = 90;
  var KP_COVER = KP_CAPA.filter(function (d) { return d > KP_CMAX; }).length;
  var KP_BUILT = 5000, KP_PASS = 4750, KP_FPY = (100 * KP_PASS / KP_BUILT).toFixed(1);
  var KP_ORD = 2000, KP_ONT = 1880, KP_OTD = (100 * KP_ONT / KP_ORD).toFixed(1);
  var KP_BASE = 12000, KP_FAIL = 180, KP_FFR = (100 * KP_FAIL / KP_BASE).toFixed(1);
  /* tiles: [label, value, note, met?] */
  var KP_T = [
    ['Complaint rate', String(KP_RATE), 'per million · target ≤ 50', KP_RATE <= 50],
    ['CAPA cycle time', f('{0} days', KP_CT), f('average · target ≤ {0}', KP_CMAX), KP_CT <= KP_CMAX],
    ['First-pass yield', KP_FPY + '%', 'target ≥ 97%', +KP_FPY >= 97],
    ['On-time delivery', KP_OTD + '%', 'target ≥ 95%', +KP_OTD >= 95],
    ['Field failure rate', KP_FFR + '%', 'a year · target ≤ 2%', +KP_FFR <= 2]];
  var KP_MET = KP_T.filter(function (t) { return t[3]; }).length;
  if (KP_RATE !== 45 || KP_CT !== 70 || KP_COVER !== 1 || KP_FPY !== '95.0' || KP_OTD !== '94.0' || KP_FFR !== '1.5' || KP_MET !== 3) throw new Error('md-kpis: data');
  var KP_C = [
    f('{0} complaints ÷ {1} sets × 1,000,000 = {2} per million', KP_CMP, num(KP_SETS), KP_RATE),
    f('({0}) ÷ {1} = {2} days · {3} CAPA over {4} days', KP_CAPA.join('+'), KP_CAPA.length, KP_CT, KP_COVER, KP_CMAX),
    f('{0} passed first time ÷ {1} built = {2}%', num(KP_PASS), num(KP_BUILT), KP_FPY),
    f('{0} on time ÷ {1} orders = {2}%', num(KP_ONT), num(KP_ORD), KP_OTD),
    f('{0} failures ÷ {1} pumps in use = {2}% a year', KP_FAIL, num(KP_BASE), KP_FFR)];
  var KP_XY = [[20, 60], [166, 60], [312, 60], [20, 176], [166, 176]];
  var KP_CAT = [['Quality', 'purple'], ['Factory', 'blue'], ['Supply', 'green'], ['Field', 'amber']];
  var tile = function (k, x, y, t) {
    return I($(k), x, y, '<div class="' + P + 'tl">' + t[0] + '</div><div class="' + P + 'big">' + t[1] + '<small>' + t[2] + '</small></div>',
      { w: 136, h: 104, cls: 'card gray ' + P + 'tile hidden' });
  };
  var KP_ALL = ['kc', 'tg', 'wn', 'side', 'moral'].concat(keys('k', 4), keys('t', 5), keys('c', 5));
  var KP_TILES = keys('t', 5);
  var kpTone = function (a) { KP_T.forEach(function (t, k) { tone(a, 't' + k, t[3] ? 'green' : 'amber'); }); };
  var kp = lesson(KP_ALL, [], kpAt, function (a) { KP_TILES.forEach(function (k) { tone(a, k, 'gray'); }); });
  S.push({
    level: 'mid', id: 'md-kpis', title: 'KPIs That Matter', pillar: 'KPIs', file: 'kpis.md',
    tag: 'A few well-defined KPIs across <b>quality, factory, supply and the field</b> show how a device business is doing.',
    code: kpCode.join('\n'),
    html: cap('kc', 20, 30, 430, 'Kumo IP-3 product line, one year (fictional)') +
      KP_CAT.map(function (c, k) { return chip('k' + k, 20 + k * 110, 70, 100, 50, c[0], c[1]); }).join('') +
      KP_T.map(function (t, k) { return tile('t' + k, KP_XY[k][0], KP_XY[k][1], t); }).join('') +
      tag('tg', 312, 196, 136, 'green: target met · amber: watch', 'gray') +
      KP_C.map(function (c, k) { return tag('c' + k, 20, 300, 430, c, 'blue'); }).join('') +
      tag('wn', 20, 300, 430, 'Fewer complaints after a hotline closed? Check reporting first.', 'amber') +
      side() + moral('Pick a few KPIs, define them once, trend them monthly'),
    steps: [
      kp(['# Measure quality, factory, supply and the field'],
        'A device company watches four areas: <b>quality, factory, supply and the field</b>. A few clear KPIs beat a wall of charts.',
        hd('KPI') + li('Key performance indicator: a number with a formula, an owner and a target.') + li('Trend it monthly and act on the trend.'),
        ['kc'].concat(keys('k', 4)), [], null, 3800),
      kp(['# Quality', '- Complaint rate = complaints ÷ units sold × 1,000,000', '- 90 complaints on 2,000,000 sets = 45 per million'],
        f('Complaint rate: {0} complaints on {1} sets is <b>{2} per million</b> units sold.', KP_CMP, num(KP_SETS), KP_RATE),
        hd('Complaint rate') + li('Per million keeps small rates readable.') + li('Split it by complaint type: one rising type matters more than the total.'),
        ['kc', 't0', 'c0'], [], null, 4000),
      kp(['- CAPA cycle time: days from open to closed effective'],
        f('<b>CAPA cycle time</b> averages {0} days; {1} CAPA took longer than the {2}-day target.', KP_CT, KP_COVER, KP_CMAX),
        hd('CAPA cycle time') + li('Slow CAPAs leave known problems open.') + li('Look at the oldest open ones, not only the average.'),
        ['kc', 't0', 't1', 'c1'], [], null, 4000),
      kp(['# Factory', '- First-pass yield = passed first time ÷ built', '- 4,750 of 5,000 pumps = 95.0%'],
        f('<b>First-pass yield</b>: {0} of {1} pumps passed every test the first time, {2}%.', num(KP_PASS), num(KP_BUILT), KP_FPY),
        hd('First-pass yield') + li('Rework hides cost and risk.') + li('A falling yield often warns of a supplier or process change.'),
        ['kc', 't0', 't1', 't2', 'c2'], [], null, 4000),
      kp(['# Supply', '- On-time delivery = on-time orders ÷ all orders', '- 1,880 of 2,000 orders = 94.0%'],
        f('<b>On-time delivery</b>: {0} of {1} orders arrived on time, {2}%.', num(KP_ONT), num(KP_ORD), KP_OTD),
        hd('On-time delivery') + li('Hospitals use consumables every day.') + li('A late set can delay a treatment, so supply is a safety topic too.'),
        ['kc', 't0', 't1', 't2', 't3', 'c3'], [], null, 4000),
      kp(['# Field', '- Field failure rate = failures ÷ pumps in use, a year', '- 180 of 12,000 pumps = 1.5%'],
        f('<b>Field failure rate</b>: {0} failures across {1} pumps in use, {2}% a year.', KP_FAIL, num(KP_BASE), KP_FFR),
        hd('Field failure rate') + li('Service data shows how devices behave after sale.') + li('Rising failures feed post-market surveillance.'),
        ['kc', 'c4'].concat(KP_TILES), [], null, 4000),
      kp(['# Read KPIs together', '- Compare each with its target: green met, amber watch'],
        f('Against their targets, {0} KPIs are met and {1} need watching: <b>yield and delivery</b>.', KP_MET, KP_T.length - KP_MET),
        hd('Targets') + li('Targets come from history, contracts and risk.') + li('Amber means look closer, not panic.'),
        ['kc', 'tg'].concat(KP_TILES), [], kpTone, 4000),
      kp(['- A falling complaint rate can mean fewer reports, not fewer faults'],
        'Read KPIs together: <b>a falling complaint rate can mean fewer reports</b>, not fewer faults.',
        hd('Look behind the number') + li('Check the reporting channels before celebrating.') + li('Pair the complaint rate with service and field data.'),
        ['kc', 'tg', 'wn'].concat(KP_TILES), [], kpTone, 4000),
      kp(['# Takeaway', 'Pick a few KPIs, define them once, trend them monthly'],
        'Define each KPI once, with a formula and an owner, and <b>trend it monthly</b>.',
        hd('Remember') + li('Use the same definition at every site and in every system.') + li('KPIs feed management review in the QMS.'),
        ['kc', 'tg', 'moral'].concat(KP_TILES), [], kpTone, 4200)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'md-qms': {
      facts: [['QMS', 'Quality management system: procedures, people and records for the whole device life'],
        ['ISO 13485', 'The international QMS standard for medical devices; current edition 2016'],
        ['Design controls', 'User needs → inputs → outputs, with reviews, verification, validation and transfer'],
        ['Traceability matrix', 'A table linking each requirement to its design output and its tests'],
        ['CAPA', 'Corrective and preventive action: find the root cause, fix it, check the fix worked']],
      pitfalls: ['Writing inputs that cannot be tested (“easy to use”, “accurate”).',
        'Treating verification as validation: passing bench tests does not prove the device meets user needs.',
        'Closing a CAPA as soon as the fix is in, without checking it worked.'],
      uses: ['Setting up Jira or an ALM tool so requirements, tests and risks stay linked for an audit.',
        'Preparing for an ISO 13485 certification or a regulator’s QMS inspection.'],
      interview: [{ q: 'What is the difference between a design input and a user need?', a: 'A user need is what the user must achieve, in their words. A design input turns it into a measurable, testable requirement the engineers can design to and verify against.' },
        { q: 'What makes a CAPA effective?', a: 'A proven root cause, a fix that addresses it (not only the symptom), and an effectiveness check with data that shows the problem did not come back.' }]
    },
    'md-systems': {
      facts: [['PLM', 'Product lifecycle management: parts, drawings, software versions, change orders'],
        ['eQMS', 'Electronic QMS: documents, training, change control, CAPA, complaints, audits'],
        ['MES', 'Manufacturing execution system: work orders, in-process checks, device history records'],
        ['RIM', 'Regulatory information management: submissions and registrations per country'],
        ['Computer system validation', 'Showing, with risk-based testing and records, that software works for its intended use']],
      pitfalls: ['Letting each system keep its own product master, so part numbers and UDIs drift apart.',
        'Leaving service calls in the CRM when they are really complaints that the eQMS must handle.',
        'Assuming a SaaS tool needs no validation because the vendor tested it.'],
      uses: ['Designing the integration between CRM and eQMS so complaints never get lost.',
        'Running a mock recall to time how fast a lot can be traced to customers.'],
      interview: [{ q: 'How would you trace a faulty lot to customers?', a: 'Start from the lot number, find its device history record in MES, then the shipments for that lot in ERP, and list the customers and quantities; put remaining stock on hold. With linked systems it takes minutes.' },
        { q: 'Why does a design change touch so many systems?', a: 'The change starts in PLM, needs change control and maybe validation in the eQMS, may change the recipe in MES and parts in ERP, and may need new filings tracked in RIM.' }]
    },
    'md-kpis': {
      facts: [['Complaint rate', 'Complaints ÷ units sold × 1,000,000 (per million)'],
        ['CAPA cycle time', 'Days from opening a CAPA to closing it as effective'],
        ['First-pass yield', 'Units that pass every test the first time ÷ units built'],
        ['On-time delivery', 'Orders delivered on time ÷ all orders'],
        ['Field failure rate', 'Failures in the field ÷ units in use, over a year']],
      pitfalls: ['Celebrating a falling complaint rate without checking whether reporting dropped.',
        'Defining a KPI differently in each site or system, so numbers cannot be compared.',
        'Tracking only averages and missing the one very old open CAPA.'],
      uses: ['Building a monthly quality dashboard for management review.', 'Choosing KPIs to prove the value of a new eQMS or MES project.'],
      interview: [{ q: 'Which KPIs would you show a device company’s management first?', a: 'A small set across areas: complaint rate by type, CAPA cycle time and open CAPA age, first-pass yield, on-time delivery and field failure rate, each with a target and a monthly trend.' },
        { q: 'Why express complaint rate per million?', a: 'Rates on high-volume consumables are tiny as percentages; per million keeps them readable and comparable across products and months.' }]
    }
  });
})();
