/* E-commerce track: Foundations lessons (level 'core'): how an online shop makes money, the value chain
 * of one order, and the shopping funnel with its key terms (CVR, cart abandonment, GMV, AOV).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or jump lands on the same picture as playback. All numbers on stage come from the fixed data
 * below, with checks that throw if they drift. Every class and id starts with ecm1- (CSS: core.css).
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
  var li = function (html, cls) { return '<div class="ecm1-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral ecm1-moral hidden' }); };

  /* notes panel: rows are [key, text]; at('k1', 'k2') -> 0-indexed line numbers (throws if a key is missing) */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('ecommerce core ' + name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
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
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. How an online shop makes money ======================= */
  var MO = notes('ecom-money', [
    ['h1', '# Three ways to make money online'],
    ['r', 'Retailer (1P): buys stock, sells at a markup'],
    ['p', 'Marketplace (3P): sellers list, it takes a fee'],
    ['s', 'Subscription: a repeat order every month'],
    ['', ''],
    ['h2', '# One order: ¥6,000 before tax'],
    ['c1', '- Product cost (COGS): ¥2,400'],
    ['c2', '- Payment fee 3.6%: ¥216'],
    ['c3', '- Shipping and packing: ¥800'],
    ['c4', '- Marketing per order: ¥1,200'],
    ['c5', '- Returns allowance: ¥180'],
    ['', ''],
    ['h3', '# Contribution margin'],
    ['cm', '¥6,000 − ¥4,796 = ¥1,204 (about 20%)'],
    ['cm2', 'It still has to pay staff, rent and software'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t', 'Sales are not profit: price every cost of an order']
  ]);
  var MO_PRICE = 6000, MO_FEE_PCT = 3.6, MO_TAKE = 10, MO_SUB = 3000;
  /* [label, cost in yen, tone] */
  var MO_C = [
    ['Product cost', 2400, 'red'],
    ['Payment fee', Math.round(MO_PRICE * MO_FEE_PCT / 100), 'amber'],
    ['Shipping + packing', 800, 'amber'],
    ['Marketing', 1200, 'purple'],
    ['Returns', 180, 'gray']
  ];
  var MO_COSTS = sum(MO_C.map(function (c) { return c[1]; }));
  var MO_LEFT = MO_PRICE - MO_COSTS, MO_PCT = Math.round(100 * MO_LEFT / MO_PRICE);
  var MO_FEE3P = MO_PRICE * MO_TAKE / 100;
  if (MO_C[1][1] !== 216 || MO_COSTS !== 4796 || MO_LEFT !== 1204 || MO_PCT !== 20 || MO_FEE3P !== 600) throw new Error('ecom-money: data drifted');
  /* waterfall: 7 columns (revenue, 5 costs, margin) */
  var MO_Y0 = 392, MO_K = 270 / MO_PRICE, MO_X = function (k) { return 40 + k * 104; }, MO_BW = 84;
  var moCols = (function () {
    var cols = [{ lab: 'Order value', v: MO_PRICE, from: 0, to: MO_PRICE, t: 'blue' }], run = MO_PRICE;
    MO_C.forEach(function (c) { cols.push({ lab: c[0], v: -c[1], from: run - c[1], to: run, t: c[2] }); run -= c[1]; });
    cols.push({ lab: 'Contribution', v: run, from: 0, to: run, t: 'green' });
    if (run !== MO_LEFT) throw new Error('ecom-money: waterfall');
    return cols;
  })();
  var MO_B = ids('ecm1-mo-b', 7), MO_V = ids('ecm1-mo-v', 7), MO_L = ids('ecm1-mo-l', 7);
  var MO_ALL = ['ecm1-mo-m0', 'ecm1-mo-m1', 'ecm1-mo-m2', 'ecm1-mo-head', 'ecm1-mo-left', 'ecm1-mo-base', 'ecm1-mo-moral'].concat(MO_B, MO_V, MO_L);
  var moShow = function (n) { /* the first n waterfall columns */
    return range(n).map(function (k) { return MO_B[k] + ' ' + MO_V[k] + ' ' + MO_L[k]; }).join(' ');
  };
  var moLeft = function (a, run, good) {
    a.text('ecm1-mo-left', 'Left from this order: <b>' + yen(run) + '</b>' + (good ? ' (' + MO_PCT + '%)' : ''));
    tone(a, 'ecm1-mo-left', good ? 'green' : 'gray');
  };
  var moChart = function (a, n) {
    var run = MO_PRICE; for (var k = 1; k < Math.min(n, 6); k++) run -= MO_C[k - 1][1];
    paint(a, MO_ALL, 'ecm1-mo-head ecm1-mo-left ecm1-mo-base ' + moShow(Math.min(n, 7)) + (n === 8 ? ' ecm1-mo-moral' : ''));
    moLeft(a, n >= 7 ? MO_LEFT : run, n >= 7);
  };
  var moCard = function (k, x, t, title, lines) {
    return I('ecm1-mo-m' + k, x, 110, hd(title) + lines.map(function (l) { return li(l); }).join(''), { w: 230, cls: 'card ' + t + ' ecm1-model hidden' });
  };

  S.push({
    level: 'core', id: 'ecom-money', title: 'How an Online Shop Makes Money', pillar: 'Business', file: 'shop-money.md',
    tag: 'Three business models, then <b>one ¥6,000 order</b> broken into every cost: what is left is the contribution margin.',
    code: MO.code,
    html:
      moCard(0, 30, 'blue', 'Retailer · 1P', ['Buys stock from brands', 'Earns: <b>price − cost</b>', 'Risk: unsold stock',
        'Sells at ' + yen(MO_PRICE) + ', paid ' + yen(MO_C[0][1])]) +
      moCard(1, 285, 'purple', 'Marketplace · 3P', ['Other sellers list goods', 'Earns: a <b>fee</b> on each sale', 'Risk: poor sellers hurt trust',
        MO_TAKE + '% of ' + yen(MO_PRICE) + ' = ' + yen(MO_FEE3P)]) +
      moCard(2, 540, 'green', 'Subscription', ['A repeat box every month', 'Earns: <b>recurring</b> revenue', 'Risk: cancellations (churn)',
        yen(MO_SUB) + ' × 12 months']) +
      I('ecm1-mo-head', 40, 24, 'One order: <b>' + yen(MO_PRICE) + '</b> (before tax)', { w: 380, cls: 'ecm1-title hidden' }) +
      I('ecm1-mo-left', 470, 18, '', { w: 290, cls: 'card gray ecm1-read hidden' }) +
      I('ecm1-mo-base', 30, MO_Y0, '', { w: 740, h: 2, cls: 'ecm1-base hidden' }) +
      moCols.map(function (c, k) {
        var top = Math.round(MO_Y0 - c.to * MO_K), h = Math.max(3, Math.round((c.to - c.from) * MO_K));
        return I(MO_B[k], MO_X(k), top, '', { w: MO_BW, h: h, cls: 'ecm1-bar ' + c.t + ' hidden' }) +
          I(MO_V[k], MO_X(k) - 10, top - 24, (c.v < 0 ? yen(c.v) : yen(c.v)), { w: MO_BW + 20, cls: 'ecm1-val hidden' }) +
          I(MO_L[k], MO_X(k) - 10, MO_Y0 + 6, c.lab, { w: MO_BW + 20, cls: 'ecm1-lab hidden' });
      }).join('') +
      moral('ecm1-mo-moral', 62, 'Sales are not profit: price every cost of an order'),
    steps: [
      { line: MO.at('h1', 'r'), say: 'A <b>retailer (1P, first party)</b> buys stock and sells it at a markup. It keeps the gap between price and cost, but carries the risk of unsold stock.', run: function (a) {
        paint(a, MO_ALL, 'ecm1-mo-m0'); a.flash('ecm1-mo-m0');
      }, wait: 3600 },
      { line: MO.at('p'), say: 'A <b>marketplace (3P, third party)</b> lets other sellers list their goods and takes a <b>fee</b> on each sale. It holds no stock, but bad sellers hurt its name.', run: function (a) {
        paint(a, MO_ALL, 'ecm1-mo-m0 ecm1-mo-m1'); a.flash('ecm1-mo-m1');
      }, wait: 3600 },
      { line: MO.at('s'), say: 'A <b>subscription</b> sells the same box again every month. Revenue repeats, so the big risk is <b>churn</b>: customers who cancel.', run: function (a) {
        paint(a, MO_ALL, 'ecm1-mo-m0 ecm1-mo-m1 ecm1-mo-m2'); a.flash('ecm1-mo-m2');
      }, wait: 3600 },
      { line: MO.at('h2'), say: 'Now follow <b>one retail order</b> of ' + yen(MO_PRICE) + ' (before tax). The full price is what the shop takes in, but not what it keeps.', run: function (a) {
        moChart(a, 1); a.flash(MO_B[0]);
      }, wait: 3400 },
      { line: MO.at('c1'), say: 'First the <b>cost of goods sold (COGS)</b>: what the shop paid the supplier for this item. Here it is ' + yen(MO_C[0][1]) + '.', run: function (a) {
        moChart(a, 2); a.flash(MO_B[1]);
      }, wait: 3400 },
      { line: MO.at('c2', 'c3'), say: 'The payment company takes a <b>fee</b> (' + MO_FEE_PCT + '% = ' + yen(MO_C[1][1]) + '), and the box must be packed and shipped (' + yen(MO_C[2][1]) + ').', run: function (a) {
        moChart(a, 4); a.flash(MO_B[2] + ' ' + MO_B[3]);
      }, wait: 3600 },
      { line: MO.at('c4', 'c5'), say: 'Ads that brought the shopper in cost ' + yen(MO_C[3][1]) + ' per order, and some orders come back, so set aside a <b>returns allowance</b>.', run: function (a) {
        moChart(a, 6); a.flash(MO_B[4] + ' ' + MO_B[5]);
      }, wait: 3600 },
      { line: MO.at('h3', 'cm', 'cm2'), say: 'What is left is the <b>contribution margin</b>: ' + yen(MO_LEFT) + ', about ' + MO_PCT + '%. Staff, rent and software must still be paid from it.', run: function (a) {
        moChart(a, 7); a.flash(MO_B[6]);
      }, wait: 4000 },
      { line: MO.at('h4', 't'), say: 'A shop can grow sales and still lose money. Know the <b>cost of every order</b> before you spend more on ads.', run: function (a) {
        moChart(a, 8);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The value chain of one order ======================= */
  var VC = notes('ecom-value-chain', [
    ['h1', '# The value chain of one order'],
    ['n0', '1. Source: buy or make the goods'],
    ['n1', '2. Catalogue: photos, specs, prices (PIM)'],
    ['n2', '3. Attract: search, ads, social, email'],
    ['n3', '4. Convert: search, product page, cart'],
    ['n4', '5. Pay: card, wallet, konbini (PSP)'],
    ['n5', '6. Fulfil: pick, pack, ship (WMS)'],
    ['n6', '7. Deliver: last mile and tracking'],
    ['n7', '8. Retain: support, returns, repeat orders'],
    ['', ''],
    ['h2', '# Where the money goes'],
    ['k1', '- Attracting shoppers and delivering cost the most'],
    ['k2', '- Repeat buyers need no new ad spend'],
    ['', ''],
    ['h3', '# Takeaway'],
    ['t', 'One order crosses many teams: each hand-off can fail']
  ]);
  /* [stage, what happens, system, tone] */
  var VC_N = [
    ['Source', 'buy or make the goods', 'Suppliers · POs', 'gray'],
    ['Catalogue', 'photos, specs, prices', 'PIM', 'blue'],
    ['Attract', 'bring shoppers in', 'SEO · ads · email', 'purple'],
    ['Convert', 'search, page, cart', 'Storefront', 'blue'],
    ['Pay', 'card, wallet, konbini', 'PSP', 'green'],
    ['Fulfil', 'pick, pack, ship', 'WMS · OMS', 'amber'],
    ['Deliver', 'last mile to the door', 'Carrier', 'amber'],
    ['Retain', 'support, returns, repeat', 'CRM', 'red']
  ];
  if (VC_N.length !== 8) throw new Error('ecom-value-chain: data drifted');
  var VC_W = 160, VC_H = 100;
  var VC_P = [[30, 50], [225, 50], [420, 50], [615, 50], [615, 225], [420, 225], [225, 225], [30, 225]];
  var VC_WD = [
    'M 192 100 L 221 100', 'M 387 100 L 416 100', 'M 582 100 L 611 100', 'M 695 152 L 695 221',
    'M 613 275 L 584 275', 'M 418 275 L 389 275', 'M 223 275 L 194 275',
    'M 110 223 C 110 186, 305 196, 305 154'
  ];
  var VC_ND = ids('ecm1-vc-n', 8), VC_WI = ids('ecm1-vc-w', 8);
  var VC_ALL = VC_ND.concat(['ecm1-vc-ord', 'ecm1-vc-c2', 'ecm1-vc-c6', 'ecm1-vc-moral']);
  /* the order chip: above row 1, below row 2 */
  var vcOrd = function (a, k) {
    var p = VC_P[k];
    a.move('ecm1-vc-ord', Math.min(p[0] + 20, 590), k < 4 ? 12 : 334);
  };
  var vcPaint = function (a, n, extra) {
    paint(a, VC_ALL, VC_ND.slice(0, n).join(' ') + (extra ? ' ' + extra : ''));
    wires(a, VC_WI, VC_WI.slice(0, Math.max(0, Math.min(n, 8) - 1)).join(' ') + (n === 8 ? ' ' + VC_WI[7] : ''));
    mark(a, VC_ND, [VC_ND[n - 1]], 'ecm1-on');
  };

  S.push({
    level: 'core', id: 'ecom-value-chain', title: 'The Value Chain of One Order', pillar: 'Value chain', file: 'value-chain.md',
    tag: 'Follow one order through <b>eight stages</b>, from sourcing to the repeat purchase, and the system behind each.',
    code: VC.code,
    html:
      svg(VC_WD.map(function (d, k) { return wire(VC_WI[k], d, { cls: k === 7 ? 'dashed' : '' }); }).join('')) +
      VC_N.map(function (n, k) {
        return I(VC_ND[k], VC_P[k][0], VC_P[k][1], '<div class="ecm1-nk">' + (k + 1) + '</div><b>' + n[0] + '</b><small>' + n[1] + '</small><span class="chip ' + n[3] + '">' + n[2] + '</span>',
          { w: VC_W, h: VC_H, cls: 'ecm1-node ' + n[3] + ' hidden' });
      }).join('') +
      I('ecm1-vc-ord', 590, 12, 'Order #1042 · ¥7,500', { cls: 'ecm1-ord hidden' }) +
      I('ecm1-vc-c2', 400, 160, '▲ biggest cost: ads', { w: 200, cls: 'ecm1-tag red hidden' }) +
      I('ecm1-vc-c6', 205, 336, '▲ second: shipping', { w: 200, cls: 'ecm1-tag red hidden' }) +
      moral('ecm1-vc-moral', 386, 'One order crosses many teams: each hand-off can fail'),
    steps: [
      { line: VC.at('h1', 'n0', 'n1'), say: 'Every shop starts with goods. <b>Source</b> them from suppliers, then build the <b>catalogue</b>: photos, specs and prices, kept in a PIM (product information system).', run: function (a) {
        vcPaint(a, 2); a.flash(VC_ND[1]);
      }, wait: 3800 },
      { line: VC.at('n2'), say: '<b>Attract</b>: bring shoppers to the site with search results, ads, social posts and email.', run: function (a) {
        vcPaint(a, 3); a.flash(VC_ND[2]);
      }, wait: 3200 },
      { line: VC.at('n3'), say: '<b>Convert</b>: the shopper searches, reads a product page and adds to cart. Here an <b>order</b> is born.', run: function (a) {
        vcPaint(a, 4, 'ecm1-vc-ord'); vcOrd(a, 3); a.flash('ecm1-vc-ord');
      }, wait: 3400 },
      { line: VC.at('n4'), say: '<b>Pay</b>: a payment service provider (PSP) handles card, wallet or konbini payment, so the shop never stores card numbers.', run: function (a) {
        vcPaint(a, 5, 'ecm1-vc-ord'); vcOrd(a, 4);
      }, wait: 3600 },
      { line: VC.at('n5'), say: '<b>Fulfil</b>: the warehouse system (WMS) tells staff what to <b>pick</b>, <b>pack</b> and hand to the carrier.', run: function (a) {
        vcPaint(a, 6, 'ecm1-vc-ord'); vcOrd(a, 5);
      }, wait: 3400 },
      { line: VC.at('n6'), say: '<b>Deliver</b>: a carrier does the last mile. The shopper follows it with a tracking number.', run: function (a) {
        vcPaint(a, 7, 'ecm1-vc-ord'); vcOrd(a, 6);
      }, wait: 3200 },
      { line: VC.at('n7'), say: '<b>Retain</b>: answer questions, accept returns, and bring the customer back. A repeat order starts the loop again.', run: function (a) {
        vcPaint(a, 8, 'ecm1-vc-ord'); vcOrd(a, 7);
      }, wait: 3600 },
      { line: VC.at('h2', 'k1', 'k2'), say: 'Most money goes to <b>attracting</b> shoppers and <b>delivering</b> parcels. Repeat buyers come back without new ad spend.', run: function (a) {
        vcPaint(a, 8, 'ecm1-vc-c2 ecm1-vc-c6'); mark(a, VC_ND, [VC_ND[2], VC_ND[6]], 'ecm1-on'); a.flash('ecm1-vc-c2 ecm1-vc-c6');
      }, wait: 3800 },
      { line: VC.at('h3', 't'), say: 'One order passes through many teams and systems. Each <b>hand-off</b> is a place where it can break, so watch them.', run: function (a) {
        vcPaint(a, 8, 'ecm1-vc-moral'); mark(a, VC_ND, [], 'ecm1-on');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The funnel: CVR, abandonment, GMV, AOV ======================= */
  var FU = notes('ecom-funnel', [
    ['h1', '# The shopping funnel (last month)'],
    ['f0', 'Sessions (visits): 20,000'],
    ['f1', 'Product page views: 9,000'],
    ['f2', 'Added to cart: 1,600'],
    ['f3', 'Started checkout: 800'],
    ['f4', 'Orders: 480'],
    ['', ''],
    ['h2', '# Key terms'],
    ['k1', 'CVR = orders ÷ sessions = 2.4%'],
    ['k2', 'Cart abandonment = 1 − orders ÷ carts = 70%'],
    ['k3', 'GMV = value of all orders = ¥3,600,000'],
    ['k4', 'AOV = GMV ÷ orders = ¥7,500'],
    ['', ''],
    ['h3', '# The revenue formula'],
    ['r', 'Revenue = sessions × CVR × AOV'],
    ['', ''],
    ['h4', '# Takeaway'],
    ['t', 'Three levers: more visits, better conversion, bigger baskets']
  ]);
  var FU_D = [['Sessions', 20000], ['Product views', 9000], ['Added to cart', 1600], ['Started checkout', 800], ['Orders', 480]];
  var FU_AOV = 7500, FU_ORD = FU_D[4][1], FU_GMV = FU_ORD * FU_AOV;
  var FU_CVR = Math.round(1000 * FU_ORD / FU_D[0][1]) / 10;
  var FU_ABN = Math.round(100 * (1 - FU_ORD / FU_D[2][1]));
  var FU_RATE = FU_D.map(function (d, k) { return k ? Math.round(1000 * d[1] / FU_D[k - 1][1]) / 10 : 100; });
  if (FU_CVR !== 2.4 || FU_ABN !== 70 || FU_GMV !== 3600000 || FU_RATE.join() !== '100,45,17.8,50,60' ||
      Math.round(FU_D[0][1] * FU_CVR / 100 * FU_AOV) !== FU_GMV) throw new Error('ecom-funnel: data drifted');
  var FU_Y = function (k) { return 44 + k * 58; }, FU_X = 178, FU_MAX = 260;
  var FU_BW = FU_D.map(function (d) { return Math.max(4, Math.round(FU_MAX * d[1] / FU_D[0][1])); });
  var FU_L = ids('ecm1-fu-l', 5), FU_B = ids('ecm1-fu-b', 5), FU_N = ids('ecm1-fu-n', 5), FU_R = ids('ecm1-fu-r', 5);
  var FU_K = ids('ecm1-fu-k', 4);
  var FU_ALL = FU_L.concat(FU_B, FU_N, FU_R.slice(1), FU_K, ['ecm1-fu-ax', 'ecm1-fu-gap', 'ecm1-fu-f', 'ecm1-fu-moral']);
  var fuRows = function (n) {
    return range(n).map(function (k) { return FU_L[k] + ' ' + FU_B[k] + ' ' + FU_N[k] + (k ? ' ' + FU_R[k] : ''); }).join(' ');
  };
  var FU_KPI = [
    ['Conversion rate (CVR)', num(FU_ORD) + ' ÷ ' + num(FU_D[0][1]) + ' = <b>' + FU_CVR + '%</b>', 'green'],
    ['Cart abandonment', '1 − ' + num(FU_ORD) + ' ÷ ' + num(FU_D[2][1]) + ' = <b>' + FU_ABN + '%</b>', 'red'],
    ['GMV · all orders', num(FU_ORD) + ' orders = <b>' + yen(FU_GMV) + '</b>', 'blue'],
    ['AOV · average order', yen(FU_GMV) + ' ÷ ' + num(FU_ORD) + ' = <b>' + yen(FU_AOV) + '</b>', 'purple']
  ];

  S.push({
    level: 'core', id: 'ecom-funnel', title: 'The Funnel: CVR, AOV and GMV', pillar: 'KPIs', file: 'funnel.md',
    tag: 'From <b>20,000 visits</b> to <b>480 orders</b>: the funnel, and the four numbers every shop reports.',
    code: FU.code,
    html:
      FU_D.map(function (d, k) {
        var y = FU_Y(k);
        return I(FU_L[k], 8, y + 10, d[0], { w: 160, cls: 'ecm1-flab hidden' }) +
          I(FU_B[k], FU_X, y, '', { w: FU_BW[k], h: 40, cls: 'ecm1-bar ' + (k === 4 ? 'green' : 'blue') + ' hidden' }) +
          I(FU_N[k], FU_X + FU_BW[k] + 10, y + 10, num(d[1]), { w: 80, cls: 'ecm1-fnum hidden' }) +
          (k ? I(FU_R[k], 410, y - 12, '↓ ' + FU_RATE[k] + '%', { w: 100, cls: 'ecm1-step hidden' }) : '');
      }).join('') +
      I('ecm1-fu-ax', FU_X, FU_Y(5) - 10, 'bar length = number of people', { w: 330, cls: 'ecm1-cap hidden' }) +
      I('ecm1-fu-gap', 172, FU_Y(2) - 6, '', { w: 230, h: FU_Y(4) - FU_Y(2) + 52, cls: 'ecm1-gap hidden' }) +
      FU_KPI.map(function (c, k) {
        return I(FU_K[k], 528, 28 + k * 76, hd(c[0]) + '<div class="ecm1-kv">' + c[1] + '</div>', { w: 252, cls: 'card ' + c[2] + ' ecm1-kpi hidden' });
      }).join('') +
      I('ecm1-fu-f', 20, 346, hd('Revenue = sessions × CVR × AOV') +
        '<div class="ecm1-kv">' + num(FU_D[0][1]) + ' × ' + FU_CVR + '% × ' + yen(FU_AOV) + ' = <b>' + yen(FU_GMV) + '</b></div>', { w: 480, cls: 'card amber ecm1-kpi hidden' }) +
      moral('ecm1-fu-moral', 404, 'Three levers: more visits, better conversion, bigger baskets'),
    steps: [
      { line: FU.at('h1', 'f0'), say: 'The <b>funnel</b> follows shoppers from visit to order. A <b>session</b> is one visit: this shop had ' + num(FU_D[0][1]) + ' last month.', run: function (a) {
        paint(a, FU_ALL, fuRows(1) + ' ecm1-fu-ax'); a.flash(FU_B[0]);
      }, wait: 3400 },
      { line: FU.at('f1'), say: 'Only ' + FU_RATE[1] + '% of visits reach a <b>product page</b>. The rest leave from the home page or a search page.', run: function (a) {
        paint(a, FU_ALL, fuRows(2) + ' ecm1-fu-ax'); a.flash(FU_B[1]);
      }, wait: 3200 },
      { line: FU.at('f2'), say: '<b>Add to cart</b> is the first real sign of intent: ' + num(FU_D[2][1]) + ' carts, ' + FU_RATE[2] + '% of product views.', run: function (a) {
        paint(a, FU_ALL, fuRows(3) + ' ecm1-fu-ax'); a.flash(FU_B[2]);
      }, wait: 3200 },
      { line: FU.at('f3', 'f4'), say: 'Half the carts start <b>checkout</b>, and ' + FU_RATE[4] + '% of those finish. In the end, ' + num(FU_ORD) + ' <b>orders</b>.', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ecm1-fu-ax'); a.flash(FU_B[3] + ' ' + FU_B[4]);
      }, wait: 3400 },
      { line: FU.at('h2', 'k1'), say: 'The <b>conversion rate (CVR)</b> is orders divided by sessions: ' + FU_CVR + '%. Two to three percent is a common range for a general shop.', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ecm1-fu-ax ' + FU_K[0]); a.flash(FU_K[0]);
      }, wait: 3800 },
      { line: FU.at('k2'), say: '<b>Cart abandonment</b>: ' + FU_ABN + '% of carts never become an order. Surprise shipping fees and long forms are classic causes.', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ecm1-fu-ax ecm1-fu-gap ' + FU_K.slice(0, 2).join(' ')); a.flash(FU_K[1]);
      }, wait: 3800 },
      { line: FU.at('k3', 'k4'), say: '<b>GMV</b> (gross merchandise value) adds up all orders before returns. Divide it by orders to get the <b>AOV</b>, the average order value.', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ecm1-fu-ax ' + FU_K.join(' ')); a.flash(FU_K[2] + ' ' + FU_K[3]);
      }, wait: 3800 },
      { line: FU.at('h3', 'r'), say: 'Put together: <b>revenue = sessions × CVR × AOV</b>. Every growth plan pulls at least one of these three levers.', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ' + FU_K.join(' ') + ' ecm1-fu-f'); a.flash('ecm1-fu-f');
      }, wait: 3800 },
      { line: FU.at('h4', 't'), say: 'More visits, better conversion or bigger baskets. Ask which lever a project moves, and by how much.', run: function (a) {
        paint(a, FU_ALL, fuRows(5) + ' ' + FU_K.join(' ') + ' ecm1-fu-f ecm1-fu-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ecom-money': {
      facts: [
        ['1P / 3P', 'first party: the shop owns and sells the stock · third party: outside sellers sell through the platform'],
        ['COGS', 'cost of goods sold: what the shop paid for the items it sold'],
        ['Gross margin', '(revenue − COGS) ÷ revenue: here (6,000 − 2,400) ÷ 6,000 = 60%'],
        ['Contribution margin', 'what one order leaves after all its variable costs (goods, payment, shipping, marketing, returns)'],
        ['Take rate', 'the share of each sale a marketplace keeps as fees'],
        ['Churn', 'the share of subscribers who cancel in a period']
      ],
      pitfalls: [
        'Judging success by sales (GMV) alone: a fast-growing shop can lose money on every order.',
        'Forgetting payment fees, packing and returns: small per order, large over a year.',
        'Counting marketing as a fixed cost when it really scales with each new order.',
        'Offering free shipping without checking it against the margin of a small order.'
      ],
      uses: [
        'Setting a minimum order value for free shipping.',
        'Deciding whether a product line is worth keeping.',
        'Choosing between selling yourself (1P) and selling on a marketplace (3P).'
      ],
      interview: [
        { q: 'A shop doubled its sales but its profit fell. How can that happen?', a: 'Growth may have come from heavy ads, discounts or free shipping, so each order earns less contribution margin. Check the cost per order, not only revenue.' },
        { q: 'What is the difference between gross margin and contribution margin?', a: 'Gross margin only subtracts the cost of goods. Contribution margin also subtracts the other variable costs of the order: payment, shipping, packing, marketing and returns.' }
      ]
    },
    'ecom-value-chain': {
      facts: [
        ['PIM', 'product information management: one master record per product (text, specs, images, prices)'],
        ['PSP', 'payment service provider: connects the shop to cards, wallets and other payment methods'],
        ['OMS', 'order management system: tracks every order from placed to delivered or returned'],
        ['WMS', 'warehouse management system: stock locations, picking, packing and shipping'],
        ['CRM', 'customer relationship management: customer history, support tickets and campaigns'],
        ['Last mile', 'the final delivery step from a local depot to the customer’s door; often the most expensive leg']
      ],
      pitfalls: [
        'Thinking e-commerce is only the website: most of the work happens after “Buy”.',
        'Letting product data live in spreadsheets, so the site, marketplaces and warehouse disagree.',
        'No owner for the hand-offs: an order stuck between payment and warehouse is nobody’s problem.',
        'Ignoring after-sales: support and returns decide whether a customer comes back.'
      ],
      uses: [
        'Mapping which team and system owns each step when you join an e-commerce project.',
        'Finding where orders get stuck by measuring the time between stages.',
        'Explaining to a client why a “simple website” needs a PSP, an OMS and a WMS.'
      ],
      interview: [
        { q: 'Walk me through what happens after a customer clicks “Buy”.', a: 'The payment is authorised through a PSP, the order is created in the OMS, stock is reserved, the WMS sends a pick list, the parcel is packed and handed to a carrier, tracking is sent, and after delivery support and returns are handled in the CRM.' },
        { q: 'Which stages usually cost the most?', a: 'Attracting shoppers (ads and promotions) and delivering parcels (shipping, especially the last mile).' }
      ]
    },
    'ecom-funnel': {
      facts: [
        ['Session', 'one visit to the site; one person can make several sessions'],
        ['CVR', 'conversion rate = orders ÷ sessions; here 480 ÷ 20,000 = 2.4%'],
        ['Cart abandonment', '1 − orders ÷ carts; here 70%, a typical level for many shops'],
        ['GMV', 'gross merchandise value: total value of orders, before returns and cancellations'],
        ['AOV', 'average order value = GMV ÷ orders'],
        ['SKU', 'stock keeping unit: one sellable variant, e.g. a shirt in blue, size M']
      ],
      pitfalls: [
        'Comparing CVR across shops with different traffic: an ad-heavy shop has more casual visits.',
        'Reading GMV as revenue: returns, cancellations and (on marketplaces) sellers’ money are inside it.',
        'Raising AOV with bundles shoppers do not want, which lowers CVR.',
        'Looking at one average: split the funnel by device, channel and new vs returning customers.'
      ],
      uses: [
        'Finding the biggest drop-off before choosing what to fix.',
        'Building a revenue forecast from traffic, CVR and AOV.',
        'Setting targets for a site redesign (e.g. checkout completion from 60% to 66%).'
      ],
      interview: [
        { q: 'Sessions grew 20% but revenue was flat. Where do you look?', a: 'At CVR and AOV: the new traffic may be lower quality (e.g. a broad ad campaign), or a site change may have hurt conversion. Split by channel and device.' },
        { q: 'How would you raise AOV without hurting conversion?', a: 'A free-shipping threshold just above the current AOV, useful bundles and “goes well with” suggestions, then A/B test the effect on both AOV and CVR.' }
      ]
    }
  });
})();
