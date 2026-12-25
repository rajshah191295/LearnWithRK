/* Supply Chain Management track: Intermediate (mid) lessons: forecasting and accuracy, reorder point and safety
 * stock, monthly S&OP, and the systems map (ERP, APS, WMS, TMS, MES) as a sample architecture.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. Shared look comes from core.css (scmc-);
 * ids and level styles start with scmi- (intermediate.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="scmc-li' + (c ? ' scmc-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var seq = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
  var notes = function (name, rows) {
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = -1;
          for (var j = 0; j < rows.length; j++) if (rows[j][0] === arguments[k]) { hit = j; break; }
          if (hit < 0) throw new Error(name + ': no note line ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'scmi-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      bar: function (k, x, bottom, w, h, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, 0, o.html || '', { w: w, h: h, style: 'top:auto;bottom:' + (450 - bottom) + 'px;' + (o.style || ''), cls: 'scmc-bar ' + (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 404, '<span>' + text + '</span>', { w: 800, cls: 'moral scmc-moral hidden' }); },
      paint: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        var off = all.filter(function (x) { return !keep[x]; }), sh = all.filter(function (x) { return keep[x]; });
        if (off.length) a.hide(off);
        if (sh.length) a.show(sh);
      },
      wires: function (a, on) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        wl.forEach(function (x) { if (keep[x]) a.draw(x); else a.rm(x, 'drawn'); });
      },
      tone: function (a, k, t) { a.rm(id(k), TONES); if (t) a.add(id(k), t); },
      mark: function (a, keys, on, c) {
        var keep = {}; ids(on).forEach(function (x) { keep[x] = 1; });
        ids(keys).forEach(function (x) { if (keep[x]) a.add(x, c); else a.rm(x, c); });
      },
      h: function (a, k, px) { a.css(id(k), 'height', px + 'px'); }
    };
  };
  var S = [];

  /* ======================= 1. Demand forecasting and accuracy ======================= */
  var N1 = notes('scm-forecast', [
    ['h', '# Forecasting one pan, six months'],
    ['hist', 'Actual sales: 900, 1,000, 1,100, 800, 1,200, 1,000 (total 6,000)'],
    ['fc', 'Statistical forecast: total 5,700'],
    ['b1', ''],
    ['h2', '# How good was it?'],
    ['err', 'Error each month = actual − forecast'],
    ['wmape', 'WMAPE = Σ|A − F| ÷ ΣA = 600 ÷ 6,000 = 10% (accuracy 90%)'],
    ['bias', 'Bias = (ΣF − ΣA) ÷ ΣA = −5%: always too low'],
    ['b2', ''],
    ['h3', '# Better forecasts'],
    ['meth', 'Methods: moving average, smoothing, ML with drivers'],
    ['lvl', 'Forecast at the level you decide at: error shrinks when you add up'],
    ['fva', 'Forecast value add (FVA): does each step beat a naive forecast?'],
    ['b3', ''],
    ['h4', '# Takeaway'],
    ['end', 'Track error and bias, and remove steps that make it worse']
  ]);
  var F_MON = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
  var F_A = [900, 1000, 1100, 800, 1200, 1000], F_F = [950, 950, 1000, 900, 950, 950];
  var F_E = F_A.map(function (v, k) { return v - F_F[k]; });
  var F_SA = sum(F_A), F_SF = sum(F_F), F_SE = sum(F_E.map(Math.abs));
  var F_WM = Math.round(100 * F_SE / F_SA), F_BIAS = Math.round(100 * (F_SF - F_SA) / F_SA);
  /* error by planning level (Kumo, last 12 months) and the FVA ladder */
  var F_LVL = [['SKU × store × day', 48], ['SKU × DC × week', 22], ['SKU × month', 12], ['Family × month', 6]];
  var F_FVA = [['Naive (repeat last month)', 14], ['Statistical model', 10], ['After sales overrides', 12]];
  if (F_SA !== 6000 || F_SF !== 5700 || F_SE !== 600 || F_WM !== 10 || F_BIAS !== -5 ||
    F_FVA[0][1] - F_FVA[1][1] !== 4 || F_FVA[1][1] - F_FVA[2][1] !== -2) throw new Error('scm-forecast: data drifted');
  var kf = kit('f');
  var F_X0 = 46, F_GW = 68, F_BW = 26, F_BOT = 320, F_SC = 0.19;
  var fH = function (v) { return Math.round(v * F_SC); };
  var sg = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + num(Math.abs(v)); };
  var F_CH = 'cap base lgA ' + seq('a', 6) + ' ' + seq('m', 6);
  var F_ALL = F_CH + ' lgF ' + seq('f', 6);
  var F_ERR = F_ALL + ' ' + seq('e', 6);
  var fRows = F_MON.map(function (m, k) {
    return '<tr><td>' + m + '</td><td class="scmc-n">' + num(F_A[k]) + '</td><td class="scmc-n">' + num(F_F[k]) + '</td><td class="scmc-n">' + num(Math.abs(F_E[k])) + '</td></tr>';
  }).join('');
  S.push({
    level: 'mid', id: 'scm-forecast', title: 'Demand Forecasting and Forecast Accuracy', pillar: 'Plan', file: 'forecast.md',
    tag: 'Every forecast is wrong; good planners measure <b>how wrong</b> (error) and <b>which way</b> (bias), then fix the process.',
    code: N1.code,
    html:
      kf.box('cap', F_X0, 14, 'Frying pan 26 cm · units per month', { w: 400, cls: 'scmc-cap' }) +
      kf.box('base', F_X0 - 6, F_BOT, '', { w: 6 * F_GW + 4, h: 2, cls: 'scmc-tl' }) +
      F_A.map(function (v, k) { return kf.bar('a' + k, F_X0 + k * F_GW + 4, F_BOT, F_BW, fH(v), { cls: 'blue' }); }).join('') +
      F_F.map(function (v, k) { return kf.bar('f' + k, F_X0 + k * F_GW + 4 + F_BW + 3, F_BOT, F_BW, fH(v), { cls: 'amber scmi-fc' }); }).join('') +
      F_MON.map(function (m, k) { return kf.box('m' + k, F_X0 + k * F_GW, F_BOT + 6, m, { w: 60, cls: 'scmc-ax scmc-c' }); }).join('') +
      F_E.map(function (v, k) { return kf.box('e' + k, F_X0 + k * F_GW + 2, F_BOT + 26, sg(v), { w: 56, cls: 'scmc-tag ' + (v < 0 ? 'amber' : v > 0 ? 'blue' : 'gray') }); }).join('') +
      kf.box('lgA', F_X0, 40, '<span class="scmi-sw blue"></span>actual sales', { w: 160, cls: 'scmc-ax' }) +
      kf.box('lgF', F_X0 + 170, 40, '<span class="scmi-sw amber scmi-fc"></span>forecast', { w: 160, cls: 'scmc-ax' }) +
      kf.box('tbl', 480, 14, hd('Actual (A), forecast (F), error') + '<table class="scmc-tbl"><tr><th>Month</th><th class="scmc-n">A</th><th class="scmc-n">F</th><th class="scmc-n">|A − F|</th></tr>' + fRows +
        '<tr class="scmc-ok"><td>Total</td><td class="scmc-n">' + num(F_SA) + '</td><td class="scmc-n">' + num(F_SF) + '</td><td class="scmc-n">' + num(F_SE) + '</td></tr></table>', { w: 300, cls: 'card blue scmc-card' }) +
      kf.box('acc', 480, 262, hd('Error (WMAPE)') + '<div class="scmc-formula">Σ|A − F| ÷ ΣA = ' + num(F_SE) + ' ÷ ' + num(F_SA) + ' = <b>' + F_WM + '%</b></div>' + li('Forecast accuracy = 100% − ' + F_WM + '% = <b>' + (100 - F_WM) + '%</b>'), { w: 300, cls: 'card green scmc-card' }) +
      kf.box('bias', 480, 262, hd('Bias: which way?') + '<div class="scmc-formula">(ΣF − ΣA) ÷ ΣA = (' + num(F_SF) + ' − ' + num(F_SA) + ') ÷ ' + num(F_SA) + ' = <b>' + F_BIAS + '%</b></div>' + li('Too low 4 months of 6: shelves run empty', 'bad'), { w: 300, cls: 'card red scmc-card' }) +
      kf.box('meth', 480, 14, hd('Forecast methods') + li('<b>Moving average</b>: mean of the last few months') + li('<b>Exponential smoothing</b>: recent months weigh more; can add trend and season') +
        li('<b>Machine learning</b>: adds drivers such as price, promotions, weather and holidays') + li('<b>Judgement</b>: sales and marketing add known events'), { w: 300, cls: 'card purple scmc-card' }) +
      kf.box('lvl', 480, 14, hd('Error by level (Kumo, last 12 months)') + F_LVL.map(function (r) {
        return '<div class="scmi-hrow"><span>' + r[0] + '</span><i class="scmc-hbar amber" style="width:' + (r[1] * 2.4) + 'px"><span>' + r[1] + '%</span></i></div>';
      }).join('') + li('Add up and the ups and downs cancel out. Plan stock at the level you buy and ship.'), { w: 300, cls: 'card amber scmc-card' }) +
      kf.box('fva', 480, 14, hd('Forecast value add (FVA)') + F_FVA.map(function (r, k) { return fld(r[0], 'WMAPE ' + r[1] + '%'); }).join('') +
        li('Model vs naive: <b>' + (F_FVA[0][1] - F_FVA[1][1]) + ' points better</b>', 'ok') + li('Overrides vs model: <b>' + (F_FVA[2][1] - F_FVA[1][1]) + ' points worse</b>', 'bad'), { w: 300, cls: 'card blue scmc-card' }) +
      kf.moral('Measure error and bias; keep only the steps that add value'),
    steps: [
      { line: N1.at('h', 'hist'), say: 'Kumo sells a 26 cm frying pan. Over six months shoppers bought <b>6,000</b>, but never the same amount twice.', run: function (a) {
        kf.paint(a, F_CH);
      }, wait: 3400 },
      { line: N1.at('fc'), say: 'The planning system made a <b>statistical forecast</b> for each month. It added up to 5,700.', run: function (a) {
        kf.paint(a, F_ALL);
      }, wait: 3400 },
      { line: N1.at('h2', 'err'), say: 'The <b>error</b> is actual minus forecast. Some months were too high, most were too low.', run: function (a) {
        kf.paint(a, F_ERR + ' tbl');
      }, wait: 3800 },
      { line: N1.at('wmape'), say: 'Add the errors without their signs and divide by sales: <b>WMAPE 10%</b>, so forecast accuracy is 90%.', run: function (a) {
        kf.paint(a, F_ERR + ' tbl acc'); a.flash(kf.id('acc'));
      }, wait: 4000 },
      { line: N1.at('bias'), say: 'Error hides direction. <b>Bias</b> keeps the signs: −5% means the forecast is always low, so stock runs out again and again.', run: function (a) {
        kf.paint(a, F_ERR + ' tbl bias'); a.flash(kf.id('bias'));
      }, wait: 4200 },
      { line: N1.at('h3', 'meth'), say: 'Methods range from simple averages to <b>machine learning</b> with drivers like price and promotions. Simple often wins on stable items.', run: function (a) {
        kf.paint(a, F_ERR + ' meth');
      }, wait: 4000 },
      { line: N1.at('lvl'), say: 'A forecast per store and day is far noisier than per month. Forecast at the <b>level you decide at</b>: what you buy, make and ship.', run: function (a) {
        kf.paint(a, F_ERR + ' lvl');
      }, wait: 4200 },
      { line: N1.at('fva'), say: '<b>Forecast value add</b> compares each step with a naive forecast. Here the model helps, but sales overrides make it <b>worse</b>.', run: function (a) {
        kf.paint(a, F_ERR + ' fva'); a.flash(kf.id('fva'));
      }, wait: 4200 },
      { line: N1.at('h4', 'end'), say: 'Track <b>error and bias</b> every month, by item group, and drop the steps that do not improve the number.', run: function (a) {
        kf.paint(a, F_ERR + ' fva moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Reorder point and safety stock ======================= */
  var N2 = notes('scm-inventory', [
    ['h', '# One pan at the Kumo DC'],
    ['data', 'Demand 40 a day (σ 12), supplier lead time 9 days, cost ¥4,000'],
    ['b1', ''],
    ['h2', '# How much to order'],
    ['eoq', 'EOQ = √(2 × D × S ÷ H) = √(2 × 14,600 × 8,000 ÷ 800) ≈ 540'],
    ['saw', 'Stock falls 40 a day, then jumps when an order arrives'],
    ['b2', ''],
    ['h3', '# When to order'],
    ['rop', 'Reorder point = d × L + SS = 40 × 9 + 59 = 419'],
    ['ss', 'Safety stock = z × σ × √L = 1.65 × 12 × 3 ≈ 59 (95% cycle service)'],
    ['spike', 'A busy cycle (44 a day) uses the buffer: stock dips to 5, not below 0'],
    ['b3', ''],
    ['h4', '# Service costs stock'],
    ['svc', '90% → 46 · 95% → 59 · 99% → 84 · 99.9% → 111'],
    ['end', 'Cut variability or lead time to need less safety stock']
  ]);
  var V_D = 40, V_SIG = 12, V_L = 9, V_COST = 4000, V_S = 8000, V_HP = 20, V_Z = 1.65, V_DAYS = 30;
  var V_YR = V_D * 365, V_H = V_COST * V_HP / 100;
  var V_Q = Math.round(Math.sqrt(2 * V_YR * V_S / V_H));
  var V_SS = Math.round(V_Z * V_SIG * Math.sqrt(V_L)), V_DL = V_D * V_L, V_ROP = V_DL + V_SS;
  var V_TOP = V_Q + V_SS, V_CYC = V_Q / V_D, V_ORD = (V_TOP - V_ROP) / V_D;
  var V_SPK = 44, V_LOW = V_TOP - V_SPK * V_CYC;
  var V_SVC = [['90%', 1.28], ['95%', 1.65], ['99%', 2.33], ['99.9%', 3.09]].map(function (r) { return [r[0], r[1], Math.round(r[1] * V_SIG * Math.sqrt(V_L))]; });
  if (V_YR !== 14600 || V_H !== 800 || V_Q !== 540 || V_SS !== 59 || V_ROP !== 419 || V_TOP !== 599 || V_CYC !== 13.5 || V_ORD !== 4.5 ||
    V_LOW !== 5 || V_SVC.map(function (r) { return r[2]; }).join() !== '46,59,84,111') throw new Error('scm-inventory: data drifted');
  var kv = kit('v');
  var vX = function (d) { return Math.round(44 + d * 430 / V_DAYS); };
  var vY = function (u) { return Math.round(330 - u * 0.4); };
  var vP = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + vX(p[0]) + ' ' + vY(p[1]); }).join(' '); };
  var V_C1 = vP([[0, V_TOP], [V_CYC, V_SS]]);
  var V_SAW = vP([[0, V_TOP], [V_CYC, V_SS], [V_CYC, V_TOP], [2 * V_CYC, V_SS], [2 * V_CYC, V_TOP], [V_DAYS, V_TOP - V_D * (V_DAYS - 2 * V_CYC)]]);
  var V_SPKP = vP([[V_CYC, V_TOP], [2 * V_CYC, V_LOW]]);
  var V_CH = 'axis cap d0 d1';
  var V_ROPL = 'rop ssb', V_LT = 'ord arr lt';
  S.push({
    level: 'mid', id: 'scm-inventory', title: 'Reorder Point and Safety Stock', pillar: 'Inventory', file: 'inventory.md',
    tag: 'Order <b>how much</b> (EOQ) and <b>when</b> (reorder point); safety stock covers the days demand runs above average.',
    code: N2.code,
    html:
      kv.box('axis', vX(0), vY(650), '', { w: vX(V_DAYS) - vX(0), h: vY(0) - vY(650), cls: 'scmc-axis' }) +
      kv.box('cap', vX(0), 22, 'Units in stock at the DC, day 0 → 30', { w: 420, cls: 'scmc-cap' }) +
      kv.box('d0', vX(0) - 20, vY(0) + 6, 'day 0', { w: 60, cls: 'scmc-ax' }) +
      kv.box('d1', vX(V_DAYS) - 50, vY(0) + 6, 'day 30', { w: 60, cls: 'scmc-ax scmc-r' }) +
      kv.box('ssb', vX(0), vY(V_SS), '<span>safety stock ' + V_SS + '</span>', { w: vX(V_DAYS) - vX(0), h: vY(0) - vY(V_SS), cls: 'scmc-band amber' }) +
      kv.box('rop', vX(0), vY(V_ROP), '<span>reorder point ' + V_ROP + '</span>', { w: vX(V_DAYS) - vX(0), h: 2, cls: 'scmc-hline blue' }) +
      svg(kv.wire('c1', V_C1, { marker: 'none', cls: 'scmc-wb scmc-thick' }) + kv.wire('saw', V_SAW, { marker: 'none', cls: 'scmc-wb scmc-thick' }) +
        kv.wire('spk', V_SPKP, { marker: 'none', cls: 'scmc-wr scmc-thick scmi-dash' })) +
      kv.box('ord', vX(V_ORD) - 30, vY(V_ROP) - 46, 'order ' + V_Q, { w: 92, cls: 'scmc-tag blue' }) +
      kv.box('arr', vX(V_CYC) + 6, vY(V_TOP) - 30, '+' + V_Q + ' arrives', { w: 120, cls: 'scmc-tag green' }) +
      kv.box('lt', vX(V_ORD), vY(0) + 26, '<span>lead time ' + V_L + ' days</span>', { w: vX(V_CYC) - vX(V_ORD), h: 24, cls: 'scmc-span amber' }) +
      kv.box('low', 150, 44, 'busy cycle: 44 a day → low point ' + V_LOW, { w: 300, cls: 'scmc-tag red' }) +
      kv.box('sku', 510, 14, hd('Frying pan 26 cm · Kumo DC') + fld('Average demand', V_D + ' a day') + fld('Day-to-day variation (σ)', V_SIG + ' a day') +
        fld('Supplier lead time', V_L + ' days') + fld('Unit cost', '¥' + num(V_COST)), { w: 270, cls: 'card blue scmc-card' }) +
      kv.box('eoq', 510, 200, hd('How much: EOQ') + '<div class="scmc-formula">√(2 × D × S ÷ H) ≈ <b>' + V_Q + '</b></div>' + fld('D: demand a year', num(V_YR)) +
        fld('S: cost per order', '¥' + num(V_S)) + fld('H: holding a unit a year', '¥' + num(V_H) + ' (' + V_HP + '%)'), { w: 270, cls: 'card purple scmc-card' }) +
      kv.box('ropc', 510, 14, hd('When: reorder point') + '<div class="scmc-formula">d × L + SS = ' + V_D + ' × ' + V_L + ' + ' + V_SS + ' = <b>' + V_ROP + '</b></div>' +
        li('Demand while you wait: <b>' + V_DL + '</b>') + li('Order arrives as stock reaches <b>' + V_SS + '</b>, on average'), { w: 270, cls: 'card blue scmc-card' }) +
      kv.box('ssc', 510, 200, hd('Safety stock') + '<div class="scmc-formula">z × σ × √L = ' + V_Z + ' × ' + V_SIG + ' × ' + Math.sqrt(V_L) + ' ≈ <b>' + V_SS + '</b></div>' +
        li('z = ' + V_Z + ' gives a <b>95%</b> chance of no stockout in a cycle'), { w: 270, cls: 'card amber scmc-card' }) +
      kv.box('svc', 510, 14, hd('More service, much more stock') + '<table class="scmc-tbl"><tr><th>Cycle service</th><th class="scmc-n">z</th><th class="scmc-n">Safety stock</th></tr>' +
        V_SVC.map(function (r) { return '<tr' + (r[0] === '95%' ? ' class="scmc-ok"' : '') + '><td>' + r[0] + '</td><td class="scmc-n">' + r[1] + '</td><td class="scmc-n">' + r[2] + '</td></tr>'; }).join('') +
        '</table>' + li('From 99% to 99.9% costs <b>' + (V_SVC[3][2] - V_SVC[2][2]) + '</b> more units for 0.9 points'), { w: 270, cls: 'card green scmc-card' }) +
      kv.box('lvr', 510, 236, hd('Need less buffer') + li('Halve the lead time to 2.25 days: √L halves, safety stock halves') + li('Reduce σ: better forecasts, steadier orders'), { w: 270, cls: 'card purple scmc-card' }) +
      kv.moral('Safety stock pays for variability: cut variability, not service'),
    steps: [
      { line: N2.at('h', 'data'), say: 'The Kumo DC sells about <b>40 pans a day</b>, but some days 25 and some 55. The supplier needs <b>9 days</b> to deliver.', run: function (a) {
        kv.paint(a, V_CH + ' sku'); kv.wires(a, '');
      }, wait: 3600 },
      { line: N2.at('h2', 'eoq'), say: 'First, <b>how much</b> to order. The economic order quantity balances the cost of ordering against the cost of holding: about <b>540</b>.', run: function (a) {
        kv.paint(a, V_CH + ' sku eoq'); kv.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('saw'), say: 'Stock starts at 599 and falls <b>40 a day</b>. If nothing arrives, the shelf is empty in two weeks.', run: function (a) {
        kv.paint(a, V_CH + ' sku eoq'); kv.wires(a, 'c1');
      }, wait: 3600 },
      { line: N2.at('h3', 'rop'), say: 'So we order when stock hits the <b>reorder point</b>: 360 pans to cover the 9-day wait, plus 59 as a buffer = <b>419</b>.', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' ord ropc'); kv.wires(a, 'c1');
      }, wait: 4200 },
      { line: N2.at('rop'), say: 'Nine days later the order lands just as stock reaches the buffer. The pattern repeats: the classic <b>sawtooth</b>.', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' ' + V_LT + ' ropc'); kv.wires(a, 'saw');
      }, wait: 4000 },
      { line: N2.at('ss'), say: 'The buffer is <b>safety stock</b>: z × σ × √lead time. With z = 1.65 we expect no stockout in <b>95%</b> of cycles.', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' ' + V_LT + ' ropc ssc'); kv.wires(a, 'saw'); a.flash(kv.id('ssb'));
      }, wait: 4200 },
      { line: N2.at('spike'), say: 'In a busy cycle shoppers buy <b>44 a day</b>. Stock dips to 5, but never to zero: the buffer did its job.', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' low ssc'); kv.wires(a, 'saw spk');
      }, wait: 4000 },
      { line: N2.at('h4', 'svc'), say: 'Higher service needs much more stock. Going from 99% to <b>99.9%</b> adds 27 units for under one point.', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' svc lvr'); kv.wires(a, 'saw');
      }, wait: 4200 },
      { line: N2.at('end'), say: 'The real levers are <b>variability</b> and <b>lead time</b>. Shrink them and the same service needs a smaller buffer.', run: function (a) {
        kv.paint(a, V_CH + ' ' + V_ROPL + ' svc lvr moral'); kv.wires(a, 'saw');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. S&OP: one plan each month ======================= */
  var N3 = notes('scm-sop', [
    ['h', '# S&OP: sales and operations planning'],
    ['what', 'One monthly cycle, one agreed plan for sales, supply and finance'],
    ['b1', ''],
    ['s1', '1. Data: close last month, refresh the forecast'],
    ['s2', '2. Demand review: 10,000 · 11,000 · 12,600 pans'],
    ['s3', '3. Supply review: capacity 10,400 a month → short 2,400'],
    ['s4', '4. Pre-S&OP: options with costs'],
    ['s5', '5. Executive S&OP: decide and own it'],
    ['b2', ''],
    ['h2', '# The decision'],
    ['dec', 'Pre-build 400 · overtime 1,600 · move a promotion (800)'],
    ['one', 'Supply plan = demand served = 32,800: everyone works to it'],
    ['b3', ''],
    ['h3', '# Measure it'],
    ['kpi', 'Forecast accuracy, plan adherence, OTIF, days of stock']
  ]);
  var O_DEM = [10000, 11000, 12600], O_CAP = 10400;
  var O_GAP = O_DEM.map(function (d) { return O_CAP - d; });
  var O_PRE = 400, O_OT = [0, 600, 1000], O_MOVE = 800;
  var O_SUP = O_OT.map(function (v) { return O_CAP + v; });
  var O_SERVED = [O_DEM[0], O_DEM[1], O_DEM[2] - O_MOVE];
  var O_OTP = 1500, O_HOLDU = 150, O_MARGIN = 2400;
  var O_COST = sum(O_OT) * O_OTP + O_PRE * O_HOLDU, O_LOST = -sum(O_GAP) * O_MARGIN;
  if (O_GAP.join() !== '400,-600,-2200' || sum(O_GAP) !== -2400 || sum(O_OT) !== 1600 || O_PRE !== O_GAP[0] || O_PRE + sum(O_OT) + O_MOVE !== -(O_GAP[1] + O_GAP[2]) ||
    sum(O_SUP) !== 32800 || sum(O_SERVED) !== 32800 || O_SUP[2] + O_PRE !== O_SERVED[2] || O_SUP[0] - O_PRE !== O_SERVED[0] ||
    O_COST !== 2460000 || O_LOST !== 5760000) throw new Error('scm-sop: data drifted');
  var ko = kit('o');
  var O_STEP = [['Data', 'close the month, refresh forecast'], ['Demand review', 'sales and marketing agree demand'], ['Supply review', 'operations checks capacity'],
    ['Pre-S&OP', 'planners build options'], ['Executive S&OP', 'leaders decide']];
  var O_MON = ['Month 1', 'Month 2', 'Month 3'];
  var O_BOT = 250, O_SC = 0.0135, O_GX = [300, 384, 468];
  var oH = function (v) { return Math.round(v * O_SC); };
  var kyen = function (v) { return '¥' + num(v / 1000) + 'k'; };
  var O_CH = 'base cap capl capt ' + seq('m', 3);
  S.push({
    level: 'mid', id: 'scm-sop', title: 'S&OP: One Plan Each Month', pillar: 'Planning', file: 'sop.md',
    tag: 'Sales and operations planning turns <b>competing plans</b> into one agreed number every month, with the trade-offs decided by leaders.',
    code: N3.code,
    html:
      O_STEP.map(function (s, k) {
        return ko.box('s' + k, 16, 16 + k * 70, '<b>' + (k + 1) + ' · ' + s[0] + '</b><small>' + s[1] + '</small>', { w: 196, h: 58, cls: 'scmc-node blue scmi-step' });
      }).join('') +
      ko.box('cap', 226, 16, 'Pans per month · next quarter', { w: 320, cls: 'scmc-cap' }) +
      ko.box('base', 226, O_BOT, '', { w: 330, h: 2, cls: 'scmc-tl' }) +
      ko.box('capl', 226, O_BOT - oH(O_CAP), '', { w: 330, h: 2, cls: 'scmc-hline red' }) +
      ko.box('capt', 222, O_BOT - oH(O_CAP) + 8, 'capacity<br>' + num(O_CAP), { w: 76, cls: 'scmc-ax scmi-red' }) +
      O_DEM.map(function (v, k) {
        return ko.bar('d' + k, O_GX[k], O_BOT, 38, oH(v), { cls: 'blue' }) +
          ko.box('dv' + k, O_GX[k] - 12, O_BOT - oH(v) - 18, num(v), { w: 62, cls: 'scmc-val' }) +
          ko.bar('p' + k, O_GX[k] + 42, O_BOT, 38, oH(O_SUP[k]), { cls: 'green' }) +
          ko.box('pv' + k, O_GX[k] + 30, O_BOT - oH(O_SUP[k]) - 18, num(O_SUP[k]), { w: 62, cls: 'scmc-val' }) +
          ko.box('m' + k, O_GX[k] - 10, O_BOT + 6, O_MON[k], { w: 100, cls: 'scmc-ax scmc-c' });
      }).join('') +
      ko.box('lg', 226, 40, '<span class="scmi-sw blue"></span>demand <span class="scmi-sw green"></span>supply plan', { w: 300, cls: 'scmc-ax' }) +
      ko.box('gap', 590, 16, hd('Gap against capacity') + O_GAP.map(function (g, k) { return fld(O_MON[k], (g > 0 ? '+' : '−') + num(Math.abs(g))); }).join('') +
        li('Quarter: <b>' + num(-sum(O_GAP)) + ' short</b>', 'bad'), { w: 190, cls: 'card red scmc-card' }) +
      ko.box('opt', 226, 286, hd('Options on the table (pre-S&OP)') + '<div class="scmi-cols">' +
        li('<b>Pre-build</b> ' + O_PRE + ' in month 1 · ' + kyen(O_PRE * O_HOLDU) + ' holding') + li('<b>Overtime</b> up to 1,000 a month · ¥' + num(O_OTP) + ' a pan') +
        li('<b>Move a promotion</b> to month 4 · needs sales to agree') + li('<b>Do nothing</b>: lose ' + num(-sum(O_GAP)) + ' sales · ' + kyen(O_LOST) + ' margin') + '</div>', { w: 554, cls: 'card amber scmc-card' }) +
      ko.box('dec', 226, 286, hd('Decision (executive S&OP)') + '<div class="scmi-cols">' +
        li('Pre-build <b>' + O_PRE + '</b> in month 1', 'ok') + li('Overtime <b>' + num(O_OT[1]) + '</b> + <b>' + num(O_OT[2]) + '</b>', 'ok') +
        li('Promotion <b>' + O_MOVE + '</b> moves to month 4', 'ok') + li('Cost <b>' + kyen(O_COST) + '</b> instead of ' + kyen(O_LOST) + ' lost', 'ok') + '</div>', { w: 554, cls: 'card green scmc-card' }) +
      ko.box('one', 590, 16, hd('One number') + fld('Supply plan', num(sum(O_SUP))) + fld('Demand served', num(sum(O_SERVED))) +
        li('Factory, buyers and sales all work to <b>' + num(sum(O_SUP)) + '</b>'), { w: 190, cls: 'card blue scmc-card' }) +
      ko.box('kpi', 226, 286, hd('S&OP scorecard') + '<div class="scmi-cols">' + li('Forecast accuracy and bias') + li('Plan adherence: did we make the plan?') +
        li('OTIF to customers') + li('Days of inventory and cash') + '</div>', { w: 554, cls: 'card purple scmc-card' }) +
      ko.moral('Disagree in the meeting, then everyone works to one plan'),
    steps: [
      { line: N3.at('h', 'what'), say: 'Sales wants stock, the factory wants a steady load, finance wants less cash tied up. <b>S&OP</b> agrees one plan, every month, in five steps.', run: function (a) {
        ko.paint(a, seq('s', 5)); ko.mark(a, seq('s', 5), '', 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('s1'), say: '<b>Step 1, data</b>: close last month\'s actuals and refresh the statistical forecast.', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH); ko.mark(a, seq('s', 5), 's0', 'scmc-on');
      }, wait: 3400 },
      { line: N3.at('s2'), say: '<b>Demand review</b>: sales and marketing add promotions and new customers. Demand climbs to <b>12,600</b> in month 3.', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' d0 d1 d2 dv0 dv1 dv2'); ko.mark(a, seq('s', 5), 's1', 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('s3'), say: '<b>Supply review</b>: the lines make 10,400 a month. Over the quarter we are <b>2,400 pans short</b>.', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' d0 d1 d2 dv0 dv1 dv2 gap'); ko.mark(a, seq('s', 5), 's2', 'scmc-on'); a.flash(ko.id('capl'));
      }, wait: 4000 },
      { line: N3.at('s4'), say: '<b>Pre-S&OP</b>: planners do not decide; they prepare <b>options with costs</b> so leaders can.', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' d0 d1 d2 dv0 dv1 dv2 gap opt'); ko.mark(a, seq('s', 5), 's3', 'scmc-on');
      }, wait: 4000 },
      { line: N3.at('s5', 'h2', 'dec'), say: '<b>Executive S&OP</b>: pre-build, add overtime and move one promotion. Cost <b>¥2,460k</b> instead of ¥5,760k of lost margin.', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' lg d0 d1 d2 dv0 dv1 dv2 p0 p1 p2 pv0 pv1 pv2 gap dec'); ko.mark(a, seq('s', 5), 's4', 'scmc-on');
      }, wait: 4400 },
      { line: N3.at('one'), say: 'Now there is <b>one number</b>: 32,800 pans. The factory, the buyers and sales all work to it.', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' lg d0 d1 d2 dv0 dv1 dv2 p0 p1 p2 pv0 pv1 pv2 one dec'); ko.mark(a, seq('s', 5), 's4', 'scmc-on'); a.flash(ko.id('one'));
      }, wait: 3800 },
      { line: N3.at('h3', 'kpi'), say: 'Score the process each month: forecast accuracy, <b>plan adherence</b>, OTIF and days of stock.', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' lg d0 d1 d2 dv0 dv1 dv2 p0 p1 p2 pv0 pv1 pv2 one kpi'); ko.mark(a, seq('s', 5), '', 'scmc-on');
      }, wait: 3800 },
      { line: N3.at('one'), say: 'The meeting is for <b>trade-offs</b>, not for reading reports. Argue there, then commit together.', run: function (a) {
        ko.paint(a, seq('s', 5) + ' ' + O_CH + ' lg d0 d1 d2 dv0 dv1 dv2 p0 p1 p2 pv0 pv1 pv2 one kpi moral'); ko.mark(a, seq('s', 5), 's4', 'scmc-on');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. The systems map (sample architecture) ======================= */
  var N4 = notes('scm-systems', [
    ['h', '# Supply chain systems map'],
    ['layers', 'Plan (APS) · record (ERP) · execute (MES, WMS, TMS) · partners'],
    ['erp', 'ERP: the system of record for orders, stock, money and master data'],
    ['b1', ''],
    ['h2', '# Follow one order'],
    ['order', 'Retailer sends 240 pans by EDI; ERP checks available-to-promise'],
    ['wms', 'WMS picks 10 cartons of 24 at the DC'],
    ['tms', 'TMS books the truck; an ASN tells the retailer what is coming'],
    ['b2', ''],
    ['h3', '# Behind the order'],
    ['aps', 'APS forecasts and plans; sends planned orders back to ERP'],
    ['mes', 'MES runs the factory; purchase orders go to suppliers by EDI'],
    ['ct', 'Data platform and control tower: events in, KPIs out'],
    ['b3', ''],
    ['h4', '# Master data'],
    ['md', 'One wrong carton size breaks picking, trucks and invoices']
  ]);
  var Y_ORD = 240, Y_CTN = 24, Y_ONH = 1000, Y_ALLOC = 700, Y_BAD = 20;
  var Y_ATP = Y_ONH - Y_ALLOC, Y_CARTONS = Y_ORD / Y_CTN, Y_BADC = Y_ORD / Y_BAD;
  if (Y_ATP !== 300 || Y_CARTONS !== 10 || Y_BADC !== 12 || Y_ATP < Y_ORD) throw new Error('scm-systems: data drifted');
  var ky = kit('y');
  var Y_N = [
    ['ret', 16, 120, 130, '🛒', 'Retailer', 'sends orders'],
    ['sup', 16, 300, 130, '🏭', 'Supplier', 'gets POs'],
    ['aps', 200, 20, 220, '📈', 'APS · planning', 'forecast, S&OP, MRP'],
    ['ct', 560, 20, 220, '📊', 'Data platform', 'control tower, KPIs'],
    ['erp', 300, 140, 200, '🗄️', 'ERP', 'orders, stock, money'],
    ['mes', 180, 300, 150, '⚙️', 'MES · factory', 'production orders'],
    ['wms', 380, 300, 150, '📦', 'WMS · DC', 'pick, pack, ship'],
    ['tms', 580, 300, 150, '🚚', 'TMS · trucks', 'routes, carriers']
  ];
  var Y_KEYS = Y_N.map(function (n) { return n[0]; }).join(' ');
  S.push({
    level: 'mid', id: 'scm-systems', title: 'The Systems Map: ERP, APS, WMS, TMS', pillar: 'Systems', file: 'systems.md',
    tag: 'A sample architecture: <b>ERP</b> keeps the record, <b>APS</b> plans, and <b>MES, WMS and TMS</b> do the physical work.',
    code: N4.code,
    html: svg(
      ky.wire('w0', 'M 148 152 L 296 172', { cls: 'scmc-wb' }) +
      ky.wire('w1', 'M 440 224 L 455 296', { cls: 'scmc-wb' }) +
      ky.wire('w2', 'M 532 332 L 576 332', { cls: 'scmc-wb' }) +
      ky.wire('w4', 'M 320 86 L 360 136', { cls: 'scmc-wp' }) +
      ky.wire('w5', 'M 340 224 L 270 296', { cls: 'scmc-wp' }) +
      ky.wire('w6', 'M 296 206 L 148 318', { cls: 'scmc-wa' }) +
      ky.wire('w7', 'M 502 160 C 560 130 610 110 640 88', { cls: 'scmc-wg scmi-dash' })) +
      Y_N.map(function (n) {
        return ky.box(n[0], n[1], n[2], '<span class="scmc-ico">' + n[4] + '</span><b>' + n[5] + '</b><small>' + n[6] + '</small>', { w: n[3], h: n[0] === 'erp' ? 80 : 64, cls: 'scmc-node blue' });
      }).join('') +
      ky.box('det', 540, 186, '', { w: 240, cls: 'card blue scmc-card scmi-det' }) +
      ky.moral('One system of record, clean master data, clear hand-offs'),
    steps: [
      { line: N4.at('h', 'layers'), say: 'A typical map: <b>planning</b> on top, the <b>ERP</b> in the middle, <b>execution</b> systems below, partners on the left.', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, ''); ky.mark(a, Y_KEYS, '', 'scmc-on');
        a.text(ky.id('det'), hd('Three layers') + li('<b>Plan</b>: APS') + li('<b>Record</b>: ERP') + li('<b>Execute</b>: MES, WMS, TMS'));
      }, wait: 3800 },
      { line: N4.at('erp'), say: 'The <b>ERP</b> (enterprise resource planning) is the system of record: orders, stock, invoices and the <b>master data</b> everyone shares.', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, ''); ky.mark(a, Y_KEYS, 'erp', 'scmc-on');
        a.text(ky.id('det'), hd('Item master (ERP)') + li('Frying pan 26 cm') + li('Carton of <b>' + Y_CTN + '</b>') + li('Supplier lead time <b>9 days</b>'));
      }, wait: 3800 },
      { line: N4.at('h2', 'order'), say: 'A retailer orders <b>240 pans</b> by EDI. The ERP checks <b>available-to-promise</b>: 1,000 on hand, 700 already allocated, 300 free.', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0'); ky.mark(a, Y_KEYS, 'ret erp', 'scmc-on');
        a.text(ky.id('det'), hd('Available-to-promise') + fld('On hand', num(Y_ONH)) + fld('Allocated', '− ' + num(Y_ALLOC)) + fld('Free', num(Y_ATP) + ' ≥ ' + Y_ORD + ' ✓'));
        a.send(ky.id('ret'), ky.id('erp'), 'order ' + Y_ORD);
      }, wait: 4200 },
      { line: N4.at('wms'), say: 'The ERP releases the order to the <b>WMS</b> (warehouse management system), which picks <b>10 cartons of 24</b>.', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1'); ky.mark(a, Y_KEYS, 'erp wms', 'scmc-on');
        a.text(ky.id('det'), hd('WMS at the DC') + li(Y_ORD + ' ÷ ' + Y_CTN + ' = <b>' + Y_CARTONS + ' cartons</b>') + li('Pick, pack and load by wave'));
      }, wait: 3800 },
      { line: N4.at('tms'), say: 'The <b>TMS</b> (transport management system) books a truck. An <b>ASN</b> (advance shipping notice) tells the retailer what is coming.', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1 w2'); ky.mark(a, Y_KEYS, 'wms tms', 'scmc-on');
        a.text(ky.id('det'), hd('TMS') + li('Carrier, route and dock time') + li('ASN by EDI before the truck arrives'));
        a.send(ky.id('tms'), ky.id('ret'), 'ASN');
      }, wait: 4000 },
      { line: N4.at('h3', 'aps'), say: 'Behind the scenes, the <b>APS</b> (advanced planning system) reads sales history, forecasts and plans, and sends planned orders back.', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1 w2 w4'); ky.mark(a, Y_KEYS, 'aps erp', 'scmc-on');
        a.text(ky.id('det'), hd('APS') + li('Forecast and S&OP') + li('MRP: what to make and buy, and when'));
      }, wait: 4000 },
      { line: N4.at('mes'), say: 'Production orders go to the factory\'s <b>MES</b> (manufacturing execution system); purchase orders go to suppliers by EDI.', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1 w2 w4 w5 w6'); ky.mark(a, Y_KEYS, 'erp mes sup', 'scmc-on');
        a.text(ky.id('det'), hd('Make and buy') + li('MES reports output and scrap') + li('Suppliers confirm POs and ship'));
        a.send(ky.id('erp'), ky.id('sup'), 'PO');
      }, wait: 4000 },
      { line: N4.at('ct'), say: 'Every system sends events to a <b>data platform</b>. A control tower turns them into KPIs and alerts.', run: function (a) {
        ky.paint(a, Y_KEYS + ' det'); ky.wires(a, 'w0 w1 w2 w4 w5 w6 w7'); ky.mark(a, Y_KEYS, 'ct', 'scmc-on');
        a.text(ky.id('det'), hd('Control tower') + fld('OTIF', '96%') + fld('Days of inventory', '91') + fld('Forecast accuracy', '90%'));
      }, wait: 4000 },
      { line: N4.at('h4', 'md'), say: 'If the carton size is wrong (20, not 24), the WMS picks <b>12 cartons</b>, trucks are mis-booked and invoices fail. <b>Master data</b> holds it all together.', run: function (a) {
        ky.paint(a, Y_KEYS + ' det moral'); ky.wires(a, 'w0 w1 w2 w4 w5 w6 w7'); ky.mark(a, Y_KEYS, 'erp wms tms', 'scmc-on');
        a.text(ky.id('det'), hd('Bad master data') + li('Carton of <b>' + Y_BAD + '</b> in the ERP', 'bad') + li(Y_ORD + ' ÷ ' + Y_BAD + ' = <b>' + Y_BADC + ' cartons</b> picked', 'bad'));
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scm-forecast': {
      facts: [
        ['WMAPE', 'Weighted mean absolute percentage error: Σ|actual − forecast| ÷ Σ actual. Big items count more.'],
        ['Bias', 'Σ(forecast − actual) ÷ Σ actual. Positive: forecast too high; negative: too low.'],
        ['Naive forecast', 'A no-effort forecast, such as "same as last month". The bar any method must beat.'],
        ['FVA', 'Forecast value add: the error change each step (model, overrides) brings compared with the step before.'],
        ['Demand sensing', 'Short-term forecast updates from very recent signals such as daily orders or POS.']
      ],
      pitfalls: [
        'Reporting accuracy only as a single company-wide number: it hides bad items behind good ones.',
        'Ignoring bias: a forecast can have small error and still be low every month.',
        'Letting every meeting override the forecast without measuring whether overrides help.'
      ],
      uses: [
        'A monthly forecast accuracy report by product family and planner.',
        'Deciding which items get a statistical model and which get a simple rule.',
        'Proving to sales, with FVA, which overrides add value.'
      ],
      interview: [
        { q: 'What is the difference between forecast error and bias?', a: 'Error measures how far off the forecast is, ignoring direction. Bias keeps the signs and shows whether the forecast is consistently too high or too low. Bias is often more harmful because it does not cancel out.' },
        { q: 'Why forecast at an aggregate level?', a: 'Random ups and downs cancel out when you add items, stores or days together, so the aggregate forecast is more accurate. Plan stock at the level where you actually buy, make or ship.' }
      ]
    },
    'scm-inventory': {
      facts: [
        ['Reorder point (ROP)', 'Stock level that triggers an order: demand during lead time + safety stock.'],
        ['Safety stock', 'Extra stock for demand or supply above average; one simple form is z × σ × √L.'],
        ['EOQ', 'Economic order quantity √(2DS/H): the order size that balances ordering and holding cost.'],
        ['Cycle service level', 'Chance of no stockout during one replenishment cycle.'],
        ['Fill rate', 'Share of demand served from stock straight away; usually higher than cycle service level.']
      ],
      pitfalls: [
        'Setting safety stock as a fixed "two weeks" for every item, whatever its variability.',
        'Using average lead time and ignoring that the supplier is sometimes late.',
        'Asking for 99.9% service on every item instead of segmenting by value and importance.'
      ],
      uses: [
        'Setting reorder points in an ERP or WMS for thousands of SKUs.',
        'Showing management how much stock a service-level target really costs.',
        'Building the case for a shorter lead time with a supplier.'
      ],
      interview: [
        { q: 'How do you calculate a reorder point?', a: 'Average daily demand times lead time, plus safety stock. With 40 a day, 9 days and 59 safety stock, the reorder point is 419.' },
        { q: 'Why does safety stock grow so fast at high service levels?', a: 'The z value grows faster and faster as you approach 100%: covering rarer and rarer spikes needs ever more units, so the last points of service are the most expensive.' }
      ]
    },
    'scm-sop': {
      facts: [
        ['S&OP', 'Sales and operations planning: a monthly process that agrees one plan across sales, supply and finance.'],
        ['IBP', 'Integrated business planning: S&OP extended to full financial plans and strategy.'],
        ['Unconstrained demand', 'What customers would buy if supply were unlimited.'],
        ['Plan adherence', 'How closely production or supply followed the agreed plan.'],
        ['PSI (生販在)', 'Production, sales and inventory: the Japanese name often used for the same monthly balancing.']
      ],
      pitfalls: [
        'Turning the executive meeting into a report reading instead of a decision forum.',
        'Sending every disagreement to the top: most should be settled in pre-S&OP.',
        'Keeping a separate "real" plan in sales or finance after the meeting.'
      ],
      uses: [
        'Agreeing how to cover a seasonal peak: pre-build, overtime or move a promotion.',
        'Linking the volume plan to the financial forecast each month.',
        'Deciding where to place scarce supply during a shortage.'
      ],
      interview: [
        { q: 'What are the steps of an S&OP cycle?', a: 'Data gathering, demand review, supply review, pre-S&OP (reconcile and build options) and the executive S&OP meeting where leaders decide.' },
        { q: 'What makes S&OP fail?', a: 'Leaders who do not attend or decide, no single agreed number afterwards, and no measurement of forecast accuracy and plan adherence.' }
      ]
    },
    'scm-systems': {
      facts: [
        ['ERP', 'Enterprise resource planning: orders, stock, purchasing, finance and master data in one system of record.'],
        ['APS', 'Advanced planning system: forecasting, supply planning, scheduling and MRP.'],
        ['WMS / TMS / MES', 'Warehouse, transport and manufacturing execution systems: they run the physical work.'],
        ['EDI', 'Electronic data interchange: orders, ASNs and invoices sent as structured data between companies.'],
        ['ATP', 'Available-to-promise: stock and planned supply not yet allocated to other orders.']
      ],
      pitfalls: [
        'Two systems both acting as the record for stock: numbers drift and nobody trusts either.',
        'Treating master data as an IT task: lead times, pack sizes and units need business owners.',
        'Building a control tower dashboard before the event data is reliable.'
      ],
      uses: [
        'Drawing the current systems map at the start of a supply chain project.',
        'Finding where an order delay really happens by following its events across systems.',
        'Planning which system owns which data in an ERP replacement.'
      ],
      interview: [
        { q: 'What is the difference between ERP and APS?', a: 'ERP records transactions: orders, stock, invoices and master data. APS uses that data to forecast and optimise plans, then sends planned orders back to the ERP.' },
        { q: 'Why does master data matter so much?', a: 'Every system reads it. One wrong pack size or lead time flows into picking, transport, planning and billing at once.' }
      ]
    }
  });
})();
