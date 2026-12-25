/* Government & Public Services track: Advanced lessons (level 'adv'):
 * privacy and security rules for public data, buying better (evaluation, lots, lock-in), and AI in government.
 * Uses the window.TGOV toolkit from core.js. Every step paints its full end state; all numbers come from
 * the fixed data below, with checks that throw if they drift. Facts about Japan are stated as of 2026.
 * People, places, companies and figures are fictional examples (Hoshizora City, Kawasemi Systems).
 * CSS: advanced.css (prefix tgov-). */
(function () {
  'use strict';
  var K = window.TGOV;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, hd = K.hd, li = K.li, node = K.node, tag = K.tag, cap = K.cap;
  var S = [];

  /* ======================= 7. Privacy and security rules for public data ======================= */
  var N7 = K.notes('gov-privacy-security', [
    ['h', '# Privacy and security for public data'],
    ['why', 'Residents cannot opt out: trust is the licence'],
    ['', ''],
    ['h2', '# The rules (as of 2026)'],
    ['appi', 'APPI: one national personal information law'],
    ['local', 'Since April 2023 it covers local governments too'],
    ['gate', 'Each use: legal basis, purpose, minimum data'],
    ['mn', 'My Number files: stricter rules, risk assessment'],
    ['', ''],
    ['h3', '# Security'],
    ['layers', 'Three-layer network separation in municipalities'],
    ['ismap', 'ISMAP: cloud services audited for government'],
    ['log', 'Least access, access logs, regular audits'],
    ['', ''],
    ['h4', '# Typical incidents'],
    ['inc', 'Wrong recipients, open shares, lost media'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '個人情報保護法 · APPI'],
    ['j2', '特定個人情報保護評価 · My Number risk assessment'],
    ['j3', '三層の対策 · three-layer separation']
  ]);
  /* Hoshizora City (fictional): one data request, and one year of incidents [type, count, tone] */
  var ASK7 = 11, NEED7 = 3;
  var INC7 = [['Wrong recipient (mail, email)', 6, 'red'], ['Shared folder left open', 3, 'amber'], ['Lost USB or papers', 2, 'purple'], ['Staff snooping', 1, 'blue']];
  var INCT7 = K.sum(INC7.map(function (r) { return r[1]; }));
  var WRONGP7 = Math.round(100 * INC7[0][1] / INCT7);
  K.check(INCT7 === 12 && WRONGP7 === 50 && ASK7 - NEED7 === 8, 'gov-privacy-security');
  var GATES7 = [['Legal basis?', 'which law allows it'], ['Purpose fits?', 'this case only'], ['Minimum data', fm('{0} fields, not {1}', NEED7, ASK7)], ['Logged', 'who, what, when']];
  var GN7 = K.ids('tgov-a1-g', 4), GW7 = K.ids('tgov-a1-gw', 4);
  var OM7 = K.ids('tgov-a1-om', 12), LY7 = K.ids('tgov-a1-l', 3);
  var IL7 = K.ids('tgov-a1-il', 4), IB7 = K.ids('tgov-a1-ib', 4);
  var ALL7 = GN7.concat(OM7, LY7, IL7, IB7, ['tgov-a1-res', 'tgov-a1-city', 'tgov-a1-trust', 'tgov-a1-old', 'tgov-a1-new', 'tgov-a1-one',
    'tgov-a1-off', 'tgov-a1-snoop', 'tgov-a1-ok', 'tgov-a1-blk', 'tgov-a1-side', 'tgov-a1-ppc', 'tgov-a1-clean', 'tgov-a1-ic', 'tgov-a1-moral']);
  var W7 = GW7.concat(['tgov-a1-w0', 'tgov-a1-w1', 'tgov-a1-wl', 'tgov-a1-wl2']);
  var st7 = K.stepper({ all: ALL7, wires: W7, side: 'tgov-a1-side' });
  var IPX7 = 40;
  var gates7 = GN7.concat(['tgov-a1-off']);
  S.push({
    level: 'adv', id: 'gov-privacy-security', title: 'Privacy and Security Rules for Public Data', pillar: 'Regulation', file: 'privacy-security.md',
    tag: 'Residents cannot choose another government, so every use of their data needs a <b>legal basis</b>, a purpose and a record.',
    code: N7.code,
    html: svg(wire('tgov-a1-w0', 'M 242 175 L 556 175', {}) + wire('tgov-a1-w1', 'M 556 215 L 242 215', {}) +
        GW7.map(function (id, k) { return wire(id, 'M ' + (160 + k * 150) + ' 140 L ' + (186 + k * 150) + ' 140', {}); }).join('') +
        wire('tgov-a1-wl', 'M 542 288 L 670 288 L 670 258', {}) + wire('tgov-a1-wl2', 'M 670 224 L 670 193 L 546 193', {})) +
      node('tgov-a1-res', 40, 150, 200, 90, '<b>Residents</b><small>82,000 people</small>', 'blue') +
      node('tgov-a1-city', 560, 150, 200, 90, '<b>Hoshizora City</b><small>holds their records</small>', 'green') +
      tag('tgov-a1-trust', 160, 270, 480, 'No other government to switch to: <b>trust</b> is the licence', 'amber') +
      node('tgov-a1-old', 40, 60, 340, 90, '<b>Before April 2023</b><small>each local body: its own privacy ordinance</small>', 'amber') +
      OM7.map(function (id, k) { return I(id, 52 + (k % 6) * 54, 170 + Math.floor(k / 6) * 44, '', { w: 44, h: 34, cls: 'tgov-mini ' + ['amber', 'purple', 'blue', 'red', 'gray', 'green'][(k * 5) % 6] + ' hidden' }); }).join('') +
      node('tgov-a1-new', 420, 60, 340, 90, '<b>From April 2023</b><small>one national act (APPI) for all</small>', 'green') +
      node('tgov-a1-one', 432, 170, 316, 78, '<b>One rulebook</b><small>nation, prefectures and municipalities</small>', 'green') +
      node('tgov-a1-off', 20, 100, 140, 80, '<b>Welfare officer</b><small>checks a family’s income</small>', 'blue') +
      GATES7.map(function (g, k) { return node('tgov-a1-g' + k, 190 + k * 150, 100, 130, 80, '<b>' + g[0] + '</b><small>' + g[1] + '</small>', 'gray'); }).join('') +
      node('tgov-a1-snoop', 20, 220, 140, 80, '<b>Curious clerk</b><small>looks up a neighbour</small>', 'red') +
      tag('tgov-a1-ok', 190, 214, 580, fm('Allowed: <b>{0} of {1}</b> fields released, the request recorded', NEED7, ASK7), 'green') +
      tag('tgov-a1-blk', 190, 300, 580, 'No case, no basis: <b>blocked</b>, and the access log shows it', 'red') +
      I('tgov-a1-side', 40, 60, '', { w: 400, cls: 'card gray tgov-side hidden' }) +
      tag('tgov-a1-ppc', 40, 340, 720, 'Watchdog: the <b>Personal Information Protection Commission</b> (個人情報保護委員会)', 'purple') +
      LY7.map(function (id, k) {
        var L = [['My Number systems', 'closed network · no internet', 'red'], ['LGWAN layer', 'daily staff work · links between public bodies', 'amber'],
          ['Internet layer', 'email and web · through a prefecture security cloud', 'blue']][k];
        return node(id, 40, 60 + k * 95, 500, 76, '<b>' + L[0] + '</b><small>' + L[1] + '</small>', L[2]);
      }).join('') +
      tag('tgov-a1-clean', 560, 226, 220, 'Files cleaned on the way in', 'amber') +
      cap('tgov-a1-ic', 40, 60, 720, fm('Hoshizora City · personal-data incidents in one year: {0}', INCT7)) +
      INC7.map(function (r, k) {
        return I('tgov-a1-il' + k, 40, 96 + k * 50, r[0], { w: 250, h: 34, cls: 'tgov-blab hidden' }) +
          I('tgov-a1-ib' + k, 300, 96 + k * 50, '<span>' + r[1] + '</span>', { w: r[1] * IPX7, h: 34, cls: 'tgov-bar ' + r[2] + ' hidden' });
      }).join('') +
      K.moral('tgov-a1-moral', 0, 400, 800, 'May we? Must we? Who saw it? Ask all three, every time'),
    steps: [
      st7({ line: N7.at('h', 'why'), say: 'A shop can lose customers who stop trusting it. A city cannot: residents <b>must</b> give it their data. That makes privacy a duty, not a feature.',
        on: 'tgov-a1-res tgov-a1-city tgov-a1-trust', w: 'tgov-a1-w0 tgov-a1-w1', run: function (a) {
          a.send('tgov-a1-res', 'tgov-a1-city', 'data');
          a.later(800, function () { a.send('tgov-a1-city', 'tgov-a1-res', 'services'); });
        } }),
      st7({ line: N7.at('h2', 'appi', 'local'), say: 'Until 2023 each local body had its <b>own privacy ordinance</b>, with different rules. Since April 2023 the national APPI covers them all.',
        on: OM7.concat(['tgov-a1-old', 'tgov-a1-new', 'tgov-a1-one']), run: function (a) { a.flash('tgov-a1-one'); }, wait: 4200 }),
      st7({ line: N7.at('gate'), say: fm('A welfare officer needs a family’s income. The request passes four gates: law, purpose, <b>minimum data</b> ({0} of {1} fields), and a log entry.', NEED7, ASK7),
        on: gates7.concat(['tgov-a1-ok']), w: GW7.slice(0, 3), run: function (a) {
          GN7.forEach(function (id) { K.tone(a, id, 'green'); });
          a.send('tgov-a1-off', 'tgov-a1-g3', 'request');
        }, wait: 4400 }),
      st7({ line: N7.at('gate', 'log'), say: 'A clerk looks up a neighbour out of curiosity. There is no case and no legal basis, so it is <b>blocked</b>, and the access log shows who tried.',
        on: gates7.concat(['tgov-a1-snoop', 'tgov-a1-blk']), w: GW7.slice(0, 3), run: function (a) {
          K.tone(a, 'tgov-a1-g0', 'red'); K.tone(a, 'tgov-a1-g1', 'red'); K.tone(a, 'tgov-a1-g2', 'gray'); K.tone(a, 'tgov-a1-g3', 'amber');
          a.send('tgov-a1-snoop', 'tgov-a1-g0', 'lookup', 'tgov-pk-bad');
        }, wait: 4200 }),
      st7({ line: N7.at('mn'), say: 'Files that hold <b>My Number</b> carry stricter rules. Before keeping one, a public body assesses the privacy risk and publishes the assessment.',
        on: ['tgov-a1-ppc'], side: ['Before keeping My Number data', 'List the files and who may see them', 'Rate the privacy risks', 'Write down the safeguards', 'Publish the assessment'], wait: 4200 }),
      st7({ line: N7.at('h3', 'layers'), say: 'Municipal networks are split into <b>three layers</b>. My Number systems are closed; staff work on LGWAN; internet use goes through a prefecture security cloud.',
        on: LY7.concat(['tgov-a1-clean']), w: 'tgov-a1-wl tgov-a1-wl2', run: function (a) {
          K.tone(a, 'tgov-a1-l0', 'red'); a.flash('tgov-a1-l0');
        }, wait: 4400 }),
      st7({ line: N7.at('ismap'), say: 'Before a ministry buys a cloud service, it checks the <b>ISMAP</b> list of services whose security controls were audited. The Government Cloud uses listed services.',
        side: ['ISMAP (since 2020)', 'Security controls audited', 'Listed services are the default choice', 'Still your job: settings and access', 'Shared responsibility stays'], wait: 4200 }),
      st7({ line: N7.at('h4', 'inc'), say: fm('Most incidents are not hackers. At Hoshizora City, <b>{0}%</b> were letters or emails sent to the wrong person. Checks at the sending step matter most.', WRONGP7),
        on: IL7.concat(IB7, ['tgov-a1-ic']), run: function (a) { a.flash('tgov-a1-ib0'); }, wait: 4200 }),
      st7({ line: N7.at('h5', 'j1', 'j2', 'j3'), say: 'Before any use of resident data ask three things: <b>may we</b> (law), <b>must we</b> (minimum), and <b>who saw it</b> (log).',
        on: ['tgov-a1-moral'], side: ['Three questions', 'May we? Legal basis and purpose', 'Must we? The minimum data only', 'Who saw it? Logs and audits'] })
    ]
  });

  /* ======================= 8. Buying better: evaluation, lots and lock-in ======================= */
  var N8 = K.notes('gov-procurement-reform', [
    ['h', '# Buying better: from lowest price to best value'],
    ['risk', 'Two big risks: failed big-bang projects and lock-in'],
    ['', ''],
    ['h2', '# Comprehensive evaluation'],
    ['score', 'Score = technical points + price points'],
    ['price', 'Price points: the cheapest bid gets full marks'],
    ['tech', 'Technical points: plan, team, security, support'],
    ['', ''],
    ['h3', '# Cut the lock-in'],
    ['lots', 'Split one big contract into smaller lots'],
    ['data', 'Data in a standard format, owned by the buyer'],
    ['exit', 'Exit plan and handover duties in the contract'],
    ['', ''],
    ['h4', '# Deliver in small steps'],
    ['agile', 'Discovery first, then short releases with users'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '総合評価落札方式 · comprehensive evaluation'],
    ['j2', '分割調達 · split procurement'],
    ['j3', 'ベンダーロックイン · vendor lock-in']
  ]);
  /* Hoshizora City (fictional): a past big-bang project (¥M), and three bids for a new benefits system:
   * [vendor, price ¥M, technical points of 60]. Price points (max 40) = 40 × lowest price ÷ this price. */
  var PLAN8 = 600, ACT8 = 840;
  var OVER8 = Math.round(100 * (ACT8 - PLAN8) / PLAN8);
  var BID8 = [['Vendor A', 150, 30], ['Vendor B', 170, 52], ['Vendor C', 160, 41]];
  var LOW8 = Math.min.apply(null, BID8.map(function (b) { return b[1]; }));
  var PP8 = BID8.map(function (b) { return Math.round(400 * LOW8 / b[1]) / 10; });
  var TOT8 = BID8.map(function (b, k) { return Math.round(10 * (b[2] + PP8[k])) / 10; });
  var WIN8 = TOT8.indexOf(Math.max.apply(null, TOT8));
  var LOTS8 = [['Online portal', 3], ['Case system', 4], ['Data platform', 3], ['Operations', 3]];
  var LAVG8 = K.sum(LOTS8.map(function (l) { return l[1]; })) / LOTS8.length;
  K.check(OVER8 === 40 && LOW8 === 150 && PP8.join() === '40,35.3,37.5' && TOT8.join() === '70,87.3,78.5' && WIN8 === 1 && LAVG8 === 3.25, 'gov-procurement-reform');
  var BL8 = K.ids('tgov-a2-bl', 3), PB8 = K.ids('tgov-a2-pb', 3), PS8 = K.ids('tgov-a2-ps', 3), TS8 = K.ids('tgov-a2-ts', 3), TT8 = K.ids('tgov-a2-tt', 3);
  var LN8 = K.ids('tgov-a2-lot', 4), RL8 = K.ids('tgov-a2-r', 5);
  var ALL8 = BL8.concat(PB8, PS8, TS8, TT8, LN8, RL8, ['tgov-a2-pc', 'tgov-a2-pl', 'tgov-a2-al', 'tgov-a2-pbar', 'tgov-a2-abar', 'tgov-a2-big', 'tgov-a2-form',
    'tgov-a2-one', 'tgov-a2-va', 'tgov-a2-vb', 'tgov-a2-data', 'tgov-a2-side', 'tgov-a2-users', 'tgov-a2-moral']);
  var W8 = ['tgov-a2-wa', 'tgov-a2-wb'];
  var st8 = K.stepper({ all: ALL8, wires: W8, side: 'tgov-a2-side' });
  var BX8 = 170, PTX8 = 4, BY8 = function (k) { return 96 + k * 64; };
  var bids8 = BL8.concat(['tgov-a2-form']);
  /* place the price-points segment: after the technical segment (withTech) or at the start */
  var pts8 = function (a, withTech) {
    BID8.forEach(function (b, k) { a.move('tgov-a2-ps' + k, BX8 + (withTech ? b[2] * PTX8 : 0), BY8(k)); });
  };
  var REL8 = [['Discovery', '3 months', 'purple'], ['Alpha', 'test with 20 users', 'blue'], ['Release 1', 'apply online', 'green'], ['Release 2', 'status tracking', 'green'], ['Release 3', 'staff case view', 'green']];
  S.push({
    level: 'adv', id: 'gov-procurement-reform', title: 'Buying Better: Evaluation, Lots and Lock-in', pillar: 'Risk', file: 'buying-better.md',
    tag: 'Lowest price is not best value. Score <b>quality and price</b>, buy in smaller lots, and own your data so you can change vendor.',
    code: N8.code,
    html: svg(wire('tgov-a2-wa', 'M 250 245 L 296 245', {}) + wire('tgov-a2-wb', 'M 504 245 L 556 245', {})) +
      cap('tgov-a2-pc', 40, 60, 720, 'Hoshizora City · old tax project, one big contract · ¥M') +
      I('tgov-a2-pl', 40, 100, 'Planned', { w: 120, h: 40, cls: 'tgov-blab hidden' }) +
      I('tgov-a2-pbar', BX8, 100, '<span>' + PLAN8 + '</span>', { w: PLAN8 / 2, h: 40, cls: 'tgov-bar gray hidden' }) +
      I('tgov-a2-al', 40, 156, 'Actual', { w: 120, h: 40, cls: 'tgov-blab hidden' }) +
      I('tgov-a2-abar', BX8, 156, '<span>' + fm('{0} · +{1}%', ACT8, OVER8) + '</span>', { w: ACT8 / 2, h: 40, cls: 'tgov-bar red hidden' }) +
      tag('tgov-a2-big', 40, 230, 720, 'Four years, one vendor, launched a year late: the classic <b>big-bang</b> failure', 'red') +
      cap('tgov-a2-form', 40, 60, 720, 'Score = technical (max 60) + price (max 40)') +
      BID8.map(function (b, k) {
        return I('tgov-a2-bl' + k, 40, BY8(k), b[0], { w: 120, h: 40, cls: 'tgov-blab hidden' }) +
          I('tgov-a2-pb' + k, BX8, BY8(k), '<span>' + fm('¥{0}M', b[1]) + '</span>', { w: b[1] * 2, h: 40, cls: 'tgov-bar gray hidden' }) +
          I('tgov-a2-ts' + k, BX8, BY8(k), '<span>' + fm('tech {0}', b[2]) + '</span>', { w: b[2] * PTX8, h: 40, cls: 'tgov-seg blue hidden' }) +
          I('tgov-a2-ps' + k, BX8, BY8(k), '<span>' + fm('price {0}', PP8[k]) + '</span>', { w: PP8[k] * PTX8, h: 40, cls: 'tgov-seg amber hidden' }) +
          I('tgov-a2-tt' + k, 560, BY8(k), '<span>' + fm('{0} pts', TOT8[k]) + '</span>', { w: 120, h: 40, cls: 'tgov-cell gray hidden' });
      }).join('') +
      node('tgov-a2-one', 40, 60, 720, 80, '<b>One contract</b><small>portal + case system + data platform + operations · 1 bidder</small>', 'red') +
      LOTS8.map(function (l, k) { return node('tgov-a2-lot' + k, 40 + k * 186, 180, 162, 80, '<b>' + l[0] + '</b><small>' + fm('{0} bidders', l[1]) + '</small>', 'green'); }).join('') +
      node('tgov-a2-va', 40, 200, 210, 90, '<b>Vendor A</b><small>contract ends</small>', 'gray') +
      node('tgov-a2-data', 300, 200, 200, 90, '<b>City’s data</b><small>standard format, city-owned</small>', 'green') +
      node('tgov-a2-vb', 560, 200, 200, 90, '<b>Vendor B</b><small>takes over in weeks</small>', 'blue') +
      I('tgov-a2-side', 40, 60, '', { w: 400, cls: 'card gray tgov-side hidden' }) +
      REL8.map(function (r, k) { return node('tgov-a2-r' + k, 40 + k * 146, 120, 136, 80, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', r[2]); }).join('') +
      tag('tgov-a2-users', 40, 240, 720, 'Real users test every release; the budget can stop or extend after each one', 'green') +
      K.moral('tgov-a2-moral', 0, 400, 800, 'Score value, buy small, own the data, plan the exit'),
    steps: [
      st8({ line: N8.at('h', 'risk'), say: fm('Hoshizora City’s last tax project was one big contract: planned at {0}M yen, it cost <b>{1}M (+{2}%)</b> and launched a year late.', PLAN8, ACT8, OVER8),
        on: 'tgov-a2-pc tgov-a2-pl tgov-a2-al tgov-a2-pbar tgov-a2-abar tgov-a2-big', run: function (a) { a.flash('tgov-a2-abar'); }, wait: 4200 }),
      st8({ line: N8.at('h2', 'score'), say: 'For the new benefits system the city uses <b>comprehensive evaluation</b>: quality and price are both scored. Three vendors bid.',
        on: bids8.concat(PB8), wait: 3800 }),
      st8({ line: N8.at('price'), say: fm('Price points first. The cheapest bid ({0}M yen) gets the full 40; the others get less, in proportion to their price.', LOW8),
        on: bids8.concat(PS8), run: function (a) { pts8(a, false); } }),
      st8({ line: N8.at('tech'), say: fm('Then technical points for the plan, team and security. Vendor B, not the cheapest, wins with <b>{0}</b> points against {1} for the lowest bid.', TOT8[WIN8], TOT8[0]),
        on: bids8.concat(PS8, TS8, TT8), run: function (a) {
          pts8(a, true);
          TT8.forEach(function (id, k) { K.tone(a, id, k === WIN8 ? 'green' : 'gray'); });
        }, wait: 4400 }),
      st8({ line: N8.at('h3', 'lots'), say: fm('Next, <b>split</b> the work. One giant contract drew one bidder; four smaller lots draw {0} bidders each on average, and smaller firms can compete.', LAVG8),
        on: LN8.concat(['tgov-a2-one']), run: function (a) { a.add('tgov-a2-one', 'tgov-x'); }, wait: 4400 }),
      st8({ line: N8.at('data'), say: 'Keep the data in a <b>standard format that the city owns</b>. Then, when a contract ends, another vendor can load it and take over.',
        on: 'tgov-a2-va tgov-a2-data tgov-a2-vb', w: W8, run: function (a) {
          a.add('tgov-a2-va', 'tgov-x');
          a.send('tgov-a2-data', 'tgov-a2-vb', 'export');
        }, wait: 4200 }),
      st8({ line: N8.at('exit'), say: 'Write the <b>exit</b> into the contract from day one: what the vendor must hand over, in what format, and how long it must help.',
        side: ['Exit clauses (契約条項)', 'Full data export, standard format', 'Documents and test cases handed over', 'Help with handover for 3 months', 'Source code rights for custom parts'], wait: 4200 }),
      st8({ line: N8.at('h4', 'agile'), say: 'Finally, deliver in <b>small steps</b>: discovery, an alpha with real users, then short releases. Each release is a point to stop, fix or go on.',
        on: RL8.concat(['tgov-a2-users']), run: function (a) {
          RL8.forEach(function (id, k) { a.later(k * 250, function () { a.flash(id); }); });
        }, wait: 4400 }),
      st8({ line: N8.at('h5', 'j1', 'j2', 'j3'), say: 'Each lever cuts a risk: scoring cuts cheap-but-weak bids, lots and open data cut lock-in, small releases cut big-bang failure.',
        on: ['tgov-a2-moral'], side: ['Lever → risk it cuts', 'Comprehensive evaluation → weak cheap bids', 'Smaller lots → a single bidder', 'Open data and exit → lock-in', 'Small releases → big-bang failure'] })
    ]
  });

  /* ======================= 9. AI in government: use cases and guardrails ======================= */
  var N9 = K.notes('gov-ai-use-cases', [
    ['h', '# AI in government'],
    ['goal', 'Goal: free staff time for the people who need help'],
    ['', ''],
    ['h2', '# Sort use cases by value and risk'],
    ['u1', 'Drafting and summarising internal documents'],
    ['u2', 'Call-centre notes and FAQ search'],
    ['u3', 'Translation for foreign residents'],
    ['', ''],
    ['h3', '# High risk: decisions about people'],
    ['hi', 'Benefits, tax, enforcement: a human decides'],
    ['', ''],
    ['h4', '# Guardrails'],
    ['g1', 'Approved tools only; no resident data in free chatbots'],
    ['g2', 'Human review; check a sample for errors'],
    ['g3', 'Tell residents when AI is used; keep records'],
    ['', ''],
    ['h5', '# Measure the pilot'],
    ['m', 'Hours saved, error rate, resident satisfaction'],
    ['', ''],
    ['h6', '# Japanese terms'],
    ['j1', '生成AI · generative AI'],
    ['j2', '人間による確認 · human review'],
    ['j3', 'ハルシネーション · hallucination (made-up output)']
  ]);
  /* Hoshizora City call centre pilot (fictional): calls per month, wrap-up minutes before / after,
   * and a review of a sample of AI summaries: [error type, count] */
  var CALLS9 = 9000, MIN9 = [6, 2];
  var HRS9 = MIN9.map(function (m) { return CALLS9 * m / 60; });
  var SAVE9 = HRS9[0] - HRS9[1];
  var SAMPLE9 = 300, ERR9 = [['Wrong date or amount', 4], ['Missed a request', 3], ['Made-up detail', 2]], TARGET9 = 5;
  var ERRT9 = K.sum(ERR9.map(function (e) { return e[1]; }));
  var ERRP9 = Math.round(1000 * ERRT9 / SAMPLE9) / 10;
  K.check(HRS9.join() === '900,300' && SAVE9 === 600 && ERRT9 === 9 && ERRP9 === 3 && ERRP9 < TARGET9, 'gov-ai-use-cases');
  var Q9 = K.ids('tgov-a3-q', 4), QC9 = K.ids('tgov-a3-qc', 4);
  var LOW9 = [['Draft meeting notes', 0], ['Summarise calls', 1], ['FAQ search for staff', 2], ['Translate notices', 3]];
  var HIGH9 = [['Decide benefit eligibility', 0], ['Score fraud risk', 1]];
  var UL9 = K.ids('tgov-a3-u', 4), UH9 = K.ids('tgov-a3-h', 2);
  var EL9 = K.ids('tgov-a3-el', 3), EB9 = K.ids('tgov-a3-eb', 3);
  var ALL9 = Q9.concat(QC9, UL9, UH9, EL9, EB9, ['tgov-a3-ax', 'tgov-a3-ay', 'tgov-a3-hc', 'tgov-a3-l0', 'tgov-a3-l1', 'tgov-a3-b0', 'tgov-a3-b1', 'tgov-a3-save',
    'tgov-a3-staff', 'tgov-a3-ai', 'tgov-a3-pub', 'tgov-a3-rev', 'tgov-a3-hum', 'tgov-a3-ec', 'tgov-a3-tgt', 'tgov-a3-side', 'tgov-a3-moral']);
  var W9 = ['tgov-a3-w0', 'tgov-a3-w1', 'tgov-a3-w2'];
  var st9 = K.stepper({ all: ALL9, wires: W9, side: 'tgov-a3-side' });
  var QD9 = [[120, 40, 'High value · low risk', 'green', 170], [420, 40, 'High value · high risk', 'red', 170], [120, 220, 'Low value · low risk', 'gray', 150], [420, 220, 'Low value · high risk', 'amber', 150]];
  var grid9 = Q9.concat(QC9, ['tgov-a3-ax', 'tgov-a3-ay']);
  var EPX9 = 60;
  S.push({
    level: 'adv', id: 'gov-ai-use-cases', title: 'AI in Government: Use Cases and Guardrails', pillar: 'Digital & AI', file: 'ai-government.md',
    tag: 'Start AI where the <b>value is high and the risk to people is low</b>, keep a human on every decision, and measure honestly.',
    code: N9.code,
    html: svg(wire('tgov-a3-w0', 'M 200 140 L 316 100', {}) + wire('tgov-a3-w1', 'M 200 160 L 316 240', { cls: 'dashed' }) + wire('tgov-a3-w2', 'M 544 100 L 596 100', {})) +
      cap('tgov-a3-hc', 40, 60, 720, fm('Call centre · {0} calls a month · staff hours for call notes', K.num(CALLS9))) +
      I('tgov-a3-l0', 40, 100, fm('Typed by hand · {0} min', MIN9[0]), { w: 190, h: 40, cls: 'tgov-blab hidden' }) +
      I('tgov-a3-b0', 240, 100, '<span>' + fm('{0} h', HRS9[0]) + '</span>', { w: HRS9[0] / 2, h: 40, cls: 'tgov-bar gray hidden' }) +
      I('tgov-a3-l1', 40, 156, fm('AI draft, staff edit · {0} min', MIN9[1]), { w: 190, h: 40, cls: 'tgov-blab hidden' }) +
      I('tgov-a3-b1', 240, 156, '<span>' + fm('{0} h', HRS9[1]) + '</span>', { w: HRS9[1] / 2, h: 40, cls: 'tgov-bar green hidden' }) +
      tag('tgov-a3-save', 40, 230, 720, fm('<b>{0} staff hours</b> a month back for residents who need a person', SAVE9), 'green') +
      QD9.map(function (q, k) {
        return I('tgov-a3-q' + k, q[0], q[1], '', { w: 290, h: q[4], cls: 'tgov-node ' + q[3] + ' hidden' }) +
          cap('tgov-a3-qc' + k, q[0] + 10, q[1] + 6, 270, q[2]);
      }).join('') +
      cap('tgov-a3-ay', 20, 60, 96, 'Value ↑') +
      cap('tgov-a3-ax', 420, 374, 290, 'Risk to people →') +
      LOW9.map(function (u, k) { return tag('tgov-a3-u' + k, 136, 70 + k * 34, 258, u[0], 'green'); }).join('') +
      HIGH9.map(function (u, k) { return tag('tgov-a3-h' + k, 436, 70 + k * 34, 258, u[0], 'red'); }).join('') +
      tag('tgov-a3-hum', 436, 150, 258, 'AI may help; <b>a person decides</b>', 'red') +
      node('tgov-a3-staff', 40, 110, 160, 80, '<b>City staff</b><small>call notes</small>', 'blue') +
      node('tgov-a3-ai', 320, 60, 220, 80, '<b>Approved AI service</b><small>contract: no training on our data</small>', 'green') +
      node('tgov-a3-pub', 320, 200, 220, 80, '<b>Free public chatbot</b><small>personal data: not allowed</small>', 'red') +
      node('tgov-a3-rev', 600, 60, 160, 80, '<b>Staff review</b><small>edit, then save</small>', 'purple') +
      cap('tgov-a3-ec', 40, 60, 720, fm('Review of {0} AI summaries · errors found: {1} ({2}%)', SAMPLE9, ERRT9, ERRP9)) +
      ERR9.map(function (e, k) {
        return I('tgov-a3-el' + k, 40, 100 + k * 50, e[0], { w: 220, h: 34, cls: 'tgov-blab hidden' }) +
          I('tgov-a3-eb' + k, 270, 100 + k * 50, '<span>' + e[1] + '</span>', { w: e[1] * EPX9, h: 34, cls: 'tgov-bar ' + (k === 2 ? 'red' : 'amber') + ' hidden' });
      }).join('') +
      tag('tgov-a3-tgt', 40, 260, 720, fm('Pilot target: under <b>{0}%</b> errors, and every summary checked by a person', TARGET9), 'blue') +
      I('tgov-a3-side', 40, 60, '', { w: 420, cls: 'card gray tgov-side hidden' }) +
      K.moral('tgov-a3-moral', 0, 400, 800, 'Low risk first, a human on every decision, honest numbers'),
    steps: [
      st9({ line: N9.at('h', 'goal'), say: fm('Hoshizora City’s call centre takes {0} calls a month. Typing notes by hand takes <b>{1} staff hours</b>. That is time not spent helping people.', K.num(CALLS9), HRS9[0]),
        on: 'tgov-a3-hc tgov-a3-l0 tgov-a3-b0', wait: 4000 }),
      st9({ line: N9.at('h2'), say: 'Before choosing a tool, sort ideas on two axes: <b>value</b> to residents and staff, and <b>risk</b> to the people affected if the AI is wrong.',
        on: grid9, run: function (a) { a.flash('tgov-a3-q0'); } }),
      st9({ line: N9.at('u1', 'u2', 'u3'), say: 'Good first uses sit top left: drafting, summarising, staff FAQ search, translating notices. A person reads every output before it is used.',
        on: grid9.concat(UL9), run: function (a) { UL9.forEach(function (id, k) { a.later(k * 200, function () { a.flash(id); }); }); }, wait: 4200 }),
      st9({ line: N9.at('h3', 'hi'), say: 'Decisions about people, such as <b>benefit eligibility</b> or fraud scores, are high risk. AI may support staff, but a person decides and can explain why.',
        on: grid9.concat(UL9, UH9, ['tgov-a3-hum']), wait: 4400 }),
      st9({ line: N9.at('h4', 'g1'), say: 'Use only <b>approved tools</b> under a contract that keeps data in Japan’s rules and out of model training. Personal data never goes into a free public chatbot.',
        on: 'tgov-a3-staff tgov-a3-ai tgov-a3-pub tgov-a3-rev', w: W9, run: function (a) {
          a.send('tgov-a3-staff', 'tgov-a3-ai', 'notes');
          a.later(900, function () { a.send('tgov-a3-ai', 'tgov-a3-rev', 'draft'); });
          a.flash('tgov-a3-pub');
        }, wait: 4400 }),
      st9({ line: N9.at('h5', 'm'), say: fm('The pilot: AI drafts the note, staff check and edit it. Time per call drops from {0} to {1} minutes, so <b>{2} hours</b> a month come back.', MIN9[0], MIN9[1], SAVE9),
        on: 'tgov-a3-hc tgov-a3-l0 tgov-a3-b0 tgov-a3-l1 tgov-a3-b1 tgov-a3-save', run: function (a) { a.flash('tgov-a3-b1'); }, wait: 4400 }),
      st9({ line: N9.at('g2'), say: fm('Speed is not enough. A review of {0} summaries finds {1} errors, <b>{2}%</b>, including {3} made-up details. Below target, but proof that review must stay.', SAMPLE9, ERRT9, ERRP9, ERR9[2][1]),
        on: EL9.concat(EB9, ['tgov-a3-ec', 'tgov-a3-tgt']), run: function (a) { a.flash('tgov-a3-eb2'); }, wait: 4600 }),
      st9({ line: N9.at('g3'), say: 'Be open: tell residents where AI is used, keep records of prompts and outputs, and give a way to <b>ask a person</b> instead.',
        side: ['Transparency', 'Public list of AI uses', 'Notice on AI-made replies', 'Records kept for audits', 'A person on request'], wait: 4000 }),
      st9({ line: N9.at('h6', 'j1', 'j2', 'j3'), say: 'Start low risk, keep a human on every decision, and report the <b>error rate</b> as proudly as the hours saved.',
        on: grid9.concat(UL9, UH9, ['tgov-a3-hum', 'tgov-a3-moral']) })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gov-privacy-security': {
      facts: [
        ['個人情報保護法 (APPI)', 'Japan’s personal information law; a 2021 amendment brought the public sector under it, with local governments covered from April 2023'],
        ['個人情報保護委員会 (PPC)', 'The independent commission that oversees personal data and My Number handling'],
        ['特定個人情報保護評価', 'A privacy risk assessment a body must do and publish before keeping files that contain My Number'],
        ['三層の対策', 'Municipal networks split into My Number systems, the LGWAN layer and the internet layer'],
        ['自治体情報セキュリティクラウド', 'Prefecture-level shared gateway that municipalities use to reach the internet'],
        ['ISMAP', 'A government programme (since 2020) that assesses and lists cloud services for public use']
      ],
      pitfalls: [
        'Collecting every field “just in case” instead of the minimum the purpose needs.',
        'Treating a listed cloud service as secure by itself and leaving settings open.',
        'Focusing only on hackers while most incidents are wrong recipients and open shares.'
      ],
      uses: [
        'Adding a second-person check before letters with personal data are sent.',
        'Reviewing access logs for lookups with no matching case.',
        'Writing the privacy assessment for a new My Number system before go-live.'
      ],
      interview: [
        { q: 'What changed for local governments in April 2023?', a: 'They came under the national personal information act instead of each having its own privacy ordinance, so one set of rules now applies.' },
        { q: 'Why separate municipal networks into three layers?', a: 'To isolate the most sensitive My Number systems from the internet, keep daily work on the closed LGWAN, and control what crosses between layers.' }
      ]
    },
    'gov-procurement-reform': {
      facts: [
        ['総合評価落札方式', 'Comprehensive evaluation: the winner is chosen on technical quality and price together, not price alone'],
        ['Scoring formulas', 'Buyers use different formulas (adding or dividing scores); the lesson uses one simple adding method'],
        ['分割調達', 'Splitting a large system into separate lots so more vendors, including smaller ones, can bid'],
        ['Vendor lock-in', 'When only the current vendor can realistically run or change a system'],
        ['Exit plan', 'Contract duties for data export, documents and handover help when a contract ends'],
        ['Agile delivery', 'Short releases tested with real users, with chances to stop or change course']
      ],
      pitfalls: [
        'Weighting price so heavily that quality points cannot change the result.',
        'Splitting lots without one clear owner for integration between them.',
        'Agreeing on “data export” without naming the format and the fields.'
      ],
      uses: [
        'Designing the scoring sheet for a tender before the notice goes out.',
        'Breaking a renewal into lots that match natural system boundaries.',
        'Adding exit and data clauses to a maintenance contract.'
      ],
      interview: [
        { q: 'Why might the lowest bid not win under comprehensive evaluation?', a: 'Because technical points count too; a slightly dearer bid with a much better plan, team or security can earn more points overall.' },
        { q: 'How can a public buyer reduce vendor lock-in?', a: 'Buy in smaller lots, keep data in a standard format the buyer owns, write exit and handover duties into the contract, and use open specifications.' }
      ]
    },
    'gov-ai-use-cases': {
      facts: [
        ['Generative AI guideline (2025)', 'In 2025 the Japanese government adopted a guideline on buying and using generative AI in public administration'],
        ['Human in the loop', 'A person checks AI output and makes the decision, especially when it affects someone’s rights'],
        ['Hallucination', 'AI output that sounds right but is made up; found by reviewing samples'],
        ['Error rate', 'Errors found ÷ outputs reviewed; tracked from pilot to production'],
        ['Data handling', 'Contracts should set where data is stored and forbid using it to train models']
      ],
      pitfalls: [
        'Measuring only time saved and never checking the quality of outputs.',
        'Letting staff paste resident data into free public chatbots.',
        'Using AI to decide benefits or penalties with no human able to explain the result.'
      ],
      uses: [
        'Drafting call notes and replies for staff to check.',
        'Searching internal manuals and past answers for staff.',
        'Translating notices into several languages for foreign residents.'
      ],
      interview: [
        { q: 'Which AI use cases would you start with in a city office?', a: 'High-value, low-risk ones such as drafting, summarising and staff search, where a person reviews every output and no decision about a resident is automated.' },
        { q: 'How do you know an AI pilot worked?', a: 'Compare time saved with a measured error rate from reviewed samples, check resident satisfaction, and confirm guardrails were followed.' }
      ]
    }
  });
})();
