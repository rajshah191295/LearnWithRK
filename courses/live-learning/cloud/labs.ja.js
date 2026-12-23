/* Cloud track — hands-on live labs. Engine: LL.renderLab in assets/js/player.js.
 * Prices and rates are round, illustrative list-price figures (stated on stage); every
 * result is recomputed from the controls. */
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
  var money = function (v) { return v >= 1000 ? '$' + Math.round(v).toLocaleString() : v >= 10 ? '$' + v.toFixed(0) : '$' + v.toFixed(2); };

  /* ======================= Regions & AZs ======================= */
  LABS['regions-zones'] = {
    title: 'サーバーをアベイラビリティゾーンに分散し、1つを落としてみよう',
    goal: '使用するゾーン数を選び、ゾーンをクリックして障害を起こします。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var nAz = L.slider({ label: '使用するアベイラビリティゾーン', min: 1, max: 4, value: 2 });
      var per = L.slider({ label: 'ゾーンあたりのサーバー数', min: 1, max: 6, value: 3 });
      var need = L.slider({ label: 'ピーク負荷に必要なサーバー数', min: 2, max: 12, value: 4 });
      var azA = L.select({ label: '1ゾーンの年間稼働率', options: [['0.99', '99%'], ['0.995', '99.5%'], ['0.999', '99.9%']], value: '0.99' });
      var oUp = L.out('想定稼働率'), oDown = L.out('年間ダウンタイム'), oCap = L.out('現在のキャパシティ'), oSurv = L.out('1ゾーンの喪失に耐える？');
      var failed = {};
      L.click(function (x, y) {
        var n = nAz.value, w = 720 / n;
        var i = Math.floor((x - 40) / w);
        if (i >= 0 && i < n && y > 50 && y < 240) { failed[i] = !failed[i]; L.update(); }
      });
      /* keyboard path: pick a zone and fail / restore it from the panel */
      var zPick = L.select({ label: '障害を起こすゾーン', options: [[0, 'a'], [1, 'b'], [2, 'c'], [3, 'd']], value: 0 });
      L.button('ゾーンの障害／復旧', function () { var i = +zPick.value; if (i < nAz.value) { failed[i] = !failed[i]; L.update(); } });
      L.on(function () {
        g.innerHTML = '';
        var n = nAz.value, w = 720 / n, alive = 0;
        K.R(24, 20, 752, 236, { f: blue, fo: 0.05, s: blue, sw: 1.5 });
        K.T(40, 42, 'リージョン eu-west', { fs: 15, w: 800, c: blue });
        for (var i = 0; i < n; i++) {
          var x = 40 + i * w, dead = !!failed[i];
          K.R(x + 6, 56, w - 12, 186, { f: dead ? red : teal, fo: dead ? 0.12 : 0.08, s: dead ? red : teal });
          K.T(x + w / 2, 80, 'ゾーン ' + String.fromCharCode(97 + i) + (dead ? ' ― 停止' : ''), { a: 'middle', fs: 15, w: 800, c: dead ? red : teal });
          for (var s = 0; s < per.value; s++) {
            var cx = x + w / 2 + ((s % 3) - 1) * 40, cy = 120 + Math.floor(s / 3) * 52;
            K.R(cx - 15, cy - 18, 30, 36, { f: dead ? '#8A7A70' : blue, fo: dead ? 0.4 : 0.85, s: 'none', rx: 5 });
            K.Ln(cx - 8, cy - 6, cx + 8, cy - 6, { s: '#fff', sw: 2 }); K.Ln(cx - 8, cy + 4, cx + 8, cy + 4, { s: '#fff', sw: 2 });
            if (!dead) alive++;
          }
          if (dead) { K.Ln(x + 30, 100, x + w - 30, 226, { s: red, sw: 4, op: 0.7 }); K.Ln(x + w - 30, 100, x + 30, 226, { s: red, sw: 4, op: 0.7 }); }
        }
        var a = +azA.value, up = 1 - Math.pow(1 - a, n);   /* the app is up if any zone is up (independent failures) */
        var surv = n > 1 && (n - 1) * per.value >= need.value;
        var mins = (1 - up) * 525960;
        K.T(400, 290, 'ゾーンをクリックして障害を起こします。ゾーンは電源が別の独立した建物なので、障害はほぼ独立しています。', { a: 'middle', fs: 14, c: MUTED });
        oUp.set((up * 100).toFixed(up > 0.9999 ? 5 : 3) + '%', up > 0.9999 ? 'good' : up > 0.999 ? 'warn' : 'bad');
        oDown.set(mins > 120 ? (mins / 60).toFixed(1) + ' h' : mins.toFixed(mins < 1 ? 2 : 0) + ' 分');
        oCap.set(alive + ' / ' + need.value, alive >= need.value ? 'good' : alive ? 'warn' : 'bad');
        oSurv.set(surv ? 'はい' : 'いいえ', surv ? 'good' : 'bad');
        L.say(alive === 0 ? 'すべてのゾーンが停止：アプリ全体がオフラインです。'
          : alive < need.value ? 'まだオンラインですが、稼働は ' + alive + ' 台／必要な ' + need.value + ' 台。ユーザーには遅延が見えます。<b>予備の容量</b>をゾーン間に分散しましょう。'
            : n === 1 ? 'ゾーン1つは単一障害点です。稼働率はその建物の ' + (a * 100) + '% だけです。2つ目のゾーンを追加しましょう。'
              : n + ' ゾーン：<b>すべて</b>が同時に落ちたときだけアプリが止まります → 1 − (1 − ' + a + ')<sup>' + n + '</sup> = ' + (up * 100).toFixed(4) + '% の稼働率。');
      });
    }
  };

  /* ======================= Load balancing & auto scaling ======================= */
  LABS['load-balancing'] = {
    title: 'ロードバランサー経由でトラフィックを送り、スケールさせよう',
    goal: 'トラフィックを増やしましょう。ラウンドロビンと最小接続数を比べ、サーバーを異常にして、Auto Scalingをオンにします。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(), fx = K.G(); K.p = g;
      var rps = L.slider({ label: '受信リクエスト / 秒', min: 20, max: 900, step: 10, value: 240 });
      var alg = L.select({ label: 'アルゴリズム', options: [['rr', 'ラウンドロビン'], ['lc', '最小接続数']], value: 'rr' });
      var asg = L.check({ label: 'Auto Scaling（目標CPU 60%）', value: false });
      var oN = L.out('正常なサーバー'), oDrop = L.out('破棄されたリクエスト'), oP = L.out('最も負荷の高いサーバー'), oCost = L.out('サーバー数 × $/時間');
      var CAP = [60, 100, 100, 100, 100, 100, 100, 100];   /* server 1 is an older, slower box */
      var sick = {}, flows = [];
      L.click(function (x, y) {
        var i = Math.round((y - 50) / 34);
        if (x > 470 && i >= 0 && i < 8) { sick[i] = !sick[i]; L.update(); }
      });
      var sPick = L.slider({ label: '異常にするサーバー', min: 1, max: 8, value: 1, fmt: function (v) { return 'サーバー ' + v; } });
      L.button('サーバーの障害／復旧', function () { var i = sPick.value - 1; sick[i] = !sick[i]; L.update(); });
      L.on(function () {
        g.innerHTML = '';
        var R = rps.value, n = asg.value ? Math.min(8, Math.max(2, Math.ceil(R / 60))) : 3;
        var healthy = []; for (var i = 0; i < n; i++) if (!sick[i]) healthy.push(i);
        var load = CAP.map(function () { return 0; });
        if (healthy.length) {
          if (alg.value === 'rr') healthy.forEach(function (i) { load[i] = R / healthy.length; });
          else { var tot = healthy.reduce(function (s, i) { return s + CAP[i]; }, 0); healthy.forEach(function (i) { load[i] = R * CAP[i] / tot; }); }
        }
        var dropped = healthy.length ? healthy.reduce(function (s, i) { return s + Math.max(0, load[i] - CAP[i]); }, 0) : R;
        K.R(40, 130, 120, 70, { f: purple, fo: 0.15, s: purple }); K.T(100, 160, 'ユーザー', { a: 'middle', fs: 15, w: 800 }); K.T(100, 182, R + ' req/s', { a: 'middle', fs: 14, mono: 1 });
        K.R(250, 120, 130, 90, { f: amber, fo: 0.15, s: amber }); K.T(315, 160, '負荷', { a: 'middle', fs: 15, w: 800 }); K.T(315, 180, '分散装置', { a: 'middle', fs: 15, w: 800 });
        K.Ln(160, 165, 250, 165, { s: purple, sw: 3 });
        var hot = 0;
        for (var j = 0; j < 8; j++) {
          var y = 50 + j * 34, inUse = j < n, util = inUse && !sick[j] ? load[j] / CAP[j] : 0;
          if (!inUse) { K.R(480, y - 13, 280, 26, { f: 'var(--surface-2)', s: 'var(--line)', rx: 6 }); K.T(492, y + 5, '予備（未稼働）', { fs: 14, c: MUTED }); continue; }
          if (!sick[j]) K.Ln(380, 165, 480, y, { s: util > 1 ? red : teal, sw: 1.5 + Math.min(4, load[j] / 60), op: 0.7 });
          K.R(480, y - 13, 280, 26, { f: 'var(--surface)', s: sick[j] ? red : 'var(--line-strong)', rx: 6 });
          K.R(560, y - 7, 160 * Math.min(1, util), 14, { f: util > 1 ? red : util > 0.8 ? amber : green, s: 'none', rx: 4 });
          K.T(490, y + 5, 'srv ' + (j + 1) + (CAP[j] < 100 ? '*' : ''), { fs: 14, w: 700, c: sick[j] ? red : 'var(--text)' });
          K.T(756, y + 5, sick[j] ? '異常' : Math.round(util * 100) + '%', { a: 'end', fs: 14, mono: 1, w: 700, c: sick[j] ? red : util > 1 ? red : 'var(--text)' });
          hot = Math.max(hot, util);
        }
        K.T(40, 312, '* srv 1は古いマシンで、処理できるのは60 req/sです（他は100）。サーバーをクリックすると、そのヘルスチェックを失敗させられます。', { fs: 14, c: MUTED });
        flows = healthy.map(function (i) { return { y: 50 + i * 34, r: load[i] }; });
        oN.set(healthy.length + ' / ' + n, healthy.length === n ? 'good' : 'warn');
        oDrop.set(Math.round(dropped) + ' /s', dropped > 0 ? 'bad' : 'good');
        oP.set(Math.round(hot * 100) + '%', hot > 1 ? 'bad' : hot > 0.8 ? 'warn' : 'good');
        oCost.set(n + ' × $0.10');
        L.say(!healthy.length ? '正常なサーバーがありません。ロードバランサーはトラフィックの送り先がありません。'
          : dropped > 0 && alg.value === 'rr' && load[0] > CAP[0] && !sick[0] ? 'ラウンドロビンだと、遅いサーバーにも<b>均等な割合</b>が割り当てられて過負荷になります。忙しいサーバーに送る量を減らす<b>最小接続数</b>を試しましょう。'
            : dropped > 0 ? '需要が容量を超えています：<b>' + Math.round(dropped) + ' req/s が破棄</b>。オートスケーリングをオンにしましょう。'
              : asg.value ? 'オートスケーリングが <b>' + n + '</b> 台のサーバーで CPU 約60%を保ちます。急増に備えた余裕があり、遊んでいるサーバーはありません。'
                : 'バランサーは<b>ヘルスチェック</b>に合格したサーバーにだけ送ります。サーバーをクリックして失敗させ、トラフィックが移る様子を見ましょう。');
      });
      var pk = [];
      L.loop(function (dt) {
        fx.innerHTML = '';
        flows.forEach(function (f) { if (Math.random() < f.r * dt / 25) pk.push({ y: f.y, t: 0 }); });
        pk = pk.filter(function (p) { p.t += dt * 1.6; return p.t < 1; });
        pk.forEach(function (p) { K.C(380 + 100 * p.t, 165 + (p.y - 165) * p.t, 4, { f: teal, sw: 0, p: fx }); });
      });
    }
  };

  /* ======================= Serverless vs VM cost ======================= */
  LABS['serverless'] = {
    title: 'サーバーレスが常時稼働のサーバーより安くなるのはいつですか？',
    goal: '月間トラフィック、1リクエストあたりの実行時間、メモリを動かして、損益分岐点を見つけましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var req = L.slider({ label: '月間リクエスト数', min: 4, max: 9.5, step: 0.1, value: 6, fmt: function (v) { var n = Math.pow(10, v); return n >= 1e9 ? (n / 1e9).toFixed(1) + ' B' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' M' : Math.round(n / 1e3) + ' k'; } });
      var dur = L.slider({ label: '1リクエストあたりの実行時間', min: 20, max: 2000, step: 20, value: 200, fmt: function (v) { return v + ' ms'; } });
      var mem = L.select({ label: '関数のメモリ', options: [[512, '512 MB'], [1024, '1 GB'], [2048, '2 GB']], value: 1024 });
      var oF = L.out('サーバーレス / 月'), oV = L.out('VM2台 / 月'), oB = L.out('損益分岐点'), oW = L.out('安いのは');
      /* illustrative list prices: $0.20 per 1M invocations + $0.0000166667 per GB-second;
         VM option: two always-on 2-vCPU instances (~$60 each) for redundancy, ~150 req/s each */
      var fCost = function (n) { return n / 1e6 * 0.2 + n * dur.value / 1000 * (mem.value / 1024) * 0.0000166667; };
      var vCost = function (n) { var peak = n / 2.6e6 * 3; return Math.max(2, Math.ceil(peak / 150)) * 60; };
      L.on(function () {
        g.innerHTML = '';
        var x0 = 80, x1 = 760, y0 = 270, y1 = 40, LX0 = 4, LX1 = 9.5, LY0 = -1, LY1 = 5;
        var X = function (lg) { return x0 + (lg - LX0) / (LX1 - LX0) * (x1 - x0); };
        var Y = function (c) { var l = Math.log10(Math.max(c, 0.1)); return y0 - (l - LY0) / (LY1 - LY0) * (y0 - y1); };
        for (var e = LY0; e <= LY1; e++) { K.Ln(x0, Y(Math.pow(10, e)), x1, Y(Math.pow(10, e)), { s: 'var(--line)', sw: 1 }); K.T(x0 - 8, Y(Math.pow(10, e)) + 5, '$' + (e < 0 ? '0.1' : Math.pow(10, e).toLocaleString()), { a: 'end', fs: 14, c: MUTED }); }
        [4, 5, 6, 7, 8, 9].forEach(function (lx) { K.T(X(lx), y0 + 22, ['10k', '100k', '1M', '10M', '100M', '1B'][lx - 4], { a: 'middle', fs: 14, c: MUTED }); });
        K.T(x1, y0 + 42, '月間リクエスト数 →', { a: 'end', fs: 14, c: MUTED });
        var df = '', dv = '', be = null, prev = null;
        for (var lg = LX0; lg <= LX1 + 1e-9; lg += 0.05) {
          var n = Math.pow(10, lg), f = fCost(n), v = vCost(n);
          df += (df ? ' L ' : 'M ') + X(lg).toFixed(1) + ' ' + Y(f).toFixed(1);
          dv += (dv ? ' L ' : 'M ') + X(lg).toFixed(1) + ' ' + Y(v).toFixed(1);
          if (prev !== null && prev < 0 && f - v >= 0 && be === null) be = n;
          prev = f - v;
        }
        K.P(dv, { s: purple, sw: 3 }); K.P(df, { s: teal, sw: 3 });
        K.T(x0 + 10, Y(vCost(1e4)) - 10, '常時稼働のVM2台', { fs: 14, w: 700, c: purple });
        K.T(X(5.6), Y(fCost(Math.pow(10, 5.6))) + 22, 'サーバーレス（実行ごとに課金）', { fs: 14, w: 700, c: teal });
        if (be) { K.Ln(X(Math.log10(be)), y1, X(Math.log10(be)), y0, { s: amber, sw: 2, d: '6 5' }); }
        var N = Math.pow(10, req.value), fc = fCost(N), vc = vCost(N);
        K.C(X(req.value), Y(fc), 9, { f: teal }); K.C(X(req.value), Y(vc), 9, { f: purple });
        oF.set(money(fc), fc < vc ? 'good' : 'bad'); oV.set(money(vc), vc <= fc ? 'good' : ''); oB.set(be ? (be >= 1e6 ? (be / 1e6).toFixed(0) + ' M件' : Math.round(be / 1e3) + ' k req') : '–'); oW.set(fc < vc ? 'サーバーレス' : 'VM', 'good');
        L.say(fc < vc
          ? 'このトラフィックでは、サーバーレスの費用は <b>' + money(fc) + '</b> vs ' + money(vc) + '。アイドル中は料金がかかりません。1回の実行を遅く、または大きくすると、損益分岐点は左へ動きます。'
          : '月あたり ~' + (be ? (be / 1e6).toFixed(0) + ' M' : 'この件数') + ' 件を超えると、<b>安定したトラフィックは、常に稼働させたサーバーのほうが安く</b>なります。急増するトラフィックや少ないトラフィックではサーバーレスが有利です。');
      });
    }
  };

  /* ======================= CDN & edge caching ======================= */
  LABS['cdn'] = {
    title: 'キャッシュのTTLを調整して、オリジンの負荷の変化を見よう',
    goal: 'TTLとトラフィックを上げて、ヒット率、レイテンシ、コンテンツがどれだけ古くなり得るかを観察しましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var ttl = L.slider({ label: 'キャッシュのTTL', min: 0, max: 3600, step: 10, value: 60, fmt: function (v) { return v >= 60 ? (v / 60).toFixed(v % 60 ? 1 : 0) + ' 分' : v + ' s'; } });
      var rate = L.slider({ label: 'このファイルのリクエスト / 秒', min: 1, max: 2000, value: 200 });
      var pops = L.slider({ label: 'エッジロケーション', min: 1, max: 60, value: 20 });
      var oHit = L.out('ヒット率'), oOrig = L.out('オリジンへのリクエスト / 秒'), oLat = L.out('平均レイテンシ'), oStale = L.out('最大の古さ');
      L.on(function () {
        g.innerHTML = '';
        var T = ttl.value, lam = rate.value / pops.value;     /* requests per second at each edge */
        /* each miss refreshes the copy for T seconds, during which ~λT requests hit: h = λT / (1 + λT) */
        var h = T ? lam * T / (1 + lam * T) : 0, orig = rate.value * (1 - h), lat = h * 20 + (1 - h) * 180;
        /* map: origin + edges */
        K.R(330, 26, 140, 52, { f: purple, fo: 0.15, s: purple }); K.T(400, 58, '起源', { a: 'middle', fs: 15, w: 800 });
        var n = Math.min(pops.value, 12);
        for (var i = 0; i < n; i++) {
          var x = 60 + i * (680 / Math.max(1, n - 1 || 1)), y = 150;
          if (n === 1) x = 400;
          K.Ln(400, 78, x, y - 14, { s: purple, sw: 1 + 5 * (1 - h), op: 0.25 + 0.6 * (1 - h) });
          K.C(x, y, 13, { f: h > 0.9 ? green : h > 0.5 ? amber : red });
        }
        if (pops.value > 12) K.T(760, 186, '+' + (pops.value - 12) + ' か所', { a: 'end', fs: 14, c: MUTED });
        K.T(400, 196, 'ユーザー近くのエッジキャッシュ', { a: 'middle', fs: 14, c: MUTED });
        /* hit ratio vs TTL curve */
        var x0 = 80, x1 = 760, y0 = 300, y1 = 220, d = '';
        /* log time axis: 0.1 s … 1 h */
        var TX = function (tt) { return x0 + (Math.log10(Math.max(tt, 0.1)) + 1) / (Math.log10(3600) + 1) * (x1 - x0); };
        for (var lt = -1; lt <= Math.log10(3600) + 1e-9; lt += 0.05) { var t = Math.pow(10, lt), hh = lam * t / (1 + lam * t); d += (d ? ' L ' : 'M ') + TX(t).toFixed(1) + ' ' + (y0 - hh * (y0 - y1)).toFixed(1); }
        [[1, '1 s'], [10, '10 s'], [60, '1分'], [600, '10 分'], [3600, '1 h']].forEach(function (q) { K.T(TX(q[0]), y0 + 18, q[1], { a: 'middle', fs: 14, c: MUTED }); });
        K.Ln(x0, y0, x1, y0, { s: MUTED, sw: 1 });
        K.T(x0 - 8, y1 + 5, '100%', { a: 'end', fs: 14, c: MUTED }); K.T(x0 - 8, y0, '0%', { a: 'end', fs: 14, c: MUTED });
        K.T(x0 + 6, y1 - 8, 'ヒット率とTTL（対数スケール）', { fs: 14, c: MUTED });
        K.P(d, { s: teal });
        K.C(TX(T), y0 - h * (y0 - y1), 9, { f: red });
        oHit.set((h * 100).toFixed(1) + '%', h > 0.95 ? 'good' : h > 0.6 ? 'warn' : 'bad');
        oOrig.set(orig < 10 ? orig.toFixed(2) : Math.round(orig)); oLat.set(Math.round(lat) + ' ms');
        oStale.set(T >= 60 ? (T / 60).toFixed(T % 60 ? 1 : 0) + ' 分' : T + ' s', T > 600 ? 'warn' : '');
        L.say(T === 0 ? 'TTLが0だと、すべてのリクエストがオリジンへ戻ります。CDNはただの土管です。'
          : h > 0.95 ? 'エッジがリクエストの <b>' + (h * 100).toFixed(1) + '%</b> に応答するので、オリジンに届くのは ' + (orig < 10 ? orig.toFixed(2) : Math.round(orig)) + ' req/s だけです。代償：ユーザーは最大 <b>' + (T >= 60 ? Math.round(T / 60) + ' 分' : T + ' s') + '</b> 古いコンテンツを見る可能性があります。デプロイ時にパージするか、ファイル名にバージョンを付けましょう。'
            : '各エッジへのリクエストは ' + lam.toFixed(1) + ' req/s だけなので、再利用される前にコピーが期限切れになりがちです。トラフィックが増えるか TTL が長いと、ヒット率が上がります。');
      });
    }
  };

  /* ======================= Disaster recovery ======================= */
  LABS['disaster-recovery'] = {
    title: '復旧戦略を選んで、災害を乗り越えよう',
    goal: '戦略を選び、1時間のダウンタイムのコストを設定して、「災害発生！」を押しましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var S = {
        backup: { n: 'バックアップ＆リストア', rto: 24, rpo: 24, cost: 200 },
        pilot: { n: 'パイロットライト', rto: 4, rpo: 0.25, cost: 900 },
        warm: { n: 'ウォームスタンバイ', rto: 0.5, rpo: 0.02, cost: 3500 },
        active: { n: 'アクティブ/アクティブ', rto: 0.02, rpo: 0, cost: 9000 }
      };
      var st = L.select({ label: '戦略', options: [['backup', 'バックアップ'], ['pilot', 'パイロットライト'], ['warm', 'ウォーム'], ['active', 'アクティブ/アクティブ']], value: 'pilot' });
      var bi = L.slider({ label: 'バックアップ間隔（バックアップのみ）', min: 1, max: 24, value: 24, fmt: function (v) { return v + ' h'; } });
      var hour = L.slider({ label: '1時間のダウンのコスト', min: 100, max: 100000, step: 100, value: 5000, fmt: function (v) { return '$' + v.toLocaleString(); } });
      var oRto = L.out('RTO（停止時間）'), oRpo = L.out('RPO（失われたデータ）'), oCost = L.out('DRコスト / 年'), oExp = L.out('年間の想定合計');
      var t = -1;
      L.button('災害発生！', function () { t = 0; }, { primary: true });
      var hrs = function (h) { return h >= 1 ? h.toFixed(h % 1 ? 1 : 0) + ' h' : h * 60 >= 1 ? Math.round(h * 60) + ' 分' : h > 0 ? Math.round(h * 3600) + ' s' : '0'; };
      function draw() {
        g.innerHTML = '';
        var s = S[st.value], rpo = st.value === 'backup' ? bi.value : s.rpo, rto = s.rto;
        /* timeline: −24 h … +24 h around the disaster (log-ish squash beyond 6 h) */
        var cx = 400, k = function (h) { var a = Math.abs(h), v = a <= 6 ? a / 6 * 0.6 : 0.6 + 0.4 * Math.min(1, (a - 6) / 18); return cx + Math.sign(h) * v * 340; };
        K.Ln(40, 140, 760, 140, { s: 'var(--line-strong)', sw: 3 });
        K.R(k(-rpo), 112, cx - k(-rpo), 56, { f: amber, fo: 0.35, s: amber, rx: 4 });
        var shown = t < 0 ? rto : Math.min(rto, t);
        K.R(cx, 112, k(shown) - cx, 56, { f: red, fo: 0.3, s: red, rx: 4 });
        K.Ln(cx, 80, cx, 200, { s: red, sw: 3 });
        K.T(cx, 70, '⚡ 災害', { a: 'middle', fs: 15, w: 800, c: red });
        K.T(Math.min(k(-rpo) + 6, cx - 80), 100, '最後のコピー', { fs: 14, c: amber, w: 700 });
        K.T(cx - 10, 190, '損失： ' + hrs(rpo), { a: 'end', fs: 14, w: 700, c: amber });
        K.T(cx + 10, 190, '停止： ' + hrs(rto), { fs: 14, w: 700, c: red });
        if (t >= rto || t < 0) K.T(Math.min(740, k(rto) + 6), 100, '復旧', { fs: 14, w: 700, c: green });
        [-24, -6, 0, 6, 24].forEach(function (h) { K.T(k(h), 226, (h > 0 ? '+' : '') + h + ' h', { a: 'middle', fs: 14, c: MUTED }); });
        /* yearly economics: assume a 10% chance of a region-wide disaster per year */
        var dr = s.cost * 12, risk = 0.1 * (rto + rpo * 0.5) * hour.value, tot = dr + risk;
        var bars = [['DRの運用コスト', dr, purple], ['想定される障害損失', risk, red]], mx = Math.max(tot, 1), x = 40;
        K.T(40, 262, '年間の想定コスト（災害の発生確率10%）：', { fs: 14, w: 700 });
        bars.forEach(function (b) { var w = b[1] / mx * 600; K.R(x, 274, w, 26, { f: b[2], fo: 0.8, s: 'none', rx: 4 }); if (w > 120) K.T(x + 8, 292, b[0], { fs: 14, c: '#fff', w: 700 }); x += w; });
        K.T(x + 8, 292, money(tot), { fs: 15, w: 800 });
        oRto.set(hrs(rto), rto <= 1 ? 'good' : rto > 8 ? 'bad' : 'warn'); oRpo.set(hrs(rpo), rpo <= 0.25 ? 'good' : rpo > 4 ? 'bad' : 'warn');
        oCost.set(money(dr)); oExp.set(money(tot));
        var best = Object.keys(S).map(function (k2) { var q = S[k2], rp = k2 === 'backup' ? bi.value : q.rpo; return [k2, q.cost * 12 + 0.1 * (q.rto + rp * 0.5) * hour.value]; }).sort(function (a, b) { return a[1] - b[1]; })[0];
        L.say(best[0] === st.value ? '<b>' + s.n + '</b> が全体で最も安くなります。停止1時間あたり $' + hour.value.toLocaleString() + ' の場合です。適切な RTO/RPO は、障害でどれだけ損をするかで決まります。'
          : '停止1時間あたり $' + hour.value.toLocaleString() + 'なら、<b>' + S[best[0]].n + '</b> のほうが合計は安くなります（' + money(best[1]) + '/年）。復旧が速いほど、維持費は高くなります。');
      }
      L.on(draw);
      L.loop(function (dt) { if (t >= 0 && t < S[st.value].rto + 0.5) { t += dt * Math.max(0.5, S[st.value].rto / 3); draw(); } });
    }
  };

  /* ======================= IAM & least privilege ======================= */
  LABS['iam-least-privilege'] = {
    title: '権限を付与し、攻撃者にロールを盗ませてみよう',
    goal: 'セルをクリックして付与・取り消しを行います。各ロールは役割を果たせる必要があります。侵害するロールを選んで、影響範囲を見てみましょう。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var ROLES = ['web-app', 'ci-deploy', 'analyst'];
      var PERMS = ['s3:GetObject', 's3:PutObject', 's3:DeleteBucket', 'db:Read', 'db:Write', 'iam:*', 'ec2:Terminate'];
      var NEED = [[1, 1, 0, 1, 1, 0, 0], [0, 1, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 0, 0]];
      var DANGER = [1, 2, 5, 4, 3, 10, 6];   /* blast weight per permission */
      var grant = [[1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1]];  /* starts as admin everywhere */
      var who = L.select({ label: '攻撃者が認証情報を盗むロール', options: ROLES.map(function (r, i) { return [i, r]; }), value: 0 });
      L.button('すべて付与', function () { grant = grant.map(function (r) { return r.map(function () { return 1; }); }); L.update(); });
      L.button('最小権限', function () { grant = NEED.map(function (r) { return r.slice(); }); L.update(); }, { primary: true });
      var oEx = L.out('過剰な権限'), oBr = L.out('影響範囲（ブラスト半径）'), oFail = L.out('動かなくなったジョブ');
      var x0 = 140, y0 = 70, cw = 80, rh = 50;
      L.click(function (x, y) {
        var c = Math.floor((x - x0) / cw), r = Math.floor((y - y0) / rh);
        if (c >= 0 && c < PERMS.length && r >= 0 && r < 3) { grant[r][c] = grant[r][c] ? 0 : 1; L.update(); }
      });
      var pRole = L.select({ label: 'ロールを編集', options: ROLES.map(function (r, i) { return [i, r]; }), value: 0 });
      var pPerm = L.select({ label: '許可', options: PERMS.map(function (q, i) { return [i, q]; }), value: 0 });
      L.button('付与 / 取り消し', function () { var r = +pRole.value, c = +pPerm.value; grant[r][c] = grant[r][c] ? 0 : 1; L.update(); });
      L.on(function () {
        g.innerHTML = '';
        PERMS.forEach(function (p, c) {
          var t = K.T(x0 + c * cw + cw / 2, y0 - 12, p, { fs: 14, w: 700, c: DANGER[c] >= 5 ? red : 'var(--text)' });
          t.setAttribute('transform', 'rotate(-24 ' + (x0 + c * cw + cw / 2) + ' ' + (y0 - 12) + ')');
        });
        var excess = 0, broken = 0, w = +who.value, blast = 0, maxBlast = DANGER.reduce(function (a, b) { return a + b; }, 0);
        ROLES.forEach(function (r, i) {
          var y = y0 + i * rh;
          K.T(x0 - 14, y + rh / 2 + 5, r, { a: 'end', fs: 15, w: 800, c: i === w ? red : 'var(--text)' });
          PERMS.forEach(function (p, c) {
            var gnt = grant[i][c], nd = NEED[i][c], x = x0 + c * cw;
            if (gnt && !nd) excess++;
            if (!gnt && nd) broken++;
            if (i === w && gnt) blast += DANGER[c];
            K.R(x + 6, y + 6, cw - 12, rh - 12, { f: gnt ? (nd ? green : amber) : 'var(--surface)', fo: gnt ? 0.75 : 1, s: nd ? green : 'var(--line-strong)', sw: nd ? 2.5 : 1.2, rx: 6 });
            K.T(x + cw / 2, y + rh / 2 + 6, gnt ? (nd ? '✓' : '!') : nd ? '✗' : '', { a: 'middle', fs: 16, w: 800, c: gnt ? '#fff' : red });
          });
        });
        [['必要・付与済み', green], ['付与済み・不要', amber], ['必要・未付与', red]].forEach(function (l, i) {
          K.R(40 + i * 230, 236, 16, 16, { f: l[1], s: 'none', rx: 3 }); K.T(62 + i * 230, 249, l[0], { fs: 14 });
        });
        var frac = blast / maxBlast;
        K.T(40, 286, '影響範囲（ ' + ROLES[w] + ' が盗まれた場合）：', { fs: 14, w: 700 });
        K.R(300, 272, 460, 22, { f: 'var(--surface-2)', s: 'none', rx: 11 });
        K.R(300, 272, 460 * frac, 22, { f: frac > 0.5 ? red : frac > 0.2 ? amber : green, s: 'none', rx: 11 });
        oEx.set(excess, excess ? 'warn' : 'good'); oBr.set(Math.round(frac * 100) + '%', frac > 0.5 ? 'bad' : frac > 0.2 ? 'warn' : 'good'); oFail.set(broken, broken ? 'bad' : 'good');
        L.say(broken ? '厳しすぎます： ' + broken + ' 個の必要な権限が足りず、ロールの仕事が失敗します。最小権限とは、必要なものを<b>ちょうど</b>与えることです。'
          : excess ? 'すべて動きますが、 ' + excess + ' 個の余分な権限が使われずに残っています。盗まれた <b>' + ROLES[w] + '</b> key reaches ' + Math.round(frac * 100) + '% に届きます。<code>iam:*</code> があれば、攻撃者は残りの権限を自分に与えられます。'
            : '<b>最小権限</b>：すべてのロールが動き、盗まれた <b>' + ROLES[w] + '</b> の鍵は自分の小さな仕事しかできません。');
      });
    }
  };
  /* ======================= Service models: who runs which layer ======================= */
  LABS['service-models'] = {
    title: 'オンプレミス、IaaS、PaaS、SaaS：各層を運用するのは誰？',
    goal: 'モデルと要件を選びましょう。自分の担当として残る層、そのための運用時間、モデルが要件に合うかが分かります。',
    h: 310,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var mdl = L.select({ label: 'サービスモデル', options: [['onprem', 'オンプレミス'], ['iaas', 'IaaS'], ['paas', 'PaaS'], ['saas', 'SaaS']], value: 'iaas' });
      var apps = L.slider({ label: '運用するアプリ', min: 1, max: 10, step: 1, value: 3 });
      var os = L.check({ label: '独自のOS／GPUドライバーが必要', value: false });
      var code = L.check({ label: '独自のコードが必要', value: true });
      var oL = L.out('自分で運用する層'), oH = L.out('運用時間 / 月'), oF = L.out('要件に適合'), oS = L.out('制御');
      /* layer, ops hours / month per app (illustrative), provider takes it from model index */
      var LAY = [['アプリケーション', 6], ['データ', 4], ['ランタイム', 3], ['ミドルウェア', 3], ['オペレーティングシステム', 5], ['仮想化', 4], ['サーバー', 6], ['ストレージ', 3], ['ネットワーク', 4]];
      /* number of layers (from the bottom) the provider runs */
      var PROV = { onprem: 0, iaas: 4, paas: 7, saas: 9 };
      var NAMES = { onprem: 'オンプレミス', iaas: 'IaaS', paas: 'PaaS', saas: 'SaaS' };
      L.on(function () {
        g.innerHTML = '';
        var order = ['onprem', 'iaas', 'paas', 'saas'], cw = 150, x0 = 40, y0 = 40, rh = 28;
        var mine = 0, hrs = 0;
        order.forEach(function (m, j) {
          var x = x0 + j * (cw + 30), sel = m === mdl.value, prov = PROV[m];
          K.T(x + cw / 2, y0 - 12, NAMES[m], { a: 'middle', fs: 15, w: 800, c: sel ? 'var(--text)' : MUTED });
          LAY.forEach(function (l, i) {
            var y = y0 + i * rh, theirs = (LAY.length - 1 - i) < prov, col = theirs ? c('teal') : c('purple');
            K.R(x, y, cw, rh - 4, { f: col, fo: sel ? 0.28 : 0.1, s: sel ? col : 'var(--line)', sw: sel ? 1.5 : 1, rx: 5 });
            K.T(x + cw / 2, y + 17, l[0], { a: 'middle', fs: 14, w: sel ? 700 : 400, c: sel ? 'var(--text)' : MUTED });
            if (sel && !theirs) { mine++; hrs += l[1] * apps.value; }
          });
          if (sel) K.R(x - 5, y0 - 4, cw + 10, LAY.length * rh + 4, { f: 'none', s: c('amber'), sw: 2.5, rx: 8 });
        });
        var ly = y0 + LAY.length * rh + 22;
        K.R(x0, ly - 12, 14, 14, { f: c('purple'), fo: 0.5, s: 'none', rx: 3 }); K.T(x0 + 20, ly, 'あなたが管理', { fs: 14 });
        K.R(x0 + 140, ly - 12, 14, 14, { f: c('teal'), fo: 0.5, s: 'none', rx: 3 }); K.T(x0 + 160, ly, 'プロバイダーが管理', { fs: 14 });
        K.T(760, ly, '時間は例示：アプリ1つ・1か月あたり', { a: 'end', fs: 14, c: MUTED });
        var m = mdl.value, problems = [];
        if (os.value && (m === 'paas' || m === 'saas')) problems.push('OS にアクセスできない');
        if (code.value && m === 'saas') problems.push('あなたのコードを実行できない');
        oL.set(mine + ' / 9', mine > 5 ? 'warn' : 'good');
        oH.set(hrs + ' h', hrs > 120 ? 'bad' : hrs > 50 ? 'warn' : 'good');
        oF.set(problems.length ? 'いいえ' : 'はい', problems.length ? 'bad' : 'good');
        oS.set(['完全', '高', '中', '低'][order.indexOf(m)]);
        L.say(problems.length ? '<b>' + NAMES[m] + '</b> では手放すものが多すぎます： ' + problems.join(' and ') + '。スタックを1段下げましょう（管理できる範囲も作業も増えます）。'
          : m === 'onprem' ? 'オンプレミス：すべての層が自分の担当です。購入、ラック設置、パッチ、交換まで行い、ここでは月に約 <b>' + hrs + ' 時間の運用</b>がかかります。'
            : m === 'iaas' ? 'IaaS：プロバイダーがハードウェアと仮想化を運用します。OS のパッチとアプリの運用はまだ自分の担当です（' + hrs + ' 時間/月）。'
              : m === 'paas' ? 'PaaS：コードをプッシュし、データを管理します。OS とランタイムのパッチはプラットフォームが当てます。運用は ' + hrs + ' 時間/月だけです。'
                : 'SaaS：完成したアプリです。サインインするだけで、管理するのはデータとアクセス設定です。');
      });
    }
  };

  /* ======================= Storage types: object vs block vs file ======================= */
  LABS['storage-types'] = {
    title: '用途に合った適切なストレージを選ぼう',
    goal: 'ワークロードを設定しましょう。各ストレージの料金と適合性が計算されるので、1つを選んで動くか確かめます。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var acc = L.select({ label: 'アクセスパターン', options: [['web', 'ブラウザへの画像配信'], ['db', 'VM上のデータベース'], ['shared', '共有フォルダ']], value: 'web' });
      var size = L.slider({ label: 'データサイズ', min: 10, max: 5000, step: 10, value: 500, fmt: function (v) { return v >= 1000 ? (v / 1000).toFixed(1) + ' TB' : v + ' GB'; } });
      var vms = L.slider({ label: 'データを必要とするVM', min: 1, max: 10, step: 1, value: 1 });
      var pick = L.select({ label: 'あなたの選択', options: [['obj', 'オブジェクト'], ['blk', 'ブロック'], ['file', 'ファイル']], value: 'obj' });
      var oC = L.out('あなたのコスト / 月'), oF = L.out('動作する？'), oB = L.out('最適'), oLt = L.out('一般的なレイテンシ');
      /* illustrative list prices per GB-month: object 0.023, block (SSD) 0.08 per attached copy, file (NFS) 0.30 */
      var T = {
        obj: { n: 'オブジェクト（S3）', p: 0.023, lat: '約10〜100 ms', col: 'blue', how: 'キー指定のHTTPS GET/PUT' },
        blk: { n: 'ブロック（EBS）', p: 0.08, lat: '約1 ms', col: 'amber', how: '1台のVMのディスク' },
        file: { n: 'File (EFS)', p: 0.30, lat: '~few ms', col: 'teal', how: 'NFS mount, many VMs' }
      };
      var fit = function (k) {
        var a = acc.value, n = vms.value;
        if (k === 'obj') return a === 'web' ? [true, 'HTTPSで配信でき、スケールする'] : [false, a === 'db' ? '低レイテンシなブロック書き込みができない' : 'マウントできるフォルダではない'];
        if (k === 'blk') return a === 'db' && n === 1 ? [true, '高速なランダム読み書き'] : a === 'db' ? [false, 'VMごとに1つのディスク：コピーが食い違う'] : a === 'shared' ? [false, n > 1 ? '1台のVMにしかアタッチできない' : '動くが、後で共有できない'] : [false, 'VMとWebサーバーが必要'];
        return a === 'shared' ? [true, '1つの共有を ' + n + ' VM' + (n > 1 ? 's' : '') + ' がマウント'] : a === 'db' ? [false, 'ネットワークFS：DBには遅い'] : [false, '配信にVMが必要'];
      };
      var cost = function (k) { return size.value * T[k].p * (k === 'blk' ? vms.value : 1); };
      L.on(function () {
        g.innerHTML = '';
        var keys = ['obj', 'blk', 'file'], best = null, maxC = Math.max.apply(null, keys.map(cost));
        keys.forEach(function (k) { if (fit(k)[0] && (!best || cost(k) < cost(best))) best = k; });
        keys.forEach(function (k, i) {
          var x = 30 + i * 255, w = 235, sel = pick.value === k, f = fit(k), col = c(T[k].col);
          K.R(x, 20, w, 270, { f: col, fo: sel ? 0.14 : 0.05, s: sel ? col : 'var(--line)', sw: sel ? 2.5 : 1.2, rx: 12 });
          K.T(x + 16, 48, T[k].n, { fs: 17, w: 800 });
          K.T(x + 16, 72, T[k].how, { fs: 14, c: MUTED });
          K.T(x + 16, 98, '$' + T[k].p.toFixed(3) + ' / GB・月' + (k === 'blk' ? ' × ' + vms.value + ' disk' + (vms.value > 1 ? 's' : '') : ''), { fs: 14, mono: 1 });
          var bh = 90 * cost(k) / maxC;
          K.R(x + 16, 210 - bh, 60, Math.max(2, bh), { f: col, s: 'none', rx: 4 });
          K.T(x + 90, 206, '$' + Math.round(cost(k)).toLocaleString() + '/月', { fs: 16, w: 800 });
          K.T(x + 16, 236, (f[0] ? '✓ ' : '✗ ') + (f[0] ? '適合' : '不適合'), { fs: 15, w: 800, c: f[0] ? c('green') : c('red') });
          K.T(x + 16, 260, f[1], { fs: 14, c: MUTED });
          K.T(x + 16, 282, 'レイテンシ ' + T[k].lat, { fs: 14, c: MUTED });
          if (best === k) K.T(x + w - 12, 48, '最適', { a: 'end', fs: 14, w: 800, c: c('green') });
        });
        K.T(30, 316, '価格は切りの良い例示用のリスト価格です。ブロックはプロビジョニングしたディスクごとに課金されます。', { fs: 14, c: MUTED });
        var f = fit(pick.value);
        oC.set('$' + Math.round(cost(pick.value)).toLocaleString(), pick.value === best ? 'good' : '');
        oF.set(f[0] ? 'はい' : 'いいえ', f[0] ? 'good' : 'bad');
        oB.set(best ? T[best].n.split(' ')[0] : '–', 'good'); oLt.set(sm(T[pick.value].lat));
        L.say(!f[0] ? '<b>' + T[pick.value].n + '</b> はここには向きません： ' + f[1] + '. ' + (best ? '試すなら <b>' + T[best].n.split(' ')[0] + '</b>.' : '')
          : pick.value === 'obj' ? 'オブジェクトストレージ：GBあたりが最も安く、HTTPSで直接配信できるため、画像、バックアップ、ログに最適です。'
            : pick.value === 'blk' ? 'ブロックストレージは1台の VM 用の高速なディスクで、データベースに向いています。バックアップにはスナップショットを取りましょう。'
              : 'ファイルストレージでは、1つの共有フォルダーを ' + vms.value + ' 台の VM が同時にマウントします。共有のぶん、GB あたりの料金は高くなります。');
      });
    }
  };

  /* ======================= VPC: follow a packet through routes and security groups ======================= */
  LABS['vpc-networking'] = {
    title: 'このパケットはVPCを通過できる？',
    goal: 'フローを選び、ルートとセキュリティグループのルールを変更します。パケットはホップごとに、ルートテーブル → ゲートウェイ → セキュリティグループの順にチェックされます。',
    h: 340,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var flow = L.select({ label: 'トラフィックの流れ', options: [['lb', 'インターネット → LB :443'], ['ssh', 'インターネット → アプリ :22'], ['out', 'アプリ → インターネット（更新）'], ['app', 'インターネット → アプリ :443']], value: 'lb' });
      var igw = L.check({ label: 'パブリックルート 0.0.0.0/0 → IGW', value: true });
      var nat = L.check({ label: 'プライベートルート 0.0.0.0/0 → NAT', value: true });
      var s443 = L.check({ label: 'LBのSG：0.0.0.0/0から443を許可', value: true });
      var s22 = L.check({ label: 'アプリのSG：0.0.0.0/0から22を許可', value: false });
      var oV = L.out('判定'), oH = L.out('停止した箇所'), oE = L.out('インターネットに公開');
      var N = { net: [400, 30], igw: [400, 92], lb: [210, 170], nat: [590, 170], app: [400, 282] };
      L.on(function () {
        g.innerHTML = '';
        K.R(60, 126, 680, 98, { f: c('blue'), fo: 0.06, s: c('blue'), rx: 10 });
        K.T(72, 214, 'パブリックサブネット 10.0.1.0/24', { fs: 14, w: 700, c: c('blue') });
        K.R(60, 238, 680, 82, { f: c('purple'), fo: 0.06, s: c('purple'), rx: 10 });
        K.T(72, 312, 'プライベートサブネット 10.0.2.0/24', { fs: 14, w: 700, c: c('purple') });
        K.T(740, 116, 'VPC 10.0.0.0/16', { a: 'end', fs: 14, c: MUTED });
        /* evaluate the chosen flow: list of [nodeA, nodeB, ok, reason] */
        var f = flow.value, hops;
        if (f === 'lb') hops = [['net', 'igw', igw.value, 'IGWへのルートなし'], ['igw', 'lb', s443.value, 'LBのセキュリティグループが443を破棄']];
        else if (f === 'ssh') hops = [['net', 'igw', igw.value, 'IGWへのルートなし'], ['igw', 'app', false, 'プライベートサブネット：パブリックIPもルートもなし'], ['app', 'app', s22.value, 'SG がポート22を遮断']];
        else if (f === 'app') hops = [['net', 'igw', igw.value, 'IGWへのルートなし'], ['igw', 'app', false, 'プライベートサブネット：インターネットから到達不可']];
        else hops = [['app', 'nat', nat.value, 'プライベートルートテーブルに 0.0.0.0/0 がない'], ['nat', 'igw', igw.value, 'NAT から IGW へのルートがない'], ['igw', 'net', true, '']];
        var stop = -1; for (var i = 0; i < hops.length; i++) if (!hops[i][2]) { stop = i; break; }
        hops.forEach(function (h, i) {
          if (h[0] === h[1]) return;
          var a = N[h[0]], b = N[h[1]], col = stop === -1 || i < stop ? c('green') : i === stop ? c('red') : 'var(--line-strong)';
          K.Ln(a[0], a[1] + 14, b[0], b[1] - 14, { s: col, sw: i === stop ? 4 : 3, d: stop !== -1 && i > stop ? '5 5' : '' });
          if (i === stop) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; K.C(mx, my, 13, { f: c('red') }); K.T(mx, my + 5, '✗', { a: 'middle', fs: 15, w: 800, c: 'var(--surface)' }); }
        });
        var box = function (k, label, sub, col) {
          var p = N[k]; K.R(p[0] - 70, p[1] - 18, 140, 36, { f: 'var(--surface)', s: col, sw: 2, rx: 8 });
          K.T(p[0], p[1] + 5, label, { a: 'middle', fs: 15, w: 800 });
          if (sub) K.T(p[0] + 78, p[1] + 5, sub, { fs: 14, c: MUTED });
        };
        box('net', 'インターネット', '', c('ink'));
        box('igw', 'インターネットGW', igw.value ? 'ルート ✓' : 'ルートなし', c('teal'));
        box('lb', 'ロードバランサー', s443.value ? 'SG：443を開放' : 'SG：閉鎖', c('blue'));
        box('nat', 'NAT ゲートウェイ', nat.value ? 'ルート ✓' : '未使用', c('amber'));
        box('app', 'アプリサーバー', s22.value ? 'SG：22開放' : 'SG：22なし', c('purple'));
        var exposed = (igw.value && s443.value ? 1 : 0) + (s22.value ? 1 : 0);
        oV.set(stop === -1 ? '到達' : '破棄', stop === -1 ? (f === 'ssh' ? 'bad' : 'good') : (f === 'ssh' || f === 'app' ? 'good' : 'bad'));
        oH.set(stop === -1 ? '—' : sm(hops[stop][3]));
        oE.set(s22.value ? 'LB + SSH' : exposed ? 'LB :443' : 'none', s22.value ? 'warn' : 'good');
        L.say(f === 'lb' ? (stop === -1 ? 'ユーザーはロードバランサーに到達できます。パブリックルートがIGWに向かい、SGが443を許可しています。' : 'Web サイトが停止しています： ' + hops[stop][3] + '.')
          : f === 'out' ? (stop === -1 ? 'プライベートなアプリは、更新のために<b>NATゲートウェイ</b>経由で外へ出ます。外部から接続を開始することはできません。' : 'アプリが更新をダウンロードできません： ' + hops[stop][3] + '.')
            : f === 'ssh' ? (s22.value ? 'ポート22が「開いて」いても、アプリは<b>プライベートサブネット</b>にあります。ただし、開いた SSH ルールは経路ミスを待つリスクです。閉じて、踏み台サーバーか Session Manager を使いましょう。' : 'インターネットからのSSHは、プライベートサブネット<b>と</b>SGルールなしの2段階で破棄されます。多層防御です。')
              : 'アプリはプライベートで、通信できるのはロードバランサーだけです。これが2つのサブネットを分ける目的です。');
      });
    }
  };
})();
