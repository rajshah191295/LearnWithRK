/* Retail track: Intermediate lessons (level 'mid'): POS and the store systems map (sample architecture),
 * inventory and replenishment, store KPIs. Uses the kit window.TRETAIL from core.js.
 * Notes lines are found by fixed keys (at('key')), so translations never break the lookup.
 * Every step paints its full end state; every number on stage comes from the fixed data below, with
 * checks that throw if it drifts. Every class and id starts with tretail- (CSS: intermediate.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TRETAIL;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp;
  var S = [];

  /* ======================= 1. POS and the store systems map ======================= */
  (function () {
    var st = K.stage('tretail-m1-');
    var I = st.I;
    var nt = K.notes('pos-systems', [
      ['h1', '# One sale at the till'],
      ['scan', '1. Scan: the POS reads the JAN code'],
      ['look', '2. Look up name and price in the item master'],
      ['pay', '3. Pay: cash, card, IC card, QR code'],
      ['log', '4. Write the transaction log (and print the receipt)'],
      ['', ''],
      ['h2', '# The systems map (sample architecture)'],
      ['store', 'Store: POS → store back office'],
      ['md', 'HQ merchandising (MD): item and price master, orders'],
      ['edi', 'Suppliers via EDI · DC / WMS delivers to stores'],
      ['dwh', 'Data warehouse / BI: every sale, every store'],
      ['crm', 'CRM / loyalty: member ID on the receipt = ID-POS'],
      ['ec', 'E-commerce / OMS: shares stock with stores'],
      ['', ''],
      ['take', '→ One sale touches every system: master data decides']
    ]);
    var at = nt.at;
    /* basket: [item, JAN, unit price (tax incl.), qty] */
    var BASKET = [['Onigiri, salmon', '4901234500012', 160, 2], ['Green tea 500 ml', '4901234500029', 140, 1]];
    var TOTAL = sum(BASKET.map(function (b) { return b[2] * b[3]; }));
    var UNITS = sum(BASKET.map(function (b) { return b[3]; }));
    if (TOTAL !== 460 || UNITS !== 3) throw new Error('pos-systems: data');
    /* till flow */
    var FLOW = [['Scan', 'JAN code', 'blue'], ['Item master', 'name · price', 'purple'], ['Payment', 'IC card', 'green'], ['Transaction log', 'receipt', 'amber']];
    var fx = function (k) { return 16 + k * 196; };
    var flow = range(4).map(function (k) { return 'f' + k; }).join(' ');
    var fw = range(3).map(function (k) { return 'fw' + k; }).join(' ');
    /* systems map: [key, name, sub, x, y, tone] */
    var SYS = [['pos', 'POS registers', 'scan · pay · log', 20, 92, 'blue'], ['bo', 'Store back office', 'store server', 20, 212, 'blue'],
      ['mdm', 'HQ merchandising', 'item & price master', 292, 52, 'purple'], ['erp', 'ERP / accounting', 'sales, costs, payables', 292, 132, 'gray'],
      ['dwh', 'Data warehouse / BI', 'all sales, all stores', 292, 212, 'green'], ['crm', 'CRM / loyalty', 'members · ID-POS', 292, 292, 'amber'],
      ['sup', 'Suppliers', 'orders via EDI', 566, 52, 'red'], ['dc', 'DC / WMS', 'picks, ships to stores', 566, 132, 'gray'], ['ecm', 'E-commerce / OMS', 'online orders', 566, 212, 'purple']];
    var SW = 200, SH = 56;
    var box = {}; SYS.forEach(function (s) { box[s[0]] = { x: s[3], y: s[4] }; });
    var mid = function (k, side) {
      var b = box[k];
      if (side === 'r') return [b.x + SW, b.y + SH / 2];
      if (side === 'l') return [b.x, b.y + SH / 2];
      if (side === 'b') return [b.x + SW / 2, b.y + SH];
      return [b.x + SW / 2, b.y];
    };
    var ln = function (p, q) { return 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1]; };
    /* links: [key, from, side, to, side] */
    var LINKS = [['l0', 'pos', 'b', 'bo', 't'], ['l1', 'bo', 'r', 'mdm', 'l'], ['l2', 'bo', 'r', 'dwh', 'l'], ['l3', 'pos', 'r', 'crm', 'l'],
      ['l4', 'mdm', 'r', 'sup', 'l'], ['l5', 'mdm', 'r', 'dc', 'l'], ['l6', 'mdm', 'b', 'erp', 't'], ['l7', 'ecm', 'l', 'dwh', 'r'], ['l8', 'dc', 'b', 'ecm', 't']];
    var sys = function (keys) { return keys.split(' ').map(function (k) { return 's' + k; }).join(' '); };
    var lks = function (n) { return LINKS.slice(0, n).map(function (l) { return l[0]; }).join(' '); };
    var ALLSYS = sys(SYS.map(function (s) { return s[0]; }).join(' '));
    var note = function (a, html) { st.text(a, 'note', html); };
    var pk = function (a, from, to, label, d) { a.later(d || 0, function () { a.send(st.id('s' + from), st.id('s' + to), label); }); };
    S.push({
      level: 'mid', id: 'pos-systems', title: 'POS and the Store Systems Map', pillar: 'Systems', file: 'pos-systems.md',
      tag: 'One beep at the till sends data to <b>every system</b> in the company.',
      code: nt.code,
      html:
        LL.svg(range(3).map(function (k) { return st.W('fw' + k, 'M ' + (fx(k) + 170 + 3) + ' 86 L ' + (fx(k + 1) - 4) + ' 86', {}); }).join('') +
          LINKS.map(function (l) { return st.W(l[0], ln(mid(l[1], l[2]), mid(l[3], l[4])), { marker: 'none' }); }).join('')) +
        FLOW.map(function (f, k) { return I('f' + k, fx(k), 56, K.node((k + 1) + ' · ' + f[0], f[1]), { w: 170, h: 60, cls: 'tretail-node ' + f[2] }); }).join('') +
        I('basket', 16, 150, hd('Basket') + BASKET.map(function (b) {
          return '<div class="field"><i>' + b[0] + ' ×' + b[3] + '</i><b>' + yen(b[2] * b[3]) + '</b></div>';
        }).join('') + '<div class="field"><i>Total · tax incl.</i><b>' + yen(TOTAL) + '</b></div>', { w: 250, cls: 'card blue tretail-card' }) +
        I('master', 280, 150, hd('Item master lookup') + BASKET.map(function (b) {
          return li('<span class="tretail-mcode">' + b[1] + '</span><br>→ ' + b[0] + ' · ' + yen(b[2]));
        }).join(''), { w: 240, cls: 'card purple tretail-card' }) +
        I('tlog', 534, 150, hd('Transaction log') +
          '<div class="tretail-mlog">store 0142 · till 2 · 07:42<br>3 lines · ' + UNITS + ' units · ' + yen(TOTAL) + '<br>pay: IC card · member: 8812…</div>', { w: 250, cls: 'card amber tretail-card' }) +
        SYS.map(function (s) { return I('s' + s[0], s[3], s[4], K.node(s[1], s[2]), { w: SW, h: SH, cls: 'tretail-node ' + s[5] }); }).join('') +
        I('lay0', 20, 52, 'STORE', { w: 200, cls: 'tretail-cap' }) +
        I('lay1', 20, 280, 'HQ in the middle, partners on the right', { w: 250, cls: 'tretail-cap' }) +
        I('note', 16, 332, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('side', 566, 292, '', { w: 218, cls: 'tretail-tag gray' }) +
        I('moral', 0, 392, '<span>One sale touches every system: master data decides</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'scan'), say: 'A customer brings ' + UNITS + ' items to the till. The <b>POS</b> (point of sale) scans each item’s JAN barcode.', run: function (a) {
          note(a, li('The scanner reads only a number. Everything else comes from the systems behind it.'));
          st.paint(a, flow + ' ' + fw + ' basket note');
          st.mark(a, flow, 'f0', 'tretail-on');
        }, wait: 3600 },
        { line: at('look'), say: 'The POS looks up each code in the <b>item master</b> to get the name and today’s price.', run: function (a) {
          note(a, li('If the master is wrong, every till in the chain charges the wrong price: <b>master data</b> is critical.'));
          st.paint(a, flow + ' ' + fw + ' basket master note');
          st.mark(a, flow, 'f1', 'tretail-on');
          a.send(st.id('basket'), st.id('master'), 'JAN');
        }, wait: 3800 },
        { line: at('pay'), say: 'The customer pays ' + yen(TOTAL) + ' with an <b>IC card</b> and shows a point card; both are read at the till.', run: function (a) {
          note(a, li('Japan uses many payment types side by side: cash, credit cards, transit IC cards and QR code apps.'));
          st.paint(a, flow + ' ' + fw + ' basket master note');
          st.mark(a, flow, 'f2', 'tretail-on');
        }, wait: 3600 },
        { line: at('log'), say: 'The POS writes a <b>transaction log</b>: store, till, time, items, payment and member ID. This record feeds everything else.', run: function (a) {
          note(a, li('One basket = one transaction. A busy store writes thousands per day.'));
          st.paint(a, flow + ' ' + fw + ' basket master tlog note');
          st.mark(a, flow, 'f3', 'tretail-on');
          a.send(st.id('master'), st.id('tlog'), 'log');
        }, wait: 3800 },
        { line: at('h2', 'store'), say: 'Now zoom out. In the <b>store</b>, the POS registers send their logs to a store back office (store server).', run: function (a) {
          st.text(a, 'side', 'Store layer: tills + back office');
          st.paint(a, sys('pos bo') + ' l0 lay0 side');
          pk(a, 'pos', 'bo', 'sales');
        }, wait: 3600 },
        { line: at('md'), say: 'At HQ, the <b>merchandising (MD) system</b> owns the item and price master and receives store orders and sales.', run: function (a) {
          st.text(a, 'side', 'Prices flow down, sales and orders flow up');
          st.paint(a, sys('pos bo mdm erp') + ' ' + lks(2) + ' l6 lay0 side');
          pk(a, 'bo', 'mdm', 'orders'); pk(a, 'mdm', 'bo', 'prices', 500); pk(a, 'mdm', 'erp', '¥', 900);
        }, wait: 3800 },
        { line: at('edi'), say: 'Orders go to <b>suppliers by EDI</b> (electronic data interchange); the <b>DC</b> picks the goods and ships them to the stores.', run: function (a) {
          st.text(a, 'side', 'EDI: orders as data, not phone or fax');
          st.paint(a, sys('pos bo mdm erp sup dc') + ' l0 l1 l4 l5 l6 lay0 side');
          pk(a, 'mdm', 'sup', 'EDI order'); pk(a, 'mdm', 'dc', 'ship list', 600);
        }, wait: 3800 },
        { line: at('dwh', 'crm', 'ec'), say: 'Every sale lands in the <b>data warehouse</b>; the member ID links baskets to customers (<b>ID-POS</b>); the web shop shares the same stock.', run: function (a) {
          st.text(a, 'side', 'Same data, many uses: reports, forecasts, loyalty');
          st.paint(a, ALLSYS + ' ' + lks(9) + ' lay0 lay1 side');
          pk(a, 'bo', 'dwh', 'sales'); pk(a, 'pos', 'crm', 'member', 400); pk(a, 'ecm', 'dwh', 'web', 800);
        }, wait: 4200 },
        { line: at('take'), say: 'One beep touches every system. Get the <b>master data</b> and the interfaces right, and the rest can work.', run: function (a) {
          st.text(a, 'side', 'Master data quality is the foundation');
          st.paint(a, ALLSYS + ' ' + lks(9) + ' lay0 lay1 side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'pos-systems': {
        facts: [['POS', 'Point of sale: the till system that scans, prices, takes payment and logs each sale.'],
          ['Item master', 'One record per SKU: code, name, price, tax rate, supplier, category.'],
          ['EDI', 'Electronic data interchange: orders, delivery notes and invoices sent as data between companies.'],
          ['ID-POS (ID付きPOS)', 'POS data linked to a member ID, so you know who bought what over time.'],
          ['WMS / OMS', 'Warehouse management system / order management system (web orders, fulfilment).']],
        pitfalls: ['Changing prices in the master without a tested schedule: wrong prices at every till the next morning.',
          'Building point-to-point links between every pair of systems instead of a clear data flow.',
          'Store server outages: tills must keep selling offline and send logs later.'],
        uses: ['Mapping current systems before a POS or ERP replacement.', 'Tracing a price error back to the master change that caused it.',
          'Designing the data warehouse feeds for sales reporting.'],
        interview: [{ q: 'A price is wrong in 300 stores this morning. Where do you look first?',
          a: 'At the item and price master and its last change batch at HQ (what changed, when it was sent), then the store-side receipt of that batch. One master feeds every till, so one bad change shows up everywhere.' }]
      }
    });
  })();

  /* ======================= 2. Inventory and replenishment ======================= */
  (function () {
    var st = K.stage('tretail-m2-');
    var I = st.I;
    var nt = K.notes('replenishment', [
      ['h1', '# Inventory and Replenishment'],
      ['in', 'Forecast 12 a day · lead time 3 days · case of 60'],
      ['rop', 'Reorder point = demand in lead time + safety stock'],
      ['calc', '         = 12 × 3 + 14 = 50'],
      ['', ''],
      ['h2', '# Ten days of one item'],
      ['run', 'Stock ≤ 50 → order 60 → it arrives 3 days later'],
      ['spike', 'Demand spike, no safety stock → 欠品 (stockout)'],
      ['safe', 'Same spike, safety stock 14 → shelf never empty'],
      ['cost', 'Price of safety: more stock on average'],
      ['', ''],
      ['h3', '# Book vs physical stock'],
      ['phantom', 'System says 23, shelf has 19 → orders come late'],
      ['jp', '発注 hacchū · order · 在庫 zaiko · stock · 欠品 keppin · stockout'],
      ['', ''],
      ['take', '→ Order on time, keep a buffer, keep records true']
    ]);
    var at = nt.at;
    var FORECAST = 12, LEAD = 3, SAFETY = 14, CASE = 60, START = 70;
    var ROP = FORECAST * LEAD + SAFETY;
    /* simulate: order at end of day d when stock <= rop and nothing on order; it arrives at the start of day d + LEAD */
    var simulate = function (sales, rop) {
      var stock = START, due = {}, open = false, out = [], orders = [], arrivals = [], lost = 0;
      sales.forEach(function (s, d) {
        if (due[d]) { stock += due[d]; open = false; arrivals.push(d); }
        var sold = Math.min(stock, s); lost += s - sold; stock -= sold;
        if (stock <= rop && !open) { due[d + LEAD] = CASE; open = true; orders.push(d); }
        out.push(stock);
      });
      return { end: out, orders: orders, arrivals: arrivals, lost: lost, avg: sum(out) / out.length, min: Math.min.apply(null, out) };
    };
    var NORMAL = [11, 14, 12, 9, 13, 15, 12, 10, 16, 13];
    var SPIKE = [11, 14, 20, 22, 13, 15, 12, 10, 16, 13];
    var A = simulate(NORMAL, ROP), B = simulate(SPIKE, FORECAST * LEAD), C = simulate(SPIKE, ROP);
    var BOOK = 23, PHYS = 19;
    if (ROP !== 50 || A.end.join() !== '59,45,33,24,71,56,44,34,18,65' || A.min !== 18 ||
      B.end.join() !== '59,45,25,3,0,45,33,23,7,54' || B.lost !== 10 || C.lost !== 0 || C.min !== 3 ||
      B.avg !== 29.4 || C.avg !== 41.4 || BOOK - PHYS !== 4) throw new Error('replenishment: data');
    var SC = [A, B, C], ROPS = [ROP, FORECAST * LEAD, ROP], TONE = ['blue', 'red', 'green'];
    /* chart geometry */
    var BASE = 296, PX = 2.4, X0 = 70, DX = 46, BW = 30;
    var yAt = function (v) { return Math.round(BASE - v * PX); };
    var bars = function (s, n) { return range(n === undefined ? 10 : n).map(function (d) { return 'b' + s + '_' + d; }).join(' '); };
    var marks = function (s) {
      return SC[s].orders.map(function (d) { return 'o' + s + '_' + d; }).concat(SC[s].arrivals.map(function (d) { return 'r' + s + '_' + d; })).join(' ');
    };
    var axis = 'axis ' + range(10).map(function (d) { return 'x' + d; }).join(' ');
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    S.push({
      level: 'mid', id: 'replenishment', title: 'Inventory and Replenishment', pillar: 'Inventory', file: 'replenishment.md',
      tag: 'Order <b>before</b> the shelf runs out: a reorder point and a little safety stock do most of the work.',
      code: nt.code,
      html:
        I('t0', 30, 70, K.tile('Forecast', FORECAST + ' / day'), { w: 160, cls: 'tretail-tile blue' }) +
        I('t1', 210, 70, K.tile('Lead time', LEAD + ' days'), { w: 160, cls: 'tretail-tile purple' }) +
        I('t2', 390, 70, K.tile('Case size', CASE + ' units'), { w: 160, cls: 'tretail-tile gray' }) +
        I('rop', 30, 180, K.tile('Reorder point', ROP + ' units', FORECAST + ' × ' + LEAD + ' + safety ' + SAFETY), { w: 520, cls: 'tretail-tile green' }) +
        I('axis', X0 - 10, BASE, '', { w: 10 * DX + 4, h: 2, cls: 'tretail-axis' }) +
        range(10).map(function (d) { return I('x' + d, X0 + d * DX - 6, BASE + 6, 'D' + (d + 1), { w: BW + 12, cls: 'tretail-xl' }); }).join('') +
        I('rl0', X0 - 10, yAt(ROP), '<span>reorder ' + ROP + '</span>', { w: 10 * DX + 4, cls: 'tretail-mrop' }) +
        I('rl1', X0 - 10, yAt(FORECAST * LEAD), '<span>reorder ' + (FORECAST * LEAD) + '</span>', { w: 10 * DX + 4, cls: 'tretail-mrop red' }) +
        SC.map(function (sc, s) {
          return sc.end.map(function (v, d) {
            return I('b' + s + '_' + d, X0 + d * DX, yAt(v), '<span>' + v + '</span>', { w: BW, h: Math.max(3, BASE - yAt(v)), cls: 'tretail-col tretail-mbar ' + (v === 0 ? 'red' : TONE[s]) });
          }).join('') +
            sc.orders.map(function (d) { return I('o' + s + '_' + d, X0 + d * DX - 8, 46, 'order', { w: BW + 16, cls: 'tretail-mflag amber' }); }).join('') +
            sc.arrivals.map(function (d) { return I('r' + s + '_' + d, X0 + d * DX - 8, 46, '+' + CASE, { w: BW + 16, cls: 'tretail-mflag green' }); }).join('');
        }).join('') +
        I('side', 600, 56, '', { w: 184, cls: 'card gray tretail-side' }) +
        I('a0', 30, 70, K.tile('Average stock · no safety', String(B.avg), 'lost sales ' + B.lost), { w: 250, cls: 'tretail-tile red' }) +
        I('a1', 300, 70, K.tile('Average stock · safety 14', String(C.avg), 'lost sales ' + C.lost), { w: 250, cls: 'tretail-tile green' }) +
        I('p0', 30, 180, K.tile('Book stock (system)', String(BOOK)), { w: 250, cls: 'tretail-tile purple' }) +
        I('p1', 300, 180, K.tile('Physical count (shelf)', String(PHYS), (BOOK - PHYS) + ' missing'), { w: 250, cls: 'tretail-tile red' }) +
        I('moral', 0, 392, '<span>Order on time, keep a buffer, keep records true</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'in'), say: 'One item on one shelf: we expect to sell about <b>' + FORECAST + ' a day</b>, and an order takes <b>' + LEAD + ' days</b> to arrive.', run: function (a) {
          side(a, 'The question', ['When do we order, and how much?', 'Too late: empty shelf. Too early: cash stuck in stock.']);
          st.paint(a, 't0 t1 t2 side');
        }, wait: 3600 },
        { line: at('rop', 'calc'), say: 'The <b>reorder point</b> covers sales during the lead time (' + FORECAST + ' × ' + LEAD + ' = ' + (FORECAST * LEAD) + ') plus <b>safety stock</b> (' + SAFETY + '): ' + ROP + '.', run: function (a) {
          side(a, 'Reorder point', ['When stock falls to ' + ROP + ', order one case.', 'Safety stock covers a forecast that is too low.']);
          st.paint(a, 't0 t1 t2 rop side');
        }, wait: 3800 },
        { line: at('h2', 'run'), say: 'Days 1–4: stock drops to ' + A.end[1] + ' on day 2, below the reorder point, so we <b>order ' + CASE + '</b>.', run: function (a) {
          side(a, 'Normal week', ['End-of-day stock per day.', 'Order on day ' + (A.orders[0] + 1) + ', due on day ' + (A.arrivals[0] + 1) + '.']);
          st.paint(a, axis + ' rl0 ' + bars(0, 4) + ' o0_1 side');
        }, wait: 3800 },
        { line: at('run'), say: 'The case arrives on day ' + (A.arrivals[0] + 1) + ' and the cycle repeats. The lowest stock is <b>' + A.min + '</b>: the buffer was barely touched.', run: function (a) {
          side(a, 'Normal week', ['Two orders in ten days.', 'Lowest stock ' + A.min + ', never empty.']);
          st.paint(a, axis + ' rl0 ' + bars(0) + ' ' + marks(0) + ' side');
        }, wait: 3800 },
        { line: at('spike'), say: 'Now a hot week: sales jump to ' + SPIKE[2] + ' and ' + SPIKE[3] + '. With <b>no safety stock</b> (reorder at ' + (FORECAST * LEAD) + '), the shelf is empty on day 5 and we lose ' + B.lost + ' sales.', run: function (a) {
          side(a, 'Spike, no buffer', ['Order placed too late, on day ' + (B.orders[0] + 1) + '.', 'Lost sales: <b>' + B.lost + '</b> units (欠品 keppin).']);
          st.paint(a, axis + ' rl1 ' + bars(1) + ' ' + marks(1) + ' side');
          a.flash(st.id('b1_4'));
        }, wait: 4200 },
        { line: at('safe'), say: 'Same spike, but reorder at ' + ROP + ': the shelf gets down to ' + C.min + ' and is <b>never empty</b>. Safety stock did its job.', run: function (a) {
          side(a, 'Spike, with buffer', ['Lowest stock ' + C.min + '.', 'Lost sales: <b>' + C.lost + '</b>.']);
          st.paint(a, axis + ' rl0 ' + bars(2) + ' ' + marks(2) + ' side');
        }, wait: 4000 },
        { line: at('cost'), say: 'The price: <b>' + C.avg + '</b> units on the shelf on average instead of ' + B.avg + '. More cash in stock, more space, more risk of waste.', run: function (a) {
          side(a, 'The trade-off', ['Buffer size is a business choice: service level vs stock cost.', 'Fresh food with short shelf life gets small buffers.']);
          st.paint(a, 'a0 a1 side');
        }, wait: 4000 },
        { line: at('h3', 'phantom', 'jp'), say: 'All of this trusts the <b>book stock</b>. If the system says ' + BOOK + ' but only ' + PHYS + ' are on the shelf, the order comes late.', run: function (a) {
          side(a, 'Phantom stock', ['Theft, damage and scanning errors make records drift.', 'Regular counts (棚卸 tanaoroshi) fix the book.']);
          st.paint(a, 'a0 a1 p0 p1 side');
        }, wait: 4000 },
        { line: at('take'), say: 'Order on time, keep a sensible buffer and keep the records true: that is most of <b>replenishment</b>.', run: function (a) {
          side(a, 'Japanese words', [jp('発注', 'hacchū', 'order'), jp('在庫', 'zaiko', 'stock'), jp('欠品', 'keppin', 'stockout')]);
          st.paint(a, axis + ' rl0 ' + bars(2) + ' ' + marks(2) + ' side moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'replenishment': {
        facts: [['Reorder point (ROP)', 'Demand during lead time + safety stock; order when stock falls to it.'],
          ['Lead time', 'Days from placing an order to having it on the shelf.'],
          ['Safety stock', 'A buffer for demand or lead time above the forecast.'],
          ['Book vs physical stock', 'What the system believes vs what a count finds; the gap is shrink or error.'],
          ['Stocktake (棚卸 tanaoroshi)', 'A count of physical stock that corrects the book.']],
        pitfalls: ['Same safety stock for every item: fast and slow sellers need different buffers.',
          'Trusting book stock that has not been counted for months (phantom stock).',
          'Ignoring case sizes and minimum orders, which force bigger orders than needed.'],
        uses: ['Auto-replenishment for staple goods in supermarkets and drugstores.', 'Setting DC stock levels for each store group.',
          'Reviewing which items run out most often and why.'],
        interview: [{ q: 'Daily sales 12, lead time 3 days, safety stock 14. What is the reorder point, and what happens to it if lead time becomes 5 days?',
          a: 'ROP = 12 × 3 + 14 = 50. With a 5-day lead time it becomes 12 × 5 + 14 = 74: a longer lead time needs a higher reorder point (and usually more safety stock too).' }]
      }
    });
  })();

  /* ======================= 3. Store KPIs ======================= */
  (function () {
    var st = K.stage('tretail-m3-');
    var I = st.I;
    var nt = K.notes('store-kpis', [
      ['h1', '# Store KPIs · Hikari Mart Kita (one year)'],
      ['prof', 'Sales ¥360M · 400 m² · gross margin 30% · stock ¥24M at cost'],
      ['', ''],
      ['spsm', 'Sales per m² = sales ÷ selling floor area'],
      ['st', 'Sell-through = units sold ÷ units received'],
      ['shrink', 'Shrink = book stock − physical stock'],
      ['turn', 'Stock turnover = cost of goods ÷ average stock at cost'],
      ['gmroi', 'GMROI = gross margin ÷ average stock at cost'],
      ['', ''],
      ['h2', '# KPI tree'],
      ['tree', 'Sales = customers × average basket'],
      ['', ''],
      ['take', '→ Read KPIs together, never one alone']
    ]);
    var at = nt.at;
    var SALES = 360000000, AREA = 400, GMR = 0.3, INV = 24000000;
    var GM = SALES * GMR, COGS = SALES - GM;
    var SPSM = SALES / AREA, B_SALES = 248000000, B_SPSM = B_SALES / AREA;
    var RECV = 1200, SOLD = 900, STR = SOLD / RECV;
    var BOOKV = 25800000, PHYSV = 24000000, SHRINK = BOOKV - PHYSV, SHR = SHRINK / SALES;
    var TURN = COGS / INV, DAYS = Math.round(365 / TURN), GMROI = GM / INV, INV2 = 36000000, GMROI2 = GM / INV2;
    var OPEN = 360, CUST = 1250, BASKET = 800, DAY = CUST * BASKET;
    if (GM !== 108000000 || COGS !== 252000000 || SPSM !== 900000 || B_SPSM !== 620000 || STR !== 0.75 || SHRINK !== 1800000 ||
      pct(SHR, 1) !== '0.5%' || TURN !== 10.5 || DAYS !== 35 || GMROI !== 4.5 || GMROI2 !== 3 || DAY * OPEN !== SALES) throw new Error('store-kpis: data');
    var M = function (n) { return '¥' + (n / 1000000) + 'M'; };
    /* scoreboard rows: [key, label, value] */
    var BOARD = [['k0', 'Sales per m²', yen(SPSM)], ['k1', 'Sell-through', pct(STR)], ['k2', 'Shrink', pct(SHR, 1) + ' of sales'],
      ['k3', 'Stock turnover', TURN + '× · ' + DAYS + ' days'], ['k4', 'GMROI', String(GMROI)]];
    var board = function (n) { return 'bhd ' + BOARD.slice(0, n).map(function (b) { return b[0]; }).join(' '); };
    var note = function (a, html) { st.text(a, 'note', html); };
    var BW = 0.0004; /* px per yen for the m² bars */
    S.push({
      level: 'mid', id: 'store-kpis', title: 'Store KPIs That Matter', pillar: 'KPIs', file: 'store-kpis.md',
      tag: 'Five numbers tell you how hard a store’s <b>space</b>, <b>stock</b> and <b>shelves</b> are working.',
      code: nt.code,
      html:
        I('i0', 20, 56, K.tile('Sales · year', M(SALES)), { w: 128, cls: 'tretail-tile blue' }) +
        I('i1', 158, 56, K.tile('Selling floor', AREA + ' m²'), { w: 128, cls: 'tretail-tile gray' }) +
        I('i2', 296, 56, K.tile('Gross margin', M(GM), pct(GMR)), { w: 128, cls: 'tretail-tile green' }) +
        I('i3', 434, 56, K.tile('Stock at cost', M(INV)), { w: 128, cls: 'tretail-tile purple' }) +
        /* sales per m² */
        I('qcap', 20, 150, 'Sales per m² per year', { w: 540, cls: 'tretail-cap' }) +
        I('qa', 20, 176, 'Kita', { w: 60, h: 34, cls: 'tretail-blab' }) +
        I('qb', 90, 176, '<span>' + yen(SPSM) + '</span>', { w: Math.round(SPSM * BW), h: 34, cls: 'tretail-bar green' }) +
        I('qc', 20, 220, 'Store B', { w: 60, h: 34, cls: 'tretail-blab' }) +
        I('qd', 90, 220, '<span>' + yen(B_SPSM) + '</span>', { w: Math.round(B_SPSM * BW), h: 34, cls: 'tretail-bar amber' }) +
        /* sell-through */
        I('scap', 20, 150, 'Summer gift sets: received ' + RECV + ', sold ' + SOLD, { w: 540, cls: 'tretail-cap' }) +
        I('sbg', 20, 180, '', { w: 520, h: 40, cls: 'tretail-bar gray' }) +
        I('sfg', 20, 180, '<span>' + pct(STR) + ' sold</span>', { w: Math.round(520 * STR), h: 40, cls: 'tretail-bar blue' }) +
        I('slft', 20 + Math.round(520 * STR) + 8, 228, (RECV - SOLD) + ' left → markdown or return', { w: 220, cls: 'tretail-cap' }) +
        /* shrink */
        I('hcap', 20, 150, 'Stock at cost after the yearly count', { w: 540, cls: 'tretail-cap' }) +
        I('ha', 20, 176, 'Book', { w: 70, h: 34, cls: 'tretail-blab' }) +
        I('hb', 100, 176, '<span>' + M(BOOKV) + '</span>', { w: Math.round(BOOKV / 80000), h: 34, cls: 'tretail-bar purple' }) +
        I('hc', 20, 220, 'Physical', { w: 70, h: 34, cls: 'tretail-blab' }) +
        I('hd', 100, 220, '<span>' + M(PHYSV) + '</span>', { w: Math.round(PHYSV / 80000), h: 34, cls: 'tretail-bar blue' }) +
        I('he', 100 + Math.round(PHYSV / 80000) + 2, 220, '', { w: Math.round(SHRINK / 80000) - 2, h: 34, cls: 'tretail-bar red' }) +
        I('hf', 100 + Math.round(BOOKV / 80000) + 10, 226, '← ' + M(SHRINK) + ' missing', { w: 150, cls: 'tretail-cap' }) +
        /* turnover and GMROI */
        I('tq', 20, 150, K.tile('Stock turnover', TURN + '×', M(COGS) + ' ÷ ' + M(INV) + ' · about ' + DAYS + ' days of stock'), { w: 540, cls: 'tretail-tile blue' }) +
        I('gq', 20, 232, K.tile('GMROI', String(GMROI), M(GM) + ' ÷ ' + M(INV) + ' · each ¥1 of stock earns ¥' + GMROI + ' a year'), { w: 260, cls: 'tretail-tile green' }) +
        I('gr', 300, 232, K.tile('Same margin, stock ' + M(INV2), String(GMROI2), 'too much stock drags GMROI down'), { w: 260, cls: 'tretail-tile red' }) +
        /* KPI tree */
        I('tr0', 200, 150, K.node('Sales per day', yen(DAY)), { w: 180, h: 56, cls: 'tretail-node blue' }) +
        I('tr1', 60, 250, K.node('Customers', CUST + ' a day'), { w: 180, h: 56, cls: 'tretail-node purple' }) +
        I('tr2', 340, 250, K.node('Average basket', yen(BASKET)), { w: 180, h: 56, cls: 'tretail-node amber' }) +
        LL.svg(st.W('tw0', 'M 270 208 L 160 246', { marker: 'none' }) + st.W('tw1', 'M 310 208 L 420 246', { marker: 'none' })) +
        I('trx', 250, 224, '×', { w: 80, cls: 'tretail-val' }) +
        I('bhd', 586, 56, 'KPI board', { w: 198, cls: 'tretail-cap' }) +
        BOARD.map(function (b, k) { return I(b[0], 586, 80 + k * 50, '<small>' + b[1] + '</small><b>' + b[2] + '</b>', { w: 198, cls: 'tretail-tag tretail-mrow blue' }); }).join('') +
        I('note', 16, 332, '', { w: 768, cls: 'card gray tretail-card' }) +
        I('moral', 0, 392, '<span>Read KPIs together, never one alone</span>', { w: 800, cls: 'moral tretail-moral' }),
      steps: [
        { line: at('h1', 'prof'), say: 'Meet <b>Hikari Mart Kita</b>: ' + M(SALES) + ' of sales a year from ' + AREA + ' m², with ' + M(INV) + ' of stock on average.', run: function (a) {
          note(a, li('KPIs (key performance indicators) turn these raw numbers into questions a manager can act on.'));
          st.paint(a, 'i0 i1 i2 i3 note');
        }, wait: 3600 },
        { line: at('spsm'), say: '<b>Sales per m²</b>: ' + M(SALES) + ' ÷ ' + AREA + ' = ' + yen(SPSM) + ' a year. Store B, same size, makes ' + yen(B_SPSM) + '.', run: function (a) {
          note(a, li('Space is the store’s scarcest asset. This KPI compares stores of different sizes, and shelves within a store.'));
          st.paint(a, 'i0 i1 i2 i3 qcap qa qb qc qd ' + board(1) + ' note');
        }, wait: 3800 },
        { line: at('st'), say: '<b>Sell-through</b>: ' + SOLD + ' of ' + RECV + ' gift sets sold, ' + pct(STR) + '. The other ' + (RECV - SOLD) + ' must be marked down or returned.', run: function (a) {
          note(a, li('Most useful for seasonal or fashion goods with an end date: it shows how good the buy was.'));
          st.paint(a, 'i0 i1 i2 i3 scap sbg sfg slft ' + board(2) + ' note');
        }, wait: 3800 },
        { line: at('shrink'), say: '<b>Shrink</b>: the count finds ' + M(PHYSV) + ' where the books said ' + M(BOOKV) + '. ' + M(SHRINK) + ' vanished: ' + pct(SHR, 1) + ' of sales.', run: function (a) {
          note(a, li('Theft, damage, wrong receiving and scanning errors. With a 3% profit margin, every point of shrink hurts.'));
          st.paint(a, 'i0 i1 i2 i3 hcap ha hb hc hd he hf ' + board(3) + ' note');
        }, wait: 3800 },
        { line: at('turn'), say: '<b>Stock turnover</b>: cost of goods ' + M(COGS) + ' ÷ stock ' + M(INV) + ' = ' + TURN + ' turns a year, about ' + DAYS + ' days of stock.', run: function (a) {
          note(a, li('Faster turns mean fresher goods and less cash tied up. Food turns fast; furniture turns slowly.'));
          st.paint(a, 'i0 i1 i2 i3 tq ' + board(4) + ' note');
        }, wait: 3800 },
        { line: at('gmroi'), say: '<b>GMROI</b> (gross margin return on inventory): ' + M(GM) + ' ÷ ' + M(INV) + ' = ' + GMROI + '. Each ¥1 of stock earns ¥' + GMROI + ' of margin a year.', run: function (a) {
          note(a, li('GMROI joins margin and stock: a high-margin item that sits for months can be worse than a low-margin fast seller.'));
          st.paint(a, 'i0 i1 i2 i3 tq gq ' + board(5) + ' note');
        }, wait: 4000 },
        { line: at('gmroi'), say: 'Hold ' + M(INV2) + ' of stock for the same margin and GMROI falls to <b>' + GMROI2 + '</b>. Extra stock is not free.', run: function (a) {
          note(a, li('Buyers often get GMROI targets per category, so they balance margin and stock together.'));
          st.paint(a, 'i0 i1 i2 i3 tq gq gr ' + board(5) + ' note');
        }, wait: 3800 },
        { line: at('h2', 'tree'), say: 'A <b>KPI tree</b> breaks sales down: ' + CUST + ' customers a day × ' + yen(BASKET) + ' basket = ' + yen(DAY) + ' a day, ' + OPEN + ' days a year.', run: function (a) {
          note(a, li('When sales fall, the tree tells you where to look: fewer customers (traffic) or smaller baskets?'));
          st.paint(a, 'tr0 tr1 tr2 tw0 tw1 trx ' + board(5) + ' note');
        }, wait: 4000 },
        { line: at('take'), say: 'No single KPI tells the story: read <b>space, stock and shelf</b> numbers together, and compare with history and peers.', run: function (a) {
          st.paint(a, 'tr0 tr1 tr2 tw0 tw1 trx ' + board(5) + ' moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'store-kpis': {
        facts: [['Sales per m²', 'Sales ÷ selling area; compares stores and shelves of different sizes.'],
          ['Sell-through', 'Units sold ÷ units received in a period; key for seasonal and fashion buys.'],
          ['Shrink', 'Book stock − physical stock; usually shown as % of sales.'],
          ['Stock turnover', 'Cost of goods sold ÷ average stock at cost; 365 ÷ turns ≈ days of stock.'],
          ['GMROI', 'Gross margin ÷ average stock at cost; margin earned per yen of stock.']],
        pitfalls: ['Mixing stock at cost and at selling price in the same ratio.',
          'Chasing sales per m² by cramming stock, which hurts GMROI and shrink.',
          'Comparing KPIs across formats (konbini vs department store) as if they were the same business.'],
        uses: ['Monthly store reviews and league tables across a chain.', 'Category reviews: which shelves earn their space.',
          'Setting buyer targets that balance margin and stock.'],
        interview: [{ q: 'Two categories both make ¥10M gross margin. One holds ¥2M of stock, the other ¥5M. Which is better, and by what KPI?',
          a: 'GMROI: 10 ÷ 2 = 5.0 vs 10 ÷ 5 = 2.0. The first earns more margin per yen of stock, so it uses capital better, even with the same margin.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
