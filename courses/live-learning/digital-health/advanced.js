/* Digital Health & Telemedicine track: Advanced lessons (level 'adv'): the three sets of rules (medical
 * practice, medical devices, health data), privacy and a data incident, and AI use cases with their limits.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights the note line(s) it
 * illustrates, looked up by their full text with a finder (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: shared classes in core.css (tdigitalhea-*); ids tdigitalhea-a-*. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var C = 'tdigitalhea-', P = C + 'a-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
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
  var dim = function (a, all, on) { all.forEach(function (k) { if (on && on.indexOf(k) < 0) a.add($(k), C + 'dim'); else a.rm($(k), C + 'dim'); }); };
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

  /* ======================= 7. The rules around online care ======================= */
  var rlCode = [
    '# Three sets of rules',
    '- Medical practice: who may treat, and how, at a distance',
    '- Medical devices: software with a medical claim',
    '- Health data: privacy and security',
    '',
    '# Medical practice online',
    '- The doctor decides if online care suits this patient',
    '- Explain the limits; agree a plan for in-person care',
    '- Confirm identity on both sides',
    '',
    '# Software as a medical device (SaMD)',
    '- Intended use: inform, drive, or treat and diagnose?',
    '- And how serious is the condition?',
    '- Higher category → more evidence and review',
    '- A new claim can move the product to a new category',
    '',
    '# Health data',
    '- Most privacy laws treat health data as sensitive',
    '- Japan (APPI): consent is needed to collect it',
    '- EU (GDPR): a special category of personal data',
    '- US (HIPAA): rules for providers, insurers and their partners',
    '',
    '# Feature review at Sora Health (fictional)',
    '- 5 planned features checked against the three questions',
    '',
    '# Takeaway',
    'For every feature ask: practice, device, data'
  ];
  var rlAt = finder('dh-rules', rlCode);
  /* IMDRF-style grid: rows = state of the condition, columns = what the software does */
  var RL_ROWS = ['Critical', 'Serious', 'Non-serious'];
  var RL_COLS = ['Inform', 'Drive', 'Treat / diagnose'];
  var RL_G = [['II', 'III', 'IV'], ['I', 'II', 'III'], ['I', 'I', 'II']];
  var RL_TONE = { I: 'green', II: 'blue', III: 'amber', IV: 'red' };
  if (RL_G[0][2] !== 'IV' || RL_G[2][0] !== 'I' || RL_G[1][1] !== 'II') throw new Error('dh-rules: grid drifted');
  /* feature review: [feature, practice, device, data] */
  var RL_F = [['Sleep score', 0, 0, 1], ['Video visit booking', 1, 0, 1], ['Doctor chat after a visit', 1, 0, 1],
    ['Irregular-rhythm alert', 0, 1, 1], ['Share results with an employer', 0, 0, 1]];
  var RL_N = [1, 2, 3].map(function (c) { return sum(RL_F.map(function (r) { return r[c]; })); });
  if (RL_N.join(',') !== '2,1,5') throw new Error('dh-rules: feature counts drifted');
  var RL_CELLS = []; range(3).forEach(function (r) { range(3).forEach(function (c) { RL_CELLS.push('g' + r + c); }); });
  var RL_GRID = ['gcap'].concat(keys('gh', 3), keys('gr', 3), RL_CELLS);
  var RL_TAB = ['th0', 'th1', 'th2', 'kc']; RL_F.forEach(function (r, i) { RL_TAB.push('fl' + i); range(3).forEach(function (c) { RL_TAB.push('k' + i + c); }); });
  var RL_ALL = ['p0', 'p1', 'p2', 'pc', 'gx', 'jp', 'eu', 'us', 'side', 'moral'].concat(RL_GRID, RL_TAB);
  var rlGrid = function (a, r, c, text, tn) {
    dim(a, RL_CELLS, r < 0 ? null : ['g' + r + c]);
    mark(a, RL_CELLS, r < 0 ? [] : ['g' + r + c]);
    if (text) { a.text($('gx'), text); tone(a, 'gx', tn); }
    return RL_GRID.concat(text ? ['gx', 'side'] : ['side']);
  };
  S.push({
    level: 'adv', id: 'dh-rules', title: 'The Rules Around Online Care', pillar: 'Regulation', file: 'rules.md',
    tag: 'Every digital health feature meets <b>three sets of rules</b>: medical practice, medical devices and health data.',
    code: rlCode.join('\n'),
    html: node('p0', 20, 60, 130, 80, 'Medical practice', 'who treats, and how', 'green') +
      node('p1', 165, 60, 130, 80, 'Medical devices', 'software with a medical claim', 'purple') +
      node('p2', 310, 60, 130, 80, 'Health data', 'privacy and security', 'blue') +
      card('pc', 20, 170, 420, hd('Online care: typical rules for the doctor') +
        li('Decide if online care is <b>suitable</b> for this patient and this problem.') +
        li('Explain the <b>limits</b> and agree how to switch to an in-person visit.') +
        li('Confirm <b>who</b> is on each side of the call.'), 'green') +
      cap('gcap', 20, 34, 420, 'IMDRF risk categories (a common reference)') +
      RL_COLS.map(function (t, c) { return I($('gh' + c), 130 + c * 104, 64, t, { w: 96, cls: C + 'axis hidden' }); }).join('') +
      RL_ROWS.map(function (t, r) { return lab('gr' + r, 20, 92 + r * 58, 100, 50, t); }).join('') +
      RL_CELLS.map(function (k) { var r = +k[1], c = +k[2], v = RL_G[r][c]; return node(k, 130 + c * 104, 92 + r * 58, 96, 50, v, '', RL_TONE[v]); }).join('') +
      tag('gx', 20, 280, 420, '', 'gray') +
      node('jp', 20, 60, 130, 120, 'Japan · APPI', 'health data is “special care-required”: consent to collect it', 'red') +
      node('eu', 165, 60, 130, 120, 'EU · GDPR', 'health data is a special category: stricter grounds to use it', 'blue') +
      node('us', 310, 60, 130, 120, 'US · HIPAA', 'rules for providers, insurers and their partners', 'purple') +
      ['Practice', 'Device', 'Data'].map(function (t, c) { return I($('th' + c), 236 + c * 70, 40, t, { w: 64, cls: C + 'axis hidden' }); }).join('') +
      RL_F.map(function (r, i) {
        return lab('fl' + i, 20, 64 + i * 50, 200, 40, r[0]) +
          range(3).map(function (c) { return node('k' + i + c, 236 + c * 70, 64 + i * 50, 64, 40, r[c + 1] ? '✓' : '·', '', r[c + 1] ? ['green', 'purple', 'blue'][c] : 'gray'); }).join('');
      }).join('') +
      tag('kc', 20, 330, 420, f('Practice {0} · Device {1} · Data {2} of {3} features', RL_N[0], RL_N[1], RL_N[2], RL_F.length), 'amber') +
      side() + moral('Practice, device, data: three questions for every feature'),
    steps: [
      { line: rlAt('# Three sets of rules', '- Medical practice: who may treat, and how, at a distance', '- Medical devices: software with a medical claim', '- Health data: privacy and security'), say: 'Online health products meet <b>three sets of rules</b>: for medical practice, for medical devices, and for health data.', run: function (a) {
        say(a, 'Three questions', ['<b>Practice</b>: is a doctor giving care through it?', '<b>Device</b>: does the software make a medical claim?', '<b>Data</b>: what health data does it touch, and who sees it?']);
        mark(a, ['p0', 'p1', 'p2'], []);
        paint(a, RL_ALL, ['p0', 'p1', 'p2', 'side']);
      }, wait: 3800 },
      { line: rlAt('# Medical practice online', '- The doctor decides if online care suits this patient', '- Explain the limits; agree a plan for in-person care', '- Confirm identity on both sides'), say: 'Online care is still <b>medical practice</b>. The doctor decides if it suits the patient, and plans the switch to in-person care.', run: function (a) {
        say(a, 'Practice rules', ['Many countries set them in law or a national guideline.', 'Japan has a national guideline for online consultations.', 'The platform must make these steps easy, not skip them.']);
        mark(a, ['p0', 'p1', 'p2'], ['p0']);
        paint(a, RL_ALL, ['p0', 'p1', 'p2', 'pc', 'side']);
      }, wait: 4200 },
      { line: rlAt('# Software as a medical device (SaMD)', '- Intended use: inform, drive, or treat and diagnose?', '- And how serious is the condition?'), say: 'For software with a medical claim, two questions set the risk: <b>what it does</b>, and <b>how serious</b> the condition is.', run: function (a) {
        say(a, 'A shared reference', ['The IMDRF, a forum of regulators, published this grid.', 'Category I is the lowest risk, IV the highest.', 'Each country maps it to its own classes and procedures.']);
        paint(a, RL_ALL, rlGrid(a, -1, 0, ''));
      }, wait: 4200 },
      { line: rlAt('- Intended use: inform, drive, or treat and diagnose?'), say: 'Sora Diary shares a sleep diary with the doctor: it <b>informs</b> care for a non-serious problem. Category <b>I</b>.', run: function (a) {
        say(a, 'Low category', ['The doctor still makes every decision.', 'Lighter evidence, but a quality system is still expected.']);
        paint(a, RL_ALL, rlGrid(a, 2, 0, f('Sora Diary: {0} · {1} → {2}', RL_COLS[0], RL_ROWS[2], RL_G[2][0]), 'green'));
      }, wait: 3800 },
      { line: rlAt('- Higher category → more evidence and review'), say: 'Sora Dose calculates an insulin dose: it <b>treats</b> a condition that can be critical. Category <b>IV</b>, the most evidence.', run: function (a) {
        say(a, 'High category', ['A wrong output can harm the patient directly.', 'Clinical evidence, strict testing, regulator review.', 'Every software update needs change control.']);
        paint(a, RL_ALL, rlGrid(a, 0, 2, f('Sora Dose: {0} · {1} → {2}', RL_COLS[2], RL_ROWS[0], RL_G[0][2]), 'red'));
      }, wait: 4000 },
      { line: rlAt('- A new claim can move the product to a new category'), say: 'Sora Pulse showed a pulse: wellness. A new claim, <b>“flags a possible irregular rhythm for your doctor”</b>, moves it into the grid.', run: function (a) {
        say(a, 'Claims move products', ['Same sensor, same code; new words on the store page.', f('Now it drives care for a serious condition: category {0}.', RL_G[1][1]), 'Review marketing text like a product change.']);
        paint(a, RL_ALL, rlGrid(a, 1, 1, f('Sora Pulse with the new claim: {0} · {1} → {2}', RL_COLS[1], RL_ROWS[1], RL_G[1][1]), 'blue'));
      }, wait: 4200 },
      { line: rlAt('# Health data', '- Most privacy laws treat health data as sensitive', '- Japan (APPI): consent is needed to collect it', '- EU (GDPR): a special category of personal data', '- US (HIPAA): rules for providers, insurers and their partners'), say: 'Almost every privacy law treats <b>health data as sensitive</b>: stricter consent, stricter security, stricter reporting.', run: function (a) {
        say(a, 'Know the market', ['Japan’s APPI calls it 要配慮個人情報 (special care-required).', 'Japan also has security guidelines for medical information systems.', 'Selling abroad? Check each market’s law with an expert.']);
        paint(a, RL_ALL, ['jp', 'eu', 'us', 'side']);
      }, wait: 4200 },
      { line: rlAt('# Feature review at Sora Health (fictional)', '- 5 planned features checked against the three questions'), say: f('Sora reviews <b>{0} planned features</b>. Every one touches health data; only one is a device question.', RL_F.length), run: function (a) {
        say(a, 'Reading the table', ['<b>Data</b> applies to all: plan privacy from the start.', 'Sharing results with an employer needs clear, separate consent.', 'The rhythm alert needs a regulatory plan before launch.']);
        paint(a, RL_ALL, RL_TAB.concat(['side']));
        a.flash($('k31'));
      }, wait: 4400 },
      { line: rlAt('# Takeaway', 'For every feature ask: practice, device, data'), say: 'For every feature, ask the three questions early: <b>practice, device, data</b>. Late answers cost months.', run: function (a) {
        say(a, 'Who to ask', ['A doctor for practice, a regulatory expert for devices, a privacy officer for data.', 'This lesson is general education, not legal advice.']);
        mark(a, ['p0', 'p1', 'p2'], ['p0', 'p1', 'p2']);
        paint(a, RL_ALL, ['p0', 'p1', 'p2', 'pc', 'side', 'moral']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 8. Health data: privacy and a breach ======================= */
  var pvCode = [
    '# Why health data is different',
    '- A leaked diagnosis cannot be reset like a password',
    '- It can affect work, insurance and family',
    '',
    '# Collect less, by design',
    '- Collect only what the purpose needs',
    '- Keep identity apart from clinical data (pseudonymise)',
    '',
    '# Consent and purpose',
    '- Say what you collect, why, and who sees it',
    '- A new purpose (research, ads) needs a new basis',
    '',
    '# Access control',
    '- By role: a nurse sees her patients, not everyone',
    '- Log every access; review unusual ones',
    '',
    '# An incident at Sora Health (fictional)',
    '- A test copy of the database sat in an open cloud bucket',
    '- 12,000 records; 3,000 with diagnoses',
    '- An outside researcher found it after 9 days',
    '',
    '# Response',
    '- Contain → assess → notify → fix the cause',
    '',
    '# Takeaway',
    'Least data, least access, and a plan for the day it leaks'
  ];
  var pvAt = finder('dh-privacy', pvCode);
  var PV_REC = 12000, PV_DX = 3000, PV_DXPCT = 100 * PV_DX / PV_REC, PV_DAYS = 9;
  if (PV_DXPCT !== 25) throw new Error('dh-privacy: data drifted');
  /* access matrix: roles x data [clinical, contact, billing]; 1 = allowed */
  var PV_ROLES = [['Doctor', [1, 1, 0]], ['Nurse', [1, 1, 0]], ['Front desk', [0, 1, 1]], ['Engineer', [0, 0, 0]]];
  var PV_DATA = ['Clinical', 'Contact', 'Billing'];
  var PV_OK = sum(PV_ROLES.map(function (r) { return sum(r[1]); }));
  if (PV_OK !== 6) throw new Error('dh-privacy: matrix drifted');
  var PV_MX = ['mh0', 'mh1', 'mh2']; PV_ROLES.forEach(function (r, i) { PV_MX.push('ml' + i); range(3).forEach(function (c) { PV_MX.push('m' + i + c); }); });
  var PV_TL = ['th', 'tday'].concat(keys('d', PV_DAYS + 1), ['e0', 'e1', 'rb0', 'rb1', 'rl0', 'rl1']);
  var PV_RS = keys('r', 4);
  var PV_ALL = ['rec', 'w0', 'w1', 'idc', 'clc', 'key', 'c0', 'c1', 'c2', 'c3', 'log', 'odd', 'side', 'moral'].concat(PV_MX, PV_TL, PV_RS);
  var PV_W = ['wk0', 'wk1', 'wr0', 'wr1', 'wr2'];
  var PV_FULL = hd('Patient record') + li('Name · birth date · address') + li('Diagnosis · medicines') + li('Job title · hobbies') + li('Phone contacts list');
  var PV_MIN = hd('Patient record') + li('Name · birth date · address') + li('Diagnosis · medicines') + li('<s>Job title · hobbies</s>: not needed') + li('<s>Phone contacts list</s>: not needed');
  S.push({
    level: 'adv', id: 'dh-privacy', title: 'Health Data: Consent, Access and a Breach', pillar: 'Risk', file: 'privacy.md',
    tag: 'Protect health data with <b>less data, less access</b> and a tested plan for the day something leaks.',
    code: pvCode.join('\n'),
    html: svg(wire($('wk0'), 'M 200 160 L 200 196', {}) + wire($('wk1'), 'M 260 160 L 260 196', {}) +
        wire($('wr0'), 'M 120 120 L 133 120', {}) + wire($('wr1'), 'M 223 120 L 236 120', {}) + wire($('wr2'), 'M 326 120 L 339 120', {})) +
      card('rec', 20, 50, 260, PV_FULL, 'blue') +
      tag('w0', 300, 70, 140, 'Cannot be reset like a password', 'red') +
      tag('w1', 300, 150, 140, 'Can affect work, insurance, family', 'red') +
      card('idc', 20, 50, 200, hd('Identity') + li('Name · birth date') + li('ID <b>P-0427</b>'), 'gray') +
      card('clc', 240, 50, 200, hd('Clinical') + li('ID <b>P-0427</b>') + li('Diagnosis · medicines'), 'blue') +
      tag('key', 120, 200, 220, 'Only a guarded key links the two', 'amber') +
      node('c0', 20, 60, 130, 70, 'What', 'data we collect', 'blue') +
      node('c1', 165, 60, 130, 70, 'Why', 'the purpose', 'blue') +
      node('c2', 310, 60, 130, 70, 'Who sees it', 'doctors, partners', 'blue') +
      node('c3', 100, 170, 260, 70, 'New purpose: ads or research', 'needs a new basis, often new consent', 'red') +
      PV_DATA.map(function (t, c) { return I($('mh' + c), 150 + c * 98, 44, t, { w: 90, cls: C + 'axis hidden' }); }).join('') +
      PV_ROLES.map(function (r, i) {
        return lab('ml' + i, 20, 70 + i * 52, 120, 42, r[0]) +
          range(3).map(function (c) { return node('m' + i + c, 150 + c * 98, 70 + i * 52, 90, 42, r[1][c] ? '✓' : '—', '', r[1][c] ? 'green' : 'gray'); }).join('');
      }).join('') +
      card('log', 20, 50, 420, hd('Access log · Tuesday') +
        '<div class="' + C + 'mono">09:12  Dr. Kato    P-0427  clinical\n09:40  Nurse Ono   P-0427  clinical\n11:05  Desk Abe    P-0519  contact\n02:10  Desk Abe    40 records  clinical</div>', 'gray') +
      tag('odd', 20, 230, 420, 'Front desk opened 40 clinical records at 02:10: review', 'red') +
      cap('th', 20, 40, 420, 'Sora Health · exposure window (fictional)') +
      range(PV_DAYS + 1).map(function (k) { return I($('d' + k), 20 + k * 42, 76, String(k), { w: 36, h: 36, cls: C + 'sq red hidden' }); }).join('') +
      I($('tday'), 20, 118, 'day', { w: 60, cls: C + 'xl hidden' }) +
      tag('e0', 20, 140, 180, 'Day 0: test copy made public', 'red') +
      tag('e1', 240, 140, 200, f('Day {0}: found, closed in 2 hours', PV_DAYS), 'green') +
      lab('rl0', 20, 200, 110, 34, 'Records') + bar('rb0', 140, 200, 300, 34, num(PV_REC), 'amber') +
      lab('rl1', 20, 244, 110, 34, 'With diagnoses') + bar('rb1', 140, 244, Math.round(300 * PV_DX / PV_REC), 34, f('{0} ({1}%)', num(PV_DX), PV_DXPCT), 'red', true) +
      ['Contain', 'Assess', 'Notify', 'Fix'].map(function (t, k) {
        var s = ['close the bucket', 'who, what data', 'regulator, people', 'the root cause'][k];
        return node('r' + k, 20 + k * 103, 90, 100, 60, t, s, ['red', 'amber', 'purple', 'green'][k]);
      }).join('') +
      side() + moral('Least data, least access, and a plan for the day it leaks'),
    steps: [
      { line: pvAt('# Why health data is different', '- A leaked diagnosis cannot be reset like a password', '- It can affect work, insurance and family'), say: 'A leaked password can be changed. A leaked <b>diagnosis</b> cannot, and it can follow a person for life.', run: function (a) {
        say(a, 'The stakes', ['Mental health, HIV status, pregnancy, genetic results.', 'Harm: discrimination, embarrassment, scams.', 'Trust lost by one breach is slow to win back.']);
        a.text($('rec'), PV_FULL);
        paint(a, PV_ALL, ['rec', 'w0', 'w1', 'side']); wires(a, PV_W, []);
      }, wait: 4000 },
      { line: pvAt('# Collect less, by design', '- Collect only what the purpose needs'), say: 'The safest data is data you <b>never collected</b>. Ask of every field: does the purpose need it?', run: function (a) {
        say(a, 'Data minimisation', ['A sleep coach needs sleep data, not the contacts list.', 'Fewer fields: less to protect, less to explain.', 'Set a deletion date for data you no longer need.']);
        a.text($('rec'), PV_MIN);
        paint(a, PV_ALL, ['rec', 'side']); wires(a, PV_W, []);
      }, wait: 4000 },
      { line: pvAt('- Keep identity apart from clinical data (pseudonymise)'), say: '<b>Pseudonymise</b>: keep names in one store and clinical data in another, linked only by an ID and a guarded key.', run: function (a) {
        say(a, 'Pseudonymisation', ['Analysts and engineers work with <b>P-0427</b>, not a name.', 'Still personal data under most laws: the link exists.', 'A leak of one store alone does far less harm.']);
        paint(a, PV_ALL, ['idc', 'clc', 'key', 'side']); wires(a, PV_W, ['wk0', 'wk1']);
      }, wait: 4000 },
      { line: pvAt('# Consent and purpose', '- Say what you collect, why, and who sees it', '- A new purpose (research, ads) needs a new basis'), say: 'Tell people <b>what</b> you collect, <b>why</b>, and <b>who</b> sees it. A new purpose, such as ads, needs a new basis.', run: function (a) {
        say(a, 'Consent that means something', ['Plain words, not a 40-page policy.', 'Separate choices: care, research, marketing.', 'Easy to withdraw, and the system must honour it.']);
        paint(a, PV_ALL, ['c0', 'c1', 'c2', 'c3', 'side']); wires(a, PV_W, []);
        a.flash($('c3'));
      }, wait: 4000 },
      { line: pvAt('# Access control', '- By role: a nurse sees her patients, not everyone'), say: '<b>Role-based access</b>: each role sees only what its work needs. Engineers need no clinical data at all in production.', run: function (a) {
        say(a, 'Least privilege', [f('{0} of {1} boxes are allowed; the rest are closed.', PV_OK, PV_ROLES.length * 3), 'Doctors and nurses: only their own patients.', 'Emergency “break the glass” access is logged and reviewed.']);
        paint(a, PV_ALL, PV_MX.concat(['side'])); wires(a, PV_W, []);
      }, wait: 4200 },
      { line: pvAt('- Log every access; review unusual ones'), say: 'Log <b>every access</b>, and review the unusual ones: many leaks come from inside, by curiosity or mistake.', run: function (a) {
        say(a, 'Watch the log', ['Unusual: night hours, many records, a famous patient.', 'An alert goes to the privacy officer, not only to IT.', 'Staff who know access is logged look less.']);
        paint(a, PV_ALL, ['log', 'odd', 'side']); wires(a, PV_W, []);
        a.flash($('odd'));
      }, wait: 4000 },
      { line: pvAt('# An incident at Sora Health (fictional)', '- A test copy of the database sat in an open cloud bucket', '- 12,000 records; 3,000 with diagnoses', '- An outside researcher found it after 9 days'), say: f('At Sora, a <b>test copy</b> of real data sat in an open bucket for {0} days: {1} records, {2} with diagnoses.', PV_DAYS, num(PV_REC), num(PV_DX)), run: function (a) {
        say(a, 'What went wrong', ['Real patient data was used for testing.', 'Nobody checked bucket settings automatically.', 'Sora learnt of it from an outsider, not from its own alerts.']);
        paint(a, PV_ALL, PV_TL.concat(['side'])); wires(a, PV_W, []);
      }, wait: 4400 },
      { line: pvAt('# Response', '- Contain → assess → notify → fix the cause'), say: 'The response runs in order: <b>contain</b>, assess, <b>notify</b> the regulator and the people affected, then fix the cause.', run: function (a) {
        say(a, 'Notify on time', ['Japan: report to the Personal Information Protection Commission and tell the people affected.', 'EU GDPR: tell the regulator within 72 hours where required.', 'Fix: no real data in test, automatic checks on storage.']);
        paint(a, PV_ALL, PV_RS.concat(['side'])); wires(a, PV_W, ['wr0', 'wr1', 'wr2']);
        range(3).forEach(function (k) { a.later(k * 400, function () { a.send($('r' + k), $('r' + (k + 1)), '▪'); }); });
      }, wait: 4400 },
      { line: pvAt('# Takeaway', 'Least data, least access, and a plan for the day it leaks'), say: 'Privacy is designed in: <b>least data, least access</b>, and an incident plan you have practised.', run: function (a) {
        say(a, 'Checklist', ['Every field has a purpose and a deletion date.', 'Roles, logs and reviews are in place before launch.', 'An incident drill runs at least once a year.']);
        paint(a, PV_ALL, ['idc', 'clc', 'key', 'side', 'moral']); wires(a, PV_W, ['wk0', 'wk1']);
      }, wait: 4000 }
    ]
  });

  /* ======================= 9. AI in digital health ======================= */
  var aiCode = [
    '# Where AI helps today',
    '- Message triage: sort patient messages by urgency',
    '- AI scribe: draft the visit note from the conversation',
    '- Images and signals: flag findings for a clinician to confirm',
    '',
    '# A triage test at Sora Health (fictional)',
    '- 2,000 past messages; 100 were truly urgent',
    '- The AI flagged 250; 95 of them were urgent',
    '- Sensitivity = 95 ÷ 100 = 95%; 5 urgent missed',
    '- Precision = 95 ÷ 250 = 38%',
    '',
    '# Choosing the threshold',
    '- Lower threshold: fewer misses, more false alarms',
    '- In triage, a miss costs more than a false alarm',
    '',
    '# AI scribe',
    '- Saves typing; the doctor checks every draft',
    '- Risks: invented details, wrong drug names',
    '',
    '# Guardrails',
    '- AI suggests; a person decides',
    '- Monitor after launch: patients and data change',
    '',
    '# Takeaway',
    'Count the misses, keep a person in the loop, keep measuring'
  ];
  var aiAt = finder('dh-ai', aiCode);
  var AI_N = 2000, AI_URG = 100, AI_FLAG = 250, AI_TP = 95;
  var AI_FN = AI_URG - AI_TP, AI_FP = AI_FLAG - AI_TP, AI_TN = AI_N - AI_URG - AI_FP;
  var AI_SENS = 100 * AI_TP / AI_URG, AI_PREC = 100 * AI_TP / AI_FLAG, AI_SPEC = Math.round(100 * AI_TN / (AI_N - AI_URG));
  if (AI_FN !== 5 || AI_FP !== 155 || AI_TN !== 1745 || AI_SENS !== 95 || AI_PREC !== 38 || AI_SPEC !== 92) throw new Error('dh-ai: data drifted');
  /* thresholds: [label, flagged, caught urgent, tone] */
  var AI_TH = [['Strict', 150, 85, 'red'], ['Current', AI_FLAG, AI_TP, 'blue'], ['Loose', 400, 99, 'green']];
  var AI_TPX = 0.6;
  AI_TH.forEach(function (t) { if (t[2] > AI_URG || t[2] > t[1]) throw new Error('dh-ai: threshold row impossible'); });
  var AI_CM = ['ch', 'rl0', 'rl1', 'cl0', 'cl1', 'tp', 'fn', 'fp', 'tn'];
  var AI_TB = ['tch'].concat(keys('tl', 3), keys('tb', 3), keys('tm', 3));
  var AI_GR = ['g0', 'g1', 'g2', 'g3'];
  var AI_ALL = ['u0', 'u1', 'u2', 'sens', 'prec', 'note', 'nt', 'side', 'moral'].concat(AI_CM, AI_TB, AI_GR);
  var AI_W = ['wg0', 'wg1', 'wg2'];
  var aiCm = function (a, show, hi) {
    mark(a, ['tp', 'fn', 'fp', 'tn'], hi);
    return ['ch', 'rl0', 'rl1', 'cl0', 'cl1'].concat(show);
  };
  S.push({
    level: 'adv', id: 'dh-ai', title: 'AI in Digital Health: Triage, Scribes and Limits', pillar: 'AI', file: 'ai.md',
    tag: 'AI can sort messages and draft notes, but you must <b>count its misses</b> and keep a person deciding.',
    code: aiCode.join('\n'),
    html: svg(wire($('wg0'), 'M 150 110 L 163 110', {}) + wire($('wg1'), 'M 295 110 L 308 110', {}) +
        wire($('wg2'), 'M 230 250 L 230 220 L 85 220 L 85 144', {})) +
      node('u0', 20, 60, 130, 110, 'Message triage', 'sort by urgency', 'blue') +
      node('u1', 165, 60, 130, 110, 'AI scribe', 'draft the visit note', 'green') +
      node('u2', 310, 60, 130, 110, 'Images & signals', 'flag for a clinician', 'purple') +
      cap('ch', 20, 36, 420, f('Sora triage test · {0} past messages', num(AI_N))) +
      I($('cl0'), 140, 66, 'AI: urgent', { w: 140, cls: C + 'axis hidden' }) +
      I($('cl1'), 290, 66, 'AI: not urgent', { w: 140, cls: C + 'axis hidden' }) +
      lab('rl0', 20, 90, 110, 70, f('Truly urgent ({0})', AI_URG)) +
      lab('rl1', 20, 170, 110, 70, f('Not urgent ({0})', num(AI_N - AI_URG))) +
      node('tp', 140, 90, 140, 70, String(AI_TP), 'caught', 'green') +
      node('fn', 290, 90, 140, 70, String(AI_FN), 'missed', 'red') +
      node('fp', 140, 170, 140, 70, String(AI_FP), 'false alarms', 'amber') +
      node('tn', 290, 170, 140, 70, num(AI_TN), 'correctly cleared', 'gray') +
      tag('sens', 20, 262, 420, f('Sensitivity = {0} ÷ {1} = {2}%', AI_TP, AI_URG, AI_SENS), 'green') +
      tag('prec', 20, 306, 420, f('Precision = {0} ÷ {1} = {2}%', AI_TP, AI_FLAG, AI_PREC), 'amber') +
      cap('tch', 20, 40, 420, 'Same model, three thresholds') +
      AI_TH.map(function (t, k) {
        return lab('tl' + k, 20, 76 + k * 92, 100, 44, t[0]) +
          bar('tb' + k, 130, 76 + k * 92, Math.round(t[1] * AI_TPX), 44, f('{0} flagged', t[1]), t[3], true) +
          tag('tm' + k, 130, 126 + k * 92, 200, f('{0} urgent missed', AI_URG - t[2]), t[2] === AI_URG ? 'green' : 'red');
      }).join('') +
      card('note', 20, 40, 420, hd('Draft visit note (AI)') + li('Cough for 5 days, no fever.') +
        li('<b>Smokes 10 a day.</b> (never said)') + li('Plan: rest, fluids, review in 1 week.') + li('<b>Rx: amoxicillin</b> (doctor said: no antibiotic)'), 'green') +
      tag('nt', 20, 270, 420, '2 of 4 lines wrong: the doctor must check before signing', 'red') +
      node('g0', 20, 80, 130, 64, 'AI suggests', 'urgent? draft?', 'blue') +
      node('g1', 165, 80, 130, 64, 'A person decides', 'nurse or doctor', 'green') +
      node('g2', 310, 80, 130, 64, 'Patient', 'gets care', 'purple') +
      node('g3', 165, 250, 130, 64, 'Monitor monthly', 'misses, drift', 'amber') +
      side() + moral('Count the misses, keep a person in the loop, keep measuring'),
    steps: [
      { line: aiAt('# Where AI helps today', '- Message triage: sort patient messages by urgency', '- AI scribe: draft the visit note from the conversation', '- Images and signals: flag findings for a clinician to confirm'), say: 'AI already helps in three places: <b>sorting messages</b>, <b>drafting notes</b>, and <b>flagging findings</b> in images or signals.', run: function (a) {
        say(a, 'Common pattern', ['AI does a first pass; a clinician confirms.', 'The value is time saved and fewer things overlooked.', 'A diagnostic claim can make it a medical device.']);
        paint(a, AI_ALL, ['u0', 'u1', 'u2', 'side']); wires(a, AI_W, []);
      }, wait: 3800 },
      { line: aiAt('# A triage test at Sora Health (fictional)', '- 2,000 past messages; 100 were truly urgent'), say: f('Sora tests a triage model on <b>{0} past messages</b>. Nurses had marked {1} as truly urgent.', num(AI_N), AI_URG), run: function (a) {
        say(a, 'Test before launch', ['Use real past cases with a known right answer.', 'The answer key comes from experienced nurses.', 'Test on patients like the ones you will serve.']);
        paint(a, AI_ALL, aiCm(a, [], [])); wires(a, AI_W, []);
      }, wait: 3800 },
      { line: aiAt('- The AI flagged 250; 95 of them were urgent'), say: f('The AI flags <b>{0}</b> messages as urgent. {1} really are; {2} are false alarms.', AI_FLAG, AI_TP, AI_FP), run: function (a) {
        say(a, 'The left column', ['Everything the AI called urgent.', 'False alarms cost nurse time, but nobody is harmed.']);
        paint(a, AI_ALL, aiCm(a, ['tp', 'fp'], ['tp', 'fp'])); wires(a, AI_W, []);
      }, wait: 3800 },
      { line: aiAt('- Sensitivity = 95 ÷ 100 = 95%; 5 urgent missed'), say: f('<b>Sensitivity</b> is {0}%: it catches {1} of {2} urgent messages. But <b>{3} urgent patients</b> would wait.', AI_SENS, AI_TP, AI_URG, AI_FN), run: function (a) {
        say(a, 'The number that matters most', ['Missed urgent messages are the real danger.', 'Read each of the 5 misses: what did they have in common?', f('Specificity: {0} ÷ {1} ≈ {2}% of non-urgent cleared.', num(AI_TN), num(AI_N - AI_URG), AI_SPEC)]);
        paint(a, AI_ALL, aiCm(a, ['tp', 'fn', 'fp', 'tn', 'sens'], ['fn'])); wires(a, AI_W, []);
        a.flash($('fn'));
      }, wait: 4400 },
      { line: aiAt('- Precision = 95 ÷ 250 = 38%'), say: f('<b>Precision</b> is {0}%: only about 4 in 10 flags are truly urgent. Nurses must trust the flags enough to act on them.', AI_PREC), run: function (a) {
        say(a, 'Why precision is low', ['Urgent messages are rare: 5% of all.', 'With rare events, even a good model raises many false alarms.', 'Accuracy alone would hide this: always ask for both numbers.']);
        paint(a, AI_ALL, aiCm(a, ['tp', 'fn', 'fp', 'tn', 'sens', 'prec'], ['fp'])); wires(a, AI_W, []);
      }, wait: 4200 },
      { line: aiAt('# Choosing the threshold', '- Lower threshold: fewer misses, more false alarms', '- In triage, a miss costs more than a false alarm'), say: 'The <b>threshold</b> is a choice: flag more, miss less. In triage, a missed emergency costs far more than a false alarm.', run: function (a) {
        say(a, 'A clinical decision', [f('Loose: {0} flags, {1} missed.', AI_TH[2][1], AI_URG - AI_TH[2][2]), 'Can the nurses handle that many flags each day?', 'Doctors and nurses choose the threshold, not only engineers.']);
        paint(a, AI_ALL, AI_TB.concat(['side'])); wires(a, AI_W, []);
      }, wait: 4400 },
      { line: aiAt('# AI scribe', '- Saves typing; the doctor checks every draft', '- Risks: invented details, wrong drug names'), say: 'An <b>AI scribe</b> drafts the note from the conversation. Here it <b>invented</b> a smoking habit and added a drug the doctor ruled out.', run: function (a) {
        say(a, 'Scribe rules', ['The patient agrees to recording first.', 'The doctor reads and edits before signing.', 'Track the edit rate: how often drafts need fixing.']);
        paint(a, AI_ALL, ['note', 'nt', 'side']); wires(a, AI_W, []);
        a.flash($('nt'));
      }, wait: 4400 },
      { line: aiAt('# Guardrails', '- AI suggests; a person decides', '- Monitor after launch: patients and data change'), say: 'The guardrail: <b>AI suggests, a person decides</b>, and the team keeps measuring after launch.', run: function (a) {
        say(a, 'After launch', ['Patients, seasons and wording change; models drift.', 'Re-check misses on a sample each month.', 'A clear way for staff to report a bad output.']);
        paint(a, AI_ALL, AI_GR.concat(['side'])); wires(a, AI_W, AI_W);
        a.send($('g0'), $('g1'), '▪');
        a.later(700, function () { a.send($('g1'), $('g2'), '▪'); });
      }, wait: 4200 },
      { line: aiAt('# Takeaway', 'Count the misses, keep a person in the loop, keep measuring'), say: 'Judge health AI by its <b>misses</b>, keep a person in the loop, and keep measuring for as long as it runs.', run: function (a) {
        say(a, 'Questions for any AI vendor', ['Sensitivity and precision on data like ours?', 'Who reviews outputs, and how fast?', 'How is drift detected and reported?']);
        paint(a, AI_ALL, AI_GR.concat(['side', 'moral'])); wires(a, AI_W, AI_W);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'dh-rules': {
      facts: [['SaMD', 'Software as a medical device: software meant for a medical purpose without being part of hardware'],
        ['Intended use', 'What the maker says the product is for; it decides the rules that apply'],
        ['IMDRF', 'International Medical Device Regulators Forum; its risk grid is a common reference'],
        ['APPI', 'Japan’s Act on the Protection of Personal Information; health data is special care-required'],
        ['GDPR special category', 'EU term for sensitive data such as health, with stricter grounds for use']],
      pitfalls: ['Adding a medical claim in marketing without telling the regulatory team.',
        'Treating a video platform as “just software” and forgetting the rules for the doctors who use it.',
        'Asking for consent once, in a long policy, and using the data for new purposes later.'],
      uses: ['A feature review before each release: practice, device, data.',
        'Planning which market to launch in first, based on the rules each one applies.'],
      interview: [{ q: 'A wellness app wants to add an alert for a possible heart rhythm problem. What changes?', a: 'The intended use moves from wellness to a medical purpose, so the feature may be regulated as a medical device. It needs a risk category, clinical evidence, a quality system and possibly approval before launch in each market. Marketing text must match the approved claim, and the extra health data needs a privacy review.' }]
    },
    'dh-privacy': {
      facts: [['Data minimisation', 'Collect and keep only the data a stated purpose needs'],
        ['Pseudonymisation', 'Replace names with an ID; the link is kept separately and guarded'],
        ['Role-based access', 'Permissions follow the job role, not the person'],
        ['Break the glass', 'Logged emergency access outside normal permissions'],
        ['Breach notification', 'Telling the regulator and the people affected after a leak, as the law requires']],
      pitfalls: ['Copying real patient data into test systems.',
        'Logging access but never reviewing the logs.',
        'Calling pseudonymised data “anonymous”: it can still be linked back.',
        'Writing an incident plan that nobody has practised.'],
      uses: ['Designing the data model and permissions of a new health app.',
        'Running an incident drill with legal, IT, support and the clinical lead.'],
      interview: [{ q: 'You find patient data in a public cloud bucket. What do you do in the first hour?', a: 'Close public access at once and keep evidence (logs, settings) instead of deleting things. Start the incident process: name a lead, tell the privacy officer and legal. Begin the assessment: what data, how many people, how long it was open, whether anyone downloaded it. That assessment drives notification to the regulator and the people affected within the legal deadlines.' }]
    },
    'dh-ai': {
      facts: [['Sensitivity', 'Share of true cases the model catches (true positives ÷ all positives)'],
        ['Precision', 'Share of flags that are right (true positives ÷ all flags)'],
        ['Specificity', 'Share of negatives correctly cleared'],
        ['Threshold', 'The score above which the model flags a case'],
        ['Drift', 'Model performance changes as patients, data or practice change']],
      pitfalls: ['Reporting accuracy alone when urgent cases are rare: 95% accuracy can hide many misses.',
        'Letting engineers pick the threshold without clinicians.',
        'Signing AI-drafted notes without reading them.',
        'Testing once before launch and never again.'],
      uses: ['Evaluating a triage or scribe vendor before a contract.',
        'Setting up monthly monitoring of an AI feature in a clinic.'],
      interview: [{ q: 'A vendor says its triage model is 95% accurate. What do you ask?', a: 'Ask for sensitivity and precision on data like ours, since urgent cases are rare and accuracy can look high while missing them. Ask what the misses had in common, how the threshold was chosen, who reviews flags and how fast, and how the vendor monitors drift and reports problems after launch.' }]
    }
  });
})();
