/* Healthcare & Hospitals track — Intermediate lessons (level 'mid'): the electronic record with orders and
 * results, HL7 v2 and FHIR with a sample integration architecture, and hospital KPIs (occupancy, length of
 * stay, waiting times).
 * Stage is 800 x 450 px. NOTES panel; each step finds its note lines by their full text (finder throws if missing).
 * Every step paints its full end state (paint/wires/mark), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: intermediate.css (every class and id prefixed thealthcare-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'thealthcare-m-';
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

  /* ======================= 1. The electronic record, orders and results ======================= */
  var erCode = [
    '# EMR and EHR',
    '- EMR: one hospital’s electronic record',
    '- EHR: a record shared across care settings',
    '- In Japan: 電子カルテ (denshi karute)',
    '',
    '# What is in the record',
    '- Patient ID (MRN), allergies, problems, medicines',
    '- Notes, orders, results, vital signs',
    '',
    '# Orders: CPOE (オーダリング)',
    '- The doctor enters the order in the system',
    '- The system checks doses, allergies and duplicates',
    '',
    '# The order-to-result loop',
    'Ordered → collected → received → resulted → acknowledged',
    '',
    '# Lab turnaround time (5 fictional orders)',
    '- Median 62 min; collection is the slowest step',
    '',
    '# Critical values',
    '- A dangerous result is phoned to the doctor at once',
    '- An unread result is a safety risk',
    '',
    '# Takeaway',
    'One patient, one record: every order must close its loop'
  ];
  var erAt = finder('hc-ehr-orders', erCode);
  /* the record: [section, example, tone] */
  var ER_REC = [['Patient ID (MRN)', 'P0012345', 'blue'], ['Allergies', 'penicillin', 'red'], ['Problems', 'hypertension', 'amber'],
    ['Medicines', 'amlodipine 5 mg', 'purple'], ['Notes', 'doctor, nursing', 'gray'], ['Orders', 'lab, imaging, drugs', 'green'],
    ['Results', 'lab values, reports', 'green'], ['Vital signs', 'BP, pulse, temp.', 'gray']];
  /* the loop: [state, who/where, tone] */
  var ER_LOOP = [['Ordered', 'doctor · CPOE', 'blue'], ['Collected', 'nurse · barcode label', 'amber'], ['Received', 'lab · LIS', 'purple'],
    ['Resulted', 'analyser → LIS → EHR', 'green'], ['Acknowledged', 'doctor reads it', 'gray']];
  /* 5 urgent potassium tests: minutes to [collect, transport & receive, analyse] */
  var ER_TAT = [[30, 10, 22], [24, 8, 20], [45, 12, 21], [28, 9, 22], [35, 11, 23]];
  var median = function (arr) { var s = arr.slice().sort(function (x, y) { return x - y; }); return s[(s.length - 1) / 2]; };
  var ER_TOT = ER_TAT.map(sum), ER_MED = median(ER_TOT);
  var ER_STEPMED = range(3).map(function (j) { return median(ER_TAT.map(function (o) { return o[j]; })); });
  var ER_K = 6.8, ER_LIMIT = 6.0, ER_PER_DAY = 1240, ER_UNREAD = 3;
  if (ER_MED !== 62 || ER_STEPMED.join(',') !== '30,10,22' || Math.max.apply(null, ER_STEPMED) !== ER_STEPMED[0] || !(ER_K > ER_LIMIT) ||
    ER_REC.length !== 8 || ER_LOOP.length !== 5) throw new Error('hc-ehr-orders: data');
  var ER_TONE = ['amber', 'blue', 'purple'], ER_PX = 4;
  var ER_ROWS = keys('rc', 8), ER_L = keys('l', 5), ER_LW = keys('lw', 4);
  var ER_TATI = ['tath', 'tatl', 'tatt'].concat(keys('o', 5), keys('oa', 5), keys('ob', 5), keys('oc', 5), keys('ot', 5));
  var ER_ALL = ER_ROWS.concat(ER_L, ER_TATI, ['rech', 'emr', 'ehr', 'ord', 'crit', 'un', 'side', 'moral']);
  var erLoop = function (a, tones) { ER_LOOP.forEach(function (s, k) { tone(a, 'l' + k, tones[k] || s[2]); }); };
  S.push({
    level: 'mid', id: 'hc-ehr-orders', title: 'The Electronic Record, Orders and Results', pillar: 'Systems', file: 'record.md',
    tag: 'One record per patient, and every <b>order</b> must close its loop: ordered, collected, resulted and <b>read</b>.',
    code: erCode.join('\n'),
    html: svg(range(4).map(function (k) { return wire($('lw' + k), 'M 340 ' + (108 + k * 62) + ' L 340 ' + (124 + k * 62), {}); }).join('')) +
      I($('emr'), 20, 40, hd('EMR · one hospital') + li('Aozora General’s own record: wards, clinics, lab, pharmacy.') +
        li('Built for care <b>inside</b> one organisation.'), { w: 420, cls: 'card blue hidden' }) +
      I($('ehr'), 20, 210, hd('EHR · shared across care') + li('The same patient’s data seen by the hospital, a local clinic, a pharmacy and the patient.') +
        li('Needs <b>standards</b> so different systems can exchange data.'), { w: 420, cls: 'card green hidden' }) +
      I($('rech'), 20, 34, 'Ken Mori · electronic record', { w: 200, cls: P + 'cap hidden' }) +
      ER_REC.map(function (r, k) {
        return I($('rc' + k), 20, 62 + k * 40, r[0] + '<small>' + r[1] + '</small>', { w: 200, h: 34, cls: P + 'row ' + r[2] + ' hidden' });
      }).join('') +
      I($('ord'), 240, 62, hd('New order · Dr. Sato') + li('Potassium + creatinine · urgent') + li('✓ dose · ✓ allergy', 'ok') +
        li('⚠ duplicate: the same test 2 hours ago', 'warn'), { w: 200, cls: 'card blue ' + P + 'side hidden' }) +
      ER_LOOP.map(function (s, k) {
        return I($('l' + k), 240, 62 + k * 62, '<b>' + (k + 1) + ' · ' + s[0] + '</b><small>' + s[1] + '</small>', { w: 200, h: 46, cls: P + 'node ' + s[2] + ' hidden' });
      }).join('') +
      I($('tath'), 20, 44, '5 urgent potassium tests · minutes per step', { w: 420, cls: P + 'cap hidden' }) +
      ER_TAT.map(function (o, k) {
        var y = 80 + k * 44, x = 66;
        var segs = o.map(function (m, j) {
          var w = Math.round(m * ER_PX), h = I($(['oa', 'ob', 'oc'][j] + k), x, y, '<b>' + m + '</b>', { w: w, h: 32, cls: P + 'seg ' + ER_TONE[j] + ' hidden' });
          x += w; return h;
        }).join('');
        return I($('o' + k), 20, y, 'O' + (k + 1), { w: 38, h: 32, cls: P + 'blab hidden' }) + segs +
          I($('ot' + k), x + 6, y, ER_TOT[k] + ' min', { w: 60, h: 32, cls: P + 'blab ' + P + 'tl hidden' });
      }).join('') +
      I($('tatl'), 20, 304, 'collect (amber) · transport & receive (blue) · analyse (purple)', { w: 420, cls: P + 'cap hidden' }) +
      I($('tatt'), 20, 340, f('median TAT {0} min · median steps: collect {1} · receive {2} · analyse {3}', ER_MED, ER_STEPMED[0], ER_STEPMED[1], ER_STEPMED[2]), { w: 420, cls: P + 'tag amber hidden' }) +
      I($('crit'), 20, 62, hd('Critical value') + li(f('Potassium <b>{0}</b> mmol/L', ER_K), 'warn') + li(f('Above the critical limit {0} → phone the doctor now', ER_LIMIT.toFixed(1))) +
        li('The call is logged: who, when, read back.'), { w: 200, cls: 'card red ' + P + 'side hidden' }) +
      I($('un'), 20, 62, hd('Unread results') + li(f('{0} results a day', ER_PER_DAY.toLocaleString('en-US'))) + li(f('{0} still unread after 24 hours', ER_UNREAD), 'warn') +
        li('Each one is a missed follow-up waiting to happen.'), { w: 200, cls: 'card amber ' + P + 'side hidden' }) +
      side('side') +
      moral('moral', 'One patient, one record — and every order closes its loop'),
    steps: [
      { line: erAt('# EMR and EHR', '- EMR: one hospital’s electronic record', '- EHR: a record shared across care settings', '- In Japan: 電子カルテ (denshi karute)'), say: 'An <b>EMR</b> is one hospital’s electronic record; an <b>EHR</b> follows the patient across hospitals, clinics and pharmacies.', run: function (a) {
        a.text($('side'), hd('Two words, often mixed') + li('People often say “EHR” for both.') + li('In Japan the hospital system is the <b>電子カルテ</b> (electronic chart).') +
          li('Sharing between organisations is newer and needs standards (next lesson).'));
        paint(a, ER_ALL, ['emr', 'ehr', 'side']); wires(a, ER_LW, []);
        a.send($('emr'), $('ehr'), 'summary');
      }, wait: 3800 },
      { line: erAt('# What is in the record', '- Patient ID (MRN), allergies, problems, medicines'), say: 'Everything hangs on one <b>patient ID</b> (MRN, medical record number). Then the safety basics: allergies, problems, medicines.', run: function (a) {
        a.text($('side'), hd('One patient, one ID') + li('A <b>duplicate</b> record splits the history: an allergy in one copy is missing from the other.') +
          li('Registration staff search before creating a new ID.'));
        paint(a, ER_ALL, ER_ROWS.slice(0, 4).concat(['rech', 'side'])); wires(a, ER_LW, []);
        a.flash($('rc1'));
      }, wait: 3800 },
      { line: erAt('- Notes, orders, results, vital signs'), say: 'Then the daily flow: <b>notes</b>, <b>orders</b>, <b>results</b> and vital signs — written by doctors, nurses, pharmacists and the lab.', run: function (a) {
        a.text($('side'), hd('Structured or free text') + li('<b>Structured</b> data (codes, numbers) can be checked, charted and shared.') +
          li('<b>Free text</b> notes carry the reasoning, but are hard for systems to use.'));
        paint(a, ER_ALL, ER_ROWS.concat(['rech', 'side'])); wires(a, ER_LW, []);
      }, wait: 3800 },
      { line: erAt('# Orders: CPOE (オーダリング)', '- The doctor enters the order in the system', '- The system checks doses, allergies and duplicates'), say: 'With <b>CPOE</b> (computerised order entry) the doctor orders in the system, which checks doses, allergies and <b>duplicates</b> before anything happens.', run: function (a) {
        a.text($('side'), hd('Why CPOE') + li('No handwriting to misread.') + li('Checks run at the moment of ordering.') +
          li('Too many warnings → people click through them (alert fatigue).'));
        paint(a, ER_ALL, ER_ROWS.concat(['rech', 'ord', 'side'])); wires(a, ER_LW, []);
        a.flash($('ord'));
      }, wait: 4000 },
      { line: erAt('# The order-to-result loop', 'Ordered → collected → received → resulted → acknowledged'), say: 'An order moves through <b>five states</b>: ordered, collected, received by the lab, resulted — and acknowledged by the doctor.', run: function (a) {
        a.text($('side'), hd('Each state has a timestamp') + li('Barcode labels tie the sample to the patient.') +
          li('The lab system (<b>LIS</b>) sends the result back to the record.'));
        erLoop(a, []);
        paint(a, ER_ALL, ER_ROWS.concat(ER_L, ['rech', 'side'])); wires(a, ER_LW, ER_LW);
        range(4).forEach(function (k) { a.later(k * 380, function () { a.send($('l' + k), $('l' + (k + 1)), '▪'); }); });
      }, wait: 4000 },
      { line: erAt('# Lab turnaround time (5 fictional orders)', '- Median 62 min; collection is the slowest step'), say: f('The timestamps give the <b>turnaround time</b> (TAT): a median of {0} minutes — and the slowest step is not the lab but <b>collection</b> ({1} min).', ER_MED, ER_STEPMED[0]), run: function (a) {
        a.text($('side'), hd('Read the steps, not just the total') + li('The analyser takes about 20 minutes every time.') +
          li('Collection varies most: the nurse is busy, the label printer is far away.') + li('Fix the slowest, most variable step first.'));
        paint(a, ER_ALL, ER_TATI.concat(['side'])); wires(a, ER_LW, []);
        a.flash($$(keys('oa', 5)));
      }, wait: 4200 },
      { line: erAt('# Critical values', '- A dangerous result is phoned to the doctor at once'), say: f('Potassium {0} is above the critical limit, so the lab <b>phones the doctor</b> at once instead of waiting for someone to look.', ER_K), run: function (a) {
        a.text($('side'), hd('Do not rely on the screen') + li('Critical values are pushed: a call, logged and read back.') +
          li('Each hospital sets its own list of critical limits.'));
        erLoop(a, { 3: 'red' });
        paint(a, ER_ALL, ER_L.concat(['crit', 'side'])); wires(a, ER_LW, ER_LW);
        a.send($('l3'), $('crit'), '☎');
      }, wait: 4000 },
      { line: erAt('- An unread result is a safety risk'), say: f('Of {0} results a day, {1} were still <b>unread</b> after 24 hours. The loop is only closed when someone acts on the result.', ER_PER_DAY.toLocaleString('en-US'), ER_UNREAD), run: function (a) {
        a.text($('side'), hd('Close the loop') + li('An inbox of unread results per doctor.') + li('Escalate when a result is unread for too long.') +
          li('Especially results that arrive after discharge.'));
        erLoop(a, { 4: 'amber' });
        paint(a, ER_ALL, ER_L.concat(['un', 'side'])); wires(a, ER_LW, ER_LW);
        a.flash($('l4'));
      }, wait: 4000 },
      { line: erAt('# Takeaway', 'One patient, one record: every order must close its loop'), say: 'The record is <b>one ID, one history</b>, and orders are loops with timestamps: that is what hospital systems are built around.', run: function (a) {
        a.text($('side'), hd('For IT people') + li('Most hospital interfaces carry <b>orders</b> and <b>results</b>.') + li('Next: how systems exchange them (HL7 v2 and FHIR).'));
        erLoop(a, { 4: 'green' });
        paint(a, ER_ALL, ER_ROWS.concat(ER_L, ['rech', 'side', 'moral'])); wires(a, ER_LW, ER_LW);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. HL7 v2 and FHIR ======================= */
  var hlCode = [
    '# A hospital is many systems',
    '- Registration (ADT), EHR, lab (LIS), imaging (RIS/PACS)',
    '- Pharmacy, claims (レセコン), data warehouse, patient app',
    '- Point to point: every pair needs its own interface',
    '- An interface engine routes messages between them',
    '',
    '# HL7 v2: event messages',
    '- Something happens → a message is pushed',
    '- ADT^A01 admit · ADT^A03 discharge · ORU^R01 result',
    '',
    '# Inside an HL7 v2 message',
    '- Segments (lines), fields split by |, parts by ^',
    '- MSH header: who sent it, to whom, when, what event',
    '- PID patient · PV1 visit',
    '',
    '# FHIR: resources over a web API',
    '- Patient, Encounter, Observation, ServiceRequest …',
    '- REST over HTTPS, data as JSON',
    '',
    '# v2 or FHIR?',
    '- v2: event push inside the hospital, very common',
    '- FHIR: APIs for apps and sharing between organisations',
    '',
    '# Japan (as of 2025)',
    '- SS-MIX2: a standard data store built on HL7 v2.5',
    '- JP Core: Japanese FHIR base profiles',
    '- National record sharing is being built on FHIR',
    '',
    '# Takeaway',
    'Standards let systems change without rewiring everything'
  ];
  var hlAt = finder('hc-hl7-fhir', hlCode);
  /* systems: [name, role, tone, x, y] */
  var HL_SYS = [['ADT', 'registration', 'blue', 20, 40], ['EHR', '電子カルテ', 'green', 165, 40], ['LIS', 'lab', 'purple', 310, 40],
    ['DWH', 'data warehouse', 'gray', 20, 180], ['App', 'patient app', 'amber', 310, 180],
    ['RIS/PACS', 'imaging', 'purple', 20, 320], ['Pharmacy', 'drugs', 'red', 165, 320], ['Claims', 'レセコン', 'amber', 310, 320]];
  var HL_N = HL_SYS.length, HL_PAIRS = HL_N * (HL_N - 1) / 2;
  var HL_C = HL_SYS.map(function (s) { return [s[3] + 65, s[4] + 26]; }), HL_E = [230, 206];
  var HL_PP = []; range(HL_N).forEach(function (i) { range(HL_N).forEach(function (j) { if (j > i) HL_PP.push([i, j]); }); });
  /* a fictional admit message */
  var HL_MSG = [
    'MSH|^~\\&|ADT|AOZORA|LIS|AOZORA|20250115093000||ADT^A01|MSG0001|P|2.5',
    'PID|1||P0012345^^^AOZORA^MR||MORI^KEN||19670302|M',
    'PV1|1|I|W5^512^1||||D123^SATO^YUKI'
  ];
  var hlF = function (seg, n) {                    /* field n of a segment (MSH counts the | itself as field 1) */
    var parts = HL_MSG[seg].split('|');
    return seg === 0 ? parts[n - 1] : parts[n];
  };
  /* decoded fields: [segment, field number, label, meaning] */
  var HL_DEC = [
    [0, 3, 'MSH-3', 'sending system: ADT (registration)'], [0, 5, 'MSH-5', 'receiving system: LIS (lab)'],
    [0, 7, 'MSH-7', 'time: 2025-01-15 09:30'], [0, 9, 'MSH-9', 'event: ADT^A01 = admit'], [0, 12, 'MSH-12', 'HL7 version 2.5'],
    [1, 3, 'PID-3', 'patient ID (MRN)'], [1, 5, 'PID-5', 'name: family ^ given'], [1, 7, 'PID-7', 'date of birth'],
    [2, 2, 'PV1-2', 'class: I = inpatient'], [2, 3, 'PV1-3', 'bed: ward ^ room ^ bed'], [2, 7, 'PV1-7', 'attending doctor']];
  var HL_JSON = ['GET /Patient/P0012345', '{', '  "resourceType": "Patient",', '  "id": "P0012345",', '  "name": [{ "family": "Mori" }],',
    '  "gender": "male",', '  "birthDate": "1967-03-02"', '}'];
  var HL_DOB = hlF(1, 7);
  if (HL_PAIRS !== 28 || hlF(0, 9) !== 'ADT^A01' || hlF(0, 12) !== '2.5' || hlF(1, 3).split('^')[0] !== 'P0012345' ||
    hlF(2, 2) !== 'I' || hlF(2, 7).split('^')[0] !== 'D123' || HL_JSON[6].indexOf(HL_DOB.slice(0, 4) + '-' + HL_DOB.slice(4, 6) + '-' + HL_DOB.slice(6)) < 0 ||
    HL_JSON[0].indexOf(hlF(1, 3).split('^')[0]) < 0) throw new Error('hc-hl7-fhir: data');
  /* message HTML with the fields of `hl` ([seg, n] pairs) highlighted */
  var hlMsg = function (hl) {
    return HL_MSG.map(function (line, seg) {
      var parts = line.split('|');
      return parts.map(function (p, i) {
        var n = seg === 0 ? i + 1 : i;
        var on = hl.some(function (h) { return h[0] === seg && h[1] === n; }) && !(seg === 0 && i === 0);
        return '<i' + (on ? ' class="' + P + 'hl"' : '') + '>' + p.replace(/&/g, '&amp;') + '</i>';
      }).join('|');
    }).join('\n');
  };
  var hlDec = function (from, to) {
    return HL_DEC.slice(from, to).map(function (d) { return li('<b>' + d[2] + '</b> ' + hlF(d[0], d[1]).replace(/&/g, '&amp;') + ' → ' + d[3]); }).join('');
  };
  var HL_NODES = keys('s', HL_N), HL_PPW = keys('pp', HL_PAIRS), HL_HUB = keys('hb', HL_N);
  var HL_W = HL_PPW.concat(HL_HUB);
  var HL_ALL = HL_NODES.concat(['eng', 'msg', 'dec', 'json', 'cv2', 'cfh', 'cnt', 'side', 'moral']);
  var HL_DIAG = HL_NODES.concat(['eng']);
  S.push({
    level: 'mid', id: 'hc-hl7-fhir', title: 'HL7 v2 and FHIR: How Hospital Systems Talk', pillar: 'Integration', file: 'interfaces.md',
    tag: 'Hospital systems exchange <b>HL7 v2</b> event messages inside the hospital and, more and more, <b>FHIR</b> APIs between organisations.',
    code: hlCode.join('\n'),
    html: svg(HL_PP.map(function (p, k) { return wire($('pp' + k), 'M ' + HL_C[p[0]].join(' ') + ' L ' + HL_C[p[1]].join(' '), { marker: 'none' }); }).join('') +
        HL_C.map(function (c, k) { return wire($('hb' + k), 'M ' + c.join(' ') + ' L ' + HL_E.join(' '), { marker: 'none' }); }).join('')) +
      HL_SYS.map(function (s, k) {
        return I($('s' + k), s[3], s[4], '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 130, h: 52, cls: P + 'node ' + s[2] + ' hidden' });
      }).join('') +
      I($('eng'), 165, 180, '<b>Interface engine</b><small>routes and maps</small>', { w: 130, h: 52, cls: P + 'node ' + P + 'on green hidden' }) +
      I($('msg'), 20, 40, '', { w: 760, cls: 'card gray ' + P + 'msg hidden' }) +
      I($('dec'), 20, 166, '', { w: 760, cls: 'card amber ' + P + 'side ' + P + 'big hidden' }) +
      I($('json'), 470, 40, hd('FHIR · read one Patient') + '<div class="' + P + 'json">' + HL_JSON.join('\n').replace(/"(\w+)":/g, '"<b>$1</b>":') + '</div>', { w: 310, cls: 'card blue hidden' }) +
      I($('cv2'), 20, 40, hd('HL7 v2 · since the late 1980s') + li('Pushes <b>events</b>: admit, transfer, order, result.') +
        li('Inside the hospital, through the interface engine.') + li('Flexible, so each site uses it a little differently.'), { w: 420, cls: 'card amber hidden' }) +
      I($('cfh'), 20, 220, hd('FHIR · web APIs') + li('Small <b>resources</b> read and written over HTTPS as JSON.') +
        li('Suits apps, portals and sharing between organisations.') + li('Profiles (e.g. JP Core) fix the local rules.'), { w: 420, cls: 'card blue hidden' }) +
      I($('cnt'), 20, 250, '', { w: 130, cls: P + 'tag red hidden' }) +
      side('side') +
      moral('moral', 'Standards let systems change without rewiring everything'),
    steps: [
      { line: hlAt('# A hospital is many systems', '- Registration (ADT), EHR, lab (LIS), imaging (RIS/PACS)', '- Pharmacy, claims (レセコン), data warehouse, patient app'), say: f('A hospital runs <b>many systems</b> — here {0} — from registration to claims. They all need the same patient, orders and results.', HL_N), run: function (a) {
        a.text($('side'), hd('Who needs what') + li('<b>ADT</b> (admit, discharge, transfer): who is where.') + li('<b>LIS</b>, <b>RIS/PACS</b>: lab and imaging.') +
          li('<b>Claims</b> (レセコン): turns care into the monthly claim.') + li('<b>DWH</b>: data warehouse for KPIs and research.'));
        paint(a, HL_ALL, HL_NODES.concat(['side'])); wires(a, HL_W, []);
      }, wait: 3800 },
      { line: hlAt('- Point to point: every pair needs its own interface'), say: f('Wire every system to every other and {0} systems need <b>{1} interfaces</b>. Each one breaks when either side changes.', HL_N, HL_PAIRS), run: function (a) {
        a.text($('side'), hd('Point to point') + li(f('n × (n − 1) ÷ 2 = {0} × {1} ÷ 2 = <b>{2}</b>', HL_N, HL_N - 1, HL_PAIRS)) +
          li('Replace one system and you rebuild many interfaces.'));
        a.text($('cnt'), f('{0} links', HL_PAIRS));
        paint(a, HL_ALL, HL_NODES.concat(['side', 'cnt'])); wires(a, HL_W, HL_PPW);
      }, wait: 3800 },
      { line: hlAt('- An interface engine routes messages between them'), say: f('An <b>interface engine</b> sits in the middle: each system connects once, so {0} links instead of {1}.', HL_N, HL_PAIRS), run: function (a) {
        a.text($('side'), hd('Hub and spoke') + li('The engine <b>routes</b> each message to the systems that need it.') +
          li('It <b>maps</b> codes and formats between them.') + li('It queues messages when a system is down.'));
        paint(a, HL_ALL, HL_DIAG.concat(['side'])); wires(a, HL_W, HL_HUB);
      }, wait: 3800 },
      { line: hlAt('# HL7 v2: event messages', '- Something happens → a message is pushed', '- ADT^A01 admit · ADT^A03 discharge · ORU^R01 result'), say: 'In <b>HL7 v2</b>, an event triggers a message: Mr. Mori is admitted, so ADT pushes <b>ADT^A01</b> to every system that needs it.', run: function (a) {
        a.text($('side'), hd('Common events') + li('<b>ADT^A01</b> admit · <b>A02</b> transfer · <b>A03</b> discharge') +
          li('Orders go to the lab; <b>ORU^R01</b> brings results back.') + li('Each receiver replies with an acknowledgement (ACK).'));
        paint(a, HL_ALL, HL_DIAG.concat(['side'])); wires(a, HL_W, HL_HUB);
        a.send($('s0'), $('eng'), 'ADT^A01');
        [1, 2, 6, 7].forEach(function (t, k) { a.later(700 + k * 250, function () { a.send($('eng'), $('s' + t), 'A01'); }); });
      }, wait: 4000 },
      { line: hlAt('# Inside an HL7 v2 message', '- Segments (lines), fields split by |, parts by ^', '- MSH header: who sent it, to whom, when, what event'), say: 'The message is plain text: one <b>segment</b> per line, fields split by <b>|</b>. The <b>MSH</b> header says who sent it, to whom, when, and which event.', run: function (a) {
        a.text($('msg'), hlMsg(HL_DEC.slice(0, 5).map(function (d) { return [d[0], d[1]]; })));
        a.text($('dec'), hd('MSH · message header') + hlDec(0, 5));
        paint(a, HL_ALL, ['msg', 'dec']); wires(a, HL_W, []);
      }, wait: 4200 },
      { line: hlAt('- PID patient · PV1 visit'), say: '<b>PID</b> carries the patient (ID, name, birth date); <b>PV1</b> the visit (inpatient, ward 5, room 512, bed 1, attending doctor).', run: function (a) {
        a.text($('msg'), hlMsg(HL_DEC.slice(5).map(function (d) { return [d[0], d[1]]; })));
        a.text($('dec'), hd('PID = patient · PV1 = visit') + hlDec(5, HL_DEC.length));
        paint(a, HL_ALL, ['msg', 'dec']); wires(a, HL_W, []);
      }, wait: 4200 },
      { line: hlAt('# FHIR: resources over a web API', '- Patient, Encounter, Observation, ServiceRequest …', '- REST over HTTPS, data as JSON'), say: '<b>FHIR</b> works like a modern web API: an app asks for a <b>resource</b> such as a Patient and gets JSON back.', run: function (a) {
        paint(a, HL_ALL, HL_DIAG.concat(['json'])); wires(a, HL_W, HL_HUB);
        a.send($('s4'), $('s1'), 'GET');
        a.later(800, function () { a.send($('s1'), $('s4'), 'JSON'); });
      }, wait: 4000 },
      { line: hlAt('# v2 or FHIR?', '- v2: event push inside the hospital, very common', '- FHIR: APIs for apps and sharing between organisations'), say: 'Most hospitals use <b>both</b>: v2 for events inside the walls, FHIR for apps and for sharing with other organisations.', run: function (a) {
        a.text($('side'), hd('Not either/or') + li('v2 interfaces run for decades; few hospitals rip them out.') +
          li('New projects add FHIR APIs at the edges first.'));
        paint(a, HL_ALL, ['cv2', 'cfh', 'side']); wires(a, HL_W, []);
      }, wait: 4000 },
      { line: hlAt('# Japan (as of 2025)', '- SS-MIX2: a standard data store built on HL7 v2.5', '- JP Core: Japanese FHIR base profiles', '- National record sharing is being built on FHIR'), say: 'In Japan, <b>SS-MIX2</b> stores data in an HL7 v2.5-based format, and national record sharing is being built on <b>FHIR</b> with Japanese profiles.', run: function (a) {
        a.text($('side'), hd('Japan in short') + li('<b>SS-MIX2</b>: many hospitals already export data this way.') +
          li('<b>JP Core</b>: base FHIR profiles for Japan.') + li('Government medical DX plans use FHIR to share summaries between hospitals.'));
        paint(a, HL_ALL, HL_DIAG.concat(['side'])); wires(a, HL_W, HL_HUB);
      }, wait: 4000 },
      { line: hlAt('# Takeaway', 'Standards let systems change without rewiring everything'), say: 'With an engine and <b>standards</b>, one system can be replaced without rewiring the hospital.', run: function (a) {
        a.text($('side'), hd('In a project') + li('List every interface: message type, direction, volume.') + li('Test them all before go-live — they break most often.'));
        paint(a, HL_ALL, HL_DIAG.concat(['side', 'moral'])); wires(a, HL_W, HL_HUB);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Hospital KPIs ======================= */
  var kpCode = [
    '# Why KPIs',
    '- Beds, staff and time are the scarce resources',
    '- A KPI turns daily data into one number to manage',
    '',
    '# Bed occupancy (病床稼働率)',
    'occupied bed-days ÷ (beds × days)',
    '- 7,830 ÷ (300 × 30) = 87.0%',
    '',
    '# Average length of stay (平均在院日数)',
    'inpatient days ÷ discharges',
    '- 7,830 ÷ 580 = 13.5 days',
    '',
    '# Beds and stay are linked',
    '- Patients in beds = admissions per day × ALOS',
    '- One day shorter stay frees about 19 beds',
    '',
    '# ER door-to-doctor time',
    '- Use the median, not the mean',
    '- Median 25 min; one 190-min case pulls the mean to 42',
    '',
    '# A KPI needs a target and an owner',
    '- Too high an occupancy leaves no room for emergencies',
    '',
    '# Takeaway',
    'Measure flow, not just volume: beds, stay and waits'
  ];
  var kpAt = finder('hc-kpis', kpCode);
  var KP_BEDS = 300, KP_DAYS = 30, KP_BEDDAYS = 7830, KP_DIS = 580;
  var KP_CAP = KP_BEDS * KP_DAYS, KP_OCC = (100 * KP_BEDDAYS / KP_CAP).toFixed(1), KP_ALOS = (KP_BEDDAYS / KP_DIS).toFixed(1);
  var KP_ADM = KP_DIS / KP_DAYS, KP_CENSUS = KP_BEDDAYS / KP_DAYS, KP_TARGET = 90, KP_NEED = Math.round(KP_CENSUS / (KP_TARGET / 100));
  var KP_CENSUS2 = KP_ADM * (KP_BEDDAYS / KP_DIS - 1), KP_FREED = Math.round(KP_CENSUS - KP_CENSUS2);
  /* ten sample stays (days) with the same average */
  var KP_STAYS = [3, 5, 7, 8, 10, 12, 14, 18, 21, 37];
  var KP_SAVG = (sum(KP_STAYS) / KP_STAYS.length).toFixed(1);
  /* ER door-to-doctor minutes, 9 patients */
  var KP_ER = [12, 18, 20, 22, 25, 27, 30, 35, 190];
  var KP_MED = KP_ER.slice().sort(function (x, y) { return x - y; })[4], KP_MEAN = Math.round(sum(KP_ER) / KP_ER.length);
  /* targets (fictional): [KPI, value, unit, target text, status tone] */
  var KP_T = [['Bed occupancy', KP_OCC + '%', 'target 85–90%', 'green'], ['ALOS', KP_ALOS, 'target 12.0 days', 'amber'], ['Door-to-doctor', KP_MED + ' min', 'target ≤ 30 min (median)', 'green']];
  if (KP_OCC !== '87.0' || KP_ALOS !== '13.5' || KP_CENSUS !== 261 || KP_NEED !== 290 || KP_FREED !== 19 || Math.round(KP_CENSUS2) !== 242 ||
    KP_SAVG !== KP_ALOS || KP_MED !== 25 || KP_MEAN !== 42 || Math.max.apply(null, KP_ER) !== 190) throw new Error('hc-kpis: data');
  var KP_TILES = keys('k', 3), KP_SB = keys('sb', 10), KP_E = keys('e', 9), KP_ET = keys('et', 5);
  var KP_ERI = KP_E.concat(KP_ET, ['eh', 'eax', 'emd', 'emdl', 'emn', 'emnl']);
  var KP_ALL = KP_TILES.concat(KP_SB, KP_ERI, ['occh', 'cap', 'occ', 'sth', 'lin', 'lward', 'lout', 'ltag', 'lfree', 'tgt', 'side', 'moral']);
  var KP_LW = ['lw0', 'lw1'];
  var EX = function (m) { return Math.round(20 + m * 2.1); };
  /* tiles: which are filled in, and whether to show targets */
  var kpTiles = function (a, filled, targets) {
    var vals = [[KP_OCC + '%', 'occupied ÷ available'], [KP_ALOS + ' d', 'days ÷ discharges'], [KP_MED + ' min', 'median']];
    ['Bed occupancy', 'Average length of stay', 'ER door-to-doctor'].forEach(function (n, k) {
      var on = filled.indexOf(k) >= 0;
      a.text($('k' + k), '<small>' + n + '</small><b>' + (on ? vals[k][0] : '?') + '</b><em>' + (targets ? KP_T[k][2] : on ? vals[k][1] : '') + '</em>');
      tone(a, 'k' + k, targets ? KP_T[k][3] : on ? 'blue' : 'gray');
    });
  };
  S.push({
    level: 'mid', id: 'hc-kpis', title: 'Hospital KPIs: Beds, Stay and Waits', pillar: 'KPIs', file: 'kpis.md',
    tag: 'Three numbers run a hospital’s flow: <b>bed occupancy</b>, <b>length of stay</b> and <b>waiting time</b> — and they are linked.',
    code: kpCode.join('\n'),
    html: svg(wire($('lw0'), 'M 140 222 L 168 222', {}) + wire($('lw1'), 'M 292 222 L 318 222', {})) +
      KP_TILES.map(function (k, i) { return I($(k), 20 + i * 145, 30, '', { w: 130, h: 112, cls: P + 'tile gray hidden' }); }).join('') +
      I($('occh'), 20, 160, f('Aozora General · {0} days · {1} beds', KP_DAYS, KP_BEDS), { w: 420, cls: P + 'cap hidden' }) +
      I($('cap'), 20, 190, '<span>' + f('available {0} bed-days', KP_CAP.toLocaleString('en-US')) + '</span>', { w: 420, h: 38, cls: P + 'bar gray hidden' }) +
      I($('occ'), 20, 238, '<span>' + f('occupied {0}', KP_BEDDAYS.toLocaleString('en-US')) + '</span>', { w: Math.round(420 * KP_BEDDAYS / KP_CAP), h: 38, cls: P + 'bar blue hidden' }) +
      I($('sth'), 20, 150, f('10 sample stays (days) · average {0}', KP_SAVG), { w: 420, cls: P + 'cap hidden' }) +
      KP_STAYS.map(function (d, k) { return I($('sb' + k), 20, 176 + k * 21, '<span>' + d + '</span>', { w: Math.max(30, d * 10), h: 17, cls: P + 'bar purple hidden' }); }).join('') +
      I($('lin'), 20, 190, '<b>' + KP_ADM.toFixed(1) + '</b><small>admissions per day</small>', { w: 120, h: 64, cls: P + 'node blue hidden' }) +
      I($('lward'), 170, 180, '<b>' + KP_CENSUS + '</b><small>patients in beds on an average day</small>', { w: 120, h: 84, cls: P + 'node ' + P + 'on purple hidden' }) +
      I($('lout'), 320, 190, '<b>' + KP_ADM.toFixed(1) + '</b><small>discharges per day</small>', { w: 120, h: 64, cls: P + 'node green hidden' }) +
      I($('ltag'), 20, 282, f('{0} per day × ALOS {1} = {2} in beds · ÷ {3}% target = {4} beds needed', KP_ADM.toFixed(1), KP_ALOS, KP_CENSUS, KP_TARGET, KP_NEED), { w: 420, cls: P + 'tag purple hidden' }) +
      I($('lfree'), 20, 336, f('ALOS {0} instead of {1} → {2} in beds → {3} beds freed', (KP_BEDDAYS / KP_DIS - 1).toFixed(1), KP_ALOS, Math.round(KP_CENSUS2), KP_FREED), { w: 420, cls: P + 'tag green hidden' }) +
      I($('eh'), 20, 156, 'ER door-to-doctor, 9 patients (minutes)', { w: 420, cls: P + 'cap hidden' }) +
      I($('eax'), 20, 304, '', { w: 420, h: 2, cls: P + 'axis hidden' }) +
      [0, 50, 100, 150, 200].map(function (m, k) { return I($('et' + k), EX(m) - 15, 312, String(m), { w: 30, cls: P + 'ax hidden' }); }).join('') +
      KP_ER.map(function (m, k) { return I($('e' + k), EX(m) - 7, 282 - (k % 2) * 16, '', { w: 14, h: 14, cls: P + 'dot ' + (m > 100 ? 'red' : 'blue') + ' hidden' }); }).join('') +
      I($('emd'), EX(KP_MED), 200, '', { w: 0, h: 100, cls: P + 'vline green hidden' }) +
      I($('emn'), EX(sum(KP_ER) / KP_ER.length), 222, '', { w: 0, h: 78, cls: P + 'vline amber hidden' }) +
      I($('emdl'), EX(KP_MED) - 40, 184, f('median {0}', KP_MED), { w: 80, cls: P + 'mk green hidden', style: 'text-align:right' }) +
      I($('emnl'), EX(sum(KP_ER) / KP_ER.length) + 6, 214, f('mean {0}', KP_MEAN), { w: 90, cls: P + 'mk amber hidden' }) +
      I($('tgt'), 20, 166, 'Very high occupancy leaves no free bed for the next emergency; many hospitals aim for roughly 85–90%.', { w: 420, cls: P + 'tag amber hidden' }) +
      side('side') +
      moral('moral', 'Measure flow, not just volume: beds, stay and waits'),
    steps: [
      { line: kpAt('# Why KPIs', '- Beds, staff and time are the scarce resources', '- A KPI turns daily data into one number to manage'), say: 'A hospital cannot easily add beds or staff, so it manages how well it <b>uses</b> them. Three KPIs (key performance indicators) do most of the work.', run: function (a) {
        a.text($('side'), hd('Three questions') + li('Are the beds used? → <b>occupancy</b>') + li('How long do patients stay? → <b>ALOS</b>') + li('How long do they wait? → <b>waiting time</b>'));
        kpTiles(a, [], false);
        paint(a, KP_ALL, KP_TILES.concat(['side'])); wires(a, KP_LW, []);
      }, wait: 3600 },
      { line: kpAt('# Bed occupancy (病床稼働率)', 'occupied bed-days ÷ (beds × days)', '- 7,830 ÷ (300 × 30) = 87.0%'), say: f('<b>Bed occupancy</b> = occupied bed-days ÷ available bed-days: {0} ÷ {1} = <b>{2}%</b>.', KP_BEDDAYS.toLocaleString('en-US'), KP_CAP.toLocaleString('en-US'), KP_OCC), run: function (a) {
        a.text($('side'), hd('Bed occupancy · 病床稼働率') + li('A <b>bed-day</b> = one bed used for one day (counted at midnight).') +
          li(f('Available: {0} beds × {1} days = {2}.', KP_BEDS, KP_DAYS, KP_CAP.toLocaleString('en-US'))));
        kpTiles(a, [0], false);
        paint(a, KP_ALL, KP_TILES.concat(['occh', 'cap', 'occ', 'side'])); wires(a, KP_LW, []);
        a.flash($('k0'));
      }, wait: 4000 },
      { line: kpAt('# Average length of stay (平均在院日数)', 'inpatient days ÷ discharges', '- 7,830 ÷ 580 = 13.5 days'), say: f('<b>Average length of stay</b> (ALOS) = inpatient days ÷ discharges: {0} ÷ {1} = <b>{2} days</b>.', KP_BEDDAYS.toLocaleString('en-US'), KP_DIS, KP_ALOS), run: function (a) {
        a.text($('side'), hd('ALOS · 平均在院日数') + li('Stays are uneven: a few long stays raise the average a lot.') +
          li('Japan’s official statistic divides by the average of admissions and discharges; be clear which formula you use.'));
        kpTiles(a, [0, 1], false);
        paint(a, KP_ALL, KP_TILES.concat(KP_SB, ['sth', 'side'])); wires(a, KP_LW, []);
        a.flash($('sb9'));
      }, wait: 4200 },
      { line: kpAt('# Beds and stay are linked', '- Patients in beds = admissions per day × ALOS'), say: f('Beds and stay are linked: {0} admissions a day × {1} days = <b>{2} patients</b> in beds on an average day.', KP_ADM.toFixed(1), KP_ALOS, KP_CENSUS), run: function (a) {
        a.text($('side'), hd('Little’s law') + li('In a steady flow: <b>number inside = arrivals per day × days inside</b>.') +
          li(f('To keep occupancy at {0}%, the hospital needs about {1} beds.', KP_TARGET, KP_NEED)));
        kpTiles(a, [0, 1], false);
        paint(a, KP_ALL, KP_TILES.concat(['lin', 'lward', 'lout', 'ltag', 'side'])); wires(a, KP_LW, KP_LW);
        a.send($('lin'), $('lward'), '+19');
        a.later(700, function () { a.send($('lward'), $('lout'), '−19'); });
      }, wait: 4200 },
      { line: kpAt('- One day shorter stay frees about 19 beds'), say: f('Cut the average stay by one day and about <b>{0} beds</b> free up — the same as building a small ward.', KP_FREED), run: function (a) {
        a.text($('side'), hd('Why ALOS matters') + li('Earlier discharge planning, weekend discharges and faster tests shorten stays.') +
          li('Under per-day (DPC) payment, the length of stay also changes revenue — check both sides.'));
        kpTiles(a, [0, 1], false);
        paint(a, KP_ALL, KP_TILES.concat(['lin', 'lward', 'lout', 'ltag', 'lfree', 'side'])); wires(a, KP_LW, KP_LW);
        a.flash($('lfree'));
      }, wait: 4000 },
      { line: kpAt('# ER door-to-doctor time', '- Use the median, not the mean'), say: 'Waiting times are <b>skewed</b>: most are short, a few are very long. Plot them before you average them.', run: function (a) {
        a.text($('side'), hd('Door-to-doctor') + li('From arrival at the ER door to the first doctor assessment.') + li('Both timestamps must be recorded reliably.'));
        kpTiles(a, [0, 1], false);
        paint(a, KP_ALL, KP_TILES.concat(KP_E, KP_ET, ['eh', 'eax', 'side'])); wires(a, KP_LW, []);
      }, wait: 3800 },
      { line: kpAt('- Median 25 min; one 190-min case pulls the mean to 42'), say: f('The <b>median</b> is {0} minutes. One {1}-minute case pulls the <b>mean</b> to {2}: report the median, and look at the long cases one by one.', KP_MED, Math.max.apply(null, KP_ER), KP_MEAN), run: function (a) {
        a.text($('side'), hd('Median and the tail') + li('Median: the middle patient’s wait.') + li('Also watch the 90th percentile: how bad is it for the unlucky ones?'));
        kpTiles(a, [0, 1, 2], false);
        paint(a, KP_ALL, KP_TILES.concat(KP_ERI, ['side'])); wires(a, KP_LW, []);
        a.flash($('e8'));
      }, wait: 4200 },
      { line: kpAt('# A KPI needs a target and an owner', '- Too high an occupancy leaves no room for emergencies'), say: 'A KPI is only useful with a <b>target</b> and an <b>owner</b>. Higher is not always better: a hospital at 100% cannot admit the next emergency.', run: function (a) {
        a.text($('side'), hd('Targets (fictional)') + li('Occupancy: bed management team.') + li('ALOS: ward and discharge planning teams.') + li('Door-to-doctor: ER lead.'));
        kpTiles(a, [0, 1, 2], true);
        paint(a, KP_ALL, KP_TILES.concat(['tgt', 'side'])); wires(a, KP_LW, []);
      }, wait: 4200 },
      { line: kpAt('# Takeaway', 'Measure flow, not just volume: beds, stay and waits'), say: 'Count fewer things, but the right ones: <b>beds, stay and waits</b> show whether patients flow.', run: function (a) {
        a.text($('side'), hd('Where the data comes from') + li('ADT events: admissions, transfers, discharges.') + li('ER and clinic timestamps.') + li('A data warehouse joins them every night.'));
        kpTiles(a, [0, 1, 2], true);
        paint(a, KP_ALL, KP_TILES.concat(['lin', 'lward', 'lout', 'ltag', 'side', 'moral'])); wires(a, KP_LW, KP_LW);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hc-ehr-orders': {
      facts: [
        ['EMR / EHR', 'electronic medical record (one organisation) / electronic health record (shared across care settings)'],
        ['MRN', 'medical record number: the patient’s ID inside a hospital'],
        ['CPOE', 'computerised provider order entry; in Japan オーダリングシステム'],
        ['LIS', 'laboratory information system: receives orders, runs analysers, sends results'],
        ['TAT', 'turnaround time: from order (or collection) to result']
      ],
      pitfalls: [
        'Creating a second record for the same patient instead of searching first.',
        'Too many low-value warnings in CPOE, so real warnings are clicked through.',
        'Measuring TAT only inside the lab and missing the collection and transport time.',
        'No owner for results that arrive after the patient has gone home.'
      ],
      uses: [
        'Designing an order screen with checks that fire only when they matter.',
        'A TAT dashboard by step and hour to find where samples wait.',
        'An “unread results” worklist with escalation rules.'
      ],
      interview: [
        { q: 'What are the states of a lab order?', a: 'Ordered, collected (with a barcode label), received by the lab, resulted (analyser → LIS → record) and acknowledged by the clinician. Each has a timestamp, which gives turnaround time by step.' },
        { q: 'Why is a duplicate patient record dangerous?', a: 'The history is split: an allergy or result in one record is missing from the other, so a doctor can make a decision on incomplete data.' }
      ]
    },
    'hc-hl7-fhir': {
      facts: [
        ['HL7 v2', 'pipe-delimited event messages; segments such as MSH, PID, PV1, OBR, OBX'],
        ['ADT^A01 / A03', 'admit / discharge events; ORU^R01 carries observation results'],
        ['Interface engine', 'middleware that routes, maps and queues messages between systems'],
        ['FHIR', 'HL7’s web standard: resources (Patient, Encounter, Observation…) over REST with JSON; R4 is widely used'],
        ['SS-MIX2 / JP Core', 'Japan’s standard data store based on HL7 v2.5 / Japanese FHIR base profiles']
      ],
      pitfalls: [
        'Assuming two “HL7 v2” systems match: each site uses optional fields and local codes differently.',
        'Building point-to-point links that nobody can map or monitor.',
        'Treating FHIR as a full replacement on day one; most hospitals run v2 for years alongside it.',
        'Forgetting code mapping (lab codes, drug codes) — the format is the easy part.'
      ],
      uses: [
        'An interface list for a system replacement: message, direction, trigger, volume, owner.',
        'Reading an ADT feed to build bed occupancy and length-of-stay KPIs.',
        'A patient app reading results through a FHIR API.'
      ],
      interview: [
        { q: 'What is the difference between HL7 v2 and FHIR?', a: 'v2 pushes text event messages (admit, order, result) inside a hospital, usually through an interface engine. FHIR exposes small resources through a REST API with JSON, which suits apps and sharing between organisations. Most hospitals use both.' },
        { q: 'Why use an interface engine?', a: 'Each system connects once instead of to every other system; the engine routes, maps codes, queues during outages and gives one place to monitor interfaces.' }
      ]
    },
    'hc-kpis': {
      facts: [
        ['Bed occupancy (病床稼働率)', 'occupied bed-days ÷ (beds × days in the period)'],
        ['ALOS (平均在院日数)', 'inpatient days ÷ discharges; Japan’s official statistic divides by the average of admissions and discharges'],
        ['Census', 'patients in beds at a point in time (often midnight)'],
        ['Little’s law', 'average number inside = arrival rate × average time inside'],
        ['Door-to-doctor', 'ER arrival to first doctor assessment; report the median and a high percentile']
      ],
      pitfalls: [
        'Chasing 100% occupancy: no room for emergencies, more boarding in the ER.',
        'Reporting mean waiting times for skewed data.',
        'Comparing ALOS across hospitals with different formulas or case mix.',
        'A KPI with no owner and no target, shown on a dashboard nobody acts on.'
      ],
      uses: [
        'A daily bed huddle using occupancy, expected discharges and ER boarders.',
        'Capacity planning: beds needed = admissions per day × ALOS ÷ target occupancy.',
        'A monthly KPI pack for the hospital board.'
      ],
      interview: [
        { q: 'How would you estimate how many beds a ward needs?', a: 'Average patients in beds = admissions per day × average length of stay (Little’s law). Divide by a target occupancy such as 85–90% to leave room for peaks.' },
        { q: 'Why report the median for waiting times?', a: 'Waits are skewed: a few very long cases pull the mean up. The median shows the typical patient; a high percentile shows how bad the tail is.' }
      ]
    }
  });
})();
