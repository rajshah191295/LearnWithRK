/* E-commerce track: Real world lessons (level 'pro'): a client project that cuts returns and raises LTV,
 * selling in Japan through marketplaces and point programmes, and Japan's payment and delivery habits
 * (konbini payment, cash on delivery, deferred payment) with the checkout rules.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note line by a fixed key
 * (notes() rows are [key, text]), so the Japanese copy stays aligned.
 * Every step paints its full end state, so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Every class and id starts with ecm4- (CSS: realworld.css).
 * People, companies and figures are fictional examples; fees and rates are example values, not any real
 * marketplace's or provider's prices. Rules are described as of 2025: general education, not legal advice. */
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
  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral ecm4-moral hidden' }); };
  var row = function (k, v) { return '<div class="ecm4-row"><i>' + k + '</i><b>' + v + '</b></div>'; };

  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (!arguments[k] || i < 0) throw new Error('ecommerce pro ' + name + ': note key not found: ' + arguments[k]);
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

  var S = [];

  /* ======================= 1. Client case: cutting returns, raising LTV ======================= */
  var CR = notes('ecom-case-returns', [
    ['h1', '# Client: Sorano Wear (fashion, own online shop)'],
    ['b1', '4,000 orders a month · AOV ¥9,000 · CAC ¥5,000'],
    ['b2', 'Return rate 30%: “we sell a lot, but keep too little”'],
    ['', ''],
    ['h2', '# Diagnose'],
    ['d1', 'Return reasons: size 60% · quality 20% · mind 15% · damage 5%'],
    ['d2', 'Margin per order after returns: ¥3,015'],
    ['d3', 'LTV ¥12,060 → LTV : CAC = 2.4 (below 3)'],
    ['', ''],
    ['h3', '# Options and plan'],
    ['o1', 'Charge for returns? Hurts conversion: no'],
    ['o2', 'Size guide, fit quiz, “fits small” tags in reviews: yes'],
    ['o3', 'Weeks 1–2 data · 3–6 build · 7–12 A/B test'],
    ['', ''],
    ['h4', '# Result'],
    ['r1', 'Return rate 30% → 24%, conversion unchanged'],
    ['r2', 'Margin per order ¥3,402 · LTV ¥13,608 · 2.7'],
    ['r3', '+¥1,548,000 a month · pays back in 3.9 months'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Fix the cause of returns and prove it with numbers']
  ]);
  var CR_ORD = 4000, CR_AOV = 9000, CR_CAC = 5000, CR_GM = 55, CR_RCOST = 1500, CR_OPY = 2, CR_YRS = 2, CR_PROJ = 6000000;
  var CR_RR0 = 30, CR_RR1 = 24;
  var CR_WHY = [['Size', 60, 'red'], ['Quality', 20, 'amber'], ['Changed mind', 15, 'gray'], ['Damaged', 5, 'gray']];
  /* margin per order = AOV × kept share × gross margin − return share × cost of a return */
  var crMargin = function (rr) { return CR_AOV * (100 - rr) / 100 * CR_GM / 100 - rr / 100 * CR_RCOST; };
  var CR_M0 = crMargin(CR_RR0), CR_M1 = crMargin(CR_RR1);
  var CR_L0 = CR_M0 * CR_OPY * CR_YRS, CR_L1 = CR_M1 * CR_OPY * CR_YRS;
  var CR_Q0 = Math.round(10 * CR_L0 / CR_CAC) / 10, CR_Q1 = Math.round(10 * CR_L1 / CR_CAC) / 10;
  var CR_GAIN = Math.round((CR_M1 - CR_M0) * CR_ORD), CR_PAY = Math.round(10 * CR_PROJ / CR_GAIN) / 10;
  if (sum(CR_WHY.map(function (w) { return w[1]; })) !== 100 || Math.round(CR_M0) !== 3015 || Math.round(CR_M1) !== 3402 ||
      Math.round(CR_L0) !== 12060 || Math.round(CR_L1) !== 13608 || CR_Q0 !== 2.4 || CR_Q1 !== 2.7 || CR_GAIN !== 1548000 || CR_PAY !== 3.9) {
    throw new Error('ecom-case-returns: data drifted');
  }
  var CR_W = ids('ecm4-cr-w', 4), CR_O = ids('ecm4-cr-o', 3), CR_T = ids('ecm4-cr-t', 3);
  var CR_ALL = ['ecm4-cr-brief', 'ecm4-cr-why', 'ecm4-cr-before', 'ecm4-cr-after', 'ecm4-cr-ab', 'ecm4-cr-tl', 'ecm4-cr-pay', 'ecm4-cr-moral'].concat(CR_O);
  var CR_OPT = [['Charge for returns', 'fewer returns, but fewer orders', 'red', '✗'], ['Size guide + fit quiz', 'fixes the main cause', 'green', '✓'], ['Cut ad spend', 'lower CAC, slower growth', 'gray', 'later']];
  var CR_TL = [['Data & size charts', 1, 2, 'blue'], ['Build fit quiz & tags', 3, 6, 'purple'], ['A/B test', 7, 12, 'green']];
  var CR_WK = function (w) { return Math.round(110 + (w - 1) * 30); };

  S.push({
    level: 'pro', id: 'ecom-case-returns', title: 'Client Case: Cutting Returns, Raising LTV', pillar: 'Client case', file: 'case-sorano-wear.md',
    tag: 'A fashion client keeps only 70% of what it sells. Diagnose with <b>return reasons</b>, choose a fix, test it, and show the gain in <b>LTV : CAC</b>.',
    code: CR.code,
    html:
      I('ecm4-cr-brief', 20, 20, hd('Sorano Wear · brief') + row('orders / month', num(CR_ORD)) + row('AOV', yen(CR_AOV)) + row('CAC', yen(CR_CAC)) + row('return rate', '<span class="ecm4-bad">' + CR_RR0 + '%</span>'),
        { w: 250, cls: 'card purple ecm4-card hidden' }) +
      I('ecm4-cr-why', 290, 20, hd('Why items come back') + CR_WHY.map(function (w, k) {
        return '<div class="ecm4-bar ' + w[2] + '"><span>' + w[0] + '</span><i style="width:' + Math.round(2.6 * w[1]) + 'px"></i><b>' + w[1] + '%</b></div>';
      }).join(''), { w: 490, cls: 'card gray ecm4-card hidden' }) +
      CR_OPT.map(function (o, k) {
        return I(CR_O[k], 290 + k * 166, 20, hd(o[0]) + '<div class="ecm4-sub">' + o[1] + '</div><div class="ecm4-verdict">' + o[3] + '</div>', { w: 158, h: 150, cls: 'card ' + o[2] + ' ecm4-card hidden' });
      }).join('') +
      I('ecm4-cr-tl', 290, 20, hd('Plan · 12 weeks') + CR_TL.map(function (t) {
        return '<div class="ecm4-tl"><span>' + t[0] + '</span><i class="' + t[3] + '" style="margin-left:' + (CR_WK(t[1]) - 110) + 'px;width:' + (CR_WK(t[2]) - CR_WK(t[1]) + 28) + 'px">' + t[1] + '–' + t[2] + '</i></div>';
      }).join(''), { w: 490, cls: 'card gray ecm4-card hidden' }) +
      I('ecm4-cr-ab', 290, 20, hd('A/B test · 6 weeks') +
        '<div class="ecm4-ab"><div><small>A · as today</small><b class="ecm4-bad">' + CR_RR0 + '%</b><small>returns · CVR 2.1%</small></div>' +
        '<div><small>B · fit tools</small><b class="ecm4-good">' + CR_RR1 + '%</b><small>returns · CVR 2.1%</small></div></div>', { w: 490, cls: 'card green ecm4-card hidden' }) +
      I('ecm4-cr-before', 20, 206, hd('Before · per customer') + row('margin per order', yen(CR_M0)) + row('LTV (2 a year × 2 years)', yen(CR_L0)) + row('LTV : CAC', '<span class="ecm4-bad">' + CR_Q0 + '</span>'),
        { w: 370, cls: 'card red ecm4-card hidden' }) +
      I('ecm4-cr-after', 410, 206, hd('After · per customer') + row('margin per order', yen(CR_M1)) + row('LTV', yen(CR_L1)) + row('LTV : CAC', '<span class="ecm4-good">' + CR_Q1 + '</span>'),
        { w: 370, cls: 'card green ecm4-card hidden' }) +
      I('ecm4-cr-pay', 20, 348, '+<b>' + yen(CR_GAIN) + '</b> margin a month · project ' + yen(CR_PROJ) + ' · payback <b>' + CR_PAY + ' months</b>', { w: 760, cls: 'ecm4-tag green hidden' }) +
      moral('ecm4-cr-moral', 398, 'Fix the cause of returns and prove it with numbers'),
    steps: [
      { line: CR.at('h1', 'b1', 'b2'), say: 'The client, <b>Sorano Wear</b>, sells ' + num(CR_ORD) + ' orders a month, but <b>' + CR_RR0 + '%</b> come back. The CEO asks: “why do we sell so much and keep so little?”', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief'); a.flash('ecm4-cr-brief');
      }, wait: 4000 },
      { line: CR.at('h2', 'd1'), say: 'First, the data. Return reasons show that <b>size</b> causes ' + CR_WHY[0][1] + '% of returns. That is a problem the shop can fix.', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-why');
      }, wait: 3800 },
      { line: CR.at('d2', 'd3'), say: 'Per customer, after returns: ' + yen(CR_M0) + ' margin an order and an LTV of ' + yen(CR_L0) + '. Against a CAC of ' + yen(CR_CAC) + ', that is only <b>' + CR_Q0 + ' : 1</b>.', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-why ecm4-cr-before'); a.flash('ecm4-cr-before');
      }, wait: 4200 },
      { line: CR.at('h3', 'o1', 'o2'), say: 'Three options. <b>Charging for returns</b> cuts returns but also orders. <b>Fit tools</b> fix the main cause. Cutting ads can wait.', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ' + CR_O.join(' ')); mark(a, CR_O, [CR_O[1]], 'ecm4-hot');
      }, wait: 4200 },
      { line: CR.at('o3'), say: 'The plan: two weeks of data and size charts, four weeks to build the fit quiz and review tags, then a <b>six-week A/B test</b>.', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-tl'); mark(a, CR_O, [], 'ecm4-hot');
      }, wait: 3800 },
      { line: CR.at('h4', 'r1'), say: 'Result: returns fall from ' + CR_RR0 + '% to <b>' + CR_RR1 + '%</b> in the test group, and conversion does not drop. The fix works.', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-ab'); a.flash('ecm4-cr-ab');
      }, wait: 3800 },
      { line: CR.at('r2'), say: 'Per customer now: ' + yen(CR_M1) + ' margin an order, LTV ' + yen(CR_L1) + ', and LTV : CAC up to <b>' + CR_Q1 + '</b>. Better, still under 3.', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-ab ecm4-cr-after'); a.flash('ecm4-cr-after');
      }, wait: 4000 },
      { line: CR.at('r3'), say: 'For the CFO: <b>+' + yen(CR_GAIN) + '</b> of margin a month, so the ' + yen(CR_PROJ) + ' project pays back in about <b>' + CR_PAY + ' months</b>. Next lever: CAC.', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-ab ecm4-cr-after ecm4-cr-pay'); a.flash('ecm4-cr-pay');
      }, wait: 4200 },
      { line: CR.at('h5', 't'), say: 'Start from the <b>reason</b>, choose the fix with the best trade-off, test it, and report in money: that is how a client says yes to phase two.', run: function (a) {
        paint(a, CR_ALL, 'ecm4-cr-brief ecm4-cr-before ecm4-cr-ab ecm4-cr-after ecm4-cr-pay ecm4-cr-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Japan: marketplaces and point economies ======================= */
  var JM = notes('ecom-japan-marketplaces', [
    ['h1', '# Selling online in Japan'],
    ['c1', '自社EC (jisha EC): your own shop, your customer data'],
    ['c2', 'Mall type (モール型): your store inside the mall · 楽天市場, Yahoo!ショッピング'],
    ['c3', 'Catalogue type: one shared product page · Amazon.co.jp'],
    ['', ''],
    ['h2', '# Points (ポイント) are everywhere'],
    ['p1', 'Rakuten Points · PayPay points · d POINT · Ponta · V Point'],
    ['p2', 'Shoppers compare the price after points (ポイント還元)'],
    ['p3', 'Extra points in a sale are usually paid by the shop'],
    ['', ''],
    ['h3', '# Margin per ¥5,000 order (example rates)'],
    ['m1', 'Own site ¥1,120 · Mall A ¥1,300 · Catalogue B ¥1,400'],
    ['m2', 'Big sale, points ×10: Mall A ¥850 an order, 4× the orders'],
    ['m3', '100 × ¥1,300 = ¥130,000 vs 400 × ¥850 = ¥340,000'],
    ['', ''],
    ['h4', '# Strategy'],
    ['s1', 'Marketplaces for reach, own site for loyalty'],
    ['s2', 'One PIM and one OMS behind every channel'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Price in fees and points, and keep the customer relationship']
  ]);
  /* channels: [name, model, lines, tone] */
  var JM_C = [
    ['Own site', '自社EC', ['you own the customer data', 'you must bring the traffic'], 'blue'],
    ['楽天市場', 'mall type', ['your own store page', 'mall-wide sales and points'], 'red'],
    ['Yahoo!ショッピング', 'mall type', ['your own store page', 'tied to PayPay points'], 'purple'],
    ['Amazon.co.jp', 'catalogue type', ['one shared page per product', 'fulfilment by Amazon option'], 'amber']
  ];
  var JM_PTS = ['Rakuten Points', 'PayPay points', 'd POINT', 'Ponta', 'V Point'];
  /* example unit economics for a ¥5,000 (before tax) item with ¥2,000 cost: [channel, [fee label, yen]...] */
  var JM_P = 5000, JM_COGS = 2000;
  var JM_E = [
    ['Own site', [['payment 3.6%', 180], ['shipping', 800], ['ads', 900]], 'blue'],
    ['Mall A', [['commission 8%', 400], ['payment 3%', 150], ['points 1%', 50], ['shipping', 800], ['mall ads', 300]], 'red'],
    ['Catalogue B', [['referral 10%', 500], ['fulfilment', 600], ['storage', 100], ['ads', 400]], 'amber'],
    ['Mall A · sale ×10 points', [['commission 8%', 400], ['payment 3%', 150], ['points 10%', 500], ['shipping', 800], ['mall ads', 300]], 'red']
  ];
  var JM_M = JM_E.map(function (e) { return JM_P - JM_COGS - sum(e[1].map(function (f) { return f[1]; })); });
  var JM_N0 = 100, JM_N1 = 400, JM_T0 = JM_N0 * JM_M[1], JM_T1 = JM_N1 * JM_M[3];
  if (JM_M.join() !== '1120,1300,1400,850' || JM_T0 !== 130000 || JM_T1 !== 340000 || JM_PTS.length !== 5) throw new Error('ecom-japan-marketplaces: data drifted');
  var JM_CD = ids('ecm4-jm-c', 4), JM_PT = ids('ecm4-jm-p', 5), JM_EB = ids('ecm4-jm-e', 4);
  var JM_ALL = JM_CD.concat(JM_PT, JM_EB, ['ecm4-jm-pn', 'ecm4-jm-vol', 'ecm4-jm-data', 'ecm4-jm-strat', 'ecm4-jm-moral']);
  var JM_TOP = JM_CD.join(' ');

  S.push({
    level: 'pro', id: 'ecom-japan-marketplaces', title: 'Japan: Marketplaces and Point Economies', pillar: 'Japan market', file: 'japan-marketplaces.md',
    tag: 'Own site, <b>mall-type</b> and <b>catalogue-type</b> marketplaces, and the <b>points</b> Japanese shoppers count, with the margin of each channel.',
    code: JM.code,
    html:
      JM_C.map(function (c, k) {
        return I(JM_CD[k], 20 + k * 192, 20, hd(c[0]) + '<div class="ecm4-model">' + c[1] + '</div>' + c[2].map(function (l) { return '<div class="ecm4-li">' + l + '</div>'; }).join(''),
          { w: 182, cls: 'card ' + c[3] + ' ecm4-card hidden' });
      }).join('') +
      I('ecm4-jm-pn', 20, 200, 'Points shoppers collect and spend:', { w: 760, cls: 'ecm4-cap hidden' }) +
      JM_PT.map(function (p, k) { return I(JM_PT[k], 20 + k * 152, 226, p, { w: 144, cls: 'ecm4-pt amber hidden' }); }).join('') +
      JM_E.map(function (e, k) {
        var w = Math.round(JM_M[k] / 1400 * 200);
        return I(JM_EB[k], 20, 200 + k * 38, '<span class="ecm4-en">' + e[0] + '</span><span class="ecm4-eb"><i style="width:' + w + 'px"></i></span><b>' + yen(JM_M[k]) + '</b><small>' +
          e[1].map(function (f) { return f[0]; }).join(' · ') + '</small>', { w: 760, cls: 'ecm4-econ ' + e[2] + ' hidden' });
      }).join('') +
      I('ecm4-jm-vol', 20, 354, 'Normal: ' + JM_N0 + ' × ' + yen(JM_M[1]) + ' = <b>' + yen(JM_T0) + '</b> · Sale: ' + JM_N1 + ' × ' + yen(JM_M[3]) + ' = <b>' + yen(JM_T1) + '</b>', { w: 470, cls: 'ecm4-tag amber hidden' }) +
      I('ecm4-jm-data', 500, 354, 'Marketplace buyers: the platform keeps most of the relationship', { w: 280, cls: 'ecm4-tag red hidden' }) +
      I('ecm4-jm-strat', 20, 200, hd('Channel strategy for Sorano Home') +
        '<div class="ecm4-li">Marketplaces bring <b>reach</b>: new shoppers, big sale days</div>' +
        '<div class="ecm4-li">The own site builds <b>loyalty</b>: CRM, repeat orders, higher LTV</div>' +
        '<div class="ecm4-li">One <b>PIM</b> and one <b>OMS</b> feed every channel, so stock and data agree</div>', { w: 760, cls: 'card green ecm4-card hidden' }) +
      moral('ecm4-jm-moral', 398, 'Price in fees and points, and keep the customer relationship'),
    steps: [
      { line: JM.at('h1', 'c1'), say: 'Most Japanese brands sell in several places. Their <b>own site</b> (自社EC) gives full control and the customer data, but they must bring every visitor.', run: function (a) {
        paint(a, JM_ALL, JM_CD[0]); a.flash(JM_CD[0]);
      }, wait: 4000 },
      { line: JM.at('c2'), say: '<b>Mall-type</b> marketplaces such as 楽天市場 and Yahoo!ショッピング host your own store page inside the mall, with mall-wide sales events and points.', run: function (a) {
        paint(a, JM_ALL, JM_CD.slice(0, 3).join(' ')); a.flash(JM_CD[1] + ' ' + JM_CD[2]);
      }, wait: 4200 },
      { line: JM.at('c3'), say: 'On a <b>catalogue-type</b> marketplace like Amazon.co.jp, sellers share one page per product. Price, stock and delivery speed decide who gets the sale.', run: function (a) {
        paint(a, JM_ALL, JM_TOP); a.flash(JM_CD[3]);
      }, wait: 4200 },
      { line: JM.at('h2', 'p1', 'p2'), say: 'Japanese shoppers collect <b>points</b> in big programmes and compare the price <b>after points</b> (ポイント還元). Points work like a discount.', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ecm4-jm-pn ' + JM_PT.join(' ')); a.flash(JM_PT.join(' '));
      }, wait: 4200 },
      { line: JM.at('h3', 'm1'), say: 'Margin per ' + yen(JM_P) + ' order with <b>example</b> fee rates: own site ' + yen(JM_M[0]) + ' (it pays for its own ads), Mall A ' + yen(JM_M[1]) + ', Catalogue B ' + yen(JM_M[2]) + '.', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ' + JM_EB.slice(0, 3).join(' '));
      }, wait: 4400 },
      { line: JM.at('p3', 'm2'), say: 'In a big sale with <b>points ×10</b>, the shop usually pays the extra points. Mall A margin falls to ' + yen(JM_M[3]) + ' an order.', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ' + JM_EB.join(' ')); a.flash(JM_EB[3]);
      }, wait: 4000 },
      { line: JM.at('m3'), say: 'But the sale brings <b>' + (JM_N1 / JM_N0) + '× the orders</b>: ' + yen(JM_T1) + ' of margin against ' + yen(JM_T0) + '. Join a sale only when the volume pays for the points.', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ' + JM_EB.join(' ') + ' ecm4-jm-vol'); a.flash('ecm4-jm-vol');
      }, wait: 4200 },
      { line: JM.at('h4', 's1', 's2'), say: 'Marketplace buyers mostly stay the platform’s customers. Use marketplaces for <b>reach</b> and the own site for <b>loyalty</b>, run by one PIM and one OMS.', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ecm4-jm-strat ecm4-jm-data'); a.flash('ecm4-jm-strat');
      }, wait: 4400 },
      { line: JM.at('h5', 't'), say: 'Count every fee and every point in the margin, and keep a direct line to your best customers.', run: function (a) {
        paint(a, JM_ALL, JM_TOP + ' ecm4-jm-strat ecm4-jm-data ecm4-jm-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Japan: konbini, COD and checkout rules ======================= */
  var JP = notes('ecom-japan-payments', [
    ['h1', '# How Sorano Home’s Japanese shoppers pay (example)'],
    ['m1', 'Card 62% · QR wallets 9% · konbini 10%'],
    ['m2', 'Deferred (後払い) 7% · COD (代引き) 6% · carrier billing 6%'],
    ['m3', 'Why: cash habits, no card needed, pay after seeing the goods'],
    ['', ''],
    ['h2', '# Konbini payment (コンビニ払い)'],
    ['k1', '1. Order → payment number and a deadline'],
    ['k2', '2. Pay cash at a convenience store'],
    ['k3', '3. PSP tells the shop → ship'],
    ['k4', 'Unpaid by the deadline → cancel, release the stock'],
    ['', ''],
    ['h3', '# Pay on receipt'],
    ['c1', 'COD: the driver collects cash (extra fee)'],
    ['c2', 'Deferred: pay later by slip; the provider takes the risk'],
    ['', ''],
    ['h4', '# Delivery and rules (as of 2025)'],
    ['d1', 'Time slots · redelivery (再配達) · lockers · 置き配'],
    ['d2', '2024 problem: driver overtime cap → slower, dearer delivery'],
    ['d3', '3-D Secure · tax-inclusive prices · 特商法 page · final check'],
    ['', ''],
    ['h5', '# Takeaway'],
    ['t', 'Offer the ways people really pay and receive']
  ]);
  /* payment mix (share of orders, %): [method, %, tone] */
  var JP_MIX = [['Credit card', 62, 'blue'], ['Konbini', 10, 'amber'], ['QR wallets', 9, 'purple'], ['Deferred 後払い', 7, 'green'], ['COD 代引き', 6, 'red'], ['Carrier billing', 6, 'gray']];
  var JP_KON = 100, JP_PAID = 88, JP_EXP = JP_KON - JP_PAID, JP_DAYS = 3;
  if (sum(JP_MIX.map(function (m) { return m[1]; })) !== 100 || JP_EXP !== 12) throw new Error('ecom-japan-payments: data drifted');
  var JP_MX = ids('ecm4-jp-m', 6), JP_K = ids('ecm4-jp-k', 4), JP_KW = ids('ecm4-jp-kw', 3), JP_CK = ids('ecm4-jp-ck', 4);
  var JP_ALL = JP_MX.concat(JP_K, JP_CK, ['ecm4-jp-why', 'ecm4-jp-exp', 'ecm4-jp-cod', 'ecm4-jp-def', 'ecm4-jp-dl', 'ecm4-jp-moral']);
  var JP_LEFT = JP_MX.join(' ');
  var JP_KS = [['Order placed', 'payment number + ' + JP_DAYS + '-day deadline'], ['Pay cash at the store', 'shopper shows the number at the till'], ['PSP: “paid”', 'the shop gets a notice'], ['Ship the order', 'stock leaves the warehouse']];

  S.push({
    level: 'pro', id: 'ecom-japan-payments', title: 'Japan: Konbini, COD and Checkout Rules', pillar: 'Japan market', file: 'japan-payments.md',
    tag: 'Why Japanese shops offer <b>six ways to pay</b>, how <b>konbini payment</b> works step by step, and the delivery and checkout rules to plan for.',
    code: JP.code,
    html:
      svg(JP_KS.slice(1).map(function (s, k) { return wire(JP_KW[k], 'M 590 ' + (82 + k * 70) + ' L 590 ' + (96 + k * 70), {}); }).join('')) +
      JP_MIX.map(function (m, k) {
        return I(JP_MX[k], 20, 24 + k * 44, '<span>' + m[0] + '</span><span class="ecm4-eb"><i style="width:' + Math.round(m[1] * 2.4) + 'px"></i></span><b>' + m[1] + '%</b>', { w: 370, cls: 'ecm4-mix ' + m[2] + ' hidden' });
      }).join('') +
      I('ecm4-jp-why', 20, 296, 'Cash habits · no card needed · pay after seeing the goods', { w: 370, cls: 'ecm4-tag gray hidden' }) +
      JP_KS.map(function (s, k) {
        return I(JP_K[k], 410, 24 + k * 70, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 360, h: 56, cls: 'ecm4-flow ' + (k === 3 ? 'green' : 'amber') + ' hidden' });
      }).join('') +
      I('ecm4-jp-exp', 410, 306, JP_EXP + ' of ' + JP_KON + ' konbini orders unpaid → auto-cancel, stock released', { w: 360, cls: 'ecm4-tag red hidden' }) +
      I('ecm4-jp-cod', 410, 24, hd('COD · 代引き') + '<div class="ecm4-sub">The driver collects cash at the door. The shopper pays an extra fee; refused parcels come back.</div>', { w: 360, cls: 'card red ecm4-card hidden' }) +
      I('ecm4-jp-def', 410, 150, hd('Deferred · 後払い') + '<div class="ecm4-sub">The shopper pays later with a slip or app. A provider pays the shop and takes the risk of non-payment, for a fee.</div>', { w: 360, cls: 'card green ecm4-card hidden' }) +
      I('ecm4-jp-dl', 410, 24, hd('Delivery in Japan') + '<div class="ecm4-li">Time slots and <b>redelivery</b> (再配達) when nobody is home</div>' +
        '<div class="ecm4-li">Lockers, konbini pick-up and <b>置き配</b> (leave at the door) cut redelivery</div>' +
        '<div class="ecm4-li"><b>2024 problem</b>: an overtime cap for truck drivers from April 2024 means slower, dearer delivery</div>', { w: 360, cls: 'card blue ecm4-card hidden' }) +
      ['EMV 3-D Secure for cards', 'Prices include tax (総額表示)', '特商法 seller page', 'Clear final check screen'].map(function (c, k) {
        return I(JP_CK[k], 20 + (k % 2) * 190, 296 + Math.floor(k / 2) * 44, '✓ ' + c, { w: 180, cls: 'ecm4-ck green hidden' });
      }).join('') +
      moral('ecm4-jp-moral', 398, 'Offer the ways people really pay and receive'),
    steps: [
      { line: JP.at('h1', 'm1', 'm2'), say: 'An example payment mix of a Japanese online shop. Cards lead, but <b>more than a third</b> of orders use other methods.', run: function (a) {
        paint(a, JP_ALL, JP_LEFT); wires(a, JP_KW, '');
      }, wait: 4000 },
      { line: JP.at('m3'), say: 'Why? Cash habits, shoppers without a credit card, and trust: many prefer to <b>pay after seeing the goods</b>. Missing a method loses those orders.', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ecm4-jp-why'); wires(a, JP_KW, ''); a.flash('ecm4-jp-why');
      }, wait: 4000 },
      { line: JP.at('h2', 'k1'), say: '<b>Konbini payment</b>: after ordering, the shopper gets a <b>payment number</b> and a deadline, here ' + JP_DAYS + ' days to pay.', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ' + JP_K[0]); wires(a, JP_KW, ''); a.flash(JP_K[0]);
      }, wait: 3800 },
      { line: JP.at('k2', 'k3'), say: 'They pay <b>cash at a convenience store</b>. The PSP tells the shop the order is paid, and only then is it shipped.', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ' + JP_K.join(' ')); wires(a, JP_KW, JP_KW.join(' '));
      }, wait: 4000 },
      { line: JP.at('k4'), say: 'Some never pay: ' + JP_EXP + ' of ' + JP_KON + ' here. Unpaid orders are <b>cancelled</b> at the deadline and their reserved stock goes back on sale.', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ' + JP_K.join(' ') + ' ecm4-jp-exp'); wires(a, JP_KW, JP_KW.join(' ')); a.flash('ecm4-jp-exp');
      }, wait: 4200 },
      { line: JP.at('h3', 'c1', 'c2'), say: '<b>Cash on delivery</b> and <b>deferred payment</b> let shoppers pay on receipt. With deferred payment, a provider takes the risk of non-payment for a fee.', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ecm4-jp-cod ecm4-jp-def'); wires(a, JP_KW, '');
      }, wait: 4200 },
      { line: JP.at('h4', 'd1', 'd2'), say: 'Delivery: shoppers choose <b>time slots</b>, and missed parcels need <b>redelivery</b>. Since the 2024 overtime cap for drivers, delivery is slower and dearer, so lockers and 置き配 help.', run: function (a) {
        paint(a, JP_ALL, JP_LEFT + ' ecm4-jp-dl'); wires(a, JP_KW, ''); a.flash('ecm4-jp-dl');
      }, wait: 4400 },
      { line: JP.at('d3'), say: 'And the checkout rules from the Advanced level: <b>3-D Secure</b> for cards, <b>tax-inclusive</b> prices, the 特商法 seller page and a clear <b>final check</b>.', run: function (a) {
        paint(a, JP_ALL, JP_MX.join(' ') + ' ecm4-jp-dl ' + JP_CK.join(' ')); wires(a, JP_KW, ''); a.flash(JP_CK.join(' '));
      }, wait: 4200 },
      { line: JP.at('h5', 't'), say: 'In Japan, payment and delivery choices are part of the product. Offer the ways people <b>really pay and receive</b>.', run: function (a) {
        paint(a, JP_ALL, JP_MX.join(' ') + ' ecm4-jp-dl ' + JP_CK.join(' ') + ' ecm4-jp-moral'); wires(a, JP_KW, '');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ecom-case-returns': {
      facts: [
        ['Return reason codes', 'a fixed list (size, quality, damaged, changed mind…) chosen when a return is requested'],
        ['Margin per order after returns', 'AOV × kept share × gross margin − return share × cost of a return'],
        ['LTV : CAC', 'how many times a customer pays back what it cost to win them'],
        ['Payback period', 'project cost ÷ monthly gain; here ¥6,000,000 ÷ ¥1,548,000 ≈ 3.9 months'],
        ['Guardrail metric', 'a number that must not get worse in a test (here: conversion rate)']
      ],
      pitfalls: [
        'Jumping to a solution before reading the return reasons.',
        'Cutting returns with fees or hard rules that also cut sales.',
        'Reporting “fewer returns” without the money: the client funds margin, not percentages.',
        'Testing on too few orders, so normal noise looks like a result.'
      ],
      uses: [
        'A first-month diagnostic for a fashion or footwear client.',
        'A business case for a size-recommendation or review-tagging project.',
        'A steering-committee update: problem, option chosen, test result, payback.'
      ],
      interview: [
        { q: 'A client’s return rate is 30%. How would you start?', a: 'Split returns by reason, product and customer group, find the biggest fixable cause (often size), estimate its value in margin per order and LTV, then test a fix with conversion as a guardrail.' },
        { q: 'Why might a lower return rate still not be enough?', a: 'Here LTV : CAC rose only from 2.4 to 2.7. The business also needs a lower CAC or more repeat orders to pass 3 : 1.' }
      ]
    },
    'ecom-japan-marketplaces': {
      facts: [
        ['自社EC', 'jisha EC: a brand’s own online shop, where it owns the customer data'],
        ['モール型', 'mall type: each seller runs its own store page inside the marketplace (楽天市場, Yahoo!ショッピング)'],
        ['Catalogue type', 'sellers share one product page; the platform picks which offer gets the sale (Amazon.co.jp)'],
        ['ポイント還元', 'point rebate: points given back on a purchase; shoppers treat them as a discount'],
        ['Point programmes', 'Rakuten Points, PayPay points, d POINT, Ponta and V Point (T-Point merged into V Point in 2024)'],
        ['Sale events', 'mall-wide events such as 楽天スーパーSALE or Amazon Prime Day bring big spikes in orders']
      ],
      pitfalls: [
        'Comparing channels on price alone, without commission, payment, points, shipping and ads.',
        'Joining every points campaign without checking that the extra volume pays for it.',
        'Letting each channel keep its own product data and stock count.',
        'Relying only on marketplaces and never building a direct customer list.'
      ],
      uses: [
        'A channel plan for a brand entering Japan.',
        'A margin model per channel and per sale event.',
        'Deciding which products go to which marketplace (best-sellers vs long tail).'
      ],
      interview: [
        { q: 'What is the difference between a mall-type and a catalogue-type marketplace?', a: 'In a mall, each seller has its own store page and brand inside the marketplace. In a catalogue marketplace, sellers share one page per product and compete on price, stock and delivery for the sale.' },
        { q: 'Should a shop join a points ×10 sale?', a: 'Only if the extra orders cover the extra points it pays for. Compare normal volume × normal margin with sale volume × sale margin, and consider stock and delivery capacity.' }
      ]
    },
    'ecom-japan-payments': {
      facts: [
        ['コンビニ払い', 'konbini payment: pay cash at a convenience store with a payment number before a deadline'],
        ['代金引換 / 代引き', 'cash on delivery: the carrier collects the money; the shopper pays an extra fee'],
        ['後払い', 'deferred payment: pay after delivery; a provider pays the shop and takes the credit risk for a fee'],
        ['再配達', 'redelivery after a missed delivery; a big cost for carriers and a target for reduction'],
        ['置き配', 'leaving the parcel at the door or another agreed place'],
        ['2024 problem', 'the overtime cap for truck drivers from April 2024, which tightened delivery capacity']
      ],
      pitfalls: [
        'Shipping konbini orders before the payment notice arrives.',
        'Holding stock for unpaid konbini orders with no automatic cancel.',
        'Offering COD without counting refused parcels and the extra fee.',
        'Promising next-day delivery everywhere when carriers have less capacity.',
        'General education, not legal advice: rules and provider terms change, so check them.'
      ],
      uses: [
        'Choosing payment methods and a PSP for a Japan launch.',
        'Designing order states for “awaiting konbini payment”.',
        'Adding lockers, konbini pick-up and 置き配 options to cut redelivery.'
      ],
      interview: [
        { q: 'How does konbini payment change your order flow?', a: 'The order waits in an “awaiting payment” state with reserved stock. On the PSP’s paid notice it moves on to shipping; at the deadline unpaid orders are cancelled and stock is released.' },
        { q: 'Why would a Japanese shop offer deferred payment?', a: 'Some shoppers have no card or prefer to pay after seeing the goods. A deferred-payment provider pays the shop and takes the non-payment risk, so the shop gets those orders safely for a fee.' }
      ]
    }
  });
})();
