/* Fashion & Apparel track: Real world lessons (level 'pro'): a client project, the Japan market, a season trade-off.
 * 1. Client project: RFID in 120 stores  2. Japan: department stores and shōka shiire
 * 3. End-of-season review: the warm autumn.
 * Uses the stage kit window.TFASHION from core.js (paint() shows exactly the listed keys, so every step
 * paints its full end state). Notes lines are found by fixed keys with at(). Every number on stage comes from
 * the fixed data below, with checks that throw if it drifts. Every class and id starts with tfashion-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFASHION;
  var yen = K.yen, ym = K.ym, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp, F = K.fmt;
  var S = [];
  var sideOf = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Client project: RFID in 120 stores ======================= */
  (function () {
    var st = K.stage('tfashion-r1-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('rfid-project', [
      ['h1', '# Client: Sora Basics Japan (fictional SPA)'],
      ['brief', '120 stores · stock records wrong · online orders fail'],
      ['', ''],
      ['h2', '# Diagnose, then pilot'],
      ['cause', 'System says 5, shelf has 2: stock accuracy 72%'],
      ['how', 'RFID: a tag per item, read in bulk, no line of sight'],
      ['pilot', 'Pilot: 5 stores with RFID vs 5 without, 8 weeks'],
      ['res', 'Accuracy 98% · count 1 staff-day · sales +1.5%'],
      ['', ''],
      ['h3', '# Business case and rollout'],
      ['cost', 'Readers ¥180M once · tags ¥60M a year'],
      ['ben', 'Margin from sales + labour saved: ¥369M a year'],
      ['roll', 'Rollout: suppliers tag at source, systems read tags, staff trained'],
      ['', ''],
      ['take', '→ Prove it small, then scale with suppliers on board']
    ]);
    var at = nt.at;
    var STORES = 120, PER_STORE = 250e6, SALES = STORES * PER_STORE;
    var ACC0 = 0.72, ACC1 = 0.98, FAIL = 0.09, UPLIFT = 0.015, GM = 0.5;
    var COUNT0 = 2 * 8, COUNT1 = 1, COUNTS = 4, DAY = 20000;
    var HW = STORES * 1.5e6, TAG = 10, ITEMS = 6e6, TAGS = TAG * ITEMS;
    var B_SALES = SALES * UPLIFT * GM, B_LAB = (COUNT0 - COUNT1) * COUNTS * STORES * DAY;
    var BEN = B_SALES + B_LAB, NET = BEN - TAGS, PAYBACK = Math.round(HW / NET * 12);
    if (SALES !== 30e9 || HW !== 180e6 || TAGS !== 60e6 || B_SALES !== 225e6 || B_LAB !== 144e6 || BEN !== 369e6 || NET !== 309e6 || PAYBACK !== 7) throw new Error('rfid-project: data');
    var M = function (v) { return ym(v, 0); };
    var html =
      I('b0', 30, 70, K.tile('Stores', n(STORES), F('sales {0}', '¥' + SALES / 1e9 + 'B')), { w: 170, cls: 'tfashion-tile blue' }) +
      I('b1', 215, 70, K.tile('Stock accuracy', pct(ACC0), 'records match the shelf'), { w: 170, cls: 'tfashion-tile red' }) +
      I('b2', 400, 70, K.tile('Online orders failed', pct(FAIL), 'item not found in store'), { w: 170, cls: 'tfashion-tile red' }) +
      I('b3', 30, 170, K.tile('Stock count', F('{0} staff-days', COUNT0), '8 staff × 2 days, per store'), { w: 260, cls: 'tfashion-tile amber' }) +
      /* system vs shelf */
      I('sy', 30, 70, K.node('System record', 'SKU KN2041-09-M: 5'), { w: 200, h: 60, cls: 'tfashion-node blue' }) +
      I('sh', 330, 70, K.node('On the shelf', '2 found'), { w: 200, h: 60, cls: 'tfashion-node red' }) +
      I('gap0', 30, 160, li('<b>1</b> left in the stockroom'), { w: 250, cls: 'card gray tfashion-card' }) +
      I('gap1', 30, 214, li('<b>1</b> scanned as the wrong size'), { w: 250, cls: 'card gray tfashion-card' }) +
      I('gap2', 30, 268, li('<b>1</b> stolen, never recorded'), { w: 250, cls: 'card gray tfashion-card' }) +
      I('gapr', 300, 180, li('The system thinks the item can be sold online. A store picker cannot find it, so the order <b>fails</b>.', 'tfashion-bad'), { w: 270, cls: 'card red tfashion-card' }) +
      LL.svg(st.W('sw', 'M 230 100 L 326 100', { cls: 'dashed' })) +
      /* how rfid works */
      I('h0', 30, 80, K.node('Tag at the factory', 'source tagging, unique serial'), { w: 160, h: 64, cls: 'tfashion-node purple' }) +
      I('h1', 215, 80, K.node('Handheld reader', 'reads a whole rail at once'), { w: 160, h: 64, cls: 'tfashion-node blue' }) +
      I('h2', 400, 80, K.node('Stock record', 'updated by the scan'), { w: 160, h: 64, cls: 'tfashion-node green' }) +
      LL.svg(st.W('hw0', 'M 190 112 L 211 112') + st.W('hw1', 'M 375 112 L 396 112')) +
      I('hnote', 30, 180, li('A barcode is read one item at a time and must be seen. RFID tags answer by radio, through boxes and folded piles.'), { w: 530, cls: 'card gray tfashion-card' }) +
      /* pilot */
      I('p0', 30, 70, K.node('5 test stores', 'RFID counts every week'), { w: 250, h: 56, cls: 'tfashion-node green' }) +
      I('p1', 310, 70, K.node('5 control stores', 'similar size and city, no RFID'), { w: 250, h: 56, cls: 'tfashion-node gray' }) +
      I('pr0', 30, 160, K.tile('Stock accuracy', pct(ACC0) + ' → ' + pct(ACC1)), { w: 170, cls: 'tfashion-tile green' }) +
      I('pr1', 215, 160, K.tile('Stock count', F('{0} → {1} staff-day', COUNT0, COUNT1)), { w: 170, cls: 'tfashion-tile green' }) +
      I('pr2', 400, 160, K.tile('Sales vs control', '+' + pct(UPLIFT, 1), '8 weeks'), { w: 170, cls: 'tfashion-tile green' }) +
      /* business case */
      I('c0', 30, 70, K.tile('Readers and set-up', M(HW), F('{0} stores × {1}', STORES, ym(1.5e6, 1))), { w: 250, cls: 'tfashion-tile red' }) +
      I('c1', 310, 70, K.tile('Tags per year', M(TAGS), F('{0} items × {1}', n(ITEMS), yen(TAG))), { w: 250, cls: 'tfashion-tile red' }) +
      I('c2', 30, 170, K.tile('Margin from extra sales', M(B_SALES), F('{0} × {1} × {2} margin', '¥' + SALES / 1e9 + 'B', pct(UPLIFT, 1), pct(GM))), { w: 250, cls: 'tfashion-tile green' }) +
      I('c3', 310, 170, K.tile('Labour saved per year', M(B_LAB), F('{0} staff-days × {1} counts × {2} stores', COUNT0 - COUNT1, COUNTS, STORES)), { w: 250, cls: 'tfashion-tile green' }) +
      I('c4', 30, 270, K.tile('Net benefit per year', M(NET), F('{0} − {1} tags', M(BEN), M(TAGS))), { w: 250, cls: 'tfashion-tile purple' }) +
      I('c5', 310, 270, K.tile('Payback', F('{0} months', PAYBACK), F('{0} ÷ {1} a year', M(HW), M(NET))), { w: 250, cls: 'tfashion-tile purple' }) +
      /* rollout */
      I('ro', 16, 60, '<table class="tfashion-tbl tfashion-law"><tr><th>Workstream</th><th>Risk</th><th>Response</th></tr>' +
        '<tr><td>Suppliers</td><td>Tags missing or on the wrong item</td><td>Tag at the factory; check a sample of cartons on arrival</td></tr>' +
        '<tr><td>Systems</td><td>WMS and POS do not use the tag serial</td><td>Add serials to receiving, counting and checkout</td></tr>' +
        '<tr><td>Stores</td><td>Counts done badly or not at all</td><td>Short training; weekly count shown on the store dashboard</td></tr>' +
        '<tr><td>Customers</td><td>Worry about being tracked</td><td>Tag on the price ticket, removed at purchase; clear notice</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
      I('jpn', 16, 300, li('In Japan, some large apparel chains already use RFID tags for <b>self-checkout</b>: drop the basket in a box and every item is read at once.'), { w: 568, cls: 'card green tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>Prove it small, then scale with suppliers on board</span>', { w: 800, cls: 'moral tfashion-moral' });
    S.push({
      level: 'pro', id: 'rfid-project', title: 'Client Project: RFID in 120 Stores', pillar: 'Project', file: 'rfid-project.md',
      tag: F('A fictional SPA fixes wrong stock records with RFID: a pilot first, then a business case that pays back in <b>{0} months</b>.', PAYBACK),
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'brief'), say: F('Your client runs <b>{0} stores</b>. Store teams and online customers both complain: items the system shows are not on the shelf.', STORES), run: function (a) {
          side(a, 'The brief', ['Fix online order failures.', 'Cut stock-count time.', 'Budget decision in 3 months.']);
          st.paint(a, 'b0 b1 b2 b3 side');
        }, wait: 3800 },
        { line: at('h2', 'cause'), say: 'First, diagnose. In a sample count, the system says <b>5</b> but the shelf has <b>2</b>. Records match reality for only 72% of SKUs.', run: function (a) {
          side(a, 'Diagnosis', ['Count a sample of SKUs by hand.', 'Compare with the system.']);
          st.paint(a, 'sy sh sw side');
        }, wait: 4000 },
        { line: at('cause'), say: 'The gap has ordinary causes: stock in the back room, <b>wrong size scanned</b> at the till, and theft that is never recorded.', run: function (a) {
          side(a, 'Why records drift', ['Small errors add up every day.', 'Counts happen only twice a year.']);
          st.paint(a, 'sy sh sw gap0 gap1 gap2 gapr side');
        }, wait: 4200 },
        { line: at('how'), say: '<b>RFID</b> puts a tag with a unique serial on every item. A handheld reader counts a whole rail in seconds, without seeing each tag.', run: function (a) {
          side(a, 'RFID in one line', ['Tag per item, not per SKU.', 'Count often, so records stay right.']);
          st.paint(a, 'h0 h1 h2 hw0 hw1 hnote side');
        }, wait: 4200 },
        { line: at('pilot'), say: 'Do not buy for 120 stores on a vendor’s promise. Run a <b>pilot</b>: 5 stores with RFID, 5 similar stores without, for 8 weeks.', run: function (a) {
          side(a, 'Pilot design', ['Control stores show what would have happened anyway.', 'Agree the measures before you start.']);
          st.paint(a, 'p0 p1 side');
        }, wait: 4000 },
        { line: at('res'), say: F('Results: stock accuracy <b>{0}</b>, the count falls from {1} staff-days to {2}, and sales grow <b>{3}</b> more than in control stores.', pct(ACC1), COUNT0, COUNT1, pct(UPLIFT, 1)), run: function (a) {
          side(a, 'Pilot results', ['More items found means more items sold.', 'Weekly counts keep accuracy high.']);
          st.paint(a, 'p0 p1 pr0 pr1 pr2 side');
          a.flash(st.ids('pr0 pr1 pr2'));
        }, wait: 4200 },
        { line: at('h3', 'cost', 'ben'), say: F('The business case: readers cost <b>{0}</b> once and tags {1} a year; extra margin and saved labour bring <b>{2}</b> a year.', M(HW), M(TAGS), M(BEN)), run: function (a) {
          side(a, 'Costs and benefits', ['Use the pilot’s numbers, not the vendor’s.', 'Count the yearly tag cost.']);
          st.paint(a, 'c0 c1 c2 c3 side');
        }, wait: 4400 },
        { line: at('ben'), say: F('Net benefit {0} a year, so the readers pay back in about <b>{1} months</b>. The board approves the rollout.', M(NET), PAYBACK), run: function (a) {
          side(a, 'Decision', ['Payback under a year.', 'Risk: benefits depend on stores counting weekly.']);
          st.paint(a, 'c0 c1 c2 c3 c4 c5 side');
          a.flash(st.id('c5'));
        }, wait: 4000 },
        { line: at('roll'), say: 'Rollout is mostly people work: <b>suppliers</b> must tag at source, systems must use the serials, and stores must keep counting.', run: function (a) {
          st.paint(a, 'ro jpn');
        }, wait: 4800 },
        { line: at('take'), say: 'The pattern fits most retail tech projects: <b>diagnose</b>, prove it in a <b>controlled pilot</b>, then scale with the people who must change.', run: function (a) {
          side(a, 'Takeaway', ['Diagnose with a real count.', 'Pilot with control stores.', 'Plan the supplier work early.']);
          st.paint(a, 'c0 c1 c2 c3 c4 c5 side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'rfid-project': {
        facts: [['RFID', 'Radio-frequency identification: tags answer a reader by radio, so many can be read at once.'],
          ['Source tagging', 'Attaching the tag at the factory, so every item arrives already tagged.'],
          ['Stock (inventory) accuracy', 'Share of SKUs whose system quantity matches a physical count.'],
          ['Control group', 'Similar stores without the change, used to separate its effect from the season.'],
          ['Payback period', 'One-off cost ÷ yearly net benefit: how long until the investment is earned back.']],
        pitfalls: ['Judging the pilot by before-and-after numbers with no control stores.',
          'Leaving the yearly tag cost out of the business case.',
          'Starting the rollout before suppliers can tag reliably at source.'],
        uses: ['Store operations and omnichannel projects.', 'Business cases for store technology.',
          'Planning a pilot that a board will trust.'],
        interview: [{ q: 'An RFID pilot shows +1.5% sales. How do you know it was RFID and not the season?',
          a: 'Compare against control stores of similar size and location over the same weeks. If test stores grew 1.5 points more than controls, the season affects both equally and the difference can be credited to RFID.' }]
      }
    });
  })();

  /* ======================= 2. Japan: department stores and shōka shiire ======================= */
  (function () {
    var st = K.stage('tfashion-r2-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('shoka-shiire', [
      ['h1', '# A department store floor in Tokyo'],
      ['floor', 'Brand counters, often staffed by the brand'],
      ['', ''],
      ['h2', '# Three trade terms'],
      ['kai', '買取 kaitori: the store buys and owns the stock'],
      ['ita', '委託 itaku: consignment, the brand owns stock until sold'],
      ['sho', '消化仕入 shōka shiire: the store buys at the moment of sale'],
      ['', ''],
      ['h3', '# Ren Brand counter (fictional), one month'],
      ['flow', 'Store keeps a rate (歩率 buritsu) of 30% of sales'],
      ['pl', 'Sales ¥10M → brand gets ¥7M → pays goods, staff, logistics'],
      ['risk', 'Brand carries the stock risk and the staff cost'],
      ['data', 'Daily sales from the store; month-end close (締め日)'],
      ['', ''],
      ['take', '→ Whoever holds the stock risk must own the data']
    ]);
    var at = nt.at;
    var SALE = 30000, RATE = 0.3, KEEP = SALE * RATE, PAY = SALE - KEEP;
    var MS = 10e6, MSTORE = MS * RATE, MBRAND = MS - MSTORE;
    var LINES = [['Cost of goods', 3e6], ['Counter staff', 1.2e6], ['Logistics and other', 0.5e6]];
    var CONTRIB = MBRAND - sum(LINES.map(function (l) { return l[1]; }));
    if (KEEP !== 9000 || PAY !== 21000 || MSTORE !== 3e6 || MBRAND !== 7e6 || CONTRIB !== 2.3e6) throw new Error('shoka-shiire: data');
    /* waterfall */
    var WX = 40, WD = 100, WW = 70, WB = 330, WS = 0.000022;
    var STEPS = [['Counter sales', MS, 0, 'blue'], ['Store’s rate', -MSTORE, 0, 'gray'], ['Cost of goods', -LINES[0][1], 0, 'red'],
      ['Counter staff', -LINES[1][1], 0, 'amber'], ['Logistics', -LINES[2][1], 0, 'amber'], ['Brand keeps', CONTRIB, 1, 'green']];
    var lvl = 0, WF = STEPS.map(function (s) {
      var top, bot;
      if (s[2]) { top = s[1]; bot = 0; } else if (s[1] > 0) { bot = lvl; top = lvl + s[1]; lvl = top; } else { top = lvl; bot = lvl + s[1]; lvl = bot; }
      return { top: top, bot: bot };
    });
    if (Math.round(lvl) !== CONTRIB) throw new Error('shoka-shiire: waterfall');
    var wy = function (v) { return Math.round(WB - v * WS); };
    var wf = range(6).map(function (k) { return 'wf' + k + ' wv' + k + ' wl' + k; }).join(' ') + ' wax';
    var terms = [['kai', '買取', 'kaitori', 'Outright purchase', 'Store', 'Store', 'High'],
      ['ita', '委託', 'itaku', 'Consignment', 'Brand', 'Brand or store', 'Medium'],
      ['sho', '消化仕入', 'shōka shiire', 'Sale-based buying', 'Brand', 'Brand', 'Low to medium']];
    var row = function (k) {
      var t = terms[k];
      return '<tr class="tfashion-tr' + k + '"><td>' + jp(t[1], t[2]) + '<br><small>' + t[3] + '</small></td><td>' + t[4] + '</td><td>' + t[5] + '</td><td>' + t[6] + '</td></tr>';
    };
    var tbl = function (a, nrows) {
      st.text(a, 'tbl', '<table class="tfashion-tbl tfashion-terms"><tr><th>Term</th><th>Owns unsold stock</th><th>Staffs the counter</th><th>Store’s risk</th></tr>' +
        range(nrows).map(row).join('') + '</table>');
    };
    var html =
      /* the floor */
      I('fl', 30, 70, '', { w: 540, h: 210, cls: 'tfashion-floor' }) +
      I('fl0', 54, 100, K.node('Ren Brand', 'brand staff'), { w: 150, h: 64, cls: 'tfashion-node purple' }) +
      I('fl1', 225, 100, K.node('Brand B', 'brand staff'), { w: 150, h: 64, cls: 'tfashion-node blue' }) +
      I('fl2', 396, 100, K.node('Brand C', 'store staff'), { w: 150, h: 64, cls: 'tfashion-node gray' }) +
      I('fl3', 140, 196, K.node('Store till (POS)', 'every sale is rung up by the store'), { w: 320, h: 56, cls: 'tfashion-node green' }) +
      I('flcap', 30, 40, jp('百貨店', 'hyakkaten', 'department store'), { w: 540, cls: 'tfashion-cap' }) +
      I('tbl', 16, 60, '', { w: 568, cls: 'card gray tfashion-card' }) +
      /* money flow */
      I('m0', 30, 90, K.node('Customer', F('pays {0}', yen(SALE))), { w: 150, h: 60, cls: 'tfashion-node blue' }) +
      I('m1', 225, 90, K.node('Department store', F('keeps {0} ({1})', yen(KEEP), pct(RATE))), { w: 150, h: 60, cls: 'tfashion-node gray' }) +
      I('m2', 420, 90, K.node('Ren Brand', F('receives {0}', yen(PAY))), { w: 150, h: 60, cls: 'tfashion-node purple' }) +
      LL.svg(st.W('mw0', 'M 180 120 L 221 120') + st.W('mw1', 'M 375 120 L 416 120')) +
      I('mnote', 30, 180, li('The sale and the stock transfer happen in the <b>same moment</b>: until the customer pays, the coat belongs to the brand, even on the store’s floor. The store pays the brand after the monthly close.'), { w: 540, cls: 'card gray tfashion-card' }) +
      /* waterfall */
      I('wax', WX - 12, WB, '', { w: 6 * WD, h: 2, cls: 'tfashion-axis' }) +
      STEPS.map(function (s, k) {
        var w = WF[k], top = wy(w.top), h = Math.max(2, wy(w.bot) - wy(w.top));
        return I('wf' + k, WX + k * WD, top, '', { w: WW, h: h, cls: 'tfashion-col ' + s[3] }) +
          I('wv' + k, WX + k * WD - 15, top - 20, (s[1] < 0 ? '−' : '') + ym(Math.abs(s[1]), 1), { w: WW + 30, cls: 'tfashion-val' }) +
          I('wl' + k, WX + k * WD - 15, WB + 6, s[0], { w: WW + 30, cls: 'tfashion-xl' });
      }).join('') +
      I('wcap', 24, 34, 'Ren Brand counter, one month (fictional)', { w: 540, cls: 'tfashion-cap' }) +
      /* risk */
      I('rk', 16, 60, '<table class="tfashion-tbl tfashion-terms"><tr><th></th><th>買取 kaitori</th><th>消化仕入 shōka shiire</th></tr>' +
        '<tr><td>Store’s margin</td><td>higher</td><td>lower (the rate)</td></tr>' +
        '<tr><td>Unsold stock</td><td>store</td><td>brand</td></tr>' +
        '<tr><td>Counter staff</td><td>store</td><td>usually brand</td></tr>' +
        '<tr><td>Who decides the range</td><td>store buyer</td><td>brand</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
      /* data */
      I('d0', 30, 80, K.node('Store POS', 'records the sale'), { w: 150, h: 60, cls: 'tfashion-node green' }) +
      I('d1', 225, 80, K.node('Daily sales file', 'by counter and item'), { w: 150, h: 60, cls: 'tfashion-node gray' }) +
      I('d2', 420, 80, K.node('Brand ERP', 'stock, sales, invoices'), { w: 150, h: 60, cls: 'tfashion-node purple' }) +
      LL.svg(st.W('dw0', 'M 180 110 L 221 110') + st.W('dw1', 'M 375 110 L 416 110')) +
      I('dnote', 30, 170, li(F('At the month-end close ({0}), the brand matches its own sales and stock to the store’s statement. Gaps mean lost items or missed sales.', jp('締め日', 'shimebi'))) +
        li('In big cities, <b>tax-free sales</b> to overseas visitors are an important part of department-store sales.'), { w: 540, cls: 'card gray tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>Whoever holds the stock risk must own the data</span>', { w: 800, cls: 'moral tfashion-moral' });
    S.push({
      level: 'pro', id: 'shoka-shiire', title: 'Japan: Department Stores and Shōka Shiire', pillar: 'Japan', file: 'shoka-shiire.md',
      tag: 'In a Japanese department store the coat often belongs to the <b>brand</b> until the moment it is sold: that is shōka shiire.',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'floor'), say: F('Walk a Japanese <b>department store</b> ({0}): each brand has its own counter, and many counter staff work for the brand, not the store.', jp('百貨店', 'hyakkaten')), run: function (a) {
          side(a, 'The floor', ['The store owns the building and the till.', 'Brands run the counters.']);
          st.paint(a, 'fl fl0 fl1 fl2 fl3 flcap side');
        }, wait: 4000 },
        { line: at('h2', 'kai'), say: F('<b>{0}</b>: outright purchase. The store buys the stock, owns it, and carries the markdown risk.', jp('買取', 'kaitori')), run: function (a) {
          side(a, 'Outright purchase', ['Like most retail outside Japan.', 'Store takes the risk and more margin.']);
          tbl(a, 1);
          st.paint(a, 'tbl side');
        }, wait: 3800 },
        { line: at('ita'), say: F('<b>{0}</b>: consignment. The brand keeps ownership until the item sells and takes back what does not.', jp('委託', 'itaku')), run: function (a) {
          side(a, 'Consignment', ['Goods can be returned to the brand.', 'Ownership never passes for unsold items.']);
          tbl(a, 2);
          st.paint(a, 'tbl side');
        }, wait: 3800 },
        { line: at('sho'), say: F('<b>{0}</b>: the store records its purchase at the moment the customer buys. Until then the stock is the brand’s.', jp('消化仕入', 'shōka shiire')), run: function (a) {
          side(a, 'Sale-based buying', ['Very common for apparel in department stores.', 'The store’s risk is small.']);
          tbl(a, 3);
          st.paint(a, 'tbl side');
        }, wait: 4000 },
        { line: at('h3', 'flow'), say: F('A customer pays <b>{0}</b> at the store till. The store keeps its rate ({3}) of {1} and owes the brand <b>{2}</b>.', yen(SALE), pct(RATE), yen(PAY), jp('歩率', 'buritsu')), run: function (a) {
          side(a, 'Money flow', ['The store collects the cash.', 'The brand is paid after the close.']);
          st.paint(a, 'm0 m1 m2 mw0 mw1 mnote side');
          a.send(st.id('m0'), st.id('m1'), '¥');
        }, wait: 4200 },
        { line: at('pl'), say: F('Over a month: counter sales {0}, the store keeps {1}, and after goods, staff and logistics the brand keeps <b>{2}</b>.', ym(MS, 0), ym(MSTORE, 0), ym(CONTRIB, 1)), run: function (a) {
          side(a, 'Counter P&L', ['The brand pays its own counter staff.', 'Unsold stock is not in this month’s cost.']);
          st.paint(a, wf + ' wcap side');
        }, wait: 4400 },
        { line: at('risk'), say: 'So the <b>brand</b> carries the unsold stock and the staff cost, while the store gets a steady rate with little risk.', run: function (a) {
          side(a, 'Who carries the risk', ['Store: low risk, lower margin.', 'Brand: control of the counter, and the risk.']);
          st.paint(a, 'rk side');
        }, wait: 4200 },
        { line: at('data'), say: 'Because the store rings up the sale, the brand depends on <b>daily sales files</b> from each store and checks them at the monthly close.', run: function (a) {
          side(a, 'Systems', ['One file format per store group.', 'Matching sales, stock and invoices.']);
          st.paint(a, 'd0 d1 d2 dw0 dw1 dnote side');
          a.send(st.id('d0'), st.id('d2'), '¥');
        }, wait: 4400 },
        { line: at('data'), say: 'A typical IT project for a brand: load every store’s sales file each night, so counter stock and <b>chase decisions</b> are right before the close.', run: function (a) {
          side(a, 'Project idea', ['Nightly import, not month-end.', 'Stock by counter, by SKU.']);
          st.paint(a, 'd0 d1 d2 dw0 dw1 dnote side');
        }, wait: 4000 },
        { line: at('take'), say: 'Under shōka shiire, the brand owns the stock risk, so it must also own <b>the data</b>: sales, stock and staff at every counter.', run: function (a) {
          side(a, 'Takeaway', ['Learn the trade term first.', 'It decides who needs which data.']);
          tbl(a, 3);
          st.paint(a, 'tbl side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'shoka-shiire': {
        facts: [['買取 kaitori', 'Outright purchase: the retailer buys and owns the stock.'],
          ['委託 itaku', 'Consignment: the supplier owns the goods until they sell and takes back the rest.'],
          ['消化仕入 shōka shiire', 'Sale-based buying: the store’s purchase is recorded at the moment the customer buys.'],
          ['歩率 buritsu', 'The rate (share of sales) the store keeps under sale-based terms or a tenant contract.'],
          ['締め日 shimebi', 'The closing day of a billing period, when sales and invoices are matched.']],
        pitfalls: ['Treating counter stock as the store’s stock in the brand’s reports.',
          'Waiting for the monthly statement to learn what sold, so chases come too late.',
          'Comparing margins across channels without the counter staff cost the brand pays.'],
        uses: ['Projects for brands that sell through Japanese department stores.', 'Designing sales-file imports and month-end reconciliation.',
          'Explaining Japanese retail terms to overseas head offices.'],
        interview: [{ q: 'Under shōka shiire, who owns a coat hanging at a brand counter in a department store?',
          a: 'The brand. The store records its purchase only at the moment a customer buys the coat, so unsold stock, and its markdown risk, stays with the brand.' }]
      }
    });
  })();

  /* ======================= 3. End-of-season review: the warm autumn ======================= */
  (function () {
    var st = K.stage('tfashion-r3-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('season-review', [
      ['h1', '# Kumo Apparel coats, AW 2026 (fictional)'],
      ['res', 'Bought 10,000 · planned to sell 7,000 · sold 4,500'],
      ['why', 'Warm October–November · 90% bought up front · heavy coats 70%'],
      ['', ''],
      ['h2', '# 5,500 coats left: two groups'],
      ['grp', 'Classic navy and black 2,000 · fashion colours 3,500'],
      ['oa', 'A: 50% off now, jobber for the rest'],
      ['ob', 'B: store until AW 2027 (¥1,000 a coat), sell then'],
      ['dec', 'Decide per group by future cash'],
      ['', ''],
      ['h3', '# Fix the process'],
      ['jp', 'New Year sale and 福袋 lucky bags clear fashion colours'],
      ['next', 'Next season: 30% budget held back, lighter outerwear, chase'],
      ['', ''],
      ['take', '→ Clear by group, then fix how the buy is made']
    ]);
    var at = nt.at;
    var BUY = 10000, MON = ['Sep', 'Oct', 'Nov', 'Dec'];
    var PLAN = [1000, 2000, 2500, 1500], ACT = [900, 1100, 1200, 1300];
    var PS = sum(PLAN), AS = sum(ACT), LEFT = BUY - AS;
    var TICKET = 24000, HALF = TICKET / 2, JOB = 3000, HOLD = 1000;
    /* groups: [name, units, A: share sold at half, B: shares next year [full, half, jobber]] */
    var G = [['Classic navy and black', 2000, 0.7, [0.6, 0.4, 0]], ['Fashion colours', 3500, 0.7, [0.1, 0.4, 0.5]]];
    var optA = function (g) { var s = Math.round(g[1] * g[2]); return s * HALF + (g[1] - s) * JOB; };
    var optB = function (g) { var u = g[1], b = g[3]; return Math.round(u * b[0]) * TICKET + Math.round(u * b[1]) * HALF + Math.round(u * b[2]) * JOB - u * HOLD; };
    var VA = G.map(optA), VB = G.map(optB);
    var ALL_A = sum(VA), ALL_B = sum(VB), MIX = VB[0] + VA[1];
    if (PS !== 7000 || AS !== 4500 || LEFT !== 5500 || G[0][1] + G[1][1] !== LEFT || VA[0] !== 18.6e6 || VA[1] !== 32.55e6 ||
      VB[0] !== 36.4e6 || VB[1] !== 26.95e6 || ALL_A !== 51.15e6 || ALL_B !== 63.35e6 || MIX !== 68.95e6) throw new Error('season-review: data');
    var X0 = 60, DX = 120, BW = 40, BASE = 300, SCL = 0.07;
    var hy = function (v) { return Math.round(v * SCL); };
    var chart = 'axis cap lgp lga ' + range(4).map(function (k) { return 'pb' + k + ' ab' + k + ' ml' + k; }).join(' ');
    var M2 = function (v) { return ym(v, 2); };
    var cell = function (v, best) { return '<td class="' + (best ? 'tfashion-best' : '') + '">' + M2(v) + '</td>'; };
    var html =
      I('axis', X0 - 16, BASE, '', { w: 4 * DX, h: 2, cls: 'tfashion-axis' }) +
      I('cap', 24, 30, 'Coats sold per month: plan vs actual', { w: 540, cls: 'tfashion-cap' }) +
      I('lgp', 300, 60, '■ plan', { w: 110, cls: 'tfashion-flag gray' }) +
      I('lga', 420, 60, '■ actual', { w: 110, cls: 'tfashion-flag red' }) +
      MON.map(function (m, k) {
        return I('pb' + k, X0 + k * DX, BASE - hy(PLAN[k]), '<span>' + n(PLAN[k]) + '</span>', { w: BW, h: hy(PLAN[k]), cls: 'tfashion-col tfashion-vbar gray' }) +
          I('ab' + k, X0 + k * DX + BW + 4, BASE - hy(ACT[k]), '<span>' + n(ACT[k]) + '</span>', { w: BW, h: hy(ACT[k]), cls: 'tfashion-col tfashion-vbar red' }) +
          I('ml' + k, X0 + k * DX, BASE + 6, m, { w: 2 * BW + 4, cls: 'tfashion-xl' });
      }).join('') +
      I('t0', 600, 236, K.tile('Planned sell-through', pct(PS / BUY), F('{0} of {1}', n(PS), n(BUY))), { w: 188, cls: 'tfashion-tile gray' }) +
      I('t1', 600, 310, K.tile('Actual sell-through', pct(AS / BUY), F('{0} coats left', n(LEFT))), { w: 188, cls: 'tfashion-tile red' }) +
      I('rc0', 30, 70, li('<b>Weather:</b> October and November were warm, so customers waited to buy coats.'), { w: 540, cls: 'card amber tfashion-card' }) +
      I('rc1', 30, 150, li('<b>Buying:</b> 90% of the budget was spent at the March buy, leaving almost nothing to react.'), { w: 540, cls: 'card red tfashion-card' }) +
      I('rc2', 30, 230, li('<b>Range:</b> heavy wool coats were 70% of the mix; lighter jackets sold out early.'), { w: 540, cls: 'card red tfashion-card' }) +
      I('g0', 30, 80, K.tile('Classic navy and black', n(G[0][1]), 'still in style next year'), { w: 260, cls: 'tfashion-tile blue' }) +
      I('g1', 310, 80, K.tile('Fashion colours', n(G[1][1]), 'this season’s trend colours'), { w: 260, cls: 'tfashion-tile purple' }) +
      I('ga', 30, 186, li(F('<b>A · markdown now:</b> 50% off ({0}) sells 70%; a jobber buys the rest at {1}.', yen(HALF), yen(JOB))), { w: 540, cls: 'card amber tfashion-card' }) +
      I('gb', 30, 186, li(F('<b>B · carry over:</b> store until AW 2027 at {0} a coat. Classics sell 60% at full price, 40% at half. Fashion colours sell only 10% at full, 40% at half, 50% to a jobber.', yen(HOLD))), { w: 540, cls: 'card blue tfashion-card' }) +
      I('tbl', 16, 60, '', { w: 568, cls: 'card gray tfashion-card' }) +
      I('mix', 16, 250, '', { w: 568, cls: 'card green tfashion-card' }) +
      I('jp', 30, 80, li(F('In Japan, winter sales and {0} start around New Year. Many brands sell {1}: sealed bags of mixed items at a fixed price.', jp('初売り', 'hatsuuri', 'the first sale of the year'), jp('福袋', 'fukubukuro', 'lucky bags'))) +
        li('Lucky bags clear <b>fashion colours</b> at a better price than a jobber, while keeping the brand’s customers happy.'), { w: 540, cls: 'card green tfashion-card' }) +
      I('nx', 16, 60, '<table class="tfashion-tbl tfashion-law"><tr><th>Cause</th><th>Change for AW 2027</th><th>KPI to watch</th></tr>' +
        '<tr><td>Weather</td><td>Allocate outerwear by local temperature, week by week</td><td>Sell-through by region</td></tr>' +
        '<tr><td>Buying</td><td>Hold 30% of the budget open for chases</td><td>Open-to-buy left in October</td></tr>' +
        '<tr><td>Range</td><td>More light outerwear; fewer heavy coats in the first buy</td><td>Full-price sell-through by weight</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>Clear by group, then fix how the buy is made</span>', { w: 800, cls: 'moral tfashion-moral' });
    var table = function (a, showB) {
      st.text(a, 'tbl', '<table class="tfashion-tbl tfashion-terms"><tr><th>Cash from…</th><th>A · markdown now</th><th>B · carry over</th></tr>' +
        G.map(function (g, k) { return '<tr><td>' + g[0] + F(' ({0})', n(g[1])) + '</td>' + cell(VA[k], showB && VA[k] > VB[k]) + (showB ? cell(VB[k], VB[k] > VA[k]) : '<td>?</td>') + '</tr>'; }).join('') +
        '<tr><td>All coats</td>' + cell(ALL_A, false) + (showB ? cell(ALL_B, false) : '<td>?</td>') + '</tr></table>');
    };
    S.push({
      level: 'pro', id: 'season-review', title: 'End-of-Season Review: the Warm Autumn', pillar: 'Trade-offs', file: 'season-review.md',
      tag: 'After a warm autumn, 5,500 coats are left. Treating <b>two groups differently</b> beats any single answer by millions of yen.',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'res'), say: F('It is late December. Kumo Apparel bought <b>{0} coats</b> and planned to sell {1} by now. It sold <b>{2}</b>.', n(BUY), n(PS), n(AS)), run: function (a) {
          side(a, 'The review', ['You lead the end-of-season review.', 'The board wants a plan by January.']);
          st.paint(a, chart + ' side t0 t1');
        }, wait: 4000 },
        { line: at('why'), say: 'Three causes: a <b>warm autumn</b>, a buy that spent <b>90% up front</b>, and a range that was 70% heavy coats.', run: function (a) {
          side(a, 'Root causes', ['Weather is the trigger.', 'The buying plan made it expensive.']);
          st.paint(a, 'rc0 rc1 rc2 side');
        }, wait: 4200 },
        { line: at('h2', 'grp'), say: F('The {0} coats left are not all alike: <b>{1} classics</b> in navy and black, and <b>{2}</b> in this season’s fashion colours.', n(LEFT), n(G[0][1]), n(G[1][1])), run: function (a) {
          side(a, 'Split the problem', ['Classics keep their value.', 'Trend colours lose it fast.']);
          st.paint(a, 'g0 g1 side');
        }, wait: 4000 },
        { line: at('oa'), say: F('<b>Option A</b>: 50% off now. 70% sell at {0}; the rest go to a jobber at {1}.', yen(HALF), yen(JOB)), run: function (a) {
          side(a, 'Option A', ['Cash now.', 'Frees warehouse space.']);
          st.paint(a, 'g0 g1 ga side');
        }, wait: 3800 },
        { line: at('ob'), say: F('<b>Option B</b>: store them until next autumn at {0} a coat. Classics sell well again; fashion colours look dated.', yen(HOLD)), run: function (a) {
          side(a, 'Option B', ['Cash a year later.', 'Ties up space and money.']);
          st.paint(a, 'g0 g1 gb side');
        }, wait: 4000 },
        { line: at('oa', 'ob'), say: F('Option A for every coat brings <b>{0}</b>. What does Option B bring?', M2(ALL_A)), run: function (a) {
          side(a, 'Compare', ['Future cash only.', 'The coats’ cost is sunk.']);
          table(a, false);
          st.paint(a, 'tbl side');
        }, wait: 3800 },
        { line: at('dec'), say: F('Carry over wins for classics ({0} vs {1}); markdown wins for fashion colours ({2} vs {3}).', M2(VB[0]), M2(VA[0]), M2(VA[1]), M2(VB[1])), run: function (a) {
          side(a, 'Per group', ['Each group has its own best answer.']);
          table(a, true);
          st.paint(a, 'tbl side');
        }, wait: 4200 },
        { line: at('dec'), say: F('So mix them: carry over the classics, clear the colours. <b>{0}</b>, versus {1} or {2} for one answer for all.', M2(MIX), M2(ALL_A), M2(ALL_B)), run: function (a) {
          side(a, 'Decision', ['Mixed plan wins.', F('+{0} vs all-markdown', M2(MIX - ALL_A))]);
          table(a, true);
          st.text(a, 'mix', li(F('<b>Mixed plan: {0}</b> = carry over classics {1} + mark down fashion colours {2}', M2(MIX), M2(VB[0]), M2(VA[1])), 'tfashion-good'));
          st.paint(a, 'tbl mix side');
          a.flash(st.id('mix'));
        }, wait: 4400 },
        { line: at('h3', 'jp'), say: F('In Japan, the New Year sale and <b>lucky bags</b> ({0}) are a natural place for the fashion colours.', jp('福袋', 'fukubukuro')), run: function (a) {
          side(a, 'Japan', ['Plan lucky bags in autumn.', 'Customers expect value, not just leftovers.']);
          st.paint(a, 'jp side');
        }, wait: 4000 },
        { line: at('next', 'take'), say: 'Clearing stock fixes this year. Fixing <b>how the buy is made</b> protects next year: hold budget back, change the mix, follow the weather.', run: function (a) {
          st.paint(a, 'nx moral');
        }, wait: 4400 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'season-review': {
        facts: [['Carry-over', 'Stock stored and sold again next season, usually classics that stay in style.'],
          ['Holding cost', 'Storage, handling, insurance and the cost of money tied up in stock.'],
          ['福袋 fukubukuro', 'Lucky bag: a sealed bag of mixed items at a fixed price, sold around New Year in Japan.'],
          ['初売り hatsuuri', 'The first sale of the new year in Japanese retail.'],
          ['Root cause', 'The reason behind a result that, if fixed, stops it happening again.']],
        pitfalls: ['Blaming only the weather when the buying plan left no room to react.',
          'One clearance answer for all stock, when groups lose value at different speeds.',
          'Carrying over stock without counting storage and the risk it looks dated next year.'],
        uses: ['End-of-season reviews with merchandising and finance.', 'Clearance and carry-over decisions.',
          'Setting next season’s buying rules.'],
        interview: [{ q: 'Why might a retailer carry over navy coats but mark down trend-colour coats from the same season?',
          a: 'Classics keep their value next year, so storing them earns more than selling at half price now. Trend colours lose value fast, so cash now beats a weak sale next year after holding costs.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
