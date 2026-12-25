/* Renewable Energy track: Foundations (level 'core'). How a plant makes money, solar and wind basics,
 * MW versus MWh and the capacity factor.
 * Stage is 800 x 450 px. The right panel is a NOTES panel: each note line has a fixed key, and steps find
 * their lines by key (N.at('key')), so the Japanese text never breaks the lookup.
 * Every step paints its full end state: lesson() shows exactly the items whose [from, to] step range covers
 * the step and hides the rest, then the step's own run() sets every changing value. So a deep link lands on
 * the same picture as playback. Every number on stage comes from the fixed data at the top of each lesson,
 * and a check throws if it drifts. Every class and id starts with rnw- (CSS: core.css).
 * People, companies and figures are fictional examples. */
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

  /* ======================= 1. How a plant makes money ======================= */
  var N1 = notes('rnw-money', [
    ['h', '# How a Renewable Plant Makes Money'],
    ['ex', 'Example: Hikari Solar Park, 40 MW'],
    ['', ''],
    ['hv', '# The value chain'],
    ['dev', '- Develop: land, permits, grid connection'],
    ['fin', '- Finance: investors’ equity + bank debt'],
    ['bld', '- Build: an EPC contractor builds it'],
    ['op', '- Operate: O&M for 20 years or more'],
    ['sell', '- Sell: every MWh to a buyer'],
    ['', ''],
    ['hm', '# The money'],
    ['capex', '- Capex: a big cost up front'],
    ['opex', '- Opex: a small cost every year'],
    ['fuel', '- Fuel is free: sun and wind'],
    ['rev', '- Revenue = MWh sold × price'],
    ['pay', '- Payback: when total cash turns positive'],
    ['', ''],
    ['ht', '# Terms'],
    ['ipp', '- IPP: independent power producer'],
    ['off', '- Offtaker: whoever buys the power'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Pay once to build, then earn per MWh for decades']
  ]);
  var M1 = { mw: 40, cf: 0.15, hours: 8760, price: 14, capex: 6400, opex: 160, life: 20 }; /* money in ¥M, price ¥/kWh */
  var M1_MWH = Math.round(M1.mw * M1.hours * M1.cf);
  var M1_REV = M1_MWH * M1.price / 1000;                 /* MWh × 1,000 kWh × ¥ / 1,000,000 = ¥M */
  var M1_NET = M1_REV - M1.opex;
  var M1_CUM = [];
  for (var y1 = 0; y1 <= M1.life; y1++) M1_CUM.push(-M1.capex + y1 * M1_NET);
  var M1_PAY = M1_CUM.findIndex(function (c) { return c >= 0; });
  if (M1_MWH !== 52560 || Math.round(M1_REV) !== 736 || Math.round(M1_NET) !== 576 || M1_PAY !== 12) throw new Error('rnw-money: data drifted');
  var C1 = { x0: 18, dx: 20, bw: 13, zero: 90, k: 76 / M1.capex };
  var m1Bars = M1_CUM.map(function (c, y) {
    var h = Math.max(2, Math.abs(c) * C1.k), x = C1.x0 + y * C1.dx;
    return '<rect id="rnw-c1-b' + y + '" class="rnw-bar ' + (c < 0 ? 'rnw-neg' : 'rnw-pos') + ' hidden" x="' + x + '" y="' + (c < 0 ? C1.zero : C1.zero - h) + '" width="' + C1.bw + '" height="' + h + '"/>';
  }).join('');
  var m1Ticks = [0, 5, 10, 15, 20].map(function (y) {
    return '<text class="rnw-tick" x="' + (C1.x0 + y * C1.dx + C1.bw / 2) + '" y="180" text-anchor="middle">' + y + '</text>';
  }).join('');
  var m1PayX = C1.x0 + M1_PAY * C1.dx + C1.bw / 2;
  var V1 = {
    'rnw-c1-d0': 0, 'rnw-c1-a0': 1, 'rnw-c1-d1': 1, 'rnw-c1-a1': 2, 'rnw-c1-d2': 2, 'rnw-c1-a2': 3, 'rnw-c1-d3': 3, 'rnw-c1-a3': 4, 'rnw-c1-d4': 4,
    'rnw-c1-money': 1, 'rnw-c1-f0': 1, 'rnw-c1-f1': 3, 'rnw-c1-f2': 4, 'rnw-c1-f3': 4, 'rnw-c1-f4': 4, 'rnw-c1-f5': 5,
    'rnw-c1-chart': 6, 'rnw-c1-pay': 6, 'rnw-c1-terms': 7, 'rnw-c1-moral': 8
  };
  M1_CUM.forEach(function (c, y) { V1['rnw-c1-b' + y] = 6; });
  var chain = function (id, x, t, head, body) { return card(id, x, 10, 136, t, '<div class="hd">' + head + '</div><div class="rnw-sm">' + body + '</div>', 80); };
  var arrow = function (id, x) { return box(id, x, 36, 20, '›', 'rnw-arrow'); };
  S.push(lesson({
    level: 'core', id: 'rnw-money', title: 'How a Renewable Plant Makes Money', pillar: 'Business', file: 'plant-money.md',
    tag: 'Build once, then <b>sell every MWh</b> for decades: the value chain and the cash curve of a solar park.',
    code: N1.code,
    html:
      chain('rnw-c1-d0', 10, 'gray', 'Develop', 'land · permits · grid connection') + arrow('rnw-c1-a0', 148) +
      chain('rnw-c1-d1', 168, 'blue', 'Finance', 'equity + bank debt') + arrow('rnw-c1-a1', 306) +
      chain('rnw-c1-d2', 326, 'amber', 'Build', 'EPC contractor, about a year') + arrow('rnw-c1-a2', 464) +
      chain('rnw-c1-d3', 484, 'purple', 'Operate', 'O&amp;M for 20+ years') + arrow('rnw-c1-a3', 622) +
      chain('rnw-c1-d4', 642, 'green', 'Sell', 'every MWh to a buyer') +
      card('rnw-c1-money', 10, 104, 300, 'gray', '<div class="hd">Hikari Solar Park · 40 MW</div>' +
        field('rnw-c1-f0', 'Capex (build)', yen(M1.capex)) +
        field('rnw-c1-f1', 'Opex a year', yen(M1.opex)) +
        field('rnw-c1-f2', 'Energy a year', fmt(M1_MWH) + ' MWh') +
        field('rnw-c1-f3', 'Price', kwh(M1.price)) +
        field('rnw-c1-f4', 'Revenue a year', yen(Math.round(M1_REV))) +
        field('rnw-c1-f5', 'Net cash a year', yen(Math.round(M1_NET)))) +
      card('rnw-c1-chart', 330, 104, 460, 'green', '<div class="hd">Cumulative cash, year 0 to 20</div>' +
        '<svg class="rnw-svg" width="432" height="184" viewBox="0 0 432 184" aria-hidden="true">' +
        '<line class="rnw-axis" x1="8" y1="' + C1.zero + '" x2="428" y2="' + C1.zero + '"/>' + m1Bars + m1Ticks +
        '<g id="rnw-c1-pay" class="hidden"><line class="rnw-mark" x1="' + m1PayX + '" y1="6" x2="' + m1PayX + '" y2="168"/></g></svg>' +
        '<div class="rnw-note" style="left:' + (m1PayX - 150) + 'px">' + fill('payback ▸ year {y}', { y: M1_PAY }) + '</div>') +
      box('rnw-c1-terms', 10, 350, 780, '<span class="chip blue">IPP: owns and runs the plant</span> <span class="chip green">Offtaker: buys the power</span> <span class="chip amber">Capex · Opex</span>', 'rnw-chips') +
      moral('rnw-c1-moral', 'Pay once to build, then earn per MWh for decades'),
    vis: V1,
    steps: [
      { line: N1.at('h', 'ex', 'hv', 'dev'), say: 'Meet <b>Hikari Solar Park</b>, a 40 MW plant. Every project starts with <b>development</b>: land, permits and a grid connection.' },
      { line: N1.at('fin', 'capex'), say: fill('Building it costs about <b>{c}</b> up front (capex). Investors bring equity and banks lend the rest.', { c: yen(M1.capex) }) },
      { line: N1.at('bld'), say: 'An <b>EPC contractor</b> (engineering, procurement and construction) builds the plant, usually in about a year.' },
      { line: N1.at('op', 'opex'), say: fill('Then <b>O&amp;M</b> (operations and maintenance) runs it for 20 years or more. Opex is small: about {o} a year.', { o: yen(M1.opex) }) },
      { line: N1.at('sell', 'rev'), say: fill('The money comes from <b>selling every MWh</b>: {e} MWh a year × {p} = <b>{r}</b>.', { e: fmt(M1_MWH), p: kwh(M1.price), r: yen(Math.round(M1_REV)) }) },
      { line: N1.at('fuel'), say: fill('Sun and wind cost nothing, so after opex about <b>{n} a year</b> is left to repay the build cost.', { n: yen(Math.round(M1_NET)) }) },
      { line: N1.at('pay'), say: fill('Cumulative cash starts deep in the red and climbs every year. It turns positive in <b>year {y}</b>: the payback point.', { y: M1_PAY }), wait: 4200 },
      { line: N1.at('ht', 'ipp', 'off'), say: 'Two words you will hear: an <b>IPP</b> (independent power producer) owns the plant, and the <b>offtaker</b> buys its power.' },
      { line: N1.at('hk', 'k'), say: 'Renewables are <b>pay once, earn for decades</b>: the price per MWh and the MWh you deliver decide everything.' }
    ]
  }));

  /* ======================= 2. Solar: from sunlight to the grid ======================= */
  var N2 = notes('rnw-solar', [
    ['h', '# Solar Power: From Sunlight to the Grid'],
    ['', ''],
    ['hc', '# The chain'],
    ['pv', '- PV modules: light → DC power'],
    ['inv', '- Inverter: DC → AC, finds the best operating point'],
    ['tx', '- Transformer: steps the voltage up'],
    ['grid', '- Meter and grid connection'],
    ['', ''],
    ['hs', '# Sizing'],
    ['mwp', '- Modules in MWp (DC peak), inverters in MW (AC)'],
    ['ratio', '- DC/AC ratio above 1: more panels than inverter'],
    ['', ''],
    ['hd', '# A clear day'],
    ['bell', '- Output follows the sun: a bell curve'],
    ['clip', '- Above the inverter limit: clipped'],
    ['worth', '- Small clipping loss, more energy all day'],
    ['', ''],
    ['hl', '# What lowers output'],
    ['loss', '- Heat, dirt (soiling), shade, cloud'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Sized in MWp, sold in MWh, capped by the inverter']
  ]);
  var M2 = { dcmw: 50, acmw: 40, start: 5, dc: [0, 4, 12, 21, 30, 37, 43, 45, 43, 37, 30, 21, 12, 4, 0] }; /* MW each hour from 5:00 */
  var M2_DC = M2.dc.reduce(function (s, v) { return s + v; }, 0);
  var M2_CLIP = M2.dc.reduce(function (s, v) { return s + Math.max(0, v - M2.acmw); }, 0);
  var M2_AC = M2_DC - M2_CLIP;
  var M2_PCT = Math.round(M2_CLIP / M2_DC * 1000) / 10;
  var M2_RATIO = M2.dcmw / M2.acmw;
  if (M2_DC !== 339 || M2_CLIP !== 11 || M2_AC !== 328 || M2_PCT !== 3.2 || M2_RATIO !== 1.25) throw new Error('rnw-solar: data drifted');
  var C2 = { x0: 26, dx: 29, bw: 21, base: 186, k: 3.6 };
  var m2Bars = M2.dc.map(function (v, i) {
    var x = C2.x0 + i * C2.dx, ok = Math.min(v, M2.acmw), over = v - ok;
    return '<rect class="rnw-bar rnw-sun" x="' + x + '" y="' + (C2.base - ok * C2.k) + '" width="' + C2.bw + '" height="' + (ok * C2.k) + '"/>' +
      (over > 0 ? '<rect class="rnw-bar rnw-over" x="' + x + '" y="' + (C2.base - v * C2.k) + '" width="' + C2.bw + '" height="' + (over * C2.k) + '"/>' : '');
  }).join('');
  var m2Ticks = [6, 9, 12, 15, 18].map(function (h) {
    return '<text class="rnw-tick" x="' + (C2.x0 + (h - M2.start) * C2.dx + C2.bw / 2) + '" y="204" text-anchor="middle">' + h + ':00</text>';
  }).join('');
  var m2Lim = C2.base - M2.acmw * C2.k;
  S.push(lesson({
    level: 'core', id: 'rnw-solar', title: 'Solar Power: From Sunlight to the Grid', pillar: 'Technology', file: 'solar.md',
    tag: 'Modules make <b>DC</b>, the inverter makes <b>AC</b>, and on the brightest hours the inverter <b>clips</b> the peak.',
    code: N2.code,
    html:
      box('rnw-c2-sun', 22, 22, 96, '<div class="rnw-sunball"></div><small>sunlight</small>', 'rnw-sunbox') +
      card('rnw-c2-pv', 140, 20, 140, 'amber', '<div class="hd">PV modules</div><div class="rnw-sm">light → <b>DC</b><br>50 MWp</div>') +
      box('rnw-c2-a1', 286, 46, 30, '›', 'rnw-arrow') +
      card('rnw-c2-inv', 316, 20, 140, 'blue', '<div class="hd">Inverter</div><div class="rnw-sm">DC → <b>AC</b><br>40 MW limit</div>') +
      box('rnw-c2-a2', 462, 46, 30, '›', 'rnw-arrow') +
      card('rnw-c2-tx', 492, 20, 140, 'purple', '<div class="hd">Transformer</div><div class="rnw-sm">voltage up</div>') +
      box('rnw-c2-a3', 638, 46, 30, '›', 'rnw-arrow') +
      card('rnw-c2-grid', 668, 20, 112, 'green', '<div class="hd">Grid</div><div class="rnw-sm">via the meter</div>') +
      card('rnw-c2-chart', 20, 128, 500, 'amber', '<div class="hd">A clear day: MW each hour</div>' +
        '<svg class="rnw-svg" width="472" height="212" viewBox="0 0 472 212" aria-hidden="true">' +
        '<line class="rnw-axis" x1="14" y1="' + C2.base + '" x2="468" y2="' + C2.base + '"/>' + m2Bars + m2Ticks +
        '<g id="rnw-c2-lim" class="hidden"><line class="rnw-mark rnw-red" x1="14" y1="' + m2Lim + '" x2="468" y2="' + m2Lim + '"/></g></svg>' +
        '<div class="rnw-note rnw-red" id="rnw-c2-limt" style="right:12px;top:' + (m2Lim + 10) + 'px">inverter limit 40 MW</div>') +
      card('rnw-c2-size', 540, 128, 240, 'blue', '<div class="hd">Sizing and energy</div>' +
        field('rnw-c2-f0', 'DC / AC', M2.dcmw + ' MWp / ' + M2.acmw + ' MW') +
        field('rnw-c2-f1', 'DC/AC ratio', M2_RATIO) +
        field('rnw-c2-f2', 'Clipped', M2_CLIP + ' MWh (' + M2_PCT + '%)') +
        field('rnw-c2-f3', 'To the grid', M2_AC + ' MWh')) +
      box('rnw-c2-loss', 540, 304, 240, '<span class="chip red">heat</span> <span class="chip amber">dirt</span> <span class="chip gray">shade</span> <span class="chip blue">cloud</span>', 'rnw-chips') +
      moral('rnw-c2-moral', 'Sized in MWp, sold in MWh, capped by the inverter'),
    vis: {
      'rnw-c2-sun': 0, 'rnw-c2-pv': 0, 'rnw-c2-a1': 1, 'rnw-c2-inv': 1, 'rnw-c2-a2': 2, 'rnw-c2-tx': 2, 'rnw-c2-a3': 2, 'rnw-c2-grid': 2,
      'rnw-c2-size': 3, 'rnw-c2-f0': 3, 'rnw-c2-f1': 3, 'rnw-c2-chart': 4, 'rnw-c2-lim': 5, 'rnw-c2-limt': 5,
      'rnw-c2-f2': 6, 'rnw-c2-f3': 6, 'rnw-c2-loss': 7, 'rnw-c2-moral': 8
    },
    steps: [
      { line: N2.at('h', 'hc', 'pv'), say: 'Solar <b>PV modules</b> turn sunlight into <b>direct current</b> (DC). More light on the panel means more power.' },
      { line: N2.at('inv'), say: 'The grid runs on alternating current, so an <b>inverter</b> converts DC to AC. It also finds the panels’ best operating point.' },
      { line: N2.at('tx', 'grid'), say: 'A <b>transformer</b> steps the voltage up, and the power flows through the plant’s meter into the grid.' },
      { line: N2.at('hs', 'mwp', 'ratio'), say: fill('Panels are rated in <b>MWp</b> (DC peak), inverters in <b>MW</b> (AC). Here 50 MWp feeds 40 MW: a DC/AC ratio of <b>{r}</b>.', { r: M2_RATIO }) },
      { line: N2.at('hd', 'bell'), say: 'On a clear day, output rises and falls like a <b>bell</b>: zero at dawn, highest around noon, zero again at dusk.', run: function (a) { a.rm('rnw-c2-chart', 'rnw-clipon'); } },
      { line: N2.at('clip'), say: 'The inverter cannot pass more than 40 MW. Anything above that is <b>clipped</b>: lost, at noon on the best days.', run: function (a) { a.add('rnw-c2-chart', 'rnw-clipon'); } },
      { line: N2.at('worth'), say: fill('Clipping costs {c} of {d} MWh (<b>{p}%</b>). It still pays: the extra panels add output every morning and evening.', { c: M2_CLIP, d: M2_DC, p: M2_PCT }), run: function (a) { a.add('rnw-c2-chart', 'rnw-clipon'); }, wait: 4200 },
      { line: N2.at('hl', 'loss'), say: 'Real output is lower again: <b>heat</b> cuts panel efficiency, and dirt, shade and cloud block the light.', run: function (a) { a.add('rnw-c2-chart', 'rnw-clipon'); } },
      { line: N2.at('hk', 'k'), say: 'Solar output follows the sun: <b>sized in MWp, sold in MWh</b>, capped by the inverter.', run: function (a) { a.add('rnw-c2-chart', 'rnw-clipon'); } }
    ]
  }));

  /* ======================= 3. Wind: the power curve ======================= */
  var N3 = notes('rnw-wind', [
    ['h', '# Wind Power: The Power Curve'],
    ['', ''],
    ['hp', '# Power in the wind'],
    ['sweep', '- The rotor sweeps a big circle of air'],
    ['cube', '- Power grows with the cube of wind speed'],
    ['betz', '- Betz limit: at most 59.3% can be caught'],
    ['', ''],
    ['hc', '# The power curve (one turbine)'],
    ['cin', '- Below cut-in (3 m/s): no output'],
    ['rise', '- Then output climbs steeply'],
    ['rated', '- Rated speed (12 m/s): full 4 MW'],
    ['cout', '- Above cut-out (25 m/s): stops for safety'],
    ['', ''],
    ['hs', '# The site decides'],
    ['site', '- Hub height, steady winds, offshore sites'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Small changes in wind = big changes in MWh']
  ]);
  var M3 = { cin: 3, vr: 12, cout: 25, rated: 4 };
  var pw = function (v) { return v < M3.cin || v >= M3.cout ? 0 : v >= M3.vr ? M3.rated : M3.rated * (v * v * v - 27) / (M3.vr * M3.vr * M3.vr - 27); };
  var M3_P6 = Math.round(pw(6) * 100) / 100, M3_CUBE = Math.pow(10 / 5, 3);
  if (M3_P6 !== 0.44 || M3_CUBE !== 8 || pw(12) !== 4 || pw(25) !== 0) throw new Error('rnw-wind: data drifted');
  var C3 = { x0: 40, kx: 15, base: 214, ky: 44 };
  var cx = function (v) { return C3.x0 + v * C3.kx; }, cy = function (p) { return C3.base - p * C3.ky; };
  var seg = function (id, v0, v1) {
    var d = '';
    for (var v = v0; v <= v1 + 1e-9; v += 0.25) d += (d ? ' L' : 'M') + cx(v).toFixed(1) + ' ' + cy(pw(Math.min(v, v1 - 1e-6))).toFixed(1);
    return '<path id="' + id + '" class="rnw-ln hidden" pathLength="1" d="' + d + '"/>';
  };
  var m3Ticks = [0, 3, 6, 12, 25].map(function (v) { return '<text class="rnw-tick" x="' + cx(v) + '" y="232" text-anchor="middle">' + v + '</text>'; }).join('') +
    [0, 2, 4].map(function (p) { return '<text class="rnw-tick" x="30" y="' + (cy(p) + 4) + '" text-anchor="end">' + p + '</text>'; }).join('');
  var dotAt = function (a, v) { a.css('rnw-c3-dot', 'transform', 'translate(' + cx(v) + 'px,' + cy(pw(v)) + 'px)'); };
  var spin = function (a, c) { a.rm('rnw-c3-turb', 'rnw-stop rnw-slow rnw-fast'); a.add('rnw-c3-turb', c); };
  var TURB = '<svg class="rnw-turb" viewBox="0 0 200 230" aria-hidden="true">' +
    '<path class="rnw-tower" d="M96 80 L104 80 L110 226 L90 226 Z"/>' +
    '<g class="rnw-rotor"><path class="rnw-blade" d="M100 80 L94 6 Q100 0 104 8 Z"/><path class="rnw-blade" d="M100 80 L94 6 Q100 0 104 8 Z" transform="rotate(120 100 80)"/>' +
    '<path class="rnw-blade" d="M100 80 L94 6 Q100 0 104 8 Z" transform="rotate(240 100 80)"/></g><circle class="rnw-hub" cx="100" cy="80" r="7"/>' +
    '<circle id="rnw-c3-sweep" class="rnw-sweep hidden" cx="100" cy="80" r="76"/></svg>';
  S.push(lesson({
    level: 'core', id: 'rnw-wind', title: 'Wind Power: The Power Curve', pillar: 'Technology', file: 'wind.md',
    tag: 'A turbine’s output follows its <b>power curve</b>: nothing below cut-in, a steep climb, a flat top, a stop in storms.',
    code: N3.code,
    html:
      I('rnw-c3-turb', 40, 14, TURB + '<small class="rnw-cap">4 MW turbine</small>', { w: 200, cls: 'rnw-turbbox hidden' }) +
      card('rnw-c3-cube', 20, 246, 250, 'blue', '<div class="hd">Power ∝ speed³</div>' +
        field('rnw-c3-q0', '5 m/s', '1×') + field('rnw-c3-q1', '10 m/s', M3_CUBE + '×')) +
      box('rnw-c3-betz', 20, 358, 250, '<span class="chip purple">Betz limit 59.3%</span>', 'rnw-chips') +
      card('rnw-c3-chart', 296, 14, 484, 'green', '<div class="hd">Power curve: MW vs wind speed (m/s)</div>' +
        '<svg class="rnw-svg" width="456" height="240" viewBox="0 0 456 240" aria-hidden="true">' +
        '<line class="rnw-axis" x1="' + C3.x0 + '" y1="' + C3.base + '" x2="440" y2="' + C3.base + '"/><line class="rnw-axis" x1="' + C3.x0 + '" y1="20" x2="' + C3.x0 + '" y2="' + C3.base + '"/>' +
        m3Ticks + seg('rnw-c3-s0', 0, M3.cin) + seg('rnw-c3-s1', M3.cin, M3.vr) + seg('rnw-c3-s2', M3.vr, M3.cout) +
        '<path id="rnw-c3-s3" class="rnw-ln rnw-redln hidden" pathLength="1" d="M' + cx(M3.cout) + ' ' + cy(M3.rated) + ' L' + cx(M3.cout) + ' ' + C3.base + ' L' + cx(26) + ' ' + C3.base + '"/>' +
        '<circle id="rnw-c3-dot" class="rnw-dot hidden" r="7" cx="0" cy="0"/></svg>' +
        '<div class="rnw-readout" id="rnw-c3-read"></div>') +
      box('rnw-c3-site', 296, 318, 484, '<span class="chip gray">cut-in ' + M3.cin + ' m/s</span> <span class="chip green">rated ' + M3.vr + ' m/s</span> <span class="chip red">cut-out ' + M3.cout + ' m/s</span> <span class="chip blue">offshore: steadier wind</span>', 'rnw-chips') +
      moral('rnw-c3-moral', 'Small changes in wind are big changes in MWh'),
    vis: {
      'rnw-c3-turb': 0, 'rnw-c3-sweep': 0, 'rnw-c3-cube': 1, 'rnw-c3-betz': 2, 'rnw-c3-chart': 3, 'rnw-c3-s0': 3, 'rnw-c3-dot': 3,
      'rnw-c3-s1': 4, 'rnw-c3-s2': 5, 'rnw-c3-s3': 6, 'rnw-c3-site': 7, 'rnw-c3-moral': 8, 'rnw-c3-q0': 1, 'rnw-c3-q1': 1
    },
    steps: [
      { line: N3.at('h', 'hp', 'sweep'), say: 'A wind turbine’s blades sweep a big circle of air. The wind passing through it carries energy, and the rotor catches part of it.', run: function (a) { spin(a, 'rnw-slow'); } },
      { line: N3.at('cube'), say: fill('Power in the wind grows with the <b>cube</b> of wind speed: twice the speed gives <b>{x}×</b> the power.', { x: M3_CUBE }), run: function (a) { spin(a, 'rnw-fast'); } },
      { line: N3.at('betz'), say: 'No rotor can catch it all: the <b>Betz limit</b> is 59.3%. The best real turbines catch about 45–50%.', run: function (a) { spin(a, 'rnw-fast'); } },
      { line: N3.at('hc', 'cin'), say: fill('A <b>power curve</b> maps wind speed to output. Below the <b>cut-in</b> speed of {c} m/s, the turbine makes nothing.', { c: M3.cin }), run: function (a) {
        spin(a, 'rnw-stop'); dotAt(a, 2); a.text('rnw-c3-read', '2 m/s → 0 MW');
      } },
      { line: N3.at('rise'), say: fill('Above cut-in, output climbs steeply. At 6 m/s this {r} MW turbine makes only <b>{p} MW</b>.', { r: M3.rated, p: M3_P6 }), run: function (a) {
        spin(a, 'rnw-slow'); dotAt(a, 6); a.text('rnw-c3-read', '6 m/s → ' + M3_P6 + ' MW');
      } },
      { line: N3.at('rated'), say: fill('At the <b>rated speed</b> of {v} m/s it reaches its full {r} MW. In stronger wind, the blades turn (pitch) to spill the extra.', { v: M3.vr, r: M3.rated }), run: function (a) {
        spin(a, 'rnw-fast'); dotAt(a, 12); a.text('rnw-c3-read', '12 m/s → ' + M3.rated + ' MW');
      } },
      { line: N3.at('cout'), say: fill('In a storm, above <b>{c} m/s</b>, it stops and turns out of the wind to protect itself.', { c: M3.cout }), run: function (a) {
        spin(a, 'rnw-stop'); dotAt(a, M3.cout); a.text('rnw-c3-read', M3.cout + ' m/s → 0 MW');
      } },
      { line: N3.at('hs', 'site'), say: 'So the site matters most: hub height, steady winds, and <b>offshore</b> sites, where the wind is stronger and smoother.', run: function (a) {
        spin(a, 'rnw-fast'); dotAt(a, 12); a.text('rnw-c3-read', '12 m/s → ' + M3.rated + ' MW');
      } },
      { line: N3.at('hk', 'k'), say: 'Wind output swings with the <b>cube of wind speed</b>: small changes in wind are big changes in MWh.', run: function (a) {
        spin(a, 'rnw-fast'); dotAt(a, 12); a.text('rnw-c3-read', '12 m/s → ' + M3.rated + ' MW');
      } }
    ]
  }));

  /* ======================= 4. MW, MWh and capacity factor ======================= */
  var N4 = notes('rnw-capacity-factor', [
    ['h', '# MW, MWh and Capacity Factor'],
    ['', ''],
    ['hu', '# Two units'],
    ['mw', '- MW = power, a rate (like speed)'],
    ['mwh', '- MWh = energy, an amount (like distance)'],
    ['ex', '- 40 MW for 3 hours = 120 MWh'],
    ['', ''],
    ['hy', '# A year'],
    ['yr', '- 8,760 hours'],
    ['max', '- Most possible = MW × 8,760'],
    ['', ''],
    ['hc', '# Capacity factor'],
    ['cf', '- CF = actual MWh ÷ most possible MWh'],
    ['typ', '- Example values: solar 15%, onshore wind 25%, offshore wind 35%'],
    ['why', '- Below 100%: night, calm, maintenance, curtailment'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Compare plants by MWh, not MW']
  ]);
  var M4 = { hours: 8760, plants: [{ mw: 40, cf: 15 }, { mw: 30, cf: 25 }, { mw: 100, cf: 35 }] };
  M4.plants.forEach(function (p) { p.max = p.mw * M4.hours; p.mwh = Math.round(p.max * p.cf / 100); });
  if (M4.plants[0].max !== 350400 || M4.plants[0].mwh !== 52560 || M4.plants[1].mwh !== 65700 || M4.plants[2].mwh !== 306600 ||
      !(M4.plants[1].mwh > M4.plants[0].mwh)) throw new Error('rnw-capacity-factor: data drifted');
  var P4 = [{ y: 100, name: 'Solar park', t: 'amber' }, { y: 172, name: 'Onshore wind', t: 'blue' }, { y: 244, name: 'Offshore wind', t: 'green' }];
  var row4 = function (i) {
    var p = M4.plants[i], r = P4[i], h = Math.max(30, p.mw);
    return card('rnw-c4-l' + i, 20, r.y, 168, r.t, '<div class="hd">' + r.name + '</div><div class="rnw-sm">' + p.mw + ' MW · <b>' + fmt(p.mwh) + ' MWh</b></div>') +
      I('rnw-c4-b' + i, 204, r.y + 4, '<i class="rnw-fill ' + r.t + '" id="rnw-c4-x' + i + '"></i><span class="rnw-maxl">max ' + fmt(p.max) + ' MWh</span>',
        { w: 470, h: h, cls: 'rnw-yearbox hidden' }) +
      box('rnw-c4-c' + i, 690, r.y + 8, 90, '<b>CF ' + p.cf + '%</b>', 'rnw-cf');
  };
  var setFill = function (a, i, on) { a.css('rnw-c4-x' + i, 'width', on ? M4.plants[i].cf + '%' : '0%'); };
  var fills = function (a, k) { setFill(a, 0, k >= 3); setFill(a, 1, k >= 4); setFill(a, 2, k >= 5); };
  S.push(lesson({
    level: 'core', id: 'rnw-capacity-factor', title: 'MW, MWh and Capacity Factor', pillar: 'Basics', file: 'capacity-factor.md',
    tag: '<b>MW</b> is power, <b>MWh</b> is energy, and the <b>capacity factor</b> links them over a year.',
    code: N4.code,
    html:
      card('rnw-c4-units', 20, 14, 370, 'purple', '<div class="hd">MW vs MWh</div><div class="rnw-sm"><b>MW</b> = power (a rate) · <b>MWh</b> = energy (an amount)<br>40 MW × 3 h = <b>120 MWh</b></div>') +
      card('rnw-c4-year', 410, 14, 370, 'gray', '<div class="hd">A year = 8,760 hours</div><div class="rnw-sm">most possible = MW × 8,760 h<br>CF = actual ÷ most possible</div>') +
      row4(0) + row4(1) + row4(2) +
      box('rnw-c4-why', 20, 358, 760, '<span class="chip gray">night</span> <span class="chip blue">calm days</span> <span class="chip amber">maintenance</span> <span class="chip red">curtailment</span> <span class="chip purple">example values</span>', 'rnw-chips') +
      moral('rnw-c4-moral', 'Compare plants by MWh, not MW'),
    vis: {
      'rnw-c4-units': 0, 'rnw-c4-year': 1, 'rnw-c4-b0': 2, 'rnw-c4-l0': 3, 'rnw-c4-c0': 3,
      'rnw-c4-b1': 4, 'rnw-c4-l1': 4, 'rnw-c4-c1': 4, 'rnw-c4-b2': 5, 'rnw-c4-l2': 5, 'rnw-c4-c2': 5, 'rnw-c4-why': 6, 'rnw-c4-moral': 8
    },
    steps: [
      { line: N4.at('h', 'hu', 'mw', 'mwh', 'ex'), say: 'Two units cause most mix-ups. <b>MW</b> is power, a rate, like speed. <b>MWh</b> is energy, an amount, like distance.', run: fills },
      { line: N4.at('hy', 'yr', 'max'), say: 'A year has <b>8,760 hours</b>. A plant at full power all year would make MW × 8,760 MWh. Almost none does.', run: fills },
      { line: N4.at('max'), say: fill('Hikari Solar Park (40 MW) could make at most <b>{m} MWh</b> a year. The empty box is that full potential.', { m: fmt(M4.plants[0].max) }), run: fills },
      { line: N4.at('hc', 'cf'), say: fill('It really makes {e} MWh. Actual ÷ most possible is the <b>capacity factor</b>: {c}%.', { e: fmt(M4.plants[0].mwh), c: M4.plants[0].cf }), run: fills },
      { line: N4.at('typ'), say: fill('An onshore wind farm of only 30 MW, at {c}%, makes <b>{e} MWh</b>: more than the bigger solar park.', { c: M4.plants[1].cf, e: fmt(M4.plants[1].mwh) }), run: fills },
      { line: N4.at('typ'), say: fill('Offshore wind blows harder and steadier: 100 MW at {c}% gives <b>{e} MWh</b>.', { c: M4.plants[2].cf, e: fmt(M4.plants[2].mwh) }), run: fills },
      { line: N4.at('why'), say: 'Why never 100%? <b>Night</b>, calm days, maintenance, and <b>curtailment</b> when the grid cannot take the power.', run: fills },
      { line: N4.at('typ'), say: 'These capacity factors are <b>example values</b>: real ones depend on the site, the design and each year’s weather.', run: fills },
      { line: N4.at('hk', 'k'), say: 'Compare plants by <b>MWh</b>, not MW: the capacity factor turns one into the other.', run: fills }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rnw-money': {
      facts: [
        ['IPP', 'Independent power producer: a company that owns plants and sells their power, not a utility'],
        ['EPC', 'Engineering, procurement and construction: one contractor designs, buys and builds the plant'],
        ['Capex / Opex', 'Capital expense (the build, paid once) / operating expense (O&M, land, insurance, paid yearly)'],
        ['Offtaker', 'The buyer of the power: a utility, a retailer, a company under a PPA, or the market'],
        ['Project finance', 'Banks lend against the plant’s future cash, not the owner’s balance sheet']
      ],
      pitfalls: [
        'Looking at MW instead of MWh: revenue is energy × price.',
        'Forgetting that most of the cost is paid before the first kWh is sold.',
        'Treating “payback year” as profit: the plant must also repay interest and cover repairs and the end-of-life cost.',
        'Ignoring the grid connection: without one, a site is worth little.'
      ],
      uses: [
        'Investment memos: capex, yearly cash and payback on one page.',
        'Developer pipelines: tracking sites from land to grid connection.',
        'Bank due diligence before lending to a project.'
      ],
      interview: [
        { q: 'Why are renewable projects so sensitive to interest rates?', a: 'Almost all the cost is capex paid up front and financed with debt, while the fuel is free. Higher rates raise the yearly cost of that capital, so the price needed per MWh rises.' },
        { q: 'Name the main steps of the renewable value chain.', a: 'Develop (land, permits, grid), finance, build (EPC), operate (O&M), and sell the power to an offtaker.' }
      ]
    },
    'rnw-solar': {
      facts: [
        ['PV', 'Photovoltaic: a cell that turns light directly into electricity'],
        ['MWp', 'Megawatt peak: DC module power under standard test conditions'],
        ['Inverter', 'Converts DC to AC and runs MPPT (maximum power point tracking)'],
        ['DC/AC ratio', 'Module MWp ÷ inverter MW; often above 1, so some clipping is accepted'],
        ['Irradiance', 'Sunlight power on a surface, in W/m²; about 1,000 W/m² on a clear noon']
      ],
      pitfalls: [
        'Comparing plants by MWp when they sell MWh through smaller inverters.',
        'Treating clipping as a fault: a little is a design choice.',
        'Forgetting temperature: hot panels make less power.'
      ],
      uses: [
        'Utility-scale solar parks and rooftop systems.',
        'Design tools that size the DC/AC ratio for the lowest cost per MWh.',
        'Energy yield reports for banks.'
      ],
      interview: [
        { q: 'Why would a designer put 50 MWp of panels behind 40 MW of inverters?', a: 'Panels are cheaper than inverters and grid capacity. Extra DC raises output in the mornings, evenings and on cloudy days; the small loss from clipping at noon is worth it.' },
        { q: 'What does an inverter do in a PV plant?', a: 'It turns DC from the modules into grid AC and keeps the modules at their maximum power point. It also follows grid rules, for example reducing output on command.' }
      ]
    },
    'rnw-wind': {
      facts: [
        ['Power curve', 'Output of a turbine at each wind speed, from the maker’s tests'],
        ['Cut-in / rated / cut-out', 'Speed where it starts / reaches full power / stops for safety (example 3 / 12 / 25 m/s)'],
        ['Cube law', 'Power in wind = ½ × air density × swept area × speed³'],
        ['Betz limit', '59.3%: the most energy any rotor can take from the wind'],
        ['Pitch control', 'Turning the blades to spill wind above rated speed']
      ],
      pitfalls: [
        'Using average wind speed: because of the cube, the spread of speeds matters, not just the average.',
        'Measuring wind at the wrong height: speed grows with height.',
        'Ignoring wake losses: turbines downwind of others get less wind.'
      ],
      uses: [
        'Energy yield estimates from a year or more of site wind measurements.',
        'Checking a turbine’s real output against its power curve to find faults.',
        'Choosing turbine models for a site’s wind class.'
      ],
      interview: [
        { q: 'If wind speed rises 10%, roughly how much does the power in the wind rise?', a: 'About 33%, because 1.1³ ≈ 1.33. Below rated speed, output follows a similar steep rise.' },
        { q: 'Why does a turbine stop in very strong wind?', a: 'Above cut-out speed the loads could damage it, so it pitches the blades and stops, turned out of the wind.' }
      ]
    },
    'rnw-capacity-factor': {
      facts: [
        ['MW', 'Power: the rate of energy flow at one moment'],
        ['MWh', 'Energy: power × time; what is metered and paid for'],
        ['Capacity factor', 'Actual yearly MWh ÷ (MW × 8,760)'],
        ['8,760', 'Hours in a normal year (8,784 in a leap year)'],
        ['Full-load hours', 'Yearly MWh ÷ MW; for example 15% × 8,760 = 1,314 hours']
      ],
      pitfalls: [
        'Mixing MW and MWh in reports.',
        'Treating capacity factor as efficiency: it measures use of capacity, not conversion losses.',
        'Comparing capacity factors across years without allowing for the weather.'
      ],
      uses: [
        'Comparing projects of different technologies.',
        'Estimating yearly energy and revenue from nameplate capacity.',
        'Grid planning: how much capacity is needed for a given energy target.'
      ],
      interview: [
        { q: 'A 10 MW wind farm made 21,900 MWh last year. What was its capacity factor?', a: '21,900 ÷ (10 × 8,760) = 25%.' },
        { q: 'Why can a smaller wind farm make more energy than a bigger solar park?', a: 'Wind can blow day and night, so its capacity factor is often higher. Energy = MW × hours × CF.' }
      ]
    }
  });
})();
