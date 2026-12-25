/* How to Learn a New Domain Fast track: Advanced lessons (level 'adv'):
 * KPIs and how they are computed, regulations and risks, finding where IT and AI can help,
 * validating your understanding.
 * Running example: Hoshi Foods (a regional food wholesaler in Osaka) and its vendor Sakura Systems
 * (Aya, team lead; Ken, developer). People, companies and figures are fictional examples.
 * Laws and rules are described as of 2026, in outline only: general education, not legal or tax advice.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; each step finds its note lines by their FULL
 * text (at(...) throws if a line is missing, and identical strings translate identically).
 * Every step paints its full end state from a visibility table (VIS: key -> [first step, last step]),
 * so a deep link lands on the same picture as playback. Every class and id starts with tlearnadoma-a-
 * (CSS: advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tlearnadoma-a-';
  var TONES = 'gray blue green red amber purple';

  var ids = function (keys) { return keys.split(' ').map(function (k) { return P + k; }).join(' '); };
  var tone = function (a, keys, t) { a.rm(ids(keys), TONES); a.add(ids(keys), t); };
  var vis = function (a, k, table) {
    Object.keys(table).forEach(function (key) {
      var r = table[key];
      if (k >= r[0] && k <= r[1]) a.show(P + key); else a.hide(P + key);
    });
  };
  var onIf = function (a, cond, keys, cls) { a[cond ? 'add' : 'rm'](ids(keys), cls); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var j = lines.indexOf(arguments[k]);
        if (j < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(j);
      }
      return out;
    };
  };
  var moral = function (key, text) { return I(P + key, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var steps = function (list, paint) {
    return list.map(function (s, k) {
      return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { paint(a, k); } };
    });
  };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var pct = function (a, b) { return Math.round(a / b * 100); };

  var S = [];

  /* ======================= 1. KPIs and How They Are Computed ======================= */
  var N1 = [
    '# KPIs and How They Are Computed',
    'A KPI is a formula, not just a number',
    '',
    '# Same name, two numbers',
    '- Sales: fill rate 94%',
    '- Warehouse: fill rate 98%',
    '',
    '# Ask four things',
    '- Numerator: what is counted?',
    '- Denominator: out of what?',
    '- Period: which days?',
    '- Source: which system or sheet?',
    '',
    '# Two recipes',
    '- Line fill rate: 1,880 ÷ 2,000 lines = 94%',
    '- Unit fill rate: 49,000 ÷ 50,000 units = 98%',
    '- The customer feels the line rate',
    '',
    '# More key KPIs',
    '- Gross margin: (400 − 340) ÷ 400 = 15%',
    '- Days of stock: 170 ÷ 340 × 30 = 15 days',
    '- On-time delivery: 8,640 ÷ 9,000 = 96%',
    '',
    '# Takeaway',
    '- Ask for the formula, not just the number'
  ];
  var at1 = finder(N1, 'kpis-computed');
  var LINES = { ordered: 2000, full: 1880 }, UNITS = { ordered: 50000, shipped: 49000 };
  var SALES = 400, COGS = 340, INV = 170, DAYS = 30; /* ¥M for one month */
  var DELIV = { all: 9000, onTime: 8640 };
  var LFR = pct(LINES.full, LINES.ordered), UFR = pct(UNITS.shipped, UNITS.ordered);
  var GM = pct(SALES - COGS, SALES), DOS = INV / COGS * DAYS, TURN = COGS / INV, OTD = pct(DELIV.onTime, DELIV.all);
  if (LFR !== 94 || UFR !== 98 || GM !== 15 || DOS !== 15 || TURN !== 2 || OTD !== 96 || SALES * 12 !== 4800)
    throw new Error('kpis-computed: data drifted');
  var RECIPES = [
    ['…', '…', '…', '…'],
    ['Lines shipped in full', 'Lines ordered', 'Mon–Sun, last week', 'Order system'],
    ['Units shipped', 'Units ordered', 'Mon–Sun, last week', 'WMS']
  ];
  var row = function (key, label) { return '<div class="field"><i>' + label + '</i><b id="' + P + key + '">…</b></div>'; };
  var bar = function (key, label, a, b, p) {
    return '<div class="tlearnadoma-a-bar" id="' + P + key + '"><div class="tlearnadoma-a-bl"><span>' + label + '</span><b>' + num(a) + ' ÷ ' + num(b) + ' = ' + p + '%</b></div>' +
      '<div class="tlearnadoma-a-tk"><i id="' + P + key + 'f"></i></div></div>';
  };
  var V1 = {
    dash: [0, 4], rcp: [1, 4], bars: [2, 4], gl: [4, 4], gm: [5, 7], dos: [6, 7], tbl: [7, 7], m1: [8, 8]
  };
  var paint1 = function (a, k) {
    vis(a, k, V1);
    var r = RECIPES[k === 2 ? 1 : k >= 3 ? 2 : 0];
    ['rn', 'rd', 'rp', 'rs'].forEach(function (key, j) { a.text(P + key, r[j]); });
    a.text(P + 'rh', k === 2 ? 'Sales’ recipe' : k >= 3 ? 'Warehouse’s recipe' : 'KPI recipe');
    tone(a, 'rcp', k === 2 ? 'blue' : k >= 3 ? 'purple' : 'gray');
    a.css(P + 'b0f', 'width', (k >= 2 ? LFR : 0) + '%');
    a.css(P + 'b1f', 'width', (k >= 3 ? UFR : 0) + '%');
    onIf(a, k === 0, 'ds dw', 'glow');
    if (k === 1) a.flash(P + 'rcp');
    if (k === 4) a.flash(P + 'gl');
    if (k === 5) a.flash(P + 'gmv');
    if (k === 6) a.flash(P + 'dosv');
  };
  S.push({
    level: 'adv', id: 'kpis-computed', title: 'KPIs and How They Are Computed', pillar: 'Numbers', file: 'kpis-computed.md',
    tag: 'Two teams report a different <b>fill rate</b>. Both are right: they use different <b>formulas</b>.',
    code: N1.join('\n'),
    html:
      I(P + 'dash', 20, 20, '<div class="hd">Weekly report · fill rate</div>' +
        '<div class="field" id="' + P + 'ds"><i>Sales</i><b>' + LFR + '%</b></div>' +
        '<div class="field" id="' + P + 'dw"><i>Warehouse</i><b>' + UFR + '%</b></div>', { w: 360, cls: 'card amber hidden' }) +
      I(P + 'rcp', 20, 150, '<div class="hd" id="' + P + 'rh"></div>' + row('rn', 'Numerator') + row('rd', 'Denominator') + row('rp', 'Period') + row('rs', 'Source'),
        { w: 360, cls: 'card gray hidden' }) +
      I(P + 'bars', 400, 20, '<div class="hd">Same week, two formulas</div>' +
        bar('b0', 'Line fill rate', LINES.full, LINES.ordered, LFR) + bar('b1', 'Unit fill rate', UNITS.shipped, UNITS.ordered, UFR), { w: 380, cls: 'card blue hidden' }) +
      I(P + 'gl', 400, 230, '<div class="hd">Glossary: two names</div><div class="tlearnadoma-a-sm">Line fill rate = what the customer feels: one missing item means a phone call.</div>' +
        '<div class="tlearnadoma-a-sm">Unit fill rate = what the warehouse moves.</div>', { w: 380, cls: 'card green hidden' }) +
      I(P + 'gm', 20, 20, '<div class="hd">Gross margin · November</div>' +
        '<div class="field"><i>Sales</i><b>¥' + SALES + 'M</b></div><div class="field"><i>Cost of goods</i><b>¥' + COGS + 'M</b></div>' +
        '<div class="tlearnadoma-a-res" id="' + P + 'gmv">(' + SALES + ' − ' + COGS + ') ÷ ' + SALES + ' = <b>' + GM + '%</b></div>', { w: 370, cls: 'card blue hidden' }) +
      I(P + 'dos', 410, 20, '<div class="hd">Days of stock · November</div>' +
        '<div class="field"><i>Average stock (at cost)</i><b>¥' + INV + 'M</b></div><div class="field"><i>Cost of goods</i><b>¥' + COGS + 'M</b></div>' +
        '<div class="tlearnadoma-a-res" id="' + P + 'dosv">' + INV + ' ÷ ' + COGS + ' × ' + DAYS + ' = <b>' + DOS + ' days</b></div>', { w: 370, cls: 'card purple hidden' }) +
      I(P + 'tbl', 20, 200, '<div class="hd">KPI sheet · Hoshi Foods</div>' + [
        ['Line fill rate', 'lines in full ÷ lines ordered', LFR + '%'],
        ['Gross margin', '(sales − cost of goods) ÷ sales', GM + '%'],
        ['Days of stock', 'average stock ÷ cost of goods × days', DOS + ' days'],
        ['On-time delivery', 'on-time drops ÷ all drops', OTD + '%']
      ].map(function (t) { return '<div class="tlearnadoma-a-kr"><b>' + t[0] + '</b><span>' + t[1] + '</span><em>' + t[2] + '</em></div>'; }).join(''),
        { w: 760, cls: 'card green hidden' }) +
      moral('m1', 'Ask for the formula, not just the number'),
    steps: steps([
      [at1('# KPIs and How They Are Computed', '# Same name, two numbers', '- Sales: fill rate 94%', '- Warehouse: fill rate 98%'), 'In the weekly meeting, Sales reports a <b>fill rate of 94%</b>. The warehouse reports 98%. Same name, same week.', 3800],
      [at1('A KPI is a formula, not just a number', '# Ask four things', '- Numerator: what is counted?', '- Denominator: out of what?', '- Period: which days?', '- Source: which system or sheet?'), 'Ken asks four things about each KPI: the <b>numerator</b>, the <b>denominator</b>, the period and the source.', 3800],
      [at1('# Two recipes', '- Line fill rate: 1,880 ÷ 2,000 lines = 94%'), 'Sales counts <b>order lines</b> shipped in full: 1,880 of 2,000 lines = 94%.', 3600],
      [at1('- Unit fill rate: 49,000 ÷ 50,000 units = 98%'), 'The warehouse counts <b>units</b>: 49,000 of 50,000 = 98%. Both numbers are correct.', 3600],
      [at1('- The customer feels the line rate'), 'Give them two names in the glossary. The customer feels the <b>line rate</b>: one missing item means one phone call.', 3800],
      [at1('# More key KPIs', '- Gross margin: (400 − 340) ÷ 400 = 15%'), '<b>Gross margin</b> for November: sales ¥400M, cost of goods ¥340M, so (400 − 340) ÷ 400 = 15%.', 3800],
      [at1('- Days of stock: 170 ÷ 340 × 30 = 15 days'), '<b>Days of stock</b>: ¥170M of average stock ÷ ¥340M cost of goods × 30 days = 15 days of sales on the shelves.', 4000],
      [at1('- On-time delivery: 8,640 ÷ 9,000 = 96%'), 'Ken writes every KPI on one sheet: name, <b>formula</b> and this month’s value, checked with the people who report it.', 3800],
      [at1('# Takeaway', '- Ask for the formula, not just the number'), 'Ask for the <b>formula</b>, not just the number.', 3200]
    ], paint1)
  });

  /* ======================= 2. Regulations and Risks ======================= */
  var N2 = [
    '# Regulations and Risks',
    'Rules shape the process as much as customers do',
    '(outline as of 2026, not legal advice)',
    '',
    '# Map rules onto the process',
    '- Food hygiene: HACCP-based control, temperature records',
    '- Labels and expiry dates: ship the oldest safe stock first',
    '- Recalls: know which lot went to which customer',
    '- Invoices: Japan’s qualified invoice system (since Oct 2023)',
    '- Customer contacts: personal data under the APPI',
    '',
    '# The invoice rule in numbers',
    '- Food at 8%: ¥100,000 → ¥8,000 tax',
    '- Beer at 10%: ¥20,000 → ¥2,000 tax',
    '- Registration number and totals per tax rate',
    '',
    '# Risk register',
    '- Score = likelihood × impact (1–5 each)',
    '- Top: wrong tax rate (12), no lot trace (10)',
    '- Each top risk becomes a requirement and a test',
    '',
    '# Takeaway',
    '- Find the rules before they find you'
  ];
  var at2 = finder(N2, 'regulations-risks');
  var STEPS2 = ['Order', 'Pick', 'Ship', 'Deliver', 'Invoice', 'Collect'];
  var COLX = function (j) { return 20 + j * 127; };
  /* rule chips: [key, first column, columns spanned, row, text] */
  var RULES = [
    ['r0', 1, 2, 0, 'Food hygiene (HACCP) · temperature records'],
    ['r1', 1, 1, 1, 'Labels · expiry dates'],
    ['r2', 2, 2, 1, 'Recall: lot → customer'],
    ['r3', 4, 1, 0, 'Qualified invoice'],
    ['r4', 0, 1, 0, 'Personal data (APPI)']
  ];
  var TAX = [['Food', 100000, 8], ['Beer', 20000, 10]];
  var taxOf = function (t) { return t[1] * t[2] / 100; };
  var TAX_TOTAL = TAX.reduce(function (s, t) { return s + taxOf(t); }, 0);
  var NET = TAX.reduce(function (s, t) { return s + t[1]; }, 0);
  /* risks: [label, likelihood, impact] */
  var RISKS = [['Wrong tax rate on an invoice', 3, 4], ['No lot trace in a recall', 2, 5], ['Missing temperature record', 3, 3], ['Expired goods shipped', 2, 4], ['Customer data leak', 1, 5]];
  var score = function (r) { return r[1] * r[2]; };
  var SC = RISKS.map(score);
  if (TAX_TOTAL !== 10000 || NET + TAX_TOTAL !== 130000 || SC.join() !== '12,10,9,8,5' || STEPS2.length !== 6)
    throw new Error('regulations-risks: data drifted');
  var heat = function (s) { return s >= 10 ? 'red' : s >= 6 ? 'amber' : 'green'; };
  var CELL = 30;
  var matrix = function () {
    var h = '';
    for (var imp = 5; imp >= 1; imp--) {
      for (var li = 1; li <= 5; li++) {
        var hit = -1;
        RISKS.forEach(function (r, j) { if (r[1] === li && r[2] === imp) hit = j; });
        h += '<div class="tlearnadoma-a-cell ' + heat(li * imp) + '">' + (hit >= 0 ? '<i class="tlearnadoma-a-dot" id="' + P + 'd' + hit + '">' + (hit + 1) + '</i>' : '') + '</div>';
      }
    }
    return '<div class="tlearnadoma-a-mx" style="grid-template-columns:repeat(5,' + CELL + 'px);grid-auto-rows:' + CELL + 'px">' + h + '</div>';
  };
  var V2 = {
    s0: [0, 8], s1: [0, 8], s2: [0, 8], s3: [0, 8], s4: [0, 8], s5: [0, 8],
    r0: [1, 7], r1: [2, 7], r2: [3, 7], r3: [4, 7], r4: [5, 7],
    inv: [4, 5], risk: [6, 7], top: [7, 7], m2: [8, 8]
  };
  var paint2 = function (a, k) {
    vis(a, k, V2);
    var hot = [null, [1, 2], [1, 2], [2, 3], [4], [0], null, null, null][k] || [];
    STEPS2.forEach(function (s, j) { tone(a, 's' + j, hot.indexOf(j) >= 0 ? 'amber' : 'blue'); });
    onIf(a, k >= 6, 'risk', 'tlearnadoma-a-live');
    onIf(a, k === 7, 'd0 d1', 'tlearnadoma-a-big');
    if (k >= 1 && k <= 5) a.flash(P + 'r' + (k - 1));
    if (k === 4) a.flash(P + 'invt');
  };
  S.push({
    level: 'adv', id: 'regulations-risks', title: 'Regulations and Risks', pillar: 'Rules', file: 'regulations-risks.md',
    tag: 'Map the <b>rules</b> onto each step of the process, then score the <b>risks</b>: likelihood × impact.',
    code: N2.join('\n'),
    html:
      STEPS2.map(function (s, j) { return I(P + 's' + j, COLX(j), 20, s, { w: 120, cls: 'tlearnadoma-a-step blue hidden' }); }).join('') +
      RULES.map(function (r) {
        return I(P + r[0], COLX(r[1]), 70 + r[3] * 50, r[4], { w: r[2] * 127 - 7, cls: 'tlearnadoma-a-rule hidden' });
      }).join('') +
      I(P + 'inv', 20, 180, '<div class="hd">Invoice · Café Mori</div>' +
        '<div class="tlearnadoma-a-sm">Reg. no. T1234567890123 (example)</div>' +
        TAX.map(function (t) {
          return '<div class="tlearnadoma-a-kr2"><span>' + t[0] + ' · ' + t[2] + '%</span><span>¥' + num(t[1]) + '</span><b>¥' + num(taxOf(t)) + '</b></div>';
        }).join('') +
        '<div class="tlearnadoma-a-kr2 tlearnadoma-a-tot" id="' + P + 'invt"><span>Total incl. tax</span><span>¥' + num(NET) + '</span><b>¥' + num(NET + TAX_TOTAL) + '</b></div>',
        { w: 380, cls: 'card amber hidden' }) +
      I(P + 'risk', 430, 180, '<div class="hd">Risk register</div><div class="tlearnadoma-a-rk">' +
        '<div class="tlearnadoma-a-ax"><span>impact ↑</span>' + matrix() + '<span class="tlearnadoma-a-axx">likelihood →</span></div>' +
        '<ol class="tlearnadoma-a-ol">' + RISKS.map(function (r, j) { return '<li>' + r[0] + ' <b>' + SC[j] + '</b></li>'; }).join('') + '</ol></div>',
        { w: 350, cls: 'card gray hidden' }) +
      I(P + 'top', 20, 180, '<div class="hd">Top risks → requirements</div>' +
        '<div class="tlearnadoma-a-sm"><b>1</b> Tax rate on every invoice line, with a test for mixed 8% / 10%</div>' +
        '<div class="tlearnadoma-a-sm"><b>2</b> Lot number on every shipment, with a recall drill</div>', { w: 380, cls: 'card red hidden' }) +
      moral('m2', 'Find the rules before they find you'),
    steps: steps([
      [at2('# Regulations and Risks', 'Rules shape the process as much as customers do', '(outline as of 2026, not legal advice)', '# Map rules onto the process'), 'Ken knows the process now. Next question: which <b>rules</b> touch each step? Rules shape a business as much as customers do.', 3800],
      [at2('- Food hygiene: HACCP-based control, temperature records'), 'Food businesses in Japan must run <b>HACCP-based</b> hygiene control. For a wholesaler, that means cold storage and temperature records.', 4000],
      [at2('- Labels and expiry dates: ship the oldest safe stock first'), 'Every pack carries a date label. Picking must ship the <b>oldest safe stock first</b> and never an expired item.', 3600],
      [at2('- Recalls: know which lot went to which customer'), 'If a maker recalls a lot, Hoshi Foods must find every customer who got it. That needs the <b>lot number</b> on each shipment.', 3800],
      [at2('- Invoices: Japan’s qualified invoice system (since Oct 2023)', '# The invoice rule in numbers', '- Food at 8%: ¥100,000 → ¥8,000 tax', '- Beer at 10%: ¥20,000 → ¥2,000 tax', '- Registration number and totals per tax rate'), 'Under the <b>qualified invoice</b> system, the invoice shows a registration number and tax per rate: food 8%, beer 10%.', 4200],
      [at2('- Customer contacts: personal data under the APPI'), 'Restaurant owners’ names and phone numbers are <b>personal data</b> under Japan’s APPI: collect, store and share them with care.', 3800],
      [at2('# Risk register', '- Score = likelihood × impact (1–5 each)'), 'Now a <b>risk register</b>. Each risk gets a likelihood and an impact from 1 to 5. The score is the product.', 3800],
      [at2('- Top: wrong tax rate (12), no lot trace (10)', '- Each top risk becomes a requirement and a test'), 'The top two, a wrong tax rate (12) and no lot trace (10), become <b>requirements and tests</b>, not just notes.', 4000],
      [at2('# Takeaway', '- Find the rules before they find you'), 'Find the <b>rules</b> before they find you.', 3200]
    ], paint2)
  });

  /* ======================= 3. Finding Where IT and AI Can Help ======================= */
  var N3 = [
    '# Finding Where IT and AI Can Help',
    'Start from the pain, not from the technology',
    '',
    '# Size each pain',
    '- Volume × minutes per case = hours a day',
    '- Hours × ¥2,500 × 22 days = value a month',
    '',
    '# Pick the right tool',
    '- Rule-based and repetitive: plain IT',
    '- Messy input or a forecast: AI',
    '- A broken handoff: change the process first',
    '',
    '# Value vs effort',
    '- Effort in person-weeks',
    '- Quick wins: slips to accounting, AI reading of faxes',
    '- Big bet: demand forecast for fresh food',
    '',
    '# Before you promise AI',
    '- Is there enough clean data?',
    '- Who checks the output, and how?',
    '',
    '# Takeaway',
    '- The best fix is often not AI'
  ];
  var at3 = finder(N3, 'where-it-ai-helps');
  var RATE = 2500, WORKDAYS = 22;
  /* [label, kind, cases a day, minutes per case, share saved, effort in person-weeks, value override ¥/month] */
  var OPP = [
    ['Delivery slips → accounting', 'it', 300, 2, 1, 3, 0],
    ['Read fax orders', 'ai', 135, 4, 2 / 3, 6, 0],
    ['Live stock screen', 'it', 60, 3, 1, 4, 0],
    ['Web orders for restaurants', 'proc', 45, 5, 0.8, 10, 0],
    ['Fresh-food demand forecast', 'ai', 0, 0, 0, 16, 600000]
  ];
  var hours = function (o) { return o[2] * o[3] * o[4] / 60; };
  var value = function (o) { return o[6] || hours(o) * RATE * WORKDAYS; };
  var VAL = OPP.map(value), HRS = OPP.map(hours);
  var QUICK = OPP.map(function (o, j) { return VAL[j] >= 300000 && o[5] <= 6; });
  if (HRS.join() !== '10,6,3,3,0' || VAL.join() !== '550000,330000,165000,165000,600000' || QUICK.join() !== 'true,true,false,false,false')
    throw new Error('where-it-ai-helps: data drifted');
  var KIND_T = { it: 'blue', ai: 'purple', proc: 'amber' };
  var KIND_L = { it: 'IT', ai: 'AI', proc: 'Process change' };
  var MX = { x: 420, y: 52, w: 340, h: 250, maxE: 20, maxV: 700000 };
  var dotXY = function (j) {
    return [Math.round(MX.x + OPP[j][5] / MX.maxE * MX.w) - 14, Math.round(MX.y + MX.h - VAL[j] / MX.maxV * MX.h) - 14];
  };
  var LISTXY = function (j) { return [338, 34 + j * 66]; };
  var yenK = function (v) { return '¥' + num(Math.round(v / 1000)) + 'k'; };
  var V3 = {
    o0: [0, 7], o1: [0, 7], o2: [0, 7], o3: [0, 7], o4: [0, 7],
    mx: [5, 7], d0: [5, 7], d1: [5, 7], d2: [5, 7], d3: [5, 7], d4: [5, 7], ai: [7, 7], m3: [8, 8]
  };
  var paint3 = function (a, k) {
    vis(a, k, V3);
    OPP.forEach(function (o, j) {
      var h = o[2] ? num(o[2]) + ' × ' + o[3] + ' min' + (o[4] < 1 ? ' × ' + Math.round(o[4] * 100) + '%' : '') + ' = ' + HRS[j] + ' h/day' : 'Waste cut: ¥2,000k × 30%';
      a.text(P + 'h' + j, k >= 1 ? h : '');
      a.text(P + 'v' + j, k >= 2 ? yenK(VAL[j]) + ' / month' : '');
      a[k >= 3 ? 'rm' : 'add'](P + 'k' + j, 'tlearnadoma-a-off');
      a.text(P + 'e' + j, k >= 4 ? o[5] + ' wk' : '');
      tone(a, 'o' + j, k >= 6 && QUICK[j] ? 'green' : k >= 6 && j === 4 ? 'purple' : 'gray');
      var p = dotXY(j);
      var q = LISTXY(j);
      if (k >= 5) a.move(P + 'd' + j, p[0], p[1]); else a.move(P + 'd' + j, q[0], q[1]);
    });
    onIf(a, k >= 6, 'd0 d1', 'tlearnadoma-a-win');
    onIf(a, k >= 6, 'd4', 'tlearnadoma-a-bet');
    onIf(a, k >= 6, 'qw', 'tlearnadoma-a-glowq');
    if (k === 1) a.flash(ids('h0 h1 h2 h3'));
    if (k === 2) a.flash(ids('v0 v1 v2 v3 v4'));
    if (k === 7) a.flash(P + 'ai');
  };
  S.push({
    level: 'adv', id: 'where-it-ai-helps', title: 'Finding Where IT and AI Can Help', pillar: 'Opportunities', file: 'where-it-ai-helps.md',
    tag: 'Size each pain in hours and yen, pick <b>IT, AI or a process change</b>, then plot <b>value against effort</b>.',
    code: N3.join('\n'),
    html:
      OPP.map(function (o, j) {
        return I(P + 'o' + j, 20, 20 + j * 66, '<div class="tlearnadoma-a-ot"><b>' + o[0] + '</b><span class="chip ' + KIND_T[o[1]] + ' tlearnadoma-a-off" id="' + P + 'k' + j + '">' + KIND_L[o[1]] + '</span></div>' +
          '<div class="tlearnadoma-a-om"><span id="' + P + 'h' + j + '"></span><b id="' + P + 'v' + j + '"></b><em id="' + P + 'e' + j + '"></em></div>', { w: 380, h: 58, cls: 'card gray tlearnadoma-a-opp hidden' });
      }).join('') +
      I(P + 'mx', 410, 20, '<div class="hd">Value vs effort</div>' +
        '<div class="tlearnadoma-a-q tlearnadoma-a-qw" id="' + P + 'qw">Quick wins</div><div class="tlearnadoma-a-q tlearnadoma-a-qb">Big bets</div>' +
        '<i class="tlearnadoma-a-vl"></i><i class="tlearnadoma-a-hl"></i><span class="tlearnadoma-a-yl">value / month ↑</span><span class="tlearnadoma-a-xl">effort (person-weeks) →</span>', { w: 370, h: 300, cls: 'card gray hidden' }) +
      OPP.map(function (o, j) { var p = LISTXY(j); return I(P + 'd' + j, p[0], p[1], String(j + 1), { w: 28, h: 28, cls: 'tlearnadoma-a-pt ' + KIND_T[o[1]] + ' hidden' }); }).join('') +
      I(P + 'ai', 410, 330, '<b>Before promising AI:</b> enough clean data? Who checks the output?', { w: 370, cls: 'card purple hidden' }) +
      moral('m3', 'The best fix is often not AI'),
    steps: steps([
      [at3('# Finding Where IT and AI Can Help', 'Start from the pain, not from the technology'), 'The client asks: “Where can AI help us?” Aya starts from the <b>pains</b> found in the interviews, not from the technology.', 3800],
      [at3('# Size each pain', '- Volume × minutes per case = hours a day'), 'Size each pain: <b>volume × minutes</b> per case. Retyping 300 delivery slips at 2 minutes is 10 hours a day.', 3800],
      [at3('- Hours × ¥2,500 × 22 days = value a month'), 'Turn hours into <b>yen</b>: hours × ¥2,500 × 22 working days. Food waste is valued directly: cutting ¥2,000k by 30%.', 4000],
      [at3('# Pick the right tool', '- Rule-based and repetitive: plain IT', '- Messy input or a forecast: AI', '- A broken handoff: change the process first'), 'Pick the tool: rule-based work needs <b>plain IT</b>; handwritten faxes and forecasts need <b>AI</b>; phone orders need a process change.', 4200],
      [at3('# Value vs effort', '- Effort in person-weeks'), 'The team estimates the <b>effort</b> of each one in person-weeks.', 3200],
      [at3('# Value vs effort'), 'Plot <b>value against effort</b>. Top-left is cheap and valuable.', 3400],
      [at3('- Quick wins: slips to accounting, AI reading of faxes', '- Big bet: demand forecast for fresh food'), 'Two <b>quick wins</b>: a slip integration and AI reading of faxes. The demand forecast is a <b>big bet</b>: high value, high effort.', 4000],
      [at3('# Before you promise AI', '- Is there enough clean data?', '- Who checks the output, and how?'), 'Before promising AI, check the <b>data</b> exists and decide who checks the output. A fax reader still needs a human for unclear lines.', 4000],
      [at3('# Takeaway', '- The best fix is often not AI'), 'The best fix is often <b>not AI</b>. The top quick win here is a plain integration.', 3400]
    ], paint3)
  });

  /* ======================= 4. Validating Your Understanding ======================= */
  var N4 = [
    '# Validating Your Understanding',
    'Prove it before you build on it',
    '',
    '# Explain it back',
    '- Ken explains invoicing to Mori-san in 5 minutes',
    '- 2 corrections: returns and the holiday rule',
    '',
    '# Trace one real order',
    '- Fax → order → pick list → slip → invoice',
    '- Invoice used ordered qty 10, slip says 8',
    '- Rule: invoice what was delivered',
    '',
    '# Reconcile a real month',
    '- Our model: ¥401.8M, their report: ¥400.0M',
    '- Gap ¥1.8M = returns not in the model',
    '',
    '# Confidence map',
    '- High, medium, low for each area',
    '- Low areas get the next hearing',
    '- Confirm the rest in writing',
    '',
    '# Takeaway',
    '- Real documents and real numbers prove it'
  ];
  var at4 = finder(N4, 'validating-understanding');
  var DOCS = ['Fax', 'Order', 'Pick list', 'Slip', 'Invoice'];
  var QTY = { ordered: 10, delivered: 8 };
  var MODEL = 4018, REPORT = 4000, RETURNS = 18; /* tenths of ¥1M */
  var m = function (t) { return '¥' + (t / 10).toFixed(1) + 'M'; };
  var AREAS = [['Orders', 3, 3], ['Picking', 3, 3], ['Delivery', 2, 2], ['Invoicing', 2, 3], ['Returns', 1, 2], ['Recalls', 1, 1]];
  if (MODEL - REPORT !== RETURNS || MODEL - RETURNS !== REPORT || QTY.ordered - QTY.delivered !== 2 || DOCS.length !== 5)
    throw new Error('validating-understanding: data drifted');
  var LVL = ['', 'low', 'medium', 'high'], LVT = ['', 'red', 'amber', 'green'];
  var V4 = {
    conf: [0, 8], exp: [1, 1], chain: [2, 3], mis: [3, 3], rec: [4, 5], ret: [5, 5], next: [6, 7], sign: [7, 7], m4: [8, 8]
  };
  var paint4 = function (a, k) {
    vis(a, k, V4);
    AREAS.forEach(function (ar, j) {
      var lv = k === 0 ? 0 : k >= 6 ? ar[2] : ar[1];
      a.text(P + 'cl' + j, lv ? LVL[lv] : '?');
      tone(a, 'cl' + j, lv ? LVT[lv] : 'gray');
    });
    DOCS.forEach(function (d, j) {
      var bad = k === 3 && j === 4;
      a.text(P + 'ck' + j, k >= 2 ? (bad ? '✗' : '✓') : '');
      tone(a, 'dc' + j, bad ? 'red' : 'green');
    });
    a.css(P + 'rm', 'width', (k >= 4 ? Math.round(MODEL / MODEL * 100) : 0) + '%');
    a.css(P + 'rr', 'width', (k >= 4 ? Math.round(REPORT / MODEL * 100) : 0) + '%');
    a.text(P + 'rg', k >= 5 ? 'Gap ' + m(0) + ' ✓' : 'Gap ' + m(MODEL - REPORT));
    tone(a, 'rg', k >= 5 ? 'green' : 'red');
    a.text(P + 'rmv', k >= 5 ? m(MODEL) + ' − ' + m(RETURNS) + ' = ' + m(MODEL - RETURNS) : m(MODEL));
    if (k === 1) a.flash(P + 'exp');
    if (k === 3) a.flash(P + 'mis');
    if (k === 5) a.flash(P + 'ret');
    if (k === 6) a.flash(ids('cl3 cl4'));
  };
  S.push({
    level: 'adv', id: 'validating-understanding', title: 'Validating Your Understanding', pillar: 'Validation', file: 'validating-understanding.md',
    tag: 'Explain it back, <b>trace a real document</b>, reconcile a real month, and keep a <b>confidence map</b>.',
    code: N4.join('\n'),
    html:
      I(P + 'conf', 560, 20, '<div class="hd">Confidence map</div>' + AREAS.map(function (ar, j) {
        return '<div class="tlearnadoma-a-cf"><span>' + ar[0] + '</span><b class="tlearnadoma-a-lv gray" id="' + P + 'cl' + j + '">?</b></div>';
      }).join(''), { w: 220, cls: 'card blue hidden' }) +
      I(P + 'exp', 20, 20, '<div class="hd">Explain it back · Ken → Mori-san (accounting)</div>' +
        '<div class="tlearnadoma-a-sm">“Invoices close on the 20th and list every delivery…”</div>' +
        '<div class="tlearnadoma-a-fix">✎ Returns are deducted on the same invoice</div>' +
        '<div class="tlearnadoma-a-fix">✎ If the 20th is a holiday, we still close on the 20th</div>', { w: 520, cls: 'card purple hidden' }) +
      I(P + 'chain', 20, 20, '<div class="hd">Order A-1042 · one real case, end to end</div><div class="tlearnadoma-a-ch">' + DOCS.map(function (d, j) {
        return '<div class="tlearnadoma-a-doc green" id="' + P + 'dc' + j + '"><span>' + d + '</span><b id="' + P + 'ck' + j + '"></b></div>';
      }).join('<i>→</i>') + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I(P + 'mis', 20, 150, '<div class="hd">Mismatch: tofu</div><div class="field"><i>Invoice quantity</i><b>' + QTY.ordered + '</b></div>' +
        '<div class="field"><i>Delivery slip</i><b>' + QTY.delivered + '</b></div><div class="tlearnadoma-a-sm">Rule found: invoice what was <b>delivered</b>, not what was ordered.</div>', { w: 520, cls: 'card red hidden' }) +
      I(P + 'rec', 20, 20, '<div class="hd">November sales · reconcile</div>' +
        '<div class="tlearnadoma-a-bar"><div class="tlearnadoma-a-bl"><span>Our model</span><b id="' + P + 'rmv"></b></div><div class="tlearnadoma-a-tk"><i id="' + P + 'rm"></i></div></div>' +
        '<div class="tlearnadoma-a-bar"><div class="tlearnadoma-a-bl"><span>Client report</span><b>' + m(REPORT) + '</b></div><div class="tlearnadoma-a-tk"><i class="tlearnadoma-a-g" id="' + P + 'rr"></i></div></div>' +
        '<span class="chip red" id="' + P + 'rg"></span>', { w: 520, cls: 'card amber hidden' }) +
      I(P + 'ret', 20, 210, '<div class="hd">Cause found</div>Returns of ' + m(RETURNS) + ' are deducted in the report but not in our model.', { w: 520, cls: 'card green hidden' }) +
      I(P + 'next', 20, 20, '<div class="hd">Next week</div><div class="tlearnadoma-a-sm">Hearing on <b>returns</b> and <b>recalls</b> (still low)</div>' +
        '<div class="tlearnadoma-a-sm">Domain notes v0.3 sent to Hoshi Foods for review</div>', { w: 520, cls: 'card blue hidden' }) +
      I(P + 'sign', 20, 160, '<div class="hd">Written confirmation</div>Mori-san confirms the invoicing rules by email. ✓', { w: 520, cls: 'card green hidden' }) +
      moral('m4', 'Real documents and real numbers prove it'),
    steps: steps([
      [at4('# Validating Your Understanding', 'Prove it before you build on it'), 'After three weeks, Aya asks: do we <b>really</b> understand Hoshi Foods? Before building on it, prove it. Each area starts as a question mark.', 4000],
      [at4('# Explain it back', '- Ken explains invoicing to Mori-san in 5 minutes', '- 2 corrections: returns and the holiday rule'), 'Ken <b>explains invoicing back</b> to Mori-san from accounting in five minutes. Mori-san corrects two points.', 4000],
      [at4('# Trace one real order', '- Fax → order → pick list → slip → invoice'), 'Next, <b>trace one real order</b> end to end through every document: fax, order, pick list, slip and invoice.', 3800],
      [at4('- Invoice used ordered qty 10, slip says 8', '- Rule: invoice what was delivered'), 'The invoice shows 10 packs of tofu, but the slip says 8. A new rule: <b>invoice what was delivered</b>.', 4000],
      [at4('# Reconcile a real month', '- Our model: ¥401.8M, their report: ¥400.0M'), '<b>Reconcile a real month</b>: the team’s model gives ¥401.8M for November. The client’s report says ¥400.0M.', 3800],
      [at4('- Gap ¥1.8M = returns not in the model'), 'The ¥1.8M gap is <b>returns</b>, which the model left out. With returns deducted, the numbers match exactly.', 3800],
      [at4('# Confidence map', '- High, medium, low for each area', '- Low areas get the next hearing'), 'Update the <b>confidence map</b>. Invoicing is now high; returns and recalls are still low, so they get the next hearing.', 4000],
      [at4('- Confirm the rest in writing'), 'Confirm what is understood <b>in writing</b>. An email from the client is worth more than a nod in a meeting.', 3600],
      [at4('# Takeaway', '- Real documents and real numbers prove it'), '<b>Real documents and real numbers</b> prove you understand.', 3200]
    ], paint4)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kpis-computed': {
      facts: [
        ['KPI', 'Key performance indicator: a measure the business steers by, with a target'],
        ['Fill rate', 'Share of demand shipped from stock; by line, by unit or by order, so always ask which'],
        ['Gross margin', '(Sales − cost of goods sold) ÷ sales'],
        ['Days of stock', 'Average stock ÷ cost of goods sold × days in the period; inventory turnover is its inverse view'],
        ['OTIF', 'On time in full: a delivery counts only if it is both on time and complete']
      ],
      pitfalls: [
        'Copying a KPI name into a system without its formula: two teams then argue about “wrong” numbers.',
        'Mixing periods (week vs month) or sources (order system vs WMS) in one chart.',
        'Averaging percentages from different-sized groups instead of recomputing from the totals.',
        'Building a dashboard before the business has agreed the definitions.'
      ],
      uses: [
        'Requirements for reports and dashboards: one row per KPI with formula, period, source and owner.',
        'Checking your model of the business against the client’s own reported numbers.',
        'Sizing the value of an improvement (e.g. one point of fill rate in lost-sales yen).'
      ],
      interview: [
        { q: 'Two departments report different values for the same KPI. What do you do?', a: 'Ask each for numerator, denominator, period and source; recompute both from raw data; then agree names and one official definition in the glossary.' },
        { q: 'What does days of stock tell a wholesaler?', a: 'How many days of sales are sitting on the shelves. Too high ties up cash and risks expiry; too low risks shortages.' }
      ]
    },
    'regulations-risks': {
      facts: [
        ['HACCP', 'Hazard Analysis and Critical Control Points: a food-safety method; HACCP-based hygiene control has been required of food businesses in Japan since June 2021'],
        ['Qualified invoice system', 'インボイス制度, from 1 October 2023: to claim input tax credit, buyers generally need invoices from registered issuers showing the registration number and tax per rate'],
        ['Reduced tax rate', 'Since October 2019, food and non-alcoholic drinks are taxed at 8%; alcohol and most other goods at 10%'],
        ['APPI', 'Act on the Protection of Personal Information: Japan’s main personal data law'],
        ['Risk register', 'A list of risks with likelihood, impact, owner and response, reviewed regularly']
      ],
      pitfalls: [
        'Treating rules as “the client’s problem”: they become features, data fields and tests.',
        'Stating exact legal details you have not checked; confirm with the client’s legal or tax experts.',
        'A risk register that is written once and never reviewed.',
        'Only scoring likelihood: a rare risk with huge impact (a recall) still needs a plan.'
      ],
      uses: [
        'Adding mandatory fields (lot number, tax rate per line) to the data model early.',
        'Planning tests for rule-driven cases, such as mixed tax rates on one invoice.',
        'Explaining to the client why some scope items are not optional.'
      ],
      interview: [
        { q: 'How do you find the regulations that matter for a new domain?', a: 'Ask the client’s compliance, quality and accounting people which rules they are audited on, read official summaries, and map each rule onto the process step it touches.' },
        { q: 'How does a risk become something the team can act on?', a: 'Score it, assign an owner, and turn the response into a requirement, a control or a test with a date.' }
      ]
    },
    'where-it-ai-helps': {
      facts: [
        ['Value vs effort matrix', 'A 2 × 2 view: quick wins (high value, low effort), big bets, fill-ins and money pits'],
        ['Automation', 'Rule-based, repetitive work with structured data: integrations, scripts, workflow tools'],
        ['AI fit', 'Messy or unstructured input (handwriting, free text, images) and predictions (demand, risk)'],
        ['Human in the loop', 'A person reviews AI output where errors are costly or confidence is low'],
        ['AI-OCR', 'Reading printed or handwritten forms into data; widely used in Japan for faxed orders and invoices']
      ],
      pitfalls: [
        'Starting from “we need AI” instead of from a measured pain.',
        'Ignoring data readiness: a forecast needs years of clean, consistent sales history.',
        'Counting saved minutes without checking the time is really freed (or what people will do with it).',
        'Automating a broken process instead of fixing the handoff first.'
      ],
      uses: [
        'Building a prioritised roadmap for a client’s digital or AI programme.',
        'Writing a business case with hours, yen and effort per option.',
        'Choosing pilots: one quick win to build trust, one big bet to explore.'
      ],
      interview: [
        { q: 'A client asks where AI can help. How do you answer?', a: 'Map the process, size each pain in volume × time and cost, choose IT, AI or process change per pain, then rank by value vs effort, checking data readiness for AI items.' },
        { q: 'When is AI the wrong choice?', a: 'When the work is fully rule-based, when there is not enough good data, or when errors are costly and nobody can check the output.' }
      ]
    },
    'validating-understanding': {
      facts: [
        ['Explain-back', 'You explain the process to a domain expert; their corrections show the gaps'],
        ['End-to-end trace', 'Following one real transaction through every document and system'],
        ['Reconciliation', 'Comparing your computed totals with the client’s official numbers and explaining every gap'],
        ['Confidence map', 'A per-area rating (high / medium / low) that drives where to dig next'],
        ['Written confirmation', 'Minutes or an email that the client agrees; in Japan often 議事録 confirmed after the meeting']
      ],
      pitfalls: [
        'Taking silence or a nod in a meeting as agreement.',
        'Validating with made-up examples instead of real documents and real months.',
        'Explaining small gaps away (“rounding”) instead of finding the missing rule.',
        'Treating validation as a single event rather than repeating it as you learn.'
      ],
      uses: [
        'A checkpoint before basic design (基本設計) starts.',
        'Test data: the traced real orders become acceptance test cases.',
        'Handing over to new team members with known confidence levels.'
      ],
      interview: [
        { q: 'How do you know you understand a client’s business well enough to design?', a: 'I can explain it back without corrections, trace real transactions end to end, reproduce their reported numbers, and the open areas are known and scheduled.' },
        { q: 'Your model and the client’s report differ by 0.45%. Do you ignore it?', a: 'No. Small gaps usually hide a missing rule, like returns or credit notes. Find it and add it to the glossary and the tests.' }
      ]
    }
  });
})();
