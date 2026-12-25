/* Contracts & IT Law Basics track: Real world lessons (level 'pro'): reviewing a foreign SaaS contract for a
 * Japanese retailer, handling a vendor data breach, structuring an offshore development deal.
 * Uses the stage kit window.TITLAW from core.js. Every class and id starts with titlaw- (CSS: realworld.css).
 * Every step paints its full end state. People, companies and figures are fictional examples.
 * General education, not legal advice: laws change, so check the official source (as of 2026). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var K = window.TITLAW, tone = K.tone, st = K.st, card = K.card, row = K.row, yen = K.yen;
  var S = [];

  /* ======================= 10. Reviewing a SaaS Contract ======================= */
  var sr = K.notes('saas-review', [
    ['t', '# Reviewing a SaaS Contract'],
    ['t2', 'Minato Retail buys analytics from a US vendor'],
    '',
    ['h1', '# Score the risk'],
    ['sc', '- 1 low · 2 medium · 3 high, per clause'],
    ['tt', '- Total before: 18 of 24'],
    '',
    ['h2', '# Ask'],
    ['mf', '- Must fix: every 3'],
    ['sf', '- Should fix: the 2s that matter'],
    ['gv', '- Give: what you can live with'],
    '',
    ['h3', '# Result'],
    ['rs', '- Total after: 9 of 24'],
    ['so', '- Sign-off: legal, privacy, budget owner'],
    '',
    ['h4', '# Takeaway'],
    ['tk', '- Score, rank, trade: fix the few that matter']
  ]);
  /* clause, risk before, risk after, what changed */
  var SR = [
    ['Law: California; US courts', 2, 1, 'arbitration in Singapore'],
    ['Cap: fees of the last 3 months', 3, 1, '12 months + data super-cap'],
    ['Auto-renews; 90 days’ notice', 1, 1, 'accepted'],
    ['Data in the US; no sub-processor list', 3, 1, 'Japan region + list'],
    ['Vendor may use data to “improve services”', 3, 1, 'no training without opt-in'],
    ['SLA 99.5%; credits only remedy', 2, 2, 'accepted'],
    ['Vendor may end it on 30 days’ notice', 2, 1, '180 days'],
    ['Prices may rise at any time', 2, 1, 'max 5% a year, at renewal']
  ];
  var BEFORE = SR.reduce(function (s, r) { return s + r[1]; }, 0), AFTER = SR.reduce(function (s, r) { return s + r[2]; }, 0), MAXS = SR.length * 3;
  var MUST = SR.filter(function (r) { return r[1] === 3; }).length;
  if (BEFORE !== 18 || AFTER !== 9 || MAXS !== 24 || MUST !== 3) throw new Error('saas-review: data');
  var RT = ['', 'green', 'amber', 'red'];
  var srRows = SR.map(function (r, k) { return '<div class="titlaw-row" id="titlaw-sr-r' + k + '"><span>' + r[0] + '</span><b class="titlaw-score" id="titlaw-sr-s' + k + '">–</b></div>'; }).join('');
  var srAll = 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask titlaw-sr-moral';
  var srPaint = K.painter(srAll);
  /* phase: 0 none scored, 1 first four, 2 all, 3 after */
  var srScore = function (a, phase, hi) {
    SR.forEach(function (r, k) {
      var v = phase === 3 ? r[2] : (phase === 2 || (phase === 1 && k < 4)) ? r[1] : 0;
      a.text('titlaw-sr-s' + k, v ? String(v) : '–'); tone(a, 'titlaw-sr-s' + k, RT[v]);
      st(a, 'titlaw-sr-r' + k, hi ? hi(r, k) : '');
    });
    var tot = phase === 3 ? AFTER : phase === 2 ? BEFORE : phase === 1 ? SR.slice(0, 4).reduce(function (s, r) { return s + r[1]; }, 0) : 0;
    a.text('titlaw-sr-tv', tot + ' / ' + MAXS);
    a.css('titlaw-sr-tb', 'width', Math.round(tot / MAXS * 100) + '%'); tone(a, 'titlaw-sr-tb', phase === 3 ? 'green' : 'red');
  };
  var srAsk = function (a, n, gave) {
    for (var k = 0; k < 6; k++) a.css('titlaw-sr-a' + k, 'display', k < n ? '' : 'none');
    a.css('titlaw-sr-a6', 'display', gave ? '' : 'none');
  };
  S.push({
    level: 'pro', id: 'saas-review', title: 'Reviewing a SaaS Contract', pillar: 'Case', file: 'saas-review.md',
    tag: 'A Tokyo retailer reviews a US vendor’s standard terms: <b>score</b> each clause, fix the high risks, and trade the rest.',
    code: sr.code,
    html:
      card('titlaw-sr-doc', 20, 14, 470, 'Northbeam Analytics · standard terms', srRows, 'gray') +
      card('titlaw-sr-tot', 510, 14, 270, 'Risk score',
        '<div class="titlaw-big" id="titlaw-sr-tv">0 / 24</div><div class="titlaw-trk"><i id="titlaw-sr-tb" class="red"></i></div>' +
        '<div class="titlaw-cap">sum of 8 clauses · 1 low, 3 high</div>', 'gray') +
      card('titlaw-sr-ask', 510, 132, 270, 'Minato’s ask list',
        '<div class="titlaw-row bad" id="titlaw-sr-a0"><span>Cap: 12 months + super-cap</span></div>' +
        '<div class="titlaw-row bad" id="titlaw-sr-a1"><span>Data: Japan region + list</span></div>' +
        '<div class="titlaw-row bad" id="titlaw-sr-a2"><span>No training on our data</span></div>' +
        '<div class="titlaw-row warn" id="titlaw-sr-a3"><span>Neutral arbitration</span></div>' +
        '<div class="titlaw-row warn" id="titlaw-sr-a4"><span>180 days’ notice to end</span></div>' +
        '<div class="titlaw-row warn" id="titlaw-sr-a5"><span>Price rise cap</span></div>' +
        '<div class="titlaw-row ok" id="titlaw-sr-a6"><span>Give: renewal and SLA as is</span></div>', 'blue') +
      K.moral('titlaw-sr-moral', 'Score, rank and trade: fix the few clauses that really matter'),
    steps: [
      { line: sr.at('t', 't2'), say: 'Minato Retail (120 stores) wants an analytics service from <b>Northbeam</b>, a US vendor. Legal gets the vendor’s standard terms: 8 key clauses.', run: function (a) {
        srPaint(a, 'titlaw-sr-doc'); srScore(a, 0); srAsk(a, 0, false);
      }, wait: 3600 },
      { line: sr.at('h1', 'sc'), say: 'Give each clause a <b>risk score</b>: 1 low, 2 medium, 3 high. The cap and the data location score 3.', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot'); srScore(a, 1); srAsk(a, 0, false);
      }, wait: 3800 },
      { line: sr.at('tt'), say: 'The data-use clause is also a 3: “improve services” could mean training models on Minato’s sales data. Total: <b>18 of 24</b>.', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot'); srScore(a, 2); srAsk(a, 0, false);
      }, wait: 4000 },
      { line: sr.at('h2', 'mf'), say: 'Every 3 is a <b>must-fix</b>: without these changes, Minato should not sign.', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 2, function (r) { return r[1] === 3 ? 'bad' : 'dim'; }); srAsk(a, 3, false);
      }, wait: 3600 },
      { line: sr.at('sf'), say: 'Some 2s are <b>should-fix</b>: neutral arbitration, a longer notice before the vendor can leave, and a cap on price rises.', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 2, function (r) { return r[1] === 3 ? 'bad' : r[1] === 2 && r[2] === 1 ? 'warn' : 'dim'; }); srAsk(a, 6, false);
      }, wait: 4000 },
      { line: sr.at('gv'), say: 'Negotiation is a trade. Minato <b>gives</b> on auto-renewal and the SLA, which it can live with, to win the important points.', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 2, function (r) { return r[2] === r[1] ? 'ok' : ''; }); srAsk(a, 6, true);
      }, wait: 3800 },
      { line: sr.at('h3', 'rs'), say: 'After two rounds, the vendor agrees to most asks. Re-scored, the contract is <b>9 of 24</b>.', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 3, function (r) { return r[2] < r[1] ? 'ok' : ''; }); srAsk(a, 6, true);
      }, wait: 3800 },
      { line: sr.at('so'), say: 'Before signing: legal, the <b>privacy</b> team (overseas access by vendor support still needs an APPI check) and the budget owner sign off.', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-ask'); srScore(a, 3, function (r) { return r[2] < r[1] ? 'ok' : ''; }); srAsk(a, 6, true);
        st(a, 'titlaw-sr-r3', 'warn');
      }, wait: 4000 },
      { line: sr.at('h4', 'tk'), say: 'Do not fight every line. <b>Score, rank and trade</b>, and spend your effort on the few clauses that matter.', run: function (a) {
        srPaint(a, 'titlaw-sr-doc titlaw-sr-tot titlaw-sr-moral'); srScore(a, 3, function (r) { return r[2] < r[1] ? 'ok' : ''; }); srAsk(a, 6, true);
      }, wait: 3400 }
    ]
  });

  /* ======================= 11. A Vendor Data Breach ======================= */
  var br = K.notes('breach-response', [
    ['t', '# A Vendor Data Breach'],
    ['t2', 'A mailing vendor leaves customer data public'],
    '',
    ['h1', '# First hours'],
    ['ct', '- Contain: close access, keep the logs'],
    ['nt', '- Vendor tells the client within 24 h (contract)'],
    ['as', '- Assess: 3,400 people → reportable'],
    '',
    ['h2', '# Reports'],
    ['qr', '- Quick report to the PPC in days'],
    ['pp', '- Tell the people affected'],
    ['fr', '- Full report within 30 days'],
    '',
    ['h3', '# The money'],
    ['mo', '- Costs vs cap: the super-cap decides'],
    ['lf', '- Fix supervision: checks, audits'],
    '',
    ['h4', '# Takeaway'],
    ['tk', '- Plan the first week before it happens']
  ]);
  var REC = 3400, LIMIT = 1000, PER = 2000, FORENSIC = 4.0, MONTH_FEE = 0.8;
  var NOTIFY = REC * PER / 1e6, COST = NOTIFY + FORENSIC, BCAP = MONTH_FEE * 12, BSUPER = BCAP * 2;
  if (!(REC > LIMIT) || Math.round(NOTIFY * 10) !== 68 || Math.round(COST * 10) !== 108 || Math.round(BCAP * 10) !== 96 || Math.round(BSUPER * 10) !== 192 || !(COST > BCAP && COST < BSUPER)) throw new Error('breach-response: data');
  var TX = [30, 180, 330, 480, 630];
  var TD = [['Day 0', 'found, contained'], ['Day 1', 'vendor tells Minato'], ['Day 3', 'quick report'], ['Day 7', 'people told'], ['Day 30', 'full report']];
  var brHtml = I('titlaw-br-line', 60, 52, '<div class="titlaw-tl"></div>', { w: 680, cls: 'hidden' });
  TD.forEach(function (d, k) { brHtml += I('titlaw-br-d' + k, TX[k], 40, '<i></i>' + d[0] + '<small>' + d[1] + '</small>', { w: 140, cls: 'titlaw-tick gray hidden' }); });
  brHtml +=
    I('titlaw-br-now', 20, 112, '', { w: 400, cls: 'card gray hidden' }) +
    card('titlaw-br-con', 440, 112, 340, 'Contract with Kaze Mail',
      row('titlaw-br-c0', 'Report a breach to Minato', 'within 24 h') + row('titlaw-br-c1', 'Cap: 12 × ¥0.8M fees', '¥9.6M') +
      row('titlaw-br-c2', 'Data breach super-cap: 2 ×', '¥19.2M') + row('titlaw-br-c3', 'Minato may audit Kaze', 'yearly'), 'blue') +
    card('titlaw-br-cost', 20, 262, 400, 'What it costs Minato',
      row('titlaw-br-m0', 'Letters + call centre: 3,400 × ¥2,000', '¥6.8M') + row('titlaw-br-m1', 'Forensic investigation', '¥4.0M') +
      row('titlaw-br-m2', 'Total, claimed from Kaze', '¥10.8M'), 'red') +
    K.stamp('titlaw-br-ok', 470, 296, 280, 'Above the ¥9.6M cap, inside the ¥19.2M super-cap', 'green') +
    K.moral('titlaw-br-moral', 'Write the first week of a breach into the contract and the playbook');
  var brAll = 'titlaw-br-line titlaw-br-d0 titlaw-br-d1 titlaw-br-d2 titlaw-br-d3 titlaw-br-d4 titlaw-br-now titlaw-br-con titlaw-br-cost titlaw-br-ok titlaw-br-moral';
  var brPaint = K.painter(brAll);
  var brDays = function (n) { var o = ['titlaw-br-line']; for (var k = 0; k < n; k++) o.push('titlaw-br-d' + k); return o.join(' '); };
  var brTick = function (a, n, cur) { TD.forEach(function (d, k) { tone(a, 'titlaw-br-d' + k, k === cur ? 'red' : k < n ? 'green' : 'gray'); }); };
  var brNow = function (a, head, big, small, t) {
    a.set('titlaw-br-now', '<div class="hd">' + head + '</div><div class="titlaw-big">' + big + '</div><div class="titlaw-sm">' + small + '</div>'); tone(a, 'titlaw-br-now', t);
  };
  var brCon = function (a, s) { for (var k = 0; k < 4; k++) st(a, 'titlaw-br-c' + k, s[k] || ''); };
  S.push({
    level: 'pro', id: 'breach-response', title: 'A Vendor Data Breach', pillar: 'Case', file: 'breach-response.md',
    tag: 'A vendor leaks 3,400 customer records. The <b>first week</b> runs on the law’s deadlines and the contract’s clauses.',
    code: br.code,
    html: brHtml,
    steps: [
      { line: br.at('t', 't2'), say: 'Day 0, evening: Kaze Mail, Minato’s mailing vendor, finds a storage folder left <b>public</b>. It holds names, addresses and orders of 3,400 customers.', run: function (a) {
        brPaint(a, brDays(1) + ' titlaw-br-now'); brTick(a, 0, 0);
        brNow(a, 'Day 0 · Kaze Mail', '3,400 records exposed', 'Names, addresses and order history; no card numbers.', 'red');
      }, wait: 4000 },
      { line: br.at('h1', 'ct'), say: 'First, <b>contain</b>: close the access at once, and keep the access logs. They show who downloaded what.', run: function (a) {
        brPaint(a, brDays(1) + ' titlaw-br-now'); brTick(a, 1, -1);
        brNow(a, 'Day 0 · contain', 'Closed in 40 minutes', 'Logs kept as evidence: 2 unknown downloads.', 'amber');
      }, wait: 3800 },
      { line: br.at('nt'), say: 'Day 1: Kaze tells Minato within the <b>24 hours</b> the contract requires. Minato holds the data, so Minato leads the response.', run: function (a) {
        brPaint(a, brDays(2) + ' titlaw-br-now titlaw-br-con'); brTick(a, 2, 1); brCon(a, ['on', 'dim', 'dim', 'dim']);
        brNow(a, 'Day 1 · Minato', 'Minato leads', 'An entrusted vendor that tells the business in time does not report separately.', 'blue');
      }, wait: 4000 },
      { line: br.at('as'), say: 'Assess: <b>3,400 people</b> is over the 1,000-person line, and there were unknown downloads. It must be reported.', run: function (a) {
        brPaint(a, brDays(2) + ' titlaw-br-now titlaw-br-con'); brTick(a, 2, 1); brCon(a, ['ok', 'dim', 'dim', 'dim']);
        brNow(a, 'Assess', 'Reportable', '3,400 is over 1,000, so a report to the PPC is required.', 'red');
      }, wait: 3800 },
      { line: br.at('h2', 'qr'), say: 'Day 3: the <b>quick report</b> to the PPC, with what is known so far. It does not wait for the full story.', run: function (a) {
        brPaint(a, brDays(3) + ' titlaw-br-now titlaw-br-con'); brTick(a, 3, 2); brCon(a, ['ok', 'dim', 'dim', 'dim']);
        brNow(a, 'Day 3 · PPC', 'Quick report sent', 'What happened, how many people, what was done so far.', 'blue');
      }, wait: 3800 },
      { line: br.at('pp'), say: 'By Day 7, every affected customer gets a letter or e-mail, and a <b>call centre</b> answers questions.', run: function (a) {
        brPaint(a, brDays(4) + ' titlaw-br-now titlaw-br-con'); brTick(a, 4, 3); brCon(a, ['ok', 'dim', 'dim', 'dim']);
        brNow(a, 'Day 7 · customers', 'People told', 'What leaked, the risks (such as scam mail), and who to contact.', 'blue');
      }, wait: 3800 },
      { line: br.at('fr'), say: 'Day 30: the <b>full report</b>: the cause (a wrong setting), the impact, and the measures taken.', run: function (a) {
        brPaint(a, brDays(5) + ' titlaw-br-now titlaw-br-con'); brTick(a, 5, 4); brCon(a, ['ok', 'dim', 'dim', 'dim']);
        brNow(a, 'Day 30 · PPC', 'Full report sent', 'Cause, impact, measures, and how they will be checked.', 'green');
      }, wait: 3800 },
      { line: br.at('h3', 'mo'), say: 'Costs reach <b>¥10.8M</b>: above the ¥9.6M general cap, but inside the ¥19.2M data breach super-cap. Minato can recover it all.', run: function (a) {
        brPaint(a, brDays(5) + ' titlaw-br-con titlaw-br-cost titlaw-br-ok'); brTick(a, 5, -1); brCon(a, ['ok', 'warn', 'ok', 'dim']);
      }, wait: 4200 },
      { line: br.at('lf'), say: 'Minato is still responsible for its vendor. It uses its <b>audit right</b> and adds automatic checks of storage settings.', run: function (a) {
        brPaint(a, brDays(5) + ' titlaw-br-now titlaw-br-con titlaw-br-cost'); brTick(a, 5, -1); brCon(a, ['ok', '', 'ok', 'on']);
        brNow(a, 'After', 'Supervise the vendor', 'Yearly audit, setting checks, and a breach drill.', 'green');
      }, wait: 3800 },
      { line: br.at('h4', 'tk'), say: 'The law sets <b>deadlines in days</b>. Put the first week in your contracts and your playbook before you need it.', run: function (a) {
        brPaint(a, brDays(5) + ' titlaw-br-con titlaw-br-cost titlaw-br-moral'); brTick(a, 5, -1); brCon(a, ['ok', 'ok', 'ok', 'ok']);
      }, wait: 3400 }
    ]
  });

  /* ======================= 12. An Offshore Development Deal ======================= */
  var od = K.notes('offshore-dev', [
    ['t', '# An Offshore Development Deal'],
    ['t2', 'Tokyo client, Tokyo prime, team in Vietnam'],
    '',
    ['h1', '# Shape'],
    ['lb', '- Lab team on jun-inin, paid monthly'],
    ['fd', '- Flow down every duty to the subcontractor'],
    '',
    ['h2', '# IP'],
    ['as', '- Assign copyright, naming Art. 27 and 28 rights'],
    ['mr', '- Moral rights: promise not to exercise them'],
    '',
    ['h3', '# Data and people'],
    ['pd', '- Masked test data; real data needs APPI steps'],
    ['bs', '- Instructions go through the bridge SE'],
    '',
    ['h4', '# Disputes'],
    ['ar', '- Arbitration: awards enforceable abroad'],
    '',
    ['h5', '# Takeaway'],
    ['tk', '- The chain is as strong as its weakest contract']
  ]);
  var TEAM = 6, RATE = 550000, MONTHLY = TEAM * RATE;
  if (MONTHLY !== 3300000) throw new Error('offshore-dev: data');
  var odWire = svg(wire('titlaw-od-w0', 'M 190 66 L 316 66', { cls: 'titlaw-w-blue' }) + wire('titlaw-od-w1', 'M 474 66 L 600 66', { cls: 'titlaw-w-blue' }));
  var ODC = ['Confidentiality', 'Security rules', 'Data handling', 'Audit rights', 'IP assignment'];
  var odFlow = function (p) { return ODC.map(function (t, k) { return '<span class="chip gray" id="titlaw-od-' + p + k + '">' + t + '</span>'; }).join(' '); };
  var odAll = 'titlaw-od-cl titlaw-od-pr titlaw-od-of titlaw-od-f0 titlaw-od-f1 titlaw-od-cost titlaw-od-rule titlaw-od-moral';
  var odPaint = K.painter(odAll);
  var odFl = function (a, n0, n1) {
    ODC.forEach(function (t, k) { tone(a, 'titlaw-od-a' + k, k < n0 ? 'blue' : 'gray'); tone(a, 'titlaw-od-b' + k, k < n1 ? 'blue' : 'red'); });
  };
  var odRule = function (a, head, big, small, t) {
    a.set('titlaw-od-rule', '<div class="hd">' + head + '</div><div class="titlaw-big">' + big + '</div><div class="titlaw-sm">' + small + '</div>'); tone(a, 'titlaw-od-rule', t);
  };
  var ODB = 'titlaw-od-cl titlaw-od-pr titlaw-od-of';
  S.push({
    level: 'pro', id: 'offshore-dev', title: 'An Offshore Development Deal', pillar: 'Case', file: 'offshore-dev.md',
    tag: 'An insurer, a Tokyo prime contractor and a team in Vietnam: <b>every duty must flow down</b> the chain, and IP must flow back up.',
    code: od.code,
    html:
      odWire +
      K.party('titlaw-od-cl', 40, 22, 'H', 'Hikari Insurance', 'client · Tokyo', 'amber') +
      K.party('titlaw-od-pr', 320, 22, 'T', 'Tokyo SIer', 'prime contractor', 'blue') +
      K.party('titlaw-od-of', 600, 22, 'R', 'Riverside Code', 'offshore · Vietnam', 'purple') +
      card('titlaw-od-f0', 20, 128, 370, 'Client → prime contract', '<div class="titlaw-chips">' + odFlow('a') + '</div>', 'gray') +
      card('titlaw-od-f1', 410, 128, 370, 'Prime → Riverside contract', '<div class="titlaw-chips">' + odFlow('b') + '</div>', 'gray') +
      card('titlaw-od-cost', 410, 236, 370, 'Lab team (jun-inin)',
        row('titlaw-od-k0', '6 engineers × ¥550,000', '¥3.3M / month') + row('titlaw-od-k1', 'Bridge SE in Tokyo', 'single contact'), 'purple') +
      I('titlaw-od-rule', 20, 236, '', { w: 370, cls: 'card gray hidden' }) +
      K.moral('titlaw-od-moral', 'Duties flow down the chain; rights flow back up'),
    steps: [
      { line: od.at('t', 't2'), say: 'Hikari Insurance hires a <b>Tokyo prime contractor</b>, which subcontracts development to Riverside Code in Vietnam.', run: function (a) {
        odPaint(a, ODB); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1');
      }, wait: 3400 },
      { line: od.at('h1', 'lb'), say: 'The team works as a <b>lab</b> on jun-inin: 6 engineers at ¥550,000 a month each, ¥3.3M in total, managed through a bridge SE.', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-cost'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); st(a, 'titlaw-od-k0', 'on'); st(a, 'titlaw-od-k1', '');
      }, wait: 3800 },
      { line: od.at('fd'), say: 'Hikari’s contract puts duties on the prime. The prime must <b>flow down</b> the same duties to Riverside, or it carries the gap alone.', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 3);
        a.send('titlaw-od-f0', 'titlaw-od-f1', '→');
      }, wait: 4000 },
      { line: od.at('fd'), say: 'Two duties were missed in the subcontract: <b>audit rights</b> and the IP assignment. Close the gap before work starts.', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        a.flash('titlaw-od-b3'); a.flash('titlaw-od-b4');
      }, wait: 3800 },
      { line: od.at('h2', 'as'), say: 'IP must flow back up. Under Japanese law, an assignment should <b>name the Article 27 and 28 rights</b> (adaptation), or they are presumed to stay with the author’s side.', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        odRule(a, 'IP assignment', 'Name Art. 27 + 28', 'Otherwise the rights to adapt the code are presumed not transferred.', 'blue');
      }, wait: 4400 },
      { line: od.at('mr'), say: '<b>Moral rights</b> (such as the right to object to changes) cannot be transferred, so the author’s side promises not to exercise them.', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        odRule(a, 'Moral rights', 'Agree not to exercise', 'They stay with the author by law, so a promise is the tool.', 'purple');
      }, wait: 4000 },
      { line: od.at('h3', 'pd'), say: 'Test with <b>masked data</b>. If real customer data must go to Vietnam, the APPI overseas rules and vendor supervision apply.', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule titlaw-od-cost'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        st(a, 'titlaw-od-k0', ''); st(a, 'titlaw-od-k1', '');
        odRule(a, 'Personal data', 'Mask it first', 'Real data abroad: consent with country info, or equivalent safeguards.', 'amber');
      }, wait: 4000 },
      { line: od.at('bs'), say: 'Hikari staff must not give daily orders to Riverside engineers. Requests go through the <b>bridge SE</b>, which keeps the contract type intact.', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule titlaw-od-cost'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        st(a, 'titlaw-od-k1', 'on');
        odRule(a, 'Instructions', 'One channel', 'Client → prime → bridge SE → team.', 'blue');
      }, wait: 4000 },
      { line: od.at('h4', 'ar'), say: 'For disputes across borders, <b>arbitration</b> is common: under the New York Convention, which Japan and Vietnam have both joined, awards can be enforced in each country.', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-rule titlaw-od-cost'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
        st(a, 'titlaw-od-k1', '');
        odRule(a, 'Disputes', 'Arbitration', 'A named institution and seat, for example in Tokyo or Singapore.', 'green');
      }, wait: 4400 },
      { line: od.at('h5', 'tk'), say: 'The chain is only as strong as its <b>weakest contract</b>: duties flow down, rights flow back up.', run: function (a) {
        odPaint(a, ODB + ' titlaw-od-f0 titlaw-od-f1 titlaw-od-cost titlaw-od-moral'); a.draw('titlaw-od-w0'); a.draw('titlaw-od-w1'); odFl(a, 5, 5);
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'saas-review': {
      facts: [['Standard terms', 'The vendor’s own contract; often negotiable for larger deals'], ['Risk score', 'A simple 1–3 rating per clause to rank the work'],
        ['Must-fix', 'A change without which you would not sign'], ['Fallback', 'A second-best position you can accept'],
        ['Sub-processor list', 'The vendor’s subcontractors that handle your data']],
      pitfalls: ['Arguing every clause with the same energy.', 'Accepting “improve our services” wording without asking what it covers.',
        'Signing before privacy and security have reviewed the data clauses.'],
      uses: ['Vendor onboarding in procurement.', 'A team playbook with standard asks and fallbacks.'],
      interview: [{ q: 'How do you review a vendor’s standard contract under time pressure?', a: 'List the key clauses, score each for risk, mark the must-fixes, ask for those plus a few should-fixes, give on low-risk points, and re-score before sign-off.' }]
    },
    'breach-response': {
      facts: [['Containment', 'Stopping further exposure while keeping evidence'], ['Quick report (速報)', 'First report to the PPC within days'],
        ['Full report (確報)', 'Within 30 days (60 for attacks), with cause and measures'], ['Breach notice clause', 'The vendor’s contractual deadline to tell the client'],
        ['Forensics', 'Investigation of what happened and what was taken']],
      pitfalls: ['Deleting logs while “cleaning up”.', 'Waiting for the full story before the quick report.',
        'Forgetting that the business stays responsible for its vendor.'],
      uses: ['Incident response playbooks.', 'Breach drills with legal, IT and customer support.'],
      interview: [{ q: 'A vendor tells you it leaked your customers’ data. What are your first steps?', a: 'Make sure access is closed and logs are kept, assess who and what is affected, decide if it is reportable, send the quick report to the PPC within days, tell the people affected, and check the contract for costs and caps.' }]
    },
    'offshore-dev': {
      facts: [['Flow-down', 'Passing the duties of the main contract to subcontractors'], ['Art. 27 / 28 rights', 'Rights to adapt a work and over derived works; must be named to transfer'],
        ['Moral rights (著作者人格権)', 'Cannot be transferred; handled by a promise not to exercise'], ['Bridge SE', 'An engineer who links the client side and the offshore team'],
        ['New York Convention', 'A treaty to enforce arbitral awards in member countries']],
      pitfalls: ['An IP clause that says “all rights” but does not name Art. 27 and 28.', 'Sending production data abroad for testing.',
        'Client staff directing offshore engineers in chat every day.'],
      uses: ['Offshore and nearshore development in Vietnam, India and the Philippines.', 'Multi-tier subcontracting in Japanese system integration.'],
      interview: [{ q: 'What must an IP clause in a Japanese development contract include?', a: 'A clear assignment of copyright that names the Article 27 and 28 rights, a promise not to exercise moral rights, and what the vendor keeps (its own tools and libraries).' }]
    }
  });
})();
