/* Reinforcement Learning track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Every number is computed live from the learner's input; nothing is pre-recorded. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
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

  var softmax = function (a) { var m = Math.max.apply(null, a), e = a.map(function (v) { return Math.exp(v - m); }), z = sum(e); return e.map(function (v) { return v / z; }); };
  var ARROW = ['↑', '→', '↓', '←'], DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  /* gridworld: map strings, '#' wall, 'G' goal, 'P' pit, 'S' start */
  function World(rows) {
    var w = { W: rows[0].length, H: rows.length, cell: [], start: 0 };
    rows.forEach(function (r, y) { r.split('').forEach(function (ch, x) { w.cell.push(ch === 'S' ? '.' : ch); if (ch === 'S') w.start = y * w.W + x; }); });
    w.term = function (s) { return w.cell[s] === 'G' || w.cell[s] === 'P'; };
    w.move = function (s, a) {
      var x = s % w.W + DX[a], y = Math.floor(s / w.W) + DY[a];
      if (x < 0 || y < 0 || x >= w.W || y >= w.H || w.cell[y * w.W + x] === '#') return s;
      return y * w.W + x;
    };
    return w;
  }
  function drawGrid(K, g, w, x0, y0, cs, o) {
    o = o || {};
    for (var s = 0; s < w.W * w.H; s++) {
      var x = x0 + (s % w.W) * cs, y = y0 + Math.floor(s / w.W) * cs, ch = w.cell[s], fill = 'var(--surface)', op = 1;
      if (ch === '#') fill = 'var(--line-strong)';
      else if (ch === 'G') { fill = C.green; op = 0.85; }
      else if (ch === 'P') { fill = C.red; op = 0.85; }
      else if (o.heat) { var v = o.heat(s); if (v != null) { fill = v >= 0 ? C.green : C.red; op = Math.min(0.75, Math.abs(v) * 0.75); } }
      var r = K.r(g, x + 1, y + 1, cs - 2, cs - 2, fill, { rx: 6, op: op });
      if (ch === '.') { K.r(g, x + 1, y + 1, cs - 2, cs - 2, 'none', { rx: 6, stroke: LINE, sw: 1 }).style.fill = 'none'; }
      if (o.onCell) { r.style.cursor = 'pointer'; r.addEventListener('pointerdown', (function (ss) { return function () { o.onCell(ss); }; })(s)); llKey(r, 'cell' + s, 'セル ' + s, (function (ss) { return function () { o.onCell(ss); }; })(s)); }
      if (ch === 'G') K.t(g, x + cs / 2, y + cs / 2 + 6, o.gl || '+1', { a: 'middle', fs: 16, w: 800, fill: '#fff' });
      if (ch === 'P') K.t(g, x + cs / 2, y + cs / 2 + 6, o.pl || '−1', { a: 'middle', fs: 16, w: 800, fill: '#fff' });
      if (ch === '.' && o.label) { var lb = o.label(s); if (lb) K.t(g, x + cs / 2, y + cs / 2 + (o.arrow ? 16 : 6), lb, { a: 'middle', fs: 14, mono: true, w: 700 }); }
      if (ch === '.' && o.arrow) { var a = o.arrow(s); if (a != null) K.t(g, x + cs / 2, y + cs / 2 + (o.label ? -2 : 7), ARROW[a], { a: 'middle', fs: 20, w: 800, fill: C.purple }); }
    }
  }
  function lineChart(K, g, x0, y0, w, h, series, o) {
    /* series: [{ v: [...], c: colour, dash }] ; o: { min, max, label, ref } */
    o = o || {};
    var all = []; series.forEach(function (s) { all = all.concat(s.v); });
    var mn = o.min != null ? o.min : Math.min.apply(null, all.concat([0])), mx = o.max != null ? o.max : Math.max.apply(null, all.concat([1]));
    if (mx === mn) mx = mn + 1;
    var n = Math.max(2, o.n || Math.max.apply(null, series.map(function (s) { return s.v.length; })));
    var sx = function (i) { return x0 + i / (n - 1) * w; }, sy = function (v) { return y0 + h - (Math.min(mx, Math.max(mn, v)) - mn) / (mx - mn) * h; };
    K.l(g, x0, y0 + h, x0 + w, y0 + h, MUTED, { sw: 1.5 }); K.l(g, x0, y0, x0, y0 + h, MUTED, { sw: 1.5 });
    if (o.ref != null) K.l(g, x0, sy(o.ref), x0 + w, sy(o.ref), MUTED, { sw: 1.5, dash: '5 5' });
    series.forEach(function (s) {
      if (s.v.length < 2) return;
      K.p(g, s.v.map(function (v, i) { return (i ? 'L' : 'M') + sx(i).toFixed(1) + ' ' + sy(v).toFixed(1); }).join(''), s.c, { sw: 2.5, dash: s.dash });
    });
    if (o.label) K.t(g, x0, y0 - 10, o.label, { fs: 14, w: 700, fill: MUTED });
    K.t(g, x0 - 6, y0 + 5, o.fmt ? o.fmt(mx) : String(+mx.toFixed(2)), { a: 'end', fs: 14, fill: MUTED });
    K.t(g, x0 - 6, y0 + h + 4, o.fmt ? o.fmt(mn) : String(+mn.toFixed(2)), { a: 'end', fs: 14, fill: MUTED });
    if (o.xl) K.t(g, x0 + w, y0 + h + 20, o.xl, { a: 'end', fs: 14, fill: MUTED });
    return { sx: sx, sy: sy };
  }
  var smooth = function (a, k) { return a.map(function (_, i) { var s = a.slice(Math.max(0, i - k + 1), i + 1); return mean(s); }); };
  var argmax = function (a) { var b = 0; for (var i = 1; i < a.length; i++) if (a[i] > a[b]) b = i; return b; };

  /* ---------------- 1. Agent–environment loop: you are the agent ---------------- */
  LABS['rl-loop'] = {
    title: 'エージェントになってみよう',
    goal: '矢印ボタン（または隣のセルをタップ）を使います。ステップごとに、環境が新しい状態と報酬を返します。',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var w = World(['....G', '.#.P.', '.#...', '.....', 'S....']);
      var gam = L.slider({ label: '割引率 γ', min: 0.5, max: 1, step: 0.01, value: 0.9, fmt: function (v) { return v.toFixed(2); } });
      var cost = L.slider({ label: 'ステップごとの報酬', min: -1, max: 0, step: 0.1, value: -0.1, fmt: function (v) { return v.toFixed(1); } });
      var slip = L.slider({ label: 'スリップ確率（ランダムな移動）', min: 0, max: 0.5, step: 0.05, value: 0, fmt: function (v) { return Math.round(v * 100) + '%'; } });
      var s = w.start, hist = [], path = [s], r = L.rand(5), done = false;
      var act = function (a) {
        if (done) return;
        var real = a;
        if (r() < slip.value) real = (a + (r() < 0.5 ? 1 : 3)) % 4;
        var s2 = w.move(s, real), rew = w.cell[s2] === 'G' ? 10 : w.cell[s2] === 'P' ? -10 : cost.value;
        hist.push({ a: a, real: real, r: rew }); s = s2; path.push(s); done = w.term(s); L.update();
      };
      ['↑', '→', '↓', '←'].forEach(function (lab, a) { L.button(lab, function () { act(a); }); });
      L.button('リセット', function () { s = w.start; hist = []; path = [s]; done = false; L.update(); });
      var oT = L.out('ステップ t'), oR = L.out('直近の報酬'), oG = L.out('収益 G'), oS = L.out('State');
      var g = K.g(), cs = 56, x0 = 20, y0 = 24;
      L.on(function () {
        K.clr(g);
        drawGrid(K, g, w, x0, y0, cs, { gl: '+10', pl: '−10', onCell: function (c) {
          var dx = c % w.W - s % w.W, dy = Math.floor(c / w.W) - Math.floor(s / w.W);
          if (Math.abs(dx) + Math.abs(dy) === 1) act(dx === 1 ? 1 : dx === -1 ? 3 : dy === 1 ? 2 : 0);
        } });
        var cen = function (q) { return [x0 + (q % w.W) * cs + cs / 2, y0 + Math.floor(q / w.W) * cs + cs / 2]; };
        if (path.length > 1) K.p(g, path.map(function (q, i) { var c = cen(q); return (i ? 'L' : 'M') + c[0] + ' ' + c[1]; }).join(''), C.amber, { sw: 3, op: 0.7 });
        var c0 = cen(s); K.c(g, c0[0], c0[1], 15, C.blue, { stroke: 'var(--surface)', sw: 3 });
        K.t(g, c0[0], c0[1] + 5, '🤖', { a: 'middle', fs: 16 });
        /* reward timeline */
        var X = 330, G = 0;
        K.t(g, X, 30, '報酬 r(t) と割引後の重み γᵗ', { fs: 14, w: 700, fill: MUTED });
        hist.slice(-12).forEach(function (h, k) {
          var t = hist.length - Math.min(12, hist.length) + k, wgt = Math.pow(gam.value, t), y = 44 + k * 22;
          K.t(g, X, y + 15, 't=' + t + ' ' + ARROW[h.a] + (h.real !== h.a ? '↯' + ARROW[h.real] : ''), { fs: 14, mono: true, fill: h.real !== h.a ? C.red : INK });
          var bw = Math.min(150, Math.abs(h.r) * 14);
          K.r(g, X + 150, y + 3, bw, 16, h.r >= 0 ? C.green : C.red, { rx: 3 });
          K.t(g, X + 156 + bw, y + 16, (h.r > 0 ? '+' : '') + h.r.toFixed(1) + ' × ' + wgt.toFixed(2), { fs: 14, mono: true, fill: MUTED });
        });
        hist.forEach(function (h, t) { G += Math.pow(gam.value, t) * h.r; });
        if (!hist.length) K.t(g, X, 70, '1ステップ進める →', { fs: 15, fill: MUTED });
        oT.set(String(hist.length)); oR.set(hist.length ? hist[hist.length - 1].r.toFixed(1) : '—'); oG.set(G.toFixed(2), done ? (G > 0 ? 'good' : 'bad') : '');
        oS.set('(' + (s % w.W) + ', ' + Math.floor(s / w.W) + ')' + (done ? ' 終了' : ''));
        L.say(done && w.cell[s] === 'G' ? 'ゴール！収益 G = Σ γᵗ rₜ = <b>' + G.toFixed(2) + '</b>。もっと短い経路なら、+10 をより多く残せました（割引が少なく、ステップのコストも少ないため）。'
          : done ? '穴に落ちました。エピソード終了、G = <b>' + G.toFixed(2) + '</b>.'
          : hist.some(function (h) { return h.real !== h.a; }) ? '環境は<b>確率的</b>です。行動がスリップしました。良い方策は、それも見込んで計画する必要があります。たとえば、穴から離れておくなどです。'
          : 'ループ：状態を観測 → 行動を選ぶ → 環境が<b>報酬</b>と次の状態を返す。エージェントの目標は、次の報酬の最大化ではなく、<b>収益</b>の最大化です。');
      });
    }
  };

  /* ---------------- 2. Multi-armed bandit: ε-greedy ---------------- */
  LABS['bandit'] = {
    title: 'ε-greedyバンディットを動かそう',
    goal: '勝率が隠れた4台のマシン。自分で引くか、「実行」を押してεを変え、探索と活用のバランスを試してみましょう。',
    h: 330,
    build: function (L) {
      var K = kit(L), P = [0.25, 0.45, 0.6, 0.35];
      var eps = L.slider({ label: 'ε（探索率）', min: 0, max: 0.5, step: 0.01, value: 0.1, fmt: function (v) { return v.toFixed(2); } });
      var reveal = L.check({ label: '本当の勝率を表示', value: false });
      var r, Q, N, hist, opt, running = false;
      var reset = function () { r = L.rand(Math.floor(Math.random() * 1e6)); Q = [0, 0, 0, 0]; N = [0, 0, 0, 0]; hist = []; opt = 0; running = false; };
      reset();
      var pull = function (a) { var rew = r() < P[a] ? 1 : 0; N[a]++; Q[a] += (rew - Q[a]) / N[a]; hist.push(rew); if (a === 2) opt++; };
      var agent = function () { var a = r() < eps.value ? Math.floor(r() * 4) : argmax(Q.map(function (q, i) { return N[i] ? q : 1; })); pull(a); };
      var runB = L.button('500回引く', function () { if (hist.length >= 1500) reset(); running = true; }, { primary: true });
      L.button('リセット', function () { reset(); L.update(); });
      var oP = L.out('引いた回数'), oA = L.out('平均報酬'), oO = L.out('最良の腕を選んだ割合');
      var target = 0;
      L.loop(function () {
        if (!running) return;
        if (!target) target = hist.length + 500;
        for (var k = 0; k < 8 && hist.length < target; k++) agent();
        if (hist.length >= target) { running = false; target = 0; }
        L.update();
      });
      var g = K.g();
      L.on(function () {
        K.clr(g);
        P.forEach(function (p, a) {
          var x = 20 + a * 92, y = 20;
          var box = K.r(g, x, y, 82, 118, 'var(--surface)', { rx: 12, stroke: a === 2 && reveal.value ? C.green : LINE, sw: a === 2 && reveal.value ? 3 : 1.5 });
          box.style.cursor = 'pointer';
          box.addEventListener('pointerdown', function () { if (!running) { pull(a); L.update(); } });
          llKey(box, 'arm' + a, 'マシンを引く ' + (a + 1), function () { if (!running) { pull(a); L.update(); } });
          K.t(g, x + 41, y + 34, '🎰', { a: 'middle', fs: 26 }).style.pointerEvents = 'none';
          K.t(g, x + 41, y + 62, 'Q ' + Q[a].toFixed(2), { a: 'middle', fs: 14, mono: true, w: 700 }).style.pointerEvents = 'none';
          K.t(g, x + 41, y + 82, 'n ' + N[a], { a: 'middle', fs: 14, mono: true, fill: MUTED }).style.pointerEvents = 'none';
          K.t(g, x + 41, y + 104, reveal.value ? 'p = ' + p : 'p = ?', { a: 'middle', fs: 14, mono: true, fill: reveal.value ? C.green : MUTED }).style.pointerEvents = 'none';
        });
        K.t(g, 20, 160, 'マシンをタップして自分で引く', { fs: 14, fill: MUTED });
        var avg = [], s = 0;
        hist.forEach(function (v, i) { s += v; avg.push(s / (i + 1)); });
        lineChart(K, g, 420, 40, 360, 220, [{ v: avg.length > 1 ? avg : [0, 0], c: C.blue }], { min: 0, max: 0.8, ref: 0.6, label: '平均報酬（破線 = 最良の腕 0.6）', n: Math.max(50, avg.length), xl: hist.length + ' 回' });
        oP.set(String(hist.length)); oA.set(hist.length ? (s / hist.length).toFixed(3) : '—', hist.length > 100 && s / hist.length > 0.55 ? 'good' : '');
        oO.set(hist.length ? Math.round(opt / hist.length * 100) + '%' : '—');
        runB.disabled = running;
        var best = argmax(Q);
        L.say(eps.value === 0 && hist.length > 50 && best !== 2 ? 'ε = 0 では探索しません。幸運なスタートの後、エージェントはマシン ' + (best + 1) + ' に固執し、最良のマシンを<b>永遠に見つけられない</b>かもしれません。'
          : hist.length > 100 && best !== 2 && reveal.value ? 'マシン ' + (best + 1) + 'に固執しています。序盤の不運な連続で最良のマシン（3）が悪く見え、ε = ' + eps.value.toFixed(2) + ' ではめったに再訪しないため挽回できません。リセットしてやり直すか、ε を上げましょう。'
          : eps.value > 0.3 ? 'ε = ' + eps.value.toFixed(2) + ' では、エージェントは引く回数の ' + Math.round(eps.value * 75) + '% を劣ったマシンに費やします。<b>探索しすぎ</b>です。'
          : hist.length ? 'ε-greedy：ほとんどの場合は最良の推定値を活用し、確率εでランダムなマシンを探索します。nが増えるほど、推定値Qは正確になります。'
          : '探索と活用：勝率を知るにはマシンを試す必要がありますが、悪いマシンを試すたびに報酬を失います。');
      });
    }
  };

  /* ---------------- 3. Value iteration ---------------- */
  LABS['value-iteration'] = {
    title: '自分の迷路で価値反復を動かそう',
    goal: 'セルをタップすると、空き → 壁 → ゴール → 穴の順に切り替わります。その後、掃引を行い、報酬から価値が広がっていく様子を見てみましょう。',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var w = World(['.....G', '.##..P', '......', '.#.##.', '......']);
      var gam = L.slider({ label: '割引率 γ', min: 0.5, max: 0.99, step: 0.01, value: 0.9, fmt: function (v) { return v.toFixed(2); } });
      var noise = L.slider({ label: '行動ノイズ', min: 0, max: 0.4, step: 0.05, value: 0.2, fmt: function (v) { return Math.round(v * 100) + '%'; } });
      var cost = L.slider({ label: '生存報酬', min: -0.2, max: 0.05, step: 0.01, value: -0.02, fmt: function (v) { return v.toFixed(2); } });
      var V = [], sweeps = 0, delta = 0, auto = false;
      var resetV = function () { V = w.cell.map(function () { return 0; }); sweeps = 0; delta = 0; };
      resetV();
      var Qsa = function (s, a, Vv) {
        var q = 0, outs = [[a, 1 - noise.value], [(a + 1) % 4, noise.value / 2], [(a + 3) % 4, noise.value / 2]];
        outs.forEach(function (o) {
          var s2 = w.move(s, o[0]), rw = w.cell[s2] === 'G' ? 1 : w.cell[s2] === 'P' ? -1 : cost.value;
          q += o[1] * (rw + (w.term(s2) ? 0 : gam.value * Vv[s2]));
        });
        return q;
      };
      var sweep = function () {
        var nv = V.slice(); delta = 0;
        for (var s = 0; s < V.length; s++) {
          if (w.cell[s] !== '.') { nv[s] = 0; continue; }
          var best = -Infinity; for (var a = 0; a < 4; a++) best = Math.max(best, Qsa(s, a, V));
          nv[s] = best; delta = Math.max(delta, Math.abs(best - V[s]));
        }
        V = nv; sweeps++;
      };
      L.button('1回掃引', function () { sweep(); L.update(); });
      L.button('収束するまで実行', function () { auto = true; }, { primary: true });
      L.button('価値をリセット', function () { resetV(); L.update(); });
      var oS = L.out('掃引回数'), oD = L.out('最大変化量 Δ');
      L.loop(function () { if (!auto) return; sweep(); if (delta < 1e-4 || sweeps > 300) auto = false; L.update(); });
      var g = K.g(), cs = 62, x0 = 20, y0 = 14;
      var CYC = { '.': '#', '#': 'G', 'G': 'P', 'P': '.' };
      L.on(function () {
        K.clr(g);
        drawGrid(K, g, w, x0, y0, cs, {
          heat: function (s) { return V[s]; },
          label: function (s) { return fx(V[s], 2); },
          arrow: function (s) { if (!sweeps) return null; var q = [0, 1, 2, 3].map(function (a) { return Qsa(s, a, V); }); return argmax(q); },
          onCell: function (s) { w.cell[s] = CYC[w.cell[s]]; resetV(); L.update(); }
        });
        var X = 410;
        K.t(g, X, 40, 'すべてのセルにベルマン更新：', { fs: 14, w: 700, fill: MUTED });
        K.t(g, X, 66, 'V(s) ← aについての最大値：', { fs: 15, mono: true });
        K.t(g, X, 90, 'Σ P(s′|s,a) [ r + γ V(s′) ]', { fs: 15, mono: true });
        K.t(g, X, 130, 'スイープ ' + sweeps + '   Δ = ' + delta.toFixed(4), { fs: 16, mono: true, w: 800, fill: delta < 1e-3 && sweeps ? C.green : C.purple });
        K.t(g, X, 170, '矢印 = 貪欲方策', { fs: 14, fill: MUTED });
        K.t(g, X, 192, '緑 = 価値が高い、赤 = 危険', { fs: 14, fill: MUTED });
        K.t(g, X, 214, 'セルをタップして迷路を編集', { fs: 14, fill: MUTED });
        oS.set(String(sweeps)); oD.set(delta.toFixed(4), sweeps && delta < 1e-3 ? 'good' : '');
        L.say(!sweeps ? 'すべての価値は0から始まります。掃引のたびに、1ステップ先まで見通せるようになります。'
          : sweeps < 5 ? 'スイープ ' + sweeps + ' 回後は、報酬から ' + sweeps + ' ステップ以内のセルだけがそれを知っています。価値はゴールから<b>逆向きに流れます</b>。'
          : cost.value < -0.1 ? '生存コストが厳しいと、エージェントは急ぎます。エピソードを早く終わらせるため、穴に落ちる危険さえ冒すことがあります。'
          : noise.value >= 0.3 ? 'ユニット数 ' + Math.round(noise.value * 100) + '% のノイズがあると、穴の隣のセルは価値を失います。方策は<b>安全な回り道</b>を選びます。'
          : delta < 1e-3 ? '収束しました：Δ < 0.001。矢印は、この迷路、γ、ノイズに対する最適方策になりました。' : 'Δは掃引のたびにおよそγ倍に縮みます。価値反復は、収束することが保証されています。');
      });
    }
  };

  /* ---------------- 4. DQN ideas: Q-learning + replay + target network ---------------- */
  LABS['dqn'] = {
    title: 'リプレイとターゲットネットワークでQ学習器を訓練しよう',
    goal: '150エピソードを実行します。その後、経験リプレイやターゲットネットワークを切り替えて、エピソードあたりのステップ数がどれだけ速く下がるかを比べてみましょう。',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var w = World(['......', '.####.', '......', '.#..#G', 'S#....']);
      var alpha = L.slider({ label: '学習率 α', min: 0.05, max: 1, step: 0.05, value: 0.3, fmt: function (v) { return v.toFixed(2); } });
      var replay = L.check({ label: '経験リプレイ（ステップあたり16サンプル）', value: true });
      var target = L.check({ label: 'ターゲットネットワーク（50ステップごとに同期）', value: true });
      var runs = [], Q, Qt, buf, eps, steps, r, ep, running = false, cur;
      var init = function () { Q = w.cell.map(function () { return [0, 0, 0, 0]; }); Qt = Q.map(function (q) { return q.slice(); }); buf = []; steps = 0; ep = 0; r = L.rand(31 + runs.length); cur = { v: [], c: [C.blue, C.purple, C.amber, C.teal][runs.length % 4], name: replay.value && target.value ? 'リプレイ+ターゲット' : replay.value ? 'リプレイ' : target.value ? 'ターゲット' : 'なし' }; };
      var upd = function (t) {
        var src = target.value ? Qt : Q;
        var y = t[2] + (t[4] ? 0 : 0.95 * Math.max.apply(null, src[t[3]]));
        Q[t[0]][t[1]] += alpha.value * (y - Q[t[0]][t[1]]);
      };
      var episode = function () {
        var s = w.start, n = 0;
        eps = Math.max(0.05, 1 - ep / 80);
        while (n < 200) {
          var a = r() < eps ? Math.floor(r() * 4) : argmax(Q[s]);
          var s2 = w.move(s, a), done = w.cell[s2] === 'G', rew = done ? 1 : -0.01;
          var t = [s, a, rew, s2, done];
          upd(t); buf.push(t); if (buf.length > 2000) buf.shift();
          if (replay.value) for (var k = 0; k < 16; k++) upd(buf[Math.floor(r() * buf.length)]);
          steps++; if (target.value && steps % 50 === 0) Qt = Q.map(function (q) { return q.slice(); });
          if (!target.value) Qt = Q;
          s = s2; n++; if (done) break;
        }
        ep++; cur.v.push(n);
      };
      L.button('150エピソードを実行', function () { if (running) return; init(); runs.push(cur); if (runs.length > 4) runs.shift(); running = true; }, { primary: true });
      L.button('曲線をクリア', function () { runs = []; running = false; init(); L.update(); });
      var oE = L.out('エピソード'), oS = L.out('ステップ数（直近10回の平均）');
      init();
      L.loop(function () { if (!running) return; for (var k = 0; k < 3 && ep < 150; k++) episode(); if (ep >= 150) running = false; L.update(); });
      var g = K.g(), cs = 46;
      L.on(function () {
        K.clr(g);
        drawGrid(K, g, w, 20, 34, cs, { gl: 'G', heat: function (s) { var m = Math.max.apply(null, Q[s]); return ep ? m : null; }, arrow: function (s) { return ep ? argmax(Q[s]) : null; } });
        K.t(g, 20, 22, 'Qからの貪欲方策', { fs: 14, w: 700, fill: MUTED });
        lineChart(K, g, 360, 40, 410, 220, runs.length ? runs.map(function (ru) { return { v: smooth(ru.v, 8), c: ru.c }; }) : [{ v: [0, 0], c: LINE }], { min: 0, max: 200, n: 150, label: 'エピソードあたりのステップ数（低いほど良い）', xl: 'エピソード 150', fmt: function (v) { return String(Math.round(v)); } });
        runs.forEach(function (ru, k) { K.r(g, 360 + k * 112, 292, 12, 12, ru.c, { rx: 3 }); K.t(g, 377 + k * 112, 303, ru.name, { fs: 14, fill: MUTED }); });
        var last = cur.v.slice(-10);
        oE.set(String(ep)); oS.set(last.length ? mean(last).toFixed(1) : '—', last.length && mean(last) < 20 ? 'good' : '');
        L.say(!runs.length ? '実行のたびにゼロから学習します。1回実行し、スイッチを切り替えて、もう一度実行してみましょう。曲線は比較用に残ります。'
          : runs.length >= 2 ? 'リプレイは過去の遷移を何度も再利用するので、価値ははるかに<b>少ないエピソード</b>でゴールから広がります。Q がニューラルネットワークの場合、DQN はターゲットネットワークを加えて、動く目標によるフィードバックループを防ぎます。'
          : 'QがGへの道を学ぶにつれて、エピソードあたりのステップ数が下がります。εは最初の80エピソードで1から0.05まで減衰します。');
      });
    }
  };

  /* ---------------- 5. Policy gradient (REINFORCE) ---------------- */
  LABS['policy-gradient'] = {
    title: 'REINFORCEで方策を学習しよう',
    goal: 'ノイズのある報酬を持つ3つの行動（平均は1、2、1.5）。ベースラインありとなしで、softmax方策を訓練してみましょう。',
    h: 330,
    build: function (L) {
      var K = kit(L), MU = [1, 2, 1.5];
      var lr = L.slider({ label: '学習率', min: 0.005, max: 0.2, step: 0.005, value: 0.05, fmt: function (v) { return v.toFixed(3); } });
      var base = L.check({ label: 'ベースライン（平均報酬）を引く', value: false });
      var th, hist, gvar, b, r, running = false, n = 0, seed = 1;
      var reset = function () { th = [0, 0, 0]; hist = [[], [], []]; gvar = []; b = 0; n = 0; r = L.rand(seed++); };
      reset();
      var step = function () {
        var p = softmax(th), u = r(), a = u < p[0] ? 0 : u < p[0] + p[1] ? 1 : 2;
        var rew = MU[a] + 1.0 * normal(r) + 5;           /* +5 offset: all rewards positive, as in many real tasks */
        b += (rew - b) * 0.05;
        var adv = base.value ? rew - b : rew, gsq = 0;
        for (var k = 0; k < 3; k++) { var gk = adv * ((k === a ? 1 : 0) - p[k]); th[k] += lr.value * gk; gsq += gk * gk; }
        n++; if (n % 3 === 0) { p = softmax(th); p.forEach(function (v, k2) { hist[k2].push(v); }); gvar.push(gsq); }
      };
      L.button('600ステップ学習', function () { reset(); running = true; }, { primary: true });
      var oP = L.out('π(最良の行動)'), oV = L.out('勾配の大きさ');
      L.loop(function () { if (!running) return; for (var k = 0; k < 12 && n < 600; k++) step(); if (n >= 600) running = false; L.update(); });
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var cols = [C.blue, C.green, C.amber];
        lineChart(K, g, 50, 40, 470, 240, hist[0].length > 1 ? hist.map(function (h, k) { return { v: h, c: cols[k] }; }) : [{ v: [1 / 3, 1 / 3], c: LINE }], { min: 0, max: 1, n: 200, label: '学習中のπ(行動)', xl: n + ' ステップ' });
        ['a₁の平均 1', 'a₂の平均 2（最良）', 'a₃の平均 1.5'].forEach(function (s2, k) { K.r(g, 560, 50 + k * 30, 14, 14, cols[k], { rx: 3 }); K.t(g, 580, 62 + k * 30, s2, { fs: 14 }); });
        var p = softmax(th);
        K.t(g, 560, 170, 'θ ← θ + α · A · ∇log π(a)', { fs: 14, mono: true, w: 700 });
        K.t(g, 560, 194, 'A = ' + (base.value ? 'r − ベースライン' : 'r（そのまま）'), { fs: 14, mono: true, fill: C.purple });
        p.forEach(function (v, k) { K.r(g, 560, 214 + k * 26, 200 * v, 18, cols[k], { rx: 4 }); K.t(g, 566 + 200 * v, 228 + k * 26, v.toFixed(2), { fs: 14, mono: true }); });
        var gv = gvar.length ? Math.sqrt(mean(gvar.slice(-60))) : 0;
        oP.set(p[1].toFixed(2), p[1] > 0.8 ? 'good' : ''); oV.set(gv ? gv.toFixed(2) : '—', gv > 3 ? 'warn' : '');
        L.say(!n ? '「学習」を押してください。ここでの報酬はすべて正（約6〜7）なので、ベースラインがないと、サンプリングされたすべての行動が<b>押し上げられ</b>ます。'
          : base.value ? 'ベースラインがあると、平均より良い行動だけが押し上げられます。勾配の大きさは ~' + gv.toFixed(1) + ' で（ベースラインなしでは ~6）、学習が<b>安定</b>します。'
          : 'ベースラインなし：更新が毎回大きく、ノイズが多くなります（勾配 ≈ ' + gv.toFixed(1) + '）。そのため曲線が揺れます。ベースラインを有効にして、もう一度学習させましょう。');
      });
    }
  };

  /* ---------------- 6. Actor-critic on a corridor ---------------- */
  LABS['actor-critic'] = {
    title: 'アクターとクリティックを一緒に学習しよう',
    goal: '7セルの廊下：右端に着くと+1、左端では0です。クリティックのV(s)と、アクターのπ(→|s)が学習される様子を見てみましょう。',
    h: 330,
    build: function (L) {
      var K = kit(L), NS = 7;
      var la = L.slider({ label: 'アクターの学習率', min: 0.01, max: 1, step: 0.01, value: 0.2, fmt: function (v) { return v.toFixed(2); } });
      var lc = L.slider({ label: 'クリティックの学習率', min: 0, max: 1, step: 0.01, value: 0.2, fmt: function (v) { return v.toFixed(2); } });
      var gam = L.slider({ label: '割引率 γ', min: 0.5, max: 1, step: 0.01, value: 0.9, fmt: function (v) { return v.toFixed(2); } });
      var V, H, tdHist, ep, r, running = false, seed = 3;
      var reset = function () { V = new Array(NS).fill(0); H = new Array(NS).fill(0); tdHist = []; ep = 0; r = L.rand(seed++); };
      reset();
      var pr = function (s) { return 1 / (1 + Math.exp(-H[s])); };
      var episode = function () {
        var s = 3, td2 = 0, n = 0;
        while (s > 0 && s < NS - 1 && n < 100) {
          var right = r() < pr(s), s2 = s + (right ? 1 : -1), rew = s2 === NS - 1 ? 1 : 0, term = s2 === 0 || s2 === NS - 1;
          var td = rew + (term ? 0 : gam.value * V[s2]) - V[s];
          V[s] += lc.value * td;
          H[s] += la.value * td * ((right ? 1 : 0) - pr(s));
          td2 += td * td; n++; s = s2;
        }
        tdHist.push(Math.sqrt(td2 / n)); ep++;
      };
      L.button('200エピソード学習', function () { reset(); running = true; }, { primary: true });
      var oV = L.out('V(start)'), oP = L.out('π(→ | start)');
      L.loop(function () { if (!running) return; for (var k = 0; k < 4 && ep < 200; k++) episode(); if (ep >= 200) running = false; L.update(); });
      var g = K.g();
      L.on(function () {
        K.clr(g);
        var cw = 96, x0 = 30, y0 = 40;
        for (var s = 0; s < NS; s++) {
          var x = x0 + s * cw, term = s === 0 || s === NS - 1;
          K.r(g, x + 2, y0, cw - 4, 60, term ? (s ? C.green : LINE) : 'var(--surface)', { rx: 8, op: term ? 0.8 : 1, stroke: LINE, sw: 1 });
          K.t(g, x + cw / 2, y0 + 36, term ? (s ? '+1' : '0') : (s === 3 ? 'start' : 's' + s), { a: 'middle', fs: 15, w: 700, fill: term && s ? '#fff' : INK });
          if (term) continue;
          /* critic bar */
          K.r(g, x + 18, 220 - V[s] * 100, 26, V[s] * 100, C.blue, { rx: 3 });
          K.t(g, x + 31, 240, V[s].toFixed(2), { a: 'middle', fs: 14, mono: true });
          /* actor bar */
          var p = pr(s);
          K.r(g, x + 52, 220 - p * 100, 26, p * 100, C.purple, { rx: 3 });
          K.t(g, x + 70, 258, p.toFixed(2), { a: 'middle', fs: 14, mono: true, fill: C.purple });
        }
        K.l(g, x0, 220, x0 + NS * cw, 220, MUTED, { sw: 1.5 });
        K.r(g, x0, 280, 14, 14, C.blue, { rx: 3 }); K.t(g, x0 + 20, 292, 'クリティック V(s)', { fs: 14 });
        K.r(g, x0 + 130, 280, 14, 14, C.purple, { rx: 3 }); K.t(g, x0 + 150, 292, 'アクター π(→|s)', { fs: 14 });
        K.t(g, x0 + 290, 292, 'TD誤差 δ = r + γV(s′) − V(s) が両方を動かす', { fs: 14, mono: true, fill: MUTED });
        var lastTD = tdHist.length ? mean(tdHist.slice(-20)) : 0;
        K.t(g, x0 + 290, 316, ep + ' エピソード · 直近の |δ| ≈ ' + lastTD.toFixed(3), { fs: 14, mono: true, w: 700 });
        oV.set(V[3].toFixed(2)); oP.set(pr(3).toFixed(2), pr(3) > 0.9 ? 'good' : '');
        L.say(!ep ? '「学習」を押してください。クリティックは各セルの良さを学び、アクターはδが正だった行動のほうへ動きます。'
          : lc.value === 0 ? 'クリティックの学習率が 0：V は 0 のままなので、δ は生の報酬そのものです。アクターはゴールの隣のセルからしか学べません。だからこそクリティックが<b>必要</b>なのです。'
          : '価値はゴールに向かって、おおよそ γ^距離（' + gam.value.toFixed(2) + '^k）で上がり、π(→) はすべてのセルで高まります。クリティックは、まばらな報酬 1 つを<b>毎ステップ</b>の信号に変えます。');
      });
    }
  };

  /* ---------------- 7. PPO clipped objective ---------------- */
  LABS['ppo'] = {
    title: 'PPOのクリップ付き目的関数を調べよう',
    goal: '点をドラッグして、確率比 r = π_new / π_old を変えてみましょう。勾配がいつオフになるかを確かめられます。',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var epsS = L.slider({ label: 'クリップ幅 ε', min: 0.05, max: 0.5, step: 0.05, value: 0.2, fmt: function (v) { return v.toFixed(2); } });
      var sign = L.select({ label: 'アドバンテージ A', options: [['1', 'A = +1（良い行動）'], ['-1', 'A = −1（悪い行動）']], value: '1' });
      var oO = L.out('目的関数 L'), oG = L.out('勾配 dL/dr');
      var rr = 1.35, X0 = 70, X1 = 560, Y0 = 40, Y1 = 290, R0 = 0, R1 = 2;
      var sx = function (r) { return X0 + (r - R0) / (R1 - R0) * (X1 - X0); }, sy = function (v) { return Y0 + (2 - v) / 4 * (Y1 - Y0); };
      var g = K.g();
      var dot = L.svg('circle', { r: 12 }); dot.style.fill = C.amber; dot.style.stroke = 'var(--surface)'; dot.style.strokeWidth = 3;
      L.drag(dot, function (x) { rr = clampR((x - X0) / (X1 - X0) * (R1 - R0) + R0); L.update(); }, { label: '確率比 r：左右の矢印キー' });
      function clampR(v) { return Math.max(0.02, Math.min(1.98, v)); }
      /* keyboard path (drag stays as a shortcut) */
      var rS = L.slider({ label: '比 r = π_new / π_old', min: 0.02, max: 1.98, step: 0.01, value: rr, fmt: function (v) { return v.toFixed(2); } });
      rS.input.addEventListener('input', function () { rr = rS.value; }, true);
      L.on(function () { rS.set(Math.round(rr * 100) / 100); });
      var obj = function (r, A, e) { return Math.min(r * A, Math.max(1 - e, Math.min(1 + e, r)) * A); };
      L.on(function () {
        K.clr(g);
        var A = +sign.value, e = epsS.value;
        var flatA = A > 0 ? sx(1 + e) : sx(R0), flatB = A > 0 ? sx(R1) : sx(1 - e);
        K.r(g, flatA, Y0, flatB - flatA, Y1 - Y0, LINE, { rx: 0, op: 0.35 });
        K.t(g, (flatA + flatB) / 2, Y0 + 20, '勾配 = 0', { a: 'middle', fs: 14, w: 700, fill: MUTED });
        K.l(g, X0, sy(0), X1, sy(0), MUTED, { sw: 1.5 }); K.l(g, sx(1), Y0, sx(1), Y1, MUTED, { sw: 1, dash: '4 4' });
        [0, 0.5, 1, 1.5, 2].forEach(function (v) { K.t(g, sx(v), Y1 + 20, String(v), { a: 'middle', fs: 14, fill: MUTED }); });
        K.t(g, X1 + 16, Y1 + 20, 'r', { a: 'start', fs: 14, w: 700, fill: MUTED });
        [-2, -1, 1, 2].forEach(function (v) { K.t(g, X0 - 8, sy(v) + 5, String(v), { a: 'end', fs: 14, fill: MUTED }); });
        var d1 = '', d2 = '';
        for (var k = 0; k <= 100; k++) { var r = R0 + k / 100 * (R1 - R0); d1 += (k ? 'L' : 'M') + sx(r).toFixed(1) + ' ' + sy(r * A).toFixed(1); d2 += (k ? 'L' : 'M') + sx(r).toFixed(1) + ' ' + sy(obj(r, A, e)).toFixed(1); }
        K.p(g, d1, C.blue, { sw: 2, dash: '6 5' });
        K.p(g, d2, C.purple, { sw: 4 });
        var v = obj(rr, A, e), clipped = A > 0 ? rr > 1 + e : rr < 1 - e;
        dot.setAttribute('cx', sx(rr)); dot.setAttribute('cy', sy(v));
        K.t(g, 600, 48, 'L = min( r·A,', { fs: 14, mono: true, w: 700 });
        K.t(g, 596, 68, ' clip(r,1−ε,1+ε)·A )', { fs: 14, mono: true, w: 700 });
        K.r(g, 600, 84, 24, 4, C.blue, { rx: 2 }); K.t(g, 632, 90, 'クリップなしの r·A', { fs: 14 });
        K.r(g, 600, 108, 24, 5, C.purple, { rx: 2 }); K.t(g, 632, 114, 'PPOの目的関数', { fs: 14 });
        K.t(g, 600, 160, 'r = ' + rr.toFixed(2), { fs: 18, mono: true, w: 800, fill: C.amber });
        K.t(g, 600, 186, '範囲 [' + (1 - e).toFixed(2) + ', ' + (1 + e).toFixed(2) + ']', { fs: 14, mono: true, fill: MUTED });
        oO.set(fx(v, 2)); oG.set(clipped ? '0' : (A > 0 ? '+1' : '−1'), clipped ? 'warn' : 'good');
        L.say(clipped ? 'r = ' + rr.toFixed(2) + ' はすでに有利な方向で 1 ± ' + e.toFixed(2) + ' の外にあるため、目的関数は<b>平ら</b>です。これ以上は押されません。PPO は、1 回の更新で方策が大きく変わりすぎるのを防ぎます。'
          : A < 0 && rr > 1 + e ? '悪い行動の場合、r が大きくなっても PPO は<b>ペナルティをすべて</b>残します。min() は、ミスを隠す方向には決してクリップしません。'
          : '信頼領域の内側では勾配は A です。方策はこの行動を自由に ' + (A > 0 ? 'more' : 'less') + ' 起こりやすくできます。');
      });
    }
  };

  /* ---------------- 8. Monte Carlo Tree Search: play tic-tac-toe ---------------- */
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  var winner = function (b) {
    for (var i = 0; i < 8; i++) { var l = LINES[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return b[l[0]]; }
    return b.indexOf('') === -1 ? 'D' : null;
  };
  function mcts(board, me, N, c, r) {
    var other = function (p) { return p === 'X' ? 'O' : 'X'; };
    var mk = function (b, toMove, parent, mv) { return { b: b, toMove: toMove, parent: parent, mv: mv, n: 0, w: 0, kids: [], untried: winner(b) ? [] : b.map(function (v, i) { return v ? -1 : i; }).filter(function (i) { return i >= 0; }) }; };
    var root = mk(board.slice(), me, null, -1);
    for (var it = 0; it < N; it++) {
      var node = root;
      while (!node.untried.length && node.kids.length) {
        var best = null, bv = -Infinity;
        node.kids.forEach(function (k) { var v = k.w / k.n + c * Math.sqrt(Math.log(node.n) / k.n); if (v > bv) { bv = v; best = k; } });
        node = best;
      }
      if (node.untried.length) {
        var m = node.untried.splice(Math.floor(r() * node.untried.length), 1)[0], nb = node.b.slice();
        nb[m] = node.toMove; var kid = mk(nb, other(node.toMove), node, m); node.kids.push(kid); node = kid;
      }
      var b = node.b.slice(), p = node.toMove, res = winner(b);
      while (!res) { var empty = []; b.forEach(function (v, i) { if (!v) empty.push(i); }); b[empty[Math.floor(r() * empty.length)]] = p; p = other(p); res = winner(b); }
      while (node) {
        node.n++;
        var justMoved = other(node.toMove);
        node.w += res === 'D' ? 0.5 : res === justMoved ? 1 : 0;
        node = node.parent;
      }
    }
    return root;
  }
  LABS['mcts'] = {
    title: 'MCTSと三目並べで対戦しよう',
    goal: 'あなたは✕です。マスをタップしてください。AI（◯）はモンテカルロ木探索を実行します。小さなグリッドは、各手に何回のシミュレーションを割り当てたかを示します。',
    h: 330,
    build: function (L) {
      var K = kit(L);
      var sims = L.slider({ label: '1手あたりのシミュレーション数', min: 10, max: 3000, step: 10, value: 400 });
      var cS = L.slider({ label: '探索定数 c', min: 0, max: 3, step: 0.1, value: 1.4, fmt: function (v) { return v.toFixed(1); } });
      var b, stats, msg, seed = 7, score = { you: 0, ai: 0, draw: 0 };
      var MOVE = 'あなたの番です。';
      var reset = function () { b = ['', '', '', '', '', '', '', '', '']; stats = null; msg = MOVE; };
      reset();
      L.button('新しいゲーム', function () { reset(); L.update(); });
      L.button('AIが先手', function () { reset(); aiMove(); L.update(); });
      var oW = L.out('AIの勝率推定'), oR = L.out('あなた / AI / 引き分け');
      var finish = function () { var w = winner(b); if (!w) return false; if (w === 'X') { score.you++; msg = 'あなたの勝ち！'; } else if (w === 'O') { score.ai++; msg = 'MCTS の勝ち。'; } else { score.draw++; msg = '引き分け。'; } return true; };
      function aiMove() {
        var root = mcts(b, 'O', sims.value, cS.value, L.rand(seed++));
        var best = root.kids.slice().sort(function (a, c) { return c.n - a.n; })[0];
        stats = root; b[best.mv] = 'O';
      }
      var g = K.g(), cs = 92, x0 = 30, y0 = 30;
      L.on(function () {
        K.clr(g);
        for (var i = 0; i < 9; i++) {
          var x = x0 + (i % 3) * cs, y = y0 + Math.floor(i / 3) * cs;
          var r = K.r(g, x + 3, y + 3, cs - 6, cs - 6, 'var(--surface)', { rx: 12, stroke: LINE, sw: 1.5 });
          if (!b[i] && !winner(b)) {
            r.style.cursor = 'pointer';
            r.addEventListener('pointerdown', (function (k) { return function () { b[k] = 'X'; if (!finish()) { aiMove(); finish(); if (!winner(b)) msg = MOVE; } L.update(); }; })(i));
            llKey(r, 'sq' + i, 'マス ' + (i + 1), (function (k) { return function () { b[k] = 'X'; if (!finish()) { aiMove(); finish(); if (!winner(b)) msg = MOVE; } L.update(); }; })(i));
          }
          if (b[i]) K.t(g, x + cs / 2, y + cs / 2 + 17, b[i] === 'X' ? '✕' : '◯', { a: 'middle', fs: 48, w: 800, fill: b[i] === 'X' ? C.blue : C.red }).style.pointerEvents = 'none';
        }
        /* search statistics */
        var X = 370, mc = 58;
        K.t(g, X, 26, stats ? '直近の探索：候補手ごとの訪問数' : '探索の統計は、AIが手を打った後に表示されます', { fs: 14, w: 700, fill: MUTED });
        if (stats) {
          var tot = sum(stats.kids.map(function (k) { return k.n; })), best = stats.kids.slice().sort(function (a, c) { return c.n - a.n; })[0];
          for (i = 0; i < 9; i++) {
            var kx = X + (i % 3) * mc, ky = 40 + Math.floor(i / 3) * mc, kid = stats.kids.filter(function (k) { return k.mv === i; })[0];
            K.r(g, kx + 2, ky + 2, mc - 4, mc - 4, kid ? C.purple : LINE, { rx: 8, op: kid ? 0.1 + 0.85 * kid.n / best.n : 0.15 });
            K.t(g, kx + mc / 2, ky + mc / 2 + 6, kid ? String(kid.n) : (stats.b[i] === 'X' ? '✕' : stats.b[i] === 'O' ? '◯' : ''), { a: 'middle', fs: 15, mono: true, w: 800, fill: kid && kid.n / best.n > 0.5 ? '#fff' : INK });
          }
          K.t(g, X + 190, 70, '選んだ手', { fs: 14, fill: MUTED });
          K.t(g, X + 190, 92, '訪問 ' + best.n + ' / ' + tot, { fs: 14, mono: true, w: 700 });
          K.t(g, X + 190, 114, '勝率 ' + (best.w / best.n * 100).toFixed(0) + '%', { fs: 14, mono: true, w: 700 });
          oW.set((best.w / best.n * 100).toFixed(0) + '%', best.w / best.n > 0.6 ? 'bad' : 'good');
        } else oW.set('—');
        K.t(g, X, 250, msg, { fs: 20, w: 800, fill: /win!/.test(msg) ? C.green : /MCTS/.test(msg) ? C.red : INK });
        K.t(g, X, 280, '選択（UCB）→ 展開 → シミュレーション → 逆伝播', { fs: 14, mono: true, fill: MUTED });
        oR.set(score.you + ' / ' + score.ai + ' / ' + score.draw);
        L.say(sims.value <= 50 ? 'ランダムなプレイアウトが ' + sims.value + ' 回だけでは統計のノイズが大きく、AI は<b>大失敗</b>します。AI に勝ったら、予算を上げましょう。'
          : cS.value < 0.3 ? 'c ≈ 0は探索なしを意味します。探索は最初に良さそうに見えた手を調べ直し続け、より良い手を見逃すことがあります。'
          : sims.value >= 1000 ? '' + sims.value + ' 回のシミュレーションで、MCTS は三目並べを完璧に指します。あなたにできる最善は引き分けです。AlphaZero は、この探索をニューラルネットワークで導きます。'
          : '各シミュレーションは、最後までランダムに手を打ちます。良い手は勝ちを多く集め、UCBがそこへより多くの訪問を回します。AIは<b>最も訪問された</b>手を打ちます。');
      });
    }
  };

  /* ---------------- 9. Model-based RL: Dyna-Q planning ---------------- */
  LABS['model-based'] = {
    title: '学習したモデルで計画しよう（Dyna-Q）',
    goal: '実際の1ステップごとに、エージェントは学習したモデルからn回の想像上のステップを再生します。nを変えて実行し、比べてみましょう。',
    h: 340,
    build: function (L) {
      var K = kit(L);
      var w = World(['.......#G', '..#....#.', 'S.#....#.', '..#......', '.....#...']);
      var nPlan = L.select({ label: '計画ステップ数 n', options: [['0', '0'], ['5', '5'], ['20', '20'], ['50', '50']], value: '0' });
      var curves = {}, Q, model, ep = 0, r, running = false, cur, realSteps = 0;
      var COLS = { 0: C.blue, 5: C.teal, 20: C.purple, 50: C.amber };
      var init = function () { Q = w.cell.map(function () { return [0, 0, 0, 0]; }); model = {}; ep = 0; realSteps = 0; r = L.rand(77); cur = []; curves[nPlan.value] = cur; };
      var greedy = function (s) { var q = Q[s], m = Math.max.apply(null, q), c = []; q.forEach(function (v, i) { if (v === m) c.push(i); }); return c[Math.floor(r() * c.length)]; };
      var upd = function (s, a, rew, s2) { Q[s][a] += 0.1 * (rew + 0.95 * (w.cell[s2] === 'G' ? 0 : Math.max.apply(null, Q[s2])) - Q[s][a]); };
      var episode = function () {
        var s = w.start, n = 0, keys;
        while (n < 600) {
          var a = r() < 0.1 ? Math.floor(r() * 4) : greedy(s), s2 = w.move(s, a), rew = w.cell[s2] === 'G' ? 1 : 0;
          upd(s, a, rew, s2); model[s + ',' + a] = [rew, s2]; n++; realSteps++;
          keys = Object.keys(model);
          for (var k = 0; k < +nPlan.value; k++) {
            var key = keys[Math.floor(r() * keys.length)], sa = key.split(','), m = model[key];
            upd(+sa[0], +sa[1], m[0], m[1]);
          }
          s = s2; if (w.cell[s] === 'G') break;
        }
        cur.push(n); ep++;
      };
      L.button('40エピソードを実行', function () { if (running) return; init(); running = true; }, { primary: true });
      L.button('明確', function () { curves = {}; running = false; ep = 0; Q = null; L.update(); });
      var oE = L.out('エピソード'), oS = L.out('使った実ステップ数');
      L.loop(function () { if (!running) return; episode(); if (ep >= 40) running = false; L.update(); });
      var g = K.g(), cs = 34;
      L.on(function () {
        K.clr(g);
        drawGrid(K, g, w, 20, 40, cs, { gl: 'G', heat: function (s) { return Q ? Math.max.apply(null, Q[s]) * 1.5 : null; } });
        K.t(g, 20, 28, 'ここまでに学習した価値（緑 = ゴールに近い）', { fs: 14, w: 700, fill: MUTED });
        var keys = Object.keys(curves);
        lineChart(K, g, 380, 40, 390, 230, keys.length ? keys.map(function (k) { return { v: curves[k].length > 1 ? curves[k] : [0, 0], c: COLS[k] }; }) : [{ v: [0, 0], c: LINE }], { min: 0, max: 600, n: 40, label: 'エピソードあたりのステップ数', xl: 'エピソード 40', fmt: function (v) { return String(Math.round(v)); } });
        keys.forEach(function (k, i) { K.r(g, 380 + i * 90, 300, 12, 12, COLS[k], { rx: 3 }); K.t(g, 398 + i * 90, 311, 'n = ' + k, { fs: 14 }); });
        K.t(g, 20, 250, '実ステップ → Qを更新 → (s, a) → (r, s′)を保存', { fs: 14, mono: true, fill: MUTED });
        K.t(g, 20, 272, 'その後、モデルからn回の想像上のステップ', { fs: 14, mono: true, fill: MUTED });
        oE.set(String(ep)); oS.set(String(realSteps));
        var c0 = curves['0'], cBig = curves['50'] || curves['20'];
        L.say(!keys.length ? 'まずn = 0（通常のQ学習）で始め、次にn = 20または50でもう一度実行してみましょう。'
          : c0 && cBig && c0.length >= 10 && cBig.length >= 10 ? 'プランニングなら、<b>実際のエピソードがはるかに少なくて</b>済みます。モデルが経験を再生するので、エージェントが再び歩くずっと前に、価値がスタートまで届きます。実際のステップは高コストで、考えるのは安上がりです。'
          : '実行のたびに最初から始まります。最初のエピソードはランダムウォーク（数百ステップ）で、後のエピソードは学習した価値に従います。');
      });
    }
  };
})();
