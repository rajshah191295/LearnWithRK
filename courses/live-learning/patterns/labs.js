/* Design Patterns track — hands-on live labs. Engine: LL.renderLab in assets/js/player.js.
 * Each lab runs the pattern for real on small JavaScript objects that mirror the lesson's Java. */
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

  /* ======================= Singleton ======================= */
  LABS['singleton'] = {
    title: 'Three clients ask for the Config — how many objects exist?',
    goal: 'Call getInstance() from each client and change a setting. Then break the pattern: public constructor, or two threads racing.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var mode = L.select({ label: 'Config implementation', options: [['single', 'Singleton'], ['new', 'new Config()'], ['racy', 'Lazy, no lock']], value: 'single' });
      var inst = [], refs = [null, null, null], uid = 0, msg = 'Each client calls <code>Config.getInstance()</code>.';
      var lastMode = mode.value;
      function get(i, racing) {
        if (mode.value === 'new') { inst.push({ id: ++uid, theme: 'light' }); refs[i] = inst[inst.length - 1]; return; }
        if (!inst.length || (racing && mode.value === 'racy')) { inst.push({ id: ++uid, theme: 'light' }); }
        refs[i] = inst[0];
      }
      ['A', 'B', 'C'].forEach(function (n, i) {
        L.button('Client ' + n + ' gets Config', function () { get(i); msg = 'Client ' + n + ' now holds Config #' + refs[i].id + '.'; L.update(); });
      });
      L.button('A sets theme = dark', function () { if (!refs[0]) get(0); refs[0].theme = 'dark'; msg = 'Client A changed <b>its</b> Config #' + refs[0].id + '.'; L.update(); }, { primary: true });
      L.button('2 threads at once', function () {
        inst = []; refs = [null, null, null];
        if (mode.value === 'racy') { inst.push({ id: ++uid, theme: 'light' }); inst.push({ id: ++uid, theme: 'light' }); refs[0] = inst[0]; refs[1] = inst[1]; msg = 'Both threads saw <code>instance == null</code> before either assigned it — <b>two</b> "singletons"!'; }
        else { get(0); get(1); msg = mode.value === 'new' ? 'With a public constructor each thread makes its own.' : 'The synchronized / eager singleton still yields exactly one.'; }
        L.update();
      });
      var oN = L.out('Config objects'), oS = L.out('Clients agree?');
      L.on(function () {
        if (mode.value !== lastMode) { lastMode = mode.value; inst = []; refs = [null, null, null]; msg = 'Implementation switched — start again.'; }
        g.innerHTML = '';
        inst.forEach(function (o, k) {
          var x = 470, y = 30 + k * 64;
          if (k > 3) return;
          K.R(x, y, 300, 52, { f: purple, fo: 0.13, s: purple, sw: 2 });
          K.T(x + 14, y + 22, 'Config #' + o.id, { fs: 15, w: 800, mono: 1 });
          K.T(x + 14, y + 42, 'theme = ' + o.theme, { fs: 14, mono: 1, c: o.theme === 'dark' ? blue : MUTED });
        });
        if (inst.length > 4) K.T(620, 300, '+' + (inst.length - 4) + ' more objects', { a: 'middle', fs: 14, c: red });
        ['A', 'B', 'C'].forEach(function (n, i) {
          var y = 40 + i * 90, r = refs[i];
          K.R(40, y, 150, 56, { f: 'var(--surface)', s: 'var(--line-strong)' });
          K.T(115, y + 25, 'Client ' + n, { a: 'middle', fs: 15, w: 800 });
          K.T(115, y + 45, r ? 'sees theme ' + r.theme : 'no reference', { a: 'middle', fs: 14, c: r && r.theme === 'dark' ? blue : MUTED });
          if (r) { var k = inst.indexOf(r); if (k < 4) K.Ln(190, y + 28, 470, 56 + k * 64, { s: purple, sw: 2 }); }
        });
        var held = refs.filter(Boolean), agree = held.every(function (r) { return r === held[0]; });
        oN.set(inst.length, inst.length > 1 ? 'bad' : 'good'); oS.set(held.length < 2 ? '–' : agree ? 'yes' : 'no', agree ? 'good' : 'bad');
        L.say(msg + (inst.length > 1 ? ' Clients now disagree about settings — exactly the bug a singleton prevents.' : held.length > 1 ? ' Everyone shares <b>one</b> object, so a change by one client is seen by all.' : ''));
      });
    }
  };

  /* ======================= Observer ======================= */
  LABS['observer'] = {
    title: 'Change the temperature and watch subscribers get notified',
    goal: 'Subscribe or unsubscribe each display, then move the temperature. Only subscribers are told.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(), fx = K.G(); K.p = g;
      var temp = L.slider({ label: 'Station temperature', min: -10, max: 45, value: 22, fmt: function (v) { return v + ' °C'; } });
      var SUB = [['Phone app', blue], ['Wall display', green], ['Logger', purple], ['Heat alarm', red]];
      var subs = SUB.map(function (s, i) { return L.check({ label: 'subscribe ' + s[0], value: i < 3 }); });
      var oN = L.out('Notifications sent'), oS = L.out('Subscribers');
      var seen = SUB.map(function () { return null; }), sent = 0, last = temp.value, pk = [];
      L.on(function () {
        if (temp.value !== last) {
          last = temp.value;
          subs.forEach(function (s, i) { if (s.value) { sent++; pk.push({ i: i, t: 0, v: temp.value }); } });
        }
        draw();
      });
      function draw() {
        g.innerHTML = '';
        K.R(40, 120, 170, 90, { f: amber, fo: 0.15, s: amber, sw: 2 });
        K.T(125, 150, 'Station', { a: 'middle', fs: 15, w: 800 });
        K.T(125, 184, temp.value + ' °C', { a: 'middle', fs: 22, w: 800, mono: 1 });
        SUB.forEach(function (s, i) {
          var y = 30 + i * 72, on = subs[i].value;
          K.Ln(210, 165, 520, y + 28, { s: on ? s[1] : 'var(--line)', sw: on ? 2 : 1.5, d: on ? '' : '5 5' });
          K.R(520, y, 250, 56, { f: on ? s[1] : 'var(--surface)', fo: on ? 0.12 : 1, s: on ? s[1] : 'var(--line-strong)', sw: on ? 2 : 1 });
          K.T(536, y + 24, s[0], { fs: 15, w: 800, c: on ? 'var(--text)' : MUTED });
          var v = seen[i], txt = v === null ? 'no updates yet' : i === 3 ? (v >= 38 ? '🔔 ALARM at ' + v + ' °C' : 'quiet (' + v + ' °C)') : i === 2 ? 'logged ' + v + ' °C' : 'shows ' + v + ' °C';
          K.T(536, y + 44, on ? txt : 'unsubscribed — not told', { fs: 14, c: v !== null && v !== temp.value && on ? amber : MUTED });
        });
        oN.set(sent); oS.set(subs.filter(function (s) { return s.value; }).length);
        var stale = SUB.filter(function (s, i) { return !subs[i].value && seen[i] !== null && seen[i] !== temp.value; }).length;
        L.say(stale ? 'Unsubscribed displays keep their <b>old</b> value — the station no longer pushes to them.'
          : 'The station doesn\'t know what each subscriber does: it just calls <code>update(t)</code> on everyone in its list.');
      }
      L.loop(function (dt) {
        fx.innerHTML = '';
        pk = pk.filter(function (p) {
          p.t += dt * 2.2;
          if (p.t >= 1) { seen[p.i] = p.v; draw(); return false; }
          var y = 58 + p.i * 72; K.C(210 + 310 * p.t, 165 + (y - 165) * p.t, 7, { f: SUB[p.i][1], sw: 0, p: fx });
          return true;
        });
      });
    }
  };

  /* ======================= Strategy ======================= */
  LABS['strategy'] = {
    title: 'Swap the routing strategy at runtime',
    goal: 'Plan a trip and plug in a different strategy. The Navigator code stays the same; only the algorithm changes.',
    h: 300,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var km = L.slider({ label: 'Trip distance', min: 0.5, max: 30, step: 0.5, value: 6, fmt: function (v) { return v + ' km'; } });
      var traffic = L.slider({ label: 'Road traffic', min: 0, max: 100, value: 50, fmt: function (v) { return v + '%'; } });
      var st = L.select({ label: 'navigator.setStrategy(…)', options: [['car', 'new Car()'], ['bike', 'new Bike()'], ['walk', 'new Walk()']], value: 'car' });
      var oT = L.out('Time'), oC = L.out('Cost'), oE = L.out('CO₂'), oB = L.out('Fastest now');
      var S = {
        car: { n: 'Car', col: blue, t: function (d, tr) { return d / (45 * (1 - tr / 100 * 0.75)) * 60 + 6; }, c: function (d) { return d * 9; }, e: function (d) { return d * 170; } },
        bike: { n: 'Bike', col: green, t: function (d) { return d / 16 * 60 + 2; }, c: function () { return 0; }, e: function () { return 0; } },
        walk: { n: 'Walk', col: amber, t: function (d) { return d / 5 * 60; }, c: function () { return 0; }, e: function () { return 0; } }
      };
      L.on(function () {
        g.innerHTML = '';
        var d = km.value, tr = traffic.value, times = {};
        Object.keys(S).forEach(function (k) { times[k] = S[k].t(d, tr); });
        var mx = Math.max.apply(null, Object.keys(times).map(function (k) { return times[k]; }));
        K.R(24, 24, 220, 110, { f: purple, fo: 0.1, s: purple, sw: 2 });
        K.T(40, 52, 'Navigator', { fs: 16, w: 800, mono: 1, c: purple });
        K.T(40, 80, 'route = strategy', { fs: 14, mono: 1 }); K.T(40, 102, '   .build(trip);', { fs: 14, mono: 1 });
        K.T(40, 124, '(never changes)', { fs: 14, c: MUTED });
        Object.keys(S).forEach(function (k, i) {
          var s = S[k], y = 40 + i * 80, on = st.value === k, w = times[k] / mx * 280;
          K.Ln(244, 80, 300, y + 26, { s: on ? s.col : 'var(--line)', sw: on ? 3 : 1.5, d: on ? '' : '5 5' });
          K.R(300, y, 100, 52, { f: s.col, fo: on ? 0.25 : 0.07, s: s.col, sw: on ? 3 : 1 });
          K.T(350, y + 32, s.n, { a: 'middle', fs: 15, w: 800 });
          K.R(410, y + 14, w, 24, { f: s.col, fo: on ? 0.85 : 0.3, s: 'none', rx: 5 });
          K.T(416 + w, y + 32, Math.round(times[k]) + ' min', { fs: 14, w: 700 });
        });
        var best = Object.keys(times).sort(function (a, b) { return times[a] - times[b]; })[0], s = S[st.value];
        oT.set(Math.round(times[st.value]) + ' min'); oC.set('₹' + Math.round(s.c(d))); oE.set(Math.round(s.e(d)) + ' g');
        oB.set(S[best].n, best === st.value ? 'good' : 'warn');
        L.say(best === st.value ? '<b>' + s.n + '</b> is the fastest for ' + d + ' km at ' + tr + '% traffic. Change the trip and a different strategy may win.'
          : 'For ' + d + ' km at ' + tr + '% traffic, <b>' + S[best].n + '</b> would be faster — swap the strategy object; Navigator doesn\'t change a line.');
      });
    }
  };

  /* ======================= Decorator ======================= */
  LABS['decorator'] = {
    title: 'Wrap a coffee in decorators and follow cost() through the layers',
    goal: 'Add or remove wrappers. Each decorator adds to the cost of the object it wraps.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var D = [['Milk', 15, blue], ['Sugar', 5, amber], ['Whip', 20, purple], ['ExtraShot', 30, red]];
      var on = D.map(function (d, i) { return L.check({ label: 'new ' + d[0] + '(…)  +₹' + d[1], value: i < 2 }); });
      var oC = L.out('cost()'), oL = L.out('Layers'), oS = L.out('Subclasses otherwise');
      L.on(function () {
        g.innerHTML = '';
        var act = D.filter(function (d, i) { return on[i].value; }), n = act.length;
        var cx = 220, cy = 160;
        for (var k = n - 1; k >= 0; k--) {
          var r = 60 + (k + 1) * 30;
          K.R(cx - r, cy - r * 0.62, 2 * r, r * 1.24, { f: act[k][2], fo: 0.1, s: act[k][2], sw: 2, rx: 22 });
          K.T(cx - r + 12, cy - r * 0.62 + 20, act[k][0], { fs: 14, w: 800, c: act[k][2] });
        }
        K.R(cx - 60, cy - 30, 120, 60, { f: '#8A5A3C', fo: 0.85, s: 'none', rx: 14 });
        K.T(cx, cy + 6, 'Simple ₹80', { a: 'middle', fs: 14, w: 800, c: '#fff' });
        /* call trace */
        var x = 470, y = 40, total = 80;
        K.T(x, y, 'coffee.cost()', { fs: 15, w: 800, mono: 1 }); y += 28;
        for (var j = n - 1; j >= 0; j--) { K.T(x + (n - 1 - j) * 14, y, '→ ' + act[j][0] + '.cost()', { fs: 14, mono: 1, c: act[j][2] }); y += 22; }
        K.T(x + n * 14, y, '→ Simple.cost() = 80', { fs: 14, mono: 1, c: '#8A5A3C' }); y += 30;
        var acc = 80;
        act.forEach(function (d) { acc += d[1]; total = acc; K.T(x, y, '+' + d[1] + ' (' + d[0] + ') = ' + acc, { fs: 14, mono: 1 }); y += 22; });
        K.T(x, Math.min(300, y + 10), 'total ₹' + total, { fs: 17, w: 800, c: green });
        oC.set('₹' + total); oL.set(n); oS.set(Math.pow(2, D.length), 'bad');
        L.say(n ? 'Each wrapper implements <code>Coffee</code> too, so the caller can\'t tell how many layers there are. ' + n + ' layers, one call, ₹' + total + '.'
          : 'A plain coffee. Wrap it — no new subclass needed for each combination (that would take ' + Math.pow(2, D.length) + ').');
      });
    }
  };

  /* ======================= Command with undo ======================= */
  LABS['command'] = {
    title: 'Type, undo and redo with command objects',
    goal: 'Each button creates a Command, runs it and pushes it on the undo stack. Undo pops it and calls undo().',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var text = '', undo = [], redo = [], msg = 'Press a command button to edit the document.';
      function exec(cmd) { cmd.run(); undo.push(cmd); redo = []; msg = '<code>' + cmd.name + '</code> ran and went on the undo stack; the redo stack was cleared.'; L.update(); }
      function append(s) { return { name: 'Append("' + s + '")', run: function () { text += s; }, undo: function () { text = text.slice(0, -s.length); } }; }
      L.button('Append "Hello"', function () { exec(append('Hello')); });
      L.button('Append " world"', function () { exec(append(' world')); });
      L.button('Append "!"', function () { exec(append('!')); });
      L.button('Upper-case all', function () { var before; exec({ name: 'UpperCase()', run: function () { before = text; text = text.toUpperCase(); }, undo: function () { text = before; } }); });
      L.button('↶ Undo', function () { var c = undo.pop(); if (c) { c.undo(); redo.push(c); msg = 'Undo popped <code>' + c.name + '</code> and called its <b>undo()</b>.'; } else msg = 'Nothing to undo.'; L.update(); }, { primary: true });
      L.button('↷ Redo', function () { var c = redo.pop(); if (c) { c.run(); undo.push(c); msg = 'Redo ran <code>' + c.name + '</code> again.'; } else msg = 'Nothing to redo.'; L.update(); });
      var oU = L.out('Undo stack'), oR = L.out('Redo stack');
      L.on(function () {
        g.innerHTML = '';
        K.R(24, 24, 752, 62, { f: 'var(--surface)', s: 'var(--line-strong)' });
        K.T(40, 63, (text || '(empty document)').slice(0, 60) + (text ? '▍' : ''), { fs: 20, w: 700, mono: 1, c: text ? 'var(--text)' : MUTED });
        [[undo, 'Undo stack', 40, blue], [redo, 'Redo stack', 420, amber]].forEach(function (s) {
          K.T(s[2], 118, s[1], { fs: 15, w: 800, c: s[3] });
          K.Ln(s[2], 300, s[2] + 330, 300, { s: s[3], sw: 3 });
          s[0].slice(-5).forEach(function (c, i) {
            var y = 262 - i * 36;
            K.R(s[2], y, 330, 30, { f: s[3], fo: i === Math.min(4, s[0].length - 1) ? 0.3 : 0.12, s: s[3], rx: 6 });
            K.T(s[2] + 12, y + 20, c.name, { fs: 14, mono: 1, w: 700 });
          });
          if (s[0].length > 5) K.T(s[2] + 330, 118, '+' + (s[0].length - 5) + ' below', { a: 'end', fs: 14, c: MUTED });
          if (!s[0].length) K.T(s[2] + 165, 270, 'empty', { a: 'middle', fs: 14, c: MUTED });
        });
        oU.set(undo.length); oR.set(redo.length);
        L.say(msg);
      });
    }
  };

  /* ======================= Proxy (lazy loading) ======================= */
  LABS['proxy'] = {
    title: 'A gallery of 40 HD images: load all, or load through a proxy',
    goal: 'Scroll the gallery. With the proxy on, a cheap stand-in loads the real image only when it is first shown.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var useProxy = L.check({ label: 'Use ImageProxy (lazy + cached)', value: true });
      var scroll = L.slider({ label: 'Scroll position', min: 0, max: 32, value: 0, fmt: function (v) { return 'row ' + (Math.floor(v / 8) + 1); } });
      var oM = L.out('Memory used'), oS = L.out('Start-up time'), oL = L.out('Real images loaded'), oH = L.out('Cache hits');
      var loaded = {}, hits = 0, lastProxy = useProxy.value, MB = 4.5, MS = 60;
      L.on(function () {
        if (useProxy.value !== lastProxy) { lastProxy = useProxy.value; loaded = {}; hits = 0; }
        g.innerHTML = '';
        if (!useProxy.value) for (var a = 0; a < 40; a++) loaded[a] = true;
        var first = scroll.value, vis = [];
        for (var v = first; v < first + 8; v++) { vis.push(v); if (useProxy.value) { if (loaded[v]) hits++; else loaded[v] = true; } }
        for (var i = 0; i < 40; i++) {
          var x = 24 + (i % 10) * 54, y = 30 + Math.floor(i / 10) * 64, on = vis.indexOf(i) !== -1, ld = loaded[i];
          K.R(x, y, 48, 54, { f: ld ? teal : 'var(--surface)', fo: ld ? (on ? 0.85 : 0.35) : 1, s: on ? red : 'var(--line-strong)', sw: on ? 3 : 1, rx: 5 });
          K.T(x + 24, y + 33, ld ? 'HD' : 'stub', { a: 'middle', fs: 14, w: 700, c: ld ? '#fff' : MUTED });
        }
        K.T(24, 300, 'red outline = on screen · teal = real HD image in memory · "stub" = cheap proxy only', { fs: 14, c: MUTED });
        var n = Object.keys(loaded).length;
        var mem = n * MB, start = useProxy.value ? 8 * MS : 40 * MS;
        K.T(590, 50, 'Memory', { fs: 15, w: 800 });
        K.R(590, 64, 180, 22, { f: 'var(--surface-2)', s: 'none', rx: 11 }); K.R(590, 64, 180 * n / 40, 22, { f: n > 20 ? red : teal, s: 'none', rx: 11 });
        K.T(590, 112, mem.toFixed(0) + ' MB', { fs: 20, w: 800, mono: 1 });
        K.T(590, 160, 'Start-up', { fs: 15, w: 800 });
        K.T(590, 192, (start / 1000).toFixed(2) + ' s', { fs: 20, w: 800, mono: 1, c: start > 1000 ? red : green });
        oM.set(mem.toFixed(0) + ' MB', n > 20 ? 'bad' : 'good'); oS.set((start / 1000).toFixed(2) + ' s'); oL.set(n + ' / 40'); oH.set(useProxy.value ? hits : '–');
        L.say(useProxy.value ? 'The proxy has the same <code>Image</code> interface, so the gallery code didn\'t change — but only <b>' + n + '</b> real images were loaded, each once.'
          : 'Without a proxy all 40 images load up front: ' + (40 * MB) + ' MB and ' + (40 * MS / 1000).toFixed(1) + ' s before anything shows.');
      });
    }
  };

  /* ---- palette + arrow helpers for the labs below (colours only through L.color) ---- */
  function palE(L) { var o = {}; ['red', 'blue', 'amber', 'purple', 'teal', 'green'].forEach(function (n) { o[n] = L.color(n); }); return o; }
  function arrowE(L, K, x1, y1, x2, y2, col, dash) {
    K.Ln(x1, y1, x2, y2, { s: col, sw: 2, d: dash });
    var a = Math.atan2(y2 - y1, x2 - x1), s = 9;
    var p = 'M ' + x2 + ' ' + y2 + ' L ' + (x2 - s * Math.cos(a - 0.45)).toFixed(1) + ' ' + (y2 - s * Math.sin(a - 0.45)).toFixed(1) +
      ' L ' + (x2 - s * Math.cos(a + 0.45)).toFixed(1) + ' ' + (y2 - s * Math.sin(a + 0.45)).toFixed(1) + ' Z';
    K.P(p, { f: col, s: col, sw: 1 });
  }

  /* ======================= Factory ======================= */
  LABS['factory'] = {
    title: 'Ask the factory for a shape — then add a new kind',
    goal: 'Request shapes by name. Then register Triangle and compare one factory edit with editing every call site.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var type = L.select({ label: 'create(type)', options: [['circle', '"circle"'], ['square', '"square"'], ['triangle', '"triangle"'], ['hexagon', '"hexagon"']], value: 'circle' });
      var reg = L.check({ label: 'Triangle registered in the factory', value: false });
      var mode = L.select({ label: 'Client code uses', options: [['fac', 'ShapeFactory.create()'], ['new', 'new X() everywhere']], value: 'fac' });
      var sites = L.slider({ label: 'Places in the app that make shapes', min: 1, max: 30, step: 1, value: 8 });
      var built = [], errs = 0, last = null;
      function create() {
        var t = type.value, fac = mode.value === 'fac', known = t === 'circle' || t === 'square' || (t === 'triangle' && (reg.value || !fac));
        if (known) { built.push(t); built = built.slice(-12); last = { t: t, ok: 1, fac: fac }; } else { errs++; last = { t: t, ok: 0, fac: fac }; }
      }
      L.button('create(type)', function () { create(); L.update(); }, { primary: true });
      L.button('Clear', function () { built = []; errs = 0; last = null; L.update(); });
      create(); type.set('square'); create();
      var oB = L.out('Shapes built'), oE = L.out('Errors'), oA = L.out('Edits to add Triangle'), oK = L.out('Classes the client knows');
      var COL = { circle: 'blue', square: 'green', triangle: 'amber' };
      function shape(t, cx, cy, r) {
        var c = P[COL[t]];
        if (t === 'circle') return K.C(cx, cy, r, { f: c, s: c, sw: 0 });
        if (t === 'square') return K.R(cx - r, cy - r, 2 * r, 2 * r, { f: c, s: c, rx: 3 });
        return K.P('M ' + cx + ' ' + (cy - r * 1.1) + ' L ' + (cx + r * 1.1) + ' ' + (cy + r * 0.9) + ' L ' + (cx - r * 1.1) + ' ' + (cy + r * 0.9) + ' Z', { f: c, s: c, fo: 1 });
      }
      L.on(function () {
        g.innerHTML = '';
        var fac = mode.value === 'fac', n = sites.value;
        K.R(24, 20, 200, 120, { f: 'var(--surface)', s: P.blue, sw: 2 });
        K.T(40, 46, 'Client', { fs: 15, w: 800, c: P.blue });
        K.T(40, 76, fac ? 'Shape s =' : 'Shape s = new', { fs: 14, mono: 1 });
        K.T(40, 100, fac ? 'create("' + type.value + '")' : (type.value.charAt(0).toUpperCase() + type.value.slice(1)) + '();', { fs: 14, mono: 1, w: 700 });
        K.T(40, 126, '× ' + n + ' call sites', { fs: 14, c: 'var(--muted)' });
        arrowE(L, K, 226, 80, 272, 80, 'var(--muted)');
        K.R(274, 20, 240, 190, { f: P.purple, fo: fac ? 0.1 : 0.03, s: fac ? P.purple : 'var(--line)', sw: 2 });
        K.T(290, 46, 'ShapeFactory', { fs: 15, w: 800, mono: 1, c: fac ? P.purple : 'var(--muted)' });
        var cases = [['circle', 'new Circle()'], ['square', 'new Square()']].concat(reg.value ? [['triangle', 'new Triangle()']] : []).concat([['default', 'throw IAE']]);
        cases.forEach(function (c, i) {
          var hit = fac && last && last.fac && (c[0] === last.t || (c[0] === 'default' && !last.ok)), y = 76 + i * 30;
          if (hit) K.R(282, y - 19, 224, 26, { f: last.ok ? P.green : P.red, fo: 0.18, s: 'none', rx: 6 });
          K.T(290, y, (c[0] === 'default' ? 'default' : '"' + c[0] + '"') + ' → ' + c[1], { fs: 14, mono: 1, c: c[0] === 'triangle' ? P.amber : 'var(--text)' });
        });
        if (!fac) K.T(394, 236, 'bypassed: client calls new itself', { a: 'middle', fs: 14, c: P.red });
        K.T(540, 40, 'Objects built', { fs: 15, w: 800 });
        built.forEach(function (t, i) { shape(t, 566 + (i % 4) * 56, 82 + Math.floor(i / 4) * 62, 20); });
        if (!built.length) K.T(540, 80, '(none)', { fs: 14, c: 'var(--muted)' });
        if (last && !last.ok) K.T(24, 290, last.fac ? '✗ IllegalArgumentException: unknown shape "' + last.t + '"' : '✗ javac: cannot find symbol: class ' + last.t.charAt(0).toUpperCase() + last.t.slice(1), { fs: 15, w: 700, c: P.red });
        else if (last) K.T(24, 290, '✓ create("' + last.t + '") returned a ' + last.t.charAt(0).toUpperCase() + last.t.slice(1) + ' — the client only sees Shape', { fs: 15, w: 700, c: P.green });
        var edits = fac ? 1 : n;
        oB.set(built.length, built.length ? 'good' : ''); oE.set(errs, errs ? 'bad' : '');
        oA.set(fac ? '1 file' : edits + ' sites', fac ? 'good' : 'bad');
        oK.set(fac ? '1: Shape' : (reg.value ? 3 : 2) + ' concrete', fac ? 'good' : 'warn');
        L.say(last && !last.ok && !last.fac ? 'There is no Hexagon class, so every call site that names it fails to compile. With a factory, unknown names are rejected in <b>one</b> place.' : last && !last.ok ? (last.t === 'triangle' ? 'The factory has no case for "triangle" yet. Tick <b>Triangle registered</b> — one edit, in one place.' : 'Unknown names fail loudly in <b>one</b> place instead of creating a half-built object.')
          : fac ? 'Callers ask for <b>what</b> they need; only the factory knows <b>which class</b> to build. Adding Triangle touches 1 file.'
            : 'Without a factory every one of the ' + n + ' call sites names a concrete class — adding Triangle or renaming Circle means ' + n + ' edits.');
      });
    }
  };

  /* ======================= Adapter ======================= */
  LABS['adapter'] = {
    title: 'Charge an old phone from a USB-C port',
    goal: 'Pick a device and plug it in with or without an adapter. The client only knows chargeUsbC(); the adapter translates the call.',
    h: 310,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var dev = L.select({ label: 'Device', options: [['new', 'NewPhone'], ['old', 'OldPhone'], ['cam', 'Camera']], value: 'old' });
      var ad = L.check({ label: 'Plug in through an adapter', value: true });
      var min = L.slider({ label: 'Charging time', min: 0, max: 120, step: 5, value: 30, fmt: function (v) { return v + ' min'; } });
      var D = {
        new: { n: 'NewPhone', m: 'chargeUsbC()', port: 'USB-C', w: 18, wh: 15, native: 1 },
        old: { n: 'OldPhone', m: 'chargeMicro()', port: 'micro-USB', w: 5, wh: 6, native: 0, A: 'MicroAdapter' },
        cam: { n: 'Camera', m: 'chargeMini()', port: 'mini-USB', w: 2.5, wh: 4, native: 0, A: 'MiniAdapter' }
      };
      var oC = L.out('Call reaches device?'), oB = L.out('Battery'), oF = L.out('Time to full'), oN = L.out('Classes added');
      L.on(function () {
        g.innerHTML = '';
        var d = D[dev.value], via = !d.native && ad.value, works = d.native || via;
        var pct = works ? Math.min(100, d.w * min.value / 60 / d.wh * 100) : 0, full = d.wh / d.w * 60;
        /* client */
        K.R(24, 40, 200, 110, { f: P.blue, fo: 0.08, s: P.blue, sw: 2 });
        K.T(40, 66, 'Client', { fs: 15, w: 800, c: P.blue });
        K.T(40, 92, 'UsbC port = …;', { fs: 14, mono: 1 });
        K.T(40, 116, 'port.chargeUsbC();', { fs: 14, mono: 1, w: 700 });
        K.T(40, 140, 'knows only UsbC', { fs: 14, c: 'var(--muted)' });
        /* adapter (or gap) */
        if (via) {
          arrowE(L, K, 226, 95, 286, 95, P.green);
          K.R(288, 50, 220, 90, { f: P.amber, fo: 0.12, s: P.amber, sw: 2.5 });
          K.T(304, 76, d.A, { fs: 15, w: 800, mono: 1, c: P.amber });
          K.T(304, 100, 'chargeUsbC() {', { fs: 14, mono: 1 });
          K.T(318, 124, 'phone.' + d.m + ' }', { fs: 14, mono: 1, w: 700 });
          arrowE(L, K, 510, 95, 566, 95, P.green);
        } else if (d.native) {
          arrowE(L, K, 226, 95, 566, 95, P.green);
          K.T(396, 84, 'direct: same interface', { a: 'middle', fs: 14, c: P.green });
        } else {
          arrowE(L, K, 226, 95, 380, 95, P.red);
          K.T(396, 70, '✗', { a: 'middle', fs: 22, w: 800, c: P.red });
          K.T(396, 124, d.n + ' has no chargeUsbC()', { a: 'middle', fs: 14, w: 700, c: P.red });
        }
        /* device */
        K.R(568, 30, 208, 220, { f: 'var(--surface)', s: works ? P.green : 'var(--line-strong)', sw: 2 });
        K.T(584, 56, d.n + (d.native ? '' : ' (legacy)'), { fs: 15, w: 800 });
        K.T(584, 80, d.m, { fs: 14, mono: 1, c: 'var(--muted)' });
        K.T(584, 102, d.port + ' · ' + d.w + ' W · ' + d.wh + ' Wh', { fs: 14, c: 'var(--muted)' });
        K.R(620, 120, 104, 110, { f: 'var(--surface)', s: 'var(--line-strong)', sw: 2, rx: 10 });
        var bh = 102 * pct / 100;
        K.R(624, 226 - bh, 96, bh, { f: pct >= 100 ? P.green : pct > 30 ? P.teal : P.amber, s: 'none', rx: 6 });
        K.T(672, 182, Math.round(pct) + '%', { a: 'middle', fs: 18, w: 800 });
        K.T(24, 290, works ? (via ? '✓ chargeUsbC() → ' + d.A + ' → ' + d.m + ' — neither side was changed' : '✓ NewPhone already speaks UsbC — no adapter needed')
          : '✗ type error: ' + d.n + ' cannot be used as UsbC', { fs: 15, w: 700, c: works ? P.green : P.red });
        oC.set(works ? 'yes' : 'no', works ? 'good' : 'bad');
        oB.set(Math.round(pct) + '%', pct >= 100 ? 'good' : pct ? '' : 'bad');
        oF.set(works ? Math.round(full) + ' min' : '–');
        oN.set(via ? '1 adapter' : '0', 'good');
        L.say(!works ? 'The client expects <code>chargeUsbC()</code>; ' + d.n + ' only has <code>' + d.m + '</code>. You can\'t edit either — so write an <b>adapter</b>.'
          : via ? 'The adapter <b>implements UsbC</b> and wraps the ' + d.n + ': one call is translated into the other. ' + d.w + ' W into ' + d.wh + ' Wh → full in ' + Math.round(full) + ' min.'
            : 'Same interface on both sides — plug it straight in. Adapters are only for mismatches.');
      });
    }
  };

  /* ======================= Dependency injection ======================= */
  LABS['dependency-injection'] = {
    title: 'Run the OrderService test suite — real mailer or injected fake?',
    goal: 'Choose how OrderService gets its Mailer, then run the tests. Count the time, and the real customers you emailed by accident.',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var wire = L.select({ label: 'OrderService gets its Mailer by', options: [['hard', 'new SmtpMailer() inside'], ['inject', 'constructor injection']], value: 'hard' });
      var which = L.select({ label: 'Injected in the test', options: [['fake', 'FakeMailer'], ['smtp', 'SmtpMailer']], value: 'fake' });
      var n = L.slider({ label: 'Orders placed in the test', min: 1, max: 50, step: 1, value: 10 });
      var net = L.check({ label: 'Mail server reachable', value: true });
      var runs = [], last = null;
      function run() {
        var m = wire.value === 'hard' ? 'smtp' : which.value, r = { m: m, n: n.value };
        if (m === 'smtp') {
          if (!net.value) { r.ms = 5000; r.sent = 0; r.res = 'error'; r.why = 'MailException: connect timed out'; }
          else { r.ms = n.value * 250; r.sent = n.value; r.res = 'pass'; r.why = 'passed — but sent real emails'; }
        } else { r.ms = n.value * 0.05; r.sent = 0; r.res = 'pass'; r.why = 'assert fake.sent == ' + n.value + ' ✓'; }
        last = r; runs.unshift(r); runs = runs.slice(0, 4);
      }
      L.button('Run tests', function () { run(); L.update(); }, { primary: true });
      L.button('Clear history', function () { runs = []; last = null; L.update(); });
      run();
      var oT = L.out('Test time'), oS = L.out('Real emails sent'), oR = L.out('Result');
      function fmt(ms) { return ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : ms >= 1 ? Math.round(ms) + ' ms' : ms.toFixed(2) + ' ms'; }
      L.on(function () {
        g.innerHTML = '';
        var hard = wire.value === 'hard', m = hard ? 'smtp' : which.value;
        L.panel.querySelectorAll('.lab-f')[1].style.opacity = hard ? 0.45 : 1;
        /* composition root → service → mailer */
        if (!hard) {
          K.R(24, 30, 190, 90, { f: P.purple, fo: 0.08, s: P.purple, sw: 2 });
          K.T(40, 56, 'Test setup', { fs: 15, w: 800, c: P.purple });
          K.T(40, 82, 'new OrderService(', { fs: 14, mono: 1 });
          K.T(52, 104, (m === 'fake' ? 'fake' : 'smtp') + ')', { fs: 14, mono: 1, w: 700 });
          arrowE(L, K, 216, 75, 248, 75, P.purple);
        }
        K.R(250, 30, 270, 90, { f: P.blue, fo: 0.08, s: P.blue, sw: 2 });
        K.T(264, 56, 'OrderService', { fs: 15, w: 800, mono: 1, c: P.blue });
        K.T(264, 82, hard ? 'mailer = new SmtpMailer()' : 'mailer = (injected)', { fs: 14, mono: 1, c: hard ? P.red : P.green });
        K.T(264, 106, 'place(order) → mailer.send()', { fs: 14, mono: 1 });
        arrowE(L, K, 522, 75, 562, 75, m === 'smtp' ? P.red : P.green);
        K.R(564, 30, 212, 90, { f: m === 'smtp' ? P.red : P.green, fo: 0.08, s: m === 'smtp' ? P.red : P.green, sw: 2 });
        K.T(578, 56, m === 'smtp' ? 'SmtpMailer' : 'FakeMailer', { fs: 15, w: 800, mono: 1 });
        K.T(578, 82, m === 'smtp' ? 'network · ~250 ms / send' : 'in memory · counts sends', { fs: 14, c: 'var(--muted)' });
        K.T(578, 106, m === 'smtp' ? (net.value ? 'server: up' : 'server: down') : 'sent = ' + (last && last.m === 'fake' ? last.n : 0), { fs: 14, mono: 1, c: m === 'smtp' && !net.value ? P.red : 'var(--text)' });
        K.T(24, 162, 'Recent test runs', { fs: 15, w: 800 });
        var max = Math.max.apply(null, runs.map(function (r) { return r.ms; }).concat([1]));
        runs.forEach(function (r, i) {
          var y = 178 + i * 32, w = Math.max(3, 300 * Math.log10(1 + r.ms) / Math.log10(1 + Math.max(max, 5000)));
          var col = r.res === 'error' ? P.red : r.sent ? P.amber : P.green;
          K.T(24, y + 18, (r.m === 'smtp' ? 'Smtp' : 'Fake') + ' × ' + r.n, { fs: 14, mono: 1 });
          K.R(150, y + 4, w, 18, { f: col, s: 'none', rx: 4, fo: 0.85 });
          K.T(160 + w, y + 18, fmt(r.ms) + ' · ' + r.why, { fs: 14, c: col });
        });
        if (!runs.length) K.T(24, 196, 'press Run tests', { fs: 14, c: 'var(--muted)' });
        oT.set(last ? fmt(last.ms) : '–', !last ? '' : last.ms > 1000 ? 'bad' : last.ms > 50 ? 'warn' : 'good');
        oS.set(last ? last.sent : '–', !last ? '' : last.sent ? 'bad' : 'good');
        oR.set(last ? last.res : '–', !last ? '' : last.res === 'error' ? 'bad' : last.sent ? 'warn' : 'good');
        L.say(hard ? 'OrderService <b>builds</b> its own SmtpMailer, so every test hits the network' + (net.value ? ' and emails real customers.' : ' — and the server is down, so the test fails for a reason unrelated to the code.') + ' Switch to injection.'
          : m === 'fake' ? 'The dependency is <b>injected</b>: the test passes a FakeMailer — no network, no emails, ' + fmt(n.value * 0.05) + ' for ' + n.value + ' orders, and it can assert what was sent.'
            : 'Injection makes the choice explicit: production wiring passes SmtpMailer, tests pass a fake. Same OrderService code either way.');
      });
    }
  };
})();
