/* Economics Basics track: Intermediate lessons (level 'mid').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines, found by key
 * with N.at(...), so translated notes never break the lookup. Every step paints its full end state (paint() shows exactly
 * the listed items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) and intermediate.css. Every class and id starts with ecb-. */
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

  /* ======================= 4. Price elasticity of demand ======================= */
  (function () {
    var p = 'ecb-d-';
    var N = notes('elasticity', [
      ['h1', '# Price elasticity of demand'],
      ['e1', 'How strongly buyers react to a price change'],
      ['e2', 'elasticity = % change in quantity ÷ % change in price'],
      ['b1', ''],
      ['h2', '# Revenue = price × quantity'],
      ['r1', 'Salt +10% price → −2% packs → revenue up'],
      ['r2', 'Latte +10% price → −25% cups → revenue down'],
      ['b2', ''],
      ['h3', '# Reading the number'],
      ['n1', 'Above 1: elastic · below 1: inelastic'],
      ['b3', ''],
      ['h4', '# Demand is more elastic when…'],
      ['m1', 'there are close substitutes'],
      ['m2', 'it takes a big share of the budget'],
      ['m3', 'it is a want, not a need · buyers have time to adjust'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Before raising a price, ask how buyers will react']
    ]);
    /* fictional: a 1 kg salt pack in a supermarket chain, a latte in one café, per day */
    var G = [
      { k: 's', P0: 100, Q0: 1000, P1: 110, Q1: 980 },
      { k: 'l', P0: 500, Q0: 400, P1: 550, Q1: 300 }
    ];
    G.forEach(function (g) {
      g.dP = 100 * (g.P1 - g.P0) / g.P0; g.dQ = 100 * (g.Q1 - g.Q0) / g.Q0; g.E = Math.abs(g.dQ / g.dP);
      g.R0 = g.P0 * g.Q0; g.R1 = g.P1 * g.Q1; g.dR = 100 * (g.R1 - g.R0) / g.R0;
    });
    if (!close(G[0].dP, 10) || !close(G[1].dP, 10) || !close(G[0].E, 0.2) || !close(G[1].E, 2.5) || G[0].R1 !== 107800 || G[1].R1 !== 165000 ||
      !close(G[0].dR, 7.8) || !close(G[1].dR, -17.5)) throw new Error('elasticity: data');
    var cs = chart(p, 's', { x: 64, y: 58, w: 280, h: 214, xmax: 1200, ymax: 140 }, { xt: [0, 400, 800, 1200], yt: [0, 50, 100], yf: function (v) { return '¥' + v; }, xl: 'Packs per day', yl: 'Price', yw: 60 });
    var cl = chart(p, 'l', { x: 470, y: 58, w: 280, h: 214, xmax: 500, ymax: 700 }, { xt: [0, 100, 200, 300, 400, 500], yt: [0, 250, 500], yf: function (v) { return '¥' + v; }, xl: 'Cups per day', yl: 'Price', yw: 60 });
    G[0].c = cs; G[1].c = cl;
    var rect = function (g, id, P, Q, cls) {
      var c = g.c;
      return I(p + id, c.b.x, Math.round(c.Y(P)), '', { w: Math.round(c.X(Q) - c.b.x), h: Math.round(c.Y(0) - c.Y(P)), cls: 'ecb-rect ' + cls + ' hidden' });
    };
    var setRect = function (a, g, id, P, Q, label) {
      var c = g.c;
      a.move(p + id, c.b.x, Math.round(c.Y(P)));
      a.css(p + id, 'width', Math.round(c.X(Q) - c.b.x) + 'px'); a.css(p + id, 'height', Math.round(c.Y(0) - c.Y(P)) + 'px');
      a.text(p + id, label);
    };
    var html = svg(cs.wires + cl.wires +
        cs.line('sdem', [[940, 130], [1060, 70]], 'ecb-blue') + cl.line('ldem', [[100, 650], [480, 460]], 'ecb-blue')) +
      cs.html + cl.html +
      rect(G[0], 'sr0', G[0].P0, G[0].Q0, 'gray') + rect(G[0], 'sr', G[0].P0, G[0].Q0, 'green') +
      rect(G[1], 'lr0', G[1].P0, G[1].Q0, 'gray') + rect(G[1], 'lr', G[1].P0, G[1].Q0, 'green') +
      cs.dot('sd', G[0].Q0, G[0].P0, 'blue') + cl.dot('ld', G[1].Q0, G[1].P0, 'blue') +
      I(p + 'st', 150, 28, 'Salt · 1 kg pack', { w: 190, cls: 'ecb-tag blue hidden' }) +
      I(p + 'lt', 556, 28, 'Latte · one cup', { w: 190, cls: 'ecb-tag blue hidden' }) +
      I(p + 'se', 96, 56, '', { w: 170, cls: 'ecb-tag amber ecb-front hidden' }) +
      I(p + 'le', 646, 150, '', { w: 128, cls: 'ecb-tag amber ecb-front hidden' }) +
      I(p + 'note', 40, 322, '', { w: 720, cls: 'card gray ecb-side hidden' }) +
      moral(p + 'moral', 'Elastic demand punishes price rises; inelastic demand forgives them');
    var paint = stage(p, html);
    var AX = cs.ax + ' ' + cl.ax + ' sdem ldem st lt';
    var note = function (a, t, rows) { a.text(p + 'note', hd(t) + rows.join('')); };
    /* state of each good: 0 = before, 1 = after the price rise */
    var good = function (a, g, st) {
      var P = st ? g.P1 : g.P0, Q = st ? g.Q1 : g.Q0, R = st ? g.R1 : g.R0;
      setRect(a, g, g.k + 'r', P, Q, yen(R));
      setRect(a, g, g.k + 'r0', g.P0, g.Q0, '');
      tone(a, p + g.k + 'r', st ? (g.R1 > g.R0 ? 'green' : 'red') : 'blue');
      g.c.moveDot(a, g.k + 'd', Q, P);
      a.text(p + g.k + 'e', fmt('elasticity {0}<br>revenue {1}', g.E.toFixed(1), pct(g.dR)));
    };
    S.push({
      level: 'mid', id: 'elasticity', title: 'Price Elasticity of Demand', pillar: 'Markets', file: 'elasticity.md',
      tag: 'The same 10% price rise <b>raises</b> revenue for one product and <b>cuts</b> it for another: elasticity tells you which.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'e1'), say: 'Two sellers both raise prices by <b>10%</b>. Will they earn more or less? It depends on how strongly buyers <b>react</b>.', run: function (a) {
          good(a, G[0], 0); good(a, G[1], 0);
          note(a, 'The question', [li('A supermarket raises salt from ¥100 to ¥110; a café raises its latte from ¥500 to ¥550. Who earns more afterwards?')]);
          paint(a, AX + ' sd ld note');
        }, wait: 3600 },
        { line: N.at('h2'), say: 'Revenue is <b>price × quantity</b>: the area of the box under the point. Salt: ¥100 × 1,000 packs = <b>¥100,000</b> a day.', run: function (a) {
          good(a, G[0], 0); good(a, G[1], 0);
          note(a, 'Revenue = price × quantity', [li(fmt('Salt: ¥{0} × {1} packs = <b>{2}</b> a day.', G[0].P0, num(G[0].Q0), yen(G[0].R0)))]);
          paint(a, AX + ' sd ld sr note');
        }, wait: 3600 },
        { line: N.at('r1'), say: 'Salt goes to ¥110 and sales fall only to <b>980</b>. The box gets taller and barely thinner: revenue rises to <b>¥107,800</b>.', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 0);
          note(a, 'Salt: buyers hardly react', [li(fmt('Price {0}, packs {1}, revenue <b>{2}</b>.', pct(G[0].dP, 0), pct(G[0].dQ, 0), pct(G[0].dR)), 'ecb-yes')]);
          paint(a, AX + ' sd ld sr0 sr se note');
        }, wait: 3800 },
        { line: N.at('h2'), say: 'The latte: ¥500 × 400 cups = <b>¥200,000</b> a day.', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 0);
          note(a, 'Latte before', [li(fmt('Latte: ¥{0} × {1} cups = <b>{2}</b> a day.', G[1].P0, G[1].Q0, yen(G[1].R0)))]);
          paint(a, AX + ' sd ld sr0 sr se lr note');
        }, wait: 3200 },
        { line: N.at('r2'), say: 'At ¥550 many buyers walk to the café next door: sales fall to <b>300</b>. Revenue drops to <b>¥165,000</b>.', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, 'Latte: buyers react strongly', [li(fmt('Price {0}, cups {1}, revenue <b>{2}</b>.', pct(G[1].dP, 0), pct(G[1].dQ, 0), pct(G[1].dR)), 'ecb-no')]);
          paint(a, AX + ' sd ld sr0 sr se lr0 lr le note');
        }, wait: 3800 },
        { line: N.at('e2', 'n1'), say: '<b>Elasticity</b> = % change in quantity ÷ % change in price. Salt: 2 ÷ 10 = <b>0.2</b> (inelastic). Latte: 25 ÷ 10 = <b>2.5</b> (elastic).', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, 'Elasticity = %Δ quantity ÷ %Δ price', [li(fmt('Salt: {0} ÷ {1} = <b>{2}</b> → below 1: <b>inelastic</b>.', Math.abs(G[0].dQ), G[0].dP, G[0].E.toFixed(1))),
            li(fmt('Latte: {0} ÷ {1} = <b>{2}</b> → above 1: <b>elastic</b>.', Math.abs(G[1].dQ), G[1].dP, G[1].E.toFixed(1)))]);
          paint(a, AX + ' sd ld sr0 sr se lr0 lr le note');
        }, wait: 4200 },
        { line: N.at('h4', 'm1', 'm2', 'm3'), say: 'Why the difference? The latte has <b>close substitutes</b> next door; salt has none, costs little and is a need.', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, 'Demand is more elastic when…', [li('there are <b>close substitutes</b> (another café, another brand);'),
            li('it is a <b>big share</b> of the budget, a <b>want</b> rather than a need, or buyers have <b>time</b> to adjust.')]);
          paint(a, AX + ' sd ld sr se lr le note');
        }, wait: 4000 },
        { line: N.at('n1'), say: 'The rule: with <b>inelastic</b> demand a price rise lifts revenue; with <b>elastic</b> demand it cuts revenue. A price cut does the opposite.', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, 'Price rise and revenue', [li('Inelastic (below 1): price ↑ → revenue <b>↑</b>.', 'ecb-yes'), li('Elastic (above 1): price ↑ → revenue <b>↓</b>.', 'ecb-no')]);
          paint(a, AX + ' sd ld sr se lr le note');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'Elasticity turns “should we raise the price?” into a number. Estimate it from past price changes or small tests before you decide.', run: function (a) {
          good(a, G[0], 1); good(a, G[1], 1);
          note(a, 'Remember', [li('Revenue = price × quantity. Elasticity says which one wins.')]);
          paint(a, AX + ' sd ld sr se lr le note moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 5. Measuring the economy: GDP ======================= */
  (function () {
    var p = 'ecb-e-';
    var N = notes('gdp-measure', [
      ['h1', '# GDP · gross domestic product'],
      ['g1', 'Market value of all final goods and services'],
      ['g2', 'made in a country in a period (a quarter, a year)'],
      ['b1', ''],
      ['h2', '# Count each thing once'],
      ['v1', 'Wheat ¥100 → flour ¥150 → bread ¥250'],
      ['v2', 'Adding every sale (¥500) counts wheat three times'],
      ['v3', 'Value added: 100 + 50 + 100 = ¥250 = the bread'],
      ['b2', ''],
      ['h3', '# Spending view'],
      ['s1', 'GDP = C + I + G + (X − M)'],
      ['s2', 'Not counted: second-hand sales, pensions, housework'],
      ['b3', ''],
      ['h4', '# Nominal vs real'],
      ['r1', 'Real GDP removes price changes: +8% nominal, +5% prices'],
      ['r2', 'Per person: GDP ÷ population'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'GDP measures output, not happiness']
    ]);
    /* a loaf of bread through three firms (yen) */
    var CHAIN = [['Farmer', 'wheat', 100, 'green'], ['Mill', 'flour', 150, 'amber'], ['Bakery', 'bread', 250, 'blue']];
    var SALES = CHAIN.reduce(function (s, c) { return s + c[2]; }, 0);
    var VA = CHAIN.map(function (c, k) { return c[2] - (k ? CHAIN[k - 1][2] : 0); });
    var VA_SUM = VA.reduce(function (s, v) { return s + v; }, 0);
    /* Natsu Island (fictional), ¥ billion per year */
    var C = 300, Iv = 80, Gv = 100, Xv = 70, Mv = 50, GDP = C + Iv + Gv + Xv - Mv;
    var NOM2 = 540, DEF = 1.05, REAL2 = NOM2 / DEF, POP = 100000;
    var PERCAP = GDP * 1e9 / POP;
    if (SALES !== 500 || VA.join() !== '100,50,100' || VA_SUM !== 250 || GDP !== 500 || Math.round(REAL2) !== 514 ||
      Math.round(100 * (NOM2 / GDP - 1)) !== 8 || !close(100 * (REAL2 / GDP - 1), 2.857, 0.001) || PERCAP !== 5000000) throw new Error('gdp-measure: data');
    var SC = 0.66, BX = 130;
    var WF = [['C', 0, C, 'blue', 'households'], ['I', C, C + Iv, 'purple', 'firms invest'], ['G', C + Iv, C + Iv + Gv, 'amber', 'government'],
      ['X', C + Iv + Gv, C + Iv + Gv + Xv, 'green', 'exports'], ['M', C + Iv + Gv + Xv, GDP, 'red', 'imports'], ['GDP', 0, GDP, 'gray', '']];
    var WB = 336, WS = 0.5;
    var col = function (id, k, lo, hi, t, label) {
      var top = WB - Math.max(lo, hi) * WS, h = Math.abs(hi - lo) * WS;
      return I(p + id, 40 + k * 68, Math.round(top), label, { w: 56, h: Math.round(h), cls: 'ecb-bar ecb-v ' + t + ' hidden' });
    };
    var html = svg(
        wire(p + 'w0', 'M 152 92 L 176 92', { cls: 'ecb-thin' }) + wire(p + 'w1', 'M 298 92 L 322 92', { cls: 'ecb-thin' }) +
        wire(p + 'wb', 'M 30 ' + WB + ' L 446 ' + WB, { marker: 'none', cls: 'ecb-ax' })) +
      I(p + 'def', 30, 40, hd('GDP counts…') + '<div class="row">' +
        ['market value', 'final goods and services', 'made inside the country', 'in one period'].map(function (w, k) { return '<span class="chip ' + ['blue', 'green', 'amber', 'purple'][k] + '">' + w + '</span>'; }).join('') +
        '</div>' + li('Not where the company is from: where the work happens.'), { w: 420, cls: 'card blue hidden' }) +
      CHAIN.map(function (c, k) {
        return I(p + 'n' + k, 30 + k * 146, 62, '<b>' + c[0] + '</b><small>' + fmt('sells {0}', c[1]) + '</small><small>¥' + c[2] + '</small>', { w: 122, h: 62, cls: 'ecb-node ' + c[3] + ' hidden' });
      }).join('') +
      I(p + 'sl', 20, 166, 'every sale', { w: 104, h: 40, cls: 'ecb-bl hidden' }) +
      CHAIN.map(function (c, k) {
        var x0 = BX + CHAIN.slice(0, k).reduce(function (s, d) { return s + d[2]; }, 0) * SC;
        return I(p + 's' + k, Math.round(x0), 166, '¥' + c[2], { w: Math.round(c[2] * SC), h: 40, cls: 'ecb-seg ' + c[3] + ' hidden' });
      }).join('') +
      I(p + 'st', BX, 212, fmt('¥{0}: wheat counted 3 times', SALES), { w: 330, cls: 'ecb-tag red hidden' }) +
      I(p + 'vl', 20, 262, 'value added', { w: 104, h: 40, cls: 'ecb-bl hidden' }) +
      VA.map(function (v, k) {
        var x0 = BX + VA.slice(0, k).reduce(function (s, d) { return s + d; }, 0) * SC;
        return I(p + 'v' + k, Math.round(x0), 262, '+' + v, { w: Math.round(v * SC), h: 40, cls: 'ecb-seg ' + CHAIN[k][3] + ' hidden' });
      }).join('') +
      I(p + 'vt', BX, 308, fmt('¥{0} = the price of the bread', VA_SUM), { w: 300, cls: 'ecb-tag green hidden' }) +
      WF.map(function (w, k) { return col('c' + k, k, w[1], w[2], w[3], (k === 4 ? '−' : '') + Math.abs(w[2] - w[1])); }).join('') +
      WF.map(function (w, k) { return I(p + 'cl' + k, 36 + k * 68, WB + 6, '<b>' + w[0] + '</b>' + (w[4] ? '<br><small>' + w[4] + '</small>' : ''), { w: 64, cls: 'ecb-cap ecb-c hidden' }); }).join('') +
      I(p + 'wt', 40, 40, 'Natsu Island · ¥ billion per year', { w: 400, cls: 'ecb-cap hidden' }) +
      [['r0', 'Year 1', GDP, 'gray'], ['r1', 'Year 2 nominal', NOM2, 'amber'], ['r2', 'Year 2 real', REAL2, 'green']].map(function (r, k) {
        return I(p + r[0], 60 + k * 130, Math.round(WB - r[2] * WS), num(r[2]), { w: 90, h: Math.round(r[2] * WS), cls: 'ecb-bar ecb-v ' + r[3] + ' hidden' }) +
          I(p + r[0] + 'l', 50 + k * 130, WB + 6, r[1], { w: 110, cls: 'ecb-cap ecb-c hidden' });
      }).join('') +
      I(p + 'pc', 40, 120, '', { w: 400, cls: 'ecb-big ecb-c hidden' }) +
      sideCard(p + 'side', 476, 24, 306) +
      moral(p + 'moral', 'GDP measures how much we make, not how well we live');
    var paint = stage(p, html);
    var CH = 'n0 n1 n2 w0 w1';
    var COLS = 'wb wt c0 c1 c2 c3 c4 c5 cl0 cl1 cl2 cl3 cl4 cl5';
    S.push({
      level: 'mid', id: 'gdp-measure', title: 'Measuring the Economy: GDP', pillar: 'Macro', file: 'gdp.md',
      tag: 'GDP adds up the value of everything made in a country, <b>counting each thing once</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'g1', 'g2'), say: '<b>GDP</b> is the market value of all <b>final</b> goods and services made inside a country in a period, usually a quarter or a year.', run: function (a) {
          side(a, p + 'side', 'Why measure it?', [li('To see if the economy is <b>growing</b> or shrinking.'), li('Two quarters of falling GDP in a row is a common rule of thumb for a <b>recession</b>.')]);
          paint(a, 'def side');
        }, wait: 3800 },
        { line: N.at('h2', 'v1'), say: 'Follow one loaf: a farmer sells wheat for ¥100, a mill sells flour for ¥150, a bakery sells bread for ¥250.', run: function (a) {
          side(a, p + 'side', 'One loaf, three firms', [li('Wheat is used to make flour; flour to make bread.'), li('Only the bread is a <b>final</b> good: the others are <b>inputs</b>.')]);
          paint(a, CH + ' side');
        }, wait: 3600 },
        { line: N.at('v2'), say: 'Adding every sale gives ¥500. But the wheat is inside the flour, and the flour is inside the bread: that is <b>double counting</b>.', run: function (a) {
          side(a, p + 'side', 'Double counting', [li(fmt('100 + 150 + 250 = <b>¥{0}</b>', SALES), 'ecb-no'), li('The ¥100 of wheat is counted three times.')]);
          paint(a, CH + ' sl s0 s1 s2 st side');
        }, wait: 3800 },
        { line: N.at('v3'), say: 'Count only the <b>value added</b> at each stage: 100 + 50 + 100 = <b>¥250</b>, exactly the price of the final loaf.', run: function (a) {
          side(a, p + 'side', 'Value added', [li('Each firm’s sales minus what it bought from others.'), li(fmt('{0} + {1} + {2} = <b>¥{3}</b>', VA[0], VA[1], VA[2], VA_SUM), 'ecb-yes')]);
          paint(a, CH + ' sl s0 s1 s2 vl v0 v1 v2 vt side');
        }, wait: 3800 },
        { line: N.at('h3', 's1'), say: 'Or count who <b>spends</b>: households (C) + business investment (I) + government (G) + exports minus imports (X − M). Natsu Island: <b>¥500 billion</b>.', run: function (a) {
          side(a, p + 'side', 'GDP = C + I + G + (X − M)', [li(fmt('{0} + {1} + {2} + ({3} − {4}) = <b>{5}</b>', C, Iv, Gv, Xv, Mv, GDP)), li('Imports are subtracted: they were made abroad.')]);
          paint(a, COLS + ' side');
        }, wait: 4200 },
        { line: N.at('s2'), say: 'Some things are <b>left out</b>: used goods (made in an earlier year), pensions (a transfer, not new output) and unpaid work at home.', run: function (a) {
          side(a, p + 'side', 'Not in GDP', [li('Selling a used car: made in an earlier year.', 'ecb-no'), li('Pensions and benefits: money moved, nothing made.', 'ecb-no'), li('Cooking and caring at home: unpaid, so not measured.', 'ecb-no')]);
          paint(a, COLS + ' side');
        }, wait: 3800 },
        { line: N.at('h4', 'r1'), say: 'Next year GDP is ¥540 billion, <b>+8%</b>. But prices rose 5%, so <b>real</b> GDP is about ¥514 billion: real growth is only about <b>2.9%</b>.', run: function (a) {
          side(a, p + 'side', 'Nominal vs real', [li('<b>Nominal</b>: at today’s prices.'), li(fmt('<b>Real</b>: {0} ÷ {1} ≈ {2}', NOM2, DEF.toFixed(2), Math.round(REAL2))), li(fmt('Real growth ≈ <b>{0}</b>', pct(100 * (REAL2 / GDP - 1))), 'ecb-hi')]);
          paint(a, 'wb r0 r1 r2 r0l r1l r2l side');
        }, wait: 4200 },
        { line: N.at('r2'), say: 'Divide by the population to compare living standards: ¥500 billion ÷ 100,000 people = <b>¥5 million</b> per person.', run: function (a) {
          a.text(p + 'pc', fmt('¥{0} per person', num(PERCAP)) + '<small>' + fmt('¥{0} billion ÷ {1} people', GDP, num(POP)) + '</small>');
          side(a, p + 'side', 'Real GDP per person', [li('Better for comparing countries or years.'), li('In Japan, the Cabinet Office publishes GDP figures every quarter.')]);
          paint(a, 'pc side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'GDP is the best single gauge of output, but it ignores free time, the environment and how income is shared. Read it with other numbers.', run: function (a) {
          side(a, p + 'side', 'Remember', [li('Count value added, once.'), li('C + I + G + (X − M).'), li('Use real, per-person figures to compare.')]);
          paint(a, COLS + ' side moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 6. Inflation and the price index ======================= */
  (function () {
    var p = 'ecb-f-';
    var N = notes('inflation-cpi', [
      ['h1', '# Inflation'],
      ['i1', 'A general rise in prices over time'],
      ['i2', 'Measured with a basket: the CPI (consumer price index)'],
      ['b1', ''],
      ['h2', '# The Mori household basket (per month)'],
      ['k1', '¥65,000 → ¥66,950 · index 100 → 103.0 · +3.0%'],
      ['k2', 'Big items matter most: weights, not headlines'],
      ['b2', ''],
      ['h3', '# What it does to you'],
      ['p1', '¥100,000 in cash now buys what ¥97,087 did'],
      ['p2', 'Real wage = wage growth − inflation (+2% − 3% ≈ −1%)'],
      ['b3', ''],
      ['h4', '# Why prices rise'],
      ['c1', 'Demand-pull · cost-push · expectations'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Think in real terms: what money can buy']
    ]);
    /* fictional household basket, yen per month: [item, year 1, year 2, tone] */
    var BK = [['Rice', 2000, 2600, 'amber'], ['Electricity', 8000, 8400, 'purple'], ['Train pass', 10000, 10000, 'blue'], ['Other food', 40000, 41200, 'green'], ['Phone', 5000, 4750, 'gray']];
    var T1 = BK.reduce(function (s, b) { return s + b[1]; }, 0), T2 = BK.reduce(function (s, b) { return s + b[2]; }, 0);
    var IDX = 100 * T2 / T1, INF = IDX - 100;
    var CONTRIB = BK.map(function (b) { return 100 * (b[2] - b[1]) / T1; });
    var CASH = 100000, CASH_REAL = CASH / (IDX / 100);
    var WAGE = 300000, WAGE2 = WAGE * 1.02, REALW = 100 * ((WAGE2 / WAGE) / (IDX / 100) - 1);
    if (T1 !== 65000 || T2 !== 66950 || !close(IDX, 103) || !close(CONTRIB.reduce(function (s, v) { return s + v; }, 0), 3) || Math.round(CASH_REAL) !== 97087 ||
      WAGE2 !== 306000 || !close(REALW, -0.97, 0.01)) throw new Error('inflation-cpi: data');
    var SC = 0.0052, BX = 128, ROW = function (k) { return 52 + k * 46; };
    var bw = function (v) { return Math.max(4, Math.round(v * SC)); };
    var html = svg(wire(p + 'ax', 'M ' + BX + ' 44 L ' + BX + ' 276', { marker: 'none', cls: 'ecb-ax' }) +
        wire(p + 'zx', 'M 240 70 L 240 250', { marker: 'none', cls: 'ecb-ax' }) +
        [0, 1, 2].map(function (k) { return wire(p + 'cw' + k, 'M 190 ' + (88 + k * 96) + ' L 268 ' + (88 + k * 96 + (1 - k) * 60), { cls: 'ecb-thin' }); }).join('')) +
      BK.map(function (b, k) {
        return I(p + 'l' + k, 14, ROW(k), b[0], { w: 106, h: 30, cls: 'ecb-bl hidden' }) +
          I(p + 'b' + k, BX, ROW(k), '', { w: bw(b[1]), h: 30, cls: 'ecb-bar ' + b[3] + ' hidden' }) +
          I(p + 'v' + k, BX + bw(b[1]) + 6, ROW(k) + 8, '', { cls: 'ecb-bv hidden' });
      }).join('') +
      I(p + 'tot', 30, 288, '', { w: 420, cls: 'ecb-tag green hidden' }) +
      I(p + 'pp0', 40, 70, fmt('¥{0} in cash', num(CASH)), { w: 400, h: 48, cls: 'ecb-bar ecb-out blue hidden' }) +
      I(p + 'pp1', 40, 150, fmt('buys what ¥{0} did a year ago', num(CASH_REAL)), { w: Math.round(400 * CASH_REAL / CASH), h: 48, cls: 'ecb-bar ecb-out amber hidden' }) +
      I(p + 'pp2', 40 + Math.round(400 * CASH_REAL / CASH), 150, '', { w: 400 - Math.round(400 * CASH_REAL / CASH), h: 48, cls: 'ecb-bar red hidden' }) +
      I(p + 'ppt', 40, 224, fmt('lost to inflation: about ¥{0}', num(CASH - CASH_REAL)), { w: 400, cls: 'ecb-tag red hidden' }) +
      [['rw0', 'Wage', 2, 'green'], ['rw1', 'Prices', 3, 'red'], ['rw2', 'Real wage', REALW, 'amber']].map(function (r, k) {
        var w = Math.round(Math.abs(r[2]) * 60);
        return I(p + r[0] + 'l', 24, 86 + k * 60, r[1], { w: 100, h: 34, cls: 'ecb-bl hidden' }) +
          I(p + r[0], r[2] >= 0 ? 240 : 240 - w, 86 + k * 60, pct(r[2]), { w: w, h: 34, cls: 'ecb-bar ' + r[3] + ' hidden', style: 'justify-content:center' });
      }).join('') +
      [['Demand-pull', 'more spending than goods', 'blue'], ['Cost-push', 'energy, wages, weak currency', 'amber'], ['Expectations', 'everyone expects rises', 'purple']].map(function (c, k) {
        return I(p + 'cn' + k, 20, 60 + k * 96, '<b>' + c[0] + '</b><small>' + c[1] + '</small>', { w: 170, h: 58, cls: 'ecb-node ' + c[2] + ' hidden' });
      }).join('') +
      I(p + 'cp', 272, 116, '<b>Prices ↑</b><small>inflation</small>', { w: 150, h: 64, cls: 'ecb-node red ecb-on hidden' }) +
      sideCard(p + 'side', 470, 24, 312) +
      moral(p + 'moral', 'Inflation quietly shrinks what money can buy');
    var paint = stage(p, html);
    var ROWS = 'ax ' + BK.map(function (b, k) { return 'l' + k + ' b' + k + ' v' + k; }).join(' ');
    /* basket bars: year 1 or year 2 */
    var basket = function (a, yr) {
      BK.forEach(function (b, k) {
        var v = yr ? b[2] : b[1];
        a.css(p + 'b' + k, 'width', bw(v) + 'px');
        a.move(p + 'v' + k, BX + bw(v) + 6, ROW(k) + 8);
        var ch = 100 * (b[2] - b[1]) / b[1];
        a.text(p + 'v' + k, yen(v) + (yr ? ' (' + pct(ch, 0) + ')' : ''));
      });
      a.text(p + 'tot', yr ? fmt('Basket ¥{0} → ¥{1} · index 100 → {2} · <b>{3}</b>', num(T1), num(T2), IDX.toFixed(1), pct(INF)) : fmt('Basket total: ¥{0} = index 100', num(T1)));
    };
    S.push({
      level: 'mid', id: 'inflation-cpi', title: 'Inflation and the Price Index', pillar: 'Macro', file: 'inflation.md',
      tag: 'Inflation is measured with a <b>basket</b> of what households buy; what matters is what your money can still buy.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'i1', 'i2'), say: '<b>Inflation</b> is a general rise in prices. To measure it, statisticians price the same <b>basket</b> of goods every month.', run: function (a) {
          basket(a, 0);
          side(a, p + 'side', 'The basket', [li('What a typical household buys: food, energy, transport, phone, rent…'), li('Our example: the fictional <b>Mori</b> household, per month.')]);
          paint(a, 'ax l0 l1 l2 l3 l4 side');
        }, wait: 3600 },
        { line: N.at('h2'), say: 'Year 1: the basket costs <b>¥65,000</b> a month. Other food is the biggest item; rice is small.', run: function (a) {
          basket(a, 0);
          side(a, p + 'side', 'Year 1 prices', [li(fmt('Total: <b>¥{0}</b>', num(T1))), li('This is the <b>base</b>: index = 100.')]);
          paint(a, ROWS + ' tot side');
        }, wait: 3600 },
        { line: N.at('k1'), say: 'Year 2: rice +30%, electricity +5%, food +3%, the phone plan −5%. The basket now costs <b>¥66,950</b>: index <b>103.0</b>, inflation <b>3.0%</b>.', run: function (a) {
          basket(a, 1);
          side(a, p + 'side', 'Year 2 prices', [li(fmt('¥{0} ÷ ¥{1} × 100 = <b>{2}</b>', num(T2), num(T1), IDX.toFixed(1))), li(fmt('Inflation = <b>{0}</b>', pct(INF)), 'ecb-hi')]);
          paint(a, ROWS + ' tot side');
        }, wait: 4200 },
        { line: N.at('k2'), say: 'Rice jumped 30% but adds less than 1 point; other food rose only 3% yet adds almost 2. <b>Weights</b> decide the total.', run: function (a) {
          basket(a, 1);
          side(a, p + 'side', 'Points added to inflation', CONTRIB.map(function (c, k) {
            return li('<span class="ecb-mini ' + BK[k][3] + '" style="width:' + Math.round(Math.abs(c) * 40 + 2) + 'px"></span>' + fmt('{0}: {1} pt', BK[k][0], (c >= 0 ? '+' : '−') + Math.abs(c).toFixed(2)));
          }));
          paint(a, ROWS + ' tot side');
        }, wait: 4200 },
        { line: N.at('h3', 'p1'), say: 'Keep ¥100,000 in a drawer for that year and it buys only what about <b>¥97,087</b> bought before. Inflation is a silent tax on cash.', run: function (a) {
          side(a, p + 'side', 'Purchasing power', [li(fmt('¥{0} ÷ {1} ≈ <b>¥{2}</b>', num(CASH), (IDX / 100).toFixed(2), num(CASH_REAL)))]);
          paint(a, 'pp0 pp1 pp2 ppt side');
        }, wait: 3800 },
        { line: N.at('p2'), say: 'A pay rise of 2% sounds good, but with prices up 3% the <b>real wage</b> falls by about <b>1%</b>: the salary buys less.', run: function (a) {
          side(a, p + 'side', 'Real wage', [li(fmt('Wage ¥{0} → ¥{1} (+2%)', num(WAGE), num(WAGE2))), li('Prices +3%'), li(fmt('Real wage ≈ <b>{0}</b>', pct(REALW)), 'ecb-no')]);
          paint(a, 'zx rw0 rw1 rw2 rw0l rw1l rw2l side');
        }, wait: 3800 },
        { line: N.at('h4', 'c1'), say: 'Prices rise when spending outruns supply (<b>demand-pull</b>), when costs climb (<b>cost-push</b>), or when everyone <b>expects</b> rises and acts on it.', run: function (a) {
          side(a, p + 'side', 'Too low is a problem too', [li('<b>Deflation</b> (falling prices) can make people delay buying.'), li('Japan had years of flat or falling prices; from 2022 inflation rose above the Bank of Japan’s 2% target.')]);
          paint(a, 'cn0 cn1 cn2 cw0 cw1 cw2 cp side');
        }, wait: 4200 },
        { line: N.at('k1', 'p1'), say: 'Official figures use the same idea at scale. In Japan the CPI is published monthly by the Statistics Bureau.', run: function (a) {
          basket(a, 1);
          side(a, p + 'side', 'Reading the news', [li('<b>Headline</b> CPI: everything in the basket.'), li('<b>Core</b> measures leave out the most volatile items, such as fresh food or energy.'), li('Your own basket may differ from the average.')]);
          paint(a, ROWS + ' tot side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'Inflation is the change in a basket’s price. Always ask what money <b>can buy</b>: real wages, real savings, real growth.', run: function (a) {
          basket(a, 1);
          side(a, p + 'side', 'Remember', [li('Index = basket now ÷ basket base × 100.'), li('Weights matter more than headlines.'), li('Real = nominal minus inflation (roughly).')]);
          paint(a, ROWS + ' tot side moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 7. Interest rates and compounding ======================= */
  (function () {
    var p = 'ecb-g-';
    var N = notes('interest-compound', [
      ['h1', '# Interest = the price of money over time'],
      ['i1', 'Savers earn it; borrowers pay it'],
      ['b1', ''],
      ['h2', '# Simple vs compound · ¥1,000,000 at 3%'],
      ['s1', 'Simple: 3% of the start each year → ¥1,300,000'],
      ['c1', 'Compound: interest on interest → ¥1,343,916'],
      ['c2', 'Rule of 72: 72 ÷ 3 = about 24 years to double'],
      ['b2', ''],
      ['h3', '# Real interest rate'],
      ['r1', '≈ nominal rate − inflation: 3% − 2% ≈ 1%'],
      ['b3', ''],
      ['h4', '# Borrowing ¥3,000,000 over 5 years'],
      ['l1', '2%: ¥52,583 a month · ¥155,000 interest'],
      ['l2', '4%: ¥55,250 a month · ¥314,974 interest'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Small rate differences grow large over time']
    ]);
    var P0 = 1000000, R = 0.03, YRS = [0, 2, 4, 6, 8, 10];
    var simple = function (y) { return P0 * (1 + R * y); }, comp = function (y) { return P0 * Math.pow(1 + R, y); };
    var pay = function (P, y, n) { var r = y / 12; return P * r / (1 - Math.pow(1 + r, -n)); };
    var L = [0.02, 0.04].map(function (y) { var m = pay(3000000, y, 60); return { y: y, m: m, int: m * 60 - 3000000 }; });
    var DBL = 72 / (R * 100);
    if (simple(10) !== 1300000 || Math.round(comp(10)) !== 1343916 || DBL !== 24 || !(comp(24) > 2 && comp(23) < 2 * P0) ||
      Math.round(L[0].m) !== 52583 || Math.round(L[1].m) !== 55250 || Math.round(L[0].int / 1000) !== 155 || Math.round(L[1].int) !== 314974) throw new Error('interest-compound: data');
    var ch = chart(p, 'c', { x: 84, y: 54, w: 350, h: 260, xmax: 6, ymax: 1600000 }, {
      xt: YRS.map(function (y, k) { return k + 0.5; }), xf: function (v) { return String(YRS[Math.round(v - 0.5)]); },
      yt: [0, 500000, 1000000, 1500000], yf: function (v) { return v ? '¥' + (v / 1e6).toFixed(1) + 'M' : '¥0'; }, xl: 'Years', yl: 'Savings', yw: 100
    });
    var bar = function (id, k, v, dx, t) {
      return I(p + id, Math.round(ch.X(k + 0.5) + dx), Math.round(ch.Y(v)), '', { w: 22, h: Math.round(ch.Y(0) - ch.Y(v)), cls: 'ecb-bar ecb-v ' + t + ' hidden' });
    };
    var html = svg(ch.wires) + ch.html +
      YRS.map(function (y, k) { return bar('s' + k, k, simple(y), -24, 'gray') + bar('k' + k, k, comp(y), 2, 'blue'); }).join('') +
      I(p + 'ts', Math.round(ch.X(5.5) - 98), Math.round(ch.Y(comp(10)) - 34), '', { w: 124, cls: 'ecb-tag gray hidden' }) +
      I(p + 'tk', Math.round(ch.X(5.5) - 98), Math.round(ch.Y(comp(10)) - 64), '', { w: 124, cls: 'ecb-tag blue hidden' }) +
      I(p + 'key', 96, 358, '<span class="ecb-mini gray" style="width:14px"></span>simple <span class="ecb-mini blue" style="width:14px;margin-left:10px"></span>compound', { cls: 'ecb-cap hidden' }) +
      L.map(function (l, k) {
        var w = Math.round(l.int / 1000);
        return I(p + 'll' + k, 24, 110 + k * 90, fmt('{0}% loan', l.y * 100), { w: 96, h: 44, cls: 'ecb-bl hidden' }) +
          I(p + 'lb' + k, 128, 110 + k * 90, yen(Math.round(l.int)), { w: w, h: 44, cls: 'ecb-bar ' + (k ? 'red' : 'amber') + ' hidden', style: 'justify-content:center' });
      }).join('') +
      I(p + 'lh', 30, 60, '¥3,000,000 over 5 years · total interest paid', { w: 410, cls: 'ecb-cap hidden' }) +
      [['Risk', 'will it be repaid?', 'red'], ['Time', 'longer = usually higher', 'blue'], ['Inflation', 'expected price rises', 'amber'], ['Central bank', 'the policy rate', 'purple']].map(function (f, k) {
        return I(p + 'f' + k, 24 + (k % 2) * 206, 54 + Math.floor(k / 2) * 190, '<b>' + f[0] + '</b><small>' + f[1] + '</small>', { w: 190, h: 56, cls: 'ecb-node ' + f[2] + ' hidden' });
      }).join('') +
      I(p + 'fr', 130, 172, '<b>Interest rate</b><small>on a loan or deposit</small>', { w: 190, h: 56, cls: 'ecb-node green ecb-on hidden' }) +
      sideCard(p + 'side', 470, 24, 312) +
      moral(p + 'moral', 'Time and rate together decide what money grows into');
    var paint = stage(p, html);
    var AX = ch.ax + ' key';
    var SB = YRS.map(function (y, k) { return 's' + k; }).join(' '), KB = YRS.map(function (y, k) { return 'k' + k; }).join(' ');
    var tags = function (a) {
      a.text(p + 'ts', yen(simple(10))); a.text(p + 'tk', yen(Math.round(comp(10))));
    };
    S.push({
      level: 'mid', id: 'interest-compound', title: 'Interest Rates and Compounding', pillar: 'Money', file: 'interest.md',
      tag: 'Interest is the <b>price of money over time</b>, and compounding makes small rates grow large.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'i1'), say: 'An <b>interest rate</b> is the price of using money for a time. A saver lends to a bank and earns it; a borrower pays it.', run: function (a) {
          tags(a);
          side(a, p + 'side', 'Why interest exists', [li('Money today is worth more than the same money later.'), li('The lender gives up using it now, and takes a risk.')]);
          paint(a, AX + ' s0 k0 side');
        }, wait: 3600 },
        { line: N.at('h2', 's1'), say: '<b>Simple</b> interest: 3% of the starting ¥1,000,000 every year, so +¥30,000 a year. After 10 years: <b>¥1,300,000</b>.', run: function (a) {
          tags(a);
          side(a, p + 'side', 'Simple interest', [li('Interest only on the <b>original</b> amount.'), li('Grows in a straight line: +¥30,000 each year.')]);
          paint(a, AX + ' ' + SB + ' side');
        }, wait: 3800 },
        { line: N.at('c1'), say: '<b>Compound</b> interest pays interest on past interest too. Each year’s gain is a bit bigger than the last.', run: function (a) {
          tags(a);
          side(a, p + 'side', 'Compound interest', [li('Year 1: +¥30,000. Year 2: +¥30,900. Year 3: +¥31,827…'), li('Value = start × (1 + rate)<sup>years</sup>')]);
          paint(a, AX + ' ' + SB + ' ' + KB + ' side');
        }, wait: 3800 },
        { line: N.at('s1', 'c1'), say: 'After 10 years compounding gives <b>¥1,343,916</b>, about ¥44,000 more. Over 30 or 40 years the gap becomes huge.', run: function (a) {
          tags(a);
          side(a, p + 'side', 'Year 10', [li(fmt('Simple: <b>{0}</b>', yen(simple(10)))), li(fmt('Compound: <b>{0}</b>', yen(Math.round(comp(10)))), 'ecb-yes'), li(fmt('Difference: {0}', yen(Math.round(comp(10) - simple(10)))))]);
          paint(a, AX + ' ' + SB + ' ' + KB + ' ts tk side');
        }, wait: 3800 },
        { line: N.at('c2'), say: 'A quick check: the <b>rule of 72</b>. Divide 72 by the rate: at 3%, money doubles in about <b>24 years</b>; at 6%, in about 12.', run: function (a) {
          tags(a);
          side(a, p + 'side', 'Rule of 72', [li(fmt('72 ÷ 3 = <b>{0} years</b> to double', DBL)), li(fmt('Check: 1.03<sup>24</sup> = {0}', comp(24) / P0 > 2 ? (comp(24) / P0).toFixed(2) : '?')), li('It also works for debt and for inflation.')]);
          paint(a, AX + ' ' + SB + ' ' + KB + ' ts tk side');
        }, wait: 3800 },
        { line: N.at('h3', 'r1'), say: 'What you really earn is the <b>real</b> rate: the nominal rate minus inflation. 3% interest with 2% inflation is only about <b>1%</b> more buying power.', run: function (a) {
          tags(a);
          side(a, p + 'side', 'Nominal vs real rate', [li('Nominal rate: <b>3%</b>'), li('Inflation: <b>2%</b>'), li('Real rate ≈ <b>1%</b>', 'ecb-hi'), li('If inflation beats the rate, savings lose value.')]);
          paint(a, AX + ' ' + KB + ' side');
        }, wait: 3800 },
        { line: N.at('h4', 'l1', 'l2'), say: 'For a borrower the same maths works against you. On ¥3,000,000 over 5 years, <b>4%</b> costs about <b>twice</b> the interest of 2%.', run: function (a) {
          side(a, p + 'side', 'Monthly payment', [li(fmt('2%: <b>{0}</b> a month', yen(Math.round(L[0].m)))), li(fmt('4%: <b>{0}</b> a month', yen(Math.round(L[1].m)))), li('Same loan, same time: only the rate changed.')]);
          paint(a, 'lh ll0 ll1 lb0 lb1 side');
        }, wait: 4000 },
        { line: N.at('h1'), say: 'Rates differ by <b>risk</b>, <b>time</b>, expected <b>inflation</b>, and the <b>central bank’s</b> policy rate, which sets the floor for the rest.', run: function (a) {
          side(a, p + 'side', 'What sets a rate', [li('Riskier borrower → higher rate.'), li('Card loans cost far more than a home loan.'), li('When the central bank moves, most rates follow.')]);
          paint(a, 'f0 f1 f2 f3 fr side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'Interest is the price of time. Compounding rewards saving early and punishes long, expensive debt.', run: function (a) {
          tags(a);
          side(a, p + 'side', 'Remember', [li('Compound = interest on interest.'), li('Rule of 72 for doubling time.'), li('Real rate ≈ nominal − inflation.')]);
          paint(a, AX + ' ' + SB + ' ' + KB + ' ts tk side moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'elasticity': {
      facts: [
        ['Price elasticity of demand', '% change in quantity demanded ÷ % change in price (shown as a positive number)'],
        ['Elastic', 'Above 1: quantity reacts more than price; a price rise cuts revenue'],
        ['Inelastic', 'Below 1: quantity reacts less than price; a price rise lifts revenue'],
        ['Unit elastic', 'Exactly 1: revenue stays the same'],
        ['Midpoint method', 'Uses the average of old and new values, so up and down give the same answer'],
        ['Income / cross elasticity', 'Reaction to income changes / to another good’s price']
      ],
      pitfalls: [
        'Assuming one elasticity for all prices: on a straight-line demand curve it changes along the curve.',
        'Ignoring time: buyers adjust more in the long run (new habits, substitutes).',
        'Mixing up revenue and profit: a price cut can raise revenue but still lower profit if costs rise.'
      ],
      uses: [
        'Retail and travel pricing teams test small price changes before rolling them out.',
        'Governments tax tobacco and fuel partly because demand is inelastic, so tax revenue is steady.',
        'Subscription services estimate how many users will cancel after a price increase.'
      ],
      interview: [
        { q: 'Our product’s elasticity is about 0.4. Should we raise the price?', a: 'Revenue would likely rise, since quantity falls less than price. Check profit, competitors and the long-run reaction, and test on a small group first.' },
        { q: 'Why is demand for one brand more elastic than demand for the whole product?', a: 'One brand has close substitutes (other brands); the product as a whole has fewer, so buyers react less to its overall price.' }
      ]
    },
    'gdp-measure': {
      facts: [
        ['GDP', 'Market value of final goods and services produced in a country in a period'],
        ['Value added', 'A firm’s sales minus the inputs it bought from other firms'],
        ['Expenditure approach', 'C + I + G + (X − M)'],
        ['Real GDP', 'GDP at constant prices, so it shows volume changes only'],
        ['GDP deflator', 'Nominal GDP ÷ real GDP × 100: a broad price index'],
        ['GNI', 'Income earned by a country’s residents, including from abroad']
      ],
      pitfalls: [
        'Counting intermediate goods (double counting) instead of value added.',
        'Comparing nominal GDP across years with very different inflation.',
        'Reading GDP as wellbeing: it misses free time, health, the environment and inequality.'
      ],
      uses: [
        'Central banks and governments watch quarterly GDP to judge whether the economy is overheating or slowing.',
        'Companies use GDP forecasts for sales and hiring plans.',
        'Investors compare GDP growth across countries when deciding where to invest.'
      ],
      interview: [
        { q: 'A Japanese car maker builds cars in the US. Whose GDP do they count in?', a: 'US GDP, because GDP counts production inside the country. The profits sent home count in Japan’s GNI, not its GDP.' },
        { q: 'Nominal GDP rose 4% and prices rose 4%. Did the economy grow?', a: 'Real GDP is about flat: the whole rise came from higher prices, not more output.' }
      ]
    },
    'inflation-cpi': {
      facts: [
        ['Inflation', 'A general and sustained rise in the price level'],
        ['CPI', 'Consumer price index: the cost of a fixed basket of goods and services over time'],
        ['Index', 'Basket cost now ÷ basket cost in the base period × 100'],
        ['Deflation', 'A general fall in prices'],
        ['Real wage', 'Wage adjusted for inflation: what pay can buy'],
        ['2% target', 'Many central banks, including the Bank of Japan (since 2013), aim for about 2% inflation']
      ],
      pitfalls: [
        'Confusing a rise in one price (rice) with inflation, which is a rise in prices overall.',
        'Ignoring weights: big items in the basket move the index most.',
        'Thinking falling inflation means falling prices: prices still rise, just more slowly.'
      ],
      uses: [
        'Pay negotiations use CPI to argue for raises that keep real wages steady.',
        'Some pensions and benefits are adjusted using price indexes.',
        'Companies track input price inflation to plan their own price changes.'
      ],
      interview: [
        { q: 'Why do central banks target about 2% inflation rather than 0%?', a: 'A little inflation gives room to cut real interest rates in a downturn, and avoids the risk of deflation, which can make people delay spending.' },
        { q: 'Your salary rose 3% and inflation was 4%. Are you better off?', a: 'No: your real wage fell about 1%, so your pay buys less than a year ago.' }
      ]
    },
    'interest-compound': {
      facts: [
        ['Interest rate', 'The price of borrowing money, as a % per year'],
        ['Compound interest', 'Interest earned on past interest: value = start × (1 + r)ⁿ'],
        ['Rule of 72', 'Years to double ≈ 72 ÷ rate in %'],
        ['Real interest rate', '≈ nominal rate − inflation'],
        ['APR', 'Annual percentage rate: the yearly cost of a loan, including some fees'],
        ['Fixed vs variable', 'A fixed rate stays the same; a variable rate follows market rates']
      ],
      pitfalls: [
        'Comparing loans by monthly payment only: a longer term lowers the payment but raises total interest.',
        'Forgetting inflation when judging savings returns.',
        'Ignoring compounding on debt: unpaid card balances grow quickly.'
      ],
      uses: [
        'Comparing a housing loan offer from two banks.',
        'Planning how long savings need to grow for a goal.',
        'Companies comparing the cost of a bank loan with the return of a project.'
      ],
      interview: [
        { q: 'Which grows more: ¥1 million at 5% for 10 years, or at 2.5% for 20 years?', a: '5% for 10 years ≈ ¥1.63 million; 2.5% for 20 years ≈ ¥1.64 million. Close: compounding over a longer time nearly makes up for the lower rate.' },
        { q: 'A deposit pays 1% and inflation is 3%. What is the real return?', a: 'About −2%: the money grows in yen but buys less each year.' }
      ]
    }
  });
})();
