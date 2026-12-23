/* Statistics track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---- Descriptive statistics: drag points, watch mean vs median ---- */
  LABS['descriptive-stats'] = {
    title: 'Drag the data and watch the centre move',
    goal: 'Drag any dot along the line, or tap the line to add one. Try pulling one dot far right.',
    h: 300,
    build: function (L) {
      var X0 = 60, X1 = 740, Y = 190, MAX = 20;
      var sx = function (v) { return X0 + v / MAX * (X1 - X0); };
      var vx = function (x) { return Math.max(0, Math.min(MAX, (x - X0) / (X1 - X0) * MAX)); };
      var data = [3, 1, 4, 3, 7, 2, 5, 3];
      var axis = L.svg('g');
      L.svg('line', { x1: X0, x2: X1, y1: Y, y2: Y, stroke: L.color('muted'), 'stroke-width': 2 }, axis);
      for (var t = 0; t <= MAX; t += 2) {
        L.svg('line', { x1: sx(t), x2: sx(t), y1: Y, y2: Y + 6, stroke: L.color('muted') }, axis);
        L.svg('text', { x: sx(t), y: Y + 22, 'text-anchor': 'middle', class: 'lab-dim', text: t }, axis);
      }
      var band = L.svg('rect', { y: 60, height: 120, rx: 8, fill: L.color('blue'), opacity: 0.1 });
      var meanL = L.svg('line', { y1: 50, y2: Y, stroke: L.color('red'), 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
      var medL = L.svg('line', { y1: 50, y2: Y, stroke: L.color('teal'), 'stroke-width': 2.5 });
      var meanT = L.svg('text', { y: 40, 'text-anchor': 'middle', 'font-weight': 700, fill: L.color('red') });
      var medT = L.svg('text', { y: 270, 'text-anchor': 'middle', 'font-weight': 700, fill: L.color('teal') });
      var dotsG = L.svg('g');
      var oMean = L.out('Mean'), oMed = L.out('Median'), oSd = L.out('Std dev (ddof=1)'), oN = L.out('n');
      var showSd = L.check({ label: 'Show ±1 std dev band', value: true });

      function stats() {
        var n = data.length, m = data.reduce(function (s, v) { return s + v; }, 0) / n;
        var s = data.slice().sort(function (a, b) { return a - b; });
        var med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
        var sd = n > 1 ? Math.sqrt(data.reduce(function (a, v) { return a + (v - m) * (v - m); }, 0) / (n - 1)) : 0;
        return { n: n, m: m, med: med, sd: sd };
      }
      function rebuild() {
        dotsG.innerHTML = '';
        data.forEach(function (v, i) {
          var c = L.svg('circle', { r: 11, fill: L.color('blue'), stroke: L.color('surface'), 'stroke-width': 2.5 }, dotsG);
          c.dataset.i = i;
          L.drag(c, function (x) { data[i] = Math.round(vx(x) * 2) / 2; L.update(); });
        });
        L.update();
      }
      L.on(function () {
        var st = stats();
        /* stack equal values so every dot stays visible */
        var seen = {};
        dotsG.querySelectorAll('circle').forEach(function (c) {
          var v = data[+c.dataset.i], k = seen[v] = (seen[v] || 0) + 1;
          c.setAttribute('cx', sx(v)); c.setAttribute('cy', Y - 14 - (k - 1) * 24);
        });
        meanL.setAttribute('x1', sx(st.m)); meanL.setAttribute('x2', sx(st.m));
        medL.setAttribute('x1', sx(st.med)); medL.setAttribute('x2', sx(st.med));
        meanT.setAttribute('x', sx(st.m)); meanT.textContent = 'mean ' + st.m.toFixed(2);
        medT.setAttribute('x', sx(st.med)); medT.textContent = 'median ' + st.med.toFixed(1);
        band.setAttribute('x', sx(Math.max(0, st.m - st.sd)));
        band.setAttribute('width', Math.max(0, sx(Math.min(MAX, st.m + st.sd)) - sx(Math.max(0, st.m - st.sd))));
        band.style.display = showSd.value ? '' : 'none';
        oMean.set(st.m.toFixed(2)); oMed.set(st.med.toFixed(1)); oSd.set(st.sd.toFixed(2)); oN.set(st.n);
        var gap = st.m - st.med;
        L.say(Math.abs(gap) < 0.5
          ? 'Mean and median agree — the data are roughly <b>symmetric</b>.'
          : 'The mean sits <b>' + Math.abs(gap).toFixed(2) + '</b> ' + (gap > 0 ? 'right' : 'left') + ' of the median: one far-out value <b>drags the mean</b>, the median barely moves. Use the median for skewed data.');
      });
      L.click(function (x, y) {
        if (y < 60 || data.length >= 16) return;
        data.push(Math.round(vx(x) * 2) / 2); rebuild();
      });
      L.button('Add outlier (17)', function () { if (data.length < 16) { data.push(17); rebuild(); } });
      L.button('Reset', function () { data = [3, 1, 4, 3, 7, 2, 5, 3]; rebuild(); });
      rebuild();
    }
  };
})();

/* ---- Statistics labs 2–9 ---- */
(function () {
  'use strict';
  /* reduced motion: the engine draws one still frame and waits for play; run a few simulated seconds up front
     so labs whose picture comes from their loop still open on a meaningful state */
  function primeLoop(L, fn, n) {
    L.loop(fn);
    if (L.reduce) setTimeout(function () { for (var i = 0; i < (n || 120); i++) fn(1 / 30); L.update(); }, 0);
  }
  /* keyboard path for clickable SVG shapes: Tab to it, Enter / Space runs fn; focus follows the redraw */
  function llKey(node, key, label, fn) {
    node.setAttribute('tabindex', '0'); node.setAttribute('role', 'button'); node.setAttribute('data-llkey', key);
    if (label) node.setAttribute('aria-label', label);
    node.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault(); e.stopPropagation();
      var host = node.ownerSVGElement; fn(e);
      if (host) requestAnimationFrame(function () { var n = host.querySelector('[data-llkey="' + key + '"]'); if (n && n !== document.activeElement) n.focus({ preventScroll: true }); });
    });
  }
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
  /* Student t: regularized incomplete beta (Numerical Recipes betacf) */
  function lgamma(x) {
    var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, tmp = x + 5.5; tmp -= (x + 0.5) * Math.log(tmp);
    var ser = 1.000000000190015;
    for (var j = 0; j < 6; j++) ser += c[j] / ++y;
    return -tmp + Math.log(2.5066282746310005 * ser / x);
  }
  function betacf(a, b, x) {
    var qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; var h = d;
    for (var m = 1; m <= 200; m++) {
      var m2 = 2 * m, aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d;
      var del = d * c; h *= del; if (Math.abs(del - 1) < 3e-12) break;
    }
    return h;
  }
  function ibeta(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function tcdf(t, df) { var x = df / (df + t * t), p = 0.5 * ibeta(df / 2, 0.5, x); return t > 0 ? 1 - p : p; }
  function tppf(p, df) { var lo = -60, hi = 60; for (var i = 0; i < 90; i++) { var m = (lo + hi) / 2; if (tcdf(m, df) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  function tpdf(t, df) { return Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2)) / Math.sqrt(df * Math.PI) * Math.pow(1 + t * t / df, -(df + 1) / 2); }

  /* ================= Distributions ================= */
  LABS['distributions'] = {
    title: 'Shape the bell curve and ask it a question',
    goal: 'Move μ and σ, then drag the red handle along the axis. How likely is a height below it?',
    h: 330,
    build: function (L) {
      var A = K.axes(L, { x0: 60, x1: 760, y0: 40, y1: 270, xmin: 120, xmax: 220, ymin: 0, ymax: 0.085,
        xticks: [120, 130, 140, 150, 160, 170, 180, 190, 200, 210, 220], yticks: [], xlabel: 'height (cm)' });
      var shade = L.svg('path', { style: 'fill:' + L.color('blue') + ';opacity:.22' });
      var curve = L.svg('path', { style: 'fill:none;stroke:' + L.color('blue') + ';stroke-width:3' });
      var muL = L.svg('line', { y1: 40, y2: 270, style: 'stroke:var(--muted);stroke-dasharray:4 4' });
      var cutL = L.svg('line', { y1: 50, y2: 270, style: 'stroke:' + L.color('red') + ';stroke-width:2.5' });
      var cutT = K.t(L, 0, 36, '', { anchor: 'middle', weight: 700, fill: L.color('red') });
      var probT = K.t(L, 0, 0, '', { anchor: 'middle', weight: 700, size: 16, fill: L.color('blue') });
      var handle = L.svg('circle', { r: 13, cy: 270, style: 'fill:' + L.color('red') + ';stroke:var(--surface);stroke-width:3' });
      var mu = L.slider({ label: 'Mean μ', min: 150, max: 190, step: 1, value: 170, fmt: function (v) { return v + ' cm'; } });
      var sg = L.slider({ label: 'Std dev σ', min: 5, max: 20, step: 0.5, value: 10, fmt: function (v) { return v + ' cm'; } });
      var mode = L.select({ label: 'Shade', options: [['below', 'Below cut'], ['1', '±1σ'], ['2', '±2σ'], ['3', '±3σ']], value: 'below' });
      var oZ = L.out('z of the cut'), oP = L.out('Shaded area');
      var cut = 185;
      L.drag(handle, function (x) { cut = Math.round(K.clamp(A.ix(x), 121, 219)); L.update(); }, { label: 'Cut-off: left / right arrows' });
      /* keyboard path (drag stays as a shortcut) */
      var cS = L.slider({ label: 'Cut height', min: 121, max: 219, step: 1, value: cut, fmt: function (v) { return v + ' cm'; } });
      cS.input.addEventListener('input', function () { cut = cS.value; }, true);
      L.on(function () { cS.set(cut); });
      L.on(function () {
        var m = mu.value, s = sg.value, pts = [];
        for (var x = 120; x <= 220.01; x += 0.5) pts.push([A.sx(x), A.sy(Math.min(0.085, K.pdf(x, m, s)))]);
        curve.setAttribute('d', K.path(pts));
        var lo, hi, below = mode.value === 'below';
        if (below) { lo = 120; hi = cut; } else { var k = +mode.value; lo = Math.max(120, m - k * s); hi = Math.min(220, m + k * s); }
        var sp = [[A.sx(lo), A.sy(0)]];
        for (var u = lo; u <= hi; u += 0.5) sp.push([A.sx(u), A.sy(Math.min(0.085, K.pdf(u, m, s)))]);
        sp.push([A.sx(hi), A.sy(Math.min(0.085, K.pdf(hi, m, s)))], [A.sx(hi), A.sy(0)]);
        shade.setAttribute('d', K.path(sp) + 'Z');
        var p = below ? K.cdf(cut, m, s) : K.cdf(m + mode.value * s, m, s) - K.cdf(m - mode.value * s, m, s);
        K.attr(muL, { x1: A.sx(m), x2: A.sx(m) });
        [cutL, cutT, handle].forEach(function (e) { e.style.display = below ? '' : 'none'; });
        K.attr(cutL, { x1: A.sx(cut), x2: A.sx(cut) }); handle.setAttribute('cx', A.sx(cut));
        K.setT(cutT, A.sx(cut), null, cut + ' cm');
        var mid = below ? Math.min(m, cut - 6) : m;
        K.setT(probT, A.sx(K.clamp(mid, 132, 208)), Math.max(70, A.sy(K.pdf(m, m, s)) - 14), (p * 100).toFixed(1) + '%');
        var z = (cut - m) / s;
        oZ.set(below ? K.fmt(z, 2) : '±' + mode.value);
        oP.set((p * 100).toFixed(1) + '%');
        L.say(below
          ? 'A cut at <b>' + cut + ' cm</b> is <b>' + K.fmt(z, 2) + ' σ</b> from the mean, so <b>' + (p * 100).toFixed(1) + '%</b> of people are shorter. Only z matters: move μ and the cut together and the share stays put.'
          : 'Whatever μ and σ you pick, <b>±' + mode.value + 'σ</b> always holds <b>' + (p * 100).toFixed(1) + '%</b> of the area — the 68–95–99.7 rule.');
      });
    }
  };

  /* ================= Central limit theorem ================= */
  LABS['central-limit'] = {
    title: 'Roll dice, average them, watch a bell appear',
    goal: 'Pick a population (even a lopsided one) and set n. Means of n rolls pile up into a normal curve.',
    h: 340,
    build: function (L) {
      var POPS = { flat: [1, 1, 1, 1, 1, 1], skew: [40, 25, 15, 10, 6, 4], ends: [30, 6, 14, 14, 6, 30] };
      var pop = L.select({ label: 'Population (one die)', options: [['flat', 'Fair die'], ['skew', 'Skewed'], ['ends', 'Two humps']], value: 'flat' });
      var nS = L.slider({ label: 'Rolls averaged, n', min: 1, max: 30, step: 1, value: 4 });
      var auto = L.check({ label: 'Keep rolling', value: true });
      var oN = L.out('Samples'), oM = L.out('Mean of means'), oSd = L.out('SD of means'), oTh = L.out('σ / √n');
      var rnd = L.rand(7);
      K.t(L, 40, 34, 'Population', { weight: 700 });
      var PB = K.axes(L, { x0: 40, x1: 230, y0: 60, y1: 290, xmin: 0.5, xmax: 6.5, ymin: 0, ymax: 0.5, xticks: [1, 2, 3, 4, 5, 6], yticks: [] });
      var pbars = [1, 2, 3, 4, 5, 6].map(function () { return L.svg('rect', { rx: 3, style: 'fill:' + L.color('purple') + ';opacity:.8' }); });
      K.t(L, 290, 34, 'Means of n rolls', { weight: 700 });
      var H = K.axes(L, { x0: 290, x1: 770, y0: 60, y1: 290, xmin: 1, xmax: 6, ymin: 0, ymax: 1, xticks: [1, 2, 3, 4, 5, 6], yticks: [] });
      var NB = 50, bw = 5 / NB, counts, means, ymax = 10;
      var hb = []; for (var i = 0; i < NB; i++) hb.push(L.svg('rect', { rx: 1.5, style: 'fill:' + L.color('blue') }));
      var nc = L.svg('path', { style: 'fill:none;stroke:' + L.color('red') + ';stroke-width:2.5' });
      function popStats() {
        var w = POPS[pop.value], tot = K.sum(w), m = 0, v = 0;
        w.forEach(function (p, k) { m += (k + 1) * p / tot; });
        w.forEach(function (p, k) { v += (k + 1 - m) * (k + 1 - m) * p / tot; });
        return { w: w, tot: tot, m: m, s: Math.sqrt(v) };
      }
      function roll(ps) { var r = rnd() * ps.tot, k = 0; while (r > ps.w[k]) { r -= ps.w[k]; k++; } return k + 1; }
      function clear() { counts = []; for (var i = 0; i < NB; i++) counts.push(0); means = []; ymax = 10; }
      function draw(cnt) {
        var ps = popStats(), n = nS.value;
        for (var j = 0; j < cnt && means.length < 20000; j++) {
          var s = 0; for (var k = 0; k < n; k++) s += roll(ps);
          var m = s / n; means.push(m);
          counts[Math.min(NB - 1, Math.floor((m - 1) / bw + 1e-9))]++;
        }
      }
      clear();
      var lastKey = '';
      L.on(function () {
        var key = pop.value + '|' + nS.value;
        if (key !== lastKey) { lastKey = key; clear(); draw(40); }
        var ps = popStats(), n = nS.value;
        ps.w.forEach(function (p, k) {
          var hgt = 230 * (p / ps.tot) / 0.5;
          K.attr(pbars[k], { x: PB.sx(k + 1) - 12, width: 24, y: 290 - hgt, height: hgt });
        });
        var mx = Math.max.apply(null, counts); ymax = Math.max(ymax, mx * 1.1);
        counts.forEach(function (c, i) { var h = 225 * c / ymax; K.attr(hb[i], { x: H.sx(1 + i * bw) + 0.5, width: Math.max(1, H.sx(1 + bw) - H.sx(1) - 1), y: 290 - h, height: h }); });
        var se = ps.s / Math.sqrt(n), N = means.length, pts = [];
        for (var x = 1; x <= 6.001; x += 0.02) pts.push([H.sx(x), Math.max(60, 290 - 225 * (N * bw * K.pdf(x, ps.m, se)) / ymax)]);
        nc.setAttribute('d', K.path(pts));
        nc.style.display = n >= 2 ? '' : 'none';
        var sdm = N > 2 ? K.sd(means) : 0;
        oN.set(N.toLocaleString()); oSd.set(sdm.toFixed(3)); oTh.set(se.toFixed(3)); oM.set(N ? K.mean(means).toFixed(3) : '–');
        L.say(n === 1
          ? 'With n = 1 each "mean" is a single roll, so the histogram just copies the population. Raise n.'
          : 'Averages of <b>' + n + '</b> rolls spread by <b>' + sdm.toFixed(3) + '</b>, matching σ/√n = <b>' + se.toFixed(3) + '</b>' +
            (pop.value === 'flat' ? '' : ', even though the population is not bell-shaped at all') + '. Quadruple n to halve the spread.');
      });
      L.button('+1,000 samples', function () { draw(1000); L.update(); });
      L.button('Clear', function () { clear(); L.update(); });
      primeLoop(L, function () { if (auto.value && means.length < 20000) { draw(12); L.update(); } });
    }
  };

  /* ================= Bayes ================= */
  LABS['bayes'] = {
    title: 'A positive test: how worried should you be?',
    goal: 'Change how rare the disease is and how good the test is. Count the truly sick among everyone who tests positive.',
    h: 340,
    build: function (L) {
      var COLS = 50, GX = 30, GY = 52, SP = 10.6;
      K.t(L, GX, 34, '1,000 people tested', { weight: 700 });
      var dots = [];
      for (var i = 0; i < 1000; i++) dots.push(L.svg('circle', { cx: GX + (i % COLS) * SP + 5, cy: GY + Math.floor(i / COLS) * SP + 5, r: 4.2 }));
      var legend = [['Sick, test +', 'red', 1], ['Healthy, test + (false alarm)', 'amber', 1], ['Sick, missed by test', 'red', 0], ['Healthy, test −', 'muted', 0]];
      legend.forEach(function (l, k) {
        var x = GX + (k % 2) * 260, y = 290 + Math.floor(k / 2) * 26;
        L.svg('circle', { cx: x + 7, cy: y - 5, r: 7, style: l[2] ? 'fill:' + L.color(l[1]) : 'fill:none;stroke-width:2;stroke:' + (l[1] === 'muted' ? 'var(--line-strong)' : L.color(l[1])) });
        K.t(L, x + 20, y, l[0], { dim: 1 });
      });
      K.t(L, 640, 34, 'Tested +', { weight: 700 });
      var bTP = L.svg('rect', { x: 620, width: 60, rx: 4, style: 'fill:' + L.color('red') });
      var bFP = L.svg('rect', { x: 620, width: 60, rx: 4, style: 'fill:' + L.color('amber') });
      var tTP = K.t(L, 690, 0, '', { weight: 700 }), tFP = K.t(L, 690, 0, '', { weight: 700 });
      var prev = L.slider({ label: 'Prevalence (how common)', min: 0.1, max: 30, step: 0.1, value: 1, fmt: function (v) { return v + '%'; } });
      var sens = L.slider({ label: 'Sensitivity (catches the sick)', min: 50, max: 100, step: 1, value: 90, fmt: function (v) { return v + '%'; } });
      var fpr = L.slider({ label: 'False-positive rate', min: 0, max: 30, step: 0.5, value: 10, fmt: function (v) { return v + '%'; } });
      var oP = L.out('P(sick | +)'), oPos = L.out('Positives / 1,000');
      L.on(function () {
        var p = prev.value / 100, se = sens.value / 100, f = fpr.value / 100;
        var sick = Math.round(1000 * p), tp = Math.round(sick * se), fp = Math.round((1000 - sick) * f);
        dots.forEach(function (d, i) {
          var st;
          if (i < tp) st = 'fill:' + L.color('red');
          else if (i < sick) st = 'fill:none;stroke-width:1.6;stroke:' + L.color('red');
          else if (i < sick + fp) st = 'fill:' + L.color('amber');
          else st = 'fill:var(--line)';
          d.setAttribute('style', st);
        });
        var post = (se * p) / ((se * p + f * (1 - p)) || 1);
        var tot = tp + fp, H = 220, top = 52;
        var hTP = tot ? H * tp / tot : 0;
        K.attr(bFP, { y: top, height: Math.max(0, H - hTP - (tp && fp ? 2 : 0)) });
        K.attr(bTP, { y: top + H - hTP, height: hTP });
        K.setT(tTP, null, K.clamp(top + H - hTP / 2 + 5, top + 36, top + H), tp + ' sick'); tTP.style.display = tp ? '' : 'none';
        K.setT(tFP, null, K.clamp(top + (H - hTP) / 2 + 5, top + 14, top + H - 30), fp + ' healthy'); tFP.style.display = fp ? '' : 'none';
        oP.set((post * 100).toFixed(1) + '%', post < 0.5 ? 'warn' : 'good'); oPos.set(tot);
        L.say('Of <b>' + tot + '</b> positive results only <b>' + tp + '</b> are truly sick, so a positive means a <b>' + (post * 100).toFixed(1) + '%</b> chance of disease. ' +
          (post < 0.5 ? 'When a disease is rare, false alarms from the huge healthy group swamp the true cases.' : 'Common disease or a very clean test: now a positive is convincing.'));
      });
    }
  };

  /* ================= Hypothesis testing ================= */
  LABS['hypothesis-testing'] = {
    title: 'Is the new layout really better, or just noise?',
    goal: 'Shift the new layout’s times and widen the spread. Watch t move on the null curve and p cross α.',
    h: 360,
    build: function (L) {
      var OLD = [52, 48, 55, 50, 47, 53, 49, 51], NEW = [56, 52, 59, 50, 55, 57, 51, 56];
      var A = K.axes(L, { x0: 90, x1: 770, y0: 30, y1: 150, xmin: 30, xmax: 75, ymin: 0, ymax: 1, xticks: [30, 35, 40, 45, 50, 55, 60, 65, 70, 75], yticks: [], xlabel: '' });
      K.t(L, 20, 85, 'Old', { weight: 700, fill: L.color('blue') });
      K.t(L, 20, 135, 'New', { weight: 700, fill: L.color('red') });
      var gO = L.svg('g'), gN = L.svg('g');
      var mO = L.svg('line', { y1: 40, y2: 95, style: 'stroke:' + L.color('blue') + ';stroke-width:3' });
      var mN = L.svg('line', { y1: 98, y2: 148, style: 'stroke:' + L.color('red') + ';stroke-width:3' });
      var T = K.axes(L, { x0: 90, x1: 770, y0: 200, y1: 320, xmin: -6, xmax: 6, ymin: 0, ymax: 0.42, xticks: [-6, -4, -2, 0, 2, 4, 6], yticks: [], xlabel: 'null t(14)' });
      var tails = L.svg('path', { style: 'fill:' + L.color('red') + ';opacity:.35' });
      var nullC = L.svg('path', { style: 'fill:none;stroke:var(--muted);stroke-width:2.5' });
      var crit = [0, 1].map(function () { return L.svg('line', { y1: 205, y2: 320, style: 'stroke:' + L.color('amber') + ';stroke-width:2;stroke-dasharray:5 4' }); });
      var tm = L.svg('line', { y1: 192, y2: 320, style: 'stroke:' + L.color('red') + ';stroke-width:3' });
      var tT = K.t(L, 0, 188, '', { anchor: 'middle', weight: 700, fill: L.color('red') });
      var shift = L.slider({ label: 'Shift new times by', min: -6, max: 8, step: 0.25, value: 0, fmt: function (v) { return (v > 0 ? '+' : '') + v + ' s'; } });
      var spread = L.slider({ label: 'Spread within groups ×', min: 0.5, max: 3, step: 0.1, value: 1, fmt: function (v) { return v.toFixed(1) + '×'; } });
      var alpha = L.select({ label: 'Significance level α', options: [['0.01', '0.01'], ['0.05', '0.05'], ['0.1', '0.10']], value: '0.05' });
      var oD = L.out('Mean difference'), oT = L.out('t'), oP = L.out('p-value'), oR = L.out('Decision');
      function circles(g, col) { for (var i = 0; i < 8; i++) L.svg('circle', { r: 9, style: 'fill:' + col + ';opacity:.85;stroke:var(--surface);stroke-width:2' }, g); }
      circles(gO, L.color('blue')); circles(gN, L.color('red'));
      var pts = []; for (var x = -6; x <= 6.001; x += 0.05) pts.push([T.sx(x), T.sy(tpdf(x, 14))]);
      nullC.setAttribute('d', K.path(pts));
      function place(g, data, y0) {
        var seen = {};
        Array.prototype.forEach.call(g.children, function (c, i) {
          var v = data[i], key = Math.round(v * 1.2), k = seen[key] = (seen[key] || 0) + 1;
          K.attr(c, { cx: A.sx(K.clamp(v, 30, 75)), cy: y0 - (k - 1) * 16 });
        });
      }
      function tailPath(from, to) {
        var q = [[T.sx(from), T.sy(0)]];
        for (var x = from; x <= to + 1e-9; x += 0.05) q.push([T.sx(x), T.sy(tpdf(x, 14))]);
        q.push([T.sx(to), T.sy(0)]); return K.path(q) + 'Z';
      }
      L.on(function () {
        var mo0 = K.mean(OLD), mn0 = K.mean(NEW), f = spread.value;
        var o = OLD.map(function (v) { return mo0 + (v - mo0) * f; });
        var nw = NEW.map(function (v) { return mn0 + (v - mn0) * f + shift.value; });
        place(gO, o, 82); place(gN, nw, 136);
        var mo = K.mean(o), mn = K.mean(nw);
        K.attr(mO, { x1: A.sx(mo), x2: A.sx(mo) }); K.attr(mN, { x1: A.sx(mn), x2: A.sx(mn) });
        var so = K.sd(o), sn = K.sd(nw);
        var sp = Math.sqrt((so * so * 7 + sn * sn * 7) / 14);
        var t = (mn - mo) / (sp * Math.sqrt(2 / 8));
        var p = 2 * (1 - tcdf(Math.abs(t), 14));
        var a = +alpha.value, tc = tppf(1 - a / 2, 14);
        var ta = Math.min(6, Math.abs(t));
        tails.setAttribute('d', ta < 6 ? tailPath(ta, 6) + ' ' + tailPath(-6, -ta) : '');
        K.attr(crit[0], { x1: T.sx(tc), x2: T.sx(tc) }); K.attr(crit[1], { x1: T.sx(-tc), x2: T.sx(-tc) });
        var tx = T.sx(K.clamp(t, -6, 6));
        K.attr(tm, { x1: tx, x2: tx }); K.setT(tT, K.clamp(tx, 140, 720), null, 't = ' + K.fmt(t, 2));
        var rej = p < a;
        oD.set((mn - mo > 0 ? '+' : '') + K.fmt(mn - mo, 2) + ' s'); oT.set(K.fmt(t, 2));
        oP.set(p < 0.0001 ? '< 0.0001' : p.toFixed(4), rej ? 'good' : 'warn');
        oR.set(rej ? 'Reject H₀' : 'Keep H₀', rej ? 'good' : 'warn');
        L.say('A gap of <b>' + K.fmt(mn - mo, 1) + ' s</b> ' + (rej ? 'is too big to be luck: p = ' + p.toFixed(3) + ' &lt; α = ' + a + '.' : 'could easily be noise: p = ' + p.toFixed(3) + ' ≥ α = ' + a + '.') +
          ' The same gap with more spread gives a smaller t: significance is <b>signal ÷ noise</b>.');
      });
    }
  };

  /* ================= Correlation vs causation ================= */
  LABS['correlation'] = {
    title: 'Ice cream and sunburn: a hidden third factor',
    goal: 'Hot days drive both. Turn up the temperature effect, then hold temperature fixed and see what is left.',
    h: 340,
    build: function (L) {
      var N = 60, rnd = L.rand(7), Tz = [], E1 = [], E2 = [];
      for (var i = 0; i < N; i++) { Tz.push(K.gauss(rnd)); E1.push(K.gauss(rnd)); E2.push(K.gauss(rnd)); }
      var A = K.axes(L, { x0: 60, x1: 560, y0: 30, y1: 300, xmin: -3.2, xmax: 3.2, ymin: -3.2, ymax: 3.2, xticks: [], yticks: [], xlabel: 'ice-cream sales →', ylabel: '↑ sunburn cases' });
      L.svg('line', { x1: 60, x2: 60, y1: 30, y2: 300, style: 'stroke:var(--muted);stroke-width:1.5' });
      var line = L.svg('line', { style: 'stroke:var(--text);stroke-width:2.5;opacity:.7' });
      var dots = []; for (var j = 0; j < N; j++) dots.push(L.svg('circle', { r: 9, style: 'stroke:var(--surface);stroke-width:1.5' }));
      function mix(u) { var a = [59, 125, 216], b = [211, 38, 31]; return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * u); }).join(',') + ')'; }
      K.t(L, 600, 50, 'Day temperature', { weight: 700 });
      for (var k = 0; k < 10; k++) L.svg('rect', { x: 600 + k * 16, y: 62, width: 16, height: 14, style: 'fill:' + mix(k / 9) });
      K.t(L, 600, 96, 'cool', { dim: 1 }); K.t(L, 760, 96, 'hot', { dim: 1, anchor: 'end' });
      var big = K.t(L, 680, 180, '', { anchor: 'middle', weight: 800, size: 44 });
      var bigL = K.t(L, 680, 208, '', { anchor: 'middle', dim: 1 });
      var conf = L.slider({ label: 'Temperature drives both', min: 0, max: 0.98, step: 0.01, value: 0.9, fmt: function (v) { return Math.round(v * 100) + '%'; } });
      var direct = L.slider({ label: 'Real effect: ice cream → sunburn', min: 0, max: 0.8, step: 0.05, value: 0, fmt: function (v) { return v.toFixed(2); } });
      var hold = L.check({ label: 'Hold temperature fixed', value: false });
      var oR = L.out('r (ice, sunburn)'), oRp = L.out('r, temp fixed');
      function corr(x, y) { var mx = K.mean(x), my = K.mean(y), sxy = 0, sxx = 0, syy = 0; for (var i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); syy += (y[i] - my) * (y[i] - my); } return sxy / Math.sqrt(sxx * syy); }
      function resid(y, x) { var mx = K.mean(x), my = K.mean(y), sxy = 0, sxx = 0; for (var i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) * (x[i] - mx); } var b = sxy / sxx; return y.map(function (v, i) { return v - my - b * (x[i] - mx); }); }
      var tmin = Math.min.apply(null, Tz), tmax = Math.max.apply(null, Tz);
      L.on(function () {
        var s = conf.value, c = direct.value, q = Math.sqrt(1 - s * s);
        var ice = Tz.map(function (t, i) { return s * t + q * E1[i]; });
        var sun = Tz.map(function (t, i) { return s * t + q * E2[i] + c * ice[i]; });
        var r = corr(ice, sun), rp = corr(resid(ice, Tz), resid(sun, Tz));
        var X = hold.value ? resid(ice, Tz) : ice, Y = hold.value ? resid(sun, Tz) : sun;
        var sy = K.sd(Y) || 1, sx = K.sd(X) || 1, mx = K.mean(X), my = K.mean(Y);
        dots.forEach(function (d, i) {
          K.attr(d, { cx: A.sx(K.clamp((X[i] - mx) / sx, -3.1, 3.1)), cy: A.sy(K.clamp((Y[i] - my) / sy, -3.1, 3.1)) });
          d.style.fill = mix((Tz[i] - tmin) / (tmax - tmin));
        });
        var rr = hold.value ? rp : r;
        K.attr(line, { x1: A.sx(-3), y1: A.sy(-3 * rr), x2: A.sx(3), y2: A.sy(3 * rr) });
        big.textContent = K.fmt(rr, 2); big.style.fill = Math.abs(rr) > 0.3 ? L.color('red') : 'var(--muted)';
        bigL.textContent = hold.value ? 'r with temperature fixed' : 'Pearson r';
        oR.set(K.fmt(r, 2)); oRp.set(K.fmt(rp, 2), Math.abs(rp) > 0.2 ? 'bad' : 'good');
        L.say(c === 0
          ? (s > 0.5 ? 'Ice cream and sunburn look linked (r = ' + K.fmt(r, 2) + '), yet ice cream causes nothing here: hold temperature fixed and r falls to <b>' + K.fmt(rp, 2) + '</b>.' : 'With little shared cause, the two barely move together.')
          : 'Now ice cream really does add sunburn, so a link survives with temperature fixed (r = <b>' + K.fmt(rp, 2) + '</b>). Controlling for the confounder is what separates the two.');
      });
    }
  };

  /* ================= Confidence intervals ================= */
  LABS['confidence-intervals'] = {
    title: 'Draw samples and count how often the interval catches μ',
    goal: 'Each bar is one sample’s interval; the true mean is 50. Draw many and compare the hit rate with the level.',
    h: 360,
    build: function (L) {
      var MU = 50, SIG = 10, ROWS = 25, rnd = L.rand(184);
      var A = K.axes(L, { x0: 50, x1: 750, y0: 30, y1: 320, xmin: 25, xmax: 75, ymin: 0, ymax: 1, xticks: [25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75], yticks: [], xlabel: '' });
      L.svg('line', { x1: A.sx(MU), x2: A.sx(MU), y1: 26, y2: 320, style: 'stroke:' + L.color('teal') + ';stroke-width:2.5' });
      K.t(L, A.sx(MU) + 8, 20, 'true μ = 50', { weight: 700, fill: L.color('teal') });
      var bars = [], cen = [];
      for (var i = 0; i < ROWS; i++) { bars.push(L.svg('line', { style: 'stroke-width:6;stroke-linecap:round' })); cen.push(L.svg('circle', { r: 3.5, style: 'fill:var(--surface)' })); }
      var nS = L.slider({ label: 'Sample size n', min: 3, max: 60, step: 1, value: 10 });
      var lvl = L.select({ label: 'Confidence level', options: [['80', '80%'], ['90', '90%'], ['95', '95%'], ['99', '99%']], value: '95' });
      var auto = L.check({ label: 'Keep drawing', value: false });
      var oC = L.out('Caught μ'), oW = L.out('Avg width');
      var hist = [], hits = 0, widths = 0, total = 0, key = '';
      function sample() {
        var n = nS.value, x = []; for (var i = 0; i < n; i++) x.push(MU + SIG * K.gauss(rnd));
        var m = K.mean(x), s = K.sd(x), t = tppf(1 - (1 - lvl.value / 100) / 2, n - 1), h = t * s / Math.sqrt(n);
        var ok = m - h <= MU && MU <= m + h;
        hist.push([m - h, m + h, ok, m]); if (hist.length > ROWS) hist.shift();
        hits += ok ? 1 : 0; widths += 2 * h; total++;
      }
      L.on(function () {
        var k = nS.value + '|' + lvl.value;
        if (k !== key) { key = k; hist = []; hits = 0; widths = 0; total = 0; for (var i = 0; i < 20; i++) sample(); }
        bars.forEach(function (b, i) {
          var h = hist[i], y = 40 + i * 11.3;
          b.style.display = cen[i].style.display = h ? '' : 'none';
          if (!h) return;
          K.attr(b, { x1: A.sx(K.clamp(h[0], 25, 75)), x2: A.sx(K.clamp(h[1], 25, 75)), y1: y, y2: y });
          b.style.stroke = h[2] ? L.color('blue') : L.color('red');
          K.attr(cen[i], { cx: A.sx(K.clamp(h[3], 25, 75)), cy: y });
        });
        var cov = hits / total;
        oC.set((cov * 100).toFixed(1) + '% of ' + total, Math.abs(cov * 100 - lvl.value) < 4 ? 'good' : 'warn'); oW.set((widths / total).toFixed(2));
        L.say('<b>' + hits + ' of ' + total + '</b> intervals caught μ (' + (cov * 100).toFixed(1) + '%, target ' + lvl.value + '%). The level describes the <b>method</b>: any single bar either contains 50 or it doesn’t. Bigger n → narrower bars; higher level → wider.');
      });
      L.button('Draw 1', function () { sample(); L.update(); }, { primary: true });
      L.button('Draw 100', function () { for (var i = 0; i < 100; i++) sample(); L.update(); });
      var acc = 0;
      L.loop(function (dt) { if (!auto.value) return; acc += dt; if (acc > 0.12) { acc = 0; sample(); L.update(); } });
    }
  };

  /* ================= Bootstrap ================= */
  LABS['bootstrap'] = {
    title: 'Resample your own data to measure its uncertainty',
    goal: 'Drag the 8 data points, then resample with replacement. The spread of the resampled statistic is its standard error.',
    h: 360,
    build: function (L) {
      var X = [3, 5, 6, 7, 9, 12, 15, 22], rnd = L.rand(1), boot = [], last = null;
      var A = K.axes(L, { x0: 60, x1: 760, y0: 30, y1: 92, xmin: 0, xmax: 30, ymin: 0, ymax: 1, xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [] });
      K.t(L, 60, 24, 'Your data (drag)', { weight: 700 });
      var pts = X.map(function (v, i) {
        var c = L.svg('circle', { r: 11, style: 'fill:' + L.color('purple') + ';stroke:var(--surface);stroke-width:2.5' });
        L.drag(c, function (x) { X[i] = Math.round(K.clamp(A.ix(x), 0, 30) * 2) / 2; boot = []; last = null; L.update(); });
        return c;
      });
      K.t(L, 60, 152, 'Resample', { weight: 700 });
      var chips = []; for (var i = 0; i < 8; i++) {
        L.svg('rect', { x: 150 + i * 56, y: 131, width: 48, height: 30, rx: 8, style: 'fill:var(--surface-2);stroke:var(--line-strong)' });
        chips.push(K.t(L, 174 + i * 56, 152, '', { anchor: 'middle', weight: 700, mono: 1 }));
      }
      var resT = K.t(L, 610, 152, '', { weight: 700, fill: L.color('blue') });
      var H = K.axes(L, { x0: 60, x1: 760, y0: 190, y1: 320, xmin: 0, xmax: 30, ymin: 0, ymax: 1, xticks: [0, 5, 10, 15, 20, 25, 30], yticks: [] });
      var NB = 60, hb = []; for (var b = 0; b < NB; b++) hb.push(L.svg('rect', { style: 'fill:' + L.color('blue') }));
      var ciL = [0, 1].map(function () { return L.svg('line', { y1: 182, y2: 320, style: 'stroke:' + L.color('red') + ';stroke-width:2.5;stroke-dasharray:5 4' }); });
      var stat = L.select({ label: 'Statistic', options: [['mean', 'Mean'], ['median', 'Median']], value: 'mean' });
      var oX = L.out('Statistic of data'), oB = L.out('Resamples B'), oS = L.out('Bootstrap SE'), oCI = L.out('95% CI');
      var f = function (a) { return stat.value === 'mean' ? K.mean(a) : K.median(a); };
      function one() { var r = []; for (var i = 0; i < 8; i++) r.push(X[Math.floor(rnd() * 8)]); boot.push(f(r)); return r; }
      var sKey = stat.value;
      L.on(function () {
        if (stat.value !== sKey) { sKey = stat.value; boot = []; last = null; }
        var seen = {};
        pts.forEach(function (c, i) { var k = seen[X[i]] = (seen[X[i]] || 0) + 1; K.attr(c, { cx: A.sx(X[i]), cy: 78 - (k - 1) * 22 }); });
        chips.forEach(function (c, i) { c.textContent = last ? last[i] : '·'; });
        resT.textContent = last ? '→ ' + stat.value + ' ' + f(last).toFixed(2) : '';
        var cnt = []; for (var b = 0; b < NB; b++) cnt.push(0);
        boot.forEach(function (v) { cnt[Math.min(NB - 1, Math.floor(v / 0.5))]++; });
        var mx = Math.max(1, Math.max.apply(null, cnt));
        cnt.forEach(function (c, b) { var h = 120 * c / mx; K.attr(hb[b], { x: H.sx(b * 0.5) + 0.5, width: H.sx(0.5) - H.sx(0) - 1, y: 320 - h, height: h }); });
        var B = boot.length;
        oB.set(B.toLocaleString()); oX.set(f(X).toFixed(3));
        if (B > 20) {
          var lo = K.pct(boot, 2.5), hi = K.pct(boot, 97.5);
          oS.set(K.sd(boot).toFixed(2)); oCI.set(lo.toFixed(2) + '–' + hi.toFixed(2));
          K.attr(ciL[0], { x1: H.sx(lo), x2: H.sx(lo) }); K.attr(ciL[1], { x1: H.sx(hi), x2: H.sx(hi) });
          ciL.forEach(function (l) { l.style.display = ''; });
          L.say('From one sample of 8 the ' + stat.value + ' is <b>' + f(X).toFixed(2) + '</b>, give or take about <b>' + K.sd(boot).toFixed(2) + '</b>. Drag the 22 further out and watch the uncertainty grow — no formula needed.');
        } else {
          oS.set('–'); oCI.set('–'); ciL.forEach(function (l) { l.style.display = 'none'; });
          L.say(last ? 'Notice the repeats: resampling <b>with replacement</b> lets some values appear twice and others not at all. Now try +1,000.' : 'Press <b>Resample once</b> to draw 8 values from your own data, with replacement.');
        }
      });
      L.button('Resample once', function () { last = one(); L.update(); }, { primary: true });
      L.button('+1,000', function () { for (var i = 0; i < 1000; i++) one(); L.update(); });
      L.button('Clear', function () { boot = []; last = null; L.update(); });
    }
  };

  /* ================= Maximum likelihood ================= */
  LABS['mle'] = {
    title: 'Find the coin bias that best explains the flips',
    goal: 'Tap a coin to switch heads and tails, then slide or drag p. The log-likelihood peaks at heads ÷ flips.',
    h: 340,
    build: function (L) {
      var F = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1], size;
      var coins = F.map(function (v, i) {
        var g = L.svg('g', { style: 'cursor:pointer' });
        var c = L.svg('circle', { cx: 130 + i * 60, cy: 40, r: 22, style: 'stroke:var(--surface);stroke-width:3' }, g);
        var t = K.t(L, 130 + i * 60, 47, '', { anchor: 'middle', weight: 800, size: 18, fill: '#fff' }, g);
        g.addEventListener('click', function () { F[i] = 1 - F[i]; size.set('10'); L.update(); });
        llKey(g, 'coin' + i, 'Flip coin ' + (i + 1), function () { F[i] = 1 - F[i]; size.set('10'); L.update(); });
        return [c, t];
      });
      var A = K.axes(L, { x0: 90, x1: 760, y0: 100, y1: 300, xmin: 0, xmax: 1, ymin: -30, ymax: 0, xticks: [0, 0.2, 0.4, 0.6, 0.8, 1], yticks: [-30, -20, -10, 0], xlabel: 'p (chance of heads)', ylabel: 'log L(p) − max' });
      var band = L.svg('rect', { y: 100, height: 200, style: 'fill:' + L.color('teal') + ';opacity:.14' });
      var curve = L.svg('path', { style: 'fill:none;stroke:' + L.color('blue') + ';stroke-width:3' });
      var hatL = L.svg('line', { y1: 100, y2: 300, style: 'stroke:' + L.color('teal') + ';stroke-width:2;stroke-dasharray:5 4' });
      var mk = L.svg('circle', { r: 11, style: 'fill:' + L.color('red') + ';stroke:var(--surface);stroke-width:3' });
      var mkT = K.t(L, 0, 0, '', { anchor: 'middle', weight: 700, fill: L.color('red') });
      var p = L.slider({ label: 'Guess p', min: 0.01, max: 0.99, step: 0.01, value: 0.3, fmt: function (v) { return v.toFixed(2); } });
      size = L.select({ label: 'Data', options: [['10', 'My 10 flips'], ['50', '50 flips'], ['500', '500 flips']], value: '10' });
      var oK = L.out('Heads / flips'), oLL = L.out('log L(p)'), oHat = L.out('p̂ = k / n'), oCI = L.out('Plausible p');
      L.drag(mk, function (x) { p.set(Math.round(K.clamp(A.ix(x), 0.01, 0.99) * 100) / 100); L.update(); }, { label: 'Probability p: left / right arrows' });
      function heads(n) { if (n === 10) return K.sum(F); var r = L.rand(n), h = 0; for (var i = 0; i < n; i++) h += r() < 0.7 ? 1 : 0; return h; }
      L.on(function () {
        var n = +size.value, k = heads(n);
        coins.forEach(function (c, i) {
          c[0].style.fill = n === 10 ? (F[i] ? L.color('blue') : L.color('amber')) : 'var(--line)';
          c[1].textContent = n === 10 ? (F[i] ? 'H' : 'T') : '';
        });
        var ll = function (q) { return (k ? k * Math.log(q) : 0) + (n - k ? (n - k) * Math.log(1 - q) : 0); };
        var hat = k / n, lmax = ll(K.clamp(hat, 1e-9, 1 - 1e-9)), pts = [];
        for (var q = 0.005; q <= 0.995; q += 0.005) pts.push([A.sx(q), A.sy(K.clamp(ll(q) - lmax, -30, 0))]);
        curve.setAttribute('d', K.path(pts));
        var lo = null, hi = null;
        for (var q2 = 0.001; q2 < 0.999; q2 += 0.001) if (ll(q2) - lmax > -1.92) { if (lo === null) lo = q2; hi = q2; }
        K.attr(band, { x: A.sx(lo), width: Math.max(1, A.sx(hi) - A.sx(lo)) });
        K.attr(hatL, { x1: A.sx(hat), x2: A.sx(hat) });
        var v = ll(p.value) - lmax, y = A.sy(K.clamp(v, -30, 0));
        K.attr(mk, { cx: A.sx(p.value), cy: y }); K.setT(mkT, K.clamp(A.sx(p.value), 130, 720), y - 18, 'p = ' + p.value.toFixed(2));
        oK.set(k + ' / ' + n); oLL.set(K.fmt(ll(p.value), 2)); oHat.set(hat.toFixed(2)); oCI.set(lo.toFixed(2) + '–' + hi.toFixed(2));
        var ratio = Math.exp(-v);
        L.say(Math.abs(p.value - hat) < 0.015
          ? 'You are on the peak: <b>p̂ = ' + k + '/' + n + ' = ' + hat.toFixed(2) + '</b> makes these flips most probable. More flips → a sharper peak and a narrower shaded range.'
          : 'At p = ' + p.value.toFixed(2) + ' these flips are <b>' + (ratio > 1e6 ? 'over a million' : ratio < 10 ? ratio.toFixed(1) : Math.round(ratio).toLocaleString()) + '×</b> less likely than at the peak p̂ = ' + hat.toFixed(2) + '. Slide toward the dashed line.');
      });
      L.button('Jump to maximum', function () { var n = +size.value; p.set(K.clamp(Math.round(heads(n) / n * 100) / 100, 0.01, 0.99)); L.update(); });
    }
  };
})();
