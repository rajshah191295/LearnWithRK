/* MLOps track — hands-on live labs. Engine: LL.renderLab in assets/js/player.js.
 * Each lab computes its numbers from the controls with a simple, stated model. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---- tiny local drawing kit ---- */
  function kit(L) {
    var K = {};
    K.T = function (x, y, s, o) {
      o = o || {};
      var st = 'font-size:' + (o.fs || 15) + 'px;' + (o.c ? 'fill:' + o.c + ';' : '') + (o.w ? 'font-weight:' + o.w + ';' : '') + (o.mono ? 'font-family:var(--mono);' : '');
      var e = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'start', 'dominant-baseline': o.b || 'auto', style: st }, o.p || K.p);
      e.textContent = s; return e;
    };
    K.R = function (x, y, w, h, o) {
      o = o || {};
      return L.svg('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx == null ? 8 : o.rx,
        style: 'fill:' + (o.f || 'var(--surface)') + ';stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw == null ? 1.5 : o.sw) + ';' + (o.fo != null ? 'fill-opacity:' + o.fo + ';' : '') }, o.p || K.p);
    };
    K.Ln = function (x1, y1, x2, y2, o) {
      o = o || {};
      return L.svg('line', { x1: x1, y1: y1, x2: x2, y2: y2, style: 'stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw || 2) + ';' + (o.d ? 'stroke-dasharray:' + o.d + ';' : '') + (o.op != null ? 'opacity:' + o.op : '') }, o.p || K.p);
    };
    K.C = function (cx, cy, r, o) {
      o = o || {};
      return L.svg('circle', { cx: cx, cy: cy, r: r, style: 'fill:' + (o.f || L.color('blue')) + ';stroke:' + (o.s || 'var(--surface)') + ';stroke-width:' + (o.sw == null ? 2 : o.sw) }, o.p || K.p);
    };
    K.P = function (d, o) {
      o = o || {};
      return L.svg('path', { d: d, style: 'fill:' + (o.f || 'none') + ';stroke:' + (o.s || L.color('blue')) + ';stroke-width:' + (o.sw || 2.5) + ';stroke-linejoin:round;' + (o.d ? 'stroke-dasharray:' + o.d + ';' : '') + (o.fo != null ? 'fill-opacity:' + o.fo : '') }, o.p || K.p);
    };
    K.G = function (p) { return L.svg('g', {}, p); };
    return K;
  }
  var red = '#D3261F', blue = '#3B7DD8', amber = '#E8962E', purple = '#9B5FC0', teal = '#0FA38F', green = '#2E9E4F';
  var MUTED = 'var(--muted)';
  /* a text field in the control panel (redraws on every keystroke) */
  function textIn(L, label, value) {
    var w = document.createElement('label'); w.className = 'lab-f';
    w.innerHTML = '<span class="lab-l"><span>' + label + '</span></span><input class="lb-in" spellcheck="false" autocomplete="off">';
    L.panel.appendChild(w);
    var i = w.querySelector('input'); i.value = value; i.setAttribute('aria-label', label);
    i.addEventListener('input', L.update);
    return i;
  }
  var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var sm = function (t) { return '<span class="lb-sm">' + t + '</span>'; };
  /* standard normal sample (Box–Muller) from a seeded uniform */
  var gauss = function (rnd) { var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  /* ======================= Drift monitoring (PSI) ======================= */
  LABS['drift-monitoring'] = {
    title: 'Shift the live data and watch the drift score',
    goal: 'Move the live feature\'s mean and spread away from training. PSI over 0.25 usually means retrain.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var mu = L.slider({ label: 'Live mean shift', min: -2, max: 2, step: 0.1, value: 0.4, fmt: function (v) { return (v > 0 ? '+' : '') + v.toFixed(1) + ' σ'; } });
      var sd = L.slider({ label: 'Live spread', min: 0.5, max: 2, step: 0.05, value: 1, fmt: function (v) { return '×' + v.toFixed(2); } });
      var oP = L.out('PSI'), oS = L.out('Status'), oA = L.out('Est. accuracy'), oK = L.out('Biggest bin change');
      var rT = L.rand(1), train = []; for (var i = 0; i < 4000; i++) train.push(gauss(rT));
      var EDGES = [-Infinity, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, Infinity];
      var share = function (xs) { var c = EDGES.slice(1).map(function () { return 0; }); xs.forEach(function (x) { for (var b = 0; b < c.length; b++) if (x < EDGES[b + 1]) { c[b]++; break; } }); return c.map(function (v) { return Math.max(v / xs.length, 1e-4); }); };
      var exp = share(train);
      L.on(function () {
        g.innerHTML = '';
        var rL = L.rand(2), live = []; for (var i = 0; i < 4000; i++) live.push(mu.value + sd.value * gauss(rL));
        var act = share(live), psi = 0, big = 0, bigB = 0;
        act.forEach(function (a, b) { var t = (a - exp[b]) * Math.log(a / exp[b]); psi += t; if (Math.abs(a - exp[b]) > big) { big = Math.abs(a - exp[b]); bigB = b; } });
        var x0 = 60, bw = 66, y0 = 250, sc = 560;
        act.forEach(function (a, b) {
          var x = x0 + b * bw;
          K.R(x + 4, y0 - exp[b] * sc, 26, exp[b] * sc, { f: blue, fo: 0.75, s: 'none', rx: 3 });
          K.R(x + 32, y0 - a * sc, 26, a * sc, { f: amber, fo: 0.85, s: b === bigB ? red : 'none', sw: 2, rx: 3 });
          if (b < 9) K.T(x + bw - 2, y0 + 20, String(EDGES[b + 1]).replace('-', '−'), { a: 'middle', fs: 14, c: MUTED });
        });
        K.Ln(x0, y0, x0 + 10 * bw, y0, { s: MUTED, sw: 1.5 });
        K.R(x0, 22, 14, 14, { f: blue, s: 'none', rx: 3 }); K.T(x0 + 20, 34, 'training data', { fs: 14 });
        K.R(x0 + 150, 22, 14, 14, { f: amber, s: 'none', rx: 3 }); K.T(x0 + 170, 34, 'live data (last 24 h)', { fs: 14 });
        /* PSI gauge */
        var gx = 500, gw = 260, f = Math.min(1, psi / 0.5);
        K.R(gx, 22, gw, 16, { f: 'var(--surface-2)', s: 'none', rx: 8 });
        K.R(gx, 22, gw * 0.2, 16, { f: green, fo: 0.35, s: 'none', rx: 8 }); K.R(gx + gw * 0.2, 22, gw * 0.3, 16, { f: amber, fo: 0.35, s: 'none', rx: 0 }); K.R(gx + gw * 0.5, 22, gw * 0.5, 16, { f: red, fo: 0.35, s: 'none', rx: 8 });
        K.C(gx + gw * f, 30, 10, { f: psi > 0.25 ? red : psi > 0.1 ? amber : green });
        K.T(gx, 60, '0', { fs: 14, c: MUTED }); K.T(gx + gw * 0.2, 60, '0.1', { a: 'middle', fs: 14, c: MUTED }); K.T(gx + gw * 0.5, 60, '0.25', { a: 'middle', fs: 14, c: MUTED }); K.T(gx + gw, 60, '0.5+', { a: 'end', fs: 14, c: MUTED });
        K.T(400, 300, 'PSI = Σ (live% − train%) · ln(live% / train%) over the bins', { a: 'middle', fs: 14, c: MUTED });
        var acc = 0.92 - 0.11 * Math.min(1, Math.abs(mu.value) / 1.5) - 0.06 * Math.abs(Math.log(sd.value));
        oP.set(psi.toFixed(3), psi > 0.25 ? 'bad' : psi > 0.1 ? 'warn' : 'good');
        oS.set(psi > 0.25 ? 'retrain' : psi > 0.1 ? 'watch' : 'stable', psi > 0.25 ? 'bad' : psi > 0.1 ? 'warn' : 'good');
        oA.set((acc * 100).toFixed(1) + '%'); oK.set((big * 100).toFixed(1) + ' pts');
        L.say(psi > 0.25 ? 'Major drift (PSI ' + psi.toFixed(2) + '): the model now sees inputs unlike its training data. <b>Alert and retrain</b> on recent data.'
          : psi > 0.1 ? 'Moderate drift — worth a closer look, but no action yet.'
            : 'Live data looks like training data. The model\'s accuracy should still hold.');
      });
    }
  };

  /* ======================= Canary rollout ======================= */
  LABS['canary-deployment'] = {
    title: 'How big should the canary be?',
    goal: 'Set the share of traffic the new model gets and how much worse it really is. Watch time-to-detect vs users hurt.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var pct = L.slider({ label: 'Canary share of traffic', min: 1, max: 50, value: 5, fmt: function (v) { return v + '%'; } });
      var bad = L.slider({ label: 'New model error rate (true)', min: 1.2, max: 6, step: 0.1, value: 2, fmt: function (v) { return v.toFixed(1) + '%'; } });
      var rate = L.slider({ label: 'Requests per minute', min: 100, max: 20000, step: 100, value: 2000 });
      var oT = L.out('Time to detect'), oU = L.out('Bad answers served'), oN = L.out('Canary samples'), oR = L.out('Blast if 100%');
      var p0 = 0.01, Z = 3;   /* baseline 1% errors; alert at z ≥ 3 */
      var need = function (p1) { return Z * Z * (p0 * (1 - p0) + p1 * (1 - p1)) / Math.pow(p1 - p0, 2); };
      L.on(function () {
        g.innerHTML = '';
        var p1 = bad.value / 100, n = need(p1), mins = n / (rate.value * pct.value / 100), harmed = n * (p1 - p0);
        var x0 = 70, x1 = 760, y0 = 270, y1 = 40, MX = 50;
        var X = function (c) { return x0 + (c - 1) / (MX - 1) * (x1 - x0); };
        var maxT = Math.log10(Math.max(2, n / (rate.value * 0.01))), Yt = function (m) { return y0 - Math.log10(Math.max(m, 0.1) / 0.1) / (maxT + 1) * (y0 - y1); };
        var d = ''; for (var c = 1; c <= MX; c++) { var mm = n / (rate.value * c / 100); d += (d ? ' L ' : 'M ') + X(c).toFixed(1) + ' ' + Yt(mm).toFixed(1); }
        K.Ln(x0, y0, x1, y0, { s: MUTED, sw: 1.5 });
        [0.1, 1, 10, 100, 1000].forEach(function (m) { var yy = Yt(m); if (yy < y1 - 5) return; K.Ln(x0, yy, x1, yy, { s: 'var(--line)', sw: 1 }); K.T(x0 - 8, yy + 5, m >= 60 ? (m / 60).toFixed(0) + ' h' : m + 'm', { a: 'end', fs: 14, c: MUTED }); });
        [1, 10, 20, 30, 40, 50].forEach(function (c) { K.T(X(c), y0 + 20, c + '%', { a: 'middle', fs: 14, c: MUTED }); });
        K.T(x1, y0 + 40, 'canary share →', { a: 'end', fs: 14, c: MUTED });
        K.P(d, { s: blue, sw: 3 });
        K.T(x0, 24, 'minutes until the bad model is caught (log scale)', { fs: 14, w: 700, c: blue });
        K.C(X(pct.value), Yt(mins), 10, { f: red });
        K.T(X(pct.value) + (pct.value > 40 ? -14 : 14), Yt(mins) - 12, mins < 60 ? mins.toFixed(1) + ' min' : (mins / 60).toFixed(1) + ' h', { a: pct.value > 40 ? 'end' : 'start', fs: 15, w: 800, c: red });
        oT.set(mins < 60 ? mins.toFixed(1) + ' min' : (mins / 60).toFixed(1) + ' h', mins < 15 ? 'good' : mins < 120 ? 'warn' : 'bad');
        oU.set(Math.round(harmed) + ' extra'); oN.set(Math.round(n).toLocaleString());
        oR.set(Math.round(rate.value * mins * (p1 - p0)) + ' extra', 'bad');
        L.say('Catching a ' + (p1 * 100).toFixed(1) + '% vs 1% error rate needs about <b>' + Math.round(n).toLocaleString() + '</b> canary requests, however you split traffic — so about <b>' + Math.round(harmed) + '</b> extra bad answers either way. A bigger canary just gets there <b>faster</b>; a smaller one limits harm if the model is <i>much</i> worse.');
      });
    }
  };

  /* ======================= Model serving: dynamic batching ======================= */
  LABS['model-serving'] = {
    title: 'Trade latency for throughput with dynamic batching',
    goal: 'Change the batch size and the traffic. Batching makes the GPU efficient but requests wait to fill a batch.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var bs = L.slider({ label: 'Max batch size', min: 1, max: 64, value: 8 });
      var wait = L.slider({ label: 'Max wait to fill a batch', min: 1, max: 50, value: 10, fmt: function (v) { return v + ' ms'; } });
      var rps = L.slider({ label: 'Incoming requests / s', min: 50, max: 3000, step: 50, value: 600 });
      var oL = L.out('Avg latency'), oC = L.out('GPU capacity'), oU = L.out('GPU busy'), oB = L.out('Avg batch filled');
      /* GPU forward pass: 8 ms fixed overhead + 0.6 ms per item */
      var infer = function (b) { return 8 + 0.6 * b; };
      function stats(B) {
        var fillMs = Math.min(wait.value, B / rps.value * 1000), b = Math.max(1, Math.min(B, rps.value * fillMs / 1000));
        var cap = B / infer(B) * 1000, busy = rps.value / (b / infer(b) * 1000);
        var queue = busy >= 1 ? Infinity : busy / (1 - busy) * infer(b) * 0.5;
        return { lat: fillMs / 2 + infer(b) + queue, cap: cap, busy: busy, b: b };
      }
      L.on(function () {
        g.innerHTML = '';
        var panels = [['latency per request (ms)', function (s) { return Math.min(s.lat, 200); }, 200, red], ['max throughput (req/s)', function (s) { return s.cap; }, 2000, teal]];
        panels.forEach(function (p, k) {
          var x0 = 60 + k * 380, x1 = x0 + 320, y0 = 250, y1 = 50, d = '';
          var X = function (b) { return x0 + (b - 1) / 63 * (x1 - x0); }, Y = function (v) { return y0 - Math.min(v, p[2]) / p[2] * (y0 - y1); };
          K.Ln(x0, y0, x1, y0, { s: MUTED, sw: 1.5 }); K.Ln(x0, y0, x0, y1, { s: MUTED, sw: 1.5 });
          K.T(x0, 34, p[0], { fs: 14, w: 800, c: p[3] });
          K.T(x0 - 6, y1 + 5, p[2], { a: 'end', fs: 14, c: MUTED }); K.T(x0 - 6, y0, '0', { a: 'end', fs: 14, c: MUTED });
          [1, 16, 32, 64].forEach(function (b) { K.T(X(b), y0 + 20, b, { a: 'middle', fs: 14, c: MUTED }); });
          K.T(x1, y0 + 40, 'batch size →', { a: 'end', fs: 14, c: MUTED });
          for (var b = 1; b <= 64; b++) { var s = stats(b); d += (d ? ' L ' : 'M ') + X(b).toFixed(1) + ' ' + Y(p[1](s)).toFixed(1); }
          K.P(d, { s: p[3], sw: 3 });
          if (k === 1) { K.Ln(x0, Y(rps.value), x1, Y(rps.value), { s: amber, sw: 2, d: '6 4' }); K.T(x1, Y(rps.value) - 8, 'incoming', { a: 'end', fs: 14, w: 700, c: amber }); }
          var cur = stats(bs.value);
          K.C(X(bs.value), Y(p[1](cur)), 9, { f: p[3] });
        });
        var s = stats(bs.value), over = s.busy >= 1;
        oL.set(over ? 'unbounded' : s.lat.toFixed(1) + ' ms', over ? 'bad' : s.lat < 30 ? 'good' : 'warn');
        oC.set(Math.round(s.cap) + ' /s', over ? 'bad' : ''); oU.set(Math.min(100, Math.round(s.busy * 100)) + '%'); oB.set(s.b.toFixed(1));
        L.say(over ? 'The GPU can\'t keep up at batch ' + bs.value + ' (' + Math.round(s.cap) + ' req/s max) — the queue grows forever. <b>Raise the batch size.</b>'
          : bs.value === 1 ? 'Batch 1 pays the fixed 8 ms GPU overhead for every request: lowest latency at light load, but poor throughput.'
            : 'Batching shares the fixed GPU overhead across ' + s.b.toFixed(1) + ' requests. Latency ' + s.lat.toFixed(1) + ' ms; capacity ' + Math.round(s.cap) + ' req/s.');
      });
    }
  };

  /* ======================= Distributed training ======================= */
  LABS['distributed-training'] = {
    title: 'Add GPUs and see where data-parallel scaling breaks',
    goal: 'Increase the number of GPUs. Each step, every GPU must all-reduce the full gradient — the network decides how far you scale.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var N = L.slider({ label: 'GPUs', min: 1, max: 128, value: 16 });
      var size = L.select({ label: 'Model size', options: [[0.35, '350 M'], [1.3, '1.3 B'], [7, '7 B']], value: 1.3 });
      var net = L.select({ label: 'Interconnect', options: [[16, 'PCIe 16 GB/s'], [100, 'IB 100 GB/s'], [450, 'NVLink 450 GB/s']], value: 100 });
      var oS = L.out('Speed-up'), oE = L.out('Efficiency'), oT = L.out('Training time'), oC = L.out('Comm share');
      var BASE_H = 400;   /* single-GPU training time, hours */
      function model(n) {
        var compute = 1.2 * size.value;                                   /* seconds per global step on 1 GPU */
        var bytes = size.value * 1e9 * 2;                                  /* fp16 gradients */
        var comm = n > 1 ? 2 * (n - 1) / n * bytes / (net.value * 1e9) : 0; /* ring all-reduce */
        var step = compute / n + comm;
        return { sp: compute / step, comm: comm / step };
      }
      L.on(function () {
        g.innerHTML = '';
        var x0 = 70, x1 = 760, y0 = 270, y1 = 40, MX = 128;
        var X = function (n) { return x0 + Math.log2(n) / 7 * (x1 - x0); }, Y = function (s) { return y0 - Math.log2(Math.max(1, s)) / 7 * (y0 - y1); };
        [1, 2, 4, 8, 16, 32, 64, 128].forEach(function (n) { K.T(X(n), y0 + 20, n, { a: 'middle', fs: 14, c: MUTED }); K.Ln(x0, Y(n), x1, Y(n), { s: 'var(--line)', sw: 1 }); K.T(x0 - 8, Y(n) + 5, n + '×', { a: 'end', fs: 14, c: MUTED }); });
        K.T(x1, y0 + 40, 'GPUs (log scale) →', { a: 'end', fs: 14, c: MUTED });
        K.P('M ' + X(1) + ' ' + Y(1) + ' L ' + X(MX) + ' ' + Y(MX), { s: 'var(--line-strong)', sw: 2, d: '6 5' });
        K.T(X(64) - 10, Y(64) - 10, 'perfect scaling', { a: 'end', fs: 14, c: MUTED });
        var d = ''; for (var n = 1; n <= MX; n++) { var m = model(n); d += (d ? ' L ' : 'M ') + X(n).toFixed(1) + ' ' + Y(m.sp).toFixed(1); }
        K.P(d, { s: teal, sw: 3.5 });
        var cur = model(N.value);
        K.C(X(N.value), Y(cur.sp), 10, { f: red });
        var eff = cur.sp / N.value;
        oS.set(cur.sp.toFixed(1) + '×'); oE.set(Math.round(eff * 100) + '%', eff > 0.8 ? 'good' : eff > 0.5 ? 'warn' : 'bad');
        oT.set((BASE_H / cur.sp).toFixed(1) + ' h'); oC.set(Math.round(cur.comm * 100) + '%', cur.comm > 0.5 ? 'bad' : '');
        L.say(N.value === 1 ? 'One GPU: no communication, 400 h of training.'
          : eff > 0.8 ? 'Near-linear: compute per GPU still dwarfs the all-reduce. ' + N.value + ' GPUs → ' + cur.sp.toFixed(1) + '× faster.'
            : 'Communication now takes <b>' + Math.round(cur.comm * 100) + '%</b> of each step — more GPUs add cost, not speed. Faster interconnect, bigger batches or gradient compression help.');
      });
    }
  };

  /* ======================= Model optimization ======================= */
  LABS['model-optimization'] = {
    title: 'Shrink a model for production',
    goal: 'Lower the precision, prune weights and try distillation. Watch size, latency and accuracy.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var prec = L.select({ label: 'Weights stored as', options: [[32, 'FP32'], [16, 'FP16'], [8, 'INT8'], [4, 'INT4']], value: 32 });
      var prune = L.slider({ label: 'Weights pruned', min: 0, max: 90, step: 5, value: 0, fmt: function (v) { return v + '%'; } });
      var dist = L.check({ label: 'Distil into a 4× smaller student', value: false });
      var oS = L.out('Model size'), oL = L.out('Latency'), oA = L.out('Accuracy'), oF = L.out('Fits a 2 GB phone budget?');
      var PARAMS = 1.1e9, ACC = 91.0;
      function est(b, pr, ds) {
        var p = PARAMS * (ds ? 0.25 : 1) * (1 - pr / 100 * 0.9);
        var mb = p * b / 8 / 1e6;
        var lat = 120 * (ds ? 0.3 : 1) * (b === 32 ? 1 : b === 16 ? 0.55 : b === 8 ? 0.33 : 0.25) * (1 - pr / 100 * 0.4);
        var drop = (b === 16 ? 0.05 : b === 8 ? 0.4 : b === 4 ? 2.2 : 0) + Math.pow(pr / 100, 3) * 9 + (ds ? 1.4 : 0);
        return { mb: mb, lat: lat, acc: ACC - drop };
      }
      L.on(function () {
        g.innerHTML = '';
        var x0 = 70, x1 = 760, y0 = 260, y1 = 40;
        var X = function (ms) { return x0 + Math.log10(ms / 5) / Math.log10(40) * (x1 - x0); }, Y = function (a) { return y0 - (a - 74) / 18 * (y0 - y1); };
        [5, 10, 20, 50, 100, 200].forEach(function (ms) { K.T(X(ms), y0 + 20, ms + ' ms', { a: 'middle', fs: 14, c: MUTED }); });
        [75, 80, 85, 90].forEach(function (a) { K.Ln(x0, Y(a), x1, Y(a), { s: 'var(--line)', sw: 1 }); K.T(x0 - 8, Y(a) + 5, a + '%', { a: 'end', fs: 14, c: MUTED }); });
        K.T(x1, y0 + 40, 'latency (log) →   ← faster', { a: 'end', fs: 14, c: MUTED });
        K.T(x0, 26, 'accuracy', { fs: 14, w: 700, c: MUTED });
        /* every combination as faint dots: the trade-off space */
        [32, 16, 8, 4].forEach(function (b) { [0, 30, 60, 90].forEach(function (pr) { [false, true].forEach(function (ds) { var e = est(b, pr, ds); K.C(X(e.lat), Y(e.acc), 5, { f: '#8A7A70', sw: 0 }); }); }); });
        var base = est(32, 0, false), cur = est(+prec.value, prune.value, dist.value);
        K.C(X(base.lat), Y(base.acc), 9, { f: blue }); K.T(X(base.lat) - 14, Y(base.acc) + 5, 'original FP32', { a: 'end', fs: 14, w: 700, c: blue });
        K.Ln(X(base.lat), Y(base.acc), X(cur.lat), Y(cur.acc), { s: red, sw: 2, d: '5 4' });
        K.C(X(cur.lat), Y(cur.acc), 11, { f: red });
        var fits = cur.mb < 2000;
        oS.set(cur.mb >= 1000 ? (cur.mb / 1000).toFixed(2) + ' GB' : Math.round(cur.mb) + ' MB', fits ? 'good' : 'bad');
        oL.set(cur.lat.toFixed(0) + ' ms'); oA.set(cur.acc.toFixed(1) + '%', ACC - cur.acc < 1 ? 'good' : ACC - cur.acc < 3 ? 'warn' : 'bad'); oF.set(fits ? 'yes' : 'no', fits ? 'good' : 'bad');
        L.say(prune.value >= 70 ? 'Heavy pruning cuts deep into accuracy (' + cur.acc.toFixed(1) + '%). Pruning works best gently, with fine-tuning afterwards.'
          : +prec.value === 4 ? 'INT4 is 8× smaller than FP32 but costs ~2 points of accuracy — fine for many apps, measure on yours.'
            : +prec.value === 8 ? '<b>INT8</b> is the sweet spot: 4× smaller, ~3× faster, accuracy nearly unchanged.'
              : 'The grey dots are every combination: you are choosing a point on the <b>accuracy–latency trade-off</b>.');
      });
    }
  };
  /* ======================= ML lifecycle: keep the loop running ======================= */
  LABS['ml-lifecycle'] = {
    title: 'A model left alone decays — how often should the loop run?',
    goal: 'Set how fast the world drifts and how you retrain. 24 months are simulated: accuracy decays, each retrain must pass the 0.90 gate to deploy.',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var drift = L.slider({ label: 'Drift (accuracy lost / month)', min: 0, max: 2, step: 0.1, value: 0.6, fmt: function (v) { return v.toFixed(1) + ' pts'; } });
      var pol = L.select({ label: 'Retraining policy', options: [['never', 'Never (notebook)'], ['q', 'Every 3 months'], ['m', 'Monthly'], ['alert', 'When monitor alerts']], value: 'never' });
      var gate = L.slider({ label: 'Deploy gate (min accuracy)', min: 0.85, max: 0.93, step: 0.005, value: 0.9, fmt: function (v) { return v.toFixed(3); } });
      var oA = L.out('Avg accuracy'), oB = L.out('Months below gate'), oR = L.out('Retrains run'), oC = L.out('Compute cost');
      var FRESH = 0.93, COST = 400;   /* illustrative: fresh model 0.93, $400 per training run */
      L.on(function () {
        g.innerHTML = '';
        var rnd = L.rand(7), acc = FRESH, ser = [], marks = [], below = 0, runs = 0, sum = 0;
        for (var m = 0; m <= 24; m++) {
          if (m > 0) {
            acc -= drift.value / 100 * (0.7 + 0.6 * rnd());
            var due = pol.value === 'm' || (pol.value === 'q' && m % 3 === 0) || (pol.value === 'alert' && acc < gate.value + 0.005);
            if (due) {
              runs++;
              var cand = FRESH - 0.01 * rnd();   /* retrained on fresh data */
              if (cand >= gate.value) { acc = cand; marks.push([m, true]); } else marks.push([m, false]);
            }
          }
          ser.push(acc); sum += acc; if (acc < gate.value) below++;
        }
        var x0 = 80, x1 = 760, y0 = 250, y1 = 40, lo = 0.7, hi = 0.95;
        var X = function (m) { return x0 + m / 24 * (x1 - x0); }, Y = function (v) { return y0 - (Math.max(lo, v) - lo) / (hi - lo) * (y0 - y1); };
        [0.7, 0.75, 0.8, 0.85, 0.9, 0.95].forEach(function (v) { K.Ln(x0, Y(v), x1, Y(v), { s: 'var(--line)', sw: 1 }); K.T(x0 - 8, Y(v) + 5, v.toFixed(2), { a: 'end', fs: 14, c: MUTED }); });
        [0, 6, 12, 18, 24].forEach(function (m) { K.T(X(m), y0 + 22, 'm' + m, { a: 'middle', fs: 14, c: MUTED }); });
        K.T(x1, y0 + 44, 'months in production →', { a: 'end', fs: 14, c: MUTED });
        K.R(x0, Y(gate.value), x1 - x0, y0 - Y(gate.value), { f: c('red'), fo: 0.08, s: 'none', rx: 0 });
        K.Ln(x0, Y(gate.value), x1, Y(gate.value), { s: c('red'), sw: 2, d: '6 5' });
        K.T(x1 - 4, Y(gate.value) + 18, 'gate ' + gate.value.toFixed(3), { a: 'end', fs: 14, w: 700, c: c('red') });
        marks.forEach(function (mk) { K.Ln(X(mk[0]), y1, X(mk[0]), y0, { s: mk[1] ? c('green') : c('amber'), sw: 1.5, d: '3 4', op: 0.8 }); });
        var d = ser.map(function (v, m) { return (m ? 'L ' : 'M ') + X(m).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ');
        K.P(d, { s: c('blue'), sw: 3 });
        ser.forEach(function (v, m) { K.C(X(m), Y(v), 4, { f: v < gate.value ? c('red') : c('blue'), sw: 1 }); });
        K.T(x0 + 6, y1 - 12, 'live accuracy (blue) · green dashes = retrain deployed · amber = retrain rejected by gate', { fs: 14, c: MUTED });
        var avg = sum / ser.length;
        oA.set(avg.toFixed(3), avg >= gate.value ? 'good' : avg >= gate.value - 0.03 ? 'warn' : 'bad');
        oB.set(below + ' / 25', below === 0 ? 'good' : below < 6 ? 'warn' : 'bad');
        oR.set(String(runs)); oC.set('$' + (runs * COST).toLocaleString(), runs > 12 ? 'warn' : '');
        L.say(pol.value === 'never' ? (drift.value === 0 ? 'No drift, so the notebook model holds — rare in real life.' : 'The notebook model is trained once and <b>silently decays</b>: ' + below + ' of 25 months below the gate and nobody notices.')
          : pol.value === 'alert' ? 'Monitoring triggers retraining only when needed: <b>' + runs + ' runs</b> keep accuracy above the gate — the lifecycle as a closed loop.'
            : below > 0 ? 'A fixed schedule is too slow for this drift: ' + below + ' months below the gate. Retrain more often or on alerts.'
              : 'A fixed schedule works, but costs <b>' + runs + ' training runs</b> even when nothing changed. Compare with “when monitor alerts”.');
      });
    }
  };

  /* ======================= Experiment tracking: log every run ======================= */
  LABS['experiment-tracking'] = {
    title: 'Run experiments — and remember how you got the best one',
    goal: 'Pick a learning rate and batch size, then log a run. Turn off parameter logging and see what you can no longer reproduce.',
    h: 340,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var lr = L.slider({ label: 'Learning rate (log scale)', min: -4, max: -0.5, step: 0.25, value: -2, fmt: function (v) { var x = Math.pow(10, v); return x < 0.001 ? x.toExponential(1) : String(+x.toPrecision(2)); } });
      var bs = L.select({ label: 'Batch size', options: [[16, '16'], [32, '32'], [64, '64'], [128, '128']], value: 32 });
      var logP = L.check({ label: 'Log params (mlflow.log_param)', value: true });
      var runs = [];
      /* toy response surface: best near lr 0.01 and batch 32-64; small seeded noise per run */
      var score = function (l, b, n) {
        var r = L.rand(n * 97 + 13)();
        return 0.915 - 0.035 * Math.pow(l + 2, 2) - 0.004 * Math.pow(Math.log2(b) - 5.5, 2) + (r - 0.5) * 0.008;
      };
      var add = function (l, b, logged) { var n = runs.length + 1; runs.push({ n: n, lr: l, bs: b, acc: score(l, b, n), logged: logged }); if (runs.length > 8) runs.shift(); };
      add(-1, 32, true); add(-2, 32, true); add(-3, 64, true);
      L.button('Run &amp; log', function () { add(lr.value, +bs.value, logP.value); L.update(); }, { primary: true });
      L.button('Clear runs', function () { runs = []; L.update(); });
      var oN = L.out('Runs logged'), oB = L.out('Best val_acc'), oP = L.out('Best lr / batch'), oR = L.out('Reproducible');
      var fmtLr = function (v) { var x = Math.pow(10, v); return x < 0.001 ? x.toExponential(1) : String(+x.toPrecision(2)); };
      L.on(function () {
        g.innerHTML = '';
        var best = null; runs.forEach(function (r) { if (!best || r.acc > best.acc) best = r; });
        var cols = [[40, 'run'], [130, 'lr'], [250, 'batch'], [360, 'val_acc']];
        K.T(40, 34, 'mlflow runs — experiment "churn"', { fs: 15, w: 800 });
        cols.forEach(function (cl) { K.T(cl[0], 66, cl[1], { fs: 14, w: 700, c: MUTED, mono: 1 }); });
        K.Ln(30, 76, 770, 76, { s: 'var(--line)', sw: 1 });
        var x0 = 470, x1 = 760, lo = 0.8, hi = 0.93;
        K.T(x0, 66, 'val_acc  0.80 → 0.93', { fs: 14, c: MUTED });
        runs.forEach(function (r, i) {
          var y = 100 + i * 28, isB = r === best;
          if (isB) K.R(30, y - 19, 740, 26, { f: c('green'), fo: 0.12, s: c('green'), rx: 6 });
          K.T(40, y, '#' + r.n, { fs: 14, mono: 1, w: 700 });
          K.T(130, y, r.logged ? fmtLr(r.lr) : '?', { fs: 14, mono: 1, c: r.logged ? 'var(--text)' : c('red'), w: r.logged ? 400 : 800 });
          K.T(250, y, r.logged ? String(r.bs) : '?', { fs: 14, mono: 1, c: r.logged ? 'var(--text)' : c('red'), w: r.logged ? 400 : 800 });
          K.T(360, y, r.acc.toFixed(3), { fs: 14, mono: 1, w: 700 });
          var w = Math.max(2, (Math.max(lo, r.acc) - lo) / (hi - lo) * (x1 - x0));
          K.R(x0, y - 13, w, 16, { f: isB ? c('green') : c('blue'), fo: 0.85, s: 'none', rx: 4 });
        });
        if (!runs.length) K.T(400, 180, 'No runs yet — press “Run & log”.', { a: 'middle', fs: 16, c: MUTED });
        var lost = runs.filter(function (r) { return !r.logged; }).length;
        oN.set(String(runs.length) + (runs.length === 8 ? ' (last 8)' : ''));
        oB.set(best ? best.acc.toFixed(3) : '–', best && best.acc > 0.9 ? 'good' : '');
        oP.set(best ? (best.logged ? sm(fmtLr(best.lr) + ' / ' + best.bs) : 'unknown!') : '–', best && !best.logged ? 'bad' : '');
        oR.set((runs.length - lost) + ' / ' + runs.length, lost ? 'bad' : 'good');
        L.say(best && !best.logged ? 'Your best model has <b>no recorded parameters</b>. You cannot rebuild it, explain it or register it with confidence — log everything.'
          : lost ? lost + ' run(s) lost their parameters. The metric alone is not enough to reproduce a result.'
            : best && best.acc > 0.91 ? 'Best so far: run #' + best.n + '. Because params, metrics and the model are logged, <code>search_runs</code> can find it and <b>register</b> it.'
              : 'Each run logs its params, per-epoch loss and val_acc. Try a learning rate near 0.01 and compare.');
      });
    }
  };

  /* ======================= ML pipeline: automated gates ======================= */
  LABS['ml-pipeline'] = {
    title: 'Push a change through the pipeline — which gate stops it?',
    goal: 'Break a unit test, dirty the data or lower model quality. Each stage only runs if the one before it passed.',
    h: 290,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var trig = L.select({ label: 'Trigger', options: [['ci', 'git push (CI)'], ['ct', 'new data (CT)']], value: 'ci' });
      var test = L.check({ label: 'A unit test is broken', value: false });
      var nulls = L.slider({ label: 'Null values in new data', min: 0, max: 10, step: 0.5, value: 0.5, fmt: function (v) { return v.toFixed(1) + '%'; } });
      var skip = L.check({ label: 'Skip schema validation', value: false });
      var qual = L.slider({ label: 'Model quality on clean data', min: 0.84, max: 0.96, step: 0.005, value: 0.93, fmt: function (v) { return v.toFixed(3); } });
      var oR = L.out('Result'), oA = L.out('Holdout accuracy'), oS = L.out('Stages run');
      var MAXNULL = 2, TH = 0.9;
      L.on(function () {
        g.innerHTML = '';
        /* dirty rows hurt the model: −1.5 accuracy points per % of nulls that get through */
        var acc = qual.value - (skip.value ? nulls.value * 0.015 : 0);
        var st = [
          ['tests', 'unit tests', !test.value, 'test_features.py failed'],
          ['load', 'load data', true, ''],
          ['validate', 'schema', skip.value || nulls.value <= MAXNULL, nulls.value + '% nulls > ' + MAXNULL + '%'],
          ['train', 'train', true, ''],
          ['evaluate', 'evaluate', true, ''],
          ['gate', 'acc ≥ ' + TH.toFixed(2), acc >= TH, 'acc ' + acc.toFixed(3) + ' < ' + TH.toFixed(2)],
          ['register', 'register', true, ''],
          ['deploy', 'deploy', true, '']
        ];
        var failAt = -1; for (var i = 0; i < st.length; i++) if (!st[i][2]) { failAt = i; break; }
        var bw = 86, gap = 8, x0 = 22, y = 90;
        K.T(22, 40, trig.value === 'ci' ? 'Trigger: commit pushed to main → CI runs the full pipeline' : 'Trigger: a new data batch landed → continuous training (CT)', { fs: 15, w: 700 });
        st.forEach(function (s, i) {
          var x = x0 + i * (bw + gap), state = failAt === -1 || i < failAt ? 'ok' : i === failAt ? 'fail' : 'skip';
          if (s[0] === 'validate' && skip.value) state = failAt !== -1 && i > failAt ? 'skip' : 'skipped';
          var col = state === 'ok' ? c('green') : state === 'fail' ? c('red') : state === 'skipped' ? c('amber') : 'var(--line)';
          K.R(x, y, bw, 64, { f: state === 'skip' ? 'var(--surface-2)' : col, fo: state === 'skip' ? 1 : 0.15, s: col, sw: 2 });
          K.T(x + bw / 2, y + 26, s[0], { a: 'middle', fs: 14, w: 800, c: state === 'skip' ? MUTED : 'var(--text)' });
          K.T(x + bw / 2, y + 48, state === 'ok' ? '✓' : state === 'fail' ? '✗ stop' : state === 'skipped' ? 'skipped!' : '—', { a: 'middle', fs: 15, w: 800, c: state === 'skip' ? MUTED : col });
          if (i < st.length - 1) K.Ln(x + bw, y + 32, x + bw + gap, y + 32, { s: 'var(--line-strong)', sw: 2 });
        });
        var msg = failAt === -1 ? 'All gates passed → model registered and deployed.' : 'Stopped at “' + st[failAt][0] + '”: ' + st[failAt][3] + '. Production keeps the last good version.';
        K.R(22, 190, 756, 44, { f: failAt === -1 ? (skip.value && nulls.value > MAXNULL ? c('amber') : c('green')) : c('red'), fo: 0.12, s: 'none' });
        K.T(40, 218, msg, { fs: 15, w: 700 });
        K.T(22, 272, 'Model: accuracy = quality − 1.5 pts per % nulls that slip past validation. Gate threshold ' + TH.toFixed(2) + '.', { fs: 14, c: MUTED });
        var ran = failAt === -1 ? st.length : failAt + 1;
        oR.set(failAt === -1 ? 'deployed' : 'stopped', failAt === -1 ? (skip.value && nulls.value > MAXNULL ? 'warn' : 'good') : 'bad');
        oA.set(failAt !== -1 && failAt < 5 ? 'not measured' : acc.toFixed(3), acc >= TH ? 'good' : 'bad');
        oS.set(ran + ' / ' + st.length);
        L.say(failAt === 0 ? 'Broken code is caught in seconds, <b>before</b> any expensive training.'
          : failAt === 2 ? 'Validation rejects the dirty batch. Fix the data source; the current model keeps serving.'
            : failAt === 5 ? (skip.value && nulls.value > MAXNULL ? 'Skipping validation let dirty data in — the model got worse and only the accuracy gate saved you.' : 'The new model is not good enough. The gate refuses to deploy it — no human needed.')
              : skip.value && nulls.value > MAXNULL ? '<b>Danger:</b> dirty data skipped validation and the model still scraped past the gate. Gates are layers — keep them all.'
                : 'Every gate passed, so the pipeline registers a new version and deploys it — the same path for code changes (CI) and new data (CT).');
      });
    }
  };

  /* ======================= Feature store: one definition, two stores ======================= */
  LABS['feature-store'] = {
    title: 'Training–serving skew and future leakage',
    goal: 'Feature “orders in last 7 days” for one user. Compute it twice or once, and choose whether the training join respects time.',
    h: 312,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var def = L.select({ label: 'Feature defined', options: [['once', 'Once, in the store'], ['twice', 'Twice (SQL + Python)']], value: 'once' });
      var bug = L.slider({ label: 'Python copy: window length', min: 3, max: 14, step: 1, value: 7, fmt: function (v) { return v + ' days'; } });
      var pit = L.check({ label: 'Point-in-time join for training', value: true });
      var day = L.slider({ label: 'Label date (churned?)', min: 8, max: 18, step: 1, value: 12, fmt: function (v) { return 'day ' + v; } });
      var oT = L.out('Value used in training'), oS = L.out('Value served live'), oO = L.out('Offline acc'), oN = L.out('Online acc');
      /* orders per day for one user, days 1..20 (fixed toy data) */
      var ORD = [1, 0, 2, 1, 0, 0, 3, 1, 0, 2, 0, 1, 0, 0, 4, 2, 1, 0, 3, 1];
      var win = function (end, len) { var s = 0; for (var d = end - len + 1; d <= end; d++) if (d >= 1) s += ORD[d - 1]; return s; };
      L.on(function () {
        g.innerHTML = '';
        bug.input.closest('.lab-f').style.opacity = def.value === 'twice' ? '' : '0.45';
        var t = day.value, NOW = 20;
        var trainEnd = pit.value ? t : NOW;             /* no point-in-time: uses today's (future) value */
        var trainVal = win(trainEnd, 7);
        var serveLen = def.value === 'twice' ? bug.value : 7;
        var serveVal = win(NOW, serveLen), serveRef = win(NOW, 7);
        var x0 = 50, dx = 34, y0 = 170;
        K.T(x0, 30, 'orders per day — user 1001', { fs: 15, w: 800 });
        ORD.forEach(function (v, i) {
          var d = i + 1, x = x0 + i * dx, inT = d > trainEnd - 7 && d <= trainEnd, inS = d > NOW - serveLen && d <= NOW;
          K.R(x + 4, y0 - v * 22, dx - 8, v * 22, { f: d > t ? c('purple') : c('blue'), fo: d > t ? 0.45 : 0.8, s: 'none', rx: 3 });
          K.T(x + dx / 2, y0 + 20, String(d), { a: 'middle', fs: 14, c: d === t ? c('red') : MUTED, w: d === t ? 800 : 400 });
          if (inT) K.R(x + 1, y0 + 30, dx - 2, 10, { f: pit.value ? c('green') : c('red'), s: 'none', rx: 2 });
          if (inS) K.R(x + 1, y0 + 46, dx - 2, 10, { f: serveLen === 7 ? c('teal') : c('amber'), s: 'none', rx: 2 });
        });
        var lx = x0 + (t - 0.5) * dx;
        K.Ln(lx + dx / 2, 46, lx + dx / 2, y0 + 4, { s: c('red'), sw: 2, d: '5 4' });
        K.T(lx + dx / 2 + 6, 62, 'label time', { fs: 14, w: 700, c: c('red') });
        K.T(x0, y0 + 76, 'training window', { fs: 14, w: 700, c: pit.value ? c('green') : c('red') });
        K.T(x0 + 170, y0 + 76, 'serving window (today = day 20)', { fs: 14, w: 700, c: serveLen === 7 ? c('teal') : c('amber') });
        K.T(x0, y0 + 100, 'purple bars = the future, unknown at label time', { fs: 14, c: MUTED });
        /* illustrative accuracy model */
        var leak = !pit.value, skew = Math.abs(serveLen - 7);
        var off = 0.84 + (leak ? 0.09 : 0), on = 0.84 - (leak ? 0.05 : 0) - 0.012 * skew;
        K.R(520, y0 + 64, 260, 70, { f: 'var(--surface)', s: 'var(--line-strong)' });
        K.T(536, y0 + 90, 'offline ' + off.toFixed(2) + '  →  online ' + on.toFixed(2), { fs: 15, w: 700 });
        K.T(536, y0 + 116, 'gap ' + ((off - on) * 100).toFixed(0) + ' pts', { fs: 14, w: 800, c: off - on > 0.04 ? c('red') : c('green') });
        oT.set(trainVal + (leak ? ' (leaked)' : ''), leak ? 'bad' : 'good');
        oS.set(serveVal + (serveVal !== serveRef ? ' (≠ ' + serveRef + ')' : ''), serveVal !== serveRef || skew ? 'bad' : 'good');
        oO.set(off.toFixed(2), leak ? 'warn' : ''); oN.set(on.toFixed(2), off - on > 0.04 ? 'bad' : 'good');
        L.say(leak ? 'Without a point-in-time join, training sees orders from <b>after</b> the label — offline accuracy looks great, production disappoints.'
          : skew ? 'Two hand-written copies drifted: serving uses a <b>' + serveLen + '-day</b> window, training a 7-day one. That is training–serving skew.'
            : def.value === 'twice' ? 'The copies agree today — but two definitions will drift apart eventually. A feature store keeps one.'
              : 'One definition, two stores: history for training (as of each label time), the latest value for serving. Offline ≈ online.');
      });
    }
  };
})();
