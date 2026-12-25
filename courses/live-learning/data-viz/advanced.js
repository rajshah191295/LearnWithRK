/* Data Visualization track: Advanced lessons (level 'adv'): showing distributions instead of averages,
 * normalising before comparing (rates, indexes, log scales), and showing uncertainty.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every step paints its full end state (a draw(a, state) helper sets every item), so jumping lands on the
 * same picture as playback. Numbers on stage come from the fixed data below; a check throws if they drift.
 * Every class and id starts with tdataviz- (CSS: advanced.css; shared chart pieces in core.css).
 * Uses window.TDV, the chart helpers defined in core.js.
 * All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, T = window.TDV;
  var S = [];

  /* quantile like Python's statistics.quantiles(method='exclusive') */
  var quant = function (xs, p) {
    var s = xs.slice().sort(function (a, b) { return a - b; }), m = (s.length + 1) * p;
    var j = Math.floor(m), d = m - j;
    if (j < 1) return s[0];
    if (j >= s.length) return s[s.length - 1];
    return s[j - 1] + d * (s[j] - s[j - 1]);
  };

  /* ======================= 1. Averages hide the shape ======================= */
  (function () {
    var P = 'tdataviz-a1-';
    var SEN = [4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 8, 8];
    var FUK = [1, 1, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 6, 7, 9, 14, 19, 23];   /* minutes waited, 20 callers each */
    var DS = [SEN, FUK], NM = ['Sendai', 'Fukuoka'];
    var mean = function (xs) { return T.sum(xs) / xs.length; };
    var Q = DS.map(function (d) { return [quant(d, 0.25), quant(d, 0.5), quant(d, 0.75)]; });
    var P90 = DS.map(function (d) { return quant(d, 0.9); });
    var LONG = DS.map(function (d) { return d.filter(function (v) { return v > 10; }).length / d.length; });
    var FEN = Q.map(function (q) { return q[2] + 1.5 * (q[2] - q[0]); });
    var OUT = DS.map(function (d, i) { return d.filter(function (v) { return v > FEN[i]; }); });
    var BIN2 = T.range(12).map(function (b) { return FUK.filter(function (v) { return v >= 2 * b && v < 2 * b + 2; }).length; });
    var BIN10 = T.range(3).map(function (b) { return FUK.filter(function (v) { return v >= 10 * b && v < 10 * b + 10; }).length; });
    T.must(mean(SEN) === 6 && mean(FUK) === 6 && Q[0].join() === '5,6,7' && Q[1].join() === '2.25,4,6.75' &&
      P90[1].toFixed(1) === '18.5' && P90[0].toFixed(1) === '7.9' && LONG[1] === 0.15 && LONG[0] === 0 &&
      OUT[1].join() === '14,19,23' && OUT[0].length === 0 && T.sum(BIN2) === 20 && BIN2[1] === 7 && BIN10.join() === '17,2,1', 'averages-hide-shape');

    var X = T.lin(0, 25, 80, 460), ROW = [110, 230];
    var axis = function (y) {
      return T.ln('', 80, y + 10, 460, y + 10, 'tdataviz-ax') +
        [0, 5, 10, 15, 20, 25].map(function (v) { return T.txt('', X(v), y + 26, String(v), 'tdataviz-tx', 'middle'); }).join('');
    };
    var avg = T.txt('', 0, 36, 'Average minutes on hold', 'tdataviz-ts') +
      DS.map(function (d, i) {
        var y = 70 + i * 60;
        return T.txt('', 92, y + 20, NM[i], 'tdataviz-tl', 'end') +
          T.rect('', 100, y, mean(d) * 50, 30, 'tdataviz-bar tdataviz-gx ' + (i ? 'tdataviz-or' : 'tdataviz-ok'), 3) +
          T.txt('', 106 + mean(d) * 50, y + 20, mean(d).toFixed(1) + ' min', 'tdataviz-tv');
      }).join('');
    var strip = DS.map(function (d, i) {
      var seen = {};
      return T.txt('', 0, ROW[i] - 66, NM[i], 'tdataviz-tl') + axis(ROW[i]) +
        d.map(function (v) {
          var k = seen[v] = (seen[v] || 0) + 1;
          return T.dot('', X(v).toFixed(1), ROW[i] - (k - 1) * 9, 4, 'tdataviz-dot tdataviz-pop ' + (i ? 'tdataviz-or' : 'tdataviz-ok'));
        }).join('');
    }).join('');
    var marks = DS.map(function (d, i) {
      return T.ln('', X(mean(d)), ROW[i] - 60, X(mean(d)), ROW[i] + 10, 'tdataviz-dash') +
        T.txt('', X(mean(d)) + 4, ROW[i] - 52, 'Mean ' + mean(d), 'tdataviz-ts') +
        T.ln('', X(Q[i][1]), ROW[i] - 44, X(Q[i][1]), ROW[i] + 10, 'tdataviz-dash tdataviz-teal') +
        T.txt('', X(Q[i][1]) - 4, ROW[i] - 36, 'Median ' + Q[i][1], 'tdataviz-tc tdataviz-teal', 'end');
    }).join('');
    var box = DS.map(function (d, i) {
      var y = ROW[i] + 44, q = Q[i], lo = Math.min.apply(null, d), hi = Math.max.apply(null, d.filter(function (v) { return v <= FEN[i]; }));
      return T.ln('', X(lo), y, X(q[0]), y, 'tdataviz-ax') + T.ln('', X(q[2]), y, X(hi), y, 'tdataviz-ax') +
        T.ln('', X(lo), y - 6, X(lo), y + 6, 'tdataviz-ax') + T.ln('', X(hi), y - 6, X(hi), y + 6, 'tdataviz-ax') +
        T.rect('', X(q[0]).toFixed(1), y - 9, (X(q[2]) - X(q[0])).toFixed(1), 18, 'tdataviz-box ' + (i ? 'tdataviz-or' : 'tdataviz-ok'), 3) +
        T.ln('', X(q[1]), y - 9, X(q[1]), y + 9, 'tdataviz-ln tdataviz-thin tdataviz-teal') +
        OUT[i].map(function (v) { return T.dot('', X(v), y, 4, 'tdataviz-dot tdataviz-red'); }).join('');
    }).join('');
    var tail = T.rect('', X(10), 30, X(25) - X(10), 270, 'tdataviz-a-tail') + T.txt('', X(17.5), 46, 'over 10 min', 'tdataviz-tc tdataviz-red', 'middle');
    var HY = T.lin(0, 8, 270, 70);
    var hist = function (bins, w) {
      return [0, 2, 4, 6, 8].map(function (v) { return T.ln('', 70, HY(v), 470, HY(v), 'tdataviz-gr') + T.txt('', 64, HY(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
        bins.map(function (c, b) {
          var hy = c > 8 ? 8 : c;
          return T.rect('', (X(b * w) + 1).toFixed(1), HY(hy).toFixed(1), (X(w) - X(0) - 2).toFixed(1), (270 - HY(hy)).toFixed(1), 'tdataviz-bar tdataviz-gy tdataviz-or') +
            (c ? T.txt('', X(b * w + w / 2), HY(hy) - 6, String(c), 'tdataviz-tv', 'middle') : '');
        }).join('') +
        [0, 5, 10, 15, 20, 25].map(function (v) { return T.txt('', X(v), 288, String(v), 'tdataviz-tx', 'middle'); }).join('');
    };
    var h2 = T.txt('', 0, 36, 'Fukuoka · callers per 2-minute bin', 'tdataviz-ts') + hist(BIN2, 2);
    var h10 = T.txt('', 0, 36, 'Fukuoka · callers per 10-minute bin', 'tdataviz-ts') + hist(BIN10, 10) +
      T.txt('', 330, 100, '17 (bar cut at 8)', 'tdataviz-ts');

    var rows = [
      ['Mean', '6.0', '6.0'], ['Median', Q[0][1].toFixed(1), Q[1][1].toFixed(1)], ['Middle half (IQR)', '5–7', '2.25–6.75'],
      ['p90 (9 in 10 wait less)', P90[0].toFixed(1), P90[1].toFixed(1)], ['Over 10 min', '0%', (100 * LONG[1]) + '%']
    ];
    var rid = rows.map(function (r, i) { return P + 'r' + i; });
    var tbl = '<div class="hd">Minutes on hold</div><table class="tdataviz-a-tbl"><tr><th></th><th>Sendai</th><th>Fukuoka</th></tr>' +
      rows.map(function (r, i) { return '<tr id="' + rid[i] + '"><td>' + r[0] + '</td><td class="r">' + r[1] + '</td><td class="r">' + r[2] + '</td></tr>'; }).join('') + '</table>';

    var G = ['avg', 'strip', 'marks', 'box', 'tail', 'h2', 'h10'].map(function (k) { return P + k; });
    var ALL = G.concat([P + 'card', P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var draw = function (a, gs, nrows, note, moral) {
      paint(a, gs.split(' ').map(function (k) { return P + k; }).join(' ') + (nrows ? ' ' + P + 'card' : '') + (note ? ' ' + P + 'n' : '') + (moral ? ' ' + P + 'moral' : ''));
      rid.forEach(function (id, i) { if (i < nrows) a.show(id); else a.hide(id); });
      if (note) T.say(a, P + 'n', note[0], note[1]);
      a.text(P + 'title', gs.indexOf('h') === 0 ? 'Fukuoka’s waits are skewed' : 'Two call centres, 20 callers each');
    };

    S.push({
      level: 'adv', id: 'averages-hide-shape', title: 'Averages Hide the Shape', pillar: 'Distributions', file: 'waits.py',
      tag: 'Two groups can share an average and still be very different. Show the <b>distribution</b>, and report the median and a tail number with the mean.',
      code: [
        '# Kumo Telecom · minutes on hold, 20 callers per centre',
        'import statistics as st',
        'sendai  = [4,4,5,5,5,5,6,6,6,6,6,6,6,6,7,7,7,7,8,8]',
        'fukuoka = [1,1,2,2,2,3,3,3,3,4,4,4,5,5,6,7,9,14,19,23]',
        'print(st.mean(sendai), st.mean(fukuoka))      # 6 6: "the same"',
        'print(st.median(sendai), st.median(fukuoka))  # 6.0 4.0',
        'ax.hist(fukuoka, bins=range(0, 26, 2))        # 2-minute bins',
        'q = st.quantiles(fukuoka, n=4)                # [2.25, 4.0, 6.75]',
        'iqr = q[2] - q[0]                             # 4.5',
        'outliers = [v for v in fukuoka if v > q[2] + 1.5 * iqr]  # [14, 19, 23]',
        'p90 = st.quantiles(fukuoka, n=10)[-1]         # 18.5',
        'share_long = sum(v > 10 for v in fukuoka) / len(fukuoka)  # 0.15'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(480, 310, T.txt(P + 'title', 0, 16, 'Two call centres, 20 callers each', 'tdataviz-tt') +
          T.g(G[4], 'hidden', tail) + T.g(G[0], 'hidden', avg) + T.g(G[1], 'hidden', strip) + T.g(G[2], 'hidden', marks) + T.g(G[3], 'hidden', box) +
          T.g(G[5], 'hidden', h2) + T.g(G[6], 'hidden', h10)), { w: 480, h: 310 }) +
        I(P + 'card', 516, 16, tbl, { w: 268, cls: 'card gray hidden' }) +
        T.note(P + 'n', 16, 340, 768) +
        T.moral(P + 'moral', 398, 'Show the spread; report the median and the tail'),
      steps: [
        { line: [0, 4], say: 'Two call centres, both with an <b>average</b> wait of 6.0 minutes. On a KPI slide they look identical.', run: function (a) {
          draw(a, 'avg', 1);
        }, wait: 3400 },
        { line: [2, 3], say: 'Now plot <b>every caller</b> as a dot. Sendai is tight around 6. Fukuoka is spread out: most wait a few minutes, a few wait a very long time.', run: function (a) {
          draw(a, 'strip', 1);
        }, wait: 3800 },
        { line: [5], say: 'In Fukuoka the <b>median</b> (the middle caller) waits 4 minutes. A few very long waits pull the mean up to 6.', run: function (a) {
          draw(a, 'strip marks', 2);
        }, wait: 3600 },
        { line: [6], say: 'A <b>histogram</b> counts callers per bin. Fukuoka’s shape is skewed: a big hump at 2–4 minutes and a long tail to the right.', run: function (a) {
          draw(a, 'h2', 2);
        }, wait: 3600 },
        { line: [6], say: 'Careful with <b>bin width</b>. With 10-minute bins the hump and the gap disappear into one tall bar. Try a few widths before you choose.', run: function (a) {
          draw(a, 'h10', 2, ['amber', 'Too wide hides the shape; too narrow turns noise into spikes. Pick a width that matches how people think about the number (here: 2 minutes).']);
        }, wait: 4000 },
        { line: [7, 8, 9], say: 'A <b>box plot</b> summarises each group: the box is the middle half (IQR), the line is the median, and dots past 1.5 × IQR are outliers.', run: function (a) {
          draw(a, 'strip box', 3);
        }, wait: 4000 },
        { line: [10, 11], say: 'Name the <b>tail</b>: 15% of Fukuoka callers wait over 10 minutes, and 9 in 10 wait less than 18.5. Sendai has nobody over 10.', run: function (a) {
          draw(a, 'tail strip box', 5);
        }, wait: 4000 },
        { line: [4, 5, 10, 11], say: 'So report more than the mean: the <b>median</b> for the typical case and a <b>p90</b> or a share over a limit for the bad cases.', run: function (a) {
          draw(a, 'tail strip box', 5, ['green', 'Customers remember the long waits. A service target like “90% answered within 10 minutes” catches what the average hides.']);
        }, wait: 3800 },
        { line: [2, 3, 6], say: 'Same average, different experience. Show the distribution, and report the middle and the tail.', run: function (a) {
          draw(a, 'tail strip box', 5, null, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Normalise before you compare ======================= */
  (function () {
    var P = 'tdataviz-a2-';
    var CITY = ['Tokyo', 'Osaka', 'Nagoya', 'Fukuoka', 'Sapporo'];
    var RIDES = [480000, 210000, 120000, 90000, 40000];
    var INC = [192, 105, 72, 27, 36];
    var RATE = INC.map(function (v, i) { return v / RIDES[i] * 10000; });
    var BYINC = [0, 1, 2, 3, 4].sort(function (x, y) { return INC[y] - INC[x]; });
    var BYRATE = [0, 1, 2, 3, 4].sort(function (x, y) { return RATE[y] - RATE[x]; });
    var TOK = [400, 410, 425, 440, 460, 480], FUK = [50, 56, 63, 72, 80, 90];   /* rides, thousand, Jan–Jun */
    var IDX = function (s) { return s.map(function (v) { return v / s[0] * 100; }); };
    var USERS = T.range(10).map(function (q) { return 1000 * Math.pow(2, q); });
    T.must(RATE.map(function (r) { return r.toFixed(1); }).join() === '4.0,5.0,6.0,3.0,9.0' && BYINC.join() === '0,1,2,4,3' &&
      BYRATE.join() === '4,2,1,0,3' && IDX(TOK)[5] === 120 && IDX(FUK)[5] === 180 && USERS[9] === 512000, 'normalise-before-compare');

    var row = function (k) { return 'translate(0px,' + (50 + k * 46) + 'px)'; };
    var bars = CITY.map(function (c, i) {
      return '<g id="' + P + 'g' + i + '" style="transform:' + row(BYINC.indexOf(i)) + '">' +
        T.txt('', 92, 20, c, 'tdataviz-tl', 'end') +
        T.rect(P + 'b' + i, 100, 4, INC[i] * 1.4, 24, 'tdataviz-bar tdataviz-ok', 3) +
        T.txt(P + 'v' + i, 106 + INC[i] * 1.4, 21, String(INC[i]), 'tdataviz-tv') +
        T.txt(P + 'w' + i, 556, 21, T.comma(RIDES[i]) + ' rides', 'tdataviz-tx', 'end') +
        '</g>';
    }).join('');
    var setBars = function (a, rate) {
      var order = rate ? BYRATE : BYINC;
      CITY.forEach(function (c, i) {
        var w = rate ? RATE[i] * 24 : INC[i] * 1.4;
        a.css(P + 'g' + i, 'transform', row(order.indexOf(i)));
        a.css(P + 'b' + i, 'width', w + 'px');
        a.css(P + 'v' + i, 'transform', 'translate(' + (w - INC[i] * 1.4) + 'px,0px)');
        a.text(P + 'v' + i, rate ? RATE[i].toFixed(1) : String(INC[i]));
        T.tone(a, P + 'b' + i, rate && i === 4 ? 'tdataviz-ver' : !rate && i === 0 ? 'tdataviz-ver' : 'tdataviz-ok');
      });
    };
    var lx = function (k) { return 70 + k * 76; };
    var ya = T.lin(0, 500, 270, 50), yi = T.lin(80, 200, 270, 50);
    var lineChart = function (yf, ticks, fmt, tok, fuk, sub) {
      return T.txt('', 0, 36, sub, 'tdataviz-ts') +
        ticks.map(function (v) { return T.ln('', 60, yf(v), 460, yf(v), 'tdataviz-gr') + T.txt('', 54, yf(v) + 4, fmt(v), 'tdataviz-tx', 'end'); }).join('') +
        ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(function (m, k) { return T.txt('', lx(k), 290, m, 'tdataviz-tx', 'middle'); }).join('') +
        T.path('', T.pts(tok.map(function (v, k) { return [lx(k), yf(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-ok') +
        T.path('', T.pts(fuk.map(function (v, k) { return [lx(k), yf(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-or') +
        T.txt('', lx(5) + 8, yf(tok[5]) + 4, 'Tokyo ' + fmt(tok[5]), 'tdataviz-tc tdataviz-ok') +
        T.txt('', lx(5) + 8, yf(fuk[5]) + 4, 'Fukuoka ' + fmt(fuk[5]), 'tdataviz-tc tdataviz-or');
    };
    var abs = lineChart(ya, [0, 100, 200, 300, 400, 500], function (v) { return String(v); }, TOK, FUK, 'Rides per month, thousand');
    var idx = lineChart(yi, [80, 100, 120, 140, 160, 180, 200], function (v) { return String(Math.round(v)); }, IDX(TOK), IDX(FUK), 'Rides indexed: January = 100') +
      T.ln('', 60, yi(100), 460, yi(100), 'tdataviz-gr tdataviz-heavy');
    var qx = function (q) { return 70 + q * 42; };
    var yl = T.lin(0, 600000, 270, 50), yg = function (v) { return 270 - (Math.log10(v) - 3) / 3 * 220; };
    var QL = T.range(10).map(function (q) { return q % 2 ? '' : 'Q' + (q % 4 + 1) + "'" + (24 + Math.floor(q / 4)); });
    var growth = function (yf, ticks, sub) {
      return T.txt('', 0, 36, sub, 'tdataviz-ts') +
        ticks.map(function (t) { return T.ln('', 60, yf(t[0]), 470, yf(t[0]), 'tdataviz-gr') + T.txt('', 54, yf(t[0]) + 4, t[1], 'tdataviz-tx', 'end'); }).join('') +
        QL.map(function (l, q) { return l ? T.txt('', qx(q), 290, l, 'tdataviz-tx', 'middle') : ''; }).join('') +
        T.path('', T.pts(USERS.map(function (v, q) { return [qx(q), yf(v)]; })), 'tdataviz-ln tdataviz-draw tdataviz-teal') +
        USERS.map(function (v, q) { return T.dot('', qx(q), yf(v).toFixed(1), 3.5, 'tdataviz-dot tdataviz-teal'); }).join('');
    };
    var lin = growth(yl, [[0, '0'], [200000, '200k'], [400000, '400k'], [600000, '600k']], 'App users · linear scale');
    var lg = growth(yg, [[1000, '1k'], [10000, '10k'], [100000, '100k'], [1000000, '1M']], 'App users · log scale (each line ×10)');

    var G = ['bars', 'abs', 'idx', 'lin', 'log'].map(function (k) { return P + k; });
    var ws = CITY.map(function (c, i) { return P + 'w' + i; });
    var ALL = G.concat([P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var TITLE = { bars: 'Scooter incidents by city · 2025', abs: 'Which city is growing faster?', idx: 'Which city is growing faster?', lin: 'Users doubling every quarter', log: 'Users doubling every quarter' };
    var draw = function (a, g, o) {
      o = o || {};
      paint(a, P + g + (o.note ? ' ' + P + 'n' : '') + (o.moral ? ' ' + P + 'moral' : ''));
      setBars(a, !!o.rate);
      if (o.rides) a.show(ws); else a.hide(ws);
      a.text(P + 'title', TITLE[g]);
      a.text(P + 'sub', g !== 'bars' ? '' : o.rate ? 'Incidents per 10,000 rides' : 'Number of incidents');
      if (o.note) T.say(a, P + 'n', o.note[0], o.note[1]);
    };

    S.push({
      level: 'adv', id: 'normalise-before-compare', title: 'Normalise Before You Compare', pillar: 'Scales', file: 'normalise.py',
      tag: 'Raw totals mostly measure <b>size</b>. Compare rates per unit, index growth to a common start, and use a log scale when values multiply.',
      code: [
        '# Hop Scooters · incidents and rides by city (2025)',
        'rides = {"Tokyo": 480_000, "Osaka": 210_000, "Nagoya": 120_000,',
        '         "Fukuoka": 90_000, "Sapporo": 40_000}',
        'incidents = {"Tokyo": 192, "Osaka": 105, "Nagoya": 72, "Fukuoka": 27, "Sapporo": 36}',
        'rate = {c: incidents[c] / rides[c] * 10_000 for c in rides}',
        'print(max(rate, key=rate.get), rate["Sapporo"])   # Sapporo 9.0',
        'tokyo   = [400, 410, 425, 440, 460, 480]   # rides, thousand',
        'fukuoka = [50, 56, 63, 72, 80, 90]',
        'index = lambda s: [round(v / s[0] * 100) for v in s]',
        'print(index(tokyo)[-1], index(fukuoka)[-1])  # 120 180',
        'users = [1_000 * 2**q for q in range(10)]  # doubles each quarter',
        'ax.set_yscale("log")                       # equal steps = equal ratios'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(560, 310, T.txt(P + 'title', 0, 16, 'Scooter incidents by city · 2025', 'tdataviz-tt') + T.txt(P + 'sub', 0, 36, 'Number of incidents', 'tdataviz-ts') +
          T.g(G[0], 'hidden', bars) + T.g(G[1], 'hidden', abs) + T.g(G[2], 'hidden', idx) + T.g(G[3], 'hidden', lin) + T.g(G[4], 'hidden', lg)), { w: 560, h: 310 }) +
        I(P + 'card', 596, 26, '<div class="hd">Normalise by</div><ul><li><b>Rate</b>: ÷ rides, users, people</li><li><b>Index</b>: ÷ the first value × 100</li>' +
          '<li><b>Share</b>: ÷ the total</li><li><b>Log scale</b>: when values multiply</li></ul>', { w: 188, cls: 'card blue tdataviz-list' }) +
        T.note(P + 'n', 16, 340, 768) +
        T.moral(P + 'moral', 398, 'Divide by the right base before you compare'),
      steps: [
        { line: [0, 3], say: 'Incidents by city: Tokyo has by far the most. Is Tokyo the most dangerous place to ride?', run: function (a) {
          draw(a, 'bars');
        }, wait: 3400 },
        { line: [1, 2], say: 'Look at the <b>denominator</b>: Tokyo also has 12 times as many rides as Sapporo. Big cities have more of everything.', run: function (a) {
          draw(a, 'bars', { rides: true });
        }, wait: 3600 },
        { line: [4, 5], say: 'Divide: incidents <b>per 10,000 rides</b>. The ranking flips. Sapporo has the highest rate (9.0), Tokyo is fourth (4.0).', run: function (a) {
          draw(a, 'bars', { rate: true, rides: true });
        }, wait: 3800 },
        { line: [4], say: 'Small bases are <b>noisy</b>: Sapporo’s rate rests on 36 incidents. Show the counts next to the rate, and watch it over several months before acting.', run: function (a) {
          draw(a, 'bars', { rate: true, rides: true, note: ['amber', 'A rate is only as steady as its count. With a few dozen events, one bad week can move it a lot.'] });
        }, wait: 4000 },
        { line: [6, 7], say: 'Growth has the same trap. On one axis Tokyo’s line rises and Fukuoka’s looks <b>flat</b>, because its numbers are small.', run: function (a) {
          draw(a, 'abs');
        }, wait: 3600 },
        { line: [8, 9], say: '<b>Index</b> both to 100 in January. Now growth is comparable: Fukuoka grew 80%, Tokyo 20%.', run: function (a) {
          draw(a, 'idx');
        }, wait: 3600 },
        { line: [10], say: 'When values <b>multiply</b>, a linear axis hides the early story: users double every quarter, but the first five quarters hug the floor.', run: function (a) {
          draw(a, 'lin');
        }, wait: 3600 },
        { line: [11], say: 'On a <b>log scale</b> each gridline is 10 times the one below, so steady doubling becomes a straight line, and any slow-down would show as a bend.', run: function (a) {
          draw(a, 'log', { note: ['blue', 'Label log axes clearly (1k, 10k, 100k). Many readers assume a linear scale, and a log scale makes big gaps look small.'] });
        }, wait: 4200 },
        { line: [4, 8, 11], say: 'Before you compare, ask: what is the right base? Rates for size, an index for growth, a log scale for multiplication.', run: function (a) {
          draw(a, 'bars', { rate: true, rides: true, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Show uncertainty ======================= */
  (function () {
    var P = 'tdataviz-a3-';
    var NM = ['Ebisu', 'Meguro', 'Ginza', 'Shinjuku'];
    var K = [18, 51, 328, 234], N = [20, 60, 400, 300];       /* satisfied replies / all replies */
    var Z = 1.96;
    var PR = K.map(function (k, i) { return k / N[i]; });
    var NORM = PR.map(function (p, i) { var m = Z * Math.sqrt(p * (1 - p) / N[i]); return [p - m, p + m]; });
    var WIL = PR.map(function (p, i) {
      var n = N[i], d = 1 + Z * Z / n, c = (p + Z * Z / (2 * n)) / d, h = Z * Math.sqrt(p * (1 - p) / n + Z * Z / (4 * n * n)) / d;
      return [c - h, c + h];
    });
    var pct = function (v) { return (100 * v).toFixed(1); };
    T.must(PR.map(function (p) { return Math.round(100 * p); }).join() === '90,85,82,78' &&
      pct(NORM[0][0]) === '76.9' && pct(NORM[0][1]) === '103.1' && pct(WIL[0][0]) === '69.9' && pct(WIL[0][1]) === '97.2' &&
      pct(NORM[2][1] - PR[2]) === '3.8' && pct(NORM[1][1] - PR[1]) === '9.0', 'show-uncertainty');

    var ROW = [70, 130, 190, 250];
    var XB = T.lin(0, 100, 120, 460), XD = T.lin(60, 100, 120, 460);
    var bars = NM.map(function (n, i) {
      return T.rect('', 120, ROW[i] - 12, (XB(100 * PR[i]) - 120).toFixed(1), 24, 'tdataviz-bar tdataviz-gx ' + (i ? 'tdataviz-ok' : 'tdataviz-or'), 3) +
        T.txt('', XB(100 * PR[i]) + 6, ROW[i] + 4, Math.round(100 * PR[i]) + '%', 'tdataviz-tv');
    }).join('') + [0, 50, 100].map(function (v) { return T.txt('', XB(v), 290, v + '%', 'tdataviz-tx', 'middle'); }).join('');
    var names = NM.map(function (n, i) {
      return T.txt('', 108, ROW[i] + 1, n, 'tdataviz-tl', 'end') + T.txt(P + 'n' + i, 108, ROW[i] + 15, 'n = ' + N[i], 'tdataviz-tx', 'end');
    }).join('');
    var dots = [60, 70, 80, 90, 100].map(function (v) { return T.ln('', XD(v), 46, XD(v), 274, 'tdataviz-gr') + T.txt('', XD(v), 290, v + '%', 'tdataviz-tx', 'middle'); }).join('') +
      NM.map(function (n, i) {
        return T.rect(P + 'ci' + i, XD(100 * NORM[i][0]).toFixed(1), ROW[i] - 2, (XD(100 * NORM[i][1]) - XD(100 * NORM[i][0])).toFixed(1), 4, 'tdataviz-bar tdataviz-a-ci ' + (i ? 'tdataviz-ok' : 'tdataviz-or'), 2) +
          T.dot('', XD(100 * PR[i]).toFixed(1), ROW[i], 6, 'tdataviz-dot ' + (i ? 'tdataviz-ok' : 'tdataviz-or'));
      }).join('') +
      T.g(P + 'band', 'hidden', T.rect('', XD(100 * NORM[0][0]).toFixed(1), 40, (XD(100 * Math.min(NORM[0][1], 1)) - XD(100 * NORM[0][0])).toFixed(1), 240, 'tdataviz-a-band')) +
      T.g(P + 'over', 'hidden', T.rect('', XD(100), ROW[0] - 10, XD(100 * NORM[0][1]) - XD(100), 20, 'tdataviz-a-over') +
        T.txt('', XD(100), ROW[0] - 16, 'quick formula: up to 103.1%', 'tdataviz-bad', 'end'));
    var setCI = function (a, show, wilson) {
      NM.forEach(function (n, i) {
        var r = wilson ? WIL[i] : NORM[i];
        a.css(P + 'ci' + i, 'x', XD(100 * r[0]).toFixed(1) + 'px');
        a.css(P + 'ci' + i, 'width', (show ? XD(100 * r[1]) - XD(100 * r[0]) : 0).toFixed(1) + 'px');
      });
    };
    /* forecast: 8 months of history + 4 months ahead (illustrative bands) */
    var HIST = [120, 124, 123, 128, 131, 130, 135, 138], FC = [141, 144, 147, 150], B80 = [4, 6, 8, 10], B95 = [6, 9, 12, 15];
    var fx = function (k) { return 50 + k * 36; }, fy = T.lin(100, 170, 280, 50);
    var band = function (w) {
      var up = FC.map(function (v, k) { return [fx(8 + k), fy(v + w[k])]; }), dn = FC.map(function (v, k) { return [fx(8 + k), fy(v - w[k])]; }).reverse();
      return T.pts([[fx(7), fy(HIST[7])]].concat(up, dn, [[fx(7), fy(HIST[7])]])) + ' Z';
    };
    var fc = [100, 120, 140, 160].map(function (v) { return T.ln('', 40, fy(v), 470, fy(v), 'tdataviz-gr') + T.txt('', 34, fy(v) + 4, String(v), 'tdataviz-tx', 'end'); }).join('') +
      T.g(P + 'b95', 'hidden', '<path class="tdataviz-a-fan" d="' + band(B95) + '"/>' + T.txt('', fx(11) + 6, fy(FC[3] + B95[3]) + 4, '95%', 'tdataviz-tx')) +
      T.g(P + 'b80', 'hidden', '<path class="tdataviz-a-fan tdataviz-a-fan2" d="' + band(B80) + '"/>' + T.txt('', fx(11) + 6, fy(FC[3] + B80[3]) + 4, '80%', 'tdataviz-tx')) +
      T.path('', T.pts(HIST.map(function (v, k) { return [fx(k), fy(v)]; })), 'tdataviz-ln tdataviz-ok') +
      '<path class="tdataviz-dash tdataviz-ok" d="' + T.pts([[fx(7), fy(HIST[7])]].concat(FC.map(function (v, k) { return [fx(8 + k), fy(v)]; }))) + '"/>' +
      T.ln('', fx(7), 50, fx(7), 280, 'tdataviz-gr tdataviz-heavy') + T.txt('', fx(7) - 4, 62, 'actual', 'tdataviz-tx', 'end') + T.txt('', fx(7) + 4, 62, 'forecast', 'tdataviz-tx') +
      T.txt(P + 'one', fx(11), fy(FC[3]) - 10, '150', 'tdataviz-tc tdataviz-ok', 'middle');

    var G = ['bars', 'dots', 'fc'].map(function (k) { return P + k; });
    var nids = NM.map(function (n, i) { return P + 'n' + i; });
    var ALL = G.concat([P + 'names', P + 'card', P + 'n', P + 'moral']);
    var paint = T.paint(ALL);
    var draw = function (a, g, o) {
      o = o || {};
      paint(a, P + g + (g !== 'fc' ? ' ' + P + 'names' : '') + (o.card ? ' ' + P + 'card' : '') + (o.note ? ' ' + P + 'n' : '') + (o.moral ? ' ' + P + 'moral' : ''));
      if (o.ns) a.show(nids); else a.hide(nids);
      setCI(a, !!o.ci, !!o.wil);
      if (o.band) a.show(P + 'band'); else a.hide(P + 'band');
      if (o.over) a.show(P + 'over'); else a.hide(P + 'over');
      if (o.fan) a.show(P + 'b80 ' + P + 'b95'); else a.hide(P + 'b80 ' + P + 'b95');
      if (o.fan) a.hide(P + 'one'); else a.show(P + 'one');
      a.text(P + 'title', g === 'fc' ? 'Monthly sales forecast (¥ million)' : 'Share of customers “satisfied”, by store');
      if (o.note) T.say(a, P + 'n', o.note[0], o.note[1]);
    };

    S.push({
      level: 'adv', id: 'show-uncertainty', title: 'Show Uncertainty Honestly', pillar: 'Uncertainty', file: 'uncertainty.py',
      tag: 'A number from a sample or a forecast is a <b>range</b>, not a point. Show the sample size and an interval, so nobody ranks noise.',
      code: [
        '# Kaede Cafe · survey: share of customers "satisfied", by store',
        'import math',
        'survey = {"Ebisu": (18, 20), "Meguro": (51, 60),',
        '          "Ginza": (328, 400), "Shinjuku": (234, 300)}',
        'def normal_ci(k, n, z=1.96):            # quick 95% interval',
        '    p = k / n; m = z * math.sqrt(p * (1 - p) / n)',
        '    return p - m, p + m',
        'print(normal_ci(18, 20))   # (0.769, 1.031): past 100%!',
        'def wilson_ci(k, n, z=1.96):            # better for small n',
        '    p = k / n; d = 1 + z*z / n',
        '    c = (p + z*z / (2*n)) / d',
        '    h = z * math.sqrt(p*(1-p)/n + z*z / (4*n*n)) / d',
        '    return c - h, c + h',
        'print(wilson_ci(18, 20))   # (0.699, 0.972)',
        'ax.fill_between(months, lo95, hi95, alpha=.15)  # forecast band'
      ].join('\n'),
      html:
        I(P + 'chart', 16, 16, T.svg(500, 310, T.txt(P + 'title', 0, 16, 'Share of customers “satisfied”, by store', 'tdataviz-tt') +
          T.g(G[0], 'hidden', bars) + T.g(G[1], 'hidden', dots) + T.g(P + 'names', 'hidden', names) + T.g(G[2], 'hidden', fc)), { w: 500, h: 310 }) +
        I(P + 'card', 540, 26, '<div class="hd">95% interval</div><div class="tdataviz-a-f">p ± 1.96 × √(p(1−p)/n)</div>' +
          '<div class="field"><i>Ebisu, n=20</i><b>±13.1</b></div><div class="field"><i>Meguro, n=60</i><b>±9.0</b></div>' +
          '<div class="field"><i>Ginza, n=400</i><b>±3.8</b></div><div class="tdataviz-sml2">4× the replies → half the width</div>',
          { w: 244, cls: 'card blue hidden' }) +
        T.note(P + 'n', 16, 340, 768) +
        T.moral(P + 'moral', 398, 'Show the range, not just the point'),
      steps: [
        { line: [0, 2, 3], say: 'A customer survey ranks four cafés. <b>Ebisu</b> tops the chart at 90% satisfied. Should its manager get the award?', run: function (a) {
          draw(a, 'bars');
        }, wait: 3400 },
        { line: [2, 3], say: 'Show the <b>sample size</b>: Ebisu has only 20 replies, Ginza has 400. Two unhappy customers would move Ebisu by 10 points.', run: function (a) {
          draw(a, 'bars', { ns: true });
        }, wait: 3600 },
        { line: [2, 3], say: 'Switch to <b>dots</b>. Dots are read by position, not length, so we may zoom the axis to 60–100% and give the differences room.', run: function (a) {
          draw(a, 'dots', { ns: true });
        }, wait: 3600 },
        { line: [4, 5, 6], say: 'Add a <b>95% interval</b> to each dot. Its width grows when the sample is small: ±3.8 points for Ginza, ±13.1 for Ebisu.', run: function (a) {
          draw(a, 'dots', { ns: true, ci: true, card: true });
        }, wait: 4000 },
        { line: [7], say: 'Ebisu’s interval <b>overlaps</b> every other store. From this data you cannot say Ebisu is clearly the best; it may just be lucky.', run: function (a) {
          draw(a, 'dots', { ns: true, ci: true, card: true, band: true });
        }, wait: 3800 },
        { line: [7, 8, 9, 10, 11, 12, 13], say: 'Also, the quick formula pushes Ebisu past <b>100%</b>, which is impossible. For small samples or shares near 0 or 100%, the Wilson interval stays in range: 69.9–97.2%.', run: function (a) {
          draw(a, 'dots', { ns: true, ci: true, wil: true, card: true, over: true });
        }, wait: 4400 },
        { line: [14], say: 'Forecasts have the same problem. A single dashed line to <b>150</b> looks precise, but nobody knows next month to the yen.', run: function (a) {
          draw(a, 'fc');
        }, wait: 3600 },
        { line: [14], say: 'Draw a <b>fan</b>: an 80% band inside a 95% band, widening as it reaches further out. The reader sees both the best guess and how sure it is.', run: function (a) {
          draw(a, 'fc', { fan: true, note: ['blue', 'The bands here are illustrative. In real work they come from the forecast model, or from how wrong past forecasts were.'] });
        }, wait: 4200 },
        { line: [4, 8, 14], say: 'Samples and forecasts are ranges. Show <b>n</b>, draw the interval, and do not rank what the data cannot separate.', run: function (a) {
          draw(a, 'dots', { ns: true, ci: true, wil: true, card: true, moral: true });
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'averages-hide-shape': {
      facts: [
        ['Mean vs median', 'The mean is pulled by extreme values; the median is the middle value and resists them'],
        ['Skew', 'A long tail on one side; right-skewed data (waits, prices, incomes) has mean > median'],
        ['Histogram', 'Counts per bin; the bin width changes the shape you see'],
        ['Box plot', 'Box = middle half (Q1 to Q3), line = median, whiskers to the last point within 1.5 × IQR'],
        ['Percentile (p90)', 'The value below which 90% of cases fall; a good “bad case” measure']
      ],
      pitfalls: [
        'Reporting only the average of a skewed measure such as wait time or delivery days.',
        'Picking one bin width without trying others.',
        'Box plots for tiny samples: with 5 points, show the dots themselves.',
        'Different quartile methods give slightly different numbers; state the tool you used.'
      ],
      uses: [
        'Service targets such as “90% of calls answered within 10 minutes”.',
        'Latency dashboards that show p50, p90 and p99, not the mean.',
        'Comparing salary or price ranges between groups with box plots or dot strips.'
      ],
      interview: [
        { q: 'Two teams have the same average delivery time. How could they still differ?', a: 'Their spread or shape can differ: one may be consistent while the other has a long tail of very late deliveries. Plot the distributions and compare medians and p90.' },
        { q: 'When is the median better than the mean?', a: 'When the data is skewed or has outliers, such as incomes, prices or waiting times; the median shows the typical case.' }
      ]
    },
    'normalise-before-compare': {
      facts: [
        ['Rate', 'A count divided by an exposure (rides, users, people), often per 1,000 or 10,000'],
        ['Index', 'Each value ÷ the base-period value × 100; every series starts at 100'],
        ['Log scale', 'Equal distances mean equal ratios (×10 per gridline); constant growth is a straight line'],
        ['Denominator', 'The base you divide by; choose the one that matches the question (per ride, per km, per hour)'],
        ['Small numbers', 'Rates built on few events swing widely; show the count too']
      ],
      pitfalls: [
        'Maps or rankings of raw totals that only show where most people live.',
        'Indexing to an unusual base month (a holiday or a strike) that distorts every value after it.',
        'Log axes without clear labels; readers assume linear.',
        'Comparing rates with different denominators, such as per user and per session.'
      ],
      uses: [
        'Incident, defect or churn rates per 1,000 units for fair comparisons between teams.',
        'Index charts for comparing growth of products, regions or share prices.',
        'Log scales for user growth, epidemics and anything that multiplies.'
      ],
      interview: [
        { q: 'Region A has the most complaints. What do you check first?', a: 'The denominator: complaints per order or per customer. A larger region usually has more of everything.' },
        { q: 'When would you use a log scale?', a: 'When values span several orders of magnitude or grow by a percentage, so that equal ratios look equal. Label the axis clearly.' }
      ]
    },
    'show-uncertainty': {
      facts: [
        ['Sample size (n)', 'How many observations a number rests on; show it next to survey results'],
        ['95% interval', 'A range built so that, over many samples, about 95% of such ranges contain the true value'],
        ['Normal (Wald) interval', 'p ± 1.96 √(p(1−p)/n); simple but poor for small n or p near 0 or 1'],
        ['Wilson interval', 'A better interval for proportions that stays between 0% and 100%'],
        ['Fan chart', 'Nested bands around a forecast, widening with the horizon']
      ],
      pitfalls: [
        'Ranking groups whose intervals overlap heavily, and rewarding noise.',
        'Reading overlapping intervals as proof of “no difference”; it only means this data cannot separate them clearly.',
        'A forecast drawn as one confident line with no band.',
        'Error bars with no note on what they show (standard error, 95% interval, min–max).'
      ],
      uses: [
        'Store or team league tables from customer surveys.',
        'A/B test results shown as intervals for the difference, not two bare percentages.',
        'Sales and demand forecasts shown as fan charts in planning meetings.'
      ],
      interview: [
        { q: 'A store with 20 survey replies has the top score. How do you present it?', a: 'Show n and an interval for each store. With 20 replies the interval is wide, so say the data cannot separate it from the others yet.' },
        { q: 'What should every error bar come with?', a: 'A note saying what it shows, for example a 95% interval, and the sample size behind it.' }
      ]
    }
  });
})();
