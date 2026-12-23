/* Cloud Cost & FinOps track — Foundations (builder A): reading a cloud bill, unit economics, tagging & cost allocation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * All prices are fictional "example prices" for generic services (compute, storage, egress), not a real price list.
 * Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every step sets its end state explicitly, so jumping (a.instant) lands on the same picture as playback.
 * CSS: core.css (every class and id prefixed fno-a-; intermediate.js reuses the shared pieces). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg;

  var moral = function (id, y, text) { return I(id, 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, list, t) { a.rm(list, TONES); if (t) a.add(list, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  /* money: $1,234 or $0.25 (d decimals); real minus sign for negatives */
  var usd = function (v, d) {
    var p = Math.abs(v).toFixed(d || 0).split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    var s = p.join('.');
    return (v < 0 ? '−' : '') + '$' + s;
  };
  var signed = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '±') + '$' + comma(Math.abs(v)); };
  var pct = function (v) { return (100 * Math.max(0, Math.min(1, v))).toFixed(1) + '%'; };
  var cell = function (w, html, cls, id) {
    return '<span class="fno-a-c' + (cls ? ' ' + cls : '') + '"' + (id ? ' id="' + id + '"' : '') + ' style="width:' + w + 'px">' + html + '</span>';
  };
  var noteBox = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'fno-a-note amber hidden' }); };
  var note = function (a, id, tn, html) { a.show(id); tone(a, id, tn); a.text(id + 't', html); };

  var S = [];

  /* ======================= 1. Reading a cloud bill ======================= */
  /* service, usage type, quantity, example $ per unit, unit label */
  var CB_L = [
    ['compute', 'vm-small-h', 4380, 0.05, 'h'],
    ['compute', 'vm-large-h', 1460, 0.40, 'h'],
    ['storage', 'object-gb-mo', 12000, 0.02, 'GB-mo'],
    ['storage', 'disk-gb-mo', 2500, 0.08, 'GB-mo'],
    ['database', 'db-h', 730, 0.60, 'h'],
    ['egress', 'internet-gb', 4000, 0.08, 'GB'],
    ['requests', 'api-million', 150, 0.40, 'M']
  ];
  var CB_CREDIT = -80;
  var CB_COST = CB_L.map(function (l) { return Math.round(l[2] * l[3] * 100) / 100; });
  var CB_GROSS = CB_COST.reduce(function (s, c) { return s + c; }, 0);
  var CB_NET = CB_GROSS + CB_CREDIT;
  var CB_SVC = [];
  CB_L.forEach(function (l) { if (CB_SVC.indexOf(l[0]) < 0) CB_SVC.push(l[0]); });
  var CB_BY = CB_SVC.map(function (s) {
    return CB_L.reduce(function (t, l, i) { return t + (l[0] === s ? CB_COST[i] : 0); }, 0);
  });
  var CB_ORD = range(CB_SVC.length).sort(function (i, j) { return CB_BY[j] - CB_BY[i]; });
  var CB_TOP3 = CB_ORD.slice(0, 3).reduce(function (t, i) { return t + CB_BY[i]; }, 0);
  var CB_LAST = [780, 430, 438, 200, 55];                 /* last month, same service order */
  var CB_LASTSUM = CB_LAST.reduce(function (s, c) { return s + c; }, 0);
  var CB_D = CB_BY.map(function (c, i) { return Math.round(c - CB_LAST[i]); });
  var CB_EG = 3, CB_EG_LINE = 5, CB_EG_QLAST = 2500;      /* egress: service index, line index, last month's GB */
  var CB_TONE = ['blue', 'purple', 'green', 'amber', 'gray'];
  if (Math.round(CB_GROSS) !== 2061 || Math.round(CB_NET) !== 1981 || CB_ORD.join() !== '0,1,2,3,4' ||
    (CB_TOP3 / CB_GROSS).toFixed(2) !== '0.82' || CB_D.join() !== '23,10,0,120,5' ||
    Math.round(CB_GROSS - CB_LASTSUM) !== 158 || CB_EG_QLAST * CB_L[CB_EG_LINE][3] !== CB_LAST[CB_EG] ||
    CB_L[CB_EG_LINE][0] !== CB_SVC[CB_EG]) throw new Error('cloud-bill: data');
  var CB_W = [80, 104, 86, 60, 68];
  var cbRows = ids('fno-a-cb-l', CB_L.length), cbSvc = ids('fno-a-cb-s', CB_SVC.length);
  var cbCosts = function (a) { CB_L.forEach(function (l, i) { a.text('fno-a-cb-l' + i + 'c', usd(CB_COST[i], 2)); }); };
  var cbBars = function (a) {
    CB_SVC.forEach(function (s, i) {
      a.css('fno-a-cb-s' + i + 'b', 'width', pct(CB_BY[i] / CB_BY[CB_ORD[0]]));
      a.text('fno-a-cb-s' + i + 'v', usd(CB_BY[i]));
    });
  };

  S.push({
    level: 'core', id: 'cloud-bill', title: 'Reading a Cloud Bill', pillar: 'Visibility', file: 'bill.py',
    tag: 'A cloud bill is a list of <b>line items</b>: quantity × unit price, plus credits. Group it, find the few lines that matter, and explain each change as <b>usage</b> or <b>price</b>.',
    code: [
      '# PaperKite · one month · example prices',
      'LINES = [  # service, usage, qty, $/unit',
      '  ("compute", "vm-small-h", 4380, 0.05),',
      '  ("compute", "vm-large-h", 1460, 0.40),',
      '  ("storage", "object-gb-mo", 12000, 0.02),',
      '  ("storage", "disk-gb-mo", 2500, 0.08),',
      '  ("database", "db-h", 730, 0.60),',
      '  ("egress", "internet-gb", 4000, 0.08),',
      '  ("requests", "api-million", 150, 0.40)]',
      'CREDIT = -80                  # promo',
      'cost = [q * p for _, _, q, p in LINES]',
      'gross = sum(cost)              # 2061',
      'print(round(gross + CREDIT))   # net 1981',
      'by_svc = {}',
      'for (s, *_), c in zip(LINES, cost):',
      '    by_svc[s] = by_svc.get(s, 0) + c',
      'top = sorted(by_svc.items(),',
      '             key=lambda kv: -kv[1])',
      'top3 = sum(c for _, c in top[:3])',
      'print(round(top3 / gross, 2))  # 0.82',
      'LAST = {"compute": 780, "storage": 430,',
      '        "database": 438, "egress": 200,',
      '        "requests": 55}',
      'for s, c in top:',
      '    print(s, round(c - LAST[s]))  # +120'
    ].join('\n'),
    html: svg() +
      I('fno-a-cb-hl', 20, 8, 'PaperKite · November bill · <b>example prices</b>', { cls: 'label hidden' }) +
      I('fno-a-cb-hd', 20, 32, cell(CB_W[0], 'service') + cell(CB_W[1], 'usage type') + cell(CB_W[2], 'quantity', 'r') +
        cell(CB_W[3], '$ / unit', 'r') + cell(CB_W[4], 'cost', 'r'), { w: 450, h: 22, cls: 'fno-a-row fno-a-head hidden' }) +
      CB_L.map(function (l, i) {
        var tn = CB_TONE[CB_SVC.indexOf(l[0])];
        return I('fno-a-cb-l' + i, 20, 58 + i * 38, cell(CB_W[0], '<b class="fno-a-tag">' + l[0] + '</b>') + cell(CB_W[1], l[1], 'm') +
          cell(CB_W[2], comma(l[2]) + ' <small>' + l[4] + '</small>', 'r') + cell(CB_W[3], usd(l[3], 2), 'r m') +
          cell(CB_W[4], '–', 'r b', 'fno-a-cb-l' + i + 'c'), { w: 450, h: 32, cls: 'fno-a-row ' + tn + ' hidden' });
      }).join('') +
      I('fno-a-cb-tot', 20, 332, '<span class="fno-a-kv"><i>gross</i><b>' + usd(CB_GROSS) + '</b></span>' +
        '<span class="fno-a-kv"><i>credit</i><b>' + usd(CB_CREDIT) + '</b></span>' +
        '<span class="fno-a-kv fno-a-kvh"><i>net to pay</i><b>' + usd(CB_NET) + '</b></span>', { w: 450, h: 36, cls: 'fno-a-row fno-a-sum green hidden' }) +
      I('fno-a-cb-sl', 492, 32, 'by service · this month', { cls: 'label hidden' }) +
      CB_SVC.map(function (s, i) {
        return I('fno-a-cb-s' + i, 492, 58 + i * 46, '<b class="fno-a-sn">' + s + '</b><span class="fno-a-bar"><i id="fno-a-cb-s' + i + 'b"></i></span>' +
          '<b class="fno-a-sv" id="fno-a-cb-s' + i + 'v">–</b><b class="fno-a-dl" id="fno-a-cb-s' + i + 'd"></b>',
          { w: 288, h: 34, cls: 'fno-a-srow ' + CB_TONE[i] + ' hidden' });
      }).join('') +
      noteBox('fno-a-cb-n', 492, 292, 288) +
      moral('fno-a-cb-moral', 398, 'Read every line as quantity × price, then chase the biggest movers'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'A cloud bill is a long list of <b>line items</b>. Each one says which service, what kind of usage, <b>how much</b>, and the <b>price per unit</b>.', run: function (a) {
        a.show('fno-a-cb-hl fno-a-cb-hd');
        a.show(cbRows);
      }, wait: 3000 },
      { line: 10, say: 'Each line’s cost is simply <b>quantity × unit price</b>: 1,460 large-VM hours × $0.40 = <b>$584.00</b>.', run: function (a) {
        a.show(cbRows);
        cbCosts(a);
        a.flash('fno-a-cb-l1c');
      }, wait: 3000 },
      { line: [9, 11, 12], say: 'Add the lines for the <b>gross</b> cost: ' + usd(CB_GROSS) + '. Credits and discounts arrive as separate negative lines, so the <b>net</b> to pay is ' + usd(CB_NET) + '.', run: function (a) {
        a.show('fno-a-cb-tot');
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'Seven lines are easy to read; real bills have thousands. <b>Group by service</b> first.', run: function (a) {
        a.show('fno-a-cb-sl');
        a.show(cbSvc);
        a.later(300, function () { cbBars(a); });
      }, wait: 2800 },
      { line: [16, 17, 18, 19], say: 'Sort by cost. The top three services are <b>' + Math.round(100 * CB_TOP3 / CB_GROSS) + '%</b> of the bill — that is where to look first.', run: function (a) {
        cbBars(a);
        CB_ORD.forEach(function (i, r) { if (r < 3) { a.add('fno-a-cb-s' + i, 'glow'); a.rm('fno-a-cb-s' + i, 'dim'); } else { a.add('fno-a-cb-s' + i, 'dim'); a.rm('fno-a-cb-s' + i, 'glow'); } });
        note(a, 'fno-a-cb-n', 'green', 'Top 3 services = <b>' + usd(CB_TOP3) + '</b> of ' + usd(CB_GROSS) + ' (' + Math.round(100 * CB_TOP3 / CB_GROSS) + '%). Most bills have a few big lines and a long, cheap tail.');
      }, wait: 3200 },
      { line: [2, 4, 7, 8], say: 'Read the <b>unit</b> on every line: hours run, GB <b>stored</b> per month, GB <b>sent out</b>, millions of requests. Each grows for a different reason.', run: function (a) {
        a.rm(cbSvc, 'glow dim');
        note(a, 'fno-a-cb-n', 'blue', '<b>h</b> = hours a machine ran · <b>GB-mo</b> = data kept for a month · <b>GB</b> out = data sent to the internet · <b>M</b> = million requests.');
      }, wait: 3200 },
      { line: [20, 21, 22, 23, 24], say: 'Now compare with <b>last month</b>. The bill grew by <b>' + signed(CB_GROSS - CB_LASTSUM) + '</b>. Which services moved?', run: function (a) {
        a.rm(cbSvc, 'glow dim');
        CB_D.forEach(function (d, i) { a.text('fno-a-cb-s' + i + 'd', signed(d)); });
        note(a, 'fno-a-cb-n', 'amber', 'Last month ' + usd(CB_LASTSUM) + ' → now ' + usd(CB_GROSS) + ': <b>' + signed(CB_GROSS - CB_LASTSUM) + '</b>. One service explains most of it.');
      }, wait: 3000 },
      { line: [7, 24], say: '<b>Egress</b> grew ' + signed(CB_D[CB_EG]) + ': ' + comma(CB_EG_QLAST) + ' → ' + comma(CB_L[CB_EG_LINE][2]) + ' GB at the <b>same</b> $0.08. Usage changed, not the price — so ask who is sending more data out.', run: function (a) {
        CB_D.forEach(function (d, i) { a.text('fno-a-cb-s' + i + 'd', signed(d)); });
        a.add('fno-a-cb-s' + CB_EG + ' fno-a-cb-l' + CB_EG_LINE, 'glow');
        tone(a, 'fno-a-cb-s' + CB_EG + ' fno-a-cb-l' + CB_EG_LINE, 'red');
        note(a, 'fno-a-cb-n', 'red', 'Egress ' + signed(CB_D[CB_EG]) + ' = ' + Math.round(100 * CB_D[CB_EG] / (CB_GROSS - CB_LASTSUM)) + '% of the rise. Quantity ' + comma(CB_EG_QLAST) + ' → ' +
          comma(CB_L[CB_EG_LINE][2]) + ' GB, price unchanged: a <b>usage</b> change.');
      }, wait: 3400 },
      { line: [10, 24], say: 'Quantity × price, grouped, sorted, compared: that is how to read any bill.', run: function (a) {
        a.show('fno-a-cb-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Unit economics ======================= */
  var UC_M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  var UC_B = [2000, 2150, 2300, 2600, 2900, 3200, 3500];
  var UC_O = [8000, 9000, 10000, 12000, 14000, 16000, 15000];
  var UC_N = 6, UC_JUL = 6, UC_AOV = 4;                 /* six normal months, then July */
  var UC_U = UC_B.map(function (b, k) { return b / UC_O[k]; });
  var UC_VAR = (UC_B[UC_N - 1] - UC_B[0]) / (UC_O[UC_N - 1] - UC_O[0]);
  var UC_FIX = UC_B[0] - UC_VAR * UC_O[0];
  var UC_EXP = UC_FIX + UC_VAR * UC_O[UC_JUL];
  var UC_GAP = UC_B[UC_JUL] - UC_EXP;
  var UC_MAX = 3500;
  if (UC_VAR !== 0.15 || UC_FIX !== 800 || UC_EXP !== 3050 || UC_GAP !== 450 ||
    range(UC_N).some(function (k) { return Math.abs(UC_FIX + UC_VAR * UC_O[k] - UC_B[k]) > 1e-9; }) ||
    UC_U.map(function (u) { return u.toFixed(3); }).join() !== '0.250,0.239,0.230,0.217,0.207,0.200,0.233' ||
    UC_B[UC_N - 1] / UC_B[0] !== 1.6 || UC_O[UC_N - 1] / UC_O[0] !== 2 || (UC_U[UC_N - 1] / UC_AOV).toFixed(2) !== '0.05') throw new Error('unit-costs: data');
  var UC_X = function (k) { return 34 + k * 68; };
  var ucCols = ids('fno-a-uc-c', UC_M.length);
  /* columns 0..n-1 visible; part: 'b' bill only, 'o' + orders, 'u' + unit cost */
  var ucShow = function (a, n, part) {
    ucCols.forEach(function (id, k) {
      if (k >= n) { a.hide(id); return; }
      a.show(id);
      a.css(id + 'b', 'height', pct(UC_B[k] / UC_MAX));
      a.text(id + 'o', part !== 'b' ? comma(UC_O[k]) : '');
      a.text(id + 'u', part === 'u' ? '$' + UC_U[k].toFixed(3) : '');
      tone(a, id + 'u', part === 'u' ? (k === UC_JUL ? 'red' : 'green') : '');
    });
  };

  S.push({
    level: 'core', id: 'unit-costs', title: 'Unit Economics', pillar: 'Unit cost', file: 'unit_cost.py',
    tag: 'A rising bill is not bad news by itself. Divide it by a <b>business unit</b> (orders, users) and split it into <b>fixed</b> and <b>variable</b> parts to see if the business is getting more efficient. (The Cloud track’s case computed cost per order once; here we track it over time.)',
    code: [
      '# PaperKite · monthly · example data',
      'BILL = [2000, 2150, 2300, 2600, 2900, 3200]',
      'ORDERS = [8000, 9000, 10000,',
      '          12000, 14000, 16000]',
      'unit = [b / o for b, o in zip(BILL, ORDERS)]',
      'print([round(u, 3) for u in unit])',
      '# 0.25 0.239 0.23 0.217 0.207 0.2',
      'print(BILL[-1] / BILL[0])      # 1.6',
      'print(unit[-1] / unit[0])      # 0.8',
      '# bill = fixed + var * orders',
      'dB = BILL[-1] - BILL[0]        # 1200',
      'dO = ORDERS[-1] - ORDERS[0]    # 8000',
      'var = dB / dO                  # $0.15',
      'fixed = BILL[0] - var * ORDERS[0]  # 800',
      '# July: 15,000 orders, bill $3,500',
      'expect = fixed + var * 15000   # 3050',
      'print(round(3500 / 15000, 3))  # 0.233',
      'print(3500 - expect)           # 450',
      'AOV = 4.00                     # $/order',
      'print(unit[-1] / AOV)          # 0.05'
    ].join('\n'),
    html: svg() +
      I('fno-a-uc-rg', 20, 8, '<span class="region-l">PaperKite · monthly bill · example data</span>', { w: 490, h: 330, cls: 'region hidden' }) +
      I('fno-a-uc-lg', 34, 306, '<span class="fno-a-lg"><i class="fno-a-sw blue"></i>bill</span><span class="fno-a-lg">orders</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw green"></i>$ per order</span>', { w: 470, cls: 'fno-a-legend hidden' }) +
      UC_M.map(function (m, k) {
        return I('fno-a-uc-c' + k, UC_X(k), 44, '<b class="fno-a-cv">' + usd(UC_B[k]) + '</b>' +
          '<span class="fno-a-cbar"><i id="fno-a-uc-c' + k + 'b"></i></span><small class="fno-a-cm">' + m + '</small>' +
          '<span class="fno-a-co" id="fno-a-uc-c' + k + 'o"></span><b class="fno-a-cu" id="fno-a-uc-c' + k + 'u"></b>',
          { w: 60, h: 254, cls: 'fno-a-col ' + (k === UC_JUL ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      I('fno-a-uc-sum', 530, 8, '<div class="hd">Jan → Jun</div>' +
        '<div class="field"><i>bill</i><b>+' + Math.round(100 * (UC_B[UC_N - 1] / UC_B[0] - 1)) + '%</b></div>' +
        '<div class="field"><i>orders</i><b>+' + Math.round(100 * (UC_O[UC_N - 1] / UC_O[0] - 1)) + '%</b></div>' +
        '<div class="field"><i>$ per order</i><b>−' + Math.round(100 * (1 - UC_U[UC_N - 1] / UC_U[0])) + '%</b></div>', { w: 250, cls: 'card green hidden' }) +
      I('fno-a-uc-jul', 530, 8, '<div class="hd">July check</div>' +
        '<div class="field"><i>expected by model</i><b>' + usd(UC_EXP) + '</b></div>' +
        '<div class="field"><i>actual bill</i><b>' + usd(UC_B[UC_JUL]) + '</b></div>' +
        '<div class="field"><i>unexplained</i><b>+' + usd(UC_GAP) + '</b></div>', { w: 250, cls: 'card red hidden' }) +
      I('fno-a-uc-fit', 530, 160, '<div class="hd">bill = fixed + var × orders</div>' +
        '<div class="field"><i>fixed</i><b>' + usd(UC_FIX) + '/mo</b></div>' +
        '<div class="field"><i>variable</i><b>$' + UC_VAR.toFixed(2) + '/order</b></div>' +
        '<div class="field" id="fno-a-uc-avg"><i>avg (Jun)</i><b>$' + UC_U[UC_N - 1].toFixed(2) + '/order</b></div>', { w: 250, cls: 'card purple hidden' }) +
      noteBox('fno-a-uc-n', 20, 348, 760) +
      moral('fno-a-uc-moral', 398, 'Watch cost per unit, not just the total'),
    steps: [
      { line: 1, say: 'PaperKite’s cloud bill rose from <b>' + usd(UC_B[0]) + '</b> to <b>' + usd(UC_B[UC_N - 1]) + '</b> in six months — up 60%. Is that bad?', run: function (a) {
        a.show('fno-a-uc-rg');
        ucShow(a, UC_N, 'b');
      }, wait: 2800 },
      { line: [2, 3], say: 'Put the <b>business</b> next to it: orders doubled, from ' + comma(UC_O[0]) + ' to ' + comma(UC_O[UC_N - 1]) + '.', run: function (a) {
        ucShow(a, UC_N, 'o');
      }, wait: 2600 },
      { line: [4, 5, 6], say: 'Divide: <b>cost per order</b> = bill ÷ orders. It fell from $' + UC_U[0].toFixed(3) + ' to <b>$' + UC_U[UC_N - 1].toFixed(3) + '</b>.', run: function (a) {
        a.show('fno-a-uc-lg');
        ucShow(a, UC_N, 'u');
      }, wait: 2800 },
      { line: [7, 8], say: 'Bill +60%, orders +100%, cost per order −20%. The business grew <b>and</b> got more efficient. That is good news.', run: function (a) {
        ucShow(a, UC_N, 'u');
        a.show('fno-a-uc-sum');
      }, wait: 3000 },
      { line: [9, 10, 11, 12, 13], say: 'Fit a straight line: <b>bill = ' + usd(UC_FIX) + ' fixed + $' + UC_VAR.toFixed(2) + ' per order</b>. The fixed part is the always-on base (database, minimum servers).', run: function (a) {
        a.show('fno-a-uc-fit');
      }, wait: 3200 },
      { line: [12, 13], say: 'One more order costs <b>$' + UC_VAR.toFixed(2) + '</b> (the <b>marginal</b> cost), less than the $' + UC_U[UC_N - 1].toFixed(2) + ' average. As orders grow, the fixed $800 is shared by more orders.', run: function (a) {
        a.show('fno-a-uc-fit');
        a.add('fno-a-uc-avg', 'fno-a-hot');
        note(a, 'fno-a-uc-n', 'purple', 'Average = $' + UC_VAR.toFixed(2) + ' + ' + usd(UC_FIX) + ' ÷ orders → falls towards <b>$' + UC_VAR.toFixed(2) + '</b> as orders grow. That is economies of scale.');
      }, wait: 3400 },
      { line: [14, 16], say: 'July: the bill rose to <b>' + usd(UC_B[UC_JUL]) + '</b> but orders <b>fell</b> to ' + comma(UC_O[UC_JUL]) + '. Cost per order jumps to $' + UC_U[UC_JUL].toFixed(3) + '.', run: function (a) {
        a.rm('fno-a-uc-avg', 'fno-a-hot');
        ucShow(a, UC_M.length, 'u');
        a.add('fno-a-uc-c' + UC_JUL, 'glow');
        note(a, 'fno-a-uc-n', 'red', 'The total alone looks like normal growth. The <b>unit cost</b> shows something changed.');
      }, wait: 3000 },
      { line: [15, 17], say: 'The model expects ' + usd(UC_FIX) + ' + ' + comma(UC_O[UC_JUL]) + ' × $' + UC_VAR.toFixed(2) + ' = ' + usd(UC_EXP) + '. <b>' + usd(UC_GAP) + '</b> is unexplained — find it before it becomes the new normal.', run: function (a) {
        a.hide('fno-a-uc-sum');
        a.show('fno-a-uc-jul');
        note(a, 'fno-a-uc-n', 'red', 'Unexplained <b>+' + usd(UC_GAP) + '</b>: a forgotten test cluster? a new feature? Unit cost points you to the right month.');
      }, wait: 3200 },
      { line: [18, 19], say: 'Leaders understand this ratio: cloud is <b>' + Math.round(100 * UC_U[UC_N - 1] / UC_AOV) + '%</b> of a $' + UC_AOV.toFixed(2) + ' order. Track it next to revenue and margin.', run: function (a) {
        a.rm('fno-a-uc-c' + UC_JUL, 'glow');
        note(a, 'fno-a-uc-n', 'green', 'June: $' + UC_U[UC_N - 1].toFixed(2) + ' cloud cost ÷ $' + UC_AOV.toFixed(2) + ' average order = <b>' + Math.round(100 * UC_U[UC_N - 1] / UC_AOV) + '% of revenue</b> — a number product and finance can plan with.');
      }, wait: 3200 },
      { line: [4, 15], say: 'A bigger bill can be a healthy business. A bigger <b>cost per unit</b> needs a reason.', run: function (a) {
        a.show('fno-a-uc-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Tagging & cost allocation ======================= */
  /* name, team tag ('' = untagged, 'shared'), $ this month */
  var AL_R = [
    ['shop-web', 'shop', 800], ['search-api', 'search', 400], ['data-batch', 'data', 300],
    ['tmp-vm', '', 250], ['old-disk', '', 100], ['shared-db', 'shared', 500], ['platform', 'shared', 150]
  ];
  var AL_T = ['shop', 'search', 'data'];                 /* teams; bucket 3 = unallocated */
  var AL_OWNER = { 3: 'data' };                          /* row index → owner found from created-by */
  var AL_DB = 5, AL_PLAT = 6, AL_DBUSE = [0.7, 0.3, 0];  /* query share of the shared database */
  var AL_TOT = AL_R.reduce(function (s, r) { return s + r[2]; }, 0);
  var alSum = function (f) { return AL_R.reduce(function (s, r) { return s + (f(r) ? r[2] : 0); }, 0); };
  var AL_OWNED = alSum(function (r) { return AL_T.indexOf(r[1]) >= 0; });
  var AL_SHARED = alSum(function (r) { return r[1] === 'shared'; });
  var AL_UNTAG = AL_TOT - AL_OWNED - AL_SHARED;
  /* per team: [direct, db share, platform share]; bucket 3 = unallocated */
  var AL_B = AL_T.map(function (t, k) {
    var direct = AL_R.reduce(function (s, r, i) { return s + ((AL_OWNER[i] || r[1]) === t ? r[2] : 0); }, 0);
    return [direct, AL_R[AL_DB][2] * AL_DBUSE[k], AL_R[AL_PLAT][2] / AL_T.length];
  });
  var AL_UN = AL_TOT - AL_B.reduce(function (s, b) { return s + b[0] + b[1] + b[2]; }, 0);
  AL_B.push([AL_UN, 0, 0]);
  var AL_FIN = AL_B.map(function (b) { return b[0] + b[1] + b[2]; });
  var AL_EVEN = AL_R[AL_DB][2] / AL_T.length;
  if (AL_TOT !== 2500 || AL_OWNED / AL_TOT !== 0.6 || AL_SHARED / AL_TOT !== 0.26 || AL_UNTAG / AL_TOT !== 0.14 ||
    AL_FIN.join() !== '1200,600,600,100' || Math.round(AL_EVEN) !== 167 || AL_B[2][0] !== 550) throw new Error('allocation: data');
  var AL_SC = 1250;
  var alRows = ids('fno-a-al-r', AL_R.length), alBk = ids('fno-a-al-b', 4);
  var AL_BT = ['green', 'blue', 'purple', 'red'];
  var AL_BN = ['shop', 'search', 'data', 'unallocated'];
  /* stage s: 0 direct only, 1 + db share, 2 + platform */
  var alFill = function (a, s) {
    a.show(alBk);
    AL_B.forEach(function (b, k) {
      a.css('fno-a-al-b' + k + 'x0', 'width', pct(b[0] / AL_SC));
      a.css('fno-a-al-b' + k + 'x1', 'width', pct(s >= 1 ? b[1] / AL_SC : 0));
      a.css('fno-a-al-b' + k + 'x2', 'width', pct(s >= 2 ? b[2] / AL_SC : 0));
      a.text('fno-a-al-b' + k + 'v', usd(b[0] + (s >= 1 ? b[1] : 0) + (s >= 2 ? b[2] : 0)));
    });
  };
  var alOwners = function (a) {
    a.text('fno-a-al-r3o', '→ data'); tone(a, 'fno-a-al-r3o', 'green');
    a.text('fno-a-al-r4o', '? orphan'); tone(a, 'fno-a-al-r4o', 'amber');
  };
  var alTagChip = function (t) {
    return t === '' ? '<b class="fno-a-tag red">no tag</b>' : '<b class="fno-a-tag ' + (t === 'shared' ? 'purple' : 'blue') + '">' + t + '</b>';
  };

  S.push({
    level: 'core', id: 'allocation', title: 'Tagging & Cost Allocation', pillar: 'Allocation', file: 'allocate.py',
    tag: 'Give every dollar an <b>owner</b>: direct costs by tag, untagged costs traced and fixed, and <b>shared</b> costs split by a fair driver. (The Cloud track measured tag coverage; here we finish the allocation.)',
    code: [
      '# PaperKite · one month · example data',
      'RES = [  # name, team tag, $ this month',
      '  ("shop-web", "shop", 800),',
      '  ("search-api", "search", 400),',
      '  ("data-batch", "data", 300),',
      '  ("tmp-vm", None, 250),',
      '  ("old-disk", None, 100),',
      '  ("shared-db", "shared", 500),',
      '  ("platform", "shared", 150)]',
      'total = sum(c for *_, c in RES)   # 2500',
      'owned = sum(c for _, t, c in RES',
      '            if t not in (None, "shared"))',
      'print(owned / total)              # 0.6',
      'OWNER = {"tmp-vm": "data"}  # created-by',
      'bill = {"shop": 0, "search": 0, "data": 0}',
      'for n, t, c in RES:',
      '    t = OWNER.get(n, t)',
      '    if t in bill: bill[t] += c',
      'DB_USE = {"shop": .7, "search": .3}',
      'for t, s in DB_USE.items():',
      '    bill[t] += 500 * s     # by queries',
      'for t in bill:',
      '    bill[t] += 150 / 3     # even split',
      'print(bill)    # 1200 / 600 / 600',
      'print(total - sum(bill.values()))  # 100'
    ].join('\n'),
    html: svg() +
      I('fno-a-al-hl', 20, 8, 'PaperKite resources · <b>' + usd(AL_TOT) + '</b> this month', { cls: 'label hidden' }) +
      AL_R.map(function (r, i) {
        return I('fno-a-al-r' + i, 20, 34 + i * 38, cell(112, r[0], 'm') + cell(86, alTagChip(r[1])) +
          cell(86, '', 'fno-a-own', 'fno-a-al-r' + i + 'o') + cell(70, usd(r[2]), 'r b'),
          { w: 400, h: 32, cls: 'fno-a-row ' + (r[1] === '' ? 'red' : r[1] === 'shared' ? 'purple' : 'gray') + ' hidden' });
      }).join('') +
      I('fno-a-al-cov', 20, 306, '<span class="fno-a-stack"><i class="green" style="width:' + pct(AL_OWNED / AL_TOT) + '"></i>' +
        '<i class="purple" style="width:' + pct(AL_SHARED / AL_TOT) + '"></i><i class="red" style="width:' + pct(AL_UNTAG / AL_TOT) + '"></i></span>' +
        '<span class="fno-a-legend"><span class="fno-a-lg"><i class="fno-a-sw green"></i>team ' + Math.round(100 * AL_OWNED / AL_TOT) + '%</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw purple"></i>shared ' + Math.round(100 * AL_SHARED / AL_TOT) + '%</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw red"></i>no tag ' + Math.round(100 * AL_UNTAG / AL_TOT) + '%</span></span>',
        { w: 400, h: 52, cls: 'fno-a-cov hidden' }) +
      I('fno-a-al-bl', 446, 8, 'monthly cost by owner (showback)', { cls: 'label hidden' }) +
      AL_BN.map(function (n, k) {
        return I('fno-a-al-b' + k, 446, 34 + k * 58, '<div class="fno-a-bt"><b class="fno-a-tag">' + n + '</b><b class="fno-a-bv" id="fno-a-al-b' + k + 'v">$0</b>' +
          '<b class="fno-a-bp" id="fno-a-al-b' + k + 'p"></b></div>' +
          '<span class="fno-a-stack"><i class="green" id="fno-a-al-b' + k + 'x0"></i><i class="purple" id="fno-a-al-b' + k + 'x1"></i>' +
          '<i class="amber" id="fno-a-al-b' + k + 'x2"></i></span>', { w: 334, h: 50, cls: 'fno-a-bk ' + AL_BT[k] + ' hidden' });
      }).join('') +
      I('fno-a-al-lg', 446, 268, '<span class="fno-a-lg"><i class="fno-a-sw green"></i>direct</span><span class="fno-a-lg"><i class="fno-a-sw purple"></i>shared db</span>' +
        '<span class="fno-a-lg"><i class="fno-a-sw amber"></i>platform</span>', { w: 334, cls: 'fno-a-legend hidden' }) +
      noteBox('fno-a-al-n', 446, 296, 334) +
      moral('fno-a-al-moral', 398, 'Every dollar gets an owner — and a fair rule for shared costs'),
    steps: [
      { line: [1, 2, 3, 4, 5, 6, 7, 8], say: 'Seven resources. Most carry a <b>team</b> tag, two are <b>shared</b>, and two have <b>no tag</b> at all.', run: function (a) {
        a.show('fno-a-al-hl');
        a.show(alRows);
      }, wait: 2800 },
      { line: [9, 10, 11, 12], say: '<b>Tag coverage</b>: only ' + Math.round(100 * AL_OWNED / AL_TOT) + '% of the cost belongs to a team; ' + Math.round(100 * AL_SHARED / AL_TOT) + '% is shared and ' +
        Math.round(100 * AL_UNTAG / AL_TOT) + '% has no tag. Nobody will act on a cost they do not own.', run: function (a) {
        a.show('fno-a-al-cov');
      }, wait: 3200 },
      { line: [13, 16], say: 'Trace the gaps. <b>tmp-vm</b> was created by the data team’s account, so it goes to <b>data</b>. <b>old-disk</b> has no owner: an orphan to review and delete.', run: function (a) {
        alOwners(a);
        a.add('fno-a-al-r3 fno-a-al-r4', 'glow');
      }, wait: 3200 },
      { line: [14, 15, 16, 17], say: 'Put <b>direct</b> costs in each owner’s bucket: shop ' + usd(AL_B[0][0]) + ', search ' + usd(AL_B[1][0]) + ', data ' + usd(AL_B[2][0]) +
        '. The orphan stays <b>unallocated</b>.', run: function (a) {
        a.rm(alRows, 'glow');
        alOwners(a);
        a.show('fno-a-al-bl fno-a-al-lg');
        alFill(a, 0);
      }, wait: 3000 },
      { line: [18, 19, 20], say: 'The shared database serves shop and search. Split its ' + usd(AL_R[AL_DB][2]) + ' by a <b>driver</b> — the share of queries: shop +' + usd(AL_B[0][1]) +
        ', search +' + usd(AL_B[1][1]) + '.', run: function (a) {
        a.add('fno-a-al-r' + AL_DB, 'glow');
        alFill(a, 1);
      }, wait: 3200 },
      { line: [18, 19, 20], say: 'Why not split it evenly? Then the data team pays <b>' + usd(AL_EVEN) + '</b> for a database it never queries — and stops trusting the numbers.', run: function (a) {
        alFill(a, 1);
        a.rm('fno-a-al-r' + AL_DB, 'glow');
        a.add('fno-a-al-b2', 'glow');
        note(a, 'fno-a-al-n', 'amber', 'Even split: data +' + usd(AL_EVEN) + ' for nothing. For big shared costs use a <b>usage driver</b> (queries, GB, CPU-hours).');
      }, wait: 3200 },
      { line: [21, 22], say: 'The small platform fee (' + usd(AL_R[AL_PLAT][2]) + ') is split <b>evenly</b>: +' + usd(AL_B[0][2]) + ' each. For small costs a simple rule beats a perfect one.', run: function (a) {
        a.rm('fno-a-al-b2', 'glow');
        a.add('fno-a-al-r' + AL_PLAT, 'glow');
        alFill(a, 2);
        note(a, 'fno-a-al-n', 'blue', 'Small shared costs: an even or proportional split is fine. Write the rule down so every team sees it.');
      }, wait: 3000 },
      { line: [23, 24], say: '<b>Showback</b>: shop ' + usd(AL_FIN[0]) + ', search ' + usd(AL_FIN[1]) + ', data ' + usd(AL_FIN[2]) + ', and ' + usd(AL_FIN[3]) +
        ' (' + Math.round(100 * AL_FIN[3] / AL_TOT) + '%) still unallocated. Every dollar is accounted for.', run: function (a) {
        a.rm('fno-a-al-r' + AL_PLAT, 'glow');
        alFill(a, 2);
        AL_FIN.forEach(function (v, k) { a.text('fno-a-al-b' + k + 'p', Math.round(100 * v / AL_TOT) + '%'); });
        note(a, 'fno-a-al-n', 'green', 'Total ' + usd(AL_FIN.reduce(function (s, v) { return s + v; }, 0)) + ' = bill ' + usd(AL_TOT) + '. Allocation must always add back up to the bill.');
      }, wait: 3200 },
      { line: [13, 24], say: 'Then fix the cause: <b>require</b> team and env tags when a resource is created, and report coverage every week. A common goal: under 5% unallocated.', run: function (a) {
        AL_FIN.forEach(function (v, k) { a.text('fno-a-al-b' + k + 'p', Math.round(100 * v / AL_TOT) + '%'); });
        note(a, 'fno-a-al-n', 'purple', 'Tag policy: <b>team</b>, <b>env</b>, <b>cost-centre</b> required at creation; untagged resources are flagged daily.');
      }, wait: 3200 },
      { line: [17, 20, 22], say: 'Direct by tag, gaps traced, shared costs split by a written rule.', run: function (a) {
        a.show('fno-a-al-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cloud-bill': {
      facts: [
        ['Line item', 'One row of the bill: service, usage type, quantity, unit, unit price and cost. Exports (CSV or a billing table) hold millions of them'],
        ['Gross vs net', 'Gross = usage × list price. Net = after credits, discounts and commitments. Know which one a chart shows'],
        ['Usage vs price', 'A change in cost = change in quantity × price + change in price × quantity. Most month-to-month jumps are usage'],
        ['Pareto', 'A few services usually make most of the bill; start there and ignore the long tail until later'],
        ['Example prices', 'All prices in this track are made up for teaching. Real prices differ by provider, region and contract']
      ],
      pitfalls: [
        'Comparing a 31-day month with a 30-day month (or February) without adjusting — hourly services change by 3–10% on calendar alone.',
        'Reading the net total only: a credit that ends next month hides real growth today.',
        'Mixing units: GB-month stored and GB transferred are different things with different drivers.',
        'Looking at the invoice once a month instead of the daily billing export.'
      ],
      uses: [
        'A weekly “top movers” report: the five services whose cost changed most, with quantity and price change.',
        'Explaining a bill to finance in one table: last month, this month, change, reason.',
        'Spotting new services that appeared on the bill for the first time.'
      ],
      interview: [
        { q: 'The bill jumped 20% this month. How do you investigate?', a: 'Group by service and sort by change. For the top movers, split the change into quantity and unit price. Then drill into usage type, account and tags to find which resources and teams caused it, and check for calendar effects or ended credits.' },
        { q: 'What is the difference between gross and net cost?', a: 'Gross is usage at list price. Net subtracts credits, negotiated discounts and commitment benefits. Teams often see gross in dashboards while finance pays net, so label every chart.' },
        { q: 'Why look at the billing export instead of the invoice?', a: 'The invoice is a monthly summary. The export has every line item with resource ids, tags and hours, so you can see changes daily and attribute them to owners.' }
      ]
    },

    'unit-costs': {
      facts: [
        ['Unit cost', 'Cloud cost ÷ a business unit: per order, per active user, per GB processed, per API call'],
        ['Fixed + variable', '<code>bill ≈ fixed + var × units</code>. Fit it with a straight line over several months'],
        ['Marginal cost', 'What one more unit costs (the slope). Average cost falls towards it as volume grows'],
        ['Cost as % of revenue', 'Unit cost ÷ revenue per unit. Lets product and finance plan pricing and margin'],
        ['FinOps view', 'FinOps (a practice for cloud financial management) treats unit cost as a key outcome metric, not the total bill']
      ],
      pitfalls: [
        'Picking a unit the team cannot influence or that does not drive cost (e.g. page views for a batch system).',
        'Dividing by a unit from a different period (orders from one month, bill from another).',
        'Using only two points to fit a line when the data is noisy — use all months and look at the error.',
        'Celebrating a falling unit cost while quality or speed quietly got worse.'
      ],
      uses: [
        'A dashboard with cost per order next to orders, so a rising bill is judged in context.',
        'Pricing a new plan: if a heavy customer costs $0.40 per day, the plan must cover it.',
        'Alerting when unit cost moves, which catches waste that total-cost alerts miss during growth.'
      ],
      interview: [
        { q: 'The cloud bill doubled. Is that a problem?', a: 'Not necessarily. Compare it with business volume. If orders tripled, cost per order fell and the business is more efficient. If orders were flat, cost per order doubled and something needs explaining.' },
        { q: 'What is the difference between average and marginal unit cost?', a: 'Average = total cost ÷ units, which includes the fixed base. Marginal = cost of one more unit, the variable part only. Average approaches marginal as volume grows.' },
        { q: 'How do you choose a unit metric?', a: 'Pick something that drives the cost, that the business already tracks, and that the team can influence: orders for a shop, active users for an app, GB processed for a data platform. Keep one main metric per product.' }
      ]
    },

    'allocation': {
      facts: [
        ['Tag / label', 'A key-value pair on a resource (team=shop, env=prod) that is copied into billing data'],
        ['Tag coverage', 'Share of cost that carries the required tags. A common goal is 90–95% or more'],
        ['Shared costs', 'Split by a driver (queries, GB, CPU-hours), proportionally to direct cost, evenly, or kept central'],
        ['Showback vs chargeback', 'Showback shows each team its cost; chargeback moves the money in the books. Most start with showback'],
        ['Untaggable cost', 'Some lines (support fees, some network, credits) cannot be tagged and always need a rule']
      ],
      pitfalls: [
        'Tags added after the fact: billing data usually only carries tags from when they were set, not the past.',
        'Free-text tag values (“Shop”, “shop-team”, “SHOP”) that split one owner into three.',
        'A clever allocation rule nobody understands — teams then argue about the rule instead of the cost.',
        'Allocations that do not add back up to the invoice total.'
      ],
      uses: [
        'Monthly showback reports so each team sees its own cost and trend.',
        'Policy checks in infrastructure code that refuse resources without team and env tags.',
        'Account- or project-per-team structures, which give ownership even when tags are missing.'
      ],
      interview: [
        { q: 'How would you allocate a shared database?', a: 'Find a usage driver that tracks cost, such as query time, storage or connections per team, and split by it. If no driver exists, split proportionally to direct cost or keep it in a central platform budget, and document the rule.' },
        { q: 'Tag coverage is 60%. What do you do?', a: 'Short term, trace the untagged cost by account, creator and naming, and assign owners. Long term, make tags required at creation, standardise allowed values, and report coverage weekly per team.' },
        { q: 'Showback or chargeback first?', a: 'Usually showback: it builds trust in the numbers without accounting changes. Move to chargeback once allocation is accurate and teams agree on the rules.' }
      ]
    }
  });
})();
