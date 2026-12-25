/* Agriculture & AgriTech track: Real-world lessons (level 'pro'): a client case (a smart greenhouse pilot that
 * changes the business case), the Japan market (ageing farmers and farmland consolidation in a fictional town),
 * and pricing an AgriTech service (drone spraying: break-even, capacity and the peak).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies, towns, prices and figures are fictional examples. CSS: core.css + realworld.css (prefix agr-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + Math.round(Math.abs(n)).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var man = function (n) { return '¥' + (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="agr-li' + (c ? ' agr-' + c : '') + '">' + h + '</div>'; };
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

  /* ======================= 1. Client case: a smart greenhouse pilot ======================= */
  var N1 = notes('ag-greenhouse-case', [
    ['h', '# Client: Aozora Farm, 1 ha tomato greenhouse'],
    ['goal', 'Goal: from 25 to 32 kg per m² a year'],
    ['disc', 'Discover: 3 months of climate data before proposing'],
    ['case', 'Business case: ¥30M in, +7 kg/m², payback 2.5 years'],
    ['b1', ''],
    ['h2', '# Pilot with a control'],
    ['pilot', 'One bay gets the full package; one bay stays as it is'],
    ['inc', 'Week 6: a humidity sensor drifts; vents open at night'],
    ['res', 'Result: +5.0 kg/m², not +7'],
    ['b2', ''],
    ['h3', '# Decide with real numbers'],
    ['re', 'Full package at +5: payback 5 years, too slow'],
    ['core', 'Core package (CO₂ + humidity): payback 2.25 years'],
    ['tk', 'Pilot against a control, then recompute the case']
  ]);
  /* Aozora Farm (fictional): 10,000 m² in 5 bays; example farm-gate price */
  var G_M2 = 10000, G_BASE = 25, G_TGT = 32, G_PRICE = 300, G_CTRL = 25.5, G_PILOT = 30.5, G_LIMIT = 3;
  var G_PKG = { full: { inv: 30000000, run: 9000000 }, core: { inv: 18000000, run: 4000000, gain: 4 } };
  var gNet = function (gain, run) { return gain * G_M2 * G_PRICE - run; };
  var G_PLAN = gNet(G_TGT - G_BASE, G_PKG.full.run), G_PB1 = G_PKG.full.inv / G_PLAN;
  var G_GAIN = G_PILOT - G_CTRL, G_REAL = gNet(G_GAIN, G_PKG.full.run), G_PB2 = G_PKG.full.inv / G_REAL;
  var G_CORE = gNet(G_PKG.core.gain, G_PKG.core.run), G_PB3 = G_PKG.core.inv / G_CORE;
  var G_RH_TRUE = 85, G_RH_READ = 93, G_HEAT = 180000;
  if (G_PLAN !== 12000000 || G_PB1 !== 2.5 || G_GAIN !== 5 || G_REAL !== 6000000 || G_PB2 !== 5 || G_CORE !== 8000000 || G_PB3 !== 2.25 ||
    !(G_PB2 > G_LIMIT) || !(G_PB3 < G_LIMIT) || G_RH_READ - G_RH_TRUE !== 8) throw new Error('ag-greenhouse-case: data drifted');
  var kg = kit('ghc');
  var G_PH = [['🔎', 'Discover'], ['📊', 'Business case'], ['🧪', 'Pilot'], ['📏', 'Measure'], ['✅', 'Decide']];
  var G_PX = [20, 178, 336, 494, 652];
  var gChips = G_PH.map(function (p, k) { return kg.box('c' + k, G_PX[k], 18, '<span class="agr-ico">' + p[0] + '</span><b>' + p[1] + '</b>', { w: 128, h: 56, cls: 'agr-node purple' }); }).join('');
  var gW = svg([0, 1, 2, 3].map(function (k) { return kg.wire('w' + k, 'M ' + (G_PX[k] + 128) + ' 46 L ' + (G_PX[k + 1] - 4) + ' 46', {}); }).join(''));
  var G_CH = 'c0 c1 c2 c3 c4';
  var G_BAR = [['Baseline', G_BASE, 'gray'], ['Target', G_TGT, 'blue'], ['Control bay', G_CTRL, 'gray'], ['Pilot bay', G_PILOT, 'green']];
  var G_BX = [24, 112, 200, 288], G_BW = 70, G_Y0 = 344, G_K = 6.5;
  var gBars = G_BAR.map(function (b, k) {
    var h = Math.round(b[1] * G_K);
    return kg.box('b' + k, G_BX[k], G_Y0 - h, '', { w: G_BW, h: h, cls: 'agr-bar ' + b[2] }) +
      kg.box('v' + k, G_BX[k] - 6, G_Y0 - h - 22, b[1] + ' kg', { w: G_BW + 12, cls: 'agr-cap agr-c' }) +
      kg.box('l' + k, G_BX[k] - 6, G_Y0 + 6, b[0], { w: G_BW + 12, cls: 'agr-cap agr-c agr-r-sm' });
  }).join('');
  var gB = function (k) { return 'b' + k + ' v' + k + ' l' + k; };
  var G_CARD = {
    client: hd('Aozora Farm (fictional)') + li('1 ha glass greenhouse, tomatoes all year.') + li('Today <b>' + G_BASE + ' kg / m²</b>; the owner wants <b>' + G_TGT + '</b> to stay competitive.'),
    disc: hd('What the data showed') + li('Night humidity above <b>90%</b> for hours: a risk of grey mould.') + li('At midday, <b>CO₂ falls</b> below outside air while vents are shut: slower growth.'),
    plan: hd('Proposed business case') + li('Sensors, climate computer, CO₂ dosing, screens: <b>' + man(G_PKG.full.inv) + '</b>') +
      li('+7 kg × 10,000 m² × ' + yen(G_PRICE) + ' = ' + man(7 * G_M2 * G_PRICE) + ' − running ' + man(G_PKG.full.run) + ' = <b>' + man(G_PLAN) + ' a year</b>') + li('Payback <b>' + G_PB1 + ' years</b>', 'ok'),
    pilot: hd('Pilot design') + li('5 bays of 2,000 m². <b>Bay 3</b> gets the full package; <b>bay 4</b> is the control.') + li('Same variety, planting date and staff, so the <b>only difference</b> is the package.'),
    inc: hd('⚠️ Week 6 incident') + li('A humidity sensor read <b>' + G_RH_READ + '%</b>; the air was really ' + G_RH_TRUE + '%. The climate computer opened vents at night.', 'bad') +
      li('Heating cost <b>+' + yen(G_HEAT) + '</b> that week. Fix: two sensors per bay, an alert when they disagree, monthly calibration.'),
    res: hd('Results after one season') + li('Pilot bay ' + G_PILOT + ' vs control ' + G_CTRL + ' kg / m²: <b>+' + G_GAIN.toFixed(1) + '</b>, not +7.') + li('The control bay also improved a little: <b>a good year</b>, not the package.'),
    re: hd('Recompute with real numbers') + li('+5 kg → ' + man(G_GAIN * G_M2 * G_PRICE) + ' − ' + man(G_PKG.full.run) + ' = <b>' + man(G_REAL) + ' a year</b>') +
      li('Payback <b>' + G_PB2 + ' years</b>; the owner\'s limit is ' + G_LIMIT + '.', 'bad'),
    core: hd('Decision: scale the core') + li('CO₂ + humidity control gave about <b>+' + G_PKG.core.gain + ' kg</b> of the gain.') +
      li(man(G_PKG.core.inv) + ' in, ' + man(G_CORE) + ' a year → payback <b>' + G_PB3 + ' years</b>', 'ok') + li('Test lighting again next year, as its own pilot.')
  };
  var G_TONE = { client: 'purple', disc: 'blue', plan: 'blue', pilot: 'green', inc: 'red', res: 'green', re: 'red', core: 'green' };
  var gStep = function (a, chip, card, bars, extra) {
    kg.paint(a, G_CH + ' card ' + bars.map(gB).join(' ') + (extra ? ' ' + extra : ''));
    kg.wires(a, 'w0 w1 w2 w3'); kg.mark(a, G_CH, chip, 'agr-on');
    a.text(kg.id('card'), G_CARD[card]); kg.tone(a, 'card', G_TONE[card]);
  };
  S.push({
    level: 'pro', id: 'ag-greenhouse-case', title: 'Client Case: A Smart Greenhouse Pilot', pillar: 'Client case', file: 'greenhouse-case.md',
    tag: 'A pilot with a <b>control bay</b> gave +5 kg/m² instead of the promised +7; recomputing the case led to a <b>smaller, faster-paying</b> package.',
    code: N1.code,
    html: gW + gChips + gBars +
      kg.box('card', 400, 96, G_CARD.client, { w: 380, cls: 'card purple agr-card' }) +
      kg.box('ttl', 20, 92, 'Yield, kg per m² a year', { w: 360, cls: 'agr-cap' }) +
      kg.moral('Promise from a pilot with a control, not from a brochure'),
    steps: [
      { line: N1.at('h', 'goal'), say: '<b>Aozora Farm</b> (fictional) grows tomatoes in a 1 ha greenhouse at <b>' + G_BASE + ' kg/m²</b> a year. The owner asks us for ' + G_TGT + '.', run: function (a) {
        gStep(a, 'c0', 'client', [0], 'ttl');
      }, wait: 4000 },
      { line: N1.at('disc'), say: 'We <b>measure before we propose</b>: three months of climate data show humid nights and CO₂ running low at midday.', run: function (a) {
        gStep(a, 'c0', 'disc', [0], 'ttl');
      }, wait: 4000 },
      { line: N1.at('case'), say: 'The proposal: ' + man(G_PKG.full.inv) + ' for sensors and climate control, +7 kg/m², <b>' + man(G_PLAN) + '</b> a year net and a payback of <b>' + G_PB1 + ' years</b>.', run: function (a) {
        gStep(a, 'c1', 'plan', [0, 1], 'ttl');
      }, wait: 4400 },
      { line: N1.at('h2', 'pilot'), say: 'Before ' + man(G_PKG.full.inv) + ' is spent, a <b>pilot</b>: one bay gets the package, a neighbour bay stays as a <b>control</b>, everything else the same.', run: function (a) {
        gStep(a, 'c2', 'pilot', [0, 1], 'ttl');
      }, wait: 4200 },
      { line: N1.at('inc'), say: 'Week 6: a humidity sensor drifts <b>8 points high</b>. The computer opens vents at night and the heating bill jumps. Two sensors per bay fix it.', run: function (a) {
        gStep(a, 'c2', 'inc', [0, 1], 'ttl');
      }, wait: 4600 },
      { line: N1.at('res'), say: 'After a season the pilot bay gives ' + G_PILOT + ' and the control ' + G_CTRL + ' kg/m². The real effect is <b>+' + G_GAIN.toFixed(1) + '</b>, not +7.', run: function (a) {
        gStep(a, 'c3', 'res', [0, 1, 2, 3], 'ttl');
      }, wait: 4400 },
      { line: N1.at('h3', 're'), say: 'Recompute: at +5 the full package pays back in <b>' + G_PB2 + ' years</b>. The owner\'s limit is ' + G_LIMIT + '. The original case does not hold.', run: function (a) {
        gStep(a, 'c4', 're', [0, 1, 2, 3], 'ttl');
      }, wait: 4400 },
      { line: N1.at('core'), say: 'Most of the gain came from <b>CO₂ and humidity control</b>. That core package pays back in <b>' + G_PB3 + ' years</b>; lighting gets its own pilot later.', run: function (a) {
        gStep(a, 'c4', 'core', [0, 1, 2, 3], 'ttl');
      }, wait: 4600 },
      { line: N1.at('tk'), say: 'The client trusts the plan because the numbers came from <b>their own greenhouse</b>, measured against a control.', run: function (a) {
        gStep(a, 'c4', 'core', [0, 1, 2, 3], 'ttl moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Japan market: ageing farmers and farmland ======================= */
  var N2 = notes('ag-japan-farmland', [
    ['h', '# Kitasato Town (fictional): 200 farm households, 600 ha'],
    ['age', 'Most farmers are over 65; few young people farm'],
    ['ret', 'In 10 years: 105 households and 280 ha stop farming'],
    ['suc', 'Successors take 56 ha; 224 ha need a new farmer'],
    ['aban', 'Risk: abandoned farmland (荒廃農地) harms the neighbours too'],
    ['b1', ''],
    ['h2', '# How land moves'],
    ['bank', 'Farmland Bank (農地中間管理機構): rents from owners, leases in blocks'],
    ['corp', 'To farm companies (農業法人) and new entrants'],
    ['lab', 'Smart farming halves the hours: 25 → 12 h per 10a'],
    ['b2', ''],
    ['h3', '# What AgriTech can sell here'],
    ['opp', 'Farm companies: FMIS, auto-steer; co-ops: drone services'],
    ['tk', 'Fewer, larger farms are the buyers of farm technology']
  ]);
  /* [age band, households, ha] and the share of each band that stops farming within 10 years */
  var J_AGE = [['Under 50', 20, 60, 0], ['50–64', 40, 160, 0], ['65–74', 70, 200, 0.5], ['75+', 70, 180, 1]];
  var J_HH = sum(J_AGE.map(function (r) { return r[1]; })), J_HA = sum(J_AGE.map(function (r) { return r[2]; }));
  var J_OLD = J_AGE[2][1] + J_AGE[3][1];
  var J_RHH = sum(J_AGE.map(function (r) { return r[1] * r[3]; })), J_RHA = sum(J_AGE.map(function (r) { return r[2] * r[3]; }));
  var J_SUC = 0.2, J_SHA = J_RHA * J_SUC, J_OPEN = J_RHA - J_SHA, J_KEEP = J_HA - J_RHA;
  var J_H_OLD = 25, J_H_NEW = 12, J_YEAR = 1800;
  var J_W_OLD = Math.ceil(J_OPEN * 10 * J_H_OLD / J_YEAR), J_W_NEW = Math.ceil(J_OPEN * 10 * J_H_NEW / J_YEAR);
  if (J_HH !== 200 || J_HA !== 600 || J_OLD !== 140 || J_RHH !== 105 || J_RHA !== 280 || J_SHA !== 56 || J_OPEN !== 224 || J_KEEP !== 320 ||
    J_W_OLD !== 32 || J_W_NEW !== 15) throw new Error('ag-japan-farmland: data drifted');
  var kj = kit('jpn');
  var J_X0 = 120, J_MAXW = 200, J_Y0 = 64, J_DY = 56;
  var jRows = J_AGE.map(function (r, k) {
    var w = Math.round(J_MAXW * r[1] / 70);
    return kj.box('n' + k, 20, J_Y0 + k * J_DY + 10, '<b>' + r[0] + '</b>', { w: 94, cls: 'agr-cap' }) +
      kj.box('b' + k, J_X0, J_Y0 + k * J_DY, '', { w: w, h: 38, cls: 'agr-bar ' + (k > 1 ? 'amber' : 'green') }) +
      kj.box('v' + k, J_X0 + w + 8, J_Y0 + k * J_DY + 10, r[1] + ' · ' + r[2] + ' ha', { w: 90, cls: 'agr-cap' });
  }).join('');
  var J_ROWS = [0, 1, 2, 3].map(function (k) { return 'n' + k + ' b' + k + ' v' + k; }).join(' ');
  var J_LX = 20, J_LW = 760, J_LY = 300, J_PXH = J_LW / J_HA;
  var J_SEG = [['keep', J_KEEP, 'green'], ['suc', J_SHA, 'blue'], ['open', J_OPEN, 'amber']];
  var jLand = '', jx = J_LX;
  J_SEG.forEach(function (s) {
    var w = Math.round(s[1] * J_PXH);
    jLand += kj.box('s' + s[0], jx, J_LY, '', { w: w - 2, h: 34, cls: 'agr-bar ' + s[2] });
    jx += w;
  });
  var J_LEG = kj.box('lg', J_LX, J_LY + 40, '🟩 Still farmed by today\'s farmers <b>' + J_KEEP + ' ha</b> · 🟦 Successors <b>' + J_SHA + ' ha</b> · 🟧 Needs a new farmer <b>' + J_OPEN + ' ha</b>', { w: 760, cls: 'agr-cap' });
  var J_CARD = {
    town: hd('Kitasato Town (fictional)') + li('<b>' + J_HH + ' farm households</b>, mostly rice, on <b>' + J_HA + ' ha</b>.') + li('Bars: households in each age band · the land they farm.'),
    age: hd('An old workforce') + li('<b>' + J_OLD + ' of ' + J_HH + '</b> household heads are 65 or older.') + li('This matches Japan\'s wider picture: farmers are old and few young people join.'),
    ret: hd('The next 10 years') + li('All of the 75+ group and about half of 65–74 stop: <b>' + J_RHH + ' households</b>.') + li('They farm <b>' + J_RHA + ' ha</b>, almost half of the town.', 'bad'),
    suc: hd('Who takes over?') + li('Only about <b>1 in 5</b> has a successor: ' + J_SHA + ' ha stays in the family.') + li('<b>' + J_OPEN + ' ha</b> needs a new farmer.', 'bad'),
    aban: hd('If nobody farms it') + li('Land left idle becomes <b>abandoned farmland</b>: weeds, pests, wild animals.') + li('Shared <b>irrigation channels</b> stop being kept up, which hurts the neighbours.', 'bad'),
    bank: hd('Farmland Bank') + li('A public body in each prefecture <b>rents land</b> from retiring owners.') + li('It joins scattered plots into <b>larger blocks</b> and leases them to farms that will work them.', 'ok'),
    lab: hd('Can the town farm ' + J_OPEN + ' ha?') + li('Small-farm way, ' + J_H_OLD + ' h / 10a: <b>' + J_W_OLD + ' full-time workers</b>') +
      li('Farm company with joined blocks and smart machines, ' + J_H_NEW + ' h / 10a: <b>' + J_W_NEW + ' workers</b>', 'ok'),
    opp: hd('Who buys AgriTech here?') + li('🏢 <b>Farm companies</b>: FMIS, auto-steer tractors, yield maps.') + li('🤝 <b>Co-ops</b>: drone spraying and shared machines as a service.') +
      li('🏛️ <b>Town and prefecture</b>: land and water data.')
  };
  var J_TONE = { town: 'blue', age: 'amber', ret: 'red', suc: 'amber', aban: 'red', bank: 'green', lab: 'green', opp: 'purple' };
  var jStep = function (a, card, land, extra) {
    kj.paint(a, J_ROWS + ' card' + (land ? ' skeep ssuc sopen lg' : '') + (extra ? ' ' + extra : ''));
    a.text(kj.id('card'), J_CARD[card]); kj.tone(a, 'card', J_TONE[card]);
  };
  S.push({
    level: 'pro', id: 'ag-japan-farmland', title: 'Japan Market: Ageing Farmers, Moving Farmland', pillar: 'Japan market', file: 'japan-farmland.md',
    tag: 'As older farmers retire, land moves through the <b>Farmland Bank</b> to fewer, larger <b>farm companies</b>, and they are the main buyers of farm technology.',
    code: N2.code,
    html: kj.box('ttl', 20, 28, 'Household heads by age · households · land', { w: 380, cls: 'agr-cap' }) + jRows + jLand + J_LEG +
      kj.box('card', 430, 56, J_CARD.town, { w: 350, cls: 'card blue agr-card' }) +
      kj.moral('Japan\'s farm market is consolidating: sell to the farms that take over the land'),
    steps: [
      { line: N2.at('h'), say: '<b>Kitasato Town</b> (fictional) has ' + J_HH + ' farm households on ' + J_HA + ' ha, mostly rice, like many rural towns in Japan.', run: function (a) {
        jStep(a, 'town', false, 'ttl');
      }, wait: 3800 },
      { line: N2.at('age'), say: '<b>' + J_OLD + ' of ' + J_HH + '</b> household heads are 65 or older. Few young people are joining.', run: function (a) {
        jStep(a, 'age', false, 'ttl'); a.flash(kj.id('b3'));
      }, wait: 3800 },
      { line: N2.at('ret'), say: 'In ten years, <b>' + J_RHH + ' households</b> will stop farming. Their <b>' + J_RHA + ' ha</b> is almost half the town\'s land.', run: function (a) {
        jStep(a, 'ret', true, 'ttl');
      }, wait: 4000 },
      { line: N2.at('suc'), say: 'Only about one in five has a successor. <b>' + J_OPEN + ' ha</b> needs someone new to farm it.', run: function (a) {
        jStep(a, 'suc', true, 'ttl'); a.flash(kj.id('sopen'));
      }, wait: 4000 },
      { line: N2.at('aban'), say: 'If nobody takes it, it becomes <b>abandoned farmland</b>: weeds and pests spread, and shared irrigation is no longer kept up.', run: function (a) {
        jStep(a, 'aban', true, 'ttl');
      }, wait: 4200 },
      { line: N2.at('h2', 'bank'), say: 'Japan\'s <b>Farmland Bank</b> rents land from retiring owners, joins scattered plots into blocks and leases them to farms that will work them.', run: function (a) {
        jStep(a, 'bank', true, 'ttl');
      }, wait: 4400 },
      { line: N2.at('corp', 'lab'), say: 'Farm companies on joined blocks with smart machines need about <b>' + J_H_NEW + ' hours</b> per 10a: <b>' + J_W_NEW + ' workers</b> instead of ' + J_W_OLD + ' for the open land.', run: function (a) {
        jStep(a, 'lab', true, 'ttl');
      }, wait: 4400 },
      { line: N2.at('h3', 'opp'), say: 'So who buys AgriTech? <b>Farm companies</b> buy software and machines; <b>co-ops</b> buy services for the small farms that remain.', run: function (a) {
        jStep(a, 'opp', true, 'ttl');
      }, wait: 4200 },
      { line: N2.at('tk'), say: 'In Japan, the farm-tech market follows the land: to <b>fewer, larger farms</b> that need to do more with fewer people.', run: function (a) {
        jStep(a, 'opp', true, 'ttl moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Pricing a drone spraying service ======================= */
  var N3 = notes('ag-drone-service', [
    ['h', '# Tsubasa Drone (fictional): spraying at ¥1,800 per 10a'],
    ['farm', 'Farmer: own spraying costs ¥2,500 per 10a'],
    ['b1', ''],
    ['h2', '# Provider economics'],
    ['fix', 'Fixed per season: drone, insurance, upkeep, pilot days'],
    ['be', 'Break-even = fixed ÷ (price − variable per 10a)'],
    ['cap', 'Capacity = 150 per day × 20 flyable days'],
    ['prof', 'Profit = bookings × margin per 10a − fixed'],
    ['b2', ''],
    ['h3', '# The peak problem'],
    ['peak', '70% of bookings fall in one 10-day window'],
    ['opt', 'Second drone or shift demand with an early-booking price?'],
    ['rule', 'Rules: drone registration, flight approval, drone-use labels'],
    ['tk', 'Price for the peak; do not buy for it']
  ]);
  /* all units are 10a; fictional prices and costs */
  var D_PRICE = 1800, D_OWN = 2500, D_VAR = 100, D_FIXED = 1000000, D_PILOT = 30000, D_DAYS = 20, D_PERDAY = 150, D_BOOK = 2700;
  var D_PEAK = 0.7, D_WIN = 10, D_DISC = 200;
  var D_FIX = D_FIXED + D_PILOT * D_DAYS, D_MAR = D_PRICE - D_VAR, D_BE = Math.ceil(D_FIX / D_MAR), D_CAP = D_PERDAY * D_DAYS;
  var D_PROF = D_BOOK * D_MAR - D_FIX, D_PK = Math.round(D_BOOK * D_PEAK), D_WCAP = D_PERDAY * D_WIN, D_SHORT = D_PK - D_WCAP;
  var D_ADD = D_FIXED + D_PILOT * D_WIN, D_ADDGAIN = D_SHORT * D_MAR, D_ADDNET = D_ADDGAIN - D_ADD;
  var D_SHIFT = D_SHORT * (D_MAR - D_DISC);
  if (D_FIX !== 1600000 || D_MAR !== 1700 || D_BE !== 942 || D_CAP !== 3000 || D_PROF !== 2990000 || D_PK !== 1890 || D_WCAP !== 1500 ||
    D_SHORT !== 390 || D_ADD !== 1300000 || D_ADDGAIN !== 663000 || D_ADDNET !== -637000 || D_SHIFT !== 585000 || D_OWN - D_PRICE !== 700) throw new Error('ag-drone-service: data drifted');
  var kd = kit('drn');
  var DX0 = 56, DX1 = 396, DY0 = 320, DYT = 70, D_UMAX = 3000, D_VMAX = 5400000;
  var dx = function (u) { return Math.round(DX0 + (DX1 - DX0) * u / D_UMAX); };
  var dy = function (v) { return Math.round(DY0 - (DY0 - DYT) * v / D_VMAX); };
  var dChart = svg(
    kd.wire('ax', 'M ' + DX0 + ' ' + DYT + ' L ' + DX0 + ' ' + DY0 + ' L ' + (DX1 + 10) + ' ' + DY0, {}) +
    kd.wire('cost', 'M ' + DX0 + ' ' + dy(D_FIX) + ' L ' + DX1 + ' ' + dy(D_FIX + D_VAR * D_UMAX), { cls: 'agr-wire-r agr-plot' }) +
    kd.wire('rev', 'M ' + DX0 + ' ' + DY0 + ' L ' + DX1 + ' ' + dy(D_PRICE * D_UMAX), { cls: 'agr-wire-g agr-plot' }) +
    kd.wire('mbe', 'M ' + dx(D_BE) + ' ' + DY0 + ' L ' + dx(D_BE) + ' ' + 92, { cls: 'agr-wire-a' }) +
    kd.wire('mbk', 'M ' + dx(D_BOOK) + ' ' + DY0 + ' L ' + dx(D_BOOK) + ' ' + 92, { cls: 'agr-wire-b' }) +
    kd.wire('mcap', 'M ' + dx(D_CAP) + ' ' + DY0 + ' L ' + dx(D_CAP) + ' 92', { cls: 'agr-wire-r' }));
  var D_CARD = {
    farm: hd('The farmer\'s view') + li('Own boom sprayer, fuel and a hot day of work: about <b>' + yen(D_OWN) + '</b> per 10a.') +
      li('Drone service at ' + yen(D_PRICE) + ': saves <b>' + yen(D_OWN - D_PRICE) + '</b> per 10a, and the work.', 'ok'),
    fix: hd('Provider costs per season') + li('Drone, insurance and upkeep: <b>' + yen(D_FIXED) + '</b>') + li('Pilot: ' + D_DAYS + ' days × ' + yen(D_PILOT) + ' = ' + yen(D_PILOT * D_DAYS)) +
      li('Fixed total <b>' + yen(D_FIX) + '</b>; batteries and travel ' + yen(D_VAR) + ' per 10a'),
    be: hd('Break-even') + li('Margin per 10a: ' + yen(D_PRICE) + ' − ' + yen(D_VAR) + ' = <b>' + yen(D_MAR) + '</b>') + li(yen(D_FIX) + ' ÷ ' + yen(D_MAR) + ' = <b>' + D_BE + ' units</b> of 10a', 'ok'),
    cap: hd('Capacity') + li('About ' + D_PERDAY + ' units a day (15 ha), but rain and wind leave only <b>' + D_DAYS + ' flyable days</b>.') + li('Season capacity: <b>' + num(D_CAP) + ' units</b>'),
    prof: hd('This season') + li('Booked: <b>' + num(D_BOOK) + ' units</b> (' + Math.round(100 * D_BOOK / D_CAP) + '% of capacity)') +
      li(num(D_BOOK) + ' × ' + yen(D_MAR) + ' − ' + yen(D_FIX) + ' = <b>' + yen(D_PROF) + '</b> profit', 'ok'),
    peak: hd('The peak') + li('Everyone wants the same weeks: <b>' + num(D_PK) + ' units</b> in one 10-day window.') + li('One drone can do <b>' + num(D_WCAP) + '</b> in that window: <b>' + D_SHORT + ' units short</b>.', 'bad'),
    opt: hd('Two options') + li('A: second drone for the peak: +' + yen(D_ADD) + ' cost to earn ' + yen(D_ADDGAIN) + ' → <b>' + yen(D_ADDNET) + '</b>', 'bad') +
      li('B: ' + yen(D_DISC) + ' off for booking outside the peak; move ' + D_SHORT + ' units → keep <b>' + yen(D_SHIFT) + '</b>', 'ok'),
    rule: hd('Rules and risks in Japan') + li('Drones must be <b>registered</b>; spraying needs <b>flight approval</b> under aviation rules.') +
      li('Use only products whose label allows <b>drone spraying</b>; watch <b>drift</b> onto neighbours\' crops; insure.')
  };
  var D_TONE = { farm: 'green', fix: 'red', be: 'amber', cap: 'blue', prof: 'green', peak: 'red', opt: 'amber', rule: 'purple' };
  var dStep = function (a, card, wires, extra) {
    kd.paint(a, 'card ttl xl' + (extra ? ' ' + extra : ''));
    kd.wires(a, 'ax ' + wires);
    a.text(kd.id('card'), D_CARD[card]); kd.tone(a, 'card', D_TONE[card]);
  };
  S.push({
    level: 'pro', id: 'ag-drone-service', title: 'Pricing an AgriTech Service: Drone Spraying', pillar: 'Business model', file: 'drone-service.md',
    tag: 'A drone spraying service breaks even at <b>' + D_BE + ' units</b>, but the money is decided by the <b>peak</b>: shaping demand beats buying capacity.',
    code: N3.code,
    html: dChart +
      kd.box('ttl', 20, 6, 'Season: revenue and costs (¥) by units of 10a sprayed', { w: 390, cls: 'agr-cap' }) +
      kd.box('xl', DX0, DY0 + 8, '0 → ' + num(D_UMAX) + ' units', { w: 340, cls: 'agr-cap agr-c' }) +
      kd.box('lc', 240, dy(D_FIX + D_VAR * 1800) - 30, 'Total costs', { w: 110, cls: 'agr-tag red' }) +
      kd.box('lr', 300, 160, 'Revenue', { w: 90, cls: 'agr-tag green' }) +
      kd.box('lbe', 56, 32, 'Break-even <b>' + D_BE + '</b>', { w: 124, cls: 'agr-tag amber' }) +
      kd.box('lbk', 186, 32, 'Booked <b>' + num(D_BOOK) + '</b>', { w: 112, cls: 'agr-tag blue' }) +
      kd.box('lcap', 304, 32, 'Capacity <b>' + num(D_CAP) + '</b>', { w: 110, cls: 'agr-tag red' }) +
      kd.box('pk', 20, 360, 'Peak window: <b>' + num(D_PK) + '</b> wanted vs <b>' + num(D_WCAP) + '</b> possible', { w: 390, cls: 'agr-tag red' }) +
      kd.box('card', 430, 56, D_CARD.farm, { w: 350, cls: 'card green agr-card' }) +
      kd.moral('Know your break-even, then price the peak instead of buying for it'),
    steps: [
      { line: N3.at('h', 'farm'), say: '<b>Tsubasa Drone</b> (fictional) offers rice spraying at <b>' + yen(D_PRICE) + '</b> per 10a. Spraying themselves costs farmers about ' + yen(D_OWN) + '.', run: function (a) {
        dStep(a, 'farm', '');
      }, wait: 4000 },
      { line: N3.at('h2', 'fix'), say: 'The provider\'s costs are mostly <b>fixed</b>: drone, insurance, upkeep and pilot days add up to <b>' + yen(D_FIX) + '</b> a season.', run: function (a) {
        dStep(a, 'fix', 'cost', 'lc');
      }, wait: 4200 },
      { line: N3.at('be'), say: 'Each 10a earns ' + yen(D_MAR) + ' after batteries and travel. Revenue passes costs at <b>' + D_BE + ' units</b>: the break-even.', run: function (a) {
        dStep(a, 'be', 'cost rev mbe', 'lc lr lbe');
      }, wait: 4200 },
      { line: N3.at('cap'), say: 'Capacity is limited by the <b>weather</b>: about 150 units a day, but only ' + D_DAYS + ' flyable days, so <b>' + num(D_CAP) + '</b> a season.', run: function (a) {
        dStep(a, 'cap', 'cost rev mbe mcap', 'lc lr lbe lcap');
      }, wait: 4200 },
      { line: N3.at('prof'), say: 'This season <b>' + num(D_BOOK) + ' units</b> are booked, ' + Math.round(100 * D_BOOK / D_CAP) + '% of capacity. Profit: <b>' + yen(D_PROF) + '</b>.', run: function (a) {
        dStep(a, 'prof', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk');
      }, wait: 4200 },
      { line: N3.at('h3', 'peak'), say: 'But farmers all want the same <b>10 days</b>: ' + num(D_PK) + ' units against ' + num(D_WCAP) + ' possible. <b>' + D_SHORT + ' units</b> cannot be served.', run: function (a) {
        dStep(a, 'peak', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk pk');
      }, wait: 4400 },
      { line: N3.at('opt'), say: 'A second drone for the peak <b>loses ' + yen(-D_ADDNET) + '</b>. A ' + yen(D_DISC) + ' early-booking discount moves the work and keeps <b>' + yen(D_SHIFT) + '</b>.', run: function (a) {
        dStep(a, 'opt', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk pk');
      }, wait: 4600 },
      { line: N3.at('rule'), say: 'In Japan the service also needs <b>registered drones</b>, <b>flight approval</b> and products labelled for drone use, plus care with <b>drift</b>.', run: function (a) {
        dStep(a, 'rule', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk');
      }, wait: 4400 },
      { line: N3.at('tk'), say: 'Know the <b>break-even</b>, respect the <b>weather</b>, and use price to spread the peak before buying more machines.', run: function (a) {
        dStep(a, 'opt', 'cost rev mbe mcap mbk', 'lc lr lbe lcap lbk moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ag-greenhouse-case': {
      facts: [
        ['Control (対照区)', 'The part of a trial that gets no change, so the effect can be measured against it'],
        ['Climate computer', 'Controls vents, heating, screens and CO₂ in a greenhouse from sensor readings'],
        ['CO₂ enrichment', 'Adding CO₂ to greenhouse air to raise photosynthesis when vents are closed'],
        ['Sensor drift', 'A sensor\'s readings slowly moving away from the true value; fixed by calibration'],
        ['Payback period', 'Investment ÷ yearly net gain: how many years until the money comes back']
      ],
      pitfalls: [
        'Promising a vendor\'s brochure yield gain without a trial on the client\'s own site.',
        'Comparing this year\'s pilot with last year\'s yield, so a good season looks like a product effect.',
        'Trusting one sensor to drive the climate: a single drifting probe can cost a week of heating.'
      ],
      uses: [
        'A consultant scoping a greenhouse upgrade with a pilot and a clear decision rule.',
        'A greenhouse vendor offering a paid pilot before a full sale.',
        'A bank asking for measured pilot results before financing the full investment.'
      ],
      interview: [
        { q: 'Your pilot shows a smaller gain than the business case. What do you tell the client?', a: 'Show the measured gain against the control, recompute the payback with it, and say plainly that the original case does not meet their limit. Then offer the part of the package that does pay, and a separate test for the rest.' },
        { q: 'Why does a pilot need a control?', a: 'Weather, prices and staff change every year. A control run at the same time, with everything else the same, separates the effect of the change from the effect of the season.' }
      ]
    },
    'ag-japan-farmland': {
      facts: [
        ['Farm household (農家)', 'A household that farms; many in Japan are small and part-time'],
        ['Successor (後継者)', 'A family member or newcomer who will take over the farm'],
        ['Abandoned farmland (荒廃農地)', 'Farmland left unworked until it can no longer be farmed without work to restore it'],
        ['Farmland Bank (農地中間管理機構)', 'A public body in each prefecture, set up in 2014, that rents farmland from owners and leases it in larger blocks'],
        ['Farm company (農業法人)', 'A farm run as a company or cooperative corporation, often hiring staff and farming many hectares']
      ],
      pitfalls: [
        'Designing products for the average small farm when the land is moving to large farm companies.',
        'Assuming large farms are one field: their land is often many scattered plots, which drives travel time.',
        'Forgetting the cooperatives, which still serve most small farms and can buy services for them.'
      ],
      uses: [
        'An FMIS vendor targeting farm companies that manage hundreds of plots.',
        'A co-op offering drone spraying and shared machines to members who keep farming.',
        'A town using land records to plan which blocks to offer through the Farmland Bank.'
      ],
      interview: [
        { q: 'Who is the main customer for farm software in Japan, and why?', a: 'Increasingly farm companies and larger family farms: as older farmers retire, their land moves to fewer, larger operators who must manage many plots with few people, so they need records, planning and automation.' },
        { q: 'Why does joining plots into blocks matter so much?', a: 'Scattered small plots mean travel, turning and setup time for every field. Larger blocks let machines work longer runs and make auto-steer and big equipment pay, which cuts hours per 10a.' }
      ]
    },
    'ag-drone-service': {
      facts: [
        ['Break-even volume', 'Fixed costs ÷ margin per unit: the volume where profit is zero'],
        ['Contribution margin', 'Price − variable cost per unit; it pays the fixed costs first'],
        ['Utilisation', 'Booked work ÷ capacity; for field services it is capped by the weather'],
        ['Peak pricing', 'Charging more in busy windows or giving a discount outside them, to spread demand'],
        ['Spray drift', 'Spray carried by wind onto other fields; a residue and neighbour risk']
      ],
      pitfalls: [
        'Calculating capacity from calendar days instead of flyable days.',
        'Buying extra machines for a short peak that cannot earn back their fixed cost.',
        'Pricing only against the farmer\'s cost and forgetting the provider\'s break-even.'
      ],
      uses: [
        'A co-op deciding whether to run a drone service or contract one in.',
        'A start-up setting prices and booking windows for spraying, seeding or field mapping.',
        'A machinery dealer offering machines plus operators as a service.'
      ],
      interview: [
        { q: 'Demand at the peak is above your capacity. Do you buy another machine?', a: 'Only if the extra peak margin covers the extra fixed cost. Usually it does not for a short window, so first shift demand with early-booking prices, longer working hours or partner capacity.' },
        { q: 'How would you set the price of a field service?', a: 'Find the floor from your own costs and break-even, the ceiling from what the farmer saves or gains, and position inside that range, using different prices by timing to spread the peak.' }
      ]
    }
  });
})();
