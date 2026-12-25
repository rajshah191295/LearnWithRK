/* Consumer Goods & FMCG track: Real-world lessons (level 'pro'): the Japan FMCG market (delivery-date
 * rules and the 2024 logistics problem), a client case rolling out trade promotion management, and the
 * buyer meeting with a joint business plan. Uses the kit window.TFMCG from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tfmcg- (CSS: core.css + realworld.css).
 * People, companies and figures are fictional examples; market facts are stated in general terms. */
(function () {
  'use strict';
  var K = window.TFMCG;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];
  var sider = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. The Japan FMCG market ======================= */
  (function () {
    var st = K.stage('tfmcg-p1-');
    var I = st.I, side = sider(st);
    var nt = K.notes('japan-market', [
      ['h1', '# The Japan FMCG Market'],
      ['pop', 'Fewer, older shoppers: growth from value, not volume'],
      ['chan', 'Drugstores sell food; convenience stores are dense'],
      ['whs', 'Big wholesalers, rebates and returns are common'],
      ['', ''],
      ['h2', '# The one-third rule (3分の1ルール)'],
      ['third', 'Deliver in the first third of shelf life'],
      ['waste', '- Late stock cannot ship: returns and waste'],
      ['half', 'Moving to a one-half rule in some categories'],
      ['', ''],
      ['h3', '# The 2024 logistics problem'],
      ['cap', 'Truck drivers’ overtime capped at 960 hours a year'],
      ['share', 'Share trucks, order earlier, deliver less often'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'In Japan, the supply chain is a strategy topic']
    ]);
    var at = nt.at;
    var LIFE = 180, THIRD = LIFE / 3, HALF = LIFE / 2;
    var TRUCKS = [40, 35, 45];          /* % full, three makers to the same DC */
    var LOAD = sum(TRUCKS), SHARED = Math.ceil(LOAD / 100), FILL = LOAD / SHARED;
    var OT = 960;
    if (THIRD !== 60 || HALF !== 90 || LOAD !== 120 || SHARED !== 2 || FILL !== 60) throw new Error('japan-market: data');
    var X0 = 30, TW = 510, DAY = TW / LIFE;
    var dx = function (d) { return Math.round(X0 + d * DAY); };
    var cards = 'k0 k1 k2';
    var tl = 'z0 z1 z2 tick0 tick1 tick2 tick3 tlcap';
    var trucks = 'tr0 tr1 tr2 trcap';
    var shared = 'sh0 sh1 shcap';
    var truck = function (name, pctFull, tone) {
      return '<b>' + name + '</b><div class="tfmcg-bar"><i class="' + tone + '" style="width:' + pctFull + '%"></i></div><small>' + pctFull + '% full</small>';
    };
    S.push({
      level: 'pro', id: 'japan-market', title: 'The Japan FMCG Market', pillar: 'Japan', file: 'japan-market.md',
      tag: 'Japan’s consumer goods market is mature, and its <b>trade customs and logistics limits</b> shape every plan.',
      code: nt.code,
      html:
        I('k0', 20, 50, hd('Shoppers') + li('Population falling since the late 2000s.') + li('Nearly 3 in 10 people are 65 or older.') + li('Smaller households, smaller packs.'), { w: 170, cls: 'card blue tfmcg-card' }) +
        I('k1', 200, 50, hd('Channels') + li('Drugstores win food trips with low prices.') + li('Dense convenience stores, new items often.') + li('E-commerce growing from a small base.'), { w: 170, cls: 'card green tfmcg-card' }) +
        I('k2', 380, 50, hd('Trade customs') + li('Large national wholesalers.') + li('Complex rebates (リベート).') + li('Spring and autumn shelf changes.'), { w: 170, cls: 'card purple tfmcg-card' }) +
        I('tlcap', X0, 60, 'Shelf life of one product: ' + LIFE + ' days from the day it is made', { w: TW, cls: 'tfmcg-cap' }) +
        I('z0', dx(0), 100, '<b>Deliver to store</b><small>day 0–' + THIRD + '</small>', { w: dx(THIRD) - dx(0) - 2, h: 54, cls: 'tfmcg-seg blue' }) +
        I('z1', dx(THIRD), 100, '<b>On sale</b><small>day ' + THIRD + '–' + 2 * THIRD + '</small>', { w: dx(2 * THIRD) - dx(THIRD) - 2, h: 54, cls: 'tfmcg-seg green' }) +
        I('z2', dx(2 * THIRD), 100, '<b>Off the shelf</b><small>still safe to eat</small>', { w: dx(LIFE) - dx(2 * THIRD), h: 54, cls: 'tfmcg-seg red' }) +
        [0, THIRD, 2 * THIRD, LIFE].map(function (d, k) { return I('tick' + k, dx(d) - 20, 160, 'day ' + d, { w: 40, cls: 'tfmcg-ql tfmcg-c' }); }).join('') +
        I('half', dx(0), 196, '<b>One-half rule: deliver by day ' + HALF + '</b>', { w: dx(HALF) - dx(0) - 2, h: 40, cls: 'tfmcg-seg amber' }) +
        I('ret', X0, 254, '', { w: TW, cls: 'card red tfmcg-card' }) +
        I('trcap', 20, 50, 'Three makers, one DC, three part-full trucks', { w: 530, cls: 'tfmcg-cap' }) +
        TRUCKS.map(function (t, k) { return I('tr' + k, 20 + k * 180, 84, truck('Maker ' + String.fromCharCode(65 + k), t, 'gray'), { w: 160, cls: 'card gray tfmcg-card tfmcg-truck' }); }).join('') +
        I('shcap', 20, 200, 'Shared delivery: the same goods in ' + SHARED + ' trucks', { w: 530, cls: 'tfmcg-cap' }) +
        range(SHARED).map(function (k) { return I('sh' + k, 20 + k * 180, 234, truck('Shared ' + (k + 1), FILL, 'green'), { w: 160, cls: 'card green tfmcg-card tfmcg-truck' }); }).join('') +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>In Japan, the supply chain is a strategy topic</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'pop'), say: 'Japan has <b>fewer and older shoppers</b> each year. Total volume is flat at best, so growth comes from price, premium items and new needs.', run: function (a) {
          side(a, 'What it means', ['Fight for share, not a growing market.', 'Smaller packs for one- and two-person homes.']);
          st.paint(a, 'k0 side');
        }, wait: 4000 },
        { line: at('chan'), say: '<b>Drugstores</b> now sell a lot of food and drink at low prices, while dense <b>convenience stores</b> want new items every week.', run: function (a) {
          side(a, 'Channel shifts', ['Each channel wants its own packs and deals.', 'Retailers’ own private brands keep growing.']);
          st.paint(a, 'k0 k1 side');
        }, wait: 4000 },
        { line: at('whs'), say: 'Most goods move through <b>large wholesalers</b>. Rebates are complex, and shelves usually change in <b>spring and autumn</b>.', run: function (a) {
          side(a, 'Trade customs', ['Rebates by volume, by display, by year.', 'Miss the shelf change and you wait half a year.']);
          st.paint(a, cards + ' side');
        }, wait: 4000 },
        { line: at('h2', 'third'), say: 'Under the <b>one-third rule</b>, a product with ' + LIFE + ' days of life must reach the store within the first <b>' + THIRD + ' days</b>.', run: function (a) {
          side(a, 'One-third rule', ['A trade custom, not a law.', 'Stores remove items well before the best-before date.']);
          st.paint(a, tl + ' side');
        }, wait: 4000 },
        { line: at('waste'), say: 'Stock older than day ' + THIRD + ' can no longer ship to stores. It is <b>returned, sold cheaply or thrown away</b>, though it is still good to eat.', run: function (a) {
          st.text(a, 'ret', hd('Day ' + (THIRD + 1) + ' in the warehouse') + li('Too old for stores: discount outlets, food banks or waste.'));
          side(a, 'Food loss', ['Makers carry the cost.', 'A national food-loss problem.']);
          st.paint(a, tl + ' ret side');
          a.flash(st.id('z0'));
        }, wait: 4200 },
        { line: at('half'), say: 'Many makers and retailers now use a <b>one-half rule</b> for drinks and snacks: deliver by day ' + HALF + '. Long-life items also show the best-before as <b>year and month</b> only.', run: function (a) {
          side(a, 'Changing customs', ['More time to sell = less waste.', 'Year-month dates mean fewer date lots to handle.']);
          st.paint(a, tl + ' half side');
        }, wait: 4400 },
        { line: at('h3', 'cap'), say: 'Since April 2024, truck drivers’ overtime is capped at <b>' + OT + ' hours a year</b>. With drivers already scarce, less can be moved the old way.', run: function (a) {
          side(a, 'The 2024 problem', ['Long routes and waiting at docks hurt most.', 'Freight rates rise.']);
          st.paint(a, trucks + ' side');
        }, wait: 4200 },
        { line: at('share'), say: 'Three makers each send a part-full truck: ' + TRUCKS.join('% + ') + '% = ' + LOAD + '%. Shared, the same goods fit in <b>' + SHARED + ' trucks</b> at ' + FILL + '%.', run: function (a) {
          side(a, 'Answers', ['Shared trucks, even with rivals.', 'Order a day earlier (longer lead time).', 'Fewer delivery days, booked dock times.']);
          st.paint(a, trucks + ' ' + shared + ' side');
          a.flash(st.ids('sh0 sh1'));
        }, wait: 4400 },
        { line: at('h4', 'take'), say: 'In Japan, <b>dates, delivery rules and trucks</b> are board topics. A good plan fits the trade customs and the drivers’ hours.', run: function (a) {
          side(a, 'Takeaway', ['Mature market: win on value.', 'Delivery rules drive waste.', 'Logistics limits drive lead times.']);
          st.paint(a, cards + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-market': {
        facts: [['One-third rule (3分の1ルール)', 'A trade custom: deliver within the first third of shelf life, and stores take items off sale after the second third.'],
          ['Year-month dating (年月表示)', 'Showing only year and month as best-before on long-life foods, to cut date lots and waste.'],
          ['The 2024 problem (2024年問題)', 'From April 2024, truck drivers’ overtime is capped at 960 hours a year, tightening transport capacity.'],
          ['Rebate (リベート)', 'A payment from maker to wholesaler or retailer after the sale, tied to volume or other conditions.'],
          ['Private brand (PB)', 'A retailer’s own brand, often made by a maker under contract.']],
        pitfalls: ['Planning launches without the spring/autumn shelf-change calendar.',
          'Building stock early “to be safe”, then hitting the delivery deadline.',
          'Assuming next-day delivery will always be possible.'],
        uses: ['Entering Japan with a foreign brand: picking a wholesaler and channels.', 'Joint logistics projects between makers.',
          'Waste-reduction programmes with retailers.'],
        interview: [{ q: 'How does the one-third rule create waste, and what is being done?',
          a: 'Stock that misses the first third of its life cannot ship to stores, so good food is returned, discounted or thrown away. Makers and retailers are moving some categories to a one-half rule and using year-month dates on long-life items.' }]
      }
    });
  })();

  /* ======================= 2. Client case: trade promotion management ======================= */
  (function () {
    var st = K.stage('tfmcg-p2-');
    var I = st.I, side = sider(st);
    var nt = K.notes('tpm-case', [
      ['h1', '# Client Case: Trade Spend Under Control'],
      ['ask', 'Hoshino: “Where does our trade money go, and does it pay?”'],
      ['asis', 'As-is: spreadsheets, open deductions, month-end surprises'],
      ['', ''],
      ['h2', '# Diagnose, then design'],
      ['diag', '1,200 promotions scored: 40% lost money'],
      ['tobe', 'To-be: TPM linked to ERP and POS data'],
      ['plan', 'Discovery → build → pilot with 2 accounts → roll out'],
      ['', ''],
      ['h3', '# Results after one year'],
      ['res', 'Accrual error, open deductions and wasted spend all down'],
      ['chg', '- Adoption: one promotion = one record, by the sales team'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'Process and people first, then the system']
    ]);
    var at = nt.at;
    var GROSS = 60, TRADE = 12, NET = GROSS - TRADE;           /* ¥bn a year */
    var BUCKETS = [['below −50%', 180, 'red'], ['−50% to 0', 300, 'amber'], ['0 to +50%', 420, 'blue'], ['above +50%', 300, 'green']];
    var NPROMO = sum(BUCKETS.map(function (b) { return b[1]; }));
    var LOSERS = BUCKETS[0][1] + BUCKETS[1][1];
    var ACC0 = 300, ACC1 = 60, OPEN0 = 450, OPEN1 = 90;        /* ¥M */
    var SPEND_LOW = 1.8, SAVE = 0.6;                            /* ¥bn: worst quarter of promotions, and what redesign saved */
    if (NET !== 48 || TRADE / GROSS !== 0.2 || NPROMO !== 1200 || LOSERS / NPROMO !== 0.4 || ACC1 / ACC0 !== 0.2 || OPEN1 / OPEN0 !== 0.2 || Math.round(SAVE / SPEND_LOW * 3) !== 1) throw new Error('tpm-case: data');
    var bars = range(4).map(function (k) { return 'h' + k + ' hl' + k; }).join(' ') + ' hax hcap';
    var arch = 'n0 n1 n2 n3 e0 e1 e2';
    var wires = st.W('e0', 'M 150 255 L 210 255', { cls: 'tfmcg-wire tfmcg-hot' }) + st.W('e1', 'M 340 255 L 400 255', { cls: 'tfmcg-wire tfmcg-hot' }) +
      st.W('e2', 'M 275 280 L 275 316', { cls: 'tfmcg-wire tfmcg-hot' });
    var PH = [['Discovery', '8 weeks', 'blue'], ['Build', '16 weeks', 'purple'], ['Pilot', '12 weeks · 2 accounts', 'amber'], ['Roll-out', '6 months', 'green']];
    var phases = range(4).map(function (k) { return 'q' + k; }).join(' ');
    var res = 'r0 r1 r2';
    S.push({
      level: 'pro', id: 'tpm-case', title: 'Client Case: Trade Spend Under Control', pillar: 'Client case', file: 'tpm-case.md',
      tag: 'A maker spending a fifth of gross sales on the trade could not say which deals paid. Here is how the project fixed it.',
      code: nt.code,
      html:
        LL.svg(wires) +
        I('brief', 20, 44, hd('Hoshino Brands (fictional)') + row('Gross sales', '¥' + GROSS + 'bn') + row('Trade spend', '¥' + TRADE + 'bn · ' + pct(TRADE / GROSS)) + row('Net sales', '¥' + NET + 'bn', 'tfmcg-sum'), { w: 250, cls: 'card purple tfmcg-card' }) +
        I('a0', 290, 44, hd('40 spreadsheets') + li('Each key-account team plans its own way.'), { w: 260, cls: 'card red tfmcg-card' }) +
        I('a1', 290, 140, hd('¥' + OPEN0 + 'M open deductions') + li('Retailers deduct deal money; nobody can match it.'), { w: 260, cls: 'card red tfmcg-card' }) +
        I('a2', 290, 236, hd('±¥' + ACC0 + 'M a month') + li('Gross-to-net surprises at month end.'), { w: 260, cls: 'card red tfmcg-card' }) +
        I('hcap', 20, 40, 'ROI of ' + K.n(NPROMO) + ' promotions in one year', { w: 530, cls: 'tfmcg-cap' }) +
        I('hax', 30, 300, '', { w: 510, h: 2, cls: 'tfmcg-axis' }) +
        BUCKETS.map(function (b, k) {
          var h = Math.round(b[1] * 0.5);
          return I('h' + k, 50 + k * 125, 300 - h, '<span class="tfmcg-bv">' + b[1] + '</span>', { w: 90, h: h, cls: 'tfmcg-col ' + b[2] }) +
            I('hl' + k, 40 + k * 125, 308, b[0], { w: 110, cls: 'tfmcg-xl' });
        }).join('') +
        I('n0', 20, 230, K.node('POS data', 'shopper sales'), { w: 130, h: 50, cls: 'tfmcg-node green' }) +
        I('n1', 210, 230, K.node('TPM', 'plan · book · settle'), { w: 130, h: 50, cls: 'tfmcg-node amber tfmcg-on' }) +
        I('n2', 400, 230, K.node('ERP', 'invoices · deductions'), { w: 130, h: 50, cls: 'tfmcg-node purple' }) +
        I('n3', 210, 318, K.node('BI', 'promotion ROI'), { w: 130, h: 50, cls: 'tfmcg-node blue' }) +
        PH.map(function (p, k) { return I('q' + k, 20 + k * 133, 50, K.node(p[0], p[1]), { w: 124, h: 60, cls: 'tfmcg-node ' + p[2] }); }).join('') +
        I('r0', 20, 140, K.tile('Accrual error', '±¥' + ACC1 + 'M', 'was ±¥' + ACC0 + 'M a month'), { w: 165, cls: 'tfmcg-tile green' }) +
        I('r1', 200, 140, K.tile('Open deductions', '¥' + OPEN1 + 'M', 'was ¥' + OPEN0 + 'M'), { w: 165, cls: 'tfmcg-tile green' }) +
        I('r2', 380, 140, K.tile('Spend redesigned', '¥' + SAVE + 'bn', 'of ¥' + SPEND_LOW + 'bn in the worst deals'), { w: 170, cls: 'tfmcg-tile green' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>Fix the process and the habits first, then the system</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'ask'), say: 'Hoshino spends <b>¥' + TRADE + 'bn</b> a year on the trade, ' + pct(TRADE / GROSS) + ' of gross sales. The CFO asks: where does it go, and does it pay?', run: function (a) {
          side(a, 'The brief', ['Client: CFO and sales director.', 'Team: 2 consultants, 1 data engineer, client leads.']);
          st.paint(a, 'brief side');
        }, wait: 4000 },
        { line: at('asis'), say: 'Interviews and data show three problems: <b>40 spreadsheets</b>, <b>¥' + OPEN0 + 'M</b> of unmatched deductions and <b>±¥' + ACC0 + 'M</b> monthly surprises.', run: function (a) {
          side(a, 'As-is', ['No single list of promotions.', 'Finance learns the cost months later.', 'Nobody measures ROI.']);
          st.paint(a, 'brief a0 a1 a2 side');
        }, wait: 4200 },
        { line: at('h2', 'diag'), say: 'The team scores every promotion with baseline and uplift. <b>' + LOSERS + ' of ' + K.n(NPROMO) + '</b> (' + pct(LOSERS / NPROMO) + ') lost money.', run: function (a) {
          side(a, 'Diagnosis', ['Same method as the promotion lesson.', 'Deep discounts lose most.', 'Displays and features win.']);
          st.paint(a, bars + ' side');
          a.flash(st.ids('h0 h1'));
        }, wait: 4200 },
        { line: at('tobe'), say: 'The to-be design: every promotion lives in <b>TPM</b>, which books its cost to the <b>ERP</b>, uses <b>POS data</b> for uplift and feeds ROI to BI.', run: function (a) {
          side(a, 'To-be design', ['One record per promotion.', 'Cost booked when agreed, not when invoiced.', 'Deductions matched to promotions.']);
          st.paint(a, arch + ' side');
        }, wait: 4200 },
        { line: at('plan'), say: 'The plan: <b>discovery, build, a pilot with two key accounts</b>, then roll-out. The pilot proves the process before the system goes wide.', run: function (a) {
          side(a, 'Phases', ['Pilot accounts: one supermarket, one drugstore chain.', 'Go / no-go gate after the pilot.']);
          st.paint(a, phases + ' side');
        }, wait: 4000 },
        { line: at('h3', 'res'), say: 'After a year: accrual error down to <b>±¥' + ACC1 + 'M</b>, open deductions <b>¥' + OPEN1 + 'M</b>, and <b>¥' + SAVE + 'bn</b> moved from losing deals into ones that pay.', run: function (a) {
          side(a, 'Results', ['Error and open deductions down ' + pct(1 - ACC1 / ACC0) + '.', 'The trade budget is the same; it works harder.']);
          st.paint(a, phases + ' ' + res + ' side');
        }, wait: 4400 },
        { line: at('chg'), say: 'The hardest part was <b>people</b>: sales teams entering every deal, and buyers agreeing to settle against promotion IDs.', run: function (a) {
          side(a, 'Change management', ['Training for 60 sales staff.', 'No promotion record, no payment.', 'Sales bonus includes promotion ROI.']);
          st.paint(a, phases + ' ' + res + ' side');
        }, wait: 4200 },
        { line: at('chg'), say: 'Lessons: start with the <b>data and the process</b>, prove it with a pilot, and give the sales team a reason to use it.', run: function (a) {
          side(a, 'Lessons learnt', ['Clean the customer and SKU master first.', 'Agree the baseline method with sales.', 'Show quick wins in month 3.']);
          st.paint(a, arch + ' side');
        }, wait: 4000 },
        { line: at('h4', 'take'), say: 'A TPM project is a <b>change project</b> with a system inside. Get the process and the habits right, and the money follows.', run: function (a) {
          side(a, 'Takeaway', ['Measure every deal.', 'Book cost when agreed.', 'Make adoption part of the job.']);
          st.paint(a, phases + ' ' + res + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'tpm-case': {
        facts: [['Accrual', 'Booking the expected cost of a promotion when it is agreed, before the retailer claims it.'],
          ['Deduction', 'Money a retailer or wholesaler subtracts from a payment to settle a deal.'],
          ['Promotion ID', 'One reference that links plan, cost, deduction and results of one deal.'],
          ['Pilot', 'A limited first use with a few accounts to prove process and benefits before roll-out.'],
          ['Go / no-go gate', 'A formal decision point with agreed criteria.']],
        pitfalls: ['Buying TPM software before agreeing the process and baseline method.',
          'Leaving master data messy, so promotions cannot be matched to customers and SKUs.',
          'Rolling out to all accounts at once without a pilot.',
          'No incentive for the sales team to enter deals.'],
        uses: ['Consulting proposals for consumer goods clients.', 'Finance transformation (gross-to-net control).',
          'Revenue growth management programmes.'],
        interview: [{ q: 'You lead a TPM roll-out. Sales teams keep planning in spreadsheets. What do you do?',
          a: 'Find out why: too many fields, slow screens, or no benefit to them. Simplify the entry, show them their own promotion ROI, agree with finance that only promotions in the system get paid, and add promotion results to sales targets.' }]
      }
    });
  })();

  /* ======================= 3. The buyer meeting and the joint business plan ======================= */
  (function () {
    var st = K.stage('tfmcg-p3-');
    var I = st.I, side = sider(st);
    var nt = K.notes('buyer-jbp', [
      ['h1', '# The Buyer Meeting (商談 shōdan)'],
      ['ctx', 'Sakura Market’s spring shelf review: the buyer decides'],
      ['cat', 'Start with the category, not with your brand'],
      ['', ''],
      ['h2', '# Make the case with data'],
      ['fair', 'Fair share: 30% of sales on 22% of the shelf'],
      ['tail', 'Give back slow SKUs first: −6 facings'],
      ['ask', 'Ask: +16 facings for Karin Chips and Pika'],
      ['', ''],
      ['h3', '# Trade terms'],
      ['fee', 'Buyer asks: ¥1.5M listing fee'],
      ['cond', 'Offer: 5% rebate on sales above plan instead'],
      ['jbp', 'Joint business plan: shared goals, quarterly review'],
      ['', ''],
      ['h4', '# Takeaway'],
      ['take', 'Grow the category, and the buyer grows you']
    ]);
    var at = nt.at;
    var CAT = 1200, OURS = 360;                 /* ¥M a year at Sakura Market */
    var FACE = 200, OURF = 44, DROP = 6, ADD = 16, NEWF = OURF - DROP + ADD;
    var FEE = 1.5, PLAN = 360, TARGET = 390, RATE = 0.05, REB = (TARGET - PLAN) * RATE;
    if (OURS / CAT * 10 !== 3 || OURF / FACE !== 0.22 || NEWF !== 54 || NEWF / FACE !== 0.27 || REB !== FEE) throw new Error('buyer-jbp: data');
    var SW = 500, X0 = 30;
    var w = function (n, of) { return Math.round(SW * n / of); };
    var shelf = function (key, ours, y, label) {
      return I(key + 'a', X0, y, '<b>Hoshino ' + pct(ours / FACE) + '</b>', { w: w(ours, FACE), h: 34, cls: 'tfmcg-seg purple' }) +
        I(key + 'b', X0 + w(ours, FACE), y, '<b>Other makers and PB</b>', { w: SW - w(ours, FACE), h: 34, cls: 'tfmcg-seg gray' }) +
        I(key + 'l', X0, y - 22, label, { w: SW, cls: 'tfmcg-cap' });
    };
    var sales = 'sa sb sl', sh0 = 'fa fb fl', sh1 = 'ga gb gl';
    var SKUS = [['Karin Chips 60 g', 'top seller', 'green'], ['Pika Protein Bar', 'growing fast', 'green'], ['Karin Wasabi', 'below hurdle', 'red'], ['Mugi Crackers', 'below hurdle', 'red'], ['Fuwa Rice Puffs', 'below hurdle', 'red']];
    var skus = range(5).map(function (k) { return 'u' + k; }).join(' ');
    var deal = 'd0 d1';
    S.push({
      level: 'pro', id: 'buyer-jbp', title: 'The Buyer Meeting and the Joint Business Plan', pillar: 'Key accounts', file: 'buyer-jbp.md',
      tag: 'A buyer gives shelf space to whoever helps the <b>whole category</b> grow, with facts and fair terms.',
      code: nt.code,
      html:
        I('ctx', 20, 50, hd('Spring shelf review') + li('Buyer: Ms Ito, snacks, Sakura Market (fictional).') + li('Makers present in turn; the new shelf starts in March.'), { w: 260, cls: 'card blue tfmcg-card' }) +
        I('catc', 300, 50, K.tile('Snack category at Sakura', '¥' + K.n(CAT) + 'M', '−1% on last year'), { w: 250, cls: 'tfmcg-tile red' }) +
        I('sa', X0, 90, '<b>Hoshino ' + pct(OURS / CAT) + '</b>', { w: w(OURS, CAT), h: 34, cls: 'tfmcg-seg purple' }) +
        I('sb', X0 + w(OURS, CAT), 90, '<b>Other makers and PB</b>', { w: SW - w(OURS, CAT), h: 34, cls: 'tfmcg-seg gray' }) +
        I('sl', X0, 68, 'Share of category sales', { w: SW, cls: 'tfmcg-cap' }) +
        shelf('f', OURF, 170, 'Share of shelf today (' + OURF + ' of ' + FACE + ' facings)') +
        shelf('g', NEWF, 250, 'Proposed shelf (' + NEWF + ' of ' + FACE + ' facings)') +
        SKUS.map(function (s, k) { return I('u' + k, 20, 50 + k * 50, '<b>' + s[0] + '</b> · ' + s[1], { w: 260, cls: 'tfmcg-tag ' + s[2] }); }).join('') +
        I('d0', 300, 50, hd('Buyer asks') + row('Listing fee', '¥' + FEE + 'M up front') + li('Paid whatever happens.'), { w: 250, cls: 'card red tfmcg-card' }) +
        I('d1', 300, 170, hd('Hoshino offers') + row('Growth rebate', pct(RATE) + ' above ¥' + PLAN + 'M') + row('At ¥' + TARGET + 'M', '¥' + REB + 'M', 'tfmcg-sum') + li('Paid only if the shelf works.'), { w: 250, cls: 'card green tfmcg-card' }) +
        I('jbp', 20, 50, '', { w: 530, cls: 'card purple tfmcg-card' }) +
        I('side', 572, 50, '', { w: 216, cls: 'card gray tfmcg-side' }) +
        I('moral', 0, 392, '<span>Grow the category, and the buyer grows you</span>', { w: 800, cls: 'moral tfmcg-moral' }),
      steps: [
        { line: at('h1', 'ctx'), say: 'Hoshino’s key-account manager meets <b>Ms Ito</b>, Sakura Market’s snack buyer, for the <b>spring shelf review</b>. She decides which products get space.', run: function (a) {
          side(a, 'The meeting', ['30 minutes, many makers in a day.', 'Bring facts, a clear ask and a plan.']);
          st.paint(a, 'ctx side');
        }, wait: 4000 },
        { line: at('cat'), say: 'Start with <b>her</b> problem: the snack category is <b>¥' + K.n(CAT) + 'M</b> a year and fell 1%. She needs it to grow, whoever’s brand does it.', run: function (a) {
          side(a, 'Category first', ['Use her POS data and panel data.', 'Show where shoppers are going.']);
          st.paint(a, 'ctx catc side');
        }, wait: 4000 },
        { line: at('h2', 'fair'), say: 'Hoshino makes <b>' + pct(OURS / CAT) + '</b> of category sales but has only <b>' + pct(OURF / FACE) + '</b> of the shelf: less than its fair share.', run: function (a) {
          side(a, 'Fair share', ['Sales share vs shelf share.', 'Under-spaced items run out of stock more.']);
          st.paint(a, sales + ' ' + sh0 + ' side');
        }, wait: 4200 },
        { line: at('tail'), say: 'Credibility first: Hoshino offers to <b>drop three of its own slow SKUs</b>, freeing ' + DROP + ' facings.', run: function (a) {
          side(a, 'Give before you ask', ['Slow SKUs waste shelf and stock.', 'The buyer sees you think about her shelf.']);
          st.paint(a, skus + ' side');
          a.flash(st.ids('u2 u3 u4'));
        }, wait: 4000 },
        { line: at('ask'), say: 'The ask: <b>+' + ADD + ' facings</b> for Karin Chips and Pika. Hoshino’s shelf goes from ' + OURF + ' to <b>' + NEWF + '</b> facings (' + pct(NEWF / FACE) + ').', run: function (a) {
          side(a, 'The ask', [row('Today', OURF) + row('Drop', '−' + DROP) + row('Add', '+' + ADD) + row('New', NEWF, 'tfmcg-sum'), 'Still below its 30% sales share.']);
          st.paint(a, sales + ' ' + sh0 + ' ' + sh1 + ' side');
        }, wait: 4200 },
        { line: at('h3', 'fee'), say: 'Ms Ito agrees in principle but asks for a <b>¥' + FEE + 'M listing fee</b>, paid up front.', run: function (a) {
          side(a, 'Her side', ['A fee is certain money.', 'New items are a risk for her shelf.']);
          st.paint(a, 'd0 side');
        }, wait: 3800 },
        { line: at('cond'), say: 'Hoshino offers a <b>' + pct(RATE) + ' growth rebate</b> on sales above ¥' + PLAN + 'M. At ¥' + TARGET + 'M that pays <b>¥' + REB + 'M</b>: the same money, but only if the shelf works.', run: function (a) {
          side(a, 'Pay for results', ['Both sides win only if shoppers buy.', 'Terms must be written and fair to all.']);
          st.paint(a, deal + ' side');
          a.flash(st.id('d1'));
        }, wait: 4400 },
        { line: at('jbp'), say: 'They sign a <b>joint business plan</b>: shared goals, actions by each side and a quarterly review with POS data.', run: function (a) {
          st.text(a, 'jbp', hd('Joint business plan: Sakura × Hoshino, snacks') +
            row('Goal', 'category +2%, Hoshino sales ¥' + TARGET + 'M') + row('Shelf', NEWF + ' facings from March') + row('Promotions', '6 events, display-led') +
            row('Service', 'OTIF 98%, on-shelf availability 97%') + row('Data', 'weekly POS shared') + row('Review', 'every quarter', 'tfmcg-sum'));
          side(a, 'JBP', ['Goals for both sides.', 'Numbers both can check.', 'Reviewed, not filed away.']);
          st.paint(a, 'jbp side');
        }, wait: 4400 },
        { line: at('h4', 'take'), say: 'Buyers reward makers who <b>grow the category</b>. Come with her data, give before you ask, and tie money to results.', run: function (a) {
          side(a, 'Takeaway', ['Category first.', 'Fair share with facts.', 'Pay for performance.']);
          st.paint(a, sales + ' ' + sh0 + ' ' + sh1 + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'buyer-jbp': {
        facts: [['Buyer (バイヤー)', 'The retailer’s category manager who chooses products, shelf space and terms.'],
          ['Facing', 'One product front visible on the shelf; shelf space is counted in facings.'],
          ['Fair share', 'Comparing a maker’s share of shelf with its share of category sales.'],
          ['Listing fee', 'A payment to put a new product on the shelf.'],
          ['Joint business plan (JBP)', 'An agreed plan between maker and retailer with shared goals, actions and reviews.']],
        pitfalls: ['Opening with your brand’s news instead of the buyer’s category.',
          'Asking for space without offering to remove slow items.',
          'Agreeing to fixed fees with no link to results.',
          'Signing a JBP and never reviewing it.'],
        uses: ['Spring and autumn shelf reviews with retail chains.', 'Annual terms negotiations.',
          'Category captain work: advising a retailer on the whole category.'],
        interview: [{ q: 'The buyer asks for a bigger listing fee. How do you respond?',
          a: 'Understand what risk the fee covers, then offer terms tied to results, such as a growth rebate or a display-led promotion, backed by category data. Keep terms written, legal and consistent across retailers.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
