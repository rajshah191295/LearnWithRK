/* Medical Devices track — Foundations lessons (level 'core'): how device companies make money, device classes by risk,
 * the lifecycle and key terms. Notes panel; each step highlights note lines found by their text (throws if missing).
 * Every step paints its full end state (lesson() shows exactly the listed items and draws exactly the listed wires).
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not regulatory or legal advice.
 * CSS: core.css (every class and id prefixed tmedicaldev-c-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tmedicaldev-c-';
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
  /* ======================= 1. How device companies make money ======================= */
  var moCode = [
    '# What counts as a medical device',
    'An instrument, machine, implant or software for a medical purpose',
    'It works mainly by physical means, not as a drug',
    '',
    '# Who buys, who uses, who pays',
    '- Hospital buys · clinician uses · patient benefits',
    '- An insurer or the public system pays for the care',
    '',
    '# Kumo Medical (fictional), one year',
    '- Revenue ¥100 billion from four lines',
    '- Consumables are the largest line',
    '- Gross margin 55.4% overall',
    '',
    '# Razor and blade',
    '- Sell the pump once, sell its sets every day',
    '- 6 years of sets = 7.3 × the pump price',
    '',
    '# The value chain',
    'R&D → Regulatory → Make → Distribute → Use → Service',
    '- Regulatory clearance is the gate to selling',
    '- Field data flows back into the next design',
    '',
    '# Takeaway',
    'A device earns over its whole installed life'
  ];
  var moAt = finder('md-money', moCode);
  /* Kumo Medical, one year: [line, revenue ¥ billion, gross margin %, tone] */
  var MO_REV = [['Equipment', 36, 40, 'blue'], ['Consumables', 42, 65, 'green'], ['Service', 14, 55, 'purple'], ['Software', 8, 75, 'amber']];
  var MO_RT = sum(MO_REV.map(function (r) { return r[1]; }));
  var MO_GP10 = sum(MO_REV.map(function (r) { return r[1] * r[2]; })) / 10;   /* gross profit in ¥0.1 billion */
  var MO_GP = (MO_GP10 / 10).toFixed(1), MO_GPCT = (100 * MO_GP10 / 10 / MO_RT).toFixed(1);
  var MO_PUMP = 300000, MO_SETS_DAY = 2, MO_SET = 500, MO_YEARS = 6;
  var MO_SETS_YEAR = MO_SETS_DAY * 365 * MO_SET, MO_SETS_ALL = MO_SETS_YEAR * MO_YEARS, MO_RATIO = (MO_SETS_ALL / MO_PUMP).toFixed(1);
  if (MO_RT !== 100 || MO_GP10 !== 554 || MO_GP !== '55.4' || MO_GPCT !== '55.4' || MO_SETS_YEAR !== 365000 ||
    MO_SETS_ALL !== 2190000 || MO_RATIO !== '7.3') throw new Error('md-money: data');
  var MO_DEV = [['Steel scalpel', 'gray'], ['Thermometer', 'green'], ['Infusion pump', 'blue'], ['MRI scanner', 'purple'], ['Pacemaker', 'red'], ['Diagnostic software', 'amber']];
  var MO_CHAIN = [['R&D', 'needs, design, prototypes, tests', 'blue'], ['Regulatory', 'evidence, submission, clearance', 'red'],
    ['Make', 'suppliers, factory, quality checks', 'purple'], ['Distribute', 'dealers, logistics, hospital contracts', 'gray'],
    ['Use', 'clinicians use it on patients', 'green'], ['Service', 'repairs, updates, complaints', 'amber']];
  var MO_PX = 6, MO_SEGW = 67;
  var MO_ALL = ['cap0', 'mk', 'hs', 'cl', 'pt', 'py', 'rh', 'rt', 'gt', 'bh', 'pu', 'st', 'pb', 'pbl', 'scap', 'rbt', 'side', 'moral']
    .concat(keys('d', 6), keys('rl', 4), keys('r', 4), keys('g', 4), keys('ys', MO_YEARS), keys('v', 6));
  var MO_W = ['w0', 'w1', 'w2', 'w3', 'fb'].concat(keys('vw', 5));
  var MO_ACT = ['mk', 'hs', 'cl', 'pt', 'py'];
  var MO_BARS = ['rh', 'rt'].concat(keys('rl', 4), keys('r', 4));
  var MO_PUMPV = ['bh', 'pu', 'st', 'pb', 'pbl', 'scap', 'rbt'].concat(keys('ys', MO_YEARS));
  var MO_V = keys('v', 6);
  var mo = lesson(MO_ALL, MO_W, moAt, function (a) { mark(a, MO_V, [], 'on'); });
  S.push({
    level: 'core', id: 'md-money', title: 'How Medical Device Companies Make Money', pillar: 'Business', file: 'money.md',
    tag: 'A device is sold once, but it earns through <b>consumables, service and software</b> for years.',
    code: moCode.join('\n'),
    html: svg(wire($('w0'), 'M 190 90 L 258 90', {}) + wire($('w1'), 'M 345 120 L 345 178', {}) + wire($('w2'), 'M 345 240 L 345 298', {}) +
        wire($('w3'), 'M 190 302 L 262 122', {}) + wire($('fb'), 'M 420 322 C 458 322 458 62 420 62', { cls: 'dashed' }) +
        range(5).map(function (k) { return wire($('vw' + k), 'M 230 ' + (82 + k * 52) + ' L 230 ' + (92 + k * 52), {}); }).join('')) +
      cap('cap0', 20, 34, 430, 'One word, a huge range of products') +
      MO_DEV.map(function (d, k) { return chip('d' + k, 20 + (k % 3) * 144, 80 + Math.floor(k / 3) * 80, 134, 60, d[0], d[1]); }).join('') +
      node('mk', 20, 60, 170, 60, 'Kumo Medical', 'makes the device', 'blue') +
      node('hs', 260, 60, 170, 60, 'Hospital', 'buys it', 'purple') +
      node('cl', 260, 180, 170, 60, 'Clinician', 'uses it', 'green') +
      node('pt', 260, 300, 170, 60, 'Patient', 'benefits from it', 'amber') +
      node('py', 20, 300, 170, 60, 'Insurer', 'pays for the care', 'gray') +
      cap('rh', 20, 40, 430, 'Kumo Medical · revenue by line (¥ billion)') +
      MO_REV.map(function (r, k) {
        return blab('rl' + k, 20, 90 + k * 56, 110, 36, r[0]) + bar('r' + k, 140, 90 + k * 56, Math.max(48, r[1] * MO_PX), 36, r[1], r[3]) +
          tag('g' + k, 398, 96 + k * 56, 62, f('{0}%', r[2]), r[3]);
      }).join('') +
      tag('rt', 20, 322, 430, f('Total revenue ¥{0} billion in one year', MO_RT), 'blue') +
      tag('gt', 20, 322, 430, f('Gross profit ¥{0} billion = {1}% of revenue', MO_GP, MO_GPCT), 'green') +
      cap('bh', 20, 34, 430, 'One pump at Aozora Hospital (fictional)') +
      node('pu', 20, 66, 190, 64, 'Infusion pump', f('{0} · bought once', yen(MO_PUMP)), 'blue') +
      node('st', 240, 66, 210, 64, 'Infusion sets', f('{0} a day × {1}', MO_SETS_DAY, yen(MO_SET)), 'green') +
      I($('pb'), 20, 160, '', { w: Math.round(MO_PUMP / MO_SETS_ALL * MO_SEGW * MO_YEARS), h: 30, cls: P + 'bar blue hidden' }) +
      cap('pbl', 90, 166, 360, f('the pump: {0}', yen(MO_PUMP))) +
      range(MO_YEARS).map(function (k) { return bar('ys' + k, 20 + k * MO_SEGW, 214, MO_SEGW - 3, 34, f('Y{0}', k + 1), 'green'); }).join('') +
      cap('scap', 20, 258, 430, f('{0} years of sets: {1} ({2} a year)', MO_YEARS, yen(MO_SETS_ALL), yen(MO_SETS_YEAR))) +
      tag('rbt', 20, 322, 430, f('The sets earn {0} × the pump price', MO_RATIO), 'green') +
      MO_CHAIN.map(function (c, k) { return node('v' + k, 40, 40 + k * 52, 380, 42, (k + 1) + ' · ' + c[0], c[1], c[2]); }).join('') +
      side() + moral('A device earns over its whole installed life, not only on the day it is sold'),
    steps: [
      mo(['# What counts as a medical device', 'An instrument, machine, implant or software for a medical purpose', 'It works mainly by physical means, not as a drug'],
        'A <b>medical device</b> is anything from a scalpel to an MRI scanner — or software — used to diagnose, treat or monitor patients.',
        hd('What makes it a device') + li('A <b>medical purpose</b>: diagnose, prevent, monitor or treat.') +
          li('It works mainly by <b>physical means</b> (a drug works by chemistry in the body).') + li('Software can be a device on its own.'),
        ['cap0'].concat(keys('d', 6)), [], null, 3800),
      mo(['# Who buys, who uses, who pays', '- Hospital buys · clinician uses · patient benefits', '- An insurer or the public system pays for the care'],
        'The buyer, the user and the patient are <b>three different people</b>, and a fourth party pays for the care.',
        hd('Four parties to please') + li('<b>Hospital</b>: price, service, fit with its systems.') + li('<b>Clinician</b>: easy and safe to use.') +
          li('<b>Patient</b>: better outcome, less pain.') + li('<b>Payer</b>: will the care be reimbursed?'),
        MO_ACT, ['w0', 'w1', 'w2', 'w3'], function (a) { a.send($('mk'), $('hs'), 'device'); }, 4000),
      mo(['# Kumo Medical (fictional), one year', '- Revenue ¥100 billion from four lines', '- Consumables are the largest line'],
        f('Kumo Medical earns ¥{0} billion a year from four lines; <b>consumables</b> bring the most: ¥{1} billion.', MO_RT, MO_REV[1][1]),
        hd('Four revenue lines') + li('<b>Equipment</b>: pumps, monitors, scanners; big one-off sales.') +
          li('<b>Consumables</b>: single-use sets, catheters, sensors.') + li('<b>Service</b>: maintenance contracts.') + li('<b>Software</b>: licences and subscriptions.'),
        MO_BARS, [], function (a) { a.flash($('r1')); }, 4000),
      mo(['- Gross margin 55.4% overall'],
        f('Margins differ by line: equipment earns {0}%, software {1}%. Overall gross margin is <b>{2}%</b>.', MO_REV[0][2], MO_REV[3][2], MO_GPCT),
        hd('Gross margin') + li('Revenue minus the cost of making the product, as a share of revenue.') +
          li('Equipment faces price pressure in tenders.') + li('Repeat items (sets, service, software) carry <b>higher margins</b>.'),
        ['rh', 'gt'].concat(keys('rl', 4), keys('r', 4), keys('g', 4)), [], function (a) { a.flash($('gt')); }, 4000),
      mo(['# Razor and blade', '- Sell the pump once, sell its sets every day'],
        f('A hospital buys a pump for {0} once, then uses <b>{1} dedicated sets a day</b> at {2} each.', yen(MO_PUMP), MO_SETS_DAY, yen(MO_SET)),
        hd('Razor and blade') + li('The equipment is the “razor”; the single-use sets are the “blades”.') +
          li('Many pumps only accept the maker’s own sets, so each installed pump keeps selling.'),
        ['bh', 'pu', 'st', 'pb', 'pbl'], [], function (a) { a.send($('st'), $('pu'), 'set'); }, 3800),
      mo(['- 6 years of sets = 7.3 × the pump price'],
        f('Over {0} years the sets earn <b>{1}</b>: {2} times what the pump cost.', MO_YEARS, yen(MO_SETS_ALL), MO_RATIO),
        hd('Installed base') + li('The number of devices in use is the <b>installed base</b>.') +
          li('It drives consumables, service and upgrades for years.') + li('That is why makers fight hard to win each tender.'),
        MO_PUMPV, [], function (a) { a.flash($('rbt')); }, 4000),
      mo(['# The value chain', 'R&D → Regulatory → Make → Distribute → Use → Service'],
        'The value chain runs from <b>R&D to service</b>; each step adds cost, evidence and records.',
        hd('The value chain') + li('Every step produces <b>records</b> a regulator may ask to see.') +
          li('Distribution in many countries goes through dealers, who also train and support users.'),
        MO_V, keys('vw', 5), null, 3800),
      mo(['- Regulatory clearance is the gate to selling'],
        'Nothing is sold before <b>regulatory clearance</b>. The higher the risk, the more evidence, time and cost it takes.',
        hd('The gate') + li('A low-risk device may need only a notification.') + li('A high-risk implant may need years of clinical evidence.') +
          li('So risk class shapes the business plan.'),
        MO_V, keys('vw', 5), function (a) { mark(a, MO_V, ['v1'], 'on'); }, 3800),
      mo(['- Field data flows back into the next design', '# Takeaway', 'A device earns over its whole installed life'],
        'Complaints and service data flow <b>back into R&D</b>, so the next version is safer and sells better.',
        hd('A loop, not a line') + li('Service visits and complaints are early warnings.') + li('Regulators require makers to watch devices in the field.') +
          li('Good field data is also good business data.'),
        MO_V.concat(['moral']), keys('vw', 5).concat(['fb']), function (a) { mark(a, MO_V, ['v0', 'v5'], 'on'); }, 4200)
    ]
  });

  /* ======================= 2. Device classes by risk ======================= */
  var clCode = [
    '# One rule everywhere',
    'The higher the risk if it fails, the tighter the control',
    '',
    '# What raises the risk',
    '- How invasive: on the skin, in the body, in the heart',
    '- How long it stays: minutes, days, for good',
    '- Active: it delivers energy or keeps someone alive',
    '- What happens if it fails',
    '',
    '# Japan’s four classes (examples)',
    '- Class I: steel surgical instruments, X-ray film',
    '- Class II: MRI scanner, electronic blood-pressure monitor',
    '- Class III: ventilator, dialyser',
    '- Class IV: pacemaker, artificial heart valve',
    '',
    '# Other markets',
    '- US: Class I, II, III · EU: Class I, IIa, IIb, III',
    '- The names look alike, but the rules differ',
    '',
    '# Class sets the route',
    '- Low: self-declare or notify',
    '- Middle: a third party checks',
    '- High: full review with clinical evidence',
    '',
    '# Kumo Medical portfolio (fictional)',
    '- 40 products: 14 · 18 · 6 · 2 by class',
    '',
    '# Takeaway',
    'Class decides how much proof and review you need'
  ];
  var clAt = finder('md-classes', clCode);
  var CL_R = ['I', 'II', 'III', 'IV'], CL_T = ['green', 'blue', 'amber', 'red'];
  var CL_JP = ['一般医療機器', '管理医療機器', '高度管理医療機器', '高度管理医療機器'];
  var CL_DEV = [['Steel instruments', 'X-ray film'], ['MRI scanner', 'Blood-pressure monitor'], ['Ventilator', 'Dialyser'], ['Pacemaker', 'Heart valve']];
  /* risk factors: [label, low, middle, high] */
  var CL_F = [['How invasive', 'On the skin', 'In the body', 'In the heart'], ['How long', 'Minutes', 'Days', 'For good'],
    ['Active?', 'Passive', 'Gives energy', 'Keeps alive'], ['If it fails', 'Minor', 'Injury', 'Death']];
  var CL_FT = ['green', 'amber', 'red'];
  /* other markets: [label, classes] */
  var CL_MK = [['Japan', ['I', 'II', 'III', 'IV']], ['US', ['I', 'II', 'III']], ['EU', ['I', 'IIa', 'IIb', 'III']]];
  var CL_RT = ['Self-declare or notify', 'A third party checks', 'Full review + clinical data'];
  var CL_N = [14, 18, 6, 2], CL_TOT = sum(CL_N);
  var CL_PCT = CL_N.map(function (n) { return Math.round(100 * n / CL_TOT); });
  if (CL_TOT !== 40 || CL_PCT.join(',') !== '35,45,15,5') throw new Error('md-classes: data');
  var CL_BX = function (k) { return 20 + k * 108; };
  var CL_FC = []; CL_F.forEach(function (r, i) { range(3).forEach(function (c) { CL_FC.push('fc' + i + c); }); });
  var CL_MC = []; CL_MK.forEach(function (m, i) { m[1].forEach(function (c, j) { CL_MC.push('mc' + i + j); }); });
  var CL_ALL = ['axl', 'axr', 'side', 'moral'].concat(keys('b', 4), keys('d', 8), keys('fl', 4), CL_FC, keys('ml', 3), CL_MC, keys('ro', 3), keys('pc', 4));
  var CL_W = ['ax'];
  var CL_AXIS = ['axl', 'axr'];
  var clBins = function (n) { var on = []; range(n).forEach(function (k) { on.push('b' + k, 'd' + (2 * k), 'd' + (2 * k + 1)); }); return CL_AXIS.concat(on); };
  var cl = lesson(CL_ALL, CL_W, clAt, function (a) { mark(a, keys('b', 4), [], 'on'); });
  S.push({
    level: 'core', id: 'md-classes', title: 'Device Classes by Risk', pillar: 'Regulation', file: 'classes.md',
    tag: 'Every market sorts devices into <b>classes by risk</b>, and the class decides how hard the road to market is.',
    code: clCode.join('\n'),
    html: svg(wire($('ax'), 'M 24 52 L 446 52', {})) +
      I($('axl'), 20, 26, 'low risk', { w: 150, cls: P + 'axis hidden' }) + I($('axr'), 296, 26, 'high risk', { w: 150, cls: P + 'axis hidden', style: 'text-align:right' }) +
      range(4).map(function (k) {
        return I($('b' + k), CL_BX(k), 66, '<b>' + f('Class {0}', CL_R[k]) + '</b><small>' + CL_JP[k] + '</small>',
          { w: 100, h: 236, cls: P + 'node ' + CL_T[k] + ' hidden', style: 'justify-content:flex-start;padding-top:10px' }) +
          chip('d' + (2 * k), CL_BX(k) + 6, 150, 88, 60, CL_DEV[k][0], CL_T[k]) + chip('d' + (2 * k + 1), CL_BX(k) + 6, 224, 88, 60, CL_DEV[k][1], CL_T[k]);
      }).join('') +
      CL_F.map(function (r, i) {
        return blab('fl' + i, 20, 80 + i * 60, 120, 46, r[0]) +
          range(3).map(function (c) { return cell('fc' + i + c, 150 + c * 100, 80 + i * 60, 94, 46, r[c + 1], CL_FT[c]); }).join('');
      }).join('') +
      CL_MK.map(function (m, i) {
        var n = m[1].length, w = Math.floor(340 / n);
        return blab('ml' + i, 20, 90 + i * 80, 70, 52, m[0]) +
          m[1].map(function (c, j) { return cell('mc' + i + j, 100 + j * w, 90 + i * 80, w - 6, 52, f('Class {0}', c), CL_T[Math.round(j * 3 / (n - 1))]); }).join('');
      }).join('') +
      CL_RT.map(function (r, k) { return tag('ro' + k, 20 + k * 144, 314, 136, r, CL_FT[k]); }).join('') +
      range(4).map(function (k) { return tag('pc' + k, CL_BX(k), 314, 100, f('{0} · {1}%', CL_N[k], CL_PCT[k]), CL_T[k]); }).join('') +
      side() + moral('Class decides how much proof and review you need'),
    steps: [
      cl(['# One rule everywhere', 'The higher the risk if it fails, the tighter the control'],
        'Regulators everywhere use one idea: <b>the more harm a device could do if it fails</b>, the more control before and after sale.',
        hd('Risk-based control') + li('A bandage and a heart valve cannot follow the same rules.') +
          li('So each market sorts devices into <b>classes</b>.') + li('Higher class = more evidence, more review, more checks.'),
        CL_AXIS, ['ax'], null, 3800),
      cl(['# What raises the risk', '- How invasive: on the skin, in the body, in the heart', '- How long it stays: minutes, days, for good', '- Active: it delivers energy or keeps someone alive', '- What happens if it fails'],
        'Four questions push a device up the scale: <b>how invasive, how long, how active, and how bad a failure would be</b>.',
        hd('The classification rules') + li('Each market writes these questions into formal rules.') +
          li('The <b>intended use</b> the maker claims is what gets classified.') + li('This is a teaching picture, not the legal rules.'),
        CL_AXIS.concat(keys('fl', 4), CL_FC), ['ax'], null, 4200),
      cl(['# Japan’s four classes (examples)', '- Class I: steel surgical instruments, X-ray film'],
        'Japan uses four classes. <b>Class I</b> (一般医療機器) is for devices whose failure would hardly harm anyone.',
        hd('Class I · general') + li('Steel surgical instruments, X-ray film.') + li('Risk to the body is very low.'),
        clBins(1), ['ax'], function (a) { mark(a, keys('b', 4), ['b0'], 'on'); }, 3600),
      cl(['- Class II: MRI scanner, electronic blood-pressure monitor'],
        '<b>Class II</b> (管理医療機器): a fault could harm the patient, but the risk is fairly low. Examples: an MRI scanner, a blood-pressure monitor.',
        hd('Class II · controlled') + li('Most diagnostic equipment sits here.') + li('A wrong reading can mislead a doctor, but rarely kills directly.'),
        clBins(2), ['ax'], function (a) { mark(a, keys('b', 4), ['b1'], 'on'); }, 3600),
      cl(['- Class III: ventilator, dialyser'],
        '<b>Class III</b> (高度管理医療機器): a fault could seriously harm the patient. Examples: a ventilator, a dialyser.',
        hd('Class III · highly controlled') + li('Devices that support vital functions or treat inside the body.') + li('Failure can mean serious injury.'),
        clBins(3), ['ax'], function (a) { mark(a, keys('b', 4), ['b2'], 'on'); }, 3600),
      cl(['- Class IV: pacemaker, artificial heart valve'],
        '<b>Class IV</b>: implants that keep a person alive, such as a pacemaker or heart valve. Failure can be <b>fatal</b>.',
        hd('Class IV · highest risk') + li('Also “highly controlled” in Japanese law.') + li('Needs the most evidence, usually including clinical data.'),
        clBins(4), ['ax'], function (a) { mark(a, keys('b', 4), ['b3'], 'on'); }, 3800),
      cl(['# Other markets', '- US: Class I, II, III · EU: Class I, IIa, IIb, III', '- The names look alike, but the rules differ'],
        'The US uses three classes, the EU four (I, IIa, IIb, III). <b>The same device can land in different classes</b> in different markets.',
        hd('Not one-to-one') + li('Each market has its own rules and its own lists.') +
          li('Always classify per market, from that market’s rules.') + li('A global product needs a classification table, one row per country.'),
        CL_AXIS.concat(keys('ml', 3), CL_MC), ['ax'], null, 4200),
      cl(['# Class sets the route', '- Low: self-declare or notify', '- Middle: a third party checks', '- High: full review with clinical evidence'],
        'The class sets the <b>route to market</b>: from a simple notification up to a full review with clinical evidence.',
        hd('Routes, roughly') + li('<b>Low</b>: the maker declares it meets the rules.') + li('<b>Middle</b>: a third-party body checks.') +
          li('<b>High</b>: the regulator reviews everything.') + li('Exact routes differ by market (Japan comes later in this track).'),
        clBins(4).concat(keys('ro', 3)), ['ax'], null, 4200),
      cl(['# Kumo Medical portfolio (fictional)', '- 40 products: 14 · 18 · 6 · 2 by class', '# Takeaway', 'Class decides how much proof and review you need'],
        f('Kumo Medical sells {0} products; {1}% are Class I or II. The few high-class ones take <b>most of the regulatory work</b>.', CL_TOT, CL_PCT[0] + CL_PCT[1]),
        hd('Why it matters at work') + li('Class drives budget, timeline and team size.') + li('A change of intended use can change the class.') +
          li('Get the class right first; everything else follows.'),
        clBins(4).concat(keys('pc', 4), ['moral']), ['ax'], null, 4200)
    ]
  });

  /* ======================= 3. From idea to market ======================= */
  var lcCode = [
    '# Start with intended use',
    'What it is for, for whom, in what setting',
    '- “Counts steps” → not a device',
    '- “Detects an irregular heart rhythm” → a device',
    '',
    '# The path of a Class II device (fictional plan)',
    '- Concept: 3 months',
    '- Design and development: 12 months',
    '- Verification and validation: 6 months',
    '- Submission and review: 9 months',
    '- Launch and production ramp-up: 3 months',
    '- 33 months from idea to first sale',
    '',
    '# After launch',
    '- Post-market surveillance runs until the last unit is retired',
    '',
    '# Who does what',
    '- R&D designs · QA keeps the quality system',
    '- RA talks to regulators · Clinical runs studies',
    '- Manufacturing builds · Service supports in the field',
    '',
    '# Key terms',
    '- Legal manufacturer / marketing authorization holder',
    '- IFU: instructions for use · UDI: unique device identifier',
    '',
    '# Takeaway',
    'Intended use decides everything that follows'
  ];
  var lcAt = finder('md-lifecycle', lcCode);
  /* phases: [name, months, tone] */
  var LC_PH = [['Concept', 3, 'gray'], ['Design and development', 12, 'blue'], ['Verification and validation', 6, 'purple'],
    ['Submission and review', 9, 'red'], ['Launch and ramp-up', 3, 'green']];
  var LC_TOT = sum(LC_PH.map(function (p) { return p[1]; }));
  var LC_START = []; (function () { var t = 0; LC_PH.forEach(function (p) { LC_START.push(t); t += p[1]; }); })();
  /* GS1 GTIN-14 check digit for the fictional label */
  var LC_GT13 = '0491234567890';
  var LC_CHK = (10 - LC_GT13.split('').reverse().reduce(function (s, d, i) { return s + (+d) * (i % 2 === 0 ? 3 : 1); }, 0) % 10) % 10;
  var LC_GTIN = LC_GT13 + LC_CHK;
  if (LC_TOT !== 33 || LC_START.join(',') !== '0,3,15,21,30' || LC_GTIN !== '04912345678904') throw new Error('md-lifecycle: data');
  var LC_PX = 260 / LC_TOT;
  var LC_ROLES = [['R&D', 'designs and tests', 'blue'], ['Quality (QA)', 'runs the quality system', 'purple'], ['Regulatory (RA)', 'plans and files submissions', 'red'],
    ['Clinical', 'plans studies and evidence', 'green'], ['Manufacturing', 'builds and inspects', 'gray'], ['Service', 'installs, repairs, listens', 'amber']];
  var LC_ALL = ['ia', 'ib', 'ta', 'tb', 'ic', 'gh', 'tot', 'pm', 'rtag', 'lb', 'di', 'pi', 'side', 'moral']
    .concat(keys('pl', 5), keys('p', 5), keys('ro', 6));
  var LC_W = ['pw'];
  var LC_IU = ['ia', 'ib', 'ta', 'tb', 'ic'];
  var lcRows = function (n) { return ['gh'].concat(keys('pl', n), keys('p', n)); };
  var lc = lesson(LC_ALL, LC_W, lcAt, null);
  S.push({
    level: 'core', id: 'md-lifecycle', title: 'From Idea to Market: Lifecycle and Key Terms', pillar: 'Lifecycle', file: 'lifecycle.md',
    tag: 'A device starts with an <b>intended use</b>, takes years to reach the market, and is watched until the last unit retires.',
    code: lcCode.join('\n'),
    html: svg(wire($('pw'), 'M 450 300 C 466 240 466 130 446 116', { cls: 'dashed' })) +
      node('ia', 20, 60, 200, 96, 'Step-count app', 'intended use: fitness', 'gray') +
      node('ib', 240, 60, 210, 96, 'Heart-rhythm app', 'intended use: detect an irregular rhythm', 'red') +
      tag('ta', 20, 172, 200, 'Not a medical device', 'gray') + tag('tb', 240, 172, 210, 'A medical device', 'red') +
      cap('ic', 20, 230, 430, 'Same phone, same sensor: only the claim changed') +
      cap('gh', 20, 36, 430, 'A Class II device, idea to first sale (fictional plan)') +
      LC_PH.map(function (p, k) {
        return blab('pl' + k, 20, 72 + k * 46, 150, 36, p[0]) +
          bar('p' + k, 180 + Math.round(LC_START[k] * LC_PX), 72 + k * 46, Math.max(26, Math.round(p[1] * LC_PX)), 36, p[1], p[2]);
      }).join('') +
      tag('tot', 20, 314, 430, f('{0} months from idea to first sale', LC_TOT), 'blue') +
      tag('pm', 180, 306, 266, 'After launch: surveillance for life', 'amber') +
      LC_ROLES.map(function (r, k) { return node('ro' + k, 20 + (k % 3) * 146, 60 + Math.floor(k / 3) * 100, 136, 84, r[0], r[1], r[2]); }).join('') +
      tag('rtag', 20, 270, 430, 'Everyone works inside one quality system', 'purple') +
      card('lb', 20, 50, 430, hd('Kumo IP-3 Infusion Pump') +
        '<div class="field"><i>Manufacturer</i><b>Kumo Medical K.K.</b></div>' +
        '<div class="field"><i>UDI</i><b>' + f('(01){0}(21)SN10293', LC_GTIN) + '</b></div>' +
        '<div class="field"><i>Before use</i><b>Read the IFU</b></div>', 'blue') +
      tag('di', 20, 230, 210, '(01) DI: which model', 'blue') + tag('pi', 240, 230, 210, '(21) PI: which unit', 'green') +
      side() + moral('Intended use decides everything that follows'),
    steps: [
      lc(['# Start with intended use', 'What it is for, for whom, in what setting', '- “Counts steps” → not a device', '- “Detects an irregular heart rhythm” → a device'],
        'Everything starts with the <b>intended use</b>: a phone app that counts steps is not a device, but one that detects heart rhythm problems is.',
        hd('Intended use') + li('What the product is for, for which patients, used by whom, and where.') +
          li('It is written in the labelling and marketing: <b>what you claim</b> is what is regulated.'),
        LC_IU, [], null, 4200),
      lc(['# The path of a Class II device (fictional plan)', '- Concept: 3 months', '- Design and development: 12 months'],
        'A fictional Class II device: <b>3 months</b> to shape the idea, then <b>12 months</b> of design and development.',
        hd('Concept and design') + li('Concept: user needs, market, rough risk and class.') +
          li('Design: requirements, prototypes, software, risk analysis, all under <b>design controls</b>.'),
        lcRows(2), [], null, 3800),
      lc(['- Verification and validation: 6 months'],
        '<b>Verification</b> tests that the design meets its specs; <b>validation</b> shows it meets users’ needs. Six months here.',
        hd('V and V') + li('<b>Verification</b>: did we build it right? (bench tests, software tests)') +
          li('<b>Validation</b>: did we build the right thing? (usability, clinical evaluation)'),
        lcRows(3), [], null, 3800),
      lc(['- Submission and review: 9 months'],
        'The evidence goes to the regulator or a third-party body; <b>review takes 9 months</b> in this plan, with questions back and forth.',
        hd('Submission') + li('Technical documentation: design, risk, tests, labelling, quality system.') +
          li('Reviewers ask questions; slow answers make the clock run longer.'),
        lcRows(4), [], null, 3800),
      lc(['- Launch and production ramp-up: 3 months', '- 33 months from idea to first sale'],
        f('After launch preparation, the first sale comes <b>{0} months</b> after the idea: almost three years.', LC_TOT),
        hd('Typical, not fixed') + li('Low-risk devices can be faster; implants can take much longer.') +
          li('Regulatory time is often on the critical path, so RA joins at the start.'),
        lcRows(5).concat(['tot']), [], function (a) { a.flash($('tot')); }, 3800),
      lc(['# After launch', '- Post-market surveillance runs until the last unit is retired'],
        'Launch is not the end: the maker must <b>watch the device in the field</b> for as long as it is in use.',
        hd('Post-market') + li('Complaints, service reports, trends, field actions.') + li('Field data flows back into design changes.') +
          li('Records are kept for years after the last sale.'),
        lcRows(5).concat(['pm']), ['pw'], null, 3800),
      lc(['# Who does what', '- R&D designs · QA keeps the quality system', '- RA talks to regulators · Clinical runs studies', '- Manufacturing builds · Service supports in the field'],
        'Six teams carry a device through its life, all working inside <b>one quality system</b>.',
        hd('Roles you will meet') + li('<b>QA/RA</b> is often one department in smaller companies.') +
          li('IT projects in this industry touch all six, so learn their words.'),
        keys('ro', 6).concat(['rtag']), [], null, 4000),
      lc(['# Key terms', '- Legal manufacturer / marketing authorization holder', '- IFU: instructions for use · UDI: unique device identifier'],
        'The label names the <b>legal manufacturer</b> and carries a <b>UDI</b>: a code for the model plus the unit (serial or lot).',
        hd('Key terms') + li('<b>Legal manufacturer</b>: the company responsible for the device, even if a contractor builds it.') +
          li('In Japan the <b>marketing authorization holder</b> (製造販売業者) carries that role.') +
          li('<b>UDI</b> = device identifier (DI) + production identifier (PI).'),
        ['lb', 'di', 'pi'], [], null, 4200),
      lc(['# Takeaway', 'Intended use decides everything that follows'],
        'Intended use sets the class, the class sets the route, and the route sets the <b>time, cost and evidence</b>.',
        hd('Remember') + li('Write the intended use first and keep it consistent.') + li('Marketing claims that go beyond it create a new, uncleared use.'),
        LC_IU.concat(['moral']), [], null, 4000)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'md-money': {
      facts: [['Installed base', 'The devices in use at customers; it drives consumables, service and upgrades'],
        ['Razor and blade', 'Selling equipment at a modest margin and earning on the single-use items it needs'],
        ['Tender', 'A formal bid in which hospitals compare price, service and features'],
        ['Service contract', 'Paid maintenance and repair over several years'],
        ['Reimbursement', 'Whether and how much insurers pay for the care that uses the device']],
      pitfalls: ['Judging a device business by equipment sales alone and missing the consumables and service.',
        'Forgetting that the buyer (purchasing), the user (clinician) and the payer want different things.',
        'Treating regulatory work as paperwork at the end instead of a gate that shapes the plan.'],
      uses: ['Building a business case for a connected device that sells a subscription.',
        'Designing a CRM that tracks installed base, contracts and consumable use per hospital.'],
      interview: [{ q: 'Why do many device makers care more about installed base than unit sales?', a: 'Each installed device keeps generating revenue through dedicated consumables, service contracts and software, often at higher margins than the equipment itself. Winning the placement wins years of repeat sales.' },
        { q: 'Who are the stakeholders when a hospital buys an infusion pump?', a: 'Purchasing (price and contract), clinicians and nurses (usability and safety), clinical engineering (service and integration), IT (network and security) and, indirectly, the payers who reimburse the care.' }]
    },
    'md-classes': {
      facts: [['Classification', 'Sorting a device into a risk class using a market’s rules and the intended use'],
        ['Japan', 'Class I 一般医療機器 · II 管理医療機器 · III and IV 高度管理医療機器'],
        ['United States', 'Class I, II, III; most Class II devices need a 510(k), Class III usually a PMA'],
        ['European Union', 'Class I, IIa, IIb, III under the classification rules of the Medical Device Regulation (MDR)'],
        ['Notified body', 'An organisation designated in the EU to assess devices above the lowest class']],
      pitfalls: ['Assuming the same class in every market; always classify per market.',
        'Classifying the hardware and forgetting the software functions and accessories.',
        'Broadening marketing claims later, which can move the device into a higher class.'],
      uses: ['Planning a global launch: one classification row per target market.', 'Estimating budget and timeline in an early business case.'],
      interview: [{ q: 'What decides a device’s class?', a: 'Its intended use and the market’s classification rules: how invasive it is, how long it stays in contact with the body, whether it is active, and how serious a failure could be.' },
        { q: 'Why can a device be Class II in one market and a different class in another?', a: 'Each market has its own rules and lists, so the same intended use can map to a different class. You classify per market from that market’s rules.' }]
    },
    'md-lifecycle': {
      facts: [['Intended use', 'What the device is for, for whom, by whom and where; it drives class and evidence'],
        ['Verification / validation', 'Built it right (meets specs) / built the right thing (meets user needs)'],
        ['Technical documentation', 'The evidence file sent for review: design, risk, tests, labelling'],
        ['UDI', 'Unique device identifier: device identifier (model) + production identifier (lot, serial, expiry)'],
        ['Marketing authorization holder', 'In Japan, the licensed company responsible for a device on the market (製造販売業者)']],
      pitfalls: ['Starting design before the intended use is agreed and written down.',
        'Bringing regulatory affairs in only at submission time.',
        'Marketing copy that claims more than the cleared intended use.'],
      uses: ['Drafting a product roadmap with realistic regulatory time.', 'Setting up labelling and UDI data in ERP and packaging systems.'],
      interview: [{ q: 'What is the difference between verification and validation?', a: 'Verification checks that design outputs meet design inputs (we built it right). Validation shows the finished device meets user needs and its intended use in real or simulated conditions (we built the right thing).' },
        { q: 'What does a UDI contain?', a: 'A device identifier for the model and version, plus a production identifier such as lot, serial number or expiry date, in human- and machine-readable form.' }]
    }
  });
})();
