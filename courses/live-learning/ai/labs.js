/* AI track — hands-on live labs (parts 1–3: classic ML + neural nets, then the rest; once labs.js, labs-b.js, labs-c.js).
 * Engine: LL.renderLab in ../assets/js/player.js. Shared helpers live on window.AI_LAB. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---------- shared helpers (also used by labs-b.js / labs-c.js) ---------- */
  var H = window.AI_LAB = {};
  /* text in stage units; size >= 14 so it stays readable when the stage shrinks on phones */
  H.T = function (L, x, y, s, o, parent) {
    o = o || {};
    var st = 'font-size:' + (o.size || 15) + 'px;' + (o.weight ? 'font-weight:' + o.weight + ';' : '') + (o.fill ? 'fill:' + o.fill + ';' : '');
    var a = { x: x, y: y, style: st, text: s };
    if (o.anchor) a['text-anchor'] = o.anchor;
    if (o.cls) a['class'] = o.cls;
    return L.svg('text', a, parent);
  };
  H.clr = function (g) { while (g.firstChild) g.removeChild(g.firstChild); };
  H.at = function (e, o) { for (var k in o) e.setAttribute(k, o[k]); return e; };
  H.f = function (v, d) { return (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−'); };
  H.gauss = function (r) { var u = r() || 1e-9, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  H.sig = function (z) { return 1 / (1 + Math.exp(-z)); };
  H.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  H.line = 'stroke:var(--muted);stroke-width:1.5';
  H.grid = 'stroke:var(--line);stroke-width:1';
  /* linear map */
  H.map = function (a0, a1, b0, b1) { return function (v) { return b0 + (v - a0) / (a1 - a0) * (b1 - b0); }; };
  H.PAL = ['red', 'blue', 'amber', 'purple', 'teal', 'green'];

  var T = H.T, f = H.f;

  /* ===== 1. Gradient descent: learning rate, start point, local minima ===== */
  LABS['gradient-descent'] = {
    title: 'Tune the learning rate and roll downhill',
    goal: 'Drag the ball to pick a start, set the learning rate, then press Run. Try 0.05, 0.3 and 0.5.',
    h: 340,
    build: function (L) {
      var fn = function (x) { return x * x * x * x / 4 - x * x + 0.3 * x; };
      var df = function (x) { return x * x * x - 2 * x + 0.3; };
      var sx = H.map(-2.4, 2.4, 60, 740), xs = H.map(60, 740, -2.4, 2.4), sy = H.map(-1.8, 3.4, 310, 30);
      L.svg('line', { x1: 60, x2: 740, y1: sy(0), y2: sy(0), style: H.grid });
      var d = '';
      for (var x = -2.4; x <= 2.401; x += 0.04) d += (d ? 'L' : 'M') + sx(x).toFixed(1) + ' ' + sy(fn(x)).toFixed(1);
      L.svg('path', { d: d, fill: 'none', stroke: L.color('blue'), 'stroke-width': 3 });
      T(L, sx(-1.47), sy(-1.43) + 30, 'global min', { anchor: 'middle', cls: 'lab-dim' });
      T(L, sx(1.33), sy(-0.59) + 30, 'local min', { anchor: 'middle', cls: 'lab-dim' });
      T(L, 60, 24, 'loss f(x)', { cls: 'lab-dim' });
      var trail = L.svg('polyline', { fill: 'none', stroke: L.color('red'), 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0.8 });
      var dots = L.svg('g');
      var ball = L.svg('circle', { r: 13, fill: L.color('red'), style: 'stroke:var(--surface);stroke-width:3' });
      var lr = L.slider({ label: 'Learning rate η', min: 0.01, max: 0.8, step: 0.01, value: 0.1, fmt: function (v) { return v.toFixed(2); } });
      var oX = L.out('x'), oF = L.out('loss f(x)'), oG = L.out('slope f′(x)'), oN = L.out('steps');
      var x0 = 2.1, cur, path, steps, running = false, acc = 0, state;
      function reset() { cur = x0; path = [x0]; steps = 0; running = false; state = 'idle'; runBtn.innerHTML = 'Run'; L.update(); }
      function step() {
        if (state === 'done' || state === 'diverged') return;
        var g = df(cur);
        cur = cur - lr.value * g; steps++; path.push(cur);
        if (!isFinite(cur) || Math.abs(cur) > 2.4) { state = 'diverged'; running = false; runBtn.innerHTML = 'Run'; }
        else if (Math.abs(df(cur)) < 2e-3 || steps >= 300) { state = 'done'; running = false; runBtn.innerHTML = 'Run'; }
        else state = 'moving';
        L.update();
      }
      L.drag(ball, function (px) { x0 = H.clamp(xs(px), -2.3, 2.3); reset(); }, { label: 'Starting point: left / right arrows' });
      /* keyboard path (drag stays as a shortcut) */
      var x0S = L.slider({ label: 'Start point x₀', min: -2.3, max: 2.3, step: 0.1, value: Math.round(x0 * 10) / 10, fmt: function (v) { return v.toFixed(1); } });
      x0S.input.addEventListener('input', function () { x0 = x0S.value; reset(); }, true);
      L.on(function () { x0S.set(Math.round(x0 * 10) / 10); });
      var runBtn = L.button('Run', function () {
        if (state === 'done' || state === 'diverged') reset();
        running = !running; runBtn.innerHTML = running ? 'Pause' : 'Run';
      }, { primary: true });
      L.button('Step', function () { running = false; runBtn.innerHTML = 'Run'; step(); });
      L.button('Reset', reset);
      lr.input.addEventListener('input', reset);
      L.loop(function (dt) { if (!running) return; acc += dt; if (acc > 0.22) { acc = 0; step(); } });
      L.on(function () {
        var c = H.clamp(cur, -2.4, 2.4);
        H.at(ball, { cx: sx(c), cy: sy(fn(c)) });
        trail.setAttribute('points', path.map(function (p) { p = H.clamp(p, -2.4, 2.4); return sx(p).toFixed(1) + ',' + sy(fn(p)).toFixed(1); }).join(' '));
        H.clr(dots);
        path.slice(0, -1).forEach(function (p) { p = H.clamp(p, -2.4, 2.4); L.svg('circle', { cx: sx(p), cy: sy(fn(p)), r: 5, fill: L.color('red'), opacity: 0.45 }, dots); });
        oX.set(f(cur, 3)); oF.set(isFinite(cur) ? f(fn(cur), 3) : '∞'); oG.set(isFinite(cur) ? f(df(cur), 3) : '–'); oN.set(steps);
        var flips = 0;
        for (var k = Math.max(1, path.length - 6); k < path.length; k++) if (df(path[k]) * df(path[k - 1]) < 0) flips++;
        if (state === 'diverged') L.say('<b>Diverged.</b> η = ' + lr.value.toFixed(2) + ' is too big: each step overshoots the valley and lands higher than before.');
        else if (state === 'done') L.say(cur < 0 ? 'Reached the <b>global minimum</b> in ' + steps + ' steps.' : 'Stopped in the <b>local minimum</b> after ' + steps + ' steps — the slope is zero here too. Start further left to find the deeper valley.');
        else if (flips >= 3) L.say('Bouncing from wall to wall: η is close to the limit where steps <b>overshoot</b>.');
        else if (state === 'idle') L.say('Each step moves <b>x ← x − η · f′(x)</b>: against the slope, in proportion to how steep it is.');
        else L.say('Steps shrink as the slope flattens near the bottom — η · f′(x) gets small by itself.');
      });
      reset();
    }
  };

  /* ===== 2. Linear regression: least squares live ===== */
  LABS['linear-regression'] = {
    title: 'Drag points and watch the best-fit line answer',
    goal: 'Drag any point, tap empty space to add one, or add an outlier. The line is refitted by least squares every time.',
    h: 340,
    build: function (L) {
      var sx = H.map(0, 10, 60, 740), sy = H.map(0, 10, 310, 20), xs = H.map(60, 740, 0, 10), ys = H.map(310, 20, 0, 10);
      var r = L.rand(7), base = [];
      for (var i = 0; i < 12; i++) { var x = 0.6 + i * 0.75 + r() * 0.3; base.push([x, H.clamp(0.7 * x + 1.5 + H.gauss(r) * 0.6, 0.2, 9.8)]); }
      var pts = base.map(function (p) { return p.slice(); });
      for (var t = 0; t <= 10; t += 2) {
        L.svg('line', { x1: sx(t), x2: sx(t), y1: 20, y2: 310, style: H.grid });
        T(L, sx(t), 330, t, { anchor: 'middle', cls: 'lab-dim', size: 14 });
      }
      L.svg('line', { x1: 60, x2: 740, y1: 310, y2: 310, style: H.line });
      var resG = L.svg('g'), line = L.svg('line', { stroke: L.color('red'), 'stroke-width': 3 }), ptG = L.svg('g');
      var showRes = L.check({ label: 'Show squared errors', value: true });
      var oW = L.out('slope w'), oB = L.out('intercept b'), oM = L.out('MSE'), oR = L.out('R²');
      function fit() {
        var n = pts.length, mx = 0, my = 0;
        pts.forEach(function (p) { mx += p[0] / n; my += p[1] / n; });
        var sxy = 0, sxx = 0;
        pts.forEach(function (p) { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) * (p[0] - mx); });
        var w = sxx > 1e-9 ? sxy / sxx : 0, b = my - w * mx, mse = 0, sst = 0;
        pts.forEach(function (p) { var e = p[1] - (w * p[0] + b); mse += e * e / n; sst += (p[1] - my) * (p[1] - my) / n; });
        return { w: w, b: b, mse: mse, r2: sst > 1e-9 ? 1 - mse / sst : 1 };
      }
      function rebuild() {
        H.clr(ptG);
        pts.forEach(function (p, i) {
          var c = L.svg('circle', { r: 10, fill: L.color('blue'), style: 'stroke:var(--surface);stroke-width:2.5' }, ptG);
          c.dataset.i = i;
          L.drag(c, function (px, py) { pts[i] = [H.clamp(xs(px), 0, 10), H.clamp(ys(py), 0, 10)]; L.update(); });
        });
        L.update();
      }
      L.on(function () {
        var m = fit(), big = 0;
        ptG.querySelectorAll('circle').forEach(function (c) { var p = pts[+c.dataset.i]; H.at(c, { cx: sx(p[0]), cy: sy(p[1]) }); });
        H.at(line, { x1: sx(0), y1: sy(m.b), x2: sx(10), y2: sy(m.w * 10 + m.b) });
        H.clr(resG);
        pts.forEach(function (p) {
          var yh = m.w * p[0] + m.b, e = p[1] - yh, side = Math.abs(sy(p[1]) - sy(yh));
          big = Math.max(big, Math.abs(e));
          if (showRes.value) {
            L.svg('rect', { x: sx(p[0]), y: Math.min(sy(p[1]), sy(yh)), width: side, height: side, fill: L.color('amber'), opacity: 0.18 }, resG);
            L.svg('line', { x1: sx(p[0]), x2: sx(p[0]), y1: sy(p[1]), y2: sy(yh), stroke: L.color('amber'), 'stroke-width': 2 }, resG);
          }
        });
        oW.set(f(m.w, 2)); oB.set(f(m.b, 2)); oM.set(f(m.mse, 2), m.mse > 2 ? 'bad' : ''); oR.set(f(m.r2, 2), m.r2 > 0.8 ? 'good' : m.r2 < 0.4 ? 'bad' : '');
        L.say(big > 3
          ? 'One point sits <b>' + f(big, 1) + '</b> away: its <b>squared</b> error is huge, so it drags the whole line towards it. Least squares is sensitive to outliers.'
          : 'Best line: <b>ŷ = ' + f(m.w, 2) + '·x + ' + f(m.b, 2) + '</b>. No other line has a smaller total of the amber squares.');
      });
      L.click(function (x, y) { if (pts.length < 30) { pts.push([H.clamp(xs(x), 0, 10), H.clamp(ys(y), 0, 10)]); rebuild(); } });
      L.button('Add outlier', function () { if (pts.length < 30) { pts.push([9.2, 0.8]); rebuild(); } });
      L.button('Reset', function () { pts = base.map(function (p) { return p.slice(); }); rebuild(); });
      rebuild();
    }
  };

  /* two overlapping classes in unit coordinates, reused by kNN */
  function twoClass(seed, n) {
    var r = (function (s) { var q = s >>> 0; return function () { q = (q + 0x6D2B79F5) >>> 0; var x = q; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; })(seed);
    var out = [];
    for (var i = 0; i < n; i++) {
      var c = i % 2, cx = c ? 0.64 : 0.36, cy = c ? 0.58 : 0.42;
      out.push([H.clamp(cx + H.gauss(r) * 0.14, 0.03, 0.97), H.clamp(cy + H.gauss(r) * 0.16, 0.04, 0.96), c]);
    }
    return out;
  }

  /* ===== 3. k-nearest neighbours ===== */
  LABS['knn'] = {
    title: 'Move the new point and let k neighbours vote',
    goal: 'Drag the ring, change k, and switch on decision regions. Compare k = 1 with k = 15.',
    h: 340,
    build: function (L) {
      var X0 = 40, X1 = 760, Y0 = 20, Y1 = 320;
      var sx = H.map(0, 1, X0, X1), sy = H.map(0, 1, Y1, Y0), xs = H.map(X0, X1, 0, 1), ys = H.map(Y1, Y0, 0, 1);
      var pts = twoClass(11, 60), q = [0.5, 0.5], CW = 24, CH = 20;
      var COLS = [L.color('red'), L.color('blue')];
      var reg = L.svg('g'), cells = [];
      for (var gx = X0; gx < X1; gx += CW) for (var gy = Y0; gy < Y1; gy += CH) cells.push(L.svg('rect', { x: gx, y: gy, width: CW, height: CH, opacity: 0 }, reg));
      var ring = L.svg('circle', { fill: 'none', stroke: L.color('amber'), 'stroke-width': 2, 'stroke-dasharray': '6 5' });
      var lines = L.svg('g'), ptG = L.svg('g');
      var qd = L.svg('circle', { r: 14, style: 'fill:var(--surface);stroke-width:5' });
      var k = L.slider({ label: 'k (neighbours)', min: 1, max: 21, step: 1, value: 5 });
      var regions = L.check({ label: 'Decision regions', value: false });
      var add = L.select({ label: 'Tap to add a point of class', options: [[0, 'Red'], [1, 'Blue']], value: 0 });
      var oR = L.out('Red votes'), oB = L.out('Blue votes'), oP = L.out('Prediction');
      function vote(x, y, kk) {
        var ds = pts.map(function (p, i) { return [(p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y), i]; });
        ds.sort(function (a, b) { return a[0] - b[0]; });
        var nb = ds.slice(0, kk), blue = 0;
        nb.forEach(function (d) { blue += pts[d[1]][2]; });
        return { nb: nb, blue: blue, red: nb.length - blue };
      }
      function drawPts() {
        H.clr(ptG);
        pts.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 9, fill: COLS[p[2]], style: 'stroke:var(--surface);stroke-width:2' }, ptG); });
      }
      L.drag(qd, function (x, y) { q = [H.clamp(xs(x), 0, 1), H.clamp(ys(y), 0, 1)]; L.update(); }, { label: 'Query point' });
      /* keyboard path (drag stays as a shortcut) */
      var qX = L.slider({ label: 'Query point x', min: 0, max: 1, step: 0.01, value: q[0], fmt: function (v) { return v.toFixed(2); } });
      var qY = L.slider({ label: 'Query point y', min: 0, max: 1, step: 0.01, value: q[1], fmt: function (v) { return v.toFixed(2); } });
      qX.input.addEventListener('input', function () { q = [qX.value, q[1]]; }, true);
      qY.input.addEventListener('input', function () { q = [q[0], qY.value]; }, true);
      L.on(function () { qX.set(Math.round(q[0] * 100) / 100); qY.set(Math.round(q[1] * 100) / 100); });
      L.click(function (x, y) { if (pts.length < 140) { pts.push([H.clamp(xs(x), 0, 1), H.clamp(ys(y), 0, 1), +add.value]); drawPts(); L.update(); } });
      L.on(function () {
        var kk = k.value, v = vote(q[0], q[1], kk);
        H.clr(lines);
        v.nb.forEach(function (d) { var p = pts[d[1]]; L.svg('line', { x1: sx(q[0]), y1: sy(q[1]), x2: sx(p[0]), y2: sy(p[1]), stroke: COLS[p[2]], 'stroke-width': 2, opacity: 0.7 }, lines); });
        var far = pts[v.nb[v.nb.length - 1][1]];
        H.at(ring, { cx: sx(q[0]), cy: sy(q[1]), r: Math.hypot(sx(far[0]) - sx(q[0]), sy(far[1]) - sy(q[1])) + 10 });
        var pred = v.blue > v.red ? 1 : v.blue < v.red ? 0 : -1;
        H.at(qd, { cx: sx(q[0]), cy: sy(q[1]) }); qd.style.stroke = pred < 0 ? L.color('amber') : COLS[pred];
        var i = 0;
        for (var gx = X0; gx < X1; gx += CW) for (var gy = Y0; gy < Y1; gy += CH) {
          var c = cells[i++];
          if (!regions.value) { c.setAttribute('opacity', 0); continue; }
          var w = vote(xs(gx + CW / 2), ys(gy + CH / 2), kk);
          c.setAttribute('fill', w.blue > w.red ? COLS[1] : w.blue < w.red ? COLS[0] : L.color('amber'));
          c.setAttribute('opacity', 0.16);
        }
        oR.set(v.red); oB.set(v.blue); oP.set(pred < 0 ? 'tie' : pred ? 'Blue' : 'Red', pred < 0 ? 'warn' : '');
        L.say(kk === 1 ? '<b>k = 1</b> copies the single closest point, so every stray point carves its own island: low bias, high variance.'
          : kk >= 15 ? '<b>k = ' + kk + '</b>: a big vote smooths the boundary, but small pockets of a class get outvoted.'
            : (pred < 0 ? 'A tie — an <b>odd k</b> avoids ties with two classes.' : v[pred ? 'blue' : 'red'] + ' of ' + kk + ' neighbours are ' + (pred ? 'blue' : 'red') + ', so the new point is <b>' + (pred ? 'blue' : 'red') + '</b>.'));
      });
      drawPts();
    }
  };

  /* ===== 4. k-means ===== */
  LABS['k-means'] = {
    title: 'Run k-means step by step',
    goal: 'Press Step to alternate assign → move. Change k, try a new random start, or drag a centroid somewhere silly.',
    h: 340,
    build: function (L) {
      var X0 = 40, X1 = 760, Y0 = 20, Y1 = 320;
      var sx = H.map(0, 1, X0, X1), sy = H.map(0, 1, Y1, Y0), xs = H.map(X0, X1, 0, 1), ys = H.map(Y1, Y0, 0, 1);
      var r0 = L.rand(5), pts = [], C = [[0.22, 0.3], [0.5, 0.75], [0.8, 0.35]];
      for (var i = 0; i < 120; i++) { var c = C[i % 3]; pts.push([H.clamp(c[0] + H.gauss(r0) * 0.07, 0.02, 0.98), H.clamp(c[1] + H.gauss(r0) * 0.09, 0.02, 0.98), -1]); }
      var seed = 1, cents = [], it = 0, phase = 'assign', conv = false, running = false, acc = 0;
      var k = L.slider({ label: 'k (clusters)', min: 2, max: 6, step: 1, value: 3 });
      var oI = L.out('iteration'), oS = L.out('inertia (SSE)');
      var linkG = L.svg('g'), ptG = L.svg('g'), cG = L.svg('g');
      var ptEls = pts.map(function () { return L.svg('circle', { r: 7, style: 'stroke:var(--surface);stroke-width:1.5' }, ptG); });
      function col(j) { return j < 0 ? L.color('muted') : L.color(H.PAL[j]); }
      function init() {
        var r = L.rand(seed * 977 + k.value);
        cents = []; for (var j = 0; j < k.value; j++) cents.push([0.1 + r() * 0.8, 0.1 + r() * 0.8]);
        pts.forEach(function (p) { p[2] = -1; }); it = 0; phase = 'assign'; conv = false; drawCents(); L.update();
      }
      function drawCents() {
        H.clr(cG);
        cents.forEach(function (c, j) {
          var g = L.svg('g', {}, cG);
          L.svg('rect', { x: -13, y: -13, width: 26, height: 26, rx: 4, transform: 'rotate(45)', fill: col(j), style: 'stroke:var(--text);stroke-width:2.5' }, g);
          g.dataset.j = j;
          L.drag(g, function (x, y) { cents[j] = [H.clamp(xs(x), 0, 1), H.clamp(ys(y), 0, 1)]; conv = false; phase = 'assign'; L.update(); });
        });
      }
      function sse() { var s = 0; pts.forEach(function (p) { if (p[2] >= 0) { var c = cents[p[2]]; s += (p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]); } }); return s; }
      function step() {
        if (conv) return;
        if (phase === 'assign') {
          var changed = 0;
          pts.forEach(function (p) {
            var best = 0, bd = 1e9;
            cents.forEach(function (c, j) { var d = (p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]); if (d < bd) { bd = d; best = j; } });
            if (p[2] !== best) changed++; p[2] = best;
          });
          if (!changed && it > 0) { conv = true; running = false; runB.innerHTML = 'Run'; }
          phase = 'move'; it++;
        } else {
          cents = cents.map(function (c, j) {
            var mx = 0, my = 0, n = 0;
            pts.forEach(function (p) { if (p[2] === j) { mx += p[0]; my += p[1]; n++; } });
            return n ? [mx / n, my / n] : c;
          });
          phase = 'assign';
        }
        L.update();
      }
      var runB = L.button('Run', function () { if (conv) return; running = !running; runB.innerHTML = running ? 'Pause' : 'Run'; }, { primary: true });
      L.button('Step', function () { running = false; runB.innerHTML = 'Run'; step(); });
      L.button('New random start', function () { seed++; running = false; runB.innerHTML = 'Run'; init(); });
      k.input.addEventListener('input', function () { running = false; runB.innerHTML = 'Run'; init(); });
      L.loop(function (dt) { if (!running) return; acc += dt; if (acc > 0.55) { acc = 0; step(); } });
      L.on(function () {
        H.clr(linkG);
        pts.forEach(function (p, i) {
          H.at(ptEls[i], { cx: sx(p[0]), cy: sy(p[1]), fill: col(p[2]) });
          if (p[2] >= 0 && phase === 'move' && !conv) { var c = cents[p[2]]; L.svg('line', { x1: sx(p[0]), y1: sy(p[1]), x2: sx(c[0]), y2: sy(c[1]), stroke: col(p[2]), opacity: 0.25 }, linkG); }
        });
        cG.querySelectorAll('g').forEach(function (g) { var c = cents[+g.dataset.j]; g.setAttribute('transform', 'translate(' + sx(c[0]) + ',' + sy(c[1]) + ')'); });
        var s = sse();
        oI.set(it); oS.set(pts[0][2] < 0 ? '–' : f(s, 3), conv ? 'good' : '');
        if (it === 0) L.say('Press <b>Step</b>: every point first joins its <b>nearest</b> centroid (the diamonds).');
        else if (conv) L.say('<b>Converged</b> after ' + it + ' rounds: no point changed cluster. ' + (k.value !== 3 ? 'The data has 3 blobs — with k = ' + k.value + ' the algorithm still splits it into ' + k.value + '; k-means never questions k.' : 'Try <b>New random start</b>: a bad start can end in a worse split (higher inertia).'));
        else L.say(phase === 'move' ? 'Points are assigned (lines). Next step moves each centroid to the <b>mean</b> of its points.' : 'Centroids moved to their group means — the inertia can only go <b>down</b> or stay. Assign again.');
      });
      init();
    }
  };

  /* ===== 5. Decision tree: depth vs overfitting ===== */
  LABS['decision-tree'] = {
    title: 'Grow the tree deeper and watch it overfit',
    goal: 'Raise the max depth. Training accuracy keeps climbing — watch what happens to accuracy on unseen test points.',
    h: 340,
    build: function (L) {
      var X0 = 40, X1 = 520, Y0 = 20, Y1 = 320;
      var sx = H.map(0, 1, X0, X1), sy = H.map(0, 1, Y1, Y0);
      function make(seed, n) {
        var r = L.rand(seed), out = [];
        for (var i = 0; i < n; i++) {
          var x = r(), y = r(), c = (x - 0.5) * (x - 0.5) + (y - 0.5) * (y - 0.5) < 0.09 ? 1 : 0;
          if (r() < 0.15) c = 1 - c;
          out.push([x, y, c]);
        }
        return out;
      }
      var train = make(9, 120), test = make(109, 400);
      var depth = L.slider({ label: 'Max depth', min: 1, max: 10, step: 1, value: 2 });
      var showTest = L.check({ label: 'Show test points (hollow)', value: false });
      var oTr = L.out('Train accuracy'), oTe = L.out('Test accuracy'), oL = L.out('Leaves');
      var regG = L.svg('g'), ptG = L.svg('g'), chart = L.svg('g');
      function gini(a) { var n = a.length; if (!n) return 0; var p = a.reduce(function (s, q) { return s + q[2]; }, 0) / n; return 2 * p * (1 - p); }
      function grow(data, d, box) {
        var n = data.length, ones = data.reduce(function (s, q) { return s + q[2]; }, 0);
        var leaf = { leaf: true, c: ones * 2 >= n ? 1 : 0, box: box, n: n };
        if (d === 0 || n < 2 || ones === 0 || ones === n) return leaf;
        var best = null, g0 = gini(data);
        [0, 1].forEach(function (ax) {
          var vals = data.map(function (p) { return p[ax]; }).sort(function (a, b) { return a - b; });
          for (var i = 1; i < vals.length; i++) {
            if (vals[i] === vals[i - 1]) continue;
            var th = (vals[i] + vals[i - 1]) / 2, l = [], r = [];
            data.forEach(function (p) { (p[ax] < th ? l : r).push(p); });
            var g = (l.length * gini(l) + r.length * gini(r)) / n;
            if (!best || g < best.g) best = { g: g, ax: ax, th: th, l: l, r: r };
          }
        });
        if (!best || best.g >= g0 - 1e-9) return leaf;
        var bl = box.slice(), br = box.slice();
        if (best.ax === 0) { bl[2] = best.th; br[0] = best.th; } else { bl[3] = best.th; br[1] = best.th; }
        return { ax: best.ax, th: best.th, l: grow(best.l, d - 1, bl), r: grow(best.r, d - 1, br) };
      }
      function pred(t, p) { while (!t.leaf) t = p[t.ax] < t.th ? t.l : t.r; return t.c; }
      function leaves(t, out) { if (t.leaf) out.push(t); else { leaves(t.l, out); leaves(t.r, out); } return out; }
      function acc(t, d) { return d.filter(function (p) { return pred(t, p) === p[2]; }).length / d.length; }
      /* accuracy curve over depth, on the right */
      var curve = [];
      for (var dd = 1; dd <= 10; dd++) { var tt = grow(train, dd, [0, 0, 1, 1]); curve.push([acc(tt, train), acc(tt, test)]); }
      var cx = H.map(1, 10, 560, 720), cy = H.map(0.5, 1, 300, 60);
      T(L, 560, 36, 'accuracy vs depth', { cls: 'lab-dim', size: 14 }, chart);
      L.svg('line', { x1: 560, x2: 720, y1: 300, y2: 300, style: H.line }, chart);
      T(L, 560, 322, '1', { cls: 'lab-dim', size: 14, anchor: 'middle' }, chart);
      T(L, 720, 322, '10', { cls: 'lab-dim', size: 14, anchor: 'middle' }, chart);
      [[0, 'blue', 'train'], [1, 'red', 'test']].forEach(function (s) {
        L.svg('polyline', { fill: 'none', stroke: L.color(s[1]), 'stroke-width': 2.5, points: curve.map(function (c, i) { return cx(i + 1) + ',' + cy(c[s[0]]); }).join(' ') }, chart);
        T(L, 728, cy(curve[9][s[0]]) + 5, s[2], { size: 14, fill: L.color(s[1]) }, chart);
      });
      var mark = L.svg('line', { y1: 60, y2: 300, stroke: L.color('amber'), 'stroke-width': 2, 'stroke-dasharray': '4 4' }, chart);
      L.on(function () {
        var tree = grow(train, depth.value, [0, 0, 1, 1]), lv = leaves(tree, []);
        H.clr(regG); H.clr(ptG);
        lv.forEach(function (l) {
          var b = l.box;
          L.svg('rect', { x: sx(b[0]), y: sy(b[3]), width: sx(b[2]) - sx(b[0]), height: sy(b[1]) - sy(b[3]), fill: L.color(l.c ? 'blue' : 'red'), opacity: 0.15, style: 'stroke:var(--line-strong);stroke-width:1' }, regG);
        });
        train.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 6, fill: L.color(p[2] ? 'blue' : 'red'), style: 'stroke:var(--surface);stroke-width:1.5' }, ptG); });
        if (showTest.value) test.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 5, fill: 'none', stroke: L.color(p[2] ? 'blue' : 'red'), 'stroke-width': 2 }, ptG); });
        var a = curve[depth.value - 1];
        H.at(mark, { x1: cx(depth.value), x2: cx(depth.value) });
        oTr.set(Math.round(a[0] * 100) + '%'); oL.set(lv.length);
        var bestD = 1; curve.forEach(function (c, i) { if (c[1] > curve[bestD - 1][1]) bestD = i + 1; });
        var bestA = curve[bestD - 1][1];
        oTe.set(Math.round(a[1] * 100) + '%', depth.value > bestD && a[1] < bestA - 0.02 ? 'bad' : depth.value === bestD ? 'good' : '');
        L.say(depth.value > bestD && a[1] < bestA - 0.02 ? '<b>Overfitting:</b> ' + lv.length + ' leaves chase the noisy training points (' + Math.round(a[0] * 100) + '% right) while unseen points drop to ' + Math.round(a[1] * 100) + '%. Depth ' + bestD + ' generalised best (' + Math.round(bestA * 100) + '%).'
          : depth.value === bestD ? '<b>Sweet spot:</b> depth ' + bestD + ' gives the best accuracy on unseen points. 15% of labels are flipped on purpose — no tree should fit those.'
            : depth.value === 1 ? 'Depth 1 is a single yes/no question — one straight cut can’t carve out a circle, so it <b>underfits</b>.'
              : 'Each split is the axis-aligned cut that lowers <b>Gini impurity</b> the most. Still underfitting: go deeper.');
      });
    }
  };

  /* ===== 6. Neural network playground ===== */
  LABS['neural-network'] = {
    title: 'Train a tiny network on a shape it must bend around',
    goal: 'Pick a dataset and the number of hidden neurons, then Train. Try XOR with 1 neuron, then with 4.',
    h: 340,
    build: function (L) {
      var X0 = 20, X1 = 480, Y0 = 20, Y1 = 320, N = 23, CW = (X1 - X0) / N, CH = (Y1 - Y0) / 15;
      var sx = H.map(-1, 1, X0, X1), sy = H.map(-1, 1, Y1, Y0);
      var data = [], net, epoch = 0, running = false;
      var ds = L.select({ label: 'Dataset', options: [['xor', 'XOR'], ['circle', 'Circle'], ['line', 'Line']], value: 'xor' });
      var hid = L.slider({ label: 'Hidden neurons', min: 1, max: 8, step: 1, value: 1 });
      var act = L.select({ label: 'Activation', options: [['tanh', 'tanh'], ['relu', 'ReLU']], value: 'tanh' });
      var oE = L.out('epoch'), oLs = L.out('loss'), oA = L.out('accuracy');
      var heat = L.svg('g'), cells = [];
      for (var i = 0; i < N; i++) for (var j = 0; j < 15; j++) cells.push([L.svg('rect', { x: X0 + i * CW, y: Y0 + j * CH, width: CW + 0.5, height: CH + 0.5 }, heat), i, j]);
      L.svg('rect', { x: X0, y: Y0, width: X1 - X0, height: Y1 - Y0, fill: 'none', style: H.grid });
      var ptG = L.svg('g'), netG = L.svg('g');
      function makeData() {
        var r = L.rand(3); data = [];
        for (var k = 0; k < 140; k++) {
          var x = r() * 2 - 1, y = r() * 2 - 1, c;
          if (ds.value === 'xor') { if (Math.abs(x) < 0.08 || Math.abs(y) < 0.08) { k--; continue; } c = x * y > 0 ? 1 : 0; }
          else if (ds.value === 'circle') { var rr = Math.hypot(x, y); if (Math.abs(rr - 0.55) < 0.08) { k--; continue; } c = rr < 0.55 ? 1 : 0; }
          else c = y > 0.4 * x + 0.1 ? 1 : 0;
          data.push([x, y, c]);
        }
        H.clr(ptG);
        data.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 6, fill: L.color(p[2] ? 'blue' : 'red'), style: 'stroke:var(--surface);stroke-width:1.5' }, ptG); });
      }
      function initNet() {
        var r = L.rand(9 + hid.value), h = hid.value;
        net = { W1: [], b1: [], W2: [], b2: 0, v: null };
        for (var k = 0; k < h; k++) { net.W1.push([(r() * 2 - 1) * 1.5, (r() * 2 - 1) * 1.5]); net.b1.push((r() * 2 - 1) * 0.3); net.W2.push((r() * 2 - 1)); }
        net.m = { W1: net.W1.map(function () { return [0, 0]; }), b1: net.b1.map(function () { return 0; }), W2: net.W2.map(function () { return 0; }), b2: 0 };
        epoch = 0;
      }
      function A(z) { return act.value === 'relu' ? Math.max(0, z) : Math.tanh(z); }
      function dA(z, a) { return act.value === 'relu' ? (z > 0 ? 1 : 0) : 1 - a * a; }
      function fwd(x, y) {
        var zs = [], as = [], o = net.b2;
        for (var k = 0; k < net.W1.length; k++) { var z = net.W1[k][0] * x + net.W1[k][1] * y + net.b1[k], a = A(z); zs.push(z); as.push(a); o += net.W2[k] * a; }
        return { z: zs, a: as, p: H.sig(o) };
      }
      function train(iters) {
        var lr = 0.1, mo = 0.9;
        for (var t = 0; t < iters; t++) {
          var h = net.W1.length, gW1 = net.W1.map(function () { return [0, 0]; }), gb1 = new Array(h).fill(0), gW2 = new Array(h).fill(0), gb2 = 0;
          data.forEach(function (d) {
            var F = fwd(d[0], d[1]), e = F.p - d[2];
            gb2 += e;
            for (var k = 0; k < h; k++) { gW2[k] += e * F.a[k]; var g = e * net.W2[k] * dA(F.z[k], F.a[k]); gW1[k][0] += g * d[0]; gW1[k][1] += g * d[1]; gb1[k] += g; }
          });
          var n = data.length, m = net.m;
          for (var k = 0; k < h; k++) {
            m.W2[k] = mo * m.W2[k] - lr * gW2[k] / n * 4; net.W2[k] += m.W2[k];
            m.b1[k] = mo * m.b1[k] - lr * gb1[k] / n * 4; net.b1[k] += m.b1[k];
            for (var q = 0; q < 2; q++) { m.W1[k][q] = mo * m.W1[k][q] - lr * gW1[k][q] / n * 4; net.W1[k][q] += m.W1[k][q]; }
          }
          m.b2 = mo * m.b2 - lr * gb2 / n * 4; net.b2 += m.b2;
          epoch++;
        }
      }
      function metrics() {
        var loss = 0, ok = 0;
        data.forEach(function (d) { var p = H.clamp(fwd(d[0], d[1]).p, 1e-6, 1 - 1e-6); loss -= d[2] ? Math.log(p) : Math.log(1 - p); ok += (p > 0.5) === !!d[2] ? 1 : 0; });
        return { loss: loss / data.length, acc: ok / data.length };
      }
      function drawNet() {
        H.clr(netG);
        var h = net.W1.length, ix = 540, hx = 650, ox = 760;
        var iy = [130, 210], hy = function (k) { return 170 + (k - (h - 1) / 2) * Math.min(40, 260 / h); };
        var wcol = function (w) { return L.color(w > 0 ? 'blue' : 'red'); };
        for (var k = 0; k < h; k++) {
          for (var q = 0; q < 2; q++) L.svg('line', { x1: ix, y1: iy[q], x2: hx, y2: hy(k), stroke: wcol(net.W1[k][q]), 'stroke-width': H.clamp(Math.abs(net.W1[k][q]) * 1.5, 0.5, 7), opacity: 0.75 }, netG);
          L.svg('line', { x1: hx, y1: hy(k), x2: ox, y2: 170, stroke: wcol(net.W2[k]), 'stroke-width': H.clamp(Math.abs(net.W2[k]) * 1.2, 0.5, 7), opacity: 0.75 }, netG);
        }
        iy.forEach(function (y, q) { L.svg('circle', { cx: ix, cy: y, r: 14, style: 'fill:var(--surface);stroke:var(--text);stroke-width:2' }, netG); T(L, ix, y + 5, q ? 'y' : 'x', { anchor: 'middle', size: 14, weight: 700 }, netG); });
        for (k = 0; k < h; k++) L.svg('circle', { cx: hx, cy: hy(k), r: 11, style: 'fill:var(--surface);stroke:var(--text);stroke-width:2' }, netG);
        L.svg('circle', { cx: ox, cy: 170, r: 14, style: 'fill:var(--surface);stroke:var(--text);stroke-width:2' }, netG);
        T(L, ix, 330, 'input', { anchor: 'middle', cls: 'lab-dim', size: 14 }, netG);
        T(L, hx, 330, 'hidden', { anchor: 'middle', cls: 'lab-dim', size: 14 }, netG);
        T(L, ox - 6, 330, 'out', { anchor: 'middle', cls: 'lab-dim', size: 14 }, netG);
      }
      var runB = L.button('Train', function () { running = !running; runB.innerHTML = running ? 'Pause' : 'Train'; }, { primary: true });
      L.button('New weights', function () { initNet(); L.update(); });
      function restart() { makeData(); initNet(); L.update(); }
      [hid.input].forEach(function (e) { e.addEventListener('input', function () { initNet(); }); });
      L.panel.addEventListener('click', function (e) { if (e.target.closest('.lab-seg')) { makeData(); initNet(); L.update(); } });
      var acc = 0;
      L.loop(function (dt) { if (!running) return; acc += dt; if (acc > 0.05) { acc = 0; train(6); L.update(); } });
      L.on(function () {
        var blue = L.color('blue'), red = L.color('red');
        cells.forEach(function (c) {
          var p = fwd(H.map(X0, X1, -1, 1)(X0 + (c[1] + 0.5) * CW), H.map(Y1, Y0, -1, 1)(Y0 + (c[2] + 0.5) * CH)).p;
          c[0].setAttribute('fill', p > 0.5 ? blue : red); c[0].setAttribute('opacity', (Math.abs(p - 0.5) * 0.6).toFixed(3));
        });
        drawNet();
        var m = metrics();
        oE.set(epoch); oLs.set(f(m.loss, 3)); oA.set(Math.round(m.acc * 100) + '%', m.acc > 0.96 ? 'good' : m.acc < 0.75 ? 'bad' : 'warn');
        var hN = hid.value;
        if (m.acc > 0.96) L.say('<b>Solved</b> after ' + epoch + ' epochs: ' + hN + ' hidden neuron' + (hN > 1 ? 's' : '') + ' bend the boundary to fit the shape.');
        else if (ds.value === 'xor' && hN === 1 && epoch > 300) L.say('Stuck: <b>one hidden neuron</b> can only draw one straight line, and XOR needs two. Add neurons.');
        else if (ds.value === 'circle' && hN < 3 && epoch > 300) L.say('A circle needs at least <b>3</b> straight edges to wrap around it — add hidden neurons.');
        else if (!epoch) L.say('Background colour = the network’s prediction everywhere. Press <b>Train</b> to run gradient descent on the weights.');
        else L.say('Training… blue edges are positive weights, red negative; thickness is size.');
      });
      restart();
    }
  };

  /* ===== 7. Backpropagation through one neuron ===== */
  LABS['backpropagation'] = {
    title: 'Follow the gradient backwards through one neuron',
    goal: 'Set x, w, b and the target, then take gradient steps. Forward values are blue, gradients red.',
    h: 300,
    build: function (L) {
      var x = L.slider({ label: 'input x', min: -2, max: 2, step: 0.1, value: 1.5, fmt: function (v) { return f(v, 1); } });
      var w = L.slider({ label: 'weight w', min: -3, max: 3, step: 0.01, value: -0.8, fmt: function (v) { return f(v, 2); } });
      var b = L.slider({ label: 'bias b', min: -3, max: 3, step: 0.01, value: 0.2, fmt: function (v) { return f(v, 2); } });
      var y = L.slider({ label: 'target y', min: 0, max: 1, step: 0.05, value: 1, fmt: function (v) { return f(v, 2); } });
      var oL = L.out('loss L'), oW = L.out('∂L/∂w'), oB = L.out('∂L/∂b'), oP = L.out('steps');
      var NODES = [[80, 'x'], [225, 'w·x'], [380, 'z = w·x + b'], [545, 'ŷ = σ(z)'], [710, 'L = (ŷ − y)²']];
      var g = L.svg('g'), vals = [], grads = [];
      NODES.forEach(function (n, i) {
        if (i) {
          L.svg('line', { x1: NODES[i - 1][0] + 52, x2: n[0] - 60, y1: 150, y2: 150, style: H.line }, g);
          L.svg('path', { d: 'M' + (n[0] - 60) + ' 150 l-9 -6 v12 z', style: 'fill:var(--muted)' }, g);
        }
        L.svg('rect', { x: n[0] - 58, y: 126, width: 116, height: 48, rx: 12, style: 'fill:var(--surface);stroke:var(--line-strong);stroke-width:2' }, g);
        T(L, n[0], 156, n[1], { anchor: 'middle', size: 14, weight: 700 }, g);
        vals.push(T(L, n[0], 108, '', { anchor: 'middle', size: 17, weight: 700, fill: L.color('blue') }, g));
        grads.push(T(L, n[0], 206, '', { anchor: 'middle', size: 16, weight: 700, fill: L.color('red') }, g));
      });
      T(L, 20, 40, 'forward →  values', { size: 15, fill: L.color('blue'), weight: 700 });
      T(L, 20, 260, '← backward  gradients ∂L/∂·', { size: 15, fill: L.color('red'), weight: 700 });
      var wbIn = T(L, 380, 236, '', { anchor: 'middle', size: 14, cls: 'lab-dim' });
      var steps = 0, running = false, acc = 0;
      function comp() {
        var wx = w.value * x.value, z = wx + b.value, p = H.sig(z), Ls = (p - y.value) * (p - y.value);
        var dp = 2 * (p - y.value), dz = dp * p * (1 - p), dw = dz * x.value;
        return { wx: wx, z: z, p: p, L: Ls, dp: dp, dz: dz, dw: dw, db: dz };
      }
      function step() { var c = comp(); w.set(H.clamp(w.value - 2 * c.dw, -3, 3)); b.set(H.clamp(b.value - 2 * c.db, -3, 3)); steps++; L.update(); }
      L.button('Gradient step (η = 2)', step, { primary: true });
      var runB = L.button('Auto', function () { running = !running; runB.innerHTML = running ? 'Pause' : 'Auto'; });
      L.loop(function (dt) { if (!running) return; acc += dt; if (acc > 0.25) { acc = 0; step(); } });
      L.on(function () {
        var c = comp();
        [x.value, c.wx, c.z, c.p, c.L].forEach(function (v, i) { vals[i].textContent = f(v, 3); });
        ['', '∂w = ' + f(c.dw, 3), '∂z = ' + f(c.dz, 3), '∂ŷ = ' + f(c.dp, 3), '1'].forEach(function (s, i) { grads[i].textContent = s; });
        wbIn.textContent = '∂L/∂b = ∂L/∂z = ' + f(c.db, 3);
        oL.set(f(c.L, 4), c.L < 0.01 ? 'good' : ''); oW.set(f(c.dw, 3)); oB.set(f(c.db, 3)); oP.set(steps);
        L.say(c.L < 0.005 ? '<b>Learned.</b> The prediction ' + f(c.p, 3) + ' is close to the target, so every gradient is near zero.'
          : 'Chain rule: ∂L/∂w = ∂L/∂ŷ · ∂ŷ/∂z · ∂z/∂w = ' + f(c.dp, 2) + ' · ' + f(c.p * (1 - c.p), 2) + ' · ' + f(x.value, 1) + ' = <b>' + f(c.dw, 3) + '</b>. ' + (c.dw > 0 ? 'Positive, so w must go <b>down</b>.' : 'Negative, so w must go <b>up</b>.')
            + (Math.abs(c.z) > 4 ? ' σ is saturated here (σ′ ≈ ' + f(c.p * (1 - c.p), 3) + '), so learning is slow.' : ''));
      });
    }
  };
})();

/* ---- part 2 (was labs-b.js) ---- */
/* AI track — hands-on live labs, part 2 of 3 (search, RL, attention, vision, embeddings). */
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
  var LABS = window.LL_LABS, H = window.AI_LAB, T = H.T, f = H.f;

  /* ===== 8. A* vs Dijkstra vs Greedy on a grid you draw ===== */
  LABS['a-star'] = {
    title: 'Draw walls and race three search algorithms',
    goal: 'Drag across the grid to draw or erase walls, switch the tool to move start/goal, and compare algorithms.',
    h: 350,
    build: function (L) {
      var C = 25, R = 11, S = 30, OX = 25, OY = 10;
      var wall = [], start = [2, 5], goal = [22, 5];
      for (var i = 0; i < C * R; i++) wall.push(false);
      for (var r = 1; r < 10; r++) wall[r * C + 12] = true;
      var alg = L.select({ label: 'Algorithm', options: [['astar', 'A*'], ['dijkstra', 'Dijkstra'], ['greedy', 'Greedy']], value: 'astar' });
      var tool = L.select({ label: 'Tool', options: [['wall', 'Walls'], ['start', 'Start'], ['goal', 'Goal']], value: 'wall' });
      var oE = L.out('cells expanded'), oP = L.out('path length');
      var cells = [];
      for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) cells.push(L.svg('rect', { x: OX + x * S + 1, y: OY + y * S + 1, width: S - 2, height: S - 2, rx: 4 }));
      var pathL = L.svg('polyline', { fill: 'none', stroke: L.color('amber'), 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      var sDot = L.svg('circle', { r: 11, fill: L.color('teal'), style: 'stroke:var(--surface);stroke-width:3' });
      var gDot = L.svg('rect', { width: 22, height: 22, rx: 4, fill: L.color('red'), style: 'stroke:var(--surface);stroke-width:3' });
      var res = null, shown = 0, cache = { a: 0 };
      function search() {
        var N = C * R, g = new Array(N).fill(Infinity), prev = new Array(N).fill(-1), closed = new Array(N).fill(false), order = [];
        var s = start[1] * C + start[0], t = goal[1] * C + goal[0], open = [s];
        var h = function (k) { return Math.abs(k % C - goal[0]) + Math.abs(Math.floor(k / C) - goal[1]); };
        var pri = function (k) { return alg.value === 'dijkstra' ? g[k] : alg.value === 'greedy' ? h(k) : g[k] + h(k); };
        g[s] = 0;
        while (open.length) {
          var bi = 0;
          for (var q = 1; q < open.length; q++) { var a = pri(open[q]), b = pri(open[bi]); if (a < b || (a === b && h(open[q]) < h(open[bi]))) bi = q; }
          var cur = open.splice(bi, 1)[0];
          if (closed[cur]) continue;
          closed[cur] = true; order.push(cur);
          if (cur === t) break;
          var cx = cur % C, cy = Math.floor(cur / C);
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
            var nx = cx + d[0], ny = cy + d[1];
            if (nx < 0 || ny < 0 || nx >= C || ny >= R) return;
            var nk = ny * C + nx;
            if (wall[nk] || closed[nk]) return;
            if (g[cur] + 1 < g[nk]) { g[nk] = g[cur] + 1; prev[nk] = cur; open.push(nk); }
          });
        }
        var path = [];
        if (closed[t]) for (var k = t; k !== -1; k = prev[k]) path.unshift(k);
        return { order: order, path: path };
      }
      function recompute() { res = search(); shown = 0; }
      var painting = null;
      function cellAt(px, py) { var x = Math.floor((px - OX) / S), y = Math.floor((py - OY) / S); return x >= 0 && y >= 0 && x < C && y < R ? [x, y] : null; }
      function apply(c, first) {
        if (!c) return;
        var k = c[1] * C + c[0];
        if (tool.value === 'wall') {
          if ((c[0] === start[0] && c[1] === start[1]) || (c[0] === goal[0] && c[1] === goal[1])) return;
          if (first) painting = !wall[k];
          if (wall[k] === painting) return;
          wall[k] = painting;
        } else if (!wall[k]) { if (tool.value === 'start') start = c; else goal = c; }
        recompute(); L.update();
      }
      L.stage.classList.add('lab-clickable');
      L.stage.addEventListener('pointerdown', function (e) { e.preventDefault(); L.stage.setPointerCapture(e.pointerId); var p = L.point(e); apply(cellAt(p[0], p[1]), true); });
      L.stage.addEventListener('pointermove', function (e) { if (!e.buttons) return; var p = L.point(e); apply(cellAt(p[0], p[1]), false); });
      /* keyboard: the engine's crosshair (arrows + Enter) applies the tool; pointer clicks are handled above */
      L.click(function (x, y, e) { if (e && e.type === 'keydown') apply(cellAt(x, y), true); });
      L.button('Clear walls', function () { wall = wall.map(function () { return false; }); recompute(); L.update(); });
      L.button('Maze', function () {
        var rr = L.rand(Date.now() % 1000);
        wall = wall.map(function (_, k) { return rr() < 0.3; });
        wall[start[1] * C + start[0]] = wall[goal[1] * C + goal[0]] = false; recompute(); L.update();
      });
      L.panel.addEventListener('click', function (e) { if (e.target.closest('.lab-seg') && alg.value !== cache.a) { cache.a = alg.value; recompute(); L.update(); } });
      cache.a = alg.value;
      primeLoop(L, function (dt) { if (res && shown < res.order.length) { shown = Math.min(res.order.length, shown + Math.max(1, Math.round(dt * 160))); L.update(); } });
      L.on(function () {
        if (!res) recompute();
        var seen = {}, onPath = {};
        res.order.slice(0, shown).forEach(function (k, i) { seen[k] = i; });
        var done = shown >= res.order.length;
        if (done) res.path.forEach(function (k) { onPath[k] = 1; });
        cells.forEach(function (el, k) {
          if (wall[k]) { el.setAttribute('style', 'fill:var(--text);opacity:.85'); return; }
          if (seen[k] !== undefined) { el.setAttribute('style', 'fill:' + L.color('blue') + ';opacity:' + (0.18 + 0.32 * seen[k] / Math.max(1, res.order.length)).toFixed(2)); return; }
          el.setAttribute('style', 'fill:var(--surface);stroke:var(--line);stroke-width:1');
        });
        pathL.setAttribute('points', done ? res.path.map(function (k) { return (OX + (k % C) * S + S / 2) + ',' + (OY + Math.floor(k / C) * S + S / 2); }).join(' ') : '');
        H.at(sDot, { cx: OX + start[0] * S + S / 2, cy: OY + start[1] * S + S / 2 });
        H.at(gDot, { x: OX + goal[0] * S + 4, y: OY + goal[1] * S + 4 });
        oE.set(shown); oP.set(done ? (res.path.length ? res.path.length - 1 : 'no path') : '…', done && !res.path.length ? 'bad' : '');
        if (!done) { L.say('Searching… shaded cells have been <b>expanded</b>, darker = later.'); return; }
        if (!res.path.length) { L.say('No route: the walls cut the goal off completely.'); return; }
        L.say(alg.value === 'astar' ? '<b>A*</b> orders cells by f = g + h: steps so far plus a never-overestimating guess, so it finds a shortest path while expanding few cells.'
          : alg.value === 'dijkstra' ? '<b>Dijkstra</b> ignores the goal’s direction (h = 0): just as short a path, but it floods outwards and expands far more cells.'
            : '<b>Greedy</b> only looks at h: very few cells expanded, but behind a wall it can return a <b>longer</b> path. Draw a U-shaped wall to catch it out.');
      });
    }
  };

  /* ===== 9. Q-learning on a cliff ===== */
  LABS['q-learning'] = {
    title: 'Train a Q-learning agent beside a cliff',
    goal: 'Press Train and watch the arrows (the greedy policy) form. Then change ε, α and γ and train again.',
    h: 380,
    build: function (L) {
      var C = 7, R = 4, S = 86, OX = 99, OY = 10;
      var start = [0, 3], goalC = [6, 3];
      var isPit = function (x, y) { return y === 3 && x > 0 && x < 6; };
      var eps = L.slider({ label: 'Exploration ε', min: 0, max: 0.5, step: 0.01, value: 0.1, fmt: function (v) { return v.toFixed(2); } });
      var alpha = L.slider({ label: 'Learning rate α', min: 0.05, max: 1, step: 0.05, value: 0.5, fmt: function (v) { return v.toFixed(2); } });
      var gamma = L.slider({ label: 'Discount γ', min: 0.5, max: 0.99, step: 0.01, value: 0.95, fmt: function (v) { return v.toFixed(2); } });
      var speed = L.select({ label: 'Speed', options: [['watch', 'Watch'], ['fast', 'Fast']], value: 'watch' });
      var oEp = L.out('episodes'), oRet = L.out('avg return (last 20)'), oSteps = L.out('greedy path');
      var D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      var Q, agent, ep, rets, curRet, running = false, acc = 0, rnd = L.rand(4);
      var cellEls = [], arrows = [];
      for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) {
        var cx = OX + x * S, cy = OY + y * S;
        cellEls.push(L.svg('rect', { x: cx + 2, y: cy + 2, width: S - 4, height: S - 4, rx: 8 }));
        arrows.push(L.svg('path', { d: 'M0 -16 L11 4 L4 4 L4 16 L-4 16 L-4 4 L-11 4 Z', transform: 'translate(' + (cx + S / 2) + ',' + (cy + S / 2) + ')', style: 'fill:var(--text);opacity:.75' }));
      }
      T(L, OX + 3.5 * S, OY + 3.5 * S + 6, 'cliff: −100', { anchor: 'middle', size: 16, weight: 700, fill: '#fff' });
      T(L, OX + S / 2, OY + 4 * S + 24, 'start', { anchor: 'middle', size: 14, cls: 'lab-dim' });
      T(L, OX + 6.5 * S, OY + 4 * S + 24, 'goal', { anchor: 'middle', size: 14, cls: 'lab-dim' });
      var pathL = L.svg('polyline', { fill: 'none', stroke: L.color('amber'), 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: 0.9 });
      var dot = L.svg('circle', { r: 15, fill: L.color('blue'), style: 'stroke:var(--surface);stroke-width:3' });
      function reset() { Q = []; for (var k = 0; k < C * R; k++) Q.push([0, 0, 0, 0]); agent = start.slice(); ep = 0; rets = []; curRet = 0; L.update(); }
      function best(k) { var q = Q[k], b = 0; for (var a = 1; a < 4; a++) if (q[a] > q[b]) b = a; return b; }
      function act1() {
        var k = agent[1] * C + agent[0];
        var a = rnd() < eps.value ? Math.floor(rnd() * 4) : best(k);
        var nx = H.clamp(agent[0] + D[a][0], 0, C - 1), ny = H.clamp(agent[1] + D[a][1], 0, R - 1), rew = -1, end = false;
        if (isPit(nx, ny)) { rew = -100; end = true; } else if (nx === goalC[0] && ny === goalC[1]) { rew = 0; end = true; }
        var nk = ny * C + nx, target = end ? rew : rew + gamma.value * Math.max.apply(null, Q[nk]);
        Q[k][a] += alpha.value * (target - Q[k][a]);
        curRet += rew;
        if (end || curRet < -300) { ep++; rets.push(curRet); if (rets.length > 20) rets.shift(); curRet = 0; agent = start.slice(); } else agent = [nx, ny];
      }
      function greedyPath() {
        var p = [start.slice()], c = start.slice();
        for (var i = 0; i < 40; i++) {
          var a = best(c[1] * C + c[0]); c = [H.clamp(c[0] + D[a][0], 0, C - 1), H.clamp(c[1] + D[a][1], 0, R - 1)]; p.push(c);
          if (isPit(c[0], c[1])) return { p: p, ok: false };
          if (c[0] === goalC[0] && c[1] === goalC[1]) return { p: p, ok: true };
        }
        return { p: p, ok: false };
      }
      var runB = L.button('Train', function () { running = !running; runB.innerHTML = running ? 'Pause' : 'Train'; }, { primary: true });
      L.button('Reset Q-table', function () { running = false; runB.innerHTML = 'Train'; reset(); });
      L.loop(function (dt) {
        if (!running) return;
        if (speed.value === 'fast') { for (var i = 0; i < 600; i++) act1(); L.update(); return; }
        acc += dt; if (acc > 0.03) { acc = 0; act1(); act1(); L.update(); }
      });
      L.on(function () {
        var mx = 0;
        Q.forEach(function (q) { mx = Math.min(mx, Math.max.apply(null, q)); });
        for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) {
          var k = y * C + x, el = cellEls[k], v = Math.max.apply(null, Q[k]);
          if (isPit(x, y)) { el.setAttribute('style', 'fill:' + L.color('red') + ';opacity:.85'); arrows[k].style.display = 'none'; continue; }
          if (x === goalC[0] && y === goalC[1]) { el.setAttribute('style', 'fill:' + L.color('green') + ';opacity:.8'); arrows[k].style.display = 'none'; continue; }
          var t = mx < 0 ? 1 - v / mx : 1;
          el.setAttribute('style', 'fill:' + L.color('teal') + ';opacity:' + (0.08 + 0.5 * t).toFixed(2) + ';stroke:var(--line);stroke-width:1');
          var touched = Q[k].some(function (q) { return q !== 0; });
          arrows[k].style.display = touched ? '' : 'none';
          var tr = arrows[k].getAttribute('transform').replace(/ rotate\(.*\)/, '');
          arrows[k].setAttribute('transform', tr + ' rotate(' + best(k) * 90 + ')');
        }
        H.at(dot, { cx: OX + agent[0] * S + S / 2, cy: OY + agent[1] * S + S / 2 });
        var gp = greedyPath();
        pathL.setAttribute('points', ep ? gp.p.map(function (c) { return (OX + c[0] * S + S / 2) + ',' + (OY + c[1] * S + S / 2); }).join(' ') : '');
        var avg = rets.length ? rets.reduce(function (a, b) { return a + b; }, 0) / rets.length : 0;
        oEp.set(ep); oRet.set(rets.length ? f(avg, 1) : '–', avg < -50 ? 'bad' : avg > -20 && rets.length ? 'good' : '');
        oSteps.set(gp.ok ? (gp.p.length - 1) + ' steps' : '–', gp.ok ? 'good' : '');
        if (!ep) L.say('Every step costs −1, the cliff −100. The agent updates <b>Q(s,a) ← Q + α [r + γ·max Q(s′) − Q]</b> after each move.');
        else if (gp.ok && gp.p.length - 1 === 8) L.say('The greedy path hugs the cliff edge (8 steps, the shortest). Q-learning is <b>off-policy</b>: it learns the best path even while ε-exploration makes it fall in during training — see the average return.');
        else if (gp.ok) L.say('Found a route of ' + (gp.p.length - 1) + ' steps. Keep training: the shortest route, right along the cliff edge, is 8 steps.');
        else L.say('Learning… teal shading is the best Q-value per cell: brighter means closer to the goal.');
      });
      reset();
    }
  };

  /* ===== 10. Attention: what does "it" look at? ===== */
  LABS['attention'] = {
    title: 'Choose a word and see whom it attends to',
    goal: 'Tap a word to make it the query. Swap the last word between “tired” and “wide” and watch where “it” looks.',
    h: 360,
    build: function (L) {
      /* tiny 5-d feature space: [animal, place, pronoun, verb, function-word] */
      var KEY = { The: [0, 0, 0, 0, 1], animal: [3, 0, 0, 0, 0], "didn’t": [0, 0, 0, 1, 0.6], cross: [0, 0.3, 0, 2, 0], the: [0, 0, 0, 0, 1], street: [0, 3, 0, 0, 0], because: [0, 0, 0, 0.3, 1.2], it: [0.4, 0.4, 2, 0, 0], was: [0, 0, 0, 1, 0.6], tired: [1.4, 0, 0, 0.4, 0], wide: [0, 1.4, 0, 0.4, 0], busy: [0.7, 0.7, 0, 0.4, 0] };
      var last = L.select({ label: 'Last word', options: [['tired', 'tired'], ['wide', 'wide'], ['busy', 'busy']], value: 'tired' });
      var temp = L.slider({ label: 'Temperature τ', min: 0.2, max: 3, step: 0.1, value: 1, fmt: function (v) { return v.toFixed(1); } });
      var oT = L.out('strongest link'), oH = L.out('entropy');
      var qi = 7;
      var tokens = function () { return ['The', 'animal', "didn’t", 'cross', 'the', 'street', 'because', 'it', 'was', last.value]; };
      /* the query of a word mixes its own features with what an earlier layer gathered:
         a pronoun reaches for the noun that matches the adjective describing it */
      function query(i, tk) {
        var k = KEY[tk[i]].slice();
        if (tk[i] === 'it') { var adj = KEY[tk[9]]; return [adj[0] * 1.1, adj[1] * 1.1, 0.2, 0, 0]; }
        if (tk[i] === tk[9]) return [0.5, 0.5, 1.2, 0, 0];
        return k.map(function (v) { return v * 0.6; });
      }
      var X = function (i) { return 52 + i * 77; };
      var arcs = L.svg('g'), toks = L.svg('g'), bars = L.svg('g');
      L.on(function () {
        var tk = tokens(), q = query(qi, tk), sc = tk.map(function (w) { var k = KEY[w], s = 0; for (var d = 0; d < 5; d++) s += q[d] * k[d]; return s / Math.sqrt(5) / temp.value; });
        var m = Math.max.apply(null, sc), ex = sc.map(function (s) { return Math.exp(s - m); }), Z = ex.reduce(function (a, b) { return a + b; }, 0), wts = ex.map(function (e) { return e / Z; });
        H.clr(arcs); H.clr(toks); H.clr(bars);
        var top = 0; wts.forEach(function (w, i) { if (w > wts[top]) top = i; });
        tk.forEach(function (w, i) {
          var x0 = X(qi), x1 = X(i);
          if (i !== qi) {
            var h = 26 + Math.abs(x1 - x0) * 0.32;
            L.svg('path', { d: 'M' + x0 + ' 92 Q ' + (x0 + x1) / 2 + ' ' + (92 - h) + ' ' + x1 + ' 92', fill: 'none', stroke: L.color('red'), 'stroke-width': (1 + wts[i] * 16).toFixed(1), opacity: (0.15 + wts[i] * 0.85).toFixed(2), 'stroke-linecap': 'round' }, arcs);
          }
          var on = i === qi, g = L.svg('g', { style: 'cursor:pointer' }, toks);
          L.svg('rect', { x: X(i) - 36, y: 96, width: 72, height: 38, rx: 10, style: on ? 'fill:' + L.color('red') : 'fill:var(--surface);stroke:var(--line-strong);stroke-width:1.5' }, g);
          T(L, X(i), 121, w, { anchor: 'middle', size: 15, weight: 700, fill: on ? '#fff' : null }, g);
          g.addEventListener('pointerdown', function (e) { e.stopPropagation(); qi = i; L.update(); });
          llKey(g, 'q' + i, 'Query word: ' + w, function () { qi = i; L.update(); });
          var bh = wts[i] * 170;
          L.svg('rect', { x: X(i) - 22, y: 320 - bh, width: 44, height: Math.max(1, bh), rx: 5, fill: L.color(i === top ? 'red' : 'blue'), opacity: i === top ? 1 : 0.6 }, bars);
          T(L, X(i), 312 - bh, Math.round(wts[i] * 100) + '%', { anchor: 'middle', size: 14, weight: 700 }, bars);
          T(L, X(i), 344, w, { anchor: 'middle', size: 14, cls: 'lab-dim' }, bars);
        });
        L.svg('line', { x1: 14, x2: 786, y1: 320, y2: 320, style: H.line }, bars);
        var ent = -wts.reduce(function (s, w) { return s + (w > 0 ? w * Math.log2(w) : 0); }, 0);
        oT.set(tk[qi] + ' → ' + tk[top]); oH.set(f(ent, 2) + ' bits', ent > 2.8 ? 'warn' : '');
        var t = tk[qi] === 'it' ? (last.value === 'busy' ? '“busy” fits both nouns, so <b>it</b> splits its attention — the sentence is genuinely ambiguous.' : '<b>it</b> attends mostly to “' + tk[top] + '”: “' + last.value + '” fits a' + (top === 1 ? 'n animal' : ' street') + ', so the model resolves the pronoun.') : 'Weights = softmax(q·k / √d / τ) over every word; they always sum to 100%.';
        L.say(t + (temp.value < 0.5 ? ' Low τ makes attention <b>sharp</b> (one winner).' : temp.value > 2 ? ' High τ <b>flattens</b> attention towards uniform.' : ''));
      });
    }
  };

  /* ===== 11. Convolution: paint an image, pick a kernel ===== */
  LABS['convolution'] = {
    title: 'Paint an image and slide a filter over it',
    goal: 'Tap pixels to paint, pick a kernel, and drag the yellow window to see one multiply-and-sum.',
    h: 360,
    build: function (L) {
      var N = 14, S = 20, IX = 20, IY = 46, M = N - 2, OXo = 520, OYo = IY + S;
      var img = [];
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) img.push((x >= 4 && x <= 9 && y >= 3 && y <= 10) && !(x >= 6 && x <= 7 && y >= 5 && y <= 8) ? 1 : 0);
      var KS = { vedge: [-1, 0, 1, -2, 0, 2, -1, 0, 1], hedge: [-1, -2, -1, 0, 0, 0, 1, 2, 1], blur: [1, 2, 1, 2, 4, 2, 1, 2, 1].map(function (v) { return v / 16; }), sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0], ident: [0, 0, 0, 0, 1, 0, 0, 0, 0] };
      var kSel = L.select({ label: 'Kernel', options: [['vedge', 'Vertical edge'], ['hedge', 'Horizontal edge'], ['blur', 'Blur'], ['sharpen', 'Sharpen'], ['ident', 'Identity']], value: 'vedge' });
      var relu = L.check({ label: 'Apply ReLU (drop negatives)', value: false });
      var oV = L.out('window output'), oMax = L.out('strongest response');
      T(L, IX, 32, 'input 14×14 (tap to paint)', { size: 14, cls: 'lab-dim' });
      T(L, 382, 32, 'kernel 3×3', { size: 14, cls: 'lab-dim', anchor: 'middle' });
      T(L, OXo, 32, 'feature map 12×12', { size: 14, cls: 'lab-dim' });
      var inEls = [], outEls = [], kTxt = [];
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        (function (k) {
          var r = L.svg('rect', { x: IX + (k % N) * S, y: IY + Math.floor(k / N) * S, width: S - 1, height: S - 1, rx: 2 });
          r.addEventListener('pointerdown', function (e) { e.stopPropagation(); img[k] = img[k] ? 0 : 1; L.update(); });
          llKey(r, 'px' + k, 'Pixel ' + (k % N + 1) + ',' + (Math.floor(k / N) + 1), function () { img[k] = img[k] ? 0 : 1; L.update(); });
          r.style.cursor = 'pointer';
          inEls.push(r);
        })(y * N + x);
      }
      for (var k = 0; k < 9; k++) {
        L.svg('rect', { x: 330 + (k % 3) * 35, y: 130 + Math.floor(k / 3) * 35, width: 33, height: 33, rx: 5, style: 'fill:var(--surface);stroke:var(--line-strong)' });
        kTxt.push(T(L, 346 + (k % 3) * 35, 152 + Math.floor(k / 3) * 35, '', { anchor: 'middle', size: 14, weight: 700 }));
      }
      for (y = 0; y < M; y++) for (x = 0; x < M; x++) outEls.push(L.svg('rect', { x: OXo + x * S, y: OYo + y * S, width: S - 1, height: S - 1, rx: 2 }));
      var win = [3, 3];
      var wRect = L.svg('rect', { width: 3 * S, height: 3 * S, rx: 4, fill: L.color('amber'), 'fill-opacity': 0.15, stroke: L.color('amber'), 'stroke-width': 3 });
      var oRect = L.svg('rect', { width: S, height: S, fill: 'none', stroke: L.color('amber'), 'stroke-width': 3 });
      var link = L.svg('line', { stroke: L.color('amber'), 'stroke-width': 2, 'stroke-dasharray': '5 4' });
      L.drag(wRect, function (px, py) { win = [H.clamp(Math.round((px - IX) / S - 1.5), 0, M - 1), H.clamp(Math.round((py - IY) / S - 1.5), 0, M - 1)]; L.update(); });
      /* keyboard path (drag stays as a shortcut) */
      var wX = L.slider({ label: 'Window column', min: 0, max: M - 1, step: 1, value: win[0] });
      var wY = L.slider({ label: 'Window row', min: 0, max: M - 1, step: 1, value: win[1] });
      wX.input.addEventListener('input', function () { win = [wX.value, win[1]]; }, true);
      wY.input.addEventListener('input', function () { win = [win[0], wY.value]; }, true);
      L.on(function () { wX.set(win[0]); wY.set(win[1]); });
      function conv() {
        var K = KS[kSel.value], out = [];
        for (var y = 0; y < M; y++) for (var x = 0; x < M; x++) {
          var s = 0;
          for (var j = 0; j < 9; j++) s += K[j] * img[(y + Math.floor(j / 3)) * N + x + j % 3];
          out.push(relu.value ? Math.max(0, s) : s);
        }
        return out;
      }
      L.on(function () {
        var K = KS[kSel.value], out = conv(), mx = 1e-9;
        out.forEach(function (v) { mx = Math.max(mx, Math.abs(v)); });
        img.forEach(function (v, k) { inEls[k].setAttribute('style', v ? 'fill:var(--text)' : 'fill:var(--surface);stroke:var(--line)'); });
        K.forEach(function (v, j) { kTxt[j].textContent = Math.abs(v - Math.round(v)) > 1e-9 ? (v * 16) + '/16' : f(v, 0); kTxt[j].style.fontSize = Math.abs(v - Math.round(v)) > 1e-9 ? '12px' : '15px'; });
        out.forEach(function (v, k) {
          var t = Math.abs(v) / mx;
          outEls[k].setAttribute('style', 'fill:' + L.color(v >= 0 ? 'red' : 'blue') + ';fill-opacity:' + (0.06 + 0.94 * t).toFixed(2));
        });
        H.at(wRect, { x: IX + win[0] * S, y: IY + win[1] * S });
        H.at(oRect, { x: OXo + win[0] * S, y: OYo + win[1] * S });
        H.at(link, { x1: IX + win[0] * S + 3 * S, y1: IY + win[1] * S + 1.5 * S, x2: OXo + win[0] * S, y2: OYo + win[1] * S + S / 2 });
        var terms = [], s = 0;
        for (var j = 0; j < 9; j++) { var p = img[(win[1] + Math.floor(j / 3)) * N + win[0] + j % 3]; if (p && K[j]) terms.push(f(K[j], 2).replace(/\.00$/, '')); s += K[j] * p; }
        var v = out[win[1] * M + win[0]];
        oV.set(f(v, 2)); oMax.set(f(mx, 2));
        L.say('Window: sum of kernel weights where pixels are on = ' + (terms.length ? terms.join(' + ').replace(/\+ −/g, '− ') : '0') + ' = <b>' + f(s, 2) + '</b>' + (relu.value && s < 0 ? ' → ReLU → 0' : '') + '. '
          + (kSel.value === 'vedge' ? 'Red = dark→light edges, blue = light→dark: only <b>vertical</b> edges respond.' : kSel.value === 'hedge' ? 'Only <b>horizontal</b> edges light up.' : kSel.value === 'blur' ? 'Each output is a weighted average — edges soften.' : ''));
      });
    }
  };

  /* ===== 12. CNN pipeline: shapes and parameter counts ===== */
  LABS['cnn-pipeline'] = {
    title: 'Design a CNN and count its shapes and weights',
    goal: 'Change the image size, number of conv blocks, filters, kernel and pooling. Watch where the parameters live.',
    h: 340,
    build: function (L) {
      var inp = L.slider({ label: 'Input image (px, RGB)', min: 28, max: 128, step: 4, value: 32, fmt: function (v) { return v + '×' + v; } });
      var blocks = L.slider({ label: 'Conv blocks', min: 1, max: 4, step: 1, value: 2 });
      var filt = L.slider({ label: 'Filters in first block (doubles each block)', min: 4, max: 64, step: 4, value: 16 });
      var ker = L.select({ label: 'Kernel', options: [[3, '3×3'], [5, '5×5'], [7, '7×7']], value: 3 });
      var pool = L.check({ label: '2×2 max-pool after each conv', value: true });
      var pad = L.check({ label: '“same” padding', value: true });
      var oP = L.out('total parameters'), oD = L.out('dense share');
      var g = L.svg('g');
      var fmt = function (n) { return n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n); };
      L.on(function () {
        var s = inp.value, c = 3, k = +ker.value, layers = [{ n: 'input', s: s, c: 3, p: 0 }], bad = false, convP = 0;
        for (var b = 0; b < blocks.value; b++) {
          var co = filt.value * Math.pow(2, b);
          s = pad.value ? s : s - k + 1;
          if (s < 1) { bad = true; break; }
          var p = (k * k * c + 1) * co; convP += p;
          layers.push({ n: 'conv' + (b + 1), s: s, c: co, p: p }); c = co;
          if (pool.value) { s = Math.floor(s / 2); if (s < 1) { bad = true; break; } layers.push({ n: 'pool', s: s, c: c, p: 0 }); }
        }
        var flat = s * s * c, dp = flat * 10 + 10;
        if (!bad) { layers.push({ n: 'flatten', s: 1, c: flat, p: 0, flat: true }); layers.push({ n: 'dense→10', s: 1, c: 10, p: dp, flat: true }); }
        H.clr(g);
        var W = 760 / layers.length, maxS = inp.value;
        layers.forEach(function (ly, i) {
          var cx = 20 + W * i + W / 2, h = ly.flat ? Math.min(220, 30 + Math.log2(ly.c + 1) * 12) : 20 + 200 * ly.s / maxS, w = ly.flat ? 16 : Math.min(W - 26, 8 + Math.log2(ly.c + 1) * 7);
          var col = ly.n === 'input' ? 'teal' : ly.n.indexOf('conv') === 0 ? 'blue' : ly.n === 'pool' ? 'purple' : ly.n === 'dense→10' ? 'red' : 'amber';
          L.svg('rect', { x: cx - w / 2 + 6, y: 150 - h / 2 - 6, width: w, height: h, rx: 4, fill: L.color(col), opacity: 0.35 }, g);
          L.svg('rect', { x: cx - w / 2, y: 150 - h / 2, width: w, height: h, rx: 4, fill: L.color(col), opacity: 0.9 }, g);
          T(L, cx, 286, ly.n, { anchor: 'middle', size: 14, weight: 700 }, g);
          T(L, cx, 306, ly.flat ? fmt(ly.c) : ly.s + '×' + ly.s + '×' + ly.c, { anchor: 'middle', size: 14, cls: 'lab-dim' }, g);
          if (ly.p) T(L, cx, 328, fmt(ly.p) + ' w', { anchor: 'middle', size: 14, fill: L.color('red'), weight: 700 }, g);
        });
        if (bad) { oP.set('invalid', 'bad'); oD.set('–'); L.say('The feature map shrank to <b>nothing</b>: without padding each ' + k + '×' + k + ' conv trims ' + (k - 1) + ' px, and pooling halves it. Turn padding on or use fewer blocks.'); return; }
        var tot = convP + dp, share = dp / tot;
        oP.set(fmt(tot)); oD.set(Math.round(share * 100) + '%', share > 0.7 ? 'warn' : 'good');
        L.say(share > 0.7 ? 'The <b>dense layer holds ' + Math.round(share * 100) + '%</b> of all weights: a ' + s + '×' + s + '×' + c + ' map is flattened to ' + fmt(flat) + ' inputs. More pooling (or global average pooling) shrinks it.'
          : 'Conv layers <b>share</b> one small kernel across every position, so a ' + k + '×' + k + ' filter costs only k·k·C_in + 1 weights however big the image is.');
      });
    }
  };

  /* ===== 13. Word embeddings: vector arithmetic ===== */
  LABS['word-embeddings'] = {
    title: 'Do arithmetic with word vectors',
    goal: 'Pick A − B + C and find the nearest word. Drag words around to change the space.',
    h: 360,
    build: function (L) {
      /* queen sits a little off king − man + woman, as in real embeddings (cosine ≈ 0.97, not a perfect 1.000) */
      var W = { king: [-1.5, 1.6], queen: [1.95, 1.1], man: [-1.6, -0.9], woman: [1.5, -1.0], prince: [-2.0, 0.6], princess: [2.1, 0.5], boy: [-1.9, -2.2], girl: [1.8, -2.3], apple: [3.4, -3.0], banana: [3.0, 3.1] };
      var sx = H.map(-4, 4, 30, 770), sy = H.map(-3.6, 3.6, 345, 15), xs = H.map(30, 770, -4, 4), ys = H.map(345, 15, -3.6, 3.6);
      var words = Object.keys(W), opts = words.slice(0, 8).map(function (w) { return [w, w]; });
      var A = L.select({ label: 'A', options: opts, value: 'king' }), B = L.select({ label: '− B', options: opts, value: 'man' }), Cc = L.select({ label: '+ C', options: opts, value: 'woman' });
      var oR = L.out('nearest word'), oC = L.out('cosine sim');
      L.svg('line', { x1: 30, x2: 770, y1: sy(0), y2: sy(0), style: H.grid }); L.svg('line', { x1: sx(0), x2: sx(0), y1: 15, y2: 345, style: H.grid });
      var arr = L.svg('g'), wg = L.svg('g'), els = {};
      var res = L.svg('circle', { r: 13, fill: 'none', stroke: L.color('red'), 'stroke-width': 3, 'stroke-dasharray': '4 3' });
      words.forEach(function (w) {
        var g = L.svg('g', {}, wg);
        /* absolute coordinates (no group transform), so the label's box is measured where it is drawn */
        var c = L.svg('circle', { r: 10, fill: L.color(w === 'apple' || w === 'banana' ? 'amber' : 'blue'), style: 'stroke:var(--surface);stroke-width:2' }, g);
        var t = T(L, 14, 5, w, { size: 15, weight: 700 }, g);
        L.drag(g, function (x, y) { W[w] = [xs(x), ys(y)]; L.update(); });
        els[w] = { c: c, t: t };
      });
      function arrow(a, b, col) {
        L.svg('line', { x1: sx(a[0]), y1: sy(a[1]), x2: sx(b[0]), y2: sy(b[1]), stroke: L.color(col), 'stroke-width': 3, opacity: 0.8 }, arr);
        var ang = Math.atan2(sy(b[1]) - sy(a[1]), sx(b[0]) - sx(a[0])) * 180 / Math.PI;
        L.svg('path', { d: 'M0 0 L-12 -6 L-12 6 Z', fill: L.color(col), transform: 'translate(' + sx(b[0]) + ',' + sy(b[1]) + ') rotate(' + ang + ')' }, arr);
      }
      var cos = function (u, v) { return (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]) || 1); };
      L.on(function () {
        words.forEach(function (w) { var X = sx(W[w][0]), Y = sy(W[w][1]); H.at(els[w].c, { cx: X, cy: Y }); H.at(els[w].t, { x: X + 14, y: Y + 5 }); });
        var a = W[A.value], b = W[B.value], c = W[Cc.value], v = [a[0] - b[0] + c[0], a[1] - b[1] + c[1]];
        H.clr(arr);
        arrow(b, a, 'purple');
        arrow(c, v, 'red');
        var best = null, bd = 1e9;
        words.forEach(function (w) { if (w === A.value || w === B.value || w === Cc.value) return; var d = Math.hypot(W[w][0] - v[0], W[w][1] - v[1]); if (d < bd) { bd = d; best = w; } });
        H.at(res, { cx: sx(v[0]), cy: sy(v[1]) });
        oR.set(best, bd < 0.6 ? 'good' : 'warn'); oC.set(f(cos(v, W[best]), 3));
        L.say(A.value + ' − ' + B.value + ' + ' + Cc.value + ' ≈ <b>' + best + '</b>. The purple arrow (' + B.value + ' → ' + A.value + ') is a <b>direction</b> in the space; adding it to ' + Cc.value + ' (red) applies the same relationship.' + (bd > 0.6 ? ' No word sits exactly there — the nearest one is ' + f(bd, 2) + ' away.' : ''));
      });
    }
  };
})();

/* ---- part 3 (was labs-c.js) ---- */
/* AI track — hands-on live labs, part 3 of 3 (sequences, generative models, ensembles, regularization). */
(function () {
  'use strict';
  var LABS = window.LL_LABS, H = window.AI_LAB, T = H.T, f = H.f;

  /* small two-panel time plot helper: returns { draw(series) } */
  function timeAxes(L, y0, y1, lo, hi, label, steps) {
    var sx = H.map(0, steps, 60, 770), sy = H.map(lo, hi, y1, y0);
    L.svg('line', { x1: 60, x2: 770, y1: sy(0), y2: sy(0), style: H.line });
    L.svg('line', { x1: 60, x2: 60, y1: y0, y2: y1, style: H.grid });
    T(L, 60, y0 - 6, label, { size: 14, cls: 'lab-dim' });
    return { sx: sx, sy: sy };
  }
  var poly = function (ax, arr) { return arr.map(function (v, i) { return ax.sx(i).toFixed(1) + ',' + ax.sy(v).toFixed(1); }).join(' '); };

  /* ===== 14. RNN memory and vanishing / exploding gradients ===== */
  LABS['rnn'] = {
    title: 'How long does an RNN remember?',
    goal: 'A single input spike arrives at t = 1. Change the recurrent weight and watch the memory fade or blow up.',
    h: 360,
    build: function (L) {
      var TT = 30;
      var w = L.slider({ label: 'Recurrent weight w', min: 0, max: 1.6, step: 0.01, value: 0.7, fmt: function (v) { return v.toFixed(2); } });
      var act = L.select({ label: 'Activation', options: [['tanh', 'tanh'], ['linear', 'linear']], value: 'tanh' });
      var oH = L.out('h at t = 30'), oG = L.out('|∂h30 / ∂h1|');
      var a1 = timeAxes(L, 30, 160, -1.2, 1.2, 'hidden state hₜ = act(w·hₜ₋₁ + xₜ)', TT);
      var a2 = timeAxes(L, 210, 330, -8, 4, 'log₁₀ gradient reaching back from t = 30 to step t', TT);
      T(L, 770, 348, 't →', { size: 14, cls: 'lab-dim', anchor: 'end' });
      var spike = L.svg('line', { x1: a1.sx(1), x2: a1.sx(1), y1: a1.sy(0), y2: a1.sy(0.9), stroke: L.color('amber'), 'stroke-width': 5, 'stroke-linecap': 'round' });
      void spike;
      var hl = L.svg('polyline', { fill: 'none', stroke: L.color('blue'), 'stroke-width': 3 });
      var gl = L.svg('polyline', { fill: 'none', stroke: L.color('red'), 'stroke-width': 3 });
      var zero = L.svg('line', { x1: 60, x2: 770, stroke: L.color('green'), 'stroke-dasharray': '4 4', 'stroke-width': 1.5 });
      L.on(function () {
        var h = [0], d = [], lin = act.value === 'linear';
        for (var t = 1; t <= TT; t++) {
          var z = w.value * h[t - 1] + (t === 1 ? 0.9 : 0), v = lin ? z : Math.tanh(z);
          h.push(H.clamp(v, -1e6, 1e6)); d.push(lin ? w.value : w.value * (1 - v * v));
        }
        /* gradient from step 30 back to step t = product of local derivatives in between */
        var g = new Array(TT + 1).fill(0), p = 1;
        g[TT] = 0;
        for (var k = TT; k >= 1; k--) { g[k - 1] = Math.log10(Math.max(1e-12, Math.abs(p))); p *= d[k - 1]; }
        hl.setAttribute('points', poly(a1, h.map(function (v) { return H.clamp(v, -1.2, 1.2); })));
        gl.setAttribute('points', poly(a2, g.slice(0, TT).map(function (v) { return H.clamp(v, -8, 4); })));
        H.at(zero, { y1: a2.sy(0), y2: a2.sy(0) });
        var grad = Math.pow(10, g[1]);
        oH.set(Math.abs(h[TT]) > 1e5 ? '∞' : f(h[TT], 4)); oG.set(grad < 1e-4 ? '≈ 0' : grad > 1e3 ? grad.toExponential(1) : f(grad, 4), grad < 1e-3 || grad > 1e3 ? 'bad' : 'good');
        L.say(grad < 1e-3 ? '<b>Vanishing gradient:</b> the error signal from t = 30 is multiplied by ≈ ' + f(d[5], 2) + ' at every step back, so step 1 gets almost nothing — the network can’t learn long-range links.'
          : grad > 1e3 ? '<b>Exploding gradient:</b> each step back multiplies by more than 1, so the update for early steps blows up. Gradient clipping is the usual fix.'
            : 'Near the edge (w·σ′ ≈ 1) the signal survives 30 steps — but it’s a knife edge. LSTMs make this stable by design.');
      });
    }
  };

  /* ===== 15. LSTM: the cell-state conveyor belt ===== */
  LABS['lstm'] = {
    title: 'Keep a fact alive with the forget gate',
    goal: 'An important value is written at t = 3, then noise keeps arriving. Tune the forget and input gates.',
    h: 340,
    build: function (L) {
      var TT = 40;
      var fg = L.slider({ label: 'Forget gate f (keep)', min: 0, max: 1, step: 0.005, value: 0.9, fmt: function (v) { return v.toFixed(2); } });
      var ig = L.slider({ label: 'Input gate i on noise', min: 0, max: 1, step: 0.01, value: 0.5, fmt: function (v) { return v.toFixed(2); } });
      var noise = L.check({ label: 'Distracting inputs after t = 3', value: true });
      var oC = L.out('LSTM memory at t = 40'), oR = L.out('plain RNN at t = 40');
      var ax = timeAxes(L, 30, 300, -1.2, 1.2, 'stored value: LSTM cell cₜ = f·cₜ₋₁ + i·xₜ (blue) vs RNN (grey)', TT);
      T(L, 770, 326, 't →', { size: 14, cls: 'lab-dim', anchor: 'end' });
      var xs = [], r = L.rand(12);
      for (var t = 0; t <= TT; t++) xs.push(t === 3 ? 1 : (r() * 2 - 1) * 0.8);
      var bars = L.svg('g');
      var rl = L.svg('polyline', { fill: 'none', style: 'stroke:var(--muted);stroke-width:2.5', 'stroke-dasharray': '6 4' });
      var cl = L.svg('polyline', { fill: 'none', stroke: L.color('blue'), 'stroke-width': 3.5 });
      var target = L.svg('line', { x1: 60, x2: 770, stroke: L.color('green'), 'stroke-width': 1.5, 'stroke-dasharray': '3 5' });
      L.on(function () {
        var c = [0], h = [0];
        for (var t = 1; t <= TT; t++) {
          var x = t === 3 ? 1 : noise.value && t > 3 ? xs[t] : 0, i = t === 3 ? 1 : ig.value;
          c.push(fg.value * c[t - 1] + i * x);
          h.push(Math.tanh(0.8 * h[t - 1] + x));
        }
        H.clr(bars);
        for (t = 1; t <= TT; t++) {
          var xv = t === 3 ? 1 : noise.value && t > 3 ? xs[t] : 0;
          if (xv) L.svg('rect', { x: ax.sx(t) - 4, y: Math.min(ax.sy(0), ax.sy(xv * 0.5)), width: 8, height: Math.abs(ax.sy(xv * 0.5) - ax.sy(0)), rx: 2, fill: L.color(t === 3 ? 'amber' : 'purple'), opacity: t === 3 ? 1 : 0.35 }, bars);
        }
        H.at(target, { y1: ax.sy(1), y2: ax.sy(1) });
        cl.setAttribute('points', poly(ax, c.map(function (v) { return H.clamp(v, -1.2, 1.2); })));
        rl.setAttribute('points', poly(ax, h));
        var keep = c[TT], err = Math.abs(keep - 1), decay = Math.pow(fg.value, 37);
        oC.set(f(keep, 3), err < 0.3 ? 'good' : 'bad'); oR.set(f(h[TT], 3), 'bad');
        L.say(err < 0.3 ? 'The fact survives 37 steps: <b>f ≈ 1</b> keeps the cell state on its conveyor belt, and a low input gate ignores the noise. The plain RNN (grey) is overwritten by every new input.'
          : decay < 0.7 ? 'Forget gate f = ' + fg.value.toFixed(3) + ': after 37 more steps only f³⁷ = ' + f(decay, 3) + ' of the fact is left. Push f very close to 1.'
            : 'The memory is kept but polluted: a wide-open <b>input gate</b> lets the noise write into the cell. Close it.');
      });
    }
  };

  /* ===== 16. A 1-D GAN you can train ===== */
  LABS['gan'] = {
    title: 'Train a forger against a detective',
    goal: 'Press Train. The generator (red) shifts and stretches noise to match the real data (blue); the discriminator (amber) tries to tell them apart.',
    h: 340,
    build: function (L) {
      var sx = H.map(-3, 9, 40, 760), sy = H.map(0, 0.8, 290, 30);
      var lr = L.slider({ label: 'Learning rate', min: 0.005, max: 0.2, step: 0.005, value: 0.05, fmt: function (v) { return v.toFixed(3); } });
      var ds = L.slider({ label: 'D steps per G step', min: 1, max: 5, step: 1, value: 2 });
      var oM = L.out('fake mean / real 4.00'), oS = L.out('fake sd / real 0.70'), oD = L.out('D(real) / D(fake)'), oN = L.out('training steps');
      var MU = 4, SD = 0.7, r = L.rand(8), G, D, steps, running = false, dr = 0.5, dfk = 0.5;
      for (var t = -2; t <= 8; t += 2) T(L, sx(t), 316, t, { anchor: 'middle', size: 14, cls: 'lab-dim' });
      L.svg('line', { x1: 40, x2: 760, y1: 290, y2: 290, style: H.line });
      var half = L.svg('line', { x1: 40, x2: 760, y1: sy(0.5), y2: sy(0.5), style: H.grid, 'stroke-dasharray': '4 4' });
      void half;
      T(L, 48, sy(0.5) - 8, 'D = 0.5', { size: 14, cls: 'lab-dim' });
      var realP = L.svg('path', { fill: L.color('blue'), 'fill-opacity': 0.25, stroke: L.color('blue'), 'stroke-width': 2.5 });
      var fakeP = L.svg('path', { fill: L.color('red'), 'fill-opacity': 0.25, stroke: L.color('red'), 'stroke-width': 2.5 });
      var dP = L.svg('path', { fill: 'none', stroke: L.color('amber'), 'stroke-width': 3.5 });
      var lg = L.svg('g');
      [['real data', 'blue'], ['generator', 'red'], ['discriminator D(x)', 'amber']].forEach(function (l, i) {
        L.svg('rect', { x: 60 + i * 170, y: 12, width: 14, height: 14, rx: 3, fill: L.color(l[1]) }, lg); T(L, 80 + i * 170, 25, l[0], { size: 14 }, lg);
      });
      var u = function (x) { return (x - 3) / 3; };
      var Dx = function (x) { var q = u(x); return H.sig(D.a * q * q + D.b * q + D.c); };
      function reset() { G = { a: 0.4, b: -1 }; D = { a: 0, b: 0, c: 0 }; steps = 0; L.update(); }
      function trainStep() {
        var B = 48, k, i, gx, q, p, s;
        for (k = 0; k < ds.value; k++) {
          var ga = 0, gb = 0, gc = 0;
          for (i = 0; i < B; i++) {
            gx = MU + SD * H.gauss(r); q = u(gx); p = Dx(gx); s = 1 - p; ga += s * q * q; gb += s * q; gc += s;
            gx = G.a * H.gauss(r) + G.b; q = u(gx); p = Dx(gx); s = -p; ga += s * q * q; gb += s * q; gc += s;
          }
          D.a += lr.value * ga / B * 10; D.b += lr.value * gb / B * 10; D.c += lr.value * gc / B * 10;
        }
        var gA = 0, gB = 0;
        for (i = 0; i < B; i++) {
          var z = H.gauss(r); gx = G.a * z + G.b; q = u(gx); p = Dx(gx);
          var dx = (1 - p) * (2 * D.a * q + D.b) / 3;
          gA += dx * z; gB += dx;
        }
        G.a += lr.value * gA / B * 3; G.b += lr.value * gB / B * 3;
        G.a = H.clamp(G.a, -4, 4); G.b = H.clamp(G.b, -3, 9);
        steps++;
      }
      var runB = L.button('Train', function () { running = !running; runB.innerHTML = running ? 'Pause' : 'Train'; }, { primary: true });
      L.button('Reset', function () { running = false; runB.innerHTML = 'Train'; reset(); });
      L.loop(function () { if (!running) return; for (var i = 0; i < 3; i++) trainStep(); L.update(); });
      var dens = function (m, s) { return function (x) { return Math.exp(-0.5 * (x - m) * (x - m) / (s * s)) / (s * Math.sqrt(2 * Math.PI)); }; };
      function area(fn) {
        var d = 'M' + sx(-3) + ' ' + sy(0);
        for (var x = -3; x <= 9.001; x += 0.06) d += ' L' + sx(x).toFixed(1) + ' ' + sy(Math.min(0.8, fn(x))).toFixed(1);
        return d + ' L' + sx(9) + ' ' + sy(0) + ' Z';
      }
      L.on(function () {
        var gs = Math.max(0.05, Math.abs(G.a));
        realP.setAttribute('d', area(dens(MU, SD)));
        fakeP.setAttribute('d', area(dens(G.b, gs)));
        var d = '';
        for (var x = -3; x <= 9.001; x += 0.06) d += (d ? ' L' : 'M') + sx(x).toFixed(1) + ' ' + sy(Dx(x) * 0.8).toFixed(1);
        dP.setAttribute('d', d);
        var mr = 0, mf = 0;
        for (var i = 0; i < 200; i++) { var z = -2.5 + i * 0.025; mr += Dx(MU + SD * z) * dens(0, 1)(z) * 0.025; mf += Dx(G.b + gs * z) * dens(0, 1)(z) * 0.025; }
        oM.set(f(G.b, 2), Math.abs(G.b - MU) < 0.3 ? 'good' : ''); oS.set(f(gs, 2), Math.abs(gs - SD) < 0.2 ? 'good' : '');
        oD.set(f(mr, 2) + ' / ' + f(mf, 2)); oN.set(steps);
        if (!steps) L.say('The generator turns random noise z into x = a·z + b. Right now its fakes sit far from the real data, so D can easily tell them apart.');
        else if (Math.abs(G.b - MU) < 0.3 && Math.abs(gs - SD) < 0.25 && Math.abs(mr - mf) < 0.08) L.say('<b>Equilibrium:</b> the fakes match the real distribution and D outputs ≈ 0.5 for both — it can no longer tell real from fake.');
        else if (steps > 150 && gs < 0.2) L.say('<b>Mode collapse:</b> the generator squeezed every fake onto almost one value that currently fools D. D will punish that spot and the fakes spread out again — GAN training often oscillates like this.');
        else if (lr.value > 0.12 && steps > 200) L.say('With a high learning rate the two players can <b>overshoot</b> and circle each other instead of settling — a classic GAN instability.');
        else L.say('D (amber) is high where it believes data is real. The generator follows D’s slope, sliding its fakes towards where D says “real”.');
      });
      reset();
    }
  };

  /* ===== 17. Gradient boosting: add trees to the residuals ===== */
  LABS['gradient-boosting'] = {
    title: 'Add trees one by one to the residuals',
    goal: 'Increase the number of trees and the learning rate. Watch test error: it drops, then can creep back up.',
    h: 340,
    build: function (L) {
      var sx = H.map(0, 10, 50, 560), sy = H.map(-3.6, 4.4, 300, 20);
      var r = L.rand(31), tr = [], te = [];
      var truth = function (x) { return 2 * Math.sin(x * 0.9) + 0.25 * x - 1; };
      for (var i = 0; i < 40; i++) { var x = r() * 10; tr.push([x, truth(x) + H.gauss(r) * 0.55]); }
      for (i = 0; i < 80; i++) { x = r() * 10; te.push([x, truth(x) + H.gauss(r) * 0.55]); }
      var nT = L.slider({ label: 'Number of trees', min: 0, max: 200, step: 1, value: 5 });
      var eta = L.slider({ label: 'Learning rate η', min: 0.05, max: 1, step: 0.05, value: 0.3, fmt: function (v) { return v.toFixed(2); } });
      var depth = L.select({ label: 'Tree size', options: [[1, 'stump (1 split)'], [2, 'depth 2']], value: 1 });
      var oTr = L.out('train MSE'), oTe = L.out('test MSE');
      L.svg('line', { x1: 50, x2: 560, y1: sy(0), y2: sy(0), style: H.grid });
      tr.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 6, fill: L.color('blue'), style: 'stroke:var(--surface);stroke-width:1.5' }); });
      var predL = L.svg('path', { fill: 'none', stroke: L.color('red'), 'stroke-width': 3 });
      var lastL = L.svg('path', { fill: 'none', stroke: L.color('amber'), 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
      T(L, 50, 330, 'red: ensemble  ·  amber dashed: the newest tree', { size: 14, cls: 'lab-dim' });
      var cx = H.map(0, 200, 600, 780), cy = H.map(0, 3, 300, 40);
      T(L, 600, 30, 'MSE vs trees', { size: 14, cls: 'lab-dim' });
      L.svg('line', { x1: 600, x2: 780, y1: 300, y2: 300, style: H.line });
      var cTr = L.svg('polyline', { fill: 'none', stroke: L.color('blue'), 'stroke-width': 2.5 }), cTe = L.svg('polyline', { fill: 'none', stroke: L.color('red'), 'stroke-width': 2.5 });
      var mk = L.svg('line', { y1: 40, y2: 300, stroke: L.color('amber'), 'stroke-width': 2, 'stroke-dasharray': '4 4' });
      T(L, 600, 320, '0', { size: 14, cls: 'lab-dim', anchor: 'middle' }); T(L, 780, 320, '200', { size: 14, cls: 'lab-dim', anchor: 'middle' });
      function fitTree(res, d, idx) {
        var best = null;
        var xsorted = idx.slice().sort(function (a, b) { return tr[a][0] - tr[b][0]; });
        for (var k = 1; k < xsorted.length; k++) {
          var th = (tr[xsorted[k - 1]][0] + tr[xsorted[k]][0]) / 2, L1 = xsorted.slice(0, k), R1 = xsorted.slice(k);
          var ml = L1.reduce(function (s, j) { return s + res[j]; }, 0) / L1.length, mr = R1.reduce(function (s, j) { return s + res[j]; }, 0) / R1.length;
          var e = 0; L1.forEach(function (j) { e += (res[j] - ml) * (res[j] - ml); }); R1.forEach(function (j) { e += (res[j] - mr) * (res[j] - mr); });
          if (!best || e < best.e) best = { e: e, th: th, l: L1, r: R1, ml: ml, mr: mr };
        }
        if (!best) { var m = idx.reduce(function (s, j) { return s + res[j]; }, 0) / Math.max(1, idx.length); return function () { return m; }; }
        if (d > 1 && best.l.length > 2 && best.r.length > 2) {
          var fl = fitTree(res, d - 1, best.l), fr = fitTree(res, d - 1, best.r), th0 = best.th;
          return function (x) { return x < th0 ? fl(x) : fr(x); };
        }
        var th1 = best.th, a = best.ml, b = best.mr;
        return function (x) { return x < th1 ? a : b; };
      }
      var cacheKey = '', trees = [], base = 0, curves = null;
      function build() {
        var key = eta.value + '|' + depth.value;
        if (key === cacheKey) return;
        cacheKey = key; trees = [];
        base = tr.reduce(function (s, p) { return s + p[1]; }, 0) / tr.length;
        var pred = tr.map(function () { return base; }), pte = te.map(function () { return base; }), idx = tr.map(function (_, j) { return j; });
        curves = { tr: [], te: [] };
        var mse = function (P, D) { return P.reduce(function (s, v, j) { return s + (D[j][1] - v) * (D[j][1] - v); }, 0) / D.length; };
        curves.tr.push(mse(pred, tr)); curves.te.push(mse(pte, te));
        for (var t = 0; t < 200; t++) {
          var res = tr.map(function (p, j) { return p[1] - pred[j]; });
          var h = fitTree(res, +depth.value, idx);
          trees.push(h);
          pred = pred.map(function (v, j) { return v + eta.value * h(tr[j][0]); });
          pte = pte.map(function (v, j) { return v + eta.value * h(te[j][0]); });
          curves.tr.push(mse(pred, tr)); curves.te.push(mse(pte, te));
        }
      }
      L.on(function () {
        build();
        var n = nT.value, P = function (x) { var s = base; for (var t = 0; t < n; t++) s += eta.value * trees[t](x); return s; };
        var d = '', d2 = '';
        for (var x = 0; x <= 10.001; x += 0.025) {
          d += (d ? ' L' : 'M') + sx(x).toFixed(1) + ' ' + sy(H.clamp(P(x), -3.6, 4.4)).toFixed(1);
          if (n) d2 += (d2 ? ' L' : 'M') + sx(x).toFixed(1) + ' ' + sy(H.clamp(eta.value * trees[n - 1](x), -3.6, 4.4)).toFixed(1);
        }
        predL.setAttribute('d', d); lastL.setAttribute('d', d2);
        cTr.setAttribute('points', curves.tr.map(function (v, i) { return cx(i).toFixed(1) + ',' + cy(Math.min(3, v)).toFixed(1); }).join(' '));
        cTe.setAttribute('points', curves.te.map(function (v, i) { return cx(i).toFixed(1) + ',' + cy(Math.min(3, v)).toFixed(1); }).join(' '));
        H.at(mk, { x1: cx(n), x2: cx(n) });
        var bestN = 0; curves.te.forEach(function (v, i) { if (v < curves.te[bestN]) bestN = i; });
        var te0 = curves.te[n];
        oTr.set(f(curves.tr[n], 3)); oTe.set(f(te0, 3), n > bestN && te0 > curves.te[bestN] * 1.1 ? 'bad' : n === bestN ? 'good' : '');
        L.say(n === 0 ? 'With no trees the model just predicts the mean. Each new tree is fitted to the <b>residuals</b> — what the ensemble still gets wrong.'
          : n > bestN + 15 && te0 > curves.te[bestN] * 1.1 ? 'Test error was lowest at <b>' + bestN + ' trees</b>; now later trees are fitting noise. Early stopping (or a smaller η) fixes this.'
            : 'Tree ' + n + ' (amber) corrects the leftover error, scaled by η = ' + eta.value.toFixed(2) + '. Smaller η needs more trees but usually generalises better.');
      });
    }
  };

  /* ===== 18. Regularization: polynomial degree vs L2 penalty ===== */
  LABS['regularization'] = {
    title: 'Overfit a curve, then rein it in with L2',
    goal: 'Raise the polynomial degree until the curve wiggles through every point, then increase λ.',
    h: 340,
    build: function (L) {
      var sx = H.map(-1, 1, 50, 520), sy = H.map(-2, 2, 300, 20);
      var r = L.rand(19), tr = [], te = [];
      var truth = function (x) { return Math.sin(Math.PI * x) * 0.9 + 0.2 * x; };
      for (var i = 0; i < 12; i++) { var x = -0.95 + i * 1.9 / 11 + (r() - 0.5) * 0.08; tr.push([x, truth(x) + H.gauss(r) * 0.25]); }
      for (i = 0; i < 60; i++) { x = r() * 2 - 1; te.push([x, truth(x) + H.gauss(r) * 0.25]); }
      var deg = L.slider({ label: 'Polynomial degree', min: 1, max: 11, step: 1, value: 3 });
      var lam = L.slider({ label: 'L2 penalty λ', min: -8, max: 1, step: 0.25, value: -8, fmt: function (v) { return v <= -8 ? '0' : '10^' + v.toFixed(2).replace(/\.?0+$/, ''); } });
      var oTr = L.out('train MSE'), oTe = L.out('test MSE'), oW = L.out('‖w‖ (size of weights)');
      L.svg('line', { x1: 50, x2: 520, y1: sy(0), y2: sy(0), style: H.grid });
      te.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 4, fill: 'none', stroke: L.color('muted'), 'stroke-width': 1.5, opacity: 0.6 }); });
      tr.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 7, fill: L.color('blue'), style: 'stroke:var(--surface);stroke-width:2' }); });
      var curve = L.svg('path', { fill: 'none', stroke: L.color('red'), 'stroke-width': 3 });
      T(L, 50, 330, 'filled: training points · hollow: unseen test points', { size: 14, cls: 'lab-dim' });
      T(L, 560, 30, 'weight sizes |wⱼ| (log)', { size: 14, cls: 'lab-dim' });
      var barG = L.svg('g');
      function solve(A, b) {
        var n = b.length, M = A.map(function (row, i) { return row.concat([b[i]]); });
        for (var c = 0; c < n; c++) {
          var p = c; for (var r2 = c + 1; r2 < n; r2++) if (Math.abs(M[r2][c]) > Math.abs(M[p][c])) p = r2;
          var tmp = M[c]; M[c] = M[p]; M[p] = tmp;
          if (Math.abs(M[c][c]) < 1e-14) M[c][c] = 1e-14;
          for (r2 = c + 1; r2 < n; r2++) { var k = M[r2][c] / M[c][c]; for (var j = c; j <= n; j++) M[r2][j] -= k * M[c][j]; }
        }
        var w = new Array(n).fill(0);
        for (var i2 = n - 1; i2 >= 0; i2--) { var s = M[i2][n]; for (var j2 = i2 + 1; j2 < n; j2++) s -= M[i2][j2] * w[j2]; w[i2] = s / M[i2][i2]; }
        return w;
      }
      L.on(function () {
        var D = deg.value, l = lam.value <= -8 ? 0 : Math.pow(10, lam.value), n = D + 1;
        var A = [], b = [];
        for (var i = 0; i < n; i++) { A.push(new Array(n).fill(0)); b.push(0); }
        tr.forEach(function (p) {
          var ph = []; for (var j = 0; j < n; j++) ph.push(Math.pow(p[0], j));
          for (var a = 0; a < n; a++) { b[a] += ph[a] * p[1]; for (var c = 0; c < n; c++) A[a][c] += ph[a] * ph[c]; }
        });
        for (i = 1; i < n; i++) A[i][i] += l * tr.length;
        A[0][0] += 1e-10;
        var w = solve(A, b), P = function (x) { var s = 0; for (var j = n - 1; j >= 0; j--) s = s * x + w[j]; return s; };
        var d = '';
        for (var x = -1; x <= 1.0001; x += 0.005) d += (d ? ' L' : 'M') + sx(x).toFixed(1) + ' ' + sy(H.clamp(P(x), -2.2, 2.2)).toFixed(1);
        curve.setAttribute('d', d);
        var mse = function (S) { return S.reduce(function (s, p) { var e = p[1] - P(p[0]); return s + e * e; }, 0) / S.length; };
        var mtr = mse(tr), mte = mse(te), norm = Math.sqrt(w.slice(1).reduce(function (s, v) { return s + v * v; }, 0));
        H.clr(barG);
        var bw = Math.min(18, 200 / D - 3);
        for (var j = 1; j <= D; j++) {
          var hgt = H.clamp((Math.log10(Math.abs(w[j]) + 1e-3) + 3) / 7 * 250, 2, 250);
          L.svg('rect', { x: 565 + (j - 1) * (bw + 3), y: 300 - hgt, width: bw, height: hgt, rx: 3, fill: L.color(Math.abs(w[j]) > 50 ? 'red' : 'purple') }, barG);
        }
        L.svg('line', { x1: 560, x2: 780, y1: 300, y2: 300, style: H.line }, barG);
        T(L, 565, 320, 'w₁ … w' + D, { size: 14, cls: 'lab-dim' }, barG);
        oTr.set(f(mtr, 3)); oTe.set(f(mte, 3), mte > 0.2 ? 'bad' : 'good'); oW.set(norm > 999 ? norm.toExponential(1) : f(norm, 1), norm > 50 ? 'warn' : '');
        L.say(D >= 8 && l < 1e-5 ? '<b>Overfitting:</b> degree ' + D + ' threads every training point (train MSE ' + f(mtr, 3) + ') using huge, cancelling weights — and misses the test points. Raise λ.'
          : l > 0.05 ? 'λ is so large that the weights are squashed towards zero: the curve <b>underfits</b>.'
            : D >= 8 ? '<b>L2 at work:</b> λ·Σw² makes big weights expensive, so the same degree-' + D + ' model stays smooth. Test MSE ' + f(mte, 3) + '.'
              : D <= 2 ? 'Too simple: a degree-' + D + ' curve can’t bend like the data (underfitting).' : 'A sensible fit. Try degree 11 with λ = 0.');
      });
    }
  };

  /* ===== 19. Diffusion: the forward noising process ===== */
  LABS['diffusion'] = {
    title: 'Noise a shape away — and bring it back',
    goal: 'Drag the timestep t. Compare the linear and cosine noise schedules, then press Generate to run the reverse process.',
    h: 340,
    build: function (L) {
      var TT = 1000, NP = 220, r = L.rand(23), x0 = [], eps = [];
      for (var i = 0; i < NP; i++) {
        var th = i / NP * Math.PI * 2;
        var hx = 16 * Math.pow(Math.sin(th), 3), hy = 13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th);
        x0.push([hx / 9, hy / 9 + 0.3]);
        eps.push([H.gauss(r), H.gauss(r)]);
      }
      var sx = H.map(-3.2, 3.2, 20, 400), sy = H.map(-3.2, 3.2, 325, 15);
      var t = L.slider({ label: 'Timestep t', min: 0, max: TT, step: 10, value: 0 });
      var sched = L.select({ label: 'Noise schedule', options: [['linear', 'Linear'], ['cosine', 'Cosine']], value: 'linear' });
      var err = L.slider({ label: 'Noise-predictor error', min: 0, max: 1, step: 0.05, value: 0, fmt: function (v) { return Math.round(v * 100) + '%'; } });
      var oA = L.out('ᾱₜ (signal kept)'), oS = L.out('signal : noise');
      L.svg('rect', { x: 20, y: 15, width: 380, height: 310, rx: 10, style: 'fill:none;stroke:var(--line)' });
      var dots = []; for (i = 0; i < NP; i++) dots.push(L.svg('circle', { r: 4.5, fill: L.color('red'), opacity: 0.85 }));
      var px = H.map(0, TT, 450, 770), py = H.map(0, 1, 300, 40);
      T(L, 450, 30, 'ᾱₜ = share of the original left', { size: 14, cls: 'lab-dim' });
      L.svg('line', { x1: 450, x2: 770, y1: 300, y2: 300, style: H.line }); L.svg('line', { x1: 450, x2: 450, y1: 40, y2: 300, style: H.line });
      T(L, 450, 322, '0', { size: 14, cls: 'lab-dim', anchor: 'middle' }); T(L, 770, 322, 't = 1000', { size: 14, cls: 'lab-dim', anchor: 'end' });
      var cLin = L.svg('polyline', { fill: 'none', stroke: L.color('blue'), 'stroke-width': 2.5 }), cCos = L.svg('polyline', { fill: 'none', stroke: L.color('purple'), 'stroke-width': 2.5 });
      var mark = L.svg('circle', { r: 9, fill: L.color('red'), style: 'stroke:var(--surface);stroke-width:2.5' });
      var lbl = L.svg('g');
      T(L, 762, 70, 'cosine', { size: 14, fill: L.color('purple'), anchor: 'end' }, lbl);
      T(L, 462, 250, 'linear', { size: 14, fill: L.color('blue') }, lbl);
      var abLin = [], abCos = [], prod = 1, s0 = 0.008, c0 = Math.pow(Math.cos(s0 / (1 + s0) * Math.PI / 2), 2);
      for (var k = 0; k <= TT; k++) {
        if (k) prod *= 1 - (1e-4 + (0.02 - 1e-4) * (k - 1) / (TT - 1));
        abLin.push(prod);
        abCos.push(Math.pow(Math.cos((k / TT + s0) / (1 + s0) * Math.PI / 2), 2) / c0);
      }
      cLin.setAttribute('points', abLin.filter(function (_, k) { return k % 10 === 0; }).map(function (v, k) { return px(k * 10).toFixed(1) + ',' + py(v).toFixed(1); }).join(' '));
      cCos.setAttribute('points', abCos.filter(function (_, k) { return k % 10 === 0; }).map(function (v, k) { return px(k * 10).toFixed(1) + ',' + py(v).toFixed(1); }).join(' '));
      var genFrom = null, running = false;
      L.button('Generate (reverse)', function () { t.set(TT); genFrom = TT; running = true; L.update(); }, { primary: true });
      L.button('Fresh noise', function () { eps = eps.map(function () { return [H.gauss(r), H.gauss(r)]; }); L.update(); });
      L.loop(function (dt) { if (!running) return; var v = Math.max(0, t.value - Math.round(dt * 420 / 10) * 10 - 10); t.set(v); if (v === 0) running = false; L.update(); });
      t.input.addEventListener('input', function () { running = false; genFrom = null; });
      L.on(function () {
        var ab = (sched.value === 'cosine' ? abCos : abLin)[t.value], a = Math.sqrt(ab), b = Math.sqrt(1 - ab);
        /* while generating, the "clean" target is what an imperfect noise predictor reconstructs */
        var e = genFrom !== null ? err.value : 0;
        for (var i = 0; i < NP; i++) {
          var xi = x0[i], ei = eps[i];
          var tx = xi[0] + e * eps[(i * 7) % NP][1] * 0.6, ty = xi[1] + e * eps[(i * 13) % NP][0] * 0.6;
          var X = a * tx + b * ei[0], Y = a * ty + b * ei[1];
          H.at(dots[i], { cx: sx(H.clamp(X, -3.2, 3.2)), cy: sy(H.clamp(Y, -3.2, 3.2)) });
        }
        H.at(mark, { cx: px(t.value), cy: py(ab) });
        oA.set(f(ab, 3)); oS.set(Math.round(ab * 100) + ' : ' + Math.round((1 - ab) * 100));
        var lin = abLin[t.value], cos = abCos[t.value];
        L.say(t.value === 0 ? (genFrom !== null ? (err.value > 0.3 ? 'Generated — but a <b>sloppy noise predictor</b> gives a blurry, smeared shape. Training makes ε̂ accurate.' : '<b>Generated:</b> walking t from 1000 to 0 and removing the predicted noise each step recovers a clean shape.') : 'xₜ = √ᾱₜ · x₀ + √(1 − ᾱₜ) · ε. At t = 0 it is the clean data.')
          : ab < 0.02 ? 'At t = ' + t.value + ' almost nothing of the shape is left (ᾱ = ' + f(ab, 3) + '): pure Gaussian noise — the starting point for generation.'
            : 'At t = ' + t.value + ' the linear schedule keeps ' + Math.round(lin * 100) + '% of the signal, the cosine one ' + Math.round(cos * 100) + '%. Cosine destroys information more <b>evenly</b>, so fewer steps are wasted on pure noise.');
      });
    }
  };
})();
