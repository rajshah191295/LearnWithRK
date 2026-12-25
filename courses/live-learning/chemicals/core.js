/* Chemicals & Materials track — Foundations (level 'core'): the value chain from feedstock to formulation,
 * commodity vs specialty margins, continuous vs batch plants.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their note lines by EXACT text with
 * CHM.finder (it throws if a line is missing), so notes and steps cannot drift apart, also in Japanese.
 * Every step calls one paint function with its step number, which sets the full end state of that step
 * (shown items, values, bar widths), so a deep link or a jump lands on the same picture as playback.
 * window.CHM holds small helpers shared by every level file of this track (classes chm-*, CSS in core.css).
 * People, companies and figures are fictional examples (Asanagi Chemical is not a real company). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';

  var CHM = window.CHM = {
    I: I, svg: svg, wire: wire, TONES: TONES,
    /* finder('full line', ...) -> index (or indexes) of the note lines with exactly that text */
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
    /* a card that starts hidden; head may be '' */
    card: function (id, x, y, w, head, body, cls) {
      return I(id, x, y, (head ? '<div class="hd">' + head + '</div>' : '') + body, { w: w, cls: 'card chm-c ' + (cls || 'gray') + ' hidden' });
    },
    moral: function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); },
    /* a bar row: label, track with a fill (#id-f), value (#id-v) */
    bar: function (id, label, t, lw) {
      return '<div class="chm-brow" id="' + id + '"' + (lw ? ' style="--lw:' + lw + 'px"' : '') + '><span>' + label + '</span>' +
        '<div class="chm-btr"><i class="chm-bf ' + (t || 'blue') + '" id="' + id + '-f"></i></div><b id="' + id + '-v"></b></div>';
    },
    setBar: function (a, id, pct, txt) { a.css(id + '-f', 'width', pct + '%'); a.text(id + '-v', txt); },
    /* show exactly the ids in `on` among `all` (arrays); wires in `on` are drawn, others undrawn */
    vis: function (a, all, on) {
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) { a.hide(off.join(' ')); a.rm(off.join(' '), 'drawn'); }
      if (on.length) { a.show(on.join(' ')); a.draw(on.join(' ')); }
    },
    /* ids prefix0 .. prefix(n-1) */
    ids: function (prefix, n, from) { var o = []; for (var k = from || 0; k < n; k++) o.push(prefix + k); return o; },
    /* lesson steps from a list and one paint(a, k) function */
    steps: function (list, paint) {
      return list.map(function (s, k) {
        return { line: s.line, say: s.say, wait: s.wait || 3600, run: function (a) { paint(a, k); } };
      });
    },
    yen: function (n) { return '¥' + n.toLocaleString('en-US'); },
    num: function (n) { return n.toLocaleString('en-US'); }
  };
  var card = CHM.card, moral = CHM.moral, bar = CHM.bar, setBar = CHM.setBar, vis = CHM.vis, ids = CHM.ids;
  var tone = CHM.tone, yen = CHM.yen, num = CHM.num;

  var S = [];

  /* ======================= 1. From Feedstock to Formulation ======================= */
  var vcL = [
    '# From Feedstock to Formulation',
    'Chemicals turn a few raw materials into thousands of products',
    '',
    '# The value chain',
    '- Feedstock: naphtha, natural gas, salt, minerals',
    '- Base chemicals: ethylene, propylene, benzene, chlorine',
    '- Intermediates and polymers: made in very large plants',
    '- Specialties: coatings, adhesives, electronic materials',
    '- Customers: cars, packaging, electronics, building, farming',
    '',
    '# Volume falls, price per kg rises (fictional site)',
    '- Feedstock 1,000 kt at ¥60/kg',
    '- Specialties 20 kt at ¥1,500/kg: 25 times the price',
    '',
    '# Integrated sites',
    '- Plants share one site (a complex), linked by pipelines',
    '- One plant’s by-product is the next plant’s feedstock',
    '',
    '# Key terms',
    '- Feedstock, cracker, downstream, complex'
  ];
  var vcAt = CHM.finder(vcL, 'chm-value-chain');
  var VC = [
    ['Feedstock', 'Naphtha, gas, salt, minerals', 'gray'],
    ['Base chemicals', 'Ethylene, propylene, benzene', 'blue'],
    ['Polymers', 'Intermediates and plastics', 'blue'],
    ['Specialties', 'Coatings, adhesives, chip materials', 'purple'],
    ['Customers', 'Cars, packaging, electronics', 'green']
  ];
  var VC_ROWS = ['Feedstock', 'Base', 'Polymer', 'Specialty'];
  var VC_VOL = [1000, 500, 400, 20], VC_PRICE = [60, 150, 230, 1500];
  if (VC_PRICE[3] / VC_PRICE[0] !== 25 || VC_VOL[0] !== 1000 || VC_VOL[3] !== 20) throw new Error('chm-value-chain: data drifted');
  var vcHtml =
    svg([0, 1, 2, 3].map(function (k) {
      var x = 12 + k * 158 + 142;
      return wire('chm1-vc-w' + k, 'M' + x + ' 66 L' + (x + 14) + ' 66', { cls: 'chm-w-blue hidden', marker: 'url(#m-arrow)' });
    }).join('')) +
    VC.map(function (c, k) {
      return I('chm1-vc-n' + k, 12 + k * 158, 20, c[0] + '<small>' + c[1] + '</small>', { w: 142, cls: 'card chm-node ' + c[2] + ' hidden' });
    }).join('') +
    card('chm1-vc-vol', 20, 130, 370, 'Volume, kt a year', VC_ROWS.map(function (r, k) { return bar('chm1-vc-v' + k, r, 'blue', 92); }).join(''), 'blue') +
    card('chm1-vc-pr', 410, 130, 370, 'Price, ¥ per kg', VC_ROWS.map(function (r, k) { return bar('chm1-vc-p' + k, r, 'purple', 92); }).join(''), 'purple') +
    I('chm1-vc-x', 688, 136, '× 25', { cls: 'chm-tag purple hidden' }) +
    card('chm1-vc-site', 20, 274, 370, 'Integrated site (complex)', '<div class="chm-chips">' +
      '<span class="chip blue">Pipelines</span><span class="chip blue">Shared utilities</span><span class="chip green">By-product → feedstock</span></div>', 'blue') +
    card('chm1-vc-terms', 410, 274, 370, 'Key terms', '<div class="chm-chips">' +
      '<span class="chip purple">Feedstock</span><span class="chip purple">Cracker</span><span class="chip purple">Downstream</span><span class="chip purple">Complex</span></div>', 'purple') +
    moral('chm1-vc-moral', 'Down the chain: less volume, more value per kilogram');
  var vcAll = ids('chm1-vc-n', 5).concat(ids('chm1-vc-w', 4), ['chm1-vc-vol', 'chm1-vc-pr', 'chm1-vc-x', 'chm1-vc-site', 'chm1-vc-terms', 'chm1-vc-moral']);
  var vcPaint = function (a, k) {
    var on = ids('chm1-vc-n', Math.min(5, k + 1)).concat(ids('chm1-vc-w', Math.min(4, k)));
    if (k >= 5) on.push('chm1-vc-vol');
    if (k >= 6) on.push('chm1-vc-pr', 'chm1-vc-x');
    if (k >= 7) on.push('chm1-vc-site');
    if (k >= 8) on.push('chm1-vc-terms');
    if (k >= 9) on.push('chm1-vc-moral');
    vis(a, vcAll, on);
    VC_ROWS.forEach(function (r, j) {
      setBar(a, 'chm1-vc-v' + j, k >= 5 ? VC_VOL[j] / 10 : 0, num(VC_VOL[j]) + ' kt');
      setBar(a, 'chm1-vc-p' + j, k >= 6 ? VC_PRICE[j] / 15 : 0, yen(VC_PRICE[j]));
    });
    if (k <= 4) a.flash('chm1-vc-n' + k);
    if (k === 7) a.flash('chm1-vc-site');
  };
  S.push({
    level: 'core', id: 'chm-value-chain', title: 'From Feedstock to Formulation', pillar: 'Business', file: 'value-chain.md',
    tag: 'Chemicals turn a few raw materials into thousands of products; <b>volume falls and value per kg rises</b> along the chain.',
    code: vcL.join('\n'),
    html: vcHtml,
    steps: CHM.steps([
      { line: vcAt('# From Feedstock to Formulation', 'Chemicals turn a few raw materials into thousands of products', '- Feedstock: naphtha, natural gas, salt, minerals'),
        say: 'Chemical companies turn a <b>handful of raw materials</b> into thousands of products. It starts with <b>feedstock</b>: naphtha from refineries, natural gas, salt or minerals.', wait: 4000 },
      { line: vcAt('- Base chemicals: ethylene, propylene, benzene, chlorine'),
        say: 'Very large plants such as a <b>cracker</b> break feedstock into <b>base chemicals</b>: ethylene, propylene, benzene, chlorine.' },
      { line: vcAt('- Intermediates and polymers: made in very large plants'),
        say: 'Base chemicals become <b>intermediates and polymers</b>, such as the plastic pellets in packaging and car parts.' },
      { line: vcAt('- Specialties: coatings, adhesives, electronic materials'),
        say: '<b>Specialties</b> are blended or refined for one job: a coating, an adhesive, a high-purity material for chips.' },
      { line: vcAt('- Customers: cars, packaging, electronics, building, farming'),
        say: 'Almost every industry is a <b>customer</b>: cars, packaging, electronics, building and farming. Few people see chemicals; everyone uses them.' },
      { line: vcAt('# Volume falls, price per kg rises (fictional site)', '- Feedstock 1,000 kt at ¥60/kg'),
        say: 'Volume <b>falls</b> along the chain. This fictional site takes in <b>1,000 kt</b> of feedstock a year and sells only <b>20 kt</b> of specialties.', wait: 4000 },
      { line: vcAt('- Specialties 20 kt at ¥1,500/kg: 25 times the price'),
        say: 'Price per kilogram <b>rises</b>: ¥60 for feedstock, ¥1,500 for a specialty, <b>25 times</b> more. Each step adds processing, know-how and service.', wait: 4000 },
      { line: vcAt('# Integrated sites', '- Plants share one site (a complex), linked by pipelines', '- One plant’s by-product is the next plant’s feedstock'),
        say: 'Big plants share one site, a <b>complex</b>. Pipelines link them, utilities are shared, and one plant’s <b>by-product</b> is the next plant’s feedstock.', wait: 4000 },
      { line: vcAt('# Key terms', '- Feedstock, cracker, downstream, complex'),
        say: '<b>Downstream</b> means closer to the customer. A <b>cracker</b> is the furnace plant that makes ethylene and propylene from feedstock.' },
      { say: 'Down the chain there is <b>less volume and more value per kilogram</b>. Where a company sits on the chain shapes its whole business.', wait: 3400 }
    ], vcPaint)
  });

  /* ======================= 2. Commodity vs Specialty Chemicals ======================= */
  var csL = [
    '# Commodity vs Specialty Chemicals',
    'Two different businesses inside one industry',
    '',
    '# Commodity: sold on specification',
    '- Example: plastic pellets, many suppliers, the same spec',
    '- Price follows feedstock; profit is the spread',
    '- Per kg: price ¥200, feedstock ¥150, conversion ¥30 → margin ¥20 (10%)',
    '',
    '# Specialty: sold on performance',
    '- Example: a coating additive that stops corrosion',
    '- Price follows the value to the customer',
    '- Per kg: price ¥2,000, raw materials ¥500, conversion ¥400, R&D and service ¥500 → margin ¥600 (30%)',
    '',
    '# The cycle',
    '- New commodity plants → oversupply → the spread collapses',
    '- Spread: ¥50/kg at the peak, ¥10/kg at the bottom',
    '',
    '# How each one wins',
    '- Commodity: scale, low cost, high uptime',
    '- Specialty: R&D, application support, customer approval',
    '',
    '# Key terms',
    '- Spread, cost curve, value-in-use, formulation'
  ];
  var csAt = CHM.finder(csL, 'chm-commodity-specialty');
  /* [label, ¥/kg, stack class] */
  var COM = [['Feedstock', 150, 'chm1-s-f'], ['Conversion cost', 30, 'chm1-s-c'], ['Margin', 20, 'chm1-s-m']];
  var SPE = [['Raw materials', 500, 'chm1-s-f'], ['Conversion cost', 400, 'chm1-s-c'], ['R&D and service', 500, 'chm1-s-r'], ['Margin', 600, 'chm1-s-m']];
  var sum = function (rows) { return rows.reduce(function (s, r) { return s + r[1]; }, 0); };
  var COM_P = sum(COM), SPE_P = sum(SPE);
  var SPREAD = [35, 45, 50, 40, 22, 10, 14, 28];
  if (COM_P !== 200 || SPE_P !== 2000 || COM[2][1] / COM_P !== 0.1 || SPE[3][1] / SPE_P !== 0.3 ||
      Math.max.apply(null, SPREAD) !== 50 || Math.min.apply(null, SPREAD) !== 10) throw new Error('chm-commodity-specialty: data drifted');
  var stack = function (pre, rows) {
    return '<div class="chm1-stack">' + rows.map(function (r, k) { return '<i class="' + r[2] + '" id="' + pre + '-s' + k + '"></i>'; }).join('') + '</div>' +
      rows.map(function (r, k) {
        return '<div class="field" id="' + pre + '-r' + k + '"><i><span class="chm1-key ' + r[2] + '"></span>' + r[0] + '</i><b>' + yen(r[1]) + '</b></div>';
      }).join('');
  };
  var csHtml =
    card('chm1-cs-com', 20, 16, 370, 'Commodity: plastic pellets',
      '<div class="chm-cap" id="chm1-cs-cd">Sold on spec · many suppliers · price ' + yen(COM_P) + '/kg</div>' + stack('chm1-cs-c', COM), 'blue') +
    card('chm1-cs-spe', 410, 16, 370, 'Specialty: anti-corrosion additive',
      '<div class="chm-cap" id="chm1-cs-sd">Sold on performance · price ' + yen(SPE_P) + '/kg</div>' + stack('chm1-cs-p', SPE), 'purple') +
    card('chm1-cs-cyc', 20, 244, 370, 'Commodity spread, ¥/kg by quarter',
      '<div class="chm1-cyc">' + SPREAD.map(function (v, k) {
        return '<div class="chm1-cb"><b id="chm1-cs-bv' + k + '">' + v + '</b><i id="chm1-cs-b' + k + '"></i></div>';
      }).join('') + '</div>' + I('chm1-cs-new', 196, 40, 'New plants', { cls: 'chm-tag red hidden' }), 'gray') +
    card('chm1-cs-win', 410, 244, 370, 'How each one wins',
      '<div class="field"><i>Commodity</i><b>Scale · cost · uptime</b></div>' +
      '<div class="field"><i>Specialty</i><b>R&D · support · approval</b></div>', 'green') +
    moral('chm1-cs-moral', 'Commodities win on cost; specialties win on performance');
  var csAll = ['chm1-cs-com', 'chm1-cs-spe', 'chm1-cs-cyc', 'chm1-cs-new', 'chm1-cs-win', 'chm1-cs-moral'];
  var fillStack = function (a, pre, rows, total, on) {
    rows.forEach(function (r, j) {
      a.css(pre + '-s' + j, 'width', on ? (r[1] / total * 100) + '%' : '0%');
      a[on ? 'show' : 'hide'](pre + '-r' + j);
    });
  };
  var csPaint = function (a, k) {
    var on = ['chm1-cs-com'];
    if (k >= 3) on.push('chm1-cs-spe');
    if (k >= 5) on.push('chm1-cs-cyc');
    if (k >= 6) on.push('chm1-cs-new');
    if (k >= 7) on.push('chm1-cs-win');
    if (k >= 9) on.push('chm1-cs-moral');
    vis(a, csAll, on);
    fillStack(a, 'chm1-cs-c', COM, COM_P, k >= 2);
    fillStack(a, 'chm1-cs-p', SPE, SPE_P, k >= 4);
    SPREAD.forEach(function (v, j) {
      a.css('chm1-cs-b' + j, 'height', k >= 5 ? (v * 1.2) + 'px' : '0px');
      a[k >= 6 && j >= 4 && j <= 6 ? 'add' : 'rm']('chm1-cs-b' + j, 'chm1-low');
    });
    tone(a, 'chm1-cs-com', k === 6 ? 'amber' : 'blue');
    if (k === 1) a.flash('chm1-cs-cd');
    if (k === 3) a.flash('chm1-cs-sd');
  };
  S.push({
    level: 'core', id: 'chm-commodity-specialty', title: 'Commodity vs Specialty Chemicals', pillar: 'Business', file: 'commodity-specialty.md',
    tag: 'Commodities earn a thin <b>spread</b> over feedstock; specialties are priced on the <b>value</b> they create.',
    code: csL.join('\n'),
    html: csHtml,
    steps: CHM.steps([
      { line: csAt('# Commodity vs Specialty Chemicals', 'Two different businesses inside one industry'),
        say: 'One industry holds <b>two different businesses</b>. Most companies lean to one side, and their margins show it.', wait: 3200 },
      { line: csAt('# Commodity: sold on specification', '- Example: plastic pellets, many suppliers, the same spec', '- Price follows feedstock; profit is the spread'),
        say: 'A <b>commodity</b> is sold on specification: many suppliers make the same pellets, so buyers pick on price. Profit is the <b>spread</b> over feedstock.', wait: 4000 },
      { line: csAt('- Per kg: price ¥200, feedstock ¥150, conversion ¥30 → margin ¥20 (10%)'),
        say: 'Per kilogram: price ¥200, feedstock ¥150, conversion ¥30. The margin is only <b>¥20, or 10%</b>, so cost and volume decide everything.', wait: 4200 },
      { line: csAt('# Specialty: sold on performance', '- Example: a coating additive that stops corrosion', '- Price follows the value to the customer'),
        say: 'A <b>specialty</b> is sold on performance. An additive that stops a bridge from rusting is priced on the <b>value</b> it saves, not on what it costs to make.', wait: 4200 },
      { line: csAt('- Per kg: price ¥2,000, raw materials ¥500, conversion ¥400, R&D and service ¥500 → margin ¥600 (30%)'),
        say: 'Price ¥2,000 per kg. It carries real costs for <b>R&D and technical service</b>, and still leaves <b>¥600, or 30%</b>.', wait: 4200 },
      { line: csAt('# The cycle', '- New commodity plants → oversupply → the spread collapses'),
        say: 'Commodity spreads move in <b>cycles</b>. When demand is strong, the spread grows and companies build new plants.', wait: 3800 },
      { line: csAt('- Spread: ¥50/kg at the peak, ¥10/kg at the bottom'),
        say: 'When the new plants start, supply jumps and the spread falls from <b>¥50 to ¥10</b> per kg. At ¥20 of margin, many plants now lose money.', wait: 4200 },
      { line: csAt('# How each one wins', '- Commodity: scale, low cost, high uptime', '- Specialty: R&D, application support, customer approval'),
        say: 'Commodity players win on <b>scale, low cost and uptime</b>. Specialty players win on <b>R&D, application support</b> and getting approved by customers.', wait: 4200 },
      { line: csAt('# Key terms', '- Spread, cost curve, value-in-use, formulation'),
        say: 'The <b>cost curve</b> ranks plants from cheapest to dearest; <b>value-in-use</b> is what a product is worth to the user; a <b>formulation</b> is a blend of ingredients.', wait: 4200 },
      { say: '<b>Commodities win on cost; specialties win on performance.</b> Ask which one a client is before you talk about margins.', wait: 3400 }
    ], csPaint)
  });

  /* ======================= 3. Continuous vs Batch Plants ======================= */
  var cbL = [
    '# Continuous vs Batch Plants',
    'How the product moves decides how the plant runs',
    '',
    '# Continuous',
    '- Material flows in and out without stopping, 24 hours a day',
    '- Steady state: temperatures, pressures and flows stay constant',
    '- Stops only for a planned turnaround every few years',
    '',
    '# Batch',
    '- Charge a reactor, react, empty it, clean it, repeat',
    '- Charge 1 h, heat 1 h, react 5 h, cool 1 h, discharge 1 h',
    '- Full clean 3 h → one batch every 12 h',
    '- 168 h a week ÷ 12 h = 14 batches × 2 t = 28 t',
    '',
    '# Campaigns',
    '- Switching products needs a full clean; the same product only a 1 h rinse',
    '- Campaign of 4: 9 + 1 + 9 + 1 + 9 + 1 + 9 + 3 = 42 h',
    '- 168 ÷ 42 = 4 campaigns = 16 batches = 32 t a week',
    '',
    '# Key terms',
    '- Steady state, turnaround, cycle time, campaign'
  ];
  var cbAt = CHM.finder(cbL, 'chm-continuous-batch');
  var SEG = [['Charge', 1, 'blue'], ['Heat', 1, 'amber'], ['React', 5, 'red'], ['Cool', 1, 'blue'], ['Out', 1, 'green'], ['Clean', 3, 'gray']];
  var CORE_H = SEG.slice(0, 5).reduce(function (s, x) { return s + x[1]; }, 0);
  var CYCLE = CORE_H + SEG[5][1], WEEK = 168, BATCH_T = 2;
  var N_ALT = WEEK / CYCLE, CAMP_H = 4 * CORE_H + 3 * 1 + 3, N_CAMP = WEEK / CAMP_H * 4;
  if (CORE_H !== 9 || CYCLE !== 12 || N_ALT !== 14 || CAMP_H !== 42 || N_CAMP !== 16 || N_ALT * BATCH_T !== 28 || N_CAMP * BATCH_T !== 32) throw new Error('chm-continuous-batch: data drifted');
  var PXH = 34; /* px per hour in the batch bar */
  var cbHtml =
    card('chm1-cb-con', 20, 16, 300, 'Continuous plant',
      '<div class="chm1-flow"><span class="chip gray" id="chm1-cb-in">Feed</span><span class="chm1-pipe"></span>' +
      '<span class="chip blue" id="chm1-cb-rx">Reactor</span><span class="chm1-pipe"></span><span class="chip green" id="chm1-cb-out">Product</span></div>' +
      '<div class="chm1-trend hidden" id="chm1-cb-tr"><span>Temperature</span><i></i></div>' +
      '<div class="field hidden" id="chm1-cb-ta"><i>Planned stop</i><b>Every few years</b></div>', 'blue') +
    card('chm1-cb-bat', 340, 16, 440, 'One batch in reactor R-101',
      '<div class="chm1-gantt">' + SEG.map(function (s, k) {
        return '<i class="' + s[2] + '" id="chm1-cb-g' + k + '" style="width:' + (s[1] * PXH) + 'px"></i>';
      }).join('') + '</div><div class="chm1-leg">' + SEG.map(function (s, k) {
        return '<span id="chm1-cb-k' + k + '"><i class="' + s[2] + '"></i>' + s[0] + ' ' + s[1] + ' h</span>';
      }).join('') + '</div>' +
      '<div class="field"><i>Cycle time</i><b id="chm1-cb-ct"></b></div>', 'amber') +
    card('chm1-cb-wk', 20, 196, 760, 'One week = 168 h',
      '<div class="field"><i id="chm1-cb-l0">Change product every batch</i><span class="chm1-sqs" id="chm1-cb-q0">' +
      ids('chm1-cb-a', 16).map(function (id, k) { return '<i id="' + id + '" class="' + (k % 2 ? 'chm1-pb' : 'chm1-pa') + '"></i>'; }).join('') +
      '</span><b id="chm1-cb-r0"></b></div>' +
      '<div class="field hidden" id="chm1-cb-row1"><i>Campaigns of 4</i><span class="chm1-sqs">' +
      ids('chm1-cb-b', 16).map(function (id, k) { return '<i id="' + id + '" class="' + (Math.floor(k / 4) % 2 ? 'chm1-pb' : 'chm1-pa') + (k % 4 === 3 ? ' chm1-gap' : '') + '"></i>'; }).join('') +
      '</span><b id="chm1-cb-r1"></b></div>', 'gray') +
    card('chm1-cb-terms', 20, 320, 760, '', '<div class="chm-chips">' +
      '<span class="chip purple">Steady state</span><span class="chip purple">Turnaround</span><span class="chip purple">Cycle time</span><span class="chip purple">Campaign</span></div>', 'purple') +
    moral('chm1-cb-moral', 'Continuous plants hate stopping; batch plants live by the clock');
  var cbAll = ['chm1-cb-con', 'chm1-cb-tr', 'chm1-cb-ta', 'chm1-cb-bat', 'chm1-cb-wk', 'chm1-cb-row1', 'chm1-cb-terms', 'chm1-cb-moral'];
  var cbPaint = function (a, k) {
    var on = ['chm1-cb-con'];
    if (k >= 2) on.push('chm1-cb-tr', 'chm1-cb-ta');
    if (k >= 3) on.push('chm1-cb-bat');
    if (k >= 5) on.push('chm1-cb-wk');
    if (k >= 7) on.push('chm1-cb-row1');
    if (k >= 8) on.push('chm1-cb-terms');
    if (k >= 9) on.push('chm1-cb-moral');
    vis(a, cbAll, on);
    SEG.forEach(function (s, j) { a[(j < 5 && k >= 3) || (j === 5 && k >= 4) ? 'rm' : 'add']('chm1-cb-g' + j + ' chm1-cb-k' + j, 'chm1-off'); });
    a.text('chm1-cb-ct', k >= 4 ? CYCLE + ' h' : CORE_H + ' h + ?');
    var n0 = k >= 5 ? N_ALT : 0;
    ids('chm1-cb-a', 16).forEach(function (id, j) { a[j < n0 ? 'rm' : 'add'](id, 'chm1-off'); a[k >= 6 ? 'add' : 'rm'](id, 'chm1-col'); });
    ids('chm1-cb-b', 16).forEach(function (id, j) { a[k >= 7 ? 'rm' : 'add'](id, 'chm1-off'); a.add(id, 'chm1-col'); });
    a.text('chm1-cb-r0', N_ALT + ' × ' + BATCH_T + ' t = ' + (N_ALT * BATCH_T) + ' t');
    a.text('chm1-cb-r1', N_CAMP + ' × ' + BATCH_T + ' t = ' + (N_CAMP * BATCH_T) + ' t');
    if (k === 1 && !a.instant) { a.send('chm1-cb-in', 'chm1-cb-rx', 'kg/h'); a.later(700, function () { a.send('chm1-cb-rx', 'chm1-cb-out', 'kg/h', 'ok'); }); }
    if (k === 7) a.flash('chm1-cb-r1');
  };
  S.push({
    level: 'core', id: 'chm-continuous-batch', title: 'Continuous vs Batch Plants', pillar: 'Operations', file: 'continuous-batch.md',
    tag: 'Continuous plants run <b>non-stop at steady state</b>; batch plants repeat a <b>cycle</b> and plan around cleaning.',
    code: cbL.join('\n'),
    html: cbHtml,
    steps: CHM.steps([
      { line: cbAt('# Continuous vs Batch Plants', 'How the product moves decides how the plant runs', '# Continuous'),
        say: 'How the product moves through the plant decides how the plant runs. First, a <b>continuous</b> plant.', wait: 3200 },
      { line: cbAt('- Material flows in and out without stopping, 24 hours a day'),
        say: 'Feed flows in and product flows out <b>without stopping</b>, 24 hours a day. Big commodity plants such as crackers work like this.' },
      { line: cbAt('- Steady state: temperatures, pressures and flows stay constant', '- Stops only for a planned turnaround every few years'),
        say: 'The goal is <b>steady state</b>: flat temperatures, pressures and flows. The plant stops only for a planned <b>turnaround</b> every few years.', wait: 4000 },
      { line: cbAt('# Batch', '- Charge a reactor, react, empty it, clean it, repeat', '- Charge 1 h, heat 1 h, react 5 h, cool 1 h, discharge 1 h'),
        say: 'A <b>batch</b> plant fills a reactor, runs the reaction, and empties it. Here the steps take <b>9 hours</b>, and only 5 of them are the reaction itself.', wait: 4200 },
      { line: cbAt('- Full clean 3 h → one batch every 12 h'),
        say: 'Then the reactor must be <b>cleaned</b> for 3 hours, so the <b>cycle time</b> is 12 hours per batch.' },
      { line: cbAt('- 168 h a week ÷ 12 h = 14 batches × 2 t = 28 t'),
        say: 'A week has 168 hours: <b>14 batches</b> of 2 t each, or <b>28 t</b> of product.' },
      { line: cbAt('# Campaigns', '- Switching products needs a full clean; the same product only a 1 h rinse'),
        say: 'Specialty plants make many products in one reactor. A <b>full clean</b> is needed only when the product changes; the same product needs just a 1 h rinse.', wait: 4200 },
      { line: cbAt('- Campaign of 4: 9 + 1 + 9 + 1 + 9 + 1 + 9 + 3 = 42 h', '- 168 ÷ 42 = 4 campaigns = 16 batches = 32 t a week'),
        say: 'Run a <b>campaign</b> of 4 batches of one product, then clean. Same reactor, same week: <b>16 batches and 32 t</b>, 14% more.', wait: 4400 },
      { line: cbAt('# Key terms', '- Steady state, turnaround, cycle time, campaign'),
        say: 'The trade-off: longer campaigns mean more output but more stock of each product. Planners balance the two every week.', wait: 3800 },
      { say: '<b>Continuous plants hate stopping; batch plants live by the clock.</b> Their data, systems and KPIs differ for the same reason.', wait: 3400 }
    ], cbPaint)
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chm-value-chain': {
      facts: [
        ['Feedstock', 'The raw material a plant converts: naphtha, ethane, natural gas, salt, minerals'],
        ['Cracker', 'A furnace plant that breaks hydrocarbons into ethylene, propylene and other base chemicals'],
        ['Base chemicals', 'High-volume building blocks such as ethylene, propylene, benzene and chlorine'],
        ['Downstream', 'Closer to the end customer; upstream is closer to the raw material'],
        ['Complex', 'A site where many plants share pipelines, utilities and by-products']
      ],
      pitfalls: [
        'Treating “the chemical industry” as one business: a cracker and a coatings maker have different customers, costs and risks.',
        'Looking at one plant alone: on an integrated site, stopping one unit can starve or flood its neighbours.',
        'Comparing price per kilogram across the chain without asking how much know-how and service each step adds.'
      ],
      uses: [
        'Mapping where a client sits on the chain before proposing a system or a use case.',
        'Explaining why a feedstock price change hits a commodity maker in weeks but a specialty maker much later.'
      ],
      interview: [
        { q: 'Why do chemical plants cluster on integrated sites?', a: 'Pipelines move base chemicals cheaply and safely, utilities such as steam are shared, and one plant’s by-product is another’s feedstock, so the site is cheaper than separate plants.' },
        { q: 'What does “downstream” mean in chemicals?', a: 'Further along the chain toward the end customer, for example from ethylene to polyethylene to a packaging film.' }
      ]
    },
    'chm-commodity-specialty': {
      facts: [
        ['Spread', 'Product price minus feedstock cost per unit; the main profit driver of a commodity'],
        ['Cost curve', 'All plants ranked by cash cost; the marginal plant sets the price floor'],
        ['Value-in-use', 'What a product is worth to the customer’s process, not what it costs to make'],
        ['Formulation', 'A blend of ingredients designed to perform a job, such as a paint or adhesive'],
        ['Customer approval', 'Tests a customer runs before allowing a new material into its product']
      ],
      pitfalls: [
        'Judging a commodity business by one good year: spreads are cyclical and new capacity can halve them.',
        'Pricing a specialty on cost plus a mark-up and leaving the value it creates on the table.',
        'Forgetting that specialty margins pay for R&D and technical service people, which are real costs.'
      ],
      uses: [
        'Choosing KPIs: cost per tonne and uptime for a commodity unit; new-product sales and win rate for a specialty unit.',
        'Sizing an AI use case: a 1% yield gain matters most where volume is huge and margin is thin.'
      ],
      interview: [
        { q: 'A commodity plant has a 10% margin and the spread halves. What happens?', a: 'The margin can turn negative because conversion costs stay while the spread shrinks; the plant must cut cost, run at a better point on the cost curve or slow down.' },
        { q: 'Why can a specialty charge ten times more per kg?', a: 'It is priced on the performance it delivers and is protected by know-how, application support and customer approval, so it is hard to replace.' }
      ]
    },
    'chm-continuous-batch': {
      facts: [
        ['Steady state', 'Process values held constant over time; the normal goal of a continuous plant'],
        ['Turnaround', 'A planned full shutdown for inspection and maintenance, typically every few years'],
        ['Cycle time', 'Time from the start of one batch to the start of the next, including cleaning'],
        ['Campaign', 'Several batches of the same product in a row, to reduce full cleans'],
        ['Changeover', 'The work to switch equipment from one product to another']
      ],
      pitfalls: [
        'Counting only reaction time as capacity: charging, heating, cooling and cleaning often take longer.',
        'Making campaigns so long that stock of each product piles up and other orders wait.',
        'Restarting a continuous plant often: start-ups and shutdowns make off-spec product and raise safety risk.'
      ],
      uses: [
        'Finding hidden capacity in a batch plant by shortening cleaning or heating steps.',
        'Planning a turnaround so the whole site and its customers know the dates months ahead.'
      ],
      interview: [
        { q: 'A batch takes 9 h plus 3 h of cleaning. How many batches fit in a week?', a: '168 ÷ 12 = 14 batches. With campaigns of 4 and a 1 h rinse between batches of the same product, 16 batches fit.' },
        { q: 'Why do continuous plants avoid stopping?', a: 'Start-ups and shutdowns make off-spec product, stress the equipment and are the riskiest times for safety, and lost hours cannot be made up.' }
      ]
    }
  });
})();
