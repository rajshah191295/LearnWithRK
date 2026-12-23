/* Anomaly detection track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;
  /* ---- small local toolkit shared by the labs in this file ---- */
  var K = {};
  /* text with inline style (CSS would override plain fill / font-size attributes) */
  K.t = function (L, x, y, s, o, parent) {
    o = o || {};
    var st = 'font-size:' + (o.size || 14) + 'px;' + (o.weight ? 'font-weight:' + o.weight + ';' : '') +
      'fill:' + (o.fill || (o.dim ? 'var(--muted)' : 'var(--text)')) + ';' + (o.mono ? 'font-family:var(--mono);' : '');
    var e = L.svg('text', { x: x, y: y, 'text-anchor': o.anchor || 'start', style: st }, parent);
    e.textContent = s; return e;
  };
  K.setT = function (e, x, y, s) { if (x !== null) e.setAttribute('x', x); if (y !== null) e.setAttribute('y', y); if (s !== undefined) e.textContent = s; };
  K.attr = function (e, o) { for (var k in o) e.setAttribute(k, o[k]); return e; };
  K.path = function (pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); };
  /* axes frame: o = { x0, x1, y0, y1, xmin, xmax, ymin, ymax, xticks, yticks, xfmt, yfmt, xlabel, ylabel, grid } */
  K.axes = function (L, o) {
    var g = L.svg('g');
    var sx = function (v) { return o.x0 + (v - o.xmin) / (o.xmax - o.xmin) * (o.x1 - o.x0); };
    var sy = function (v) { return o.y1 - (v - o.ymin) / (o.ymax - o.ymin) * (o.y1 - o.y0); };
    (o.yticks || []).forEach(function (v) {
      if (o.grid !== false) L.svg('line', { x1: o.x0, x2: o.x1, y1: sy(v), y2: sy(v), style: 'stroke:var(--line);stroke-width:1' }, g);
      K.t(L, o.x0 - 8, sy(v) + 5, o.yfmt ? o.yfmt(v) : v, { anchor: 'end', dim: 1 }, g);
    });
    (o.xticks || []).forEach(function (v) {
      L.svg('line', { x1: sx(v), x2: sx(v), y1: o.y1, y2: o.y1 + 5, style: 'stroke:var(--muted)' }, g);
      K.t(L, sx(v), o.y1 + 21, o.xfmt ? o.xfmt(v) : v, { anchor: 'middle', dim: 1 }, g);
    });
    L.svg('line', { x1: o.x0, x2: o.x1, y1: o.y1, y2: o.y1, style: 'stroke:var(--muted);stroke-width:1.5' }, g);
    if (o.xlabel) K.t(L, o.x1, o.y1 - 8, o.xlabel, { anchor: 'end', dim: 1 }, g);
    if (o.ylabel) K.t(L, o.x0 + 6, o.y0 - 8, o.ylabel, { dim: 1 }, g);
    return { g: g, sx: sx, sy: sy, ix: function (px) { return o.xmin + (px - o.x0) / (o.x1 - o.x0) * (o.xmax - o.xmin); },
      iy: function (py) { return o.ymin + (o.y1 - py) / (o.y1 - o.y0) * (o.ymax - o.ymin); } };
  };
  K.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  K.sum = function (a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; };
  K.mean = function (a) { return K.sum(a) / a.length; };
  K.sd = function (a, ddof) { var m = K.mean(a), s = 0; a.forEach(function (v) { s += (v - m) * (v - m); }); return Math.sqrt(s / (a.length - (ddof === undefined ? 1 : ddof))); };
  K.sorted = function (a) { return a.slice().sort(function (p, q) { return p - q; }); };
  K.median = function (a) { var s = K.sorted(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  /* numpy-style linear-interpolated percentile, q in [0, 100] */
  K.pct = function (a, q) { var s = K.sorted(a), h = (s.length - 1) * q / 100, lo = Math.floor(h), hi = Math.ceil(h); return s[lo] + (s[hi] - s[lo]) * (h - lo); };
  K.gauss = function (rnd) { var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  K.pdf = function (x, m, s) { var z = (x - m) / s; return Math.exp(-0.5 * z * z) / (s * Math.sqrt(2 * Math.PI)); };
  K.erf = function (x) { /* Abramowitz–Stegun 7.1.26 */
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  };
  K.cdf = function (x, m, s) { return 0.5 * (1 + K.erf((x - (m || 0)) / ((s || 1) * Math.SQRT2))); };
  K.ppf = function (p, m, s) { /* inverse normal by bisection: plenty for a lab */
    var lo = -9, hi = 9;
    for (var i = 0; i < 80; i++) { var mid = (lo + hi) / 2; if (K.cdf(mid) < p) lo = mid; else hi = mid; }
    return (m || 0) + (s || 1) * (lo + hi) / 2;
  };
  K.fmt = function (v, d) { return v.toFixed(d).replace('-', '−'); };
  var CAT = ['blue', 'purple', 'teal', 'amber', 'green'];
  var dist = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  /* a 2-D scatter frame for data in [0, 10] × [0, 10] */
  var plane = function (L, o) {
    o = o || {};
    return K.axes(L, { x0: o.x0 || 60, x1: o.x1 || 360, y0: o.y0 || 20, y1: o.y1 || 320, xmin: 0, xmax: 10, ymin: 0, ymax: 10,
      xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 2, 4, 6, 8, 10] });
  };
  /* draggable, click-to-add point set; returns the svg group */
  var pointSet = function (L, A, P, o) {
    var g = L.svg('g'), cs = [];
    function sync() {
      while (cs.length < P.length) {
        var i = cs.length, c = L.svg('circle', { r: o.r || 10, style: 'stroke:var(--surface);stroke-width:2' }, g);
        (function (c, i) {
          L.drag(c, function (x, y) {
            P[i] = [K.clamp(A.ix(x), 0, 10), K.clamp(A.iy(y), 0, 10)];
            if (o.onPick) o.onPick(i);
            L.update();
          });
          c.addEventListener('pointerdown', function () { if (o.onPick) { o.onPick(i); L.update(); } });
        })(c, i);
        cs.push(c);
      }
      while (cs.length > P.length) cs.pop().remove();
      cs.forEach(function (c, i) { K.attr(c, { cx: A.sx(P[i][0]), cy: A.sy(P[i][1]) }); });
    }
    return { g: g, cs: cs, sync: sync };
  };

  /* keyboard path for draggable points (drag stays as a shortcut): pick a point with
   * buttons (or a named select), move it with two sliders, optionally add a new one.
   * o = { get, set: selected index · names: ['A','B'] · mark: draw a ring · add: [x, y] start · max } */
  var pointKeys = function (L, A, P, o) {
    o = o || {};
    var own = 0, pick = null;
    if (o.names) pick = L.select({ label: 'Point to move', options: o.names.map(function (n, i) { return [i, n]; }), value: 0 });
    var get = pick ? function () { return +pick.value; } : (o.get || function () { return own; });
    var set = o.set || function (i) { own = i; };
    var mark = o.mark ? L.svg('circle', { r: 17, style: 'fill:none;stroke:var(--text);stroke-width:2.5;stroke-dasharray:5 4;pointer-events:none' }) : null;
    var f1 = function (v) { return v.toFixed(1); };
    var xs = L.slider({ label: 'Move selected point → x', min: 0, max: 10, step: 0.1, value: P[get()][0], fmt: f1 });
    var ys = L.slider({ label: 'Move selected point → y', min: 0, max: 10, step: 0.1, value: P[get()][1], fmt: f1 });
    /* capture phase: runs before the slider's own L.update(), so the redraw sees the new value */
    xs.input.addEventListener('input', function () { P[get()][0] = xs.value; }, true);
    ys.input.addEventListener('input', function () { P[get()][1] = ys.value; }, true);
    if (!pick) {
      L.button('◀ Prev point', function () { set((get() - 1 + P.length) % P.length); L.update(); });
      L.button('Next point ▶', function () { set((get() + 1) % P.length); L.update(); });
      if (o.add) L.button('Add point', function () { if (P.length < (o.max || 30)) { P.push(o.add.slice()); set(P.length - 1); L.update(); } });
    }
    L.on(function () {
      var i = Math.min(get(), P.length - 1);
      xs.set(Math.round(P[i][0] * 10) / 10); ys.set(Math.round(P[i][1] * 10) / 10);
      if (mark) K.attr(mark, { cx: A.sx(P[i][0]), cy: A.sy(P[i][1]) });
    });
  };

  /* keyboard path for a draggable series: choose a reading, then set its value */
  var valueKeys = function (L, A, V, o) {
    var mark = L.svg('circle', { r: 13, style: 'fill:none;stroke:var(--text);stroke-width:2.5;stroke-dasharray:4 3;pointer-events:none' });
    var iS = L.slider({ label: 'Edit reading', min: 0, max: V.length - 1, step: 1, value: o.at || 0, fmt: o.name || function (v) { return '#' + (v + 1); } });
    var vS = L.slider({ label: 'Its value', min: o.min, max: o.max, step: 1, value: V[o.at || 0], fmt: o.fmt });
    vS.input.addEventListener('input', function () { V[iS.value] = vS.value; }, true);
    L.on(function () { vS.set(V[iS.value]); K.attr(mark, { cx: A.sx(iS.value), cy: A.sy(V[iS.value]) }); });
  };

  /* ================= Z-score & IQR ================= */
  LABS['zscore-iqr'] = {
    title: 'Two outlier rules, one sneaky extreme value',
    goal: 'Drag readings along the line. Add the extreme 110 and see which rule still catches 45.',
    h: 330,
    build: function (L) {
      var X = [21, 23, 24, 25, 25, 26, 27, 28, 29, 30, 32, 45], XMAX = 120;
      var A = K.axes(L, { x0: 130, x1: 770, y0: 20, y1: 290, xmin: 0, xmax: XMAX, ymin: 0, ymax: 1, xticks: [0, 20, 40, 60, 80, 100, 120], yticks: [] });
      var rows = [{ y: 80, name: 'z-score', col: L.color('blue') }, { y: 200, name: 'IQR fences', col: L.color('teal') }];
      rows.forEach(function (r) {
        K.t(L, 20, r.y + 5, r.name, { weight: 700, fill: r.col });
        L.svg('line', { x1: 130, x2: 770, y1: r.y, y2: r.y, style: 'stroke:var(--line-strong);stroke-width:1.5' });
        r.band = L.svg('rect', { y: r.y - 42, height: 84, rx: 8, style: 'fill:' + r.col + ';opacity:.12' });
        r.lo = L.svg('line', { y1: r.y - 46, y2: r.y + 46, style: 'stroke:' + r.col + ';stroke-width:2.5' });
        r.hi = L.svg('line', { y1: r.y - 46, y2: r.y + 46, style: 'stroke:' + r.col + ';stroke-width:2.5' });
        r.lab = K.t(L, 0, r.y + 64, '', { anchor: 'middle', dim: 1 });
        r.g = L.svg('g'); r.cs = [];
      });
      var zk = L.slider({ label: 'z threshold', min: 1.5, max: 4, step: 0.1, value: 2.5, fmt: function (v) { return '|z| > ' + v.toFixed(1); } });
      var oZ = L.out('Flagged by z'), oI = L.out('Flagged by IQR'), oM = L.out('Mean / std');
      function sync() {
        rows.forEach(function (r) {
          while (r.cs.length < X.length) {
            var i = r.cs.length, c = L.svg('circle', { r: 10, style: 'stroke:var(--surface);stroke-width:2' }, r.g);
            (function (i) { L.drag(c, function (x) { X[i] = Math.round(K.clamp(A.ix(x), 0, XMAX)); L.update(); }); })(i);
            r.cs.push(c);
          }
          while (r.cs.length > X.length) r.cs.pop().remove();
        });
      }
      L.on(function () {
        sync();
        var n = X.length, mu = K.mean(X), sd = K.sd(X, 0), k = zk.value;
        var q1 = K.pct(X, 25), q3 = K.pct(X, 75), iqr = q3 - q1, lo = q1 - 1.5 * iqr, hi = q3 + 1.5 * iqr;
        var f = [[mu - k * sd, mu + k * sd], [lo, hi]], flag = [[], []];
        rows.forEach(function (r, j) {
          var a = K.clamp(f[j][0], 0, XMAX), b = K.clamp(f[j][1], 0, XMAX);
          K.attr(r.band, { x: A.sx(a), width: Math.max(0, A.sx(b) - A.sx(a)) });
          K.attr(r.lo, { x1: A.sx(a), x2: A.sx(a) }); K.attr(r.hi, { x1: A.sx(b), x2: A.sx(b) });
          K.setT(r.lab, A.sx((a + b) / 2), null, j ? 'Q1 − 1.5·IQR … Q3 + 1.5·IQR' : 'mean ± ' + k.toFixed(1) + ' std');
          var seen = {};
          r.cs.forEach(function (c, i) {
            var out = X[i] < f[j][0] || X[i] > f[j][1], key = Math.round(X[i] / 2.5), s = seen[key] = (seen[key] || 0) + 1;
            if (out) flag[j].push(X[i]);
            K.attr(c, { cx: A.sx(X[i]), cy: r.y - (s - 1) * 16 });
            c.style.fill = out ? L.color('red') : r.col;
          });
        });
        oZ.set(flag[0].length ? flag[0].join(', ') : 'none', flag[0].indexOf(45) === -1 && X.indexOf(45) !== -1 ? 'warn' : '');
        oI.set(flag[1].length ? flag[1].join(', ') : 'none');
        oM.set(mu.toFixed(1) + ' / ' + sd.toFixed(1));
        var has110 = X.some(function (v) { return v >= 80; });
        L.say(has110
          ? 'The extreme value inflates the std to <b>' + sd.toFixed(1) + '</b>, so the z-score fence swells and <b>' + (flag[0].indexOf(45) === -1 ? 'lets 45 slip through' : 'still catches 45') + '</b> (masking). The IQR rule uses quartiles, which one wild value cannot drag.'
          : 'Both rules flag the 45 for now. Press <b>Add 110</b>, or drag a dot far right, and compare.');
      });
      L.button('Add 110', function () { if (X.length < 16) { X.push(110); L.update(); } }, { primary: true });
      L.button('Reset', function () { X = [21, 23, 24, 25, 25, 26, 27, 28, 29, 30, 32, 45]; L.update(); });
    }
  };

  /* ================= Isolation forest ================= */
  LABS['isolation-forest'] = {
    title: 'Random cuts isolate odd points first',
    goal: 'Tap a point to see one random tree cut it off. Drag points or tap empty space to add one. Odd points need fewer cuts.',
    h: 352,
    build: function (L) {
      var P = [[3.2, 4.1], [4.0, 4.8], [4.6, 3.9], [3.6, 5.4], [5.1, 4.6], [4.3, 5.9], [2.8, 5.0], [3.9, 3.2],
        [5.4, 5.5], [4.8, 6.6], [2.6, 3.7], [3.4, 6.3], [5.8, 3.6], [4.4, 2.6], [8.8, 8.6], [1.0, 9.0]];
      var sel = 14, treeSeed = 1;
      var A = plane(L);
      var cutsG = L.svg('g');
      var ps = pointSet(L, A, P, { onPick: function (i) { sel = i; } });
      var ring = L.svg('circle', { r: 17, style: 'fill:none;stroke:var(--text);stroke-width:2.5' });
      K.t(L, 420, 40, 'Average cuts to isolate', { weight: 700 });
      var barsG = L.svg('g');
      var cont = L.slider({ label: 'Contamination (share flagged)', min: 0.05, max: 0.3, step: 0.01, value: 0.125, fmt: function (v) { return (v * 100).toFixed(1) + '%'; } });
      var oS = L.out('Score (selected)'), oH = L.out('Avg path length'), oF = L.out('Flagged');
      var cN = function (n) { return n <= 1 ? 0 : n === 2 ? 1 : 2 * (Math.log(n - 1) + 0.5772156649) - 2 * (n - 1) / n; };
      function grow(idx, depth, lim, rnd, rec) {
        if (idx.length <= 1 || depth >= lim) return { leaf: true, n: idx.length, depth: depth };
        var f = rnd() < 0.5 ? 0 : 1, lo = Infinity, hi = -Infinity;
        idx.forEach(function (i) { lo = Math.min(lo, P[i][f]); hi = Math.max(hi, P[i][f]); });
        if (hi - lo < 1e-9) return { leaf: true, n: idx.length, depth: depth };
        var cut = lo + rnd() * (hi - lo);
        return { f: f, cut: cut, l: grow(idx.filter(function (i) { return P[i][f] < cut; }), depth + 1, lim, rnd, rec),
          r: grow(idx.filter(function (i) { return P[i][f] >= cut; }), depth + 1, lim, rnd, rec) };
      }
      function pathLen(node, p, cuts, box) {
        var d = 0;
        while (!node.leaf) {
          if (cuts) cuts.push({ f: node.f, cut: node.cut, box: box.slice() });
          if (p[node.f] < node.cut) { if (box) box[node.f * 2 + 1] = node.cut; node = node.l; } else { if (box) box[node.f * 2] = node.cut; node = node.r; }
          d++;
        }
        return d + cN(node.n);
      }
      L.on(function () {
        ps.sync();
        var n = P.length, all = P.map(function (_, i) { return i; }), rnd = L.rand(42), H = P.map(function () { return 0; });
        var lim = Math.ceil(Math.log2(n)), unl = 50;
        for (var t = 0; t < 100; t++) {
          var tree = grow(all, 0, lim, rnd);
          P.forEach(function (p, i) { H[i] += pathLen(tree, p) / 100; });
        }
        var score = H.map(function (h) { return Math.pow(2, -h / cN(n)); });
        var order = all.slice().sort(function (a, b) { return score[b] - score[a]; });
        var nf = Math.max(1, Math.round(cont.value * n)), flagged = order.slice(0, nf);
        ps.cs.forEach(function (c, i) { c.style.fill = flagged.indexOf(i) !== -1 ? L.color('red') : L.color('blue'); });
        if (sel >= n) sel = n - 1;
        K.attr(ring, { cx: A.sx(P[sel][0]), cy: A.sy(P[sel][1]) });
        /* one full-depth random tree, drawn as the cuts that box in the selected point */
        cutsG.innerHTML = '';
        var t1 = grow(all, 0, unl, L.rand(treeSeed)), cuts = [], box = [0, 10, 0, 10];
        var depth = pathLen(t1, P[sel], cuts, box);
        cuts.forEach(function (c, k) {
          var b = c.box, attrs = c.f === 0 ? { x1: A.sx(c.cut), x2: A.sx(c.cut), y1: A.sy(b[2]), y2: A.sy(b[3]) } : { x1: A.sx(b[0]), x2: A.sx(b[1]), y1: A.sy(c.cut), y2: A.sy(c.cut) };
          attrs.style = 'stroke:' + L.color('amber') + ';stroke-width:2.5;opacity:' + (0.45 + 0.55 * (k + 1) / cuts.length);
          L.svg('line', attrs, cutsG);
        });
        L.svg('rect', { x: A.sx(box[0]), y: A.sy(box[3]), width: A.sx(box[1]) - A.sx(box[0]), height: A.sy(box[2]) - A.sy(box[3]), style: 'fill:' + L.color('amber') + ';opacity:.16' }, cutsG);
        /* bar chart: average path length for each point, sorted */
        barsG.innerHTML = '';
        var bw = Math.min(22, 350 / n), hmax = Math.max.apply(null, H);
        order.slice().reverse().forEach(function (i, k) {
          var h = H[i] / hmax * 230, x = 425 + k * bw;
          var b = L.svg('rect', { x: x, width: bw - 3, y: 300 - h, height: h, rx: 2, style: 'fill:' + (flagged.indexOf(i) !== -1 ? L.color('red') : L.color('blue')) + (i === sel ? ';stroke:var(--text);stroke-width:2' : '') }, barsG);
          void b;
        });
        L.svg('line', { x1: 420, x2: 780, y1: 300, y2: 300, style: 'stroke:var(--muted)' }, barsG);
        K.t(L, 425, 322, 'fewer cuts = more anomalous', { dim: 1 }, barsG);
        oS.set(score[sel].toFixed(3), flagged.indexOf(sel) !== -1 ? 'bad' : 'good'); oH.set(H[sel].toFixed(2)); oF.set(nf + ' of ' + n);
        L.say('This tree needed <b>' + cuts.length + '</b> cuts to box in the selected point; over 100 trees it averages <b>' + H[sel].toFixed(2) + '</b> (score ' + score[sel].toFixed(2) + ', ' + (score[sel] > 0.6 ? 'anomalous' : score[sel] > 0.5 ? 'borderline' : 'normal') + '). Points far from the crowd fall into their own box after just a few random cuts.');
      });
      L.click(function (x, y) { if (x > 60 && x < 360 && y > 20 && y < 320 && P.length < 30) { P.push([K.clamp(A.ix(x), 0, 10), K.clamp(A.iy(y), 0, 10)]); sel = P.length - 1; L.update(); } });
      L.button('New random tree', function () { treeSeed++; L.update(); }, { primary: true });
      L.button('Reset', function () { P.splice(16); P.splice(0, 16, [3.2, 4.1], [4.0, 4.8], [4.6, 3.9], [3.6, 5.4], [5.1, 4.6], [4.3, 5.9], [2.8, 5.0], [3.9, 3.2], [5.4, 5.5], [4.8, 6.6], [2.6, 3.7], [3.4, 6.3], [5.8, 3.6], [4.4, 2.6], [8.8, 8.6], [1.0, 9.0]); sel = 14; L.update(); });
      pointKeys(L, A, P, { get: function () { return sel; }, set: function (i) { sel = i; }, add: [5, 5] });
    }
  };

  /* ================= Local outlier factor ================= */
  LABS['lof'] = {
    title: 'Outlier compared with its own neighbourhood',
    goal: 'Tap a point to see its k nearest neighbours. Drag the lone point between the dense and sparse clusters.',
    h: 352,
    build: function (L) {
      var P = [[2.0, 5.0], [2.4, 5.3], [2.7, 4.9], [2.3, 4.6], [2.8, 5.5], [1.9, 5.6], [2.6, 4.3], [3.1, 5.1], [2.2, 5.9],
        [6.0, 3.0], [7.6, 2.6], [8.6, 4.0], [6.6, 4.6], [8.0, 5.6], [6.2, 6.2], [7.4, 7.0], [9.0, 7.0], [4.0, 6.4]];
      var sel = 17;
      var A = plane(L);
      var nbG = L.svg('g');
      var ps = pointSet(L, A, P, { onPick: function (i) { sel = i; } });
      var ring = L.svg('circle', { style: 'fill:none;stroke:var(--text);stroke-width:2;stroke-dasharray:4 4' });
      var lab = L.svg('g');
      K.t(L, 420, 50, 'Colour = LOF', { weight: 700 });
      [['≈ 1: like its neighbours', 'blue'], ['1.2–1.5: a bit sparse', 'amber'], ['> 1.5: outlier', 'red']].forEach(function (l, k) {
        L.svg('circle', { cx: 430, cy: 78 + k * 28, r: 9, style: 'fill:' + L.color(l[1]) });
        K.t(L, 448, 83 + k * 28, l[0], { dim: 1 });
      });
      var kS = L.slider({ label: 'Neighbours k', min: 2, max: 8, step: 1, value: 3 });
      var oL = L.out('LOF (selected)'), oK = L.out('k-distance'), oN = L.out('Outliers (> 1.5)');
      L.on(function () {
        ps.sync();
        var n = P.length, k = Math.min(kS.value, n - 1), nb = [], kd = [];
        for (var i = 0; i < n; i++) {
          var o = []; for (var j = 0; j < n; j++) if (j !== i) o.push([dist(P[i], P[j]), j]);
          o.sort(function (a, b) { return a[0] - b[0]; });
          kd.push(o[k - 1][0]);
          nb.push(o.filter(function (e) { return e[0] <= o[k - 1][0] + 1e-12; }).map(function (e) { return e[1]; }));
        }
        var lrd = P.map(function (p, i) { var s = 0; nb[i].forEach(function (j) { s += Math.max(kd[j], dist(p, P[j])); }); return 1 / (s / nb[i].length + 1e-12); });
        var lof = P.map(function (p, i) { var s = 0; nb[i].forEach(function (j) { s += lrd[j]; }); return s / nb[i].length / lrd[i]; });
        ps.cs.forEach(function (c, i) {
          var v = lof[i]; c.style.fill = v > 1.5 ? L.color('red') : v > 1.2 ? L.color('amber') : L.color('blue');
          c.setAttribute('r', K.clamp(8 + (v - 1) * 6, 8, 15));
        });
        if (sel >= n) sel = n - 1;
        nbG.innerHTML = '';
        nb[sel].forEach(function (j) { L.svg('line', { x1: A.sx(P[sel][0]), y1: A.sy(P[sel][1]), x2: A.sx(P[j][0]), y2: A.sy(P[j][1]), style: 'stroke:var(--text);stroke-width:2;opacity:.6' }, nbG); });
        K.attr(ring, { cx: A.sx(P[sel][0]), cy: A.sy(P[sel][1]), r: Math.abs(A.sx(kd[sel]) - A.sx(0)) });
        lab.innerHTML = '';
        K.t(L, A.sx(P[sel][0]), A.sy(P[sel][1]) - 20, lof[sel].toFixed(2), { anchor: 'middle', weight: 800, size: 15 }, lab);
        var out = lof.filter(function (v) { return v > 1.5; }).length;
        oL.set(lof[sel].toFixed(2), lof[sel] > 1.5 ? 'bad' : 'good'); oK.set(kd[sel].toFixed(2)); oN.set(out);
        L.say('The selected point’s neighbours are ' + (lof[sel] > 1.5 ? '<b>' + lof[sel].toFixed(1) + '× denser</b> than its own spot, so it is an outlier.' : 'about as spread out as it is (LOF ' + lof[sel].toFixed(2) + '), so it is normal <b>for its neighbourhood</b>.') +
          ' Sparse-cluster points have long distances yet LOF ≈ 1; a global distance rule would wrongly flag them.');
      });
      L.click(function (x, y) { if (x > 60 && x < 360 && y > 20 && y < 320 && P.length < 30) { P.push([A.ix(x), A.iy(y)]); sel = P.length - 1; L.update(); } });
      pointKeys(L, A, P, { get: function () { return sel; }, set: function (i) { sel = i; }, add: [5, 5] });
    }
  };

  /* ================= DBSCAN ================= */
  LABS['dbscan'] = {
    title: 'Density clusters, and the points left over',
    goal: 'Tune the radius ε and minimum neighbours. Points that belong to no dense region become noise (anomalies).',
    h: 352,
    build: function (L) {
      var P = [[1.6, 5.6], [2.2, 6.1], [2.4, 5.3], [1.8, 4.8], [2.9, 5.8], [3.0, 4.9], [2.4, 4.4], [3.6, 5.4], [4.4, 5.9],
        [6.4, 2.6], [7.0, 3.1], [7.2, 2.3], [6.6, 1.8], [7.8, 2.8], [7.6, 1.6], [8.5, 3.2],
        [5.2, 6.4], [8.8, 6.8], [4.8, 2.4], [1.0, 2.0], [9.2, 1.0]];
      var A = plane(L);
      var circG = L.svg('g');
      var ps = pointSet(L, A, P, { r: 9 });
      var xG = L.svg('g');
      K.t(L, 420, 50, 'Legend', { weight: 700 });
      L.svg('circle', { cx: 430, cy: 78, r: 9, style: 'fill:' + L.color('blue') }); K.t(L, 448, 83, 'core point (≥ minPts in ε)', { dim: 1 });
      L.svg('circle', { cx: 430, cy: 106, r: 9, style: 'fill:' + L.color('blue') + ';opacity:.45' }); K.t(L, 448, 111, 'border point', { dim: 1 });
      K.t(L, 430, 140, '✕', { anchor: 'middle', weight: 800, size: 20, fill: L.color('red') }); K.t(L, 448, 139, 'noise = anomaly', { dim: 1 });
      var eps = L.slider({ label: 'Radius ε', min: 0.3, max: 2.5, step: 0.05, value: 1.0, fmt: function (v) { return v.toFixed(2); } });
      var mp = L.slider({ label: 'minPts (incl. itself)', min: 2, max: 8, step: 1, value: 4 });
      var showC = L.check({ label: 'Show ε circles', value: true });
      var oC = L.out('Clusters'), oN = L.out('Noise points'), oK = L.out('Core points');
      L.on(function () {
        ps.sync();
        var n = P.length, e = eps.value, m = mp.value, nb = [], core = [], lab = P.map(function () { return -2; });
        for (var i = 0; i < n; i++) { nb.push([]); for (var j = 0; j < n; j++) if (dist(P[i], P[j]) <= e) nb[i].push(j); core.push(nb[i].length >= m); }
        var c = -1;
        for (var s = 0; s < n; s++) {
          if (!core[s] || lab[s] !== -2) continue;
          c++; lab[s] = c; var q = [s];
          while (q.length) { var p = q.shift(); if (!core[p]) continue; nb[p].forEach(function (j) { if (lab[j] === -2 || lab[j] === -1) { if (lab[j] === -2 && core[j]) q.push(j); lab[j] = c; } }); }
        }
        circG.innerHTML = ''; xG.innerHTML = '';
        var r = Math.abs(A.sx(e) - A.sx(0));
        ps.cs.forEach(function (el, i) {
          var noise = lab[i] < 0, col = noise ? 'none' : L.color(CAT[lab[i] % CAT.length]);
          el.style.fill = col; el.style.opacity = noise ? 0 : core[i] ? 1 : 0.45;
          if (noise) K.t(L, A.sx(P[i][0]), A.sy(P[i][1]) + 7, '✕', { anchor: 'middle', weight: 800, size: 20, fill: L.color('red') }, xG);
          if (core[i] && showC.value) L.svg('circle', { cx: A.sx(P[i][0]), cy: A.sy(P[i][1]), r: r, style: 'fill:' + col + ';opacity:.07;stroke:' + col + ';stroke-opacity:.35' }, circG);
        });
        xG.style.pointerEvents = 'none';
        var noiseN = lab.filter(function (v) { return v < 0; }).length;
        oC.set(c + 1); oN.set(noiseN, noiseN ? 'bad' : ''); oK.set(core.filter(Boolean).length);
        L.say('ε = ' + e.toFixed(2) + ', minPts = ' + m + ': <b>' + (c + 1) + '</b> cluster' + (c ? 's' : '') + ' and <b>' + noiseN + '</b> noise point' + (noiseN === 1 ? '' : 's') + '. ' +
          (noiseN > n / 3 ? 'ε is too small: normal points are called noise.' : c === 0 && noiseN === 0 ? 'ε is so big that everything merges into one blob, hiding the anomalies.' : 'Small ε or big minPts → more noise; large ε → clusters merge.'));
      });
      L.click(function (x, y) { if (x > 60 && x < 360 && y > 20 && y < 320 && P.length < 40) { P.push([A.ix(x), A.iy(y)]); L.update(); } });
      pointKeys(L, A, P, { mark: true, add: [5, 5], max: 40 });
    }
  };

  /* ================= One-class boundary ================= */
  LABS['one-class-svm'] = {
    title: 'Learn the shape of "normal", then test new points',
    goal: 'Drag the two new readings (A, B). γ controls how tightly the boundary hugs the data; ν how many training points may sit outside.',
    h: 352,
    build: function (L) {
      var TR = [[3.0, 5.0], [3.6, 5.8], [4.2, 5.2], [3.4, 4.2], [4.6, 6.2], [5.0, 5.4], [4.0, 4.6], [5.4, 6.4],
        [5.8, 5.6], [4.8, 4.4], [6.2, 6.8], [3.0, 6.0], [5.6, 4.8], [6.6, 6.0], [4.4, 7.0], [3.8, 6.6],
        [2.4, 5.6], [6.0, 4.2], [7.2, 6.6], [5.2, 7.4]];
      var NEW = [[4.6, 5.6], [7.6, 4.0]];
      var A = plane(L);
      var GX = 44, GY = 30, cells = [];
      for (var gy = 0; gy < GY; gy++) for (var gx = 0; gx < GX; gx++) {
        var x0 = 60 + gx * 300 / GX, y0 = 20 + gy * 300 / GY;
        cells.push({ r: L.svg('rect', { x: x0, y: y0, width: 300 / GX + 0.6, height: 300 / GY + 0.6 }), p: [(gx + 0.5) * 10 / GX, 10 - (gy + 0.5) * 10 / GY] });
      }
      var tg = L.svg('g');
      TR.forEach(function (p) { L.svg('circle', { cx: A.sx(p[0]), cy: A.sy(p[1]), r: 7, style: 'fill:' + L.color('blue') + ';stroke:var(--surface);stroke-width:1.5' }, tg); });
      var outR = TR.map(function (p) { return L.svg('circle', { cx: A.sx(p[0]), cy: A.sy(p[1]), r: 12, style: 'fill:none;stroke:' + L.color('red') + ';stroke-width:2.5' }); });
      var nw = NEW.map(function (p, i) {
        var g = L.svg('g');
        var c = L.svg('rect', { width: 26, height: 26, rx: 6, style: 'stroke:var(--surface);stroke-width:2' }, g);
        var t = K.t(L, 0, 0, i ? 'B' : 'A', { anchor: 'middle', weight: 800, size: 15, fill: '#fff' }, g);
        L.drag(g, function (x, y) { NEW[i] = [K.clamp(A.ix(x), 0, 10), K.clamp(A.iy(y), 0, 10)]; L.update(); });
        return { c: c, t: t };
      });
      K.t(L, 420, 50, 'Shaded = learned "normal" region', { dim: 1 });
      var gam = L.slider({ label: 'γ (kernel width⁻¹)', min: 0.05, max: 2, step: 0.05, value: 0.3, fmt: function (v) { return v.toFixed(2); } });
      var nu = L.slider({ label: 'ν (share allowed outside)', min: 0.02, max: 0.5, step: 0.02, value: 0.1, fmt: function (v) { return Math.round(v * 100) + '%'; } });
      var oA = L.out('A'), oB = L.out('B'), oO = L.out('Training outside');
      L.on(function () {
        var g = gam.value;
        var dens = function (p) { var s = 0; TR.forEach(function (q) { var dx = p[0] - q[0], dy = p[1] - q[1]; s += Math.exp(-g * (dx * dx + dy * dy)); }); return s / TR.length; };
        var td = TR.map(dens), rho = K.pct(td, nu.value * 100);
        cells.forEach(function (c) { var v = dens(c.p) - rho; c.r.setAttribute('style', 'fill:' + (v >= 0 ? L.color('teal') : 'transparent') + ';opacity:' + (v >= 0 ? K.clamp(0.12 + v / rho * 0.25, 0.12, 0.4) : 0)); });
        var outN = 0;
        outR.forEach(function (r, i) { var o = td[i] < rho; outN += o ? 1 : 0; r.style.display = o ? '' : 'none'; });
        var res = NEW.map(function (p, i) {
          var v = dens(p) - rho, ok = v >= 0;
          K.attr(nw[i].c, { x: A.sx(p[0]) - 13, y: A.sy(p[1]) - 13 }); nw[i].c.style.fill = ok ? L.color('green') : L.color('red');
          K.setT(nw[i].t, A.sx(p[0]), A.sy(p[1]) + 5);
          return [ok, v];
        });
        oA.set(res[0][0] ? 'normal' : 'anomaly', res[0][0] ? 'good' : 'bad'); oB.set(res[1][0] ? 'normal' : 'anomaly', res[1][0] ? 'good' : 'bad');
        oO.set(outN + ' / 20');
        L.say((g > 1 ? 'Large γ: the boundary shrink-wraps each training point, so new normal readings get flagged (overfitting). ' : g < 0.12 ? 'Small γ: one loose blob that even far readings fall inside. ' : 'γ = ' + g.toFixed(2) + ' gives a smooth boundary. ') +
          '<b>' + outN + '</b> training points sit outside (ν = ' + Math.round(nu.value * 100) + '%). <i>Lab simplification: every training point gets equal weight; a real One-Class SVM keeps only support vectors, but γ and ν behave the same way.</i>');
      });
      pointKeys(L, A, NEW, { names: ['A', 'B'], mark: true });
    }
  };

  /* ================= Autoencoder (linear bottleneck = PCA) ================= */
  LABS['autoencoder'] = {
    title: 'Squeeze through a bottleneck, then rebuild',
    goal: 'Drag the 8 readings to draw any signal. The model learned only normal smooth waves, so odd shapes come back badly.',
    h: 352,
    build: function (L) {
      /* training set: 500 smooth waves (level + amplitude + phase), like the lesson's normal data */
      var rnd = L.rand(5), TRN = [];
      for (var s = 0; s < 500; s++) {
        var c = 5 + (rnd() - 0.5) * 1.2, a = 2.6 + rnd() * 1.2, ph = rnd() * 2 * Math.PI, w = [];
        for (var t = 0; t < 8; t++) w.push(c + a * Math.sin(2 * Math.PI * t / 8 + ph) + K.gauss(rnd) * 0.1);
        TRN.push(w);
      }
      var mean = []; for (var t2 = 0; t2 < 8; t2++) mean.push(K.mean(TRN.map(function (w) { return w[t2]; })));
      var C = []; for (var i = 0; i < 8; i++) { C.push([]); for (var j = 0; j < 8; j++) { var s2 = 0; TRN.forEach(function (w) { s2 += (w[i] - mean[i]) * (w[j] - mean[j]); }); C[i].push(s2 / (TRN.length - 1)); } }
      /* Jacobi eigen-decomposition: a trained linear autoencoder spans the same subspace as the top principal components */
      var V = (function (M) {
        var n = 8, a = M.map(function (r) { return r.slice(); }), v = [];
        for (var i = 0; i < n; i++) { v.push([]); for (var j = 0; j < n; j++) v[i].push(i === j ? 1 : 0); }
        for (var sweep = 0; sweep < 60; sweep++) for (var p = 0; p < n - 1; p++) for (var q = p + 1; q < n; q++) {
          if (Math.abs(a[p][q]) < 1e-12) continue;
          var th = (a[q][q] - a[p][p]) / (2 * a[p][q]), tt = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), cs = 1 / Math.sqrt(tt * tt + 1), sn = tt * cs;
          for (var k = 0; k < n; k++) { var akp = a[k][p], akq = a[k][q]; a[k][p] = cs * akp - sn * akq; a[k][q] = sn * akp + cs * akq; }
          for (var k2 = 0; k2 < n; k2++) { var apk = a[p][k2], aqk = a[q][k2]; a[p][k2] = cs * apk - sn * aqk; a[q][k2] = sn * apk + cs * aqk; }
          for (var k3 = 0; k3 < n; k3++) { var vkp = v[k3][p], vkq = v[k3][q]; v[k3][p] = cs * vkp - sn * vkq; v[k3][q] = sn * vkp + cs * vkq; }
        }
        var idx = [0, 1, 2, 3, 4, 5, 6, 7].sort(function (x, y) { return a[y][y] - a[x][x]; });
        return idx.map(function (c) { return v.map(function (r) { return r[c]; }); });
      })(C);
      function recon(x, k) {
        var d = x.map(function (v, i) { return v - mean[i]; }), out = mean.slice();
        for (var c = 0; c < k; c++) { var z = 0; for (var i = 0; i < 8; i++) z += d[i] * V[c][i]; for (var j = 0; j < 8; j++) out[j] += z * V[c][j]; }
        return out;
      }
      var mse = function (x, o) { var s = 0; for (var i = 0; i < 8; i++) s += (x[i] - o[i]) * (x[i] - o[i]); return s / 8; };
      var X = [7.0, 8.4, 7.9, 5.6, 3.0, 1.6, 2.1, 4.4];
      var A = K.axes(L, { x0: 60, x1: 520, y0: 30, y1: 300, xmin: -0.5, xmax: 7.5, ymin: 0, ymax: 11, yticks: [0, 2, 4, 6, 8, 10], xticks: [0, 1, 2, 3, 4, 5, 6, 7], xfmt: function (v) { return 'x' + v; } });
      var errG = L.svg('g');
      var rl = L.svg('path', { style: 'fill:none;stroke:' + L.color('red') + ';stroke-width:3;stroke-dasharray:7 5' });
      var il = L.svg('path', { style: 'fill:none;stroke:' + L.color('blue') + ';stroke-width:2.5' });
      var hs = X.map(function (v, i) {
        var c = L.svg('circle', { r: 11, style: 'fill:' + L.color('blue') + ';stroke:var(--surface);stroke-width:2.5' });
        L.drag(c, function (x, y) { X[i] = Math.round(K.clamp(A.iy(y), 0, 11) * 10) / 10; L.update(); });
        return c;
      });
      L.svg('line', { x1: 80, x2: 110, y1: 18, y2: 18, style: 'stroke:' + L.color('blue') + ';stroke-width:3' }); K.t(L, 116, 23, 'input', { dim: 1 });
      L.svg('line', { x1: 180, x2: 210, y1: 18, y2: 18, style: 'stroke:' + L.color('red') + ';stroke-width:3;stroke-dasharray:7 5' }); K.t(L, 216, 23, 'reconstruction', { dim: 1 });
      /* error meter */
      K.t(L, 570, 46, 'Reconstruction error', { weight: 700 });
      var meter = L.svg('rect', { x: 600, width: 60, rx: 5 });
      L.svg('rect', { x: 600, y: 70, width: 60, height: 230, rx: 5, style: 'fill:none;stroke:var(--line-strong)' });
      var thrL = L.svg('line', { x1: 590, x2: 670, style: 'stroke:' + L.color('red') + ';stroke-width:2.5;stroke-dasharray:6 4' });
      var thrT = K.t(L, 676, 0, '', { weight: 700, fill: L.color('red') });
      var errT = K.t(L, 676, 0, '', { weight: 700, mono: 1 });
      var kS = L.slider({ label: 'Bottleneck size', min: 1, max: 8, step: 1, value: 3, fmt: function (v) { return v + (v === 1 ? ' unit' : ' units'); } });
      var oE = L.out('MSE'), oT = L.out('Threshold (99%)'), oV = L.out('Verdict');
      L.on(function () {
        var k = kS.value, o = recon(X, k), e = mse(X, o);
        var errs = TRN.map(function (w) { return mse(w, recon(w, k)); }), thr = Math.max(K.pct(errs, 99), 0.02);
        il.setAttribute('d', K.path(X.map(function (v, i) { return [A.sx(i), A.sy(v)]; })));
        rl.setAttribute('d', K.path(o.map(function (v, i) { return [A.sx(i), A.sy(K.clamp(v, -1, 12))]; })));
        hs.forEach(function (c, i) { K.attr(c, { cx: A.sx(i), cy: A.sy(X[i]) }); });
        errG.innerHTML = '';
        X.forEach(function (v, i) { L.svg('line', { x1: A.sx(i), x2: A.sx(i), y1: A.sy(v), y2: A.sy(K.clamp(o[i], -1, 12)), style: 'stroke:' + L.color('amber') + ';stroke-width:6;opacity:.5' }, errG); });
        var top = Math.max(thr * 3, e * 1.15), sc = 230 / top;
        var h = Math.min(230, e * sc), bad = e > thr;
        K.attr(meter, { y: 300 - h, height: h, style: 'fill:' + (bad ? L.color('red') : L.color('green')) });
        var ty = 300 - thr * sc;
        K.attr(thrL, { y1: ty, y2: ty }); K.setT(thrT, null, ty + 5, 'threshold');
        K.setT(errT, null, K.clamp(300 - h + 5, 80, 296) + (Math.abs(300 - h - ty) < 22 ? 22 : 0), e.toFixed(3));
        oE.set(e.toFixed(3)); oT.set(thr.toFixed(3)); oV.set(bad ? 'anomaly' : 'normal', bad ? 'bad' : 'good');
        L.say(k >= 7 ? 'With ' + k + ' units the bottleneck barely squeezes: it copies <b>anything</b>, so anomalies rebuild perfectly too and nothing gets flagged.'
          : k < 3 ? 'Only ' + k + ' unit' + (k > 1 ? 's' : '') + ': too narrow even for normal waves (level, amplitude, phase need 3), so the threshold balloons.'
          : (bad ? 'This shape is unlike the normal waves, so it cannot squeeze through ' + k + ' units: error ' + e.toFixed(3) + ' > ' + thr.toFixed(3) + ' → <b>anomaly</b>.' : 'A smooth wave squeezes through ' + k + ' units and rebuilds almost exactly: <b>normal</b>. Now drag x5 and x6 up to make a peak.'));
      });
      L.button('Normal wave', function () { X = [7.0, 8.4, 7.9, 5.6, 3.0, 1.6, 2.1, 4.4]; L.update(); });
      L.button('Peak anomaly', function () { X = [7.0, 8.4, 7.9, 5.6, 3.0, 9.5, 9.0, 4.4]; L.update(); }, { primary: true });
    }
  };

  /* ================= Time-series anomalies ================= */
  LABS['time-series'] = {
    title: 'A rolling band that adapts to the signal',
    goal: 'Drag any reading up or down to create a spike. Change the window and band width. Watch what happens after the level shift.',
    h: 330,
    build: function (L) {
      var V = [41, 38, 42, 40, 43, 39, 41, 44, 40, 38, 42, 41,
        88, 39, 43, 40, 42, 41, 39, 42, 40, 43, 41, 38, 42, 40, 39, 41, 42, 40,
        60, 63, 61, 64, 62, 60, 63, 61, 62, 64];
      var N = V.length;
      var A = K.axes(L, { x0: 60, x1: 770, y0: 20, y1: 290, xmin: -0.5, xmax: N - 0.5, ymin: 20, ymax: 100, yticks: [20, 40, 60, 80, 100], yfmt: function (v) { return v + '%'; }, xticks: [0, 10, 20, 30, 39], xfmt: function (v) { return 'min ' + v; }, ylabel: 'CPU' });
      var band = L.svg('path', { style: 'fill:' + L.color('blue') + ';opacity:.16' });
      var ml = L.svg('path', { style: 'fill:none;stroke:' + L.color('blue') + ';stroke-width:2;stroke-dasharray:5 4' });
      var sl = L.svg('path', { style: 'fill:none;stroke:var(--text);stroke-width:2' });
      var hs = V.map(function (v, i) {
        var c = L.svg('circle', { r: 7.5, style: 'stroke:var(--surface);stroke-width:2' });
        L.drag(c, function (x, y) { V[i] = Math.round(K.clamp(A.iy(y), 20, 100)); L.update(); });
        return c;
      });
      var w = L.slider({ label: 'Window (previous readings)', min: 3, max: 20, step: 1, value: 10 });
      var k = L.slider({ label: 'Band = mean ± k·std', min: 1.5, max: 5, step: 0.1, value: 3, fmt: function (v) { return 'k = ' + v.toFixed(1); } });
      var oF = L.out('Flagged minutes'), oL = L.out('After level shift');
      L.on(function () {
        var W = w.value, K2 = k.value, up = [], dn = [], mid = [], flags = [];
        for (var t = W; t < N; t++) {
          var win = V.slice(t - W, t), mu = K.mean(win), sd = K.sd(win);
          up.push([A.sx(t), A.sy(K.clamp(mu + K2 * sd, 20, 100))]); dn.unshift([A.sx(t), A.sy(K.clamp(mu - K2 * sd, 20, 100))]); mid.push([A.sx(t), A.sy(mu)]);
          if (V[t] > mu + K2 * sd || V[t] < mu - K2 * sd) flags.push(t);
        }
        band.setAttribute('d', up.length ? K.path(up.concat(dn)) + 'Z' : '');
        ml.setAttribute('d', mid.length ? K.path(mid) : '');
        sl.setAttribute('d', K.path(V.map(function (v, i) { return [A.sx(i), A.sy(v)]; })));
        hs.forEach(function (c, i) { K.attr(c, { cx: A.sx(i), cy: A.sy(V[i]) }); c.style.fill = flags.indexOf(i) !== -1 ? L.color('red') : i < W ? 'var(--muted)' : L.color('blue'); });
        var after = flags.filter(function (t) { return t >= 30; });
        oF.set(flags.length ? flags.length : 'none', flags.length ? 'bad' : ''); oL.set(after.length + ' of 10', after.length && after.length < 10 ? 'warn' : '');
        L.say('<b>' + flags.length + '</b> readings fall outside the band' + (flags.length ? ' (minutes ' + flags.slice(0, 8).join(', ') + (flags.length > 8 ? '…' : '') + ')' : '') + '. ' +
          'After the shift to ~62% only the first <b>' + after.length + '</b> minutes are flagged: then the window fills with new readings and the band accepts the new level. ' + (W > 14 ? 'A long window reacts slowly.' : 'A short window forgets quickly.'));
      });
      valueKeys(L, A, V, { min: 20, max: 100, at: 12, name: function (v) { return 'min ' + v; }, fmt: function (v) { return v + '%'; } });
    }
  };

  /* ================= Mahalanobis distance ================= */
  LABS['mahalanobis'] = {
    title: 'Distance that respects correlation',
    goal: 'Drag A and B. A is close in plain distance but breaks the sensors’ usual pattern; change the correlation to see why.',
    h: 352,
    build: function (L) {
      var MU = [5, 5], Z = [], rnd = L.rand(611);
      for (var i = 0; i < 120; i++) Z.push([K.gauss(rnd), K.gauss(rnd)]);
      var Pts = [[7, 3], [9, 9]];
      var A = plane(L);
      var cloud = Z.map(function () { return L.svg('circle', { r: 4.5, style: 'fill:var(--muted);opacity:.55' }); });
      var circ = L.svg('ellipse', { style: 'fill:none;stroke:var(--muted);stroke-width:2;stroke-dasharray:6 5' });
      var ell = L.svg('ellipse', { style: 'fill:' + L.color('teal') + ';fill-opacity:.08;stroke:' + L.color('teal') + ';stroke-width:3' });
      L.svg('circle', { cx: A.sx(5), cy: A.sy(5), r: 5, style: 'fill:var(--text)' });
      var lines = Pts.map(function () { return L.svg('line', { x1: A.sx(5), y1: A.sy(5), style: 'stroke:var(--text);stroke-width:1.5;stroke-dasharray:3 4' }); });
      var mk = Pts.map(function (p, i) {
        var g = L.svg('g');
        var c = L.svg('circle', { r: 14, style: 'stroke:var(--surface);stroke-width:2.5' }, g);
        var t = K.t(L, 0, 0, i ? 'B' : 'A', { anchor: 'middle', weight: 800, size: 15, fill: '#fff' }, g);
        L.drag(g, function (x, y) { Pts[i] = [K.clamp(A.ix(x), 0, 10), K.clamp(A.iy(y), 0, 10)]; L.update(); });
        return { c: c, t: t };
      });
      K.t(L, 420, 50, 'Same 99% cut-off', { weight: 700 });
      L.svg('line', { x1: 420, x2: 450, y1: 74, y2: 74, style: 'stroke:var(--muted);stroke-width:2;stroke-dasharray:6 5' }); K.t(L, 458, 79, 'plain distance (circle)', { dim: 1 });
      L.svg('line', { x1: 420, x2: 450, y1: 100, y2: 100, style: 'stroke:' + L.color('teal') + ';stroke-width:3' }); K.t(L, 458, 105, 'Mahalanobis (ellipse)', { dim: 1 });
      var rho = L.slider({ label: 'Sensor correlation ρ', min: -0.9, max: 0.95, step: 0.05, value: 0.9, fmt: function (v) { return v.toFixed(2); } });
      var cutS = L.select({ label: 'Cut-off', options: [['0.95', '95%'], ['0.99', '99%'], ['0.999', '99.9%']], value: '0.99' });
      var oA = L.out('A: plain / D²'), oB = L.out('B: plain / D²');
      L.on(function () {
        var r = rho.value, s2 = 4, cov = r * s2, det = s2 * s2 - cov * cov;
        var cut = -2 * Math.log(1 - (+cutS.value));                 /* chi-square, 2 dof */
        var lA = Math.sqrt(2 * (1 + r)), lB = Math.sqrt(2 * (1 - r));  /* sqrt eigenvalues along (1,1)/√2 and (1,−1)/√2 */
        cloud.forEach(function (c, i) {
          var u = Z[i][0], v = Z[i][1], x = MU[0] + (u * lA + v * lB) / Math.SQRT2, y = MU[1] + (u * lA - v * lB) / Math.SQRT2;
          K.attr(c, { cx: A.sx(x), cy: A.sy(y) });
        });
        var px = A.sx(1) - A.sx(0), py = A.sy(0) - A.sy(1);
        K.attr(circ, { cx: A.sx(5), cy: A.sy(5), rx: 2 * Math.sqrt(cut) * px, ry: 2 * Math.sqrt(cut) * py });
        /* draw the ellipse in pixel space: axes along ±45° in data space */
        K.attr(ell, { cx: A.sx(5), cy: A.sy(5), rx: Math.sqrt(cut) * lA * px, ry: Math.sqrt(cut) * lB * py, transform: 'rotate(-45 ' + A.sx(5) + ' ' + A.sy(5) + ')' });
        var d2 = function (p) { var u = p[0] - 5, v = p[1] - 5; return (u * u * s2 - 2 * u * v * cov + v * v * s2) / det; };
        var outs = Pts.map(function (p, i) {
          var D = d2(p), E = Math.hypot(p[0] - 5, p[1] - 5), out = D > cut;
          K.attr(mk[i].c, { cx: A.sx(p[0]), cy: A.sy(p[1]) }); mk[i].c.style.fill = out ? L.color('red') : L.color('green');
          K.setT(mk[i].t, A.sx(p[0]), A.sy(p[1]) + 5);
          K.attr(lines[i], { x2: A.sx(p[0]), y2: A.sy(p[1]) });
          (i ? oB : oA).set(E.toFixed(2) + ' / ' + D.toFixed(1), out ? 'bad' : 'good');
          return { D: D, E: E, out: out };
        });
        L.say('A is <b>' + outs[0].E.toFixed(2) + '</b> away and B <b>' + outs[1].E.toFixed(2) + '</b>, yet D² says A = <b>' + outs[0].D.toFixed(1) + '</b>, B = <b>' + outs[1].D.toFixed(1) + '</b> (cut ' + cut.toFixed(2) + '). ' +
          (Math.abs(r) < 0.2 ? 'With no correlation the ellipse becomes a circle and both distances agree.' : 'One sensor high while the other is low breaks the usual pattern, so Mahalanobis flags it even when it looks close.'));
      });
      pointKeys(L, A, Pts, { names: ['A', 'B'], mark: true });
    }
  };

  /* ================= CUSUM ================= */
  LABS['cusum'] = {
    title: 'Catch a small, steady drift that a 3σ rule misses',
    goal: 'Set how big the shift is after reading 10, then tune the slack k and alarm level h. Earlier alarms vs false alarms.',
    h: 350,
    build: function (L) {
      var CX = [10.2, 9.6, 10.8, 10.3, 9.7, 10.1, 9.5, 10.6, 9.9, 10.2, 11.3, 10.9, 11.6, 11.1, 10.8, 11.4, 11.2, 10.7, 11.5, 11.0];
      var rnd = L.rand(9), NZ = CX.map(function (v, i) { return v - (i < 10 ? 10 : 11); });
      for (var i = 20; i < 30; i++) NZ.push(Math.round(K.gauss(rnd) * 0.4 * 10) / 10);
      var N = NZ.length;
      var T = K.axes(L, { x0: 60, x1: 770, y0: 20, y1: 150, xmin: -0.5, xmax: N - 0.5, ymin: 6, ymax: 14, yticks: [7, 10, 13], xticks: [], ylabel: 'reading' });
      var B = K.axes(L, { x0: 60, x1: 770, y0: 190, y1: 320, xmin: -0.5, xmax: N - 0.5, ymin: 0, ymax: 10, yticks: [0, 5, 10], xticks: [0, 5, 10, 15, 20, 25, 29], xfmt: function (v) { return 't=' + v; }, ylabel: 'CUSUM S' });
      [13, 7].forEach(function (v) { L.svg('line', { x1: 60, x2: 770, y1: T.sy(v), y2: T.sy(v), style: 'stroke:' + L.color('amber') + ';stroke-width:2;stroke-dasharray:6 4' }); });
      K.t(L, 766, T.sy(13) - 6, '±3σ rule', { anchor: 'end', fill: L.color('amber'), weight: 700 });
      L.svg('line', { x1: T.sx(9.5), x2: T.sx(9.5), y1: 20, y2: 320, style: 'stroke:var(--muted);stroke-dasharray:3 4' });
      K.t(L, T.sx(9.5) + 6, 36, 'shift starts', { dim: 1 });
      var rl = L.svg('path', { style: 'fill:none;stroke:var(--text);stroke-width:2' });
      var rd = NZ.map(function () { return L.svg('circle', { r: 5.5, style: 'fill:' + L.color('blue') }); });
      var hL = L.svg('line', { x1: 60, x2: 770, style: 'stroke:' + L.color('red') + ';stroke-width:2.5' });
      var hT = K.t(L, 766, 0, '', { anchor: 'end', weight: 700, fill: L.color('red') });
      var cp = L.svg('path', { style: 'fill:' + L.color('purple') + ';fill-opacity:.15;stroke:' + L.color('purple') + ';stroke-width:2.5' });
      var alG = L.svg('g');
      var sh = L.slider({ label: 'Shift after t = 10', min: 0, max: 3, step: 0.1, value: 1, fmt: function (v) { return '+' + v.toFixed(1) + 'σ'; } });
      var kS = L.slider({ label: 'Slack k', min: 0, max: 1.5, step: 0.05, value: 0.5, fmt: function (v) { return v.toFixed(2) + 'σ'; } });
      var hS = L.slider({ label: 'Alarm level h', min: 1, max: 8, step: 0.5, value: 4, fmt: function (v) { return v.toFixed(1) + 'σ'; } });
      var oA = L.out('First alarm'), oD = L.out('Delay'), oF = L.out('False alarms'), o3 = L.out('3σ rule');
      L.on(function () {
        var X = NZ.map(function (z, t) { return 10 + z + (t >= 10 ? sh.value : 0); });
        var s = 0, path = [], al = [];
        X.forEach(function (x, t) { s = Math.max(0, s + x - 10 - kS.value); path.push(s); if (s > hS.value) { al.push(t); s = 0; } });
        rl.setAttribute('d', K.path(X.map(function (v, t) { return [T.sx(t), T.sy(K.clamp(v, 6, 14))]; })));
        var r3 = [];
        rd.forEach(function (c, t) { var o = Math.abs(X[t] - 10) > 3; if (o) r3.push(t); K.attr(c, { cx: T.sx(t), cy: T.sy(K.clamp(X[t], 6, 14)) }); c.style.fill = o ? L.color('amber') : L.color('blue'); });
        var pts = [[B.sx(0), B.sy(0)]].concat(path.map(function (v, t) { return [B.sx(t), B.sy(Math.min(10, v))]; })).concat([[B.sx(N - 1), B.sy(0)]]);
        cp.setAttribute('d', K.path(pts) + 'Z');
        K.attr(hL, { y1: B.sy(hS.value), y2: B.sy(hS.value) }); K.setT(hT, null, B.sy(hS.value) - 6, 'h = ' + hS.value.toFixed(1));
        alG.innerHTML = '';
        al.forEach(function (t) { L.svg('circle', { cx: B.sx(t), cy: B.sy(Math.min(10, path[t])), r: 10, style: 'fill:' + L.color('red') + ';stroke:var(--surface);stroke-width:2.5' }, alG); });
        var real = al.filter(function (t) { return t >= 10; }), fal = al.filter(function (t) { return t < 10; });
        oA.set(real.length ? 't = ' + real[0] : 'none', real.length ? 'good' : 'warn'); oD.set(real.length ? (real[0] - 10) + ' readings' : '–');
        oF.set(fal.length, fal.length ? 'bad' : 'good'); o3.set(r3.length ? 'fired' : 'silent', r3.length ? 'good' : 'warn');
        L.say((sh.value === 0 ? 'No real shift: every alarm here would be false. ' : 'A +' + sh.value.toFixed(1) + 'σ drift never crosses the 3σ lines' + (r3.length ? ' (except ' + r3.length + ' reading' + (r3.length > 1 ? 's' : '') + ')' : '') + ', but CUSUM keeps adding the small excesses' + (real.length ? ' and alarms at <b>t = ' + real[0] + '</b>.' : ' — not enough to reach h yet.') + ' ') +
          'Lower h or k → faster alarms, more false ones.');
      });
    }
  };

  /* ================= Seasonal decomposition ================= */
  LABS['seasonal-decomposition'] = {
    title: 'Take out trend and weekday rhythm, then look for anomalies',
    goal: 'Drag any day up or down. A naive z-score is fooled by the weekly pattern; the residual after decomposition is not.',
    h: 350,
    build: function (L) {
      var SEAS = [12, 6, 4, 2, 0, -10, -14], NOISE = [0.8, -1.1, 0.4, 1.3, -0.6, 0.2, -0.9, 1.0, -0.3, -1.4, 0.6, 0.1, -0.7, 1.2,
        -0.5, 0.9, -1.2, 0.3, 0.7, 0, -0.2, 1.1, -0.8, 0.5, -1.0, 0.4, 0.6, -0.4, 0, 0.2, -0.6, 1.3, -0.9, 0.3, -0.1];
      var N = 35, Y = [];
      for (var t = 0; t < N; t++) Y.push(Math.round((100 + 0.5 * t + SEAS[t % 7] + NOISE[t]) * 10) / 10);
      Y[19] = 121; Y[28] = 112;                                        /* Sat 20 Jan and Mon 29 Jan 2024 */
      var Y0 = Y.slice();
      var dl = function (t) { var d = new Date(2024, 0, 1 + t); return d.getDate() + ' ' + ['Jan', 'Feb'][d.getMonth()]; };
      var A = K.axes(L, { x0: 60, x1: 770, y0: 20, y1: 190, xmin: -0.5, xmax: N - 0.5, ymin: 75, ymax: 135, yticks: [80, 100, 120], xticks: [], ylabel: 'visits' });
      var R = K.axes(L, { x0: 60, x1: 770, y0: 225, y1: 320, xmin: -0.5, xmax: N - 0.5, ymin: -15, ymax: 30, yticks: [-10, 0, 10, 20], xticks: [0, 7, 14, 21, 28, 34], xfmt: dl, ylabel: 'what is left' });
      var fitL = L.svg('path', { style: 'fill:none;stroke:' + L.color('purple') + ';stroke-width:2.5;stroke-dasharray:6 4' });
      var zb = L.svg('rect', { x: 60, width: 710, style: 'fill:' + L.color('amber') + ';opacity:.1' });
      var yl = L.svg('path', { style: 'fill:none;stroke:var(--text);stroke-width:1.5' });
      var rb = L.svg('rect', { x: 60, width: 710, style: 'fill:' + L.color('teal') + ';opacity:.14' });
      var bars = Y.map(function () { return L.svg('rect', { rx: 2 }); });
      var hs = Y.map(function (v, i) {
        var c = L.svg('circle', { r: 7.5, style: 'stroke:var(--surface);stroke-width:2' });
        L.drag(c, function (x, y) { Y[i] = Math.round(K.clamp(A.iy(y), 75, 135)); L.update(); });
        return c;
      });
      var kS = L.slider({ label: 'Flag when |residual| >', min: 2, max: 5, step: 0.25, value: 3, fmt: function (v) { return v + '× robust σ'; } });
      var showZ = L.check({ label: 'Show naive z-score band (±3σ)', value: true });
      var oN = L.out('Naive z flags'), oD = L.out('Decomposition flags');
      function decompose() {
        /* robust: weekday medians + a linear trend, refit twice with big residuals down-weighted (STL robust=True spirit) */
        var a = 0, b = K.mean(Y), s = [0, 0, 0, 0, 0, 0, 0], wts = Y.map(function () { return 1; });
        for (var it = 0; it < 4; it++) {
          for (var d = 0; d < 7; d++) { var r = []; for (var t = d; t < N; t += 7) r.push(Y[t] - (a * t + b)); s[d] = K.median(r); }
          var sm = K.mean(s); s = s.map(function (v) { return v - sm; });
          var sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
          for (var t2 = 0; t2 < N; t2++) { var w = wts[t2], y = Y[t2] - s[t2 % 7]; sw += w; sx += w * t2; sy += w * y; sxx += w * t2 * t2; sxy += w * t2 * y; }
          a = (sw * sxy - sx * sy) / (sw * sxx - sx * sx); b = (sy - a * sx) / sw;
          var res = Y.map(function (v, t3) { return v - a * t3 - b - s[t3 % 7]; }), mad = K.median(res.map(Math.abs)) || 1;
          wts = res.map(function (r) { var u = Math.abs(r) / (6 * mad); return u < 1 ? (1 - u * u) * (1 - u * u) : 0; });
        }
        return { a: a, b: b, s: s };
      }
      L.on(function () {
        var D = decompose(), fit = Y.map(function (_, t) { return D.a * t + D.b + D.s[t % 7]; }), res = Y.map(function (v, t) { return v - fit[t]; });
        var med = K.median(res), rsd = 1.4826 * K.median(res.map(function (r) { return Math.abs(r - med); })), kk = kS.value;
        var mu = K.mean(Y), sd = K.sd(Y);
        fitL.setAttribute('d', K.path(fit.map(function (v, t) { return [A.sx(t), A.sy(v)]; })));
        yl.setAttribute('d', K.path(Y.map(function (v, t) { return [A.sx(t), A.sy(v)]; })));
        K.attr(zb, { y: A.sy(Math.min(135, mu + 3 * sd)), height: A.sy(Math.max(75, mu - 3 * sd)) - A.sy(Math.min(135, mu + 3 * sd)) });
        zb.style.display = showZ.value ? '' : 'none';
        K.attr(rb, { y: R.sy(K.clamp(med + kk * rsd, -15, 30)), height: R.sy(K.clamp(med - kk * rsd, -15, 30)) - R.sy(K.clamp(med + kk * rsd, -15, 30)) });
        var dflag = [], zflag = [];
        Y.forEach(function (v, t) {
          var an = Math.abs(res[t] - med) > kk * rsd, zf = Math.abs(v - mu) > 3 * sd;
          if (an) dflag.push(t); if (zf) zflag.push(t);
          K.attr(hs[t], { cx: A.sx(t), cy: A.sy(v) }); hs[t].style.fill = an ? L.color('red') : L.color('blue');
          if (zf && showZ.value) hs[t].style.stroke = L.color('amber'); else hs[t].style.stroke = 'var(--surface)';
          var r = K.clamp(res[t], -15, 30), y0 = R.sy(0), y1 = R.sy(r);
          K.attr(bars[t], { x: R.sx(t) - 7, width: 14, y: Math.min(y0, y1), height: Math.max(1, Math.abs(y1 - y0)), style: 'fill:' + (an ? L.color('red') : L.color('blue')) + ';opacity:' + (an ? 1 : 0.55) });
        });
        oN.set(zflag.length ? zflag.map(dl).join(', ') : 'none', zflag.length ? '' : 'warn');
        oD.set(dflag.length ? dflag.map(dl).join(', ') : 'none', dflag.length ? 'bad' : '');
        L.say('Weekday rhythm: Mondays +' + D.s[0].toFixed(1) + ', Sundays ' + K.fmt(D.s[6], 1) + '; trend +' + D.a.toFixed(2) + ' a day. ' +
          (zflag.length ? 'The naive z-score flags ' + zflag.map(dl).join(', ') + '. ' : 'The naive z-score flags <b>nothing</b>: the weekly swing makes σ huge. ') +
          'The residual flags <b>' + (dflag.length ? dflag.map(dl).join(', ') : 'nothing') + '</b>' + (dflag.indexOf(19) !== -1 ? ' — a busy Saturday, the quietest weekday, stands out once Saturdays are expected to be low.' : '.'));
      });
      L.button('Reset data', function () { Y = Y0.slice(); L.update(); });
      valueKeys(L, A, Y, { min: 75, max: 135, at: 19, name: dl });
    }
  };
})();
