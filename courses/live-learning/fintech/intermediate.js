/* FinTech & Digital Banking track: Intermediate lessons (level 'mid').
 * The onboarding funnel and eKYC, the systems behind an embedded card (sample architecture), and a KPI dashboard.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial or legal advice.
 * CSS: core.css (shared kit classes ftk-) and intermediate.css (ids and classes ftm-). */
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

  /* ======================= 1. Onboarding funnel and eKYC ======================= */
  var ob = notes('digital-onboarding-funnel', [
    ['h1', '# Onboarding funnel · Tsubame Money, one month'],
    ['in', 'App installs → sign-up started'],
    ['id', 'ID check (eKYC) submitted'],
    ['ok', 'Approved: screening, fraud checks, manual review'],
    ['fd', 'First money in (deposit or salary set up)'],
    ['ac', 'Active after 30 days'],
    ['b1', ''],
    ['h2', '# Read the funnel'],
    ['cv', 'Step conversion = next step ÷ this step'],
    ['lk', 'Fix the biggest leak first'],
    ['b2', ''],
    ['h3', '# eKYC in Japan'],
    ['jp', 'ID photo + selfie, or reading the My Number Card chip'],
    ['rl', 'Make checks easier, never weaker']
  ]);
  /* [stage, people this month] */
  var OB = [['App installs', 80000], ['Sign-up started', 40000], ['ID submitted', 25000], ['Approved', 20000], ['First money in', 16000], ['Active at day 30', 12000]];
  var OB_N = OB.map(function (r) { return r[1]; });
  var OB_FIX = 30000; /* ID submitted after the capture fix; later step rates stay the same */
  var OB_AFTER = OB_N.map(function (v, k) { return k < 2 ? v : 0; });
  OB_AFTER[2] = OB_FIX;
  for (var obk = 3; obk < OB_N.length; obk++) OB_AFTER[obk] = OB_AFTER[obk - 1] * OB_N[obk] / OB_N[obk - 1];
  var obPct = function (arr, k) { return k ? Math.round(arr[k] * 1000 / arr[k - 1]) / 10 : 100; };
  var OB_LOSS = OB_N.map(function (v, k) { return k ? OB_N[k - 1] - v : 0; });
  var OB_LEAK = OB_LOSS.indexOf(Math.max.apply(null, OB_LOSS.slice(2)));
  if (OB_N[5] * 100 / OB_N[0] !== 15 || obPct(OB_N, 2) !== 62.5 || obPct(OB_N, 3) !== 80 || OB_LEAK !== 2 || OB_LOSS[2] !== 15000 ||
    OB_AFTER[3] !== 24000 || OB_AFTER[4] !== 19200 || OB_AFTER[5] !== 14400 || OB_AFTER[5] - OB_N[5] !== 2400) throw new Error('digital-onboarding-funnel: data');
  var OB_X = 170, OB_MAXW = 220, OB_Y0 = 56, OB_DY = 46;
  var obW = function (v) { return Math.round(v * OB_MAXW / OB_N[0]); };
  var OB_L = ids('ftm-ob-l', 6), OB_B = ids('ftm-ob-b', 6), OB_V = ids('ftm-ob-v', 6);
  var OB_ALL = OB_L.concat(OB_B, OB_V, ['ftm-ob-cap', 'ftm-ob-alert', 'ftm-ob-gain', 'ftm-ob-side', 'ftm-ob-moral']);
  /* arr = counts; leak = colour the leak row red; fixed = colour the improved rows green */
  var obRows = function (a, arr, leak, fixed) {
    arr.forEach(function (v, k) {
      a.css('ftm-ob-b' + k, 'width', obW(v) + 'px');
      a.text('ftm-ob-v' + k, num(v) + (k ? ' · ' + obPct(arr, k) + '%' : ''));
      tone(a, 'ftm-ob-b' + k, (leak && k === OB_LEAK) ? 'red' : (fixed && k >= OB_LEAK) ? 'green' : 'blue');
    });
  };
  var obShow = function (n, extra) { return ['ftm-ob-cap ftm-ob-side'].concat(OB_L.slice(0, n), OB_B.slice(0, n), OB_V.slice(0, n)).join(' ') + ' ' + (extra || ''); };
  S.push({
    level: 'mid', id: 'digital-onboarding-funnel', title: 'Digital Onboarding and eKYC', pillar: 'Process', file: 'onboarding.md',
    tag: 'Every sign-up passes a chain of steps from install to active. Measure each one, then fix the <b>biggest leak</b> without weakening the checks.',
    code: ob.code,
    html:
      I('ftm-ob-cap', 20, 18, 'One month of sign-ups: people at each step · step conversion', { w: 464, cls: 'ftk-cap hidden' }) +
      OB.map(function (r, k) {
        var y = OB_Y0 + k * OB_DY;
        return I('ftm-ob-l' + k, 20, y + 8, r[0], { w: 142, cls: 'ftk-lab ftm-rl hidden' }) +
          I('ftm-ob-b' + k, OB_X, y, '', { w: obW(r[1]), h: 32, cls: 'ftk-bar blue hidden' }) +
          I('ftm-ob-v' + k, OB_X + OB_MAXW + 8, y + 8, num(r[1]), { w: 98, cls: 'ftk-lab ftm-nl hidden' });
      }).join('') +
      I('ftm-ob-alert', 20, 334, f('Biggest leak: {0} people stop at the ID check', num(OB_LOSS[OB_LEAK])), { w: 464, h: 44, cls: 'ftk-alert hidden' }) +
      I('ftm-ob-gain', 20, 340, f('After the fix: {0} active users a month (+{1})', num(OB_AFTER[5]), num(OB_AFTER[5] - OB_N[5])), { w: 464, cls: 'ftk-tag green hidden' }) +
      sideBox('ftm-ob-side') +
      moral('ftm-ob-moral', 'Measure every step, fix the biggest leak, keep the checks strong'),
    steps: [
      { line: ob.at('h1', 'in'), say: f('Last month {0} people installed the Tsubame Money app, but only {1} <b>started signing up</b>: half are gone before the first screen.', num(OB_N[0]), num(OB_N[1])), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', 'Onboarding', ['Turns a download into a <b>verified, active</b> customer.', 'Ask for little at first: phone number, email, a passcode.',
          'Every extra screen loses some people.']);
        paint(a, OB_ALL, obShow(2));
      }, wait: 4000 },
      { line: ob.at('id'), say: f('Next comes the identity check, done online: <b>eKYC</b>. Only {0} of the {1} sent their ID, a step conversion of {2}%.', num(OB_N[2]), num(OB_N[1]), obPct(OB_N, 2)), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', 'eKYC (electronic KYC)', ['<b>KYC</b>: know your customer, a legal duty before opening an account.',
          'Online, the user photographs an ID card and a selfie, or lets the phone read the chip in their ID card.']);
        paint(a, OB_ALL, obShow(3));
        a.flash('ftm-ob-b2');
      }, wait: 4200 },
      { line: ob.at('ok'), say: f('{0} are <b>approved</b>. The rest fail sanctions screening or fraud checks, or wait in a manual review queue.', num(OB_N[3])), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', 'Behind "approved"', ['<b>Screening</b>: is the person on a sanctions or high-risk list?', '<b>Fraud checks</b>: fake IDs, one face on many accounts, risky devices.',
          '<b>Manual review</b>: a person looks at unclear cases.']);
        paint(a, OB_ALL, obShow(4));
        a.flash('ftm-ob-b3');
      }, wait: 4000 },
      { line: ob.at('fd'), say: f('An approved account earns nothing until money arrives. {0} make a <b>first deposit</b> or move their salary.', num(OB_N[4])), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', 'First money in', ['A welcome screen that links a bank account or sets up salary payment.', 'Some apps give a small bonus for the first top-up; count it in CAC.']);
        paint(a, OB_ALL, obShow(5));
        a.flash('ftm-ob-b4');
      }, wait: 4000 },
      { line: ob.at('ac'), say: f('After 30 days, {0} are still <b>active</b>: {1}% of installs. That is the number the business case needs.', num(OB_N[5]), OB_N[5] * 100 / OB_N[0]), run: function (a) {
        obRows(a, OB_N, false, false);
        side(a, 'ftm-ob-side', 'Active, not just open', ['Define "active" once, for example one payment in the month, and keep it.',
          'This links straight to the CAC lesson: spend is divided by active customers.']);
        paint(a, OB_ALL, obShow(6));
        a.flash('ftm-ob-b5');
      }, wait: 4000 },
      { line: ob.at('h2', 'cv', 'lk'), say: f('Read each <b>step conversion</b>, and count the people lost. After sign-up starts, the ID step loses the most: <b>{0}</b> people.', num(OB_LOSS[OB_LEAK])), run: function (a) {
        obRows(a, OB_N, true, false);
        side(a, 'ftm-ob-side', 'People lost per step', [f('Sign-up → ID: <b>{0}</b>', num(OB_LOSS[2])), f('ID → approved: {0}', num(OB_LOSS[3])),
          f('Approved → first money: {0} · → active: {1}', num(OB_LOSS[4]), num(OB_LOSS[5]))]);
        paint(a, OB_ALL, obShow(6, 'ftm-ob-alert'));
      }, wait: 4400 },
      { line: ob.at('h3', 'jp'), say: 'Session recordings show why: blurry ID photos, glare, and people who give up when the selfie check fails twice.', run: function (a) {
        obRows(a, OB_N, true, false);
        side(a, 'ftm-ob-side', 'eKYC in Japan', ['Common methods: an ID photo plus a selfie, or reading the IC chip of the <b>My Number Card</b> with the phone.',
          'Japan is moving towards chip reading, which is harder to fake.']);
        paint(a, OB_ALL, obShow(6, 'ftm-ob-alert'));
      }, wait: 4200 },
      { line: ob.at('rl'), say: f('Tsubame adds live guidance and the chip-reading option. ID submission rises to {0}%, and with the same later rates, active users grow to <b>{1}</b>.', obPct(OB_AFTER, 2), num(OB_AFTER[5])), run: function (a) {
        obRows(a, OB_AFTER, false, true);
        side(a, 'ftm-ob-side', 'Easier, not weaker', ['Guide the camera: "move closer", "too much glare".', 'Offer the chip read as a faster path.',
          'Screening and fraud rules stay exactly the same.']);
        paint(a, OB_ALL, obShow(6, 'ftm-ob-gain'));
        a.flash('ftm-ob-gain');
      }, wait: 4600 },
      { line: ob.at('h2', 'lk', 'rl'), say: 'Treat onboarding as a product of its own: one funnel chart, a weekly review, and one owner for each step.', run: function (a) {
        obRows(a, OB_AFTER, false, true);
        side(a, 'ftm-ob-side', 'Watch next', ['Fraud rate of new accounts: a smoother flow must not let more fraud in.',
          'Time to approve, and the size of the manual review queue.']);
        paint(a, OB_ALL, obShow(6, 'ftm-ob-gain ftm-ob-moral'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Systems behind an embedded card ======================= */
  var ar = notes('embedded-card-architecture', [
    ['h1', '# Mochi Market card · sample architecture'],
    ['own', 'Brand app · BaaS platform · partner bank'],
    ['kyc', 'Sign-up: app → BaaS API → KYC vendor'],
    ['led', 'Ledger: every balance, in double entry'],
    ['b1', ''],
    ['h2', '# One card payment'],
    ['path', 'Shop → card network → processor → auth service'],
    ['dec', 'Auth: fraud score + balance check → approve'],
    ['hold', 'Approved amount is held, not yet moved'],
    ['set', 'Next day: settlement file turns holds into postings'],
    ['b2', ''],
    ['h3', '# Data'],
    ['dw', 'Events → warehouse → KPIs, reports, reconciliation']
  ]);
  /* boxes: [name, role, column, row, tone] */
  var AR = [
    ['Mochi Market app', 'Brand: screens and customers', 0, 0, 'green'],
    ['BaaS API', 'Kumo Rails: accounts, cards', 1, 0, 'blue'],
    ['KYC vendor', 'ID and selfie checks', 2, 0, 'purple'],
    ['Card processor', 'Handles card messages', 0, 1, 'gray'],
    ['Auth service', 'Approve or decline', 1, 1, 'blue'],
    ['Fraud engine', 'Scores each payment', 2, 1, 'purple'],
    ['Card network', 'Routes between banks', 0, 2, 'gray'],
    ['Ledger', 'Every balance, double entry', 1, 2, 'blue'],
    ['Data warehouse', 'Reports and KPIs', 2, 2, 'purple'],
    ['Shop & acquirer', 'Where the card is used', 0, 3, 'gray'],
    ['Partner bank', 'Licence, pooled money', 1, 3, 'amber']
  ];
  var AR_X = [20, 184, 348], AR_Y = [14, 104, 194, 284], AR_W = 136, AR_H = 62;
  /* time budget of the BaaS side, ms (example figures) */
  var AR_LAT = [['Auth service', 30], ['Fraud score', 60], ['Ledger check', 20]], AR_BUDGET = 300, AR_AMT = 3200;
  var AR_LT = sum(AR_LAT.map(function (r) { return r[1]; }));
  if (AR.length !== 11 || AR_LT !== 110 || AR_LT * 2 > AR_BUDGET) throw new Error('embedded-card-architecture: data');
  var AR_B = ids('ftm-ar-b', AR.length);
  var AR_ALL = AR_B.concat(['ftm-ar-lat', 'ftm-ar-side', 'ftm-ar-moral']);
  var arMid = function (k) { return { x: AR_X[AR[k][2]] + AR_W / 2, y: AR_Y[AR[k][3]] + AR_H / 2 }; };
  /* wires: [id, from box, to box] (neighbours only: same row or same column) */
  var AR_WS = [['ftm-ar-w0', 0, 1], ['ftm-ar-w1', 1, 2], ['ftm-ar-w2', 9, 6], ['ftm-ar-w3', 6, 3], ['ftm-ar-w4', 3, 4], ['ftm-ar-w5', 4, 5],
    ['ftm-ar-w6', 4, 7], ['ftm-ar-w7', 7, 10], ['ftm-ar-w8', 7, 8], ['ftm-ar-w9', 1, 4]];
  var arPath = function (p, q) {
    var A = arMid(p), B = arMid(q);
    if (A.y === B.y) { var dx = B.x > A.x ? 1 : -1; return 'M ' + (A.x + dx * AR_W / 2) + ' ' + A.y + ' L ' + (B.x - dx * AR_W / 2) + ' ' + B.y; }
    var dy = B.y > A.y ? 1 : -1; return 'M ' + A.x + ' ' + (A.y + dy * AR_H / 2) + ' L ' + B.x + ' ' + (B.y - dy * AR_H / 2);
  };
  var AR_W_IDS = AR_WS.map(function (w) { return w[0]; });
  var AR_W_PAY = 'ftm-ar-w0 ftm-ar-w1 ftm-ar-w7 ftm-ar-w2 ftm-ar-w3 ftm-ar-w4 ftm-ar-w9 ftm-ar-w5 ftm-ar-w6';
  var arBox = function (r, k) {
    return I('ftm-ar-b' + k, AR_X[r[2]], AR_Y[r[3]], '<b>' + r[0] + '</b><small id="ftm-ar-s' + k + '">' + r[1] + '</small>', { w: AR_W, h: AR_H, cls: 'ftk-box ' + r[4] + ' hidden' });
  };
  /* ledger state: 0 normal, 1 hold, 2 posted; on = boxes to highlight */
  var arSet = function (a, led, on) {
    a.text('ftm-ar-s7', [AR[7][1], f('Hold: {0}', yen(AR_AMT)), f('Posted: {0}', yen(AR_AMT))][led]);
    AR_B.forEach(function (id, k) { if (on.indexOf(k) >= 0) a.add(id, 'ftk-on'); else a.rm(id, 'ftk-on'); });
  };
  var arShow = function (boxes, extra) { return boxes.map(function (k) { return 'ftm-ar-b' + k; }).join(' ') + ' ftm-ar-side ' + (extra || ''); };
  var AR_CARD = [0, 1, 2, 7, 10, 9, 6, 3, 4], AR_EVERY = range(AR.length);
  S.push({
    level: 'mid', id: 'embedded-card-architecture', title: 'Systems Behind an Embedded Card', pillar: 'Systems', file: 'architecture.md',
    tag: 'A branded card runs on many systems owned by different firms. Follow <b>one payment</b> through them, then the data that comes out.',
    code: ar.code,
    html:
      svg(AR_WS.map(function (w) { return wire(w[0], arPath(w[1], w[2]), {}); }).join('')) +
      AR.map(arBox).join('') +
      I('ftm-ar-lat', 20, 356, f('BaaS side: {0} + {1} + {2} = <b>{3} ms</b> of a {4} ms budget (example)', AR_LAT[0][1], AR_LAT[1][1], AR_LAT[2][1], AR_LT, AR_BUDGET), { w: 464, cls: 'ftk-tag blue hidden' }) +
      sideBox('ftm-ar-side') +
      moral('ftm-ar-moral', 'Each hop has an owner, a contract, a time limit and a log'),
    steps: [
      { line: ar.at('h1', 'own'), say: 'Mochi Market (a fictional shopping app) offers its own card. The <b>brand app</b> talks to one partner: the <b>BaaS platform</b> Kumo Rails.', run: function (a) {
        arSet(a, 0, [0, 1]);
        side(a, 'ftm-ar-side', 'Who owns what', ['<b>Brand</b>: the app, the brand, the customer relationship.', '<b>BaaS platform</b>: APIs, ledger, card programme.',
          '<b>Partner bank</b>: the licence and the money.']);
        wires(a, AR_W_IDS, 'ftm-ar-w0'); paint(a, AR_ALL, arShow([0, 1]));
      }, wait: 4000 },
      { line: ar.at('kyc'), say: 'At sign-up, the app sends the customer\'s details to the BaaS API, which calls a <b>KYC vendor</b> to check the ID and selfie.', run: function (a) {
        arSet(a, 0, [2]);
        side(a, 'ftm-ar-side', 'Sign-up flow', ['The brand never stores the ID images itself.', 'The vendor returns pass, fail or "needs review".',
          'Who is legally responsible for KYC is set in the contract with the bank.']);
        wires(a, AR_W_IDS, 'ftm-ar-w0 ftm-ar-w1'); paint(a, AR_ALL, arShow([0, 1, 2]));
        a.send('ftm-ar-b0', 'ftm-ar-b1', 'sign-up'); a.later(700, function () { a.send('ftm-ar-b1', 'ftm-ar-b2', 'ID'); });
      }, wait: 4000 },
      { line: ar.at('led'), say: 'The <b>ledger</b> records every customer balance in double entry. The real money sits in a <b>pooled account</b> at the partner bank, and the two must always agree.', run: function (a) {
        arSet(a, 0, [7, 10]);
        side(a, 'ftm-ar-side', 'Ledger and bank', ['Ledger: who owns how much, line by line.', 'Bank: one pooled account holding the total.',
          'Every day, ledger total = bank balance. If not, that is an incident.']);
        wires(a, AR_W_IDS, 'ftm-ar-w0 ftm-ar-w1 ftm-ar-w7'); paint(a, AR_ALL, arShow([0, 1, 2, 7, 10]));
      }, wait: 4400 },
      { line: ar.at('h2', 'path'), say: f('A shopper pays {0} with the card. The request goes from the shop\'s <b>acquirer</b> over the <b>card network</b> to the <b>processor</b>, which asks Kumo\'s auth service.', yen(AR_AMT)), run: function (a) {
        arSet(a, 0, [9, 6, 3, 4]);
        side(a, 'ftm-ar-side', 'Authorisation request', ['Card number (as a token), amount, shop, country.', 'The shopper is waiting at the till, so every hop must be fast.']);
        wires(a, AR_W_IDS, 'ftm-ar-w0 ftm-ar-w1 ftm-ar-w7 ftm-ar-w2 ftm-ar-w3 ftm-ar-w4 ftm-ar-w9'); paint(a, AR_ALL, arShow(AR_CARD));
        a.send('ftm-ar-b9', 'ftm-ar-b6', yen(AR_AMT)); a.later(700, function () { a.send('ftm-ar-b6', 'ftm-ar-b3', yen(AR_AMT)); });
        a.later(1400, function () { a.send('ftm-ar-b3', 'ftm-ar-b4', yen(AR_AMT)); });
      }, wait: 4400 },
      { line: ar.at('dec'), say: f('The auth service asks the <b>fraud engine</b> for a score and the <b>ledger</b> for the balance, then answers. Its part takes {0} ms.', AR_LT), run: function (a) {
        arSet(a, 0, [4, 5, 7]);
        side(a, 'ftm-ar-side', 'The decision', ['Approve if the score is low and the balance covers the amount.', 'If a system does not answer in time, a fallback rule decides.',
          'The budget is an example; networks set the real limits.']);
        wires(a, AR_W_IDS, AR_W_PAY); paint(a, AR_ALL, arShow(AR_CARD.concat([5]), 'ftm-ar-lat'));
        a.send('ftm-ar-b4', 'ftm-ar-b5', 'score?'); a.later(700, function () { a.send('ftm-ar-b4', 'ftm-ar-b7', 'balance?'); });
      }, wait: 4400 },
      { line: ar.at('hold'), say: f('The answer goes back to the till: <b>approved</b>. The ledger puts a <b>hold</b> of {0} on the balance, but no money has moved yet.', yen(AR_AMT)), run: function (a) {
        arSet(a, 1, [7]);
        side(a, 'ftm-ar-side', 'Authorised, not settled', ['The hold lowers the balance the customer can spend.', 'Holds that never settle are released after some days.']);
        wires(a, AR_W_IDS, AR_W_PAY); paint(a, AR_ALL, arShow(AR_CARD.concat([5])));
        a.send('ftm-ar-b4', 'ftm-ar-b9', 'approved', 'ok');
      }, wait: 4000 },
      { line: ar.at('set'), say: 'Next day the network sends a <b>settlement file</b>. The ledger turns the hold into a <b>posting</b>, and the partner bank pays out from the pooled account.', run: function (a) {
        arSet(a, 2, [7, 10]);
        side(a, 'ftm-ar-side', 'Settlement', ['Clearing: the file lists every payment to settle.', 'Settlement: the money actually moves between banks.',
          'Amounts can differ from the hold (tips, currency rates).']);
        wires(a, AR_W_IDS, AR_W_PAY); paint(a, AR_ALL, arShow(AR_CARD.concat([5])));
        a.send('ftm-ar-b7', 'ftm-ar-b10', yen(AR_AMT));
      }, wait: 4400 },
      { line: ar.at('h3', 'dw'), say: 'Every event flows into a <b>data warehouse</b>: KPIs for the brand, reports for the bank and the regulator, and the daily reconciliation.', run: function (a) {
        arSet(a, 2, [8]);
        side(a, 'ftm-ar-side', 'Data out', ['Events: sign-ups, payments, holds, postings, disputes.', 'The brand sees its own customers; the bank sees the whole programme.']);
        wires(a, AR_W_IDS, AR_W_IDS.join(' ')); paint(a, AR_ALL, arShow(AR_EVERY));
        a.send('ftm-ar-b7', 'ftm-ar-b8', 'events');
      }, wait: 4200 },
      { line: ar.at('h1', 'own', 'dw'), say: 'Eleven systems, at least five companies. When something breaks, you need to know whose box it is and what the contract says.', run: function (a) {
        arSet(a, 2, []);
        side(a, 'ftm-ar-side', 'Questions to ask', ['Who answers if this box is down?', 'What is the time limit and the fallback?', 'Where is each step logged?']);
        wires(a, AR_W_IDS, AR_W_IDS.join(' ')); paint(a, AR_ALL, arShow(AR_EVERY, 'ftm-ar-moral'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. KPI dashboard ======================= */
  var kp = notes('fintech-kpis', [
    ['h1', '# Tsubame Money · monthly KPIs'],
    ['act', 'Active rate = active ÷ all customers'],
    ['pri', 'Primary share = primary accounts ÷ active'],
    ['arpu', 'ARPU = revenue ÷ active users'],
    ['cts', 'Cost to serve = variable costs ÷ active users'],
    ['fr', 'Fraud loss (bp) = fraud losses ÷ card spend × 10,000'],
    ['sup', 'Contacts per 1,000 active users'],
    ['b1', ''],
    ['h2', '# Driver: primary accounts'],
    ['mix', 'Primary ¥1,800 · others ¥400 per month'],
    ['lev', 'Primary share 25% → 30%: ARPU ¥750 → ¥820'],
    ['b2', ''],
    ['own', 'Every KPI: one definition, one target, one owner']
  ]);
  var KP_REG = 1000000, KP_ACT = 400000, KP_PRI = 100000, KP_PRI_ARPU = 1800, KP_OTH_ARPU = 400, KP_CTS = 450;
  var KP_SPEND = 16000, KP_FRAUD = 19.2; /* ¥ million this month */
  var KP_CONTACTS = 24000, KP_PRI2 = 30;
  var kpArpu = function (priPct) { return (priPct * KP_PRI_ARPU + (100 - priPct) * KP_OTH_ARPU) / 100; };
  var KP_PRI_PCT = KP_PRI * 100 / KP_ACT, KP_ARPU = kpArpu(KP_PRI_PCT), KP_ARPU2 = kpArpu(KP_PRI2);
  var KP_GAIN = (KP_ARPU2 - KP_ARPU) * KP_ACT / 1e6;
  /* [name, value, unit, target text, higher is better, target, tone] */
  var KP = [
    ['Active rate', KP_ACT * 100 / KP_REG, '%', '≥ 45%', true, 45, 'amber'],
    ['Primary share', KP_PRI_PCT, '%', '≥ 30%', true, 30, 'amber'],
    ['ARPU / month', KP_ARPU, '¥', '≥ ¥700', true, 700, 'green'],
    ['Cost to serve', KP_CTS, '¥', '≤ ¥450', false, 450, 'green'],
    ['Fraud loss', Math.round(KP_FRAUD * 10000 / KP_SPEND * 10) / 10, 'bp', '≤ 10 bp', false, 10, 'red'],
    ['Contacts / 1,000', KP_CONTACTS * 1000 / KP_ACT, '', '≤ 50', false, 50, 'red']
  ];
  KP.forEach(function (r) {
    var meets = r[4] ? r[1] >= r[5] : r[1] <= r[5];
    if (meets !== (r[6] === 'green')) throw new Error('fintech-kpis: tone of ' + r[0]);
  });
  if (KP[0][1] !== 40 || KP_PRI_PCT !== 25 || KP_ARPU !== 750 || KP_ARPU - KP_CTS !== 300 || KP[4][1] !== 12 || KP[5][1] !== 60 ||
    KP_ARPU2 !== 820 || KP_GAIN !== 28) throw new Error('fintech-kpis: data');
  var kpVal = function (r) { return r[2] === '¥' ? yen(r[1]) : r[2] === '%' ? r[1] + '%' : r[2] === 'bp' ? r[1] + ' bp' : num(r[1]); };
  var KP_T = ids('ftm-kp-t', 6);
  var KP_ALL = KP_T.concat(['ftm-kp-r0', 'ftm-kp-r1', 'ftm-kp-lev', 'ftm-kp-side', 'ftm-kp-moral']);
  var kpShow = function (n, extra) { return KP_T.slice(0, n).join(' ') + ' ftm-kp-side ' + (extra || ''); };
  /* the first n tiles show their status tone */
  var kpTone = function (a, n) { KP.forEach(function (r, k) { tone(a, 'ftm-kp-t' + k, k < n ? r[6] : 'gray'); }); };
  S.push({
    level: 'mid', id: 'fintech-kpis', title: 'A FinTech KPI Dashboard', pillar: 'KPIs', file: 'kpis.md',
    tag: 'Six numbers tell a neobank how it is doing: <b>growth</b>, <b>money</b>, and <b>risk and operations</b>. Each one needs a clear definition and an owner.',
    code: kp.code,
    html:
      KP.map(function (r, k) {
        return I('ftm-kp-t' + k, 20 + (k % 3) * 158, 14 + Math.floor(k / 3) * 112, '<small>' + r[0] + '</small><b>' + kpVal(r) + '</b><i>' + f('Target {0}', r[3]) + '</i>',
          { w: 148, h: 100, cls: 'ftk-kpi gray hidden' });
      }).join('') +
      I('ftm-kp-r0', 20, 246, '<i></i><span>' + f('Primary accounts: {0}', num(KP_PRI)) + '</span><b>' + f('{0} / month', yen(KP_PRI_ARPU)) + '</b>', { w: 464, h: 38, cls: 'ftk-row green hidden' }) +
      I('ftm-kp-r1', 20, 292, '<i></i><span>' + f('Other active users: {0}', num(KP_ACT - KP_PRI)) + '</span><b>' + f('{0} / month', yen(KP_OTH_ARPU)) + '</b>', { w: 464, h: 38, cls: 'ftk-row gray hidden' }) +
      I('ftm-kp-lev', 20, 342, f('Primary share {0}% → {1}%: ARPU {2} → {3}, <b>+¥{4} million a month</b>', KP_PRI_PCT, KP_PRI2, yen(KP_ARPU), yen(KP_ARPU2), KP_GAIN), { w: 464, cls: 'ftk-tag green hidden' }) +
      sideBox('ftm-kp-side') +
      moral('ftm-kp-moral', 'Few KPIs, clear definitions, one owner each'),
    steps: [
      { line: kp.at('h1', 'act'), say: f('<b>Active rate</b>: {0} of {1} customers used the account this month, {2}%. The target is 45%, so the tile is amber.', num(KP_ACT), num(KP_REG), KP[0][1]), run: function (a) {
        kpTone(a, 1);
        side(a, 'ftm-kp-side', 'Growth', ['Counting all sign-ups flatters the business.', 'Green = on target, amber = a little off, red = act now.']);
        paint(a, KP_ALL, kpShow(1));
      }, wait: 4000 },
      { line: kp.at('pri'), say: f('<b>Primary share</b>: {0} active users have their salary paid in, {1}% of active users. These customers bring most of the revenue.', num(KP_PRI), KP_PRI_PCT), run: function (a) {
        kpTone(a, 2);
        side(a, 'ftm-kp-side', 'Primary account', ['The account where salary lands and bills are paid.', 'Hard to win, but these users rarely leave.']);
        paint(a, KP_ALL, kpShow(2));
        a.flash('ftm-kp-t1');
      }, wait: 4000 },
      { line: kp.at('arpu'), say: f('<b>ARPU</b> (average revenue per user) is {0} a month, above the {1} target.', yen(KP_ARPU), yen(KP[2][5])), run: function (a) {
        kpTone(a, 3);
        side(a, 'ftm-kp-side', 'Money', ['Revenue: interchange, plans, FX, deposit margin.', 'Always divide by active users, the same as the active rate.']);
        paint(a, KP_ALL, kpShow(3));
        a.flash('ftm-kp-t2');
      }, wait: 3800 },
      { line: kp.at('cts'), say: f('<b>Cost to serve</b> is {0}, on target. ARPU minus cost to serve is the {1} contribution from the Foundations lessons.', yen(KP_CTS), yen(KP_ARPU - KP_CTS)), run: function (a) {
        kpTone(a, 4);
        side(a, 'ftm-kp-side', 'Contribution', [f('{0} − {1} = <b>{2}</b> per user a month.', num(KP_ARPU), num(KP_CTS), yen(KP_ARPU - KP_CTS)), 'Watch both sides: a rising ARPU can hide rising costs.']);
        paint(a, KP_ALL, kpShow(4));
        a.flash('ftm-kp-t3');
      }, wait: 4000 },
      { line: kp.at('fr'), say: f('<b>Fraud loss</b>: ¥{0} million lost on ¥{1} million of card spend is <b>{2} bp</b> (basis points, hundredths of a percent). The target is 10: red.', KP_FRAUD, num(KP_SPEND), KP[4][1]), run: function (a) {
        kpTone(a, 5);
        side(a, 'ftm-kp-side', 'Risk', [f('{0} ÷ {1} × 10,000 = <b>{2} bp</b>.', KP_FRAUD, num(KP_SPEND), KP[4][1]), 'Basis points make small losses easy to compare month to month.']);
        paint(a, KP_ALL, kpShow(5));
        a.flash('ftm-kp-t4');
      }, wait: 4400 },
      { line: kp.at('sup'), say: f('<b>Contacts per 1,000 active users</b>: {0} support contacts this month is {1}. Red again: something in the app confuses people.', num(KP_CONTACTS), KP[5][1]), run: function (a) {
        kpTone(a, 6);
        side(a, 'ftm-kp-side', 'Operations', ['Read the top contact reasons every week.', 'Each fixed reason lowers cost to serve and churn.']);
        paint(a, KP_ALL, kpShow(6));
        a.flash('ftm-kp-t5');
      }, wait: 4000 },
      { line: kp.at('h2', 'mix'), say: f('Why is ARPU {0}? Split the users: primary accounts bring {1} a month, the others only {2}.', yen(KP_ARPU), yen(KP_PRI_ARPU), yen(KP_OTH_ARPU)), run: function (a) {
        kpTone(a, 6);
        side(a, 'ftm-kp-side', 'A driver tree', [f('{0}% × {1} + {2}% × {3} = <b>{4}</b>.', KP_PRI_PCT, num(KP_PRI_ARPU), 100 - KP_PRI_PCT, num(KP_OTH_ARPU), yen(KP_ARPU)),
          'Break a KPI into the parts that move it.']);
        paint(a, KP_ALL, kpShow(6, 'ftm-kp-r0 ftm-kp-r1'));
      }, wait: 4200 },
      { line: kp.at('lev'), say: f('Raise primary share from {0}% to {1}% and ARPU rises to {2}: <b>¥{3} million</b> more a month with no new users.', KP_PRI_PCT, KP_PRI2, yen(KP_ARPU2), KP_GAIN), run: function (a) {
        kpTone(a, 6);
        side(a, 'ftm-kp-side', 'The lever', [f('({0} − {1}) × {2} = ¥{3} million.', num(KP_ARPU2), num(KP_ARPU), num(KP_ACT), KP_GAIN), 'Ideas: easier salary switching, bill payment, a payday feature.']);
        paint(a, KP_ALL, kpShow(6, 'ftm-kp-r0 ftm-kp-r1 ftm-kp-lev'));
        a.flash('ftm-kp-lev');
      }, wait: 4400 },
      { line: kp.at('own'), say: 'A dashboard only helps when each tile has <b>one definition</b>, a target and an <b>owner</b> who acts when it turns red.', run: function (a) {
        kpTone(a, 6);
        side(a, 'ftm-kp-side', 'Owners for the red tiles', ['Fraud loss: the fraud and risk lead.', 'Contacts: the head of customer operations.', 'Primary share: the growth product manager.']);
        paint(a, KP_ALL, kpShow(6, 'ftm-kp-r0 ftm-kp-r1 ftm-kp-lev ftm-kp-moral'));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'digital-onboarding-funnel': {
      facts: [
        ['Funnel', 'The chain of steps a new customer passes, with the count at each step'],
        ['Step conversion', 'People who reach the next step ÷ people at this step'],
        ['eKYC', 'Identity checks done online, such as an ID photo plus a selfie, or reading an ID card chip'],
        ['Screening', 'Checking a person against sanctions and other high-risk lists'],
        ['Manual review', 'A person checks cases the automatic rules cannot decide']
      ],
      pitfalls: [
        'Making a check weaker to raise conversion; fraud and regulators will find the gap.',
        'Looking only at the overall rate: one bad step hides inside a total.',
        'Changing the definition of "active" from month to month, so trends mean nothing.'
      ],
      uses: [
        'Growth teams review the funnel weekly and run tests on one step at a time.',
        'Compliance teams check the false-reject rate of the KYC vendor.',
        'Product teams use session recordings to see where people give up.'
      ],
      interview: [
        { q: 'Sign-ups are up but active users are flat. Where do you look?', a: 'At each step of the funnel after sign-up: ID submission, approval, first money in and 30-day activity. Find the step whose conversion fell, then look at why.' },
        { q: 'How would you raise eKYC completion without adding risk?', a: 'Make capture easier (camera guidance, retries, a chip-reading path) while keeping screening and fraud rules the same, and watch the fraud rate of new accounts.' }
      ]
    },
    'embedded-card-architecture': {
      facts: [
        ['Authorisation', 'The real-time approve or decline of a card payment'],
        ['Hold', 'An approved amount set aside on the balance before settlement'],
        ['Settlement', 'Moving the money between banks after clearing'],
        ['Ledger', 'The record of every balance and movement, kept in double entry'],
        ['Pooled account', 'One account at the partner bank holding all customers\' money; the ledger says who owns what']
      ],
      pitfalls: [
        'No fallback when the fraud engine or ledger is slow, so payments fail at the till.',
        'Treating a hold as a final posting; refunds and settled amounts can differ.',
        'Unclear contracts: nobody knows who must answer an outage at 2 a.m.'
      ],
      uses: [
        'Brands use such diagrams to choose a BaaS provider and agree service levels.',
        'Partner banks review the diagram before approving a programme.',
        'On-call teams use it to find the broken hop during an incident.'
      ],
      interview: [
        { q: 'Walk me through a card payment on an embedded card.', a: 'Shop to acquirer to card network to processor; the processor asks the BaaS auth service, which checks fraud and balance and approves; the ledger places a hold; the next day settlement turns it into a posting and the partner bank pays out.' },
        { q: 'Why must the ledger and the bank account be reconciled every day?', a: 'The ledger says what each customer owns; the bank holds the real money. Any gap means customers\' money is missing or wrongly recorded.' }
      ]
    },
    'fintech-kpis': {
      facts: [
        ['Active rate', 'Active users ÷ all customers'],
        ['Primary share', 'Primary accounts ÷ active users'],
        ['ARPU', 'Revenue ÷ active users, per month'],
        ['Basis point (bp)', 'One hundredth of a percent: 10 bp = 0.10%'],
        ['Driver tree', 'A KPI broken into the parts that move it']
      ],
      pitfalls: [
        'Too many KPIs: when everything is on the dashboard, nothing gets attention.',
        'Different teams use different definitions of "active".',
        'Red tiles with no owner, discussed every month and fixed by nobody.'
      ],
      uses: [
        'Monthly board packs and investor updates.',
        'Weekly business reviews where each owner explains their tile.',
        'Partner banks track fraud loss and complaints across their programmes.'
      ],
      interview: [
        { q: 'Which KPIs would you put on a neobank dashboard?', a: 'Active rate and primary share for growth, ARPU and cost to serve for money, fraud loss in basis points and support contacts for risk and operations, each with a target and owner.' },
        { q: 'ARPU fell 5% this month. How do you investigate?', a: 'Split it with a driver tree: by revenue line (interchange, plans, deposits) and by user group (primary or not, new or old), and find which part moved.' }
      ]
    }
  });
})();
