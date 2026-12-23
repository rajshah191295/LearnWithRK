/* Behaviour track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Simulations are deliberately simple, labelled models of the ideas taught in each scene. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---- small local drawing kit (theme-aware: colours via CSS variables) ---- */
  function kit(L) {
    var k = {};
    k.el = function (tag, a, p, st) { var e = L.svg(tag, a || {}, p == null ? undefined : p); if (st) e.setAttribute('style', st); return e; };
    k.g = function (p) { return L.svg('g', {}, p); };
    k.t = function (x, y, s, o) {
      o = o || {};
      var e = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'start', 'font-size': o.s || 15, 'font-weight': o.w || 400 }, o.p);
      e.textContent = s;
      if (o.f) e.style.fill = o.f; else if (o.dim) e.style.fill = 'var(--muted)';
      return e;
    };
    k.wrap = function (e, s, max, lh) {
      while (e.firstChild) e.removeChild(e.firstChild);
      var words = String(s).split(' '), line = '', lines = [];
      words.forEach(function (w) { if ((line + ' ' + w).trim().length > max && line) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); });
      if (line) lines.push(line);
      lines.forEach(function (ln, i) { var ts = L.svg('tspan', { x: e.getAttribute('x'), dy: i ? (lh || 20) : 0 }, e); ts.textContent = ln; });
      return lines.length;
    };
    k.box = function (x, y, w, h, o, p) {
      o = o || {};
      return k.el('rect', { x: x, y: y, width: w, height: h, rx: o.rx === undefined ? 10 : o.rx }, p,
        'fill:' + (o.fill || 'var(--surface)') + ';stroke:' + (o.stroke || 'var(--line)') + ';stroke-width:' + (o.sw || 1.5) + (o.op !== undefined ? ';fill-opacity:' + o.op : ''));
    };
    k.line = function (x1, y1, x2, y2, col, w, p, dash) {
      return k.el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'stroke-width': w || 2, 'stroke-dasharray': dash || '' }, p, 'stroke:' + (col || 'var(--line-strong)'));
    };
    k.clear = function (g) { while (g.firstChild) g.removeChild(g.firstChild); };
    k.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    k.pct = function (v) { return Math.round(v * 100) + '%'; };
    /* simple line chart frame: returns {sx, sy, g} */
    k.chart = function (x, y, w, h, xmax, ymax, xl, yl) {
      var g = k.g();
      k.line(x, y + h, x + w, y + h, 'var(--muted)', 1.5, g);
      k.line(x, y, x, y + h, 'var(--muted)', 1.5, g);
      if (xl) k.t(x + w, y + h + 22, xl, { a: 'end', dim: 1, s: 14, p: g });
      if (yl) k.t(x + 6, y - 8, yl, { dim: 1, s: 14, p: g });
      return { g: g, sx: function (v) { return x + v / xmax * w; }, sy: function (v) { return y + h - v / ymax * h; } };
    };
    return k;
  }
  var C = { red: '#D3261F', blue: '#3B7DD8', amber: '#E8962E', purple: '#9B5FC0', teal: '#0FA38F', green: '#2E9E4F' };

  /* ======================= Maslow: needs sliders ======================= */
  LABS['maslow-needs'] = {
    title: 'Which need grabs your attention?',
    goal: 'Set how well each need is met. Then hit “Lose job” and watch attention drop to the level under threat.',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var NAMES = ['Physiological', 'Safety', 'Love & belonging', 'Esteem', 'Self-actualization'];
      var EX = ['food, water, sleep', 'home, income, health', 'friends, family', 'respect, achievement', 'growth, purpose'];
      var COL = [C.red, C.amber, C.teal, C.blue, C.purple];
      var AX = 250, TOP = 24, BASE = 320, HALF = 230;
      var wAt = function (y) { return HALF * (y - TOP) / (BASE - TOP); };
      var bands = [], labels = [];
      for (var i = 0; i < 5; i++) {
        var yb = BASE - i * (BASE - TOP) / 5, yt = BASE - (i + 1) * (BASE - TOP) / 5;
        var d = 'M' + (AX - wAt(yb)) + ' ' + yb + 'L' + (AX + wAt(yb)) + ' ' + yb + 'L' + (AX + wAt(yt)) + ' ' + yt + 'L' + (AX - wAt(yt)) + ' ' + yt + 'Z';
        bands.push(k.el('path', { d: d, 'stroke-width': 2 }, null, 'fill:' + COL[i] + ';stroke:var(--surface)'));
        labels.push(k.t(AX, (yb + yt) / 2 + 5, '', { a: 'middle', s: i === 4 ? 14 : 15, w: 700, f: '#fff' }));
      }
      var focusRing = k.el('path', { 'stroke-width': 4, fill: 'none' }, null, 'stroke:var(--text)');
      var arrow = k.t(0, 0, '◀ attention', { w: 700, s: 16, f: C.red });
      var head = k.t(520, 60, 'Attention now', { dim: 1, s: 14 });
      var focusT = k.t(520, 92, '', { w: 800, s: 24 });
      var exT = k.t(520, 120, '', { dim: 1, s: 15 });
      var noteT = k.t(520, 170, '', { s: 15 });
      var sl = NAMES.map(function (n, i) { return L.slider({ label: n, min: 0, max: 100, step: 5, value: [90, 85, 70, 60, 40][i], fmt: function (v) { return v + '%'; } }); });
      L.button('Lose job', function () { sl[1].set(20); L.update(); });
      L.button('All met', function () { sl.forEach(function (s) { s.set(85); }); L.update(); });
      L.button('Reset', function () { [90, 85, 70, 60, 40].forEach(function (v, i) { sl[i].set(v); }); L.update(); });
      var oF = L.out('Focus level'), oH = L.out('Highest level met');
      L.on(function () {
        var v = sl.map(function (s) { return s.value; });
        var focus = 4;
        for (var i = 0; i < 5; i++) if (v[i] < 60) { focus = i; break; }
        var high = -1;
        for (i = 0; i < 5; i++) { if (v[i] >= 60) high = i; else break; }
        bands.forEach(function (b, i) { b.style.fillOpacity = 0.18 + 0.82 * v[i] / 100; });
        labels.forEach(function (t, i) { t.textContent = (i === 4 ? 'Self-actual.' : NAMES[i]) + ' ' + v[i] + '%'; t.style.fill = v[i] < 45 ? 'var(--text)' : '#fff'; });
        focusRing.setAttribute('d', bands[focus].getAttribute('d'));
        var yb = BASE - focus * (BASE - TOP) / 5, yt = BASE - (focus + 1) * (BASE - TOP) / 5;
        arrow.setAttribute('x', AX + wAt(yb) + 10); arrow.setAttribute('y', (yb + yt) / 2 + 6);
        focusT.textContent = NAMES[focus]; focusT.style.fill = COL[focus];
        exT.textContent = EX[focus];
        oF.set(NAMES[focus], focus < 2 && v.slice(focus + 1).some(function (x) { return x >= 60; }) ? 'bad' : '');
        oH.set(high < 0 ? 'none' : NAMES[high]);
        var higherOk = v.slice(focus + 1).filter(function (x) { return x >= 60; }).length;
        k.wrap(noteT, focus === 4 && v[4] >= 60 ? 'Every level is met — energy is free for growth and purpose.' :
          higherOk ? 'Higher needs are met, yet ' + NAMES[focus].toLowerCase() + ' is under threat — attention drops back to it.' :
          'The lowest unmet need pulls attention first.', 30, 21);
        L.say(focus < 4 && higherOk
          ? '<b>' + NAMES[focus] + '</b> is threatened, so it takes over — even with ' + higherOk + ' higher level' + (higherOk > 1 ? 's' : '') + ' met. Later research: needs overlap, so treat this as a lens, not a strict ladder.'
          : 'Attention goes to the lowest need that is not met (below 60% here). Try <b>Lose job</b>.');
      });
    }
  };

  /* ======================= Habit loop: build a new routine ======================= */
  LABS['habit-loop'] = {
    title: 'Swap a routine and watch it become automatic',
    goal: 'Keep the cue (phone buzz) and reward, swap the routine for “jot it down”. Turn on the four laws and advance the days.',
    h: 340,
    build: function (L) {
      var k = kit(L), rnd = L.rand(7);
      var NODES = [['Cue', 'phone buzzes'], ['Craving', '“who is it?”'], ['Response', ''], ['Reward', 'news + novelty']];
      var CX = 195, CY = 170, R = 100, nodeEls = [], resp;
      k.el('circle', { cx: CX, cy: CY, r: R, fill: 'none', 'stroke-width': 3, 'stroke-dasharray': '6 6' }, null, 'stroke:var(--line-strong)');
      NODES.forEach(function (n, i) {
        var a = -Math.PI / 2 + i * Math.PI / 2, x = CX + R * Math.cos(a), y = CY + R * Math.sin(a);
        nodeEls.push(k.box(x - 62, y - 26, 124, 52, { fill: 'var(--surface)', stroke: [C.blue, C.purple, C.teal, C.amber][i], sw: 2.5, rx: 14 }));
        k.t(x, y - 4, n[0], { a: 'middle', w: 800, s: 15 });
        var sub = k.t(x, y + 15, n[1], { a: 'middle', dim: 1, s: 13.5 });
        if (i === 2) resp = sub;
      });
      var runner = k.el('circle', { r: 9 }, null, 'fill:' + C.red);
      var ch = k.chart(380, 40, 390, 230, 90, 1, 'days', 'automaticity');
      [0.5, 1].forEach(function (v) { k.line(380, ch.sy(v), 770, ch.sy(v), 'var(--line)', 1, ch.g, '4 4'); k.t(374, ch.sy(v) + 5, k.pct(v), { a: 'end', dim: 1, s: 13, p: ch.g }); });
      var pNew = k.el('path', { fill: 'none', 'stroke-width': 3 }, null, 'stroke:' + C.teal);
      var pOld = k.el('path', { fill: 'none', 'stroke-width': 3, 'stroke-dasharray': '7 5' }, null, 'stroke:' + C.red);
      k.t(390, 300, '— new routine', { s: 14, f: C.teal, w: 700 });
      k.t(540, 300, '- - old routine pull', { s: 14, f: C.red, w: 700 });
      var laws = ['Make it obvious', 'Make it attractive', 'Make it easy', 'Make it satisfying'].map(function (n) { return L.check({ label: n, value: false }); });
      var st;
      function reset() { st = { day: 0, nw: 0, old: 0.9, done: 0, streak: 0, hN: [0], hO: [0.9] }; rnd = L.rand(7); }
      reset();
      var K = 1 - Math.pow(0.05, 1 / 66); /* ~66 repetitions to reach 95% */
      function step() {
        if (st.day >= 90) return;
        var on = laws.filter(function (t) { return t.value; }).length;
        var p = Math.min(0.97, 0.2 + 0.15 * on + 0.5 * st.nw);
        if (rnd() < p) { st.nw += (1 - st.nw) * K; st.old *= 0.975; st.done++; st.streak++; }
        else { st.old += (1 - st.old) * 0.03; st.streak = 0; }
        st.day++; st.hN.push(st.nw); st.hO.push(st.old);
      }
      L.button('+1 day', function () { step(); L.update(); }, { primary: true });
      L.button('+1 week', function () { for (var i = 0; i < 7; i++) step(); L.update(); });
      L.button('+30 days', function () { for (var i = 0; i < 30; i++) step(); L.update(); });
      L.button('Reset', function () { reset(); L.update(); });
      var oD = L.out('Day'), oA = L.out('Automaticity'), oO = L.out('Old pull'), oS = L.out('Streak');
      var ang = 0;
      L.loop(function (dt) {
        ang += dt * (0.6 + 2.4 * st.nw);
        runner.setAttribute('cx', CX + R * Math.cos(ang - Math.PI / 2)); runner.setAttribute('cy', CY + R * Math.sin(ang - Math.PI / 2));
      });
      L.on(function () {
        var path = function (h) { return h.map(function (v, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(v).toFixed(1); }).join(''); };
        pNew.setAttribute('d', path(st.hN)); pOld.setAttribute('d', path(st.hO));
        resp.textContent = st.nw > st.old ? 'jot it down' : 'check the phone';
        resp.style.fill = st.nw > st.old ? C.teal : C.red;
        var on = laws.filter(function (t) { return t.value; }).length;
        oD.set(st.day + ' / 90'); oA.set(k.pct(st.nw), st.nw > 0.8 ? 'good' : ''); oO.set(k.pct(st.old), st.old > 0.6 ? 'bad' : ''); oS.set(st.streak + ' d');
        L.say(st.day === 0 ? 'Each day the new routine is tried with a chance that rises with every law you switch on (' + on + '/4 now). Illustrative model.'
          : st.nw > 0.9 ? 'After <b>' + st.done + '</b> repetitions the new routine runs on autopilot — the dot loops fast. (One study: median ~66 days, wide range.)'
          : 'Day ' + st.day + ': done ' + st.done + ' times. Each repetition strengthens the link; missed days feed the old routine. Laws on: <b>' + on + '/4</b>.');
      });
    }
  };

  /* ======================= Confirmation bias ======================= */
  LABS['cognitive-biases'] = {
    title: 'Confirmation bias: filter the evidence, fool yourself',
    goal: 'The evidence is split 50/50. Let it all in, then switch on “block evidence against” and watch belief climb anyway.',
    h: 330,
    build: function (L) {
      var k = kit(L), rnd;
      var cardsG = k.g();
      var ch = k.chart(60, 168, 470, 122, 30, 1, 'pieces of evidence', 'belief the claim is true');
      k.line(60, ch.sy(0.5), 530, ch.sy(0.5), 'var(--line-strong)', 1, ch.g, '4 4');
      k.t(536, ch.sy(0.5) + 5, '50%', { dim: 1, s: 13 });
      var path = k.el('path', { fill: 'none', 'stroke-width': 3 }, null, 'stroke:' + C.purple);
      k.box(600, 40, 170, 250, { rx: 14 });
      k.t(685, 66, 'Belief', { a: 'middle', dim: 1, s: 14 });
      k.box(660, 80, 50, 180, { rx: 8, fill: 'var(--surface-2)' });
      var fill = k.el('rect', { x: 660, width: 50, rx: 8 }, null, 'fill:' + C.purple);
      var bT = k.t(685, 284, '', { a: 'middle', w: 800, s: 18 });
      var block = L.check({ label: 'Block evidence against', value: false });
      var seek = L.check({ label: 'Debias: seek the strongest counter-case', value: false });
      var st;
      function reset() { rnd = L.rand(11); st = { lo: 0.4, hist: [], cards: [], f: 0, a: 0, fi: 0, ai: 0 }; st.hist.push(1 / (1 + Math.exp(-st.lo))); }
      reset();
      function next() {
        if (st.cards.length >= 30) return;
        var forIt = rnd() < 0.5, blocked = !forIt && block.value && !seek.value;
        if (forIt) { st.f++; st.lo += 0.35; st.fi++; }
        else { st.a++; if (!blocked) { st.lo -= seek.value ? 0.45 : 0.35; st.ai++; } }
        st.cards.push({ forIt: forIt, blocked: blocked });
        st.hist.push(1 / (1 + Math.exp(-st.lo)));
      }
      L.button('Next evidence', function () { next(); L.update(); }, { primary: true });
      L.button('+10', function () { for (var i = 0; i < 10; i++) next(); L.update(); });
      L.button('Reset', function () { reset(); L.update(); });
      var oS = L.out('Seen for / against'), oI = L.out('Let in for / against'), oB = L.out('Belief');
      L.on(function () {
        k.clear(cardsG);
        k.t(60, 30, 'Latest evidence', { dim: 1, s: 14, p: cardsG });
        st.cards.slice(-8).forEach(function (c, i) {
          var x = 60 + i * 60;
          k.box(x, 44, 52, 62, { rx: 8, fill: c.forIt ? C.teal : C.red, stroke: 'transparent', op: c.blocked ? 0.25 : 1 }, cardsG);
          k.t(x + 26, 82, c.forIt ? 'for' : 'vs', { a: 'middle', w: 800, s: 15, f: '#fff', p: cardsG });
          if (c.blocked) k.t(x + 26, 124, 'blocked', { a: 'middle', s: 13, f: C.red, w: 700, p: cardsG });
        });
        path.setAttribute('d', st.hist.map(function (v, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(v).toFixed(1); }).join(''));
        var b = st.hist[st.hist.length - 1];
        fill.setAttribute('y', 80 + 180 * (1 - b)); fill.setAttribute('height', 180 * b);
        bT.textContent = k.pct(b);
        oS.set(st.f + ' / ' + st.a); oI.set(st.fi + ' / ' + st.ai, st.ai < st.a ? 'bad' : ''); oB.set(k.pct(b), b > 0.85 ? 'bad' : '');
        L.say(!st.cards.length ? 'Belief starts slightly in favour. Add evidence — about half of it is for, half against.'
          : st.ai < st.a ? 'You saw a split (' + st.f + ' for, ' + st.a + ' against) but only let in ' + st.ai + ' against — so belief <b>grows stronger</b> on mixed evidence. That is confirmation bias.'
          : 'All evidence counted: belief hovers where the evidence points. Seeking the strongest counter-case keeps you honest.');
      });
    }
  };

  /* ======================= System 1 vs 2: CRT puzzles ======================= */
  LABS['two-systems'] = {
    title: 'Beat your fast brain: three trick questions',
    goal: 'Take the gut answer, then slide to check it. The fast answer feels right — System 2 has to verify.',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var P = {
        bat: { q: 'A bat and a ball cost $1.10. The bat costs $1.00 more than the ball. How much is the ball?', min: 0, max: 20, step: 1, gut: 10, ok: 5, fmt: function (v) { return v + '¢'; } },
        mach: { q: '5 machines take 5 minutes to make 5 widgets. How long would 100 machines take to make 100 widgets?', min: 1, max: 100, step: 1, gut: 100, ok: 5, fmt: function (v) { return v + ' min'; } },
        lily: { q: 'Lily pads double in area every day. They cover the lake on day 48. On which day is it half covered?', min: 1, max: 48, step: 1, gut: 24, ok: 47, fmt: function (v) { return 'day ' + v; } }
      };
      var cur = 'bat';
      var qT = k.t(30, 36, '', { w: 700, s: 17 });
      var vis = k.g();
      var pick = L.select({ label: 'Puzzle', options: [['bat', 'Bat & ball'], ['mach', 'Machines'], ['lily', 'Lily pads']], value: 'bat' });
      var ans = L.slider({ label: 'Your answer', min: 0, max: 20, step: 1, value: 10, fmt: function (v) { return P[cur].fmt(v); } });
      L.button('Gut answer', function () { ans.set(P[cur].gut); L.update(); });
      var oA = L.out('Your answer'), oV = L.out('Check');
      function setPuzzle(id) {
        cur = id; var p = P[id];
        ans.input.min = p.min; ans.input.max = p.max; ans.input.step = p.step; ans.set(p.gut);
      }
      setPuzzle('bat');
      L.on(function () {
        if (pick.value !== cur) setPuzzle(pick.value);
        var p = P[cur], v = ans.value, right = v === p.ok;
        k.wrap(qT, p.q, 80, 22);
        k.clear(vis);
        var check = '';
        if (cur === 'bat') {
          var sc = 4;
          k.t(30, 120, 'Ball', { w: 700, p: vis }); k.box(90, 104, v * sc, 24, { fill: C.blue, stroke: 'transparent', rx: 6 }, vis);
          k.t(30, 166, 'Bat', { w: 700, p: vis }); k.box(90, 150, (v + 100) * sc, 24, { fill: C.amber, stroke: 'transparent', rx: 6 }, vis);
          k.t(96 + (v + 100) * sc, 168, '$' + ((v + 100) / 100).toFixed(2), { p: vis, w: 700 });
          k.t(96 + v * sc, 122, v + '¢', { p: vis, w: 700 });
          var tot = 2 * v + 100;
          k.t(30, 230, 'Total: ' + v + '¢ + $' + ((v + 100) / 100).toFixed(2) + ' = $' + (tot / 100).toFixed(2), { s: 20, w: 800, p: vis, f: tot === 110 ? C.green : C.red });
          k.t(30, 262, 'Target total $1.10   (x + (x + 1.00) = 1.10 → 2x = 0.10)', { dim: 1, s: 15, p: vis });
          check = '$' + (tot / 100).toFixed(2) + (tot === 110 ? ' ✓' : ' ✗');
        } else if (cur === 'mach') {
          var made = 100 * v / 5;
          k.t(30, 110, 'Each machine makes 1 widget every 5 minutes.', { s: 16, p: vis });
          k.t(30, 140, '100 machines × ' + v + ' min ÷ 5 = ' + Math.round(made) + ' widgets', { s: 18, w: 700, p: vis });
          var W = 680;
          k.box(30, 170, W, 34, { fill: 'var(--surface-2)', rx: 8 }, vis);
          k.box(30, 170, Math.min(W, W * made / 100), 34, { fill: made === 100 ? C.green : made > 100 ? C.red : C.amber, stroke: 'transparent', rx: 8 }, vis);
          if (made > 100) k.t(30 + W - 10, 193, '×' + (made / 100).toFixed(0) + ' too many', { a: 'end', f: '#fff', w: 700, s: 15, p: vis });
          k.line(30 + W, 160, 30 + W, 214, 'var(--text)', 2, vis);
          k.t(30 + W, 234, 'need 100', { a: 'end', dim: 1, s: 14, p: vis });
          check = Math.round(made) + ' widgets' + (made === 100 ? ' ✓' : ' ✗');
        } else {
          var cov = Math.pow(2, v - 48);
          k.el('ellipse', { cx: 400, cy: 185, rx: 300, ry: 90 }, vis, 'fill:' + C.blue + ';fill-opacity:.22');
          k.el('ellipse', { cx: 400, cy: 185, rx: 300 * Math.sqrt(cov), ry: 90 * Math.sqrt(cov) }, vis, 'fill:' + C.green);
          var den = Math.pow(2, 48 - v), lbl = cov >= 0.01 ? k.pct(cov) : '1/' + (den >= 1e6 ? (den / 1e6).toFixed(1) + 'M' : den >= 1e3 ? Math.round(den / 1e3) + 'k' : den);
          k.t(400, 300, 'Day ' + v + ': ' + lbl + ' of the lake covered', { a: 'middle', s: 18, w: 800, p: vis, f: cov === 0.5 ? C.green : 'var(--text)' });
          check = lbl + ' covered' + (cov === 0.5 ? ' ✓' : ' ✗');
        }
        oA.set(p.fmt(v), right ? 'good' : (v === p.gut ? 'bad' : ''));
        oV.set(check, right ? 'good' : 'bad');
        L.say(right ? 'Correct — <b>' + p.fmt(p.ok) + '</b>. System 2 checked what System 1 offered. (Over half of students at top US universities said 10¢ — Frederick 2005.)'
          : v === p.gut ? 'That is the <b>fast</b> answer: it feels instantly obvious — exactly when to slow down. Now slide and check.'
          : 'Not yet — keep adjusting until the check works out.');
      });
    }
  };

  /* ======================= Classical conditioning (Rescorla–Wagner) ======================= */
  LABS['conditioning'] = {
    title: 'Teach a bell to make a dog drool',
    goal: 'Pair bell + food a few times, then ring the bell alone. Keep ringing without food to see extinction.',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var alpha = L.slider({ label: 'Learning rate (salience)', min: 0.1, max: 0.6, step: 0.05, value: 0.3, fmt: function (v) { return v.toFixed(2); } });
      var bell = k.el('circle', { cx: 80, cy: 80, r: 38 }, null, 'fill:var(--surface);stroke:' + C.amber + ';stroke-width:3');
      k.t(80, 86, 'Bell', { a: 'middle', w: 800 });
      var food = k.el('circle', { cx: 80, cy: 190, r: 38 }, null, 'fill:var(--surface);stroke:' + C.teal + ';stroke-width:3');
      k.t(80, 196, 'Food', { a: 'middle', w: 800 });
      k.t(200, 40, 'Salivation', { a: 'middle', dim: 1, s: 14 });
      k.box(175, 54, 50, 200, { rx: 10, fill: 'var(--surface-2)' });
      var drool = k.el('rect', { x: 175, width: 50, rx: 10 }, null, 'fill:' + C.blue);
      var dT = k.t(200, 278, '', { a: 'middle', w: 800, s: 16 });
      var ch = k.chart(290, 40, 470, 220, 30, 1, 'trials', 'bell → drool (association)');
      var path = k.el('path', { fill: 'none', 'stroke-width': 3 }, null, 'stroke:' + C.purple);
      var marks = k.g();
      k.t(290, 316, 'Model: Rescorla–Wagner (1972), ΔV = α(λ − V)', { dim: 1, s: 13.5 });
      var V, hist, last;
      function reset() { V = 0; hist = [{ v: 0 }]; last = null; }
      reset();
      function trial(kind) {
        if (hist.length > 30) return;
        if (kind === 'pair') V += alpha.value * (1 - V);
        else if (kind === 'bell') V += alpha.value * (0 - V);
        hist.push({ v: V, kind: kind });
        last = kind;
      }
      L.button('Bell + food', function () { trial('pair'); L.update(); }, { primary: true });
      L.button('Bell alone', function () { trial('bell'); L.update(); });
      L.button('Food alone', function () { last = 'food'; L.update(); });
      L.button('Reset', function () { reset(); L.update(); });
      var oV = L.out('Association V'), oR = L.out('Bell-alone response');
      L.on(function () {
        var resp = last === 'food' || last === 'pair' ? 1 : last === 'bell' ? hist[hist.length - 2] ? hist[hist.length - 2].v : 0 : 0;
        if (last === 'bell') resp = hist.length > 1 ? hist[hist.length - 2].v : 0;
        bell.style.fill = last === 'pair' || last === 'bell' ? C.amber : 'var(--surface)';
        food.style.fill = last === 'pair' || last === 'food' ? C.teal : 'var(--surface)';
        drool.setAttribute('y', 54 + 200 * (1 - resp)); drool.setAttribute('height', 200 * resp);
        dT.textContent = k.pct(resp);
        path.setAttribute('d', hist.map(function (h, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(h.v).toFixed(1); }).join(''));
        k.clear(marks);
        hist.forEach(function (h, i) { if (i) k.el('circle', { cx: ch.sx(i), cy: ch.sy(h.v), r: 6 }, marks, 'fill:' + (h.kind === 'pair' ? C.teal : C.red)); });
        oV.set(V.toFixed(2)); oR.set(k.pct(V), V > 0.6 ? 'good' : '');
        L.say(last === 'food' ? 'Food → salivation: the <b>unconditioned</b> reflex. No learning needed.'
          : last === 'bell' && resp > 0.5 ? 'The bell alone now makes the dog drool — a <b>conditioned response</b>. Each unpaired ring weakens it (extinction).'
          : last === 'bell' ? 'Bell alone → little or nothing: it is still (or again) a neutral stimulus.'
          : last === 'pair' ? 'Pairing #' + hist.filter(function (h) { return h.kind === 'pair'; }).length + ': the bell starts to <b>predict</b> food. Big jumps first, smaller later.'
          : 'Ring the bell alone first: nothing. Then pair it with food.');
      });
    }
  };

  /* ======================= Asch conformity ======================= */
  LABS['social-influence'] = {
    title: 'Asch’s line test: how many will go along?',
    goal: 'Add actors who all say “A” (the right answer is B). Then give the participant one ally.',
    h: 340,
    build: function (L) {
      var k = kit(L), seed = 3;
      /* approximate rates from Asch’s 1950s variations: 1 actor ~3%, 2 ~13%, 3+ ~32%, with one ally ~5% */
      var rate = function (n, ally) { if (n === 0) return 0.007; if (ally) return 0.055; return n === 1 ? 0.03 : n === 2 ? 0.13 : 0.32; };
      var n = L.slider({ label: 'Actors answering “A”', min: 0, max: 12, step: 1, value: 6 });
      var ally = L.check({ label: 'One ally answers “B”', value: false });
      L.button('Run 100 participants', function () { seed++; L.update(); }, { primary: true });
      var oE = L.out('Typical rate'), oS = L.out('This run');
      /* lines */
      var LEN = { X: 90, A: 60, B: 90, C: 125 };
      k.t(30, 28, 'Which line matches X?', { w: 700, s: 16 });
      ['X', 'A', 'B', 'C'].forEach(function (s, i) {
        var x = 60 + i * 70 + (i ? 30 : 0);
        k.el('line', { x1: x, y1: 150, x2: x, y2: 150 - LEN[s], 'stroke-width': 6 }, null, 'stroke:' + (s === 'X' ? 'var(--text)' : C.blue));
        k.t(x, 172, s, { a: 'middle', w: 800 });
      });
      var seats = k.g(), grid = k.g();
      k.t(420, 28, '100 simulated participants', { w: 700, s: 16 });
      L.on(function () {
        var N = n.value, a = ally.value && N > 0, r = rate(N, a), rnd = L.rand(seed * 97 + N * 7 + (a ? 1 : 0));
        k.clear(seats); k.clear(grid);
        var people = [];
        for (var i = 0; i < N; i++) people.push('A');
        if (a) people.splice(Math.floor(N / 2), 0, 'ally');
        people.push('you');
        var gap = Math.min(30, 360 / people.length);
        people.forEach(function (p, i) {
          var x = 30 + i * gap + gap / 2, col = p === 'A' ? C.red : p === 'ally' ? C.green : C.blue;
          k.el('circle', { cx: x, cy: 222, r: Math.min(10, gap / 2.6) }, seats, 'fill:' + col);
          k.el('rect', { x: x - gap / 2.6, y: 236, width: gap / 1.3, height: 20, rx: 6 }, seats, 'fill:' + col);
          if (gap >= 26 || p !== 'A') k.t(x, 280, p === 'A' ? 'A' : p === 'ally' ? 'B' : '?', { a: 'middle', w: 800, s: 15, f: col, p: seats });
        });
        k.t(30, 312, N ? N + ' actor' + (N > 1 ? 's' : '') + ' say “A”' + (a ? ', one ally says “B”' : '') + ' — then the participant answers.' : 'No pressure: the participant answers alone.', { dim: 1, s: 14, p: seats });
        var conf = 0;
        for (i = 0; i < 100; i++) {
          var c = rnd() < r; if (c) conf++;
          k.el('circle', { cx: 432 + (i % 10) * 34, cy: 58 + Math.floor(i / 10) * 26, r: 10 }, grid, 'fill:' + (c ? C.red : C.teal));
        }
        k.t(420, 330, '● went along with “A”   ● said B', { s: 14, p: grid, dim: 1 });
        oE.set('≈ ' + (r * 100).toFixed(r < 0.05 ? 1 : 0) + '%', r > 0.2 ? 'bad' : r < 0.06 ? 'good' : 'warn');
        oS.set(conf + ' / 100');
        L.say(N === 0 ? 'Alone, almost nobody gets it wrong (under 1%).'
          : a ? 'One dissenting <b>ally</b> breaks the spell: conformity falls to about 5%. Be that ally for someone.'
          : N >= 3 ? 'With 3 or more unanimous actors, about <b>1 in 3</b> answers go along with the obviously wrong “A”. More actors add little.'
          : 'Small groups barely sway people — pressure jumps at about 3. (1950s US students; varies by culture.)');
      });
    }
  };

  /* ======================= Emotions: low road vs high road ======================= */
  LABS['emotions-brain'] = {
    title: 'Feel first, think second: time your response',
    goal: 'Pick a trigger and choose how long you pause before reacting. Try a slow breath or naming the feeling. (Illustrative timing.)',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var trig = L.select({ label: 'Trigger', options: [['snake', 'Stick on the path'], ['argue', '“You always…”']], value: 'argue' });
      var pause = L.slider({ label: 'Pause before responding', min: 0, max: 8, step: 0.5, value: 0.5, fmt: function (v) { return v.toFixed(1) + ' s'; } });
      var breath = L.check({ label: 'Slow breath, longer exhale', value: false });
      var name = L.check({ label: 'Name it: “I’m feeling defensive”', value: false });
      var oA = L.out('Alarm when you act'), oR = L.out('Your response');
      var ch = k.chart(60, 60, 700, 210, 10, 1, 'seconds after the trigger', 'alarm (amygdala + body)');
      k.line(60, ch.sy(0.6), 760, ch.sy(0.6), C.red, 1.5, ch.g, '6 4');
      k.t(756, ch.sy(0.6) - 6, 'hijack zone', { a: 'end', s: 14, f: C.red, w: 700 });
      var hr = k.line(0, 60, 0, 270, C.teal, 2, null, '3 4');
      var hrT = k.t(0, 262, 'high road: “just a stick”', { s: 14, f: C.teal, w: 700 });
      var path = k.el('path', { fill: 'none', 'stroke-width': 3.5 }, null, 'stroke:' + C.purple);
      var act = k.el('circle', { r: 10 }, null, 'fill:' + C.red + ';stroke:var(--surface);stroke-width:3');
      var actT = k.t(0, 0, '', { a: 'middle', w: 800, s: 15 });
      var TC = 1.2; /* when the slower cortical check arrives (illustrative) */
      L.on(function () {
        var tau = breath.value ? 2.2 : 5, peak = 0.95;
        var a = function (t) {
          var v = peak * (1 - Math.exp(-t / 0.25));
          if (t > TC) v *= Math.exp(-(t - TC) / tau);
          if (name.value && t > 2) v *= 0.75 + 0.25 * Math.exp(-(t - 2) / 0.6);
          return v;
        };
        var d = ''; for (var t = 0; t <= 10.001; t += 0.05) d += (d ? 'L' : 'M') + ch.sx(t).toFixed(1) + ' ' + ch.sy(a(t)).toFixed(1);
        path.setAttribute('d', d);
        hr.setAttribute('x1', ch.sx(TC)); hr.setAttribute('x2', ch.sx(TC));
        hrT.setAttribute('x', ch.sx(TC) + 6);
        hrT.textContent = trig.value === 'snake' ? 'high road: “just a stick”' : 'high road: “what did they mean?”';
        var tr = pause.value + 0.3, ar = a(tr), hij = ar > 0.6;
        act.setAttribute('cx', ch.sx(tr)); act.setAttribute('cy', ch.sy(ar));
        actT.setAttribute('x', k.clamp(ch.sx(tr), 90, 720)); actT.setAttribute('y', ch.sy(ar) + 30);
        actT.textContent = hij ? (trig.value === 'snake' ? 'jump back!' : 'snap back') : 'considered reply';
        actT.style.fill = hij ? C.red : C.green;
        oA.set(k.pct(ar), hij ? 'bad' : 'good');
        oR.set(hij ? (trig.value === 'snake' ? 'Jump back' : 'Snap back') : 'Considered', hij ? 'bad' : 'good');
        L.say(hij && trig.value === 'snake' ? 'The fast low road fires before you know what you saw — for a real snake, that speed <b>saves you</b>.'
          : hij ? 'You acted inside the alarm: the <b>low road</b> outran reasoning. Pause longer, breathe, or name the feeling.'
          : 'The prefrontal check caught up before you acted. ' + (breath.value || name.value ? 'Breathing / labelling settled the alarm faster.' : 'The body still takes a while to settle.'));
      });
    }
  };

  /* ======================= Self-Determination Theory ======================= */
  LABS['motivation-sdt'] = {
    title: 'Does a prize kill the fun? (overjustification)',
    goal: 'Set autonomy, competence and relatedness, pick a reward, and compare free-time effort before, during and after it. Illustrative model of Deci & Ryan’s findings.',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var au = L.slider({ label: 'Autonomy — “I chose this”', min: 0, max: 10, step: 1, value: 7 });
      var co = L.slider({ label: 'Competence — “I’m improving”', min: 0, max: 10, step: 1, value: 7 });
      var re = L.slider({ label: 'Relatedness — “I belong”', min: 0, max: 10, step: 1, value: 6 });
      var task = L.select({ label: 'Task', options: [['fun', 'Interesting'], ['dull', 'Dull']], value: 'fun' });
      var rew = L.select({ label: 'Reward', options: [['none', 'None'], ['ctrl', 'Promised prize'], ['surp', 'Surprise / feedback']], value: 'ctrl' });
      var oI = L.out('Intrinsic drive'), oC = L.out('After the reward ends');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var I = (au.value + co.value + re.value) / 30 * (task.value === 'fun' ? 1 : 0.3);
        var during, after;
        if (rew.value === 'ctrl') { during = Math.min(1, 0.45 + 0.6 * I); after = task.value === 'fun' ? I * 0.65 : Math.min(1, I + 0.05); }
        else if (rew.value === 'surp') { during = Math.min(1, I + 0.05); after = Math.min(1, I * 1.05); }
        else { during = I; after = I; }
        var bars = [['Before', I, C.blue], ['During reward', during, C.amber], ['After it stops', after, after < I - 0.02 ? C.red : C.teal]];
        k.t(60, 30, 'Free-time effort on the task', { dim: 1, s: 14, p: g });
        k.line(60, 280, 760, 280, 'var(--muted)', 1.5, g);
        bars.forEach(function (b, i) {
          var x = 110 + i * 220, h = 220 * b[1];
          k.box(x, 280 - h, 120, Math.max(1, h), { fill: b[2], stroke: 'transparent', rx: 8 }, g);
          k.t(x + 60, 270 - h, k.pct(b[1]), { a: 'middle', w: 800, s: 18, p: g });
          k.t(x + 60, 304, b[0], { a: 'middle', s: 15, p: g });
        });
        var ch = (after - I) / Math.max(I, 0.01);
        oI.set(k.pct(I)); oC.set((ch >= 0 ? '+' : '') + Math.round(ch * 100) + '%', ch < -0.05 ? 'bad' : ch > 0.02 ? 'good' : '');
        L.say(rew.value === 'ctrl' && task.value === 'fun' ? 'A <b>controlling</b> prize for an already-fun task: effort rises while it lasts, then free-time interest <b>drops</b> below where it started (Lepper, Greene & Nisbett, 1973).'
          : rew.value === 'ctrl' ? 'For a <b>dull</b> task, rewards often help — there was little intrinsic interest to crowd out.'
          : rew.value === 'surp' ? 'Unexpected rewards and informative feedback usually don’t hurt — they can even support competence.'
          : I < 0.4 ? 'Low autonomy, competence or relatedness starves intrinsic drive. Raise the three needs.'
          : 'Intrinsic drive grows from autonomy, competence and relatedness. Now add a promised prize.');
      });
    }
  };

  /* ======================= Loss aversion: measure your own λ ======================= */
  LABS['loss-aversion'] = {
    title: 'Measure your own loss aversion',
    goal: 'Each bet is a coin flip: win the amount shown or lose $100. Accept or reject each — we estimate how much more losses hurt you.',
    h: 330,
    build: function (L) {
      var k = kit(L), A = 0.88; /* curvature from Tversky & Kahneman (1992) */
      var WINS = [110, 125, 150, 175, 200, 250, 300], order, ans;
      function reset() {
        var r = L.rand(5); order = WINS.slice();
        for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
        ans = [];
      }
      reset();
      var card = k.g();
      var ch = { x: 430, y: 30, w: 340, h: 270 };
      var ox = ch.x + ch.w / 2, oy = ch.y + ch.h / 2, S = ch.w / 2 / 320;
      k.line(ch.x, oy, ch.x + ch.w, oy, 'var(--muted)', 1.5); k.line(ox, ch.y, ox, ch.y + ch.h, 'var(--muted)', 1.5);
      k.t(ch.x + ch.w, oy + 20, 'gain $', { a: 'end', dim: 1, s: 13 }); k.t(ch.x + 4, oy + 20, 'loss $', { dim: 1, s: 13 });
      k.t(ox + 6, ch.y + 14, 'feels good', { dim: 1, s: 13 }); k.t(ox + 6, ch.y + ch.h - 4, 'hurts', { dim: 1, s: 13 });
      var vf = k.el('path', { fill: 'none', 'stroke-width': 3 }, null, 'stroke:' + C.purple);
      var mk = k.g();
      L.button('Accept bet', function () { if (ans.length < order.length) ans.push(true); L.update(); }, { primary: true });
      L.button('Reject bet', function () { if (ans.length < order.length) ans.push(false); L.update(); });
      L.button('Restart', function () { reset(); L.update(); });
      var oN = L.out('Answered'), oL = L.out('Your λ (loss ÷ gain)');
      function lambda() {
        var acc = [], rej = [];
        ans.forEach(function (a, i) { (a ? acc : rej).push(order[i]); });
        var lo = rej.length ? Math.pow(Math.max.apply(null, rej) / 100, A) : null;
        var hi = acc.length ? Math.pow(Math.min.apply(null, acc) / 100, A) : null;
        if (lo !== null && hi !== null && lo > hi) return { txt: 'mixed', v: (lo + hi) / 2, mixed: true };
        if (lo === null && hi === null) return { txt: '–', v: 2.25 };
        if (lo === null) return { txt: '< ' + hi.toFixed(2), v: Math.max(1, hi - 0.05) };
        if (hi === null) return { txt: '> ' + lo.toFixed(2), v: lo + 0.2 };
        return { txt: '≈ ' + ((lo + hi) / 2).toFixed(2), v: (lo + hi) / 2 };
      }
      L.on(function () {
        var lam = lambda(), done = ans.length >= order.length;
        var v = function (x) { return x >= 0 ? Math.pow(x, A) : -lam.v * Math.pow(-x, A); };
        var VS = (ch.h / 2) / Math.pow(320, A) / 2.6;
        var d = ''; for (var x = -320; x <= 320; x += 8) d += (d ? 'L' : 'M') + (ox + x * S).toFixed(1) + ' ' + k.clamp(oy - v(x) * VS, ch.y, ch.y + ch.h).toFixed(1);
        vf.setAttribute('d', d);
        k.clear(card); k.clear(mk);
        if (!done) {
          var W = order[ans.length];
          k.t(30, 40, 'Bet ' + (ans.length + 1) + ' of ' + order.length, { dim: 1, s: 14, p: card });
          k.box(30, 56, 360, 150, { rx: 16 }, card);
          k.t(210, 100, 'Flip a fair coin', { a: 'middle', dim: 1, s: 15, p: card });
          k.t(120, 150, 'Win $' + W, { a: 'middle', s: 26, w: 800, f: C.green, p: card });
          k.t(300, 150, 'Lose $100', { a: 'middle', s: 26, w: 800, f: C.red, p: card });
          k.t(210, 186, 'expected value +$' + (W / 2 - 50).toFixed(1), { a: 'middle', dim: 1, s: 14, p: card });
          [[W, C.green], [-100, C.red]].forEach(function (p) { k.el('circle', { cx: ox + p[0] * S, cy: k.clamp(oy - v(p[0]) * VS, ch.y, ch.y + ch.h), r: 9 }, mk, 'fill:' + p[1]); });
        } else {
          k.t(30, 60, 'Your answers', { w: 700, s: 16, p: card });
          order.map(function (w, i) { return [w, ans[i]]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (p, i) {
            k.t(30 + (i % 2) * 180, 96 + Math.floor(i / 2) * 30, 'Win $' + p[0] + ': ' + (p[1] ? 'accepted' : 'rejected'), { s: 15, f: p[1] ? C.green : C.red, w: 700, p: card });
          });
          k.t(30, 230, 'Every bet had a positive expected value.', { dim: 1, s: 14, p: card });
        }
        oN.set(ans.length + ' / ' + order.length);
        oL.set(lam.txt, lam.mixed ? 'warn' : '');
        L.say(!ans.length ? 'Many people turn down 50% win $150 / 50% lose $100, even though it pays on average. Typical λ is about 1.5–2.5.'
          : !done ? 'The value curve uses your answers so far: the loss side is <b>' + lam.v.toFixed(2) + '×</b> steeper than the gain side.'
          : lam.mixed ? 'Your answers were not consistent (you accepted a smaller win and rejected a bigger one) — that happens; framing shifts choices.'
          : 'Your loss aversion λ ' + lam.txt + '. Losses loom larger than gains — try thinking in final totals: “would I take 100 of these bets?”');
      });
    }
  };
})();
