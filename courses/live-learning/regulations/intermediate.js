/* Industry Regulations Overview track: Intermediate (level 'mid'): GDPR, Japan's APPI, HIPAA, PCI DSS essentials.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below), so the Japanese
 * copy stays aligned. Jumps replay every step in instant mode. Shared stage kit: core.css (rgl-*); this level: rgl2-*.
 * People, companies and figures are fictional examples. General education, not legal advice; facts as of 2026. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var node = function (id, x, y, w, ico, title, sub, t) {
    return I(id, x, y, '<i class="rgl-ico">' + ico + '</i><b>' + title + '</b>' + (sub ? '<small id="' + id + '-s">' + sub + '</small>' : ''),
      { w: w, cls: 'card rgl-node ' + (t || 'gray') + ' hidden' });
  };
  var list = function (id, x, y, w, head, rows, t) {
    return I(id, x, y, '<div class="hd" id="' + id + '-h">' + head + '</div>' + rows.map(function (r, k) {
      return '<div class="rgl-row rgl-off ' + (r[3] || 'gray') + '" id="' + id + '-r' + k + '"><i id="' + id + '-r' + k + '-i">' + r[0] + '</i><span id="' + id + '-r' + k + '-t">' + r[1] + '</span>' +
        (r[2] ? '<em id="' + id + '-r' + k + '-e">' + r[2] + '</em>' : '') + '</div>';
    }).join(''), { w: w, cls: 'card ' + (t || 'gray') + ' hidden' });
  };
  var rows = function (a, id, ks) { a.show(id); ks.forEach(function (k) { a.rm(id + '-r' + k, 'rgl-off'); }); };
  var mark = function (a, id, k, t, sym) { tone(a, id + '-r' + k, t); if (sym) a.text(id + '-r' + k + '-i', sym); };
  var tag = function (id, x, y, text, t) { return I(id, x, y, text, { cls: 'rgl-tag ' + (t || 'gray') + ' hidden' }); };
  var fmt = function (s, n) { return s.replace('{n}', n); };
  var range = function (n) { var o = []; for (var k = 0; k < n; k++) o.push(k); return o; };

  var S = [];

  /* ======================= 1. GDPR Essentials ======================= */
  var N1 = notes('gdpr-essentials', [
    ['h1', '# GDPR Essentials'],
    ['p1', 'EU law on personal data, applies since 2018'],
    ['', ''],
    ['h2', '# Who it covers'],
    ['p2', '- Organisations set up in the EU'],
    ['p3', '- Others that offer goods or services to,'],
    ['p4', '  or monitor, people in the EU'],
    ['', ''],
    ['h3', '# Seven principles'],
    ['p5', '- Lawful, fair, transparent'],
    ['p6', '- Purpose limitation, data minimisation'],
    ['p7', '- Accuracy, storage limitation'],
    ['p8', '- Integrity and confidentiality'],
    ['p9', '- Accountability: be able to show it'],
    ['', ''],
    ['h4', '# A lawful basis for each purpose'],
    ['p10', '- Consent, contract, legal obligation,'],
    ['p11', '  vital interests, public task,'],
    ['p12', '  legitimate interests'],
    ['', ''],
    ['h5', '# Show your work'],
    ['p13', '- Records of processing'],
    ['p14', '- DPIA for high-risk processing'],
    ['p15', '- Contracts with processors'],
    ['', ''],
    ['h6', '# Fines (upper tier)'],
    ['p16', '- Up to €20M or 4% of worldwide'],
    ['p17', '  annual turnover, whichever is higher']
  ]);
  var PRIN = ['Lawful, fair, transparent', 'Purpose limitation', 'Data minimisation', 'Accuracy', 'Storage limitation', 'Integrity and confidentiality', 'Accountability'];
  var BASES = [['📦', 'Ship the order', 'contract'], ['🧾', 'Keep invoices', 'legal obligation'], ['🛡️', 'Fraud checks', 'legitimate interests'], ['✉️', 'Newsletter', 'consent']];
  /* fictional group turnover in € millions; the upper-tier cap is the higher of €20M and 4% */
  var TURN = 800, CAP = 20, PCT = 4;
  var pctFine = TURN * PCT / 100, maxFine = Math.max(CAP, pctFine);
  if (PRIN.length !== 7 || BASES.length !== 4 || pctFine !== 32 || maxFine !== 32) throw new Error('gdpr-essentials: data');
  S.push({
    level: 'mid', id: 'gdpr-essentials', title: 'GDPR Essentials', pillar: 'GDPR', file: 'gdpr-essentials.md',
    tag: 'Who GDPR covers, its <b>seven principles</b>, a <b>lawful basis</b> for every purpose, and proof you follow it.',
    code: N1.code,
    html:
      svg(wire('rgl2-gd-w', 'M 170 64 L 216 64')) +
      node('rgl2-gd-k', 18, 24, 150, '🏪', 'KumoCart', 'Tokyo, Japan', 'gray') +
      node('rgl2-gd-c', 220, 24, 150, '🧑', 'Customer', 'Berlin, Germany', 'gray') +
      tag('rgl2-gd-tag', 18, 124, 'GDPR applies: it sells to people in the EU', 'blue') +
      list('rgl2-gd-pr', 400, 24, 380, 'seven principles', PRIN.map(function (p, k) { return [String(k + 1), p, '', 'blue']; }), 'blue') +
      list('rgl2-gd-lb', 18, 166, 360, 'purpose → lawful basis', BASES.map(function (b) { return [b[0], b[1], b[2], 'purple']; }), 'purple') +
      I('rgl2-gd-fine', 18, 166, '<div class="hd">upper-tier fine cap · turnover €' + TURN + 'M</div><div class="rgl2-fine">' +
        '<div class="rgl-bar"><span>fixed amount</span><div class="rgl-track"><i class="rgl-fill amber" id="rgl2-gd-f0"></i></div><b>€' + CAP + 'M</b></div>' +
        '<div class="rgl-bar"><span>' + PCT + '% of turnover</span><div class="rgl-track"><i class="rgl-fill red" id="rgl2-gd-f1"></i></div><b>€' + pctFine + 'M</b></div></div>' +
        '<div class="rgl-note">The cap is the <b>higher</b> one: €' + maxFine + 'M.</div>', { w: 360, cls: 'card red hidden' }) +
      list('rgl2-gd-ac', 400, 24, 380, 'accountability: show your work', [['📒', 'Records of processing', '', 'green'], ['⚖️', 'DPIA for high-risk processing', '', 'green'], ['📝', 'Contracts with processors', '', 'green']], 'green') +
      moral('rgl2-gd-moral', 'Know why you hold each piece of data, and be able to prove it'),
    steps: [
      { line: N1.at('h1', 'p1'), say: 'The <b>GDPR</b> is the EU’s data protection law, in force since May 2018. KumoCart is in Tokyo, but a customer in Berlin places an order.', run: function (a) {
        a.show('rgl2-gd-k rgl2-gd-c'); a.draw('rgl2-gd-w'); a.send('rgl2-gd-c', 'rgl2-gd-k', 'order');
      }, wait: 3600 },
      { line: N1.at('h2', 'p2', 'p3', 'p4'), say: 'GDPR also covers companies <b>outside the EU</b> that offer goods or services to people in the EU, or monitor them. So it applies here.', run: function (a) {
        tone(a, 'rgl2-gd-c rgl2-gd-k', 'blue'); a.show('rgl2-gd-tag');
      }, wait: 3800 },
      { line: N1.at('h3', 'p5', 'p6'), say: 'Seven principles guide every use. First: be <b>lawful, fair and transparent</b>, use data only for its <b>purpose</b>, and collect only what you need.', run: function (a) {
        rows(a, 'rgl2-gd-pr', [0, 1, 2]);
      }, wait: 3800 },
      { line: N1.at('p7', 'p8', 'p9'), say: 'Then keep it <b>accurate</b>, keep it no longer than needed, keep it <b>secure</b>, and be able to <b>show</b> you do all this.', run: function (a) {
        rows(a, 'rgl2-gd-pr', [3, 4, 5, 6]);
      }, wait: 3800 },
      { line: N1.at('h4', 'p10', 'p11', 'p12'), say: 'Every purpose needs one of six <b>lawful bases</b>. Shipping uses <b>contract</b>; keeping invoices, a <b>legal obligation</b>; fraud checks, <b>legitimate interests</b>.', run: function (a) {
        rows(a, 'rgl2-gd-lb', [0, 1, 2]);
      }, wait: 4000 },
      { line: N1.at('p10'), say: 'Only the newsletter uses <b>consent</b>. Consent is one basis of six, not the default for everything.', run: function (a) {
        rows(a, 'rgl2-gd-lb', [3]); a.add('rgl2-gd-lb-r3', 'rgl-hot');
      }, wait: 3400 },
      { line: N1.at('h5', 'p13', 'p14', 'p15'), say: '<b>Accountability</b> means paperwork that matches reality: records of processing, a DPIA for high-risk uses, and contracts with processors.', run: function (a) {
        a.rm('rgl2-gd-lb-r3', 'rgl-hot'); a.hide('rgl2-gd-pr'); rows(a, 'rgl2-gd-ac', [0, 1, 2]);
      }, wait: 3800 },
      { line: N1.at('h6', 'p16', 'p17'), say: 'Upper-tier fines reach €' + CAP + 'M or ' + PCT + '% of worldwide turnover, <b>whichever is higher</b>. For a €' + TURN + 'M group, that is €' + maxFine + 'M.', run: function (a) {
        a.hide('rgl2-gd-lb'); a.show('rgl2-gd-fine');
        a.later(200, function () { a.css('rgl2-gd-f0', 'width', Math.round(CAP / maxFine * 100) + '%'); a.css('rgl2-gd-f1', 'width', '100%'); });
      }, wait: 4000 },
      { say: 'Know <b>why</b> you hold each piece of data, and be able to <b>prove</b> it.', run: function (a) {
        a.show('rgl2-gd-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Japan APPI Essentials ======================= */
  var N2 = notes('appi-essentials', [
    ['h1', '# Japan APPI Essentials'],
    ['p1', 'Act on the Protection of Personal Information'],
    ['p2', '(個人情報保護法), regulator: the PPC'],
    ['p3', 'Applies to every business, large or small'],
    ['', ''],
    ['h2', '# Purpose of use (利用目的)'],
    ['p4', '- Specify it; publish it or tell the person'],
    ['p5', '- Use the data only within it'],
    ['p6', '- Special care-required info: consent first'],
    ['', ''],
    ['h3', '# Giving data to others'],
    ['p7', '- Outsourcing (委託): not a third party'],
    ['p8', '  but you must supervise the contractor'],
    ['p9', '- Third party: prior consent, in general'],
    ['p10', '- Foreign third party: consent with info on'],
    ['p11', '  that country, or an equivalent system'],
    ['', ''],
    ['h4', '# Breaches (since April 2022)'],
    ['p12', '- Report to the PPC and tell the people'],
    ['p13', '- e.g. sensitive data, money risk,'],
    ['p14', '  unauthorized access, over 1,000 people'],
    ['p15', '- Quick report, then final within 30 days'],
    ['', ''],
    ['h5', '# Rights of the person'],
    ['p16', '- Disclosure (開示), correction'],
    ['p17', '- Stop use or delete, in set cases']
  ]);
  /* fictional breach: records exposed; the APPI count threshold is "more than 1,000 people" */
  var EXPOSED = 1240, THRESH = 1000, QUICK = 3, FINAL = 30;
  if (!(EXPOSED > THRESH) || QUICK >= FINAL) throw new Error('appi-essentials: data');
  var REC2 = [['rgl2-ap-o', '🚚', 'SokuBin delivery', 'outsourcing (委託)'], ['rgl2-ap-t', '🏷️', 'Partner brand', 'third party'], ['rgl2-ap-f', '📈', 'US analytics firm', 'foreign third party']];
  var cm = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pctA = function (d) { return (d / FINAL * 100) + '%'; };
  S.push({
    level: 'mid', id: 'appi-essentials', title: 'Japan APPI Essentials', pillar: 'APPI', file: 'appi-essentials.md',
    tag: 'Japan’s privacy law: a published <b>purpose of use</b>, <b>consent</b> before giving data to third parties, and breach reports to the PPC.',
    code: N2.code,
    html:
      svg(wire('rgl2-ap-w0', 'M 132 64 L 166 64') + wire('rgl2-ap-w1', 'M 322 60 L 596 52') + wire('rgl2-ap-w2', 'M 322 72 L 596 152') + wire('rgl2-ap-w3', 'M 322 84 L 596 252')) +
      node('rgl2-ap-c', 18, 24, 112, '🧑', 'Customer', 'Osaka', 'gray') +
      node('rgl2-ap-k', 170, 24, 150, '🏪', 'KumoCart', 'business operator', 'gray') +
      REC2.map(function (r, k) { return node(r[0], 600, 6 + k * 100, 180, r[1], r[2], r[3], 'gray'); }).join('') +
      list('rgl2-ap-pu', 18, 124, 330, 'purpose of use (利用目的)', [['1', 'Published: ship orders, support, email offers', '', 'blue'],
        ['2', 'Use only within that purpose', '', 'blue'], ['!', 'Special care-required info (要配慮): consent to obtain', '', 'red']], 'blue') +
      I('rgl2-ap-br', 18, 290, '<div class="hd">breach: ' + cm(EXPOSED) + ' customers exposed (> ' + cm(THRESH) + ')</div><div class="rgl-axis">' +
        '<div class="rgl-mk red" style="left:0"><b>' + fmt('day {n}', 0) + '</b></div>' +
        '<div class="rgl-mk rgl-mk-l amber rgl-off" id="rgl2-ap-m0" style="left:' + pctA(QUICK) + '"><b>' + fmt('~day {n}', QUICK) + '</b><small>quick report (速報)</small></div>' +
        '<div class="rgl-mk rgl-mk-r green rgl-off" id="rgl2-ap-m1" style="left:100%"><b>' + fmt('day {n}', FINAL) + '</b><small>final report (確報)</small></div></div>',
        { w: 560, cls: 'card red hidden' }) +
      list('rgl2-ap-rt', 18, 290, 560, 'rights of the person', [['1', 'Disclosure (開示), also in electronic form', '', 'purple'], ['2', 'Correction, stop use or delete in set cases', '', 'purple']], 'purple') +
      moral('rgl2-ap-moral', 'Say why, stay within it, and ask before you share'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2', 'p3'), say: 'Japan’s <b>APPI</b> (個人情報保護法) is enforced by the Personal Information Protection Commission (<b>PPC</b>). It applies to every business that handles personal information.', run: function (a) {
        a.show('rgl2-ap-c rgl2-ap-k'); a.draw('rgl2-ap-w0');
      }, wait: 3800 },
      { line: N2.at('h2', 'p4', 'p5'), say: 'Start with the <b>purpose of use</b> (利用目的): specify it, publish it or tell the person, and use the data only within it.', run: function (a) {
        rows(a, 'rgl2-ap-pu', [0, 1]); a.send('rgl2-ap-c', 'rgl2-ap-k', 'name, address'); tone(a, 'rgl2-ap-k', 'blue');
      }, wait: 3800 },
      { line: N2.at('p6'), say: '<b>Special care-required</b> information (要配慮個人情報), such as medical history, needs the person’s consent before you even obtain it.', run: function (a) {
        rows(a, 'rgl2-ap-pu', [2]); a.add('rgl2-ap-pu-r2', 'rgl-hot');
      }, wait: 3800 },
      { line: N2.at('h3', 'p7', 'p8'), say: 'KumoCart hands addresses to a delivery firm to ship orders. That is <b>outsourcing</b> (委託): not a third party, but KumoCart must supervise it.', run: function (a) {
        a.rm('rgl2-ap-pu-r2', 'rgl-hot'); a.show('rgl2-ap-o'); a.draw('rgl2-ap-w1'); tone(a, 'rgl2-ap-o', 'green');
        a.send('rgl2-ap-k', 'rgl2-ap-o', 'address');
      }, wait: 4000 },
      { line: N2.at('p9'), say: 'Giving customer lists to a <b>partner brand</b> for its own use is third-party provision. In general, that needs <b>prior consent</b>.', run: function (a) {
        a.show('rgl2-ap-t'); a.draw('rgl2-ap-w2'); tone(a, 'rgl2-ap-t', 'amber'); a.text('rgl2-ap-t-s', 'consent first');
      }, wait: 3800 },
      { line: N2.at('p10', 'p11'), say: 'A third party <b>abroad</b> needs consent with information about that country’s system, unless the country is recognized (like the EU) or the firm has an equivalent system.', run: function (a) {
        a.show('rgl2-ap-f'); a.draw('rgl2-ap-w3'); tone(a, 'rgl2-ap-f', 'amber'); a.text('rgl2-ap-f-s', 'consent + country info');
      }, wait: 4200 },
      { line: N2.at('h4', 'p12', 'p13', 'p14'), say: 'A breach exposes <b>' + cm(EXPOSED) + '</b> customers: over 1,000 people, so it must be <b>reported</b> to the PPC and the people told.', run: function (a) {
        a.show('rgl2-ap-br');
      }, wait: 3800 },
      { line: N2.at('p15'), say: 'First a <b>quick report</b> (速報), in practice within a few days, then a <b>final report</b> (確報) within ' + FINAL + ' days.', run: function (a) {
        a.rm('rgl2-ap-m0', 'rgl-off'); a.later(500, function () { a.rm('rgl2-ap-m1', 'rgl-off'); });
      }, wait: 3800 },
      { line: N2.at('h5', 'p16', 'p17'), say: 'People can ask for <b>disclosure</b> (開示) of their data, correction, and in set cases for KumoCart to stop using or delete it.', run: function (a) {
        a.hide('rgl2-ap-br'); rows(a, 'rgl2-ap-rt', [0, 1]);
      }, wait: 3800 },
      { say: 'Say <b>why</b>, stay within it, and <b>ask before you share</b>.', run: function (a) {
        a.show('rgl2-ap-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. HIPAA Essentials ======================= */
  var N3 = notes('hipaa-essentials', [
    ['h1', '# HIPAA Essentials (US health)'],
    ['p1', 'Federal law from 1996, enforced by HHS OCR'],
    ['', ''],
    ['h2', '# Who must follow it'],
    ['p2', '- Covered entities: health plans, clearing-'],
    ['p3', '  houses, providers that bill electronically'],
    ['p4', '- Business associates, under a BAA'],
    ['', ''],
    ['h3', '# PHI'],
    ['p5', '- Health info + something that identifies'],
    ['p6', '- De-identified data is not PHI'],
    ['', ''],
    ['h4', '# Minimum necessary'],
    ['p7', '- Each role sees only what the task needs'],
    ['', ''],
    ['h5', '# Security Rule safeguards'],
    ['p8', '- Administrative, physical, technical'],
    ['', ''],
    ['h6', '# Breach notification'],
    ['p9', '- People: no later than 60 days'],
    ['p10', '- 500+ in a state: media and HHS too'],
    ['', ''],
    ['h7', '# Not everyone is covered'],
    ['p11', '- A consumer wellness app is usually not'],
    ['p12', '  (other laws may still apply)']
  ]);
  /* fictional breach at Hoshi Clinic US: patients affected in one state */
  var HPAT = 620, MEDIA = 500, HDAYS = 60;
  if (!(HPAT >= MEDIA) || HDAYS !== 60) throw new Error('hipaa-essentials: data');
  S.push({
    level: 'mid', id: 'hipaa-essentials', title: 'HIPAA Essentials', pillar: 'HIPAA', file: 'hipaa-essentials.md',
    tag: 'HIPAA protects <b>health information</b> held by US providers, plans and their vendors: who sees what, how it is guarded, and breach notice.',
    code: N3.code,
    html:
      svg(wire('rgl2-hp-w', 'M 190 64 L 236 64')) +
      node('rgl2-hp-c', 18, 24, 170, '🏥', 'Hoshi Clinic US', 'covered entity', 'gray') +
      node('rgl2-hp-v', 240, 24, 170, '☁️', 'CloudChart', 'business associate', 'gray') +
      tag('rgl2-hp-baa', 250, 122, '✓ BAA signed', 'green') +
      node('rgl2-hp-app', 600, 24, 180, '📱', 'StepJoy app', 'consumer wellness', 'gray') +
      list('rgl2-hp-phi', 18, 152, 370, 'is it PHI?', [['✓', 'Patient name + diagnosis', 'PHI', 'red'], ['✓', 'Patient ID + appointment date', 'PHI', 'red'],
        ['✗', 'Average wait time, no identifiers', 'not PHI', 'green']], 'gray') +
      list('rgl2-hp-mn', 410, 152, 370, 'receptionist’s screen', [['✓', 'Name, appointment time', 'needed', 'green'], ['✗', 'Diagnosis, lab results', 'hidden', 'gray']], 'blue') +
      I('rgl2-hp-sg', 18, 152, '<div class="hd">Security Rule safeguards</div><div class="rgl2-grid">' +
        '<div class="blue"><b>Administrative</b>risk analysis, training</div><div class="amber"><b>Physical</b>locked rooms, devices</div><div class="purple"><b>Technical</b>access control, audit logs</div></div>',
        { w: 370, cls: 'card gray hidden' }) +
      list('rgl2-hp-bn', 410, 286, 370, 'breach: ' + HPAT + ' patients in one state', [['1', 'Tell patients: no later than ' + HDAYS + ' days', '', 'red'],
        ['2', 'Tell HHS and local media (' + MEDIA + '+)', '', 'red']], 'red') +
      moral('rgl2-hp-moral', 'Health data: least access, strong safeguards, fast notice'),
    steps: [
      { line: N3.at('h1', 'p1'), say: '<b>HIPAA</b> is the US federal law for health information, enforced by the HHS Office for Civil Rights. Meet Hoshi Clinic US.', run: function (a) {
        a.show('rgl2-hp-c');
      }, wait: 3400 },
      { line: N3.at('h2', 'p2', 'p3'), say: 'It covers <b>covered entities</b>: health plans, clearinghouses and providers that bill electronically. The clinic is one.', run: function (a) {
        tone(a, 'rgl2-hp-c', 'blue');
      }, wait: 3400 },
      { line: N3.at('p4'), say: 'CloudChart hosts the clinic’s records. It is a <b>business associate</b>, so both sign a <b>BAA</b> before any data moves.', run: function (a) {
        a.show('rgl2-hp-v rgl2-hp-baa'); a.draw('rgl2-hp-w'); tone(a, 'rgl2-hp-v', 'blue');
        a.send('rgl2-hp-c', 'rgl2-hp-v', 'records');
      }, wait: 3800 },
      { line: N3.at('h3', 'p5'), say: '<b>PHI</b> is health information linked to something that identifies the patient: a name with a diagnosis, an ID with a visit date.', run: function (a) {
        rows(a, 'rgl2-hp-phi', [0, 1]);
      }, wait: 3800 },
      { line: N3.at('p6'), say: 'An average wait time with no identifiers is <b>not PHI</b>. Properly de-identified data falls outside the Privacy Rule.', run: function (a) {
        rows(a, 'rgl2-hp-phi', [2]);
      }, wait: 3400 },
      { line: N3.at('h4', 'p7'), say: '<b>Minimum necessary</b>: the receptionist sees names and times, not diagnoses. Each role gets only what its task needs.', run: function (a) {
        rows(a, 'rgl2-hp-mn', [0, 1]);
      }, wait: 3600 },
      { line: N3.at('h5', 'p8'), say: 'The Security Rule asks for three kinds of <b>safeguards</b> for electronic PHI: administrative, physical and technical.', run: function (a) {
        a.hide('rgl2-hp-phi'); a.show('rgl2-hp-sg');
      }, wait: 3600 },
      { line: N3.at('h6', 'p9', 'p10'), say: 'A laptop with <b>' + HPAT + '</b> patients’ records is stolen. Patients must hear within <b>' + HDAYS + ' days</b>; with ' + MEDIA + '+ in a state, HHS and the media too.', run: function (a) {
        rows(a, 'rgl2-hp-bn', [0, 1]);
      }, wait: 4000 },
      { line: N3.at('h7', 'p11', 'p12'), say: 'A consumer <b>wellness app</b> that is not a covered entity or business associate is usually not under HIPAA. Other laws may still apply.', run: function (a) {
        a.show('rgl2-hp-app');
      }, wait: 3600 },
      { say: 'Health data: <b>least access</b>, strong safeguards, fast notice.', run: function (a) {
        a.show('rgl2-hp-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 4. PCI DSS Essentials ======================= */
  var N4 = notes('pci-dss-essentials', [
    ['h1', '# PCI DSS Essentials'],
    ['p1', 'Security standard for anyone handling cards'],
    ['p2', 'From the PCI SSC; binding by contract'],
    ['p3', 'Current version: 4.0.1 (as of 2026)'],
    ['', ''],
    ['h2', '# Scope'],
    ['p4', '- Systems that store, process or send'],
    ['p5', '  card data, and those connected to them'],
    ['', ''],
    ['h3', '# What you may keep'],
    ['p6', '- Card number (PAN): only if unreadable'],
    ['p7', '- Show at most first 6 and last 4 digits'],
    ['p8', '- CVV2 / PIN: never after authorization'],
    ['', ''],
    ['h4', '# Shrink the scope'],
    ['p9', '- Hosted payment page or field'],
    ['p10', '- Keep a token, not the card number'],
    ['', ''],
    ['h5', '# 12 requirements, 6 goals'],
    ['p11', '- Network, data, vulnerabilities,'],
    ['p12', '  access, monitoring, policy'],
    ['', ''],
    ['h6', '# Prove it'],
    ['p13', '- Self-assessment (SAQ) or audit (ROC)'],
    ['p14', '- Japan: Installment Sales Act asks shops'],
    ['p15', '  to not keep card data, or meet PCI DSS']
  ]);
  var PAN = '4000 1234 5678 9010';
  var digits = PAN.replace(/ /g, '');
  var masked = digits.slice(0, 6) + '******' + digits.slice(-4);
  var maskedShow = masked.replace(/(.{4})/g, '$1 ').trim();
  if (digits.length !== 16 || maskedShow !== '4000 12** **** 9010') throw new Error('pci-dss-essentials: data');
  var GOALS = ['Secure network', 'Protect account data', 'Manage vulnerabilities', 'Strong access control', 'Monitor and test', 'Security policy'];
  var REQS = [2, 2, 2, 3, 2, 1];
  if (GOALS.length !== 6 || REQS.reduce(function (s, v) { return s + v; }, 0) !== 12) throw new Error('pci-dss-essentials: goals');
  var PNODES = [['rgl2-pc-b', '🧑‍💻', 'Browser', 'checkout'], ['rgl2-pc-s', '🖥️', 'KumoCart server', 'web shop'], ['rgl2-pc-p', '💳', 'PayRiver', 'payment provider'], ['rgl2-pc-n', '🏦', 'Card bank', 'issuer']];
  S.push({
    level: 'mid', id: 'pci-dss-essentials', title: 'PCI DSS Essentials', pillar: 'PCI DSS', file: 'pci-dss-essentials.md',
    tag: 'Card data rules: know your <b>scope</b>, never keep the <b>CVV</b>, and shrink scope with <b>tokens</b>.',
    code: N4.code,
    html:
      I('rgl2-pc-cde', 196, 12, 196, 106, '<span>in scope (CDE)</span>', { cls: 'rgl2-cde hidden' }) +
      svg(wire('rgl2-pc-w0', 'M 158 64 L 204 64') + wire('rgl2-pc-w1', 'M 384 64 L 424 64') + wire('rgl2-pc-w2', 'M 590 64 L 632 64') +
        wire('rgl2-pc-w3', 'M 90 108 C 90 140, 500 140, 506 110', { cls: 'dashed' })) +
      PNODES.map(function (n, k) { return node(n[0], [18, 208, 428, 636][k], 24, [138, 174, 160, 144][k], n[1], n[2], n[3], 'gray'); }).join('') +
      list('rgl2-pc-cd', 18, 160, 380, 'card data at KumoCart', [['#', 'Card number (PAN) · <span class="rgl2-pan" id="rgl2-pc-pan">' + PAN + '</span>', 'store?', 'gray'],
        ['#', 'Name, expiry date', 'if protected', 'gray'], ['#', 'CVV2 · <span class="rgl2-pan">123</span>', 'store?', 'gray']], 'gray') +
      list('rgl2-pc-go', 420, 160, 360, '12 requirements in 6 goals', GOALS.map(function (g, k) { return [String(REQS[k]), g, '', 'blue']; }), 'blue') +
      tag('rgl2-pc-tok', 210, 132, 'token tok_8f2c', 'green') +
      list('rgl2-pc-pr', 18, 160, 380, 'prove it', [['✓', 'SAQ (self-assessment) or ROC by a QSA', '', 'purple'], ['🇯🇵', 'Japan: don’t keep card data, or meet PCI DSS', '', 'purple']], 'purple') +
      moral('rgl2-pc-moral', 'The safest card number is the one you never touch'),
    steps: [
      { line: N4.at('h1', 'p1', 'p2', 'p3'), say: '<b>PCI DSS</b> is the card industry’s security standard. It is not a law: shops accept it through contracts with their bank and the card brands.', run: function (a) {
        a.show('rgl2-pc-b rgl2-pc-s rgl2-pc-p rgl2-pc-n'); a.draw('rgl2-pc-w0 rgl2-pc-w1 rgl2-pc-w2');
      }, wait: 3800 },
      { line: N4.at('h2', 'p4', 'p5'), say: 'KumoCart’s checkout posts the card number to its own server. Now that server is in <b>scope</b>: the cardholder data environment.', run: function (a) {
        a.send('rgl2-pc-b', 'rgl2-pc-s', 'card no.', 'bad');
        a.later(600, function () { a.show('rgl2-pc-cde'); tone(a, 'rgl2-pc-s', 'red'); a.text('rgl2-pc-s-s', 'in scope'); });
      }, wait: 3800 },
      { line: N4.at('h3', 'p6'), say: 'What may it keep? The <b>card number</b> only if it is unreadable: hashed, truncated, tokenized or strongly encrypted.', run: function (a) {
        rows(a, 'rgl2-pc-cd', [0, 1]);
      }, wait: 3600 },
      { line: N4.at('p7'), say: 'On screens and receipts, show <b>at most</b> the first six and the last four digits.', run: function (a) {
        a.set('rgl2-pc-pan', maskedShow); mark(a, 'rgl2-pc-cd', 0, 'green', '✓'); a.text('rgl2-pc-cd-r0-e', 'masked');
        mark(a, 'rgl2-pc-cd', 1, 'green', '✓');
      }, wait: 3400 },
      { line: N4.at('p8'), say: 'The <b>CVV2</b> and the PIN must <b>never</b> be stored after authorization, not even encrypted.', run: function (a) {
        rows(a, 'rgl2-pc-cd', [2]); mark(a, 'rgl2-pc-cd', 2, 'red', '✗'); a.add('rgl2-pc-cd-r2', 'rgl-x'); a.text('rgl2-pc-cd-r2-e', 'never');
      }, wait: 3600 },
      { line: N4.at('h4', 'p9', 'p10'), say: 'Better: a <b>hosted payment field</b> from PayRiver. The card goes straight to PayRiver, and KumoCart keeps only a <b>token</b>.', run: function (a) {
        a.draw('rgl2-pc-w3'); a.send('rgl2-pc-b', 'rgl2-pc-p', 'card no.');
        a.later(700, function () {
          a.hide('rgl2-pc-cde'); tone(a, 'rgl2-pc-s', 'green'); a.text('rgl2-pc-s-s', 'much smaller scope');
          a.show('rgl2-pc-tok'); a.send('rgl2-pc-p', 'rgl2-pc-s', 'token', 'ok');
        });
      }, wait: 4000 },
      { line: N4.at('h5', 'p11', 'p12'), say: 'The standard has <b>12 requirements</b> grouped in <b>6 goals</b>, from network security to monitoring and policy.', run: function (a) {
        rows(a, 'rgl2-pc-go', range(GOALS.length));
      }, wait: 3800 },
      { line: N4.at('h6', 'p13', 'p14', 'p15'), say: 'Shops prove it with a <b>self-assessment</b> or an audit report. In Japan, the Installment Sales Act asks shops to <b>not keep</b> card data, or to meet PCI DSS.', run: function (a) {
        a.hide('rgl2-pc-cd'); rows(a, 'rgl2-pc-pr', [0, 1]);
      }, wait: 4200 },
      { say: 'The safest card number is the one you <b>never touch</b>.', run: function (a) {
        a.show('rgl2-pc-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gdpr-essentials': {
      facts: [
        ['GDPR', 'Regulation (EU) 2016/679, applies since 25 May 2018'],
        ['Territorial scope', 'EU establishments, plus non-EU organisations offering goods or services to, or monitoring, people in the EU'],
        ['Lawful bases', 'Consent, contract, legal obligation, vital interests, public task, legitimate interests'],
        ['DPIA', 'Data protection impact assessment, required before high-risk processing'],
        ['Records of processing', 'A written list of what you process, why, for whom, and for how long'],
        ['Fines', 'Upper tier: up to €20M or 4% of worldwide annual turnover, whichever is higher; lower tier €10M / 2%']
      ],
      pitfalls: [
        'Using consent for everything, even where a contract or legal obligation fits better.',
        'Assuming GDPR does not apply because the company has no office in the EU.',
        'Records of processing that no longer match what the systems really do.'
      ],
      uses: [
        'A purpose-and-basis table reviewed whenever a new feature uses personal data.',
        'Running a DPIA before launching profiling or large-scale health data features.',
        'Signing data processing agreements with every vendor that touches personal data.'
      ],
      interview: [
        { q: 'Name the GDPR principles.', a: 'Lawfulness, fairness and transparency; purpose limitation; data minimisation; accuracy; storage limitation; integrity and confidentiality; and accountability.' },
        { q: 'Does a Japanese company need to follow GDPR?', a: 'If it offers goods or services to people in the EU, or monitors their behaviour there, yes, for that processing. Being based in Japan does not exempt it.' }
      ]
    },
    'appi-essentials': {
      facts: [
        ['APPI', '個人情報の保護に関する法律 (Act on the Protection of Personal Information), often 個人情報保護法'],
        ['PPC', '個人情報保護委員会, the Personal Information Protection Commission: Japan’s regulator'],
        ['利用目的', 'Purpose of use: specify it, publish it or notify the person, and stay within it'],
        ['委託', 'Outsourcing: sharing with a contractor to do your work is not third-party provision, but you must supervise them'],
        ['2022 amendment', 'Mandatory breach reports to the PPC and notice to people for certain breaches; wider rights to stop use'],
        ['仮名加工情報 / 匿名加工情報', 'Pseudonymously and anonymously processed information, each with its own rules']
      ],
      pitfalls: [
        'Using data for a new purpose that the published purpose of use does not cover.',
        'Calling a partner a “contractor” when it really uses the data for its own business.',
        'Sending data to a foreign vendor without checking the cross-border rules.'
      ],
      uses: [
        'A privacy policy page that lists the purposes of use in plain Japanese and English.',
        'A vendor register that marks each one as outsourcing, joint use or third party.',
        'A breach playbook with the PPC quick and final report steps.'
      ],
      interview: [
        { q: 'When does APPI require a breach report?', a: 'For certain breaches, e.g. involving special care-required info, risk of financial damage, possible wrongful purpose such as unauthorized access, or more than 1,000 people: a quick report to the PPC, a final report within 30 days (60 for wrongful-purpose cases), and notice to the people.' },
        { q: 'Is sending data to a delivery company third-party provision?', a: 'When it is only to perform your own business, such as shipping, it is outsourcing (委託). It is not treated as a third party, but you must supervise the contractor.' }
      ]
    },
    'hipaa-essentials': {
      facts: [
        ['HIPAA', 'US Health Insurance Portability and Accountability Act of 1996'],
        ['Rules', 'Privacy Rule, Security Rule, Breach Notification Rule; enforced by HHS Office for Civil Rights'],
        ['Covered entity', 'Health plans, healthcare clearinghouses, and providers that conduct certain transactions electronically'],
        ['Business associate', 'A vendor that handles PHI for a covered entity; needs a business associate agreement (BAA)'],
        ['De-identification', 'Safe Harbor (remove 18 types of identifiers) or Expert Determination'],
        ['Breach notice', 'People: no later than 60 days after discovery; 500+ in a state or jurisdiction: also media and HHS']
      ],
      pitfalls: [
        'Putting PHI in a cloud service without a signed BAA.',
        'Giving every staff role full access to records instead of the minimum necessary.',
        'Assuming all health-related apps are under HIPAA, or that none are.'
      ],
      uses: [
        'Role-based screens that hide clinical details from front-desk staff.',
        'Audit logs of who viewed which patient record.',
        'A BAA checklist before choosing a hosting or analytics vendor.'
      ],
      interview: [
        { q: 'What makes health information PHI?', a: 'It is individually identifiable health information held or sent by a covered entity or business associate. Remove the identifiers properly and it is no longer PHI.' },
        { q: 'Is a fitness tracker app covered by HIPAA?', a: 'Usually not, if it serves consumers directly and is not a covered entity or business associate. Other laws, such as consumer protection or state privacy laws, may apply.' }
      ]
    },
    'pci-dss-essentials': {
      facts: [
        ['PCI DSS', 'Payment Card Industry Data Security Standard, from the PCI Security Standards Council'],
        ['Versions', 'v4.0 (2022), v4.0.1 (2024); v3.2.1 retired March 2024; future-dated v4 items required from 31 March 2025'],
        ['CDE', 'Cardholder data environment: systems that store, process or transmit card data, plus connected ones'],
        ['Sensitive authentication data', 'Full track data, card verification code, PIN: never stored after authorization'],
        ['SAQ / ROC', 'Self-Assessment Questionnaire, or a Report on Compliance by a Qualified Security Assessor'],
        ['Japan', 'The Installment Sales Act (割賦販売法) requires card merchants to protect card data: non-retention (非保持化) or PCI DSS']
      ],
      pitfalls: [
        'Card numbers in application logs or support tickets, pulling those systems into scope.',
        'Flat networks where every server can reach the payment system, so everything is in scope.',
        'Storing the CVV “just for retries”.'
      ],
      uses: [
        'Hosted payment fields or redirects so card data never touches your servers.',
        'Tokens from the payment provider for refunds and repeat purchases.',
        'Log scrubbing that masks anything shaped like a card number.'
      ],
      interview: [
        { q: 'How do you reduce PCI DSS scope?', a: 'Keep card data off your systems: hosted payment pages or fields, tokenization, and network segmentation so fewer systems are connected to the card data environment.' },
        { q: 'Can you store the CVV if it is encrypted?', a: 'No. Sensitive authentication data, including the card verification code, must not be stored after authorization, encrypted or not.' }
      ]
    }
  });
})();
