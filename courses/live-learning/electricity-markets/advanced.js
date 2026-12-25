/* Electricity Markets & Retail track: Advanced lessons (level 'adv'):
 * risks, regulation, digital and AI: hedging wholesale price risk, Japan's market rules and who oversees them,
 * and AI forecasting with demand response.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes lines are found by key (N.at('k')).
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples; prices are example prices. Japan facts are structural.
 * Every class and id starts with telectricit- (kit in core.css, this level in advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telectricit-';
  var TONES = 'gray blue green red amber purple';
  var lst = function (s) { return Array.isArray(s) ? s : String(s).split(/\s+/).filter(Boolean); };
  var mk = function (p) { return function (keys) { return lst(keys).map(function (k) { return p + k; }); }; };
  var paint = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.length) a.show(on);
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var tone = function (a, id, t) { a.rm(id, TONES); if (t) a.add(id, t); };
  var tf = function (tpl) { var args = arguments; return tpl.replace(/\{(\d)\}/g, function (m, n) { return args[+n + 1]; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var box = function (id, x, y, w, html, t, more) { return I(id, x, y, html, { w: w, cls: 'card ' + (t || 'gray') + ' ' + P + 'box hidden' + (more ? ' ' + more : '') }); };
  var chip = function (id, x, y, w, html, t) { return I(id, x, y, html, { w: w, cls: P + 'chip ' + (t || 'gray') + ' hidden' }); };
  var moral = function (id, text) { return I(id, 40, 398, '<span>' + text + '</span>', { w: 720, cls: 'moral hidden' }); };
  var field = function (label, val, vid) { return '<div class="field"><i>' + label + '</i>' + tf('<b id="{0}">', vid || '') + val + '</b></div>'; };
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var r1 = function (x) { return Math.round(x * 10) / 10; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> line indexes */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('electricity-markets ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var S = [];

  /* ======================= 1. Hedging price risk ======================= */
  (function () {
    var p = P + 'a1-', ids = mk(p);
    var ALLOW = 14, BASEM = 2, MWH = 5000;           /* menu allows ¥14/kWh for energy; margin ¥2 at that cost */
    var HR = 0.75, FWD = 14.4;                       /* hedge ratio, forward price ¥/kWh */
    var SPOT = [10, 14, 18, 30];
    var UN = SPOT.map(function (s) { return r1(BASEM + ALLOW - s); });
    var HG = SPOT.map(function (s) { return r1(BASEM + ALLOW - (HR * FWD + (1 - HR) * s)); });
    var MU = UN.map(function (m) { return r1(m * MWH / 1000); }), MH = HG.map(function (m) { return r1(m * MWH / 1000); });
    var RU = r1(UN[0] - UN[3]), RH = r1(HG[0] - HG[3]);
    if (UN.join() !== '6,2,-2,-14' || HG.join() !== '2.7,1.7,0.7,-2.3' || MU.join() !== '30,10,-10,-70' ||
      MH.join() !== '13.5,8.5,3.5,-11.5' || RU !== 20 || RH !== 5) throw new Error('em-hedging: data');

    var ZERO = 200, K = 9, GX = function (g) { return 44 + 106 * g; };
    var UB = SPOT.map(function (s, g) { return p + 'u' + g; }), HB = SPOT.map(function (s, g) { return p + 'h' + g; });
    var UL = SPOT.map(function (s, g) { return p + 'ul' + g; }), HL = SPOT.map(function (s, g) { return p + 'hl' + g; });
    var SL = SPOT.map(function (s, g) { return p + 's' + g; });
    var bar = function (id, x, m, t) {
      var h = Math.round(Math.abs(m) * K);
      return I(id, x, m >= 0 ? ZERO - h : ZERO, '', { w: 34, h: Math.max(h, 2), cls: P + 'blk ' + t + ' hidden' });
    };
    var lab = function (id, x, m) {
      var h = Math.round(Math.abs(m) * K);
      return I(id, x - 8, m >= 0 ? ZERO - h - 18 : ZERO + h + 3, (m < 0 ? '−' : '+') + Math.abs(m).toFixed(1), { w: 50, cls: P + 'lbl ' + P + 'c ' + p + 'v hidden' });
    };
    var ALL = ids('set lgu lgh hed rng moral').concat(UB, HB, UL, HL, SL);
    var html = svg(tf('<path id="{0}zero" class="{1}axis" d="M 30 200 L 470 200"></path>', p, P));
    html += chip(p + 'set', 14, 14, 772, 'Menu fixed: ¥14 per kWh allowed for energy · margin ¥2.0 · 5,000 MWh a month', 'gray');
    html += chip(p + 'lgu', 30, 60, 200, 'Red: no hedge', 'red');
    html += chip(p + 'lgh', 240, 60, 200, 'Blue: 75% hedged', 'blue');
    SPOT.forEach(function (s, g) {
      var x = GX(g);
      html += I(SL[g], x - 10, 104, 'Spot ¥' + s, { w: 92, cls: P + 'lbl ' + P + 'c hidden' });
      html += bar(UB[g], x, UN[g], 'red') + lab(UL[g], x, UN[g]);
      html += bar(HB[g], x + 38, HG[g], 'blue') + lab(HL[g], x + 38, HG[g]);
    });
    html += box(p + 'hed', 500, 104, 286, hd('Hedge book') + field('Forward at ¥14.4', '75%') + field('Left to spot', '25%') +
      '<small>Energy cost = 0.75 × 14.4 + 0.25 × spot</small>', 'blue');
    html += box(p + 'rng', 500, 250, 286, hd('Cold month, spot ¥30') + field('No hedge', '−¥70M') + field('75% hedged', '−¥11.5M') +
      field('Margin range', '¥20 → ¥5'), 'purple');
    html += moral(p + 'moral', 'A hedge gives up some upside to survive the bad month.');

    var N = notes('em-hedging', [
      ['h1', '# Hedging price risk (example prices)'],
      ['st', 'Menu price fixed; it allows ¥14 per kWh for energy'],
      ['mg', 'Margin ¥2.0 at ¥14 · 5,000 MWh a month'],
      ['b1', ''],
      ['h2', '# No hedge: margin = 2 + 14 − spot'],
      ['un', 'Spot ¥10 / 14 / 18 / 30 → +6 / +2 / −2 / −14'],
      ['cm', 'Spot ¥30 for a month: −¥14 × 5,000 MWh = −¥70M'],
      ['b2', ''],
      ['h3', '# Hedge 75% with a forward at ¥14.4'],
      ['hw', 'From a generator, or futures on an exchange'],
      ['hc', 'Cost = 0.75 × 14.4 + 0.25 × spot'],
      ['hg', 'Margin +2.7 / +1.7 / +0.7 / −2.3'],
      ['b3', ''],
      ['h4', '# The trade-off'],
      ['tr', 'Range of margin: ¥20 → ¥5'],
      ['up', 'Calm months earn a little less (¥10M → ¥8.5M)'],
      ['vr', 'Volume risk: cold days raise demand and price together'],
      ['b4', ''],
      ['tk', 'Takeaway: give up some upside to survive the bad month']
    ]);
    var st = function (a, on, nU, nH, hl) {
      var show = ids(on).concat(SL);
      show = show.concat(UB.slice(0, nU), UL.slice(0, nU), HB.slice(0, nH), HL.slice(0, nH));
      paint(a, ALL, show);
      a.show(p + 'zero');
      mark(a, UB.concat(HB), ids(hl || ''), P + 'hl');
    };

    S.push({
      level: 'adv', id: 'em-hedging', title: 'Hedging Wholesale Price Risk', pillar: 'Risk', file: 'hedging.md',
      tag: 'A retailer with a fixed menu price is exposed to every move in the wholesale price. A <b>hedge</b> fixes the price of part of the volume in advance and narrows the range of outcomes.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'st', 'mg'), say: 'Hoshizora\'s menu price is fixed for months. It leaves <b>¥14 per kWh</b> for energy and earns ¥2.0 margin when energy costs exactly that.',
          run: function (a) { st(a, 'set', 0, 0); a.flash(p + 'set'); }, wait: 4000 },
        { line: N.at('h2', 'un'), say: 'With <b>no hedge</b>, the margin is simply 2 + 14 − spot. Cheap months are great, ¥18 already loses ¥2.',
          run: function (a) { st(a, 'set lgu', 4, 0); }, wait: 4200 },
        { line: N.at('cm'), say: 'A cold month with spot at ¥30 loses <b>¥14 per kWh</b>. On 5,000 MWh that is <b>−¥70M</b>, seven months of normal profit gone.',
          run: function (a) { st(a, 'set lgu', 4, 0, 'u3'); a.flash(p + 'u3'); }, wait: 4600 },
        { line: N.at('h3', 'hw'), say: 'So Hoshizora buys <b>75%</b> of next month\'s volume ahead at a fixed <b>¥14.4</b>: a forward contract with a generator, or futures on an exchange.',
          run: function (a) { st(a, 'set lgu hed', 4, 0); a.flash(p + 'hed'); }, wait: 4400 },
        { line: N.at('hc', 'hg'), say: 'Now only a quarter of the volume floats. Energy cost = 0.75 × 14.4 + 0.25 × spot, and the blue bars are much shorter in both directions.',
          run: function (a) { st(a, 'set lgu lgh hed', 4, 4); }, wait: 4600 },
        { line: N.at('hg'), say: 'At spot ¥30 the loss is ¥2.3 per kWh, <b>−¥11.5M</b> instead of −¥70M. Painful, but the company survives.',
          run: function (a) { st(a, 'set lgu lgh hed rng', 4, 4, 'u3 h3'); a.flash(p + 'rng'); }, wait: 4400 },
        { line: N.at('h4', 'up'), say: 'The price: in calm months the hedge earns a little less (¥1.7 instead of ¥2.0), and in a cheap month it misses most of the windfall.',
          run: function (a) { st(a, 'set lgu lgh hed rng', 4, 4, 'u0 h0 u1 h1'); }, wait: 4400 },
        { line: N.at('tr', 'vr'), say: 'The range of outcomes shrinks from <b>¥20 to ¥5</b> per kWh. One catch remains: on cold days demand rises with the price, so the unhedged share grows exactly when it hurts.',
          run: function (a) { st(a, 'set lgu lgh hed rng', 4, 4); a.flash(p + 'rng'); }, wait: 4800 },
        { line: N.at('tk'), say: 'Hedging is not about winning; it is about staying in business. Risk limits say how much may float.',
          run: function (a) { st(a, 'set lgu lgh hed rng moral', 4, 4); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 2. Rules of Japan's retail market ======================= */
  (function () {
    var p = P + 'a2-', ids = mk(p);
    /* [key, year, text, tone] */
    var TL = [
      ['y0', 2000, 'Large users (extra-high voltage) may choose', 'gray'],
      ['y1', 2005, 'Extended to all high-voltage users', 'gray'],
      ['y2', 2015, 'OCCTO and the market watchdog set up', 'amber'],
      ['y3', 2016, 'Full retail liberalisation: homes choose', 'green'],
      ['y4', 2020, 'Grid companies legally unbundled', 'blue']
    ];
    if (TL.length !== 5 || TL[3][1] !== 2016) throw new Error('em-rules: data');
    var TI = TL.map(function (t) { return p + t[0]; });
    var DUTY = ['Register with METI as a retailer', 'Secure enough supply for its customers', 'Explain terms before contract, give documents', 'Handle complaints and customer data properly'];
    var DR = DUTY.map(function (d, k) { return p + 'r' + k; });
    var W = ids('w0 w1 w2 w3');
    var ALL = ids('meti egc occto grid ret line moral').concat(TI);
    var html = svg(
      wire(W[0], 'M 206 196 L 226 210', { cls: P + 'wa' }) +
      wire(W[1], 'M 206 306 L 226 290', { cls: P + 'wr' }) +
      wire(W[2], 'M 594 196 L 574 210', { cls: P + 'wa' }) +
      wire(W[3], 'M 594 306 L 574 290', { cls: P + 'wb' }));
    html += I(p + 'line', 20, 56, '', { w: 760, h: 2, cls: p + 'tline hidden' });
    TL.forEach(function (t, k) {
      html += box(TI[k], 14 + 156 * k, 18, 148, hd(String(t[1])) + '<small>' + t[2] + '</small>', t[3]);
    });
    html += box(p + 'meti', 14, 160, 192, hd('METI') + '<small>Registers retailers, sets the rules</small>', 'amber');
    html += box(p + 'egc', 14, 272, 192, hd('Market watchdog (EGC)') + '<small>Checks fair trading and how customers are treated</small>', 'red');
    html += box(p + 'occto', 594, 160, 192, hd('OCCTO') + '<small>Plans, switching, grid-wide balance</small>', 'amber');
    html += box(p + 'grid', 594, 272, 192, hd('Grid company') + '<small>Wires, meters; same terms for every retailer</small>', 'blue');
    html += I(p + 'ret', 228, 160, hd('Retailer duties') + DUTY.map(function (d, k) {
      return tf('<div id="{0}" class="{1}row green"><i class="{1}sw"></i><b>', DR[k], P) + d + '</b></div>';
    }).join(''), { w: 344, cls: 'card green ' + P + 'box hidden' });
    html += moral(p + 'moral', 'Freedom to compete comes with duties to customers and the grid.');

    var N = notes('em-rules', [
      ['h1', '# How Japan opened the market'],
      ['y0', '2000: extra-high-voltage users may choose a supplier'],
      ['y1', '2005: extended to all high-voltage users (50 kW and up)'],
      ['y2', '2015: OCCTO set up; market watchdog (EGC) set up'],
      ['y3', 'April 2016: full retail liberalisation, homes included'],
      ['y4', 'April 2020: legal unbundling of transmission and distribution'],
      ['b1', ''],
      ['h2', '# Who does what'],
      ['me', 'METI (経済産業省): registration, rules'],
      ['eg', 'EGC (電力・ガス取引監視等委員会): watches the market'],
      ['oc', 'OCCTO (広域機関): plans, switching, wide-area balance'],
      ['gr', 'Grid company (一般送配電事業者): neutral wires and meters'],
      ['b2', ''],
      ['h3', '# A retailer\'s duties'],
      ['d1', 'Register as a retail electricity supplier (小売電気事業者)'],
      ['d2', 'Secure enough supply capacity for its customers'],
      ['d3', 'Explain terms before signing; give written documents'],
      ['d4', 'Handle complaints; protect customer data'],
      ['b3', ''],
      ['tk', 'Takeaway: freedom to compete comes with duties']
    ]);
    var st = function (a, nT, on, w, nD, hl) {
      paint(a, ALL, TI.slice(0, nT).concat(ids('line ' + (on || ''))));
      wires(a, W, ids(w || ''));
      DR.forEach(function (id, k) { if (k < nD) a.rm(id, P + 'off'); else a.add(id, P + 'off'); });
      mark(a, TI.concat(ids('meti egc occto grid')), ids(hl || ''), P + 'hl');
    };
    var actors = 'meti egc occto grid ret', W4 = 'w0 w1 w2 w3';

    S.push({
      level: 'adv', id: 'em-rules', title: 'Market Rules: Liberalisation and Who Oversees It', pillar: 'Regulation', file: 'market-rules.md',
      tag: 'Japan opened electricity retail step by step, ending with <b>full liberalisation in 2016</b> and <b>grid unbundling in 2020</b>. Retailers compete freely, but under registration and customer-protection duties.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'y0', 'y1'), say: 'Retail choice started at the top: in <b>2000</b> the largest users could pick a supplier, and by <b>2005</b> all high-voltage users such as offices and factories could.',
          run: function (a) { st(a, 2, '', '', 0, 'y0 y1'); }, wait: 4400 },
        { line: N.at('y2'), say: 'In <b>2015</b> two referees arrived: <b>OCCTO</b>, which coordinates the grid across areas, and the market surveillance commission, the watchdog.',
          run: function (a) { st(a, 3, '', '', 0, 'y2'); }, wait: 4200 },
        { line: N.at('y3'), say: 'In <b>April 2016</b> every home could choose its retailer. Hundreds of new retailers registered, from gas and phone companies to start-ups.',
          run: function (a) { st(a, 4, '', '', 0, 'y3'); a.flash(TI[3]); }, wait: 4200 },
        { line: N.at('y4'), say: 'In <b>April 2020</b> the grid businesses of the big utilities became separate companies, so the wires treat every retailer the same.',
          run: function (a) { st(a, 5, '', '', 0, 'y4'); }, wait: 4200 },
        { line: N.at('h2', 'me', 'eg'), say: '<b>METI</b> registers retailers and sets the rules. The <b>watchdog</b> checks fair trading and how retailers treat customers, and can recommend action.',
          run: function (a) { st(a, 5, actors, 'w0 w1', 0, 'meti egc'); }, wait: 4400 },
        { line: N.at('oc', 'gr'), say: '<b>OCCTO</b> receives plans and runs the switching system; the <b>grid company</b> carries power, reads meters and must offer the same terms to everyone.',
          run: function (a) { st(a, 5, actors, W4, 0, 'occto grid'); }, wait: 4400 },
        { line: N.at('h3', 'd1', 'd2'), say: 'A retailer must <b>register</b> before selling, and must <b>secure enough supply</b> for its customers: no promising power it cannot buy.',
          run: function (a) { st(a, 5, actors, W4, 2); }, wait: 4200 },
        { line: N.at('d3', 'd4'), say: 'Before a contract it must <b>explain the terms</b> and hand over documents, then deal with complaints and protect customer data.',
          run: function (a) { st(a, 5, actors, W4, 4); }, wait: 4200 },
        { line: N.at('tk'), say: 'Liberalisation did not remove rules; it moved them. Compliance is part of the product.',
          run: function (a) { st(a, 5, actors + ' moral', W4, 4); }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 3. AI forecasting and demand response ======================= */
  (function () {
    var p = P + 'a3-', ids = mk(p);
    var MWH = 5000, OLD = 5.0, NEW = 3.0, PEN = 6;          /* monthly MWh, error %, extra ¥/kWh per missed kWh */
    var MO = MWH * OLD / 100, MN = MWH * NEW / 100;
    var SAVE_M = (MO - MN) * 1000 * PEN, SAVE_Y = SAVE_M * 12;
    var HOMES = 2000, CUT = 0.5, PEAK = 40, REWARD = 15, EVENTS = 20;
    var DR_KWH = HOMES * CUT, DR_EV = DR_KWH * (PEAK - REWARD), DR_Y = DR_EV * EVENTS;
    if (MO !== 250 || MN !== 150 || SAVE_M !== 600000 || SAVE_Y !== 7200000 || DR_KWH !== 1000 || DR_EV !== 25000 || DR_Y !== 500000) throw new Error('em-ai: data');

    var G = ids('g0 g1 g2 g3');
    var W = ids('w0 w1 w2 w3');
    var ALL = ids('inp mdl old new sav dr1 dr2 dr3 dr4 moral').concat(G);
    var html = svg(
      wire(W[0], 'M 196 50 L 218 50', { cls: P + 'wm' }) +
      wire(W[1], 'M 640 78 L 640 92', { cls: P + 'wa' }) +
      wire(W[2], 'M 640 162 L 640 176', { cls: P + 'wa' }) +
      wire(W[3], 'M 640 242 L 640 256', { cls: P + 'wg' }));
    html += box(p + 'inp', 14, 14, 182, hd('Inputs') + '<small>30-min meter data, weather, calendar</small>', 'gray');
    html += box(p + 'mdl', 220, 14, 250, hd('AI demand model') + '<small>Learns each slot from the patterns</small>', 'purple');
    html += box(p + 'old', 14, 94, 456, hd('Old model: 5.0% error') + tf('<span class="{0}hbar" style="--c:var(--red)"><i style="--v:{1}"></i></span>', P, OLD * 18) +
      '<small>250 MWh missed a month</small>', 'red');
    html += box(p + 'new', 14, 166, 456, hd('AI model: 3.0% error') + tf('<span class="{0}hbar" style="--c:var(--green)"><i style="--v:{1}"></i></span>', P, NEW * 18) +
      '<small>150 MWh missed a month</small>', 'green');
    html += box(p + 'sav', 14, 240, 456, field('100 MWh × ¥6 imbalance cost', '¥600,000 a month') + field('A year', '¥7.2M'), 'purple');
    html += box(p + 'dr1', 494, 14, 292, hd('Tomorrow 18:00') + '<small>Forecast price ¥40 per kWh</small>', 'amber');
    html += box(p + 'dr2', 494, 94, 292, hd('App message') + '<small>2,000 homes asked to cut; ¥15 per kWh in points</small>', 'amber');
    html += box(p + 'dr3', 494, 178, 292, hd('Homes cut 0.5 kWh each') + '<small>1 MWh less to buy at ¥40</small>', 'green');
    html += box(p + 'dr4', 494, 258, 292, field('Per event', '¥25,000') + field('20 events a year', '¥500,000'), 'green');
    ['Consent for data', 'Explainable', 'Watch for drift', 'Human override'].forEach(function (g, k) {
      html += chip(G[k], 14 + 194 * k, 352, 184, g, 'blue');
    });
    html += moral(p + 'moral', 'AI pays when it cuts a cost you can measure.');

    var N = notes('em-ai', [
      ['h1', '# AI forecasting (example figures)'],
      ['in', 'Inputs: 30-min meter data, weather, calendar'],
      ['ol', 'Old model: 5.0% error → 250 MWh missed a month'],
      ['nw', 'AI model: 3.0% error → 150 MWh missed'],
      ['sv', '100 MWh × ¥6 = ¥600,000 a month, ¥7.2M a year'],
      ['b1', ''],
      ['h2', '# Demand response (DR)'],
      ['d1', 'Price forecast: tomorrow 18:00 at ¥40 per kWh'],
      ['d2', '2,000 enrolled homes asked to cut; ¥15 per kWh in points'],
      ['d3', '2,000 × 0.5 kWh = 1 MWh not bought'],
      ['d4', '1,000 × (40 − 15) = ¥25,000 per event; 20 events = ¥500,000'],
      ['b2', ''],
      ['h3', '# Guardrails'],
      ['g1', 'Consent and purpose limits for meter data'],
      ['g2', 'Explainable forecasts; watch for drift; human override'],
      ['b3', ''],
      ['tk', 'Takeaway: AI pays when it cuts a measurable cost']
    ]);
    var st = function (a, on, w, g) {
      paint(a, ALL, ids(on).concat(g ? G : []));
      wires(a, W, ids(w || ''));
    };
    var fc = 'inp mdl old new sav', dr = 'dr1 dr2 dr3 dr4';

    S.push({
      level: 'adv', id: 'em-ai', title: 'AI Forecasting and Demand Response', pillar: 'Digital & AI', file: 'ai-and-dr.md',
      tag: 'Two digital levers pay off quickly for a retailer: a <b>better demand forecast</b> cuts imbalance costs, and <b>demand response</b> pays customers to use less in the most expensive slots.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'in'), say: 'Smart meters give every customer\'s use in 30-minute slots. Joined with weather and the calendar, that history trains an <b>AI demand model</b>.',
          run: function (a) { st(a, 'inp mdl', 'w0'); }, wait: 4000 },
        { line: N.at('ol'), say: 'The old model, a spreadsheet of averages, missed by <b>5%</b>: about 250 MWh a month settled at imbalance prices.',
          run: function (a) { st(a, 'inp mdl old', 'w0'); }, wait: 4000 },
        { line: N.at('nw'), say: 'The new model learns how each slot reacts to temperature, holidays and school terms. Error falls to <b>3%</b>, 150 MWh a month.',
          run: function (a) { st(a, 'inp mdl old new', 'w0'); a.flash(p + 'new'); }, wait: 4200 },
        { line: N.at('sv'), say: 'Each missed kWh costs about ¥6 extra, so 100 MWh fewer misses save <b>¥600,000 a month</b>, ¥7.2M a year. That is a business case the CFO can check.',
          run: function (a) { st(a, fc, 'w0'); a.flash(p + 'sav'); }, wait: 4600 },
        { line: N.at('h2', 'd1'), say: 'The second lever is <b>demand response</b>. The model sees that tomorrow at 18:00 the price will be about ¥40 per kWh.',
          run: function (a) { st(a, fc + ' dr1', 'w0'); }, wait: 4000 },
        { line: N.at('d2'), say: 'The app asks 2,000 enrolled homes to use less at that time, and promises <b>¥15 per kWh</b> saved, paid in points.',
          run: function (a) { st(a, fc + ' dr1 dr2', 'w0 w1'); a.send(p + 'dr1', p + 'dr2', 'push'); }, wait: 4200 },
        { line: N.at('d3', 'd4'), say: 'Each home shifts half a kWh: 1 MWh not bought at ¥40. After paying the reward, Hoshizora keeps <b>¥25,000</b> per event, about ¥500,000 over 20 events a year.',
          run: function (a) { st(a, fc + ' ' + dr, 'w0 w1 w2 w3'); a.flash(p + 'dr4'); }, wait: 4800 },
        { line: N.at('h3', 'g1', 'g2'), say: 'Meter data shows when people are home, so use it only with <b>consent</b> and for stated purposes. Keep forecasts explainable, watch for drift, and let a human override.',
          run: function (a) { st(a, fc + ' ' + dr, 'w0 w1 w2 w3', true); }, wait: 4800 },
        { line: N.at('tk'), say: 'Start AI where the saving is measurable in yen per slot. Then customers, traders and auditors can all trust it.',
          run: function (a) { st(a, fc + ' ' + dr + ' moral', 'w0 w1 w2 w3', true); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'em-hedging': {
      facts: [['Forward contract', 'Agreement now to buy power for a future period at a fixed price'],
        ['Futures', 'Standardised forward traded on an exchange, settled in cash'],
        ['Hedge ratio', 'Share of expected volume with a fixed price'],
        ['Open position', 'Volume still exposed to the spot price'],
        ['Volume risk', 'Actual demand differs from the hedged amount, often in the same direction as price']],
      pitfalls: ['Hedging 100% of a forecast: in a mild month you sell the surplus back at a loss.',
        'Judging a hedge by its result in one month instead of by the risk it removed.',
        'Forgetting the collateral an exchange or counterparty may ask for when prices move.'],
      uses: ['Risk committees set a minimum and maximum hedge ratio for each month ahead.',
        'Pricing teams set fixed menus only for the share that is hedged.',
        'Finance plans cash for margin calls on futures.'],
      interview: [{ q: 'Why not hedge 100% of expected volume?', a: 'Because actual demand is uncertain. If demand comes in lower, the excess must be sold at the spot price, possibly at a loss, and a full hedge removes all benefit when prices fall.' }]
    },
    'em-rules': {
      facts: [['Full retail liberalisation (電力小売全面自由化)', 'Since April 2016 every customer in Japan can choose a retailer'],
        ['Legal unbundling (法的分離)', 'Since April 2020 the big utilities\' grid businesses are separate companies'],
        ['OCCTO (電力広域的運営推進機関)', 'Coordinates supply and demand across areas; receives plans; runs the switching system'],
        ['EGC', 'Electricity and Gas Market Surveillance Commission: monitors fair trading and consumer protection'],
        ['Regulated tariff (経過措置料金)', 'Old-style household tariff that former regional utilities still offer']],
      pitfalls: ['Launching a sales campaign before the retailer registration and contract documents are ready.',
        'Selling more than the supply you can secure in a tight season.',
        'Writing contract explanations that hide how the fuel adjustment or market-linked price works.'],
      uses: ['Compliance teams review every new menu\'s explanation documents before launch.',
        'Product teams check rule changes from METI and the watchdog each quarter.',
        'System teams build the OCCTO interfaces for plans and switching.'],
      interview: [{ q: 'Why does it matter that the grid companies are legally unbundled?', a: 'The wires and meters are a natural monopoly. Making them separate companies helps ensure they treat every retailer the same, which a competitive retail market needs.' }]
    },
    'em-ai': {
      facts: [['Demand response (DR, デマンドレスポンス)', 'Paying or rewarding customers to change use at chosen times'],
        ['Model drift', 'A model gets worse because behaviour or conditions change'],
        ['Feature', 'An input to a model, such as temperature or day type'],
        ['Baseline', 'The use a customer would have had without the DR request; the reward is paid against it']],
      pitfalls: ['Measuring a forecast model only on average error, not on the expensive peak slots.',
        'Using meter data for marketing without the customer\'s consent.',
        'Paying DR rewards against a baseline that customers can game.'],
      uses: ['Retailers send DR requests on hot or cold days through their apps.',
        'Trading desks combine AI forecasts with a human check before bids close.',
        'Data teams retrain models each season and compare them with the old one.'],
      interview: [{ q: 'How would you prove an AI forecast is worth paying for?', a: 'Back-test it on past slots against the current method, convert the change in missed kWh into imbalance cost, and run it in parallel live before switching over.' }]
    }
  });
})();
