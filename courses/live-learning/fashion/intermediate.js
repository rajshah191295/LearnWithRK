/* Fashion & Apparel track: Intermediate lessons (level 'mid'): core processes, IT systems, data and KPIs.
 * 1. Buying by size (the size curve)  2. Sell-through, weeks of cover and open-to-buy
 * 3. The SKU and the fashion systems map (sample architecture diagram).
 * Uses the stage kit window.TFASHION from core.js (paint() shows exactly the listed keys, so every step
 * paints its full end state). Notes lines are found by fixed keys with at(). Every number on stage comes from
 * the fixed data below, with checks that throw if it drifts. Every class and id starts with tfashion-.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TFASHION;
  var yen = K.yen, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, jp = K.jp, F = K.fmt;
  var S = [];
  var sideOf = function (st) {
    return function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
  };

  /* ======================= 1. Buying by size: the size curve ======================= */
  (function () {
    var st = K.stage('tfashion-m1-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('size-curve', [
      ['h1', '# One knit style, 1,000 units'],
      ['sizes', 'Five sizes: XS · S · M · L · XL'],
      ['', ''],
      ['h2', '# Buy 1: equal stacks'],
      ['flat', '200 units of every size'],
      ['res1', 'M and L sell out; XS and XL are left over'],
      ['broken', 'A broken size run sells slowly: markdowns follow'],
      ['', ''],
      ['h3', '# Buy 2: follow the size curve'],
      ['curve', 'Last season: XS 8% · S 22% · M 34% · L 24% · XL 12%'],
      ['res2', 'Sell-through 79% → 98%'],
      ['pack', 'Ship to stores in pre-packs of 1-2-3-2-1'],
      ['', ''],
      ['take', '→ Buy the sizes customers wear, not equal stacks']
    ]);
    var at = nt.at;
    var SZ = ['XS', 'S', 'M', 'L', 'XL'];
    var CURVE = [0.08, 0.22, 0.34, 0.24, 0.12];
    var TOTAL = 1000;
    var FLAT = [200, 200, 200, 200, 200];
    var CBUY = CURVE.map(function (c) { return Math.round(c * TOTAL); });
    /* this season's real demand (unknown when buying) */
    var DEM = [70, 230, 330, 250, 120];
    var PACK = [1, 2, 3, 2, 1], PACK_N = sum(PACK), PACKS = Math.floor(TOTAL / PACK_N);
    var sold = function (buy) { return buy.map(function (b, k) { return Math.min(b, DEM[k]); }); };
    var left = function (buy) { return buy.map(function (b, k) { return Math.max(0, b - DEM[k]); }); };
    var lost = function (buy) { return buy.map(function (b, k) { return Math.max(0, DEM[k] - b); }); };
    var SF = sum(sold(FLAT)), LF = sum(left(FLAT)), XF = sum(lost(FLAT));
    var SC_ = sum(sold(CBUY)), LC = sum(left(CBUY)), XC = sum(lost(CBUY));
    if (sum(CBUY) !== TOTAL || sum(FLAT) !== TOTAL || sum(DEM) !== TOTAL || Math.abs(sum(CURVE) - 1) > 1e-9 ||
      SF !== 790 || LF !== 210 || XF !== 210 || SC_ !== 980 || LC !== 20 || XC !== 20 || PACK_N !== 9 || PACKS !== 111) throw new Error('size-curve: data');
    var X0 = 50, DX = 100, BW = 64, BASE = 320, SCL = 0.55;
    var hy = function (v) { return Math.round(v * SCL); };
    var bx = function (k) { return X0 + k * DX; };
    /* overlay boxes: leftover (above demand) and lost sales (between bar top and demand) */
    var OV = [];
    var overlays = function (tag, buy) {
      return buy.map(function (b, k) {
        var out = '';
        if (b > DEM[k]) { OV.push('l' + tag + k); out += I('l' + tag + k, bx(k), BASE - hy(b), '', { w: BW, h: hy(b) - hy(DEM[k]), cls: 'tfashion-over amber' }); }
        if (DEM[k] > b) { OV.push('x' + tag + k); out += I('x' + tag + k, bx(k), BASE - hy(DEM[k]), '', { w: BW, h: hy(DEM[k]) - hy(b), cls: 'tfashion-lost red' }); }
        return out;
      }).join('');
    };
    var ovKeys = function (tag) { return OV.filter(function (k) { return k.charAt(1) === tag; }).join(' '); };
    var setBars = function (a, buy, dem) {
      buy.forEach(function (b, k) {
        var top = dem ? Math.max(b, DEM[k]) : b;
        a.css(st.id('b' + k), 'top', (BASE - hy(b)) + 'px');
        a.css(st.id('b' + k), 'height', hy(b) + 'px');
        a.move(st.id('v' + k), bx(k) - 10, BASE - hy(top) - 20);
        st.text(a, 'v' + k, n(b));
      });
    };
    var base = 'axis cap ' + K.keys('x', 5);
    var bars = K.keys('b', 5) + ' ' + K.keys('v', 5);
    var dems = K.keys('d', 5);
    var html =
      I('axis', X0 - 16, BASE, '', { w: 5 * DX, h: 2, cls: 'tfashion-axis' }) +
      I('cap', 24, 30, 'Sora Basics · crew-neck knit (fictional)', { w: 540, cls: 'tfashion-cap' }) +
      SZ.map(function (s, k) {
        return I('b' + k, bx(k), BASE - hy(200), '', { w: BW, h: hy(200), cls: 'tfashion-col blue' }) +
          I('v' + k, bx(k) - 10, BASE - hy(200) - 20, n(200), { w: BW + 20, cls: 'tfashion-val' }) +
          I('x' + k, bx(k) - 10, BASE + 8, s, { w: BW + 20, cls: 'tfashion-xl tfashion-sz' }) +
          I('p' + k, bx(k) - 10, BASE + 30, pct(CURVE[k]), { w: BW + 20, cls: 'tfashion-tag purple' }) +
          I('k' + k, bx(k) - 10, BASE + 30, '×' + PACK[k], { w: BW + 20, cls: 'tfashion-tag green' }) +
          I('d' + k, bx(k) - 8, BASE - hy(DEM[k]) - 1, '', { w: BW + 16, h: 0, cls: 'tfashion-dem' });
      }).join('') +
      overlays('f', FLAT) + overlays('c', CBUY) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('t0', 600, 236, '', { w: 188, cls: 'tfashion-tile amber' }) +
      I('t1', 600, 310, '', { w: 188, cls: 'tfashion-tile red' }) +
      I('moral', 0, 392, '<span>Buy the sizes customers wear, not equal stacks</span>', { w: 800, cls: 'moral tfashion-moral' });
    var tiles = function (a, s, l, x) {
      st.text(a, 't0', K.tile('Sell-through', pct(s / TOTAL), F('{0} of {1} sold', n(s), n(TOTAL))));
      st.text(a, 't1', K.tile('Lost sales · left over', n(x) + ' · ' + n(l), 'units'));
    };
    S.push({
      level: 'mid', id: 'size-curve', title: 'Buying by Size: the Size Curve', pillar: 'Buying', file: 'size-curve.md',
      tag: 'A buy with <b>equal stacks</b> of every size sells out in M and L and is left over in XS and XL; the <b>size curve</b> fixes it.',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'sizes'), say: F('A buyer orders <b>{0}</b> units of one knit. The style is right; now the units must be split across <b>five sizes</b>.', n(TOTAL)), run: function (a) {
          side(a, 'The size split', ['Same style, five SKUs.', 'Each size is its own stock problem.']);
          setBars(a, FLAT);
          st.paint(a, base + ' side');
        }, wait: 3400 },
        { line: at('h2', 'flat'), say: 'The easy answer: <b>200 of every size</b>. It looks fair and is quick to order.', run: function (a) {
          side(a, 'Buy 1: equal stacks', ['200 × 5 = 1,000 units.', 'No data used.']);
          setBars(a, FLAT);
          st.paint(a, base + ' ' + bars + ' side');
        }, wait: 3400 },
        { line: at('res1'), say: F('Real demand is not flat. The dashed lines show it: <b>M and L sell out</b> (red, {0} sales lost) while XS and XL are <b>left over</b> (amber).', n(XF)), run: function (a) {
          side(a, 'Demand this season', SZ.map(function (s, k) { return s + ' <b>' + n(DEM[k]) + '</b>'; }));
          setBars(a, FLAT, true);
          st.paint(a, base + ' ' + bars + ' ' + dems + ' ' + ovKeys('f') + ' side');
        }, wait: 4000 },
        { line: at('broken'), say: F('Only <b>{0}%</b> sells. The rest is a <b>broken size run</b>: shoppers who wear M find only XS and XL, so the style needs a markdown.', Math.round(SF / TOTAL * 100)), run: function (a) {
          side(a, 'Broken size run', ['Core sizes gone, edge sizes left.', 'Customers think the style is “sold out”.']);
          setBars(a, FLAT, true);
          tiles(a, SF, LF, XF);
          st.paint(a, base + ' ' + bars + ' ' + dems + ' ' + ovKeys('f') + ' side t0 t1');
          a.flash(st.ids('t0 t1'));
        }, wait: 4000 },
        { line: at('h3', 'curve'), say: 'Last season’s sales give a <b>size curve</b>: the share of units each size sold when stock was available.', run: function (a) {
          side(a, 'Size curve', ['From last season’s sales by size.', 'Use sales when all sizes were in stock.']);
          setBars(a, FLAT);
          st.paint(a, base + ' ' + bars + ' ' + K.keys('p', 5) + ' side');
        }, wait: 3800 },
        { line: at('curve'), say: 'Buy 2 follows the curve: <b>' + CBUY.map(function (b, k) { return SZ[k] + ' ' + b; }).join(', ') + '</b>. Same 1,000 units, a different shape.', run: function (a) {
          side(a, 'Buy 2: by the curve', ['1,000 × share of each size.', 'Same budget, same style.']);
          setBars(a, CBUY);
          st.paint(a, base + ' ' + bars + ' ' + K.keys('p', 5) + ' side');
        }, wait: 3800 },
        { line: at('res2'), say: F('Against the same demand, <b>{0}%</b> sells. Only {1} units are left over and {2} sales are lost.', Math.round(SC_ / TOTAL * 100), LC, XC), run: function (a) {
          side(a, 'Result', ['The curve is not perfect: demand moved a little.', 'Small misses, not broken runs.']);
          setBars(a, CBUY, true);
          tiles(a, SC_, LC, XC);
          st.paint(a, base + ' ' + bars + ' ' + dems + ' ' + ovKeys('c') + ' ' + K.keys('p', 5) + ' side t0 t1');
          a.flash(st.ids('t0'));
        }, wait: 4000 },
        { line: at('pack'), say: F('Stores receive <b>pre-packs</b>: one box of {0} units in the ratio 1-2-3-2-1. {1} packs carry {2} units, close to the curve and cheap to handle.', PACK_N, PACKS, n(PACKS * PACK_N)), run: function (a) {
          side(a, 'Pre-packs', ['A pack is one carton, one scan.', 'Small stores get packs; big stores get extra loose units.']);
          setBars(a, CBUY);
          st.paint(a, base + ' ' + bars + ' ' + K.keys('k', 5) + ' side');
        }, wait: 4000 },
        { line: at('take'), say: 'Size curves differ by <b>store and region</b> too, so good allocation systems keep a curve per store cluster.', run: function (a) {
          side(a, 'Takeaway', ['Buy and allocate by size curve.', 'Watch sell-through by size, not only by style.']);
          setBars(a, CBUY);
          tiles(a, SC_, LC, XC);
          st.paint(a, base + ' ' + bars + ' ' + K.keys('p', 5) + ' side t0 t1 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'size-curve': {
        facts: [['Size curve', 'The share of a style’s units that each size sells, used to split a buy across sizes.'],
          ['SKU', 'Stock-keeping unit: one style in one colour and one size.'],
          ['Broken size run', 'A style that has lost its core sizes; what is left sells slowly.'],
          ['Pre-pack', 'A carton with a fixed size ratio (e.g. 1-2-3-2-1) shipped to stores as one unit.'],
          ['Lost sales', 'Demand that could not be served because the size was out of stock; it never shows in sales data.']],
        pitfalls: ['Building the curve from sales in weeks when some sizes were already sold out: it under-counts the popular sizes.',
          'Using one national curve for every store, when city and suburban stores sell different sizes.',
          'Judging a style “a failure” when only its size split was wrong.'],
        uses: ['Splitting a buy across sizes before the order is placed.', 'Setting pre-pack ratios with the warehouse.',
          'Allocating stock to store clusters and planning size-level replenishment.'],
        interview: [{ q: 'Why should a size curve be built from weeks when every size was in stock?',
          a: 'When a size sells out, its sales stop even though demand continues. Weeks with stock-outs make popular sizes look smaller than they are, and the next buy repeats the mistake.' }]
      }
    });
  })();

  /* ======================= 2. Sell-through, weeks of cover, open-to-buy ======================= */
  (function () {
    var st = K.stage('tfashion-m2-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('open-to-buy', [
      ['h1', '# Women’s knitwear, autumn (fictional)'],
      ['recv', 'Received 10,000 units in week 1'],
      ['', ''],
      ['h2', '# Two weekly KPIs'],
      ['st', 'Sell-through = units sold ÷ units received'],
      ['woc', 'Weeks of cover = stock ÷ this week’s sales'],
      ['', ''],
      ['h3', '# Open-to-buy (OTB) for next month, units'],
      ['otb', 'OTB = planned sales + planned end stock'],
      ['otb2', '      − opening stock − stock on order'],
      ['hot', 'Sales run hot → OTB grows → chase best-sellers'],
      ['cold', 'Sales run cold → OTB below zero → cancel or delay orders'],
      ['', ''],
      ['take', '→ Look every week, and keep budget to react']
    ]);
    var at = nt.at;
    var RECV = 10000;
    var WS = [800, 1000, 1200, 1100, 900, 800, 700, 600];
    var CUM = [], STOCK = [];
    WS.reduce(function (c, v, k) { CUM[k] = c + v; STOCK[k] = RECV - CUM[k]; return CUM[k]; }, 0);
    var ST4 = CUM[3] / RECV, WOC4 = STOCK[3] / WS[3], ST8 = CUM[7] / RECV, WOC8 = STOCK[7] / WS[7];
    /* OTB plan for the next month */
    var PS = 4000, PE = 6000, OPEN = 7000, ORD = 2000, OTB = PS + PE - OPEN - ORD;
    var PS_HOT = 5000, OTB_HOT = PS_HOT + PE - OPEN - ORD;
    var PS_COLD = 3000, PE_COLD = 5000, OTB_COLD = PS_COLD + PE_COLD - OPEN - ORD;
    if (CUM[7] !== 7100 || STOCK[3] !== 5900 || Math.round(ST4 * 100) !== 41 || WOC4.toFixed(1) !== '5.4' || Math.round(ST8 * 100) !== 71 ||
      WOC8.toFixed(1) !== '4.8' || OTB !== 1000 || OTB_HOT !== 2000 || OTB_COLD !== -1000) throw new Error('open-to-buy: data');
    var X0 = 40, DX = 64, BW = 44, BASE = 300, SCL = 0.11;
    var hy = function (v) { return Math.round(v * SCL); };
    var bx = function (k) { return X0 + k * DX; };
    var weeks = function (nw) { return range(nw).map(function (k) { return 'w' + k + ' s' + k + ' q' + k; }).join(' '); };
    var chart = 'axis cap ' + K.keys('wl', 8);
    var otbRow = function (vals, tones) {
      return vals.map(function (v, k) { return '<span class="tfashion-eq ' + tones[k] + '">' + v + '</span>'; }).join('');
    };
    var otbCard = function (a, title, ps, pe, res) {
      st.text(a, 'otb', hd(title) +
        '<div class="tfashion-eqrow">' + otbRow([K.tile('Planned sales', n(ps)), '+', K.tile('Planned end stock', n(pe)), '−', K.tile('Opening stock', n(OPEN)), '−', K.tile('On order', n(ORD)), '=', K.tile('OTB', n(res))],
          ['green', 'op', 'blue', 'op', 'gray', 'op', 'gray', 'op', res < 0 ? 'red' : 'purple']) + '</div>');
    };
    S.push({
      level: 'mid', id: 'open-to-buy', title: 'Sell-Through, Weeks of Cover and Open-to-Buy', pillar: 'KPIs', file: 'open-to-buy.md',
      tag: 'Two weekly numbers tell a merchandiser how a line is selling, and <b>open-to-buy</b> turns them into how much more to order.',
      code: nt.code,
      html:
        I('axis', X0 - 12, BASE, '', { w: 8 * DX, h: 2, cls: 'tfashion-axis' }) +
        I('cap', 24, 30, F('Weekly sales of {0} units received', n(RECV)), { w: 520, cls: 'tfashion-cap' }) +
        WS.map(function (v, k) {
          return I('w' + k, bx(k), BASE - hy(v), '', { w: BW, h: hy(v), cls: 'tfashion-col blue' }) +
            I('s' + k, bx(k) - 10, BASE - hy(v) - 20, n(v), { w: BW + 20, cls: 'tfashion-val' }) +
            I('wl' + k, bx(k) - 10, BASE + 6, F('wk {0}', k + 1), { w: BW + 20, cls: 'tfashion-xl' }) +
            I('q' + k, bx(k) - 10, BASE + 26, n(STOCK[k]), { w: BW + 20, cls: 'tfashion-tick' });
        }).join('') +
        I('ql', X0 - 12, BASE + 46, 'stock left at week end ↑', { w: 260, cls: 'tfashion-tick tfashion-l' }) +
        I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
        I('t0', 600, 236, K.tile('Sell-through · wk 4', pct(ST4), F('{0} ÷ {1}', n(CUM[3]), n(RECV))), { w: 188, cls: 'tfashion-tile green' }) +
        I('t1', 600, 310, K.tile('Weeks of cover · wk 4', WOC4.toFixed(1), F('{0} ÷ {1}', n(STOCK[3]), n(WS[3]))), { w: 188, cls: 'tfashion-tile blue' }) +
        I('t2', 600, 236, K.tile('Sell-through · wk 8', pct(ST8), F('{0} ÷ {1}', n(CUM[7]), n(RECV))), { w: 188, cls: 'tfashion-tile green' }) +
        I('t3', 600, 310, K.tile('Weeks of cover · wk 8', WOC8.toFixed(1), F('{0} ÷ {1}', n(STOCK[7]), n(WS[7]))), { w: 188, cls: 'tfashion-tile blue' }) +
        I('otb', 16, 60, '', { w: 568, cls: 'card gray tfashion-card' }) +
        I('chase', 16, 216, li(F('Reforecast: next month’s sales {0} instead of {1}. OTB doubles to <b>{2}</b>: a <b>chase</b> order for the best colours.', n(PS_HOT), n(PS), n(OTB_HOT)), 'tfashion-good'), { w: 568, cls: 'card green tfashion-card' }) +
        I('cancel', 16, 216, li(F('Sales {0}, end stock cut to {1}: OTB is <b>{2}</b>. Delay or cancel orders, or plan a markdown.', n(PS_COLD), n(PE_COLD), n(OTB_COLD)), 'tfashion-bad'), { w: 568, cls: 'card red tfashion-card' }) +
        I('kpi', 16, 60, '<table class="tfashion-tbl tfashion-kpi"><tr><th>KPI</th><th>Formula</th><th>Tells you</th></tr>' +
          '<tr><td>Sell-through</td><td>sold ÷ received</td><td>Is the buy selling?</td></tr>' +
          '<tr><td>Full-price sell-through</td><td>sold at full price ÷ received</td><td>Was the buy right?</td></tr>' +
          '<tr><td>Weeks of cover</td><td>stock ÷ weekly sales</td><td>Too much or too little stock?</td></tr>' +
          '<tr><td>Open-to-buy</td><td>plan − stock − on order</td><td>How much more can I order?</td></tr>' +
          '<tr><td>GMROI</td><td>gross margin ÷ average stock at cost</td><td>Does the stock earn its keep?</td></tr></table>', { w: 568, cls: 'card gray tfashion-card' }) +
        I('moral', 0, 392, '<span>Look every week, and keep budget to react</span>', { w: 800, cls: 'moral tfashion-moral' }),
      steps: [
        { line: at('h1', 'recv'), say: F('A knitwear line receives <b>{0}</b> units in week 1. A merchandiser now watches it every Monday.', n(RECV)), run: function (a) {
          side(a, 'The weekly review', ['Sales, stock and orders, by line.', 'Every Monday morning.']);
          st.paint(a, chart + ' side');
        }, wait: 3400 },
        { line: at('recv'), say: 'Sales build to a peak in week 3, then slow down as the season moves on. Under each week: the <b>stock left</b>.', run: function (a) {
          side(a, 'The sales curve', ['Peak early, then decline.', 'Stock falls each week.']);
          st.paint(a, chart + ' ' + weeks(8) + ' ql side');
        }, wait: 3600 },
        { line: at('h2', 'st'), say: F('<b>Sell-through</b> after week 4: {0} sold of {1}, so <b>{2}</b>. Compare it with the plan for week 4.', n(CUM[3]), n(RECV), pct(ST4)), run: function (a) {
          side(a, 'Sell-through', ['Cumulative, from day one.', 'Compare with the plan curve, not with 100%.']);
          st.paint(a, chart + ' ' + weeks(4) + ' ql side t0');
          a.flash(st.id('t0'));
        }, wait: 3800 },
        { line: at('woc'), say: F('<b>Weeks of cover</b>: {0} units left ÷ {1} a week = <b>{2} weeks</b>. Enough stock for the five weeks of season left?', n(STOCK[3]), n(WS[3]), WOC4.toFixed(1)), run: function (a) {
          side(a, 'Weeks of cover', ['How long stock lasts at today’s rate.', 'Too high → markdown risk. Too low → lost sales.']);
          st.paint(a, chart + ' ' + weeks(4) + ' ql side t0 t1');
          a.flash(st.id('t1'));
        }, wait: 4000 },
        { line: at('woc'), say: F('By week 8, sell-through is <b>{0}</b> and cover is {1} weeks of a slowing rate: time to plan the markdown.', pct(ST8), WOC8.toFixed(1)), run: function (a) {
          side(a, 'Week 8', ['Sales are falling, cover is not.', 'The markdown decision comes next.']);
          st.paint(a, chart + ' ' + weeks(8) + ' ql side t2 t3');
        }, wait: 3800 },
        { line: at('h3', 'otb', 'otb2'), say: F('<b>Open-to-buy</b> is the budget still free to spend. For next month: {0} + {1} − {2} − {3} = <b>{4}</b> units.', n(PS), n(PE), n(OPEN), n(ORD), n(OTB)), run: function (a) {
          otbCard(a, 'Open-to-buy, next month (units)', PS, PE, OTB);
          st.paint(a, 'otb');
        }, wait: 4200 },
        { line: at('hot'), say: F('If sales run hot, the plan is raised. OTB grows to <b>{0}</b> and pays for a <b>chase</b> re-order.', n(OTB_HOT)), run: function (a) {
          otbCard(a, 'Sales running hot', PS_HOT, PE, OTB_HOT);
          st.paint(a, 'otb chase');
        }, wait: 4000 },
        { line: at('cold'), say: F('If sales run cold, OTB goes <b>below zero</b> ({0}): too much is already owned or ordered.', n(OTB_COLD)), run: function (a) {
          otbCard(a, 'Sales running cold', PS_COLD, PE_COLD, OTB_COLD);
          st.paint(a, 'otb cancel');
        }, wait: 4000 },
        { line: at('st', 'woc', 'otb'), say: 'These KPIs sit together on every merchandising report, with <b>GMROI</b> to show whether the stock earns its keep.', run: function (a) {
          st.paint(a, 'kpi');
        }, wait: 4400 },
        { line: at('take'), say: 'A merchandiser looks <b>every week</b> and keeps part of the budget open, so the season can be steered, not just watched.', run: function (a) {
          side(a, 'Takeaway', ['Sell-through: is it selling?', 'Cover: how long will it last?', 'OTB: what can I still buy?']);
          st.paint(a, chart + ' ' + weeks(8) + ' ql side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'open-to-buy': {
        facts: [['Sell-through', 'Units sold ÷ units received, usually cumulative from the first week.'],
          ['Weeks of cover', 'Stock ÷ the current weekly sales rate: how many weeks the stock lasts.'],
          ['Open-to-buy (OTB)', 'Planned sales + planned end stock − opening stock − on order: the budget still free.'],
          ['GMROI', 'Gross margin ÷ average inventory at cost: how much margin each yen of stock earns.'],
          ['Chase', 'An in-season re-order of a best-seller, paid from open-to-buy.']],
        pitfalls: ['Spending the whole OTB at the start of the season, leaving nothing to chase winners.',
          'Reading weeks of cover from an average of old weeks when sales are falling fast.',
          'Forgetting stock already on order, so the OTB looks bigger than it is.'],
        uses: ['The Monday trading meeting.', 'Deciding whether to chase, hold or cancel orders.',
          'Agreeing monthly budgets between merchandising and finance.'],
        interview: [{ q: 'Planned sales 4,000, planned end stock 6,000, opening stock 7,000, on order 2,000. What is the OTB?',
          a: '4,000 + 6,000 − 7,000 − 2,000 = 1,000 units. If sales are reforecast to 5,000 the OTB grows to 2,000, which can fund a chase order.' }]
      }
    });
  })();

  /* ======================= 3. The SKU and the systems map ======================= */
  (function () {
    var st = K.stage('tfashion-m3-');
    var I = st.I, side = sideOf(st);
    var nt = K.notes('fashion-systems', [
      ['h1', '# The SKU: style × colour × size'],
      ['sku', 'KN2041 (style) · 09 navy (colour) · M (size)'],
      ['count', '300 styles × 4 colours × 5 sizes = 6,000 SKUs'],
      ['', ''],
      ['h2', '# Systems map (sample architecture)'],
      ['plm', 'PLM: designs, tech packs, bill of materials, costing'],
      ['mp', 'Merchandise planning: range plan, OTB, size curves'],
      ['erp', 'ERP and supplier portal: purchase orders, shipments'],
      ['wms', 'WMS and allocation: warehouse stock, store deliveries'],
      ['pos', 'POS and e-commerce (OMS): sales, returns, store stock'],
      ['dwh', 'Data platform: weekly sales back to planning'],
      ['', ''],
      ['h3', '# Identifiers on every item'],
      ['jan', 'JAN code (barcode) per SKU · RFID tag per item'],
      ['', ''],
      ['take', '→ One clean item master, one loop from sales to planning']
    ]);
    var at = nt.at;
    var STYLES = 300, COLS = 4, SIZES = 5, STORES = 800;
    var SKUS = STYLES * COLS * SIZES, CELLS = SKUS * STORES;
    if (SKUS !== 6000 || CELLS !== 4800000) throw new Error('fashion-systems: data');
    /* nodes: [key, title, sub, x, y, tone] (centres) */
    var NW = 160, NH = 64;
    var NODES = [['plm', 'PLM', 'designs, tech packs', 100, 120, 'purple'],
      ['mp', 'Planning', 'range plan, OTB', 300, 120, 'blue'],
      ['erp', 'ERP + portal', 'orders, ASN', 500, 120, 'amber'],
      ['wms', 'WMS + allocation', 'DC stock, deliveries', 500, 250, 'gray'],
      ['pos', 'POS + e-commerce', 'sales, returns', 300, 250, 'green'],
      ['dwh', 'Data platform', 'history, forecasts', 100, 250, 'red']];
    var nk = function (k) { return 'n' + k; };
    var C = {};
    NODES.forEach(function (d) { C[d[0]] = d; });
    var edge = function (from, to) {
      var A = C[from], B = C[to];
      if (A[4] === B[4]) { var dir = B[3] > A[3] ? 1 : -1; return 'M ' + (A[3] + dir * NW / 2) + ' ' + A[4] + ' L ' + (B[3] - dir * (NW / 2 + 4)) + ' ' + B[4]; }
      var dv = B[4] > A[4] ? 1 : -1; return 'M ' + A[3] + ' ' + (A[4] + dv * NH / 2) + ' L ' + B[3] + ' ' + (B[4] - dv * (NH / 2 + 4));
    };
    var E = [['e0', 'plm', 'mp'], ['e1', 'mp', 'erp'], ['e2', 'erp', 'wms'], ['e3', 'wms', 'pos'], ['e4', 'pos', 'dwh']];
    var loopD = 'M 100 ' + (250 - NH / 2) + ' C 100 190, 300 200, 300 ' + (120 + NH / 2 + 4);
    var all = NODES.map(function (d) { return d[0]; });
    var nodesUpTo = function (k) { return all.slice(0, k).map(nk).join(' '); };
    var on = function (a, key) { st.mark(a, all.map(nk), key ? nk(key) : '', 'tfashion-on'); };
    var html =
      LL.svg(E.map(function (e) { return st.W(e[0], edge(e[1], e[2])); }).join('') + st.W('loop', loopD, { cls: 'dashed' })) +
      NODES.map(function (d) { return I(nk(d[0]), d[3] - NW / 2, d[4] - NH / 2, K.node(d[1], d[2]), { w: NW, h: NH, cls: 'tfashion-node ' + d[5] }); }).join('') +
      I('loopl', 150, 176, 'weekly reforecast', { w: 120, cls: 'tfashion-flag red' }) +
      /* SKU anatomy */
      I('k0', 60, 110, '<b>KN2041</b><small>style</small>', { w: 150, cls: 'tfashion-node purple' }) +
      I('k1', 240, 110, '<b>09 navy</b><small>colour</small>', { w: 150, cls: 'tfashion-node blue' }) +
      I('k2', 420, 110, '<b>M</b><small>size</small>', { w: 150, cls: 'tfashion-node green' }) +
      I('kx0', 210, 124, '×', { w: 30, cls: 'tfashion-op' }) + I('kx1', 390, 124, '×', { w: 30, cls: 'tfashion-op' }) +
      I('ksku', 150, 200, '<span class="tfashion-code">SKU KN2041-09-M</span>', { w: 330, cls: 'tfashion-tag green' }) +
      I('c0', 30, 120, K.tile('Styles', n(STYLES)), { w: 120, cls: 'tfashion-tile purple' }) +
      I('c1', 170, 120, K.tile('Colours each', n(COLS)), { w: 120, cls: 'tfashion-tile blue' }) +
      I('c2', 310, 120, K.tile('Sizes each', n(SIZES)), { w: 120, cls: 'tfashion-tile green' }) +
      I('c3', 450, 120, K.tile('SKUs', n(SKUS)), { w: 130, cls: 'tfashion-tile amber' }) +
      I('c4', 170, 220, K.tile(F('SKU × store ({0} stores)', STORES), n(CELLS), 'stock positions to plan'), { w: 260, cls: 'tfashion-tile red' }) +
      I('ids', 30, 318, li('Every SKU has a <b>JAN code</b> (Japan’s 13-digit barcode, the same format as EAN-13). An <b>RFID</b> tag adds a serial number per item, read by radio without line of sight.'), { w: 560, cls: 'card blue tfashion-card' }) +
      I('side', 600, 40, '', { w: 188, cls: 'card gray tfashion-side' }) +
      I('moral', 0, 392, '<span>One clean item master, one loop from sales back to planning</span>', { w: 800, cls: 'moral tfashion-moral' });
    var sysKeys = function (k, extra) { return nodesUpTo(k) + ' ' + E.slice(0, Math.max(0, k - 1)).map(function (e) { return e[0]; }).join(' ') + ' ' + (extra || ''); };
    S.push({
      level: 'mid', id: 'fashion-systems', title: 'The SKU and the Fashion Systems Map', pillar: 'Systems', file: 'fashion-systems.md',
      tag: 'Six systems pass one item master around a loop: <b>design → plan → buy → move → sell → learn</b>.',
      code: nt.code,
      html: html,
      steps: [
        { line: at('h1', 'sku'), say: 'Everything in fashion IT hangs on the <b>SKU</b>: one style, in one colour, in one size.', run: function (a) {
          side(a, 'Item master', ['Style: the design.', 'Colour and size: the variants.', 'Each SKU is planned, bought and counted.']);
          st.paint(a, 'k0 k1 k2 kx0 kx1 ksku side');
        }, wait: 3600 },
        { line: at('count'), say: F('A modest range explodes: {0} × {1} × {2} = <b>{3} SKUs</b>, and across {4} stores, <b>{5}</b> stock positions.', STYLES, COLS, SIZES, n(SKUS), STORES, n(CELLS)), run: function (a) {
          side(a, 'Why systems', ['Nobody plans 4.8 million cells by hand.', 'Rules, curves and forecasts do it.']);
          st.paint(a, 'c0 c1 c2 c3 c4 side');
          a.flash(st.id('c4'));
        }, wait: 4000 },
        { line: at('h2', 'plm'), say: '<b>PLM</b> (product lifecycle management) holds the design: sketches, the <b>tech pack</b> for the factory, the bill of materials and the cost.', run: function (a) {
          side(a, 'PLM', ['Where a style is born.', 'Creates the style and colour records.']);
          st.paint(a, sysKeys(1, 'side')); on(a, 'plm');
        }, wait: 3800 },
        { line: at('mp'), say: '<b>Merchandise planning</b> sets the range plan, the budget (OTB) and the size curves for each category and store cluster.', run: function (a) {
          side(a, 'Planning', ['How many styles, how deep.', 'Budgets by month and category.']);
          st.paint(a, sysKeys(2, 'side')); on(a, 'mp');
        }, wait: 3800 },
        { line: at('erp'), say: 'The <b>ERP</b> issues purchase orders; the <b>supplier portal</b> lets factories confirm dates and send shipping notices (ASN).', run: function (a) {
          side(a, 'ERP + portal', ['Orders, costs, invoices.', 'ASN: advance shipping notice, what is in each carton.']);
          st.paint(a, sysKeys(3, 'side')); on(a, 'erp');
        }, wait: 3800 },
        { line: at('wms'), say: 'The <b>WMS</b> receives cartons at the distribution centre; <b>allocation</b> decides which store gets which sizes.', run: function (a) {
          side(a, 'WMS + allocation', ['Receive, store, pick, ship.', 'Uses the size curves from planning.']);
          st.paint(a, sysKeys(4, 'side')); on(a, 'wms');
        }, wait: 3800 },
        { line: at('pos'), say: 'Store <b>POS</b> and the e-commerce <b>OMS</b> record every sale and return, and hold stock by store.', run: function (a) {
          side(a, 'POS + OMS', ['Sales, returns, store stock.', 'Online orders can ship from a store.']);
          st.paint(a, sysKeys(5, 'side')); on(a, 'pos');
          a.send(st.id('nwms'), st.id('npos'), 'SKU');
        }, wait: 3800 },
        { line: at('dwh'), say: 'The <b>data platform</b> collects sales and stock every night and feeds the <b>weekly reforecast</b> back to planning: the loop closes.', run: function (a) {
          side(a, 'Close the loop', ['Sales → forecast → chase or markdown.', 'Weekly, by SKU and store.']);
          st.paint(a, sysKeys(6, 'loop loopl side')); on(a, 'dwh');
          a.send(st.id('ndwh'), st.id('nmp'), 'POS');
        }, wait: 4000 },
        { line: at('h3', 'jan'), say: 'On the item itself: a <b>JAN code</b> per SKU for checkout, and in many chains an <b>RFID tag</b> per item for fast stock counts.', run: function (a) {
          side(a, 'Identifiers', ['JAN: per SKU.', 'RFID: per item, read in bulk.']);
          st.paint(a, sysKeys(6, 'loop loopl ids side')); on(a, '');
        }, wait: 4000 },
        { line: at('take'), say: 'If the item master is wrong in PLM, every system after it is wrong. <b>Clean master data</b> and a short loop are the goals.', run: function (a) {
          side(a, 'Takeaway', ['One item master, shared by all.', 'Sales flow back weekly.']);
          st.paint(a, sysKeys(6, 'loop loopl side moral')); on(a, '');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'fashion-systems': {
        facts: [['PLM', 'Product lifecycle management: designs, tech packs, bills of materials, samples and costing.'],
          ['Tech pack', 'The technical file a factory needs to make a style: measurements, materials, construction, labels.'],
          ['ASN', 'Advance shipping notice: what is in each carton, sent before the goods arrive.'],
          ['OMS', 'Order management system: routes online orders to a warehouse or store and tracks returns.'],
          ['JAN code', 'Japan’s product barcode, compatible with EAN-13 and issued through GS1 Japan.'],
          ['Item master', 'The shared record of every style, colour and size with its attributes and codes.']],
        pitfalls: ['Each system keeping its own colour names or size codes, so reports never match.',
          'Treating online and store stock as two separate pools, so one runs out while the other has plenty.',
          'A nightly data load that is late on Monday, the morning merchandisers need it.'],
        uses: ['Drawing the target architecture for a retail transformation.', 'Planning which system owns which master data.',
          'Explaining to developers why a “product” is really thousands of SKUs.'],
        interview: [{ q: 'Which system should own the style and colour master, and why?',
          a: 'Usually PLM, because styles and colours are created there during design; ERP, planning, WMS and POS should receive them from one source so codes and attributes match everywhere.' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
