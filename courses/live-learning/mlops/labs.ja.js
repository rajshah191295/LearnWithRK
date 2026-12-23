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
    title: '実際のデータをずらして、ドリフトのスコアを見よう',
    goal: '実際の特徴量の平均とばらつきを学習時からずらします。PSIが0.25を超えたら、たいていは再学習のサインです。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var mu = L.slider({ label: '実際の平均のずれ', min: -2, max: 2, step: 0.1, value: 0.4, fmt: function (v) { return (v > 0 ? '+' : '') + v.toFixed(1) + ' σ'; } });
      var sd = L.slider({ label: '実際のばらつき', min: 0.5, max: 2, step: 0.05, value: 1, fmt: function (v) { return '×' + v.toFixed(2); } });
      var oP = L.out('PSI'), oS = L.out('ステータス'), oA = L.out('推定精度'), oK = L.out('最も変化が大きいビン');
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
        K.R(x0, 22, 14, 14, { f: blue, s: 'none', rx: 3 }); K.T(x0 + 20, 34, '学習データ', { fs: 14 });
        K.R(x0 + 150, 22, 14, 14, { f: amber, s: 'none', rx: 3 }); K.T(x0 + 170, 34, '実際のデータ（直近24時間）', { fs: 14 });
        /* PSI gauge */
        var gx = 500, gw = 260, f = Math.min(1, psi / 0.5);
        K.R(gx, 22, gw, 16, { f: 'var(--surface-2)', s: 'none', rx: 8 });
        K.R(gx, 22, gw * 0.2, 16, { f: green, fo: 0.35, s: 'none', rx: 8 }); K.R(gx + gw * 0.2, 22, gw * 0.3, 16, { f: amber, fo: 0.35, s: 'none', rx: 0 }); K.R(gx + gw * 0.5, 22, gw * 0.5, 16, { f: red, fo: 0.35, s: 'none', rx: 8 });
        K.C(gx + gw * f, 30, 10, { f: psi > 0.25 ? red : psi > 0.1 ? amber : green });
        K.T(gx, 60, '0', { fs: 14, c: MUTED }); K.T(gx + gw * 0.2, 60, '0.1', { a: 'middle', fs: 14, c: MUTED }); K.T(gx + gw * 0.5, 60, '0.25', { a: 'middle', fs: 14, c: MUTED }); K.T(gx + gw, 60, '0.5+', { a: 'end', fs: 14, c: MUTED });
        K.T(400, 300, 'PSI = ビンごとの Σ (実際の% − 学習の%) · ln(実際の% / 学習の%)', { a: 'middle', fs: 14, c: MUTED });
        var acc = 0.92 - 0.11 * Math.min(1, Math.abs(mu.value) / 1.5) - 0.06 * Math.abs(Math.log(sd.value));
        oP.set(psi.toFixed(3), psi > 0.25 ? 'bad' : psi > 0.1 ? 'warn' : 'good');
        oS.set(psi > 0.25 ? '再学習' : psi > 0.1 ? '要監視' : '安定', psi > 0.25 ? 'bad' : psi > 0.1 ? 'warn' : 'good');
        oA.set((acc * 100).toFixed(1) + '%'); oK.set((big * 100).toFixed(1) + ' ポイント');
        L.say(psi > 0.25 ? '大きなドリフト (PSI ' + psi.toFixed(2) + '): モデルは学習データと異なる入力を見ています。最近のデータで<b>アラートを出して再学習</b>しましょう。'
          : psi > 0.1 ? '中程度のドリフト。詳しく見る価値はありますが、まだ対応は不要です。'
            : '実際のデータは学習データに似ています。モデルの精度は保たれるはずです。');
      });
    }
  };

  /* ======================= Canary rollout ======================= */
  LABS['canary-deployment'] = {
    title: 'カナリアはどのくらいの大きさにすべき？',
    goal: '新モデルに割り当てるトラフィックの割合と、実際にどれだけ悪いかを設定します。検出までの時間と、被害を受けるユーザー数を見比べましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var pct = L.slider({ label: 'カナリアのトラフィック割合', min: 1, max: 50, value: 5, fmt: function (v) { return v + '%'; } });
      var bad = L.slider({ label: '新モデルのエラー率（実際の値）', min: 1.2, max: 6, step: 0.1, value: 2, fmt: function (v) { return v.toFixed(1) + '%'; } });
      var rate = L.slider({ label: '1分あたりのリクエスト数', min: 100, max: 20000, step: 100, value: 2000 });
      var oT = L.out('検出までの時間'), oU = L.out('返してしまった悪い回答'), oN = L.out('カナリアのサンプル数'), oR = L.out('100%の場合の影響');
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
        K.T(x1, y0 + 40, 'カナリアの割合 →', { a: 'end', fs: 14, c: MUTED });
        K.P(d, { s: blue, sw: 3 });
        K.T(x0, 24, '悪いモデルが見つかるまでの分数（対数スケール）', { fs: 14, w: 700, c: blue });
        K.C(X(pct.value), Yt(mins), 10, { f: red });
        K.T(X(pct.value) + (pct.value > 40 ? -14 : 14), Yt(mins) - 12, mins < 60 ? mins.toFixed(1) + ' 分' : (mins / 60).toFixed(1) + ' h', { a: pct.value > 40 ? 'end' : 'start', fs: 15, w: 800, c: red });
        oT.set(mins < 60 ? mins.toFixed(1) + ' 分' : (mins / 60).toFixed(1) + ' h', mins < 15 ? 'good' : mins < 120 ? 'warn' : 'bad');
        oU.set(Math.round(harmed) + ' 件多い'); oN.set(Math.round(n).toLocaleString());
        oR.set(Math.round(rate.value * mins * (p1 - p0)) + ' 件多い', 'bad');
        L.say('エラー率 ' + (p1 * 100).toFixed(1) + '% と 1% を見分けるには、約<b>' + Math.round(n).toLocaleString() + '</b>件のカナリアリクエストが必要です。トラフィックの分け方は関係ありません。つまり、どちらでも約<b>' + Math.round(harmed) + '</b>件の誤った回答が余分に出ます。カナリアを大きくすると<b>早く</b>結論が出るだけです。小さくすると、モデルが<i>はるかに</i>悪い場合の被害を抑えられます。');
      });
    }
  };

  /* ======================= Model serving: dynamic batching ======================= */
  LABS['model-serving'] = {
    title: '動的バッチ処理で、レイテンシとスループットを交換する',
    goal: 'バッチサイズとトラフィックを変えてみましょう。バッチ処理でGPUは効率的になりますが、リクエストはバッチが埋まるまで待たされます。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var bs = L.slider({ label: '最大バッチサイズ', min: 1, max: 64, value: 8 });
      var wait = L.slider({ label: 'バッチが埋まるまでの最大待ち時間', min: 1, max: 50, value: 10, fmt: function (v) { return v + ' ms'; } });
      var rps = L.slider({ label: '受信リクエスト / 秒', min: 50, max: 3000, step: 50, value: 600 });
      var oL = L.out('平均レイテンシ'), oC = L.out('GPUの処理能力'), oU = L.out('GPU使用率'), oB = L.out('バッチの平均充填率');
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
        var panels = [['リクエストごとのレイテンシ（ms）', function (s) { return Math.min(s.lat, 200); }, 200, red], ['最大スループット（リクエスト/秒）', function (s) { return s.cap; }, 2000, teal]];
        panels.forEach(function (p, k) {
          var x0 = 60 + k * 380, x1 = x0 + 320, y0 = 250, y1 = 50, d = '';
          var X = function (b) { return x0 + (b - 1) / 63 * (x1 - x0); }, Y = function (v) { return y0 - Math.min(v, p[2]) / p[2] * (y0 - y1); };
          K.Ln(x0, y0, x1, y0, { s: MUTED, sw: 1.5 }); K.Ln(x0, y0, x0, y1, { s: MUTED, sw: 1.5 });
          K.T(x0, 34, p[0], { fs: 14, w: 800, c: p[3] });
          K.T(x0 - 6, y1 + 5, p[2], { a: 'end', fs: 14, c: MUTED }); K.T(x0 - 6, y0, '0', { a: 'end', fs: 14, c: MUTED });
          [1, 16, 32, 64].forEach(function (b) { K.T(X(b), y0 + 20, b, { a: 'middle', fs: 14, c: MUTED }); });
          K.T(x1, y0 + 40, 'バッチサイズ →', { a: 'end', fs: 14, c: MUTED });
          for (var b = 1; b <= 64; b++) { var s = stats(b); d += (d ? ' L ' : 'M ') + X(b).toFixed(1) + ' ' + Y(p[1](s)).toFixed(1); }
          K.P(d, { s: p[3], sw: 3 });
          if (k === 1) { K.Ln(x0, Y(rps.value), x1, Y(rps.value), { s: amber, sw: 2, d: '6 4' }); K.T(x1, Y(rps.value) - 8, '受信リクエスト', { a: 'end', fs: 14, w: 700, c: amber }); }
          var cur = stats(bs.value);
          K.C(X(bs.value), Y(p[1](cur)), 9, { f: p[3] });
        });
        var s = stats(bs.value), over = s.busy >= 1;
        oL.set(over ? '無制限に増加' : s.lat.toFixed(1) + ' ms', over ? 'bad' : s.lat < 30 ? 'good' : 'warn');
        oC.set(Math.round(s.cap) + ' /s', over ? 'bad' : ''); oU.set(Math.min(100, Math.round(s.busy * 100)) + '%'); oB.set(s.b.toFixed(1));
        L.say(over ? 'GPU が追いつきません。バッチサイズ ' + bs.value + ' (' + Math.round(s.cap) + ' req/s が上限）。キューは増え続けます。<b>バッチサイズを上げましょう。</b>'
          : bs.value === 1 ? 'バッチ 1 では、リクエストごとに GPU の固定オーバーヘッド 8 ms がかかります。負荷が軽いときのレイテンシは最小ですが、スループットは低くなります。'
            : 'バッチ処理は GPU の固定オーバーヘッドを ' + s.b.toFixed(1) + ' 件のリクエストで分け合います。レイテンシ ' + s.lat.toFixed(1) + ' ms、処理能力 ' + Math.round(s.cap) + ' req/s。');
      });
    }
  };

  /* ======================= Distributed training ======================= */
  LABS['distributed-training'] = {
    title: 'GPUを増やして、データ並列のスケーリングがどこで崩れるか見よう',
    goal: 'GPUの数を増やします。毎ステップ、すべてのGPUが勾配全体をall-reduceする必要があるため、どこまでスケールできるかはネットワークで決まります。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var N = L.slider({ label: 'GPU数', min: 1, max: 128, value: 16 });
      var size = L.select({ label: 'モデルサイズ', options: [[0.35, '350 M'], [1.3, '1.3 B'], [7, '7 B']], value: 1.3 });
      var net = L.select({ label: '相互接続', options: [[16, 'PCIe 16 GB/s'], [100, 'IB 100 GB/s'], [450, 'NVLink 450 GB/s']], value: 100 });
      var oS = L.out('高速化'), oE = L.out('効率化'), oT = L.out('学習時間'), oC = L.out('通信の割合');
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
        K.T(x1, y0 + 40, 'GPU数（対数スケール）→', { a: 'end', fs: 14, c: MUTED });
        K.P('M ' + X(1) + ' ' + Y(1) + ' L ' + X(MX) + ' ' + Y(MX), { s: 'var(--line-strong)', sw: 2, d: '6 5' });
        K.T(X(64) - 10, Y(64) - 10, '理想的なスケーリング', { a: 'end', fs: 14, c: MUTED });
        var d = ''; for (var n = 1; n <= MX; n++) { var m = model(n); d += (d ? ' L ' : 'M ') + X(n).toFixed(1) + ' ' + Y(m.sp).toFixed(1); }
        K.P(d, { s: teal, sw: 3.5 });
        var cur = model(N.value);
        K.C(X(N.value), Y(cur.sp), 10, { f: red });
        var eff = cur.sp / N.value;
        oS.set(cur.sp.toFixed(1) + '×'); oE.set(Math.round(eff * 100) + '%', eff > 0.8 ? 'good' : eff > 0.5 ? 'warn' : 'bad');
        oT.set((BASE_H / cur.sp).toFixed(1) + ' h'); oC.set(Math.round(cur.comm * 100) + '%', cur.comm > 0.5 ? 'bad' : '');
        L.say(N.value === 1 ? 'GPU 1つ：通信なし、学習に400時間。'
          : eff > 0.8 ? 'ほぼ線形: GPU あたりの計算量が all-reduce をまだ大きく上回っています。 ' + N.value + ' GPU → ' + cur.sp.toFixed(1) + '× 速くなります。'
            : '通信が各ステップの<b>' + Math.round(cur.comm * 100) + '%</b>を占めています。GPU を増やしても速くならず、コストが増えるだけです。より速いインターコネクト、大きなバッチ、勾配圧縮が役立ちます。');
      });
    }
  };

  /* ======================= Model optimization ======================= */
  LABS['model-optimization'] = {
    title: '本番向けにモデルを小さくしよう',
    goal: '精度（ビット幅）を下げ、重みを枝刈りし、蒸留も試します。サイズ、レイテンシ、精度を見ましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var prec = L.select({ label: '重みの保存形式', options: [[32, 'FP32'], [16, 'FP16'], [8, 'INT8'], [4, 'INT4']], value: 32 });
      var prune = L.slider({ label: '枝刈りした重み', min: 0, max: 90, step: 5, value: 0, fmt: function (v) { return v + '%'; } });
      var dist = L.check({ label: '4分の1の生徒モデルに蒸留', value: false });
      var oS = L.out('モデルサイズ'), oL = L.out('レイテンシ'), oA = L.out('正解率'), oF = L.out('2 GBのスマホの予算に収まる？');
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
        K.T(x1, y0 + 40, 'レイテンシ（対数）→ ← 速い', { a: 'end', fs: 14, c: MUTED });
        K.T(x0, 26, '精度', { fs: 14, w: 700, c: MUTED });
        /* every combination as faint dots: the trade-off space */
        [32, 16, 8, 4].forEach(function (b) { [0, 30, 60, 90].forEach(function (pr) { [false, true].forEach(function (ds) { var e = est(b, pr, ds); K.C(X(e.lat), Y(e.acc), 5, { f: '#8A7A70', sw: 0 }); }); }); });
        var base = est(32, 0, false), cur = est(+prec.value, prune.value, dist.value);
        K.C(X(base.lat), Y(base.acc), 9, { f: blue }); K.T(X(base.lat) - 14, Y(base.acc) + 5, '元のFP32', { a: 'end', fs: 14, w: 700, c: blue });
        K.Ln(X(base.lat), Y(base.acc), X(cur.lat), Y(cur.acc), { s: red, sw: 2, d: '5 4' });
        K.C(X(cur.lat), Y(cur.acc), 11, { f: red });
        var fits = cur.mb < 2000;
        oS.set(cur.mb >= 1000 ? (cur.mb / 1000).toFixed(2) + ' GB' : Math.round(cur.mb) + ' MB', fits ? 'good' : 'bad');
        oL.set(cur.lat.toFixed(0) + ' ms'); oA.set(cur.acc.toFixed(1) + '%', ACC - cur.acc < 1 ? 'good' : ACC - cur.acc < 3 ? 'warn' : 'bad'); oF.set(fits ? 'はい' : 'いいえ', fits ? 'good' : 'bad');
        L.say(prune.value >= 70 ? '強い枝刈りは正解率を大きく下げます（' + cur.acc.toFixed(1) + '%）。枝刈りは控えめに行い、その後にファインチューニングするのが最適です。'
          : +prec.value === 4 ? 'INT4はFP32の8分の1のサイズですが、精度が約2ポイント下がります。多くのアプリには十分ですが、自分のケースで測りましょう。'
            : +prec.value === 8 ? '<b>INT8</b>が最適なバランスです：4分の1のサイズ、約3倍速く、精度はほぼ変わりません。'
              : '灰色の点はすべての組み合わせです。あなたは<b>精度とレイテンシのトレードオフ</b>上の1点を選んでいます。');
      });
    }
  };
  /* ======================= ML lifecycle: keep the loop running ======================= */
  LABS['ml-lifecycle'] = {
    title: '放置したモデルは劣化します。ループはどのくらいの頻度で回すべきでしょう？',
    goal: '世界がどれだけ速くドリフトするかと、再学習の方針を設定します。24か月分をシミュレーションします。精度は劣化し、各再学習はデプロイするために0.90のゲートを通る必要があります。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var drift = L.slider({ label: 'ドリフト（月ごとの精度低下）', min: 0, max: 2, step: 0.1, value: 0.6, fmt: function (v) { return v.toFixed(1) + ' ポイント'; } });
      var pol = L.select({ label: '再学習の方針', options: [['never', 'しない（ノートブック）'], ['q', '3か月ごと'], ['m', '毎月'], ['alert', '監視がアラートを出したとき']], value: 'never' });
      var gate = L.slider({ label: 'デプロイゲート（最低精度）', min: 0.85, max: 0.93, step: 0.005, value: 0.9, fmt: function (v) { return v.toFixed(3); } });
      var oA = L.out('平均精度'), oB = L.out('ゲートを下回った月数'), oR = L.out('再学習の回数'), oC = L.out('計算コスト');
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
        K.T(x1, y0 + 44, '本番稼働からの月数 →', { a: 'end', fs: 14, c: MUTED });
        K.R(x0, Y(gate.value), x1 - x0, y0 - Y(gate.value), { f: c('red'), fo: 0.08, s: 'none', rx: 0 });
        K.Ln(x0, Y(gate.value), x1, Y(gate.value), { s: c('red'), sw: 2, d: '6 5' });
        K.T(x1 - 4, Y(gate.value) + 18, 'ゲート ' + gate.value.toFixed(3), { a: 'end', fs: 14, w: 700, c: c('red') });
        marks.forEach(function (mk) { K.Ln(X(mk[0]), y1, X(mk[0]), y0, { s: mk[1] ? c('green') : c('amber'), sw: 1.5, d: '3 4', op: 0.8 }); });
        var d = ser.map(function (v, m) { return (m ? 'L ' : 'M ') + X(m).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ');
        K.P(d, { s: c('blue'), sw: 3 });
        ser.forEach(function (v, m) { K.C(X(m), Y(v), 4, { f: v < gate.value ? c('red') : c('blue'), sw: 1 }); });
        K.T(x0 + 6, y1 - 12, '実際の精度（青）· 緑の破線 = 再学習をデプロイ · 黄 = ゲートで再学習を却下', { fs: 14, c: MUTED });
        var avg = sum / ser.length;
        oA.set(avg.toFixed(3), avg >= gate.value ? 'good' : avg >= gate.value - 0.03 ? 'warn' : 'bad');
        oB.set(below + ' / 25', below === 0 ? 'good' : below < 6 ? 'warn' : 'bad');
        oR.set(String(runs)); oC.set('$' + (runs * COST).toLocaleString(), runs > 12 ? 'warn' : '');
        L.say(pol.value === 'never' ? (drift.value === 0 ? 'ドリフトがなければノートブックのモデルは保たれますが、現実ではまれです。' : 'ノートブックのモデルは一度学習しただけで、<b>気づかないうちに劣化</b>します: ' + below + ' か月（25か月中）ゲートを下回っても、誰も気づきません。')
          : pol.value === 'alert' ? '監視により、必要なときだけ再学習します。<b>' + runs + ' 回の実行</b>で正解率をゲート以上に保てます。ライフサイクルが閉ループになっています。'
            : below > 0 ? 'このドリフトには固定スケジュールでは遅すぎます: ' + below + ' か月がゲートを下回りました。もっと頻繁に、またはアラート時に再学習しましょう。'
              : '固定スケジュールでも機能しますが、何も変わらないときでも<b>' + runs + ' 回の学習</b>がかかります。「監視がアラートを出したとき」と比べてみましょう。');
      });
    }
  };

  /* ======================= Experiment tracking: log every run ======================= */
  LABS['experiment-tracking'] = {
    title: '実験を行い、最良の結果にどうたどり着いたかを覚えておこう',
    goal: '学習率とバッチサイズを選び、実行を記録します。パラメータの記録をオフにすると、何が再現できなくなるか確かめましょう。',
    h: 340,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var lr = L.slider({ label: '学習率（対数スケール）', min: -4, max: -0.5, step: 0.25, value: -2, fmt: function (v) { var x = Math.pow(10, v); return x < 0.001 ? x.toExponential(1) : String(+x.toPrecision(2)); } });
      var bs = L.select({ label: 'バッチサイズ', options: [[16, '16'], [32, '32'], [64, '64'], [128, '128']], value: 32 });
      var logP = L.check({ label: 'パラメータを記録（mlflow.log_param）', value: true });
      var runs = [];
      /* toy response surface: best near lr 0.01 and batch 32-64; small seeded noise per run */
      var score = function (l, b, n) {
        var r = L.rand(n * 97 + 13)();
        return 0.915 - 0.035 * Math.pow(l + 2, 2) - 0.004 * Math.pow(Math.log2(b) - 5.5, 2) + (r - 0.5) * 0.008;
      };
      var add = function (l, b, logged) { var n = runs.length + 1; runs.push({ n: n, lr: l, bs: b, acc: score(l, b, n), logged: logged }); if (runs.length > 8) runs.shift(); };
      add(-1, 32, true); add(-2, 32, true); add(-3, 64, true);
      L.button('実行して記録', function () { add(lr.value, +bs.value, logP.value); L.update(); }, { primary: true });
      L.button('実行を消去', function () { runs = []; L.update(); });
      var oN = L.out('記録した実行'), oB = L.out('最良のval_acc'), oP = L.out('最良のlr / バッチ'), oR = L.out('再現可能');
      var fmtLr = function (v) { var x = Math.pow(10, v); return x < 0.001 ? x.toExponential(1) : String(+x.toPrecision(2)); };
      L.on(function () {
        g.innerHTML = '';
        var best = null; runs.forEach(function (r) { if (!best || r.acc > best.acc) best = r; });
        var cols = [[40, 'run'], [130, 'lr'], [250, 'batch'], [360, 'val_acc']];
        K.T(40, 34, 'mlflow runs — 実験 "churn"', { fs: 15, w: 800 });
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
        if (!runs.length) K.T(400, 180, 'まだ実行がありません。「実行して記録」を押してください。', { a: 'middle', fs: 16, c: MUTED });
        var lost = runs.filter(function (r) { return !r.logged; }).length;
        oN.set(String(runs.length) + (runs.length === 8 ? ' (直近8件)' : ''));
        oB.set(best ? best.acc.toFixed(3) : '–', best && best.acc > 0.9 ? 'good' : '');
        oP.set(best ? (best.logged ? sm(fmtLr(best.lr) + ' / ' + best.bs) : '不明！') : '–', best && !best.logged ? 'bad' : '');
        oR.set((runs.length - lost) + ' / ' + runs.length, lost ? 'bad' : 'good');
        L.say(best && !best.logged ? '最良のモデルに<b>パラメータの記録がありません</b>。自信を持って再構築、説明、登録することができません。すべて記録しましょう。'
          : lost ? lost + ' 件の実行でパラメータが失われました。メトリクスだけでは結果を再現できません。'
            : best && best.acc > 0.91 ? 'これまでの最良: run #' + best.n + '。パラメータ、メトリクス、モデルが記録されているので、<code>search_runs</code> で見つけて<b>登録</b>できます。'
              : '各実行は、パラメータ、エポックごとの損失、val_accを記録します。学習率を0.01付近にして比べてみましょう。');
      });
    }
  };

  /* ======================= ML pipeline: automated gates ======================= */
  LABS['ml-pipeline'] = {
    title: '変更をパイプラインに流すと、どのゲートで止まる？',
    goal: 'ユニットテストを壊す、データを汚す、モデルの品質を下げる、のいずれかを試します。各ステージは、前のステージを通過したときだけ実行されます。',
    h: 290,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var trig = L.select({ label: 'きっかけ', options: [['ci', 'git push（CI）'], ['ct', '新しいデータ（CT）']], value: 'ci' });
      var test = L.check({ label: 'ユニットテストが壊れている', value: false });
      var nulls = L.slider({ label: '新しいデータにnull値がある', min: 0, max: 10, step: 0.5, value: 0.5, fmt: function (v) { return v.toFixed(1) + '%'; } });
      var skip = L.check({ label: 'スキーマ検証をスキップ', value: false });
      var qual = L.slider({ label: 'クリーンなデータでのモデル品質', min: 0.84, max: 0.96, step: 0.005, value: 0.93, fmt: function (v) { return v.toFixed(3); } });
      var oR = L.out('結果'), oA = L.out('ホールドアウトの精度'), oS = L.out('実行したステージ');
      var MAXNULL = 2, TH = 0.9;
      L.on(function () {
        g.innerHTML = '';
        /* dirty rows hurt the model: −1.5 accuracy points per % of nulls that get through */
        var acc = qual.value - (skip.value ? nulls.value * 0.015 : 0);
        var st = [
          ['tests', 'unit tests', !test.value, 'test_features.py 失敗'],
          ['load', 'load data', true, ''],
          ['validate', 'schema', skip.value || nulls.value <= MAXNULL, nulls.value + '% 欠損 > ' + MAXNULL + '%'],
          ['train', 'train', true, ''],
          ['evaluate', 'evaluate', true, ''],
          ['gate', 'acc ≥ ' + TH.toFixed(2), acc >= TH, 'acc ' + acc.toFixed(3) + ' < ' + TH.toFixed(2)],
          ['register', 'register', true, ''],
          ['deploy', 'deploy', true, '']
        ];
        var failAt = -1; for (var i = 0; i < st.length; i++) if (!st[i][2]) { failAt = i; break; }
        var bw = 86, gap = 8, x0 = 22, y = 90;
        K.T(22, 40, trig.value === 'ci' ? 'トリガー：mainにコミットをプッシュ → CIがパイプライン全体を実行' : 'トリガー：新しいデータバッチが到着 → 継続的学習（CT）', { fs: 15, w: 700 });
        st.forEach(function (s, i) {
          var x = x0 + i * (bw + gap), state = failAt === -1 || i < failAt ? 'ok' : i === failAt ? 'fail' : 'skip';
          if (s[0] === 'validate' && skip.value) state = failAt !== -1 && i > failAt ? 'skip' : 'skipped';
          var col = state === 'ok' ? c('green') : state === 'fail' ? c('red') : state === 'skipped' ? c('amber') : 'var(--line)';
          K.R(x, y, bw, 64, { f: state === 'skip' ? 'var(--surface-2)' : col, fo: state === 'skip' ? 1 : 0.15, s: col, sw: 2 });
          K.T(x + bw / 2, y + 26, s[0], { a: 'middle', fs: 14, w: 800, c: state === 'skip' ? MUTED : 'var(--text)' });
          K.T(x + bw / 2, y + 48, state === 'ok' ? '✓' : state === 'fail' ? '✗ 停止' : state === 'skipped' ? 'スキップ！' : '—', { a: 'middle', fs: 15, w: 800, c: state === 'skip' ? MUTED : col });
          if (i < st.length - 1) K.Ln(x + bw, y + 32, x + bw + gap, y + 32, { s: 'var(--line-strong)', sw: 2 });
        });
        var msg = failAt === -1 ? 'すべてのゲートを通過 → モデルを登録してデプロイしました。' : '停止: “' + st[failAt][0] + '”: ' + st[failAt][3] + '。本番環境は最後の正常なバージョンを使い続けます。';
        K.R(22, 190, 756, 44, { f: failAt === -1 ? (skip.value && nulls.value > MAXNULL ? c('amber') : c('green')) : c('red'), fo: 0.12, s: 'none' });
        K.T(40, 218, msg, { fs: 15, w: 700 });
        K.T(22, 272, 'モデル: 正解率 = 品質 − 検証をすり抜けた欠損 1% ごとに 1.5 ポイント。ゲートのしきい値 ' + TH.toFixed(2) + '.', { fs: 14, c: MUTED });
        var ran = failAt === -1 ? st.length : failAt + 1;
        oR.set(failAt === -1 ? 'デプロイ済み' : '停止', failAt === -1 ? (skip.value && nulls.value > MAXNULL ? 'warn' : 'good') : 'bad');
        oA.set(failAt !== -1 && failAt < 5 ? '未測定' : acc.toFixed(3), acc >= TH ? 'good' : 'bad');
        oS.set(ran + ' / ' + st.length);
        L.say(failAt === 0 ? '壊れたコードは、高コストな学習の<b>前に</b>、数秒で見つかります。'
          : failAt === 2 ? '検証が汚れたバッチを却下しました。データソースを直しましょう。現行モデルは提供を続けます。'
            : failAt === 5 ? (skip.value && nulls.value > MAXNULL ? '検証を飛ばしたせいで汚れたデータが入り、モデルは悪化しました。救ったのは精度のゲートだけです。' : '新しいモデルは基準に達していません。ゲートがデプロイを拒否します。人の判断は不要です。')
              : skip.value && nulls.value > MAXNULL ? '<b>危険:</b> 汚れたデータが検証を素通りし、モデルはぎりぎりでゲートを通過しました。ゲートは何層もの守りです。すべて残しましょう。'
                : 'すべてのゲートを通過したので、パイプラインは新しいバージョンを登録してデプロイします。コードの変更（CI）も新しいデータ（CT）も、同じ経路です。');
      });
    }
  };

  /* ======================= Feature store: one definition, two stores ======================= */
  LABS['feature-store'] = {
    title: '学習・サービング間のスキューと未来のリーク',
    goal: '1人のユーザーの特徴量「直近7日間の注文数」です。2回計算するか1回だけにするか、学習時の結合が時間を考慮するかを選びます。',
    h: 312,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var def = L.select({ label: '特徴量の定義', options: [['once', 'ストアで1回だけ'], ['twice', '2回（SQL + Python）']], value: 'once' });
      var bug = L.slider({ label: 'Pythonのコピー：ウィンドウの長さ', min: 3, max: 14, step: 1, value: 7, fmt: function (v) { return v + ' 日'; } });
      var pit = L.check({ label: '学習用のポイントインタイム結合', value: true });
      var day = L.slider({ label: 'ラベルの日付（解約したか）', min: 8, max: 18, step: 1, value: 12, fmt: function (v) { return 'day ' + v; } });
      var oT = L.out('学習に使われた値'), oS = L.out('リアルタイムで提供された値'), oO = L.out('オフライン精度'), oN = L.out('オンライン精度');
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
        K.T(x0, 30, '1日あたりの注文数 — ユーザー1001', { fs: 15, w: 800 });
        ORD.forEach(function (v, i) {
          var d = i + 1, x = x0 + i * dx, inT = d > trainEnd - 7 && d <= trainEnd, inS = d > NOW - serveLen && d <= NOW;
          K.R(x + 4, y0 - v * 22, dx - 8, v * 22, { f: d > t ? c('purple') : c('blue'), fo: d > t ? 0.45 : 0.8, s: 'none', rx: 3 });
          K.T(x + dx / 2, y0 + 20, String(d), { a: 'middle', fs: 14, c: d === t ? c('red') : MUTED, w: d === t ? 800 : 400 });
          if (inT) K.R(x + 1, y0 + 30, dx - 2, 10, { f: pit.value ? c('green') : c('red'), s: 'none', rx: 2 });
          if (inS) K.R(x + 1, y0 + 46, dx - 2, 10, { f: serveLen === 7 ? c('teal') : c('amber'), s: 'none', rx: 2 });
        });
        var lx = x0 + (t - 0.5) * dx;
        K.Ln(lx + dx / 2, 46, lx + dx / 2, y0 + 4, { s: c('red'), sw: 2, d: '5 4' });
        K.T(lx + dx / 2 + 6, 62, 'ラベルの時点', { fs: 14, w: 700, c: c('red') });
        K.T(x0, y0 + 76, '学習のウィンドウ', { fs: 14, w: 700, c: pit.value ? c('green') : c('red') });
        K.T(x0 + 170, y0 + 76, 'サービングのウィンドウ（今日 = 20日目）', { fs: 14, w: 700, c: serveLen === 7 ? c('teal') : c('amber') });
        K.T(x0, y0 + 100, '紫の棒 = 未来。ラベルの時点では未知', { fs: 14, c: MUTED });
        /* illustrative accuracy model */
        var leak = !pit.value, skew = Math.abs(serveLen - 7);
        var off = 0.84 + (leak ? 0.09 : 0), on = 0.84 - (leak ? 0.05 : 0) - 0.012 * skew;
        K.R(520, y0 + 64, 260, 70, { f: 'var(--surface)', s: 'var(--line-strong)' });
        K.T(536, y0 + 90, 'オフライン ' + off.toFixed(2) + '  →  オンライン ' + on.toFixed(2), { fs: 15, w: 700 });
        K.T(536, y0 + 116, '差 ' + ((off - on) * 100).toFixed(0) + ' ポイント', { fs: 14, w: 800, c: off - on > 0.04 ? c('red') : c('green') });
        oT.set(trainVal + (leak ? ' (リーク)' : ''), leak ? 'bad' : 'good');
        oS.set(serveVal + (serveVal !== serveRef ? ' (≠ ' + serveRef + ')' : ''), serveVal !== serveRef || skew ? 'bad' : 'good');
        oO.set(off.toFixed(2), leak ? 'warn' : ''); oN.set(on.toFixed(2), off - on > 0.04 ? 'bad' : 'good');
        L.say(leak ? 'ポイントインタイム結合がないと、学習がラベルより<b>後</b>の注文を見てしまいます。オフラインの精度は良く見えても、本番では期待外れになります。'
          : skew ? '手書きの2つのコピーがずれました。サービングは<b>' + serveLen + '日間</b>のウィンドウ、学習は7日間のウィンドウを使っています。これが training–serving skew（学習とサービングのずれ）です。'
            : def.value === 'twice' ? '今は2つのコピーが一致しています。しかし、2つの定義はいずれずれていきます。フィーチャーストアなら定義を1つにできます。'
              : '定義は1つ、ストアは2つ。学習用には履歴（各ラベルの時点まで）、サービング用には最新値。オフライン ≈ オンライン。');
      });
    }
  };
})();
