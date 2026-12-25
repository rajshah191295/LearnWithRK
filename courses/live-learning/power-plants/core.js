/* Power Generation & Power Plants track: Foundations lessons (level 'core'):
 * the value chain and how a generator earns, how a thermal plant works, nuclear and hydro.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key, and steps
 * point at lines by key (so the Japanese copy stays aligned).
 * Every step paints its full end state: lesson() works out, for every step, the complete state of every
 * item it ever changes (text, tone, CSS) and the exact set of visible items and drawn wires, so a deep
 * link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if they drift.
 * All companies, plants and figures are fictional examples. Every class and id starts with tpowerplant-
 * (CSS: core.css holds the shared classes used by all four levels). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'tpowerplant-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="tpowerplant-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('power-plants ' + o.id + ': no note line ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('power-plants ' + o.id + ': duplicate item ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('power-plants ' + o.id + ': unknown ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    /* start state of everything any step changes */
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('power-plants ' + o.id + ': no start value for ' + k + ' ' + p);
          st[k].css[p] = o.css0[k][p];
        });
      });
    });
    var steps = o.steps.map(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { st[k].html = s.set[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { st[k].tone = s.tone[k]; });
      Object.keys(s.css || {}).forEach(function (k) { Object.keys(s.css[k]).forEach(function (p) { st[k].css[p] = s.css[k][p]; }); });
      var snap = JSON.parse(JSON.stringify(st)), changed = s.set || {};
      var on = list(s.on, names, 'item'), won = list(s.w, wids, 'wire'), fl = list(s.flash, names, 'item');
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      (s.send || []).forEach(function (x) { need(x[0], names, 'item'); need(x[1], names, 'item'); });
      return {
        line: [].concat(s.k).map(at), say: s.say, wait: s.wait || 3800,
        run: function (a) {
          Object.keys(snap).forEach(function (k) {
            var v = snap[k], id = pre + k;
            if (v.html !== undefined) { if (changed[k] !== undefined && !a.instant) a.set(id, v.html); else a.text(id, v.html); }
            if (v.tone !== undefined) { a.rm(id, TONES); if (v.tone) a.add(id, v.tone); }
            if (v.css) Object.keys(v.css).forEach(function (p) { a.css(id, p, v.css[p]); });
          });
          if (off.length) a.hide(off);
          if (on.length) a.show(on);
          wids.forEach(function (w) { if (won.indexOf(pre + w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
          if (fl.length) a.flash(fl);
          (s.send || []).forEach(function (x) { a.send(pre + x[0], pre + x[1], x[2]); });
        }
      };
    });
    return { level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.map(function (n) { return n[1]; }).join('\n'), html: html, steps: steps };
  }

  var S = [];

  /* ======================= 1. The value chain and how a generator earns ======================= */
  /* [name, what] of each link in the chain */
  var VC = [['Fuel', 'LNG · coal · uranium'], ['Generation', 'power plants'], ['Transmission', 'high-voltage lines'],
    ['Distribution', 'local lines'], ['Retail', 'bills &amp; contracts'], ['Customer', 'homes &amp; factories']];
  var VC_MW = 500, VC_H = 10, VC_MWH = VC_MW * VC_H;
  /* merit order, cheapest running cost first: [name, MW, running cost ¥/kWh] (fictional region) */
  var MO = [['Solar &amp; wind', 1200, 0], ['Nuclear', 1000, 2], ['Coal', 1500, 6], ['LNG CCGT', 2000, 9], ['Oil peaker', 800, 20]];
  var MO_X = 80, MO_BASE = 390, MO_SX = 0.1, MO_SY = 10;
  var moCum = [], c = 0;
  MO.forEach(function (u) { moCum.push(c); c += u[1]; });
  var MO_TOTAL = c;
  var marginal = function (demand) { for (var k = 0; k < MO.length; k++) if (moCum[k] + MO[k][1] >= demand) return k; throw new Error('merit order: demand too high'); };
  var D1 = 5000, D2 = 6000, M1 = marginal(D1), M2 = marginal(D2);
  var P1 = MO[M1][2], P2 = MO[M2][2];
  var COAL = 2, COAL_MW = MO[COAL][1];
  /* coal margin per hour in yen: (price − cost) ¥/kWh × MW × 1,000 kWh/MWh */
  var CM1 = (P1 - MO[COAL][2]) * COAL_MW * 1000, CM2 = (P2 - MO[COAL][2]) * COAL_MW * 1000;
  if (VC_MWH !== 5000 || MO_TOTAL !== 6500 || M1 !== 3 || M2 !== 4 || P1 !== 9 || P2 !== 20 || CM1 !== 4500000 || CM2 !== 21000000) throw new Error('pp-value-chain: data drifted');
  var moBar = function (k) {
    var h = Math.max(4, MO[k][2] * MO_SY);
    return ['mo' + k, MO_X + Math.round(moCum[k] * MO_SX), MO_BASE - h, Math.round(MO[k][1] * MO_SX) - 2, h, 'tpowerplant-col gray', ''];
  };
  var moLab = function (k) {
    return ['ml' + k, MO_X + Math.round(moCum[k] * MO_SX), MO_BASE + 4, Math.round(MO[k][1] * MO_SX) - 2, 0, 'tpowerplant-axl',
      MO[k][0] + '<br><b>¥' + MO[k][2] + '</b>'];
  };
  var demX = function (d) { return (MO_X + Math.round(d * MO_SX)) + 'px'; };
  var VC_ITEMS = VC.map(function (v, k) { return ['n' + k, 14 + k * 131, 30, 118, 58, 'tpowerplant-node gray', v[0] + '<small>' + v[1] + '</small>']; });
  var VC_WIRES = VC.slice(0, 5).map(function (v, k) { var x = 14 + k * 131 + 118; return ['w' + k, 'M ' + x + ' 59 L ' + (x + 12) + ' 59', '']; });
  var CHAIN = 'n0 n1 n2 n3 n4 n5', CW = 'w0 w1 w2 w3 w4';
  var BARS = 'mo0 mo1 mo2 mo3 mo4 ml0 ml1 ml2 ml3 ml4 axis';
  S.push(lesson({
    level: 'core', id: 'pp-value-chain', pre: 'c1', title: 'From Fuel to Socket: How a Power Plant Earns', pillar: 'Business', file: 'value-chain.md',
    tag: 'Plants make the <b>kWh</b>, grids move them, retailers sell them; a plant earns when it is <b>cheap enough to run</b> and <b>available</b> when needed.',
    notes: [
      ['h1', '# The electricity value chain'],
      ['v1', 'Fuel → generation → transmission → distribution → retail → customer'],
      ['v2', 'Generators make the kWh; grids move them; retailers sell them'],
      ['b1', ''],
      ['h2', '# kW vs kWh'],
      ['p1', 'kW / MW = power: how fast energy flows right now'],
      ['p2', 'kWh / MWh = energy: power × hours'],
      ['p3', '500 MW for 10 hours = 5,000 MWh'],
      ['b2', ''],
      ['h3', '# How a generator earns money'],
      ['m1', 'Energy: sell MWh on the market or under contract'],
      ['m2', 'Capacity: be paid for being available at the peak'],
      ['m3', 'Balancing: hold reserves the grid can call on'],
      ['b3', ''],
      ['h4', '# Merit order'],
      ['o1', 'The cheapest running cost is dispatched first'],
      ['o2', 'The last unit needed sets the market price'],
      ['o3', 'Margin per kWh = price − running cost'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'A plant earns by being cheap enough to run and available when needed']
    ],
    items: VC_ITEMS.concat([
      ['info', 40, 130, 720, 0, 'card blue tpowerplant-box', ''],
      ['kw', 50, 120, 320, 0, 'card amber tpowerplant-box', hd('Power (kW, MW)') + '<div class="tpowerplant-big">' + VC_MW + ' MW</div>' + li('how fast energy flows <b>right now</b>, like the speed of a car')],
      ['kwh', 430, 120, 320, 0, 'card green tpowerplant-box', hd('Energy (kWh, MWh)') + '<div class="tpowerplant-big">' + fmt(VC_MWH) + ' MWh</div>' + li(VC_MW + ' MW × ' + VC_H + ' h: like the distance the car covers')],
      ['ebar', 430, 300, 0, 26, 'tpowerplant-bar green', ''],
      ['eax', 430, 332, 320, 0, 'tpowerplant-axl', '0 h → ' + VC_H + ' h of running'],
      ['r0', 30, 120, 236, 0, 'card green tpowerplant-box', hd('1 · Energy') + li('Sell <b>MWh</b>: on the wholesale market or under a contract') + li('paid per kWh made')],
      ['r1', 282, 120, 236, 0, 'card blue tpowerplant-box', hd('2 · Capacity') + li('Be <b>available</b> at the yearly peak') + li('paid per kW kept ready, even if not used')],
      ['r2', 534, 120, 236, 0, 'card purple tpowerplant-box', hd('3 · Balancing') + li('Hold <b>reserves</b> the grid can call in seconds or minutes') + li('paid for flexibility')],
      ['axis', MO_X - 4, MO_BASE, MO_TOTAL * MO_SX + 8, 2, 'tpowerplant-axis', ''],
      ['ytitle', 372, 150, 136, 0, 'tpowerplant-cap', 'bar height = running cost (¥/kWh) · width = MW'],
      ['dem', 0, 130, 3, MO_BASE - 130, 'tpowerplant-vline', '<span>demand ' + fmt(D1) + ' MW</span>'],
      ['price', 90, 96, 240, 0, 'card amber tpowerplant-box', ''],
      ['marg', 90, 222, 240, 0, 'card green tpowerplant-box', ''],
      ['moral', 0, 20, 800, 0, 'moral tpowerplant-moral', '<span>Cheap to run + available at the peak = a plant that earns</span>']
    ]).concat(MO.map(function (u, k) { return moBar(k); })).concat(MO.map(function (u, k) { return moLab(k); })),
    wires: VC_WIRES,
    css0: { ebar: { width: '0px' }, dem: { left: demX(D1) } },
    steps: [
      { k: ['h1', 'v1'], say: 'Electricity reaches your socket through a <b>value chain</b>: fuel, generation, transmission, distribution, retail, and finally the customer.',
        on: CHAIN + ' info', w: CW,
        set: { info: hd('One chain, many companies') + li('Each link is a different job, and often a different company.') + li('This track is about the <b>generation</b> link: the power plants.') } },
      { k: 'v2', say: '<b>Generators</b> make the kWh, the <b>grid</b> companies move them over wires, and <b>retailers</b> sell them on a bill.',
        on: CHAIN + ' info', w: CW, tone: { n1: 'green', n2: 'blue', n3: 'blue', n4: 'purple' },
        set: { info: hd('Who does what') + li('<b>Generation</b> (green): competes to sell energy.') + li('<b>Grid</b> (blue): wires, a regulated business that every generator and retailer uses.') + li('<b>Retail</b> (purple): competes for customers and sends the bill.') } },
      { k: ['h2', 'p1'], say: '<b>Power</b>, in kW or MW, is how fast energy flows right now. A large unit might run at <b>' + VC_MW + ' MW</b>.',
        on: 'kw', flash: 'kw' },
      { k: ['p2', 'p3'], say: '<b>Energy</b>, in kWh or MWh, is power × time: ' + VC_MW + ' MW for ' + VC_H + ' hours makes <b>' + fmt(VC_MWH) + ' MWh</b>. Plants are paid mostly for energy.',
        on: 'kw kwh ebar eax', css: { ebar: { width: '320px' } }, send: [['kw', 'kwh', 'MW × h']] },
      { k: ['h3', 'm1', 'm2', 'm3'], say: 'A generator has up to <b>three income streams</b>: energy sold, capacity kept ready for the peak, and balancing reserves.',
        on: 'r0 r1 r2' },
      { k: ['h4', 'o1'], say: 'Which plants run? The grid uses them in <b>merit order</b>: cheapest running cost first. Wind and solar cost almost nothing to run; oil the most.',
        on: BARS + ' ytitle', tone: { mo0: 'green', mo1: 'purple', mo2: 'gray', mo3: 'blue', mo4: 'red' } },
      { k: 'o2', say: 'At ' + fmt(D1) + ' MW of demand, the last unit needed is <b>' + MO[M1][0] + '</b>, so it sets the price: <b>¥' + P1 + '/kWh</b>. Units to the right stay off.',
        on: BARS + ' ytitle dem price', css: { dem: { left: demX(D1) } }, tone: { mo4: 'gray' },
        set: { price: hd('Market price') + '<div class="tpowerplant-big">¥' + P1 + '/kWh</div>' + li('set by <b>' + MO[M1][0] + '</b>, the last unit needed') } },
      { k: 'o3', say: 'Every unit that runs is paid that price. Coal costs ¥' + MO[COAL][2] + ', so it earns <b>¥' + (P1 - MO[COAL][2]) + '/kWh</b>: about <b>¥' + (CM1 / 1e6) + ' million an hour</b> on ' + fmt(COAL_MW) + ' MW.',
        on: BARS + ' ytitle dem price marg', flash: 'mo2', tone: { mo2: 'amber' },
        set: { marg: hd('Coal margin') + li('¥' + P1 + ' − ¥' + MO[COAL][2] + ' = <b>¥' + (P1 - MO[COAL][2]) + '/kWh</b>') + li('× ' + fmt(COAL_MW) + ' MW = <b>¥' + (CM1 / 1e6) + 'M per hour</b>') } },
      { k: ['h5', 't1'], say: 'At the evening peak demand reaches ' + fmt(D2) + ' MW: the <b>' + MO[M2][0] + '</b> is needed, the price jumps to ¥' + P2 + ', and coal earns ¥' + (CM2 / 1e6) + 'M an hour. Being available at the peak pays.',
        on: BARS + ' ytitle dem price marg moral', css: { dem: { left: demX(D2) } }, tone: { mo4: 'red' },
        set: { dem: '<span>peak ' + fmt(D2) + ' MW</span>',
          price: hd('Peak price') + '<div class="tpowerplant-big">¥' + P2 + '/kWh</div>' + li('set by the <b>' + MO[M2][0] + '</b>'),
          marg: hd('Coal margin at the peak') + li('¥' + P2 + ' − ¥' + MO[COAL][2] + ' = <b>¥' + (P2 - MO[COAL][2]) + '/kWh</b>') + li('× ' + fmt(COAL_MW) + ' MW = <b>¥' + (CM2 / 1e6) + 'M per hour</b>') },
        wait: 4600 }
    ]
  }));

  /* ======================= 2. How a thermal plant makes electricity ======================= */
  /* where 100 units of fuel energy go in an example steam (coal) unit, and the combined-cycle comparison */
  var TH = [['Electricity', 40, 'green'], ['Cooling water (condenser)', 50, 'blue'], ['Stack &amp; other losses', 10, 'gray']];
  var TH_IN = sum(TH.map(function (t) { return t[1]; }));
  var EFF_ST = TH[0][1], EFF_CC = 60;
  var HR_ST = Math.round(3600 * 100 / EFF_ST), HR_CC = Math.round(3600 * 100 / EFF_CC);
  var SAVE = Math.round(100 * (1 - HR_CC / HR_ST));
  if (TH_IN !== 100 || HR_ST !== 9000 || HR_CC !== 6000 || SAVE !== 33) throw new Error('pp-thermal: data drifted');
  var TH_X = 80, TH_SX = 6.4;
  var thx = [], tx = TH_X;
  TH.forEach(function (t) { thx.push(tx); tx += t[1] * TH_SX; });
  var SCHEME = 'fuel boiler turb gen grid cond fpump sea';
  S.push(lesson({
    level: 'core', id: 'pp-thermal', pre: 'c2', title: 'How a Thermal Plant Makes Electricity', pillar: 'Thermal', file: 'thermal.md',
    tag: 'Fire makes <b>steam</b>, steam spins a <b>turbine</b>, the turbine turns a <b>generator</b>; how much fuel each kWh needs is the plant\'s <b>efficiency</b>.',
    notes: [
      ['h1', '# Thermal plant: heat → steam → spin → power'],
      ['s1', '1. Burn fuel (coal, LNG, oil) in a boiler'],
      ['s2', '2. Boiler water turns into high-pressure steam'],
      ['s3', '3. The steam spins the turbine'],
      ['s4', '4. The turbine turns the generator: electricity'],
      ['s5', '5. The condenser turns steam back into water (sea-water cooled)'],
      ['s6', '6. The feed pump returns the water to the boiler: a closed loop'],
      ['b1', ''],
      ['h2', '# Where the energy goes (example steam unit)'],
      ['e1', '100 units of fuel energy in'],
      ['e2', 'about 40 leave as electricity'],
      ['e3', 'most of the rest leaves in the cooling water'],
      ['e4', 'some leaves up the stack'],
      ['b2', ''],
      ['h3', '# Combined cycle (CCGT)'],
      ['c1', 'A gas turbine burns gas and drives a generator'],
      ['c2', 'Its hot exhaust makes steam for a second turbine'],
      ['c3', 'Two turbines from one fuel: about 60% efficiency'],
      ['b3', ''],
      ['h4', '# Takeaway'],
      ['t1', 'Every thermal plant turns heat into spin; efficiency sets the fuel cost']
    ],
    items: [
      ['fuel', 40, 46, 180, 0, 'tpowerplant-tag amber', 'fuel: coal · LNG · oil'],
      ['boiler', 50, 110, 150, 150, 'tpowerplant-node red', 'Boiler<small>burns fuel, boils water</small>'],
      ['turb', 300, 125, 150, 80, 'tpowerplant-node amber', 'Steam turbine<small>steam → spin</small>'],
      ['gen', 520, 125, 130, 80, 'tpowerplant-node green', 'Generator<small>spin → electricity</small>'],
      ['grid', 690, 145, 96, 0, 'tpowerplant-tag green', 'to the grid'],
      ['cond', 300, 290, 150, 70, 'tpowerplant-node blue', 'Condenser<small>steam → water</small>'],
      ['fpump', 60, 330, 130, 54, 'tpowerplant-node gray', 'Feed pump<small>water → boiler</small>'],
      ['sea', 490, 300, 170, 0, 'tpowerplant-tag blue', 'sea water in / out (cooling)'],
      ['label', 300, 60, 380, 0, 'tpowerplant-cap', ''],
      ['ein', TH_X, 150, 100 * TH_SX, 40, 'tpowerplant-bar amber', 'fuel energy in: ' + TH_IN],
      ['es0', thx[0], 240, TH[0][1] * TH_SX, 40, 'tpowerplant-bar green', TH[0][1]],
      ['es1', thx[1], 240, TH[1][1] * TH_SX, 40, 'tpowerplant-bar blue', TH[1][1]],
      ['es2', thx[2], 240, TH[2][1] * TH_SX, 40, 'tpowerplant-bar gray', TH[2][1]],
      ['el0', thx[0], 288, TH[0][1] * TH_SX, 0, 'tpowerplant-axl', TH[0][0]],
      ['el1', thx[1], 288, TH[1][1] * TH_SX, 0, 'tpowerplant-axl', TH[1][0]],
      ['el2', thx[2] - 60, 288, TH[2][1] * TH_SX + 60, 0, 'tpowerplant-axl', TH[2][0]],
      ['enote', TH_X, 340, 100 * TH_SX, 0, 'card gray tpowerplant-box', ''],
      ['gt', 50, 120, 160, 74, 'tpowerplant-node red', 'Gas turbine<small>burns gas, spins</small>'],
      ['ga', 50, 270, 160, 52, 'tpowerplant-node green', 'Generator A'],
      ['hrsg', 290, 120, 170, 74, 'tpowerplant-node amber', 'Heat-recovery boiler<small>hot exhaust → steam</small>'],
      ['st', 550, 120, 160, 74, 'tpowerplant-node amber', 'Steam turbine<small>steam → spin</small>'],
      ['gb', 550, 270, 160, 52, 'tpowerplant-node green', 'Generator B'],
      ['cmp', 270, 250, 230, 0, 'card green tpowerplant-box', ''],
      ['moral', 0, 400, 800, 0, 'moral tpowerplant-moral', '<span>Heat → steam → spin → power; efficiency sets the fuel bill</span>']
    ],
    wires: [
      ['wf', 'M 125 76 L 125 108', 'tpowerplant-hot'],
      ['ws', 'M 200 160 L 298 160', 'tpowerplant-hot'],
      ['wsh', 'M 450 165 L 518 165', 'tpowerplant-pow'],
      ['wg', 'M 650 165 L 688 165', 'tpowerplant-pow'],
      ['wc', 'M 375 205 L 375 288', 'tpowerplant-cool'],
      ['wp', 'M 300 335 L 192 352', 'tpowerplant-cool'],
      ['wb', 'M 125 330 L 125 262', 'tpowerplant-cool'],
      ['wx', 'M 210 157 L 288 157', 'tpowerplant-hot'],
      ['wst', 'M 460 157 L 548 157', 'tpowerplant-hot'],
      ['wga', 'M 130 194 L 130 268', 'tpowerplant-pow'],
      ['wgb', 'M 630 194 L 630 268', 'tpowerplant-pow']
    ],
    steps: [
      { k: ['h1', 's1'], say: 'A thermal plant starts with <b>fire</b>: coal, gas (LNG) or oil burns in a <b>boiler</b>, heating water in thousands of tubes.',
        on: 'fuel boiler label', w: 'wf', set: { label: 'Example steam unit · follow the water' } },
      { k: ['s2', 's3'], say: 'The water becomes <b>high-pressure steam</b>, which rushes into the <b>turbine</b> and spins it at high speed.',
        on: 'fuel boiler turb label', w: 'wf ws', send: [['boiler', 'turb', 'steam']] },
      { k: 's4', say: 'The turbine shaft turns the <b>generator</b>: a magnet spinning inside copper coils makes electricity, which goes out to the grid.',
        on: 'fuel boiler turb gen grid label', w: 'wf ws wsh wg', send: [['gen', 'grid', 'MW']] },
      { k: ['s5', 's6'], say: 'Spent steam is cooled back into water in the <b>condenser</b>, often with sea water in Japan; the <b>feed pump</b> sends it back. The water goes round a <b>closed loop</b>.',
        on: SCHEME + ' label', w: 'wf ws wsh wg wc wp wb', send: [['cond', 'fpump', 'water']] },
      { k: ['h2', 'e1'], say: 'Now follow the <b>energy</b>. Put <b>' + TH_IN + ' units</b> of fuel energy into this example steam unit…',
        on: 'ein label', set: { label: 'Example steam unit · where the energy goes' } },
      { k: ['e2', 'e3', 'e4'], say: '…about <b>' + TH[0][1] + '</b> come out as electricity. About <b>' + TH[1][1] + '</b> leave as warm cooling water, the rest up the stack. Losing heat in the condenser is physics, not a fault.',
        on: 'ein es0 es1 es2 el0 el1 el2 enote label',
        set: { enote: li('Efficiency = ' + TH[0][1] + ' ÷ ' + TH_IN + ' = <b>' + EFF_ST + '%</b>. Fuel per kWh: 3,600 ÷ ' + (EFF_ST / 100) + ' = <b>' + fmt(HR_ST) + ' kJ/kWh</b>.') } },
      { k: ['h3', 'c1'], say: 'A <b>combined-cycle</b> plant (CCGT) starts with a <b>gas turbine</b>: like a jet engine fixed to the ground, it drives its own generator.',
        on: 'gt ga label', w: 'wga', set: { label: 'Combined cycle (CCGT) · two turbines, one fuel' } },
      { k: 'c2', say: 'The gas turbine\'s exhaust is still very hot, so a <b>heat-recovery boiler</b> uses it to make steam for a second, <b>steam turbine</b>.',
        on: 'gt ga hrsg st gb label', w: 'wga wx wst wgb', send: [['gt', 'hrsg', 'hot exhaust'], ['hrsg', 'st', 'steam']] },
      { k: ['c3', 'h4', 't1'], say: 'Two turbines from one fuel reach about <b>' + EFF_CC + '%</b>: about a <b>third less fuel</b> per kWh than the ' + EFF_ST + '% steam unit. That is why new gas plants are combined cycle.',
        on: 'gt ga hrsg st gb label cmp moral', w: 'wga wx wst wgb',
        set: { cmp: hd('Fuel per kWh') + li('steam unit ' + EFF_ST + '%: <b>' + fmt(HR_ST) + ' kJ</b>') + li('CCGT ' + EFF_CC + '%: <b>' + fmt(HR_CC) + ' kJ</b> (−' + SAVE + '%)') },
        wait: 4600 }
    ]
  }));

  /* ======================= 3. Nuclear and hydro ======================= */
  /* hydro: P = rho × g × Q × H × eta (fictional dam) */
  var RHO = 1000, G = 9.81, Q = 80, HEAD = 250, ETA = 0.9;
  var PW = RHO * G * Q * HEAD * ETA, PMW = Math.round(PW / 1e5) / 10;
  /* pumped storage round trip */
  var PS_IN = 1000, PS_RT = 75, PS_OUT = PS_IN * PS_RT / 100;
  if (PMW !== 176.6 || PS_OUT !== 750) throw new Error('pp-nuclear-hydro: data drifted');
  var RODS = [0, 1, 2, 3, 4];
  var NUC = 'vessel ' + RODS.map(function (k) { return 'fr' + k; }).join(' ') + ' crod';
  S.push(lesson({
    level: 'core', id: 'pp-nuclear-hydro', pre: 'c3', title: 'Nuclear and Hydro: Other Ways to Spin a Generator', pillar: 'Nuclear &amp; hydro', file: 'nuclear-hydro.md',
    tag: 'Nuclear plants make steam with <b>fission heat</b>; hydro plants use <b>falling water</b>. Both end at the same turbine and generator.',
    notes: [
      ['h1', '# Nuclear: fission heat instead of fire'],
      ['n1', 'Uranium fuel splits (fission) and releases heat'],
      ['n2', 'Control rods absorb neutrons to control or stop the reaction'],
      ['n3', 'BWR: water boils inside the reactor vessel'],
      ['n4', 'PWR: a pressurised loop heats a separate steam loop'],
      ['n5', 'Japan runs both types; the turbine side is like a thermal plant'],
      ['b1', ''],
      ['h2', '# Hydro: water falling through a turbine'],
      ['y1', 'Power ≈ water density × g × flow × head × efficiency'],
      ['y2', 'Head = height the water falls; flow = m³ per second'],
      ['y3', 'Starts in minutes: good for peaks and balancing'],
      ['b2', ''],
      ['h3', '# Pumped storage'],
      ['q1', 'Pump water uphill when power is cheap or spare'],
      ['q2', 'Release it through the turbine at the peak'],
      ['q3', 'Gets back roughly 70–80% of the energy used to pump'],
      ['b3', ''],
      ['h4', '# Takeaway'],
      ['t1', 'A different heat or water source, the same turbine and generator']
    ],
    items: [
      ['vessel', 60, 110, 180, 230, 'tpowerplant-vessel amber', '<span>reactor vessel</span>'],
      ['fr0', 86, 180, 14, 130, 'tpowerplant-rod', ''],
      ['fr1', 112, 180, 14, 130, 'tpowerplant-rod', ''],
      ['fr2', 138, 180, 14, 130, 'tpowerplant-rod', ''],
      ['fr3', 164, 180, 14, 130, 'tpowerplant-rod', ''],
      ['fr4', 190, 180, 14, 130, 'tpowerplant-rod', ''],
      ['crod', 99, 60, 82, 0, 'tpowerplant-crod', '<i></i><i></i><i></i><i></i>'],
      ['nstat', 280, 110, 230, 0, 'card amber tpowerplant-box', ''],
      ['bwr', 280, 110, 230, 0, 'card blue tpowerplant-box', hd('BWR · boiling water') + li('Water <b>boils in the vessel</b>; that steam goes straight to the turbine.') + li('one loop, simpler')],
      ['pwr', 540, 110, 230, 0, 'card purple tpowerplant-box', hd('PWR · pressurised water') + li('High pressure keeps the reactor water <b>from boiling</b>.') + li('A steam generator heats a <b>second loop</b> that drives the turbine.')],
      ['jp', 280, 330, 490, 0, 'tpowerplant-tag gray', 'Japan uses both types: each utility chose its own design'],
      ['res', 40, 90, 200, 70, 'tpowerplant-water', '<span>upper reservoir</span>'],
      ['tur', 330, 330, 130, 56, 'tpowerplant-node amber', 'Turbine + generator'],
      ['low', 520, 360, 230, 50, 'tpowerplant-water', '<span>river / lower reservoir</span>'],
      ['head', 262, 160, 60, 170, 'tpowerplant-head', '<span>head ' + HEAD + ' m</span>'],
      ['calc', 500, 70, 280, 0, 'card green tpowerplant-box', ''],
      ['ps', 40, 400, 440, 0, 'tpowerplant-tag blue', ''],
      ['moral', 0, 20, 800, 0, 'moral tpowerplant-moral', '<span>Fission heat or falling water: same turbine, same generator</span>']
    ],
    wires: [
      ['wpen', 'M 200 160 C 260 220 290 290 330 350', 'tpowerplant-cool'],
      ['wout', 'M 460 360 L 518 380', 'tpowerplant-cool'],
      ['wup', 'M 520 372 C 420 250 260 220 160 162', 'tpowerplant-pump']
    ],
    css0: { crod: { top: '60px' }, vessel: { '--glow': '0' } },
    steps: [
      { k: ['h1', 'n1'], say: 'In a nuclear reactor, uranium atoms in the <b>fuel rods</b> split (fission) and release heat. That heat replaces the fire of a boiler.',
        on: NUC + ' nstat', css: { crod: { top: '60px' }, vessel: { '--glow': '1' } },
        set: { nstat: hd('Reactor at full power') + li('fuel rods hot · control rods <b>out</b>') + li('heat → water → steam') } },
      { k: 'n2', say: '<b>Control rods</b> absorb neutrons. Push them in and the reaction slows; push them all in (a <b>scram</b>) and it stops, though <b>decay heat</b> must still be cooled.',
        on: NUC + ' nstat', css: { crod: { top: '150px' }, vessel: { '--glow': '0.25' } }, tone: { nstat: 'blue' },
        set: { nstat: hd('Rods in: shut down') + li('control rods <b>in</b> → fission stops') + li('<b>decay heat</b> continues: cooling must keep running') } },
      { k: 'n3', say: 'In a <b>boiling water reactor</b> (BWR), water boils inside the vessel and the steam goes straight to the turbine.',
        on: NUC + ' bwr', css: { crod: { top: '60px' }, vessel: { '--glow': '1' } } },
      { k: ['n4', 'n5'], say: 'In a <b>pressurised water reactor</b> (PWR), the reactor water stays liquid under pressure and heats a second loop. Japan runs both types; after the steam, it is a normal turbine hall.',
        on: NUC + ' bwr pwr jp', css: { crod: { top: '60px' }, vessel: { '--glow': '1' } } },
      { k: ['h2', 'y1', 'y2'], say: 'A <b>hydro</b> plant needs no fuel: water falls from a reservoir through a pipe (penstock) and spins a turbine. The drop is the <b>head</b>.',
        on: 'res tur low head', w: 'wpen wout', send: [['res', 'tur', 'water']] },
      { k: 'y1', say: 'Power ≈ density × g × flow × head × efficiency. With <b>' + Q + ' m³/s</b> falling <b>' + HEAD + ' m</b> at ' + Math.round(ETA * 100) + '% efficiency, that is about <b>' + PMW + ' MW</b>.',
        on: 'res tur low head calc', w: 'wpen wout',
        set: { calc: hd('Example dam') + li(fmt(RHO) + ' kg/m³ × ' + G + ' × ' + Q + ' m³/s × ' + HEAD + ' m × ' + ETA) + '<div class="tpowerplant-big">≈ ' + PMW + ' MW</div>' } },
      { k: 'y3', say: 'Hydro units can start in <b>minutes</b> and change output fast, so they are valuable at peaks and for balancing the grid.',
        on: 'res tur low head calc', w: 'wpen wout', flash: 'tur',
        set: { calc: hd('Why grids love hydro') + li('no fuel cost, no CO₂ when running') + li('start in <b>minutes</b>, ramp fast') + li('limited by water and sites') } },
      { k: ['h3', 'q1'], say: 'A <b>pumped-storage</b> plant runs backwards when power is cheap or spare (at night, or on a sunny midday): it pumps water <b>uphill</b>, using ' + fmt(PS_IN) + ' MWh.',
        on: 'res tur low head ps', w: 'wup', tone: { ps: 'blue' }, send: [['low', 'res', 'pump']],
        set: { ps: 'pump: use ' + fmt(PS_IN) + ' MWh of cheap power' } },
      { k: ['q2', 'q3', 'h4', 't1'], say: 'At the peak it lets the water fall again and gets back about <b>' + fmt(PS_OUT) + ' MWh</b> (' + PS_RT + '%). It loses energy but moves it to when it is worth most: a giant battery.',
        on: 'res tur low head ps moral', w: 'wpen wout', tone: { ps: 'green' }, send: [['res', 'tur', 'peak']],
        set: { ps: 'generate: get back ' + fmt(PS_OUT) + ' MWh (' + PS_RT + '%) at the peak' }, wait: 4600 }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'pp-value-chain': {
      facts: [['kW / MW', 'Power: the rate energy flows right now'], ['kWh / MWh', 'Energy: power × time; what most bills and sales count'],
        ['Merit order', 'Units are used from the lowest to the highest running (marginal) cost'],
        ['Marginal unit', 'The last unit needed to meet demand; in many markets it sets the price'],
        ['Capacity payment', 'Money for being available at the peak, paid per kW'],
        ['Ancillary / balancing services', 'Reserves and frequency control the grid operator buys']],
      pitfalls: ['Mixing up MW and MWh: a 500 MW plant does not "make 500 MW a day".',
        'Thinking the running cost includes building the plant: the merit order uses only the cost of one more kWh.',
        'Forgetting that a peaker that runs a few hundred hours a year can still pay its way through capacity income and peak prices.'],
      uses: ['Explaining a plant\'s business case to a new IT or data team.', 'Reading wholesale price charts: price spikes show when expensive units were needed.'],
      interview: [{ q: 'Why can a cheap-to-run plant earn more when demand is high?', a: 'The price is set by the marginal unit. When demand rises, a more expensive unit sets the price, and every cheaper unit that runs earns the bigger gap between price and its own running cost.' },
        { q: 'What is the difference between capacity and energy income?', a: 'Energy income is paid per kWh made. Capacity income is paid per kW kept available for the peak, whether or not the plant is actually called on.' }]
    },
    'pp-thermal': {
      facts: [['Rankine cycle', 'The water–steam loop: pump, boil, expand in a turbine, condense'], ['Condenser', 'Cools exhaust steam back to water; the largest heat loss, set by physics'],
        ['Supercritical / ultra-supercritical', 'Very high steam pressure and temperature for higher efficiency in coal units'],
        ['CCGT', 'Combined cycle gas turbine: a gas turbine plus a steam turbine on its exhaust heat'],
        ['HRSG', 'Heat-recovery steam generator: the boiler of a combined-cycle plant'], ['Efficiency', '3,600 ÷ heat rate in kJ/kWh']],
      pitfalls: ['Calling the condenser loss "waste you can fix": most of it is the price of turning heat into work.',
        'Comparing efficiencies on different bases: LHV and HHV figures for the same plant differ by several points.',
        'Forgetting the cooling water: a plant near the sea or a river is chosen partly for it.'],
      uses: ['Reading a plant diagram during a site visit or an IT project kickoff.', 'Explaining why replacing an old steam unit with a CCGT cuts fuel and CO₂ per kWh.'],
      interview: [{ q: 'Why is a combined-cycle plant more efficient than a gas turbine alone?', a: 'A gas turbine\'s exhaust is still very hot. A combined-cycle plant uses it to make steam for a second turbine, so it gets more electricity from the same fuel.' },
        { q: 'Where does most of the energy go in a steam plant?', a: 'Into the cooling water at the condenser. Turning heat into work always rejects heat at the low-temperature end.' }]
    },
    'pp-nuclear-hydro': {
      facts: [['Fission', 'Splitting heavy atoms such as uranium-235, releasing heat'], ['Control rods', 'Absorb neutrons to control or stop the chain reaction'],
        ['Scram', 'Rapid full insertion of the control rods to shut the reactor down'], ['Decay heat', 'Heat that keeps coming from the fuel after shutdown; it must be cooled'],
        ['BWR / PWR', 'Boiling water reactor / pressurised water reactor'], ['Head', 'The height water falls in a hydro plant'],
        ['Pumped storage', 'Hydro that can pump water uphill to store energy and release it later']],
      pitfalls: ['Thinking a stopped reactor needs no cooling: decay heat continues for a long time.',
        'Using hydro output figures without the water: a dry year cuts the energy a dam can make.',
        'Calling pumped storage a source of energy: it uses more than it gives back; its value is timing.'],
      uses: ['Talking to plant staff about why nuclear units run steadily and hydro follows the peaks.', 'Estimating a hydro site\'s size from flow and head.'],
      interview: [{ q: 'What is the main difference between a BWR and a PWR?', a: 'In a BWR, water boils in the reactor vessel and drives the turbine directly. In a PWR, the reactor water is kept under pressure so it does not boil, and it heats a second loop that makes the steam.' },
        { q: 'Why build pumped storage if it loses energy?', a: 'It buys cheap or surplus power and returns it at the peak, when it is worth more, and it helps balance the grid quickly.' }]
    }
  });
})();
