/* Accounting, Audit & Tax for System Builders track: Intermediate lessons (level 'mid'):
 * order-to-cash and procure-to-pay, the systems map (the track's sample architecture diagram), and the
 * month-end close with its KPIs.
 * Same conventions as core.js (reuses window.TACC): notes lines found by key, every step paints its full end
 * state, numbers from fixed data with checks that throw, sentences with numbers built with f('text {0}', v).
 * People, companies and figures are fictional examples. General education, not accounting or tax advice.
 * CSS: shared kit in core.css; this level's extras in intermediate.css (prefix taccounting-). */
(function () {
  'use strict';
  var T = window.TACC;
  var I = T.I, svg = T.svg, wire = T.wire;
  var f = T.f, num = T.num, hd = T.hd, paint = T.paint, side = T.side, tbl = T.tbl, acc = T.acc;

  T.ACC['5600'] = 'Bank charges';
  var S = [];

  /* ======================= 1. Order-to-cash and procure-to-pay ======================= */
  var M1_N = T.notes('order-to-cash', [
    ['h1', '# Order-to-cash (O2C)'],
    ['o1', 'Order → deliver → invoice → collect → apply cash'],
    ['o2', '- An order is a promise: no journal entry yet'],
    ['o3', '- Invoice: Dr receivable / Cr revenue'],
    ['o4', '- Cash in: Dr cash / Cr receivable'],
    ['s0', ''],
    ['h2', '# Procure-to-pay (P2P)'],
    ['p1', 'Request → PO → goods receipt → invoice → payment'],
    ['p2', '- Three-way match: PO = receipt = invoice'],
    ['p3', '- Invoice: Dr expense or asset / Cr payable'],
    ['s1', ''],
    ['h3', '# KPIs'],
    ['k1', 'DSO = receivables ÷ sales × days'],
    ['k2', 'DPO = payables ÷ purchases × days'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Subledgers hold the detail; the GL holds the total']
  ]);
  var M1_INV = 500000;
  /* open invoices on 31 May: [invoice, customer, amount, days outstanding, bucket index] */
  var M1_AGE = [['INV-2055', 'Aoba Clinic', 600000, 12, 0], ['INV-2031', 'Kawase Dental', 250000, 41, 1], ['INV-2012', 'Sora Pharmacy', 350000, 75, 2]];
  var M1_BUCKETS = ['0–30 days', '31–60 days', '61–90 days'];
  var M1_AR = T.sum(M1_AGE.map(function (r) { return r[2]; })), M1_SALES = 1800000, M1_DAYS = 30;
  var M1_DSO = M1_AR / M1_SALES * M1_DAYS;
  var M1_PRICE = 30000, M1_POQ = 10, M1_GRQ = 10, M1_INQ = 12;
  var M1_AP = 600000, M1_PURCH = 900000, M1_DPO = M1_AP / M1_PURCH * M1_DAYS;
  T.check(M1_AR === 1200000 && M1_DSO === 20 && M1_DPO === 20 && M1_PRICE * M1_POQ === 300000 && M1_PRICE * M1_INQ === 360000, 'order-to-cash');
  M1_AGE.forEach(function (r) { T.check(r[4] === (r[3] <= 30 ? 0 : r[3] <= 60 ? 1 : 2), 'order-to-cash aging'); });
  var M1_LBL = {
    o2c: ['Order', 'Deliver', 'Invoice', 'Collect', 'Apply cash'],
    p2p: ['Request', 'Purchase order', 'Goods receipt', 'Invoice', 'Payment']
  };
  var M1_NODE = T.ids('taccounting-m1-n', 5), M1_WIRE = T.ids('taccounting-m1-w', 4);
  var M1_ALL = M1_NODE.concat(['taccounting-m1-main', 'taccounting-m1-tag', 'taccounting-m1-side', 'taccounting-m1-moral']);
  var m1Flow = function (a, mode, k) {
    M1_NODE.forEach(function (id, j) { a.text(id, '<b>' + M1_LBL[mode][j] + '</b>'); });
    T.tone(a, M1_NODE, mode === 'o2c' ? 'green' : 'amber');
    T.mark(a, M1_NODE, k < 0 ? [] : M1_NODE.slice(k, k + 1), 'taccounting-on');
    T.wires(a, M1_WIRE, M1_WIRE.slice(0, Math.max(0, k)));
  };
  var m1Age = function (hiDso) {
    var rows = M1_AGE.map(function (r) { return [r[0], r[1], num(r[2]), String(r[3]), M1_BUCKETS[r[4]]]; });
    rows.push(['', 'Total receivables', num(M1_AR), '', '']);
    return hd('Receivables aging · 31 May') + tbl([['Invoice', ''], ['Customer', ''], ['Amount', 'n'], ['Days', 'n'], ['Bucket', '']], rows,
      function (k) { return k === M1_AGE.length ? 'tot' : k === 2 ? 'warn' : ''; }) +
      (hiDso ? T.small(f('DSO = {0} ÷ {1} × {2} = <b>{3} days</b>', num(M1_AR), num(M1_SALES), M1_DAYS, M1_DSO)) : '');
  };
  var m1Match = function (inq) {
    var ok = inq === M1_POQ;
    return hd(ok ? 'Three-way match · corrected invoice' : 'Three-way match · Hikari Supply') + tbl([['Document', ''], ['Qty', 'n'], ['Unit price', 'n'], ['Amount', 'n']], [
      ['PO-55 (ordered)', String(M1_POQ), num(M1_PRICE), num(M1_POQ * M1_PRICE)],
      ['GR-81 (received)', String(M1_GRQ), num(M1_PRICE), num(M1_GRQ * M1_PRICE)],
      ['Invoice HS-907', String(inq), num(M1_PRICE), num(inq * M1_PRICE)]], ['', '', ok ? 'ok' : 'bad']) +
      T.small(ok ? 'All three agree → the invoice may be posted and paid.' : f('Invoice qty {0} ≠ received {1} → blocked, sent back to the supplier.', inq, M1_GRQ));
  };
  S.push({
    level: 'mid', id: 'order-to-cash', title: 'Order-to-Cash and Procure-to-Pay', pillar: 'Processes', file: 'o2c-p2p.md',
    tag: 'Money comes in through <b>order-to-cash</b> and goes out through <b>procure-to-pay</b>; each step leaves a document, and only some steps make journal entries.',
    code: M1_N.code,
    html: svg(M1_WIRE.map(function (id, k) { return wire(id, T.line(20 + k * 92 + 84, 42, 20 + (k + 1) * 92, 42), {}); }).join('')) +
      M1_NODE.map(function (id, k) { return I(id, 20 + k * 92, 20, '', { w: 84, h: 44, cls: 'taccounting-node green hidden' }); }).join('') +
      I('taccounting-m1-main', 20, 78, '', { w: 450, h: 308, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-m1-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-m1-side') +
      T.moral('taccounting-m1-moral', 0, 398, 800, 'Subledgers hold the detail; the GL holds the total'),
    steps: [
      { line: M1_N.at('h1', 'o1'), say: 'Kumo Labs earns money through <b>order-to-cash</b>: five steps from a customer\'s order to cash in the bank.', run: function (a) {
        m1Flow(a, 'o2c', -1); T.mark(a, M1_NODE, M1_NODE, 'taccounting-on'); T.wires(a, M1_WIRE, M1_WIRE);
        a.text('taccounting-m1-main', hd('Who does what') + tbl([['Step', ''], ['Team', ''], ['System', '']], [
          ['Order', 'Sales', 'CRM / sales'], ['Deliver', 'Delivery', 'Project tool'], ['Invoice', 'Billing', 'Billing system'], ['Collect', 'Finance', 'Bank'], ['Apply cash', 'Accounting', 'AR subledger']]));
        side(a, 'taccounting-m1-side', 'Order-to-cash', ['Also called <b>O2C</b>; in Japanese often 販売管理 (sales management).', 'Many teams and systems touch it before accounting sees anything.']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 3800 },
      { line: M1_N.at('o2'), say: f('Aoba Clinic orders support work worth {0} (SO-118). An order is only a <b>promise</b>: nothing has been earned, so there is no journal entry yet.', T.yen(M1_INV)), run: function (a) {
        m1Flow(a, 'o2c', 0);
        a.text('taccounting-m1-main', hd('Sales order SO-118') + tbl([['Field', ''], ['Value', '']], [['Customer', 'Aoba Clinic'], ['Item', 'Support work, May'], ['Amount', T.yen(M1_INV)], ['Status', 'Open, not delivered']]) +
          T.small('Journal: no entry. The order lives in the sales system only.'));
        side(a, 'taccounting-m1-side', 'Not yet accounting', ['Revenue needs delivery, not just a signature.', ['A common bug: posting revenue when the order is saved.', 'taccounting-no']]);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 3800 },
      { line: M1_N.at('o3'), say: f('The work is delivered and invoice INV-2041 goes out. Now there is an entry: <b>debit receivable, credit revenue</b> {0}.', num(M1_INV)), run: function (a) {
        m1Flow(a, 'o2c', 2);
        a.text('taccounting-m1-main', hd('Invoice INV-2041 posts') + T.entryTbl([['1200', M1_INV, 0], ['4100', 0, M1_INV]]) +
          hd('AR subledger: one line per invoice') + tbl([['Customer', ''], ['Invoice', ''], ['Open', 'n']], [['Aoba Clinic', 'INV-2041', num(M1_INV)]], ['hi']));
        side(a, 'taccounting-m1-side', 'Two places, one amount', ['The <b>AR subledger</b> knows who owes what, invoice by invoice.', 'The GL only sees the total in account 1200, the <b>control account</b>.']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
        a.send(M1_NODE[1], M1_NODE[2], 'INV');
      }, wait: 4000 },
      { line: M1_N.at('o4'), say: 'Aoba Clinic pays. <b>Cash application</b> matches the bank line to INV-2041, then posts debit cash, credit receivable.', run: function (a) {
        m1Flow(a, 'o2c', 4);
        a.text('taccounting-m1-main', hd('Matching bank lines to invoices') + tbl([['Bank line', ''], ['Amount', 'n'], ['Match', '']], [
          ['AOBA CLINIC INV2041', num(M1_INV), 'INV-2041 · closed'], ['KAWASE D', num(88000), 'No reference · unapplied']], ['ok', 'warn']) +
          T.entryTbl([['1100', M1_INV, 0], ['1200', 0, M1_INV]]));
        side(a, 'taccounting-m1-side', 'Cash application', [['Reference on the transfer → automatic match.', 'taccounting-yes'], ['No reference → a person must match it; until then it waits as unapplied cash.', 'taccounting-warn'],
          'Japanese bank transfers carry the payer\'s name in katakana, so matching rules often compare names.']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4200 },
      { line: M1_N.at('h3', 'k1'), say: f('Open invoices are sorted into <b>aging buckets</b>. With {0} open and {1} of monthly sales, <b>DSO</b> is {2} days.', num(M1_AR), num(M1_SALES), M1_DSO), run: function (a) {
        m1Flow(a, 'o2c', 3);
        a.text('taccounting-m1-main', m1Age(true));
        side(a, 'taccounting-m1-side', 'Days sales outstanding', ['How many days of sales are still unpaid.', ['Sora Pharmacy is 75 days late: chase it before it becomes a bad debt.', 'taccounting-warn'],
          'Lower DSO = cash arrives sooner.']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4200 },
      { line: M1_N.at('h2', 'p1'), say: f('Money goes out through <b>procure-to-pay</b>. Kumo Labs orders {0} monitors at {1} each on purchase order PO-55.', M1_POQ, num(M1_PRICE)), run: function (a) {
        m1Flow(a, 'p2p', 1);
        a.text('taccounting-m1-main', hd('Purchase order PO-55') + tbl([['Field', ''], ['Value', '']], [['Supplier', 'Hikari Supply'], ['Item', 'Monitor'], ['Quantity', String(M1_POQ)],
          ['Unit price', num(M1_PRICE)], ['Amount', num(M1_POQ * M1_PRICE)], ['Approved by', 'Team lead']]) + T.small('Journal: no entry yet. A PO is a promise too.'));
        side(a, 'taccounting-m1-side', 'Procure-to-pay', ['Also called <b>P2P</b>; in Japanese 購買管理.', 'The approved PO fixes what, how many and at what price, <b>before</b> money is spent.']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4000 },
      { line: M1_N.at('p2'), say: f('The supplier\'s invoice says {0} monitors, but the warehouse received {1}. The <b>three-way match</b> fails and the invoice is blocked.', M1_INQ, M1_GRQ), run: function (a) {
        m1Flow(a, 'p2p', 3);
        a.text('taccounting-m1-main', m1Match(M1_INQ));
        side(a, 'taccounting-m1-side', 'Three-way match', ['PO = what we agreed. Receipt = what arrived. Invoice = what they ask.', [f('Paying as billed would overpay {0}.', T.yen((M1_INQ - M1_GRQ) * M1_PRICE)), 'taccounting-no'],
          'Systems allow a small tolerance (e.g. rounding) and block the rest.']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4200 },
      { line: M1_N.at('p3', 'k2'), say: f('The corrected invoice matches, so it posts: debit equipment, credit <b>payable</b> {0}. With {1} owed and {2} of monthly purchases, <b>DPO</b> is {3} days.', num(M1_POQ * M1_PRICE), num(M1_AP), num(M1_PURCH), M1_DPO), run: function (a) {
        m1Flow(a, 'p2p', 4);
        a.text('taccounting-m1-main', m1Match(M1_POQ) + T.entryTbl([['1500', M1_POQ * M1_PRICE, 0], ['2100', 0, M1_POQ * M1_PRICE]]));
        side(a, 'taccounting-m1-side', 'Pay on the due date', ['A <b>payment run</b> pays all matched invoices that are due.', f('DPO = {0} ÷ {1} × {2} = {3} days.', num(M1_AP), num(M1_PURCH), M1_DAYS, M1_DPO),
          'Paying late harms suppliers; paying early costs cash. Pay on the agreed date.']);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-side'));
      }, wait: 4400 },
      { line: M1_N.at('h4', 't1'), say: 'Both flows feed <b>subledgers</b> (who owes what) that roll up to GL <b>control accounts</b>. Their totals must always agree.', run: function (a) {
        m1Flow(a, 'o2c', -1); T.mark(a, M1_NODE, M1_NODE, 'taccounting-on'); T.wires(a, M1_WIRE, M1_WIRE);
        a.text('taccounting-m1-main', hd('Subledger = control account') + tbl([['Subledger', ''], ['Detail total', 'n'], ['GL account', ''], ['GL balance', 'n']], [
          ['AR (customers)', num(M1_AR), '1200', num(M1_AR)], ['AP (suppliers)', num(M1_AP), '2100', num(M1_AP)]], ['ok', 'ok']));
        a.text('taccounting-m1-tag', 'DSO 20 days · DPO 20 days · subledgers agree with the GL');
        side(a, 'taccounting-m1-side', 'Remember', ['Orders and POs are promises; invoices and payments make entries.', 'Three-way match stops overpayment.', ['Subledger totals = GL control accounts.', 'taccounting-yes']]);
        paint(a, M1_ALL, M1_NODE.concat('taccounting-m1-main taccounting-m1-tag taccounting-m1-side taccounting-m1-moral'));
      }, wait: 3800 }
    ]
  });

  /* ======================= 2. Systems map (sample architecture) ======================= */
  var M2_N = T.notes('accounting-systems-map', [
    ['h1', '# The accounting systems map'],
    ['a1', 'Source systems: billing, purchasing, payroll, expenses, bank'],
    ['a2', 'Master data: chart of accounts, tax codes, partners'],
    ['a3', 'Posting engine: business events → journal lines by rule'],
    ['a4', 'General ledger (GL): the single book of record'],
    ['a5', 'Reporting and BI: read the GL, never re-key it'],
    ['s0', ''],
    ['h2', '# Interfaces'],
    ['i1', '- Each batch carries a count and a control total'],
    ['i2', '- Each event has a unique id, so a resend is safe'],
    ['s1', ''],
    ['h3', '# Takeaway'],
    ['t1', 'One-way flow into the GL, with a control total at every hop']
  ]);
  /* source systems: [label, sub-label] */
  var M2_SRC = [['Billing', 'invoices'], ['Purchasing', 'supplier bills'], ['Payroll', 'salaries'], ['Expenses', 'staff claims'], ['Bank feed', 'statements']];
  var M2_CNT = 128, M2_TOT = 18400000, M2_LOST = 150000;
  T.check(M2_SRC.length === 5 && M2_TOT - M2_LOST === 18250000, 'accounting-systems-map');
  var M2_SN = T.ids('taccounting-m2-s', 5), M2_SW = T.ids('taccounting-m2-sw', 5);
  var M2_KEYS = ['taccounting-m2-md', 'taccounting-m2-pe', 'taccounting-m2-gl', 'taccounting-m2-bi'];
  var M2_W = ['taccounting-m2-w0', 'taccounting-m2-w1', 'taccounting-m2-w2'];
  var M2_ALL = M2_SN.concat(M2_KEYS, ['taccounting-m2-side', 'taccounting-m2-moral']);
  var M2_NODES = M2_SN.concat(M2_KEYS);
  var m2Pic = function (a, on, wires, hi, bad) {
    T.wires(a, M2_SW.concat(M2_W), wires);
    T.mark(a, M2_NODES, hi || [], 'taccounting-on');
    T.mark(a, M2_NODES, bad || [], 'taccounting-bad');
    paint(a, M2_ALL, on);
  };
  S.push({
    level: 'mid', id: 'accounting-systems-map', title: 'Systems Map: Sources, Posting and the GL', pillar: 'Systems', file: 'systems-map.md',
    tag: 'Most entries are made by <b>other systems</b>: a posting engine turns their events into journal lines, and control totals prove nothing was lost on the way.',
    code: M2_N.code,
    html: svg(M2_SW.map(function (id, k) { return wire(id, T.line(130, 48 + k * 72, 176, 190), {}); }).join('') +
      wire('taccounting-m2-w0', T.line(300, 190, 336, 190), {}) + wire('taccounting-m2-w1', T.line(403, 86, 403, 128), { cls: 'dashed' }) +
      wire('taccounting-m2-w2', T.line(403, 252, 403, 296), {})) +
      M2_SRC.map(function (s, k) { return I(M2_SN[k], 20, 20 + k * 72, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 110, h: 56, cls: 'taccounting-node blue hidden' }); }).join('') +
      I('taccounting-m2-md', 336, 20, '<b>Master data</b><small>accounts · tax codes · partners</small>', { w: 134, h: 66, cls: 'taccounting-node purple hidden' }) +
      I('taccounting-m2-pe', 176, 140, '<b>Posting engine</b><small>event → lines by rule</small>', { w: 124, h: 100, cls: 'taccounting-node amber hidden' }) +
      I('taccounting-m2-gl', 336, 128, '<b>General ledger</b><small>journal · balances</small>', { w: 134, h: 124, cls: 'taccounting-node green hidden' }) +
      I('taccounting-m2-bi', 336, 296, '<b>Reports &amp; BI</b><small>statements · KPIs</small>', { w: 134, h: 70, cls: 'taccounting-node gray hidden' }) +
      T.sideBox('taccounting-m2-side') +
      T.moral('taccounting-m2-moral', 0, 398, 800, 'One-way flow into the GL, with a control total at every hop'),
    steps: [
      { line: M2_N.at('h1', 'a1'), say: 'Kumo Labs runs five <b>source systems</b>. Each records business events (invoices, bills, salaries, claims, bank lines) in its own database.', run: function (a) {
        side(a, 'taccounting-m2-side', 'Where entries start', ['Accountants type very few entries by hand.', 'Billing, purchasing, payroll, expenses and the bank create most of them.', 'Each source keeps its own <b>detail</b>.']);
        m2Pic(a, M2_SN.concat('taccounting-m2-side'), [], M2_SN);
      }, wait: 3800 },
      { line: M2_N.at('a2'), say: 'All of them share <b>master data</b>: the chart of accounts, tax codes and the list of customers and suppliers.', run: function (a) {
        side(a, 'taccounting-m2-side', 'One master, many users', ['If billing and the GL disagree on a customer code or tax rate, entries break.', ['Keep one owner per master and push changes out from there.', 'taccounting-yes']]);
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-side'), [], ['taccounting-m2-md']);
      }, wait: 3800 },
      { line: M2_N.at('a3'), say: 'A <b>posting engine</b> receives each event and turns it into balanced journal lines using rules, not hand-typing.', run: function (a) {
        side(a, 'taccounting-m2-side', 'Posting engine', ['Japanese teams often call this 自動仕訳 (automatic journals).', 'It is the bridge between business data and accounting data.', 'Rules are configuration, so changes need review.']);
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-side'), M2_SW, ['taccounting-m2-pe']);
        a.send(M2_SN[0], 'taccounting-m2-pe', 'event');
      }, wait: 3800 },
      { line: M2_N.at('a3'), say: 'One rule in action: an "invoice issued" event for ¥500,000 becomes <b>debit 1200, credit 4100</b>, with customer and product kept as dimensions.', run: function (a) {
        a.text('taccounting-m2-side', hd('Rule: invoice issued') + tbl([['Event field', ''], ['Value', '']], [['type', 'invoice.issued'], ['amount', num(500000)], ['customer', 'C-12'], ['product', 'Support']]) +
          tbl([['Line', ''], ['Dr', 'n'], ['Cr', 'n']], [['1200 (cust C-12)', num(500000), ''], ['4100 (Support)', '', num(500000)]], ['', '']) + T.small('Tax lines are added in the Advanced level.'));
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-side'), M2_SW, ['taccounting-m2-pe', M2_SN[0]]);
      }, wait: 4200 },
      { line: M2_N.at('a4'), say: 'The lines land in the <b>general ledger</b>, the single book of record. It holds totals per account; the detail stays in the source.', run: function (a) {
        side(a, 'taccounting-m2-side', 'General ledger', ['Japanese: 総勘定元帳. Usually a module of an ERP.', 'Account 1200 shows one total; billing knows each customer.', ['A drill-down link (event id) lets users jump from a GL line to its source.', 'taccounting-yes']]);
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-gl taccounting-m2-side'), M2_SW.concat('taccounting-m2-w0 taccounting-m2-w1'), ['taccounting-m2-gl']);
        a.send('taccounting-m2-pe', 'taccounting-m2-gl', 'lines');
      }, wait: 4000 },
      { line: M2_N.at('h2', 'i1'), say: f('Every interface batch carries a <b>control total</b>. Billing sent {0} invoices worth {1}; the GL received the same, so the hop is proven.', M2_CNT, T.yen(M2_TOT)), run: function (a) {
        a.text('taccounting-m2-side', hd('Control totals · billing → GL') + tbl([['', ''], ['Count', 'n'], ['Amount', 'n']], [['Sent', String(M2_CNT), num(M2_TOT)], ['Received', String(M2_CNT), num(M2_TOT)]], ['', 'ok']) +
          T.li('Count and sum agree → the batch is complete.', 'taccounting-yes') + T.li('Checked automatically after every run, not at month-end.'));
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-gl taccounting-m2-side'), M2_SW.concat('taccounting-m2-w0 taccounting-m2-w1'), [M2_SN[0], 'taccounting-m2-gl']);
      }, wait: 4200 },
      { line: M2_N.at('i1', 'i2'), say: f('Next day a network error drops one event: {0} sent, {1} received, {2} missing. The check fails at once, and the event is <b>resent by its id</b>, so it cannot post twice.', M2_CNT, M2_CNT - 1, T.yen(M2_LOST)), run: function (a) {
        a.text('taccounting-m2-side', hd('Control totals · next run') + tbl([['', ''], ['Count', 'n'], ['Amount', 'n']], [['Sent', String(M2_CNT), num(M2_TOT)], ['Received', String(M2_CNT - 1), num(M2_TOT - M2_LOST)]], ['', 'bad']) +
          T.li(f('Gap: 1 event, {0}. Alert raised.', num(M2_LOST)), 'taccounting-no') + T.li('Resend with the same event id: the GL skips ids it already has.', 'taccounting-yes'));
        m2Pic(a, M2_SN.concat('taccounting-m2-md taccounting-m2-pe taccounting-m2-gl taccounting-m2-side'), M2_SW.concat('taccounting-m2-w0 taccounting-m2-w1'), [], ['taccounting-m2-pe']);
      }, wait: 4400 },
      { line: M2_N.at('a5'), say: '<b>Reports and BI</b> read from the GL. Nobody copies numbers into a spreadsheet by hand, so every report ties back to the ledger.', run: function (a) {
        side(a, 'taccounting-m2-side', 'Reporting', ['Statements, KPIs and tax returns all start from GL balances.', 'A data warehouse may copy the GL nightly for analysis.', ['Rule: reports read; they never write back.', 'taccounting-yes']]);
        m2Pic(a, M2_SN.concat(M2_KEYS, 'taccounting-m2-side'), M2_SW.concat(M2_W), ['taccounting-m2-bi']);
      }, wait: 4000 },
      { line: M2_N.at('h3', 't1'), say: 'The whole map flows <b>one way</b>: sources → posting engine → GL → reports, with shared master data and a control total at every hop.', run: function (a) {
        side(a, 'taccounting-m2-side', 'Remember', ['Sources keep the detail; the GL keeps the totals.', 'Rules, not people, make most entries.', ['Count + sum + unique id on every interface.', 'taccounting-yes']]);
        m2Pic(a, M2_SN.concat(M2_KEYS, 'taccounting-m2-side taccounting-m2-moral'), M2_SW.concat(M2_W), M2_NODES);
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Month-end close and its KPIs ======================= */
  var M3_N = T.notes('month-end-close', [
    ['h1', '# Month-end close (月次決算)'],
    ['c1', 'WD1: cut-off, close subledgers'],
    ['c2', 'WD2: reconcile bank and control accounts'],
    ['c3', 'WD3: adjusting entries (accruals, depreciation)'],
    ['c4', 'WD4: review changes, lock the period, report'],
    ['s0', ''],
    ['h2', '# Reconciliation'],
    ['r1', '- Two sources must agree, or every gap is explained'],
    ['s1', ''],
    ['h3', '# KPIs'],
    ['k1', '- Days to close, manual entries, late adjustments'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'A fast close is a list of small checks, run every month']
  ]);
  /* bank reconciliation, 31 May */
  var M3_BANK = 2350000, M3_GL = 2480000, M3_DIT = 300000, M3_OUT = 120000, M3_FEE = 2200, M3_UNREC = 52200;
  var M3_BADJ = M3_BANK + M3_DIT - M3_OUT, M3_GADJ = M3_GL - M3_FEE + M3_UNREC;
  var M3_EQUIP = 300000, M3_LIFE = 60, M3_DEP = M3_EQUIP / M3_LIFE;
  /* flux review: [account, April, May] */
  var M3_FLUX = [['5100', 200000, 200000], ['5200', 180000, 261000], ['5400', 20000, 20000]];
  var M3_PCT = Math.round((M3_FLUX[1][2] - M3_FLUX[1][1]) / M3_FLUX[1][1] * 100);
  var M3_DAYS = [9, 8, 8, 7, 5, 4], M3_MON = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May'];
  T.check(M3_BADJ === 2530000 && M3_GADJ === M3_BADJ && M3_DEP === 5000 && M3_PCT === 45 && M3_DAYS.length === M3_MON.length, 'month-end-close');
  var M3_CAL = [['WD1', 'Cut-off · close AR and AP', 'blue'], ['WD2', 'Reconcile bank and control accounts', 'purple'], ['WD3', 'Accruals · depreciation', 'amber'], ['WD4', 'Review · lock · report', 'green']];
  var M3_ALL = ['taccounting-m3-cal', 'taccounting-m3-main', 'taccounting-m3-tag', 'taccounting-m3-side', 'taccounting-m3-moral'];
  var m3Cal = function (on) {
    return '<div class="taccounting-grid" style="grid-template-columns:repeat(4,1fr)">' + M3_CAL.map(function (c, k) { return T.cell(c[0], '<span>' + c[1] + '</span>', c[2], on === k); }).join('') + '</div>';
  };
  var m3Rec = function () {
    return hd('Bank reconciliation · 31 May') + tbl([['Bank side', ''], ['Amount', 'n'], ['Book side', ''], ['Amount', 'n']], [
      ['Bank statement', num(M3_BANK), 'GL cash 1100', num(M3_GL)],
      ['+ deposit in transit', num(M3_DIT), '− bank charge not booked', num(M3_FEE)],
      ['− payment not yet cleared', num(M3_OUT), '+ receipt not booked', num(M3_UNREC)],
      ['Adjusted bank', num(M3_BADJ), 'Adjusted book', num(M3_GADJ)]], ['', '', '', 'tot ok']);
  };
  S.push({
    level: 'mid', id: 'month-end-close', title: 'Month-End Close and Its KPIs', pillar: 'Close', file: 'month-end-close.md',
    tag: 'Closing the month is a <b>calendar of checks</b>: cut-off, reconciliations, adjustments, review and lock, measured by how many working days it takes.',
    code: M3_N.code,
    html: I('taccounting-m3-cal', 20, 20, '', { w: 450, h: 96, cls: 'hidden' }) +
      I('taccounting-m3-main', 20, 128, '', { w: 450, h: 258, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-m3-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-m3-side') +
      T.moral('taccounting-m3-moral', 0, 398, 800, 'A fast close is a list of small checks, run every month'),
    steps: [
      { line: M3_N.at('h1', 'c1', 'c2', 'c3', 'c4'), say: 'Kumo Labs closes May in four <b>working days</b> (WD1–WD4). Each day has fixed tasks with an owner.', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(-1));
        a.text('taccounting-m3-main', hd('Close checklist (extract)') + tbl([['Task', ''], ['Owner', ''], ['Day', 'c']], [
          ['Stop May invoices and bills', 'Billing / AP', 'WD1'], ['Bank reconciliation', 'Accounting', 'WD2'], ['AR, AP vs GL', 'Accounting', 'WD2'],
          ['Accruals, depreciation', 'Accounting', 'WD3'], ['Change review', 'Controller', 'WD4'], ['Lock May', 'Controller', 'WD4']]));
        side(a, 'taccounting-m3-side', 'The close', ['Japanese: <b>月次決算</b> (monthly) and 年次決算 (year-end).', 'Same steps every month, so they can be listed, owned and automated.']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 3800 },
      { line: M3_N.at('c1'), say: '<b>Cut-off</b> puts each event in the right month. Work delivered on 31 May belongs to May even if it is invoiced on 2 June.', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(0));
        a.text('taccounting-m3-main', hd('Cut-off check') + tbl([['Event', ''], ['Happened', ''], ['Recorded', ''], ['Month', '']], [
          ['Support for Aoba Clinic', '31 May', '2 June', 'May'], ['Hosting bill', 'May use', '5 June', 'May'], ['Laptop ordered', '30 May', '—', 'June (on delivery)']], ['ok', 'ok', '']));
        side(a, 'taccounting-m3-side', 'Cut-off', ['The date of the <b>event</b> decides, not the date of the paperwork.', 'Then AR and AP subledgers are closed for May: new items go to June.']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4000 },
      { line: M3_N.at('c2', 'h2', 'r1'), say: f('The <b>bank reconciliation</b>: the bank says {0}, the GL says {1}. Four known items explain the gap, and both sides adjust to {2}.', num(M3_BANK), num(M3_GL), num(M3_BADJ)), run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(1));
        a.text('taccounting-m3-main', m3Rec());
        side(a, 'taccounting-m3-side', 'Reconciling items', ['Timing: a deposit not yet on the statement, a payment not yet cleared.', 'Missing in the books: a bank charge and a customer receipt.', ['Every yen of the gap has a reason.', 'taccounting-yes']]);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4400 },
      { line: M3_N.at('c2', 'r1'), say: 'The book-side items need entries: book the <b>bank charge</b> and the missing customer receipt. Timing items fix themselves next month.', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(1));
        a.text('taccounting-m3-main', hd('Entries from the reconciliation') + T.entryTbl([['5600', M3_FEE, 0], ['1100', 0, M3_FEE]], null, true) + T.entryTbl([['1100', M3_UNREC, 0], ['1200', 0, M3_UNREC]], null, true) +
          T.small('Subledgers too: AR detail 1,200,000 = GL 1200 · AP detail 600,000 = GL 2100'));
        side(a, 'taccounting-m3-side', 'Fix the books, not the bank', ['Only book-side items create entries.', ['An unexplained difference is never "plugged" to a random account.', 'taccounting-no']]);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4200 },
      { line: M3_N.at('c3'), say: f('<b>Adjusting entries</b>: accrue costs not yet billed and charge depreciation. The {0} server over {1} months costs {2} a month.', num(M3_EQUIP), M3_LIFE, num(M3_DEP)), run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(2));
        a.text('taccounting-m3-main', hd('Depreciation · May') + T.entryTbl([['5300', M3_DEP, 0], ['1510', 0, M3_DEP]]) +
          T.small(f('{0} ÷ {1} months = {2} per month (straight line, no residual value, for this example)', num(M3_EQUIP), M3_LIFE, num(M3_DEP))));
        side(a, 'taccounting-m3-side', 'Generated, not typed', ['A fixed-asset register computes depreciation for every asset.', 'Accrual schedules (from Foundations) post the rest.', 'Each generated batch carries its control total.']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4200 },
      { line: M3_N.at('c4'), say: f('<b>Flux review</b>: compare each account with last month. Hosting rose {0}%, above the 20% threshold, so someone must explain it before sign-off.', M3_PCT), run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(3));
        a.text('taccounting-m3-main', hd('Flux review · April vs May') + tbl([['Account', ''], ['April', 'n'], ['May', 'n'], ['Change', 'n']],
          M3_FLUX.map(function (r) { return [acc(r[0]), num(r[1]), num(r[2]), Math.round((r[2] - r[1]) / r[1] * 100) + '%']; }), ['', 'warn', '']) +
          T.small('Comment: new customer environment went live on 10 May (expected).'));
        side(a, 'taccounting-m3-side', 'Ask "why?"', ['Big swings reveal wrong accounts, missing accruals and double postings.', 'Set a rule, e.g. more than 20% and more than ¥50,000 → explain.']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4200 },
      { line: M3_N.at('c4'), say: 'Then the controller <b>locks May</b>. Any later posting dated May is rejected; corrections go into June with a reference.', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(3));
        a.text('taccounting-m3-main', hd('Period status') + tbl([['Period', ''], ['Status', ''], ['Posting', '']], [['April', 'Locked', 'Rejected'], ['May', 'Locked (WD4)', 'Rejected'], ['June', 'Open', 'Allowed']], ['', 'hi', 'ok']) +
          T.small('POST 2026-05-28 … → 409 period_locked'));
        side(a, 'taccounting-m3-side', 'Why lock?', ['Reports sent to management must not change behind their back.', ['Lock in the system, not by asking people to be careful.', 'taccounting-yes']]);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4000 },
      { line: M3_N.at('h3', 'k1'), say: f('The headline KPI is <b>days to close</b>. Automation and the checklist took Kumo Labs from {0} days in {1} to {2} in {3}.', M3_DAYS[0], M3_MON[0], M3_DAYS[5], M3_MON[5]), run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(-1));
        a.text('taccounting-m3-main', hd('Working days to close') + T.hbars(M3_MON.map(function (m, k) { return [m, M3_DAYS[k], k > 3 ? 'green' : 'amber', f('{0} days', M3_DAYS[k])]; }), 10, 200) +
          T.small('Other KPIs: share of manual entries · reconciliations done on time · adjustments after lock'));
        side(a, 'taccounting-m3-side', 'Close KPIs', ['<b>Days to close</b>: working days from month-end to locked numbers.', 'Fewer manual entries = fewer errors.', 'Adjustments after lock should be near zero.']);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-side');
      }, wait: 4200 },
      { line: M3_N.at('h4', 't1'), say: 'A fast close is not rushing. It is <b>small checks</b> (cut-off, reconciliations, flux, lock) done the same way every month.', run: function (a) {
        a.text('taccounting-m3-cal', m3Cal(-1));
        a.text('taccounting-m3-main', m3Rec());
        a.text('taccounting-m3-tag', 'May: closed in 4 working days · bank and subledgers reconciled · locked');
        side(a, 'taccounting-m3-side', 'Remember', ['Cut-off by event date.', 'Reconcile: two sources agree or every gap is explained.', ['Review, lock, then measure days to close.', 'taccounting-yes']]);
        paint(a, M3_ALL, 'taccounting-m3-cal taccounting-m3-main taccounting-m3-tag taccounting-m3-side taccounting-m3-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'order-to-cash': {
      facts: [['Order-to-cash (販売管理)', 'Order, delivery, invoice, collection and cash application'], ['Procure-to-pay (購買管理)', 'Request, purchase order, receipt, supplier invoice and payment'],
        ['Three-way match', 'PO, goods receipt and supplier invoice must agree before payment'], ['Control account', 'A GL account (e.g. 1200) whose balance equals the total of a subledger'],
        ['DSO / DPO', 'Days of sales still unpaid / days of purchases still unpaid']],
      pitfalls: ['Posting revenue when an order is saved instead of when it is delivered.', 'Allowing manual entries straight to the AR or AP control account, so the subledger no longer agrees.',
        'Paying supplier invoices without a receipt, which invites overbilling and fake invoices.', 'Leaving unapplied cash for months, which hides overdue customers.'],
      uses: ['ERP sales and purchasing modules post to the GL automatically at invoice and payment.', 'Treasury teams forecast cash from AR aging and the AP due list.'],
      interview: [{ q: 'The AR subledger and the GL account 1200 differ by ¥88,000. Where do you look?', a: 'Manual journals posted directly to 1200, invoices or receipts that failed to post to the GL, and timing (a subledger item dated in a different period). Fix the root cause and block direct posting to control accounts.' },
        { q: 'What does a three-way match protect against?', a: 'Paying for goods that were not ordered, not received, or billed at the wrong quantity or price. It is a preventive control, usually automated in the ERP with small tolerances.' }]
    },
    'accounting-systems-map': {
      facts: [['Source system', 'A system that records business events: billing, purchasing, payroll, expenses, bank'], ['Posting engine (自動仕訳)', 'Rules that turn events into balanced journal lines'],
        ['General ledger (総勘定元帳)', 'The single book of record, holding journal lines and balances'], ['Control total', 'Count and sum of a batch, compared on both sides of an interface'],
        ['Idempotency key', 'A unique event id so a resend does not post twice']],
      pitfalls: ['Interfaces without control totals: lost or duplicated events go unnoticed until the close.', 'Each system keeping its own copy of tax codes or customer codes, which drift apart.',
        'Reports built by re-keying GL numbers into spreadsheets, so they stop agreeing with the books.', 'Changing posting rules in production without review or testing.'],
      uses: ['ERP projects (SAP, Oracle and Japanese ERPs) spend much of their effort on interfaces and posting rules.', 'Auditors trace a sample of GL lines back to source documents through the event id.'],
      interview: [{ q: 'How do you make an interface into the GL safe to retry?', a: 'Give every event a unique id and store it on the journal; the GL rejects ids it already has. Add count and amount control totals per batch, check them automatically, and alert on any gap.' }]
    },
    'month-end-close': {
      facts: [['Month-end close (月次決算)', 'Finalising a month\'s books: cut-off, reconciliations, adjustments, review, lock'], ['Cut-off', 'Recording each event in the period in which it happened'],
        ['Bank reconciliation', 'Explaining every difference between the bank statement and the cash account'], ['Flux analysis', 'Reviewing large changes in account balances against last period or budget'],
        ['Days to close', 'Working days from period end until the numbers are locked']],
      pitfalls: ['Plugging an unexplained reconciliation difference to a suspense or miscellaneous account and forgetting it.', 'Leaving the period open so late entries change reports already sent.',
        'Doing all reconciliations on the last day instead of continuously during the month.', 'Measuring only speed, so quality (late adjustments) gets worse.'],
      uses: ['Close-management tools track the checklist, owners and evidence for each task.', 'Auditors review reconciliations and period-lock settings as key controls.'],
      interview: [{ q: 'How would you shorten a nine-day close?', a: 'Map the tasks and their order, move reconciliations and accruals into the month (continuous accounting), automate subledger postings and control totals, set flux thresholds, and lock periods in the system. Track days to close and late adjustments together.' }]
    }
  });
})();
