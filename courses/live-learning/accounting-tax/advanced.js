/* Accounting, Audit & Tax for System Builders track: Advanced lessons (level 'adv'):
 * Japan's consumption tax and the qualified invoice system, J-SOX and internal controls, and digital
 * records, e-invoicing and AI in accounting.
 * Same conventions as core.js (reuses window.TACC): notes lines found by key, every step paints its full end
 * state, numbers from fixed data with checks that throw, sentences with numbers built with f('text {0}', v).
 * Laws are described at the level of structure, as of December 2026. People, companies and figures are
 * fictional examples. General education, not accounting, tax or legal advice.
 * CSS: shared kit in core.css; this level's extras in advanced.css (prefix taccounting-). */
(function () {
  'use strict';
  var T = window.TACC;
  var I = T.I;
  var f = T.f, num = T.num, hd = T.hd, paint = T.paint, side = T.side, tbl = T.tbl;

  T.ACC['5500'] = 'Meeting expense';
  var S = [];

  /* ======================= 1. Consumption tax and the invoice system ======================= */
  var V1_N = T.notes('consumption-tax-invoice', [
    ['h1', '# Consumption tax (消費税)'],
    ['r1', 'Standard rate 10% · reduced rate 8%'],
    ['r2', '- 8%: food and drink (not eating in, not alcohol), subscribed newspapers'],
    ['r3', '- Each business pays output tax minus input tax'],
    ['s0', ''],
    ['h2', '# Qualified invoice system (インボイス制度)'],
    ['q1', 'Since 1 October 2023'],
    ['q2', '- Registered issuers have a number: T + 13 digits'],
    ['q3', '- Invoice shows amounts and tax per rate'],
    ['q4', '- Tax is rounded once per rate per invoice'],
    ['q5', '- Input tax needs a qualified invoice to be deducted'],
    ['s1', ''],
    ['h3', '# In the system'],
    ['y1', '- Tax code on every line; check supplier numbers'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Tax is data: a rate, a code and a number on every line']
  ]);
  /* invoice from Hinata Foods to Kumo Labs: [item, qty, unit price, rate %] */
  var V1_ITEMS = [['Lunch boxes', 7, 1183, 8], ['Green tea', 9, 147, 8], ['Fruit platter', 3, 411, 8], ['Event setup service', 1, 5500, 10]];
  var v1Amt = function (it) { return it[1] * it[2]; };
  var v1Base = function (rate) { return T.sum(V1_ITEMS.filter(function (it) { return it[3] === rate; }).map(v1Amt)); };
  var V1_B8 = v1Base(8), V1_B10 = v1Base(10);
  var V1_T8 = Math.floor(V1_B8 * 8 / 100), V1_T10 = Math.floor(V1_B10 * 10 / 100);
  var V1_LINE8 = T.sum(V1_ITEMS.filter(function (it) { return it[3] === 8; }).map(function (it) { return Math.floor(v1Amt(it) * 8 / 100); }));
  var V1_TAX = V1_T8 + V1_T10, V1_TOTAL = V1_B8 + V1_B10 + V1_TAX;
  /* value chain: supplier sells to Kumo Labs, Kumo Labs sells to a customer (tax-excluded) */
  var V1_S1 = 300000, V1_S2 = 1000000;
  var V1_P1 = V1_S1 / 10, V1_P2 = V1_S2 / 10 - V1_S1 / 10;
  /* one quarter's return (simplified): taxable sales, qualified purchases, purchases from an unregistered supplier (tax-included) */
  var V1_SALES = 18000000, V1_QPUR = 6000000, V1_UNREG = 1100000;
  var V1_OUT = V1_SALES / 10, V1_IN = V1_QPUR / 10, V1_UNTAX = V1_UNREG / 11, V1_UNDED = V1_UNTAX * 50 / 100;
  var V1_NET = V1_OUT - V1_IN - V1_UNDED;
  T.check(V1_B8 === 10837 && V1_B10 === 5500 && V1_T8 === 866 && V1_LINE8 === 865 && V1_T10 === 550 && V1_TAX === 1416 && V1_TOTAL === 17753, 'consumption-tax-invoice invoice');
  T.check(V1_P1 + V1_P2 === V1_S2 / 10 && V1_P2 === 70000 && V1_UNTAX === 100000 && V1_UNDED === 50000 && V1_NET === 1150000, 'consumption-tax-invoice return');
  var V1_ALL = ['taccounting-v1-main', 'taccounting-v1-tag', 'taccounting-v1-side', 'taccounting-v1-moral'];
  var v1Doc = function (marks) {
    var m = function (k) { return marks ? '<b class="taccounting-mk">' + k + '</b> ' : ''; };
    var rows = V1_ITEMS.map(function (it) { return [it[0] + (it[3] === 8 ? ' ※' : ''), String(it[1]), num(it[2]), num(v1Amt(it))]; });
    return '<div class="taccounting-doc amber" style="height:100%">' +
      '<div class="hd">' + m('1') + 'Invoice HF-2611 · Hinata Foods · T1234567890123</div>' +
      m('2') + 'Date: 2026-11-20 · ' + m('6') + 'To: Kumo Labs K.K.' +
      tbl([['Item', ''], ['Qty', 'n'], ['Unit', 'n'], ['Amount', 'n']], rows) +
      tbl([['Rate', ''], ['Amount', 'n'], ['Tax', 'n']], [[m('4') + '8% ※', num(V1_B8), m('5') + num(V1_T8)], ['10%', num(V1_B10), num(V1_T10)],
        ['Total (tax included)', '', num(V1_TOTAL)]], ['', '', 'tot']) +
      '<div class="taccounting-small">' + m('3') + '※ = reduced-rate item</div></div>';
  };
  S.push({
    level: 'adv', id: 'consumption-tax-invoice', title: 'Consumption Tax and the Invoice System', pillar: 'Consumption tax', file: 'consumption-tax.md',
    tag: 'Japan\'s consumption tax is collected at every step of the chain, and since October 2023 a <b>qualified invoice</b> is what lets a buyer deduct the tax it paid.',
    code: V1_N.code,
    html: I('taccounting-v1-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-v1-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-v1-side') +
      T.moral('taccounting-v1-moral', 0, 398, 800, 'Tax is data: a rate, a code and a number on every line'),
    steps: [
      { line: V1_N.at('h1', 'r1', 'r2'), say: 'Consumption tax has two rates: <b>10%</b> standard and <b>8%</b> reduced, mainly for food and drink to take away and for subscribed newspapers.', run: function (a) {
        a.text('taccounting-v1-main', hd('Which rate?') + tbl([['Item', ''], ['Rate', 'c']], [
          ['Software, services, hosting', '10%'], ['Lunch boxes to take away', '8%'], ['The same lunch eaten in a restaurant', '10%'], ['Beer and other alcohol', '10%'],
          ['Newspaper subscription (2+ issues a week)', '8%'], ['Event setup service', '10%']], ['', 'hi', '', '', 'hi', '']));
        side(a, 'taccounting-v1-side', 'Two rates since 2019', ['The 10% includes a local part (7.8% national + 2.2% local).', 'The reduced rate means one invoice can mix rates, so systems need a <b>tax code per line</b>.']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4000 },
      { line: V1_N.at('r3'), say: f('Tax is paid on the <b>value added</b> at each step. The supplier pays {0}; Kumo Labs pays {1} output tax minus {0} input tax = {2}.', num(V1_P1), num(V1_S2 / 10), num(V1_P2)), run: function (a) {
        a.text('taccounting-v1-main', hd('Who pays what (10% items)') + tbl([['Step', ''], ['Sells for', 'n'], ['Output tax', 'n'], ['Input tax', 'n'], ['Pays', 'n']], [
          ['Supplier → Kumo Labs', num(V1_S1), num(V1_P1), '0', num(V1_P1)], ['Kumo Labs → customer', num(V1_S2), num(V1_S2 / 10), num(V1_P1), num(V1_P2)],
          ['Total paid to the state', '', '', '', num(V1_P1 + V1_P2)]], ['', '', 'tot ok']) +
          T.small(f('{0} = 10% of the final price {1}: the end customer bears the tax.', num(V1_P1 + V1_P2), num(V1_S2))));
        side(a, 'taccounting-v1-side', 'Output minus input', ['<b>Output tax</b> (仮受消費税): tax you charge customers.', '<b>Input tax</b> (仮払消費税): tax you paid suppliers.', 'Each business pays only the difference.']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('h2', 'q1', 'q2'), say: 'Since <b>1 October 2023</b>, the buyer can deduct input tax only with a <b>qualified invoice</b> from a registered issuer, whose number is "T" plus 13 digits.', run: function (a) {
        a.text('taccounting-v1-main', v1Doc(false));
        side(a, 'taccounting-v1-side', 'Qualified invoice', ['Japanese: 適格請求書, the "invoice system" (インボイス制度).', 'Issuers register with the tax office; registered numbers can be looked up on the National Tax Agency\'s public site.',
          'This example and its number are fictional.']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4200 },
      { line: V1_N.at('q2', 'q3'), say: 'A qualified invoice must show <b>six things</b>: issuer and number, date, items with reduced-rate marks, amounts by rate, tax by rate, and the buyer.', run: function (a) {
        a.text('taccounting-v1-main', v1Doc(true));
        side(a, 'taccounting-v1-side', 'Required items', ['<b class="taccounting-mk">1</b> issuer name + registration number · <b class="taccounting-mk">2</b> transaction date', '<b class="taccounting-mk">3</b> items, reduced-rate items marked · <b class="taccounting-mk">4</b> total per rate with the rate',
          '<b class="taccounting-mk">5</b> consumption tax per rate · <b class="taccounting-mk">6</b> buyer name', ['A missing item = the buyer may lose the deduction.', 'taccounting-warn']]);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('q4'), say: f('<b>Rounding</b>: tax is computed once per rate on each invoice. Rounding each line and adding gives {0}; the rule gives {1}.', num(V1_LINE8), num(V1_T8)), run: function (a) {
        var rows = V1_ITEMS.filter(function (it) { return it[3] === 8; }).map(function (it) { return [it[0], num(v1Amt(it)), (v1Amt(it) * 8 / 100).toFixed(2), num(Math.floor(v1Amt(it) * 8 / 100))]; });
        rows.push(['Sum of rounded lines', num(V1_B8), '', num(V1_LINE8)]);
        rows.push(['Once per rate (the rule)', num(V1_B8), (V1_B8 * 8 / 100).toFixed(2), num(V1_T8)]);
        a.text('taccounting-v1-main', hd('8% items: two ways to round down') + tbl([['Line', ''], ['Amount', 'n'], ['8% exact', 'n'], ['Rounded', 'n']], rows, ['', '', '', 'bad', 'ok']) +
          T.small('Round down, up or to nearest: the issuer chooses. Once per rate per invoice is the rule.'));
        side(a, 'taccounting-v1-side', 'A one-yen bug', ['Many old billing systems rounded per line.', [f('Here that gives {0} instead of {1}: the invoice is wrong.', num(V1_LINE8), num(V1_T8)), 'taccounting-no'],
          'Fixing this was a common task in invoice-system projects.']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('q5', 'y1'), say: f('Kumo Labs books the bill: the expense without tax, <b>input tax {0}</b> to account 1400, and {1} payable.', num(V1_TAX), num(V1_TOTAL)), run: function (a) {
        a.text('taccounting-v1-main', hd('Booking invoice HF-2611') + T.entryTbl([['5500', V1_B8 + V1_B10, 0], ['1400', V1_TAX, 0], ['2100', 0, V1_TOTAL]]) +
          T.small('Lines carry tax codes: "purchase 8% qualified", "purchase 10% qualified".'));
        side(a, 'taccounting-v1-side', 'Tax-excluded booking', ['Expense = amount without tax; tax goes to its own account.', 'The tax code on each line feeds the tax return later.', ['Keep the invoice (paper or electronic) as evidence.', 'taccounting-yes']]);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4200 },
      { line: V1_N.at('q5'), say: 'Buying from an <b>unregistered</b> supplier? A transition rule still allows part of the deduction: 80% until September 2026, then <b>50%</b> until September 2029, then none.', run: function (a) {
        a.text('taccounting-v1-main', hd('Deductible share of tax paid to unregistered suppliers') + T.hbars([['Oct 2023 – Sep 2026', 80, 'green', '80%'], ['Oct 2026 – Sep 2029', 50, 'amber', '50%'], ['From Oct 2029', 0, 'red', '0%']], 100, 200) +
          T.small('Today (December 2026) the 50% step applies.'));
        side(a, 'taccounting-v1-side', 'Why it matters', ['Freelancers and small firms below the ¥10 million threshold may stay unregistered.', 'Each step down raises the buyer\'s real cost.', 'Systems must tag each supplier as registered or not.']);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('r3', 'q5'), say: f('The quarter\'s return (simplified): output {0} minus input {1} minus 50% of {2} from an unregistered supplier = <b>{3}</b> to pay.', num(V1_OUT), num(V1_IN), num(V1_UNTAX), num(V1_NET)), run: function (a) {
        a.text('taccounting-v1-main', hd('Consumption tax for the period (simplified)') + tbl([['Item', ''], ['Base', 'n'], ['Tax', 'n']], [
          ['Output: taxable sales 10%', num(V1_SALES), num(V1_OUT)], ['Input: qualified purchases', num(V1_QPUR), '−' + num(V1_IN)],
          ['Input: unregistered, 50% of tax', num(V1_UNREG), '−' + num(V1_UNDED)], ['Tax to pay', '', num(V1_NET)]], ['', '', 'warn', 'tot ok']) +
          T.small('Real returns split national and local parts; the idea is the same.'));
        side(a, 'taccounting-v1-side', 'From the ledger', ['Sum by tax code: output lines, input lines with qualified invoices, input lines without.', ['No tax code = the line cannot be placed in the return.', 'taccounting-no']]);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-side');
      }, wait: 4400 },
      { line: V1_N.at('h3', 'y1', 'h4', 't1'), say: 'For system builders the invoice system is a <b>data</b> problem: a tax code on every line, registration numbers in the partner master, and rounding once per rate.', run: function (a) {
        a.text('taccounting-v1-main', v1Doc(false));
        a.text('taccounting-v1-tag', f('8%: {0} + tax {1} · 10%: {2} + tax {3} · total {4}', num(V1_B8), num(V1_T8), num(V1_B10), num(V1_T10), num(V1_TOTAL)));
        side(a, 'taccounting-v1-side', 'Build list', ['Partner master: registration number, status, checked date.', 'Billing: per-rate totals, tax once per rate, required items.', ['Purchasing: tax code per line, flag unregistered suppliers.', 'taccounting-yes']]);
        paint(a, V1_ALL, 'taccounting-v1-main taccounting-v1-tag taccounting-v1-side taccounting-v1-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. J-SOX and internal controls ======================= */
  var V2_N = T.notes('jsox-internal-control', [
    ['h1', '# J-SOX (内部統制報告制度)'],
    ['j1', 'Listed companies assess internal control over financial reporting'],
    ['j2', '- Management reports; an external auditor audits the report'],
    ['s0', ''],
    ['h2', '# Controls'],
    ['c1', '- Risk → control → evidence (risk control matrix)'],
    ['c2', '- Preventive or detective · manual or automated'],
    ['c3', '- Segregation of duties: no one person does it all'],
    ['c4', '- IT general controls: access, change, operations'],
    ['s1', ''],
    ['h3', '# Testing'],
    ['e1', '- Sample, find exceptions, judge how severe'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'Roles, approvals and logs make a system auditable']
  ]);
  var V2_LAYERS = [['Company-level controls', 'Tone at the top, ethics, risk assessment', 'purple'], ['Process controls', 'Approvals, matches, reconciliations', 'blue'],
    ['IT general controls (ITGC)', 'Access, change management, operations', 'amber'], ['IT application controls', 'Automated checks inside a system', 'green']];
  var V2_DUTY = ['Create vendor', 'Enter invoice', 'Approve payment', 'Release payment'];
  /* user -> duties held (1 = yes) */
  var V2_USERS = [['Sato', [1, 0, 0, 1]], ['Kimura', [0, 1, 0, 0]], ['Tanaka', [0, 0, 1, 0]]];
  var V2_FIX = [['Sato', [1, 0, 0, 0]], ['Kimura', [0, 1, 0, 0]], ['Tanaka', [0, 0, 1, 1]]];
  /* conflicting pairs of duties */
  var V2_CONF = [[0, 3], [0, 2], [1, 2]];
  var v2Conf = function (d) { return V2_CONF.some(function (p) { return d[p[0]] && d[p[1]]; }); };
  var V2_POP = 1040, V2_SAMPLE = 25, V2_EXC = 1;
  var V2_CHG = [['CHG-301', 'Add tax code 8% (purchase)', 'TCK-88', 'Approved'], ['CHG-302', 'Fix report layout', 'TCK-91', 'Approved'], ['CHG-303', 'Edit posting rule for refunds', '—', 'None']];
  T.check(V2_USERS.filter(function (u) { return v2Conf(u[1]); }).length === 1 && V2_FIX.filter(function (u) { return v2Conf(u[1]); }).length === 0 &&
    V2_CHG.filter(function (c) { return c[2] === '—'; }).length === 1 && V2_SAMPLE === 25 && V2_EXC === 1, 'jsox-internal-control');
  var V2_ALL = ['taccounting-v2-main', 'taccounting-v2-tag', 'taccounting-v2-side', 'taccounting-v2-moral'];
  var v2Sod = function (users) {
    var rows = users.map(function (u) { return [u[0]].concat(u[1].map(function (x) { return x ? '●' : ''; })); });
    return hd('Who can do what (payments)') + '<div class="taccounting-wrap">' + tbl([['User', '']].concat(V2_DUTY.map(function (d) { return [d, 'c']; })), rows, function (k) { return v2Conf(users[k][1]) ? 'bad' : 'ok'; }) + '</div>';
  };
  S.push({
    level: 'adv', id: 'jsox-internal-control', title: 'J-SOX and Internal Controls', pillar: 'Audit', file: 'jsox.md',
    tag: 'Under J-SOX a listed company must show that its controls over financial reporting work, and many of those controls live <b>inside the systems</b> you build.',
    code: V2_N.code,
    html: I('taccounting-v2-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-v2-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-v2-side') +
      T.moral('taccounting-v2-moral', 0, 398, 800, 'Roles, approvals and logs make a system auditable'),
    steps: [
      { line: V2_N.at('h1', 'j1', 'j2'), say: '<b>J-SOX</b> is Japan\'s internal control reporting system for listed companies, under the Financial Instruments and Exchange Act, in force since 2008.', run: function (a) {
        a.text('taccounting-v2-main', hd('Who does what each year') + tbl([['Who', ''], ['Does', '']], [
          ['Management', 'Assesses its controls and files an internal control report'], ['External auditor', 'Audits that report alongside the financial statements'],
          ['Internal audit', 'Often runs the tests for management'], ['System teams', 'Provide roles, logs and change records as evidence']]));
        side(a, 'taccounting-v2-side', 'J-SOX in one line', ['Japanese: 内部統制報告制度, often called J-SOX after the US Sarbanes-Oxley Act.', 'Goal: reliable financial reports.', 'The standards were revised in 2023.']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('h2'), say: 'Controls come in <b>layers</b>: company-wide culture, process steps, IT general controls and automated checks inside applications.', run: function (a) {
        a.text('taccounting-v2-main', hd('Four layers') + '<div class="taccounting-grid">' + V2_LAYERS.map(function (l) { return T.cell(l[0], '<span>' + l[1] + '</span>', l[2], false); }).join('') + '</div>');
        side(a, 'taccounting-v2-side', 'Where IT fits', ['Automated controls (a three-way match) are only trusted if the <b>IT general controls</b> around them work.', 'So auditors test both.']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4000 },
      { line: V2_N.at('c1'), say: 'A <b>risk control matrix</b> links each risk to the controls that cover it. Risk: money paid to a fake supplier. Three controls stand in the way.', run: function (a) {
        a.text('taccounting-v2-main', hd('Risk control matrix (extract)') + tbl([['Control', ''], ['Type', ''], ['Evidence', '']], [
          ['C1 New or changed vendors need approval', 'Manual · preventive', 'Approval record'], ['C2 Three-way match before payment', 'Automated · preventive', 'System setting + test'],
          ['C3 Weekly review of new vendors', 'Manual · detective', 'Signed review list']], ['hi', 'hi', 'hi']) + T.small('Risk R1: payment to a fake or wrong supplier'));
        side(a, 'taccounting-v2-side', 'Risk → control → evidence', ['Japanese teams call it RCM (リスクコントロールマトリクス).', ['No evidence = the control did not happen, as far as the auditor knows.', 'taccounting-warn']]);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('c2'), say: '<b>Preventive</b> controls stop an error before it posts; <b>detective</b> ones find it afterwards. Automated controls run every time, the same way.', run: function (a) {
        a.text('taccounting-v2-main', hd('Two questions about every control') + '<div class="taccounting-grid" style="grid-template-columns:1fr 1fr">' +
          T.cell('Preventive · automated', '<span>Block unbalanced entries; three-way match</span>', 'green', true) + T.cell('Preventive · manual', '<span>Manager approves a payment</span>', 'blue', false) +
          T.cell('Detective · automated', '<span>Alert on duplicate invoices</span>', 'amber', false) + T.cell('Detective · manual', '<span>Monthly reconciliation review</span>', 'purple', false) + '</div>');
        side(a, 'taccounting-v2-side', 'Why automate', ['A manual control needs a sample of evidence every year.', ['An automated control, with good ITGC, can be tested once and relied on.', 'taccounting-yes']]);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('c3'), say: '<b>Segregation of duties</b>: Sato can both create a vendor and release payments. One person could invent a supplier and pay it.', run: function (a) {
        a.text('taccounting-v2-main', v2Sod(V2_USERS) + T.small('Conflicts: create vendor + release or approve payment · enter invoice + approve payment'));
        side(a, 'taccounting-v2-side', 'A conflict', [['Sato: create vendor + release payment.', 'taccounting-no'], 'No single person should start, approve and complete the same money flow.']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('c3'), say: 'The fix: move "release payment" to Tanaka, and let the system <b>refuse</b> any role change that recreates a conflicting pair.', run: function (a) {
        a.text('taccounting-v2-main', v2Sod(V2_FIX) + T.small('Rule in the access system: block conflicting pairs; log every role change'));
        side(a, 'taccounting-v2-side', 'Fixed by design', [['No user holds a conflicting pair.', 'taccounting-yes'], 'Small team? Use a <b>compensating control</b>: a second person reviews every payment Sato releases.']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4200 },
      { line: V2_N.at('c4'), say: 'IT general controls cover <b>change management</b>. CHG-303 edited a posting rule with no ticket or approval, so the automated control it touches cannot be relied on.', run: function (a) {
        a.text('taccounting-v2-main', hd('Production changes · October') + tbl([['Change', ''], ['What', ''], ['Ticket', ''], ['Approval', '']], V2_CHG.map(function (c) { return c; }), ['ok', 'ok', 'bad']) +
          T.small('Also tested: who has admin access, and whether batch jobs ran and failures were handled.'));
        side(a, 'taccounting-v2-side', 'ITGC', ['<b>Access</b>: right people, reviewed regularly.', '<b>Change</b>: ticket, test, approval, then deploy.', '<b>Operations</b>: jobs monitored, backups restored.']);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4400 },
      { line: V2_N.at('h3', 'e1'), say: f('Testing: the auditor samples {0} of {1} payment approvals and finds {2} where the requester approved their own payment. Now the deficiency is judged.', V2_SAMPLE, num(V2_POP), V2_EXC), run: function (a) {
        a.text('taccounting-v2-main', hd('Test of control C4: payment approval') + tbl([['Item', ''], ['Value', 'n']], [['Population (a year)', num(V2_POP)], ['Sample tested', String(V2_SAMPLE)],
          ['Exceptions', String(V2_EXC)], ['Result', 'Deficiency']], ['', '', 'bad', 'warn']) + T.small('Sample sizes come from the audit approach; 25 is a common example for frequent controls.'));
        side(a, 'taccounting-v2-side', 'How bad is it?', ['A <b>deficiency</b> is fixed and retested.', ['If it could lead to a material misstatement, it is a <b>material weakness</b> (開示すべき重要な不備), disclosed in the report.', 'taccounting-no']]);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-side');
      }, wait: 4400 },
      { line: V2_N.at('h4', 't1'), say: 'For builders, J-SOX means <b>roles, approvals, change records and logs</b> designed in from day one, so evidence is a report, not a hunt.', run: function (a) {
        a.text('taccounting-v2-main', v2Sod(V2_FIX));
        a.text('taccounting-v2-tag', 'Controls designed in · evidence produced by the system');
        side(a, 'taccounting-v2-side', 'Remember', ['Map risks to controls and evidence.', 'Prefer automated, preventive controls; protect them with ITGC.', ['Segregate duties in the role design.', 'taccounting-yes']]);
        paint(a, V2_ALL, 'taccounting-v2-main taccounting-v2-tag taccounting-v2-side taccounting-v2-moral');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Digital records, e-invoices and AI ======================= */
  var V3_N = T.notes('digital-records-ai', [
    ['h1', '# Electronic Bookkeeping Act (電子帳簿保存法)'],
    ['d1', '- Electronic books · scanned paper · electronic transactions'],
    ['d2', '- Since 2024: electronic transaction data stays electronic'],
    ['d3', '- Keep it unaltered and searchable by date, amount, partner'],
    ['s0', ''],
    ['h2', '# E-invoicing'],
    ['e1', '- Peppol: structured invoices between access points'],
    ['s1', ''],
    ['h3', '# AI in accounts payable'],
    ['a1', '- Read, suggest account and tax code, match, flag'],
    ['a2', '- Route by confidence; people approve'],
    ['a3', '- Test a sample, log the model version'],
    ['s2', ''],
    ['h4', '# Takeaway'],
    ['t1', 'AI proposes, controls decide, records prove']
  ]);
  var V3_N_INV = 1000;
  /* confidence routing: [band, count, minutes each, tone] */
  var V3_BANDS = [['High (≥ 0.95)', 700, 0.5, 'green'], ['Medium (0.70–0.95)', 250, 3, 'amber'], ['Low (< 0.70)', 50, 10, 'red']];
  var V3_COUNT = T.sum(V3_BANDS.map(function (b) { return b[1]; }));
  var V3_MANUAL = V3_N_INV * 6, V3_NEW = T.sum(V3_BANDS.map(function (b) { return b[1] * b[2]; }));
  var V3_SAMPLE = 50, V3_WRONG = 1, V3_ERR = V3_WRONG / V3_SAMPLE * 100;
  T.check(V3_COUNT === V3_N_INV && V3_MANUAL === 6000 && V3_NEW === 1600 && V3_ERR === 2, 'digital-records-ai');
  var V3_ALL = ['taccounting-v3-main', 'taccounting-v3-tag', 'taccounting-v3-side', 'taccounting-v3-moral'];
  var v3Flow = function (cells, on) {
    return '<div class="taccounting-flow">' + cells.map(function (c, k) { return (k ? '<i>→</i>' : '') + T.cell(c[0], '<span>' + c[1] + '</span>', c[2], on === k); }).join('') + '</div>';
  };
  var V3_PIPE = [['Capture', 'PDF or e-invoice', 'blue'], ['Read', 'fields extracted', 'blue'], ['Suggest', 'account + tax code', 'purple'], ['Match', 'PO and receipt', 'amber'], ['Approve', 'a person signs off', 'green']];
  S.push({
    level: 'adv', id: 'digital-records-ai', title: 'Digital Records, E-Invoices and AI', pillar: 'Digital & AI', file: 'digital-ai.md',
    tag: 'Japanese law now expects electronic records to stay electronic, structured e-invoices are spreading, and AI can code invoices, <b>if controls stay in charge</b>.',
    code: V3_N.code,
    html: I('taccounting-v3-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-v3-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-v3-side') +
      T.moral('taccounting-v3-moral', 0, 398, 800, 'AI proposes, controls decide, records prove'),
    steps: [
      { line: V3_N.at('h1', 'd1'), say: 'The <b>Electronic Bookkeeping Act</b> sets rules for keeping tax records digitally, in three groups.', run: function (a) {
        a.text('taccounting-v3-main', hd('Three groups of records') + '<div class="taccounting-grid">' +
          T.cell('Electronic books and documents', '<span>Ledgers and invoices you create in your own system</span>', 'blue', false) +
          T.cell('Scanned paper', '<span>Paper receipts scanned under set conditions</span>', 'purple', false) +
          T.cell('Electronic transactions', '<span>Invoices and receipts received or sent as data: PDF by email, web downloads, EDI</span>', 'amber', true) + '</div>');
        side(a, 'taccounting-v3-side', 'Electronic Bookkeeping Act', ['Japanese: <b>電子帳簿保存法</b> (often 電帳法).', 'The third group affects almost every company.']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4000 },
      { line: V3_N.at('d2', 'd3'), say: 'Since <b>January 2024</b>, data received electronically must be kept electronically: printing a PDF invoice and filing the paper is no longer enough.', run: function (a) {
        a.text('taccounting-v3-main', hd('Invoice archive · searchable') + tbl([['Date', ''], ['Partner', ''], ['Amount', 'n'], ['File', '']], [
          ['2026-11-05', 'Hikari Supply', num(300000), 'HS-907.pdf'], ['2026-11-20', 'Hinata Foods', num(17753), 'HF-2611.pdf'], ['2026-11-28', 'Nagi Cloud', num(261000), 'NC-1130.xml']], ['', 'hi', '']) +
          T.small('Search keys: transaction date, amount, partner (ranges and combinations)'));
        side(a, 'taccounting-v3-side', 'Two duties', ['<b>Authenticity</b>: show the record was not altered.', '<b>Searchability</b>: find it by date, amount and partner.', 'Small businesses get some relief; check the current rules.']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('d3'), say: 'Authenticity can come from a <b>time stamp</b>, a system that keeps every change in a history, or written internal rules for corrections.', run: function (a) {
        a.text('taccounting-v3-main', hd('Ways to show a record was not altered') + '<div class="taccounting-grid">' +
          T.cell('Time stamp', '<span>A trusted time stamp on the file soon after receipt</span>', 'blue', false) +
          T.cell('Change history in the system', '<span>Edits and deletions are blocked or every version is kept</span>', 'green', true) +
          T.cell('Internal rules', '<span>A written procedure for corrections, followed and evidenced</span>', 'gray', false) + '</div>');
        side(a, 'taccounting-v3-side', 'For builders', [['Store files write-once; keep versions; log who did what.', 'taccounting-yes'], 'The same design also serves J-SOX evidence.']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('h2', 'e1'), say: 'A PDF still needs a person or a reader to type it in. <b>Peppol</b> e-invoices are structured data sent between certified access points: the four-corner model.', run: function (a) {
        a.text('taccounting-v3-main', hd('Peppol four-corner model') + v3Flow([['1 Seller', 'billing system', 'blue'], ['2 Access point', 'seller\'s provider', 'purple'], ['3 Access point', 'buyer\'s provider', 'purple'], ['4 Buyer', 'AP system', 'green']], -1) +
          T.small('Japan\'s standard for Peppol invoices is JP PINT, managed by the Digital Agency.'));
        side(a, 'taccounting-v3-side', 'Data, not pictures', ['Fields arrive already labelled: registration number, rate, tax, amount.', ['No reading errors; matching can start at once.', 'taccounting-yes'], 'Adoption is growing but PDFs will be around for years.']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4400 },
      { line: V3_N.at('h3', 'a1'), say: f('For the PDFs, an AI pipeline helps. A client receives {0} supplier invoices a month: the model reads each one and <b>suggests</b> account and tax code.', num(V3_N_INV)), run: function (a) {
        a.text('taccounting-v3-main', hd('Accounts payable pipeline') + v3Flow(V3_PIPE, 2) + T.small('The model suggests; the posting still goes through matching and approval.'));
        side(a, 'taccounting-v3-side', 'What AI does well', ['Reading layouts that vary by supplier.', 'Suggesting coding from past invoices of the same supplier.', ['It does not approve payments.', 'taccounting-warn']]);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('a2'), say: f('Each suggestion has a <b>confidence</b>. {0} invoices are high, {1} medium and {2} low; the lower the band, the more a person checks.', V3_BANDS[0][1], V3_BANDS[1][1], V3_BANDS[2][1]), run: function (a) {
        a.text('taccounting-v3-main', hd('Routing by confidence') + T.hbars(V3_BANDS.map(function (b) { return [b[0], b[1], b[3]]; }), V3_N_INV, 200) +
          tbl([['Band', ''], ['What happens', '']], [['High', 'Quick check, then approve'], ['Medium', 'A person reviews the coding'], ['Low', 'Keyed by hand, sent back for learning']]));
        side(a, 'taccounting-v3-side', 'Thresholds are controls', ['Set them from measured accuracy, not hope.', 'Changing a threshold is a change: ticket and approval.']);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('a1'), say: 'AI also <b>flags</b> what rules miss: invoice "HS907" looks new, but it is HS-907 again, same supplier and amount. Paying twice is stopped.', run: function (a) {
        a.text('taccounting-v3-main', hd('Possible duplicate') + tbl([['Invoice', ''], ['Supplier', ''], ['Date', ''], ['Amount', 'n']], [
          ['HS-907', 'Hikari Supply', '2026-11-05', num(300000)], ['HS907', 'Hikari Supply', '2026-11-19', num(300000)]], ['', 'bad']) +
          T.small('Exact-match rules missed it (the numbers differ by a hyphen). Similarity scoring caught it.'));
        side(a, 'taccounting-v3-side', 'Anomaly detection', ['Duplicates, unusual amounts, new bank details on a known supplier.', ['Each flag goes to a person with the reason shown.', 'taccounting-yes']]);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4200 },
      { line: V3_N.at('a3'), say: f('Is the high band really safe? Each month {0} auto-coded invoices are re-checked: {1} was wrong, an error rate of <b>{2}%</b>, inside the agreed limit.', V3_SAMPLE, V3_WRONG, V3_ERR), run: function (a) {
        a.text('taccounting-v3-main', hd('Monthly control over the model') + tbl([['Check', ''], ['Result', '']], [['Sample of high-band invoices', String(V3_SAMPLE)], ['Coding wrong', String(V3_WRONG)],
          ['Error rate', V3_ERR + '%'], ['Agreed limit', '3%'], ['Model version logged', 'v2026.11']], ['', '', 'ok', '', '']));
        side(a, 'taccounting-v3-side', 'Treat the model like a control', ['Measure it, log its version, re-test after changes.', 'Keep the human approval step.', ['Auditors will ask how you know it works.', 'taccounting-warn']]);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-side');
      }, wait: 4400 },
      { line: V3_N.at('h4', 't1'), say: f('Result: keying time drops from {0} to {1} minutes a month, and every invoice stays searchable, unaltered and approved by a person.', num(V3_MANUAL), num(V3_NEW)), run: function (a) {
        a.text('taccounting-v3-main', hd('Minutes per month') + T.hbars([['Before (6 min each)', V3_MANUAL, 'red'], ['After (by band)', V3_NEW, 'green']], V3_MANUAL, 200) +
          T.small(f('After = {0}×{1} + {2}×{3} + {4}×{5} minutes', V3_BANDS[0][1], V3_BANDS[0][2], V3_BANDS[1][1], V3_BANDS[1][2], V3_BANDS[2][1], V3_BANDS[2][2])));
        a.text('taccounting-v3-tag', 'Kept electronically · searchable · AI suggests · people approve');
        side(a, 'taccounting-v3-side', 'Remember', ['Electronic data stays electronic, unaltered and searchable.', 'Structured e-invoices beat reading PDFs.', ['AI proposes; thresholds, samples and approvals decide.', 'taccounting-yes']]);
        paint(a, V3_ALL, 'taccounting-v3-main taccounting-v3-tag taccounting-v3-side taccounting-v3-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'consumption-tax-invoice': {
      facts: [['Consumption tax (消費税)', 'A tax on goods and services: 10% standard, 8% reduced'], ['Qualified invoice (適格請求書)', 'An invoice from a registered issuer with the required items; needed to deduct input tax since 1 October 2023'],
        ['Registration number (登録番号)', '"T" followed by 13 digits'], ['Output / input tax (仮受 / 仮払消費税)', 'Tax charged to customers / tax paid to suppliers'],
        ['Transition rule (経過措置)', 'Partial deduction for purchases from unregistered suppliers: 80% to Sep 2026, 50% to Sep 2029']],
      pitfalls: ['Rounding tax on every line and adding, instead of once per rate per invoice.', 'No tax code on purchase lines, so the return cannot be built from the ledger.',
        'Keeping supplier registration numbers as free text that is never checked.', 'Treating eat-in and take-away food the same in a point-of-sale system.'],
      uses: ['Billing systems print per-rate totals and the registration number on every invoice.', 'AP systems check supplier numbers against the National Tax Agency\'s public register.'],
      interview: [{ q: 'Our billing system rounds tax per line. Why must we change it?', a: 'Under the qualified invoice system, the tax amount on an invoice is rounded once per tax rate. Summing per-line rounded amounts can differ by a yen or more, which makes the invoice incorrect for the buyer\'s deduction.' },
        { q: 'What data does the partner master need for the invoice system?', a: 'Registration number, registered or not, the name it is registered under, the date it was checked, and for suppliers whether the transition deduction applies.' }]
    },
    'jsox-internal-control': {
      facts: [['J-SOX (内部統制報告制度)', 'Internal control reporting for listed companies under the Financial Instruments and Exchange Act'], ['RCM', 'Risk control matrix: risks, controls, owners and evidence'],
        ['Segregation of duties (職務分掌)', 'No one person controls all steps of a transaction'], ['ITGC (IT全般統制)', 'Access, change management and IT operations controls'],
        ['Material weakness (開示すべき重要な不備)', 'A deficiency serious enough to be disclosed in the internal control report']],
      pitfalls: ['Shared admin accounts, so nobody can tell who changed what.', 'Hot-fixing production without a ticket, which breaks reliance on automated controls.',
        'Role design that grows by copying a colleague\'s access, quietly creating conflicts.', 'Keeping evidence in personal mailboxes, so it cannot be found at audit time.'],
      uses: ['ERP role design is reviewed against a conflict matrix before go-live.', 'Change-management tools record ticket, test, approval and deployment for auditors.'],
      interview: [{ q: 'Why do auditors care about change management for an accounting system?', a: 'Automated controls are tested once and then relied on. If code or configuration can change without testing and approval, the auditor cannot assume the control still works, so change management protects that reliance.' }]
    },
    'digital-records-ai': {
      facts: [['Electronic Bookkeeping Act (電子帳簿保存法)', 'Rules for keeping tax records electronically'], ['Electronic transaction data (電子取引データ)', 'Records received or sent as data; kept electronically since January 2024'],
        ['Searchability', 'Find records by transaction date, amount and partner'], ['Peppol', 'An international network for structured e-invoices; Japan\'s spec is JP PINT'],
        ['Confidence threshold', 'The score above which an AI suggestion gets lighter review']],
      pitfalls: ['Printing emailed PDF invoices and deleting the originals.', 'Letting an AI model post or approve without a human step and without sampling its accuracy.',
        'Changing model versions or thresholds without recording the change.', 'Storing invoices in shared folders where files can be overwritten without history.'],
      uses: ['AP automation reads supplier invoices, suggests coding and matches them to POs.', 'Duplicate and anomaly detection before each payment run.'],
      interview: [{ q: 'How would you add AI invoice coding without weakening controls?', a: 'Keep human approval, route by confidence bands set from measured accuracy, sample the high band every month, log model version and thresholds as controlled configuration, and keep the original file unaltered and searchable.' }]
    }
  });
})();
