/* Renewable Energy track: Intermediate (level 'mid'). Core processes, systems, data and KPIs:
 * variability and forecasting, asset monitoring (the sample architecture: sensors → SCADA → historian →
 * analytics → alarms → work orders), and the KPIs performance ratio, availability and LCOE.
 * Same conventions as core.js: notes looked up by key, lesson() paints the full end state of every step,
 * numbers come from fixed data with a drift check. Every class and id starts with rnw- (CSS: intermediate.css).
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

  /* ======================= 5. Variability and forecasting ======================= */
  var N5 = notes('rnw-forecast', [
    ['h', '# Variability and Forecasting'],
    ['', ''],
    ['hv', '# Why forecast'],
    ['bal', '- The grid must balance supply and demand every moment'],
    ['var', '- Sun and wind change by the minute'],
    ['', ''],
    ['hd', '# Day ahead'],
    ['fc', '- Weather model → expected MW per slot'],
    ['plan', '- The forecast becomes the plan you sell'],
    ['slot', '- Japan’s power market trades 30-minute slots'],
    ['', ''],
    ['ho', '# On the day'],
    ['act', '- Actual output differs: cloud, wind shifts'],
    ['imb', '- Gap per slot = imbalance (short or long)'],
    ['mae', '- Error score: MAE as % of capacity'],
    ['cost', '- Short slots are paid at the imbalance price'],
    ['', ''],
    ['hi', '# Improve'],
    ['imp', '- Intraday updates, satellite, sky cameras, ML, batteries'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Variability is normal; surprise is expensive']
  ]);
  var M5 = {
    cap: 40, start: 5, price: 20,                      /* MW, first hour, imbalance price ¥/kWh (example) */
    fc: [0, 3, 10, 18, 26, 32, 36, 38, 36, 32, 26, 18, 10, 3, 0],
    act: [0, 3, 11, 19, 27, 30, 22, 15, 24, 33, 25, 17, 9, 3, 0]
  };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  var M5_F = sum(M5.fc), M5_A = sum(M5.act);
  var M5_SHORT = sum(M5.fc.map(function (f, i) { return Math.max(0, f - M5.act[i]); }));
  var M5_LONG = sum(M5.fc.map(function (f, i) { return Math.max(0, M5.act[i] - f); }));
  var M5_MAE = Math.round((M5_SHORT + M5_LONG) / M5.fc.length / M5.cap * 1000) / 10;
  var M5_COST = M5_SHORT * M5.price / 1000;            /* MWh × 1,000 × ¥ / 1,000,000 = ¥M */
  if (M5_F !== 288 || M5_A !== 238 || M5_SHORT !== 54 || M5_LONG !== 4 || M5_F - M5_A !== M5_SHORT - M5_LONG || M5_MAE !== 9.7 || M5_COST !== 1.08) throw new Error('rnw-forecast: data drifted');
  var C5 = { x0: 30, dx: 31, base: 214, k: 4.6 };
  var px5 = function (i) { return C5.x0 + i * C5.dx; }, py5 = function (v) { return C5.base - v * C5.k; };
  var line5 = function (id, xs, cls) {
    return '<path id="' + id + '" class="rnw-ln ' + cls + ' hidden" pathLength="1" d="' + xs.map(function (v, i) { return (i ? 'L' : 'M') + px5(i) + ' ' + py5(v); }).join(' ') + '"/>';
  };
  var err5 = M5.fc.map(function (f, i) {
    var a = M5.act[i]; if (a === f) return '';
    return '<rect class="rnw-err ' + (a < f ? 'rnw-short' : 'rnw-long') + '" x="' + (px5(i) - 5) + '" y="' + py5(Math.max(a, f)) + '" width="10" height="' + Math.abs(a - f) * C5.k + '"/>';
  }).join('');
  var tick5 = [6, 9, 12, 15, 18].map(function (h) { return '<text class="rnw-tick" x="' + px5(h - M5.start) + '" y="232" text-anchor="middle">' + h + ':00</text>'; }).join('');
  S.push(lesson({
    level: 'mid', id: 'rnw-forecast', title: 'Variability and Forecasting', pillar: 'Operations', file: 'forecast.md',
    tag: 'Plan every slot the day before, then pay for the <b>gap</b> between the forecast and what the plant really makes.',
    code: N5.code,
    html:
      card('rnw-m1-chart', 20, 14, 520, 'blue', '<div class="hd">MW per hour · plant capacity 40 MW</div>' +
        '<svg class="rnw-svg" width="496" height="240" viewBox="0 0 496 240" aria-hidden="true">' +
        '<line class="rnw-axis" x1="16" y1="' + C5.base + '" x2="490" y2="' + C5.base + '"/>' + tick5 +
        '<g id="rnw-m1-err" class="hidden">' + err5 + '</g>' +
        line5('rnw-m1-fc', M5.fc, 'rnw-blueln rnw-dash') + line5('rnw-m1-act', M5.act, 'rnw-amberln') + '</svg>' +
        '<div class="rnw-legend"><span class="rnw-k rnw-kb" id="rnw-m1-kf">forecast</span><span class="rnw-k rnw-ka" id="rnw-m1-ka">actual</span></div>') +
      box('rnw-m1-cloud', 236, 40, 90, '<div class="rnw-cloud"></div>', 'rnw-cloudbox') +
      card('rnw-m1-plan', 560, 14, 220, 'blue', '<div class="hd">Tomorrow’s plan</div>' +
        field('rnw-m1-f0', 'Forecast', M5_F + ' MWh') + field('rnw-m1-f1', 'Sold day-ahead', M5_F + ' MWh')) +
      card('rnw-m1-res', 560, 126, 220, 'amber', '<div class="hd">What happened</div>' +
        field('rnw-m1-f2', 'Actual', M5_A + ' MWh') + field('rnw-m1-f3', 'Short', M5_SHORT + ' MWh') +
        field('rnw-m1-f4', 'Long', M5_LONG + ' MWh') + field('rnw-m1-f5', 'MAE', M5_MAE + '%')) +
      card('rnw-m1-cost', 560, 304, 220, 'red', '<div class="hd">Imbalance cost</div><div class="rnw-sm">' + M5_SHORT + ' MWh × ' + kwh(M5.price) + '<br><b class="rnw-big">' + yen(M5_COST) + '</b></div>') +
      box('rnw-m1-imp', 20, 306, 520, '<span class="chip blue">intraday updates</span> <span class="chip purple">satellite + sky cameras</span> <span class="chip green">ML on plant history</span> <span class="chip amber">battery buffer</span>', 'rnw-chips') +
      moral('rnw-m1-moral', 'Variability is normal; surprise is expensive'),
    vis: {
      'rnw-m1-chart': 0, 'rnw-m1-fc': 1, 'rnw-m1-kf': 1, 'rnw-m1-plan': 2, 'rnw-m1-f0': 2, 'rnw-m1-f1': 2,
      'rnw-m1-cloud': [3, 4], 'rnw-m1-act': 3, 'rnw-m1-ka': 3, 'rnw-m1-res': 3, 'rnw-m1-f2': 3, 'rnw-m1-err': 4,
      'rnw-m1-f3': 5, 'rnw-m1-f4': 5, 'rnw-m1-f5': 5, 'rnw-m1-cost': 6, 'rnw-m1-imp': 7, 'rnw-m1-moral': 8
    },
    steps: [
      { line: N5.at('h', 'hv', 'bal', 'var'), say: 'Sun and wind change by the minute, but the grid must <b>balance supply and demand</b> every moment. So every MWh is planned ahead.' },
      { line: N5.at('hd', 'fc'), say: fill('The day before, a <b>forecast</b> turns weather model output into expected MW for each slot: {f} MWh for tomorrow.', { f: M5_F }) },
      { line: N5.at('plan', 'slot'), say: 'That forecast becomes the <b>plan</b>: power sold in the day-ahead market. Japan’s market trades 30-minute slots; this chart shows hours.' },
      { line: N5.at('ho', 'act'), say: 'On the day, a band of <b>cloud</b> arrives around noon. Actual output falls far below the plan.' },
      { line: N5.at('imb'), say: 'Each slot’s gap is an <b>imbalance</b>: red where the plant is short of its plan, green where it makes more.' },
      { line: N5.at('mae'), say: fill('Short {s} MWh, long {l} MWh. The <b>mean absolute error</b> (MAE) is {m}% of capacity: a typical score for a cloudy day.', { s: M5_SHORT, l: M5_LONG, m: M5_MAE }) },
      { line: N5.at('cost'), say: fill('Short slots are settled at the <b>imbalance price</b>, which can be high. Here: {s} MWh × {p} = <b>{c}</b> in one day.', { s: M5_SHORT, p: kwh(M5.price), c: yen(M5_COST) }) },
      { line: N5.at('hi', 'imp'), say: 'Better forecasts cut the bill: <b>intraday updates</b>, satellite and sky cameras, machine learning on the plant’s own history, and batteries.' },
      { line: N5.at('hk', 'k'), say: 'Variability is normal; <b>surprise</b> is expensive. Forecast well and plan for the error.' }
    ]
  }));

  /* ======================= 6. Asset monitoring: the architecture ======================= */
  var N6 = notes('rnw-monitoring', [
    ['h', '# Asset Monitoring: Sensors to Work Orders'],
    ['', ''],
    ['hf', '# Plant site (OT)'],
    ['dev', '- Inverters or turbines, met station, revenue meter'],
    ['scada', '- SCADA: reads every few seconds, sends setpoints'],
    ['gw', '- Secure gateway: data goes out one way'],
    ['', ''],
    ['hc', '# Cloud (IT)'],
    ['hist', '- Historian: time-series database'],
    ['ana', '- Analytics: expected vs actual, KPIs'],
    ['dash', '- Dashboard: fleet view for control room and owner'],
    ['alarm', '- Alarms → CMMS work order → technician'],
    ['', ''],
    ['hs', '# Security'],
    ['sec', '- Keep OT and IT networks apart'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- Data pays only when it ends in a fix']
  ]);
  var M6 = { inv: 40, tags: 25, mins: 1440, invMw: 1, down0: 10 * 60 + 42, down1: 13 * 60 + 10 };
  var M6_TAGS = M6.inv * M6.tags, M6_PTS = M6_TAGS * M6.mins;
  var M6_LOST = Math.round(M6.invMw * (M6.down1 - M6.down0) / 60 * 10) / 10;
  if (M6_TAGS !== 1000 || M6_PTS !== 1440000 || M6_LOST !== 2.5) throw new Error('rnw-monitoring: data drifted');
  var svg = LL.svg, wire = LL.wire;
  var node = function (id, x, y, w, t, head, body) { return card(id, x, y, w, t, '<div class="hd">' + head + '</div><div class="rnw-sm">' + body + '</div>', 64); };
  var setInv = function (a, t, txt) { a.rm('rnw-m2-inv', TONES); a.add('rnw-m2-inv', t); a.text('rnw-m2-invs', txt); };
  S.push(lesson({
    level: 'mid', id: 'rnw-monitoring', title: 'Asset Monitoring: Sensors to Work Orders', pillar: 'Systems', file: 'monitoring.md',
    tag: 'A sample architecture: plant sensors → <b>SCADA</b> → historian → analytics → <b>alarm</b> → work order → fix.',
    code: N6.code,
    html:
      I('rnw-m2-ot', 10, 8, '<span class="region-l">Plant site (OT)</span>', { w: 250, h: 296, cls: 'region hidden' }) +
      I('rnw-m2-it', 452, 8, '<span class="region-l">Cloud (IT)</span>', { w: 338, h: 296, cls: 'region hidden' }) +
      svg(
        wire('rnw-m2-w0', 'M240 76 L272 138') + wire('rnw-m2-w1', 'M240 166 L272 156') + wire('rnw-m2-w2', 'M240 256 L272 174') +
        wire('rnw-m2-w3', 'M355 190 L355 222') + wire('rnw-m2-w4', 'M438 256 L452 256 L452 76 L464 76') +
        wire('rnw-m2-w5', 'M541 108 L541 132') + wire('rnw-m2-w6', 'M705 108 L705 120 L620 140') +
        wire('rnw-m2-w7', 'M541 198 L541 222') + wire('rnw-m2-w8', 'M616 166 L628 166') + wire('rnw-m2-w9', 'M705 198 L705 222') +
        wire('rnw-m2-w10', 'M705 288 L705 316')
      ) +
      node('rnw-m2-inv', 30, 44, 210, 'gray', 'Inverters ×40', '<span id="rnw-m2-invs">power, status, faults</span>') +
      node('rnw-m2-met', 30, 134, 210, 'gray', 'Met station', 'sunlight, temperature, wind') +
      node('rnw-m2-meter', 30, 224, 210, 'gray', 'Revenue meter', 'MWh sold, every 30 min') +
      node('rnw-m2-scada', 272, 120, 166, 'blue', 'Plant SCADA', 'reads · sends setpoints') +
      node('rnw-m2-gw', 272, 224, 166, 'purple', 'Secure gateway', 'one way out') +
      node('rnw-m2-hist', 466, 44, 150, 'blue', 'Historian', 'time-series data') +
      node('rnw-m2-ana', 466, 134, 150, 'green', 'Analytics', 'expected vs actual') +
      node('rnw-m2-dash', 466, 224, 150, 'green', 'Dashboard', 'fleet at a glance') +
      node('rnw-m2-wx', 630, 44, 150, 'gray', 'Weather API', 'forecast, satellite') +
      node('rnw-m2-alarm', 630, 134, 150, 'red', 'Alarms', '<span id="rnw-m2-alt">rules + limits</span>') +
      node('rnw-m2-cmms', 630, 224, 150, 'amber', 'CMMS', 'work orders') +
      card('rnw-m2-tech', 630, 316, 150, 'amber', '<div class="rnw-sm"><b>Technician</b><br><span id="rnw-m2-techs">on call</span></div>') +
      card('rnw-m2-vol', 272, 316, 344, 'gray', '<div class="rnw-sm">' + fmt(M6_TAGS) + ' tags × ' + fmt(M6.mins) + ' min = <b>' + fmt(M6_PTS) + '</b> points a day</div>') +
      box('rnw-m2-sec', 10, 316, 250, '<span class="chip purple">OT ≠ IT network</span>', 'rnw-chips') +
      moral('rnw-m2-moral', 'Data pays only when it ends in a fix'),
    vis: {
      'rnw-m2-ot': 0, 'rnw-m2-inv': 0, 'rnw-m2-met': 0, 'rnw-m2-meter': 0, 'rnw-m2-scada': 1,
      'rnw-m2-gw': 2, 'rnw-m2-it': 2, 'rnw-m2-hist': 2, 'rnw-m2-vol': 2, 'rnw-m2-ana': 3, 'rnw-m2-wx': 3,
      'rnw-m2-dash': 4, 'rnw-m2-alarm': 5, 'rnw-m2-cmms': 6, 'rnw-m2-tech': 6, 'rnw-m2-sec': 8, 'rnw-m2-moral': 9
    },
    wires: { 'rnw-m2-w0': 1, 'rnw-m2-w1': 1, 'rnw-m2-w2': 1, 'rnw-m2-w3': 2, 'rnw-m2-w4': 2, 'rnw-m2-w5': 3, 'rnw-m2-w6': 3, 'rnw-m2-w7': 4, 'rnw-m2-w8': 5, 'rnw-m2-w9': 6, 'rnw-m2-w10': 6 },
    steps: [
      { line: N6.at('h', 'hf', 'dev'), say: 'A plant is full of sensors: 40 inverters, a <b>met station</b> for sunlight and temperature, and the <b>revenue meter</b> that counts the MWh sold.', run: function (a) { setInv(a, 'gray', 'power, status, faults'); } },
      { line: N6.at('scada'), say: '<b>SCADA</b> (supervisory control and data acquisition) reads them every few seconds and sends setpoints back, such as an output limit.', run: function (a) { setInv(a, 'gray', 'power, status, faults'); a.send('rnw-m2-inv', 'rnw-m2-scada', 'kW'); } },
      { line: N6.at('gw', 'hc', 'hist'), say: fill('A secure gateway sends the data out to a <b>historian</b>, a time-series database: {t} tags, once a minute, is <b>{p}</b> points a day.', { t: fmt(M6_TAGS), p: fmt(M6_PTS) }), run: function (a) { setInv(a, 'gray', 'power, status, faults'); a.send('rnw-m2-gw', 'rnw-m2-hist', 'data'); }, wait: 4000 },
      { line: N6.at('ana'), say: '<b>Analytics</b> joins plant data with weather data to compute what the plant <b>should</b> make, and the KPIs.', run: function (a) { setInv(a, 'gray', 'power, status, faults'); } },
      { line: N6.at('dash'), say: 'A <b>dashboard</b> shows the whole fleet at a glance: for the control room, the asset manager and the owner.', run: function (a) { setInv(a, 'gray', 'power, status, faults'); } },
      { line: N6.at('alarm'), say: 'At 10:42, inverter <b>INV-07</b> trips. The alarm rules flag it within minutes, not at the end of the month.', run: function (a) {
        setInv(a, 'red', 'INV-07 offline'); a.text('rnw-m2-alt', 'INV-07 offline'); a.send('rnw-m2-ana', 'rnw-m2-alarm', '!', 'bad');
      } },
      { line: N6.at('alarm'), say: 'The alarm opens a <b>work order</b> in the CMMS (computerised maintenance management system). A technician goes out with the right spare part.', run: function (a) {
        setInv(a, 'red', 'INV-07 offline'); a.text('rnw-m2-alt', 'INV-07 offline'); a.text('rnw-m2-techs', 'work order: INV-07');
      } },
      { line: N6.at('dash'), say: fill('INV-07 is back at 13:10. The lost energy, about <b>{l} MWh</b>, is logged, so availability and warranty claims use real numbers.', { l: M6_LOST }), run: function (a) {
        setInv(a, 'green', 'all 40 running'); a.text('rnw-m2-alt', 'cleared 13:10'); a.text('rnw-m2-techs', 'done: fan replaced');
      } },
      { line: N6.at('hs', 'sec'), say: 'Security matters: the plant control network (<b>OT</b>, operational technology) stays apart from office IT, and data leaves through one guarded gateway.', run: function (a) {
        setInv(a, 'green', 'all 40 running'); a.text('rnw-m2-alt', 'cleared 13:10'); a.text('rnw-m2-techs', 'done: fan replaced');
      } },
      { line: N6.at('hk', 'k'), say: 'Sensors, SCADA and dashboards are only the start: data pays when it ends in a <b>fix</b>.', run: function (a) {
        setInv(a, 'green', 'all 40 running'); a.text('rnw-m2-alt', 'cleared 13:10'); a.text('rnw-m2-techs', 'done: fan replaced');
      } }
    ]
  }));

  /* ======================= 7. KPIs: PR, availability, LCOE ======================= */
  var N7 = notes('rnw-kpis', [
    ['h', '# KPIs: Performance Ratio, Availability, LCOE'],
    ['', ''],
    ['hp', '# Performance ratio (PR)'],
    ['ref', '- Reference yield = MWp × irradiation (kWh/m²) ÷ 1 kW/m²'],
    ['loss', '- Losses: heat, soiling, inverter and cables, downtime'],
    ['pr', '- PR = actual MWh ÷ reference MWh'],
    ['prg', '- Weather is divided out: good is about 80% or more'],
    ['', ''],
    ['ha', '# Availability'],
    ['av', '- Hours ready ÷ hours possible; good is above 99%'],
    ['', ''],
    ['hl', '# LCOE (levelised cost of energy)'],
    ['lc', '- (Yearly capital cost + opex) ÷ yearly MWh'],
    ['lcg', '- Must be below the price you can sell at'],
    ['', ''],
    ['hk', '# Takeaway'],
    ['k', '- PR: how well · availability: how often · LCOE: does it pay']
  ]);
  var M7 = {
    mwp: 50, irr: 150, actual: 6150,
    losses: [['Heat', 450], ['Soiling', 300], ['Inverter', 375], ['Downtime', 225]],
    invs: 40, hours: 360, lostH: 115,
    capex: 6400, rate: 0.05, life: 20, opex: 160, mwh: 52560, price: 14
  };
  var M7_REF = M7.mwp * M7.irr;
  var M7_LOSS = M7.losses.reduce(function (s, l) { return s + l[1]; }, 0);
  var M7_PR = Math.round(M7.actual / M7_REF * 100);
  var M7_ALL = M7.invs * M7.hours, M7_AV = Math.round((1 - M7.lostH / M7_ALL) * 1000) / 10;
  var M7_CRF = M7.rate * Math.pow(1 + M7.rate, M7.life) / (Math.pow(1 + M7.rate, M7.life) - 1);
  var M7_ANN = Math.round(M7.capex * M7_CRF);
  var M7_LCOE = Math.round((M7_ANN + M7.opex) / M7.mwh * 1000 * 10) / 10;   /* ¥M per MWh → ¥/kWh */
  if (M7_REF !== 7500 || M7_REF - M7_LOSS !== M7.actual || M7_PR !== 82 || M7_ALL !== 14400 || M7_AV !== 99.2 || M7_ANN !== 514 || M7_LCOE !== 12.8 || !(M7_LCOE < M7.price)) throw new Error('rnw-kpis: data drifted');
  var C7 = { x0: 14, dx: 68, bw: 50, base: 140, k: 120 / M7_REF };
  var wf = [], run7 = M7_REF;
  wf.push('<rect id="rnw-m3-b0" class="rnw-bar rnw-wfb hidden" x="' + C7.x0 + '" y="' + (C7.base - M7_REF * C7.k) + '" width="' + C7.bw + '" height="' + M7_REF * C7.k + '"/>' +
    '<text class="rnw-tick" x="' + (C7.x0 + 25) + '" y="' + (C7.base - M7_REF * C7.k - 5) + '" text-anchor="middle">' + fmt(M7_REF) + '</text>');
  M7.losses.forEach(function (l, i) {
    var x = C7.x0 + (i + 1) * C7.dx, top = C7.base - run7 * C7.k;
    wf.push('<g id="rnw-m3-b' + (i + 1) + '" class="hidden"><rect class="rnw-bar rnw-neg" x="' + x + '" y="' + top + '" width="' + C7.bw + '" height="' + l[1] * C7.k + '"/>' +
      '<text class="rnw-tick" x="' + (x + 25) + '" y="' + (top - 5) + '" text-anchor="middle">−' + l[1] + '</text></g>');
    run7 -= l[1];
  });
  wf.push('<rect id="rnw-m3-b5" class="rnw-bar rnw-pos hidden" x="' + (C7.x0 + 5 * C7.dx) + '" y="' + (C7.base - M7.actual * C7.k) + '" width="' + C7.bw + '" height="' + M7.actual * C7.k + '"/>');
  var wfl = ['Reference'].concat(M7.losses.map(function (l) { return l[0]; })).concat(['Actual']).map(function (t, i) {
    return '<text class="rnw-lbl" x="' + (C7.x0 + i * C7.dx + 25) + '" y="' + (C7.base + 16) + '" text-anchor="middle">' + t + '</text>';
  }).join('');
  var good7 = function (a, on) { a.rm('rnw-m3-f4 rnw-m3-av2 rnw-m3-l2', 'rnw-good'); if (on) a.add('rnw-m3-f4 rnw-m3-av2 rnw-m3-l2', 'rnw-good'); };
  S.push(lesson({
    level: 'mid', id: 'rnw-kpis', title: 'KPIs: Performance Ratio, Availability, LCOE', pillar: 'KPIs', file: 'kpis.md',
    tag: 'Three numbers every owner asks for: <b>PR</b> (how well), <b>availability</b> (how often) and <b>LCOE</b> (does it pay).',
    code: N7.code,
    html:
      card('rnw-m3-pr', 20, 14, 300, 'amber', '<div class="hd">June · 50 MWp solar park</div>' +
        field('rnw-m3-f0', 'Irradiation', M7.irr + ' kWh/m²') + field('rnw-m3-f1', 'Full-sun hours', M7.irr + ' h') +
        field('rnw-m3-f2', 'Reference yield', fmt(M7_REF) + ' MWh') + field('rnw-m3-f3', 'Actual (meter)', fmt(M7.actual) + ' MWh') +
        field('rnw-m3-f4', 'PR', M7_PR + '%')) +
      card('rnw-m3-wf', 340, 14, 440, 'gray', '<div class="hd">From reference to actual (MWh)</div>' +
        '<svg class="rnw-svg" width="416" height="164" viewBox="0 0 416 164" aria-hidden="true"><line class="rnw-axis" x1="6" y1="' + C7.base + '" x2="412" y2="' + C7.base + '"/>' +
        wf.join('') + '<g id="rnw-m3-wl" class="hidden">' + wfl + '</g></svg>') +
      card('rnw-m3-av', 20, 242, 300, 'blue', '<div class="hd">Availability</div>' +
        field('rnw-m3-av0', 'Inverter-hours possible', fmt(M7_ALL)) + field('rnw-m3-av1', 'Hours lost', M7.lostH) + field('rnw-m3-av2', 'Availability', M7_AV + '%')) +
      card('rnw-m3-lc', 340, 242, 440, 'purple', '<div class="hd">LCOE</div>' +
        field('rnw-m3-l0', 'Yearly cost: capital + opex', yen(M7_ANN) + ' + ' + yen(M7.opex)) +
        field('rnw-m3-l1', 'Energy a year', fmt(M7.mwh) + ' MWh') +
        field('rnw-m3-l2', 'LCOE vs sale price', kwh(M7_LCOE) + ' < ' + kwh(M7.price))) +
      moral('rnw-m3-moral', 'PR: how well · availability: how often · LCOE: does it pay'),
    vis: {
      'rnw-m3-pr': 0, 'rnw-m3-f0': 0, 'rnw-m3-f1': 0, 'rnw-m3-f2': 1, 'rnw-m3-wf': 1, 'rnw-m3-b0': 1, 'rnw-m3-wl': 1,
      'rnw-m3-b1': 2, 'rnw-m3-b2': 2, 'rnw-m3-b3': 2, 'rnw-m3-b4': 2, 'rnw-m3-f3': 3, 'rnw-m3-b5': 3, 'rnw-m3-f4': 4,
      'rnw-m3-av': 5, 'rnw-m3-av0': 5, 'rnw-m3-av1': 5, 'rnw-m3-av2': 5, 'rnw-m3-lc': 6, 'rnw-m3-l0': 6, 'rnw-m3-l1': 6, 'rnw-m3-l2': 7, 'rnw-m3-moral': 9
    },
    steps: [
      { line: N7.at('h', 'hp'), say: fill('June at a 50 MWp solar park: the sun delivered <b>{i} kWh/m²</b> of irradiation. At 1 kW/m² of full sun, that is {i} “full-sun hours”.', { i: M7.irr }), run: function (a) { good7(a, false); } },
      { line: N7.at('ref'), say: fill('With no losses at all, 50 MWp × {i} h would give <b>{r} MWh</b>: the reference yield.', { i: M7.irr, r: fmt(M7_REF) }), run: function (a) { good7(a, false); } },
      { line: N7.at('loss'), say: fill('Real plants lose energy on the way: <b>heat</b>, soiling (dirt), inverter and cable losses, and downtime. Together {l} MWh.', { l: fmt(M7_LOSS) }), run: function (a) { good7(a, false); } },
      { line: N7.at('pr'), say: fill('The meter shows <b>{a} MWh</b>. Actual ÷ reference is the <b>performance ratio</b> (PR).', { a: fmt(M7.actual) }), run: function (a) { good7(a, false); } },
      { line: N7.at('prg'), say: fill('PR = {a} ÷ {r} = <b>{p}%</b>. The weather is divided out, so a sunny month and a cloudy month can be compared fairly.', { a: fmt(M7.actual), r: fmt(M7_REF), p: M7_PR }), run: function (a) { good7(a, false); } },
      { line: N7.at('ha', 'av'), say: fill('<b>Availability</b> asks if the equipment was ready: {l} of {h} inverter-hours were lost, so availability is <b>{v}%</b>.', { l: M7.lostH, h: fmt(M7_ALL), v: M7_AV }), run: function (a) { good7(a, false); } },
      { line: N7.at('hl', 'lc'), say: 'The <b>LCOE</b> asks what each MWh really costs over the plant’s life: the yearly cost of capital plus opex, divided by the yearly energy.', run: function (a) { good7(a, false); } },
      { line: N7.at('lc', 'lcg'), say: fill('Spreading {c} over 20 years at 5% costs {y} a year. Add {o} of opex: LCOE ≈ <b>{l}</b>, below the {p} sale price.', { c: yen(M7.capex), y: yen(M7_ANN), o: yen(M7.opex), l: kwh(M7_LCOE), p: kwh(M7.price) }), run: function (a) { good7(a, false); }, wait: 4400 },
      { line: N7.at('prg', 'av', 'lcg'), say: 'What good looks like: PR around <b>80% or more</b> for a modern plant, availability above <b>99%</b>, and LCOE below the price you can sell at.', run: function (a) { good7(a, true); } },
      { line: N7.at('hk', 'k'), say: 'PR says <b>how well</b> it runs, availability says <b>how often</b>, and LCOE says whether it <b>pays</b>.', run: function (a) { good7(a, true); } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'rnw-forecast': {
      facts: [
        ['NWP', 'Numerical weather prediction: the physics models behind weather forecasts'],
        ['Day-ahead market', 'Power for tomorrow is traded today; in Japan, on JEPX in 30-minute slots'],
        ['Imbalance', 'The gap between planned and actual energy in a slot, settled at an imbalance price'],
        ['MAE / nMAE', 'Mean absolute error, often divided by capacity so plants can be compared'],
        ['Intraday', 'Trading and forecast updates on the day itself, closer to delivery']
      ],
      pitfalls: [
        'Judging a forecast by total daily energy: errors cancel out, slots do not.',
        'Ignoring the cost asymmetry: being short can cost more than being long.',
        'Training a model on data with curtailment or outages left in.'
      ],
      uses: [
        'Day-ahead bids and intraday corrections by traders or aggregators.',
        'Grid operators planning reserves for windy or sunny days.',
        'Scheduling maintenance on low-output days.'
      ],
      interview: [
        { q: 'Why is MAE usually divided by plant capacity?', a: 'So plants of different sizes can be compared: 4 MW of error is small for a 400 MW plant and huge for a 10 MW one.' },
        { q: 'Name three ways to reduce imbalance costs for a solar plant.', a: 'Better forecasts (satellite, sky cameras, ML), intraday updates and trades, and flexibility such as a battery or pooling many plants through an aggregator.' }
      ]
    },
    'rnw-monitoring': {
      facts: [
        ['SCADA', 'Supervisory control and data acquisition: reads plant devices and sends commands'],
        ['Historian', 'Database built for time-stamped values (tags) at high volume'],
        ['Tag', 'One measured signal, for example INV-07 AC power'],
        ['CMMS', 'Computerised maintenance management system: work orders, spare parts, history'],
        ['OT / IT', 'Operational technology (plant control) vs information technology (office and cloud)']
      ],
      pitfalls: [
        'Alarm floods: hundreds of low-value alarms hide the one that matters.',
        'Frozen or missing sensor data treated as real values.',
        'Opening remote access into plant control without strict security.'
      ],
      uses: [
        'Remote operations centres that watch hundreds of plants.',
        'Warranty and availability claims against suppliers using logged downtime.',
        'Monthly owner reports built straight from the historian.'
      ],
      interview: [
        { q: 'Walk me through what happens when an inverter trips at a monitored plant.', a: 'SCADA sees the fault code, the data reaches the historian, an alarm rule fires, a work order is created in the CMMS, a technician fixes it, and the downtime and lost energy are logged for KPIs.' },
        { q: 'Why keep OT and IT networks separate?', a: 'Plant control systems run physical equipment. Separating them, with one controlled gateway, limits what an attacker or an office IT problem can reach.' }
      ]
    },
    'rnw-kpis': {
      facts: [
        ['Performance ratio', 'Actual energy ÷ (DC capacity × irradiation ÷ 1 kW/m²); good is about 80% or more'],
        ['Availability', 'Time (or energy) available ÷ time possible; contracts define exactly what counts'],
        ['LCOE', 'Levelised cost of energy: life-cycle cost per MWh'],
        ['CRF', 'Capital recovery factor: turns a lump sum into equal yearly payments at a given rate'],
        ['Specific yield', 'kWh per kWp in a period; a quick way to compare solar plants']
      ],
      pitfalls: [
        'Comparing capacity factors across months instead of PR: the weather dominates.',
        'Using a dirty irradiance sensor: PR looks better than it is.',
        'Quoting LCOE without the discount rate and life behind it.'
      ],
      uses: [
        'Monthly owner and lender reports.',
        'O&M contracts with PR or availability guarantees.',
        'Comparing technologies and sites before investing.'
      ],
      interview: [
        { q: 'The plant made less energy than last June. Is it performing worse?', a: 'Not necessarily. Check PR first: if irradiation was lower, energy drops while PR stays the same. Only a lower PR points to the plant.' },
        { q: 'What drives LCOE for solar most?', a: 'Capex and the cost of capital, then energy yield. Fuel is free, so financing terms matter a lot.' }
      ]
    }
  });
})();
