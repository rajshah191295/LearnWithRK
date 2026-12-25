/* Environment & ESG Reporting track: Intermediate (level 'mid'). The core process of a carbon inventory
 * (scopes 1, 2 and 3), the calculation itself (activity data x emission factor), a sample ESG data
 * architecture, and KPIs with base years and targets.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: each note line has a fixed key, and steps find
 * their lines by key (N.at('key')), so the Japanese text never breaks the lookup.
 * Every step paints its full end state (lesson() shows exactly the items whose [from, to] step range covers
 * the step, then the step's run() sets every changing value). Every number on stage comes from the fixed
 * data at the top of each lesson, and a check throws if it drifts. Every class and id starts with sesg-
 * (CSS: core.css for shared classes, intermediate.css for this level).
 * Emission factors here are rounded, illustrative values for teaching; real work uses an official,
 * dated factor source. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var TONES = 'gray blue green red amber purple';
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        return [].slice.call(arguments).map(function (k) {
          var j = keys.indexOf(k);
          if (j < 0) throw new Error(name + ': no note line ' + k);
          return j;
        });
      }
    };
  };
  var lesson = function (o) {
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {}, E = o.each;
    o.steps = o.steps.map(function (s, k) {
      return {
        line: s.line, say: s.say, wait: s.wait || 3600,
        run: function (a) {
          var on = [], off = [];
          ids.forEach(function (id) {
            var r = V[id], f = r.length ? r[0] : r, t = r.length > 1 ? r[1] : 99;
            (k >= f && k <= t ? on : off).push(id);
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          Object.keys(W).forEach(function (id) { if (k >= W[id]) a.add(id, 'drawn'); else a.rm(id, 'drawn'); });
          if (E) E(a, k);
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires; delete o.each;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card sesg-c ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var row = function (id, label, val, cls) { return '<div class="sesg-row ' + (cls || '') + '" id="' + id + '"><span>' + label + '</span><b id="' + id + 'v">' + val + '</b></div>'; };
  var chip = function (t, text) { return '<span class="chip ' + t + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var hl = function (a, id, on, cls) { a.rm(id, 'sesg-hl sesg-ok sesg-bad'); if (on) a.add(id, cls || 'sesg-hl'); };
  var tco2 = function (n) { return fmt(n) + ' t'; };
  var S = [];

  /* ======================= 1. Scopes 1, 2 and 3 ======================= */
  var N1 = notes('esg-ghg-scopes', [
    ['h', '# Scopes 1, 2 and 3'],
    ['u', 'Unit: t CO2e (tonnes of CO2 equivalent)'],
    ['', ''],
    ['hi', '# Inside the gate'],
    ['s1', '- Scope 1: direct, from fuel we burn'],
    ['s2', '- Scope 2: electricity and heat we buy'],
    ['loc', '- Location-based: grid average factor'],
    ['mkt', '- Market-based: what our contracts say'],
    ['', ''],
    ['ho', '# Outside the gate: Scope 3'],
    ['up', '- Upstream: what we buy and how it travels'],
    ['dn', '- Downstream: what happens to what we sell'],
    ['cat', '- 15 categories in the GHG Protocol'],
    ['', ''],
    ['hw', '# Why it matters'],
    ['big', '- Scope 3 is usually the biggest part'],
    ['rule', '- IFRS S2 and SSBJ ask for all three scopes'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Count all three scopes; most sits outside the gate']
  ]);
  var S1 = [['Gas: ovens and boilers', 8700], ['Own delivery trucks', 1800]];
  var S2 = { loc: 18000, mkt: 13500 };
  var S3U = [['Ingredients and packaging', 110000], ['Contract transport', 12000], ['Fuel and energy upstream', 4000], ['Travel and commuting', 2000]];
  var S3D = [['End of life of packaging sold', 8000]];
  var sum = function (l) { return l.reduce(function (t, r) { return t + r[1]; }, 0); };
  var T1 = sum(S1), T3 = sum(S3U) + sum(S3D), TOT = T1 + S2.mkt + T3, P3 = T3 / TOT * 100;
  if (T1 !== 10500 || T3 !== 136000 || TOT !== 160000 || P3 !== 85) throw new Error('esg-ghg-scopes: data drifted');
  var BARW = 756;
  var segW = function (v) { return Math.round(v / TOT * BARW) + 'px'; };
  var rows = function (pre, l) { return l.map(function (r, j) { return row(pre + j, r[0], tco2(r[1])); }).join(''); };
  S.push(lesson({
    level: 'mid', id: 'esg-ghg-scopes', title: 'Scopes 1, 2 and 3: The Carbon Inventory', pillar: 'Process', file: 'ghg-scopes.md',
    tag: 'The GHG Protocol sorts a company’s emissions into <b>three scopes</b>. Most of them sit outside its own gate.',
    code: N1.code,
    html:
      card('sesg-m1-up', 10, 10, 250, 'gray', '<div class="hd">Upstream</div><div class="sesg-xs">farms · packaging makers · hauliers</div>') +
      card('sesg-m1-co', 275, 10, 250, 'amber', '<div class="hd">Hoshizora: own operations</div><div class="sesg-xs">6 plants · trucks · offices</div>') +
      card('sesg-m1-dn', 540, 10, 250, 'gray', '<div class="hd">Downstream</div><div class="sesg-xs">shops · consumers · waste</div>') +
      card('sesg-m1-s1', 275, 84, 250, 'red', '<div class="hd">Scope 1 · direct</div>' + rows('sesg-m1-a', S1)) +
      card('sesg-m1-s2', 275, 194, 250, 'blue', '<div class="hd">Scope 2 · energy bought</div>' +
        row('sesg-m1-l', 'Location-based', tco2(S2.loc)) + row('sesg-m1-m', 'Market-based', tco2(S2.mkt))) +
      card('sesg-m1-s3u', 10, 84, 250, 'purple', '<div class="hd">Scope 3 · upstream</div>' + rows('sesg-m1-u', S3U)) +
      card('sesg-m1-s3d', 540, 84, 250, 'purple', '<div class="hd">Scope 3 · downstream</div>' + rows('sesg-m1-d', S3D)) +
      card('sesg-m1-cat', 540, 198, 250, 'gray', '<div class="hd">GHG Protocol</div><div class="sesg-sm"><b>15</b> Scope 3 categories: 8 upstream, 7 downstream.</div>' +
        '<div class="sesg-xs">IFRS S2 and SSBJ ask for Scope 1, 2 and 3.</div>') +
      card('sesg-m1-bar', 10, 314, 780, 'gray', '<div class="sesg-stk"><i id="sesg-m1-g1" class="sesg-seg red"></i><i id="sesg-m1-g2" class="sesg-seg blue"></i>' +
        '<i id="sesg-m1-g3" class="sesg-seg purple"></i></div><div class="sesg-legend"><span class="red"><i></i>Scope 1 <b>' + tco2(T1) + '</b></span>' +
        '<span class="blue"><i></i>Scope 2 <b>' + tco2(S2.mkt) + '</b></span><span class="purple"><i></i>Scope 3 <b>' + tco2(T3) + ' (' + P3 + '%)</b></span>' +
        '<span>Total <b>' + tco2(TOT) + '</b></span></div>') +
      moral('sesg-m1-moral', 'Count all three scopes; most sits outside the gate'),
    vis: { 'sesg-m1-up': 0, 'sesg-m1-co': 0, 'sesg-m1-dn': 0, 'sesg-m1-s1': 1, 'sesg-m1-s2': 2, 'sesg-m1-s3u': 4, 'sesg-m1-s3d': 5,
      'sesg-m1-bar': 6, 'sesg-m1-cat': 7, 'sesg-m1-moral': 8 },
    each: function (a, k) {
      hl(a, 'sesg-m1-l', k === 3); hl(a, 'sesg-m1-m', k === 2 || k === 3, 'sesg-ok');
      hl(a, 'sesg-m1-u0', k === 4 || k === 6);
      a.css('sesg-m1-g1', 'width', k >= 6 ? segW(T1) : '0px');
      a.css('sesg-m1-g2', 'width', k >= 6 ? segW(S2.mkt) : '0px');
      a.css('sesg-m1-g3', 'width', k >= 6 ? segW(T3) : '0px');
    },
    steps: [
      { line: N1.at('h', 'u'), say: 'Hoshizora’s carbon inventory follows the <b>GHG Protocol</b>. Every gas is converted to <b>tonnes of CO2 equivalent</b> (t CO2e), so they add up.' },
      { line: N1.at('hi', 's1'), say: fill('<b>Scope 1</b> is direct: gas burned in ovens and boilers, diesel in its own trucks. Total: <b>{t}</b>.', { t: tco2(T1) }) },
      { line: N1.at('s2'), say: fill('<b>Scope 2</b> is the electricity and heat it buys. The power plant is elsewhere, but Hoshizora caused the demand: <b>{m}</b>.', { m: tco2(S2.mkt) }) },
      { line: N1.at('loc', 'mkt'), say: fill('Scope 2 has two numbers. <b>Location-based</b> uses the grid average: {l}. <b>Market-based</b> uses its contracts, incl. renewable power: {m}.', { l: tco2(S2.loc), m: tco2(S2.mkt) }), wait: 4400 },
      { line: N1.at('ho', 'up'), say: fill('<b>Scope 3 upstream</b>: everything it buys. Growing the wheat, oil and potatoes and making the film bags alone is <b>{p}</b>.', { p: tco2(S3U[0][1]) }), wait: 4000 },
      { line: N1.at('dn'), say: '<b>Downstream</b>: what happens after the sale. Here, mainly the packaging that ends up burned or in landfill.' },
      { line: N1.at('hw', 'big'), say: fill('Add it up: <b>{t}</b>, and Scope 3 is <b>{p}%</b> of it. That is typical: for most companies the value chain dwarfs their own sites.', { t: tco2(TOT), p: P3 }), wait: 4400 },
      { line: N1.at('cat', 'rule'), say: 'The GHG Protocol splits Scope 3 into <b>15 categories</b>. IFRS S2 and Japan’s SSBJ standards ask for all three scopes, with some relief in the first year.', wait: 4200 },
      { line: N1.at('hk', 'k'), say: 'Count <b>all three scopes</b>. A target that ignores Scope 3 ignores most of the footprint.' }
    ]
  }));

  /* ======================= 2. Activity data x emission factor ======================= */
  var N2 = notes('esg-carbon-calc', [
    ['h', '# Activity Data × Emission Factor'],
    ['ex', 'Example: Hoshizora Plant 3, FY2025'],
    ['', ''],
    ['hf', '# The formula'],
    ['f', '- Emissions = activity data × emission factor'],
    ['src', '- Activity data: invoices, meters, fuel cards'],
    ['fac', '- Factor: from a named, dated source'],
    ['', ''],
    ['hc', '# Plant 3'],
    ['gas', '- City gas: m³ × kg CO2e per m³'],
    ['dsl', '- Diesel: litres × kg CO2e per litre'],
    ['ele', '- Electricity: kWh × kg CO2e per kWh'],
    ['tot', '- Sum, then divide by output for intensity'],
    ['', ''],
    ['ht', '# Traps'],
    ['unit', '- Units: kWh vs MWh is a 1,000× error'],
    ['trail', '- Keep source, factor version and approver'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Same formula everywhere; units and sources decide quality']
  ]);
  /* [label, activity, unit, factor kg CO2e per unit, factor unit] */
  var G = [['City gas', 1200000, 'm³', 2.2, 'kg/m³'], ['Diesel', 300000, 'L', 2.6, 'kg/L'], ['Electricity', 20000000, 'kWh', 0.45, 'kg/kWh']];
  var tOf = function (g) { return Math.round(g[1] * g[3] / 1000); };
  var GT = G.map(tOf), GTOT = GT[0] + GT[1] + GT[2], OUT = 54000, INT = GTOT / OUT;
  var WRONG = Math.round(20000 * G[2][3] / 1000); /* 20,000 MWh typed into a kWh field */
  if (GT.join() !== '2640,780,9000' || GTOT !== 12420 || INT !== 0.23 || WRONG !== 9) throw new Error('esg-carbon-calc: data drifted');
  var calc = function (id, g, t) {
    return '<div class="sesg-calc" id="' + id + '"><span>' + g[0] + '</span><i>' + fmt(g[1]) + ' ' + g[2] + ' × ' + g[3] + ' ' + g[4] + '</i><b>' + tco2(t) + '</b></div>';
  };
  S.push(lesson({
    level: 'mid', id: 'esg-carbon-calc', title: 'Activity Data × Emission Factor', pillar: 'Data', file: 'carbon-calc.md',
    tag: 'Almost every carbon number is one multiplication: <b>how much you used</b> times <b>how much CO2e each unit emits</b>.',
    code: N2.code,
    html:
      box('sesg-m2-f', 10, 12, 780, '<div class="sesg-formula">' + chip('blue', 'Activity data') + '<span class="sesg-op">×</span>' + chip('amber', 'Emission factor') +
        '<span class="sesg-op">=</span>' + chip('green', 'Emissions (t CO2e)') + '</div>') +
      card('sesg-m2-calc', 10, 64, 480, 'green', '<div class="hd">Plant 3 · FY2025</div>' +
        G.map(function (g, j) { return calc('sesg-m2-c' + j, g, GT[j]); }).join('') +
        row('sesg-m2-t', '<b>Total</b>', tco2(GTOT)) + row('sesg-m2-i', 'Intensity per t of snacks (' + fmt(OUT) + ' t made)', INT + ' t')) +
      card('sesg-m2-src', 510, 64, 280, 'blue', '<div class="hd">Activity data from</div>' +
        row('sesg-m2-s0', 'City gas', 'utility invoices') + row('sesg-m2-s1', 'Diesel', 'fuel cards') + row('sesg-m2-s2', 'Electricity', 'meters, bills')) +
      card('sesg-m2-fac', 510, 200, 280, 'amber', '<div class="hd">Factor library</div>' +
        row('sesg-m2-f0', 'Source', 'named publisher') + row('sesg-m2-f1', 'Year / version', 'FY2025 · v3')) +
      card('sesg-m2-unit', 10, 262, 480, 'red', '<div class="hd">Unit trap</div>' +
        '<div class="sesg-calc sesg-bad"><span>Electricity</span><i>' + fmt(20000) + ' kWh × ' + G[2][3] + ' kg/kWh</i><b>' + tco2(WRONG) + '</b></div>' +
        '<div class="sesg-xs">The meter said 20,000 <b>MWh</b>. Typed into a kWh field, the result is 1,000× too small.</div>') +
      card('sesg-m2-trail', 510, 312, 280, 'purple', '<div class="hd">Audit trail</div><div class="sesg-sm">source file · factor version · who changed what, when</div>') +
      moral('sesg-m2-moral', 'Same formula everywhere; units and sources decide quality'),
    vis: { 'sesg-m2-f': 0, 'sesg-m2-src': 1, 'sesg-m2-fac': 2, 'sesg-m2-calc': 3, 'sesg-m2-c0': 3, 'sesg-m2-c1': 4, 'sesg-m2-c2': 5,
      'sesg-m2-t': 6, 'sesg-m2-i': 6, 'sesg-m2-unit': 7, 'sesg-m2-trail': 8, 'sesg-m2-moral': 9 },
    each: function (a, k) {
      hl(a, 'sesg-m2-c0', k === 3); hl(a, 'sesg-m2-c1', k === 4); hl(a, 'sesg-m2-c2', k === 5 || k === 7);
      hl(a, 'sesg-m2-i', k === 6, 'sesg-ok');
    },
    steps: [
      { line: N2.at('h', 'ex', 'hf', 'f'), say: 'Almost every carbon number is one multiplication: <b>activity data</b> (how much you used) times an <b>emission factor</b> (CO2e per unit).' },
      { line: N2.at('src'), say: '<b>Activity data</b> comes from evidence you can show an assurer: gas invoices, fuel-card statements, electricity meters and bills.' },
      { line: N2.at('fac'), say: '<b>Emission factors</b> come from a named, dated source, such as a government list or the power supplier. Keep them in one versioned library.' },
      { line: N2.at('hc', 'gas'), say: fill('Plant 3 burned {a} m³ of city gas. At {f} kg CO2e per m³ that is <b>{t}</b>.', { a: fmt(G[0][1]), f: G[0][3], t: tco2(GT[0]) }) },
      { line: N2.at('dsl'), say: fill('Its forklifts and yard trucks used {a} litres of diesel: × {f} kg per litre = <b>{t}</b>.', { a: fmt(G[1][1]), f: G[1][3], t: tco2(GT[1]) }) },
      { line: N2.at('ele'), say: fill('Electricity: {a} kWh × {f} kg per kWh = <b>{t}</b>, the biggest line. Kilograms ÷ 1,000 gives tonnes.', { a: fmt(G[2][1]), f: G[2][3], t: tco2(GT[2]) }) },
      { line: N2.at('tot'), say: fill('Total <b>{t}</b>. Divided by the {o} t of snacks made, the <b>intensity</b> is {i} t CO2e per tonne, a number you can compare year to year.', { t: tco2(GTOT), o: fmt(OUT), i: INT }), wait: 4400 },
      { line: N2.at('ht', 'unit'), say: fill('The classic error: the meter shows 20,000 <b>MWh</b>, someone types it into a kWh field, and {r} becomes <b>{w}</b>. Range checks catch this.', { r: tco2(GT[2]), w: tco2(WRONG) }), wait: 4400 },
      { line: N2.at('trail'), say: 'Keep an <b>audit trail</b>: the source file, the factor version and who changed what. An assurer will pick lines and ask for exactly that.' },
      { line: N2.at('hk', 'k'), say: 'The formula is the same everywhere. <b>Units and sources</b> decide whether the number can be trusted.' }
    ]
  }));

  /* ======================= 3. The ESG data platform ======================= */
  var N3 = notes('esg-data-platform', [
    ['h', '# A Sample ESG Data Architecture'],
    ['ex', 'Hoshizora, from source systems to reports'],
    ['', ''],
    ['hs', '# Sources'],
    ['src', '- ERP, meters and bills, HR, procurement, suppliers'],
    ['', ''],
    ['hi', '# Ingest and validate'],
    ['in', '- API or file upload, one template per source'],
    ['dq', '- Checks: complete, in range, right unit'],
    ['', ''],
    ['hp', '# Platform'],
    ['store', '- One store for activity data and results'],
    ['eng', '- Calculation engine + versioned factor library'],
    ['ctl', '- Approval workflow, audit trail, period lock'],
    ['', ''],
    ['ho', '# Outputs'],
    ['out', '- Annual report, ESG report, questionnaires, BI'],
    ['map', '- One data set, a mapping to each framework'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Treat ESG data like financial data: controlled']
  ]);
  var SRC = ['ERP / accounting', 'Meters and utility bills', 'HR system', 'Procurement / spend', 'Supplier portal'];
  var OUTS = ['Annual securities report', 'Sustainability report', 'Customer questionnaires', 'BI dashboard'];
  var DQ = { loaded: 1200, missing: 24, outliers: 6 };
  var DQ_OK = DQ.loaded - DQ.missing, DQ_PCT = DQ_OK / DQ.loaded * 100;
  if (SRC.length !== 5 || OUTS.length !== 4 || DQ_OK !== 1176 || DQ_PCT !== 98) throw new Error('esg-data-platform: data drifted');
  var srcY = function (j) { return 30 + j * 50; }, outY = function (j) { return 40 + j * 56; };
  var node = function (id, x, y, w, t, html) { return card(id, x, y, w, t, html); };
  var wires3 = SRC.map(function (s, j) { return wire('sesg-m3-ws' + j, 'M 180 ' + (srcY(j) + 20) + ' C 200 ' + (srcY(j) + 20) + ', 200 150, 218 150'); }).join('') +
    wire('sesg-m3-wi', 'M 372 150 L 398 150') + wire('sesg-m3-wc', 'M 495 166 L 495 220') +
    OUTS.map(function (s, j) { return wire('sesg-m3-wo' + j, 'M 592 150 C 610 150, 610 ' + (outY(j) + 20) + ', 628 ' + (outY(j) + 20)); }).join('');
  var wv = {}; SRC.forEach(function (s, j) { wv['sesg-m3-ws' + j] = 1; }); wv['sesg-m3-wi'] = 3; wv['sesg-m3-wc'] = 5;
  OUTS.forEach(function (s, j) { wv['sesg-m3-wo' + j] = 6; });
  var vis3 = { 'sesg-m3-cs': 0, 'sesg-m3-ci': 1, 'sesg-m3-cp': 3, 'sesg-m3-co': 6, 'sesg-m3-in': 1, 'sesg-m3-dq': [2, 2], 'sesg-m3-pl': 3,
    'sesg-m3-ctl': 5, 'sesg-m3-map': 7, 'sesg-m3-moral': 8 };
  SRC.forEach(function (s, j) { vis3['sesg-m3-s' + j] = 0; });
  OUTS.forEach(function (s, j) { vis3['sesg-m3-o' + j] = 6; });
  S.push(lesson({
    level: 'mid', id: 'esg-data-platform', title: 'A Sample ESG Data Architecture', pillar: 'Systems', file: 'data-architecture.md',
    tag: 'Where ESG numbers live: <b>sources, checks, a platform with controls</b>, and many reports fed from one data set.',
    code: N3.code,
    html:
      box('sesg-m3-cs', 10, 8, 170, 'Sources', 'sesg-col') + box('sesg-m3-ci', 218, 8, 154, 'Ingest', 'sesg-col') +
      box('sesg-m3-cp', 398, 8, 194, 'Platform', 'sesg-col') + box('sesg-m3-co', 628, 8, 162, 'Outputs', 'sesg-col') +
      SRC.map(function (s, j) { return box('sesg-m3-s' + j, 10, srcY(j), 170, s, 'card gray sesg-node'); }).join('') +
      node('sesg-m3-in', 218, 104, 154, 'blue', '<div class="hd">Ingest</div><div class="sesg-xs">API or file upload</div><div class="sesg-xs">template per source</div>') +
      node('sesg-m3-pl', 398, 30, 194, 'green', '<div class="hd">ESG data platform</div>' +
        row('sesg-m3-p0', 'Data store', 'one') + row('sesg-m3-p1', 'Calc engine', 'rules') + row('sesg-m3-p2', 'Factor library', 'v3')) +
      node('sesg-m3-ctl', 398, 222, 194, 'purple', '<div class="hd">Controls</div><div class="sesg-xs">approval workflow</div><div class="sesg-xs">audit trail</div><div class="sesg-xs">period lock after sign-off</div>') +
      OUTS.map(function (s, j) { return box('sesg-m3-o' + j, 628, outY(j), 162, s, 'card amber sesg-node'); }).join('') +
      card('sesg-m3-dq', 10, 290, 370, 'red', '<div class="hd">Data quality this month</div>' +
        row('sesg-m3-d0', 'Records loaded', fmt(DQ.loaded)) + row('sesg-m3-d1', 'Missing values', DQ.missing + ' (' + (100 - DQ_PCT) + '%)', 'sesg-bad') +
        row('sesg-m3-d2', 'Outliers sent back to owners', DQ.outliers, 'sesg-hl')) +
      box('sesg-m3-map', 10, 342, 780, chip('blue', 'ISSB / SSBJ') + chip('purple', 'ESRS') + chip('green', 'GRI') + chip('amber', 'CDP-style questionnaires') +
        '<span class="sesg-xs">one metric list, one mapping table</span>', 'sesg-chips') +
      svg(wires3) +
      moral('sesg-m3-moral', 'Treat ESG data like financial data: controlled'),
    vis: vis3,
    wires: wv,
    each: function (a, k) {
      hl(a, 'sesg-m3-p1', k === 4); hl(a, 'sesg-m3-p2', k === 4);
    },
    steps: [
      { line: N3.at('h', 'ex', 'hs', 'src'), say: 'Hoshizora’s ESG data starts in <b>five kinds of source</b>: the ERP, meters and utility bills, the HR system, procurement spend and a supplier portal.', wait: 4200 },
      { line: N3.at('hi', 'in'), say: '<b>Ingest</b>: data arrives by API or by file upload, one fixed template per source, so nobody invents a new spreadsheet each year.' },
      { line: N3.at('dq'), say: fill('Every load is <b>checked</b>: complete, in range, right unit. This month {m} of {l} values were missing and {o} outliers went back to their owners.', { m: DQ.missing, l: fmt(DQ.loaded), o: DQ.outliers }), wait: 4400 },
      { line: N3.at('hp', 'store'), say: 'The <b>platform</b> keeps activity data and results in one store, so every report reads the same numbers.' },
      { line: N3.at('eng'), say: 'A <b>calculation engine</b> applies the formulas, using a <b>versioned factor library</b>. Change a factor and you can see exactly which results move.' },
      { line: N3.at('ctl'), say: '<b>Controls</b> make it auditable: data owners approve, every change is logged, and the period is locked after sign-off.' },
      { line: N3.at('ho', 'out'), say: 'The same data feeds the <b>outputs</b>: the annual securities report, the sustainability report, customer questionnaires and a BI dashboard.' },
      { line: N3.at('map'), say: 'Keep <b>one metric list</b> and a mapping table to each framework. A new questionnaire is a new mapping, not a new data hunt.' },
      { line: N3.at('hk', 'k'), say: 'Treat ESG data like <b>financial data</b>: owned, checked, logged and locked. That is what makes it ready for assurance.' }
    ]
  }));

  /* ======================= 4. KPIs, base years and targets ======================= */
  var N4 = notes('esg-kpi-targets', [
    ['h', '# KPIs, Base Years and Targets'],
    ['ex', 'Hoshizora, Scope 1 + 2 (market-based)'],
    ['', ''],
    ['hb', '# Set the target'],
    ['base', '- Base year: FY2022, a normal year with good data'],
    ['tgt', '- Target: −42% by FY2030, absolute'],
    ['path', '- Straight-line path between them'],
    ['chk', '- Each year: actual vs path'],
    ['', ''],
    ['hm', '# More KPIs'],
    ['int', '- Intensity: per tonne made (can hide growth)'],
    ['re', '- Renewable share of electricity'],
    ['soc', '- Social: lost-time injury rate'],
    ['', ''],
    ['hr', '# Keep it fair'],
    ['rec', '- Recalculate the base year after big changes'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- A target needs a base, a path and a yearly check']
  ]);
  var BASE = 30000, CUT = 42, Y0 = 2022, Y1 = 2030, NOWY = 2025;
  var ACT = [[2022, 30000], [2023, 28600], [2024, 26100], [2025, 24000]];
  var TGT = BASE * (100 - CUT) / 100, STEP = (BASE - TGT) / (Y1 - Y0), PATH = BASE - STEP * (NOWY - Y0), AHEAD = PATH - ACT[3][1];
  var PROD = { base: 50000, now: 60000 }, INT0 = BASE / PROD.base, INT1 = ACT[3][1] / PROD.now;
  var MWH = { all: 40000, re: 10000 }, RE = MWH.re / MWH.all * 100;
  var LT = { inj: 3, hours: 2400000 }, LTIFR = LT.inj * 1000000 / LT.hours;
  if (TGT !== 17400 || STEP !== 1575 || PATH !== 25275 || AHEAD !== 1275 || INT0 !== 0.6 || INT1 !== 0.4 || RE !== 25 || LTIFR !== 1.25 ||
      ACT[3][1] !== 10500 + 13500) throw new Error('esg-kpi-targets: data drifted');
  var CX = function (y) { return 56 + (y - Y0) * 46; }, CY = function (v) { return 220 - v / 32000 * 196; };
  var gridY = [0, 10000, 20000, 30000].map(function (v) {
    return '<line class="sesg-grid" x1="' + CX(Y0) + '" y1="' + CY(v) + '" x2="' + CX(Y1) + '" y2="' + CY(v) + '"/>' +
      '<text class="sesg-tick" x="' + (CX(Y0) - 8) + '" y="' + (CY(v) + 4) + '" text-anchor="end">' + (v / 1000) + 'k</text>';
  }).join('');
  var ticksX = [2022, 2024, 2026, 2028, 2030].map(function (y) { return '<text class="sesg-tick" x="' + CX(y) + '" y="240" text-anchor="middle">FY' + y + '</text>'; }).join('');
  var actPts = ACT.map(function (p) { return CX(p[0]) + ',' + CY(p[1]); }).join(' ');
  S.push(lesson({
    level: 'mid', id: 'esg-kpi-targets', title: 'KPIs, Base Years and Targets', pillar: 'KPIs', file: 'kpis-targets.md',
    tag: 'A target is only useful with a <b>base year, a path and a yearly check</b>, plus KPIs that cannot hide growth.',
    code: N4.code,
    html:
      card('sesg-m4-ch', 10, 10, 470, 'gray', '<div class="hd">Scope 1 + 2, t CO2e</div>' +
        '<svg class="sesg-svg" width="444" height="250" viewBox="0 0 444 250" aria-hidden="true">' + gridY + ticksX +
        '<line class="sesg-axis" x1="' + CX(Y0) + '" y1="' + CY(0) + '" x2="' + CX(Y1) + '" y2="' + CY(0) + '"/>' +
        '<line id="sesg-m4-path" class="sesg-path hidden" x1="' + CX(Y0) + '" y1="' + CY(BASE) + '" x2="' + CX(Y1) + '" y2="' + CY(TGT) + '"/>' +
        '<polyline class="sesg-act" points="' + actPts + '"/>' +
        ACT.map(function (p, j) { return '<circle id="sesg-m4-p' + j + '" class="sesg-pt" r="5" cx="' + CX(p[0]) + '" cy="' + CY(p[1]) + '"/>'; }).join('') +
        '<circle id="sesg-m4-pt" class="sesg-pt sesg-tg hidden" r="6" cx="' + CX(Y1) + '" cy="' + CY(TGT) + '"/>' +
        '<circle id="sesg-m4-pp" class="sesg-pt sesg-tg hidden" r="4" cx="' + CX(NOWY) + '" cy="' + CY(PATH) + '"/>' +
        '</svg>') +
      card('sesg-m4-tg', 500, 10, 290, 'amber', '<div class="hd">Target check</div>' +
        row('sesg-m4-r0', 'Base FY2022', tco2(BASE)) + row('sesg-m4-r1', 'Target FY2030 (−' + CUT + '%)', tco2(TGT)) +
        row('sesg-m4-r2', 'Path for FY2025', tco2(PATH)) + row('sesg-m4-r3', 'Actual FY2025', tco2(ACT[3][1]))) +
      card('sesg-m4-in', 500, 168, 290, 'blue', '<div class="hd">Intensity, t per t made</div>' +
        row('sesg-m4-i0', 'FY2022 (' + fmt(PROD.base) + ' t made)', INT0.toFixed(2)) + row('sesg-m4-i1', 'FY2025 (' + fmt(PROD.now) + ' t made)', INT1.toFixed(2))) +
      card('sesg-m4-ko', 500, 272, 290, 'green', '<div class="hd">Two more KPIs</div>' +
        row('sesg-m4-k0', 'Renewable electricity', RE + '%') + row('sesg-m4-k1', 'Lost-time injuries per 1M hours', LTIFR)) +
      box('sesg-m4-rec', 10, 318, 470, '<span class="sesg-xs">Recalculate the base year when:</span> ' + chip('purple', 'buy or sell a plant') +
        chip('purple', 'method change') + chip('purple', 'big error found') + '<span class="sesg-xs">e.g. if the effect is over 5%</span>', 'sesg-chips') +
      moral('sesg-m4-moral', 'A target needs a base, a path and a yearly check'),
    vis: { 'sesg-m4-ch': 0, 'sesg-m4-tg': 1, 'sesg-m4-r0': 1, 'sesg-m4-r1': 2, 'sesg-m4-pt': 2, 'sesg-m4-path': 3, 'sesg-m4-r2': 3, 'sesg-m4-pp': 3,
      'sesg-m4-r3': 4, 'sesg-m4-in': 5, 'sesg-m4-ko': 6, 'sesg-m4-k0': 6, 'sesg-m4-k1': 7, 'sesg-m4-rec': 8, 'sesg-m4-moral': 9 },
    each: function (a, k) {
      a.rm('sesg-m4-p0 sesg-m4-p3', 'sesg-on');
      if (k === 1) a.add('sesg-m4-p0', 'sesg-on');
      if (k === 4) a.add('sesg-m4-p3', 'sesg-on');
      hl(a, 'sesg-m4-r0', k === 1); hl(a, 'sesg-m4-r1', k === 2); hl(a, 'sesg-m4-r2', k === 3); hl(a, 'sesg-m4-r3', k >= 4, 'sesg-ok');
      a.text('sesg-m4-r3v', k >= 4 ? tco2(ACT[3][1]) + ' ✓' : tco2(ACT[3][1]));
      hl(a, 'sesg-m4-i1', k === 5, 'sesg-ok');
    },
    steps: [
      { line: N4.at('h', 'ex'), say: 'Hoshizora’s Scope 1 + 2 emissions over four years. A <b>KPI</b> is a metric someone uses to make a decision, so it needs a goal to compare with.' },
      { line: N4.at('hb', 'base'), say: fill('First a <b>base year</b>: FY2022, {b}. Pick a normal year with reliable data, not a year when a plant was shut.', { b: tco2(BASE) }) },
      { line: N4.at('tgt'), say: fill('The <b>target</b>: cut {c}% by FY2030, in absolute tonnes. That means <b>{t}</b>.', { c: CUT, t: tco2(TGT) }) },
      { line: N4.at('path'), say: fill('Draw a <b>straight-line path</b>: {s} fewer tonnes each year. On that path FY2025 should be at most {p}.', { s: fmt(STEP), p: tco2(PATH) }) },
      { line: N4.at('chk'), say: fill('FY2025 came in at <b>{a}</b>: {d} better than the path. The yearly check turns a slogan into a managed number.', { a: tco2(ACT[3][1]), d: tco2(AHEAD) }), wait: 4000 },
      { line: N4.at('hm', 'int'), say: fill('<b>Intensity</b> fell from {i0} to {i1} t per tonne made. Good, but intensity can fall while absolute emissions rise if the business grows. Report both.', { i0: INT0.toFixed(2), i1: INT1.toFixed(2) }), wait: 4400 },
      { line: N4.at('re'), say: fill('A driver KPI: <b>{r}%</b> of electricity is renewable ({a} of {b} MWh). It explains why market-based Scope 2 is lower.', { r: RE, a: fmt(MWH.re), b: fmt(MWH.all) }) },
      { line: N4.at('soc'), say: fill('ESG is not only carbon. A social KPI: {n} lost-time injuries in {h} hours worked = <b>{r}</b> per million hours.', { n: LT.inj, h: fmt(LT.hours), r: LTIFR }), wait: 4000 },
      { line: N4.at('hr', 'rec'), say: 'Keep it fair: if Hoshizora buys a plant or changes a method, it <b>recalculates the base year</b> under a written policy, e.g. when the effect passes 5%.', wait: 4200 },
      { line: N4.at('hk', 'k'), say: 'A target needs a <b>base, a path and a yearly check</b>, and KPIs that show both absolute and intensity numbers.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'esg-ghg-scopes': {
      facts: [
        ['GHG Protocol', 'The most widely used accounting standard for greenhouse gas inventories; defines Scopes 1, 2 and 3'],
        ['t CO2e', 'Tonnes of CO2 equivalent: other gases (methane, nitrous oxide …) converted by their warming potential'],
        ['Scope 1', 'Direct emissions from sources the company owns or controls, e.g. boilers and its own vehicles'],
        ['Scope 2', 'Indirect emissions from purchased electricity, steam, heat and cooling'],
        ['Location vs market-based', 'Scope 2 with grid-average factors vs with factors from the company’s own contracts and certificates'],
        ['Scope 3', 'All other indirect emissions in the value chain, in 15 categories (8 upstream, 7 downstream)']
      ],
      pitfalls: [
        'Reporting only Scope 1 and 2 and calling it the company’s footprint.',
        'Showing only the market-based Scope 2 number; the GHG Protocol asks for both.',
        'Counting the same emissions twice inside the group, e.g. own trucks in Scope 1 and again in Scope 3 transport.'
      ],
      uses: [
        'Setting the boundary and categories for a first carbon inventory.',
        'Answering customer questions about the company’s share of their Scope 3.',
        'Deciding where reduction effort pays most: often purchased goods, not the office lights.'
      ],
      interview: [
        { q: 'Why does Scope 2 have two numbers?', a: 'Location-based uses the average emission factor of the grid where the power is used. Market-based uses the factors of the contracts the company chose, such as renewable power or certificates. Showing both lets readers see the effect of purchasing choices.' },
        { q: 'One company’s Scope 1 is another’s Scope 3. Is that a problem?', a: 'No, it is by design. Scope 3 is about influence across the value chain. Inside one company’s inventory, though, the same tonne must not be counted twice.' }
      ]
    },
    'esg-carbon-calc': {
      facts: [
        ['Activity data', 'A measured quantity of an activity: m³ of gas, litres of fuel, kWh, tonnes bought, km travelled'],
        ['Emission factor', 'CO2e emitted per unit of activity, from a named and dated source'],
        ['Intensity', 'Emissions divided by a measure of output, such as tonnes produced or sales'],
        ['Spend-based method', 'Money spent × a factor per yen or dollar; quick for Scope 3 but rough'],
        ['Audit trail', 'A record that links each number to its source, factor version and approver']
      ],
      pitfalls: [
        'Mixing units (kWh and MWh, litres and m³) without a conversion check.',
        'Updating emission factors silently, so last year’s and this year’s numbers are not comparable.',
        'Keeping the calculation in one person’s spreadsheet with no record of sources.'
      ],
      uses: [
        'Building the calculation rules of an ESG data platform.',
        'Explaining a year-on-year change: did activity move, or the factor?',
        'Preparing evidence packs for limited assurance.'
      ],
      interview: [
        { q: 'Emissions went down 10%. How do you explain it?', a: 'Split the change into activity (we used less energy or made less) and factor (the grid got cleaner, or we bought renewable power). Only the first part is the company’s own efficiency.' },
        { q: 'How would you catch unit errors automatically?', a: 'Fix the unit per field in the template, compare each value with the same site’s previous months and last year, and flag anything outside a range for the data owner to confirm.' }
      ]
    },
    'esg-data-platform': {
      facts: [
        ['ESG data platform', 'Software that collects activity data, applies factors, runs workflows and produces disclosures'],
        ['Data owner', 'The person accountable for a source number, who approves it before it is used'],
        ['Period lock', 'After sign-off, data for a period can no longer change without a logged reopening'],
        ['Mapping table', 'Links each internal metric to the disclosure codes of each framework or questionnaire'],
        ['Data quality checks', 'Automated tests for completeness, ranges, units and duplicates at load time']
      ],
      pitfalls: [
        'Buying a platform before deciding the metric list, owners and boundary.',
        'Letting users overwrite values with no log, which assurance cannot accept.',
        'Building one pipeline per report instead of one data set with mappings.'
      ],
      uses: [
        'Designing the target architecture in a reporting-readiness project.',
        'Choosing between a vendor platform and the company’s existing data warehouse.',
        'Setting up controls that an assurance provider can test.'
      ],
      interview: [
        { q: 'Spreadsheet or platform for ESG data?', a: 'Spreadsheets can work for a first year if they have owners, version control and review. As scope, sites and assurance grow, a platform with workflow, audit trail and period locks pays off.' },
        { q: 'What controls would an assurer expect?', a: 'Named data owners with approval, documented calculation methods, versioned factors, logged changes, reconciliations to source evidence, and a lock after sign-off.' }
      ]
    },
    'esg-kpi-targets': {
      facts: [
        ['Base year', 'The year a target is measured against; should have reliable, representative data'],
        ['Absolute target', 'A cut in total tonnes, e.g. −42% by 2030; what the climate actually responds to'],
        ['Intensity target', 'A cut per unit of output; can be met while total emissions grow'],
        ['Base-year recalculation', 'Restating the base year after acquisitions, divestments, method changes or errors, under a policy'],
        ['LTIFR', 'Lost-time injury frequency rate: injuries with time off × 1,000,000 ÷ hours worked']
      ],
      pitfalls: [
        'Choosing an unusual base year (a high one) so the target looks easy.',
        'Reporting only intensity while absolute emissions rise.',
        'Changing the boundary without recalculating the base year, so progress is not real.'
      ],
      uses: [
        'Setting and tracking climate targets in the annual report.',
        'Linking executive pay or loan interest to ESG KPIs.',
        'Building a KPI dashboard with actual vs path for management.'
      ],
      interview: [
        { q: 'Absolute or intensity target?', a: 'Both have a role: absolute targets match what the climate needs, intensity shows efficiency. Many companies set an absolute target and report intensity next to it, so growth cannot hide.' },
        { q: 'You acquire a company mid-year. What happens to the target?', a: 'Follow the recalculation policy: if the acquisition changes base-year emissions beyond the threshold, add its base-year emissions to the base and explain the restatement.' }
      ]
    }
  });
})();
