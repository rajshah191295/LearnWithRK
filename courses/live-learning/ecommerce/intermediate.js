/* E-commerce track: Intermediate lessons (level 'mid'): catalogue and search, checkout and the payment flow,
 * stock, fulfilment and returns, and the systems map with the KPI tree (CVR, AOV, CAC, LTV, return rate).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with ecm2- (CSS: intermediate.css).
 * People, companies and figures are fictional examples; prices are example prices. */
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
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral ecm2-moral hidden' }); };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('ecommerce mid ' + name + ': note key not found: ' + arguments[k]);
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

  /* ======================= 1. Catalogue and search ======================= */
  var CS = notes('ecom-catalogue-search', [
    ['h1', '# The catalogue (kept in a PIM)'],
    ['p', 'Product: what the shopper sees (name, story, photos)'],
    ['v', 'Variant: one size and colour of it'],
    ['k', 'SKU: one stock item: 3 sizes × 2 colours = 6 SKUs'],
    ['f', 'One record feeds the site, marketplaces and ads'],
    ['', ''],
    ['h2', '# Search, step by step'],
    ['s1', '1. Normalise: lower case, fix typos'],
    ['s2', '2. Expand: synonyms (duvet cover = quilt cover)'],
    ['s3', '3. Match against the search index'],
    ['s4', '4. Rank: relevance, sales, in stock'],
    ['', ''],
    ['h3', '# Measure it'],
    ['m1', 'Zero-result rate = searches with no result ÷ searches'],
    ['m2', 'Shoppers who search often convert 2–3× better'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t', 'Clean product data powers search and every channel']
  ]);
  var CS_SIZE = ['S', 'D', 'Q'], CS_COL = [['WH', 'white'], ['SG', 'sage']];
  var CS_STOCK = [12, 4, 30, 9, 40, 0]; /* per SKU: size-major order */
  var CS_SKU = [];
  CS_SIZE.forEach(function (s) { CS_COL.forEach(function (c) { CS_SKU.push('LDC-' + s + '-' + c[0]); }); });
  /* ranking: score = (6 × relevance + 3 × sales + 100 × in stock) ÷ 10; relevance and sales are 0–100 */
  var CS_R = [
    ['Linen duvet cover · white', 95, 70, 1],
    ['Linen duvet cover · sage', 80, 90, 1],
    ['Cotton duvet cover · white', 60, 50, 1],
    ['Linen pillowcase · white', 55, 80, 0]
  ];
  var CS_SC = CS_R.map(function (r) { return (6 * r[1] + 3 * r[2] + 100 * r[3]) / 10; });
  var CS_SEARCH = 1200, CS_ZERO = 96, CS_ZR = Math.round(1000 * CS_ZERO / CS_SEARCH) / 10;
  var CS_CVR_S = 4.8, CS_CVR_N = 1.9, CS_X = Math.round(10 * CS_CVR_S / CS_CVR_N) / 10, CS_MATCH = 14;
  if (CS_SKU.length !== 6 || sum(CS_STOCK) !== 95 || CS_SC.join() !== '88,85,61,57' || CS_ZR !== 8 || CS_X !== 2.5) throw new Error('ecom-catalogue-search: data drifted');

  var CS_K = ids('ecm2-cs-k', 6), CS_F = ids('ecm2-cs-f', 3), CS_FW = ids('ecm2-cs-fw', 3), CS_RR = ids('ecm2-cs-r', 4);
  var CS_ALL = ['ecm2-cs-prod', 'ecm2-cs-q', 'ecm2-cs-q1', 'ecm2-cs-q2', 'ecm2-cs-q3', 'ecm2-cs-zr', 'ecm2-cs-cv', 'ecm2-cs-moral'].concat(CS_K, CS_F, CS_RR);
  var CS_LEFT = 'ecm2-cs-prod ' + CS_K.join(' ') + ' ' + CS_F.join(' ');
  var csRank = function (a, ranked) {
    /* before ranking: index order, all neutral; after: sorted by score, out-of-stock dimmed */
    var order = ranked ? range(4).sort(function (x, y) { return CS_SC[y] - CS_SC[x]; }) : range(4);
    order.forEach(function (k, pos) { a.move(CS_RR[k], 412, 176 + pos * 34); });
    CS_R.forEach(function (r, k) {
      a.text(CS_RR[k] + '-s', ranked ? String(CS_SC[k]) : '');
      tone(a, CS_RR[k], ranked ? (r[3] ? (pos0(order, k) < 3 ? 'green' : 'gray') : 'red') : 'gray');
    });
    mark(a, CS_RR, ranked ? [CS_RR[3]] : [], 'ecm2-dim');
  };
  var pos0 = function (order, k) { return order.indexOf(k); };

  S.push({
    level: 'mid', id: 'ecom-catalogue-search', title: 'Catalogue and Search', pillar: 'Catalogue', file: 'catalogue-search.md',
    tag: 'One product, <b>six SKUs</b>, one clean record, then a search query cleaned, expanded, matched and <b>ranked</b>.',
    code: CS.code,
    html:
      svg(CS_F.map(function (f, k) { return wire(CS_FW[k], 'M ' + (78 + k * 122) + ' 270 L ' + (78 + k * 122) + ' 300', {}); }).join('')) +
      I('ecm2-cs-prod', 20, 20, hd('PIM · Linen duvet cover') +
        '<div class="ecm2-attr"><i>material</i><b>100% linen</b></div><div class="ecm2-attr"><i>care</i><b>wash at 40°C</b></div><div class="ecm2-attr"><i>price</i><b>' + yen(14800) + '</b></div>',
        { w: 360, cls: 'card blue ecm2-card hidden' }) +
      CS_SKU.map(function (s, k) {
        return I(CS_K[k], 20 + (k % 3) * 122, 154 + Math.floor(k / 3) * 56, '<b>' + s + '</b><small>' + CS_COL[k % 2][1] + ' · stock ' + CS_STOCK[k] + '</small>',
          { w: 114, cls: 'ecm2-sku ' + (CS_STOCK[k] ? 'blue' : 'red') + ' hidden' });
      }).join('') +
      ['Own site', 'Marketplaces', 'Shopping ads'].map(function (t, k) {
        return I(CS_F[k], 20 + k * 122, 304, t, { w: 114, cls: 'ecm2-tag purple hidden' });
      }).join('') +
      I('ecm2-cs-q', 412, 20, '<span class="ecm2-mono">🔍 linnen Duvet cover White</span>', { w: 368, cls: 'ecm2-query hidden' }) +
      I('ecm2-cs-q1', 412, 66, '<i>1</i> normalise → <b>linen duvet cover white</b>', { w: 368, cls: 'ecm2-pipe hidden' }) +
      I('ecm2-cs-q2', 412, 98, '<i>2</i> expand → + <b>quilt cover</b>', { w: 368, cls: 'ecm2-pipe hidden' }) +
      I('ecm2-cs-q3', 412, 130, '<i>3</i> match the index → <b>' + CS_MATCH + ' products</b>', { w: 368, cls: 'ecm2-pipe hidden' }) +
      CS_R.map(function (r, k) {
        return I(CS_RR[k], 412, 176 + k * 34, '<span>' + r[0] + (r[3] ? '' : ' · out of stock') + '</span><b id="' + CS_RR[k] + '-s"></b>', { w: 368, cls: 'ecm2-res gray hidden' });
      }).join('') +
      I('ecm2-cs-zr', 412, 318, hd('Zero-result rate') + '<div class="ecm2-kv">' + CS_ZERO + ' ÷ ' + num(CS_SEARCH) + ' = <b>' + CS_ZR + '%</b></div>', { w: 178, cls: 'card red ecm2-kpi hidden' }) +
      I('ecm2-cs-cv', 602, 318, hd('CVR: search vs not') + '<div class="ecm2-kv">' + CS_CVR_S + '% vs ' + CS_CVR_N + '% ≈ <b>' + CS_X + '×</b></div>', { w: 178, cls: 'card green ecm2-kpi hidden' }) +
      moral('ecm2-cs-moral', 400, 'Clean product data powers search and every channel'),
    steps: [
      { line: CS.at('h1', 'p'), say: 'A <b>product</b> is what the shopper sees: name, story, photos and attributes. It lives in a <b>PIM</b> (product information management) system.', run: function (a) {
        paint(a, CS_ALL, 'ecm2-cs-prod'); wires(a, CS_FW, ''); a.flash('ecm2-cs-prod');
      }, wait: 3600 },
      { line: CS.at('v', 'k'), say: 'Each size and colour is a <b>variant</b>, and each variant is one <b>SKU</b> (stock keeping unit) with its own stock: 3 sizes × 2 colours = 6 SKUs.', run: function (a) {
        paint(a, CS_ALL, 'ecm2-cs-prod ' + CS_K.join(' ')); wires(a, CS_FW, ''); a.flash(CS_K.join(' '));
      }, wait: 3800 },
      { line: CS.at('f'), say: 'One clean record <b>feeds every channel</b>: the own site, the marketplaces and the shopping-ads feed. Fix it once, and all three are right.', run: function (a) {
        paint(a, CS_ALL, CS_LEFT); wires(a, CS_FW, CS_FW.join(' ')); a.flash(CS_F.join(' '));
      }, wait: 3600 },
      { line: CS.at('h2', 's1'), say: 'Now a shopper types a messy query. Search first <b>normalises</b> it: lower case, and a typo fix (linnen → linen).', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1'); wires(a, CS_FW, CS_FW.join(' ')); a.flash('ecm2-cs-q1');
      }, wait: 3600 },
      { line: CS.at('s2', 's3'), say: 'It <b>expands</b> the query with synonyms, so “quilt cover” finds duvet covers too, then <b>matches</b> the index: ' + CS_MATCH + ' products.', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ')); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, false);
      }, wait: 3800 },
      { line: CS.at('s4'), say: 'Then it <b>ranks</b>: score = relevance, plus sales, plus a bonus for being in stock. The out-of-stock pillowcase drops to the bottom.', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ')); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, true);
      }, wait: 4000 },
      { line: CS.at('h3', 'm1'), say: 'Watch the <b>zero-result rate</b>: ' + CS_ZERO + ' of ' + num(CS_SEARCH) + ' daily searches found nothing (' + CS_ZR + '%). Each one is a shopper you may lose.', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ') + ' ecm2-cs-zr'); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, true); a.flash('ecm2-cs-zr');
      }, wait: 3800 },
      { line: CS.at('m2'), say: 'Shoppers who search know what they want: here they convert at ' + CS_CVR_S + '% against ' + CS_CVR_N + '%, about <b>' + CS_X + '×</b>. Search is worth the effort.', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ') + ' ecm2-cs-zr ecm2-cs-cv'); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, true); a.flash('ecm2-cs-cv');
      }, wait: 3800 },
      { line: CS.at('h4', 't'), say: 'Search can only find what the catalogue describes well. <b>Product data quality</b> is the base of search, filters, feeds and ads.', run: function (a) {
        paint(a, CS_ALL, CS_LEFT + ' ecm2-cs-q ecm2-cs-q1 ecm2-cs-q2 ecm2-cs-q3 ' + CS_RR.join(' ') + ' ecm2-cs-zr ecm2-cs-cv ecm2-cs-moral'); wires(a, CS_FW, CS_FW.join(' ')); csRank(a, true);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Checkout and the payment flow ======================= */
  var PF = notes('ecom-checkout-payments', [
    ['h1', '# Paying for order #2087 (¥7,500)'],
    ['a1', '1. The card is typed into the PSP’s hosted field'],
    ['a2', '2. The shop receives only a token'],
    ['a3', '3. Authorise: PSP → card network → issuer'],
    ['a4', '4. 3-D Secure: the bank checks it is really you'],
    ['a5', '5. Approved: ¥7,500 is put on hold'],
    ['a6', '6. Capture when the parcel ships'],
    ['a7', '7. Settlement: payout minus the fee'],
    ['', ''],
    ['h2', '# Money check'],
    ['c1', 'Fee 3.6% of ¥7,500 = ¥270'],
    ['c2', 'Payout to the shop = ¥7,230'],
    ['', ''],
    ['h3', '# Takeaway'],
    ['t', 'The shop never stores the card: token in, money out']
  ]);
  var PF_AMT = 7500, PF_FEE_PCT = 3.6, PF_FEE = Math.round(PF_AMT * PF_FEE_PCT / 100), PF_OUT = PF_AMT - PF_FEE;
  if (PF_FEE !== 270 || PF_OUT !== 7230) throw new Error('ecom-checkout-payments: data drifted');
  /* actors: [name, role, tone]; lifeline centres */
  var PF_A = [['Shopper', 'phone', 'purple'], ['Shop', 'Sorano Home', 'blue'], ['PSP', 'payment provider', 'green'], ['Card network', 'scheme', 'gray'], ['Issuer', 'shopper’s bank', 'amber']];
  var PF_CX = [80, 240, 400, 560, 720];
  /* messages: [from, to, label, dashed] */
  var PF_M = [
    [0, 2, 'card number (hosted field)', 0],
    [2, 1, 'token tok_8f2c', 0],
    [1, 4, 'authorise ' + yen(PF_AMT), 0],
    [4, 0, '3-D Secure: is this you?', 1],
    [0, 4, 'yes, in the bank app', 1],
    [4, 1, 'approved · ' + yen(PF_AMT) + ' on hold', 0],
    [1, 2, 'capture (parcel shipped)', 0],
    [2, 1, 'payout ' + yen(PF_OUT) + ' (fee ' + yen(PF_FEE) + ')', 0]
  ];
  var PF_Y = function (k) { return 118 + k * 33; };
  var PF_N = ids('ecm2-pf-n', 5), PF_LL = ids('ecm2-pf-ll', 5), PF_W = ids('ecm2-pf-w', 8), PF_L = ids('ecm2-pf-l', 8);
  var PF_ALL = PF_N.concat(PF_L, ['ecm2-pf-tok', 'ecm2-pf-moral']);
  var pfPaint = function (a, n, extra) {
    paint(a, PF_ALL, PF_N.join(' ') + ' ' + first(PF_L, n) + (extra ? ' ' + extra : ''));
    wires(a, PF_LL.concat(PF_W), PF_LL.join(' ') + ' ' + first(PF_W, n));
    mark(a, PF_L, n ? [PF_L[n - 1]] : [], 'ecm2-hot');
  };

  S.push({
    level: 'mid', id: 'ecom-checkout-payments', title: 'Checkout and the Payment Flow', pillar: 'Payments', file: 'payment-flow.md',
    tag: 'A card payment as a sequence diagram: <b>token</b>, <b>authorise</b>, 3-D Secure, <b>capture</b> and <b>settlement</b>.',
    code: PF.code,
    html:
      svg(PF_CX.map(function (x, k) { return wire(PF_LL[k], 'M ' + x + ' 92 L ' + x + ' 382', { cls: 'dashed ecm2-life', marker: 'none' }); }).join('') +
        PF_M.map(function (m, k) {
          var x1 = PF_CX[m[0]], x2 = PF_CX[m[1]], d = x2 > x1 ? 1 : -1, y = PF_Y(k) + 14;
          return wire(PF_W[k], 'M ' + (x1 + d * 4) + ' ' + y + ' L ' + (x2 - d * 6) + ' ' + y, { cls: m[3] ? 'dashed' : '' });
        }).join('')) +
      PF_A.map(function (p, k) {
        return I(PF_N[k], PF_CX[k] - 66, 34, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 132, cls: 'ecm2-actor ' + p[2] + ' hidden' });
      }).join('') +
      PF_M.map(function (m, k) {
        var mid = (PF_CX[m[0]] + PF_CX[m[1]]) / 2, w = Math.max(240, Math.abs(PF_CX[m[1]] - PF_CX[m[0]]));
        return I(PF_L[k], Math.round(mid - w / 2), PF_Y(k) - 3, m[2], { w: w, cls: 'ecm2-msg hidden' });
      }).join('') +
      I('ecm2-pf-tok', 166, 388, 'shop sees: token only', { w: 148, cls: 'ecm2-tag green hidden' }) +
      moral('ecm2-pf-moral', 396, 'The shop never stores the card: token in, money out'),
    steps: [
      { line: PF.at('h1'), say: 'Five parties take part in one card payment: the <b>shopper</b>, the <b>shop</b>, its <b>PSP</b> (payment service provider), the <b>card network</b> and the shopper’s bank, the <b>issuer</b>.', run: function (a) {
        pfPaint(a, 0); a.flash(PF_N.join(' '));
      }, wait: 4000 },
      { line: PF.at('a1', 'a2'), say: 'The card number goes into a <b>hosted field</b> run by the PSP. The shop gets back only a <b>token</b> that stands for the card.', run: function (a) {
        pfPaint(a, 2);
      }, wait: 3800 },
      { line: PF.at('a3'), say: 'The shop asks to <b>authorise</b> ' + yen(PF_AMT) + '. The request travels through the PSP and the card network to the issuer.', run: function (a) {
        pfPaint(a, 3);
      }, wait: 3400 },
      { line: PF.at('a4'), say: '<b>3-D Secure</b>: the issuer asks the shopper to confirm, for example in the bank app. This is strong customer authentication.', run: function (a) {
        pfPaint(a, 5);
      }, wait: 3800 },
      { line: PF.at('a5'), say: 'The issuer <b>approves</b>: ' + yen(PF_AMT) + ' is held on the card. The money has not moved yet, but the order can be placed.', run: function (a) {
        pfPaint(a, 6);
      }, wait: 3600 },
      { line: PF.at('a6'), say: 'When the parcel ships, the shop <b>captures</b> the payment. Many shops capture at shipping, so they never charge for goods they cannot send.', run: function (a) {
        pfPaint(a, 7);
      }, wait: 3800 },
      { line: PF.at('a7', 'h2', 'c1', 'c2'), say: '<b>Settlement</b>: the PSP pays out later, minus its fee: ' + PF_FEE_PCT + '% of ' + yen(PF_AMT) + ' is ' + yen(PF_FEE) + ', so the shop receives ' + yen(PF_OUT) + '.', run: function (a) {
        pfPaint(a, 8);
      }, wait: 3800 },
      { line: PF.at('a2'), say: 'Look at the shop’s lifeline: it only ever handled a <b>token</b>. Card data stayed with the PSP, which keeps the shop’s security scope small.', run: function (a) {
        pfPaint(a, 8, 'ecm2-pf-tok'); mark(a, PF_L, [PF_L[1]], 'ecm2-hot'); a.flash('ecm2-pf-tok');
      }, wait: 3800 },
      { line: PF.at('h3', 't'), say: 'Token in, money out: the shop sells, the PSP handles the card, and the bank decides. Each step can fail, so each needs clear error handling.', run: function (a) {
        paint(a, PF_ALL, PF_N.join(' ') + ' ' + PF_L.join(' ') + ' ecm2-pf-moral'); wires(a, PF_LL.concat(PF_W), PF_LL.join(' ') + ' ' + PF_W.join(' ')); mark(a, PF_L, [], 'ecm2-hot');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Stock, fulfilment and returns ======================= */
  var FR = notes('ecom-fulfilment-returns', [
    ['h1', '# Order states in the OMS'],
    ['o1', 'Placed → Paid → Allocated'],
    ['o2', 'Picked → Packed → Shipped → Delivered'],
    ['', ''],
    ['h2', '# Stock for one SKU'],
    ['i1', 'On hand 40 − reserved 12 − buffer 3'],
    ['i2', '= available to sell: 25'],
    ['i3', 'A stale count on another channel can oversell'],
    ['', ''],
    ['h3', '# Returns'],
    ['r1', 'Request → receive → inspect → restock or write off → refund'],
    ['r2', 'Return rate = returned ÷ shipped = 80 ÷ 1,000 = 8%'],
    ['r3', 'Cost: ¥1,000 × 80 handled + ¥2,400 × 10 written off'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t', 'Show only stock you can really ship']
  ]);
  var FR_ST = ['Placed', 'Paid', 'Allocated', 'Picked', 'Packed', 'Shipped', 'Delivered'];
  var FR_ON = 40, FR_RES = 12, FR_BUF = 3, FR_ATS = FR_ON - FR_RES - FR_BUF, FR_STALE = 30, FR_OVER = FR_STALE - FR_ATS;
  var FR_SHIP = 1000, FR_RET = 80, FR_RR = Math.round(1000 * FR_RET / FR_SHIP) / 10, FR_WO = 10, FR_RS = FR_RET - FR_WO;
  var FR_HANDLE = 1000, FR_COGS = 2400, FR_COST = FR_RET * FR_HANDLE + FR_WO * FR_COGS;
  if (FR_ATS !== 25 || FR_OVER !== 5 || FR_RR !== 8 || FR_RS !== 70 || FR_COST !== 104000) throw new Error('ecom-fulfilment-returns: data drifted');
  var FR_RF = ['Return request', 'Parcel received', 'Inspect', '', 'Refund'];
  var FR_S = ids('ecm2-fr-s', 7), FR_R = ['ecm2-fr-r0', 'ecm2-fr-r1', 'ecm2-fr-r2', 'ecm2-fr-r4'];
  var FR_RW = ids('ecm2-fr-rw', 5);
  var FR_ALL = FR_S.concat(FR_R, ['ecm2-fr-inv', 'ecm2-fr-over', 'ecm2-fr-ok', 'ecm2-fr-wo', 'ecm2-fr-rate', 'ecm2-fr-moral']);
  var frStates = function (a, n) {
    FR_S.forEach(function (s, k) { tone(a, s, k < n ? (k === n - 1 ? 'blue' : 'green') : 'gray'); });
    mark(a, FR_S, n ? [FR_S[n - 1]] : [], 'ecm2-hot');
  };
  var frInv = function (a, stage) {
    a.text('ecm2-fr-inv-r', stage >= 1 ? '− ' + FR_RES : '');
    a.text('ecm2-fr-inv-b', stage >= 1 ? '− ' + FR_BUF : '');
    a.text('ecm2-fr-inv-a', stage >= 1 ? String(FR_ATS) : '?');
  };
  var FR_INV = FR_S.join(' ') + ' ecm2-fr-inv';

  S.push({
    level: 'mid', id: 'ecom-fulfilment-returns', title: 'Stock, Fulfilment and Returns', pillar: 'Operations', file: 'fulfilment.md',
    tag: 'Order states in the OMS, <b>available-to-sell</b> stock, how overselling happens, and what <b>returns</b> really cost.',
    code: FR.code,
    html:
      svg([
        'M 470 132 L 470 146', 'M 470 184 L 470 198', 'M 560 217 L 588 194', 'M 560 217 L 588 244', 'M 690 266 L 690 290'
      ].map(function (d, k) { return wire(FR_RW[k], d, {}); }).join('')) +
      FR_ST.map(function (s, k) { return I(FR_S[k], 20 + k * 110, 22, s, { w: 102, cls: 'ecm2-state gray hidden' }); }).join('') +
      I('ecm2-fr-inv', 20, 96, hd('SKU LDC-Q-WH · stock') +
        '<div class="ecm2-row"><i>on hand</i><b>' + FR_ON + '</b></div>' +
        '<div class="ecm2-row"><i>reserved (open orders)</i><b id="ecm2-fr-inv-r"></b></div>' +
        '<div class="ecm2-row"><i>safety buffer</i><b id="ecm2-fr-inv-b"></b></div>' +
        '<div class="ecm2-row ecm2-sum"><i>available to sell</i><b id="ecm2-fr-inv-a"></b></div>', { w: 300, cls: 'card blue ecm2-card hidden' }) +
      I('ecm2-fr-over', 20, 290, 'Marketplace still shows <b>' + FR_STALE + '</b> → up to <b>' + FR_OVER + '</b> oversold', { w: 300, cls: 'ecm2-tag red hidden' }) +
      I('ecm2-fr-r0', 380, 96, FR_RF[0], { w: 180, cls: 'ecm2-step amber hidden' }) +
      I('ecm2-fr-r1', 380, 148, FR_RF[1], { w: 180, cls: 'ecm2-step amber hidden' }) +
      I('ecm2-fr-r2', 380, 200, FR_RF[2], { w: 180, cls: 'ecm2-step amber hidden' }) +
      I('ecm2-fr-ok', 590, 172, 'Restock: <b>' + FR_RS + '</b>', { w: 190, cls: 'ecm2-step green hidden' }) +
      I('ecm2-fr-wo', 590, 226, 'Write off: <b>' + FR_WO + '</b>', { w: 190, cls: 'ecm2-step red hidden' }) +
      I('ecm2-fr-r4', 590, 292, FR_RF[4], { w: 190, cls: 'ecm2-step amber hidden' }) +
      I('ecm2-fr-rate', 380, 292, hd('Return rate') + '<div class="ecm2-kv">' + FR_RET + ' ÷ ' + num(FR_SHIP) + ' = <b>' + FR_RR + '%</b></div>' +
        '<div class="ecm2-kv">cost <b>' + yen(FR_COST) + '</b> / month</div>', { w: 190, cls: 'card red ecm2-kpi hidden' }) +
      moral('ecm2-fr-moral', 392, 'Show only stock you can really ship'),
    steps: [
      { line: FR.at('h1', 'o1'), say: 'The <b>OMS</b> (order management system) moves every order through states. First it is <b>placed</b>, then <b>paid</b>.', run: function (a) {
        paint(a, FR_ALL, FR_S.join(' ')); wires(a, FR_RW, ''); frStates(a, 2); frInv(a, 0);
      }, wait: 3400 },
      { line: FR.at('h2', 'i1', 'i2'), say: '<b>Allocated</b>: one unit is reserved for this order. Available to sell = on hand − reserved − a safety buffer = <b>' + FR_ATS + '</b>.', run: function (a) {
        paint(a, FR_ALL, FR_INV); wires(a, FR_RW, ''); frStates(a, 3); frInv(a, 1); a.flash('ecm2-fr-inv');
      }, wait: 4000 },
      { line: FR.at('o2'), say: 'The warehouse <b>picks</b> the item from its shelf, <b>packs</b> it, and the carrier scans it: <b>shipped</b>.', run: function (a) {
        paint(a, FR_ALL, FR_INV); wires(a, FR_RW, ''); frStates(a, 6); frInv(a, 1);
      }, wait: 3400 },
      { line: FR.at('o2'), say: '<b>Delivered</b>: the carrier confirms the drop. Each state change is an event that updates the customer and the reports.', run: function (a) {
        paint(a, FR_ALL, FR_INV); wires(a, FR_RW, ''); frStates(a, 7); frInv(a, 1);
      }, wait: 3400 },
      { line: FR.at('i3'), say: 'Danger: a marketplace that syncs stock late still shows <b>' + FR_STALE + '</b>. Up to <b>' + FR_OVER + '</b> units could be sold twice: an <b>oversell</b>, then a cancelled order.', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-over'); wires(a, FR_RW, ''); frStates(a, 7); frInv(a, 1); a.flash('ecm2-fr-over');
      }, wait: 4000 },
      { line: FR.at('h3', 'r1'), say: 'Returns run backwards: the customer <b>requests</b> a return, the parcel is <b>received</b> and <b>inspected</b>.', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-r0 ecm2-fr-r1 ecm2-fr-r2'); wires(a, FR_RW, FR_RW[0] + ' ' + FR_RW[1]); frStates(a, 7); frInv(a, 1);
      }, wait: 3400 },
      { line: FR.at('r1'), say: 'Of ' + FR_RET + ' returns, <b>' + FR_RS + '</b> go back on the shelf and <b>' + FR_WO + '</b> are written off as unsellable. Then the customer is <b>refunded</b>.', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-r0 ecm2-fr-r1 ecm2-fr-r2 ecm2-fr-ok ecm2-fr-wo ecm2-fr-r4'); wires(a, FR_RW, FR_RW.join(' ')); frStates(a, 7); frInv(a, 1);
      }, wait: 3800 },
      { line: FR.at('r2', 'r3'), say: '<b>Return rate</b> = ' + FR_RET + ' ÷ ' + num(FR_SHIP) + ' = ' + FR_RR + '%. Handling plus write-offs cost <b>' + yen(FR_COST) + '</b> a month: returns are a real cost line.', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-r0 ecm2-fr-r1 ecm2-fr-r2 ecm2-fr-ok ecm2-fr-wo ecm2-fr-r4 ecm2-fr-rate'); wires(a, FR_RW, FR_RW.join(' ')); frStates(a, 7); frInv(a, 1); a.flash('ecm2-fr-rate');
      }, wait: 4000 },
      { line: FR.at('h4', 't'), say: 'Keep one source of truth for stock, reserve at checkout, and plan returns as part of the business, not as an exception.', run: function (a) {
        paint(a, FR_ALL, FR_INV + ' ecm2-fr-r0 ecm2-fr-r1 ecm2-fr-r2 ecm2-fr-ok ecm2-fr-wo ecm2-fr-r4 ecm2-fr-rate ecm2-fr-moral'); wires(a, FR_RW, FR_RW.join(' ')); frStates(a, 7); frInv(a, 1);
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Systems map and the KPI tree ======================= */
  var SK = notes('ecom-systems-kpis', [
    ['h1', '# A sample e-commerce architecture'],
    ['a1', 'Front: storefront (web, app) and PIM product data'],
    ['a2', 'Buy: search, cart and checkout, PSP'],
    ['a3', 'Ship: OMS → WMS → carrier'],
    ['a4', 'Know the customer: CRM / CDP'],
    ['a5', 'Data: event stream → warehouse → BI dashboards'],
    ['', ''],
    ['h2', '# The KPI tree'],
    ['k1', 'Revenue = sessions × CVR × AOV'],
    ['k2', 'CAC = marketing spend ÷ new customers'],
    ['k3', 'LTV = AOV × margin × orders a year × years'],
    ['k4', 'LTV : CAC of 3 : 1 or more is a common target'],
    ['k5', 'Return rate = returned ÷ shipped orders'],
    ['', ''],
    ['h3', '# Takeaway'],
    ['t', 'Every KPI comes from events: design the data with the systems']
  ]);
  /* boxes: [id suffix, label, sub, col, row, tone, external] */
  var SK_B = [
    ['shop', 'Shopper', 'web · app', 0, 0, 'purple', 0],
    ['front', 'Storefront', 'pages, product views', 1, 0, 'blue', 0],
    ['srch', 'Search', 'index, ranking', 2, 0, 'blue', 0],
    ['chk', 'Cart & checkout', 'basket, address', 3, 0, 'blue', 0],
    ['psp', 'PSP', 'external', 4, 0, 'green', 1],
    ['pim', 'PIM', 'product data', 1, 1, 'blue', 0],
    ['oms', 'OMS', 'orders, states', 3, 1, 'amber', 0],
    ['crm', 'CRM / CDP', 'customers, email', 4, 1, 'red', 0],
    ['wms', 'WMS', 'stock, picking', 3, 2, 'amber', 0],
    ['car', 'Carrier', 'external', 4, 2, 'amber', 1],
    ['dwh', 'Data warehouse', 'history, models', 3, 3, 'gray', 0],
    ['bi', 'BI dashboards', 'KPIs', 4, 3, 'gray', 0]
  ];
  var SK_CX = function (c) { return 20 + c * 155; }, SK_RY = function (r) { return 26 + r * 88; }, SK_BW = 140, SK_BH = 58;
  var SK_ID = SK_B.map(function (b) { return 'ecm2-sk-' + b[0]; });
  /* groups shown per step */
  var SK_G = [['shop', 'front', 'pim'], ['srch', 'chk', 'psp'], ['oms', 'wms', 'car'], ['crm'], ['dwh', 'bi']];
  var SK_WD = [
    ['M 160 55 L 173 55', 0], ['M 315 55 L 328 55', 1], ['M 470 55 L 483 55', 1], ['M 625 55 L 638 55', 1],
    ['M 245 114 L 245 86', 0], ['M 315 130 L 382 86', 1],
    ['M 555 86 L 555 112', 2], ['M 555 174 L 555 200', 2], ['M 625 231 L 638 231', 2],
    ['M 625 143 L 638 143', 3],
    ['M 446 319 L 483 319', 4], ['M 625 319 L 638 319', 4], ['M 510 174 L 380 288', 4]
  ];
  var SK_W = ids('ecm2-sk-w', SK_WD.length);
  /* KPI data: the same shop as the Foundations funnel */
  var SK_SES = 20000, SK_CVR = 2.4, SK_AOV = 7500, SK_REV = Math.round(SK_SES * SK_CVR / 100 * SK_AOV);
  var SK_MKT = 2400000, SK_NEW = 600, SK_CAC = SK_MKT / SK_NEW;
  var SK_MARGIN = 40, SK_OPY = 2.5, SK_YRS = 2, SK_LTV = SK_AOV * SK_MARGIN / 100 * SK_OPY * SK_YRS;
  var SK_RATIO = Math.round(10 * SK_LTV / SK_CAC) / 10, SK_RR = 8;
  if (SK_REV !== 3600000 || SK_CAC !== 4000 || SK_LTV !== 15000 || SK_RATIO !== 3.8) throw new Error('ecom-systems-kpis: data drifted');
  var SK_T = ['ecm2-sk-root', 'ecm2-sk-c0', 'ecm2-sk-c1', 'ecm2-sk-c2'], SK_TW = ids('ecm2-sk-tw', 3);
  var SK_K = ['ecm2-sk-cac', 'ecm2-sk-ltv', 'ecm2-sk-ratio', 'ecm2-sk-ret'];
  var SK_ALL = SK_ID.concat(['ecm2-sk-ev', 'ecm2-sk-moral'], SK_T, SK_K);
  var skArch = function (a, n) {
    var on = [];
    for (var g = 0; g < n; g++) SK_G[g].forEach(function (s) { on.push('ecm2-sk-' + s); });
    if (n >= 5) on.push('ecm2-sk-ev');
    paint(a, SK_ALL, on.join(' '));
    wires(a, SK_W.concat(SK_TW), SK_WD.map(function (w, k) { return w[1] < n ? SK_W[k] : ''; }).join(' '));
    mark(a, SK_ID, n ? SK_G[n - 1].map(function (s) { return 'ecm2-sk-' + s; }) : [], 'ecm2-hot');
  };
  var skKpi = function (a, k, moralOn) {
    paint(a, SK_ALL, SK_T.join(' ') + ' ' + first(SK_K, k) + (moralOn ? ' ecm2-sk-moral' : ''));
    wires(a, SK_W.concat(SK_TW), SK_TW.join(' '));
    mark(a, SK_K, k ? [SK_K[k - 1]] : [], 'ecm2-hot');
  };

  S.push({
    level: 'mid', id: 'ecom-systems-kpis', title: 'Systems Map and the KPI Tree', pillar: 'Systems & KPIs', file: 'systems-kpis.md',
    tag: 'A <b>sample architecture</b> of an online shop, then the <b>KPI tree</b>: CVR, AOV, CAC, LTV and return rate from the same data.',
    code: SK.code,
    html:
      svg(SK_WD.map(function (w, k) { return wire(SK_W[k], w[0], { cls: k === 12 ? 'dashed' : '' }); }).join('') +
        ['M 400 92 L 160 138', 'M 400 92 L 400 138', 'M 400 92 L 640 138'].map(function (d, k) { return wire(SK_TW[k], d, { marker: 'none' }); }).join('')) +
      SK_B.map(function (b, k) {
        return I(SK_ID[k], SK_CX(b[3]), SK_RY(b[4]), '<b>' + b[1] + '</b><small>' + b[2] + '</small>',
          { w: SK_BW, h: SK_BH, cls: 'ecm2-sys ' + b[5] + (b[6] ? ' ecm2-ext' : '') + ' hidden' });
      }).join('') +
      I('ecm2-sk-ev', 20, SK_RY(3), '<b>Event stream</b><small>page views, carts, orders, shipments</small>', { w: 426, h: SK_BH, cls: 'ecm2-sys gray hidden' }) +
      I('ecm2-sk-root', 290, 30, hd('Revenue') + '<div class="ecm2-big">' + yen(SK_REV) + '</div>', { w: 220, cls: 'card amber ecm2-node hidden' }) +
      [['Sessions', num(SK_SES)], ['CVR', SK_CVR + '%'], ['AOV', yen(SK_AOV)]].map(function (c, k) {
        return I(SK_T[k + 1], 70 + k * 240, 138, hd(c[0]) + '<div class="ecm2-big">' + c[1] + '</div>', { w: 180, cls: 'card blue ecm2-node hidden' });
      }).join('') +
      I('ecm2-sk-cac', 20, 236, hd('CAC') + '<div class="ecm2-kv">' + yen(SK_MKT) + ' ÷ ' + SK_NEW + ' new<br>= <b>' + yen(SK_CAC) + '</b></div>', { w: 178, cls: 'card red ecm2-kpi hidden' }) +
      I('ecm2-sk-ltv', 212, 236, hd('LTV') + '<div class="ecm2-kv">' + yen(SK_AOV) + ' × ' + SK_MARGIN + '% × ' + SK_OPY + ' × ' + SK_YRS + '<br>= <b>' + yen(SK_LTV) + '</b></div>', { w: 200, cls: 'card green ecm2-kpi hidden' }) +
      I('ecm2-sk-ratio', 426, 236, hd('LTV : CAC') + '<div class="ecm2-kv"><b>' + SK_RATIO + ' : 1</b><br>target ≥ 3 : 1</div>', { w: 160, cls: 'card purple ecm2-kpi hidden' }) +
      I('ecm2-sk-ret', 600, 236, hd('Return rate') + '<div class="ecm2-kv"><b>' + SK_RR + '%</b> of shipped<br>orders</div>', { w: 180, cls: 'card amber ecm2-kpi hidden' }) +
      moral('ecm2-sk-moral', 380, 'Every KPI comes from events: design the data with the systems'),
    steps: [
      { line: SK.at('h1', 'a1'), say: 'The shopper meets the <b>storefront</b> (web and app). Its product pages are filled from the <b>PIM</b>.', run: function (a) {
        skArch(a, 1);
      }, wait: 3400 },
      { line: SK.at('a2'), say: '<b>Search</b> helps them find items; <b>cart and checkout</b> collect the address and hand the payment to the external <b>PSP</b>.', run: function (a) {
        skArch(a, 2);
      }, wait: 3600 },
      { line: SK.at('a3'), say: 'Checkout creates the order in the <b>OMS</b>. The OMS tells the <b>WMS</b> what to ship, and the WMS hands parcels to the <b>carrier</b>.', run: function (a) {
        skArch(a, 3);
      }, wait: 3800 },
      { line: SK.at('a4'), say: 'The <b>CRM / CDP</b> (customer data platform) joins orders, emails and support history into one view of each customer.', run: function (a) {
        skArch(a, 4);
      }, wait: 3600 },
      { line: SK.at('a5'), say: 'Every system emits <b>events</b> (page view, add to cart, order, shipment). They flow into a <b>data warehouse</b>, and BI dashboards show the KPIs.', run: function (a) {
        skArch(a, 5); a.flash('ecm2-sk-ev');
      }, wait: 4000 },
      { line: SK.at('h2', 'k1'), say: 'The <b>KPI tree</b> starts at revenue: ' + num(SK_SES) + ' sessions × ' + SK_CVR + '% × ' + yen(SK_AOV) + ' = ' + yen(SK_REV) + ' a month.', run: function (a) {
        skKpi(a, 0); a.flash('ecm2-sk-root');
      }, wait: 3800 },
      { line: SK.at('k2'), say: '<b>CAC</b> (customer acquisition cost): ' + yen(SK_MKT) + ' of marketing brought ' + SK_NEW + ' new customers, so each cost ' + yen(SK_CAC) + '.', run: function (a) {
        skKpi(a, 1);
      }, wait: 3800 },
      { line: SK.at('k3', 'k4'), say: '<b>LTV</b> (lifetime value) is the margin a customer brings over time: ' + yen(SK_LTV) + '. LTV : CAC = <b>' + SK_RATIO + ' : 1</b>, above the common 3 : 1 target.', run: function (a) {
        skKpi(a, 3);
      }, wait: 4000 },
      { line: SK.at('k5'), say: 'The <b>return rate</b> eats into all of it: ' + SK_RR + '% of shipped orders come back. Net revenue and LTV should count returns.', run: function (a) {
        skKpi(a, 4);
      }, wait: 3600 },
      { line: SK.at('h3', 't'), say: 'KPIs are only as good as the events behind them. Decide the <b>data</b> you need while you design the systems.', run: function (a) {
        skKpi(a, 4, true); mark(a, SK_K, [], 'ecm2-hot');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ecom-catalogue-search': {
      facts: [
        ['Product / variant / SKU', 'the item as shown · one option of it (size, colour) · the unit you count in stock'],
        ['PIM', 'one master record per product: attributes, text, images, translations, channel-specific fields'],
        ['Product feed', 'a file or API that sends catalogue data to marketplaces and shopping ads'],
        ['Synonyms', 'words that should find the same products (duvet cover / quilt cover)'],
        ['Zero-result rate', 'searches with no results ÷ all searches; a quick health check of search and catalogue'],
        ['Facets', 'filters built from attributes (size, colour, price), only as good as the data behind them']
      ],
      pitfalls: [
        'Free-text attributes (“Navy”, “navy blue”, “NVY”) that break filters and feeds.',
        'Ranking only by text relevance, so out-of-stock items fill the first page.',
        'Ignoring zero-result queries: they are a free list of what shoppers want and cannot find.',
        'One SKU code reused for different items, which mixes stock and sales history.'
      ],
      uses: [
        'Writing an attribute model before a new category goes live.',
        'A weekly review of the top zero-result and low-click queries.',
        'Cleaning product data before connecting a new marketplace.'
      ],
      interview: [
        { q: 'What is the difference between a product and a SKU?', a: 'A product is what the shopper browses (one page). A SKU is one stock item, such as a size and colour of that product, with its own stock count and code.' },
        { q: 'Searchers convert better than browsers. What would you improve first in search?', a: 'Look at zero-result and low-click queries, add synonyms and typo tolerance, fix missing attributes, and make ranking favour items that are in stock and sell well. Measure search CVR before and after.' }
      ]
    },
    'ecom-checkout-payments': {
      facts: [
        ['PSP', 'payment service provider: hosted fields, tokens, payment methods, payouts'],
        ['Token', 'a stand-in value for the card; useless to a thief outside the PSP'],
        ['Authorisation', 'the issuer approves and holds the amount on the card; no money moves yet'],
        ['Capture', 'the shop claims the held amount, often when the order ships'],
        ['Settlement', 'the PSP pays the shop, minus fees, on a set schedule'],
        ['3-D Secure', 'a check by the issuer (app, code or biometrics) that the cardholder is really paying']
      ],
      pitfalls: [
        'Sending card numbers to your own servers instead of using hosted fields or the PSP’s SDK.',
        'Capturing at order time for items that may never ship, then refunding (fees and unhappy customers).',
        'Letting an authorisation expire because shipping took too long.',
        'Long checkout forms and forced account creation: offer guest checkout and wallets.'
      ],
      uses: [
        'Choosing between capture at order and capture at shipment for a pre-order product.',
        'Reconciling PSP payouts with orders in accounting.',
        'Explaining a declined payment to support staff: which party said no?'
      ],
      interview: [
        { q: 'What is the difference between authorisation and capture?', a: 'Authorisation checks the card and holds the amount; capture actually claims the money. Shops often authorise at checkout and capture at shipment.' },
        { q: 'Why use a PSP’s hosted fields?', a: 'The card data goes straight to the PSP, so the shop only handles tokens. That lowers the risk of a breach and makes PCI DSS compliance much smaller.' }
      ]
    },
    'ecom-fulfilment-returns': {
      facts: [
        ['OMS', 'order management system: order states, allocation, splits, cancellations, returns'],
        ['Available to sell (ATS)', 'on hand − reserved − safety buffer: the stock you should show'],
        ['Safety buffer', 'a few units held back per channel to absorb sync delays and counting errors'],
        ['Oversell', 'selling more than you can ship; ends in a cancellation and an unhappy customer'],
        ['RMA', 'return merchandise authorisation: the approved return request with its reason'],
        ['Return rate', 'returned ÷ shipped orders; often far higher in fashion than in groceries']
      ],
      pitfalls: [
        'Showing “on hand” instead of “available to sell” on the site.',
        'Syncing marketplace stock only every hour during a big sale.',
        'Refunding before inspecting, so damaged or empty returns are paid in full.',
        'Not recording return reasons, so nobody can fix the cause.'
      ],
      uses: [
        'Setting channel buffers before a sale event.',
        'Tracking return reasons by product to find size or quality problems.',
        'Deciding whether a cheap item is worth taking back or should be refunded without return.'
      ],
      interview: [
        { q: 'How can an online shop oversell?', a: 'Two channels sell the last units before stock syncs, or the site shows on-hand stock that is already reserved. Fix with one stock source, reservation at checkout, buffers and fast updates.' },
        { q: 'What does a return cost beyond the refund?', a: 'Return shipping, handling and inspection, repacking, write-offs for unsellable items, and support time, as well as the original outbound shipping.' }
      ]
    },
    'ecom-systems-kpis': {
      facts: [
        ['Headless commerce', 'the storefront is separate from the commerce back end and talks to it by API'],
        ['CDP', 'customer data platform: joins events and profiles into one view per customer'],
        ['Event', 'a record that something happened (view, add to cart, order, shipment) with a time and ids'],
        ['CAC', 'customer acquisition cost = marketing spend ÷ new customers'],
        ['LTV', 'lifetime value: the margin a customer brings over their life with the shop'],
        ['LTV : CAC', 'how many times the first purchase cost comes back; 3 : 1 is a common rule of thumb']
      ],
      pitfalls: [
        'Computing LTV on revenue instead of margin, which makes every channel look profitable.',
        'Mixing new and returning customers when computing CAC.',
        'Each system counting “orders” differently, so dashboards disagree.',
        'Adding tracking after launch, when the history you need is already lost.'
      ],
      uses: [
        'Drawing the systems map in the first week of an e-commerce project.',
        'Writing an event dictionary (name, fields, owner) with the developers.',
        'Setting how much marketing may spend to win one customer.'
      ],
      interview: [
        { q: 'How would you calculate LTV for an online shop?', a: 'Average order value × gross margin × orders per year × expected years as a customer, ideally from real cohorts and after returns. Compare it with CAC.' },
        { q: 'Which systems does an order touch?', a: 'Storefront and search, cart and checkout, the PSP, the OMS, the WMS and carrier, the CRM for messages, and the event stream that feeds the data warehouse.' }
      ]
    }
  });
})();
