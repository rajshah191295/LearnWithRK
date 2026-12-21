/* Data Science track — the practical workflow as looping, code-synced live animations:
 * cleaning, pandas, EDA, feature engineering, cross-validation and model evaluation.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every number shown is computed from the fixed data below (no runtime randomness), so a
 * fast-forwarded step (a.instant) lands on exactly the same picture as live playback.
 * All classes are prefixed `ds2-` (see track.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (list, p, s) { return list.map(function (k) { return p + k + (s || ''); }).join(' '); };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var neg = function (s) { return String(s).replace('-', '−'); };

  /* a table drawn as a grid of cells. cols: [[header, widthPx]], rows: [[cell]]
   * ids: <id>-h<j> header cells, <id>-r<k> rows, <id>-r<k>-c<j> cells.
   * o.head === false drops the header; o.rc[k] adds classes to row k; o.cc(k, j) to a cell;
   * o.hc(j) to a header cell. Geometry: border 2, title 26, header 22, rows 26. */
  var tbl = function (id, x, y, name, cols, rows, o) {
    o = o || {};
    var w = 4;
    cols.forEach(function (c) { w += c[1]; });
    var h = '<div class="tn">' + name + '</div>';
    if (o.head !== false) {
      h += '<div class="tr th">' + cols.map(function (c, j) {
        return '<span class="td ' + (o.hc ? o.hc(j) : '') + '" id="' + id + '-h' + j + '" style="width:' + c[1] + 'px">' + c[0] + '</span>';
      }).join('') + '</div>';
    }
    rows.forEach(function (r, k) {
      var rid = id + '-r' + k;
      h += '<div class="tr ' + ((o.rc && o.rc[k]) || '') + '" id="' + rid + '">' + r.map(function (v, j) {
        return '<span class="td ' + (o.cc ? o.cc(k, j) : '') + '" id="' + rid + '-c' + j + '" style="width:' + cols[j][1] + 'px">' + v + '</span>';
      }).join('') + '</div>';
    });
    return I(id, x, y, h, { w: w, cls: 'ds2-t ' + (o.cls || '') });
  };
  var rep = function (n, v) { return range(n).map(function () { return v; }); };

  /* a child element positioned inside a container item (own coordinate system) */
  var ch = function (id, x, y, html, cls, st) {
    return '<div ' + (id ? 'id="' + id + '" ' : '') + 'class="item ' + (cls || '') + '" style="left:' + x + 'px;top:' + y + 'px;' + (st || '') + '">' + (html || '') + '</div>';
  };
  var cdot = function (id, x, y, s, cls) { return ch(id, x - s / 2, y - s / 2, '', 'ds2-dot ' + cls, 'width:' + s + 'px;height:' + s + 'px;'); };
  var tick = function (x, y, txt, w) { w = w || 40; return ch('', x - w / 2, y, String(txt), 'ds2-tick', 'width:' + w + 'px;'); };
  var lsvg = function (w, h, inner) { return '<svg class="ds2-svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + inner + '</svg>'; };
  /* SVG path whose geometry lives in CSS `d` (so it can transition) */
  var pth = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '" style=\'d: path("' + d + '")\'/>'; };
  var setD = function (a, id, d) { a.css(id, 'd', 'path("' + d + '")'); };
  var poly = function (pts) { return pts.map(function (p, k) { return (k ? 'L ' : 'M ') + f1(p[0]) + ' ' + f1(p[1]); }).join(' '); };

  var S = [];

  /* ======================= 1. Data Cleaning ======================= */
  var D1 = [
    ['1', 'NY', '34', '120'], ['2', 'new york', 'NaN', '95'], ['3', 'Boston', '28', '60'], ['1', 'NY', '34', '120'],
    ['4', 'New York', '250', '80'], ['5', 'boston', '41', '150'], ['6', 'Boston', 'NaN', '70'], ['7', 'Chicago', '29', '110']
  ];
  /* median of the ages that are left after dropping the duplicate and the 250 */
  var known = [0, 2, 5, 7].map(function (k) { return +D1[k][2]; }).sort(function (p, q) { return p - q; });
  var MED = (known[1] + known[2]) / 2; /* 31.5 */
  var prob = function (id, txt) {
    return '<div class="field ds2-fl hidden" id="' + id + '"><i>' + txt + '</i><b id="' + id + '-s" class="ds2-st red">found</b></div>';
  };
  var fixed = function (a, id) { tone(a, id + '-s', 'green'); a.set(id + '-s', 'fixed ✓'); };
  S.push({
    id: 'data-cleaning', title: 'Data Cleaning', pillar: 'Prepare', file: 'clean.py',
    tag: 'Real data arrives dirty. Find each problem, fix it on purpose, and <b>count the rows</b> as you go.',
    code: [
      'import pandas as pd',
      'df = pd.read_csv("customers.csv")',
      'len(df)                        # 8',
      'df["age"].isna().sum()         # 2',
      '',
      'df = df.drop_duplicates()      # 7 rows',
      '',
      'df["city"] = (df["city"].str.lower()',
      '    .replace({"ny": "new york"})',
      '    .str.title())',
      '',
      'ok = df["age"].between(0, 120)',
      'df = df[ok | df["age"].isna()] # 6 rows',
      '',
      'med = df["age"].median()       # 31.5',
      'df["age"] = df["age"].fillna(med)',
      'len(df), df.isna().sum().sum() # 6, 0'
    ].join('\n'),
    html: svg() +
      tbl('df', 40, 56, 'df · customers.csv', [['id', 44], ['city', 104], ['age', 62], ['spend', 70]], D1, {
        cls: 'blue hidden', cc: function (k, j) { return D1[k][j] === 'NaN' ? 'ds2-nan' : ''; }
      }) +
      I('chk', 370, 56, '<div class="hd">problems found</div>' +
        prob('p1', 'duplicate row (id 1 twice)') +
        prob('p2', 'one city, three spellings') +
        prob('p3', 'impossible age: 250') +
        prob('p4', 'missing ages: 2 × NaN'), { w: 390, cls: 'card amber hidden' }) +
      I('rc', 370, 262, 'rows: <b id="rc-n">8</b>', { cls: 'chip big blue hidden' }) +
      I('med', 370, 314, 'median(28, 29, 34, 41) = <b>' + MED + '</b>', { cls: 'chip big amber hidden' }) +
      moral(392, 'Clean first: duplicates, text, outliers, gaps — then analyse'),
    steps: [
      { line: [0, 1, 2], say: 'A raw CSV with <b>8 rows</b> of customers. At a glance it looks fine…', run: function (a) {
        a.show('df rc');
      }, wait: 2200 },
      { line: 3, say: '…but <code>isna()</code> finds <b>2 missing ages</b>, and a closer look finds three more kinds of dirt.', run: function (a) {
        a.add('df-r1-c2 df-r6-c2', 'ds2-bad'); a.flash('df-r1-c2 df-r6-c2');
        a.show('chk');
        ['p4', 'p1', 'p2', 'p3'].forEach(function (p, k) { a.later(250 + k * 300, function () { a.show(p); }); });
      }, wait: 2900 },
      { line: 5, say: 'Row 4 repeats row 1 exactly. <code>drop_duplicates()</code> keeps the first copy: 8 → <b>7 rows</b>.', run: function (a) {
        a.add('df-r0 df-r3', 'ds2-warn');
        a.later(1100, function () { a.add('df-r3', 'ds2-fold'); a.rm('df-r0', 'ds2-warn'); a.set('rc-n', '7'); fixed(a, 'p1'); });
      }, wait: 2700 },
      { line: [7, 8, 9], say: '“NY”, “new york” and “New York” are one city: lower-case, map the alias, Title Case.', run: function (a) {
        a.add('df-r0-c1 df-r1-c1 df-r5-c1', 'ds2-warn');
        a.later(1100, function () {
          a.set('df-r0-c1 df-r1-c1', 'New York'); a.set('df-r5-c1', 'Boston');
          a.rm('df-r0-c1 df-r1-c1 df-r5-c1', 'ds2-warn'); a.add('df-r0-c1 df-r1-c1 df-r5-c1', 'ds2-ok'); fixed(a, 'p2');
        });
      }, wait: 2900 },
      { line: [11, 12], say: 'Age 250 is impossible. Keep ages in 0–120 (and the NaNs, for now): 7 → <b>6 rows</b>.', run: function (a) {
        a.add('df-r4-c2', 'ds2-bad'); a.flash('df-r4', 'shake');
        a.later(1100, function () { a.add('df-r4', 'ds2-fold'); a.set('rc-n', '6'); fixed(a, 'p3'); });
      }, wait: 2800 },
      { line: 14, say: 'Median of the known ages: (29 + 34) / 2 = <b>31.5</b> — computed after the outlier is gone.', run: function (a) {
        a.add('df-r0-c2 df-r2-c2 df-r5-c2 df-r7-c2', 'ds2-hl'); a.show('med');
      }, wait: 2600 },
      { line: 15, say: '<code>fillna(med)</code> puts 31.5 into both gaps — no rows lost.', run: function (a) {
        a.rm('df-r0-c2 df-r2-c2 df-r5-c2 df-r7-c2', 'ds2-hl');
        a.rm('df-r1-c2 df-r6-c2', 'ds2-nan ds2-bad'); a.set('df-r1-c2 df-r6-c2', String(MED)); a.add('df-r1-c2 df-r6-c2', 'ds2-ok');
        fixed(a, 'p4');
      }, wait: 2400 },
      { line: 16, say: 'Clean: 6 unique rows, one spelling per city, plausible ages, zero NaN.', run: function (a) {
        a.text('rc', 'rows: <b>8 → 6</b> · NaN: <b>0</b>'); tone(a, 'rc', 'green'); tone(a, 'df chk', 'green'); a.add('df', 'glow');
      }, wait: 2600 },
      { say: 'Every fix is a decision — write it in code so it can be repeated.', run: function (a) {
        a.rm('df', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Pandas DataFrames ======================= */
  var P = [['A', 4, 5], ['B', 2, 8], ['C', 6, 3], ['A', 1, 9], ['B', 7, 2], ['C', 3, 5]];
  P.forEach(function (r) { r.push(r[1] * r[2]); }); /* revenue = units * price */
  var STONE = { A: 'blue', B: 'green', C: 'purple' };
  var REG = { A: 'North', B: 'South', C: 'North' };
  var GROUPS = ['A', 'B', 'C'].map(function (s, j) {
    var src = [];
    P.forEach(function (r, k) { if (r[0] === s) src.push(k); });
    return { s: s, src: src, tot: src.reduce(function (t, k) { return t + P[k][3]; }, 0), y: 60 + j * 92 };
  });
  var MASK = P.map(function (r) { return r[1] > 3; });
  var KEEP = []; MASK.forEach(function (m, k) { if (m) KEEP.push(k); });
  S.push({
    id: 'pandas-dataframes', title: 'Pandas DataFrames', pillar: 'Prepare', file: 'frames.py',
    tag: 'A DataFrame is a table with an <b>index</b> and named <b>columns</b> — and a handful of moves you use every day.',
    code: [
      'import pandas as pd',
      'df = pd.DataFrame({',
      '    "store": list("ABCABC"),',
      '    "units": [4, 2, 6, 1, 7, 3],',
      '    "price": [5, 8, 3, 9, 2, 5]})',
      '',
      'df["units"]              # a Series',
      'df["units"] > 3          # boolean mask',
      'df[df["units"] > 3]      # rows 0, 2, 4',
      'df["revenue"] = df["units"] * df["price"]',
      '',
      'g = (df.groupby("store", as_index=False)',
      '       .agg(total=("revenue", "sum")))',
      'stores = pd.DataFrame({',
      '    "store": ["A", "B", "C"],',
      '    "region": ["North", "South", "North"]})',
      'g.merge(stores, on="store")'
    ].join('\n'),
    html: svg() +
      tbl('df', 30, 60, 'df', [['', 36], ['store', 64], ['units', 64], ['price', 64], ['revenue', 84]],
        P.map(function (r, k) { return [k, r[0], r[1], r[2], r[3]]; }), {
          cls: 'blue hidden',
          cc: function (k, j) { return j === 0 ? 'ds2-ix' : j === 4 ? 'ds2-gh' : ''; },
          hc: function (j) { return j === 4 ? 'ds2-gh' : ''; }
        }) +
      I('l-idx', 30, 276, '↑ index', { cls: 'label hidden' }) +
      I('l-col', 352, 90, '← columns', { cls: 'label hidden' }) +
      tbl('ser', 400, 60, 'df["units"] · Series', [['', 36], ['units', 64], ['&gt; 3', 64]],
        P.map(function (r, k) { return [k, r[1], MASK[k] ? 'True' : 'False']; }), {
          cls: 'amber hidden',
          cc: function (k, j) { return j === 0 ? 'ds2-ix' : j === 2 ? 'ds2-gh ' + (MASK[k] ? 'ds2-ok' : 'ds2-no') : ''; },
          hc: function (j) { return j === 2 ? 'ds2-gh' : ''; }
        }) +
      tbl('flt', 400, 60, 'df[mask] · 3 rows', [['', 36], ['store', 64], ['units', 64], ['price', 64]],
        KEEP.map(function (k) { return [k, P[k][0], P[k][1], P[k][2]]; }), {
          cls: 'green hidden', cc: function (k, j) { return j === 0 ? 'ds2-ix' : ''; }
        }) +
      GROUPS.map(function (g) {
        var rows = g.src.map(function (k) { return [k, g.s, P[k][3]]; }).concat([['', 'sum', g.tot]]);
        var rc = g.src.map(function () { return 'hidden'; }).concat(['ds2-fold ds2-tint ' + STONE[g.s]]);
        return tbl('b' + g.s, 400, g.y, 'store = ' + g.s, [['', 36], ['', 56], ['', 76]], rows, {
          head: false, rc: rc, cls: STONE[g.s] + ' hidden', cc: function (k, j) { return j === 0 ? 'ds2-ix' : ''; }
        });
      }).join('') +
      tbl('g', 600, 60, 'g', [['store', 64], ['total', 64]], GROUPS.map(function (g) { return [g.s, g.tot]; }), {
        cls: 'hidden', rc: GROUPS.map(function (g) { return 'hidden ds2-tint ' + STONE[g.s]; })
      }) +
      tbl('st', 400, 60, 'stores', [['store', 64], ['region', 80]], GROUPS.map(function (g) { return [g.s, REG[g.s]]; }), { cls: 'amber hidden' }) +
      tbl('mg', 440, 214, 'merged', [['store', 64], ['total', 64], ['region', 80]],
        GROUPS.map(function (g) { return [g.s, g.tot, REG[g.s]]; }), { cls: 'green hidden', rc: rep(3, 'hidden') }) +
      moral(392, 'Select · filter · derive · group · merge — the core pandas moves'),
    steps: [
      { line: [1, 2, 3, 4], say: 'A DataFrame: rows labelled by an <b>index</b> (0–5), data in named <b>columns</b>.', run: function (a) {
        a.show('df l-idx l-col'); a.add(ids(range(6), 'df-r', '-c0'), 'ds2-hl'); a.add('df-h1 df-h2 df-h3', 'ds2-hl');
      }, wait: 2400 },
      { line: 6, say: '<code>df["units"]</code> pulls out one column: a <b>Series</b> — values plus the same index.', run: function (a) {
        a.hide('l-idx l-col'); a.rm(ids(range(6), 'df-r', '-c0') + ' df-h1 df-h3', 'ds2-hl');
        a.add(ids(range(6), 'df-r', '-c2'), 'ds2-hl');
        a.later(300, function () { a.show('ser'); a.flash('ser'); });
      }, wait: 2300 },
      { line: 7, say: 'Comparing a Series gives a boolean <b>mask</b>: one True/False per row.', run: function (a) {
        a.rm(ids(range(6), 'ser-r', '-c2') + ' ser-h2', 'ds2-gh');
      }, wait: 2200 },
      { line: 8, say: '<code>df[mask]</code> keeps only the True rows — 0, 2 and 4 — with their index labels intact.', run: function (a) {
        a.hide('ser'); a.rm(ids(range(6), 'df-r', '-c2') + ' df-h2', 'ds2-hl');
        P.forEach(function (_, k) { if (!MASK[k]) a.add('df-r' + k, 'dim'); });
        a.later(300, function () { a.show('flt'); });
      }, wait: 2400 },
      { line: 9, say: 'Column maths is element-wise: <b>revenue = units × price</b> for every row at once.', run: function (a) {
        a.hide('flt'); a.rm(ids(range(6), 'df-r'), 'dim');
        a.rm(ids(range(6), 'df-r', '-c4') + ' df-h4', 'ds2-gh'); a.flash(ids(range(6), 'df-r', '-c4'), 'changed');
      }, wait: 2400 },
      { line: 11, say: '<code>groupby("store")</code> splits the rows into one group per store.', run: function (a) {
        P.forEach(function (r, k) { a.add('df-r' + k, 'ds2-tint ' + STONE[r[0]]); });
        a.show('bA bB bC');
        GROUPS.forEach(function (g) {
          g.src.forEach(function (src, k) { a.send('df-r' + src + '-c4', 'b' + g.s + '-r' + k, g.s + ' · ' + P[src][3]); });
        });
        a.later(750, function () { a.show(GROUPS.map(function (g) { return ids([0, 1], 'b' + g.s + '-r'); }).join(' ')); });
      }, wait: 2500 },
      { line: 12, say: '<code>agg(total=("revenue", "sum"))</code> collapses each group to one row: A = 20 + 9 = <b>29</b>, B 30, C 33.', run: function (a) {
        a.show('g');
        GROUPS.forEach(function (g, j) {
          a.add(ids([0, 1], 'b' + g.s + '-r'), 'ds2-fold'); a.rm('b' + g.s + '-r2', 'ds2-fold');
          a.later(700, function () { a.send('b' + g.s + '-r2', 'g-r' + j, g.s + ' · ' + g.tot); });
          a.later(1450, function () { a.show('g-r' + j); });
        });
      }, wait: 2900 },
      { line: [13, 14, 15, 16], say: '<code>merge(on="store")</code> matches rows by their key, bringing in each store\'s region.', run: function (a) {
        a.hide('bA bB bC'); a.show('st mg');
        a.add('g-h0 st-h0 ' + ids(range(3), 'g-r', '-c0') + ' ' + ids(range(3), 'st-r', '-c0'), 'ds2-hl');
        GROUPS.forEach(function (g, j) {
          a.later(300 + j * 300, function () { a.send('st-r' + j, 'mg-r' + j, g.s + ' · ' + REG[g.s]); });
          a.later(1050 + j * 300, function () { a.show('mg-r' + j); });
        });
      }, wait: 2900 },
      { say: 'Six rows became a per-store summary, with region data joined in.', run: function (a) {
        a.add('mg', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. EDA & Visualization ======================= */
  var ET = [14, 17, 15, 19, 21, 18, 23, 22, 26, 25, 28, 27];
  var ES = [34, 45, 38, 52, 60, 49, 70, 64, 140, 78, 90, 85];
  var SHOPS = ['A', 'B', 'C'];
  var eShop = function (k) { return SHOPS[k % 3]; };
  var desc = (function () {
    var s = ES.slice().sort(function (p, q) { return p - q; }), n = s.length;
    var mean = ES.reduce(function (t, v) { return t + v; }, 0) / n;
    var sd = Math.sqrt(ES.reduce(function (t, v) { return t + (v - mean) * (v - mean); }, 0) / (n - 1));
    var q = function (p) { var h = (n - 1) * p, l = Math.floor(h); return s[l] + (h - l) * ((l + 1 < n ? s[l + 1] : s[l]) - s[l]); };
    return [['count', n.toFixed(2)], ['mean', mean.toFixed(2)], ['std', sd.toFixed(2)], ['min', s[0].toFixed(2)],
      ['25%', q(0.25).toFixed(2)], ['50%', q(0.5).toFixed(2)], ['75%', q(0.75).toFixed(2)], ['max', s[n - 1].toFixed(2)]];
  })();
  var mean = function (l) { return l.reduce(function (t, v) { return t + v; }, 0) / l.length; };
  var SHOPM = SHOPS.map(function (s, j) { return mean(ES.filter(function (_, k) { return k % 3 === j; })); });
  var C_NO9 = mean(ES.filter(function (_, k) { return k % 3 === 2 && k !== 8; }));
  /* chart frame (local to a 460 x 330 container): plot x 60..440, y 50..280 */
  var EX0 = 60, EX1 = 440, EY0 = 280;
  var frame = function (inner) {
    return lsvg(460, 330, '<path class="ds2-axis" d="M ' + (EX0 - 4) + ' ' + EY0 + ' L ' + (EX1 + 6) + ' ' + EY0 + ' M ' + EX0 + ' ' + (EY0 + 4) + ' L ' + EX0 + ' 44"/>' + (inner || ''));
  };
  /* histogram: bins of 20 from 20 to 160 (last bin closed, like matplotlib) */
  var BINS = range(7).map(function (b) {
    var lo = 20 + 20 * b;
    return ES.filter(function (v) { return v >= lo && (b === 6 ? v <= lo + 20 : v < lo + 20); }).length;
  });
  var hx = function (v) { return EX0 + (v - 20) / 140 * (EX1 - EX0); };
  var HPX = 46; /* px per day */
  var syS = function (v) { return EY0 - v / 160 * 230; };
  var sxT = function (t) { return EX0 + (t - 10) / 20 * (EX1 - EX0); };
  var sxD = function (d) { return EX0 + (d - 0.5) / 12 * (EX1 - EX0); };
  var bx = function (j) { return 130 + j * 120; };
  var BPX = 2.3; /* px per sales unit, bar chart 0..100 */
  var linePts = ES.map(function (v, k) { return [sxD(k + 1), syS(v)]; });
  var qrow = function (k, q, c) { return '<div class="ds2-q ds2-fl hidden" id="q' + k + '"><i>' + q + '</i><b>→ ' + c + '</b></div>'; };
  var showChart = function (a, id, q) {
    a.hide('c-hist c-bar c-sc c-line'); a.show(id);
    a.rm('q0 q1 q2 q3', 'ds2-cur'); a.show('qc q' + q); a.add('q' + q, 'ds2-cur');
  };
  S.push({
    id: 'eda-visualization', title: 'EDA & Visualization', pillar: 'Explore', file: 'eda.py',
    tag: 'Explore before you model: each question about the data has <b>its own chart</b>.',
    code: [
      'import pandas as pd',
      'df = pd.read_csv("shop_days.csv")',
      '# columns: day, shop, temp, sales',
      'df["sales"].describe()',
      '',
      '# distribution -> histogram',
      'df["sales"].plot.hist(',
      '    bins=range(20, 161, 20))',
      '# categories -> bar chart',
      '(df.groupby("shop")["sales"].mean()',
      '    .plot.bar())',
      '# relationship -> scatter',
      'df.plot.scatter(x="temp", y="sales")',
      '# trend over time -> line chart',
      'df.plot.line(x="day", y="sales")'
    ].join('\n'),
    html: svg() +
      /* histogram */
      I('c-hist', 30, 40, frame() +
        ch('', 64, 18, 'days', 'ds2-axl') + ch('', 330, 304, 'sales per day', 'ds2-axl') +
        [0, 2, 4].map(function (c) { return tick(36, EY0 - c * HPX - 6, c, 24); }).join('') +
        range(8).map(function (b) { return tick(hx(20 + 20 * b), 288, 20 + 20 * b, 36); }).join('') +
        BINS.map(function (c, b) {
          if (!c) return '';
          var x = hx(20 + 20 * b) + 3, w = hx(40) - hx(20) - 6, h = c * HPX;
          return ch('hb' + b, x, EY0 - h, '<span>' + c + '</span>', 'ds2-bar ' + (b === 6 ? 'red' : 'blue'), 'width:' + w + 'px;height:' + h + 'px;');
        }).join(''), { w: 460, h: 330, cls: 'ds2-chart hidden' }) +
      /* bar chart of mean sales per shop */
      I('c-bar', 30, 40, frame() +
        ch('', 64, 18, 'mean sales', 'ds2-axl') + ch('', 410, 304, 'shop', 'ds2-axl') +
        [0, 50, 100].map(function (v) { return tick(36, EY0 - v * BPX - 6, v, 30); }).join('') +
        SHOPM.map(function (m, j) {
          var h = m * BPX;
          return ch('bb' + j, bx(j) - 38, EY0 - h, '<span>' + (+m.toFixed(2)) + '</span>', 'ds2-bar ' + ['blue', 'green', 'purple'][j], 'width:76px;height:' + h + 'px;') +
            tick(bx(j), 288, SHOPS[j], 30);
        }).join(''), { w: 460, h: 330, cls: 'ds2-chart hidden' }) +
      /* scatter temp vs sales */
      I('c-sc', 30, 40, frame('<circle id="ring" class="ds2-ring ds2-off" cx="' + f1(sxT(26)) + '" cy="' + f1(syS(140)) + '" r="17"/>') +
        ch('', 64, 18, 'sales', 'ds2-axl') + ch('', 344, 304, 'temperature °C', 'ds2-axl') +
        [0, 50, 100, 150].map(function (v) { return tick(36, syS(v) - 6, v, 30); }).join('') +
        [10, 15, 20, 25, 30].map(function (t) { return tick(sxT(t), 288, t, 30); }).join('') +
        ET.map(function (t, k) { return cdot('sp' + k, sxT(t), syS(ES[k]), 14, 'blue hidden'); }).join('') +
        ch('ins1', 120, 66, 'day 9: 26 °C, 140 sales', 'badge red hidden') +
        ch('ins2', 120, 104, 'shop C mean without it: ' + C_NO9.toFixed(1), 'badge amber hidden'), { w: 460, h: 330, cls: 'ds2-chart hidden' }) +
      /* line chart over days */
      I('c-line', 30, 40, frame(wire('ln', poly(linePts), { cls: 'ds2-ln', marker: 'none' })) +
        ch('', 64, 18, 'sales', 'ds2-axl') + ch('', 410, 304, 'day', 'ds2-axl') +
        [0, 50, 100, 150].map(function (v) { return tick(36, syS(v) - 6, v, 30); }).join('') +
        [1, 4, 8, 12].map(function (d) { return tick(sxD(d), 288, d, 30); }).join('') +
        linePts.map(function (p, k) { return cdot('lp' + k, p[0], p[1], 10, (k === 8 ? 'red' : 'purple') + ' hidden'); }).join(''),
      { w: 460, h: 330, cls: 'ds2-chart hidden' }) +
      I('qc', 512, 40, '<div class="hd">question → chart</div>' +
        qrow(0, 'distribution', 'histogram') + qrow(1, 'compare groups', 'bar') +
        qrow(2, 'relationship', 'scatter') + qrow(3, 'trend over time', 'line'), { w: 256, cls: 'card purple hidden' }) +
      I('desc', 512, 194, '<div class="hd">df["sales"].describe()</div>' +
        desc.map(function (r, k) { return '<div class="ds2-kv" id="dk' + k + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>'; }).join(''),
      { w: 256, cls: 'card blue hidden' }) +
      moral(394, 'Ask a question, pick the chart that answers it, look for surprises'),
    steps: [
      { line: 3, say: 'Start with <code>describe()</code>: mean 67.08, median 62 — but a max of <b>140</b>, far above the 75% mark.', run: function (a) {
        a.show('desc'); a.add('dk7', 'ds2-cur');
      }, wait: 2700 },
      { line: [5, 6, 7], say: 'Distribution of one number → <b>histogram</b>: most days sell 40–80, one lonely bar at 140–160.', run: function (a) {
        a.rm('dk7', 'ds2-cur'); showChart(a, 'c-hist', 0);
        BINS.forEach(function (c, b) { if (c) a.later(150 + b * 110, function () { a.add('hb' + b, 'on'); }); });
      }, wait: 2800 },
      { line: [8, 9, 10], say: 'Comparing groups → <b>bar chart</b> of the means: shop C looks best at 78.', run: function (a) {
        showChart(a, 'c-bar', 1);
        range(3).forEach(function (j) { a.later(150 + j * 200, function () { a.add('bb' + j, 'on'); }); });
      }, wait: 2600 },
      { line: [11, 12], say: 'Two numbers together → <b>scatter</b>: hotter days sell more, almost in a line.', run: function (a) {
        showChart(a, 'c-sc', 2);
        ET.forEach(function (_, k) { a.later(100 + k * 70, function () { a.show('sp' + k); }); });
      }, wait: 2600 },
      { line: 12, say: 'One point breaks the pattern: day 9. It alone lifts shop C — without it C\'s mean is ' + C_NO9.toFixed(1) + '.', run: function (a) {
        a.rm('ring', 'ds2-off'); tone(a, 'sp8', 'red'); a.add('sp8', 'glow');
        a.show('ins1'); a.later(500, function () { a.show('ins2'); });
      }, wait: 3200 },
      { line: [13, 14], say: 'Change over time → <b>line chart</b>: sales climb through the period, with a one-day spike.', run: function (a) {
        showChart(a, 'c-line', 3); a.draw('ln');
        linePts.forEach(function (_, k) { a.later(80 * k, function () { a.show('lp' + k); }); });
      }, wait: 2800 },
      { say: 'Check that spike before modelling: a typo, a holiday, or a real event?', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Feature Engineering ======================= */
  var FR = [['Oslo', 40, '2024-03-04', 23], ['Lima', 52, '2024-03-09', 35], ['Rome', 60, '2024-04-17', 52], ['Oslo', 68, '2024-05-25', 30], ['Lima', 80, '2024-06-02', 61]];
  var CITIES = ['Lima', 'Oslo', 'Rome']; /* get_dummies sorts categories */
  var incMean = mean(FR.map(function (r) { return r[1]; }));
  var incStd = Math.sqrt(mean(FR.map(function (r) { return (r[1] - incMean) * (r[1] - incMean); }))); /* ddof = 0, like StandardScaler */
  var DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var FX = FR.map(function (r) {
    var t = new Date(r[2] + 'T00:00:00Z');
    var dow = (t.getUTCDay() + 6) % 7, mon = t.getUTCMonth() + 1;
    var bin = r[3] <= 30 ? 0 : r[3] <= 50 ? 1 : 2; /* pd.cut bins (0,30] (30,50] (50,120] */
    var z = (r[1] - incMean) / incStd;
    return CITIES.map(function (c) { return r[0] === c ? 1 : 0; }).concat([neg(z.toFixed(2)), dow, mon, bin]);
  });
  var zTxt = function (k) { return neg(((FR[k][1] - incMean) / incStd).toFixed(2)); };
  var FXC = [['city_Lima', 74], ['city_Oslo', 74], ['city_Rome', 74], ['income_z', 70], ['dow', 40], ['month', 52], ['age_bin', 62]];
  var fxCol = function (js) { return js.map(function (j) { return 'fx-h' + j + ' ' + ids(range(5), 'fx-r', '-c' + j); }).join(' '); };
  var explain = function (a, h, l1, l2) { a.set('ex-h', h); a.text('ex-1', l1); a.text('ex-2', l2); };
  S.push({
    id: 'feature-engineering', title: 'Feature Engineering', pillar: 'Model', file: 'features.py',
    tag: 'Models only understand numbers on sensible scales. Turn raw columns into <b>features</b>.',
    code: [
      'import pandas as pd',
      'from sklearn.preprocessing import (',
      '    StandardScaler)',
      'df = pd.read_csv("users.csv")',
      '',
      'X = pd.get_dummies(df["city"],',
      '        prefix="city", dtype=int)',
      'sc = StandardScaler()',
      'X["income_z"] = sc.fit_transform(',
      '    df[["income"]]).ravel()',
      'd = pd.to_datetime(df["date"])',
      'X["dow"] = d.dt.dayofweek     # Mon=0',
      'X["month"] = d.dt.month',
      'X["age_bin"] = pd.cut(df["age"],',
      '    bins=[0, 30, 50, 120], labels=False)',
      'X.shape                       # (5, 7)'
    ].join('\n'),
    html: svg() +
      tbl('raw', 20, 56, 'df · raw', [['city', 58], ['income', 66], ['date', 104], ['age', 46]], FR, { cls: 'gray hidden' }) +
      tbl('fx', 318, 56, 'X · features', FXC, FX, {
        cls: 'blue hidden ds2-small', cc: function () { return 'ds2-gh'; }, hc: function () { return 'ds2-gh'; }
      }) +
      I('ex', 20, 256, '<div class="hd" id="ex-h">recipe</div><div class="ds2-exl" id="ex-1"></div><div class="ds2-exl" id="ex-2"></div>',
        { w: 278, cls: 'card purple hidden' }) +
      I('before', 20, 256, 'before: <b>4</b> mixed columns', { cls: 'chip big gray hidden' }) +
      I('shape', 318, 256, 'after: <code>X.shape</code> = <b>(5, 7)</b>, all numeric', { cls: 'chip big green hidden' }) +
      moral(392, 'Feature engineering: encode, scale and extract so the model can learn'),
    steps: [
      { line: 3, say: 'Raw columns: text, money, a date string, ages. A model needs <b>numbers</b> on comparable scales.', run: function (a) {
        a.show('raw fx');
      }, wait: 2400 },
      { line: [5, 6], say: '<code>get_dummies</code> turns <code>city</code> into 3 binary columns: a single 1 per row.', run: function (a) {
        a.show('ex'); a.add(ids(range(5), 'raw-r', '-c0') + ' raw-h0', 'ds2-hl');
        explain(a, 'one-hot encoding', 'Oslo → [0, 1, 0]', 'no fake order like Lima &lt; Oslo');
        a.rm(fxCol([0, 1, 2]), 'ds2-gh');
        FX.forEach(function (r, k) { CITIES.forEach(function (_, j) { if (r[j]) a.add('fx-r' + k + '-c' + j, 'ds2-one'); }); });
      }, wait: 2700 },
      { line: [7, 8, 9], say: '<code>StandardScaler</code> learns mean = <b>' + incMean + '</b> and std = <b>' + incStd.toFixed(2) + '</b> (population std, ddof = 0).', run: function (a) {
        a.rm(ids(range(5), 'raw-r', '-c0') + ' raw-h0', 'ds2-hl'); a.add(ids(range(5), 'raw-r', '-c1') + ' raw-h1', 'ds2-hl');
        explain(a, 'standard scaling', 'mean = ' + incMean + ' · std = ' + incStd.toFixed(2), 'std = √(928 / 5)');
      }, wait: 2700 },
      { line: [8, 9], say: 'Each value becomes z = (x − 60) / 13.62: centred on 0, spread of 1.', run: function (a) {
        explain(a, 'standard scaling', 'z = (x − ' + incMean + ') / ' + incStd.toFixed(2), '(40 − 60) / 13.62 = ' + zTxt(0));
        a.rm(fxCol([3]), 'ds2-gh'); a.flash(ids(range(5), 'fx-r', '-c3'), 'changed');
      }, wait: 2600 },
      { line: [10, 11, 12], say: 'A date string means nothing to a model; its <b>day of week</b> and <b>month</b> can.', run: function (a) {
        a.rm(ids(range(5), 'raw-r', '-c1') + ' raw-h1', 'ds2-hl'); a.add(ids(range(5), 'raw-r', '-c2') + ' raw-h2', 'ds2-hl');
        explain(a, 'date parts', '2024-03-09 → ' + DOW[FX[1][4]] + ' = ' + FX[1][4], 'month = ' + FX[1][5] + ' (' + MON[FX[1][5] - 1] + ')');
        a.rm(fxCol([4, 5]), 'ds2-gh'); a.flash(ids(range(5), 'fx-r', '-c4') + ' ' + ids(range(5), 'fx-r', '-c5'), 'changed');
      }, wait: 2700 },
      { line: [13, 14], say: '<code>pd.cut</code> bins ages into bands. Edges are right-inclusive: 30 lands in (0, 30] → <b>0</b>.', run: function (a) {
        a.rm(ids(range(5), 'raw-r', '-c2') + ' raw-h2', 'ds2-hl'); a.add(ids(range(5), 'raw-r', '-c3') + ' raw-h3', 'ds2-hl');
        explain(a, 'binning', '(0,30] → 0 · (30,50] → 1', '(50,120] → 2');
        a.rm(fxCol([6]), 'ds2-gh'); a.flash(ids(range(5), 'fx-r', '-c6'), 'changed');
      }, wait: 2700 },
      { line: 15, say: '4 mixed raw columns → <b>7 numeric features</b>, ready for <code>model.fit(X, y)</code>.', run: function (a) {
        a.rm(ids(range(5), 'raw-r', '-c3') + ' raw-h3', 'ds2-hl'); a.hide('ex');
        a.show('before shape'); a.add('fx', 'glow'); tone(a, 'fx', 'green');
      }, wait: 2600 },
      { say: 'Good features often matter more than a fancier model.', run: function (a) {
        a.rm('fx', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Train/Test Split & Cross-Validation ======================= */
  /* 100 rows drawn as squares. Train rows fill columns 0-9 x rows 0-7 column-major, so
   * fold f (16 rows) is the column pair 2f, 2f+1. Test rows fill rows 8-9. */
  var TE = [3, 7, 12, 18, 21, 26, 34, 39, 41, 45, 52, 58, 63, 66, 71, 77, 84, 88, 92, 97];
  var TR = range(100).filter(function (i) { return TE.indexOf(i) < 0; });
  var gpos = function (col, row) { return [10 + col * 20, 26 + row * 20 + (row >= 8 ? 14 : 0)]; };
  var slot0 = function (i) { return gpos(Math.floor(i / 10), i % 10); };
  var slotTr = function (s) { return gpos(Math.floor(s / 8), s % 8); };
  var slotTe = function (j) { return gpos(Math.floor(j / 2), 8 + j % 2); };
  var TE_BAD = [2, 7, 11, 15, 18]; /* 5 of 20 test rows wrong -> 0.75 */
  var CVC = [13, 14, 12, 14, 15];
  var CVS = ['0.8125', '0.875', '0.75', '0.875', '0.9375'];
  var cvMean = mean(CVC.map(function (c) { return c / 16; }));
  var cvStd = Math.sqrt(mean(CVC.map(function (c) { return (c / 16 - cvMean) * (c / 16 - cvMean); })));
  var foldOf = function (s) { return Math.floor(Math.floor(s / 8) / 2); };
  var foldState = function (a, f) {
    var v = [], t = [];
    TR.forEach(function (i, s) { (foldOf(s) === f ? v : t).push('g' + i); });
    tone(a, v.join(' '), 'amber'); tone(a, t.join(' '), 'blue');
    a.rm('fl0 fl1 fl2 fl3 fl4', 'ds2-cur'); a.add('fl' + f, 'ds2-cur');
    a.show('cv' + f); a.add('cv' + f, 'ds2-cur');
    if (f > 0) a.rm('cv' + (f - 1), 'ds2-cur');
  };
  /* polynomial overfitting demo: least squares via Householder QR (on 2x-1 for conditioning) */
  var lsq = function (xs, ys, d) {
    var n = xs.length, m = d + 1, A = xs.map(function (x) { var t = 2 * x - 1, r = []; for (var j = 0; j < m; j++) r.push(Math.pow(t, j)); return r; });
    var b = ys.slice(), i, j, k;
    for (k = 0; k < m; k++) {
      var nr = 0; for (i = k; i < n; i++) nr += A[i][k] * A[i][k];
      nr = Math.sqrt(nr);
      var sg = A[k][k] > 0 ? -nr : nr, v = [];
      for (i = 0; i < n; i++) v[i] = i < k ? 0 : A[i][k];
      v[k] -= sg;
      var vv = 0; for (i = k; i < n; i++) vv += v[i] * v[i];
      if (vv < 1e-300) continue;
      for (j = k; j < m; j++) { var dt = 0; for (i = k; i < n; i++) dt += v[i] * A[i][j]; for (i = k; i < n; i++) A[i][j] -= 2 * v[i] * dt / vv; }
      var db = 0; for (i = k; i < n; i++) db += v[i] * b[i];
      for (i = k; i < n; i++) b[i] -= 2 * v[i] * db / vv;
    }
    var c = []; for (k = m - 1; k >= 0; k--) { var s = b[k]; for (j = k + 1; j < m; j++) s -= A[k][j] * c[j]; c[k] = s / A[k][k]; }
    return function (x) { var t = 2 * x - 1, r = 0; for (var q = m - 1; q >= 0; q--) r = r * t + c[q]; return r; };
  };
  var PXT = range(10).map(function (i) { return i / 9; }), PYT = [0.3, 0.29, 1.18, 1.22, 0.04, -0.59, -0.52, -1.18, -0.94, 0.3];
  var PXV = range(10).map(function (i) { return (i + 0.5) / 10; }), PYV = [0.21, 1.01, 0.95, 0.96, 0.41, -0.51, -0.91, -0.8, -0.81, -0.46];
  var FITS = range(10).map(function (d) { return d ? lsq(PXT, PYT, d) : null; });
  var mse = function (f, xs, ys) { return mean(xs.map(function (x, i) { return (f(x) - ys[i]) * (f(x) - ys[i]); })); };
  var ERR = range(10).map(function (d) { return d ? [mse(FITS[d], PXT, PYT), mse(FITS[d], PXV, PYV)] : null; });
  var fpx = function (x) { return 46 + 300 * x; };
  var fpy = function (y) { return 144 - 75 * Math.max(-1.65, Math.min(1.65, y)); };
  var fitPath = function (d) { return poly(range(51).map(function (i) { var x = i / 50; return [fpx(x), fpy(FITS[d](x))]; })); };
  var epx = function (d) { return 50 + (d - 1) * 35; };
  var epy = function (e) { return 264 - e / 0.45 * 240; };
  var errPath = function (w) { return poly(range(9).map(function (i) { return [epx(i + 1), epy(ERR[i + 1][w])]; })); };
  var mkPath = function (d) { return 'M ' + epx(d) + ' 22 L ' + epx(d) + ' 264'; };
  var DLAB = { 1: 'degree 1 · underfit', 3: 'degree 3 · sweet spot', 9: 'degree 9 · overfit' };
  var degState = function (a, d, t) {
    setD(a, 'fcur', fitPath(d)); setD(a, 'emk', mkPath(d));
    a.move('emt', epx(d) - 6, epy(ERR[d][0]) - 6); a.move('emv', epx(d) - 6, epy(ERR[d][1]) - 6);
    a.set('fdeg', DLAB[d]); tone(a, 'fdeg fcur', t);
    a.set('etxt', 'train MSE <b>' + ERR[d][0].toFixed(3) + '</b> · validation MSE <b>' + ERR[d][1].toFixed(3) + '</b>');
  };
  S.push({
    id: 'cross-validation', title: 'Train/Test Split & Cross-Validation', pillar: 'Model', file: 'validate.py',
    tag: 'A model must be judged on rows it <b>never trained on</b> — and CV makes that judgement reliable.',
    code: [
      'from sklearn.model_selection import (',
      '    train_test_split, cross_val_score)',
      'from sklearn.tree import (',
      '    DecisionTreeClassifier)',
      '# X, y: 100 labelled rows',
      'X_tr, X_te, y_tr, y_te = train_test_split(',
      '    X, y, test_size=0.2, random_state=0)',
      'tree = DecisionTreeClassifier()',
      'tree.fit(X_tr, y_tr)',
      'tree.score(X_tr, y_tr)   # 1.0  memorised',
      'tree.score(X_te, y_te)   # 0.75 honest',
      '',
      's = cross_val_score(tree, X_tr, y_tr, cv=5)',
      's.mean(), s.std()        # 0.85, 0.064',
      '',
      'from sklearn.pipeline import make_pipeline',
      'from sklearn.preprocessing import (',
      '    PolynomialFeatures)',
      'from sklearn.linear_model import (',
      '    LinearRegression)',
      'from sklearn.metrics import (',
      '    mean_squared_error as mse)',
      '',
      'for d in range(1, 10):   # x: shape (n, 1)',
      '    m = make_pipeline(',
      '        PolynomialFeatures(d),',
      '        LinearRegression())',
      '    m.fit(x_tr, y_tr)',
      '    tr = mse(y_tr, m.predict(x_tr))',
      '    va = mse(y_va, m.predict(x_va))'
    ].join('\n'),
    html: svg() +
      I('grid', 40, 60,
        range(100).map(function (i) { var p = slot0(i); return ch('g' + i, p[0], p[1], '', 'ds2-sq gray'); }).join('') +
        range(5).map(function (f) { return ch('fl' + f, 10 + 40 * f, 2, 'F' + (f + 1), 'ds2-fl2 hidden', 'width:36px;'); }).join('') +
        ch('lb-tr', 216, 92, 'train · 80', 'label hidden') +
        ch('lb-te', 216, 202, 'test · 20', 'label hidden'),
        { w: 290, h: 260, cls: 'hidden' }) +
      I('why', 340, 86, '<div class="hd">deep decision tree</div>' +
        '<div class="field"><i>accuracy on train rows</i><b>1.00 (80/80)</b></div>' +
        '<div class="field"><i>accuracy on test rows</i><b>0.75 (15/20)</b></div>', { w: 410, cls: 'card red hidden' }) +
      I('cvc', 340, 66, '<div class="hd">cross_val_score(cv=5)</div>' +
        CVC.map(function (c, f) { return '<div class="field ds2-fl hidden" id="cv' + f + '"><i>fold ' + (f + 1) + ' validates</i><b>' + c + '/16 = ' + CVS[f] + '</b></div>'; }).join('') +
        '<div class="field ds2-fl hidden" id="cvm"><i>mean ± std</i><b>' + cvMean.toFixed(2) + ' ± ' + cvStd.toFixed(3) + '</b></div>',
      { w: 410, cls: 'card blue hidden' }) +
      I('fitp', 24, 40, lsvg(370, 330,
        '<path class="ds2-axis" d="M 46 264 L 352 264 M 46 268 L 46 18"/>' +
        pth('fcur', fitPath(1), 'ds2-curve amber')) +
        PXT.map(function (x, i) { return cdot('ft' + i, fpx(x), fpy(PYT[i]), 11, 'blue'); }).join('') +
        PXV.map(function (x, i) { return cdot('fv' + i, fpx(x), fpy(PYV[i]), 11, 'ds2-hollow amber'); }).join('') +
        ch('', 54, 272, '● train', 'ds2-axl blue') + ch('', 124, 272, '○ validation', 'ds2-axl amber') +
        ch('fdeg', 46, 296, DLAB[1], 'chip amber'), { w: 370, h: 330, cls: 'hidden' }) +
      I('errp', 414, 40, lsvg(370, 330,
        '<path class="ds2-axis" d="M 46 264 L 342 264 M 50 268 L 50 18"/>' +
        pth('emk', mkPath(1), 'ds2-mk') +
        wire('etr', errPath(0), { cls: 'ds2-ec blue', marker: 'none' }) +
        wire('eva', errPath(1), { cls: 'ds2-ec amber', marker: 'none' })) +
        range(9).map(function (i) { return tick(epx(i + 1), 270, i + 1, 20); }).join('') +
        [0, 0.2, 0.4].map(function (e) { return tick(26, epy(e) - 6, e, 30); }).join('') +
        ch('', 50, 0, 'error (MSE)', 'ds2-axl') + ch('', 186, 286, 'model complexity: degree', 'ds2-axl', 'transform:translateX(-50%);') +
        ch('', 218, 34, '— train', 'ds2-axl blue') + ch('', 218, 52, '— validation', 'ds2-axl amber') +
        ch('emt', epx(1) - 6, epy(ERR[1][0]) - 6, '', 'ds2-dot blue', 'width:12px;height:12px;') +
        ch('emv', epx(1) - 6, epy(ERR[1][1]) - 6, '', 'ds2-dot amber', 'width:12px;height:12px;') +
        ch('etxt', 0, 306, '', 'ds2-etxt', 'width:360px;'), { w: 370, h: 330, cls: 'hidden' }) +
      moral(392, 'Never grade a model on its own homework — validate on held-out rows'),
    steps: [
      { line: 4, say: 'A dataset of <b>100 labelled rows</b> — each square is one row.', run: function (a) {
        a.show('grid');
      }, wait: 2000 },
      { line: [5, 6], say: '<code>train_test_split</code> shuffles, then holds out <b>20%</b>: 20 rows the model never sees in training.', run: function (a) {
        tone(a, ids(TE, 'g'), 'amber');
        a.later(900, function () {
          TR.forEach(function (i, s) { var p = slotTr(s); a.move('g' + i, p[0], p[1]); });
          TE.forEach(function (i, j) { var p = slotTe(j); a.move('g' + i, p[0], p[1]); });
          tone(a, ids(TR, 'g'), 'blue'); a.show('lb-tr lb-te');
        });
      }, wait: 2900 },
      { line: [7, 8, 9, 10], say: 'A deep tree memorises its training rows: <b>1.00</b> there, but only <b>0.75</b> on unseen rows. Training score lies.', run: function (a) {
        tone(a, ids(TR, 'g'), 'green');
        a.later(700, function () {
          TE.forEach(function (i, j) { tone(a, 'g' + i, TE_BAD.indexOf(j) >= 0 ? 'red' : 'green'); });
          a.show('why');
        });
      }, wait: 3200 },
      { line: 12, say: '5-fold CV: cut the 80 training rows into 5 folds of 16. Train on 4 folds, score the 5th.', run: function (a) {
        a.hide('why lb-tr'); a.add(ids(TE, 'g'), 'ds2-lock'); tone(a, ids(TE, 'g'), 'gray');
        a.show('fl0 fl1 fl2 fl3 fl4 cvc'); foldState(a, 0);
      }, wait: 2800 },
      { line: [12, 13], say: 'Each fold takes one turn as validation → 5 scores, mean <b>0.85 ± 0.064</b>.', run: function (a) {
        [1, 2, 3, 4].forEach(function (f, k) { a.later(k * 750, function () { foldState(a, f); }); });
        a.later(3000, function () {
          a.rm('cv4 fl4', 'ds2-cur'); tone(a, ids(TR, 'g'), 'blue');
          a.show('cvm'); a.add('cvm', 'ds2-cur');
        });
      }, wait: 4600 },
      { line: [23, 24, 25, 26, 27, 28, 29], say: 'Now vary complexity. A degree-1 line <b>underfits</b>: high error on train <i>and</i> validation.', run: function (a) {
        a.hide('grid cvc'); a.show('fitp errp'); a.draw('etr eva');
        degState(a, 1, 'red');
      }, wait: 2900 },
      { line: [25, 29], say: 'Degree 3 follows the real shape: validation error is lowest — the <b>sweet spot</b>.', run: function (a) {
        degState(a, 3, 'green');
      }, wait: 2600 },
      { line: [25, 28, 29], say: 'Degree 9 threads every training point (train error ≈ 0) but swings between them: validation error climbs — <b>overfit</b>.', run: function (a) {
        degState(a, 9, 'red');
      }, wait: 3100 },
      { say: 'Choose the complexity where validation error bottoms out.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Model Evaluation ======================= */
  var POS = [0.36, 0.44, 0.56, 0.63, 0.71, 0.79, 0.86, 0.94];
  var NEG = [0.02, 0.08, 0.14, 0.20, 0.26, 0.32, 0.37, 0.42, 0.47, 0.53, 0.61, 0.76];
  var ssx = function (p) { return 70 + 370 * p; };
  var counts = function (t) {
    var tp = POS.filter(function (p) { return p >= t; }).length, fp = NEG.filter(function (p) { return p >= t; }).length;
    var c = { t: t, TP: tp, FN: POS.length - tp, FP: fp, TN: NEG.length - fp };
    c.acc = (c.TP + c.TN) / 20; c.P = c.TP / (c.TP + c.FP); c.R = c.TP / (c.TP + c.FN); c.F1 = 2 * c.P * c.R / (c.P + c.R);
    return c;
  };
  var AUCP = 0;
  POS.forEach(function (p) { NEG.forEach(function (q) { AUCP += p > q ? 1 : p === q ? 0.5 : 0; }); });
  var AUC = AUCP / (POS.length * NEG.length);
  var ROC = (function () {
    var all = POS.map(function (p) { return [p, 1]; }).concat(NEG.map(function (p) { return [p, 0]; }))
      .sort(function (p, q) { return q[0] - p[0]; });
    var tp = 0, fp = 0, pts = [[0, 0]];
    all.forEach(function (e) { if (e[1]) tp++; else fp++; pts.push([fp / NEG.length, tp / POS.length]); });
    return pts;
  })();
  var rx = function (f) { return 60 + 150 * f; };
  var ry = function (t) { return 160 - 150 * t; };
  var rocD = poly(ROC.map(function (p) { return [rx(p[0]), ry(p[1])]; }));
  var mrow = function (k, name) {
    return '<div class="ds2-mrow" id="mr' + k + '"><i>' + name + '</i><span id="mf' + k + '"></span>' +
      '<div class="ds2-meter"><u id="mb' + k + '"></u></div><b id="mv' + k + '"></b></div>';
  };
  var cell = function (k, name, t) { return '<div class="ds2-cc ' + t + '" id="c' + k + '"><b id="n' + k + '">0</b><i>' + name + '</i></div>'; };
  var thrState = function (a, t) {
    var c = counts(t), x = ssx(t);
    a.move('thr', x - 1, 18); a.move('thr-l', x - 34, 0); a.text('thr-l', 't = ' + t);
    a.css('zone', 'left', x + 'px'); a.css('zone', 'width', (452 - x) + 'px');
    POS.forEach(function (p, k) { a[p >= t ? 'add' : 'rm']('dp' + k, 'ds2-pp'); });
    NEG.forEach(function (p, k) { a[p >= t ? 'add' : 'rm']('dn' + k, 'ds2-pp'); });
    return c;
  };
  var showCounts = function (a, c) { ['TN', 'FP', 'FN', 'TP'].forEach(function (k) { a.set('n' + k, String(c[k])); }); };
  var showMetrics = function (a, c) {
    a.set('met-h', 'metrics @ t = ' + c.t);
    var f = ['(' + c.TP + ' + ' + c.TN + ') / 20', c.TP + ' / (' + c.TP + ' + ' + c.FP + ')', c.TP + ' / (' + c.TP + ' + ' + c.FN + ')', '2PR / (P + R)'];
    [c.acc, c.P, c.R, c.F1].forEach(function (v, k) {
      a.text('mf' + k, f[k]); a.set('mv' + k, v.toFixed(2)); a.css('mb' + k, 'width', (v * 100).toFixed(1) + '%');
    });
  };
  S.push({
    id: 'model-evaluation', title: 'Model Evaluation', pillar: 'Evaluate', file: 'evaluate.py',
    tag: 'Count the model\'s right and wrong calls — then choose the metric that matches <b>what a mistake costs</b>.',
    code: [
      'import numpy as np',
      'from sklearn.metrics import (',
      '    confusion_matrix, accuracy_score,',
      '    precision_score, recall_score,',
      '    f1_score, roc_auc_score)',
      '',
      'proba = model.predict_proba(X_te)[:, 1]',
      'y_pred = (proba >= 0.5).astype(int)',
      'confusion_matrix(y_te, y_pred)',
      '# [[TN, FP], [FN, TP]] -> [[9, 3], [2, 6]]',
      'accuracy_score(y_te, y_pred)   # 0.75',
      'precision_score(y_te, y_pred)  # 0.67',
      'recall_score(y_te, y_pred)     # 0.75',
      'f1_score(y_te, y_pred)         # 0.71',
      '',
      '# imbalanced: 990 zeros, 10 ones',
      'zeros = np.zeros(1000)  # "always 0"',
      'accuracy_score(y_big, zeros)   # 0.99',
      'recall_score(y_big, zeros)     # 0.0',
      '',
      'y_pred = (proba >= 0.3).astype(int)',
      'y_pred = (proba >= 0.7).astype(int)',
      'roc_auc_score(y_te, proba)     # 0.85'
    ].join('\n'),
    html: svg() +
      I('strip', 30, 40,
        lsvg(470, 160, '<path class="ds2-axis" d="M ' + ssx(0) + ' 104 L ' + (ssx(1) + 6) + ' 104"/>') +
        ch('zone', ssx(0.5), 22, '', 'ds2-zone hidden', 'width:' + (452 - ssx(0.5)) + 'px;height:76px;') +
        ch('', 0, 34, 'actual 1', 'ds2-axl purple') + ch('', 0, 72, 'actual 0', 'ds2-axl') +
        [0, 0.25, 0.5, 0.75, 1].map(function (p) { return tick(ssx(p), 110, p, 36); }).join('') +
        ch('', 255, 130, 'predicted probability of class 1', 'ds2-axl', 'transform:translateX(-50%);') +
        POS.map(function (p, k) { return cdot('dp' + k, ssx(p), 42, 16, 'purple hidden'); }).join('') +
        NEG.map(function (p, k) { return cdot('dn' + k, ssx(p), 80, 16, 'gray hidden'); }).join('') +
        ch('thr', ssx(0.5) - 1, 18, '', 'ds2-thr hidden') +
        ch('thr-l', ssx(0.5) - 34, 0, 't = 0.5', 'ds2-thrl hidden'),
        { w: 470, h: 160, cls: 'hidden' }) +
      I('cm', 516, 46, '<div class="ds2-cm">' +
        '<span></span><span class="ds2-cmh">pred 0</span><span class="ds2-cmh">pred 1</span>' +
        '<span class="ds2-cmr">actual 0</span>' + cell('TN', 'TN', 'green') + cell('FP', 'FP', 'red') +
        '<span class="ds2-cmr">actual 1</span>' + cell('FN', 'FN', 'red') + cell('TP', 'TP', 'green') +
        '</div>', { cls: 'hidden' }) +
      I('met', 30, 214, '<div class="hd" id="met-h">metrics @ t = 0.5</div>' +
        mrow(0, 'accuracy') + mrow(1, 'precision') + mrow(2, 'recall') + mrow(3, 'F1'), { w: 470, cls: 'card blue hidden' }) +
      I('trap', 516, 236, '<div class="hd">always predict 0</div>' +
        '<div class="field"><i>data</i><b>990 × 0 · 10 × 1</b></div>' +
        '<div class="field"><i>accuracy</i><b>990/1000 = 0.99</b></div>' +
        '<div class="field"><i>recall</i><b>0/10 = 0.00</b></div>', { w: 250, cls: 'card red hidden' }) +
      I('roc', 30, 204, lsvg(470, 176,
        '<path class="ds2-axis" d="M 60 160 L 216 160 M 60 164 L 60 4"/>' +
        '<path class="ds2-diag" d="M 60 160 L 210 10"/>' +
        '<path id="roca" class="ds2-area ds2-off" d="' + rocD + ' L ' + rx(1) + ' ' + ry(0) + ' Z"/>' +
        wire('rocp', rocD, { cls: 'ds2-roc', marker: 'none' })) +
        ch('', 0, 2, 'TPR', 'ds2-axl') + ch('', 220, 152, 'FPR', 'ds2-axl') +
        tick(48, 154, 0, 16) + tick(48, 4, 1, 16) + tick(rx(1), 168, 1, 16) +
        [0.7, 0.5, 0.3].map(function (t, k) {
          var c = counts(t), x = rx(c.FP / 12), y = ry(c.R);
          return ch('rt' + k, x - 5, y - 5, '', 'ds2-dot amber hidden', 'width:10px;height:10px;') +
            ch('rl' + k, x + 7, y + 2, String(t), 'ds2-tick ds2-rl hidden');
        }).join('') +
        ch('auc', 268, 34, '<div class="hd">AUC = ' + AUC.toFixed(2) + '</div>' +
          '<div class="field"><i>pairs right</i><b>' + AUCP + ' / ' + (POS.length * NEG.length) + '</b></div>' +
          '<div class="field"><i>coin flip</i><b>0.50</b></div>', 'card green ds2-nw hidden', 'width:212px;'),
        { w: 470, h: 176, cls: 'hidden' }) +
      moral(394, 'Choose the metric and threshold that match the cost of each mistake'),
    steps: [
      { line: 6, say: 'The model gives each of 20 test rows a probability; colour shows the <b>true</b> class.', run: function (a) {
        a.show('strip');
        POS.forEach(function (_, k) { a.later(k * 60, function () { a.show('dp' + k); }); });
        NEG.forEach(function (_, k) { a.later(k * 60, function () { a.show('dn' + k); }); });
      }, wait: 2300 },
      { line: 7, say: 'Threshold <b>0.5</b>: every row to its right is <b>predicted positive</b>.', run: function (a) {
        a.show('thr thr-l zone'); thrState(a, 0.5);
      }, wait: 2200 },
      { line: [8, 9], say: 'Tally predicted vs actual: <b>TP 6</b>, FP 3, FN 2, <b>TN 9</b>.', run: function (a) {
        var c = counts(0.5);
        a.show('cm');
        POS.forEach(function (p, k) { a.later(150 + k * 50, function () { a.send('dp' + k, p >= 0.5 ? 'cTP' : 'cFN', '', p >= 0.5 ? 'ok' : 'bad'); }); });
        NEG.forEach(function (p, k) { a.later(150 + k * 50, function () { a.send('dn' + k, p >= 0.5 ? 'cFP' : 'cTN', '', p >= 0.5 ? 'bad' : 'ok'); }); });
        a.later(1500, function () { showCounts(a, c); });
      }, wait: 2900 },
      { line: [10, 11, 12, 13], say: 'Accuracy 15/20 = 0.75 · precision 6/9 = 0.67 · recall 6/8 = 0.75 · F1 = 0.71.', run: function (a) {
        a.show('met'); showMetrics(a, counts(0.5));
      }, wait: 3000 },
      { line: [15, 16, 17, 18], say: 'The accuracy trap: with 990 negatives, “always 0” scores <b>0.99</b> accuracy — and catches no positives.', run: function (a) {
        a.show('trap'); a.add('trap', 'glow');
      }, wait: 3200 },
      { line: 20, say: 'Lower the threshold to 0.3: recall rises to <b>1.00</b>, precision falls to 0.53.', run: function (a) {
        a.rm('trap', 'glow'); a.hide('trap');
        var c = thrState(a, 0.3); showCounts(a, c); showMetrics(a, c);
      }, wait: 2900 },
      { line: 21, say: 'Raise it to 0.7: precision <b>0.80</b>, recall drops to 0.50. Every threshold is a trade-off.', run: function (a) {
        var c = thrState(a, 0.7); showCounts(a, c); showMetrics(a, c);
      }, wait: 2900 },
      { line: 22, say: 'The ROC curve sweeps every threshold. <b>AUC = ' + AUC.toFixed(2) + '</b>: ' + AUCP + ' of 96 positive/negative pairs are ranked correctly.', run: function (a) {
        a.hide('met'); a.show('roc'); a.draw('rocp');
        a.later(700, function () { a.rm('roca', 'ds2-off'); a.show('rt0 rt1 rt2 rl0 rl1 rl2'); });
        a.later(1100, function () { a.show('auc'); });
      }, wait: 3400 },
      { say: 'Accuracy alone can hide a useless model; look at the whole matrix.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.DATASCI_SCENES = S;
})();
