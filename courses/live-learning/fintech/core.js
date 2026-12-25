/* FinTech & Digital Banking track: Foundations lessons (level 'core').
 * Six business models, how a neobank earns per user, CAC / LTV / payback, and take rate along the value chain.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a deep
 * link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. General education, not financial or legal advice.
 * CSS: core.css (shared kit classes ftk-, this level's ids and classes ftc-). */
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

  /* ======================= 1. Six business models ======================= */
  var bm = notes('fintech-business-models', [
    ['h1', '# Six fintech business models'],
    ['q', 'Ask: who holds the licence, who owns the customer, how is money earned?'],
    ['b1', ''],
    ['nb', 'Neobank: app-only bank; card fees + deposit margin'],
    ['bs', 'BaaS / embedded: a brand offers finance inside its own app'],
    ['ln', 'Lending platform: online loans; interest + fees'],
    ['bp', 'BNPL: pay in parts; the merchant pays the fee'],
    ['we', 'Wealth app: investing; a yearly fee on assets'],
    ['cr', 'Crypto & stablecoins: trading fees; interest on reserves'],
    ['b2', ''],
    ['h2', '# Three money engines'],
    ['e1', 'Fees on activity · interest on balances · credit risk taken'],
    ['b3', ''],
    ['jp', '# ネオバンク · 組込型金融 · 後払い · ステーブルコイン']
  ]);
  /* [name, how it earns, engines (f fees, i interest, c credit), main engine tone] */
  var BM = [
    ['Neobank', 'Card interchange · deposit margin · subscriptions', 'fi', 'blue'],
    ['BaaS / embedded', 'Platform fees · revenue share with the brand', 'f', 'purple'],
    ['Lending platform', 'Interest · origination fees', 'ic', 'amber'],
    ['BNPL', 'Merchant fees · some late fees', 'fc', 'amber'],
    ['Wealth app', 'Yearly fee on assets · spreads · cash interest', 'fi', 'purple'],
    ['Crypto & stablecoins', 'Trading fees · interest on reserves', 'fi', 'blue']
  ];
  var BM_ENG = { f: ['ftc-e-f', 'Fees'], i: ['ftc-e-i', 'Interest'], c: ['ftc-e-c', 'Credit'] };
  if (BM.length !== 6 || BM.filter(function (r) { return r[2].indexOf('c') >= 0; }).length !== 2) throw new Error('fintech-business-models: data');
  var BM_C = ids('ftc-bm-c', 6), BM_Q = ids('ftc-bm-q', 3);
  var BM_ALL = BM_C.concat(BM_Q, ['ftc-bm-leg', 'ftc-bm-side', 'ftc-bm-moral']);
  var bmCard = function (r, k) {
    var engs = r[2].split('').map(function (e) { return '<i class="ftc-e ' + BM_ENG[e][0] + '">' + BM_ENG[e][1] + '</i>'; }).join('');
    return I('ftc-bm-c' + k, 20 + (k % 3) * 158, 62 + Math.floor(k / 3) * 132, '<b>' + r[0] + '</b><small>' + r[1] + '</small><div class="ftc-engs">' + engs + '</div>',
      { w: 148, h: 122, cls: 'card gray ftc-mcard hidden' });
  };
  /* engines on/off and card tones: k cards shown so far; byEngine colours each card by its main engine */
  var bmCards = function (a, upto, byEngine) {
    BM.forEach(function (r, k) {
      tone(a, 'ftc-bm-c' + k, byEngine ? r[3] : (k === upto - 1 ? 'green' : 'gray'));
      if (byEngine) a.add('ftc-bm-c' + k, 'ftc-eon'); else a.rm('ftc-bm-c' + k, 'ftc-eon');
    });
  };
  var bmShow = function (n, extra) { return BM_Q.concat(BM_C.slice(0, n)).join(' ') + ' ftc-bm-side ' + (extra || ''); };
  S.push({
    level: 'core', id: 'fintech-business-models', title: 'Six FinTech Business Models', pillar: 'Business', file: 'business-models.md',
    tag: 'Every fintech is a mix of three money engines: <b>fees on activity</b>, <b>interest on balances</b> and <b>credit risk</b> it takes on.',
    code: bm.code,
    html:
      I('ftc-bm-q0', 20, 14, 'Who holds the licence?', { w: 148, cls: 'ftk-tag blue hidden' }) +
      I('ftc-bm-q1', 178, 14, 'Who owns the customer?', { w: 148, cls: 'ftk-tag purple hidden' }) +
      I('ftc-bm-q2', 336, 14, 'How is money earned?', { w: 148, cls: 'ftk-tag green hidden' }) +
      BM.map(bmCard).join('') +
      I('ftc-bm-leg', 20, 334, '<b>Fees</b> on activity · <b>Interest</b> on balances · <b>Credit</b> risk taken', { w: 464, cls: 'ftk-tag gray hidden' }) +
      sideBox('ftc-bm-side') +
      moral('ftc-bm-moral', 'Know which engine pays the bills, and which risk comes with it'),
    steps: [
      { line: bm.at('h1', 'q'), say: '<b>FinTech</b> means technology firms offering financial services, or helping banks offer them. Three questions sort out any model.', run: function (a) {
        bmCards(a, 0, false);
        side(a, 'ftc-bm-side', 'Three questions', ['<b>Licence</b>: who is legally allowed to hold money, lend or move it?',
          '<b>Customer</b>: whose app and brand does the user see every day?', '<b>Revenue</b>: what does each yen of income come from?']);
        paint(a, BM_ALL, bmShow(0));
      }, wait: 3800 },
      { line: bm.at('nb'), say: 'A <b>neobank</b> is a bank that lives in an app, with no branches. It earns from card spending, deposits and paid plans.', run: function (a) {
        bmCards(a, 1, false);
        side(a, 'ftc-bm-side', 'Neobank', ['Holds its own bank licence, or runs on a <b>partner bank</b>\'s licence.',
          'Low cost to serve: no branches, fast sign-up on the phone.', 'Must win the <b>primary account</b>, where salary lands, to earn well.']);
        paint(a, BM_ALL, bmShow(1));
        a.flash('ftc-bm-c0');
      }, wait: 3800 },
      { line: bm.at('bs'), say: 'In <b>embedded finance</b>, a shop, app or platform offers accounts, cards or loans inside its own app. A <b>BaaS</b> (banking as a service) provider connects it to a licensed bank.', run: function (a) {
        bmCards(a, 2, false);
        side(a, 'ftc-bm-side', 'BaaS / embedded finance', ['The <b>brand</b> owns the customer and the screen.',
          'The <b>BaaS provider</b> sells APIs, ledger and compliance tools.', 'A <b>licensed bank</b> sits behind and holds the money.']);
        paint(a, BM_ALL, bmShow(2));
        a.flash('ftc-bm-c1');
      }, wait: 4000 },
      { line: bm.at('ln'), say: 'A <b>lending platform</b> makes loans online to people or small firms. It earns interest and fees, and carries the <b>credit risk</b> unless it passes the loans on.', run: function (a) {
        bmCards(a, 3, false);
        side(a, 'ftc-bm-side', 'Lending platform', ['Decides in minutes, using data and models.',
          'Funds loans from its own balance sheet, partner banks or investors.', 'Profit depends on the <b>loss rate</b> more than on anything else.']);
        paint(a, BM_ALL, bmShow(3));
        a.flash('ftc-bm-c2');
      }, wait: 3800 },
      { line: bm.at('bp'), say: '<b>BNPL</b> (buy now, pay later) splits a purchase into parts. The merchant pays a fee, because BNPL brings more sales; the provider takes the risk that the buyer does not pay.', run: function (a) {
        bmCards(a, 4, false);
        side(a, 'ftc-bm-side', 'Buy now, pay later', ['The shopper often pays no interest if they pay on time.',
          'The <b>merchant fee</b> is the main income.', 'Small, short loans: fast decisions and close watch on losses.']);
        paint(a, BM_ALL, bmShow(4));
        a.flash('ftc-bm-c3');
      }, wait: 4000 },
      { line: bm.at('we'), say: 'A <b>wealth app</b> helps people invest small amounts. It usually earns a yearly fee on the assets it manages, plus spreads and interest on idle cash.', run: function (a) {
        bmCards(a, 5, false);
        side(a, 'ftc-bm-side', 'Wealth app', ['Robo-advice: a model portfolio picked by answers to a few questions.',
          'Income grows with <b>assets under management</b>, not with trades.', 'Needs a securities licence, or a licensed partner.']);
        paint(a, BM_ALL, bmShow(5));
        a.flash('ftc-bm-c4');
      }, wait: 3800 },
      { line: bm.at('cr'), say: '<b>Crypto exchanges</b> earn trading fees. A <b>stablecoin</b> issuer holds safe assets behind each coin and earns the interest on those reserves.', run: function (a) {
        bmCards(a, 6, false);
        side(a, 'ftc-bm-side', 'Crypto & stablecoins', ['A stablecoin aims to stay worth one unit of a currency, such as ¥1.',
          'Trust depends on the <b>reserves</b> and on redemption at face value.', 'Heavily regulated in most markets, including Japan.']);
        paint(a, BM_ALL, bmShow(6));
        a.flash('ftc-bm-c5');
      }, wait: 4000 },
      { line: bm.at('h2', 'e1'), say: 'Each model runs on three engines: <b>fees</b> grow with activity, <b>interest</b> grows with balances and rates, and <b>credit</b> earns more but can lose money.', run: function (a) {
        bmCards(a, 6, true);
        side(a, 'ftc-bm-side', 'Colour = main engine', ['<b>Purple</b>: fees. Needs volume.', '<b>Blue</b>: interest. Rises and falls with rates.',
          '<b>Amber</b>: credit. A bad year of losses can wipe out profit.']);
        paint(a, BM_ALL, bmShow(6, 'ftc-bm-leg'));
      }, wait: 4200 },
      { line: bm.at('jp'), say: 'In Japan you will hear ネオバンク (neobank), 組込型金融 (embedded finance) and 後払い (pay later). The same three engines apply.', run: function (a) {
        bmCards(a, 6, true);
        side(a, 'ftc-bm-side', 'Next lessons', ['How a neobank adds up per user.', 'What a customer costs to win, and what they are worth.',
          'Who takes which slice of a payment.']);
        paint(a, BM_ALL, bmShow(6, 'ftc-bm-leg ftc-bm-moral'));
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. How a neobank earns ======================= */
  var nb = notes('neobank-unit-revenue', [
    ['h1', '# Tsubame Money (fictional neobank)'],
    ['act', '1,000,000 sign-ups · 400,000 active each month'],
    ['per', 'Count per active user, per year'],
    ['b1', ''],
    ['h2', '# Revenue · ¥9,000 per active user'],
    ['ic', 'Card interchange: ¥480,000 spend × 0.75%'],
    ['sub', 'Subscriptions and FX fees'],
    ['dm', 'Deposit margin: ¥300,000 balance × 1.2%'],
    ['b2', ''],
    ['h3', '# Costs · ¥5,400 per active user'],
    ['c1', 'Card processing · partner bank fees'],
    ['c2', 'KYC · support · cloud · fraud losses'],
    ['b3', ''],
    ['h4', '# Contribution and scale'],
    ['cm', '¥3,600 per user × 400,000 = ¥1.44 billion'],
    ['fx', 'Fixed costs ¥1.8 billion · break-even at 500,000 active'],
    ['rt', 'If rates fall, the deposit margin shrinks first']
  ]);
  /* bottom-up stacks, ¥ per active user per year: [label, value, tone] */
  var NB_REV = [['Card interchange', 3600, 'blue'], ['Subscriptions', 1200, 'purple'], ['FX & other', 600, 'gray'], ['Deposit margin', 3600, 'green']];
  var NB_COST = [['Card & processing', 1500, 'gray'], ['Partner bank fees', 900, 'amber'], ['KYC & compliance', 600, 'purple'],
    ['Customer support', 1200, 'blue'], ['Cloud & tech', 700, 'gray'], ['Fraud losses', 500, 'red']];
  var NB_REG = 1000000, NB_ACT = 400000, NB_SPEND = 480000, NB_IC_BP = 75, NB_BAL = 300000, NB_DM_BP = 120, NB_DM_LOW_BP = 20;
  var NB_FIXED = 1800; /* ¥ million a year */
  var NB_RT = sum(NB_REV.map(function (r) { return r[1]; })), NB_CT = sum(NB_COST.map(function (r) { return r[1]; }));
  var NB_CM = NB_RT - NB_CT;
  var NB_DM_LOW = NB_BAL * NB_DM_LOW_BP / 10000;
  var NB_CM_LOW = NB_CM - NB_REV[3][1] + NB_DM_LOW;
  var NB_TOT = NB_CM * NB_ACT / 1e6, NB_BE = NB_FIXED * 1e6 / NB_CM, NB_BE_LOW = NB_FIXED * 1e6 / NB_CM_LOW;
  if (NB_RT !== 9000 || NB_CT !== 5400 || NB_CM !== 3600 || NB_SPEND * NB_IC_BP / 10000 !== NB_REV[0][1] || NB_BAL * NB_DM_BP / 10000 !== NB_REV[3][1] ||
    0.2 * 500 * 12 !== NB_REV[1][1] || NB_ACT * 100 / NB_REG !== 40 || NB_TOT !== 1440 || NB_BE !== 500000 || NB_DM_LOW !== 600 ||
    NB_CM_LOW !== 600 || NB_BE_LOW !== 3000000) throw new Error('neobank-unit-revenue: data');
  var NB_PX = 0.035, NB_Y0 = 384, NB_XR = 40, NB_XC = 270, NB_W = 200;
  var nbH = function (v) { return Math.round(v * NB_PX); };
  var nbStack = function (rows, x, p) {
    var y = NB_Y0;
    return rows.map(function (r, k) {
      var h = nbH(r[1]); y -= h;
      return I(p + k, x, y, '<span>' + r[0] + '</span><b>' + num(r[1]) + '</b>', { w: NB_W, h: h, cls: 'ftk-blk ' + r[2] + ' hidden' });
    }).join('');
  };
  var NB_RB = ids('ftc-nb-r', 4), NB_CB = ids('ftc-nb-c', 6);
  var NB_ALL = NB_RB.concat(NB_CB, ['ftc-nb-hr', 'ftc-nb-hc', 'ftc-nb-cm', 'ftc-nb-alert', 'ftc-nb-side', 'ftc-nb-moral']);
  var NB_TOP_R = NB_Y0 - nbH(NB_RT - NB_REV[3][1]); /* top of the first three revenue blocks */
  var NB_TOP_C = NB_Y0 - nbH(NB_CT);
  /* deposit margin block and contribution block, normal or after the rate fall */
  var nbRates = function (a, low) {
    var dm = low ? NB_DM_LOW : NB_REV[3][1], top = NB_TOP_R - nbH(dm), cm = low ? NB_CM_LOW : NB_CM;
    a.css('ftc-nb-r3', 'height', nbH(dm) + 'px'); a.move('ftc-nb-r3', NB_XR, top);
    a.text('ftc-nb-r3', '<span>' + NB_REV[3][0] + '</span><b>' + num(dm) + '</b>');
    a.css('ftc-nb-cm', 'height', (NB_TOP_C - top) + 'px'); a.move('ftc-nb-cm', NB_XC, top);
    a.text('ftc-nb-cm', '<span>' + 'Contribution' + '</span><b>' + num(cm) + '</b>');
    tone(a, 'ftc-nb-r3', low ? 'red' : 'green');
  };
  var NB_BASE = 'ftc-nb-hr ftc-nb-hc ftc-nb-side';
  S.push({
    level: 'core', id: 'neobank-unit-revenue', title: 'How a Neobank Earns', pillar: 'Business', file: 'neobank.md',
    tag: 'A neobank earns a few thousand yen a year per user, so it wins on <b>active users</b>, <b>primary accounts</b> and a low <b>cost to serve</b>.',
    code: nb.code,
    html:
      I('ftc-nb-hr', NB_XR, 30, 'Revenue · ¥ per active user a year', { w: NB_W, cls: 'ftk-cap ftk-c hidden' }) +
      I('ftc-nb-hc', NB_XC, 30, 'Costs · ¥ per active user a year', { w: NB_W, cls: 'ftk-cap ftk-c hidden' }) +
      nbStack(NB_REV, NB_XR, 'ftc-nb-r') + nbStack(NB_COST, NB_XC, 'ftc-nb-c') +
      I('ftc-nb-cm', NB_XC, NB_TOP_C - nbH(NB_CM), '<span>Contribution</span><b>' + num(NB_CM) + '</b>', { w: NB_W, h: nbH(NB_CM), cls: 'ftk-blk ftk-dash green hidden' }) +
      I('ftc-nb-alert', NB_XR, 92, f('Deposit margin falls from {0} to {1}', num(NB_REV[3][1]), num(NB_DM_LOW)), { w: 200, h: 50, cls: 'ftk-alert hidden' }) +
      sideBox('ftc-nb-side') +
      moral('ftc-nb-moral', 'Small money per user: scale and a low cost to serve decide everything'),
    steps: [
      { line: nb.at('h1', 'act', 'per'), say: f('Tsubame Money has {0} sign-ups but only {1} <b>active</b> users a month. Real money comes only from active users.', num(NB_REG), num(NB_ACT)), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'Tsubame Money (fictional)', [f('Active rate: {0} ÷ {1} = <b>{2}%</b>.', num(NB_ACT), num(NB_REG), NB_ACT * 100 / NB_REG),
          'We count everything <b>per active user per year</b>, so models of any size can be compared.']);
        paint(a, NB_ALL, NB_BASE);
      }, wait: 3800 },
      { line: nb.at('h2', 'ic'), say: f('Each card payment earns a small <b>interchange</b> fee from the merchant\'s side. On {0} of yearly spend, a {1}% share is {2}.', yen(NB_SPEND), (NB_IC_BP / 100).toFixed(2), yen(NB_REV[0][1])), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'Interchange', ['Paid on every card purchase, as a percentage of the amount.',
          'The <b>partner bank</b> that issues the card receives it and shares it with the neobank.', 'More everyday spending on the card means more income.']);
        paint(a, NB_ALL, NB_BASE + ' ftc-nb-r0');
        a.flash('ftc-nb-r0');
      }, wait: 4000 },
      { line: nb.at('sub'), say: f('One user in five pays ¥500 a month for a premium plan: {0} averaged over all active users. FX and other fees add {1}.', yen(NB_REV[1][1]), yen(NB_REV[2][1])), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'Subscriptions & FX', ['<b>Premium plans</b>: metal cards, higher limits, travel insurance.',
          '<b>FX</b>: a small margin when users spend abroad.', 'Fees that do not depend on rates make income steadier.']);
        paint(a, NB_ALL, NB_BASE + ' ftc-nb-r0 ftc-nb-r1 ftc-nb-r2');
        a.flash('ftc-nb-r1 ftc-nb-r2');
      }, wait: 4000 },
      { line: nb.at('dm'), say: f('Users keep {0} on average. Placing those deposits at {1}% more than it pays them earns a <b>deposit margin</b> of {2}. Revenue: <b>{3}</b>.', yen(NB_BAL), (NB_DM_BP / 100).toFixed(1), yen(NB_REV[3][1]), yen(NB_RT)), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'Deposit margin', ['Interest earned on the money users leave in the app, minus interest paid to them.',
          'Only possible with a bank licence, or shared with the <b>partner bank</b>.', 'Big when rates are high; almost nothing when rates are near zero.']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.join(' '));
        a.flash('ftc-nb-r3');
      }, wait: 4200 },
      { line: nb.at('h3', 'c1'), say: f('Costs start with every card: production, processing and network fees ({0}), and fees to the partner bank ({1}).', yen(NB_COST[0][1]), yen(NB_COST[1][1])), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'Costs that grow with users', ['A card processor authorises and records every payment.',
          'The partner bank charges for its licence, ledger checks and compliance work.']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.join(' ') + ' ftc-nb-c0 ftc-nb-c1');
        a.flash('ftc-nb-c0 ftc-nb-c1');
      }, wait: 3800 },
      { line: nb.at('c2'), say: f('Identity checks, support, cloud and fraud losses bring the cost to serve to <b>{0}</b> per active user a year.', yen(NB_CT)), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'Cost to serve', ['<b>KYC</b> (know your customer) checks run at sign-up and again over time.',
          '<b>Support</b> is often the largest cost that people can lower: good app design means fewer contacts.', 'Fraud losses: money stolen and not recovered.']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.concat(NB_CB).join(' '));
        a.flash(NB_CB.slice(2).join(' '));
      }, wait: 4000 },
      { line: nb.at('h4', 'cm', 'fx'), say: f('Each active user leaves <b>{0}</b> of contribution. Times {1} users that is ¥{2} million, but fixed costs are ¥{3} million: Tsubame needs <b>{4}</b> active users to break even.', yen(NB_CM), num(NB_ACT), num(NB_TOT), num(NB_FIXED), num(NB_BE)), run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'Contribution and scale', [f('{0} − {1} = <b>{2}</b> per user.', num(NB_RT), num(NB_CT), num(NB_CM)),
          f('Fixed costs (staff, office, brand): ¥{0} million.', num(NB_FIXED)), f('Break-even: {0} ÷ {1} = <b>{2}</b> active users.', '¥' + num(NB_FIXED) + 'M', num(NB_CM), num(NB_BE))]);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.concat(NB_CB).join(' ') + ' ftc-nb-cm');
        a.flash('ftc-nb-cm');
      }, wait: 4600 },
      { line: nb.at('rt'), say: f('If rates fall and the margin drops to {0}%, the deposit income shrinks to {1}. Contribution falls to {2}, and break-even jumps to <b>{3}</b> active users.', (NB_DM_LOW_BP / 100).toFixed(1), yen(NB_DM_LOW), yen(NB_CM_LOW), num(NB_BE_LOW)), run: function (a) {
        nbRates(a, true);
        side(a, 'ftc-nb-side', 'Rate risk', ['Many neobanks looked profitable only while rates were high.',
          'In Japan, rates were near zero or negative for years until 2024, so deposit margins were thin.', 'Fee income is the hedge.']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.concat(NB_CB).join(' ') + ' ftc-nb-cm ftc-nb-alert');
        a.flash('ftc-nb-r3');
      }, wait: 4600 },
      { line: nb.at('h4', 'cm'), say: 'The levers: more <b>active</b> users, more <b>primary accounts</b> (salary paid in), more card spend, and a lower cost to serve. And a low cost to win each user, which is the next lesson.', run: function (a) {
        nbRates(a, false);
        side(a, 'ftc-nb-side', 'Levers', ['Win the salary account: balances and spending follow.', 'Cut support contacts with clear screens and self-service.',
          'Add fee products that do not depend on rates.']);
        paint(a, NB_ALL, NB_BASE + ' ' + NB_RB.concat(NB_CB).join(' ') + ' ftc-nb-cm ftc-nb-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. CAC, LTV and payback ======================= */
  var ul = notes('cac-ltv-payback', [
    ['h1', '# Unit economics: one customer'],
    ['cac', 'CAC = marketing spend ÷ new customers'],
    ['cm', 'Contribution = revenue − variable costs, per month'],
    ['pb', 'Payback = CAC ÷ monthly contribution'],
    ['b1', ''],
    ['h2', '# Lifetime value'],
    ['life', 'Average lifetime = 1 ÷ monthly churn'],
    ['ltv', 'LTV = monthly contribution ÷ monthly churn'],
    ['ratio', 'LTV : CAC of 3 or more is a common rule of thumb'],
    ['b2', ''],
    ['h3', '# Look deeper'],
    ['ch', 'Split by channel: a blended CAC hides bad channels'],
    ['tr', 'Use contribution, not revenue; check real cohorts']
  ]);
  var UL_SPEND = 28800000, UL_NEW = 12000, UL_ARPU = 750, UL_VAR = 450, UL_CHURN_BP = 200;
  var UL_CAC = UL_SPEND / UL_NEW, UL_CM = UL_ARPU - UL_VAR, UL_PB = UL_CAC / UL_CM;
  var UL_LIFE = 10000 / UL_CHURN_BP, UL_LTV = UL_CM * UL_LIFE, UL_RATIO = UL_LTV / UL_CAC;
  /* payback with churn: first month n where the expected cumulative contribution covers CAC */
  var ulCum = function (n) { return UL_CM * (1 - Math.pow(1 - UL_CHURN_BP / 10000, n)) / (UL_CHURN_BP / 10000); };
  var UL_PB2 = 0; while (ulCum(UL_PB2) < UL_CAC) UL_PB2++;
  /* channels: [name, spend ¥, new customers, monthly churn bp] */
  var UL_CH = [['Social ads', 12000000, 3000, 300], ['Referrals', 4800000, 4000, 150], ['Partner app', 12000000, 5000, 200]];
  var ulCh = UL_CH.map(function (r) { var cac = r[1] / r[2], ltv = UL_CM * 10000 / r[3]; return { cac: cac, ltv: ltv, ratio: ltv / cac }; });
  if (UL_CAC !== 2400 || UL_CM !== 300 || UL_PB !== 8 || UL_LIFE !== 50 || UL_LTV !== 15000 || UL_RATIO !== 6.25 || UL_PB2 !== 9 ||
    sum(UL_CH.map(function (r) { return r[1]; })) !== UL_SPEND || sum(UL_CH.map(function (r) { return r[2]; })) !== UL_NEW ||
    ulCh[0].cac !== 4000 || ulCh[0].ltv !== 10000 || ulCh[1].cac !== 1200 || ulCh[1].ltv !== 20000 || ulCh[2].ratio !== 6.25) throw new Error('cac-ltv-payback: data');
  /* chart: months 0..24 on x, cumulative contribution on y */
  var UL_X0 = 50, UL_XM = 17, UL_YZ = 290, UL_YK = 0.035;
  var ulX = function (m) { return UL_X0 + m * UL_XM; }, ulY = function (v) { return Math.round(UL_YZ - v * UL_YK); };
  var UL_LINE = 'M ' + ulX(0) + ' ' + ulY(-UL_CAC) + ' L ' + ulX(24) + ' ' + ulY(-UL_CAC + 24 * UL_CM);
  var UL_CURVE = 'M ' + range(25).map(function (m) { return ulX(m) + ' ' + ulY(ulCum(m) - UL_CAC); }).join(' L ');
  var UL_ALL = ['ftc-ul-k0', 'ftc-ul-k1', 'ftc-ul-k2', 'ftc-ul-ax', 'ftc-ul-ay', 'ftc-ul-zl', 'ftc-ul-xl', 'ftc-ul-yl', 'ftc-ul-dot', 'ftc-ul-pb',
    'ftc-ul-dot2', 'ftc-ul-pb2', 'ftc-ul-ratio', 'ftc-ul-chh'].concat(ids('ftc-ul-ch', 3), ['ftc-ul-side', 'ftc-ul-moral']);
  var UL_W = ['ftc-ul-line', 'ftc-ul-curve'];
  var UL_CHART = 'ftc-ul-ax ftc-ul-ay ftc-ul-zl ftc-ul-xl ftc-ul-yl';
  var ulRow = function (r, k) {
    var c = ulCh[k], ok = c.ratio >= 3;
    return I('ftc-ul-ch' + k, 20, 150 + k * 64, '<i></i><span><b>' + r[0] + '</b><br>' + f('CAC {0} · LTV {1}', yen(c.cac), yen(c.ltv)) + '</span><b>' + num(c.ratio, 1) + '×</b>',
      { w: 464, h: 54, cls: 'ftk-row ' + (ok ? 'green' : 'red') + ' hidden' });
  };
  S.push({
    level: 'core', id: 'cac-ltv-payback', title: 'CAC, LTV and Payback', pillar: 'Unit economics', file: 'unit-economics.md',
    tag: 'A customer is worth winning only if their <b>lifetime value</b> clearly beats what it cost to win them, and the cost comes back fast.',
    code: ul.code,
    html:
      I('ftc-ul-k0', 20, 10, '<small>CAC</small><b>' + yen(UL_CAC) + '</b><i>' + f('¥{0}M ÷ {1}', num(UL_SPEND / 1e6, 1), num(UL_NEW)) + '</i>', { w: 148, cls: 'ftk-kpi blue hidden' }) +
      I('ftc-ul-k1', 178, 10, '<small>Contribution / month</small><b>' + yen(UL_CM) + '</b><i>' + f('{0} − {1}', num(UL_ARPU), num(UL_VAR)) + '</i>', { w: 148, cls: 'ftk-kpi purple hidden' }) +
      I('ftc-ul-k2', 336, 10, '<small>LTV</small><b>' + yen(UL_LTV) + '</b><i>' + f('{0} ÷ {1}%', num(UL_CM), UL_CHURN_BP / 100) + '</i>', { w: 148, cls: 'ftk-kpi green hidden' }) +
      I('ftc-ul-ax', UL_X0, UL_YZ, '', { w: 24 * UL_XM, h: 2, cls: 'ftk-axis hidden' }) +
      I('ftc-ul-ay', UL_X0, 112, '', { w: 2, h: 276, cls: 'ftk-axis hidden' }) +
      I('ftc-ul-zl', 4, UL_YZ - 8, '¥0', { w: 42, cls: 'ftk-lab hidden' }) +
      I('ftc-ul-yl', 4, ulY(-UL_CAC) - 8, '−' + num(UL_CAC), { w: 44, cls: 'ftk-lab hidden' }) +
      I('ftc-ul-xl', ulX(24) - 90, UL_YZ + 8, 'months →', { w: 100, cls: 'ftk-lab hidden' }) +
      svg(wire('ftc-ul-line', UL_LINE, { marker: 'none', cls: 'ftk-wire-g' }) + wire('ftc-ul-curve', UL_CURVE, { marker: 'none', cls: 'dashed ftk-wire-b' })) +
      I('ftc-ul-dot', ulX(UL_PB) - 6, UL_YZ - 6, '', { w: 12, h: 12, cls: 'ftc-dot green hidden' }) +
      I('ftc-ul-pb', ulX(UL_PB) - 92, UL_YZ - 44, f('Payback: {0} months', UL_PB), { w: 150, cls: 'ftk-tag green hidden' }) +
      I('ftc-ul-dot2', ulX(UL_PB2) - 6, ulY(ulCum(UL_PB2) - UL_CAC) - 6, '', { w: 12, h: 12, cls: 'ftc-dot blue hidden' }) +
      I('ftc-ul-pb2', ulX(UL_PB2) + 6, UL_YZ + 14, f('With churn: {0} months', UL_PB2), { w: 170, cls: 'ftk-tag blue hidden' }) +
      I('ftc-ul-ratio', 220, 150, f('LTV : CAC = {0} ÷ {1} = <b>{2}</b>', num(UL_LTV), num(UL_CAC), UL_RATIO), { w: 264, cls: 'ftk-tag green hidden' }) +
      I('ftc-ul-chh', 20, 116, 'By channel: LTV ÷ CAC', { w: 464, cls: 'ftk-cap hidden' }) +
      UL_CH.map(ulRow).join('') +
      sideBox('ftc-ul-side') +
      moral('ftc-ul-moral', 'Win customers for less than they bring in, and win it back fast'),
    steps: [
      { line: ul.at('h1', 'cac'), say: f('Tsubame spent {0} on marketing last quarter and won {1} new active customers: a <b>CAC</b> (customer acquisition cost) of <b>{2}</b>.', yen(UL_SPEND), num(UL_NEW), yen(UL_CAC)), run: function (a) {
        side(a, 'ftc-ul-side', 'Customer acquisition cost', ['All spend to win customers: ads, sign-up bonuses, referral rewards, sales staff.',
          'Divide by customers who became <b>active</b>, not by app downloads.']);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-side');
      }, wait: 4000 },
      { line: ul.at('cm'), say: f('Each active customer brings {0} a month and costs {1} a month to serve, so the <b>contribution</b> is <b>{2}</b> a month.', yen(UL_ARPU), yen(UL_VAR), yen(UL_CM)), run: function (a) {
        side(a, 'ftc-ul-side', 'Contribution per month', ['Revenue per user (<b>ARPU</b>) minus the costs that grow with each user.',
          f('These are the neobank figures from the last lesson, per month: {0} ÷ 12 and {1} ÷ 12.', yen(NB_RT), yen(NB_CT))]);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-side');
      }, wait: 4000 },
      { line: ul.at('pb'), say: f('Start {0} in the hole and add {1} a month: the customer has paid back their cost after <b>{2} months</b>.', yen(UL_CAC), yen(UL_CM), UL_PB), run: function (a) {
        side(a, 'ftc-ul-side', 'Payback period', [f('{0} ÷ {1} = <b>{2} months</b>.', num(UL_CAC), num(UL_CM), UL_PB),
          'Short payback means growth pays for itself sooner and needs less outside money.']);
        wires(a, UL_W, 'ftc-ul-line'); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-side ftc-ul-dot ftc-ul-pb ' + UL_CHART);
      }, wait: 4200 },
      { line: ul.at('h2', 'life'), say: f('But customers leave. With {0}% <b>churn</b> a month, the average customer stays {1} months, and payback stretches to <b>{2} months</b> (dashed line).', UL_CHURN_BP / 100, UL_LIFE, UL_PB2), run: function (a) {
        side(a, 'ftc-ul-side', 'Churn', ['<b>Churn</b>: the share of active customers who stop each month.', f('Average lifetime = 1 ÷ {0}% = <b>{1} months</b>.', UL_CHURN_BP / 100, UL_LIFE),
          'The dashed line counts only the customers still active.']);
        wires(a, UL_W, 'ftc-ul-line ftc-ul-curve'); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-side ftc-ul-dot ftc-ul-pb ftc-ul-dot2 ftc-ul-pb2 ' + UL_CHART);
      }, wait: 4400 },
      { line: ul.at('ltv'), say: f('<b>Lifetime value</b> (LTV) is the contribution over that lifetime: {0} × {1} months = <b>{2}</b>.', yen(UL_CM), UL_LIFE, yen(UL_LTV)), run: function (a) {
        side(a, 'ftc-ul-side', 'Lifetime value', [f('LTV = {0} ÷ {1}% = <b>{2}</b>.', num(UL_CM), UL_CHURN_BP / 100, yen(UL_LTV)),
          'This simple form ignores the time value of money; finance teams often discount it.']);
        wires(a, UL_W, 'ftc-ul-line ftc-ul-curve'); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-dot ftc-ul-pb ftc-ul-dot2 ftc-ul-pb2 ' + UL_CHART);
      }, wait: 4000 },
      { line: ul.at('ratio'), say: f('LTV is <b>{0} times</b> CAC. Investors often look for 3 or more; much higher can mean the firm is spending too little on growth.', UL_RATIO), run: function (a) {
        side(a, 'ftc-ul-side', 'LTV : CAC', [f('{0} ÷ {1} = <b>{2}</b>.', num(UL_LTV), num(UL_CAC), UL_RATIO), 'Below 1: every new customer destroys value.',
          'Around 3: healthy for many consumer apps.']);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-ratio');
      }, wait: 4000 },
      { line: ul.at('h3', 'ch'), say: f('Split by channel, the picture changes: <b>social ads</b> cost {0} a customer and those customers churn faster, so their ratio is only <b>{1}×</b>.', yen(ulCh[0].cac), num(ulCh[0].ratio, 1)), run: function (a) {
        side(a, 'ftc-ul-side', 'Blended hides the truth', [f('Referrals: CAC {0}, low churn, <b>{1}×</b>.', yen(ulCh[1].cac), num(ulCh[1].ratio, 1)),
          f('Partner app (embedded): <b>{0}×</b>.', num(ulCh[2].ratio, 2)), 'Move budget from the red channel to the green ones.']);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-chh ftc-ul-ch0 ftc-ul-ch1 ftc-ul-ch2');
        a.flash('ftc-ul-ch0');
      }, wait: 4400 },
      { line: ul.at('tr'), say: 'Common traps: using <b>revenue</b> instead of contribution, guessing churn from a young cohort, and forgetting sign-up bonuses in CAC.', run: function (a) {
        side(a, 'ftc-ul-side', 'Keep it honest', ['Track each monthly <b>cohort</b>: how many are still active after 3, 6, 12 months?',
          'Include bonuses, referral rewards and free months in CAC.', 'Re-check LTV when rates or prices change.']);
        wires(a, UL_W, ''); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-chh ftc-ul-ch0 ftc-ul-ch1 ftc-ul-ch2');
      }, wait: 4200 },
      { line: ul.at('h1', 'pb', 'ltv'), say: 'Three numbers tell you if growth creates value: <b>CAC</b>, <b>payback</b> and <b>LTV</b>, each checked by channel and cohort.', run: function (a) {
        side(a, 'ftc-ul-side', 'Tsubame in one line', [f('CAC {0} · payback {1}–{2} months · LTV {3} · {4}×.', yen(UL_CAC), UL_PB, UL_PB2, yen(UL_LTV), UL_RATIO)]);
        wires(a, UL_W, 'ftc-ul-line ftc-ul-curve'); paint(a, UL_ALL, 'ftc-ul-k0 ftc-ul-k1 ftc-ul-k2 ftc-ul-side ftc-ul-dot ftc-ul-pb ftc-ul-dot2 ftc-ul-pb2 ftc-ul-moral ' + UL_CHART);
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Take rate and the value chain ======================= */
  var tr = notes('take-rate-value-chain', [
    ['h1', '# Take rate'],
    ['def', 'Take rate = your revenue ÷ the volume that flows through you'],
    ['b1', ''],
    ['h2', '# One ¥10,000 card payment, embedded card'],
    ['mdr', 'Merchant pays a 3.0% fee: ¥300'],
    ['acq', 'Acquirer & processor ¥70 · card network ¥30'],
    ['ich', 'Interchange ¥200 goes to the card issuer side'],
    ['bank', 'Partner bank (the legal issuer) keeps ¥40'],
    ['baas', 'BaaS platform ¥50 · brand app ¥110'],
    ['b2', ''],
    ['h3', '# Scale'],
    ['vol', '¥12 billion a year × 1.1% = ¥132 million for the brand'],
    ['oth', 'Lending marketplace 3.0% · wealth app 0.9% a year']
  ]);
  var TR_PAY = 10000, TR_MDR_BP = 300;
  /* [who, ¥ of the fee, tone] */
  var TR_SPLIT = [['Acquirer & processor', 70, 'gray'], ['Card network', 30, 'purple'], ['Partner bank (issuer)', 40, 'amber'], ['BaaS platform', 50, 'blue'], ['Brand app', 110, 'green']];
  var TR_FEE = TR_PAY * TR_MDR_BP / 10000, TR_ICH = TR_SPLIT[2][1] + TR_SPLIT[3][1] + TR_SPLIT[4][1];
  var TR_VOL = 12000; /* ¥ million a year through the brand's card */
  var trRev = function (k) { return TR_VOL * TR_SPLIT[k][1] / TR_PAY; };
  /* other models: [name, volume ¥ million, revenue ¥ million, note] */
  var TR_OTH = [['Card program (brand)', TR_VOL, trRev(4), 'of card spend'], ['Lending marketplace', 3000, 90, 'of loans arranged'], ['Wealth app', 20000, 180, 'of assets, a year']];
  if (TR_FEE !== 300 || sum(TR_SPLIT.map(function (r) { return r[1]; })) !== TR_FEE || TR_ICH !== 200 || trRev(4) !== 132 || trRev(3) !== 60 || trRev(2) !== 48 ||
    TR_OTH[1][2] * 100 / TR_OTH[1][1] !== 3 || TR_OTH[2][2] * 100 / TR_OTH[2][1] !== 0.9) throw new Error('take-rate-value-chain: data');
  var TR_PX = 1.5, TR_BX = 20, TR_BY = 96;
  var trX = function (k) { return TR_BX + Math.round(sum(TR_SPLIT.slice(0, k).map(function (r) { return r[1]; })) * TR_PX); };
  var TR_SEG = ids('ftc-tr-s', 5), TR_ROW = ids('ftc-tr-r', 5), TR_K = ids('ftc-tr-k', 3);
  var TR_ALL = TR_SEG.concat(TR_ROW, TR_K, ['ftc-tr-pay', 'ftc-tr-fee', 'ftc-tr-ich', 'ftc-tr-side', 'ftc-tr-moral']);
  var TR_WIRES = ['ftc-tr-w0'];
  var trPct = function (v) { return (v * 100 / TR_PAY).toFixed(2) + '%'; };
  var trShow = function (n) { return TR_SEG.slice(0, n).concat(TR_ROW.slice(0, n)).join(' '); };
  var TR_BASE = 'ftc-tr-pay ftc-tr-fee ftc-tr-side';
  S.push({
    level: 'core', id: 'take-rate-value-chain', title: 'Take Rate and the Value Chain', pillar: 'Business', file: 'take-rate.md',
    tag: 'Every firm that touches a payment takes a slice. Your <b>take rate</b> is your slice as a share of the volume.',
    code: tr.code,
    html:
      I('ftc-tr-pay', 20, 24, f('One card payment: <b>{0}</b>', yen(TR_PAY)), { w: 210, cls: 'ftk-tag blue hidden' }) +
      svg(wire('ftc-tr-w0', 'M 236 38 L 262 38', {})) +
      I('ftc-tr-fee', 268, 24, f('Merchant fee: <b>{0}</b> ({1}%)', yen(TR_FEE), (TR_MDR_BP / 100).toFixed(1)), { w: 216, cls: 'ftk-tag amber hidden' }) +
      TR_SPLIT.map(function (r, k) { return I('ftc-tr-s' + k, trX(k), TR_BY, num(r[1]), { w: Math.round(r[1] * TR_PX), h: 44, cls: 'ftk-bar ' + r[2] + ' hidden' }); }).join('') +
      I('ftc-tr-ich', trX(2), TR_BY + 50, f('Interchange {0}: the issuer side', yen(TR_ICH)), { w: Math.round(TR_ICH * TR_PX), cls: 'ftk-tag amber hidden' }) +
      TR_SPLIT.map(function (r, k) {
        return I('ftc-tr-r' + k, 20, 196 + k * 38, '<i></i><span>' + r[0] + '</span><b>' + yen(r[1]) + '</b><em>' + trPct(r[1]) + '</em>', { w: 464, h: 32, cls: 'ftk-row ' + r[2] + ' hidden' });
      }).join('') +
      TR_OTH.map(function (r, k) {
        return I('ftc-tr-k' + k, 20 + k * 158, 200, '<small>' + r[0] + '</small><b>' + num(r[2] * 100 / r[1], 1) + '%</b><i>' + r[3] + '</i><i>' +
          f('¥{0}M on ¥{1}M', num(r[2]), num(r[1])) + '</i>', { w: 148, cls: 'ftk-kpi ' + (k === 0 ? 'green' : 'purple') + ' hidden' });
      }).join('') +
      sideBox('ftc-tr-side') +
      moral('ftc-tr-moral', 'Each layer is paid for the risk or work it carries'),
    steps: [
      { line: tr.at('h1', 'def', 'h2'), say: 'Shoppers at Mochi Market (a fictional shopping app) pay with its own branded card. Follow one <b>¥10,000</b> payment to see who earns what.', run: function (a) {
        side(a, 'ftc-tr-side', 'Who is in the chain', ['<b>Mochi Market</b>: the brand app that owns the customer.', '<b>Kumo Rails</b>: the BaaS platform (fictional).',
          '<b>Minato Bank</b>: the partner bank that legally issues the card (fictional).']);
        wires(a, TR_WIRES, ''); paint(a, TR_ALL, 'ftc-tr-pay ftc-tr-side');
      }, wait: 4200 },
      { line: tr.at('mdr'), say: f('The shop that accepts the card pays a <b>merchant fee</b> of {0}%: {1} on this payment. That fee is the pie everyone shares.', (TR_MDR_BP / 100).toFixed(1), yen(TR_FEE)), run: function (a) {
        side(a, 'ftc-tr-side', 'The pie', ['The shopper pays ¥10,000; the shop receives ¥9,700.', 'Rates differ by shop type, size and country; this one is an example.']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE);
      }, wait: 3800 },
      { line: tr.at('acq'), say: f('The shop\'s side takes the first slices: the <b>acquirer</b> and processor keep {0}, and the <b>card network</b> charges {1}.', yen(TR_SPLIT[0][1]), yen(TR_SPLIT[1][1])), run: function (a) {
        side(a, 'ftc-tr-side', 'Merchant side', ['<b>Acquirer</b>: signs up shops and pays them out.', '<b>Network</b>: the card brand\'s rails and rules.',
          'The Payments & Cards track covers this side in depth.']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(2));
      }, wait: 4000 },
      { line: tr.at('ich'), say: f('The rest, <b>{0}</b>, is <b>interchange</b>: it flows to the side that issued the card. In embedded finance, that side is three companies.', yen(TR_ICH)), run: function (a) {
        side(a, 'ftc-tr-side', 'Issuer side', ['Interchange pays the issuer for the risk and cost of the card.', 'Here the bank, the BaaS platform and the brand share it by contract.']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(2) + ' ftc-tr-ich');
      }, wait: 4000 },
      { line: tr.at('bank'), say: f('The <b>partner bank</b> is the legal issuer. It keeps {0} for its licence, its balance sheet and the compliance it is responsible for.', yen(TR_SPLIT[2][1])), run: function (a) {
        side(a, 'ftc-tr-side', 'Partner bank', ['Holds the customer money and answers to the regulator.', 'Approves the brand\'s programme and checks it all the time.']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(3) + ' ftc-tr-ich');
        a.flash('ftc-tr-s2');
      }, wait: 4000 },
      { line: tr.at('baas'), say: f('The <b>BaaS platform</b> takes {0} for its APIs, ledger, card processing and programme management.', yen(TR_SPLIT[3][1])), run: function (a) {
        side(a, 'ftc-tr-side', 'BaaS platform', ['One integration gives the brand accounts, cards and payments.', 'It earns from many brands on one bank: a volume business.']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(4) + ' ftc-tr-ich');
        a.flash('ftc-tr-s3');
      }, wait: 3800 },
      { line: tr.at('baas', 'vol'), say: f('The <b>brand</b> keeps {0}: a take rate of <b>{1}</b>. On {2} of yearly card spend, that is ¥{3} million.', yen(TR_SPLIT[4][1]), trPct(TR_SPLIT[4][1]), '¥' + num(TR_VOL / 1000) + ' billion', num(trRev(4))), run: function (a) {
        side(a, 'ftc-tr-side', 'Yearly, at ¥12 billion of spend', [f('Brand: ¥{0} million.', num(trRev(4))), f('BaaS platform: ¥{0} million.', num(trRev(3))),
          f('Partner bank: ¥{0} million.', num(trRev(2)))]);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(5) + ' ftc-tr-ich');
        a.flash('ftc-tr-s4');
      }, wait: 4400 },
      { line: tr.at('oth'), say: 'Take rates differ by model: a lending marketplace may take <b>3%</b> of each loan it arranges; a wealth app around <b>0.9%</b> of assets each year.', run: function (a) {
        side(a, 'ftc-tr-side', 'Compare like with like', ['A card take rate is per payment.', 'A wealth fee repeats every year on the same money.',
          'Always say what the volume is: spend, loans or assets.']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + TR_SEG.join(' ') + ' ftc-tr-ich ' + TR_K.join(' '));
      }, wait: 4200 },
      { line: tr.at('h1', 'def'), say: 'The layer that <b>owns the customer</b> has pricing power; the layers that carry <b>risk and licences</b> are paid for that.', run: function (a) {
        side(a, 'ftc-tr-side', 'Questions for any deal', ['What is the volume, and what is my share of it?', 'Which risk do I carry for that share?',
          'Who could replace me, and how easily?']);
        wires(a, TR_WIRES, 'ftc-tr-w0'); paint(a, TR_ALL, TR_BASE + ' ' + trShow(5) + ' ftc-tr-ich ftc-tr-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'fintech-business-models': {
      facts: [
        ['Neobank', 'A bank that serves customers only through an app; it holds a licence itself or works through a partner bank'],
        ['Embedded finance', 'Financial products offered inside a non-financial brand\'s app or checkout'],
        ['BaaS (banking as a service)', 'A provider that packages a licensed bank\'s services as APIs for other firms'],
        ['BNPL', 'Buy now, pay later: a purchase split into parts, usually paid for by a merchant fee'],
        ['Stablecoin', 'A digital token designed to keep a stable value, usually backed by reserves in a currency']
      ],
      pitfalls: [
        'Calling everything "fintech" without asking who holds the licence; that decides the cost, the risk and who the regulator talks to.',
        'Counting downloads as customers. Only active users bring revenue.',
        'Treating a high-rate year as normal: deposit and reserve income falls quickly when rates fall.'
      ],
      uses: [
        'Investors sort fintech start-ups by engine: fee businesses, balance businesses and credit businesses get different valuations.',
        'Retailers and platforms decide whether to add a wallet, card or pay-later option to their app.',
        'Banks decide whether to compete with neobanks or to become the partner bank behind them.'
      ],
      interview: [
        { q: 'How does a neobank make money?', a: 'Mainly interchange on card spending, the margin on deposits and paid plans, plus FX and other fees. It needs active users and primary accounts, because each user brings little.' },
        { q: 'What is the difference between a lending platform and BNPL?', a: 'Both lend, but BNPL is short, small and tied to a purchase, and is paid for mainly by the merchant fee; a lending platform earns interest and fees from the borrower.' }
      ]
    },
    'neobank-unit-revenue': {
      facts: [
        ['Active user', 'A customer who used the account in the period (for example, made a payment this month)'],
        ['Primary account', 'The account where a customer\'s salary lands and most spending happens'],
        ['Interchange', 'A fee from the merchant\'s side to the card issuer on each card payment'],
        ['Deposit margin', 'Interest earned on customer balances minus interest paid to customers'],
        ['Cost to serve', 'Costs that grow with each user: processing, KYC, support, cloud, fraud']
      ],
      pitfalls: [
        'Reporting revenue per registered user, which looks small, or per paying user, which looks too big. Use active users and say so.',
        'Ignoring fixed costs: a positive contribution per user does not mean the company makes a profit.',
        'Building a plan on today\'s rates. Stress the deposit margin downwards.'
      ],
      uses: [
        'Board packs show revenue and cost per active user every month.',
        'Product teams pick features that move users to primary-account use, such as salary deposit or bill payment.',
        'Partner-bank negotiations focus on the interchange and deposit-margin share.'
      ],
      interview: [
        { q: 'A neobank has a positive contribution per user but still loses money. Why?', a: 'Fixed costs such as staff, technology teams and brand spending are larger than the total contribution. It needs more active users or lower fixed costs to pass break-even.' },
        { q: 'Why do neobanks care so much about salary deposits?', a: 'Salary makes the account primary: balances rise, card spend rises and churn falls, which lifts revenue per user.' }
      ]
    },
    'cac-ltv-payback': {
      facts: [
        ['CAC', 'Customer acquisition cost: total spend to win customers ÷ new active customers'],
        ['ARPU', 'Average revenue per user, usually per month'],
        ['Churn', 'Share of customers who stop being active in a period'],
        ['LTV', 'Lifetime value: contribution a customer brings over their expected lifetime'],
        ['Payback period', 'Months until a customer\'s contribution has covered their CAC']
      ],
      pitfalls: [
        'Computing LTV from revenue instead of contribution, which can make it several times too big.',
        'Leaving sign-up bonuses and referral rewards out of CAC.',
        'Trusting a blended CAC: one expensive channel can hide behind a cheap one.'
      ],
      uses: [
        'Growth teams move marketing budget between channels each month by LTV : CAC.',
        'Investors ask for cohort charts and payback before funding growth.',
        'Pricing teams test how a new plan changes ARPU and churn.'
      ],
      interview: [
        { q: 'CAC ¥2,400, monthly contribution ¥300, churn 2%. What are payback and LTV?', a: 'Payback is 2,400 ÷ 300 = 8 months (about 9 with churn). LTV is 300 ÷ 0.02 = ¥15,000, so LTV : CAC is 6.25.' },
        { q: 'Why might a very high LTV : CAC be a warning?', a: 'It can mean the company is under-investing in growth, or that LTV is over-estimated from a young cohort.' }
      ]
    },
    'take-rate-value-chain': {
      facts: [
        ['Take rate', 'Revenue ÷ the volume (payments, loans or assets) that flows through the business'],
        ['Merchant discount rate', 'The fee a shop pays to accept a card, as a percentage of the payment'],
        ['Interchange', 'The part of the merchant fee that goes to the card issuer side'],
        ['Issuer / acquirer', 'Issuer: the bank behind the cardholder; acquirer: the firm behind the shop'],
        ['Revenue share', 'A contract that splits income between the brand, the BaaS provider and the bank']
      ],
      pitfalls: [
        'Comparing a yearly wealth fee with a one-off card fee as if they were the same kind of take rate.',
        'Forgetting that the partner bank can change its terms or end the programme.',
        'Promising card rewards larger than the brand\'s share of interchange.'
      ],
      uses: [
        'Brands model how much a co-branded card or account could earn before signing with a BaaS provider.',
        'BaaS providers price per account, per card and as a share of interchange.',
        'Analysts compare marketplaces by take rate and volume growth.'
      ],
      interview: [
        { q: 'What is a take rate and why does it matter?', a: 'It is the share of the volume a business keeps as revenue. With the volume, it tells you revenue, and it shows pricing power: who can raise their slice.' },
        { q: 'In an embedded card programme, who shares interchange?', a: 'The partner bank that legally issues the card, the BaaS or programme manager, and the brand, according to their contracts.' }
      ]
    }
  });
})();
