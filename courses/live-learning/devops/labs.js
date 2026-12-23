/* DevOps track — hands-on live labs. Engine: LL.renderLab in assets/js/player.js.
 * Small simulations (seeded where random) that recompute from the controls every time. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  /* reduced motion: the engine draws one still frame and waits for play; run a few simulated seconds up front
     so labs whose picture comes from their loop still open on a meaningful state */
  function primeLoop(L, fn, n) {
    L.loop(fn);
    if (L.reduce) setTimeout(function () { for (var i = 0; i < (n || 120); i++) fn(1 / 30); L.update(); }, 0);
  }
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

  /* ======================= CI/CD pipeline ======================= */
  LABS['ci-cd'] = {
    title: 'Speed up a CI/CD pipeline without losing safety',
    goal: 'Push commits and watch the pipeline. Reorder for fail-fast, run tests in parallel and cache dependencies.',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var STG = [
        ['Install deps', 4, 0.00, amber], ['Lint', 1, 0.10, purple], ['Unit tests', 5, 0.15, blue],
        ['Build image', 3, 0.03, teal], ['Integration', 9, 0.15, blue], ['Deploy staging', 2, 0.02, green], ['E2E tests', 10, 0.08, blue]
      ];
      var ff = L.check({ label: 'Fail fast: cheap checks first', value: false });
      var par = L.check({ label: 'Run lint + unit + integration in parallel', value: false });
      var cache = L.check({ label: 'Cache dependencies', value: false });
      var seed = 11, lastFail = null;
      L.button('Push a commit', function () { seed++; L.update(); }, { primary: true });
      var oT = L.out('This run'), oRes = L.out('Result'), oE = L.out('Avg time to feedback'), oD = L.out('Pushes / 8 h day');
      function plan() {
        var s = STG.map(function (x) { return x.slice(); });
        if (cache.value) s[0][1] = 0.5;
        var order = ff.value ? [0, 1, 2, 3, 4, 5, 6] : [0, 3, 5, 4, 2, 1, 6];   /* slow/expensive first vs cheap first */
        var seq = order.map(function (i) { return s[i]; });
        /* lanes: each item {stage, start, end, lane} */
        var out = [], t = 0;
        if (par.value) {
          var grp = seq.filter(function (x) { return /Lint|Unit|Integration/.test(x[0]); });
          var rest = seq.filter(function (x) { return grp.indexOf(x) === -1; });
          rest.forEach(function (x, k) {
            if (k === 1) { var mx = 0; grp.forEach(function (gx, j) { out.push({ s: gx, a: t, b: t + gx[1], lane: j }); mx = Math.max(mx, gx[1]); }); t += mx; }
            out.push({ s: x, a: t, b: t + x[1], lane: 0 }); t += x[1];
          });
        } else seq.forEach(function (x) { out.push({ s: x, a: t, b: t + x[1], lane: 0 }); t += x[1]; });
        return out;
      }
      function expected(steps) {
        /* exact expectation over independent stage failures: feedback when the first failing stage ends */
        var ends = steps.slice().sort(function (a, b) { return a.b - b.b; }), pOk = 1, e = 0, total = Math.max.apply(null, steps.map(function (x) { return x.b; }));
        ends.forEach(function (st) { e += pOk * st.s[2] * st.b; pOk *= 1 - st.s[2]; });
        return e + pOk * total;
      }
      L.on(function () {
        g.innerHTML = '';
        var steps = plan(), rnd = L.rand(seed), failAt = null;
        steps.slice().sort(function (a, b) { return a.b - b.b; }).forEach(function (st) { if (failAt === null && rnd() < st.s[2]) failAt = st; });
        var total = Math.max.apply(null, steps.map(function (x) { return x.b; })), end = failAt ? failAt.b : total;
        var x0 = 170, W = 590, sc = W / 36;
        for (var m = 0; m <= 35; m += 5) { K.Ln(x0 + m * sc, 34, x0 + m * sc, 270, { s: 'var(--line)', sw: 1 }); K.T(x0 + m * sc, 290, m + ' min', { a: 'middle', fs: 14, c: MUTED }); }
        steps.forEach(function (st, i) {
          var y = 40 + i * 32, ran = st.a < end, failed = st === failAt;
          K.T(x0 - 12, y + 18, st.s[0], { a: 'end', fs: 14, w: 700, c: ran ? 'var(--text)' : MUTED });
          K.R(x0 + st.a * sc, y + 3, Math.max(4, (st.b - st.a) * sc), 22, { f: failed ? red : ran ? st.s[3] : 'var(--line)', fo: ran ? 0.85 : 0.5, s: 'none', rx: 5 });
          if (failed) K.T(x0 + st.b * sc + 8, y + 19, '✗ failed', { fs: 14, w: 800, c: red });
        });
        K.Ln(x0 + end * sc, 30, x0 + end * sc, 274, { s: failAt ? red : green, sw: 2.5, d: '6 4' });
        var eT = expected(steps);
        oT.set(end.toFixed(1) + ' min'); oRes.set(failAt ? 'failed' : 'deployed', failAt ? 'bad' : 'good');
        oE.set(eT.toFixed(1) + ' min', eT < 12 ? 'good' : eT < 20 ? 'warn' : 'bad'); oD.set(Math.floor(480 / total));
        lastFail = failAt;
        L.say(failAt ? '<b>' + failAt.s[0] + '</b> failed after ' + end.toFixed(1) + ' min. ' + (ff.value ? 'Cheap checks ran first, so failures surface early.' : 'Expensive stages ran before cheap ones — turn on <b>fail fast</b>.')
          : 'All green in ' + total.toFixed(1) + ' min. Average time to feedback is <b>' + eT.toFixed(1) + ' min</b> — ' + (par.value && cache.value && ff.value ? 'fast feedback keeps developers in flow.' : 'try parallel tests and dependency caching.'));
        void lastFail;
      });
    }
  };

  /* ======================= Docker layer cache ======================= */
  LABS['docker'] = {
    title: 'Rebuild an image and see which layers come from cache',
    goal: 'Choose what you changed and how the Dockerfile is ordered. A changed layer rebuilds itself and everything above it.',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var order = L.select({ label: 'Dockerfile order', options: [['good', 'Copy deps first'], ['bad', 'Copy everything first']], value: 'bad' });
      var change = L.select({ label: 'What changed since the last build', options: [['code', 'App code'], ['deps', 'package.json'], ['base', 'Base image'], ['none', 'Nothing']], value: 'code' });
      var oT = L.out('Build time'), oC = L.out('Layers from cache'), oS = L.out('Saved vs no cache');
      L.on(function () {
        g.innerHTML = '';
        var good = order.value === 'good';
        var lines = good
          ? [['FROM node:20-slim', 'base', 25], ['WORKDIR /app', '', 0.1], ['COPY package*.json ./', 'deps', 0.5], ['RUN npm ci', 'deps*', 70], ['COPY . .', 'code', 1], ['RUN npm run build', 'code*', 18], ['CMD ["node","dist/server.js"]', '', 0.1]]
          : [['FROM node:20-slim', 'base', 25], ['WORKDIR /app', '', 0.1], ['COPY . .', 'code deps', 1], ['RUN npm ci', 'code* deps*', 70], ['RUN npm run build', 'code*', 18], ['CMD ["node","dist/server.js"]', '', 0.1]];
        var ch = change.value, first = -1;
        lines.forEach(function (l, i) { if (first === -1 && ch !== 'none' && l[1].split(' ').some(function (t) { return t.replace('*', '') === ch && t.indexOf('*') === -1; })) first = i; });
        if (ch === 'base') first = 0;
        var t = 0, cached = 0, full = 0;
        K.T(30, 32, 'Image layers (built bottom → top)', { fs: 15, w: 800 });
        lines.forEach(function (l, i) {
          var y = 268 - i * 36, re = first !== -1 && i >= first;
          full += l[2]; if (re) t += l[2]; else cached++;
          K.R(30, y, 480, 30, { f: re ? red : green, fo: re ? 0.16 : 0.12, s: re ? red : green, rx: 6 });
          K.T(44, y + 20, l[0], { fs: 14, mono: 1, w: 700 });
          K.T(500, y + 20, re ? 'rebuild ' + (l[2] >= 1 ? Math.round(l[2]) + ' s' : '<1 s') : 'CACHED', { a: 'end', fs: 14, w: 800, c: re ? red : green });
        });
        /* bar: this build vs no cache */
        K.T(560, 60, 'This build', { fs: 14, w: 700 }); K.R(560, 70, 200, 22, { f: 'var(--surface-2)', s: 'none', rx: 6 }); K.R(560, 70, 200 * t / full, 22, { f: red, s: 'none', rx: 6 });
        K.T(560, 118, 'Without cache', { fs: 14, w: 700 }); K.R(560, 128, 200, 22, { f: purple, fo: 0.8, s: 'none', rx: 6 });
        K.T(560, 182, Math.round(t) + ' s vs ' + Math.round(full) + ' s', { fs: 18, w: 800 });
        oT.set(Math.round(t) + ' s', t < 25 ? 'good' : t < 60 ? 'warn' : 'bad'); oC.set(cached + ' / ' + lines.length); oS.set(Math.round((1 - t / full) * 100) + '%');
        L.say(ch === 'none' ? 'Nothing changed: every layer is reused and the build is instant.'
          : ch === 'code' && !good ? '<code>COPY . .</code> comes before <code>npm ci</code>, so a one-line code change <b>reinstalls every dependency</b> (70 s). Copy <code>package.json</code> first.'
            : ch === 'code' ? 'Code changed, but dependencies were installed in an <b>earlier, unchanged layer</b> — only the last steps rebuild.'
              : ch === 'deps' ? 'New dependencies genuinely need <code>npm ci</code> again; everything above it rebuilds too.'
                : 'A new base image invalidates <b>every</b> layer built on top of it.');
      });
    }
  };

  /* ======================= Kubernetes reconciliation ======================= */
  LABS['kubernetes'] = {
    title: 'Declare replicas, then break things — the control loop heals them',
    goal: 'Set the desired replicas. Kill a pod or a whole node and watch Kubernetes reconcile.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var want = L.slider({ label: 'Desired replicas (spec)', min: 1, max: 9, value: 4 });
      var oW = L.out('Desired'), oR = L.out('Running'), oP = L.out('Pending'), oE = L.out('Events');
      var nodes = [{ up: true }, { up: true }, { up: true }], pods = [], uid = 0, events = 0, clock = 0, last = '';
      L.button('Kill a pod', function () { var r = pods.filter(function (p) { return p.st !== 'gone'; }); if (r.length) { r[Math.floor(Math.random() * r.length)].st = 'gone'; last = 'A pod crashed.'; } });
      L.button('Kill a node', function () { var u = nodes.map(function (n, i) { return i; }).filter(function (i) { return nodes[i].up; }); if (u.length > 1) { var k = u[u.length - 1]; nodes[k].up = false; pods.forEach(function (p) { if (p.n === k) p.st = 'gone'; }); last = 'Node ' + (k + 1) + ' went down.'; } });
      L.button('Repair nodes', function () { nodes.forEach(function (n) { n.up = true; }); last = 'Nodes back.'; });
      function step() {
        pods = pods.filter(function (p) { return p.st !== 'gone' || clock - (p.goneAt || (p.goneAt = clock)) < 0.6; });
        var live = pods.filter(function (p) { return p.st !== 'gone'; });
        if (live.length < want.value) {
          /* schedule on the healthy node with the fewest pods */
          var best = -1, cnt = 99;
          nodes.forEach(function (n, i) { if (!n.up) return; var c = live.filter(function (p) { return p.n === i; }).length; if (c < cnt) { cnt = c; best = i; } });
          if (best >= 0) { pods.push({ id: ++uid, n: best, st: 'pending', t: clock }); events++; }
        } else if (live.length > want.value) { live[live.length - 1].st = 'gone'; events++; }
        pods.forEach(function (p) { if (p.st === 'pending' && clock - p.t > 1.2) p.st = 'running'; });
      }
      var acc = 0;
      L.loop(function (dt) { clock += dt; acc += dt; if (acc > 0.35) { acc = 0; step(); } draw(); });
      function draw() {
        g.innerHTML = '';
        K.R(30, 30, 200, 120, { f: purple, fo: 0.1, s: purple });
        K.T(130, 58, 'Control plane', { a: 'middle', fs: 15, w: 800 });
        K.T(130, 86, 'spec: replicas = ' + want.value, { a: 'middle', fs: 14, mono: 1, c: purple });
        var live = pods.filter(function (p) { return p.st !== 'gone'; }), run = live.filter(function (p) { return p.st === 'running'; }).length;
        K.T(130, 112, 'status: ' + run + ' running', { a: 'middle', fs: 14, mono: 1, c: run === want.value ? green : amber });
        K.T(130, 136, run === want.value ? '✓ in sync' : '⟳ reconciling…', { a: 'middle', fs: 14, w: 700, c: run === want.value ? green : amber });
        nodes.forEach(function (n, i) {
          var x = 270 + i * 172;
          K.R(x, 30, 156, 250, { f: n.up ? teal : red, fo: n.up ? 0.07 : 0.12, s: n.up ? teal : red });
          K.T(x + 78, 56, 'Node ' + (i + 1) + (n.up ? '' : ' ✗'), { a: 'middle', fs: 15, w: 800, c: n.up ? teal : red });
          K.Ln(230, 90, x, 90, { s: 'var(--line-strong)', sw: 1, d: '4 4' });
          pods.filter(function (p) { return p.n === i; }).forEach(function (p, k) {
            var px = x + 18 + (k % 2) * 64, py = 76 + Math.floor(k / 2) * 50;
            K.R(px, py, 56, 40, { f: p.st === 'running' ? blue : p.st === 'pending' ? amber : red, fo: p.st === 'gone' ? 0.4 : 0.85, s: 'none', rx: 8 });
            K.T(px + 28, py + 25, p.st === 'running' ? 'web' : p.st === 'pending' ? '…' : '✗', { a: 'middle', fs: 14, w: 800, c: '#fff' });
          });
        });
        K.T(30, 306, 'You only declare the desired state; controllers keep comparing it with reality and act on the difference.', { fs: 14, c: MUTED });
        oW.set(want.value); oR.set(run, run === want.value ? 'good' : 'warn'); oP.set(live.length - run); oE.set(events);
        L.say(last && run !== want.value ? last + ' The controller sees <b>' + run + ' ≠ ' + want.value + '</b> and schedules replacements on healthy nodes.'
          : run === want.value ? 'Actual state matches the spec: <b>' + run + '</b> replicas running. Now kill a pod or a node.'
            : 'Scaling to ' + want.value + ' replicas — new pods start as <b>Pending</b>, then <b>Running</b>.');
      }
    }
  };

  /* ======================= Blue-green deployment ======================= */
  LABS['blue-green'] = {
    title: 'Deploy v2 next to v1, flip the router, roll back in one click',
    goal: 'Set how buggy v2 is, switch traffic to green, and roll back if errors appear.',
    h: 310,
    build: function (L) {
      var K = kit(L), fx = K.G(), g = K.G(); K.p = g;
      var bug = L.slider({ label: 'v2 error rate (hidden bug)', min: 0, max: 30, value: 8, fmt: function (v) { return v + '%'; } });
      var smoke = L.check({ label: 'Run smoke tests on green first', value: true });
      var live = 'blue', errs = 0, served = 0, pk = [], rnd = L.rand(5);
      L.button('Switch to green (v2)', function () { live = 'green'; errs = 0; served = 0; L.update(); }, { primary: true });
      L.button('Roll back to blue', function () { live = 'blue'; errs = 0; served = 0; L.update(); });
      var oL = L.out('Live'), oE = L.out('Errors seen'), oR = L.out('Rollback time'), oS = L.out('Smoke test');
      L.on(function () {
        g.innerHTML = '';
        K.R(30, 120, 120, 70, { f: purple, fo: 0.14, s: purple }); K.T(90, 160, 'Users', { a: 'middle', fs: 15, w: 800 });
        K.R(230, 120, 120, 70, { f: amber, fo: 0.14, s: amber }); K.T(290, 160, 'Router', { a: 'middle', fs: 15, w: 800 });
        [['blue', 'v1', 40], ['green', 'v2', 200]].forEach(function (e) {
          var on = live === e[0], col = e[0] === 'blue' ? blue : green;
          K.R(480, e[2], 280, 76, { f: col, fo: on ? 0.22 : 0.07, s: col, sw: on ? 3 : 1.5 });
          K.T(500, e[2] + 32, e[0] + ' — ' + e[1], { fs: 16, w: 800, c: col });
          K.T(500, e[2] + 56, on ? 'LIVE · receives all traffic' : 'idle · ready', { fs: 14, c: MUTED });
          K.Ln(350, 155, 480, e[2] + 38, { s: on ? col : 'var(--line)', sw: on ? 4 : 1.5, d: on ? '' : '6 5' });
        });
        K.Ln(150, 155, 230, 155, { s: purple, sw: 3 });
        var sm = bug.value > 0 ? (bug.value >= 5 ? 'failed' : 'passed (bug missed)') : 'passed';
        if (smoke.value) K.T(500, 300, 'smoke test on green: ' + sm, { fs: 14, w: 700, c: sm === 'failed' ? red : green });
        oL.set(live === 'blue' ? 'v1 blue' : 'v2 green', live === 'blue' ? '' : 'warn'); oR.set('instant');
        oS.set(smoke.value ? sm.split(' ')[0] : 'skipped', smoke.value ? (sm === 'failed' ? 'bad' : 'good') : 'warn');
      });
      var acc = 0;
      L.loop(function (dt) {
        acc += dt;
        if (acc > 0.08) {
          acc = 0; served++;
          var err = live === 'green' && rnd() * 100 < bug.value;
          if (err) errs++;
          pk.push({ t: 0, err: err, to: live === 'blue' ? 78 : 238 });
        }
        fx.innerHTML = '';
        pk = pk.filter(function (p) { p.t += dt * 1.1; return p.t < 1; });
        pk.forEach(function (p) {
          var x, y; if (p.t < 0.45) { x = 150 + (p.t / 0.45) * 140; y = 155; } else { var u = (p.t - 0.45) / 0.55; x = 290 + u * 190; y = 155 + (p.to - 155) * u; }
          K.C(x, y, 6, { f: p.err && p.t > 0.8 ? red : live === 'blue' ? blue : green, sw: 0, p: fx });
        });
        oE.set(errs + ' / ' + served, errs ? 'bad' : 'good');
        L.say(live === 'blue' ? (smoke.value && bug.value >= 5 ? 'Smoke tests on the idle green caught the bug — <b>no user ever saw v2</b>. Fix it before switching.' : 'Blue (v1) serves everyone while green (v2) is deployed and tested with no traffic. Flip the router when ready.')
          : errs ? 'v2 is failing ' + bug.value + '% of requests for <b>all users</b>. Rolling back is just flipping the router back — blue is still running.'
            : 'Green is live and healthy. Keep blue around until you are confident, then recycle it for the next release.');
      });
    }
  };

  /* ======================= Observability: percentiles ======================= */
  LABS['observability'] = {
    title: 'Why averages lie: find the slow tail with percentiles',
    goal: 'Make a small share of requests slow. Watch the mean, p50, p95 and p99 — and whether the SLO alert fires.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var tail = L.slider({ label: 'Requests hitting a slow dependency', min: 0, max: 20, step: 0.5, value: 3, fmt: function (v) { return v + '%'; } });
      var slow = L.slider({ label: 'Slow path latency', min: 200, max: 3000, step: 100, value: 1500, fmt: function (v) { return v + ' ms'; } });
      var slo = L.slider({ label: 'SLO: p99 under', min: 200, max: 2000, step: 50, value: 500, fmt: function (v) { return v + ' ms'; } });
      var oM = L.out('Mean'), o50 = L.out('p50'), o95 = L.out('p95'), o99 = L.out('p99');
      L.on(function () {
        g.innerHTML = '';
        var rnd = L.rand(9), N = 2000, xs = [];
        for (var i = 0; i < N; i++) {
          var base = 60 + 40 * (-Math.log(1 - rnd() * 0.999)) ;            /* fast path: ~100 ms, exponential tail */
          xs.push(rnd() * 100 < tail.value ? slow.value * (0.8 + rnd() * 0.4) : base);
        }
        xs.sort(function (a, b) { return a - b; });
        var q = function (p) { return xs[Math.min(N - 1, Math.floor(p * N))]; };
        var mean = xs.reduce(function (s, v) { return s + v; }, 0) / N, p50 = q(0.5), p95 = q(0.95), p99 = q(0.99);
        var MAXV = 3600, x0 = 50, x1 = 770, y0 = 240, X = function (v) { return x0 + Math.log10(Math.max(v, 30) / 30) / Math.log10(MAXV / 30) * (x1 - x0); };
        var bins = 60, h = []; for (var b = 0; b < bins; b++) h.push(0);
        xs.forEach(function (v) { var k = Math.min(bins - 1, Math.floor((X(v) - x0) / (x1 - x0) * bins)); h[k]++; });
        var mh = Math.max.apply(null, h), bw = (x1 - x0) / bins;
        h.forEach(function (c, k) { if (c) K.R(x0 + k * bw + 1, y0 - Math.max(2, Math.sqrt(c / mh) * 180), bw - 2, Math.max(2, Math.sqrt(c / mh) * 180), { f: blue, fo: 0.7, s: 'none', rx: 2 }); });
        K.Ln(x0, y0, x1, y0, { s: MUTED, sw: 1.5 });
        [30, 100, 300, 1000, 3000].forEach(function (v) { K.T(X(v), y0 + 20, v + ' ms', { a: 'middle', fs: 14, c: MUTED }); });
        K.Ln(X(slo.value), 30, X(slo.value), y0, { s: amber, sw: 2, d: '6 4' }); K.T(X(slo.value) + 6, 40, 'SLO', { fs: 14, w: 800, c: amber });
        [['mean', mean, purple, 60], ['p50', p50, green, 84], ['p95', p95, teal, 108], ['p99', p99, red, 132]].forEach(function (m) {
          K.Ln(X(m[1]), m[3] - 6, X(m[1]), y0, { s: m[2], sw: 2.5 });
          K.T(X(m[1]) + 5, m[3], m[0], { fs: 14, w: 800, c: m[2] });
        });
        var fire = p99 > slo.value;
        K.R(50, 270, 720, 40, { f: fire ? red : green, fo: 0.13, s: fire ? red : green });
        K.T(410, 296, fire ? '🔔 ALERT: p99 ' + Math.round(p99) + ' ms breaks the ' + slo.value + ' ms SLO' : '✓ p99 within SLO — no page', { a: 'middle', fs: 15, w: 800, c: fire ? red : green });
        oM.set(Math.round(mean) + ' ms'); o50.set(Math.round(p50) + ' ms', 'good'); o95.set(Math.round(p95) + ' ms'); o99.set(Math.round(p99) + ' ms', fire ? 'bad' : 'good');
        L.say(tail.value >= 1 && fire && mean < slo.value ? 'The <b>mean (' + Math.round(mean) + ' ms)</b> looks fine, yet 1 in 100 users waits ' + Math.round(p99) + ' ms. Alert on <b>percentiles</b>, then use traces to find the slow dependency.'
          : tail.value === 0 ? 'No slow path: all percentiles stay close together.'
            : 'Only ' + tail.value + '% of requests are slow — they show up in p95/p99 long before they move the median.');
      });
    }
  };

  /* ======================= Kubernetes HPA ======================= */
  LABS['k8s-autoscaling'] = {
    title: 'Drive traffic and watch the Horizontal Pod Autoscaler respond',
    goal: 'Change the load or fire a spike. The HPA sets replicas = ceil(current × actual CPU ÷ target CPU).',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var load = L.slider({ label: 'Base load', min: 50, max: 1500, step: 50, value: 400, fmt: function (v) { return v + ' req/s'; } });
      var tgt = L.slider({ label: 'Target CPU', min: 30, max: 90, step: 5, value: 60, fmt: function (v) { return v + '%'; } });
      var mx = L.slider({ label: 'maxReplicas', min: 2, max: 20, value: 12 });
      var oR = L.out('Replicas'), oC = L.out('CPU per pod'), oD = L.out('Desired'), oDr = L.out('Dropped');
      var spike = 0, reps = 4, hist = [], t = 0, acc = 0, dropped = 0;
      L.button('Traffic spike ×3', function () { spike = 20; }, { primary: true });
      /* one pod = 100 req/s at 100% CPU; a new pod takes ~3 ticks to start serving */
      var starting = [];
      primeLoop(L, function (dt) {
        t += dt; acc += dt;
        if (acc < 0.5) return; acc = 0;
        var cur = load.value * (spike > 0 ? 3 : 1); if (spike > 0) spike--;
        starting = starting.map(function (s) { return s - 1; });
        var ready = reps - starting.filter(function (s) { return s > 0; }).length;
        starting = starting.filter(function (s) { return s > 0; });
        var cpu = cur / (Math.max(1, ready) * 100);
        dropped = Math.max(0, cur - ready * 100);
        var desired = Math.min(mx.value, Math.max(1, Math.ceil(ready * cpu * 100 / tgt.value)));
        if (Math.abs(desired - reps) / reps > 0.1) {
          if (desired > reps) { for (var k = reps; k < desired; k++) starting.push(3); reps = desired; }
          else reps = Math.max(desired, reps - 1);           /* scale down slowly (stabilisation) */
        }
        hist.push({ load: cur, reps: reps, cpu: Math.min(cpu, 2) }); if (hist.length > 60) hist.shift();
        draw(cpu, desired);
      });
      function draw(cpu, desired) {
        g.innerHTML = '';
        var x0 = 60, x1 = 770, y0 = 270, y1 = 30, n = 60;
        var X = function (i) { return x0 + i / (n - 1) * (x1 - x0); };
        K.Ln(x0, y0, x1, y0, { s: MUTED, sw: 1 });
        K.Ln(x0, y0 - tgt.value / 200 * (y0 - y1), x1, y0 - tgt.value / 200 * (y0 - y1), { s: amber, sw: 1.5, d: '6 4' });
        K.T(x1, y0 - tgt.value / 200 * (y0 - y1) - 6, 'target CPU', { a: 'end', fs: 14, c: amber, w: 700 });
        var dl = '', dc = '';
        hist.forEach(function (h, i) {
          dl += (dl ? ' L ' : 'M ') + X(i).toFixed(1) + ' ' + (y0 - h.reps / 20 * (y0 - y1)).toFixed(1);
          dc += (dc ? ' L ' : 'M ') + X(i).toFixed(1) + ' ' + (y0 - h.cpu / 2 * (y0 - y1)).toFixed(1);
        });
        if (hist.length > 1) { K.P(dc, { s: red, sw: 2.5 }); K.P(dl, { s: blue, sw: 3.5 }); }
        K.T(x0, 22, 'replicas', { fs: 14, w: 800, c: blue }); K.T(x0 + 90, 22, 'CPU per pod (0–200%)', { fs: 14, w: 800, c: red });
        K.T(x1, y0 + 22, 'last 30 s →', { a: 'end', fs: 14, c: MUTED });
        [0, 5, 10, 15, 20].forEach(function (r) { K.T(x0 - 8, y0 - r / 20 * (y0 - y1) + 5, r, { a: 'end', fs: 14, c: MUTED }); });
        oR.set(reps); oC.set(Math.round(cpu * 100) + '%', cpu > 1 ? 'bad' : cpu > tgt.value / 100 * 1.2 ? 'warn' : 'good'); oD.set(desired);
        oDr.set(Math.round(dropped) + ' /s', dropped > 0 ? 'bad' : 'good');
        L.say(dropped > 0 && reps >= mx.value ? 'Capped at <b>maxReplicas = ' + mx.value + '</b> — the HPA cannot add more and requests are dropped.'
          : dropped > 0 ? 'Load jumped faster than new pods can start: <b>' + Math.round(dropped) + ' req/s dropped</b> while they boot. A lower CPU target leaves more headroom.'
            : 'Desired = ceil(' + reps + ' × ' + Math.round(cpu * 100) + '% ÷ ' + tgt.value + '%) = <b>' + desired + '</b>. Scale-up is fast; scale-down is slow on purpose, to avoid flapping.');
      }
    }
  };

  /* ======================= Infrastructure as code: plan = desired − state ======================= */
  LABS['infrastructure-as-code'] = {
    title: 'Edit the code, read the plan, apply it',
    goal: 'Change the desired infrastructure. Terraform diffs it against the state file: + create, ~ update, − destroy. Apply makes it real; drift is what changes behind its back.',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var cnt = L.slider({ label: 'aws_instance.web  count', min: 0, max: 5, step: 1, value: 3 });
      var typ = L.select({ label: 'instance_type', options: [['t3.small', 't3.small'], ['t3.medium', 't3.medium']], value: 't3.small' });
      var bkt = L.check({ label: 'aws_s3_bucket.assets', value: true });
      var state = { web: ['t3.small', 't3.small'], bucket: true, applies: 0 };
      L.button('terraform apply', function () {
        state.web = []; for (var i = 0; i < cnt.value; i++) state.web.push(typ.value);
        state.bucket = bkt.value; state.applies++; L.update();
      }, { primary: true });
      L.button('Someone deletes web[1] by hand', function () { if (state.web.length > 1) state.web[1] = null; L.update(); });
      var oP = L.out('Plan'), oC = L.out('Cost / month'), oS = L.out('Status');
      var PRICE = { 't3.small': 15, 't3.medium': 30 };   /* illustrative on-demand $/month */
      L.on(function () {
        g.innerHTML = '';
        var rows = [], add = 0, chg = 0, del = 0, n = Math.max(cnt.value, state.web.length);
        for (var i = 0; i < n; i++) {
          var want = i < cnt.value ? typ.value : null, have = state.web[i] || null;
          if (want && !have) { rows.push(['+', 'aws_instance.web[' + i + ']', i < state.web.length ? 'recreate (drift)' : 'create ' + want, 'green']); add++; }
          else if (!want && have) { rows.push(['−', 'aws_instance.web[' + i + ']', 'destroy', 'red']); del++; }
          else if (want && have && want !== have) { rows.push(['~', 'aws_instance.web[' + i + ']', have + ' → ' + want, 'amber']); chg++; }
        }
        if (bkt.value && !state.bucket) { rows.push(['+', 'aws_s3_bucket.assets', 'create', 'green']); add++; }
        if (!bkt.value && state.bucket) { rows.push(['−', 'aws_s3_bucket.assets', 'destroy + its files!', 'red']); del++; }
        /* left: code, right: plan */
        K.R(20, 16, 330, 296, { f: 'var(--surface)', s: 'var(--line-strong)', rx: 10 });
        K.T(36, 44, 'main.tf  (desired)', { fs: 14, w: 800, c: MUTED });
        var code = ['resource "aws_instance" "web" {', '  count = ' + cnt.value, '  instance_type = "' + typ.value + '"', '}', '', bkt.value ? 'resource "aws_s3_bucket" "assets"{' : '# bucket removed', bkt.value ? '  bucket = "demo-assets"' : '', bkt.value ? '}' : ''];
        code.forEach(function (l, i) { K.T(34, 74 + i * 24, l, { fs: 14, mono: 1, c: l.charAt(0) === '#' ? MUTED : 'var(--text)' }).style.whiteSpace = 'pre'; });
        K.T(36, 300, 'state: ' + state.web.filter(Boolean).length + ' web' + (state.bucket ? ' + bucket' : '') + ' · applies: ' + state.applies, { fs: 14, c: MUTED });
        K.R(364, 16, 416, 296, { f: 'var(--surface)', s: 'var(--line-strong)', rx: 10 });
        K.T(380, 44, '$ terraform plan', { fs: 15, w: 800, mono: 1 });
        if (!rows.length) K.T(380, 84, 'No changes. Infrastructure matches the code.', { fs: 15, w: 700, c: c('green') });
        rows.slice(0, 7).forEach(function (r, i) {
          var y = 80 + i * 28;
          K.T(380, y, r[0], { fs: 18, w: 800, mono: 1, c: c(r[3]) });
          K.T(402, y, r[1], { fs: 14, mono: 1, w: 700 });
          K.T(612, y, r[2], { fs: 14, c: c(r[3]) });
        });
        if (rows.length > 7) K.T(380, 80 + 7 * 28, '… ' + (rows.length - 7) + ' more', { fs: 14, c: MUTED });
        K.T(380, 296, 'Plan: ' + add + ' to add, ' + chg + ' to change, ' + del + ' to destroy.', { fs: 15, w: 800, mono: 1 });
        var cost = cnt.value * PRICE[typ.value] + (bkt.value ? 1 : 0);
        var drift = state.web.some(function (w, i) { return w === null && i < state.web.length; });
        oP.set(sm('+' + add + ' ~' + chg + ' −' + del), rows.length ? (del ? 'bad' : 'warn') : 'good');
        oC.set('$' + cost, ''); oS.set(drift ? 'drift' : rows.length ? 'pending' : 'in sync', drift ? 'bad' : rows.length ? 'warn' : 'good');
        L.say(drift ? 'Someone changed the cloud by hand — the next <b>plan</b> spots the missing server and apply puts it back. Code stays the source of truth.'
          : del && !bkt.value && state.bucket ? 'Careful: removing the bucket from code <b>destroys it</b> on apply. Always read the plan before you apply.'
            : rows.length ? 'Nothing has changed yet: <b>plan</b> only previews. Press apply to make it real and update the state file.'
              : 'Code, state and cloud agree. Change a line and the plan shows exactly what would happen.');
      });
    }
  };

  /* ======================= GitOps: the agent pulls Git into the cluster ======================= */
  LABS['gitops'] = {
    title: 'Git is the truth — watch the cluster follow it',
    goal: 'Merge PRs, revert, or change the cluster by hand. Then let time pass: the agent polls Git and syncs whatever differs.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var poll = L.slider({ label: 'Agent polling interval', min: 1, max: 10, step: 1, value: 3, fmt: function (v) { return v + ' min'; } });
      var auto = L.check({ label: 'Auto-sync', value: true });
      var heal = L.check({ label: 'Self-heal (undo manual changes)', value: true });
      var S = { git: { rep: 3, img: '1.4' }, live: { rep: 3, img: '1.4' }, hist: [['a1f', 'initial: 3 × web:1.4']], t: 0, next: 3, log: 'Synced at t=0.' };
      var commit = function (msg, f) { f(S.git); S.hist.push([(Math.floor(L.rand(S.hist.length + 5)() * 4095)).toString(16), msg]); S.log = 'Commit pushed: ' + msg + '. Cluster not changed yet.'; L.update(); };
      L.button('Merge PR: replicas 3→5', function () { commit('replicas ' + S.git.rep + '→5', function (gt) { gt.rep = 5; }); });
      L.button('Merge PR: image 1.5', function () { commit('image → 1.5', function (gt) { gt.img = '1.5'; }); });
      L.button('git revert last', function () { if (S.hist.length < 2) return; var h = S.hist.pop(); if (/image/.test(h[1])) S.git.img = '1.4'; else S.git.rep = 3; S.hist.push(['rv' + S.hist.length, 'revert “' + h[1] + '”']); S.log = 'Revert committed in Git.'; L.update(); });
      L.button('kubectl scale --replicas=1', function () { S.live.rep = 1; S.log = 'Someone scaled the cluster by hand (drift).'; L.update(); });
      L.button('Wait 1 minute ▶', function () {
        S.t++;
        if (S.t >= S.next) {
          S.next = S.t + poll.value;
          var diff = S.git.rep !== S.live.rep || S.git.img !== S.live.img;
          if (diff && auto.value) {
            var wasManual = S.live.rep === 1 && S.git.rep !== 1;
            if (wasManual && !heal.value) S.log = 't=' + S.t + ': poll found manual drift, self-heal off → left OutOfSync.';
            else { S.live = { rep: S.git.rep, img: S.git.img }; S.log = 't=' + S.t + ': poll → applied Git to cluster.'; }
          } else S.log = 't=' + S.t + ': poll → ' + (diff ? 'OutOfSync (auto-sync off; press Sync in the UI)' : 'nothing to do.');
        } else S.log = 't=' + S.t + ': next poll in ' + (S.next - S.t) + ' min.';
        L.update();
      }, { primary: true });
      var oS = L.out('Sync status'), oT = L.out('Clock'), oN = L.out('Next poll'), oD = L.out('Differences');
      L.on(function () {
        g.innerHTML = '';
        var dR = S.git.rep !== S.live.rep, dI = S.git.img !== S.live.img;
        /* Git column */
        K.R(20, 16, 250, 250, { f: c('purple'), fo: 0.06, s: c('purple'), rx: 10 });
        K.T(36, 44, 'Git repo (desired)', { fs: 15, w: 800, c: c('purple') });
        S.hist.slice(-6).forEach(function (h, i) { K.C(44, 70 + i * 30, 6, { f: c('purple'), sw: 0 }); K.T(58, 75 + i * 30, h[1], { fs: 14 }); if (i) K.Ln(44, 46 + i * 30 + 18, 44, 64 + i * 30, { s: c('purple'), sw: 2 }); });
        /* Agent */
        K.R(300, 100, 200, 80, { f: c('amber'), fo: 0.12, s: c('amber'), rx: 10 });
        K.T(400, 132, 'Argo CD agent', { a: 'middle', fs: 15, w: 800 });
        K.T(400, 156, auto.value ? 'polls every ' + poll.value + ' min' : 'auto-sync OFF', { a: 'middle', fs: 14, c: MUTED });
        K.Ln(270, 140, 300, 140, { s: c('amber'), sw: 2.5 }); K.Ln(500, 140, 530, 140, { s: c('amber'), sw: 2.5 });
        /* Cluster */
        K.R(530, 16, 250, 250, { f: c('blue'), fo: 0.06, s: (dR || dI) ? c('red') : c('blue'), sw: (dR || dI) ? 2.5 : 1.5, rx: 10 });
        K.T(546, 44, 'Cluster (live)', { fs: 15, w: 800, c: c('blue') });
        for (var i = 0; i < 5; i++) {
          var x = 550 + (i % 3) * 76, y = 66 + Math.floor(i / 3) * 70, on = i < S.live.rep;
          K.R(x, y, 64, 54, { f: on ? c('teal') : 'var(--surface-2)', fo: on ? 0.25 : 1, s: on ? c('teal') : 'var(--line)', rx: 8 });
          K.T(x + 32, y + 24, on ? 'pod' : '', { a: 'middle', fs: 14, w: 700 });
          K.T(x + 32, y + 44, on ? S.live.img : '', { a: 'middle', fs: 14, mono: 1 });
        }
        K.T(546, 228, 'replicas ' + S.live.rep + (dR ? '  (Git: ' + S.git.rep + ')' : ''), { fs: 14, w: 700, c: dR ? c('red') : 'var(--text)' });
        K.T(546, 252, 'image web:' + S.live.img + (dI ? '  (Git: ' + S.git.img + ')' : ''), { fs: 14, w: 700, c: dI ? c('red') : 'var(--text)' });
        K.T(20, 298, S.log, { fs: 15, w: 700 });
        var out = dR || dI;
        oS.set(out ? 'OutOfSync' : 'Synced', out ? 'warn' : 'good');
        oT.set('t = ' + S.t + ' min'); oN.set(auto.value ? (S.next - S.t) + ' min' : 'manual');
        oD.set(String((dR ? 1 : 0) + (dI ? 1 : 0)), out ? 'warn' : 'good');
        L.say(!out ? 'Cluster matches Git. To change production you change <b>Git</b> — every change is reviewed and has a commit to revert.'
          : S.live.rep === 1 && S.git.rep !== 1 ? (heal.value && auto.value ? 'Manual drift! Wait for the next poll — <b>self-heal</b> puts Git’s value back.' : 'Manual drift stays because self-heal or auto-sync is off. The UI shows OutOfSync until someone acts.')
            : auto.value ? 'Git changed; the agent will notice within <b>' + poll.value + ' min</b> (its polling interval) and apply it. Press “Wait” to let time pass.'
              : 'Auto-sync is off: Git and cluster disagree until a human presses Sync.');
      });
    }
  };

  /* ======================= Chaos engineering: inject latency, check the SLO ======================= */
  LABS['chaos-engineering'] = {
    title: 'Inject latency into the recommendations call',
    goal: 'Add delay to the recs service for a slice of traffic. Without a timeout, checkout waits too. Add a timeout and fallback, and keep the blast radius small.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var c = function (n) { return L.color(n); };
      var lat = L.slider({ label: 'Injected latency on recs', min: 0, max: 2000, step: 50, value: 500, fmt: function (v) { return '+' + v + ' ms'; } });
      var rad = L.slider({ label: 'Blast radius (share of users)', min: 1, max: 100, step: 1, value: 5, fmt: function (v) { return v + '%'; } });
      var to = L.check({ label: 'Timeout 150 ms + fallback', value: false });
      var cb = L.check({ label: 'Circuit breaker', value: false });
      var oSu = L.out('Exp. success'), oP = L.out('Exp. p95'), oA = L.out('Experiment'), oU = L.out('Users hurt / min');
      /* model: checkout = 120 ms own work + recs call (80 ms normal). Users give up / upstream times out at 1000 ms.
         SLO: 99.9% success and p95 ≤ 300 ms. Abort rule: success < 99.5%. Traffic: 6 000 checkouts / min. */
      var BASE = 120, RECS = 80, GIVEUP = 1000, RPM = 6000;
      L.on(function () {
        g.innerHTML = '';
        var p = rad.value / 100, recsT = RECS + lat.value;
        var affT;
        if (to.value) affT = BASE + Math.min(recsT, 150);         /* timeout → serve page without recs */
        else affT = BASE + recsT;
        if (cb.value && lat.value >= 150) affT = BASE + 5;          /* breaker open: skip the call at once */
        var affFail = affT > GIVEUP ? 1 : 0;
        var succ = 1 - affFail - 0.0003;                            /* experiment group vs control; 0.03% background errors */
        var p95 = affT;
        var aborted = succ < 0.995;
        var x0 = 190, x1 = 620, X = function (ms) { return x0 + Math.min(ms, 2400) / 2400 * (x1 - x0); };
        K.T(20, 36, 'checkout request time', { fs: 15, w: 800 });
        [['normal users', BASE + RECS, c('blue')], ['in the experiment', affT, affFail ? c('red') : affT > 300 ? c('amber') : c('green')]].forEach(function (r, i) {
          var y = 70 + i * 60;
          K.T(20, y + 12, r[0], { fs: 14, c: MUTED }); K.T(20, y + 30, r[1] + ' ms', { fs: 15, w: 800, mono: 1, c: r[2] });
          K.R(x0, y, X(BASE) - x0, 26, { f: c('purple'), fo: 0.6, s: 'none', rx: 4 });
          K.R(X(BASE), y, X(r[1]) - X(BASE), 26, { f: r[2], fo: 0.8, s: 'none', rx: 4 });
        });
        K.Ln(X(300), 54, X(300), 166, { s: c('amber'), sw: 2, d: '5 4' }); K.T(X(300) + 4, 46, 'p95 SLO 300 ms', { fs: 14, c: c('amber'), w: 700 });
        K.Ln(X(GIVEUP), 50, X(GIVEUP), 166, { s: c('red'), sw: 2, d: '5 4' }); K.T(X(GIVEUP) + 4, 182, 'users give up 1 s', { fs: 14, c: c('red'), w: 700 });
        K.R(20, 200, 14, 14, { f: c('purple'), fo: 0.6, s: 'none', rx: 3 }); K.T(40, 212, 'checkout’s own work', { fs: 14 });
        K.R(220, 200, 14, 14, { f: c('blue'), fo: 0.8, s: 'none', rx: 3 }); K.T(240, 212, 'waiting on recs', { fs: 14 });
        /* blast radius grid: 100 users */
        var gx = 656, gy = 40;
        K.T(gx, 30, 'blast radius', { fs: 14, w: 700, c: MUTED });
        for (var i = 0; i < 100; i++) {
          var hit = i < rad.value;
          K.R(gx + (i % 10) * 14, gy + Math.floor(i / 10) * 14, 11, 11, { f: hit ? (affFail ? c('red') : affT > 300 ? c('amber') : c('green')) : 'var(--line)', s: 'none', rx: 2 });
        }
        K.T(20, 260, 'Hypothesis: “recs +' + lat.value + ' ms → checkout still meets the SLO.”  ' + (aborted ? 'Abort rule fired (success < 99.5%).' : (succ >= 0.999 && p95 <= 300) ? 'Hypothesis holds.' : 'SLO missed — weakness found.'), { fs: 15, w: 700, c: aborted ? c('red') : (succ >= 0.999 && p95 <= 300) ? c('green') : c('amber') });
        K.T(20, 290, 'Model: 6 000 checkouts/min, recs normally 80 ms, users abandon after 1 s. Illustrative.', { fs: 14, c: MUTED });
        var hurt = Math.round(RPM * p * affFail);
        oSu.set((succ * 100).toFixed(2) + '%', succ >= 0.999 ? 'good' : succ >= 0.995 ? 'warn' : 'bad');
        oP.set(p95 + ' ms', p95 <= 300 ? 'good' : 'bad');
        oA.set(aborted ? 'auto-aborted' : 'running', aborted ? 'bad' : 'good');
        oU.set(String(hurt), hurt ? 'bad' : 'good');
        L.say(affFail && !to.value ? 'No timeout: checkout <b>waits for recs</b> and ' + hurt + ' users/min give up. A non-critical service just broke a critical one.'
          : affT > 300 && !to.value && !cb.value ? 'Weakness found: with no timeout, checkout slows to <b>' + affT + ' ms</b> for everyone in the experiment. Only ' + rad.value + '% of users felt it — that is why the blast radius starts small.'
          : to.value && lat.value > 70 ? 'With a <b>timeout + fallback</b>, checkout shows the page without recommendations — users never notice the fault.'
            : cb.value && lat.value >= 150 ? 'The circuit breaker opened: checkout skips recs instantly instead of waiting on every request.'
              : rad.value > 20 && lat.value > 0 ? 'Big blast radius: if the hypothesis is wrong, many users feel it. Start at ~1–5% and grow.'
                : 'Small fault, small blast radius. Raise the latency to find where the system breaks.');
      });
    }
  };
})();
