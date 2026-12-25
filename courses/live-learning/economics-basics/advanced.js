/* Economics Basics track: Advanced lessons (level 'adv').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines, found by key
 * with N.at(...), so translated notes never break the lookup. Every step paints its full end state (paint() shows exactly
 * the listed items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) and advanced.css. Every class and id starts with ecb-. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- shared helpers (the same block in every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="ecb-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  /* fmt('Surplus of {0} cups', 300): one whole sentence per string, so it translates as a whole */
  var fmt = function (s) { var v = [].slice.call(arguments, 1); return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k]; }); };
  var num = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (n) { return (n < 0 ? '−¥' : '¥') + num(Math.abs(n)); };
  var pct = function (n, d) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d === undefined ? 1 : d) + '%'; };
  var close = function (x, y, e) { return Math.abs(x - y) <= (e || 1e-9); };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral ecb-moral hidden' }); };
  var sideCard = function (id, x, y, w, t) { return I(id, x, y, '', { w: w, cls: 'card ' + (t || 'gray') + ' ecb-side hidden' }); };
  var side = function (a, id, title, rows) { a.text(id, hd(title) + rows.join('')); };
  /* notes panel: pairs of [key, line]; at('k1', 'k2') -> line index (or array), so translations never break it */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('economics-basics ' + name + ': no note line ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* stage(prefix, html) -> paint(a, 'short ids'): shows exactly those items, draws exactly those wires.
   * Items or wires with class ecb-fix are always on. Every step calls it, so a jump paints the full end state. */
  var stage = function (pfx, html) {
    var items = [], wires = [], re = /id="([^"]+)" class="([^"]*)"/g, m;
    while ((m = re.exec(html))) {
      if (/\becb-fix\b/.test(m[2])) continue;
      if (/^wire\b/.test(m[2])) wires.push(m[1]); else if (/^item\b/.test(m[2])) items.push(m[1]);
    }
    return function (a, on) {
      var keep = {};
      on.split(/\s+/).filter(Boolean).forEach(function (k) {
        if (items.indexOf(pfx + k) < 0 && wires.indexOf(pfx + k) < 0) throw new Error('economics-basics: unknown stage id ' + pfx + k);
        keep[pfx + k] = 1;
      });
      var off = items.filter(function (k) { return !keep[k]; }), shown = items.filter(function (k) { return keep[k]; });
      if (off.length) a.hide(off);
      if (shown.length) a.show(shown);
      wires.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    };
  };
  /* a chart: b = { x, y, w, h, xmax, ymax }; returns pixel maps, axis html/wires and the short ids of the axes */
  var chart = function (pfx, k, b, o) {
    var X = function (v) { return b.x + v / b.xmax * b.w; }, Y = function (v) { return b.y + b.h - v / b.ymax * b.h; };
    var r1 = function (v) { return Math.round(v * 10) / 10; };
    var spans = (o.xt || []).map(function (v) { return '<span class="ecb-xt" style="left:' + r1(X(v)) + 'px;top:' + (b.y + b.h + 6) + 'px">' + (o.xf ? o.xf(v) : v) + '</span>'; })
      .concat((o.yt || []).map(function (v) { return '<span class="ecb-yt" style="left:' + (b.x - 6) + 'px;top:' + r1(Y(v)) + 'px">' + (o.yf ? o.yf(v) : v) + '</span>'; }))
      .concat(['<span class="ecb-ttl" style="left:' + (b.x + 8) + 'px;top:' + (b.y - 22) + 'px;width:' + (o.yw || 220) + 'px">' + o.yl + '</span>',
        '<span class="ecb-ttl ecb-r" style="left:' + (b.x + b.w - (o.xw || 200) + 10) + 'px;top:' + (b.y + b.h + 22) + 'px;width:' + (o.xw || 200) + 'px">' + o.xl + '</span>']);
    return {
      X: X, Y: Y, b: b,
      ax: k + 'axx ' + k + 'axy ' + k + 'axl',
      wires: wire(pfx + k + 'axx', 'M ' + b.x + ' ' + (b.y + b.h) + ' L ' + (b.x + b.w + 12) + ' ' + (b.y + b.h), { cls: 'ecb-ax' }) +
        wire(pfx + k + 'axy', 'M ' + b.x + ' ' + (b.y + b.h) + ' L ' + b.x + ' ' + (b.y - 12), { cls: 'ecb-ax' }),
      html: I(pfx + k + 'axl', 0, 0, spans.join(''), { w: 800, h: 450, cls: 'ecb-axl hidden' }),
      /* straight line through data points [[x, y], ...] */
      line: function (id, pts, cls) { return wire(pfx + id, pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r1(X(p[0])) + ' ' + r1(Y(p[1])); }).join(' '), { marker: 'none', cls: cls }); },
      /* smooth curve through data points (Catmull-Rom) */
      curve: function (id, pts, cls) {
        var q = pts.map(function (p) { return [X(p[0]), Y(p[1])]; }), d = 'M ' + r1(q[0][0]) + ' ' + r1(q[0][1]);
        for (var i = 0; i < q.length - 1; i++) {
          var p0 = q[i - 1] || q[i], p1 = q[i], p2 = q[i + 1], p3 = q[i + 2] || q[i + 1];
          d += ' C ' + r1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + r1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' +
            r1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + r1(p2[0]) + ' ' + r1(p2[1]);
        }
        return wire(pfx + id, d, { marker: 'none', cls: cls });
      },
      /* dashed guides from a point down to the x axis and across to the y axis */
      guide: function (id, x, y) {
        return wire(pfx + id, 'M ' + r1(X(x)) + ' ' + r1(Y(y)) + ' L ' + r1(X(x)) + ' ' + (b.y + b.h) + ' M ' + r1(X(x)) + ' ' + r1(Y(y)) + ' L ' + b.x + ' ' + r1(Y(y)), { marker: 'none', cls: 'ecb-guide' });
      },
      dot: function (id, x, y, t) { return I(pfx + id, Math.round(X(x) - 8), Math.round(Y(y) - 8), '', { w: 16, h: 16, cls: 'ecb-dot ' + (t || 'blue') + ' hidden' }); },
      moveDot: function (a, id, x, y) { a.move(pfx + id, Math.round(X(x) - 8), Math.round(Y(y) - 8)); }
    };
  };

  var S = [];

  /* ======================= 8. Central banks and monetary policy ======================= */
  (function () {
    var p = 'ecb-h-';
    var N = notes('central-bank', [
      ['h1', '# The goal: stable prices'],
      ['g1', 'Many central banks aim for about 2% inflation'],
      ['b1', ''],
      ['h2', '# The main tool: the policy interest rate'],
      ['k1', 'Aoland inflation 5% → the bank raises 2% → 3%'],
      ['b2', ''],
      ['h3', '# How a rate rise travels'],
      ['k2', 'Loan, mortgage and bond rates go up'],
      ['k3', 'Borrowing and spending slow; saving pays more'],
      ['k4', 'The currency tends to strengthen → cheaper imports'],
      ['k5', 'Demand cools → price rises slow down'],
      ['k6', 'Lags: often a year or two for the full effect'],
      ['b3', ''],
      ['h4', '# In a slump'],
      ['s1', 'Cut rates; near zero: buy bonds, guide expectations'],
      ['s2', 'Bank of Japan: negative rate 2016 → ended March 2024'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Too tight costs jobs; too loose lets inflation settle in']
    ]);
    /* Aoland (fictional): quarterly inflation after the hike, policy rate by quarter */
    var INF = [5.0, 4.9, 4.7, 4.2, 3.6, 3.0, 2.6, 2.3, 2.1], RATE = [2, 3, 3, 3, 3, 3, 3, 2.75, 2.5], TARGET = 2;
    var falling = INF.every(function (v, k) { return !k || v <= INF[k - 1]; });
    if (INF.length !== 9 || RATE.length !== 9 || !falling || INF[8] - TARGET > 0.2 || RATE[1] - RATE[0] !== 1) throw new Error('central-bank: data');
    /* chain: [title, effect after a hike, effect after a cut, tone] */
    var CHAIN = [
      ['Policy rate', '↑ 2% → 3%', '↓ cut', 'purple'],
      ['Loan & bond rates', '↑ dearer credit', '↓ cheaper credit', 'blue'],
      ['Borrowing & spending', '↓ fewer homes, less investment', '↑ more', 'amber'],
      ['Demand for goods', '↓ cools', '↑ recovers', 'green'],
      ['Inflation', '↓ slows toward 2%', '↑ rises toward 2%', 'red']
    ];
    var SIDE = [['Currency', '↑ stronger', '↓ weaker', 'blue'], ['Import prices', '↓ cheaper', '↑ dearer', 'amber']];
    var NY = function (k) { return 30 + k * 72; };
    var ch = chart(p, 'c', { x: 70, y: 62, w: 350, h: 250, xmax: 8, ymax: 6 }, {
      xt: [0, 2, 4, 6, 8], yt: [0, 1, 2, 3, 4, 5, 6], yf: function (v) { return v + '%'; }, xl: 'Quarters after the rise', yl: '% per year', xw: 220
    });
    var html = svg(
        CHAIN.slice(1).map(function (c, k) { return wire(p + 'w' + k, 'M 125 ' + (NY(k) + 52) + ' L 125 ' + (NY(k + 1) - 4), { cls: 'ecb-thin' }); }).join('') +
        wire(p + 'wb0', 'M 220 ' + (NY(0) + 26) + ' L 300 ' + (NY(1) - 4), { cls: 'ecb-thin' }) +
        wire(p + 'wb1', 'M 330 ' + (NY(1) + 52) + ' L 330 ' + (NY(2) - 4), { cls: 'ecb-thin' }) +
        wire(p + 'wb2', 'M 330 ' + (NY(2) + 52) + ' L 226 ' + (NY(4) + 20), { cls: 'ecb-thin' }) +
        ch.wires + ch.line('tgt', [[0, TARGET], [8, TARGET]], 'ecb-green ecb-ghost') +
        ch.curve('inf', INF.map(function (v, k) { return [k, v]; }), 'ecb-red') +
        wire(p + 'rate', RATE.map(function (v, k) { return (k ? 'L ' : 'M ') + ch.X(k) + ' ' + ch.Y(v) + ' L ' + ch.X(k + (k < 8 ? 1 : 0)) + ' ' + ch.Y(v); }).join(' '), { marker: 'none', cls: 'ecb-purple ecb-thin' })) +
      CHAIN.map(function (c, k) { return I(p + 'n' + k, 30, NY(k), '', { w: 190, h: 52, cls: 'ecb-node ' + c[3] + ' hidden' }); }).join('') +
      SIDE.map(function (c, k) { return I(p + 'm' + k, 250, NY(k + 1), '', { w: 160, h: 52, cls: 'ecb-node ' + c[3] + ' hidden' }); }).join('') +
      ch.html + ch.dot('d0', 0, INF[0], 'red') +
      I(p + 'tt', ch.X(5), ch.Y(TARGET) + 6, fmt('target {0}%', TARGET), { cls: 'ecb-lbl green hidden' }) +
      I(p + 'ti', ch.X(0) + 14, ch.Y(INF[0]) - 30, fmt('inflation {0}%', INF[0].toFixed(1)), { cls: 'ecb-tag red hidden' }) +
      I(p + 'tr', ch.X(1.2), ch.Y(3) - 22, 'policy rate', { cls: 'ecb-lbl purple hidden' }) +
      I(p + 'tl', ch.X(4.6), ch.Y(5.9), 'the effect builds slowly', { w: 180, cls: 'ecb-tag amber hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', 'Rates steer demand: gently, and with a delay');
    var paint = stage(p, html);
    var NODES = 'n0 n1 n2 n3 n4 w0 w1 w2 w3', BR = 'm0 m1 wb0 wb1 wb2';
    /* chain text for 'up' (hike) or 'down' (cut); `on` = how many chain nodes are lit */
    var chain = function (a, mode, on, br) {
      CHAIN.forEach(function (c, k) {
        a.text(p + 'n' + k, '<b>' + c[0] + '</b><small>' + (k < on ? (mode === 'up' ? c[1] : c[2]) : '') + '</small>');
        a[k < on ? 'add' : 'rm'](p + 'n' + k, 'ecb-on'); a[k < on ? 'rm' : 'add'](p + 'n' + k, 'ecb-dim');
      });
      SIDE.forEach(function (c, k) {
        a.text(p + 'm' + k, '<b>' + c[0] + '</b><small>' + (br ? (mode === 'up' ? c[1] : c[2]) : '') + '</small>');
        a[br ? 'add' : 'rm'](p + 'm' + k, 'ecb-on');
      });
    };
    S.push({
      level: 'adv', id: 'central-bank', title: 'Central Banks and Monetary Policy', pillar: 'Policy', file: 'central-bank.md',
      tag: 'A central bank moves one short-term interest rate, and the effect <b>travels</b> through loans, spending and the currency to prices.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'g1'), say: 'The fictional Aoland Central Bank aims for <b>2%</b> inflation. Today prices rise <b>5%</b> a year: too fast.', run: function (a) {
          side(a, p + 'side', 'Price stability', [li('Many central banks target about <b>2%</b> inflation; the Bank of Japan adopted a 2% target in 2013.'), li('Aoland is far above it.', 'ecb-no')]);
          paint(a, ch.ax + ' tgt tt d0 ti side');
        }, wait: 3800 },
        { line: N.at('h2', 'k1'), say: 'Its main tool is the <b>policy rate</b>: the short-term rate at which banks lend to each other. It raises it from 2% to <b>3%</b>.', run: function (a) {
          chain(a, 'up', 1, false);
          side(a, p + 'side', 'The policy rate', [li('The central bank steers the rate banks charge each other overnight.'), li('Most other rates are priced above it.')]);
          paint(a, NODES + ' side');
        }, wait: 3800 },
        { line: N.at('h3', 'k2'), say: 'Banks pass it on: <b>loans, mortgages and bond yields</b> rise. Credit gets dearer.', run: function (a) {
          chain(a, 'up', 2, false);
          side(a, p + 'side', 'Step 1 · rates', [li('Variable-rate loans reprice quickly.'), li('New fixed-rate loans follow longer-term rates.')]);
          paint(a, NODES + ' side');
        }, wait: 3600 },
        { line: N.at('k3'), say: 'Families delay buying homes and cars; firms postpone new factories. Saving pays more, so <b>spending slows</b>.', run: function (a) {
          chain(a, 'up', 3, false);
          side(a, p + 'side', 'Step 2 · spending', [li('Higher monthly payments leave less to spend.'), li('Projects that paid at 2% may not pay at 3%.')]);
          paint(a, NODES + ' side');
        }, wait: 3800 },
        { line: N.at('k4'), say: 'Higher rates attract foreign money, so the <b>currency tends to strengthen</b>. Imports get cheaper in local money.', run: function (a) {
          chain(a, 'up', 3, true);
          side(a, p + 'side', 'Step 3 · the currency', [li('Investors move money to earn the higher rate.'), li('A stronger currency lowers the price of imported fuel and food.')]);
          paint(a, NODES + ' ' + BR + ' side');
        }, wait: 3800 },
        { line: N.at('k5'), say: 'Less spending and cheaper imports mean <b>demand cools</b> and firms raise prices more slowly: inflation falls.', run: function (a) {
          chain(a, 'up', 5, true);
          side(a, p + 'side', 'Step 4 · prices', [li('Firms find it harder to pass on price rises.'), li('Wage demands ease as inflation expectations fall.')]);
          paint(a, NODES + ' ' + BR + ' side');
        }, wait: 3800 },
        { line: N.at('k6'), say: 'It is slow: Aoland’s inflation drifts from 5% to about <b>2.1%</b> over two years. Central banks must act on <b>forecasts</b>, not today’s number.', run: function (a) {
          side(a, p + 'side', 'Long and variable lags', [li(fmt('Inflation {0}% → {1}% over {2} quarters.', INF[0].toFixed(1), INF[8].toFixed(1), INF.length - 1)), li('Once it is near target, the bank starts to cut again.')]);
          paint(a, ch.ax + ' tgt tt inf rate tr tl side');
        }, wait: 4200 },
        { line: N.at('h4', 's1', 's2'), say: 'In a slump it works in <b>reverse</b>: cut rates to support spending. Near zero, banks buy bonds and promise to keep rates low.', run: function (a) {
          chain(a, 'down', 5, true);
          side(a, p + 'side', 'When rates hit zero', [li('<b>Buying bonds</b> (quantitative easing) and <b>forward guidance</b>.'), li('The Bank of Japan used a negative rate from 2016 and ended it in March 2024, its first rate rise in 17 years.')]);
          paint(a, NODES + ' ' + BR + ' side');
        }, wait: 4200 },
        { line: N.at('h5', 't1'), say: 'Raise too much and jobs are lost; too little and high inflation becomes a habit. That is why central banks are usually <b>independent</b> from day-to-day politics.', run: function (a) {
          chain(a, 'up', 5, true);
          side(a, p + 'side', 'Remember', [li('One rate → loans → spending and currency → prices.'), li('Effects take a year or two.'), li('Check the central bank’s own site for current rates.')]);
          paint(a, NODES + ' ' + BR + ' side moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 9. Trade and comparative advantage ======================= */
  (function () {
    var p = 'ecb-i-';
    var N = notes('comparative-advantage', [
      ['h1', '# Two countries, 120 work hours each'],
      ['a1', 'Aoland: rice 2 h, chips 4 h · Midoria: rice 6 h, chips 6 h'],
      ['a2', 'Absolute advantage: Aoland is faster at both'],
      ['b1', ''],
      ['h2', '# Opportunity cost decides'],
      ['o1', 'Aoland: 1 chip costs 2 rice · Midoria: 1 chip costs 1 rice'],
      ['o2', 'Comparative advantage: Midoria → chips, Aoland → rice'],
      ['b2', ''],
      ['h3', '# Specialise and trade'],
      ['s1', 'World output: 40 rice + 25 chips → 50 rice + 25 chips'],
      ['s2', 'Trade 10 chips for 15 rice: both get +5 rice'],
      ['b3', ''],
      ['h4', '# The catch'],
      ['c1', 'The country gains; some workers and firms lose'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Trade pays when costs differ, even if one side is better at everything']
    ]);
    var HRS = 120;
    /* hours per unit: [rice, chips] */
    var C = [{ n: 'Aoland', h: [2, 4], t: 'blue' }, { n: 'Midoria', h: [6, 6], t: 'green' }];
    C.forEach(function (c) { c.oc = c.h[1] / c.h[0]; });
    /* output [rice, chips] in each state */
    var make = function (c, hRice) { return [(hRice) / c.h[0], (HRS - hRice) / c.h[1]]; };
    var ST = {
      none: [make(C[0], 60), make(C[1], 60)],
      spec: [make(C[0], 100), make(C[1], 0)]
    };
    var TR = [10, 15]; /* Midoria sends 10 chips, Aoland sends 15 rice */
    ST.trade = [[ST.spec[0][0] - TR[1], ST.spec[0][1] + TR[0]], [ST.spec[1][0] + TR[1], ST.spec[1][1] - TR[0]]];
    var world = function (s) { return [s[0][0] + s[1][0], s[0][1] + s[1][1]]; };
    ['none', 'spec', 'trade'].forEach(function (k) { ST[k].push(world(ST[k])); });
    var PRICE = TR[1] / TR[0];
    if (C[0].oc !== 2 || C[1].oc !== 1 || ST.none.join() !== '30,15,10,10,40,25' || ST.spec.join() !== '50,5,0,20,50,25' ||
      ST.trade.join() !== '35,15,15,10,50,25' || !(PRICE > C[1].oc && PRICE < C[0].oc)) throw new Error('comparative-advantage: data');
    var BASE = 330, U = 2.8, GX = [40, 172, 304];
    var html = svg(wire(p + 'base', 'M 24 ' + BASE + ' L 440 ' + BASE, { marker: 'none', cls: 'ecb-ax' })) +
      I(p + 'tbl', 30, 20, '', { w: 410, cls: 'card gray ecb-side hidden' }) +
      GX.map(function (x, g) {
        return I(p + 'r' + g, x, BASE - 10, '', { w: 52, h: 10, cls: 'ecb-bar ecb-v amber hidden' }) +
          I(p + 'c' + g, x + 58, BASE - 10, '', { w: 52, h: 10, cls: 'ecb-bar ecb-v purple hidden' }) +
          I(p + 'g' + g, x - 6, BASE + 6, ['Aoland', 'Midoria', 'World'][g], { w: 122, cls: 'ecb-cap ecb-c hidden' });
      }).join('') +
      I(p + 'key', 40, 362, '<span class="ecb-mini amber" style="width:14px"></span>rice <span class="ecb-mini purple" style="width:14px;margin-left:10px"></span>chips', { cls: 'ecb-cap hidden' }) +
      I(p + 'gw', GX[2] - 10, 158, '', { w: 132, cls: 'ecb-tag green ecb-front hidden' }) +
      I(p + 'ga', GX[0] - 4, 158, '+5 rice', { w: 112, cls: 'ecb-tag green ecb-front hidden' }) +
      I(p + 'gm', GX[1] - 4, 158, '+5 rice', { w: 112, cls: 'ecb-tag green ecb-front hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', 'Do what you give up least to make, and trade for the rest');
    var paint = stage(p, html);
    var BARS = 'base key r0 c0 g0 r1 c1 g1 r2 c2 g2';
    var bars = function (a, st) {
      var s = ST[st];
      [0, 1, 2].forEach(function (g) {
        [['r', s[g][0]], ['c', s[g][1]]].forEach(function (b) {
          var h = Math.max(2, Math.round(b[1] * U));
          a.move(p + b[0] + g, GX[g] + (b[0] === 'c' ? 58 : 0), BASE - h); a.css(p + b[0] + g, 'height', h + 'px');
          a.text(p + b[0] + g, b[1] ? String(b[1]) : '');
        });
      });
    };
    var table = function (a, oc, hiRow) {
      a.text(p + 'tbl', hd('Hours to make one unit') + '<table class="ecb-tbl"><tr><th></th><th>Rice</th><th>Chips</th>' + (oc ? '<th>1 chip costs</th>' : '') + '</tr>' +
        C.map(function (c, k) {
          return '<tr class="' + (hiRow === k ? 'ecb-on' : '') + '"><td>' + c.n + '</td><td>' + c.h[0] + ' h</td><td>' + c.h[1] + ' h</td>' + (oc ? '<td>' + fmt('{0} rice', c.oc) + '</td>' : '') + '</tr>';
        }).join('') + '</table>');
    };
    S.push({
      level: 'adv', id: 'comparative-advantage', title: 'Trade and Comparative Advantage', pillar: 'Trade', file: 'trade.md',
      tag: 'Countries gain from trade by making what they give up <b>least</b> to produce, even when one is better at everything.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'a1'), say: 'Two fictional countries each have <b>120 work hours</b>. Aoland needs 2 hours for rice and 4 for chips; Midoria needs 6 for each.', run: function (a) {
          table(a, false, -1);
          side(a, p + 'side', 'The set-up', [li('Two goods: <b>rice</b> and computer <b>chips</b>.'), li('Same hours, different skills and tools.')]);
          paint(a, 'tbl side');
        }, wait: 3800 },
        { line: N.at('a2'), say: 'Aoland is faster at <b>both</b>: it has the <b>absolute advantage</b>. Does that mean it should make everything and never trade?', run: function (a) {
          table(a, false, 0);
          side(a, p + 'side', 'Absolute advantage', [li('Aoland: fewer hours for rice <b>and</b> chips.'), li('Surprisingly, trade can still help both.')]);
          paint(a, 'tbl side');
        }, wait: 3600 },
        { line: N.at('a1'), say: 'Without trade, each splits its hours evenly. Aoland makes 30 rice and 15 chips; Midoria 10 and 10. World total: <b>40 rice, 25 chips</b>.', run: function (a) {
          table(a, false, -1); bars(a, 'none');
          side(a, p + 'side', 'No trade · 60 h on each good', [li('Aoland: 60 ÷ 2 = 30 rice, 60 ÷ 4 = 15 chips.'), li('Midoria: 60 ÷ 6 = 10 rice, 10 chips.')]);
          paint(a, 'tbl ' + BARS + ' side');
        }, wait: 4000 },
        { line: N.at('h2', 'o1'), say: 'Look at what each chip <b>costs</b> in rice given up. In Aoland, 4 hours = 2 rice; in Midoria, 6 hours = 1 rice.', run: function (a) {
          table(a, true, -1); bars(a, 'none');
          side(a, p + 'side', 'Opportunity cost of a chip', [li(fmt('Aoland: {0} rice', C[0].oc)), li(fmt('Midoria: {0} rice', C[1].oc), 'ecb-yes'), li('Chips are <b>cheaper</b> to make in Midoria.')]);
          paint(a, 'tbl ' + BARS + ' side');
        }, wait: 4000 },
        { line: N.at('o2'), say: 'So Midoria has the <b>comparative advantage</b> in chips, and Aoland in rice (each rice costs it only half a chip).', run: function (a) {
          table(a, true, 1); bars(a, 'none');
          side(a, p + 'side', 'Comparative advantage', [li('Midoria → <b>chips</b> (lowest cost in rice).'), li('Aoland → <b>rice</b> (½ chip per rice vs 1 in Midoria).')]);
          paint(a, 'tbl ' + BARS + ' side');
        }, wait: 3800 },
        { line: N.at('h3', 's1'), say: 'Midoria makes only chips (20). Aoland puts 100 hours into rice and 20 into chips. The world now has <b>50 rice and 25 chips</b>: 10 rice more for free.', run: function (a) {
          table(a, true, -1); bars(a, 'spec');
          a.text(p + 'gw', fmt('+{0} rice', ST.spec[2][0] - ST.none[2][0]));
          side(a, p + 'side', 'Specialise', [li('Aoland: 50 rice + 5 chips.'), li('Midoria: 0 rice + 20 chips.'), li('Same hours, <b>more</b> output.', 'ecb-yes')]);
          paint(a, 'tbl ' + BARS + ' gw side');
        }, wait: 4200 },
        { line: N.at('s2'), say: 'Midoria sends <b>10 chips</b> for <b>15 rice</b>: a price of 1.5 rice per chip, between the two countries’ own costs.', run: function (a) {
          table(a, true, -1); bars(a, 'trade');
          if (!a.instant) a.send(p + 'c1', p + 'c0', fmt('{0} chips', TR[0]));
          side(a, p + 'side', 'Trade', [li(fmt('Price: {0} rice per chip.', PRICE)), li('Aoland pays less than its own cost of 2 rice.'), li('Midoria gets more than its own cost of 1 rice.')]);
          paint(a, 'tbl ' + BARS + ' side');
        }, wait: 4000 },
        { line: N.at('h4', 'c1'), say: 'Both end with the same chips as before and <b>5 more rice</b>. But Aoland’s chip makers face competition: gains are national, not personal.', run: function (a) {
          table(a, true, -1); bars(a, 'trade');
          side(a, p + 'side', 'Winners and losers', [li('Aoland: 35 rice, 15 chips (was 30, 15).', 'ecb-yes'), li('Midoria: 15 rice, 10 chips (was 10, 10).', 'ecb-yes'), li('Workers in shrinking industries need time, training and support.', 'ecb-no')]);
          paint(a, 'tbl ' + BARS + ' ga gm side');
        }, wait: 4200 },
        { line: N.at('h5', 't1'), say: 'Trade gains come from <b>differences</b> in opportunity cost, not from being best at everything. That is why rich and poor countries both trade.', run: function (a) {
          table(a, true, -1); bars(a, 'trade');
          side(a, p + 'side', 'Remember', [li('Absolute advantage: fewer hours.'), li('Comparative advantage: lower opportunity cost.'), li('Real trade adds transport costs, politics and risk.')]);
          paint(a, 'tbl ' + BARS + ' ga gm side moral');
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 10. Market failure: externalities ======================= */
  (function () {
    var p = 'ecb-j-';
    var N = notes('market-failure', [
      ['h1', '# When markets get it wrong'],
      ['m1', 'Prices miss a cost or benefit felt by others'],
      ['b1', ''],
      ['h2', '# Negative externality: a paper mill'],
      ['e1', 'Market: 400 packs a day at ¥300'],
      ['e2', 'Waste costs neighbours ¥150 per pack, unpaid'],
      ['e3', 'Social cost curve = supply + ¥150'],
      ['e4', 'Best for society: 300 packs at ¥400'],
      ['e5', '100 packs too many → a loss of ¥7,500 a day'],
      ['b2', ''],
      ['h3', '# Fixes'],
      ['f1', 'Tax ¥150 per pack (a Pigouvian tax) → 300 packs'],
      ['f2', 'Rules and limits · tradable permits · subsidies'],
      ['b3', ''],
      ['h4', '# Other market failures'],
      ['o1', 'Public goods · hidden information · market power'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Put the missing cost into the price']
    ]);
    var EXT = 150;
    var qd = function (P) { return 700 - P; }, qs = function (P) { return 2 * P - 200; }, qsoc = function (P) { return 2 * (P - EXT) - 200; };
    var mpc = function (Q) { return (Q + 200) / 2; }, msc = function (Q) { return mpc(Q) + EXT; };
    var EQ = [400, 300], SO = [300, 400];
    var LOSS = 0.5 * (EQ[0] - SO[0]) * (msc(EQ[0]) - EQ[1]);
    var TAXREV = EXT * SO[0], SELLER = SO[1] - EXT;
    if (qd(EQ[1]) !== EQ[0] || qs(EQ[1]) !== EQ[0] || qd(SO[1]) !== SO[0] || qsoc(SO[1]) !== SO[0] || msc(EQ[0]) !== 450 || LOSS !== 7500 || TAXREV !== 45000 || SELLER !== 250) throw new Error('market-failure: data');
    var ch = chart(p, 'c', { x: 74, y: 54, w: 330, h: 280, xmax: 800, ymax: 600 }, {
      xt: [0, 200, 400, 600, 800], yt: [0, 100, 200, 300, 400, 500, 600], yf: function (v) { return '¥' + v; }, xl: 'Packs of paper per day', yl: 'Price per pack', xw: 220
    });
    var X = ch.X, Y = ch.Y;
    var tri = 'M ' + X(SO[0]) + ' ' + Y(SO[1]) + ' L ' + X(EQ[0]) + ' ' + Y(msc(EQ[0])) + ' L ' + X(EQ[0]) + ' ' + Y(EQ[1]) + ' Z';
    var html = svg(ch.wires +
        ch.line('dl', [[qd(550), 550], [qd(50), 50]], 'ecb-blue') + ch.line('sl', [[0, 100], [800, 500]], 'ecb-amber') +
        ch.line('ml', [[0, 250], [700, 600]], 'ecb-red') +
        wire(p + 'up0', 'M ' + X(200) + ' ' + Y(mpc(200)) + ' L ' + X(200) + ' ' + (Y(msc(200)) + 6), { cls: 'ecb-red ecb-thin' }) +
        wire(p + 'up1', 'M ' + X(500) + ' ' + Y(mpc(500)) + ' L ' + X(500) + ' ' + (Y(msc(500)) + 6), { cls: 'ecb-red ecb-thin' }) +
        wire(p + 'tri', tri, { marker: 'none', cls: 'ecb-area' }) +
        ch.guide('geq', EQ[0], EQ[1]) + ch.guide('gso', SO[0], SO[1])) +
      ch.html +
      I(p + 'rev', X(0), Y(SO[1]), fmt('tax ¥{0}', num(TAXREV)), { w: Math.round(X(SO[0]) - X(0)), h: Math.round(Y(SELLER) - Y(SO[1])), cls: 'ecb-rect green hidden' }) +
      I(p + 'dlab', X(qd(60)) + 6, Y(60) - 22, 'D', { cls: 'ecb-lbl blue hidden' }) +
      I(p + 'slab', X(780) - 4, Y(490) - 26, 'S', { cls: 'ecb-lbl amber hidden' }) +
      I(p + 'mlab', X(560) - 10, Y(530) - 30, 'social cost', { cls: 'ecb-lbl red hidden' }) +
      I(p + 'ul', X(500) + 6, Y(mpc(500)) - 46, '+¥150', { cls: 'ecb-lbl red hidden' }) +
      ch.dot('eq', EQ[0], EQ[1], 'amber') + I(p + 'teq', X(EQ[0]) + 14, Y(EQ[1]) + 6, 'market: 400', { cls: 'ecb-tag amber hidden' }) +
      ch.dot('so', SO[0], SO[1], 'green') + I(p + 'tso', X(SO[0]) - 130, Y(SO[1]) - 36, 'best: 300', { w: 110, cls: 'ecb-tag green hidden' }) +
      I(p + 'tl', X(EQ[0]) + 14, Y(msc(EQ[0])) - 10, fmt('loss ¥{0}/day', num(LOSS)), { cls: 'ecb-tag red hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', 'When a cost is left out of the price, the market makes too much');
    var paint = stage(p, html);
    var BASE = ch.ax + ' dl sl dlab slab';
    S.push({
      level: 'adv', id: 'market-failure', title: 'Market Failure and Externalities', pillar: 'Policy', file: 'externalities.md',
      tag: 'When a cost lands on people outside the deal, the market price is too low and the market makes <b>too much</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'm1', 'h2', 'e1'), say: 'Paper mills along a river sell <b>400 packs a day at ¥300</b>, where demand meets supply. So far, a normal market.', run: function (a) {
          side(a, p + 'side', 'A normal market?', [li('Supply shows the mills’ <b>own</b> costs: pulp, wages, energy.'), li('Buyers and sellers are happy at ¥300.')]);
          paint(a, BASE + ' eq teq geq side');
        }, wait: 3600 },
        { line: N.at('e2'), say: 'But waste water harms fishing and costs the town <b>¥150 per pack</b> to clean up. Nobody in the deal pays it: an <b>external cost</b>.', run: function (a) {
          side(a, p + 'side', 'Externality', [li('A cost (or benefit) for people <b>outside</b> the trade.'), li('Here: cleaning, lost fish, health risks.'), li('¥150 per pack, on top of the mill’s costs.', 'ecb-no')]);
          paint(a, BASE + ' eq teq up0 up1 ul side');
        }, wait: 3800 },
        { line: N.at('e3'), say: 'Add the ¥150 to every unit and you get the <b>social cost</b> curve: the true cost of each pack to society.', run: function (a) {
          side(a, p + 'side', 'Private vs social cost', [li('Private cost: what the mill pays.'), li('Social cost = private cost + <b>¥150</b>.')]);
          paint(a, BASE + ' ml mlab up0 up1 ul eq teq side');
        }, wait: 3600 },
        { line: N.at('e4'), say: 'Where demand meets the social cost: <b>300 packs at ¥400</b>. That is the amount worth making once every cost is counted.', run: function (a) {
          side(a, p + 'side', 'The social optimum', [li(fmt('Demand = social cost at <b>{0} packs</b>, ¥{1}.', SO[0], SO[1]), 'ecb-yes'), li('Buyers would still pay for these packs even with the harm included.')]);
          paint(a, BASE + ' ml mlab so tso gso eq teq side');
        }, wait: 3800 },
        { line: N.at('e5'), say: 'The market makes <b>100 packs too many</b>. Each extra pack costs society more than buyers value it: a loss of <b>¥7,500 a day</b>.', run: function (a) {
          side(a, p + 'side', 'Deadweight loss', [li('Triangle: ½ × 100 packs × ¥150 = <b>¥7,500</b> a day.'), li('Value destroyed, not just moved from one group to another.', 'ecb-no')]);
          paint(a, BASE + ' ml mlab so tso eq teq tri tl side');
        }, wait: 4000 },
        { line: N.at('h3', 'f1'), say: 'A <b>tax of ¥150 per pack</b> puts the harm into the price. Supply moves up to the social cost; the market now chooses <b>300 packs</b> by itself.', run: function (a) {
          side(a, p + 'side', 'Pigouvian tax', [li('Buyers pay ¥400; mills keep ¥250.'), li(fmt('Tax raised: ¥150 × {0} = <b>¥{1}</b> a day, enough to fund the cleanup.', SO[0], num(TAXREV)), 'ecb-yes')]);
          paint(a, BASE + ' ml mlab so tso gso rev side');
        }, wait: 4200 },
        { line: N.at('f2'), say: 'Other tools: <b>limits</b> on waste, <b>tradable permits</b> that cap total pollution, and <b>subsidies</b> for things with outside benefits, like vaccines.', run: function (a) {
          side(a, p + 'side', 'Choosing a tool', [li('<b>Tax</b>: sets the price, quantity adjusts.'), li('<b>Permits</b>: set the quantity, the price adjusts.'), li('<b>Rules</b>: simple, but the same limit for all.'), li('<b>Subsidy</b>: for positive externalities.')]);
          paint(a, BASE + ' ml mlab so tso side');
        }, wait: 4000 },
        { line: N.at('h4', 'o1'), say: 'Markets also fail with <b>public goods</b> (street lights), <b>hidden information</b> (used cars) and <b>market power</b> (a monopoly).', run: function (a) {
          side(a, p + 'side', 'Other failures', [li('<b>Public goods</b>: hard to charge, so too few are made.'), li('<b>Hidden information</b>: one side knows more.'), li('<b>Market power</b>: high prices, low output.'), li('Japan taxes fossil fuels by their CO₂ (a climate tax since 2012); check the official source for rates.')]);
          paint(a, BASE + ' ml mlab side');
        }, wait: 4200 },
        { line: N.at('h5', 't1'), say: 'Externalities make markets make too much of harmful things and too little of helpful ones. Good policy <b>prices in</b> the missing cost.', run: function (a) {
          side(a, p + 'side', 'Remember', [li('Social cost = private cost + external cost.'), li('Fix: tax, permits, rules or subsidies.'), li('Government can fail too: weigh the costs of fixing.')]);
          paint(a, BASE + ' ml mlab so tso eq teq tri side moral');
        }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'central-bank': {
      facts: [
        ['Central bank', 'Issues the currency and sets monetary policy (Japan: the Bank of Japan)'],
        ['Policy rate', 'The short-term interest rate the central bank steers; other rates follow'],
        ['Inflation target', 'Many central banks aim for about 2%; the Bank of Japan since 2013'],
        ['Quantitative easing', 'Buying bonds and other assets to lower longer-term rates when short rates are near zero'],
        ['Forward guidance', 'Telling markets how policy is likely to move, to shape expectations'],
        ['Transmission lag', 'The full effect on inflation often takes a year or two']
      ],
      pitfalls: [
        'Thinking the central bank sets every interest rate: it steers one, and markets price the rest.',
        'Expecting a rate change to work in weeks; the main effect comes much later.',
        'Confusing monetary policy (central bank, rates) with fiscal policy (government, taxes and spending).'
      ],
      uses: [
        'Banks reprice variable-rate loans after a policy change.',
        'Companies review investment plans and borrowing when rates are expected to rise.',
        'Currency traders react within minutes to central bank announcements.'
      ],
      interview: [
        { q: 'Why might a central bank raise rates even though inflation is already falling?', a: 'Because policy works with a lag: it acts on the forecast for a year or two ahead. If inflation is expected to stay above target, it may still tighten.' },
        { q: 'How does a rate rise affect a country’s exchange rate, usually?', a: 'Higher rates tend to attract foreign money, strengthening the currency, which lowers import prices and helps reduce inflation.' }
      ]
    },
    'comparative-advantage': {
      facts: [
        ['Absolute advantage', 'Making a good with fewer resources than another producer'],
        ['Comparative advantage', 'Making a good at a lower opportunity cost than another producer'],
        ['Terms of trade', 'The rate at which goods are exchanged; it must fall between both sides’ own costs for both to gain'],
        ['Specialisation', 'Focusing resources on the goods with comparative advantage'],
        ['Ricardo (1817)', 'David Ricardo set out comparative advantage with an example of England and Portugal'],
        ['Tariff', 'A tax on imports; protects some producers but raises prices for buyers']
      ],
      pitfalls: [
        'Thinking a country that is better at everything cannot gain from trade.',
        'Ignoring who loses inside a country: whole regions can be hit when an industry shrinks.',
        'Forgetting transport costs, trade barriers and supply chain risks, which shrink the gains.'
      ],
      uses: [
        'A senior engineer delegates simple tasks even if she is faster at them: her time is worth more on hard problems.',
        'Countries export what they make relatively cheaply and import the rest.',
        'Companies outsource work where another firm’s opportunity cost is lower.'
      ],
      interview: [
        { q: 'A lawyer types faster than her assistant. Should she do her own typing?', a: 'Usually no: her opportunity cost (billable legal work) is much higher, so the assistant has the comparative advantage in typing.' },
        { q: 'Why do economists say trade can make both countries better off?', a: 'Specialising by comparative advantage raises total output; trading at a price between both sides’ costs lets each consume more than alone.' }
      ]
    },
    'market-failure': {
      facts: [
        ['Externality', 'A cost or benefit for people outside a trade, not in the price'],
        ['Social cost', 'Private cost + external cost'],
        ['Deadweight loss', 'Value lost because the quantity is not the efficient one'],
        ['Pigouvian tax', 'A tax equal to the external cost per unit, named after A. C. Pigou'],
        ['Cap-and-trade', 'A limit on total pollution with permits that firms can buy and sell'],
        ['Public good', 'Non-rival and non-excludable (street lights, defence): markets make too little']
      ],
      pitfalls: [
        'Thinking any pollution means the market failed: the goal is the right amount, not zero.',
        'Setting the tax without measuring the external cost; too high or too low both waste value.',
        'Assuming government action always helps: rules can be badly designed or captured by interests.'
      ],
      uses: [
        'Carbon taxes and emissions trading schemes in many countries and regions.',
        'Congestion charges for driving into busy city centres.',
        'Subsidies for vaccination or research, which benefit people beyond the buyer.'
      ],
      interview: [
        { q: 'What is the difference between a tax and a cap-and-trade system for pollution?', a: 'A tax fixes the price of pollution and lets the quantity adjust; cap-and-trade fixes the quantity and lets the permit price adjust.' },
        { q: 'Give an example of a positive externality.', a: 'Vaccination: it protects other people too, so without support people buy less of it than is best for society.' }
      ]
    }
  });
})();
