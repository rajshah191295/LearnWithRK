/* Medical Devices track — Real world lessons (level 'pro'): the Japan market (PMD Act, PMDA, routes, reimbursement),
 * a client case (moving complaint handling to an eQMS) and a field incident (a pump software fault). Notes panel; each
 * step highlights note lines found by their text (throws if missing). Every step paints its full end state (lesson()
 * shows exactly the listed items and draws exactly the listed wires). All numbers on stage come from the fixed data
 * below, with checks that throw if they drift. Japan facts are structural, as of 2026.
 * People, companies and figures are fictional examples. General education, not regulatory or legal advice.
 * CSS: realworld.css (every class and id prefixed tmedicaldev-r-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tmedicaldev-r-';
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
  /* ======================= 1. The Japan market ======================= */
  var jpCode = [
    '# The rules: the PMD Act (薬機法)',
    '- MHLW sets policy and grants approvals',
    '- PMDA reviews applications and gives advice',
    '',
    '# Who may sell',
    '- A licensed marketing authorization holder (製造販売業者, MAH)',
    '- Licence by highest class: Type 1 (III–IV) · Type 2 (II) · Type 3 (I)',
    '- A foreign maker sells through a Japanese MAH',
    '',
    '# Route by class',
    '- Class I: notification (届出)',
    '- Class II, and some III, with a certification standard: certification (認証)',
    '- Others: approval (承認) after PMDA review',
    '- QMS ordinance checked by product group',
    '',
    '# Getting paid',
    '- Public insurance pays; prices are set nationally',
    '- Some devices have their own price (特定保険医療材料)',
    '- Others are paid inside the procedure fee',
    '- Prices are reviewed at regular revisions',
    '',
    '# Takeaway',
    'In Japan, the MAH carries the duty and the price is set nationally'
  ];
  var jpAt = finder('md-japan', jpCode);
  var JP_LIC = [['Type 1', 'Class III–IV', 'red'], ['Type 2', 'Class II', 'blue'], ['Type 3', 'Class I', 'green']];
  var JP_CH = [['Kumo Medical Inc.', 'foreign maker', 'gray'], ['Japanese MAH', 'licensed, responsible', 'blue'], ['Dealers', 'deliver, train', 'amber'], ['Hospitals', 'use the device', 'green']];
  /* routes: [classes, route, japanese term + who, speed, tone] */
  var JP_RT = [['Class I', 'Notification', '届出 · to PMDA', 'fastest', 'green'],
    ['Class II–III with a standard', 'Certification', '認証 · registered body', 'medium', 'blue'],
    ['Other II, III, IV', 'Approval', '承認 · PMDA review, MHLW', 'longest', 'red']];
  /* example reimbursement price at launch and two revisions, −3% each (example prices) */
  var JP_P0 = 40000, JP_CUT = 3;
  var JP_PR = [JP_P0, Math.round(JP_P0 * (100 - JP_CUT) / 100), Math.round(JP_P0 * (100 - JP_CUT) * (100 - JP_CUT) / 10000)];
  if (JP_PR.join(',') !== '40000,38800,37636' || JP_RT.length !== 3) throw new Error('md-japan: data');
  var JP_PRL = ['At launch', 'Revision 1', 'Revision 2'];
  var JP_LANE = function (n) { var r = []; range(n).forEach(function (k) { r.push('rc' + k, 'rr' + k, 'rs' + k); }); return r; };
  var JP_LW = function (n) { return keys('lw', n); };
  var JP_ALL = ['law', 'mhlw', 'pmda', 'mah', 'fx', 'qm', 'hos', 'ins', 'cl', 'd0', 'd1', 'pc', 'side', 'moral']
    .concat(keys('t', 3), keys('ch', 4), JP_LANE(3), keys('p', 3), keys('pl', 3));
  var JP_W = ['mw', 'aw0', 'aw1', 'cw0', 'cw1', 'cw2', 'iw'].concat(keys('lw', 3));
  var jp = lesson(JP_ALL, JP_W, jpAt, function (a) { mark(a, keys('rr', 3), [], 'on'); });
  S.push({
    level: 'pro', id: 'md-japan', title: 'The Japan Market: PMD Act, PMDA and Reimbursement', pillar: 'Japan', file: 'japan.md',
    tag: 'In Japan a licensed <b>marketing authorization holder</b> takes responsibility, the class sets the route, and <b>prices are set nationally</b>.',
    code: jpCode.join('\n'),
    html: svg(wire($('mw'), 'M 220 95 L 240 95', {}) + wire($('aw0'), 'M 120 130 L 190 190', {}) + wire($('aw1'), 'M 345 130 L 270 190', {}) +
        range(3).map(function (k) { return wire($('cw' + k), 'M ' + (120 + k * 110) + ' 190 L ' + (130 + k * 110) + ' 190', {}); }).join('') +
        range(3).map(function (k) { return wire($('lw' + k), 'M 130 ' + (100 + k * 90) + ' L 170 ' + (100 + k * 90), {}); }).join('') +
        wire($('iw'), 'M 150 92 L 320 92', {})) +
      cap('law', 20, 28, 430, 'PMD Act (薬機法) · structure as of 2026') +
      node('mhlw', 20, 60, 200, 70, 'MHLW', 'Ministry of Health, Labour and Welfare', 'red') +
      node('pmda', 240, 60, 210, 70, 'PMDA', 'reviews, consultations, safety', 'purple') +
      node('mah', 130, 190, 200, 70, 'Kumo Medical Japan K.K.', 'marketing authorization holder', 'blue') +
      JP_LIC.map(function (l, k) { return tag('t' + k, 20 + k * 144, 290, 136, f('{0}: {1}', l[0], l[1]), l[2]); }).join('') +
      JP_CH.map(function (c, k) { return node('ch' + k, 20 + k * 110, 150, 100, 80, c[0], c[1], c[2]); }).join('') +
      tag('fx', 20, 260, 430, 'The MAH handles approval, safety reports and recalls in Japan', 'blue') +
      JP_RT.map(function (r, k) {
        return node('rc' + k, 20, 70 + k * 90, 110, 60, r[0], '', r[4]) + node('rr' + k, 170, 66 + k * 90, 140, 68, r[1], r[2], r[4]) +
          tag('rs' + k, 330, 86 + k * 90, 120, r[3], r[4]);
      }).join('') +
      tag('qm', 20, 340, 430, 'QMS ordinance (aligned with ISO 13485), checked by product group', 'purple') +
      node('hos', 20, 60, 130, 64, 'Hospital', 'treats and claims', 'blue') + node('ins', 320, 60, 130, 64, 'Public insurance', 'pays national prices', 'green') +
      hl('cl', 180, 66, 110, 22, 'claim') +
      node('d0', 20, 190, 200, 90, 'Catheter (example)', 'has its own reimbursement price', 'green') +
      node('d1', 240, 190, 210, 90, 'Scanner (example)', 'paid inside the exam fee', 'blue') +
      JP_PR.map(function (p, k) {
        return blab('pl' + k, 20, 80 + k * 60, 100, 40, JP_PRL[k]) + bar('p' + k, 130, 80 + k * 60, Math.round(p / 125), 40, yen(p), k ? 'amber' : 'green');
      }).join('') +
      tag('pc', 20, 270, 430, f('Example: −{0}% at each revision', JP_CUT), 'amber') +
      side() + moral('In Japan, the MAH carries the duty and the price is set nationally'),
    steps: [
      jp(['# The rules: the PMD Act (薬機法)', '- MHLW sets policy and grants approvals', '- PMDA reviews applications and gives advice'],
        'Devices in Japan fall under the <b>PMD Act</b> (薬機法). <b>MHLW</b> sets policy and approves; <b>PMDA</b> reviews and advises.',
        hd('Two bodies') + li('PMDA also runs safety monitoring and paid consultations before filing.') + li('Early PMDA consultations often save months later.'),
        ['law', 'mhlw', 'pmda'], ['mw'], null, 4200),
      jp(['# Who may sell', '- A licensed marketing authorization holder (製造販売業者, MAH)', '- Licence by highest class: Type 1 (III–IV) · Type 2 (II) · Type 3 (I)'],
        'Only a licensed <b>marketing authorization holder</b> may put devices on the market. Its licence type follows the highest class it handles.',
        hd('MAH licence') + li('Type 1 for Class III–IV, Type 2 for Class II, Type 3 for Class I.') + li('The MAH keeps quality and safety staff with set roles.'),
        ['law', 'mhlw', 'pmda', 'mah'].concat(keys('t', 3)), ['mw', 'aw0', 'aw1'], null, 4200),
      jp(['- A foreign maker sells through a Japanese MAH'],
        'A foreign maker sells through a <b>Japanese MAH</b>: its own subsidiary or a partner that holds the licence.',
        hd('Foreign makers') + li('The MAH, not the overseas factory, answers to the authorities.') + li('Dealers deliver, train users and often handle first-line service.'),
        keys('ch', 4).concat(['fx']), ['cw0', 'cw1', 'cw2'], null, 4000),
      jp(['# Route by class', '- Class I: notification (届出)', '- Class II, and some III, with a certification standard: certification (認証)'],
        'Class I needs a <b>notification</b>. Class II, and some Class III, with a certification standard go to a <b>registered certification body</b>.',
        hd('Lighter routes') + li('A certification standard says what the device must meet.') + li('Most Class II devices go this way.'),
        JP_LANE(2), JP_LW(2), null, 4200),
      jp(['- Others: approval (承認) after PMDA review'],
        'Everything else needs <b>approval</b>: PMDA reviews the file, then MHLW approves. This route takes longest.',
        hd('Approval') + li('New technology and high-risk implants take this route.') + li('Clinical data is often needed.'),
        JP_LANE(3), JP_LW(3), function (a) { mark(a, keys('rr', 3), ['rr2'], 'on'); }, 4000),
      jp(['- QMS ordinance checked by product group'],
        'On every route above Class I the maker must also meet the <b>QMS ordinance</b>, checked by product group.',
        hd('QMS in Japan') + li('Aligned with ISO 13485, plus Japan-specific duties.') + li('One inspection can cover a group of similar products.'),
        JP_LANE(3).concat(['qm']), JP_LW(3), null, 4000),
      jp(['# Getting paid', '- Public insurance pays; prices are set nationally', '- Some devices have their own price (特定保険医療材料)', '- Others are paid inside the procedure fee'],
        'Public insurance pays at <b>national prices</b>. Some devices have their own price; others are paid inside the procedure fee.',
        hd('Reimbursement') + li('Devices used up in a patient, such as catheters, often have their own price.') + li('Equipment is paid back through the fee for the test or treatment.'),
        ['hos', 'ins', 'cl', 'd0', 'd1'], ['iw'], null, 4400),
      jp(['- Prices are reviewed at regular revisions'],
        f('Prices are reviewed at regular revisions. In this example a {0} price falls to <b>{1}</b> after two cuts of {2}%.', yen(JP_P0), yen(JP_PR[2]), JP_CUT),
        hd('Price revisions') + li('Prices often move toward the actual market price.') + li('Makers plan cost cuts and new models around revisions.'),
        keys('p', 3).concat(keys('pl', 3), ['pc']), [], null, 4200),
      jp(['# Takeaway', 'In Japan, the MAH carries the duty and the price is set nationally'],
        'Plan Japan early: <b>choose the MAH, confirm the route with PMDA</b>, and model the national price.',
        hd('Remember') + li('Route and price decide the business case.') + li('Japanese labelling and instructions are required.'),
        JP_LANE(3).concat(['moral']), JP_LW(3), function (a) { mark(a, keys('rr', 3), ['rr2'], 'on'); }, 4200)
    ]
  });

  /* ======================= 2. Client case: complaints into an eQMS ======================= */
  var caCode = [
    '# The client (fictional): Kumo Medical Japan',
    '- 1,100 complaints a year in spreadsheets and email',
    '- Average closure 48 days · 9% of reportability decisions late',
    '',
    '# The plan: 9 months',
    '- Discovery 1 · Configure 3 · Validate 2 · Migrate 1 · Go-live and support 2',
    '',
    '# Design choices',
    '- Service calls flow from CRM into the eQMS automatically',
    '- ERP adds the lot and the customer to each complaint',
    '- A reportability clock starts at first contact',
    '- Audit trail and e-signatures on every record',
    '',
    '# Validate for intended use',
    '- Risk-based testing: most tests where errors could harm patients',
    '',
    '# Migrate the history',
    '- 3 years of complaints, checked by sampling',
    '',
    '# Result after 6 months',
    '- Closure 48 → 21 days · late decisions 9% → 1%',
    '',
    '# Takeaway',
    'In regulated IT, the evidence is part of the product'
  ];
  var caAt = finder('md-eqms-case', caCode);
  var CA_N = 1100, CA_D0 = 48, CA_D1 = 21, CA_L0 = 9, CA_L1 = 1;
  var CA_LN0 = CA_N * CA_L0 / 100, CA_LN1 = CA_N * CA_L1 / 100;
  var CA_PH = [['Discovery', 1, 'gray'], ['Configure', 3, 'blue'], ['Validate', 2, 'purple'], ['Migrate', 1, 'amber'], ['Go-live and support', 2, 'green']];
  var CA_TOT = sum(CA_PH.map(function (p) { return p[1]; }));
  var CA_ST = []; (function () { var t = 0; CA_PH.forEach(function (p) { CA_ST.push(t); t += p[1]; }); })();
  var CA_TS = [['Reportability', 40, 'red'], ['Complaint intake', 25, 'amber'], ['Reports', 10, 'blue'], ['Screen layout', 3, 'gray']];
  var CA_TT = sum(CA_TS.map(function (t) { return t[1]; }));
  var CA_MG = [['Year 1', 1050], ['Year 2', 1120], ['Year 3', 1100]], CA_MT = sum(CA_MG.map(function (m) { return m[1]; }));
  var CA_SMP = 125, CA_ERR = 0;
  if (CA_LN0 !== 99 || CA_LN1 !== 11 || CA_TOT !== 9 || CA_ST.join(',') !== '0,1,4,6,7' || CA_TT !== 78 || CA_MT !== 3270) throw new Error('md-eqms-case: data');
  var CA_PX = 260 / CA_TOT;
  var CA_MESS = [['Email', 20, 60], ['Spreadsheets', 170, 40], ['Phone notes', 40, 160], ['Service reports', 190, 140]];
  var big = function (k, x, y, w, h, v, s, t) {
    return I($(k), x, y, '<div class="' + P + 'big">' + v + '<small>' + s + '</small></div>', { w: w, h: h, cls: 'card ' + t + ' ' + P + 'tile hidden' });
  };
  var CA_ALL = ['qa', 'b0', 'b1', 'crm', 'eq', 'erp', 'rep', 'ck', 'au', 'tt', 'smp', 'a0', 'a1', 'side', 'moral']
    .concat(keys('m', 4), keys('gl', 5), keys('g', 5), keys('tl', 4), keys('tb', 4), keys('ml', 3), keys('mb', 3));
  var CA_W = keys('mw', 4).concat(['dw0', 'dw1', 'dw2']);
  var CA_MS = keys('m', 4).concat(['qa']);
  var CA_DS = ['crm', 'eq', 'erp', 'rep'];
  var ca = lesson(CA_ALL, CA_W, caAt, null);
  S.push({
    level: 'pro', id: 'md-eqms-case', title: 'Client Case: Moving Complaints into an eQMS', pillar: 'Case', file: 'case.md',
    tag: 'A fictional client replaces spreadsheets with an <b>eQMS</b>: faster complaint closure, on-time decisions, and evidence for auditors.',
    code: caCode.join('\n'),
    html: svg(CA_MESS.map(function (m, k) { return wire($('mw' + k), 'M ' + (m[1] + 120) + ' ' + (m[2] + 22) + ' L 320 135', {}); }).join('') +
        wire($('dw0'), 'M 140 112 L 170 112', {}) + wire($('dw1'), 'M 230 200 L 230 144', {}) + wire($('dw2'), 'M 290 112 L 320 112', {})) +
      CA_MESS.map(function (m, k) { return chip('m' + k, m[1], m[2], 120, 44, m[0], 'gray'); }).join('') +
      node('qa', 320, 100, 130, 70, 'QA team', 'retypes everything', 'amber') +
      big('b0', 20, 240, 200, 100, f('{0} days', CA_D0), 'average closure', 'amber') +
      big('b1', 240, 240, 210, 100, f('{0}%', CA_L0), f('late decisions ({0} of {1})', CA_LN0, num(CA_N)), 'red') +
      CA_PH.map(function (p, k) {
        return blab('gl' + k, 20, 70 + k * 46, 150, 36, p[0]) +
          bar('g' + k, 180 + Math.round(CA_ST[k] * CA_PX), 70 + k * 46, Math.max(26, Math.round(p[1] * CA_PX)), 36, p[1], p[2]);
      }).join('') +
      tag('tt', 20, 310, 430, f('{0} months from kick-off to stable use', CA_TOT), 'blue') +
      node('crm', 20, 80, 120, 64, 'CRM', 'service calls', 'gray') + node('eq', 170, 80, 120, 64, 'eQMS', 'one complaint record', 'green') +
      node('erp', 170, 200, 120, 64, 'ERP', 'lot and customer', 'amber') + node('rep', 320, 80, 130, 64, 'Report draft', 'for the regulator', 'red') +
      tag('ck', 20, 290, 430, 'Reportability clock: the due date shows on every record', 'red') +
      tag('au', 20, 334, 430, 'Audit trail and e-signature on every change', 'purple') +
      CA_TS.map(function (t, k) {
        return blab('tl' + k, 20, 70 + k * 50, 140, 38, t[0]) + bar('tb' + k, 170, 70 + k * 50, Math.max(30, t[1] * 7), 38, t[1], t[2]);
      }).join('') +
      CA_MG.map(function (m, k) {
        return blab('ml' + k, 20, 80 + k * 56, 80, 40, m[0]) + bar('mb' + k, 110, 80 + k * 56, Math.round(m[1] * 0.3), 40, num(m[1]), 'blue');
      }).join('') +
      tag('smp', 20, 270, 430, f('{0} records · {1} sampled · {2} critical errors', num(CA_MT), CA_SMP, CA_ERR), 'green') +
      big('a0', 20, 100, 200, 110, f('{0} → {1} days', CA_D0, CA_D1), 'average closure', 'green') +
      big('a1', 240, 100, 210, 110, f('{0}% → {1}%', CA_L0, CA_L1), f('late decisions ({0} → {1} a year)', CA_LN0, CA_LN1), 'green') +
      side() + moral('In regulated IT, the evidence is part of the product'),
    steps: [
      ca(['# The client (fictional): Kumo Medical Japan', '- 1,100 complaints a year in spreadsheets and email'],
        f('Kumo Medical Japan handles {0} complaints a year in <b>email, spreadsheets and notes</b>. The QA team retypes everything.', num(CA_N)),
        hd('The starting point') + li('Each source has its own format.') + li('Nobody sees all open complaints in one place.'),
        CA_MS, keys('mw', 4), null, 4000),
      ca(['- Average closure 48 days · 9% of reportability decisions late'],
        f('Closure takes {0} days on average, and <b>{1}% of reportability decisions are late</b>: {2} a year.', CA_D0, CA_L0, CA_LN0),
        hd('Why it matters') + li('A late decision can mean a late report to the regulator.') + li('Inspectors look for exactly this.'),
        CA_MS.concat(['b0', 'b1']), keys('mw', 4), null, 4000),
      ca(['# The plan: 9 months', '- Discovery 1 · Configure 3 · Validate 2 · Migrate 1 · Go-live and support 2'],
        f('The plan: <b>{0} months</b> in five phases, with validation given its own time.', CA_TOT),
        hd('Plan') + li('Configure a proven eQMS rather than build from scratch.') + li('Validation and data migration are planned, not squeezed in.'),
        keys('gl', 5).concat(keys('g', 5), ['tt']), [], null, 4000),
      ca(['# Design choices', '- Service calls flow from CRM into the eQMS automatically', '- ERP adds the lot and the customer to each complaint'],
        'Service calls flow from the CRM into the eQMS, and ERP adds the lot and customer: <b>no more retyping</b>.',
        hd('Integration') + li('One complaint record, created once.') + li('The lot link makes trending and recalls fast.'),
        CA_DS, ['dw0', 'dw1', 'dw2'], function (a) { a.send($('crm'), $('eq'), 'call'); }, 4200),
      ca(['- A reportability clock starts at first contact', '- Audit trail and e-signatures on every record'],
        'A <b>reportability clock</b> starts at first contact, and every change is signed and kept in an audit trail.',
        hd('Built-in control') + li('Overdue decisions turn red on the dashboard.') + li('Audit trail: who changed what, when and why.'),
        CA_DS.concat(['ck', 'au']), ['dw0', 'dw1', 'dw2'], function (a) { a.flash($('ck')); }, 4200),
      ca(['# Validate for intended use', '- Risk-based testing: most tests where errors could harm patients'],
        f('Validation is risk-based: {0} of {1} test scripts cover <b>reportability</b>, only {2} cover screen layout.', CA_TS[0][1], CA_TT, CA_TS[3][1]),
        hd('Risk-based validation') + li('Test hardest where an error could hurt a patient or miss a report.') + li('Vendor test evidence can be reused where it fits.'),
        keys('tl', 4).concat(keys('tb', 4)), [], null, 4200),
      ca(['# Migrate the history', '- 3 years of complaints, checked by sampling'],
        f('{0} old complaints move across; a sample of {1} is checked field by field, with <b>{2} critical errors</b>.', num(CA_MT), CA_SMP, CA_ERR),
        hd('Migration') + li('History is needed for trending.') + li('Map fields, run a test load, sample, then load for real.'),
        keys('ml', 3).concat(keys('mb', 3), ['smp']), [], null, 4200),
      ca(['# Result after 6 months', '- Closure 48 → 21 days · late decisions 9% → 1%'],
        f('Six months after go-live: closure falls from {0} to <b>{1} days</b>, late decisions from {2}% to {3}%.', CA_D0, CA_D1, CA_L0, CA_L1),
        hd('Result') + li('Same team, less retyping, more investigating.') + li('Management review now uses live data.'),
        ['a0', 'a1'], [], null, 4200),
      ca(['# Takeaway', 'In regulated IT, the evidence is part of the product'],
        'The system alone is not enough: <b>validation records, migration checks and training</b> make it inspection-ready.',
        hd('Lessons') + li('Involve QA and RA from day one.') + li('Plan validation and migration as real work.'),
        ['a0', 'a1', 'moral'], [], null, 4200)
    ]
  });

  /* ======================= 3. Incident: a pump software fault ======================= */
  var inCode = [
    '# Day 0: a call from Aozora Hospital (fictional)',
    '- An IP-3 pump froze mid-infusion, alarmed and restarted · no harm',
    '',
    '# Day 1–3: one pump or many?',
    '- Complaint search: 3 similar events in two weeks',
    '- Lab: firmware 4.2 freezes after 72 hours of running',
    '',
    '# Day 4: assess the risk',
    '- Harm: a paused infusion of a critical drug',
    '- Units on firmware 4.2: 4,300 at 140 hospitals',
    '',
    '# Day 5: decide and report',
    '- Field safety notice: restart pumps every 48 hours until updated',
    '- Firmware 4.3 fix · report to PMDA and other regulators as required',
    '',
    '# Weeks 1–4: correct every unit',
    '- Updated: 30% · 65% · 90% · 100%',
    '- UDI and service records show which units are done',
    '',
    '# Trade-offs',
    '- Act fast on partial facts, or wait for the full root cause',
    '',
    '# Takeaway',
    'Speed, clear words to hospitals and traceability limit the harm'
  ];
  var inAt = finder('md-incident', inCode);
  var IN_EV = [['Aozora', 76], ['Minato', 81], ['Hikari', 74], ['Sakura', 90]], IN_LIM = 72;
  var IN_MEM = [[0, 40], [24, 62], [48, 84], [72, 100]];
  var IN_UNITS = 4300, IN_HOSP = 140;
  var IN_WK = [1290, 2795, 3870, 4300];
  var IN_PCT = IN_WK.map(function (n) { return Math.round(100 * n / IN_UNITS); });
  if (IN_EV.some(function (e) { return e[1] <= IN_LIM; }) || IN_PCT.join(',') !== '30,65,90,100' || IN_MEM[3][1] !== 100) throw new Error('md-incident: data');
  var IN_TL = ['Day 0', 'Day 1–3', 'Day 4', 'Day 5', 'Weeks 1–4'];
  var IN_FLOW = [['Engineer scans UDI', 'at the update', 'blue'], ['Service record', '4.3 installed', 'purple'], ['Dashboard', 'done per hospital', 'green']];
  var IN_ALL = ['hos', 'svc', 'nh', 'pat', 'frz', 'rk', 'sev', 'fsn', 'fix', 'reg', 'oth', 'utot', 'a0', 'a1', 'chs', 'side', 'moral']
    .concat(keys('t', 5), keys('e', 4), keys('mc', 4), keys('ml', 4), keys('wc', 4), keys('wl', 4), keys('fl', 3));
  var IN_W = ['hw', 'fw0', 'fw1'];
  var inT = function (k) { return function (a) { mark(a, keys('t', 5), ['t' + k], 'on'); }; };
  var inS = function (k, more) { return keys('t', 5).concat(more); };
  var ic = lesson(IN_ALL, IN_W, inAt, function (a) { mark(a, ['a0', 'a1'], [], 'on'); });
  S.push({
    level: 'pro', id: 'md-incident', title: 'Incident: A Pump Software Fault in the Field', pillar: 'Incident', file: 'incident.md',
    tag: 'One phone call becomes a field action: <b>find the pattern, assess the risk, act, report and trace</b> every unit.',
    code: inCode.join('\n'),
    html: svg(wire($('hw'), 'M 170 145 L 300 145', {}) + wire($('fw0'), 'M 150 160 L 170 160', {}) + wire($('fw1'), 'M 300 160 L 320 160', {})) +
      IN_TL.map(function (t, k) { return cell('t' + k, 20 + k * 88, 30, 82, 32, t, 'gray'); }).join('') +
      node('hos', 20, 110, 150, 70, 'Aozora Hospital', 'pump froze, then restarted', 'blue') +
      node('svc', 300, 110, 150, 70, 'Kumo service desk', 'logs a complaint', 'purple') +
      tag('nh', 20, 220, 430, 'No harm, but the infusion paused', 'amber') +
      IN_EV.map(function (e, k) { return cell('e' + k, 20, 86 + k * 50, 430, 40, f('{0} · firmware 4.2 · froze after {1} h running', e[0], e[1]), 'amber'); }).join('') +
      tag('pat', 20, 300, 430, f('{0} events, all on 4.2, all after more than {1} hours', IN_EV.length, IN_LIM), 'red') +
      IN_MEM.map(function (m, k) {
        var h = Math.round(m[1] * 1.8);
        return I($('mc' + k), 80 + k * 90, 330 - h, '<span>' + m[1] + '%</span>', { w: 60, h: h, cls: P + 'col ' + (m[1] >= 100 ? 'red' : 'blue') + ' hidden' }) +
          hl('ml' + k, 70 + k * 90, 334, 80, 20, f('{0} h', m[0]));
      }).join('') +
      tag('frz', 250, 90, 200, 'Memory full at 72 h → freeze', 'red') +
      card('rk', 20, 80, 430, hd('Risk assessment') +
        '<div class="field"><i>Harm</i><b>paused critical drug</b></div>' +
        '<div class="field"><i>Units</i><b>' + f('{0} pumps at {1} hospitals', num(IN_UNITS), IN_HOSP) + '</b></div>' +
        '<div class="field"><i>When</i><b>' + f('after {0} h of running', IN_LIM) + '</b></div>', 'amber') +
      tag('sev', 20, 270, 430, 'Serious: act now, do not wait for the full report', 'red') +
      node('fsn', 20, 86, 200, 84, 'Field safety notice', 'restart pumps every 48 h until updated', 'amber') +
      node('fix', 240, 86, 210, 84, 'Firmware 4.3', 'fixes the memory leak', 'green') +
      node('reg', 20, 200, 200, 64, 'PMDA', 'report as required', 'red') +
      node('oth', 240, 200, 210, 64, 'Other regulators', 'same facts, same day', 'purple') +
      IN_WK.map(function (n, k) {
        var h = Math.round(IN_PCT[k] * 2);
        return I($('wc' + k), 80 + k * 90, 330 - h, '<span>' + IN_PCT[k] + '%</span>', { w: 60, h: h, cls: P + 'col ' + (IN_PCT[k] >= 100 ? 'green' : 'blue') + ' hidden' }) +
          hl('wl' + k, 70 + k * 90, 334, 80, 20, f('week {0}', k + 1));
      }).join('') +
      IN_FLOW.map(function (s, k) { return node('fl' + k, 20 + k * 150, 120, 130, 80, s[0], s[1], s[2]); }).join('') +
      tag('utot', 20, 240, 430, f('{0} units · {1} hospitals · 0 unknown', num(IN_UNITS), IN_HOSP), 'green') +
      card('a0', 20, 86, 205, hd('Act now') + li('Protects patients sooner') + li('Facts may still change'), 'green') +
      card('a1', 245, 86, 205, hd('Wait for the full root cause') + li('One clear message') + li('Patients exposed longer'), 'red') +
      tag('chs', 20, 300, 430, 'Kumo acts on day 5 with an interim step, then updates the notice', 'blue') +
      side() + moral('Speed, clear words to hospitals and traceability limit the harm'),
    steps: [
      ic(['# Day 0: a call from Aozora Hospital (fictional)', '- An IP-3 pump froze mid-infusion, alarmed and restarted · no harm'],
        'A nurse at Aozora Hospital calls: an IP-3 pump <b>froze mid-infusion</b>, alarmed and restarted. Nobody was hurt.',
        hd('Day 0') + li('The service desk logs it as a complaint at once.') + li('The pump and its log file are collected.'),
        inS(0, ['hos', 'svc', 'nh']), ['hw'], function (a) { inT(0)(a); a.send($('hos'), $('svc'), 'call'); }, 4000),
      ic(['# Day 1–3: one pump or many?', '- Complaint search: 3 similar events in two weeks'],
        f('A search finds <b>{0} similar events</b> in two weeks, all on firmware 4.2 and all after long running times.', IN_EV.length - 1),
        hd('Look for the pattern') + li('Search by symptom, version and running time.') + li('A pattern turns one complaint into a signal.'),
        inS(1, keys('e', 4).concat(['pat'])), [], inT(1), 4200),
      ic(['- Lab: firmware 4.2 freezes after 72 hours of running'],
        f('The lab reproduces it: memory use climbs until it is full at <b>{0} hours</b>, and the pump freezes.', IN_LIM),
        hd('Root cause, first version') + li('A memory leak in firmware 4.2.') + li('Reproducing the fault is the strongest evidence.'),
        inS(1, keys('mc', 4).concat(keys('ml', 4), ['frz'])), [], inT(1), 4200),
      ic(['# Day 4: assess the risk', '- Harm: a paused infusion of a critical drug', '- Units on firmware 4.2: 4,300 at 140 hospitals'],
        f('A paused infusion of a critical drug could harm a patient, and <b>{0} pumps at {1} hospitals</b> run 4.2.', num(IN_UNITS), IN_HOSP),
        hd('Day 4') + li('Severity from the clinical view; scope from UDI and service data.') + li('The risk file is updated with the new hazard.'),
        inS(2, ['rk', 'sev']), [], inT(2), 4200),
      ic(['# Day 5: decide and report', '- Field safety notice: restart pumps every 48 hours until updated', '- Firmware 4.3 fix · report to PMDA and other regulators as required'],
        'Day 5: a <b>field safety notice</b> gives an interim step, firmware 4.3 is planned, and regulators are told.',
        hd('Day 5') + li('The notice is short, in plain Japanese and English, with clear steps.') + li('Reports go to PMDA and every market that requires them.'),
        inS(3, ['fsn', 'fix', 'reg', 'oth']), [], inT(3), 4400),
      ic(['# Weeks 1–4: correct every unit', '- Updated: 30% · 65% · 90% · 100%'],
        f('Engineers update pumps hospital by hospital: {0}%, {1}%, {2}% and <b>{3}%</b> by week 4.', IN_PCT[0], IN_PCT[1], IN_PCT[2], IN_PCT[3]),
        hd('Field correction') + li('Critical-care wards first.') + li('Progress is reported to the regulator until complete.'),
        inS(4, keys('wc', 4).concat(keys('wl', 4))), [], inT(4), 4200),
      ic(['- UDI and service records show which units are done'],
        f('Each update is recorded against the pump’s UDI, so Kumo knows all <b>{0} units</b> are done, with none unknown.', num(IN_UNITS)),
        hd('Traceability pays off') + li('Without UDI and service records, units get missed.') + li('Pumps moved between wards are found by serial number.'),
        inS(4, keys('fl', 3).concat(['utot'])), ['fw0', 'fw1'], inT(4), 4200),
      ic(['# Trade-offs', '- Act fast on partial facts, or wait for the full root cause'],
        'The hard call was day 5: <b>act on partial facts</b> with an interim step, or wait for certainty.',
        hd('Trade-off') + li('Acting early protects patients; the notice can be updated later.') + li('Waiting gives one message but leaves the risk open.'),
        inS(3, ['a0', 'a1', 'chs']), [], function (a) { inT(3)(a); mark(a, ['a0'], ['a0'], 'on'); }, 4400),
      ic(['# Takeaway', 'Speed, clear words to hospitals and traceability limit the harm'],
        'Speed, <b>clear words to hospitals</b> and traceability turned a risky fault into a controlled correction.',
        hd('Remember') + li('Practise with mock recalls before you need one.') + li('Close with a CAPA and an effectiveness check.'),
        inS(4, keys('wc', 4).concat(keys('wl', 4), ['moral'])), [], function (a) { mark(a, keys('t', 5), keys('t', 5), 'on'); }, 4200)
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'md-japan': {
      facts: [['PMD Act (薬機法)', 'The Japanese law covering drugs, medical devices and related products'],
        ['MHLW / PMDA', 'Ministry that sets policy and approves / agency that reviews, consults and monitors safety'],
        ['MAH (製造販売業者)', 'The licensed company responsible for a device on the Japanese market'],
        ['届出 / 認証 / 承認', 'Notification / third-party certification / approval: the three routes by class'],
        ['特定保険医療材料', 'Devices with their own national reimbursement price, such as many catheters and implants']],
      pitfalls: ['Assuming a US or EU clearance carries over; Japan needs its own route and MAH.',
        'Leaving the choice of MAH or partner until after the product is ready.',
        'Building a business case on today’s reimbursement price and ignoring revisions.'],
      uses: ['Preparing a Japan entry plan for a foreign device maker.', 'Planning PMDA consultations into a product roadmap.'],
      interview: [{ q: 'How does a foreign device maker sell in Japan?', a: 'Through a licensed Japanese marketing authorization holder, either its own subsidiary or a partner, which takes regulatory responsibility, files for the right route and handles safety reporting.' },
        { q: 'What decides the route to market in Japan?', a: 'The device class and whether a certification standard exists: notification for Class I, third-party certification for Class II (and some III) with a standard, and approval after PMDA review for the rest.' }]
    },
    'md-eqms-case': {
      facts: [['eQMS', 'Electronic quality management system holding complaints, CAPA, documents and training'],
        ['Reportability decision', 'Deciding whether a complaint must be reported to a regulator, and by when'],
        ['Risk-based validation', 'Testing hardest where a failure could affect patient safety or compliance'],
        ['Audit trail', 'A secure record of who created or changed data, when and why'],
        ['Data migration check', 'Mapping, test load, sampling and reconciliation of old records']],
      pitfalls: ['Configuring the tool first and asking QA and RA how they work later.',
        'Testing screen details as hard as reportability logic.',
        'Migrating only open complaints and losing history needed for trending.'],
      uses: ['Running a complaint-handling system project at a device maker.', 'Writing a validation plan for a configured SaaS quality tool.'],
      interview: [{ q: 'How would you validate a configured SaaS eQMS?', a: 'Define intended use and requirements, assess risk per function, reuse vendor evidence where suitable, then test your configuration and integrations hardest where errors could affect patient safety or reporting, and keep the records.' },
        { q: 'Which KPIs would show the project worked?', a: 'Average complaint closure time, share of late reportability decisions, open complaint age and audit findings, measured before and after go-live.' }]
    },
    'md-incident': {
      facts: [['Field safety notice', 'A message to users explaining a problem and what to do'],
        ['Interim measure', 'A temporary step that controls the risk until the full fix is in place'],
        ['Field correction', 'Fixing devices where they are used, such as a software update on site'],
        ['UDI traceability', 'Linking each unit’s identifier to its location, version and service history'],
        ['Effectiveness check', 'Evidence after a fix that the problem has not come back']],
      pitfalls: ['Waiting for complete certainty while patients stay exposed.',
        'Writing the notice in technical language that busy nurses cannot act on.',
        'Losing track of units that moved between wards or hospitals.'],
      uses: ['Running a recall or correction war room.', 'Designing dashboards that show field-action progress by hospital.'],
      interview: [{ q: 'A hospital reports one pump freeze. What do you do first?', a: 'Log it as a complaint, secure the device and logs, check whether anyone was harmed, then search for similar events by symptom and version to see whether it is one unit or a pattern.' },
        { q: 'Why issue a notice before the root cause is complete?', a: 'If the risk is serious, an interim measure protects patients now; the notice can be updated when the investigation finishes. Waiting leaves patients exposed.' }]
    }
  });
})();
