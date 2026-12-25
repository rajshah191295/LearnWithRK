/* Healthcare & Hospitals track — Real world lessons (level 'pro'): a client case cutting ER waiting times,
 * the Japan market (universal insurance and medical DX), and a case replacing a hospital's electronic records.
 * Stage is 800 x 450 px. NOTES panel; each step finds its note lines by their full text (finder throws if missing).
 * Every step paints its full end state (paint/wires/mark), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Japan rules are described by structure, as of 2025. People, companies and figures are fictional examples
 * (Aozora General Hospital, Hikari Health Systems). General education, not medical, legal or financial advice.
 * CSS: realworld.css (every class and id prefixed thealthcare-p-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'thealthcare-p-';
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

  /* ======================= 1. Case: cutting ER waiting times ======================= */
  var ecCode = [
    '# The brief',
    '- Aozora General’s ER: complaints about long waits',
    '- Goal: median ER stay under 4 hours in six months',
    '',
    '# Measure first: 4 weeks of timestamps',
    '- Arrival → triage → doctor → decision → leave',
    '- Median ER stay 5.2 h; admitted patients 9.0 h',
    '',
    '# Find the bottleneck',
    '- Admitted patients wait 5.5 h for a ward bed',
    '- Most discharges happen after 3 p.m.',
    '- Waiting for lab results slows many decisions',
    '',
    '# Changes',
    '- Discharge before noon on every ward',
    '- A live bed board for the bed manager',
    '- Fast track for JTAS 4–5 patients',
    '- Point-of-care blood tests in the ER',
    '',
    '# Results after 3 months',
    '- Median stay 5.2 h → 3.6 h; admitted 9.0 h → 5.8 h',
    '',
    '# Watch out',
    '- Do not game the clock: check quality measures too',
    '',
    '# Takeaway',
    'The ER waits for the wards: fix flow where it is blocked'
  ];
  var ecAt = finder('hc-er-case', ecCode);
  /* median hours per stage: admitted before / sent home before / admitted after */
  var EC_STAGE = ['Triage', 'To doctor', 'Work-up & decision', 'Wait for bed / leave'];
  var EC_ADM = [0.2, 0.8, 2.5, 5.5], EC_HOME = [0.2, 0.8, 2.0, 0.3], EC_AFT = [0.2, 0.6, 1.7, 3.3];
  var EC_TONE = ['gray', 'blue', 'purple', 'red'];
  var ecSum = function (arr) { return sum(arr).toFixed(1); };
  var EC_ALL_B = 5.2, EC_ALL_A = 3.6, EC_GOAL = 4;
  /* share of discharges by time of day, before and after */
  var EC_DIS = [['before noon', 12, 35], ['noon–3 p.m.', 30, 35], ['after 3 p.m.', 58, 30]];
  /* quality: [measure, before, after, tone] */
  var EC_Q = [['Median ER stay', '5.2 h', '3.6 h', 'green'], ['Left without being seen', '4.0%', '1.5%', 'green'], ['Back within 72 h', '3.1%', '3.3%', 'amber']];
  if (ecSum(EC_ADM) !== '9.0' || ecSum(EC_HOME) !== '3.3' || ecSum(EC_AFT) !== '5.8' || EC_ADM[3] !== 5.5 || !(EC_ALL_A < EC_GOAL) ||
    sum(EC_DIS.map(function (d) { return d[1]; })) !== 100 || sum(EC_DIS.map(function (d) { return d[2]; })) !== 100) throw new Error('hc-er-case: data');
  var EC_PX = 44;
  var ecSegs = function (pre, arr, y) {
    var x = 20;
    return arr.map(function (h, j) {
      var w = Math.round(h * EC_PX), s = I($(pre + j), x, y, w >= 30 ? '<b>' + h.toFixed(1) + '</b>' : '', { w: w, h: 44, cls: P + 'seg ' + EC_TONE[j] + ' hidden' });
      x += w; return s;
    }).join('');
  };
  var EC_A = keys('a', 4), EC_H = keys('h', 4), EC_R = keys('r', 4);
  var EC_C = keys('c', 4), EC_DI = keys('dl', 3).concat(keys('db', 3), ['dh', 'dt']), EC_QT = keys('q', 3).concat(['qt']);
  var EC_ALL = EC_A.concat(EC_H, EC_R, EC_C, EC_DI, EC_QT, ['brief', 'th0', 'th1', 'rh1', 'tleg', 'tall', 'labt', 'rt', 'side', 'moral']);
  var ecDis = function (a, col) {
    EC_DIS.forEach(function (d, k) { a.css($('db' + k), 'width', (d[col] * 4) + 'px'); a.text($('db' + k), '<span>' + d[col] + '%</span>'); });
  };
  S.push({
    level: 'pro', id: 'hc-er-case', title: 'Case: Cutting ER Waiting Times', pillar: 'Client case', file: 'er-case.md',
    tag: 'A client project: measure the ER with timestamps, find that it is <b>waiting for ward beds</b>, and fix flow where it is blocked.',
    code: ecCode.join('\n'),
    html: I($('brief'), 20, 40, hd('The brief · Aozora General ER') + li('Complaints about waits; ambulances turned away on busy evenings.') +
        li(f('Goal: median ER stay under {0} hours within six months.', EC_GOAL)) + li('Team: ER lead, bed manager, lab, IT — and you.'), { w: 420, cls: 'card blue hidden' }) +
      I($('th0'), 20, 58, f('Admitted patients · median {0} h in the ER', ecSum(EC_ADM)), { w: 420, cls: P + 'cap hidden' }) + ecSegs('a', EC_ADM, 84) +
      I($('th1'), 20, 146, f('Sent home · median {0} h in the ER', ecSum(EC_HOME)), { w: 420, cls: P + 'cap hidden' }) + ecSegs('h', EC_HOME, 172) +
      I($('rh1'), 20, 146, f('Admitted patients · after 3 months · median {0} h', ecSum(EC_AFT)), { w: 420, cls: P + 'cap hidden' }) + ecSegs('r', EC_AFT, 172) +
      I($('tleg'), 20, 228, 'gray triage · blue to doctor · purple work-up & decision · red wait for bed or leave', { w: 420, cls: P + 'cap hidden' }) +
      I($('tall'), 20, 280, f('All patients: median {0} h · goal under {1} h', EC_ALL_B, EC_GOAL), { w: 420, cls: P + 'tag red hidden' }) +
      I($('labt'), 20, 280, 'About an hour of the work-up is waiting for blood results from the central lab.', { w: 420, cls: P + 'tag purple hidden' }) +
      I($('rt'), 20, 280, f('All patients: median {0} h → {1} h · goal under {2} h met', EC_ALL_B, EC_ALL_A, EC_GOAL), { w: 420, cls: P + 'tag green hidden' }) +
      I($('dh'), 20, 58, 'Ward discharges by time of day (share of all discharges)', { w: 420, cls: P + 'cap hidden' }) +
      EC_DIS.map(function (d, k) {
        return I($('dl' + k), 20, 92 + k * 48, d[0], { w: 110, h: 38, cls: P + 'blab hidden' }) +
          I($('db' + k), 140, 92 + k * 48, '<span>' + d[1] + '%</span>', { w: d[1] * 4, h: 38, cls: P + 'bar ' + (k === 2 ? 'red' : 'blue') + ' hidden' });
      }).join('') +
      I($('dt'), 20, 250, 'Beds free up late, while ER admissions build from late morning.', { w: 420, cls: P + 'tag red hidden' }) +
      [['Discharge before noon', 'plan tomorrow’s discharges today; medicines ready in the morning', 'green'], ['Live bed board', 'free, cleaning and expected beds on one screen', 'blue'],
        ['Fast track', 'JTAS 4–5 patients seen in a separate stream', 'amber'], ['Point-of-care tests', 'key blood tests run in the ER in minutes', 'purple']].map(function (c, k) {
        return I($('c' + k), 20 + (k % 2) * 215, 40 + Math.floor(k / 2) * 150, hd(c[0]) + li(c[1]), { w: 205, h: 136, cls: 'card ' + c[2] + ' ' + P + 'side hidden' });
      }).join('') +
      EC_Q.map(function (q, k) {
        return I($('q' + k), 20 + k * 145, 60, '<small>' + q[0] + '</small><b>' + q[2] + '</b><em>' + f('before {0}', q[1]) + '</em>', { w: 130, h: 108, cls: P + 'tile ' + q[3] + ' hidden' });
      }).join('') +
      I($('qt'), 20, 196, 'A shorter clock is only a win if returns and safety events do not rise.', { w: 420, cls: P + 'tag amber hidden' }) +
      side('side') +
      moral('moral', 'The ER waits for the wards: fix flow where it is blocked'),
    steps: [
      { line: ecAt('# The brief', '- Aozora General’s ER: complaints about long waits', '- Goal: median ER stay under 4 hours in six months'), say: f('The client: Aozora General’s ER is overcrowded. The goal is a <b>median ER stay under {0} hours</b> within six months.', EC_GOAL), run: function (a) {
        a.text($('side'), hd('First conversation') + li('Everyone has a theory: “we need more ER doctors”.') + li('Agree the <b>measure</b> and the goal before any fix.'));
        paint(a, EC_ALL, ['brief', 'side']);
      }, wait: 3800 },
      { line: ecAt('# Measure first: 4 weeks of timestamps', '- Arrival → triage → doctor → decision → leave', '- Median ER stay 5.2 h; admitted patients 9.0 h'), say: f('Four weeks of timestamps split each stay into stages. Patients sent home stay {0} h; <b>admitted patients stay {1} h</b>.', ecSum(EC_HOME), ecSum(EC_ADM)), run: function (a) {
        a.text($('side'), hd('Data you need') + li('Arrival, triage, first doctor, decision, departure.') + li('Pulled from the ER system and ADT events, checked with staff for gaps.'));
        paint(a, EC_ALL, EC_A.concat(EC_H, ['th0', 'th1', 'tleg', 'tall', 'side']));
      }, wait: 4200 },
      { line: ecAt('# Find the bottleneck', '- Admitted patients wait 5.5 h for a ward bed'), say: f('The biggest block is not in the ER at all: admitted patients wait <b>{0} h for a ward bed</b> (boarding).', EC_ADM[3]), run: function (a) {
        a.text($('side'), hd('The real bottleneck') + li('Boarders fill ER spaces, so new arrivals wait.') + li('More ER doctors would not change this.'));
        paint(a, EC_ALL, EC_A.concat(EC_H, ['th0', 'th1', 'tleg', 'tall', 'side']));
        a.flash($('a3'));
      }, wait: 4000 },
      { line: ecAt('- Most discharges happen after 3 p.m.'), say: f('Why no beds? <b>{0}% of discharges</b> happen after 3 p.m., while ER admissions build from late morning.', EC_DIS[2][1]), run: function (a) {
        a.text($('side'), hd('Follow the bed') + li('Discharge waits for the doctor’s round, then medicines, then transport.') + li('The bed is cleaned and ready hours later.'));
        ecDis(a, 1);
        paint(a, EC_ALL, EC_DI.concat(['side']));
      }, wait: 4000 },
      { line: ecAt('- Waiting for lab results slows many decisions'), say: 'Inside the ER, the work-up is slowed by <b>waiting for blood results</b> from the central lab.', run: function (a) {
        a.text($('side'), hd('Second cause') + li('Samples wait for transport, then join the lab’s queue.') + li('See the TAT lesson: collection and transport, not the analyser.'));
        paint(a, EC_ALL, EC_A.concat(['th0', 'labt', 'side']));
        a.flash($('a2'));
      }, wait: 3800 },
      { line: ecAt('# Changes', '- Discharge before noon on every ward', '- A live bed board for the bed manager', '- Fast track for JTAS 4–5 patients', '- Point-of-care blood tests in the ER'), say: 'Four changes, each aimed at a measured cause: <b>earlier discharges</b>, a <b>bed board</b>, a <b>fast track</b> and <b>point-of-care tests</b>.', run: function (a) {
        a.text($('side'), hd('Change management') + li('Each ward owns its morning discharge list.') + li('IT builds the bed board from ADT and cleaning status.') + li('Pilot on two wards, then spread.'));
        paint(a, EC_ALL, EC_C.concat(['side']));
      }, wait: 4200 },
      { line: ecAt('# Results after 3 months', '- Median stay 5.2 h → 3.6 h; admitted 9.0 h → 5.8 h'), say: f('After three months, admitted patients stay <b>{0} h</b> instead of {1} h, and the median for all patients is {2} h — under the goal.', ecSum(EC_AFT), ecSum(EC_ADM), EC_ALL_A), run: function (a) {
        a.text($('side'), hd('What moved') + li(f('Morning discharges rose from {0}% to {1}%.', EC_DIS[0][1], EC_DIS[0][2]))) ;
        paint(a, EC_ALL, EC_A.concat(EC_R, ['th0', 'rh1', 'rt', 'side']));
        a.flash($('r3'));
      }, wait: 4200 },
      { line: ecAt('# Watch out', '- Do not game the clock: check quality measures too'), say: 'A target clock can be gamed. Check <b>balancing measures</b>: fewer patients left without being seen, but returns within 72 h rose slightly — keep watching.', run: function (a) {
        a.text($('side'), hd('Balancing measures') + li('Could patients be sent home too early?') + li('Are safety events and complaints stable?') + li('Report them next to the main KPI.'));
        paint(a, EC_ALL, EC_QT.concat(['side']));
        a.flash($('q2'));
      }, wait: 4200 },
      { line: ecAt('# Takeaway', 'The ER waits for the wards: fix flow where it is blocked'), say: 'The lesson of most ER projects: <b>the ER waits for the wards</b>. Measure the whole flow, fix the real block, and keep checking quality.', run: function (a) {
        a.text($('side'), hd('Consultant’s checklist') + li('Agree the measure and the goal') + li('Timestamps by stage') + li('Fix causes, pilot, then spread') + li('Balancing measures'));
        paint(a, EC_ALL, EC_A.concat(EC_R, ['th0', 'rh1', 'side', 'moral']));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Japan: universal insurance and medical DX ======================= */
  var jpCode = [
    '# Universal health insurance (国民皆保険)',
    '- Everyone is covered by public insurance, since 1961',
    '- Employee plans, National Health Insurance, 75+ system',
    '- Patients may choose any clinic or hospital',
    '',
    '# What a patient pays (as of 2025)',
    '- Most working-age adults: 30% copay',
    '- Children and older people usually pay less (10–20%)',
    '- A monthly cap limits large bills (高額療養費)',
    '',
    '# Prices and payment',
    '- One national fee schedule, usually revised every 2 years',
    '- Many acute hospitals: DPC per-day payment',
    '',
    '# Electronic records (電子カルテ)',
    '- 2020 survey: about 57% of general hospitals, about half of clinics',
    '- Hospitals with 400+ beds: about 90%',
    '- Goal: almost all medical institutions by 2030',
    '',
    '# Medical DX (as of 2025)',
    '- 2023: e-prescriptions and online insurance checks',
    '- Dec 2024: the My Number card becomes the insurance card',
    '- Next: a national platform and a standard EHR, on FHIR',
    '',
    '# Takeaway',
    'Universal coverage, fixed prices, and a strong push to digital'
  ];
  var jpAt = finder('hc-japan', jpCode);
  var JP_PLANS = [['Employee insurance', '被用者保険 · companies, public servants', 'blue'], ['National Health Insurance', '国民健康保険 · self-employed, retired', 'green'],
    ['Late-stage elderly system', '後期高齢者医療 · age 75 and over', 'amber']];
  var JP_COPAY = [['Up to school age', '20%', 'blue'], ['School age to 69', '30%', 'purple'], ['70 to 74', '20% (30% for high incomes)', 'amber'], ['75 and over', '10% (20–30% by income)', 'green']];
  /* Mr. Mori's stay (from the coding lesson): middle income, under 70 */
  var JP_TOTAL = 482300, JP_RATE = 30, JP_COPAYY = JP_TOTAL * JP_RATE / 100;
  var JP_CAPBASE = 80100, JP_CAPFROM = 267000, JP_CAP = Math.round(JP_CAPBASE + (JP_TOTAL - JP_CAPFROM) * 0.01);
  var JP_EHR = [['General hospitals', 57, 'blue'], ['Hospitals with 400+ beds', 91, 'green'], ['Clinics', 50, 'purple']];
  var JP_TL = [['1961', 'universal coverage'], ['Jan 2023', 'e-prescriptions begin'], ['Apr 2023', 'online insurance checks required'],
    ['Dec 2024', 'My Number card as insurance card'], ['2030', 'goal: EHR almost everywhere']];
  if (JP_COPAYY !== 144690 || JP_CAP !== 82253 || JP_CAP >= JP_COPAYY || JP_TL.length !== 5) throw new Error('hc-japan: data');
  var JP_PX = 290 / JP_TOTAL;
  var JP_PL = keys('pl', 3), JP_PW = keys('pw', 3), JP_ACC = ['pt', 'cl', 'hp'], JP_CP = keys('cp', 4).concat(['cph']);
  var JP_K = keys('kl', 3).concat(keys('kb', 3), ['kh', 'kt']), JP_E = keys('el', 3).concat(keys('eb', 3), ['eh', 'et']);
  var JP_T = keys('tn', 5), JP_TW = keys('tw', 4);
  var JP_ALL = JP_PL.concat(JP_ACC, JP_CP, JP_K, JP_E, JP_T, ['all', 'fee', 'plat', 'side', 'moral']);
  var JP_W = JP_PW.concat(JP_TW);
  S.push({
    level: 'pro', id: 'hc-japan', title: 'Japan: Universal Insurance and Medical DX', pillar: 'Japan market', file: 'japan.md',
    tag: 'Japan covers everyone at <b>nationally fixed prices</b>, and is pushing hospitals and clinics to go <b>digital</b> by 2030.',
    code: jpCode.join('\n'),
    html: svg(JP_PL.map(function (k, i) { return wire($('pw' + i), 'M 210 ' + (78 + i * 70) + ' L 250 150', {}); }).join('') +
        range(4).map(function (k) { var x = 102 + k * 86; return wire($('tw' + k), 'M ' + x + ' 152 L ' + (x + 4) + ' 152', {}); }).join('')) +
      JP_PLANS.map(function (p, i) { return I($('pl' + i), 20, 50 + i * 70, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 190, h: 56, cls: P + 'node ' + p[2] + ' hidden' }); }).join('') +
      I($('all'), 250, 110, '<b>Everyone covered</b><small>since 1961</small>', { w: 190, h: 80, cls: P + 'node ' + P + 'on green hidden' }) +
      I($('pt'), 20, 290, '<b>Patient</b><small>free choice</small>', { w: 120, h: 52, cls: P + 'node blue hidden' }) +
      I($('cl'), 170, 262, '<b>Local clinic</b>', { w: 120, h: 44, cls: P + 'node gray hidden' }) +
      I($('hp'), 320, 318, '<b>Large hospital</b>', { w: 120, h: 44, cls: P + 'node gray hidden' }) +
      I($('cph'), 20, 40, 'Copay by age (as of 2025)', { w: 420, cls: P + 'cap hidden' }) +
      JP_COPAY.map(function (c, k) { return I($('cp' + k), 20, 70 + k * 48, '<span>' + c[0] + '</span><b>' + c[1] + '</b>', { w: 420, h: 40, cls: P + 'row ' + c[2] + ' hidden' }); }).join('') +
      I($('kh'), 20, 40, 'Mr. Mori’s stay · middle income, under 70 (as of 2025)', { w: 420, cls: P + 'cap hidden' }) +
      [['Total cost', JP_TOTAL, 'gray'], [f('{0}% copay', JP_RATE), JP_COPAYY, 'amber'], ['Monthly cap', JP_CAP, 'green']].map(function (b, k) {
        return I($('kl' + k), 20, 76 + k * 50, b[0], { w: 120, h: 40, cls: P + 'blab hidden' }) +
          I($('kb' + k), 150, 76 + k * 50, '<span>' + yen(b[1]) + '</span>', { w: Math.max(90, Math.round(b[1] * JP_PX)), h: 40, cls: P + 'bar ' + b[2] + ' hidden' });
      }).join('') +
      I($('kt'), 20, 240, f('The cap: ¥80,100 + 1% of the cost above ¥267,000 = {0}. The rest is refunded or paid by the insurer.', yen(JP_CAP)), { w: 420, cls: P + 'tag green hidden' }) +
      I($('fee'), 20, 40, hd('Prices and payment') + li('One national <b>fee schedule</b> (診療報酬): every item priced in points, 1 point = ¥10.') +
        li('Revised by the government, usually every two years.') + li('Many acute hospitals are paid per day by diagnosis group (<b>DPC</b>).') +
        li('Hospitals cannot raise prices, so efficiency and volume decide margins.'), { w: 420, cls: 'card amber hidden' }) +
      I($('eh'), 20, 40, 'Use of electronic records · MHLW survey, 2020 (approx.)', { w: 420, cls: P + 'cap hidden' }) +
      JP_EHR.map(function (e, k) {
        return I($('el' + k), 20, 76 + k * 50, e[0], { w: 130, h: 40, cls: P + 'blab hidden' }) +
          I($('eb' + k), 160, 76 + k * 50, '<span>' + e[1] + '%</span>', { w: Math.round(e[1] * 2.8), h: 40, cls: P + 'bar ' + e[2] + ' hidden' });
      }).join('') +
      I($('et'), 20, 240, 'Smaller hospitals and clinics lag; cost and staff skills are the usual barriers.', { w: 420, cls: P + 'tag amber hidden' }) +
      JP_TL.map(function (t, k) { return I($('tn' + k), 20 + k * 86, 100, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 82, h: 104, cls: P + 'node ' + P + 'tln ' + (k === 4 ? 'green' : 'blue') + ' hidden' }); }).join('') +
      I($('plat'), 20, 230, hd('Next steps (as of 2025)') + li('A nationwide medical information platform to share records.') +
        li('A standard cloud EHR for clinics and small hospitals.') + li('Sharing 3 documents and 6 kinds of information using HL7 FHIR.'), { w: 420, cls: 'card green ' + P + 'side ' + P + 'sm hidden' }) +
      side('side') +
      moral('moral', 'Universal coverage, fixed prices — and a strong push to digital'),
    steps: [
      { line: jpAt('# Universal health insurance (国民皆保険)', '- Everyone is covered by public insurance, since 1961', '- Employee plans, National Health Insurance, 75+ system'), say: 'Since 1961 <b>everyone in Japan</b> has public health insurance, through one of three kinds of plan depending on work and age.', run: function (a) {
        a.text($('side'), hd('国民皆保険') + li('Employees join their employer’s plan.') + li('Others join National Health Insurance run by municipalities.') + li('People 75 and over have their own system.'));
        paint(a, JP_ALL, JP_PL.concat(['all', 'side'])); wires(a, JP_W, JP_PW);
      }, wait: 4000 },
      { line: jpAt('- Patients may choose any clinic or hospital'), say: 'Patients may go to <b>any</b> clinic or hospital. Large hospitals charge an extra fee to first-time patients without a referral, to steer them to clinics first.', run: function (a) {
        a.text($('side'), hd('Free access') + li('Good for patients; crowded outpatient clinics in big hospitals.') + li('Referrals (紹介状) move patients between clinics and hospitals.'));
        paint(a, JP_ALL, JP_PL.concat(JP_ACC, ['all', 'side'])); wires(a, JP_W, JP_PW);
        a.send($('pt'), $('cl'), '●');
        a.later(700, function () { a.send($('cl'), $('hp'), 'referral'); });
      }, wait: 4000 },
      { line: jpAt('# What a patient pays (as of 2025)', '- Most working-age adults: 30% copay', '- Children and older people usually pay less (10–20%)'), say: 'Most working-age adults pay a <b>30% copay</b>; young children and older people usually pay less, with higher shares for higher incomes.', run: function (a) {
        a.text($('side'), hd('Copay') + li('Many local governments also help with children’s costs.') + li('Rules by age and income change: check the current ones.'));
        paint(a, JP_ALL, JP_CP.concat(['side'])); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('- A monthly cap limits large bills (高額療養費)'), say: f('A <b>monthly cap</b> protects against large bills: Mr. Mori’s 30% copay would be {0}, but he pays about <b>{1}</b>.', yen(JP_COPAYY), yen(JP_CAP)), run: function (a) {
        a.text($('side'), hd('高額療養費制度') + li('High-cost medical expense benefit.') + li('The cap depends on age and income bracket.') +
          li('Example for a middle-income adult under 70; general education, not financial advice.'));
        paint(a, JP_ALL, JP_K.concat(['side'])); wires(a, JP_W, []);
        a.flash($('kb2'));
      }, wait: 4200 },
      { line: jpAt('# Prices and payment', '- One national fee schedule, usually revised every 2 years', '- Many acute hospitals: DPC per-day payment'), say: 'Prices come from one <b>national fee schedule</b>, revised by the government — usually every two years. Every revision means IT changes.', run: function (a) {
        a.text($('side'), hd('Why IT teams care') + li('Each revision updates code masters, claim checks and the claims system (レセコン).') + li('Vendors and hospitals plan for it every cycle.'));
        paint(a, JP_ALL, ['fee', 'side']); wires(a, JP_W, []);
      }, wait: 4000 },
      { line: jpAt('# Electronic records (電子カルテ)', '- 2020 survey: about 57% of general hospitals, about half of clinics', '- Hospitals with 400+ beds: about 90%'), say: f('Electronic records are far from universal: in the 2020 survey about <b>{0}%</b> of general hospitals and about half of clinics used them; most large hospitals do.', JP_EHR[0][1]), run: function (a) {
        a.text($('side'), hd('A gap by size') + li('Large hospitals: mostly electronic.') + li('Small hospitals and clinics: many still on paper or old systems.') + li('Newer surveys show slow growth.'));
        paint(a, JP_ALL, JP_E.concat(['side'])); wires(a, JP_W, []);
      }, wait: 4200 },
      { line: jpAt('- Goal: almost all medical institutions by 2030', '# Medical DX (as of 2025)', '- 2023: e-prescriptions and online insurance checks'), say: 'The government’s <b>medical DX</b> plan aims for electronic records in almost all medical institutions by 2030. The first steps went live in 2023.', run: function (a) {
        a.text($('side'), hd('2023') + li('<b>Online insurance checks</b> (オンライン資格確認): required in principle for most providers from April.') +
          li('<b>Electronic prescriptions</b> began in January.'));
        paint(a, JP_ALL, JP_T.concat(['side'])); wires(a, JP_W, JP_TW);
        range(4).forEach(function (k) { a.later(k * 350, function () { a.send($('tn' + k), $('tn' + (k + 1)), '▪'); }); });
      }, wait: 4200 },
      { line: jpAt('- Dec 2024: the My Number card becomes the insurance card', '- Next: a national platform and a standard EHR, on FHIR'), say: 'Since December 2024 the <b>My Number card</b> serves as the insurance card. Next: a national platform to share records, using <b>FHIR</b>.', run: function (a) {
        a.text($('side'), hd('マイナ保険証') + li('New old-style cards stopped being issued on 2 December 2024.') + li('People without the card get a certificate (資格確認書).'));
        paint(a, JP_ALL, JP_T.concat(['plat', 'side'])); wires(a, JP_W, JP_TW);
      }, wait: 4200 },
      { line: jpAt('# Takeaway', 'Universal coverage, fixed prices, and a strong push to digital'), say: 'For a vendor or consultant in Japan: <b>fixed prices</b>, frequent rule changes, and a national push to <b>digital and FHIR</b> shape every project.', run: function (a) {
        a.text($('side'), hd('Business angles') + li('Cloud EHR for clinics and small hospitals.') + li('FHIR interfaces to the national platform.') + li('Fee-schedule revision support.'));
        paint(a, JP_ALL, JP_T.concat(['plat', 'side', 'moral'])); wires(a, JP_W, JP_TW);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Case: replacing the electronic records ======================= */
  var rpCode = [
    '# The project',
    '- Aozora General replaces its 電子カルテ after many years',
    '- New vendor: Hikari Health Systems (fictional)',
    '- 18 months: 要件定義 → 設計 → build → test → 本番移行',
    '',
    '# Scope',
    '- 24 departments, 14 interfaces, 1,100 users',
    '',
    '# Data migration',
    '- Move: patients, allergies, active medicines, problems',
    '- Old notes: keep in a read-only viewer',
    '- Reconcile every count: 37 duplicates merged, 0 lost',
    '',
    '# Training',
    '- By role: doctors 4 h, nurses 6 h, clerks 8 h',
    '- No training, no login',
    '',
    '# Cut-over weekend',
    '- Freeze → final migration → checks → go live',
    '- Go/no-go point, rollback plan, paper forms ready',
    '',
    '# After go-live',
    '- Command centre; issues per day 160 → 12 in 4 weeks',
    '',
    '# Takeaway',
    'Go-live is a clinical event, not an IT event'
  ];
  var rpAt = finder('hc-ehr-replace', rpCode);
  var RP_PH = [['要件定義', 'requirements', 3, 'blue'], ['設計', 'design', 4, 'purple'], ['Build', 'vendor', 5, 'green'], ['Test', 'with users', 4, 'amber'], ['本番移行', 'go-live', 2, 'red']];
  var RP_MONTHS = sum(RP_PH.map(function (p) { return p[2]; }));
  var RP_SCOPE = [['Departments', 24], ['Interfaces', 14], ['Users', 1100]];
  /* reconciliation: [data, source, merged or removed, target] */
  var RP_REC = [['Patients', 412637, 37, 412600], ['Allergies', 58300, 0, 58300], ['Active medicines', 21450, 0, 21450], ['Problem list entries', 96210, 0, 96210]];
  /* training: [role, users, hours each, tone] */
  var RP_TR = [['Doctors', 160, 4, 'blue'], ['Nurses', 620, 6, 'green'], ['Clerks & others', 320, 8, 'amber']];
  var RP_USERS = sum(RP_TR.map(function (t) { return t[1]; })), RP_HOURS = sum(RP_TR.map(function (t) { return t[1] * t[2]; })), RP_DONE = 98;
  var RP_CUT = [['Fri 18:00', 'freeze: old system read-only'], ['Sat 02:00', 'final data migration'], ['Sat 14:00', 'checks by clinicians'], ['Sun 06:00', 'go live']];
  var RP_ISS = [160, 85, 40, 12];
  var RP_OK = RP_REC.every(function (r) { return r[1] - r[2] === r[3]; });
  if (RP_MONTHS !== 18 || !RP_OK || RP_REC[0][2] !== 37 || RP_USERS !== RP_SCOPE[2][1] || RP_HOURS !== 6920 || RP_ISS[0] !== 160 || RP_ISS[3] !== 12) throw new Error('hc-ehr-replace: data');
  var RP_G = keys('gl', 5).concat(keys('gb', 5), ['gh']), RP_S = keys('s', 3), RP_M = ['mv', 'vw'], RP_R = keys('mr', 4).concat(['mh', 'mt']);
  var RP_T = keys('tl', 3).concat(keys('tb', 3), ['th', 'tt']), RP_K = keys('k', 4), RP_KW = keys('kw', 3), RP_I = keys('il', 4).concat(keys('ib', 4), ['ih', 'it']);
  var RP_ALL = RP_G.concat(RP_S, RP_M, RP_R, RP_T, RP_K, RP_I, ['gng', 'risk', 'side', 'moral']);
  var n = function (v) { return v.toLocaleString('en-US'); };
  S.push({
    level: 'pro', id: 'hc-ehr-replace', title: 'Case: Replacing a Hospital’s Electronic Records', pillar: 'Client case', file: 'ehr-replace.md',
    tag: 'An 18-month project to replace the <b>電子カルテ</b>: migrate data you can prove, train every user, and treat go-live as a <b>clinical event</b>.',
    code: rpCode.join('\n'),
    html: svg(range(3).map(function (k) { var x = 120 + k * 108; return wire($('kw' + k), 'M ' + x + ' 116 L ' + (x + 8) + ' 116', {}); }).join('')) +
      I($('gh'), 20, 40, f('{0}-month plan (one block = one month)', RP_MONTHS), { w: 420, cls: P + 'cap hidden' }) +
      (function () {
        var t = 0;
        return RP_PH.map(function (p, k) {
          var h = I($('gl' + k), 20, 70 + k * 44, p[0] + '<small>' + p[1] + '</small>', { w: 96, h: 36, cls: P + 'blab ' + P + 'stack hidden' }) +
            I($('gb' + k), 126 + t * 16, 70 + k * 44, '<span>' + p[2] + '</span>', { w: p[2] * 16, h: 36, cls: P + 'bar ' + p[3] + ' hidden' });
          t += p[2]; return h;
        }).join('');
      })() +
      RP_SCOPE.map(function (s, k) { return I($('s' + k), 20 + k * 145, 60, '<small>' + s[0] + '</small><b>' + n(s[1]) + '</b>', { w: 130, h: 90, cls: P + 'tile ' + ['blue', 'purple', 'green'][k] + ' hidden' }); }).join('') +
      I($('mv'), 20, 40, hd('Migrate') + li('Patients and IDs') + li('Allergies') + li('Active medicines') + li('Problem list'), { w: 200, cls: 'card green ' + P + 'side hidden' }) +
      I($('vw'), 240, 40, hd('Read-only viewer') + li('Old notes and reports') + li('Finished orders') + li('Scanned paper') + li('Kept for the legal retention period'), { w: 200, cls: 'card gray ' + P + 'side hidden' }) +
      I($('mh'), 20, 40, 'Reconciliation · source → merged → target', { w: 420, cls: P + 'cap hidden' }) +
      RP_REC.map(function (r, k) {
        return I($('mr' + k), 20, 68 + k * 42, '<span>' + r[0] + '</span><b>' + n(r[1]) + ' − ' + r[2] + ' = ' + n(r[3]) + ' ✓</b>', { w: 420, h: 34, cls: P + 'row green hidden' });
      }).join('') +
      I($('mt'), 20, 246, f('{0} duplicate patients merged before migration; 200 records also checked by clinicians.', RP_REC[0][2]), { w: 420, cls: P + 'tag green hidden' }) +
      I($('th'), 20, 40, 'Training hours by role (users × hours each)', { w: 420, cls: P + 'cap hidden' }) +
      RP_TR.map(function (t, k) {
        return I($('tl' + k), 20, 72 + k * 50, f('{0} · {1} × {2} h', t[0], t[1], t[2]), { w: 130, h: 40, cls: P + 'blab hidden' }) +
          I($('tb' + k), 160, 72 + k * 50, '<span>' + n(t[1] * t[2]) + ' h</span>', { w: Math.round(t[1] * t[2] * 0.075), h: 40, cls: P + 'bar ' + t[3] + ' hidden' });
      }).join('') +
      I($('tt'), 20, 236, f('{0} users · {1} training hours · {2}% trained before go-live', n(RP_USERS), n(RP_HOURS), RP_DONE), { w: 420, cls: P + 'tag blue hidden' }) +
      RP_CUT.map(function (c, k) { return I($('k' + k), 20 + k * 108, 80, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 100, h: 72, cls: P + 'node ' + (k === 3 ? 'green' : 'blue') + ' hidden' }); }).join('') +
      I($('gng'), 20, 176, hd('Go / no-go · Saturday 20:00') + li('All 14 interfaces pass end-to-end tests.') + li('Counts match; clinicians’ checks pass.') +
        li('If not: roll back — the old system becomes read-write again.', 'warn') + li('Paper downtime forms ready on every ward.'), { w: 420, cls: 'card amber ' + P + 'sm hidden' }) +
      I($('ih'), 20, 40, 'Issues reported per day, average by week after go-live', { w: 420, cls: P + 'cap hidden' }) +
      RP_ISS.map(function (v, k) {
        return I($('il' + k), 20, 72 + k * 46, f('Week {0}', k + 1), { w: 80, h: 36, cls: P + 'blab hidden' }) +
          I($('ib' + k), 110, 72 + k * 46, '<span>' + v + '</span>', { w: Math.max(40, Math.round(v * 1.8)), h: 36, cls: P + 'bar ' + (k === 0 ? 'red' : k === 3 ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I($('it'), 20, 264, 'Command centre: IT, vendor and super-users on every ward, 24/7 for two weeks.', { w: 420, cls: P + 'tag blue hidden' }) +
      I($('risk'), 20, 40, hd('Top risks (risk register)') + li('Lab interface fails → test with real volumes; paper orders as fallback.') +
        li('Medicine data mismatch → pharmacists check every active order.') + li('Untrained users → no training, no login.') +
        li('Slow screens at the 9 a.m. peak → load test with all users.'), { w: 420, cls: 'card red ' + P + 'sm hidden' }) +
      side('side') +
      moral('moral', 'Go-live is a clinical event, not an IT event'),
    steps: [
      { line: rpAt('# The project', '- Aozora General replaces its 電子カルテ after many years', '- New vendor: Hikari Health Systems (fictional)', '- 18 months: 要件定義 → 設計 → build → test → 本番移行'), say: f('Aozora General replaces its electronic records with a new vendor: an <b>{0}-month</b> project in the classic Japanese SI phases.', RP_MONTHS), run: function (a) {
        a.text($('side'), hd('Your role') + li('The hospital’s PMO (project office), between clinicians and the vendor.') + li('Phases end with reviews and sign-off; acceptance (検収) closes the contract.'));
        paint(a, RP_ALL, RP_G.concat(['side']));
      }, wait: 4000 },
      { line: rpAt('# Scope', '- 24 departments, 14 interfaces, 1,100 users'), say: f('Scope in numbers: <b>{0} departments</b>, {1} interfaces and {2} users who must all switch on the same morning.', RP_SCOPE[0][1], RP_SCOPE[1][1], n(RP_SCOPE[2][1])), run: function (a) {
        a.text($('side'), hd('Requirements (要件定義)') + li('Workshops with every department.') + li('Keep the old system’s good habits; drop its workarounds.') + li('Fix scope early: changes late cost the most.'));
        paint(a, RP_ALL, RP_S.concat(['side']));
      }, wait: 4000 },
      { line: rpAt('# Data migration', '- Move: patients, allergies, active medicines, problems', '- Old notes: keep in a read-only viewer'), say: 'Do not migrate everything. Move what <b>current care needs</b>; keep the history in a <b>read-only viewer</b>.', run: function (a) {
        a.text($('side'), hd('Why not move it all?') + li('Old notes in another format cost a lot to convert and check.') + li('Clinicians need allergies and active medicines to be right on day one.'));
        paint(a, RP_ALL, RP_M.concat(['side']));
        a.send($('mv'), $('vw'), 'history');
      }, wait: 4000 },
      { line: rpAt('- Reconcile every count: 37 duplicates merged, 0 lost'), say: f('Prove the migration: every count must reconcile. {0} duplicate patients were merged first, so <b>source − merged = target</b> for every table.', RP_REC[0][2]), run: function (a) {
        a.text($('side'), hd('Reconciliation') + li('Counts by table, then field-level samples.') + li('Clinicians check real patients they know.') + li('Repeat in every rehearsal.'));
        paint(a, RP_ALL, RP_R.concat(['side']));
      }, wait: 4200 },
      { line: rpAt('# Training', '- By role: doctors 4 h, nurses 6 h, clerks 8 h', '- No training, no login'), say: f('Training by role: <b>{0} hours</b> in total. The rule that works: <b>no training, no login</b>.', n(RP_HOURS)), run: function (a) {
        a.text($('side'), hd('Super-users') + li('One trained “super-user” per ward per shift helps colleagues.') + li('Night-shift staff need sessions too.'));
        paint(a, RP_ALL, RP_T.concat(['side']));
      }, wait: 4000 },
      { line: rpAt('# Cut-over weekend', '- Freeze → final migration → checks → go live'), say: 'The <b>cut-over weekend</b>: freeze the old system, run the final migration, check, and go live early on Sunday when the hospital is quietest.', run: function (a) {
        a.text($('side'), hd('Rehearse it') + li('Run the whole cut-over at least twice on test systems, with timings.') + li('Every step has an owner and a time.'));
        paint(a, RP_ALL, RP_K.concat(['side']));
        range(3).forEach(function (k) { a.later(k * 420, function () { a.send($('k' + k), $('k' + (k + 1)), '▪'); }); });
      }, wait: 4000 },
      { line: rpAt('- Go/no-go point, rollback plan, paper forms ready'), say: 'A clear <b>go / no-go</b> point with written criteria — and a rollback plan nobody hopes to use. Paper forms keep care going meanwhile.', run: function (a) {
        a.text($('side'), hd('Decide in advance') + li('Who decides: hospital director, CIO, vendor lead.') + li('What “good enough” means, written before the weekend.'));
        paint(a, RP_ALL, RP_K.concat(['gng', 'side']));
      }, wait: 4200 },
      { line: rpAt('# After go-live', '- Command centre; issues per day 160 → 12 in 4 weeks'), say: f('A <b>command centre</b> takes every issue. Issues fall from {0} a day in week 1 to {1} in week 4 as people learn and fixes land.', RP_ISS[0], RP_ISS[3]), run: function (a) {
        a.text($('side'), hd('Hypercare') + li('Triage issues: patient safety first, then workflow, then wishes.') + li('Publish fixes and tips every day.'));
        paint(a, RP_ALL, RP_I.concat(['side']));
      }, wait: 4000 },
      { line: rpAt('# Takeaway', 'Go-live is a clinical event, not an IT event'), say: 'Treat go-live as a <b>clinical event</b>: patient safety, staffing and downtime plans come first, technology second.', run: function (a) {
        a.text($('side'), hd('Lessons') + li('Reduce outpatient bookings in go-live week.') + li('Clinical leaders, not IT, own the go/no-go.'));
        paint(a, RP_ALL, ['risk', 'side', 'moral']);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hc-er-case': {
      facts: [
        ['ER length of stay', 'arrival to leaving the ER; split by stage to find delays'],
        ['Boarding', 'admitted patients waiting in the ER for a ward bed'],
        ['Fast track', 'a separate stream for low-acuity patients (e.g. JTAS 4–5)'],
        ['Point-of-care testing', 'tests run next to the patient instead of in the central lab'],
        ['Balancing measure', 'a measure that checks a change did not cause harm elsewhere']
      ],
      pitfalls: [
        'Starting with solutions (“more doctors”) before measuring by stage.',
        'Fixing only the ER when the block is ward beds.',
        'Gaming the clock: moving patients to a “waiting area” that is still the ER.',
        'Ignoring balancing measures such as returns within 72 hours.'
      ],
      uses: [
        'A consulting engagement plan: measure, diagnose, pilot, spread.',
        'A bed board built from ADT, cleaning and expected-discharge data.',
        'A weekly flow report for the hospital management meeting.'
      ],
      interview: [
        { q: 'An ER is overcrowded. Where do you start?', a: 'Agree the measure and goal, then pull timestamps by stage for several weeks. Often the biggest delay is admitted patients waiting for ward beds, so the fix is on the wards: earlier discharges and live bed management.' },
        { q: 'What is a balancing measure?', a: 'A measure that shows whether improving one KPI caused harm elsewhere — for an ER, returns within 72 hours, patients leaving without being seen, or safety events.' }
      ]
    },
    'hc-japan': {
      facts: [
        ['国民皆保険', 'universal public health insurance, achieved in 1961'],
        ['高額療養費制度', 'high-cost medical expense benefit: a monthly cap on copays by age and income'],
        ['診療報酬改定', 'revision of the national fee schedule, usually every two years'],
        ['オンライン資格確認', 'online check of insurance eligibility, required in principle from April 2023'],
        ['マイナ保険証', 'the My Number card used as the health insurance card; new old-style cards stopped in December 2024']
      ],
      pitfalls: [
        'Quoting copay rules or caps from memory: they depend on age and income and change over time.',
        'Assuming Japanese hospitals are all digital: many smaller ones are not.',
        'Planning a project without the next fee-schedule revision on the calendar.',
        'Treating national DX deadlines as optional: they shape vendor roadmaps. General education, not legal or financial advice.'
      ],
      uses: [
        'Market sizing for cloud EHR among clinics and small hospitals.',
        'Planning FHIR interfaces for national data sharing.',
        'Explaining Japan’s system to overseas colleagues before a project.'
      ],
      interview: [
        { q: 'Describe Japan’s health insurance system in one minute.', a: 'Universal public insurance since 1961 through employee plans, National Health Insurance and a system for people 75 and over. Patients choose providers freely, pay a copay (most adults 30%) with a monthly cap, and prices come from a national fee schedule revised about every two years.' },
        { q: 'What is driving medical DX in Japan?', a: 'Government plans: online insurance checks and e-prescriptions (2023), the My Number card as insurance card (2024), a national platform to share records using FHIR, and a goal of electronic records almost everywhere by 2030 — plus an ageing population and doctors’ overtime limits.' }
      ]
    },
    'hc-ehr-replace': {
      facts: [
        ['要件定義 → 本番移行', 'Japanese SI phases: requirements, design, build, test, go-live (cut-over)'],
        ['Reconciliation', 'proving migrated data matches the source, by counts and samples'],
        ['Cut-over', 'the planned switch from the old system to the new, with timings and owners'],
        ['Go / no-go', 'a decision point with written criteria before going live'],
        ['Hypercare', 'extra support in the first weeks after go-live (command centre, super-users)']
      ],
      pitfalls: [
        'Migrating everything “to be safe” and running out of time to check what matters.',
        'Too little training for night shifts and part-time staff.',
        'No rehearsal of the cut-over, so the real weekend overruns.',
        'Letting IT alone decide go/no-go instead of clinical leaders.'
      ],
      uses: [
        'A cut-over runbook with minute-by-minute steps and owners.',
        'A migration reconciliation report signed off by clinical users.',
        'A risk register reviewed weekly by the steering committee.'
      ],
      interview: [
        { q: 'What would you migrate from an old EHR?', a: 'What current care needs: patients and IDs, allergies, active medicines and problem lists, after cleaning duplicates. Keep old notes and reports in a read-only viewer, and prove the migration with reconciled counts and clinician checks.' },
        { q: 'How do you reduce go-live risk?', a: 'Rehearse the cut-over, set written go/no-go criteria and a rollback plan, train every user by role, prepare paper downtime forms, reduce bookings in go-live week, and run a command centre with super-users.' }
      ]
    }
  });
})();
