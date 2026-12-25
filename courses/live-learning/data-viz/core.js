/* Data Visualization track: Foundations lessons (level 'core'): choosing the chart from the question,
 * why position beats angle and area, and honest axes.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (paint() shows exactly the listed items), so jumping lands on the
 * same picture as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tdataviz- (CSS: core.css, which also holds the chart pieces shared by all levels).
 * This file also defines window.TDV, small chart helpers reused by intermediate.js, advanced.js and realworld.js.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;

  /* ======================= shared helpers (window.TDV) ======================= */
  var T = window.TDV = window.TDV || {};
  T.TONES = 'gray blue green red amber purple tdataviz-or tdataviz-sky tdataviz-teal tdataviz-pink tdataviz-ver tdataviz-ok tdataviz-mute';
  T.range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  T.sum = function (xs) { return xs.reduce(function (t, v) { return t + v; }, 0); };
  T.comma = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  T.must = function (ok, what) { if (!ok) throw new Error('data-viz: data drifted (' + what + ')'); };
  T.lin = function (d0, d1, r0, r1) { return function (v) { return r0 + (v - d0) * (r1 - r0) / (d1 - d0); }; };
  T.pts = function (p) { return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' L'); };
  /* paint(a, 'id id ...'): show exactly these ids of the lesson, hide every other one */
  T.paint = function (all) {
    return function (a, shown) {
      var on = (shown || '').split(' ').filter(Boolean);
      var off = all.filter(function (id) { return on.indexOf(id) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
  };
  T.tone = function (a, ids, t) { a.rm(ids, T.TONES); if (t) a.add(ids, t); };
  var attrs = function (o) {
    var s = '';
    Object.keys(o).forEach(function (k) { if (o[k] !== undefined && o[k] !== null && o[k] !== '') s += ' ' + k + '="' + o[k] + '"'; });
    return s;
  };
  T.svg = function (w, h, inner) { return '<svg class="tdataviz-svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + inner + '</svg>'; };
  T.g = function (id, c, inner) { return '<g' + attrs({ id: id, 'class': c }) + '>' + inner + '</g>'; };
  T.rect = function (id, x, y, w, h, c, rx) { return '<rect' + attrs({ id: id, x: x, y: y, width: w, height: h, 'class': c, rx: rx }) + '/>'; };
  T.txt = function (id, x, y, s, c, anchor) { return '<text' + attrs({ id: id, x: x, y: y, 'class': c, 'text-anchor': anchor }) + '>' + s + '</text>'; };
  T.ln = function (id, x1, y1, x2, y2, c) { return '<line' + attrs({ id: id, x1: x1, y1: y1, x2: x2, y2: y2, 'class': c }) + '/>'; };
  T.path = function (id, d, c) { return '<path' + attrs({ id: id, d: d, 'class': c, pathLength: 1 }) + '/>'; };
  T.dot = function (id, x, y, r, c) { return '<circle' + attrs({ id: id, cx: x, cy: y, r: r, 'class': c }) + '/>'; };
  T.note = function (id, x, y, w) { return I(id, x, y, '<span id="' + id + 't">–</span>', { w: w, cls: 'tdataviz-note hidden' }); };
  T.say = function (a, id, t, html) { a.show(id); T.tone(a, id, t); a.text(id + 't', html); };
  T.moral = function (id, y, s) { return I(id, 0, y, '<span>' + s + '</span>', { w: 800, cls: 'moral hidden' }); };

  var S = [];

  /* ======================= 1. Start from the question ======================= */
  (function () {
    var P = 'tdataviz-c1-';
    var STORES = ['Shibuya', 'Ueno', 'Kichijoji', 'Ikebukuro', 'Nakano'];
    var CUPS = [420, 360, 310, 280, 190];                       /* cups per day, November */
    var WEEKS = [300, 320, 340, 330, 370, 390, 400, 420];      /* Shibuya, 8 weeks */
    var WAIT = [14, 38, 27, 12, 6, 3];                          /* orders per 2-minute wait bin */
    var HEAT = [[8, 10], [12, 14], [15, 20], [18, 26], [21, 31], [24, 38], [27, 44], [30, 52]];  /* °C, iced % */
    var MIX = [['Latte', 40], ['Drip', 25], ['Tea', 20], ['Other', 15]];
    var ALPHA = [3, 2, 4, 0, 1];                                /* stores in A–Z order (indexes into STORES) */
    T.must(T.sum(CUPS) === 1560 && T.sum(WAIT) === 100 && T.sum(MIX.map(function (m) { return m[1]; })) === 100 &&
      WEEKS[7] - WEEKS[0] === 120 && WAIT[1] + WAIT[2] === 65 &&
      ALPHA.join() === '3,2,4,0,1', 'chart-from-question');   /* Ikebukuro, Kichijoji, Nakano, Shibuya, Ueno */

    var QS = [
      ['blue', '<div class="tdataviz-qk">Compare</div>Which store sells the most?', 'Bar chart'],
      ['purple', '<div class="tdataviz-qk">Trend</div>Is Shibuya growing week by week?', 'Line chart'],
      ['amber', '<div class="tdataviz-qk">Distribution</div>How long do customers wait?', 'Histogram'],
      ['green', '<div class="tdataviz-qk">Relationship</div>Does hot weather sell iced drinks?', 'Scatter plot'],
      ['red', '<div class="tdataviz-qk">Part-to-whole</div>What is the drink mix?', '100% stacked bar']
    ];
    var qIds = QS.map(function (q, i) { return P + 'q' + i; });
    var aIds = QS.map(function (q, i) { return P + 'a' + i; });
    var G = ['cmp', 'trd', 'dst', 'rel', 'ptw', 'bad', 'tbl'].map(function (k) { return P + k; });
    var ALL = qIds.concat(G, [P + 'chart', P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var BASE = 280, yv = T.lin(0, 450, BASE, 40);

    var axisY = function (pre, ticks, f) {
      return ticks.map(function (v, k) {
        return T.ln('', 50, f(v), 470, f(v), 'tdataviz-gr') + T.txt('', 44, f(v) + 4, String(v), 'tdataviz-tx', 'end');
      }).join('');
    };
    /* compare: sorted horizontal bars */
    var cmp = T.txt('', 0, 16, 'Cups per day by store · November', 'tdataviz-tt') +
      CUPS.map(function (v, i) {
        var y = 44 + i * 48;
        return T.txt('', 96, y + 20, STORES[i], 'tdataviz-tl', 'end') +
          T.rect('', 104, y, (v / 420 * 300).toFixed(1), 30, 'tdataviz-bar tdataviz-gx blue', 3) +
          T.txt('', 104 + v / 420 * 300 + 6, y + 20, String(v), 'tdataviz-tv');
      }).join('');
    /* trend: line over 8 weeks */
    var wx = function (k) { return 70 + k * 56; };
    var trd = T.txt('', 0, 16, 'Shibuya · cups per day, last 8 weeks', 'tdataviz-tt') + axisY('t', [0, 150, 300, 450], yv) +
      WEEKS.map(function (v, k) { return T.txt('', wx(k), BASE + 18, 'W' + (k + 1), 'tdataviz-tx', 'middle'); }).join('') +
      T.path('', T.pts(WEEKS.map(function (v, k) { return [wx(k), yv(v)]; })), 'tdataviz-ln tdataviz-draw purple') +
      WEEKS.map(function (v, k) { return T.dot('', wx(k), yv(v), 4, 'tdataviz-dot tdataviz-pop purple'); }).join('') +
      T.txt('', wx(7), yv(420) - 12, '+' + (WEEKS[7] - WEEKS[0]) + ' cups', 'tdataviz-tc purple', 'end');
    /* distribution: histogram of wait times */
    var hy = T.lin(0, 40, BASE, 60);
    var dst = T.txt('', 0, 16, 'Wait time of 100 orders', 'tdataviz-tt') + axisY('d', [0, 20, 40], hy) +
      WAIT.map(function (c, i) {
        return T.rect('', 60 + i * 66, hy(c).toFixed(1), 65, (BASE - hy(c)).toFixed(1), 'tdataviz-bar tdataviz-gy amber') +
          T.txt('', 92 + i * 66, hy(c) - 6, String(c), 'tdataviz-tv', 'middle');
      }).join('') +
      T.range(7).map(function (k) { return T.txt('', 60 + k * 66, BASE + 18, String(2 * k), 'tdataviz-tx', 'middle'); }).join('') +
      T.txt('', 456, BASE + 36, 'wait (min)', 'tdataviz-tx', 'end');
    /* relationship: scatter */
    var sx = T.lin(5, 32, 60, 460), sy = T.lin(0, 60, BASE, 40);
    var rel = T.txt('', 0, 16, 'Daily high (°C) vs iced share of drinks', 'tdataviz-tt') +
      [0, 20, 40, 60].map(function (v) { return T.ln('', 50, sy(v), 470, sy(v), 'tdataviz-gr') + T.txt('', 44, sy(v) + 4, v + '%', 'tdataviz-tx', 'end'); }).join('') +
      [10, 15, 20, 25, 30].map(function (t) { return T.txt('', sx(t), BASE + 18, t + '°', 'tdataviz-tx', 'middle'); }).join('') +
      HEAT.map(function (p) { return T.dot('', sx(p[0]).toFixed(1), sy(p[1]).toFixed(1), 6, 'tdataviz-dot tdataviz-pop green'); }).join('') +
      T.txt('', 456, BASE + 36, 'one dot = one day', 'tdataviz-tx', 'end');
    /* part-to-whole: one 100% bar */
    var MT = ['blue', 'tdataviz-or', 'tdataviz-teal', 'tdataviz-mute'], acc = 0;
    var ptw = T.txt('', 0, 16, 'Drink mix · share of cups sold', 'tdataviz-tt') +
      MIX.map(function (m, i) {
        var x = 30 + acc * 4.3, w = m[1] * 4.3; acc += m[1];
        return T.rect('', x.toFixed(1), 110, (w - 2).toFixed(1), 60, 'tdataviz-bar tdataviz-gx ' + MT[i], 3) +
          T.txt('', (x + w / 2).toFixed(1), 146, m[1] + '%', 'tdataviz-tv', 'middle') +
          T.txt('', (x + w / 2).toFixed(1), 196, m[0], 'tdataviz-tl', 'middle');
      }).join('') +
      T.txt('', 30, 240, 'Works when there are few parts and the total matters.', 'tdataviz-ts');
    /* wrong chart: a line through categories */
    var bx = function (k) { return 80 + k * 92; };
    var bad = T.txt('', 0, 16, 'Cups per day by store (as a line)', 'tdataviz-tt') + axisY('b', [0, 150, 300, 450], yv) +
      ALPHA.map(function (i, k) { return T.txt('', bx(k), BASE + 18, STORES[i], 'tdataviz-tx', 'middle'); }).join('') +
      T.path('', T.pts(ALPHA.map(function (i, k) { return [bx(k), yv(CUPS[i])]; })), 'tdataviz-ln tdataviz-draw red') +
      ALPHA.map(function (i, k) { return T.dot('', bx(k), yv(CUPS[i]), 4, 'tdataviz-dot red'); }).join('') +
      T.txt('', 260, 60, 'A “trend” between stores?', 'tdataviz-bad', 'middle');
    var tbl = '<table class="tdataviz-c-tbl"><tr><th>Store</th><th class="r">Cups / day</th><th class="r">Share</th></tr>' +
      CUPS.map(function (v, i) { return '<tr><td>' + STORES[i] + '</td><td class="r">' + v + '</td><td class="r">' + (100 * v / 1560).toFixed(1) + '%</td></tr>'; }).join('') +
      '<tr><td><b>Total</b></td><td class="r"><b>1,560</b></td><td class="r">100%</td></tr></table>';

    var chart = function (k, aShown, hot) {
      return function (a) {
        var g = k < 0 ? '' : G[k];
        paint(a, qIds.join(' ') + ' ' + P + 'chart ' + g);
        a.rm(qIds, 'on dim');
        qIds.forEach(function (id, i) { if (hot !== undefined && i !== hot) a.add(id, 'dim'); });
        if (hot !== undefined) a.add(qIds[hot], 'on');
        aIds.forEach(function (id, i) { if (aShown.indexOf(i) >= 0) a.show(id); else a.hide(id); });
        T.tone(a, qIds[0], hot === 0 && k === 5 ? 'red' : 'blue');
      };
    };

    S.push({
      level: 'core', id: 'chart-from-question', title: 'Start From the Question', pillar: 'Choosing', file: 'pick_chart.py',
      tag: 'The <b>question</b> picks the chart, not the data: compare → bars, trend → line, distribution → histogram, relationship → scatter, part-to-whole → stacked bar.',
      code: [
        '# Hanami Coffee · pick the chart from the question',
        'CHART = {',
        '    "compare":       "bar",          # which store sells most?',
        '    "trend":         "line",         # is Shibuya growing?',
        '    "distribution":  "histogram",    # how long do people wait?',
        '    "relationship":  "scatter",      # does heat sell iced drinks?',
        '    "part_to_whole": "stacked bar",  # what is the drink mix?',
        '}',
        'def pick_chart(question_type):',
        '    return CHART.get(question_type, "table")  # no single question',
        '',
        'cups = {"Shibuya": 420, "Ueno": 360, "Kichijoji": 310,',
        '        "Ikebukuro": 280, "Nakano": 190}',
        'ranked = sorted(cups.items(), key=lambda kv: -kv[1])',
        'print(pick_chart("compare"), ranked[0])  # bar (\'Shibuya\', 420)'
      ].join('\n'),
      html:
        QS.map(function (q, i) {
          return I(qIds[i], 16, 26 + i * 60, q[1] + ' <span class="tdataviz-ans hidden" id="' + aIds[i] + '">' + q[2] + '</span>',
            { cls: 'tdataviz-q tdataviz-c-q ' + q[0] + ' hidden', style: 'height:auto;min-height:50px' });
        }).join('') +
        I(P + 'chart', 290, 22, '', { w: 494, h: 316, cls: 'tdataviz-panel hidden' }) +
        I(P + 'svgbox', 306, 34, T.svg(470, 300,
          T.g(G[0], 'hidden', cmp) + T.g(G[1], 'hidden', trd) + T.g(G[2], 'hidden', dst) + T.g(G[3], 'hidden', rel) +
          T.g(G[4], 'hidden', ptw) + T.g(G[5], 'hidden', bad)), { w: 470, h: 300 }) +
        I(G[6], 350, 60, tbl, { cls: 'hidden' }) +
        T.note(P + 'n', 16, 346, 768) +
        T.moral(P + 'moral', 398, 'Name the question first; the chart follows'),
      steps: [
        { line: [0, 1, 7], say: 'Before you draw anything, write the reader’s <b>question</b> in one sentence. Five kinds of question cover most business charts.', run: function (a) {
          paint(a, qIds.join(' ') + ' ' + P + 'chart');
          a.rm(qIds, 'on dim'); a.hide(aIds); T.tone(a, qIds[0], 'blue');
        }, wait: 3400 },
        { line: [2, 11, 12, 13], say: '<b>Compare</b> items: bars on a common baseline, <b>sorted</b> so the ranking reads top to bottom. Shibuya sells most.', run: chart(0, [0], 0), wait: 3400 },
        { line: [3], say: '<b>Trend</b> over time: time runs left to right and a <b>line</b> joins the points, because each week follows the one before.', run: chart(1, [0, 1], 1), wait: 3400 },
        { line: [4], say: '<b>Distribution</b>: how values spread. A <b>histogram</b> counts orders per wait bin: most wait 2–6 minutes (65 of 100), a few wait over 10.', run: chart(2, [0, 1, 2], 2), wait: 3800 },
        { line: [5], say: '<b>Relationship</b> between two measures: a <b>scatter plot</b>, one dot per day. Hotter days, more iced drinks.', run: chart(3, [0, 1, 2, 3], 3), wait: 3400 },
        { line: [6], say: '<b>Part-to-whole</b>: one <b>100% stacked bar</b> shows the mix. Latte is 40% of cups. Keep it to a handful of parts.', run: chart(4, [0, 1, 2, 3, 4], 4), wait: 3400 },
        { line: [2, 13], say: 'The wrong chart tells a false story: a <b>line</b> through stores in A–Z order suggests a trend between them. Stores have no order; use bars.', run: function (a) {
          chart(5, [0, 1, 2, 3, 4], 0)(a);
          T.say(a, P + 'n', 'red', 'Lines mean “one thing changing in order” (usually time). For separate categories, the slope between them means nothing.');
        }, wait: 3800 },
        { line: [8, 9], say: 'No single question, or the reader needs exact numbers? A small <b>table</b> beats a chart.', run: function (a) {
          chart(-1, [0, 1, 2, 3, 4])(a);
          a.show(G[6]);
        }, wait: 3400 },
        { line: [8, 9, 14], say: 'So: name the question first, then pick the chart. The same coffee data gave five different charts for five questions.', run: function (a) {
          chart(-1, [0, 1, 2, 3, 4])(a);
          a.show(G[6] + ' ' + P + 'moral');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Position beats angle and area ======================= */
  (function () {
    var P = 'tdataviz-c2-';
    var NAMES = ['Karaage', 'Salmon', 'Curry', 'Tofu', 'Soba'];
    var SHARE = [23, 21, 20, 19, 17];                 /* % of bento revenue, Kumo Bento (fictional) */
    var MIXED = [2, 0, 4, 1, 3];                       /* unsorted order shown first */
    var ANG = SHARE.map(function (v) { return v * 3.6; });
    var RAD = SHARE.map(function (v) { return Math.sqrt(v); });
    T.must(T.sum(SHARE) === 100 && ANG.map(function (v) { return v.toFixed(1); }).join() === '82.8,75.6,72.0,68.4,61.2' &&
      (RAD[0] / RAD[4]).toFixed(2) === '1.16' && (SHARE[0] / SHARE[4]).toFixed(2) === '1.35', 'position-beats-angle');
    var TN = ['blue', 'tdataviz-or', 'tdataviz-teal', 'tdataviz-pink', 'tdataviz-sky'];

    /* pie, centre (120,130) r 95 */
    var cx = 120, cy = 128, R = 92, a0 = -90;
    var pie = SHARE.map(function (v, i) {
      var s = a0 * Math.PI / 180, e = (a0 + ANG[i]) * Math.PI / 180;
      var mid = (s + e) / 2; a0 += ANG[i];
      var d = 'M' + cx + ' ' + cy + ' L' + (cx + R * Math.cos(s)).toFixed(1) + ' ' + (cy + R * Math.sin(s)).toFixed(1) +
        ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R * Math.cos(e)).toFixed(1) + ' ' + (cy + R * Math.sin(e)).toFixed(1) + ' Z';
      return '<path class="tdataviz-bar ' + TN[i] + '" d="' + d + '" stroke="var(--card)" stroke-width="2"/>' +
        T.txt(P + 'pl' + i, (cx + (R + 16) * Math.cos(mid)).toFixed(1), (cy + (R + 16) * Math.sin(mid) + 4).toFixed(1), '?', 'tdataviz-tv', 'middle');
    }).join('');
    /* bubbles: area ∝ share */
    var bub = SHARE.map(function (v, i) {
      var r = RAD[i] * 9.5;
      var x = [60, 150, 60, 150, 105][i], y = [62, 62, 160, 160, 228][i];
      return T.dot('', x, y, r.toFixed(1), 'tdataviz-dot tdataviz-pop ' + TN[i]) + T.txt(P + 'bl' + i, x, y + 4, '?', 'tdataviz-tv', 'middle');
    }).join('');
    /* bars: rows positioned by transform so they can be sorted */
    var bars = SHARE.map(function (v, i) {
      return T.g(P + 'r' + i, '',
        T.txt('', 62, 19, NAMES[i], 'tdataviz-tl', 'end') +
        T.rect('', 68, 4, (v * 7).toFixed(1), 22, 'tdataviz-bar tdataviz-gx ' + TN[i], 3) +
        T.txt(P + 'bv' + i, 74 + v * 7, 20, v + '%', 'tdataviz-tv'));
    }).join('');
    var rowY = function (k) { return 'translate(0px,' + (24 + k * 42) + 'px)'; };
    var order = function (a, list) { list.forEach(function (i, k) { a.css(P + 'r' + i, 'transform', rowY(k)); }); };

    var ALL = [P + 'pie', P + 'bub', P + 'bar', P + 'pl', P + 'bl', P + 'barl', P + 'lad', P + 'two', P + 'n', P + 'moral'].concat(
      SHARE.map(function (v, i) { return P + 'bv' + i; }));
    var paint = T.paint(ALL);
    var pieQ = function (a, label) { SHARE.forEach(function (v, i) { a.text(P + 'pl' + i, label ? NAMES[i].charAt(0) : '?'); }); };

    S.push({
      level: 'core', id: 'position-beats-angle', title: 'Position Beats Angle and Area', pillar: 'Perception', file: 'perception.py',
      tag: 'Eyes judge <b>position on a common scale</b> far better than angles or areas. Put the numbers people must compare on aligned bars.',
      code: [
        '# Kumo Bento · share of revenue by bento (%)',
        'share = {"Karaage": 23, "Salmon": 21, "Curry": 20, "Tofu": 19, "Soba": 17}',
        'assert sum(share.values()) == 100',
        'angle = {k: round(v * 3.6, 1) for k, v in share.items()}  # pie',
        'print(angle)   # 82.8 75.6 72.0 68.4 61.2 degrees: hard to rank',
        'import math',
        'radius = {k: math.sqrt(v) for k, v in share.items()}  # area ∝ value',
        'print(round(radius["Karaage"] / radius["Soba"], 2))  # 1.16',
        'print(round(share["Karaage"] / share["Soba"], 2))    # 1.35',
        'ranked = sorted(share, key=share.get, reverse=True)',
        'print(ranked)  # bars on one baseline: easy to rank',
        '# accuracy, best to worst (Cleveland & McGill, 1984)',
        'LADDER = ["position, common scale", "position, non-aligned scales",',
        '          "length, direction, angle", "area",',
        '          "volume, curvature", "shading, colour saturation"]'
      ].join('\n'),
      html:
        I(P + 'pl', 20, 14, 'Pie · angle', { w: 240, cls: 'tdataviz-c-pl hidden' }) +
        I(P + 'bl', 280, 14, 'Bubbles · area', { w: 210, cls: 'tdataviz-c-pl hidden' }) +
        I(P + 'barl', 510, 14, 'Bars · position', { w: 270, cls: 'tdataviz-c-pl hidden' }) +
        I(P + 'pie', 20, 40, T.svg(240, 250, pie), { w: 240, h: 250, cls: 'hidden' }) +
        I(P + 'bub', 280, 40, T.svg(210, 270, bub), { w: 210, h: 270, cls: 'hidden' }) +
        I(P + 'bar', 510, 40, T.svg(270, 250, T.ln('', 68, 14, 68, 236, 'tdataviz-ax') + bars), { w: 270, h: 250, cls: 'hidden' }) +
        I(P + 'lad', 20, 40, '<div class="hd">Accuracy of visual channels</div><ol>' +
          '<li class="on">Position on a common scale</li><li>Position on non-aligned scales</li><li>Length, direction, angle</li>' +
          '<li>Area</li><li>Volume, curvature</li><li>Shading, colour saturation</li></ol>', { w: 470, cls: 'card blue tdataviz-list hidden' }) +
        I(P + 'two', 30, 210, T.svg(120, 120,
          '<path class="tdataviz-bar blue" d="M60 60 L60 6 A54 54 0 1 1 9.6 79.5 Z" stroke="var(--card)" stroke-width="2"/>' +
          '<path class="tdataviz-bar tdataviz-mute" d="M60 60 L9.6 79.5 A54 54 0 0 1 60 6 Z" stroke="var(--card)" stroke-width="2"/>' +
          T.txt('', 76, 72, '70%', 'tdataviz-tv', 'middle') + T.txt('', 34, 50, '30%', 'tdataviz-tv', 'middle')), { w: 120, h: 120, cls: 'hidden' }) +
        T.note(P + 'n', 20, 340, 760) +
        T.moral(P + 'moral', 398, 'Encode what people compare as position on one scale'),
      steps: [
        { line: [0, 1, 2], say: 'Five bentos share the revenue. Which slice is biggest? Which is fourth? Try to <b>rank them</b> from the pie.', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl'); pieQ(a, false);
        }, wait: 3600 },
        { line: [3, 4], say: 'Hard: the angles are 82.8°, 75.6°, 72.0°, 68.4° and 61.2°. Our eyes judge <b>angle</b> poorly, so small gaps disappear.', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'n'); pieQ(a, false);
          T.say(a, P + 'n', 'amber', 'Neighbouring slices differ by only 1–2 points. Most people cannot rank Curry, Tofu and Salmon from the pie alone.');
        }, wait: 3800 },
        { line: [5, 6, 7, 8], say: '<b>Area</b> is even worse. Karaage is 35% bigger than Soba, but its bubble’s radius is only 16% bigger, so the gap looks smaller than it is.', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'bub ' + P + 'bl ' + P + 'n'); pieQ(a, false);
          T.say(a, P + 'n', 'amber', 'Value ratio 23 ÷ 17 = <b>1.35</b>, radius ratio √23 ÷ √17 = <b>1.16</b>. People also judge circle sizes by diameter, not area.');
        }, wait: 4000 },
        { line: [9], say: 'Now the same numbers as <b>bars on one baseline</b>. Even unsorted, you can see which is longest: you compare end points on a common scale.', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'bub ' + P + 'bl ' + P + 'bar ' + P + 'barl'); pieQ(a, false); order(a, MIXED);
        }, wait: 3600 },
        { line: [9, 10], say: '<b>Sort</b> the bars and the ranking reads itself: Karaage, Salmon, Curry, Tofu, Soba.', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'bub ' + P + 'bl ' + P + 'bar ' + P + 'barl'); pieQ(a, false); order(a, [0, 1, 2, 3, 4]);
        }, wait: 3200 },
        { line: [10], say: 'Add the values at the bar ends. A 2-point gap (23% vs 21%) is now visible <b>and</b> readable.', run: function (a) {
          paint(a, P + 'pie ' + P + 'pl ' + P + 'bub ' + P + 'bl ' + P + 'bar ' + P + 'barl ' + SHARE.map(function (v, i) { return P + 'bv' + i; }).join(' '));
          pieQ(a, false); order(a, [0, 1, 2, 3, 4]);
        }, wait: 3200 },
        { line: [11, 12, 13, 14], say: 'This matches classic experiments (Cleveland & McGill, 1984): <b>position on a common scale</b> is judged most accurately; area and colour shade least.', run: function (a) {
          paint(a, P + 'lad ' + P + 'bar ' + P + 'barl ' + SHARE.map(function (v, i) { return P + 'bv' + i; }).join(' '));
          order(a, [0, 1, 2, 3, 4]);
        }, wait: 4000 },
        { line: [11], say: 'Is a pie ever fine? Yes, for <b>two or three parts</b> with a clear winner, when “part of a whole” is the whole message.', run: function (a) {
          paint(a, P + 'lad ' + P + 'two ' + P + 'bar ' + P + 'barl ' + SHARE.map(function (v, i) { return P + 'bv' + i; }).join(' '));
          order(a, [0, 1, 2, 3, 4]); a.move(P + 'two', 30, 216);
          T.say(a, P + 'n', 'green', 'A 70 / 30 split reads fine as a pie. Five similar slices do not.'); a.move(P + 'n', 170, 270); a.css(P + 'n', 'width', '320px');
        }, wait: 3600 },
        { line: [9, 10], say: 'Rule: whatever the reader must compare goes on <b>aligned positions</b>, sorted, with labels.', run: function (a) {
          paint(a, P + 'lad ' + P + 'bar ' + P + 'barl ' + P + 'moral ' + SHARE.map(function (v, i) { return P + 'bv' + i; }).join(' '));
          order(a, [0, 1, 2, 3, 4]);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Honest axes ======================= */
  (function () {
    var P = 'tdataviz-c3-';
    var SALES = [102, 108];                            /* ¥ million, Osaka vs Nagoya, November */
    var px = function (v, lo, hi) { return (v - lo) / (hi - lo) * 200; };
    var CUT = SALES.map(function (v) { return px(v, 100, 110); });
    var HON = SALES.map(function (v) { return px(v, 0, 120); });
    var SHOWN = CUT[1] / CUT[0] - 1, REAL = SALES[1] / SALES[0] - 1, LIE = SHOWN / REAL;
    var MON = [96, 98, 97, 100, 101, 103, 102, 104, 106, 105, 107, 108];   /* Nagoya, 12 months */
    T.must(CUT.join() === '40,160' && HON.map(Math.round).join() === '170,180' && SHOWN === 3 &&
      (100 * REAL).toFixed(1) === '5.9' && LIE.toFixed(1) === '51.0' && MON[11] === SALES[1], 'honest-axes');
    var NM = ['Osaka', 'Nagoya'];
    var BASE = 250, BX = [90, 190];

    /* bar chart; heights set per step through CSS (y, height) */
    var tickTxt = function (k) { return P + 'tk' + k; };
    var barSvg = T.txt('', 0, 16, 'Monthly sales (¥ million)', 'tdataviz-tt') +
      T.range(3).map(function (k) { return T.ln(P + 'tg' + k, 40, BASE - k * 100, 300, BASE - k * 100, 'tdataviz-gr') + T.txt(tickTxt(k), 34, BASE - k * 100 + 4, '', 'tdataviz-tx', 'end'); }).join('') +
      T.ln('', 40, BASE, 300, BASE, 'tdataviz-ax') +
      SALES.map(function (v, i) {
        return T.rect(P + 'b' + i, BX[i], BASE - 40, 70, 40, 'tdataviz-bar ' + (i ? 'tdataviz-or' : 'blue'), 2) +
          T.txt(P + 'v' + i, BX[i] + 35, BASE - 48, String(v), 'tdataviz-tv', 'middle') +
          T.txt('', BX[i] + 35, BASE + 18, NM[i], 'tdataviz-tl', 'middle');
      }).join('') +
      T.txt(P + 'zero', 44, BASE - 210, 'axis starts at 100!', 'tdataviz-bad');
    var setBars = function (a, lo, hi) {
      SALES.forEach(function (v, i) {
        var h = px(v, lo, hi);
        a.css(P + 'b' + i, 'y', (BASE - h) + 'px'); a.css(P + 'b' + i, 'height', h + 'px');
        a.css(P + 'v' + i, 'transform', 'translate(0px,' + (40 - h) + 'px)');
      });
      [0, 1, 2].forEach(function (k) { a.text(tickTxt(k), String(Math.round(lo + (hi - lo) * k / 2))); });
    };
    /* line chart (zoomed axis is fine) */
    var lx = function (k) { return 44 + k * 21; }, ly = T.lin(95, 110, 200, 40);
    var lineSvg = T.txt('', 0, 16, 'Nagoya · last 12 months', 'tdataviz-tt') +
      [95, 100, 105, 110].map(function (v) { return T.ln('', 36, ly(v), 290, ly(v), 'tdataviz-gr') + T.txt('', 30, ly(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
      T.path(P + 'lp', T.pts(MON.map(function (v, k) { return [lx(k), ly(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-or') +
      T.txt('', 36, 226, 'y-axis: 95–110, labelled', 'tdataviz-ts');
    /* aspect ratio: same line, flat vs tall */
    var shape = function (w, h) {
      var f = T.lin(95, 110, h, 0);
      return T.pts(MON.map(function (v, k) { return [k * w / 11, f(v)]; }));
    };
    var aspSvg = T.g('', '', '<g transform="translate(10,30)">' + T.rect('', -6, -6, 232, 42, 'tdataviz-frame') + T.path('', shape(220, 30), 'tdataviz-ln tdataviz-or') + '</g>' +
      T.txt('', 10, 98, 'flat: “barely moving”', 'tdataviz-ts')) +
      '<g transform="translate(60,120)">' + T.rect('', -6, -6, 92, 132, 'tdataviz-frame') + T.path('', shape(80, 120), 'tdataviz-ln tdataviz-or') + '</g>' +
      T.txt('', 170, 200, 'tall: “soaring”', 'tdataviz-ts');
    /* dual axis */
    var VIS = [30, 29, 31, 30, 32, 31, 33, 32, 33, 34, 33, 34];   /* visitors (thousand) */
    var dy = T.lin(95, 110, 200, 40);
    var dual = function (lo, hi) { var f = T.lin(lo, hi, 200, 40); return T.pts(VIS.map(function (v, k) { return [lx(k), f(v)]; })); };
    var dualSvg = T.txt('', 0, 16, 'Sales vs visitors · two y-axes', 'tdataviz-tt') +
      T.ln('', 36, 40, 36, 200, 'tdataviz-ax') + T.ln('', 290, 40, 290, 200, 'tdataviz-ax') +
      T.txt('', 30, 44, '110', 'tdataviz-tx', 'end') + T.txt('', 30, 204, '95', 'tdataviz-tx', 'end') +
      T.txt(P + 'dhi', 296, 44, '', 'tdataviz-tx') + T.txt(P + 'dlo', 296, 204, '', 'tdataviz-tx') +
      T.path('', T.pts(MON.map(function (v, k) { return [lx(k), dy(v)]; })), 'tdataviz-ln tdataviz-or') +
      T.path(P + 'dp', dual(20, 40), 'tdataviz-ln tdataviz-teal') +
      T.txt('', 40, 226, 'sales (left) · visitors (right)', 'tdataviz-ts');
    var setDual = function (a, lo, hi) {
      a.text(P + 'dhi', String(hi)); a.text(P + 'dlo', String(lo));
      a.css(P + 'dp', 'd', 'path("' + dual(lo, hi) + '")');
    };

    var ALL = [P + 'bars', P + 'zero', P + 'line', P + 'asp', P + 'dual', P + 'n', P + 'gap', P + 'moral'];
    var paint = T.paint(ALL);

    S.push({
      level: 'core', id: 'honest-axes', title: 'Honest Axes', pillar: 'Honesty', file: 'axes.py',
      tag: 'A bar’s <b>length</b> is the value, so bars start at <b>zero</b>. Lines may zoom in, but every axis is labelled and no scale is chosen to impress.',
      code: [
        '# Osaka vs Nagoya · monthly sales (¥ million)',
        'sales = {"Osaka": 102, "Nagoya": 108}',
        'def bar_height(v, axis_min, axis_max, px=200):',
        '    return (v - axis_min) / (axis_max - axis_min) * px',
        'cut = {k: bar_height(v, 100, 110) for k, v in sales.items()}',
        'print(cut)  # Osaka 40 px, Nagoya 160 px: looks 4x bigger',
        'shown = cut["Nagoya"] / cut["Osaka"] - 1     # 3.0 (300%)',
        'real = sales["Nagoya"] / sales["Osaka"] - 1  # 0.059 (5.9%)',
        'print(round(shown / real, 1))                # lie factor 51.0',
        'honest = {k: bar_height(v, 0, 120) for k, v in sales.items()}',
        'print(honest)  # Osaka 170 px, Nagoya 180 px',
        'gap = sales["Nagoya"] - sales["Osaka"]',
        'print(f"+¥{gap}M (+{real:.1%})")             # +¥6M (+5.9%)',
        '# lines may zoom: position, not length, carries the value',
        '# two y-axes: the designer picks where lines cross'
      ].join('\n'),
      html:
        I(P + 'bars', 20, 20, T.svg(330, 280, barSvg), { w: 330, h: 280, cls: 'hidden' }) +
        I(P + 'gap', 380, 40, '<div class="hd">Show the gap itself</div><div class="field"><i>Nagoya − Osaka</i><b>+¥6M</b></div>' +
          '<div class="field"><i>relative</i><b>+5.9%</b></div>', { w: 250, cls: 'card green hidden' }) +
        I(P + 'line', 400, 20, T.svg(340, 240, lineSvg), { w: 340, h: 240, cls: 'hidden' }) +
        I(P + 'asp', 400, 20, T.svg(340, 270, aspSvg), { w: 340, h: 270, cls: 'hidden' }) +
        I(P + 'dual', 400, 20, T.svg(340, 240, dualSvg), { w: 340, h: 240, cls: 'hidden' }) +
        T.note(P + 'n', 20, 320, 760) +
        T.moral(P + 'moral', 398, 'Bars from zero, axes labelled, scales chosen to inform'),
      steps: [
        { line: [0, 1], say: 'A slide compares two branches. Nagoya’s bar is <b>four times</b> Osaka’s. Is Nagoya crushing it?', run: function (a) {
          paint(a, P + 'bars'); setBars(a, 100, 110);
        }, wait: 3400 },
        { line: [2, 3, 4, 5], say: 'Read the axis: it starts at <b>100</b>, not 0. The bars show only the part above 100: 40 px vs 160 px.', run: function (a) {
          paint(a, P + 'bars ' + P + 'zero'); setBars(a, 100, 110); a.flash(P + 'zero');
        }, wait: 3400 },
        { line: [6, 7, 8], say: 'The picture shows a 300% difference; the data has 5.9%. That ratio is the <b>lie factor</b>: 51. An honest chart is close to 1.', run: function (a) {
          paint(a, P + 'bars ' + P + 'zero ' + P + 'n'); setBars(a, 100, 110);
          T.say(a, P + 'n', 'red', 'Lie factor = effect shown ÷ effect in data = 3.0 ÷ 0.059 = <b>' + LIE.toFixed(1) + '</b>. The term comes from Edward Tufte’s work on graphical integrity.');
        }, wait: 4000 },
        { line: [9, 10], say: 'Fix: start the bars at <b>zero</b>. Now 170 px vs 180 px, and the picture matches the data: close.', run: function (a) {
          paint(a, P + 'bars'); setBars(a, 0, 120);
        }, wait: 3400 },
        { line: [11, 12], say: 'If the <b>gap</b> is the message, show the gap itself: +¥6M, +5.9%. Do not stretch the bars to fake it.', run: function (a) {
          paint(a, P + 'bars ' + P + 'gap'); setBars(a, 0, 120);
        }, wait: 3400 },
        { line: [13], say: 'Lines are different: <b>position</b>, not length, carries the value, so a zoomed axis (95–110) is fine if it is clearly labelled.', run: function (a) {
          paint(a, P + 'bars ' + P + 'line'); setBars(a, 0, 120);
        }, wait: 3600 },
        { line: [13], say: 'The <b>shape</b> of the frame changes the story too: the same 12 months look flat when wide, dramatic when tall. Aim for slopes near 45°.', run: function (a) {
          paint(a, P + 'bars ' + P + 'asp'); setBars(a, 0, 120);
        }, wait: 3800 },
        { line: [14], say: 'Two y-axes are the sneakiest trick: by choosing each scale, the designer decides <b>where the lines cross</b>. Same data, a different story.', run: function (a) {
          paint(a, P + 'bars ' + P + 'dual ' + P + 'n'); setBars(a, 0, 120); setDual(a, 26, 36);
          T.say(a, P + 'n', 'amber', 'Right axis 26–36 → visitors sit on top of sales. Change it and they cross or split apart. Prefer two panels, or index both to 100.');
        }, wait: 4200 },
        { line: [9, 10, 13], say: 'Bars from zero, every axis labelled, scales chosen to <b>inform</b>, not to impress.', run: function (a) {
          paint(a, P + 'bars ' + P + 'line ' + P + 'moral'); setBars(a, 0, 120);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'chart-from-question': {
      facts: [
        ['Compare', 'Bars (or dots) on a common baseline, sorted; horizontal bars when labels are long'],
        ['Trend', 'Time on the x-axis, a line for continuous series; columns for a few discrete periods'],
        ['Distribution', 'Histogram, box plot or dot strip: shows centre, spread, skew and outliers'],
        ['Relationship', 'Scatter plot, one dot per case; add a trend line only if it helps the question'],
        ['Part-to-whole', 'A 100% stacked bar or a simple pie for 2–3 parts; a sorted bar chart when parts must be compared']
      ],
      pitfalls: [
        'Starting from the chart gallery (“let’s use a donut”) instead of the question.',
        'Drawing a line through categories that have no order, such as stores or products.',
        'Putting several questions in one chart: split them into two simple charts instead.'
      ],
      uses: [
        'A one-sentence question at the top of every analysis request before anyone opens a tool.',
        'Weekly business reviews: the same question type always gets the same chart type, so readers learn it once.',
        'Choosing between a table and a chart: tables for exact look-ups, charts for patterns.'
      ],
      interview: [
        { q: 'A manager asks for “a chart of sales”. What do you do first?', a: 'Ask what decision it supports and turn that into one question: compare stores, see the trend, see the mix. The question type picks the chart.' },
        { q: 'When would you show a table instead of a chart?', a: 'When readers need exact values to look up, or there are only a few numbers and no pattern to see.' }
      ]
    },
    'position-beats-angle': {
      facts: [
        ['Visual channel', 'A way to encode a number: position, length, angle, area, colour shade and so on'],
        ['Common scale', 'Marks measured from the same baseline, so end points can be compared directly'],
        ['Cleveland & McGill (1984)', 'Experiments that ranked how accurately people decode each channel; position came first'],
        ['Area judgement', 'People tend to underestimate area differences, so bubbles shrink real gaps'],
        ['Sorting', 'Ordering bars by value turns a lookup task into a glance']
      ],
      pitfalls: [
        'Pies or donuts with many similar slices: the ranking is invisible.',
        '3D effects: perspective makes front slices or bars look bigger than they are.',
        'Bubble sizes by radius instead of area: a value twice as big then looks four times as big.'
      ],
      uses: [
        'Replacing a market-share pie in a board deck with sorted, labelled bars.',
        'Dot plots for survey results: one dot per answer on a shared scale.',
        'Keeping a small pie only for a clear two-part split, like “62% of revenue from repeat customers”.'
      ],
      interview: [
        { q: 'Why are bar charts usually better than pie charts?', a: 'Bars put values on a common baseline, and people judge position and length much more accurately than angles or areas.' },
        { q: 'If you must use bubbles, how do you size them?', a: 'Make the area proportional to the value (radius ∝ √value) and add labels, because area is judged poorly anyway.' }
      ]
    },
    'honest-axes': {
      facts: [
        ['Zero baseline', 'Bars and areas encode value as length or area, so the axis must start at 0'],
        ['Lie factor', 'Effect shown in the graphic ÷ effect in the data; near 1 is honest (from Edward Tufte)'],
        ['Zoomed axis', 'Allowed for lines and dots, where position carries the value; label it clearly'],
        ['Aspect ratio', 'Width ÷ height of the plot; it changes how steep slopes look. Banking to about 45° is a common guide'],
        ['Dual axis', 'Two y-scales on one plot; the designer controls where lines cross, so prefer two panels or an index']
      ],
      pitfalls: [
        'A bar chart whose axis starts at 100: small differences look huge.',
        'Unlabelled axes or missing units, so the reader cannot check the scale.',
        'Comparing two charts with different y-scales side by side without saying so.'
      ],
      uses: [
        'Reviewing slides before a board meeting: check every bar chart starts at zero.',
        'Showing a small change honestly: plot the change itself (+¥6M), or a line with a labelled zoomed axis.',
        'Indexing two series to 100 at the start month instead of using two y-axes.'
      ],
      interview: [
        { q: 'Is it ever OK not to start at zero?', a: 'Yes for line charts and dot plots, where position carries the value, as long as the axis is labelled. Never for bars or areas.' },
        { q: 'What would you use instead of a dual-axis chart?', a: 'Two aligned panels with their own labelled axes, or both series indexed to 100 at a common start.' }
      ]
    }
  });
})();
