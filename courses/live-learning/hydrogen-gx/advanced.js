/* Hydrogen & Decarbonisation track: Advanced (level 'adv'). Regulation, risk and digital/AI use cases:
 * carbon pricing (allowances, levies, border charges), hydrogen safety with a project risk register, and
 * AI-driven electrolyser scheduling.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose step range covers the step,
 * and each step's run() sets every changing value). Every number on stage comes from the fixed data at the
 * top of each lesson, and a check throws if it drifts. Prices are rounded example values.
 * Every class and id starts with hgx- (CSS: core.css shared + advanced.css).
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
    var V = o.vis || {}, ids = Object.keys(V), E = o.each;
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
          if (E) E(a, k);
          if (s.run) s.run(a, k);
        }
      };
    });
    delete o.vis; delete o.each;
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
  var TONES = 'gray blue green red amber purple';
  var S = [];

  /* ======================= 7. Carbon pricing ======================= */
  var N7 = notes('hgx-carbon-price', [
    ['h', '# Carbon Pricing: Allowances, Levies, Borders'],
    ['ex', 'Example: Kurogane Metals, one plant'],
    ['', ''],
    ['ht', '# Two kinds of price'],
    ['tax', '- Tax or levy: the price is fixed, tonnes float'],
    ['ets', '- ETS: the cap is fixed, the price floats'],
    ['', ''],
    ['he', '# How an ETS bill works'],
    ['all', '- 1 allowance = 1 t CO2; some are given free'],
    ['gap', '- Shortfall = emissions − free allowances'],
    ['buy', '- Buy the shortfall at the market price'],
    ['', ''],
    ['hd', '# Abate or buy?'],
    ['ab', '- Abate when it costs less per tonne than the price'],
    ['wait', '- Costlier options wait for a higher price or support'],
    ['', ''],
    ['hb', '# Borders and Japan'],
    ['cbam', '- EU CBAM: importers pay for embedded CO2'],
    ['gx', '- Japan GX-ETS: mandatory for large emitters, FY2026'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Compare every option with the carbon price']
  ]);
  /* kt CO2, ¥ per tonne; costs in ¥ million */
  var M7 = { emit: 300, free: 240, price: 4000, hr: [20, 2500], h2: 60000 };
  var M7_GAP = M7.emit - M7.free;
  var M7_BUY = M7_GAP * M7.price / 1000;
  var M7_HR = M7.hr[0] * M7.hr[1] / 1000;
  var M7_REST = (M7_GAP - M7.hr[0]) * M7.price / 1000;
  var M7_MIX = M7_HR + M7_REST;
  var M7_SAVE = M7_BUY - M7_MIX;
  if (M7_GAP !== 60 || M7_BUY !== 240 || M7_HR !== 50 || M7_REST !== 160 || M7_MIX !== 210 || M7_SAVE !== 30) throw new Error('hgx-carbon-price: data drifted');
  var pc7 = function (v) { return Math.round(v / M7.emit * 1000) / 10; };
  var ex7 = function (a, html) { a.text('hgx-a1-ex', html); };
  S.push(lesson({
    level: 'adv', id: 'hgx-carbon-price', title: 'Carbon Pricing: Allowances, Levies and Border Charges', pillar: 'Regulation', file: 'carbon-price.md',
    tag: 'A carbon price turns every tonne into yen: <b>abate</b> when it is cheaper than the price, <b>buy</b> when it is not.',
    code: N7.code,
    html:
      card('hgx-a1-co', 10, 10, 300, 'gray', '<div class="hd">Kurogane Metals (example)</div>' +
        field('hgx-a1-f0', 'Verified emissions', M7.emit + ' kt') +
        field('hgx-a1-f1', 'Free allowances', M7.free + ' kt') +
        field('hgx-a1-f2', 'Shortfall', M7_GAP + ' kt') +
        field('hgx-a1-f3', 'Allowance price', '¥' + fmt(M7.price) + ' / t') +
        field('hgx-a1-f4', 'Carbon cost', '¥' + M7_BUY + 'M')) +
      card('hgx-a1-ex', 330, 10, 460, 'blue', '', 96) +
      card('hgx-a1-bars', 10, 228, 300, 'amber', '<div class="hd">Tonnes, kt CO2 a year</div>' +
        hrow('hgx-a1-r0', 'Emissions', pc7(M7.emit), M7.emit, 'red') +
        hrow('hgx-a1-r1', 'Free allowances', pc7(M7.free), M7.free, 'green') +
        hrow('hgx-a1-r2', 'Shortfall', pc7(M7_GAP), M7_GAP, 'amber')) +
      card('hgx-a1-opt', 330, 114, 460, 'purple', '<div class="hd">Options, cost per tonne cut</div>' +
        field('hgx-a1-o0', fill('Heat recovery, {t} kt', { t: M7.hr[0] }), '¥' + fmt(M7.hr[1]) + ' · do it') +
        field('hgx-a1-o1', 'Hydrogen burner', '¥' + fmt(M7.h2) + ' · not yet')) +
      card('hgx-a1-cost', 330, 226, 460, 'green', '<div class="hd">Yearly carbon bill, ¥ million</div>' +
        field('hgx-a1-c0', 'Buy every tonne', '¥' + M7_BUY + 'M') +
        field('hgx-a1-c1', fill('Abate {t} kt + buy {r} kt', { t: M7.hr[0], r: M7_GAP - M7.hr[0] }), fill('¥{a}M + ¥{b}M = ¥{c}M', { a: M7_HR, b: M7_REST, c: M7_MIX })) +
        field('hgx-a1-c2', 'Saved', '¥' + M7_SAVE + 'M')) +
      moral('hgx-a1-moral', 'Abate when it is cheaper than the price; buy when it is not'),
    vis: {
      'hgx-a1-ex': [0, 7], 'hgx-a1-co': 1, 'hgx-a1-f0': 1, 'hgx-a1-bars': 1, 'hgx-a1-r0': 1, 'hgx-a1-f1': 2, 'hgx-a1-f2': 2, 'hgx-a1-r1': 2, 'hgx-a1-r2': 2,
      'hgx-a1-f3': 3, 'hgx-a1-f4': 3, 'hgx-a1-opt': 4, 'hgx-a1-o0': 4, 'hgx-a1-cost': 3, 'hgx-a1-c0': 3, 'hgx-a1-c1': 5, 'hgx-a1-c2': 5,
      'hgx-a1-o1': 6, 'hgx-a1-moral': 8
    },
    each: function (a, k) { a.text('hgx-a1-f4v', '¥' + (k >= 5 ? M7_MIX : M7_BUY) + 'M'); },
    steps: [
      { line: N7.at('h', 'ht', 'tax', 'ets'), say: 'A <b>carbon price</b> puts a yen value on each tonne. A tax or levy fixes the price; an emissions trading scheme (<b>ETS</b>) fixes the total and lets the price float.',
        run: function (a) { ex7(a, '<div class="hd">Price or quantity</div><b>Levy</b>: ¥ per tonne is known, total tonnes are not. <b>ETS</b>: total tonnes (the cap) are known, the price is set by trading.'); }, wait: 4200 },
      { line: N7.at('ex', 'he', 'all'), say: fill('Meet <b>Kurogane Metals</b>. Its verified emissions are <b>{e} kt</b> a year. Under an ETS it must hand in one <b>allowance</b> per tonne.', { e: M7.emit }),
        run: function (a) { ex7(a, '<div class="hd">Allowances</div>One allowance = permission to emit 1 t CO2. Each year the company surrenders as many allowances as it emitted.'); } },
      { line: N7.at('gap'), say: fill('The scheme gives it <b>{f} kt</b> of free allowances, based on a benchmark for its industry. The <b>shortfall</b> is {e} − {f} = <b>{g} kt</b>.', { f: M7.free, e: M7.emit, g: M7_GAP }),
        run: function (a) { ex7(a, '<div class="hd">Free allocation</div>Efficient plants get close to what they need; inefficient ones fall short. Free shares usually shrink year by year.'); } },
      { line: N7.at('buy'), say: fill('It buys the shortfall at <b>¥{p}</b> a tonne: {g},000 t × ¥{p} = <b>¥{b}M</b> a year. That cost now sits in every budget meeting.', { p: fmt(M7.price), g: M7_GAP, b: M7_BUY }),
        run: function (a) { ex7(a, '<div class="hd">The carbon bill</div>' + fill('{g} kt short × ¥{p} per tonne = ¥{b} million. Emit less and the bill falls; emit more and it grows.', { g: M7_GAP, p: fmt(M7.price), b: M7_BUY })); a.flash('hgx-a1-f4'); } },
      { line: N7.at('hd', 'ab'), say: fill('Engineers find <b>heat recovery</b> that cuts {t} kt at ¥{c} a tonne. That is cheaper than ¥{p}, so it pays to abate.', { t: M7.hr[0], c: fmt(M7.hr[1]), p: fmt(M7.price) }),
        run: function (a) { ex7(a, '<div class="hd">The rule</div>' + fill('If abating costs less per tonne than the allowance price, abate. ¥{c} < ¥{p}: do it.', { c: fmt(M7.hr[1]), p: fmt(M7.price) })); } },
      { line: N7.at('ab'), say: fill('New bill: ¥{a}M to abate + {r} kt × ¥{p} = ¥{b}M. Total <b>¥{m}M</b>, which saves <b>¥{s}M</b> a year against buying every tonne.', { a: M7_HR, r: M7_GAP - M7.hr[0], p: fmt(M7.price), b: M7_REST, m: M7_MIX, s: M7_SAVE }),
        run: function (a) { ex7(a, '<div class="hd">Abate + buy</div>' + fill('Buying all: ¥{x}M. Abate {t} kt, buy the rest: ¥{m}M. Saved: ¥{s}M a year.', { x: M7_BUY, t: M7.hr[0], m: M7_MIX, s: M7_SAVE })); a.flash('hgx-a1-c2'); }, wait: 4400 },
      { line: N7.at('wait'), say: fill('A <b>hydrogen burner</b> would cut more, but at ¥{h} a tonne. Buying allowances is far cheaper today, so it waits for a higher price or <b>policy support</b>.', { h: fmt(M7.h2) }),
        run: function (a) { ex7(a, '<div class="hd">Not yet</div>' + fill('¥{h} > ¥{p}. Deep cuts like hydrogen need a rising carbon price, a customer premium or support that pays part of the gap.', { h: fmt(M7.h2), p: fmt(M7.price) })); } },
      { line: N7.at('hb', 'cbam', 'gx'), say: 'Prices also travel across borders. The EU’s <b>CBAM</b> makes importers pay for the CO2 embedded in goods such as steel. Japan’s <b>GX-ETS</b> becomes mandatory for large emitters from FY2026.',
        run: function (a) { ex7(a, '<div class="hd">Borders and Japan</div>CBAM covers steel, cement, aluminium, fertilisers, hydrogen and electricity. In Japan, the GX-ETS started as a voluntary scheme in the GX League and now covers large emitters by law.'); }, wait: 4400 },
      { line: N7.at('hk', 'k'), say: 'With a carbon price every option gets a fair test: <b>abate when it is cheaper than the price, buy when it is not</b>, and review as the price rises.' }
    ]
  }));

  /* ======================= 8. Safety and project risk ======================= */
  var N8 = notes('hgx-safety-risk', [
    ['h', '# Hydrogen Safety and Project Risk'],
    ['ex', 'Example: Nagisa H2, a 20 MW electrolyser project'],
    ['', ''],
    ['hp', '# Hydrogen is different, not worse'],
    ['lt', '- Lightest gas: rises and spreads out fast'],
    ['fl', '- Burns at 4–75% in air; tiny ignition energy'],
    ['inv', '- Flame almost invisible in daylight; no smell'],
    ['emb', '- Can make some steels brittle'],
    ['', ''],
    ['hr', '# Project risk register'],
    ['sc', '- Score = likelihood (1–3) × impact (1–3)'],
    ['off', '- R1 offtake, R2 power price: long contracts'],
    ['ely', '- R3 electrolyser output: performance warranty'],
    ['res', '- R4 policy, R5 leak and fire: monitor and control'],
    ['', ''],
    ['hs', '# Safety layers'],
    ['lay', '- Prevent leaks, detect, ventilate, isolate, keep ignition away'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Every risk has an owner, a control and a score']
  ]);
  /* [label, likelihood before, impact before, likelihood after, impact after, tone of dot] */
  var R8 = [['R1', 3, 3, 1, 3], ['R2', 3, 2, 1, 2], ['R3', 2, 2, 1, 2], ['R4', 2, 3, 2, 3], ['R5', 1, 3, 1, 3]];
  var R8_NAME = ['Offtaker walks away', 'Power price spikes', 'Electrolyser underperforms', 'Policy support changes', 'Leak and fire'];
  var R8_B = R8.reduce(function (s, r) { return s + r[1] * r[2]; }, 0);
  var R8_A = R8.reduce(function (s, r) { return s + r[3] * r[4]; }, 0);
  var R8_P = Math.round((1 - R8_A / R8_B) * 100);
  if (R8_B !== 28 || R8_A !== 16 || R8_P !== 43) throw new Error('hgx-safety-risk: data drifted');
  var G8 = { x0: 430, y0: 34, cw: 118, ch: 86, dx: [12, 12, 62, 38, 62], dy: 26 };
  var pos8 = function (i, after) {
    var r = R8[i], L = after ? r[3] : r[1], M = after ? r[4] : r[2];
    return [G8.x0 + (M - 1) * G8.cw + G8.dx[i], G8.y0 + (3 - L) * G8.ch + G8.dy];
  };
  var cells8 = '';
  [3, 2, 1].forEach(function (L, row) {
    [1, 2, 3].forEach(function (M, col) {
      var s = L * M, tone = s >= 6 ? 'red' : s >= 3 ? 'amber' : 'green';
      cells8 += I('hgx-a2-g' + row + col, G8.x0 + col * G8.cw, G8.y0 + row * G8.ch, '<span class="hgx-a2-sc">' + s + '</span>',
        { w: G8.cw - 4, h: G8.ch - 4, cls: 'hgx-a2-cell ' + tone + ' hidden' });
    });
  });
  var dots8 = R8.map(function (r, i) { var p = pos8(i, false); return I('hgx-a2-d' + i, p[0], p[1], r[0], { w: 36, h: 32, cls: 'hgx-a2-dot hidden' }); }).join('');
  var legend8 = R8.map(function (r, i) { return '<span class="hgx-a2-lg"><b>' + r[0] + '</b> ' + R8_NAME[i] + '</span>'; }).join('');
  var GRID8 = ['hgx-a2-ax0', 'hgx-a2-ax1', 'hgx-a2-ax2', 'hgx-a2-ax3', 'hgx-a2-ax4'];
  [0, 1, 2].forEach(function (r) { [0, 1, 2].forEach(function (c) { GRID8.push('hgx-a2-g' + r + c); }); });
  var vis8 = { 'hgx-a2-pr': [0, 3], 'hgx-a2-p0': [0, 3], 'hgx-a2-p1': [1, 3], 'hgx-a2-p2': [2, 3], 'hgx-a2-p3': 3, 'hgx-a2-leg': [4, 6], 'hgx-a2-score': 4, 'hgx-a2-s0': 4,
    'hgx-a2-s1': 6, 'hgx-a2-s2': 6, 'hgx-a2-lay': 7, 'hgx-a2-moral': 8 };
  GRID8.forEach(function (id) { vis8[id] = 4; });
  R8.forEach(function (r, i) { vis8['hgx-a2-d' + i] = 4; });
  var place8 = function (a, k) {
    R8.forEach(function (r, i) {
      var moved = (i <= 1 && k >= 5) || (i === 2 && k >= 6);
      var p = pos8(i, moved);
      a.move('hgx-a2-d' + i, p[0], p[1]);
      a.rm('hgx-a2-d' + i, 'hgx-a2-done'); if (moved) a.add('hgx-a2-d' + i, 'hgx-a2-done');
    });
  };
  S.push(lesson({
    level: 'adv', id: 'hgx-safety-risk', title: 'Hydrogen Safety and Project Risk', pillar: 'Risk', file: 'safety-risk.md',
    tag: 'Hydrogen is <b>different, not worse</b>: design for its properties, and give every project risk an <b>owner, a control and a score</b>.',
    code: N8.code,
    html:
      card('hgx-a2-pr', 10, 10, 390, 'red', '<div class="hd">Hydrogen’s properties → the control</div>' +
        field('hgx-a2-p0', 'Lightest gas, rises fast', 'vent at the top') +
        field('hgx-a2-p1', 'Burns at 4–75% in air', 'no sparks, detectors') +
        field('hgx-a2-p2', 'Flame hard to see, no smell', 'flame + gas sensors') +
        field('hgx-a2-p3', 'Embrittles some steels', 'right materials')) +
      box('hgx-a2-ax0', 380, G8.y0 + 0 * G8.ch + 34, 46, 'High', 'hgx-a2-ax') +
      box('hgx-a2-ax1', 380, G8.y0 + 1 * G8.ch + 34, 46, 'Med', 'hgx-a2-ax') +
      box('hgx-a2-ax2', 380, G8.y0 + 2 * G8.ch + 34, 46, 'Low', 'hgx-a2-ax') +
      box('hgx-a2-ax3', G8.x0, 8, 354, 'Likelihood ↕ · Impact ↔ (low → high)', 'hgx-a2-ax') +
      box('hgx-a2-ax4', G8.x0, G8.y0 + 3 * G8.ch + 2, 354, 'Low · Med · High impact', 'hgx-a2-ax') +
      cells8 + dots8 +
      card('hgx-a2-leg', 10, 10, 350, 'purple', '<div class="hd">Risk register: Nagisa H2 (example)</div><div class="hgx-a2-lgs">' + legend8 + '</div>') +
      card('hgx-a2-score', 10, 240, 350, 'amber', '<div class="hd">Total risk score</div>' +
        field('hgx-a2-s0', 'Before controls', String(R8_B)) +
        field('hgx-a2-s1', 'After controls', String(R8_A)) +
        field('hgx-a2-s2', 'Reduction', R8_P + '%')) +
      card('hgx-a2-lay', 10, 10, 350, 'green', '<div class="hd">Safety layers</div><div class="hgx-chips"><span class="chip green">Prevent: good seals, tested joints</span> <span class="chip blue">Detect: gas and flame sensors</span> <span class="chip amber">Ventilate: open roofs, vents up high</span> <span class="chip purple">Isolate: auto shut-off valves</span> <span class="chip red">Japan: High Pressure Gas Safety Act</span></div>') +
      moral('hgx-a2-moral', 'Every risk has an owner, a control and a score'),
    vis: vis8,
    each: place8,
    steps: [
      { line: N8.at('h', 'hp', 'lt'), say: 'Hydrogen is <b>different, not worse</b> than other fuels. It is the lightest gas, so a leak rises and spreads out fast: vent buildings at the <b>top</b>.' },
      { line: N8.at('fl'), say: 'It burns across a <b>wide range</b>, about 4% to 75% in air, and needs very little energy to ignite. Keep sparks away and detect leaks early.' },
      { line: N8.at('inv'), say: 'A hydrogen flame is <b>almost invisible</b> in daylight, and the gas has no smell. People cannot see or smell a problem, so <b>sensors</b> do it.' },
      { line: N8.at('emb'), say: 'Hydrogen can make some steels <b>brittle</b> over time. Pipes, valves and tanks need materials rated for hydrogen and regular inspection.' },
      { line: N8.at('ex', 'hr', 'sc'), say: fill('Now the project view. <b>Nagisa H2</b> scores five risks: likelihood × impact, 1 to 3 each. Before any controls the total is <b>{b}</b>.', { b: R8_B }), wait: 4200 },
      { line: N8.at('off'), say: 'The two red risks are commercial. A <b>long offtake contract</b> fixes the buyer, and a fixed-price power purchase agreement (<b>PPA</b>) fixes the power price. Both move to low likelihood.',
        run: function (a) { a.flash('hgx-a2-d0 hgx-a2-d1'); }, wait: 4400 },
      { line: N8.at('ely'), say: fill('A <b>performance warranty</b> from the electrolyser maker covers R3. The total score falls from {b} to <b>{f}</b>, {p}% lower.', { b: R8_B, f: R8_A, p: R8_P }),
        run: function (a) { a.flash('hgx-a2-s1'); } },
      { line: N8.at('res', 'hs', 'lay'), say: 'R4 and R5 stay where they are: policy is <b>monitored</b>, and leaks are kept rare by layers of safety. In Japan, hydrogen equipment falls under the <b>High Pressure Gas Safety Act</b>.', wait: 4400 },
      { line: N8.at('hk', 'k'), say: 'Design for hydrogen’s properties, and run the project from a register where <b>every risk has an owner, a control and a score</b>.' }
    ]
  }));

  /* ======================= 9. AI for electrolyser scheduling ======================= */
  var N9 = notes('hgx-ai-dispatch', [
    ['h', '# AI for Decarbonisation: Smarter Electrolyser Runs'],
    ['ex', 'Example: 5.2 MW electrolyser, 100 kg H2 per hour'],
    ['', ''],
    ['hp', '# The problem'],
    ['pw', '- Power is the biggest cost of green hydrogen'],
    ['flat', '- Run all 24 hours: pay the average price'],
    ['fix', '- Fixed costs (plant, staff) per kg come on top'],
    ['', ''],
    ['ha', '# The AI step'],
    ['fc', '- Forecast tomorrow’s price from weather and demand'],
    ['run', '- Run only in the 4 cheapest of 6 blocks'],
    ['tr', '- Trade-off: fewer kg, so fixed cost per kg rises'],
    ['', ''],
    ['hg', '# Guardrails'],
    ['gr', '- Forecasts miss: keep a fallback rule and a buffer tank'],
    ['oth', '- Other uses: meter anomalies, invoice reading, maintenance'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- AI pays when it changes a decision, with a guardrail']
  ]);
  /* six 4-hour blocks, forecast price ¥ per kWh */
  var M9 = { p: [9, 6, 5, 12, 16, 12], kwh: 52, kgh: 100, blk: 4, fixed: 240000, run: 4 };
  var M9_ORDER = M9.p.map(function (v, i) { return i; }).sort(function (x, y) { return M9.p[x] - M9.p[y] || x - y; });
  var M9_ON = M9_ORDER.slice(0, M9.run);
  var M9_AVG = M9.p.reduce(function (s, v) { return s + v; }, 0) / M9.p.length;
  var M9_SAVG = M9_ON.reduce(function (s, i) { return s + M9.p[i]; }, 0) / M9.run;
  var M9_KG = [M9.p.length * M9.blk * M9.kgh, M9.run * M9.blk * M9.kgh];
  var M9_PW = [M9.kwh * M9_AVG, M9.kwh * M9_SAVG];
  var M9_FX = [M9.fixed / M9_KG[0], M9.fixed / M9_KG[1]];
  var M9_TOT = [M9_PW[0] + M9_FX[0], M9_PW[1] + M9_FX[1]];
  if (M9_AVG !== 10 || M9_SAVG !== 8 || M9_KG.join() !== '2400,1600' || M9_PW.join() !== '520,416' || M9_FX.join() !== '100,150' ||
    M9_TOT.join() !== '620,566' || M9_ON.join() !== '2,1,0,3') throw new Error('hgx-ai-dispatch: data drifted');
  var C9 = { x0: 36, bw: 50, gap: 20, base: 196, k: 9.5 };
  var bars9 = M9.p.map(function (v, i) {
    var x = C9.x0 + i * (C9.bw + C9.gap), h = v * C9.k, y = C9.base - h;
    return '<rect id="hgx-a3-b' + i + '" class="hgx-bar hgx-b-gray" x="' + x + '" y="' + y + '" width="' + C9.bw + '" height="' + h + '"/>' +
      '<text class="hgx-val" x="' + (x + C9.bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle">¥' + v + '</text>' +
      '<text class="hgx-tick" x="' + (x + C9.bw / 2) + '" y="' + (C9.base + 16) + '" text-anchor="middle">' + (i * 4) + '–' + (i * 4 + 4) + 'h</text>';
  }).join('');
  var avgY = C9.base - M9_AVG * C9.k;
  var maxT = Math.max(M9_TOT[0], M9_TOT[1]);
  var tone9 = function (a, k) {
    M9.p.forEach(function (v, i) {
      var on = k >= 4 ? M9_ON.indexOf(i) >= 0 : k >= 1;
      a.rm('hgx-a3-b' + i, 'hgx-b-gray hgx-b-green hgx-b-blue hgx-b-ghost');
      a.add('hgx-a3-b' + i, k < 1 ? 'hgx-b-gray' : on ? (k >= 4 ? 'hgx-b-green' : 'hgx-b-blue') : 'hgx-b-ghost');
    });
    var s = k >= 4 ? 1 : 0;
    a.text('hgx-a3-f0v', (s ? M9.run * M9.blk : 24) + ' h');
    a.text('hgx-a3-f1v', fmt(M9_KG[s]) + ' kg');
    a.text('hgx-a3-f2v', '¥' + (s ? M9_SAVG : M9_AVG) + ' / kWh');
    a.text('hgx-a3-f3v', '¥' + M9_PW[s]);
    a.text('hgx-a3-f4v', '¥' + M9_FX[s]);
    a.text('hgx-a3-f5v', '¥' + M9_TOT[s]);
    a.rm('hgx-a3-run', TONES); a.add('hgx-a3-run', s ? 'green' : 'blue');
    a.text('hgx-a3-runh', s ? 'Smart run: 4 cheapest blocks' : 'Flat run: all 24 hours');
  };
  S.push(lesson({
    level: 'adv', id: 'hgx-ai-dispatch', title: 'AI for Decarbonisation: Smarter Electrolyser Runs', pillar: 'Digital & AI', file: 'ai-dispatch.md',
    tag: 'A price forecast lets an electrolyser <b>run when power is cheap</b>; the gain is real only after the <b>trade-offs and guardrails</b>.',
    code: N9.code,
    html:
      card('hgx-a3-ch', 10, 10, 480, 'gray', '<div class="hd">Forecast power price, ¥ per kWh, by 4-hour block</div>' +
        '<svg class="hgx-svg" width="456" height="214" viewBox="0 0 456 214" aria-hidden="true">' +
        '<line class="hgx-axis" x1="20" y1="' + C9.base + '" x2="456" y2="' + C9.base + '"/>' + bars9 +
        '<g id="hgx-a3-avg" class="hidden"><line class="hgx-line" x1="20" y1="' + avgY + '" x2="456" y2="' + avgY + '"/>' +
        '<text class="hgx-tick" x="452" y="' + (avgY - 6) + '" text-anchor="end">' + fill('average ¥{v}', { v: M9_AVG }) + '</text></g></svg>') +
      card('hgx-a3-run', 510, 10, 280, 'blue', '<div class="hd" id="hgx-a3-runh">Flat run: all 24 hours</div>' +
        field('hgx-a3-f0', 'Hours running', '24 h') +
        field('hgx-a3-f1', 'Hydrogen per day', fmt(M9_KG[0]) + ' kg') +
        field('hgx-a3-f2', 'Average power price', '¥' + M9_AVG + ' / kWh') +
        field('hgx-a3-f3', fill('Power per kg ({k} kWh)', { k: M9.kwh }), '¥' + M9_PW[0]) +
        field('hgx-a3-f4', 'Fixed cost per kg', '¥' + M9_FX[0]) +
        field('hgx-a3-f5', 'Total per kg', '¥' + M9_TOT[0])) +
      card('hgx-a3-cmp', 10, 270, 480, 'green', '<div class="hd">Cost per kg of hydrogen</div>' +
        hrow('hgx-a3-c0', 'Flat run, 24 h', Math.round(M9_TOT[0] / maxT * 1000) / 10, '¥' + M9_TOT[0], 'blue') +
        hrow('hgx-a3-c1', 'Smart run, 16 h', Math.round(M9_TOT[1] / maxT * 1000) / 10, '¥' + M9_TOT[1], 'green')) +
      card('hgx-a3-gr', 510, 252, 280, 'amber', '<div class="hd">Guardrails</div><div class="hgx-chips">' +
        chip('hgx-a3-g0', 'amber', 'Forecast misses: fall back to a simple rule') + chip('hgx-a3-g1', 'blue', 'Buffer tank keeps the buyer supplied') +
        chip('hgx-a3-g2', 'purple', 'Operator approves the plan') + '</div>') +
      card('hgx-a3-oth', 510, 252, 280, 'purple', '<div class="hd">Other AI uses in GX</div><div class="hgx-chips">' +
        '<span class="chip red">Meter anomaly alerts</span><span class="chip blue">Reading invoices for Scope 3</span><span class="chip green">Predictive maintenance</span><span class="chip gray">Matching supplier data</span></div>') +
      moral('hgx-a3-moral', 'AI pays when it changes a decision, with a guardrail'),
    vis: {
      'hgx-a3-ch': 0, 'hgx-a3-run': 1, 'hgx-a3-f0': 1, 'hgx-a3-f1': 1, 'hgx-a3-f2': 1, 'hgx-a3-f3': 1, 'hgx-a3-avg': [1, 3],
      'hgx-a3-f4': 2, 'hgx-a3-f5': 2, 'hgx-a3-cmp': 2, 'hgx-a3-c0': 2, 'hgx-a3-c1': 5,
      'hgx-a3-gr': [6, 6], 'hgx-a3-g0': 6, 'hgx-a3-g1': 6, 'hgx-a3-g2': 6, 'hgx-a3-oth': 7, 'hgx-a3-moral': 8
    },
    each: tone9,
    steps: [
      { line: N9.at('h', 'ex', 'hp', 'pw'), say: 'For green hydrogen, <b>electricity</b> is the biggest running cost. Power prices change through the day, and this chart shows tomorrow’s forecast in six 4-hour blocks.' },
      { line: N9.at('flat'), say: fill('Run all 24 hours and you pay the <b>average</b>: ¥{a} per kWh. At {k} kWh per kg, power costs <b>¥{p} per kg</b>.', { a: M9_AVG, k: M9.kwh, p: M9_PW[0] }) },
      { line: N9.at('fix'), say: fill('Fixed costs (the plant, staff, upkeep) are ¥{f} a day. Spread over {kg} kg that adds ¥{x}: <b>¥{t} per kg</b> in total.', { f: fmt(M9.fixed), kg: fmt(M9_KG[0]), x: M9_FX[0], t: M9_TOT[0] }) },
      { line: N9.at('ha', 'fc'), say: 'A machine-learning model <b>forecasts</b> tomorrow’s prices from weather (solar and wind output), demand and past prices. The forecast is only useful if it changes what we do.',
        run: function (a) { a.flash('hgx-a3-ch'); }, wait: 4200 },
      { line: N9.at('run'), say: fill('So the scheduler runs only in the <b>4 cheapest blocks</b>. The average price falls to ¥{s}, and power per kg to <b>¥{p}</b>.', { s: M9_SAVG, p: M9_PW[1] }) },
      { line: N9.at('tr'), say: fill('The trade-off: {kg} kg instead of {kf}, so fixed cost per kg rises to ¥{x}. Total <b>¥{t}</b>, still ¥{d} per kg cheaper than the flat run.', { kg: fmt(M9_KG[1]), kf: fmt(M9_KG[0]), x: M9_FX[1], t: M9_TOT[1], d: M9_TOT[0] - M9_TOT[1] }), wait: 4400 },
      { line: N9.at('hg', 'gr'), say: 'Forecasts miss. Good systems keep a <b>fallback rule</b>, a <b>buffer tank</b> so the buyer still gets hydrogen, and an operator who approves the plan.' },
      { line: N9.at('oth'), say: 'The same pattern helps elsewhere in GX: <b>anomaly alerts</b> on meters, AI that <b>reads invoices</b> for Scope 3 data, and predictive maintenance.' },
      { line: N9.at('hk', 'k'), say: 'AI is worth it when it <b>changes a decision</b> (here, when to run) and when a guardrail covers the day the forecast is wrong.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hgx-carbon-price': {
      facts: [
        ['Carbon tax / levy', 'A fixed charge per tonne of CO2; the price is certain, the cut is not'],
        ['ETS (cap and trade)', 'A cap on total emissions split into tradable allowances; the cut is certain, the price is not'],
        ['Free allocation', 'Allowances handed out for free, often by industry benchmark, to protect trade-exposed sectors'],
        ['Carbon leakage', 'Production moving to places with no carbon price, so emissions just move'],
        ['CBAM', 'The EU’s Carbon Border Adjustment Mechanism: importers pay for embedded CO2 in goods such as steel, cement, aluminium, fertilisers, hydrogen and electricity'],
        ['GX-ETS', 'Japan’s emissions trading scheme: started as a voluntary scheme in the GX League, mandatory for large emitters from FY2026']
      ],
      pitfalls: [
        'Comparing abatement cost with today’s carbon price only, when the price is expected to rise over the asset’s life.',
        'Treating free allowances as “free”: each one could be sold, so using it has a real cost.',
        'Ignoring embedded emissions in exports to markets with border charges.',
        'Counting a cut twice: once as saved allowances and again as a sold credit.'
      ],
      uses: [
        'Setting an internal carbon price so every investment case includes the cost of CO2.',
        'Deciding each year how many allowances to buy, hold or sell.',
        'Preparing the embedded-emissions data an EU importer asks for.'
      ],
      interview: [
        { q: 'When should a company abate rather than buy allowances?', a: 'When the cost per tonne of the measure is lower than the expected allowance price over its life. Measures that cost more wait, unless a customer premium or policy support closes the gap.' },
        { q: 'What is the difference between a carbon levy and an ETS?', a: 'A levy fixes the price and lets the amount of cutting vary; an ETS fixes the total amount (the cap) and lets the price vary through trading.' }
      ]
    },
    'hgx-safety-risk': {
      facts: [
        ['Flammability range', 'Hydrogen burns at roughly 4–75% by volume in air, much wider than natural gas'],
        ['Buoyancy', 'Hydrogen is the lightest gas and rises quickly; leaks outdoors spread out fast'],
        ['Hydrogen embrittlement', 'Hydrogen entering some metals makes them brittle; needs suitable materials and inspection'],
        ['Risk score', 'Likelihood × impact on an agreed scale; used to rank risks and track controls'],
        ['Residual risk', 'The risk left after controls; must be accepted by a named owner'],
        ['High Pressure Gas Safety Act', 'The Japanese law (高圧ガス保安法) that governs high-pressure gas equipment, including hydrogen']
      ],
      pitfalls: [
        'Treating a risk register as a one-off document instead of reviewing it every month.',
        'Lowering a score without a real control behind it.',
        'Placing hydrogen vents or sensors low down, where gas does not collect.',
        'Using ordinary steels in high-pressure hydrogen service without checking embrittlement.'
      ],
      uses: [
        'A project steering meeting that reviews the top risks and their owners.',
        'A bank’s due diligence before lending to a hydrogen plant.',
        'Site safety design: zones, ventilation and sensor placement.'
      ],
      interview: [
        { q: 'Is hydrogen more dangerous than natural gas?', a: 'It is different: it ignites more easily across a wider range, and its flame is hard to see, but it rises and spreads out very fast. With the right design, detection and ventilation it is handled safely in industry every day.' },
        { q: 'How do you reduce offtake risk for a hydrogen project?', a: 'Sign a long-term offtake contract with a creditworthy buyer before final investment, often with a minimum volume, so revenue is predictable and lenders will finance the plant.' }
      ]
    },
    'hgx-ai-dispatch': {
      facts: [
        ['Electrolyser dispatch', 'Choosing when an electrolyser runs, usually by power price or renewable output'],
        ['Capacity factor', 'Hours a plant actually runs ÷ hours in the period; low capacity factor spreads fixed cost over fewer kg'],
        ['Price forecast', 'A model’s estimate of future power prices from weather, demand and history'],
        ['Fallback rule', 'A simple rule the system uses when the forecast is missing or clearly wrong'],
        ['Anomaly detection', 'Flagging meter readings that break the usual pattern, such as a stuck or doubled meter'],
        ['Document AI', 'Extracting fields such as fuel litres or kWh from invoices and delivery notes']
      ],
      pitfalls: [
        'Optimising power cost alone and forgetting fixed cost per kg.',
        'Trusting a forecast with no fallback when it fails.',
        'Promising a buyer a steady supply while the plant runs in bursts, with no storage.',
        'Letting AI-extracted invoice data into the inventory with no sample check.'
      ],
      uses: [
        'Scheduling electrolysers or electric boilers around cheap and clean hours.',
        'Finding broken meters before they spoil a month of carbon data.',
        'Reading thousands of supplier invoices for Scope 3 activity data.'
      ],
      interview: [
        { q: 'Why not run the electrolyser only in the single cheapest block?', a: 'Fixed costs are paid every day, so fewer running hours means a higher fixed cost per kg. The best plan balances cheaper power against lower output, and must still meet the buyer’s demand.' },
        { q: 'What guardrails would you put around an AI scheduler?', a: 'A fallback rule when the forecast is missing or out of range, a buffer of stored hydrogen for the buyer, operator approval of the daily plan, and monitoring of forecast error.' }
      ]
    }
  });
})();
