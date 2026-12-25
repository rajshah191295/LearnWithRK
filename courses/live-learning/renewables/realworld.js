/* Renewable Energy track: Real world (level 'pro'). Client cases in the Japan market: a solar park that
 * earns less (weather vs plant), a new FIP project deciding on a battery, and a corporate PPA for a factory.
 * Japan facts are stated at the level of structure, as of 2026 (general education, not legal or financial
 * advice). Same conventions as core.js: notes looked up by key, lesson() paints the full end state of every
 * step, numbers come from fixed data with a drift check. Every class and id starts with rnw- (CSS: realworld.css).
 * People, companies, prices and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var JA = !!(window.RK && RK.lang === 'ja');
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (m) { return JA ? (m >= 100 ? +(m / 100).toFixed(2) + '億円' : fmt(Math.round(m * 100)) + '万円') : '¥' + fmt(m) + 'M'; };
  var kwh = function (p) { return JA ? p + '円/kWh' : '¥' + p + '/kWh'; };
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
  var field = function (id, label, val) { return '<div class="field rnw-fd hidden" id="' + id + '"><i>' + label + '</i><b id="' + id + 'v">' + val + '</b></div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];
  var r1 = function (v) { return Math.round(v * 10) / 10; };
  var cell = function (t) { return '<span>' + t + '</span>'; };
  var trow = function (id, cells, cls) { return '<div class="rnw-tab6 ' + (cls || '') + (id ? ' hidden" id="' + id : '') + '">' + cells.map(cell).join('') + '</div>'; };

  /* ======================= 12. Case: the solar park that earns less ======================= */
  var N12 = notes('rnw-case-pr', [
    ['h', '# Case: Why Is the Solar Park Earning Less?'],
    ['cl', 'Client: Aozora Energy, 50 MWp solar park, FIT'],
    ['', ''],
    ['hq', '# The question'],
    ['q', '- Revenue fell 9.2%: weather or plant?'],
    ['data', '- Ask for: irradiation, meter data, alarms, O&M logs'],
    ['', ''],
    ['hb', '# Energy bridge'],
    ['wx', '- Weather: less sun at last year’s PR'],
    ['pl', '- Plant: PR fell from 82% to 76%'],
    ['', ''],
    ['hc', '# Causes and fixes'],
    ['cs', '- Soiling 2.5 · inverter downtime 2.0 · string faults 1.5 PR points'],
    ['val', '- Value each point in MWh and yen'],
    ['roi', '- Rank fixes by yen recovered per yen spent'],
    ['', ''],
    ['hp', '# Plan'],
    ['plan', '- 90 days: cleaning, string repair, inverter spares'],
    ['kpi', '- Track weather-corrected PR every month'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Separate weather from plant, then fix the most MWh per yen']
  ]);
  var M12 = {
    mwp: 50, price: 32, irr1: 1400, irr2: 1372, pr1: 0.82, pr2: 0.76,
    causes: [{ n: 'Soiling', pts: 2.5, fix: 12 }, { n: 'Inverter downtime', pts: 2.0, fix: 20 }, { n: 'String faults', pts: 1.5, fix: 8 }]
  };
  var M12_E1 = Math.round(M12.irr1 * M12.mwp * M12.pr1), M12_E2 = Math.round(M12.irr2 * M12.mwp * M12.pr2);
  var M12_D = M12_E2 - M12_E1, M12_DP = r1(M12_D / M12_E1 * 100);
  var M12_WX = Math.round((M12.irr2 - M12.irr1) * M12.mwp * M12.pr1), M12_PL = Math.round(M12.irr2 * M12.mwp * (M12.pr2 - M12.pr1));
  var M12_IRRP = r1((M12.irr2 / M12.irr1 - 1) * 100);
  M12.causes.forEach(function (c) { c.mwh = Math.round(M12.irr2 * M12.mwp * c.pts / 100); c.yen = r1(c.mwh * M12.price / 1000); c.ret = r1(c.yen / c.fix); });
  var M12_TOT = r1(M12.causes.reduce(function (s, c) { return s + c.yen; }, 0));
  var M12_PTS = r1(M12.causes.reduce(function (s, c) { return s + c.pts; }, 0));
  if (M12_E1 !== 57400 || M12_E2 !== 52136 || M12_D !== -5264 || M12_DP !== -9.2 || M12_WX !== -1148 || M12_PL !== -4116 || M12_WX + M12_PL !== M12_D ||
      M12_PTS !== 6 || r1((M12.pr1 - M12.pr2) * 100) !== M12_PTS || M12.causes[0].yen !== 54.9 || M12.causes[1].yen !== 43.9 || M12.causes[2].yen !== 32.9 ||
      M12_TOT !== 131.7 || M12.causes[0].ret !== 4.6 || M12.causes[1].ret !== 2.2 || M12.causes[2].ret !== 4.1) throw new Error('rnw-case-pr: data drifted');
  var C12 = { x0: 20, dx: 116, bw: 74, top: 10, base: 150, lo: 50000, k: 140 / 8000 };   /* bridge axis from 50,000 MWh */
  var y12 = function (v) { return C12.base - (v - C12.lo) * C12.k; };
  var br = function (id, i, from, to, cls, label, val) {
    var x = C12.x0 + i * C12.dx, yA = y12(Math.max(from, to)), h = Math.abs(to - from) * C12.k;
    return '<g id="' + id + '" class="hidden"><rect class="rnw-bar ' + cls + '" x="' + x + '" y="' + yA + '" width="' + C12.bw + '" height="' + h + '"/>' +
      '<text class="rnw-tick" x="' + (x + 37) + '" y="' + (yA - 5) + '" text-anchor="middle">' + val + '</text>' +
      '<text class="rnw-lbl" x="' + (x + 37) + '" y="' + (C12.base + 16) + '" text-anchor="middle">' + label + '</text></g>';
  };
  var hiRet = function (a, on) { a.rm('rnw-p1-r0 rnw-p1-r2', 'rnw-best'); if (on) a.add('rnw-p1-r0 rnw-p1-r2', 'rnw-best'); };
  S.push(lesson({
    level: 'pro', id: 'rnw-case-pr', title: 'Case: Why Is the Solar Park Earning Less?', pillar: 'Client case', file: 'case-solar-park.md',
    tag: 'A client’s revenue fell 9%. Split <b>weather</b> from <b>plant</b>, value each cause in yen, and rank the fixes.',
    code: N12.code,
    html:
      card('rnw-p1-brief', 10, 10, 250, 'gray', '<div class="hd">Aozora Energy</div><div class="rnw-sm">50 MWp solar park · FIT ' + kwh(M12.price) + '</div>' +
        field('rnw-p1-f0', 'Revenue', M12_DP + '%') +
        '<div class="rnw-li hidden" id="rnw-p1-ask">data: irradiation, meter, alarms, O&amp;M logs</div>') +
      card('rnw-p1-bridge', 276, 10, 514, 'amber', '<div class="hd">Energy bridge, MWh (axis from 50,000)</div>' +
        '<svg class="rnw-svg" width="490" height="170" viewBox="0 0 490 170" aria-hidden="true"><line class="rnw-axis" x1="8" y1="' + C12.base + '" x2="480" y2="' + C12.base + '"/>' +
        br('rnw-p1-b0', 0, C12.lo, M12_E1, 'rnw-wfb', 'Last year', fmt(M12_E1)) +
        br('rnw-p1-b1', 1, M12_E1, M12_E1 + M12_WX, 'rnw-wxb', 'Weather', '−' + fmt(-M12_WX)) +
        br('rnw-p1-b2', 2, M12_E1 + M12_WX, M12_E2, 'rnw-neg', 'Plant', '−' + fmt(-M12_PL)) +
        br('rnw-p1-b3', 3, C12.lo, M12_E2, 'rnw-pos', 'This year', fmt(M12_E2)) + '</svg>') +
      card('rnw-p1-tab', 10, 222, 530, 'red', '<div class="hd">Causes and fixes</div>' +
        trow('', ['Cause', 'PR pts', 'MWh/yr', 'Lost/yr', 'Fix cost', 'Return'], 'rnw-th') +
        M12.causes.map(function (c, i) { return trow('rnw-p1-r' + i, [c.n, c.pts.toFixed(1), fmt(c.mwh), yen(c.yen), '<i class="rnw-c6">' + yen(c.fix) + '</i>', '<i class="rnw-c6">' + c.ret + '×</i>']); }).join('')) +
      card('rnw-p1-plan', 556, 222, 234, 'green', '<div class="hd">90-day plan</div>' +
        '<div class="rnw-row"><b>1</b><span>clean modules (weeks 1–4)</span></div>' +
        '<div class="rnw-row"><b>2</b><span>string survey + repair (3–8)</span></div>' +
        '<div class="rnw-row"><b>3</b><span>inverter spares + faster SLA (4–12)</span></div>' +
        '<div class="rnw-row"><b>✓</b><span>monthly weather-corrected PR</span></div>') +
      moral('rnw-p1-moral', 'Separate weather from plant, then fix the most MWh per yen'),
    vis: {
      'rnw-p1-brief': 0, 'rnw-p1-f0': 0, 'rnw-p1-ask': 1, 'rnw-p1-bridge': 2, 'rnw-p1-b0': 2, 'rnw-p1-b3': 2, 'rnw-p1-b1': 3, 'rnw-p1-b2': 4,
      'rnw-p1-tab': 5, 'rnw-p1-r0': 5, 'rnw-p1-r1': 5, 'rnw-p1-r2': 5, 'rnw-p1-plan': 8, 'rnw-p1-moral': 9
    },
    steps: [
      { line: N12.at('h', 'cl', 'hq', 'q'), say: fill('Your client, <b>Aozora Energy</b>, owns a 50 MWp solar park paid under FIT. Revenue fell <b>{d}%</b> this year, and the board wants to know why.', { d: Math.abs(M12_DP) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('data'), say: 'First, ask for the data: monthly irradiation, meter readings, SCADA alarms and O&amp;M logs. Never start from revenue alone.', run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('hb'), say: fill('Energy fell from {a} to {b} MWh. The question that matters: was it the <b>weather</b> or the <b>plant</b>?', { a: fmt(M12_E1), b: fmt(M12_E2) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('wx'), say: fill('Irradiation was {p}% lower. At last year’s PR, that explains only <b>{w} MWh</b>.', { p: Math.abs(M12_IRRP), w: fmt(-M12_WX) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('pl'), say: fill('The rest, <b>{p} MWh</b>, is the plant: its PR fell from {a}% to {b}%.', { p: fmt(-M12_PL), a: Math.round(M12.pr1 * 100), b: Math.round(M12.pr2 * 100) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('hc', 'cs'), say: 'Alarm logs and a site visit split the 6 PR points: <b>soiling</b> 2.5, inverter downtime 2.0 and string faults 1.5.', run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('val'), say: fill('At {p}, each point is real money: <b>{t}</b> a year in total.', { p: kwh(M12.price), t: yen(M12_TOT) }), run: function (a) { hiRet(a, false); a.rm('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('roi'), say: fill('Compare each fix with what it recovers in a year: cleaning returns <b>{a}×</b> its cost, the string repair {c}×, the inverter plan {b}×.', { a: M12.causes[0].ret, b: M12.causes[1].ret, c: M12.causes[2].ret }), run: function (a) { hiRet(a, true); a.add('rnw-p1-tab', 'rnw-showc'); }, wait: 4200 },
      { line: N12.at('hp', 'plan', 'kpi'), say: 'Recommend a <b>90-day plan</b> in that order, and report weather-corrected PR every month so the board can see the recovery.', run: function (a) { hiRet(a, true); a.add('rnw-p1-tab', 'rnw-showc'); } },
      { line: N12.at('hk', 'k'), say: 'Separate <b>weather</b> from <b>plant</b> first; then fix the most MWh per yen.', run: function (a) { hiRet(a, true); a.add('rnw-p1-tab', 'rnw-showc'); } }
    ]
  }));

  /* ======================= 13. Case: a new FIP project and a battery ======================= */
  var N13 = notes('rnw-case-fip', [
    ['h', '# Case: A New Solar Project Under FIP'],
    ['cl', 'Client: Minato Renewables, 30 MW solar, Kyushu'],
    ['', ''],
    ['hj', '# Japan context (as of 2026)'],
    ['fit', '- FIT from 2012; FIP from April 2022'],
    ['big', '- Large new projects are steered to FIP'],
    ['kyu', '- Kyushu: much solar, the most curtailment'],
    ['', ''],
    ['hr', '# Base case'],
    ['rev', '- Sold MWh × (capture price + premium)'],
    ['risk', '- Risks: curtailment, imbalance, low midday prices'],
    ['', ''],
    ['hb', '# Battery option (10 MW / 40 MWh)'],
    ['stack', '- Shifting, saved curtailment, balancing, capacity'],
    ['pay', '- Payback = capex ÷ yearly revenue'],
    ['sens', '- Sensitivity: what if balancing income halves?'],
    ['simp', '(Simplified: the premium is a fixed example per kWh)'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Under FIP, timing and flexibility are part of the business case']
  ]);
  var M13 = { mw: 30, cf: 0.15, curt: 2400, cap: 8, prem: 3, imb: 10, capex: 2200, life: 15,
    stack: [['Shifting', 36.5], ['Saved curtailment', 25.3], ['Balancing', 120], ['Capacity', 60]] };
  var M13_E = Math.round(M13.mw * 8760 * M13.cf), M13_SOLD = M13_E - M13.curt;
  var M13_REV = Math.round(M13_SOLD * (M13.cap + M13.prem) / 1000);
  /* the stack items come from: shifting 6,000 MWh noon (¥8) → 5,280 MWh evening (¥16); saving 1,800 curtailed MWh → 1,584 MWh at ¥16 */
  var M13_SHIFT = r1((6000 * 0.88 * 16 - 6000 * 8) / 1000), M13_SAVE = r1(1800 * 0.88 * 16 / 1000);
  var M13_TOT = r1(M13.stack.reduce(function (s, x) { return s + x[1]; }, 0));
  var M13_PAY = r1(M13.capex / M13_TOT), M13_PAY2 = r1(M13.capex / (M13_TOT - M13.stack[2][1] / 2));
  if (M13_E !== 39420 || M13_SOLD !== 37020 || M13_REV !== 407 || M13_SHIFT !== M13.stack[0][1] || M13_SAVE !== M13.stack[1][1] ||
      M13_TOT !== 241.8 || M13_PAY !== 9.1 || M13_PAY2 !== 12.1 || !(M13_PAY < M13.life && M13_PAY2 < M13.life)) throw new Error('rnw-case-fip: data drifted');
  var C13 = { x0: 20, dx: 86, bw: 56, base: 132, k: 0.8 };
  var bars13 = M13.stack.map(function (x, i) {
    var cx = C13.x0 + i * C13.dx, h = x[1] * C13.k;
    return '<g id="rnw-p2-s' + i + '" class="hidden"><rect class="rnw-bar ' + (i < 2 ? 'rnw-mkt' : 'rnw-prem') + '" x="' + cx + '" y="' + (C13.base - h) + '" width="' + C13.bw + '" height="' + h + '"/>' +
      '<text class="rnw-tick" x="' + (cx + 28) + '" y="' + (C13.base - h - 5) + '" text-anchor="middle">' + yen(x[1]) + '</text>' +
      '<text class="rnw-lbl" x="' + (cx + 28) + '" y="' + (C13.base + 15) + '" text-anchor="middle">' + x[0] + '</text></g>';
  }).join('');
  var sens = function (a, on) { a.rm('rnw-p2-s2', 'rnw-half'); a.rm('rnw-p2-pay', 'rnw-warnc'); if (on) { a.add('rnw-p2-s2', 'rnw-half'); a.add('rnw-p2-pay', 'rnw-warnc'); } };
  S.push(lesson({
    level: 'pro', id: 'rnw-case-fip', title: 'Case: A New Solar Project Under FIP', pillar: 'Japan market', file: 'case-fip-battery.md',
    tag: 'A 30 MW project in Kyushu sells under <b>FIP</b>. Model the base case, then test whether a <b>battery</b> pays.',
    code: N13.code,
    html:
      card('rnw-p2-brief', 10, 10, 280, 'gray', '<div class="hd">Minato Renewables</div>' +
        field('rnw-p2-f0', 'Project', M13.mw + ' MW solar · Kyushu') + field('rnw-p2-f1', 'Scheme', 'FIP') +
        '<div class="rnw-li hidden" id="rnw-p2-jp">FIT 2012 → FIP 2022 · Kyushu curtails most</div>') +
      card('rnw-p2-base', 306, 10, 484, 'blue', '<div class="hd">Base case, a year</div>' +
        field('rnw-p2-b0', 'Energy (CF 15%)', fmt(M13_E) + ' MWh') +
        field('rnw-p2-b1', 'Sold × price incl. premium', fmt(M13_SOLD) + ' MWh × ' + kwh(M13.cap + M13.prem)) +
        field('rnw-p2-b2', 'Revenue', yen(M13_REV))) +
      box('rnw-p2-risk', 306, 154, 484, '<span class="chip red">curtailment ' + fmt(M13.curt) + ' MWh</span> <span class="chip amber">imbalance ≈ ' + yen(M13.imb) + '</span> <span class="chip gray">low midday prices</span>', 'rnw-chips') +
      card('rnw-p2-stack', 10, 196, 400, 'green', '<div class="hd">Battery revenue stack, a year</div>' +
        '<svg class="rnw-svg" width="376" height="152" viewBox="0 0 376 152" aria-hidden="true"><line class="rnw-axis" x1="8" y1="' + C13.base + '" x2="370" y2="' + C13.base + '"/>' + bars13 + '</svg>') +
      card('rnw-p2-pay', 426, 196, 364, 'purple', '<div class="hd">Battery 10 MW / 40 MWh</div>' +
        field('rnw-p2-p0', 'Capex', yen(M13.capex)) + field('rnw-p2-p1', 'Revenue a year', yen(M13_TOT)) +
        field('rnw-p2-p2', 'Payback', M13_PAY + ' years') + field('rnw-p2-p3', 'Balancing income halves', M13_PAY2 + ' years')) +
      moral('rnw-p2-moral', 'Under FIP, timing and flexibility are part of the business case'),
    vis: {
      'rnw-p2-brief': 0, 'rnw-p2-f0': 0, 'rnw-p2-f1': 0, 'rnw-p2-jp': 1, 'rnw-p2-base': 2, 'rnw-p2-b0': 2, 'rnw-p2-b1': 3, 'rnw-p2-b2': 3,
      'rnw-p2-risk': 4, 'rnw-p2-pay': 5, 'rnw-p2-p0': 5, 'rnw-p2-stack': 6, 'rnw-p2-s0': 6, 'rnw-p2-s1': 6, 'rnw-p2-s2': 6, 'rnw-p2-s3': 6,
      'rnw-p2-p1': 6, 'rnw-p2-p2': 7, 'rnw-p2-p3': 8, 'rnw-p2-moral': 9
    },
    steps: [
      { line: N13.at('h', 'cl'), say: 'Your client, <b>Minato Renewables</b>, is developing a 30 MW solar park in Kyushu. As a large new project, it will sell under <b>FIP</b>.', run: function (a) { sens(a, false); } },
      { line: N13.at('hj', 'fit', 'big', 'kyu'), say: 'Context: Japan began FIT in 2012 and added FIP in 2022 to bring renewables into the market. Kyushu has a lot of solar and the most curtailment.', run: function (a) { sens(a, false); }, wait: 4200 },
      { line: N13.at('hr'), say: fill('At a 15% capacity factor, 30 MW makes about <b>{e} MWh</b> a year before curtailment.', { e: fmt(M13_E) }), run: function (a) { sens(a, false); } },
      { line: N13.at('rev', 'simp'), say: fill('After curtailment it sells {s} MWh at a midday capture price of {c} plus a {p} premium: about <b>{r}</b> a year.', { s: fmt(M13_SOLD), c: kwh(M13.cap), p: kwh(M13.prem), r: yen(M13_REV) }), run: function (a) { sens(a, false); }, wait: 4200 },
      { line: N13.at('risk'), say: fill('Three risks: <b>curtailment</b> ({c} MWh lost), <b>imbalance</b> costs (about {i}), and midday prices pushed down by everyone’s solar.', { c: fmt(M13.curt), i: yen(M13.imb) }), run: function (a) { sens(a, false); } },
      { line: N13.at('hb'), say: fill('Option: add a <b>10 MW / 40 MWh battery</b> for {c}. Can it pay for itself?', { c: yen(M13.capex) }), run: function (a) { sens(a, false); } },
      { line: N13.at('stack'), say: fill('Its revenue stack: shifting energy to the evening, saved curtailment, balancing services and capacity payments. Total <b>{t}</b> a year.', { t: yen(M13_TOT) }), run: function (a) { sens(a, false); }, wait: 4200 },
      { line: N13.at('pay'), say: fill('Payback ≈ {c} ÷ {t} = <b>{y} years</b>, inside a battery life of about {l} years (example).', { c: yen(M13.capex), t: yen(M13_TOT), y: M13_PAY, l: M13.life }), run: function (a) { sens(a, false); } },
      { line: N13.at('sens'), say: fill('But three quarters of it is balancing and capacity income, which depends on market rules. If balancing income halves, payback stretches to <b>{y} years</b>.', { y: M13_PAY2 }), run: function (a) { sens(a, true); }, wait: 4400 },
      { line: N13.at('hk', 'k'), say: 'Under FIP, <b>timing and flexibility</b> are part of the business case: recommend the battery only with firm contracts behind the biggest revenue lines.', run: function (a) { sens(a, true); }, wait: 4200 }
    ]
  }));

  /* ======================= 14. Case: a corporate PPA ======================= */
  var N14 = notes('rnw-case-ppa', [
    ['h', '# Case: A Corporate PPA for a Factory'],
    ['cl', 'Client: Kaede Precision, a parts maker'],
    ['', ''],
    ['hg', '# The goal'],
    ['goal', '- 50% renewable electricity by 2030'],
    ['', ''],
    ['ho', '# Options'],
    ['on', '- On-site rooftop solar: small'],
    ['off', '- Off-site PPA: a new solar farm, 20 years'],
    ['', ''],
    ['hs', '# Structures'],
    ['phys', '- Physical: power delivered by a retailer'],
    ['virt', '- Virtual: settle the price gap + certificates'],
    ['', ''],
    ['hm', '# Money'],
    ['fix', '- PPA price fixed; grid price moves'],
    ['hedge', '- A hedge, not a guaranteed saving'],
    ['risk', '- Risks: midday shape, developer strength, 20-year term'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- A PPA buys certainty and green power, not a promise of cheaper power']
  ]);
  var M14 = { load: 60000, onMw: 2, onCf: 0.125, ppaMw: 20, ppaCf: 0.16, ppa: 14, grid: 18, hi: 22, lo: 12, goal: 50 };
  var M14_ON = Math.round(M14.onMw * 8760 * M14.onCf), M14_PPA = Math.round(M14.ppaMw * 8760 * M14.ppaCf);
  var M14_TOT = M14_ON + M14_PPA, M14_ONP = r1(M14_ON / M14.load * 100), M14_TP = r1(M14_TOT / M14.load * 100), M14_PP = r1(M14_PPA / M14.load * 100);
  var sav = function (g) { return Math.round((g - M14.ppa) * M14_PPA / 1000); };
  var M14_NOW = sav(M14.grid), M14_HI = sav(M14.hi), M14_LO = sav(M14.lo);
  if (M14_ON !== 2190 || M14_PPA !== 28032 || M14_TOT !== 30222 || M14_ONP !== 3.7 || M14_TP !== 50.4 || !(M14_TP >= M14.goal) ||
      M14_NOW !== 112 || M14_HI !== 224 || M14_LO !== -56) throw new Error('rnw-case-ppa: data drifted');
  var W14 = 740;
  var C14 = { x0: 20, dx: 110, bw: 70, base: 128, k: 5 };
  var y14 = function (v) { return C14.base - v * C14.k; };
  var scen = [[M14.lo, M14_LO], [M14.grid, M14_NOW], [M14.hi, M14_HI]];
  var bars14 = scen.map(function (s, i) {
    var x = C14.x0 + i * C14.dx;
    return '<g id="rnw-p3-g' + i + '" class="hidden"><rect class="rnw-bar ' + (s[1] < 0 ? 'rnw-neg' : 'rnw-pos') + '" x="' + x + '" y="' + y14(s[0]) + '" width="' + C14.bw + '" height="' + s[0] * C14.k + '"/>' +
      '<text class="rnw-lbl" x="' + (x + 35) + '" y="' + (y14(s[0]) - 6) + '" text-anchor="middle">' + (s[1] < 0 ? '−' : '+') + yen(Math.abs(s[1])) + '</text>' +
      '<text class="rnw-tick" x="' + (x + 35) + '" y="' + (C14.base + 15) + '" text-anchor="middle">' + kwh(s[0]) + '</text></g>';
  }).join('');
  S.push(lesson({
    level: 'pro', id: 'rnw-case-ppa', title: 'Case: A Corporate PPA for a Factory', pillar: 'Japan market', file: 'case-corporate-ppa.md',
    tag: 'A factory wants <b>50% renewable power</b>: rooftop solar is too small, so it signs a 20-year off-site PPA.',
    code: N14.code,
    html:
      card('rnw-p3-load', 10, 10, 780, 'gray', '<div class="hd">Kaede Precision · ' + fmt(M14.load) + ' MWh a year</div>' +
        '<div class="rnw-load"><i class="rnw-seg rnw-seg-on" id="rnw-p3-on" style="width:' + M14_ONP + '%"></i><i class="rnw-seg rnw-seg-ppa" id="rnw-p3-ppa" style="left:' + M14_ONP + '%;width:' + M14_PP + '%"></i>' +
        '<em class="rnw-goal hidden" id="rnw-p3-goal" style="left:' + M14.goal + '%"></em></div>' +
        '<div class="rnw-loadl"><span id="rnw-p3-lon" class="hidden">rooftop ' + fmt(M14_ON) + ' MWh (' + M14_ONP + '%)</span>' +
        '<span id="rnw-p3-lppa" class="hidden">off-site PPA ' + fmt(M14_PPA) + ' MWh</span><span id="rnw-p3-ltot" class="hidden"><b>' + M14_TP + '%</b> ≥ goal ' + M14.goal + '%</span></div>') +
      card('rnw-p3-phys', 10, 134, 380, 'blue', '<div class="hd">Physical PPA</div><div class="rnw-flow"><span>solar farm</span>›<span>grid</span>›<span>retailer</span>›<span>factory</span></div>' +
        '<div class="rnw-sm">power + green value delivered</div>') +
      card('rnw-p3-virt', 10, 244, 380, 'purple', '<div class="hd">Virtual PPA</div><div class="rnw-flow"><span>farm sells to market</span>⇄<span>price gap settled</span></div>' +
        '<div class="rnw-sm">certificates go to the factory</div>') +
      card('rnw-p3-money', 406, 134, 384, 'green', '<div class="hd">Grid price vs PPA ' + kwh(M14.ppa) + ': yearly result</div>' +
        '<svg class="rnw-svg" width="360" height="146" viewBox="0 0 360 146" aria-hidden="true"><line class="rnw-axis" x1="8" y1="' + C14.base + '" x2="354" y2="' + C14.base + '"/>' +
        '<line class="rnw-mark" x1="8" y1="' + y14(M14.ppa) + '" x2="354" y2="' + y14(M14.ppa) + '"/>' + bars14 + '</svg>') +
      box('rnw-p3-risk', 406, 340, 384, '<span class="chip amber">midday shape</span> <span class="chip red">developer strength</span> <span class="chip gray">20-year term</span>', 'rnw-chips') +
      moral('rnw-p3-moral', 'A PPA buys certainty and green power, not a promise of cheaper power'),
    vis: {
      'rnw-p3-load': 0, 'rnw-p3-goal': 0, 'rnw-p3-on': 1, 'rnw-p3-lon': 1, 'rnw-p3-ppa': 2, 'rnw-p3-lppa': 2, 'rnw-p3-ltot': 3,
      'rnw-p3-phys': 4, 'rnw-p3-virt': 5, 'rnw-p3-money': 6, 'rnw-p3-g1': 6, 'rnw-p3-g0': 7, 'rnw-p3-g2': 7, 'rnw-p3-risk': 8, 'rnw-p3-moral': 9
    },
    steps: [
      { line: N14.at('h', 'cl', 'hg', 'goal'), say: fill('Your client, <b>Kaede Precision</b>, uses {l} MWh of power a year. Its big customers want suppliers to cut emissions, so it targets <b>50% renewable power by 2030</b>.', { l: fmt(M14.load) }), wait: 4200 },
      { line: N14.at('ho', 'on'), say: fill('Start on site: a 2 MW rooftop system makes about {o} MWh, only <b>{p}%</b> of the load. The roofs are too small.', { o: fmt(M14_ON), p: M14_ONP }) },
      { line: N14.at('off'), say: fill('So add an <b>off-site PPA</b>: a new 20 MW solar farm elsewhere, contracted for 20 years, making about {p} MWh.', { p: fmt(M14_PPA) }) },
      { line: N14.at('goal'), say: fill('Together: {t} MWh = <b>{p}%</b>. The goal is met, and the new farm adds capacity that would not exist otherwise.', { t: fmt(M14_TOT), p: M14_TP }) },
      { line: N14.at('hs', 'phys'), say: '<b>Physical PPA</b>: the power travels over the grid, and a <b>retailer</b> delivers it to the factory with its green value.' },
      { line: N14.at('virt'), say: '<b>Virtual PPA</b>: the farm sells into the market, the two sides settle the <b>price gap</b>, and the non-fossil certificates go to the factory.', wait: 4000 },
      { line: N14.at('hm', 'fix'), say: fill('The PPA fixes {p} for 20 years. The factory pays about {g} from the grid today, so it saves <b>{s}</b> a year now.', { p: kwh(M14.ppa), g: kwh(M14.grid), s: yen(M14_NOW) }) },
      { line: N14.at('hedge'), say: fill('If grid prices rise to {h}, the saving grows to {sh}. If they fall to {l}, the PPA costs {sl} more. It is a <b>hedge</b>, not a guaranteed saving.', { h: kwh(M14.hi), sh: yen(M14_HI), l: kwh(M14.lo), sl: yen(-M14_LO) }), wait: 4400 },
      { line: N14.at('risk'), say: 'Other risks: solar’s midday <b>shape</b> against a 24-hour factory, the developer’s financial strength, and a 20-year term longer than most business plans.', wait: 4200 },
      { line: N14.at('hk', 'k'), say: 'A PPA buys <b>certainty and green power</b>, not a promise of cheaper power.' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rnw-case-pr': {
      facts: [
        ['Energy bridge', 'A waterfall from last year’s MWh to this year’s, one bar per cause'],
        ['Weather effect', 'Change in irradiation × capacity × last year’s PR'],
        ['Plant effect', 'This year’s irradiation × capacity × change in PR'],
        ['IV curve test', 'Measures a string’s current and voltage to find faulty modules or connections'],
        ['SLA', 'Service level agreement: for example, how fast the O&M company must fix an inverter']
      ],
      pitfalls: [
        'Blaming the O&M company before taking the weather out.',
        'Recommending every fix at once without ranking by return.',
        'Forgetting that cleaning must be repeated; it is a yearly cost.'
      ],
      uses: [
        'Annual performance reviews for owners and lenders.',
        'Technical due diligence before buying an operating plant.',
        'Renegotiating O&M contracts with PR or availability targets.'
      ],
      interview: [
        { q: 'Energy fell 9% year on year. How do you start?', a: 'Get irradiation and meter data, split the change into a weather effect and a plant (PR) effect, then dig into alarms and O&M logs for the plant part.' },
        { q: 'How would you rank three possible fixes?', a: 'By the yen they recover per yen spent, then by speed and risk. Also check whether the cost repeats every year or is one-off.' }
      ]
    },
    'rnw-case-fip': {
      facts: [
        ['Capture price', 'The average market price a plant actually earns, weighted by when it produces'],
        ['Cannibalisation', 'Lots of solar lowers midday prices, so solar’s capture price falls'],
        ['Balancing market', 'Where grid operators buy fast up or down capacity to keep the grid stable'],
        ['Capacity payments', 'Payments for being available when the grid needs it, separate from energy sold'],
        ['Sensitivity analysis', 'Changing one input at a time to see which assumptions matter most']
      ],
      pitfalls: [
        'Using the average market price instead of solar’s lower capture price.',
        'Treating today’s balancing and capacity prices as fixed for 15 years.',
        'Leaving out battery augmentation or replacement costs.'
      ],
      uses: [
        'Investment committee papers for new solar and storage projects.',
        'Choosing an aggregator and contract structure under FIP.',
        'Bank due diligence on merchant (market) revenue.'
      ],
      interview: [
        { q: 'Why is solar’s capture price usually below the average market price?', a: 'Solar produces at the same hours as all other solar, when prices are lowest. The more solar on the grid, the bigger the gap.' },
        { q: 'A battery’s case depends mostly on balancing revenue. What do you recommend?', a: 'Run sensitivities, secure part of that income with contracts (for example an aggregator agreement), and only proceed if payback still fits the battery life in the downside case.' }
      ]
    },
    'rnw-case-ppa': {
      facts: [
        ['Off-site PPA', 'The plant is elsewhere; power or its value reaches the buyer over the grid'],
        ['On-site PPA', 'A developer builds solar on the buyer’s site and sells the power to them'],
        ['Additionality', 'The contract causes new renewable capacity to be built'],
        ['Hedge', 'A fixed price that protects against rises but gives up the benefit of falls'],
        ['RE100', 'A global initiative of companies committing to 100% renewable electricity']
      ],
      pitfalls: [
        'Selling a PPA as a guaranteed saving.',
        'Ignoring the hourly mismatch between solar output and a 24-hour load.',
        'Signing a 20-year contract without checking the developer’s strength.'
      ],
      uses: [
        'Manufacturers meeting supply-chain decarbonisation requests.',
        'Data centres and offices buying renewable power at scale.',
        'Developers financing new plants with a long-term buyer.'
      ],
      interview: [
        { q: 'Physical or virtual PPA for a company with factories in several areas?', a: 'A virtual PPA can cover sites in many areas because it settles financially and moves certificates, while a physical PPA needs a retailer to deliver power to each site.' },
        { q: 'The CFO asks: will this PPA save us money?', a: 'Today, yes, at the current grid price. Over 20 years it depends on market prices: it fixes our cost, which is a hedge. The certain benefits are price stability and the renewable share.' }
      ]
    }
  });
})();
