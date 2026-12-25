/* Industry Regulations Overview track: Real world (level 'pro'): a compliance checklist for a new system, a breach
 * response timeline, building for several jurisdictions at once.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below), so the Japanese
 * copy stays aligned. Jumps replay every step in instant mode. Shared stage kit: core.css (rgl-*); this level: rgl4-*.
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

  /* ======================= 1. A Compliance Checklist for a New System ======================= */
  var N1 = notes('compliance-checklist', [
    ['h1', '# A Compliance Checklist for a New System'],
    ['p1', 'Project: KumoCart Rewards, a loyalty app'],
    ['p2', 'for customers in Japan and the EU'],
    ['', ''],
    ['h2', '# 1. Know the data'],
    ['p3', '- Data map: what, whose, where, why'],
    ['', ''],
    ['h3', '# 2. Legal basics'],
    ['p4', '- Purpose and lawful basis per use'],
    ['p5', '- Privacy notice in Japanese and English'],
    ['p6', '- Consent screens for marketing'],
    ['', ''],
    ['h4', '# 3. Operations'],
    ['p7', '- Rights requests, vendor contracts'],
    ['p8', '- A legal route for every transfer'],
    ['', ''],
    ['h5', '# 4. Security and lifecycle'],
    ['p9', '- Controls + test, retention jobs,'],
    ['p10', '  audit logs, breach playbook'],
    ['', ''],
    ['h6', '# 5. High risk? Assess it'],
    ['p11', '- DPIA for profiling or sensitive data'],
    ['', ''],
    ['h7', '# Go / no-go'],
    ['p12', '- Every item has an owner and evidence'],
    ['p13', '- Re-check at every major release']
  ]);
  /* [item, owner] */
  var ITEMS = [['Data map: what, whose, where, why', 'Aiko'], ['Purpose + lawful basis per use', 'Aiko'], ['Privacy notice (JA + EN)', 'Legal'],
    ['Consent screens for marketing', 'Ben'], ['Rights requests: access, delete', 'Sara'], ['Vendor contracts (DPA / 委託)', 'Legal'],
    ['Legal route for every transfer', 'Aiko'], ['Security controls + pen test', 'Mei'], ['Retention schedule + jobs', 'Ben'],
    ['Audit logging', 'Mei'], ['Breach playbook', 'Mei'], ['DPIA: points-based profiling', 'Aiko']];
  var N = ITEMS.length, GAP = 6, DPIA = 11;
  if (N !== 12) throw new Error('compliance-checklist: data');
  var prog = function (a, done) {
    a.text('rgl4-ck-n', done + ' / ' + N); a.css('rgl4-ck-f', 'width', Math.round(done / N * 100) + '%');
    tone(a, 'rgl4-ck-f', done === N ? 'green' : 'blue');
  };
  var tick = function (a, ks) { ks.forEach(function (k) { mark(a, 'rgl4-ck-ls', k, 'green', '✓'); }); };
  S.push({
    level: 'pro', id: 'compliance-checklist', title: 'A Compliance Checklist for a New System', pillar: 'Launch', file: 'compliance-checklist.md',
    tag: 'Turn the rules into a <b>checklist with owners and evidence</b>, find the gaps early, and decide go or no-go.',
    code: N1.code,
    html:
      list('rgl4-ck-ls', 18, 14, 470, 'KumoCart Rewards · launch checklist', ITEMS.map(function (it) { return ['□', it[0], it[1], 'gray']; }), 'gray rgl4-ck') +
      I('rgl4-ck-pg', 510, 14, '<div class="hd">ready for launch</div><div class="rgl4-big" id="rgl4-ck-n">0 / ' + N + '</div>' +
        '<div class="rgl-track"><i class="rgl-fill blue" id="rgl4-ck-f"></i></div>', { w: 272, cls: 'card gray hidden' }) +
      I('rgl4-ck-gap', 510, 136, '', { w: 272, cls: 'rgl-tag red hidden' }) +
      I('rgl4-ck-dp', 510, 136, '<div class="hd">DPIA finding</div><div class="rgl-note">Birth date is not needed for points. <b>Drop it</b>: less data, less risk.</div>', { w: 272, cls: 'card amber hidden' }) +
      I('rgl4-ck-go', 510, 250, '<div class="hd">go / no-go</div><div class="rgl-note">All 12 items have an owner and evidence. <b>Go</b>, and re-check at every major release.</div>', { w: 272, cls: 'card green hidden' }) +
      moral('rgl4-ck-moral', 'Owners, evidence, no open gaps: then launch'),
    steps: [
      { line: N1.at('h1', 'p1', 'p2'), say: 'KumoCart is launching <b>Rewards</b>, a loyalty app for Japan and the EU. Aiko, the privacy lead, turns the rules into a <b>checklist</b>.', run: function (a) {
        rows(a, 'rgl4-ck-ls', range(N)); a.show('rgl4-ck-pg'); prog(a, 0);
      }, wait: 3800 },
      { line: N1.at('h2', 'p3'), say: 'Item one is always the <b>data map</b>: what data, whose, where it lives and why. Every other item depends on it.', run: function (a) {
        tick(a, [0]); prog(a, 1);
      }, wait: 3600 },
      { line: N1.at('h3', 'p4', 'p5', 'p6'), say: 'Legal basics: a <b>purpose and basis</b> for each use, a notice in Japanese and English, and consent screens for marketing.', run: function (a) {
        tick(a, [1, 2, 3]); prog(a, 4);
      }, wait: 3800 },
      { line: N1.at('h4', 'p7'), say: 'Operations: a process for <b>rights requests</b>, and contracts with every vendor that touches the data.', run: function (a) {
        tick(a, [4, 5]); prog(a, 6);
      }, wait: 3600 },
      { line: N1.at('p8'), say: 'A <b>gap</b>: the app sends events to a US analytics tool with no legal route for EU or Japanese data. Item ' + (GAP + 1) + ' stays red.', run: function (a) {
        mark(a, 'rgl4-ck-ls', GAP, 'red', '✗'); a.add('rgl4-ck-ls-r' + GAP, 'rgl-hot');
        a.text('rgl4-ck-gap', '✗ gap: US analytics, no transfer route'); a.show('rgl4-ck-gap');
      }, wait: 4000 },
      { line: N1.at('h5', 'p9', 'p10'), say: 'Security and lifecycle: controls with a pen test, <b>retention jobs</b>, audit logs and a breach playbook. Mei and Ben close four items.', run: function (a) {
        tick(a, [7, 8, 9, 10]); prog(a, 10);
      }, wait: 3800 },
      { line: N1.at('h6', 'p11'), say: 'Points based on shopping habits is <b>profiling</b>, so Aiko runs a <b>DPIA</b>. Finding: birth date is not needed. Drop it.', run: function (a) {
        a.hide('rgl4-ck-gap'); a.show('rgl4-ck-dp'); tick(a, [DPIA]); prog(a, 11);
      }, wait: 4000 },
      { line: N1.at('p8'), say: fmt('The gap closes: the US tool now gets only <b>aggregate counts</b>, no personal data. All {n} items are done.', N), run: function (a) {
        a.rm('rgl4-ck-ls-r' + GAP, 'rgl-hot'); tick(a, [GAP]); prog(a, N);
      }, wait: 3600 },
      { line: N1.at('h7', 'p12', 'p13'), say: '<b>Go</b>. Every item has an owner and evidence, and the list is re-checked at every major release.', run: function (a) {
        a.show('rgl4-ck-go rgl4-ck-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. A Breach Response Timeline ======================= */
  var N2 = notes('breach-timeline', [
    ['h1', '# A Breach Response Timeline'],
    ['p1', 'A storage bucket with a customer export'],
    ['p2', 'was public. The clocks start when you know.'],
    ['', ''],
    ['h2', '# Contain'],
    ['p3', '- Close access, rotate keys'],
    ['p4', '- Keep evidence: never wipe the logs'],
    ['', ''],
    ['h3', '# Assess'],
    ['p5', '- What data, how many people, which countries'],
    ['', ''],
    ['h4', '# Notify regulators'],
    ['p6', '- GDPR: authority within 72 hours'],
    ['p7', '- APPI: PPC quick report in days'],
    ['', ''],
    ['h5', '# Tell the people'],
    ['p8', '- What happened, what data, what to do'],
    ['', ''],
    ['h6', '# Close and learn'],
    ['p9', '- APPI final report within 30 days'],
    ['p10', '- Blameless review, fix the root cause'],
    ['', ''],
    ['h7', '# Other clocks'],
    ['p11', '- HIPAA: people within 60 days'],
    ['p12', '- Card data: your acquirer, at once']
  ]);
  var EU = 300, JP = 940, TOT = EU + JP;
  var H = { found: 0, contain: 2, scope: 20, gdpr: 60, limit: 72 };
  var D = { quick: 3, people: 6, review: 14, final: 30 };
  if (TOT !== 1240 || !(TOT > 1000) || !(H.gdpr < H.limit) || !(D.quick < D.final)) throw new Error('breach-timeline: data');
  var cm = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* hours use a square-root scale so the first hours are readable (not to scale) */
  var hp = function (h) { return (Math.sqrt(h / H.limit) * 100).toFixed(1) + '%'; };
  var dp = function (d) { return (d / D.final * 100) + '%'; };
  var mk = function (id, left, t, b, small, extra) {
    return '<div class="rgl-mk ' + (extra || '') + ' ' + t + ' rgl-off" id="' + id + '" style="left:' + left + '"><b>' + b + '</b><small>' + small + '</small></div>';
  };
  S.push({
    level: 'pro', id: 'breach-timeline', title: 'A Breach Response Timeline', pillar: 'Incident', file: 'breach-timeline.md',
    tag: 'Contain, assess, notify, learn: <b>each law has its own clock</b>, and they all start when you become aware.',
    code: N2.code,
    html:
      I('rgl4-bt-h', 18, 14, '<div class="hd">first 72 hours (not to scale)</div><div class="rgl-axis">' +
        mk('rgl4-bt-h0', hp(H.found), 'red', fmt('hour {n}', H.found), 'found') +
        mk('rgl4-bt-h1', hp(H.contain), 'amber', fmt('hour {n}', H.contain), 'contained') +
        mk('rgl4-bt-h2', hp(H.scope), 'blue', fmt('hour {n}', H.scope), 'scope known') +
        mk('rgl4-bt-h3', hp(H.gdpr), 'green', fmt('hour {n}', H.gdpr), 'EU authority told') +
        '<div class="rgl-mk rgl-mk-r red" style="left:100%"><b>72 h</b></div></div>', { w: 764, cls: 'card gray hidden' }) +
      I('rgl4-bt-d', 18, 132, '<div class="hd">next 30 days</div><div class="rgl-axis">' +
        mk('rgl4-bt-d0', dp(D.quick), 'green', fmt('day {n}', D.quick), 'PPC quick report', 'rgl-mk-r') +
        mk('rgl4-bt-d1', dp(D.people), 'purple', fmt('day {n}', D.people), 'customers told', 'rgl-mk-l') +
        mk('rgl4-bt-d2', dp(D.review), 'blue', fmt('day {n}', D.review), 'review done') +
        mk('rgl4-bt-d3', dp(D.final), 'green', fmt('day {n}', D.final), 'PPC final report', 'rgl-mk-r') + '</div>', { w: 764, cls: 'card gray hidden' }) +
      list('rgl4-bt-fx', 18, 252, 370, 'what we know', [['∑', cm(TOT) + ' customers: EU ' + EU + ', Japan ' + JP, '', 'blue'],
        ['#', 'Name, email, order history', '', 'blue'], ['✓', 'No card data: PayRiver tokens only', '', 'green']], 'gray') +
      list('rgl4-bt-rv', 410, 252, 372, 'root cause and fix', [['!', 'Bucket made public for a one-off export', '', 'red'], ['✓', 'Guardrail: public buckets blocked by policy', '', 'green']], 'gray') +
      tag('rgl4-bt-ot', 410, 262, 'HIPAA: ≤ 60 days · card data: acquirer at once', 'amber') +
      moral('rgl4-bt-moral', 'Contain fast, know the facts, meet every clock'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2'), say: 'Monday 09:00 JST: an alert. A storage bucket holding a customer export is <b>public</b>. KumoCart is now aware, so the clocks start.', run: function (a) {
        a.show('rgl4-bt-h'); a.rm('rgl4-bt-h0', 'rgl-off');
      }, wait: 3800 },
      { line: N2.at('h2', 'p3', 'p4'), say: 'Hour ' + H.contain + ': <b>contained</b>. Access is closed and keys rotated, but the access logs are kept as evidence.', run: function (a) {
        a.rm('rgl4-bt-h1', 'rgl-off');
      }, wait: 3600 },
      { line: N2.at('h3', 'p5'), say: 'Hour ' + H.scope + ': scope known. <b>' + cm(TOT) + ' customers</b> (EU ' + EU + ', Japan ' + JP + '), names, emails and orders. No card data.', run: function (a) {
        a.rm('rgl4-bt-h2', 'rgl-off'); rows(a, 'rgl4-bt-fx', [0, 1, 2]);
      }, wait: 4000 },
      { line: N2.at('h4', 'p6'), say: fmt('GDPR: tell the EU authority without undue delay, within <b>72 hours</b> where feasible. KumoCart reports at hour {n}.', H.gdpr), run: function (a) {
        a.rm('rgl4-bt-h3', 'rgl-off'); a.flash('rgl4-bt-h3');
      }, wait: 3800 },
      { line: N2.at('p7'), say: fmt('APPI: more than 1,000 people, so a <b>quick report</b> to the PPC. KumoCart files it on day {n}.', D.quick), run: function (a) {
        a.show('rgl4-bt-d'); a.rm('rgl4-bt-d0', 'rgl-off');
      }, wait: 3800 },
      { line: N2.at('h5', 'p8'), say: 'Day ' + D.people + ': every affected customer gets a plain message: <b>what happened</b>, what data, what to watch for, and who to contact.', run: function (a) {
        a.rm('rgl4-bt-d1', 'rgl-off');
      }, wait: 3800 },
      { line: N2.at('h6', 'p10'), say: 'Day ' + D.review + ': a <b>blameless review</b>. Root cause: a bucket made public for a one-off export. Fix: a policy that blocks public buckets.', run: function (a) {
        a.rm('rgl4-bt-d2', 'rgl-off'); rows(a, 'rgl4-bt-rv', [0, 1]);
      }, wait: 4000 },
      { line: N2.at('p9'), say: 'Day ' + D.final + ': the <b>final report</b> to the PPC, with the cause and the fix.', run: function (a) {
        a.rm('rgl4-bt-d3', 'rgl-off');
      }, wait: 3400 },
      { line: N2.at('h7', 'p11', 'p12'), say: 'Other data, other clocks: HIPAA gives people <b>60 days</b> at most; for card data, tell your <b>acquirer</b> at once.', run: function (a) {
        a.hide('rgl4-bt-rv'); a.show('rgl4-bt-ot');
      }, wait: 3800 },
      { say: 'Contain fast, know the facts, <b>meet every clock</b>.', run: function (a) {
        a.show('rgl4-bt-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Building for Multiple Jurisdictions ======================= */
  var N3 = notes('multi-jurisdiction', [
    ['h1', '# Building for Multiple Jurisdictions'],
    ['p1', 'Japan, the EU, and now California'],
    ['p2', 'Three sets of rules, one product'],
    ['', ''],
    ['h2', '# One strict baseline for all'],
    ['p3', '- Data map, encryption, least access'],
    ['p4', '- Retention jobs, rights portal, playbook'],
    ['', ''],
    ['h3', '# Then local deltas'],
    ['p5', '- Japan: published purpose, PPC reports'],
    ['p6', '- EU: basis per purpose, 72-hour clock'],
    ['p7', '- California: opt out of sale or sharing'],
    ['', ''],
    ['h4', '# Rules as data, not code forks'],
    ['p8', '  jp: purpose_notice, ppc_report'],
    ['p9', '  eu: basis_per_use, breach_72h'],
    ['p10', '  ca: opt_out_link, answer_45_days'],
    ['', ''],
    ['h5', '# Simplify where it is cheap'],
    ['p11', '- One internal 72-hour clock for all'],
    ['', ''],
    ['h6', '# Keep it current'],
    ['p12', '- An owner per region, yearly review'],
    ['p13', '- Legal signs off each change']
  ]);
  var REGS = [
    ['rgl4-mj-jp', 'Japan · APPI', 'purple', [['Publish the purpose of use'], ['Consent before third-party provision'], ['PPC report for set breaches']]],
    ['rgl4-mj-eu', 'EU · GDPR', 'blue', [['Lawful basis per purpose'], ['Authority within 72 hours'], ['Legal route for transfers']]],
    ['rgl4-mj-ca', 'California · CCPA', 'amber', [['“Do Not Sell or Share” link'], ['Know, delete, correct'], ['Answer within 45 days']]]
  ];
  var BASE = ['data map', 'encryption', 'least access', 'retention jobs', 'rights portal', 'breach playbook'];
  var CA_DAYS = 45, CLOCK = 72;
  if (REGS.length !== 3 || BASE.length !== 6 || CA_DAYS !== 45 || CLOCK !== 72) throw new Error('multi-jurisdiction: data');
  S.push({
    level: 'pro', id: 'multi-jurisdiction', title: 'Building for Multiple Jurisdictions', pillar: 'Global', file: 'multi-jurisdiction.md',
    tag: 'One <b>strict baseline</b> for everyone, plus <b>local deltas as configuration</b>: not a separate product per country.',
    code: N3.code,
    html:
      REGS.map(function (r, k) { return list(r[0], 18 + k * 262, 14, 240, r[1], r[3].map(function (d) { return ['+', d[0], '', r[2]]; }), r[2] + ' rgl4-col'); }).join('') +
      I('rgl4-mj-base', 18, 196, '<div class="hd">common baseline: every region</div><div class="rgl4-chips">' +
        BASE.map(function (b) { return '<span>✓ ' + b + '</span>'; }).join('') + '</div>', { w: 764, cls: 'card green hidden' }) +
      svg(wire('rgl4-mj-w', 'M 160 326 L 206 326')) +
      node('rgl4-mj-u', 18, 286, 140, '🧑', 'New user', 'from Berlin', 'gray') +
      I('rgl4-mj-cfg', 210, 290, '<div class="hd">region rules (config)</div><div class="rgl-note" id="rgl4-mj-cv">region: ?</div>', { w: 230, cls: 'card blue hidden' }) +
      tag('rgl4-mj-clk', 470, 298, 'one internal clock: ' + CLOCK + ' h for every region', 'green') +
      tag('rgl4-mj-own', 470, 340, 'owner per region · yearly review', 'purple') +
      moral('rgl4-mj-moral', 'Strict baseline for all, local rules as config'),
    steps: [
      { line: N3.at('h1', 'p1', 'p2'), say: 'KumoCart already serves Japan and the EU, and now <b>California</b>. Three sets of rules, one product.', run: function (a) {
        REGS.forEach(function (r) { a.show(r[0]); });
      }, wait: 3600 },
      { line: N3.at('h2', 'p3', 'p4'), say: 'Most good practice is the same everywhere, so KumoCart builds one <b>strict baseline</b> for all users.', run: function (a) {
        a.show('rgl4-mj-base');
      }, wait: 3800 },
      { line: N3.at('h3', 'p5'), say: 'Then <b>local deltas</b>. Japan: a published purpose of use, consent before third-party provision, PPC reports.', run: function (a) {
        rows(a, 'rgl4-mj-jp', [0, 1, 2]);
      }, wait: 3800 },
      { line: N3.at('p6'), say: 'EU: a lawful basis for each purpose, the <b>72-hour</b> breach clock, and a legal route for every transfer.', run: function (a) {
        rows(a, 'rgl4-mj-eu', [0, 1, 2]);
      }, wait: 3800 },
      { line: N3.at('p7'), say: 'California: a “Do Not Sell or Share” link, rights to know, delete and correct, and answers within <b>' + CA_DAYS + ' days</b>.', run: function (a) {
        rows(a, 'rgl4-mj-ca', [0, 1, 2]);
      }, wait: 4000 },
      { line: N3.at('h4', 'p8', 'p9', 'p10'), say: 'The deltas live as <b>data</b>, not code forks. A new user from Berlin gets the EU rules from one table.', run: function (a) {
        a.show('rgl4-mj-u rgl4-mj-cfg'); a.draw('rgl4-mj-w'); a.send('rgl4-mj-u', 'rgl4-mj-cfg', 'eu');
        a.later(600, function () { a.set('rgl4-mj-cv', 'region: <b>eu</b> → basis_per_use, breach_72h'); a.add('rgl4-mj-eu', 'glow'); });
      }, wait: 4000 },
      { line: N3.at('h5', 'p11'), say: 'Simplify where it is cheap: one internal <b>' + CLOCK + '-hour</b> incident clock for every region, so nobody checks which law first.', run: function (a) {
        a.rm('rgl4-mj-eu', 'glow'); a.show('rgl4-mj-clk');
      }, wait: 3800 },
      { line: N3.at('h6', 'p12', 'p13'), say: 'Laws change. Each region has an <b>owner</b>, a yearly review, and legal signs off every change to the table.', run: function (a) {
        a.show('rgl4-mj-own');
      }, wait: 3600 },
      { say: 'Strict baseline for all, <b>local rules as config</b>.', run: function (a) {
        a.show('rgl4-mj-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'compliance-checklist': {
      facts: [
        ['Data map', 'Inventory of personal data: what, whose, where stored, why, who receives it, how long'],
        ['DPIA', 'GDPR impact assessment required before high-risk processing, such as large-scale profiling'],
        ['Evidence', 'A link to the proof for each item: a contract, a screenshot, a test report, a job log'],
        ['Owner', 'One named person per item, not a team'],
        ['Go / no-go', 'A dated decision by the accountable people, with any accepted risks written down']
      ],
      pitfalls: [
        'Ticking items without evidence, so nobody can prove them later.',
        'Running the checklist once at launch and never again.',
        'Forgetting SDKs and analytics tags that send data to third parties.'
      ],
      uses: [
        'A launch gate in the release process for any feature touching personal data.',
        'Answering a client’s vendor assessment with ready evidence.',
        'Japan + EU launches: one checklist with both APPI and GDPR items.'
      ],
      interview: [
        { q: 'What is the first item on a privacy checklist, and why?', a: 'The data map. You cannot pick lawful bases, write notices, handle rights or plan transfers until you know what data you hold, where it is and why.' },
        { q: 'You find a gap a week before launch. What do you do?', a: 'Make it visible, find the smallest real fix (e.g. send only aggregates), or delay that part of the launch. Write down any risk the business accepts, and who accepted it.' }
      ]
    },
    'breach-timeline': {
      facts: [
        ['Awareness', 'GDPR’s 72 hours run from when the controller becomes aware of the breach'],
        ['GDPR', 'Authority: without undue delay, within 72 hours where feasible; people: without undue delay if high risk'],
        ['APPI', 'Reportable breaches: a quick report to the PPC promptly, a final report within 30 days (60 for wrongful-purpose cases), and notice to people'],
        ['HIPAA', 'People no later than 60 days after discovery; 500+ in a state: media and HHS too'],
        ['Card data', 'Follow your acquirer and card brand rules: usually tell them at once'],
        ['Evidence', 'Preserve logs and snapshots before cleaning up']
      ],
      pitfalls: [
        'Waiting for every fact before notifying: reports can be made in phases.',
        'Wiping the affected system and losing the evidence.',
        'Vague customer messages that do not say what data or what to do.'
      ],
      uses: [
        'A playbook with a clock table per law and pre-drafted messages.',
        'Tabletop exercises twice a year with legal, PR, support and engineering.',
        'Guardrails (policy as code) that block the root cause class, not just this case.'
      ],
      interview: [
        { q: 'When does the GDPR 72-hour clock start?', a: 'When the controller becomes aware of a personal data breach, meaning it has a reasonable degree of certainty that one happened, not when the investigation ends.' },
        { q: 'What goes in a breach notice to customers?', a: 'What happened, what data was involved, what you are doing, what they should do (e.g. watch for phishing), and how to contact you, in plain language.' }
      ]
    },
    'multi-jurisdiction': {
      facts: [
        ['Baseline + deltas', 'One strict common standard, plus small region-specific additions'],
        ['Rules as data', 'Region behaviour (notices, consent, deadlines) in a config table, not separate code'],
        ['CCPA / CPRA', 'California law: rights to know, delete, correct; opt out of sale or sharing; answer within 45 days (extendable)'],
        ['APPI', 'Published purpose of use, consent for third-party provision, PPC breach reports'],
        ['GDPR', 'Lawful basis per purpose, 72-hour authority notice, transfer routes']
      ],
      pitfalls: [
        'Copying the code per country, so fixes land in one region and not the others.',
        'Deciding the region from the server location instead of the user.',
        'Assuming one law’s compliance covers another: they overlap but differ.'
      ],
      uses: [
        'A region rules table read by sign-up, consent, rights and incident tools.',
        'A yearly regulatory review with a named owner per region.',
        'Launch checklists generated from the regions a feature will reach.'
      ],
      interview: [
        { q: 'How would you design for GDPR, APPI and CCPA at once?', a: 'Build a strict baseline for everyone (data map, security, retention, rights portal, incident playbook), then add local deltas as configuration, with an owner per region and legal review of changes.' },
        { q: 'Why use one internal incident clock?', a: 'A single short internal deadline (such as 72 hours) means the team never has to check which law applies before acting, and it meets the strictest common case.' }
      ]
    }
  });
})();
