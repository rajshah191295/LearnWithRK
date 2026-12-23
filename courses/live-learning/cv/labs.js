/* Computer Vision track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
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

  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var hex2 = function (v) { return ('0' + Math.round(clamp(v, 0, 255)).toString(16)).slice(-2); };
  var rgb = function (c) { return 'rgb(' + Math.round(clamp(c[0], 0, 255)) + ',' + Math.round(clamp(c[1], 0, 255)) + ',' + Math.round(clamp(c[2], 0, 255)) + ')'; };
  /* a tiny procedural sunset photo, sampled at (u, v) in [0, 1) */
  var sunset = function (u, v) {
    var sun = Math.hypot(u - 0.68, v - 0.42) < 0.14;
    if (v > 0.66) return [40 + 30 * u, 120 + 40 * (1 - v), 50];
    if (sun) return [255, 214, 80];
    return [250 - 60 * v, 120 + 90 * v, 90 + 140 * v * (1 - u)];
  };
  /* a grid of rects you can recolour fast */
  function pixgrid(L, K, x, y, n, m, cs, parent) {
    var g = K.g(parent), cells = [];
    for (var j = 0; j < m; j++) for (var i = 0; i < n; i++) {
      var r = L.svg('rect', { x: x + i * cs, y: y + j * cs, width: cs - 0.6, height: cs - 0.6 }, g);
      cells.push(r);
    }
    return { g: g, set: function (i, j, fill) { cells[j * n + i].style.fill = fill; }, cells: cells };
  }

  /* ---------------- 1. Pixels & colour channels ---------------- */
  LABS['pixels-channels'] = {
    title: 'Split a photo into its colour channels',
    goal: 'Switch channels, change the gains, and tap any pixel to read its three numbers.',
    h: 340,
    build: function (L) {
      var K = kit(L), N = 16, CS = 18;
      var view = L.select({ label: 'Show', options: [['rgb', 'Colour'], ['r', 'R'], ['g', 'G'], ['b', 'B'], ['gray', 'Gray']], value: 'rgb' });
      var gr = L.slider({ label: 'Red gain', min: 0, max: 200, value: 100, fmt: function (v) { return v + '%'; } });
      var gg = L.slider({ label: 'Green gain', min: 0, max: 200, value: 100, fmt: function (v) { return v + '%'; } });
      var gb = L.slider({ label: 'Blue gain', min: 0, max: 200, value: 100, fmt: function (v) { return v + '%'; } });
      var oRGB = L.out('Pixel (R, G, B)'), oG = L.out('Gray value');
      var grid = pixgrid(L, K, 30, 34, N, N, CS);
      var sel = [11, 6], info = K.g();
      var box = L.svg('rect', { width: CS, height: CS, rx: 2 });
      box.style.fill = 'none'; box.style.stroke = 'var(--text)'; box.style.strokeWidth = 3;
      grid.g.style.cursor = 'crosshair';
      grid.g.addEventListener('pointerdown', function (ev) {
        var p = L.point(ev);
        sel = [clamp(Math.floor((p[0] - 30) / CS), 0, N - 1), clamp(Math.floor((p[1] - 34) / CS), 0, N - 1)];
        L.update();
      });
      /* keyboard: crosshair (arrows + Enter) picks a pixel */
      L.click(function (x, y, e) { if (!e || e.type !== 'keydown') return; sel = [clamp(Math.floor((x - 30) / CS), 0, N - 1), clamp(Math.floor((y - 34) / CS), 0, N - 1)]; L.update(); });
      var px = function (i, j) {
        var c = sunset((i + 0.5) / N, (j + 0.5) / N);
        return [c[0] * gr.value / 100, c[1] * gg.value / 100, c[2] * gb.value / 100].map(function (v) { return clamp(Math.round(v), 0, 255); });
      };
      L.on(function () {
        for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
          var c = px(i, j), v = view.value, f;
          if (v === 'rgb') f = rgb(c);
          else if (v === 'gray') { var y = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; f = rgb([y, y, y]); }
          else { var k = { r: 0, g: 1, b: 2 }[v], q = [0, 0, 0]; q[k] = c[k]; f = rgb(q); }
          grid.set(i, j, f);
        }
        box.setAttribute('x', 30 + sel[0] * CS); box.setAttribute('y', 34 + sel[1] * CS);
        K.clr(info);
        var c2 = px(sel[0], sel[1]), gray = 0.299 * c2[0] + 0.587 * c2[1] + 0.114 * c2[2];
        K.t(info, 30, 22, 'image[' + sel[1] + ', ' + sel[0] + ']   (row, col)', { fs: 14, mono: true, fill: MUTED });
        var X = 360;
        K.r(info, X, 34, 110, 110, rgb(c2), { rx: 12, stroke: LINE, sw: 1 });
        K.t(info, X + 125, 60, '#' + hex2(c2[0]) + hex2(c2[1]) + hex2(c2[2]), { fs: 18, w: 700, mono: true });
        K.t(info, X + 125, 86, '3 numbers, 0–255 each', { fs: 14, fill: MUTED });
        [['R', C.red], ['G', C.green], ['B', C.blue]].forEach(function (ch, k2) {
          var y = 176 + k2 * 46, w = c2[k2] / 255 * 300;
          K.t(info, X, y + 18, ch[0], { fs: 17, w: 800, fill: ch[1] });
          K.r(info, X + 26, y, 300, 26, LINE, { rx: 6, op: 0.35 });
          K.r(info, X + 26, y, w, 26, ch[1], { rx: 6 });
          K.t(info, X + 334, y + 19, String(c2[k2]), { fs: 16, w: 700, mono: true });
        });
        K.t(info, X, 330, 'gray = 0.299 R + 0.587 G + 0.114 B = ' + gray.toFixed(0), { fs: 14, mono: true, fill: MUTED });
        oRGB.set(c2.join(', ')); oG.set(gray.toFixed(0));
        var v = view.value;
        L.say(v === 'rgb' ? 'Every pixel is three numbers. A colour photo is a <b>16 × 16 × 3</b> array here — shape (H, W, C).'
          : v === 'gray' ? 'Gray weights green most because our eyes are most sensitive to it — one channel instead of three.'
          : 'The <b>' + v.toUpperCase() + '</b> channel alone: bright where the photo has a lot of ' + { r: 'red', g: 'green', b: 'blue' }[v] + '. The sun is bright in R and G but dark in B.');
      });
    }
  };

  /* ---------------- 2. Edge detection: convolution, live ---------------- */
  var KERNELS = {
    sx: { n: 'Sobel X', k: [-1, 0, 1, -2, 0, 2, -1, 0, 1] },
    sy: { n: 'Sobel Y', k: [-1, -2, -1, 0, 0, 0, 1, 2, 1] },
    lap: { n: 'Laplacian', k: [0, 1, 0, 1, -4, 1, 0, 1, 0] },
    blur: { n: 'Box blur', k: [1, 1, 1, 1, 1, 1, 1, 1, 1], d: 9 },
    sharp: { n: 'Sharpen', k: [0, -1, 0, -1, 5, -1, 0, -1, 0] }
  };
  LABS['edge-detection'] = {
    title: 'Slide a 3 × 3 kernel over an image',
    goal: 'Pick a kernel, then tap a pixel on the left to see the exact multiply-and-add behind it.',
    h: 340,
    build: function (L) {
      var K = kit(L), N = 14, CS = 19;
      var IMG = [];
      for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
        var v = 40;
        if (i >= 2 && i <= 6 && j >= 3 && j <= 10) v = 220;
        if (Math.hypot(i - 10, j - 7) < 3.2) v = 160;
        IMG.push(v);
      }
      var at = function (i, j) { return IMG[clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1)]; };
      var ker = L.select({ label: 'Kernel', options: [['sx', 'Sobel X'], ['sy', 'Sobel Y'], ['lap', 'Laplacian'], ['blur', 'Blur'], ['sharp', 'Sharpen']], value: 'sx' });
      var abs = L.check({ label: 'Show |response| (edges of both signs)', value: true });
      var oV = L.out('Response at pixel'), oK = L.out('Kernel sum');
      var A = pixgrid(L, K, 14, 40, N, N, CS), B = pixgrid(L, K, 520, 40, N, N, CS);
      var sel = [6, 6], mid = K.g();
      var box = L.svg('rect', { width: CS * 3, height: CS * 3, rx: 3 });
      box.style.fill = 'none'; box.style.stroke = C.amber; box.style.strokeWidth = 3;
      var box2 = L.svg('rect', { width: CS, height: CS, rx: 2 });
      box2.style.fill = 'none'; box2.style.stroke = C.amber; box2.style.strokeWidth = 3;
      A.g.style.cursor = 'crosshair';
      A.g.addEventListener('pointerdown', function (ev) {
        var p = L.point(ev); sel = [clamp(Math.floor((p[0] - 14) / CS), 0, N - 1), clamp(Math.floor((p[1] - 40) / CS), 0, N - 1)]; L.update();
      });
      L.click(function (x, y, e) { if (!e || e.type !== 'keydown') return; sel = [clamp(Math.floor((x - 14) / CS), 0, N - 1), clamp(Math.floor((y - 40) / CS), 0, N - 1)]; L.update(); });
      var conv = function (i, j, kk) {
        var s = 0;
        for (var b = -1; b <= 1; b++) for (var a = -1; a <= 1; a++) s += at(i + a, j + b) * kk.k[(b + 1) * 3 + a + 1];
        return s / (kk.d || 1);
      };
      L.on(function () {
        var kk = KERNELS[ker.value], out = [], mx = 1;
        for (var j2 = 0; j2 < N; j2++) for (var i2 = 0; i2 < N; i2++) { var r = conv(i2, j2, kk); out.push(r); mx = Math.max(mx, Math.abs(r)); }
        for (j2 = 0; j2 < N; j2++) for (i2 = 0; i2 < N; i2++) {
          var a0 = at(i2, j2); A.set(i2, j2, rgb([a0, a0, a0]));
          var o = out[j2 * N + i2], g;
          if (ker.value === 'blur' || ker.value === 'sharp') { g = clamp(o, 0, 255); B.set(i2, j2, rgb([g, g, g])); }
          else if (abs.value) { g = Math.abs(o) / mx * 255; B.set(i2, j2, rgb([g, g, g])); }
          else { g = o / mx; B.set(i2, j2, g >= 0 ? rgb([255, 255 - g * 220, 255 - g * 220]) : rgb([255 + g * 220, 255 + g * 140, 255])); }
        }
        box.setAttribute('x', 14 + (sel[0] - 1) * CS); box.setAttribute('y', 40 + (sel[1] - 1) * CS);
        box2.setAttribute('x', 520 + sel[0] * CS); box2.setAttribute('y', 40 + sel[1] * CS);
        K.clr(mid);
        K.t(mid, 14, 26, 'input (tap a pixel)', { fs: 14, w: 700, fill: MUTED });
        K.t(mid, 520, 26, 'output: ' + kk.n, { fs: 14, w: 700, fill: MUTED });
        /* the arithmetic for the selected pixel */
        var X = 300, Y = 50;
        K.t(mid, X + 100, Y, 'patch × kernel', { a: 'middle', fs: 14, w: 700, fill: MUTED });
        var s = 0;
        for (var b = -1; b <= 1; b++) for (var a = -1; a <= 1; a++) {
          var pv = at(sel[0] + a, sel[1] + b), kv = kk.k[(b + 1) * 3 + a + 1];
          s += pv * kv;
          var cx = X + (a + 1) * 68, cy = Y + 16 + (b + 1) * 46;
          K.r(mid, cx, cy, 64, 42, kv > 0 ? C.red : kv < 0 ? C.blue : LINE, { rx: 6, op: kv ? 0.16 : 0.12 });
          K.t(mid, cx + 32, cy + 18, String(pv), { a: 'middle', fs: 14, mono: true });
          K.t(mid, cx + 32, cy + 36, '×' + (kv < 0 ? '−' + -kv : kv), { a: 'middle', fs: 14, mono: true, w: 700, fill: kv > 0 ? C.red : kv < 0 ? C.blue : MUTED });
        }
        var res = s / (kk.d || 1);
        K.t(mid, X + 100, Y + 180, 'sum' + (kk.d ? ' ÷ ' + kk.d : '') + ' = ' + fx(res, kk.d ? 1 : 0), { a: 'middle', fs: 17, w: 800, mono: true, fill: C.amber });
        K.t(mid, X + 100, Y + 206, '→ one output pixel', { a: 'middle', fs: 14, fill: MUTED });
        oV.set(fx(res, kk.d ? 1 : 0), Math.abs(res) > 100 && !kk.d && ker.value !== 'sharp' ? 'good' : '');
        oK.set(String(sum(kk.k) / (kk.d || 1)));
        L.say(ker.value === 'sx' ? 'Sobel X fires on <b>vertical</b> edges (left-right change). Flat areas sum to 0 because the kernel weights add up to 0.'
          : ker.value === 'sy' ? 'Sobel Y fires on <b>horizontal</b> edges — compare the rectangle’s top and bottom with Sobel X.'
          : ker.value === 'lap' ? 'The Laplacian responds to edges in <b>every</b> direction — it measures curvature, so it also amplifies noise.'
          : ker.value === 'blur' ? 'Weights sum to 1 (after ÷ 9): brightness is kept, sharp edges are smeared over 3 pixels.'
          : 'Sharpen = original + edges: weights sum to 1, but the centre is boosted against its neighbours.');
      });
    }
  };

  /* ---------------- 3. Data augmentation: keep the label true ---------------- */
  LABS['data-augmentation'] = {
    title: 'Augment a training image — without breaking its label',
    goal: 'This image is labelled “turn right”. Rotate, zoom, flip and brighten it. Which changes still deserve that label?',
    h: 340,
    build: function (L) {
      var K = kit(L), N = 22, CS = 12;   /* 22 × 12 px keeps the verdict line inside the 340 px stage */
      /* a right-pointing arrow sign */
      var src = function (u, v) {
        var inSign = Math.hypot(u - 0.5, v - 0.5) < 0.46;
        if (!inSign) return [235, 235, 230];
        var arrow = (u > 0.2 && u < 0.6 && Math.abs(v - 0.5) < 0.08) || (u >= 0.55 && u < 0.8 && Math.abs(v - 0.5) < (0.8 - u) * 1.1);
        return arrow ? [255, 255, 255] : [40, 100, 200];
      };
      var rot = L.slider({ label: 'Rotate', min: -180, max: 180, step: 5, value: 0, fmt: function (v) { return v + '°'; } });
      var zoom = L.slider({ label: 'Zoom', min: 60, max: 160, step: 5, value: 100, fmt: function (v) { return (v / 100).toFixed(2) + '×'; } });
      var bri = L.slider({ label: 'Brightness', min: -60, max: 60, step: 5, value: 0, fmt: function (v) { return (v > 0 ? '+' : '') + v; } });
      var hf = L.check({ label: 'Horizontal flip', value: false });
      var vf = L.check({ label: 'Vertical flip', value: false });
      var oL = L.out('Label still “right”?'), oD = L.out('Arrow points');
      var A = pixgrid(L, K, 30, 40, N, N, CS), B = pixgrid(L, K, 450, 40, N, N, CS);
      var lab = K.g();
      for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) A.set(i, j, rgb(src((i + 0.5) / N, (j + 0.5) / N)));
      L.on(function () {
        var th = rot.value * Math.PI / 180, z = zoom.value / 100, sx2 = hf.value ? -1 : 1, sy2 = vf.value ? -1 : 1;
        for (var j2 = 0; j2 < N; j2++) for (var i2 = 0; i2 < N; i2++) {
          /* inverse map: output pixel → source pixel */
          var x = ((i2 + 0.5) / N - 0.5) / z, y = ((j2 + 0.5) / N - 0.5) / z;
          var xr = Math.cos(-th) * x - Math.sin(-th) * y, yr = Math.sin(-th) * x + Math.cos(-th) * y;
          var u = xr * sx2 + 0.5, v = yr * sy2 + 0.5, c;
          c = (u < 0 || u >= 1 || v < 0 || v >= 1) ? [20, 20, 20] : src(u, v);
          B.set(i2, j2, rgb(c.map(function (q) { return q + bri.value * 2; })));
        }
        /* where does the arrow point now? (unit vector (1,0) through flip then rotation) */
        var dx = Math.cos(th) * sx2, dy = Math.sin(th) * sx2;
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;
        var dir = Math.abs(ang) <= 45 ? 'right' : Math.abs(ang) >= 135 ? 'left' : ang > 0 ? 'down' : 'up';
        var ok = Math.abs(ang) <= 30;
        K.clr(lab);
        K.t(lab, 30, 26, 'original · label “turn right”', { fs: 14, w: 700, fill: MUTED });
        K.t(lab, 450, 26, 'augmented', { fs: 14, w: 700, fill: MUTED });
        K.t(lab, 372, 184, '→', { a: 'middle', fs: 34, w: 800, fill: C.amber });
        K.t(lab, 450 + N * CS / 2, 40 + N * CS + 26, ok ? '✓ still “turn right”' : '✗ now looks like “' + dir + '”', { a: 'middle', fs: 16, w: 800, fill: ok ? C.green : C.red });
        oL.set(ok ? 'yes' : 'no', ok ? 'good' : 'bad'); oD.set(dir + ' (' + Math.round(ang) + '°)');
        if (hf.value && !vf.value) L.say('A horizontal flip turns “right” into “left” — a <b>label-changing</b> augmentation. Fine for cats, wrong for traffic signs or text.');
        else if (!ok) L.say('Rotated ' + rot.value + '°, the arrow means something else. Keep augmentations to changes the label <b>survives</b> (a few degrees).');
        else if (Math.abs(bri.value) >= 40 || zoom.value !== 100) L.say('Brightness and zoom are safe: the model learns to recognise the sign in <b>different light and distance</b> — free extra training data.');
        else L.say('Small rotations, zoom and brightness changes give new training images that keep the <b>same label</b>.');
      });
    }
  };

  /* ---------------- 4. Object detection: IoU ---------------- */
  var iou = function (a, b) {
    var x1 = Math.max(a.x, b.x), y1 = Math.max(a.y, b.y), x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h);
    var inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
    return { v: inter / (a.w * a.h + b.w * b.h - inter), inter: inter, box: { x: x1, y: y1, w: Math.max(0, x2 - x1), h: Math.max(0, y2 - y1) } };
  };
  LABS['object-detection'] = {
    title: 'Score a predicted box with IoU',
    goal: 'Drag the blue predicted box or its corner handle — or use the box sliders. The green box is the ground truth.',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var GT = { x: 300, y: 90, w: 220, h: 170 }, P = { x: 380, y: 140, w: 220, h: 150 };
      var thr = L.slider({ label: 'IoU threshold for a hit', min: 0.3, max: 0.9, step: 0.05, value: 0.5, fmt: function (v) { return v.toFixed(2); } });
      var oI = L.out('IoU'), oV = L.out('Verdict');
      var bg = K.g();
      K.r(bg, 20, 20, 760, 300, 'var(--surface)', { rx: 10, op: 0.5, stroke: LINE, sw: 1 });
      K.t(bg, 40, 48, '🚗 ground truth = green · prediction = blue', { fs: 15, fill: MUTED });
      var gtR = K.r(bg, GT.x, GT.y, GT.w, GT.h, 'none', { rx: 2, stroke: C.green, sw: 4 }); gtR.style.fill = 'none';
      var interR = L.svg('rect', {}); interR.style.fill = C.purple; interR.style.opacity = 0.35;
      var pR = L.svg('rect', { rx: 2 }); pR.style.fill = C.blue; pR.style.fillOpacity = 0.12; pR.style.stroke = C.blue; pR.style.strokeWidth = 4;
      var hd = L.svg('circle', { r: 11 }); hd.style.fill = C.blue; hd.style.stroke = 'var(--surface)'; hd.style.strokeWidth = 3;
      var lbl = K.g();
      var off = null;
      L.drag(pR, function (x, y) {
        if (!off) off = [x - P.x, y - P.y];
        P.x = clamp(x - off[0], 20, 780 - P.w); P.y = clamp(y - off[1], 86, 320 - P.h); L.update();
      }, { end: function () { off = null; }, label: 'Predicted box: arrows move it' });
      L.drag(hd, function (x, y) { P.w = clamp(x - P.x, 30, 780 - P.x); P.h = clamp(y - P.y, 30, 318 - P.y); L.update(); }, { label: 'Box corner: arrows resize it' });
      /* keyboard path: the same box through four sliders (drag stays as a shortcut) */
      var bS = [['Box left', 'x', 20, 750], ['Box top', 'y', 86, 290], ['Box width', 'w', 30, 400], ['Box height', 'h', 30, 232]].map(function (d) {
        var sl = L.slider({ label: d[0], min: d[2], max: d[3], step: 2, value: P[d[1]], fmt: function (v) { return v + ' px'; } });
        sl.input.addEventListener('input', function () {
          P[d[1]] = sl.value;
          P.x = clamp(P.x, 20, 780 - P.w); P.y = clamp(P.y, 86, 320 - P.h);
          P.w = clamp(P.w, 30, 780 - P.x); P.h = clamp(P.h, 30, 318 - P.y);
        }, true);
        return [sl, d[1]];
      });
      L.on(function () { bS.forEach(function (b) { b[0].set(Math.round(P[b[1]])); }); });
      L.on(function () {
        pR.setAttribute('x', P.x); pR.setAttribute('y', P.y); pR.setAttribute('width', P.w); pR.setAttribute('height', P.h);
        hd.setAttribute('cx', P.x + P.w); hd.setAttribute('cy', P.y + P.h);
        var r = iou(GT, P);
        interR.setAttribute('x', r.box.x); interR.setAttribute('y', r.box.y); interR.setAttribute('width', r.box.w); interR.setAttribute('height', r.box.h);
        K.clr(lbl);
        var hit = r.v >= thr.value;
        K.t(lbl, 40, 74, 'IoU = overlap ÷ union = ' + Math.round(r.inter) + ' ÷ ' + Math.round(GT.w * GT.h + P.w * P.h - r.inter) + ' = ' + r.v.toFixed(2), { fs: 15, mono: true, w: 700, fill: hit ? C.green : C.red });
        oI.set(r.v.toFixed(2), hit ? 'good' : 'bad'); oV.set(hit ? 'True positive' : 'False positive', hit ? 'good' : 'bad');
        L.say(hit ? 'IoU ' + r.v.toFixed(2) + ' ≥ ' + thr.value.toFixed(2) + ': counted as a correct detection. COCO-style mAP averages over thresholds 0.50 … 0.95.'
          : 'IoU ' + r.v.toFixed(2) + ' is below ' + thr.value.toFixed(2) + ' — the box found the car but is <b>too loose or offset</b>, so it counts as a miss <i>and</i> a false alarm.');
      });
    }
  };

  /* ---------------- 5. Segmentation: threshold, uneven light, IoU / Dice ---------------- */
  LABS['segmentation'] = {
    title: 'Segment cells under uneven lighting',
    goal: 'Pick a global threshold. Then switch on background correction and try again.',
    h: 340,
    build: function (L) {
      var K = kit(L), W = 30, H = 16, CS = 16;
      var r = L.rand(3), IMG = [], GT = [];
      var blobs = [[5, 5, 3], [13, 10, 3.2], [23, 5, 2.6], [24, 12, 2.4]];
      for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
        var inB = blobs.some(function (b) { return Math.hypot(i - b[0], j - b[1]) < b[2]; });
        var light = 30 + i * 4.2;                       /* illumination ramps left → right */
        IMG.push(light + (inB ? 70 : 0) + normal(r) * 8);
        GT.push(inB ? 1 : 0);
      }
      var thr = L.slider({ label: 'Threshold', min: 40, max: 220, value: 110 });
      var corr = L.check({ label: 'Subtract background (fix lighting)', value: false });
      var view = L.select({ label: 'Show', options: [['img', 'Image'], ['mask', 'Mask vs truth']], value: 'mask' });
      var oI = L.out('IoU'), oD = L.out('Dice');
      var grid = pixgrid(L, K, 20, 44, W, H, CS);
      var lab = K.g();
      L.on(function () {
        var tp = 0, fp = 0, fn = 0;
        for (var j2 = 0; j2 < H; j2++) for (var i2 = 0; i2 < W; i2++) {
          var k = j2 * W + i2, v = IMG[k] - (corr.value ? (30 + i2 * 4.2) - 60 : 0), pred = v > thr.value ? 1 : 0, gt = GT[k], f;
          if (pred && gt) tp++; else if (pred) fp++; else if (gt) fn++;
          if (view.value === 'img') { var q = clamp(v, 0, 255); f = rgb([q, q, q]); }
          else f = pred && gt ? C.green : pred ? C.amber : gt ? C.red : 'var(--surface-2)';
          grid.set(i2, j2, f);
        }
        K.clr(lab);
        K.t(lab, 20, 28, view.value === 'img' ? 'pixel brightness' + (corr.value ? ' (background removed)' : ' — note the left-to-right lighting ramp') : '', { fs: 14, fill: MUTED, w: 700 });
        if (view.value === 'mask') [[C.green, 'correct cell'], [C.amber, 'false cell'], [C.red, 'missed cell']].forEach(function (e, k2) {
          K.r(lab, 20 + k2 * 170, 16, 14, 14, e[0], { rx: 3 }); K.t(lab, 40 + k2 * 170, 28, e[1], { fs: 14 });
        });
        var I = tp / (tp + fp + fn || 1), D = 2 * tp / (2 * tp + fp + fn || 1);
        K.t(lab, 20, 44 + H * CS + 28, 'IoU = TP ÷ (TP + FP + FN) = ' + tp + ' ÷ ' + (tp + fp + fn) + ' = ' + I.toFixed(2), { fs: 15, mono: true, w: 700 });
        oI.set(I.toFixed(2), I > 0.8 ? 'good' : I < 0.5 ? 'bad' : 'warn'); oD.set(D.toFixed(2));
        L.say(!corr.value && I < 0.8 ? 'One threshold can’t fit both sides: the bright right half floods with <b>false cells</b> or the dim left loses real ones. Fix the lighting first.'
          : corr.value && I > 0.8 ? 'With the background removed, one threshold separates cells everywhere — IoU <b>' + I.toFixed(2) + '</b>.'
          : 'Dice (' + D.toFixed(2) + ') is always ≥ IoU (' + I.toFixed(2) + '); both reward overlap and punish false and missed pixels.');
      });
    }
  };

  /* ---------------- 6. Vision Transformer: patches → tokens → attention cost ---------------- */
  LABS['vision-transformer'] = {
    title: 'Cut an image into patch tokens',
    goal: 'Change the patch size and watch the token count — and the attention cost — change. Tap a patch to see what it attends to.',
    h: 340,
    build: function (L) {
      var K = kit(L), N = 32, CS = 9;
      var ps = L.select({ label: 'Patch size (pixels)', options: [['4', '4 × 4'], ['8', '8 × 8'], ['16', '16 × 16']], value: '8' });
      var tau = L.slider({ label: 'Attention sharpness', min: 1, max: 20, value: 8 });
      var oT = L.out('Tokens (+CLS)'), oA = L.out('Attention pairs'), oV = L.out('Numbers per token');
      var img = pixgrid(L, K, 20, 30, N, N, CS);
      var P = [];
      for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) { var c = sunset((i + 0.5) / N, (j + 0.5) / N); P.push(c); img.set(i, j, rgb(c)); }
      var over = K.g(), right = K.g(), sel = null;
      img.g.style.cursor = 'crosshair';
      img.g.addEventListener('pointerdown', function (ev) {
        var p = L.point(ev), s = +ps.value;
        sel = [clamp(Math.floor((p[0] - 20) / CS / s), 0, N / s - 1), clamp(Math.floor((p[1] - 30) / CS / s), 0, N / s - 1)]; L.update();
      });
      L.click(function (x, y, e) { if (!e || e.type !== 'keydown') return; var s = +ps.value; sel = [clamp(Math.floor((x - 20) / CS / s), 0, N / s - 1), clamp(Math.floor((y - 30) / CS / s), 0, N / s - 1)]; L.update(); });
      L.on(function () {
        var s = +ps.value, n = N / s, T = n * n;
        if (!sel || sel[0] >= n || sel[1] >= n) sel = [Math.floor(n * 0.7), Math.floor(n * 0.4)];
        /* patch mean colours = a stand-in for patch embeddings */
        var emb = [];
        for (var b = 0; b < n; b++) for (var a = 0; a < n; a++) {
          var m = [0, 0, 0];
          for (var y = 0; y < s; y++) for (var x = 0; x < s; x++) { var c = P[(b * s + y) * N + a * s + x]; m[0] += c[0]; m[1] += c[1]; m[2] += c[2]; }
          emb.push(m.map(function (q) { return q / (s * s) / 255; }));
        }
        var qv = emb[sel[1] * n + sel[0]], logits = emb.map(function (e) { return -tau.value * Math.hypot(e[0] - qv[0], e[1] - qv[1], e[2] - qv[2]); });
        var mx = Math.max.apply(null, logits), ex = logits.map(function (l) { return Math.exp(l - mx); }), z = sum(ex);
        var att = ex.map(function (e) { return e / z; }), amax = Math.max.apply(null, att);
        K.clr(over);
        for (b = 0; b < n; b++) for (a = 0; a < n; a++) {
          var k = b * n + a, rr = K.r(over, 20 + a * s * CS, 30 + b * s * CS, s * CS, s * CS, '#000', { rx: 0, op: 0.62 * (1 - att[k] / amax) });
          rr.style.stroke = 'rgba(255,255,255,.7)'; rr.style.strokeWidth = 1;
        }
        var sr = K.r(over, 20 + sel[0] * s * CS, 30 + sel[1] * s * CS, s * CS, s * CS, 'none', { rx: 0, stroke: C.amber, sw: 3.5 }); sr.style.fill = 'none';
        over.style.pointerEvents = 'none';
        K.clr(right);
        var X = 340;
        K.t(right, X, 50, 'image 32 × 32 → ' + n + ' × ' + n + ' patches of ' + s + ' × ' + s, { fs: 15, w: 700 });
        K.t(right, X, 76, 'each patch is flattened to ' + (s * s * 3) + ' numbers, then projected to a token', { fs: 14, fill: MUTED });
        /* token strip */
        var show = Math.min(T, 32), tw = Math.min(26, 420 / (show + 1));
        K.r(right, X, 96, tw - 3, 30, C.purple, { rx: 4 }); K.t(right, X + (tw - 3) / 2, 116, 'C', { a: 'middle', fs: 14, w: 800, fill: '#fff' });
        for (k = 0; k < show; k++) {
          var cc = emb[k]; K.r(right, X + (k + 1) * tw, 96, tw - 3, 30, rgb(cc.map(function (q) { return q * 255; })), { rx: 4, stroke: LINE, sw: 1 });
        }
        if (T > show) K.t(right, X + (show + 1) * tw + 4, 117, '… ' + T, { fs: 14, fill: MUTED });
        /* cost bars: tokens and attention pairs for every patch size */
        K.t(right, X, 168, 'self-attention compares every token with every token', { fs: 14, fill: MUTED });
        [4, 8, 16].forEach(function (q, k2) {
          var t = (N / q) * (N / q) + 1, pairs = t * t, w = Math.max(4, Math.log10(pairs) / Math.log10(66049) * 300), y = 186 + k2 * 44;
          K.t(right, X, y + 20, q + '×' + q, { fs: 14, w: 700, mono: true, fill: q === s ? INK : MUTED });
          K.r(right, X + 56, y + 4, w, 24, q === s ? C.purple : LINE, { rx: 5, op: q === s ? 1 : 0.5 });
          K.t(right, X + 64 + w, y + 22, pairs.toLocaleString('en-IN') + ' pairs', { fs: 14, mono: true, fill: q === s ? INK : MUTED });
        });
        K.t(right, X, 330, 'bar length on a log scale', { fs: 14, fill: MUTED });
        oT.set(String(T + 1)); oA.set((T + 1) * (T + 1) > 9999 ? ((T + 1) * (T + 1)).toLocaleString('en-IN') : String((T + 1) * (T + 1)), s === 4 ? 'warn' : '');
        oV.set(String(s * s * 3));
        L.say('Halving the patch size gives <b>4× the tokens</b> and <b>16× the attention work</b>. The highlighted patches look most like the one you tapped — attention links similar regions anywhere in the image.');
      });
    }
  };

  /* ---------------- 7. YOLO post-processing: confidence filter + NMS ---------------- */
  LABS['yolo'] = {
    title: 'Clean up raw detections with NMS',
    goal: 'The network fired 11 overlapping boxes for 4 objects. Tune the confidence and IoU thresholds.',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var B = [
        { x: 60, y: 90, w: 170, h: 120, s: 0.93, c: 'car' }, { x: 72, y: 98, w: 160, h: 118, s: 0.81, c: 'car' }, { x: 50, y: 80, w: 190, h: 140, s: 0.62, c: 'car' },
        { x: 210, y: 100, w: 160, h: 115, s: 0.88, c: 'car' }, { x: 222, y: 108, w: 150, h: 110, s: 0.71, c: 'car' },
        { x: 470, y: 60, w: 90, h: 200, s: 0.91, c: 'person' }, { x: 478, y: 70, w: 86, h: 190, s: 0.84, c: 'person' }, { x: 460, y: 50, w: 104, h: 220, s: 0.44, c: 'person' },
        { x: 620, y: 200, w: 110, h: 80, s: 0.35, c: 'dog' }, { x: 610, y: 190, w: 120, h: 92, s: 0.58, c: 'dog' }, { x: 330, y: 230, w: 60, h: 50, s: 0.22, c: 'dog' }
      ];
      var conf = L.slider({ label: 'Confidence threshold', min: 0.1, max: 0.95, step: 0.05, value: 0.3, fmt: function (v) { return v.toFixed(2); } });
      var thr = L.slider({ label: 'NMS IoU threshold', min: 0.1, max: 0.9, step: 0.05, value: 0.5, fmt: function (v) { return v.toFixed(2); } });
      var oK = L.out('Kept'), oS = L.out('Suppressed'), oC = L.out('Below conf.');
      var g = K.g();
      var COL = { car: C.blue, person: C.purple, dog: C.teal };
      L.on(function () {
        K.clr(g);
        K.r(g, 20, 20, 760, 300, 'var(--surface)', { rx: 10, op: 0.5, stroke: LINE, sw: 1 });
        var cand = B.map(function (b, i) { return { b: b, i: i, st: b.s < conf.value ? 'low' : 'cand' }; });
        var order = cand.filter(function (c) { return c.st === 'cand'; }).sort(function (a, b) { return b.b.s - a.b.s; });
        order.forEach(function (c) {
          if (c.st !== 'cand') return;
          c.st = 'keep';
          order.forEach(function (d) { if (d.st === 'cand' && d.b.c === c.b.c && iou(c.b, d.b).v > thr.value) d.st = 'sup'; });
        });
        var nk = 0, ns = 0, nl = 0;
        ['low', 'sup', 'keep'].forEach(function (layer) {
          cand.forEach(function (c) {
            if (c.st !== layer) return;
            var b = c.b, col = COL[b.c];
            var rr = K.r(g, b.x, b.y, b.w, b.h, 'none', { rx: 2, stroke: col, sw: layer === 'keep' ? 4 : 2 });
            rr.style.fill = layer === 'keep' ? col : 'none'; rr.style.fillOpacity = 0.08;
            if (layer === 'sup') rr.style.strokeDasharray = '7 5';
            if (layer === 'low') { rr.style.opacity = 0.25; rr.style.strokeDasharray = '2 4'; nl++; }
            if (layer === 'sup') { rr.style.opacity = 0.5; ns++; }
            if (layer === 'keep') {
              nk++;
              K.r(g, b.x - 2, b.y - 24, 110, 22, col, { rx: 4 });
              K.t(g, b.x + 4, b.y - 8, b.c + ' ' + b.s.toFixed(2), { fs: 14, w: 700, fill: '#fff' });
            }
          });
        });
        K.t(g, 36, 312, 'solid = kept · dashed = suppressed by NMS · dotted = below confidence', { fs: 14, fill: MUTED });
        oK.set(String(nk), nk === 4 ? 'good' : 'warn'); oS.set(String(ns)); oC.set(String(nl));
        L.say(thr.value <= 0.2 && nk < 4 ? 'IoU threshold ' + thr.value.toFixed(2) + ' is so strict that the <b>two cars side by side</b> merge into one detection.'
          : thr.value >= 0.8 ? 'Threshold ' + thr.value.toFixed(2) + ': near-duplicates overlap less than that, so they all survive — <b>duplicate boxes</b>.'
          : conf.value >= 0.6 && nk < 4 ? 'Confidence ' + conf.value.toFixed(2) + ' throws away the weak but real <b>dog</b> detection.'
          : 'NMS keeps the highest-scoring box, removes boxes of the same class overlapping it by more than ' + thr.value.toFixed(2) + ' IoU, and repeats. <b>' + nk + '</b> objects found.');
      });
    }
  };

  /* ---------------- 8. Feature matching: ratio test + RANSAC ---------------- */
  LABS['feature-matching'] = {
    title: 'Filter keypoint matches',
    goal: 'Lower Lowe’s ratio to drop ambiguous matches, then turn on RANSAC to remove the ones that don’t fit one geometric transform.',
    h: 340,
    build: function (L) {
      var K = kit(L), r = L.rand(17);
      var th = 0.35, sc = 0.85, tx = 470, ty = 40;
      var tf = function (p) { return [Math.cos(th) * p[0] * sc - Math.sin(th) * p[1] * sc + tx, Math.sin(th) * p[0] * sc + Math.cos(th) * p[1] * sc + ty]; };
      var A = [], M = [];
      for (var i = 0; i < 16; i++) A.push([40 + r() * 280, 40 + r() * 250]);
      A.forEach(function (p, k) {
        var t = tf(p), good = k < 12, ratio;
        if (good) { ratio = k === 4 || k === 9 ? 0.82 + r() * 0.06 : 0.3 + r() * 0.4; M.push({ a: p, b: [t[0] + normal(r) * 2, t[1] + normal(r) * 2], ratio: ratio, ok: true }); }
        else {
          var q = tf(A[(k * 5) % 12]);   /* repeated texture: a wrong but confident match */
          ratio = k >= 14 ? 0.55 + r() * 0.1 : 0.88 + r() * 0.1;
          M.push({ a: p, b: [q[0] + 30 + r() * 40, q[1] - 20 + r() * 40], ratio: ratio, ok: false });
        }
      });
      var ratio = L.slider({ label: 'Ratio test threshold', min: 0.4, max: 1, step: 0.02, value: 0.95, fmt: function (v) { return v.toFixed(2); } });
      var ran = L.check({ label: 'RANSAC: keep geometric inliers', value: false });
      var oK = L.out('Matches kept'), oW = L.out('Wrong among kept');
      var g = K.g();
      /* similarity transform from two matches */
      var fit2 = function (m1, m2) {
        var ax = m2.a[0] - m1.a[0], ay = m2.a[1] - m1.a[1], bx = m2.b[0] - m1.b[0], by = m2.b[1] - m1.b[1];
        var den = ax * ax + ay * ay; if (den < 1) return null;
        var c = (ax * bx + ay * by) / den, s = (ax * by - ay * bx) / den;
        return function (p) { var dx = p[0] - m1.a[0], dy = p[1] - m1.a[1]; return [m1.b[0] + c * dx - s * dy, m1.b[1] + s * dx + c * dy]; };
      };
      L.on(function () {
        K.clr(g);
        K.r(g, 20, 20, 320, 290, 'var(--surface)', { rx: 10, op: 0.6, stroke: LINE, sw: 1 });
        K.r(g, 440, 20, 340, 290, 'var(--surface)', { rx: 10, op: 0.6, stroke: LINE, sw: 1 });
        K.t(g, 30, 42, 'image A', { fs: 14, w: 700, fill: MUTED }); K.t(g, 450, 42, 'image B (rotated, scaled)', { fs: 14, w: 700, fill: MUTED });
        var kept = M.filter(function (m) { return m.ratio < ratio.value; });
        var inl = kept;
        if (ran.value && kept.length >= 2) {
          var best = [];
          for (var a = 0; a < kept.length; a++) for (var b = a + 1; b < kept.length; b++) {
            var f = fit2(kept[a], kept[b]); if (!f) continue;
            var ins = kept.filter(function (m) { var p = f(m.a); return Math.hypot(p[0] - m.b[0], p[1] - m.b[1]) < 10; });
            if (ins.length > best.length) best = ins;
          }
          inl = best;
        }
        M.forEach(function (m) {
          var on = inl.indexOf(m) !== -1, dropped = !on;
          var col = !on ? LINE : m.ok ? C.green : C.red;
          var ln = K.l(g, m.a[0], m.a[1], m.b[0], m.b[1], col, { sw: on ? 2.5 : 1.2 });
          if (dropped) { ln.style.opacity = 0.35; ln.style.strokeDasharray = '3 5'; }
          K.c(g, m.a[0], m.a[1], 7, on ? (m.ok ? C.green : C.red) : MUTED, { stroke: 'var(--surface)', sw: 2 });
          K.c(g, m.b[0], m.b[1], 7, on ? (m.ok ? C.green : C.red) : MUTED, { stroke: 'var(--surface)', sw: 2 });
        });
        var wrong = inl.filter(function (m) { return !m.ok; }).length, lost = M.filter(function (m) { return m.ok && inl.indexOf(m) === -1; }).length;
        K.t(g, 30, 334, 'green = correct match · red = wrong match · grey = filtered out', { fs: 14, fill: MUTED });
        oK.set(inl.length + ' / 16'); oW.set(String(wrong), wrong ? 'bad' : 'good');
        L.say(ran.value && !wrong ? 'RANSAC found the one rotation + scale that most matches agree on; every match left fits it. <b>' + inl.length + '</b> clean matches → a reliable homography.'
          : ratio.value >= 0.9 ? 'Ratio ' + ratio.value.toFixed(2) + ' lets ambiguous matches through — <b>' + wrong + ' wrong</b>. Lower it (Lowe used 0.8).'
          : !ran.value && wrong ? 'The ratio test removed ambiguous matches, but <b>' + wrong + '</b> confident wrong ones (repeated texture) remain. Turn on RANSAC.'
          : 'A strict ratio also throws away <b>' + lost + '</b> good matches. Ratio ≈ 0.8 plus RANSAC is the usual recipe.');
      });
    }
  };

  /* ---------------- 9. CLIP: zero-shot classification with text prompts ---------------- */
  LABS['clip'] = {
    title: 'Classify images with words',
    goal: 'Type a caption. CLIP-style scoring compares its embedding with every image embedding (cosine similarity → softmax).',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var DIMS = ['dog', 'cat', 'car', 'food', 'beach', 'snow', 'indoor', 'animal', 'vehicle', 'red'];
      var IMGS = [
        { e: '🐕', n: 'dog on a beach', v: { dog: 1, animal: 0.8, beach: 0.9 } },
        { e: '🐈', n: 'cat on a sofa', v: { cat: 1, animal: 0.8, indoor: 0.9 } },
        { e: '🚗', n: 'red car in snow', v: { car: 1, vehicle: 0.9, snow: 0.8, red: 0.7 } },
        { e: '🍕', n: 'pizza on a table', v: { food: 1, indoor: 0.6, red: 0.4 } }
      ];
      var WORDS = {
        dog: { dog: 1, animal: 0.6 }, puppy: { dog: 1, animal: 0.6 }, cat: { cat: 1, animal: 0.6 }, kitten: { cat: 1, animal: 0.6 },
        car: { car: 1, vehicle: 0.7 }, vehicle: { vehicle: 1, car: 0.6 }, truck: { vehicle: 1, car: 0.4 }, pet: { animal: 0.8, dog: 0.4, cat: 0.4 },
        animal: { animal: 1 }, pizza: { food: 1 }, food: { food: 1 }, dinner: { food: 0.9, indoor: 0.3 }, beach: { beach: 1 }, sea: { beach: 0.8 },
        sand: { beach: 0.8 }, snow: { snow: 1 }, winter: { snow: 0.9 }, cold: { snow: 0.6 }, home: { indoor: 0.9 }, sofa: { indoor: 1, cat: 0.2 },
        indoors: { indoor: 1 }, inside: { indoor: 0.8 }, red: { red: 1 }, summer: { beach: 0.7 }, driving: { car: 0.8, vehicle: 0.6 }, eating: { food: 0.9 }
      };
      var vec = function (o) { return DIMS.map(function (d) { return o[d] || 0; }); };
      var IV = IMGS.map(function (im) { return vec(im.v); });
      var norm = function (v) { var n = Math.hypot.apply(null, v) || 1; return v.map(function (x) { return x / n; }); };
      var wrap = document.createElement('label'); wrap.className = 'lab-f';
      wrap.innerHTML = '<span class="lab-l"><span>Caption</span></span><input class="lb-in" type="text" value="a photo of a pet at the beach" maxlength="60">';
      L.panel.insertBefore(wrap, L.panel.firstChild);
      var inp = wrap.querySelector('input');
      inp.addEventListener('input', L.update);
      var T = L.slider({ label: 'Temperature (logit scale)', min: 1, max: 30, value: 10 });
      ['a photo of a dog', 'something to eat', 'winter driving', 'an animal indoors'].forEach(function (p) {
        L.button(p, function () { inp.value = p; L.update(); });
      });
      var oB = L.out('Best match'), oU = L.out('Words understood');
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var toks = inp.value.toLowerCase().match(/[a-z]+/g) || [], tv = DIMS.map(function () { return 0; }), known = [];
        toks.forEach(function (t) {
          var w = WORDS[t] || WORDS[t.replace(/s$/, '')];
          if (w) { known.push(t); DIMS.forEach(function (d, k) { tv[k] += w[d] || 0; }); }
        });
        var tn = norm(tv), sims = IV.map(function (v) { var n = norm(v); return sum(n.map(function (x, k) { return x * tn[k]; })); });
        var lg = sims.map(function (s) { return s * T.value; }), mx = Math.max.apply(null, lg), ex = lg.map(function (l) { return Math.exp(l - mx); }), z = sum(ex);
        var pr = ex.map(function (e) { return e / z; });
        var best = 0; pr.forEach(function (p, k) { if (p > pr[best]) best = k; });
        IMGS.forEach(function (im, k) {
          var x = 24 + k * 192, on = k === best && known.length;
          K.r(g, x, 20, 176, 150, 'var(--surface)', { rx: 14, stroke: on ? C.purple : LINE, sw: on ? 4 : 1.5 });
          var e = K.t(g, x + 88, 108, im.e, { a: 'middle', fs: 64 });
          e.style.fill = INK;
          K.t(g, x + 88, 160, im.n, { a: 'middle', fs: 14, fill: MUTED });
          K.t(g, x + 4, 198, 'cos ' + fx(sims[k], 2), { fs: 14, mono: true, fill: MUTED });
          K.r(g, x, 214, 176, 26, LINE, { rx: 6, op: 0.35 });
          K.r(g, x, 214, 176 * pr[k], 26, on ? C.purple : C.blue, { rx: 6, op: on ? 1 : 0.6 });
          K.t(g, x + 88, 268, (pr[k] * 100).toFixed(1) + '%', { a: 'middle', fs: 18, w: 800, mono: true });
        });
        K.t(g, 24, 310, 'text tokens used: ' + (known.length ? known.join(', ') : '— none recognised —'), { fs: 14, mono: true, fill: MUTED });
        oB.set(known.length ? IMGS[best].e + ' ' + (pr[best] * 100).toFixed(0) + '%' : '—', known.length ? 'good' : 'warn');
        oU.set(known.length + ' / ' + toks.length);
        L.say(!known.length ? 'No word lands near any image concept, so every image scores the same (25%). This toy only knows a few dozen words; real CLIP learned from 400M image–caption pairs.'
          : T.value < 4 ? 'Low temperature scale: similarities are close, so probabilities stay <b>flat</b>. CLIP learns this scale during training (≈100).'
          : 'No classifier was trained for these classes — the <b>caption itself</b> is the classifier. Change the words and the winner changes.');
      });
    }
  };
})();
