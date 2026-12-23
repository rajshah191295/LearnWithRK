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
    title: '学習率を調整して坂を下る',
    goal: 'ボールをドラッグして開始位置を選び、学習率を設定して「実行」を押します。0.05、0.3、0.5を試してみましょう。',
    h: 340,
    build: function (L) {
      var fn = function (x) { return x * x * x * x / 4 - x * x + 0.3 * x; };
      var df = function (x) { return x * x * x - 2 * x + 0.3; };
      var sx = H.map(-2.4, 2.4, 60, 740), xs = H.map(60, 740, -2.4, 2.4), sy = H.map(-1.8, 3.4, 310, 30);
      L.svg('line', { x1: 60, x2: 740, y1: sy(0), y2: sy(0), style: H.grid });
      var d = '';
      for (var x = -2.4; x <= 2.401; x += 0.04) d += (d ? 'L' : 'M') + sx(x).toFixed(1) + ' ' + sy(fn(x)).toFixed(1);
      L.svg('path', { d: d, fill: 'none', stroke: L.color('blue'), 'stroke-width': 3 });
      T(L, sx(-1.47), sy(-1.43) + 30, '大域的最小値', { anchor: 'middle', cls: 'lab-dim' });
      T(L, sx(1.33), sy(-0.59) + 30, '局所的最小値', { anchor: 'middle', cls: 'lab-dim' });
      T(L, 60, 24, '損失 f(x)', { cls: 'lab-dim' });
      var trail = L.svg('polyline', { fill: 'none', stroke: L.color('red'), 'stroke-width': 2, 'stroke-dasharray': '5 4', opacity: 0.8 });
      var dots = L.svg('g');
      var ball = L.svg('circle', { r: 13, fill: L.color('red'), style: 'stroke:var(--surface);stroke-width:3' });
      var lr = L.slider({ label: '学習率 η', min: 0.01, max: 0.8, step: 0.01, value: 0.1, fmt: function (v) { return v.toFixed(2); } });
      var oX = L.out('x'), oF = L.out('損失 f(x)'), oG = L.out('傾き f′(x)'), oN = L.out('ステップ数');
      var x0 = 2.1, cur, path, steps, running = false, acc = 0, state;
      function reset() { cur = x0; path = [x0]; steps = 0; running = false; state = 'idle'; runBtn.innerHTML = 'ラン'; L.update(); }
      function step() {
        if (state === 'done' || state === 'diverged') return;
        var g = df(cur);
        cur = cur - lr.value * g; steps++; path.push(cur);
        if (!isFinite(cur) || Math.abs(cur) > 2.4) { state = 'diverged'; running = false; runBtn.innerHTML = 'ラン'; }
        else if (Math.abs(df(cur)) < 2e-3 || steps >= 300) { state = 'done'; running = false; runBtn.innerHTML = 'ラン'; }
        else state = 'moving';
        L.update();
      }
      L.drag(ball, function (px) { x0 = H.clamp(xs(px), -2.3, 2.3); reset(); }, { label: '開始位置：左右の矢印キー' });
      /* keyboard path (drag stays as a shortcut) */
      var x0S = L.slider({ label: '開始位置 x₀', min: -2.3, max: 2.3, step: 0.1, value: Math.round(x0 * 10) / 10, fmt: function (v) { return v.toFixed(1); } });
      x0S.input.addEventListener('input', function () { x0 = x0S.value; reset(); }, true);
      L.on(function () { x0S.set(Math.round(x0 * 10) / 10); });
      var runBtn = L.button('ラン', function () {
        if (state === 'done' || state === 'diverged') reset();
        running = !running; runBtn.innerHTML = running ? '間を置く' : 'ラン';
      }, { primary: true });
      L.button('ステップ関数', function () { running = false; runBtn.innerHTML = 'ラン'; step(); });
      L.button('リセット', reset);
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
        if (state === 'diverged') L.say('<b>発散しました。</b>η = ' + lr.value.toFixed(2) + ' は大きすぎます。毎ステップが谷を飛び越え、前より高い位置に着地します。');
        else if (state === 'done') L.say(cur < 0 ? '<b>大域最小値</b>に到達しました。かかったのは ' + steps + ' ステップ。' : '<b>局所最小値</b>で止まりました。かかったのは ' + steps + ' ステップ。ここでも傾きはゼロです。もっと左から始めると、深い谷が見つかります。');
        else if (flips >= 3) L.say('壁から壁へ跳ね返っています。η はステップが<b>行き過ぎる</b>限界に近い値です。');
        else if (state === 'idle') L.say('各ステップは<b>x ← x − η · f′(x)</b>で進みます。傾きとは逆向きに、傾きの大きさに比例して動きます。');
        else L.say('底に近づいて傾きが緩やかになると、ステップは縮みます。η · f′(x)は自然に小さくなります。');
      });
      reset();
    }
  };

  /* ===== 2. Linear regression: least squares live ===== */
  LABS['linear-regression'] = {
    title: '点をドラッグして、最適な直線の反応を見る',
    goal: '点をドラッグしたり、何もない場所をタップして点を追加したり、外れ値を追加したりできます。そのたびに最小二乗法で直線を当てはめ直します。',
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
      var showRes = L.check({ label: '二乗誤差を表示', value: true });
      var oW = L.out('傾き w'), oB = L.out('切片 b'), oM = L.out('MSE'), oR = L.out('R²');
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
          ? '1つの点が <b>' + f(big, 1) + '</b> 離れています。その<b>二乗</b>誤差はとても大きく、直線全体を引き寄せます。最小二乗法は外れ値に弱いのです。'
          : '最良の直線：<b>ŷ = ' + f(m.w, 2) + '·x + ' + f(m.b, 2) + '</b>。琥珀色の正方形の合計がこれより小さい直線はありません。');
      });
      L.click(function (x, y) { if (pts.length < 30) { pts.push([H.clamp(xs(x), 0, 10), H.clamp(ys(y), 0, 10)]); rebuild(); } });
      L.button('外れ値を追加', function () { if (pts.length < 30) { pts.push([9.2, 0.8]); rebuild(); } });
      L.button('リセット', function () { pts = base.map(function (p) { return p.slice(); }); rebuild(); });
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
    title: '新しい点を動かして、k個の隣人に投票させる',
    goal: 'リングをドラッグし、kを変え、決定領域をオンにしてみましょう。k = 1とk = 15を比べます。',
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
      var k = L.slider({ label: 'k（隣人の数）', min: 1, max: 21, step: 1, value: 5 });
      var regions = L.check({ label: '決定領域', value: false });
      var add = L.select({ label: 'タップして次のクラスの点を追加', options: [[0, '赤'], [1, '青']], value: 0 });
      var oR = L.out('赤の票'), oB = L.out('青の票'), oP = L.out('予測');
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
      L.drag(qd, function (x, y) { q = [H.clamp(xs(x), 0, 1), H.clamp(ys(y), 0, 1)]; L.update(); }, { label: 'クエリ点' });
      /* keyboard path (drag stays as a shortcut) */
      var qX = L.slider({ label: 'クエリ点 x', min: 0, max: 1, step: 0.01, value: q[0], fmt: function (v) { return v.toFixed(2); } });
      var qY = L.slider({ label: 'クエリ点 y', min: 0, max: 1, step: 0.01, value: q[1], fmt: function (v) { return v.toFixed(2); } });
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
        oR.set(v.red); oB.set(v.blue); oP.set(pred < 0 ? 'tie' : pred ? '青' : '赤', pred < 0 ? 'warn' : '');
        L.say(kk === 1 ? '<b>k = 1</b>だと最も近い1点をそのまま写すので、はぐれた点ごとに小さな島ができます。バイアスは低く、バリアンスは高くなります。'
          : kk >= 15 ? '<b>k = ' + kk + '</b>：票が多いと境界はなめらかになりますが、クラスの小さなまとまりは票負けします。'
            : (pred < 0 ? '同票です。2クラスなら<b>奇数の k</b> で同票を避けられます。' : v[pred ? 'blue' : 'red'] + ' / ' + kk + ' 個の近傍点が ' + (pred ? 'blue' : 'red') + '。よって新しい点は <b>' + (pred ? 'blue' : 'red') + '</b>.'));
      });
      drawPts();
    }
  };

  /* ===== 4. k-means ===== */
  LABS['k-means'] = {
    title: 'k-meansをステップごとに実行する',
    goal: '「ステップ」を押すと、割り当て → 移動を交互に行います。kを変えたり、ランダムな開始位置をやり直したり、重心をわざとおかしな場所へドラッグしたりしてみましょう。',
    h: 340,
    build: function (L) {
      var X0 = 40, X1 = 760, Y0 = 20, Y1 = 320;
      var sx = H.map(0, 1, X0, X1), sy = H.map(0, 1, Y1, Y0), xs = H.map(X0, X1, 0, 1), ys = H.map(Y1, Y0, 0, 1);
      var r0 = L.rand(5), pts = [], C = [[0.22, 0.3], [0.5, 0.75], [0.8, 0.35]];
      for (var i = 0; i < 120; i++) { var c = C[i % 3]; pts.push([H.clamp(c[0] + H.gauss(r0) * 0.07, 0.02, 0.98), H.clamp(c[1] + H.gauss(r0) * 0.09, 0.02, 0.98), -1]); }
      var seed = 1, cents = [], it = 0, phase = 'assign', conv = false, running = false, acc = 0;
      var k = L.slider({ label: 'k（クラスタ数）', min: 2, max: 6, step: 1, value: 3 });
      var oI = L.out('イテレーション'), oS = L.out('イナーシャ（SSE）');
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
          if (!changed && it > 0) { conv = true; running = false; runB.innerHTML = 'ラン'; }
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
      var runB = L.button('ラン', function () { if (conv) return; running = !running; runB.innerHTML = running ? '間を置く' : 'ラン'; }, { primary: true });
      L.button('ステップ関数', function () { running = false; runB.innerHTML = 'ラン'; step(); });
      L.button('ランダム開始をやり直す', function () { seed++; running = false; runB.innerHTML = 'ラン'; init(); });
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
        if (it === 0) L.say('<b>ステップ</b>を押すと、まず各点が<b>最も近い</b>重心（ひし形）に加わります。');
        else if (conv) L.say('<b>収束しました</b>。 ' + it + ' ラウンド：クラスタが変わった点はありません。 ' + (k.value !== 3 ? 'データには3つの塊があります。k = ' + k.value + ' でも、アルゴリズムはそれを ' + k.value + '個に分けます。k-means は k を疑いません。' : '<b>New random start</b> を試しましょう。初期配置が悪いと、もっと悪い分割（イナーシャが高い）になることがあります。'));
        else L.say(phase === 'move' ? '点が割り当てられました（線）。次のステップで、各重心を点たちの<b>平均</b>へ動かします。' : 'セントロイドがグループの平均へ移動しました。イナーシャは<b>下がる</b>か、そのままです。もう一度割り当てます。');
      });
      init();
    }
  };

  /* ===== 5. Decision tree: depth vs overfitting ===== */
  LABS['decision-tree'] = {
    title: '木を深く成長させて、過学習する様子を見る',
    goal: '最大深度を上げます。学習データの正解率は上がり続けます。見たことのないテスト点の正解率がどうなるか注目しましょう。',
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
      var depth = L.slider({ label: '最大深度', min: 1, max: 10, step: 1, value: 2 });
      var showTest = L.check({ label: 'テスト点を表示（白抜き）', value: false });
      var oTr = L.out('学習の正解率'), oTe = L.out('テストの正解率'), oL = L.out('葉');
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
      T(L, 560, 36, '深さごとの正解率', { cls: 'lab-dim', size: 14 }, chart);
      L.svg('line', { x1: 560, x2: 720, y1: 300, y2: 300, style: H.line }, chart);
      T(L, 560, 322, '1', { cls: 'lab-dim', size: 14, anchor: 'middle' }, chart);
      T(L, 720, 322, '10', { cls: 'lab-dim', size: 14, anchor: 'middle' }, chart);
      [[0, 'blue', '学習'], [1, 'red', 'テスト']].forEach(function (s) {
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
        L.say(depth.value > bestD && a[1] < bestA - 0.02 ? '<b>過学習：</b> ' + lv.length + ' 枚の葉が、ノイズの多い学習用の点を追いかけています（正解' + Math.round(a[0] * 100) + '%）。一方、未知の点では ' + Math.round(a[1] * 100) + '% に下がります。深さ ' + bestD + ' が最もよく汎化しました（' + Math.round(bestA * 100) + '%).'
          : depth.value === bestD ? '<b>ちょうど良い点：</b>深さ ' + bestD + ' で未知の点の正解率が最も高くなります。ラベルの15%はわざと反転してあります。どの木もそれに合わせるべきではありません。'
            : depth.value === 1 ? '深さ1は、はい／いいえの質問が1つだけです。直線1本では円を切り出せないので、<b>未学習</b>になります。'
              : '各分割は、<b>ジニ不純度</b>を最も下げる、軸に平行な切り方です。まだ未学習なので、もっと深くしましょう。');
      });
    }
  };

  /* ===== 6. Neural network playground ===== */
  LABS['neural-network'] = {
    title: '曲がった形に合わせて、小さなネットワークを学習させる',
    goal: 'データセットと隠れニューロンの数を選んで「学習」を押します。XORを、ニューロン1個と4個で試してみましょう。',
    h: 340,
    build: function (L) {
      var X0 = 20, X1 = 480, Y0 = 20, Y1 = 320, N = 23, CW = (X1 - X0) / N, CH = (Y1 - Y0) / 15;
      var sx = H.map(-1, 1, X0, X1), sy = H.map(-1, 1, Y1, Y0);
      var data = [], net, epoch = 0, running = false;
      var ds = L.select({ label: 'データセット', options: [['xor', 'XOR'], ['circle', 'Circle'], ['line', '直線']], value: 'xor' });
      var hid = L.slider({ label: '隠れニューロン', min: 1, max: 8, step: 1, value: 1 });
      var act = L.select({ label: '活性化関数', options: [['tanh', 'tanh'], ['relu', 'ReLU']], value: 'tanh' });
      var oE = L.out('エポック'), oLs = L.out('損失'), oA = L.out('正解率');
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
        T(L, ox - 6, 330, '出力', { anchor: 'middle', cls: 'lab-dim', size: 14 }, netG);
      }
      var runB = L.button('学習', function () { running = !running; runB.innerHTML = running ? '間を置く' : '学習'; }, { primary: true });
      L.button('重みを初期化', function () { initNet(); L.update(); });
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
        if (m.acc > 0.96) L.say('<b>解けました</b>： ' + epoch + ' エポックで、 ' + hN + ' 個の隠れニューロン' + (hN > 1 ? '' : '') + ' が境界を曲げて形に合わせました。');
        else if (ds.value === 'xor' && hN === 1 && epoch > 300) L.say('行き詰まり：<b>隠れニューロンが1つ</b>では直線を1本しか引けませんが、XOR には2本必要です。ニューロンを増やしましょう。');
        else if (ds.value === 'circle' && hN < 3 && epoch > 300) L.say('円を囲むには少なくとも<b>3</b>本の直線の辺が必要です。隠れニューロンを増やしましょう。');
        else if (!epoch) L.say('背景の色は、ネットワークが全領域で行う予測です。<b>学習</b>を押すと、重みに対して勾配降下法を実行します。');
        else L.say('学習中… 青い辺は正の重み、赤は負の重みで、太さは大きさを表します。');
      });
      restart();
    }
  };

  /* ===== 7. Backpropagation through one neuron ===== */
  LABS['backpropagation'] = {
    title: '1つのニューロンを通って、勾配を逆向きにたどる',
    goal: 'x、w、b、目標値を設定して、勾配ステップを進めます。順方向の値は青、勾配は赤です。',
    h: 300,
    build: function (L) {
      var x = L.slider({ label: '入力 x', min: -2, max: 2, step: 0.1, value: 1.5, fmt: function (v) { return f(v, 1); } });
      var w = L.slider({ label: '重み w', min: -3, max: 3, step: 0.01, value: -0.8, fmt: function (v) { return f(v, 2); } });
      var b = L.slider({ label: 'バイアス b', min: -3, max: 3, step: 0.01, value: 0.2, fmt: function (v) { return f(v, 2); } });
      var y = L.slider({ label: '目標 y', min: 0, max: 1, step: 0.05, value: 1, fmt: function (v) { return f(v, 2); } });
      var oL = L.out('損失 L'), oW = L.out('∂L/∂w'), oB = L.out('∂L/∂b'), oP = L.out('ステップ数');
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
      T(L, 20, 40, '順方向 → 値', { size: 15, fill: L.color('blue'), weight: 700 });
      T(L, 20, 260, '← 逆方向の勾配 ∂L/∂·', { size: 15, fill: L.color('red'), weight: 700 });
      var wbIn = T(L, 380, 236, '', { anchor: 'middle', size: 14, cls: 'lab-dim' });
      var steps = 0, running = false, acc = 0;
      function comp() {
        var wx = w.value * x.value, z = wx + b.value, p = H.sig(z), Ls = (p - y.value) * (p - y.value);
        var dp = 2 * (p - y.value), dz = dp * p * (1 - p), dw = dz * x.value;
        return { wx: wx, z: z, p: p, L: Ls, dp: dp, dz: dz, dw: dw, db: dz };
      }
      function step() { var c = comp(); w.set(H.clamp(w.value - 2 * c.dw, -3, 3)); b.set(H.clamp(b.value - 2 * c.db, -3, 3)); steps++; L.update(); }
      L.button('勾配ステップ（η = 2）', step, { primary: true });
      var runB = L.button('自動', function () { running = !running; runB.innerHTML = running ? '間を置く' : '自動'; });
      L.loop(function (dt) { if (!running) return; acc += dt; if (acc > 0.25) { acc = 0; step(); } });
      L.on(function () {
        var c = comp();
        [x.value, c.wx, c.z, c.p, c.L].forEach(function (v, i) { vals[i].textContent = f(v, 3); });
        ['', '∂w = ' + f(c.dw, 3), '∂z = ' + f(c.dz, 3), '∂ŷ = ' + f(c.dp, 3), '1'].forEach(function (s, i) { grads[i].textContent = s; });
        wbIn.textContent = '∂L/∂b = ∂L/∂z = ' + f(c.db, 3);
        oL.set(f(c.L, 4), c.L < 0.01 ? 'good' : ''); oW.set(f(c.dw, 3)); oB.set(f(c.db, 3)); oP.set(steps);
        L.say(c.L < 0.005 ? '<b>学習完了。</b>予測値 ' + f(c.p, 3) + ' は目標に近いので、どの勾配もほぼゼロです。'
          : '連鎖律：∂L/∂w = ∂L/∂ŷ · ∂ŷ/∂z · ∂z/∂w = ' + f(c.dp, 2) + ' · ' + f(c.p * (1 - c.p), 2) + ' · ' + f(x.value, 1) + ' = <b>' + f(c.dw, 3) + '</b>. ' + (c.dw > 0 ? '正なので、w は<b>下げる</b>必要があります。' : '負なので、w は<b>上げる</b>必要があります。')
            + (Math.abs(c.z) > 4 ? ' ここでは σ が飽和しています（σ′ ≈ ' + f(c.p * (1 - c.p), 3) + '）。そのため学習が遅くなります。' : ''));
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
    title: '壁を描いて、3つの探索アルゴリズムを競わせる',
    goal: 'グリッド上をドラッグして壁を描いたり消したりします。ツールを切り替えて、スタートとゴールを動かし、アルゴリズムを比べましょう。',
    h: 350,
    build: function (L) {
      var C = 25, R = 11, S = 30, OX = 25, OY = 10;
      var wall = [], start = [2, 5], goal = [22, 5];
      for (var i = 0; i < C * R; i++) wall.push(false);
      for (var r = 1; r < 10; r++) wall[r * C + 12] = true;
      var alg = L.select({ label: 'アルゴリズム', options: [['astar', 'A*'], ['dijkstra', 'Dijkstra'], ['greedy', '貪欲法']], value: 'astar' });
      var tool = L.select({ label: 'ツール', options: [['wall', '壁'], ['start', 'スタート'], ['goal', 'ゴール']], value: 'wall' });
      var oE = L.out('展開したセル数'), oP = L.out('経路の長さ');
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
      L.button('壁を消去', function () { wall = wall.map(function () { return false; }); recompute(); L.update(); });
      L.button('迷路', function () {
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
        oE.set(shown); oP.set(done ? (res.path.length ? res.path.length - 1 : '経路なし') : '…', done && !res.path.length ? 'bad' : '');
        if (!done) { L.say('探索中… 色の付いたセルは<b>展開済み</b>で、濃いほど後で展開されたものです。'); return; }
        if (!res.path.length) { L.say('経路がありません。壁がゴールを完全に遮っています。'); return; }
        L.say(alg.value === 'astar' ? '<b>A*</b> はセルを f = g + h の順に調べます。これまでの歩数と、決して過大にならない見積もりの和です。そのため、少ないセルの展開で最短経路を見つけます。'
          : alg.value === 'dijkstra' ? '<b>Dijkstra</b> はゴールの方向を無視します（h = 0）。経路は同じく最短ですが、外側へ広がるように進み、はるかに多くのセルを展開します。'
            : '<b>貪欲法</b>はhしか見ません。展開するセルは非常に少ないですが、壁の裏側では<b>より長い</b>経路を返すことがあります。U字型の壁を描いて確かめましょう。');
      });
    }
  };

  /* ===== 9. Q-learning on a cliff ===== */
  LABS['q-learning'] = {
    title: '崖のそばでQ学習のエージェントを学習させる',
    goal: '「学習」を押して、矢印（貪欲な方策）ができあがるのを見ましょう。その後、ε、α、γを変えて、もう一度学習させます。',
    h: 380,
    build: function (L) {
      var C = 7, R = 4, S = 86, OX = 99, OY = 10;
      var start = [0, 3], goalC = [6, 3];
      var isPit = function (x, y) { return y === 3 && x > 0 && x < 6; };
      var eps = L.slider({ label: '探索 ε', min: 0, max: 0.5, step: 0.01, value: 0.1, fmt: function (v) { return v.toFixed(2); } });
      var alpha = L.slider({ label: '学習率 α', min: 0.05, max: 1, step: 0.05, value: 0.5, fmt: function (v) { return v.toFixed(2); } });
      var gamma = L.slider({ label: '割引率 γ', min: 0.5, max: 0.99, step: 0.01, value: 0.95, fmt: function (v) { return v.toFixed(2); } });
      var speed = L.select({ label: '速度', options: [['watch', '監視項目'], ['fast', '高速']], value: 'watch' });
      var oEp = L.out('エピソード数'), oRet = L.out('平均リターン（直近20）'), oSteps = L.out('貪欲方策の経路');
      var D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      var Q, agent, ep, rets, curRet, running = false, acc = 0, rnd = L.rand(4);
      var cellEls = [], arrows = [];
      for (var y = 0; y < R; y++) for (var x = 0; x < C; x++) {
        var cx = OX + x * S, cy = OY + y * S;
        cellEls.push(L.svg('rect', { x: cx + 2, y: cy + 2, width: S - 4, height: S - 4, rx: 8 }));
        arrows.push(L.svg('path', { d: 'M0 -16 L11 4 L4 4 L4 16 L-4 16 L-4 4 L-11 4 Z', transform: 'translate(' + (cx + S / 2) + ',' + (cy + S / 2) + ')', style: 'fill:var(--text);opacity:.75' }));
      }
      T(L, OX + 3.5 * S, OY + 3.5 * S + 6, '崖：−100', { anchor: 'middle', size: 16, weight: 700, fill: '#fff' });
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
      var runB = L.button('学習', function () { running = !running; runB.innerHTML = running ? '間を置く' : '学習'; }, { primary: true });
      L.button('Q表をリセット', function () { running = false; runB.innerHTML = '学習'; reset(); });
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
        oSteps.set(gp.ok ? (gp.p.length - 1) + ' ステップ' : '–', gp.ok ? 'good' : '');
        if (!ep) L.say('1ステップごとに−1、崖は−100です。エージェントは、移動のたびに<b>Q(s,a) ← Q + α [r + γ·max Q(s′) − Q]</b>で更新します。');
        else if (gp.ok && gp.p.length - 1 === 8) L.say('貪欲な経路は崖の縁を通ります（8ステップで最短）。Q学習は<b>オフポリシー</b>なので、学習中にε探索で崖に落ちても、最良の経路を学べます。平均リターンを見てください。');
        else if (gp.ok) L.say('見つかったルート： ' + (gp.p.length - 1) + ' ステップ。学習を続けましょう。崖の縁に沿った最短ルートは8ステップです。');
        else L.say('学習中… 青緑の濃淡は、セルごとの最良のQ値です。明るいほどゴールに近いことを表します。');
      });
      reset();
    }
  };

  /* ===== 10. Attention: what does "it" look at? ===== */
  LABS['attention'] = {
    title: '単語を選んで、どの単語に注目しているかを見る',
    goal: '単語をタップして、クエリにします。最後の単語を“tired”と“wide”で入れ替えて、“it”の視線がどこへ向かうかを見ましょう。',
    h: 360,
    build: function (L) {
      /* tiny 5-d feature space: [animal, place, pronoun, verb, function-word] */
      var KEY = { The: [0, 0, 0, 0, 1], animal: [3, 0, 0, 0, 0], "didn’t": [0, 0, 0, 1, 0.6], cross: [0, 0.3, 0, 2, 0], the: [0, 0, 0, 0, 1], street: [0, 3, 0, 0, 0], because: [0, 0, 0, 0.3, 1.2], it: [0.4, 0.4, 2, 0, 0], was: [0, 0, 0, 1, 0.6], tired: [1.4, 0, 0, 0.4, 0], wide: [0, 1.4, 0, 0.4, 0], busy: [0.7, 0.7, 0, 0.4, 0] };
      var last = L.select({ label: '最後の単語', options: [['tired', 'tired'], ['wide', 'wide'], ['busy', 'busy']], value: 'tired' });
      var temp = L.slider({ label: '温度 τ', min: 0.2, max: 3, step: 0.1, value: 1, fmt: function (v) { return v.toFixed(1); } });
      var oT = L.out('最も強い結びつき'), oH = L.out('エントロピー');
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
          llKey(g, 'q' + i, 'クエリの単語： ' + w, function () { qi = i; L.update(); });
          var bh = wts[i] * 170;
          L.svg('rect', { x: X(i) - 22, y: 320 - bh, width: 44, height: Math.max(1, bh), rx: 5, fill: L.color(i === top ? 'red' : 'blue'), opacity: i === top ? 1 : 0.6 }, bars);
          T(L, X(i), 312 - bh, Math.round(wts[i] * 100) + '%', { anchor: 'middle', size: 14, weight: 700 }, bars);
          T(L, X(i), 344, w, { anchor: 'middle', size: 14, cls: 'lab-dim' }, bars);
        });
        L.svg('line', { x1: 14, x2: 786, y1: 320, y2: 320, style: H.line }, bars);
        var ent = -wts.reduce(function (s, w) { return s + (w > 0 ? w * Math.log2(w) : 0); }, 0);
        oT.set(tk[qi] + ' → ' + tk[top]); oH.set(f(ent, 2) + ' ビット', ent > 2.8 ? 'warn' : '');
        var t = tk[qi] === 'it' ? (last.value === 'busy' ? '“busy”はどちらの名詞にも合うので、<b>it</b>は注目を分散させます。この文は本当にあいまいです。' : '<b>it</b> が主に注目するのは「' + tk[top] + '”: “' + last.value + '」が当てはまるのは' + (top === 1 ? ' animal' : ' street') + '。こうしてモデルは代名詞を解決します。') : '重み = すべての単語に対する softmax(q·k / √d / τ)。合計は常に100%です。';
        L.say(t + (temp.value < 0.5 ? ' τ が低いとアテンションは<b>鋭く</b>なります（勝者が1つ）。' : temp.value > 2 ? ' τ が高いとアテンションは均一に近づき、<b>平ら</b>になります。' : ''));
      });
    }
  };

  /* ===== 11. Convolution: paint an image, pick a kernel ===== */
  LABS['convolution'] = {
    title: '画像を描いて、その上でフィルタをスライドさせる',
    goal: 'ピクセルをタップして描き、カーネルを選び、黄色の枠をドラッグすると、掛け算と合計の1回分が見られます。',
    h: 360,
    build: function (L) {
      var N = 14, S = 20, IX = 20, IY = 46, M = N - 2, OXo = 520, OYo = IY + S;
      var img = [];
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) img.push((x >= 4 && x <= 9 && y >= 3 && y <= 10) && !(x >= 6 && x <= 7 && y >= 5 && y <= 8) ? 1 : 0);
      var KS = { vedge: [-1, 0, 1, -2, 0, 2, -1, 0, 1], hedge: [-1, -2, -1, 0, 0, 0, 1, 2, 1], blur: [1, 2, 1, 2, 4, 2, 1, 2, 1].map(function (v) { return v / 16; }), sharpen: [0, -1, 0, -1, 5, -1, 0, -1, 0], ident: [0, 0, 0, 0, 1, 0, 0, 0, 0] };
      var kSel = L.select({ label: 'カーネル', options: [['vedge', '縦エッジ'], ['hedge', '横エッジ'], ['blur', 'ぼかし'], ['sharpen', 'シャープ化'], ['ident', 'アイデンティティ']], value: 'vedge' });
      var relu = L.check({ label: 'ReLUを適用（負の値を除去）', value: false });
      var oV = L.out('ウィンドウの出力'), oMax = L.out('最大の応答');
      T(L, IX, 32, '入力14×14（タップで描画）', { size: 14, cls: 'lab-dim' });
      T(L, 382, 32, 'カーネル3×3', { size: 14, cls: 'lab-dim', anchor: 'middle' });
      T(L, OXo, 32, '特徴マップ12×12', { size: 14, cls: 'lab-dim' });
      var inEls = [], outEls = [], kTxt = [];
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        (function (k) {
          var r = L.svg('rect', { x: IX + (k % N) * S, y: IY + Math.floor(k / N) * S, width: S - 1, height: S - 1, rx: 2 });
          r.addEventListener('pointerdown', function (e) { e.stopPropagation(); img[k] = img[k] ? 0 : 1; L.update(); });
          llKey(r, 'px' + k, 'ピクセル ' + (k % N + 1) + ',' + (Math.floor(k / N) + 1), function () { img[k] = img[k] ? 0 : 1; L.update(); });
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
      var wX = L.slider({ label: '枠の列', min: 0, max: M - 1, step: 1, value: win[0] });
      var wY = L.slider({ label: '枠の行', min: 0, max: M - 1, step: 1, value: win[1] });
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
        L.say('窓：オンのピクセル位置のカーネル重みの和 = ' + (terms.length ? terms.join(' + ').replace(/\+ −/g, '− ') : '0') + ' = <b>' + f(s, 2) + '</b>' + (relu.value && s < 0 ? ' → ReLU → 0' : '') + '. '
          + (kSel.value === 'vedge' ? '赤 = 暗→明のエッジ、青 = 明→暗。<b>縦</b>のエッジだけが反応します。' : kSel.value === 'hedge' ? '<b>横</b>のエッジだけが光ります。' : kSel.value === 'blur' ? '各出力は重み付き平均です。エッジがぼやけます。' : ''));
      });
    }
  };

  /* ===== 12. CNN pipeline: shapes and parameter counts ===== */
  LABS['cnn-pipeline'] = {
    title: 'CNNを設計して、形状と重みの数を数える',
    goal: '画像サイズ、畳み込みブロックの数、フィルタ数、カーネル、プーリングを変えてみましょう。パラメータがどこに集中するかに注目します。',
    h: 340,
    build: function (L) {
      var inp = L.slider({ label: '入力画像（px、RGB）', min: 28, max: 128, step: 4, value: 32, fmt: function (v) { return v + '×' + v; } });
      var blocks = L.slider({ label: '畳み込みブロック', min: 1, max: 4, step: 1, value: 2 });
      var filt = L.slider({ label: '最初のブロックのフィルタ数（ブロックごとに2倍）', min: 4, max: 64, step: 4, value: 16 });
      var ker = L.select({ label: 'カーネル', options: [[3, '3×3'], [5, '5×5'], [7, '7×7']], value: 3 });
      var pool = L.check({ label: '各畳み込みの後に2×2の最大値プーリング', value: true });
      var pad = L.check({ label: '「same」パディング', value: true });
      var oP = L.out('総パラメータ数'), oD = L.out('全結合層の割合');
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
        if (bad) { oP.set('無効', 'bad'); oD.set('–'); L.say('特徴マップが<b>なくなりました</b>。パディングなしだと、各 ' + k + '×' + k + ' の conv で ' + (k - 1) + ' px 減り、プーリングで半分になります。パディングをオンにするか、ブロックを減らしましょう。'); return; }
        var tot = convP + dp, share = dp / tot;
        oP.set(fmt(tot)); oD.set(Math.round(share * 100) + '%', share > 0.7 ? 'warn' : 'good');
        L.say(share > 0.7 ? '<b>全結合層が全重みの ' + Math.round(share * 100) + '%</b> を占めます。 ' + s + '×' + s + '×' + c + ' のマップが平坦化され、入力数は ' + fmt(flat) + ' になります。プーリングを増やす（またはグローバル平均プーリング）と小さくなります。'
          : '畳み込み層は小さなカーネル1つを全位置で<b>共有</b>します。そのため ' + k + '×' + k + ' フィルターの重みは、画像の大きさにかかわらず k·k·C_in + 1 個だけです。');
      });
    }
  };

  /* ===== 13. Word embeddings: vector arithmetic ===== */
  LABS['word-embeddings'] = {
    title: '単語ベクトルで計算する',
    goal: 'A − B + C を選んで、最も近い単語を探します。単語をドラッグして空間を変えることもできます。',
    h: 360,
    build: function (L) {
      /* queen sits a little off king − man + woman, as in real embeddings (cosine ≈ 0.97, not a perfect 1.000) */
      var W = { king: [-1.5, 1.6], queen: [1.95, 1.1], man: [-1.6, -0.9], woman: [1.5, -1.0], prince: [-2.0, 0.6], princess: [2.1, 0.5], boy: [-1.9, -2.2], girl: [1.8, -2.3], apple: [3.4, -3.0], banana: [3.0, 3.1] };
      var sx = H.map(-4, 4, 30, 770), sy = H.map(-3.6, 3.6, 345, 15), xs = H.map(30, 770, -4, 4), ys = H.map(345, 15, -3.6, 3.6);
      var words = Object.keys(W), opts = words.slice(0, 8).map(function (w) { return [w, w]; });
      var A = L.select({ label: 'A', options: opts, value: 'king' }), B = L.select({ label: '− B', options: opts, value: 'man' }), Cc = L.select({ label: '+ C', options: opts, value: 'woman' });
      var oR = L.out('最も近い単語'), oC = L.out('コサイン類似度');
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
        L.say(A.value + ' − ' + B.value + ' + ' + Cc.value + ' ≈ <b>' + best + '</b>。紫の矢印（' + B.value + ' → ' + A.value + '）は空間内の<b>方向</b>です。これを ' + Cc.value + ' （赤）に足すと、同じ関係が適用されます。' + (bd > 0.6 ? ' ちょうどその位置に単語はありません。最も近い単語までの距離は ' + f(bd, 2) + ' です。' : ''));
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
    title: 'RNNはどのくらい長く覚えていられますか？',
    goal: 't = 1に、1回だけ入力のスパイクが入ります。再帰の重みを変えて、記憶が薄れたり爆発したりする様子を見ましょう。',
    h: 360,
    build: function (L) {
      var TT = 30;
      var w = L.slider({ label: '再帰の重み w', min: 0, max: 1.6, step: 0.01, value: 0.7, fmt: function (v) { return v.toFixed(2); } });
      var act = L.select({ label: '活性化関数', options: [['tanh', 'tanh'], ['linear', 'linear']], value: 'tanh' });
      var oH = L.out('t = 30のh'), oG = L.out('|∂h30 / ∂h1|');
      var a1 = timeAxes(L, 30, 160, -1.2, 1.2, '隠れ状態 hₜ = act(w·hₜ₋₁ + xₜ)', TT);
      var a2 = timeAxes(L, 210, 330, -8, 4, 't = 30からステップtまで遡る勾配のlog₁₀', TT);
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
        L.say(grad < 1e-3 ? '<b>勾配消失：</b>t = 30 からの誤差信号は、1ステップ戻るごとに ≈ ' + f(d[5], 2) + ' 倍されます。そのためステップ1にはほとんど届かず、ネットワークは長距離の関係を学習できません。'
          : grad > 1e3 ? '<b>勾配爆発：</b>1ステップ戻るごとに1より大きい数が掛かるため、初期ステップの更新が爆発します。よくある対策は勾配クリッピングです。'
            : '境界付近（w·σ′ ≈ 1）では信号が30ステップ生き残りますが、これは危ういバランスです。LSTMは、設計によってこれを安定させます。');
      });
    }
  };

  /* ===== 15. LSTM: the cell-state conveyor belt ===== */
  LABS['lstm'] = {
    title: '忘却ゲートで、1つの事実を保ち続ける',
    goal: 't = 3に重要な値が書き込まれ、その後もノイズが入り続けます。忘却ゲートと入力ゲートを調整しましょう。',
    h: 340,
    build: function (L) {
      var TT = 40;
      var fg = L.slider({ label: '忘却ゲート f（保持）', min: 0, max: 1, step: 0.005, value: 0.9, fmt: function (v) { return v.toFixed(2); } });
      var ig = L.slider({ label: 'ノイズに対する入力ゲート i', min: 0, max: 1, step: 0.01, value: 0.5, fmt: function (v) { return v.toFixed(2); } });
      var noise = L.check({ label: 't = 3以降の邪魔な入力', value: true });
      var oC = L.out('t = 40でのLSTMの記憶'), oR = L.out('t = 40での単純なRNN');
      var ax = timeAxes(L, 30, 300, -1.2, 1.2, '保存された値：LSTMのセル cₜ = f·cₜ₋₁ + i·xₜ（青）とRNN（灰色）', TT);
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
        L.say(err < 0.3 ? '事実が37ステップ生き残ります。<b>f ≈ 1</b> がセル状態をベルトコンベアに乗せ続け、低い入力ゲートがノイズを無視します。普通の RNN（灰色）は新しい入力のたびに上書きされます。'
          : decay < 0.7 ? '忘却ゲート f = ' + fg.value.toFixed(3) + '：あと37ステップ後に残るのは f³⁷ = ' + f(decay, 3) + ' だけです。f を1にかなり近づけましょう。'
            : '記憶は保たれていますが、汚れています。<b>入力ゲート</b>が大きく開いているため、ノイズがセルに書き込まれてしまいます。閉じましょう。');
      });
    }
  };

  /* ===== 16. A 1-D GAN you can train ===== */
  LABS['gan'] = {
    title: '偽造者を探偵と戦わせて学習させる',
    goal: '「学習」を押します。生成器（赤）がノイズをずらしたり引き伸ばしたりして本物のデータ（青）に合わせ、識別器（琥珀）が両者を見分けようとします。',
    h: 340,
    build: function (L) {
      var sx = H.map(-3, 9, 40, 760), sy = H.map(0, 0.8, 290, 30);
      var lr = L.slider({ label: '学習率', min: 0.005, max: 0.2, step: 0.005, value: 0.05, fmt: function (v) { return v.toFixed(3); } });
      var ds = L.slider({ label: 'G 1ステップあたりのDのステップ数', min: 1, max: 5, step: 1, value: 2 });
      var oM = L.out('偽物の平均 / 本物 4.00'), oS = L.out('偽物の標準偏差 / 本物 0.70'), oD = L.out('D(本物) / D(偽物)'), oN = L.out('学習ステップ数');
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
      [['本物のデータ', 'blue'], ['生成器', 'red'], ['識別器 D(x)', 'amber']].forEach(function (l, i) {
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
      var runB = L.button('学習', function () { running = !running; runB.innerHTML = running ? '間を置く' : '学習'; }, { primary: true });
      L.button('リセット', function () { running = false; runB.innerHTML = '学習'; reset(); });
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
        if (!steps) L.say('生成器はランダムなノイズzを x = a·z + b に変換します。いまは偽物が本物のデータから遠いので、Dは簡単に見分けられます。');
        else if (Math.abs(G.b - MU) < 0.3 && Math.abs(gs - SD) < 0.25 && Math.abs(mr - mf) < 0.08) L.say('<b>均衡：</b>偽物が本物の分布と一致し、D はどちらにも ≈ 0.5 を出力します。もう本物と偽物を見分けられません。');
        else if (steps > 150 && gs < 0.2) L.say('<b>モード崩壊：</b>生成器は、いま D をだませるほぼ1つの値にすべての偽物を押し込みました。D がその場所を罰すると、偽物は再び広がります。GAN の学習はこのようによく振動します。');
        else if (lr.value > 0.12 && steps > 200) L.say('学習率が高いと、2人のプレイヤーは<b>行き過ぎて</b>、落ち着かずに互いの周りを回ることがあります。典型的な GAN の不安定さです。');
        else L.say('D（琥珀）は、データが本物だと考える場所で高くなります。生成器はDの傾きに従い、Dが「本物」と言う場所へ偽物をずらしていきます。');
      });
      reset();
    }
  };

  /* ===== 17. Gradient boosting: add trees to the residuals ===== */
  LABS['gradient-boosting'] = {
    title: '残差に対して、木を1本ずつ追加する',
    goal: '木の数と学習率を上げましょう。テスト誤差に注目します。下がった後、また上がってくることがあります。',
    h: 340,
    build: function (L) {
      var sx = H.map(0, 10, 50, 560), sy = H.map(-3.6, 4.4, 300, 20);
      var r = L.rand(31), tr = [], te = [];
      var truth = function (x) { return 2 * Math.sin(x * 0.9) + 0.25 * x - 1; };
      for (var i = 0; i < 40; i++) { var x = r() * 10; tr.push([x, truth(x) + H.gauss(r) * 0.55]); }
      for (i = 0; i < 80; i++) { x = r() * 10; te.push([x, truth(x) + H.gauss(r) * 0.55]); }
      var nT = L.slider({ label: '木の数', min: 0, max: 200, step: 1, value: 5 });
      var eta = L.slider({ label: '学習率 η', min: 0.05, max: 1, step: 0.05, value: 0.3, fmt: function (v) { return v.toFixed(2); } });
      var depth = L.select({ label: '木のサイズ', options: [[1, 'スタンプ（分割1回）'], [2, '深さ2']], value: 1 });
      var oTr = L.out('学習MSE'), oTe = L.out('テストMSE');
      L.svg('line', { x1: 50, x2: 560, y1: sy(0), y2: sy(0), style: H.grid });
      tr.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 6, fill: L.color('blue'), style: 'stroke:var(--surface);stroke-width:1.5' }); });
      var predL = L.svg('path', { fill: 'none', stroke: L.color('red'), 'stroke-width': 3 });
      var lastL = L.svg('path', { fill: 'none', stroke: L.color('amber'), 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
      T(L, 50, 330, '赤：アンサンブル · 琥珀の破線：最新の木', { size: 14, cls: 'lab-dim' });
      var cx = H.map(0, 200, 600, 780), cy = H.map(0, 3, 300, 40);
      T(L, 600, 30, 'MSEと木の数', { size: 14, cls: 'lab-dim' });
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
        L.say(n === 0 ? '木がない状態では、モデルは平均を予測するだけです。新しい木はそれぞれ、アンサンブルがまだ間違えている<b>残差</b>に当てはめられます。'
          : n > bestN + 15 && te0 > curves.te[bestN] * 1.1 ? 'テスト誤差が最小だったのは <b>' + bestN + ' 本の木</b>のときです。今は後の木がノイズに合わせています。早期終了（または小さな η）で解決します。'
            : '木 ' + n + ' （琥珀色）が残りの誤差を補正します。倍率は η = ' + eta.value.toFixed(2) + '。η が小さいほど木は多く必要ですが、たいてい汎化性能は上がります。');
      });
    }
  };

  /* ===== 18. Regularization: polynomial degree vs L2 penalty ===== */
  LABS['regularization'] = {
    title: '曲線を過学習させてから、L2で抑え込む',
    goal: '曲線がすべての点をくぐり抜けてうねるまで多項式の次数を上げ、その後でλを増やします。',
    h: 340,
    build: function (L) {
      var sx = H.map(-1, 1, 50, 520), sy = H.map(-2, 2, 300, 20);
      var r = L.rand(19), tr = [], te = [];
      var truth = function (x) { return Math.sin(Math.PI * x) * 0.9 + 0.2 * x; };
      for (var i = 0; i < 12; i++) { var x = -0.95 + i * 1.9 / 11 + (r() - 0.5) * 0.08; tr.push([x, truth(x) + H.gauss(r) * 0.25]); }
      for (i = 0; i < 60; i++) { x = r() * 2 - 1; te.push([x, truth(x) + H.gauss(r) * 0.25]); }
      var deg = L.slider({ label: '多項式の次数', min: 1, max: 11, step: 1, value: 3 });
      var lam = L.slider({ label: 'L2ペナルティ λ', min: -8, max: 1, step: 0.25, value: -8, fmt: function (v) { return v <= -8 ? '0' : '10^' + v.toFixed(2).replace(/\.?0+$/, ''); } });
      var oTr = L.out('学習MSE'), oTe = L.out('テストMSE'), oW = L.out('‖w‖（重みの大きさ）');
      L.svg('line', { x1: 50, x2: 520, y1: sy(0), y2: sy(0), style: H.grid });
      te.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 4, fill: 'none', stroke: L.color('muted'), 'stroke-width': 1.5, opacity: 0.6 }); });
      tr.forEach(function (p) { L.svg('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 7, fill: L.color('blue'), style: 'stroke:var(--surface);stroke-width:2' }); });
      var curve = L.svg('path', { fill: 'none', stroke: L.color('red'), 'stroke-width': 3 });
      T(L, 50, 330, '塗りつぶし：学習点 · 白抜き：未知のテスト点', { size: 14, cls: 'lab-dim' });
      T(L, 560, 30, '重みの大きさ |wⱼ|（対数）', { size: 14, cls: 'lab-dim' });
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
        L.say(D >= 8 && l < 1e-5 ? '<b>過学習：</b>次数 ' + D + ' の曲線がすべての学習点を通ります（学習 MSE ' + f(mtr, 3) + '）。巨大で打ち消し合う重みを使い、テスト点は外します。λ を上げましょう。'
          : l > 0.05 ? 'λが大きすぎて重みがゼロに押しつぶされ、曲線は<b>未学習</b>になります。'
            : D >= 8 ? '<b>L2 の効果：</b>λ·Σw² で大きな重みが高くつくため、同じ次数' + D + ' のモデルでもなめらかなままです。テスト MSE ' + f(mte, 3) + '.'
              : D <= 2 ? '単純すぎます。次数' + D + ' の曲線はデータのように曲がれません（未学習）。' : '妥当な当てはまりです。次数11、λ = 0を試してみましょう。');
      });
    }
  };

  /* ===== 19. Diffusion: the forward noising process ===== */
  LABS['diffusion'] = {
    title: '形をノイズで消し、そして元に戻す',
    goal: 'タイムステップtをドラッグします。線形とコサインのノイズスケジュールを比べてから、「生成」を押して、逆向きの過程を実行しましょう。',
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
      var t = L.slider({ label: 'タイムステップ t', min: 0, max: TT, step: 10, value: 0 });
      var sched = L.select({ label: 'ノイズスケジュール', options: [['linear', '線形'], ['cosine', 'コサイン']], value: 'linear' });
      var err = L.slider({ label: 'ノイズ予測の誤差', min: 0, max: 1, step: 0.05, value: 0, fmt: function (v) { return Math.round(v * 100) + '%'; } });
      var oA = L.out('ᾱₜ（残った信号）'), oS = L.out('信号 : ノイズ');
      L.svg('rect', { x: 20, y: 15, width: 380, height: 310, rx: 10, style: 'fill:none;stroke:var(--line)' });
      var dots = []; for (i = 0; i < NP; i++) dots.push(L.svg('circle', { r: 4.5, fill: L.color('red'), opacity: 0.85 }));
      var px = H.map(0, TT, 450, 770), py = H.map(0, 1, 300, 40);
      T(L, 450, 30, 'ᾱₜ = 元の画像が残っている割合', { size: 14, cls: 'lab-dim' });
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
      L.button('生成（逆向き）', function () { t.set(TT); genFrom = TT; running = true; L.update(); }, { primary: true });
      L.button('新しいノイズ', function () { eps = eps.map(function () { return [H.gauss(r), H.gauss(r)]; }); L.update(); });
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
        L.say(t.value === 0 ? (genFrom !== null ? (err.value > 0.3 ? '生成はできましたが、<b>雑なノイズ予測器</b>では、ぼやけてにじんだ形になります。学習によってε̂が正確になります。' : '<b>生成完了：</b>t を1000から0へ進め、各ステップで予測ノイズを取り除くと、きれいな形が戻ります。') : 'xₜ = √ᾱₜ · x₀ + √(1 − ᾱₜ) · ε。t = 0ではクリーンなデータです。')
          : ab < 0.02 ? 't = ' + t.value + ' では形はほとんど残っていません（ᾱ = ' + f(ab, 3) + '）。純粋なガウスノイズで、生成の出発点です。'
            : 't = ' + t.value + ' では、線形スケジュールは信号の ' + Math.round(lin * 100) + '% を残し、コサインは ' + Math.round(cos * 100) + '% を残します。コサインは情報をより<b>均等</b>に壊すため、純粋なノイズに無駄になるステップが減ります。');
      });
    }
  };
})();
