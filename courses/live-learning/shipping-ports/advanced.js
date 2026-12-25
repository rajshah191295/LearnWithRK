/* Shipping & Ports track: Advanced lessons (level 'adv'): bills of lading, Incoterms and customs value;
 * fuel, speed and carbon rules; disruptions, cyber risk and AI use cases.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (shared shp-) + intermediate.css (shp3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="shp-li' + (c ? ' shp-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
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
    var id = function (k) { return 'shp3-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral shp-moral hidden' }); },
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

  /* ======================= 1. Bills of lading, Incoterms and customs ======================= */
  var N1 = notes('sp-docs-customs', [
    ['h', '# The bill of lading (B/L)'],
    ['rec', 'Receipt: the carrier confirms it got the goods'],
    ['con', 'Evidence of the contract of carriage'],
    ['tit', 'Document of title: the holder of the original can claim the cargo'],
    ['b1', ''],
    ['h2', '# Incoterms 2020: who pays, and where risk passes'],
    ['fob', 'FOB: risk passes once the goods are on board at the load port'],
    ['cif', 'CIF: the seller also pays freight and insurance; risk still passes on board'],
    ['dap', 'DAP: risk passes at the named place, ready for unloading'],
    ['b2', ''],
    ['h3', '# Import customs (example: into Japan)'],
    ['dec', 'Declare: description, HS code, origin, customs value'],
    ['val', 'Customs value = CIF value (goods + freight + insurance)'],
    ['duty', 'Duty = value × rate; consumption tax on value + duty'],
    ['rel', 'Release once duty and tax are paid and checks pass']
  ]);
  /* Sakura Living (fictional) imports tableware from Aozora Trading, Shanghai (fictional); example amounts in yen */
  var C_FOB = 4000000, C_FRT = 300000, C_INS = 20000, C_CIF = C_FOB + C_FRT + C_INS;
  var C_RATE = 5, C_DUTY = C_CIF * C_RATE / 100, C_TAXR = 10, C_TAX = (C_CIF + C_DUTY) * C_TAXR / 100, C_PAY = C_DUTY + C_TAX;
  if (C_CIF !== 4320000 || C_DUTY !== 216000 || C_TAX !== 453600 || C_PAY !== 669600) throw new Error('sp-docs-customs: data drifted');
  var yen = function (n) { return '¥' + num(n); };
  var k1 = kit('d');
  var D_PARTY = [['Seller', 'Shanghai', 'blue'], ['Seller\'s bank', 'Shanghai', 'gray'], ['Buyer\'s bank', 'Tokyo', 'gray'], ['Buyer', 'Tokyo', 'green'], ['Line office', 'Tokyo', 'purple']];
  var dParty = D_PARTY.map(function (p, k) { return 'p' + k; }).join(' ');
  var D_FN = [['f0', 'Receipt', 'the carrier got 1 × 40-foot box, sealed'], ['f1', 'Contract', 'the terms of carriage, Shanghai to Tokyo'], ['f2', 'Title', 'whoever holds the original can claim the box']];
  var dTok = function (a, k) { a.move(k1.id('tok'), 20 + k * 155 + 50, 262); };
  /* Incoterms journey: stations and the x where cost and risk stop for each rule */
  var D_ST = [['Seller\'s site', 20], ['Export port', 150], ['On board', 290], ['Import port', 540], ['Buyer\'s site', 670]];
  var D_RULE = {
    FOB: [400, 400, 'Buyer books and pays the ship. Risk moves to the buyer once the goods are on board.'],
    CIF: [650, 400, 'Seller pays freight and insurance to Tokyo, but risk still moves on board in Shanghai.'],
    DAP: [780, 780, 'Seller carries cost and risk to the buyer\'s site. The buyer unloads and pays import duty and tax.']
  };
  var dIn = 'st0 st1 st2 st3 st4 sea cbar rbar cl rl term inote';
  var dRule = function (a, r) {
    var d = D_RULE[r];
    a.css(k1.id('cbar'), 'width', (d[0] - 20) + 'px'); a.css(k1.id('rbar'), 'width', (d[1] - 20) + 'px');
    a.text(k1.id('term'), r); a.text(k1.id('inote'), li(d[2]));
  };
  S.push({
    level: 'adv', id: 'sp-docs-customs', title: 'Bills of Lading, Incoterms and Customs', pillar: 'Trade rules', file: 'docs-customs.md',
    tag: 'Three paper ideas move the money: the <b>B/L</b>, the <b>Incoterms</b> rule, and the <b>customs</b> value.',
    code: N1.code,
    html:
      k1.box('bl', 20, 24, hd('Bill of lading · KMLU-SH-0412') +
        fld('Shipper', 'Aozora Trading, Shanghai') + fld('Consignee', 'To order') + fld('Vessel', 'Kumo Line voyage 052E') +
        fld('From → to', 'Shanghai → Tokyo') + fld('Goods', '1 × 40-foot box, tableware'), { w: 330, cls: 'card purple shp-card' }) +
      D_FN.map(function (f, k) { return k1.box(f[0], 380, 30 + k * 64, '<b>' + (k + 1) + ' · ' + f[1] + '</b><small>' + f[2] + '</small>', { w: 400, h: 54, cls: 'shp-node purple' }); }).join('') +
      D_PARTY.map(function (p, k) { return k1.box('p' + k, 20 + k * 155, 290, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 140, h: 56, cls: 'shp-node ' + p[2] }); }).join('') +
      k1.box('tok', 70, 262, 'B/L', { w: 40, h: 20, cls: 'shp-tok purple' }) +
      /* Incoterms */
      k1.box('term', 20, 30, 'FOB', { w: 90, cls: 'shp-big shp3-term' }) +
      k1.box('sea', 400, 104, '~ sea ~', { w: 130, h: 56, cls: 'shp-sea shp3-sea' }) +
      D_ST.map(function (s, k) { return k1.box('st' + k, s[1], 104, '<b>' + s[0] + '</b>', { w: 110, h: 56, cls: 'shp-node ' + (k === 2 ? 'blue' : 'gray') }); }).join('') +
      k1.box('cl', 20, 184, 'Seller pays the costs up to here', { w: 400, cls: 'shp-cap' }) +
      k1.box('cbar', 20, 206, '', { w: 380, h: 30, cls: 'shp-bar amber' }) +
      k1.box('rl', 20, 246, 'Risk stays with the seller up to here', { w: 400, cls: 'shp-cap' }) +
      k1.box('rbar', 20, 268, '', { w: 380, h: 30, cls: 'shp-bar red' }) +
      k1.box('inote', 20, 312, '', { w: 760, cls: 'shp-card' }) +
      /* customs */
      k1.box('form', 20, 24, hd('Import declaration · Sakura Living, Tokyo') +
        fld('Goods', 'Ceramic tableware') + fld('HS code', '6 digits worldwide, more digits nationally') +
        fld('Origin', 'China') + fld('Invoice (FOB)', yen(C_FOB)), { w: 420, cls: 'card red shp-card' }) +
      k1.box('fnote', 470, 30, hd('Who files it?') + li('Usually a licensed <b>customs broker</b> for the importer, through the customs system.') + li('A wrong HS code means the wrong duty rate.'), { w: 310, cls: 'card gray shp-card' }) +
      k1.box('cv', 20, 24, hd('Customs value (CIF)') + fld('Goods (FOB)', yen(C_FOB)) + fld('+ Freight', yen(C_FRT)) + fld('+ Insurance', yen(C_INS)) + fld('= CIF value', '<span class="shp3-em">' + yen(C_CIF) + '</span>'), { w: 360, cls: 'card blue shp-card' }) +
      k1.box('cd', 410, 24, hd('What the importer pays') + fld('Duty ' + C_RATE + '% × CIF', yen(C_DUTY)) + fld('Consumption tax ' + C_TAXR + '% × (CIF + duty)', yen(C_TAX)) + fld('= Total at the border', '<span class="shp3-em">' + yen(C_PAY) + '</span>'), { w: 370, cls: 'card red shp-card' }) +
      k1.box('crate', 20, 236, 'The duty rate here is an example; the real rate depends on the HS code, origin and any trade agreement.', { w: 760, cls: 'shp-cap shp-c' }) +
      k1.box('rel', 140, 290, 'Customs release · the box may leave the terminal', { w: 520, cls: 'shp-tag green' }) +
      k1.moral('Read the B/L, the Incoterms rule and the customs value together'),
    steps: [
      { line: N1.at('h', 'rec'), say: 'When the box is loaded, the line issues a <b>bill of lading</b>. First, it is a <b>receipt</b>: the carrier confirms what it received.', run: function (a) {
        k1.paint(a, 'bl f0'); k1.mark(a, 'f0 f1 f2', 'f0', 'shp-on');
      }, wait: 3600 },
      { line: N1.at('con'), say: 'Second, it is <b>evidence of the contract</b> of carriage: the route, the goods and the terms the line accepted.', run: function (a) {
        k1.paint(a, 'bl f0 f1'); k1.mark(a, 'f0 f1 f2', 'f1', 'shp-on');
      }, wait: 3600 },
      { line: N1.at('tit'), say: 'Third, an original B/L is a <b>document of title</b>. It travels through the banks to the buyer, who hands it to the line to get the box.', run: function (a) {
        k1.paint(a, 'bl f0 f1 f2 tok ' + dParty); k1.mark(a, 'f0 f1 f2', 'f2', 'shp-on');
        dTok(a, 0); for (var k = 1; k < 5; k++) (function (k) { a.later(650 * k, function () { dTok(a, k); }); })(k);
      }, wait: 4600 },
      { line: N1.at('h2', 'fob'), say: 'The sales contract names an <b>Incoterms</b> rule. Under <b>FOB</b>, the buyer pays the sea freight, and risk passes once the goods are <b>on board</b>.', run: function (a) {
        k1.paint(a, dIn); dRule(a, 'FOB');
      }, wait: 4200 },
      { line: N1.at('cif'), say: 'Under <b>CIF</b>, the seller also pays freight and insurance to Tokyo. But careful: <b>risk still passes on board</b> in Shanghai.', run: function (a) {
        k1.paint(a, dIn); dRule(a, 'CIF');
      }, wait: 4400 },
      { line: N1.at('dap'), say: 'Under <b>DAP</b>, the seller carries cost and risk to the buyer\'s site. Import duty and tax stay with the buyer.', run: function (a) {
        k1.paint(a, dIn); dRule(a, 'DAP');
      }, wait: 4200 },
      { line: N1.at('h3', 'dec'), say: 'In Tokyo, a customs broker files the <b>import declaration</b>: what the goods are, their <b>HS code</b>, their origin and their value.', run: function (a) {
        k1.paint(a, 'form fnote');
      }, wait: 4000 },
      { line: N1.at('val', 'duty'), say: 'Japan values imports on a <b>CIF</b> basis: ' + yen(C_CIF) + '. Duty at ' + C_RATE + '% is ' + yen(C_DUTY) + ', and ' + C_TAXR + '% consumption tax on value plus duty is ' + yen(C_TAX) + '.', run: function (a) {
        k1.paint(a, 'cv cd crate');
      }, wait: 4600 },
      { line: N1.at('rel'), say: 'Once <b>' + yen(C_PAY) + '</b> is paid and any inspection passes, customs <b>releases</b> the goods, the lock you met in the box journey.', run: function (a) {
        k1.paint(a, 'cv cd crate rel moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Fuel, speed and carbon rules ======================= */
  var N2 = notes('sp-decarb', [
    ['h', '# Speed and fuel'],
    ['cube', 'Fuel per day rises roughly with the cube of speed'],
    ['slow', '18 → 15 knots: about 100 → 58 t of fuel a day'],
    ['voy', '9,000 nautical miles: 2,083 t → 1,447 t, but 4 days longer'],
    ['co2', 'CO₂ = fuel × 3.114 (heavy fuel oil)'],
    ['b1', ''],
    ['h2', '# The rules (examples)'],
    ['sox', '2020: global sulphur limit 0.50% in fuel (IMO)'],
    ['cii', '2023: yearly CII rating A–E for each ship (IMO)'],
    ['ets', '2024: EU ETS covers shipping; phased in to 100% from 2026'],
    ['feu', '2025: FuelEU Maritime limits the carbon intensity of energy used'],
    ['b2', ''],
    ['h3', '# The trade-off'],
    ['trade', 'Slower ships cut fuel and carbon cost, but a loop needs more ships']
  ]);
  var F_V0 = 18, F_V1 = 15, F_D0 = 100, F_NM = 9000, F_EF = 3.114, F_EUA = 75;
  var fDay = function (v) { return F_D0 * Math.pow(v / F_V0, 3); };
  var fDays = function (v) { return F_NM / (v * 24); };
  var fVoy = function (v) { return fDay(v) * fDays(v); };
  var fCo2 = function (v) { return fVoy(v) * F_EF; };
  var fEts = function (v) { return fCo2(v) * 0.5 * F_EUA; };
  var F_SEA = 35, F_PORT = 21, F_LOOP0 = F_SEA + F_PORT, F_LOOP1 = F_SEA * F_V0 / F_V1 + F_PORT;
  if (Math.round(fDay(F_V1)) !== 58 || Math.round(fVoy(F_V0)) !== 2083 || Math.round(fVoy(F_V1)) !== 1447 ||
      Math.round(fDays(F_V1) - fDays(F_V0)) !== 4 || Math.round(fCo2(F_V0)) !== 6487 || F_LOOP0 / 7 !== 8 || F_LOOP1 / 7 !== 9) throw new Error('sp-decarb: data drifted');
  var eur = function (n) { return '€' + num(n); };
  var k2 = kit('c');
  var G_X0 = 70, G_Y0 = 330, G_PXX = 42, G_PXY = 1.7;
  var gP = function (v) { return { x: Math.round(G_X0 + (v - 12) * G_PXX), y: Math.round(G_Y0 - fDay(v) * G_PXY) }; };
  var gPath = 'M ' + [12, 13, 14, 15, 16, 17, 18, 19, 20].map(function (v) { var p = gP(v); return p.x + ' ' + p.y; }).join(' L ');
  var gDot = function (a, v) { var p = gP(v); a.move(k2.id('gd'), p.x - 8, p.y - 8); };
  var gCard = function (a, v) { a.text(k2.id('gc'), hd('Kumo Line ship · 14,000 TEU') + fld('Speed', v + ' knots') + fld('Fuel per day', num(fDay(v)) + ' t') + li('Example figures for one ship')); };
  var gAll = 'gax gay gd gc ' + [12, 14, 16, 18, 20].map(function (v) { return 'gx' + v; }).join(' ');
  var V_PX = 0.15;
  var vBars = 'vh vl0 vl1 vd0 vd1 vf0 vf1 vdl vfl';
  var R_YR = [['2020', 'Sulphur limit'], ['2023', 'CII rating'], ['2024', 'EU ETS'], ['2025', 'FuelEU'], ['2026', 'ETS at 100%']];
  var rLine = R_YR.map(function (r, k) { return 'r' + k; }).join(' ');
  var rOn = function (a, k) { k2.mark(a, rLine, k < 0 ? '' : 'r' + k, 'shp-on'); };
  var CII = ['A', 'B', 'C', 'D', 'E'];
  var ciiAll = CII.map(function (c, k) { return 'ci' + k; }).join(' ') + ' cim cin';
  var etsAll = 'eh e0 e1 e2 el0 el1 el2 escope';
  S.push({
    level: 'adv', id: 'sp-decarb', title: 'Fuel, Speed and Carbon Rules', pillar: 'Regulation', file: 'decarb.md',
    tag: 'Fuel is the biggest cost and the biggest emission, and <b>speed</b> is the strongest lever on both.',
    code: N2.code,
    html: svg(k2.wire('gax', 'M ' + G_X0 + ' 80 L ' + G_X0 + ' ' + G_Y0 + ' L ' + (G_X0 + 8 * G_PXX + 10) + ' ' + G_Y0, { cls: 'shp-wl', marker: 'none' }) +
        k2.wire('gcv', gPath, { cls: 'shp-wa shp-thick', marker: 'none' }) +
        k2.wire('rl', 'M 90 80 L 710 80', { cls: 'shp-wl', marker: 'none' })) +
      [12, 14, 16, 18, 20].map(function (v) { return k2.box('gx' + v, gP(v).x - 20, G_Y0 + 6, v + ' kn', { w: 40, cls: 'shp-ax shp-c' }); }).join('') +
      k2.box('gay', 10, 60, 'Fuel<br>t / day', { w: 56, cls: 'shp-ax shp-c' }) +
      k2.box('gd', gP(F_V0).x - 8, gP(F_V0).y - 8, '', { w: 16, h: 16, cls: 'shp-dot amber shp-on' }) +
      k2.box('gc', 520, 60, '', { w: 260, cls: 'card amber shp-card' }) +
      k2.box('gr', 520, 250, 'Cube rule: (' + F_V1 + ' ÷ ' + F_V0 + ')³ × ' + F_D0 + ' t ≈ <b>' + num(fDay(F_V1)) + ' t</b>', { w: 260, cls: 'shp-tag amber' }) +
      /* voyage bars */
      k2.box('vh', 20, 30, 'One voyage of ' + num(F_NM) + ' nautical miles', { w: 760, cls: 'shp-cap' }) +
      k2.box('vdl', 20, 64, 'Days at sea', { w: 360, cls: 'shp-cap' }) +
      k2.box('vfl', 420, 64, 'Fuel burned (t)', { w: 360, cls: 'shp-cap' }) +
      [F_V0, F_V1].map(function (v, k) {
        return k2.box('vl' + k, 20, 96 + k * 50, v + ' kn', { w: 50, h: 36, cls: 'shp-blab' }) +
          k2.box('vd' + k, 80, 96 + k * 50, '<span>' + Math.round(fDays(v) * 10) / 10 + ' days</span>', { w: Math.round(fDays(v) * 11), h: 36, cls: 'shp-bar blue' }) +
          k2.box('vf' + k, 420, 96 + k * 50, '<span>' + num(fVoy(v)) + ' t</span>', { w: Math.round(fVoy(v) * V_PX), h: 36, cls: 'shp-bar amber' });
      }).join('') +
      k2.box('vsave', 20, 214, 'Slowing down saves <b>' + num(fVoy(F_V0) - fVoy(F_V1)) + ' t</b> of fuel (' + Math.round(100 * (1 - fVoy(F_V1) / fVoy(F_V0))) + '%) for ' + Math.round(fDays(F_V1) - fDays(F_V0)) + ' more days at sea', { w: 760, cls: 'shp-tag green' }) +
      k2.box('vco2', 20, 266, 'CO₂ = fuel × ' + F_EF + ': ' + num(fCo2(F_V0)) + ' t at ' + F_V0 + ' kn → <b>' + num(fCo2(F_V1)) + ' t</b> at ' + F_V1 + ' kn', { w: 760, cls: 'shp-tag purple' }) +
      /* rules timeline */
      R_YR.map(function (r, k) { return k2.box('r' + k, 40 + k * 150, 50, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 120, h: 56, cls: 'shp-node ' + ['gray', 'blue', 'purple', 'green', 'purple'][k] }); }).join('') +
      k2.box('sox', 40, 140, hd('IMO 2020 sulphur limit') + li('Fuel may hold at most <b>0.50%</b> sulphur (0.10% in emission control areas).') + li('Ships switched to low-sulphur fuel or fitted exhaust scrubbers.'), { w: 720, cls: 'card gray shp-card' }) +
      CII.map(function (c, k) { return k2.box('ci' + k, 120 + k * 112, 150, c, { w: 104, h: 50, cls: 'shp3-cii shp3-c' + k }); }).join('') +
      k2.box('cim', 120 + 2 * 112 + 40, 206, '▲', { w: 24, cls: 'shp3-mark' }) +
      k2.box('cin', 40, 250, li('Each ship gets a yearly rating from its carbon intensity (CO₂ per cargo capacity and distance). A ship rated <b>D</b> for three years in a row, or <b>E</b> once, must file a corrective plan.'), { w: 720, cls: 'shp-card' }) +
      k2.box('eh', 40, 128, 'Share of shipping CO₂ that needs EU allowances', { w: 720, cls: 'shp-cap' }) +
      [[40, '2024 emissions'], [70, '2025 emissions'], [100, '2026 onwards']].map(function (e, k) {
        return k2.box('el' + k, 40, 158 + k * 40, e[1], { w: 140, h: 30, cls: 'shp-blab' }) +
          k2.box('e' + k, 190, 158 + k * 40, '<span>' + e[0] + '%</span>', { w: e[0] * 5.4, h: 30, cls: 'shp-bar purple' });
      }).join('') +
      k2.box('escope', 40, 286, li('Scope: <b>100%</b> of emissions on voyages between EU ports and at berth in the EU; <b>50%</b> on voyages into or out of the EU.'), { w: 720, cls: 'shp-card' }) +
      k2.box('ets', 40, 140, hd('EU ETS cost, Shanghai → Rotterdam (50% scope, 2026)') +
        fld(F_V0 + ' knots', num(fCo2(F_V0)) + ' t CO₂ × 50% × ' + eur(F_EUA) + ' = ' + eur(fEts(F_V0))) +
        fld(F_V1 + ' knots', num(fCo2(F_V1)) + ' t CO₂ × 50% × ' + eur(F_EUA) + ' = ' + eur(fEts(F_V1))) +
        li('Allowance price ' + eur(F_EUA) + ' per tonne is an example; the market price moves.'), { w: 720, cls: 'card purple shp-card' }) +
      k2.box('feu', 40, 300, li('<b>FuelEU Maritime</b> (from 2025) adds a limit on the greenhouse-gas intensity of the energy a ship uses, tightening step by step.'), { w: 720, cls: 'shp-card' }) +
      /* trade-off */
      k2.box('tl', 20, 40, hd('The catch: a weekly loop') + fld('Sea days at ' + F_V0 + ' kn', F_SEA) + fld('Sea days at ' + F_V1 + ' kn', F_SEA * F_V0 / F_V1) + fld('Port days', F_PORT) +
        fld('Round trip', F_LOOP0 + ' → ' + F_LOOP1 + ' days') + fld('Ships for weekly service', (F_LOOP0 / 7) + ' → ' + (F_LOOP1 / 7)), { w: 380, cls: 'card blue shp-card' }) +
      k2.box('tr', 420, 40, hd('So the decision weighs') + li('Fuel and carbon cost saved', 'ok') + li('Capital and crew for one more ship', 'bad') + li('Cargo arrives later: inventory cost for shippers', 'bad'), { w: 360, cls: 'card gray shp-card' }) +
      k2.moral('Speed is the biggest carbon lever, and it costs time and ships'),
    steps: [
      { line: N2.at('h', 'cube'), say: 'A ship\'s fuel use per day rises roughly with the <b>cube</b> of its speed. This ship burns about <b>' + F_D0 + ' t a day</b> at ' + F_V0 + ' knots.', run: function (a) {
        k2.paint(a, gAll); k2.wires(a, 'gax gcv'); gDot(a, F_V0); gCard(a, F_V0);
      }, wait: 4000 },
      { line: N2.at('slow'), say: 'Slow to ' + F_V1 + ' knots, only 17% slower, and daily fuel falls to about <b>' + num(fDay(F_V1)) + ' t</b>. This is <b>slow steaming</b>.', run: function (a) {
        k2.paint(a, gAll + ' gr'); k2.wires(a, 'gax gcv'); gDot(a, F_V1); gCard(a, F_V1);
      }, wait: 4000 },
      { line: N2.at('voy'), say: 'Over a ' + num(F_NM) + '-mile voyage the ship needs more days, but burns <b>' + num(fVoy(F_V0) - fVoy(F_V1)) + ' t less</b> fuel in total.', run: function (a) {
        k2.paint(a, vBars + ' vsave'); k2.wires(a, '');
      }, wait: 4200 },
      { line: N2.at('co2'), say: 'Every tonne of heavy fuel oil burned makes about <b>' + F_EF + ' t of CO₂</b>. So fuel saved is carbon saved.', run: function (a) {
        k2.paint(a, vBars + ' vsave vco2'); k2.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('h2', 'sox'), say: 'Rules now push in the same direction. Since <b>2020</b>, the IMO limits sulphur in ship fuel to <b>0.50%</b> worldwide.', run: function (a) {
        k2.paint(a, rLine + ' sox'); k2.wires(a, 'rl'); rOn(a, 0);
      }, wait: 4000 },
      { line: N2.at('cii'), say: 'Since <b>2023</b>, every large ship gets a yearly <b>CII rating</b> from A to E. A poor rating forces a plan to improve.', run: function (a) {
        k2.paint(a, rLine + ' ' + ciiAll); k2.wires(a, 'rl'); rOn(a, 1);
        a.move(k2.id('cim'), 120 + 2 * 112 + 40, 206); a.later(700, function () { a.move(k2.id('cim'), 120 + 3 * 112 + 40, 206); });
      }, wait: 4400 },
      { line: N2.at('ets'), say: 'Since <b>2024</b>, the <b>EU emissions trading system</b> covers big ships: owners buy allowances for CO₂, phased in to 100% from 2026.', run: function (a) {
        k2.paint(a, rLine + ' ' + etsAll); k2.wires(a, 'rl'); rOn(a, 2);
      }, wait: 4400 },
      { line: N2.at('feu'), say: 'For our voyage to Rotterdam, slowing down cuts the carbon bill from <b>' + eur(fEts(F_V0)) + '</b> to <b>' + eur(fEts(F_V1)) + '</b>. FuelEU adds pressure from 2025.', run: function (a) {
        k2.paint(a, rLine + ' ets feu'); k2.wires(a, 'rl'); rOn(a, 4);
      }, wait: 4600 },
      { line: N2.at('h3', 'trade'), say: 'The catch: a slower loop takes <b>' + F_LOOP1 + ' days</b> instead of ' + F_LOOP0 + ', so a weekly service needs <b>' + (F_LOOP1 / 7) + ' ships</b> instead of ' + (F_LOOP0 / 7) + '.', run: function (a) {
        k2.paint(a, 'tl tr moral'); k2.wires(a, '');
      }, wait: 4600 }
    ]
  });

  /* ======================= 3. Disruptions, cyber risk and AI ======================= */
  var N3 = notes('sp-disruption-ai', [
    ['h', '# A chokepoint closes'],
    ['suez', 'Asia–Europe loops normally pass the Suez Canal'],
    ['cape', 'Since late 2023, many sail round the Cape of Good Hope'],
    ['math', 'Example loop: 56 → 70 days, so 8 → 10 ships for weekly service'],
    ['b1', ''],
    ['h2', '# Knock-on effects'],
    ['rel', 'Schedule reliability: share of ships within 1 day of schedule'],
    ['bunch', 'Late ships arrive in bunches; berths and yards overflow'],
    ['cyber', 'Cyber attack: the TOS stops, so cranes and gates stop'],
    ['b2', ''],
    ['h3', '# Where AI helps'],
    ['eta', 'Predict arrival times from AIS positions, weather and port data'],
    ['more', 'Berth plans, yard stacking, gate OCR, crane maintenance'],
    ['human', 'People still decide; every plan needs a manual fallback']
  ]);
  var X_L0 = 56, X_L1 = 70, X_S0 = X_L0 / 7, X_S1 = X_L1 / 7;
  var X_DEV = [-6, 3, 30, 12, 50, -2, 8, 70, 20, 4];
  var X_OK = X_DEV.filter(function (h) { return Math.abs(h) <= 24; }).length, X_REL = Math.round(100 * X_OK / X_DEV.length);
  var X_ESCH = [20, 8, 30, 14, 18], X_EAI = [5, 3, 8, 4, 5];
  var mae = function (r) { return sum(r) / r.length; };
  if (X_S0 !== 8 || X_S1 !== 10 || X_OK !== 7 || X_REL !== 70 || mae(X_ESCH) !== 18 || mae(X_EAI) !== 5) throw new Error('sp-disruption-ai: data drifted');
  var k3 = kit('x');
  var X_SUEZ = [[640, 150], [520, 128], [420, 112], [330, 104], [220, 92], [120, 84]];
  var X_CAPE = [[640, 160], [560, 250], [460, 360], [350, 396], [250, 350], [190, 230], [120, 96]];
  var xShip = function (a, pts) {
    var go = function (k) { a.move(k3.id('ship'), pts[k][0] - 13, pts[k][1] - 13); };
    go(0); for (var k = 1; k < pts.length; k++) (function (k) { a.later(420 * k, function () { go(k); }); })(k);
  };
  var xMap = 'asia eur afr suezl capel mcard';
  var xMc = function (a, h, rows) { a.text(k3.id('mcard'), hd(h) + rows.map(function (r) { return li(r); }).join('')); };
  var R_X0 = 120, R_PX = 6;
  var rx = function (h) { return Math.round(R_X0 + (h + 24) * R_PX); };
  var relAll = 'rwin rax0 rax1 rax2 rax3 rlab ' + X_DEV.map(function (h, k) { return 'rd' + k; }).join(' ');
  var B_PLAN = [0, 1, 2, 3, 4], B_ACT = [[176, 170], [470, 150], [500, 196], [530, 242], [696, 170]];
  var bx = function (p) { return 150 + p * 130; };
  var bunAll = 'bp bpl bal ' + B_PLAN.map(function (p, k) { return 'bq' + k + ' ba' + k; }).join(' ');
  var cyAll = 'cy0 cy1 cy2 cy3 cyc';
  var AI = [['Berth planning', 'suggests berth windows from predicted arrivals'], ['Yard stacking', 'puts boxes where the next move is cheap'], ['Gate OCR', 'reads box and truck numbers from cameras'], ['Crane maintenance', 'spots wear in sensor data before a breakdown']];
  var aiAll = AI.map(function (x, k) { return 'ai' + k; }).join(' ') + ' aih';
  S.push({
    level: 'adv', id: 'sp-disruption-ai', title: 'Disruptions, Cyber Risk and AI', pillar: 'Risk', file: 'disruption-ai.md',
    tag: 'Ports live with <b>disruption</b>: plan for it, protect the systems, and let <b>data</b> sharpen the plan.',
    code: N3.code,
    html: svg(k3.wire('suez', 'M ' + X_SUEZ.map(function (p) { return p.join(' '); }).join(' L '), { cls: 'shp-wb shp-thick' }) +
        k3.wire('cape', 'M ' + X_CAPE.map(function (p) { return p.join(' '); }).join(' L '), { cls: 'shp-wa shp-thick' })) +
      k3.box('asia', 650, 120, '<b>Asia</b>', { w: 120, h: 60, cls: 'shp-zone green' }) +
      k3.box('eur', 30, 50, '<b>North Europe</b>', { w: 130, h: 60, cls: 'shp-zone blue' }) +
      k3.box('afr', 240, 150, '<b>Africa</b>', { w: 190, h: 200, cls: 'shp-land shp3-afr' }) +
      k3.box('suezl', 300, 74, 'Suez Canal', { w: 100, cls: 'shp-tag blue' }) +
      k3.box('capel', 300, 404, 'Cape of Good Hope', { w: 150, cls: 'shp-tag amber' }) +
      k3.box('ship', 627, 137, '🚢', { w: 26, h: 26, cls: 'shp-dot blue' }) +
      k3.box('mcard', 500, 220, '', { w: 280, cls: 'card gray shp-card' }) +
      /* reliability */
      k3.box('rlab', 20, 30, 'Ten arrivals at Rotterdam · hours early (−) or late (+) against schedule', { w: 760, cls: 'shp-cap' }) +
      k3.box('rwin', rx(-24), 70, '<span>within 1 day</span>', { w: rx(24) - rx(-24), h: 240, cls: 'shp3-win' }) +
      [-24, 0, 24, 72].map(function (h, k) { return k3.box('rax' + k, rx(h) - 30, 318, (h > 0 ? '+' : '') + h + ' h', { w: 60, cls: 'shp-ax shp-c' }); }).join('') +
      X_DEV.map(function (h, k) { return k3.box('rd' + k, rx(h) - 9, 80 + k * 22, '', { w: 18, h: 18, cls: 'shp-dot ' + (Math.abs(h) <= 24 ? 'green' : 'red') }); }).join('') +
      k3.box('rres', 140, 350, 'Schedule reliability = ' + X_OK + ' of ' + X_DEV.length + ' = <b>' + X_REL + '%</b>', { w: 520, cls: 'shp-tag amber' }) +
      /* bunching */
      k3.box('bpl', 20, 70, 'Planned', { w: 110, h: 40, cls: 'shp-blab' }) +
      k3.box('bal', 20, 170, 'Actual', { w: 110, h: 40, cls: 'shp-blab' }) +
      k3.box('bp', 140, 40, 'Ship arrivals at Minato Container Terminal, Monday to Friday', { w: 640, cls: 'shp-cap' }) +
      B_PLAN.map(function (p, k) { return k3.box('bq' + k, bx(p), 70, 'Ship ' + (k + 1), { w: 90, h: 40, cls: 'shp-tok blue' }); }).join('') +
      B_PLAN.map(function (p, k) { return k3.box('ba' + k, bx(p), 170, 'Ship ' + (k + 1), { w: 90, h: 40, cls: 'shp-tok ' + (k > 0 && k < 4 ? 'red' : 'green') }); }).join('') +
      k3.box('bn', 40, 300, li('Three ships arrive within a day. Two berths cannot take them all: ships wait at anchor, export boxes pile up in the yard, and trucks queue.'), { w: 720, cls: 'shp-card' }) +
      /* cyber */
      k3.box('cy0', 300, 60, '<b>TOS</b><small>offline: ransomware</small>', { w: 200, h: 70, cls: 'shp-node red' }) +
      k3.box('cy1', 60, 190, '<b>Cranes</b><small>no work orders</small>', { w: 180, h: 60, cls: 'shp-node gray shp3-down' }) +
      k3.box('cy2', 310, 190, '<b>Gate</b><small>cannot check release</small>', { w: 180, h: 60, cls: 'shp-node gray shp3-down' }) +
      k3.box('cy3', 560, 190, '<b>Yard</b><small>box positions unknown</small>', { w: 180, h: 60, cls: 'shp-node gray shp3-down' }) +
      k3.box('cyc', 40, 280, hd('Prepare before it happens') + li('Offline backups that the attacker cannot reach; a tested restore time') + li('Separate the operations network from office IT') + li('A manual fallback: printed lists, radio, a drill twice a year'), { w: 720, cls: 'card red shp-card' }) +
      /* ETA */
      k3.box('ein', 20, 40, hd('Inputs') + li('<b>AIS</b>: ship position and speed, every few minutes') + li('Weather and sea state') + li('Port data: berth queue, past calls'), { w: 300, cls: 'card blue shp-card' }) +
      k3.box('emod', 350, 90, '<b>ETA model</b><small>trained on past voyages</small>', { w: 140, h: 70, cls: 'shp-node purple shp-on' }) +
      k3.box('eh', 520, 40, 'Average error on 5 ships (hours)', { w: 260, cls: 'shp-cap' }) +
      k3.box('el0', 520, 70, 'Schedule ETA', { w: 260, cls: 'shp-cap' }) +
      k3.box('eb0', 520, 92, '<span>' + mae(X_ESCH) + ' h</span>', { w: mae(X_ESCH) * 13, h: 30, cls: 'shp-bar red' }) +
      k3.box('el1', 520, 132, 'Model ETA', { w: 260, cls: 'shp-cap' }) +
      k3.box('eb1', 520, 154, '<span>' + mae(X_EAI) + ' h</span>', { w: mae(X_EAI) * 13, h: 30, cls: 'shp-bar green' }) +
      k3.box('enote', 20, 290, li('Errors per ship: schedule ' + X_ESCH.join(', ') + ' h; model ' + X_EAI.join(', ') + ' h. A better ETA lets the terminal plan berths, cranes and gangs a day earlier.'), { w: 760, cls: 'shp-card' }) +
      /* more AI */
      k3.box('aih', 20, 30, 'Other AI uses in a terminal', { w: 760, cls: 'shp-cap' }) +
      AI.map(function (x, k) { return k3.box('ai' + k, 20 + (k % 2) * 390, 64 + Math.floor(k / 2) * 92, '<b>' + x[0] + '</b><small>' + x[1] + '</small>', { w: 370, h: 76, cls: 'shp-node purple' }); }).join('') +
      k3.box('hum', 120, 266, 'A planner approves every plan · the manual fallback stays tested', { w: 560, cls: 'shp-tag green' }) +
      k3.moral('Plan for disruption, test the fallback, then let data sharpen it'),
    steps: [
      { line: N3.at('h', 'suez'), say: 'An Asia–Europe loop normally passes the <b>Suez Canal</b>, the short way between Asia and Europe.', run: function (a) {
        k3.paint(a, xMap + ' ship'); k3.wires(a, 'suez'); xShip(a, X_SUEZ);
        xMc(a, 'Normal loop', ['Round trip: <b>' + X_L0 + ' days</b>', 'Weekly service: ' + X_L0 + ' ÷ 7 = <b>' + X_S0 + ' ships</b>']);
      }, wait: 4000 },
      { line: N3.at('cape'), say: 'Attacks on ships near the Red Sea since late 2023 made many lines sail round the <b>Cape of Good Hope</b> instead: a much longer way.', run: function (a) {
        k3.paint(a, xMap + ' ship'); k3.wires(a, 'suez cape'); xShip(a, X_CAPE);
        xMc(a, 'Diverted loop', ['Thousands of extra miles each way', 'More fuel, more days, same weekly promise']);
      }, wait: 4400 },
      { line: N3.at('math'), say: 'In this example the loop grows from ' + X_L0 + ' to <b>' + X_L1 + ' days</b>. Keeping a weekly sailing needs <b>' + X_S1 + ' ships</b> instead of ' + X_S0 + '.', run: function (a) {
        k3.paint(a, xMap + ' ship'); k3.wires(a, 'cape'); a.move(k3.id('ship'), X_CAPE[6][0] - 13, X_CAPE[6][1] - 13);
        xMc(a, 'Loop math', [X_L1 + ' ÷ 7 = <b>' + X_S1 + ' ships</b>', (X_S1 - X_S0) + ' extra ships per loop', 'Capacity is soaked up, so rates rise']);
      }, wait: 4400 },
      { line: N3.at('h2', 'rel'), say: '<b>Schedule reliability</b> counts ships within a day of schedule. Here only ' + X_OK + ' of ' + X_DEV.length + ' made it: <b>' + X_REL + '%</b>.', run: function (a) {
        k3.paint(a, relAll + ' rres'); k3.wires(a, '');
      }, wait: 4400 },
      { line: N3.at('bunch'), say: 'Late ships do not arrive late one by one; they <b>bunch</b>. Three arrive together and the terminal runs out of berths and yard space.', run: function (a) {
        k3.paint(a, bunAll + ' bn'); k3.wires(a, '');
        B_PLAN.forEach(function (p, k) { a.move(k3.id('ba' + k), bx(p), 170); });
        a.later(500, function () { B_ACT.forEach(function (p, k) { a.move(k3.id('ba' + k), p[0], p[1]); }); });
      }, wait: 4400 },
      { line: N3.at('cyber'), say: 'A <b>cyber attack</b> on the TOS stops everything that depends on it: cranes, the gate and the yard. Ports have been shut for days this way.', run: function (a) {
        k3.paint(a, cyAll); k3.wires(a, '');
      }, wait: 4600 },
      { line: N3.at('h3', 'eta'), say: 'Now the upside. An <b>ETA model</b> reads AIS positions, weather and port data. Its average error here is <b>' + mae(X_EAI) + ' h</b>, against ' + mae(X_ESCH) + ' h for the schedule.', run: function (a) {
        k3.paint(a, 'ein emod eh el0 eb0 el1 eb1 enote'); k3.wires(a, '');
        a.send(k3.id('ein'), k3.id('emod'), 'AIS');
      }, wait: 4600 },
      { line: N3.at('more'), say: 'AI also helps plan <b>berths</b>, choose <b>yard</b> slots, read numbers at the <b>gate</b>, and predict <b>crane</b> breakdowns.', run: function (a) {
        k3.paint(a, aiAll); k3.wires(a, '');
      }, wait: 4200 },
      { line: N3.at('human'), say: 'But a model can be wrong, and systems can fail. A <b>planner decides</b>, and the manual fallback stays tested.', run: function (a) {
        k3.paint(a, aiAll + ' hum moral'); k3.wires(a, '');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sp-docs-customs': {
      facts: [
        ['Bill of lading', 'Receipt for the goods, evidence of the contract of carriage and, as an original negotiable B/L, a document of title.'],
        ['Sea waybill', 'A non-negotiable transport document: the named consignee collects without presenting an original.'],
        ['Incoterms 2020', 'ICC rules that say who pays which costs and where risk passes between seller and buyer.'],
        ['FOB, CFR, CIF', 'Rules for sea and inland waterway transport where risk passes on board at the load port.'],
        ['HS code', 'Harmonized System product code: 6 digits shared worldwide, extended by each country.'],
        ['CIF valuation', 'Many countries, including Japan, set the customs value of imports on a CIF basis.']
      ],
      pitfalls: [
        'Thinking CIF moves risk to the destination: under CIF, risk passes on board at the load port.',
        'Using FOB or CIF for containers handed over at an inland depot; ICC suggests FCA or CIP for containers.',
        'Losing an original B/L: without it, the line will not release the cargo except against a bank guarantee.'
      ],
      uses: [
        'Reading a sales contract to see who must insure the goods.',
        'Estimating the landed cost of an import before signing.',
        'Explaining to a buyer why the line will not release a box yet.'
      ],
      interview: [
        { q: 'Under CIF Tokyo, the ship sinks halfway. Who bears the loss of the goods?', a: 'The buyer, because risk passed when the goods were on board in the load port. The seller had to buy insurance, so the buyer claims on that policy.' },
        { q: 'Why does the customs value include freight and insurance in Japan?', a: 'Japan values imports on a CIF basis, so duty is charged on the goods plus freight and insurance to the port of import.' }
      ]
    },
    'sp-decarb': {
      facts: [
        ['Slow steaming', 'Sailing below design speed to save fuel; fuel per day falls roughly with the cube of speed.'],
        ['IMO 2020', 'Global limit of 0.50% sulphur in ship fuel from 1 January 2020 (0.10% in emission control areas).'],
        ['CII', 'Carbon Intensity Indicator: yearly A–E rating of a ship\'s operational carbon intensity, from 2023.'],
        ['EU ETS for shipping', 'From 2024 owners surrender allowances for CO₂; 40% of 2024 emissions, 70% of 2025, 100% from 2026.'],
        ['FuelEU Maritime', 'EU rule from 2025 that limits the greenhouse-gas intensity of the energy used on board.']
      ],
      pitfalls: [
        'Assuming the cube rule is exact: real curves depend on hull, weather and load; use it for direction and rough size.',
        'Counting only fuel savings: slower loops need more ships and delay cargo.',
        'Treating 50% ETS scope as half the cost forever: phase-in and scope rules change the bill year by year.'
      ],
      uses: [
        'Estimating the carbon surcharge a line adds to Europe-bound freight.',
        'Comparing speed options for a new service.',
        'Explaining a ship\'s CII rating to a charterer.'
      ],
      interview: [
        { q: 'If a ship slows from 20 to 16 knots, roughly how does its daily fuel change?', a: 'By the cube rule, (16 ÷ 20)³ = 0.512, so about half. Per voyage it saves less, about (0.8)² = 64% of the fuel, because the voyage takes longer.' },
        { q: 'Why does slow steaming need more ships on a loop?', a: 'Each round trip takes longer, and a weekly service needs round-trip days ÷ 7 ships.' }
      ]
    },
    'sp-disruption-ai': {
      facts: [
        ['Chokepoint', 'A narrow passage many routes depend on, such as the Suez Canal, the Panama Canal or the Strait of Malacca.'],
        ['Schedule reliability', 'Share of ship arrivals within a set window, often one day, of the published schedule.'],
        ['AIS', 'Automatic Identification System: ships broadcast their identity, position, course and speed.'],
        ['NotPetya, 2017', 'A malware attack that disrupted Maersk\'s systems worldwide and its terminals for days.'],
        ['Nagoya, July 2023', 'A ransomware attack stopped the container terminal system at the Port of Nagoya for about two days.']
      ],
      pitfalls: [
        'Planning for the average week only: bunching after a disruption is when the terminal really runs out of space.',
        'Keeping backups on the same network as the TOS, where ransomware can reach them.',
        'Trusting a model\'s ETA without a check: models trained on normal years fail in unusual ones.'
      ],
      uses: [
        'Building a disruption playbook for a terminal.',
        'Explaining to a client why a weekly service needs extra ships.',
        'Writing the business case for an ETA prediction project.'
      ],
      interview: [
        { q: 'A loop grows from 63 to 77 days. How many ships for a weekly service?', a: '77 ÷ 7 = 11 ships, two more than the 9 needed for 63 days.' },
        { q: 'How would you judge an ETA prediction model?', a: 'Compare its average error (for example, mean absolute error in hours) with the schedule\'s on the same past voyages, and check it in unusual periods too, not only normal weeks.' }
      ]
    }
  });
})();
