/* Pharmaceuticals track — Intermediate lessons (level 'mid'): core processes, IT systems, data and KPIs.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. All numbers on stage come from the fixed data below, with checks
 * that throw if they drift. People, companies and figures are fictional examples. General education, not
 * legal or medical advice. CSS: intermediate.css (every class and id prefixed tpharma-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpharma-m-';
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

  /* ======================= 1. Running a clinical trial ======================= */
  var toCode = [
    '# Running a clinical trial',
    'A sponsor plans it; a CRO and hospital sites run it',
    '',
    '# Start-up',
    '- Protocol, then ethics review and a contract at each site',
    '- Site activation: the site may now screen patients',
    '',
    '# Enrolment',
    '- Screening checks each patient against the criteria',
    '- Screen failure: the patient does not qualify',
    '- Enrolment against plan is the KPI to watch',
    '',
    '# Data',
    '- Sites enter data in EDC; queries fix errors',
    '- Monitors check data against source records',
    '- Database lock: data frozen for analysis',
    '',
    '# Takeaway',
    'Slow enrolment is the most common cause of trial delay'
  ];
  var toAt = finder('ph-trial-ops', toCode);
  /* HP-205 Phase III (fictional): 2,400 patients, 100 sites, 12 months of planned enrolment */
  var TO_PLAN_N = 2400, TO_SITES = 100, TO_MONTHS = 12;
  var TO_RATE = TO_PLAN_N / TO_MONTHS / TO_SITES;                 /* patients per site per month */
  var TO_ACT = [10, 30, 55, 75, 90, 100];                          /* sites active at the end of months 1..6 */
  var TO_SCR = 2250, TO_ENR = 1800, TO_FAIL = TO_SCR - TO_ENR, TO_SFR = Math.round(100 * TO_FAIL / TO_SCR);
  var TO_PLAN = [600, 1200, 1800, 2400], TO_REAL = [240, 720, 1200, 1800];   /* cumulative at months 3, 6, 9, 12 */
  var TO_PCT = Math.round(100 * TO_REAL[3] / TO_PLAN[3]);
  var TO_NOW = (TO_REAL[3] - TO_REAL[2]) / 3, TO_LEFT = TO_PLAN_N - TO_REAL[3], TO_MORE = TO_LEFT / TO_NOW;
  var TO_PAGES = 48000, TO_Q = 2400, TO_QR = 100 * TO_Q / TO_PAGES;
  var TO_LOCK = [['Last data in', 2, 'blue'], ['Queries closed', 4, 'amber'], ['Coding &amp; review', 2, 'purple']];
  var TO_LOCKW = sum(TO_LOCK.map(function (s) { return s[1]; }));
  if (TO_RATE !== 2 || TO_REAL[3] !== TO_ENR || TO_SFR !== 20 || TO_PCT !== 75 || TO_NOW !== 200 || TO_MORE !== 3 ||
    TO_QR !== 5 || TO_LOCKW !== 8 || TO_ACT[2] !== 55) throw new Error('ph-trial-ops: data');
  var TO_GX = function (k) { return 30 + k * 84; };
  var TO_H = function (v) { return Math.round(v * 0.1); };
  var TO_LX = []; TO_LOCK.reduce(function (x, s) { TO_LX.push(x); return x + s[1] * 50; }, 20);
  var TO_ALL = ['sp', 'cro', 'site', 'pt', 'irb', 'ach', 'sch', 'leg0', 'leg1', 'fc', 'fcl', 'edc', 'dm', 'mon', 'qr',
    'lh', 'lp', 'lk', 'side', 'moral'].concat(keys('st', 4), keys('a', 6), keys('al', 6), keys('sl', 3), keys('sb', 3), keys('p', 4),
    keys('r', 4), keys('ml', 4), keys('ls', 3), keys('k', 5));
  var TO_W = ['w0', 'w1', 'w2', 'w3'];
  var TO_WHO = ['sp', 'cro', 'site', 'pt', 'irb'];
  var TO_ENRL = ['leg0', 'leg1'].concat(keys('p', 4), keys('r', 4), keys('ml', 4));
  S.push({
    level: 'mid', id: 'ph-trial-ops', title: 'Running a Clinical Trial: Sites, Data and KPIs', pillar: 'Clinical operations', file: 'trial-ops.md',
    tag: 'A trial is a project across <b>a hundred hospitals</b>; enrolment speed and clean data decide when it ends.',
    code: toCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 81 L 165 81', {}) + wire($('w1'), 'M 295 81 L 310 81', {}) + wire($('w2'), 'M 375 112 L 375 170', {}) +
      wire($('w3'), 'M 295 201 L 310 201', {})) +
      node('sp', 20, 50, 130, 62, 'Sponsor', 'Hoshi Pharma', 'purple') +
      node('cro', 165, 50, 130, 62, 'CRO', 'runs it for the sponsor', 'blue') +
      node('site', 310, 50, 130, 62, '100 sites', 'hospitals, doctors', 'green') +
      node('pt', 310, 170, 130, 62, 'Patients', f('{0} planned', num(TO_PLAN_N)), 'green') +
      node('irb', 165, 170, 130, 62, 'Ethics review', 'protects patients', 'amber') +
      ['Protocol', 'Ethics review', 'Contract', 'Site active'].map(function (t, k) {
        return chip('st' + k, 20 + k * 108, 270, 100, 44, t, k === 3 ? 'green' : 'gray');
      }).join('') +
      cap('ach', 20, 40, 430, f('Sites active at the end of each month (of {0})', TO_SITES)) +
      TO_ACT.map(function (v, k) {
        return vbar('a' + k, 40 + k * 66, 320, 46, Math.round(v * 2), v, k === 2 ? 'amber' : 'green') +
          cap('al' + k, 30 + k * 66, 328, 66, f('Month {0}', k + 1));
      }).join('') +
      cap('sch', 20, 40, 430, 'First 12 months of screening (HP-205, fictional)') +
      [['Screened', TO_SCR, 'blue'], ['Screen failures', TO_FAIL, 'red'], ['Enrolled', TO_ENR, 'green']].map(function (r, k) {
        return blab('sl' + k, 20, 80 + k * 56, 120, 42, r[0]) + bar('sb' + k, 150, 80 + k * 56, Math.round(r[1] / 8), 42, num(r[1]), r[2]);
      }).join('') +
      tag('leg0', 20, 40, 180, 'Plan (cumulative)', 'purple') + tag('leg1', 210, 40, 130, 'Actual', 'blue') +
      TO_PLAN.map(function (v, k) {
        return vbar('p' + k, TO_GX(k), 340, 36, TO_H(v), num(v), 'purple') + vbar('r' + k, TO_GX(k) + 38, 340, 36, TO_H(TO_REAL[k]), num(TO_REAL[k]), 'blue') +
          cap('ml' + k, TO_GX(k), 346, 80, f('Month {0}', 3 * (k + 1)));
      }).join('') +
      vbar('fc', TO_GX(4) + 18, 340, 40, TO_H(TO_PLAN_N), num(TO_PLAN_N), 'amber') +
      cap('fcl', TO_GX(4), 346, 80, f('Month {0}', TO_MONTHS + TO_MORE)) +
      node('edc', 20, 80, 130, 62, 'Site staff', 'enter visit data', 'green') +
      node('dm', 165, 80, 130, 62, 'EDC', 'checks each entry', 'blue') +
      node('mon', 310, 80, 130, 62, 'Data manager', 'raises queries', 'purple') +
      tag('qr', 20, 200, 420, f('{0} queries on {1} pages = {2} per 100 pages', num(TO_Q), num(TO_PAGES), TO_QR), 'amber') +
      cap('lh', 20, 60, 430, 'Last patient’s last visit (LPLV) → database lock') +
      TO_LOCK.map(function (s, k) { return seg('ls' + k, TO_LX[k], 110, s[1] * 50, 60, s[0], f('{0} wks', s[1]), s[2]); }).join('') +
      tag('lp', 20, 190, 130, 'LPLV · week 0', 'gray') + tag('lk', 290, 190, 150, f('Lock · week {0}', TO_LOCKW), 'green') +
      [['Enrolment vs plan', f('{0}% at month 12', TO_PCT), 'red'], ['Sites active by month 3', f('{0} of {1}', TO_ACT[2], TO_SITES), 'amber'],
        ['Screen-failure rate', f('{0}%', TO_SFR), 'gray'], ['Queries per 100 pages', String(TO_QR), 'gray'], ['LPLV to lock', f('{0} weeks', TO_LOCKW), 'green']].map(function (r, k) {
        return row('k' + k, 20, 40 + k * 64, 420, String(k + 1), '<b>' + r[0] + '</b>: ' + r[1], r[2]);
      }).join('') +
      side('side') +
      moral('moral', 'Slow enrolment is the most common cause of trial delay'),
    steps: [
      { line: toAt('# Running a clinical trial', 'A sponsor plans it; a CRO and hospital sites run it'), say: 'The <b>sponsor</b> (the drug company) owns the trial. A <b>CRO</b> often runs it, and the doctors at each hospital <b>site</b> treat the patients.', run: function (a) {
        a.text($('side'), hd('Who does what') + li('<b>Sponsor</b>: designs, pays and is responsible for the trial.') +
          li('<b>CRO</b>: contract research organisation, hired to run parts of it.') + li('<b>Site</b>: a hospital or clinic with an investigator (doctor).'));
        paint(a, TO_ALL, TO_WHO.concat(['side'])); wires(a, TO_W, ['w0', 'w1', 'w2', 'w3']);
        a.send($('sp'), $('cro'), 'protocol');
      }, wait: 3800 },
      { line: toAt('# Start-up', '- Protocol, then ethics review and a contract at each site', '- Site activation: the site may now screen patients'), say: 'Before any patient joins, each site needs <b>ethics approval</b> and a <b>contract</b>. Only then is the site <b>activated</b>.', run: function (a) {
        a.text($('side'), hd('Start-up') + li('<b>Protocol</b>: the plan: who, what dose, which tests, when.') +
          li('<b>Ethics review</b> (治験審査委員会, IRB): checks the trial is safe and fair.') + li('Contracts and budgets are often the slowest part.'));
        paint(a, TO_ALL, TO_WHO.concat(keys('st', 4), ['side'])); wires(a, TO_W, ['w0', 'w1', 'w2', 'w3']);
        a.flash($('st3'));
      }, wait: 3800 },
      { line: toAt('- Site activation: the site may now screen patients'), say: f('Sites switch on slowly. By the end of month 3 only <b>{0} of {1}</b> sites are active, so enrolment starts slower than planned.', TO_ACT[2], TO_SITES), run: function (a) {
        a.text($('side'), hd('Why start-up drags') + li('Each hospital has its own contract and review steps.') +
          li('Staff, drug supply and training must be ready.') + li(f('The plan assumed {0} patients per site per month once active.', TO_RATE)));
        paint(a, TO_ALL, ['ach', 'side'].concat(keys('a', 6), keys('al', 6))); wires(a, TO_W, []);
        a.flash($('a2'));
      }, wait: 3800 },
      { line: toAt('# Enrolment', '- Screening checks each patient against the criteria', '- Screen failure: the patient does not qualify'), say: f('In 12 months, sites screen {0} people. <b>{1}</b> do not meet the criteria, a screen-failure rate of <b>{2}%</b>.', num(TO_SCR), num(TO_FAIL), TO_SFR), run: function (a) {
        a.text($('side'), hd('Screening') + li('<b>Inclusion criteria</b>: who may join (age, diagnosis, lab values).') +
          li('<b>Exclusion criteria</b>: who may not (other illness, other medicines).') + li('Strict criteria protect patients but slow enrolment.'));
        paint(a, TO_ALL, ['sch', 'side'].concat(keys('sl', 3), keys('sb', 3))); wires(a, TO_W, []);
        a.flash($('sb1'));
      }, wait: 4000 },
      { line: toAt('- Enrolment against plan is the KPI to watch'), say: f('The plan was {0} patients by month 12. Only <b>{1}</b> are enrolled: <b>{2}% of plan</b>. The gap opened in the first months, when few sites were active.', num(TO_PLAN[3]), num(TO_REAL[3]), TO_PCT), run: function (a) {
        a.text($('side'), hd('Enrolment curve') + li('Plan: a straight line from day one.') +
          li('Real: slow at first, faster once all sites are active.') + li('Weekly tracking by site and country spots problems early.'));
        paint(a, TO_ALL, TO_ENRL.concat(['side'])); wires(a, TO_W, []);
        a.flash($('r3'));
      }, wait: 4200 },
      { line: toAt('- Enrolment against plan is the KPI to watch'), say: f('Now sites enrol <b>{0} a month</b>. The last {1} patients need {2} more months, so enrolment ends in month <b>{3}</b>, not {4}.', TO_NOW, TO_LEFT, TO_MORE, TO_MONTHS + TO_MORE, TO_MONTHS), run: function (a) {
        a.text($('side'), hd('Ways to catch up') + li('Open extra sites in faster countries.') +
          li('Help sites find patients: referral networks, patient registries.') + li('Review criteria that exclude many people without a safety reason.'));
        paint(a, TO_ALL, TO_ENRL.concat(['fc', 'fcl', 'side'])); wires(a, TO_W, []);
        a.flash($('fc'));
      }, wait: 4200 },
      { line: toAt('# Data', '- Sites enter data in EDC; queries fix errors', '- Monitors check data against source records'), say: f('Sites type visit data into <b>EDC</b>. Checks and data managers raise <b>queries</b> when values look wrong: here {0} per 100 pages.', TO_QR), run: function (a) {
        a.text($('side'), hd('EDC and queries') + li('<b>EDC</b>: electronic data capture, the trial database.') +
          li('<b>Query</b>: a question to the site: “Is this weight right?”') + li('<b>Monitors</b> (CRAs) compare entries with hospital records.'));
        paint(a, TO_ALL, ['edc', 'dm', 'mon', 'qr', 'side']); wires(a, TO_W, []);
        a.send($('edc'), $('dm'), 'data');
        a.later(700, function () { a.send($('mon'), $('edc'), 'query'); });
      }, wait: 4200 },
      { line: toAt('- Database lock: data frozen for analysis'), say: f('After the <b>last patient’s last visit</b>, the team enters the last data, closes queries and codes terms. Here <b>database lock</b> comes {0} weeks later.', TO_LOCKW), run: function (a) {
        a.text($('side'), hd('Database lock') + li('No more changes: the statisticians can unblind and analyse.') +
          li('Then the <b>topline result</b>: did the trial meet its goal?') + li('Every week saved here is a week earlier to filing.'));
        paint(a, TO_ALL, ['lh', 'lp', 'lk', 'side'].concat(keys('ls', 3))); wires(a, TO_W, []);
        a.flash($('ls1'));
      }, wait: 4200 },
      { line: toAt('# Takeaway', 'Slow enrolment is the most common cause of trial delay'), say: 'These five numbers form a simple <b>trial dashboard</b>. Enrolment against plan comes first, because a late trial delays the whole launch.', run: function (a) {
        a.text($('side'), hd('Read the dashboard') + li('<b>Red</b>: act now (open sites, fix criteria).') +
          li('<b>Amber</b>: watch it week by week.') + li('Track the same KPIs per country and per site.'));
        paint(a, TO_ALL, keys('k', 5).concat(['side', 'moral'])); wires(a, TO_W, []);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. GMP manufacturing and supply ======================= */
  var mfCode = [
    '# From molecule to pack',
    'Active ingredient → tablets → packs → release → patients',
    '',
    '# Every batch is documented',
    '- A batch record logs each step, material and check',
    '- QC tests samples in the lab',
    '- QA reviews everything and releases the batch',
    '',
    '# When something goes wrong',
    '- Deviation: a step did not follow the procedure',
    '- Find the root cause, then CAPA',
    '',
    '# Distribution',
    '- Wholesalers deliver to hospitals and pharmacies',
    '- Biologics travel in a cold chain at 2–8 °C',
    '',
    '# KPIs',
    '- Right first time: batches with no deviation',
    '- Release lead time: end of production to release',
    '- OTIF: orders delivered on time and in full',
    '',
    '# Takeaway',
    'Quality is built into the process, not tested in at the end'
  ];
  var mfAt = finder('ph-gmp-supply', mfCode);
  /* Hoshi Pharma Kofu plant, one year (fictional) */
  var MF_ST = [['Active ingredient', 'purple'], ['Tablets', 'blue'], ['Packs', 'blue'], ['QC tests', 'amber'], ['QA release', 'green'], ['Wholesaler', 'gray']];
  var MF_QC = ['Assay', 'Dissolution', 'Impurities', 'Microbes'];
  var MF_B = 200, MF_DEV = [['Critical', 1, 'red'], ['Major', 5, 'amber'], ['Minor', 18, 'gray']];
  var MF_ND = sum(MF_DEV.map(function (d) { return d[1]; })), MF_RFT = Math.round(100 * (MF_B - MF_ND) / MF_B);
  var MF_LT = [['QC testing', 10, 'amber'], ['QA review', 4, 'green']], MF_LTT = sum(MF_LT.map(function (s) { return s[1]; })), MF_LTG = 10;
  var MF_ORD = 5000, MF_OK = 4700, MF_OTIF = Math.round(100 * MF_OK / MF_ORD);
  if (MF_ND !== 24 || MF_RFT !== 88 || MF_LTT !== 14 || MF_OTIF !== 94 || MF_ST.length !== 6) throw new Error('ph-gmp-supply: data');
  var MF_PX = 400 / MF_B;
  var MF_ALL = ['dot', 'br', 'qa', 'dv', 'rc', 'cp', 'rfh', 'rf0', 'rf1', 'rft', 'lth', 'ltg', 'ltt', 'wh', 'hp', 'ph', 'cold', 'otif', 'side', 'moral']
    .concat(keys('c', 6), keys('q', 4), keys('d', 3), keys('lt', 2));
  var MF_W = ['w0', 'w1', 'w2', 'w3'];
  var mfFlow = function (a, k) {
    mark(a, keys('c', 6), k < 0 ? [] : ['c' + k], 'on');
    a.move($('dot'), 20 + (k < 0 ? 0 : k) * 72 + 26, 92);
  };
  S.push({
    level: 'mid', id: 'ph-gmp-supply', title: 'GMP Manufacturing: From Batch to Pharmacy', pillar: 'Manufacturing', file: 'gmp-supply.md',
    tag: 'Every batch is <b>recorded, tested and released</b> by quality staff before it may reach a patient.',
    code: mfCode.join('\n'),
    html: svg(wire($('w0'), 'M 150 250 L 200 250', {}) + wire($('w1'), 'M 290 250 L 330 200', {}) + wire($('w2'), 'M 150 250 L 330 200', {}) +
      wire($('w3'), 'M 150 250 L 330 300', {})) +
      MF_ST.map(function (s, k) { return chip('c' + k, 20 + k * 72, 30, 68, 50, s[0], s[1]); }).join('') +
      I($('dot'), 46, 92, '', { w: 20, h: 20, cls: P + 'dot purple hidden' }) +
      card('br', 20, 130, 420, hd('Batch record · batch K-0417 (fictional)') +
        li('Materials: lot numbers of every ingredient used.') + li('Steps: weigh, mix, press; who did it, when, which machine.') +
        li('In-process checks: tablet weight and hardness.'), 'blue') +
      MF_QC.map(function (t, k) { return chip('q' + k, 20 + k * 106, 140, 100, 50, t + ' ✓', 'amber'); }).join('') +
      card('qa', 20, 210, 420, hd('QA release') + li('Reviews the batch record, QC results and any deviations.') +
        li('Japan: the plant decides on shipment, then the marketing authorisation holder decides on release to the market (GQP).'), 'green') +
      node('dv', 20, 220, 130, 60, 'Deviation', 'a step went wrong', 'red') +
      node('rc', 200, 220, 90, 60, 'Root cause', 'why?', 'amber') +
      node('cp', 330, 170, 110, 60, 'CAPA', 'fix and prevent', 'green') +
      cap('rfh', 20, 140, 420, f('{0} batches this year', MF_B)) +
      seg('rf0', 20, 170, (MF_B - MF_ND) * MF_PX, 50, 'No deviation', num(MF_B - MF_ND), 'green') +
      seg('rf1', 20 + (MF_B - MF_ND) * MF_PX, 170, MF_ND * MF_PX, 50, '', num(MF_ND), 'red') +
      MF_DEV.map(function (d, k) { return tag('d' + k, 20 + k * 142, 240, 136, f('{0}: {1}', d[0], d[1]), d[2]); }).join('') +
      tag('rft', 20, 300, 420, f('Right first time = {0} ÷ {1} = {2}%', MF_B - MF_ND, MF_B, MF_RFT), 'green') +
      cap('lth', 20, 140, 420, 'Days from end of production to release') +
      MF_LT.map(function (s, k) { return seg('lt' + k, 20 + (k ? MF_LT[0][1] * 28 : 0), 170, s[1] * 28, 50, s[0], f('{0} days', s[1]), s[2]); }).join('') +
      tag('ltt', 20, 240, 200, f('Total {0} days', MF_LTT), 'amber') + tag('ltg', 240, 240, 200, f('Target {0} days', MF_LTG), 'green') +
      node('wh', 20, 220, 130, 60, 'Wholesaler', 'stores, delivers', 'gray') +
      node('hp', 330, 170, 110, 60, 'Hospital', '', 'blue') +
      node('ph', 330, 270, 110, 60, 'Pharmacy', '', 'blue') +
      tag('cold', 160, 340, 280, 'Biologics: 2–8 °C all the way', 'blue') +
      tag('otif', 20, 140, 420, f('OTIF = {0} ÷ {1} orders = {2}%', num(MF_OK), num(MF_ORD), MF_OTIF), 'green') +
      side('side') +
      moral('moral', 'Quality is built into the process, not tested in at the end'),
    steps: [
      { line: mfAt('# From molecule to pack', 'Active ingredient → tablets → packs → release → patients'), say: 'A medicine is made in steps: the <b>active ingredient</b>, then tablets, then packs. Nothing leaves until quality staff <b>release</b> it.', run: function (a) {
        a.text($('side'), hd('Two kinds of plant') + li('<b>API plant</b>: makes the active pharmaceutical ingredient, often by chemistry.') +
          li('<b>Drug product plant</b>: mixes it with other ingredients into tablets, vials or injections.') + li('All of it runs under <b>GMP</b>: Good Manufacturing Practice.'));
        paint(a, MF_ALL, keys('c', 6).concat(['dot', 'side'])); wires(a, MF_W, []);
        mfFlow(a, 0); a.later(400, function () { mfFlow(a, 2); });
      }, wait: 3800 },
      { line: mfAt('# Every batch is documented', '- A batch record logs each step, material and check'), say: 'Each batch has a <b>batch record</b>: every material, step, person, machine and check. It lets anyone trace a pack back to how it was made.', run: function (a) {
        a.text($('side'), hd('Why record so much?') + li('If a problem appears later, the record shows <b>which batches</b> are affected.') +
          li('A plant may use paper or an <b>electronic batch record</b> in its MES.') + li('MES: manufacturing execution system.'));
        paint(a, MF_ALL, keys('c', 6).concat(['dot', 'br', 'side'])); wires(a, MF_W, []);
        mfFlow(a, 2);
      }, wait: 3800 },
      { line: mfAt('- QC tests samples in the lab', '- QA reviews everything and releases the batch'), say: '<b>QC</b> tests samples against the specification. <b>QA</b> then reviews the whole story and decides: release or reject.', run: function (a) {
        a.text($('side'), hd('QC and QA') + li('<b>QC</b> (quality control): lab tests; results kept in a LIMS.') +
          li('<b>QA</b> (quality assurance): checks the system and the record, then signs the release.') + li('The EU calls the person who releases a batch the Qualified Person.'));
        paint(a, MF_ALL, keys('c', 6).concat(keys('q', 4), ['dot', 'qa', 'side'])); wires(a, MF_W, []);
        mfFlow(a, 4);
      }, wait: 4200 },
      { line: mfAt('# When something goes wrong', '- Deviation: a step did not follow the procedure', '- Find the root cause, then CAPA'), say: 'When a step does not follow the procedure, staff record a <b>deviation</b>. QA finds the <b>root cause</b>, then a <b>CAPA</b> fixes it and stops it coming back.', run: function (a) {
        a.text($('side'), hd('CAPA') + li('<b>Corrective action</b>: fix this problem.') +
          li('<b>Preventive action</b>: stop it happening again.') + li('Example: a mixer ran 5 minutes short; cause: an unclear screen; CAPA: a new screen and training.'));
        paint(a, MF_ALL, keys('c', 6).concat(['dv', 'rc', 'cp', 'side'])); wires(a, MF_W, ['w0', 'w1']);
        mark(a, keys('c', 6), [], 'on');
        a.flash($('dv'));
      }, wait: 4200 },
      { line: mfAt('# KPIs', '- Right first time: batches with no deviation'), say: f('This year the plant made {0} batches; {1} had a deviation. <b>Right first time</b> is <b>{2}%</b>, and the one critical deviation gets the most attention.', MF_B, MF_ND, MF_RFT), run: function (a) {
        a.text($('side'), hd('Deviation classes') + li('<b>Critical</b>: could harm patients.') + li('<b>Major</b>: could affect quality.') +
          li('<b>Minor</b>: no effect on quality, still recorded and trended.'));
        paint(a, MF_ALL, keys('c', 6).concat(['rfh', 'rf0', 'rf1', 'rft', 'side'], keys('d', 3))); wires(a, MF_W, []);
        a.flash($('rf1'));
      }, wait: 4200 },
      { line: mfAt('- Release lead time: end of production to release'), say: f('A finished batch waits <b>{0} days</b> for testing and review, against a target of {1}. Stock in quarantine is cash that cannot be sold yet.', MF_LTT, MF_LTG), run: function (a) {
        a.text($('side'), hd('Ways to cut it') + li('Plan lab capacity with production, not after it.') +
          li('<b>Review by exception</b>: electronic records flag only what needs a look.') + li('Fewer deviations also mean faster reviews.'));
        paint(a, MF_ALL, keys('c', 6).concat(['lth', 'ltt', 'ltg', 'side'], keys('lt', 2))); wires(a, MF_W, []);
        a.flash($('ltt'));
      }, wait: 4200 },
      { line: mfAt('# Distribution', '- Wholesalers deliver to hospitals and pharmacies', '- Biologics travel in a cold chain at 2–8 °C'), say: 'Released packs go to <b>wholesalers</b>, who deliver to hospitals and pharmacies. Biologics need a <b>cold chain</b> at 2–8 °C, with loggers in every shipment.', run: function (a) {
        a.text($('side'), hd('GDP') + li('<b>Good Distribution Practice</b>: rules for storing and moving medicines.') +
          li('Temperature, security and traceability at every step.') + li('Serial numbers help find fakes and recall faster.'));
        paint(a, MF_ALL, keys('c', 6).concat(['wh', 'hp', 'ph', 'cold', 'dot', 'side'])); wires(a, MF_W, ['w2', 'w3']);
        mfFlow(a, 5);
        a.send($('wh'), $('hp'), 'packs');
      }, wait: 4200 },
      { line: mfAt('- OTIF: orders delivered on time and in full'), say: f('<b>OTIF</b> counts orders delivered on time <b>and</b> in full: {0} of {1}, or <b>{2}%</b>. A missed order can mean a patient without their medicine.', num(MF_OK), num(MF_ORD), MF_OTIF), run: function (a) {
        a.text($('side'), hd('Supply KPIs') + li('<b>OTIF</b>: on time and in full, as one number.') +
          li('<b>Stock-outs</b>: products not available to order.') + li('<b>Days of stock</b>: how long current stock lasts.'));
        paint(a, MF_ALL, keys('c', 6).concat(['otif', 'wh', 'hp', 'ph', 'side'])); wires(a, MF_W, ['w2', 'w3']);
        mfFlow(a, 5);
      }, wait: 4000 },
      { line: mfAt('# Takeaway', 'Quality is built into the process, not tested in at the end'), say: 'Testing a few samples cannot prove every tablet is good. Quality comes from a <b>controlled process</b>, trained people and records, checked by QA.', run: function (a) {
        a.text($('side'), hd('The plant scorecard') + li(f('Right first time: <b>{0}%</b>', MF_RFT)) +
          li(f('Release lead time: <b>{0} days</b> (target {1})', MF_LTT, MF_LTG)) + li(f('OTIF: <b>{0}%</b>', MF_OTIF)));
        paint(a, MF_ALL, keys('c', 6).concat(['br', 'side', 'moral'])); wires(a, MF_W, []);
        mfFlow(a, -1);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Systems map and data flow ======================= */
  var syCode = [
    '# One drug, many systems',
    'Each stage of the value chain has its own systems',
    '',
    '# R&D',
    '- ELN: electronic lab notebook',
    '- LIMS: lab samples and results',
    '',
    '# Clinical',
    '- CTMS runs the trial; EDC collects patient data',
    '- IRT randomises patients and ships trial drug',
    '',
    '# Regulatory',
    '- RIM tracks submissions and approvals',
    '',
    '# Manufacturing and supply',
    '- MES runs batches; ERP plans materials and orders',
    '',
    '# Safety and commercial',
    '- A safety database stores adverse event cases',
    '- CRM supports medical reps',
    '',
    '# Data platform',
    '- A data lake joins it all, with master data for products',
    '',
    '# GxP systems must be validated',
    '- Validation effort follows the risk to patients and data',
    '',
    '# Takeaway',
    'One product code links every system, from lab to patient'
  ];
  var syAt = finder('ph-systems', syCode);
  /* lanes: [label, [[key, name, sub, gxp]]] */
  var SY_LN = [
    ['R&amp;D', [['eln', 'ELN', 'lab notebook', 0], ['lims', 'LIMS', 'samples', 1]]],
    ['Clinical', [['ctms', 'CTMS', 'trial plan', 1], ['edc', 'EDC', 'patient data', 1], ['irt', 'IRT', 'randomise', 1]]],
    ['Regulatory', [['rim', 'RIM', 'submissions', 1]]],
    ['Plant &amp; supply', [['mes', 'MES', 'batches', 1], ['erp', 'ERP', 'orders', 1]]],
    ['Safety · sales', [['safe', 'Safety DB', 'cases', 1], ['crm', 'CRM', 'reps', 0]]]
  ];
  var SY_SYS = []; SY_LN.forEach(function (l, r) { l[1].forEach(function (s, c) { SY_SYS.push({ k: s[0], n: s[1], s: s[2], g: s[3], r: r, c: c }); }); });
  var SY_N = SY_SYS.length, SY_G = SY_SYS.filter(function (s) { return s.g; }).map(function (s) { return s.k; });
  if (SY_N !== 10 || SY_G.length !== 8 || SY_LN.length !== 5) throw new Error('ph-systems: data');
  var SY_KEYS = SY_SYS.map(function (s) { return s.k; });
  var syLane = function (r) { return SY_SYS.filter(function (s) { return s.r <= r; }).map(function (s) { return s.k; }).concat(keys('ln', r + 1)); };
  var SY_ALL = ['dl', 'pc', 'side', 'moral'].concat(SY_KEYS, keys('ln', 5));
  var SY_ON = function (a, r) { mark(a, SY_KEYS, SY_SYS.filter(function (s) { return s.r === r; }).map(function (s) { return s.k; }), 'on'); };
  S.push({
    level: 'mid', id: 'ph-systems', title: 'Pharma Systems Map and Data Flow', pillar: 'IT systems', file: 'systems.md',
    tag: 'A sample architecture: <b>one system per stage</b>, joined by product and patient data, most of it under GxP.',
    code: syCode.join('\n'),
    html: SY_LN.map(function (l, r) { return I($('ln' + r), 20, 40 + r * 60, l[0], { w: 88, h: 48, cls: P + 'lane hidden' }); }).join('') +
      SY_SYS.map(function (s) { return node(s.k, 112 + s.c * 110, 40 + s.r * 60, 104, 48, s.n, s.s, ['purple', 'blue', 'amber', 'gray', 'green'][s.r]); }).join('') +
      node('dl', 20, 340, 420, 44, 'Data platform', 'data lake · product master · reports', 'purple') +
      tag('pc', 112, 8, 328, 'Product code HP-205 links them all', 'purple') +
      side('side') +
      moral('moral', 'One product code links every system, from lab to patient'),
    steps: [
      { line: syAt('# One drug, many systems', 'Each stage of the value chain has its own systems'), say: f('A drug company runs <b>a system for each stage</b>. This map shows {0} typical ones in five lanes, plus a data platform below.', SY_N), run: function (a) {
        a.text($('side'), hd('How to read the map') + li('Each row is a stage of the value chain.') +
          li('Boxes are systems; most are bought as software, often in the cloud.') + li('The data platform at the bottom joins them.'));
        paint(a, SY_ALL, SY_KEYS.concat(keys('ln', 5), ['dl', 'side'])); mark(a, SY_KEYS, [], 'on'); mark(a, SY_KEYS, [], 'gxp');
      }, wait: 3800 },
      { line: syAt('# R&D', '- ELN: electronic lab notebook', '- LIMS: lab samples and results'), say: 'In <b>R&amp;D</b>, scientists record experiments in an <b>ELN</b>. A <b>LIMS</b> tracks samples and test results, in research and in plant labs.', run: function (a) {
        a.text($('side'), hd('R&amp;D data') + li('<b>ELN</b>: experiments, methods, results; proof of who invented what.') +
          li('<b>LIMS</b>: laboratory information management system.') + li('Molecule data feeds the patent and the dossier.'));
        paint(a, SY_ALL, syLane(0).concat(['side'])); SY_ON(a, 0); mark(a, SY_KEYS, [], 'gxp');
      }, wait: 3800 },
      { line: syAt('# Clinical', '- CTMS runs the trial; EDC collects patient data', '- IRT randomises patients and ships trial drug'), say: '<b>Clinical</b> systems run the trial. <b>CTMS</b> tracks sites and visits, <b>EDC</b> holds patient data, and <b>IRT</b> assigns each patient a treatment.', run: function (a) {
        a.text($('side'), hd('Clinical data') + li('<b>CTMS</b>: clinical trial management system.') +
          li('<b>IRT</b>: interactive response technology; randomises and sends drug kits to sites.') + li('Patient data is <b>coded</b> (no names) to protect privacy.'));
        paint(a, SY_ALL, syLane(1).concat(['side'])); SY_ON(a, 1); mark(a, SY_KEYS, [], 'gxp');
        a.send($('irt'), $('edc'), 'kit no.');
      }, wait: 4000 },
      { line: syAt('# Regulatory', '- RIM tracks submissions and approvals'), say: '<b>RIM</b> tracks every submission, approval and label in every country. The dossier is published in the electronic CTD format (eCTD).', run: function (a) {
        a.text($('side'), hd('Regulatory data') + li('<b>RIM</b>: regulatory information management.') +
          li('Which product is approved where, for what, with which label.') + li('Plants may only ship what is approved for that country.'));
        paint(a, SY_ALL, syLane(2).concat(['side'])); SY_ON(a, 2); mark(a, SY_KEYS, [], 'gxp');
      }, wait: 3800 },
      { line: syAt('# Manufacturing and supply', '- MES runs batches; ERP plans materials and orders'), say: '<b>MES</b> guides operators through each batch step by step. <b>ERP</b> plans materials, stock, orders and money.', run: function (a) {
        a.text($('side'), hd('Plant data') + li('<b>MES</b>: electronic batch records and machine data.') +
          li('<b>ERP</b>: purchasing, inventory, finance; batch status (quarantine / released).') + li('LIMS results feed the release decision.'));
        paint(a, SY_ALL, syLane(3).concat(['side'])); SY_ON(a, 3); mark(a, SY_KEYS, [], 'gxp');
        a.send($('mes'), $('erp'), 'batch done');
      }, wait: 3800 },
      { line: syAt('# Safety and commercial', '- A safety database stores adverse event cases', '- CRM supports medical reps'), say: 'The <b>safety database</b> stores every reported side effect. <b>CRM</b> plans visits by medical reps (MRs), who may also pass on safety reports.', run: function (a) {
        a.text($('side'), hd('Safety and sales data') + li('Safety cases come from trials, doctors, patients and papers.') +
          li('An MR who hears of a side effect must pass it on quickly.') + li('So CRM and the safety database are linked.'));
        paint(a, SY_ALL, syLane(4).concat(['side'])); SY_ON(a, 4); mark(a, SY_KEYS, [], 'gxp');
        a.send($('crm'), $('safe'), 'report');
      }, wait: 4000 },
      { line: syAt('# Data platform', '- A data lake joins it all, with master data for products'), say: 'A <b>data platform</b> brings copies of the data together for reports and analytics. A <b>product master</b> makes sure every system means the same product.', run: function (a) {
        a.text($('side'), hd('Master data') + li('One product code, one site code, one country code everywhere.') +
          li('Without it, sales, supply and safety cannot be joined.') + li('Reports from the platform still need access control.'));
        paint(a, SY_ALL, syLane(4).concat(['dl', 'pc', 'side'])); mark(a, SY_KEYS, [], 'on'); mark(a, SY_KEYS, [], 'gxp');
        a.send($('edc'), $('dl'), 'data');
        a.later(500, function () { a.send($('erp'), $('dl'), 'data'); });
      }, wait: 4000 },
      { line: syAt('# GxP systems must be validated', '- Validation effort follows the risk to patients and data'), say: f('<b>{0} of {1}</b> systems here are GxP (dashed): they affect patient safety, product quality or trial data. They must be <b>validated</b> for their intended use.', SY_G.length, SY_N), run: function (a) {
        a.text($('side'), hd('Computerised system validation') + li('Show the system does what it should, and keep it that way.') +
          li('Test more where the risk is higher; less for low-risk functions.') + li('Every change goes through change control.'));
        paint(a, SY_ALL, syLane(4).concat(['dl', 'pc', 'side'])); mark(a, SY_KEYS, [], 'on'); mark(a, SY_KEYS, SY_G, 'gxp');
      }, wait: 4200 },
      { line: syAt('# Takeaway', 'One product code links every system, from lab to patient'), say: 'Learn this map and you can place any pharma IT project: which lane, which data, and whether <b>GxP</b> rules apply.', run: function (a) {
        a.text($('side'), hd('Typical projects') + li('Moving EDC or the safety database to the cloud.') +
          li('Joining sales and supply data for demand planning.') + li('Replacing paper batch records with MES.'));
        paint(a, SY_ALL, syLane(4).concat(['dl', 'pc', 'side', 'moral'])); mark(a, SY_KEYS, [], 'on'); mark(a, SY_KEYS, SY_G, 'gxp');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ph-trial-ops': {
      facts: [['Sponsor', 'The company responsible for a trial (治験依頼者)'], ['CRO', 'Contract research organisation, hired to run trial work'],
        ['Site / investigator', 'A hospital and the doctor responsible for the trial there'], ['Screen failure', 'A screened patient who does not meet the criteria'],
        ['EDC', 'Electronic data capture: the trial’s database'], ['Database lock', 'The point after which trial data can no longer change']],
      pitfalls: ['Planning enrolment as a straight line from day one: sites switch on slowly.', 'Watching only the total: one country or a few sites often cause most of the gap.',
        'Letting queries pile up until the end: it delays database lock.'],
      uses: ['Weekly trial dashboards for study managers.', 'Choosing countries and sites using past enrolment data.'],
      interview: [{ q: 'A Phase III trial is at 75% of planned enrolment. What would you do?', a: 'Find where the gap is (by country, site and screen-failure reason), add sites in faster regions, help sites find patients, and review criteria that exclude many people without a safety reason. Then re-forecast the end date.' },
        { q: 'What is database lock and why does it matter?', a: 'It freezes the trial data so it can be analysed. The time from the last patient’s last visit to lock is on the critical path to filing.' }]
    },
    'ph-gmp-supply': {
      facts: [['GMP', 'Good Manufacturing Practice: rules for making medicines'], ['Batch record', 'The full record of how one batch was made'],
        ['QC / QA', 'Lab testing / overall quality system and release'], ['Deviation', 'A departure from an approved procedure'],
        ['CAPA', 'Corrective and preventive action'], ['OTIF', 'On time in full: share of orders delivered as promised']],
      pitfalls: ['Fixing only the symptom of a deviation, so it comes back.', 'Counting a batch as “right first time” when a deviation was closed as minor without trending it.',
        'Forgetting the cold chain ends at the pharmacy fridge, not the wholesaler.'],
      uses: ['Electronic batch records with review by exception.', 'Plant dashboards for right first time, lead time and OTIF.'],
      interview: [{ q: 'What is the difference between QC and QA?', a: 'QC tests samples against the specification in the lab. QA owns the quality system: it reviews records, deviations and results, and decides whether a batch is released.' },
        { q: 'Why can’t you just test the final product more?', a: 'Tests check only samples. Confidence that every unit is good comes from a validated, controlled process and complete records, so quality must be built in.' }]
    },
    'ph-systems': {
      facts: [['ELN / LIMS', 'Lab notebook / lab sample and result system'], ['CTMS / EDC / IRT', 'Trial management / patient data / randomisation and drug supply'],
        ['RIM', 'Regulatory information management'], ['MES / ERP', 'Batch execution / planning, stock and finance'],
        ['Safety database', 'Stores adverse event cases for pharmacovigilance'], ['CSV', 'Computerised system validation: proving a GxP system is fit for use']],
      pitfalls: ['Treating a cloud GxP system as validated by the vendor alone: the user company stays responsible.', 'Building reports before agreeing a product master.',
        'Changing a validated system without change control.'],
      uses: ['Placing a new IT project on the value chain.', 'Planning which systems need validation and audit trails.'],
      interview: [{ q: 'Which systems in a drug company are usually GxP?', a: 'Those that affect patient safety, product quality or trial data: LIMS, EDC, IRT, CTMS, MES, the quality parts of ERP, RIM and the safety database. A pure sales CRM usually is not, though its safety-report link is.' },
        { q: 'Why does master data matter in pharma?', a: 'Products, sites and countries must mean the same in every system, so you can trace a batch, join sales with supply, and count safety cases per product.' }]
    }
  });
})();
