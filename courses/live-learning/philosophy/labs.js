/* Philosophy track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js. */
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
  /* ======================= Eastern philosophy: Middle Way + wu wei ======================= */
  LABS['eastern-philosophy'] = {
    title: 'Find the Middle Way — then flow like water',
    goal: 'Middle Way: slide between luxury and harsh fasting. Wu wei: drag the rock (or use its sliders) and compare water that flows around it with force that pushes through.',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var mode = L.select({ label: 'Idea', options: [['mid', 'Middle Way'], ['wu', 'Wu wei (Taoism)']], value: 'mid' });
      var life = L.slider({ label: 'Way of life', min: 0, max: 100, step: 1, value: 15, fmt: function (v) { return v < 35 ? 'indulgence' : v > 65 ? 'austerity' : 'middle'; } });
      var force = L.check({ label: 'Wu wei mode: force straight through', value: false });
      var oA = L.out('Balance'), oB = L.out('Note');
      var midG = k.g(), wuG = k.g();
      /* --- Middle Way --- */
      var ch = k.chart(60, 40, 680, 150, 100, 1, '', 'clarity / wellbeing (illustrative)');
      midG.appendChild(ch.g);
      var curve = ''; for (var x = 0; x <= 100; x += 2) curve += (curve ? 'L' : 'M') + ch.sx(x).toFixed(1) + ' ' + ch.sy(Math.exp(-Math.pow((x - 50) / 22, 2))).toFixed(1);
      k.el('path', { d: curve, fill: 'none', 'stroke-width': 3 }, midG, 'stroke:' + C.amber);
      k.t(60, 212, 'Indulgence: palace luxury', { s: 14, w: 700, p: midG, f: C.purple });
      k.t(400, 212, 'Middle Way', { a: 'middle', s: 14, w: 700, p: midG, f: C.green });
      k.t(740, 212, 'Austerity: harsh fasting', { a: 'end', s: 14, w: 700, p: midG, f: C.red });
      var mk = k.el('circle', { r: 11 }, midG, 'fill:' + C.red + ';stroke:var(--surface);stroke-width:3');
      var truths = [['1 Suffering', 'dukkha', 'symptom'], ['2 Its cause', 'craving · tanha', 'cause'], ['3 It can cease', 'nirodha', 'cure'], ['4 Eightfold Path', 'the way there', 'treatment']];
      truths.forEach(function (t, i) {
        var x = 30 + i * 188;
        k.box(x, 236, 176, 76, { rx: 12 }, midG);
        k.t(x + 88, 260, t[0], { a: 'middle', s: 15, w: 800, p: midG });
        k.t(x + 88, 280, t[1], { a: 'middle', s: 13.5, p: midG, dim: 1 });
        k.t(x + 88, 300, '(' + t[2] + ')', { a: 'middle', s: 13.5, p: midG, f: C.teal });
      });
      /* --- Wu wei: potential flow around a draggable rock --- */
      var rock = { x: 400, y: 165, r: 46 }, parts = [], rnd = L.rand(2), stuck = 0;
      var water = k.g(wuG);
      for (var i = 0; i < 70; i++) parts.push({ x: rnd() * 800, y: 30 + rnd() * 270, el: k.el('circle', { r: 4 }, water, 'fill:' + C.blue) });
      var rockEl = k.el('circle', { r: rock.r }, wuG, 'fill:var(--line-strong);stroke:var(--text);stroke-width:2');
      var rockT = k.t(0, 0, 'rock', { a: 'middle', s: 15, w: 700, p: wuG });
      var rx = L.slider({ label: 'Rock across', min: 80, max: 720, step: 10, value: 400 });
      var ry = L.slider({ label: 'Rock up / down', min: 70, max: 260, step: 5, value: 165 });
      L.on(function () { if (mode.value === 'wu') { rock.x = rx.value; rock.y = ry.value; place(); } });
      L.drag(rockEl, function (x, y) { rock.x = k.clamp(x, 80, 720); rock.y = k.clamp(y, 70, 260); rx.set(Math.round(rock.x)); ry.set(Math.round(rock.y)); place(); }, { label: 'Rock in the stream' });
      function place() { rockEl.setAttribute('cx', rock.x); rockEl.setAttribute('cy', rock.y); rockT.setAttribute('x', rock.x); rockT.setAttribute('y', rock.y + 5); }
      place();
      L.loop(function (dt) {
        if (mode.value !== 'wu' || !dt) return;
        stuck = 0;
        parts.forEach(function (p) {
          var dx = p.x - rock.x, dy = p.y - rock.y, r2 = dx * dx + dy * dy, R2 = rock.r * rock.r * 1.15, U = 120, u = U, v = 0;
          if (!force.value) { var r4 = r2 * r2; if (r2 > R2 * 0.9) { u = U * (1 - R2 * (dx * dx - dy * dy) / r4); v = -U * 2 * R2 * dx * dy / r4; } }
          var nx = p.x + u * dt, ny = p.y + v * dt;
          if (force.value && Math.hypot(nx - rock.x, ny - rock.y) < rock.r + 5) { nx = p.x; stuck++; }
          p.x = nx; p.y = ny;
          if (p.x > 810) { p.x = -10; p.y = 30 + rnd() * 270; }
          p.el.setAttribute('cx', p.x.toFixed(1)); p.el.setAttribute('cy', p.y.toFixed(1));
          p.el.style.fill = force.value && nx === p.x && Math.hypot(p.x - rock.x, p.y - rock.y) < rock.r + 8 ? C.red : C.blue;
        });
        oB.set(force.value ? stuck + ' stuck' : 'flowing', force.value ? 'bad' : 'good');
      });
      L.on(function () {
        var wu = mode.value === 'wu';
        midG.style.display = wu ? 'none' : ''; wuG.style.display = wu ? '' : 'none';
        life.input.closest('.lab-f').style.display = wu ? 'none' : '';
        var v = life.value, wb = Math.exp(-Math.pow((v - 50) / 22, 2));
        mk.setAttribute('cx', ch.sx(v)); mk.setAttribute('cy', ch.sy(wb));
        if (!wu) {
          oA.set(k.pct(wb), wb > 0.8 ? 'good' : wb < 0.3 ? 'bad' : 'warn');
          oB.set(v < 35 ? 'unsatisfied' : v > 65 ? 'nearly died' : 'clarity', wb > 0.8 ? 'good' : 'bad');
          L.say(v < 35 ? 'Palace luxury left the young prince <b>unsatisfied</b> — indulgence did not end suffering.'
            : v > 65 ? 'Harsh fasting <b>nearly killed</b> him. Pain was no answer either.'
            : 'The <b>Middle Way</b>: neither indulgence nor austerity. Then the Four Noble Truths work like a doctor: symptom → cause → cure → treatment.');
        } else {
          oA.set(force.value ? 'forced' : 'unforced', force.value ? 'bad' : 'good');
          L.say(force.value ? 'Pushing straight through: the water <b>piles up</b> against the rock — effort with no progress.'
            : '<b>Wu wei</b>: effortless, unforced action — like water flowing around a rock. Drag the rock: the water simply finds its way.');
        }
      });
      var tgl = L.panel.querySelectorAll('.lab-tg');
      L.on(function () { var wu = mode.value === 'wu'; tgl[tgl.length - 1].style.display = wu ? '' : 'none'; [rx, ry].forEach(function (c) { c.input.closest('.lab-f').style.display = wu ? '' : 'none'; }); });
    }
  };

  /* ======================= Fallacy spotter ======================= */
  LABS['logic-fallacies'] = {
    title: 'Spot the fallacy',
    goal: 'Read each argument and name what is wrong with it — or mark it valid. Careful: valid is not the same as sound.',
    h: 320,
    build: function (L) {
      var k = kit(L);
      /* names are compared, so they live in arrays / variables (translated alike in labs.ja.js), never as object keys */
      var POP = 'Popularity', VALID = 'Valid';
      var TIPL = [['Ad hominem', 'Is the reply about the claim — or the person?'], ['Straw man', 'Would they agree that this is their view?'], ['False dilemma', 'What about a third way?'], ['Slippery slope', 'Is each step actually likely?'], [POP, 'Popular is not the same as true.'], [VALID, 'True premises would force the conclusion.']];
      var TIPS = {}; TIPL.forEach(function (x) { TIPS[x[0]] = x[1]; });
      var Q = [
        ['Priya says the bridge design is unsafe, but she failed her driving test, so ignore her.', 'Ad hominem'],
        ['Sam wants fewer cars in the city centre. So Sam wants to ban all cars and ruin every shop.', 'Straw man'],
        ['Either we launch on Friday or the whole company fails.', 'False dilemma'],
        ['All mammals breathe air. Whales are mammals. So whales breathe air.', VALID, 'Valid and sound: the premises are true too.'],
        ['If we allow one remote day, soon nobody will come in, and the office will close.', 'Slippery slope'],
        ['Millions of people use this remedy, so it must work.', POP],
        ['All birds can fly. Penguins are birds. So penguins can fly.', VALID, 'Valid but NOT sound: “all birds can fly” is false.'],
        ['You can’t trust his data on rainfall — he isn’t even a local.', 'Ad hominem'],
        ['Critics of the plan just want nothing ever to change.', 'Straw man'],
        ['You’re either with us or against us.', 'False dilemma'],
        ['If we skip one code review, quality will collapse and every customer will leave.', 'Slippery slope'],
        ['Everyone in my class thinks the test was unfair, so it was unfair.', POP]
      ];
      var r = L.rand(8); for (var i = Q.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = Q[i]; Q[i] = Q[j]; Q[j] = t; }
      var st = { i: 0, ans: null, score: 0, n: 0 };
      TIPL.forEach(function (tp) {
        var n = tp[0];
        L.button(n === POP ? 'Appeal to popularity' : n, function () {
          if (st.ans || st.i >= Q.length) return;
          st.ans = n; st.n++; if (n === Q[st.i][1]) st.score++; L.update();
        });
      });
      L.button('Next →', function () { if (!st.ans) return; st.i++; st.ans = null; if (st.i >= Q.length) { st.i = 0; st.score = 0; st.n = 0; } L.update(); }, { primary: true });
      var oS = L.out('Score'), oQ = L.out('Argument');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var q = Q[st.i];
        k.box(20, 20, 760, 110, { rx: 16 }, g);
        var t = k.t(44, 58, '', { s: 19, w: 700, p: g }); k.wrap(t, '“' + q[0] + '”', 70, 26);
        /* premise → conclusion link */
        k.box(120, 170, 200, 50, { rx: 12 }, g); k.t(220, 200, 'Premises', { a: 'middle', s: 16, w: 700, p: g });
        k.box(480, 170, 200, 50, { rx: 12 }, g); k.t(580, 200, 'Conclusion', { a: 'middle', s: 16, w: 700, p: g });
        var right = st.ans === q[1], isValid = q[1] === VALID;
        if (!st.ans) k.line(320, 195, 480, 195, 'var(--line-strong)', 3, g, '6 5');
        else if (isValid) { k.line(320, 195, 480, 195, C.green, 4, g); k.t(400, 186, 'valid', { a: 'middle', s: 14, w: 700, f: C.green, p: g }); }
        else { k.line(320, 195, 385, 195, C.red, 4, g); k.line(415, 195, 480, 195, C.red, 4, g); k.t(400, 186, '✗ link broken', { a: 'middle', s: 14, w: 700, f: C.red, p: g }); }
        if (st.ans) {
          var f = k.t(44, 258, '', { s: 16, w: 700, p: g, f: right ? C.green : C.red });
          k.wrap(f, (right ? '✓ ' : '✗ It’s ' + (q[1] === POP ? 'appeal to popularity' : q[1].toLowerCase()) + '. ') + (q[2] || 'Spot it: ' + TIPS[q[1]]), 78, 22);
        }
        oS.set(st.score + ' / ' + st.n, st.n && st.score === st.n ? 'good' : ''); oQ.set((st.i + 1) + ' / ' + Q.length);
        L.say('Valid: true premises force the conclusion. Sound: valid <b>and</b> the premises are true. A fallacy breaks the link.');
      });
    }
  };

  /* ======================= Theory of knowledge ======================= */
  LABS['theory-of-knowledge'] = {
    title: 'Doubt everything — what survives?',
    goal: 'Switch on Descartes’ three doubts one by one and see which beliefs fall. Or sort claims into rationalism, empiricism or Kant’s synthesis.',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var mode = L.select({ label: 'Activity', options: [['doubt', 'Method of doubt'], ['sort', 'Reason or experience?']], value: 'doubt' });
      var d1 = L.check({ label: '1. Senses deceive (a stick looks bent)', value: false });
      var d2 = L.check({ label: '2. I might be dreaming right now', value: false });
      var d3 = L.check({ label: '3. An evil demon fools me, even in maths', value: false });
      /* which doubt first defeats each belief: 1 senses, 2 dreaming, 3 demon, 0 none */
      var B = [['The stick in the water is bent', 1], ['That tower far away is round', 1], ['I am sitting by the fire', 2], ['I have hands and a body', 2], ['2 + 3 = 5', 3], ['A square has four sides', 3], ['I am thinking right now', 0], ['I exist', 0]];
      var S = [['Some ideas — maths and logic — are innate.', 'R'], ['The mind starts as a blank slate.', 'E'], ['Every idea is built from the senses.', 'E'], ['“Cause” is a habit of expecting one event after another.', 'E'], ['Reason alone can reach certain truths.', 'R'], ['Knowledge begins with experience, but the mind shapes it with space, time and cause.', 'K']];
      var NAME = { R: 'Rationalism (Descartes, Spinoza, Leibniz)', E: 'Empiricism (Locke, Hume)', K: 'Kant’s synthesis (1781)' };
      var st = { i: 0, ans: null, score: 0, n: 0 };
      var sb = [['R', 'Rationalism'], ['E', 'Empiricism'], ['K', 'Kant']].map(function (o) {
        return L.button(o[1], function () { if (st.ans || st.i >= S.length) return; st.ans = o[0]; st.n++; if (o[0] === S[st.i][1]) st.score++; L.update(); });
      });
      var nx = L.button('Next →', function () { if (!st.ans) return; st.ans = null; st.i = (st.i + 1) % S.length; if (!st.i) { st.score = 0; st.n = 0; } L.update(); }, { primary: true });
      var oS = L.out('Count'), oM = L.out('Status');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var doubt = mode.value === 'doubt';
        L.panel.querySelectorAll('.lab-tg').forEach(function (e) { e.style.display = doubt ? '' : 'none'; });
        sb.concat([nx]).forEach(function (b) { b.style.display = doubt ? 'none' : ''; });
        if (doubt) {
          var on = [0, d1.value, d2.value, d3.value], surv = 0;
          B.forEach(function (b, i) {
            var x = 30 + (i % 2) * 380, y = 24 + Math.floor(i / 2) * 64, dead = b[1] && on[b[1]];
            if (!dead) surv++;
            k.box(x, y, 360, 50, { rx: 12, fill: dead ? 'var(--surface-2)' : b[1] === 0 ? C.green : 'var(--surface)', op: b[1] === 0 && !dead ? 0.2 : 1, stroke: dead ? 'var(--line)' : b[1] === 0 ? C.green : 'var(--line-strong)' }, g);
            var t = k.t(x + 16, y + 31, b[0], { s: 16, w: 700, p: g, f: dead ? 'var(--muted)' : 'var(--text)' });
            if (dead) { t.setAttribute('text-decoration', 'line-through'); k.t(x + 344, y + 31, 'doubt ' + b[1], { a: 'end', s: 13.5, p: g, f: C.red, w: 700 }); }
          });
          oS.set(surv + '/' + B.length + ' survive', surv === 2 ? 'good' : '');
          var all = d1.value && d2.value && d3.value;
          oM.set(all ? 'Cogito' : 'doubting…', all ? 'good' : '');
          L.say(all ? 'Even if a demon fools me, <b>I am doubting</b> — so I am thinking. “I think, therefore I am” (Discourse on the Method, 1637).'
            : d3.value || d2.value || d1.value ? 'Some beliefs fall. Keep doubting — can anything survive all three?'
            : 'Descartes’ method: throw out anything that can be doubted, then see what is left.');
        } else {
          var q = S[st.i];
          k.t(30, 40, 'Claim ' + (st.i + 1) + ' of ' + S.length, { s: 14, dim: 1, p: g });
          var t2 = k.t(30, 80, '', { s: 21, w: 800, p: g }); k.wrap(t2, '“' + q[0] + '”', 56, 28);
          if (st.ans) { var f = k.t(30, 200, '', { s: 17, w: 700, p: g, f: st.ans === q[1] ? C.green : C.red }); k.wrap(f, (st.ans === q[1] ? '✓ ' : '✗ It’s ') + NAME[q[1]], 60, 24); }
          k.t(30, 300, '“Thoughts without content are empty; intuitions without concepts are blind.” — Kant', { s: 14, dim: 1, p: g });
          oS.set(st.score + '/' + st.n + ' right', st.n && st.score === st.n ? 'good' : ''); oM.set('sorting');
          L.say('Rationalism: reason comes first. Empiricism: experience comes first. Kant: knowledge begins with experience, but the mind shapes it.');
        }
      });
    }
  };
  /* ======================= Core lessons (scenes.js) ======================= */
  /* palette through the engine (no hex in the core labs) */
  function pal(L) { var c = {}; ['red', 'blue', 'amber', 'purple', 'teal', 'green', 'ink', 'muted', 'line'].forEach(function (n) { c[n] = L.color(n); }); return c; }

  /* ---------- 1. Socratic method: cross-examine a definition ---------- */
  LABS['socratic-method'] = {
    title: 'Cross-examine a definition',
    goal: 'Pick a definition from Plato’s dialogues, then ask questions. Each case compares what the definition says with what we actually judge.',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var DATA = {
        courage: {
          defs: [['Standing firm in battle', 'Laches’ first answer'], ['Endurance of the soul', 'Laches’ second answer'], ['Wise endurance', 'the revision Socrates tests next']],
          cases: [
            ['A soldier holds his post under attack', 1, [1, 1, 1]],
            ['Cavalry wins by retreating, then turning to fight', 1, [0, 1, 1]],
            ['Someone stubbornly endures to keep a foolish plan going', 0, [0, 1, 0]],
            ['A patient bears a painful operation calmly', 1, [0, 1, 1]],
            ['An investor endures losses, sure he will profit', 0, [0, 1, 1]],
            ['An unskilled soldier fights on against the odds', 1, [1, 1, 0]]
          ]
        },
        justice: {
          defs: [['Tell the truth, pay back what you owe', 'Cephalus (Republic I)'], ['Help friends, harm enemies', 'Polemarchus (Republic I)']],
          cases: [
            ['Repay a loan to a friend', 1, [1, 1]],
            ['Return a borrowed knife to a friend who has gone mad', 0, [1, 0]],
            ['Keep a promise to a stranger', 1, [1, 0]],
            ['Harm a good person just because he is your enemy', 0, [0, 1]],
            ['Tell a cruel truth only to hurt someone', 0, [1, 1]],
            ['Help a friend cheat in an exam', 0, [0, 1]]
          ]
        }
      };
      var con = L.select({ label: 'Concept', options: [['courage', 'Courage'], ['justice', 'Justice']], value: 'courage' });
      var dC = L.select({ label: 'Definition', options: [[0, 'Stand firm'], [1, 'Endurance'], [2, 'Wise endurance']], value: 0 });
      var dJ = L.select({ label: 'Definition', options: [[0, 'Cephalus'], [1, 'Polemarchus']], value: 0 });
      var st = { n: 1, key: 'courage0' };
      L.button('Ask the next question', function () { var d = DATA[con.value]; if (st.n < d.cases.length) st.n++; L.update(); }, { primary: true });
      L.button('Start over', function () { st.n = 0; L.update(); });
      var oQ = L.out('Questions asked'), oX = L.out('Counter-examples'), oC = L.out('Certainty');
      var g = k.g();
      L.on(function () {
        var d = DATA[con.value], sel = con.value === 'courage' ? dC : dJ, di = +sel.value;
        L.panel.querySelectorAll('.lab-f')[1].style.display = con.value === 'courage' ? '' : 'none';
        L.panel.querySelectorAll('.lab-f')[2].style.display = con.value === 'justice' ? '' : 'none';
        var key = con.value + di; if (key !== st.key) { st.key = key; st.n = 0; }
        k.clear(g);
        var def = d.defs[di];
        k.t(20, 30, con.value === 'courage' ? 'Courage is…' : 'Justice is…', { s: 15, dim: 1, p: g });
        k.t(130, 30, '“' + def[0] + '”', { s: 18, w: 800, p: g });
        k.t(780, 30, def[1], { a: 'end', s: 14, dim: 1, p: g });
        k.t(560, 64, 'definition', { a: 'middle', s: 14, dim: 1, p: g }); k.t(660, 64, 'we judge', { a: 'middle', s: 14, dim: 1, p: g });
        k.line(20, 74, 780, 74, 'var(--line)', 1, g);
        var cert = 90, bad = 0, last = null;
        d.cases.forEach(function (c, i) {
          var y = 100 + i * 40, asked = i < st.n, says = c[2][di], ok = says === c[1];
          if (!asked) { k.t(20, y, (i + 1) + '. ?', { s: 15, dim: 1, p: g }); return; }
          if (!ok) { bad++; cert *= 0.45; k.box(14, y - 22, 772, 34, { rx: 8, fill: P.red, op: 0.1, stroke: P.red }, g); } else cert = Math.min(95, cert + 2);
          last = { c: c, ok: ok, says: says };
          k.t(20, y, (i + 1) + '. ' + c[0], { s: 15, w: 600, p: g });
          k.t(560, y, says ? 'courage' === con.value ? 'brave' : 'just' : con.value === 'courage' ? 'not brave' : 'not just', { a: 'middle', s: 15, w: 700, p: g, f: says ? P.green : P.muted });
          k.t(660, y, c[1] ? (con.value === 'courage' ? 'brave' : 'just') : (con.value === 'courage' ? 'not brave' : 'not just'), { a: 'middle', s: 15, w: 700, p: g, f: c[1] ? P.green : P.muted });
          k.t(750, y, ok ? '✓' : '✗', { a: 'middle', s: 18, w: 800, p: g, f: ok ? P.green : P.red });
        });
        var all = st.n === d.cases.length;
        oQ.set(st.n + ' / ' + d.cases.length);
        oX.set(String(bad), bad ? 'bad' : st.n ? 'good' : '');
        oC.set(Math.round(cert) + '%', cert > 70 ? 'good' : cert > 30 ? 'warn' : 'bad');
        if (!st.n) L.say('Pick a definition, then press <b>Ask the next question</b>. Socrates tests it case by case.');
        else if (all && bad) L.say('<b>Aporia</b>: ' + bad + ' counter-example' + (bad > 1 ? 's' : '') + ' — this definition cannot be right as stated. Try another one: does any survive?');
        else if (last && !last.ok) L.say('Counter-example! The definition says <b>' + (last.says ? 'yes' : 'no') + '</b>, but we judge <b>' + (last.c[1] ? 'yes' : 'no') + '</b>. Socrates would ask you to revise it.');
        else if (all) L.say('It survived every question here — but Socrates would keep looking for a harder case.');
        else L.say('So far it fits. One clear counter-example is enough to send a definition back for revision.');
      });
    }
  };

  /* ---------- 2. Plato's cave: shadows from a fire ---------- */
  LABS['plato-cave'] = {
    title: 'Cast the shadows yourself',
    goal: 'Move an object between the fire and the wall. The shadow is worked out by similar triangles — and it says little about the real thing.',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var obj = L.select({ label: 'Object carried', options: [['bird', 'Bird'], ['amph', 'Jar'], ['tree', 'Tree']], value: 'bird' });
      var dist = L.slider({ label: 'Distance from the fire', min: 120, max: 360, step: 5, value: 200, fmt: function (v) { return v + ' cm'; } });
      var size = L.slider({ label: 'Real height', min: 10, max: 60, step: 1, value: 25, fmt: function (v) { return v + ' cm'; } });
      var turn = L.check({ label: 'Turn around: see the real object', value: false });
      var oR = L.out('Real height'), oS = L.out('Shadow height'), oM = L.out('Magnified');
      var WX = 40, FX = 440, FY = 120, YB = 160;
      var SH = {
        bird: 'M-80 50 Q-40 0 0 50 Q40 0 80 50 Q40 40 0 100 Q-40 40 -80 50 Z',
        amph: 'M-14 0 H14 L10 12 Q34 30 22 70 Q14 96 0 100 Q-14 96 -22 70 Q-34 30 -10 12 Z',
        tree: 'M-6 60 H6 V100 H-6 Z M0 0 A35 35 0 1 1 -0.1 0 Z'
      };
      var cid = L.id('cave');
      var cp = L.svg('clipPath', { id: cid }); L.svg('rect', { x: 500, y: 20, width: 280, height: 290 }, cp);
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var d = dist.value, h = size.value, xo = FX - d, m = (FX - WX) / d;
        var top = FY + (YB - h - FY) * m, bot = FY + (YB - FY) * m;
        /* side view */
        k.t(52, 20, 'Side view', { s: 14, dim: 1, p: g });
        k.line(WX, 20, WX, 310, P.ink, 4, g);
        k.t(WX + 8, 330, 'wall', { s: 14, dim: 1, p: g });
        k.el('polygon', { points: FX + ',' + FY + ' ' + WX + ',' + top.toFixed(1) + ' ' + WX + ',' + bot.toFixed(1) }, g, 'fill:' + P.amber + ';fill-opacity:.14');
        k.line(FX, FY, WX, top, P.amber, 1.5, g, '5 4'); k.line(FX, FY, WX, bot, P.amber, 1.5, g, '5 4');
        k.line(WX, Math.max(20, top), WX, Math.min(310, bot), P.ink, 9, g);
        k.line(xo, YB - h, xo, YB, P.blue, 6, g);
        k.line(xo, YB, xo, 300, P.muted, 2, g);
        k.t(xo, YB - h - 8, h + ' cm', { a: 'middle', s: 14, w: 700, f: P.blue, p: g });
        k.el('circle', { cx: FX, cy: FY, r: 13 }, g, 'fill:' + P.amber);
        k.t(FX, FY - 22, 'fire', { a: 'middle', s: 14, w: 700, f: P.amber, p: g });
        k.line(WX, 318, FX, 318, P.muted, 1, g);
        k.t((WX + FX) / 2, 312, '4 m from fire to wall', { a: 'middle', s: 14, dim: 1, p: g });
        /* the prisoner's view of the wall */
        k.t(500, 16 + 4, 'What the prisoners see', { s: 14, dim: 1, p: g });
        k.box(500, 24, 280, 286, { rx: 6, fill: P.amber, op: 0.16, stroke: 'var(--line-strong)' }, g);
        var cg = k.g(g); cg.setAttribute('clip-path', 'url(#' + cid + ')');
        var sh = bot - top, s = sh / 100;
        k.el('path', { d: SH[obj.value], transform: 'translate(640 ' + top.toFixed(1) + ') scale(' + s.toFixed(3) + ')' }, cg, 'fill:black;fill-opacity:.8');
        if (turn.value) {
          var rs = h / 100;
          k.el('path', { d: SH[obj.value], transform: 'translate(740 ' + (300 - h) + ') scale(' + rs.toFixed(3) + ')' }, g, 'fill:' + (obj.value === 'tree' ? P.green : obj.value === 'bird' ? P.blue : P.amber));
          k.t(740, 300 - h - 8, 'real', { a: 'middle', s: 14, w: 700, f: P.blue, p: g });
        }
        var shCm = Math.round(sh);
        oR.set(h + ' cm'); oS.set(shCm + ' cm', ''); oM.set('×' + m.toFixed(2), m > 2.5 ? 'warn' : '');
        var off = top < 20 || bot > 310;
        var alt = Math.round(h * 2), altD = d * 2;
        if (turn.value) L.say('Turned around: the real ' + (obj.value === 'amph' ? 'jar' : obj.value) + ' is <b>' + h + ' cm</b>, with colour and depth. The wall showed a flat, black <b>' + shCm + ' cm</b> outline.');
        else if (off) L.say('So close to the fire that the shadow is <b>bigger than the wall</b>. The prisoners see only part of it.');
        else if (altD < 380) L.say('A ' + alt + ' cm object at ' + altD + ' cm from the fire would cast <b>exactly the same</b> ' + shCm + ' cm shadow. From the wall alone, the prisoners cannot tell.');
        else L.say('Shadow = real height × (fire-to-wall ÷ fire-to-object) = ' + h + ' × ' + m.toFixed(2) + ' = <b>' + shCm + ' cm</b>. Size on the wall is not size in reality.');
      });
    }
  };

  /* ---------- 3. Golden mean: find the mean, then build the habit ---------- */
  LABS['golden-mean'] = {
    title: 'Find the mean — then make it a habit',
    goal: 'The right amount depends on the situation. Choose an act, then repeat it and watch your character (disposition) move toward it.',
    h: 330,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var V = {
        courage: ['Cowardice', 'Courage', 'Rashness', 'how boldly you act', 'Stakes of the situation'],
        generosity: ['Stinginess', 'Generosity', 'Wastefulness', 'how much you give', 'Your means (resources)'],
        truth: ['Mock modesty', 'Truthfulness', 'Boastfulness', 'how much you claim', 'What you really achieved'],
        temper: ['Too meek', 'Good temper', 'Irascibility', 'how angry you get', 'How serious the wrong']
      };
      var vir = L.select({ label: 'Virtue', options: [['courage', 'Courage'], ['generosity', 'Generosity'], ['truth', 'Truthfulness'], ['temper', 'Temper']], value: 'courage' });
      var sit = L.slider({ label: 'Situation', min: 0, max: 100, step: 5, value: 40, fmt: function (v) { return v < 34 ? 'low' : v > 66 ? 'high' : 'medium'; } });
      var act = L.slider({ label: 'Your act', min: 0, max: 100, step: 1, value: 15 });
      var st = { disp: 20, hist: [20], key: 'courage' };
      L.button('Repeat this act ×5', function () {
        for (var i = 0; i < 5; i++) { st.disp += 0.3 * (act.value - st.disp); st.hist.push(st.disp); }
        if (st.hist.length > 41) st.hist = st.hist.slice(-41);
        L.update();
      }, { primary: true });
      L.button('New person', function () { st.disp = 20; st.hist = [20]; L.update(); });
      var oV = L.out('This act is'), oC = L.out('Closeness to the mean'), oD = L.out('Character (disposition)');
      var g = k.g();
      L.on(function () {
        if (vir.value !== st.key) { st.key = vir.value; st.disp = 20; st.hist = [20]; }
        var v = V[vir.value], m = 25 + 0.5 * sit.value, x = act.value, W = 15;
        L.panel.querySelectorAll('.lab-f .lab-l span')[1].textContent = v[4];
        k.clear(g);
        var X0 = 60, XW = 680, sx = function (u) { return X0 + u / 100 * XW; };
        k.t(X0 + XW, 22, 'Scale: ' + v[3], { a: 'end', s: 14, dim: 1, p: g }); k.t(X0, 22, '▼ your act', { s: 14, w: 700, p: g }); k.t(X0 + 100, 22, '● your character', { s: 14, w: 700, f: P.purple, p: g });
        var lo = Math.max(0, m - W), hi = Math.min(100, m + W);
        k.box(sx(0), 56, sx(lo) - sx(0), 30, { rx: 0, fill: P.red, op: 0.22, stroke: 'none' }, g);
        k.box(sx(lo), 56, sx(hi) - sx(lo), 30, { rx: 0, fill: P.green, op: 0.35, stroke: P.green }, g);
        k.box(sx(hi), 56, sx(100) - sx(hi), 30, { rx: 0, fill: P.red, op: 0.22, stroke: 'none' }, g);
        k.t((sx(0) + sx(lo)) / 2, 110, v[0], { a: 'middle', s: 15, w: 700, f: P.red, p: g });
        k.t(sx(m), 110, v[1], { a: 'middle', s: 15, w: 700, f: P.green, p: g });
        k.t((sx(hi) + sx(100)) / 2, 110, v[2], { a: 'middle', s: 15, w: 700, f: P.red, p: g });
        k.el('path', { d: 'M' + sx(x) + ' 54 l-9 -14 h18 Z' }, g, 'fill:' + P.ink);
        k.el('circle', { cx: sx(st.disp), cy: 71, r: 8 }, g, 'fill:' + P.purple + ';stroke:var(--surface);stroke-width:2');
        /* habit chart */
        var cy0 = 160, ch = 140, n = st.hist.length;
        k.t(X0, cy0 - 10, 'Character over time (each step = one repetition)', { s: 14, dim: 1, p: g });
        k.box(X0, cy0, XW, ch, { rx: 6, fill: 'var(--surface)', op: 0.5 }, g);
        var sy = function (u) { return cy0 + ch - u / 100 * ch; };
        k.box(X0, sy(hi), XW, sy(lo) - sy(hi), { rx: 0, fill: P.green, op: 0.18, stroke: 'none' }, g);
        var d = st.hist.map(function (u, i) { return (i ? 'L' : 'M') + (X0 + i / 40 * XW).toFixed(1) + ' ' + sy(u).toFixed(1); }).join('');
        k.el('path', { d: d, fill: 'none', 'stroke-width': 3 }, g, 'stroke:' + P.purple);
        k.el('circle', { cx: X0 + (n - 1) / 40 * XW, cy: sy(st.disp), r: 5 }, g, 'fill:' + P.purple);
        k.t(X0, cy0 + ch + 22, 'repetitions: ' + (n - 1), { s: 14, dim: 1, p: g });
        k.t(X0 + XW, cy0 + ch + 22, 'green band = the mean for this situation', { a: 'end', s: 14, dim: 1, p: g });
        var zone = x < lo ? 0 : x > hi ? 2 : 1, close = Math.exp(-Math.pow((x - m) / 12, 2));
        var dz = st.disp < lo ? 0 : st.disp > hi ? 2 : 1;
        oV.set(v[zone], zone === 1 ? 'good' : 'bad');
        oC.set(Math.round(close * 100) + '%', close > 0.7 ? 'good' : close > 0.3 ? 'warn' : 'bad');
        oD.set(v[dz], dz === 1 ? 'good' : '');
        if (n > 1 && dz === 1 && zone === 1) L.say('Practice has made it <b>character</b>: your disposition now sits in the mean. “We become just by doing just acts.”');
        else if (n > 1 && dz !== 1) L.say('Repetition shapes you either way: your disposition is drifting toward <b>' + v[dz].toLowerCase() + '</b>. Habits can build vices too.');
        else if (zone === 1) L.say('<b>' + v[1] + '</b>: the right amount for this situation. Now press <b>Repeat</b> — one act is not yet a virtue.');
        else L.say('That is <b>' + v[zone].toLowerCase() + '</b>. Change the situation: the mean moves too — it is relative to the case, not a fixed midpoint.');
      });
    }
  };

  /* ---------- 4. Trolley: two theories, three cases ---------- */
  LABS['ethics-trolley'] = {
    title: 'Two theories, three cases — and you',
    goal: 'Choose a case and the numbers. See what a utilitarian and a Kantian would say, then cast your own vote and compare.',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var CASES = {
        lever: ['Lever', 'Divert the trolley onto a side track', 0, 'the one dies as a side effect'],
        bridge: ['Footbridge', 'Push a large man in front of the trolley', 1, 'he is used merely as a means'],
        organ: ['Transplant', 'A surgeon kills one patient for organs', 1, 'he is used merely as a means']
      };
      var cs = L.select({ label: 'Case', options: [['lever', 'Lever'], ['bridge', 'Footbridge'], ['organ', 'Transplant']], value: 'lever' });
      var five = L.slider({ label: 'People saved if you act', min: 1, max: 10, step: 1, value: 5 });
      var one = L.slider({ label: 'People killed if you act', min: 1, max: 5, step: 1, value: 1 });
      var votes = [];
      var vote = function (yes) { votes.push({ c: cs.value, n: five.value, m: one.value, yes: yes }); if (votes.length > 6) votes.shift(); L.update(); };
      L.button('I would act', function () { vote(true); }, { primary: true });
      L.button('I would not', function () { vote(false); });
      var oU = L.out('Utilitarian'), oK = L.out('Kantian'), oA = L.out('You agree with');
      var util = function (v) { return v.n > v.m; }, kant = function (v) { return CASES[v.c][2] ? false : true; };
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var c = CASES[cs.value], v = { c: cs.value, n: five.value, m: one.value };
        k.t(20, 30, c[0] + ': ' + c[1], { s: 17, w: 800, p: g });
        /* outcome bars */
        var sc = 30;
        k.t(20, 68, 'If you act', { s: 14, dim: 1, p: g });
        k.box(130, 54, v.n * sc, 20, { rx: 4, fill: P.green, stroke: 'none' }, g); k.t(136 + v.n * sc, 70, v.n + ' saved', { s: 14, w: 700, f: P.green, p: g });
        k.box(130, 80, v.m * sc, 20, { rx: 4, fill: P.red, stroke: 'none' }, g); k.t(136 + v.m * sc, 96, v.m + ' killed by you', { s: 14, w: 700, f: P.red, p: g });
        /* theory cards */
        var u = util(v), kk = kant(v);
        [[20, 'Utilitarianism', 'Bentham · Mill', u ? 'Act' : 'Don’t act', 'net ' + (v.n - v.m >= 0 ? '+' : '') + (v.n - v.m) + ' lives', u, P.blue],
         [410, 'Kant (deontology)', 'duties first', kk ? 'May act' : 'Don’t act', c[3], kk, P.purple]].forEach(function (t) {
          k.box(t[0], 120, 370, 84, { rx: 12, fill: t[6], op: 0.1, stroke: t[6] }, g);
          k.t(t[0] + 14, 146, t[1], { s: 16, w: 800, f: t[6], p: g }); k.t(t[0] + 356, 146, t[2], { a: 'end', s: 14, dim: 1, p: g });
          k.t(t[0] + 14, 176, t[3], { s: 18, w: 800, f: t[5] ? P.green : P.red, p: g });
          k.t(t[0] + 14, 196, t[4], { s: 14, dim: 1, p: g });
        });
        /* your votes */
        k.t(20, 234, 'Your votes', { s: 14, dim: 1, p: g });
        var au = 0, ak = 0;
        votes.forEach(function (x, i) {
          var y = 258 + Math.floor(i / 2) * 26, X = 20 + (i % 2) * 390, mu = util(x) === x.yes, mk = kant(x) === x.yes;
          if (mu) au++; if (mk) ak++;
          k.t(X, y, CASES[x.c][0] + ' ' + x.n + ' vs ' + x.m + ': ' + (x.yes ? 'act' : 'not'), { s: 14, w: 700, p: g });
          k.t(X + 230, y, (mu ? '✓' : '✗') + ' util', { s: 14, w: 700, f: mu ? P.blue : P.muted, p: g });
          k.t(X + 300, y, (mk ? '✓' : '✗') + ' Kant', { s: 14, w: 700, f: mk ? P.purple : P.muted, p: g });
        });
        if (!votes.length) k.t(20, 262, 'No votes yet — use the buttons.', { s: 14, dim: 1, p: g });
        oU.set(u ? 'act' : 'don’t', u ? 'good' : 'bad'); oK.set(kk ? 'may act' : 'don’t', kk ? 'good' : 'bad');
        oA.set(votes.length ? 'util ' + au + '/' + votes.length + ' · Kant ' + ak + '/' + votes.length : '–');
        var mixed = votes.length >= 2 && au < votes.length && ak < votes.length;
        if (mixed) L.say('Your votes match <b>neither</b> theory every time — like most people’s. That tension is what the trolley cases were built to reveal.');
        else if (cs.value !== 'lever' && u) L.say('Same numbers, different act: here the theories <b>split</b>. Counting says act; Kant says ' + c[3] + '.');
        else if (!u) L.say('With ' + v.n + ' saved and ' + v.m + ' killed, even the utilitarian says <b>don’t</b> — the total gets worse.');
        else L.say('In the lever case both theories can allow acting: the death is foreseen, not used as a tool. Now try the <b>footbridge</b>.');
      });
    }
  };

  /* ---------- 5. Stoicism: sort what is up to you ---------- */
  LABS['stoicism'] = {
    title: 'Up to me — or not?',
    goal: 'Sort each worry into Epictetus’ two circles. Then switch on the reframe: what part of an outside worry is still yours?',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var W = [
        ['Whether it rains on race day', 'rain', 0, 'pack a rain jacket'],
        ['How much I train this week', 'training', 1],
        ['What my colleague thinks of my idea', 'their view', 0, 'present it as clearly as I can'],
        ['Whether I win the race', 'winning', 0, 'run my best race'],
        ['How I respond to criticism', 'my response', 1],
        ['My train being late', 'late train', 0, 'leave earlier; stay calm'],
        ['Whether I keep my promise', 'my promise', 1],
        ['Catching a cold', 'illness', 0, 'sleep, eat and rest well'],
        ['My judgment about what happened', 'my judgment', 1],
        ['My reputation', 'reputation', 0, 'act honourably']
      ];
      var st = { i: 0, ans: [] };
      var pick = function (up) { if (st.i >= W.length) return; st.ans.push(up); st.i++; L.update(); };
      L.button('Up to me', function () { pick(1); }, { primary: true });
      L.button('Not up to me', function () { pick(0); });
      L.button('Start over', function () { st.i = 0; st.ans = []; L.update(); });
      var ref = L.check({ label: 'Show the Stoic reframe', value: false });
      var oS = L.out('Score'), oL = L.out('Sorted'), oE = L.out('Energy on what’s yours');
      var CX = 190, CY = 170, R = 150, r = 66;
      var g = k.g();
      L.on(function () {
        k.clear(g);
        k.el('circle', { cx: CX, cy: CY, r: R }, g, 'fill:' + P.muted + ';fill-opacity:.08;stroke:' + P.muted + ';stroke-width:2;stroke-dasharray:7 5');
        k.el('circle', { cx: CX, cy: CY, r: r }, g, 'fill:' + P.green + ';fill-opacity:.14;stroke:' + P.green + ';stroke-width:2.5');
        k.t(CX, CY - R + 30, 'not up to me', { a: 'middle', s: 14, dim: 1, p: g }); k.t(CX, CY + r - 10, 'up to me', { a: 'middle', s: 14, f: P.green, p: g });
        var score = 0, ins = [], outs = [];
        st.ans.forEach(function (a, i) { if (a === W[i][2]) score++; (a ? ins : outs).push(i); });
        ins.forEach(function (i, j) {
          var right = W[i][2] === 1;
          k.t(CX, CY - 34 + j * 19, W[i][1], { a: 'middle', s: 14, w: 700, f: right ? P.green : P.red, p: g });
        });
        outs.forEach(function (i, j) {
          var ang = -Math.PI / 2 + (j + 0.5) * (2 * Math.PI / 7) + 0.25, rr = 108, x = CX + rr * Math.cos(ang), y = CY + rr * Math.sin(ang) + 5;
          var right = W[i][2] === 0;
          k.t(x, y, W[i][1], { a: 'middle', s: 14, w: 700, f: right ? 'var(--muted)' : P.red, p: g });

        });
        /* current item */
        if (st.i < W.length) {
          k.t(390, 40, 'Worry ' + (st.i + 1) + ' of ' + W.length, { s: 14, dim: 1, p: g });
          var t = k.t(390, 76, '', { s: 20, w: 800, p: g }); k.wrap(t, '“' + W[st.i][0] + '”', 30, 26);
        } else {
          k.t(390, 40, 'All sorted', { s: 14, dim: 1, p: g });
          k.t(390, 76, score + ' / ' + W.length + ' in the right circle', { s: 20, w: 800, p: g, f: score === W.length ? P.green : P.ink });
        }
        var lastI = st.i - 1;
        if (lastI >= 0) {
          var okL = st.ans[lastI] === W[lastI][2];
          var f = k.t(390, 170, '', { s: 15, w: 700, p: g, f: okL ? P.green : P.red });
          k.wrap(f, (okL ? '✓ ' : '✗ ') + '“' + W[lastI][1] + '” is ' + (W[lastI][2] ? 'up to you.' : 'not up to you' + (ref.value ? ' — but you can ' + W[lastI][3] + '.' : '.')), 44, 20);
        }
        if (ref.value) {
          var rf = outs.filter(function (i) { return W[i][2] === 0; });
          k.t(390, 228, rf.length ? 'Reframe: the part that is still yours' : 'Reframe: sort an outside worry first', { s: 14, dim: 1, p: g });
          rf.forEach(function (i, j) { k.t(390, 250 + j * 18, W[i][1] + ' → ' + W[i][3], { s: 14, w: 600, f: P.green, p: g }); });
        }
        var n = st.ans.length, mine = n ? Math.round(100 * st.ans.filter(function (a, i) { return a === 1 && W[i][2] === 1; }).length / Math.max(1, W.filter(function (w, i) { return i < n && w[2] === 1; }).length)) : 0;
        oS.set(score + ' / ' + n, n && score === n ? 'good' : n ? 'warn' : '');
        oL.set(n + ' / ' + W.length); oE.set(n ? mine + '%' : '–', mine >= 80 ? 'good' : n ? 'warn' : '');
        if (!n) L.say('“Some things are up to us and some are not.” Sort each worry — be strict: is it <b>fully</b> yours?');
        else if (st.ans[n - 1] !== W[n - 1][2] && W[n - 1][2] === 0) L.say('Careful: <b>' + W[n - 1][1] + '</b> depends on the world or on other people. You can influence it, but it is not up to you.');
        else if (st.ans[n - 1] !== W[n - 1][2]) L.say('<b>' + W[n - 1][1] + '</b> is yours: your own choices and judgments are exactly what Stoics say we control.');
        else if (n === W.length) L.say('Done. Stoics put their effort into the small circle — and turn each outside worry into an <b>inside action</b> (switch on the reframe).');
        else L.say('Right. Notice how few things are fully up to us: our choices, effort, responses and judgments.');
      });
    }
  };

  /* ---------- 6. Existentialism: choices make the person ---------- */
  LABS['existentialism'] = {
    title: 'Make yourself, choice by choice',
    goal: 'No profile exists until you choose. Make five choices and watch your “essence” appear. Then try bad faith and see what happens to responsibility.',
    h: 340,
    build: function (L) {
      var k = kit(L), P = pal(L);
      var TR = ['courage', 'care', 'honesty', 'freedom', 'security'];
      var D = [
        ['Sartre’s student: his brother is dead, his mother depends on him.', ['Join the Free French', { courage: 2, freedom: 1 }], ['Stay with his mother', { care: 2, security: 1 }]],
        ['A friend asks you to lie for them.', ['Refuse, tell the truth', { honesty: 2 }], ['Cover for them', { care: 2 }]],
        ['A safe job offer, or your own risky project?', ['Take the safe job', { security: 2 }], ['Start the project', { freedom: 2, courage: 1 }]],
        ['A stranger is being harassed on the bus.', ['Step in', { courage: 2, care: 1 }], ['Look away', { security: 2 }]],
        ['Your team blames you unfairly.', ['Speak up', { honesty: 1, courage: 1 }], ['Let it go', { security: 1, care: 1 }]]
      ];
      var st = { picks: [] };
      var bA = L.button('Option A', function () { if (st.picks.length < D.length) { st.picks.push(0); L.update(); } }, { primary: true });
      var bB = L.button('Option B', function () { if (st.picks.length < D.length) { st.picks.push(1); L.update(); } }, { primary: true });
      L.button('Start over', function () { st.picks = []; L.update(); });
      var bf = L.check({ label: 'Bad faith: “I had no choice”', value: false });
      var oN = L.out('Choices made'), oR = L.out('Responsibility'), oE = L.out('Your essence so far');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var n = st.picks.length, score = {};
        TR.forEach(function (t) { score[t] = 0; });
        st.picks.forEach(function (p, i) { var eff = D[i][1 + p][1]; Object.keys(eff).forEach(function (t) { score[t] += eff[t]; }); });
        /* the current dilemma */
        if (n < D.length) {
          k.t(20, 30, 'Choice ' + (n + 1) + ' of ' + D.length, { s: 14, dim: 1, p: g });
          var t = k.t(20, 58, '', { s: 17, w: 800, p: g }); k.wrap(t, D[n][0], 46, 22);
          k.t(20, 112, 'A: ' + D[n][1][0], { s: 15, w: 700, f: P.blue, p: g });
          k.t(20, 136, 'B: ' + D[n][2][0], { s: 15, w: 700, f: P.purple, p: g });
          bA.textContent = 'A: ' + D[n][1][0]; bB.textContent = 'B: ' + D[n][2][0];
        } else {
          k.t(20, 30, 'Your life so far', { s: 14, dim: 1, p: g });
          bA.textContent = 'Option A'; bB.textContent = 'Option B';
        }
        bA.disabled = bB.disabled = n >= D.length;
        /* path of choices */
        st.picks.forEach(function (p, i) {
          var y = (n < D.length ? 170 : 60) + i * 30;
          k.el('circle', { cx: 30, cy: y - 5, r: 7 }, g, 'fill:' + (p ? P.purple : P.blue));
          if (i) k.line(30, y - 35, 30, y - 12, 'var(--line-strong)', 2, g);
          k.t(46, y, D[i][1 + p][0] + (bf.value ? ' — “I had no choice”' : ''), { s: 14, w: 700, p: g, f: bf.value ? P.muted : 'var(--text)' });
        });
        /* essence bars */
        k.t(470, 30, 'Essence — built from choices', { s: 14, dim: 1, p: g });
        var max = 6, top = null;
        TR.forEach(function (t, i) {
          var y = 54 + i * 46, w = score[t] / max * 220;
          k.t(470, y + 16, t, { s: 15, w: 700, p: g });
          k.box(560, y, 220, 24, { rx: 6, fill: 'var(--surface)', stroke: 'var(--line)' }, g);
          if (w > 0) k.box(560, y, w, 24, { rx: 6, fill: [P.red, P.green, P.blue, P.purple, P.amber][i], stroke: 'none', op: bf.value ? 0.35 : 0.9 }, g);
          if (!top || score[t] > score[top]) top = t;
        });
        if (!n) k.t(560, 300, 'empty: no blueprint yet', { s: 14, dim: 1, p: g });
        oN.set(n + ' / ' + D.length);
        oR.set(bf.value ? 'denied' : n ? '100% yours' : '–', bf.value ? 'bad' : n ? 'good' : '');
        oE.set(n && score[top] ? top : 'not yet', n ? 'good' : '');
        if (bf.value && n) L.say('<b>Bad faith</b>: “I had no choice” hides a choice you made. For Sartre, refusing to choose is itself a choice — the profile is still yours.');
        else if (!n) L.say('Existence precedes essence: right now there is <b>nothing</b> on the right. Make a choice.');
        else if (n === 1) L.say('Sartre’s real student case: no rulebook could decide it for him. Whatever you picked, you <b>made</b> that value yours.');
        else if (n === D.length) L.say('Your “essence” — mostly <b>' + top + '</b> — did not come first. It is the sum of what you chose. Start over and choose differently: a different person appears.');
        else L.say('Each choice adds to who you are. Nothing on the right existed before you acted.');
      });
    }
  };

})();
