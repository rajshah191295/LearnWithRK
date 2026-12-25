/* Telecommunications track: Intermediate lessons (level 'mid'):
 * how a mobile network carries data (with network KPIs), the OSS/BSS systems map (the track's sample
 * architecture diagram) and the path from usage records to a bill.
 * Same conventions as core.js: notes as [key, text] pairs found by key, K.scene() paints every step's end
 * state, all numbers come from fixed data with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: kit classes in core.css, tcm-m… ids here. */
(function () {
  'use strict';
  var K = window.TCM;
  var I = K.I, svg = K.svg, wire = K.wire, fm = K.fm, yen = K.yen, num = K.num, node = K.node, tag = K.tag;
  var S = [];

  /* ======================= 1. How a mobile network carries data ======================= */
  var N1 = K.notes('tcm-mobile-network', [
    ['h', '# A mobile network in four parts'],
    ['d', '1. Device: a phone with a SIM or eSIM'],
    ['r', '2. RAN: base stations, each covering cells'],
    ['t', '3. Transport: backhaul from sites to the core'],
    ['c', '4. Core: checks the SIM, routes traffic, counts usage'],
    ['i', 'Then out to the internet and the apps'],
    ['', ''],
    ['h2', '# Moving and sharing'],
    ['ho', 'Handover: the session moves to the next cell'],
    ['cap', 'A cell’s capacity is shared by its active users'],
    ['', ''],
    ['h3', '# Network KPIs'],
    ['k1', 'Availability = minutes up ÷ minutes in period'],
    ['k2', 'Drop rate = dropped calls ÷ calls'],
    ['k3', 'Also: throughput (Mbps) and latency (ms)'],
    ['', ''],
    ['h4', '# Japanese terms'],
    ['j1', 'ハンドオーバー handōbā · handover'],
    ['j2', '通信障害 tsūshin shōgai · network outage']
  ]);
  /* Aozora Telecom (fictional), one city cluster, one month */
  var M1 = { hoAtt: 12000, hoFail: 60, cap: 600, users: [40, 120], minutes: 30 * 24 * 60, down: 9, calls: 1000000, drops: 4000, tput: 85, lat: 25 };
  var M1_HO = K.r1(100 * M1.hoFail / M1.hoAtt);
  var M1_PER = M1.users.map(function (u) { return M1.cap / u; });
  var M1_AV = Math.round(10000 * (M1.minutes - M1.down) / M1.minutes) / 100;
  var M1_DR = Math.round(10000 * M1.drops / M1.calls) / 100;
  K.check(M1_HO === 0.5 && M1_PER.join() === '15,5' && M1.minutes === 43200 && M1_AV === 99.98 && M1_DR === 0.4, 'tcm-mobile-network');
  var M1_KPI = [
    ['Availability', fm('{0}%', num(M1_AV, 2)), '≥ 99.95%', M1_AV >= 99.95],
    ['Drop rate', fm('{0}%', num(M1_DR, 2)), '≤ 0.50%', M1_DR <= 0.5],
    ['Throughput', fm('{0} Mbps', M1.tput), '≥ 50 Mbps', M1.tput >= 50],
    ['Latency', fm('{0} ms', M1.lat), '≤ 40 ms', M1.lat <= 40]
  ];
  K.check(M1_KPI.every(function (r) { return r[3]; }), 'tcm-mobile-network kpi');
  var p1 = 'tcm-m1-';
  var CELL = [[20, 'Cell A'], [160, 'Cell B'], [300, 'Cell C']];
  var PH = [[52, 150], [214, 150]];
  S.push(K.scene({
    level: 'mid', id: 'tcm-mobile-network', title: 'How a Mobile Network Carries Your Data', pillar: 'Network', file: 'mobile-network.md',
    tag: 'Data travels <b>phone → cell → backhaul → core → internet</b>; handover keeps it flowing while you move, and every cell shares its capacity.',
    p: p1, notes: N1,
    html: svg(
      wire(p1 + 'wa', 'M 105 140 C 110 236, 470 236, 530 136', { cls: 'tcm-wb' }) +
      wire(p1 + 'wb', 'M 245 140 C 250 214, 490 214, 550 136', { cls: 'tcm-wb' }) +
      wire(p1 + 'wc', 'M 385 140 C 400 190, 520 190, 570 136', { cls: 'tcm-wb' }) +
      wire(p1 + 'wt', 'M 620 98 L 648 90', {}) + wire(p1 + 'wi', 'M 715 122 L 715 148', {})) +
      CELL.map(function (c, k) {
        return I(p1 + 'c' + 'abc'[k], c[0], 40, '<span>' + c[1] + '</span>', { w: 170, h: 170, cls: 'tcm-circle blue hidden' }) +
          I(p1 + 's' + 'abc'[k], c[0] + 70, 110, '▲', { w: 30, h: 30, cls: 'tcm-site hidden' });
      }).join('') +
      node(p1 + 'tr', 500, 72, 120, 64, 'Transport', 'fibre · microwave', 'gray') +
      node(p1 + 'co', 648, 52, 132, 70, 'Core', 'SIM check · route · count', 'green') +
      node(p1 + 'inet', 648, 148, 132, 56, 'Internet', 'apps · video', 'purple') +
      tag(p1 + 'ph', PH[0][0], PH[0][1], 66, 'Phone', 'amber') +
      tag(p1 + 'ho', 100, 214, 290, '', 'green') +
      tag(p1 + 'tl', 120, 214, 250, '', 'blue') +
      I(p1 + 'kpi', 500, 230, K.hd('Cluster KPIs · this month') + '<table class="tcm-tbl"><tr><th>KPI</th><th class="tcm-n">Actual</th><th class="tcm-n">Target</th></tr>' +
        M1_KPI.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="tcm-n tcm-ok">' + r[1] + '</td><td class="tcm-n">' + r[2] + '</td></tr>'; }).join('') +
        '</table>', { w: 280, cls: 'card green tcm-card tcm-tblc hidden' }) +
      K.side(p1 + 'side', 20, 250, 460) +
      K.moral(p1 + 'moral', 'Radio, backhaul and core: one weak link and the customer sees no service'),
    draw: function (a, o) {
      var pos = PH[o.ph || 0];
      a.move(p1 + 'ph', pos[0], pos[1]);
      K.tone(a, p1 + 'cb', o.hot ? 'red' : 'blue');
      a.text(p1 + 'ho', fm('<b>{0}</b> handovers · <b>{1}%</b> failed', num(M1.hoAtt), num(M1_HO, 1)));
      var u = o.hot ? 1 : 0;
      a.text(p1 + 'tl', fm('<b>{0}</b> users · <b>{1} Mbps</b> each', M1.users[u], M1_PER[u]));
    },
    steps: [
      { at: ['h', 'd'], say: 'It starts with a <b>device</b>: a phone whose SIM or eSIM holds the identity the network will check.',
        on: 'ca sa ph', side: ['1 · Device', 'The SIM (or eSIM) stores the subscriber identity and the keys used to log in.', 'The phone talks by radio to the nearest <b>base station</b>.'] },
      { at: ['r'], say: 'The <b>RAN</b> (radio access network) is thousands of base stations. Each covers an area called a <b>cell</b>, and cells overlap a little.',
        on: 'ca cb cc sa sb sc ph', side: ['2 · RAN', 'Neighbouring cells reuse the same spectrum, so a city can serve millions of phones.', 'The RAN is the biggest share of network capex.'] },
      { at: ['t'], say: '<b>Backhaul</b> links carry each site’s traffic, over fibre or microwave, towards the core.',
        on: 'ca cb cc sa sb sc ph tr', w: 'wa wb wc', side: ['3 · Transport', 'Fibre gives the most capacity; microwave links reach sites where fibre is costly.', 'A site that loses its backhaul serves nobody, even if its radios work.'] },
      { at: ['c'], say: 'The <b>core</b> checks the SIM, sets up a data session, routes the traffic and <b>counts usage</b> for billing.',
        on: 'ca cb cc sa sb sc ph tr co', w: 'wa wb wc wt', side: ['4 · Core', 'Authentication: is this SIM allowed on the network?', 'Session and routing: give the phone an address and a path.', 'Charging: record how much data was used, for the bill.'], run: function (a) { a.send(p1 + 'ph', p1 + 'co', 'login'); } },
      { at: ['i'], say: 'From the core, traffic goes out to the <b>internet</b>. The video you watch comes back along the same path.',
        on: 'ca cb cc sa sb sc ph tr co inet', w: 'wa wb wc wt wi', side: ['Out and back', 'Phone → cell → backhaul → core → internet, and back again in milliseconds.', 'Most traffic today is video, so capacity must grow every year.'], run: function (a) { a.send(p1 + 'co', p1 + 'inet', 'data'); } },
      { at: ['h2', 'ho'], say: fm('As you walk, the phone moves from cell A to cell B. A <b>handover</b> moves the session without a break: here {0}% of handovers failed.', num(M1_HO, 1)),
        on: 'ca cb cc sa sb sc ph tr co inet ho', w: 'wa wb wc wt wi', ph: 1, side: ['Handover', fm('{0} attempts, {1} failed = <b>{2}%</b>', num(M1.hoAtt), M1.hoFail, num(M1_HO, 1)), 'A failed handover is often a <b>dropped call</b> or a frozen video.'] },
      { at: ['cap'], say: fm('Cell B has <b>{0} Mbps</b> to share. With {1} active users, each gets about <b>{2} Mbps</b>.', M1.cap, M1.users[0], M1_PER[0]),
        on: 'ca cb cc sa sb sc ph tr co inet tl', w: 'wa wb wc wt wi', ph: 1, side: ['Shared capacity', fm('{0} Mbps ÷ {1} users = <b>{2} Mbps</b> each', M1.cap, M1.users[0], M1_PER[0]), 'Capacity depends on spectrum, antennas and radio conditions.'] },
      { at: ['cap'], say: fm('A concert starts nearby: <b>{0} users</b> now share the same cell, so each gets only <b>{1} Mbps</b>.', M1.users[1], M1_PER[1]),
        on: 'ca cb cc sa sb sc ph tr co inet tl', w: 'wa wb wc wt wi', ph: 1, hot: 1, side: ['Congestion', fm('{0} Mbps ÷ {1} users = <b>{2} Mbps</b> each', M1.cap, M1.users[1], M1_PER[1]), 'Fixes: add spectrum, split the cell, or bring a temporary mobile base station.'], run: function (a) { a.flash(p1 + 'cb'); } },
      { at: ['h3', 'k1', 'k2', 'k3'], say: fm('Operations teams watch a few <b>network KPIs</b>: here availability is {0}% and the drop rate {1}%, both within target.', num(M1_AV, 2), num(M1_DR, 2)),
        on: 'ca cb cc sa sb sc tr co inet kpi', w: 'wa wb wc wt wi', side: ['How they are counted', fm('Availability: ({0} − {1}) ÷ {0} minutes = <b>{2}%</b>', num(M1.minutes), M1.down, num(M1_AV, 2)), fm('Drop rate: {0} ÷ {1} calls = <b>{2}%</b>', num(M1.drops), num(M1.calls), num(M1_DR, 2))], wait: 4600 },
      { at: ['h', 'd', 'r', 't', 'c'], say: 'Device, radio, backhaul and core all have to work at once: customers only see whether the service works.',
        on: 'ca cb cc sa sb sc ph tr co inet moral', w: 'wa wb wc wt wi' }
    ]
  }));

  /* ======================= 2. OSS/BSS: the systems behind a telco ======================= */
  var N2 = K.notes('tcm-oss-bss', [
    ['h', '# BSS: business support systems'],
    ['crm', 'CRM: customers, contracts, care history'],
    ['cat', 'Product catalogue: plans, options, prices'],
    ['om', 'Order management: splits a sale into tasks'],
    ['bil', 'Billing and charging: from usage to invoice'],
    ['', ''],
    ['h2', '# OSS: operations support systems'],
    ['inv', 'Inventory: numbers, SIMs, sites, ports'],
    ['prv', 'Provisioning: switches the service on'],
    ['asr', 'Assurance: alarms, faults, performance'],
    ['', ''],
    ['h3', '# Data platform'],
    ['dat', 'Usage records, KPIs, churn and network models'],
    ['', ''],
    ['h4', '# Order to activate (KPI)'],
    ['ota', 'Time from sale to working line; fallout = stuck orders'],
    ['', ''],
    ['h5', '# Japanese terms'],
    ['j1', '顧客管理 kokyaku kanri · customer management (CRM)'],
    ['j2', '開通 kaitsū · service activation']
  ]);
  /* one new 5G line at Aozora Telecom (fictional): minutes spent in each stage, and a month of orders */
  var M2_T = [['Sale in CRM', 6], ['Order split', 1], ['Number + eSIM', 1], ['Network setup', 3], ['Billing account', 1]];
  var M2_OTA = K.sum(M2_T.map(function (r) { return r[1]; }));
  var M2_ORD = 2000, M2_STUCK = 60, M2_FALL = K.r1(100 * M2_STUCK / M2_ORD);
  K.check(M2_OTA === 12 && M2_FALL === 3, 'tcm-oss-bss');
  var p2 = 'tcm-m2-';
  S.push(K.scene({
    level: 'mid', id: 'tcm-oss-bss', title: 'OSS/BSS: The Systems Behind a Telco', pillar: 'IT systems', file: 'oss-bss.md',
    tag: '<b>BSS</b> runs the business (customers, orders, bills) and <b>OSS</b> runs the network (inventory, activation, faults). One sale touches almost every box.',
    p: p2, notes: N2,
    html: svg(
      wire(p2 + 'w0', 'M 100 76 L 100 116', {}) + wire(p2 + 'w1', 'M 172 155 L 184 155', {}) + wire(p2 + 'w2', 'M 324 155 L 336 155', {}) +
      wire(p2 + 'w3', 'M 380 192 L 150 248', {}) + wire(p2 + 'w4', 'M 406 192 L 320 248', {}) + wire(p2 + 'w5', 'M 320 318 L 320 346', {}) +
      wire(p2 + 'w6', 'M 540 368 L 646 368 L 646 204 L 600 192', { cls: 'tcm-wa' }) + wire(p2 + 'w7', 'M 500 346 L 520 318', { cls: 'tcm-wr' }) +
      wire(p2 + 'w8', 'M 628 155 L 660 155', { cls: 'tcm-wp' }) + wire(p2 + 'w9', 'M 628 283 L 660 283', { cls: 'tcm-wp' })) +
      node(p2 + 'ch0', 40, 34, 120, 42, 'Shop', '', 'blue') +
      node(p2 + 'ch1', 176, 34, 120, 42, 'Web & app', '', 'blue') +
      node(p2 + 'ch2', 312, 34, 120, 42, 'Call centre', '', 'blue') +
      I(p2 + 'bss', 20, 90, '<span>BSS · business support</span>', { w: 620, h: 120, cls: 'tcm-region blue hidden' }) +
      node(p2 + 'crm', 32, 116, 140, 76, 'CRM', 'customers · care', 'blue') +
      node(p2 + 'cat', 184, 116, 140, 76, 'Catalogue', 'plans · prices', 'blue') +
      node(p2 + 'ord', 336, 116, 140, 76, 'Order mgmt', 'sale → tasks', 'blue') +
      node(p2 + 'bil', 488, 116, 140, 76, 'Billing', 'charging · invoices', 'amber') +
      I(p2 + 'oss', 20, 222, '<span>OSS · operations support</span>', { w: 620, h: 110, cls: 'tcm-region green hidden' }) +
      node(p2 + 'inv', 32, 248, 180, 70, 'Inventory', 'numbers · SIMs · ports', 'green') +
      node(p2 + 'prv', 230, 248, 180, 70, 'Provisioning', 'switch service on', 'green') +
      node(p2 + 'asr', 428, 248, 200, 70, 'Assurance', 'alarms · faults · tickets', 'red') +
      I(p2 + 'tk', 32, 230, K.hd('One order, four tasks') + '<div class="tcm-terms">' +
        K.li('1. Reserve a phone number') + K.li('2. Assign an eSIM profile') + K.li('3. Activate in the network') + K.li('4. Open a billing account') +
        '</div>', { w: 596, cls: 'card blue tcm-card hidden' }) +
      node(p2 + 'net', 120, 346, 420, 44, 'Network', 'radio · transport · core', 'gray') +
      node(p2 + 'dat', 660, 90, 120, 242, 'Data platform', 'usage · KPIs · models', 'purple') +
      tag(p2 + 'kp', 450, 40, 330, fm('Order to activate <b>{0} min</b> · fallout <b>{1}%</b>', M2_OTA, num(M2_FALL, 1)), 'green') +
      K.moral(p2 + 'moral', 'BSS sells and bills, OSS builds and fixes; data flows between them all'),
    steps: [
      { at: ['h', 'crm'], say: 'A customer signs up in a shop, online or by phone. Every channel writes to one <b>CRM</b>: the customer, the contract and the care history.',
        on: 'ch0 ch1 ch2 bss crm', w: 'w0', run: function (a) { a.send(p2 + 'ch0', p2 + 'crm', 'new customer'); } },
      { at: ['cat'], say: 'The plan comes from the <b>product catalogue</b>: price, data allowance, options and rules such as “fibre bundle gives ¥500 off”.',
        on: 'ch0 ch1 ch2 bss crm cat', w: 'w0 w1', run: function (a) { a.flash(p2 + 'cat'); } },
      { at: ['om'], say: '<b>Order management</b> turns the sale into tasks for other systems and tracks each one until the line works.',
        on: 'ch0 ch1 ch2 bss crm cat ord tk', w: 'w0 w1 w2', run: function (a) { a.send(p2 + 'cat', p2 + 'ord', 'order'); }, wait: 4200 },
      { at: ['h2', 'inv'], say: 'In the OSS, <b>inventory</b> knows every phone number, SIM, site and port, and reserves a number and an eSIM profile.',
        on: 'ch0 ch1 ch2 bss crm cat ord oss inv', w: 'w0 w1 w2 w3', run: function (a) { a.send(p2 + 'ord', p2 + 'inv', 'reserve'); } },
      { at: ['prv'], say: '<b>Provisioning</b> switches the service on: it writes the new subscriber into the core network so the SIM can log in.',
        on: 'ch0 ch1 ch2 bss crm cat ord oss inv prv net', w: 'w0 w1 w2 w3 w4 w5', run: function (a) { a.send(p2 + 'prv', p2 + 'net', 'activate'); } },
      { at: ['bil'], say: 'Once the line is live, the network sends <b>usage</b> to charging and billing, which rate it against the plan and produce the monthly bill.',
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv net', w: 'w0 w1 w2 w3 w4 w5 w6', run: function (a) { a.send(p2 + 'net', p2 + 'bil', 'usage'); } },
      { at: ['asr'], say: 'When something breaks, the network raises an <b>alarm</b>. Assurance groups alarms, opens a ticket and tells care which customers are hit.',
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv asr net', w: 'w0 w1 w2 w3 w4 w5 w6 w7', run: function (a) { a.send(p2 + 'net', p2 + 'asr', 'alarm'); } },
      { at: ['h3', 'dat'], say: 'Every system feeds the <b>data platform</b>: usage records, KPIs, churn models and network planning all start there.',
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv asr net dat', w: 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9' },
      { at: ['h4', 'ota'], say: fm('A key KPI joins it all: <b>order to activate</b>. This line took {0} minutes, and {1}% of the month’s {2} orders got stuck (<b>fallout</b>).', M2_OTA, num(M2_FALL, 1), num(M2_ORD)),
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv asr net dat kp', w: 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9', run: function (a) { a.flash(p2 + 'kp'); }, wait: 4400 },
      { at: ['h', 'h2', 'h3'], say: 'BSS sells and bills, OSS builds and fixes, and the data platform learns from both. Most telco IT projects change one of these boxes.',
        on: 'ch0 ch1 ch2 bss crm cat ord bil oss inv prv asr net dat moral', w: 'w0 w1 w2 w3 w4 w5 w6 w7 w8 w9' }
    ]
  }));

  /* ======================= 3. From usage to bill ======================= */
  var N3 = K.notes('tcm-usage-to-bill', [
    ['h', '# Usage records'],
    ['cdr', 'The network writes a record per session (CDR)'],
    ['', ''],
    ['h2', '# Mediation'],
    ['med', 'Collect, check, remove duplicates, add customer data'],
    ['', ''],
    ['h3', '# Rating'],
    ['rat', 'Apply the plan: allowance, overage, call rates'],
    ['dis', 'Then discounts, such as a fibre bundle'],
    ['', ''],
    ['h4', '# The bill'],
    ['bill', 'Plan + usage − discounts = subtotal'],
    ['tax', 'Consumption tax in Japan: 10%'],
    ['', ''],
    ['h5', '# Revenue assurance'],
    ['ra', 'Usage lost between network and bill = leakage'],
    ['', ''],
    ['h6', '# Japanese terms'],
    ['j1', '請求書 seikyūsho · bill, invoice'],
    ['j2', '料金プラン ryōkin puran · price plan']
  ]);
  /* customer of Aozora Telecom (fictional), May: [date, service (0 data, 1 voice), quantity, duplicate?] */
  var M3_R = [['05/03', 0, 4.0, 0], ['05/09', 1, 6, 0], ['05/12', 0, 6.5, 0], ['05/12', 0, 6.5, 1], ['05/20', 0, 8.5, 0], ['05/27', 1, 4, 0], ['05/30', 0, 3.0, 0]];
  var M3_P = { fee: 2980, gb: 20, over: 500, perMin: 44, bundle: 500, tax: 0.10 };
  var M3_OK = M3_R.filter(function (r) { return !r[3]; });
  var M3_GB = K.sum(M3_OK.filter(function (r) { return r[1] === 0; }).map(function (r) { return r[2]; }));
  var M3_MIN = K.sum(M3_OK.filter(function (r) { return r[1] === 1; }).map(function (r) { return r[2]; }));
  var M3_OGB = Math.max(0, M3_GB - M3_P.gb), M3_OV = M3_OGB * M3_P.over, M3_VO = M3_MIN * M3_P.perMin;
  var M3_SUB = M3_P.fee + M3_OV + M3_VO - M3_P.bundle, M3_TAX = Math.round(M3_SUB * M3_P.tax), M3_TOT = M3_SUB + M3_TAX;
  /* revenue assurance across the base */
  var M3_RA = { lines: 1000000, usage: 1440, lost: 0.005 };
  var M3_LEAK = M3_RA.lines * M3_RA.usage * M3_RA.lost, M3_LEAKY = M3_LEAK * 12;
  K.check(M3_GB === 22 && M3_MIN === 10 && M3_OV === 1000 && M3_VO === 440 && M3_SUB === 3920 && M3_TAX === 392 && M3_TOT === 4312 &&
    M3_OV + M3_VO === M3_RA.usage && M3_LEAK === 7200000 && M3_LEAKY === 86400000, 'tcm-usage-to-bill');
  var p3 = 'tcm-m3-';
  var SVC = ['Data', 'Voice'];
  var rowsHtml = function () {
    return K.hd('Usage records · May') + '<table class="tcm-tbl"><tr><th>Date</th><th>Service</th><th class="tcm-n">Amount</th><th>Check</th></tr>' +
      M3_R.map(function (r, k) {
        return '<tr id="' + p3 + 'r' + k + '"><td>' + r[0] + '</td><td>' + SVC[r[1]] + '</td><td class="tcm-n">' +
          (r[1] === 0 ? fm('{0} GB', num(r[2], 1)) : fm('{0} min', r[2])) + '</td><td id="' + p3 + 'k' + k + '"></td></tr>';
      }).join('') + '</table>';
  };
  /* bill lines: [label, value, shown from bill stage n] */
  var BILL = [
    [fm('Plan ({0} GB included)', M3_P.gb), yen(M3_P.fee), 1],
    [fm('Data overage {0} GB × {1}', M3_OGB, yen(M3_P.over)), yen(M3_OV), 1],
    [fm('Calls {0} min × {1}', M3_MIN, yen(M3_P.perMin)), yen(M3_VO), 2],
    ['Fibre bundle discount', '−' + yen(M3_P.bundle), 3],
    ['Subtotal', yen(M3_SUB), 4],
    [fm('Consumption tax {0}%', Math.round(M3_P.tax * 100)), yen(M3_TAX), 4],
    ['Total', yen(M3_TOT), 4]
  ];
  S.push(K.scene({
    level: 'mid', id: 'tcm-usage-to-bill', title: 'From Usage to Bill: Mediation and Rating', pillar: 'Billing', file: 'usage-to-bill.md',
    tag: 'Raw usage records are <b>cleaned</b> (mediation), <b>priced</b> against the plan (rating) and <b>added up</b> into a bill. Every lost record is lost revenue.',
    p: p3, notes: N3,
    html: svg(wire(p3 + 'w0', 'M 330 90 L 346 90', {}) + wire(p3 + 'w1', 'M 416 112 L 416 146', {}) + wire(p3 + 'w2', 'M 486 168 L 500 140', {})) +
      I(p3 + 'tbl', 20, 36, rowsHtml(), { w: 310, cls: 'card gray tcm-card hidden' }) +
      node(p3 + 'med', 346, 56, 140, 56, 'Mediation', 'check · clean', 'blue') +
      node(p3 + 'rat', 346, 146, 140, 56, 'Rating', 'apply the plan', 'purple') +
      I(p3 + 'bill', 500, 36, '', { w: 280, cls: 'card green tcm-card tcm-bill hidden' }) +
      tag(p3 + 'use', 346, 214, 140, '', 'amber') +
      tag(p3 + 'ra', 500, 298, 280, fm('<b>{0}</b> lost a month', yen(M3_LEAK)), 'red') +
      K.side(p3 + 'side', 20, 288, 466) +
      K.moral(p3 + 'moral', 'Clean the records, apply the plan, add it up, and lose nothing on the way'),
    draw: function (a, o) {
      var b = o.bill || 0;
      a.text(p3 + 'bill', K.hd('Bill · May') + BILL.filter(function (r) { return r[2] <= b; }).map(function (r, k, arr) {
        return '<div class="field' + (k === arr.length - 1 && b === 4 ? ' tcm-total' : '') + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
      }).join(''));
      var med = !!o.med;
      M3_R.forEach(function (r, k) {
        a.text(p3 + 'k' + k, med ? (r[3] ? 'Duplicate' : 'OK') : '');
        if (med && r[3]) a.add(p3 + 'k' + k, 'tcm-drop'); else a.rm(p3 + 'k' + k, 'tcm-drop');
        if (med && !r[3]) a.add(p3 + 'k' + k, 'tcm-ok'); else a.rm(p3 + 'k' + k, 'tcm-ok');
        if (med && r[3]) a.add(p3 + 'r' + k, 'tcm-x'); else a.rm(p3 + 'r' + k, 'tcm-x');
      });
      a.text(p3 + 'use', fm('<b>{0} GB</b> · {1} min', num(M3_GB, 1), M3_MIN));
    },
    steps: [
      { at: ['h', 'cdr'], say: 'Each time the customer uses data or makes a call, the network writes a <b>usage record</b> (a CDR): who, when, what and how much.',
        on: 'tbl', side: ['Usage records', 'CDR = call detail record; data sessions produce records too.', 'Millions arrive every hour, from many network elements, in different formats.'] },
      { at: ['h2', 'med'], say: '<b>Mediation</b> collects the records, checks them and removes <b>duplicates</b>: the 05/12 data session arrived twice.',
        on: 'tbl med', w: 'w0', med: 1, side: ['Mediation', 'Checks: format, missing fields, duplicates, records from unknown SIMs.', 'Adds the customer and plan to each record, ready for rating.'], run: function (a) { a.flash(p3 + 'k3'); } },
      { at: ['rat'], say: fm('After mediation the month adds up to <b>{0} GB</b> of data and <b>{1} minutes</b> of calls.', num(M3_GB, 1), M3_MIN),
        on: 'tbl med rat use', w: 'w0 w1', med: 1, side: ['Usage this month', fm('Data: 4.0 + 6.5 + 8.5 + 3.0 = <b>{0} GB</b>', num(M3_GB, 1)), fm('Calls: 6 + 4 = <b>{0} min</b>', M3_MIN)], run: function (a) { a.send(p3 + 'med', p3 + 'rat', 'clean'); } },
      { at: ['rat'], say: fm('<b>Rating</b> applies the plan: {0} GB is included for {1}, so the extra {2} GB costs {3} each.', M3_P.gb, yen(M3_P.fee), M3_OGB, yen(M3_P.over)),
        on: 'tbl med rat use bill', w: 'w0 w1 w2', med: 1, bill: 1, side: ['Allowance and overage', fm('{0} GB used − {1} GB included = <b>{2} GB</b> over', num(M3_GB, 1), M3_P.gb, M3_OGB), fm('{0} × {1} = <b>{2}</b>', M3_OGB, yen(M3_P.over), yen(M3_OV))] },
      { at: ['rat'], say: fm('Calls are rated per minute: {0} minutes at {1} is <b>{2}</b>.', M3_MIN, yen(M3_P.perMin), yen(M3_VO)),
        on: 'tbl med rat use bill', w: 'w0 w1 w2', med: 1, bill: 2, side: ['Call rating', fm('{0} min × {1} = <b>{2}</b>', M3_MIN, yen(M3_P.perMin), yen(M3_VO)), 'Many plans add flat-rate calling as an option instead.'] },
      { at: ['dis'], say: fm('The customer also has home fibre, so a <b>bundle discount</b> of {0} applies.', yen(M3_P.bundle)),
        on: 'tbl med rat use bill', w: 'w0 w1 w2', med: 1, bill: 3, side: ['Discounts', 'Discounts come from the catalogue: bundles, family lines, campaigns.', 'Bundles cut ARPU a little but lower churn a lot.'] },
      { at: ['h4', 'bill', 'tax'], say: fm('Subtotal {0}, plus 10% consumption tax of {1}: the bill is <b>{2}</b>.', yen(M3_SUB), yen(M3_TAX), yen(M3_TOT)),
        on: 'tbl med rat use bill', w: 'w0 w1 w2', med: 1, bill: 4, side: ['Adding it up', fm('{0} + {1} + {2} − {3} = <b>{4}</b>', yen(M3_P.fee), yen(M3_OV), yen(M3_VO), yen(M3_P.bundle), yen(M3_SUB)), fm('Tax: {0} × 10% = <b>{1}</b>', yen(M3_SUB), yen(M3_TAX))], run: function (a) { a.flash(p3 + 'bill'); }, wait: 4400 },
      { at: ['h5', 'ra'], say: fm('If 0.5% of usage records never reach billing, a million lines lose <b>{0}</b> a month, <b>{1}</b> a year. Finding that is <b>revenue assurance</b>.', yen(M3_LEAK), yen(M3_LEAKY)),
        on: 'tbl med rat use bill ra', w: 'w0 w1 w2', med: 1, bill: 4, side: ['Revenue leakage', fm('{0} lines × {1} usage × 0.5% = <b>{2}</b>', num(M3_RA.lines), yen(M3_RA.usage), yen(M3_LEAK)), 'Revenue assurance teams compare record counts at each hop: network, mediation, rating, bill.'], wait: 4600 },
      { at: ['h', 'h2', 'h3', 'h4'], say: 'Records, mediation, rating, bill: a billing system is a pipeline, and its quality is measured in yen.',
        on: 'tbl med rat use bill ra moral', w: 'w0 w1 w2', med: 1, bill: 4 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tcm-mobile-network': {
      facts: [['RAN', 'Radio access network: base stations, antennas and their radio units'], ['Backhaul', 'Links from cell sites to the core, over fibre or microwave'], ['Core network', 'Authenticates subscribers, manages sessions and mobility, routes traffic and produces charging data; 5G uses a new 5G core (5GC)'], ['Handover', 'Moving an active session from one cell to another without a break'], ['Availability', 'Share of time a service works; 99.98% of a 30-day month is about 9 minutes down']],
      pitfalls: ['Watching only the network average: one congested cell can ruin a whole station or stadium.', 'Forgetting backhaul when adding radio capacity: the bottleneck just moves.', 'Reporting availability without saying how it is measured (per site, per cell, per customer minute).'],
      uses: ['Reading a network operations centre (NOC) dashboard.', 'Explaining to business teams why an event needs extra temporary capacity.', 'Designing alarms and KPIs for a network monitoring project.'],
      interview: [{ q: 'A cell has 600 Mbps and 120 active users. What does each get, and what can you do?', a: 'About 5 Mbps each. Options: add spectrum or carriers, split the cell with more sites or small cells, or bring a temporary mobile base station for an event.' }, { q: 'Why can a radio site be up but customers still have no service?', a: 'Because the path also needs backhaul and the core. If the transport link or a core function fails, the site has no way to reach the internet.' }]
    },
    'tcm-oss-bss': {
      facts: [['BSS', 'Business support systems: CRM, product catalogue, order management, billing and charging'], ['OSS', 'Operations support systems: inventory, provisioning (activation), assurance (faults and performance)'], ['Order fallout', 'Orders that stop and need manual work; a key quality KPI'], ['Online charging', 'Real-time balance checks, for prepaid plans and data caps'], ['TM Forum', 'An industry body whose frameworks and open APIs many telcos use to describe OSS/BSS']],
      pitfalls: ['Copying every old plan into a new catalogue: complexity moves into the new stack.', 'Treating order management as a simple queue: it must handle cancellations, retries and partial failures.', 'Building reports straight on production systems instead of a data platform.'],
      uses: ['Placing a new project (for example a CRM change) on the systems map.', 'Tracing why a customer’s line is not working yet: which task in the order failed.', 'Defining interfaces between BSS and OSS in a design document.'],
      interview: [{ q: 'What is the difference between OSS and BSS?', a: 'BSS supports the business: customers, products, orders and bills. OSS supports the network: inventory, activation, monitoring and fault repair.' }, { q: 'Order fallout rises from 3% to 8%. Where do you look?', a: 'At which task the stuck orders stop: number or SIM reservation, activation in the network, or billing account creation; then at recent changes to that system or interface.' }]
    },
    'tcm-usage-to-bill': {
      facts: [['CDR', 'Call (or charging) detail record: one usage event with who, when, what and how much'], ['Mediation', 'Collects, validates, de-duplicates and enriches records before rating'], ['Rating', 'Prices usage against the customer’s plan, allowances and discounts'], ['Revenue assurance', 'Checks that every chargeable event is billed correctly'], ['Tax-inclusive display', 'In Japan, prices shown to consumers must include consumption tax']],
      pitfalls: ['Letting duplicates through: customers are overcharged and complaints follow.', 'Dropping records that fail checks without a queue to fix and re-rate them.', 'Changing plan rules in the catalogue without re-testing rating.'],
      uses: ['Testing a new price plan before launch with sample usage.', 'Investigating a customer complaint about an unexpected charge.', 'Setting up record-count reconciliation for a revenue assurance team.'],
      interview: [{ q: 'A customer used 22 GB on a 20 GB plan at ¥500 per extra GB, plus 10 minutes at ¥44. With a ¥500 discount and a ¥2,980 plan, what is the bill with 10% tax?', a: 'Subtotal 2,980 + 1,000 + 440 − 500 = ¥3,920; tax ¥392; total ¥4,312.' }, { q: 'How would you detect revenue leakage?', a: 'Reconcile record counts and volumes at each step (network, mediation, rating, invoice), investigate gaps, and track rejected records until they are fixed and re-rated.' }]
    }
  });
})();
