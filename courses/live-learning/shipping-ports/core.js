/* Shipping & Ports track: Foundations lessons (level 'core'): container, bulk and tanker ships and how each earns;
 * the TEU, liner loops and alliances; how ports and terminals make money.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples; prices are example prices.
 * CSS: core.css (every class and id starts with shp). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var usd = function (n) { return '$' + num(n); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="shp-li' + (c ? ' shp-' + c : '') + '">' + h + '</div>'; };
  /* notes panel: rows are [key, text]; at('key', ...) -> 0-indexed line numbers, found by fixed key */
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
  /* one lesson's stage kit: every id is shp1-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'shp1-' + key + '-' + k; };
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
  /* a simple side view of a ship: kind 'box' (container), 'bulk' or 'tank' */
  /* a closed ellipse as two half arcs (one arc with equal end points is ambiguous) */
  var oval = function (c, rx, ry) {
    return 'M ' + (c.x + rx) + ' ' + c.y + ' A ' + rx + ' ' + ry + ' 0 0 1 ' + (c.x - rx) + ' ' + c.y + ' A ' + rx + ' ' + ry + ' 0 0 1 ' + (c.x + rx) + ' ' + c.y;
  };
  var shipSvg = function (kind) {
    var s = '<svg class="shp-svg" viewBox="0 0 200 70" aria-hidden="true">';
    s += '<path class="sea" d="M0 66 Q12 62 25 66 T50 66 T75 66 T100 66 T125 66 T150 66 T175 66 T200 66"/>';
    s += '<path class="hull" d="M4 40 L196 40 L182 62 L16 62 Z"/>';
    s += '<rect class="deck" x="164" y="18" width="20" height="22" rx="2"/><rect class="deck" x="170" y="10" width="8" height="8"/>';
    if (kind === 'box') {
      for (var c = 0; c < 9; c++) for (var r = 0; r < 3; r++) s += '<rect class="bx b' + ((c * 3 + r * 2) % 5) + '" x="' + (14 + c * 16.5) + '" y="' + (31 - r * 8) + '" width="16" height="8"/>';
    } else if (kind === 'bulk') {
      for (var h = 0; h < 5; h++) s += '<rect class="deck" x="' + (16 + h * 29) + '" y="33" width="24" height="7" rx="2"/>';
      for (var q = 0; q < 4; q++) s += '<path class="pipe" d="M' + (43 + q * 29) + ' 40 L' + (43 + q * 29) + ' 16 L' + (56 + q * 29) + ' 24"/>';
    } else {
      s += '<path class="pipe" d="M14 36 L160 36"/><path class="pipe" d="M80 36 L80 28 L96 28 L96 36"/>';
      for (var t = 0; t < 6; t++) s += '<circle class="pipe" cx="' + (22 + t * 24) + '" cy="36" r="2.5"/>';
    }
    return s + '</svg>';
  };
  var S = [];

  /* ======================= 1. Container, bulk and tanker ships ======================= */
  var N1 = notes('sp-ship-types', [
    ['h', '# Three ways to carry cargo by sea'],
    ['box', 'Container ship: finished goods in steel boxes'],
    ['bulk', 'Dry bulk carrier: loose cargo poured into holds'],
    ['tank', 'Tanker: liquids pumped into tanks'],
    ['b1', ''],
    ['h2', '# Two business models'],
    ['liner', 'Liner: fixed route and timetable, many shippers per ship'],
    ['tramp', 'Tramp: goes where the cargo is, often one cargo per voyage'],
    ['b2', ''],
    ['h3', '# How they are paid'],
    ['pay1', 'Liner: freight per container (per TEU)'],
    ['pay2', 'Tramp: freight per tonne, or charter hire per day'],
    ['b3', ''],
    ['h4', '# One tramp voyage (MV Aozora, coal)'],
    ['rev', 'Revenue = tonnes × freight rate'],
    ['cost', 'Minus fuel, port costs and the ship\'s daily cost'],
    ['res', 'What is left is the voyage result']
  ]);
  /* MV Aozora (fictional bulk carrier), one coal voyage, example prices in USD */
  var V_T = 70000, V_RATE = 18, V_REV = V_T * V_RATE;
  var V_DAYS = 25, V_DAY = 14000;
  var V_COST = [['Fuel', 420000, 'amber'], ['Port costs', 160000, 'purple'], ['Ship cost', V_DAYS * V_DAY, 'red']];
  var V_CT = sum(V_COST.map(function (r) { return r[1]; })), V_RES = V_REV - V_CT;
  if (V_REV !== 1260000 || V_CT !== 930000 || V_RES !== 330000) throw new Error('sp-ship-types: data drifted');
  var V_PX = 1 / 5000, V_BASE = 350, V_COLX = [40, 150, 260, 370, 480], V_CW = 90;
  var k1 = kit('t');
  var SHIPS = [
    ['box', 'Container ship', 'blue', 'Finished goods in standard boxes, loaded by crane.', ['TVs', 'clothes', 'car parts', 'frozen food']],
    ['bulk', 'Dry bulk carrier', 'amber', 'Loose cargo poured or grabbed into big holds.', ['iron ore', 'coal', 'grain', 'cement']],
    ['tank', 'Tanker', 'red', 'Liquids pumped through pipes into tanks.', ['crude oil', 'petrol', 'chemicals', 'LNG (gas carrier)']]
  ];
  /* waterfall columns: revenue, then each cost hanging down, then the result */
  var vTop = V_BASE - V_REV * V_PX, vCols = [], vY = vTop;
  vCols.push(['Revenue', vTop, V_REV * V_PX, 'blue', V_REV]);
  V_COST.forEach(function (r) { vCols.push([r[0], vY, r[1] * V_PX, r[2], r[1]]); vY += r[1] * V_PX; });
  vCols.push(['Result', vY, V_BASE - vY, 'green', V_RES]);
  if (Math.round(V_BASE - vY) !== 66) throw new Error('sp-ship-types: chart drifted');
  /* liner loop: 4 ports on an ellipse */
  var L_C = { x: 205, y: 165 }, L_RX = 105, L_RY = 58;
  var L_PORT = ['Port A', 'Port B', 'Port C', 'Port D'];
  var lPt = function (k) { var t = (-90 + 90 * k) * Math.PI / 180; return { x: Math.round(L_C.x + L_RX * Math.cos(t)), y: Math.round(L_C.y + L_RY * Math.sin(t)) }; };
  var L_COL = 'liner lport0 lport1 lport2 lport3 lship ltime';
  var T_COL = 'tramp tload tdis tship tnote';
  S.push({
    level: 'core', id: 'sp-ship-types', title: 'Container, Bulk and Tanker Ships', pillar: 'Business', file: 'ship-types.md',
    tag: 'The <b>cargo</b> decides the ship, and the ship decides how the owner is <b>paid</b>.',
    code: N1.code,
    html: svg(k1.wire('loop', oval(L_C, L_RX, L_RY), { cls: 'shp-wb', marker: 'none' }) +
        k1.wire('tw', 'M 480 150 L 700 150', { cls: 'shp-wa' })) +
      SHIPS.map(function (s, k) {
        return k1.box('s' + k, 20 + k * 260, 36, hd(s[1]) + shipSvg(s[0]) + li(s[3]) +
          '<div class="shp1-cargo">' + s[4].map(function (c) { return '<span class="chip ' + s[2] + '">' + c + '</span>'; }).join('') + '</div>', { w: 240, cls: 'card ' + s[2] + ' shp-card shp1-ship' });
      }).join('') +
      k1.box('liner', 20, 36, '<b>Liner</b><small>same ports, same order, every week</small>', { w: 370, h: 236, cls: 'shp-zone blue' }) +
      L_PORT.map(function (p, k) { var q = lPt(k); var lx = [q.x + 18, q.x + 16, q.x - 32, q.x - 80][k], ly = [q.y - 12, q.y - 12, q.y + 16, q.y - 12][k]; return k1.box('lport' + k, lx, ly, p, { w: 64, cls: 'shp1-port' }); }).join('') +
      k1.box('lship', L_C.x - 13, L_C.y - L_RY - 13, '🚢', { w: 26, h: 26, cls: 'shp-dot blue', style: 'font-size:14px' }) +
      k1.box('ltime', L_C.x - 90, L_C.y - 12, 'departs Port A every Monday', { w: 180, cls: 'shp-cap shp-c' }) +
      k1.box('tramp', 410, 36, '<b>Tramp</b><small>goes where the next cargo is</small>', { w: 370, h: 236, cls: 'shp-zone amber' }) +
      k1.box('tload', 420, 136, 'Load port', { w: 80, cls: 'shp1-port' }) +
      k1.box('tdis', 680, 136, 'Discharge port', { w: 96, cls: 'shp1-port' }) +
      k1.box('tship', 600, 108, '🚢', { w: 26, h: 26, cls: 'shp-dot amber', style: 'font-size:14px' }) +
      k1.box('tnote', 430, 190, 'one charterer, one cargo, then find the next', { w: 330, cls: 'shp-cap shp-c' }) +
      k1.box('pay1', 20, 290, hd('Liner is paid per box') + li('Freight per container, e.g. <b>$1,500 per TEU</b> (example price).'), { w: 370, cls: 'card blue shp-card' }) +
      k1.box('pay2', 410, 290, hd('Tramp is paid per tonne or per day') + li('Freight e.g. <b>$' + V_RATE + ' per tonne</b>, or charter hire e.g. <b>' + usd(V_DAY) + ' per day</b>.'), { w: 370, cls: 'card amber shp-card' }) +
      vCols.map(function (c, k) {
        return k1.box('c' + k, V_COLX[k], c[1], '<span>' + usd(c[4]) + '</span>', { w: V_CW, h: Math.round(c[2]), cls: 'shp-seg ' + c[3] }) +
          k1.box('cl' + k, V_COLX[k] - 5, V_BASE + 6, c[0], { w: V_CW + 10, cls: 'shp-ax shp-c' });
      }).join('') +
      k1.box('vc', 580, 40, hd('MV Aozora · coal voyage') +
        '<div class="field"><i>Cargo</i><b>' + num(V_T) + ' t</b></div>' +
        '<div class="field"><i>Freight</i><b>$' + V_RATE + ' / t</b></div>' +
        '<div class="field"><i>Voyage</i><b>' + V_DAYS + ' days</b></div>' +
        '<div class="field"><i>Ship cost</i><b>' + usd(V_DAY) + ' / day</b></div>', { w: 200, cls: 'card amber shp-card' }) +
      k1.box('vr', 580, 296, 'Result <b>' + usd(V_RES) + '</b><br>' + Math.round(100 * V_RES / V_REV) + '% of revenue', { w: 200, cls: 'shp-tag green' }) +
      k1.moral('Box, bulk or tank: the cargo decides the business'),
    steps: [
      { line: N1.at('h', 'box'), say: 'A <b>container ship</b> carries finished goods packed in standard steel boxes, so any cargo fits the same cranes.', run: function (a) {
        k1.paint(a, 's0'); k1.wires(a, '');
      }, wait: 3400 },
      { line: N1.at('bulk'), say: 'A <b>dry bulk carrier</b> carries loose cargo such as iron ore, coal and grain, poured or grabbed into big holds.', run: function (a) {
        k1.paint(a, 's0 s1'); k1.wires(a, '');
      }, wait: 3400 },
      { line: N1.at('tank'), say: 'A <b>tanker</b> carries liquids pumped through pipes. Liquefied gas such as LNG goes in special <b>gas carriers</b>.', run: function (a) {
        k1.paint(a, 's0 s1 s2'); k1.wires(a, '');
      }, wait: 3600 },
      { line: N1.at('h2', 'liner'), say: 'Container ships run as <b>liners</b>: a published route and timetable, like a bus, with cargo from hundreds of shippers on one ship.', run: function (a) {
        k1.paint(a, L_COL); k1.wires(a, 'loop');
        var p = function (k) { var q = lPt(k % 4); a.move(k1.id('lship'), q.x - 13, q.y - 13); };
        p(0); a.later(700, function () { p(1); }); a.later(1500, function () { p(2); }); a.later(2300, function () { p(3); }); a.later(3100, function () { p(4); });
      }, wait: 4200 },
      { line: N1.at('tramp'), say: 'Most bulk carriers and tankers <b>tramp</b>: they are hired for one cargo or one period and go wherever that charterer needs.', run: function (a) {
        k1.paint(a, L_COL + ' ' + T_COL); k1.wires(a, 'loop tw');
        var q = lPt(0); a.move(k1.id('lship'), q.x - 13, q.y - 13);
        a.move(k1.id('tship'), 470, 108); a.later(300, function () { a.move(k1.id('tship'), 640, 108); });
      }, wait: 3800 },
      { line: N1.at('h3', 'pay1', 'pay2'), say: 'So they are paid differently: liners charge <b>per box</b>; tramp owners earn <b>per tonne</b> of cargo or a daily <b>charter hire</b>.', run: function (a) {
        k1.paint(a, L_COL + ' ' + T_COL + ' pay1 pay2'); k1.wires(a, 'loop tw');
        var q = lPt(0); a.move(k1.id('lship'), q.x - 13, q.y - 13); a.move(k1.id('tship'), 640, 108);
      }, wait: 4000 },
      { line: N1.at('h4', 'rev'), say: 'Follow one tramp voyage: <b>MV Aozora</b> carries ' + num(V_T) + ' t of coal at $' + V_RATE + ' a tonne, so revenue is <b>' + usd(V_REV) + '</b>.', run: function (a) {
        k1.paint(a, 'vc c0 cl0'); k1.wires(a, '');
      }, wait: 3600 },
      { line: N1.at('cost'), say: 'Take away fuel, port costs and the ship\'s own cost of <b>' + usd(V_DAY) + ' a day</b> for ' + V_DAYS + ' days.', run: function (a) {
        k1.paint(a, 'vc c0 cl0 c1 cl1 c2 cl2 c3 cl3'); k1.wires(a, '');
      }, wait: 3600 },
      { line: N1.at('res'), say: 'The voyage leaves <b>' + usd(V_RES) + '</b>. If freight rates fall or fuel rises, this result can turn negative fast.', run: function (a) {
        k1.paint(a, 'vc vr c0 cl0 c1 cl1 c2 cl2 c3 cl3 c4 cl4 moral'); k1.wires(a, '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The TEU, liner loops and alliances ======================= */
  var N2 = notes('sp-teu-loops', [
    ['h', '# The box'],
    ['teu', '20-foot container = 1 TEU (twenty-foot equivalent unit)'],
    ['feu', '40-foot container = 2 TEU (also called an FEU)'],
    ['b1', ''],
    ['h2', '# A liner loop'],
    ['loop', 'A loop calls the same ports in a fixed order (the port rotation)'],
    ['days', 'Round trip: 56 days at sea and in port'],
    ['ships', 'Weekly service: ships needed = 56 ÷ 7 = 8'],
    ['b2', ''],
    ['h3', '# Filling the ship'],
    ['cap', 'Capacity 14,000 TEU; booked this voyage 11,900 TEU'],
    ['util', 'Utilisation = booked ÷ capacity = 85%'],
    ['b3', ''],
    ['h4', '# Alliances and vessel sharing'],
    ['vsa', 'Several lines put ships into one loop and share the space'],
    ['why', 'Each line sells a weekly service without owning every ship']
  ]);
  var T_ROUND = 56, T_FREQ = 7, T_SHIPS = T_ROUND / T_FREQ;
  var T_CAP = 14000, T_BOOK = 11900, T_UTIL = Math.round(100 * T_BOOK / T_CAP);
  /* fictional lines sharing the loop: [name, ships, tone] */
  var T_LINE = [['Kumo Line', 3, 'blue'], ['Nami Line', 3, 'green'], ['Hoshi Line', 2, 'purple']];
  if (T_SHIPS !== 8 || T_UTIL !== 85 || sum(T_LINE.map(function (r) { return r[1]; })) !== T_SHIPS) throw new Error('sp-teu-loops: data drifted');
  var k2 = kit('u');
  var U_PORT = ['Shanghai', 'Ningbo', 'Singapore', 'Rotterdam', 'Hamburg'];
  var U_C = { x: 285, y: 205 }, U_RX = 220, U_RY = 122;
  var uPt = function (deg) { var t = deg * Math.PI / 180; return { x: Math.round(U_C.x + U_RX * Math.cos(t)), y: Math.round(U_C.y + U_RY * Math.sin(t)) }; };
  var U_PDEG = [-150, -90, -30, 60, 120];
  var U_DOTS = []; for (var d = 0; d < T_SHIPS; d++) U_DOTS.push('dot' + d);
  var U_LOOP = 'p0 p1 p2 p3 p4 pd0 pd1 pd2 pd3 pd4 ';
  var uOwner = function (k) { var acc = 0; for (var j = 0; j < T_LINE.length; j++) { acc += T_LINE[j][1]; if (k < acc) return j; } return -1; };
  /* place n dots evenly round the loop; colour by owner if `own` */
  var uDots = function (a, n, own) {
    for (var k = 0; k < T_SHIPS; k++) {
      var q = uPt(-150 + 45 * k);
      a.move(k2.id('dot' + k), q.x - 11, q.y - 11);
      k2.tone(a, 'dot' + k, own ? T_LINE[uOwner(k)][2] : 'blue');
    }
    return U_DOTS.slice(0, n).join(' ');
  };
  var U_BW = 560, U_PXT = U_BW / T_CAP;
  S.push({
    level: 'core', id: 'sp-teu-loops', title: 'The TEU, Liner Loops and Alliances', pillar: 'Liner shipping', file: 'teu-loops.md',
    tag: 'Container lines count in <b>TEU</b>, run ships on fixed <b>loops</b>, and share ships in <b>alliances</b>.',
    code: N2.code,
    html: svg(k2.wire('loop', oval(U_C, U_RX, U_RY), { cls: 'shp-wb', marker: 'none' })) +
      k2.box('b20', 60, 70, '20-foot<small>1 TEU</small>', { w: 150, h: 70, cls: 'shp1-box blue' }) +
      k2.box('b40', 60, 190, '40-foot<small>2 TEU · FEU</small>', { w: 300, h: 70, cls: 'shp1-box amber' }) +
      k2.box('b20a', 60, 280, '1 TEU', { w: 150, h: 34, cls: 'shp1-box blue' }) +
      k2.box('b20b', 210, 280, '1 TEU', { w: 150, h: 34, cls: 'shp1-box blue' }) +
      k2.box('dim', 430, 60, hd('Standard sizes (outside, rounded)') +
        '<div class="field"><i>20-foot</i><b>6.1 × 2.44 × 2.59 m</b></div>' +
        '<div class="field"><i>40-foot</i><b>12.2 × 2.44 × 2.59 m</b></div>' +
        '<div class="field"><i>40-foot high cube</i><b>2.90 m high</b></div>' +
        li('Ship sizes, port volumes and freight rates are all counted in <b>TEU</b>.'), { w: 350, cls: 'card blue shp-card' }) +
      U_PORT.map(function (p, k) { var t = U_PDEG[k] * Math.PI / 180, x = U_C.x + (U_RX + 34) * Math.cos(t), y = U_C.y + (U_RY + 24) * Math.sin(t); return k2.box('p' + k, Math.round(x - 44), Math.round(y - 12), p, { w: 88, cls: 'shp1-port' }); }).join('') +
      U_PORT.map(function (p, k) { var q = uPt(U_PDEG[k]); return k2.box('pd' + k, q.x - 5, q.y - 5, '', { w: 10, h: 10, cls: 'shp-dot gray' }); }).join('') +
      U_DOTS.map(function (x) { return k2.box(x, U_C.x - 11, U_C.y - 11, '🚢', { w: 22, h: 22, cls: 'shp-dot blue' }); }).join('') +
      k2.box('mid', U_C.x - 100, U_C.y - 24, '', { w: 200, cls: 'shp-cap shp-c' }) +
      k2.box('side', 560, 40, '', { w: 220, cls: 'card blue shp-card' }) +
      k2.box('capl', 40, 90, 'This voyage · TEU on board vs capacity', { w: 560, cls: 'shp-cap' }) +
      k2.box('capo', 40, 130, '<span>' + num(T_CAP) + ' TEU capacity</span>', { w: U_BW, h: 56, cls: 'shp-bar shp-out blue' }) +
      k2.box('capf', 40, 130, '<span>' + num(T_BOOK) + ' booked</span>', { w: Math.round(T_BOOK * U_PXT), h: 56, cls: 'shp-bar green' }) +
      k2.box('capt', 40, 210, 'Utilisation <b>' + T_UTIL + '%</b> · ' + num(T_CAP - T_BOOK) + ' TEU sail empty', { w: 400, cls: 'shp-tag green' }) +
      k2.box('capn', 40, 260, li('A ship costs almost the same to sail full or half empty, so every extra box booked is mostly <b>profit</b>; every empty slot is lost for good.'), { w: 560, cls: 'shp-card' }) +
      k2.moral('Count in TEU, sail on a loop, share the ships'),
    steps: [
      { line: N2.at('h', 'teu'), say: 'The basic unit is the <b>TEU</b>: one 20-foot container. A big container ship carries well over 10,000 of them.', run: function (a) {
        k2.paint(a, 'b20 dim'); k2.wires(a, '');
      }, wait: 3400 },
      { line: N2.at('feu'), say: 'The most common box is the <b>40-foot</b> container. It counts as <b>2 TEU</b>, sometimes called an FEU.', run: function (a) {
        k2.paint(a, 'b20 b40 b20a b20b dim'); k2.wires(a, '');
      }, wait: 3400 },
      { line: N2.at('h2', 'loop'), say: 'A liner <b>loop</b> calls the same ports in the same order. This schematic Asia–Europe loop has five calls.', run: function (a) {
        k2.paint(a, U_LOOP + 'side'); k2.wires(a, 'loop'); uDots(a, 0, false);
        a.text(k2.id('side'), hd('Port rotation') + li(U_PORT.join(' → ') + ' → back to Shanghai'));
      }, wait: 3600 },
      { line: N2.at('days'), say: 'One ship needs <b>' + T_ROUND + ' days</b> to sail the whole loop, load and unload, and come back to Shanghai.', run: function (a) {
        k2.paint(a, U_LOOP + 'side mid dot0'); k2.wires(a, 'loop'); uDots(a, 1, false);
        a.text(k2.id('mid'), 'Day ' + T_ROUND + ' · back in Shanghai');
        a.text(k2.id('side'), hd('One ship, one round trip') + li('Sea days plus port days = <b>' + T_ROUND + ' days</b>.') + li('Alone, it could offer a sailing only every 8 weeks.'));
        var go = function (k) { var q = uPt(-150 + 45 * (k % 8)); a.move(k2.id('dot0'), q.x - 11, q.y - 11); };
        for (var k = 1; k <= 8; k++) (function (k) { a.later(380 * k, function () { go(k); }); })(k);
      }, wait: 4400 },
      { line: N2.at('ships'), say: 'Shippers want a sailing <b>every week</b>, so the line spaces ships 7 days apart: ' + T_ROUND + ' ÷ ' + T_FREQ + ' = <b>' + T_SHIPS + ' ships</b>.', run: function (a) {
        k2.paint(a, U_LOOP + 'side mid ' + uDots(a, T_SHIPS, false)); k2.wires(a, 'loop');
        a.text(k2.id('mid'), T_SHIPS + ' ships, 7 days apart');
        a.text(k2.id('side'), hd('Weekly service') + li('Ships needed = round trip ÷ 7') + li(T_ROUND + ' ÷ ' + T_FREQ + ' = <b>' + T_SHIPS + ' ships</b>') + li('Slower ships → longer loop → more ships.'));
      }, wait: 4000 },
      { line: N2.at('h3', 'cap'), say: 'Each ship has a <b>capacity</b> of ' + num(T_CAP) + ' TEU. On this voyage, shippers booked ' + num(T_BOOK) + ' TEU.', run: function (a) {
        k2.paint(a, 'capl capo capf'); k2.wires(a, '');
      }, wait: 3400 },
      { line: N2.at('util'), say: 'Booked ÷ capacity = <b>' + T_UTIL + '% utilisation</b>. The empty slots sail anyway, so lines fight to fill them.', run: function (a) {
        k2.paint(a, 'capl capo capf capt capn'); k2.wires(a, '');
      }, wait: 4000 },
      { line: N2.at('h4', 'vsa'), say: 'Few lines can fund 8 big ships per loop alone. In a <b>vessel sharing</b> deal, three lines put in ' + T_LINE.map(function (r) { return r[1]; }).join(' + ') + ' ships.', run: function (a) {
        k2.paint(a, U_LOOP + 'side ' + uDots(a, T_SHIPS, true)); k2.wires(a, 'loop');
        a.text(k2.id('side'), hd('Shared loop') + T_LINE.map(function (r) { return '<div class="field"><i><span class="chip ' + r[2] + '">' + r[0] + '</span></i><b>' + r[1] + ' ships</b></div>'; }).join('') + li('Each line gets space on <b>every</b> ship.'));
      }, wait: 4200 },
      { line: N2.at('why'), say: 'Each line now sells a <b>weekly</b> service with only 2–3 own ships. A group of lines sharing many loops is an <b>alliance</b>.', run: function (a) {
        k2.paint(a, U_LOOP + 'side moral ' + uDots(a, T_SHIPS, true)); k2.wires(a, 'loop');
        a.text(k2.id('side'), hd('Why share?') + li('Weekly service for every partner') + li('Bigger, cheaper ships per box') + li('Lines still sell and price <b>separately</b>'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. How ports and terminals make money ======================= */
  var N3 = notes('sp-port-money', [
    ['h', '# Who owns what'],
    ['auth', 'Port authority: owns land and water, plans the port (a landlord)'],
    ['term', 'Terminal operator: leases a terminal, runs cranes, yard and gate'],
    ['b1', ''],
    ['h2', '# Who pays for what'],
    ['dues', 'Port dues: the ship pays for using the port, by its size'],
    ['lift', 'Handling: the line pays the terminal per box lifted on or off'],
    ['store', 'Storage: per box per day once the free days run out'],
    ['b2', ''],
    ['h3', '# One ship call at Minato Container Terminal'],
    ['call', '2,400 lifts × ¥18,000 = ¥43.2M revenue'],
    ['cost', 'Labour, cranes, power and lease: ¥36M → ¥7.2M left'],
    ['b3', ''],
    ['h4', '# The chain around one box'],
    ['chain', 'Shipper → forwarder → line → terminal → customs → trucker → consignee']
  ]);
  var P_LIFTS = 2400, P_RATE = 18000, P_REV = P_LIFTS * P_RATE;
  var P_COST = [['Labour', 17000000, 'red'], ['Cranes & equipment', 9000000, 'amber'], ['Power & fuel', 3000000, 'purple'], ['Lease to port', 7000000, 'gray']];
  var P_CT = sum(P_COST.map(function (r) { return r[1]; })), P_RES = P_REV - P_CT;
  var P_FREE = 7, P_DAYRATE = 3000, P_KEPT = 10, P_STORE = (P_KEPT - P_FREE) * P_DAYRATE;
  if (P_REV !== 43200000 || P_CT !== 36000000 || P_RES !== 7200000 || P_STORE !== 9000) throw new Error('sp-port-money: data drifted');
  var k3 = kit('p');
  var P_PX = 330 / P_REV;
  var P_CH = [['Shipper', 'blue'], ['Forwarder', 'purple'], ['Line', 'blue'], ['Terminal', 'green'], ['Customs', 'red'], ['Trucker', 'amber'], ['Consignee', 'green']];
  var P_MAP = 'sea land auth ta tb';
  var pSide = function (a, h, rows) { a.text(k3.id('side'), hd(h) + rows.map(function (r) { return li(r); }).join('')); };
  var pBox = function (a, n) { for (var k = 0; k < 3; k++) a.move(k3.id('bx' + k), k < n ? 70 + k * 40 : 150 + k * 30, k < n ? 210 : 316); };
  S.push({
    level: 'core', id: 'sp-port-money', title: 'How Ports and Terminals Make Money', pillar: 'Ports', file: 'port-money.md',
    tag: 'The port authority is the <b>landlord</b>; the terminal operator earns by <b>moving boxes</b> fast.',
    code: N3.code,
    html: k3.box('land', 20, 40, '', { w: 560, h: 250, cls: 'shp-land' }) +
      k3.box('sea', 20, 296, '', { w: 560, h: 96, cls: 'shp-sea' }) +
      k3.box('auth', 40, 52, '<b>Port authority</b><small>owns the land, quays and water · plans and leases</small>', { w: 520, h: 54, cls: 'shp-node gray' }) +
      k3.box('ta', 40, 130, '<b>Terminal A</b><small>Minato Container Terminal</small>', { w: 250, h: 150, cls: 'shp-zone green' }) +
      k3.box('tb', 310, 130, '<b>Terminal B</b><small>another operator</small>', { w: 250, h: 150, cls: 'shp-zone gray' }) +
      k3.box('ship', 470, 330, '🚢', { w: 40, h: 34, cls: 'shp-dot blue' }) +
      [0, 1, 2].map(function (k) { return k3.box('bx' + k, 150 + k * 30, 316, '', { w: 34, h: 18, cls: 'shp-tok ' + ['blue', 'amber', 'red'][k] }); }).join('') +
      k3.box('days', 60, 240, '', { w: 220, cls: 'shp-tag amber' }) +
      k3.box('side', 600, 40, '', { w: 180, cls: 'card gray shp-card' }) +
      k3.box('call', 20, 50, hd('One call · Minato Container Terminal') +
        '<div class="field"><i>Lifts (on + off)</i><b>' + num(P_LIFTS) + '</b></div>' +
        '<div class="field"><i>Fee per lift</i><b>' + yen(P_RATE) + '</b></div>' +
        '<div class="field"><i><b>Revenue</b></i><b>' + yen(P_REV) + '</b></div>' +
        P_COST.map(function (r) { return '<div class="field"><i>' + r[0] + '</i><b>' + yen(r[1]) + '</b></div>'; }).join(''), { w: 330, cls: 'card green shp-card' }) +
      k3.box('rl', 380, 70, 'Revenue', { w: 120, cls: 'shp-blab' }) +
      k3.box('rb', 510, 64, '<span>¥43.2M</span>', { w: Math.round(P_REV * P_PX * 0.8), h: 34, cls: 'shp-bar blue' }) +
      k3.box('cl', 380, 120, 'Cost', { w: 120, cls: 'shp-blab' }) +
      k3.box('cb', 510, 114, '<span>¥36M</span>', { w: Math.round(P_CT * P_PX * 0.8), h: 34, cls: 'shp-bar red' }) +
      k3.box('res', 380, 170, 'Left per call <b>' + yen(P_RES) + '</b> (' + Math.round(100 * P_RES / P_REV) + '%)', { w: 400, cls: 'shp-tag green' }) +
      k3.box('lev', 380, 220, li('Lease and cranes cost the same whether the berth is busy or idle. <b>More calls per berth</b> spread that fixed cost.'), { w: 400, cls: 'shp-card' }) +
      P_CH.map(function (c, k) { return k3.box('n' + k, 8 + k * 113, 160, '<b>' + c[0] + '</b>', { w: 104, h: 56, cls: 'shp-node shp1-chain ' + c[1] }); }).join('') +
      k3.box('cbox', 30, 128, '', { w: 34, h: 18, cls: 'shp-tok amber' }) +
      k3.box('cnote', 40, 250, li('Each step adds a document, a fee or a check. A delay at any one of them keeps the box waiting.'), { w: 720, cls: 'shp-card' }) +
      k3.moral('Terminals earn by moving boxes fast'),
    steps: [
      { line: N3.at('h', 'auth'), say: 'Most big ports are run by a <b>port authority</b>: it owns the land, quays and water, plans growth, and leases out terminals.', run: function (a) {
        k3.paint(a, P_MAP + ' side'); pBox(a, 0); k3.mark(a, 'auth ta', 'auth', 'shp-on');
        pSide(a, 'Landlord', ['Builds quays and breakwaters', 'Leases land to operators', 'Earns <b>lease</b> and <b>port dues</b>']);
      }, wait: 3600 },
      { line: N3.at('term'), say: 'A <b>terminal operator</b> leases one terminal and runs it: quay cranes, the container yard and the truck gate.', run: function (a) {
        k3.paint(a, P_MAP + ' side'); pBox(a, 0); k3.mark(a, 'auth ta', 'ta', 'shp-on');
        pSide(a, 'Operator', ['Buys cranes and yard machines', 'Hires crane drivers and planners', 'Earns per <b>box handled</b>']);
      }, wait: 3600 },
      { line: N3.at('h2', 'dues'), say: 'A ship arrives. Its owner pays <b>port dues</b> to the authority, based on the ship\'s size, for using the channel and quay.', run: function (a) {
        k3.paint(a, P_MAP + ' side ship'); pBox(a, 0); k3.mark(a, 'auth ta', '', 'shp-on');
        a.move(k3.id('ship'), 470, 330); a.later(200, function () { a.move(k3.id('ship'), 80, 316); });
        a.send(k3.id('ship'), k3.id('auth'), 'port dues');
        pSide(a, 'Port dues', ['Paid by the ship', 'Priced by size (tonnage)', 'Go to the <b>authority</b>']);
      }, wait: 3800 },
      { line: N3.at('lift'), say: 'Cranes lift boxes off and on. The <b>line</b> pays the terminal a fee <b>per lift</b>; shippers see it as a terminal handling charge (THC).', run: function (a) {
        k3.paint(a, P_MAP + ' side ship bx0 bx1 bx2'); a.move(k3.id('ship'), 80, 316); k3.mark(a, 'auth ta', 'ta', 'shp-on');
        pBox(a, 0); a.later(300, function () { pBox(a, 3); });
        pSide(a, 'Handling fee', ['Paid by the <b>line</b>', 'Per box lifted on or off', 'The terminal\'s main income']);
      }, wait: 3800 },
      { line: N3.at('store'), say: 'Boxes wait in the yard for trucks. After <b>' + P_FREE + ' free days</b>, storage is charged per day: a box kept ' + P_KEPT + ' days pays ' + yen(P_STORE) + '.', run: function (a) {
        k3.paint(a, P_MAP + ' side ship bx0 bx1 bx2 days'); a.move(k3.id('ship'), 80, 316); k3.mark(a, 'auth ta', 'ta', 'shp-on'); pBox(a, 3);
        a.text(k3.id('days'), 'Day ' + P_KEPT + ': ' + (P_KEPT - P_FREE) + ' days × ' + yen(P_DAYRATE));
        pSide(a, 'Storage', ['Free time: <b>' + P_FREE + ' days</b> (example)', 'Then ' + yen(P_DAYRATE) + ' per box per day', 'Pushes cargo owners to collect']);
      }, wait: 4000 },
      { line: N3.at('h3', 'call'), say: 'One ship call at Minato Container Terminal: <b>' + num(P_LIFTS) + ' lifts</b> at ' + yen(P_RATE) + ' each bring in <b>' + yen(P_REV) + '</b>.', run: function (a) {
        k3.paint(a, 'call rl rb'); k3.mark(a, 'auth ta', '', 'shp-on');
      }, wait: 3600 },
      { line: N3.at('cost'), say: 'Labour, cranes, power and the lease cost ' + yen(P_CT) + ', leaving <b>' + yen(P_RES) + '</b>. Most of that cost is fixed.', run: function (a) {
        k3.paint(a, 'call rl rb cl cb res lev');
      }, wait: 4000 },
      { line: N3.at('h4', 'chain'), say: 'Around one import box, many firms work in turn: the shipper, a <b>forwarder</b>, the line, the terminal, <b>customs</b>, a trucker and the consignee.', run: function (a) {
        var on = P_CH.map(function (c, k) { return 'n' + k; }).join(' ');
        k3.paint(a, on + ' cbox cnote');
        a.move(k3.id('cbox'), 43, 128);
        for (var k = 1; k < P_CH.length; k++) (function (k) { a.later(420 * k, function () { a.move(k3.id('cbox'), 43 + k * 113, 128); }); })(k);
      }, wait: 4600 },
      { line: N3.at('chain'), say: 'For the terminal, profit means <b>more lifts per berth per week</b>: fast cranes, a tidy yard and a short truck queue.', run: function (a) {
        var on = P_CH.map(function (c, k) { return 'n' + k; }).join(' ');
        k3.paint(a, on + ' cbox cnote moral'); a.move(k3.id('cbox'), 43 + 6 * 113, 128);
        k3.mark(a, on, 'n3', 'shp-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sp-ship-types': {
      facts: [
        ['Liner shipping', 'Scheduled services on fixed routes, open to many shippers; almost all container shipping.'],
        ['Tramp shipping', 'Ships hired for a voyage or a period, going where the cargo is; most dry bulk and tanker trade.'],
        ['Voyage charter', 'The owner is paid freight per tonne to carry one cargo between named ports.'],
        ['Time charter', 'The charterer hires the ship for a period at a daily rate and decides where it goes.'],
        ['Deadweight (DWT)', 'How many tonnes of cargo, fuel and stores a ship can carry; used to size bulk carriers and tankers.']
      ],
      pitfalls: [
        'Calling every cargo ship a “container ship”: bulk and tanker markets have different customers, contracts and rate cycles.',
        'Forgetting the empty leg: a tramp ship often sails empty (in ballast) to its next load port, and that time costs money too.',
        'Reading freight revenue as profit: fuel, port costs and the ship’s daily cost take most of it.'
      ],
      uses: [
        'Explaining to a new client which part of the shipping market their cargo uses.',
        'Choosing between a voyage charter and a time charter for a raw-material import.',
        'Estimating a voyage result before fixing a cargo.'
      ],
      interview: [
        { q: 'What is the difference between liner and tramp shipping?', a: 'Liner shipping runs scheduled services on fixed routes for many shippers, mostly with containers. Tramp ships are hired for one cargo or period and go where the charterer needs; most bulk carriers and tankers work this way.' },
        { q: 'How does a time charter differ from a voyage charter?', a: 'Under a time charter the charterer pays a daily hire and directs the ship, usually also paying fuel and port costs. Under a voyage charter the owner is paid per tonne for one voyage and carries those costs.' }
      ]
    },
    'sp-teu-loops': {
      facts: [
        ['TEU', 'Twenty-foot equivalent unit: one 20-foot container. A 40-foot box is 2 TEU.'],
        ['Port rotation', 'The fixed order of ports a liner loop calls.'],
        ['Vessel sharing agreement (VSA)', 'Lines contribute ships to a loop and swap space; each still sells and prices on its own.'],
        ['Alliances (as of 2025)', 'Gemini Cooperation (Maersk, Hapag-Lloyd), Ocean Alliance (CMA CGM, COSCO, Evergreen, OOCL) and Premier Alliance (ONE, HMM, Yang Ming); MSC runs its network alone.'],
        ['Utilisation', 'TEU on board ÷ TEU capacity on a leg; the main driver of cost per box.']
      ],
      pitfalls: [
        'Mixing boxes and TEU: 1,000 boxes of 40 feet are 2,000 TEU.',
        'Assuming capacity means “boxes that fit”: weight limits and empty boxes often cap a ship below its nominal TEU.',
        'Thinking an alliance sets one price: partners share ships, not customers or rates.'
      ],
      uses: [
        'Working out how many ships a new weekly service needs.',
        'Comparing two lines that sell space on the same shared ship.',
        'Reading a line’s results, which report volumes in TEU.'
      ],
      interview: [
        { q: 'A loop takes 63 days round trip. How many ships give a weekly service?', a: '63 ÷ 7 = 9 ships, spaced one week apart. If the ships slow down and the loop grows to 70 days, the line needs 10.' },
        { q: 'Why do container lines form alliances?', a: 'To offer weekly sailings on many routes with big, efficient ships without each line paying for every ship on every loop. They share ships and port calls but sell and price separately.' }
      ]
    },
    'sp-port-money': {
      facts: [
        ['Landlord port', 'The public authority owns land and quays and leases terminals to private operators; the most common model at big ports.'],
        ['Terminal operator', 'Runs the terminal under a lease or concession; earns handling, storage and other service fees.'],
        ['Port dues', 'Charges on the ship for using the port, usually based on its size.'],
        ['THC', 'Terminal handling charge: what the line bills the cargo side for terminal handling.'],
        ['Free time', 'Days a box may stay in the terminal (or with the consignee) before storage, demurrage or detention charges start.']
      ],
      pitfalls: [
        'Thinking the port authority runs the cranes: at most landlord ports, private operators do.',
        'Treating terminal cost as variable: lease, cranes and much of the staff cost the same at low volume.',
        'Ignoring free time: storage charges can exceed the freight on a cheap import if nobody collects the box.'
      ],
      uses: [
        'Explaining a port invoice to an importer.',
        'Judging whether a terminal can win more calls with the same berth.',
        'Mapping who to call when a box is stuck.'
      ],
      interview: [
        { q: 'Who pays the terminal for loading and unloading a container?', a: 'Usually the shipping line, per box lifted. The line then recovers it from shippers and consignees as a terminal handling charge.' },
        { q: 'Why does a terminal care about crane speed if it is paid per box, not per hour?', a: 'Most of its cost is fixed. Faster work frees the berth sooner, so more ship calls, and more paid lifts, fit into the same week.' }
      ]
    }
  });
})();
