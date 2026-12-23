/* Teams track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Simulators are simple, labelled models of the ideas taught in each scene. */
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
  /* ======================= Tuckman stages ======================= */
  LABS['tuckman-stages'] = {
    title: 'Lead a team through its stages',
    goal: 'Each round, pick a leadership style. The right style moves the team on; the wrong one stalls it. Try adding a new member.',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var STG = ['Forming', 'Storming', 'Norming', 'Performing', 'Adjourning'];
      var FIT = ['Direct', 'Coach', 'Support', 'Delegate', 'Recognise'];
      var BASE = [40, 28, 60, 90, 70];
      var COL = [C.blue, C.red, C.amber, C.green, C.purple];
      var st;
      function reset() { st = { s: 0, prog: 0, hist: [{ p: 40, s: 0 }], last: null }; }
      reset();
      function act(style) {
        if (st.hist.length > 24) return;
        var ok = style === FIT[st.s], p;
        if (ok) { st.prog++; p = BASE[st.s] + 4 * st.prog; if (st.prog >= 2 && st.s < 3) { st.s++; st.prog = 0; } }
        else { st.prog = 0; p = BASE[st.s] - 15; }
        st.last = { ok: ok, style: style };
        st.hist.push({ p: Math.max(5, Math.min(100, p)), s: st.s });
        L.update();
      }
      FIT.forEach(function (f) { L.button(f, function () { act(f); }); });
      L.button('New member joins', function () { st.s = 0; st.prog = 0; st.last = { join: true }; st.hist.push({ p: 38, s: 0 }); L.update(); });
      L.button('Project ends', function () { st.s = 4; st.prog = 0; st.last = { end: true }; st.hist.push({ p: 70, s: 4 }); L.update(); });
      L.button('Reset', function () { reset(); L.update(); });
      var oS = L.out('Stage'), oP = L.out('Performance');
      var ch = k.chart(60, 70, 700, 210, 24, 100, 'rounds', 'performance');
      var g = k.g(), pills = k.g();
      L.on(function () {
        k.clear(g); k.clear(pills);
        STG.forEach(function (s, i) {
          var x = 60 + i * 142;
          k.box(x, 14, 132, 32, { rx: 16, fill: i === st.s ? COL[i] : 'var(--surface)', stroke: COL[i], sw: 2 }, pills);
          k.t(x + 66, 35, s, { a: 'middle', s: 15, w: 700, f: i === st.s ? '#fff' : COL[i], p: pills });
        });
        var d = st.hist.map(function (h, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(h.p).toFixed(1); }).join('');
        k.el('path', { d: d, fill: 'none', 'stroke-width': 3 }, g, 'stroke:var(--text)');
        st.hist.forEach(function (h, i) { k.el('circle', { cx: ch.sx(i), cy: ch.sy(h.p), r: 7 }, g, 'fill:' + COL[h.s]); });
        var cur = st.hist[st.hist.length - 1];
        oS.set(STG[st.s]); oP.set(cur.p + '%', cur.p >= 80 ? 'good' : cur.p < 35 ? 'bad' : '');
        var lst = st.last;
        L.say(!lst ? 'Forming: polite and unsure of goals. Which style does a new team need?'
          : lst.join ? 'A newcomer joined — <b>change can send a team back</b> to Forming. Direct again: goals, roles, rules.'
          : lst.end ? 'Adjourning: wrap up, celebrate, part. The leader <b>recognises the work</b> and keeps the lessons.'
          : lst.ok ? '✓ <b>' + lst.style + '</b> fits ' + STG[st.s === 0 ? 0 : (st.prog === 0 && st.s > 0 ? st.s - 1 : st.s)].toLowerCase() + '. Style arc: direct → coach → support → delegate (tell → trust).'
          : '✗ <b>' + lst.style + '</b> doesn’t fit ' + STG[st.s] + ' — performance drops. ' + STG[st.s] + ' needs: <b>' + FIT[st.s].toLowerCase() + '</b>.');
      });
    }
  };

  /* ======================= Psychological safety ======================= */
  LABS['psychological-safety'] = {
    title: 'Does your team speak up about mistakes?',
    goal: 'Choose how the leader responds when someone admits a mistake, and which habits they practise. Run weeks and watch the hidden problems. (Illustrative model.)',
    h: 330,
    build: function (L) {
      var k = kit(L), rnd;
      var resp = L.select({ label: 'When someone admits a mistake, the leader…', options: [['blame', 'Blames'], ['learn', 'Thanks + “what can we learn?”']], value: 'blame' });
      var hab = ['Frame the work as learning', 'Admit own fallibility', 'Ask questions, invite input'].map(function (h) { return L.check({ label: h, value: false }); });
      var st;
      function reset() { rnd = L.rand(21); st = { wk: 0, safe: 0.35, rep: 0, hid: 0, hist: [0.35], speak: [] }; }
      reset();
      function week() {
        if (st.wk >= 20) return;
        var on = hab.filter(function (h) { return h.value; }).length;
        st.speak = [];
        for (var i = 0; i < 6; i++) {
          var mist = rnd() < 0.4, talk = mist && rnd() < st.safe;
          st.speak.push(mist ? (talk ? 'spoke' : 'silent') : 'ok');
          if (mist && talk) { st.rep++; st.safe += resp.value === 'blame' ? -0.07 : 0.04; }
          else if (mist) st.hid += 1;
        }
        st.hid = st.hid * (st.wk % 2 ? 1.1 : 1);
        st.safe += 0.025 * on - 0.01;
        st.safe = Math.max(0.03, Math.min(0.97, st.safe));
        st.wk++; st.hist.push(st.safe);
      }
      L.button('Run a week', function () { week(); L.update(); }, { primary: true });
      L.button('+5 weeks', function () { for (var i = 0; i < 5; i++) week(); L.update(); });
      L.button('Reset', function () { reset(); L.update(); });
      var oS = L.out('Safety'), oR = L.out('Mistakes reported'), oH = L.out('Hidden problems');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var CX = 170, CY = 160;
        k.el('circle', { cx: CX, cy: CY, r: 34 }, g, 'fill:' + C.purple);
        k.t(CX, CY + 5, 'Lead', { a: 'middle', f: '#fff', w: 800, s: 15, p: g });
        for (var i = 0; i < 6; i++) {
          var a = i / 6 * Math.PI * 2 - Math.PI / 2, x = CX + 110 * Math.cos(a), y = CY + 110 * Math.sin(a), s = st.speak[i] || 'ok';
          k.el('circle', { cx: x, cy: y, r: 22 }, g, 'fill:' + (s === 'spoke' ? C.green : s === 'silent' ? C.red : C.blue));
          if (s !== 'ok') k.t(x, y + 42, s === 'spoke' ? '“I made a mistake”' : '(silent)', { a: 'middle', s: 13.5, p: g, f: s === 'spoke' ? C.green : C.red, w: 700 });
        }
        var ch = k.chart(400, 40, 360, 150, 20, 1, 'weeks', 'psychological safety');
        g.appendChild(ch.g);
        k.el('path', { d: st.hist.map(function (v, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(v).toFixed(1); }).join(''), fill: 'none', 'stroke-width': 3 }, g, 'stroke:' + C.teal);
        k.t(400, 240, 'Hidden problems pile', { s: 14, dim: 1, p: g });
        var n = Math.min(40, Math.round(st.hid));
        for (i = 0; i < n; i++) k.box(400 + (i % 20) * 18, 300 - Math.floor(i / 20) * 18 - 14, 14, 14, { rx: 3, fill: C.red, stroke: 'transparent' }, g);
        oS.set(k.pct(st.safe), st.safe > 0.65 ? 'good' : st.safe < 0.3 ? 'bad' : 'warn');
        oR.set(st.rep + ''); oH.set(Math.round(st.hid) + '', st.hid > 10 ? 'bad' : '');
        L.say(!st.wk ? 'Safety = a shared belief that the team is safe for interpersonal risk-taking (Edmondson, 1999).'
          : resp.value === 'blame' && st.safe < 0.3 ? '“If I admit it, I’ll look bad…” — blame teaches <b>silence</b>, and the hidden problems grow.'
          : st.safe > 0.65 ? 'People speak up early, so problems get fixed while small. Leaders go first: frame learning, admit fallibility, ask.'
          : 'Week ' + st.wk + ': each admitted mistake met with ' + (resp.value === 'blame' ? 'blame lowers' : 'thanks raises') + ' safety.');
      });
    }
  };

  /* ======================= RACI matrix editor ======================= */
  LABS['raci'] = {
    title: 'Fix the RACI chart for a product launch',
    goal: 'Click a cell to cycle R → A → C → I → empty. Rules: exactly one A per task, at least one R, and few Cs.',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var ROLES = ['Sponsor', 'Dev', 'Design', 'Mktg', 'Sales', 'Support'];
      var TASKS = ['Set launch date', 'Build the feature', 'Launch campaign', 'Pricing page'];
      var START = [['C', 'C', 'I', 'R', 'I', 'I'], ['A', 'R', 'R', 'R', 'I', ''], ['C', 'C', 'C', 'A', 'R', 'C'], ['A', 'I', 'R', 'C', 'C', 'I']];
      var M = START.map(function (r) { return r.slice(); });
      var CYC = ['', 'R', 'A', 'C', 'I'];
      var COL = { R: C.blue, A: C.red, C: C.amber, I: C.teal };
      var X0 = 170, Y0 = 50, CW = 60, RH = 52;
      var g = k.g();
      L.button('Reset', function () { M = START.map(function (r) { return r.slice(); }); L.update(); });
      var oE = L.out('Problems'), oA = L.out('Tasks with one A');
      function issues(row) {
        var c = { R: 0, A: 0, C: 0, I: 0 }; row.forEach(function (v) { if (v) c[v]++; });
        var out = [];
        if (c.A === 0) out.push(['No A → nobody decides', 'bad']);
        if (c.A > 1) out.push([c.A + ' As → who owns it?', 'bad']);
        if (c.R === 0) out.push(['No R → nobody does it', 'bad']);
        if (c.R > 1) out.push([c.R + ' Rs → duplicated or dropped work', 'warn']);
        if (c.C > 2) out.push([c.C + ' Cs → decision by committee', 'warn']);
        return out;
      }
      L.on(function () {
        k.clear(g);
        ROLES.forEach(function (r, j) { k.t(X0 + j * CW + CW / 2, Y0 - 14, r, { a: 'middle', s: 14, w: 700, p: g }); });
        var total = 0, oneA = 0;
        TASKS.forEach(function (t, i) {
          var y = Y0 + i * RH;
          k.t(20, y + 31, t, { s: 15, w: 700, p: g });
          M[i].forEach(function (v, j) {
            var r = k.box(X0 + j * CW + 4, y + 6, CW - 8, RH - 12, { rx: 8, fill: v ? COL[v] : 'var(--surface)' }, g);
            r.style.cursor = 'pointer';
            r.addEventListener('click', function () { M[i][j] = CYC[(CYC.indexOf(M[i][j]) + 1) % CYC.length]; L.update(); });
            llKey(r, 'm' + i + '-' + j, t + ', column ' + (j + 1) + ': ' + (v || 'empty'), function () { M[i][j] = CYC[(CYC.indexOf(M[i][j]) + 1) % CYC.length]; L.update(); });
            var tx = k.t(X0 + j * CW + CW / 2, y + 32, v, { a: 'middle', s: 18, w: 800, f: '#fff', p: g });
            tx.style.pointerEvents = 'none';
          });
          var is = issues(M[i]);
          total += is.length; if (M[i].filter(function (v) { return v === 'A'; }).length === 1) oneA++;
          k.t(X0 + ROLES.length * CW + 16, y + 31, is.length ? is[0][0] : '✓ clear owner', { s: 14, w: 700, p: g, f: is.length ? (is[0][1] === 'bad' ? C.red : C.amber) : C.green });
        });
        k.t(20, 290, 'R does the work · A owns the outcome · C asked before (two-way) · I told after (one-way)', { s: 14, dim: 1, p: g });
        oE.set(total + '', total ? 'bad' : 'good'); oA.set(oneA + ' / ' + TASKS.length, oneA === TASKS.length ? 'good' : 'warn');
        L.say(total ? 'Fix each row: give it exactly one <b>A</b> and one <b>R</b>; turn extra Cs into Is (Is are cheap).'
          : '✓ Clear owners, no dropped balls, no duplicated work.');
      });
    }
  };

  /* ======================= Communication channels ======================= */
  LABS['communication-channels'] = {
    title: 'Watch the channels explode: n(n−1)/2',
    goal: 'Add people and watch the lines multiply. Then split them into small teams linked by their leads.',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var n = L.slider({ label: 'People', min: 2, max: 30, step: 1, value: 10 });
      var split = L.check({ label: 'Split into teams of 5, leads link teams', value: false });
      var oC = L.out('Channels'), oP = L.out('Per person (avg)');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var N = n.value, pts = [], edges = [];
        if (!split.value) {
          for (var i = 0; i < N; i++) { var a = i / N * Math.PI * 2 - Math.PI / 2; pts.push([260 + 140 * Math.cos(a), 170 + 140 * Math.sin(a), 0]); }
          for (i = 0; i < N; i++) for (var j = i + 1; j < N; j++) edges.push([i, j]);
        } else {
          var T = Math.ceil(N / 5), idx = 0, leads = [];
          for (var t = 0; t < T; t++) {
            var size = Math.min(5, N - t * 5), ta = t / T * Math.PI * 2 - Math.PI / 2;
            var cx = 260 + (T > 1 ? 105 : 0) * Math.cos(ta), cy = 170 + (T > 1 ? 105 : 0) * Math.sin(ta), start = idx;
            for (var m = 0; m < size; m++) { var b = m / size * Math.PI * 2; pts.push([cx + 40 * Math.cos(b), cy + 40 * Math.sin(b), t]); idx++; }
            for (i = start; i < idx; i++) for (j = i + 1; j < idx; j++) edges.push([i, j]);
            leads.push(start);
          }
          for (i = 0; i < leads.length; i++) for (j = i + 1; j < leads.length; j++) edges.push([leads[i], leads[j], 1]);
        }
        edges.forEach(function (e) {
          k.el('line', { x1: pts[e[0]][0], y1: pts[e[0]][1], x2: pts[e[1]][0], y2: pts[e[1]][1], 'stroke-width': e[2] ? 2.5 : 1.2 }, g, 'stroke:' + (e[2] ? C.red : C.blue) + ';stroke-opacity:' + (e[2] ? 0.9 : Math.max(0.15, 0.7 - N / 50)));
        });
        pts.forEach(function (p) { k.el('circle', { cx: p[0], cy: p[1], r: 9 }, g, 'fill:' + [C.purple, C.teal, C.amber, C.green, C.blue, C.red][p[2] % 6] + ';stroke:var(--surface);stroke-width:2'); });
        var full = N * (N - 1) / 2, ch = edges.length;
        k.t(500, 70, 'Everyone talks to everyone', { s: 15, dim: 1, p: g });
        k.t(500, 104, N + ' people → ' + full + ' channels', { s: 22, w: 800, p: g });
        if (split.value) {
          k.t(500, 160, 'Small teams + leads', { s: 15, dim: 1, p: g });
          k.t(500, 194, ch + ' channels', { s: 22, w: 800, p: g, f: C.green });
          k.t(500, 222, Math.round((1 - ch / full) * 100) + '% fewer', { s: 16, w: 700, p: g, f: C.green });
        }
        k.t(500, 290, '5× the people (3 → 15)', { s: 14, dim: 1, p: g });
        k.t(500, 312, '= 35× the channels (3 → 105)', { s: 14, dim: 1, p: g });
        oC.set(ch + '', ch > 100 ? 'bad' : ch > 40 ? 'warn' : 'good');
        oP.set((2 * ch / N).toFixed(1));
        L.say(split.value ? 'Small teams with clear interfaces: the leads link the teams (red), so channels grow far more slowly.'
          : N >= 15 ? '<b>Brooks’s law</b>: adding people to a late project makes it later — every newcomer adds ' + (N - 1) + ' more channels and needs ramp-up.'
          : 'Channels grow with the <b>square</b> of team size: n(n−1)/2.');
      });
    }
  };

  /* ======================= Scrum sprint simulator ======================= */
  LABS['scrum'] = {
    title: 'Run a two-week sprint',
    goal: 'The Product Owner has ordered the backlog. Plan the sprint, run the days, and see what reaches the increment. (Illustrative model.)',
    h: 340,
    build: function (L) {
      var k = kit(L), rnd;
      var ITEMS = [['Login', 5], ['Search', 3], ['Checkout', 8], ['Profile', 2], ['Reviews', 5], ['Wishlist', 3], ['Alerts', 2], ['Reports', 8]];
      var cap = L.slider({ label: 'Planned capacity (points)', min: 8, max: 26, step: 1, value: 16 });
      var sm = L.check({ label: 'Daily Scrum + Scrum Master clears blockers', value: true });
      var retro = L.check({ label: 'Act on the retrospective', value: true });
      var st;
      function reset() { rnd = L.rand(9); st = { backlog: ITEMS.map(function (i) { return { n: i[0], p: i[1], left: i[1] }; }), sprint: [], day: 0, no: 0, vel: 14, burn: [], done: [], log: '' }; }
      reset();
      function plan() {
        if (st.sprint.length && st.day < 10) return;
        st.no++; st.day = 0; st.burn = []; st.sprint = []; var sum = 0;
        while (st.backlog.length && sum + st.backlog[0].left <= cap.value) { var it = st.backlog.shift(); sum += it.left; st.sprint.push(it); }
        st.burn.push(sum); st.log = 'Sprint planning: goal + ' + st.sprint.length + ' items (' + sum + ' pts) → the sprint backlog.';
      }
      function day() {
        if (!st.sprint.length) plan();
        if (st.day >= 10) return;
        var blocked = rnd() < 0.3, work = st.vel / 10 * (blocked ? (sm.value ? 0.8 : 0.3) : 1);
        for (var i = 0; i < st.sprint.length && work > 0; i++) { var it = st.sprint[i], d = Math.min(it.left, work); it.left -= d; work -= d; }
        st.day++;
        st.burn.push(st.sprint.reduce(function (s, x) { return s + x.left; }, 0));
        st.log = 'Day ' + st.day + ' Daily Scrum: ' + (blocked ? (sm.value ? 'blocker raised and cleared fast.' : 'blocked — nobody clears it.') : 'on track.');
        if (st.day === 10) {
          var done = st.sprint.filter(function (x) { return x.left < 0.01; }), undone = st.sprint.filter(function (x) { return x.left >= 0.01; });
          st.done = st.done.concat(done.map(function (x) { return x.n; }));
          st.backlog = undone.concat(st.backlog);
          st.log = 'Review: ' + done.length + ' items in the increment' + (undone.length ? ', ' + undone.length + ' back to the backlog' : '') + '. Retro: ' + (retro.value ? 'one improvement → faster next sprint.' : 'no change.');
          if (retro.value) st.vel = Math.min(24, st.vel * 1.12);
        }
      }
      L.button('Next day', function () { day(); L.update(); }, { primary: true });
      L.button('Finish sprint', function () { if (!st.sprint.length || st.day >= 10) { plan(); } while (st.day < 10) day(); L.update(); });
      L.button('Reset', function () { reset(); L.update(); });
      var oS = L.out('Sprint · day'), oD = L.out('Done items'), oV = L.out('Velocity');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        k.t(20, 26, 'Product backlog', { s: 14, dim: 1, p: g });
        st.backlog.slice(0, 7).forEach(function (it, i) {
          k.box(20, 36 + i * 34, 170, 28, { rx: 8 }, g);
          k.t(30, 56 + i * 34, it.n, { s: 14, w: 700, p: g }); k.t(180, 56 + i * 34, it.left.toFixed(0) + ' pt', { a: 'end', s: 14, dim: 1, p: g });
        });
        k.t(220, 26, 'Sprint ' + (st.no || 1) + ' backlog', { s: 14, dim: 1, p: g });
        st.sprint.forEach(function (it, i) {
          var f = 1 - it.left / it.p;
          k.box(220, 36 + i * 34, 170, 28, { rx: 8 }, g);
          k.box(220, 36 + i * 34, Math.max(0, 170 * f), 28, { rx: 8, fill: f >= 0.999 ? C.green : C.amber, stroke: 'transparent', op: 0.55 }, g);
          k.t(230, 56 + i * 34, it.n, { s: 14, w: 700, p: g }); k.t(380, 56 + i * 34, f >= 0.999 ? 'done' : Math.round(f * 100) + '%', { a: 'end', s: 14, p: g });
        });
        var ch = k.chart(450, 40, 320, 200, 10, 26, 'days', 'points left (burndown)');
        g.appendChild(ch.g);
        if (st.burn.length) {
          k.line(ch.sx(0), ch.sy(st.burn[0]), ch.sx(10), ch.sy(0), 'var(--line-strong)', 1.5, g, '5 4');
          k.el('path', { d: st.burn.map(function (v, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(v).toFixed(1); }).join(''), fill: 'none', 'stroke-width': 3 }, g, 'stroke:' + C.red);
        }
        var t = k.t(20, 300, '', { s: 15, w: 700, p: g }); k.wrap(t, st.log || 'Press “Next day” — sprint planning happens first.', 90, 20);
        oS.set((st.no || 1) + ' · ' + st.day + '/10'); oD.set(st.done.length + ''); oV.set(st.vel.toFixed(1) + ' pt');
        L.say('Roles: <b>PO</b> maximises value (orders the backlog), <b>Scrum Master</b> coaches and clears blockers, <b>Developers</b> build the increment. A sprint is ≤ 1 month; the next starts right away.');
      });
    }
  };

  /* ======================= Team decisions ======================= */
  LABS['decision-making'] = {
    title: 'Who decides? Match the method to the decision',
    goal: 'Set how urgent the decision is and how much buy-in it needs. The chart ranks the five methods — speed vs buy-in.',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var DELEG = 'Delegated';
      var M = [['Autocratic', 5, 1, 'leader decides alone'], ['Consultative', 4, 3, 'ask input, leader decides'], ['Consensus', 1, 5, 'everyone must agree'], ['Consent', 3, 4, 'go unless a strong objection'], [DELEG, 4, 3, 'closest person/team decides']];
      var urg = L.slider({ label: 'Urgency', min: 1, max: 5, step: 1, value: 2, fmt: function (v) { return ['', 'none', 'low', 'medium', 'high', 'crisis'][v]; } });
      var buy = L.slider({ label: 'Buy-in needed', min: 1, max: 5, step: 1, value: 4, fmt: function (v) { return ['', 'none', 'low', 'medium', 'high', 'everyone'][v]; } });
      var near = L.check({ label: 'Expertise sits with one team', value: false });
      var oB = L.out('Best fit'), oT = L.out('Trade-off');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var rows = M.map(function (m) {
          var b = m[2] + (m[0] === DELEG && near.value ? 1.5 : 0), s = m[1];
          return { n: m[0], d: m[3], s: s, b: b, fit: urg.value * s + buy.value * b };
        }).sort(function (a, b) { return b.fit - a.fit; });
        var max = rows[0].fit;
        k.t(20, 26, 'Fit = urgency × speed + buy-in need × buy-in', { s: 14, dim: 1, p: g });
        rows.forEach(function (r, i) {
          var y = 44 + i * 54;
          k.t(20, y + 22, r.n, { s: 16, w: 800, p: g }); k.t(20, y + 42, r.d, { s: 13.5, dim: 1, p: g });
          k.box(250, y + 6, 430 * r.fit / max, 30, { rx: 8, fill: i === 0 ? C.green : C.blue, stroke: 'transparent', op: i === 0 ? 1 : 0.55 }, g);
          k.t(260, y + 27, 'speed ' + r.s + ' · buy-in ' + r.b, { s: 14, w: 700, f: '#fff', p: g });
        });
        oB.set(rows[0].n, 'good'); oT.set(urg.value >= buy.value ? 'speed' : 'buy-in');
        L.say('<b>' + rows[0].n + '</b> fits best here. Whatever you pick, name the roles up front (DACI: one Approver), then <b>disagree and commit</b> and write it down.');
      });
    }
  };

  /* ======================= Remote overlap ======================= */
  LABS['remote-teams'] = {
    title: 'Find the overlap across time zones',
    goal: 'Drag each person’s working day (their local 8-hour block) along the UTC clock. The shared window is where live meetings fit.',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var TOKYO = 'Tokyo';
      var P = [['London', 0, 9], ['New York', -5, 9], ['São Paulo', -3, 9], ['Bengaluru', 5.5, 9], [TOKYO, 9, 9]];
      var X0 = 150, W = 620, HR = W / 24, Y0 = 50, RH = 42;
      var oO = L.out('Shared window'), oN = L.out('Default mode');
      var show = P.map(function (p) { return L.check({ label: 'Include ' + p[0], value: p[0] !== TOKYO }); });
      L.button('Reset hours', function () { P.forEach(function (p) { p[2] = 9; }); L.update(); });
      for (var h = 0; h <= 24; h += 3) {
        k.line(X0 + h * HR, Y0 - 6, X0 + h * HR, Y0 + RH * 5 + 4, 'var(--line)', 1);
        k.t(X0 + h * HR, Y0 - 12, (h < 10 ? '0' : '') + h + ':00', { a: 'middle', s: 13, dim: 1 });
      }
      k.t(X0 + W / 2, Y0 + RH * 5 + 26, 'UTC', { a: 'middle', s: 13, dim: 1 });
      var ov = k.el('rect', { y: Y0 - 4, height: RH * 5 + 8, rx: 6 }, null, 'fill:' + C.green + ';fill-opacity:.18');
      var bars = P.map(function (p, i) {
        var y = Y0 + i * RH;
        var name = k.t(20, y + 25, p[0], { s: 15, w: 700 });
        var g = k.g();
        var a = k.box(0, y + 6, 0, RH - 14, { rx: 8, fill: C.blue, stroke: 'transparent' }, g);
        var b = k.box(0, y + 6, 0, RH - 14, { rx: 8, fill: C.blue, stroke: 'transparent' }, g);
        var lt = k.t(0, y + 26, '', { s: 13.5, w: 700, f: '#fff', p: g });
        [a, b].forEach(function (r) {
          L.drag(r, function (x) {
            var utc = (x - X0) / HR - 4;
            p[2] = Math.max(5, Math.min(14, Math.round((utc + p[1]) * 2) / 2));
            L.update();
          });
        });
        return { a: a, b: b, lt: lt, name: name };
      });
      /* keyboard path (drag stays as a shortcut) */
      var who = L.select({ label: 'Person', options: P.map(function (p, i) { return [i, p[0]]; }), value: 0 });
      var hm = function (v) { return Math.floor(v) + ':' + (v % 1 ? '30' : '00'); };
      var stS = L.slider({ label: 'Their local start time', min: 5, max: 14, step: 0.5, value: P[0][2], fmt: hm });
      stS.input.addEventListener('input', function () { P[+who.value][2] = stS.value; }, true);
      L.on(function () { stS.set(P[+who.value][2]); });
      L.on(function () {
        var cover = new Array(96).fill(0), used = 0;
        P.forEach(function (p, i) {
          var on = show[i].value, s = ((p[2] - p[1]) % 24 + 24) % 24, e = s + 8, bb = bars[i];
          bb.name.style.opacity = on ? 1 : 0.35;
          var col = on ? C.blue : 'var(--line-strong)';
          [bb.a, bb.b].forEach(function (r) { r.style.fill = col; });
          if (e <= 24) { bb.a.setAttribute('x', X0 + s * HR); bb.a.setAttribute('width', 8 * HR); bb.b.setAttribute('width', 0); }
          else { bb.a.setAttribute('x', X0 + s * HR); bb.a.setAttribute('width', (24 - s) * HR); bb.b.setAttribute('x', X0); bb.b.setAttribute('width', (e - 24) * HR); }
          bb.lt.setAttribute('x', X0 + Math.min(s, 21) * HR + 8);
          var hh = function (v) { var m = Math.round((v % 24) * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
          bb.lt.textContent = hh(p[2]) + '–' + hh(p[2] + 8) + ' local';
          if (on) { used++; for (var q = 0; q < 32; q++) cover[Math.round(s * 4 + q) % 96]++; }
        });
        var best = 0, bs = -1, run = 0, rs = 0;
        for (var r = 0; r < 192; r++) { var q = r % 96; if (cover[q] === used && used) { if (!run) rs = r; run++; if (run > best && run <= 96) { best = run; bs = rs; } } else run = 0; }
        if (best) { ov.setAttribute('x', X0 + (bs % 96) * HR / 4); ov.setAttribute('width', Math.min(96 - (bs % 96), best) * HR / 4); ov.style.display = ''; } else ov.style.display = 'none';
        var hrs = best / 4;
        oO.set(hrs ? hrs + ' h' : 'none', hrs >= 2 ? 'good' : hrs ? 'warn' : 'bad');
        oN.set(hrs >= 2 ? 'sync ok' : 'async first', hrs >= 2 ? 'good' : 'warn');
        L.say(!hrs ? 'No shared hour: make <b>async the default</b> — docs, threads, recorded video — and rotate meeting times fairly.'
          : hrs < 2 ? 'Only ' + hrs + ' h overlap: <b>protect it</b> for debate, 1:1s and connection; write status updates instead of meeting.'
          : hrs + ' h shared window. Protect it — and still log decisions in writing with owner + date.');
      });
    }
  };

  /* ======================= Five dysfunctions ======================= */
  LABS['five-dysfunctions'] = {
    title: 'Build the team from the bottom up',
    goal: 'Each level rests on the one below: a level can be no healthier than its foundation. Raise accountability with low trust and see.',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var LV = [['Trust', '“I was wrong — can you help?”'], ['Healthy conflict', 'debate ideas, not people'], ['Commitment', 'clarity; disagree and commit'], ['Accountability', 'peers hold peers'], ['Results', 'one shared scoreboard']];
      var sl = LV.map(function (l, i) { return L.slider({ label: l[0], min: 0, max: 100, step: 5, value: [30, 70, 80, 90, 90][i], fmt: function (v) { return v + '%'; } }); });
      var oR = L.out('Effective results'), oW = L.out('Weakest base');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var eff = [], prev = 100;
        sl.forEach(function (s) { var e = Math.min(s.value, prev); eff.push(e); prev = e; });
        var root = 0; for (var i = 0; i < 5; i++) { if (sl[i].value === eff[4]) { root = i; break; } }
        LV.forEach(function (l, i) {
          var y = 270 - i * 56, half = 270 - i * 45, cx = 290;
          k.box(cx - half, y, 2 * half, 50, { rx: 10, fill: 'var(--surface-2)' }, g);
          k.box(cx - half, y, Math.max(0, 2 * half * eff[i] / 100), 50, { rx: 10, fill: eff[i] >= 70 ? C.green : eff[i] >= 40 ? C.amber : C.red, stroke: 'transparent', op: 0.85 }, g);
          if (sl[i].value > eff[i]) k.el('rect', { x: cx - half + 2 * half * eff[i] / 100, y: y + 2, width: 2 * half * (sl[i].value - eff[i]) / 100, height: 46, rx: 8, 'stroke-dasharray': '5 4', fill: 'none', 'stroke-width': 2 }, g, 'stroke:var(--muted)');
          k.t(cx, y + 22, (i + 1) + '. ' + l[0] + '  ' + eff[i] + '%', { a: 'middle', s: 15, w: 800, p: g });
          k.t(cx, y + 40, l[1], { a: 'middle', s: 13.5, p: g });
        });
        k.t(600, 130, 'Dashed = effort', { s: 14, dim: 1, p: g });
        k.t(600, 150, 'capped by a weaker', { s: 14, dim: 1, p: g });
        k.t(600, 170, 'level below', { s: 14, dim: 1, p: g });
        oR.set(eff[4] + '%', eff[4] >= 70 ? 'good' : eff[4] >= 40 ? 'warn' : 'bad');
        oW.set(LV[root][0], root === 0 && eff[4] < 70 ? 'bad' : '');
        L.say(eff[4] < sl[4].value ? 'Results are capped at <b>' + eff[4] + '%</b> by ' + LV[root][0].toLowerCase() + '. Fix the base first — the leader goes first by showing vulnerability.'
          : 'Every level stands on a solid base: results can be as strong as the team aims for.');
      });
    }
  };

  /* ======================= Scaling teams ======================= */
  LABS['scaling-teams'] = {
    title: 'Grow from a startup to 300 people',
    goal: 'Increase headcount and choose a team size. Compare everyone-talks-to-everyone with small, long-lived teams grouped into units below ~150.',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var n = L.slider({ label: 'Headcount', min: 5, max: 300, step: 5, value: 60 });
      var ts = L.slider({ label: 'Team size (two-pizza)', min: 5, max: 9, step: 1, value: 7 });
      var oL = L.out('Lines if unstructured'), oT = L.out('Teams'), oU = L.out('Units (< ~150)');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var N = n.value, T = Math.ceil(N / ts.value), U = Math.ceil(N / 150), lines = N * (N - 1) / 2;
        var perUnit = Math.ceil(T / U), uw = 500 / U;
        for (var u = 0; u < U; u++) {
          var ux = 20 + u * uw;
          k.box(ux + 4, 20, uw - 8, 300, { rx: 14, fill: 'transparent', stroke: C.purple, sw: 2 }, g);
          k.t(ux + uw / 2, 42, 'Unit ' + (u + 1), { a: 'middle', s: 14, w: 700, f: C.purple, p: g });
          var tIn = Math.min(perUnit, T - u * perUnit), cols = Math.max(1, Math.floor((uw - 20) / 46));
          for (var t = 0; t < tIn; t++) {
            var tx = ux + 14 + (t % cols) * 46, ty = 56 + Math.floor(t / cols) * 46;
            if (ty > 290) break;
            var size = Math.min(ts.value, N - (u * perUnit + t) * ts.value);
            k.box(tx, ty, 40, 40, { rx: 10, fill: [C.blue, C.teal, C.amber, C.red][t % 4], stroke: 'transparent', op: 0.85 }, g);
            k.t(tx + 20, ty + 26, size, { a: 'middle', s: 15, w: 800, f: '#fff', p: g });
          }
        }
        k.t(540, 50, 'Everyone-to-everyone', { s: 14, dim: 1, p: g });
        k.t(540, 80, lines.toLocaleString('en-US') + ' lines', { s: 22, w: 800, f: C.red, p: g });
        k.t(540, 130, 'Inside one team', { s: 14, dim: 1, p: g });
        k.t(540, 160, (ts.value * (ts.value - 1) / 2) + ' lines each', { s: 22, w: 800, f: C.green, p: g });
        var t1 = k.t(540, 210, '', { s: 14, p: g });
        k.wrap(t1, 'Each team publishes a “team API”: few, explicit ways to interact. Stream-aligned teams own a flow; platform, enabling and complicated-subsystem teams support them.', 30, 19);
        oL.set(lines.toLocaleString('en-US'), lines > 1000 ? 'bad' : ''); oT.set(T + ''); oU.set(U + '', U > 1 ? 'warn' : '');
        L.say(N > 150 ? 'Past Dunbar’s ~150 (approximate), group teams into <b>units below ~150</b> so people can still know each other.'
          : '6 → 15 lines, 12 → 66, 30 → 435. Small, stable teams (about 5–9) keep it manageable — bring work to the teams.');
      });
    }
  };
})();
