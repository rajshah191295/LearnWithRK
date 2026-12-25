/* Healthcare & Hospitals track — Advanced lessons (level 'adv'): medical coding and claims, privacy and
 * security of health data, and digital/AI use cases with their risks.
 * Stage is 800 x 450 px. NOTES panel; each step finds its note lines by their full text (finder throws if missing).
 * Every step paints its full end state (paint/wires/mark), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Laws and standards are described by structure, as of 2025. People, companies and figures are fictional
 * examples. General education, not medical or legal advice.
 * CSS: advanced.css (every class and id prefixed thealthcare-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'thealthcare-a-';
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

  /* ======================= 1. Medical coding and claims ======================= */
  var cdCode = [
    '# From care to codes',
    '- The record describes care in words',
    '- Coding turns it into standard codes a payer can read',
    '',
    '# Diagnosis codes: ICD-10',
    '- WHO classification of diseases, e.g. I21 heart attack',
    '- ICD-11 is in effect since 2022; adoption varies',
    '',
    '# Procedure and service codes',
    '- US: CPT / HCPCS · Japan: fee-schedule items in points',
    '- Groups: DRG (US) and DPC (Japan) price a whole stay',
    '',
    '# One stay at Aozora General (fictional)',
    '- 7 items coded → 48,230 points = ¥482,300',
    '',
    '# The claim cycle',
    'Document → code → claim → review → paid, reduced or returned',
    '- Japan: monthly claims (レセプト), reviewed before payment',
    '',
    '# Reductions and returns',
    '- 1,800 claims this month, 54 reduced or returned (3.0%)',
    '- Top cause: the diagnosis does not support the item',
    '',
    '# Takeaway',
    'If it is not documented, it cannot be coded or paid'
  ];
  var cdAt = finder('hc-coding', cdCode);
  var CD_DX = [['I21', 'heart attack (main)', 'red'], ['I10', 'high blood pressure', 'amber'], ['E11', 'type 2 diabetes', 'purple']];
  /* items of the stay: [item, points] — fictional example points */
  var CD_IT = [['ER consult and tests', 1230], ['Blood tests', 850], ['Chest CT', 1450], ['Catheter procedure + stent', 24500],
    ['Ward days (6 days)', 18000], ['Medicines', 1400], ['Cardiac rehabilitation', 800]];
  var CD_PTS = sum(CD_IT.map(function (i) { return i[1]; })), CD_YEN = CD_PTS * 10;
  var CD_CLAIMS = 1800;
  var CD_CAUSE = [['Diagnosis does not support the item', 24, 'red'], ['Missing documentation', 15, 'amber'], ['Insurance or eligibility data', 9, 'purple'], ['Coding error', 6, 'gray']];
  var CD_BAD = sum(CD_CAUSE.map(function (c) { return c[1]; })), CD_RATE = (100 * CD_BAD / CD_CLAIMS).toFixed(1);
  var CD_CY = [['Document', 'doctor, nurse', 'blue'], ['Code', 'coders, 医事課', 'purple'], ['Claim', 'monthly', 'amber'], ['Review', 'payer checks', 'gray'], ['Paid', 'money in', 'green']];
  if (CD_IT.length !== 7 || CD_PTS !== 48230 || CD_YEN !== 482300 || CD_BAD !== 54 || CD_RATE !== '3.0') throw new Error('hc-coding: data');
  var CD_ITEMS = keys('it', 7).concat(['itt']), CD_CODES = keys('cd', 3), CD_CYN = keys('cy', 5), CD_CYW = keys('yw', 4).concat(['yb0', 'yb1', 'yback']);
  var CD_DEN = keys('dl', 4).concat(keys('db', 4), ['dh', 'dt']);
  var CD_ALL = CD_ITEMS.concat(CD_CODES, CD_CYN, CD_DEN, ['rec', 'grp', 'red', 'ret', 'side', 'moral']);
  var CD_W = CD_CYW;
  S.push({
    level: 'adv', id: 'hc-coding', title: 'Medical Coding and Claims', pillar: 'Revenue', file: 'coding.md',
    tag: 'Coding turns the record into <b>standard codes</b>; the claim is paid only when the codes match what was <b>documented</b>.',
    code: cdCode.join('\n'),
    html: svg(range(4).map(function (k) { var x = 98 + k * 86; return wire($('yw' + k), 'M ' + x + ' 118 L ' + (x + 8) + ' 118', {}); }).join('') +
        wire($('yb0'), 'M 300 146 L 290 190', {}) + wire($('yb1'), 'M 330 146 L 395 190', {}) +
        wire($('yback'), 'M 395 240 C 395 290, 145 290, 145 146', { cls: 'dashed' })) +
      I($('rec'), 20, 40, hd('Discharge summary') + li('Chest pain, ECG changes, troponin high → <b>heart attack</b>.') +
        li('Known high blood pressure and type 2 diabetes.') + li('Stent placed; home on day 6.'), { w: 200, cls: 'card blue ' + P + 'side ' + P + 'sm hidden' }) +
      CD_DX.map(function (d, k) { return I($('cd' + k), 240, 50 + k * 56, '<b>' + d[0] + '</b><span>' + d[1] + '</span>', { w: 200, h: 44, cls: P + 'code ' + d[2] + ' hidden' }); }).join('') +
      I($('grp'), 240, 232, hd('Grouping') + li('Main diagnosis I21 + stent procedure') + li('→ one group with a set price per day (DPC) or per case (DRG)'), { w: 200, cls: 'card green ' + P + 'side ' + P + 'sm hidden' }) +
      CD_IT.map(function (it, k) { return I($('it' + k), 20, 40 + k * 38, '<span>' + it[0] + '</span><b>' + it[1].toLocaleString('en-US') + '</b>', { w: 420, h: 32, cls: P + 'row ' + (k === 3 ? 'purple' : 'gray') + ' hidden' }); }).join('') +
      I($('itt'), 20, 316, f('Total {0} points × ¥10 = {1}', CD_PTS.toLocaleString('en-US'), yen(CD_YEN)), { w: 420, cls: P + 'tag green hidden' }) +
      CD_CY.map(function (c, k) { return I($('cy' + k), 20 + k * 86, 90, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 78, h: 56, cls: P + 'node ' + c[2] + ' hidden' }); }).join('') +
      I($('red'), 240, 190, '<b>Reduced</b><small>査定</small>', { w: 100, h: 50, cls: P + 'node red hidden' }) +
      I($('ret'), 350, 190, '<b>Returned</b><small>返戻 · fix and resend</small>', { w: 90, h: 50, cls: P + 'node amber hidden' }) +
      I($('dh'), 20, 40, f('Aozora General · {0} claims this month · reduced or returned, by cause', CD_CLAIMS.toLocaleString('en-US')), { w: 420, cls: P + 'cap hidden' }) +
      CD_CAUSE.map(function (c, k) {
        return I($('dl' + k), 20, 84 + k * 46, c[0], { w: 150, h: 38, cls: P + 'blab hidden' }) +
          I($('db' + k), 180, 84 + k * 46, '<span>' + c[1] + '</span>', { w: Math.max(40, c[1] * 9), h: 38, cls: P + 'bar ' + c[2] + ' hidden' });
      }).join('') +
      I($('dt'), 20, 280, f('{0} of {1} claims reduced or returned = {2}%', CD_BAD, CD_CLAIMS.toLocaleString('en-US'), CD_RATE), { w: 420, cls: P + 'tag red hidden' }) +
      side('side') +
      moral('moral', 'If it is not documented, it cannot be coded — or paid'),
    steps: [
      { line: cdAt('# From care to codes', '- The record describes care in words', '- Coding turns it into standard codes a payer can read'), say: 'The record tells the story in <b>words</b>. A payer needs <b>codes</b>: standard labels for each diagnosis and each item of care.', run: function (a) {
        a.text($('side'), hd('Who codes') + li('Doctors choose diagnoses; coders and the billing team (医事課) check and complete the codes.') +
          li('Codes also feed statistics, research and KPIs.'));
        paint(a, CD_ALL, ['rec', 'side']); wires(a, CD_W, []);
      }, wait: 3600 },
      { line: cdAt('# Diagnosis codes: ICD-10', '- WHO classification of diseases, e.g. I21 heart attack'), say: 'Diagnoses become <b>ICD-10</b> codes: I21 for the heart attack (the main diagnosis), plus I10 and E11 for conditions that affect care.', run: function (a) {
        a.text($('side'), hd('ICD-10') + li('The WHO’s International Classification of Diseases.') + li('A letter and digits: chapter, then more detail.') +
          li('The <b>main diagnosis</b> drives grouping and price.'));
        paint(a, CD_ALL, ['rec', 'side'].concat(CD_CODES)); wires(a, CD_W, []);
        range(3).forEach(function (k) { a.later(k * 350, function () { a.send($('rec'), $('cd' + k), CD_DX[k][0]); }); });
      }, wait: 3800 },
      { line: cdAt('- ICD-11 is in effect since 2022; adoption varies'), say: '<b>ICD-11</b> took effect internationally in 2022, but countries switch slowly; many systems, including Japan’s, still run on ICD-10 (as of 2025).', run: function (a) {
        a.text($('side'), hd('Japan detail') + li('Doctors pick a standard <b>disease name</b> (標準病名) in the record; it maps to an ICD-10 code.') +
          li('A code change ripples through records, claims and statistics.'));
        paint(a, CD_ALL, ['rec', 'side'].concat(CD_CODES)); wires(a, CD_W, []);
        a.flash($('cd0'));
      }, wait: 3800 },
      { line: cdAt('# Procedure and service codes', '- US: CPT / HCPCS · Japan: fee-schedule items in points', '# One stay at Aozora General (fictional)', '- 7 items coded → 48,230 points = ¥482,300'), say: f('Every service is an item with a price. Mr. Mori’s stay: 7 items, <b>{0} points</b> = {1}.', CD_PTS.toLocaleString('en-US'), yen(CD_YEN)), run: function (a) {
        a.text($('side'), hd('Items of care') + li('US: CPT / HCPCS procedure codes.') + li('Japan: items of the national fee schedule, priced in points (example points here).') +
          li('The stent procedure is half the total.'));
        paint(a, CD_ALL, CD_ITEMS.concat(['side'])); wires(a, CD_W, []);
        a.flash($('it3'));
      }, wait: 4000 },
      { line: cdAt('- Groups: DRG (US) and DPC (Japan) price a whole stay'), say: 'For inpatients, the main diagnosis and key procedure place the stay in a <b>group</b>: DRG pays per case, Japan’s DPC pays mainly per day.', run: function (a) {
        a.text($('side'), hd('Why grouping matters') + li('A wrong main diagnosis → the wrong group → the wrong price.') +
          li('Under DPC, the daily price steps down as the stay gets longer.'));
        paint(a, CD_ALL, ['rec', 'grp', 'side'].concat(CD_CODES)); wires(a, CD_W, []);
        a.send($('cd0'), $('grp'), 'I21');
      }, wait: 4000 },
      { line: cdAt('# The claim cycle', 'Document → code → claim → review → paid, reduced or returned'), say: 'The claim cycle: <b>document → code → claim → review → paid</b>. Each step depends on the one before it.', run: function (a) {
        a.text($('side'), hd('A chain of hand-offs') + li('Late notes → late coding → late claim → late money.') + li('Billing teams chase missing documents before the deadline.'));
        paint(a, CD_ALL, CD_CYN.concat(['side'])); wires(a, CD_W, keys('yw', 4));
        range(4).forEach(function (k) { a.later(k * 380, function () { a.send($('cy' + k), $('cy' + (k + 1)), '▪'); }); });
      }, wait: 4000 },
      { line: cdAt('- Japan: monthly claims (レセプト), reviewed before payment'), say: 'In Japan, hospitals send <b>monthly claims</b> (レセプト). Reviewers may <b>reduce</b> an item (査定) or <b>return</b> the claim to be fixed (返戻).', run: function (a) {
        a.text($('side'), hd('Review outcomes') + li('<b>Reduced</b>: an item is not paid; the money is lost unless appealed.') +
          li('<b>Returned</b>: fixed and sent again — paid months later.'));
        paint(a, CD_ALL, CD_CYN.concat(['red', 'ret', 'side'])); wires(a, CD_W, CD_CYW);
        a.send($('cy3'), $('ret'), 'return');
      }, wait: 4000 },
      { line: cdAt('# Reductions and returns', '- 1,800 claims this month, 54 reduced or returned (3.0%)', '- Top cause: the diagnosis does not support the item'), say: f('{0} of {1} claims ({2}%) came back. The top cause: the <b>diagnosis does not support</b> the item that was billed.', CD_BAD, CD_CLAIMS.toLocaleString('en-US'), CD_RATE), run: function (a) {
        a.text($('side'), hd('Fix the cause, not the claim') + li('Check rules at order time: a test needs a matching diagnosis.') +
          li('Track the rate by department and cause every month.'));
        paint(a, CD_ALL, CD_DEN.concat(['side'])); wires(a, CD_W, []);
        a.flash($('db0'));
      }, wait: 4200 },
      { line: cdAt('# Takeaway', 'If it is not documented, it cannot be coded or paid'), say: 'Coding links care to money: <b>complete, timely documentation</b> is what gets a hospital paid.', run: function (a) {
        a.text($('side'), hd('For IT projects') + li('Code masters must be updated with every fee-schedule revision.') + li('Claims checks inside the record catch errors early.'));
        paint(a, CD_ALL, CD_CYN.concat(['red', 'ret', 'side', 'moral'])); wires(a, CD_W, CD_CYW);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Privacy and security ======================= */
  var pvCode = [
    '# Why health data is special',
    '- Very personal, and it cannot be changed once leaked',
    '- Japan (APPI): 要配慮個人情報, special care-required',
    '- US: HIPAA protects PHI',
    '',
    '# Need to know',
    '- Role-based access: each role sees what its work needs',
    '- Every view is written to an audit log',
    '- Break-the-glass: emergency access, reviewed later',
    '',
    '# An audit log at work (fictional)',
    '- A well-known patient: 41 views in 2 days',
    '- 3 views by staff with no care role → investigated',
    '',
    '# Ransomware',
    '- Attackers encrypt systems and demand payment',
    '- Some Japanese hospitals lost records for weeks (2021–22)',
    '- Defence: patching, network segments, offline backups',
    '- Downtime procedures: paper forms, printed lists',
    '',
    '# Rules in Japan (as of 2025)',
    '- MHLW security guideline for medical information systems',
    '- Next-Generation Medical Infrastructure Act: anonymised data',
    '',
    '# Takeaway',
    'Privacy is access by need; security is being able to keep caring'
  ];
  var pvAt = finder('hc-privacy', pvCode);
  var PV_ROLES = ['Treating doctor', 'Ward nurse', 'Pharmacist', 'Billing clerk', 'IT admin'];
  var PV_COLS = ['Notes', 'Results', 'Medicines', 'Billing'];
  var PV_ACC = [[1, 1, 1, 0], [1, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 1], [0, 0, 0, 0]];
  /* audit log: [time, who, role and reason, flagged] */
  var PV_LOG = [['09:12', 'Nurse Ito', 'ward 5 · care team', 0], ['09:40', 'Dr. Sato', 'attending doctor', 0], ['10:05', 'Pharmacist Ueda', 'medicine check', 0],
    ['13:22', 'Clerk Noda', 'billing · no care role', 1], ['13:25', 'Clerk Noda', 'billing · no care role', 1], ['21:48', 'Tech Arai', 'radiology · no order', 1]];
  var PV_VIEWS = 41, PV_CARE = 38, PV_FLAG = sum(PV_LOG.map(function (l) { return l[3]; }));
  var PV_DAYS = [['Tested offline backup', 4, 'green'], ['No clean backup', 60, 'red']];
  if (PV_FLAG !== 3 || PV_VIEWS - PV_CARE !== PV_FLAG || PV_ACC.length !== PV_ROLES.length) throw new Error('hc-privacy: data');
  var PV_CELLS = []; PV_ROLES.forEach(function (r, i) { PV_COLS.forEach(function (c, j) { PV_CELLS.push('x' + (i * 4 + j)); }); });
  var PV_MAT = PV_CELLS.concat(keys('rl', 5), keys('ch', 4));
  var PV_LOGI = keys('lg', 6).concat(['lh', 'lt']);
  var PV_RAN = ['atk', 'vpn', 'pc', 'srv', 'bk1', 'bk2'];
  var PV_REST = ['dtc', 'rh', 'rbl0', 'rb0', 'rbl1', 'rb1'];
  var PV_ALL = PV_MAT.concat(PV_LOGI, PV_RAN, PV_REST, ['sp', 'bg', 'law', 'side', 'moral']);
  var PV_W = ['rw0', 'rw1', 'rw2', 'rw3'];
  var pvRan = function (a, hit) {
    ['vpn', 'pc', 'srv', 'bk1'].forEach(function (k, i) { tone(a, k, i < hit ? 'red' : ['amber', 'blue', 'green', 'purple'][i]); });
  };
  S.push({
    level: 'adv', id: 'hc-privacy', title: 'Privacy and Security of Health Data', pillar: 'Regulation', file: 'privacy.md',
    tag: 'Give each person <b>only what their work needs</b>, log every view, and be ready to keep caring when systems go down.',
    code: pvCode.join('\n'),
    html: svg(wire($('rw0'), 'M 140 86 L 160 86', {}) + wire($('rw1'), 'M 280 86 L 300 86', {}) + wire($('rw2'), 'M 360 112 L 360 180', {}) +
        wire($('rw3'), 'M 80 180 L 80 112', {})) +
      I($('sp'), 20, 40, hd('Why health data is special') + li('It reveals illness, pregnancy, mental health, genetics.') +
        li('A leaked password can be changed; a leaked diagnosis cannot.') +
        li('Japan’s APPI treats it as <b>special care-required</b> personal information: acquiring it generally needs consent.') +
        li('The US HIPAA rules protect <b>PHI</b> (protected health information).'), { w: 420, cls: 'card purple hidden' }) +
      PV_COLS.map(function (c, j) { return I($('ch' + j), 140 + j * 74, 34, c, { w: 70, h: 30, cls: P + 'colh hidden' }); }).join('') +
      PV_ROLES.map(function (r, i) {
        return I($('rl' + i), 20, 70 + i * 42, r, { w: 112, h: 36, cls: P + 'blab hidden' }) +
          PV_COLS.map(function (c, j) { var ok = PV_ACC[i][j]; return I($('x' + (i * 4 + j)), 140 + j * 74, 70 + i * 42, ok ? '✓' : '✗', { w: 70, h: 36, cls: P + 'cell ' + (ok ? 'green' : 'gray') + ' hidden' }); }).join('');
      }).join('') +
      I($('lh'), 20, 40, 'Audit log · one well-known patient · sample of views', { w: 420, cls: P + 'cap hidden' }) +
      PV_LOG.map(function (l, k) {
        return I($('lg' + k), 20, 70 + k * 38, '<b>' + l[0] + '</b><span>' + l[1] + '</span><small>' + l[2] + '</small>', { w: 420, h: 32, cls: P + 'row gray hidden' });
      }).join('') +
      I($('lt'), 20, 304, f('{0} views in 2 days · {1} by the care team · {2} flagged', PV_VIEWS, PV_CARE, PV_FLAG), { w: 420, cls: P + 'tag red hidden' }) +
      I($('bg'), 20, 40, hd('Break-the-glass') + li('Night shift: an ER doctor opens a patient outside their care-team list.') +
        li('The system asks for a reason: “emergency, patient unconscious”.') + li('Access is granted at once, <b>logged</b>, and reviewed the next morning.', 'ok'), { w: 420, cls: 'card amber hidden' }) +
      I($('atk'), 20, 180, '<b>Attacker</b><small>stolen VPN login</small>', { w: 120, h: 52, cls: P + 'node red hidden' }) +
      I($('vpn'), 20, 60, '<b>VPN device</b><small>not patched</small>', { w: 120, h: 52, cls: P + 'node amber hidden' }) +
      I($('pc'), 160, 60, '<b>Staff PCs</b><small>flat network</small>', { w: 120, h: 52, cls: P + 'node blue hidden' }) +
      I($('srv'), 300, 60, '<b>EHR servers</b><small>電子カルテ</small>', { w: 120, h: 52, cls: P + 'node green hidden' }) +
      I($('bk1'), 300, 180, '<b>Online backup</b><small>on the same network</small>', { w: 120, h: 52, cls: P + 'node purple hidden' }) +
      I($('bk2'), 300, 290, '<b>Offline backup</b><small>disconnected · tested</small>', { w: 120, h: 52, cls: P + 'node green hidden' }) +
      I($('dtc'), 20, 40, hd('Downtime procedures') + li('Paper order and note forms on every ward.') + li('Printed lists: patients, allergies, current medicines, refreshed daily.') +
        li('Practised in drills — not invented on the day.'), { w: 420, cls: 'card blue hidden' }) +
      I($('rh'), 20, 236, 'Days until the electronic record is back (fictional)', { w: 420, cls: P + 'cap hidden' }) +
      PV_DAYS.map(function (d, k) {
        return I($('rbl' + k), 20, 264 + k * 44, d[0], { w: 150, h: 36, cls: P + 'blab hidden' }) +
          I($('rb' + k), 180, 264 + k * 44, '<span>' + f('{0} days', d[1]) + '</span>', { w: Math.max(70, d[1] * 4), h: 36, cls: P + 'bar ' + d[2] + ' hidden' });
      }).join('') +
      I($('law'), 20, 40, hd('Japan · as of 2025') + li('<b>APPI</b>: health data is special care-required personal information.') +
        li('<b>MHLW guideline</b> (version 6.0, 2023): how hospitals and vendors secure medical information systems.') +
        li('<b>Next-Generation Medical Infrastructure Act</b>: certified bodies may provide anonymised medical data for research.') +
        li('General education, not legal advice.'), { w: 420, cls: 'card purple hidden' }) +
      side('side') +
      moral('moral', 'Privacy is access by need; security is being able to keep caring'),
    steps: [
      { line: pvAt('# Why health data is special', '- Very personal, and it cannot be changed once leaked', '- Japan (APPI): 要配慮個人情報, special care-required', '- US: HIPAA protects PHI'), say: 'Health data is among the most <b>sensitive</b> data there is: once leaked, it cannot be changed like a password.', run: function (a) {
        a.text($('side'), hd('Two goals') + li('<b>Privacy</b>: only the right people see it.') + li('<b>Security</b>: it stays correct and available — even under attack.'));
        paint(a, PV_ALL, ['sp', 'side']); wires(a, PV_W, []);
      }, wait: 3800 },
      { line: pvAt('# Need to know', '- Role-based access: each role sees what its work needs'), say: '<b>Role-based access</b>: each role gets what its work needs. The billing clerk sees billing, not clinical notes.', run: function (a) {
        a.text($('side'), hd('Need to know') + li('Roles come from HR data: joiners, movers and leavers must update access.') +
          li('IT admins manage the system, not patient data.'));
        paint(a, PV_ALL, PV_MAT.concat(['side'])); wires(a, PV_W, []);
      }, wait: 3800 },
      { line: pvAt('- Every view is written to an audit log', '# An audit log at work (fictional)', '- A well-known patient: 41 views in 2 days'), say: 'Every view is written to an <b>audit log</b>: who, when, which patient. A well-known patient’s record was opened 41 times in two days.', run: function (a) {
        a.text($('side'), hd('Audit logs') + li('Logs are only useful if someone <b>reviews</b> them.') + li('Automatic rules flag unusual access.'));
        range(6).forEach(function (k) { tone(a, 'lg' + k, 'gray'); });
        paint(a, PV_ALL, PV_LOGI.filter(function (k) { return k !== 'lt'; }).concat(['side'])); wires(a, PV_W, []);
      }, wait: 3800 },
      { line: pvAt('- 3 views by staff with no care role → investigated'), say: f('{0} views came from staff with <b>no care role</b>. They are flagged and investigated — curiosity is not a reason to open a record.', PV_FLAG), run: function (a) {
        a.text($('side'), hd('Snooping') + li('A common cause of health-data incidents is staff looking without a reason.') +
          li('Staff who know access is logged and reviewed look less.'));
        PV_LOG.forEach(function (l, k) { tone(a, 'lg' + k, l[3] ? 'red' : 'green'); });
        paint(a, PV_ALL, PV_LOGI.concat(['side'])); wires(a, PV_W, []);
        a.flash($$(['lg3', 'lg4', 'lg5']));
      }, wait: 4000 },
      { line: pvAt('- Break-the-glass: emergency access, reviewed later'), say: 'Strict access must not block care. <b>Break-the-glass</b> lets a clinician open any record in an emergency — with a reason, a log and a review.', run: function (a) {
        a.text($('side'), hd('Safety first, then review') + li('Never make a doctor wait for an access request at night.') + li('Every glass-break is reviewed the next day.'));
        paint(a, PV_ALL, ['bg', 'side']); wires(a, PV_W, []);
        a.flash($('bg'));
      }, wait: 4000 },
      { line: pvAt('# Ransomware', '- Attackers encrypt systems and demand payment', '- Some Japanese hospitals lost records for weeks (2021–22)'), say: 'In <b>ransomware</b>, attackers get in — often through an unpatched VPN device — spread across a flat network, and encrypt the record and its online backups.', run: function (a) {
        a.text($('side'), hd('Real incidents') + li('In 2021–2022, attacks stopped the electronic records of some Japanese hospitals for weeks to months.') +
          li('Outpatients and ambulances were turned away.'));
        pvRan(a, 4);
        paint(a, PV_ALL, PV_RAN.concat(['side'])); wires(a, PV_W, PV_W);
        a.send($('atk'), $('vpn'), '⚠');
        a.later(600, function () { a.send($('vpn'), $('pc'), '⚠'); });
        a.later(1200, function () { a.send($('pc'), $('srv'), '🔒'); });
      }, wait: 4200 },
      { line: pvAt('- Defence: patching, network segments, offline backups', '- Downtime procedures: paper forms, printed lists'), say: 'Recovery depends on a <b>tested offline backup</b>; care continues on <b>downtime procedures</b> until systems are back.', run: function (a) {
        a.text($('side'), hd('Defence in layers') + li('Patch internet-facing devices first.') + li('Separate networks so one PC cannot reach everything.') +
          li('Keep one backup copy disconnected and test restores.'));
        paint(a, PV_ALL, PV_REST.concat(['side'])); wires(a, PV_W, []);
        a.flash($('rb0'));
      }, wait: 4200 },
      { line: pvAt('# Rules in Japan (as of 2025)', '- MHLW security guideline for medical information systems', '- Next-Generation Medical Infrastructure Act: anonymised data'), say: 'In Japan the <b>APPI</b> sets the privacy rules, an <b>MHLW guideline</b> sets security expectations for medical systems, and a separate act enables anonymised data for research.', run: function (a) {
        a.text($('side'), hd('In a project') + li('Check the guideline’s checklist with the hospital and the vendor.') + li('Agree who is responsible for what, in writing.'));
        paint(a, PV_ALL, ['law', 'side']); wires(a, PV_W, []);
      }, wait: 4200 },
      { line: pvAt('# Takeaway', 'Privacy is access by need; security is being able to keep caring'), say: '<b>Privacy</b> is access by need, checked by logs. <b>Security</b> is being able to keep caring when — not if — something goes wrong.', run: function (a) {
        a.text($('side'), hd('Checklist') + li('Role-based access + audit review') + li('Break-the-glass with review') + li('Patching, segments, offline backups, drills'));
        pvRan(a, 0); tone(a, 'bk2', 'green');
        paint(a, PV_ALL, ['vpn', 'pc', 'srv', 'bk1', 'bk2', 'side', 'moral']); wires(a, PV_W, ['rw0', 'rw1', 'rw2']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Digital and AI use cases ======================= */
  var aiCode = [
    '# Where AI helps in hospitals',
    '- Images: flag likely findings for the radiologist',
    '- Early warning: predict who is getting worse',
    '- Notes: draft documentation from the conversation',
    '- Operations: forecast beds and staffing',
    '',
    '# Measure an alert (fictional month)',
    '- 2,000 inpatients, 50 truly deteriorate',
    '- Alert fires 240 times, catches 40 of the 50',
    '- Sensitivity 80%, PPV 17%: 5 false alarms per catch',
    '',
    '# Risks',
    '- Alert fatigue: too many alerts get ignored',
    '- Bias and drift: trained elsewhere, works worse here',
    '- A human stays responsible for the decision',
    '',
    '# Rules',
    '- Software that diagnoses can be a medical device',
    '- Japan: プログラム医療機器, reviewed by PMDA',
    '',
    '# A Japan driver',
    '- Overtime caps for doctors from April 2024',
    '',
    '# Takeaway',
    'Start where AI saves time safely, and measure it locally'
  ];
  var aiAt = finder('hc-ai', aiCode);
  var AI_USE = [['Images', 'flags a likely finding; the radiologist decides', 'purple'], ['Early warning', 'scores vital signs and labs every hour', 'red'],
    ['Notes', 'drafts a note from the consultation; the doctor edits', 'blue'], ['Operations', 'forecasts admissions, beds and staff', 'green']];
  var AI_N = 2000, AI_POS = 50, AI_ALERTS = 240, AI_TP = 40, AI_DAYS = 30;
  var AI_FN = AI_POS - AI_TP, AI_FP = AI_ALERTS - AI_TP, AI_TN = AI_N - AI_POS - AI_FP;
  var AI_SENS = Math.round(100 * AI_TP / AI_POS), AI_PPV = Math.round(100 * AI_TP / AI_ALERTS), AI_FPC = AI_FP / AI_TP;
  /* two thresholds: [name, alerts, catches] */
  var AI_TH = [['Current threshold', AI_ALERTS, AI_TP, 'amber'], ['Higher threshold', 100, 30, 'blue']];
  var aiS = function (t) { return Math.round(100 * t[2] / AI_POS); }, aiP = function (t) { return Math.round(100 * t[2] / t[1]); }, aiD = function (t) { return (t[1] / AI_DAYS).toFixed(1); };
  var AI_DRIFT = [['Where it was trained', 80, 'blue'], ['At Aozora General', 62, 'red']];
  if (AI_FN !== 10 || AI_FP !== 200 || AI_TN !== 1750 || AI_SENS !== 80 || AI_PPV !== 17 || AI_FPC !== 5 || aiS(AI_TH[1]) !== 60 || aiP(AI_TH[1]) !== 30 ||
    aiD(AI_TH[0]) !== '8.0' || AI_DRIFT[0][1] !== AI_SENS) throw new Error('hc-ai: data');
  var AI_U = keys('u', 4), AI_Q = keys('q', 4).concat(['qr0', 'qr1', 'qc0', 'qc1']), AI_M = keys('m', 3);
  var AI_THI = ['thh'].concat(keys('tl', 2), keys('ta', 2), keys('tc', 2), keys('tt', 2));
  var AI_DRI = ['drh', 'drt'].concat(keys('dl', 2), keys('db', 2));
  var AI_ALL = AI_U.concat(AI_Q, AI_M, AI_THI, AI_DRI, ['rule', 'human', 'side', 'moral']);
  var aiQuads = function (a, filled) {
    var v = [AI_TP, AI_FP, AI_FN, AI_TN], n = ['Caught', 'False alarm', 'Missed', 'Quiet, fine'];
    range(4).forEach(function (k) { a.text($('q' + k), '<small>' + n[k] + '</small><b>' + (filled ? v[k].toLocaleString('en-US') : '?') + '</b>'); });
  };
  var aiUse = function (a, on) { mark(a, AI_U, AI_U.filter(function (k, i) { return on.indexOf(i) < 0; }), 'dim'); };
  S.push({
    level: 'adv', id: 'hc-ai', title: 'Digital and AI Use Cases, With Their Risks', pillar: 'AI', file: 'ai.md',
    tag: 'AI can read images, warn early and draft notes — but every alert has a <b>cost in false alarms</b>, and models must be <b>checked locally</b>.',
    code: aiCode.join('\n'),
    html: AI_USE.map(function (u, k) {
      return I($('u' + k), 20 + (k % 2) * 215, 40 + Math.floor(k / 2) * 150, hd(u[0]) + li(u[1]), { w: 205, h: 136, cls: 'card ' + u[2] + ' ' + P + 'side hidden' });
    }).join('') +
      I($('qc0'), 140, 44, 'Got worse', { w: 140, h: 30, cls: P + 'colh hidden' }) + I($('qc1'), 290, 44, 'Did not', { w: 140, h: 30, cls: P + 'colh hidden' }) +
      I($('qr0'), 20, 80, 'Alert fired', { w: 110, h: 80, cls: P + 'blab hidden' }) + I($('qr1'), 20, 170, 'No alert', { w: 110, h: 80, cls: P + 'blab hidden' }) +
      ['green', 'amber', 'red', 'gray'].map(function (t, k) { return I($('q' + k), 140 + (k % 2) * 150, 80 + Math.floor(k / 2) * 90, '', { w: 140, h: 80, cls: P + 'quad ' + t + ' hidden' }); }).join('') +
      [['Sensitivity', AI_SENS + '%', 'blue'], ['PPV', AI_PPV + '%', 'amber'], ['False alarms per catch', String(AI_FPC), 'red']].map(function (m, k) {
        return I($('m' + k), 20 + k * 145, 272, '<small>' + m[0] + '</small><b>' + m[1] + '</b>', { w: 130, h: 80, cls: P + 'quad ' + m[2] + ' hidden' });
      }).join('') +
      I($('thh'), 20, 40, f('Same model, two thresholds · {0} days, {1} real cases', AI_DAYS, AI_POS), { w: 420, cls: P + 'cap hidden' }) +
      AI_TH.map(function (t, k) {
        var y = 80 + k * 120;
        return I($('tl' + k), 20, y, t[0], { w: 110, h: 40, cls: P + 'blab hidden' }) +
          I($('ta' + k), 140, y, '<span>' + f('{0} alerts', t[1]) + '</span>', { w: Math.round(t[1] * 1.2), h: 40, cls: P + 'bar gray hidden' }) +
          I($('tc' + k), 140, y, '<span>' + t[2] + '</span>', { w: Math.round(t[2] * 1.2), h: 40, cls: P + 'bar green hidden' }) +
          I($('tt' + k), 140, y + 48, f('sensitivity {0}% · PPV {1}% · {2} alerts a day', aiS(t), aiP(t), aiD(t)), { w: 300, cls: P + 'tag ' + t[3] + ' hidden' });
      }).join('') +
      I($('drh'), 20, 40, 'Sensitivity of the same model (fictional)', { w: 420, cls: P + 'cap hidden' }) +
      AI_DRIFT.map(function (d, k) {
        return I($('dl' + k), 20, 80 + k * 54, d[0], { w: 110, h: 42, cls: P + 'blab hidden' }) +
          I($('db' + k), 140, 80 + k * 54, '<span>' + d[1] + '%</span>', { w: Math.round(d[1] * 3.5), h: 42, cls: P + 'bar ' + d[2] + ' hidden' });
      }).join('') +
      I($('drt'), 20, 200, 'Different patients, devices and habits → validate locally before go-live, then monitor every month.', { w: 420, cls: P + 'tag red hidden' }) +
      I($('rule'), 20, 40, hd('When software is a medical device') + li('Software that diagnoses or guides treatment can be regulated as a medical device.') +
        li('Japan: <b>プログラム医療機器</b> under the PMD Act, reviewed by PMDA; the US FDA uses the term SaMD.') +
        li('Admin tools (forecasts, note drafts the doctor edits) are usually lighter — check each case.'), { w: 420, cls: 'card purple hidden' }) +
      I($('human'), 20, 250, hd('Human in the loop') + li('The clinician makes and signs the decision.') + li('The record shows what the AI suggested and what was done.'), { w: 420, cls: 'card green hidden' }) +
      side('side') +
      moral('moral', 'Start where AI saves time safely — and measure it locally'),
    steps: [
      { line: aiAt('# Where AI helps in hospitals', '- Images: flag likely findings for the radiologist', '- Early warning: predict who is getting worse', '- Notes: draft documentation from the conversation', '- Operations: forecast beds and staffing'), say: 'AI in hospitals falls into four groups: <b>images</b>, <b>early warning</b>, <b>notes</b> and <b>operations</b>.', run: function (a) {
        a.text($('side'), hd('Four families') + li('Each needs data from the record and a place in the workflow.') + li('Value comes from <b>time saved</b> or <b>harm avoided</b>.'));
        aiUse(a, [0, 1, 2, 3]);
        paint(a, AI_ALL, AI_U.concat(['side']));
      }, wait: 3800 },
      { line: aiAt('- Early warning: predict who is getting worse'), say: 'Take <b>early warning</b>: a model scores each inpatient every hour and alerts the ward when someone looks likely to get worse.', run: function (a) {
        a.text($('side'), hd('Early warning') + li('Inputs: vital signs, lab results, nursing notes.') + li('Output: an alert to the nurse or a rapid-response team.'));
        aiUse(a, [1]);
        paint(a, AI_ALL, AI_U.concat(['side']));
      }, wait: 3600 },
      { line: aiAt('# Measure an alert (fictional month)', '- 2,000 inpatients, 50 truly deteriorate'), say: f('Measure it on real outcomes. In one month {0} inpatients stayed and <b>{1} really got worse</b>. How did the alert do?', AI_N.toLocaleString('en-US'), AI_POS), run: function (a) {
        a.text($('side'), hd('A 2 × 2 table') + li('Columns: what really happened.') + li('Rows: what the alert said.'));
        aiQuads(a, false);
        paint(a, AI_ALL, AI_Q.concat(['side']));
      }, wait: 3800 },
      { line: aiAt('- Alert fires 240 times, catches 40 of the 50'), say: f('The alert fired {0} times. It <b>caught {1}</b> of the {2}, missed {3} — and raised {4} false alarms.', AI_ALERTS, AI_TP, AI_POS, AI_FN, AI_FP), run: function (a) {
        a.text($('side'), hd('Fill the table') + li(f('Caught {0} + missed {1} = {2} real cases.', AI_TP, AI_FN, AI_POS)) + li(f('Caught {0} + false {1} = {2} alerts.', AI_TP, AI_FP, AI_ALERTS)));
        aiQuads(a, true);
        paint(a, AI_ALL, AI_Q.concat(['side']));
        a.flash($('q1'));
      }, wait: 4000 },
      { line: aiAt('- Sensitivity 80%, PPV 17%: 5 false alarms per catch'), say: f('<b>Sensitivity</b> {0}%: it finds most cases. But <b>PPV</b> is {1}%: for every real catch, nurses check {2} false alarms.', AI_SENS, AI_PPV, AI_FPC), run: function (a) {
        a.text($('side'), hd('Two numbers to ask for') + li('<b>Sensitivity</b> = caught ÷ real cases.') + li('<b>PPV</b> (positive predictive value) = caught ÷ alerts.') +
          li('Vendors often quote accuracy, which hides both.'));
        aiQuads(a, true);
        paint(a, AI_ALL, AI_Q.concat(AI_M, ['side']));
      }, wait: 4200 },
      { line: aiAt('# Risks', '- Alert fatigue: too many alerts get ignored'), say: f('Raise the threshold and alerts fall from {0} to {1} a day — but sensitivity drops to {2}%. There is <b>no free lunch</b>; choose with the ward.', aiD(AI_TH[0]), aiD(AI_TH[1]), aiS(AI_TH[1])), run: function (a) {
        a.text($('side'), hd('Alert fatigue') + li('When most alerts are false, people stop reacting — even to the true ones.') + li('Pick the threshold with the staff who answer the alerts.'));
        paint(a, AI_ALL, AI_THI.concat(['side']));
      }, wait: 4200 },
      { line: aiAt('- Bias and drift: trained elsewhere, works worse here'), say: f('A model that reached {0}% sensitivity where it was trained reached only <b>{1}%</b> at Aozora General: different patients, devices and habits.', AI_DRIFT[0][1], AI_DRIFT[1][1]), run: function (a) {
        a.text($('side'), hd('Bias and drift') + li('Check results by age, sex and ward — not only overall.') + li('Performance changes when practice changes: monitor it.'));
        paint(a, AI_ALL, AI_DRI.concat(['side']));
        a.flash($('db1'));
      }, wait: 4200 },
      { line: aiAt('- A human stays responsible for the decision', '# Rules', '- Software that diagnoses can be a medical device', '- Japan: プログラム医療機器, reviewed by PMDA'), say: 'Software that diagnoses or guides treatment can be a <b>medical device</b>, and a <b>clinician</b> stays responsible for the decision.', run: function (a) {
        a.text($('side'), hd('Before buying') + li('Is it approved for this use?') + li('Local validation results?') + li('Who monitors it after go-live?'));
        paint(a, AI_ALL, ['rule', 'human', 'side']);
      }, wait: 4200 },
      { line: aiAt('# A Japan driver', '- Overtime caps for doctors from April 2024', '# Takeaway', 'Start where AI saves time safely, and measure it locally'), say: 'In Japan, <b>overtime caps for doctors</b> (from April 2024) push hospitals toward tools that save time — note drafting is a common first step.', run: function (a) {
        a.text($('side'), hd('A sensible order') + li('1. Time savers with low risk (notes, forecasts).') + li('2. Decision support with local validation.') + li('3. Measure, monitor, and keep humans in charge.'));
        aiUse(a, [2, 3]);
        paint(a, AI_ALL, AI_U.concat(['side', 'moral']));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hc-coding': {
      facts: [
        ['ICD-10', 'the WHO classification of diseases used to code diagnoses; ICD-11 took effect internationally in 2022'],
        ['CPT / HCPCS', 'US procedure and service codes'],
        ['DRG / DPC', 'diagnosis-related groups (US, per case) / Japan’s Diagnosis Procedure Combination (mainly per day)'],
        ['レセプト (receipt)', 'Japan’s monthly claim from a provider to the insurers’ review and payment bodies'],
        ['査定 / 返戻', 'a reduction of a claimed item / a claim returned to be corrected and resent']
      ],
      pitfalls: [
        'Coding from memory instead of the documentation: what is not written cannot be claimed.',
        'Choosing the wrong main diagnosis, which moves the stay into the wrong group.',
        'Forgetting to update code masters after a fee-schedule revision.',
        'Treating returns as a billing-team problem when the cause is upstream documentation. General education, not billing advice.'
      ],
      uses: [
        'A monthly dashboard of reductions and returns by cause and department.',
        'Order-time checks: a test without a supporting diagnosis is flagged before the claim.',
        'Coding quality reviews before the monthly deadline.'
      ],
      interview: [
        { q: 'Walk through the claim cycle.', a: 'Care is documented, coded (diagnoses and items or groups), assembled into a claim, reviewed by the payer, then paid, reduced or returned. In Japan claims are sent monthly; returns are fixed and resent, delaying payment.' },
        { q: 'How would you lower a claim return rate?', a: 'Break returns down by cause and department, fix the top cause upstream (e.g. diagnosis checks at order entry, documentation reminders), and track the rate monthly.' }
      ]
    },
    'hc-privacy': {
      facts: [
        ['要配慮個人情報', 'APPI category including medical history; acquiring it generally needs the person’s consent'],
        ['PHI / HIPAA', 'protected health information / the US law with Privacy and Security Rules'],
        ['RBAC', 'role-based access control: permissions by job role'],
        ['Break-the-glass', 'emergency access outside normal rights, with a reason, logging and review'],
        ['MHLW guideline', 'Japan’s security guideline for medical information systems (version 6.0, 2023)']
      ],
      pitfalls: [
        'Logging every view but never reviewing the logs.',
        'Leaving old access in place when staff change roles or leave.',
        'Keeping all backups online, where ransomware can encrypt them too.',
        'Never practising downtime procedures. General education, not legal advice.'
      ],
      uses: [
        'Automatic alerts for views of staff records, famous patients or family names.',
        'A tested restore from an offline backup in a yearly drill.',
        'A responsibility matrix between hospital and vendor based on the guideline.'
      ],
      interview: [
        { q: 'How do you balance privacy with emergency care?', a: 'Role-based access for normal work, plus break-the-glass: a clinician can open any record in an emergency after giving a reason; the access is logged and reviewed afterwards.' },
        { q: 'What makes a hospital resilient to ransomware?', a: 'Patching internet-facing devices, network segmentation, MFA, tested offline backups, and practised downtime procedures so care continues while systems are restored.' }
      ]
    },
    'hc-ai': {
      facts: [
        ['Sensitivity', 'caught ÷ real cases: how many true cases the model finds'],
        ['PPV', 'positive predictive value: caught ÷ alerts, the share of alerts that are real'],
        ['Alert fatigue', 'people stop reacting when most alerts are false'],
        ['Drift', 'performance changes as patients, devices or practice change'],
        ['プログラム医療機器 / SaMD', 'software regulated as a medical device (Japan: PMD Act and PMDA; US: FDA)']
      ],
      pitfalls: [
        'Buying on a vendor’s accuracy number without local sensitivity and PPV.',
        'Adding alerts without asking who will answer them at 3 a.m.',
        'No monitoring after go-live, so drift goes unnoticed.',
        'Letting an AI draft enter the record without a clinician reviewing it. General education, not medical advice.'
      ],
      uses: [
        'Ambient note drafting to cut documentation time.',
        'Imaging triage that moves likely-urgent scans up the radiologist’s list.',
        'Admission and bed forecasts for the daily bed meeting.'
      ],
      interview: [
        { q: 'An early-warning model has 80% sensitivity. Is that good?', a: 'Not enough to say. Ask the PPV and the alert volume: with 240 alerts for 40 catches, nurses check 5 false alarms per real case. Choose the threshold with the ward and validate locally.' },
        { q: 'How would you roll out an AI tool safely?', a: 'Start with low-risk time savers, check regulatory status, validate on local data (overall and by subgroup), keep a clinician responsible, and monitor performance monthly.' }
      ]
    }
  });
})();
