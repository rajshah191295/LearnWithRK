/* Supply Chain Management track: Foundations (core) lessons: how supply chains make money, the SCOR view, the bullwhip effect.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their note lines by fixed keys
 * (notes().at), so the Japanese copy stays aligned. Every step paints its full end state (kit().paint shows
 * exactly the listed items), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. CSS: core.css (every class and id starts with scmc-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="scmc-li' + (c ? ' scmc-' + c : '') + '">' + h + '</div>'; };
  var fld = function (k, v) { return '<div class="field"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var seq = function (p, n) { var r = []; for (var k = 0; k < n; k++) r.push(p + k); return r.join(' '); };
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
  /* one lesson's stage kit: every id is scmc-<key>-<k>; paint() shows exactly the listed keys, wires() draws exactly the listed wires */
  var kit = function (key) {
    var all = [], wl = [];
    var id = function (k) { return 'scmc-' + key + '-' + k; };
    var ids = function (on) { return on.split(/\s+/).filter(Boolean).map(id); };
    return {
      id: id,
      box: function (k, x, y, html, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
      },
      /* a bar anchored at its bottom edge (y = bottom), so a height change grows it upwards */
      bar: function (k, x, bottom, w, h, o) {
        o = o || {}; all.push(id(k));
        return I(id(k), x, 0, o.html || '', { w: w, h: h, style: 'top:auto;bottom:' + (450 - bottom) + 'px;' + (o.style || ''), cls: 'scmc-bar ' + (o.cls || '') + ' hidden' });
      },
      wire: function (k, d, o) { wl.push(id(k)); return wire(id(k), d, o || {}); },
      moral: function (text, y) { all.push(id('moral')); return I(id('moral'), 0, y || 400, '<span>' + text + '</span>', { w: 800, cls: 'moral scmc-moral hidden' }); },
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

  /* ======================= 1. How supply chains make (and save) money ======================= */
  var N1 = notes('scm-money', [
    ['h', '# What a supply chain is'],
    ['chain', 'Supplier → factory → DC → retailer → customer'],
    ['flows', 'Goods flow down; orders, data and cash flow back up'],
    ['b1', ''],
    ['h2', '# Kumo Kitchenware, one year (¥ million)'],
    ['pl', 'Revenue 12,000 · cost of goods 8,400 · gross margin 30%'],
    ['inv', 'Inventory 2,100 = 91 days of stock (DIO)'],
    ['c2c', 'Cash-to-cash = DIO + DSO − DPO = 91 + 55 − 52 = 94 days'],
    ['hold', 'Holding stock costs about 20% of its value a year'],
    ['b2', ''],
    ['h3', '# The triangle'],
    ['tri', 'Service level · cost · inventory: push one, the others move'],
    ['b3', ''],
    ['h4', '# The lever'],
    ['lever', '30 fewer days of stock frees 690 and saves 138 a year']
  ]);
  /* Kumo Kitchenware (fictional), one year, ¥ million */
  var M_REV = 12000, M_COGS = 8400, M_INV = 2100, M_AR = 1800, M_AP = 1200;
  var M_GM = M_REV - M_COGS, M_GMP = Math.round(100 * M_GM / M_REV);
  var M_DIO = Math.round(365 * M_INV / M_COGS), M_DSO = Math.round(365 * M_AR / M_REV), M_DPO = Math.round(365 * M_AP / M_COGS);
  var M_C2C = M_DIO + M_DSO - M_DPO;
  var M_HOLD = [['Cost of capital', 8], ['Storage and handling', 5], ['Obsolescence', 4], ['Insurance and loss', 3]];
  var M_HP = sum(M_HOLD.map(function (r) { return r[1]; })), M_HY = M_INV * M_HP / 100;
  var M_CUT = 30, M_FREE = Math.round(M_COGS * M_CUT / 365), M_SAVE = Math.round(M_FREE * M_HP / 100), M_C2C2 = M_C2C - M_CUT;
  if (M_GMP !== 30 || M_DIO !== 91 || M_DSO !== 55 || M_DPO !== 52 || M_C2C !== 94 || M_HP !== 20 || M_HY !== 420 ||
    M_FREE !== 690 || M_SAVE !== 138 || M_C2C2 !== 64) throw new Error('scm-money: data drifted');
  var km = kit('m');
  var M_NODE = [['🏭', 'Supplier', 'steel, coating'], ['⚙️', 'Factory', 'Kumo, Niigata'], ['🏬', 'DC', 'Saitama'], ['🛒', 'Retailer', 'stores, online'], ['🙂', 'Customer', 'buys a pan']];
  var M_NX = [14, 174, 334, 494, 654], M_NW = 132;
  /* cash timeline: days 0..160 → x 70..730 */
  var mX = function (d) { return Math.round(70 + d * 660 / 160); };
  var mSpan = function (k, d0, d1, y, label, tone) {
    return km.box(k, mX(d0), y, '<span>' + label + '</span>', { w: mX(d1) - mX(d0), h: 26, cls: 'scmc-span ' + tone });
  };
  var M_TL = 'tlh axis t0 t1 t2 t3 sp0 sp1 sp2 gap';
  var mTimeline = function (a, dio) {
    a.css(km.id('sp0'), 'width', (mX(dio) - mX(0)) + 'px');
    a.move(km.id('sp1'), mX(dio), 262); a.move(km.id('t2'), mX(dio) - 50, 330);
    a.move(km.id('t3'), mX(dio + M_DSO) - 50, 330);
    a.move(km.id('gap'), mX(M_DPO), 298); a.css(km.id('gap'), 'width', (mX(dio + M_DSO) - mX(M_DPO)) + 'px');
    a.text(km.id('t2'), 'Day ' + dio + '<br>sold');
    a.text(km.id('t3'), 'Day ' + (dio + M_DSO) + '<br>cash in');
    a.text(km.id('gap'), '<span>Cash gap ' + (dio + M_DSO - M_DPO) + ' days</span>');
  };
  S.push({
    level: 'core', id: 'scm-money', title: 'How Supply Chains Make (and Save) Money', pillar: 'Business', file: 'money.md',
    tag: 'A supply chain turns cash into stock and back into cash; the <b>faster and cheaper</b> the loop, the more the business earns.',
    code: N1.code,
    html: svg(
      [0, 1, 2, 3].map(function (k) { return km.wire('g' + k, 'M ' + (M_NX[k] + M_NW + 2) + ' 62 L ' + (M_NX[k + 1] - 4) + ' 62', { cls: 'scmc-wb' }); }).join('') +
      km.wire('cash', 'M 720 112 C 720 150 690 150 600 150 L 160 150 C 90 150 80 150 80 114', { cls: 'scmc-wg' })) +
      M_NODE.map(function (n, k) { return km.box('n' + k, M_NX[k], 26, '<span class="scmc-ico">' + n[0] + '</span><b>' + n[1] + '</b><small>' + n[2] + '</small>', { w: M_NW, h: 84, cls: 'scmc-node blue' }); }).join('') +
      km.box('lg', 250, 156, 'goods go right · orders and cash come back', { w: 300, cls: 'scmc-cap scmc-c' }) +
      km.box('pl', 20, 190, hd('Kumo Kitchenware · one year (¥ million)') + fld('Revenue', num(M_REV)) + fld('Cost of goods sold', num(M_COGS)) + fld('Gross margin', num(M_GM) + ' · ' + M_GMP + '%'), { w: 370, cls: 'card blue scmc-card' }) +
      km.box('inv', 410, 190, hd('Stock on the shelves') + fld('Inventory (¥ million)', num(M_INV)) + fld('Days of inventory (DIO)', M_DIO + ' days') + li('DIO = inventory ÷ cost of goods × 365'), { w: 370, cls: 'card amber scmc-card' }) +
      km.box('tlh', mX(0), 182, 'One pan\'s cash journey, in days', { w: 400, cls: 'scmc-cap' }) +
      km.box('axis', mX(0), 250, '', { w: mX(160) - mX(0), h: 2, cls: 'scmc-tl' }) +
      km.box('t0', mX(0) - 50, 330, 'Day 0<br>goods arrive', { w: 100, cls: 'scmc-ax scmc-c' }) +
      km.box('t1', mX(M_DPO) + 8, 216, 'Day ' + M_DPO + ': pay supplier', { w: 180, cls: 'scmc-ax' }) +
      km.box('t2', mX(M_DIO) - 50, 330, '', { w: 100, cls: 'scmc-ax scmc-c' }) +
      km.box('t3', mX(M_DIO + M_DSO) - 50, 330, '', { w: 100, cls: 'scmc-ax scmc-c' }) +
      mSpan('sp0', 0, M_DIO, 262, 'In stock · DIO ' + M_DIO, 'amber') +
      mSpan('sp1', M_DIO, M_DIO + M_DSO, 262, 'Customer owes · DSO ' + M_DSO, 'blue') +
      mSpan('sp2', 0, M_DPO, 210, 'We owe supplier · DPO ' + M_DPO, 'green') +
      km.box('gap', mX(M_DPO), 298, '', { w: mX(M_DIO + M_DSO) - mX(M_DPO), h: 26, cls: 'scmc-span red' }) +
      km.box('hold', 20, 190, hd('Holding cost: ' + M_HP + '% of inventory a year') + M_HOLD.map(function (r) { return fld(r[0], r[1] + '%'); }).join('') +
        fld('On ¥2,100 million of stock', '¥' + num(M_HY) + ' million'), { w: 400, cls: 'card red scmc-card' }) +
      km.box('hnote', 440, 200, li('Stock hides problems too: late suppliers, bad forecasts and slow lines all look fine while the shelves are full.'), { w: 340, cls: 'scmc-card' }) +
      km.box('v0', 330, 180, '<b>Service</b><small>right product, on time</small>', { w: 140, h: 64, cls: 'scmc-node green' }) +
      km.box('v1', 120, 320, '<b>Cost</b><small>make, buy, ship</small>', { w: 140, h: 64, cls: 'scmc-node purple' }) +
      km.box('v2', 540, 320, '<b>Inventory</b><small>cash on shelves</small>', { w: 140, h: 64, cls: 'scmc-node amber' }) +
      svg(km.wire('e0', 'M 330 230 L 240 318', { marker: 'none', cls: 'scmc-wl' }) + km.wire('e1', 'M 470 230 L 560 318', { marker: 'none', cls: 'scmc-wl' }) + km.wire('e2', 'M 262 352 L 538 352', { marker: 'none', cls: 'scmc-wl' })) +
      km.box('tri', 290, 268, 'More service usually needs more stock or more cost', { w: 220, cls: 'scmc-cap scmc-c' }) +
      km.box('lev', 20, 30, hd('Lever: 30 fewer days of stock, same service') + '<div class="scmc-row">' + fld('Cash freed once (¥ million)', num(M_FREE)) + fld('Holding cost saved a year', num(M_SAVE)) + fld('Cash-to-cash', M_C2C + ' → ' + M_C2C2 + ' days') + '</div>', { w: 760, cls: 'card green scmc-card' }) +
      km.moral('Less stock at the same service = cash and profit'),
    steps: [
      { line: N1.at('h', 'chain'), say: 'A <b>supply chain</b> is every step from raw material to the customer: supplier, factory, distribution centre (DC), retailer.', run: function (a) {
        km.paint(a, seq('n', 5)); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), '', 'scmc-on');
      }, wait: 3600 },
      { line: N1.at('flows'), say: 'Goods move <b>down</b> the chain. Orders, data and cash move <b>back up</b>. Supply chain management (SCM) runs all three flows.', run: function (a) {
        km.paint(a, seq('n', 5) + ' lg'); km.wires(a, 'g0 g1 g2 g3 cash'); km.mark(a, seq('n', 5), '', 'scmc-on');
        a.send(km.id('n4'), km.id('n0'), '¥');
      }, wait: 3600 },
      { line: N1.at('h2', 'pl'), say: 'Kumo Kitchenware (a fictional pan maker) sells <b>¥12,000 million</b> a year. Goods cost ¥8,400 million, so the gross margin is <b>30%</b>.', run: function (a) {
        km.paint(a, seq('n', 5) + ' pl'); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), 'n1', 'scmc-on');
      }, wait: 3800 },
      { line: N1.at('inv'), say: 'But ¥2,100 million sits on shelves as <b>inventory</b>: <b>91 days</b> of stock. That is cash the company cannot use.', run: function (a) {
        km.paint(a, seq('n', 5) + ' pl inv'); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), 'n2', 'scmc-on');
      }, wait: 3800 },
      { line: N1.at('c2c'), say: 'Follow one pan: Kumo pays its supplier on day 52, sells on day 91 and is paid on day 146. The <b>cash-to-cash cycle</b> is 94 days.', run: function (a) {
        km.paint(a, seq('n', 5) + ' ' + M_TL); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), '', 'scmc-on'); mTimeline(a, M_DIO);
      }, wait: 4200 },
      { line: N1.at('hold'), say: 'Stock also costs money to keep: capital, space, obsolescence, insurance. About <b>20% a year</b>, or ¥420 million here.', run: function (a) {
        km.paint(a, seq('n', 5) + ' hold hnote'); km.wires(a, 'g0 g1 g2 g3'); km.mark(a, seq('n', 5), 'n2', 'scmc-on');
      }, wait: 4000 },
      { line: N1.at('h3', 'tri'), say: 'Every supply chain trades off three things: <b>service</b>, <b>cost</b> and <b>inventory</b>. Improve one and you usually pay with another.', run: function (a) {
        km.paint(a, 'v0 v1 v2 tri'); km.wires(a, 'e0 e1 e2'); km.mark(a, 'v0 v1 v2', '', 'scmc-on');
      }, wait: 3800 },
      { line: N1.at('h4', 'lever'), say: 'Good SCM moves the whole triangle. Cut 30 days of stock at the same service and Kumo frees <b>¥690 million</b> once and saves <b>¥138 million</b> a year.', run: function (a) {
        km.paint(a, 'lev ' + M_TL); km.wires(a, ''); km.mark(a, seq('n', 5), '', 'scmc-on'); mTimeline(a, M_DIO - M_CUT);
        a.flash(km.id('sp0'));
      }, wait: 4400 },
      { line: N1.at('lever'), say: 'That is why supply chain is a board topic: the same sales with <b>less cash tied up</b>.', run: function (a) {
        km.paint(a, 'lev ' + M_TL + ' moral'); km.wires(a, ''); km.mark(a, seq('n', 5), '', 'scmc-on'); mTimeline(a, M_DIO - M_CUT);
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. The SCOR view ======================= */
  var N2 = notes('scm-scor', [
    ['h', '# SCOR: a common map of supply chain work'],
    ['plan', 'Plan: balance demand and supply for the whole chain'],
    ['source', 'Source: buy materials and services, manage suppliers'],
    ['make', 'Make: turn materials into products'],
    ['deliver', 'Deliver: take orders, store, ship, invoice'],
    ['return', 'Return: take products back: repair, refurbish, recycle'],
    ['b1', ''],
    ['h2', '# Chain of chains'],
    ['link', 'Your Deliver is your customer\'s Source'],
    ['b2', ''],
    ['h3', '# Newer version (SCOR Digital Standard)'],
    ['ds', 'Orchestrate, Plan, Order, Source, Transform, Fulfill, Return'],
    ['b3', ''],
    ['h4', '# Use it to'],
    ['use', 'Name the process first, then pick the KPI and the fix']
  ]);
  /* Kumo, one month: forecast, capacity, supplier and customer OTIF, returns */
  var C_FC = 10000, C_CAP = 10400, C_SOTIF = 94, C_COTIF = 96, C_RETP = 2;
  var C_UTIL = Math.round(100 * C_FC / C_CAP), C_RET = C_FC * C_RETP / 100;
  if (C_UTIL !== 96 || C_RET !== 200) throw new Error('scm-scor: data drifted');
  var ks = kit('s');
  var C_NODE = [['🏭', 'Supplier'], ['⚙️', 'Kumo factory'], ['🏬', 'Kumo DC'], ['🛒', 'Retailer']];
  var C_X = [30, 220, 410, 600], C_W = 170, C_Y = 150;
  /* process boxes: [key, name, x, w, tone, detail] */
  var C_P = [
    ['source', 'Source', 220, 'amber', 'Buy steel and coating from 3 suppliers', 'Supplier OTIF ' + C_SOTIF + '%'],
    ['make', 'Make', 220, 'purple', 'Two lines press, coat and pack pans', 'Plan ' + num(C_FC) + ' of ' + num(C_CAP) + ' = ' + C_UTIL + '% load'],
    ['deliver', 'Deliver', 410, 'green', 'Orders from 120 retailers, picked and shipped', 'Customer OTIF ' + C_COTIF + '%'],
    ['return', 'Return', 600, 'red', C_RETP + '% come back: repair, resell or recycle', num(C_RET) + ' pans a month']
  ];
  var cCard = function (k) {
    var p = C_P[k];
    return ks.box('p' + k, [30, 230, 430, 590][k], 280, hd(p[1]) + li(p[4]) + li('<b>' + p[5] + '</b>'), { w: [190, 190, 150, 190][k], cls: 'card scmc-card ' + p[3] });
  };
  var C_ALL = seq('n', 4);
  S.push({
    level: 'core', id: 'scm-scor', title: 'The SCOR View: Plan, Source, Make, Deliver, Return', pillar: 'Model', file: 'scor.md',
    tag: 'The SCOR model gives every company the same <b>five boxes</b> of supply chain work, so problems can be named and compared.',
    code: N2.code,
    html: svg(
      [0, 1, 2].map(function (k) { return ks.wire('f' + k, 'M ' + (C_X[k] + C_W + 2) + ' 180 L ' + (C_X[k + 1] - 4) + ' 180', { cls: 'scmc-wb' }); }).join('') +
      ks.wire('ret', 'M 685 222 C 685 262 600 262 500 262 L 200 262 C 120 262 115 250 115 226', { cls: 'scmc-wr' }) +
      [0, 1, 2, 3].map(function (k) { return ks.wire('pl' + k, 'M ' + (C_X[k] + C_W / 2) + ' 94 L ' + (C_X[k] + C_W / 2) + ' 146', { cls: 'scmc-wp scmc-thin' }); }).join('')) +
      ks.box('plan', 30, 30, '<b>PLAN</b> · forecast ' + num(C_FC) + ' pans a month, balanced against capacity ' + num(C_CAP), { w: 740, h: 60, cls: 'scmc-zone blue' }) +
      C_NODE.map(function (n, k) { return ks.box('n' + k, C_X[k], C_Y, '<span class="scmc-ico">' + n[0] + '</span><b>' + n[1] + '</b>', { w: C_W, h: 70, cls: 'scmc-node gray' }); }).join('') +
      C_P.map(function (p, k) { return ks.box('t' + k, [215, 215, 410, 600][k] + (k === 1 ? 88 : 0), 116, p[1], { w: k === 1 ? 82 : 86, cls: 'scmc-tag ' + p[3] }); }).join('') +
      [0, 1, 2, 3].map(cCard).join('') +
      ks.box('cc', 30, 280, hd('Chain of chains') + li('Kumo\'s <b>Deliver</b> is the retailer\'s <b>Source</b>. The supplier has its own Plan, Source, Make and Deliver too.'), { w: 360, cls: 'card blue scmc-card' }) +
      ks.box('ds', 410, 280, hd('SCOR Digital Standard') + li('Newer version (ASCM): <b>Orchestrate, Plan, Order, Source, Transform, Fulfill, Return</b>. Same idea, finer boxes.'), { w: 360, cls: 'card purple scmc-card' }) +
      ks.moral('Name the box first, then the KPI, then the fix'),
    steps: [
      { line: N2.at('h'), say: 'Four players in Kumo\'s chain. SCOR (a model by the industry body ASCM) splits the work into <b>five processes</b>.', run: function (a) {
        ks.paint(a, C_ALL); ks.wires(a, 'f0 f1 f2'); ks.mark(a, C_ALL, '', 'scmc-on');
      }, wait: 3400 },
      { line: N2.at('plan'), say: '<b>Plan</b> sits on top: it balances demand (10,000 pans) against supply (capacity 10,400) for the whole chain.', run: function (a) {
        ks.paint(a, C_ALL + ' plan'); ks.wires(a, 'f0 f1 f2 pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, '', 'scmc-on'); ks.mark(a, 'plan', 'plan', 'scmc-on');
      }, wait: 3800 },
      { line: N2.at('source'), say: '<b>Source</b> buys materials and manages suppliers. One KPI: supplier on-time-in-full (OTIF) of <b>94%</b>.', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 p0'); ks.wires(a, 'f0 f1 f2 pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, 'n0 n1', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
        a.send(ks.id('n0'), ks.id('n1'), 'steel');
      }, wait: 3800 },
      { line: N2.at('make'), say: '<b>Make</b> turns materials into pans. The plan loads the lines to <b>96%</b> of capacity.', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 p0 p1'); ks.wires(a, 'f0 f1 f2 pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, 'n1', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
      }, wait: 3600 },
      { line: N2.at('deliver'), say: '<b>Deliver</b> takes orders, stores, picks and ships. Retailers get <b>96%</b> of orders on time and in full.', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 p0 p1 p2'); ks.wires(a, 'f0 f1 f2 pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, 'n2 n3', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
        a.send(ks.id('n2'), ks.id('n3'), 'pans');
      }, wait: 3800 },
      { line: N2.at('return'), say: '<b>Return</b> runs backwards: 2% of pans (<b>200</b> a month) come back to be repaired, resold or recycled.', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 t3 p0 p1 p2 p3'); ks.wires(a, 'f0 f1 f2 ret pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, 'n3 n0', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
      }, wait: 3800 },
      { line: N2.at('h2', 'link'), say: 'Each company runs its own five boxes. Kumo\'s <b>Deliver</b> is the retailer\'s <b>Source</b>: a chain of chains.', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 t3 cc'); ks.wires(a, 'f0 f1 f2 ret'); ks.mark(a, C_ALL, 'n2 n3', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
      }, wait: 3800 },
      { line: N2.at('h3', 'ds'), say: 'The newer <b>SCOR Digital Standard</b> splits the work more finely, but the idea is the same: shared names for shared work.', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 t3 cc ds'); ks.wires(a, 'f0 f1 f2 ret'); ks.mark(a, C_ALL, '', 'scmc-on'); ks.mark(a, 'plan', '', 'scmc-on');
      }, wait: 3800 },
      { line: N2.at('h4', 'use'), say: 'In a project, first say <b>which box</b> hurts. "Late deliveries" may really be a Source or a Plan problem.', run: function (a) {
        ks.paint(a, C_ALL + ' plan t0 t1 t2 t3 p0 p1 p2 p3 moral'); ks.wires(a, 'f0 f1 f2 ret pl0 pl1 pl2 pl3'); ks.mark(a, C_ALL, '', 'scmc-on'); ks.mark(a, 'plan', 'plan', 'scmc-on');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The bullwhip effect ======================= */
  var N3 = notes('scm-bullwhip', [
    ['h', '# The bullwhip effect'],
    ['what', 'Small changes in shopper demand grow into big swings upstream'],
    ['b1', ''],
    ['h2', '# The rule each player uses'],
    ['rule', 'order = demand seen + half of the latest change (to rebuild stock)'],
    ['shop', 'Shoppers: 100 a week, then 120 from week 5 (+20%)'],
    ['store', 'Store orders peak at 130 (+30%)'],
    ['whole', 'Wholesaler orders peak at 145, then dip'],
    ['fact', 'Factory plans peak at 168 (+68%), then drop to 100'],
    ['b2', ''],
    ['h3', '# Four causes'],
    ['c1', '- Forecasting from orders, not real sales'],
    ['c2', '- Order batching (one big order a month)'],
    ['c3', '- Price promotions (buy ahead, then nothing)'],
    ['c4', '- Shortage gaming (order extra when supply is rationed)'],
    ['b3', ''],
    ['h4', '# Cures'],
    ['cure', 'Share sales data (POS), smaller frequent orders, stable prices, fair allocation']
  ]);
  /* shopper demand, weeks 1-10, and the ordering rule: order_t = seen_t + 0.5 × (seen_t − seen_{t−1}) */
  var B_SHOP = [100, 100, 100, 100, 120, 120, 120, 120, 120, 120], B_K = 0.5;
  var bOrders = function (seen) { return seen.map(function (v, t) { return v + B_K * (v - (t ? seen[t - 1] : v)); }); };
  var B_ROWS = [B_SHOP];
  for (var bt = 0; bt < 3; bt++) B_ROWS.push(bOrders(B_ROWS[bt]));
  var B_PEAK = B_ROWS.map(function (r) { return Math.max.apply(null, r); });
  var B_LOW = B_ROWS.map(function (r) { return Math.min.apply(null, r.slice(4)); });
  var B_PCT = B_PEAK.map(function (p) { return Math.round(p - 100); });
  var B_NEXT = Math.max.apply(null, bOrders(B_ROWS[3]));
  if (B_PEAK.join() !== '120,130,145,167.5' || B_PCT.join() !== '20,30,45,68' || B_LOW[3] !== 100 || Math.round(B_NEXT) !== 201) throw new Error('scm-bullwhip: data drifted');
  var kb = kit('b');
  var B_NAME = [['🙂', 'Shoppers buy'], ['🛒', 'Store orders'], ['📦', 'Wholesaler orders'], ['⚙️', 'Factory plans']];
  var B_TONE = ['green', 'blue', 'amber', 'red'];
  var B_Y0 = 22, B_RH = 88, B_BX = 168, B_BW = 34, B_GAP = 10;
  var bH = function (v) { return Math.round((v - 40) * 0.6); };   /* axis starts at 40 units: 100 → 36 px, 168 → 77 px */
  var bBottom = function (r) { return B_Y0 + B_RH * r + 74; };
  var bBars = function (r) {
    return B_ROWS[r].map(function (v, t) { return kb.bar('r' + r + 'b' + t, B_BX + t * (B_BW + B_GAP), bBottom(r), B_BW, bH(v), { cls: B_TONE[r] }); }).join('');
  };
  var bIds = function (r) { return seq('r' + r + 'b', 10) + ' lab' + r + ' base' + r; };
  /* set row r bars to the values in vals */
  var bSet = function (a, r, vals) { vals.forEach(function (v, t) { kb.h(a, 'r' + r + 'b' + t, bH(v)); }); };
  var bReset = function (a) { bSet(a, 3, B_ROWS[3]); a.text(kb.id('pk3'), 'peak <b>+' + B_PCT[3] + '%</b>'); };
  S.push({
    level: 'core', id: 'scm-bullwhip', title: 'The Bullwhip Effect', pillar: 'Dynamics', file: 'bullwhip.md',
    tag: 'A <b>20% rise</b> at the till becomes a <b>68% swing</b> at the factory, because every player reacts to the orders it sees.',
    code: N3.code,
    html: B_NAME.map(function (n, r) {
      return kb.box('lab' + r, 14, B_Y0 + B_RH * r + 20, '<span class="scmc-ico">' + n[0] + '</span> <b>' + n[1] + '</b>', { w: 146, cls: 'scmc-blab' }) +
        kb.box('base' + r, B_BX - 4, bBottom(r), '', { w: 10 * (B_BW + B_GAP), h: 2, cls: 'scmc-tl' }) + bBars(r) +
        kb.box('pk' + r, 620, B_Y0 + B_RH * r + 24, 'peak <b>+' + B_PCT[r] + '%</b>', { w: 160, cls: 'scmc-tag ' + B_TONE[r] });
    }).join('') +
      kb.box('wk', B_BX, 4, 'week 1 → 10 · units per week (axis starts at 40)', { w: 440, cls: 'scmc-ax' }) +
      kb.box('cause', 168, 200, hd('Why it happens') + li('<b>Forecasting from orders</b>, not from real sales') + li('<b>Order batching</b>: one big order a month') +
        li('<b>Price promotions</b>: buy ahead, then nothing') + li('<b>Shortage gaming</b>: order extra when supply is rationed'), { w: 440, cls: 'card red scmc-card' }) +
      kb.box('cure', 168, 200, hd('Cures') + li('Share <b>point-of-sale (POS) data</b> with every tier', 'ok') + li('<b>Smaller, more frequent</b> orders', 'ok') +
        li('<b>Stable prices</b> instead of deep promotions', 'ok') + li('<b>Fair allocation</b> by past sales in a shortage', 'ok'), { w: 440, cls: 'card green scmc-card' }) +
      kb.moral('Share real demand, or every tier amplifies the noise'),
    steps: [
      { line: N3.at('h', 'what'), say: 'Four players pass orders up the chain. Watch what one change in shopper demand does to each of them.', run: function (a) {
        kb.paint(a, 'lab0 lab1 lab2 lab3 base0 base1 base2 base3 wk'); bReset(a);
      }, wait: 3200 },
      { line: N3.at('shop'), say: 'Shoppers buy <b>100</b> pans a week. From week 5 they buy <b>120</b>: a steady 20% rise.', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' lab1 lab2 lab3 base1 base2 base3 pk0'); bReset(a);
      }, wait: 3600 },
      { line: N3.at('h2', 'rule', 'store'), say: 'The store orders what it sold <b>plus half the change</b>, to rebuild its buffer. Its order peaks at <b>130</b>.', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(1) + ' lab2 lab3 base2 base3 pk0 pk1'); bReset(a);
      }, wait: 3800 },
      { line: N3.at('whole'), say: 'The wholesaler sees only the store\'s orders, not the shoppers. Same rule: it orders <b>145</b>, then dips below 120.', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(1) + ' ' + bIds(2) + ' lab3 base3 pk0 pk1 pk2'); bReset(a);
      }, wait: 3800 },
      { line: N3.at('fact'), say: 'The factory plans <b>168</b> (+68%), then drops back to 100. A 20% change at the till became a 68% swing.', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(1) + ' ' + bIds(2) + ' ' + bIds(3) + ' pk0 pk1 pk2 pk3'); bReset(a); a.flash(kb.id('pk3'));
      }, wait: 4000 },
      { line: N3.at('fact'), say: 'One tier further, the factory\'s supplier would see <b>+101%</b>. Overtime, then idle lines; full warehouses, then shortages.', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(1) + ' ' + bIds(2) + ' ' + bIds(3) + ' pk0 pk1 pk2 pk3'); bReset(a);
      }, wait: 3800 },
      { line: N3.at('h3', 'c1', 'c2', 'c3', 'c4'), say: 'Four classic causes. The first is the one you just saw: each tier <b>forecasts from orders</b> instead of real sales.', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' lab3 base3 pk0 cause'); bReset(a);
      }, wait: 4200 },
      { line: N3.at('h4', 'cure'), say: 'Now the factory plans from <b>shoppers\' sales data</b> (POS). Its swing shrinks to the real +20%.', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(3) + ' pk0 pk3 cure'); bSet(a, 3, B_SHOP); a.text(kb.id('pk3'), 'peak <b>+' + B_PCT[0] + '%</b>');
      }, wait: 4200 },
      { line: N3.at('cure'), say: 'The bullwhip is an <b>information problem</b>, not a demand problem: share real demand and the chain calms down.', run: function (a) {
        kb.paint(a, 'wk ' + bIds(0) + ' ' + bIds(3) + ' pk0 pk3 cure moral'); bSet(a, 3, B_SHOP); a.text(kb.id('pk3'), 'peak <b>+' + B_PCT[0] + '%</b>');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scm-money': {
      facts: [
        ['DIO', 'Days inventory outstanding: inventory ÷ cost of goods sold × 365.'],
        ['DSO', 'Days sales outstanding: receivables ÷ revenue × 365; how long customers take to pay.'],
        ['DPO', 'Days payables outstanding: payables ÷ cost of goods sold × 365; how long you take to pay suppliers.'],
        ['Cash-to-cash cycle', 'DIO + DSO − DPO: days between paying for materials and being paid for the product.'],
        ['Holding cost', 'Yearly cost of keeping stock, often quoted as 15–30% of its value.']
      ],
      pitfalls: [
        'Cutting stock without fixing the cause: service drops and the stock comes back.',
        'Squeezing suppliers on payment terms to improve DPO: the cost often returns in prices or failures.',
        'Measuring inventory in units only: the cash view (value and days) is what finance and the board see.'
      ],
      uses: [
        'Building the business case for a planning project: cash freed and holding cost saved.',
        'Comparing two plants or two years by days of inventory instead of raw values.',
        'Explaining to sales why "just keep more stock" is not free.'
      ],
      interview: [
        { q: 'What is the cash-to-cash cycle and why does it matter?', a: 'DIO + DSO − DPO: how many days cash is tied up between paying suppliers and collecting from customers. A shorter cycle means the same sales need less working capital.' },
        { q: 'Name the three things a supply chain trades off.', a: 'Service level, cost and inventory. Better planning and information can improve all three at once instead of trading one for another.' }
      ]
    },
    'scm-scor': {
      facts: [
        ['SCOR', 'Supply Chain Operations Reference model, maintained by the industry body ASCM.'],
        ['Plan / Source / Make / Deliver / Return', 'The five classic SCOR processes; Enable covers the supporting rules and data.'],
        ['SCOR Digital Standard', 'The newer version: Orchestrate, Plan, Order, Source, Transform, Fulfill, Return.'],
        ['OTIF', 'On time, in full: the share of orders that arrive on the promised day with every line complete.'],
        ['Reverse logistics', 'The Return flow: collecting, inspecting and reusing or recycling goods.']
      ],
      pitfalls: [
        'Treating SCOR as a software design: it is a shared vocabulary and metric set, not a system.',
        'Forgetting Return: returns can be several percent of volume and cost real money.',
        'Blaming Deliver for late orders when the root cause sits in Plan or Source.'
      ],
      uses: [
        'Mapping a client\'s current processes onto the five boxes before a workshop.',
        'Benchmarking KPIs such as OTIF or cash-to-cash against peers.',
        'Agreeing who owns which process in a new organisation design.'
      ],
      interview: [
        { q: 'What are the SCOR processes?', a: 'Plan, Source, Make, Deliver and Return, with Enable for the supporting rules and data. The newer Digital Standard uses Orchestrate, Plan, Order, Source, Transform, Fulfill and Return.' },
        { q: 'Why is the supply chain called a chain of chains?', a: 'Every company runs its own plan, source, make and deliver. One company\'s Deliver is the next company\'s Source, so problems and delays pass along the links.' }
      ]
    },
    'scm-bullwhip': {
      facts: [
        ['Bullwhip effect', 'Order swings grow at each step up the chain, even when end demand is steady.'],
        ['POS data', 'Point-of-sale data: what shoppers really bought, by store and day.'],
        ['VMI', 'Vendor-managed inventory: the supplier sees the customer\'s stock and sales and decides the refill.'],
        ['Beer game', 'A classroom simulation (from MIT) where teams feel the bullwhip for themselves.'],
        ['EDLP', 'Everyday low price: stable prices instead of deep promotions, which smooths demand.']
      ],
      pitfalls: [
        'Reacting to every order change as if it were real demand.',
        'Running big promotions without telling the supply side, then blaming the forecast.',
        'Sharing data but not using it: the factory must plan from POS, not only receive it.'
      ],
      uses: [
        'Explaining to management why the factory swings between overtime and idle time.',
        'Making the case for sharing sales data with key suppliers.',
        'Choosing order frequency and promotion rules in a retail chain.'
      ],
      interview: [
        { q: 'What causes the bullwhip effect?', a: 'Forecasting from orders instead of real demand, order batching, price promotions and shortage gaming. Long lead times make all four worse.' },
        { q: 'How do you reduce it?', a: 'Share real demand (POS) with every tier, order smaller amounts more often, keep prices stable, shorten lead times and allocate fairly in shortages.' }
      ]
    }
  });
})();
