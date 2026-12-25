/* Agriculture & AgriTech track: Foundations lessons (level 'core'): how a farm makes money, how seasons and
 * weather shape cash and risk, and how food moves from the farm to the shelf.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies, prices and figures are fictional examples. CSS: core.css (every class and id starts with agr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.round(Math.abs(n)).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="agr-li' + (c ? ' agr-' + c : '') + '">' + h + '</div>'; };
  var fld = function (l, v, c) { return '<div class="field' + (c ? ' ' + c : '') + '"><i>' + l + '</i><b>' + v + '</b></div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key (survives translation) */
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
  /* one lesson's stage kit: every id is agr-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'agr-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral agr-moral hidden' }); },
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
      }
    };
  };
  var S = [];

  /* ======================= 1. How a farm makes money ======================= */
  var N1 = notes('ag-farm-pnl', [
    ['h', '# Revenue: what the farm sells'],
    ['rev', 'Revenue = yield × area × price'],
    ['unit', 'Japan measures farmland in 10a units (1,000 m², about 1 tan 反)'],
    ['b1', ''],
    ['h2', '# Costs: what the farm spends'],
    ['var', 'Variable: seed, fertiliser, crop protection, fuel'],
    ['fix', 'Fixed: machinery, land rent, hired labour, other'],
    ['b2', ''],
    ['h3', '# Profit and risk'],
    ['prof', 'Profit = revenue − costs; it is also the family\'s pay'],
    ['yield', 'A bad season cuts yield, but the costs are already spent'],
    ['lev', 'So profit swings much more than revenue']
  ]);
  /* Midori Farm (fictional): 10 ha of rice = 100 units of 10a. Example farm-gate price. */
  var P_YIELD = 540, P_AREA = 100, P_PRICE = 250, P_BAD = 0.15;
  var P_COST = [['Seed & seedlings', 900000, 0], ['Fertiliser', 1300000, 0], ['Crop protection', 900000, 0], ['Fuel & power', 600000, 0],
    ['Machinery', 3200000, 1], ['Land rent', 1000000, 1], ['Hired labour', 1500000, 1], ['Other', 1100000, 1]];
  var P_REV = P_YIELD * P_AREA * P_PRICE;
  var P_VC = sum(P_COST.filter(function (r) { return !r[2]; }).map(function (r) { return r[1]; }));
  var P_FC = sum(P_COST.filter(function (r) { return r[2]; }).map(function (r) { return r[1]; }));
  var P_CT = P_VC + P_FC, P_PROF = P_REV - P_CT, P_PCT = (100 * P_PROF / P_REV).toFixed(1);
  var P_Y2 = Math.round(P_YIELD * (1 - P_BAD)), P_REV2 = P_Y2 * P_AREA * P_PRICE, P_PROF2 = P_REV2 - P_CT;
  var P_DROP = (100 * (P_PROF - P_PROF2) / P_PROF).toFixed(1);
  var P_HIT = [3, 7, 12, 18, 24, 31, 38, 45, 47, 56, 63, 69, 74, 82, 91];
  if (P_REV !== 13500000 || P_VC !== 3700000 || P_FC !== 6800000 || P_PROF !== 3000000 || P_PCT !== '22.2' || P_Y2 !== 459 ||
    P_REV2 !== 11475000 || P_PROF2 !== 975000 || P_DROP !== '67.5' || P_HIT.length !== Math.round(P_AREA * P_BAD)) throw new Error('ag-farm-pnl: data drifted');
  var P_PX = 1 / 60000, P_BASE = 350;
  var kp = kit('pnl');
  var pGrid = function (bad) {
    var h = '';
    for (var k = 0; k < P_AREA; k++) h += '<span class="agr-pc' + (bad && P_HIT.indexOf(k) >= 0 ? ' agr-hit' : '') + (k === 0 && !bad ? ' agr-one' : '') + '"></span>';
    return h;
  };
  var pForm = function (y) {
    return hd('Revenue of one season') + fld('Yield', y + ' kg / 10a') + fld('Area', '× ' + P_AREA + ' (10a)') + fld('Price', '× ' + yen(P_PRICE) + ' / kg') +
      fld('<b>Revenue</b>', yen(y * P_AREA * P_PRICE), 'agr-tot');
  };
  var pCost = function (showFixed) {
    return hd('Costs of one season') + P_COST.filter(function (r) { return showFixed || !r[2]; }).map(function (r) {
      return fld(r[0] + ' <small>' + (r[2] ? 'Fixed' : 'Variable') + '</small>', yen(r[1]));
    }).join('') + fld('<b>Total costs</b>', yen(showFixed ? P_CT : P_VC), 'agr-tot');
  };
  var pLev = hd('Normal season vs bad season') +
    fld('Yield (kg / 10a)', P_YIELD + ' → ' + P_Y2 + ' (−15%)') +
    fld('Revenue', yen(P_REV) + ' → ' + yen(P_REV2)) +
    fld('Costs', yen(P_CT) + ' → ' + yen(P_CT)) +
    fld('<b>Profit</b>', yen(P_PROF) + ' → ' + yen(P_PROF2), 'agr-tot') +
    li('Revenue falls <b>15%</b>, but profit falls <b>' + P_DROP + '%</b>.', 'bad');
  var pBar = function (a, rev) {
    var h = Math.round(rev * P_PX);
    a.css(kp.id('rev'), 'height', h + 'px'); a.move(kp.id('rev'), 530, P_BASE - h);
    a.text(kp.id('rev'), 'Revenue<br>' + yen(rev));
  };
  var P_VH = Math.round(P_VC * P_PX), P_FH = Math.round(P_FC * P_PX), P_RH = Math.round(P_REV * P_PX);
  S.push({
    level: 'core', id: 'ag-farm-pnl', title: 'How a Farm Makes Money', pillar: 'Business', file: 'farm-pnl.md',
    tag: 'Farm revenue is <b>yield × area × price</b>; costs are mostly fixed, so the weather and the market decide the profit.',
    code: N1.code,
    html:
      kp.box('farm', 20, 28, 'Midori Farm · 10 ha of rice', { w: 230, cls: 'agr-cap' }) +
      kp.box('field', 20, 54, pGrid(false), { w: 224, h: 224, cls: 'agr-field' }) +
      kp.box('one', 20, 290, '1 square = 10a = 1,000 m²', { w: 224, cls: 'agr-tag green' }) +
      kp.box('form', 262, 54, pForm(P_YIELD), { w: 250, cls: 'card green agr-card' }) +
      kp.box('cost', 20, 40, pCost(true), { w: 470, cls: 'card red agr-card' }) +
      kp.box('lev', 20, 54, pLev, { w: 470, cls: 'card amber agr-card' }) +
      kp.box('rev', 530, P_BASE - P_RH, 'Revenue<br>' + yen(P_REV), { w: 110, h: P_RH, cls: 'agr-bar green' }) +
      kp.box('cv', 665, P_BASE - P_VH, P_VH >= 26 ? 'Variable' : '', { w: 110, h: P_VH, cls: 'agr-bar amber' }) +
      kp.box('cf', 665, P_BASE - P_VH - P_FH, 'Fixed', { w: 110, h: P_FH, cls: 'agr-bar red' }) +
      kp.box('rl', 530, P_BASE + 6, 'Revenue', { w: 110, cls: 'agr-cap agr-c' }) +
      kp.box('cl', 665, P_BASE + 6, 'Costs', { w: 110, cls: 'agr-cap agr-c' }) +
      kp.box('gap', 520, 28, 'Profit <b>' + yen(P_PROF) + '</b> (' + P_PCT + '%)', { w: 270, cls: 'agr-tag green' }) +
      kp.box('gap2', 520, 28, 'Bad season: profit <b>' + yen(P_PROF2) + '</b>', { w: 270, cls: 'agr-tag red' }) +
      kp.box('fam', 520, 66, li('No family salary is in the costs: the profit <b>is</b> their pay.'), { w: 270, cls: 'agr-card' }) +
      kp.moral('Costs are spent first; weather and price decide the profit'),
    steps: [
      { line: N1.at('h', 'rev'), say: '<b>Midori Farm</b> (fictional) grows rice on 10 hectares. Its revenue is simply <b>yield × area × price</b>.', run: function (a) {
        kp.paint(a, 'farm field'); a.text(kp.id('field'), pGrid(false)); pBar(a, P_REV);
      }, wait: 3400 },
      { line: N1.at('unit'), say: 'Japanese farms count land in <b>10a</b> blocks of 1,000 m². Ten hectares is <b>100</b> of them.', run: function (a) {
        kp.paint(a, 'farm field one'); a.text(kp.id('field'), pGrid(false)); a.flash(kp.id('one')); pBar(a, P_REV);
      }, wait: 3400 },
      { line: N1.at('rev'), say: '540 kg per 10a × 100 × an example price of ¥250 per kg gives <b>' + yen(P_REV) + '</b> for the season.', run: function (a) {
        kp.paint(a, 'farm field one form rev rl'); a.text(kp.id('field'), pGrid(false)); a.text(kp.id('form'), pForm(P_YIELD)); pBar(a, P_REV);
      }, wait: 3800 },
      { line: N1.at('h2', 'var'), say: '<b>Variable costs</b> grow with the area planted: seed, fertiliser, crop protection and fuel.', run: function (a) {
        kp.paint(a, 'cost rev rl cv cl'); a.text(kp.id('cost'), pCost(false)); pBar(a, P_REV);
      }, wait: 3600 },
      { line: N1.at('fix'), say: '<b>Fixed costs</b> come whatever the harvest: machinery, land rent and hired help. Total: <b>' + yen(P_CT) + '</b>.', run: function (a) {
        kp.paint(a, 'cost rev rl cv cf cl'); a.text(kp.id('cost'), pCost(true)); pBar(a, P_REV);
      }, wait: 3800 },
      { line: N1.at('h3', 'prof'), say: 'Revenue minus costs leaves <b>' + yen(P_PROF) + '</b>. On a family farm this is also the <b>family\'s pay</b>.', run: function (a) {
        kp.paint(a, 'cost rev rl cv cf cl gap fam'); a.text(kp.id('cost'), pCost(true)); pBar(a, P_REV);
      }, wait: 3800 },
      { line: N1.at('yield'), say: 'A cool, wet summer cuts the yield by 15% to <b>' + P_Y2 + ' kg</b>. The money for seed, fuel and machines is <b>already spent</b>.', run: function (a) {
        kp.paint(a, 'farm field form rev rl cv cf cl gap2'); a.text(kp.id('field'), pGrid(true)); a.text(kp.id('form'), pForm(P_Y2)); pBar(a, P_REV2);
      }, wait: 4000 },
      { line: N1.at('lev'), say: 'Revenue fell 15%, but profit fell <b>' + P_DROP + '%</b>. Fixed costs make profit <b>swing hard</b>.', run: function (a) {
        kp.paint(a, 'lev rev rl cv cf cl gap2'); pBar(a, P_REV2);
      }, wait: 4000 },
      { line: N1.at('h3', 'lev'), say: 'That is the core of farm economics: <b>costs come first</b>, and the season and the market decide what is left.', run: function (a) {
        kp.paint(a, 'lev rev rl cv cf cl gap2 moral'); pBar(a, P_REV2);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Seasons, cash and weather risk ======================= */
  var N2 = notes('ag-seasons-risk', [
    ['h', '# One harvest a year'],
    ['cal', 'Rice: seedlings in April, planting in May, harvest in Sep–Oct'],
    ['out', 'Cash goes out all spring and summer'],
    ['low', 'The lowest point = the working capital the farm needs'],
    ['in', 'Cash comes in after the harvest is sold'],
    ['b1', ''],
    ['h2', '# Weather risk by stage'],
    ['cold', '- Cool summer at heading: empty grains, lower yield'],
    ['heat', '- Heat during grain filling: chalky grains, lower grade'],
    ['typh', '- Typhoon near harvest: flattened plants, late harvest'],
    ['b2', ''],
    ['h3', '# Ways to manage it'],
    ['ins', '- Insurance: public crop insurance and revenue insurance'],
    ['mix', '- Spread risk: early and late varieties, other crops'],
    ['cash', '- Plan cash: loans or advance payments before harvest']
  ]);
  /* Midori Farm's season in ¥ thousand: cash out per month, cash in per month (sales) */
  var C_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var C_OUT = [300, 300, 900, 1500, 1600, 900, 800, 700, 1600, 900, 500, 500];
  var C_IN = [0, 0, 0, 0, 0, 0, 0, 0, 2700, 8100, 0, 2700];
  var C_CUM = [], c_run = 0;
  C_OUT.forEach(function (o, k) { c_run += C_IN[k] - o; C_CUM.push(c_run); });
  var C_MIN = Math.min.apply(null, C_CUM), C_MINM = C_CUM.indexOf(C_MIN);
  if (sum(C_OUT) !== 10500 || sum(C_IN) !== 13500 || C_MIN !== -7000 || C_MINM !== 7 || C_CUM[11] !== 3000 || C_CUM[9] !== 1300) throw new Error('ag-seasons-risk: data drifted');
  var C_X0 = 76, C_DX = 58, C_ZERO = 250, C_PX = 1 / 60;
  var C_STAGE = [[0, 3, 'Plan & prepare', 'gray'], [3, 2, 'Seedlings & planting', 'green'], [5, 2, 'Growing', 'green'], [7, 1, 'Heading', 'amber'], [8, 2, 'Harvest & drying', 'amber'], [10, 2, 'Sell & rest', 'blue']];
  var kc = kit('ssn');
  var cBars = '', C_BAR = [];
  C_CUM.forEach(function (v, k) {
    var h = Math.max(2, Math.round(Math.abs(v) * C_PX)), y = v < 0 ? C_ZERO : C_ZERO - h;
    C_BAR.push('b' + k);
    cBars += kc.box('b' + k, C_X0 + k * C_DX + 6, y, '', { w: C_DX - 12, h: h, cls: 'agr-bar ' + (v < 0 ? 'agr-neg' : 'green') });
  });
  var C_SPRING = C_BAR.slice(0, 8).join(' '), C_ALLB = C_BAR.join(' ');
  var cAxis = C_MON.map(function (m, k) { return '<span class="agr-mo" style="left:' + (k * C_DX) + 'px">' + m + '</span>'; }).join('');
  var cBand = C_STAGE.map(function (s, k) { return kc.box('s' + k, C_X0 + s[0] * C_DX + 2, 40, s[2], { w: s[1] * C_DX - 4, h: 34, cls: 'agr-band ' + s[3] }); }).join('');
  var C_BANDS = C_STAGE.map(function (s, k) { return 's' + k; }).join(' ');
  var cx = function (m) { return C_X0 + m * C_DX; };
  var C_BASE = 'axis zero ' + C_BANDS;
  S.push({
    level: 'core', id: 'ag-seasons-risk', title: 'Seasons, Cash and Weather Risk', pillar: 'Risk', file: 'seasons.md',
    tag: 'A rice farm spends all spring and summer and is paid in autumn, so it needs <b>working capital</b> and a plan for <b>weather risk</b>.',
    code: N2.code,
    html:
      cBand + kc.box('axis', C_X0, 80, cAxis, { w: 12 * C_DX, h: 18, cls: 'agr-axis' }) +
      kc.box('zero', C_X0 - 56, C_ZERO - 1, '<span class="agr-ax">¥0</span>', { w: 12 * C_DX + 56, cls: 'agr-zl' }) +
      cBars +
      kc.box('low', cx(C_MINM) - 150, 372, 'Lowest point <b>' + yen(C_MIN * 1000) + '</b> in August', { w: 300, cls: 'agr-tag red' }) +
      kc.box('end', cx(11) - 190, 160, 'Year end <b>+' + yen(C_CUM[11] * 1000) + '</b>', { w: 240, cls: 'agr-tag green' }) +
      kc.box('lbl', C_X0 - 60, 108, 'Cash balance since January (cumulative)', { w: 360, cls: 'agr-cap' }) +
      kc.box('cold', cx(5) - 40, 104, '❄️ Cool summer at heading → <b>empty grains</b>', { w: 210, cls: 'agr-tag blue' }) +
      kc.box('heat', cx(5) - 40, 150, '🌡️ Heat in grain filling → <b>lower grade</b>', { w: 210, cls: 'agr-tag red' }) +
      kc.box('typh', cx(8) + 4, 104, '🌀 Typhoon → <b>flattened rice</b>, late harvest', { w: 220, cls: 'agr-tag purple' }) +
      kc.box('ins', 20, 200, hd('🛡️ Insurance') + li('<b>Public crop insurance</b> (農業共済) pays for losses from disasters such as cold, typhoons and floods.') +
        li('Since 2019, <b>revenue insurance</b> (収入保険) covers falls in sales, whether from yield or price.'), { w: 370, cls: 'card blue agr-card' }) +
      kc.box('mix', 410, 200, hd('🔀 Spread and plan') + li('Grow <b>early and late varieties</b>: one storm cannot hit every field at the same stage.') +
        li('Agree on <b>advance payments</b> or a short loan for the cash gap before harvest.'), { w: 370, cls: 'card green agr-card' }) +
      kc.moral('Plan the cash gap and the weather risk before you plant'),
    steps: [
      { line: N2.at('h', 'cal'), say: 'Rice has <b>one harvest a year</b>. The work follows the calendar: plan, plant in spring, harvest in autumn.', run: function (a) {
        kc.paint(a, 'axis ' + C_BANDS); a.flash(kc.id('s4'));
      }, wait: 3600 },
      { line: N2.at('out'), say: 'From January to August, Midori Farm only <b>spends</b>: seed, fertiliser, fuel, wages. The balance sinks month by month.', run: function (a) {
        kc.paint(a, C_BASE + ' lbl ' + C_SPRING);
      }, wait: 3800 },
      { line: N2.at('low'), say: 'The lowest point is <b>' + yen(-C_MIN * 1000) + '</b> in August. That is the <b>working capital</b> the farm must find before it sells anything.', run: function (a) {
        kc.paint(a, C_BASE + ' lbl low ' + C_SPRING); a.flash(kc.id('b7'));
      }, wait: 4000 },
      { line: N2.at('in'), say: 'Sales come in September to December. The year ends <b>' + yen(C_CUM[11] * 1000) + '</b> up: the same profit as the last lesson.', run: function (a) {
        kc.paint(a, C_BASE + ' lbl low end ' + C_ALLB);
      }, wait: 3800 },
      { line: N2.at('h2', 'cold'), say: 'Weather risk depends on the <b>stage</b>. A cool summer at heading leaves grains empty, and the yield drops.', run: function (a) {
        kc.paint(a, C_BASE + ' cold ' + C_ALLB); a.flash(kc.id('s3'));
      }, wait: 3800 },
      { line: N2.at('heat'), say: 'Heat while the grain fills makes <b>chalky grains</b>. The yield may hold, but the <b>grade and price</b> fall.', run: function (a) {
        kc.paint(a, C_BASE + ' cold heat ' + C_ALLB);
      }, wait: 3800 },
      { line: N2.at('typh'), say: 'A typhoon near harvest can <b>flatten</b> the plants. Harvesting gets slow and the quality suffers.', run: function (a) {
        kc.paint(a, C_BASE + ' cold heat typh ' + C_ALLB); a.flash(kc.id('s4'));
      }, wait: 3800 },
      { line: N2.at('h3', 'ins'), say: 'Japan has <b>public crop insurance</b> and, since 2019, <b>revenue insurance</b> that also covers a fall in price.', run: function (a) {
        kc.paint(a, C_BASE + ' cold heat typh ins');
      }, wait: 4000 },
      { line: N2.at('mix', 'cash'), say: 'Farmers also <b>spread</b> the risk with several varieties and crops, and <b>plan the cash gap</b> with advance payments or loans.', run: function (a) {
        kc.paint(a, C_BASE + ' cold heat typh ins mix moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. From farm to shelf ======================= */
  var N3 = notes('ag-food-chain', [
    ['h', '# The fresh food chain'],
    ['nodes', 'Farm → cooperative → wholesale market → retailer → consumer'],
    ['coop', '- Cooperative: collects, grades, packs and ships together'],
    ['mkt', '- Wholesale market: price found each day by auction or deal'],
    ['proc', '- Processor: buys on contract, turns crops into products'],
    ['ret', '- Retailer: sets the shelf price, takes the unsold risk'],
    ['b1', ''],
    ['h2', '# Where the consumer\'s yen goes'],
    ['split', 'Tomatoes, ¥400 a pack: the farmer gets about a third'],
    ['why', 'Each step is paid for a service: grading, cold transport, choice'],
    ['b2', ''],
    ['h3', '# Capturing more value'],
    ['direct', 'Direct sales stalls: higher share, but more work and risk'],
    ['six', '"Sixth industry" (6次産業化): farm + processing + selling']
  ]);
  /* one ¥400 pack of tomatoes: [label, yen, tone] (fictional split) */
  var F_SPLIT = [['Farmer', 150, 'green'], ['Co-op', 40, 'blue'], ['Transport', 40, 'gray'], ['Market', 30, 'purple'], ['Retailer', 140, 'amber']];
  var F_TOT = sum(F_SPLIT.map(function (r) { return r[1]; }));
  var F_DIR = 300, F_FEE = 0.15, F_STALL = Math.round(F_DIR * F_FEE), F_FARM2 = F_DIR - F_STALL;
  var F_SHARE = Math.round(100 * F_SPLIT[0][1] / F_TOT);
  if (F_TOT !== 400 || F_STALL !== 45 || F_FARM2 !== 255 || F_SHARE !== 38) throw new Error('ag-food-chain: data drifted');
  var F_PX = 1.8, F_X0 = 40;
  var kf = kit('chn');
  var F_NODE = [['🌾', 'Farm', 'Midori Farm', 'green'], ['🏢', 'Cooperative', 'collects & grades', 'blue'], ['⚖️', 'Wholesale market', 'auction', 'purple'], ['🏪', 'Retailer', 'supermarket', 'amber'], ['🧺', 'Consumer', 'household', 'gray']];
  var F_NX = [20, 176, 332, 488, 644], F_NY = 40, F_NW = 136, F_NH = 78;
  var fNodes = F_NODE.map(function (n, k) {
    return kf.box('n' + k, F_NX[k], F_NY, '<span class="agr-ico">' + n[0] + '</span><b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: F_NW, h: F_NH, cls: 'agr-node ' + n[3] });
  }).join('');
  var fWires = svg(
    [0, 1, 2, 3].map(function (k) { return kf.wire('w' + k, 'M ' + (F_NX[k] + F_NW) + ' 79 L ' + (F_NX[k + 1] - 4) + ' 79', {}); }).join('') +
    kf.wire('wp', 'M 244 118 C 244 160 300 175 328 175', {}) + kf.wire('wq', 'M 468 175 C 520 175 556 160 556 122', {}));
  var fSeg = function (pre, y, rows) {
    var x = F_X0, out = '';
    rows.forEach(function (r, k) {
      var w = Math.round(r[1] * F_PX);
      out += kf.box(pre + k, x, y, r[0] + '<br>' + yen(r[1]), { w: w - 2, h: 44, cls: 'agr-bar ' + r[2] });
      x += w;
    });
    return out;
  };
  var F_SEGS = F_SPLIT.map(function (r, k) { return 'p' + k; }).join(' ');
  var fInfo = function (t, body) { return hd(t) + body; };
  var F_INFO = [
    fInfo('🏢 Cooperative', li('Collects crops from many small farms, <b>grades</b> them by size and quality, packs and ships <b>together</b>.') + li('Volume gives small farms <b>bargaining power</b>.')),
    fInfo('⚖️ Wholesale market', li('Wholesalers sell to middle traders and big buyers by <b>auction or deal</b>.') + li('The price moves <b>every day</b> with supply and demand.')),
    fInfo('🏭 Processor', li('Buys on <b>contract</b>: an agreed volume and price before planting.') + li('Turns tomatoes into juice or sauce; less price risk for the farm.')),
    fInfo('🏪 Retailer', li('Sets the <b>shelf price</b> and chooses the range.') + li('Carries the risk of food that does <b>not sell</b> in time.'))
  ];
  S.push({
    level: 'core', id: 'ag-food-chain', title: 'From Farm to Shelf: Who Earns What', pillar: 'Value chain', file: 'food-chain.md',
    tag: 'Food passes through <b>cooperatives, markets, processors and retailers</b>; each is paid for a service, so the farmer keeps only part of the shelf price.',
    code: N3.code,
    html: fWires + fNodes +
      kf.box('proc', 332, 146, '<span class="agr-ico">🏭</span><b>Processor</b><small>juice, sauce</small>', { w: F_NW, h: 62, cls: 'agr-node red' }) +
      kf.box('info', 500, 146, F_INFO[0], { w: 280, cls: 'card agr-card' }) +
      kf.box('crate', 70, 128, '🍅 crates', { w: 80, cls: 'agr-tag green' }) +
      kf.box('ttl', F_X0, 222, 'One pack of tomatoes on the shelf: <b>' + yen(F_TOT) + '</b>', { w: 720, cls: 'agr-cap' }) +
      fSeg('p', 246, F_SPLIT) +
      kf.box('share', F_X0, 296, 'Farmer\'s share: about <b>' + F_SHARE + '%</b>', { w: 260, cls: 'agr-tag green' }) +
      kf.box('svc', 310, 296, 'Paid for: <b>grading · cold transport · price finding · shelf space</b>', { w: 450, cls: 'agr-tag' }) +
      kf.box('dttl', F_X0, 296, 'Direct sales stall: farmer sets <b>' + yen(F_DIR) + '</b>, stall keeps 15%', { w: 720, cls: 'agr-cap' }) +
      fSeg('d', 320, [['Farmer', F_FARM2, 'green'], ['Stall', F_STALL, 'gray']]) +
      kf.box('dnote', 590, 314, li('More per pack, but more <b>work and unsold risk</b>.'), { w: 190, cls: 'agr-card' }) +
      kf.moral('Every link is paid for a service: move along the chain to keep more'),
    steps: [
      { line: N3.at('h', 'nodes'), say: 'Fresh food usually travels <b>farm → cooperative → wholesale market → retailer → consumer</b>.', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4'); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', '', 'agr-on');
      }, wait: 3600 },
      { line: N3.at('coop'), say: 'A <b>cooperative</b> collects from many small farms, grades and packs, and ships in volume. In Japan this is often the local <b>JA</b>.', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 info crate'); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n1', 'agr-on');
        a.text(kf.id('info'), F_INFO[0]); kf.tone(a, 'info', 'blue'); a.send(kf.id('n0'), kf.id('n1'), '🍅');
      }, wait: 4000 },
      { line: N3.at('mkt'), say: 'At a <b>wholesale market</b> the price is found each day. A glut of tomatoes means a low price for everyone.', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 info'); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n2', 'agr-on');
        a.text(kf.id('info'), F_INFO[1]); kf.tone(a, 'info', 'purple'); a.send(kf.id('n1'), kf.id('n2'), '¥ / kg');
      }, wait: 4000 },
      { line: N3.at('proc'), say: 'Some crops skip the market: a <b>processor</b> buys on contract, at a price agreed before planting.', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 proc info'); kf.wires(a, 'w0 w1 w2 w3 wp wq'); kf.mark(a, 'n0 n1 n2 n3 n4', '', 'agr-on');
        a.text(kf.id('info'), F_INFO[2]); kf.tone(a, 'info', 'red'); a.send(kf.id('n1'), kf.id('proc'), 'contract');
      }, wait: 4000 },
      { line: N3.at('ret'), say: 'The <b>retailer</b> sets the shelf price and carries the risk of food that does not sell before it spoils.', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 proc info'); kf.wires(a, 'w0 w1 w2 w3 wp wq'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n3', 'agr-on');
        a.text(kf.id('info'), F_INFO[3]); kf.tone(a, 'info', 'amber');
      }, wait: 3800 },
      { line: N3.at('h2', 'split'), say: 'Follow one <b>¥400</b> pack backwards. The farmer receives about <b>¥150</b>, roughly ' + F_SHARE + '% of the shelf price.', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 ttl share ' + F_SEGS); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n0', 'agr-on'); a.flash(kf.id('p0'));
      }, wait: 4000 },
      { line: N3.at('why'), say: 'The rest is not "lost": it pays for <b>grading, cold transport, price finding and shelf space</b>.', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 ttl svc ' + F_SEGS); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n1 n2 n3', 'agr-on');
      }, wait: 3800 },
      { line: N3.at('h3', 'direct'), say: 'At a <b>direct sales stall</b> the farmer keeps <b>' + yen(F_FARM2) + '</b> of a ¥300 pack, but does the packing, delivery and unsold risk.', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 ttl dttl dnote d0 d1 ' + F_SEGS); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n0 n4', 'agr-on');
      }, wait: 4200 },
      { line: N3.at('six'), say: 'Japan calls farm + processing + selling the <b>"sixth industry"</b> (1 × 2 × 3): farmers move along the chain to keep more value.', run: function (a) {
        kf.paint(a, 'n0 n1 n2 n3 n4 ttl dttl dnote d0 d1 moral ' + F_SEGS); kf.wires(a, 'w0 w1 w2 w3'); kf.mark(a, 'n0 n1 n2 n3 n4', 'n0', 'agr-on');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ag-farm-pnl': {
      facts: [
        ['Yield', 'Harvest per unit of land, e.g. kg per 10a (1,000 m²) or tonnes per hectare'],
        ['Farm-gate price', 'The price the farmer receives, before transport, packing and retail margins'],
        ['Variable cost', 'Grows with the area planted: seed, fertiliser, crop protection, fuel'],
        ['Fixed cost', 'Paid whatever the harvest: machinery, buildings, land rent, permanent staff'],
        ['Family labour', 'Usually not a cost line on a family farm, so "profit" is also the family\'s pay']
      ],
      pitfalls: [
        'Comparing farms by revenue only: two farms with the same sales can have very different profits.',
        'Forgetting machinery depreciation: a combine harvester lasts years, but its cost belongs in every season.',
        'Planning on a good year\'s yield and price; a bad season with the same costs can wipe out most of the profit.'
      ],
      uses: [
        'A farmer deciding whether to rent more land: will the extra revenue cover the extra variable costs and rent?',
        'A bank or cooperative judging a farm loan from its yield, price and cost structure.',
        'An AgriTech start-up pricing a service by how much it raises yield or cuts a cost line.'
      ],
      interview: [
        { q: 'Why does a 15% fall in yield cut farm profit by much more than 15%?', a: 'Most costs are fixed or already spent when the yield falls, so the whole loss of revenue comes out of profit. With costs at about 78% of revenue, a 15% revenue drop removes about two-thirds of the profit.' },
        { q: 'A farm\'s sales rose 10% but profit fell. How could that happen?', a: 'Costs grew faster: for example fertiliser or fuel prices rose, more land was rented at a high rent, or new machinery added depreciation. Look at cost per kg, not just sales.' }
      ]
    },
    'ag-seasons-risk': {
      facts: [
        ['Working capital', 'Cash needed to pay costs before sales come in; for one-harvest crops, the lowest point of the year'],
        ['Heading (出穂)', 'When the rice ear comes out; cold at this stage leaves grains empty'],
        ['Grain filling', 'Weeks after heading when grains fill with starch; high heat makes chalky, lower-grade grains'],
        ['Public crop insurance (農業共済)', 'A public scheme in Japan that pays for crop losses from natural disasters'],
        ['Revenue insurance (収入保険)', 'A Japanese scheme since 2019 that covers falls in a farm\'s sales, from yield or price']
      ],
      pitfalls: [
        'Looking only at the yearly profit and forgetting the cash gap: a profitable farm can still run out of cash in August.',
        'Treating all weather as one risk: the same rain or heat does different damage at different stages.',
        'Planting one variety on every field, so a single storm hits the whole farm at its weakest stage.'
      ],
      uses: [
        'Cooperatives and banks size seasonal loans from the farm\'s monthly cash curve.',
        'Farmers mix early and late rice varieties to spread harvest work and weather risk.',
        'Insurers and AgriTech firms use weather data by crop stage to price cover and send alerts.'
      ],
      interview: [
        { q: 'How would you estimate a farm\'s working capital need?', a: 'List cash out and cash in by month, add them up month by month, and find the lowest balance. That low point, plus a safety margin, is the funding the farm needs before harvest.' },
        { q: 'Why can a heatwave lower a rice farmer\'s income even if the yield is normal?', a: 'Heat during grain filling makes chalky grains. They are graded lower and sell for less, so revenue falls through price and grade, not tonnage.' }
      ]
    },
    'ag-food-chain': {
      facts: [
        ['Agricultural cooperative', 'A member-owned body that collects, grades and sells farmers\' produce and supplies inputs; in Japan, JA'],
        ['Joint shipping (共同出荷)', 'Many farms ship graded produce under one name, in volumes buyers want'],
        ['Wholesale market (卸売市場)', 'A public market where wholesalers sell produce to middle traders and big buyers, by auction or negotiation'],
        ['Contract farming', 'Volume and price agreed with a processor or retailer before planting'],
        ['Sixth industry (6次産業化)', 'Farmers adding processing (2nd) and sales or tourism (3rd) to farming (1st): 1 × 2 × 3 = 6']
      ],
      pitfalls: [
        'Calling every margin after the farm gate "waste": grading, cold chains and retail all cost real money.',
        'Assuming direct sales are always better: higher share per pack, but more labour and unsold stock.',
        'Ignoring price swings at the market: a contract gives up some upside for a stable price.'
      ],
      uses: [
        'A cooperative choosing between the wholesale market and contracts with a supermarket chain.',
        'A retailer setting up a farm-direct line with fixed prices to secure supply and freshness.',
        'An AgriTech marketplace connecting farms with restaurants, and charging a fee on each order.'
      ],
      interview: [
        { q: 'Why do small farms sell through a cooperative instead of directly to supermarkets?', a: 'A supermarket wants steady volumes of graded produce every day. A cooperative pools many small farms, grades and packs to one standard and negotiates as one, which a single small farm cannot do.' },
        { q: 'What is the trade-off between selling at the wholesale market and selling on contract?', a: 'The market gives the day\'s price: high in a shortage, low in a glut. A contract fixes volume and price in advance, so there is less risk but no gain when prices jump.' }
      ]
    }
  });
})();
