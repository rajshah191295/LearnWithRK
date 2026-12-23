/* Neural Networks track — hands-on live labs, one per lesson id.
 * Engine: LL.renderLab in ../assets/js/player.js. Every number on the stage is computed live
 * from the controls (no canned frames). Text and strokes use CSS variables so both themes work. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;
  var C = { ink: 'var(--text)', muted: 'var(--muted)', line: 'var(--line-strong)', surf: 'var(--surface)',
    red: '#D3261F', blue: '#3B7DD8', amber: '#E8962E', purple: '#9B5FC0', teal: '#0FA38F', green: '#2E9E4F' };

  /* ---------- tiny SVG helpers ---------- */
  function el(L, tag, attrs, style, parent) {
    var e = L.svg(tag, attrs || {}, parent);
    if (style) e.setAttribute('style', style);
    return e;
  }
  function T(L, x, y, s, o, parent) {
    o = o || {};
    var e = el(L, 'text', { x: x, y: y, 'text-anchor': o.a || 'start' },
      'font-size:' + (o.s || 15) + 'px;fill:' + (o.c || C.ink) + ';font-weight:' + (o.w || 500) + (o.mono ? ';font-family:var(--mono)' : ''), parent);
    e.textContent = s;
    return e;
  }
  function at(e, o) { for (var k in o) e.setAttribute(k, o[k]); return e; }
  function txt(e, s) { if (e.textContent !== String(s)) e.textContent = s; return e; }
  function f(v, d) { return (Math.abs(v) < 1e-12 ? 0 : v).toFixed(d === undefined ? 2 : d).replace('-', '−'); }
  function poly(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' '); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sig(z) { return 1 / (1 + Math.exp(-z)); }
  /* plot frame: data → stage mapping plus axes */
  function frame(L, o) {
    var g = el(L, 'g');
    var F = {
      g: g, o: o,
      sx: function (v) { return o.x + (v - o.x0) / (o.x1 - o.x0) * o.w; },
      sy: function (v) { return o.y + o.h - (v - o.y0) / (o.y1 - o.y0) * o.h; },
      ix: function (px) { return o.x0 + (px - o.x) / o.w * (o.x1 - o.x0); },
      iy: function (py) { return o.y0 + (o.y + o.h - py) / o.h * (o.y1 - o.y0); }
    };
    el(L, 'rect', { x: o.x, y: o.y, width: o.w, height: o.h, rx: 6 }, 'fill:var(--surface);fill-opacity:.55;stroke:var(--line)', g);
    (o.xt || []).forEach(function (t) {
      el(L, 'line', { x1: F.sx(t), x2: F.sx(t), y1: o.y, y2: o.y + o.h }, 'stroke:var(--line);stroke-width:1', g);
      T(L, F.sx(t), o.y + o.h + 18, o.xf ? o.xf(t) : t, { a: 'middle', s: 14, c: C.muted }, g);
    });
    (o.yt || []).forEach(function (t) {
      el(L, 'line', { x1: o.x, x2: o.x + o.w, y1: F.sy(t), y2: F.sy(t) }, 'stroke:var(--line);stroke-width:1', g);
      T(L, o.x - 7, F.sy(t) + 5, o.yf ? o.yf(t) : t, { a: 'end', s: 14, c: C.muted }, g);
    });
    if (o.x0 < 0 && o.x1 > 0) el(L, 'line', { x1: F.sx(0), x2: F.sx(0), y1: o.y, y2: o.y + o.h }, 'stroke:var(--muted);stroke-width:1.2', g);
    if (o.y0 < 0 && o.y1 > 0) el(L, 'line', { x1: o.x, x2: o.x + o.w, y1: F.sy(0), y2: F.sy(0) }, 'stroke:var(--muted);stroke-width:1.2', g);
    if (o.xl) T(L, o.x + o.w, o.y + o.h + 38, o.xl, { a: 'end', s: 14, c: C.muted }, g);
    if (o.yl) T(L, o.x + 6, o.y - 8, o.yl, { s: 14, c: C.muted }, g);
    return F;
  }
  /* seeded normal */
  function gauss(rnd) { var u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  /* =====================================================================
   * 1. Biological neuron — inputs summed at the soma, spike if over threshold
   * ===================================================================== */
  LABS['bio-neuron'] = {
    title: 'ニューロンを興奮または抑制する',
    goal: '3つのシナプス入力を設定します。正は興奮性、負は抑制性です。発火させられますか？',
    h: 330,
    build: function (L) {
      var a = L.slider({ label: '入力A (mV)', min: -10, max: 12, step: 1, value: 6, fmt: function (v) { return (v > 0 ? '+' : '') + v; } });
      var b = L.slider({ label: '入力B (mV)', min: -10, max: 12, step: 1, value: 4, fmt: function (v) { return (v > 0 ? '+' : '') + v; } });
      var c = L.slider({ label: '入力C (mV)', min: -10, max: 12, step: 1, value: -3, fmt: function (v) { return (v > 0 ? '+' : '') + v; } });
      var oV = L.out('細胞体の電位'), oF = L.out('発火？');
      var REST = -70, TH = -55;
      var ys = [70, 165, 260], dend = [], lab = [];
      ys.forEach(function (y, i) {
        dend.push(el(L, 'path', { d: 'M 60 ' + y + ' C 140 ' + y + ', 160 165, 215 165', fill: 'none' }, 'stroke-width:6;stroke-linecap:round'));
        el(L, 'circle', { cx: 60, cy: y, r: 13 }, 'fill:var(--surface);stroke:var(--muted);stroke-width:2');
        T(L, 60, y + 5, 'ABC'[i], { a: 'middle', s: 14, w: 700 });
        lab.push(T(L, 32, y - 22, '', { s: 14, w: 700 }));
      });
      var soma = el(L, 'circle', { cx: 250, cy: 165, r: 42 }, 'stroke-width:3');
      var somaT = T(L, 250, 171, '', { a: 'middle', s: 16, w: 800, mono: true });
      T(L, 262, 112, '細胞体（入力を合計）', { a: 'middle', s: 14, c: C.muted });
      /* axon with myelin segments */
      el(L, 'line', { x1: 292, y1: 165, x2: 690, y2: 165 }, 'stroke:var(--muted);stroke-width:5');
      for (var k = 0; k < 5; k++) el(L, 'rect', { x: 318 + k * 74, y: 153, width: 52, height: 24, rx: 12 }, 'fill:var(--surface);stroke:var(--line-strong);stroke-width:2');
      T(L, 470, 140, '軸索（ミエリン鞘）', { a: 'middle', s: 14, c: C.muted });
      [[720, 120], [735, 165], [720, 210]].forEach(function (p) {
        el(L, 'line', { x1: 690, y1: 165, x2: p[0], y2: p[1] }, 'stroke:var(--muted);stroke-width:3');
        el(L, 'circle', { cx: p[0], cy: p[1], r: 9 }, 'fill:var(--surface);stroke:var(--muted);stroke-width:2.5');
      });
      T(L, 730, 255, '軸索終末', { a: 'middle', s: 14, c: C.muted });
      var spike = el(L, 'circle', { cx: 300, cy: 165, r: 11 }, 'fill:#E8962E;filter:drop-shadow(0 0 6px #E8962E)');
      /* threshold meter */
      var MX = 120, MW = 560, MY = 300;
      var mv = function (v) { return MX + (v + 85) / 50 * MW; };
      el(L, 'line', { x1: MX, x2: MX + MW, y1: MY, y2: MY }, 'stroke:var(--line-strong);stroke-width:8;stroke-linecap:round');
      var bar = el(L, 'line', { x1: mv(REST), y1: MY, y2: MY }, 'stroke-width:8;stroke-linecap:round');
      el(L, 'line', { x1: mv(TH), x2: mv(TH), y1: MY - 14, y2: MY + 14 }, 'stroke:#D3261F;stroke-width:3');
      T(L, mv(TH) + 6, MY - 10, '閾値 −55 mV', { s: 14, c: C.red, w: 700 });
      T(L, mv(REST), MY + 26, '静止 −70', { a: 'middle', s: 14, c: C.muted });
      var fires = false, pos = 0;
      L.on(function () {
        var vals = [a.value, b.value, c.value];
        var V = REST + vals[0] + vals[1] + vals[2];
        fires = V >= TH;
        vals.forEach(function (v, i) {
          dend[i].style.stroke = v > 0 ? C.green : v < 0 ? C.red : 'var(--line-strong)';
          dend[i].style.strokeWidth = 3 + Math.abs(v) * 0.7;
          txt(lab[i], v === 0 ? '静止' : (v > 0 ? '+' + v + ' mV 興奮性' : v + ' mV 抑制性'));
          lab[i].style.fill = v > 0 ? C.green : v < 0 ? C.red : C.muted;
        });
        soma.style.fill = fires ? '#E8962E' : 'var(--surface)';
        soma.style.stroke = fires ? '#E8962E' : 'var(--muted)';
        txt(somaT, f(V, 0) + ' mV');
        somaT.style.fill = fires ? '#fff' : C.ink;
        at(bar, { x2: mv(clamp(V, -85, -35)) }); bar.style.stroke = fires ? '#E8962E' : C.blue;
        spike.style.display = fires ? '' : 'none';
        oV.set(f(V, 0) + ' mV', fires ? 'good' : '');
        oF.set(fires ? 'はい — スパイク！' : 'いいえ', fires ? 'good' : 'bad');
        L.say(fires
          ? '入力の合計は静止電位より <b>' + f(V - REST, 0) + ' mV</b> 高く、しきい値を超えたので、スパイクが軸索を駆け下ります。これは<b>全か無か</b>です。'
          : '入力の合計は ' + f(V - REST, 0) + ' mV です。細胞体が −55 mV に達するには <b>+15 mV</b> が必要です。抑制性の入力は興奮性の入力を打ち消します。');
      });
      L.loop(function (dt) {
        if (!fires) return;
        pos = (pos + dt * 260) % 440;
        at(spike, { cx: 300 + pos });
      });
    }
  };

  /* =====================================================================
   * 2. Action potential — leaky integrate-and-fire with a spike shape
   * ===================================================================== */
  LABS['action-potential'] = {
    title: '膜を刺激してスパイクを数える',
    goal: '刺激電流を上げます。スパイクは高くなるでしょうか、それとも回数が増えるでしょうか？',
    h: 340,
    build: function (L) {
      var I = L.slider({ label: '刺激の強さ', min: 0, max: 40, step: 1, value: 20, fmt: function (v) { return v + ' mV'; } });
      var R = L.slider({ label: '不応期', min: 2, max: 20, step: 1, value: 4, fmt: function (v) { return v + ' ms'; } });
      var oN = L.out('スパイク数'), oR = L.out('発火頻度'), oP = L.out('スパイクのピーク'), oT = L.out('しきい値');
      var F = frame(L, { x: 70, y: 30, w: 700, h: 260, x0: 0, x1: 200, y0: -85, y1: 50, xt: [0, 50, 100, 150, 200], yt: [-70, -55, 0, 40], xl: '時間 (ms)', yl: '膜電位 (mV)' });
      var stim = el(L, 'rect', { x: F.sx(20), width: F.sx(180) - F.sx(20), y: 30, height: 260 }, 'fill:#E8962E;fill-opacity:.08');
      void stim;
      el(L, 'line', { x1: F.sx(0), x2: F.sx(200), y1: F.sy(-55), y2: F.sy(-55) }, 'stroke:#D3261F;stroke-width:1.5;stroke-dasharray:6 5');
      T(L, F.sx(200) - 4, F.sy(-55) - 6, 'しきい値', { a: 'end', s: 14, c: C.red, w: 700 });
      T(L, F.sx(100), 48, '20〜180 msに刺激', { a: 'middle', s: 14, c: '#C0761A', w: 600 });
      var trace = el(L, 'path', { fill: 'none' }, 'stroke:#3B7DD8;stroke-width:2.5;stroke-linejoin:round');
      L.on(function () {
        var dt = 0.25, V = -70, pts = [], spikes = 0, refr = 0, tau = 10;
        for (var t = 0; t <= 200; t += dt) {
          var on = t >= 20 && t < 180 ? I.value : 0;
          if (refr > 0) { refr -= dt; V = Math.min(V + dt * 2.5, -70 + (refr > 0 ? -5 : 0)); }
          else {
            V += dt * (-(V + 70) + on) / tau;
            if (V >= -55) {
              spikes++;
              pts.push([F.sx(t), F.sy(V)], [F.sx(t + 0.3), F.sy(40)], [F.sx(t + 1.0), F.sy(-75)]);
              V = -75; refr = R.value; t += 1.0;
              continue;
            }
          }
          pts.push([F.sx(t), F.sy(V)]);
        }
        at(trace, { d: poly(pts) });
        var rate = spikes / 0.16;
        oN.set(spikes, spikes ? 'good' : '');
        oR.set(f(rate, 0) + ' Hz');
        oP.set(spikes ? '+40 mV' : '—');
        oT.set('−55 mV');
        L.say(spikes === 0
          ? '駆動が<b>15 mV</b>未満だと、膜は閾値に達する前に元へ漏れ戻り、<b>スパイクはまったく起きません</b>。'
          : 'どのスパイクも同じ <b>+40 mV</b> でピークになります（全か無か）。入力が強いほど<b>1秒あたりのスパイクが増えます</b>（' + f(rate, 0) + ' Hz）。脳は強さを頻度で表します。不応期により上限は ' + f(1000 / (R.value + 1), 0) + ' Hz です。');
      });
    }
  };

  /* =====================================================================
   * 3. Synapse — transmitter release, clearance and the postsynaptic potential
   * ===================================================================== */
  LABS['synapse'] = {
    title: 'シナプスを調整する',
    goal: 'シナプス前細胞の発火頻度、受容体の数、再取り込みを変えます。次のニューロンは発火するでしょうか？',
    h: 340,
    build: function (L) {
      var rate = L.slider({ label: 'シナプス前のスパイク', min: 5, max: 100, step: 5, value: 30, fmt: function (v) { return v + ' Hz'; } });
      var rec = L.slider({ label: '受容体（相対値）', min: 0.2, max: 2, step: 0.1, value: 1, fmt: function (v) { return '×' + v.toFixed(1); } });
      var type = L.select({ label: '伝達物質', options: [['glu', 'グルタミン酸（興奮）'], ['gaba', 'GABA（抑制）']], value: 'glu' });
      var block = L.check({ label: '再取り込みを阻害（除去が遅くなる）', value: false });
      var oP = L.out('ピーク電位'), oF = L.out('次のニューロン');
      var F = frame(L, { x: 70, y: 30, w: 700, h: 120, x0: 0, x1: 300, y0: 0, y1: 1.6, xt: [], yt: [0, 1], yl: '間隙の伝達物質' });
      var G = frame(L, { x: 70, y: 190, w: 700, h: 110, x0: 0, x1: 300, y0: -80, y1: -45, xt: [0, 100, 200, 300], yt: [-70, -55], xl: '時間 (ms)', yl: 'シナプス後電位 (mV)' });
      el(L, 'line', { x1: G.sx(0), x2: G.sx(300), y1: G.sy(-55), y2: G.sy(-55) }, 'stroke:#D3261F;stroke-width:1.5;stroke-dasharray:6 5');
      var nt = el(L, 'path', {}, 'fill:#9B5FC0;fill-opacity:.25;stroke:#9B5FC0;stroke-width:2');
      var psp = el(L, 'path', { fill: 'none' }, 'stroke:#3B7DD8;stroke-width:2.5');
      var ticks = el(L, 'g');
      L.on(function () {
        var dt = 0.5, tauC = block.value ? 12 : 4, tauM = 15, n = 0, v = 0, pre = [], top = [], bot = [], peak = -70, crossed = false;
        var period = 1000 / rate.value, next = 10, sign = type.value === 'glu' ? 1 : -1;
        ticks.innerHTML = '';
        top.push([F.sx(0), F.sy(0)]);
        for (var t = 0; t <= 300; t += dt) {
          if (t >= next && t < 260) { n += 1; pre.push(t); next += period; }
          n -= dt * n / tauC;
          v += dt * (-v + sign * 3.2 * rec.value * n * 4) / tauM;
          var V = -70 + v;
          if (sign > 0) peak = Math.max(peak, V); else peak = Math.min(peak, V);
          if (V >= -55) crossed = true;
          top.push([F.sx(t), F.sy(Math.min(1.6, n))]);
          bot.push([G.sx(t), G.sy(clamp(V, -80, -45))]);
        }
        top.push([F.sx(300), F.sy(0)]);
        pre.forEach(function (t) { el(L, 'line', { x1: F.sx(t), x2: F.sx(t), y1: 150, y2: 160 }, 'stroke:#E8962E;stroke-width:2', ticks); });
        at(nt, { d: poly(top) + ' Z' });
        at(psp, { d: poly(bot) });
        oP.set(f(peak, 1) + ' mV', crossed ? 'good' : '');
        oF.set(crossed ? '発火' : (sign < 0 ? '抑えられた' : '静か'), crossed ? 'good' : sign < 0 ? 'bad' : '');
        L.say(sign < 0
          ? 'GABA は電位を<b>下げます</b>（ ' + f(peak, 1) + ' mV まで）。しきい値から遠ざかります。抑制は、脳が「今はだめ」と伝える方法です。'
          : crossed
            ? '伝達物質が除去されるより速くスパイクが届くので、電位が<b>加算</b>されて −55 mV を超えます。' + (block.value ? ' 再取り込みを阻害すると伝達物質が長く残ります。多くの薬はこの仕組みで働きます。' : '')
            : 'スパイクのたびに電位は少し上がりますが、次のスパイクの前に減衰します。頻度を上げる、受容体を増やす、再取り込みを阻害する、のいずれかを試してみましょう。');
      });
    }
  };

  /* =====================================================================
   * 4. How the brain learns — Hebbian conditioning
   * ===================================================================== */
  LABS['brain-learning'] = {
    title: '組み合わせでニューロンを教える — 「一緒に発火すれば結びつく」',
    goal: '最初、ベルは弱すぎて反応を引き起こせません。ベルと餌を何回か組み合わせてから、ベルだけを鳴らしてみましょう。',
    h: 330,
    build: function (L) {
      var eta = L.slider({ label: '学習率', min: 0.05, max: 0.5, step: 0.05, value: 0.2, fmt: function (v) { return v.toFixed(2); } });
      var decay = L.check({ label: '忘却（使わないシナプスは弱まる）', value: true });
      var oW = L.out('ベルのシナプス'), oR = L.out('ベルだけ →');
      var w = 0.1, hist = [w], last = null, TH = 0.5;
      el(L, 'circle', { cx: 90, cy: 90, r: 30 }, 'fill:var(--surface);stroke:#3B7DD8;stroke-width:3');
      T(L, 90, 96, '🔔', { a: 'middle', s: 22 });
      T(L, 90, 140, 'ベル', { a: 'middle', s: 15, w: 700 });
      el(L, 'circle', { cx: 90, cy: 230, r: 30 }, 'fill:var(--surface);stroke:#2E9E4F;stroke-width:3');
      T(L, 90, 237, '🍖', { a: 'middle', s: 22 });
      T(L, 90, 282, 'エサ', { a: 'middle', s: 15, w: 700 });
      var sBell = el(L, 'line', { x1: 120, y1: 98, x2: 262, y2: 150 }, 'stroke:#3B7DD8;stroke-linecap:round');
      el(L, 'line', { x1: 120, y1: 222, x2: 262, y2: 170 }, 'stroke:#2E9E4F;stroke-width:12;stroke-linecap:round');
      var wT = T(L, 190, 104, '', { a: 'middle', s: 14, w: 700, c: C.blue, mono: true });
      T(L, 190, 228, 'w = 1.00', { a: 'middle', s: 14, w: 700, c: C.green, mono: true });
      var post = el(L, 'circle', { cx: 300, cy: 160, r: 38 }, 'stroke-width:3');
      T(L, 300, 166, '唾液分泌', { a: 'middle', s: 14, w: 700 });
      var postT = T(L, 300, 222, '', { a: 'middle', s: 14, c: C.muted });
      var H = frame(L, { x: 430, y: 40, w: 340, h: 230, x0: 0, x1: 20, y0: 0, y1: 1.2, xt: [0, 5, 10, 15, 20], yt: [0, 0.5, 1], xl: '試行', yl: 'ベルのシナプス強度' });
      el(L, 'line', { x1: H.sx(0), x2: H.sx(20), y1: H.sy(TH), y2: H.sy(TH) }, 'stroke:#D3261F;stroke-width:1.5;stroke-dasharray:6 5');
      T(L, H.sx(20) - 4, H.sy(TH) - 6, '単独で引き起こせる強さ', { a: 'end', s: 14, c: C.red, w: 600 });
      var hp = el(L, 'path', { fill: 'none' }, 'stroke:#3B7DD8;stroke-width:2.5');
      var hd = el(L, 'g');
      function trial(bell, food) {
        var out = (bell ? w : 0) + (food ? 1 : 0) >= TH ? 1 : 0;
        if (bell && out) w += eta.value * (1.2 - w) * 0.6;      /* Hebb: pre and post both active, saturating */
        else if (decay.value) w *= 0.93;
        w = clamp(w, 0, 1.2);
        last = { bell: bell, food: food, out: out };
        hist.push(w); if (hist.length > 21) hist.shift();
        L.update();
      }
      L.button('ベル + 食べ物', function () { trial(true, true); }, { primary: true });
      L.button('ベルだけ', function () { trial(true, false); });
      L.button('食べ物だけ', function () { trial(false, true); });
      L.button('リセット', function () { w = 0.1; hist = [w]; last = null; L.update(); });
      L.on(function () {
        sBell.style.strokeWidth = 2 + w * 10;
        txt(wT, 'w = ' + f(w));
        var fire = last && last.out;
        post.style.fill = fire ? '#E8962E' : 'var(--surface)';
        post.style.stroke = fire ? '#E8962E' : 'var(--muted)';
        txt(postT, last ? (fire ? '発火' : '静止') : 'しきい値 0.5');
        at(hp, { d: poly(hist.map(function (v, i) { return [H.sx(i), H.sy(v)]; })) });
        hd.innerHTML = '';
        hist.forEach(function (v, i) { el(L, 'circle', { cx: H.sx(i), cy: H.sy(v), r: 5 }, 'fill:#3B7DD8', hd); });
        oW.set(f(w), w >= TH ? 'good' : '');
        oR.set(w >= TH ? '反応！' : '反応なし', w >= TH ? 'good' : 'bad');
        L.say(!last ? '<b>ベル＋餌</b>を押します。ベルが鳴っている間に餌でニューロンが発火するので、ベルのシナプスが強まります。'
          : w >= TH ? '学習完了: ベルのシナプスが強くなり、<b>それだけで</b>ニューロンを発火させられます。1つのシナプスで起こる古典的条件づけです。'
            : last.bell && !last.food ? 'ベルだけではニューロンを発火させるには弱すぎるので、何も学習されません' + (decay.value ? ' — しかも使われない結合は弱まっていきます。' : '.')
              : '強さ ' + f(w) + '：ペアリングを続けましょう。学習が起こるのは、入力と出力が<b>同時に</b>活性化したときだけです。');
      });
    }
  };

  /* =====================================================================
   * 5. Brain → artificial neuron — same sum, different output rules
   * ===================================================================== */
  LABS['brain-to-artificial'] = {
    title: '1つのニューロン、4つの出力規則',
    goal: '入力の発火頻度を設定してから、出力規則を切り替えます。生物のレートコーディングは、ReLUやシグモイドによく似ています。',
    h: 330,
    build: function (L) {
      var xs = [L.slider({ label: '入力 x₁（w = 0.8）', min: 0, max: 1, step: 0.05, value: 0.7, fmt: function (v) { return v.toFixed(2); } }),
        L.slider({ label: '入力 x₂（w = −0.5）', min: 0, max: 1, step: 0.05, value: 0.4, fmt: function (v) { return v.toFixed(2); } }),
        L.slider({ label: '入力 x₃（w = 0.6）', min: 0, max: 1, step: 0.05, value: 0.5, fmt: function (v) { return v.toFixed(2); } })];
      var rule = L.select({ label: '出力規則', options: [['bio', 'スパイク頻度'], ['step', 'ステップ関数'], ['sig', 'シグモイド'], ['relu', 'ReLU']], value: 'bio' });
      var oZ = L.out('z = Σwx + b'), oY = L.out('出力');
      var W = [0.8, -0.5, 0.6], B = -0.3;
      var fn = {
        bio: function (z) { return clamp((z - 0) * 1.6, 0, 1); },
        step: function (z) { return z >= 0 ? 1 : 0; },
        sig: function (z) { return sig(4 * z); },
        relu: function (z) { return Math.max(0, z); }
      };
      var names = { bio: '発火頻度（×100 Hz）', step: 'step(z)', sig: 'σ(4z)', relu: 'ReLU(z)' };
      var inT = [], edge = [];
      [70, 150, 230].forEach(function (y, i) {
        edge.push(el(L, 'line', { x1: 70, y1: y, x2: 220, y2: 150 }, 'stroke-linecap:round'));
        el(L, 'circle', { cx: 50, cy: y, r: 22 }, 'fill:var(--surface);stroke:var(--muted);stroke-width:2');
        inT.push(T(L, 50, y + 5, '', { a: 'middle', s: 14, w: 700, mono: true }));
        T(L, 140, y + (i === 1 ? -8 : i === 0 ? 30 : -24), 'w=' + f(W[i], 1), { a: 'middle', s: 14, c: C.muted });
      });
      el(L, 'circle', { cx: 250, cy: 150, r: 34 }, 'fill:var(--surface);stroke:var(--muted);stroke-width:2.5');
      T(L, 250, 146, 'Σ + b', { a: 'middle', s: 15, w: 700 });
      var zT = T(L, 250, 166, '', { a: 'middle', s: 14, mono: true, c: C.muted });
      T(L, 250, 210, 'b = −0.3', { a: 'middle', s: 14, c: C.muted });
      T(L, 150, 300, '樹状突起＋シナプス = 入力 × 重み', { a: 'middle', s: 14, c: C.muted });
      var F = frame(L, { x: 380, y: 30, w: 390, h: 240, x0: -1.2, x1: 1.2, y0: -0.1, y1: 1.2, xt: [-1, -0.5, 0, 0.5, 1], yt: [0, 0.5, 1], xl: '正味入力 z', yl: '' });
      var ttl = T(L, 575, 22, '', { a: 'middle', s: 15, w: 700 });
      var curve = el(L, 'path', { fill: 'none' }, 'stroke:#9B5FC0;stroke-width:3');
      var guide = el(L, 'line', {}, 'stroke:#E8962E;stroke-width:1.5;stroke-dasharray:4 4');
      var dot = el(L, 'circle', { r: 10 }, 'fill:#E8962E;stroke:var(--surface);stroke-width:3');
      L.on(function () {
        var z = B, g = fn[rule.value];
        xs.forEach(function (s, i) {
          z += W[i] * s.value; txt(inT[i], s.value.toFixed(1));
          edge[i].style.stroke = W[i] > 0 ? C.green : C.red;
          edge[i].style.strokeWidth = 1.5 + Math.abs(W[i] * s.value) * 9;
        });
        var y = g(z), pts = [];
        for (var u = -1.2; u <= 1.2001; u += 0.01) pts.push([F.sx(u), F.sy(Math.min(1.2, g(u)))]);
        at(curve, { d: poly(pts) });
        at(dot, { cx: F.sx(clamp(z, -1.2, 1.2)), cy: F.sy(Math.min(1.2, y)) });
        at(guide, { x1: F.sx(clamp(z, -1.2, 1.2)), x2: F.sx(clamp(z, -1.2, 1.2)), y1: F.sy(0), y2: F.sy(Math.min(1.2, y)) });
        txt(ttl, names[rule.value]);
        txt(zT, 'z=' + f(z));
        oZ.set(f(z)); oY.set(rule.value === 'bio' ? f(y * 100, 0) + ' Hz' : f(y), y > 0 ? 'good' : '');
        L.say({
          bio: '本物のニューロンは閾値未満では静かで、入力が増えると<b>より速く</b>発火し、やがて飽和します。',
          step: '1958のパーセプトロンは<b>発火する／しない</b>だけを残しました。しかしステップは傾きがゼロなので、勾配では学習できません。',
          sig: 'シグモイドは発火頻度の曲線を<b>滑らかに</b>したもので、勾配降下法で重みを学習できます。',
          relu: 'ReLUは頻度符号化の「静かな状態から立ち上がる」部分を写したものです。計算が安く、勾配が1なので、現在の標準になっています。'
        }[rule.value]);
      });
    }
  };

  /* =====================================================================
   * 6. Artificial neuron — weights, bias and a decision line on real points
   * ===================================================================== */
  LABS['artificial-neuron'] = {
    title: '決定線を操作する',
    goal: '重みとバイアスを動かして、赤と青を分けましょう。点をドラッグするか、パーセプトロンの規則に学習させます。',
    h: 360,
    build: function (L) {
      var w1 = L.slider({ label: '重み w₁', min: -3, max: 3, step: 0.1, value: 0.5, fmt: function (v) { return f(v, 1); } });
      var w2 = L.slider({ label: '重み w₂', min: -3, max: 3, step: 0.1, value: 1.5, fmt: function (v) { return f(v, 1); } });
      var bb = L.slider({ label: 'バイアス b', min: -5, max: 5, step: 0.1, value: -0.5, fmt: function (v) { return f(v, 1); } });
      var oA = L.out('正解率'), oE = L.out('誤り');
      var rnd = L.rand(7), pts = [];
      for (var i = 0; i < 9; i++) pts.push({ x: 1.1 + gauss(rnd) * 0.7, y: 1 + gauss(rnd) * 0.7, c: 1 });
      for (i = 0; i < 9; i++) pts.push({ x: -1.1 + gauss(rnd) * 0.7, y: -0.9 + gauss(rnd) * 0.7, c: 0 });
      var orig = JSON.parse(JSON.stringify(pts));
      var F = frame(L, { x: 40, y: 20, w: 320, h: 320, x0: -3, x1: 3, y0: -3, y1: 3, xt: [], yt: [] });
      var shade = el(L, 'g');
      var bound = el(L, 'line', {}, 'stroke:var(--text);stroke-width:2.5');
      var arrow = el(L, 'line', {}, 'stroke:#E8962E;stroke-width:3;marker-end:none');
      var dots = el(L, 'g');
      var cells = [];
      for (var gy = 0; gy < 16; gy++) for (var gx = 0; gx < 16; gx++) cells.push(el(L, 'rect', { x: 40 + gx * 20, y: 20 + gy * 20, width: 20, height: 20 }, '', shade));
      /* neuron diagram on the right */
      var dx = 430;
      el(L, 'circle', { cx: dx + 40, cy: 110, r: 24 }, 'fill:var(--surface);stroke:var(--muted);stroke-width:2');
      el(L, 'circle', { cx: dx + 40, cy: 250, r: 24 }, 'fill:var(--surface);stroke:var(--muted);stroke-width:2');
      T(L, dx + 40, 116, 'x₁', { a: 'middle', s: 16, w: 700 }); T(L, dx + 40, 256, 'x₂', { a: 'middle', s: 16, w: 700 });
      var e1 = el(L, 'line', { x1: dx + 64, y1: 115, x2: dx + 176, y2: 172 }, 'stroke-linecap:round');
      var e2 = el(L, 'line', { x1: dx + 64, y1: 245, x2: dx + 176, y2: 188 }, 'stroke-linecap:round');
      var l1 = T(L, dx + 120, 124, '', { a: 'middle', s: 14, mono: true, w: 700 });
      var l2 = T(L, dx + 120, 248, '', { a: 'middle', s: 14, mono: true, w: 700 });
      el(L, 'circle', { cx: dx + 210, cy: 180, r: 36 }, 'fill:var(--surface);stroke:var(--muted);stroke-width:2.5');
      T(L, dx + 210, 186, 'Σ → ステップ', { a: 'middle', s: 14, w: 700 });
      var bT = T(L, dx + 210, 240, '', { a: 'middle', s: 14, mono: true, c: C.muted });
      el(L, 'line', { x1: dx + 246, y1: 180, x2: dx + 300, y2: 180 }, 'stroke:var(--muted);stroke-width:3');
      T(L, dx + 305, 175, '青になる条件', { s: 14, c: C.muted }); T(L, dx + 305, 195, 'z ≥ 0', { s: 14, c: C.muted, mono: true });
      var eqT = T(L, dx + 170, 320, '', { a: 'middle', s: 14, mono: true });
      function z(p) { return w1.value * p.x + w2.value * p.y + bb.value; }
      function draw() {
        dots.innerHTML = '';
        pts.forEach(function (p) {
          var c = el(L, 'circle', { r: 10 }, 'stroke:var(--surface);stroke-width:2.5;fill:' + (p.c ? C.blue : C.red), dots);
          p.el = c;
          L.drag(c, function (x, y) { p.x = clamp(F.ix(x), -2.9, 2.9); p.y = clamp(F.iy(y), -2.9, 2.9); L.update(); });
        });
      }
      L.button('パーセプトロンのステップ', function () {
        var a = w1.value, b = w2.value, c = bb.value;
        pts.forEach(function (p) {
          var pred = a * p.x + b * p.y + c >= 0 ? 1 : 0, e = p.c - pred;
          if (e) { a += 0.3 * e * p.x; b += 0.3 * e * p.y; c += 0.3 * e; }
        });
        w1.set(clamp(+a.toFixed(1), -3, 3)); w2.set(clamp(+b.toFixed(1), -3, 3)); bb.set(clamp(+c.toFixed(1), -5, 5)); L.update();
      }, { primary: true });
      L.button('リセット', function () { pts = JSON.parse(JSON.stringify(orig)); draw(); w1.set(0.5); w2.set(1.5); bb.set(-0.5); L.update(); });
      draw();
      L.on(function () {
        var a = w1.value, b = w2.value, c = bb.value, k = 0;
        for (var gy = 0; gy < 16; gy++) for (var gx = 0; gx < 16; gx++) {
          var px = F.ix(50 + gx * 20), py = F.iy(30 + gy * 20);
          cells[k++].setAttribute('style', 'fill:' + (a * px + b * py + c >= 0 ? C.blue : C.red) + ';fill-opacity:.12');
        }
        /* boundary a x + b y + c = 0 clipped to the box */
        var P = [];
        if (Math.abs(b) > 1e-6) [-3, 3].forEach(function (x) { var y = -(a * x + c) / b; if (y >= -3 && y <= 3) P.push([x, y]); });
        if (Math.abs(a) > 1e-6) [-3, 3].forEach(function (y) { var x = -(b * y + c) / a; if (x >= -3 && x <= 3) P.push([x, y]); });
        if (P.length >= 2) { at(bound, { x1: F.sx(P[0][0]), y1: F.sy(P[0][1]), x2: F.sx(P[1][0]), y2: F.sy(P[1][1]) }); bound.style.display = ''; }
        else bound.style.display = 'none';
        var n = Math.hypot(a, b) || 1;
        at(arrow, { x1: F.sx(0), y1: F.sy(0), x2: F.sx(a / n * 1.2), y2: F.sy(b / n * 1.2) });
        var err = 0;
        pts.forEach(function (p) {
          at(p.el, { cx: F.sx(p.x), cy: F.sy(p.y) });
          var wrong = (z(p) >= 0 ? 1 : 0) !== p.c; if (wrong) err++;
          p.el.style.stroke = wrong ? '#E8962E' : 'var(--surface)'; p.el.style.strokeWidth = wrong ? 4 : 2.5;
        });
        [[e1, a, l1], [e2, b, l2]].forEach(function (q) {
          q[0].style.stroke = q[1] >= 0 ? C.green : C.red; q[0].style.strokeWidth = 1.5 + Math.abs(q[1]) * 3; txt(q[2], 'w=' + f(q[1], 1));
        });
        txt(bT, 'b = ' + f(c, 1));
        txt(eqT, 'z = ' + f(a, 1) + '·x₁ + ' + f(b, 1) + '·x₂ + ' + f(c, 1));
        var acc = (pts.length - err) / pts.length;
        oA.set(f(acc * 100, 0) + '%', err ? '' : 'good'); oE.set(err, err ? 'bad' : 'good');
        L.say(err === 0 ? 'すべての点が正しい側にあります。重みは線の<b>角度</b>（オレンジの矢印が「青」を指す）を決め、バイアスは線を<b>ずらし</b>ます。'
          : err + ' 個の点' + (err > 1 ? '' : '') + ' が誤った側にあります（オレンジの輪）。<b>パーセプトロンのステップ</b>を押しましょう。誤りのたびに w が ±0.3·x だけ動きます。');
      });
    }
  };

  /* =====================================================================
   * 7. Activation functions — value, slope and the vanishing gradient
   * ===================================================================== */
  LABS['activation-functions'] = {
    title: '活性化関数とその傾きを比較する',
    goal: '活性化関数を選び、オレンジの点をドラッグします。傾き f′(x) に注目しましょう。誤差逆伝播が掛け合わせるのはこれです。',
    h: 340,
    build: function (L) {
      var act = L.select({ label: '活性化関数', options: [['sig', 'シグモイド'], ['tanh', 'Tanh'], ['relu', 'ReLU'], ['leaky', 'Leaky'], ['gelu', 'GELU']], value: 'sig' });
      var showD = L.check({ label: '傾き f′(x) を表示', value: true });
      var oF = L.out('f(x)'), oD = L.out('f′(x)'), oV = L.out('傾き¹⁰（10層）');
      var A = {
        sig: [function (x) { return sig(x); }, function (x) { var s = sig(x); return s * (1 - s); }],
        tanh: [Math.tanh, function (x) { var t = Math.tanh(x); return 1 - t * t; }],
        relu: [function (x) { return Math.max(0, x); }, function (x) { return x > 0 ? 1 : 0; }],
        leaky: [function (x) { return x > 0 ? x : 0.1 * x; }, function (x) { return x > 0 ? 1 : 0.1; }],
        gelu: [function (x) { return 0.5 * x * (1 + Math.tanh(0.7978845608 * (x + 0.044715 * x * x * x))); },
          function (x) { var h = 1e-4, g = A.gelu[0]; return (g(x + h) - g(x - h)) / (2 * h); }]
      };
      var F = frame(L, { x: 60, y: 30, w: 700, h: 260, x0: -5, x1: 5, y0: -1.5, y1: 3, xt: [-4, -2, 0, 2, 4], yt: [-1, 0, 1, 2, 3], xl: '入力 x' });
      var dz = el(L, 'g');
      var dPath = el(L, 'path', { fill: 'none' }, 'stroke:#D3261F;stroke-width:2.5;stroke-dasharray:7 5');
      var fPath = el(L, 'path', { fill: 'none' }, 'stroke:#3B7DD8;stroke-width:3.5');
      var tan = el(L, 'line', {}, 'stroke:#E8962E;stroke-width:2');
      var x = 2.5;
      var h = el(L, 'circle', { r: 12 }, 'fill:#E8962E;stroke:var(--surface);stroke-width:3');
      T(L, 80, 54, 'f(x)', { s: 15, w: 700, c: C.blue });
      var dl = T(L, 130, 54, 'f′(x)', { s: 15, w: 700, c: C.red });
      L.drag(h, function (px) { x = clamp(F.ix(px), -4.9, 4.9); L.update(); }, { label: '入力 x：左右の矢印キー' });
      /* keyboard path (drag stays as a shortcut) */
      var xS = L.slider({ label: '入力 x', min: -4.9, max: 4.9, step: 0.1, value: x, fmt: function (v) { return v.toFixed(1); } });
      xS.input.addEventListener('input', function () { x = xS.value; }, true);
      L.on(function () { xS.set(Math.round(x * 10) / 10); });
      L.on(function () {
        var g = A[act.value], fp = [], dp = [];
        for (var u = -5; u <= 5.001; u += 0.05) {
          fp.push([F.sx(u), F.sy(clamp(g[0](u), -1.5, 3))]);
          dp.push([F.sx(u), F.sy(clamp(g[1](u), -1.5, 3))]);
        }
        at(fPath, { d: poly(fp) }); at(dPath, { d: poly(dp) });
        dPath.style.display = dl.style.display = showD.value ? '' : 'none';
        dz.innerHTML = '';
        /* shade where the slope is tiny: gradients vanish there */
        var inZone = false, x0 = 0;
        for (u = -5; u <= 5.001; u += 0.05) {
          var small = g[1](u) < 0.05;
          if (small && !inZone) { inZone = true; x0 = u; }
          if ((!small || u > 4.97) && inZone) { inZone = false; el(L, 'rect', { x: F.sx(x0), y: 30, width: F.sx(u) - F.sx(x0), height: 260 }, 'fill:#D3261F;fill-opacity:.07', dz); }
        }
        var y = g[0](x), d = g[1](x);
        at(h, { cx: F.sx(x), cy: F.sy(clamp(y, -1.5, 3)) });
        at(tan, { x1: F.sx(x - 1), y1: F.sy(clamp(y - d, -1.5, 3)), x2: F.sx(x + 1), y2: F.sy(clamp(y + d, -1.5, 3)) });
        var v10 = Math.pow(d, 10);
        oF.set(f(y, 3)); oD.set(f(d, 3), d < 0.05 ? 'bad' : d >= 0.99 ? 'good' : '');
        oV.set(v10 < 1e-4 ? v10.toExponential(1) : f(v10, 4), v10 < 0.01 ? 'bad' : v10 > 0.5 ? 'good' : 'warn');
        L.say(d < 0.05 ? '平らな領域（赤い影）：傾き ≈ 0 なので、ほとんど勾配が戻らず、ニューロンは<b>学習をやめます</b>。'
          : act.value === 'sig' ? 'シグモイドの傾きは最大でも <b>0.25</b> です。10層重ねると、勾配はよくても ' + f(Math.pow(0.25, 10) * 1e6, 1) + '×10⁻⁶ まで縮みます。これが勾配消失です。'
            : act.value === 'relu' && x > 0 ? 'ReLU の傾きは x > 0 でちょうど <b>1</b> なので、勾配は深い層を通っても変わりません。'
              : '傾き ' + f(d, 3) + ' です（この点）。このような層を10層通ると、勾配は ×' + (v10 < 1e-4 ? v10.toExponential(1) : f(v10, 4)) + '.');
      });
    }
  };

  /* =====================================================================
   * 8. Forward pass — a 2-3-1 network, live values on every node
   * ===================================================================== */
  LABS['forward-pass'] = {
    title: '自分の入力をネットワークに通す',
    goal: 'x₁ と x₂ を動かして、各層が再計算される様子を見ましょう。線の太さは、各重みの寄与の大きさです。',
    h: 340,
    build: function (L) {
      var x1 = L.slider({ label: '入力 x₁', min: -2, max: 2, step: 0.1, value: 1, fmt: function (v) { return f(v, 1); } });
      var x2 = L.slider({ label: '入力 x₂', min: -2, max: 2, step: 0.1, value: -0.5, fmt: function (v) { return f(v, 1); } });
      var act = L.select({ label: '隠れ層の活性化', options: [['relu', 'ReLU'], ['tanh', 'Tanh'], ['sig', 'シグモイド']], value: 'relu' });
      var oY = L.out('出力 ŷ'), oC = L.out('クラス');
      var W1 = [[1.2, -0.8], [-0.6, 1.4], [0.9, 0.7]], B1 = [0.1, -0.2, -0.4], W2 = [1.5, -1.3, 1.1], B2 = -0.3;
      var g = { relu: function (z) { return Math.max(0, z); }, tanh: Math.tanh, sig: sig }[act.value];
      var IN = [[110, 110], [110, 230]], HID = [[380, 70], [380, 170], [380, 270]], OUT = [650, 170];
      var e1 = [], e2 = [];
      HID.forEach(function (h, j) { IN.forEach(function (p, i) { e1.push({ i: i, j: j, el: el(L, 'line', { x1: p[0], y1: p[1], x2: h[0], y2: h[1] }, 'stroke-linecap:round') }); }); });
      HID.forEach(function (h, j) { e2.push(el(L, 'line', { x1: h[0], y1: h[1], x2: OUT[0], y2: OUT[1] }, 'stroke-linecap:round')); });
      function node(p, r, lab) {
        var c = el(L, 'circle', { cx: p[0], cy: p[1], r: r }, 'stroke-width:2.5;stroke:var(--muted);fill:var(--surface)');
        var t = T(L, p[0], p[1] + 6, '', { a: 'middle', s: 15, w: 800, mono: true });
        T(L, p[0], p[1] - r - 8, lab, { a: 'middle', s: 14, c: C.muted });
        return { c: c, t: t };
      }
      var nI = IN.map(function (p, i) { return node(p, 30, 'x' + (i + 1)); });
      var nH = HID.map(function (p, j) { return node(p, 30, 'h' + (j + 1)); });
      var nO = node(OUT, 36, 'ŷ = σ(z)');
      var zT = HID.map(function (p) { return T(L, p[0] + 42, p[1] + 5, '', { s: 14, mono: true, c: C.muted }); });
      T(L, 110, 320, 'input', { a: 'middle', s: 14, c: C.muted }); T(L, 380, 330, '隠れ層（z → 活性化）', { a: 'middle', s: 14, c: C.muted }); T(L, 650, 240, '出力', { a: 'middle', s: 14, c: C.muted });
      function fill(n, v, max) { var k = clamp(Math.abs(v) / max, 0, 1); n.c.style.fill = 'color-mix(in srgb,' + (v >= 0 ? C.blue : C.red) + ' ' + Math.round(k * 70) + '%, var(--surface))'; }
      L.on(function () {
        g = { relu: function (z) { return Math.max(0, z); }, tanh: Math.tanh, sig: sig }[act.value];
        var x = [x1.value, x2.value];
        var z = W1.map(function (r, j) { return r[0] * x[0] + r[1] * x[1] + B1[j]; });
        var h = z.map(g);
        var zo = B2 + h.reduce(function (s, v, j) { return s + W2[j] * v; }, 0), y = sig(zo);
        x.forEach(function (v, i) { txt(nI[i].t, f(v, 1)); fill(nI[i], v, 2); });
        h.forEach(function (v, j) { txt(nH[j].t, f(v)); fill(nH[j], v, 2); txt(zT[j], 'z=' + f(z[j])); });
        txt(nO.t, f(y)); fill(nO, y - 0.5, 0.5);
        e1.forEach(function (e) { var c = W1[e.j][e.i] * x[e.i]; e.el.style.stroke = c >= 0 ? C.green : C.red; e.el.style.strokeWidth = 1 + Math.min(12, Math.abs(c) * 4); e.el.style.opacity = Math.abs(c) < 0.05 ? 0.25 : 0.85; });
        var best = 0, bv = -1;
        e2.forEach(function (e, j) { var c = W2[j] * h[j]; e.style.stroke = c >= 0 ? C.green : C.red; e.style.strokeWidth = 1 + Math.min(12, Math.abs(c) * 4); e.style.opacity = Math.abs(c) < 0.05 ? 0.25 : 0.85; if (Math.abs(c) > bv) { bv = Math.abs(c); best = j; } });
        oY.set(f(y, 3)); oC.set(y >= 0.5 ? '陽性' : '陰性', y >= 0.5 ? 'good' : 'bad');
        var dead = h.filter(function (v) { return v === 0; }).length;
        L.say('層ごとに z = W·x + b を計算し、次に活性化関数を通します。いま出力を最も押し上げているのは <b>h' + (best + 1) + '</b> です。' +
          (dead ? ' ' + dead + ' 個の ReLU ニューロン' + (dead > 1 ? '' : '') + ' が<b>オフ</b>（z < 0 → 0）で、何も伝えません。' : ''));
      });
    }
  };

  /* =====================================================================
   * 9. Loss — MSE vs MAE vs Huber, with an outlier
   * ===================================================================== */
  LABS['loss-function'] = {
    title: '直線を当てはめて損失を体感する',
    goal: '傾きと切片を動かして損失を小さくします。その後、外れ値を加えてMSEとMAEを比べましょう。',
    h: 340,
    build: function (L) {
      var m = L.slider({ label: '傾き', min: -1, max: 3, step: 0.05, value: 0.6, fmt: function (v) { return f(v); } });
      var c = L.slider({ label: '切片', min: -3, max: 5, step: 0.1, value: 2, fmt: function (v) { return f(v, 1); } });
      var loss = L.select({ label: '損失', options: [['mse', 'MSE'], ['mae', 'MAE'], ['huber', 'Huber']], value: 'mse' });
      var out = L.check({ label: 'x = 8 に外れ値を追加', value: false });
      var oL = L.out('損失'), oB = L.out('達成可能な最高値');
      var base = [[1, 2.3], [2, 3.4], [3, 4.1], [4, 5.4], [5, 6.2], [6, 7.1], [7, 8.3]];
      var F = frame(L, { x: 60, y: 20, w: 460, h: 290, x0: 0, x1: 9, y0: 0, y1: 14, xt: [0, 2, 4, 6, 8], yt: [0, 4, 8, 12] });
      var resG = el(L, 'g'), ln = el(L, 'line', {}, 'stroke:#9B5FC0;stroke-width:3'), dotG = el(L, 'g');
      var bars = el(L, 'g');
      T(L, 560, 40, '各点の損失への寄与', { s: 14, c: C.muted });
      var lossOf = {
        mse: function (r) { return r * r; }, mae: function (r) { return Math.abs(r); },
        huber: function (r) { var a = Math.abs(r); return a <= 1 ? 0.5 * r * r : a - 0.5; }
      };
      function total(data, mm, cc, fn) { return data.reduce(function (s, p) { return s + fn(p[1] - (mm * p[0] + cc)); }, 0) / data.length; }
      L.button('最適な当てはめを探す', function () {
        var data = base.concat(out.value ? [[8, 13]] : []), fn = lossOf[loss.value], best = [1e9, 0, 0];
        for (var a = -1; a <= 3.001; a += 0.05) for (var b = -3; b <= 5.001; b += 0.1) { var v = total(data, a, b, fn); if (v < best[0]) best = [v, a, b]; }
        m.set(+best[1].toFixed(2)); c.set(+best[2].toFixed(1)); L.update();
      }, { primary: true });
      L.on(function () {
        var data = base.concat(out.value ? [[8, 13]] : []), fn = lossOf[loss.value];
        resG.innerHTML = ''; dotG.innerHTML = ''; bars.innerHTML = '';
        at(ln, { x1: F.sx(0), y1: F.sy(c.value), x2: F.sx(9), y2: F.sy(m.value * 9 + c.value) });
        var parts = data.map(function (p) { return fn(p[1] - (m.value * p[0] + c.value)); }), tot = parts.reduce(function (s, v) { return s + v; }, 0);
        data.forEach(function (p, i) {
          var yh = m.value * p[0] + c.value, r = p[1] - yh, x = F.sx(p[0]), y1 = F.sy(p[1]), y2 = F.sy(clamp(yh, 0, 14));
          if (loss.value === 'mse') { var s = Math.abs(y2 - y1); el(L, 'rect', { x: x, y: Math.min(y1, y2), width: Math.min(s, 520 - x), height: s }, 'fill:#D3261F;fill-opacity:.12;stroke:#D3261F;stroke-opacity:.4', resG); }
          el(L, 'line', { x1: x, x2: x, y1: y1, y2: y2 }, 'stroke:#D3261F;stroke-width:2', resG);
          el(L, 'circle', { cx: x, cy: y1, r: 9 }, 'stroke:var(--surface);stroke-width:2.5;fill:' + (i === 7 ? C.amber : C.blue), dotG);
          var share = tot > 0 ? parts[i] / tot : 0;
          el(L, 'rect', { x: 560, y: 56 + i * 30, width: Math.max(2, share * 200), height: 20, rx: 4 }, 'fill:' + (i === 7 ? C.amber : C.blue), bars);
          T(L, 566 + Math.max(2, share * 200), 72 + i * 30, f(share * 100, 0) + '%', { s: 14, mono: true }, bars);
          void r;
        });
        var v = tot / data.length, best = 1e9;
        for (var a = -1; a <= 3.001; a += 0.1) for (var b = -3; b <= 5.001; b += 0.2) best = Math.min(best, total(data, a, b, fn));
        oL.set(f(v, 3), v - best < 0.05 ? 'good' : ''); oB.set(f(best, 3));
        var share8 = out.value && tot > 0 ? parts[7] / tot : 0;
        L.say(out.value ? '外れ値ひとつが<b>' + f(share8 * 100, 0) + '%</b>を占めています。損失関数: ' + loss.value.toUpperCase() + '. ' +
          (loss.value === 'mse' ? '二乗すると大きな誤差が支配的になるので、最適な直線は外れ値のほうへ曲がります。' : 'MAE と Huber は大きな誤差に対して直線的にしか増えないので、外れ値1つの影響はずっと小さくなります。')
          : loss.value === 'mse' ? 'MSE = <b>赤い正方形</b>の平均です。スライダーで小さくするか、「最適な当てはめを探す」を押しましょう。' : '損失 = 赤いすき間の平均の大きさ。スライダーで小さくしましょう。');
      });
    }
  };

  /* =====================================================================
   * 10. Gradient descent on one weight — learning rate and start point
   * ===================================================================== */
  LABS['nn-gradient-descent'] = {
    title: '損失曲線を転がり落ちる',
    goal: '開始点をドラッグし、学習率を設定してから「ステップ」か「実行」を押します。より深い谷へ到達できるでしょうか？発散させることはできますか？',
    h: 340,
    build: function (L) {
      var lr = L.slider({ label: '学習率 η', min: 0.01, max: 0.6, step: 0.01, value: 0.1, fmt: function (v) { return v.toFixed(2); } });
      var oW = L.out('w'), oL = L.out('損失'), oS = L.out('手順'), oG = L.out('勾配');
      var Lf = function (w) { return 0.1 * Math.pow(w, 4) - 0.8 * w * w + 0.35 * w + 2; };
      var dL = function (w) { return 0.4 * w * w * w - 1.6 * w + 0.35; };
      var F = frame(L, { x: 60, y: 20, w: 700, h: 280, x0: -3.5, x1: 3.5, y0: -1, y1: 9, xt: [-3, -2, -1, 0, 1, 2, 3], yt: [0, 4, 8], xl: '重み w', yl: '損失' });
      var pts = [];
      for (var u = -3.5; u <= 3.501; u += 0.02) pts.push([F.sx(u), F.sy(Lf(u))]);
      el(L, 'path', { d: poly(pts), fill: 'none' }, 'stroke:#9B5FC0;stroke-width:3');
      var trail = el(L, 'path', { fill: 'none' }, 'stroke:#E8962E;stroke-width:2;stroke-dasharray:5 4');
      var trailDots = el(L, 'g');
      var tan = el(L, 'line', {}, 'stroke:#D3261F;stroke-width:2');
      var ball = el(L, 'circle', { r: 12 }, 'fill:#E8962E;stroke:var(--surface);stroke-width:3');
      var start = 2.8, path = [start], running = false, diverged = false;
      L.drag(ball, function (px) { start = clamp(F.ix(px), -3.3, 3.3); path = [start]; diverged = false; running = false; L.update(); });
      /* keyboard path (drag stays as a shortcut) */
      var sS = L.slider({ label: '開始点', min: -3.3, max: 3.3, step: 0.1, value: start, fmt: function (v) { return v.toFixed(1); } });
      sS.input.addEventListener('input', function () { start = sS.value; path = [start]; diverged = false; running = false; }, true);
      L.on(function () { sS.set(Math.round(start * 10) / 10); });
      function step() {
        var w = path[path.length - 1];
        if (diverged) return;
        var nw = w - lr.value * dL(w);
        if (!isFinite(nw) || Math.abs(nw) > 6) { diverged = true; running = false; }
        else path.push(nw);
        L.update();
      }
      L.button('ステップ関数', step);
      var runB = L.button('ラン', function () { running = !running; }, { primary: true });
      L.button('リセット', function () { path = [start]; diverged = false; running = false; L.update(); });
      var acc = 0;
      L.loop(function (dt) {
        runB.textContent = running ? '間を置く' : 'ラン';
        if (!running) return;
        acc += dt; if (acc < 0.18) return; acc = 0;
        var w = path[path.length - 1];
        if (Math.abs(dL(w)) < 1e-3 || path.length > 200) { running = false; return; }
        step();
      });
      L.on(function () {
        var w = path[path.length - 1], g = dL(w);
        at(ball, { cx: F.sx(clamp(w, -3.5, 3.5)), cy: F.sy(clamp(Lf(w), -1, 9)) });
        at(tan, { x1: F.sx(clamp(w - 0.6, -3.5, 3.5)), y1: F.sy(clamp(Lf(w) - 0.6 * g, -1, 9)), x2: F.sx(clamp(w + 0.6, -3.5, 3.5)), y2: F.sy(clamp(Lf(w) + 0.6 * g, -1, 9)) });
        at(trail, { d: poly(path.map(function (v) { return [F.sx(clamp(v, -3.5, 3.5)), F.sy(clamp(Lf(v), -1, 9))]; })) });
        trailDots.innerHTML = '';
        path.slice(-40).forEach(function (v) { el(L, 'circle', { cx: F.sx(clamp(v, -3.5, 3.5)), cy: F.sy(clamp(Lf(v), -1, 9)), r: 4 }, 'fill:#E8962E;opacity:.6', trailDots); });
        oW.set(f(w)); oL.set(f(Lf(w), 3)); oS.set(path.length - 1); oG.set(f(g, 3), Math.abs(g) < 0.01 ? 'good' : '');
        var conv = Math.abs(g) < 0.01;
        L.say(diverged ? '更新が行き過ぎて w が飛んでいきました。<b>学習率が大きすぎます</b>。η を下げてリセットしましょう。'
          : conv ? (w < 0 ? '<b>より深い（大域的な）谷</b>に収束しました。ステップ数: ' + (path.length - 1) + ' ステップ。' : '<b>浅い局所的な谷</b>で止まりました。ここでも傾きは 0 です。もっと左から始めるか、η を大きくして谷を飛び越えましょう。')
            : '各ステップで w は −η × 傾き（赤い接線）だけ動きます。急な傾きは大きなステップ、平らなら小さなステップです。');
      });
    }
  };

  /* =====================================================================
   * 11. Backprop & the chain rule — a computational graph with live gradients
   * ===================================================================== */
  LABS['backprop-chain-rule'] = {
    title: '連鎖律を自分で確かめる',
    goal: 'x、w、b、目標 y を変えてみましょう。順伝播の値は青、勾配は赤です。誤差逆伝播と数値的な確認を比べます。',
    h: 330,
    build: function (L) {
      var X = L.slider({ label: '入力 x', min: -2, max: 2, step: 0.1, value: 1.5, fmt: function (v) { return f(v, 1); } });
      var Wt = L.slider({ label: '重み w', min: -2, max: 2, step: 0.05, value: 0.8, fmt: function (v) { return f(v); } });
      var Bs = L.slider({ label: 'バイアス b', min: -2, max: 2, step: 0.05, value: -0.2, fmt: function (v) { return f(v); } });
      var Y = L.slider({ label: '目標 y', min: 0, max: 1, step: 0.05, value: 0.2, fmt: function (v) { return f(v); } });
      var oA = L.out('∂L/∂w 誤差逆伝播'), oN = L.out('∂L/∂w 数値');
      var N = {
        x: [60, 70], w: [60, 200], m: [230, 115], b: [230, 245], z: [400, 170], a: [560, 170], L: [720, 170]
      };
      var E = [['x', 'm'], ['w', 'm'], ['m', 'z'], ['b', 'z'], ['z', 'a'], ['a', 'L']];
      E.forEach(function (e) { el(L, 'line', { x1: N[e[0]][0], y1: N[e[0]][1], x2: N[e[1]][0], y2: N[e[1]][1] }, 'stroke:var(--line-strong);stroke-width:2.5'); });
      var lab = { x: 'x', w: 'w', m: '×', b: 'b', z: '+', a: 'σ', L: '(a−y)²' }, V = {}, G = {};
      Object.keys(N).forEach(function (k) {
        var p = N[k];
        el(L, k === 'L' ? 'rect' : 'circle', k === 'L' ? { x: p[0] - 46, y: p[1] - 28, width: 92, height: 56, rx: 12 } : { cx: p[0], cy: p[1], r: 30 }, 'fill:var(--surface);stroke:var(--muted);stroke-width:2.5');
        T(L, p[0], p[1] + 6, lab[k], { a: 'middle', s: k === 'L' ? 14 : 17, w: 800 });
        V[k] = T(L, p[0], p[1] - 40, '', { a: 'middle', s: 14, mono: true, w: 700, c: C.blue });
        G[k] = T(L, p[0], p[1] + 52, '', { a: 'middle', s: 14, mono: true, w: 700, c: C.red });
      });
      var chain = T(L, 400, 324, '', { a: 'middle', s: 14, mono: true });
      L.button('勾配ステップ（η = 1）', function () {
        var r = compute(Wt.value, Bs.value); Wt.set(clamp(+(Wt.value - r.gw).toFixed(2), -2, 2)); Bs.set(clamp(+(Bs.value - r.gb).toFixed(2), -2, 2)); L.update();
      }, { primary: true });
      function compute(w, b) {
        var x = X.value, y = Y.value, m = w * x, z = m + b, a = sig(z), l = (a - y) * (a - y);
        var dA = 2 * (a - y), dZ = dA * a * (1 - a);
        return { m: m, z: z, a: a, l: l, dA: dA, dZ: dZ, gw: dZ * x, gb: dZ, gx: dZ * w };
      }
      L.on(function () {
        var r = compute(Wt.value, Bs.value);
        txt(V.x, 'x=' + f(X.value, 1)); txt(V.w, 'w=' + f(Wt.value)); txt(V.m, f(r.m)); txt(V.b, 'b=' + f(Bs.value)); txt(V.z, 'z=' + f(r.z)); txt(V.a, 'a=' + f(r.a, 3)); txt(V.L, 'L=' + f(r.l, 4));
        txt(G.L, '1'); txt(G.a, '∂=' + f(r.dA, 3)); txt(G.z, '∂=' + f(r.dZ, 3)); txt(G.m, '∂=' + f(r.dZ, 3)); txt(G.b, '∂=' + f(r.gb, 3)); txt(G.w, '∂=' + f(r.gw, 3)); txt(G.x, '∂=' + f(r.gx, 3));
        var h = 1e-5, num = (compute(Wt.value + h, Bs.value).l - compute(Wt.value - h, Bs.value).l) / (2 * h);
        txt(chain, '∂L/∂w = 2(a−y) · a(1−a) · x = ' + f(r.dA, 3) + ' · ' + f(r.a * (1 - r.a), 3) + ' · ' + f(X.value, 1) + ' = ' + f(r.gw, 4));
        oA.set(f(r.gw, 5)); oN.set(f(num, 5), Math.abs(num - r.gw) < 1e-6 ? 'good' : 'bad');
        L.say('誤差逆伝播は、損失から w までの<b>局所的な傾き</b>を掛け合わせます。数値的な確認（w を ±0.00001 ずらす）と一致するので、連鎖律は正しいと分かります。' +
          (r.a * (1 - r.a) < 0.05 ? ' 注意: σ が飽和している（a(1−a) ≈ 0）ので、勾配はごくわずかです。' : ''));
      });
    }
  };

  /* =====================================================================
   * 12. Training loop — logistic regression learning live
   * ===================================================================== */
  LABS['training-loop'] = {
    title: 'モデルがエポックごとに学習する様子を見る',
    goal: '「学習」を押します。1ティックごとに順伝播 → 損失 → 逆伝播 → 更新が進みます。とても小さい学習率と、とても大きい学習率の両方を試しましょう。',
    h: 340,
    build: function (L) {
      var lr = L.slider({ label: '学習率', min: 0.01, max: 3, step: 0.01, value: 0.3, fmt: function (v) { return v.toFixed(2); } });
      var ds = L.select({ label: 'データ', options: [['easy', '分離可能'], ['noisy', '重なりあり']], value: 'easy' });
      var oE = L.out('エポック'), oL = L.out('損失'), oA = L.out('正解率');
      var data, w, hist, ep, running = false;
      function makeData() {
        var rnd = L.rand(ds.value === 'easy' ? 11 : 5), s = ds.value === 'easy' ? 0.55 : 1.05; data = [];
        for (var i = 0; i < 30; i++) data.push([1 + gauss(rnd) * s, 0.8 + gauss(rnd) * s, 1], [-1 + gauss(rnd) * s, -0.8 + gauss(rnd) * s, 0]);
        w = [-1.5, 0.4, 1]; hist = []; ep = 0;
      }
      makeData();
      var F = frame(L, { x: 30, y: 20, w: 300, h: 300, x0: -3, x1: 3, y0: -3, y1: 3, xt: [], yt: [] });
      var grid = el(L, 'g'), cells = [];
      for (var gy = 0; gy < 15; gy++) for (var gx = 0; gx < 15; gx++) cells.push(el(L, 'rect', { x: 30 + gx * 20, y: 20 + gy * 20, width: 20, height: 20 }, '', grid));
      var bound = el(L, 'line', {}, 'stroke:var(--text);stroke-width:2.5');
      var dots = el(L, 'g');
      var H = frame(L, { x: 420, y: 30, w: 350, h: 260, x0: 0, x1: 100, y0: 0, y1: 1, xt: [0, 25, 50, 75, 100], yt: [0, 0.5, 1], xl: 'エポック', yl: '損失' });
      var curve = el(L, 'path', { fill: 'none' }, 'stroke:#D3261F;stroke-width:2.5');
      function lossAcc() {
        var l = 0, ok = 0;
        data.forEach(function (p) { var a = sig(w[0] * p[0] + w[1] * p[1] + w[2]); l -= p[2] ? Math.log(a + 1e-9) : Math.log(1 - a + 1e-9); if ((a >= 0.5 ? 1 : 0) === p[2]) ok++; });
        return [l / data.length, ok / data.length];
      }
      function epoch() {
        var g = [0, 0, 0];
        data.forEach(function (p) { var e = sig(w[0] * p[0] + w[1] * p[1] + w[2]) - p[2]; g[0] += e * p[0]; g[1] += e * p[1]; g[2] += e; });
        for (var k = 0; k < 3; k++) w[k] -= lr.value * g[k] / data.length;
        ep++; hist.push(lossAcc()[0]);
      }
      var runB = L.button('学習', function () { running = !running; }, { primary: true });
      L.button('1エポック', function () { epoch(); L.update(); });
      L.button('リセット', function () { running = false; makeData(); L.update(); });
      var lastDs = ds.value, acc = 0;
      L.loop(function (dt) {
        runB.textContent = running ? '間を置く' : '学習';
        if (!running) return;
        acc += dt; if (acc < 0.06) return; acc = 0;
        if (ep >= 100) { running = false; return; }
        epoch(); L.update();
      });
      L.on(function () {
        if (ds.value !== lastDs) { lastDs = ds.value; running = false; makeData(); }
        var k = 0;
        for (var gy = 0; gy < 15; gy++) for (var gx = 0; gx < 15; gx++) {
          var a = sig(w[0] * F.ix(40 + gx * 20) + w[1] * F.iy(30 + gy * 20) + w[2]);
          cells[k++].setAttribute('style', 'fill:' + (a >= 0.5 ? C.blue : C.red) + ';fill-opacity:' + (0.05 + Math.abs(a - 0.5) * 0.3).toFixed(2));
        }
        var P = [];
        if (Math.abs(w[1]) > 1e-6) [-3, 3].forEach(function (x) { var y = -(w[0] * x + w[2]) / w[1]; if (y >= -3 && y <= 3) P.push([x, y]); });
        if (Math.abs(w[0]) > 1e-6) [-3, 3].forEach(function (y) { var x = -(w[1] * y + w[2]) / w[0]; if (x >= -3 && x <= 3) P.push([x, y]); });
        if (P.length >= 2) { bound.style.display = ''; at(bound, { x1: F.sx(P[0][0]), y1: F.sy(P[0][1]), x2: F.sx(P[1][0]), y2: F.sy(P[1][1]) }); } else bound.style.display = 'none';
        dots.innerHTML = '';
        data.forEach(function (p) { el(L, 'circle', { cx: F.sx(clamp(p[0], -2.9, 2.9)), cy: F.sy(clamp(p[1], -2.9, 2.9)), r: 6.5 }, 'stroke:var(--surface);stroke-width:1.5;fill:' + (p[2] ? C.blue : C.red), dots); });
        var maxL = Math.max(1, hist[0] || 1);
        at(curve, { d: hist.length ? poly(hist.map(function (v, i) { return [H.sx(i + 1), H.sy(clamp(v / maxL, 0, 1))]; })) : '' });
        var la = lossAcc();
        oE.set(ep); oL.set(f(la[0], 3)); oA.set(f(la[1] * 100, 0) + '%', la[1] > 0.9 ? 'good' : '');
        var osc = hist.length > 5 && hist[hist.length - 1] > hist[hist.length - 3];
        L.say(ep === 0 ? 'モデルは悪い直線から始まります。<b>学習</b>を押しましょう。'
          : osc ? 'エポック間で損失が<b>増えています</b>。学習率が大きすぎて、更新が行き過ぎています。'
            : ep >= 100 ? '完了: 100 エポック。 ' + (ds.value === 'noisy' ? 'クラスが重なっていると損失は 0 になりません。どんな直線でも、誤った側に来る点があります。' : 'モデルの確信が強まるにつれ、損失はゆっくり下がり続けます。')
              : 'エポック ' + ep + ': 損失 ' + f(la[0], 3) + '。エポックごとに 順伝播 → 損失 → 勾配 → 更新 を繰り返します。');
      });
    }
  };

  /* =====================================================================
   * 13. XOR — no hidden layer can't, a few hidden units can
   * ===================================================================== */
  LABS['xor-hidden-layers'] = {
    title: 'XORでネットワークを学習させる',
    goal: '隠れユニットの数を選んで「学習」を押します。隠れユニットが0個で、4つの角をすべて正しく分類できるでしょうか？',
    h: 340,
    build: function (L) {
      var nh = L.select({ label: '隠れユニット', options: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [6, '6']], value: 3 });
      var lr = L.slider({ label: '学習率', min: 0.1, max: 3, step: 0.1, value: 1, fmt: function (v) { return v.toFixed(1); } });
      var oE = L.out('エポック'), oL = L.out('損失'), oA = L.out('正しい角');
      var X = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
      var seed = 3, net, ep, running = false, hist;
      function init() {
        var rnd = L.rand(seed), h = +nh.value;
        net = { h: h, W: [], b: [], V: [], c: 0 };
        for (var j = 0; j < h; j++) { net.W.push([gauss(rnd) * 1.2, gauss(rnd) * 1.2]); net.b.push(gauss(rnd) * 0.5); net.V.push(gauss(rnd) * 1.2); }
        if (!h) { net.V = [gauss(rnd), gauss(rnd)]; }
        ep = 0; hist = [];
      }
      function fwd(x1, x2) {
        if (!net.h) return { y: sig(net.V[0] * x1 + net.V[1] * x2 + net.c), hd: [] };
        var hd = net.W.map(function (w, j) { return Math.tanh(w[0] * x1 + w[1] * x2 + net.b[j]); });
        return { y: sig(net.c + hd.reduce(function (s, v, j) { return s + net.V[j] * v; }, 0)), hd: hd };
      }
      function epoch() {
        var h = net.h, gW = net.W.map(function () { return [0, 0]; }), gb = net.b.map(function () { return 0; }), gV = net.V.map(function () { return 0; }), gc = 0, l = 0;
        X.forEach(function (p) {
          var r = fwd(p[0], p[1]), e = r.y - p[2];
          l -= p[2] ? Math.log(r.y + 1e-9) : Math.log(1 - r.y + 1e-9);
          gc += e;
          if (!h) { gV[0] += e * p[0]; gV[1] += e * p[1]; return; }
          r.hd.forEach(function (v, j) {
            gV[j] += e * v;
            var d = e * net.V[j] * (1 - v * v);
            gW[j][0] += d * p[0]; gW[j][1] += d * p[1]; gb[j] += d;
          });
        });
        var s = lr.value / 4;
        net.c -= s * gc;
        net.V = net.V.map(function (v, j) { return v - s * gV[j]; });
        net.W = net.W.map(function (w, j) { return [w[0] - s * gW[j][0], w[1] - s * gW[j][1]]; });
        net.b = net.b.map(function (v, j) { return v - s * gb[j]; });
        ep++; hist.push(l / 4);
      }
      init();
      var G = 26, S = 300 / G, cells = [];
      var gg = el(L, 'g');
      for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) cells.push(el(L, 'rect', { x: 40 + j * S, y: 20 + i * S, width: S + 0.5, height: S + 0.5 }, '', gg));
      el(L, 'rect', { x: 40, y: 20, width: 300, height: 300 }, 'fill:none;stroke:var(--line-strong);stroke-width:1.5');
      var cx = function (v) { return 40 + (v * 0.8 + 0.1) * 300; }, cy = function (v) { return 320 - (v * 0.8 + 0.1) * 300; };
      var corner = X.map(function (p) {
        var c = el(L, 'circle', { cx: cx(p[0]), cy: cy(p[1]), r: 16 }, 'stroke-width:4;fill:' + (p[2] ? C.blue : C.red));
        T(L, cx(p[0]), cy(p[1]) + 5, p[2], { a: 'middle', s: 15, w: 800, c: '#fff' });
        return c;
      });
      T(L, 190, 338, 'x₁ →', { a: 'middle', s: 14, c: C.muted });
      var H = frame(L, { x: 430, y: 30, w: 340, h: 250, x0: 0, x1: 400, y0: 0, y1: 0.8, xt: [0, 100, 200, 300, 400], yt: [0, 0.4, 0.8], xl: 'エポック', yl: '損失（交差エントロピー）' });
      var hp = el(L, 'path', { fill: 'none' }, 'stroke:#D3261F;stroke-width:2.5');
      var runB = L.button('学習', function () { running = !running; }, { primary: true });
      L.button('ランダム開始をやり直す', function () { seed++; running = false; init(); L.update(); });
      var lastH = nh.value;
      L.loop(function () {
        runB.textContent = running ? '間を置く' : '学習';
        if (!running) return;
        if (ep >= 400) { running = false; return; }
        for (var k = 0; k < 4; k++) epoch();
        L.update();
      });
      L.on(function () {
        if (nh.value !== lastH) { lastH = nh.value; running = false; init(); }
        var k = 0;
        for (var i = 0; i < G; i++) for (var j = 0; j < G; j++) {
          var y = fwd(((j + 0.5) / G - 0.1) / 0.8, (1 - (i + 0.5) / G - 0.1) / 0.8).y;
          cells[k++].setAttribute('style', 'fill:' + (y >= 0.5 ? C.blue : C.red) + ';fill-opacity:' + (0.06 + Math.abs(y - 0.5) * 0.6).toFixed(2));
        }
        var right = 0;
        X.forEach(function (p, q) { var ok = (fwd(p[0], p[1]).y >= 0.5 ? 1 : 0) === p[2]; if (ok) right++; corner[q].style.stroke = ok ? '#2E9E4F' : '#E8962E'; });
        at(hp, { d: hist.length ? poly(hist.map(function (v, q) { return [H.sx(q + 1), H.sy(clamp(v, 0, 0.8))]; })) : '' });
        oE.set(ep); oL.set(hist.length ? f(hist[hist.length - 1], 3) : '—'); oA.set(right + ' / 4', right === 4 ? 'good' : 'bad');
        L.say(+nh.value === 0
          ? '隠れ層がなければ直線は1本です。XORでは2つの青い角を片側に、赤い角をもう片側に置く必要があり、<b>どんな直線でも不可能</b>なので、良くても3 / 4です。'
          : right === 4 ? '解決: ' + nh.value + ' 個の隠れユニット' + (+nh.value > 1 ? '' : '') + ' が境界を曲げ、青い2つの角を両方とも内側に入れました。隠れ層は、組み合わせるための<b>新しい特徴量</b>を加えます。'
            : ep >= 400 ? 'この初期値からは悪い解で止まりました。<b>新しいランダム初期値</b>を試すか、ユニットを増やしましょう。' : '学習中… 緑の輪 = 正しく分類された角。');
      });
    }
  };

  /* =====================================================================
   * 14. Optimizers — SGD vs Momentum vs Adam racing on a narrow valley
   * ===================================================================== */
  LABS['optimizers'] = {
    title: '狭い谷で3つのオプティマイザを競わせる',
    goal: '開始点をドラッグし、学習率を設定して「レース」を押します。谷は、沿う方向より横切る方向が20倍急です。',
    h: 340,
    build: function (L) {
      var lr = L.slider({ label: '学習率 η', min: 0.02, max: 0.55, step: 0.01, value: 0.4, fmt: function (v) { return v.toFixed(2); } });
      var oS = L.out('SGDの損失'), oM = L.out('モメンタムの損失'), oA = L.out('Adamの損失'), oN = L.out('ステップ関数');
      var fx = function (p) { return 0.1 * p[0] * p[0] + 2 * p[1] * p[1]; };
      var gr = function (p) { return [0.2 * p[0], 4 * p[1]]; };
      var F = frame(L, { x: 40, y: 20, w: 720, h: 300, x0: -6, x1: 6, y0: -2.5, y1: 2.5, xt: [], yt: [] });
      var clipId = L.id('optclip'), defs = el(L, 'defs'), cp = el(L, 'clipPath', { id: clipId }, '', defs);
      el(L, 'rect', { x: 40, y: 20, width: 720, height: 300 }, '', cp);
      var cg = el(L, 'g', { 'clip-path': 'url(#' + clipId + ')' });
      [0.2, 0.6, 1.2, 2, 3, 4.5, 6.5].forEach(function (lv) {
        var rx = Math.sqrt(lv / 0.1), ry = Math.sqrt(lv / 2);
        el(L, 'ellipse', { cx: F.sx(0), cy: F.sy(0), rx: rx / 12 * 720, ry: ry / 5 * 300 }, 'fill:none;stroke:var(--line-strong);stroke-width:1.2', cg);
      });
      el(L, 'circle', { cx: F.sx(0), cy: F.sy(0), r: 6 }, 'fill:var(--text)');
      var OPT = [{ k: 'sgd', n: 'SGD', c: C.red }, { k: 'mom', n: 'Momentum', c: C.blue }, { k: 'adam', n: 'Adam', c: C.purple }];
      OPT.forEach(function (o, i) {
        o.path = el(L, 'path', { fill: 'none' }, 'stroke:' + o.c + ';stroke-width:2.5;stroke-linejoin:round');
        o.dot = el(L, 'circle', { r: 9 }, 'fill:' + o.c + ';stroke:var(--surface);stroke-width:2.5');
        el(L, 'rect', { x: 60 + i * 130, y: 30, width: 16, height: 6, rx: 3 }, 'fill:' + o.c);
        T(L, 82 + i * 130, 38, o.n, { s: 14, w: 700 });
      });
      var start = [-5.2, 1.8], t = 0, running = false;
      var handle = el(L, 'circle', { r: 12 }, 'fill:var(--surface);stroke:var(--text);stroke-width:3');
      L.drag(handle, function (x, y) { start = [clamp(F.ix(x), -5.8, 5.8), clamp(F.iy(y), -2.3, 2.3)]; reset(); }, { label: '開始点' });
      /* keyboard path (drag stays as a shortcut) */
      var sX = L.slider({ label: '開始 x', min: -5.8, max: 5.8, step: 0.1, value: start[0], fmt: function (v) { return v.toFixed(1); } });
      var sY = L.slider({ label: '開始 y', min: -2.3, max: 2.3, step: 0.1, value: start[1], fmt: function (v) { return v.toFixed(1); } });
      sX.input.addEventListener('input', function () { start = [sX.value, start[1]]; reset(); }, true);
      sY.input.addEventListener('input', function () { start = [start[0], sY.value]; reset(); }, true);
      L.on(function () { sX.set(Math.round(start[0] * 10) / 10); sY.set(Math.round(start[1] * 10) / 10); });
      function reset() {
        running = false; t = 0;
        OPT.forEach(function (o) { o.p = start.slice(); o.v = [0, 0]; o.m = [0, 0]; o.s = [0, 0]; o.tr = [start.slice()]; o.dead = false; });
        L.update();
      }
      function stepAll() {
        t++;
        OPT.forEach(function (o) {
          if (o.dead) return;
          var g = gr(o.p), e = lr.value;
          if (o.k === 'sgd') o.p = [o.p[0] - e * g[0], o.p[1] - e * g[1]];
          if (o.k === 'mom') { o.v = [0.85 * o.v[0] + g[0], 0.85 * o.v[1] + g[1]]; o.p = [o.p[0] - e * 0.35 * o.v[0], o.p[1] - e * 0.35 * o.v[1]]; }
          if (o.k === 'adam') {
            o.m = [0.9 * o.m[0] + 0.1 * g[0], 0.9 * o.m[1] + 0.1 * g[1]];
            o.s = [0.999 * o.s[0] + 0.001 * g[0] * g[0], 0.999 * o.s[1] + 0.001 * g[1] * g[1]];
            var mh = [o.m[0] / (1 - Math.pow(0.9, t)), o.m[1] / (1 - Math.pow(0.9, t))], sh = [o.s[0] / (1 - Math.pow(0.999, t)), o.s[1] / (1 - Math.pow(0.999, t))];
            o.p = [o.p[0] - e * 0.5 * mh[0] / (Math.sqrt(sh[0]) + 1e-8), o.p[1] - e * 0.5 * mh[1] / (Math.sqrt(sh[1]) + 1e-8)];
          }
          if (!isFinite(o.p[0]) || Math.abs(o.p[1]) > 50) o.dead = true;
          o.tr.push(o.p.slice());
        });
      }
      var runB = L.button('レース', function () { if (t >= 80) reset(); running = !running; }, { primary: true });
      L.button('リセット', reset);
      var acc = 0;
      L.loop(function (dt) {
        runB.textContent = running ? '間を置く' : 'レース';
        if (!running) return;
        acc += dt; if (acc < 0.07) return; acc = 0;
        if (t >= 80) { running = false; return; }
        stepAll(); L.update();
      });
      var lastLr = lr.value;
      reset();
      L.on(function () {
        if (lr.value !== lastLr) { lastLr = lr.value; reset(); return; }
        at(handle, { cx: F.sx(start[0]), cy: F.sy(start[1]) });
        OPT.forEach(function (o) {
          at(o.path, { d: poly(o.tr.map(function (p) { return [F.sx(clamp(p[0], -6, 6)), F.sy(clamp(p[1], -2.5, 2.5))]; })) });
          var p = o.tr[o.tr.length - 1];
          at(o.dot, { cx: F.sx(clamp(p[0], -6, 6)), cy: F.sy(clamp(p[1], -2.5, 2.5)) });
        });
        var lv = OPT.map(function (o) { return o.dead ? Infinity : fx(o.p); });
        [oS, oM, oA].forEach(function (o, i) { o.set(isFinite(lv[i]) ? f(lv[i], 3) : '発散', !isFinite(lv[i]) ? 'bad' : lv[i] === Math.min.apply(null, lv) && t > 0 ? 'good' : ''); });
        oN.set(t + ' / 80');
        L.say(t === 0 ? '3つとも白いハンドルから始まります。<b>レース</b>を押しましょう。'
          : OPT[0].dead ? 'SGD が<b>発散</b>しました。谷を横切る方向は傾きが急なので、大きな η では毎ステップ行き過ぎが大きくなります。Adam は方向ごとにスケールを調整するので生き残ります。'
            : lr.value > 0.4 ? 'SGD は急な方向に<b>ジグザグ</b>に進みます。Momentum は速度を持ち越すので、行き過ぎてから渦を巻いて近づきます。Adam は方向ごとに勾配の大きさでスケールするので、中心へ<b>まっすぐ</b>向かいます。η を 0.5 より大きくすると SGD は壊れます。'
              : 'η が小さいと、SGDは安定しますが、なだらかな方向ではゆっくりです。モメンタムはそこで速度を積み上げます。');
      });
    }
  };

  /* =====================================================================
   * 15. Initialization & normalization — activation scale through depth
   * ===================================================================== */
  LABS['init-normalization'] = {
    title: '20層を通して信号を保つ',
    goal: '重みのスケールσを変えます。小さすぎると信号が消失し、大きすぎると爆発します。そのあとHe初期化とBatchNormを試しましょう。',
    h: 340,
    build: function (L) {
      var sg = L.slider({ label: '重みの標準偏差 σ', min: -2, max: -0.2, step: 0.02, value: -1.3, fmt: function (v) { return Math.pow(10, v).toFixed(3); } });
      var depth = L.slider({ label: '多層防御', min: 4, max: 20, step: 1, value: 12 });
      var act = L.select({ label: '活性化関数', options: [['relu', 'ReLU'], ['tanh', 'Tanh']], value: 'relu' });
      var bn = L.check({ label: '各層のあとにBatchNorm', value: false });
      var oF = L.out('最終層の標準偏差'), oV = L.out('判定');
      var D = 64, NS = 96, rnd = L.rand(42), Z = [], X0 = [];
      for (var l = 0; l < 20; l++) { var M = new Float32Array(D * D); for (var k = 0; k < D * D; k++) M[k] = gauss(rnd); Z.push(M); }
      for (var s = 0; s < NS; s++) { var v = new Float32Array(D); for (k = 0; k < D; k++) v[k] = gauss(rnd); X0.push(v); }
      L.button('He初期化 σ = √(2/64)', function () { sg.set(Math.log10(Math.sqrt(2 / D))); act.set('relu'); L.update(); }, { primary: true });
      L.button('Xavier σ = √(1/64)', function () { sg.set(Math.log10(Math.sqrt(1 / D))); act.set('tanh'); L.update(); });
      var F = frame(L, { x: 70, y: 30, w: 700, h: 260, x0: 0, x1: 20, y0: -4, y1: 2, xt: [], yt: [-4, -2, 0, 2], yf: function (t) { return '10' + (t === 0 ? '⁰' : t === 2 ? '²' : t === -2 ? '⁻²' : '⁻⁴'); }, yl: '活性化の標準偏差（対数スケール）' });
      el(L, 'rect', { x: 70, y: F.sy(0.5), width: 700, height: F.sy(-0.7) - F.sy(0.5) }, 'fill:#2E9E4F;fill-opacity:.08');
      T(L, 765, F.sy(0.5) + 18, '健全', { a: 'end', s: 14, c: C.green, w: 700 });
      var bars = el(L, 'g');
      L.on(function () {
        var sigma = Math.pow(10, sg.value), n = depth.value, g = act.value === 'relu' ? function (z) { return z > 0 ? z : 0; } : Math.tanh;
        var X = X0.map(function (v) { return v.slice(); }), stds = [];
        for (var l = 0; l < n; l++) {
          var M = Z[l], Y = [];
          for (var s = 0; s < NS; s++) {
            var x = X[s], y = new Float32Array(D);
            for (var i = 0; i < D; i++) { var acc = 0, row = i * D; for (var j = 0; j < D; j++) acc += M[row + j] * x[j]; y[i] = acc * sigma; }
            Y.push(y);
          }
          if (bn.value) for (i = 0; i < D; i++) {
            var mu = 0, va = 0; for (s = 0; s < NS; s++) mu += Y[s][i]; mu /= NS;
            for (s = 0; s < NS; s++) va += (Y[s][i] - mu) * (Y[s][i] - mu); va = Math.sqrt(va / NS + 1e-10);
            for (s = 0; s < NS; s++) Y[s][i] = (Y[s][i] - mu) / va;
          }
          var sum = 0, sq = 0;
          for (s = 0; s < NS; s++) for (i = 0; i < D; i++) { var a = g(Y[s][i]); Y[s][i] = a; sum += a; sq += a * a; }
          var m = sum / (NS * D); stds.push(Math.sqrt(Math.max(0, sq / (NS * D) - m * m)));
          X = Y;
        }
        bars.innerHTML = '';
        var bw = 700 / 20;
        stds.forEach(function (sd, l) {
          var lg = clamp(Math.log10(sd + 1e-12), -4, 2), y = F.sy(lg), y0 = F.sy(-4);
          var good = lg > -0.7 && lg < 0.5;
          el(L, 'rect', { x: F.sx(l) + 5, y: y, width: bw - 10, height: Math.max(2, y0 - y), rx: 4 }, 'fill:' + (good ? C.green : lg < -0.7 ? C.blue : C.red), bars);
          if (l % 2 === 0 || n <= 12) T(L, F.sx(l) + bw / 2, 312, l + 1, { a: 'middle', s: 14, c: C.muted }, bars);
        });
        T(L, 770, 334, '層', { a: 'end', s: 14, c: C.muted }, bars);
        var last = stds[stds.length - 1], lg = Math.log10(last + 1e-12);
        oF.set(last < 1e-3 || last > 1e3 ? last.toExponential(1) : f(last, 3), lg < -0.7 ? 'bad' : lg > 0.5 ? 'bad' : 'good');
        oV.set(lg < -0.7 ? '消失' : lg > 0.5 ? '爆発' : '良好', lg < -0.7 || lg > 0.5 ? 'bad' : 'good');
        L.say(bn.value ? 'BatchNormはすべての層を平均0、標準偏差1に再スケールするので、深さやσはほとんど関係ありません。これが深いネットワークを学習可能にした理由です。'
          : lg < -0.7 ? '各層で信号はおよそ σ·√64' + (act.value === 'relu' ? '·√½' : '') + ' < 1 倍になるので、 ' + n + ' 層を通ると<b>消失</b>します。勾配も同じように消失します。'
            : lg > 0.5 ? '層あたりのゲインが1を超えると複利で増え、信号は<b>爆発</b>します。学習ではNaNが出るでしょう。'
              : '1層あたりのゲイン ≈ 1: 信号は全 ' + n + ' 層を通して大きさを保ちます。 ' + (act.value === 'relu' ? 'He 初期化（σ = √(2/n)）は、まさに ReLU のために設計されています。' : 'Xavier 初期化（σ = √(1/n)）は tanh でこれを実現します。'));
      });
    }
  };
})();
