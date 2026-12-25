/* Renewable Energy track: Advanced (level 'adv'). Rules, risks, digital and AI: battery storage,
 * curtailment and grid connection, selling power under FIT, FIP and PPAs, and AI for underperformance.
 * Japan facts are stated as of 2026 and only at the level of structure (general education, not legal or
 * financial advice). Same conventions as core.js: notes looked up by key, lesson() paints the full end
 * state of every step, numbers come from fixed data with a drift check. Every class and id starts with
 * rnw- (CSS: advanced.css). People, companies, prices and figures are fictional examples. */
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
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  /* ======================= 8. Battery storage ======================= */
  var N8 = notes('rnw-storage', [
    ['h', '# Battery Storage: Selling Time'],
    ['', ''],
    ['hd', '# The duck-shaped day'],
    ['mid', '- Midday: solar floods the grid, prices fall'],
    ['eve', '- Evening: demand stays, solar is gone, prices jump'],
    ['', ''],
    ['hb', '# A battery'],
    ['pw', '- Power (MW): how fast it charges or discharges'],
    ['en', '- Energy (MWh): how much it holds'],
    ['dur', '- MWh ÷ MW = duration in hours'],
    ['rte', '- Round-trip efficiency: some energy is lost'],
    ['', ''],
    ['hm', '# The money'],
    ['arb', '- Arbitrage: buy low, sell high'],
    ['stack', '- Stack: balancing services, capacity payments, less curtailment'],
    ['risk', '- Risks: degradation, fire safety, shrinking spreads'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- A battery sells time']
  ]);
  var M8 = {
    price: [9, 8, 8, 8, 8, 9, 10, 9, 6, 4, 2, 2, 2, 2, 4, 7, 12, 18, 18, 18, 18, 14, 11, 10],   /* ¥/kWh by hour, example */
    mw: 20, mwh: 80, rte: 0.88, ch: [10, 11, 12, 13], dis: [17, 18, 19, 20]
  };
  var M8_DUR = M8.mwh / M8.mw;
  var M8_IN = M8.ch.length * M8.mw, M8_OUT = Math.round(M8_IN * M8.rte * 10) / 10;
  var M8_COST = sum(M8.ch.map(function (h) { return M8.mw * M8.price[h]; })) / 1000;                  /* ¥M */
  var M8_REV = Math.round(sum(M8.dis.map(function (h) { return M8_OUT / M8.dis.length * M8.price[h]; })) / 1000 * 10000) / 10000;
  var M8_SPREAD = Math.round((M8_REV - M8_COST) * 10000) / 10000;
  var M8_LO = Math.min.apply(null, M8.price), M8_HI = Math.max.apply(null, M8.price);
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  if (M8_DUR !== 4 || M8_IN !== M8.mwh || M8_OUT !== 70.4 || M8_COST !== 0.16 || M8_REV !== 1.2672 || M8_SPREAD !== 1.1072 || M8_LO !== 2 || M8_HI !== 18) throw new Error('rnw-storage: data drifted');
  var C8 = { x0: 14, dx: 20, bw: 14, base: 176, k: 7.5 };
  var p8 = M8.price.map(function (v, h) {
    var x = C8.x0 + h * C8.dx, c = M8.ch.indexOf(h) >= 0 ? ' rnw-chg' : M8.dis.indexOf(h) >= 0 ? ' rnw-dis' : '';
    return '<rect class="rnw-bar rnw-price' + c + '" x="' + x + '" y="' + (C8.base - v * C8.k) + '" width="' + C8.bw + '" height="' + v * C8.k + '"/>';
  }).join('');
  var band = function (id, hs, cls) {
    var x = C8.x0 + hs[0] * C8.dx - 3, w = hs.length * C8.dx;
    return '<rect id="' + id + '" class="rnw-band ' + cls + ' hidden" x="' + x + '" y="8" width="' + w + '" height="' + (C8.base - 8) + '" rx="6"/>';
  };
  var t8 = [0, 6, 12, 18, 23].map(function (h) { return '<text class="rnw-tick" x="' + (C8.x0 + h * C8.dx + 7) + '" y="194" text-anchor="middle">' + h + ':00</text>'; }).join('');
  var soc = function (a, pct, txt) { a.css('rnw-a1-soc', 'height', pct + '%'); a.text('rnw-a1-soct', txt); };
  S.push(lesson({
    level: 'adv', id: 'rnw-storage', title: 'Battery Storage: Selling Time', pillar: 'Storage', file: 'storage.md',
    tag: 'Charge when solar makes power cheap, discharge into the <b>evening peak</b>: then stack more revenues on top.',
    code: N8.code,
    html:
      card('rnw-a1-chart', 20, 14, 520, 'amber', '<div class="hd">Market price by hour (¥/kWh, example)</div>' +
        '<svg class="rnw-svg" width="496" height="200" viewBox="0 0 496 200" aria-hidden="true">' +
        band('rnw-a1-bc', M8.ch, 'rnw-bandc') + band('rnw-a1-bd', M8.dis, 'rnw-bandd') +
        '<line class="rnw-axis" x1="8" y1="' + C8.base + '" x2="492" y2="' + C8.base + '"/>' + p8 + t8 + '</svg>') +
      card('rnw-a1-bat', 560, 14, 220, 'blue', '<div class="hd">Battery 20 MW / 80 MWh</div>' +
        '<div class="rnw-batt"><i class="rnw-soc" id="rnw-a1-soc"></i><span id="rnw-a1-soct">0%</span></div>' +
        field('rnw-a1-f0', 'Duration', M8_DUR + ' h') + field('rnw-a1-f1', 'Round trip', Math.round(M8.rte * 100) + '%')) +
      card('rnw-a1-math', 560, 236, 220, 'green', '<div class="hd">One day</div>' +
        field('rnw-a1-m0', 'Sold ' + M8_OUT + ' MWh', yen(r2(M8_REV))) + field('rnw-a1-m1', 'Bought ' + M8_IN + ' MWh', '− ' + yen(r2(M8_COST))) +
        field('rnw-a1-m2', 'Spread', yen(r2(M8_SPREAD)))) +
      box('rnw-a1-stack', 20, 262, 520, '<span class="chip green">arbitrage</span> <span class="chip blue">balancing services</span> <span class="chip purple">capacity payments</span> <span class="chip amber">less curtailment</span>', 'rnw-chips') +
      box('rnw-a1-risk', 20, 316, 520, '<span class="chip red">degradation per cycle</span> <span class="chip red">fire safety</span> <span class="chip gray">spreads shrink as batteries join</span>', 'rnw-chips') +
      moral('rnw-a1-moral', 'A battery sells time: buy cheap midday power, sell it in the evening peak'),
    vis: {
      'rnw-a1-chart': 0, 'rnw-a1-bat': 1, 'rnw-a1-f0': 1, 'rnw-a1-f1': 1, 'rnw-a1-bc': 2, 'rnw-a1-bd': 4,
      'rnw-a1-math': 5, 'rnw-a1-m0': 5, 'rnw-a1-m1': 5, 'rnw-a1-m2': 5, 'rnw-a1-stack': 6, 'rnw-a1-risk': 7, 'rnw-a1-moral': 8
    },
    steps: [
      { line: N8.at('h', 'hd', 'mid', 'eve'), say: fill('On a sunny spring day, solar floods the grid at midday and the price falls to <b>{lo}</b>. After sunset, demand stays and it jumps to <b>{hi}</b>.', { lo: kwh(M8_LO), hi: kwh(M8_HI) }), run: function (a) { soc(a, 0, '0%'); } },
      { line: N8.at('hb', 'pw', 'en', 'dur'), say: fill('A battery has two ratings: <b>power</b> ({p} MW, how fast) and <b>energy</b> ({e} MWh, how much). {e} ÷ {p} = a <b>{d}-hour</b> battery.', { p: M8.mw, e: M8.mwh, d: M8_DUR }), run: function (a) { soc(a, 0, '0%'); } },
      { line: N8.at('arb'), say: fill('It charges from 10:00 to 14:00, when power is cheapest: {e} MWh for only <b>{c}</b>.', { e: M8_IN, c: yen(r2(M8_COST)) }), run: function (a) { soc(a, 100, '100%'); } },
      { line: N8.at('rte'), say: 'It holds the energy through the afternoon. Some is lost in charging, storage and conversion: that is the <b>round-trip efficiency</b>.', run: function (a) { soc(a, 100, '100%'); } },
      { line: N8.at('eve', 'rte'), say: fill('From 17:00 to 21:00 it discharges into the evening peak. At {r}% round trip, <b>{o} MWh</b> comes back out.', { r: Math.round(M8.rte * 100), o: M8_OUT }), run: function (a) { soc(a, 0, '0%'); } },
      { line: N8.at('arb'), say: fill('Sales {r} − purchases {c} = <b>{s}</b> on a day like this. Buying low and selling high is called <b>arbitrage</b>.', { r: yen(r2(M8_REV)), c: yen(r2(M8_COST)), s: yen(r2(M8_SPREAD)) }), run: function (a) { soc(a, 0, '0%'); }, wait: 4000 },
      { line: N8.at('stack'), say: 'Few days have spreads this wide, so arbitrage alone rarely pays for a battery. Owners <b>stack</b> revenues: balancing services, capacity payments and avoided curtailment.', run: function (a) { soc(a, 0, '0%'); }, wait: 4000 },
      { line: N8.at('risk'), say: 'Watch the risks: <b>degradation</b> with every cycle, fire safety, and spreads that shrink as more batteries join the market.', run: function (a) { soc(a, 0, '0%'); } },
      { line: N8.at('hk', 'k'), say: 'A battery <b>sells time</b>: it moves cheap midday energy into the expensive evening.', run: function (a) { soc(a, 0, '0%'); } }
    ]
  }));

  /* ======================= 9. Curtailment and grid connection ======================= */
  var N9 = notes('rnw-curtailment', [
    ['h', '# Curtailment and Grid Connection'],
    ['', ''],
    ['hg', '# Grid connection'],
    ['conn', '- Substation, meter, an agreed export limit'],
    ['proc', '- Apply → grid impact study → pay for upgrades → contract'],
    ['', ''],
    ['hc', '# Curtailment (output control)'],
    ['why', '- Low demand + lots of sun: supply > demand'],
    ['cap', '- The grid operator caps output for some hours'],
    ['lost', '- Curtailed MWh are never made or paid'],
    ['', ''],
    ['hj', '# In Japan (as of 2026)'],
    ['order', '- Priority order: thermal and pumped hydro first, then other areas, biomass, then solar and wind'],
    ['kyu', '- Kyushu first curtailed solar at scale in 2018; now several areas'],
    ['nf', '- Non-firm connection: connect sooner, accept curtailment when lines are full'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- A MWh only counts if the grid can take it']
  ]);
  var M9 = { start: 6, pot: [2, 8, 16, 24, 31, 36, 38, 36, 31, 24, 16, 8, 2], cap: 24, from: 9, to: 15, price: 10 };
  var M9_POT = sum(M9.pot);
  var M9_CUT = sum(M9.pot.map(function (v, i) { var h = M9.start + i; return h >= M9.from && h <= M9.to ? Math.max(0, v - M9.cap) : 0; }));
  var M9_PCT = Math.round(M9_CUT / M9_POT * 1000) / 10, M9_LOST = M9_CUT * M9.price / 1000;
  if (M9_POT !== 272 || M9_CUT !== 52 || M9_PCT !== 19.1 || M9_LOST !== 0.52) throw new Error('rnw-curtailment: data drifted');
  var C9 = { x0: 18, dx: 36, bw: 26, base: 172, k: 4 };
  var b9 = M9.pot.map(function (v, i) {
    var h = M9.start + i, x = C9.x0 + i * C9.dx, capped = h >= M9.from && h <= M9.to && v > M9.cap, ok = capped ? M9.cap : v;
    return '<rect class="rnw-bar rnw-sun" x="' + x + '" y="' + (C9.base - ok * C9.k) + '" width="' + C9.bw + '" height="' + ok * C9.k + '"/>' +
      (capped ? '<rect class="rnw-bar rnw-cut" x="' + x + '" y="' + (C9.base - v * C9.k) + '" width="' + C9.bw + '" height="' + (v - M9.cap) * C9.k + '"/>' : '');
  }).join('');
  var capX0 = C9.x0 + (M9.from - M9.start) * C9.dx - 4, capX1 = C9.x0 + (M9.to - M9.start) * C9.dx + C9.bw + 4, capY = C9.base - M9.cap * C9.k;
  var t9 = [6, 9, 12, 15, 18].map(function (h) { return '<text class="rnw-tick" x="' + (C9.x0 + (h - M9.start) * C9.dx + 13) + '" y="190" text-anchor="middle">' + h + ':00</text>'; }).join('');
  var node9 = function (id, x, t, head, body) { return card(id, x, 10, 150, t, '<div class="hd">' + head + '</div><div class="rnw-sm">' + body + '</div>', 62); };
  var row = function (n, text) { return '<div class="rnw-row"><b>' + n + '</b><span>' + text + '</span></div>'; };
  S.push(lesson({
    level: 'adv', id: 'rnw-curtailment', title: 'Curtailment and Grid Connection', pillar: 'Grid', file: 'curtailment.md',
    tag: 'No grid connection, no project; and on mild sunny days the grid operator may <b>cap your output</b>.',
    code: N9.code,
    html:
      node9('rnw-a2-plant', 20, 'amber', 'Solar park', '40 MW') + box('rnw-a2-ar0', 172, 30, 26, '›', 'rnw-arrow') +
      node9('rnw-a2-sub', 200, 'purple', 'Substation', 'meter + breaker') + box('rnw-a2-ar1', 352, 30, 26, '›', 'rnw-arrow') +
      node9('rnw-a2-grid', 380, 'blue', 'Grid', 'export limit 40 MW') +
      card('rnw-a2-proc', 548, 10, 240, 'gray', '<div class="hd">Getting connected</div>' +
        row('1', 'apply') + row('2', 'grid impact study') + row('3', 'pay for upgrades') + row('4', 'contract, then build')) +
      card('rnw-a2-chart', 16, 88, 516, 'amber', '<div class="hd">A sunny holiday in May: MW each hour</div>' +
        '<svg class="rnw-svg" width="492" height="196" viewBox="0 0 492 196" aria-hidden="true">' +
        '<line class="rnw-axis" x1="8" y1="' + C9.base + '" x2="492" y2="' + C9.base + '"/>' + b9 + t9 +
        '<g id="rnw-a2-cap" class="hidden"><line class="rnw-mark rnw-red" x1="' + capX0 + '" y1="' + capY + '" x2="' + capX1 + '" y2="' + capY + '"/></g></svg>' +
        '<div class="rnw-note rnw-red hidden" id="rnw-a2-capt" style="left:' + (capX1 + 18) + 'px;top:' + (capY + 22) + 'px">cap 24 MW</div>') +
      card('rnw-a2-day', 548, 88, 240, 'red', '<div class="hd">That day</div>' +
        field('rnw-a2-f0', 'Could make', M9_POT + ' MWh') + field('rnw-a2-f1', 'Curtailed', M9_CUT + ' MWh (' + M9_PCT + '%)') +
        field('rnw-a2-f2', 'Lost revenue', yen(M9_LOST))) +
      card('rnw-a2-order', 548, 228, 240, 'purple', '<div class="hd">Who is cut first (Japan)</div>' +
        row('1', 'thermal down, pumped hydro') + row('2', 'send to other areas') + row('3', 'biomass') + row('4', 'solar and wind') + row('5', 'nuclear, hydro, geothermal')) +
      box('rnw-a2-jp', 16, 346, 516, '<span class="chip blue">Kyushu: first at scale, 2018</span> <span class="chip gray">mostly spring and autumn</span>', 'rnw-chips') +
      box('rnw-a2-resp', 16, 346, 516, '<span class="chip green">battery</span> <span class="chip green">demand at midday</span> <span class="chip green">more lines</span> <span class="chip purple">non-firm</span>', 'rnw-chips') +
      moral('rnw-a2-moral', 'A MWh only counts if the grid can take it'),
    vis: {
      'rnw-a2-plant': 0, 'rnw-a2-ar0': 0, 'rnw-a2-sub': 0, 'rnw-a2-ar1': 0, 'rnw-a2-grid': 0, 'rnw-a2-proc': [1, 1],
      'rnw-a2-chart': 2, 'rnw-a2-day': 2, 'rnw-a2-f0': 2, 'rnw-a2-cap': 3, 'rnw-a2-capt': 3, 'rnw-a2-f1': 4, 'rnw-a2-f2': 4,
      'rnw-a2-order': 5, 'rnw-a2-jp': [6, 6], 'rnw-a2-resp': 7, 'rnw-a2-moral': 8
    },
    steps: [
      { line: N9.at('h', 'hg', 'conn'), say: 'Before a plant can sell anything, it needs a <b>grid connection</b>: a substation, a meter, and an agreed export limit, here 40 MW.', run: function (a) { a.rm('rnw-a2-chart', 'rnw-cuton'); } },
      { line: N9.at('proc'), say: 'Getting one takes time: apply, wait for a <b>grid impact study</b>, pay for any line upgrades, then sign and build. Grid access can make or break a project.', run: function (a) { a.rm('rnw-a2-chart', 'rnw-cuton'); }, wait: 4000 },
      { line: N9.at('hc', 'why'), say: fill('A sunny holiday in May: factories are closed, demand is low, and the plant could make <b>{p} MWh</b>.', { p: M9_POT }), run: function (a) { a.rm('rnw-a2-chart', 'rnw-cuton'); } },
      { line: N9.at('cap'), say: 'Supply would exceed demand, so the grid operator orders <b>output control</b> (curtailment): at most 24 MW from 09:00 to 15:00.', run: function (a) { a.rm('rnw-a2-chart', 'rnw-cuton'); } },
      { line: N9.at('lost'), say: fill('<b>{c} MWh</b> ({p}%) is never produced. At {pr}, that is {l} of revenue gone in one day.', { c: M9_CUT, p: M9_PCT, pr: kwh(M9.price), l: yen(M9_LOST) }), run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); } },
      { line: N9.at('hj', 'order'), say: 'In Japan the cuts follow a <b>priority order</b>: thermal plants turn down and pumped hydro soaks up power first, then power goes to other areas, then biomass, and only then solar and wind.', run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); }, wait: 4600 },
      { line: N9.at('kyu'), say: 'Kyushu, with a lot of solar, was the first area to curtail it at scale, in 2018. Now it happens in several areas, mostly on mild spring and autumn days.', run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); }, wait: 4000 },
      { line: N9.at('nf'), say: 'Responses: <b>batteries</b>, shifting demand to midday, more lines between areas, and <b>non-firm</b> connections: connect sooner, accept curtailment when lines are full.', run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); }, wait: 4200 },
      { line: N9.at('hk', 'k'), say: 'A MWh only counts if the <b>grid can take it</b>: check connection terms and curtailment risk before you invest.', run: function (a) { a.add('rnw-a2-chart', 'rnw-cuton'); } }
    ]
  }));

  /* ======================= 10. PPA, FIT and FIP ======================= */
  var N10 = notes('rnw-ppa-fit-fip', [
    ['h', '# Selling Power: FIT, FIP and PPAs'],
    ['', ''],
    ['hf', '# FIT (feed-in tariff)'],
    ['fit', '- Fixed price per kWh for a long period'],
    ['fitj', '- Japan: since July 2012; paid by a surcharge on bills'],
    ['fitw', '- No reason to care when you produce'],
    ['', ''],
    ['hp', '# FIP (feed-in premium)'],
    ['fip', '- Japan: since April 2022'],
    ['prem', '- Premium = base price − reference price'],
    ['time', '- Sell at market prices + premium: timing matters'],
    ['bal', '- The plant handles balancing, often via an aggregator'],
    ['', ''],
    ['ha', '# PPA (power purchase agreement)'],
    ['ppa', '- Long contract with a buyer at an agreed price'],
    ['kind', '- Physical (power via a retailer) or virtual (financial + certificates)'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- FIT pays for MWh; FIP and PPAs reward the right MWh']
  ]);
  var M10 = { base: 10, ref: 7, slots: [{ h: '12:00', mkt: 5 }, { h: '18:00', mkt: 9 }] };
  var M10_PREM = M10.base - M10.ref;
  M10.slots.forEach(function (s) { s.tot = s.mkt + M10_PREM; });
  if (M10_PREM !== 3 || M10.slots[0].tot !== 8 || M10.slots[1].tot !== 12 || !(M10.slots[0].tot < M10.base && M10.slots[1].tot > M10.base)) throw new Error('rnw-ppa-fit-fip: data drifted');
  var C10 = { base: 172, k: 12 };
  var y10 = function (v) { return C10.base - v * C10.k; };
  var stackBar = function (i, x) {
    var s = M10.slots[i];
    return '<g id="rnw-a3-s' + i + '" class="hidden"><rect class="rnw-bar rnw-mkt" x="' + x + '" y="' + y10(s.mkt) + '" width="70" height="' + s.mkt * C10.k + '"/>' +
      '<rect class="rnw-bar rnw-prem" x="' + x + '" y="' + y10(s.tot) + '" width="70" height="' + M10_PREM * C10.k + '"/>' +
      '<text class="rnw-lbl" x="' + (x + 35) + '" y="' + (y10(s.tot) - 6) + '" text-anchor="middle">' + kwh(s.tot) + '</text>' +
      '<text class="rnw-tick" x="' + (x + 35) + '" y="' + (C10.base + 16) + '" text-anchor="middle">' + s.h + '</text></g>';
  };
  var scheme = function (id, x, t, head, rows) { return card(id, x, 10, 244, t, '<div class="hd">' + head + '</div>' + rows); };
  var li = function (id, text) { return '<div class="rnw-li hidden" id="' + id + '">' + text + '</div>'; };
  var cell = function (t) { return '<span>' + t + '</span>'; };
  S.push(lesson({
    level: 'adv', id: 'rnw-ppa-fit-fip', title: 'Selling Power: FIT, FIP and PPAs', pillar: 'Revenue', file: 'fit-fip-ppa.md',
    tag: 'A fixed tariff, a <b>market price plus premium</b>, or a long contract with a buyer: who carries the price and balancing risk?',
    code: N10.code,
    html:
      scheme('rnw-a3-fit', 10, 'green', 'FIT · feed-in tariff', li('rnw-a3-t0', 'fixed price per kWh, long term') + li('rnw-a3-t1', 'Japan: since July 2012') + li('rnw-a3-t2', 'paid by a surcharge on power bills')) +
      scheme('rnw-a3-fip', 278, 'blue', 'FIP · feed-in premium', li('rnw-a3-p0', 'market price + premium') + li('rnw-a3-p1', 'Japan: since April 2022') + li('rnw-a3-p2', 'the plant handles balancing')) +
      scheme('rnw-a3-ppa', 546, 'purple', 'PPA · purchase agreement', li('rnw-a3-a0', 'agreed price, 10–20 years') + li('rnw-a3-a1', 'physical or virtual') + li('rnw-a3-a2', 'buyer gets the green value')) +
      card('rnw-a3-chart', 10, 136, 470, 'blue', '<div class="hd">FIP: what the plant earns per kWh</div>' +
        '<svg class="rnw-svg" width="446" height="194" viewBox="0 0 446 194" aria-hidden="true">' +
        '<line class="rnw-axis" x1="8" y1="' + C10.base + '" x2="440" y2="' + C10.base + '"/>' +
        '<line class="rnw-mark" x1="8" y1="' + y10(M10.base) + '" x2="300" y2="' + y10(M10.base) + '"/>' +
        '<line class="rnw-mark rnw-gray" x1="8" y1="' + y10(M10.ref) + '" x2="300" y2="' + y10(M10.ref) + '"/>' +
        '<text class="rnw-lbl" x="306" y="' + (y10(M10.base) + 4) + '">base ' + kwh(M10.base) + '</text>' +
        '<text class="rnw-lbl" x="306" y="' + (y10(M10.ref) + 4) + '">reference ' + kwh(M10.ref) + '</text>' +
        stackBar(0, 60) + stackBar(1, 190) + '</svg>' +
        '<div class="rnw-legend"><span class="rnw-k rnw-km">market</span><span class="rnw-k rnw-kp">premium</span></div>') +
      card('rnw-a3-prem', 500, 136, 290, 'blue', '<div class="hd">Premium (example)</div>' +
        field('rnw-a3-f0', 'Base price', kwh(M10.base)) + field('rnw-a3-f1', 'Reference price', kwh(M10.ref)) + field('rnw-a3-f2', 'Premium', kwh(M10_PREM))) +
      card('rnw-a3-tab', 10, 136, 780, 'gray', '<div class="hd">Who carries what</div>' +
        '<div class="rnw-tab rnw-th">' + cell('') + cell('FIT') + cell('FIP') + cell('PPA') + '</div>' +
        '<div class="rnw-tab">' + cell('Price') + cell('fixed') + cell('market + premium') + cell('agreed in the contract') + '</div>' +
        '<div class="rnw-tab">' + cell('Balancing') + cell('not the plant') + cell('the plant (or aggregator)') + cell('set in the contract') + '</div>' +
        '<div class="rnw-tab">' + cell('Reason to time output') + cell('none') + cell('strong') + cell('depends on terms') + '</div>' +
        '<div class="rnw-tab">' + cell('Green value') + cell('not the plant’s to sell') + cell('the plant can sell it') + cell('goes to the buyer') + '</div>') +
      moral('rnw-a3-moral', 'FIT pays for MWh; FIP and PPAs reward the right MWh'),
    vis: {
      'rnw-a3-fit': 0, 'rnw-a3-fip': 0, 'rnw-a3-ppa': 0, 'rnw-a3-t0': 1, 'rnw-a3-t1': 1, 'rnw-a3-t2': 2,
      'rnw-a3-p0': 3, 'rnw-a3-p1': 3, 'rnw-a3-chart': [3, 7], 'rnw-a3-prem': [4, 7], 'rnw-a3-f0': 4, 'rnw-a3-f1': 4, 'rnw-a3-f2': 4,
      'rnw-a3-s0': 5, 'rnw-a3-s1': 5, 'rnw-a3-p2': 6, 'rnw-a3-a0': 7, 'rnw-a3-a1': 7, 'rnw-a3-a2': 7, 'rnw-a3-tab': 8, 'rnw-a3-moral': 9
    },
    steps: [
      { line: N10.at('h'), say: 'There are three main ways to be paid for renewable power: a <b>feed-in tariff</b> (FIT), a <b>feed-in premium</b> (FIP), or a <b>PPA</b> with a buyer.' },
      { line: N10.at('hf', 'fit', 'fitj'), say: 'Under a <b>FIT</b>, the plant is paid a fixed price for every kWh over a long period (20 years for most non-household solar). Japan’s FIT began in July 2012.' },
      { line: N10.at('fitj', 'fitw'), say: 'Electricity users fund it through a <b>surcharge</b> on their bills, and the plant has no reason to care <b>when</b> it produces.' },
      { line: N10.at('hp', 'fip'), say: 'Japan added <b>FIP</b> in April 2022. The plant sells at market prices and receives a <b>premium</b> on top.' },
      { line: N10.at('prem'), say: fill('The premium = a <b>base price</b> set for the project − a <b>reference price</b> worked out from market prices. Here {b} − {r} = <b>{p}</b>.', { b: kwh(M10.base), r: kwh(M10.ref), p: kwh(M10_PREM) }), wait: 4000 },
      { line: N10.at('time'), say: fill('Now timing matters. Noon power sells at {m0}, so {t0} with the premium. Evening power sells at {m1}: <b>{t1}</b>, above the base price.', { m0: kwh(M10.slots[0].mkt), t0: kwh(M10.slots[0].tot), m1: kwh(M10.slots[1].mkt), t1: kwh(M10.slots[1].tot) }), wait: 4400 },
      { line: N10.at('bal'), say: 'In return the plant takes on <b>balancing</b>: it plans its output and pays for imbalances, often through an aggregator. Large new projects are now steered to FIP, and FIT plants may apply to switch.', wait: 4600 },
      { line: N10.at('ha', 'ppa', 'kind'), say: 'A <b>PPA</b> is a long contract with a buyer, often a company, at an agreed price. It can be <b>physical</b> (power delivered through a retailer) or <b>virtual</b> (a financial settlement plus certificates).', wait: 4600 },
      { line: N10.at('fitw', 'bal', 'kind'), say: 'Each scheme puts <b>price risk</b> and <b>balancing risk</b> in a different place. Read the contract or the rules for the exact terms.', wait: 4200 },
      { line: N10.at('hk', 'k'), say: 'FIT pays for any MWh; <b>FIP and PPAs</b> reward the right MWh at the right time.' }
    ]
  }));

  /* ======================= 11. AI for underperformance ======================= */
  var N11 = notes('rnw-ai-anomaly', [
    ['h', '# AI for Finding Lost MWh'],
    ['', ''],
    ['hm', '# Two signals'],
    ['exp', '- Expected model: irradiance + temperature → kWh'],
    ['peer', '- Peer check: same sky, same kWh per kWp'],
    ['', ''],
    ['hr', '# Two rules'],
    ['lim', '- Limit: more than 5% below the median'],
    ['trend', '- Trend: falling day after day'],
    ['', ''],
    ['ha', '# Alerts people trust'],
    ['cause', '- Likely cause + suggested check'],
    ['dq', '- Data quality first: frozen or missing sensors'],
    ['fb', '- Technicians’ findings become labels'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- AI finds the lost MWh; people confirm and fix']
  ]);
  var M11 = { sy: [4.10, 4.12, 4.08, 4.11, 3.62, 4.09, 4.13, 3.95], lim: -5, drift: [-0.5, -1.0, -1.5, -2.0, -2.5, -3.0, -3.5] };
  var srt = M11.sy.slice().sort(function (p, q) { return p - q; });
  var M11_MED = Math.round((srt[3] + srt[4]) / 2 * 1000) / 1000;
  var dev = function (v) { return Math.round((v / M11_MED - 1) * 1000) / 10; };
  var M11_D5 = dev(M11.sy[4]), M11_D8 = dev(M11.sy[7]);
  var flagged = M11.sy.map(dev).map(function (d, i) { return d < M11.lim ? i : -1; }).filter(function (i) { return i >= 0; });
  var n11 = M11.drift.length, mx = (n11 - 1) / 2, my = sum(M11.drift) / n11;
  var M11_SLOPE = Math.round(sum(M11.drift.map(function (v, i) { return (i - mx) * (v - my); })) / sum(M11.drift.map(function (v, i) { return (i - mx) * (i - mx); })) * 100) / 100;
  if (M11_MED !== 4.095 || M11_D5 !== -11.6 || M11_D8 !== -3.5 || flagged.length !== 1 || flagged[0] !== 4 || M11_SLOPE !== -0.5 || M11.drift[n11 - 1] !== M11_D8) throw new Error('rnw-ai-anomaly: data drifted');
  var C11 = { x0: 16, dx: 56, bw: 36, base: 150, lo: 3.4, k: 180 };
  var y11 = function (v) { return C11.base - (v - C11.lo) * C11.k; };
  var b11 = M11.sy.map(function (v, i) {
    var x = C11.x0 + i * C11.dx;
    return '<rect id="rnw-a4-b' + i + '" class="rnw-bar rnw-inv hidden" x="' + x + '" y="' + y11(v) + '" width="' + C11.bw + '" height="' + (v - C11.lo) * C11.k + '"/>' +
      '<text class="rnw-tick" x="' + (x + 18) + '" y="' + (C11.base + 15) + '" text-anchor="middle">' + (i < 9 ? '0' : '') + (i + 1) + '</text>';
  }).join('');
  var limV = M11_MED * (1 + M11.lim / 100);
  var C11b = { x0: 24, dx: 50, base: 20, k: 14 };   /* drift chart: 0% at top, −6% at the bottom */
  var yd = function (v) { return C11b.base - v * C11b.k; };
  var dpath = M11.drift.map(function (v, i) { return (i ? 'L' : 'M') + (C11b.x0 + i * C11b.dx) + ' ' + yd(v); }).join(' ');
  S.push(lesson({
    level: 'adv', id: 'rnw-ai-anomaly', title: 'AI for Finding Lost MWh', pillar: 'AI', file: 'ai-anomaly.md',
    tag: 'An expected-output model, a <b>peer check</b> and a <b>trend rule</b> find failing equipment days before a person would.',
    code: N11.code,
    html:
      card('rnw-a4-model', 10, 10, 250, 'purple', '<div class="hd">Expected model</div><div class="rnw-sm hidden" id="rnw-a4-mx">irradiance + temperature<br>→ <b>expected kWh</b> per inverter<br>trained on healthy history</div>') +
      card('rnw-a4-peer', 276, 10, 514, 'blue', '<div class="hd">Today: kWh per kWp, 8 inverters (axis from 3.4)</div>' +
        '<svg class="rnw-svg" width="490" height="170" viewBox="0 0 490 170" aria-hidden="true">' +
        '<line class="rnw-axis" x1="8" y1="' + C11.base + '" x2="470" y2="' + C11.base + '"/>' + b11 +
        '<g id="rnw-a4-med" class="hidden"><line class="rnw-mark" x1="8" y1="' + y11(M11_MED) + '" x2="458" y2="' + y11(M11_MED) + '"/></g>' +
        '<g id="rnw-a4-lim" class="hidden"><line class="rnw-mark rnw-red" x1="8" y1="' + y11(limV) + '" x2="458" y2="' + y11(limV) + '"/></g></svg>' +
        '<div class="rnw-readout" id="rnw-a4-read"></div>') +
      card('rnw-a4-drift', 10, 220, 370, 'amber', '<div class="hd">INV-08: % below median, 7 days</div>' +
        '<svg class="rnw-svg" width="346" height="108" viewBox="0 0 346 108" aria-hidden="true">' +
        '<line class="rnw-axis" x1="10" y1="' + yd(0) + '" x2="340" y2="' + yd(0) + '"/>' +
        '<line class="rnw-mark rnw-red" x1="10" y1="' + yd(M11.lim) + '" x2="340" y2="' + yd(M11.lim) + '"/>' +
        '<text class="rnw-tick" x="338" y="' + (yd(M11.lim) - 5) + '" text-anchor="end">−5%</text>' +
        '<path id="rnw-a4-dl" class="rnw-ln rnw-amberln hidden" pathLength="1" d="' + dpath + '"/></svg>') +
      card('rnw-a4-queue', 396, 220, 394, 'red', '<div class="hd">Alert queue</div>' +
        '<div class="rnw-li hidden" id="rnw-a4-q0"><b>INV-05</b> ' + M11_D5 + '% today → check string fuses</div>' +
        '<div class="rnw-li hidden" id="rnw-a4-q1"><b>INV-08</b> ' + M11_SLOPE + '%/day for 7 days → check soiling</div>') +
      box('rnw-a4-good', 396, 330, 394, '<span class="chip gray">data quality first</span> <span class="chip blue">explain each alert</span> <span class="chip green">feedback = labels</span>', 'rnw-chips') +
      moral('rnw-a4-moral', 'AI finds the lost MWh; people confirm and fix them'),
    vis: {
      'rnw-a4-model': 0, 'rnw-a4-mx': 1, 'rnw-a4-peer': 2, 'rnw-a4-b0': 2, 'rnw-a4-b1': 2, 'rnw-a4-b2': 2, 'rnw-a4-b3': 2, 'rnw-a4-b4': 2, 'rnw-a4-b5': 2, 'rnw-a4-b6': 2, 'rnw-a4-b7': 2,
      'rnw-a4-med': 3, 'rnw-a4-read': 3, 'rnw-a4-lim': 4, 'rnw-a4-drift': 5, 'rnw-a4-dl': 5, 'rnw-a4-queue': 7, 'rnw-a4-q0': 7, 'rnw-a4-q1': 7,
      'rnw-a4-good': 8, 'rnw-a4-moral': 9
    },
    steps: [
      { line: N11.at('h'), say: 'A 50 MWp plant has 40 inverters and thousands of panel strings. Nobody can watch every curve by eye, so software does the first pass.', run: function (a) { a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); } },
      { line: N11.at('hm', 'exp'), say: 'First, a model predicts what each inverter <b>should</b> make from irradiance and temperature, trained on the plant’s own healthy history.', run: function (a) { a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); } },
      { line: N11.at('peer'), say: 'Second, compare <b>peers</b>: inverters under the same sky should make about the same kWh per kWp. Here is today for 8 of them.', run: function (a) { a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); } },
      { line: N11.at('peer'), say: fill('The median is <b>{m}</b> kWh/kWp. Each inverter’s gap from the median is the signal, not its raw output.', { m: M11_MED }), run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.text('rnw-a4-read', 'median ' + M11_MED);
      } },
      { line: N11.at('hr', 'lim'), say: fill('<b>INV-05</b> is {d}% below the median, past the −5% limit. A sudden drop like this often means a blown string fuse or a tripped string.', { d: Math.abs(M11_D5) }), run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4', 'rnw-flag'); a.text('rnw-a4-read', 'INV-05 ' + M11_D5 + '%');
      } },
      { line: N11.at('trend'), say: fill('INV-08 is only {d}% below, so the limit stays quiet. But its history shows a <b>steady slide</b>.', { d: Math.abs(M11_D8) }), run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4', 'rnw-flag'); a.add('rnw-a4-b7', 'rnw-warn'); a.text('rnw-a4-read', 'INV-08 ' + M11_D8 + '%');
      } },
      { line: N11.at('trend'), say: fill('A <b>trend rule</b> catches it: falling {s}% a day for 7 days. A slow loss points to soiling or creeping damage, found days before the limit.', { s: Math.abs(M11_SLOPE) }), run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4 rnw-a4-b7', 'rnw-flag'); a.text('rnw-a4-read', 'INV-08 ' + M11_SLOPE + '%/day');
      } },
      { line: N11.at('ha', 'cause'), say: 'Each alert goes into a queue with a <b>likely cause</b> and a suggested check, so technicians start in the right place.', run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4 rnw-a4-b7', 'rnw-flag'); a.text('rnw-a4-read', '2 alerts');
      } },
      { line: N11.at('dq', 'fb'), say: 'Make it trustworthy: check <b>data quality</b> first (frozen or missing sensors), explain every alert, and feed technicians’ findings back as labels.', run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4 rnw-a4-b7', 'rnw-flag'); a.text('rnw-a4-read', '2 alerts');
      }, wait: 4200 },
      { line: N11.at('hk', 'k'), say: 'AI <b>finds</b> the lost MWh; people <b>confirm and fix</b> them.', run: function (a) {
        a.rm('rnw-a4-b4 rnw-a4-b7', 'rnw-flag rnw-warn'); a.add('rnw-a4-b4 rnw-a4-b7', 'rnw-flag'); a.text('rnw-a4-read', '2 alerts');
      } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rnw-storage': {
      facts: [
        ['MW vs MWh', 'Power rating vs energy capacity; 20 MW / 80 MWh is a 4-hour battery'],
        ['Round-trip efficiency', 'Energy out ÷ energy in; lithium-ion systems are often around 85–90%'],
        ['State of charge', 'How full the battery is, in %'],
        ['Arbitrage', 'Buying energy when it is cheap and selling it when it is expensive'],
        ['Revenue stacking', 'Earning from several services with the same battery: energy, balancing, capacity']
      ],
      pitfalls: [
        'Counting the best day’s spread for every day of the year.',
        'Ignoring degradation: capacity falls with cycles and age.',
        'Promising the same MWh to two services at once.'
      ],
      uses: [
        'Solar-plus-storage plants that move midday output to the evening.',
        'Standalone grid batteries that sell balancing services.',
        'Factories that cut peak demand charges.'
      ],
      interview: [
        { q: 'A 50 MW / 100 MWh battery: what is its duration?', a: '100 ÷ 50 = 2 hours at full power.' },
        { q: 'Why does a battery’s business case usually need more than arbitrage?', a: 'Wide price spreads happen on some days only, and they shrink as more storage joins. Balancing and capacity revenues make the income steadier.' }
      ]
    },
    'rnw-curtailment': {
      facts: [
        ['Curtailment', 'Reducing a plant’s output below what it could make, on the grid operator’s order or by contract'],
        ['Output control (出力制御)', 'Japan’s term for grid-ordered curtailment of generators'],
        ['Priority dispatch rule', 'The order in which Japan’s grid operators reduce supply when there is too much'],
        ['Grid impact study', 'The operator’s check of what a new connection needs, and what upgrades cost'],
        ['Non-firm connection', 'Connecting without waiting for upgrades, accepting curtailment when lines are congested']
      ],
      pitfalls: [
        'Modelling revenue with zero curtailment in an area that already curtails.',
        'Assuming the export limit equals the panel size.',
        'Signing a connection offer without reading the curtailment terms.'
      ],
      uses: [
        'Choosing sites with spare grid capacity.',
        'Sizing a battery to absorb curtailed energy.',
        'Due diligence on curtailment history before buying a plant.'
      ],
      interview: [
        { q: 'Why does curtailment happen mostly on spring and autumn holidays?', a: 'Sun is strong but demand is low: no heating or cooling load, and factories and offices are closed. Supply can exceed what the grid can use or send away.' },
        { q: 'What can a developer do about curtailment risk?', a: 'Pick sites with grid room, add storage, sign contracts that share the risk, and check the area’s curtailment history and rules.' }
      ]
    },
    'rnw-ppa-fit-fip': {
      facts: [
        ['FIT', 'Feed-in tariff: a fixed purchase price per kWh for a set period; Japan since July 2012'],
        ['FIP', 'Feed-in premium: market sales plus a premium; Japan since April 2022'],
        ['Reference price', 'A market-based price used to compute the FIP premium; it is updated over time'],
        ['Aggregator', 'A company that pools plants to forecast, trade and balance them together'],
        ['Corporate PPA', 'A long contract between a generator and a company; physical or virtual'],
        ['Non-fossil certificate', 'Japan’s certificate for the zero-carbon value of power, traded separately']
      ],
      pitfalls: [
        'Assuming FIP income equals the base price: it depends on when you produce and the reference price.',
        'Forgetting imbalance costs when moving from FIT to FIP.',
        'Quoting exact FIT or FIP prices from memory: they change by year, size and technology.'
      ],
      uses: [
        'Choosing a revenue scheme for a new project.',
        'Corporate buyers meeting renewable electricity targets.',
        'Aggregators bundling many small FIP plants.'
      ],
      interview: [
        { q: 'What changes for a plant owner moving from FIT to FIP?', a: 'Income now depends on market prices plus a premium, so timing matters, and the owner takes on forecasting and balancing, often through an aggregator. The owner can also sell the environmental value.' },
        { q: 'Physical vs virtual PPA?', a: 'Physical: power is delivered to the buyer, usually through a retailer. Virtual: a financial settlement against market prices, with certificates moving to the buyer, while the power is sold in the market.' }
      ]
    },
    'rnw-ai-anomaly': {
      facts: [
        ['Specific yield', 'kWh per kWp: makes inverters of different sizes comparable'],
        ['Peer comparison', 'Comparing units under the same weather; robust to forecast errors'],
        ['Residual', 'Actual − expected; the signal an anomaly model watches'],
        ['Trend rule', 'Flags a steady slope, catching slow losses before a fixed limit'],
        ['Thermal imaging', 'Drone or handheld IR cameras that find hot spots in modules']
      ],
      pitfalls: [
        'Alerting on bad data: a frozen sensor looks like a perfect plant.',
        'Too many alerts: technicians stop reading them.',
        'Training on periods with curtailment or outages as if they were normal.'
      ],
      uses: [
        'Fleet monitoring centres ranking inverters by lost MWh.',
        'Wind turbine vibration models that predict gearbox failures.',
        'ML forecasting of output for trading and balancing.'
      ],
      interview: [
        { q: 'Why compare an inverter with its peers instead of only with a weather model?', a: 'Peers share the same sky, so forecast and sensor errors cancel out. A unit that falls behind its neighbours is very likely to have its own problem.' },
        { q: 'How do you keep anomaly alerts useful?', a: 'Check data quality first, set limits with the O&M team, attach a likely cause and a suggested check, and track which alerts were real to tune the rules.' }
      ]
    }
  });
})();
