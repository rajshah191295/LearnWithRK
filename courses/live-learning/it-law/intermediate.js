/* Contracts & IT Law Basics track: Intermediate lessons (level 'mid'): open source licences, Japanese IT
 * contract types (ukeoi / jun-inin / dispatch), personal data under Japan's APPI.
 * Uses the stage kit window.TITLAW from core.js. Every class and id starts with titlaw- (CSS: intermediate.css).
 * Every step paints its full end state. People, companies and figures are fictional examples.
 * General education, not legal advice: laws change, so check the official source (as of 2026). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var K = window.TITLAW, tone = K.tone, st = K.st, card = K.card, row = K.row;
  var S = [];

  /* ======================= 4. Open Source Licences ======================= */
  var os = K.notes('oss-licences', [
    ['t', '# Open Source Licences'],
    ['t2', 'Free to use, with conditions'],
    '',
    ['h1', '# The basics'],
    ['nl', '- No licence = no permission to copy'],
    ['li', '- A licence grants rights if you meet its conditions'],
    '',
    ['h2', '# The families'],
    ['pm', '- Permissive (MIT, BSD): keep the notice'],
    ['ap', '- Apache-2.0: notice, NOTICE file, patent licence'],
    ['gp', '- GPL: if you distribute, share source under GPL'],
    ['ag', '- AGPL: network users count too'],
    '',
    ['h3', '# What triggers it'],
    ['ds', '- Shipping software to others = distribution'],
    ['ss', '- Pure SaaS: GPL not triggered, AGPL is'],
    '',
    ['h4', '# In practice'],
    ['sb', '- Keep an SBOM; scan licences in CI'],
    ['tk', '- Review copyleft before it ships']
  ]);
  /* licence, count, tone */
  var LIC = [['MIT', 40, 'green'], ['BSD-3-Clause', 5, 'green'], ['Apache-2.0', 12, 'blue'], ['GPL-3.0', 2, 'red'], ['AGPL-3.0', 1, 'red']];
  var TOTAL = LIC.reduce(function (s, l) { return s + l[1]; }, 0);
  var PERM = LIC[0][1] + LIC[1][1], FLAG = LIC[3][1] + LIC[4][1];
  if (TOTAL !== 60 || PERM !== 45 || FLAG !== 3) throw new Error('oss-licences: data');
  var MAXL = 40;
  var osBars = LIC.map(function (l, k) { return K.bar('titlaw-os-b' + k, l[0], String(l[1])); }).join('');
  var SPOS = [8, 18, 36, 72, 92];
  var osSpec = '<div class="titlaw-spec"><div class="titlaw-spec-trk"></div>' +
    LIC.map(function (l, k) { return '<span class="titlaw-spec-m ' + l[2] + '" id="titlaw-os-m' + k + '" style="left:' + SPOS[k] + '%"></span>'; }).join('') +
    '</div><div class="titlaw-spec-l"><span>permissive</span><span>strong copyleft</span></div>';
  var osAll = 'titlaw-os-deps titlaw-os-spec titlaw-os-rule titlaw-os-scen titlaw-os-act titlaw-os-moral';
  var osPaint = K.painter(osAll);
  var osFill = function (a, on) {
    LIC.forEach(function (l, k) { a.css('titlaw-os-b' + k, 'width', on ? Math.round(l[1] / MAXL * 100) + '%' : '0%'); a.rm('titlaw-os-b' + k, K.TONES); a.add('titlaw-os-b' + k, on ? l[2] : 'gray'); });
  };
  var osMarks = function (a, n) { LIC.forEach(function (l, k) { a.css('titlaw-os-m' + k, 'opacity', k < n ? '1' : '0'); }); };
  var osRules = function (a, n, hi) {
    for (var k = 0; k < 4; k++) { a.css('titlaw-os-r' + k, 'display', k < n ? '' : 'none'); st(a, 'titlaw-os-r' + k, k === hi ? (k >= 2 ? 'bad' : 'on') : ''); }
  };
  S.push({
    level: 'mid', id: 'oss-licences', title: 'Open Source Licences', pillar: 'Licences', file: 'oss-licences.md',
    tag: 'Open source is free to use <b>with conditions</b>. Permissive licences ask for a notice; copyleft can ask for your source code.',
    code: os.code,
    html:
      card('titlaw-os-deps', 20, 14, 360, 'Kumo Booking · 60 open source components', osBars, 'gray') +
      card('titlaw-os-spec', 400, 14, 380, 'From permissive to copyleft', osSpec, 'purple') +
      card('titlaw-os-rule', 400, 122, 380, 'Your duty when you use it',
        row('titlaw-os-r0', 'MIT, BSD: keep the copyright notice') +
        row('titlaw-os-r1', 'Apache-2.0: notice + NOTICE file; patent licence') +
        row('titlaw-os-r2', 'GPL-3.0: distribute → source under GPL') +
        row('titlaw-os-r3', 'AGPL-3.0: network users → offer source'), 'gray') +
      card('titlaw-os-scen', 20, 196, 360, 'Does copyleft apply?',
        row('titlaw-os-s0', 'App shipped to customers · GPL', 'applies') +
        row('titlaw-os-s1', 'SaaS only, nothing shipped · GPL', 'no') +
        row('titlaw-os-s2', 'SaaS only, nothing shipped · AGPL', 'applies'), 'gray') +
      I('titlaw-os-act', 20, 340, '<span class="chip blue">SBOM: list every component</span> <span class="chip blue">licence scan in CI</span> <span class="chip red">3 to review: replace or comply</span>', { w: 760, cls: 'titlaw-chips hidden' }) +
      K.moral('titlaw-os-moral', 'Know every licence you ship, and review copyleft early'),
    steps: [
      { line: os.at('t', 't2'), say: 'Kumo Booking uses <b>60 open source components</b>. Each one comes with a licence.', run: function (a) {
        osPaint(a, 'titlaw-os-deps'); osFill(a, false); osMarks(a, 0); osRules(a, 0, -1);
      }, wait: 3000 },
      { line: os.at('h1', 'nl', 'li'), say: 'Code with <b>no licence</b> gives you no right to copy it. A licence grants rights as long as you meet its conditions.', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec'); osFill(a, true); osMarks(a, 0); osRules(a, 0, -1);
      }, wait: 3600 },
      { line: os.at('h2', 'pm'), say: '45 components are <b>permissive</b> (MIT, BSD). The main duty: keep the copyright and licence notice.', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule'); osFill(a, true); osMarks(a, 2); osRules(a, 1, 0);
      }, wait: 3600 },
      { line: os.at('ap'), say: '12 are <b>Apache-2.0</b>: also permissive, plus a NOTICE file and an explicit patent licence from contributors.', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule'); osFill(a, true); osMarks(a, 3); osRules(a, 2, 1);
      }, wait: 3600 },
      { line: os.at('gp'), say: '2 are <b>GPL-3.0</b> (copyleft). If you distribute a program built on them, you must offer its source under the GPL.', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule'); osFill(a, true); osMarks(a, 4); osRules(a, 3, 2);
      }, wait: 3800 },
      { line: os.at('ag'), say: '1 is <b>AGPL-3.0</b>. It goes further: users who reach a modified version <b>over a network</b> must be offered its source.', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule'); osFill(a, true); osMarks(a, 5); osRules(a, 4, 3);
      }, wait: 3800 },
      { line: os.at('h3', 'ds', 'ss'), say: 'The trigger matters. Shipping an app is <b>distribution</b>. Pure SaaS ships nothing, so GPL duties do not start, but AGPL ones do.', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule titlaw-os-scen'); osFill(a, true); osMarks(a, 5); osRules(a, 4, -1);
        st(a, 'titlaw-os-s0 titlaw-os-s2', 'bad'); st(a, 'titlaw-os-s1', 'ok');
      }, wait: 4000 },
      { line: os.at('h4', 'sb'), say: 'Keep an <b>SBOM</b> (software bill of materials) and scan licences in CI. Here the scan flags 3 components for review.', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule titlaw-os-scen titlaw-os-act'); osFill(a, true); osMarks(a, 5); osRules(a, 4, -1);
        st(a, 'titlaw-os-s0 titlaw-os-s2', 'bad'); st(a, 'titlaw-os-s1', 'ok');
      }, wait: 3600 },
      { line: os.at('tk'), say: 'Replace a copyleft component, or comply on purpose. Decide <b>before it ships</b>, not after a customer asks.', run: function (a) {
        osPaint(a, 'titlaw-os-deps titlaw-os-spec titlaw-os-rule titlaw-os-scen titlaw-os-moral'); osFill(a, true); osMarks(a, 5); osRules(a, 4, -1);
        st(a, 'titlaw-os-s0 titlaw-os-s2', 'bad'); st(a, 'titlaw-os-s1', 'ok');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Ukeoi, Jun-inin and Dispatch ======================= */
  var uk = K.notes('ukeoi-junin', [
    ['t', '# Ukeoi, Jun-inin and Dispatch'],
    ['t2', 'Three ways to buy IT work in Japan'],
    '',
    ['h1', '# Ukeoi (請負): contract for work'],
    ['u1', '- Pay for the finished result'],
    ['u2', '- Vendor fixes nonconformity (契約不適合)'],
    ['u3', '- Notify within 1 year of finding it'],
    '',
    ['h2', '# Jun-inin (準委任): quasi-mandate'],
    ['j1', '- Pay for the work, done with due care'],
    ['j2', '- No duty to finish, unless agreed'],
    '',
    ['h3', '# Dispatch (派遣)'],
    ['d1', '- The client directs the workers'],
    ['d2', '- Only a licensed dispatch agency'],
    '',
    ['h4', '# Who gives instructions'],
    ['i1', '- Ukeoi and jun-inin: the vendor’s lead'],
    ['i2', '- Client directing them = disguised contracting'],
    '',
    ['h5', '# Mix by phase'],
    ['p1', '- Requirements: jun-inin · build: ukeoi'],
    ['tk', '- Pick the type that matches the work']
  ]);
  var PH = [['Requirements', 'jun-inin', 2.4, 'purple'], ['Design → test', 'ukeoi', 9.6, 'blue'], ['Run support', 'jun-inin', 0.4, 'purple']];
  var PROJ = PH[0][2] + PH[1][2];
  if (Math.round(PROJ * 10) !== 120) throw new Error('ukeoi-junin: data');
  var UKX = [20, 280, 540];
  var ukCol = function (k, head, tn, rows) {
    return card('titlaw-uk-c' + k, UKX[k], 14, 240, head, rows.map(function (r, j) { return row('titlaw-uk-c' + k + 'r' + j, r); }).join(''), tn);
  };
  var ukWire = svg(
    wire('titlaw-uk-w0', 'M 190 246 L 316 246', { cls: 'titlaw-w-green' }) +
    wire('titlaw-uk-w1', 'M 470 246 L 586 246', { cls: 'titlaw-w-green' }) +
    wire('titlaw-uk-w2', 'M 120 300 C 200 360, 560 360, 650 304', { cls: 'titlaw-w-red' }));
  var ukAll = 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-pc titlaw-uk-pl titlaw-uk-pe titlaw-uk-bad titlaw-uk-ph titlaw-uk-moral';
  var ukPaint = K.painter(ukAll);
  var ukRows = function (a, k, s) { for (var j = 0; j < 3; j++) st(a, 'titlaw-uk-c' + k + 'r' + j, s[j] || ''); };
  var ukW = function (a, on) { ['titlaw-uk-w0', 'titlaw-uk-w1', 'titlaw-uk-w2'].forEach(function (w, k) { if (on[k]) a.draw(w); else a.rm(w, 'drawn'); }); };
  var ukPh = function (a, on) {
    PH.forEach(function (p, k) { a.css('titlaw-uk-s' + k, 'opacity', on ? '1' : '0'); });
  };
  var phHtml = '<div class="titlaw-phs">' + PH.map(function (p, k) {
    return '<div class="titlaw-ph ' + p[3] + '" id="titlaw-uk-s' + k + '" style="flex:' + [3, 5, 2][k] + '"><b>' + p[0] + '</b><span>' + p[1] + '</span><i>' + K.yen(p[2]) + (k === 2 ? ' / mo' : '') + '</i></div>';
  }).join('') + '</div><div class="titlaw-cap">Build project: ¥2.4M + ¥9.6M = ¥12.0M, then monthly support</div>';
  S.push({
    level: 'mid', id: 'ukeoi-junin', title: 'Ukeoi, Jun-inin and Dispatch', pillar: 'Japan', file: 'ukeoi-junin.md',
    tag: 'In Japan, IT work is bought as <b>ukeoi</b> (a result), <b>jun-inin</b> (the work) or <b>dispatch</b> (workers). Who gives instructions decides which one it really is.',
    code: uk.code,
    html:
      ukCol(0, 'Ukeoi 請負 · result', 'blue', ['Pays for: the finished result', 'Duty: finish; fix defects', 'Directs staff: vendor']) +
      ukCol(1, 'Jun-inin 準委任 · work', 'purple', ['Pays for: the work done', 'Duty: due care, no finish duty', 'Directs staff: vendor']) +
      ukCol(2, 'Dispatch 派遣 · workers', 'amber', ['Pays for: worker time', 'Duty: supply suitable staff', 'Directs staff: the client']) +
      ukWire +
      K.party('titlaw-uk-pc', 40, 222, 'H', 'Hikari Insurance', 'client PM', 'amber') +
      K.party('titlaw-uk-pl', 320, 222, 'T', 'Tokyo SIer lead', 'vendor PM', 'blue') +
      K.party('titlaw-uk-pe', 590, 222, 'E', 'Vendor engineers', 'team of 6', 'blue') +
      K.stamp('titlaw-uk-bad', 290, 334, 220, 'Disguised contracting (偽装請負)', 'red') +
      card('titlaw-uk-ph', 20, 222, 760, 'One project, two contract types (a common pattern)', phHtml, 'gray') +
      K.moral('titlaw-uk-moral', 'Match the contract type to the work, and keep the chain of instructions'),
    steps: [
      { line: uk.at('t', 't2'), say: 'Japanese IT work is bought in <b>three main ways</b>. The type changes what you pay for and who is responsible.', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['dim', 'dim', 'dim']); ukRows(a, 1, ['dim', 'dim', 'dim']); ukRows(a, 2, ['dim', 'dim', 'dim']); ukW(a, [0, 0, 0]);
      }, wait: 3200 },
      { line: uk.at('h1', 'u1'), say: '<b>Ukeoi</b> (contract for work): the client pays for a <b>finished result</b>, such as a working system that passes acceptance.', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['on', 'dim', 'dim']); ukRows(a, 1, ['dim', 'dim', 'dim']); ukRows(a, 2, ['dim', 'dim', 'dim']); ukW(a, [0, 0, 0]);
      }, wait: 3400 },
      { line: uk.at('u2', 'u3'), say: 'If the result does not match the contract, the vendor must fix it (<b>nonconformity</b>). The client should notify within 1 year of finding the problem.', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['on', 'warn', 'dim']); ukRows(a, 1, ['dim', 'dim', 'dim']); ukRows(a, 2, ['dim', 'dim', 'dim']); ukW(a, [0, 0, 0]);
      }, wait: 3800 },
      { line: uk.at('h2', 'j1', 'j2'), say: '<b>Jun-inin</b> (quasi-mandate): the client pays for the work, done with the <b>care of a good manager</b>. There is no duty to finish unless agreed.', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['', '', 'dim']); ukRows(a, 1, ['on', 'on', 'dim']); ukRows(a, 2, ['dim', 'dim', 'dim']); ukW(a, [0, 0, 0]);
      }, wait: 3800 },
      { line: uk.at('h3', 'd1', 'd2'), say: 'With <b>dispatch</b>, the client directs the workers day to day. Only a licensed dispatch agency may supply them.', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2'); ukRows(a, 0, ['', '', '']); ukRows(a, 1, ['', '', '']); ukRows(a, 2, ['on', 'on', 'warn']); ukW(a, [0, 0, 0]);
      }, wait: 3600 },
      { line: uk.at('h4', 'i1'), say: 'Under ukeoi and jun-inin, the client talks to the vendor’s lead, and <b>the lead directs</b> the engineers.', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-pc titlaw-uk-pl titlaw-uk-pe'); ukRows(a, 0, ['', '', 'ok']); ukRows(a, 1, ['', '', 'ok']); ukRows(a, 2, ['', '', '']); ukW(a, [1, 1, 0]);
        tone(a, 'titlaw-uk-pe', 'blue');
      }, wait: 3600 },
      { line: uk.at('i2'), say: 'If the client PM gives the engineers daily orders directly, the deal is really dispatch: <b>disguised contracting</b>, which breaks labour law.', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-pc titlaw-uk-pl titlaw-uk-pe titlaw-uk-bad'); ukRows(a, 0, ['', '', 'bad']); ukRows(a, 1, ['', '', 'bad']); ukRows(a, 2, ['', '', '']); ukW(a, [1, 1, 1]);
        tone(a, 'titlaw-uk-pe', 'red');
      }, wait: 4000 },
      { line: uk.at('h5', 'p1'), say: 'Many projects <b>mix types by phase</b>: jun-inin for requirements (the goal is still unclear), ukeoi for building to a fixed spec.', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-ph'); ukRows(a, 0, ['', '', '']); ukRows(a, 1, ['', '', '']); ukRows(a, 2, ['', '', '']); ukW(a, [0, 0, 0]);
        tone(a, 'titlaw-uk-pe', 'blue'); ukPh(a, true);
      }, wait: 4000 },
      { line: uk.at('tk'), say: 'Pick the type that <b>matches the work</b>, and keep instructions flowing through the vendor’s lead.', run: function (a) {
        ukPaint(a, 'titlaw-uk-c0 titlaw-uk-c1 titlaw-uk-c2 titlaw-uk-ph titlaw-uk-moral'); ukW(a, [0, 0, 0]); ukPh(a, true);
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Personal Data in Japan (APPI) ======================= */
  var pd = K.notes('personal-data', [
    ['t', '# Personal Data in Japan (APPI)'],
    ['t2', 'Act on the Protection of Personal Information'],
    '',
    ['h1', '# The life of the data'],
    ['pi', '- Personal info: identifies a living person'],
    ['pu', '- State the purpose; notify or publish it'],
    ['nu', '- New, unrelated purpose: get consent'],
    '',
    ['h2', '# Sharing'],
    ['en', '- Entrust to a vendor: supervise it'],
    ['tp', '- Give to a third party: consent first'],
    ['ov', '- Abroad: consent with country info, or equivalent safeguards'],
    '',
    ['h3', '# Keep it safe'],
    ['sm', '- Security measures: people, rules, tech'],
    ['bk', '- Breach of >1,000 people: report to the PPC'],
    ['tl', '- Quick report in days; full report in 30'],
    '',
    ['h4', '# Takeaway'],
    ['tk', '- Purpose, sharing, security, breach plan']
  ]);
  var AFFECTED = 1250, THRESH = 1000;
  if (!(AFFECTED > THRESH) || Math.round(THRESH / AFFECTED * 100) !== 80) throw new Error('personal-data: data');
  var pdWire = svg(
    wire('titlaw-pd-w0', 'M 150 84 L 212 84', {}) +
    wire('titlaw-pd-w1', 'M 412 60 L 486 40', { cls: 'titlaw-w-green' }) +
    wire('titlaw-pd-w2', 'M 412 100 L 486 126', { cls: 'titlaw-w-amber' }) +
    wire('titlaw-pd-w3', 'M 412 80 C 560 84, 600 84, 640 84', { cls: 'titlaw-w-purple' }));
  var pdAll = 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-sec titlaw-pd-br titlaw-pd-gd titlaw-pd-moral';
  var pdPaint = K.painter(pdAll);
  var pdW = function (a, on) { for (var k = 0; k < 4; k++) { if (on[k]) a.draw('titlaw-pd-w' + k); else a.rm('titlaw-pd-w' + k, 'drawn'); } };
  var pdRule = function (a, head, big, small, t) {
    a.set('titlaw-pd-rule', '<div class="hd">' + head + '</div><div class="titlaw-big">' + big + '</div><div class="titlaw-sm">' + small + '</div>'); tone(a, 'titlaw-pd-rule', t);
  };
  var pdBar = function (a, on) {
    a.css('titlaw-pd-b0', 'width', on ? '100%' : '0%'); a.css('titlaw-pd-b0-l', 'left', Math.round(THRESH / AFFECTED * 100) + '%'); a.css('titlaw-pd-b0-l', 'opacity', on ? '1' : '0');
  };
  S.push({
    level: 'mid', id: 'personal-data', title: 'Personal Data in Japan (APPI)', pillar: 'Privacy', file: 'personal-data.md',
    tag: 'Japan’s APPI follows the data: a stated <b>purpose</b>, rules for <b>sharing</b>, <b>security</b>, and a plan for <b>breaches</b>.',
    code: pd.code,
    html:
      pdWire +
      K.party('titlaw-pd-cus', 10, 40, 'A', 'Aya Kato', 'customer', 'gray') +
      card('titlaw-pd-co', 214, 30, 196, 'Minato Retail', row('titlaw-pd-p0', 'name + e-mail + orders') + row('titlaw-pd-p1', 'Purpose: delivery, offers'), 'blue') +
      card('titlaw-pd-ven', 490, 8, 140, 'Delivery firm', '<div class="titlaw-sm">entrusted</div>', 'green') +
      card('titlaw-pd-par', 490, 104, 140, 'Ad partner', '<div class="titlaw-sm">third party</div>', 'amber') +
      card('titlaw-pd-abr', 644, 56, 140, 'Cloud abroad', '<div class="titlaw-sm">overseas</div>', 'purple') +
      I('titlaw-pd-rule', 20, 186, '', { w: 380, cls: 'card gray hidden' }) +
      I('titlaw-pd-sec', 20, 300, '<span class="chip blue">training</span> <span class="chip blue">access rules</span> <span class="chip blue">encryption</span>', { w: 380, cls: 'titlaw-chips hidden' }) +
      card('titlaw-pd-br', 420, 186, 360, 'Breach: a list of customers leaks',
        K.bar('titlaw-pd-b0', 'people hit', '1,250') + '<div class="titlaw-cap">dashed line = 1,000 people: above it, reporting is required</div>' +
        row('titlaw-pd-t0', 'Quick report to the PPC', 'about 3–5 days') + row('titlaw-pd-t1', 'Full report', '30 days') + row('titlaw-pd-t2', 'Tell the people affected', 'promptly'), 'red') +
      I('titlaw-pd-gd', 20, 342, '<span class="chip purple">EU GDPR: tell the regulator within 72 hours</span>', { w: 380, cls: 'titlaw-chips hidden' }) +
      K.moral('titlaw-pd-moral', 'Purpose, sharing rules, security and a breach plan'),
    steps: [
      { line: pd.at('t', 't2', 'h1', 'pi'), say: '<b>Personal information</b> is information that can identify a living person: Aya’s name with her e-mail is enough.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-rule'); pdW(a, [1, 0, 0, 0]); st(a, 'titlaw-pd-p0', 'on'); st(a, 'titlaw-pd-p1', 'dim');
        pdRule(a, 'The rule', 'Identifies a person?', 'Then the APPI applies, including to small companies.', 'blue');
      }, wait: 3600 },
      { line: pd.at('pu'), say: 'Minato must <b>state the purpose</b> (delivery and offers) and tell Aya or publish it, usually in a privacy policy.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-rule'); pdW(a, [1, 0, 0, 0]); st(a, 'titlaw-pd-p0', ''); st(a, 'titlaw-pd-p1', 'on');
        pdRule(a, 'The rule', 'Say why you collect it', 'Specify the purpose, then notify the person or publish it.', 'blue');
      }, wait: 3600 },
      { line: pd.at('nu'), say: 'Using the data for a <b>new, unrelated purpose</b>, such as selling a profile, needs Aya’s consent first.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-rule'); pdW(a, [1, 0, 0, 0]); st(a, 'titlaw-pd-p0', ''); st(a, 'titlaw-pd-p1', 'warn');
        pdRule(a, 'The rule', 'Stay inside the purpose', 'Going beyond it needs consent.', 'amber');
      }, wait: 3600 },
      { line: pd.at('h2', 'en'), say: 'Handing addresses to a delivery firm to do Minato’s work is <b>entrustment</b>. No consent is needed, but Minato must supervise the firm.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-rule'); pdW(a, [1, 1, 0, 0]); st(a, 'titlaw-pd-p1', '');
        pdRule(a, 'Entrustment (委託)', 'No consent, but supervise', 'A data contract, checks, and limits on reuse.', 'green');
      }, wait: 3800 },
      { line: pd.at('tp'), say: 'Giving the list to an ad partner for <b>its own use</b> is third-party provision: in principle Aya must agree first.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-rule'); pdW(a, [1, 1, 1, 0]);
        pdRule(a, 'Third party (第三者提供)', 'Consent first', 'With a few exceptions set by law.', 'amber');
      }, wait: 3800 },
      { line: pd.at('ov'), say: 'Sending data <b>abroad</b> needs consent after telling people about the country’s rules, or a recipient with equivalent safeguards.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule'); pdW(a, [1, 1, 1, 1]);
        pdRule(a, 'Overseas transfer', 'Inform, or ensure safeguards', 'The EU and the UK count as equivalent.', 'purple');
      }, wait: 4000 },
      { line: pd.at('h3', 'sm'), say: 'Minato must keep the data safe with <b>security measures</b>: trained staff, access rules and technical controls.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-sec'); pdW(a, [1, 1, 1, 1]);
        pdRule(a, 'Security (安全管理措置)', 'People, rules, technology', 'Also for the vendors it entrusts.', 'blue');
      }, wait: 3600 },
      { line: pd.at('bk'), say: 'A customer list leaks: <b>1,250 people</b>, above the 1,000-person line. Minato must report to the PPC (個人情報保護委員会) and tell the people affected.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-sec titlaw-pd-br'); pdW(a, [1, 1, 1, 1]); pdBar(a, true);
        st(a, 'titlaw-pd-t0 titlaw-pd-t1 titlaw-pd-t2', 'dim');
        pdRule(a, 'Data breach', 'Report it', 'Also required for sensitive data, risk of money loss, or an attack, even below 1,000.', 'red');
      }, wait: 4200 },
      { line: pd.at('tl'), say: 'The quick report goes in <b>a few days</b> (about 3–5), the full report within 30 days. The EU’s GDPR asks for 72 hours.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-sec titlaw-pd-br titlaw-pd-gd'); pdW(a, [1, 1, 1, 1]); pdBar(a, true);
        st(a, 'titlaw-pd-t0 titlaw-pd-t1 titlaw-pd-t2', 'on');
        pdRule(a, 'Data breach', 'Days, not weeks', 'Have the plan and the contacts ready before it happens.', 'red');
      }, wait: 4000 },
      { line: pd.at('h4', 'tk'), say: 'Follow the data: <b>purpose</b>, sharing rules, security, and a breach plan. Check the PPC’s official guidance for details.', run: function (a) {
        pdPaint(a, 'titlaw-pd-cus titlaw-pd-co titlaw-pd-ven titlaw-pd-par titlaw-pd-abr titlaw-pd-rule titlaw-pd-br titlaw-pd-moral'); pdW(a, [1, 1, 1, 1]); pdBar(a, true);
        st(a, 'titlaw-pd-t0 titlaw-pd-t1 titlaw-pd-t2', '');
        pdRule(a, 'Checklist', '4 questions', 'Why? With whom? How safe? What if it leaks?', 'green');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'oss-licences': {
      facts: [['Permissive', 'MIT, BSD, Apache-2.0: few conditions, mainly keep the notice'], ['Copyleft', 'GPL family: derived works you distribute must use the same licence'],
        ['AGPL', 'Extends copyleft to users who interact over a network'], ['SBOM', 'Software bill of materials: a list of every component and its licence'],
        ['LGPL', 'Weaker copyleft, often used for libraries that can be linked']],
      pitfalls: ['Copying code from a repository with no licence file.', 'Assuming “free” means no duties at all.',
        'Pulling in an AGPL component for a SaaS product without review.'],
      uses: ['Licence scanning in CI before every release.', 'Open source review in M&A due diligence.'],
      interview: [{ q: 'Can we use a GPL library in our SaaS product?', a: 'Running it only on our servers is not distribution, so GPL duties usually do not start. AGPL is different: network users must be offered the source. Check the exact licence and how the code is combined.' }]
    },
    'ukeoi-junin': {
      facts: [['Ukeoi (請負)', 'Contract for a finished result; vendor responsible for nonconformity'], ['Jun-inin (準委任)', 'Contract for work done with due care (善管注意義務)'],
        ['Dispatch (労働者派遣)', 'Client directs the workers; needs a licensed agency'], ['Disguised contracting (偽装請負)', 'A “contract” where the client in fact directs the workers'],
        ['Acceptance (検収)', 'The client’s check that ends delivery under ukeoi']],
      pitfalls: ['Client staff assigning daily tasks to vendor engineers on a jun-inin deal.', 'Using ukeoi for work whose scope is still unclear.',
        'No acceptance deadline, so payment and warranty dates stay vague.'],
      uses: ['Choosing the contract type per phase in a system integration project.', 'Long-term “lab” teams under jun-inin.'],
      interview: [{ q: 'What is the difference between ukeoi and jun-inin?', a: 'Ukeoi pays for a finished result and makes the vendor responsible for defects. Jun-inin pays for work done with due care, with no duty to finish unless agreed. In both, the vendor directs its own staff.' }]
    },
    'personal-data': {
      facts: [['APPI', 'Japan’s Act on the Protection of Personal Information'], ['PPC', 'Personal Information Protection Commission, the regulator'],
        ['Entrustment (委託)', 'Sharing data with a vendor to do your work; you must supervise it'], ['Sensitive data (要配慮個人情報)', 'Such as medical history or criminal record; needs consent to collect'],
        ['EU adequacy', 'Japan and the EU recognise each other’s data protection since 2019']],
      pitfalls: ['Treating a vendor as a third party, or a third party as a vendor.', 'A privacy policy that does not match what the system really does.',
        'No breach playbook, so the first days are lost.'],
      uses: ['Privacy reviews before launching a feature.', 'Data processing clauses in vendor contracts.'],
      interview: [{ q: 'When must a Japanese company report a data breach?', a: 'When it is likely to harm people: for example sensitive data, risk of financial loss, an attack, or more than 1,000 people. A quick report goes to the PPC within days and a full report within 30 days (60 for attacks), and the people affected are told.' }]
    }
  });
})();
