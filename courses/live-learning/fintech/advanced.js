/* FinTech & Digital Banking track: Advanced lessons (level 'adv').
 * Licences in Japan, open APIs and consent, fraud and AML monitoring, and AI credit scoring.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Laws as of 2026, described by structure only. People, companies and figures are fictional examples.
 * General education, not legal or financial advice.
 * CSS: core.css (shared kit classes ftk-) and advanced.css (ids and classes fta-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (v) { return (v < 0 ? '−' : '') + '¥' + num(Math.abs(v)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="ftk-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral ftk-moral hidden' }); };
  var sideBox = function (id) { return I(id, 506, 14, '', { w: 274, cls: 'card gray ftk-side hidden' }); };
  /* side panel: a heading and bullet lines */
  var side = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(li).join('')); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('fintech ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };

  var S = [];

  /* ======================= 1. Which licence? Japan ======================= */
  var lc = notes('japan-fintech-licences', [
    ['h1', '# Hoshi Pay (fictional wallet) · which licence?'],
    ['rule', 'The licence follows the function, not the brand'],
    ['b1', ''],
    ['bk', 'Deposits and loans → bank licence (Banking Act)'],
    ['pp', 'Stored value, no cash-out → prepaid payment instruments'],
    ['ft', 'Send money or cash out → funds transfer service, types 1–3'],
    ['ag', 'Reach bank accounts by API → electronic payment agency'],
    ['cr', 'Crypto assets · stablecoins (since June 2023)'],
    ['cd', 'Pay-later and credit → Installment Sales Act or money lending'],
    ['b2', ''],
    ['aml', '# All of them: KYC and AML duties'],
    ['law', 'Act on Prevention of Transfer of Criminal Proceeds'],
    ['b3', ''],
    ['as', 'As of 2026 · general education, not legal advice']
  ]);
  var LC_F = ['Top up, pay in shops', 'Send to friends', 'Cash out to a bank', 'Pay later'];
  /* [licence, law, regulator] */
  var LC = [
    ['Bank licence', 'Banking Act', 'FSA'],
    ['Prepaid payment instruments', 'Payment Services Act', 'FSA'],
    ['Funds transfer service', 'Payment Services Act', 'FSA'],
    ['Electronic payment agency', 'Banking Act (bank APIs)', 'FSA'],
    ['Crypto assets & stablecoins', 'Payment Services Act', 'FSA'],
    ['Credit & pay-later', 'Installment Sales Act · lending law', 'METI · FSA']
  ];
  /* prepaid issuer security deposit: half the unused balance on a base date, once it is over ¥10 million (¥ million) */
  var LC_UNUSED = 300, LC_FLOOR = 10, LC_DEP = LC_UNUSED > LC_FLOOR ? LC_UNUSED / 2 : 0;
  /* funds transfer types: [type, limit per transfer] */
  var LC_FT = [['Type 1', 'over ¥1 million (approval)'], ['Type 2', 'up to ¥1 million'], ['Type 3', 'up to ¥50,000']];
  if (LC.length !== 6 || LC_DEP !== 150 || LC_FT.length !== 3) throw new Error('japan-fintech-licences: data');
  var LC_C = ids('fta-lc-f', 4), LC_R = ids('fta-lc-r', 6);
  var LC_ALL = LC_C.concat(LC_R, ['fta-lc-dep', 'fta-lc-aml', 'fta-lc-side', 'fta-lc-moral']);
  /* row tones: g = Hoshi needs it, a = maybe / later, b = explained now, '' = gray */
  var lcSet = function (a, rows, chips) {
    LC.forEach(function (r, k) { tone(a, 'fta-lc-r' + k, { g: 'green', a: 'amber', b: 'blue' }[rows.charAt(k)] || 'gray'); });
    LC_F.forEach(function (r, k) { tone(a, 'fta-lc-f' + k, chips.indexOf(k) >= 0 ? 'green' : 'gray'); });
  };
  var LC_BASE = LC_C.concat(LC_R).join(' ') + ' fta-lc-side';
  S.push({
    level: 'adv', id: 'japan-fintech-licences', title: 'Which Licence? FinTech Rules in Japan', pillar: 'Regulation', file: 'licences.md',
    tag: 'In Japan each financial <b>function</b> has its own licence or registration. Map every feature of a product before you build it.',
    code: lc.code,
    html:
      LC_F.map(function (t, k) { return I('fta-lc-f' + k, 20 + k * 118, 14, t, { w: 110, cls: 'ftk-tag gray hidden' }); }).join('') +
      LC.map(function (r, k) {
        return I('fta-lc-r' + k, 20, 66 + k * 46, '<i></i><span><b>' + r[0] + '</b><br>' + r[1] + '</span><em>' + r[2] + '</em>', { w: 464, h: 40, cls: 'ftk-row gray hidden' });
      }).join('') +
      I('fta-lc-dep', 20, 348, f('Unused balance ¥{0}M on the base date → deposit at least <b>¥{1}M</b>', LC_UNUSED, LC_DEP), { w: 464, cls: 'ftk-tag green hidden' }) +
      I('fta-lc-aml', 20, 348, 'Every licence: identity checks, records, suspicious transaction reports', { w: 464, cls: 'ftk-tag purple hidden' }) +
      sideBox('fta-lc-side') +
      moral('fta-lc-moral', 'The licence follows the function, not the brand'),
    steps: [
      { line: lc.at('h1', 'rule'), say: 'Hoshi Pay, a fictional start-up, plans a wallet with four features. Which rules apply depends on what each <b>feature does</b>, not on what the company calls itself.', run: function (a) {
        lcSet(a, '', []);
        side(a, 'fta-lc-side', 'Start with the features', ['Write each feature as a verb: hold, send, lend, read.', 'Then find the licence for each verb.',
          'The <b>FSA</b> (Financial Services Agency) supervises most of them.']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4200 },
      { line: lc.at('bk'), say: 'Taking <b>deposits</b> and making loans needs a <b>bank licence</b>: lots of capital, strict rules, years of work. Hoshi does not need one.', run: function (a) {
        lcSet(a, 'b', []);
        side(a, 'fta-lc-side', 'Bank licence', ['Many neobanks work with a <b>partner bank</b> instead.', 'Or they act as a bank agent for a licensed bank.']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4000 },
      { line: lc.at('pp'), say: f('Top up and spend, with no cash-out, is a <b>prepaid payment instrument</b>. On each base date, half the unused balance over ¥10 million must be protected: ¥{0}M for ¥{1}M.', LC_DEP, LC_UNUSED), run: function (a) {
        lcSet(a, '.g', [0]);
        side(a, 'fta-lc-side', 'Prepaid (前払式支払手段)', ['Base dates: the end of March and the end of September.', 'The deposit can be cash, or a bank guarantee or trust instead.',
          'Refunds in cash are mostly not allowed.']);
        paint(a, LC_ALL, LC_BASE + ' fta-lc-dep');
      }, wait: 4600 },
      { line: lc.at('ft'), say: 'Sending money to friends or <b>cashing out</b> to a bank is a <b>funds transfer service</b>. It comes in three types, set by the size of each transfer.', run: function (a) {
        lcSet(a, '.gg', [0, 1, 2]);
        side(a, 'fta-lc-side', 'Funds transfer (資金移動業)', LC_FT.map(function (r) { return '<b>' + r[0] + '</b>: ' + r[1]; }));
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4400 },
      { line: lc.at('ag'), say: 'If Hoshi reads a user\'s bank balance or sends payment orders through the <b>bank\'s API</b>, it registers as an <b>electronic payment agency</b>.', run: function (a) {
        lcSet(a, '.gga', [0, 1, 2]);
        side(a, 'fta-lc-side', 'Electronic payment agency', ['Created by the 2017 change to the Banking Act.', 'It also needs a contract with each bank.',
          'The next lesson shows how bank APIs and consent work.']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4200 },
      { line: lc.at('cr'), say: 'Crypto exchanges register as <b>crypto-asset exchange</b> businesses. Since June 2023, <b>stablecoins</b> tied to the yen have their own rules too.', run: function (a) {
        lcSet(a, '.gga.', [0, 1, 2]);
        side(a, 'fta-lc-side', 'Crypto and stablecoins', ['Stablecoins are issued by banks, funds transfer firms or trust companies.', 'Firms that trade them for customers need their own registration.',
          'Hoshi leaves these out for now.']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4200 },
      { line: lc.at('cd'), say: '<b>Pay later</b> is credit. Depending on the scheme, it falls under the <b>Installment Sales Act</b> (METI, the trade ministry) or money-lending rules.', run: function (a) {
        lcSet(a, '.gga.a', [0, 1, 2, 3]);
        side(a, 'fta-lc-side', 'Credit and pay-later', ['How long the customer has to pay and who pays the shop change the answer.', 'Get legal advice before you design the product.']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4200 },
      { line: lc.at('aml', 'law'), say: 'Whatever the licence, the <b>anti-money laundering</b> duties come with it: check identities, keep records, report suspicious transactions.', run: function (a) {
        lcSet(a, '.gga.a', [0, 1, 2, 3]);
        side(a, 'fta-lc-side', 'AML duties', ['Japan\'s main law: the Act on Prevention of Transfer of Criminal Proceeds.', 'The fraud lesson shows how alerts and reports work.']);
        paint(a, LC_ALL, LC_BASE + ' fta-lc-aml');
      }, wait: 4200 },
      { line: lc.at('as'), say: 'Hoshi\'s plan: launch as a <b>prepaid</b> wallet, then register for <b>funds transfer</b> to add sending and cash-out, and offer pay-later through a licensed partner.', run: function (a) {
        lcSet(a, '.gga.a', [0, 1, 2, 3]);
        side(a, 'fta-lc-side', 'A phased plan', ['Phase 1: prepaid, fastest to launch.', 'Phase 2: funds transfer registration.', 'Phase 3: pay-later with a partner.']);
        paint(a, LC_ALL, LC_BASE + ' fta-lc-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Open APIs and consent ======================= */
  var oa = notes('open-banking-apis', [
    ['h1', '# Kakeibo+ (budget app) reads bank data'],
    ['old', 'Old way: scraping with the user\'s password'],
    ['new', 'Open API: the bank publishes APIs; the app registers'],
    ['b1', ''],
    ['h2', '# Consent'],
    ['cs', 'User logs in at the bank and picks the scopes'],
    ['tk', 'Bank issues tokens, never the password'],
    ['call', 'GET balances and transactions with the token'],
    ['pay', 'Payments need stronger checks each time'],
    ['b2', ''],
    ['h3', '# Run it well'],
    ['vol', 'Sync on open + nightly, not every hour'],
    ['rv', 'Consent can be revoked: handle it kindly']
  ]);
  var OA_USERS = 50000, OA_POLL = 24, OA_OPENS = 1.5, OA_NIGHT = 1;
  var OA_C1 = OA_USERS * OA_POLL, OA_C2 = OA_USERS * (OA_OPENS + OA_NIGHT);
  var OA_SAVE = Math.round((1 - OA_C2 / OA_C1) * 100);
  if (OA_C1 !== 1200000 || OA_C2 !== 125000 || OA_SAVE !== 90) throw new Error('open-banking-apis: data');
  var OA_ALL = ['fta-oa-u', 'fta-oa-app', 'fta-oa-bank', 'fta-oa-pw', 'fta-oa-cs', 'fta-oa-tok', 'fta-oa-rev', 'fta-oa-k0', 'fta-oa-k1', 'fta-oa-side', 'fta-oa-moral'];
  var OA_W = ['fta-oa-w0', 'fta-oa-w1'];
  var OA_TOP = 'fta-oa-u fta-oa-app fta-oa-bank fta-oa-side';
  var oaScopes = function (a, payOn) {
    a.text('fta-oa-cs', hd('Minato Bank · allow Kakeibo+ to') + li('<b>✓</b> Read balances') + li('<b>✓</b> Read transactions, last 12 months') +
      li(payOn ? '<b>✓</b> Make one payment of ¥12,000 (extra check)' : '<b>✗</b> Make payments (not asked)'));
  };
  S.push({
    level: 'adv', id: 'open-banking-apis', title: 'Open APIs and Consent', pillar: 'Open banking', file: 'open-apis.md',
    tag: 'With open APIs, an app reaches a bank account through <b>scoped, time-limited, revocable consent</b> instead of the user\'s password.',
    code: oa.code,
    html:
      svg(wire('fta-oa-w0', 'M 156 45 L 184 45', {}) + wire('fta-oa-w1', 'M 320 45 L 348 45', {})) +
      I('fta-oa-u', 20, 14, '<b>User</b><small>Aya, 34</small>', { w: 136, h: 62, cls: 'ftk-box gray hidden' }) +
      I('fta-oa-app', 184, 14, '<b>Kakeibo+</b><small>Budget app</small>', { w: 136, h: 62, cls: 'ftk-box green hidden' }) +
      I('fta-oa-bank', 348, 14, '<b>Minato Bank</b><small>Open API</small>', { w: 136, h: 62, cls: 'ftk-box amber hidden' }) +
      I('fta-oa-pw', 20, 96, 'The app stores Aya\'s bank login and password, and logs in as her', { w: 464, h: 50, cls: 'ftk-alert hidden' }) +
      I('fta-oa-cs', 20, 96, '', { w: 464, cls: 'card amber hidden' }) +
      I('fta-oa-tok', 20, 262, 'Access token: short-lived · refresh token: longer · both can be revoked', { w: 464, cls: 'ftk-tag green hidden' }) +
      I('fta-oa-rev', 20, 262, 'Token revoked → API says "unauthorised" → app asks Aya to reconnect', { w: 464, cls: 'ftk-tag red hidden' }) +
      I('fta-oa-k0', 20, 306, '<small>Sync every hour</small><b>' + num(OA_C1) + '</b><i>' + f('calls a day · {0} users × {1}', num(OA_USERS), OA_POLL) + '</i>', { w: 226, cls: 'ftk-kpi red hidden' }) +
      I('fta-oa-k1', 258, 306, '<small>On open + nightly</small><b>' + num(OA_C2) + '</b><i>' + f('calls a day · {0}% fewer', OA_SAVE) + '</i>', { w: 226, cls: 'ftk-kpi green hidden' }) +
      sideBox('fta-oa-side') +
      moral('fta-oa-moral', 'Consent is scoped, time-limited and revocable'),
    steps: [
      { line: oa.at('h1', 'old'), say: 'Aya uses Kakeibo+, a fictional budget app. The old way to get her bank data was <b>screen scraping</b>: the app kept her password and logged in as her.', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'Why scraping is risky', ['A leak exposes passwords that can move money.', 'The bank cannot tell the app from Aya.', 'A small screen change breaks the app.']);
        wires(a, OA_W, ''); paint(a, OA_ALL, OA_TOP + ' fta-oa-pw');
      }, wait: 4200 },
      { line: oa.at('new'), say: 'With an <b>open API</b>, the bank publishes a door built for apps. In Japan the app registers as an electronic payment agency and signs a contract with the bank.', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'Open API', ['The bank knows exactly which app is calling.', 'The app never sees the password.', 'Japan\'s 2017 Banking Act change pushed banks this way.']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP);
      }, wait: 4200 },
      { line: oa.at('h2', 'cs'), say: 'Kakeibo+ sends Aya to the <b>bank\'s own login</b>. There she sees exactly what the app asks for, the <b>scopes</b>, and approves.', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'Scopes', ['Ask only for what the feature needs.', 'A budget app needs to read, not to pay.', 'Aya can say yes to some scopes and no to others.']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs');
        a.send('fta-oa-app', 'fta-oa-bank', 'login at bank');
      }, wait: 4400 },
      { line: oa.at('tk'), say: 'The bank gives the app <b>tokens</b>: a short-lived access token and a longer refresh token. They work only for the approved scopes.', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'Tokens', ['Like a hotel key card: opens some doors, for a limited time.', 'Store them encrypted on the server, never in logs.']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs fta-oa-tok');
        a.send('fta-oa-bank', 'fta-oa-app', 'token', 'ok');
      }, wait: 4200 },
      { line: oa.at('call'), say: 'Now the app calls the API with the token to fetch <b>balances and transactions</b>, and turns them into Aya\'s monthly budget.', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'Data calls', ['GET /accounts, GET /transactions?from=…', 'Each call is logged by the bank, with the app\'s name.']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs fta-oa-tok');
        a.send('fta-oa-app', 'fta-oa-bank', 'GET balances'); a.later(800, function () { a.send('fta-oa-bank', 'fta-oa-app', 'data', 'ok'); });
      }, wait: 4000 },
      { line: oa.at('pay'), say: 'Moving money is riskier than reading. Each <b>payment</b> needs its own consent and an extra check, such as a one-time code.', run: function (a) {
        oaScopes(a, true);
        side(a, 'fta-oa-side', 'Payment initiation', ['The amount and the payee are shown at the bank.', 'Approval is for this payment only.']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs fta-oa-tok');
      }, wait: 4000 },
      { line: oa.at('h3', 'vol'), say: f('Banks limit calls. Syncing {0} users every hour is {1} calls a day. Syncing when Aya opens the app and once a night needs {2}: <b>{3}% fewer</b>.', num(OA_USERS), num(OA_C1), num(OA_C2), OA_SAVE), run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'Be a good API citizen', [f('{0} × ({1} opens + {2} nightly) = {3}.', num(OA_USERS), OA_OPENS, OA_NIGHT, num(OA_C2)), 'Some bank APIs charge per call or per month.']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-tok fta-oa-k0 fta-oa-k1');
      }, wait: 4400 },
      { line: oa.at('rv'), say: 'Aya can <b>revoke</b> consent in her bank app at any time. The next call fails, and Kakeibo+ must explain it calmly and offer to reconnect.', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'Revocation and expiry', ['Consents also expire and must be renewed.', 'Delete data you no longer have consent to keep.']);
        wires(a, OA_W, 'fta-oa-w0'); paint(a, OA_ALL, OA_TOP + ' fta-oa-rev fta-oa-k0 fta-oa-k1');
      }, wait: 4200 },
      { line: oa.at('h2', 'cs', 'tk'), say: 'Open APIs let fintechs build on bank data safely, because the bank stays in control of <b>who sees what, and for how long</b>.', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'Checklist', ['Registered and contracted with each bank.', 'Minimal scopes, tokens stored safely.', 'Calls kept within limits, revocation handled.']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs fta-oa-tok fta-oa-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Fraud and AML monitoring ======================= */
  var fm = notes('fraud-aml-monitoring', [
    ['h1', '# Transaction monitoring · one day'],
    ['sc', 'Rules + model give every payment a risk score 0–1'],
    ['base', '1,000,000 payments · 200 are fraud'],
    ['b1', ''],
    ['h2', '# Pick the alert threshold'],
    ['pr', 'Precision = fraud caught ÷ alerts'],
    ['rc', 'Recall = fraud caught ÷ all fraud'],
    ['cap', '20 analysts × 100 alerts = 2,000 a day'],
    ['b2', ''],
    ['h3', '# Beyond card fraud'],
    ['app', 'Scams: the customer is tricked into paying'],
    ['str', 'AML: alert → case → suspicious transaction report'],
    ['tune', 'Review the threshold every week']
  ]);
  var FM_PAY = 1000000, FM_FRAUD = 200, FM_CAP = 20 * 100, FM_AVG = 60000;
  /* thresholds: [score, alerts, fraud caught] */
  var FM_TH = [[0.9, 1000, 120], [0.7, 4000, 170], [0.8, 2000, 150]];
  var fmP = function (t) { return Math.round(t[2] * 10000 / t[1]) / 100; }, fmR = function (t) { return t[2] * 100 / FM_FRAUD; };
  var FM_MISS = FM_FRAUD - FM_TH[2][2], FM_MISS_YEN = FM_MISS * FM_AVG, FM_FALSE = FM_TH[2][1] - FM_TH[2][2];
  if (fmP(FM_TH[0]) !== 12 || fmR(FM_TH[0]) !== 60 || fmP(FM_TH[1]) !== 4.25 || fmR(FM_TH[1]) !== 85 || fmP(FM_TH[2]) !== 7.5 || fmR(FM_TH[2]) !== 75 ||
    FM_TH[2][1] !== FM_CAP || FM_TH[1][1] <= FM_CAP || FM_MISS_YEN !== 3000000 || FM_FALSE !== 1850 || FM_FRAUD * 100 / FM_PAY !== 0.02) throw new Error('fraud-aml-monitoring: data');
  var FM_AX = 40, FM_AW = 400, FM_BX = 130, FM_BK = 0.085;
  var fmX = function (s) { return FM_AX + Math.round(s * FM_AW); };
  var FM_K = ids('fta-fm-k', 4);
  var FM_ALL = ['fta-fm-ax', 'fta-fm-l0', 'fta-fm-l1', 'fta-fm-th', 'fta-fm-base'].concat(FM_K, ['fta-fm-bl', 'fta-fm-bar', 'fta-fm-capl', 'fta-fm-capt', 'fta-fm-rule', 'fta-fm-side', 'fta-fm-moral']);
  var FM_AXIS = 'fta-fm-ax fta-fm-l0 fta-fm-l1 fta-fm-base fta-fm-side';
  var FM_CAPS = 'fta-fm-bl fta-fm-bar fta-fm-capl fta-fm-capt';
  /* t: index of the threshold shown (-1 none) */
  var fmSet = function (a, t) {
    if (t < 0) return;
    var th = FM_TH[t], over = th[1] > FM_CAP;
    a.move('fta-fm-th', fmX(th[0]) - 50, 44);
    a.text('fta-fm-th', f('cut-off {0}', th[0].toFixed(1)));
    a.text('fta-fm-k0', '<small>Alerts</small><b>' + num(th[1]) + '</b>');
    a.text('fta-fm-k1', '<small>Fraud caught</small><b>' + num(th[2]) + '</b>');
    a.text('fta-fm-k2', '<small>Precision</small><b>' + fmP(th) + '%</b>');
    a.text('fta-fm-k3', '<small>Recall</small><b>' + fmR(th) + '%</b>');
    a.css('fta-fm-bar', 'width', Math.round(th[1] * FM_BK) + 'px');
    a.text('fta-fm-bar', num(th[1]));
    tone(a, 'fta-fm-bar', over ? 'red' : 'green');
  };
  S.push({
    level: 'adv', id: 'fraud-aml-monitoring', title: 'Fraud and AML Monitoring', pillar: 'Risk', file: 'monitoring.md',
    tag: 'Every payment gets a risk score. Where you set the <b>cut-off</b> trades fraud caught against alerts your team can handle.',
    code: fm.code,
    html:
      I('fta-fm-ax', FM_AX, 34, '', { w: FM_AW, h: 4, cls: 'ftk-axis hidden' }) +
      I('fta-fm-l0', FM_AX - 20, 14, '0 · safe', { w: 70, cls: 'ftk-lab hidden' }) +
      I('fta-fm-l1', FM_AX + FM_AW - 50, 14, 'risky · 1', { w: 70, cls: 'ftk-lab hidden' }) +
      I('fta-fm-th', fmX(0.9) - 50, 44, '', { w: 100, cls: 'ftk-tag amber hidden' }) +
      I('fta-fm-base', 20, 84, f('{0} payments a day · {1} are fraud ({2}%)', num(FM_PAY), FM_FRAUD, FM_FRAUD * 100 / FM_PAY), { w: 464, cls: 'ftk-tag gray hidden' }) +
      FM_K.map(function (id, k) { return I(id, 20 + k * 118, 128, '', { w: 110, cls: 'ftk-kpi ' + ['amber', 'green', 'blue', 'purple'][k] + ' hidden' }); }).join('') +
      I('fta-fm-bl', 20, 232, 'Alerts a day', { w: 100, cls: 'ftk-lab fta-rl hidden' }) +
      I('fta-fm-bar', FM_BX, 222, '', { w: 100, h: 34, cls: 'ftk-bar green hidden' }) +
      I('fta-fm-capl', FM_BX + Math.round(FM_CAP * FM_BK) - 1, 214, '', { w: 3, h: 50, cls: 'ftk-axis hidden' }) +
      I('fta-fm-capt', FM_BX + Math.round(FM_CAP * FM_BK) - 70, 268, f('Team capacity {0}', num(FM_CAP)), { w: 140, cls: 'ftk-lab hidden' }) +
      I('fta-fm-rule', 20, 300, 'Rule: new payee + over ¥100,000 + customer aged 70+ → hold and call', { w: 464, h: 50, cls: 'ftk-alert hidden' }) +
      sideBox('fta-fm-side') +
      moral('fta-fm-moral', 'Tune to capacity, measure both precision and recall'),
    steps: [
      { line: fm.at('h1', 'sc'), say: 'Tsubame Money\'s monitoring gives every payment a <b>risk score</b> from 0 to 1, using rules and a machine-learning model, in real time.', run: function (a) {
        fmSet(a, 0);
        side(a, 'fta-fm-side', 'Signals', ['Amount and shop compared with the customer\'s habits.', 'New device, new country, many payments in minutes.',
          'Rules catch known patterns; the model finds new mixes.']);
        paint(a, FM_ALL, 'fta-fm-ax fta-fm-l0 fta-fm-l1 fta-fm-side');
      }, wait: 4000 },
      { line: fm.at('base'), say: f('Out of {0} payments a day, only <b>{1}</b> are fraud: {2}%. Finding them is a needle-in-a-haystack problem.', num(FM_PAY), FM_FRAUD, FM_FRAUD * 100 / FM_PAY), run: function (a) {
        fmSet(a, 0);
        side(a, 'fta-fm-side', 'Rare events', ['Even a good model flags many honest payments.', 'Accuracy is useless here: "never fraud" is 99.98% accurate.']);
        paint(a, FM_ALL, FM_AXIS);
      }, wait: 4000 },
      { line: fm.at('h2', 'pr', 'rc'), say: f('With a cut-off of 0.9 there are {0} alerts and {1} real frauds among them: <b>precision</b> {2}%, <b>recall</b> {3}%.', num(FM_TH[0][1]), FM_TH[0][2], fmP(FM_TH[0]), fmR(FM_TH[0])), run: function (a) {
        fmSet(a, 0);
        side(a, 'fta-fm-side', 'Two measures', ['<b>Precision</b>: how many alerts were real fraud.', '<b>Recall</b>: how much of all fraud we caught.',
          f('{0} of {1} frauds were missed.', FM_FRAUD - FM_TH[0][2], FM_FRAUD)]);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' '));
      }, wait: 4400 },
      { line: fm.at('cap'), say: f('Lower the cut-off to 0.7: recall rises to {0}%, but {1} alerts arrive a day, twice what the team of 20 can review.', fmR(FM_TH[1]), num(FM_TH[1][1])), run: function (a) {
        fmSet(a, 1);
        side(a, 'fta-fm-side', 'Capacity', ['Unreviewed alerts are worse than no alerts: real fraud waits in the queue.', f('Precision drops to {0}%.', fmP(FM_TH[1]))]);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS);
      }, wait: 4400 },
      { line: fm.at('cap'), say: f('A cut-off of 0.8 gives exactly {0} alerts, the team\'s capacity, and catches {1} frauds: recall {2}%.', num(FM_TH[2][1]), FM_TH[2][2], fmR(FM_TH[2])), run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', 'The working point', [f('Precision {0}%, recall {1}%.', fmP(FM_TH[2]), fmR(FM_TH[2])), 'A better model moves both numbers up; a threshold only trades one for the other.']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS);
        a.flash('fta-fm-bar');
      }, wait: 4400 },
      { line: fm.at('rc'), say: f('The cost of the choice: {0} missed frauds at about {1} each is {2} a day, and {3} honest payments were stopped.', FM_MISS, yen(FM_AVG), yen(FM_MISS_YEN), num(FM_FALSE)), run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', 'Both errors cost money', ['Missed fraud: losses and refunds.', 'False alerts: annoyed customers, lost sales, analyst time.']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS);
      }, wait: 4200 },
      { line: fm.at('h3', 'app'), say: 'In a <b>scam</b>, the customer sends the money themselves, so card checks do not help. Rules look at the payee, the amount and the customer.', run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', 'Scams', ['In Japan, phone scams aimed at older people are a big problem.', 'A short hold and a call can stop the payment in time.']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS + ' fta-fm-rule');
      }, wait: 4200 },
      { line: fm.at('str'), say: 'For <b>money laundering</b>, alerts become cases. If the analyst still has doubts, the firm files a <b>suspicious transaction report</b> and does not warn the customer.', run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', 'AML cases', ['Patterns: many small deposits, quick in-and-out, mule accounts.', 'In Japan, reports reach JAFIC, the financial intelligence unit at the National Police Agency.']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS);
      }, wait: 4400 },
      { line: fm.at('tune'), say: 'Fraudsters adapt, so the work never ends: review the cut-off, the rules and the model every week, using the analysts\' decisions as new labels.', run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', 'Weekly review', ['Precision, recall, alert volume, losses.', 'Which rules fire but never catch fraud? Remove them.']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS + ' fta-fm-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 4. AI credit scoring ======================= */
  var cs = notes('ai-credit-scoring', [
    ['h1', '# Kumo Lend · ¥300,000 loans to small shops'],
    ['bd', 'Model sorts 10,000 applicants a month into bands A–E'],
    ['b1', ''],
    ['h2', '# Profit per loan, per band'],
    ['rev', 'Interest and fees ¥36,000 · cost ¥6,000'],
    ['el', 'Expected loss = PD × ¥300,000 × 80%'],
    ['cut', 'Approve bands where profit > 0'],
    ['b2', ''],
    ['h3', '# Responsible AI'],
    ['why', 'Explain each decline in plain words'],
    ['fair', 'Check approval rates across groups'],
    ['drift', 'Watch real defaults against the forecast']
  ]);
  var CS_LOAN = 300000, CS_LGD = 80, CS_REV = 36000, CS_COST = 6000;
  /* bands: [band, applicants, PD %] */
  var CS = [['A', 2000, 1], ['B', 2500, 2], ['C', 2500, 4], ['D', 2000, 8], ['E', 1000, 16]];
  var csEL = function (pd) { return pd * CS_LOAN * CS_LGD / 10000; };
  var csProfit = function (pd) { return CS_REV - CS_COST - csEL(pd); };
  var CS_P = CS.map(function (r) { return csProfit(r[2]); });
  var csBook = function (pds) {
    var out = { n: 0, def: 0, tot: 0 };
    CS.forEach(function (r, k) { if (csProfit(pds[k]) > 0) { out.n += r[1]; out.def += r[1] * pds[k] / 100; out.tot += r[1] * csProfit(pds[k]); } });
    return out;
  };
  var CS_PD = CS.map(function (r) { return r[2]; }), CS_PD2 = CS_PD.slice(); CS_PD2[3] = 16;
  var CS_B1 = csBook(CS_PD), CS_B2 = csBook(CS_PD2);
  if (sum(CS.map(function (r) { return r[1]; })) !== 10000 || CS_P.join() !== '27600,25200,20400,10800,-8400' || CS_B1.n !== 9000 || CS_B1.def !== 330 ||
    CS_B1.tot !== 190800000 || csProfit(16) !== -8400 || CS_B2.n !== 7000 || CS_B2.tot !== 169200000) throw new Error('ai-credit-scoring: data');
  var CS_Z = 230, CS_K = 0.0075, CS_Y0 = 60, CS_DY = 44;
  var csW = function (v) { return Math.max(4, Math.round(Math.abs(v) * CS_K)); };
  var CS_L = ids('fta-cs-l', 5), CS_B = ids('fta-cs-b', 5);
  var CS_ALL = CS_L.concat(CS_B, ['fta-cs-cap', 'fta-cs-zero', 'fta-cs-tot', 'fta-cs-why', 'fta-cs-side', 'fta-cs-moral']);
  /* bars for bands 0..n-1 with the given PDs */
  var csBars = function (a, pds) {
    CS.forEach(function (r, k) {
      var p = csProfit(pds[k]), w = csW(p);
      a.css('fta-cs-b' + k, 'width', w + 'px');
      a.move('fta-cs-b' + k, p >= 0 ? CS_Z : CS_Z - w, CS_Y0 + k * CS_DY);
      a.text('fta-cs-b' + k, yen(p));
      a.text('fta-cs-l' + k, f('<b>{0}</b> · {1} · PD {2}%', r[0], num(r[1]), pds[k]));
      tone(a, 'fta-cs-b' + k, p > 0 ? 'green' : 'red');
    });
  };
  var csTot = function (a, b) { a.text('fta-cs-tot', f('Approve <b>{0}</b> loans · expected defaults {1} · contribution <b>¥{2}M</b> a month', num(b.n), num(b.def), num(b.tot / 1e6, 1))); };
  var csShow = function (n, extra) { return ['fta-cs-cap fta-cs-zero fta-cs-side'].concat(CS_L, CS_B.slice(0, n)).join(' ') + ' ' + (extra || ''); };
  S.push({
    level: 'adv', id: 'ai-credit-scoring', title: 'AI Credit Scoring', pillar: 'Digital & AI', file: 'credit-scoring.md',
    tag: 'A credit model sorts applicants by risk. Lend where the <b>expected profit</b> is positive, and keep every decision <b>explainable and fair</b>.',
    code: cs.code,
    html:
      I('fta-cs-cap', 20, 22, 'Band · applicants · chance of default (PD) · profit per loan', { w: 464, cls: 'ftk-cap hidden' }) +
      I('fta-cs-zero', CS_Z - 1, CS_Y0 - 6, '', { w: 2, h: 5 * CS_DY + 2, cls: 'ftk-axis hidden' }) +
      CS.map(function (r, k) {
        return I('fta-cs-l' + k, 4, CS_Y0 + k * CS_DY + 8, '', { w: 150, cls: 'ftk-lab fta-rl hidden' }) +
          I('fta-cs-b' + k, CS_Z, CS_Y0 + k * CS_DY, '', { w: csW(CS_P[k]), h: 32, cls: 'ftk-bar green hidden' });
      }).join('') +
      I('fta-cs-tot', 20, 290, '', { w: 464, cls: 'ftk-tag blue hidden' }) +
      I('fta-cs-why', 20, 338, 'Declined: income dips every month · trading under one year · high existing debt', { w: 464, h: 50, cls: 'ftk-alert hidden' }) +
      sideBox('fta-cs-side') +
      moral('fta-cs-moral', 'Lend where the expected profit is positive, explain every decision'),
    steps: [
      { line: cs.at('h1', 'bd'), say: 'Kumo Lend, a fictional online lender, makes <b>¥300,000</b> loans to small shops. A model sorts each month\'s 10,000 applicants into five <b>risk bands</b>.', run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', 'The model', ['Inputs: sales data from the shop\'s payment terminal, bank cash flow (with consent), years trading.',
          '<b>PD</b>: probability of default, the chance a borrower does not repay.']);
        paint(a, CS_ALL, csShow(0));
      }, wait: 4400 },
      { line: cs.at('h2', 'rev', 'el'), say: f('Each loan earns {0} and costs {1} to run. The <b>expected loss</b> is PD × the loan × the share lost when a loan defaults ({2}%).', yen(CS_REV), yen(CS_COST), CS_LGD), run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', 'Expected loss', [f('Band A: 1% × ¥300,000 × 80% = <b>{0}</b>.', yen(csEL(1))), f('Band E: 16% × ¥300,000 × 80% = <b>{0}</b>.', yen(csEL(16)))]);
        paint(a, CS_ALL, csShow(0));
      }, wait: 4400 },
      { line: cs.at('el'), say: f('Profit per loan falls as risk rises: {0} in band A, {1} in band C.', yen(CS_P[0]), yen(CS_P[2])), run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', 'Profit per loan', ['Profit = 36,000 − 6,000 − expected loss.', 'Higher bands still earn the same interest here; some lenders price by band instead.']);
        paint(a, CS_ALL, csShow(3));
      }, wait: 4000 },
      { line: cs.at('el'), say: f('Band D still earns {0}. In band E, expected losses are larger than the income: <b>{1}</b> on every loan.', yen(CS_P[3]), yen(CS_P[4])), run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', 'Where it turns', ['Break-even PD: the loss that eats the whole margin.', '30,000 ÷ 240,000 = <b>12.5%</b>.']);
        paint(a, CS_ALL, csShow(5));
        a.flash('fta-cs-b4');
      }, wait: 4200 },
      { line: cs.at('cut'), say: f('So Kumo approves bands A to D: <b>{0}</b> loans a month, about {1} expected defaults, and ¥{2} million of contribution.', num(CS_B1.n), num(CS_B1.def), num(CS_B1.tot / 1e6, 1)), run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', 'The cut-off', ['Decline band E, or offer a smaller loan.', 'Defaults are expected, not failures: they are priced in.']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot'));
      }, wait: 4400 },
      { line: cs.at('h3', 'why'), say: 'A declined shop owner deserves a reason. The model gives the <b>main factors</b> behind each decision, written in plain words.', run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', 'Explainability', ['Reason codes come from the model\'s top factors.', 'Staff must be able to check and override a decision.']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot fta-cs-why'));
      }, wait: 4200 },
      { line: cs.at('fair'), say: 'Check that approval rates do not differ unfairly across groups. Leave out sensitive data, and watch for <b>proxies</b> such as address that stand in for it.', run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', 'Fairness', ['Compare approval and default rates by region, age band, gender.', 'A gap needs an explanation based on real repayment risk.']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot'));
      }, wait: 4200 },
      { line: cs.at('drift'), say: f('A downturn hits. Real defaults in band D double to {0}%, and each loan there now loses {1}. Kumo moves the cut-off: {2} loans, ¥{3} million.', CS_PD2[3], yen(csProfit(CS_PD2[3])), num(CS_B2.n), num(CS_B2.tot / 1e6, 1)), run: function (a) {
        csBars(a, CS_PD2); csTot(a, CS_B2);
        side(a, 'fta-cs-side', 'Model drift', ['Compare forecast and real defaults by band every month.', 'Retrain when the world changes; the past no longer describes it.']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot'));
        a.flash('fta-cs-b3');
      }, wait: 4600 },
      { line: cs.at('h2', 'cut', 'drift'), say: 'A good credit model is not a one-off project: it is a <b>decision system</b> with a cut-off, explanations, fairness checks and monitoring.', run: function (a) {
        csBars(a, CS_PD2); csTot(a, CS_B2);
        side(a, 'fta-cs-side', 'Owners', ['Risk team: cut-off and limits.', 'Data science: model and monitoring.', 'Compliance: explanations and fairness.']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot fta-cs-moral'));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-fintech-licences': {
      facts: [
        ['FSA (金融庁)', 'The Financial Services Agency, which supervises banks, payments, crypto and securities in Japan'],
        ['Payment Services Act (資金決済法)', 'Covers prepaid payment instruments, funds transfer services, crypto assets and stablecoins'],
        ['Funds transfer service (資金移動業)', 'Moving money for customers; three types by the size of each transfer'],
        ['Electronic payment agency (電子決済等代行業)', 'Apps that reach bank accounts through bank APIs on a customer\'s behalf'],
        ['Act on Prevention of Transfer of Criminal Proceeds (犯罪収益移転防止法)', 'Japan\'s main anti-money laundering law: identity checks, records, reports']
      ],
      pitfalls: [
        'Adding a "small" feature such as cash-out that quietly needs a different licence.',
        'Assuming a partner\'s licence covers everything you do; check the exact scope.',
        'Treating rules as fixed: they change, so note the date of every legal check.'
      ],
      uses: [
        'Product teams map each feature to a licence before writing a plan.',
        'Investors ask which registrations a start-up holds and which it needs.',
        'Retailers launching wallets start with prepaid, the lightest option.'
      ],
      interview: [
        { q: 'A wallet lets users top up and pay in shops. Later it adds cash-out. What changes?', a: 'Top-up and spend with no cash-out fits prepaid payment instruments. Cash-out and sending money make it a funds transfer service, which needs registration and different protections.' },
        { q: 'Why does an app that reads bank balances need to register in Japan?', a: 'Since the 2017 Banking Act change, firms that reach bank accounts on a customer\'s behalf register as electronic payment agencies and sign contracts with each bank.' }
      ]
    },
    'open-banking-apis': {
      facts: [
        ['Screen scraping', 'Logging in to a bank website as the user with their stored password'],
        ['Scope', 'A named permission, such as "read balances"'],
        ['Access token', 'A short-lived key that lets an app call an API within its scopes'],
        ['Refresh token', 'A longer-lived key used to get new access tokens without a new login'],
        ['Revocation', 'The user withdraws consent; the tokens stop working']
      ],
      pitfalls: [
        'Asking for every scope "just in case"; users refuse and banks push back.',
        'Logging tokens or storing them unencrypted.',
        'Polling far more often than needed and hitting the bank\'s limits.'
      ],
      uses: [
        'Budget and accounting apps import bank transactions automatically.',
        'Lenders read cash flow, with consent, to decide on small-business loans.',
        'Wallets top up from a bank account through a payment API.'
      ],
      interview: [
        { q: 'Why are open APIs safer than screen scraping?', a: 'The app never holds the password, the bank knows which app is calling, consent is limited to scopes and time, and the user can revoke it.' },
        { q: 'How do you handle a revoked consent?', a: 'Treat the unauthorised response as expected, stop syncing, tell the user calmly and offer to reconnect, and delete data you may no longer keep.' }
      ]
    },
    'fraud-aml-monitoring': {
      facts: [
        ['Precision', 'Share of alerts that were real fraud'],
        ['Recall', 'Share of all fraud that raised an alert'],
        ['Scam (authorised fraud)', 'The customer is tricked into making the payment themselves'],
        ['Money mule', 'An account used to pass on stolen or criminal money'],
        ['STR', 'Suspicious transaction report filed with the authorities']
      ],
      pitfalls: [
        'Measuring accuracy on rare events: a model that never alerts looks 99.98% accurate.',
        'Setting the threshold without looking at analyst capacity.',
        'Telling a customer they are under an AML investigation ("tipping off").'
      ],
      uses: [
        'Fraud teams tune thresholds weekly against losses and alert volume.',
        'Banks hold large first-time payments to new payees for a call-back.',
        'AML teams look for mule networks with graph analysis.'
      ],
      interview: [
        { q: 'How would you choose a fraud alert threshold?', a: 'Find the cut-off whose alert volume the team can review, then compare precision, recall and the cost of misses versus false alerts. Improve the model to move both up.' },
        { q: 'Why is a scam harder to stop than card fraud?', a: 'The real customer authorises the payment, so device and identity checks pass. You need behaviour signals such as a new payee, an unusual amount or an ongoing call.' }
      ]
    },
    'ai-credit-scoring': {
      facts: [
        ['PD', 'Probability of default: the chance a borrower does not repay'],
        ['LGD', 'Loss given default: the share of the loan lost when it defaults'],
        ['Expected loss', 'PD × exposure × LGD'],
        ['Reason codes', 'The main factors behind a credit decision, given to the applicant'],
        ['Model drift', 'The model\'s forecasts stop matching reality as conditions change']
      ],
      pitfalls: [
        'Choosing the cut-off by approval rate instead of expected profit.',
        'Using a proxy for sensitive data (such as address) without checking its effect.',
        'Never comparing forecast defaults with real ones until losses arrive.'
      ],
      uses: [
        'Online lenders decide small-business loans in minutes from payment and bank data.',
        'Card issuers set credit limits by risk band.',
        'In Japan, consumer loans from money lenders are capped at one third of annual income, so models also check total borrowing.'
      ],
      interview: [
        { q: 'PD 8%, loan ¥300,000, LGD 80%, margin after costs ¥30,000. Lend?', a: 'Expected loss is 8% × 300,000 × 80% = ¥19,200, so the expected profit is ¥10,800: yes, if the PD is reliable.' },
        { q: 'How do you keep an AI credit model fair?', a: 'Exclude sensitive attributes, test for proxies, compare approval and default rates across groups, give reasons for declines and let people review decisions.' }
      ]
    }
  });
})();
