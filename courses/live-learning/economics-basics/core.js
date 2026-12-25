/* Economics Basics track: Foundations lessons (level 'core').
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each step highlights its note lines, found by key
 * with N.at(...), so translated notes never break the lookup. Every step paints its full end state (paint() shows exactly
 * the listed items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not financial advice.
 * CSS: core.css (shared) and core.css. Every class and id starts with ecb-. */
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

  /* ======================= 1. Scarcity, choice and opportunity cost ======================= */
  (function () {
    var p = 'ecb-a-';
    var N = notes('scarcity-choice', [
      ['h1', '# Scarcity'],
      ['s1', 'Wants have no limit; resources do'],
      ['s2', 'Resources: people, time, land, machines, money'],
      ['b1', ''],
      ['h2', '# Choice and opportunity cost'],
      ['c1', 'Every choice gives something up'],
      ['c2', 'Opportunity cost = the best option you gave up'],
      ['c3', 'Hoshi Works: 20 → 40 bikes costs 10 scooters'],
      ['b2', ''],
      ['h3', '# Production possibilities frontier (PPF)'],
      ['p1', 'All the best mixes one workshop can make'],
      ['p2', 'Inside the curve: idle people or machines'],
      ['p3', 'Outside: not possible with today’s resources'],
      ['p4', 'Bowed out: each extra bike costs more scooters'],
      ['b3', ''],
      ['h4', '# Growth'],
      ['g1', 'More workers, skills or better tools push the curve out'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Nothing is free: count what you give up']
    ]);
    /* Hoshi Works (fictional): best mixes per month, [bikes, scooters] */
    var PPF = [[0, 100], [20, 95], [40, 85], [60, 65], [80, 35], [100, 0]];
    var OC = PPF.slice(1).map(function (q, k) { return PPF[k][1] - q[1]; });
    var GROW = 1.2, PPF2 = PPF.map(function (q) { return [q[0] * GROW, q[1] * GROW]; });
    var B = [40, 50], C = [70, 70];
    /* C sits outside today's curve (between 60 and 80 bikes) but inside the grown one */
    var onCurve = function (pts, x) { for (var k = 1; k < pts.length; k++) if (x <= pts[k][0]) { var t = (x - pts[k - 1][0]) / (pts[k][0] - pts[k - 1][0]); return pts[k - 1][1] + t * (pts[k][1] - pts[k - 1][1]); } return 0; };
    if (OC.join() !== '5,10,20,30,35' || OC[1] !== 10 || onCurve(PPF, C[0]) >= C[1] || onCurve(PPF2, C[0]) <= C[1] || onCurve(PPF, B[0]) <= B[1]) throw new Error('scarcity-choice: data');
    var ch = chart(p, 'c', { x: 74, y: 54, w: 330, h: 280, xmax: 120, ymax: 130 }, {
      xt: [0, 20, 40, 60, 80, 100, 120], yt: [0, 25, 50, 75, 100, 125], xl: 'Bikes per month', yl: 'Scooters per month'
    });
    var X = ch.X, Y = ch.Y;
    var stairs = 'M ' + X(0) + ' ' + Y(100) + PPF.slice(1).map(function (q, k) { return ' L ' + X(q[0]) + ' ' + Y(PPF[k][1]) + ' L ' + X(q[0]) + ' ' + Y(q[1]); }).join('');
    var html = svg(ch.wires + ch.curve('ppf', PPF, 'ecb-blue') + ch.curve('ppf2', PPF2, 'ecb-green') +
        wire(p + 'stairs', stairs, { marker: 'none', cls: 'ecb-amber ecb-thin' }) +
        wire(p + 'ocw', 'M ' + X(20) + ' ' + Y(95) + ' L ' + X(40) + ' ' + Y(95) + ' L ' + X(40) + ' ' + (Y(85) - 4), { cls: 'ecb-red ecb-thin' })) +
      ch.html +
      PPF.map(function (q, k) { return ch.dot('q' + k, q[0], q[1], 'blue'); }).join('') +
      OC.map(function (d, k) { return I(p + 'sd' + k, Math.round(X(PPF[k + 1][0]) + 5), Math.round((Y(PPF[k][1]) + Y(PPF[k + 1][1])) / 2 - 7), '−' + d, { cls: 'ecb-lbl amber hidden' }); }).join('') +
      I(p + 'te0', X(0) + 14, Y(100) - 30, 'all scooters: 100', { cls: 'ecb-tag blue hidden' }) +
      I(p + 'te1', X(100) - 60, Y(0) - 40, 'all bikes: 100', { cls: 'ecb-tag blue hidden' }) +
      I(p + 'ocl', X(40) + 10, Y(95) - 34, 'gives up 10 scooters', { cls: 'ecb-tag red hidden' }) +
      ch.dot('ptb', B[0], B[1], 'gray') + I(p + 'tgb', X(B[0]) + 16, Y(B[1]) - 12, 'B · idle workers', { cls: 'ecb-tag gray hidden' }) +
      ch.dot('ptc', C[0], C[1], 'red') + I(p + 'tgc', X(C[0]) + 16, Y(C[1]) - 40, 'C · not possible yet', { w: 126, cls: 'ecb-tag red hidden' }) +
      I(p + 'wants', 30, 50, hd('Wants · no limit') + '<div class="row">' +
        ['a new phone', 'a holiday', 'a bigger flat', 'free time', 'clean air', 'a better school', 'a new bike', 'more trains'].map(function (w, k) {
          return '<span class="chip ' + ['blue', 'purple', 'green', 'amber'][k % 4] + '">' + w + '</span>';
        }).join('') + '</div>', { w: 400, cls: 'card blue hidden' }) +
      I(p + 'res', 30, 236, hd('Resources · limited') +
        '<div class="field"><i>Hoshi Works team</i><b>40 workers</b></div>' +
        '<div class="field"><i>Workshop</i><b>1 building</b></div>' +
        '<div class="field"><i>Time</i><b>1 month</b></div>', { w: 400, cls: 'card amber hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', 'Every choice has a cost: the best option you give up');
    var paint = stage(p, html);
    var AX = ch.ax;
    var Q = 'q0 q1 q2 q3 q4 q5';
    var cTone = function (a, grown) {
      tone(a, [p + 'ptc', p + 'tgc'], grown ? 'green' : 'red');
      a.text(p + 'tgc', grown ? 'C · possible now' : 'C · not possible yet');
    };
    S.push({
      level: 'core', id: 'scarcity-choice', title: 'Scarcity, Choice and Opportunity Cost', pillar: 'Scarcity', file: 'scarcity.md',
      tag: 'Resources are limited, so every choice has a cost: <b>the best option you give up</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 's1', 's2'), say: '<b>Scarcity</b>: our wants have no limit, but people, time, land and machines do. That is why economics exists.', run: function (a) {
          side(a, p + 'side', 'Scarcity', [li('We always want <b>more</b> than we can make.'), li('So we must <b>choose</b> how to use what we have.'), li('Economics studies those choices.')]);
          cTone(a, false);
          paint(a, 'wants res side');
        }, wait: 3600 },
        { line: N.at('h2', 'c1'), say: 'Hoshi Works has 40 workers for one month. It can make <b>100 bikes</b> or <b>100 scooters</b>, or a mix: it must <b>choose</b>.', run: function (a) {
          side(a, p + 'side', 'Hoshi Works · one month', [li('All workers on scooters: <b>100 scooters</b>, 0 bikes.'), li('All workers on bikes: <b>100 bikes</b>, 0 scooters.'), li('Anything in between is a <b>choice</b>.')]);
          cTone(a, false);
          paint(a, AX + ' q0 q5 te0 te1 side');
        }, wait: 3600 },
        { line: N.at('h3', 'p1'), say: 'Join the best possible mixes and you get the <b>production possibilities frontier</b> (PPF): the edge of what the workshop can make.', run: function (a) {
          side(a, p + 'side', 'The PPF', [li('Each dot is a <b>best mix</b>: no worker idle, nothing wasted.'), li(PPF.map(function (q) { return q[0] + '/' + q[1]; }).join(' · ')), li('bikes / scooters per month')]);
          cTone(a, false);
          paint(a, AX + ' ppf ' + Q + ' side');
        }, wait: 3800 },
        { line: N.at('c2', 'c3'), say: 'Going from 20 to 40 bikes means 95 → 85 scooters. The <b>opportunity cost</b> of those 20 bikes is <b>10 scooters</b>.', run: function (a) {
          side(a, p + 'side', 'Opportunity cost', [li('The value of the <b>best option you gave up</b>.'), li(fmt('20 → 40 bikes: scooters fall {0} → {1}.', PPF[1][1], PPF[2][1])), li(fmt('Cost of 20 more bikes = <b>{0} scooters</b>.', OC[1]), 'ecb-hi')]);
          cTone(a, false);
          paint(a, AX + ' ppf q1 q2 ocw ocl side');
        }, wait: 3800 },
        { line: N.at('p4'), say: 'Each extra 20 bikes costs <b>more</b> scooters: 5, 10, 20, 30, then 35. Workers who are best at scooters move last, so the curve bows out.', run: function (a) {
          side(a, p + 'side', 'Rising opportunity cost', OC.map(function (d, k) {
            return li('<span class="ecb-mini amber" style="width:' + d * 4 + 'px"></span>' + fmt('bikes {0} → {1}: −{2} scooters', PPF[k][0], PPF[k + 1][0], d));
          }));
          cTone(a, false);
          paint(a, AX + ' ppf stairs ' + Q + ' sd0 sd1 sd2 sd3 sd4 side');
        }, wait: 4200 },
        { line: N.at('p2'), say: 'Point <b>B</b> (40 bikes, 50 scooters) is <b>inside</b> the curve: workers or machines sit idle. More is possible at no cost.', run: function (a) {
          side(a, p + 'side', 'Inside the curve', [li('<b>B</b>: 40 bikes + 50 scooters.'), li('On the curve, 40 bikes allow <b>85</b> scooters.'), li('35 scooters are lost to idle time: <b>waste</b>, not a trade-off.', 'ecb-no')]);
          cTone(a, false);
          paint(a, AX + ' ppf ' + Q + ' ptb tgb side');
        }, wait: 3800 },
        { line: N.at('p3'), say: 'Point <b>C</b> (70 bikes, 70 scooters) is <b>outside</b> the curve: the workshop cannot make it with today’s people and tools.', run: function (a) {
          side(a, p + 'side', 'Outside the curve', [li('<b>C</b>: 70 bikes + 70 scooters.'), li('At 70 bikes the curve allows only about <b>50</b> scooters.'), li('Wanting C does not make it possible.', 'ecb-no')]);
          cTone(a, false);
          paint(a, AX + ' ppf ' + Q + ' ptb tgb ptc tgc side');
        }, wait: 3800 },
        { line: N.at('h4', 'g1'), say: 'Train the team or buy better tools and the whole curve moves <b>out</b> (here by 20%). Now C is possible: that is <b>economic growth</b>.', run: function (a) {
          side(a, p + 'side', 'Growth', [li('More workers, skills or machines: <b>+20%</b> output.'), li('The PPF shifts <b>outward</b>.'), li('C is now inside the new curve.', 'ecb-yes')]);
          cTone(a, true);
          paint(a, AX + ' ppf ppf2 ptb tgb ptc tgc side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'Scarcity forces choices, and every choice has an <b>opportunity cost</b>. Good decisions count what is given up, not just what is gained.', run: function (a) {
          side(a, p + 'side', 'Remember', [li('Scarcity → choice → opportunity cost.'), li('On the curve = efficient; inside = waste; outside = not yet.'), li('Growth moves the curve out.')]);
          cTone(a, true);
          paint(a, AX + ' ppf ppf2 ' + Q + ' side moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Supply, demand and equilibrium ======================= */
  /* Iced coffee in a small town (fictional): Qd = 700 − P, Qs = 2P − 200 (P in yen, Q in cups per day) */
  var qd = function (P) { return 700 - P; }, qs = function (P) { return 2 * P - 200; };
  var EQ_P = 300, EQ_Q = 400;
  if (qd(EQ_P) !== EQ_Q || qs(EQ_P) !== EQ_Q) throw new Error('supply-demand: equilibrium');
  var marketChart = function (p) {
    return chart(p, 'c', { x: 74, y: 54, w: 330, h: 280, xmax: 800, ymax: 600 }, {
      xt: [0, 200, 400, 600, 800], yt: [0, 100, 200, 300, 400, 500, 600], yf: function (v) { return '¥' + v; },
      xl: 'Cups per day', yl: 'Price per cup'
    });
  };
  (function () {
    var p = 'ecb-b-';
    var N = notes('supply-demand', [
      ['h1', '# Demand: what buyers want at each price'],
      ['d1', 'Price ↑ → quantity demanded ↓ (law of demand)'],
      ['b1', ''],
      ['h2', '# Supply: what sellers offer at each price'],
      ['s1', 'Price ↑ → quantity supplied ↑'],
      ['b2', ''],
      ['h3', '# Equilibrium'],
      ['e1', 'Where the two meet: ¥300, 400 cups a day'],
      ['b3', ''],
      ['h4', '# Out of balance'],
      ['o1', 'Price too high → surplus → price falls'],
      ['o2', 'Price too low → shortage → price rises'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Price is a signal that balances buyers and sellers']
    ]);
    var PR = [500, 400, 300, 200];
    var ch = marketChart(p), X = ch.X, Y = ch.Y;
    var html = svg(ch.wires + ch.line('dl', [[qd(550), 550], [qd(50), 50]], 'ecb-blue') + ch.line('sl', [[0, 100], [800, 500]], 'ecb-amber') +
        ch.guide('geq', EQ_Q, EQ_P)) +
      ch.html +
      PR.map(function (P, k) { return ch.dot('d' + k, qd(P), P, 'blue') + ch.dot('s' + k, qs(P), P, 'amber'); }).join('') +
      I(p + 'dlab', X(qd(60)) + 6, Y(60) - 22, 'D', { cls: 'ecb-lbl blue hidden' }) +
      I(p + 'slab', X(780) - 4, Y(490) - 26, 'S', { cls: 'ecb-lbl amber hidden' }) +
      ch.dot('eq', EQ_Q, EQ_P, 'green') + I(p + 'teq', X(EQ_Q) + 14, Y(EQ_P) + 8, '¥300 · 400 cups', { cls: 'ecb-tag green hidden' }) +
      I(p + 'pl', ch.b.x, 0, '', { w: 10, h: 2, cls: 'ecb-pline red hidden' }) +
      I(p + 'gap', 0, 0, '', { w: 10, h: 12, cls: 'ecb-gap red hidden' }) +
      I(p + 'tgap', 0, 0, '', { w: 168, cls: 'ecb-tag red hidden' }) +
      I(p + 'push', ch.b.x + 6, 0, '', { w: 30, cls: 'ecb-arrow red hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', 'Price moves until buyers and sellers agree');
    var paint = stage(p, html);
    var AX = ch.ax;
    /* paint a price line at P with the gap between demand and supply */
    var gapAt = function (a, P) {
      var d = qd(P), s = qs(P), lo = Math.min(d, s), hi = Math.max(d, s), y = Y(P);
      a.move(p + 'pl', ch.b.x, Math.round(y - 1)); a.css(p + 'pl', 'width', Math.round(X(hi) - ch.b.x) + 'px');
      a.move(p + 'gap', Math.round(X(lo)), Math.round(y - 6)); a.css(p + 'gap', 'width', Math.round(X(hi) - X(lo)) + 'px');
      a.move(p + 'tgap', Math.round((X(lo) + X(hi)) / 2 - 84), Math.round(P > EQ_P ? y - 40 : y + 12));
      a.text(p + 'tgap', s > d ? fmt('surplus: {0} cups', s - d) : fmt('shortage: {0} cups', d - s));
      a.move(p + 'push', ch.b.x + 6, Math.round(P > EQ_P ? y + 6 : y - 30));
      a.text(p + 'push', P > EQ_P ? '↓' : '↑');
    };
    var table = function (sup) {
      return '<table class="ecb-tbl"><tr><th>Price</th><th>Demand</th>' + (sup ? '<th>Supply</th>' : '') + '</tr>' +
        PR.map(function (P) { return '<tr><td>¥' + P + '</td><td>' + qd(P) + '</td>' + (sup ? '<td>' + qs(P) + '</td>' : '') + '</tr>'; }).join('') + '</table>';
    };
    var D4 = 'd0 d1 d2 d3', S4 = 's0 s1 s2 s3', LINES = 'dl sl dlab slab';
    S.push({
      level: 'core', id: 'supply-demand', title: 'Supply, Demand and Equilibrium', pillar: 'Markets', file: 'market.md',
      tag: 'Buyers want less as the price rises, sellers offer more; the price settles where they <b>meet</b>.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1'), say: '<b>Demand</b> lists how many cups buyers in town want at each price. At ¥500 they want 200; at ¥200 they want 500.', run: function (a) {
          side(a, p + 'side', 'Iced coffee · demand', [table(false), li('cups per day, all cafés in town')]);
          paint(a, AX + ' ' + D4 + ' side');
        }, wait: 3600 },
        { line: N.at('d1'), say: 'Joined up, the points make the <b>demand curve</b>. It slopes down: a higher price means <b>fewer</b> cups wanted.', run: function (a) {
          side(a, p + 'side', 'Law of demand', [li('Price ↑ → quantity demanded ↓.'), li('Some buyers switch to tea, make coffee at home, or skip it.')]);
          paint(a, AX + ' ' + D4 + ' dl dlab side');
        }, wait: 3600 },
        { line: N.at('h2', 's1'), say: '<b>Supply</b> slopes up: at a higher price, cafés open longer and sell <b>more</b> cups, because each cup earns more.', run: function (a) {
          side(a, p + 'side', 'Supply', [table(true), li('Price ↑ → quantity supplied ↑.')]);
          paint(a, AX + ' ' + D4 + ' ' + S4 + ' ' + LINES + ' side');
        }, wait: 3800 },
        { line: N.at('h3', 'e1'), say: 'The curves cross at <b>¥300 and 400 cups</b>: the <b>equilibrium</b>. Every buyer who wants a cup at ¥300 gets one.', run: function (a) {
          side(a, p + 'side', 'Equilibrium', [li(fmt('At ¥{0}: demand {1} = supply {2}.', EQ_P, qd(EQ_P), qs(EQ_P)), 'ecb-yes'), li('No queue, no unsold cups.'), li('Nobody has a reason to change the price.')]);
          paint(a, AX + ' ' + LINES + ' eq teq geq side');
        }, wait: 3800 },
        { line: N.at('h4', 'o1'), say: 'At <b>¥400</b>, buyers want 300 but cafés make 600: a <b>surplus</b> of 300 cups goes unsold.', run: function (a) {
          gapAt(a, 400);
          side(a, p + 'side', 'Price too high', [li(fmt('At ¥400: demand {0}, supply {1}.', qd(400), qs(400))), li(fmt('<b>Surplus</b> of {0} cups a day.', qs(400) - qd(400)), 'ecb-no')]);
          paint(a, AX + ' ' + LINES + ' pl gap tgap side');
        }, wait: 3800 },
        { line: N.at('o1'), say: 'To clear unsold cups, cafés cut the price. At ¥350 the surplus shrinks to 150, and the price keeps falling toward ¥300.', run: function (a) {
          gapAt(a, 350);
          side(a, p + 'side', 'Surplus → price falls', [li('Cafés offer discounts and make fewer cups.'), li(fmt('At ¥350: demand {0}, supply {1}.', qd(350), qs(350))), li(fmt('Gap: {0} cups and shrinking.', qs(350) - qd(350)))]);
          paint(a, AX + ' ' + LINES + ' pl gap tgap push side');
        }, wait: 3800 },
        { line: N.at('o2'), say: 'At <b>¥200</b>, buyers want 500 but cafés make only 200: a <b>shortage</b> of 300 cups and long queues.', run: function (a) {
          gapAt(a, 200);
          side(a, p + 'side', 'Price too low', [li(fmt('At ¥200: demand {0}, supply {1}.', qd(200), qs(200))), li(fmt('<b>Shortage</b> of {0} cups a day.', qd(200) - qs(200)), 'ecb-no')]);
          paint(a, AX + ' ' + LINES + ' pl gap tgap side');
        }, wait: 3800 },
        { line: N.at('o2'), say: 'With queues out the door, cafés can charge more and make more. At ¥250 the shortage is 150, and the price climbs toward ¥300.', run: function (a) {
          gapAt(a, 250);
          side(a, p + 'side', 'Shortage → price rises', [li('Sellers raise prices and make more cups.'), li(fmt('At ¥250: demand {0}, supply {1}.', qd(250), qs(250))), li(fmt('Gap: {0} cups and shrinking.', qd(250) - qs(250)))]);
          paint(a, AX + ' ' + LINES + ' pl gap tgap push side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'Surpluses push prices down and shortages push them up, until the market settles at <b>equilibrium</b>. Price is the signal.', run: function (a) {
          side(a, p + 'side', 'Remember', [li('Demand slopes down; supply slopes up.'), li('Surplus → price falls. Shortage → price rises.'), li('No one sets ¥300: the market finds it.')]);
          paint(a, AX + ' ' + LINES + ' eq teq geq side moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Shifts: when the curves move ======================= */
  (function () {
    var p = 'ecb-c-';
    var N = notes('demand-shifts', [
      ['h1', '# Movement along a curve'],
      ['m1', 'Only the good’s own price changed → slide along'],
      ['b1', ''],
      ['h2', '# Demand shifts when…'],
      ['d1', 'income, tastes, weather, prices of related goods,'],
      ['d2', 'number of buyers, expectations change'],
      ['d3', 'Heatwave: +150 cups at every price → ¥350, 500 cups'],
      ['b2', ''],
      ['h3', '# Supply shifts when…'],
      ['s1', 'costs, technology, number of sellers, weather change'],
      ['s2', 'Bean prices up: −150 cups → ¥350, 350 cups'],
      ['b3', ''],
      ['h4', '# Both at once'],
      ['x1', 'Price surely rises; quantity depends on sizes'],
      ['b4', ''],
      ['h5', '# Takeaway'],
      ['t1', 'Ask first: which curve moved, and which way?']
    ]);
    var qd2 = function (P) { return 850 - P; }, qs2 = function (P) { return 2 * P - 350; };
    var E0 = [400, 300], ED = [500, 350], ES = [350, 350], EB = [450, 400];
    if (qd2(ED[1]) !== ED[0] || qs(ED[1]) !== ED[0] || qd(ES[1]) !== ES[0] || qs2(ES[1]) !== ES[0] || qd2(EB[1]) !== EB[0] || qs2(EB[1]) !== EB[0]) throw new Error('demand-shifts: data');
    var ch = marketChart(p), X = ch.X, Y = ch.Y;
    var html = svg(ch.wires +
        ch.line('dl', [[qd(550), 550], [qd(50), 50]], 'ecb-blue') + ch.line('sl', [[0, 100], [800, 500]], 'ecb-amber') +
        ch.line('dl2', [[qd2(560), 560], [qd2(50), 50]], 'ecb-purple') + ch.line('sl2', [[0, 175], [700, 525]], 'ecb-red') +
        ch.line('dg2', [[qd2(560), 560], [qd2(50), 50]], 'ecb-purple ecb-ghost') + ch.line('sg2', [[0, 175], [700, 525]], 'ecb-red ecb-ghost') +
        wire(p + 'dshw', 'M ' + X(qd(450)) + ' ' + Y(450) + ' L ' + (X(qd2(450)) - 6) + ' ' + Y(450), { cls: 'ecb-purple ecb-thin' }) +
        wire(p + 'sshw', 'M ' + X(qs(450)) + ' ' + Y(450) + ' L ' + (X(qs2(450)) + 6) + ' ' + Y(450), { cls: 'ecb-red ecb-thin' }) +
        wire(p + 'mvw', 'M ' + (X(E0[0]) - 6) + ' ' + (Y(E0[1]) - 6) + ' L ' + (X(300) + 8) + ' ' + (Y(400) + 8), { cls: 'ecb-blue ecb-thin' }) +
        ch.guide('gdd', ED[0], ED[1]) + ch.guide('gds', ES[0], ES[1]) + ch.guide('gdb', EB[0], EB[1])) +
      ch.html +
      I(p + 'dlab', X(qd(60)) + 6, Y(60) - 22, 'D', { cls: 'ecb-lbl blue hidden' }) +
      I(p + 'slab', X(780) - 4, Y(490) - 26, 'S', { cls: 'ecb-lbl amber hidden' }) +
      I(p + 'dlab2', X(qd2(60)) - 10, Y(60) - 24, 'D2', { cls: 'ecb-lbl purple hidden' }) +
      I(p + 'slab2', X(690) - 14, Y(520) - 26, 'S2', { cls: 'ecb-lbl red hidden' }) +
      ch.dot('eq', E0[0], E0[1], 'green') + ch.dot('mv', 300, 400, 'blue') +
      I(p + 'tmv', X(300) - 124, Y(400) - 34, 'at ¥400: 300 cups', { cls: 'ecb-tag blue hidden' }) +
      ch.dot('eqd', ED[0], ED[1], 'purple') + I(p + 'tgd', X(ED[0]) + 14, Y(ED[1]) - 6, '¥350 · 500', { cls: 'ecb-tag purple hidden' }) +
      ch.dot('eqs', ES[0], ES[1], 'red') + I(p + 'tgs', X(ES[0]) - 104, Y(ES[1]) - 34, '¥350 · 350', { cls: 'ecb-tag red hidden' }) +
      ch.dot('eqb', EB[0], EB[1], 'purple') + I(p + 'tgb', X(EB[0]) + 14, Y(EB[1]) - 6, '¥400 · 450', { cls: 'ecb-tag purple hidden' }) +
      sideCard(p + 'side', 456, 24, 326) +
      moral(p + 'moral', 'Which curve moved, and which way? Then read the new crossing');
    var paint = stage(p, html);
    var AX = ch.ax, BASE = AX + ' dl sl dlab slab';
    var eqTone = function (a, faded) { tone(a, p + 'eq', faded ? 'gray' : 'green'); };
    S.push({
      level: 'core', id: 'demand-shifts', title: 'Shifts: When the Curves Move', pillar: 'Markets', file: 'shifts.md',
      tag: 'A price change slides <b>along</b> a curve; a change in anything else <b>shifts</b> the whole curve.',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'm1'), say: 'If only the price changes, buyers <b>move along</b> the same demand curve: at ¥400 they want 300 cups instead of 400.', run: function (a) {
          eqTone(a, false);
          side(a, p + 'side', 'Movement along', [li('Cause: the coffee’s <b>own price</b>.'), li('¥300 → ¥400: 400 → 300 cups.'), li('Same curve, new point.')]);
          paint(a, BASE + ' eq mv mvw tmv side');
        }, wait: 3600 },
        { line: N.at('h2', 'd1', 'd2'), say: 'Anything else that changes what buyers want <b>shifts</b> the whole curve: income, tastes, the weather, other prices, expectations.', run: function (a) {
          eqTone(a, false);
          side(a, p + 'side', 'Demand shifters', [li('<b>Income</b> up → more of most goods.'), li('<b>Substitute</b> (tea) dearer → more coffee.'), li('<b>Complement</b> (pastry) dearer → less coffee.'), li('<b>Tastes, weather, expectations</b>, more buyers.')]);
          paint(a, BASE + ' eq dg2 dshw side');
        }, wait: 4000 },
        { line: N.at('d3'), say: 'A <b>heatwave</b>: buyers want 150 more cups at every price. Demand shifts right; the new crossing is <b>¥350 and 500 cups</b>.', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', 'Demand shifts right', [li('D → D2: +150 cups at each price.'), li(fmt('Price ¥{0} → <b>¥{1}</b>', E0[1], ED[1]), 'ecb-hi'), li(fmt('Cups {0} → <b>{1}</b>', E0[0], ED[0]), 'ecb-hi')]);
          paint(a, BASE + ' eq dl2 dlab2 eqd tgd gdd side');
        }, wait: 3800 },
        { line: N.at('d3'), say: 'More demand pushes <b>both</b> price and quantity up. Less demand (a cold, rainy week) would push both down.', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', 'Reading the result', [li('Demand ↑ → price ↑ and quantity ↑.', 'ecb-yes'), li('Demand ↓ → price ↓ and quantity ↓.'), li('Sellers did not change: buyers did.')]);
          paint(a, BASE + ' eq dl2 dlab2 eqd tgd gdd side');
        }, wait: 3600 },
        { line: N.at('h3', 's1'), say: '<b>Supply</b> shifts when selling costs change: ingredients, wages, energy, new machines, the number of cafés.', run: function (a) {
          eqTone(a, false);
          side(a, p + 'side', 'Supply shifters', [li('<b>Input costs</b> up → supply shifts left.'), li('<b>Better technology</b> → shifts right.'), li('<b>More sellers</b> → shifts right.'), li('<b>Bad weather</b> for crops → left.')]);
          paint(a, BASE + ' eq sg2 sshw side');
        }, wait: 3800 },
        { line: N.at('s2'), say: 'Coffee beans get dearer: cafés offer 150 fewer cups at every price. Supply shifts left; the new crossing is <b>¥350 and 350 cups</b>.', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', 'Supply shifts left', [li('S → S2: −150 cups at each price.'), li(fmt('Price ¥{0} → <b>¥{1}</b>', E0[1], ES[1]), 'ecb-hi'), li(fmt('Cups {0} → <b>{1}</b>', E0[0], ES[0]), 'ecb-no')]);
          paint(a, BASE + ' eq sl2 slab2 eqs tgs gds side');
        }, wait: 3800 },
        { line: N.at('h4', 'x1'), say: 'Heatwave <b>and</b> dear beans together: the price jumps to <b>¥400</b>; quantity ends at 450, because here the demand shift is the bigger push.', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', 'Both shift', [li('Demand right + supply left.'), li(fmt('Price ¥{0} → <b>¥{1}</b>: up for sure.', E0[1], EB[1]), 'ecb-hi'), li(fmt('Cups {0} → {1}: depends on which shift is bigger.', E0[0], EB[0]))]);
          paint(a, AX + ' dl sl dlab slab dl2 sl2 dlab2 slab2 eq eqb tgb gdb side');
        }, wait: 4000 },
        { line: N.at('h2', 'h3'), say: 'Four simple cases cover most news stories. Find the curve that moved, then read the direction of price and quantity.', run: function (a) {
          eqTone(a, false);
          side(a, p + 'side', 'Four cases', ['<table class="ecb-tbl"><tr><th>Change</th><th>Price</th><th>Quantity</th></tr>' +
            '<tr><td>Demand ↑</td><td>↑</td><td>↑</td></tr><tr><td>Demand ↓</td><td>↓</td><td>↓</td></tr>' +
            '<tr><td>Supply ↑</td><td>↓</td><td>↑</td></tr><tr><td>Supply ↓</td><td>↑</td><td>↓</td></tr></table>']);
          paint(a, BASE + ' eq side');
        }, wait: 3800 },
        { line: N.at('h5', 't1'), say: 'A price change moves you <b>along</b> a curve; anything else <b>shifts</b> it. Ask which curve moved and which way.', run: function (a) {
          eqTone(a, true);
          side(a, p + 'side', 'Remember', [li('Own price → movement along.'), li('Other causes → the curve shifts.'), li('Then read the new crossing.')]);
          paint(a, BASE + ' dl2 sl2 dlab2 slab2 eq eqd eqs eqb side moral');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'scarcity-choice': {
      facts: [
        ['Scarcity', 'Resources are limited compared with what people want'],
        ['Opportunity cost', 'The value of the best alternative you give up'],
        ['PPF', 'The edge of all best output mixes with given resources and technology'],
        ['Efficient point', 'On the PPF: you cannot make more of one good without less of the other'],
        ['Economic growth', 'An outward shift of the PPF: more people, skills, capital or better technology'],
        ['Sunk cost', 'Money or time already spent that cannot be recovered; it should not drive the next choice']
      ],
      pitfalls: [
        'Counting only money: time and the next-best use of a resource are costs too.',
        'Letting sunk costs decide (“we already paid for it”) instead of comparing future options.',
        'Treating a point inside the curve as a trade-off: it is waste, so more of both is possible.'
      ],
      uses: [
        'A manager deciding which project gets the team for the next quarter.',
        'A student weighing a part-time job against study time before an exam.',
        'Governments choosing between spending on health, defence and schools from one budget.'
      ],
      interview: [
        { q: 'What is the opportunity cost of going to a two-year master’s course?', a: 'Not just the fees: also the salary and work experience you give up for two years. Compare that full cost with the expected gain.' },
        { q: 'Why is a PPF usually bowed outward?', a: 'Resources are not equally good at everything. Moving more of them to one good means using ones less suited to it, so each extra unit costs more of the other good.' }
      ]
    },
    'supply-demand': {
      facts: [
        ['Demand', 'How much buyers want at each price, other things equal'],
        ['Supply', 'How much sellers offer at each price, other things equal'],
        ['Equilibrium', 'The price where quantity demanded equals quantity supplied'],
        ['Surplus', 'Supply is greater than demand at the current price; pushes the price down'],
        ['Shortage', 'Demand is greater than supply at the current price; pushes the price up'],
        ['Price ceiling / floor', 'A legal maximum (can cause shortages) or minimum (can cause surpluses)']
      ],
      pitfalls: [
        'Mixing up “demand” (the whole curve) with “quantity demanded” (one point on it).',
        'Thinking someone sets the equilibrium price: it emerges from many buyers and sellers.',
        'Forgetting “other things equal”: the curves assume income, tastes and costs stay the same.'
      ],
      uses: [
        'Concert tickets resold above face value: a sign the official price was below equilibrium.',
        'Unsold seasonal stock marked down after the season: a surplus clearing.',
        'Rent caps in some cities: a price ceiling that can leave fewer flats to rent.'
      ],
      interview: [
        { q: 'A city caps taxi fares below the market price. What do you expect?', a: 'A shortage: more people want rides at the low fare than drivers offer. Expect longer waits and drivers working other areas or hours.' },
        { q: 'Why does a surplus not last long in a free market?', a: 'Sellers with unsold goods cut prices; lower prices raise the quantity demanded and cut the quantity supplied until the gap closes.' }
      ]
    },
    'demand-shifts': {
      facts: [
        ['Movement along', 'Caused only by a change in the good’s own price'],
        ['Shift of demand', 'Income, tastes, prices of related goods, expectations, number of buyers'],
        ['Shift of supply', 'Input costs, technology, number of sellers, taxes, weather'],
        ['Substitute', 'Used instead (tea for coffee): its price up → demand for the other up'],
        ['Complement', 'Used together (printer and ink): its price up → demand for the other down'],
        ['Normal / inferior good', 'Demand rises / falls when income rises']
      ],
      pitfalls: [
        'Saying “the price rose, so demand fell”: a price rise moves along the curve; demand itself did not shift.',
        'Shifting the wrong curve: a cost change moves supply, not demand.',
        'Predicting quantity when both curves shift: without sizes, only one direction is certain.'
      ],
      uses: [
        'Retailers stocking more cold drinks when a heatwave is forecast (demand shift).',
        'Food prices rising after a poor harvest (supply shift left).',
        'Prices of flat screens falling for years as production got cheaper (supply shift right).'
      ],
      interview: [
        { q: 'Electric car batteries get cheaper. What happens to the market for electric cars?', a: 'Supply shifts right (lower costs), so price tends to fall and quantity to rise.' },
        { q: 'Incomes rise and a new factory opens at the same time. What do you know about the price?', a: 'Demand shifts right and supply shifts right. Quantity surely rises; the price could go either way, depending on which shift is bigger.' }
      ]
    }
  });
})();
