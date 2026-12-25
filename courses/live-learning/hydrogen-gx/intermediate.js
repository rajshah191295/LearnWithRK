/* Hydrogen & Decarbonisation track: Intermediate (level 'mid'). Carbon accounting in practice: the GHG Protocol
 * scopes, a worked Scope 1–2–3 calculation, and the MRV data systems behind it (one sample architecture).
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose step range covers the step).
 * Every number on stage comes from the fixed data at the top of each lesson, and a check throws if it drifts.
 * Emission factors are rounded example values, not official factors. Every class and id starts with hgx-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fill = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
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
    var V = o.vis || {}, ids = Object.keys(V), W = o.wires || {};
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
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.wires;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var field = function (id, label, val) { return '<div class="field hgx-fd hidden" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };
  var hrow = function (id, label, pct, val, tone) {
    return '<div class="hgx-row hidden" id="' + id + '"><span class="hgx-rl">' + label + '</span><span class="hgx-track"><span class="hgx-fill ' + tone +
      '" style="width:' + pct + '%"></span></span><b class="hgx-rv" id="' + id + 'v">' + val + '</b></div>';
  };
  var chip = function (id, tone, text) { return '<span class="chip ' + tone + ' hidden" id="' + id + '">' + text + '</span>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 4. GHG Protocol: Scope 1, 2 and 3 ======================= */
  var N4 = notes('hgx-scopes', [
    ['h', '# GHG Protocol: Scope 1, 2 and 3'],
    ['ex', 'Example: Minato Chemicals, one plant'],
    ['', ''],
    ['hb', '# Basics'],
    ['gp', '- GHG Protocol: the common accounting standard'],
    ['co2e', '- Seven gases, all turned into CO2e with GWP'],
    ['bnd', '- Boundary first: which sites and companies count'],
    ['', ''],
    ['hs', '# The three scopes'],
    ['s1', '- Scope 1: direct, from sources you own or control'],
    ['s2', '- Scope 2: electricity, steam and heat you buy'],
    ['lm', '- Scope 2 twice: location-based and market-based'],
    ['s3u', '- Scope 3 upstream: suppliers, freight, travel'],
    ['s3d', '- Scope 3 downstream: customers, product use, end of life'],
    ['cat', '- Scope 3 has 15 categories: 8 upstream, 7 downstream'],
    ['', ''],
    ['hc', '# The chain'],
    ['dbl', '- Your Scope 2 is the power company’s Scope 1'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Sort every source into a scope before you count']
  ]);
  var M4 = { s1: 4, s2: 2, s3u: 4, s3d: 3, cats: 15, up: 8 };
  if (M4.s1 + M4.s2 + M4.s3u + M4.s3d !== 13 || M4.cats - M4.up !== 7) throw new Error('hgx-scopes: data drifted');
  var ex4 = function (a, html) { a.text('hgx-m1-ex', html); };
  S.push(lesson({
    level: 'mid', id: 'hgx-scopes', title: 'GHG Protocol: Scope 1, 2 and 3', pillar: 'Accounting', file: 'scopes.md',
    tag: 'Every emission source belongs to <b>one scope</b>: direct (1), bought energy (2) or the value chain (3).',
    code: N4.code,
    html:
      box('hgx-m1-l0', 10, 6, 236, 'Upstream: suppliers', 'hgx-rg') +
      box('hgx-m1-l1', 262, 6, 276, 'Minato Chemicals', 'hgx-rg') +
      box('hgx-m1-l2', 554, 6, 236, 'Downstream: customers', 'hgx-rg') +
      card('hgx-m1-s3u', 10, 30, 236, 'purple', '<div class="hd">Scope 3 · upstream</div><div class="hgx-chips">' +
        chip('hgx-m1-u0', 'purple', 'Raw materials bought (cat 1)') + chip('hgx-m1-u1', 'purple', 'Freight in, by contractors (cat 4)') +
        chip('hgx-m1-u2', 'purple', 'Business travel (cat 6)') + chip('hgx-m1-u3', 'purple', 'Employee commuting (cat 7)') + '</div>') +
      card('hgx-m1-s1', 262, 30, 276, 'red', '<div class="hd">Scope 1 · direct</div><div class="hgx-chips">' +
        chip('hgx-m1-a0', 'red', 'Gas burned in boilers') + chip('hgx-m1-a1', 'red', 'Company trucks (diesel)') +
        chip('hgx-m1-a2', 'red', 'Process CO2 from a reactor') + chip('hgx-m1-a3', 'red', 'Refrigerant leaks') + '</div>') +
      card('hgx-m1-s2', 262, 192, 276, 'blue', '<div class="hd">Scope 2 · bought energy</div><div class="hgx-chips">' +
        chip('hgx-m1-b0', 'blue', 'Electricity') + chip('hgx-m1-b1', 'blue', 'Steam and heat') +
        chip('hgx-m1-b2', 'amber', '= the power company’s Scope 1') + '</div>') +
      card('hgx-m1-s3d', 554, 30, 236, 'purple', '<div class="hd">Scope 3 · downstream</div><div class="hgx-chips">' +
        chip('hgx-m1-d0', 'purple', 'Transport to customers (cat 9)') + chip('hgx-m1-d1', 'purple', 'Use of sold products (cat 11)') +
        chip('hgx-m1-d2', 'purple', 'End of life (cat 12)') + '</div>') +
      card('hgx-m1-ex', 10, 300, 780, 'green', '', 90) +
      moral('hgx-m1-moral', 'Sort every source into a scope before you count'),
    vis: {
      'hgx-m1-ex': [0, 7], 'hgx-m1-l1': 1, 'hgx-m1-s1': 2, 'hgx-m1-a0': 2, 'hgx-m1-a1': 2, 'hgx-m1-a2': 2, 'hgx-m1-a3': 2,
      'hgx-m1-s2': 3, 'hgx-m1-b0': 3, 'hgx-m1-b1': 3, 'hgx-m1-l0': 5, 'hgx-m1-s3u': 5, 'hgx-m1-u0': 5, 'hgx-m1-u1': 5, 'hgx-m1-u2': 5, 'hgx-m1-u3': 5,
      'hgx-m1-l2': 6, 'hgx-m1-s3d': 6, 'hgx-m1-d0': 6, 'hgx-m1-d1': 6, 'hgx-m1-d2': 6, 'hgx-m1-b2': 7, 'hgx-m1-moral': 8
    },
    steps: [
      { line: N4.at('h', 'hb', 'gp', 'co2e'), say: 'The <b>GHG Protocol</b> is the accounting standard almost everyone uses. It counts seven gases and turns each into <b>CO2e</b> with its global warming potential (GWP).',
        run: function (a) { ex4(a, '<div class="hd">Seven gases, one unit</div><div class="hgx-gases"><span class="chip gray">CO2</span><span class="chip amber">CH4</span><span class="chip amber">N2O</span><span class="chip blue">HFCs</span><span class="chip blue">PFCs</span><span class="chip purple">SF6</span><span class="chip purple">NF3</span></div><div class="hgx-xs" style="margin-top:6px">1 t of methane counts as many tonnes of CO2e: its GWP over 100 years.</div>'); }, wait: 4200 },
      { line: N4.at('ex', 'bnd'), say: 'Step one is the <b>boundary</b>: which sites and companies are “us”. Most firms use <b>operational control</b>: if you run it, you count it.',
        run: function (a) { ex4(a, '<div class="hd">Organisational boundary</div>Operational control, financial control or equity share: pick one approach and use it every year, for every site.'); } },
      { line: N4.at('hs', 's1'), say: fill('<b>Scope 1</b> is direct emissions from sources you own or control. Minato has {n}: boilers, trucks, a reactor and refrigerant leaks.', { n: M4.s1 }),
        run: function (a) { ex4(a, '<div class="hd">Scope 1: direct</div>Fuel burned on site, company vehicles, CO2 released by chemical processes, and gases that leak (fugitive emissions).'); } },
      { line: N4.at('s2'), say: '<b>Scope 2</b> is the energy you buy: electricity, steam and heat. The CO2 is released at the power plant, but your demand caused it.',
        run: function (a) { ex4(a, '<div class="hd">Scope 2: bought energy</div>Counted separately because you can cut it two ways: use less, or buy cleaner power.'); } },
      { line: N4.at('lm'), say: 'Scope 2 is reported <b>twice</b>: <b>location-based</b> uses the grid average; <b>market-based</b> uses what you actually contracted, such as renewable power.',
        run: function (a) { ex4(a, '<div class="hd">Two numbers for Scope 2</div><b>Location-based</b>: kWh × grid-average factor. <b>Market-based</b>: kWh × the factor of your contracts and certificates.'); a.flash('hgx-m1-s2'); }, wait: 4200 },
      { line: N4.at('s3u'), say: '<b>Scope 3</b> is everything else in the value chain. Upstream: the raw materials you buy, contract freight, business travel and commuting.',
        run: function (a) { ex4(a, '<div class="hd">Scope 3: upstream</div>Other companies’ emissions, caused by what you buy. For most manufacturers this is the biggest part.'); } },
      { line: N4.at('s3d', 'cat'), say: fill('Downstream: shipping to customers, the <b>use of sold products</b> and their end of life. Scope 3 has <b>{c} categories</b>: {u} upstream, {d} downstream.', { c: M4.cats, u: M4.up, d: M4.cats - M4.up }),
        run: function (a) { ex4(a, '<div class="hd">Scope 3: downstream</div>For fuel and car makers, “use of sold products” can be over 80% of the total: the fuel is burned by customers.'); }, wait: 4200 },
      { line: N4.at('hc', 'dbl'), say: 'The scopes link companies: your <b>Scope 2</b> is the power company’s <b>Scope 1</b>; your Scope 3 is your suppliers’ Scope 1 and 2.',
        run: function (a) { ex4(a, '<div class="hd">Counted more than once, on purpose</div>Each company reports the emissions it can influence. Add up many companies’ Scope 3 and you count the same tonne several times.'); a.flash('hgx-m1-b2'); } },
      { line: N4.at('hk', 'k'), say: 'Before any calculation, list every source and give it <b>one scope</b> and, for Scope 3, one category.' }
    ]
  }));

  /* ======================= 5. Worked calculation ======================= */
  var N5 = notes('hgx-scope-calc', [
    ['h', '# Worked Example: Scope 1, 2 and 3'],
    ['ex', 'Minato Chemicals, one year (example factors)'],
    ['', ''],
    ['hf', '# The formula'],
    ['f', '- Emissions = activity data × emission factor'],
    ['', ''],
    ['h1', '# Scope 1'],
    ['gas', '- Gas: 2,000,000 m³ × 2.2 kg/m³ = 4,400 t'],
    ['dsl', '- Diesel: 150,000 L × 2.6 kg/L = 390 t'],
    ['', ''],
    ['h2', '# Scope 2'],
    ['loc', '- Location: 20,000 MWh × 0.45 t/MWh = 9,000 t'],
    ['mkt', '- Market: 8,000 MWh renewable at 0 + 12,000 × 0.48 = 5,760 t'],
    ['', ''],
    ['h3', '# Scope 3 (two categories)'],
    ['buy', '- Cat 1: ¥4,000M spend × 3.0 t/¥M = 12,000 t'],
    ['frt', '- Cat 4: 6,000,000 t·km × 0.1 kg = 600 t'],
    ['', ''],
    ['ht', '# Totals'],
    ['tot', '- 4,790 + 9,000 + 12,600 = 26,390 t CO2e'],
    ['dq', '- Scope 3 is biggest and least precise'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Activity × factor, row by row; know which rows are rough']
  ]);
  /* [source, activity, unit, factor, factor unit, divisor to tonnes, scope]; spend in ¥M */
  var R5 = [
    ['Natural gas, boilers', 2000000, 'm³', 2.2, 'kg/m³', 1000, 1],
    ['Diesel, company trucks', 150000, 'L', 2.6, 'kg/L', 1000, 1],
    ['Electricity, location-based', 20000, 'MWh', 0.45, 't/MWh', 1, 2],
    ['Electricity, market-based', 12000, 'MWh', 0.48, 't/MWh', 1, 2],
    ['Raw materials (spend-based)', 4000, '¥M', 3.0, 't/¥M', 1, 3],
    ['Freight by contractors', 6000000, 't·km', 0.1, 'kg/t·km', 1000, 3]
  ];
  var T5 = R5.map(function (r) { return Math.round(r[1] * r[3] / r[5]); });
  var S5 = [T5[0] + T5[1], T5[2], T5[4] + T5[5]];
  var TOT5 = S5[0] + S5[1] + S5[2];
  var PCT5 = S5.map(function (v) { return Math.round(v / TOT5 * 100); });
  if (T5.join() !== '4400,390,9000,5760,12000,600' || TOT5 !== 26390 || PCT5.join() !== '18,34,48') throw new Error('hgx-scope-calc: data drifted');
  var tr5 = R5.map(function (r, i) {
    return '<tr id="hgx-m2-t' + i + '" class="hidden"><td>' + r[0] + '</td><td class="hgx-n">' + fmt(r[1]) + ' ' + r[2] + '</td><td class="hgx-n">× ' + r[3] + ' ' + r[4] +
      '</td><td class="hgx-n"><b>' + fmt(T5[i]) + '</b></td><td><span class="hgx-sc s' + r[6] + '">S' + r[6] + '</span></td></tr>';
  }).join('');
  var mx5 = Math.max.apply(null, S5);
  var scopeRow = function (i, tone) { return hrow('hgx-m2-s' + i, 'Scope ' + (i + 1), Math.round(S5[i] / mx5 * 1000) / 10, fmt(S5[i]) + ' t', tone); };
  var hot5 = function (a, i) { [0, 1, 2, 3, 4, 5].forEach(function (j) { if (j === i) a.add('hgx-m2-t' + j, 'hgx-hot'); else a.rm('hgx-m2-t' + j, 'hgx-hot'); }); };
  var head5 = function (a, html) { a.text('hgx-m2-toth', html); };
  S.push(lesson({
    level: 'mid', id: 'hgx-scope-calc', title: 'Worked Example: Calculating Scope 1, 2 and 3', pillar: 'Accounting', file: 'scope-calc.md',
    tag: 'Every row is <b>activity data × emission factor</b>; the totals show where the tonnes, and the doubts, are.',
    code: N5.code,
    html:
      card('hgx-m2-tbl', 10, 8, 780, 'gray', '<div class="hd">Minato Chemicals · one year · example factors</div>' +
        '<table class="hgx-tbl"><tr><th>Source</th><th class="hgx-n">Activity data</th><th class="hgx-n">Emission factor</th><th class="hgx-n">t CO2e</th><th>Scope</th></tr>' + tr5 + '</table>') +
      card('hgx-m2-f', 530, 246, 260, 'blue', '<div class="hd">The formula</div><div class="hgx-ex">activity data<br>× emission factor<br>= <b>emissions</b> (t CO2e)</div>') +
      card('hgx-m2-tot', 10, 246, 500, 'green', '<div class="hd" id="hgx-m2-toth">Totals by scope</div>' + scopeRow(0, 'red') + scopeRow(1, 'blue') + scopeRow(2, 'purple')) +
      card('hgx-m2-dq', 530, 246, 260, 'amber', '<div class="hd">Data quality</div>' +
        field('hgx-m2-q0', 'Scope 1: meters, invoices', 'High') +
        field('hgx-m2-q1', 'Scope 2: invoices', 'High') +
        field('hgx-m2-q2', 'Scope 3: spend-based', 'Low')) +
      moral('hgx-m2-moral', 'Activity × factor, row by row: know which rows are rough'),
    vis: {
      'hgx-m2-tbl': 0, 'hgx-m2-f': [0, 6], 'hgx-m2-t0': 1, 'hgx-m2-t1': 2, 'hgx-m2-tot': 2, 'hgx-m2-s0': 2, 'hgx-m2-t2': 3, 'hgx-m2-s1': 3,
      'hgx-m2-t3': 4, 'hgx-m2-t4': 5, 'hgx-m2-t5': 6, 'hgx-m2-s2': 6, 'hgx-m2-dq': 7, 'hgx-m2-q0': 7, 'hgx-m2-q1': 7, 'hgx-m2-q2': 7, 'hgx-m2-moral': 8
    },
    steps: [
      { line: N5.at('h', 'ex', 'hf', 'f'), say: 'Every line of a carbon inventory uses one formula: <b>activity data × emission factor</b>. Activity is what you used; the factor turns it into CO2e.',
        run: function (a) { hot5(a, -1); head5(a, 'Totals by scope'); } },
      { line: N5.at('h1', 'gas'), say: fill('Minato’s boilers burned {a} m³ of gas. × {f} kg CO2e per m³ = <b>{t} t</b>. That is Scope 1.', { a: fmt(R5[0][1]), f: R5[0][3], t: fmt(T5[0]) }),
        run: function (a) { hot5(a, 0); head5(a, 'Totals by scope'); } },
      { line: N5.at('dsl'), say: fill('Company trucks used {a} L of diesel × {f} kg = <b>{t} t</b>. Scope 1 is <b>{s} t</b>.', { a: fmt(R5[1][1]), f: R5[1][3], t: fmt(T5[1]), s: fmt(S5[0]) }),
        run: function (a) { hot5(a, 1); head5(a, 'Totals by scope'); } },
      { line: N5.at('h2', 'loc'), say: fill('The plant bought {a} MWh. × the grid average of {f} t per MWh = <b>{t} t</b>: Scope 2, location-based.', { a: fmt(R5[2][1]), f: R5[2][3], t: fmt(T5[2]) }),
        run: function (a) { hot5(a, 2); head5(a, 'Totals by scope'); } },
      { line: N5.at('mkt'), say: fill('{r} MWh came with renewable certificates, at 0. The other {a} MWh × the supplier’s {f} = <b>{t} t</b>, market-based. Report both.', { r: fmt(R5[2][1] - R5[3][1]), a: fmt(R5[3][1]), f: R5[3][3], t: fmt(T5[3]) }),
        run: function (a) { hot5(a, 3); head5(a, 'Totals by scope'); }, wait: 4400 },
      { line: N5.at('h3', 'buy'), say: fill('For raw materials there is often only <b>spend</b>: ¥{a}M × {f} t per ¥M = <b>{t} t</b>. A spend-based factor is an average, so it is rough.', { a: fmt(R5[4][1]), f: R5[4][3].toFixed(1), t: fmt(T5[4]) }),
        run: function (a) { hot5(a, 4); head5(a, 'Totals by scope'); }, wait: 4200 },
      { line: N5.at('frt'), say: fill('Contract freight: {a} tonne-kilometres × {f} kg = <b>{t} t</b>. Scope 3 so far: <b>{s} t</b>.', { a: fmt(R5[5][1]), f: R5[5][3], t: fmt(T5[5]), s: fmt(S5[2]) }),
        run: function (a) { hot5(a, 5); head5(a, 'Totals by scope'); } },
      { line: N5.at('ht', 'tot', 'dq'), say: fill('Total: <b>{t} t CO2e</b> (location-based). Scope 3 is {p3}% of it, and it rests on the roughest data.', { t: fmt(TOT5), p3: PCT5[2] }),
        run: function (a) { hot5(a, -1); head5(a, fill('Total {t} t CO2e · S1 {a}% · S2 {b}% · S3 {c}%', { t: fmt(TOT5), a: PCT5[0], b: PCT5[1], c: PCT5[2] })); }, wait: 4200 },
      { line: N5.at('hk', 'k'), say: 'Next year, replace the spend-based row with <b>supplier data</b>: the biggest number deserves the best data.',
        run: function (a) { hot5(a, -1); head5(a, fill('Total {t} t CO2e · S1 {a}% · S2 {b}% · S3 {c}%', { t: fmt(TOT5), a: PCT5[0], b: PCT5[1], c: PCT5[2] })); } }
    ]
  }));

  /* ======================= 6. MRV data systems ======================= */
  var N6 = notes('hgx-mrv', [
    ['h', '# MRV: Measure, Report, Verify'],
    ['', ''],
    ['hm', '# Measure'],
    ['src', '- Sources: meters, ERP invoices, fuel cards, suppliers, CEMS'],
    ['ing', '- Ingest and validate: units, ranges, duplicates, gaps'],
    ['fac', '- Factor library: every factor has a source, year, version'],
    ['calc', '- Calculation engine: activity × factor, by rule'],
    ['aud', '- Audit trail: each tonne links back to its source record'],
    ['', ''],
    ['hq', '# Data quality'],
    ['cmp', '- Completeness: 1,104 of 1,200 site-months = 92%'],
    ['est', '- Gaps: estimated, flagged, replaced when data arrives'],
    ['', ''],
    ['hr', '# Report'],
    ['rep', '- Dashboard, regulator or ETS report, customer requests'],
    ['', ''],
    ['hv', '# Verify'],
    ['ver', '- A third party samples records back to the source'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- If you cannot trace a tonne, you cannot verify it']
  ]);
  var M6 = { sites: 100, months: 12, got: 1104 };
  var M6_ALL = M6.sites * M6.months, M6_GAP = M6_ALL - M6.got, M6_PCT = Math.round(M6.got / M6_ALL * 100);
  if (M6_ALL !== 1200 || M6_GAP !== 96 || M6_PCT !== 92) throw new Error('hgx-mrv: data drifted');
  var node = function (id, x, y, w, t, head, body) { return card(id, x, y, w, t, '<div class="hd">' + head + '</div><div class="hgx-xs">' + body + '</div>', 50).replace('class="item card', 'class="item card hgx-node'); };
  var SRC6 = [['Meters & IoT', 'kWh, m³, every 30 min'], ['ERP & invoices', 'fuel and power bills'], ['Fuel cards & logistics', 'litres, t·km'], ['Supplier portal', 'product footprints'], ['CEMS', 'stack gas monitor']];
  var src6 = SRC6.map(function (s, i) { return node('hgx-m3-s' + i, 10, 8 + i * 62, 170, 'gray', s[0], s[1]); }).join('');
  var wsrc = SRC6.map(function (s, i) { return wire('hgx-m3-w' + i, 'M180 ' + (33 + i * 62) + ' L212 ' + (150 + (i - 2) * 8)); }).join('');
  S.push(lesson({
    level: 'mid', id: 'hgx-mrv', title: 'MRV: Measure, Report, Verify', pillar: 'Systems', file: 'mrv.md',
    tag: 'A sample architecture: sources → <b>validation</b> → factor library and engine → <b>audit trail</b> → report → verifier.',
    code: N6.code,
    html:
      svg(wsrc + wire('hgx-m3-w5', 'M362 150 L380 150 L380 70 L398 70') +
        wire('hgx-m3-w6', 'M608 50 L622 50 L622 33 L638 33') + wire('hgx-m3-w7', 'M608 90 L622 90 L622 95 L638 95') + wire('hgx-m3-w8', 'M608 130 L622 130 L622 157 L638 157') +
        wire('hgx-m3-w9', 'M714 240 L714 280 L610 280 L610 150', { cls: 'dashed' })) +
      src6 +
      node('hgx-m3-ing', 214, 112, 148, 'blue', 'Ingest & validate', '<span id="hgx-m3-ings">units · ranges · duplicates · gaps</span>') +
      card('hgx-m3-plat', 398, 8, 210, 'green', '<div class="hd">Emissions data platform</div>' +
        field('hgx-m3-p0', 'Factor library', 'v2026.1') +
        field('hgx-m3-p1', 'Calculation engine', 'rules') +
        field('hgx-m3-p2', 'Audit trail', 'every row')) +
      node('hgx-m3-o0', 640, 8, 150, 'purple', 'Dashboard', 'monthly, by site') +
      node('hgx-m3-o1', 640, 70, 150, 'purple', 'ETS / regulator', 'yearly report') +
      node('hgx-m3-o2', 640, 132, 150, 'purple', 'Customers', 'product data') +
      node('hgx-m3-ver', 640, 194, 150, 'amber', 'Verifier', 'third-party check') +
      card('hgx-m3-kpi', 398, 168, 210, 'amber', '<div class="hd">Data quality</div>' +
        field('hgx-m3-k0', 'Site-months in', fmt(M6.got) + ' / ' + fmt(M6_ALL)) +
        field('hgx-m3-k1', 'Completeness', M6_PCT + '%') +
        field('hgx-m3-k2', 'Estimated, flagged', String(M6_GAP))) +
      box('hgx-m3-as', 10, 330, 780, '<span class="chip amber">Limited assurance: “nothing suggests it is wrong”</span> <span class="chip green">Reasonable assurance: “it is right”, more testing</span>', 'hgx-chips') +
      moral('hgx-m3-moral', 'If you cannot trace a tonne, you cannot verify it'),
    vis: {
      'hgx-m3-s0': 0, 'hgx-m3-s1': 0, 'hgx-m3-s2': 0, 'hgx-m3-s3': 0, 'hgx-m3-s4': 0, 'hgx-m3-ing': 1,
      'hgx-m3-plat': 2, 'hgx-m3-p0': 2, 'hgx-m3-p1': 3, 'hgx-m3-p2': 3, 'hgx-m3-kpi': 4, 'hgx-m3-k0': 4, 'hgx-m3-k1': 4, 'hgx-m3-k2': 5,
      'hgx-m3-o0': 6, 'hgx-m3-o1': 6, 'hgx-m3-o2': 6, 'hgx-m3-ver': 7, 'hgx-m3-as': 7, 'hgx-m3-moral': 8
    },
    wires: { 'hgx-m3-w0': 1, 'hgx-m3-w1': 1, 'hgx-m3-w2': 1, 'hgx-m3-w3': 1, 'hgx-m3-w4': 1, 'hgx-m3-w5': 2, 'hgx-m3-w6': 6, 'hgx-m3-w7': 6, 'hgx-m3-w8': 6, 'hgx-m3-w9': 7 },
    steps: [
      { line: N6.at('h', 'hm', 'src'), say: '<b>MRV</b> means measure, report, verify. Measuring starts with sources: meters, invoices in the ERP, fuel cards, supplier data and stack monitors (<b>CEMS</b>).' },
      { line: N6.at('ing'), say: 'Data is <b>ingested and validated</b>: is the unit kWh or MWh? Is the value in a sane range? Is this bill already loaded? Is a month missing?',
        run: function (a) { a.text('hgx-m3-ings', 'units · ranges · duplicates · gaps'); a.send('hgx-m3-s1', 'hgx-m3-ing', 'bill', 'ok'); } },
      { line: N6.at('fac'), say: 'The platform keeps a <b>factor library</b>. Each factor has a source, a year and a version, so last year’s report can be rebuilt exactly.' },
      { line: N6.at('calc', 'aud'), say: 'A <b>calculation engine</b> applies the rules, and an <b>audit trail</b> links every tonne to its source record, factor version and any manual change.' },
      { line: N6.at('hq', 'cmp'), say: fill('Data quality is measured too. {s} sites × {m} months = {all} site-months; {got} arrived: <b>{p}% complete</b>.', { s: M6.sites, m: M6.months, all: fmt(M6_ALL), got: fmt(M6.got), p: M6_PCT }) },
      { line: N6.at('est'), say: fill('The {g} missing site-months are <b>estimated and flagged</b>, then replaced when real data arrives. Never fill a gap silently.', { g: M6_GAP }),
        run: function (a) { a.flash('hgx-m3-k2'); } },
      { line: N6.at('hr', 'rep'), say: 'One set of numbers feeds every <b>report</b>: the monthly dashboard, the yearly regulator or emissions-trading report, and customer requests.' },
      { line: N6.at('hv', 'ver'), say: 'Finally a <b>verifier</b> picks samples and traces them back to meters and invoices. Limited assurance is lighter; reasonable assurance tests much more.',
        run: function (a) { a.send('hgx-m3-ver', 'hgx-m3-plat', 'sample?'); }, wait: 4200 },
      { line: N6.at('hk', 'k'), say: 'MRV is a data system first: <b>if you cannot trace a tonne, you cannot verify it</b>.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hgx-scopes': {
      facts: [
        ['GHG Protocol', 'The most used corporate standard for counting greenhouse gases; defines Scopes 1, 2 and 3'],
        ['CO2e', 'CO2 equivalent: each gas × its global warming potential, so all gases add up in one unit'],
        ['Operational control', 'A boundary approach: you count 100% of the sites you operate'],
        ['Scope 1', 'Direct emissions from owned or controlled sources: combustion, process, vehicles, leaks'],
        ['Scope 2', 'Indirect emissions from purchased electricity, steam, heat and cooling; reported location- and market-based'],
        ['Scope 3', 'All other value-chain emissions, in 15 categories (8 upstream, 7 downstream)']
      ],
      pitfalls: [
        'Mixing boundary approaches between sites or years.',
        'Putting company-car fuel in Scope 3 or contractor trucks in Scope 1.',
        'Reporting only the market-based Scope 2 and hiding the location-based number.',
        'Adding up the Scope 3 of many companies as if it were a national total.'
      ],
      uses: [
        'A first inventory: listing every source and giving it a scope.',
        'Answering a customer’s supplier survey with Scope 1 and 2 numbers.',
        'Deciding which Scope 3 categories are relevant enough to measure.'
      ],
      interview: [
        { q: 'Where do purchased steam and company trucks go?', a: 'Purchased steam is Scope 2 (bought energy). Trucks the company owns or leases and operates burn fuel directly, so they are Scope 1. Trucks of a contractor are Scope 3.' },
        { q: 'Why report Scope 2 two ways?', a: 'Location-based shows the grid you draw on; market-based shows the effect of your power contracts and certificates. Both together stop a company from hiding behind certificates or ignoring them.' }
      ]
    },
    'hgx-scope-calc': {
      facts: [
        ['Activity data', 'A measured quantity: m³ of gas, litres of diesel, MWh, tonne-km, yen spent'],
        ['Emission factor', 'CO2e per unit of activity; from a national list, a supplier, or a database'],
        ['Spend-based method', 'Scope 3 from money spent × an average factor per yen; quick but rough'],
        ['Supplier-specific method', 'Using the supplier’s own product footprint; more precise'],
        ['Tonne-kilometre', 'One tonne moved one kilometre; the activity unit for freight'],
        ['Dual reporting', 'Scope 2 shown both location-based and market-based']
      ],
      pitfalls: [
        'Mixing units: kWh vs MWh, kg vs t; always write the unit next to every number.',
        'Using an old or foreign emission factor without noting it.',
        'Treating spend-based Scope 3 as precise: a price rise looks like more emissions.',
        'Counting renewable certificates in the location-based number.'
      ],
      uses: [
        'Building the yearly inventory in a spreadsheet or a carbon platform.',
        'Checking a consultant’s numbers row by row.',
        'Finding which data to improve first: the largest, roughest row.'
      ],
      interview: [
        { q: 'Diesel: 150,000 L at 2.6 kg CO2e per litre. How many tonnes?', a: '150,000 × 2.6 = 390,000 kg = 390 t CO2e.' },
        { q: 'Why might Scope 3 fall without any real change?', a: 'With spend-based factors, buying the same material at a lower price lowers the result. Supplier-specific data avoids this.' }
      ]
    },
    'hgx-mrv': {
      facts: [
        ['MRV', 'Measurement, reporting and verification: the process and systems that make emission numbers trustworthy'],
        ['CEMS', 'Continuous emissions monitoring system: measures gas flow and concentration at the stack'],
        ['Factor library', 'A versioned list of emission factors with source and validity year'],
        ['Audit trail', 'A record linking each result to its source data, factor version, rule and any manual change'],
        ['Completeness', 'Share of expected data records actually received'],
        ['Limited / reasonable assurance', 'Lighter review (“nothing suggests a problem”) vs a full audit-style opinion']
      ],
      pitfalls: [
        'Overwriting factors in place: last year’s report can no longer be rebuilt.',
        'Filling gaps silently with last year’s value.',
        'Spreadsheets e-mailed around with no owner and no version.',
        'Building dashboards before the data is validated.'
      ],
      uses: [
        'Preparing for an emissions trading scheme, where reported numbers become money.',
        'Answering many customer requests from one validated data set.',
        'Getting ready for third-party assurance of Scope 1 and 2.'
      ],
      interview: [
        { q: 'What does a verifier need from your system?', a: 'A trail from each reported number back to source records (meter data, invoices), the factor and version used, the calculation rule, and a log of manual changes and estimates.' },
        { q: 'How do you handle a missing month of meter data?', a: 'Estimate it with a documented method (for example the same month last year adjusted for output), flag it as estimated, and replace it when the real data arrives.' }
      ]
    }
  });
})();
