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
    title: 'Spread servers over Availability Zones, then knock one out',
    goal: 'Choose how many zones you use, then click a zone to make it fail.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var nAz = L.slider({ label: 'Availability Zones used', min: 1, max: 4, value: 2 });
      var per = L.slider({ label: 'Servers per zone', min: 1, max: 6, value: 3 });
      var need = L.slider({ label: 'Servers needed for peak load', min: 2, max: 12, value: 4 });
      var azA = L.select({ label: 'One zone\'s yearly uptime', options: [['0.99', '99%'], ['0.995', '99.5%'], ['0.999', '99.9%']], value: '0.99' });
      var oUp = L.out('Expected uptime'), oDown = L.out('Downtime / year'), oCap = L.out('Capacity now'), oSurv = L.out('Survives 1 zone loss?');
      var failed = {};
      L.click(function (x, y) {
        var n = nAz.value, w = 720 / n;
        var i = Math.floor((x - 40) / w);
        if (i >= 0 && i < n && y > 50 && y < 240) { failed[i] = !failed[i]; L.update(); }
      });
      /* keyboard path: pick a zone and fail / restore it from the panel */
      var zPick = L.select({ label: 'Zone to fail', options: [[0, 'a'], [1, 'b'], [2, 'c'], [3, 'd']], value: 0 });
      L.button('Fail / restore zone', function () { var i = +zPick.value; if (i < nAz.value) { failed[i] = !failed[i]; L.update(); } });
      L.on(function () {
        g.innerHTML = '';
        var n = nAz.value, w = 720 / n, alive = 0;
        K.R(24, 20, 752, 236, { f: blue, fo: 0.05, s: blue, sw: 1.5 });
        K.T(40, 42, 'Region eu-west', { fs: 15, w: 800, c: blue });
        for (var i = 0; i < n; i++) {
          var x = 40 + i * w, dead = !!failed[i];
          K.R(x + 6, 56, w - 12, 186, { f: dead ? red : teal, fo: dead ? 0.12 : 0.08, s: dead ? red : teal });
          K.T(x + w / 2, 80, 'Zone ' + String.fromCharCode(97 + i) + (dead ? ' — DOWN' : ''), { a: 'middle', fs: 15, w: 800, c: dead ? red : teal });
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
        K.T(400, 290, 'Click a zone to fail it. Zones are separate buildings with separate power, so their failures are mostly independent.', { a: 'middle', fs: 14, c: MUTED });
        oUp.set((up * 100).toFixed(up > 0.9999 ? 5 : 3) + '%', up > 0.9999 ? 'good' : up > 0.999 ? 'warn' : 'bad');
        oDown.set(mins > 120 ? (mins / 60).toFixed(1) + ' h' : mins.toFixed(mins < 1 ? 2 : 0) + ' min');
        oCap.set(alive + ' / ' + need.value, alive >= need.value ? 'good' : alive ? 'warn' : 'bad');
        oSurv.set(surv ? 'yes' : 'no', surv ? 'good' : 'bad');
        L.say(alive === 0 ? 'Every zone is down: the whole app is offline.'
          : alive < need.value ? 'Still online, but only ' + alive + ' of the ' + need.value + ' servers needed — users see slowdowns. Spread <b>spare capacity</b> across zones.'
            : n === 1 ? 'One zone is a single point of failure: uptime is just that building\'s ' + (a * 100) + '%. Add a second zone.'
              : n + ' zones: the app fails only if <b>all</b> fail at once → 1 − (1 − ' + a + ')<sup>' + n + '</sup> = ' + (up * 100).toFixed(4) + '% uptime.');
      });
    }
  };

  /* ======================= Load balancing & auto scaling ======================= */
  LABS['load-balancing'] = {
    title: 'Send traffic through a load balancer and let it scale',
    goal: 'Raise the traffic. Compare round robin and least-connections, mark a server unhealthy, and turn on auto scaling.',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(), fx = K.G(); K.p = g;
      var rps = L.slider({ label: 'Incoming requests / s', min: 20, max: 900, step: 10, value: 240 });
      var alg = L.select({ label: 'Algorithm', options: [['rr', 'Round robin'], ['lc', 'Least connections']], value: 'rr' });
      var asg = L.check({ label: 'Auto scaling (target 60% CPU)', value: false });
      var oN = L.out('Healthy servers'), oDrop = L.out('Requests dropped'), oP = L.out('Hottest server'), oCost = L.out('Servers × $/h');
      var CAP = [60, 100, 100, 100, 100, 100, 100, 100];   /* server 1 is an older, slower box */
      var sick = {}, flows = [];
      L.click(function (x, y) {
        var i = Math.round((y - 50) / 34);
        if (x > 470 && i >= 0 && i < 8) { sick[i] = !sick[i]; L.update(); }
      });
      var sPick = L.slider({ label: 'Server to mark unhealthy', min: 1, max: 8, value: 1, fmt: function (v) { return 'server ' + v; } });
      L.button('Fail / heal server', function () { var i = sPick.value - 1; sick[i] = !sick[i]; L.update(); });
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
        K.R(40, 130, 120, 70, { f: purple, fo: 0.15, s: purple }); K.T(100, 160, 'Users', { a: 'middle', fs: 15, w: 800 }); K.T(100, 182, R + ' req/s', { a: 'middle', fs: 14, mono: 1 });
        K.R(250, 120, 130, 90, { f: amber, fo: 0.15, s: amber }); K.T(315, 160, 'Load', { a: 'middle', fs: 15, w: 800 }); K.T(315, 180, 'balancer', { a: 'middle', fs: 15, w: 800 });
        K.Ln(160, 165, 250, 165, { s: purple, sw: 3 });
        var hot = 0;
        for (var j = 0; j < 8; j++) {
          var y = 50 + j * 34, inUse = j < n, util = inUse && !sick[j] ? load[j] / CAP[j] : 0;
          if (!inUse) { K.R(480, y - 13, 280, 26, { f: 'var(--surface-2)', s: 'var(--line)', rx: 6 }); K.T(492, y + 5, 'spare (not running)', { fs: 14, c: MUTED }); continue; }
          if (!sick[j]) K.Ln(380, 165, 480, y, { s: util > 1 ? red : teal, sw: 1.5 + Math.min(4, load[j] / 60), op: 0.7 });
          K.R(480, y - 13, 280, 26, { f: 'var(--surface)', s: sick[j] ? red : 'var(--line-strong)', rx: 6 });
          K.R(560, y - 7, 160 * Math.min(1, util), 14, { f: util > 1 ? red : util > 0.8 ? amber : green, s: 'none', rx: 4 });
          K.T(490, y + 5, 'srv ' + (j + 1) + (CAP[j] < 100 ? '*' : ''), { fs: 14, w: 700, c: sick[j] ? red : 'var(--text)' });
          K.T(756, y + 5, sick[j] ? 'unhealthy' : Math.round(util * 100) + '%', { a: 'end', fs: 14, mono: 1, w: 700, c: sick[j] ? red : util > 1 ? red : 'var(--text)' });
          hot = Math.max(hot, util);
        }
        K.T(40, 312, '* srv 1 is an older box that handles 60 req/s (others 100). Click a server to fail its health check.', { fs: 14, c: MUTED });
        flows = healthy.map(function (i) { return { y: 50 + i * 34, r: load[i] }; });
        oN.set(healthy.length + ' / ' + n, healthy.length === n ? 'good' : 'warn');
        oDrop.set(Math.round(dropped) + ' /s', dropped > 0 ? 'bad' : 'good');
        oP.set(Math.round(hot * 100) + '%', hot > 1 ? 'bad' : hot > 0.8 ? 'warn' : 'good');
        oCost.set(n + ' × $0.10');
        L.say(!healthy.length ? 'No healthy servers: the balancer has nowhere to send traffic.'
          : dropped > 0 && alg.value === 'rr' && load[0] > CAP[0] && !sick[0] ? 'Round robin gives the slow server an <b>equal share</b> and it overloads. Try <b>least connections</b>, which sends less to busy servers.'
            : dropped > 0 ? 'Demand exceeds capacity — <b>' + Math.round(dropped) + ' req/s dropped</b>. Turn on auto scaling.'
              : asg.value ? 'Auto scaling runs <b>' + n + '</b> servers to hold ~60% CPU: enough headroom for spikes, no idle fleet.'
                : 'The balancer only sends to servers that pass <b>health checks</b>; click one to fail it and watch traffic shift.');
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
    title: 'When is serverless cheaper than a server that is always on?',
    goal: 'Move the monthly traffic, the run time per request and the memory. Find the break-even point.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var req = L.slider({ label: 'Requests per month', min: 4, max: 9.5, step: 0.1, value: 6, fmt: function (v) { var n = Math.pow(10, v); return n >= 1e9 ? (n / 1e9).toFixed(1) + ' B' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' M' : Math.round(n / 1e3) + ' k'; } });
      var dur = L.slider({ label: 'Run time per request', min: 20, max: 2000, step: 20, value: 200, fmt: function (v) { return v + ' ms'; } });
      var mem = L.select({ label: 'Function memory', options: [[512, '512 MB'], [1024, '1 GB'], [2048, '2 GB']], value: 1024 });
      var oF = L.out('Serverless / month'), oV = L.out('2 VMs / month'), oB = L.out('Break-even'), oW = L.out('Cheaper');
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
        K.T(x1, y0 + 42, 'requests / month →', { a: 'end', fs: 14, c: MUTED });
        var df = '', dv = '', be = null, prev = null;
        for (var lg = LX0; lg <= LX1 + 1e-9; lg += 0.05) {
          var n = Math.pow(10, lg), f = fCost(n), v = vCost(n);
          df += (df ? ' L ' : 'M ') + X(lg).toFixed(1) + ' ' + Y(f).toFixed(1);
          dv += (dv ? ' L ' : 'M ') + X(lg).toFixed(1) + ' ' + Y(v).toFixed(1);
          if (prev !== null && prev < 0 && f - v >= 0 && be === null) be = n;
          prev = f - v;
        }
        K.P(dv, { s: purple, sw: 3 }); K.P(df, { s: teal, sw: 3 });
        K.T(x0 + 10, Y(vCost(1e4)) - 10, '2 always-on VMs', { fs: 14, w: 700, c: purple });
        K.T(X(5.6), Y(fCost(Math.pow(10, 5.6))) + 22, 'serverless (pay per run)', { fs: 14, w: 700, c: teal });
        if (be) { K.Ln(X(Math.log10(be)), y1, X(Math.log10(be)), y0, { s: amber, sw: 2, d: '6 5' }); }
        var N = Math.pow(10, req.value), fc = fCost(N), vc = vCost(N);
        K.C(X(req.value), Y(fc), 9, { f: teal }); K.C(X(req.value), Y(vc), 9, { f: purple });
        oF.set(money(fc), fc < vc ? 'good' : 'bad'); oV.set(money(vc), vc <= fc ? 'good' : ''); oB.set(be ? (be >= 1e6 ? (be / 1e6).toFixed(0) + ' M req' : Math.round(be / 1e3) + ' k req') : '–'); oW.set(fc < vc ? 'serverless' : 'VMs', 'good');
        L.say(fc < vc
          ? 'At this traffic serverless costs <b>' + money(fc) + '</b> vs ' + money(vc) + ': you pay nothing while idle. Make each run slower or bigger and the break-even moves left.'
          : 'Above ~' + (be ? (be / 1e6).toFixed(0) + ' M' : 'this many') + ' requests a month, <b>steady traffic is cheaper on servers</b> you keep busy. Serverless wins on spiky or low traffic.');
      });
    }
  };

  /* ======================= CDN & edge caching ======================= */
  LABS['cdn'] = {
    title: 'Tune the cache TTL and watch the origin breathe',
    goal: 'Raise the TTL and the traffic. Watch hit ratio, latency and how stale content can get.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var ttl = L.slider({ label: 'Cache TTL', min: 0, max: 3600, step: 10, value: 60, fmt: function (v) { return v >= 60 ? (v / 60).toFixed(v % 60 ? 1 : 0) + ' min' : v + ' s'; } });
      var rate = L.slider({ label: 'Requests / s for this file', min: 1, max: 2000, value: 200 });
      var pops = L.slider({ label: 'Edge locations', min: 1, max: 60, value: 20 });
      var oHit = L.out('Hit ratio'), oOrig = L.out('Origin requests / s'), oLat = L.out('Avg latency'), oStale = L.out('Max staleness');
      L.on(function () {
        g.innerHTML = '';
        var T = ttl.value, lam = rate.value / pops.value;     /* requests per second at each edge */
        /* each miss refreshes the copy for T seconds, during which ~λT requests hit: h = λT / (1 + λT) */
        var h = T ? lam * T / (1 + lam * T) : 0, orig = rate.value * (1 - h), lat = h * 20 + (1 - h) * 180;
        /* map: origin + edges */
        K.R(330, 26, 140, 52, { f: purple, fo: 0.15, s: purple }); K.T(400, 58, 'Origin', { a: 'middle', fs: 15, w: 800 });
        var n = Math.min(pops.value, 12);
        for (var i = 0; i < n; i++) {
          var x = 60 + i * (680 / Math.max(1, n - 1 || 1)), y = 150;
          if (n === 1) x = 400;
          K.Ln(400, 78, x, y - 14, { s: purple, sw: 1 + 5 * (1 - h), op: 0.25 + 0.6 * (1 - h) });
          K.C(x, y, 13, { f: h > 0.9 ? green : h > 0.5 ? amber : red });
        }
        if (pops.value > 12) K.T(760, 186, '+' + (pops.value - 12) + ' more', { a: 'end', fs: 14, c: MUTED });
        K.T(400, 196, 'edge caches near users', { a: 'middle', fs: 14, c: MUTED });
        /* hit ratio vs TTL curve */
        var x0 = 80, x1 = 760, y0 = 300, y1 = 220, d = '';
        /* log time axis: 0.1 s … 1 h */
        var TX = function (tt) { return x0 + (Math.log10(Math.max(tt, 0.1)) + 1) / (Math.log10(3600) + 1) * (x1 - x0); };
        for (var lt = -1; lt <= Math.log10(3600) + 1e-9; lt += 0.05) { var t = Math.pow(10, lt), hh = lam * t / (1 + lam * t); d += (d ? ' L ' : 'M ') + TX(t).toFixed(1) + ' ' + (y0 - hh * (y0 - y1)).toFixed(1); }
        [[1, '1 s'], [10, '10 s'], [60, '1 min'], [600, '10 min'], [3600, '1 h']].forEach(function (q) { K.T(TX(q[0]), y0 + 18, q[1], { a: 'middle', fs: 14, c: MUTED }); });
        K.Ln(x0, y0, x1, y0, { s: MUTED, sw: 1 });
        K.T(x0 - 8, y1 + 5, '100%', { a: 'end', fs: 14, c: MUTED }); K.T(x0 - 8, y0, '0%', { a: 'end', fs: 14, c: MUTED });
        K.T(x0 + 6, y1 - 8, 'hit ratio vs TTL (log scale)', { fs: 14, c: MUTED });
        K.P(d, { s: teal });
        K.C(TX(T), y0 - h * (y0 - y1), 9, { f: red });
        oHit.set((h * 100).toFixed(1) + '%', h > 0.95 ? 'good' : h > 0.6 ? 'warn' : 'bad');
        oOrig.set(orig < 10 ? orig.toFixed(2) : Math.round(orig)); oLat.set(Math.round(lat) + ' ms');
        oStale.set(T >= 60 ? (T / 60).toFixed(T % 60 ? 1 : 0) + ' min' : T + ' s', T > 600 ? 'warn' : '');
        L.say(T === 0 ? 'TTL 0 means every request goes back to the origin — the CDN is just a pipe.'
          : h > 0.95 ? 'The edges answer <b>' + (h * 100).toFixed(1) + '%</b> of requests, so the origin sees only ' + (orig < 10 ? orig.toFixed(2) : Math.round(orig)) + ' req/s. The price: users may see content up to <b>' + (T >= 60 ? Math.round(T / 60) + ' min' : T + ' s') + '</b> old — purge on deploy, or version file names.'
            : 'Each edge gets only ' + lam.toFixed(1) + ' req/s, so copies often expire before reuse. More traffic or a longer TTL raises the hit ratio.');
      });
    }
  };

  /* ======================= Disaster recovery ======================= */
  LABS['disaster-recovery'] = {
    title: 'Pick a recovery strategy and live through a disaster',
    goal: 'Choose a strategy, set what an hour of downtime costs you, then press Disaster!',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var S = {
        backup: { n: 'Backup & restore', rto: 24, rpo: 24, cost: 200 },
        pilot: { n: 'Pilot light', rto: 4, rpo: 0.25, cost: 900 },
        warm: { n: 'Warm standby', rto: 0.5, rpo: 0.02, cost: 3500 },
        active: { n: 'Active-active', rto: 0.02, rpo: 0, cost: 9000 }
      };
      var st = L.select({ label: 'Strategy', options: [['backup', 'Backup'], ['pilot', 'Pilot light'], ['warm', 'Warm'], ['active', 'Active-active']], value: 'pilot' });
      var bi = L.slider({ label: 'Backup interval (backup only)', min: 1, max: 24, value: 24, fmt: function (v) { return v + ' h'; } });
      var hour = L.slider({ label: 'Cost of one hour down', min: 100, max: 100000, step: 100, value: 5000, fmt: function (v) { return '$' + v.toLocaleString(); } });
      var oRto = L.out('RTO (down for)'), oRpo = L.out('RPO (data lost)'), oCost = L.out('DR cost / year'), oExp = L.out('Expected yearly total');
      var t = -1;
      L.button('Disaster!', function () { t = 0; }, { primary: true });
      var hrs = function (h) { return h >= 1 ? h.toFixed(h % 1 ? 1 : 0) + ' h' : h * 60 >= 1 ? Math.round(h * 60) + ' min' : h > 0 ? Math.round(h * 3600) + ' s' : '0'; };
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
        K.T(cx, 70, '⚡ disaster', { a: 'middle', fs: 15, w: 800, c: red });
        K.T(Math.min(k(-rpo) + 6, cx - 80), 100, 'last copy', { fs: 14, c: amber, w: 700 });
        K.T(cx - 10, 190, 'lost: ' + hrs(rpo), { a: 'end', fs: 14, w: 700, c: amber });
        K.T(cx + 10, 190, 'down: ' + hrs(rto), { fs: 14, w: 700, c: red });
        if (t >= rto || t < 0) K.T(Math.min(740, k(rto) + 6), 100, 'back up', { fs: 14, w: 700, c: green });
        [-24, -6, 0, 6, 24].forEach(function (h) { K.T(k(h), 226, (h > 0 ? '+' : '') + h + ' h', { a: 'middle', fs: 14, c: MUTED }); });
        /* yearly economics: assume a 10% chance of a region-wide disaster per year */
        var dr = s.cost * 12, risk = 0.1 * (rto + rpo * 0.5) * hour.value, tot = dr + risk;
        var bars = [['DR running cost', dr, purple], ['expected outage loss', risk, red]], mx = Math.max(tot, 1), x = 40;
        K.T(40, 262, 'Expected cost per year (10% chance of a disaster):', { fs: 14, w: 700 });
        bars.forEach(function (b) { var w = b[1] / mx * 600; K.R(x, 274, w, 26, { f: b[2], fo: 0.8, s: 'none', rx: 4 }); if (w > 120) K.T(x + 8, 292, b[0], { fs: 14, c: '#fff', w: 700 }); x += w; });
        K.T(x + 8, 292, money(tot), { fs: 15, w: 800 });
        oRto.set(hrs(rto), rto <= 1 ? 'good' : rto > 8 ? 'bad' : 'warn'); oRpo.set(hrs(rpo), rpo <= 0.25 ? 'good' : rpo > 4 ? 'bad' : 'warn');
        oCost.set(money(dr)); oExp.set(money(tot));
        var best = Object.keys(S).map(function (k2) { var q = S[k2], rp = k2 === 'backup' ? bi.value : q.rpo; return [k2, q.cost * 12 + 0.1 * (q.rto + rp * 0.5) * hour.value]; }).sort(function (a, b) { return a[1] - b[1]; })[0];
        L.say(best[0] === st.value ? '<b>' + s.n + '</b> is the cheapest overall at $' + hour.value.toLocaleString() + ' per hour of downtime — the right RTO/RPO depends on what an outage costs you.'
          : 'At $' + hour.value.toLocaleString() + '/h of downtime, <b>' + S[best[0]].n + '</b> would cost less in total (' + money(best[1]) + '/yr). Faster recovery costs more to keep running.');
      }
      L.on(draw);
      L.loop(function (dt) { if (t >= 0 && t < S[st.value].rto + 0.5) { t += dt * Math.max(0.5, S[st.value].rto / 3); draw(); } });
    }
  };

  /* ======================= IAM & least privilege ======================= */
  LABS['iam-least-privilege'] = {
    title: 'Grant permissions, then let an attacker steal a role',
    goal: 'Click cells to grant or revoke. Each role must still do its job; pick a role to compromise and see the blast radius.',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var ROLES = ['web-app', 'ci-deploy', 'analyst'];
      var PERMS = ['s3:GetObject', 's3:PutObject', 's3:DeleteBucket', 'db:Read', 'db:Write', 'iam:*', 'ec2:Terminate'];
      var NEED = [[1, 1, 0, 1, 1, 0, 0], [0, 1, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 0, 0]];
      var DANGER = [1, 2, 5, 4, 3, 10, 6];   /* blast weight per permission */
      var grant = [[1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1]];  /* starts as admin everywhere */
      var who = L.select({ label: 'Attacker steals the credentials of', options: ROLES.map(function (r, i) { return [i, r]; }), value: 0 });
      L.button('Grant everything', function () { grant = grant.map(function (r) { return r.map(function () { return 1; }); }); L.update(); });
      L.button('Least privilege', function () { grant = NEED.map(function (r) { return r.slice(); }); L.update(); }, { primary: true });
      var oEx = L.out('Excess permissions'), oBr = L.out('Blast radius'), oFail = L.out('Broken jobs');
      var x0 = 140, y0 = 70, cw = 80, rh = 50;
      L.click(function (x, y) {
        var c = Math.floor((x - x0) / cw), r = Math.floor((y - y0) / rh);
        if (c >= 0 && c < PERMS.length && r >= 0 && r < 3) { grant[r][c] = grant[r][c] ? 0 : 1; L.update(); }
      });
      var pRole = L.select({ label: 'Edit role', options: ROLES.map(function (r, i) { return [i, r]; }), value: 0 });
      var pPerm = L.select({ label: 'Permission', options: PERMS.map(function (q, i) { return [i, q]; }), value: 0 });
      L.button('Grant / revoke', function () { var r = +pRole.value, c = +pPerm.value; grant[r][c] = grant[r][c] ? 0 : 1; L.update(); });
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
        [['needed + granted', green], ['granted, not needed', amber], ['needed, missing', red]].forEach(function (l, i) {
          K.R(40 + i * 230, 236, 16, 16, { f: l[1], s: 'none', rx: 3 }); K.T(62 + i * 230, 249, l[0], { fs: 14 });
        });
        var frac = blast / maxBlast;
        K.T(40, 286, 'Blast radius if ' + ROLES[w] + ' is stolen:', { fs: 14, w: 700 });
        K.R(300, 272, 460, 22, { f: 'var(--surface-2)', s: 'none', rx: 11 });
        K.R(300, 272, 460 * frac, 22, { f: frac > 0.5 ? red : frac > 0.2 ? amber : green, s: 'none', rx: 11 });
        oEx.set(excess, excess ? 'warn' : 'good'); oBr.set(Math.round(frac * 100) + '%', frac > 0.5 ? 'bad' : frac > 0.2 ? 'warn' : 'good'); oFail.set(broken, broken ? 'bad' : 'good');
        L.say(broken ? 'Too tight: ' + broken + ' permission(s) a role really needs are missing, so its job fails. Least privilege means <b>exactly</b> what is needed.'
          : excess ? 'Everything works, but ' + excess + ' extra permissions sit unused. A stolen <b>' + ROLES[w] + '</b> key reaches ' + Math.round(frac * 100) + '% of the danger — with <code>iam:*</code> an attacker can grant themselves the rest.'
            : '<b>Least privilege</b>: every role works and a stolen <b>' + ROLES[w] + '</b> key can only do its own small job.');
      });
    }
  };
  /* ======================= Service models: who runs which layer ======================= */
  LABS['service-models'] = {
    title: 'On-prem, IaaS, PaaS or SaaS — who runs each layer?',
    goal: 'Pick a model and your needs. See which layers stay your job, the ops hours that costs, and whether the model still fits.',
    h: 310,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var mdl = L.select({ label: 'Service model', options: [['onprem', 'On-prem'], ['iaas', 'IaaS'], ['paas', 'PaaS'], ['saas', 'SaaS']], value: 'iaas' });
      var apps = L.slider({ label: 'Apps you run', min: 1, max: 10, step: 1, value: 3 });
      var os = L.check({ label: 'Need a custom OS / GPU driver', value: false });
      var code = L.check({ label: 'Need your own custom code', value: true });
      var oL = L.out('Layers you run'), oH = L.out('Ops hours / month'), oF = L.out('Fits your needs'), oS = L.out('Control');
      /* layer, ops hours / month per app (illustrative), provider takes it from model index */
      var LAY = [['Application', 6], ['Data', 4], ['Runtime', 3], ['Middleware', 3], ['Operating system', 5], ['Virtualization', 4], ['Servers', 6], ['Storage', 3], ['Networking', 4]];
      /* number of layers (from the bottom) the provider runs */
      var PROV = { onprem: 0, iaas: 4, paas: 7, saas: 9 };
      var NAMES = { onprem: 'On-prem', iaas: 'IaaS', paas: 'PaaS', saas: 'SaaS' };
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
        K.R(x0, ly - 12, 14, 14, { f: c('purple'), fo: 0.5, s: 'none', rx: 3 }); K.T(x0 + 20, ly, 'you manage', { fs: 14 });
        K.R(x0 + 140, ly - 12, 14, 14, { f: c('teal'), fo: 0.5, s: 'none', rx: 3 }); K.T(x0 + 160, ly, 'provider manages', { fs: 14 });
        K.T(760, ly, 'hours: illustrative, per app per month', { a: 'end', fs: 14, c: MUTED });
        var m = mdl.value, problems = [];
        if (os.value && (m === 'paas' || m === 'saas')) problems.push('no OS access');
        if (code.value && m === 'saas') problems.push('cannot run your code');
        oL.set(mine + ' / 9', mine > 5 ? 'warn' : 'good');
        oH.set(hrs + ' h', hrs > 120 ? 'bad' : hrs > 50 ? 'warn' : 'good');
        oF.set(problems.length ? 'no' : 'yes', problems.length ? 'bad' : 'good');
        oS.set(['full', 'high', 'medium', 'low'][order.indexOf(m)]);
        L.say(problems.length ? '<b>' + NAMES[m] + '</b> takes too much away: ' + problems.join(' and ') + '. Move one step down the stack (more control, more work).'
          : m === 'onprem' ? 'On-prem: every layer is yours — buy, rack, patch and replace — about <b>' + hrs + ' ops hours</b> a month here.'
            : m === 'iaas' ? 'IaaS: the provider runs the hardware and virtualization; you still patch the OS and run the app (' + hrs + ' h/month).'
              : m === 'paas' ? 'PaaS: you push code and own data; the platform patches the OS and runtime. Only ' + hrs + ' h/month of ops.'
                : 'SaaS: a finished app — you just sign in and own your data and access settings.');
      });
    }
  };

  /* ======================= Storage types: object vs block vs file ======================= */
  LABS['storage-types'] = {
    title: 'Pick the right storage for the job',
    goal: 'Describe the workload. Each storage type is priced and checked for fit — then choose one and see if it works.',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var acc = L.select({ label: 'Access pattern', options: [['web', 'Images to browsers'], ['db', 'Database on a VM'], ['shared', 'Shared folder']], value: 'web' });
      var size = L.slider({ label: 'Data size', min: 10, max: 5000, step: 10, value: 500, fmt: function (v) { return v >= 1000 ? (v / 1000).toFixed(1) + ' TB' : v + ' GB'; } });
      var vms = L.slider({ label: 'VMs that need the data', min: 1, max: 10, step: 1, value: 1 });
      var pick = L.select({ label: 'Your choice', options: [['obj', 'Object'], ['blk', 'Block'], ['file', 'File']], value: 'obj' });
      var oC = L.out('Your cost / month'), oF = L.out('Works?'), oB = L.out('Best fit'), oLt = L.out('Typical latency');
      /* illustrative list prices per GB-month: object 0.023, block (SSD) 0.08 per attached copy, file (NFS) 0.30 */
      var T = {
        obj: { n: 'Object (S3)', p: 0.023, lat: '~10–100 ms', col: 'blue', how: 'HTTPS GET/PUT by key' },
        blk: { n: 'Block (EBS)', p: 0.08, lat: '~1 ms', col: 'amber', how: 'a disk on ONE VM' },
        file: { n: 'File (EFS)', p: 0.30, lat: '~few ms', col: 'teal', how: 'NFS mount, many VMs' }
      };
      var fit = function (k) {
        var a = acc.value, n = vms.value;
        if (k === 'obj') return a === 'web' ? [true, 'served over HTTPS, scales'] : [false, a === 'db' ? 'no low-latency block writes' : 'not a mountable folder'];
        if (k === 'blk') return a === 'db' && n === 1 ? [true, 'fast random reads/writes'] : a === 'db' ? [false, 'one disk per VM — copies diverge'] : a === 'shared' ? [false, n > 1 ? 'attaches to one VM only' : 'works, but not shareable later'] : [false, 'needs a VM + web server'];
        return a === 'shared' ? [true, 'one share, ' + n + ' VM' + (n > 1 ? 's' : '') + ' mount it'] : a === 'db' ? [false, 'network FS: slower for DBs'] : [false, 'needs a VM to serve it'];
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
          K.T(x + 16, 98, '$' + T[k].p.toFixed(3) + ' / GB-month' + (k === 'blk' ? ' × ' + vms.value + ' disk' + (vms.value > 1 ? 's' : '') : ''), { fs: 14, mono: 1 });
          var bh = 90 * cost(k) / maxC;
          K.R(x + 16, 210 - bh, 60, Math.max(2, bh), { f: col, s: 'none', rx: 4 });
          K.T(x + 90, 206, '$' + Math.round(cost(k)).toLocaleString() + '/mo', { fs: 16, w: 800 });
          K.T(x + 16, 236, (f[0] ? '✓ ' : '✗ ') + (f[0] ? 'fits' : 'poor fit'), { fs: 15, w: 800, c: f[0] ? c('green') : c('red') });
          K.T(x + 16, 260, f[1], { fs: 14, c: MUTED });
          K.T(x + 16, 282, 'latency ' + T[k].lat, { fs: 14, c: MUTED });
          if (best === k) K.T(x + w - 12, 48, 'best fit', { a: 'end', fs: 14, w: 800, c: c('green') });
        });
        K.T(30, 316, 'Prices are round, illustrative list prices; block is billed per provisioned disk.', { fs: 14, c: MUTED });
        var f = fit(pick.value);
        oC.set('$' + Math.round(cost(pick.value)).toLocaleString(), pick.value === best ? 'good' : '');
        oF.set(f[0] ? 'yes' : 'no', f[0] ? 'good' : 'bad');
        oB.set(best ? T[best].n.split(' ')[0] : '–', 'good'); oLt.set(sm(T[pick.value].lat));
        L.say(!f[0] ? '<b>' + T[pick.value].n + '</b> is a poor fit here: ' + f[1] + '. ' + (best ? 'Try <b>' + T[best].n.split(' ')[0] + '</b>.' : '')
          : pick.value === 'obj' ? 'Object storage: cheapest per GB and served straight over HTTPS — ideal for images, backups and logs.'
            : pick.value === 'blk' ? 'Block storage is a fast disk for one VM — what a database wants. Snapshot it for backups.'
              : 'File storage gives one shared folder that ' + vms.value + ' VM(s) mount at once — you pay more per GB for that sharing.');
      });
    }
  };

  /* ======================= VPC: follow a packet through routes and security groups ======================= */
  LABS['vpc-networking'] = {
    title: 'Will this packet get through the VPC?',
    goal: 'Choose a flow, then change routes and security-group rules. The packet is checked hop by hop: route table → gateway → security group.',
    h: 340,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var flow = L.select({ label: 'Traffic flow', options: [['lb', 'Internet → LB :443'], ['ssh', 'Internet → app :22'], ['out', 'App → internet (updates)'], ['app', 'Internet → app :443']], value: 'lb' });
      var igw = L.check({ label: 'Public route 0.0.0.0/0 → IGW', value: true });
      var nat = L.check({ label: 'Private route 0.0.0.0/0 → NAT', value: true });
      var s443 = L.check({ label: 'LB SG: allow 443 from 0.0.0.0/0', value: true });
      var s22 = L.check({ label: 'App SG: allow 22 from 0.0.0.0/0', value: false });
      var oV = L.out('Verdict'), oH = L.out('Stopped at'), oE = L.out('Open to internet');
      var N = { net: [400, 30], igw: [400, 92], lb: [210, 170], nat: [590, 170], app: [400, 282] };
      L.on(function () {
        g.innerHTML = '';
        K.R(60, 126, 680, 98, { f: c('blue'), fo: 0.06, s: c('blue'), rx: 10 });
        K.T(72, 214, 'public subnet 10.0.1.0/24', { fs: 14, w: 700, c: c('blue') });
        K.R(60, 238, 680, 82, { f: c('purple'), fo: 0.06, s: c('purple'), rx: 10 });
        K.T(72, 312, 'private subnet 10.0.2.0/24', { fs: 14, w: 700, c: c('purple') });
        K.T(740, 116, 'VPC 10.0.0.0/16', { a: 'end', fs: 14, c: MUTED });
        /* evaluate the chosen flow: list of [nodeA, nodeB, ok, reason] */
        var f = flow.value, hops;
        if (f === 'lb') hops = [['net', 'igw', igw.value, 'no route to the IGW'], ['igw', 'lb', s443.value, 'LB security group drops 443']];
        else if (f === 'ssh') hops = [['net', 'igw', igw.value, 'no route to the IGW'], ['igw', 'app', false, 'private subnet: no public IP or route'], ['app', 'app', s22.value, 'SG drops port 22']];
        else if (f === 'app') hops = [['net', 'igw', igw.value, 'no route to the IGW'], ['igw', 'app', false, 'private subnet: not reachable from internet']];
        else hops = [['app', 'nat', nat.value, 'private route table has no 0.0.0.0/0'], ['nat', 'igw', igw.value, 'NAT has no route to the IGW'], ['igw', 'net', true, '']];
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
        box('net', 'Internet', '', c('ink'));
        box('igw', 'Internet GW', igw.value ? 'route ✓' : 'no route', c('teal'));
        box('lb', 'Load balancer', s443.value ? 'SG: 443 open' : 'SG: closed', c('blue'));
        box('nat', 'NAT gateway', nat.value ? 'route ✓' : 'unused', c('amber'));
        box('app', 'App server', s22.value ? 'SG: 22 OPEN' : 'SG: no 22', c('purple'));
        var exposed = (igw.value && s443.value ? 1 : 0) + (s22.value ? 1 : 0);
        oV.set(stop === -1 ? 'delivered' : 'dropped', stop === -1 ? (f === 'ssh' ? 'bad' : 'good') : (f === 'ssh' || f === 'app' ? 'good' : 'bad'));
        oH.set(stop === -1 ? '—' : sm(hops[stop][3]));
        oE.set(s22.value ? 'LB + SSH' : exposed ? 'LB :443' : 'none', s22.value ? 'warn' : 'good');
        L.say(f === 'lb' ? (stop === -1 ? 'Users reach the load balancer: the public route leads to the IGW and the SG allows 443.' : 'Your website is down: ' + hops[stop][3] + '.')
          : f === 'out' ? (stop === -1 ? 'The private app reaches out through the <b>NAT gateway</b> for updates — nothing outside can start a connection back in.' : 'The app cannot download updates: ' + hops[stop][3] + '.')
            : f === 'ssh' ? (s22.value ? 'Even with port 22 “open”, the app sits in a <b>private subnet</b> — but an open SSH rule is a risk waiting for a misroute. Close it; use a bastion or session manager.' : 'SSH from the internet is dropped twice: private subnet <b>and</b> no SG rule. Defence in depth.')
              : 'The app is private: only the load balancer can talk to it. That is the point of the two subnets.');
      });
    }
  };
})();
