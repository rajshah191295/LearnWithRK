/* Hydrogen & Decarbonisation track: Foundations (level 'core'). Decarbonisation pathways, the hydrogen colours
 * and the hydrogen value chain with its cost stack.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: each note line has a fixed key, and steps find
 * their lines by key (N.at('key')), so the Japanese text never breaks the lookup.
 * Every step paints its full end state: lesson() shows exactly the items whose [from, to] step range covers
 * the step and hides the rest, then the step's own run() sets every changing value. Every number on stage
 * comes from the fixed data at the top of each lesson, and a check throws if it drifts.
 * Every class and id starts with hgx- (CSS: core.css). Emission factors and costs are rounded example values.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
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
    var V = o.vis || {}, ids = Object.keys(V);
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
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis;
    return o;
  };
  var card = function (id, x, y, w, t, html, h) { return I(id, x, y, html, { w: w, h: h, cls: 'card ' + t + ' hidden' }); };
  var box = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: (cls || '') + ' hidden' }); };
  var field = function (id, label, val) { return '<div class="field hgx-fd hidden" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };
  var hrow = function (id, label, pct, val, tone) {
    return '<div class="hgx-row hidden" id="' + id + '"><span class="hgx-rl">' + label + '</span><span class="hgx-track"><span class="hgx-fill ' + tone +
      '" style="width:' + pct + '%"></span></span><b class="hgx-rv" id="' + id + 'v">' + val + '</b></div>';
  };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 1. Decarbonisation pathways ======================= */
  var N1 = notes('hgx-pathways', [
    ['h', '# Decarbonisation Pathways'],
    ['ex', 'Example: Kinoe Chemicals, 1,000 kt CO2e a year'],
    ['', ''],
    ['hl', '# The levers, in a sensible order'],
    ['eff', '- 1 Efficiency: use less energy for the same output'],
    ['ele', '- 2 Electrify: heat pumps, e-boilers, motors'],
    ['pow', '- 3 Clean power: renewable electricity'],
    ['fuel', '- 4 Fuel switch: hydrogen or ammonia for high heat'],
    ['ccs', '- 5 CCS: capture CO2 that is hard to avoid'],
    ['', ''],
    ['hn', '# Net zero'],
    ['res', '- Residual emissions stay after every lever'],
    ['rem', '- Removals take the same amount out of the air'],
    ['int', '- Interim target: 2030 milestone on the way'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- A pathway = levers in order + removals for the rest']
  ]);
  var P1 = { base: 1000, lev: [['Efficiency', 150, 'amber'], ['Electrify', 200, 'blue'], ['Clean power', 250, 'green'], ['Fuel switch', 200, 'purple'], ['CCS', 120, 'gray']], y2030: [0, 2] };
  var P1_CUT = P1.lev.reduce(function (s, l) { return s + l[1]; }, 0);
  var P1_RES = P1.base - P1_CUT;
  var P1_2030 = P1.y2030.reduce(function (s, i) { return s + P1.lev[i][1]; }, 0);
  var P1_2030P = Math.round(P1_2030 / P1.base * 100);
  if (P1_CUT !== 920 || P1_RES !== 80 || P1_2030 !== 400 || P1_2030P !== 40) throw new Error('hgx-pathways: data drifted');
  var C1 = { x0: 30, dx: 96, bw: 58, base: 236, k: 0.19 };
  var c1Col = function (i, lo, hi, tone, label, val, id) {
    var x = C1.x0 + i * C1.dx, y = C1.base - hi * C1.k, h = Math.max(2, (hi - lo) * C1.k);
    return '<g id="' + id + '" class="hidden"><rect class="hgx-bar hgx-b-' + tone + '" x="' + x + '" y="' + y + '" width="' + C1.bw + '" height="' + h + '"/>' +
      '<text class="hgx-val" x="' + (x + C1.bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle">' + val + '</text>' +
      '<text class="hgx-lbl" x="' + (x + C1.bw / 2) + '" y="' + (C1.base + 18) + '" text-anchor="middle">' + label + '</text></g>';
  };
  var c1Svg = c1Col(0, 0, P1.base, 'red', 'Baseline', fmt(P1.base), 'hgx-c1-k0');
  var lvl = P1.base;
  P1.lev.forEach(function (l, i) { c1Svg += c1Col(i + 1, lvl - l[1], lvl, l[2], l[0], '−' + l[1], 'hgx-c1-k' + (i + 1)); lvl -= l[1]; });
  c1Svg += c1Col(6, 0, P1_RES, 'red', 'Residual', P1_RES, 'hgx-c1-k6') + c1Col(7, 0, P1_RES, 'green', 'Removals', '−' + P1_RES, 'hgx-c1-k7');
  var V1 = { 'hgx-c1-co': 0, 'hgx-c1-f0': 0, 'hgx-c1-f1': 0, 'hgx-c1-ex': 0, 'hgx-c1-chart': 0, 'hgx-c1-k0': 0, 'hgx-c1-f2': 1, 'hgx-c1-y30': 7, 'hgx-c1-moral': 8 };
  [1, 2, 3, 4, 5, 6, 7].forEach(function (s, i) { V1['hgx-c1-k' + (i + 1)] = s; });
  var c1Left = function (a, k) { var left = P1.base; for (var i = 0; i < Math.min(k, 5); i++) left -= P1.lev[i][1]; a.text('hgx-c1-f2v', fmt(left) + ' kt'); };
  var c1Ex = function (a, html) { a.text('hgx-c1-ex', html); };
  S.push(lesson({
    level: 'core', id: 'hgx-pathways', title: 'Decarbonisation Pathways: From Baseline to Net Zero', pillar: 'Strategy', file: 'pathways.md',
    tag: 'A pathway pulls <b>levers in a sensible order</b> and uses <b>removals</b> only for what is left.',
    code: N1.code,
    html:
      card('hgx-c1-co', 10, 10, 300, 'gray', '<div class="hd">Kinoe Chemicals (example)</div>' +
        field('hgx-c1-f0', 'Baseline (2025)', fmt(P1.base) + ' kt CO2e') +
        field('hgx-c1-f1', 'Target', 'Net zero by 2050') +
        field('hgx-c1-f2', 'Still emitted', fmt(P1.base) + ' kt')) +
      card('hgx-c1-ex', 330, 10, 460, 'green', '', 112) +
      box('hgx-c1-chart', 10, 136, 780,
        '<svg class="hgx-svg" width="780" height="262" viewBox="0 0 780 262" aria-hidden="true">' +
        '<line class="hgx-axis" x1="16" y1="' + C1.base + '" x2="776" y2="' + C1.base + '"/>' + c1Svg + '</svg>') +
      box('hgx-c1-y30', 596, 176, 194, '<span class="chip blue">' + fill('2030: −{p}%', { p: P1_2030P }) + '</span><span class="chip gray">' + fill('Net: {r} − {r} = 0', { r: P1_RES }) +
        '</span><span class="chip green">2050: net zero</span>', 'hgx-chips') +
      moral('hgx-c1-moral', 'Pull the levers in order; remove only what is left'),
    vis: V1,
    steps: [
      { line: N1.at('h', 'ex'), say: fill('Meet <b>Kinoe Chemicals</b>. It emits <b>{b} kt CO2e</b> a year and has promised net zero by 2050. A pathway is the plan to get there.', { b: fmt(P1.base) }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">The baseline</div>The starting point: one year of emissions, measured the same way every year after.'); } },
      { line: N1.at('hl', 'eff'), say: fill('Lever 1 is <b>efficiency</b>: better insulation, heat recovery and control. It cuts {v} kt and often saves money.', { v: P1.lev[0][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">1 · Efficiency</div>The cheapest tonne is the one you never emit. Do this first: every later lever gets smaller.'); } },
      { line: N1.at('ele'), say: fill('Lever 2 is to <b>electrify</b>: heat pumps and electric boilers replace gas for low and medium heat. That moves {v} kt off fossil fuel.', { v: P1.lev[1][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">2 · Electrify</div>Electric heat is very efficient, but it is only clean when the power is clean.'); } },
      { line: N1.at('pow'), say: fill('Lever 3 makes that power <b>clean</b>: renewable contracts and on-site solar cut {v} kt from the electricity it buys.', { v: P1.lev[2][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">3 · Clean power</div>Electrify + clean power work as a pair: together they are the biggest wedge here.'); } },
      { line: N1.at('fuel'), say: fill('Some heat is too hot for electricity, above about 400 °C. Lever 4 <b>switches the fuel</b> to hydrogen or ammonia: {v} kt.', { v: P1.lev[3][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">4 · Fuel switch</div>Hydrogen burns without CO2, so it can replace gas in furnaces and kilns where wires cannot reach.'); } },
      { line: N1.at('ccs'), say: fill('Some CO2 comes from the chemistry itself, not from fuel. Lever 5, <b>carbon capture and storage</b>, catches {v} kt of it.', { v: P1.lev[4][1] }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">5 · CCS</div>Capture CO2 at the chimney and store it deep underground. Costly, so it comes late.'); } },
      { line: N1.at('hn', 'res'), say: fill('After all five levers, <b>{r} kt</b> of residual emissions remain. No real plan reaches zero by cutting alone.', { r: P1_RES }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">Residual emissions</div>' + fill('{c} kt cut, {r} kt left: leaks, small sources, process steps with no fix yet.', { c: P1_CUT, r: P1_RES })); } },
      { line: N1.at('rem', 'int'), say: fill('<b>Removals</b> take the same {r} kt out of the air, so the net is zero. On the way, a <b>2030 milestone</b> of −{p}% keeps the plan honest.', { r: P1_RES, p: P1_2030P }),
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">Net zero</div>Emissions − removals = 0. Removals are for the rest, never a replacement for the levers.'); } },
      { line: N1.at('hk', 'k'), say: 'A decarbonisation pathway is <b>levers in a sensible order</b>, with milestones, and removals only for what is left.',
        run: function (a, k) { c1Left(a, k); c1Ex(a, '<div class="hd">The pathway</div>' + fill('{b} kt → {r} kt residual → net zero by 2050, checked every year against the plan.', { b: fmt(P1.base), r: P1_RES })); } }
    ]
  }));

  /* ======================= 2. The hydrogen colours ======================= */
  var N2 = notes('hgx-colours', [
    ['h', '# Hydrogen Colours: Grey, Blue and Green'],
    ['', ''],
    ['hw', '# Why it matters'],
    ['use', '- Burning hydrogen makes water, not CO2'],
    ['make', '- The CO2 comes from how it is made'],
    ['', ''],
    ['hc', '# The colours'],
    ['grey', '- Grey: natural gas reforming (SMR), CO2 released'],
    ['blue', '- Blue: SMR + carbon capture and storage'],
    ['leak', '- Blue is not zero: capture < 100%, methane leaks'],
    ['green', '- Green: electrolysis with renewable power'],
    ['grid', '- Electrolysis on fossil-heavy grid power: worse than grey'],
    ['other', '- Also: turquoise (pyrolysis), pink (nuclear)'],
    ['', ''],
    ['hm', '# Measure, do not label'],
    ['ci', '- Carbon intensity: kg CO2e per kg H2'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Judge hydrogen by its kg CO2e per kg, not its colour']
  ]);
  /* kg CO2e per kg H2, rounded example values (well-to-gate); electrolysis 52 kWh/kg; grid 0.45 kg CO2/kWh */
  var M2 = { grey: 10, blue: 3, green: 0.5, kwh: 52, grid: 0.45, limit: 3.4, max: 24 };
  var M2_GRID = Math.round(M2.kwh * M2.grid * 10) / 10;
  var M2_BLUECUT = Math.round((1 - M2.blue / M2.grey) * 100);
  if (M2_GRID !== 23.4 || M2_BLUECUT !== 70 || !(M2.blue < M2.limit && M2.grey > M2.limit)) throw new Error('hgx-colours: data drifted');
  var pc2 = function (v) { return Math.round(v / M2.max * 1000) / 10; };
  var proc = function (id, x, tone, head, body) { return card(id, x, 10, 250, tone, '<div class="hd">' + head + '</div><div class="hgx-proc">' + body + '</div>', 96); };
  S.push(lesson({
    level: 'core', id: 'hgx-colours', title: 'Hydrogen Colours: Grey, Blue and Green', pillar: 'Technology', file: 'colours.md',
    tag: 'The colour says <b>how hydrogen was made</b>; the number that matters is its <b>kg CO2e per kg</b>.',
    code: N2.code,
    html:
      proc('hgx-c2-grey', 10, 'gray', 'Grey · SMR', 'CH4 + H2O → H2 + CO2<br><span class="hgx-xs">CO2 goes to the air</span>') +
      proc('hgx-c2-blue', 275, 'blue', 'Blue · SMR + CCS', 'CH4 + H2O → H2 + CO2<br><span class="hgx-xs">most CO2 captured and stored</span>') +
      proc('hgx-c2-green', 540, 'green', 'Green · electrolysis', 'H2O + power → H2 + O2<br><span class="hgx-xs">' + fill('about {k} kWh per kg H2', { k: M2.kwh }) + '</span>') +
      card('hgx-c2-bars', 10, 124, 520, 'amber', '<div class="hd">kg CO2e per kg H2 (example values)</div>' +
        hrow('hgx-c2-r0', 'Grey', pc2(M2.grey), M2.grey, 'gray') +
        hrow('hgx-c2-r1', 'Blue', pc2(M2.blue), M2.blue.toFixed(1), 'blue') +
        hrow('hgx-c2-r2', 'Green', pc2(M2.green), M2.green, 'green') +
        hrow('hgx-c2-r3', 'Electrolysis on grid', pc2(M2_GRID), M2_GRID, 'red') +
        '<div class="hgx-xs" id="hgx-c2-lim" style="margin-top:8px">' + fill('Dashed line: an example limit of {l} kg for “low-carbon”', { l: M2.limit }) + '</div>' +
        '<span class="hgx-mark hidden" id="hgx-c2-mk" style="left:calc(188px + (100% - 272px) * ' + (M2.limit / M2.max).toFixed(4) + ');top:52px;height:140px"></span>') +
      card('hgx-c2-calc', 550, 124, 240, 'red', '<div class="hd">Grid electrolysis</div>' +
        field('hgx-c2-f0', 'Power per kg', M2.kwh + ' kWh') +
        field('hgx-c2-f1', 'Grid factor', M2.grid + ' kg/kWh') +
        field('hgx-c2-f2', 'CO2e per kg', M2_GRID + ' kg')) +
      box('hgx-c2-use', 550, 124, 240, '<span class="chip green big">H2 + O2 → H2O</span><div class="hgx-xs" style="margin-top:8px">At the point of use: only water and heat.</div>') +
      box('hgx-c2-other', 550, 300, 240, '<span class="chip blue">Turquoise: methane pyrolysis, solid carbon</span> <span class="chip purple">Pink: nuclear power</span>', 'hgx-chips') +
      moral('hgx-c2-moral', 'Judge hydrogen by kg CO2e per kg, not by colour'),
    vis: {
      'hgx-c2-use': [0, 0], 'hgx-c2-grey': 1, 'hgx-c2-bars': 1, 'hgx-c2-r0': 1, 'hgx-c2-blue': 2, 'hgx-c2-r1': 2, 'hgx-c2-green': 4, 'hgx-c2-r2': 4,
      'hgx-c2-calc': 5, 'hgx-c2-f0': 5, 'hgx-c2-f1': 5, 'hgx-c2-f2': 5, 'hgx-c2-r3': 5, 'hgx-c2-mk': 6, 'hgx-c2-lim': 6, 'hgx-c2-other': 7, 'hgx-c2-moral': 8
    },
    steps: [
      { line: N2.at('h', 'hw', 'use'), say: 'Hydrogen is an energy carrier. When it burns or runs a fuel cell, it makes only <b>water</b>: no CO2 at the point of use.' },
      { line: N2.at('make', 'hc', 'grey'), say: fill('So the CO2 comes from <b>how it is made</b>. Most hydrogen today is <b>grey</b>: natural gas reforming (SMR), about <b>{g} kg CO2e</b> per kg.', { g: M2.grey }) },
      { line: N2.at('blue'), say: fill('<b>Blue</b> hydrogen is the same process plus <b>carbon capture and storage</b>. In our example it falls to {b} kg: about {c}% less.', { b: M2.blue.toFixed(1), c: M2_BLUECUT }) },
      { line: N2.at('leak'), say: 'Blue is not zero: capture plants catch most CO2, not all, and <b>methane leaks</b> upstream in gas production add more.', run: function (a) { a.flash('hgx-c2-r1'); } },
      { line: N2.at('green'), say: fill('<b>Green</b> hydrogen splits water with renewable power in an <b>electrolyser</b>: about {k} kWh per kg, and close to zero CO2e.', { k: M2.kwh }) },
      { line: N2.at('grid'), say: fill('The same electrolyser on a fossil-heavy grid: {k} kWh × {f} kg = <b>{g} kg CO2e per kg</b>, more than twice grey.', { k: M2.kwh, f: M2.grid, g: M2_GRID }), wait: 4200 },
      { line: N2.at('hm', 'ci'), say: fill('That is why policy now sets a <b>carbon-intensity limit</b>, not a colour. With an example limit of {l} kg, blue and green pass.', { l: M2.limit }), wait: 4000 },
      { line: N2.at('other'), say: 'You will hear more colours too: <b>turquoise</b> (methane split into hydrogen and solid carbon) and <b>pink</b> (nuclear power).' },
      { line: N2.at('hk', 'k'), say: 'Colours are a shorthand. Always ask for the number: <b>kg CO2e per kg of hydrogen</b>, measured over the whole supply chain.' }
    ]
  }));

  /* ======================= 3. The hydrogen value chain ======================= */
  var N3 = notes('hgx-value-chain', [
    ['h', '# The Hydrogen Value Chain'],
    ['', ''],
    ['hc', '# Make, move, store, use'],
    ['make', '- Produce: electrolysis or reforming'],
    ['conv', '- Convert to a carrier: hydrogen is very light'],
    ['car', '- Carriers: liquid H2, ammonia (NH3), MCH'],
    ['move', '- Move: ships, pipelines, trucks'],
    ['store', '- Store: tanks, salt caverns'],
    ['back', '- Reconvert: crack NH3 or release H2 from MCH'],
    ['use', '- Use: refining, fertiliser, steel, power, mobility'],
    ['', ''],
    ['hm', '# The money'],
    ['stack', '- Delivered cost = sum of every step'],
    ['gap', '- Price gap vs grey hydrogen or fossil fuel'],
    ['pay', '- Closed by premium buyers or policy support'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Every step adds cost: the cheapest kg skips steps']
  ]);
  /* example costs, ¥ per kg H2 delivered */
  var M3 = { steps: [['Produce', 600, 'green'], ['Convert', 150, 'blue'], ['Ship', 120, 'purple'], ['Store', 40, 'gray'], ['Reconvert', 130, 'amber']], grey: 250 };
  var M3_TOT = M3.steps.reduce(function (s, x) { return s + x[1]; }, 0);
  var M3_GAP = M3_TOT - M3.grey;
  var M3_DIRECT = M3_TOT - M3.steps[4][1];
  if (M3_TOT !== 1040 || M3_GAP !== 790 || M3_DIRECT !== 910) throw new Error('hgx-value-chain: data drifted');
  var pc3 = function (v) { return Math.round(v / M3_TOT * 1000) / 10; };
  var chain3 = function (id, x, t, head, body) { return card(id, x, 10, 112, t, '<div class="hd">' + head + '</div><div class="hgx-xs">' + body + '</div>', 84); };
  var arr3 = function (id, x) { return box(id, x, 36, 21, '›', 'hgx-arrow'); };
  var cost3 = '';
  M3.steps.forEach(function (s, i) { cost3 += hrow('hgx-c3-r' + i, s[0], pc3(s[1]), '¥' + s[1], s[2]); });
  S.push(lesson({
    level: 'core', id: 'hgx-value-chain', title: 'The Hydrogen Value Chain: Make, Move, Store, Use', pillar: 'Business', file: 'value-chain.md',
    tag: 'Hydrogen is cheap to burn and costly to deliver: every <b>step of the chain adds cost</b>.',
    code: N3.code,
    html:
      chain3('hgx-c3-d0', 10, 'green', 'Produce', 'electrolysis or reforming') + arr3('hgx-c3-a0', 122) +
      chain3('hgx-c3-d1', 143, 'blue', 'Convert', 'to a dense carrier') + arr3('hgx-c3-a1', 255) +
      chain3('hgx-c3-d2', 276, 'purple', 'Move', 'ship · pipeline · truck') + arr3('hgx-c3-a2', 388) +
      chain3('hgx-c3-d3', 409, 'gray', 'Store', 'tanks · salt caverns') + arr3('hgx-c3-a3', 521) +
      chain3('hgx-c3-d4', 542, 'amber', 'Reconvert', 'back to H2, if needed') + arr3('hgx-c3-a4', 654) +
      chain3('hgx-c3-d5', 675, 'red', 'Use', 'industry · power') +
      card('hgx-c3-car', 10, 112, 370, 'blue', '<div class="hd">Carriers</div>' +
        field('hgx-c3-k0', 'Liquid H2', '−253 °C') +
        field('hgx-c3-k1', 'Ammonia NH3 (about 18% H2)', '−33 °C') +
        field('hgx-c3-k2', 'MCH (about 6% H2)', 'room temp')) +
      card('hgx-c3-uses', 10, 262, 370, 'red', '<div class="hd">Who uses it</div>' +
        '<div class="hgx-chips"><span class="chip gray">Oil refining</span><span class="chip green">Fertiliser</span><span class="chip blue">Steel (DRI)</span><span class="chip amber">Power co-firing</span><span class="chip purple">Fuel-cell trucks</span></div>') +
      card('hgx-c3-cost', 400, 112, 390, 'amber', '<div class="hd">Delivered cost, ¥ per kg H2 (example)</div>' + cost3 +
        field('hgx-c3-tot', 'Delivered', '¥' + fmt(M3_TOT)) +
        field('hgx-c3-grey', 'Grey hydrogen, local', '¥' + M3.grey) +
        field('hgx-c3-gap', 'Price gap', '¥' + M3_GAP)) +
      box('hgx-c3-pay', 10, 262, 370, '<span class="chip blue">Offtaker: signs a long contract to buy</span> <span class="chip green">Premium buyer: pays for low carbon</span> <span class="chip purple">Policy support: pays part of the gap</span> <span class="chip amber">LCOH: levelised cost of hydrogen</span>', 'hgx-chips') +
      moral('hgx-c3-moral', 'Every step adds cost: the cheapest kg skips steps'),
    vis: {
      'hgx-c3-d0': 0, 'hgx-c3-a0': 1, 'hgx-c3-d1': 1, 'hgx-c3-car': 1, 'hgx-c3-k0': 1, 'hgx-c3-k1': 1, 'hgx-c3-k2': 1, 'hgx-c3-a1': 2, 'hgx-c3-d2': 2,
      'hgx-c3-a2': 3, 'hgx-c3-d3': 3, 'hgx-c3-a3': 4, 'hgx-c3-d4': 4, 'hgx-c3-a4': 4, 'hgx-c3-d5': 4, 'hgx-c3-uses': [4, 6],
      'hgx-c3-cost': 5, 'hgx-c3-r0': 5, 'hgx-c3-r1': 5, 'hgx-c3-r2': 5, 'hgx-c3-r3': 5, 'hgx-c3-r4': 5, 'hgx-c3-tot': 5,
      'hgx-c3-grey': 6, 'hgx-c3-gap': 6, 'hgx-c3-pay': 7, 'hgx-c3-moral': 8
    },
    steps: [
      { line: N3.at('h', 'hc', 'make'), say: 'The chain starts with <b>production</b>: an electrolyser or a reformer makes hydrogen gas, often far from where it is needed.' },
      { line: N3.at('conv', 'car'), say: 'Hydrogen is the lightest gas, so it is turned into a dense <b>carrier</b>: liquid at −253 °C, <b>ammonia</b>, or <b>MCH</b>, a liquid at room temperature.' },
      { line: N3.at('move'), say: 'Then it is <b>moved</b>: by ship between countries, by pipeline in a region, by truck for short trips.' },
      { line: N3.at('store'), say: 'Supply and demand do not match hour by hour, so it is <b>stored</b>: in tanks, or in large underground salt caverns where geology allows.' },
      { line: N3.at('back', 'use'), say: 'At the end it may be <b>reconverted</b> to hydrogen, then <b>used</b>: refineries, fertiliser, steel, power plants and fuel-cell trucks.' },
      { line: N3.at('hm', 'stack'), say: fill('Every step adds cost. In our example: production ¥{p}, plus conversion, shipping, storage and reconversion = <b>¥{t} per kg</b> delivered.', { p: M3.steps[0][1], t: fmt(M3_TOT) }), wait: 4200 },
      { line: N3.at('gap'), say: fill('Local grey hydrogen costs about ¥{g}. The low-carbon kg is <b>¥{d} more</b>: the price gap that stops most projects.', { g: M3.grey, d: M3_GAP }),
        run: function (a) { a.flash('hgx-c3-gap'); } },
      { line: N3.at('pay'), say: 'Projects close the gap with a long contract from an <b>offtaker</b>, buyers who pay a premium, and <b>policy support</b> that covers part of the gap.' },
      { line: N3.at('hk', 'k'), say: fill('Using ammonia directly, without cracking it back, saves a whole step: ¥{d} instead of ¥{t}. <b>The cheapest kg skips steps.</b>', { d: M3_DIRECT, t: fmt(M3_TOT) }) }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hgx-pathways': {
      facts: [
        ['Baseline', 'The emissions of a chosen base year, measured with the same method as every later year'],
        ['Abatement', 'Any measure that cuts emissions: efficiency, electrification, fuel switch, capture'],
        ['Residual emissions', 'What is left after every practical lever; small, and hard to cut'],
        ['Removals', 'CO2 taken out of the air and stored: forests, soils, direct air capture with storage'],
        ['Net zero', 'Emissions minus removals equals zero, usually by 2050'],
        ['Interim target', 'A milestone (often 2030) that shows the pathway is on track']
      ],
      pitfalls: [
        'Starting with removals or offsets instead of cutting: credits do not change your own emissions.',
        'Electrifying on fossil-heavy power: the gain only appears when the electricity is clean.',
        'A 2050 target with no milestones: nothing has to happen this decade.',
        'Changing the baseline method later, so progress looks better than it is.'
      ],
      uses: [
        'A board-level net-zero plan with yearly milestones and a budget per lever.',
        'Choosing which plant to decarbonise first, by tonnes cut per yen.',
        'Answering a major customer that asks suppliers for a reduction plan.'
      ],
      interview: [
        { q: 'Why does efficiency usually come first in a pathway?', a: 'It is often the cheapest, sometimes saving money, and it shrinks every later lever: less energy to electrify, less clean power to buy, less hydrogen to import.' },
        { q: 'What is the difference between offsetting and a removal?', a: 'An offset is a credit for emissions reduced or removed elsewhere. A removal physically takes CO2 out of the air and stores it. Net-zero plans keep removals for residual emissions only.' }
      ]
    },
    'hgx-colours': {
      facts: [
        ['SMR', 'Steam methane reforming: natural gas + steam → hydrogen + CO2; the main way hydrogen is made today'],
        ['Electrolyser', 'Splits water into hydrogen and oxygen with electricity; types include alkaline, PEM and solid oxide'],
        ['Carbon intensity', 'kg CO2e per kg H2 over a defined boundary (for example well-to-gate)'],
        ['Capture rate', 'Share of the plant’s CO2 that is captured; never 100%'],
        ['Upstream methane', 'Methane leaked while producing and moving gas; a strong greenhouse gas that blue hydrogen must count'],
        ['Turquoise / pink', 'Methane pyrolysis (solid carbon by-product) / electrolysis on nuclear power']
      ],
      pitfalls: [
        'Calling hydrogen “clean” because of its colour, without the intensity number.',
        'Assuming electrolysis is always green: on grid power it can be worse than grey.',
        'Counting only the capture plant for blue hydrogen and forgetting upstream methane.',
        'Comparing numbers with different boundaries (well-to-gate vs gate-to-gate).'
      ],
      uses: [
        'Checking a supplier’s hydrogen certificate before signing a purchase contract.',
        'Deciding where to build an electrolyser: next to cheap renewable power, not just next to the customer.',
        'Reporting the carbon intensity of a product made with hydrogen.'
      ],
      interview: [
        { q: 'Why can electrolytic hydrogen be worse than grey?', a: 'An electrolyser needs about 50–55 kWh per kg. On a grid at 0.45 kg CO2 per kWh that is over 23 kg CO2 per kg, more than twice a typical grey value.' },
        { q: 'What should replace colours in a contract?', a: 'A measured carbon intensity with a clear boundary and a certificate, checked by a third party, against an agreed limit.' }
      ]
    },
    'hgx-value-chain': {
      facts: [
        ['Carrier', 'A form that holds hydrogen densely for transport: liquid H2, ammonia, MCH, or compressed gas'],
        ['Liquid hydrogen', 'Cooled to −253 °C; dense, but costly to keep cold and some boils off'],
        ['Ammonia (NH3)', 'Liquid at −33 °C, about 18% hydrogen by weight; can be burned directly or cracked back to H2'],
        ['MCH', 'Methylcyclohexane: toluene loaded with hydrogen; a liquid at room temperature, about 6% H2 by weight'],
        ['LCOH', 'Levelised cost of hydrogen: all lifetime costs ÷ all kg produced'],
        ['Offtaker', 'The buyer who signs a long contract; banks lend against that contract']
      ],
      pitfalls: [
        'Quoting only the production cost and forgetting conversion, shipping and reconversion.',
        'Forgetting energy losses: each conversion step uses part of the energy carried.',
        'Building supply with no signed offtaker: no bank will finance it.',
        'Reconverting ammonia to hydrogen when the user could burn the ammonia directly.'
      ],
      uses: [
        'Comparing import routes (liquid H2 vs ammonia vs MCH) by delivered cost per kg.',
        'Pricing a long-term hydrogen supply contract for a steel or chemical plant.',
        'Explaining to a board why a hydrogen project needs policy support to start.'
      ],
      interview: [
        { q: 'Why is ammonia attractive as a carrier?', a: 'It is dense, liquid at a mild −33 °C, already shipped worldwide with known safety rules, and some users (power plants, fertiliser) can use it directly without cracking.' },
        { q: 'What is the “price gap” and how is it closed?', a: 'The difference between the delivered cost of low-carbon hydrogen and the fossil option it replaces. It is closed by premium buyers, long offtake contracts and policy support that pays part of the difference.' }
      ]
    }
  });
})();
