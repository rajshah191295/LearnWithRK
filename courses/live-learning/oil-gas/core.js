/* Oil & Gas track: Foundations lessons (level 'core'): the value chain and who earns what, price benchmarks,
 * midstream (pipelines, LNG, storage) and downstream (refining, the crack spread, distribution).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key, and steps
 * point at lines by key (so the Japanese copy stays aligned).
 * Every step paints its full end state: lesson() works out, for every step, the complete state of every
 * item it ever changes (text, tone, CSS) and the exact set of visible items and drawn wires, so a deep
 * link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if they drift.
 * Text with numbers is built with F('... {0} ...', n), so a translation can move the numbers.
 * People, companies and figures are fictional examples; prices are example prices.
 * Every class and id starts with toilgas- (CSS: core.css holds the shared classes used by all four levels). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'toilgas-', TONES = 'gray blue green red amber purple';
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (t) { return '<div class="toilgas-li">' + t + '</div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var F = function (s) { var a = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return a[+k + 1]; }); };

  /* lesson(o): o.pre (id prefix), o.notes [[key, line]], o.items [[id, x, y, w, h, cls, html]],
   * o.wires [[id, d, cls]], o.css0 { id: { prop: value } } (start values of any CSS a step changes),
   * o.steps [{ k: key | [keys], say, on: 'visible ids', w: 'drawn wires', set: { id: html },
   * tone: { id: tone }, css: { id: { prop: value } }, send: [[from, to, label]], flash: 'ids', wait }] */
  function lesson(o) {
    var pre = P + o.pre + '-';
    var keys = o.notes.map(function (n) { return n[0]; });
    var at = function (k) { var i = keys.indexOf(k); if (i < 0) throw new Error('oil-gas ' + o.id + ': no note line ' + k); return i; };
    var base = {}, tone0 = {}, all = [];
    var html = o.items.map(function (it) {
      if (base[it[0]] !== undefined) throw new Error('oil-gas ' + o.id + ': duplicate item ' + it[0]);
      base[it[0]] = it[6]; all.push(pre + it[0]);
      var m = (' ' + it[5] + ' ').match(/ (gray|blue|green|red|amber|purple) /);
      tone0[it[0]] = m ? m[1] : '';
      return I(pre + it[0], it[1], it[2], it[6], { w: it[3] || undefined, h: it[4] || undefined, cls: it[5] + ' hidden' });
    }).join('');
    var wids = (o.wires || []).map(function (w) { return w[0]; });
    if (wids.length) html = svg(o.wires.map(function (w) { return wire(pre + w[0], w[1], { cls: w[2] || '' }); }).join('')) + html;
    var need = function (k, pool, what) { if (pool.indexOf(k) < 0) throw new Error('oil-gas ' + o.id + ': unknown ' + what + ' ' + k); };
    var list = function (s, pool, what) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { need(k, pool, what); return pre + k; }); };
    var names = Object.keys(base);
    var st = {};
    o.steps.forEach(function (s) {
      Object.keys(s.set || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).html = base[k]; });
      Object.keys(s.tone || {}).forEach(function (k) { need(k, names, 'item'); (st[k] = st[k] || {}).tone = tone0[k]; });
      Object.keys(s.css || {}).forEach(function (k) {
        need(k, names, 'item'); st[k] = st[k] || {}; st[k].css = st[k].css || {};
        Object.keys(s.css[k]).forEach(function (p) {
          if (!o.css0 || !o.css0[k] || o.css0[k][p] === undefined) throw new Error('oil-gas ' + o.id + ': no start value for ' + k + ' ' + p);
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

  /* ======================= 1. The value chain: who earns what on one barrel ======================= */
  /* [name, small text, segment] of each link in the chain */
  var VC = [['Reservoir', 'oil &amp; gas in rock', 0], ['Wells', 'drill &amp; produce', 0], ['Pipelines', 'move it', 1],
    ['Tankers &amp; tanks', 'ship &amp; store', 1], ['Refinery', 'make fuels', 2], ['Stations', 'sell fuels', 2]];
  /* one barrel, example prices in $/bbl: crude price, lifting cost, transport fee, product value, refining cost */
  var CR1 = 75, CR2 = 55, LIFT = 15, FEE = 4, PV1 = 90, PV2 = 70, RC = 6;
  var UP1 = CR1 - LIFT, UP2 = CR2 - LIFT, DN1 = PV1 - CR1 - FEE - RC, DN2 = PV2 - CR2 - FEE - RC;
  var VC_SC = 7, VC_BX = 245;
  if (UP1 !== 60 || UP2 !== 40 || DN1 !== 5 || DN2 !== 5 || Math.round(100 * (UP1 - UP2) / UP1) !== 33) throw new Error('og-value-chain: data drifted');
  var vcW = function (v) { return (v * VC_SC) + 'px'; };
  var VC_ITEMS = VC.map(function (v, k) { return ['n' + k, 14 + k * 131, 40, 118, 58, 'toilgas-node gray', v[0] + '<small>' + v[1] + '</small>']; });
  var VC_WIRES = VC.slice(0, 5).map(function (v, k) { var x = 14 + k * 131 + 118; return ['w' + k, 'M ' + x + ' 69 L ' + (x + 12) + ' 69', '']; });
  var CHAIN = 'n0 n1 n2 n3 n4 n5 bu bm bd', CW = 'w0 w1 w2 w3 w4';
  var rowLab = function (name, f) { return hd(name) + '<small>' + f + '</small>'; };
  var FUP1 = F('${0} crude − ${1} lifting', CR1, LIFT), FUP2 = F('${0} crude − ${1} lifting', CR2, LIFT);
  var FDN1 = F('${0} − ${1} − ${2} − ${3}', PV1, CR1, FEE, RC), FDN2 = F('${0} − ${1} − ${2} − ${3}', PV2, CR2, FEE, RC);
  S.push(lesson({
    level: 'core', id: 'og-value-chain', pre: 'c1', title: 'From Reservoir to Pump: Who Earns What', pillar: 'Business', file: 'value-chain.md',
    tag: 'Oil and gas pass through <b>upstream</b>, <b>midstream</b> and <b>downstream</b> companies, and each one earns in a different way.',
    notes: [
      ['h1', '# The oil & gas value chain'],
      ['v1', 'Upstream: find and produce crude oil and gas'],
      ['v2', 'Midstream: move and store it (pipelines, ships, tanks)'],
      ['v3', 'Downstream: refine it and sell the products'],
      ['b1', ''],
      ['h2', '# Units you will hear every day'],
      ['u1', '1 barrel (bbl) = 159 litres of oil'],
      ['u2', 'Gas is sold by energy: $ per MMBtu'],
      ['u3', 'boe = barrel of oil equivalent'],
      ['b2', ''],
      ['h3', '# Who earns what on one barrel'],
      ['e1', 'Producer: crude price − lifting cost'],
      ['e2', 'Pipeline and shipping: a fee per barrel moved'],
      ['e3', 'Refiner: product value − crude − fees − refining cost'],
      ['b3', ''],
      ['h4', '# When the oil price falls'],
      ['p1', 'The producer margin falls with it'],
      ['p2', 'Fees stay; the refiner watches the spread, not the price'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Upstream rides the price, midstream earns fees, downstream earns the spread']
    ],
    items: [
      ['bu', 6, 12, 263, 96, 'toilgas-region gray', '<span>Upstream</span>'],
      ['bm', 268, 12, 264, 96, 'toilgas-region gray', '<span>Midstream</span>'],
      ['bd', 530, 12, 264, 96, 'toilgas-region gray', '<span>Downstream</span>']
    ].concat(VC_ITEMS).concat([
      ['info', 40, 130, 720, 0, 'card blue toilgas-box', ''],
      ['u0', 30, 130, 236, 0, 'card amber toilgas-box', hd('Barrel (bbl)') + '<div class="toilgas-big">159 L</div>' + li('Oil is counted in barrels: about <b>159 litres</b> each.')],
      ['u1', 282, 130, 236, 0, 'card blue toilgas-box', hd('MMBtu') + '<div class="toilgas-big">$ / MMBtu</div>' + li('Gas is priced by its <b>energy</b>: one million British thermal units.')],
      ['u2', 534, 130, 236, 0, 'card purple toilgas-box', hd('boe') + '<div class="toilgas-big">≈ 5.8 MMBtu</div>' + li('<b>Barrel of oil equivalent</b>: gas counted as if it were oil.')],
      ['head', 30, 128, 740, 0, 'toilgas-cap', ''],
      ['l0', 30, 158, 200, 52, 'card green toilgas-row', rowLab('Producer', FUP1)],
      ['l1', 30, 220, 200, 52, 'card blue toilgas-row', rowLab('Pipeline &amp; ship', F('fee ${0} per barrel', FEE))],
      ['l2', 30, 282, 200, 52, 'card purple toilgas-row', rowLab('Refiner', FDN1)],
      ['r0', VC_BX, 169, 0, 30, 'toilgas-bar green', ''],
      ['r1', VC_BX, 231, 0, 30, 'toilgas-bar blue', ''],
      ['r2', VC_BX, 293, 0, 30, 'toilgas-bar purple', ''],
      ['v0', 680, 172, 110, 0, 'toilgas-cap', F('<b>${0}</b> / bbl', UP1)],
      ['v1', 680, 234, 110, 0, 'toilgas-cap', F('<b>${0}</b> / bbl', FEE)],
      ['v2', 680, 296, 110, 0, 'toilgas-cap', F('<b>${0}</b> / bbl', DN1)],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>Upstream rides the price · midstream earns fees · downstream earns the spread</span>']
    ]),
    wires: VC_WIRES,
    css0: { r0: { width: '0px' }, r1: { width: '0px' }, r2: { width: '0px' } },
    steps: [
      { k: ['h1'], say: 'Oil and gas travel from <b>rock to customer</b> through a chain of companies: wells, pipelines, ships and tanks, refineries and stations.',
        on: CHAIN + ' info', w: CW,
        set: { info: hd('One barrel, many owners') + li('Each link is a different job, and often a different company.') + li('Big <b>integrated</b> companies own the whole chain; most companies own one or two links.') } },
      { k: 'v1', say: '<b>Upstream</b> (exploration and production) finds oil and gas in rock and brings it to the surface. It sells crude at the market price.',
        on: CHAIN + ' info', w: CW, tone: { bu: 'green', n0: 'green', n1: 'green' }, flash: 'n0 n1',
        set: { info: hd('Upstream · E&amp;P') + li('<b>Explore</b>: look for oil and gas under the ground or the sea.') + li('<b>Drill and produce</b>: build wells and run them for 10 to 30 years.') } },
      { k: 'v2', say: '<b>Midstream</b> moves and stores it: pipelines, oil tankers, LNG ships and storage tanks. It is paid to <b>move</b> oil, not to own it.',
        on: CHAIN + ' info', w: CW, tone: { bu: 'green', n0: 'green', n1: 'green', bm: 'blue', n2: 'blue', n3: 'blue' }, flash: 'n2 n3',
        set: { info: hd('Midstream') + li('<b>Pipelines</b> and <b>ships</b> carry crude and gas, often across borders.') + li('<b>Tanks</b> and caverns store it until a buyer needs it.') } },
      { k: 'v3', say: '<b>Downstream</b> turns crude into gasoline, diesel, jet fuel and more at a <b>refinery</b>, then sells them through terminals and stations.',
        on: CHAIN + ' info', w: CW, tone: { bu: 'green', n0: 'green', n1: 'green', bm: 'blue', n2: 'blue', n3: 'blue', bd: 'purple', n4: 'purple', n5: 'purple' }, flash: 'n4 n5',
        set: { info: hd('Downstream') + li('<b>Refining</b>: split crude and upgrade it into fuels.') + li('<b>Marketing</b>: sell fuels to drivers, airlines, ships and factories.') } },
      { k: ['h2', 'u1', 'u2', 'u3'], say: 'Three units come up every day: oil in <b>barrels</b>, gas priced in <b>$ per MMBtu</b> of energy, and both added up as <b>boe</b>.',
        on: CHAIN + ' u0 u1 u2', w: CW },
      { k: ['h3', 'e1'], say: F('Follow one barrel at <b>${0}</b>. The producer spent ${1} to lift it, so it keeps <b>${2} per barrel</b> (before tax and royalties).', CR1, LIFT, UP1),
        on: CHAIN + ' head l0 r0 v0', w: CW, css: { r0: { width: vcW(UP1) } },
        set: { head: F('Margin per barrel · crude <b>${0}</b>', CR1) } },
      { k: ['e2', 'e3'], say: F('The pipeline and ship take a <b>fee of ${0}</b>. The refiner turns the barrel into products worth ${1}, pays ${2} to run the plant and keeps <b>${3}</b>.', FEE, PV1, RC, DN1),
        on: CHAIN + ' head l0 l1 l2 r0 r1 r2 v0 v1 v2', w: CW, css: { r0: { width: vcW(UP1) }, r1: { width: vcW(FEE) }, r2: { width: vcW(DN1) } } },
      { k: ['h4', 'p1', 'p2'], say: F('Now crude falls to <b>${0}</b>. The producer margin drops from ${1} to <b>${2}</b>. The fee does not change, and product prices fall too, so the refiner still keeps about <b>${3}</b>.', CR2, UP1, UP2, DN2),
        on: CHAIN + ' head l0 l1 l2 r0 r1 r2 v0 v1 v2', w: CW, css: { r0: { width: vcW(UP2) }, r1: { width: vcW(FEE) }, r2: { width: vcW(DN2) } },
        tone: { r0: 'red', l0: 'red' }, flash: 'r0',
        set: { head: F('Margin per barrel · crude <b>${0}</b> (was ${1})', CR2, CR1), l0: rowLab('Producer', FUP2), l2: rowLab('Refiner', FDN2),
          v0: F('<b>${0}</b> / bbl', UP2), v2: F('<b>${0}</b> / bbl', DN2) }, wait: 4400 },
      { k: ['h5', 't1'], say: 'That is why the three businesses feel so different: <b>upstream</b> rides the oil price, <b>midstream</b> earns steady fees, <b>downstream</b> lives on the spread.',
        on: CHAIN + ' head l0 l1 l2 r0 r1 r2 v0 v1 v2 moral', w: CW, css: { r0: { width: vcW(UP2) }, r1: { width: vcW(FEE) }, r2: { width: vcW(DN2) } },
        tone: { r0: 'red', l0: 'red' }, wait: 4400 }
    ]
  }));

  /* ======================= 2. Price benchmarks ======================= */
  /* crude markers, example prices $/bbl: [name, where, price, small note] */
  var MK = [['Brent', 'North Sea', 78, 'main global marker'], ['WTI', 'Cushing, US', 74, 'US light crude'], ['Dubai / Oman', 'Middle East', 76, 'sour crude for Asia']];
  /* fictional grades: [name, API gravity, sulfur %] */
  var GR = [['Aoba Light', 42, 0.2], ['Sora Medium', 34, 1.1], ['Kirin Blend', 31, 2.0], ['Hayate Heavy', 22, 3.1]];
  var KIRIN = 2, DIFF = -1.2, CARGO = 2000000;
  var KPRICE = MK[2][2] + DIFF, KVAL = Math.round(KPRICE * CARGO);
  /* gas markers $/MMBtu (example), and Brent converted with 5.8 MMBtu per barrel */
  var GAS = [['Henry Hub (US)', 3.5, 'green'], ['TTF (Europe)', 11, 'blue'], ['JKM (Asian LNG)', 12.5, 'purple']];
  var BBL_MMBTU = 5.8, BRENT_GAS = MK[0][2] / BBL_MMBTU;
  if (Math.abs(KPRICE - 74.8) > 1e-9 || KVAL !== 149600000 || BRENT_GAS.toFixed(1) !== '13.4') throw new Error('og-benchmarks: data drifted');
  /* scatter: API 15..45 -> x 90..450, sulfur 0..3.5 -> y 380..140 */
  var gx = function (api) { return Math.round(90 + (api - 15) * 12); };
  var gy = function (s) { return Math.round(380 - s * (240 / 3.5)); };
  var G_SC = 28, G_X = 200;
  var GR_ITEMS = [];
  GR.forEach(function (g, k) {
    GR_ITEMS.push(['d' + k, gx(g[1]) - 7, gy(g[2]) - 7, 0, 0, 'toilgas-dot ' + (k === 0 ? 'green' : k === 3 ? 'red' : 'amber'), '']);
    GR_ITEMS.push(['dl' + k, gx(g[1]) + 12, gy(g[2]) - 14, 120, 0, 'toilgas-axl toilgas-left', '<b>' + g[0] + '</b><br>API ' + g[1] + ' · S ' + g[2] + '%']);
  });
  var CHIPS = ['Aoba Light', 'Sora Medium', 'Kirin Blend', 'Hayate Heavy', 'Grade E', 'Grade F', 'Grade G', 'Grade H'];
  var CH_ITEMS = CHIPS.map(function (c, k) { return ['g' + k, 40 + (k % 2) * 160 + (k % 4 === 1 ? 20 : 0), 140 + Math.floor(k / 2) * 52, 130, 0, 'toilgas-tag gray', c]; });
  var CH_IDS = CH_ITEMS.map(function (c) { return c[0]; }).join(' ');
  var mkCard = function (k, x) { return ['m' + k, x, 30, 236, 0, 'card gray toilgas-box', hd(MK[k][0]) + '<div class="toilgas-big">$' + MK[k][2] + '</div>' + li(MK[k][1] + ' · ' + MK[k][3])]; };
  var SCAT = 'ax ay axt ayt ' + GR_ITEMS.map(function (g) { return g[0]; }).join(' ');
  var GAS_ITEMS = [];
  GAS.forEach(function (g, k) {
    GAS_ITEMS.push(['gl' + k, 30, 150 + k * 60, 160, 0, 'toilgas-cap', '<b>' + g[0] + '</b>']);
    GAS_ITEMS.push(['gb' + k, G_X, 144 + k * 60, Math.round(g[1] * G_SC), 30, 'toilgas-bar ' + g[2], '$' + g[1]]);
  });
  var GASB = GAS_ITEMS.map(function (g) { return g[0]; }).join(' ') + ' bline gaxis';
  S.push(lesson({
    level: 'core', id: 'og-benchmarks', pre: 'c2', title: 'Price Benchmarks: Brent, WTI, Dubai and Gas Markers', pillar: 'Markets', file: 'benchmarks.md',
    tag: 'Hundreds of crudes are priced off a <b>few benchmarks</b>, plus a <b>differential</b> for quality and place; gas has its own markers.',
    notes: [
      ['h1', '# Why benchmarks exist'],
      ['w1', 'There are hundreds of crude grades, but only a few price markers'],
      ['w2', 'Cargo price = benchmark ± differential'],
      ['b1', ''],
      ['h2', '# The three crude markers'],
      ['k1', 'Brent: North Sea crude, the main global marker'],
      ['k2', 'WTI: US light crude, priced at Cushing, Oklahoma'],
      ['k3', 'Dubai / Oman: Middle East sour crude, the marker for Asia'],
      ['b2', ''],
      ['h3', '# Quality sets the differential'],
      ['q1', 'Light (high API gravity) and sweet (low sulfur) is worth more'],
      ['q2', 'Heavy, sour crude is cheaper but needs a complex refinery'],
      ['b3', ''],
      ['h4', '# Gas markers ($ per MMBtu)'],
      ['g1', 'Henry Hub (US) · TTF (Europe) · JKM (Asian LNG spot)'],
      ['g2', 'Much Japanese LNG is linked to JCC, the average crude import price'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Know the marker first, then the differential']
    ],
    items: CH_ITEMS.concat([
      ['hub', 470, 150, 290, 0, 'card blue toilgas-box', hd('A few benchmarks') + li('Traders quote <b>Brent</b>, <b>WTI</b> or <b>Dubai</b> every second.') + li('Every other grade is priced <b>relative</b> to one of them.')],
      ['form', 470, 150, 290, 0, 'card amber toilgas-box', hd('Price formula') + '<div class="toilgas-big">marker ± diff</div>' + li('<b>Differential</b>: plus for better quality or a closer port, minus for worse.')],
      mkCard(0, 30), mkCard(1, 282), mkCard(2, 534),
      ['minfo', 30, 200, 740, 0, 'card gray toilgas-box', ''],
      ['ax', 86, 380, 370, 2, 'toilgas-axis', ''],
      ['ay', 86, 130, 2, 252, 'toilgas-axis', ''],
      ['axt', 90, 388, 370, 0, 'toilgas-axl', 'API gravity → lighter'],
      ['ayt', 6, 120, 76, 0, 'toilgas-axl', 'sulfur % ↑ more sour'],
      ['qinfo', 490, 130, 280, 0, 'card green toilgas-box', hd('Quality') + li('<b>Light</b> crude gives more gasoline and diesel.') + li('<b>Sweet</b> crude needs less sulfur removal.') + li('Heavy, sour crude sells at a <b>discount</b>.')],
      ['kcard', 490, 130, 280, 0, 'card amber toilgas-box', '']
    ]).concat(GR_ITEMS).concat(GAS_ITEMS).concat([
      ['gaxis', G_X - 2, 136, 2, 186, 'toilgas-axis', ''],
      ['bline', G_X + Math.round(BRENT_GAS * G_SC), 136, 3, 186, 'toilgas-vline amber', F('<span>Brent as gas ≈ ${0}</span>', BRENT_GAS.toFixed(1))],
      ['ginfo', 30, 330, 740, 0, 'card purple toilgas-box', hd('Gas is more local than oil') + li('Gas moves by pipeline or as costly LNG, so prices differ by region. Many Japanese contracts link LNG to <b>JCC</b>, the average price of crude imported into Japan.')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>Know the marker first, then the differential</span>']
    ]),
    steps: [
      { k: ['h1', 'w1'], say: 'The world produces <b>hundreds of crude grades</b>, each a little different. Nobody can trade them all one by one, so the market uses a few <b>benchmarks</b>.',
        on: CH_IDS + ' hub', flash: 'hub' },
      { k: 'w2', say: 'A cargo is priced as <b>benchmark ± differential</b>: the differential pays for better or worse quality and for the distance to the buyer.',
        on: CH_IDS + ' form', tone: { g2: 'amber' } },
      { k: ['h2', 'k1'], say: F('<b>Brent</b> is crude from the North Sea, and the most used marker in the world. Example price: <b>${0}</b> per barrel.', MK[0][2]),
        on: 'm0 minfo', tone: { m0: 'blue' },
        set: { minfo: hd('Brent') + li('Used for crude from Europe, Africa and much of the world.') + li('Traded as futures on an exchange, so the price updates all day.') } },
      { k: 'k2', say: F('<b>WTI</b> (West Texas Intermediate) is the US marker, priced where pipelines meet at <b>Cushing, Oklahoma</b>. Example: <b>${0}</b>.', MK[1][2]),
        on: 'm0 m1 minfo', tone: { m0: 'blue', m1: 'green' },
        set: { minfo: hd('WTI') + li('Light, sweet US crude.') + li('Its price depends on US pipeline and storage space as well as world demand.') } },
      { k: 'k3', say: F('<b>Dubai and Oman</b> mark Middle East crude, which is heavier and more <b>sour</b> (more sulfur). It matters most for Asia, including Japan. Example: <b>${0}</b>.', MK[2][2]),
        on: 'm0 m1 m2 minfo', tone: { m0: 'blue', m1: 'green', m2: 'amber' }, flash: 'm2',
        set: { minfo: hd('Dubai / Oman') + li('Most crude shipped to Asia from the Middle East is priced off this marker.') + li('Japan buys most of its crude from the Middle East, so this is the marker to watch.') } },
      { k: ['h3', 'q1', 'q2'], say: '<b>Quality</b> sets the differential. <b>Light</b> crude (high API gravity) gives more fuels; <b>sweet</b> crude (low sulfur) is cheaper to clean. Heavy, sour crude sells at a discount.',
        on: SCAT + ' qinfo' },
      { k: 'q2', say: F('Example: <b>Kirin Blend</b> is medium and sour, so it sells at Dubai <b>${0}</b>. A 2-million-barrel tanker is worth about <b>${1} million</b>.', DIFF.toFixed(2), (KVAL / 1e6).toFixed(1)),
        on: SCAT + ' kcard', flash: 'd' + KIRIN,
        set: { kcard: hd('Pricing one cargo') + li(F('Dubai ${0} − ${1} = <b>${2} / bbl</b>', MK[2][2], (-DIFF).toFixed(2), KPRICE.toFixed(2))) + li(F('× {0} bbl = <b>${1}</b>', fmt(CARGO), fmt(KVAL))) } },
      { k: ['h4', 'g1', 'g2'], say: F('Gas has its own markers, in <b>$ per MMBtu</b>: Henry Hub ${0}, TTF ${1}, JKM ${2}. Brent works out to about <b>${3}</b> on the same energy basis.', GAS[0][1], GAS[1][1], GAS[2][1], BRENT_GAS.toFixed(1)),
        on: GASB + ' ginfo', wait: 4600 },
      { k: ['h5', 't1'], say: 'Whenever you see a price, ask two questions: <b>which marker</b> is it linked to, and <b>what differential</b> applies?',
        on: 'm0 m1 m2 moral', tone: { m0: 'blue', m1: 'green', m2: 'amber' } }
    ]
  }));

  /* ======================= 3. Midstream: pipelines, LNG and storage ======================= */
  var TARIFF = 1.5, FLOW = 300000, DAY_REV = TARIFF * FLOW, YEAR_REV = DAY_REV * 365;
  var OIL1 = 75, OIL2 = 55;
  /* LNG: gas box 240 x 150 = 36,000 px²; liquid box 10 x 6 = 60 px² (1/600) */
  var GAS_W = 240, GAS_H = 150, LNG_W = 10, LNG_H = 6, LNG_T = -162;
  /* storage: spot, 6-month future, cost to store and finance (all $/bbl), tank size */
  var SPOT = 70, FUT = 73.5, STORE = 2, TANK = 1000000;
  var CONT = FUT - SPOT - STORE, CONT_USD = CONT * TANK;
  if (DAY_REV !== 450000 || YEAR_REV !== 164250000 || (GAS_W * GAS_H) / (LNG_W * LNG_H) !== 600 || CONT !== 1.5 || CONT_USD !== 1500000) throw new Error('og-midstream: data drifted');
  var LN = [['Gas field', 'offshore wells'], ['Liquefaction', F('cool to {0} °C', LNG_T)], ['LNG carrier', '2 to 3 weeks at sea'], ['Receiving terminal', 'tanks &amp; regas'], ['Users', 'power &amp; city gas']];
  var LN_ITEMS = LN.map(function (v, k) { return ['q' + k, 14 + k * 157, 30, 142, 58, 'toilgas-node gray', v[0] + '<small>' + v[1] + '</small>']; });
  var LN_WIRES = LN.slice(0, 4).map(function (v, k) { var x = 14 + k * 157 + 142; return ['lw' + k, 'M ' + x + ' 59 L ' + (x + 15) + ' 59', 'toilgas-gas']; });
  var LNG = 'q0 q1 q2 q3 q4', LNW = 'lw0 lw1 lw2 lw3';
  var PIPE = 'pipe p0 p1 p2 p3';
  S.push(lesson({
    level: 'core', id: 'og-midstream', pre: 'c3', title: 'Midstream: Pipelines, LNG and Storage', pillar: 'Midstream', file: 'midstream.md',
    tag: 'Midstream <b>moves and stores</b> oil and gas for a fee, so it earns on <b>volume and reliability</b>, not on the price.',
    notes: [
      ['h1', '# Pipelines'],
      ['l1', 'Pumps (oil) or compressors (gas) keep the flow moving'],
      ['l2', 'The owner earns a tariff for every barrel moved'],
      ['l3', 'Revenue follows volume, not the oil price'],
      ['b1', ''],
      ['h2', '# The LNG chain'],
      ['n1', 'Cool gas to about −162 °C and it turns liquid'],
      ['n2', 'The liquid takes about 1/600 of the space'],
      ['n3', 'Liquefaction → LNG carrier → receiving terminal → regasification'],
      ['b2', ''],
      ['h3', '# Storage'],
      ['s1', 'Tanks and caverns balance supply and demand'],
      ['s2', 'Contango: when the future price is above today\'s, storage can pay'],
      ['b3', ''],
      ['h4', '# Takeaway'],
      ['t1', 'Midstream earns on volume and reliability, not on price']
    ],
    items: [
      ['pipe', 40, 92, 720, 18, 'toilgas-pipe amber', ''],
      ['p0', 20, 30, 130, 50, 'toilgas-node green', 'Oil field<small>start</small>'],
      ['p1', 240, 30, 140, 50, 'toilgas-node blue', 'Pump station 1<small>adds pressure</small>'],
      ['p2', 440, 30, 140, 50, 'toilgas-node blue', 'Pump station 2<small>adds pressure</small>'],
      ['p3', 650, 30, 130, 50, 'toilgas-node purple', 'Terminal<small>end</small>'],
      ['tar', 40, 140, 380, 0, 'card green toilgas-box', hd('Tariff income') + li(F('{0} bbl/day × ${1} = <b>${2} a day</b>', fmt(FLOW), TARIFF.toFixed(2), fmt(DAY_REV))) + li(F('≈ <b>${0} million a year</b>', (YEAR_REV / 1e6).toFixed(1)))],
      ['oil', 450, 140, 310, 0, 'card amber toilgas-box', ''],
      ['gasbox', 120, 150, GAS_W, GAS_H, 'toilgas-shape toilgas-region blue', '<span>gas · 600</span>'],
      ['lngbox', 520, 222, LNG_W, LNG_H, 'toilgas-shape toilgas-region purple', ''],
      ['lnglab', 450, 250, 150, 0, 'toilgas-axl', '<b>LNG · 1</b>'],
      ['cold', 450, 130, 320, 0, 'card blue toilgas-box', hd('Liquefaction') + '<div class="toilgas-big">' + LNG_T + ' °C</div>' + li('Gas is cooled until it turns <b>liquid</b>, so it can travel by ship.')],
      ['jp', 40, 150, 720, 0, 'card purple toilgas-box', hd('Why it matters for Japan') + li('Japan has <b>no gas pipelines</b> from other countries. All the gas it imports arrives by ship as <b>LNG</b>.') + li('So LNG terminals, tanks and ships are part of Japan\'s energy security.')],
      ['tank', 90, 160, 140, 190, 'toilgas-tank amber', '<span>crude tank</span>'],
      ['sinfo', 290, 150, 470, 0, 'card amber toilgas-box', ''],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>Midstream earns on volume and reliability, not on price</span>']
    ].concat(LN_ITEMS),
    wires: LN_WIRES,
    css0: { tank: { '--lvl': '0.35' } },
    steps: [
      { k: ['h1', 'l1'], say: 'A <b>pipeline</b> is the cheapest way to move oil or gas over land. <b>Pump stations</b> (or compressors, for gas) add pressure along the way.',
        on: PIPE, send: [['p0', 'p1', 'crude'], ['p1', 'p2', 'crude']] },
      { k: 'l2', say: F('The owner earns a <b>tariff</b> per barrel. At {0} barrels a day and ${1} a barrel, that is <b>${2} every day</b>.', fmt(FLOW), TARIFF.toFixed(2), fmt(DAY_REV)),
        on: PIPE + ' tar', send: [['p2', 'p3', 'crude']], flash: 'tar' },
      { k: 'l3', say: F('Oil falls from ${0} to ${1}? The tariff income does <b>not change</b>. What hurts a pipeline is <b>less flow</b>: a stopped field or a broken pump.', OIL1, OIL2),
        on: PIPE + ' tar oil', tone: { oil: 'red' },
        set: { oil: hd('Oil price') + '<div class="toilgas-big">$' + OIL1 + ' → $' + OIL2 + '</div>' + li('Tariff income: <b>unchanged</b>.') + li('A pump outage that cuts flow by 10% cuts income by 10%.') } },
      { k: ['h2', 'n1'], say: F('Across oceans, gas travels as <b>LNG</b>. A liquefaction plant cools it to about <b>{0} °C</b>, where it turns into a liquid.', LNG_T),
        on: LNG + ' cold', w: LNW, tone: { q1: 'blue' }, flash: 'q1' },
      { k: 'n2', say: 'As a liquid, the same gas takes about <b>1/600</b> of the space. That is what makes shipping it worthwhile.',
        on: LNG + ' gasbox lngbox lnglab', w: LNW, tone: { q1: 'blue' }, flash: 'lngbox' },
      { k: 'n3', say: 'The chain: field → <b>liquefaction</b> → LNG carrier → <b>receiving terminal</b>, where it is stored and warmed back into gas (regasification) for power plants and city gas.',
        on: LNG + ' jp', w: LNW, tone: { q0: 'green', q1: 'blue', q2: 'blue', q3: 'purple', q4: 'purple' }, send: [['q1', 'q2', 'LNG'], ['q2', 'q3', 'LNG']] },
      { k: ['h3', 's1'], say: '<b>Storage</b> evens out the flow: tanks fill when supply runs ahead of demand and empty when it falls behind.',
        on: 'tank sinfo', css: { tank: { '--lvl': '0.8' } },
        set: { sinfo: hd('Why store?') + li('Ships arrive in big lots; refineries and power plants use a <b>steady flow</b>.') + li('Countries also keep <b>emergency stocks</b> for supply shocks.') } },
      { k: 's2', say: F('When the future price is <b>above</b> today\'s (contango), storage can pay: buy at ${0}, sell 6 months ahead at ${1}, pay ${2} to store and finance. Profit: <b>${3} a barrel</b>.', SPOT, FUT, STORE, CONT),
        on: 'tank sinfo', css: { tank: { '--lvl': '0.8' } }, tone: { sinfo: 'green' },
        set: { sinfo: hd('Contango trade (example)') + li(F('${0} − ${1} − ${2} = <b>${3} / bbl</b>', FUT, SPOT, STORE, CONT)) + li(F('× {0} bbl tank = <b>${1}</b>', fmt(TANK), fmt(CONT_USD))) + li('If the gap closes, the trade stops paying.') } },
      { k: ['h4', 't1'], say: 'Pipelines, LNG and storage are <b>infrastructure businesses</b>: long contracts and fees, paid for volume and for running reliably.',
        on: PIPE + ' tar moral' }
    ]
  }));

  /* ======================= 4. Downstream: refining, the crack spread, distribution ======================= */
  /* distillation cuts: [name, yield % of crude, tone] (example light-to-heavy split) */
  var CUT = [['LPG', 3, 'blue'], ['Naphtha / gasoline', 17, 'green'], ['Kerosene &amp; jet', 15, 'green'], ['Diesel (gas oil)', 25, 'amber'], ['Residue', 40, 'red']];
  var CUT_SUM = sum(CUT.map(function (c) { return c[1]; }));
  var RES0 = CUT[4][1], RES1 = 15, LIGHT0 = CUT_SUM - RES0, LIGHT1 = CUT_SUM - RES1;
  var S_IN = 1.5, S_OUT = 10; /* sulfur: % in feed, ppm in road fuel */
  /* 3-2-1 crack spread, example prices $/bbl */
  var CRUDE = 75, GASO = 93, DSL1 = 102, DSL2 = 90, RUN = 100000;
  var CS1 = (2 * GASO + DSL1 - 3 * CRUDE) / 3, CS2 = (2 * GASO + DSL2 - 3 * CRUDE) / 3;
  if (CUT_SUM !== 100 || LIGHT0 !== 60 || LIGHT1 !== 85 || CS1 !== 21 || CS2 !== 17 || CS1 * RUN !== 2100000 || CS2 * RUN !== 1700000) throw new Error('og-refining: data drifted');
  var CUT_ITEMS = CUT.map(function (c, k) { return ['cut' + k, 250, 56 + k * 62, 220, 0, 'toilgas-tag ' + c[2], c[0] + ' · <b>' + c[1] + '%</b>']; });
  var CUT_WIRES = CUT.map(function (c, k) { return ['cw' + k, 'M 210 ' + (70 + k * 62) + ' L 248 ' + (70 + k * 62), 'toilgas-oil toilgas-thin']; });
  var CUTS = CUT_ITEMS.map(function (c) { return c[0]; }).join(' '), CUTW = CUT_WIRES.map(function (c) { return c[0]; }).join(' ');
  var DIST = [['Refinery', 'tanks'], ['Terminal', 'storage'], ['Tank truck', 'or rail, ship'], ['Station', 'drivers'], ['Airport &amp; ports', 'jet &amp; marine fuel']];
  var DI_ITEMS = DIST.map(function (v, k) { return ['x' + k, 14 + k * 157, 160, 142, 62, 'toilgas-node gray', v[0] + '<small>' + v[1] + '</small>']; });
  var DI_WIRES = DIST.slice(0, 3).map(function (v, k) { var x = 14 + k * 157 + 142; return ['xw' + k, 'M ' + x + ' 191 L ' + (x + 15) + ' 191', 'toilgas-prod']; })
    .concat([['xw3', 'M 399 222 L 399 250 L 713 250 L 713 222', 'toilgas-prod']]);
  var TOWER = 'tower feed ' + CUTS;
  S.push(lesson({
    level: 'core', id: 'og-refining', pre: 'c4', title: 'Downstream: Refining and the Crack Spread', pillar: 'Downstream', file: 'refining.md',
    tag: 'A refinery splits and upgrades crude into fuels; its margin is the <b>crack spread</b> between product and crude prices.',
    notes: [
      ['h1', '# Distillation'],
      ['d1', 'Heat crude and split it by boiling point in a tall column'],
      ['d2', 'Light products rise to the top; heavy residue stays at the bottom'],
      ['b1', ''],
      ['h2', '# Upgrading'],
      ['g1', 'Crackers break heavy residue into lighter, higher-value fuels'],
      ['g2', 'Hydrotreaters remove sulfur to meet fuel standards'],
      ['b2', ''],
      ['h3', '# The crack spread'],
      ['c1', '3-2-1: 3 bbl crude → 2 bbl gasoline + 1 bbl diesel'],
      ['c2', 'Spread = (2 × gasoline + 1 × diesel − 3 × crude) ÷ 3'],
      ['c3', 'A quick gross margin, before operating costs'],
      ['b3', ''],
      ['h4', '# Distribution'],
      ['x1', 'Terminal → tank truck → service station'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'A refiner earns the spread between products and crude, not the price']
    ],
    items: [
      ['tower', 120, 40, 90, 330, 'toilgas-column', ''],
      ['feed', 14, 310, 90, 50, 'toilgas-node amber', 'Crude<small>heated</small>']
    ].concat(CUT_ITEMS).concat([
      ['dinfo', 500, 50, 280, 0, 'card amber toilgas-box', hd('Distillation') + li('A furnace heats crude to about 350 °C.') + li('Vapour rises and cools; each product <b>condenses</b> at its own height.')],
      ['crk', 500, 250, 280, 0, 'card purple toilgas-box', ''],
      ['hdt', 500, 50, 280, 0, 'card blue toilgas-box', hd('Hydrotreater') + '<div class="toilgas-big">' + S_IN + '% → ' + S_OUT + ' ppm</div>' + li('Hydrogen removes <b>sulfur</b>. Road fuel in Japan must have 10 ppm or less.')],
      ['b0', 40, 60, 90, 44, 'toilgas-tag amber', '3 × crude'],
      ['b1', 40, 120, 90, 44, 'toilgas-tag green', '2 × gasoline'],
      ['b2', 40, 180, 90, 44, 'toilgas-tag amber', '1 × diesel'],
      ['spread', 160, 50, 330, 0, 'card green toilgas-box', ''],
      ['scen', 510, 50, 260, 0, 'card red toilgas-box', '']
    ]).concat(DI_ITEMS).concat([
      ['dnote', 40, 290, 720, 0, 'card purple toilgas-box', hd('Distribution') + li('Pipelines or ships carry fuels to <b>terminals</b>; tank trucks take them to <b>stations</b>.') + li('In Japan, the number of service stations has fallen for decades as fuel demand shrinks.')],
      ['moral', 0, 395, 800, 0, 'moral toilgas-moral', '<span>A refiner earns the spread, not the price</span>']
    ]),
    wires: CUT_WIRES.concat(DI_WIRES),
    steps: [
      { k: ['h1', 'd1'], say: 'A refinery starts by <b>heating crude</b> and feeding it into a tall <b>distillation column</b>. The parts boil at different temperatures.',
        on: 'tower feed dinfo', send: [['feed', 'tower', 'crude']] },
      { k: 'd2', say: 'Light products such as LPG and naphtha rise to the <b>top</b>; diesel comes off lower; heavy <b>residue</b> stays at the bottom. This crude gives 40% residue.',
        on: TOWER + ' dinfo', w: CUTW },
      { k: ['h2', 'g1'], say: F('Residue is worth less than crude. <b>Crackers</b> break it into lighter fuels: residue falls from {0}% to <b>{1}%</b>, so light products rise from {2}% to <b>{3}%</b>.', RES0, RES1, LIGHT0, LIGHT1),
        on: TOWER + ' crk', w: CUTW, flash: 'cut4',
        set: { crk: hd('Cracker (upgrading)') + li(F('Residue <b>{0}% → {1}%</b>', RES0, RES1)) + li(F('Light products <b>{0}% → {1}%</b>', LIGHT0, LIGHT1)) + li('A <b>complex</b> refinery has more upgrading units, so it can buy cheaper heavy crude.') },
        send: [['cut4', 'crk', 'residue']] },
      { k: 'g2', say: '<b>Hydrotreaters</b> use hydrogen to take sulfur out, so fuels meet the rules for clean air.',
        on: TOWER + ' crk hdt', w: CUTW, tone: { cut1: 'green', cut3: 'green' } },
      { k: ['h3', 'c1'], say: 'To track the margin quickly, traders use the <b>3-2-1 crack spread</b>: 3 barrels of crude make roughly 2 of gasoline and 1 of diesel.',
        on: 'b0 b1 b2 spread',
        set: { spread: hd('3-2-1 crack spread') + li(F('Crude <b>${0}</b> · gasoline <b>${1}</b> · diesel <b>${2}</b>', CRUDE, GASO, DSL1)) } },
      { k: 'c2', say: F('Spread = (2 × {0} + {1} − 3 × {2}) ÷ 3 = <b>${3} a barrel</b>. That is the gross margin on every barrel of crude.', GASO, DSL1, CRUDE, CS1),
        on: 'b0 b1 b2 spread', flash: 'spread',
        set: { spread: hd('3-2-1 crack spread') + li(F('Crude <b>${0}</b> · gasoline <b>${1}</b> · diesel <b>${2}</b>', CRUDE, GASO, DSL1)) +
          li(F('(2 × {0} + {1} − 3 × {2}) ÷ 3', GASO, DSL1, CRUDE)) + '<div class="toilgas-big">$' + CS1 + ' / bbl</div>' + li(F('× {0} bbl/day = <b>${1}M a day</b>', fmt(RUN), (CS1 * RUN / 1e6).toFixed(1))) } },
      { k: 'c3', say: F('If diesel falls to ${0} and crude stays, the spread drops to <b>${1}</b>: ${2}M a day before operating costs. The crude price alone tells you little.', DSL2, CS2, (CS2 * RUN / 1e6).toFixed(1)),
        on: 'b0 b1 b2 spread scen', tone: { b2: 'red' },
        set: { scen: hd('Diesel weakens') + li(F('Diesel <b>${0} → ${1}</b>', DSL1, DSL2)) + li(F('Spread <b>${0} → ${1}</b>', CS1, CS2)) + li(F('<b>${0}M → ${1}M</b> a day', (CS1 * RUN / 1e6).toFixed(1), (CS2 * RUN / 1e6).toFixed(1))) } },
      { k: ['h4', 'x1'], say: 'Fuels then go by pipeline or ship to <b>terminals</b>, and by tank truck to <b>service stations</b>, airports and ports.',
        on: DI_ITEMS.map(function (d) { return d[0]; }).join(' ') + ' dnote', w: DI_WIRES.map(function (d) { return d[0]; }).join(' '),
        tone: { x0: 'purple', x1: 'blue', x2: 'blue', x3: 'green', x4: 'green' }, send: [['x0', 'x1', 'fuel'], ['x1', 'x2', 'fuel'], ['x2', 'x3', 'fuel']] },
      { k: ['h5', 't1'], say: 'High crude prices do not hurt a refiner if product prices rise as much. What matters is the <b>spread</b>, and how full and complex the plant is.',
        on: 'b0 b1 b2 spread moral' }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'og-value-chain': {
      facts: [['Upstream (E&amp;P)', 'Exploration and production: finding oil and gas and running the wells'], ['Midstream', 'Pipelines, ships, terminals and storage between the field and the refinery or city'],
        ['Downstream', 'Refining crude into fuels and chemicals feedstock, then selling them'], ['Lifting cost', 'The cost of producing one barrel from an existing well (not the cost of finding it)'],
        ['Integrated company', 'Owns several links of the chain, so a weak price in one part can be offset in another']],
      pitfalls: ['Calling every oil company "upstream": a refiner and a pipeline company react to prices very differently.', 'Mixing up rates and amounts: barrels per day is a rate, barrels is an amount.',
        'Forgetting royalties and taxes: a producer does not keep the whole gap between price and lifting cost.'],
      uses: ['Investors split company results by segment to see which part makes money.', 'Consultants map a client onto the chain before talking about systems or AI use cases.'],
      interview: [{ q: 'Why do integrated companies exist?', a: 'Different parts of the chain win at different times: when crude is cheap, refining margins often help; when crude is high, upstream earns more. Owning several links smooths results and secures supply.' },
        { q: 'Which segment is most exposed to the oil price?', a: 'Upstream, because its revenue is the crude price while its costs are mostly fixed. Midstream earns fees on volume and downstream earns a spread.' }]
    },
    'og-benchmarks': {
      facts: [['Brent', 'North Sea-based crude marker, the most widely used in world trade'], ['WTI', 'West Texas Intermediate, the US marker, priced at Cushing, Oklahoma'],
        ['Dubai / Oman', 'Markers for Middle East sour crude sold to Asia'], ['API gravity', 'A density scale: a higher number means lighter crude'],
        ['JKM / JCC', 'JKM: a spot LNG price for North-East Asia. JCC: the average price of crude imported into Japan, used in many LNG contracts']],
      pitfalls: ['Comparing a $/bbl oil price with a $/MMBtu gas price without converting the energy.', 'Assuming every crude sells at Brent: differentials of several dollars are normal.',
        'Ignoring timing: many contracts use an average price over a month, not the price on one day.'],
      uses: ['Traders hedge physical cargoes with benchmark futures.', 'Japanese utilities forecast LNG costs from JCC and JKM curves.'],
      interview: [{ q: 'Why does Asia care more about Dubai than WTI?', a: 'Most crude shipped to Asia comes from the Middle East and is priced off Dubai or Oman, so Asian refiners\' costs follow that marker.' },
        { q: 'What makes a crude more valuable?', a: 'Light, sweet crude gives more high-value fuels and needs less treatment, so it sells at a premium. Heavy, sour crude sells at a discount and needs a complex refinery.' }]
    },
    'og-midstream': {
      facts: [['Tariff', 'A fee per unit moved through a pipeline or terminal'], ['Compressor station', 'Raises gas pressure along a pipeline; pumps do the same for liquids'],
        ['LNG', 'Liquefied natural gas, cooled to about −162 °C, about 1/600 of the gas volume'], ['Regasification', 'Warming LNG back into gas at the receiving terminal'],
        ['Contango / backwardation', 'Future price above / below today\'s price; contango rewards storage']],
      pitfalls: ['Thinking a pipeline owner gains when prices rise: its income follows volume.', 'Forgetting boil-off: a small share of LNG evaporates every day in tanks and ships.',
        'Treating storage as free: tank rent and financing cost money every month.'],
      uses: ['Japanese utilities run LNG receiving terminals with large tanks along the coast.', 'Traders use storage to profit from contango.'],
      interview: [{ q: 'Why is LNG more expensive to move than pipeline gas?', a: 'Gas must be cooled to about −162 °C in a costly plant, carried in special ships and warmed again at the other end. Each step costs money and energy.' },
        { q: 'What is the main risk for a pipeline business?', a: 'Lower volume: a field declining, a customer closing or a long outage. Contracts such as ship-or-pay reduce that risk.' }]
    },
    'og-refining': {
      facts: [['Distillation column', 'Splits heated crude into cuts by boiling point'], ['Cracker (FCC, hydrocracker)', 'Breaks heavy molecules into lighter fuels'],
        ['Hydrotreater', 'Removes sulfur with hydrogen'], ['Crack spread', 'Value of products minus the cost of crude, per barrel'],
        ['Complexity', 'How much upgrading a refinery has; more complex plants can run cheaper, heavier crude']],
      pitfalls: ['Treating the crack spread as profit: energy, staff, maintenance and catalysts still have to be paid.', 'Using one spread for every refinery: product slates and crude diets differ.',
        'Forgetting that refinery utilisation matters: fixed costs spread over fewer barrels when a plant runs below capacity.'],
      uses: ['Refinery planners pick crudes with a linear programming (LP) model.', 'Analysts follow regional crack spreads to judge refining margins each week.'],
      interview: [{ q: 'Why can a refiner do well when oil prices are high?', a: 'Its margin is the gap between products and crude. If product prices rise as fast as crude, the spread, and so the margin, holds.' },
        { q: 'What does a cracker add?', a: 'It turns low-value heavy residue into gasoline and diesel, raising the share of high-value products from each barrel.' }]
    }
  });
})();
