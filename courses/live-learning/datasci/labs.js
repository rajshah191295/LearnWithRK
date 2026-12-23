/* Data Science track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Every number is computed live from the learner's input; nothing is pre-recorded. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;
  var C = { red: '#D3261F', blue: '#3B7DD8', amber: '#E8962E', purple: '#9B5FC0', teal: '#0FA38F', green: '#2E9E4F' };
  var INK = 'var(--text)', MUTED = 'var(--muted)', LINE = 'var(--line-strong)';

  /* small SVG kit: style-based fill / size so the theme (light / dark) always applies */
  function kit(L) {
    var K = {};
    K.g = function (p) { return L.svg('g', {}, p); };
    K.clr = function (g) { while (g.firstChild) g.removeChild(g.firstChild); };
    K.t = function (g, x, y, s, o) {
      o = o || {};
      var e = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'start' }, g);
      e.textContent = s;
      e.style.fontSize = (o.fs || 15) + 'px';
      e.style.fill = o.fill || INK;
      if (o.w) e.style.fontWeight = o.w;
      if (o.mono) e.style.fontFamily = 'var(--mono)';
      return e;
    };
    K.r = function (g, x, y, w, h, fill, o) {
      o = o || {};
      var e = L.svg('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx == null ? 4 : o.rx }, g);
      e.style.fill = fill;
      if (o.op != null) e.style.opacity = o.op;
      if (o.stroke) { e.style.stroke = o.stroke; e.style.strokeWidth = o.sw || 1.5; }
      return e;
    };
    K.l = function (g, x1, y1, x2, y2, stroke, o) {
      o = o || {};
      var e = L.svg('line', { x1: x1, y1: y1, x2: x2, y2: y2 }, g);
      e.style.stroke = stroke; e.style.strokeWidth = o.sw || 2;
      if (o.dash) e.style.strokeDasharray = o.dash;
      return e;
    };
    K.c = function (g, x, y, r, fill, o) {
      o = o || {};
      var e = L.svg('circle', { cx: x, cy: y, r: r }, g);
      e.style.fill = fill;
      if (o.stroke) { e.style.stroke = o.stroke; e.style.strokeWidth = o.sw || 2; }
      if (o.op != null) e.style.opacity = o.op;
      return e;
    };
    K.p = function (g, d, stroke, o) {
      o = o || {};
      var e = L.svg('path', { d: d }, g);
      e.style.fill = o.fill || 'none'; e.style.stroke = stroke; e.style.strokeWidth = o.sw || 2.5;
      e.style.strokeLinejoin = 'round';
      if (o.dash) e.style.strokeDasharray = o.dash;
      if (o.op != null) e.style.opacity = o.op;
      return e;
    };
    return K;
  }
  var fx = function (v, d) { return (v < 0 ? '−' : '') + Math.abs(v).toFixed(d == null ? 2 : d); };
  var pct = function (v) { return (v * 100).toFixed(1) + '%'; };
  var sum = function (a) { return a.reduce(function (s, v) { return s + v; }, 0); };
  var mean = function (a) { return a.length ? sum(a) / a.length : 0; };
  /* pandas-style quantile (linear interpolation) */
  var quant = function (a, q) {
    var s = a.slice().sort(function (x, y) { return x - y; }), p = (s.length - 1) * q, lo = Math.floor(p), hi = Math.ceil(p);
    return s[lo] + (s[hi] - s[lo]) * (p - lo);
  };
  var normal = function (r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  /* ---------------- 1. Data cleaning: missing values + an outlier ---------------- */
  LABS['data-cleaning'] = {
    title: 'Clean the age column yourself',
    goal: 'Choose how to treat the missing values and the 250-year-old. Watch what each choice does to the mean.',
    h: 345,
    build: function (L) {
      var K = kit(L);
      var RAW = [23, 31, null, 27, 250, 35, null, 29, 41, 33, 26, null];
      var g = K.g();
      var miss = L.select({ label: 'Missing values (NaN)', options: [['drop', 'Drop rows'], ['mean', 'Fill mean'], ['median', 'Fill median']], value: 'mean' });
      var out = L.select({ label: 'Outlier (age 250)', options: [['keep', 'Keep'], ['cap', 'Cap at IQR fence'], ['drop', 'Drop row']], value: 'keep' });
      var oRows = L.out('Rows left'), oFill = L.out('Fill value'), oMean = L.out('Mean age'), oMed = L.out('Median age');
      L.on(function () {
        K.clr(g);
        var known = RAW.filter(function (v) { return v !== null; });
        var q1 = quant(known, 0.25), q3 = quant(known, 0.75), fence = q3 + 1.5 * (q3 - q1);
        /* step 1: outliers, step 2: missing values (filled from what is left) */
        var cells = RAW.map(function (v) { return { raw: v, v: v, st: v === null ? 'nan' : 'ok' }; });
        cells.forEach(function (c) {
          if (c.raw !== null && c.raw > fence) {
            if (out.value === 'cap') { c.v = Math.round(fence * 10) / 10; c.st = 'cap'; }
            else if (out.value === 'drop') c.st = 'drop';
            else c.st = 'out';
          }
        });
        var base = cells.filter(function (c) { return c.st !== 'drop' && c.st !== 'nan'; }).map(function (c) { return c.v; });
        var fill = miss.value === 'mean' ? mean(base) : miss.value === 'median' ? quant(base, 0.5) : null;
        cells.forEach(function (c) {
          if (c.st !== 'nan') return;
          if (miss.value === 'drop') c.st = 'drop'; else { c.v = fill; c.st = 'fill'; }
        });
        var col = { ok: C.blue, out: C.red, cap: C.purple, fill: C.amber, drop: LINE };
        K.t(g, 20, 30, 'df["age"]', { mono: true, fs: 15, w: 700, fill: MUTED });
        cells.forEach(function (c, i) {
          var x = 20 + i * 64, y = 44;
          K.r(g, x, y, 58, 52, col[c.st], { rx: 8, op: c.st === 'drop' ? 0.35 : 0.18, stroke: col[c.st], sw: 2 });
          var label = c.st === 'nan' ? 'NaN' : c.st === 'drop' ? (c.raw === null ? 'NaN' : String(c.raw)) : fx(c.v, c.v % 1 ? 1 : 0);
          var tx = K.t(g, x + 29, y + 32, label, { a: 'middle', fs: 16, w: 700, mono: true, fill: c.st === 'drop' ? MUTED : INK });
          if (c.st === 'drop') tx.style.textDecoration = 'line-through';
        });
        /* legend */
        [['ok', 'original'], ['fill', 'filled'], ['out', 'outlier'], ['cap', 'capped'], ['drop', 'dropped']].forEach(function (e, i) {
          K.r(g, 20 + i * 130, 116, 14, 14, col[e[0]], { rx: 3 });
          K.t(g, 40 + i * 130, 128, e[1], { fs: 14, fill: MUTED });
        });
        /* strip plot */
        var kept = cells.filter(function (c) { return c.st !== 'drop'; }).map(function (c) { return c.v; });
        var mx = Math.max(60, Math.max.apply(null, kept)) * 1.08;
        var X0 = 40, X1 = 760, Y = 300, sx = function (v) { return X0 + v / mx * (X1 - X0); };
        K.l(g, X0, Y, X1, Y, MUTED, { sw: 2 });
        var step = mx > 150 ? 50 : 10;
        for (var tk = 0; tk <= mx; tk += step) { K.l(g, sx(tk), Y, sx(tk), Y + 6, MUTED, { sw: 1 }); K.t(g, sx(tk), Y + 24, String(tk), { a: 'middle', fs: 14, fill: MUTED }); }
        var stack = {};
        cells.forEach(function (c) {
          if (c.st === 'drop') return;
          var k = Math.round(sx(c.v) / 10); stack[k] = (stack[k] || 0) + 1;
          K.c(g, sx(c.v), Y - 12 - (stack[k] - 1) * 20, 9, col[c.st], { stroke: 'var(--surface)', sw: 2 });
        });
        var m = mean(kept), md = quant(kept, 0.5);
        var mR = m >= md;
        K.l(g, sx(m), 158, sx(m), Y, C.red, { dash: '6 4' });
        K.t(g, sx(m) + (mR ? 6 : -6), 172, 'mean ' + m.toFixed(1), { a: mR ? 'start' : 'end', fs: 15, w: 700, fill: C.red });
        K.l(g, sx(md), 182, sx(md), Y, C.teal);
        K.t(g, sx(md) + (mR ? -6 : 6), 196, 'median ' + md.toFixed(1), { a: mR ? 'end' : 'start', fs: 15, w: 700, fill: C.teal });
        oRows.set(kept.length + ' / 12', kept.length < 10 ? 'warn' : '');
        oFill.set(fill == null ? '—' : fill.toFixed(1), fill != null && fill > 40 ? 'bad' : '');
        oMean.set(m.toFixed(1), m > 45 ? 'bad' : 'good'); oMed.set(md.toFixed(1));
        if (out.value === 'keep' && miss.value === 'mean')
          L.say('The outlier is still there, so the <b>fill value is ' + fill.toFixed(1) + '</b> — every NaN becomes an older person than anyone real. Fix outliers <b>before</b> imputing.');
        else if (miss.value === 'drop')
          L.say('Dropping NaN rows throws away <b>' + (12 - kept.length) + ' rows</b> of other columns too. Fine for a few rows, costly when many are missing.');
        else if (out.value === 'keep')
          L.say('The median fill (' + fill.toFixed(1) + ') ignores the outlier — but the mean of the column is still dragged to <b>' + m.toFixed(1) + '</b>.');
        else
          L.say('Outlier handled first, then NaN filled from clean data: mean <b>' + m.toFixed(1) + '</b> and median <b>' + md.toFixed(1) + '</b> now agree.');
      });
    }
  };

  /* ---------------- 2. Pandas: filter → groupby → aggregate ---------------- */
  LABS['pandas-dataframes'] = {
    title: 'Build a groupby query',
    goal: 'Filter rows, pick a group column and an aggregation. The table and the result update together.',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var DF = [
        ['Pune', 'Tea', 4, 40], ['Delhi', 'Bread', 2, 35], ['Pune', 'Milk', 6, 28], ['Mumbai', 'Tea', 1, 40],
        ['Delhi', 'Tea', 5, 40], ['Mumbai', 'Bread', 3, 35], ['Pune', 'Bread', 2, 35], ['Delhi', 'Milk', 7, 28],
        ['Mumbai', 'Milk', 4, 28], ['Pune', 'Tea', 3, 40]
      ];
      var g = K.g();
      var minU = L.slider({ label: 'Filter: units ≥', min: 1, max: 7, value: 1 });
      var by = L.select({ label: 'Group by', options: [['0', 'city'], ['1', 'product']], value: '0' });
      var col = L.select({ label: 'Column', options: [['units', 'units'], ['revenue', 'revenue']], value: 'units' });
      var agg = L.select({ label: 'Aggregation', options: [['sum', 'sum'], ['mean', 'mean'], ['count', 'count']], value: 'sum' });
      var oRows = L.out('Rows kept'), oGroups = L.out('Groups');
      L.on(function () {
        K.clr(g);
        var cols = [['city', 80], ['product', 86], ['units', 60], ['price', 60], ['revenue', 82]];
        var x0 = 14, y0 = 30;
        var cx = x0;
        cols.forEach(function (c) { K.t(g, cx + 6, y0, c[0], { fs: 14, w: 700, fill: MUTED, mono: true }); cx += c[1]; });
        var kept = [];
        DF.forEach(function (r, i) {
          var ok = r[2] >= minU.value, y = y0 + 10 + i * 28;
          var row = [r[0], r[1], r[2], r[3], r[2] * r[3]];
          if (ok) kept.push(row);
          K.r(g, x0, y, 368, 24, ok ? C.blue : LINE, { rx: 5, op: ok ? 0.1 : 0.12 });
          cx = x0;
          row.forEach(function (v, j) {
            var hi = (j === +by.value && ok) || (j === (col.value === 'units' ? 2 : 4) && ok);
            var t = K.t(g, cx + 6, y + 17, String(v), { fs: 14, mono: true, w: hi ? 700 : 400, fill: ok ? (hi ? C.blue : INK) : MUTED });
            if (!ok) t.style.opacity = 0.5;
            cx += cols[j][1];
          });
        });
        /* groupby */
        var groups = {};
        kept.forEach(function (r) {
          var k = r[+by.value]; (groups[k] = groups[k] || []).push(col.value === 'units' ? r[2] : r[4]);
        });
        var keys = Object.keys(groups).sort();
        var vals = keys.map(function (k) { var a = groups[k]; return agg.value === 'sum' ? sum(a) : agg.value === 'mean' ? mean(a) : a.length; });
        var mx = Math.max.apply(null, vals.concat([1]));
        var bx = 420, bw = 360;
        K.t(g, bx, y0, '.groupby("' + (by.value === '0' ? 'city' : 'product') + '")["' + col.value + '"].' + agg.value + '()', { fs: 14, mono: true, w: 700, fill: C.purple });
        keys.forEach(function (k, i) {
          var y = 60 + i * 76, w = vals[i] / mx * (bw - 110);
          K.t(g, bx, y + 22, k, { fs: 16, w: 700 });
          K.r(g, bx, y + 32, w, 26, C.purple, { rx: 5 });
          K.t(g, bx + w + 8, y + 51, agg.value === 'mean' ? vals[i].toFixed(1) : String(vals[i]), { fs: 16, w: 700, mono: true });
        });
        if (!keys.length) K.t(g, bx, 90, 'No rows survive the filter', { fs: 16, fill: MUTED });
        oRows.set(kept.length + ' / 10'); oGroups.set(keys.length);
        L.say('<code>df[df.units >= ' + minU.value + '].groupby("' + (by.value === '0' ? 'city' : 'product') + '")["' + col.value + '"].' + agg.value + '()</code> — split rows into groups, apply <b>' + agg.value + '</b> to each, combine.');
      });
    }
  };

  /* ---------------- 3. EDA: histogram bins vs box plot ---------------- */
  LABS['eda-visualization'] = {
    title: 'Find the hidden second peak',
    goal: '300 delivery times. Change the number of bins and the chart type — which views reveal the two groups?',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var r = L.rand(7), data = [];
      for (var i = 0; i < 300; i++) data.push(i < 180 ? 25 + 4 * normal(r) : 45 + 5 * normal(r));
      var lo = 5, hi = 65;
      var g = K.g();
      var bins = L.slider({ label: 'Histogram bins', min: 2, max: 60, value: 4 });
      var view = L.select({ label: 'Chart', options: [['hist', 'Histogram'], ['box', 'Box plot'], ['both', 'Both']], value: 'hist' });
      var oPk = L.out('Peaks seen'), oMean = L.out('Mean'), oMed = L.out('Median'), oSd = L.out('Std dev');
      var X0 = 50, X1 = 770, sx = function (v) { return X0 + (v - lo) / (hi - lo) * (X1 - X0); };
      L.on(function () {
        K.clr(g);
        var n = bins.value, w = (hi - lo) / n, cnt = [];
        for (var b = 0; b < n; b++) cnt.push(0);
        data.forEach(function (v) { var k = Math.floor((v - lo) / w); if (k >= 0 && k < n) cnt[k]++; });
        var showH = view.value !== 'box', showB = view.value !== 'hist';
        var base = showB && showH ? 215 : 280, top = 30, mx = Math.max.apply(null, cnt);
        K.l(g, X0, 290, X1, 290, MUTED, { sw: 1.5 });
        for (var t = 10; t <= 60; t += 10) K.t(g, sx(t), 312, t + ' min', { a: 'middle', fs: 14, fill: MUTED });
        var peaks = 0;
        if (showH) {
          cnt.forEach(function (c, k) {
            var hgt = c / mx * (base - top);
            K.r(g, sx(lo + k * w) + 1, base - hgt, (X1 - X0) / n - 2, hgt, C.blue, { rx: 2 });
            var left = k ? cnt[k - 1] : -1, right = k < n - 1 ? cnt[k + 1] : -1;
            if (c > left && c >= right && c > mx * 0.15) peaks++;
          });
        }
        var q1 = quant(data, 0.25), q2 = quant(data, 0.5), q3 = quant(data, 0.75), iq = q3 - q1;
        var wl = Math.max(Math.min.apply(null, data), q1 - 1.5 * iq), wh = Math.min(Math.max.apply(null, data), q3 + 1.5 * iq);
        if (showB) {
          var by = showH ? 252 : 160, bh = 40;
          K.l(g, sx(wl), by, sx(q1), by, INK); K.l(g, sx(q3), by, sx(wh), by, INK);
          K.l(g, sx(wl), by - 12, sx(wl), by + 12, INK); K.l(g, sx(wh), by - 12, sx(wh), by + 12, INK);
          K.r(g, sx(q1), by - bh / 2, sx(q3) - sx(q1), bh, C.amber, { rx: 4, op: 0.35, stroke: C.amber, sw: 2 });
          K.l(g, sx(q2), by - bh / 2, sx(q2), by + bh / 2, INK, { sw: 3 });
        }
        var m = mean(data), sd = Math.sqrt(sum(data.map(function (v) { return (v - m) * (v - m); })) / 299);
        oMean.set(m.toFixed(1)); oMed.set(q2.toFixed(1)); oSd.set(sd.toFixed(1));
        oPk.set(showH ? String(peaks) : '?', showH ? (peaks === 2 ? 'good' : 'warn') : 'warn');
        if (!showH) L.say('A box plot shows only five numbers — the two delivery groups are <b>invisible</b>. Always look at the full distribution too.');
        else if (n < 7) L.say('With only <b>' + n + ' bins</b> the two groups blur into one hump. Add bins.');
        else if (n > 35) L.say('<b>' + n + ' bins</b>: each bar holds a handful of points, so random noise looks like extra peaks.');
        else L.say('Two clear peaks — around <b>25 min</b> and <b>45 min</b>. The mean (' + m.toFixed(1) + ') sits in the valley where almost no deliveries are.');
      });
    }
  };

  /* ---------------- 4. Feature engineering: a ring that no straight line can split ---------------- */
  LABS['feature-engineering'] = {
    title: 'Invent the feature that separates the classes',
    goal: 'Pick a feature and slide the threshold. One feature makes this problem easy.',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var r = L.rand(11), pts = [];
      for (var i = 0; i < 90; i++) {
        var inner = i < 40, a = r() * Math.PI * 2, rad = inner ? Math.sqrt(r()) * 0.95 : 1.3 + r() * 0.7;
        pts.push({ x: rad * Math.cos(a), y: rad * Math.sin(a), c: inner ? 1 : 0 });
      }
      var FEAT = {
        x: function (p) { return p.x; }, y: function (p) { return p.y; }, r2: function (p) { return p.x * p.x + p.y * p.y; }
      };
      var g = K.g();
      var feat = L.select({ label: 'Feature', options: [['x', 'x'], ['y', 'y'], ['r2', 'x² + y²']], value: 'x' });
      var thr = L.slider({ label: 'Threshold (position)', min: 0, max: 100, value: 50, fmt: function (v) { return v + '%'; } });
      var oAcc = L.out('Accuracy'), oBest = L.out('Best possible');
      var CX = 160, CY = 183, S = 75;
      L.on(function () {
        K.clr(g);
        var f = FEAT[feat.value], vals = pts.map(f);
        var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
        var t = lo + (hi - lo) * thr.value / 100;
        var acc = function (tt) {
          var a = 0, b = 0;
          pts.forEach(function (p, i) { var pr = vals[i] < tt ? 1 : 0; if (pr === p.c) a++; else b++; });
          return Math.max(a, b) / pts.length;
        };
        var best = 0;
        for (var k = 0; k <= 100; k++) best = Math.max(best, acc(lo + (hi - lo) * k / 100));
        var cur = acc(t);
        /* scatter */
        K.t(g, CX, 20, 'raw data (x, y)', { a: 'middle', fs: 15, w: 700, fill: MUTED });
        K.r(g, CX - 150, CY - 150, 300, 300, 'var(--surface)', { rx: 10, op: 0.6, stroke: LINE, sw: 1 });
        if (feat.value === 'x') K.l(g, CX + t * S, CY - 150, CX + t * S, CY + 150, C.amber, { sw: 3 });
        if (feat.value === 'y') K.l(g, CX - 150, CY + t * S, CX + 150, CY + t * S, C.amber, { sw: 3 });
        if (feat.value === 'r2' && t > 0) { var ci = K.c(g, CX, CY, Math.sqrt(t) * S, 'none', { stroke: C.amber, sw: 3 }); ci.style.fill = 'none'; }
        pts.forEach(function (p) { K.c(g, CX + p.x * S, CY + p.y * S, 6.5, p.c ? C.blue : C.red, { stroke: 'var(--surface)', sw: 1.5 }); });
        /* the 1-D view of the chosen feature */
        var X0 = 360, X1 = 780, sx = function (v) { return X0 + (v - lo) / (hi - lo) * (X1 - X0); };
        K.t(g, X0, 22, 'feature: ' + (feat.value === 'r2' ? 'x² + y²' : feat.value), { fs: 15, w: 700, fill: MUTED });
        K.t(g, X0, 80, 'blue class', { fs: 14, fill: C.blue, w: 700 });
        K.t(g, X0, 190, 'red class', { fs: 14, fill: C.red, w: 700 });
        pts.forEach(function (p, i) {
          var jit = ((i * 37) % 11) * 5;
          K.c(g, sx(vals[i]), (p.c ? 96 : 206) + jit, 6.5, p.c ? C.blue : C.red, { op: 0.85 });
        });
        K.l(g, sx(t), 60, sx(t), 290, C.amber, { sw: 3 });
        K.t(g, sx(t), 310, 'threshold ' + fx(t, 2), { a: 'middle', fs: 14, w: 700, fill: C.amber });
        oAcc.set(pct(cur), cur > 0.97 ? 'good' : cur < 0.7 ? 'bad' : 'warn');
        oBest.set(pct(best), best > 0.97 ? 'good' : 'warn');
        L.say(feat.value === 'r2'
          ? 'Distance from the centre <b>x² + y²</b> turns a ring into a single cut-off: up to <b>' + pct(best) + '</b> accuracy with one threshold.'
          : 'No threshold on <b>' + feat.value + '</b> alone can split a ring — best is ' + pct(best) + '. Try engineering a new feature.');
      });
    }
  };

  /* ---------------- 5. Cross-validation folds ---------------- */
  LABS['cross-validation'] = {
    title: 'Run K-fold cross-validation',
    goal: 'Change k and shuffling. Each row is one fold: red cells are held out, a line is fitted on the blue ones.',
    h: 360,
    build: function (L) {
      var K = kit(L);
      var N = 20, r0 = L.rand(5), X = [], Y = [];
      for (var i = 0; i < N; i++) { var x = i / (N - 1); X.push(x); Y.push(Math.sin(3 * x) + x + 0.15 * normal(r0)); }
      var seed = 3;
      var g = K.g();
      var k = L.slider({ label: 'k (folds)', min: 2, max: 10, value: 5 });
      var shuf = L.check({ label: 'Shuffle rows before splitting', value: true });
      L.button('New shuffle', function () { seed++; L.update(); });
      var oMean = L.out('CV error (MSE)'), oSd = L.out('± std across folds');
      L.on(function () {
        K.clr(g);
        var idx = []; for (var i = 0; i < N; i++) idx.push(i);
        if (shuf.value) { var r = L.rand(seed); for (var j = N - 1; j > 0; j--) { var q = Math.floor(r() * (j + 1)), tmp = idx[j]; idx[j] = idx[q]; idx[q] = tmp; } }
        var kk = k.value, fold = new Array(N);
        idx.forEach(function (row, pos) { fold[row] = Math.floor(pos * kk / N); });
        var scores = [];
        var rowH = Math.min(30, 280 / kk), cw = 26, x0 = 72;
        K.t(g, x0, 28, 'rows 1 … 20 (in time order)', { fs: 14, fill: MUTED });
        for (var f = 0; f < kk; f++) {
          var tr = [], te = [];
          for (i = 0; i < N; i++) (fold[i] === f ? te : tr).push(i);
          /* least-squares line on the training rows */
          var mx = mean(tr.map(function (i2) { return X[i2]; })), my = mean(tr.map(function (i2) { return Y[i2]; }));
          var sxy = 0, sxx = 0;
          tr.forEach(function (i2) { sxy += (X[i2] - mx) * (Y[i2] - my); sxx += (X[i2] - mx) * (X[i2] - mx); });
          var b = sxy / sxx, a = my - b * mx;
          var mse = mean(te.map(function (i2) { var e = Y[i2] - (a + b * X[i2]); return e * e; }));
          scores.push(mse);
          var y = 42 + f * (rowH + 2);
          K.t(g, 14, y + rowH / 2 + 5, 'F' + (f + 1), { fs: 14, w: 700, fill: MUTED });
          for (i = 0; i < N; i++) K.r(g, x0 + i * cw, y, cw - 3, rowH, fold[i] === f ? C.red : C.blue, { rx: 3, op: fold[i] === f ? 0.9 : 0.35 });
          var bw = Math.min(110, mse / 0.25 * 110);
          K.r(g, 610, y + 2, bw, rowH - 4, C.amber, { rx: 3 });
          K.t(g, 610 + bw + 6, y + rowH / 2 + 5, mse.toFixed(3), { fs: 14, mono: true });
        }
        K.t(g, 610, 28, 'test MSE per fold', { fs: 14, fill: MUTED });
        var m = mean(scores), sd = Math.sqrt(mean(scores.map(function (s) { return (s - m) * (s - m); })));
        oMean.set(m.toFixed(3), shuf.value ? 'good' : 'warn'); oSd.set(sd.toFixed(3));
        L.say(shuf.value
          ? 'Every row is tested exactly <b>once</b>; averaging ' + kk + ' scores gives a steadier estimate than one split.'
          : 'Without shuffling each fold is a <b>contiguous block</b> — the model must extrapolate to the edges, so error jumps (' + m.toFixed(3) + '). For time series that is exactly what you want to measure.');
      });
    }
  };

  /* ---------------- 6. Model evaluation: threshold → confusion matrix, PR, ROC ---------------- */
  LABS['model-evaluation'] = {
    title: 'Move the decision threshold',
    goal: 'Drag the amber line (or use the slider). 40 fraud cases hide among 200 transactions.',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var r = L.rand(21), S = [];
      for (var i = 0; i < 200; i++) {
        var pos = i < 40, s = (pos ? 0.68 : 0.36) + 0.14 * normal(r);
        S.push({ s: Math.max(0.01, Math.min(0.99, s)), y: pos ? 1 : 0 });
      }
      var g = K.g(), hg = K.g();
      var thr = L.slider({ label: 'Threshold', min: 0.05, max: 0.95, step: 0.01, value: 0.5, fmt: function (v) { return v.toFixed(2); } });
      var oP = L.out('Precision'), oR = L.out('Recall'), oF = L.out('F1'), oA = L.out('Accuracy');
      var X0 = 30, X1 = 420, BASE = 270, sx = function (v) { return X0 + v * (X1 - X0); };
      /* histograms (static) */
      var NB = 20, hp = [], hn = [];
      for (i = 0; i < NB; i++) { hp.push(0); hn.push(0); }
      S.forEach(function (p) { var k = Math.min(NB - 1, Math.floor(p.s * NB)); (p.y ? hp : hn)[k]++; });
      var mxh = Math.max.apply(null, hn.concat(hp));
      for (i = 0; i < NB; i++) {
        var bw = (X1 - X0) / NB;
        K.r(hg, sx(i / NB) + 1, BASE - hn[i] / mxh * 200, bw - 2, hn[i] / mxh * 200, C.blue, { rx: 2, op: 0.55 });
        K.r(hg, sx(i / NB) + 1, BASE - hp[i] / mxh * 200, bw - 2, hp[i] / mxh * 200, C.red, { rx: 2, op: 0.75 });
      }
      K.l(hg, X0, BASE, X1, BASE, MUTED, { sw: 1.5 });
      [0, 0.25, 0.5, 0.75, 1].forEach(function (v) { K.t(hg, sx(v), BASE + 22, v.toFixed(2), { a: 'middle', fs: 14, fill: MUTED }); });
      K.t(hg, X0, 312, 'model score →', { fs: 14, fill: MUTED });
      K.r(hg, X0, 20, 14, 14, C.blue, { rx: 3, op: 0.55 }); K.t(hg, X0 + 20, 32, 'normal', { fs: 14 });
      K.r(hg, X0 + 100, 20, 14, 14, C.red, { rx: 3 }); K.t(hg, X0 + 120, 32, 'fraud', { fs: 14 });
      /* ROC points (static curve) */
      var roc = [];
      for (var t = 1; t >= 0; t -= 0.01) {
        var tp = 0, fp = 0;
        S.forEach(function (p) { if (p.s >= t) { if (p.y) tp++; else fp++; } });
        roc.push([fp / 160, tp / 40]);
      }
      var RX = 640, RY = 60, RS = 140;
      var d = roc.map(function (pt, k) { return (k ? 'L' : 'M') + (RX + pt[0] * RS).toFixed(1) + ' ' + (RY + RS - pt[1] * RS).toFixed(1); }).join(' ');
      K.r(hg, RX, RY, RS, RS, 'none', { rx: 0, stroke: LINE, sw: 1 }).style.fill = 'none';
      K.l(hg, RX, RY + RS, RX + RS, RY, LINE, { sw: 1, dash: '4 4' });
      K.p(hg, d, C.green, { sw: 2.5 });
      K.t(hg, RX + RS / 2, RY - 12, 'ROC curve', { a: 'middle', fs: 14, w: 700, fill: MUTED });
      K.t(hg, RX + RS / 2, RY + RS + 22, 'false-positive rate', { a: 'middle', fs: 14, fill: MUTED });
      var line = L.svg('line', { y1: 40, y2: BASE });
      line.style.stroke = C.amber; line.style.strokeWidth = 4;
      L.drag(line, function (x) { thr.set(Math.max(0.05, Math.min(0.95, Math.round((x - X0) / (X1 - X0) * 100) / 100))); L.update(); }, { label: 'Threshold: left / right arrows' });
      L.on(function () {
        K.clr(g);
        var t = thr.value, tp = 0, fp = 0, fn = 0, tn = 0;
        S.forEach(function (p) { var pr = p.s >= t; if (pr && p.y) tp++; else if (pr) fp++; else if (p.y) fn++; else tn++; });
        line.setAttribute('x1', sx(t)); line.setAttribute('x2', sx(t));
        /* confusion matrix */
        var MX = 450, MY = 70, cs = 78;
        K.t(g, MX + cs, MY - 30, 'predicted', { a: 'middle', fs: 14, fill: MUTED });
        K.t(g, MX + cs / 2, MY - 8, 'fraud', { a: 'middle', fs: 14, fill: MUTED }); K.t(g, MX + cs * 1.5, MY - 8, 'normal', { a: 'middle', fs: 14, fill: MUTED });
        [[tp, 'TP', C.green], [fn, 'FN', C.red], [fp, 'FP', C.amber], [tn, 'TN', C.blue]].forEach(function (c, k) {
          var x = MX + (k % 2) * cs, y = MY + Math.floor(k / 2) * cs;
          K.r(g, x + 2, y + 2, cs - 4, cs - 4, c[2], { rx: 8, op: 0.2, stroke: c[2], sw: 2 });
          K.t(g, x + cs / 2, y + 36, String(c[0]), { a: 'middle', fs: 22, w: 800, mono: true });
          K.t(g, x + cs / 2, y + 58, c[1], { a: 'middle', fs: 14, w: 700, fill: c[2] });
        });
        K.t(g, MX, MY + 2 * cs + 22, 'rows: actual fraud / normal', { fs: 14, fill: MUTED });
        var fpr = fp / 160, tpr = tp / 40;
        K.c(g, RX + fpr * RS, RY + RS - tpr * RS, 9, C.amber, { stroke: 'var(--surface)', sw: 2 });
        var P = tp + fp ? tp / (tp + fp) : 0, R = tp / 40, F = P + R ? 2 * P * R / (P + R) : 0;
        oP.set(pct(P), P > 0.8 ? 'good' : P < 0.5 ? 'bad' : ''); oR.set(pct(R), R > 0.8 ? 'good' : R < 0.5 ? 'bad' : '');
        oF.set(F.toFixed(3)); oA.set(pct((tp + tn) / 200));
        L.say(t < 0.4 ? 'Low threshold: you catch <b>' + tp + ' of 40</b> frauds but flag ' + fp + ' innocent customers — high recall, poor precision.'
          : t > 0.62 ? 'High threshold: almost every alert is real (' + pct(P) + ' precision) but <b>' + fn + ' frauds slip through</b>.'
          : 'Balanced: the threshold trades missed fraud (FN ' + fn + ') against false alarms (FP ' + fp + '). Pick it from what each mistake <b>costs</b>.');
      });
    }
  };

  /* ---------------- 7. Hyperparameter tuning: degree × regularisation ---------------- */
  function solve(A, b) {
    var n = b.length, M = A.map(function (row, i) { return row.concat([b[i]]); });
    for (var c = 0; c < n; c++) {
      var p = c;
      for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      var t = M[c]; M[c] = M[p]; M[p] = t;
      for (r = c + 1; r < n; r++) { var f = M[r][c] / M[c][c]; for (var k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    var x = new Array(n);
    for (var i = n - 1; i >= 0; i--) { var s = M[i][n]; for (var j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
    return x;
  }
  function polyfit(X, Y, deg, lam) {
    var n = deg + 1, A = [], b = [];
    for (var i = 0; i < n; i++) { A.push(new Array(n).fill(0)); b.push(0); }
    X.forEach(function (x, k) {
      var u = 2 * x - 1, pw = [];
      for (var i2 = 0; i2 < n; i2++) pw.push(Math.pow(u, i2));
      for (i2 = 0; i2 < n; i2++) { b[i2] += pw[i2] * Y[k]; for (var j = 0; j < n; j++) A[i2][j] += pw[i2] * pw[j]; }
    });
    for (i = 1; i < n; i++) A[i][i] += lam;
    A[0][0] += 1e-9;
    var w = solve(A, b);
    return function (x) { var u = 2 * x - 1, s = 0; for (var i3 = 0; i3 < n; i3++) s += w[i3] * Math.pow(u, i3); return s; };
  }
  LABS['hyperparameter-tuning'] = {
    title: 'Tune degree and regularisation',
    goal: 'Raise the polynomial degree until it overfits, then add regularisation (λ). Or let grid search find the best pair.',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var r = L.rand(4), XT = [], YT = [], XV = [], YV = [];
      for (var i = 0; i < 14; i++) { var x = (i + r() * 0.8) / 14; XT.push(x); YT.push(Math.sin(2 * Math.PI * x) + 0.28 * normal(r)); }
      for (i = 0; i < 30; i++) { x = (i + 0.5) / 30; XV.push(x); YV.push(Math.sin(2 * Math.PI * x) + 0.28 * normal(r)); }
      var LAMS = [0, 1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 0.1, 1, 10];
      var g = K.g();
      var deg = L.slider({ label: 'Polynomial degree', min: 1, max: 12, value: 3 });
      var lam = L.slider({ label: 'Regularisation λ', min: 0, max: 8, value: 0, fmt: function (v) { return v ? '1e' + Math.log10(LAMS[v]).toFixed(0) : '0'; } });
      var oTr = L.out('Train MSE'), oVa = L.out('Validation MSE');
      var best = null;
      var mse = function (f, X, Y) { return mean(X.map(function (x2, k) { var e = Y[k] - f(x2); return e * e; })); };
      L.button('Grid search', function () {
        best = null;
        for (var d = 1; d <= 12; d++) for (var l = 0; l < LAMS.length; l++) {
          var v = mse(polyfit(XT, YT, d, LAMS[l]), XV, YV);
          if (!best || v < best.v) best = { d: d, l: l, v: v };
        }
        deg.set(best.d); lam.set(best.l); L.update();
      }, { primary: true });
      var P0 = 30, P1 = 430, PY = 170, sx = function (x2) { return P0 + x2 * (P1 - P0); }, sy = function (y) { return PY - y * 85; };
      L.on(function () {
        K.clr(g);
        var lm = LAMS[lam.value], f = polyfit(XT, YT, deg.value, lm);
        K.r(g, P0, 30, P1 - P0, 280, 'var(--surface)', { rx: 8, op: 0.5, stroke: LINE, sw: 1 });
        var d = '';
        for (var k = 0; k <= 200; k++) { var xx = k / 200, yy = Math.max(-1.75, Math.min(1.75, f(xx))); d += (k ? 'L' : 'M') + sx(xx).toFixed(1) + ' ' + sy(yy).toFixed(1); }
        K.p(g, d, C.purple, { sw: 3 });
        XV.forEach(function (x2, k2) { K.c(g, sx(x2), sy(YV[k2]), 5, C.teal, { op: 0.7 }); });
        XT.forEach(function (x2, k2) { K.c(g, sx(x2), sy(YT[k2]), 7, C.blue, { stroke: 'var(--surface)', sw: 2 }); });
        K.t(g, P0 + 10, 52, '● train', { fs: 14, w: 700, fill: C.blue }); K.t(g, P0 + 90, 52, '● validation', { fs: 14, w: 700, fill: C.teal });
        /* error vs degree at this λ */
        var Q0 = 480, Q1 = 780, QB = 290, QT = 50;
        var tr = [], va = [];
        for (var dd = 1; dd <= 12; dd++) { var ff = polyfit(XT, YT, dd, lm); tr.push(mse(ff, XT, YT)); va.push(mse(ff, XV, YV)); }
        var cap = 0.4, qx = function (dd2) { return Q0 + (dd2 - 1) / 11 * (Q1 - Q0); }, qy = function (v) { return QB - Math.min(v, cap) / cap * (QB - QT); };
        K.l(g, Q0, QB, Q1, QB, MUTED, { sw: 1.5 }); K.l(g, Q0, QT, Q0, QB, MUTED, { sw: 1.5 });
        K.p(g, tr.map(function (v, k3) { return (k3 ? 'L' : 'M') + qx(k3 + 1) + ' ' + qy(v); }).join(''), C.blue);
        K.p(g, va.map(function (v, k3) { return (k3 ? 'L' : 'M') + qx(k3 + 1) + ' ' + qy(v); }).join(''), C.teal);
        K.l(g, qx(deg.value), QT, qx(deg.value), QB, C.amber, { sw: 2, dash: '5 4' });
        K.t(g, Q0, 36, 'error vs degree (λ fixed)', { fs: 14, w: 700, fill: MUTED });
        K.t(g, Q0, QB + 22, '1', { fs: 14, fill: MUTED }); K.t(g, Q1, QB + 22, '12', { a: 'end', fs: 14, fill: MUTED });
        K.t(g, (Q0 + Q1) / 2, QB + 22, 'degree', { a: 'middle', fs: 14, fill: MUTED });
        var trm = mse(f, XT, YT), vam = mse(f, XV, YV);
        oTr.set(trm.toFixed(3)); oVa.set(vam.toFixed(3), vam < 0.12 ? 'good' : vam > 0.25 ? 'bad' : 'warn');
        var gap = vam - trm;
        if (best && best.d === deg.value && best.l === lam.value) L.say('Grid search tried <b>12 × 9 = 108</b> combinations and kept the lowest <b>validation</b> error: degree ' + best.d + ', λ = ' + (best.l ? LAMS[best.l] : 0) + '.');
        else if (deg.value <= 2) L.say('Degree ' + deg.value + ' is too simple to bend into a sine wave — <b>underfitting</b>: both errors are high.');
        else if (gap > 0.08) L.say('<b>Overfitting</b>: train error ' + trm.toFixed(3) + ' but validation ' + vam.toFixed(3) + '. Raise λ to tame the wiggles.');
        else L.say('Train and validation error are close — this model <b>generalises</b>. Hyperparameters are chosen on validation data, never on train.');
      });
    }
  };

  /* ---------------- 8. Imbalanced data ---------------- */
  LABS['imbalanced-data'] = {
    title: 'Watch accuracy lie on rare classes',
    goal: 'Shrink the rare class, then try class weights or oversampling. Compare accuracy with recall.',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var g = K.g();
      var frac = L.slider({ label: 'Rare class share', min: 1, max: 50, value: 5, fmt: function (v) { return v + '%'; } });
      var strat = L.select({ label: 'Training strategy', options: [['none', 'Plain'], ['weight', 'Class weights'], ['over', 'Oversample']], value: 'none' });
      var oAcc = L.out('Accuracy'), oRec = L.out('Rare recall'), oPrec = L.out('Rare precision'), oBase = L.out('“Always common”');
      L.on(function () {
        K.clr(g);
        var N = 1000, nr = Math.max(4, Math.round(N * frac.value / 100)), nc = N - nr;
        var r = L.rand(9), com = [], rare = [];
        for (var i = 0; i < nc; i++) com.push(normal(r));
        for (i = 0; i < nr; i++) rare.push(2.2 + normal(r));
        var train = rare;
        if (strat.value === 'over') { train = rare.slice(); var r2 = L.rand(13); while (train.length < nc) train.push(rare[Math.floor(r2() * nr)]); }
        var wR = strat.value === 'weight' ? nc / nr : 1;
        /* the "model": the cut-off that minimises (weighted) training errors */
        var bestT = 0, bestE = Infinity;
        for (var t = -2; t <= 6; t += 0.02) {
          var e = 0;
          com.forEach(function (v) { if (v >= t) e++; });
          train.forEach(function (v) { if (v < t) e += wR; });
          if (e < bestE) { bestE = e; bestT = t; }
        }
        var tp = rare.filter(function (v) { return v >= bestT; }).length, fp = com.filter(function (v) { return v >= bestT; }).length;
        var acc = (tp + nc - fp) / N, rec = tp / nr, prec = tp + fp ? tp / (tp + fp) : 0;
        /* draw histograms by count */
        var X0 = 40, X1 = 770, lo = -3.5, hi = 6, sx = function (v) { return X0 + (v - lo) / (hi - lo) * (X1 - X0); };
        var NB = 38, w = (hi - lo) / NB, hc = new Array(NB).fill(0), hr = new Array(NB).fill(0);
        com.forEach(function (v) { var k = Math.floor((v - lo) / w); if (k >= 0 && k < NB) hc[k]++; });
        rare.forEach(function (v) { var k = Math.floor((v - lo) / w); if (k >= 0 && k < NB) hr[k]++; });
        var mx = Math.max.apply(null, hc.concat(hr)), B = 270;
        for (var k = 0; k < NB; k++) {
          var bw = (X1 - X0) / NB - 2;
          K.r(g, sx(lo + k * w) + 1, B - hc[k] / mx * 220, bw, hc[k] / mx * 220, C.blue, { rx: 2, op: 0.5 });
          K.r(g, sx(lo + k * w) + 1, B - Math.max(hr[k] ? 2 : 0, hr[k] / mx * 220), bw, Math.max(hr[k] ? 2 : 0, hr[k] / mx * 220), C.red, { rx: 2, op: 0.9 });
        }
        K.l(g, X0, B, X1, B, MUTED, { sw: 1.5 });
        K.l(g, sx(bestT), 30, sx(bestT), B, C.amber, { sw: 3.5 });
        K.t(g, sx(bestT) + 8, 46, 'model cut-off', { fs: 14, w: 700, fill: C.amber });
        K.t(g, sx(bestT) + 8, 66, '→ predicts rare', { fs: 14, fill: C.amber });
        K.r(g, X0, 290, 14, 14, C.blue, { rx: 3, op: 0.5 }); K.t(g, X0 + 20, 302, 'common: ' + nc, { fs: 14 });
        K.r(g, X0 + 180, 290, 14, 14, C.red, { rx: 3 }); K.t(g, X0 + 200, 302, 'rare: ' + nr + (strat.value === 'over' ? ' (resampled to ' + train.length + ' for training)' : ''), { fs: 14 });
        oAcc.set(pct(acc), acc > 0.9 ? 'good' : ''); oRec.set(pct(rec), rec < 0.5 ? 'bad' : rec > 0.8 ? 'good' : 'warn');
        oPrec.set(pct(prec)); oBase.set(pct(nc / N));
        if (strat.value === 'none' && rec < 0.5) L.say('Accuracy <b>' + pct(acc) + '</b> looks great — yet the model finds only <b>' + pct(rec) + '</b> of the rare class. Doing nothing would score ' + pct(nc / N) + '.');
        else if (strat.value !== 'none') L.say('Rebalancing moves the cut-off left: rare recall rises to <b>' + pct(rec) + '</b>, accuracy drops to ' + pct(acc) + '. Judge with <b>recall / precision</b>, not accuracy.');
        else L.say('With ' + frac.value + '% rare rows the classes are balanced enough that accuracy and recall agree.');
      });
    }
  };

  /* ---------------- 9. SHAP for a linear model ---------------- */
  LABS['shap'] = {
    title: 'Explain one house-price prediction',
    goal: 'Change the house. Each bar is a SHAP value: how far that feature pushes the price from the average.',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var F = [
        { k: 'size', u: ' sq ft', w: 0.04, m: 1000, s: L.slider({ label: 'Size (sq ft)', min: 400, max: 2200, step: 50, value: 1400 }) },
        { k: 'bedrooms', u: '', w: 5, m: 2, s: L.slider({ label: 'Bedrooms', min: 1, max: 5, value: 3 }) },
        { k: 'age', u: ' yrs', w: -0.6, m: 15, s: L.slider({ label: 'Age (years)', min: 0, max: 50, value: 25 }) },
        { k: 'distance', u: ' km', w: -2.5, m: 8, s: L.slider({ label: 'Distance to centre (km)', min: 1, max: 25, value: 4 }) }
      ];
      var BASE = 20 + sum(F.map(function (f) { return f.w * f.m; }));
      var g = K.g();
      var oB = L.out('Average price E[f]'), oP = L.out('This house f(x)');
      L.on(function () {
        K.clr(g);
        var phis = F.map(function (f) { return f.w * (f.s.value - f.m); });
        var pred = BASE + sum(phis);
        var lo = Math.min(BASE, pred, 0), hi = BASE, run = BASE;
        phis.forEach(function (p) { run += p; lo = Math.min(lo, run); hi = Math.max(hi, run); });
        lo = Math.min(lo, 0); hi = hi * 1.08;
        var X0 = 200, X1 = 760, sx = function (v) { return X0 + (v - lo) / (hi - lo) * (X1 - X0); };
        K.t(g, 20, 40, 'E[f] average', { fs: 15, w: 700, fill: MUTED });
        K.r(g, sx(Math.min(0, BASE)), 26, Math.abs(sx(BASE) - sx(0)), 22, LINE, { rx: 4, op: 0.6 });
        K.t(g, sx(BASE) + 6, 43, '₹' + BASE.toFixed(1) + ' L', { fs: 14, w: 700 });
        run = BASE;
        F.forEach(function (f, i) {
          var y = 70 + i * 50, a = run, b = run + phis[i];
          K.t(g, 20, y + 20, f.k + ' = ' + f.s.value + f.u, { fs: 15, w: 700 });
          K.l(g, sx(a), y - 6, sx(a), y + 34, LINE, { sw: 1, dash: '3 3' });
          var col = phis[i] >= 0 ? C.red : C.blue;
          K.r(g, sx(Math.min(a, b)), y + 2, Math.max(3, Math.abs(sx(b) - sx(a))), 26, col, { rx: 4 });
          var lab = (phis[i] >= 0 ? '+' : '−') + Math.abs(phis[i]).toFixed(1);
          K.t(g, sx(Math.max(a, b)) + 6, y + 21, lab, { fs: 14, w: 700, mono: true, fill: col });
          run = b;
        });
        var y2 = 70 + 4 * 50 + 10;
        K.t(g, 20, y2 + 20, 'prediction', { fs: 15, w: 700, fill: C.purple });
        K.r(g, sx(Math.min(0, pred)), y2 + 4, Math.abs(sx(pred) - sx(0)), 24, C.purple, { rx: 4, op: 0.85 });
        K.t(g, sx(pred) + 6, y2 + 22, '₹' + pred.toFixed(1) + ' L', { fs: 15, w: 800 });
        oB.set('₹' + BASE.toFixed(1) + ' L'); oP.set('₹' + pred.toFixed(1) + ' L', pred > BASE ? 'good' : 'warn');
        var big = 0; phis.forEach(function (p, i) { if (Math.abs(p) > Math.abs(phis[big])) big = i; });
        L.say('The bars always add up: ' + BASE.toFixed(1) + ' ' + phis.map(function (p) { return (p >= 0 ? '+ ' : '− ') + Math.abs(p).toFixed(1); }).join(' ') + ' = <b>' + pred.toFixed(1) + '</b>. Biggest driver: <b>' + F[big].k + '</b>.');
      });
    }
  };
})();
