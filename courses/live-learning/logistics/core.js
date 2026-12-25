/* Logistics & Warehousing track: Foundations lessons (level 'core'): how logistics companies make money,
 * the chain from factory to front door, and the flows inside a warehouse.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with lgc-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('en-US'); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="lgc-li' + (c ? ' lgc-' + c : '') + '">' + h + '</div>'; };
  var hhmm = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h < 10 ? '0' : '') + h + ':' + (r < 10 ? '0' : '') + r; };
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
  /* one lesson's stage kit: every id is lgc-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'lgc-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 398, '<span>' + text + '</span>', { w: 800, cls: 'moral lgc-moral hidden' }); },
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

  /* ======================= 1. How logistics companies make money ======================= */
  var N1 = notes('lg-money', [
    ['h', '# Who pays whom'],
    ['shipper', 'Shipper (荷主 ninushi): owns the goods, pays to move and store them'],
    ['carrier', '- Carrier: owns trucks, ships or planes; paid per trip, km or kg'],
    ['tpl', '- 3PL warehouse: paid per pallet stored and per order handled'],
    ['fwd', '- Forwarder: books space on others\' assets, earns the spread'],
    ['b1', ''],
    ['h2', '# A month at Hikari Logistics (3PL) for Sakura Foods'],
    ['rev', 'Revenue = storage + handling + transport + value-added'],
    ['cost', 'Cost: labour is the biggest line, then transport and space'],
    ['margin', 'Profit is often only a few % of revenue'],
    ['b2', ''],
    ['h3', '# Why it matters'],
    ['wage', 'A small rise in wages or fuel can wipe out the profit'],
    ['prod', 'So productivity (orders per labour hour) is the profit lever']
  ]);
  /* Hikari Logistics -> Sakura Foods, one month: [label, quantity text, amount] */
  var M_REV = [
    ['Storage', '400 pallets × 4 weeks × ¥1,500', 400 * 4 * 1500],
    ['Handling', '12,000 orders × ¥150', 12000 * 150],
    ['Transport', '120 truck trips × ¥15,000', 120 * 15000],
    ['Value-added', '6,000 labels × ¥50', 6000 * 50]
  ];
  var M_COST = [['Labour', 2500000], ['Space', 1300000], ['Transport', 1550000], ['IT & equipment', 400000], ['Overhead', 250000]];
  var M_RT = sum(M_REV.map(function (r) { return r[2]; })), M_CT = sum(M_COST.map(function (r) { return r[1]; }));
  var M_PROFIT = M_RT - M_CT, M_PCT = (100 * M_PROFIT / M_RT).toFixed(1);
  var M_WAGE = 1.10, M_CT2 = M_CT + M_COST[0][1] * (M_WAGE - 1), M_PROFIT2 = M_RT - M_CT2, M_PCT2 = (100 * M_PROFIT2 / M_RT).toFixed(1);
  if (M_RT !== 6300000 || M_CT !== 6000000 || M_PROFIT !== 300000 || M_PCT !== '4.8' || Math.round(M_PROFIT2) !== 50000 || M_PCT2 !== '0.8') throw new Error('lg-money: data drifted');
  var M_PX = 1 / 25000, M_BASE = 362;          /* column scale: 40 px per ¥1M */
  var M_TONE_R = ['blue', 'purple', 'amber', 'green'], M_TONE_C = ['red', 'gray', 'amber', 'blue', 'purple'];
  var km = kit('m');
  var mRevH = M_REV.map(function (r) { return Math.round(r[2] * M_PX); });
  var mCostH = function (f) { return M_COST.map(function (r, k) { return Math.round(r[1] * (k === 0 ? f : 1) * M_PX); }); };
  var mSeg = function (pre, x, hs, labels, tones) {
    var y = M_BASE, out = '';
    hs.forEach(function (h, k) {
      y -= h;
      out += km.box(pre + k, x, y, h >= 28 ? labels[k] : '', { w: 120, h: h, cls: 'lgc-seg ' + tones[k] });
    });
    return out;
  };
  /* re-stack the cost column for a wage factor f */
  var mStack = function (a, f) {
    var y = M_BASE;
    mCostH(f).forEach(function (h, k) { y -= h; a.css(km.id('c' + k), 'height', h + 'px'); a.move(km.id('c' + k), 640, y); });
  };
  var M_PROV = 'prov0 prov1 prov2 ship';
  var mInv = function () {
    return hd('Invoice · Hikari → Sakura Foods · June') +
      M_REV.map(function (r) { return '<div class="field"><i>' + r[0] + ' <small>' + r[1] + '</small></i><b>' + yen(r[2]) + '</b></div>'; }).join('') +
      '<div class="field"><i><b>Total revenue</b></i><b>' + yen(M_RT) + '</b></div>';
  };
  var mCost = function (f) {
    return hd('Hikari’s cost to serve Sakura Foods') +
      M_COST.map(function (r, k) { return '<div class="field"><i>' + r[0] + '</i><b>' + yen(r[1] * (k === 0 ? f : 1)) + '</b></div>'; }).join('') +
      '<div class="field"><i><b>Total cost</b></i><b>' + yen(M_CT + M_COST[0][1] * (f - 1)) + '</b></div>';
  };
  var M_COLS = 'r0 r1 r2 r3 rl';
  var M_CCOLS = 'c0 c1 c2 c3 c4 cl';
  S.push({
    level: 'core', id: 'lg-money', title: 'How Logistics Companies Make Money', pillar: 'Business', file: 'money.md',
    tag: 'Logistics firms sell <b>space, time and movement</b>, often at a margin of only a few percent.',
    code: N1.code,
    html: svg(['0', '1', '2'].map(function (k) { return km.wire('w' + k, 'M 206 205 C 260 205 270 ' + (100 + 120 * k) + ' 322 ' + (100 + 120 * k), {}); }).join('')) +
      km.box('ship', 30, 160, '<span class="lgc-ico">🏭</span><b>Shipper</b><small>Sakura Foods</small>', { w: 176, h: 90, cls: 'lgc-node blue' }) +
      km.box('prov0', 330, 50, hd('🚚 Carrier') + li('Owns trucks, ships or planes. Paid <b>per trip, per km or per kg</b>.'), { w: 440, h: 100, cls: 'card amber lgc-card' }) +
      km.box('prov1', 330, 170, hd('🏬 3PL warehouse') + li('Stores and handles goods for clients. Paid <b>per pallet per week</b> and <b>per order</b>.'), { w: 440, h: 100, cls: 'card purple lgc-card' }) +
      km.box('prov2', 330, 290, hd('📋 Forwarder') + li('Books space on other firms’ trucks, ships and planes. Earns the <b>spread</b> between buy and sell price.'), { w: 440, h: 100, cls: 'card green lgc-card' }) +
      km.box('inv', 20, 52, mInv(), { w: 420, cls: 'card blue lgc-card' }) +
      km.box('cst', 20, 52, mCost(1), { w: 420, cls: 'card red lgc-card' }) +
      mSeg('r', 480, mRevH, M_REV.map(function (r) { return r[0]; }), M_TONE_R) +
      mSeg('c', 640, mCostH(1), M_COST.map(function (r) { return r[0]; }), M_TONE_C) +
      km.box('rl', 480, 368, 'Revenue', { w: 120, cls: 'lgc-cap lgc-c' }) +
      km.box('cl', 640, 368, 'Cost', { w: 120, cls: 'lgc-cap lgc-c' }) +
      km.box('gap', 460, 46, 'Profit <b>' + yen(M_PROFIT) + '</b> = <b>' + M_PCT + '%</b>', { w: 320, cls: 'lgc-tag green' }) +
      km.box('gap2', 460, 46, 'Wages +10% → profit <b>' + yen(M_PROFIT2) + '</b> = <b>' + M_PCT2 + '%</b>', { w: 320, cls: 'lgc-tag red' }) +
      km.box('note', 20, 300, li('Labour is <b>' + Math.round(100 * M_COST[0][1] / M_CT) + '%</b> of cost: people unload, store, pick, pack and load.'), { w: 420, cls: 'lgc-card' }) +
      km.moral('Thin margins: productivity is the profit'),
    steps: [
      { line: N1.at('h', 'shipper'), say: 'A <b>shipper</b> (荷主) owns goods and pays logistics firms to <b>store and move</b> them.', run: function (a) {
        km.paint(a, 'ship ' + M_PROV); km.wires(a, 'w0 w1 w2'); km.mark(a, 'ship', 'ship', 'lgc-on');
      }, wait: 3400 },
      { line: N1.at('carrier'), say: 'A <b>carrier</b> owns the vehicles. It is paid per trip, per km or per kg, so <b>full trucks</b> earn the money.', run: function (a) {
        km.paint(a, 'ship prov0'); km.wires(a, 'w0'); a.send(km.id('ship'), km.id('prov0'), '¥ / trip');
      }, wait: 3400 },
      { line: N1.at('tpl'), say: 'A <b>3PL</b> (third-party logistics) warehouse charges for <b>space and handling</b>: per pallet per week, per order.', run: function (a) {
        km.paint(a, 'ship prov0 prov1'); km.wires(a, 'w0 w1'); a.send(km.id('ship'), km.id('prov1'), '¥ / pallet');
      }, wait: 3400 },
      { line: N1.at('fwd'), say: 'A <b>forwarder</b> often owns no trucks or ships. It books space on others and earns the <b>spread</b>.', run: function (a) {
        km.paint(a, 'ship ' + M_PROV); km.wires(a, 'w0 w1 w2'); a.send(km.id('ship'), km.id('prov2'), '¥ spread');
      }, wait: 3400 },
      { line: N1.at('h2', 'rev'), say: 'One month of <b>Hikari Logistics</b> (a fictional 3PL) for Sakura Foods: four kinds of charge add up to <b>' + yen(M_RT) + '</b>.', run: function (a) {
        km.paint(a, 'inv'); km.wires(a, ''); mStack(a, 1);
      }, wait: 3800 },
      { line: N1.at('rev'), say: 'Stack the charges: <b>storage</b> is the biggest line, then handling and transport.', run: function (a) {
        km.paint(a, 'inv ' + M_COLS); km.wires(a, ''); mStack(a, 1);
      }, wait: 3400 },
      { line: N1.at('cost'), say: 'Now the cost to serve the client: <b>labour</b> is the biggest cost, because people move every carton.', run: function (a) {
        km.paint(a, 'cst note ' + M_COLS + ' ' + M_CCOLS); km.wires(a, ''); a.text(km.id('cst'), mCost(1)); mStack(a, 1);
      }, wait: 3800 },
      { line: N1.at('margin'), say: 'Revenue minus cost leaves <b>' + yen(M_PROFIT) + '</b>: a margin of only <b>' + M_PCT + '%</b>.', run: function (a) {
        km.paint(a, 'cst note gap ' + M_COLS + ' ' + M_CCOLS); km.wires(a, ''); a.text(km.id('cst'), mCost(1)); mStack(a, 1);
      }, wait: 3600 },
      { line: N1.at('h3', 'wage', 'prod'), say: 'If wages rise 10%, profit drops to <b>' + yen(M_PROFIT2) + '</b>. That is why logistics firms chase <b>productivity</b>.', run: function (a) {
        km.paint(a, 'cst gap2 moral ' + M_COLS + ' ' + M_CCOLS); km.wires(a, ''); a.text(km.id('cst'), mCost(M_WAGE)); mStack(a, M_WAGE); a.flash(km.id('c0'));
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. From factory to front door ======================= */
  var N2 = notes('lg-value-chain', [
    ['h', '# The chain, factory to front door'],
    ['nodes', 'Factory → distribution centre (DC) → hub → customer'],
    ['b1', ''],
    ['h2', '# Three legs'],
    ['first', '- First mile: factory to DC, full pallets'],
    ['dc', '- DC: stores stock, breaks pallets into cases and items'],
    ['middle', '- Middle mile (line haul): DC to hub, big trucks, often at night'],
    ['last', '- Last mile: hub to the door, one parcel at a time'],
    ['b2', ''],
    ['h3', '# Units of measure'],
    ['units', 'Pallet → case (carton) → each (one item)'],
    ['sku', 'SKU: one stock-keeping unit, e.g. green tea 500 ml'],
    ['b3', ''],
    ['h4', '# Two flows'],
    ['info', 'Goods flow down the chain; orders and data flow up'],
    ['lead', 'Lead time: from order to delivery, the sum of every leg']
  ]);
  var V_NODE = [['🏭', 'Factory', 'Sakura Foods plant'], ['🏬', 'DC', 'Hikari, Saitama'], ['🔀', 'Hub', 'Sorting hub'], ['🏠', 'Customer', 'Front door']];
  var V_X = [20, 230, 440, 650], V_W = 130, V_Y = 86, V_H = 84;
  var V_LEG = [['First mile', 'Full pallets by truck'], ['Middle mile', 'Line haul, often at night'], ['Last mile', 'Parcels by van']];
  var V_CASES = 48, V_EACH = 24, V_PALLET = V_CASES * V_EACH;
  var V_LT = [['Pick & pack', 6, 'purple'], ['Line haul', 10, 'blue'], ['Hub sort', 4, 'gray'], ['Last mile', 8, 'green']];
  var V_LTT = sum(V_LT.map(function (r) { return r[1]; }));
  if (V_PALLET !== 1152 || V_LTT !== 28 || V_NODE.length !== 4) throw new Error('lg-value-chain: data drifted');
  var V_HPX = 24;
  var kv = kit('v');
  var vMid = function (k) { return V_X[k] + V_W / 2; };
  var V_NODES = 'n0 n1 n2 n3';
  var vTone = ['amber', 'purple', 'blue', 'green'];
  var vLeg = function (k) {
    return hd(V_LEG[k][0]) + li(['The factory ships <b>full pallets</b> to the DC: one truck, one destination, cheap per item.',
      'Full trucks run between the DC and regional hubs, often at night: few stops, long distance.',
      'Vans visit many doors, one parcel each: the most stops and often the <b>highest cost per item</b>.'][k]);
  };
  S.push({
    level: 'core', id: 'lg-value-chain', title: 'From Factory to Front Door', pillar: 'Value chain', file: 'chain.md',
    tag: 'Goods move down a chain of <b>legs and handoffs</b>; orders and data move back up.',
    code: N2.code,
    html: svg([0, 1, 2].map(function (k) { return kv.wire('g' + k, 'M ' + (V_X[k] + V_W + 4) + ' 128 L ' + (V_X[k + 1] - 6) + ' 128', { cls: 'lgc-thick' }); }).join('') +
        kv.wire('i0', 'M ' + vMid(3) + ' ' + (V_Y - 4) + ' Q ' + ((vMid(3) + vMid(1)) / 2) + ' 14 ' + (vMid(1) + 10) + ' ' + (V_Y - 6), { cls: 'dashed lgc-wb' }) +
        kv.wire('i1', 'M ' + vMid(1) + ' ' + (V_Y - 4) + ' Q ' + ((vMid(1) + vMid(0)) / 2) + ' 34 ' + (vMid(0) + 8) + ' ' + (V_Y - 6), { cls: 'dashed lgc-wb' })) +
      V_NODE.map(function (n, k) { return kv.box('n' + k, V_X[k], V_Y, '<span class="lgc-ico">' + n[0] + '</span><b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: V_W, h: V_H, cls: 'lgc-node ' + vTone[k] }); }).join('') +
      V_LEG.map(function (l, k) { return kv.box('l' + k, V_X[k] + V_W, 180, '<b>' + l[0] + '</b>', { w: V_X[k + 1] - V_X[k] - V_W, cls: 'lgc-cap lgc-c' }); }).join('') +
      [0, 1, 2].map(function (k) { return kv.box('leg' + k, 20, 230, vLeg(k), { w: 760, cls: 'card ' + vTone[k + 1] + ' lgc-card' }); }).join('') +
      kv.box('dc', 20, 230, hd('Inside the DC') + li('Stock waits here until it is ordered. Pallets come in; <b>cases and single items</b> go out.'), { w: 760, cls: 'card purple lgc-card' }) +
      kv.box('u0', 60, 236, '<b>1 pallet</b><small>' + V_CASES + ' cases</small>', { w: 170, h: 70, cls: 'lgc-node amber' }) +
      kv.box('u1', 300, 236, '<b>1 case</b><small>' + V_EACH + ' bottles</small>', { w: 170, h: 70, cls: 'lgc-node purple' }) +
      kv.box('u2', 540, 236, '<b>1 each</b><small>one bottle</small>', { w: 170, h: 70, cls: 'lgc-node green' }) +
      kv.box('ux', 60, 322, '1 pallet = ' + V_CASES + ' × ' + V_EACH + ' = <b>' + num(V_PALLET) + '</b> bottles of one <b>SKU</b> (green tea 500 ml)', { w: 650, cls: 'lgc-tag amber' }) +
      kv.box('ord', 330, 2, '<b>Orders</b> and stock data flow back up', { w: 300, cls: 'lgc-tag blue' }) +
      kv.box('lth', 40, 222, 'Order to door: lead time in hours', { w: 600, cls: 'lgc-cap' }) +
      V_LT.map(function (r, k) {
        var x = 40 + V_HPX * sum(V_LT.slice(0, k).map(function (q) { return q[1]; }));
        return kv.box('t' + k, x, 250, r[0] + '<br>' + r[1] + ' h', { w: r[1] * V_HPX - 2, h: 54, cls: 'lgc-seg ' + r[2] });
      }).join('') +
      kv.box('ltt', 40, 318, 'Total lead time <b>' + V_LTT + ' h</b>: ordered today, delivered tomorrow', { w: 520, cls: 'lgc-tag green' }) +
      kv.moral('Goods flow down, information flows up'),
    steps: [
      { line: N2.at('h', 'nodes'), say: 'Follow one bottle of green tea from the <b>factory</b> to a customer’s <b>front door</b>.', run: function (a) {
        kv.paint(a, V_NODES); kv.wires(a, ''); kv.mark(a, V_NODES, '', 'lgc-on');
      }, wait: 3200 },
      { line: N2.at('h2', 'first'), say: 'The <b>first mile</b> carries full pallets from the factory to the distribution centre (DC).', run: function (a) {
        kv.paint(a, V_NODES + ' l0 leg0'); kv.wires(a, 'g0'); kv.mark(a, V_NODES, 'n0 n1', 'lgc-on');
        a.send(kv.id('n0'), kv.id('n1'), 'Pallets');
      }, wait: 3400 },
      { line: N2.at('dc'), say: 'The <b>DC</b> holds stock until it is ordered, then breaks pallets into <b>cases and single items</b>.', run: function (a) {
        kv.paint(a, V_NODES + ' l0 dc'); kv.wires(a, 'g0'); kv.mark(a, V_NODES, 'n1', 'lgc-on');
      }, wait: 3400 },
      { line: N2.at('middle'), say: 'The <b>middle mile</b> (line haul) moves full trucks from the DC to regional hubs, often overnight.', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 leg1'); kv.wires(a, 'g0 g1'); kv.mark(a, V_NODES, 'n1 n2', 'lgc-on');
        a.send(kv.id('n1'), kv.id('n2'), 'Cages');
      }, wait: 3400 },
      { line: N2.at('last'), say: 'The <b>last mile</b> goes door to door, one parcel per stop: the most stops and the highest cost per item.', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 leg2'); kv.wires(a, 'g0 g1 g2'); kv.mark(a, V_NODES, 'n2 n3', 'lgc-on');
        a.send(kv.id('n2'), kv.id('n3'), 'Parcel');
      }, wait: 3400 },
      { line: N2.at('h3', 'units', 'sku'), say: 'Units shrink along the way: a <b>pallet</b> holds ' + V_CASES + ' cases, a <b>case</b> holds ' + V_EACH + ' bottles. Each product variant is one <b>SKU</b>.', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 u0 u1 u2 ux'); kv.wires(a, 'g0 g1 g2'); kv.mark(a, V_NODES, '', 'lgc-on');
      }, wait: 4000 },
      { line: N2.at('h4', 'info'), say: 'Information flows the <b>other way</b>: the customer’s order goes to the DC, and the DC’s reorder goes to the factory.', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 ord'); kv.wires(a, 'g0 g1 g2 i0 i1'); kv.mark(a, V_NODES, 'n3 n1 n0', 'lgc-on');
        a.send(kv.id('n3'), kv.id('n1'), 'Order', 'ok');
      }, wait: 3600 },
      { line: N2.at('lead'), say: '<b>Lead time</b> is the sum of every leg: here ' + V_LT.map(function (r) { return r[1]; }).join(' + ') + ' = <b>' + V_LTT + ' hours</b> from order to door.', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 lth t0 t1 t2 t3 ltt'); kv.wires(a, 'g0 g1 g2'); kv.mark(a, V_NODES, '', 'lgc-on');
      }, wait: 4000 },
      { line: N2.at('info', 'lead'), say: 'Every <b>handoff</b> adds time, cost and a chance of error, so good logistics removes needless handoffs.', run: function (a) {
        kv.paint(a, V_NODES + ' l0 l1 l2 lth t0 t1 t2 t3 ltt moral'); kv.wires(a, 'g0 g1 g2 i0 i1'); kv.mark(a, V_NODES, V_NODES, 'lgc-on');
      }, wait: 3800 }
    ]
  });

  /* ======================= 3. Inside a warehouse: receive to ship ======================= */
  var N3 = notes('lg-warehouse-flow', [
    ['h', '# Six areas, five flows'],
    ['zones', 'Dock → check → storage → pick → pack → ship'],
    ['b1', ''],
    ['h2', '# Inbound'],
    ['recv', '1. Receive: unload the truck at the inbound dock'],
    ['asn', '   Check against the ASN (advance shipping notice)'],
    ['put', '2. Put-away: move stock to a storage location, scan it'],
    ['d2s', '   Dock-to-stock time = stored time − arrival time'],
    ['b2', ''],
    ['h3', '# Outbound'],
    ['pick', '3. Pick: take the ordered items from their locations'],
    ['pack', '4. Pack: right box, weight check, shipping label'],
    ['ship', '5. Ship: sort by carrier, load before the cut-off'],
    ['cyc', '   Release-to-ship time = loaded time − order release'],
    ['b3', ''],
    ['scan', 'Every move is a scan, so the system knows where stock is']
  ]);
  var W_ZONE = [['Inbound dock', 'Unload'], ['Check', 'vs ASN'], ['Storage', 'Racks'], ['Pick', 'Pick face'], ['Pack', 'Stations'], ['Ship', 'Carrier lanes']];
  var W_ICO = ['🚚', '📋', '🗄️', '🧺', '📦', '🚛'];
  var W_TONE = ['blue', 'blue', 'purple', 'amber', 'amber', 'green'];
  var W_X = function (k) { return 14 + k * 130; }, W_ZW = 122;
  /* inbound times (minutes after midnight): arrive, unloaded, checked, stored */
  var W_IN = [480, 510, 550, 640];
  var W_OUT = [780, 805, 820, 880], W_CUT = 900;      /* order released, picked, packed, loaded; carrier cut-off */
  var W_ASN = 20, W_GOT = 19, W_LOC = 'A-03-2';
  var W_D2S = W_IN[3] - W_IN[0], W_R2S = W_OUT[3] - W_OUT[0], W_BUF = W_CUT - W_OUT[3];
  if (W_D2S !== 160 || W_R2S !== 100 || W_BUF !== 20 || W_ASN - W_GOT !== 1) throw new Error('lg-warehouse-flow: data drifted');
  var kw = kit('w');
  var W_ZONES = 'z0 z1 z2 z3 z4 z5';
  var wTok = function (k) { return W_X(k) + 11; };
  var wTime = function (rows, total, label) {
    return hd(label) + '<div class="row">' + rows.map(function (r) { return '<span class="chip">' + r[0] + ' <b>' + hhmm(r[1]) + '</b></span>'; }).join('') + '</div>' +
      (total ? li(total) : '');
  };
  var W_INROWS = [['Arrive', W_IN[0]], ['Unloaded', W_IN[1]], ['Checked', W_IN[2]], ['Stored', W_IN[3]]];
  var W_OUTROWS = [['Released', W_OUT[0]], ['Picked', W_OUT[1]], ['Packed', W_OUT[2]], ['Loaded', W_OUT[3]]];
  var wZone = function (a, on) { kw.mark(a, W_ZONES, on, 'lgc-on'); };
  S.push({
    level: 'core', id: 'lg-warehouse-flow', title: 'Inside a Warehouse: Receive to Ship', pillar: 'Operations', file: 'warehouse.md',
    tag: 'Stock comes in through <b>receive and put-away</b>, and leaves through <b>pick, pack and ship</b>.',
    code: N3.code,
    html: W_ZONE.map(function (z, k) { return kw.box('z' + k, W_X(k), 40, '<span class="lgc-ico">' + W_ICO[k] + '</span><b>' + z[0] + '</b><small>' + z[1] + '</small>', { w: W_ZW, h: 236, cls: 'lgc-zone ' + W_TONE[k] }); }).join('') +
      kw.box('inb', wTok(0), 150, '🚚 ' + W_ASN + ' ctn', { w: 100, h: 34, cls: 'lgc-tok blue' }) +
      kw.box('flag', W_X(1) - 4, 196, W_GOT + ' of ' + W_ASN + ' · <b>1 short</b>', { w: 130, cls: 'lgc-tag red' }) +
      kw.box('loc', W_X(2) + 6, 196, 'Location <b>' + W_LOC + '</b>', { w: 110, cls: 'lgc-tag purple' }) +
      kw.box('ord', wTok(2), 150, '📦 #4471', { w: 100, h: 34, cls: 'lgc-tok amber' }) +
      kw.box('cut', W_X(5) + 4, 196, 'Cut-off <b>' + hhmm(W_CUT) + '</b>', { w: 114, cls: 'lgc-tag green' }) +
      kw.box('tin', 14, 290, '', { w: 772, cls: 'card blue lgc-card' }) +
      kw.box('tout', 14, 290, '', { w: 772, cls: 'card amber lgc-card' }) +
      kw.box('intro', 14, 290, hd('One warehouse, two directions') + li('<b>Inbound</b> (left half) turns trucks into stored stock. <b>Outbound</b> (right half) turns orders into loaded parcels.'), { w: 772, cls: 'card gray lgc-card' }) +
      kw.moral('Every move is a scan: the system knows where stock is'),
    steps: [
      { line: N3.at('h', 'zones'), say: 'A warehouse is a line of <b>areas</b>: stock enters on the left and leaves on the right.', run: function (a) {
        kw.paint(a, W_ZONES + ' intro'); wZone(a, '');
      }, wait: 3200 },
      { line: N3.at('h2', 'recv'), say: '<b>Receive</b>: a truck arrives at ' + hhmm(W_IN[0]) + ' with ' + W_ASN + ' cartons and is unloaded at the inbound dock.', run: function (a) {
        kw.paint(a, W_ZONES + ' inb tin'); wZone(a, 'z0'); a.move(kw.id('inb'), wTok(0), 150); a.text(kw.id('inb'), '🚚 ' + W_ASN + ' ctn');
        a.text(kw.id('tin'), wTime(W_INROWS.slice(0, 2), '', 'Inbound timeline'));
      }, wait: 3400 },
      { line: N3.at('asn'), say: 'Every carton is checked against the <b>ASN</b>, the supplier’s list of what it sent. One carton is <b>missing</b>, so it is recorded at once.', run: function (a) {
        kw.paint(a, W_ZONES + ' inb flag tin'); wZone(a, 'z1'); a.move(kw.id('inb'), wTok(1), 150); a.text(kw.id('inb'), '✓ ' + W_GOT + ' ctn');
        a.text(kw.id('tin'), wTime(W_INROWS.slice(0, 3), '', 'Inbound timeline'));
      }, wait: 3800 },
      { line: N3.at('put'), say: '<b>Put-away</b>: the stock moves to a storage location and is scanned there, so the system knows it is in <b>' + W_LOC + '</b>.', run: function (a) {
        kw.paint(a, W_ZONES + ' inb loc tin'); wZone(a, 'z2'); a.move(kw.id('inb'), wTok(2), 150); a.text(kw.id('inb'), '✓ ' + W_GOT + ' ctn');
        a.text(kw.id('tin'), wTime(W_INROWS, '', 'Inbound timeline'));
      }, wait: 3600 },
      { line: N3.at('d2s'), say: '<b>Dock-to-stock time</b>: ' + hhmm(W_IN[0]) + ' to ' + hhmm(W_IN[3]) + ' is <b>' + W_D2S + ' minutes</b>. Until then the stock cannot be sold.', run: function (a) {
        kw.paint(a, W_ZONES + ' inb loc tin'); wZone(a, 'z0 z1 z2'); a.move(kw.id('inb'), wTok(2), 150); a.text(kw.id('inb'), '✓ ' + W_GOT + ' ctn');
        a.text(kw.id('tin'), wTime(W_INROWS, 'Dock-to-stock = ' + hhmm(W_IN[3]) + ' − ' + hhmm(W_IN[0]) + ' = <b>' + W_D2S + ' min</b>', 'Inbound timeline'));
      }, wait: 3800 },
      { line: N3.at('h3', 'pick'), say: 'At ' + hhmm(W_OUT[0]) + ' order #4471 is released. A picker takes the items from their locations: <b>pick</b>.', run: function (a) {
        kw.paint(a, W_ZONES + ' ord tout'); wZone(a, 'z3'); a.move(kw.id('ord'), wTok(3), 150);
        a.text(kw.id('tout'), wTime(W_OUTROWS.slice(0, 2), '', 'Outbound timeline'));
      }, wait: 3400 },
      { line: N3.at('pack'), say: '<b>Pack</b>: the right box size, a weight check against the order, and a shipping label.', run: function (a) {
        kw.paint(a, W_ZONES + ' ord tout'); wZone(a, 'z4'); a.move(kw.id('ord'), wTok(4), 150);
        a.text(kw.id('tout'), wTime(W_OUTROWS.slice(0, 3), '', 'Outbound timeline'));
      }, wait: 3400 },
      { line: N3.at('ship', 'cyc'), say: '<b>Ship</b>: sorted to the carrier’s lane and loaded at ' + hhmm(W_OUT[3]) + ', <b>' + W_BUF + ' minutes</b> before the ' + hhmm(W_CUT) + ' cut-off.', run: function (a) {
        kw.paint(a, W_ZONES + ' ord cut tout'); wZone(a, 'z5'); a.move(kw.id('ord'), wTok(5), 150);
        a.text(kw.id('tout'), wTime(W_OUTROWS, 'Release-to-ship = ' + hhmm(W_OUT[3]) + ' − ' + hhmm(W_OUT[0]) + ' = <b>' + W_R2S + ' min</b>', 'Outbound timeline'));
      }, wait: 3800 },
      { line: N3.at('scan'), say: 'Each move was a <b>scan</b>, so the system always knows where every carton and order is.', run: function (a) {
        kw.paint(a, W_ZONES + ' inb ord moral'); wZone(a, W_ZONES); a.move(kw.id('inb'), wTok(2), 150); a.move(kw.id('ord'), wTok(5), 150);
        a.text(kw.id('inb'), '✓ ' + W_GOT + ' ctn');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'lg-money': {
      facts: [
        ['Shipper (荷主)', 'The company that owns the goods and buys logistics services.'],
        ['Carrier', 'Owns and runs vehicles; prices per trip, distance, weight or parcel.'],
        ['3PL', 'Third-party logistics: runs warehousing (and often transport) for clients under a contract.'],
        ['Forwarder', 'Arranges transport on other firms’ assets, often international; handles bookings and paperwork.'],
        ['Contract logistics', 'Multi-year 3PL deals with rates per pallet, per order and per value-added task.']
      ],
      pitfalls: [
        'Quoting a client on storage only and forgetting handling: a fast-moving client can lose money even with full racks.',
        'Treating labour as fixed: peaks need extra staff, and overtime eats the margin.',
        'Ignoring fuel and wage changes in long contracts: add an index or review clause.'
      ],
      uses: [
        'Pricing a new 3PL contract from expected pallets, orders and lines.',
        'Explaining to a client why their per-order rate rose when their order size fell.',
        'Choosing which client accounts to grow and which to re-price.'
      ],
      interview: [
        { q: 'How does a 3PL make money?', a: 'It charges for storage (per pallet or per m² per period), handling (per order, line or carton) and value-added services, sometimes plus transport. Its main cost is labour, so profit depends on productivity.' },
        { q: 'Why are logistics margins thin?', a: 'Services are easy to compare, buyers re-tender often, and costs such as labour, fuel and rent move with the market. Firms win on reliability and productivity, not on high prices.' }
      ]
    },
    'lg-value-chain': {
      facts: [
        ['First mile', 'From the producer to the first warehouse or hub.'],
        ['Middle mile / line haul', 'Long legs between warehouses and hubs, usually full trucks.'],
        ['Last mile (ラストワンマイル)', 'The final leg to the customer; many stops, small loads.'],
        ['SKU', 'Stock-keeping unit: one product variant tracked on its own (size, flavour, pack).'],
        ['Lead time', 'Time from placing an order to receiving it; the sum of every step.']
      ],
      pitfalls: [
        'Mixing up units: an order for 10 cases is not 10 items. Always state the unit of measure.',
        'Looking only at transport cost and ignoring the cost of holding stock in the DC.',
        'Forgetting the information flow: late or wrong orders cause most delays, not slow trucks.'
      ],
      uses: [
        'Mapping a client’s supply chain before a logistics project.',
        'Finding which leg adds the most lead time or cost.',
        'Agreeing pallet and case quantities with a supplier.'
      ],
      interview: [
        { q: 'What is the difference between the middle mile and the last mile?', a: 'The middle mile moves consolidated loads between facilities, usually in full trucks with few stops. The last mile delivers single orders to many addresses, so it has more stops and a higher cost per item.' },
        { q: 'What is an SKU?', a: 'A stock-keeping unit: the smallest product variant the business tracks separately, such as one flavour and pack size. Stock, prices and locations are kept per SKU.' }
      ]
    },
    'lg-warehouse-flow': {
      facts: [
        ['ASN', 'Advance shipping notice: the supplier’s electronic list of what is on the truck.'],
        ['Put-away (格納)', 'Moving received stock to a storage location and recording it.'],
        ['Dock-to-stock', 'Minutes or hours from arrival until stock is stored and available.'],
        ['Pick face', 'The location pickers take items from, refilled from reserve storage.'],
        ['Cut-off', 'The last time a carrier collects; orders after it ship the next day.']
      ],
      pitfalls: [
        'Receiving without checking against the ASN: shortages are found weeks later and cannot be claimed.',
        'Putting stock away without scanning the location: the stock “disappears”.',
        'Packing in oversized boxes: carriers charge by size, so air costs money.'
      ],
      uses: [
        'Walking a new warehouse and naming each area and flow.',
        'Measuring dock-to-stock to see why new stock is not available to sell.',
        'Planning outbound work backwards from the carrier cut-off.'
      ],
      interview: [
        { q: 'Name the main warehouse processes in order.', a: 'Receive (and check against the ASN), put-away, store, pick, pack and ship. Some sites add value-added services such as labelling or kitting between pick and pack.' },
        { q: 'Why does dock-to-stock time matter?', a: 'Stock that has arrived but is not put away cannot be picked or sold. Long dock-to-stock causes stock-outs while goods sit on the dock.' }
      ]
    }
  });
})();
