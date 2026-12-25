/* Hydrogen & Decarbonisation track: Real world (level 'pro'). A client project (a glass furnace switching
 * part of its gas to hydrogen), the Japan GX and hydrogen market, and a supplier's 30% cut planned with a
 * marginal abatement cost curve (MACC).
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps find their lines by key (N.at('key')).
 * Every step paints its full end state (lesson() shows exactly the items whose step range covers the step,
 * and each step's run() sets every changing value). Every number on stage comes from the fixed data at the
 * top of each lesson, and a check throws if it drifts. Japan policy facts are stated as of 2026; companies,
 * people and project figures are fictional examples. Every class and id starts with hgx- (realworld.css). */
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
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];

  /* ======================= 10. Client case: a furnace switches to hydrogen ======================= */
  var N10 = notes('hgx-furnace-case', [
    ['h', '# Client Case: A Furnace Switches to Hydrogen'],
    ['ex', 'Client: Seto Glassworks (example), one glass furnace'],
    ['', ''],
    ['hb', '# Brief and baseline'],
    ['ask', '- Car-maker customer asks for −30% CO2 by 2030'],
    ['base', '- 200,000 GJ gas × 0.05 t/GJ = 10,000 t a year'],
    ['', ''],
    ['ho', '# Options screened'],
    ['opt', '- Electric melting: boost only; CCS: too small; H2 blend: go'],
    ['', ''],
    ['hp', '# Phase 1 design'],
    ['p1', '- 30% of heat from hydrogen = 60,000 GJ = 500 t H2'],
    ['cut', '- CO2 cut: 3,000 t a year = the 30% asked for'],
    ['', ''],
    ['hc', '# Business case'],
    ['cost', '- Extra fuel cost ¥210M a year = ¥70,000 per t'],
    ['gap', '- Allowances ¥12M + support ¥150M + premium ¥36M'],
    ['net', '- Net cost ¥12M a year = ¥4,000 per t'],
    ['', ''],
    ['hr', '# Plan and risks'],
    ['plan', '- Burner trial, supply contract, permits, glass tests'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Sell the gap, not the technology']
  ]);
  /* heat in GJ, factor t CO2/GJ ×100, gas ¥/GJ, hydrogen ¥/kg and GJ/kg ×1000, money in ¥ million */
  var M10 = { heat: 200000, f100: 5, ask: 30, share: 30, gas: 1500, h2kg: 600, gjkg1000: 120, cprice: 4000, sup: 2500, prem: 36 };
  var M10_BASE = M10.heat * M10.f100 / 100;
  var M10_GJ = M10.heat * M10.share / 100;
  var M10_KG = M10_GJ * 1000 / M10.gjkg1000;
  var M10_H2GJ = M10.h2kg * 1000 / M10.gjkg1000;
  var M10_CUT = M10_GJ * M10.f100 / 100;
  var M10_CUTP = Math.round(M10_CUT / M10_BASE * 100);
  var M10_EXTRA = (M10_H2GJ - M10.gas) * M10_GJ / 1e6;
  var M10_PERT = M10_EXTRA * 1e6 / M10_CUT;
  var M10_ALW = M10_CUT * M10.cprice / 1e6;
  var M10_SUP = M10.sup * M10_GJ / 1e6;
  var M10_NET = M10_EXTRA - M10_ALW - M10_SUP - M10.prem;
  var M10_NETT = M10_NET * 1e6 / M10_CUT;
  if (M10_BASE !== 10000 || M10_GJ !== 60000 || M10_KG !== 500000 || M10_H2GJ !== 5000 || M10_CUT !== 3000 || M10_CUTP !== 30 ||
    M10_EXTRA !== 210 || M10_PERT !== 70000 || M10_ALW !== 12 || M10_SUP !== 150 || M10_NET !== 12 || M10_NETT !== 4000) throw new Error('hgx-furnace-case: data drifted');
  /* waterfall: [label, from, to, tone] in ¥M */
  var W10 = [['Extra fuel', 0, M10_EXTRA, 'red'], ['Allowances', M10_EXTRA - M10_ALW, M10_EXTRA, 'green'], ['Support', M10_EXTRA - M10_ALW - M10_SUP, M10_EXTRA - M10_ALW, 'green'],
    ['Premium', M10_NET, M10_NET + M10.prem, 'green'], ['Net', 0, M10_NET, 'amber']];
  var W10_V = ['¥' + M10_EXTRA + 'M', '−¥' + M10_ALW + 'M', '−¥' + M10_SUP + 'M', '−¥' + M10.prem + 'M', '¥' + M10_NET + 'M'];
  var C10 = { x0: 18, bw: 62, gap: 24, base: 156, k: 0.62 };
  var wf10 = W10.map(function (w, i) {
    var x = C10.x0 + i * (C10.bw + C10.gap), y = C10.base - w[2] * C10.k, h = Math.max(2, (w[2] - w[1]) * C10.k);
    return '<g id="hgx-r1-w' + i + '" class="hidden"><rect class="hgx-bar hgx-b-' + w[3] + '" x="' + x + '" y="' + y + '" width="' + C10.bw + '" height="' + h + '"/>' +
      '<text class="hgx-val" x="' + (x + C10.bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle">' + W10_V[i] + '</text>' +
      '<text class="hgx-lbl" x="' + (x + C10.bw / 2) + '" y="' + (C10.base + 17) + '" text-anchor="middle">' + w[0] + '</text></g>';
  }).join('');
  var ex10 = function (a, html) { a.text('hgx-r1-ex', html); };
  S.push(lesson({
    level: 'pro', id: 'hgx-furnace-case', title: 'Client Case: A Glass Furnace Switches to Hydrogen', pillar: 'Client project', file: 'furnace-case.md',
    tag: 'A real project is a chain: <b>brief → baseline → options → design → business case</b>, and the hard part is closing the cost gap.',
    code: N10.code,
    html:
      card('hgx-r1-cl', 10, 10, 300, 'gray', '<div class="hd">Seto Glassworks (example)</div>' +
        field('hgx-r1-c0', 'Customer ask', fill('−{p}% CO2 by 2030', { p: M10.ask })) +
        field('hgx-r1-c1', 'Furnace heat (gas)', fmt(M10.heat) + ' GJ') +
        field('hgx-r1-c2', 'Gas factor (example)', (M10.f100 / 100) + ' t / GJ') +
        field('hgx-r1-c3', 'Baseline', fmt(M10_BASE) + ' t CO2')) +
      card('hgx-r1-ex', 330, 10, 460, 'blue', '', 96) +
      card('hgx-r1-opt', 330, 114, 460, 'purple', '<div class="hd">Options screened</div>' +
        field('hgx-r1-o0', 'Electric melting', 'boost only') +
        field('hgx-r1-o1', 'Carbon capture', 'site too small') +
        field('hgx-r1-o2', 'Hydrogen blend', 'go: Phase 1')) +
      card('hgx-r1-ph', 10, 196, 300, 'green', '<div class="hd">Phase 1 design</div>' +
        field('hgx-r1-p0', 'Heat from hydrogen', M10.share + '%') +
        field('hgx-r1-p1', 'That is', fmt(M10_GJ) + ' GJ') +
        field('hgx-r1-p2', 'Hydrogen needed', fmt(M10_KG / 1000) + ' t a year') +
        field('hgx-r1-p3', 'CO2 cut', fmt(M10_CUT) + ' t (−' + M10_CUTP + '%)')) +
      card('hgx-r1-wf', 330, 114, 460, 'amber', '<div class="hd">Business case, ¥ million a year</div>' +
        '<svg class="hgx-svg" width="436" height="178" viewBox="0 0 436 178" aria-hidden="true">' +
        '<line class="hgx-axis" x1="8" y1="' + C10.base + '" x2="436" y2="' + C10.base + '"/>' + wf10 + '</svg>') +
      moral('hgx-r1-moral', 'Sell the gap, not the technology'),
    vis: {
      'hgx-r1-ex': [0, 7], 'hgx-r1-cl': 0, 'hgx-r1-c0': 0, 'hgx-r1-c1': 1, 'hgx-r1-c2': 1, 'hgx-r1-c3': 1, 'hgx-r1-opt': [2, 4], 'hgx-r1-o0': 2, 'hgx-r1-o1': 2, 'hgx-r1-o2': 2,
      'hgx-r1-ph': 3, 'hgx-r1-p0': 3, 'hgx-r1-p1': 3, 'hgx-r1-p2': 3, 'hgx-r1-p3': 4,
      'hgx-r1-wf': 5, 'hgx-r1-w0': 5, 'hgx-r1-w1': 6, 'hgx-r1-w2': 6, 'hgx-r1-w3': 6, 'hgx-r1-w4': 6, 'hgx-r1-moral': 8
    },
    steps: [
      { line: N10.at('h', 'ex', 'hb', 'ask'), say: fill('Your client, <b>Seto Glassworks</b>, supplies glass to a car maker. The customer wants <b>−{p}% CO2 by 2030</b>, or it may switch supplier.', { p: M10.ask }),
        run: function (a) { ex10(a, '<div class="hd">The brief</div>Week 1: agree the goal, the scope (one furnace, Scope 1) and who decides. A clear brief stops the project drifting.'); } },
      { line: N10.at('base'), say: fill('First the <b>baseline</b>: the furnace burns {h} GJ of gas a year. × {f} t CO2 per GJ = <b>{b} t</b> a year.', { h: fmt(M10.heat), f: M10.f100 / 100, b: fmt(M10_BASE) }),
        run: function (a) { ex10(a, '<div class="hd">Baseline</div>Built from gas invoices and meter data, with the same method you will use to prove the cut later.'); } },
      { line: N10.at('ho', 'opt'), say: 'Next, <b>screen the options</b>. Glass melts at very high heat: electricity can only boost it, carbon capture is too big for one site, so a <b>hydrogen blend</b> goes ahead.',
        run: function (a) { ex10(a, '<div class="hd">Options</div>Efficiency work (heat recovery, better control) was already done in an earlier phase, so the team looks at fuels.'); }, wait: 4400 },
      { line: N10.at('hp', 'p1'), say: fill('Phase 1 takes <b>{s}%</b> of the heat from hydrogen: {g} GJ. At 0.12 GJ per kg, that needs <b>{t} t of hydrogen</b> a year.', { s: M10.share, g: fmt(M10_GJ), t: fmt(M10_KG / 1000) }),
        run: function (a) { ex10(a, '<div class="hd">Design</div>A blend means the furnace keeps burning gas too, so the plant can fall back to gas if hydrogen supply stops.'); } },
      { line: N10.at('cut'), say: fill('Low-carbon hydrogen replaces {g} GJ of gas, so CO2 falls by <b>{c} t</b> a year: exactly the <b>{p}%</b> the customer asked for.', { g: fmt(M10_GJ), c: fmt(M10_CUT), p: M10_CUTP }),
        run: function (a) { ex10(a, '<div class="hd">The cut</div>This counts the hydrogen as near-zero. The supply contract must prove it with a carbon-intensity certificate.'); a.flash('hgx-r1-p3'); } },
      { line: N10.at('hc', 'cost'), say: fill('Now the money. Hydrogen at ¥{h} per kg is ¥{gj} per GJ, against ¥{g} for gas. Extra cost: <b>¥{e}M a year</b>, or ¥{t} per tonne cut.', { h: M10.h2kg, gj: fmt(M10_H2GJ), g: fmt(M10.gas), e: M10_EXTRA, t: fmt(M10_PERT) }),
        run: function (a) { ex10(a, '<div class="hd">The gap</div>' + fill('(¥{h} − ¥{g}) × {q} GJ = ¥{e} million a year. No board signs that on its own.', { h: fmt(M10_H2GJ), g: fmt(M10.gas), q: fmt(M10_GJ), e: M10_EXTRA })); }, wait: 4400 },
      { line: N10.at('gap', 'net'), say: fill('The team closes the gap: avoided allowances ¥{a}M, price-gap <b>support</b> ¥{s}M, a customer <b>premium</b> ¥{p}M. Net: <b>¥{n}M</b>, or ¥{t} per tonne.', { a: M10_ALW, s: M10_SUP, p: M10.prem, n: M10_NET, t: fmt(M10_NETT) }),
        run: function (a) { ex10(a, '<div class="hd">Closing the gap</div>' + fill('¥{e}M − ¥{a}M − ¥{s}M − ¥{p}M = ¥{n}M a year. Small enough to approve as a pilot.', { e: M10_EXTRA, a: M10_ALW, s: M10_SUP, p: M10.prem, n: M10_NET })); a.flash('hgx-r1-w4'); }, wait: 4600 },
      { line: N10.at('hr', 'plan'), say: 'The plan to the board: a <b>burner trial</b> on one furnace, a long <b>supply contract</b>, safety <b>permits</b>, and tests that the glass quality stays the same.',
        run: function (a) { ex10(a, '<div class="hd">Plan and risks</div>A hydrogen flame transfers heat differently and adds water vapour, so glass quality is tested before full use.'); } },
      { line: N10.at('hk', 'k'), say: 'The technology was the easy part. The project succeeded because it <b>sold the gap</b>: who pays the extra cost, and why each party agrees.' }
    ]
  }));

  /* ======================= 11. Japan's GX and hydrogen market ======================= */
  var N11 = notes('hgx-japan-gx', [
    ['h', '# Japan: the GX and Hydrogen Market'],
    ['', ''],
    ['hc', '# Starting point'],
    ['imp', '- Japan imports most of its energy'],
    ['nz', '- 2020: net zero by 2050 pledged'],
    ['tg', '- Targets vs FY2013: −46% FY2030, −60% FY2035, −73% FY2040'],
    ['', ''],
    ['hg', '# GX policy'],
    ['act', '- 2023 GX Promotion Act: ¥20 trillion transition bonds'],
    ['inv', '- Aim: over ¥150 trillion public and private investment'],
    ['ets', '- GX-ETS: GX League, mandatory for large emitters FY2026'],
    ['lev', '- Carbon levy on fossil fuel importers from FY2028'],
    ['auc', '- Paid allowance auctions for power from FY2033'],
    ['', ''],
    ['hh', '# Hydrogen'],
    ['str', '- 2023 strategy: 3 Mt (2030), 12 Mt (2040), 20 Mt (2050)'],
    ['law', '- 2024 Hydrogen Society Promotion Act: 15-year gap support'],
    ['', ''],
    ['hm', '# The market'],
    ['mk', '- Coastal industrial hubs, imported carriers, clear buyers'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Policy sets the price signal; projects follow the support']
  ]);
  /* [year, label, step it appears] */
  var T11 = [[2020, 'Net-zero pledge', 0], [2023, 'GX Promotion Act', 2], [2024, 'Hydrogen Act', 6], [2026, 'GX-ETS mandatory', 3], [2028, 'Carbon levy', 4],
    [2030, '−46%', 1], [2033, 'Power auctions', 4], [2035, '−60%', 1], [2040, '−73%', 1], [2050, 'Net zero', 0]];
  var M11 = { cut: [[2030, 46], [2035, 60], [2040, 73]], h2: [[2030, 3], [2040, 12], [2050, 20]], bonds: 20, invest: 150, years: 15 };
  if (T11.length !== 10 || M11.cut.map(function (c) { return c[1]; }).join() !== '46,60,73' || M11.h2.map(function (c) { return c[1]; }).join() !== '3,12,20' ||
    M11.h2[2][1] / M11.h2[0][1] < 6) throw new Error('hgx-japan-gx: data drifted');
  var tl11 = T11.map(function (t, i) {
    var x = 10 + i * 78;
    return I('hgx-r2-t' + i, x, 14, '<span class="hgx-r2-dot"></span><b class="hgx-r2-yr">' + t[0] + '</b><span class="hgx-r2-lb">' + t[1] + '</span>', { w: 76, cls: 'hgx-r2-ms hidden' });
  }).join('');
  var cutRows = M11.cut.map(function (c, i) { return hrow('hgx-r2-e' + i, 'FY' + c[0], c[1], '−' + c[1] + '%', 'green'); }).join('');
  var h2Rows = M11.h2.map(function (c, i) { return hrow('hgx-r2-y' + i, String(c[0]), c[1] / M11.h2[2][1] * 100, c[1] + ' Mt', 'blue'); }).join('');
  var vis11 = { 'hgx-r2-line': 0, 'hgx-r2-cut': 1, 'hgx-r2-e0': 1, 'hgx-r2-e1': 1, 'hgx-r2-e2': 1, 'hgx-r2-money': 2, 'hgx-r2-m0': 2, 'hgx-r2-m1': 2,
    'hgx-r2-h2': 5, 'hgx-r2-y0': 5, 'hgx-r2-y1': 5, 'hgx-r2-y2': 5, 'hgx-r2-m2': 6, 'hgx-r2-mkt': 7, 'hgx-r2-moral': 8 };
  T11.forEach(function (t, i) { vis11['hgx-r2-t' + i] = t[2]; });
  var hot11 = function (a, k) { T11.forEach(function (t, i) { if (t[2] === k) a.add('hgx-r2-t' + i, 'hgx-r2-hot'); else a.rm('hgx-r2-t' + i, 'hgx-r2-hot'); }); };
  S.push(lesson({
    level: 'pro', id: 'hgx-japan-gx', title: 'Japan’s GX and Hydrogen Market', pillar: 'Japan market', file: 'japan-gx.md',
    tag: 'Japan’s GX policy builds a <b>carbon price step by step</b> and pays part of the <b>hydrogen cost gap</b>: that is where projects start.',
    code: N11.code,
    html:
      box('hgx-r2-line', 10, 22, 780, '', 'hgx-r2-rail') + tl11 +
      card('hgx-r2-cut', 10, 124, 380, 'green', '<div class="hd">Emission cuts vs FY2013 (national targets)</div>' + cutRows) +
      card('hgx-r2-h2', 410, 124, 380, 'blue', '<div class="hd">Hydrogen supply goal, incl. ammonia, a year</div>' +
        h2Rows) +
      card('hgx-r2-money', 10, 262, 380, 'amber', '<div class="hd">Money behind GX</div>' +
        field('hgx-r2-m0', 'GX transition bonds', fill('¥{b} trillion', { b: M11.bonds })) +
        field('hgx-r2-m1', 'Investment aim, 10 years', fill('over ¥{v} trillion', { v: M11.invest })) +
        field('hgx-r2-m2', 'Hydrogen price-gap support', fill('{y} years', { y: M11.years }))) +
      card('hgx-r2-mkt', 410, 262, 380, 'purple', '<div class="hd">Where the market is</div><div class="hgx-chips">' +
        '<span class="chip gray">Coastal industrial complexes</span><span class="chip amber">Power: ammonia co-firing</span><span class="chip blue">Steel and chemicals</span>' +
        '<span class="chip green">Imports: ammonia, liquid H2, MCH</span></div>') +
      moral('hgx-r2-moral', 'Policy sets the price signal; projects follow the support'),
    vis: vis11,
    each: hot11,
    steps: [
      { line: N11.at('h', 'hc', 'imp', 'nz'), say: 'Japan <b>imports most of its energy</b>, mostly as fossil fuels. In 2020 it pledged <b>net zero by 2050</b>. Everything in GX starts from these two facts.' },
      { line: N11.at('tg'), say: fill('The national targets against FY2013: <b>−{a}%</b> by FY2030, <b>−{b}%</b> by FY2035 and <b>−{c}%</b> by FY2040.', { a: M11.cut[0][1], b: M11.cut[1][1], c: M11.cut[2][1] }) },
      { line: N11.at('hg', 'act', 'inv'), say: fill('The <b>GX Promotion Act</b> of 2023 created about <b>¥{b} trillion</b> of GX transition bonds, to draw in over ¥{v} trillion of public and private investment over ten years.', { b: M11.bonds, v: M11.invest }), wait: 4400 },
      { line: N11.at('ets'), say: 'Carbon pricing arrives in steps. The <b>GX-ETS</b> began as a voluntary scheme in the GX League; from FY2026 it is mandatory for large emitters.' },
      { line: N11.at('lev', 'auc'), say: 'Next come a <b>carbon levy</b> on fossil fuel importers from FY2028 and paid <b>allowance auctions</b> for power companies from FY2033. The price signal grows over time.', wait: 4200 },
      { line: N11.at('hh', 'str'), say: fill('The 2023 hydrogen strategy aims for about <b>{a} Mt</b> a year of hydrogen (including ammonia) by 2030, {b} Mt by 2040 and <b>{c} Mt</b> by 2050.', { a: M11.h2[0][1], b: M11.h2[1][1], c: M11.h2[2][1] }) },
      { line: N11.at('law'), say: fill('The 2024 <b>Hydrogen Society Promotion Act</b> pays part of the price gap between low-carbon hydrogen and the fuel it replaces, for <b>{y} years</b>, and supports hubs.', { y: M11.years }), wait: 4200 },
      { line: N11.at('hm', 'mk'), say: 'The market sits in <b>coastal industrial complexes</b>: power plants co-firing ammonia, steel, chemicals and refineries, fed by <b>imported carriers</b>.' },
      { line: N11.at('hk', 'k'), say: 'For a consultant in Japan: follow the policy. The carbon price and the support schemes decide <b>which projects pencil out, and when</b>.' }
    ]
  }));

  /* ======================= 12. A supplier's 30% cut with a MACC ======================= */
  var N12 = notes('hgx-macc', [
    ['h', '# Real World: A Supplier’s 30% Cut with a MACC'],
    ['ex', 'Kaga Precision (example): car parts, 5,000 t Scope 1+2'],
    ['', ''],
    ['hb', '# The demand'],
    ['ask', '- Car-maker customer: −30% by 2030 = 1,500 t'],
    ['', ''],
    ['hm', '# The MACC'],
    ['ax', '- Bar width = tonnes cut; height = cost per tonne'],
    ['led', '- LED and controls: 200 t at −¥5,000/t (saves money)'],
    ['air', '- Air-leak repair: 300 t at −¥2,000/t'],
    ['pv', '- Solar PPA: 600 t at ¥1,000/t'],
    ['fur', '- Electric furnace: 400 t at ¥8,000/t: target reached'],
    ['h2', '- Hydrogen burner: 300 t at ¥70,000/t: later'],
    ['', ''],
    ['hc', '# The case'],
    ['sum', '- −¥1.0M − ¥0.6M + ¥0.6M + ¥3.2M = ¥2.2M a year'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Cheapest tonnes first; quick wins fund the rest']
  ]);
  /* [name, tonnes a year, ¥ per tonne, tone] */
  var R12 = [['LED & controls', 200, -5000, 'green'], ['Air-leak repair', 300, -2000, 'green'], ['Solar PPA', 600, 1000, 'blue'], ['Electric furnace', 400, 8000, 'amber'], ['Hydrogen burner', 300, 70000, 'red']];
  var M12 = { base: 5000, pct: 30 };
  var M12_T = M12.base * M12.pct / 100;
  var M12_CUM = []; R12.reduce(function (s, r) { s += r[1]; M12_CUM.push(s); return s; }, 0);
  var M12_COST = R12.map(function (r) { return r[1] * r[2] / 1e6; });
  var M12_SUM = Math.round((M12_COST[0] + M12_COST[1] + M12_COST[2] + M12_COST[3]) * 10) / 10;
  if (M12_T !== 1500 || M12_CUM[3] !== 1500 || M12_CUM[4] !== 1800 || M12_COST.join() !== '-1,-0.6,0.6,3.2,21' || M12_SUM !== 2.2) throw new Error('hgx-macc: data drifted');
  var C12 = { x0: 60, sx: 0.38, axis: 170, k: 0.009, cap: 150 };
  var macc12 = '', xx = C12.x0;
  R12.forEach(function (r, i) {
    var w = r[1] * C12.sx, h = Math.min(Math.abs(r[2]) * C12.k, C12.cap), y = r[2] >= 0 ? C12.axis - h : C12.axis;
    var cx = xx + w / 2, neg = r[2] < 0, clip = Math.abs(r[2]) * C12.k > C12.cap;
    macc12 += '<g id="hgx-r3-b' + i + '" class="hidden"><rect class="hgx-bar hgx-b-' + r[3] + '" x="' + xx + '" y="' + y + '" width="' + (w - 2) + '" height="' + h + '"/>' +
      '<text class="hgx-val" x="' + cx + '" y="' + (neg ? y + h + 15 : y - 6) + '" text-anchor="middle">' + (neg ? '−¥' : '¥') + fmt(Math.abs(r[2])) + (clip ? ' ↑' : '') + '</text>' +
      '<text class="hgx-lbl" x="' + cx + '" y="' + (neg ? C12.axis - 8 : C12.axis + 16) + '" text-anchor="middle">' + r[0] + '</text></g>';
    xx += w;
  });
  var tx12 = C12.x0 + M12_T * C12.sx;
  var res12 = function (a, k) {
    var n = Math.max(0, Math.min(k - 1, 5)), cum = n ? M12_CUM[Math.min(n, 4) - 1] : 0;
    var cost = 0; for (var i = 0; i < Math.min(n, 4); i++) cost += M12_COST[i];
    cost = Math.round(cost * 10) / 10;
    var html = k === 0 ? fill('Scope 1+2 today: {b} t. Customer demand: −{p}% by 2030 = {t} t to cut.', { b: fmt(M12.base), p: M12.pct, t: fmt(M12_T) }) :
      k === 1 ? 'Each bar is one measure. Wider bars cut more tonnes; bars below the line save money.' :
      k === 6 ? fill('Hydrogen burner: {t} t more at ¥{c} a tonne (¥{m}M a year). Not needed for −{p}%.', { t: R12[4][1], c: fmt(R12[4][2]), m: M12_COST[4], p: M12.pct }) :
      fill('Cut so far: {c} of {t} t · yearly cost ¥{m}M', { c: fmt(cum), t: fmt(M12_T), m: cost });
    a.text('hgx-r3-resv', html);
    a.rm('hgx-r3-tl', 'hgx-r3-met'); if (k >= 5) a.add('hgx-r3-tl', 'hgx-r3-met');
  };
  S.push(lesson({
    level: 'pro', id: 'hgx-macc', title: 'Real World: A Supplier’s 30% Cut with a MACC', pillar: 'Trade-offs', file: 'macc.md',
    tag: 'A <b>marginal abatement cost curve</b> sorts measures by cost per tonne, so you buy the <b>cheapest tonnes first</b>.',
    code: N12.code,
    html:
      card('hgx-r3-ch', 10, 10, 780, 'gray', '<div class="hd">Kaga Precision · measures by cost per tonne (example)</div>' +
        '<svg class="hgx-svg" width="756" height="250" viewBox="0 0 756 250" aria-hidden="true">' +
        '<g id="hgx-r3-ax" class="hidden"><line class="hgx-axis" x1="' + C12.x0 + '" y1="' + C12.axis + '" x2="752" y2="' + C12.axis + '"/>' +
        '<line class="hgx-axis" x1="' + C12.x0 + '" y1="14" x2="' + C12.x0 + '" y2="236"/>' +
        '<text class="hgx-tick" x="' + (C12.x0 - 6) + '" y="24" text-anchor="end">¥/t</text>' +
        '<text class="hgx-tick" x="' + (C12.x0 - 6) + '" y="' + (C12.axis + 4) + '" text-anchor="end">0</text>' +
        '<text class="hgx-tick" x="752" y="' + (C12.axis + 66) + '" text-anchor="end">t CO2 cut a year →</text></g>' +
        macc12 +
        '<g id="hgx-r3-tl" class="hidden"><line class="hgx-line" x1="' + tx12 + '" y1="10" x2="' + tx12 + '" y2="240"/>' +
        '<text class="hgx-tick" x="' + (tx12 - 6) + '" y="16" text-anchor="end">' + fill('target {t} t', { t: fmt(M12_T) }) + '</text></g></svg>') +
      card('hgx-r3-res', 10, 312, 780, 'blue', '<div class="hd">Kaga Precision</div><div class="hgx-ex" id="hgx-r3-resv"></div>') +
      moral('hgx-r3-moral', 'Cheapest tonnes first; quick wins fund the rest'),
    vis: { 'hgx-r3-ch': 0, 'hgx-r3-res': [0, 7], 'hgx-r3-ax': 1, 'hgx-r3-tl': 1, 'hgx-r3-b0': 2, 'hgx-r3-b1': 3, 'hgx-r3-b2': 4, 'hgx-r3-b3': 5, 'hgx-r3-b4': 6, 'hgx-r3-moral': 8 },
    each: res12,
    steps: [
      { line: N12.at('h', 'ex', 'hb', 'ask'), say: fill('<b>Kaga Precision</b> makes car parts and emits {b} t a year (Scope 1+2). Its biggest customer demands <b>−{p}% by 2030</b>: {t} t to cut.', { b: fmt(M12.base), p: M12.pct, t: fmt(M12_T) }) },
      { line: N12.at('hm', 'ax'), say: 'The team builds a <b>MACC</b>, a marginal abatement cost curve. Each bar is a measure: its <b>width</b> is tonnes cut, its <b>height</b> is cost per tonne.' },
      { line: N12.at('led'), say: fill('First, <b>LED lighting and controls</b>: {t} t at −¥{c} a tonne. Below the line means it <b>saves money</b>.', { t: R12[0][1], c: fmt(-R12[0][2]) }) },
      { line: N12.at('air'), say: fill('<b>Fixing compressed-air leaks</b>: {t} t at −¥{c}. Boring, fast and profitable: always check these first.', { t: R12[1][1], c: fmt(-R12[1][2]) }) },
      { line: N12.at('pv'), say: fill('A <b>solar power purchase agreement</b> cuts Scope 2 by {t} t at ¥{c} a tonne. Now {s} t of {g} are done.', { t: R12[2][1], c: fmt(R12[2][2]), s: fmt(M12_CUM[2]), g: fmt(M12_T) }) },
      { line: N12.at('fur'), say: fill('An <b>electric heat-treatment furnace</b> on clean power: {t} t at ¥{c}. Total {s} t: the <b>target is reached</b>.', { t: R12[3][1], c: fmt(R12[3][2]), s: fmt(M12_CUM[3]) }),
        run: function (a) { a.flash('hgx-r3-tl'); } },
      { line: N12.at('h2'), say: fill('A <b>hydrogen burner</b> would cut {t} t more, but at ¥{c} a tonne. It sits past the target line: keep it for the deeper cuts after 2030.', { t: R12[4][1], c: fmt(R12[4][2]) }), wait: 4200 },
      { line: N12.at('hc', 'sum'), say: fill('The bill for {t} t: −¥{a}M − ¥{b}M + ¥{c}M + ¥{d}M = <b>¥{s}M a year</b>. The two quick wins pay for most of the solar and furnace.', { t: fmt(M12_T), a: -M12_COST[0], b: -M12_COST[1], c: M12_COST[2], d: M12_COST[3], s: M12_SUM }), wait: 4400 },
      { line: N12.at('hk', 'k'), say: 'Bring the board one picture: <b>cheapest tonnes first</b>, the target line, and what the next, harder tonnes will cost.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hgx-furnace-case': {
      facts: [
        ['Fuel switching', 'Replacing a fossil fuel with a lower-carbon one, fully or as a blend'],
        ['Blend', 'Burning hydrogen and natural gas together; keeps gas as a fallback'],
        ['Lower heating value (LHV)', 'Usable heat per kg; about 0.12 GJ per kg for hydrogen'],
        ['Cost of abatement', 'Extra cost ÷ tonnes of CO2 cut; compares very different measures'],
        ['Price-gap support', 'Public money that pays part of the difference between low-carbon and fossil fuel prices'],
        ['Green premium', 'Extra price a customer pays for a lower-carbon product']
      ],
      pitfalls: [
        'Pitching the technology before agreeing the baseline and the customer’s real ask.',
        'Counting the hydrogen as zero-carbon without a certificate in the supply contract.',
        'Ignoring product quality: a new flame can change how the furnace heats the glass.',
        'Assuming support or a premium that nobody has signed yet.'
      ],
      uses: [
        'A consulting proposal for a manufacturer under customer pressure to decarbonise.',
        'A board paper that shows who pays each part of the cost gap.',
        'Planning a pilot before a full conversion.'
      ],
      interview: [
        { q: 'How would you present a project with a large cost gap?', a: 'Show the gap clearly, then each way it is closed (avoided carbon cost, support, customer premium) with how certain each is, and the net cost per tonne. Propose a pilot to cut risk before full investment.' },
        { q: 'Why start with a blend rather than 100% hydrogen?', a: 'A blend keeps gas as a fallback if supply fails, needs smaller changes to burners and permits, and lets the team test product quality before going further.' }
      ]
    },
    'hgx-japan-gx': {
      facts: [
        ['GX (green transformation)', 'Japan’s policy to cut emissions while growing industry, set out from 2023'],
        ['GX Promotion Act (2023)', 'Created GX transition bonds and the plan for carbon pricing'],
        ['GX League', 'A group of companies that set targets and joined the first, voluntary GX-ETS'],
        ['GX-ETS', 'Japan’s emissions trading scheme; mandatory for large emitters from FY2026'],
        ['Hydrogen Society Promotion Act (2024)', 'Supports low-carbon hydrogen and ammonia with price-gap support for 15 years and help for hubs'],
        ['Hydrogen strategy (revised 2023)', 'Aims for about 3 Mt a year of hydrogen including ammonia by 2030, 12 Mt by 2040 and 20 Mt by 2050']
      ],
      pitfalls: [
        'Treating the 2050 goal as far away: carbon pricing steps arrive this decade.',
        'Planning a hydrogen project with no idea which support scheme will fund the gap.',
        'Assuming domestic production will cover demand: much supply is expected to be imported.',
        'Quoting policy details from memory: check the latest METI and Cabinet Office material.'
      ],
      uses: [
        'Briefing a foreign client on how GX policy affects its Japanese plants.',
        'Timing a decarbonisation investment around the GX-ETS and the carbon levy.',
        'Choosing a site near a coastal industrial complex with import terminals.'
      ],
      interview: [
        { q: 'How does Japan put a price on carbon?', a: 'Step by step: the GX-ETS (voluntary in the GX League, mandatory for large emitters from FY2026), a carbon levy on fossil fuel importers from FY2028, and paid allowance auctions for power from FY2033.' },
        { q: 'Why is Japan interested in ammonia and hydrogen carriers?', a: 'Japan imports most of its energy and has limited cheap renewable land, so it expects to import much of its low-carbon hydrogen, often as ammonia or other carriers, for power, steel and chemicals.' }
      ]
    },
    'hgx-macc': {
      facts: [
        ['MACC', 'Marginal abatement cost curve: measures sorted by cost per tonne, width = tonnes cut'],
        ['Negative cost', 'A measure that saves more money than it costs over its life, such as LED lighting'],
        ['Cost per tonne', 'Yearly cost (capex spread over life + opex − savings) ÷ tonnes cut a year'],
        ['PPA', 'Power purchase agreement: a long contract to buy power, often renewable, from a project'],
        ['Supplier engagement', 'A customer asking suppliers to cut emissions, because they are its Scope 3'],
        ['Abatement target', 'Tonnes to cut by a date, from a baseline']
      ],
      pitfalls: [
        'Adding up measures that overlap: after efficiency, the solar PPA covers fewer kWh.',
        'Reading a MACC as fixed: costs change with energy prices and the carbon price.',
        'Skipping cheap, boring measures because they are not exciting.',
        'Showing the board only the curve, without who acts, when, and with what budget.'
      ],
      uses: [
        'Answering a customer’s decarbonisation demand with a costed plan.',
        'Choosing the order of investments in a net-zero roadmap.',
        'Showing why a costly measure such as hydrogen waits for later.'
      ],
      interview: [
        { q: 'What are the limits of a MACC?', a: 'It hides interactions between measures, uses one set of price assumptions, and ignores practical limits such as staff time and timing. Use it to order options, then check them as a package.' },
        { q: 'Why can some measures have a negative cost?', a: 'Their energy savings over their life are larger than what they cost, so they cut CO2 and save money, like LED lighting or fixing compressed-air leaks.' }
      ]
    }
  });
})();
