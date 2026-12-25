/* Industry Regulations Overview track: Advanced (level 'adv'): ISO 27001 and the ISMS, SOC 2, data residency and
 * cross-border transfer, audit trails, retention and deletion.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below), so the Japanese
 * copy stays aligned. Jumps replay every step in instant mode. Shared stage kit: core.css (rgl-*); this level: rgl3-*.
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
  var bar = function (id, label, value, t) {
    return '<div class="rgl-bar"><span>' + label + '</span><div class="rgl-track"><i class="rgl-fill ' + t + '" id="' + id + '"></i></div><b>' + value + '</b></div>';
  };

  var S = [];

  /* ======================= 1. ISO 27001 and the ISMS ======================= */
  var N1 = notes('iso-27001-isms', [
    ['h1', '# ISO/IEC 27001 and the ISMS'],
    ['p1', 'ISMS: a management system for'],
    ['p2', 'information security risks'],
    ['p3', 'Runs as a cycle: Plan, Do, Check, Act'],
    ['', ''],
    ['h2', '# Clauses 4–10: the requirements'],
    ['p4', '- Context, leadership, planning, support'],
    ['p5', '- Operation, evaluation, improvement'],
    ['', ''],
    ['h3', '# Risk first'],
    ['p6', '- Score each risk: likelihood × impact'],
    ['p7', '- Treat: modify, avoid, share or retain'],
    ['', ''],
    ['h4', '# Annex A (2022 edition)'],
    ['p8', '- 93 controls in 4 themes'],
    ['p9', '- Statement of Applicability (SoA):'],
    ['p10', '  which apply, why, and their status'],
    ['', ''],
    ['h5', '# Check and improve'],
    ['p11', '- Internal audit, management review'],
    ['', ''],
    ['h6', '# Certification'],
    ['p12', '- Stage 1 + stage 2 audit'],
    ['p13', '- 3-year certificate, yearly surveillance']
  ]);
  var PDCA = [['rgl3-is-p', 'Plan', 'risks, goals', 18, 24], ['rgl3-is-d', 'Do', 'run controls', 184, 24], ['rgl3-is-c', 'Check', 'audit, measure', 184, 122], ['rgl3-is-a', 'Act', 'fix, improve', 18, 122]];
  var pdcaIds = PDCA.map(function (p) { return p[0]; }).join(' ');
  var CLAUSES = [['4', 'Context', 'blue'], ['5', 'Leadership', 'blue'], ['6', 'Planning', 'blue'], ['7', 'Support', 'blue'], ['8', 'Operation', 'green'], ['9', 'Evaluation', 'amber'], ['10', 'Improvement', 'purple']];
  /* fictional risk register: [risk, likelihood 1-5, impact 1-5, treatment] ; accept at score <= ACCEPT */
  var RISKS = [['Lost laptop with customer data', 3, 4, 'modify: disk encryption'], ['Hosting vendor outage', 2, 3, 'share: contract + second region'], ['Office flood', 1, 2, 'retain: accept']];
  var ACCEPT = 4;
  var score = RISKS.map(function (r) { return r[1] * r[2]; });
  var THEMES = [['Organizational', 37], ['People', 8], ['Physical', 14], ['Technological', 34]];
  var TOTAL = THEMES.reduce(function (s, t) { return s + t[1]; }, 0);
  if (TOTAL !== 93 || score.join() !== '12,6,2' || !(score[2] <= ACCEPT && score[1] > ACCEPT)) throw new Error('iso-27001-isms: data');
  var CERT = [[0, 'stage 1 + 2'], [1, 'surveillance'], [2, 'surveillance'], [3, 'recertify']];
  S.push({
    level: 'adv', id: 'iso-27001-isms', title: 'ISO 27001 and the ISMS', pillar: 'ISO 27001', file: 'iso-27001-isms.md',
    tag: 'An ISMS is a <b>risk-driven cycle</b>, not a pile of documents: plan, do, check, act, and prove it every year.',
    code: N1.code,
    html:
      svg(wire('rgl3-is-w0', 'M 168 64 L 182 64') + wire('rgl3-is-w1', 'M 258 106 L 258 120') + wire('rgl3-is-w2', 'M 182 162 L 168 162') + wire('rgl3-is-w3', 'M 92 120 L 92 106')) +
      PDCA.map(function (p) { return I(p[0], p[3], p[4], '<b>' + p[1] + '</b><small>' + p[2] + '</small>', { w: 150, cls: 'card rgl3-blk gray hidden' }); }).join('') +
      I('rgl3-is-cl', 18, 230, '<div class="hd">clauses 4–10</div><div class="rgl3-chips">' +
        CLAUSES.map(function (c) { return '<span class="' + c[2] + '">' + c[0] + ' ' + c[1] + '</span>'; }).join('') + '</div>', { w: 316, cls: 'card gray hidden' }) +
      list('rgl3-is-rk', 360, 24, 420, 'risk register · accept if score ≤ ' + ACCEPT, RISKS.map(function (r, k) {
        return [String(score[k]), r[0] + ' <small>(' + r[1] + ' × ' + r[2] + ')</small>', '', score[k] > ACCEPT ? 'red' : 'green'];
      }), 'gray') +
      I('rgl3-is-ax', 360, 196, '<div class="hd">Annex A: ' + TOTAL + ' controls</div>' + THEMES.map(function (t, k) {
        return bar('rgl3-is-f' + k, t[0], t[1], 'purple');
      }).join(''), { w: 420, cls: 'card purple hidden' }) +
      tag('rgl3-is-soa', 380, 348, 'SoA: for each control, applies? why? done?', 'purple') +
      I('rgl3-is-ct', 360, 24, '<div class="hd">certification cycle (years)</div><div class="rgl-axis">' + CERT.map(function (c, k) {
        return '<div class="rgl-mk ' + (k === 3 ? 'rgl-mk-r ' : '') + (k ? 'blue' : 'green') + '" style="left:' + (c[0] / 3 * 100) + '%"><b>' + fmt('year {n}', c[0]) + '</b><small>' + c[1] + '</small></div>';
      }).join('') + '</div>', { w: 420, cls: 'card blue hidden' }) +
      moral('rgl3-is-moral', 'Know your risks, pick controls for them, check, improve'),
    steps: [
      { line: N1.at('h1', 'p1', 'p2', 'p3'), say: 'An <b>ISMS</b> is a management system for information security risks. KumoCart runs it as a cycle: <b>Plan, Do, Check, Act</b>.', run: function (a) {
        a.show(pdcaIds); a.draw('rgl3-is-w0 rgl3-is-w1 rgl3-is-w2 rgl3-is-w3');
      }, wait: 3800 },
      { line: N1.at('h2', 'p4', 'p5'), say: '<b>Clauses 4–10</b> hold the requirements: context and leadership, planning and support, then operation, evaluation and improvement.', run: function (a) {
        a.show('rgl3-is-cl');
      }, wait: 3800 },
      { line: N1.at('h3', 'p6'), say: 'Everything starts from <b>risk</b>. Each risk gets a score: likelihood × impact. A lost laptop scores ' + RISKS[0][1] + ' × ' + RISKS[0][2] + ' = <b>' + score[0] + '</b>.', run: function (a) {
        tone(a, 'rgl3-is-p', 'blue'); rows(a, 'rgl3-is-rk', range(RISKS.length));
      }, wait: 4000 },
      { line: N1.at('p7'), say: 'Then <b>treat</b> each one: modify it with a control, avoid it, share it, or retain it. Scores of ' + ACCEPT + ' or less are accepted.', run: function (a) {
        RISKS.forEach(function (r, k) { a.text('rgl3-is-rk-r' + k + '-t', r[0] + ' → <b>' + r[3] + '</b>'); });
      }, wait: 4000 },
      { line: N1.at('h4', 'p8'), say: '<b>Annex A</b> lists ' + TOTAL + ' controls in four themes: organizational, people, physical and technological.', run: function (a) {
        a.show('rgl3-is-ax');
        THEMES.forEach(function (t, k) { a.later(200 * k, function () { a.css('rgl3-is-f' + k, 'width', Math.round(t[1] / THEMES[0][1] * 100) + '%'); }); });
      }, wait: 3800 },
      { line: N1.at('p9', 'p10'), say: 'The <b>Statement of Applicability</b> says, for each control, whether it applies, why, and whether it is in place.', run: function (a) {
        a.show('rgl3-is-soa'); tone(a, 'rgl3-is-d', 'green');
      }, wait: 3800 },
      { line: N1.at('h5', 'p11'), say: '<b>Check</b>: internal audits and a management review look for gaps. <b>Act</b>: fix them, and the cycle starts again.', run: function (a) {
        tone(a, 'rgl3-is-c', 'amber'); tone(a, 'rgl3-is-a', 'purple');
        a.send('rgl3-is-c', 'rgl3-is-a', 'findings');
        a.later(700, function () { a.send('rgl3-is-a', 'rgl3-is-p', 'fixes', 'ok'); });
      }, wait: 3800 },
      { line: N1.at('h6', 'p12', 'p13'), say: 'An accredited body certifies it: a <b>stage 1</b> and <b>stage 2</b> audit, then a 3-year certificate with yearly surveillance audits.', run: function (a) {
        a.hide('rgl3-is-rk rgl3-is-ax rgl3-is-soa'); a.show('rgl3-is-ct');
      }, wait: 4000 },
      { say: 'Know your <b>risks</b>, pick controls for them, check, improve.', run: function (a) {
        a.show('rgl3-is-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. SOC 2 Overview ======================= */
  var N2 = notes('soc-2-overview', [
    ['h1', '# SOC 2 Overview'],
    ['p1', 'An attestation report by a CPA firm'],
    ['p2', 'on a service organisation’s controls'],
    ['p3', 'A report, not a certificate'],
    ['', ''],
    ['h2', '# Trust Services Criteria'],
    ['p4', '- Security: always included'],
    ['p5', '- Optional: availability, processing'],
    ['p6', '  integrity, confidentiality, privacy'],
    ['', ''],
    ['h3', '# Type I vs Type II'],
    ['p7', '- Type I: design, at one point in time'],
    ['p8', '- Type II: design and operation over'],
    ['p9', '  a period, often 6–12 months'],
    ['', ''],
    ['h4', '# Inside the report'],
    ['p10', '- Auditor’s opinion, management’s assertion'],
    ['p11', '- System description, tests and exceptions'],
    ['', ''],
    ['h5', '# Read the fine print'],
    ['p12', '- Customer controls (CUECs) you must do'],
    ['p13', '- Bridge letter for the gap to the next report']
  ]);
  var TSC = [['Security', 'always', 'blue'], ['Availability', 'chosen', 'green'], ['Processing integrity', 'not chosen', 'gray'], ['Confidentiality', 'chosen', 'green'], ['Privacy', 'not chosen', 'gray']];
  var MONTHS = 12, T1 = 3, P0 = 4, P1 = 9; /* Type I "as of" end of month 3; Type II period months 4–9 (fictional) */
  var PERIOD = P1 - P0 + 1;
  /* fictional control tests: [control, sample size, exceptions] */
  var TESTS = [['Quarterly access review', 4, 0], ['Leavers removed within 1 day', 25, 1], ['Backups restored and tested', 6, 0]];
  var EXC = TESTS.reduce(function (s, t) { return s + t[2]; }, 0);
  if (PERIOD !== 6 || EXC !== 1 || TSC.length !== 5) throw new Error('soc-2-overview: data');
  var mpct = function (m) { return (m / MONTHS * 100) + '%'; };
  S.push({
    level: 'adv', id: 'soc-2-overview', title: 'SOC 2 Overview', pillar: 'SOC 2', file: 'soc-2-overview.md',
    tag: 'A SOC 2 report tells customers <b>how well your controls work</b>: which criteria, which period, and what failed.',
    code: N2.code,
    html:
      list('rgl3-sc-ts', 18, 24, 370, 'Trust Services Criteria', TSC.map(function (t) { return ['•', t[0], '', 'gray']; }), 'blue') +
      I('rgl3-sc-tl', 410, 24, '<div class="hd">report period (months)</div><div class="rgl-axis">' +
        '<div class="rgl-span blue rgl-off" id="rgl3-sc-sp" style="left:' + mpct(P0 - 1) + ';width:' + mpct(PERIOD) + '"></div>' +
        '<div class="rgl-mk amber rgl-off" id="rgl3-sc-t1" style="left:' + mpct(T1) + '"><b>Type I</b><small>one date</small></div>' +
        '<div class="rgl-mk blue rgl-off" id="rgl3-sc-t2" style="left:' + mpct(P1) + '"><b>Type II</b><small>' + PERIOD + ' months</small></div></div>',
        { w: 370, cls: 'card gray hidden' }) +
      list('rgl3-sc-te', 410, 156, 370, 'auditor tests samples', TESTS.map(function (t) {
        return [t[2] ? '!' : '✓', t[0], t[2] + ' of ' + t[1], t[2] ? 'red' : 'green'];
      }), 'gray') +
      list('rgl3-sc-rp', 18, 222, 370, 'inside the report', [['1', 'Auditor’s opinion', '', 'purple'], ['2', 'Management’s assertion', '', 'purple'], ['3', 'System description', '', 'purple'], ['4', 'Tests, results, exceptions', '', 'purple']], 'purple') +
      list('rgl3-sc-fp', 410, 300, 370, 'read the fine print', [['!', 'CUEC: customers manage their own users and MFA', '', 'amber'], ['↔', 'Bridge letter: covers the gap to the next report', '', 'amber']], 'amber') +
      moral('rgl3-sc-moral', 'Type II with no surprises beats a shiny logo'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2', 'p3'), say: 'A large retailer asks KumoCart’s B2B platform for a <b>SOC 2 report</b>: a CPA firm’s attestation on its controls. It is a report, not a certificate.', run: function (a) {
        a.show('rgl3-sc-ts');
      }, wait: 4000 },
      { line: N2.at('h2', 'p4'), say: 'It is built on the <b>Trust Services Criteria</b>. <b>Security</b> is always in scope.', run: function (a) {
        rows(a, 'rgl3-sc-ts', range(TSC.length)); a.add('rgl3-sc-ts-r0', 'rgl-hot'); mark(a, 'rgl3-sc-ts', 0, 'blue', '✓');
      }, wait: 3600 },
      { line: N2.at('p5', 'p6'), say: 'KumoCart adds <b>availability</b> and <b>confidentiality</b>, which its customers care about, and leaves the other two out.', run: function (a) {
        a.rm('rgl3-sc-ts-r0', 'rgl-hot');
        TSC.forEach(function (t, k) { if (k) { mark(a, 'rgl3-sc-ts', k, t[2], t[2] === 'green' ? '✓' : '–'); if (t[2] === 'gray') a.add('rgl3-sc-ts-r' + k, 'rgl-dim'); } });
      }, wait: 3800 },
      { line: N2.at('h3', 'p7'), say: 'A <b>Type I</b> report checks the <b>design</b> of the controls on one date.', run: function (a) {
        a.show('rgl3-sc-tl'); a.rm('rgl3-sc-t1', 'rgl-off');
      }, wait: 3400 },
      { line: N2.at('p8', 'p9'), say: 'A <b>Type II</b> report also tests that they <b>worked</b> over a period: here ' + PERIOD + ' months. Customers usually want Type II.', run: function (a) {
        a.rm('rgl3-sc-sp rgl3-sc-t2', 'rgl-off');
      }, wait: 3800 },
      { line: N2.at('p11'), say: 'The auditor tests <b>samples</b>. One leaver kept access for 3 days: <b>' + EXC + ' exception</b>, written into the report.', run: function (a) {
        rows(a, 'rgl3-sc-te', range(TESTS.length)); a.add('rgl3-sc-te-r1', 'rgl-hot');
      }, wait: 4000 },
      { line: N2.at('h4', 'p10', 'p11'), say: 'The report holds the <b>auditor’s opinion</b>, management’s assertion, the system description, and every test with its result.', run: function (a) {
        a.rm('rgl3-sc-te-r1', 'rgl-hot'); a.hide('rgl3-sc-ts'); rows(a, 'rgl3-sc-rp', [0, 1, 2, 3]);
      }, wait: 4000 },
      { line: N2.at('h5', 'p12', 'p13'), say: 'Read the fine print: <b>CUECs</b> are controls the customer must run, and a <b>bridge letter</b> covers the time since the period ended.', run: function (a) {
        rows(a, 'rgl3-sc-fp', [0, 1]);
      }, wait: 4000 },
      { say: 'A <b>Type II</b> with no surprises beats a shiny logo.', run: function (a) {
        a.show('rgl3-sc-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Data Residency and Cross-Border Transfer ======================= */
  var N3 = notes('data-residency', [
    ['h1', '# Data Residency and Transfers'],
    ['p1', 'Where data is stored, and who can reach it'],
    ['', ''],
    ['h2', '# Three words'],
    ['p2', '- Residency: where you choose to store it'],
    ['p3', '- Sovereignty: whose laws apply to it'],
    ['p4', '- Localization: a law says keep it here'],
    ['', ''],
    ['h3', '# Out of the EU (GDPR)'],
    ['p5', '- Adequacy decision, e.g. Japan (2019)'],
    ['p6', '- US: Data Privacy Framework (2023),'],
    ['p7', '  or standard clauses + a transfer check'],
    ['', ''],
    ['h4', '# Out of Japan (APPI)'],
    ['p8', '- Consent with info on the country,'],
    ['p9', '  or an equivalent system at the recipient'],
    ['', ''],
    ['h5', '# Design for it'],
    ['p10', '- Keep personal data in its region'],
    ['p11', '- Send only aggregates to global tools'],
    ['p12', '- Remote access from abroad is a transfer']
  ]);
  var REG = [['rgl3-dr-eu', 'EU · Frankfurt', 'blue', 18], ['rgl3-dr-jp', 'Japan · Tokyo', 'purple', 280], ['rgl3-dr-us', 'US · Virginia', 'amber', 542]];
  var EU_USERS = 41000, JP_USERS = 126000; /* fictional user counts per region */
  var ALL = EU_USERS + JP_USERS;
  if (ALL !== 167000) throw new Error('data-residency: data');
  var cm = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  S.push({
    level: 'adv', id: 'data-residency', title: 'Data Residency and Cross-Border Transfer', pillar: 'Transfers', file: 'data-residency.md',
    tag: 'Moving personal data across borders needs a <b>legal route</b>; designing regions well keeps most of it at home.',
    code: N3.code,
    html:
      REG.map(function (r) { return I(r[0], r[3], 20, '<span>' + r[1] + '</span>', { w: 240, h: 196, cls: 'rgl3-region ' + r[2] + ' hidden' }); }).join('') +
      node('rgl3-dr-edb', 58, 64, 160, '🗄️', 'EU customer DB', cm(EU_USERS) + ' users', 'blue') +
      node('rgl3-dr-jdb', 320, 64, 160, '🗄️', 'Japan customer DB', cm(JP_USERS) + ' users', 'purple') +
      node('rgl3-dr-an', 582, 64, 160, '📈', 'Analytics tool', 'US vendor', 'amber') +
      I('rgl3-dr-ag', 300, 168, '', { w: 200, cls: 'rgl-tag green hidden' }) +
      I('rgl3-dr-sup', 582, 160, '🧑‍💻 support agent', { w: 160, cls: 'rgl-tag amber hidden' }) +
      list('rgl3-dr-tm', 18, 236, 370, 'three words', [['R', 'Residency: where you choose to store it', '', 'blue'], ['S', 'Sovereignty: whose laws apply', '', 'purple'], ['L', 'Localization: a law says keep it here', '', 'red']], 'gray') +
      list('rgl3-dr-tr', 18, 236, 764, 'legal route for each transfer', [['✓', 'EU → Japan: adequacy decision', '', 'green'],
        ['!', 'EU → US: DPF-certified firm, or clauses + transfer check', '', 'amber'], ['!', 'Japan → US: consent with country info, or equivalent system', '', 'amber']], 'gray') +
      moral('rgl3-dr-moral', 'Keep personal data home; move only what has a legal route'),
    steps: [
      { line: N3.at('h1', 'p1'), say: 'KumoCart stores EU customers in Frankfurt and Japanese customers in Tokyo, and uses a <b>US analytics</b> tool. Where data sits, and who can reach it, matters.', run: function (a) {
        a.show('rgl3-dr-eu rgl3-dr-jp rgl3-dr-us rgl3-dr-edb rgl3-dr-jdb rgl3-dr-an');
      }, wait: 4000 },
      { line: N3.at('h2', 'p2', 'p3', 'p4'), say: 'Three words: <b>residency</b> is where you store it, <b>sovereignty</b> is whose laws apply, <b>localization</b> is a law that says “keep it here”.', run: function (a) {
        rows(a, 'rgl3-dr-tm', [0, 1, 2]);
      }, wait: 4200 },
      { line: N3.at('h3', 'p5'), say: 'EU data to Japan: the EU has an <b>adequacy decision</b> for Japan since 2019, so this route is open.', run: function (a) {
        a.hide('rgl3-dr-tm'); rows(a, 'rgl3-dr-tr', [0]); a.send('rgl3-dr-edb', 'rgl3-dr-jdb', 'EU → JP', 'ok');
      }, wait: 3800 },
      { line: N3.at('p6', 'p7'), say: 'EU data to the US: only to a firm certified under the <b>Data Privacy Framework</b>, or with standard contractual clauses and a transfer impact check.', run: function (a) {
        rows(a, 'rgl3-dr-tr', [1]); a.send('rgl3-dr-edb', 'rgl3-dr-an', 'EU → US');
      }, wait: 4200 },
      { line: N3.at('h4', 'p8', 'p9'), say: 'Japanese data to the US: APPI asks for <b>consent</b> with information about the country, or an <b>equivalent system</b> at the recipient.', run: function (a) {
        rows(a, 'rgl3-dr-tr', [2]); a.send('rgl3-dr-jdb', 'rgl3-dr-an', 'JP → US');
      }, wait: 4200 },
      { line: N3.at('h5', 'p10'), say: 'Better design: keep personal data <b>in its region</b>. Each database stays at home.', run: function (a) {
        tone(a, 'rgl3-dr-edb rgl3-dr-jdb', 'green'); a.text('rgl3-dr-edb-s', 'stays in EU'); a.text('rgl3-dr-jdb-s', 'stays in Japan');
      }, wait: 3400 },
      { line: N3.at('p11'), say: 'The US tool gets only <b>aggregates</b>: counts with no row per person. ' + cm(ALL) + ' users become a few numbers.', run: function (a) {
        a.text('rgl3-dr-ag', 'daily counts only'); a.show('rgl3-dr-ag');
        a.send('rgl3-dr-jdb', 'rgl3-dr-an', 'counts', 'ok'); tone(a, 'rgl3-dr-an', 'green'); a.text('rgl3-dr-an-s', 'no personal data');
      }, wait: 4000 },
      { line: N3.at('p12'), say: 'Careful: a support agent in the US who <b>views</b> EU records is a transfer too, even if no file moves.', run: function (a) {
        a.show('rgl3-dr-sup'); a.send('rgl3-dr-edb', 'rgl3-dr-sup', 'view', 'bad');
      }, wait: 3800 },
      { say: 'Keep personal data <b>home</b>; move only what has a <b>legal route</b>.', run: function (a) {
        a.show('rgl3-dr-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 4. Audit Trails ======================= */
  var N4 = notes('audit-trails', [
    ['h1', '# Audit Trails'],
    ['p1', 'A record of who did what, and when'],
    ['', ''],
    ['h2', '# Every event says'],
    ['p2', '- Who, what, on which record'],
    ['p3', '- When (synced clock, UTC), from where'],
    ['p4', '- Outcome: allowed or denied'],
    ['', ''],
    ['h3', '# Never log secrets'],
    ['p5', '- No passwords, tokens or card numbers'],
    ['p6', '- Keep personal data in logs minimal'],
    ['', ''],
    ['h4', '# Make it tamper-evident'],
    ['p7', '- Append-only storage'],
    ['p8', '- Hash chain: each entry seals the last'],
    ['p9', '- Admins can’t edit their own trail'],
    ['', ''],
    ['h5', '# Keep it long enough'],
    ['p10', '- PCI DSS: 12 months, 3 at hand'],
    ['p11', '- Alert when logs stop arriving']
  ]);
  var EVENTS = [['09:14:02Z', 'ben', 'read', 'order 5521', 'allowed'], ['09:15:40Z', 'sara', 'export', 'customer list', 'denied'],
    ['09:16:05Z', 'svc-batch', 'delete', 'user 1042', 'allowed'], ['09:17:31Z', 'mei', 'login', 'admin console', 'allowed']];
  var HASH = ['9c2e', '41af', 'd07b', '7e15'];
  var KEEP = 12, NEAR = 3;
  if (EVENTS.length !== HASH.length || KEEP / NEAR !== 4) throw new Error('audit-trails: data');
  var evText = function (e) { return e[0] + ' · ' + e[1] + ' · ' + e[2] + ' · ' + e[3]; };
  S.push({
    level: 'adv', id: 'audit-trails', title: 'Audit Trails', pillar: 'Logging', file: 'audit-trails.md',
    tag: 'A useful audit trail answers <b>who did what, when</b>, holds no secrets, and <b>shows</b> if anyone edits it.',
    code: N4.code,
    html:
      list('rgl3-at-ev', 18, 24, 480, 'audit events (UTC)', EVENTS.map(function (e) { return ['•', evText(e), e[4], e[4] === 'denied' ? 'red' : 'blue']; }), 'gray rgl3-ev') +
      list('rgl3-at-f', 520, 24, 262, 'every event says', [['1', 'who', '', 'purple'], ['2', 'what, on which record', '', 'purple'], ['3', 'when (UTC), from where', '', 'purple'], ['4', 'outcome', '', 'purple']], 'purple') +
      I('rgl3-at-bad', 18, 186, 'token=<span id="rgl3-at-tok">eyJhbGciOi…</span> logged in plain text', { w: 480, cls: 'rgl-tag red hidden' }) +
      svg(wire('rgl3-at-l0', 'M 126 266 L 140 266', { marker: 'none' }) + wire('rgl3-at-l1', 'M 248 266 L 262 266', { marker: 'none' }) + wire('rgl3-at-l2', 'M 370 266 L 384 266', { marker: 'none' })) +
      HASH.map(function (h, k) { return I('rgl3-at-b' + k, 18 + k * 122, 230, '<b>entry ' + (k + 1) + '</b><small id="rgl3-at-h' + k + '">#' + h + (k ? ' ← #' + HASH[k - 1] : '') + '</small>', { w: 108, cls: 'card rgl3-blk blue hidden' }); }).join('') +
      tag('rgl3-at-ap', 18, 318, 'append-only · admins can’t edit their own trail', 'green') +
      I('rgl3-at-kp', 520, 230, '<div class="hd">keep (PCI DSS)</div>' + bar('rgl3-at-k0', 'at hand', NEAR + ' mo', 'green') + bar('rgl3-at-k1', 'in total', KEEP + ' mo', 'blue') +
        '<div class="rgl-note">and alert when logs stop arriving</div>', { w: 262, cls: 'card gray hidden' }) +
      moral('rgl3-at-moral', 'Who, what, when: complete, secret-free and sealed'),
    steps: [
      { line: N4.at('h1', 'p1'), say: 'An <b>audit trail</b> records who did what, and when. KumoCart’s events stream in, one line each.', run: function (a) {
        a.show('rgl3-at-ev');
        EVENTS.forEach(function (e, k) { a.later(300 * k, function () { a.rm('rgl3-at-ev-r' + k, 'rgl-off'); }); });
      }, wait: 3600 },
      { line: N4.at('h2', 'p2', 'p4'), say: 'Every event says <b>who</b>, <b>what</b>, on which record, and the <b>outcome</b>. Sara’s denied export stands out.', run: function (a) {
        rows(a, 'rgl3-at-f', [0, 1, 3]); a.add('rgl3-at-ev-r1', 'rgl-hot');
      }, wait: 3800 },
      { line: N4.at('p3'), say: '<b>When</b> needs synced clocks in UTC, or events from two servers cannot be put in order.', run: function (a) {
        a.rm('rgl3-at-ev-r1', 'rgl-hot'); rows(a, 'rgl3-at-f', [2]); a.add('rgl3-at-f-r2', 'rgl-hot');
      }, wait: 3400 },
      { line: N4.at('h3', 'p5', 'p6'), say: 'A debug line logged a login <b>token</b> in plain text. Logs must never hold passwords, tokens or card numbers.', run: function (a) {
        a.rm('rgl3-at-f-r2', 'rgl-hot'); a.show('rgl3-at-bad');
        a.later(900, function () { a.set('rgl3-at-tok', '[redacted]'); tone(a, 'rgl3-at-bad', 'green'); });
      }, wait: 4000 },
      { line: N4.at('h4', 'p7', 'p8'), say: 'Make the trail <b>tamper-evident</b>: each entry stores the hash of the one before, like links in a chain.', run: function (a) {
        a.hide('rgl3-at-bad');
        HASH.forEach(function (h, k) { a.later(250 * k, function () { a.show('rgl3-at-b' + k); }); });
        a.later(900, function () { a.draw('rgl3-at-l0 rgl3-at-l1 rgl3-at-l2'); });
      }, wait: 3800 },
      { line: N4.at('p8'), say: 'Someone edits <b>entry 2</b> to hide Sara’s export. Its hash changes, so entry 3 no longer matches: the break is visible.', run: function (a) {
        a.set('rgl3-at-h1', '#e0c4 ← #' + HASH[0]); tone(a, 'rgl3-at-b1', 'red'); tone(a, 'rgl3-at-b2 rgl3-at-b3', 'amber');
        a.text('rgl3-at-h2', '#' + HASH[2] + ' ≠ #e0c4');
      }, wait: 4000 },
      { line: N4.at('p7', 'p9'), say: 'Store it <b>append-only</b>, and keep admins from editing their own trail. Then edits are prevented, not just detected.', run: function (a) {
        a.show('rgl3-at-ap');
      }, wait: 3600 },
      { line: N4.at('h5', 'p10', 'p11'), say: 'Keep it long enough. PCI DSS asks for <b>' + KEEP + ' months</b> of audit logs, the last <b>' + NEAR + '</b> ready at hand. And alert when logs stop.', run: function (a) {
        a.show('rgl3-at-kp');
        a.later(200, function () { a.css('rgl3-at-k0', 'width', Math.round(NEAR / KEEP * 100) + '%'); a.css('rgl3-at-k1', 'width', '100%'); });
      }, wait: 4000 },
      { say: 'Who, what, when: <b>complete</b>, secret-free and <b>sealed</b>.', run: function (a) {
        a.show('rgl3-at-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 5. Retention and Deletion ======================= */
  var N5 = notes('retention-deletion', [
    ['h1', '# Retention and Deletion'],
    ['p1', 'Keep data only as long as its purpose'],
    ['p2', 'or a law needs it'],
    ['', ''],
    ['h2', '# A retention schedule'],
    ['p3', '- Each data type: how long, why,'],
    ['p4', '  what starts the clock'],
    ['', ''],
    ['h3', '# Deletion must reach every copy'],
    ['p5', '- Replicas, caches, analytics, vendors'],
    ['p6', '- Backups: expire on their cycle'],
    ['p7', '- Or crypto-shred: destroy the key'],
    ['', ''],
    ['h4', '# Exceptions'],
    ['p8', '- Legal hold pauses deletion'],
    ['p9', '- Anonymise to keep statistics']
  ]);
  /* fictional KumoCart schedule: [data, keep, why] */
  var SCHED = [['Cart sessions', '30 days', 'purpose ends'], ['Support tickets', '2 years', 'company policy'], ['Invoices', '7 years', 'tax law (Japan)'],
    ['Marketing consent', 'until withdrawn', 'consent'], ['Audit logs', '12 months', 'PCI DSS']];
  var COPIES = [['rgl3-rd-c0', '🗄️', 'Primary DB'], ['rgl3-rd-c1', '🪞', 'Replica'], ['rgl3-rd-c2', '⚡', 'Cache'], ['rgl3-rd-c3', '📊', 'Analytics'], ['rgl3-rd-c4', '✉️', 'MailHop'], ['rgl3-rd-c5', '💾', 'Backups']];
  var BACKUP_DAYS = 35;
  if (SCHED.length !== 5 || COPIES.length !== 6 || BACKUP_DAYS <= 30) throw new Error('retention-deletion: data');
  var copyIds = COPIES.map(function (c) { return c[0]; }).join(' ');
  S.push({
    level: 'adv', id: 'retention-deletion', title: 'Retention and Deletion', pillar: 'Lifecycle', file: 'retention-deletion.md',
    tag: 'A retention schedule says <b>how long</b> each kind of data lives, and deletion must reach <b>every copy</b>.',
    code: N5.code,
    html:
      list('rgl3-rd-sc', 18, 20, 500, 'KumoCart retention schedule', SCHED.map(function (s) { return ['⏱', '<b>' + s[0] + '</b> · ' + s[1], s[2], 'blue']; }), 'blue') +
      I('rgl3-rd-ev', 540, 20, '<div class="hd">account closed</div><div class="rgl-note">Ken closes a KumoCart account. Day 0: the purpose ends for most data.</div>', { w: 242, cls: 'card amber hidden' }) +
      svg(COPIES.slice(1).map(function (c, k) { return wire('rgl3-rd-w' + k, 'M 76 278 C 76 250, ' + (76 + (k + 1) * 126) + ' 250, ' + (76 + (k + 1) * 126) + ' 266', { cls: 'dashed', marker: 'none' }); }).join('')) +
      COPIES.map(function (c, k) { return node(c[0], 18 + k * 126, 266, 116, c[1], c[2], 'holds Ken', 'gray'); }).join('') +
      tag('rgl3-rd-hold', 540, 140, '⚖ legal hold: order 7730', 'purple') +
      tag('rgl3-rd-anon', 540, 190, '∑ kept: 1 more order in Kyoto', 'green') +
      moral('rgl3-rd-moral', 'Decide how long up front, then delete everywhere'),
    steps: [
      { line: N5.at('h1', 'p1', 'p2'), say: '<b>Storage limitation</b>: keep personal data only as long as its purpose, or a law, needs it. Not “forever, just in case”.', run: function (a) {
        a.show('rgl3-rd-sc'); rows(a, 'rgl3-rd-sc', [0]);
      }, wait: 3600 },
      { line: N5.at('h2', 'p3', 'p4'), say: 'A <b>retention schedule</b> sets, for each kind of data, how long it lives, why, and what starts the clock.', run: function (a) {
        rows(a, 'rgl3-rd-sc', range(SCHED.length));
      }, wait: 3800 },
      { line: N5.at('p4'), say: 'Ken <b>closes an account</b>. That event starts the clock for most of the data.', run: function (a) {
        a.show('rgl3-rd-ev'); a.show(copyIds);
      }, wait: 3400 },
      { line: N5.at('h3', 'p5'), say: 'Deletion must reach <b>every copy</b>: the replica, the cache, the analytics store and vendors like MailHop.', run: function (a) {
        a.draw('rgl3-rd-w0 rgl3-rd-w1 rgl3-rd-w2 rgl3-rd-w3 rgl3-rd-w4');
        COPIES.slice(0, 5).forEach(function (c, k) { a.later(220 * k, function () { tone(a, c[0], 'red'); a.text(c[0] + '-s', 'deleted'); }); });
      }, wait: 4000 },
      { line: N5.at('p6'), say: '<b>Backups</b> can’t be edited row by row. They expire on their cycle, here ' + BACKUP_DAYS + ' days, and a restore must re-apply deletions.', run: function (a) {
        tone(a, 'rgl3-rd-c5', 'amber'); a.text('rgl3-rd-c5-s', fmt('expires in {n} d', BACKUP_DAYS));
      }, wait: 4000 },
      { line: N5.at('p7'), say: 'Or <b>crypto-shredding</b>: encrypt each user’s data with its own key, then destroy the key. Every copy turns unreadable at once.', run: function (a) {
        tone(a, 'rgl3-rd-c5', 'green'); a.text('rgl3-rd-c5-s', 'key destroyed');
      }, wait: 4000 },
      { line: N5.at('h4', 'p8'), say: 'One of Ken’s orders is in a legal dispute. A <b>legal hold</b> pauses deletion of that record until the case ends.', run: function (a) {
        a.show('rgl3-rd-hold'); a.add('rgl3-rd-sc-r2', 'rgl-hot');
      }, wait: 3800 },
      { line: N5.at('p9'), say: 'Sales statistics survive as <b>anonymous</b> counts: one more order in Kyoto, with nothing that points to Ken.', run: function (a) {
        a.rm('rgl3-rd-sc-r2', 'rgl-hot'); a.show('rgl3-rd-anon');
      }, wait: 3600 },
      { say: 'Decide <b>how long</b> up front, then delete <b>everywhere</b>.', run: function (a) {
        a.show('rgl3-rd-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'iso-27001-isms': {
      facts: [
        ['ISO/IEC 27001:2022', 'Requirements for an information security management system (ISMS)'],
        ['Clauses 4–10', 'Context, leadership, planning, support, operation, performance evaluation, improvement'],
        ['Annex A', '93 controls in 4 themes: organizational (37), people (8), physical (14), technological (34)'],
        ['SoA', 'Statement of Applicability: each Annex A control, whether it applies, why, and its status'],
        ['Certification', 'Stage 1 and stage 2 audits by an accredited body; 3-year certificate with yearly surveillance audits'],
        ['ISO/IEC 27002', 'Guidance on how to implement the controls; not certifiable on its own']
      ],
      pitfalls: [
        'Copying a template policy set that does not match how the company really works.',
        'Excluding controls in the SoA without a reason tied to the risk assessment.',
        'Treating certification as the finish line and letting the cycle stop until the next audit.'
      ],
      uses: [
        'Answering enterprise security questionnaires with the certificate and its scope.',
        'A living risk register reviewed each quarter.',
        'Japan: many B2B buyers ask for ISMS certification under the ISMS-AC scheme.'
      ],
      interview: [
        { q: 'What does the Statement of Applicability do?', a: 'It lists every Annex A control, says whether it applies, why (linked to risks, laws or contracts), and whether it is implemented. Auditors use it as a map.' },
        { q: 'Is ISO 27001 a list of controls?', a: 'No. It is a management system: risk assessment and treatment, leadership, audits and improvement. Annex A is a reference set of controls you choose from based on risk.' }
      ]
    },
    'soc-2-overview': {
      facts: [
        ['SOC 2', 'An AICPA attestation report by a CPA firm on a service organisation’s controls'],
        ['Trust Services Criteria', 'Security (always), availability, processing integrity, confidentiality, privacy'],
        ['Type I', 'Design of controls at a point in time'],
        ['Type II', 'Design and operating effectiveness over a period, commonly 6–12 months'],
        ['CUECs', 'Complementary user entity controls: things the customer must do for the controls to work'],
        ['SOC 1 / SOC 3', 'SOC 1: controls relevant to customers’ financial reporting; SOC 3: short public summary']
      ],
      pitfalls: [
        'Reading only the opinion page and skipping the exceptions and CUECs.',
        'Treating a Type I report as proof that controls worked over time.',
        'Ignoring carved-out subservice organisations, such as the cloud provider.'
      ],
      uses: [
        'Vendor due diligence before a SaaS purchase.',
        'Giving enterprise customers assurance without each one auditing you.',
        'Mapping SOC 2 and ISO 27001 controls so one set of evidence serves both.'
      ],
      interview: [
        { q: 'Type I or Type II: which does a customer prefer, and why?', a: 'Usually Type II, because it shows the controls actually operated over a period, with sample testing, not just that they were designed well on one day.' },
        { q: 'What is a bridge letter?', a: 'A letter from the service organisation covering the time between the end of the last report period and now, saying whether controls changed. It is not audited.' }
      ]
    },
    'data-residency': {
      facts: [
        ['Data residency', 'Where data is stored, usually a business or customer choice'],
        ['Data localization', 'A legal requirement to keep certain data inside a country'],
        ['GDPR transfers', 'Adequacy decisions, standard contractual clauses (2021 set), binding corporate rules, narrow derogations'],
        ['EU–Japan', 'Mutual adequacy since January 2019'],
        ['EU–US', 'Data Privacy Framework adequacy (July 2023) for certified US companies; Privacy Shield was struck down in 2020 (Schrems II)'],
        ['APPI', 'Foreign third parties: consent with information about the country, unless the country is recognized or the recipient has an equivalent system']
      ],
      pitfalls: [
        'Thinking “data stored in the EU” is enough while support staff abroad can open it.',
        'Logs and backups replicated to another region by default.',
        'Using standard clauses without checking the destination’s laws (a transfer impact assessment).'
      ],
      uses: [
        'Regional deployments: an EU cell and a Japan cell with their own databases.',
        'Aggregating or pseudonymising data before it goes to global analytics.',
        'A transfer register: what goes where, and under which legal route.'
      ],
      interview: [
        { q: 'Is a US engineer viewing EU data a transfer?', a: 'Yes, remote access from a third country is generally treated as a transfer, so it needs a legal route just like copying the data.' },
        { q: 'How can architecture reduce transfer risk?', a: 'Keep personal data in regional stores, send only aggregates or pseudonymised data to global services, and restrict access by region.' }
      ]
    },
    'audit-trails': {
      facts: [
        ['Audit trail', 'A chronological record of security-relevant events: who, what, when, where, outcome'],
        ['Time sync', 'All systems use the same synced time source and store UTC'],
        ['Tamper evidence', 'Hash chains, signatures or write-once (WORM) storage show or prevent edits'],
        ['PCI DSS logs', 'Keep audit logs at least 12 months, with the latest 3 months immediately available'],
        ['HIPAA', 'Audit controls are a technical safeguard; required documentation is kept 6 years'],
        ['Separation of duties', 'People whose actions are logged should not be able to change the logs']
      ],
      pitfalls: [
        'Logging full request bodies, so passwords, tokens and card numbers end up in logs.',
        'Local logs only: an attacker who owns the server deletes them.',
        'No alert when a source stops sending logs.'
      ],
      uses: [
        'Investigating a breach: which records were read, by whom, and when.',
        'Showing auditors that access reviews and admin actions are traceable.',
        'Answering a data subject’s question about who accessed their data.'
      ],
      interview: [
        { q: 'What should an audit event contain?', a: 'Who (user or service), what action, on which object, when (UTC from a synced clock), from where (source), and the outcome. Never secrets.' },
        { q: 'How do you make logs tamper-evident?', a: 'Ship them off the host quickly to append-only or WORM storage, chain entries with hashes or signatures, and keep log admins separate from system admins.' }
      ]
    },
    'retention-deletion': {
      facts: [
        ['Storage limitation', 'GDPR principle: keep identifiable data no longer than needed for the purpose'],
        ['Retention schedule', 'For each data type: retention period, reason, trigger, and owner'],
        ['Legal hold', 'Pauses normal deletion for records needed in a dispute or investigation'],
        ['Crypto-shredding', 'Destroying the encryption key makes every copy of the data unreadable'],
        ['APPI', 'Businesses should make efforts to delete personal data once it is no longer needed'],
        ['Anonymisation', 'Data that can no longer identify anyone falls outside data protection law']
      ],
      pitfalls: [
        'Deleting from the main database only, while replicas, exports and vendors keep copies.',
        'Restoring an old backup and bringing deleted users back.',
        'A retention schedule on paper that no job actually enforces.'
      ],
      uses: [
        'Nightly deletion jobs driven by the schedule, with a report of what was removed.',
        'Per-tenant or per-user keys so whole data sets can be crypto-shredded.',
        'Rolling up old orders into anonymous statistics before deleting them.'
      ],
      interview: [
        { q: 'How do you handle deletion in backups?', a: 'Usually let backups expire on a short, documented cycle and re-apply deletions after any restore; or use crypto-shredding with per-user keys.' },
        { q: 'Why not keep all data forever?', a: 'It breaks storage limitation, raises breach impact and cost, and makes rights requests harder. Keep what the purpose or a law needs, then delete or anonymise.' }
      ]
    }
  });
})();
