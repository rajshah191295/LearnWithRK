/* Algorithms track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Everything on stage is computed live from what the learner types, taps or drags. */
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

  /* ---------- small local toolkit (inline styles beat the stage's default text CSS) ---------- */
  function T(L, p, x, y, s, o) {
    o = o || {};
    var t = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'middle', 'dominant-baseline': 'central' }, p);
    t.textContent = s;
    t.setAttribute('style', 'font-size:' + (o.size || 16) + 'px;font-weight:' + (o.w || 600) + ';fill:' + (o.c || 'var(--text)') +
      (o.mono ? ';font-family:var(--mono)' : '') + (o.op != null ? ';opacity:' + o.op : ''));
    return t;
  }
  function R(L, p, x, y, w, h, o) {
    o = o || {};
    var r = L.svg('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx == null ? 8 : o.rx }, p);
    r.setAttribute('style', 'fill:' + (o.f || 'var(--surface)') + ';stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw == null ? 1.5 : o.sw) +
      (o.fo != null ? ';fill-opacity:' + o.fo : '') + (o.op != null ? ';opacity:' + o.op : ''));
    return r;
  }
  function Ln(L, p, x1, y1, x2, y2, o) {
    o = o || {};
    var l = L.svg('line', { x1: x1, y1: y1, x2: x2, y2: y2 }, p);
    l.setAttribute('style', 'stroke:' + (o.c || 'var(--line-strong)') + ';stroke-width:' + (o.w || 2) + (o.dash ? ';stroke-dasharray:' + o.dash : '') + (o.op != null ? ';opacity:' + o.op : ''));
    return l;
  }
  function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function input(L, label, value, onGo) {
    var w = document.createElement('label'); w.className = 'lab-f';
    w.innerHTML = '<span class="lab-l"><span>' + label + '</span></span>';
    var i = document.createElement('input'); i.type = 'text'; i.className = 'lb-in'; i.value = value; i.spellcheck = false;
    i.setAttribute('aria-label', label.replace(/<[^>]+>/g, ''));
    w.appendChild(i); L.panel.appendChild(w);
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); onGo(i.value); } });
    i.addEventListener('change', function () { onGo(i.value); });
    return i;
  }
  function parseNums(s, max, lo, hi) {
    return String(s).split(/[^0-9]+/).filter(Boolean).map(Number)
      .map(function (v) { return Math.max(lo, Math.min(hi, v)); }).slice(0, max);
  }
  /* runs step() every interval() seconds while .on */
  function runner(L, step, interval, done) {
    var st = { on: false, acc: 0 };
    L.loop(function (dt) {
      if (!st.on) return;
      st.acc += dt;
      var iv = interval();
      while (st.acc >= iv && st.on) {
        st.acc -= iv;
        if (step() === false) { st.on = false; if (done) done(); }
      }
    });
    return st;
  }
  var fmt = function (v) { return Math.round(v).toLocaleString('en-US'); };

  /* ================= Linear search ================= */
  LABS['linear-search'] = {
    title: 'Pick a target and count the comparisons',
    goal: 'Tap any box to search for its value. Grow the array, then try a value that is not there.',
    h: 300,
    build: function (L) {
      var seed = 7, arr = [], target = null, i = -1, found = -1, done = false;
      var g = L.svg('g');
      var nS = L.slider({ label: 'Array size n', min: 5, max: 14, value: 10 });
      var oCmp = L.out('Comparisons'), oPos = L.out('Found at index'), oWorst = L.out('Worst case'), oAvg = L.out('Average (hit)');
      function make() {
        var r = L.rand(seed), pool = [];
        for (var v = 1; v < 100; v++) pool.push(v);
        for (var k = pool.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), t = pool[k]; pool[k] = pool[j]; pool[j] = t; }
        arr = pool.slice(0, nS.value); target = null; i = -1; found = -1; done = false; run.on = false;
      }
      var run = runner(L, function () {
        i++;
        if (i >= arr.length) { done = true; i = arr.length - 1; L.update(); return false; }
        if (arr[i] === target) { found = i; done = true; L.update(); return false; }
        L.update();
      }, function () { return 0.45; });
      function start(t) { target = t; i = -1; found = -1; done = false; run.acc = 0.3; run.on = true; L.update(); }
      L.button('Search for a missing value', function () {
        var m = 1; while (arr.indexOf(m) !== -1) m++;
        start(m);
      }, { primary: true });
      L.button('Shuffle', function () { seed++; make(); L.update(); });
      var lastN = nS.value;
      L.on(function () {
        if (nS.value !== lastN) { lastN = nS.value; make(); }
        clear(g);
        var n = arr.length, cw = Math.min(62, 720 / n), x0 = 400 - cw * n / 2, y = 130;
        T(L, g, 400, 40, target == null ? 'Tap a box to choose the target' : 'target = ' + target, { size: 20, w: 800, c: target == null ? 'var(--muted)' : L.color('purple') });
        arr.forEach(function (v, k) {
          var st = { f: 'var(--surface)', s: 'var(--line-strong)' };
          if (k < i || (k === i && found !== k && done)) st = { f: 'var(--surface-2)', s: 'var(--line)' };
          if (k === i && !done) st = { f: L.color('amber'), s: L.color('amber'), fo: 0.25 };
          if (k === found) st = { f: L.color('green'), s: L.color('green'), fo: 0.25, sw: 3 };
          var r = R(L, g, x0 + k * cw + 3, y, cw - 6, 60, { f: st.f, s: st.s, fo: st.fo, sw: st.sw || 1.5 });
          T(L, g, x0 + k * cw + cw / 2, y + 30, String(v), { size: 19, w: 700, mono: true, op: k < i && k !== found ? 0.45 : 1 });
          T(L, g, x0 + k * cw + cw / 2, y + 78, String(k), { size: 14, c: 'var(--muted)', w: 500, mono: true });
          r.style.cursor = 'pointer';
          r.addEventListener('pointerdown', function (e) { e.stopPropagation(); start(v); });
          llKey(r, 'ls' + k, 'Search for ' + v, function () { start(v); });
        });
        if (i >= 0) {
          var px = x0 + i * cw + cw / 2;
          L.svg('path', { d: 'M' + (px - 9) + ' ' + (y - 22) + ' L' + (px + 9) + ' ' + (y - 22) + ' L' + px + ' ' + (y - 8) + 'Z', style: 'fill:' + L.color('amber') }, g);
        }
        var cmp = i + 1;
        oCmp.set(target == null ? '–' : String(cmp));
        oPos.set(found >= 0 ? String(found) : done ? 'not found' : '–', found >= 0 ? 'good' : done ? 'bad' : '');
        oWorst.set(n + ' checks'); oAvg.set('≈ ' + ((n + 1) / 2).toFixed(1));
        T(L, g, 400, 262, 'checked ' + Math.max(0, cmp) + ' of ' + n, { size: 15, c: 'var(--muted)' });
        if (target == null) L.say('Every check looks at <b>one</b> item. Tap a box near the left, then one near the right — the cost depends on where the target sits.');
        else if (!done) L.say('Checking index <b>' + i + '</b>: is ' + arr[i] + ' equal to ' + target + '?');
        else if (found >= 0) L.say('Found after <b>' + cmp + '</b> comparison' + (cmp > 1 ? 's' : '') + '. On average a hit costs about n/2 = ' + (n / 2) + '; doubling n doubles the work — <b>O(n)</b>.');
        else L.say('Not in the array, so every one of the <b>' + n + '</b> items had to be checked. A miss is always the worst case: <b>n</b> comparisons.');
      });
      make();
    }
  };

  /* ================= Binary search ================= */
  LABS['binary-search'] = {
    title: 'Halve the search space yourself',
    goal: 'Tap a box to search for it (or use the missing-value button). Then drag “imagine n” to a billion.',
    h: 320,
    build: function (L) {
      var arr = [], target = null, lo = 0, hi = -1, mid = -1, cmp = 0, found = -1, done = false, trail = [];
      var g = L.svg('g');
      var nS = L.slider({ label: 'Array size n', min: 7, max: 31, value: 15 });
      var bigS = L.slider({ label: 'Imagine n =', min: 1, max: 9, value: 6, fmt: function (e) { return '10^' + e; } });
      var oCmp = L.out('Comparisons'), oMax = L.out('Max needed ⌈log₂(n+1)⌉'), oLin = L.out('Linear would take'), oBig = L.out('At big n: binary vs linear');
      function make() {
        var r = L.rand(nS.value * 13), v = 2; arr = [];
        for (var k = 0; k < nS.value; k++) { arr.push(v); v += 1 + Math.floor(r() * 3); }
        target = null; done = false; found = -1; lo = 0; hi = arr.length - 1; mid = -1; cmp = 0; trail = []; run.on = false;
      }
      var run = runner(L, function () {
        if (lo > hi) { done = true; mid = -1; L.update(); return false; }
        mid = (lo + hi) >> 1; cmp++; trail.push(arr[mid]);
        if (arr[mid] === target) { found = mid; done = true; L.update(); return false; }
        L.update();
        /* the discard happens on the next tick so the learner sees the comparison first */
        if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
      }, function () { return 0.9; });
      function start(t) { target = t; lo = 0; hi = arr.length - 1; mid = -1; cmp = 0; found = -1; done = false; trail = []; run.acc = 0.6; run.on = true; L.update(); }
      L.button('Search for a missing value', function () {
        var m = arr[Math.floor(arr.length * 0.7)] + 1; if (arr.indexOf(m) !== -1) m = arr[arr.length - 1] + 1;
        start(m);
      }, { primary: true });
      var lastN = nS.value;
      L.on(function () {
        if (nS.value !== lastN) { lastN = nS.value; make(); }
        clear(g);
        var n = arr.length, cw = 720 / Math.max(n, 12), x0 = 400 - cw * n / 2, y = 120;
        T(L, g, 400, 34, target == null ? 'Sorted array — tap a box to choose the target' : 'target = ' + target + (trail.length ? '   ·   looked at ' + trail.join(' → ') : ''), { size: 18, w: 700, c: target == null ? 'var(--muted)' : L.color('purple') });
        arr.forEach(function (v, k) {
          var out = target != null && (k < lo || k > hi) && k !== found;
          var st = out ? { f: 'var(--surface-2)', s: 'var(--line)' } : { f: 'var(--surface)', s: 'var(--line-strong)' };
          if (k === mid && !done) st = { f: L.color('amber'), s: L.color('amber'), fo: 0.3, sw: 2.5 };
          if (k === found) st = { f: L.color('green'), s: L.color('green'), fo: 0.3, sw: 3 };
          var r = R(L, g, x0 + k * cw + 2, y, cw - 4, 54, { f: st.f, s: st.s, fo: st.fo, sw: st.sw, rx: 6 });
          T(L, g, x0 + k * cw + cw / 2, y + 27, String(v), { size: cw < 30 ? 14 : 17, w: 700, mono: true, op: out ? 0.35 : 1 });
          r.style.cursor = 'pointer';
          r.addEventListener('pointerdown', function (e) { e.stopPropagation(); start(v); });
          llKey(r, 'bs' + k, 'Search for ' + v, function () { start(v); });
        });
        if (target != null && !done || found >= 0) {
          var lab = function (k, s, c, dy) { if (k < 0 || k >= n) return; T(L, g, x0 + k * cw + cw / 2, y + 76 + dy, s, { size: 15, w: 800, c: c }); };
          if (!done) { lab(lo, 'lo', L.color('blue'), 0); lab(hi, 'hi', L.color('blue'), lo === hi ? 22 : 0); }
          if (mid >= 0) lab(mid, 'mid', L.color('amber'), (mid === lo || mid === hi) ? 44 : 22);
        }
        var maxC = Math.ceil(Math.log2(n + 1)), e = bigS.value, N = Math.pow(10, e);
        oCmp.set(target == null ? '–' : String(cmp), found >= 0 ? 'good' : done ? 'bad' : '');
        oMax.set(String(maxC));
        oLin.set(target == null ? '–' : (found >= 0 ? (found + 1) : n) + ' checks');
        oBig.set(Math.ceil(Math.log2(N + 1)) + ' vs ' + fmt(N));
        T(L, g, 400, 270, 'n = 10^' + e + ':  binary search needs ' + Math.ceil(Math.log2(N + 1)) + ' comparisons — linear up to ' + fmt(N), { size: 15, c: 'var(--muted)', w: 600 });
        if (target == null) L.say('Each comparison with the <b>middle</b> throws away half of what is left. Pick a target and watch the grey area grow.');
        else if (!done) L.say('Middle is <b>' + (mid >= 0 ? arr[mid] : '?') + '</b>. ' + (mid >= 0 ? (arr[mid] < target ? arr[mid] + ' &lt; ' + target + ', so the whole left half is discarded.' : arr[mid] > target ? arr[mid] + ' &gt; ' + target + ', so the whole right half is discarded.' : '') : ''));
        else if (found >= 0) L.say('Found in <b>' + cmp + '</b> comparison' + (cmp > 1 ? 's' : '') + ' — never more than ' + maxC + ' for n = ' + n + '. Doubling n adds just <b>one</b> step: O(log n).');
        else L.say('lo passed hi, so ' + target + ' is not there — proven after only <b>' + cmp + '</b> comparisons, not ' + n + '.');
      });
      make();
    }
  };

  /* ================= shared sort visualiser (bubble & quick) ================= */
  function presets(kind, n, seed, L) {
    var r = L.rand(seed), a = [];
    for (var k = 0; k < n; k++) a.push(5 + Math.floor(r() * 95));
    if (kind === 'sorted' || kind === 'nearly' || kind === 'reversed') a.sort(function (x, y) { return x - y; });
    if (kind === 'reversed') a.reverse();
    if (kind === 'nearly') { for (var s = 0; s < 2; s++) { var i = Math.floor(r() * (n - 1)), t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }
    return a;
  }
  function sortLab(L, cfg) {
    var base = [], frames = [], fi = 0, seed = 3;
    var g = L.svg('g');
    var extra = cfg.extra ? cfg.extra(L) : null;
    var inp = input(L, 'Your numbers (comma separated, up to ' + cfg.max + ')', '', function (v) {
      var a = parseNums(v, cfg.max, 1, 99); if (a.length >= 2) { base = a; rebuild(); }
    });
    L.button('Random', function () { seed++; base = presets('random', cfg.n, seed, L); rebuild(); });
    L.button('Nearly sorted', function () { seed++; base = presets('nearly', cfg.n, seed, L); rebuild(); });
    L.button('Reversed', function () { base = presets('reversed', cfg.n, seed, L); rebuild(); });
    if (cfg.sortedBtn) L.button('Sorted', function () { base = presets('sorted', cfg.n, seed, L); rebuild(); });
    var spd = L.slider({ label: 'Speed (steps / s)', min: 1, max: 30, value: 5 });
    var playB = L.button('▶ Play', function () { if (fi >= frames.length - 1) fi = 0; run.on = !run.on; paintBtn(); }, { primary: true });
    L.button('Step', function () { run.on = false; if (fi < frames.length - 1) fi++; paintBtn(); L.update(); });
    L.button('Reset', function () { run.on = false; fi = 0; paintBtn(); L.update(); });
    var outs = cfg.outs.map(function (o) { return L.out(o); });
    function paintBtn() { playB.innerHTML = run.on ? '❚❚ Pause' : '▶ Play'; }
    var run = runner(L, function () { if (fi >= frames.length - 1) return false; fi++; L.update(); }, function () { return 1 / spd.value; }, paintBtn);
    function rebuild() {
      inp.value = base.join(', ');
      frames = cfg.trace(base, extra ? extra.value : null, L); fi = 0; run.on = false; paintBtn(); L.update();
    }
    var lastExtra = extra ? extra.value : null;
    L.on(function () {
      if (extra && extra.value !== lastExtra) { lastExtra = extra.value; frames = cfg.trace(base, extra.value, L); fi = 0; run.on = false; paintBtn(); }
      clear(g);
      var f = frames[fi], n = f.a.length, bw = Math.min(56, 720 / n), x0 = 400 - bw * n / 2, yb = 292;
      if (f.range) {
        R(L, g, x0 + f.range[0] * bw, 34, (f.range[1] - f.range[0] + 1) * bw, yb - 30, { f: L.color('blue'), s: 'none', fo: 0.07, rx: 6, sw: 0 });
      }
      f.a.forEach(function (v, k) {
        var c = f.fin && f.fin[k] ? L.color('green') : 'var(--line-strong)';
        if (f.hl && f.hl[k]) c = L.color(f.hl[k]);
        var h = v / 100 * 220;
        R(L, g, x0 + k * bw + 3, yb - h, bw - 6, h, { f: c, s: 'none', sw: 0, rx: 4 });
        if (bw >= 26) T(L, g, x0 + k * bw + bw / 2, yb - h - 12, String(v), { size: 14, w: 700, mono: true });
      });
      Ln(L, g, 30, yb + 1, 770, yb + 1, { c: 'var(--muted)', w: 1.5 });
      T(L, g, 400, yb + 22, f.msg || '', { size: 15, c: 'var(--muted)', w: 600 });
      cfg.report(f, outs, base, frames, fi);
    });
    base = presets('random', cfg.n, seed, L); rebuild();
  }

  /* ================= Bubble sort ================= */
  function bubbleTrace(arr, early) {
    var a = arr.slice(), n = a.length, F = [], cmp = 0, swp = 0, pass = 0;
    var fin = function (from) { var f = []; for (var k = 0; k < n; k++) f.push(k >= from); return f; };
    F.push({ a: a.slice(), fin: fin(n), cmp: 0, swp: 0, pass: 0, msg: 'Press Play or Step' });
    for (var i = 0; i < n - 1; i++) {
      pass++; var sw = false;
      for (var j = 0; j < n - 1 - i; j++) {
        cmp++;
        var hl = {}; hl[j] = 'amber'; hl[j + 1] = 'amber';
        F.push({ a: a.slice(), hl: hl, fin: fin(n - i), cmp: cmp, swp: swp, pass: pass, msg: 'pass ' + pass + ': compare ' + a[j] + ' and ' + a[j + 1] });
        if (a[j] > a[j + 1]) {
          var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swp++; sw = true;
          var h2 = {}; h2[j] = 'red'; h2[j + 1] = 'red';
          F.push({ a: a.slice(), hl: h2, fin: fin(n - i), cmp: cmp, swp: swp, pass: pass, msg: 'swap → ' + a[j] + ', ' + a[j + 1] });
        }
      }
      if (early && !sw) { F.push({ a: a.slice(), fin: fin(0), cmp: cmp, swp: swp, pass: pass, early: true, msg: 'no swaps in pass ' + pass + ' → already sorted, stop early' }); return F; }
    }
    F.push({ a: a.slice(), fin: fin(0), cmp: cmp, swp: swp, pass: pass, msg: 'sorted' });
    return F;
  }
  LABS['bubble-sort'] = {
    title: 'Bubble-sort your own numbers',
    goal: 'Type numbers or pick a preset, then Play. Compare “Nearly sorted” with and without the early exit.',
    h: 330,
    build: function (L) {
      sortLab(L, {
        n: 10, max: 16,
        extra: function (L) { return L.check({ label: 'Stop early when a pass makes no swaps', value: true }); },
        trace: function (a, early) { return bubbleTrace(a, early); },
        outs: ['Comparisons', 'Swaps', 'Passes', 'Worst case n(n−1)/2'],
        report: function (f, o, base, F, fi) {
          var n = base.length, worst = n * (n - 1) / 2, last = fi === F.length - 1, end = F[F.length - 1];
          o[0].set(String(f.cmp)); o[1].set(String(f.swp)); o[2].set(String(f.pass)); o[3].set(String(worst));
          if (!last) L.say('Each pass walks left to right, swapping neighbours that are out of order — the largest unsorted value <b>bubbles</b> to the end (green).');
          else if (end.early) L.say('Done after <b>' + end.cmp + '</b> comparisons instead of ' + worst + ': a pass with no swaps proves the list is sorted. Best case O(n).');
          else L.say('Done: <b>' + end.cmp + '</b> comparisons and ' + end.swp + ' swaps. Swaps = number of out-of-order pairs, so a reversed list is the worst case — O(n²).');
        }
      });
    }
  };

  /* ================= Quick sort ================= */
  function quickTrace(arr, rule, L) {
    var a = arr.slice(), n = a.length, F = [], cmp = 0, swp = 0, fin = a.map(function () { return false; }), r = L.rand(11), depth = 0, maxD = 0;
    var snap = function (hl, range, msg) { F.push({ a: a.slice(), hl: hl, fin: fin.slice(), cmp: cmp, swp: swp, range: range, msg: msg, maxD: maxD }); };
    var sw = function (i, j) { if (i !== j) { var t = a[i]; a[i] = a[j]; a[j] = t; swp++; } };
    snap({}, null, 'Press Play or Step');
    function qs(lo, hi) {
      if (lo > hi) return;
      if (lo === hi) { fin[lo] = true; return; }
      depth++; maxD = Math.max(maxD, depth);
      var p = hi;
      if (rule === 'first') p = lo;
      else if (rule === 'middle') p = (lo + hi) >> 1;
      else if (rule === 'random') p = lo + Math.floor(r() * (hi - lo + 1));
      else if (rule === 'median3') {
        var m = (lo + hi) >> 1, c = [[a[lo], lo], [a[m], m], [a[hi], hi]].sort(function (x, y) { return x[0] - y[0]; });
        p = c[1][1];
      }
      sw(p, hi);
      var pv = a[hi], i = lo, h0 = {}; h0[hi] = 'purple';
      snap(h0, [lo, hi], 'pivot = ' + pv + ' (moved to the end of the range)');
      for (var j = lo; j < hi; j++) {
        cmp++;
        var h = {}; h[hi] = 'purple'; h[j] = 'amber';
        snap(h, [lo, hi], 'is ' + a[j] + ' < pivot ' + pv + '?  ' + (a[j] < pv ? 'yes → move left' : 'no'));
        if (a[j] < pv) { sw(i, j); i++; }
      }
      sw(i, hi); fin[i] = true;
      var h3 = {}; h3[i] = 'purple';
      snap(h3, [lo, hi], 'pivot ' + pv + ' lands at its final place, index ' + i);
      qs(lo, i - 1); qs(i + 1, hi);
      depth--;
    }
    qs(0, n - 1);
    for (var k = 0; k < n; k++) fin[k] = true;
    snap({}, null, 'sorted');
    return F;
  }
  LABS['quick-sort'] = {
    title: 'Choose the pivot — and break quick sort',
    goal: 'Try “Sorted” input with the last-element pivot, then switch to median-of-three on the same input.',
    h: 330,
    build: function (L) {
      sortLab(L, {
        n: 14, max: 24, sortedBtn: true,
        extra: function (L) { return L.select({ label: 'Pivot rule', options: [['last', 'Last'], ['first', 'First'], ['middle', 'Middle'], ['median3', 'Median of 3'], ['random', 'Random']], value: 'last' }); },
        trace: function (a, rule, L) { return quickTrace(a, rule, L); },
        outs: ['Comparisons', 'Swaps', 'Recursion depth', 'n·log₂n  vs  n²/2'],
        report: function (f, o, base, F, fi) {
          var n = base.length, nl = Math.round(n * Math.log2(n)), end = F[F.length - 1];
          o[0].set(String(f.cmp)); o[1].set(String(f.swp)); o[2].set(String(f.maxD));
          o[3].set(nl + ' vs ' + Math.round(n * n / 2));
          if (fi < F.length - 1) { L.say('Purple is the <b>pivot</b>. Everything smaller is moved left of it; the shaded range is the part being partitioned now.'); return; }
          var bad = end.cmp > n * n / 2 * 0.8;
          o[0].set(String(end.cmp), bad ? 'bad' : 'good');
          L.say(bad ? 'Ouch: <b>' + end.cmp + '</b> comparisons. The pivot was always the smallest or largest value, so each split removed just one item — O(n²), recursion depth ' + end.maxD + '.'
            : '<b>' + end.cmp + '</b> comparisons, close to n·log₂n ≈ ' + nl + '. Good pivots split the range roughly in half, so depth stays ≈ log₂n (' + end.maxD + ' here).');
        }
      });
    }
  };

  /* ================= Merge sort race ================= */
  function mergeTrace(arr) {
    var a = arr.slice(), F = [], cmp = 0;
    F.push({ a: a.slice(), cmp: 0 });
    function ms(lo, hi) {
      if (hi - lo < 1) return;
      var mid = (lo + hi) >> 1; ms(lo, mid); ms(mid + 1, hi);
      var t = [], i = lo, j = mid + 1;
      while (i <= mid && j <= hi) { cmp++; t.push(a[i] <= a[j] ? a[i++] : a[j++]); }
      while (i <= mid) t.push(a[i++]);
      while (j <= hi) t.push(a[j++]);
      for (var k = 0; k < t.length; k++) { a[lo + k] = t[k]; var h = {}; h[lo + k] = 1; F.push({ a: a.slice(), cmp: cmp, hl: h, range: [lo, hi] }); }
    }
    ms(0, a.length - 1);
    return F;
  }
  LABS['merge-sort'] = {
    title: 'Race merge sort against bubble sort',
    goal: 'Same numbers, same speed per step. Drag n up and watch the gap explode.',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), mF = [], bF = [], mi = 0, bi = 0, seed = 5;
      var nS = L.slider({ label: 'Number of items n', min: 8, max: 64, value: 24 });
      var kind = L.select({ label: 'Input', options: [['random', 'Random'], ['nearly', 'Nearly sorted'], ['reversed', 'Reversed']], value: 'random' });
      var spd = L.slider({ label: 'Speed (steps / s)', min: 5, max: 200, value: 40 });
      var playB = L.button('▶ Start race', function () { if (mi >= mF.length - 1 && bi >= bF.length - 1) { mi = 0; bi = 0; } run.on = !run.on; paint(); }, { primary: true });
      L.button('New numbers', function () { seed++; build(); });
      var oM = L.out('Merge: comparisons'), oB = L.out('Bubble: comparisons'), oMs = L.out('Merge: steps'), oBs = L.out('Bubble: steps');
      function paint() { playB.innerHTML = run.on ? '❚❚ Pause' : '▶ Start race'; }
      var run = runner(L, function () {
        var more = false;
        if (mi < mF.length - 1) { mi++; more = true; }
        if (bi < bF.length - 1) { bi++; more = true; }
        L.update(); return more ? undefined : false;
      }, function () { return 1 / spd.value; }, paint);
      var key = '';
      function build() {
        var a = presets(kind.value, nS.value, seed, L);
        mF = mergeTrace(a); bF = bubbleTrace(a, true); mi = 0; bi = 0; run.on = false; paint(); L.update();
      }
      function panel(y, label, f, col, done) {
        var n = f.a.length, bw = 720 / n, x0 = 40, h = 120;
        T(L, g, 40, y + 10, label, { a: 'start', size: 16, w: 800, c: col });
        if (done) T(L, g, 760, y + 10, '✓ sorted', { a: 'end', size: 16, w: 800, c: L.color('green') });
        f.a.forEach(function (v, k) {
          var hh = v / 100 * h, c = done ? L.color('green') : f.hl && f.hl[k] ? L.color('amber') : col;
          R(L, g, x0 + k * bw + 1, y + 28 + h - hh, Math.max(2, bw - 2), hh, { f: c, s: 'none', sw: 0, rx: 2, fo: done || (f.hl && f.hl[k]) ? 1 : 0.75 });
        });
      }
      L.on(function () {
        var k2 = nS.value + kind.value;
        if (k2 !== key) { key = k2; build(); return; }
        clear(g);
        var m = mF[mi], b = bF[bi];
        panel(14, 'Merge sort  O(n log n)', m, L.color('blue'), mi === mF.length - 1);
        panel(190, 'Bubble sort  O(n²)', b, L.color('purple'), bi === bF.length - 1);
        oM.set(fmt(m.cmp)); oB.set(fmt(b.cmp)); oMs.set(fmt(mi)); oBs.set(fmt(bi));
        var n = nS.value, mEnd = mF[mF.length - 1].cmp, bEnd = bF[bF.length - 1].cmp;
        if (mi === mF.length - 1 && bi < bF.length - 1) L.say('Merge sort has finished — bubble sort still has <b>' + fmt(bF.length - 1 - bi) + '</b> steps to go.');
        else if (mi === mF.length - 1) L.say('Final score for n = ' + n + ': merge <b>' + fmt(mEnd) + '</b> comparisons, bubble <b>' + fmt(bEnd) + '</b> (' + (bEnd / Math.max(1, mEnd)).toFixed(1) + '× more). Double n and the gap roughly doubles again.');
        else L.say('Merge sort splits until pieces have one item, then <b>merges</b> sorted halves (amber = the item just written). Bubble sort only ever swaps neighbours.');
      });
    }
  };

  /* ================= Recursion: the call stack ================= */
  LABS['recursion'] = {
    title: 'Watch the call stack grow and unwind',
    goal: 'Pick n and run factorial(n). Then switch off the base case and run it again.',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), states = [], si = 0, LIMIT = 8;
      var nS = L.slider({ label: 'n in factorial(n)', min: 1, max: 8, value: 4 });
      var base = L.check({ label: 'Base case: if (n == 1) return 1', value: true });
      var spd = L.slider({ label: 'Speed (steps / s)', min: 1, max: 8, value: 2 });
      var playB = L.button('▶ Run', function () { if (si >= states.length - 1) si = 0; run.on = !run.on; paint(); }, { primary: true });
      L.button('Step', function () { run.on = false; if (si < states.length - 1) si++; paint(); L.update(); });
      var oD = L.out('Stack depth'), oMax = L.out('Max depth'), oR = L.out('Result'), oCalls = L.out('Calls made');
      function paint() { playB.innerHTML = run.on ? '❚❚ Pause' : '▶ Run'; }
      var run = runner(L, function () { if (si >= states.length - 1) return false; si++; L.update(); }, function () { return 1 / spd.value; }, paint);
      function build() {
        var n = nS.value, hasBase = base.value, stack = [], log = [], calls = 0, S = [];
        var push = function (msg, extra) { S.push({ stack: stack.map(function (f) { return { k: f.k, v: f.v }; }), log: log.slice(-6), calls: calls, msg: msg, overflow: extra === 'of', res: extra && extra.res }); };
        push('Ready: factorial(' + n + ')');
        var overflow = false;
        function f(k) {
          calls++;
          stack.push({ k: k });
          log.push('call factorial(' + k + ')');
          if (stack.length > LIMIT) { overflow = true; log.push('StackOverflowError!'); push('No base case: the calls never stop', 'of'); return 0; }
          push('factorial(' + k + ') is called and waits');
          if (hasBase && k === 1) {
            stack[stack.length - 1].v = 1; log.push('factorial(1) = 1   (base case)'); push('Base case reached: return 1 without another call');
            stack.pop(); return 1;
          }
          var sub = f(k - 1);
          if (overflow) return 0;
          var v = k * sub; stack[stack.length - 1].v = v;
          log.push('factorial(' + k + ') = ' + k + ' × ' + sub + ' = ' + v);
          push('Returns ' + k + ' × ' + sub + ' = ' + v + ' to its caller');
          stack.pop();
          return v;
        }
        var r = f(n);
        if (!overflow) push('Stack empty: factorial(' + n + ') = ' + r, { res: r });
        states = S; si = 0; run.on = false; paint(); L.update();
      }
      var key = '';
      L.on(function () {
        var k2 = nS.value + '|' + base.value;
        if (k2 !== key) { key = k2; build(); return; }
        clear(g);
        var s = states[si], maxD = 0;
        states.forEach(function (x) { maxD = Math.max(maxD, x.stack.length); });
        R(L, g, 30, 20, 350, 324, { f: 'var(--surface-2)', s: 'var(--line)', fo: 0.5 });
        T(L, g, 46, 36, 'call stack', { a: 'start', size: 14, c: 'var(--muted)', w: 700 });
        s.stack.forEach(function (fr, k) {
          var y = 340 - (k + 1) * 32, top = k === s.stack.length - 1, over = k >= LIMIT;
          var col = over ? L.color('red') : fr.v != null ? L.color('green') : top ? L.color('amber') : L.color('blue');
          R(L, g, 48, y, 314, 28, { f: col, s: col, fo: top ? 0.3 : 0.14, sw: top ? 2.5 : 1.5 });
          T(L, g, 62, y + 14, 'factorial(' + fr.k + ')', { a: 'start', size: 16, w: 700, mono: true });
          T(L, g, 348, y + 14, fr.v != null ? '= ' + fr.v : 'waiting…', { a: 'end', size: 15, w: 600, c: fr.v != null ? L.color('green') : 'var(--muted)' });
        });
        if (s.overflow) {
          R(L, g, 420, 20, 350, 50, { f: L.color('red'), s: L.color('red'), fo: 0.15 });
          T(L, g, 595, 45, 'StackOverflowError', { size: 19, w: 800, c: L.color('red') });
        }
        T(L, g, 420, s.overflow ? 96 : 38, 'what happened', { a: 'start', size: 14, c: 'var(--muted)', w: 700 });
        s.log.forEach(function (line, k) {
          T(L, g, 420, (s.overflow ? 124 : 66) + k * 30, line, { a: 'start', size: 15, w: k === s.log.length - 1 ? 800 : 500, mono: true, c: /Overflow/.test(line) ? L.color('red') : 'var(--text)' });
        });
        oD.set(String(s.stack.length), s.overflow ? 'bad' : ''); oMax.set(String(maxD));
        var end = states[states.length - 1];
        oR.set(si === states.length - 1 ? (end.overflow ? 'crash' : String(end.res)) : '–', si === states.length - 1 ? (end.overflow ? 'bad' : 'good') : '');
        oCalls.set(String(s.calls));
        if (si === 0) L.say(base.value ? 'Each call needs a <b>stack frame</b> that waits for the smaller call to return. Press Run.' : 'The base case is switched off — what stops the calls now?');
        else if (s.overflow) L.say('Without a base case n keeps shrinking past 1, 0, −1 … and every call adds a frame until memory runs out. A real JVM gives up after a few thousand frames.');
        else L.say(s.msg + '. The stack is <b>' + s.stack.length + '</b> deep — recursion depth n means n frames in memory.');
      });
    }
  };

  /* ================= BFS on a grid ================= */
  LABS['bfs'] = {
    title: 'Draw walls and let BFS find the shortest path',
    goal: 'Drag across the grid to draw walls, then Run. Switch to DFS on the same maze and compare the path.',
    h: 360,
    build: function (L) {
      var C = 20, Rw = 9, S = 36, X0 = 40, Y0 = 18;
      var wall = [], start = [1, 4], goal = [18, 4], order = [], dist = {}, prev = {}, path = [], shown = 0, done = false;
      for (var k = 0; k < C * Rw; k++) wall.push(false);
      [[6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [12, 3], [12, 4], [12, 5], [12, 6], [12, 7], [12, 8]].forEach(function (p) { wall[p[1] * C + p[0]] = true; });
      var g = L.svg('g');
      var mode = L.select({ label: 'Dragging paints', options: [['wall', 'Walls'], ['erase', 'Erase'], ['start', 'Start'], ['goal', 'Goal']], value: 'wall' });
      var algo = L.select({ label: 'Algorithm', options: [['bfs', 'BFS (queue)'], ['dfs', 'DFS (stack)']], value: 'bfs' });
      var spd = L.slider({ label: 'Speed (cells / s)', min: 5, max: 120, value: 30 });
      var playB = L.button('▶ Run', function () { compute(); shown = 0; done = false; run.on = true; paint(); }, { primary: true });
      L.button('Clear walls', function () { wall = wall.map(function () { return false; }); reset(); });
      L.button('Random maze', function () { var r = L.rand(Date.now() % 1000); wall = wall.map(function () { return r() < 0.28; }); wall[start[1] * C + start[0]] = false; wall[goal[1] * C + goal[0]] = false; reset(); });
      var oV = L.out('Cells explored'), oP = L.out('Path length'), oF = L.out('Max frontier'), oS = L.out('Shortest possible');
      function paint() { playB.innerHTML = run.on ? 'Running…' : '▶ Run'; }
      var run = runner(L, function () { shown = Math.min(order.length, shown + 1); L.update(); if (shown >= order.length) { done = true; return false; } }, function () { return 1 / spd.value; }, paint);
      var idx = function (x, y) { return y * C + x; };
      function search(kind) {
        var s = idx(start[0], start[1]), gl = idx(goal[0], goal[1]), seen = {}, pv = {}, ord = [], d = {}, fr = [s], maxF = 1;
        seen[s] = true; d[s] = 0;
        while (fr.length) {
          var u = kind === 'bfs' ? fr.shift() : fr.pop();
          ord.push(u);
          if (u === gl) break;
          var ux = u % C, uy = Math.floor(u / C);
          [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (dd) {
            var x = ux + dd[0], y = uy + dd[1];
            if (x < 0 || y < 0 || x >= C || y >= Rw) return;
            var v = idx(x, y);
            if (wall[v] || seen[v]) return;
            seen[v] = true; pv[v] = u; d[v] = d[u] + 1; fr.push(v);
          });
          maxF = Math.max(maxF, fr.length);
        }
        var p = [];
        if (seen[gl]) { for (var c = gl; c !== undefined; c = pv[c]) p.unshift(c); }
        return { order: ord, dist: d, prev: pv, path: p, maxF: maxF };
      }
      var res = null, best = null;
      function compute() { res = search(algo.value); best = search('bfs'); order = res.order; dist = res.dist; path = res.path; }
      function reset() { run.on = false; paint(); compute(); shown = 0; done = false; L.update(); }
      var lastAlgo = algo.value;
      var painting = false;
      function paintAt(x, y) {
        var cx = Math.floor((x - X0) / S), cy = Math.floor((y - Y0) / S);
        if (cx < 0 || cy < 0 || cx >= C || cy >= Rw) return;
        var v = idx(cx, cy), m = mode.value;
        if (m === 'start' || m === 'goal') {
          if (wall[v] || (m === 'start' && v === idx(goal[0], goal[1])) || (m === 'goal' && v === idx(start[0], start[1]))) return;
          if (m === 'start') start = [cx, cy]; else goal = [cx, cy];
        } else {
          if (v === idx(start[0], start[1]) || v === idx(goal[0], goal[1])) return;
          wall[v] = m === 'wall';
        }
        reset();
      }
      L.stage.addEventListener('pointerdown', function (e) { painting = true; L.stage.setPointerCapture(e.pointerId); var p = L.point(e); paintAt(p[0], p[1]); });
      L.stage.addEventListener('pointermove', function (e) { if (!painting) return; var p = L.point(e); paintAt(p[0], p[1]); });
      var stop = function () { painting = false; };
      L.stage.addEventListener('pointerup', stop); L.stage.addEventListener('pointercancel', stop);
      /* keyboard: the engine's crosshair (arrows + Enter) paints one cell; pointer painting is handled above */
      L.click(function (x, y, e) { if (e && e.type === 'keydown') paintAt(x, y); });
      L.stage.style.cursor = 'crosshair';
      L.on(function () {
        if (algo.value !== lastAlgo) { lastAlgo = algo.value; reset(); return; }
        if (!res) compute();
        clear(g);
        var vis = {}, maxD = 1;
        for (var k = 0; k < shown; k++) { vis[order[k]] = true; maxD = Math.max(maxD, dist[order[k]]); }
        var onPath = {};
        if (done) path.forEach(function (c) { onPath[c] = true; });
        for (var y = 0; y < Rw; y++) for (var x = 0; x < C; x++) {
          var v = idx(x, y), f = 'var(--surface)', fo = 1, s = 'var(--line)';
          if (wall[v]) { f = 'var(--text)'; fo = 0.82; }
          else if (onPath[v]) { f = L.color('green'); fo = 0.9; }
          else if (vis[v]) { f = L.color(algo.value === 'bfs' ? 'blue' : 'purple'); fo = 0.15 + 0.5 * (1 - dist[v] / (maxD + 1)); }
          R(L, g, X0 + x * S + 1, Y0 + y * S + 1, S - 2, S - 2, { f: f, fo: fo, s: s, sw: 1, rx: 5 });
          if (vis[v] && !wall[v] && !onPath[v] && algo.value === 'bfs' && shown < 400) T(L, g, X0 + x * S + S / 2, Y0 + y * S + S / 2, String(dist[v]), { size: 14, w: 600, c: 'var(--text)', op: 0.75 });
        }
        var mark = function (p, s, c) {
          R(L, g, X0 + p[0] * S + 3, Y0 + p[1] * S + 3, S - 6, S - 6, { f: c, s: c, rx: 8 });
          T(L, g, X0 + p[0] * S + S / 2, Y0 + p[1] * S + S / 2, s, { size: 16, w: 800, c: '#fff' });
        };
        mark(start, 'S', L.color('red')); mark(goal, 'G', L.color('teal'));
        oV.set(String(shown)); oF.set(String(res.maxF));
        oP.set(done ? (path.length ? String(path.length - 1) : 'no path') : '–', done ? (path.length && path.length === best.path.length ? 'good' : 'warn') : '');
        oS.set(best.path.length ? String(best.path.length - 1) + ' steps' : 'blocked');
        if (!done && shown === 0) L.say('BFS takes cells from a <b>queue</b>, so it finishes every cell at distance 1, then 2, then 3 … like a ripple. Press Run.');
        else if (!done) L.say('Exploring… the numbers are each cell’s distance from S. ' + (algo.value === 'dfs' ? 'DFS uses a stack, so it dives down one corridor first.' : 'The ripple reaches near cells before far ones.'));
        else if (!path.length) L.say('The walls cut G off from S — the search explored every reachable cell and stopped.');
        else if (algo.value === 'bfs') L.say('BFS reached G in <b>' + (path.length - 1) + '</b> steps — guaranteed shortest, because it never looks at distance d+1 before finishing distance d.');
        else L.say('DFS found a path of <b>' + (path.length - 1) + '</b> steps; the shortest is ' + (best.path.length - 1) + '. DFS finds <i>a</i> path, not the shortest one.');
      });
      compute();
    }
  };

  /* ================= Dijkstra ================= */
  LABS['dijkstra'] = {
    title: 'Re-weight the roads and watch the route change',
    goal: 'Tap a weight circle to select that road, then drag the slider. Pick any destination.',
    h: 360,
    build: function (L) {
      var N = ['A', 'B', 'C', 'D', 'E', 'F'];
      var P = [[80, 180], [270, 70], [270, 290], [500, 70], [500, 290], [710, 180]];
      var E = [[0, 1, 4], [0, 2, 2], [1, 2, 1], [1, 3, 5], [2, 3, 8], [2, 4, 10], [3, 4, 2], [3, 5, 6], [4, 5, 3]];
      var sel = 4, g = L.svg('g');
      var dst = L.select({ label: 'Destination', options: [[1, 'B'], [2, 'C'], [3, 'D'], [4, 'E'], [5, 'F']], value: 5 });
      var wS = L.slider({ label: 'Weight of selected road', min: 1, max: 15, value: E[sel][2] });
      var oD = L.out('Shortest distance'), oP = L.out('Route'), oO = L.out('Settle order'), oSel = L.out('Selected road');
      wS.input.addEventListener('input', function () { E[sel][2] = wS.value; });
      L.button('Reset weights', function () { [4, 2, 1, 5, 8, 10, 2, 6, 3].forEach(function (w, k) { E[k][2] = w; }); wS.set(E[sel][2]); L.update(); });
      function solve() {
        var d = N.map(function () { return Infinity; }), pv = N.map(function () { return -1; }), done = N.map(function () { return false; }), ord = [];
        d[0] = 0;
        for (var it = 0; it < N.length; it++) {
          var u = -1;
          for (var k = 0; k < N.length; k++) if (!done[k] && (u < 0 || d[k] < d[u])) u = k;
          if (u < 0 || d[u] === Infinity) break;
          done[u] = true; ord.push(u);
          E.forEach(function (e) {
            var v = e[0] === u ? e[1] : e[1] === u ? e[0] : -1;
            if (v >= 0 && d[u] + e[2] < d[v]) { d[v] = d[u] + e[2]; pv[v] = u; }
          });
        }
        return { d: d, pv: pv, ord: ord };
      }
      var lastRoute = '';
      L.on(function () {
        clear(g);
        var s = solve(), t = +dst.value, route = [];
        for (var c = t; c >= 0; c = s.pv[c]) route.unshift(c);
        var onRoute = {}, inTree = {};
        for (var k = 1; k < route.length; k++) onRoute[Math.min(route[k - 1], route[k]) + '-' + Math.max(route[k - 1], route[k])] = true;
        N.forEach(function (_, v) { if (s.pv[v] >= 0) inTree[Math.min(v, s.pv[v]) + '-' + Math.max(v, s.pv[v])] = true; });
        E.forEach(function (e, k) {
          var key = Math.min(e[0], e[1]) + '-' + Math.max(e[0], e[1]), a = P[e[0]], b = P[e[1]];
          Ln(L, g, a[0], a[1], b[0], b[1], { c: onRoute[key] ? L.color('green') : inTree[key] ? L.color('blue') : 'var(--line-strong)', w: onRoute[key] ? 7 : inTree[key] ? 3.5 : 2.5, dash: inTree[key] || onRoute[key] ? '' : '6 6' });
        });
        E.forEach(function (e, k) {
          var a = P[e[0]], b = P[e[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          if (k === 2) mx += 0; /* B–C is vertical */
          var c = L.svg('circle', { cx: mx, cy: my, r: 17 }, g);
          c.setAttribute('style', 'fill:var(--surface);stroke:' + (k === sel ? L.color('amber') : 'var(--line-strong)') + ';stroke-width:' + (k === sel ? 4 : 1.5) + ';cursor:pointer');
          T(L, g, mx, my, String(e[2]), { size: 16, w: 800, mono: true }).style.pointerEvents = 'none';
          c.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); sel = k; wS.set(e[2]); L.update(); });
          llKey(c, 'ed' + k, 'Select edge with weight ' + e[2], function () { sel = k; wS.set(e[2]); L.update(); });
        });
        N.forEach(function (n, v) {
          var p = P[v], on = route.indexOf(v) !== -1;
          var c = L.svg('circle', { cx: p[0], cy: p[1], r: 26 }, g);
          c.setAttribute('style', 'fill:' + (v === 0 ? L.color('red') : v === t ? L.color('teal') : on ? L.color('green') : 'var(--surface)') + ';stroke:' + (on || v === 0 ? 'none' : 'var(--line-strong)') + ';stroke-width:2');
          T(L, g, p[0], p[1], n, { size: 19, w: 800, c: v === 0 || v === t || on ? '#fff' : 'var(--text)' });
          T(L, g, p[0], p[1] + (p[1] > 180 ? 44 : -44), 'dist ' + (s.d[v] === Infinity ? '∞' : s.d[v]), { size: 15, w: 700, c: L.color('blue') });
        });
        var ed = E[sel];
        oSel.set(N[ed[0]] + '–' + N[ed[1]] + ' = ' + ed[2]);
        oD.set(String(s.d[t]), 'good');
        var rs = route.map(function (v) { return N[v]; }).join('→');
        oP.set(rs);
        oO.set(s.ord.map(function (v) { return N[v]; }).join(' '));
        var changed = lastRoute && lastRoute !== rs;
        lastRoute = rs;
        L.say((changed ? '<b>Route changed!</b> ' : '') + 'A to ' + N[t] + ' costs <b>' + s.d[t] + '</b> via ' + rs + '. Blue roads form the shortest-path tree; Dijkstra settled nodes nearest-first: ' + s.ord.map(function (v) { return N[v] + ' (' + s.d[v] + ')'; }).join(', ') + '.');
      });
    }
  };

  /* ================= Dynamic programming: Fibonacci ================= */
  LABS['dynamic-programming'] = {
    title: 'How many calls does fib(n) really make?',
    goal: 'Drag n and compare plain recursion with memoisation. Then fill the table bottom-up.',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), filled = 0;
      var nS = L.slider({ label: 'n', min: 2, max: 40, value: 12 });
      var memo = L.check({ label: 'Use the memo table', value: false });
      var playB = L.button('▶ Fill table bottom-up', function () { filled = 0; run.on = true; }, { primary: true });
      var oF = L.out('fib(n)'), oN = L.out('Plain calls'), oM = L.out('Memo calls'), oT = L.out('Plain time @ 1 µs/call');
      var F = [0, 1]; for (var k = 2; k <= 42; k++) F.push(F[k - 1] + F[k - 2]);
      var naive = function (n) { return 2 * F[n + 1] - 1; };
      var memoC = function (n) { return 2 * n - 1; };
      var run = runner(L, function () { filled++; L.update(); if (filled > Math.min(nS.value, 15)) return false; }, function () { return 0.28; });
      var human = function (us) {
        var s = us / 1e6;
        if (s < 1e-3) return Math.round(us) + ' µs';
        if (s < 1) return (s * 1e3).toFixed(1) + ' ms';
        if (s < 120) return s.toFixed(1) + ' s';
        if (s < 7200) return (s / 60).toFixed(1) + ' min';
        if (s < 172800) return (s / 3600).toFixed(1) + ' h';
        return (s / 86400).toFixed(1) + ' days';
      };
      var lastN = nS.value;
      L.on(function () {
        if (nS.value !== lastN) { lastN = nS.value; filled = 0; run.on = false; }
        clear(g);
        var n = nS.value, show = Math.min(n, 15), cw = 720 / 16;
        T(L, g, 40, 18, 'memo table  fib[i]', { a: 'start', size: 14, w: 700, c: 'var(--muted)' });
        for (var i = 0; i <= show; i++) {
          var on = run.on || filled ? i < filled : memo.value;
          var hot = run.on && i === filled - 1;
          R(L, g, 40 + i * cw + 2, 32, cw - 4, 42, { f: hot ? L.color('amber') : on ? L.color('green') : 'var(--surface)', fo: hot ? 0.35 : on ? 0.18 : 1, s: hot ? L.color('amber') : 'var(--line-strong)', rx: 6 });
          T(L, g, 40 + i * cw + cw / 2, 53, on ? String(F[i]) : '?', { size: F[i] > 999 && on ? 13 : 15, w: 700, mono: true, c: on ? 'var(--text)' : 'var(--muted)' });
          T(L, g, 40 + i * cw + cw / 2, 88, String(i), { size: 14, w: 500, mono: true, c: 'var(--muted)' });
        }
        if (n > 15) T(L, g, 770, 53, '…', { size: 18, w: 800 });
        /* log-scale chart of calls for n = 2..40 */
        var cx0 = 80, cx1 = 760, cy0 = 332, cy1 = 140, maxLog = 9;
        var px = function (k) { return cx0 + (k - 2) / 38 * (cx1 - cx0); }, py = function (c) { return cy0 - Math.log10(Math.max(1, c)) / maxLog * (cy0 - cy1); };
        for (var e = 0; e <= maxLog; e += 3) {
          Ln(L, g, cx0, py(Math.pow(10, e)), cx1, py(Math.pow(10, e)), { c: 'var(--line)', w: 1 });
          T(L, g, cx0 - 8, py(Math.pow(10, e)), e === 0 ? '1' : '10^' + e, { a: 'end', size: 14, w: 500, c: 'var(--muted)' });
        }
        T(L, g, cx0, 118, 'function calls (log scale)', { a: 'start', size: 14, w: 700, c: 'var(--muted)' });
        var dN = '', dM = '';
        for (var k2 = 2; k2 <= 40; k2++) { dN += (dN ? ' L' : 'M') + px(k2).toFixed(1) + ' ' + py(naive(k2)).toFixed(1); dM += (dM ? ' L' : 'M') + px(k2).toFixed(1) + ' ' + py(memoC(k2)).toFixed(1); }
        L.svg('path', { d: dN, style: 'fill:none;stroke:' + L.color('red') + ';stroke-width:' + (memo.value ? 2 : 3.5) + ';opacity:' + (memo.value ? 0.45 : 1) }, g);
        L.svg('path', { d: dM, style: 'fill:none;stroke:' + L.color('green') + ';stroke-width:' + (memo.value ? 3.5 : 2) + ';opacity:' + (memo.value ? 1 : 0.6) }, g);
        Ln(L, g, px(n), cy1, px(n), cy0, { c: 'var(--muted)', w: 1.5, dash: '4 4' });
        [[naive(n), 'red'], [memoC(n), 'green']].forEach(function (p) {
          var c = L.svg('circle', { cx: px(n), cy: py(p[0]), r: 9 }, g);
          c.setAttribute('style', 'fill:' + L.color(p[1]) + ';stroke:var(--surface);stroke-width:3');
        });
        T(L, g, Math.min(px(n) + 14, 640), py(naive(n)) - 2, 'plain ' + fmt(naive(n)), { a: 'start', size: 15, w: 800, c: L.color('red') });
        T(L, g, Math.min(px(n) + 14, 640), py(memoC(n)) - 16, 'memo ' + memoC(n), { a: 'start', size: 15, w: 800, c: L.color('green') });
        T(L, g, cx1, cy0 + 18, 'n →', { a: 'end', size: 14, c: 'var(--muted)' });
        oF.set(fmt(F[n])); oN.set(fmt(naive(n)), memo.value ? '' : 'bad'); oM.set(String(memoC(n)), memo.value ? 'good' : '');
        oT.set(human(naive(n)));
        if (run.on || (filled && filled <= show)) L.say('Bottom-up: fib[' + Math.max(0, filled - 1) + '] = fib[' + Math.max(0, filled - 2) + '] + fib[' + Math.max(0, filled - 3) + '] — each entry is computed <b>once</b> from two you already have.');
        else if (memo.value) L.say('With the memo each fib(i) is computed once and then looked up: <b>' + memoC(n) + '</b> calls instead of ' + fmt(naive(n)) + ' — ' + fmt(naive(n) / memoC(n)) + '× fewer. Exponential became linear.');
        else L.say('Plain recursion recomputes the same subproblems again and again: fib(' + n + ') makes <b>' + fmt(naive(n)) + '</b> calls. Each +1 to n multiplies the work by about 1.6. Switch on the memo.');
      });
    }
  };
})();
