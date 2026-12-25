/* Manufacturing track — Foundations (level 'core'): how a factory makes money, process types and the
 * order decoupling point, BOM / routing / lead time.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * MFG.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * window.MFG holds small helpers shared by every level file of this track (classes mfg-*, CSS in core.css).
 * People, companies and figures are fictional examples (Minato Seiki is not a real company). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';

  var MFG = window.MFG = {
    TONES: TONES,
    /* at('full line', 'full line') -> index (or indexes) of the note lines with exactly that text */
    finder: function (lines, name) {
      return function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = lines.indexOf(arguments[k]);
          if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
          out.push(hit);
        }
        return out.length === 1 ? out[0] : out;
      };
    },
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    /* a bar row: label, track with a fill (#id-f), value (#id-v) */
    bar: function (id, label, t, lw) {
      return '<div class="mfg-brow" id="' + id + '"' + (lw ? ' style="--lw:' + lw + 'px"' : '') + '><span>' + label + '</span>' +
        '<div class="mfg-btr"><i class="mfg-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    pct: function (v, max) { return (Math.round(v / max * 1000) / 10) + '%'; },
    yen: function (n) { return '¥' + n.toLocaleString('en-US'); },
    num: function (n) { return n.toLocaleString('en-US'); }
  };
  var tone = MFG.tone, moral = MFG.moral, yen = MFG.yen, num = MFG.num;

  var S = [];

  /* ======================= 1. How a Factory Makes Money ======================= */
  var vcL = [
    '# How a Factory Makes Money',
    'Minato Seiki makes steel brackets for a car maker',
    '',
    '# The value chain',
    '- Suppliers → receiving → production → quality → shipping → customer',
    '- The customer pays only for good parts, delivered on time',
    '',
    '# Cost of one bracket (price ¥1,000)',
    '- Material ¥450: steel, the biggest cost',
    '- Direct labor ¥150',
    '- Overhead: ¥3.0M a month, shared by every part',
    '',
    '# Volume matters',
    '- 20,000 a month: overhead ¥150 → margin ¥250 (25%)',
    '- 12,000 a month: overhead ¥250 → margin ¥150 (15%)',
    '',
    '# Where margin leaks',
    '- Scrap: you paid for material you throw away',
    '- Inventory: cash sits on the shelf',
    '- Downtime: fixed costs keep running',
    '',
    '# Key terms',
    '- COGS, gross margin, utilization, throughput'
  ];
  var vcAt = MFG.finder(vcL, 'mfg-value-chain');
  var PRICE = 1000, MAT = 450, LAB = 150, FIX = 3000000, VOL1 = 20000, VOL2 = 12000;
  var OH1 = FIX / VOL1, OH2 = FIX / VOL2;
  var MG1 = PRICE - MAT - LAB - OH1, MG2 = PRICE - MAT - LAB - OH2;
  if (OH1 !== 150 || OH2 !== 250 || MG1 !== 250 || MG2 !== 150 || MG1 / PRICE !== 0.25 || MG2 / PRICE !== 0.15) throw new Error('mfg-value-chain: data drifted');
  var CHAIN = [
    ['Suppliers', 'Steel coils'], ['Receiving', 'Check and store'], ['Production', 'Cut, press, weld'],
    ['Quality', 'Inspect'], ['Shipping', 'Pack and deliver'], ['Customer', 'Car maker']
  ];
  var vcNodes = CHAIN.map(function (c, k) {
    return I('mfg1-vc-n' + k, 8 + k * 132, 30, c[0] + '<small>' + c[1] + '</small>', { w: 116, cls: 'card mfg-node ' + (k === 0 || k === 5 ? 'purple' : 'blue') + ' hidden' });
  }).join('');
  var vcWires = svg([0, 1, 2, 3, 4].map(function (k) {
    var x = 8 + k * 132 + 118;
    return wire('mfg1-vc-w' + k, 'M' + x + ' 60 L' + (x + 12) + ' 60', { cls: 'mfg-blue' });
  }).join(''));
  var pc = function (v) { return (v / PRICE * 100) + '%'; };
  var costRow = function (k, key, label) {
    return '<div class="field hidden" id="mfg1-vc-r' + k + '"><i><span class="mfg1-key ' + key + '"></span>' + label + '</i><b id="mfg1-vc-v' + k + '"></b></div>';
  };
  S.push({
    level: 'core', id: 'mfg-value-chain', title: 'How a Factory Makes Money', pillar: 'Business', file: 'value-chain.md',
    tag: 'A factory earns the <b>margin</b> between price and cost, and <b>volume</b> and waste decide how big it is.',
    code: vcL.join('\n'),
    html:
      vcWires + vcNodes +
      I('mfg1-vc-pay', 560, 104, '¥1,000 / good part', { cls: 'mfg-tag green hidden' }) +
      I('mfg1-vc-cost', 20, 140, '<div class="hd">Cost of one SB-100 bracket</div>' +
        '<div class="mfg1-stack"><i class="mfg1-sm" id="mfg1-vc-sm"></i><i class="mfg1-sl" id="mfg1-vc-sl"></i><i class="mfg1-so" id="mfg1-vc-so"></i><i class="mfg1-sg" id="mfg1-vc-sg"></i></div>' +
        '<div class="field"><i>Price</i><b>' + yen(PRICE) + '</b></div>' +
        costRow(0, 'mfg1-km', 'Material (steel)') + costRow(1, 'mfg1-kl', 'Direct labor') +
        costRow(2, 'mfg1-ko', 'Overhead') + costRow(3, 'mfg1-kg', 'Margin'),
        { w: 400, cls: 'card gray mfg1-cost hidden' }) +
      I('mfg1-vc-vol', 450, 140, '<div class="hd">Fixed overhead: ¥3.0M a month</div>' +
        '<div class="field"><i>Parts a month</i><b id="mfg1-vc-vn">' + num(VOL1) + '</b></div>' +
        '<div class="field"><i>Overhead per part</i><b id="mfg1-vc-vo">' + yen(OH1) + '</b></div>',
        { w: 330, cls: 'card amber hidden' }) +
      I('mfg1-vc-leak', 450, 270, '<div class="hd">Where margin leaks</div><div class="mfg-chips">' +
        '<span class="chip red">Scrap</span><span class="chip red">Inventory</span><span class="chip red">Downtime</span></div>',
        { w: 330, cls: 'card red hidden' }) +
      I('mfg1-vc-terms', 450, 270, '<div class="hd">Key terms</div><div class="mfg-chips">' +
        '<span class="chip purple">COGS</span><span class="chip purple">Gross margin</span><span class="chip purple">Utilization</span><span class="chip purple">Throughput</span></div>',
        { w: 330, cls: 'card purple hidden' }) +
      moral('mfg1-vc-moral', 'Margin = price − cost; volume and waste decide it'),
    steps: [
      { line: vcAt('# How a Factory Makes Money', 'Minato Seiki makes steel brackets for a car maker'),
        say: 'Minato Seiki, a fictional parts maker, turns steel into <b>brackets</b> for a car maker. Money flows back only when parts arrive.',
        run: function (a) { a.show('mfg1-vc-n0 mfg1-vc-n5'); } , wait: 3200 },
      { line: vcAt('# The value chain', '- Suppliers → receiving → production → quality → shipping → customer'),
        say: 'Between supplier and customer sits the <b>value chain</b>: receive, make, check, ship. Every step adds cost.',
        run: function (a) {
          [1, 2, 3, 4].forEach(function (k) { a.later(180 * k, function () { a.show('mfg1-vc-n' + k); }); });
          a.later(900, function () { a.draw('mfg1-vc-w0 mfg1-vc-w1 mfg1-vc-w2 mfg1-vc-w3 mfg1-vc-w4'); });
        }, wait: 3400 },
      { line: vcAt('- The customer pays only for good parts, delivered on time'),
        say: 'The car maker pays <b>¥1,000</b> for each good bracket delivered on time. Late or bad parts earn nothing.',
        run: function (a) { a.show('mfg1-vc-pay'); a.send('mfg1-vc-n5', 'mfg1-vc-n2', '¥', 'ok'); }, wait: 3400 },
      { line: vcAt('# Cost of one bracket (price ¥1,000)', '- Material ¥450: steel, the biggest cost'),
        say: 'Steel is the biggest cost: <b>¥450</b> of every ¥1,000. For a parts maker, material is often half the cost or more.',
        run: function (a) {
          a.show('mfg1-vc-cost mfg1-vc-r0'); a.text('mfg1-vc-v0', yen(MAT)); a.css('mfg1-vc-sm', 'width', pc(MAT));
        }, wait: 3600 },
      { line: vcAt('- Direct labor ¥150', '- Overhead: ¥3.0M a month, shared by every part', '- 20,000 a month: overhead ¥150 → margin ¥250 (25%)'),
        say: 'Labor adds <b>¥150</b>. Fixed overhead of ¥3.0M a month, shared by 20,000 parts, adds <b>¥150</b> more. Margin: <b>¥250</b>, or 25%.',
        run: function (a) {
          a.show('mfg1-vc-vol mfg1-vc-r1 mfg1-vc-r2 mfg1-vc-r3');
          a.text('mfg1-vc-v1', yen(LAB)); a.text('mfg1-vc-v2', yen(OH1)); a.text('mfg1-vc-v3', yen(MG1) + ' · 25%');
          a.css('mfg1-vc-sl', 'width', pc(LAB)); a.css('mfg1-vc-so', 'width', pc(OH1)); a.css('mfg1-vc-sg', 'width', pc(MG1));
        }, wait: 4000 },
      { line: vcAt('# Volume matters', '- 12,000 a month: overhead ¥250 → margin ¥150 (15%)'),
        say: 'Orders drop to <b>12,000</b> a month. Fixed costs stay, so each part carries ¥250 of overhead and the margin falls to <b>15%</b>.',
        run: function (a) {
          a.set('mfg1-vc-vn', num(VOL2)); a.set('mfg1-vc-vo', yen(OH2));
          a.set('mfg1-vc-v2', yen(OH2)); a.set('mfg1-vc-v3', yen(MG2) + ' · 15%');
          a.css('mfg1-vc-so', 'width', pc(OH2)); a.css('mfg1-vc-sg', 'width', pc(MG2));
          tone(a, 'mfg1-vc-cost', 'amber');
        }, wait: 4000 },
      { line: vcAt('# Where margin leaks', '- Scrap: you paid for material you throw away', '- Inventory: cash sits on the shelf', '- Downtime: fixed costs keep running'),
        say: 'Margin also <b>leaks</b>: scrap wastes paid-for steel, stock ties up cash, and idle machines still cost money.',
        run: function (a) { a.show('mfg1-vc-leak'); a.flash('mfg1-vc-leak'); }, wait: 3600 },
      { line: vcAt('# Key terms', '- COGS, gross margin, utilization, throughput'),
        say: '<b>COGS</b> is the cost of goods sold; <b>gross margin</b> is price minus COGS; <b>utilization</b> is how busy capacity is; <b>throughput</b> is good output per hour.',
        run: function (a) { a.hide('mfg1-vc-leak'); a.show('mfg1-vc-terms'); }, wait: 4200 },
      { say: 'Margin is <b>price minus cost</b>, and volume and waste decide how much is left.',
        run: function (a) { a.show('mfg1-vc-moral'); }, wait: 3200 }
    ]
  });

  /* ======================= 2. Make-to-Stock, Make-to-Order and Flow ======================= */
  var ptL = [
    '# Make-to-Stock, Make-to-Order and Flow',
    'Two questions shape a factory: how many, and how varied?',
    '',
    '# Process types (volume vs variety)',
    '- Job shop: one-offs, flexible machines (molds, prototypes)',
    '- Batch: medium runs that share equipment',
    '- Line / flow: high volume, few variants (Line 3)',
    '- Continuous: never stops (steel, chemicals)',
    '',
    '# When does the order arrive?',
    '- Make-to-stock (MTS): ship from stock, 1 day',
    '- Assemble-to-order (ATO): parts stocked, 3 days',
    '- Make-to-order (MTO): build after the order, 7 days',
    '- Engineer-to-order (ETO): design first, 27 days',
    '',
    '# The trade-off',
    '- Earlier stock point = faster delivery, more inventory risk'
  ];
  var ptAt = MFG.finder(ptL, 'mfg-production-types');
  var STAGES = [['Design', 10], ['Buy materials', 10], ['Make parts', 4], ['Assemble', 2], ['Ship', 1]];
  var waitFrom = function (k) { var s = 0; for (var j = k; j < STAGES.length; j++) s += STAGES[j][1]; return s; };
  /* strategy -> first stage that waits for the order */
  var STRAT = [['MTS', 4], ['ATO', 3], ['MTO', 2], ['ETO', 0]];
  var WAITS = STRAT.map(function (s) { return waitFrom(s[1]); });
  if (WAITS.join() !== '1,3,7,27') throw new Error('mfg-production-types: data drifted');
  var STOCK = ['Finished goods', 'Parts', 'Raw material', 'None'];
  var DOTS = [['Job shop', 30, 20, 'purple'], ['Batch', 100, 85, 'blue'], ['Line / flow', 170, 150, 'green'], ['Continuous', 230, 212, 'amber']];
  var ptPlot = '<div class="hd">Volume vs variety</div><div class="mfg1-plot">' +
    '<span class="mfg1-ax mfg1-axy">↑ Variety</span><span class="mfg1-ax mfg1-axx">Volume →</span>' +
    '<svg class="wires" width="320" height="262" viewBox="0 0 320 262" style="position:absolute;left:0;top:0">' +
    wire('mfg1-pt-diag', 'M20 18 L300 250', { cls: 'dashed', marker: 'none' }) + '</svg>' +
    DOTS.map(function (d, k) {
      return '<span class="chip ' + d[3] + ' hidden" id="mfg1-pt-d' + k + '" style="position:absolute;left:' + d[1] + 'px;top:' + d[2] + 'px">' + d[0] + '</span>';
    }).join('') + '</div>';
  var ptRows = STAGES.map(function (s, k) {
    return '<div class="field" id="mfg1-pt-r' + k + '"><i>' + s[0] + '</i><em class="mfg1-ord">Order ▸</em><b>' + s[1] + ' d</b></div>';
  }).join('');
  var setDp = function (a, si) {
    var k = STRAT[si][1];
    STAGES.forEach(function (s, j) { tone(a, 'mfg1-pt-r' + j, j >= k ? 'blue' : 'gray'); a[j === k ? 'add' : 'rm']('mfg1-pt-r' + j, 'mfg1-cut'); });
    a.show('mfg1-pt-res');
    a.set('mfg1-pt-wv', WAITS[si] + (WAITS[si] === 1 ? ' day' : ' days'));
    a.set('mfg1-pt-sv', STOCK[si]);
    STRAT.forEach(function (s, j) { a[j === si ? 'add' : 'rm']('mfg1-pt-s' + j, 'mfg1-on'); });
  };
  S.push({
    level: 'core', id: 'mfg-production-types', title: 'Make-to-Stock, Make-to-Order and Flow', pillar: 'Strategy', file: 'production-types.md',
    tag: 'Volume and variety pick the <b>process type</b>; where the order meets the flow sets <b>delivery time</b>.',
    code: ptL.join('\n'),
    html:
      I('mfg1-pt-plot', 20, 30, ptPlot, { w: 360, cls: 'card gray hidden' }) +
      I('mfg1-pt-line', 400, 30, '<div class="hd">Path of one order</div><div class="mfg1-rows">' + ptRows + '</div>', { w: 380, cls: 'card gray mfg1-rows hidden' }) +
      I('mfg1-pt-res', 400, 262, '<div class="field"><i>Customer waits</i><b id="mfg1-pt-wv"></b></div>' +
        '<div class="field"><i>Stock held</i><b id="mfg1-pt-sv"></b></div>' +
        '<div class="mfg-chips mfg1-str" style="margin-top:8px">' + STRAT.map(function (s, j) {
          return '<span class="chip ' + ['green', 'blue', 'amber', 'purple'][j] + '" id="mfg1-pt-s' + j + '">' + s[0] + '</span>';
        }).join('') + '</div>', { w: 380, cls: 'card blue hidden' }) +
      moral('mfg1-pt-moral', 'Stock earlier for speed; build later for less inventory risk'),
    steps: [
      { line: ptAt('# Make-to-Stock, Make-to-Order and Flow', 'Two questions shape a factory: how many, and how varied?'),
        say: 'Two questions shape a factory: <b>how many</b> parts it makes, and <b>how varied</b> they are.',
        run: function (a) { a.show('mfg1-pt-plot'); }, wait: 3000 },
      { line: ptAt('# Process types (volume vs variety)', '- Job shop: one-offs, flexible machines (molds, prototypes)'),
        say: 'Few parts, many kinds: a <b>job shop</b>. General machines and skilled people make one-offs such as molds and prototypes.',
        run: function (a) { a.show('mfg1-pt-d0'); a.flash('mfg1-pt-d0'); }, wait: 3400 },
      { line: ptAt('- Batch: medium runs that share equipment', '- Line / flow: high volume, few variants (Line 3)'),
        say: 'Medium runs share machines in <b>batches</b>. High volume with few variants flows down a dedicated <b>line</b>, like Minato’s Line 3.',
        run: function (a) { a.show('mfg1-pt-d1 mfg1-pt-d2'); a.flash('mfg1-pt-d2'); }, wait: 3600 },
      { line: ptAt('- Continuous: never stops (steel, chemicals)'),
        say: '<b>Continuous</b> plants such as steel and chemicals never stop. Most factories sit near this diagonal: more volume, less variety.',
        run: function (a) { a.show('mfg1-pt-d3'); a.draw('mfg1-pt-diag'); }, wait: 3600 },
      { line: ptAt('# When does the order arrive?'),
        say: 'Second question: <b>when</b> does the customer’s order arrive? Here is the full path of one order, with days per stage.',
        run: function (a) { a.show('mfg1-pt-line'); }, wait: 3400 },
      { line: ptAt('- Make-to-stock (MTS): ship from stock, 1 day'),
        say: '<b>Make-to-stock</b>: build to a forecast and ship from the shelf. The customer waits 1 day, but unsold stock is your risk.',
        run: function (a) { setDp(a, 0); }, wait: 3800 },
      { line: ptAt('- Assemble-to-order (ATO): parts stocked, 3 days'),
        say: '<b>Assemble-to-order</b>: keep parts in stock and assemble when the order comes. The wait grows to 3 days.',
        run: function (a) { setDp(a, 1); }, wait: 3600 },
      { line: ptAt('- Make-to-order (MTO): build after the order, 7 days'),
        say: '<b>Make-to-order</b>: only raw material waits on the shelf, so the customer waits 7 days.',
        run: function (a) { setDp(a, 2); }, wait: 3400 },
      { line: ptAt('- Engineer-to-order (ETO): design first, 27 days'),
        say: '<b>Engineer-to-order</b>, such as a custom press: design and buy after the order. 27 days, and almost no stock.',
        run: function (a) { setDp(a, 3); }, wait: 3600 },
      { line: ptAt('# The trade-off', '- Earlier stock point = faster delivery, more inventory risk'),
        say: 'The order line is the <b>decoupling point</b>. Move it earlier for speed, later for less inventory risk.',
        run: function (a) { a.show('mfg1-pt-moral'); }, wait: 3600 }
    ]
  });

  /* ======================= 3. BOM, Routing and Lead Time ======================= */
  var brL = [
    '# BOM, Routing and Lead Time',
    'Every product has a recipe and a path',
    '',
    '# Bill of materials (BOM)',
    '- SB-100 seat bracket = 1 plate + 2 arms + 4 bolts',
    '- Plate and arm are made from steel sheet; bolts are bought',
    '- Order of 500 → 500 plates, 1,000 arms, 2,000 bolts',
    '',
    '# Routing',
    '- Cut → Press → Weld → Paint → Inspect',
    '- Each step runs on a work center with a cycle time',
    '- Slowest step (weld, 0.8 min) = bottleneck: 75 an hour',
    '',
    '# Lead time',
    '- Run time for 500: 1,100 min',
    '- Waiting in queues: 2,400 min (69%)',
    '',
    '# Key terms',
    '- SKU, BOM, routing, work center, cycle time, lead time'
  ];
  var brAt = MFG.finder(brL, 'mfg-bom-routing');
  var ORDER = 500;
  var KIDS = [['Plate', 'BP-10', 1], ['Arm', 'SA-20', 2], ['Bolt', 'B-6', 4]];
  var NEED = KIDS.map(function (c) { return c[2] * ORDER; });
  var ROUTE = [['Cut', 4], ['Press', 5], ['Weld', 8], ['Paint', 3], ['Inspect', 2]]; /* cycle time, tenths of a minute */
  var CT_SUM = ROUTE.reduce(function (s, r) { return s + r[1]; }, 0);
  var CT_MAX = Math.max.apply(null, ROUTE.map(function (r) { return r[1]; }));
  var RUN = ORDER * CT_SUM / 10, QUEUE = 2400, LEAD = RUN + QUEUE, PER_HOUR = 600 / CT_MAX;
  var QPCT = Math.round(QUEUE / LEAD * 100);
  if (NEED.join() !== '500,1000,2000' || RUN !== 1100 || LEAD !== 3500 || PER_HOUR !== 75 || QPCT !== 69) throw new Error('mfg-bom-routing: data drifted');
  var kidX = [28, 142, 256];
  var brTree =
    I('mfg1-br-top', 110, 40, 'SB-100<small>Seat bracket</small>', { w: 150, cls: 'card mfg-node purple hidden' }) +
    KIDS.map(function (c, k) {
      return I('mfg1-br-k' + k, kidX[k], 150, c[0] + '<small>' + c[1] + '</small>', { w: 92, cls: 'card mfg-node blue hidden' }) +
        I('mfg1-br-q' + k, kidX[k] + 30, 112, '×' + c[2], { cls: 'chip amber mfg1-q hidden' }) +
        I('mfg1-br-n' + k, kidX[k], 214, num(NEED[k]), { w: 92, cls: 'mfg1-n hidden' });
    }).join('') +
    I('mfg1-br-raw', 28, 250, 'Steel sheet', { w: 206, cls: 'card mfg-node gray hidden' }) +
    I('mfg1-br-buy', 256, 250, 'Bought', { w: 92, cls: 'card mfg-node amber hidden' });
  var brWires = svg(
    kidX.map(function (x, k) { return wire('mfg1-br-w' + k, 'M185 96 L' + (x + 46) + ' 148', { cls: 'mfg-purple', marker: 'none' }); }).join('') +
    wire('mfg1-br-w3', 'M74 238 L74 248', { marker: 'none' }) + wire('mfg1-br-w4', 'M188 238 L188 248', { marker: 'none' }));
  S.push({
    level: 'core', id: 'mfg-bom-routing', title: 'BOM, Routing and Lead Time', pillar: 'Terms', file: 'bom-routing.md',
    tag: 'The <b>BOM</b> says what a product is made of; the <b>routing</b> says how; <b>lead time</b> is mostly waiting.',
    code: brL.join('\n'),
    html:
      brWires + brTree +
      I('mfg1-br-route', 380, 30, '<div class="hd">Routing of SB-100 · cycle time</div>' +
        ROUTE.map(function (r, k) { return MFG.bar('mfg1-br-b' + k, r[0], 'blue', 78); }).join('') +
        '<div class="field hidden" id="mfg1-br-out"><i>Line output (60 ÷ 0.8)</i><b>' + PER_HOUR + ' / h</b></div>',
        { w: 400, cls: 'card gray hidden' }) +
      I('mfg1-br-lead', 380, 250, '<div class="hd">Lead time for an order of 500</div>' +
        '<div class="mfg1-lt"><i class="mfg1-lr" id="mfg1-br-lr"></i><i class="mfg1-lq" id="mfg1-br-lq"></i></div>' +
        '<div class="field"><i>Run</i><b>' + num(RUN) + ' min</b></div>' +
        '<div class="field hidden" id="mfg1-br-qv"><i>Waiting in queues</i><b>' + num(QUEUE) + ' min · ' + QPCT + '%</b></div>',
        { w: 400, cls: 'card gray hidden' }) +
      I('mfg1-br-terms', 20, 300, '<div class="mfg-chips"><span class="chip purple">SKU</span><span class="chip purple">BOM</span>' +
        '<span class="chip purple">Routing</span><span class="chip purple">Work center</span><span class="chip purple">Cycle time</span><span class="chip purple">Lead time</span></div>',
        { w: 340, cls: 'hidden' }) +
      moral('mfg1-br-moral', 'Know the recipe, the path and the bottleneck; then attack the waiting'),
    steps: [
      { line: brAt('# BOM, Routing and Lead Time', 'Every product has a recipe and a path', '# Bill of materials (BOM)'),
        say: 'A <b>bill of materials</b> (BOM) is a product’s recipe. At the top: Minato’s SB-100 seat bracket.',
        run: function (a) { a.show('mfg1-br-top'); }, wait: 3000 },
      { line: brAt('- SB-100 seat bracket = 1 plate + 2 arms + 4 bolts'),
        say: 'One bracket needs <b>1 plate, 2 arms and 4 bolts</b>. Each line of the BOM has a part number and a quantity per parent.',
        run: function (a) {
          a.show('mfg1-br-k0 mfg1-br-k1 mfg1-br-k2 mfg1-br-q0 mfg1-br-q1 mfg1-br-q2');
          a.draw('mfg1-br-w0 mfg1-br-w1 mfg1-br-w2');
        }, wait: 3600 },
      { line: brAt('- Plate and arm are made from steel sheet; bolts are bought'),
        say: 'Plates and arms are <b>made</b> in-house from steel sheet. Bolts are <b>bought</b> from a supplier: make-or-buy is part of the BOM.',
        run: function (a) { a.show('mfg1-br-raw mfg1-br-buy'); a.draw('mfg1-br-w3 mfg1-br-w4'); }, wait: 3600 },
      { line: brAt('- Order of 500 → 500 plates, 1,000 arms, 2,000 bolts'),
        say: 'An order for 500 brackets <b>explodes</b> through the BOM: 500 plates, 1,000 arms and 2,000 bolts.',
        run: function (a) { a.show('mfg1-br-n0 mfg1-br-n1 mfg1-br-n2'); a.flash('mfg1-br-n0 mfg1-br-n1 mfg1-br-n2'); }, wait: 3400 },
      { line: brAt('# Routing', '- Cut → Press → Weld → Paint → Inspect'),
        say: 'The <b>routing</b> is the path: cut, press, weld, paint, inspect. Each step is an operation on a <b>work center</b>.',
        run: function (a) { a.show('mfg1-br-route'); }, wait: 3200 },
      { line: brAt('- Each step runs on a work center with a cycle time', '- Slowest step (weld, 0.8 min) = bottleneck: 75 an hour'),
        say: 'Each step has a <b>cycle time</b>. Welding takes 0.8 min, the slowest, so it is the <b>bottleneck</b>: the line makes 75 an hour.',
        run: function (a) {
          ROUTE.forEach(function (r, k) {
            a.css('mfg1-br-b' + k + '-f', 'width', MFG.pct(r[1], CT_MAX)); a.text('mfg1-br-b' + k + '-v', (r[1] / 10) + ' min');
          });
          tone(a, 'mfg1-br-b2-f', 'red'); a.add('mfg1-br-b2', 'mfg-hot'); a.show('mfg1-br-out');
        }, wait: 4000 },
      { line: brAt('# Lead time', '- Run time for 500: 1,100 min'),
        say: 'Running all 500 through five steps takes <b>1,100 minutes</b> of machine time.',
        run: function (a) { a.show('mfg1-br-lead'); a.css('mfg1-br-lr', 'width', MFG.pct(RUN, LEAD)); }, wait: 3200 },
      { line: brAt('- Waiting in queues: 2,400 min (69%)'),
        say: 'But the lot also waits in queues between steps: <b>2,400 minutes</b>. Lead time is 3,500 minutes, and <b>69%</b> of it is waiting.',
        run: function (a) { a.show('mfg1-br-qv'); a.css('mfg1-br-lq', 'width', MFG.pct(QUEUE, LEAD)); tone(a, 'mfg1-br-lead', 'red'); }, wait: 4000 },
      { line: brAt('# Key terms', '- SKU, BOM, routing, work center, cycle time, lead time'),
        say: 'The words you will hear every day: <b>SKU</b>, BOM, routing, work center, cycle time and lead time.',
        run: function (a) { a.show('mfg1-br-terms'); }, wait: 3200 },
      { say: 'Know the recipe, the path and the bottleneck; then attack the <b>waiting</b>.',
        run: function (a) { a.show('mfg1-br-moral'); }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mfg-value-chain': {
      facts: [
        ['COGS', 'Cost of goods sold: material, direct labor and production overhead of the parts you sold'],
        ['Gross margin', '(Revenue − COGS) ÷ revenue'],
        ['Fixed vs variable cost', 'Rent, depreciation and salaried staff stay fixed; material grows with volume'],
        ['Absorption', 'Spreading overhead over units; fewer units means more overhead per unit'],
        ['Throughput', 'Good units (or money) the plant produces per unit of time']
      ],
      pitfalls: [
        'Judging a part’s profit at one volume and forgetting that overhead per unit changes when volume changes.',
        'Counting output instead of good output: scrap still used material, machine time and labor.',
        'Building stock to “absorb” overhead: the margin looks better on paper while cash is stuck on the shelf.'
      ],
      uses: [
        'Quoting a price for a new part to a car maker (unit cost at the expected volume).',
        'Deciding whether to run a second shift or buy a new machine.',
        'Explaining to IT or consultants why one hour of downtime on the bottleneck is so expensive.'
      ],
      interview: [
        { q: 'Why can a factory lose money when orders fall, even if the price stays the same?', a: 'Fixed costs stay, so each part carries more overhead. At Minato, 20,000 → 12,000 parts raised overhead per part from ¥150 to ¥250 and cut margin from 25% to 15%.' },
        { q: 'Name three ways a plant leaks margin besides price.', a: 'Scrap and rework, excess inventory that ties up cash, and downtime while fixed costs keep running.' }
      ]
    },
    'mfg-production-types': {
      facts: [
        ['Product–process matrix', 'Volume vs variety: job shop → batch → line → continuous'],
        ['Decoupling point', 'Where forecast-driven work stops and order-driven work starts; stock sits there'],
        ['MTS', 'Make-to-stock: short wait, inventory and obsolescence risk'],
        ['ATO', 'Assemble-to-order: stock modules, configure late (common for PCs, machines with options)'],
        ['MTO / ETO', 'Make- or engineer-to-order: little stock, long and variable lead time']
      ],
      pitfalls: [
        'Promising make-to-stock speed while running make-to-order stock levels.',
        'Treating the whole plant as one type: many plants mix lines (high runners) and batch cells (low runners).',
        'Moving the decoupling point without changing planning: forecasts are needed for everything upstream of it.'
      ],
      uses: [
        'Choosing a planning method in ERP (forecast-driven vs order-driven).',
        'Deciding which parts to keep in stock for a car maker’s short call-off times.',
        'Sizing an ERP or MES project: an ETO plant needs project tracking, a line needs high-speed data capture.'
      ],
      interview: [
        { q: 'A customer wants delivery in 3 days but your make-to-order lead time is 7. What can you change?', a: 'Move the decoupling point upstream: stock parts or sub-assemblies (assemble-to-order) so only assembly and shipping happen after the order, and plan those parts on a forecast.' },
        { q: 'Why does a high-volume, low-variety product suit a dedicated line?', a: 'The same steps repeat, so machines can be arranged in flow, changeovers are rare and cycle times are short and stable.' }
      ]
    },
    'mfg-bom-routing': {
      facts: [
        ['BOM levels', 'Finished good → sub-assemblies → components → raw material'],
        ['Phantom / kit', 'A BOM level that is never stocked, only passed through'],
        ['Routing', 'Ordered operations, each with a work center, setup time and run time'],
        ['Bottleneck', 'The step with the least capacity; it sets the output of the whole line'],
        ['Lead time', 'Queue + setup + run + wait + move; queues usually dominate']
      ],
      pitfalls: [
        'Engineering BOM (as designed) and manufacturing BOM (as built) drifting apart.',
        'Speeding up a step that is not the bottleneck: the line output does not change.',
        'Quoting lead time from run time only and forgetting queues.'
      ],
      uses: [
        'MRP uses the BOM to explode demand into part requirements.',
        'Costing: material from the BOM plus labor and machine time from the routing.',
        'Scheduling: the routing tells the MES which work center comes next.'
      ],
      interview: [
        { q: 'Weld is 0.8 min a part and every other step is faster. What is the line’s hourly output?', a: '60 ÷ 0.8 = 75 parts an hour. The bottleneck sets the pace.' },
        { q: 'Run time is 1,100 min, lead time 3,500 min. Where would you look first?', a: 'At the 2,400 min of queues (69%): smaller lots, fewer handovers and flow between steps cut lead time more than faster machines.' }
      ]
    }
  });
})();
