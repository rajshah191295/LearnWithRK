/* Pharmaceuticals track — Advanced lessons (level 'adv'): regulations, risks, digital and AI use cases.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Rules described as of 2026. General education, not
 * legal or medical advice. CSS: advanced.css (every class and id prefixed tpharma-a-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpharma-a-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + P + 'li">' + h + '</div>'; };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('pharma ' + name + ': note line not found: ' + arguments[k]);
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
  var side = function (k, y) { return I($(k), 470, y || 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var card = function (k, x, y, w, html, t) { return I($(k), x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'card hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };
  var node = function (k, x, y, w, h, b, s, t) { return I($(k), x, y, '<b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: P + 'node ' + (t || 'gray') + ' hidden' }); };
  var chip = function (k, x, y, w, h, t, c) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'chip ' + (c || 'gray') + ' hidden' }); };
  var cap = function (k, x, y, w, t) { return I($(k), x, y, t, { w: w, cls: P + 'cap hidden' }); };
  var tag = function (k, x, y, w, t, c) { return I($(k), x, y, t, { w: w, cls: P + 'tag ' + (c || 'gray') + ' hidden' }); };
  var bar = function (k, x, y, w, h, t, c, out) { return I($(k), x, y, '<span>' + t + '</span>', { w: w, h: h, cls: P + 'bar ' + (c || 'gray') + (out ? ' ' + P + 'out' : '') + ' hidden' }); };
  var vbar = function (k, x, base, w, h, t, c) { return I($(k), x, base - h, '<span>' + t + '</span>', { w: w, h: h, style: 'align-items:flex-start;justify-content:center;padding-top:4px', cls: P + 'bar ' + (c || 'gray') + ' hidden' }); };
  var blab = function (k, x, y, w, h, t) { return I($(k), x, y, t, { w: w, h: h, cls: P + 'blab hidden' }); };
  var seg = function (k, x, y, w, h, s, b, c) { return I($(k), x, y, '<span>' + s + '</span>' + (b ? '<b>' + b + '</b>' : ''), { w: w, h: h, cls: P + 'seg ' + (c || 'gray') + ' hidden' }); };
  var row = function (k, x, y, w, i, t, c) { return I($(k), x, y, '<i>' + i + '</i><span>' + t + '</span>', { w: w, cls: P + 'row ' + (c || 'gray') + ' hidden' }); };
  var big = function (k, x, y, w, t, s, c) { return I($(k), x, y, t + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: P + 'big ' + (c || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. GxP and data integrity ======================= */
  var gxCode = [
    '# GxP: good practice rules',
    'In GxP, the x names the area of work',
    '- GLP lab studies · GCP trials · GMP plants',
    '- GDP distribution · GVP safety',
    '',
    '# Japan',
    '- The marketing authorisation holder answers for quality (GQP) and safety (GVP)',
    '',
    '# Data integrity: ALCOA',
    '- Attributable, Legible, Contemporaneous, Original, Accurate',
    '- ALCOA+ adds Complete, Consistent, Enduring, Available',
    '',
    '# Electronic records',
    '- Audit trail: who changed what, when and why',
    '- US 21 CFR Part 11 · EU Annex 11 · Japan ER/ES guideline',
    '',
    '# Inspections',
    '- An internal audit samples records and counts findings',
    '- Regulators inspect too; every finding needs a CAPA',
    '',
    '# Takeaway',
    'If it is not documented, it did not happen'
  ];
  var gxAt = finder('ph-gxp', gxCode);
  var GX_ST = [['Lab studies', 'GLP'], ['Trials', 'GCP'], ['Plants', 'GMP'], ['Distribution', 'GDP'], ['Safety', 'GVP']];
  var GX_AL = [['A', 'Attributable'], ['L', 'Legible'], ['C', 'Contemporaneous'], ['O', 'Original'], ['A', 'Accurate']];
  var GX_PL = [['C', 'Complete'], ['C', 'Consistent'], ['E', 'Enduring'], ['A', 'Available']];
  /* internal audit of a QC lab (fictional): [principle, what was found, count] */
  var GX_N = 40, GX_F = [['Attributable', 'shared login', 2], ['Contemporaneous', 'entered days later', 2], ['Original', 'only a printout kept', 1], ['Complete', 'a failed run deleted', 1]];
  var GX_NF = sum(GX_F.map(function (r) { return r[2]; })), GX_OK = GX_N - GX_NF, GX_PCT = Math.round(100 * GX_OK / GX_N);
  var GX_AT = [['09:02', 'k.mori', 'Result entered: 98.7%', 'gray'], ['09:40', 'k.mori', 'Changed 98.7% → 99.1% · reason: typing error, see raw data', 'amber'],
    ['10:15', 'a.sato', 'Reviewed and approved', 'green']];
  if (GX_NF !== 6 || GX_OK !== 34 || GX_PCT !== 85 || GX_AL.length + GX_PL.length !== 9) throw new Error('ph-gxp: data');
  var GX_TX = function (k) { return 20 + (k % 3) * 142; };
  var GX_ALL = ['jp', 'rules', 'auh', 'aut', 'side', 'moral'].concat(keys('s', 5), keys('g', 5), keys('al', 5), keys('pl', 4), keys('t', 3),
    keys('fl', 4), keys('n', 4));
  var GX_W = ['w0', 'w1', 'w2'];
  var GX_MAP = keys('s', 5).concat(keys('g', 5));
  S.push({
    level: 'adv', id: 'ph-gxp', title: 'GxP and Data Integrity', pillar: 'Regulation', file: 'gxp.md',
    tag: 'GxP rules cover every stage, and they all rest on <b>trustworthy records</b>: ALCOA+ and audit trails.',
    code: gxCode.join('\n'),
    html: svg(wire($('w0'), 'M 116 150 L 128 150', {}) + wire($('w1'), 'M 224 150 L 236 150', {}) + wire($('w2'), 'M 332 150 L 344 150', {})) +
      GX_ST.map(function (s, k) {
        return chip('s' + k, 20 + k * 86, 40, 80, 50, s[0], 'gray') + chip('g' + k, 20 + k * 86, 100, 80, 40, s[1], ['purple', 'blue', 'amber', 'gray', 'green'][k]);
      }).join('') +
      card('jp', 20, 170, 424, hd('Japan') + li('The <b>marketing authorisation holder</b> (製造販売業者) is responsible for the product on the market.') +
        li('<b>GQP</b>: quality assurance rules; <b>GVP</b>: post-marketing safety rules.') + li('PMDA and prefectures inspect plants and records.'), 'amber') +
      GX_AL.map(function (t, k) { return node('al' + k, GX_TX(k), 40 + Math.floor(k / 3) * 72, 136, 62, t[0], t[1], 'blue'); }).join('') +
      GX_PL.map(function (t, k) { return node('pl' + k, GX_TX(k), 196 + Math.floor(k / 3) * 72, 136, 62, t[0], t[1], 'purple'); }).join('') +
      GX_AT.map(function (r, k) { return row('t' + k, 20, 60 + k * 62, 424, r[0], '<b>' + r[1] + '</b> · ' + r[2], r[3]); }).join('') +
      card('rules', 20, 260, 424, hd('Rules for electronic records') + li('<b>US</b>: 21 CFR Part 11. <b>EU</b>: Annex 11 of the GMP guide.') +
        li('<b>Japan</b>: the MHLW guideline on electronic records and signatures (ER/ES).'), 'gray') +
      cap('auh', 20, 40, 424, f('Internal audit: {0} records sampled in a QC lab (fictional)', GX_N)) +
      GX_F.map(function (r, k) {
        return row('fl' + k, 20, 84 + k * 50, 424, String(r[2]), '<b>' + r[0] + '</b> · ' + r[1], r[2] > 1 ? 'red' : 'amber');
      }).join('') +
      tag('aut', 20, 300, 424, f('{0} of {1} records clean = {2}% · {3} findings', GX_OK, GX_N, GX_PCT, GX_NF), 'amber') +
      ['Inspection', 'Finding', 'CAPA', 'Check it worked'].map(function (t, k) {
        return node('n' + k, 20 + k * 108, 120, 96, 60, t, '', ['gray', 'red', 'amber', 'green'][k]);
      }).join('') +
      side('side') +
      moral('moral', 'If it is not documented, it did not happen'),
    steps: [
      { line: gxAt('# GxP: good practice rules', 'In GxP, the x names the area of work', '- GLP lab studies · GCP trials · GMP plants', '- GDP distribution · GVP safety'), say: 'Each stage of a medicine’s life has its own <b>good practice</b> rules. Together they are called <b>GxP</b>.', run: function (a) {
        a.text($('side'), hd('Five you will meet') + li('<b>GLP</b>: nonclinical safety studies.') + li('<b>GCP</b>: clinical trials; protects patients and data.') +
          li('<b>GMP</b> and <b>GDP</b>: making and moving medicines.') + li('<b>GVP</b>: safety after approval.'));
        paint(a, GX_ALL, GX_MAP.concat(['side'])); wires(a, GX_W, []);
      }, wait: 3800 },
      { line: gxAt('# Japan', '- The marketing authorisation holder answers for quality (GQP) and safety (GVP)'), say: 'In Japan, the <b>marketing authorisation holder</b> answers for the product on the market. GQP covers its quality duties and GVP its safety duties.', run: function (a) {
        a.text($('side'), hd('Why it matters') + li('A company may outsource making the drug, but not this responsibility.') +
          li('Each duty needs written procedures, named people and records.') + li('Inspections check the records, not just the rules.'));
        paint(a, GX_ALL, GX_MAP.concat(['jp', 'side'])); wires(a, GX_W, []);
        a.flash($('jp'));
      }, wait: 4000 },
      { line: gxAt('# Data integrity: ALCOA', '- Attributable, Legible, Contemporaneous, Original, Accurate'), say: 'Every GxP record must be trustworthy. <b>ALCOA</b> lists what that means: who did it, readable, recorded <b>at the time</b>, the original, and correct.', run: function (a) {
        a.text($('side'), hd('ALCOA in plain words') + li('<b>A</b>ttributable: we know who did it.') + li('<b>C</b>ontemporaneous: written when it happened, not later.') +
          li('<b>O</b>riginal: the first record, or a true copy.'));
        paint(a, GX_ALL, keys('al', 5).concat(['side'])); wires(a, GX_W, []);
      }, wait: 4000 },
      { line: gxAt('- ALCOA+ adds Complete, Consistent, Enduring, Available'), say: '<b>ALCOA+</b> adds four more: nothing missing, in a logical order, kept for the whole retention period, and <b>findable</b> when an inspector asks.', run: function (a) {
        a.text($('side'), hd('The plus') + li('<b>Complete</b>: failed runs and repeats are kept too.') +
          li('<b>Consistent</b>: dates and steps in a logical order.') + li('<b>Enduring</b> and <b>available</b>: lasting, and retrievable.'));
        paint(a, GX_ALL, keys('al', 5).concat(keys('pl', 4), ['side'])); wires(a, GX_W, []);
      }, wait: 4000 },
      { line: gxAt('# Electronic records', '- Audit trail: who changed what, when and why'), say: 'An <b>audit trail</b> keeps every change: the old value, the new value, who changed it, when, and <b>why</b>. Nothing is overwritten silently.', run: function (a) {
        a.text($('side'), hd('A good audit trail') + li('Is switched on and cannot be edited by users.') +
          li('Records the reason for each change.') + li('Is <b>reviewed</b>, not just stored.'));
        paint(a, GX_ALL, keys('t', 3).concat(['side'])); wires(a, GX_W, []);
        a.flash($('t1'));
      }, wait: 4000 },
      { line: gxAt('- US 21 CFR Part 11 · EU Annex 11 · Japan ER/ES guideline'), say: 'Each region has rules for <b>electronic records and signatures</b>. They ask for the same basics: validated systems, unique logins, audit trails and controlled access.', run: function (a) {
        a.text($('side'), hd('Common requirements') + li('One person, one login: no shared accounts.') +
          li('An e-signature links a named person to a record.') + li('Backups and access control for the whole retention period.'));
        paint(a, GX_ALL, keys('t', 3).concat(['rules', 'side'])); wires(a, GX_W, []);
      }, wait: 4000 },
      { line: gxAt('# Inspections', '- An internal audit samples records and counts findings'), say: f('An internal audit samples {0} lab records and finds <b>{1} problems</b>: shared logins, late entries, a missing original and a deleted run. {2}% are clean.', GX_N, GX_NF, GX_PCT), run: function (a) {
        a.text($('side'), hd('Map each finding to ALCOA+') + li('Shared login → not <b>attributable</b>.') +
          li('A deleted failed run → not <b>complete</b>: it hides a result.') + li('Fix the system (logins, settings), not only the record.'));
        paint(a, GX_ALL, ['auh', 'aut', 'side'].concat(keys('fl', 4))); wires(a, GX_W, []);
        a.flash($('fl3'));
      }, wait: 4200 },
      { line: gxAt('- Regulators inspect too; every finding needs a CAPA'), say: 'Regulators inspect sites too. Each finding gets a <b>CAPA</b> and a check that it <b>worked</b>. Serious findings can stop a plant’s supply or delay an approval.', run: function (a) {
        a.text($('side'), hd('After an inspection') + li('Answer each finding with a cause, an action and a date.') +
          li('Check the fix worked, for example by a re-audit.') + li('Look for the same gap in other sites and systems.'));
        paint(a, GX_ALL, keys('n', 4).concat(['side'])); wires(a, GX_W, GX_W);
      }, wait: 4000 },
      { line: gxAt('# Takeaway', 'If it is not documented, it did not happen'), say: 'In GxP work, a step without a trustworthy record <b>counts as not done</b>. Good records protect patients, and they also protect the company.', run: function (a) {
        a.text($('side'), hd('For IT people') + li('Design systems with audit trails and unique logins from day one.') +
          li('Validate them for their use; control every change.') + li('Plan how records stay readable for many years.'));
        paint(a, GX_ALL, GX_MAP.concat(['side', 'moral'])); wires(a, GX_W, []);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Pharmacovigilance ======================= */
  var pvCode = [
    '# Pharmacovigilance (PV)',
    'Watching a drug’s safety for as long as it is sold',
    '',
    '# A valid case',
    '- Four minimum items: patient, reporter, drug, event',
    '- Serious: death, life-threatening, hospital stay, disability…',
    '- Unexpected: the event is not in the label',
    '',
    '# Reporting clocks',
    '- Day 0: the company first learns of the case',
    '- Serious and unexpected: report within 15 days',
    '',
    '# Coding',
    '- MedDRA terms turn free text into countable events',
    '',
    '# Signal detection',
    '- Compare how often an event is reported with this drug vs others',
    '- PRR = (a ÷ (a+b)) ÷ (c ÷ (c+d))',
    '- A signal is checked, assessed, then acted on',
    '',
    '# Japan',
    '- Early post-marketing phase vigilance (EPPV): first 6 months',
    '',
    '# Takeaway',
    'One case is a story; a signal needs counting and judgement'
  ];
  var pvAt = finder('ph-pv', pvCode);
  var PV_SRC = [['Doctor', 'blue'], ['Patient', 'green'], ['Trial', 'purple'], ['Literature', 'gray']];
  var PV_MIN = ['An identifiable patient', 'An identifiable reporter', 'A suspect drug', 'An adverse event'];
  /* one year of HP-101 cases (fictional) */
  var PV_ALL_N = 3600, PV_SER = 900, PV_SU = 180;
  var PV_DAYS = 15, PV_TRIAL = 7;
  /* 2x2 table: a = HP-101 & vertigo, b = HP-101 & other events, c = other drugs & vertigo, d = other drugs & other events */
  var PV_A = 9, PV_B = 591, PV_C = 60, PV_D = 19940;
  var PV_R1 = 100 * PV_A / (PV_A + PV_B), PV_R2 = 100 * PV_C / (PV_C + PV_D);
  var PV_PRR = Math.round(100 * PV_R1 / PV_R2) / 100;
  if (PV_A + PV_B !== 600 || PV_C + PV_D !== 20000 || PV_PRR !== 5 || Math.round(100 * PV_SER / PV_ALL_N) !== 25 ||
    Math.round(100 * PV_SU / PV_ALL_N) !== 5) throw new Error('ph-pv: data');
  var PV_DX = 26;
  var PV_ALL = ['db', 'valid', 'th', 'clk', 'c0', 'c7', 'c15', 'vb', 'pt', 'soc', 'h0', 'h1', 'r0', 'r1', 'x0', 'x1', 'x2', 'x3',
    'q1', 'q2', 'prr', 'eppv', 'side', 'moral'].concat(keys('src', 4), keys('m', 4), keys('tl', 3), keys('tb', 3), keys('sg', 4));
  var PV_W = ['w0', 'w1', 'w2', 'w3', 'v0', 'v1', 's0', 's1', 's2'];
  var PV_TAB = ['h0', 'h1', 'r0', 'r1', 'x0', 'x1', 'x2', 'x3'];
  S.push({
    level: 'adv', id: 'ph-pv', title: 'Pharmacovigilance: From Case to Signal', pillar: 'Drug safety', file: 'pv.md',
    tag: 'Single reports of side effects are <b>collected, timed, coded and counted</b> until a real safety signal stands out.',
    code: pvCode.join('\n'),
    html: svg(PV_SRC.map(function (s, k) { return wire($('w' + k), 'M 140 ' + (68 + k * 72) + ' L 300 175', {}); }).join('') +
      wire($('v0'), 'M 150 112 L 180 112', {}) + wire($('v1'), 'M 300 112 L 320 112', {}) +
      wire($('s0'), 'M 116 150 L 128 150', {}) + wire($('s1'), 'M 224 150 L 236 150', {}) + wire($('s2'), 'M 332 150 L 344 150', {})) +
      PV_SRC.map(function (s, k) { return node('src' + k, 20, 40 + k * 72, 120, 56, s[0], '', s[1]); }).join('') +
      node('db', 300, 140, 140, 70, 'Safety database', 'one record per case', 'purple') +
      PV_MIN.map(function (t, k) { return chip('m' + k, 20 + (k % 2) * 214, 50 + Math.floor(k / 2) * 66, 206, 56, t, 'blue'); }).join('') +
      tag('valid', 20, 200, 420, 'All four present → a valid case that must be processed', 'green') +
      cap('th', 20, 40, 420, 'HP-101 cases in one year (fictional)') +
      [['All cases', PV_ALL_N, 'blue'], ['Serious', PV_SER, 'amber'], ['Serious and unexpected', PV_SU, 'red']].map(function (r, k) {
        return blab('tl' + k, 20, 80 + k * 56, 150, 42, r[0]) + bar('tb' + k, 180, 80 + k * 56, Math.round(r[1] / 14), 42, num(r[1]), r[2], r[1] < 700);
      }).join('') +
      cap('clk', 20, 60, 420, 'Reporting clock for a serious, unexpected case (calendar days)') +
      seg('c15', 20, 110, PV_DAYS * PV_DX, 56, 'Assess, follow up, report', f('{0} days', PV_DAYS), 'amber') +
      tag('c0', 20, 180, 120, 'Day 0', 'gray') + tag('c7', 20 + PV_TRIAL * PV_DX - 60, 230, 150, f('Day {0}: trial deaths', PV_TRIAL), 'red') +
      node('vb', 20, 82, 130, 60, '“Room spinning”', 'reporter’s words', 'gray') +
      node('pt', 180, 82, 120, 60, 'Vertigo', 'MedDRA preferred term', 'blue') +
      node('soc', 320, 82, 120, 60, 'Ear disorders', 'organ class', 'purple') +
      blab('h0', 150, 60, 140, 30, 'Vertigo') + blab('h1', 300, 60, 140, 30, 'Other events') +
      blab('r0', 20, 96, 120, 50, 'HP-101') + blab('r1', 20, 156, 120, 50, 'All other drugs') +
      chip('x0', 150, 96, 140, 50, f('a = {0}', PV_A), 'red') + chip('x1', 300, 96, 140, 50, f('b = {0}', num(PV_B)), 'gray') +
      chip('x2', 150, 156, 140, 50, f('c = {0}', PV_C), 'amber') + chip('x3', 300, 156, 140, 50, f('d = {0}', num(PV_D)), 'gray') +
      tag('q1', 20, 226, 420, f('HP-101: {0} ÷ {1} = {2}% of its cases', PV_A, PV_A + PV_B, PV_R1), 'red') +
      tag('q2', 20, 262, 420, f('Other drugs: {0} ÷ {1} = {2}%', PV_C, num(PV_C + PV_D), PV_R2), 'amber') +
      big('prr', 20, 306, 420, f('PRR = {0}', PV_PRR), 'reported 5 times as often as with other drugs', 'red') +
      ['Detect', 'Validate', 'Assess', 'Act'].map(function (t, k) { return node('sg' + k, 20 + k * 108, 120, 96, 60, t, '', ['gray', 'blue', 'amber', 'green'][k]); }).join('') +
      card('eppv', 20, 210, 420, hd('Japan · EPPV (市販直後調査)') + li('For <b>6 months after launch</b>, the company actively asks doctors to report side effects.') +
        li('MRs visit prescribers to remind them and collect cases.'), 'amber') +
      side('side') +
      moral('moral', 'One case is a story; a signal needs counting and judgement'),
    steps: [
      { line: pvAt('# Pharmacovigilance (PV)', 'Watching a drug’s safety for as long as it is sold'), say: 'Reports of side effects arrive from doctors, patients, trials and published papers. Each becomes a <b>case</b> in the safety database.', run: function (a) {
        a.text($('side'), hd('Pharmacovigilance') + li('Collect, assess and report side effects.') +
          li('Find new risks that trials were too small to show.') + li('Update the label so doctors can use the drug safely.'));
        paint(a, PV_ALL, keys('src', 4).concat(['db', 'side'])); wires(a, PV_W, ['w0', 'w1', 'w2', 'w3']);
        a.send($('src0'), $('db'), 'case');
        a.later(600, function () { a.send($('src3'), $('db'), 'case'); });
      }, wait: 3800 },
      { line: pvAt('# A valid case', '- Four minimum items: patient, reporter, drug, event'), say: 'A report becomes a <b>valid case</b> once it has four things: a patient, a reporter, a suspect drug and an adverse event.', run: function (a) {
        a.text($('side'), hd('Why only four?') + li('Waiting for full details would delay reporting.') +
          li('The company then <b>follows up</b> for more: dates, dose, outcome.') + li('“Identifiable” can be as little as age or initials.'));
        paint(a, PV_ALL, keys('m', 4).concat(['valid', 'side'])); wires(a, PV_W, []);
      }, wait: 3800 },
      { line: pvAt('- Serious: death, life-threatening, hospital stay, disability…', '- Unexpected: the event is not in the label'), say: f('Of {0} cases, <b>{1}</b> are serious ({2}%). Only <b>{3}</b> are serious <b>and</b> unexpected, and those are the cases with the tightest clock.', num(PV_ALL_N), PV_SER, Math.round(100 * PV_SER / PV_ALL_N), PV_SU), run: function (a) {
        a.text($('side'), hd('Two separate questions') + li('<b>Serious?</b> About the outcome: death, danger to life, hospital stay, disability, birth defect.') +
          li('<b>Expected?</b> About the label: is this event already listed?') + li('Serious is not the same as severe: a severe headache may not be serious.'));
        paint(a, PV_ALL, ['th', 'side'].concat(keys('tl', 3), keys('tb', 3))); wires(a, PV_W, []);
        a.flash($('tb2'));
      }, wait: 4200 },
      { line: pvAt('# Reporting clocks', '- Day 0: the company first learns of the case', '- Serious and unexpected: report within 15 days'), say: f('The clock starts on <b>day 0</b>, when anyone in the company first hears of the case. Serious, unexpected cases go to the regulator within <b>{0} days</b>.', PV_DAYS), run: function (a) {
        a.text($('side'), hd('Clocks to know') + li(f('<b>{0} days</b>: serious and unexpected reactions (Japan, US, EU, as of 2026).', PV_DAYS)) +
          li(f('<b>{0} days</b>: unexpected deaths or life-threatening reactions in clinical trials.', PV_TRIAL)) +
          li('Day 0 can be an MR’s visit or a call centre note.'));
        paint(a, PV_ALL, ['clk', 'c0', 'c7', 'c15', 'side']); wires(a, PV_W, []);
        a.flash($('c15'));
      }, wait: 4200 },
      { line: pvAt('# Coding', '- MedDRA terms turn free text into countable events'), say: 'Reporters use their own words. Coders map them to a <b>MedDRA</b> term, so “room spinning” and “everything turning” both count as <b>vertigo</b>.', run: function (a) {
        a.text($('side'), hd('MedDRA') + li('A shared medical dictionary used by regulators and companies.') +
          li('Terms sit in a hierarchy, up to organ classes.') + li('Available in Japanese too (MedDRA/J).'));
        paint(a, PV_ALL, ['vb', 'pt', 'soc', 'side']); wires(a, PV_W, ['v0', 'v1']);
      }, wait: 4000 },
      { line: pvAt('# Signal detection', '- Compare how often an event is reported with this drug vs others'), say: f('Is vertigo linked to HP-101? Count it in a <b>2 × 2 table</b>: {0} vertigo reports for HP-101, {1} for all other drugs.', PV_A, PV_C), run: function (a) {
        a.text($('side'), hd('Disproportionality') + li('Compare the share of reports, not the raw counts.') +
          li('A popular drug has more reports of everything.') + li('The table comes from a large database of reports.'));
        paint(a, PV_ALL, PV_TAB.concat(['side'])); wires(a, PV_W, []);
        a.flash($('x0'));
      }, wait: 4000 },
      { line: pvAt('- PRR = (a ÷ (a+b)) ÷ (c ÷ (c+d))'), say: f('Vertigo is {0}% of HP-101 reports but {1}% for other drugs: <b>PRR = {2}</b>. A common screen flags PRR of 2 or more with at least 3 cases.', PV_R1, PV_R2, PV_PRR), run: function (a) {
        a.text($('side'), hd('Read it carefully') + li('PRR shows reporting, not proof that the drug causes it.') +
          li('Reports are biased: new drugs and news stories get more.') + li('A flag starts a medical review, not a label change.'));
        paint(a, PV_ALL, PV_TAB.concat(['q1', 'q2', 'prr', 'side'])); wires(a, PV_W, []);
        a.flash($('prr'));
      }, wait: 4400 },
      { line: pvAt('- A signal is checked, assessed, then acted on'), say: 'The flag is <b>validated</b> (are the cases real and new?), then <b>assessed</b> by doctors. If the risk is real, the company <b>acts</b>, for example by updating the label.', run: function (a) {
        a.text($('side'), hd('Possible actions') + li('Add the event to the label; warn doctors.') +
          li('Start a study to measure the risk.') + li('In rare cases: limit use or withdraw the drug.'));
        paint(a, PV_ALL, keys('sg', 4).concat(['side'])); wires(a, PV_W, ['s0', 's1', 's2']);
      }, wait: 4000 },
      { line: pvAt('# Japan', '- Early post-marketing phase vigilance (EPPV): first 6 months', '# Takeaway', 'One case is a story; a signal needs counting and judgement'), say: 'Japan adds <b>EPPV</b>: in the first six months after launch, the company actively collects cases. Early real-world use is when unknown risks often appear.', run: function (a) {
        a.text($('side'), hd('PV is a system') + li('People: a safety team and a responsible person.') +
          li('Process: intake, triage, coding, reporting, signals.') + li('Tools: the safety database and its audit trail.'));
        paint(a, PV_ALL, keys('sg', 4).concat(['eppv', 'side', 'moral'])); wires(a, PV_W, ['s0', 's1', 's2']);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. AI and digital use cases ======================= */
  var aiCode = [
    '# Where AI helps in pharma',
    'Along the whole chain: discovery, trials, safety, plants, documents',
    '',
    '# Use cases',
    '- Discovery: predict which molecules may bind a target',
    '- Trials: choose sites and find eligible patients faster',
    '- Safety: read case reports and pre-fill the database',
    '- Plants: warn of machine faults before a batch is lost',
    '- Documents: draft text for an expert to review',
    '',
    '# Value: the case-intake example',
    'Hours saved = cases × minutes saved ÷ 60',
    '',
    '# Guardrails',
    '- Validate it like any GxP system, for its intended use',
    '- A named person stays accountable for each decision',
    '- Protect patient data; watch for bias and drift',
    '',
    '# Takeaway',
    'AI speeds up the work; people still own the decision'
  ];
  var aiAt = finder('ph-ai', aiCode);
  var AI_ST = [['Discovery', 'purple'], ['Trials', 'blue'], ['Safety', 'red'], ['Plants', 'gray'], ['Documents', 'green']];
  /* case intake at Hoshi Pharma (fictional): same yearly volume as the PV lesson */
  var AI_CASES = 3600, AI_BEFORE = 60, AI_AFTER = 25, AI_HRS = AI_CASES * (AI_BEFORE - AI_AFTER) / 60;
  var AI_SAMPLE = 200, AI_RIGHT = 194, AI_ACC = Math.round(100 * AI_RIGHT / AI_SAMPLE);
  var AI_VIB = [40, 42, 41, 47, 55, 63], AI_LIM = 60;
  var AI_DRIFT = [97, 96, 97, 91, 96, 97], AI_MIN = 95;
  var AI_LOW = AI_DRIFT.map(function (v, k) { return v < AI_MIN ? k : -1; }).filter(function (k) { return k >= 0; });
  if (AI_HRS !== 2100 || AI_ACC !== 97 || AI_SAMPLE - AI_RIGHT !== 6 || AI_LOW.join() !== '3' || AI_VIB[5] <= AI_LIM || AI_VIB[4] >= AI_LIM) throw new Error('ph-ai: data');
  var AI_ALL = ['disc', 'tri', 'doc', 'n0', 'n1', 'n2', 'n3', 'vh', 'vl', 'vt', 'b0', 'b1', 'b2', 'g0', 'g1', 'g2', 'acc', 'dh', 'dl', 'side', 'moral']
    .concat(keys('st', 5), keys('v', 6), keys('d', 6), keys('dm', 6));
  var AI_W = ['w0', 'w1', 'w2'];
  var aiOn = function (a, k) { mark(a, keys('st', 5), k < 0 ? [] : ['st' + k], 'on'); };
  S.push({
    level: 'adv', id: 'ph-ai', title: 'AI and Digital Use Cases, With Guardrails', pillar: 'Digital & AI', file: 'ai.md',
    tag: 'AI saves real time at <b>every stage</b>, but in GxP work it must be validated, watched and owned by people.',
    code: aiCode.join('\n'),
    html: svg(wire($('w0'), 'M 116 160 L 128 160', {}) + wire($('w1'), 'M 224 160 L 236 160', {}) + wire($('w2'), 'M 332 160 L 344 160', {})) +
      AI_ST.map(function (s, k) { return chip('st' + k, 20 + k * 86, 40, 80, 50, s[0], s[1]); }).join('') +
      card('disc', 20, 110, 424, hd('Discovery') + li('Models predict how strongly a molecule may bind its target.') +
        li('Generative models propose new structures to make and test.') + li('Every prediction still needs <b>lab results</b>.'), 'purple') +
      card('tri', 20, 110, 424, hd('Trials') + li('Rank sites by their past enrolment and patient numbers.') +
        li('Search coded health records for patients who may qualify.') + li('Flag sites whose data looks unusual, for monitors to check.'), 'blue') +
      node('n0', 20, 130, 96, 60, 'Email / PDF', 'a report', 'gray') + node('n1', 128, 130, 96, 60, 'AI reads', 'pre-fills fields', 'purple') +
      node('n2', 236, 130, 96, 60, 'Person checks', 'fixes, decides', 'amber') + node('n3', 344, 130, 96, 60, 'Safety DB', 'case saved', 'green') +
      cap('vh', 20, 110, 424, 'Pump vibration (fictional, mm/s)') +
      AI_VIB.map(function (v, k) { return vbar('v' + k, 40 + k * 66, 330, 46, v * 3, v, v > AI_LIM ? 'red' : 'gray'); }).join('') +
      I($('vl'), 30, 330 - AI_LIM * 3, '', { w: 400, h: 0, style: 'border-top:2px dashed var(--red)', cls: P + 'line hidden' }) +
      tag('vt', 20, 344, 200, f('Alert above {0}', AI_LIM), 'red') +
      card('doc', 20, 110, 424, hd('Documents') + li('Draft trial reports, summaries and answers to regulators from approved sources.') +
        li('An expert checks every fact and number before use.') + li('Keep the source of each statement, so it can be traced.'), 'green') +
      big('b0', 20, 110, 136, num(AI_CASES), 'cases a year', 'blue') + big('b1', 164, 110, 136, f('{0}→{1}', AI_BEFORE, AI_AFTER), 'minutes per case', 'amber') +
      big('b2', 308, 110, 136, num(AI_HRS), 'hours saved a year', 'green') +
      row('g0', 20, 110, 424, '1', '<b>Validate</b> for the intended use; test with real cases.', 'blue') +
      row('g1', 20, 160, 424, '2', '<b>A person decides</b>: AI suggests, a named reviewer approves.', 'amber') +
      row('g2', 20, 210, 424, '3', '<b>Data and drift</b>: protect privacy; watch accuracy every month.', 'purple') +
      tag('acc', 20, 270, 424, f('Test: {0} of {1} cases pre-filled correctly = {2}% · reviewers fixed {3}', AI_RIGHT, AI_SAMPLE, AI_ACC, AI_SAMPLE - AI_RIGHT), 'green') +
      cap('dh', 20, 110, 424, f('Monthly accuracy of the pre-fill (%) · alarm below {0}', AI_MIN)) +
      AI_DRIFT.map(function (v, k) {
        return vbar('d' + k, 40 + k * 66, 330, 46, (v - 80) * 9, v, v < AI_MIN ? 'red' : 'green') + cap('dm' + k, 30 + k * 66, 336, 66, f('Month {0}', k + 1));
      }).join('') +
      I($('dl'), 30, 330 - (AI_MIN - 80) * 9, '', { w: 400, h: 0, style: 'border-top:2px dashed var(--amber)', cls: P + 'line hidden' }) +
      side('side') +
      moral('moral', 'AI speeds up the work; people still own the decision'),
    steps: [
      { line: aiAt('# Where AI helps in pharma', 'Along the whole chain: discovery, trials, safety, plants, documents'), say: 'AI is used <b>along the whole chain</b>. The steps below take one use case per stage, then look at value and guardrails.', run: function (a) {
        a.text($('side'), hd('Two kinds of AI') + li('<b>Predictive</b>: scores, rankings, alerts from data.') +
          li('<b>Generative</b>: drafts text, code or molecules.') + li('Both need good data and human checks.'));
        paint(a, AI_ALL, keys('st', 5).concat(['side'])); wires(a, AI_W, []); aiOn(a, -1);
      }, wait: 3600 },
      { line: aiAt('# Use cases', '- Discovery: predict which molecules may bind a target'), say: 'In <b>discovery</b>, models predict which molecules may bind a target, so chemists make and test fewer, better candidates.', run: function (a) {
        a.text($('side'), hd('Why it matters') + li('Discovery takes years: shorter cycles help.') +
          li('Better candidates may fail less in trials.') + li('Not a GxP area, but results feed patents and dossiers.'));
        paint(a, AI_ALL, keys('st', 5).concat(['disc', 'side'])); wires(a, AI_W, []); aiOn(a, 0);
      }, wait: 3800 },
      { line: aiAt('- Trials: choose sites and find eligible patients faster'), say: 'In <b>trials</b>, models rank sites and search coded records for patients who may qualify. That attacks the biggest cause of delay: <b>slow enrolment</b>.', run: function (a) {
        a.text($('side'), hd('Care points') + li('Patient data must be used with consent and privacy rules.') +
          li('A doctor confirms each patient really qualifies.') + li('Check the model does not exclude groups of patients.'));
        paint(a, AI_ALL, keys('st', 5).concat(['tri', 'side'])); wires(a, AI_W, []); aiOn(a, 1);
      }, wait: 3800 },
      { line: aiAt('- Safety: read case reports and pre-fill the database'), say: 'In <b>safety</b>, AI reads incoming reports and pre-fills the case. A trained person <b>checks and decides</b> seriousness and expectedness.', run: function (a) {
        a.text($('side'), hd('Why safety first?') + li('Case volume grows every year.') + li('Much of the work is copying data from emails and forms.') +
          li('The 15-day clock still applies: the AI must not slow it.'));
        paint(a, AI_ALL, keys('st', 5).concat(['n0', 'n1', 'n2', 'n3', 'side'])); wires(a, AI_W, AI_W); aiOn(a, 2);
        a.send($('n0'), $('n1'), 'text');
        a.later(600, function () { a.send($('n2'), $('n3'), 'case'); });
      }, wait: 4000 },
      { line: aiAt('- Plants: warn of machine faults before a batch is lost'), say: f('In <b>plants</b>, sensor data shows wear before a failure. Vibration rises month by month; the alert fires above <b>{0}</b>, so engineers fix the pump between batches.', AI_LIM), run: function (a) {
        a.text($('side'), hd('Predictive maintenance') + li('A lost batch can cost more than the repair.') +
          li('Fix during planned downtime, not mid-batch.') + li('Changes to validated equipment still go through change control.'));
        paint(a, AI_ALL, keys('st', 5).concat(keys('v', 6), ['vh', 'vl', 'vt', 'side'])); wires(a, AI_W, []); aiOn(a, 3);
        a.flash($('v5'));
      }, wait: 4000 },
      { line: aiAt('- Documents: draft text for an expert to review'), say: 'Generative AI drafts <b>documents</b> from approved sources. An expert checks every fact, because a confident wrong sentence in a dossier is a real risk.', run: function (a) {
        a.text($('side'), hd('Good practice') + li('Use only approved, traceable sources.') +
          li('Record which parts were drafted by AI.') + li('Never paste patient data into a public tool.'));
        paint(a, AI_ALL, keys('st', 5).concat(['doc', 'side'])); wires(a, AI_W, []); aiOn(a, 4);
      }, wait: 3800 },
      { line: aiAt('# Value: the case-intake example', 'Hours saved = cases × minutes saved ÷ 60'), say: f('Back to safety intake: {0} cases a year, from {1} to {2} minutes each. That saves <b>{3} hours</b> a year, about one full-time person.', num(AI_CASES), AI_BEFORE, AI_AFTER, num(AI_HRS)), run: function (a) {
        a.text($('side'), hd('Build the business case') + li('Hours saved × cost per hour.') +
          li('Minus licences, validation and monitoring costs.') + li('Plus quality: fewer missed fields and late reports.'));
        paint(a, AI_ALL, keys('st', 5).concat(['b0', 'b1', 'b2', 'side'])); wires(a, AI_W, []); aiOn(a, 2);
      }, wait: 4000 },
      { line: aiAt('# Guardrails', '- Validate it like any GxP system, for its intended use', '- A named person stays accountable for each decision'), say: f('Before go-live, the team tests {0} real cases: <b>{1}%</b> are pre-filled correctly. The reviewers caught the other {2}, so the human check stays.', AI_SAMPLE, AI_ACC, AI_SAMPLE - AI_RIGHT), run: function (a) {
        a.text($('side'), hd('Validation for AI') + li('Define the intended use and the accuracy needed.') +
          li('Test on cases the model never saw.') + li('Document what the model may and may not do.'));
        paint(a, AI_ALL, keys('st', 5).concat(['g0', 'g1', 'g2', 'acc', 'side'])); wires(a, AI_W, []); aiOn(a, 2);
      }, wait: 4200 },
      { line: aiAt('- Protect patient data; watch for bias and drift', '# Takeaway', 'AI speeds up the work; people still own the decision'), say: f('In month 4 a new report form arrives and accuracy drops to <b>{0}%</b>. Monitoring catches it; the model is retrained and tested again.', AI_DRIFT[3]), run: function (a) {
        a.text($('side'), hd('Drift') + li('Inputs change: new forms, new terms, new languages.') +
          li('Set an alarm level and a plan for when it fires.') + li('Retraining is a change: test and record it.'));
        paint(a, AI_ALL, keys('d', 6).concat(keys('dm', 6), ['dh', 'dl', 'side', 'moral'])); wires(a, AI_W, []); aiOn(a, -1);
        a.flash($('d3'));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-gxp': {
      facts: [['GxP', 'Good practice rules: GLP, GCP, GMP, GDP, GVP'], ['GQP / GVP (Japan)', 'Quality and post-marketing safety duties of the marketing authorisation holder'],
        ['ALCOA+', 'Attributable, legible, contemporaneous, original, accurate, plus complete, consistent, enduring, available'],
        ['Audit trail', 'A secure log of who changed which record, when and why'], ['21 CFR Part 11 / Annex 11', 'US / EU rules for electronic records and signatures']],
      pitfalls: ['Shared logins in labs and plants: records stop being attributable.', 'Keeping audit trails but never reviewing them.',
        'Deleting failed or repeated test runs: it hides results and breaks completeness.'],
      uses: ['Designing a new lab or plant system with audit trails and unique logins.', 'Preparing for a regulator inspection with a data-integrity self-audit.'],
      interview: [{ q: 'What does ALCOA+ mean, and why does it matter?', a: 'It lists the qualities of a trustworthy record: attributable, legible, contemporaneous, original and accurate, plus complete, consistent, enduring and available. Regulators rely on records to judge quality and safety, so untrustworthy records can stop supply or approvals.' },
        { q: 'An analyst shares a login to save time. What is the problem?', a: 'The record is no longer attributable: you cannot tell who did the work. Fix it with personal accounts and quick log-in, and check other areas for the same habit.' }]
    },
    'ph-pv': {
      facts: [['ICSR', 'Individual case safety report: one patient, one or more events'], ['Serious', 'Death, life-threatening, hospital stay, disability, birth defect, or other important medical event'],
        ['Unexpected', 'Not listed in the reference safety information or label'], ['MedDRA', 'Medical dictionary used to code events'],
        ['PRR', 'Proportional reporting ratio, a screen for disproportionate reporting'], ['EPPV', 'Japan: early post-marketing phase vigilance, first 6 months after launch']],
      pitfalls: ['Starting the clock when the safety team receives the case, not when anyone in the company first heard of it.', 'Mixing up serious (outcome) and severe (intensity).',
        'Treating a high PRR as proof the drug causes the event.'],
      uses: ['Safety teams triaging and reporting cases.', 'Signal detection on a company’s own and public report databases.'],
      interview: [{ q: 'What makes a case valid?', a: 'An identifiable patient, an identifiable reporter, a suspect drug and an adverse event. With those four, the case must be processed and the clock runs.' },
        { q: 'Why can’t you rely on raw counts of reports?', a: 'Widely used drugs get more reports of everything. Disproportionality compares the share of reports for an event with this drug against other drugs, and even then it only flags a signal for medical review.' }]
    },
    'ph-ai': {
      facts: [['Predictive AI', 'Scores, rankings and alerts learned from data'], ['Generative AI', 'Drafts new text, images or molecules'],
        ['Intended use', 'What exactly a system is used for: the basis of its validation'], ['Model drift', 'Accuracy changing over time as inputs change'],
        ['Human in the loop', 'A named person reviews and owns each decision']],
      pitfalls: ['Validating once and never monitoring again.', 'Letting AI decide seriousness or causality without a trained reviewer.',
        'Putting patient or confidential data into a public tool.'],
      uses: ['Safety case intake and pre-filling.', 'Site selection and patient finding for trials.', 'Predictive maintenance in plants.'],
      interview: [{ q: 'How would you introduce AI into case intake safely?', a: 'Define the intended use and required accuracy, test on unseen real cases, keep a trained reviewer accountable for each case, protect patient data, and monitor accuracy monthly with an alarm and a retraining plan under change control.' },
        { q: 'How do you justify an AI project in pharma?', a: 'Hours saved times cost per hour, plus quality gains such as fewer late reports, minus licences, validation and monitoring. Start with a narrow, measurable use case.' }]
    }
  });
})();
