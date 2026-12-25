/* Digital Health & Telemedicine track: Real-world lessons (level 'pro'): a client project bringing online
 * follow-ups to a clinic group, the Japan market, and an outage incident with its postmortem.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: shared classes in core.css (tdigitalhea-*); ids tdigitalhea-r-*. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var C = 'tdigitalhea-', P = C + 'r-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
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
  var bar = function (k, x, y, w, h, t, tn, out) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: C + 'bar ' + tn + (out ? ' ' + C + 'out' : ' ' + C + 'mid') + ' hidden' }); };
  var lab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: C + 'blab hidden' }); };
  var tag = function (k, x, y, w, t, tn) { return I($(k), x, y, t, { w: w, cls: C + 'tag ' + tn + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: C + 'cap hidden' }); };
  var card = function (k, x, y, w, html, tn) { return I($(k), x, y, html, { w: w, cls: 'card ' + tn + ' ' + C + 'card hidden' }); };
  var side = function () { return I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + C + 'side hidden' }); };
  var moral = function (t) { return I($('moral'), 20, 396, '<span>' + t + '</span>', { w: 760, cls: 'moral ' + C + 'moral hidden' }); };
  var say = function (a, title, items) { a.text($('side'), hd(title) + items.map(li).join('')); };

  var S = [];

  /* ======================= 10. Client project: online follow-ups for a clinic group ======================= */
  var pjCode = [
    '# The brief',
    '- Hikari Clinics (fictional): 8 clinics, 40 doctors',
    '- Goal: online follow-ups for stable chronic patients',
    '- The board wants results within 6 months',
    '',
    '# Discovery',
    '- 9,000 chronic patients visit every month',
    '- 30% live more than 30 minutes away',
    '- Target: 1,500 online follow-ups a month',
    '',
    '# Build or buy',
    '- Buy the video platform; build the link to the clinic records',
    '',
    '# Phased rollout',
    '- Pilot: 2 clinics for 8 weeks, then a go/no-go review',
    '- Then 3 clinics, then the last 3',
    '',
    '# Pilot results',
    '- 600 online visits booked; 552 held (92%)',
    '- No-shows: 8% online vs 15% in person',
    '- Doctor time: the same; patient time: 95 minutes saved',
    '',
    '# What made it work',
    '- Front-desk staff explained, booked and tested calls',
    '- Older patients: a test call first, family welcome',
    '',
    '# Takeaway',
    'Start small, measure, and train the people around the doctor'
  ];
  var pjAt = finder('dh-pro-clinic', pjCode);
  var PJ_PTS = 9000, PJ_FAR_PCT = 30, PJ_FAR = PJ_PTS * PJ_FAR_PCT / 100, PJ_TARGET = 1500, PJ_SQ = 30, PJ_PER = PJ_PTS / PJ_SQ;
  var PJ_SQ_FAR = PJ_FAR / PJ_PER, PJ_SQ_T = PJ_TARGET / PJ_PER;
  /* phases: [label, clinics, start week, end week, tone] */
  var PJ_PH = [['Pilot', 2, 0, 8, 'blue'], ['Wave 1', 3, 10, 17, 'green'], ['Wave 2', 3, 17, 24, 'purple']];
  var PJ_WK = 12;
  var PJ_BOOK = 600, PJ_HELD = 552, PJ_HPCT = 100 * PJ_HELD / PJ_BOOK, PJ_NS_ON = 8, PJ_NS_IN = 15, PJ_SAVED = 95;
  if (PJ_FAR !== 2700 || PJ_PER !== 300 || PJ_SQ_FAR !== 9 || PJ_SQ_T !== 5 || sum(PJ_PH.map(function (p) { return p[1]; })) !== 8 ||
    PJ_PH[2][3] > 26 || PJ_HPCT !== 92) throw new Error('dh-pro-clinic: data drifted');
  var PJ_SQS = ['sqh'].concat(keys('sq', PJ_SQ));
  var PJ_RM = ['rh', 'rgo'].concat(keys('rl', 3), keys('rb', 3), keys('rw', 4));
  var PJ_RS = ['xh', 'xl0', 'xl1', 'xb0', 'xb1'];
  var PJ_NS = ['nh', 'nl0', 'nl1', 'nb0', 'nb1', 'nt'];
  var PJ_ALL = PJ_SQS.concat(PJ_RM, PJ_RS, PJ_NS, ['brief', 'sqt0', 'sqt1', 'buy', 'build', 'l0', 'l1', 'side', 'moral']);
  var pjSq = function (a, far, tgt) {
    range(PJ_SQ).forEach(function (k) { tone(a, 'sq' + k, tgt && k < PJ_SQ_T ? 'green' : far && k < PJ_SQ_FAR ? 'amber' : 'gray'); });
  };
  S.push({
    level: 'pro', id: 'dh-pro-clinic', title: 'Client Project: Online Follow-ups for a Clinic Group', pillar: 'Project', file: 'project.md',
    tag: 'A clinic group adds online follow-ups: <b>size the need, pilot small, measure</b>, then roll out with the staff on board.',
    code: pjCode.join('\n'),
    html: card('brief', 20, 50, 420, hd('Hikari Clinics (fictional) · the brief') +
        li('<b>8 clinics</b>, 40 doctors, mostly chronic care: blood pressure, diabetes.') +
        li('Goal: online <b>follow-ups</b> for stable patients.') +
        li('The board wants results within <b>6 months</b>.'), 'blue') +
      cap('sqh', 20, 40, 420, f('{0} chronic patients a month · one square = {1}', num(PJ_PTS), PJ_PER)) +
      range(PJ_SQ).map(function (k) { return I($('sq' + k), 20 + (k % 10) * 42, 76 + Math.floor(k / 10) * 42, '', { w: 36, h: 36, cls: C + 'sq gray hidden' }); }).join('') +
      tag('sqt0', 20, 214, 420, f('{0}% live over 30 minutes away: {1} patients', PJ_FAR_PCT, num(PJ_FAR)), 'amber') +
      tag('sqt1', 20, 258, 420, f('Target: {0} online follow-ups a month', num(PJ_TARGET)), 'green') +
      card('buy', 20, 60, 200, hd('Buy') + li('Video platform') + li('Security, uptime, support') + li('Proven, fast to start'), 'green') +
      card('build', 240, 60, 200, hd('Build') + li('Link to clinic records') + li('Booking rules per clinic') + li('What makes Hikari different'), 'purple') +
      cap('rh', 20, 40, 420, 'Rollout plan · weeks') +
      PJ_PH.map(function (p, k) {
        return lab('rl' + k, 20, 80 + k * 50, 110, 36, p[0]) +
          bar('rb' + k, 140 + p[2] * PJ_WK, 80 + k * 50, (p[3] - p[2]) * PJ_WK, 36, f('{0} clinics', p[1]), p[4]);
      }).join('') +
      [0, 8, 16, 24].map(function (w, k) { return I($('rw' + k), 140 + w * PJ_WK - 20, 236, f('wk {0}', w), { w: 40, cls: C + 'xl hidden' }); }).join('') +
      tag('rgo', 140, 270, 300, 'Week 8: go / no-go review', 'amber') +
      cap('xh', 20, 40, 420, 'Pilot · 2 clinics · 8 weeks') +
      lab('xl0', 20, 74, 110, 36, 'Booked') + bar('xb0', 140, 74, PJ_BOOK / 2, 36, num(PJ_BOOK), 'gray') +
      lab('xl1', 20, 118, 110, 36, 'Held') + bar('xb1', 140, 118, PJ_HELD / 2, 36, f('{0} ({1}%)', PJ_HELD, PJ_HPCT), 'green') +
      cap('nh', 20, 180, 420, 'No-show rate') +
      lab('nl0', 20, 212, 110, 36, 'Online') + bar('nb0', 140, 212, PJ_NS_ON * 16, 36, f('{0}%', PJ_NS_ON), 'green', true) +
      lab('nl1', 20, 256, 110, 36, 'In person') + bar('nb1', 140, 256, PJ_NS_IN * 16, 36, f('{0}%', PJ_NS_IN), 'red', true) +
      tag('nt', 20, 314, 420, f('Doctor time the same · patient time −{0} minutes a visit', PJ_SAVED), 'blue') +
      card('l0', 20, 60, 200, hd('Front desk') + li('Explained the service at check-in') + li('Booked the next visit online') + li('Ran a 2-minute test call'), 'amber') +
      card('l1', 240, 60, 200, hd('Older patients') + li('Test call before the first visit') + li('A family member may join') + li('Phone help line, not only chat'), 'amber') +
      side() + moral('Start small, measure, and train the people around the doctor'),
    steps: [
      { line: pjAt('# The brief', '- Hikari Clinics (fictional): 8 clinics, 40 doctors', '- Goal: online follow-ups for stable chronic patients', '- The board wants results within 6 months'), say: 'The client: <b>Hikari Clinics</b>, 8 clinics. They want online follow-ups for stable chronic patients, with results in 6 months.', run: function (a) {
        say(a, 'First questions', ['Which patients, and which visits?', 'What does “results” mean to the board?', 'Who will run it day to day?']);
        paint(a, PJ_ALL, ['brief', 'side']);
      }, wait: 3800 },
      { line: pjAt('# Discovery', '- 9,000 chronic patients visit every month', '- 30% live more than 30 minutes away'), say: f('Discovery: {0} chronic patients visit each month, and <b>{1}%</b> live more than 30 minutes away.', num(PJ_PTS), PJ_FAR_PCT), run: function (a) {
        say(a, 'Size the need', ['Data from the booking system, not guesses.', 'Far-away patients gain the most from online visits.', 'Interview a few patients and doctors too.']);
        pjSq(a, true, false);
        paint(a, PJ_ALL, PJ_SQS.concat(['sqt0', 'side']));
      }, wait: 4000 },
      { line: pjAt('- Target: 1,500 online follow-ups a month'), say: f('The team sets a target of <b>{0} online follow-ups</b> a month: about half of the far-away group.', num(PJ_TARGET)), run: function (a) {
        say(a, 'A target the board can check', ['Specific: follow-ups, not first visits.', 'Doctors agree which patients qualify.', 'Measured every month from day one.']);
        pjSq(a, true, true);
        paint(a, PJ_ALL, PJ_SQS.concat(['sqt0', 'sqt1', 'side']));
      }, wait: 4000 },
      { line: pjAt('# Build or buy', '- Buy the video platform; build the link to the clinic records'), say: '<b>Buy</b> what is common (the video platform); <b>build</b> only what makes Hikari different: the link to its records and booking rules.', run: function (a) {
        say(a, 'Vendor checks', ['Security and privacy under Japanese rules.', 'Japanese UI and support for patients.', 'Uptime promise and an exit plan for the data.']);
        paint(a, PJ_ALL, ['buy', 'build', 'side']);
      }, wait: 4000 },
      { line: pjAt('# Phased rollout', '- Pilot: 2 clinics for 8 weeks, then a go/no-go review', '- Then 3 clinics, then the last 3'), say: 'Roll out in <b>phases</b>: a pilot in 2 clinics, a go/no-go review, then two waves of 3 clinics.', run: function (a) {
        say(a, 'Why phases', ['Problems show up in 2 clinics, not 8.', 'Pilot staff train the next waves.', f('All {0} clinics live by week {1}, inside 6 months.', 8, PJ_PH[2][3])]);
        paint(a, PJ_ALL, PJ_RM.concat(['side']));
      }, wait: 4200 },
      { line: pjAt('# Pilot results', '- 600 online visits booked; 552 held (92%)'), say: f('Pilot: <b>{0}</b> online visits booked and <b>{1}</b> held ({2}%).', PJ_BOOK, PJ_HELD, PJ_HPCT), run: function (a) {
        say(a, 'Read the gaps', [f('{0} visits did not happen: why?', PJ_BOOK - PJ_HELD), 'Connection problems, a patient who forgot, a switch to in person.', 'Each cause gets an owner and a fix.']);
        paint(a, PJ_ALL, PJ_RS.concat(['side']));
      }, wait: 4000 },
      { line: pjAt('- No-shows: 8% online vs 15% in person', '- Doctor time: the same; patient time: 95 minutes saved'), say: f('No-shows fall from <b>{0}%</b> to <b>{1}%</b>, and each patient saves about {2} minutes. Doctors spend the same time.', PJ_NS_IN, PJ_NS_ON, PJ_SAVED), run: function (a) {
        say(a, 'The go decision', ['Fewer empty slots: more patients seen.', 'Patients are happier; doctors are not slower.', 'The board approves wave 1.']);
        paint(a, PJ_ALL, PJ_RS.concat(PJ_NS, ['side']));
      }, wait: 4200 },
      { line: pjAt('# What made it work', '- Front-desk staff explained, booked and tested calls', '- Older patients: a test call first, family welcome'), say: 'What made it work was <b>people</b>: front-desk staff who explained and booked, and extra help for older patients.', run: function (a) {
        say(a, 'Change management', ['Train front desk and nurses, not only doctors.', 'Give staff a script and a 2-minute test call.', 'Celebrate early wins in each clinic.']);
        paint(a, PJ_ALL, ['l0', 'l1', 'side']);
      }, wait: 4200 },
      { line: pjAt('# Takeaway', 'Start small, measure, and train the people around the doctor'), say: 'Start small, measure from day one, and invest in the <b>people around the doctor</b>.', run: function (a) {
        say(a, 'Your project checklist', ['A target the client can check.', 'Buy common parts, build what is unique.', 'Pilot, review, then scale in waves.']);
        paint(a, PJ_ALL, PJ_RM.concat(['side', 'moral']));
      }, wait: 4000 }
    ]
  });

  /* ======================= 11. The Japan market ======================= */
  var jpCode = [
    '# The setting',
    '- About 3 in 10 people are 65 or older',
    '- Public health insurance covers everyone',
    '- Patients usually pay 10–30% at the counter',
    '- Doctors are uneven: rural areas and islands have fewer',
    '',
    '# Building blocks in place',
    '- The My Number card works as the health insurance card',
    '- Online consultations follow a national guideline',
    '- Electronic prescriptions started in 2023',
    '- Pharmacists can explain medicines online',
    '',
    '# Who pays',
    '- Covered care: prices set by the national fee schedule',
    '- Employer health insurance societies fund prevention',
    '- Some prescription apps are covered by insurance',
    '',
    '# Entering as a new company',
    '- Japanese UI, support and documents',
    '- Follow APPI and the security guidelines for medical data',
    '- Partner with clinics, pharmacies or insurers',
    '',
    '# Takeaway',
    'In Japan, design for older users and for the insurance system'
  ];
  var jpAt = finder('dh-pro-japan', jpCode);
  var JP_OLD = 3, JP_PP = 10, JP_BILL = 10000;
  /* co-payment rows: [who, patient %] */
  var JP_CO = [['Working-age adult', 30], ['Many aged 75+', 10]];
  var JP_PX = 300 / JP_BILL;
  var JP_PAY = JP_CO.map(function (r) { return JP_BILL * r[1] / 100; });
  if (JP_PAY.join(',') !== '3000,1000' || JP_OLD / JP_PP !== 0.3) throw new Error('dh-pro-japan: data drifted');
  var JP_PEOPLE = ['ph'].concat(keys('pp', JP_PP), ['pt']);
  var JP_COS = ['ch', 'ct']; JP_CO.forEach(function (r, i) { JP_COS.push('cl' + i, 'cp' + i, 'ci' + i); });
  var JP_KS = keys('k', 4);
  var JP_ALL = JP_PEOPLE.concat(JP_COS, JP_KS, ['city', 'rural', 'y0', 'y1', 'y2', 'fit', 'side', 'moral']);
  var JP_W = keys('w', 3);
  S.push({
    level: 'pro', id: 'dh-pro-japan', title: 'The Japan Market: Ageing, Insurance and Online Care', pillar: 'Japan', file: 'japan.md',
    tag: 'Japan has an <b>ageing population</b>, insurance for everyone, and the digital building blocks for online care now in place.',
    code: jpCode.join('\n'),
    html: svg(range(3).map(function (k) { var x = 20 + k * 106 + 98; return wire($('w' + k), 'M ' + x + ' 120 L ' + (x + 6) + ' 120', {}); }).join('')) +
      cap('ph', 20, 40, 420, 'Japan’s population, in tens') +
      range(JP_PP).map(function (k) { return I($('pp' + k), 20 + k * 42, 80, '', { w: 36, h: 56, cls: C + 'sq gray hidden' }); }).join('') +
      tag('pt', 20, 160, 420, f('About {0} in {1} are 65 or older', JP_OLD, JP_PP), 'amber') +
      cap('ch', 20, 40, 420, f('A {0} covered visit: who pays?', yen(JP_BILL))) +
      JP_CO.map(function (r, i) {
        var y = 96 + i * 80, wp = Math.round(JP_PAY[i] * JP_PX);
        return cap('cl' + i, 20, y - 24, 420, r[0]) +
          bar('cp' + i, 20, y, wp, 40, f('{0}%', r[1]), 'amber') +
          bar('ci' + i, 20 + wp, y, 300 - wp, 40, f('insurance {0}', yen(JP_BILL - JP_PAY[i])), 'blue');
      }).join('') +
      tag('ct', 20, 260, 420, 'The rest comes from insurance premiums and taxes', 'gray') +
      node('city', 20, 70, 200, 110, 'City', 'many clinics within walking distance', 'blue') +
      node('rural', 240, 70, 200, 110, 'Rural areas & islands', 'long trips, fewer doctors, older patients', 'amber') +
      [['My Number card', 'ID & insurance check', 'blue'], ['Online consult', 'national guideline', 'green'],
        ['e-Prescription', 'since 2023', 'purple'], ['Pharmacist online', 'then delivery', 'amber']].map(function (b, k) {
        return node('k' + k, 20 + k * 106, 80, 98, 80, b[0], b[1], b[2]);
      }).join('') +
      node('y0', 20, 60, 130, 120, 'Public insurance', 'prices set by the national fee schedule', 'blue') +
      node('y1', 165, 60, 130, 120, 'Health insurance societies', 'pay for prevention and check-ups', 'green') +
      node('y2', 310, 60, 130, 120, 'Prescription apps', 'some covered by insurance', 'purple') +
      card('fit', 20, 50, 420, hd('Checklist for a new entrant') +
        li('<b>Japanese</b> screens, support line and documents; large text options.') +
        li('Follow <b>APPI</b> and the security guidelines for medical information.') +
        li('Fit the <b>workflow</b> of clinics and pharmacies; partner early.') +
        li('Plan for <b>older users</b>: phone help, family access.'), 'purple') +
      side() + moral('Design for older users and for the insurance system'),
    steps: [
      { line: jpAt('# The setting', '- About 3 in 10 people are 65 or older'), say: f('Japan is one of the oldest societies in the world: about <b>{0} in {1}</b> people are 65 or older.', JP_OLD, JP_PP), run: function (a) {
        say(a, 'What ageing means', ['More chronic disease, more regular visits.', 'More patients who find travel hard.', 'Fewer working-age staff in care.']);
        range(JP_PP).forEach(function (k) { tone(a, 'pp' + k, k < JP_OLD ? 'amber' : 'gray'); });
        paint(a, JP_ALL, JP_PEOPLE.concat(['side'])); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('- Public health insurance covers everyone', '- Patients usually pay 10–30% at the counter'), say: 'Public insurance covers everyone. At the counter, a working-age adult pays <b>30%</b>; many people aged 75 and over pay <b>10%</b>.', run: function (a) {
        say(a, 'Why it matters for products', ['Patients expect covered care to cost little.', 'Self-pay services must offer clear extra value.', 'The share depends on age and income.']);
        paint(a, JP_ALL, JP_COS.concat(['side'])); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('- Doctors are uneven: rural areas and islands have fewer'), say: 'Doctors are <b>unevenly spread</b>: in rural areas and on islands, a visit can mean a long trip.', run: function (a) {
        say(a, 'Where online care helps most', ['Follow-ups for stable chronic patients far from a clinic.', 'Specialist advice to a local doctor.', 'Fewer trips in winter or bad weather.']);
        paint(a, JP_ALL, ['city', 'rural', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# Building blocks in place', '- The My Number card works as the health insurance card', '- Online consultations follow a national guideline'), say: 'The building blocks are in place: the <b>My Number card</b> works as the insurance card, and online consultations follow a <b>national guideline</b>.', run: function (a) {
        say(a, 'Identity and practice', ['The card lets a clinic check insurance online.', 'With consent, past medicines and check-ups can be shared.', 'The guideline sets how online consultations are done.']);
        paint(a, JP_ALL, ['k0', 'k1', 'side']); wires(a, JP_W, ['w0']);
      }, wait: 4200 },
      { line: jpAt('- Electronic prescriptions started in 2023', '- Pharmacists can explain medicines online'), say: '<b>Electronic prescriptions</b> started in 2023, and pharmacists can explain medicines online. The chain can now run end to end.', run: function (a) {
        say(a, 'The full online chain', ['Check ID → consult → e-prescription → pharmacist → delivery.', 'Not every clinic and pharmacy is connected yet.', 'Design a paper fallback where needed.']);
        paint(a, JP_ALL, JP_KS.concat(['side'])); wires(a, JP_W, JP_W);
        range(3).forEach(function (k) { a.later(k * 380, function () { a.send($('k' + k), $('k' + (k + 1)), '▪'); }); });
      }, wait: 4400 },
      { line: jpAt('# Who pays', '- Covered care: prices set by the national fee schedule'), say: 'For covered care, prices come from the <b>national fee schedule</b>, revised every two years. Business cases follow its rules.', run: function (a) {
        say(a, 'The fee schedule (診療報酬)', ['Sets what clinics are paid for each service.', 'Online consultation has its own fee items.', 'A revision can change a business case overnight.']);
        paint(a, JP_ALL, ['y0', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('- Employer health insurance societies fund prevention', '- Some prescription apps are covered by insurance'), say: 'Other payers: <b>health insurance societies</b> fund prevention for members, and some <b>prescription apps</b> are covered by insurance.', run: function (a) {
        say(a, 'B2B2C in Japan', ['Societies (健康保険組合) run check-ups and health programmes.', 'They buy apps that help members after a check-up.', 'Prescription apps need approval under the medical device law first.']);
        paint(a, JP_ALL, ['y0', 'y1', 'y2', 'side']); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('# Entering as a new company', '- Japanese UI, support and documents', '- Follow APPI and the security guidelines for medical data', '- Partner with clinics, pharmacies or insurers'), say: 'A new company needs <b>Japanese</b> service, strict data handling, and <b>partners</b> already trusted by patients.', run: function (a) {
        say(a, 'Common mistakes', ['Translating the app but not the support.', 'Assuming a foreign approval works in Japan.', 'Selling to doctors without fitting clinic workflow.']);
        paint(a, JP_ALL, ['fit', 'side']); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('# Takeaway', 'In Japan, design for older users and for the insurance system'), say: 'In Japan, design for <b>older users</b> and for the <b>insurance system</b>, and use the building blocks already in place.', run: function (a) {
        say(a, 'Remember', ['About 3 in 10 people are 65 or older.', 'Covered care follows the fee schedule.', 'My Number card, e-prescriptions and online pharmacists are ready to use.']);
        paint(a, JP_ALL, JP_KS.concat(['side', 'moral'])); wires(a, JP_W, JP_W);
      }, wait: 4000 }
    ]
  });

  /* ======================= 12. Incident: the video service goes down ======================= */
  var icCode = [
    '# Monday 09:10 at Hikari Clinics (fictional)',
    '- Video calls fail to connect in all 8 clinics',
    '- 64 online visits are booked before noon',
    '',
    '# The first 15 minutes',
    '- Declare an incident; one person leads',
    '- Clinics switch to the fallback: call each patient',
    '',
    '# Find the cause',
    '- The video platform works; logins fail',
    '- A security certificate expired at midnight',
    '',
    '# Recovery',
    '- 10:05 a new certificate is installed; calls work',
    '- 64 visits: 38 rebooked, 18 came in, 8 joined late',
    '',
    '# Patients first',
    '- 6 rebooked patients had under a week of medicine',
    '- A doctor called each of them the same day',
    '',
    '# Blameless postmortem',
    '- Why did it expire unseen? No owner, no alert',
    '- Fix: a certificate list, alerts 30 days ahead',
    '',
    '# Takeaway',
    'Plan a fallback for care, not only for the system'
  ];
  var icAt = finder('dh-pro-incident', icCode);
  /* events: [minutes after 09:00, label] */
  var IC_EV = [[10, '09:10 calls fail'], [18, '09:18 incident'], [25, '09:25 fallback'], [50, '09:50 cause'], [65, '10:05 fixed']];
  var IC_CL = 8, IC_VIS = 64;
  /* outcomes: [label, visits, tone] */
  var IC_OUT = [['rebooked', 38, 'blue'], ['came in', 18, 'green'], ['joined late', 8, 'amber']];
  var IC_LOW = 6, IC_DOWN = IC_EV[4][0] - IC_EV[0][0];
  if (sum(IC_OUT.map(function (o) { return o[1]; })) !== IC_VIS || IC_DOWN !== 55 || IC_LOW > IC_OUT[0][1]) throw new Error('dh-pro-incident: data drifted');
  var icX = function (m) { return 40 + (m - IC_EV[0][0]) * 6.5; };
  var IC_OPX = 6;
  var IC_TL = ['tline'].concat(keys('e', 5), keys('t', 5));
  var IC_CLS = ['chd'].concat(keys('c', IC_CL), ['cnt']);
  var IC_OB = ['oh'].concat(keys('o', 3), keys('ol', 3));
  var IC_Q = keys('q', 4);
  var IC_ALL = IC_TL.concat(IC_CLS, IC_OB, IC_Q, ['role', 'a0', 'a1', 'a2', 'safe', 'fix', 'side', 'moral']);
  var IC_W = ['wa0', 'wa1', 'wq0', 'wq1', 'wq2'];
  var icTl = function (n) { return ['tline'].concat(keys('e', n), keys('t', n)); };
  var icCl = function (a, t) { range(IC_CL).forEach(function (k) { tone(a, 'c' + k, t); }); return IC_CLS.slice(); };
  S.push({
    level: 'pro', id: 'dh-pro-incident', title: 'Incident: The Video Service Goes Down on Monday', pillar: 'Operations', file: 'incident.md',
    tag: 'When online visits fail, the first job is <b>care for the patients</b>; then fix the system and learn without blame.',
    code: icCode.join('\n'),
    html: svg(wire($('wa0'), 'M 150 230 L 163 230', {}) + wire($('wa1'), 'M 295 230 L 308 230', {}) +
        wire($('wq0'), 'M 230 106 L 230 116', {}) + wire($('wq1'), 'M 230 182 L 230 192', {}) + wire($('wq2'), 'M 230 258 L 230 268', {})) +
      I($('tline'), 40, 76, '', { w: Math.round(icX(IC_EV[4][0]) - 40) + 14, h: 6, cls: C + 'bar red hidden' }) +
      IC_EV.map(function (e, k) {
        var x = icX(e[0]), lx = Math.max(20, Math.min(344, Math.round(x) - 44));
        return I($('e' + k), Math.round(x), 72, '', { w: 14, h: 14, cls: C + 'dot ' + (k === 4 ? 'green' : 'red') + ' hidden' }) +
          I($('t' + k), lx, [96, 40, 116, 40, 96][k], e[1], { w: 96, cls: C + 'xl hidden' });
      }).join('') +
      cap('chd', 20, 136, 420, 'Hikari’s 8 clinics') +
      range(IC_CL).map(function (k) { return I($('c' + k), 20 + k * 52, 162, String(k + 1), { w: 46, h: 46, cls: C + 'sq red hidden' }); }).join('') +
      tag('cnt', 20, 224, 420, f('{0} online visits booked before noon', IC_VIS), 'red') +
      card('role', 20, 150, 420, hd('Incident roles') + li('<b>Lead</b>: decides, keeps time.') + li('<b>Comms</b>: clinics, patients, the board.') + li('<b>Fixer</b>: finds the cause, with the vendor.'), 'purple') +
      node('a0', 20, 196, 130, 70, 'Video platform', 'working', 'green') +
      node('a1', 165, 196, 130, 70, 'Login service', 'rejects every login', 'red') +
      node('a2', 310, 196, 130, 70, 'Certificate', 'expired at 00:00', 'red') +
      cap('oh', 20, 40, 420, f('What happened to the {0} visits', IC_VIS)) +
      (function () {
        var x = 20;
        return IC_OUT.map(function (o, k) {
          var h = bar('o' + k, x, 76, o[1] * IC_OPX, 48, String(o[1]), o[2]) +
            tag('ol' + k, 20 + k * 142, 140, 134, f('{0} {1}', o[1], o[0]), o[2]);
          x += o[1] * IC_OPX; return h;
        }).join('');
      })() +
      card('safe', 20, 200, 420, hd('Patients first') + li(f('<b>{0}</b> rebooked patients had under a week of medicine.', IC_LOW)) + li('A doctor called each of them the same day.'), 'green') +
      node('q0', 100, 40, 260, 66, 'Why did logins fail?', 'the certificate expired', 'red') +
      node('q1', 100, 116, 260, 66, 'Why was it not renewed?', 'nobody owned it', 'amber') +
      node('q2', 100, 192, 260, 66, 'Why no warning?', 'no expiry alert, no list', 'amber') +
      node('q3', 100, 268, 260, 66, 'Fix the system', 'not the person', 'green') +
      card('fix', 20, 50, 420, hd('Actions, each with an owner and a date') +
        li('A list of every certificate, with an owner.') + li('Alerts <b>30 days</b> before expiry, again at 7 days.') +
        li('A monthly test of the fallback in one clinic.') + li('Patient message templates, ready to send.'), 'blue') +
      side() + moral('Plan a fallback for care, not only for the system'),
    steps: [
      { line: icAt('# Monday 09:10 at Hikari Clinics (fictional)', '- Video calls fail to connect in all 8 clinics', '- 64 online visits are booked before noon'), say: f('Monday, 09:10: video calls fail in <b>all {0} clinics</b>, with {1} online visits booked before noon.', IC_CL, IC_VIS), run: function (a) {
        say(a, 'First signals', ['Doctors call the help desk one after another.', 'Patients wait in a virtual room that never opens.', 'Every minute adds to the queue.']);
        paint(a, IC_ALL, icTl(1).concat(icCl(a, 'red'), ['side']));
      }, wait: 4000 },
      { line: icAt('# The first 15 minutes', '- Declare an incident; one person leads', '- Clinics switch to the fallback: call each patient'), say: 'Within 15 minutes: <b>declare an incident</b>, name one lead, and switch clinics to the fallback: call each waiting patient.', run: function (a) {
        say(a, 'Care before the fix', ['Staff call patients: wait, rebook, or come in.', 'Urgent patients are seen another way at once.', 'One update to all clinics every 15 minutes.']);
        paint(a, IC_ALL, icTl(3).concat(['role', 'side']));
      }, wait: 4200 },
      { line: icAt('# Find the cause', '- The video platform works; logins fail', '- A security certificate expired at midnight'), say: 'The cause: the video platform works, but <b>logins fail</b>. A security certificate <b>expired at midnight</b>.', run: function (a) {
        say(a, 'Follow the chain', ['Check each link: app, login, network, platform.', 'The vendor confirms its service is healthy.', 'The login service refuses every connection.']);
        paint(a, IC_ALL, icTl(4).concat(['a0', 'a1', 'a2', 'side'])); wires(a, IC_W, ['wa0', 'wa1']);
      }, wait: 4200 },
      { line: icAt('# Recovery', '- 10:05 a new certificate is installed; calls work'), say: f('At 10:05 a new certificate is installed and calls work again: <b>{0} minutes</b> of outage.', IC_DOWN), run: function (a) {
        say(a, 'Confirm recovery', ['Test a real call in every clinic.', 'Tell clinics and waiting patients it is fixed.', 'Keep the incident open until the queue is cleared.']);
        paint(a, IC_ALL, icTl(5).concat(icCl(a, 'green'), ['side'])); wires(a, IC_W, []);
      }, wait: 4000 },
      { line: icAt('- 64 visits: 38 rebooked, 18 came in, 8 joined late'), say: f('Of {0} visits: <b>{1}</b> rebooked, <b>{2}</b> came in person, and {3} joined late once calls worked.', IC_VIS, IC_OUT[0][1], IC_OUT[1][1], IC_OUT[2][1]), run: function (a) {
        say(a, 'Count every patient', ['Nobody is left waiting without a call.', 'Rebooked visits get priority slots this week.', 'Patients get a short apology and an explanation.']);
        paint(a, IC_ALL, IC_OB.concat(['side'])); wires(a, IC_W, []);
      }, wait: 4200 },
      { line: icAt('# Patients first', '- 6 rebooked patients had under a week of medicine', '- A doctor called each of them the same day'), say: f('Rebooking is not enough: <b>{0} patients</b> would run out of medicine. A doctor called each of them that day.', IC_LOW), run: function (a) {
        say(a, 'Clinical risk check', ['Who cannot wait a week?', 'Medicines, test results due, worrying symptoms.', 'The clinical lead signs off the list.']);
        paint(a, IC_ALL, IC_OB.concat(['safe', 'side'])); wires(a, IC_W, []);
      }, wait: 4200 },
      { line: icAt('# Blameless postmortem', '- Why did it expire unseen? No owner, no alert'), say: 'The <b>blameless postmortem</b> asks why, again and again, until it reaches the system: no owner and no alert.', run: function (a) {
        say(a, 'Blameless', ['Ask what made the mistake easy, not who made it.', 'People speak openly when they are not blamed.', 'Write it up within a week; share it widely.']);
        paint(a, IC_ALL, IC_Q.concat(['side'])); wires(a, IC_W, ['wq0', 'wq1', 'wq2']);
      }, wait: 4200 },
      { line: icAt('- Fix: a certificate list, alerts 30 days ahead'), say: 'The fixes: a <b>list of certificates</b> with owners, alerts <b>30 days</b> ahead, and a monthly fallback drill.', run: function (a) {
        say(a, 'Good actions', ['Specific, with an owner and a date.', 'They prevent the whole class of problem.', 'Checked at the next monthly review.']);
        paint(a, IC_ALL, ['fix', 'side']); wires(a, IC_W, []);
      }, wait: 4000 },
      { line: icAt('# Takeaway', 'Plan a fallback for care, not only for the system'), say: 'In health, an outage is a <b>care problem</b> first. Plan the fallback for patients, then the fix for the system.', run: function (a) {
        say(a, 'Before the next Monday', ['Fallback steps printed in every clinic.', 'A contact list for patients booked today.', 'A drill twice a year.']);
        paint(a, IC_ALL, icTl(5).concat(icCl(a, 'green'), ['side', 'moral'])); wires(a, IC_W, []);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dh-pro-clinic': {
      facts: [['Discovery', 'The first phase: size the need from data and interviews before building'],
        ['Pilot', 'A small, time-boxed rollout to test the service in real use'],
        ['Go / no-go review', 'A planned decision point with agreed success measures'],
        ['No-show rate', 'Booked visits the patient missed ÷ all booked visits'],
        ['Change management', 'Training and support so staff adopt the new way of working']],
      pitfalls: ['Training only doctors and forgetting the front desk and nurses.',
        'Rolling out to every clinic at once, so problems hit everyone.',
        'A target like “use online visits more”, which nobody can check.',
        'Building a video platform when a proven one can be bought.'],
      uses: ['Proposals and project plans for clinic or hospital clients.',
        'Steering-committee reports with pilot results and a go/no-go request.'],
      interview: [{ q: 'A pilot of online visits shows 92% of bookings held. Is that good enough to scale?', a: 'It is a good sign, but look further: why did the other 8% fail, are no-shows and patient satisfaction better than in person, did doctors lose time, and did clinical quality hold (switches to in-person care, complaints)? If the success measures agreed before the pilot are met and the failure causes have fixes, scale in waves with the pilot staff helping train the next clinics.' }]
    },
    'dh-pro-japan': {
      facts: [['国民皆保険', 'Universal public health insurance: everyone is covered'],
        ['診療報酬', 'The national fee schedule for covered care, revised every two years'],
        ['マイナ保険証', 'The My Number card used as the health insurance card'],
        ['電子処方箋', 'Electronic prescriptions, in use since 2023'],
        ['健康保険組合', 'Employer health insurance societies, which also fund prevention']],
      pitfalls: ['Pricing a covered service without checking the fee schedule.',
        'Designing only for smartphone-savvy young users.',
        'Assuming a foreign approval or certificate is enough in Japan.',
        'Ignoring that some clinics and pharmacies are not yet connected.'],
      uses: ['Market-entry studies for foreign digital health companies.',
        'Designing B2B2C offers for health insurance societies.'],
      interview: [{ q: 'A foreign remote-monitoring company asks how to enter Japan. What do you tell them first?', a: 'Find who pays: covered care follows the national fee schedule, so check which fee items apply, or sell to health insurance societies or employers. Check whether the product counts as a medical device under Japanese law and plan approval. Localise fully, including support, follow APPI and the medical information security guidelines, design for older users, and partner with clinics or a trusted local company.' }]
    },
    'dh-pro-incident': {
      facts: [['Incident lead', 'The one person who makes decisions and keeps time during an incident'],
        ['Fallback', 'The pre-planned way to keep caring for patients when the system fails'],
        ['Certificate expiry', 'Security certificates have an end date; an expired one breaks secure connections'],
        ['Blameless postmortem', 'A review that looks for system causes, not someone to blame'],
        ['Action item', 'A specific fix with an owner and a due date']],
      pitfalls: ['Fixing the system first while patients wait without news.',
        'Rebooking everyone without checking who cannot wait.',
        'A postmortem that ends with “be more careful”.',
        'Actions without owners, never checked again.'],
      uses: ['Running incidents for a telemedicine platform or a clinic group.',
        'Writing the operations runbook before go-live.'],
      interview: [{ q: 'Online visits are down across all clinics. What are your first three moves?', a: 'First, declare an incident and name one lead so decisions are fast. Second, protect patients: switch clinics to the fallback, call waiting patients, and flag anyone urgent or about to run out of medicine. Third, find the cause by checking each link of the chain with the vendor, and send regular updates to clinics until it is fixed. After recovery, run a blameless postmortem with owned actions.' }]
    }
  });
})();
