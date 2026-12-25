/* Water & Utilities track: Foundations lessons (level 'core'):
 * the water cycle as a business, tariffs and cost recovery, and the water balance (non-revenue water).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; step `line` numbers are 0-indexed note lines
 * (translations keep one string per line, so the numbers stay aligned).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires()
 * draws exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with twaterutili- (CSS: core.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'twaterutili-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var S = [];

  /* ======================= 1. From source to tap and back ======================= */
  (function () {
    var p = P + 'c1-', ids = mk(p);
    /* [name, what, tone, x, y] : top row runs left → right, bottom row right → left */
    var NW = 170, TY = 14, BY = 112, NH = 66;
    var NX = [20, 213, 406, 599];
    var NODES = [
      ['Source', 'river, dam lake, groundwater', 'blue', NX[0], TY],
      ['Treatment plant', 'makes it safe to drink', 'blue', NX[1], TY],
      ['Distribution', 'reservoirs, pumps, mains', 'blue', NX[2], TY],
      ['Customers', 'pipe and meter at each building', 'amber', NX[3], TY],
      ['Sewers', 'carry used water away', 'purple', NX[3], BY],
      ['Wastewater plant', 'cleans it again', 'purple', NX[2], BY],
      ['River', 'clean water returns', 'green', NX[0], BY]
    ];
    var BILL = [['Water', 3300, 'blue'], ['Sewer', 2700, 'purple']];
    var M3 = 20;
    var TOTAL = BILL[0][1] + BILL[1][1];
    var PERM3 = TOTAL / M3;
    /* the water bureau's yearly costs: [label, %, tone, fixed?] */
    var COST = [
      ['Depreciation', 38, 'purple', 1], ['Repairs', 20, 'blue', 1], ['Staff', 15, 'green', 1],
      ['Power & chemicals', 10, 'red', 0], ['Interest', 7, 'amber', 1], ['Other', 10, 'gray', 1]
    ];
    var CSUM = COST.reduce(function (s, c) { return s + c[1]; }, 0);
    var FIXED = COST.reduce(function (s, c) { return s + (c[3] ? c[1] : 0); }, 0);
    if (TOTAL !== 6000 || PERM3 !== 300 || CSUM !== 100 || FIXED !== 90 || NODES.length !== 7) throw new Error('water-cycle: data');

    var N = ids('n0 n1 n2 n3 n4 n5 n6'), W = ids('w0 w1 w2 w3 w4 w5 w6');
    var ALL = N.concat(ids('b0 b1 bill cost moral'));
    var mid = TY + NH / 2, bmid = BY + NH / 2;
    var PATHS = [
      'M ' + (NX[0] + NW + 2) + ' ' + mid + ' L ' + (NX[1] - 4) + ' ' + mid,
      'M ' + (NX[1] + NW + 2) + ' ' + mid + ' L ' + (NX[2] - 4) + ' ' + mid,
      'M ' + (NX[2] + NW + 2) + ' ' + mid + ' L ' + (NX[3] - 4) + ' ' + mid,
      'M ' + (NX[3] + 85) + ' ' + (TY + NH + 2) + ' L ' + (NX[3] + 85) + ' ' + (BY - 4),
      'M ' + (NX[3] - 2) + ' ' + bmid + ' L ' + (NX[2] + NW + 4) + ' ' + bmid,
      'M ' + (NX[2] - 2) + ' ' + bmid + ' L ' + (NX[0] + NW + 4) + ' ' + bmid,
      'M ' + (NX[0] + 85) + ' ' + (BY - 2) + ' L ' + (NX[0] + 85) + ' ' + (TY + NH + 4)
    ];
    var WC = ['wb', 'wb', 'wb', 'wp', 'wp', 'wp', 'wg'];
    var html = svg(W.map(function (id, k) { return wire(id, PATHS[k], { cls: P + WC[k] + ' ' + P + 'thick' }); }).join(''));
    NODES.forEach(function (n, k) {
      html += box(N[k], n[3], n[4], NW, hd(n[0]) + '<small>' + n[1] + '</small>', n[2], P + 'node ' + p + 'node', NH);
    });
    html += chip(p + 'b0', 20, 194, 372, 'Water supply · paid by water charges', 'blue');
    html += chip(p + 'b1', 408, 194, 362, 'Sewerage · users pay for sewage, taxes for rain', 'purple');
    html += box(p + 'bill', 20, 236, 230, hd('Example bill · ' + M3 + ' m³') +
      field(BILL[0][0], '¥' + fmt(BILL[0][1])) + field(BILL[1][0], '¥' + fmt(BILL[1][1])) +
      field('Total', '¥' + fmt(TOTAL)) + tf('<small>about ¥{0} per m³</small>', PERM3), 'amber');
    html += box(p + 'cost', 268, 236, 502, hd('Where the water bureau\'s money goes') +
      tf('<div class="{0}stack">', P) + COST.map(function (c) { return tf('<i class="{0}" style="width:{1}%"></i>', c[2], c[1]); }).join('') + '</div>' +
      tf('<div class="{0}grid2">', P) + COST.map(function (c) {
        return tf('<div class="{0} {1}row"><i class="{1}sw"></i>', c[2], P) + '<b>' + c[0] + '</b>' + tf('<span>{0}%</span></div>', c[1]);
      }).join('') + '</div>', 'gray');
    html += moral(p + 'moral', 'Water flows round a loop; the money mostly pays for pipes.');

    var st = function (a, on, nw) { paint(a, ALL, on); wires(a, W, W.slice(0, nw)); };
    var upto = function (k) { return N.slice(0, k + 1); };

    S.push({
      level: 'core', id: 'water-cycle', title: 'From Source to Tap and Back', pillar: 'Value chain', file: 'water-cycle.md',
      tag: 'Water runs <b>source → treatment → distribution → customer → sewer → wastewater plant</b> and back to the river; two public businesses share the loop.',
      code: [
        '# From source to tap and back',
        'Source: river, dam lake or groundwater',
        'Treatment plant: makes raw water safe to drink',
        'Distribution: reservoirs, pumps and mains keep pressure',
        'Customers: service pipe and meter at every building',
        'Sewers: used water flows away, mostly by gravity',
        'Wastewater plant: cleans it before it returns to the river',
        '',
        '# Two public businesses',
        '- Water supply: paid by water charges',
        '- Sewerage: sewage by users, rainwater by taxes',
        '',
        '# Example bill: 20 m³ in a month',
        '- Water ¥3,300 + sewer ¥2,700 = ¥6,000',
        '',
        '# Where the money goes',
        '- About 90% of costs are fixed: pipes, plants, staff',
        '- Only power and chemicals grow with volume',
        '',
        '# Takeaway',
        'Water flows round a loop; the money mostly pays for pipes'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'It starts at a <b>source</b>: a river intake, a dam lake or wells into groundwater. The utility holds a water right to take it.',
          run: function (a) { st(a, upto(0), 0); a.flash(N[0]); }, wait: 3400 },
        { line: [2], say: 'The <b>treatment plant</b> removes particles and germs, so raw water becomes drinking water.',
          run: function (a) { st(a, upto(1), 1); a.send(N[0], N[1], '💧'); }, wait: 3200 },
        { line: [3], say: '<b>Distribution</b> stores it in reservoirs, often on high ground, and pumps keep the <b>pressure</b> up across thousands of km of mains.',
          run: function (a) { st(a, upto(2), 2); a.send(N[1], N[2], '💧'); }, wait: 3600 },
        { line: [4], say: 'A <b>service pipe</b> and a <b>meter</b> connect every building. The meter reading is what the customer pays for.',
          run: function (a) { st(a, upto(3), 3); a.send(N[2], N[3], '💧'); }, wait: 3400 },
        { line: [5], say: 'Used water leaves through <b>sewers</b>, mostly by gravity, sometimes helped by pumping stations.',
          run: function (a) { st(a, upto(4), 4); a.send(N[3], N[4], '💧'); }, wait: 3200 },
        { line: [6], say: 'A <b>wastewater plant</b> cleans it, often with bacteria that eat the dirt, and returns it to the river. The loop is closed.',
          run: function (a) { st(a, upto(6), 7); a.send(N[5], N[6], '💧'); }, wait: 3800 },
        { line: [8, 9, 10], say: 'Two businesses share the loop, usually run by the city: <b>water supply</b> is paid by water charges; <b>sewerage</b> charges users for sewage, while taxes pay for rainwater drains.',
          run: function (a) { st(a, upto(6).concat(ids('b0 b1')), 7); a.flash(ids('b0 b1')); }, wait: 4400 },
        { line: [12, 13], say: 'An example household using <b>20 m³</b> a month pays ¥3,300 for water and ¥2,700 for sewerage: <b>¥6,000</b>, about ¥300 per m³.',
          run: function (a) { st(a, upto(6).concat(ids('b0 b1 bill')), 7); a.flash(p + 'bill'); }, wait: 3800 },
        { line: [15, 16, 17], say: 'Most of that money pays for <b>assets</b>: depreciation, repairs, staff, interest. About <b>90%</b> of costs stay the same however much water is sold.',
          run: function (a) { st(a, upto(6).concat(ids('b0 b1 bill cost')), 7); a.flash(p + 'cost'); }, wait: 4200 },
        { line: [19, 20], say: 'Keep this loop in mind: every later lesson zooms into one part of it, and the fixed-cost money story explains most of the industry\'s problems.',
          run: function (a) { st(a, upto(6).concat(ids('b0 b1 bill cost moral')), 7); }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Tariffs and cost recovery ======================= */
  (function () {
    var p = P + 'c2-', ids = mk(p);
    var BASIC = 1000;
    /* volume blocks: [from m³, to m³ (Infinity = open), yen per m³] */
    var BLOCKS = [[1, 10, 100], [11, 20, 180], [21, 30, 240], [31, Infinity, 300]];
    var bill = function (m3) {
      return BASIC + BLOCKS.reduce(function (s, b) {
        var lo = b[0] - 1, hi = b[1] === Infinity ? m3 : Math.min(m3, b[1]);
        return s + Math.max(0, hi - lo) * b[2];
      }, 0);
    };
    /* households: [label, m³ per month, tone] */
    var HH = [['Single', 8, 'green'], ['Family', 20, 'blue'], ['Large family', 35, 'purple']];
    var BILLS = HH.map(function (h) { return bill(h[1]); });
    var PER = HH.map(function (h, k) { return Math.round(BILLS[k] / h[1]); });
    /* the utility, per year: billed volume (million m³), total cost (¥ million), average price (¥/m³), fixed share */
    var VOL = 35, COSTY = 6300, PRICE = 171, FIX = 0.9, DROP = 0.1;
    var UNIT = COSTY / VOL;
    var REV = VOL * PRICE;
    var REC = Math.round(1000 * REV / COSTY) / 10;
    var VOL2 = VOL * (1 - DROP);
    var REV2 = VOL2 * PRICE;
    var COST2 = Math.round(COSTY * (FIX + (1 - FIX) * (1 - DROP)));
    var REC2 = Math.round(1000 * REV2 / COST2) / 10;
    var NEED = Math.round(COST2 / VOL2);
    var RISE = Math.round(100 * (NEED / PRICE - 1));
    if (BILLS.join() !== '1800,3800,7700' || PER.join() !== '225,190,220' || UNIT !== 180 || REV !== 5985 || REC !== 95 ||
      COST2 !== 6237 || REC2 !== 86.4 || NEED !== 198 || RISE !== 16) throw new Error('tariffs: data');

    var BARS = ids('h0 h1 h2'), CAPS = ids('k0 k1 k2');
    var ALL = BARS.concat(CAPS, ids('rule tariff cost drop moral'));
    var BMAX = 9000;
    var rng = function (b) { return b[1] === Infinity ? b[0] + ' m³ and over' : b[0] + '–' + b[1] + ' m³'; };
    var html = box(p + 'rule', 300, 20, 470, hd('Self-supporting accounts') +
      '<small>A public water enterprise runs on its own books: the charges customers pay should cover the cost of the service, including renewing pipes.</small>', 'gray');
    html += box(p + 'tariff', 20, 20, 250, hd('Example monthly tariff') +
      tf('<table class="{0}c2-tbl">', P) + '<tr><td>Basic charge</td><td>¥' + fmt(BASIC) + '</td></tr>' +
      BLOCKS.map(function (b) { return '<tr><td>' + rng(b) + '</td><td>' + tf('¥{0}/m³', b[2]) + '</td></tr>'; }).join('') + '</table>', 'blue');
    HH.forEach(function (h, k) {
      var x = 320 + 155 * k;
      html += I(BARS[k], x, 22, '<i></i><em>¥' + fmt(BILLS[k]) + '</em>', { w: 110, h: 120, cls: P + 'c2-bar ' + h[2] + ' hidden', style: '--v:' + Math.round(100 * BILLS[k] / BMAX) });
      html += I(CAPS[k], x - 15, 148, '<b>' + h[0] + '</b> · ' + h[1] + ' m³' + tf('<br><span id="{0}"></span>', p + 'per' + k), { w: 140, cls: P + 'c2-cap hidden' });
    });
    html += box(p + 'cost', 20, 210, 360, hd('The utility, one year') +
      field('Billed volume', VOL + 'M m³') + field('Total cost', '¥' + fmt(COSTY) + 'M') +
      field('Cost per m³', '¥' + UNIT, p + 'unit') + field('Average price per m³', '¥' + PRICE, p + 'price') +
      field('Cost recovery', '–', p + 'rec'), 'gray');
    html += box(p + 'drop', 400, 210, 370, hd('If billed volume falls 10%') +
      field('Billed volume', VOL2 + 'M m³') + field('Revenue', '¥' + fmt(Math.round(REV2)) + 'M · −10%') +
      field('Cost', '¥' + fmt(COST2) + 'M · −1%') + field('Cost recovery', REC2 + '%') +
      field('Price to break even', '–', p + 'need'), 'red');
    html += moral(p + 'moral', 'Costs are fixed, revenue is per m³: falling demand squeezes every utility.');

    var st = function (a, on, o) {
      o = o || {};
      paint(a, ALL, ids(on));
      HH.forEach(function (h, k) { a.text(p + 'per' + k, o.per ? tf('¥{0} per m³', PER[k]) : ''); });
      a.text(p + 'rec', o.rec ? REC + '%' : '–');
      tone(a, p + 'cost', o.rec ? 'amber' : 'gray');
      a.text(p + 'need', o.need ? tf('¥{0} · +{1}%', NEED, RISE) : '–');
    };

    S.push({
      level: 'core', id: 'tariffs', title: 'Tariffs and Cost Recovery', pillar: 'Revenue', file: 'tariffs.md',
      tag: 'A tariff is a <b>basic charge plus a price per m³</b>; whether it covers the cost is the <b>cost recovery ratio</b>.',
      code: [
        '# Tariffs and cost recovery',
        'Public water runs on its own accounts:',
        'charges should cover the full cost of service',
        '',
        '# Example tariff (per month)',
        'Basic charge ¥1,000',
        '1–10 m³ ¥100 · 11–20 m³ ¥180',
        '21–30 m³ ¥240 · 31 m³ and over ¥300',
        '',
        '# Three households',
        '- 8 m³ → ¥1,800 · 20 m³ → ¥3,800 · 35 m³ → ¥7,700',
        '- Per m³: ¥225 · ¥190 · ¥220',
        '',
        '# Cost recovery',
        'Cost per m³ = total cost ÷ billed volume = ¥180',
        'Recovery = average price ÷ cost per m³ = 171 ÷ 180 = 95%',
        '',
        '# Demand falls 10%',
        '- Revenue −10%, cost only −1% (90% is fixed)',
        '- Recovery 86.4%; break-even price ¥198 (+16%)',
        '',
        '# Takeaway',
        'Costs are fixed, revenue is per m³'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1, 2], say: 'Most water utilities are <b>public enterprises</b> with their own accounts. Charges, not taxes, are meant to pay for the service.',
          run: function (a) { st(a, 'rule'); a.flash(p + 'rule'); }, wait: 3600 },
        { line: [4, 5, 6, 7], say: 'A typical tariff has a <b>basic charge</b> plus <b>volume blocks</b>: each extra m³ costs more as use grows.',
          run: function (a) { st(a, 'rule tariff'); a.flash(p + 'tariff'); }, wait: 3600 },
        { line: [9, 10], say: 'A single person using <b>8 m³</b> pays the basic ¥1,000 plus 8 × ¥100: <b>¥1,800</b>.',
          run: function (a) { st(a, 'tariff h0 k0'); a.flash(BARS[0]); }, wait: 3400 },
        { line: [10], say: 'A family using 20 m³ pays <b>¥3,800</b>; a large family using 35 m³ reaches the top block and pays <b>¥7,700</b>.',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2'); a.flash(BARS.slice(1)); }, wait: 3600 },
        { line: [11], say: 'Per m³ they pay ¥225, ¥190 and ¥220. The <b>basic charge</b> weighs on small users; the <b>blocks</b> raise the price of each extra m³ for heavy users.',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2', { per: 1 }); a.flash(CAPS); }, wait: 4200 },
        { line: [13, 14], say: 'Now the utility\'s side: ¥6,300M of cost a year over 35M m³ billed is a <b>cost of ¥180 per m³</b>. The average price customers pay is ¥171.',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2 cost', { per: 1 }); a.flash(ids('unit price')); }, wait: 4200 },
        { line: [15], say: '¥171 ÷ ¥180 = a <b>cost recovery ratio of 95%</b>. Below 100%, the gap comes out of reserves or the city\'s general budget.',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2 cost', { per: 1, rec: 1 }); a.flash(p + 'rec'); }, wait: 4000 },
        { line: [17, 18, 19], say: 'If billed volume falls 10%, revenue falls 10% but cost falls only 1%, because <b>90% of it is fixed</b>. Recovery drops to <b>86.4%</b>.',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2 cost drop', { per: 1, rec: 1 }); a.flash(p + 'drop'); }, wait: 4200 },
        { line: [19, 21, 22], say: 'To break even the average price must rise to <b>¥198 (+16%)</b>, or costs must come down. That is the squeeze shrinking towns face.',
          run: function (a) { st(a, 'tariff h0 k0 h1 k1 h2 k2 cost drop moral', { per: 1, rec: 1, need: 1 }); a.flash(p + 'need'); }, wait: 4000 }
      ]
    });
  })();

  /* ======================= 3. The water balance and non-revenue water ======================= */
  (function () {
    var p = P + 'c3-', ids = mk(p);
    /* m³ per day */
    var INPUT = 100000;
    var BILLED_M = 86000, BILLED_U = 1000, UNBILLED = 1500, APPARENT = 2500, REAL = 9000;
    var BILLED = BILLED_M + BILLED_U;
    var AUTH = BILLED + UNBILLED;
    var LOSS = APPARENT + REAL;
    var NRW = INPUT - BILLED;
    var NRWP = Math.round(100 * NRW / INPUT);
    var COSTP = 40, PRICE = 171;                    /* ¥/m³: variable production cost, average tariff */
    var VREAL = Math.round(REAL * 365 * COSTP / 1e6), VAPP = Math.round(APPARENT * 365 * PRICE / 1e6);
    if (AUTH + LOSS !== INPUT || AUTH !== 88500 || LOSS !== 11500 || NRW !== 13000 || NRWP !== 13 || VREAL !== 131 || VAPP !== 156)
      throw new Error('water-balance: data');

    var cell = function (id, x, y, w, h, label, val, t, sub) {
      return box(id, x, y, w, '<b>' + label + '</b><span class="' + P + 'big">' + fmt(val) + '</span>' + (sub ? '<small>' + sub + '</small>' : ''), t, P + 'cell ' + p + 'cell', h);
    };
    var XA = 20, XB = 172, XC = 354, XD = 586;
    var html = cell(p + 'in', XA, 16, 140, 298, 'System input', INPUT, 'blue', 'm³ a day into the network');
    html += cell(p + 'auth', XB, 16, 170, 170, 'Authorized consumption', AUTH, 'green');
    html += cell(p + 'loss', XB, 192, 170, 122, 'Water losses', LOSS, 'red');
    html += cell(p + 'bil', XC, 16, 220, 114, 'Billed authorized', BILLED, 'green', 'metered ' + fmt(BILLED_M) + ' · unmetered ' + fmt(BILLED_U));
    html += cell(p + 'unb', XC, 136, 220, 50, 'Unbilled authorized', UNBILLED, 'amber');
    html += cell(p + 'app', XC, 192, 220, 50, 'Apparent losses', APPARENT, 'amber');
    html += cell(p + 'real', XC, 248, 220, 66, 'Real losses', REAL, 'red', 'leaks, bursts, overflows');
    html += cell(p + 'rw', XD, 16, 194, 114, 'Revenue water', BILLED, 'green', tf('{0}% of input', 100 - NRWP));
    html += cell(p + 'nrw', XD, 136, 194, 178, 'Non-revenue water', NRW, 'red', tf('{0}% of input', NRWP));
    html += box(p + 'vr', 20, 326, 370, hd('Real losses: ¥' + VREAL + 'M a year') + '<small>' + fmt(REAL) + ' m³ a day × ¥' + COSTP + ' to produce each m³</small>', 'red');
    html += box(p + 'va', 410, 326, 370, hd('Apparent losses: ¥' + VAPP + 'M a year') + '<small>' + fmt(APPARENT) + ' m³ a day × ¥' + PRICE + ' average price</small>', 'amber');
    html += moral(p + 'moral', 'NRW is water you paid to make and never sold.');
    var ALL = ids('in auth loss bil unb app real rw nrw vr va moral');
    var st = function (a, on, hl) { paint(a, ALL, ids(on)); mark(a, ALL, hl ? ids(hl) : [], P + 'hl'); };

    S.push({
      level: 'core', id: 'water-balance', title: 'Non-Revenue Water and the Water Balance', pillar: 'Losses', file: 'water-balance.md',
      tag: 'Every m³ that enters the network is either <b>billed</b>, used without a bill, or <b>lost</b>. Non-revenue water is everything not billed.',
      code: [
        '# The water balance (m³ per day)',
        'System input volume: 100,000',
        '= authorized consumption 88,500 + water losses 11,500',
        '',
        '# Authorized consumption',
        '- Billed: metered 86,000 + unmetered 1,000 = 87,000',
        '- Unbilled: fire hydrants, mains flushing = 1,500',
        '',
        '# Water losses',
        '- Apparent: meters reading low, theft, data errors = 2,500',
        '- Real: leaks, bursts, tank overflows = 9,000',
        '',
        '# Non-revenue water (NRW)',
        'NRW = input − billed = 13,000 = 13%',
        '',
        '# What the losses cost each year',
        '- Real: 9,000 × ¥40 production cost ≈ ¥131M',
        '- Apparent: 2,500 × ¥171 average price ≈ ¥156M',
        '',
        '# Takeaway',
        'NRW is water you paid to make and never sold'
      ].join('\n'),
      html: html,
      steps: [
        { line: [0, 1], say: 'Start with what the plants send into the network: the <b>system input volume</b>, here 100,000 m³ a day.',
          run: function (a) { st(a, 'in', 'in'); }, wait: 3200 },
        { line: [2], say: 'It splits into <b>authorized consumption</b> (88,500), which someone was allowed to use, and <b>water losses</b> (11,500).',
          run: function (a) { st(a, 'in auth loss', 'auth loss'); }, wait: 3600 },
        { line: [4, 5], say: '<b>Billed authorized</b> consumption is the 87,000 m³ customers pay for, mostly read from meters.',
          run: function (a) { st(a, 'in auth loss bil', 'bil'); }, wait: 3400 },
        { line: [6], say: 'Some use is allowed but not billed: firefighting, flushing mains, cleaning reservoirs. Here <b>1,500 m³</b>.',
          run: function (a) { st(a, 'in auth loss bil unb', 'unb'); }, wait: 3400 },
        { line: [8, 9], say: '<b>Apparent losses</b> reach customers but are never paid for: old meters reading low, theft, billing data errors.',
          run: function (a) { st(a, 'in auth loss bil unb app', 'app'); }, wait: 3600 },
        { line: [10], say: '<b>Real losses</b> are physical: leaks and bursts on mains and service pipes, overflowing tanks. Here 9,000 m³ a day.',
          run: function (a) { st(a, 'in auth loss bil unb app real', 'real'); }, wait: 3600 },
        { line: [12, 13], say: 'Everything not billed is <b>non-revenue water</b>: 100,000 − 87,000 = 13,000 m³, or <b>13%</b> of input.',
          run: function (a) { st(a, 'in auth loss bil unb app real rw nrw', 'nrw'); }, wait: 3800 },
        { line: [15, 16, 17], say: 'Value them differently: a leaked m³ costs its <b>production cost</b>; an unpaid m³ costs the <b>price</b>. Smaller apparent losses are worth more here.',
          run: function (a) { st(a, 'in auth loss bil unb app real rw nrw vr va', 'vr va'); }, wait: 4400 },
        { line: [19, 20], say: 'Build this balance before you fix anything: it tells you whether to hunt leaks or fix meters and billing.',
          run: function (a) { st(a, 'in auth loss bil unb app real rw nrw vr va moral', ''); }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'water-cycle': {
      facts: [
        ['Water supply (上水道)', 'Source, treatment and distribution of drinking water to customers.'],
        ['Sewerage (下水道)', 'Collecting and treating wastewater (and, in many cities, rainwater) before it returns to rivers or the sea.'],
        ['Distribution reservoir', 'A tank, often on high ground, that stores treated water and evens out daily peaks.'],
        ['Service pipe', 'The small pipe from the main to a building, usually with the customer meter.'],
        ['Public enterprise', 'A city-run business with its own accounts, funded mainly by charges rather than taxes.']
      ],
      pitfalls: [
        'Thinking water is cheap to run because the product is cheap: the cost is in the network, not the water.',
        'Forgetting sewerage: customers often pay almost as much for it as for water, on the same bill.',
        'Treating the chain as separate silos: a burst main, a treatment problem or a sewer overflow all reach the same customer.'
      ],
      uses: [
        'Consultants start every utility project with this map to agree on scope: source, network, customers or wastewater.',
        'Budget reviews split costs along the chain to see where money goes per m³.'
      ],
      interview: [
        { q: 'Why are most water costs fixed?', a: 'The money goes into long-lived assets (pipes, plants, reservoirs) and the staff to run them. Only power and chemicals grow with the volume treated.' },
        { q: 'Who pays for rainwater drains in a combined system?', a: 'Commonly, users pay for sewage through charges and the public budget pays for stormwater, since rain is not caused by any one customer.' }
      ]
    },
    'tariffs': {
      facts: [
        ['Basic charge (基本料金)', 'A fixed monthly charge, often set by meter size.'],
        ['Volumetric charge (従量料金)', 'A price per m³ used, often in rising blocks.'],
        ['Cost per m³ (給水原価)', 'Total cost of supply ÷ billed volume.'],
        ['Average price (供給単価)', 'Water revenue ÷ billed volume.'],
        ['Cost recovery ratio (料金回収率)', 'Average price ÷ cost per m³; 100% or more means charges cover the cost.']
      ],
      pitfalls: [
        'Setting a low basic charge on a mostly fixed-cost business: revenue then swings with the weather and with demand.',
        'Comparing tariffs between towns without looking at their geography, source and pipe age.',
        'Delaying small increases for years, then needing one large, painful rise.'
      ],
      uses: [
        'Utilities review tariffs every few years against a long-term financial plan and asset renewal needs.',
        'Rising blocks are used to encourage saving water and to keep a basic amount affordable.'
      ],
      interview: [
        { q: 'A utility\'s cost recovery ratio is 95%. What does that mean?', a: 'Charges cover only 95% of the cost of supplying each m³; the rest comes from reserves, borrowing or the general budget, which cannot last.' },
        { q: 'Why does falling demand hurt a water utility so much?', a: 'Revenue falls with volume but costs are mostly fixed, so the cost per m³ rises and the recovery ratio drops.' }
      ]
    },
    'water-balance': {
      facts: [
        ['System input volume', 'All water put into the network in a period.'],
        ['Non-revenue water (NRW)', 'System input − billed authorized consumption.'],
        ['Apparent losses', 'Water consumed but not paid for: meter under-reading, theft, data errors.'],
        ['Real losses', 'Physical water lost from pipes, joints and tanks.'],
        ['Revenue water ratio (有収率)', 'Billed volume ÷ input volume, the ratio Japanese utilities commonly report.']
      ],
      pitfalls: [
        'Quoting NRW only as a percentage: it looks better when consumption is high. Also use m³ per km of main or litres per connection per day.',
        'Pricing all losses at the tariff: a leaked m³ costs only its production cost, unless water is scarce.',
        'Building the balance from estimates and treating it as exact: every figure has an error band.'
      ],
      uses: [
        'The standard water balance (from the International Water Association) is the start of every NRW programme.',
        'Regulators and lenders track NRW and real losses per connection to compare utilities.'
      ],
      interview: [
        { q: 'What is the difference between NRW and water losses?', a: 'NRW also includes unbilled authorized use, such as firefighting. Losses are only apparent plus real losses.' },
        { q: 'Why can apparent losses be worth more per m³ than real losses?', a: 'The water reached a customer who should have paid the full price, while a leaked m³ only wasted its production cost.' }
      ]
    }
  });
})();
