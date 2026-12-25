/* Digital Health & Telemedicine track: Intermediate lessons (level 'mid'): e-prescriptions and pharmacy
 * delivery, remote patient monitoring with a sample architecture, and engagement metrics.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: shared classes in core.css (tdigitalhea-*); ids tdigitalhea-m-*. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var C = 'tdigitalhea-', P = C + 'm-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Saved {0} minutes', 95): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + C + 'li">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('digital-health ' + name + ': note line not found: ' + arguments[k]);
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
  var mark = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), C + 'on'); else a.rm($(k), C + 'on'); }); };
  var node = function (k, x, y, w, h, t, s, tn) {
    return I($(k), x, y, '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: C + 'node ' + tn + ' hidden' });
  };
  var bar = function (k, x, y, w, h, t, tn, mid) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: C + 'bar ' + tn + (mid ? ' ' + C + 'mid' : '') + ' hidden' }); };
  var lab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: C + 'blab hidden' }); };
  var tag = function (k, x, y, w, t, tn) { return I($(k), x, y, t, { w: w, cls: C + 'tag ' + tn + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: C + 'cap hidden' }); };
  var card = function (k, x, y, w, html, tn) { return I($(k), x, y, html, { w: w, cls: 'card ' + tn + ' ' + C + 'card hidden' }); };
  var side = function () { return I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + C + 'side hidden' }); };
  var moral = function (t) { return I($('moral'), 20, 396, '<span>' + t + '</span>', { w: 760, cls: 'moral ' + C + 'moral hidden' }); };
  var say = function (a, title, items) { a.text($('side'), hd(title) + items.map(li).join('')); };

  var S = [];
  var col = function (k, x, base, w, h, t, tn) { return I($(k), x, base - h, '<span>' + t + '</span>', { w: w, h: h, cls: C + 'col ' + tn + ' hidden' }); };

  /* ======================= 4. E-prescriptions and pharmacy delivery ======================= */
  var rxCode = [
    '# Paper prescription',
    '- Doctor prints it, the patient carries it, the pharmacy types it again',
    '- Lost slips, unclear lines, typing errors',
    '',
    '# Electronic prescription',
    '- The doctor signs it into a central service',
    '- The patient picks any pharmacy and gives a key (card or code)',
    '- The pharmacy pulls the prescription and checks it',
    '- What was dispensed goes back to the service',
    '',
    '# Checks a central service makes possible',
    '- Duplicate drugs from two clinics',
    '- Interactions with medicines from another doctor',
    '',
    '# Delivery after an online visit',
    '- The pharmacist explains by video, then ships',
    '- Cold-chain and controlled drugs need special care',
    '',
    '# KPIs at Kaede Pharmacy (fictional month)',
    '- 1,200 prescriptions, 480 electronic (40%)',
    '- No retyping: 480 × 2 minutes = 16 hours saved',
    '- 18 duplicate alerts; 12 led to a change',
    '',
    '# Takeaway',
    'The prescription becomes data, so checks happen before the patient takes it'
  ];
  var rxAt = finder('dh-erx', rxCode);
  var RX_ALL_N = 1200, RX_E = 480, RX_EPCT = 100 * RX_E / RX_ALL_N, RX_MIN = 2, RX_HOURS = RX_E * RX_MIN / 60;
  var RX_ALERTS = 18, RX_CHANGED = 12, RX_CPCT = Math.round(100 * RX_CHANGED / RX_ALERTS);
  if (RX_EPCT !== 40 || RX_HOURS !== 16 || RX_CPCT !== 67) throw new Error('dh-erx: data drifted');
  var RX_PX = 300 / RX_ALL_N, RX_APX = 12;
  var RX_ACT = ['doc', 'doc2', 'svc', 'pha', 'pt', 'cour'];
  var RX_KPI = ['kh', 'kl0', 'kl1', 'kb0', 'kb1', 'kt0', 'ah', 'al0', 'al1', 'ab0', 'ab1'];
  var RX_ALL = RX_ACT.concat(RX_KPI, ['retype', 'dup', 'side', 'moral']);
  var RX_W = keys('w', 5);
  S.push({
    level: 'mid', id: 'dh-erx', title: 'E-Prescriptions and Pharmacy Delivery', pillar: 'Process', file: 'erx.md',
    tag: 'An electronic prescription turns a paper slip into <b>shared data</b>: any pharmacy can pull it, and checks can run first.',
    code: rxCode.join('\n'),
    html: svg(wire($('w0'), 'M 140 70 L 196 138', {}) + wire($('w1'), 'M 140 180 L 163 180', {}) + wire($('w2'), 'M 297 180 L 318 180', {}) +
        wire($('w3'), 'M 280 290 L 338 210', {}) + wire($('w4'), 'M 140 320 L 163 320', {})) +
      node('doc', 20, 40, 120, 60, 'Doctor', 'Clinic 1', 'green') +
      node('doc2', 20, 150, 120, 60, 'Another doctor', 'Clinic 2', 'gray') +
      node('svc', 165, 140, 130, 80, 'e-Prescription service', 'central server', 'purple') +
      node('pha', 320, 150, 120, 60, 'Pharmacy', 'Kaede (fictional)', 'blue') +
      node('pt', 165, 290, 130, 60, 'Patient', 'any pharmacy', 'amber') +
      node('cour', 20, 290, 120, 60, 'Courier', 'home delivery', 'gray') +
      tag('retype', 320, 80, 120, 'Typed in again by hand', 'red') +
      tag('dup', 150, 232, 160, 'Duplicate: same drug, Clinic 2', 'red') +
      cap('kh', 20, 40, 420, 'Kaede Pharmacy · one month (fictional)') +
      lab('kl0', 20, 74, 110, 34, 'All') + bar('kb0', 140, 74, Math.round(RX_ALL_N * RX_PX), 34, num(RX_ALL_N), 'gray') +
      lab('kl1', 20, 116, 110, 34, 'Electronic') + bar('kb1', 140, 116, Math.round(RX_E * RX_PX), 34, f('{0} ({1}%)', RX_E, RX_EPCT), 'purple', true) +
      tag('kt0', 20, 164, 420, f('No retyping: {0} × {1} min = {2} hours saved', RX_E, RX_MIN, RX_HOURS), 'green') +
      cap('ah', 20, 220, 420, 'Duplicate-drug alerts this month') +
      lab('al0', 20, 252, 110, 34, 'Alerts') + bar('ab0', 140, 252, RX_ALERTS * RX_APX, 34, RX_ALERTS, 'amber') +
      lab('al1', 20, 294, 110, 34, 'Order changed') + bar('ab1', 140, 294, RX_CHANGED * RX_APX, 34, f('{0} ({1}%)', RX_CHANGED, RX_CPCT), 'green', true) +
      side() + moral('A prescription as data: checked before it reaches the patient'),
    steps: [
      { line: rxAt('# Paper prescription', '- Doctor prints it, the patient carries it, the pharmacy types it again', '- Lost slips, unclear lines, typing errors'), say: 'With paper, the doctor prints a slip, the patient carries it, and the pharmacy <b>types it in again</b>.', run: function (a) {
        say(a, 'Paper’s weak points', ['Slips get lost, or the patient forgets them at home.', 'Retyping takes time and can introduce errors.', 'Nobody sees what other clinics prescribed.']);
        paint(a, RX_ALL, ['doc', 'pha', 'pt', 'retype', 'side']); wires(a, RX_W, []);
        a.send($('doc'), $('pt'), 'paper');
        a.later(900, function () { a.send($('pt'), $('pha'), 'paper'); });
      }, wait: 3800 },
      { line: rxAt('# Electronic prescription', '- The doctor signs it into a central service'), say: 'With an e-prescription, the doctor <b>signs it electronically</b> and sends it to a central service, not to a person.', run: function (a) {
        say(a, 'Step 1 · issue', ['The doctor’s system sends a structured prescription: drug, dose, days.', 'An electronic signature proves who issued it.', 'The patient gets a key (an ID card or a code), not the drug list on paper.']);
        mark(a, RX_ACT, ['svc']);
        paint(a, RX_ALL, ['doc', 'svc', 'side']); wires(a, RX_W, ['w0']);
        a.send($('doc'), $('svc'), 'Rx');
      }, wait: 3800 },
      { line: rxAt('- The patient picks any pharmacy and gives a key (card or code)'), say: 'The patient chooses <b>any pharmacy</b> and gives it the key. Nothing to carry or lose.', run: function (a) {
        say(a, 'Step 2 · choose', ['Near home, near work, or one that delivers.', 'The key lets only that pharmacy open this prescription.']);
        mark(a, RX_ACT, ['pt']);
        paint(a, RX_ALL, ['doc', 'svc', 'pha', 'pt', 'side']); wires(a, RX_W, ['w0', 'w3']);
        a.send($('pt'), $('pha'), 'key');
      }, wait: 3600 },
      { line: rxAt('- The pharmacy pulls the prescription and checks it'), say: 'The pharmacy <b>pulls the prescription</b> from the service: no retyping, and the pharmacist checks it.', run: function (a) {
        say(a, 'Step 3 · dispense', ['Data arrives in the pharmacy system as sent.', 'The pharmacist checks dose, allergies and interactions.', 'Questions go back to the doctor as before.']);
        mark(a, RX_ACT, ['pha']);
        paint(a, RX_ALL, ['doc', 'svc', 'pha', 'pt', 'side']); wires(a, RX_W, ['w0', 'w2', 'w3']);
        a.send($('svc'), $('pha'), 'Rx');
      }, wait: 3600 },
      { line: rxAt('- What was dispensed goes back to the service'), say: 'After dispensing, the pharmacy sends back <b>what was actually given</b>. Now the record is complete.', run: function (a) {
        say(a, 'Step 4 · close the loop', ['Dispensed data can differ from the prescription (e.g. a generic).', 'The next doctor or pharmacist can see recent medicines.']);
        mark(a, RX_ACT, ['svc']);
        paint(a, RX_ALL, ['doc', 'svc', 'pha', 'pt', 'side']); wires(a, RX_W, ['w0', 'w2', 'w3']);
        a.send($('pha'), $('svc'), 'dispensed');
      }, wait: 3600 },
      { line: rxAt('# Checks a central service makes possible', '- Duplicate drugs from two clinics', '- Interactions with medicines from another doctor'), say: 'Because all prescriptions meet in one place, the service can flag a <b>duplicate drug</b> from another clinic.', run: function (a) {
        say(a, 'Checks across clinics', ['Clinic 2 already prescribed the same drug last week.', 'An alert reaches the doctor or pharmacist before dispensing.', 'Paper could never show this.']);
        mark(a, RX_ACT, ['doc2']);
        paint(a, RX_ALL, ['doc', 'doc2', 'svc', 'pha', 'pt', 'dup', 'side']); wires(a, RX_W, ['w0', 'w1', 'w2', 'w3']);
        a.send($('doc2'), $('svc'), 'Rx');
        a.flash($('dup'));
      }, wait: 4000 },
      { line: rxAt('# Delivery after an online visit', '- The pharmacist explains by video, then ships', '- Cold-chain and controlled drugs need special care'), say: 'After an online visit, the pharmacist <b>explains the medicine by video</b>, and a courier delivers it.', run: function (a) {
        say(a, 'Delivery', ['The explanation is still the pharmacist’s duty, online or not.', 'Some drugs need cold storage or are tightly controlled.', 'Track the delivery: “where is my medicine?” is a top complaint.']);
        mark(a, RX_ACT, ['cour']);
        paint(a, RX_ALL, RX_ACT.filter(function (k) { return k !== 'doc2'; }).concat(['side'])); wires(a, RX_W, ['w0', 'w2', 'w3', 'w4']);
        a.send($('pha'), $('pt'), 'video');
        a.later(900, function () { a.send($('cour'), $('pt'), 'medicine'); });
      }, wait: 4000 },
      { line: rxAt('# KPIs at Kaede Pharmacy (fictional month)', '- 1,200 prescriptions, 480 electronic (40%)', '- No retyping: 480 × 2 minutes = 16 hours saved', '- 18 duplicate alerts; 12 led to a change'), say: f('At Kaede Pharmacy, <b>{0}%</b> of prescriptions are electronic. That saves {1} hours of typing, and {2} alerts changed an order.', RX_EPCT, RX_HOURS, RX_CHANGED), run: function (a) {
        say(a, 'What to measure', ['<b>Share electronic</b>: grows only as clinics join.', '<b>Time saved</b>: typing, phone calls, lost slips.', '<b>Alerts acted on</b>: too many ignored alerts mean noise.']);
        mark(a, RX_ACT, []);
        paint(a, RX_ALL, RX_KPI.concat(['side'])); wires(a, RX_W, []);
      }, wait: 4200 },
      { line: rxAt('# Takeaway', 'The prescription becomes data, so checks happen before the patient takes it'), say: 'The big change is not speed: it is that the prescription becomes <b>data</b>, so safety checks can run <b>before</b> the patient takes the drug.', run: function (a) {
        say(a, 'Value needs a network', ['Each clinic and pharmacy that joins makes the checks more complete.', 'Until most join, paper and electronic run side by side.']);
        mark(a, RX_ACT, ['svc']);
        paint(a, RX_ALL, RX_ACT.concat(['side', 'moral'])); wires(a, RX_W, RX_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 5. Remote patient monitoring and wearables ======================= */
  var rmCode = [
    '# Remote patient monitoring (RPM)',
    '- Measure at home, review in the clinic',
    '- Blood pressure, weight, glucose, oxygen, heart rhythm',
    '',
    '# Sample architecture',
    '- Device → phone app (Bluetooth) → cloud API',
    '- Rules engine: thresholds per patient',
    '- Nurse dashboard: alerts, trends, a call list',
    '- EHR: a summary note, not every reading',
    '',
    '# Heart-failure programme (Aoba Hospital, fictional)',
    '- 150 patients weigh themselves every morning',
    '- Rule: +2 kg in 3 days → a nurse calls',
    '- One month: 4,500 readings expected, 4,050 received (90%)',
    '- 60 alerts; 15 needed action',
    '',
    '# Missing data is information',
    '- 20 of 150 patients sent nothing for a week',
    '- Call them too: a broken scale, or a patient getting worse?',
    '',
    '# Who does the work',
    '- Alerts: 60 × 10 minutes = 10 hours a month',
    '- Daily review: 20 minutes × 30 days = 10 hours',
    '',
    '# Takeaway',
    'RPM is a service run by people, not only a device'
  ];
  var rmAt = finder('dh-rpm', rmCode);
  var RM_PTS = 150, RM_DAYS = 30, RM_EXP = RM_PTS * RM_DAYS, RM_GOT = 4050, RM_GPCT = 100 * RM_GOT / RM_EXP;
  var RM_ALERTS = 60, RM_ACT = 15, RM_APCT = 100 * RM_ACT / RM_ALERTS, RM_SILENT = 20;
  var RM_ALERT_MIN = 10, RM_REVIEW_MIN = 20, RM_H1 = RM_ALERTS * RM_ALERT_MIN / 60, RM_H2 = RM_REVIEW_MIN * RM_DAYS / 60;
  var RM_HOURS = RM_H1 + RM_H2, RM_PER_PT = RM_HOURS * 60 / RM_PTS;
  /* one patient's morning weights (kg); rule: rise of 2 kg or more versus 3 days earlier */
  var RM_WT = [68.0, 68.2, 67.9, 68.1, 68.4, 69.3, 70.4], RM_RULE = 2, RM_LAG = 3;
  var RM_HIT = -1;
  RM_WT.forEach(function (w, k) { if (RM_HIT < 0 && k >= RM_LAG && w - RM_WT[k - RM_LAG] >= RM_RULE - 1e-9) RM_HIT = k; });
  var RM_RISE = (RM_WT[RM_HIT] - RM_WT[RM_HIT - RM_LAG]).toFixed(1);
  var RM_SQ = 15, RM_PER_SQ = RM_PTS / RM_SQ, RM_SQ_OFF = RM_SILENT / RM_PER_SQ;
  if (RM_EXP !== 4500 || RM_GPCT !== 90 || RM_APCT !== 25 || RM_HIT !== 6 || RM_RISE !== '2.3' || RM_HOURS !== 20 || RM_PER_PT !== 8 ||
    RM_PER_SQ !== 10 || RM_SQ_OFF !== 2) throw new Error('dh-rpm: data drifted');
  /* architecture: [key, title, note, x, y, tone]; snake: top row left→right, bottom row right→left */
  var RM_ARCH = [['dev', 'Scale or BP cuff', 'at home', 20, 50, 'blue'], ['app', 'Phone app', 'Bluetooth', 165, 50, 'blue'], ['api', 'Cloud API', 'stores readings', 310, 50, 'purple'],
    ['rules', 'Rules engine', 'thresholds', 310, 170, 'amber'], ['dash', 'Nurse dashboard', 'alerts, call list', 165, 170, 'green'], ['ehr', 'EHR', 'summary note', 20, 170, 'gray']];
  var RM_AK = RM_ARCH.map(function (r) { return r[0]; });
  var RM_BASE = 340, RM_KG = 60, RM_MIN = 67;
  var RM_CHART = keys('d', 7).concat(keys('dx', 7), ['ch', 'rule', 'hit']);
  var RM_MONTH = ['mh', 'ml0', 'ml1', 'mb0', 'mb1', 'ah', 'al0', 'al1', 'ab0', 'ab1'];
  var RM_WORK = ['wh', 'wl0', 'wl1', 'wb0', 'wb1', 'wt'];
  var RM_ALL = RM_AK.concat(RM_CHART, RM_MONTH, keys('sq', RM_SQ), ['sqh', 'sqt'], RM_WORK, ['home', 'side', 'moral']);
  var RM_W = keys('w', 5);
  var rmChart = function (a, upto) {
    range(7).forEach(function (k) { tone(a, 'd' + k, k === RM_HIT && upto >= RM_HIT ? 'red' : 'blue'); });
    return keys('d', upto + 1).concat(keys('dx', 7), ['ch', 'rule']).concat(upto >= RM_HIT ? ['hit'] : []);
  };
  var rmSq = function (a) { range(RM_SQ).forEach(function (k) { tone(a, 'sq' + k, k < RM_SQ_OFF ? 'red' : 'green'); }); };
  S.push({
    level: 'mid', id: 'dh-rpm', title: 'Remote Patient Monitoring and Wearables', pillar: 'Systems', file: 'rpm.md',
    tag: 'Home devices send readings to a <b>rules engine</b> and a <b>nurse dashboard</b>; people turn the data into care.',
    code: rmCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 80 L 163 80', {}) + wire($('w1'), 'M 295 80 L 308 80', {}) + wire($('w2'), 'M 375 110 L 375 168', {}) +
        wire($('w3'), 'M 310 200 L 297 200', {}) + wire($('w4'), 'M 165 200 L 152 200', {})) +
      RM_ARCH.map(function (r) { return node(r[0], r[3], r[4], 130, 60, r[1], r[2], r[5]); }).join('') +
      card('home', 20, 260, 420, hd('Typical home readings') + li('Blood pressure · weight · glucose · oxygen (SpO₂) · heart rhythm (ECG patch or watch)'), 'blue') +
      cap('ch', 20, 40, 420, 'Mr. Ueda’s morning weight, kg (fictional)') +
      tag('rule', 20, 70, 420, f('Rule: +{0} kg within {1} days → a nurse calls', RM_RULE, RM_LAG), 'amber') +
      RM_WT.map(function (w, k) { return col('d' + k, 40 + k * 58, RM_BASE, 44, Math.round((w - RM_MIN) * RM_KG), w.toFixed(1), 'blue'); }).join('') +
      RM_WT.map(function (w, k) { return I($('dx' + k), 40 + k * 58, RM_BASE + 6, f('day {0}', k + 1), { w: 44, cls: C + 'xl hidden' }); }).join('') +
      tag('hit', 250, 118, 190, f('Day {0}: +{1} kg in {2} days → alert', RM_HIT + 1, RM_RISE, RM_LAG), 'red') +
      cap('mh', 20, 40, 420, f('Aoba Hospital · {0} patients · one month', RM_PTS)) +
      lab('ml0', 20, 72, 110, 34, 'Expected') + bar('mb0', 140, 72, 300, 34, num(RM_EXP), 'gray') +
      lab('ml1', 20, 114, 110, 34, 'Received') + bar('mb1', 140, 114, Math.round(300 * RM_GPCT / 100), 34, f('{0} ({1}%)', num(RM_GOT), RM_GPCT), 'blue') +
      cap('ah', 20, 180, 420, 'Alerts from the rules engine') +
      lab('al0', 20, 212, 110, 34, 'Alerts') + bar('ab0', 140, 212, RM_ALERTS * 4, 34, RM_ALERTS, 'amber') +
      lab('al1', 20, 254, 110, 34, 'Needed action') + bar('ab1', 140, 254, RM_ACT * 4, 34, f('{0} ({1}%)', RM_ACT, RM_APCT), 'red', true) +
      cap('sqh', 20, 40, 420, f('{0} patients · one square = {1}', RM_PTS, RM_PER_SQ)) +
      range(RM_SQ).map(function (k) { return I($('sq' + k), 20 + (k % 5) * 60, 76 + Math.floor(k / 5) * 60, '', { w: 50, h: 50, cls: C + 'sq green hidden' }); }).join('') +
      tag('sqt', 20, 270, 420, f('{0} of {1} patients sent nothing for a week', RM_SILENT, RM_PTS), 'red') +
      cap('wh', 20, 40, 420, 'Nurse time per month') +
      lab('wl0', 20, 74, 110, 40, 'Alert calls') + bar('wb0', 140, 74, RM_H1 * 20, 40, f('{0} h', RM_H1), 'amber') +
      lab('wl1', 20, 124, 110, 40, 'Daily review') + bar('wb1', 140, 124, RM_H2 * 20, 40, f('{0} h', RM_H2), 'green') +
      tag('wt', 20, 184, 420, f('{0} nurse hours a month ≈ {1} minutes per patient', RM_HOURS, RM_PER_PT), 'purple') +
      side() + moral('RPM works when someone owns the alerts every day'),
    steps: [
      { line: rmAt('# Remote patient monitoring (RPM)', '- Measure at home, review in the clinic', '- Blood pressure, weight, glucose, oxygen, heart rhythm'), say: '<b>Remote patient monitoring</b>: patients measure at home, and a care team reviews the numbers between visits.', run: function (a) {
        say(a, 'Why RPM', ['Chronic disease changes between visits, not at them.', 'Catch a problem days earlier, before an emergency.', 'Common in heart failure, high blood pressure, diabetes, COPD.']);
        mark(a, RM_AK, ['dev']);
        paint(a, RM_ALL, ['dev', 'home', 'side']); wires(a, RM_W, []);
      }, wait: 3800 },
      { line: rmAt('# Sample architecture', '- Device → phone app (Bluetooth) → cloud API'), say: 'A sample architecture: the device sends each reading by <b>Bluetooth</b> to a phone app, which uploads it to a <b>cloud API</b>.', run: function (a) {
        say(a, 'Getting data in', ['Some devices use a cellular hub instead of a phone: easier for older patients.', 'Each reading carries a time, a device ID and a patient ID.', 'Store raw readings; never silently “fix” them.']);
        mark(a, RM_AK, ['app', 'api']);
        paint(a, RM_ALL, ['dev', 'app', 'api', 'side']); wires(a, RM_W, ['w0', 'w1']);
        a.send($('dev'), $('app'), '70.4');
        a.later(800, function () { a.send($('app'), $('api'), '70.4'); });
      }, wait: 4000 },
      { line: rmAt('- Rules engine: thresholds per patient', '- Nurse dashboard: alerts, trends, a call list', '- EHR: a summary note, not every reading'), say: 'A <b>rules engine</b> checks each reading against the patient’s thresholds. Alerts go to a <b>nurse dashboard</b>; only a summary goes to the EHR.', run: function (a) {
        say(a, 'Turning data into work', ['<b>Rules</b>: set per patient by the doctor (e.g. weight, BP limits).', '<b>Dashboard</b>: who to call today, sorted by risk.', '<b>EHR</b>: a weekly summary; thousands of raw readings would bury the record.']);
        mark(a, RM_AK, ['rules', 'dash']);
        paint(a, RM_ALL, RM_AK.concat(['side'])); wires(a, RM_W, RM_W);
        range(4).forEach(function (k) { a.later(k * 380, function () { a.send($(RM_AK[k + 1]), $(RM_AK[k + 2]), '▪'); }); });
      }, wait: 4400 },
      { line: rmAt('# Heart-failure programme (Aoba Hospital, fictional)', '- 150 patients weigh themselves every morning', '- Rule: +2 kg in 3 days → a nurse calls'), say: f('In heart failure, fast weight gain often means fluid building up. Mr. Ueda gains <b>{0} kg in {1} days</b>: the rule fires on day {2}.', RM_RISE, RM_LAG, RM_HIT + 1), run: function (a) {
        say(a, 'One patient', ['Days 1–5: normal small ups and downs.', f('Day {0}: {1} kg vs {2} kg three days before.', RM_HIT + 1, RM_WT[RM_HIT].toFixed(1), RM_WT[RM_HIT - RM_LAG].toFixed(1)), 'The nurse calls; the doctor may adjust a water tablet. A hospital stay may be avoided.']);
        mark(a, RM_AK, []);
        paint(a, RM_ALL, rmChart(a, 6).concat(['side'])); wires(a, RM_W, []);
        a.flash($('d' + RM_HIT));
      }, wait: 4400 },
      { line: rmAt('- One month: 4,500 readings expected, 4,050 received (90%)', '- 60 alerts; 15 needed action'), say: f('Over a month: {0}% of readings arrive, and only <b>{1} of {2} alerts</b> need action. The rest are noise to sort through.', RM_GPCT, RM_ACT, RM_ALERTS), run: function (a) {
        say(a, 'Tune the rules', ['Too strict: nurses drown in alerts and start ignoring them.', 'Too loose: real problems are missed.', 'Review alert outcomes monthly and adjust per patient.']);
        paint(a, RM_ALL, RM_MONTH.concat(['side'])); wires(a, RM_W, []);
      }, wait: 4200 },
      { line: rmAt('# Missing data is information', '- 20 of 150 patients sent nothing for a week', '- Call them too: a broken scale, or a patient getting worse?'), say: f('Silence is a signal too: <b>{0} patients</b> sent nothing for a week. Some have a flat battery; some may be too ill to stand on a scale.', RM_SILENT), run: function (a) {
        say(a, 'Watch the gaps', ['Add a “no data for N days” rule next to the value rules.', 'Track adherence by patient; help those who struggle with the device.', 'Consumer wearables have more gaps than prescribed devices.']);
        rmSq(a);
        paint(a, RM_ALL, keys('sq', RM_SQ).concat(['sqh', 'sqt', 'side'])); wires(a, RM_W, []);
      }, wait: 4200 },
      { line: rmAt('# Who does the work', '- Alerts: 60 × 10 minutes = 10 hours a month', '- Daily review: 20 minutes × 30 days = 10 hours'), say: f('Someone must do the work: about <b>{0} nurse hours</b> a month, roughly {1} minutes per patient.', RM_HOURS, RM_PER_PT), run: function (a) {
        say(a, 'Plan the staff', ['Who reviews at weekends and holidays?', 'What is the response time for a red alert?', 'Without paid staff time, the programme quietly stops working.']);
        paint(a, RM_ALL, RM_WORK.concat(['side'])); wires(a, RM_W, []);
      }, wait: 4000 },
      { line: rmAt('# Takeaway', 'RPM is a service run by people, not only a device'), say: 'RPM is a <b>service</b>: devices, data flow, rules <b>and</b> a team that answers every alert.', run: function (a) {
        say(a, 'Medical-grade or consumer?', ['Prescribed devices: validated accuracy, fewer gaps.', 'Consumer wearables: cheap and loved, but accuracy varies.', 'Match the device to the decision you will make with its data.']);
        mark(a, RM_AK, ['dash']);
        paint(a, RM_ALL, RM_AK.concat(['side', 'moral'])); wires(a, RM_W, RM_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 6. Engagement metrics ======================= */
  var enCode = [
    '# The funnel (Hoshi Sleep, fictional cohort)',
    '- 10,000 downloads',
    '- 4,000 finish onboarding (40%)',
    '- 1,600 still active in week 4 (16%)',
    '- 700 active at day 90 (7%)',
    '',
    '# Common metrics',
    '- Activation: finished onboarding ÷ downloads',
    '- Retention: active on day N ÷ started',
    '- DAU/MAU: 500 daily ÷ 2,000 monthly users = 25%',
    '',
    '# A cohort curve',
    '- Most people leave in the first two weeks',
    '- Then the curve flattens: those left are the real users',
    '',
    '# Vanity or value?',
    '- Downloads and minutes look good in a deck',
    '- Payers want outcomes: sleep, blood pressure, sick days',
    '',
    '# Engagement is a means',
    '- The programme needs 3 sessions a week for 6 weeks',
    '- 1,000 of 4,000 reached that dose (25%)',
    '',
    '# Takeaway',
    'Measure engagement to explain outcomes, not to replace them'
  ];
  var enAt = finder('dh-engagement', enCode);
  /* funnel: [label, users, tone] */
  var EN_F = [['Downloads', 10000, 'gray'], ['Onboarded', 4000, 'blue'], ['Week 4', 1600, 'green'], ['Day 90', 700, 'purple']];
  var EN_PCT = EN_F.map(function (s) { return Math.round(100 * s[1] / EN_F[0][1]); });
  var EN_DAU = 500, EN_MAU = 2000, EN_STICK = 100 * EN_DAU / EN_MAU, EN_DOSE = 1000, EN_DPCT = 100 * EN_DOSE / EN_F[1][1];
  /* weekly retention of onboarded users (%), week 0 to week 12 */
  var EN_RET = [100, 70, 55, 46, 40, 35, 31, 28, 25, 23, 21, 19, 18];
  if (EN_PCT.join(',') !== '100,40,16,7' || EN_STICK !== 25 || EN_DPCT !== 25 || EN_RET[4] !== Math.round(100 * EN_F[2][1] / EN_F[1][1]) ||
    EN_RET[12] !== Math.round(100 * EN_F[3][1] / EN_F[1][1])) throw new Error('dh-engagement: data drifted');
  var EN_PX = 300 / EN_F[0][1], EN_BASE = 330, EN_RPX = 2.4;
  var EN_FUN = ['fh'].concat(keys('fl', 4), keys('fb', 4));
  var EN_CUR = ['rh'].concat(keys('r', 13), keys('rx', 13));
  var EN_ALL = EN_FUN.concat(EN_CUR, ['stick', 'drop', 'flat', 'van', 'val', 'dose', 'dt', 'side', 'moral']);
  var enFun = function (n) { return ['fh'].concat(keys('fl', n), keys('fb', n)); };
  var enCurve = function (a, hi) {
    range(13).forEach(function (k) { tone(a, 'r' + k, hi === 'drop' && k >= 1 && k <= 2 ? 'red' : hi === 'flat' && k >= 8 ? 'green' : 'blue'); });
    return EN_CUR.slice();
  };
  S.push({
    level: 'mid', id: 'dh-engagement', title: 'Engagement Metrics: From Download to Outcome', pillar: 'KPIs', file: 'engagement.md',
    tag: 'Most users leave in the first weeks. Measure the <b>funnel and retention</b>, but sell <b>outcomes</b>.',
    code: enCode.join('\n'),
    html: cap('fh', 20, 40, 420, 'Hoshi Sleep · one monthly cohort of downloads') +
      EN_F.map(function (s, k) {
        return lab('fl' + k, 20, 76 + k * 52, 100, 40, s[0]) +
          I($('fb' + k), 130, 76 + k * 52, '<span>' + f('{0} ({1}%)', num(s[1]), EN_PCT[k]) + '</span>', { w: Math.max(14, Math.round(s[1] * EN_PX)), h: 40, cls: C + 'bar ' + C + 'out ' + s[2] + ' hidden' });
      }).join('') +
      tag('stick', 20, 300, 420, f('DAU/MAU = {0} ÷ {1} = {2}%: a quarter of monthly users come on a typical day', EN_DAU, num(EN_MAU), EN_STICK), 'amber') +
      cap('rh', 20, 40, 420, 'Retention of onboarded users by week (%)') +
      EN_RET.map(function (r, k) { return col('r' + k, 24 + k * 32, EN_BASE, 26, Math.round(r * EN_RPX), r, 'blue'); }).join('') +
      EN_RET.map(function (r, k) { return I($('rx' + k), 24 + k * 32, EN_BASE + 6, 'W' + k, { w: 26, cls: C + 'xl hidden' }); }).join('') +
      tag('drop', 150, 70, 290, f('Weeks 1–2: from {0}% down to {1}%', EN_RET[0], EN_RET[2]), 'red') +
      tag('flat', 150, 70, 290, f('Weeks 8–12: only {0}% → {1}%', EN_RET[8], EN_RET[12]), 'green') +
      card('van', 20, 40, 420, hd('Vanity metrics') + li('Downloads, sign-ups, total minutes in the app.') + li('Easy to grow with ads; say little about health.'), 'gray') +
      card('val', 20, 190, 420, hd('Value metrics') + li('Outcomes: sleep quality, blood pressure, HbA1c, sick days.') + li('Engagement that the programme needs to work.'), 'green') +
      card('dose', 20, 40, 420, hd('The “dose” of a programme') + li('Hoshi’s sleep programme needs <b>3 sessions a week for 6 weeks</b>.') +
        li('Measure the share of users who reach that dose, not daily opens.') + li('More use is not always better: endless checking can raise anxiety.'), 'purple') +
      tag('dt', 20, 230, 420, f('{0} of {1} onboarded users reached the dose ({2}%)', num(EN_DOSE), num(EN_F[1][1]), EN_DPCT), 'purple') +
      side() + moral('Engagement explains outcomes; it does not replace them'),
    steps: [
      { line: enAt('# The funnel (Hoshi Sleep, fictional cohort)', '- 10,000 downloads', '- 4,000 finish onboarding (40%)'), say: f('Of {0} downloads, only <b>{1}%</b> finish onboarding. The first screen already loses most people.', num(EN_F[0][1]), EN_PCT[1]), run: function (a) {
        say(a, 'Onboarding', ['Long sign-up forms and consent screens lose people.', 'Ask only what the first session needs.', 'Health apps must still explain data use clearly.']);
        paint(a, EN_ALL, enFun(2).concat(['side']));
      }, wait: 3800 },
      { line: enAt('- 1,600 still active in week 4 (16%)', '- 700 active at day 90 (7%)'), say: f('By week 4, <b>{0}%</b> of downloads are still active; by day 90, only <b>{1}%</b>.', EN_PCT[2], EN_PCT[3]), run: function (a) {
        say(a, 'Typical for health apps', ['Many apps lose most users within a month.', 'Health change needs weeks or months: the leak hurts outcomes too.']);
        paint(a, EN_ALL, enFun(4).concat(['side']));
        a.flash($('fb3'));
      }, wait: 3800 },
      { line: enAt('# Common metrics', '- Activation: finished onboarding ÷ downloads', '- Retention: active on day N ÷ started'), say: 'Two standard measures: <b>activation</b> (did they start properly?) and <b>retention</b> (are they still here on day N?).', run: function (a) {
        say(a, 'Define them once', [f('Activation = {0} ÷ {1} = {2}%.', num(EN_F[1][1]), num(EN_F[0][1]), EN_PCT[1]), 'Retention: say what “active” means (opened? finished a session?).', 'Changing the definition later makes trends meaningless.']);
        paint(a, EN_ALL, enFun(4).concat(['side']));
      }, wait: 4000 },
      { line: enAt('- DAU/MAU: 500 daily ÷ 2,000 monthly users = 25%'), say: f('<b>DAU/MAU</b> shows stickiness: {0} daily users out of {1} monthly is <b>{2}%</b>.', EN_DAU, num(EN_MAU), EN_STICK), run: function (a) {
        say(a, 'DAU/MAU', ['Daily active ÷ monthly active users.', 'Useful for daily-habit apps (sleep, diet).', 'Meaningless for a weekly programme or a monthly blood test.']);
        paint(a, EN_ALL, enFun(4).concat(['stick', 'side']));
      }, wait: 3800 },
      { line: enAt('# A cohort curve', '- Most people leave in the first two weeks'), say: f('A <b>cohort curve</b> follows one group over time. Retention falls from 100% to <b>{0}%</b> in just two weeks.', EN_RET[2]), run: function (a) {
        say(a, 'Read a cohort', ['A cohort = users who started in the same week or month.', 'Compare cohorts to see if a change helped.', 'The steep part shows where to fix onboarding and the first week.']);
        paint(a, EN_ALL, enCurve(a, 'drop').concat(['drop', 'side']));
      }, wait: 4000 },
      { line: enAt('- Then the curve flattens: those left are the real users'), say: f('Then the curve <b>flattens</b>: from week 8 to week 12 it only drops from {0}% to {1}%. These are your real users.', EN_RET[8], EN_RET[12]), run: function (a) {
        say(a, 'The flat part', ['Its height is the best sign of real value.', 'Raise it with reminders that help, human coaching, or a care team.', 'Learn from these users what keeps them.']);
        paint(a, EN_ALL, enCurve(a, 'flat').concat(['flat', 'side']));
      }, wait: 4000 },
      { line: enAt('# Vanity or value?', '- Downloads and minutes look good in a deck', '- Payers want outcomes: sleep, blood pressure, sick days'), say: '<b>Vanity metrics</b> look good on slides. Payers ask for <b>value</b>: did health or costs change?', run: function (a) {
        say(a, 'What each audience asks', ['Investors: growth and retention.', 'Employers and insurers: outcomes and cost.', 'Clinicians: safety and clinical results.']);
        paint(a, EN_ALL, ['van', 'val', 'side']);
      }, wait: 4000 },
      { line: enAt('# Engagement is a means', '- The programme needs 3 sessions a week for 6 weeks', '- 1,000 of 4,000 reached that dose (25%)'), say: f('Define the <b>dose</b> the programme needs and measure who reaches it: here {0}% of onboarded users.', EN_DPCT), run: function (a) {
        say(a, 'A trap', ['People who reach the dose may simply be more motivated.', 'So “users who finished did better” does not prove the app works.', 'A fair test needs a comparison group, ideally randomised.']);
        paint(a, EN_ALL, ['dose', 'dt', 'side']);
      }, wait: 4200 },
      { line: enAt('# Takeaway', 'Measure engagement to explain outcomes, not to replace them'), say: 'Track the funnel and retention to improve the product, but report <b>outcomes</b> to the people who pay.', run: function (a) {
        say(a, 'A good dashboard', ['Funnel and cohort curves for the product team.', 'Dose reached, per programme.', 'Outcomes and costs for payers, with a comparison group.']);
        paint(a, EN_ALL, enCurve(a, '').concat(['side', 'moral']));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dh-erx': {
      facts: [['e-Prescription', 'A prescription issued and signed as data in a central service'],
        ['Access key', 'An ID card or a code that lets the chosen pharmacy open the prescription'],
        ['Dispensing record', 'What the pharmacy actually gave, sent back to the service'],
        ['Duplicate / interaction check', 'An alert when two prescriptions overlap or clash'],
        ['Cold chain', 'Keeping a medicine cold from pharmacy to patient']],
      pitfalls: ['Expecting full safety checks while only some clinics and pharmacies are connected.',
        'Alerts that fire on every small overlap, so pharmacists learn to click past them.',
        'Forgetting the pharmacist’s explanation in a delivery service: it is still required.'],
      uses: ['Planning a clinic’s switch from paper to electronic prescriptions.',
        'Designing the pharmacy step of an online consultation service.'],
      interview: [{ q: 'What does a central e-prescription service add beyond speed?', a: 'All prescriptions and dispensing records meet in one place, so a doctor or pharmacist can see recent medicines from other clinics and get duplicate and interaction alerts before dispensing. It also removes retyping errors and lets the patient choose any connected pharmacy. The value grows as more clinics and pharmacies join.' }]
    },
    'dh-rpm': {
      facts: [['RPM', 'Remote patient monitoring: home readings reviewed by a care team'],
        ['Rules engine', 'Software that compares readings with per-patient thresholds and raises alerts'],
        ['Alert fatigue', 'Staff ignore alerts because too many are false or minor'],
        ['Adherence', 'Whether the patient actually measures as planned'],
        ['Gateway', 'A phone or cellular hub that forwards device readings to the cloud']],
      pitfalls: ['Buying devices without funding the nurse time to review alerts.',
        'Copying every reading into the EHR, burying the record.',
        'Ignoring patients who stop sending data: silence can mean a broken device or a sicker patient.',
        'Using consumer-grade readings for decisions that need validated accuracy.'],
      uses: ['Heart failure, hypertension, diabetes and COPD programmes after discharge.',
        'Designing the data flow and staffing model for a hospital’s home-monitoring service.'],
      interview: [{ q: 'An RPM programme has 60 alerts a month and only 15 need action. What would you do?', a: 'Review the 45 non-actionable alerts by cause: a bad threshold, a device error, a known patient pattern. Tune thresholds per patient with the doctor, add checks for implausible readings, and keep a no-data rule. Track the share of actionable alerts and missed events monthly so tuning does not hide real problems.' }]
    },
    'dh-engagement': {
      facts: [['Activation', 'Share of new users who complete onboarding or a first key action'],
        ['Retention (day N)', 'Share of a cohort still active N days after starting'],
        ['DAU/MAU', 'Daily ÷ monthly active users: a stickiness ratio for daily-habit apps'],
        ['Cohort', 'Users who started in the same period, followed over time'],
        ['Dose', 'The amount of use a programme needs to have its effect']],
      pitfalls: ['Reporting downloads and minutes to a payer who asked about outcomes.',
        'Changing the definition of “active” and comparing old and new numbers.',
        'Claiming the app works because users who finished did better (selection bias).',
        'Pushing engagement for its own sake, with notifications that annoy or worry users.'],
      uses: ['Building a product dashboard for a health app team.',
        'Preparing a renewal report for an employer or insurer client.'],
      interview: [{ q: 'Why is “users who completed the programme improved more” weak evidence?', a: 'People who complete are often more motivated, healthier or better supported to begin with, so they might have improved anyway. You need a fair comparison, ideally a randomised control group, and you should analyse everyone who was offered the programme, not only those who completed it.' }]
    }
  });
})();
