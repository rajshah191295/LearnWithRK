/* E-commerce track: Advanced lessons (level 'adv'): the rules a checkout must follow (payments security,
 * strong authentication, consumer and privacy rules), fraud scores and chargebacks as a cost trade-off, and
 * recommendations and other AI use cases measured with an A/B test.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with ecm3- (CSS: advanced.css).
 * People, companies and figures are fictional examples. Rules are described as of 2025, in outline only:
 * general education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral ecm3-moral hidden' }); };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('ecommerce adv ' + name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var first = function (arr, n) { return arr.slice(0, n).join(' '); };

  var S = [];

  /* ======================= 1. Rules: payments, consumers and data ======================= */
  var RS = notes('ecom-rules-security', [
    ['h1', '# The rules behind one checkout (as of 2025)'],
    ['', ''],
    ['p', 'Price: show the total the shopper pays (Japan: tax-inclusive)'],
    ['c', 'Card data: PCI DSS, the card brands’ security standard'],
    ['s', 'Strong authentication: EU PSD2 SCA; Japan EMV 3-D Secure'],
    ['d', 'Personal data: GDPR (EU), APPI (Japan): purpose, consent'],
    ['r', 'Seller info and returns policy on the site'],
    ['f', 'Final check screen before “Place order” (Japan, 2022)'],
    ['', ''],
    ['h2', '# How teams handle it'],
    ['t1', '- Hosted fields keep card data off your servers'],
    ['t2', '- Legal reviews the checkout before launch'],
    ['t3', '- Rules change: re-check every year'],
    ['', ''],
    ['h3', '# Takeaway'],
    ['t', 'Design compliance into the checkout, not after it']
  ]);
  var RS_NET = 7500, RS_TAX = 10, RS_TOT = RS_NET * (100 + RS_TAX) / 100, RS_RET_DAYS = 8;
  if (RS_TOT !== 8250) throw new Error('ecom-rules-security: data drifted');
  /* checkout parts: [label, tone] */
  var RS_M = [
    ['Total <b>' + yen(RS_TOT) + '</b> (tax incl.)', 'blue'],
    ['Card number 🔒 hosted field', 'green'],
    ['Bank check: 3-D Secure', 'green'],
    ['☐ Send me offers (opt-in)', 'purple'],
    ['Seller info · Returns policy', 'amber'],
    ['Final check → <b>Place order</b>', 'red']
  ];
  /* rule panels: [title, lines] */
  var RS_R = [
    ['Show the full price', ['Show what the shopper will really pay, with fees and shipping before the final step.',
      'Japan: prices shown to consumers must include consumption tax (since April 2021): ' + yen(RS_NET) + ' + ' + RS_TAX + '% = ' + yen(RS_TOT) + '.']],
    ['PCI DSS · card data', ['A security standard set by the card brands for anyone who stores, processes or sends card data.',
      'Hosted fields or a payment page from the PSP keep card data off your servers, so far fewer of its checks apply to you.']],
    ['Strong customer authentication', ['EU (PSD2): most online card payments need two of: something you know, have or are.',
      'Japan: online shops were required to use EMV 3-D Secure by the end of March 2025.']],
    ['Personal data and consent', ['GDPR (EU) and APPI (Japan): say why you collect data, keep only what you need, protect it, report breaches.',
      'Marketing needs a clear opt-in, never a box that is ticked for the shopper.']],
    ['Seller info and returns', ['Show who sells (name, address, contact) and the returns policy.',
      'Japan: online orders have no cooling-off period, but if no returns policy is shown, the buyer may return within ' + RS_RET_DAYS + ' days of delivery at their own cost.']],
    ['Final confirmation screen', ['Japan (2022 amendment to the Act on Specified Commercial Transactions): the last screen must clearly show items, price, payment, delivery timing and cancellation terms.',
      'It must not trick the shopper into a subscription.']]
  ];
  var RS_N = RS_M.length;
  if (RS_R.length !== RS_N) throw new Error('ecom-rules-security: panels');
  var RS_MY = function (k) { return 76 + k * 46; };
  var RS_P = ids('ecm3-rs-m', RS_N), RS_PN = ids('ecm3-rs-p', RS_N), RS_W = ids('ecm3-rs-w', RS_N), RS_C = ids('ecm3-rs-c', RS_N);
  var RS_ALL = RS_P.concat(RS_PN, RS_C, ['ecm3-rs-frame', 'ecm3-rs-yr', 'ecm3-rs-moral']);
  var RS_CHK = ['Price', 'PCI DSS', '3-D Secure', 'Consent', 'Returns', 'Final check'];
  /* step k (0..5): highlight part k, show its rule panel and wire, and the checklist so far */
  var rsStep = function (a, k, extra) {
    var on = 'ecm3-rs-frame ' + RS_P.join(' ') + (k >= 0 ? ' ' + RS_PN[k] : '') + ' ' + first(RS_C, k + 1) + (extra ? ' ' + extra : '');
    paint(a, RS_ALL, on);
    wires(a, RS_W, k >= 0 ? RS_W[k] : '');
    mark(a, RS_P, k >= 0 && k < RS_N ? [RS_P[k]] : [], 'ecm3-hot');
  };

  S.push({
    level: 'adv', id: 'ecom-rules-security', title: 'Rules: Payments, Consumers and Data', pillar: 'Regulation', file: 'checkout-rules.md',
    tag: 'Walk down one checkout page and meet the rule behind each part: <b>price display</b>, <b>PCI DSS</b>, <b>3-D Secure</b>, <b>consent</b>, <b>returns</b> and the <b>final check</b>.',
    code: RS.code,
    html:
      svg(RS_M.map(function (m, k) { return wire(RS_W[k], 'M 312 ' + (RS_MY(k) + 19) + ' L 398 150', {}); }).join('')) +
      I('ecm3-rs-frame', 20, 26, hd('Checkout · Sorano Home'), { w: 300, h: 340, cls: 'card gray ecm3-frame hidden' }) +
      RS_M.map(function (m, k) { return I(RS_P[k], 34, RS_MY(k), m[0], { w: 272, h: 38, cls: 'ecm3-part ' + m[1] + ' hidden' }); }).join('') +
      RS_R.map(function (r, k) {
        return I(RS_PN[k], 400, 26, hd(r[0]) + r[1].map(function (l) { return '<p>' + l + '</p>'; }).join(''), { w: 380, cls: 'card ' + RS_M[k][1] + ' ecm3-rule hidden' });
      }).join('') +
      RS_CHK.map(function (c, k) {
        return I(RS_C[k], 400 + (k % 3) * 128, 286 + Math.floor(k / 3) * 38, '✓ ' + c, { w: 120, cls: 'ecm3-chk green hidden' });
      }).join('') +
      I('ecm3-rs-yr', 20, 374, 'As of 2025 · rules differ by country and change: check with legal', { w: 300, cls: 'ecm3-note hidden' }) +
      moral('ecm3-rs-moral', 396, 'Design compliance into the checkout, not after it'),
    steps: [
      { line: RS.at('h1'), say: 'A checkout page looks simple, but almost every part of it is shaped by a <b>rule</b>. Walk down this one from top to bottom.', run: function (a) {
        rsStep(a, -1); a.flash('ecm3-rs-frame');
      }, wait: 3400 },
      { line: RS.at('p'), say: '<b>Price</b>: show the total the shopper will pay. In Japan, prices for consumers must include consumption tax: ' + yen(RS_NET) + ' becomes ' + yen(RS_TOT) + '.', run: function (a) {
        rsStep(a, 0);
      }, wait: 4000 },
      { line: RS.at('c', 't1'), say: '<b>PCI DSS</b> protects card data. A hosted field from the PSP keeps the card number off your servers, so far fewer of its checks apply to you.', run: function (a) {
        rsStep(a, 1);
      }, wait: 4000 },
      { line: RS.at('s'), say: '<b>Strong customer authentication</b>: the bank checks it is really the cardholder. The EU requires it under PSD2; Japan required EMV 3-D Secure by the end of March 2025.', run: function (a) {
        rsStep(a, 2);
      }, wait: 4200 },
      { line: RS.at('d'), say: '<b>Personal data</b>: GDPR in the EU and APPI in Japan. Collect only what you need, say why, and ask for a real <b>opt-in</b> before sending offers.', run: function (a) {
        rsStep(a, 3);
      }, wait: 4000 },
      { line: RS.at('r'), say: 'Show <b>who sells</b> and the <b>returns policy</b>. In Japan, online orders have no cooling-off period, but with no policy shown the buyer may return within ' + RS_RET_DAYS + ' days.', run: function (a) {
        rsStep(a, 4);
      }, wait: 4400 },
      { line: RS.at('f'), say: 'Japan’s 2022 rules ask for a clear <b>final confirmation screen</b>: items, price, payment, delivery and cancellation terms, with no hidden subscription.', run: function (a) {
        rsStep(a, 5);
      }, wait: 4200 },
      { line: RS.at('h2', 't2', 't3'), say: 'Teams treat these as <b>requirements</b>: legal reviews the checkout before launch, and the list is checked again each year because rules change.', run: function (a) {
        rsStep(a, 5, 'ecm3-rs-yr'); mark(a, RS_P, [], 'ecm3-hot'); wires(a, RS_W, '');
      }, wait: 4000 },
      { line: RS.at('h3', 't'), say: 'Compliance built into the design is cheap. Added after launch, it means rework, fines or blocked payments.', run: function (a) {
        rsStep(a, 5, 'ecm3-rs-yr ecm3-rs-moral'); mark(a, RS_P, [], 'ecm3-hot'); wires(a, RS_W, '');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Fraud, risk scores and chargebacks ======================= */
  var FD = notes('ecom-fraud', [
    ['h1', '# Fraud signals on one order'],
    ['g1', '- New account, billing ≠ shipping address'],
    ['g2', '- 3 cards tried in 10 minutes'],
    ['g3', '- Easy-to-resell item (a game console)'],
    ['', ''],
    ['h2', '# 10,000 orders a month, scored 0–100'],
    ['b1', 'Fraud: 50 orders · a chargeback costs ¥9,500'],
    ['b2', 'A good order declined loses ¥2,400 of margin'],
    ['b3', 'A manual review costs ¥300'],
    ['', ''],
    ['h3', '# Compare the policies'],
    ['p1', 'Allow all: ¥475,000'],
    ['p2', 'Decline 60+: ¥695,000 (too many good orders lost)'],
    ['p3', 'Decline 80+: ¥357,500'],
    ['p4', 'Review 60–79, decline 80+: ¥279,500'],
    ['', ''],
    ['h4', '# Chargebacks'],
    ['c1', 'Cardholder disputes → issuer → PSP → shop'],
    ['c2', 'After 3-D Secure, fraud liability usually moves to the issuer'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Count the good orders you turn away, not only the fraud']
  ]);
  /* score bands: [label, good orders, fraud orders] */
  var FD_B = [['0–19', 7000, 2], ['20–39', 2000, 3], ['40–59', 700, 5], ['60–79', 200, 15], ['80–100', 50, 25]];
  var FD_CB = 9500, FD_LOST = 2400, FD_REV = 300;
  var FD_GOOD = sum(FD_B.map(function (b) { return b[1]; })), FD_FRAUD = sum(FD_B.map(function (b) { return b[2]; }));
  /* action per band: 0 allow, 1 review, 2 decline (a review catches the fraud and passes the good orders) */
  var FD_POL = [
    ['Allow all', [0, 0, 0, 0, 0]],
    ['Decline 60+', [0, 0, 0, 2, 2]],
    ['Decline 80+', [0, 0, 0, 0, 2]],
    ['Review 60–79 · decline 80+', [0, 0, 0, 1, 2]]
  ];
  var fdCost = function (acts) {
    var c = 0;
    FD_B.forEach(function (b, k) {
      if (acts[k] === 0) c += b[2] * FD_CB;
      else if (acts[k] === 2) c += b[1] * FD_LOST;
      else c += (b[1] + b[2]) * FD_REV;
    });
    return c;
  };
  var FD_C = FD_POL.map(function (p) { return fdCost(p[1]); });
  if (FD_GOOD + FD_FRAUD !== 10000 || FD_FRAUD !== 50 || FD_C.join() !== '475000,695000,357500,279500') throw new Error('ecom-fraud: data drifted');
  var FD_MAXC = Math.max.apply(null, FD_C), FD_BEST = FD_C.indexOf(Math.min.apply(null, FD_C));
  var FD_ACT = [['allow', 'green'], ['review', 'amber'], ['decline', 'red']];
  var FD_R = ids('ecm3-fd-r', 5), FD_A = ids('ecm3-fd-a', 5), FD_P = ids('ecm3-fd-p', 4), FD_CF = ids('ecm3-fd-cf', 4), FD_CW = ids('ecm3-fd-cw', 3);
  var FD_ALL = ['ecm3-fd-sig', 'ecm3-fd-th', 'ecm3-fd-l3', 'ecm3-fd-moral'].concat(FD_R, FD_A, FD_P, FD_CF);
  var FD_TABLE = 'ecm3-fd-sig ecm3-fd-th ' + FD_R.join(' ');
  var fdPol = function (a, p) { /* show policy p's actions in the table; p < 0 hides them */
    FD_B.forEach(function (b, k) {
      if (p < 0) return;
      var act = FD_ACT[FD_POL[p][1][k]];
      a.text(FD_A[k], act[0]); tone(a, FD_A[k], act[1]);
    });
  };
  var fdShow = function (a, n, extra, hot) { /* table + first n policy bars */
    paint(a, FD_ALL, FD_TABLE + (n ? ' ' + first(FD_A, 5) + ' ' + first(FD_P, n) : '') + (extra ? ' ' + extra : ''));
    fdPol(a, n - 1);
    mark(a, FD_P, hot === undefined ? (n ? [FD_P[n - 1]] : []) : hot, 'ecm3-hot');
  };

  S.push({
    level: 'adv', id: 'ecom-fraud', title: 'Fraud, Risk Scores and Chargebacks', pillar: 'Risk', file: 'fraud.md',
    tag: 'Score every order, then choose <b>allow, review or decline</b>. The cheapest policy counts both the fraud and the <b>good orders you lose</b>.',
    code: FD.code,
    html:
      svg(['M 475 336 L 485 336', 'M 575 336 L 585 336', 'M 665 336 L 675 336'].map(function (d, k) { return wire(FD_CW[k], d, {}); }).join('')) +
      I('ecm3-fd-sig', 20, 20, hd('Order #5531 · risk score 86') +
        '<div class="ecm3-sg">new account · billing ≠ shipping</div><div class="ecm3-sg">3 cards tried in 10 minutes</div><div class="ecm3-sg">game console, easy to resell</div>',
        { w: 310, cls: 'card red ecm3-card hidden' }) +
      I('ecm3-fd-th', 20, 176, '<span>score</span><span>good</span><span>fraud</span><span>action</span>', { w: 310, cls: 'ecm3-row ecm3-head hidden' }) +
      FD_B.map(function (b, k) {
        return I(FD_R[k], 20, 204 + k * 34, '<span>' + b[0] + '</span><span>' + num(b[1]) + '</span><span class="ecm3-fr">' + b[2] + '</span><span></span>', { w: 310, cls: 'ecm3-row hidden' }) +
          I(FD_A[k], 250, 208 + k * 34, '', { w: 76, cls: 'ecm3-act gray hidden' });
      }).join('') +
      I('ecm3-fd-l3', 350, 20, hd('Monthly cost of each policy'), { w: 430, cls: 'ecm3-title hidden' }) +
      FD_POL.map(function (p, k) {
        var w = Math.round(250 * FD_C[k] / FD_MAXC);
        return I(FD_P[k], 350, 52 + k * 56, '<div class="ecm3-pn">' + p[0] + '</div><div class="ecm3-pb"><i style="width:' + w + 'px"></i><b>' + yen(FD_C[k]) + '</b></div>',
          { w: 430, cls: 'ecm3-pol ' + (k === FD_BEST ? 'green' : k === 1 ? 'red' : 'blue') + ' hidden' });
      }).join('') +
      ['Cardholder disputes', 'Issuer', 'PSP', 'Shop: evidence'].map(function (t, k) {
        return I(FD_CF[k], [350, 486, 586, 676][k], 316, t, { w: [124, 88, 78, 104][k], cls: 'ecm3-cf amber hidden' });
      }).join('') +
      moral('ecm3-fd-moral', 400, 'Count the good orders you turn away, not only the fraud'),
    steps: [
      { line: FD.at('h1', 'g1', 'g2', 'g3'), say: 'Fraud checks read <b>signals</b>: a new account, addresses that do not match, several cards tried fast, an item easy to resell. Together they give a <b>risk score</b>.', run: function (a) {
        paint(a, FD_ALL, 'ecm3-fd-sig'); wires(a, FD_CW, ''); a.flash('ecm3-fd-sig');
      }, wait: 4000 },
      { line: FD.at('h2', 'b1'), say: 'Score all ' + num(FD_GOOD + FD_FRAUD) + ' orders of a month. Only ' + FD_FRAUD + ' are fraud, and most of them have <b>high scores</b>, but so do some good orders.', run: function (a) {
        fdShow(a, 0); wires(a, FD_CW, '');
      }, wait: 4000 },
      { line: FD.at('h3', 'p1'), say: '<b>Allow all</b>: every fraud order becomes a chargeback at ' + yen(FD_CB) + ' each (goods, fee and work): ' + yen(FD_C[0]) + ' a month.', run: function (a) {
        fdShow(a, 1, 'ecm3-fd-l3'); wires(a, FD_CW, '');
      }, wait: 4000 },
      { line: FD.at('b2', 'p2'), say: '<b>Decline 60+</b> stops most fraud, but turns away ' + (FD_B[3][1] + FD_B[4][1]) + ' good orders at ' + yen(FD_LOST) + ' each. Total ' + yen(FD_C[1]) + ': worse than doing nothing.', run: function (a) {
        fdShow(a, 2, 'ecm3-fd-l3'); wires(a, FD_CW, '');
      }, wait: 4400 },
      { line: FD.at('p3'), say: '<b>Decline 80+</b> only blocks the riskiest band: ' + yen(FD_C[2]) + '. Better, but the ' + FD_B[3][2] + ' fraud orders in the 60–79 band still get through.', run: function (a) {
        fdShow(a, 3, 'ecm3-fd-l3'); wires(a, FD_CW, '');
      }, wait: 4000 },
      { line: FD.at('b3', 'p4'), say: 'Send the 60–79 band to <b>manual review</b> (' + yen(FD_REV) + ' per order) and decline 80+. Cost falls to <b>' + yen(FD_C[3]) + '</b>, the best of the four.', run: function (a) {
        fdShow(a, 4, 'ecm3-fd-l3'); wires(a, FD_CW, '');
      }, wait: 4400 },
      { line: FD.at('h4', 'c1'), say: 'A <b>chargeback</b> starts when the cardholder disputes a payment with their bank. The issuer pulls the money back through the PSP, and the shop may send <b>evidence</b>.', run: function (a) {
        fdShow(a, 4, 'ecm3-fd-l3 ' + FD_CF.join(' '), []); wires(a, FD_CW, FD_CW.join(' '));
      }, wait: 4200 },
      { line: FD.at('c2'), say: 'With <b>3-D Secure</b>, fraud liability for an authenticated payment usually <b>shifts to the issuer</b>, one more reason to use it on risky orders.', run: function (a) {
        fdShow(a, 4, 'ecm3-fd-l3 ' + FD_CF.join(' '), []); wires(a, FD_CW, FD_CW.join(' ')); mark(a, FD_CF, [FD_CF[1]], 'ecm3-hot');
      }, wait: 4000 },
      { line: FD.at('h5', 't'), say: 'Fraud control is a <b>trade-off</b>. Count the fraud you stop and the good customers you turn away, then tune the thresholds every month.', run: function (a) {
        fdShow(a, 4, 'ecm3-fd-l3 ecm3-fd-moral', [FD_P[FD_BEST]]); wires(a, FD_CW, ''); mark(a, FD_CF, [], 'ecm3-hot');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Recommendations and AI use cases ======================= */
  var RA = notes('ecom-recs-ai', [
    ['h1', '# “Bought together” for the linen duvet cover'],
    ['r1', '1,000 orders had the duvet cover; how many also had…'],
    ['r2', 'Share of those orders = confidence'],
    ['r3', 'Lift = confidence ÷ how common the item is anyway'],
    ['r4', 'Recommend items with lift well above 1'],
    ['r5', 'New item, no history? Use its attributes (cold start)'],
    ['', ''],
    ['h2', '# Prove it with an A/B test'],
    ['a1', 'Half the shoppers see the widget, half do not'],
    ['a2', 'Revenue per session: ¥180 → ¥202.5 (+12.5%)'],
    ['', ''],
    ['h3', '# Other AI use cases'],
    ['u1', 'Search that understands meaning'],
    ['u2', 'Draft product copy (a person checks the facts)'],
    ['u3', 'Demand forecasts for buying and stock'],
    ['u4', 'Support assistant for order questions'],
    ['', ''],
    ['h4', '# Risks'],
    ['k1', 'Made-up specs, unfair bias, privacy'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Recommend by lift, prove with a test, keep people on the facts']
  ]);
  /* items bought with the duvet cover: [name, orders with both (of 1,000), share of all orders that have it (%)] */
  var RA_BASE = 1000;
  var RA_I = [['Pillowcase', 400, 10], ['Fitted sheet', 250, 8], ['Candle', 60, 12], ['Mug', 20, 15]];
  var RA_CONF = RA_I.map(function (r) { return 100 * r[1] / RA_BASE; });
  var RA_LIFT = RA_I.map(function (r, k) { return Math.round(10 * RA_CONF[k] / r[2]) / 10; });
  var RA_CTL = [2.4, 7500], RA_VAR = [2.5, 8100];
  var RA_RPS0 = Math.round(RA_CTL[0] * RA_CTL[1] / 10) / 10, RA_RPS1 = Math.round(RA_VAR[0] * RA_VAR[1] / 10) / 10, RA_UP = Math.round(1000 * (RA_RPS1 / RA_RPS0 - 1)) / 10;
  if (RA_CONF.join() !== '40,25,6,2' || RA_LIFT.join() !== '4,3.1,0.5,0.1' || RA_RPS0 !== 180 || RA_RPS1 !== 202.5 || RA_UP !== 12.5) throw new Error('ecom-recs-ai: data drifted');
  var RA_RW = ids('ecm3-ra-row', 4), RA_BR = ids('ecm3-ra-br', 4), RA_U = ids('ecm3-ra-u', 4), RA_K = ids('ecm3-ra-k', 3);
  var RA_ALL = ['ecm3-ra-prod', 'ecm3-ra-wid', 'ecm3-ra-cold', 'ecm3-ra-ab0', 'ecm3-ra-ab1', 'ecm3-ra-up', 'ecm3-ra-moral'].concat(RA_RW, RA_U, RA_K);
  var RA_MAXW = 130;
  /* mode: 0 counts, 1 confidence, 2 lift */
  var raRows = function (a, mode) {
    RA_I.forEach(function (r, k) {
      var w = mode === 2 ? Math.round(RA_MAXW * RA_LIFT[k] / RA_LIFT[0]) : Math.round(RA_MAXW * r[1] / RA_I[0][1]);
      a.css(RA_BR[k], 'width', Math.max(3, w) + 'px');
      a.text(RA_RW[k] + '-v', mode === 0 ? num(r[1]) : mode === 1 ? RA_CONF[k] + '%' : 'lift ' + RA_LIFT[k]);
      tone(a, RA_RW[k], mode === 2 ? (RA_LIFT[k] > 1 ? 'green' : 'red') : 'blue');
    });
  };
  var RA_LEFT = 'ecm3-ra-prod ' + RA_RW.join(' ');

  S.push({
    level: 'adv', id: 'ecom-recs-ai', title: 'Recommendations and AI Use Cases', pillar: 'AI', file: 'recommendations.md',
    tag: 'Build “bought together” from real baskets with <b>confidence</b> and <b>lift</b>, prove it with an <b>A/B test</b>, then meet other AI uses and their risks.',
    code: RA.code,
    html:
      I('ecm3-ra-prod', 20, 22, hd('Linen duvet cover') + '<div class="ecm3-sub">in ' + num(RA_BASE) + ' orders last quarter</div>', { w: 360, cls: 'card blue ecm3-card hidden' }) +
      RA_I.map(function (r, k) {
        return I(RA_RW[k], 20, 106 + k * 48, '<span class="ecm3-rn">' + r[0] + '</span><span class="ecm3-rb"><i id="' + RA_BR[k] + '"></i></span><b id="' + RA_RW[k] + '-v"></b>',
          { w: 360, cls: 'ecm3-rec blue hidden' });
      }).join('') +
      I('ecm3-ra-cold', 20, 306, 'New item, no history → use its attributes: same collection, same colour', { w: 360, cls: 'ecm3-note2 purple hidden' }) +
      I('ecm3-ra-wid', 410, 22, hd('Goes well with') + '<div class="ecm3-wi">▣ ' + RA_I[0][0] + '</div><div class="ecm3-wi">▣ ' + RA_I[1][0] + '</div>', { w: 370, cls: 'card green ecm3-card hidden' }) +
      I('ecm3-ra-ab0', 410, 160, hd('A · no widget') + '<div class="ecm3-kv">' + RA_CTL[0] + '% × ' + yen(RA_CTL[1]) + ' = <b>' + yen(RA_RPS0) + '</b> / session</div>', { w: 370, cls: 'card gray ecm3-card hidden' }) +
      I('ecm3-ra-ab1', 410, 232, hd('B · with widget') + '<div class="ecm3-kv">' + RA_VAR[0] + '% × ' + yen(RA_VAR[1]) + ' = <b>¥' + RA_RPS1 + '</b> / session</div>', { w: 370, cls: 'card green ecm3-card hidden' }) +
      I('ecm3-ra-up', 410, 306, 'Revenue per session <b>+' + RA_UP + '%</b>', { w: 370, cls: 'ecm3-note2 green hidden' }) +
      [['Semantic search', 'finds “cosy bedding for winter”'], ['Product copy drafts', 'a person checks every fact'], ['Demand forecasts', 'what to buy, and when'], ['Support assistant', '“where is my order?”']].map(function (u, k) {
        return I(RA_U[k], 20 + (k % 2) * 390, 30 + Math.floor(k / 2) * 110, hd(u[0]) + '<div class="ecm3-sub">' + u[1] + '</div>', { w: 370, h: 92, cls: 'card blue ecm3-card hidden' });
      }).join('') +
      ['Made-up specs', 'Unfair bias', 'Privacy'].map(function (t, k) {
        return I(RA_K[k], 20 + k * 262, 266, '⚠ ' + t, { w: 250, cls: 'ecm3-note2 red hidden' });
      }).join('') +
      moral('ecm3-ra-moral', 392, 'Recommend by lift, prove with a test, keep people on the facts'),
    steps: [
      { line: RA.at('h1', 'r1'), say: 'Start from real baskets: ' + num(RA_BASE) + ' orders contained the duvet cover. Count what else was in them: ' + RA_I[0][1] + ' had a pillowcase.', run: function (a) {
        paint(a, RA_ALL, RA_LEFT); raRows(a, 0);
      }, wait: 3800 },
      { line: RA.at('r2'), say: 'As a share of those orders this is the <b>confidence</b>: ' + RA_CONF[0] + '% also bought a pillowcase, ' + RA_CONF[2] + '% a candle.', run: function (a) {
        paint(a, RA_ALL, RA_LEFT); raRows(a, 1);
      }, wait: 3600 },
      { line: RA.at('r3', 'r4'), say: 'But some items are in many baskets anyway. <b>Lift</b> divides by how common the item is: the pillowcase scores ' + RA_LIFT[0] + ', the popular mug only ' + RA_LIFT[3] + '.', run: function (a) {
        paint(a, RA_ALL, RA_LEFT); raRows(a, 2);
      }, wait: 4200 },
      { line: RA.at('r4', 'r5'), say: 'Show the high-lift items as <b>“goes well with”</b>. A new product has no history yet, so start from its <b>attributes</b>: the cold-start fix.', run: function (a) {
        paint(a, RA_ALL, RA_LEFT + ' ecm3-ra-wid ecm3-ra-cold'); raRows(a, 2); a.flash('ecm3-ra-wid');
      }, wait: 4000 },
      { line: RA.at('h2', 'a1'), say: 'Does it help? Run an <b>A/B test</b>: half the shoppers see the widget, half do not, at the same time.', run: function (a) {
        paint(a, RA_ALL, RA_LEFT + ' ecm3-ra-wid ecm3-ra-cold ecm3-ra-ab0 ecm3-ra-ab1'); raRows(a, 2);
      }, wait: 3600 },
      { line: RA.at('a2'), say: 'Compare <b>revenue per session</b>, which counts both conversion and basket size: ' + yen(RA_RPS0) + ' against ¥' + RA_RPS1 + ', <b>+' + RA_UP + '%</b>.', run: function (a) {
        paint(a, RA_ALL, RA_LEFT + ' ecm3-ra-wid ecm3-ra-cold ecm3-ra-ab0 ecm3-ra-ab1 ecm3-ra-up'); raRows(a, 2); a.flash('ecm3-ra-up');
      }, wait: 4000 },
      { line: RA.at('h3', 'u1', 'u2', 'u3', 'u4'), say: 'Other AI uses in shops: search that understands meaning, draft product copy, demand forecasts and a support assistant for order questions.', run: function (a) {
        paint(a, RA_ALL, RA_U.join(' '));
      }, wait: 4000 },
      { line: RA.at('h4', 'k1'), say: 'Each has <b>risks</b>: a model can invent a spec, treat groups unfairly or misuse personal data. Keep a person on facts and measure the results.', run: function (a) {
        paint(a, RA_ALL, RA_U.join(' ') + ' ' + RA_K.join(' ')); a.flash(RA_K.join(' '));
      }, wait: 4000 },
      { line: RA.at('h5', 't'), say: 'Recommend by <b>lift</b>, prove value with an <b>A/B test</b>, and keep people responsible for what the shop says.', run: function (a) {
        paint(a, RA_ALL, RA_U.join(' ') + ' ' + RA_K.join(' ') + ' ecm3-ra-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ecom-rules-security': {
      facts: [
        ['PCI DSS', 'Payment Card Industry Data Security Standard, set by the card brands; version 4.0 (and 4.0.1) is the current line as of 2025'],
        ['SCA (EU)', 'strong customer authentication under PSD2: two of knowledge, possession, inherence for most online card payments'],
        ['EMV 3-D Secure', 'the issuer’s check during an online card payment; required for online shops in Japan by the end of March 2025'],
        ['GDPR / APPI', 'EU and Japanese personal data laws: purpose, consent where needed, security, breach reporting, cross-border rules'],
        ['特定商取引法', 'Japan’s Act on Specified Commercial Transactions: seller disclosure, returns terms, and (since 2022) the final confirmation screen'],
        ['総額表示', 'Japan’s rule (since April 2021) that prices shown to consumers include consumption tax']
      ],
      pitfalls: [
        'Collecting card numbers in your own form “just for now”.',
        'Pre-ticked marketing boxes or vague privacy text.',
        'Hiding fees until the last step, or making a subscription look like a one-time purchase.',
        'Treating compliance as a one-off project: standards and laws are updated.',
        'General education, not legal advice: confirm details with a lawyer for each country.'
      ],
      uses: [
        'A launch checklist for a new country or a new payment method.',
        'Choosing a PSP integration (hosted page, hosted fields, SDK) by its security scope.',
        'Reviewing a checkout redesign with legal and security before it ships.'
      ],
      interview: [
        { q: 'How can a small shop reduce its PCI DSS burden?', a: 'Never let card data touch its own servers: use the PSP’s hosted payment page or hosted fields and keep only tokens. That reduces the scope to a much smaller self-assessment.' },
        { q: 'What must a Japanese online shop show to consumers?', a: 'Tax-inclusive prices, seller details and the returns policy (the 特定商取引法 page), and a final confirmation screen showing items, price, payment, delivery and cancellation terms. Card payments use EMV 3-D Secure.' }
      ]
    },
    'ecom-fraud': {
      facts: [
        ['Risk score', 'a number (often 0–100) from rules and machine learning that estimates how likely an order is fraud'],
        ['False decline', 'a good order rejected as fraud; the cost is the lost margin and often the customer'],
        ['Manual review', 'a person checks a mid-risk order before it ships'],
        ['Chargeback', 'the issuer reverses a card payment after the cardholder disputes it; the shop pays a fee and loses the goods'],
        ['Liability shift', 'after a successful 3-D Secure check, fraud losses usually move from the shop to the issuer'],
        ['Friendly fraud', 'a real customer disputes a purchase they made, e.g. claiming it never arrived']
      ],
      pitfalls: [
        'Measuring only the fraud rate, so the team declines more and more good customers.',
        'Thresholds set once and never tuned as fraud patterns change.',
        'No evidence kept (tracking, delivery proof, logs) to fight chargebacks.',
        'Review queues so slow that good orders ship late.'
      ],
      uses: [
        'Choosing thresholds before a sale event with high-resale items.',
        'A monthly report: fraud losses, false declines, review cost, chargeback win rate.',
        'Asking for 3-D Secure only on risky orders to keep checkout smooth.'
      ],
      interview: [
        { q: 'Your fraud rate fell after tightening rules, but revenue fell too. What happened?', a: 'False declines rose: good customers were rejected. Compare total cost (fraud losses + lost margin from declines + review cost) for each threshold, not only the fraud rate.' },
        { q: 'What is a chargeback and how do you lower them?', a: 'A reversal of a card payment after a dispute. Lower them with fraud screening, 3-D Secure on risky orders, clear billing names, quick refunds and keeping delivery evidence.' }
      ]
    },
    'ecom-recs-ai': {
      facts: [
        ['Co-occurrence', 'how often two items appear in the same order'],
        ['Confidence', 'share of orders with item A that also contain item B'],
        ['Lift', 'confidence ÷ base rate of B; above 1 means B goes with A more than by chance'],
        ['Collaborative filtering', 'recommends from the behaviour of similar shoppers'],
        ['Cold start', 'a new item or shopper with no history; fall back on attributes or popular items'],
        ['A/B test', 'two groups at the same time, one change, compare a chosen metric with enough data']
      ],
      pitfalls: [
        'Recommending best-sellers everywhere: they show up in baskets anyway (lift near 1).',
        'Judging recommendations by clicks instead of revenue or margin per session.',
        'Ending an A/B test early when the numbers look good.',
        'Publishing AI-written product copy without checking sizes, materials and safety claims.'
      ],
      uses: [
        '“Goes well with” and “others also bought” widgets on product and cart pages.',
        'Personalised email: items related to the last purchase.',
        'Forecasts that set reorder quantities before a season.'
      ],
      interview: [
        { q: 'Why use lift instead of raw counts for “bought together”?', a: 'Popular items appear in many baskets whatever else is bought. Lift divides by that base rate, so it shows real affinity instead of popularity.' },
        { q: 'How would you prove a recommendation widget works?', a: 'Run an A/B test with random assignment at the same time, pick a primary metric such as revenue per session, decide the sample size in advance, and check guardrails like return rate and page speed.' }
      ]
    }
  });
})();
