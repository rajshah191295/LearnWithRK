/* SQL track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * A tiny in-browser query engine: every result table is computed from the data the learner edits. */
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

  /* ---------- local toolkit (inline styles beat the stage's default text CSS) ---------- */
  function T(L, p, x, y, s, o) {
    o = o || {};
    var t = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'middle', 'dominant-baseline': 'central' }, p);
    t.textContent = s;
    t.setAttribute('style', 'font-size:' + (o.size || 15) + 'px;font-weight:' + (o.w || 600) + ';fill:' + (o.c || 'var(--text)') +
      (o.mono ? ';font-family:var(--mono)' : '') + (o.op != null ? ';opacity:' + o.op : '') + ';pointer-events:none' + (o.it ? ';font-style:italic' : ''));
    return t;
  }
  function R(L, p, x, y, w, h, o) {
    o = o || {};
    var r = L.svg('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx == null ? 6 : o.rx }, p);
    r.setAttribute('style', 'fill:' + (o.f || 'var(--surface)') + ';stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw == null ? 1.5 : o.sw) +
      (o.fo != null ? ';fill-opacity:' + o.fo : '') + (o.op != null ? ';opacity:' + o.op : '') + (o.dash ? ';stroke-dasharray:' + o.dash : ''));
    return r;
  }
  function Ln(L, p, x1, y1, x2, y2, o) {
    o = o || {};
    var l = L.svg('line', { x1: x1, y1: y1, x2: x2, y2: y2 }, p);
    l.setAttribute('style', 'stroke:' + (o.c || 'var(--line-strong)') + ';stroke-width:' + (o.w || 2) + (o.dash ? ';stroke-dasharray:' + o.dash : '') + (o.op != null ? ';opacity:' + o.op : ''));
    return l;
  }
  function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function runner(L, step, interval, done) {
    var st = { on: false, acc: 0 };
    L.loop(function (dt) {
      if (!st.on) return;
      st.acc += dt;
      var iv = interval();
      while (st.acc >= iv && st.on) { st.acc -= iv; if (step() === false) { st.on = false; if (done) done(); } }
    });
    return st;
  }
  /* a table: cols = [[name, width]], rows = [[cell…]], null cells print NULL */
  function table(L, g, x, y, title, cols, rows, o) {
    o = o || {};
    var rh = o.rh || 28, W = cols.reduce(function (s, c) { return s + c[1]; }, 0);
    if (title) T(L, g, x, y - 13, title, { a: 'start', size: 14, w: 800, c: o.tc || 'var(--muted)' });
    R(L, g, x, y, W, rh, { f: o.hc || 'var(--surface-2)', s: 'var(--line-strong)', rx: 4 });
    var cx = x;
    cols.forEach(function (c) { T(L, g, cx + 8, y + rh / 2, c[0], { a: 'start', size: 14, w: 800, mono: true, c: o.hcol || 'var(--text)' }); cx += c[1]; });
    rows.forEach(function (r, i) {
      var st = o.row ? o.row(i) || {} : {}, yy = y + rh * (i + 1);
      var bg = R(L, g, x, yy, W, rh, { f: st.f || 'var(--surface)', fo: st.fo, s: st.s || 'var(--line)', sw: st.sw || 1, rx: 0, op: st.op });
      if (o.click) { bg.style.cursor = 'pointer'; bg.addEventListener('pointerdown', function (e) { e.stopPropagation(); o.click(i, e); }); llKey(bg, String(title) + i, (title || 'table') + ', row ' + (i + 1), function (e) { o.click(i, e); }); }
      var cx2 = x;
      r.forEach(function (v, j) {
        var nul = v === null;
        var hot = st.cell && st.cell[j];
        T(L, g, cx2 + 8, yy + rh / 2, nul ? 'NULL' : String(v), { a: 'start', size: 15, w: nul || hot ? 800 : 500, mono: true, c: nul ? L.color('amber') : hot ? hot : st.c || 'var(--text)', op: st.op, it: nul });
        cx2 += cols[j][1];
      });
      if (st.mark) T(L, g, x + W + 10, yy + rh / 2, st.mark, { a: 'start', size: 15, w: 800, c: st.markC || 'var(--muted)' });
    });
    if (!rows.length) T(L, g, x + W / 2, y + rh * 1.5, '(no rows)', { size: 14, c: 'var(--muted)', it: true });
    return { h: rh * (rows.length + 1), w: W };
  }
  function sqlLine(L, g, s, y) {
    y = y || 6;
    var lines = [s];
    if (s.length > 80) {
      var cut = -1;
      [' WHERE ', ' FROM ', ' JOIN ', ' OVER ', ' HAVING ', ' GROUP BY '].forEach(function (k) { var i = s.lastIndexOf(k, 80); if (i > cut && i > 20) cut = i; });
      if (cut > 0) lines = [s.slice(0, cut), '  ' + s.slice(cut + 1)];
    }
    R(L, g, 20, y, 760, lines.length > 1 ? 52 : 32, { f: 'var(--surface-2)', s: 'var(--line)', rx: 8 });
    lines.forEach(function (ln, i) { T(L, g, 34, y + 16 + i * 21, ln, { a: 'start', size: 14.5, w: 700, mono: true, c: L.color('purple') }); });
  }

  /* ================= SELECT & WHERE ================= */
  var USERS = [['Ana', 34, 'Pune'], ['Ben', 22, 'Delhi'], ['Cai', 41, 'Goa'], ['Dev', 19, 'Pune'], ['Eva', 30, 'Delhi'], ['Fay', 27, 'Goa']];
  LABS['select-where'] = {
    title: 'Write the WHERE clause with sliders',
    goal: 'Change the filter column, operator and value; switch columns on and off. The query and result update live.',
    h: 330,
    build: function (L) {
      var g = L.svg('g');
      var col = L.select({ label: 'WHERE column', options: [['age', 'age'], ['city', 'city']], value: 'age' });
      var op = L.select({ label: 'Operator', options: [['>=', '>='], ['<', '<'], ['=', '='], ['<>', '<>']], value: '>=' });
      var ageS = L.slider({ label: 'age value', min: 15, max: 45, value: 30 });
      var city = L.select({ label: 'city value', options: [['Pune', 'Pune'], ['Delhi', 'Delhi'], ['Goa', 'Goa']], value: 'Pune' });
      var cN = L.check({ label: 'SELECT name', value: true }), cA = L.check({ label: 'SELECT age', value: false }), cC = L.check({ label: 'SELECT city', value: true });
      var oS = L.out('Rows scanned'), oR = L.out('Rows returned');
      L.on(function () {
        clear(g);
        var isAge = col.value === 'age', v = isAge ? ageS.value : city.value;
        var test = function (r) { var x = isAge ? r[1] : r[2]; switch (op.value) { case '>=': return x >= v; case '<': return x < v; case '=': return x === v; default: return x !== v; } };
        var lit = isAge ? String(v) : "'" + v + "'";
        var picked = [[cN.value, 'name', 0, 80], [cA.value, 'age', 1, 64], [cC.value, 'city', 2, 84]].filter(function (c) { return c[0]; });
        var sel = picked.length ? picked.map(function (c) { return c[1]; }).join(', ') : '*';
        if (!picked.length) picked = [[1, 'name', 0, 80], [1, 'age', 1, 64], [1, 'city', 2, 84]];
        sqlLine(L, g, 'SELECT ' + sel + ' FROM users WHERE ' + col.value + ' ' + op.value + ' ' + lit + ';');
        var pass = USERS.map(test);
        table(L, g, 30, 84, 'users', [['name', 80], ['age', 64], ['city', 84]], USERS, {
          row: function (i) {
            var cell = {}; cell[isAge ? 1 : 2] = pass[i] ? L.color('green') : L.color('red');
            return { f: pass[i] ? L.color('green') : 'var(--surface)', fo: pass[i] ? 0.12 : 1, op: pass[i] ? 1 : 0.55, cell: cell, mark: pass[i] ? '✓ kept' : '✕', markC: pass[i] ? L.color('green') : L.color('red') };
          }
        });
        var res = USERS.filter(test).map(function (r) { return picked.map(function (c) { return r[c[2]]; }); });
        Ln(L, g, 360, 160, 420, 160, { c: 'var(--muted)', w: 2 });
        L.svg('path', { d: 'M430 160 l-12 -7 v14 z', style: 'fill:var(--muted)' }, g);
        table(L, g, 450, 84, 'result', picked.map(function (c) { return [c[1], c[3]]; }), res, { tc: L.color('green'), row: function () { return { f: L.color('green'), fo: 0.1 }; } });
        oS.set(String(USERS.length)); oR.set(String(res.length), res.length ? 'good' : 'warn');
        T(L, g, 30, 312, (isAge ? 'city value is ignored' : 'age value is ignored') + ' while filtering on ' + col.value, { a: 'start', size: 14, c: 'var(--muted)', w: 500 });
        L.say('WHERE checked all <b>' + USERS.length + '</b> rows and kept <b>' + res.length + '</b>; SELECT then kept ' + picked.length + ' column' + (picked.length === 1 ? '' : 's') + '. ' +
          (op.value === '>=' && isAge ? 'Note <code>&gt;=</code> includes the boundary — try 30 vs 31 for Eva.' : 'Rows are filtered first, columns are picked last.'));
      });
    }
  };

  /* ================= JOINs (inner & left share one lab) ================= */
  function joinLab(L, def) {
    var g = L.svg('g');
    var users = [[1, 'Ana'], [2, 'Ben'], [3, 'Cai']];
    var orders = [['Book', 1], ['Lamp', 1], ['Pen', 3], ['Mug', 4]];
    var type = L.select({ label: 'Join type', options: [['INNER', 'INNER'], ['LEFT', 'LEFT'], ['RIGHT', 'RIGHT'], ['FULL', 'FULL']], value: def });
    var anti = L.check({ label: 'Add WHERE o.item IS NULL', value: false });
    L.button('Add user Dev (id 4)', function (b) {
      if (users.length === 3) { users.push([4, 'Dev']); b.innerHTML = 'Remove user Dev'; } else { users.pop(); b.innerHTML = 'Add user Dev (id 4)'; }
      L.update();
    });
    L.button('Reset', function () { orders = [['Book', 1], ['Lamp', 1], ['Pen', 3], ['Mug', 4]]; L.update(); });
    var oR = L.out('Result rows'), oN = L.out('NULLs filled');
    L.on(function () {
      clear(g);
      var t = type.value, res = [], uHit = users.map(function () { return false; }), oHit = orders.map(function () { return false; });
      users.forEach(function (u, i) { orders.forEach(function (o, j) { if (o[1] === u[0]) { res.push([u[1], o[0]]); uHit[i] = true; oHit[j] = true; } }); });
      if (t === 'LEFT' || t === 'FULL') users.forEach(function (u, i) { if (!uHit[i]) res.push([u[1], null]); });
      if (t === 'RIGHT' || t === 'FULL') orders.forEach(function (o, j) { if (!oHit[j]) res.push([null, o[0]]); });
      if (anti.value) res = res.filter(function (r) { return r[1] === null; });
      sqlLine(L, g, 'SELECT u.name, o.item FROM users u ' + t + ' JOIN orders o ON o.user_id = u.id' + (anti.value ? ' WHERE o.item IS NULL' : ''));
      var UY = 84, rh = 28;
      var keepU = function (i) { return uHit[i] || t === 'LEFT' || t === 'FULL'; }, keepO = function (j) { return oHit[j] || t === 'RIGHT' || t === 'FULL'; };
      table(L, g, 30, UY, 'users u', [['id', 44], ['name', 76]], users, {
        row: function (i) { return { f: uHit[i] ? L.color('blue') : L.color('amber'), fo: uHit[i] ? 0.12 : keepU(i) ? 0.15 : 0, op: keepU(i) ? 1 : 0.45 }; }
      });
      table(L, g, 270, UY, 'orders o  (tap a row to change user_id)', [['item', 70], ['user_id', 80]], orders, {
        row: function (j) { var c = {}; c[1] = L.color('purple'); return { f: oHit[j] ? L.color('blue') : L.color('amber'), fo: oHit[j] ? 0.12 : keepO(j) ? 0.15 : 0, op: keepO(j) ? 1 : 0.45, cell: c }; },
        click: function (j) { orders[j][1] = orders[j][1] % 5 + 1; L.update(); }
      });
      /* match lines: users.id → orders.user_id */
      users.forEach(function (u, i) { orders.forEach(function (o, j) { if (o[1] === u[0]) Ln(L, g, 150, UY + rh * (i + 1.5), 270, UY + rh * (j + 1.5), { c: L.color('blue'), w: 2.5, op: 0.8 }); }); });
      table(L, g, 540, UY, 'result', [['name', 90], ['item', 90]], res, { tc: L.color('green'), row: function (i) { return { f: L.color('green'), fo: res[i][0] === null || res[i][1] === null ? 0.04 : 0.1 }; } });
      var nulls = res.reduce(function (s, r) { return s + (r[0] === null) + (r[1] === null); }, 0);
      oR.set(String(res.length)); oN.set(String(nulls), nulls ? 'warn' : '');
      var lonelyU = users.filter(function (_, i) { return !uHit[i]; }).map(function (u) { return u[1]; }), lonelyO = orders.filter(function (_, j) { return !oHit[j]; }).map(function (o) { return o[0]; });
      T(L, g, 30, 320, 'unmatched users: ' + (lonelyU.join(', ') || 'none') + '   ·   unmatched orders: ' + (lonelyO.join(', ') || 'none'), { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
      if (anti.value) L.say(t === 'LEFT' ? 'LEFT JOIN + <code>IS NULL</code> is the classic <b>anti-join</b>: users with <b>no</b> orders (' + (lonelyU.join(', ') || 'none') + ').' : 'The IS NULL filter keeps only rows where the order side is missing.');
      else if (t === 'INNER') L.say('INNER keeps only pairs that match on <b>both</b> sides (blue lines). Unmatched users and orders (amber, faded) vanish. Tap an order’s user_id to rewire it.');
      else if (t === 'LEFT') L.say('LEFT keeps <b>every</b> user; where no order matches, the order columns become <b>NULL</b>. Try giving Ben an order.');
      else if (t === 'RIGHT') L.say('RIGHT is LEFT mirrored: every <b>order</b> survives, and an order whose user doesn’t exist gets a NULL name.');
      else L.say('FULL keeps unmatched rows from <b>both</b> sides, padding the missing half with NULL.');
    }, 0);
  }
  LABS['inner-join'] = {
    title: 'Rewire the orders and watch the join',
    goal: 'Tap an order’s user_id to point it at another user. Switch join types.',
    h: 340,
    build: function (L) { joinLab(L, 'INNER'); }
  };
  LABS['left-join'] = {
    title: 'Keep every user — find who never ordered',
    goal: 'Compare LEFT with INNER, then switch on “IS NULL” to list users with no orders.',
    h: 340,
    build: function (L) { joinLab(L, 'LEFT'); }
  };

  /* ================= GROUP BY ================= */
  LABS['group-by'] = {
    title: 'Group, aggregate and filter with HAVING',
    goal: 'Change the grouping column and the aggregate. Tap an amount to add 10. Raise HAVING to drop small groups.',
    h: 340,
    build: function (L) {
      var g = L.svg('g');
      var sales = [['Pune', 'tea', 40], ['Goa', 'tea', 25], ['Pune', 'rice', 10], ['Delhi', 'rice', 30], ['Goa', 'oil', 15], ['Delhi', 'tea', 20], ['Pune', 'oil', 35]];
      var by = L.select({ label: 'GROUP BY', options: [['0', 'city'], ['1', 'product']], value: '0' });
      var agg = L.select({ label: 'Aggregate', options: [['COUNT', 'COUNT(*)'], ['SUM', 'SUM'], ['AVG', 'AVG'], ['MAX', 'MAX']], value: 'SUM' });
      var hv = L.slider({ label: 'HAVING agg >', min: 0, max: 100, step: 5, value: 0, fmt: function (v) { return v ? String(v) : 'off'; } });
      L.button('Reset data', function () { sales = [['Pune', 'tea', 40], ['Goa', 'tea', 25], ['Pune', 'rice', 10], ['Delhi', 'rice', 30], ['Goa', 'oil', 15], ['Delhi', 'tea', 20], ['Pune', 'oil', 35]]; L.update(); });
      var oG = L.out('Groups'), oK = L.out('Kept after HAVING');
      var COLS = ['blue', 'teal', 'purple', 'amber'];
      L.on(function () {
        clear(g);
        var k = +by.value, groups = {}, order = [];
        sales.forEach(function (r) { if (!groups[r[k]]) { groups[r[k]] = []; order.push(r[k]); } groups[r[k]].push(r[2]); });
        var f = function (a) { switch (agg.value) { case 'COUNT': return a.length; case 'SUM': return a.reduce(function (s, v) { return s + v; }, 0); case 'AVG': return Math.round(a.reduce(function (s, v) { return s + v; }, 0) / a.length * 10) / 10; default: return Math.max.apply(null, a); } };
        var col = by.value === '0' ? 'city' : 'product', ae = agg.value === 'COUNT' ? 'COUNT(*)' : agg.value + '(amount)';
        sqlLine(L, g, 'SELECT ' + col + ', ' + ae + ' FROM sales GROUP BY ' + col + (hv.value ? ' HAVING ' + ae + ' > ' + hv.value : '') + ';');
        var tone = {}; order.forEach(function (v, i) { tone[v] = L.color(COLS[i % 4]); });
        table(L, g, 30, 84, 'sales  (tap a row: amount + 10)', [['city', 76], ['product', 90], ['amount', 80]], sales, {
          row: function (i) { var c = {}; c[k] = tone[sales[i][k]]; return { f: tone[sales[i][k]], fo: 0.12, cell: c }; },
          click: function (i) { sales[i][2] = sales[i][2] >= 90 ? 5 : sales[i][2] + 10; L.update(); }
        });
        var res = order.map(function (v) { return [v, f(groups[v])]; });
        var kept = res.filter(function (r) { return !hv.value || r[1] > hv.value; });
        /* buckets */
        var by0 = 84;
        T(L, g, 330, by0 - 13, 'buckets', { a: 'start', size: 14, w: 800, c: 'var(--muted)' });
        order.forEach(function (v, i) {
          var y = by0 + i * 62, gone = hv.value && f(groups[v]) <= hv.value;
          R(L, g, 330, y, 190, 52, { f: tone[v], fo: 0.12, s: tone[v], op: gone ? 0.4 : 1 });
          T(L, g, 342, y + 15, v + '  (' + groups[v].length + ' row' + (groups[v].length > 1 ? 's' : '') + ')', { a: 'start', size: 14, w: 800, c: tone[v], op: gone ? 0.5 : 1 });
          T(L, g, 342, y + 37, groups[v].join(' · '), { a: 'start', size: 15, w: 600, mono: true, op: gone ? 0.5 : 1 });
          if (gone) T(L, g, 512, y + 26, '✕ HAVING', { a: 'end', size: 14, w: 800, c: L.color('red') });
        });
        table(L, g, 560, 84, 'result', [[col, 100], [agg.value === 'COUNT' ? 'count' : agg.value.toLowerCase(), 90]], kept, { tc: L.color('green'), row: function (i) { return { f: tone[kept[i][0]], fo: 0.14 }; } });
        oG.set(String(res.length)); oK.set(String(kept.length), kept.length < res.length ? 'warn' : '');
        L.say(hv.value ? 'WHERE filters <b>rows</b> before grouping; HAVING filters <b>groups</b> after the aggregate is computed — ' + (res.length - kept.length) + ' group' + (res.length - kept.length === 1 ? '' : 's') + ' dropped.' :
          sales.length + ' rows fell into <b>' + res.length + '</b> buckets by ' + col + '; each bucket collapsed to one row with ' + ae + '.');
      });
    }
  };

  /* ================= Index ================= */
  LABS['index'] = {
    title: 'Full scan vs B-tree — at any table size',
    goal: 'Drag the table size to a billion rows, switch the index on, then try a query that can’t use it.',
    h: 340,
    build: function (L) {
      var g = L.svg('g');
      var eS = L.slider({ label: 'Rows in users', min: 3, max: 9, value: 6, fmt: function (e) { return '10^' + e; } });
      var idx = L.check({ label: 'CREATE INDEX ON users(name)', value: true });
      var q = L.select({ label: 'Query', options: [['eq', "name = 'Eva'"], ['pre', "LIKE 'Ev%'"], ['suf', "LIKE '%va'"], ['fn', "LOWER(name)=…"]], value: 'eq' });
      var fS = L.slider({ label: 'B-tree fan-out (keys per page)', min: 50, max: 500, step: 50, value: 200 });
      var oRd = L.out('Rows / entries read'), oD = L.out('Tree depth'), oT = L.out('Time (est.)'), oU = L.out('Index used?');
      var fmt = function (v) { return v >= 1e9 ? (v / 1e9).toFixed(v % 1e9 ? 1 : 0) + ' B' : v >= 1e6 ? (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + ' M' : v >= 1e3 ? (v / 1e3).toFixed(v % 1e3 ? 1 : 0) + ' K' : String(Math.round(v)); };
      var tm = function (ns) { return ns < 1e3 ? Math.round(ns) + ' ns' : ns < 1e6 ? (ns / 1e3).toFixed(1) + ' µs' : ns < 1e9 ? (ns / 1e6).toFixed(1) + ' ms' : (ns / 1e9).toFixed(1) + ' s'; };
      L.on(function () {
        clear(g);
        var N = Math.pow(10, eS.value), F = fS.value, depth = Math.max(1, Math.ceil(Math.log(N) / Math.log(F)));
        var usable = idx.value && (q.value === 'eq' || q.value === 'pre');
        var read = usable ? depth + (q.value === 'pre' ? 3 : 1) : N;
        var sqlq = { eq: "WHERE name = 'Eva'", pre: "WHERE name LIKE 'Ev%'", suf: "WHERE name LIKE '%va'", fn: "WHERE LOWER(name) = 'eva'" }[q.value];
        sqlLine(L, g, 'SELECT * FROM users ' + sqlq + ';' + (usable ? '   -- Index Scan' : '   -- Seq Scan'));
        /* the B-tree */
        T(L, g, 30, 62, idx.value ? 'B-tree on name: ' + depth + ' level' + (depth > 1 ? 's' : '') : 'no index — rows are in insertion order', { a: 'start', size: 14, w: 800, c: 'var(--muted)' });
        if (idx.value) {
          for (var d = 0; d < Math.min(depth, 5); d++) {
            var nodes = Math.min(5, Math.pow(F, d)), y = 78 + d * 44, w = 40, gap = 8, tot = nodes * (w + gap), x0 = 150 - tot / 2;
            for (var k = 0; k < nodes; k++) {
              var on = usable && k === Math.floor(nodes / 2);
              R(L, g, x0 + k * (w + gap), y, w, 28, { f: on ? L.color('amber') : L.color('blue'), fo: on ? 0.4 : 0.12, s: on ? L.color('amber') : L.color('blue'), sw: on ? 2.5 : 1.2, rx: 5 });
            }
            var count = Math.pow(F, d);
            T(L, g, 282, y + 14, d === 0 ? 'root page' : '≈ ' + fmt(Math.min(count, N / F * F)) + ' pages', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
          }
          if (depth > 5) T(L, g, 150, 78 + 5 * 44 + 8, '⋮', { size: 18, w: 800 });
        } else {
          for (var r2 = 0; r2 < 5; r2++) for (var c2 = 0; c2 < 8; c2++) R(L, g, 40 + c2 * 42, 80 + r2 * 34, 36, 26, { f: L.color('red'), fo: 0.12 + 0.04 * ((r2 + c2) % 3), s: 'none', sw: 0, rx: 4 });
          T(L, g, 200, 262, 'every row must be read: ' + fmt(N), { size: 15, w: 800, c: L.color('red') });
        }
        /* log-scale bars */
        var bx = 440, bw = 330, lg = function (v) { return Math.log10(Math.max(1, v)) / 9.2 * bw; };
        T(L, g, bx, 62, 'rows or entries read (log scale)', { a: 'start', size: 14, w: 800, c: 'var(--muted)' });
        [['full scan', N, 'red'], ['index lookup', depth + 1, 'green']].forEach(function (b, i) {
          var y = 96 + i * 70, active = (i === 0) !== usable;
          R(L, g, bx, y, Math.max(6, lg(b[1])), 30, { f: L.color(b[2]), fo: active ? 0.85 : 0.25, s: 'none', sw: 0, rx: 5 });
          T(L, g, bx, y - 12, b[0] + (active ? '  ← this query' : ''), { a: 'start', size: 14, w: 800, c: active ? 'var(--text)' : 'var(--muted)' });
          T(L, g, bx + Math.max(6, lg(b[1])) + 8, y + 15, fmt(b[1]), { a: 'start', size: 15, w: 800, mono: true });
        });
        T(L, g, bx, 260, 'each level multiplies reach by ' + F + ': ' + F + '^' + depth + ' ≥ ' + fmt(N), { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
        /* ~5 ns per row scanned sequentially (in memory); ~100 µs per random page from SSD */
        var ns = usable ? (depth + 1) * 1e5 : N * 5;
        oRd.set(fmt(read), usable ? 'good' : 'bad'); oD.set(idx.value ? String(depth) : '–'); oT.set(tm(ns)); oU.set(usable ? 'yes' : 'no', usable ? 'good' : 'bad');
        if (!idx.value) L.say('No index: the database must read all <b>' + fmt(N) + '</b> rows to be sure it found every Eva. Switch the index on.');
        else if (!usable) L.say(q.value === 'suf' ? 'A <b>leading wildcard</b> can’t use a B-tree sorted by name — it doesn’t know where “…va” starts, so it falls back to a full scan.' : 'Wrapping the column in a <b>function</b> hides it from the index. Index the expression (a functional index) or store a normalised column.');
        else L.say('The B-tree jumps root → leaf in <b>' + depth + '</b> page reads. Going from 10^' + eS.value + ' to 10^' + (eS.value + 1) + ' rows adds ' + (Math.ceil((eS.value + 1) / Math.log10(F)) - depth || 'no') + ' level' + ((Math.ceil((eS.value + 1) / Math.log10(F)) - depth) === 1 ? '' : 's') + ' — O(log n).');
      });
    }
  };

  /* ================= Transaction ================= */
  LABS['transaction'] = {
    title: 'Transfer money — then pull the plug',
    goal: 'Run a transfer with a crash between the two updates, with and without BEGIN … COMMIT. Try sending more than Asha has.',
    h: 330,
    build: function (L) {
      var g = L.svg('g'), bal = { Asha: 500, Ravi: 300 }, log = [], state = 'idle', steps = [], si = 0;
      var amt = L.slider({ label: 'Amount to send Asha → Ravi', min: 50, max: 700, step: 50, value: 200, fmt: function (v) { return '₹' + v; } });
      var tx = L.check({ label: 'Wrap in BEGIN … COMMIT', value: true });
      var crash = L.select({ label: 'Failure', options: [['none', 'None'], ['crash', 'Crash after debit']], value: 'crash' });
      L.button('▶ Run transfer', function () { plan(); run.on = true; }, { primary: true });
      L.button('Reset balances', function () { bal = { Asha: 500, Ravi: 300 }; log = []; state = 'idle'; run.on = false; L.update(); });
      var oT = L.out('Total money'), oS = L.out('Outcome');
      var ctx = {};
      function plan() {
        var a = amt.value, t = tx.value, before = { Asha: bal.Asha, Ravi: bal.Ravi };
        log = []; state = 'running'; si = 0; steps = []; ctx = {};
        if (t) steps.push(function () { log.push(['BEGIN;', 'blue']); });
        steps.push(function () {
          if (bal.Asha - a < 0) { log.push(['UPDATE … Asha − ' + a + '  ✕ CHECK (bal >= 0) fails', 'red']); ctx.fail = true; return; }
          bal.Asha -= a; log.push(['UPDATE accounts SET bal = bal − ' + a + " WHERE name = 'Asha'", 'text']);
        });
        steps.push(function () {
          if (ctx.fail && t) return;
          if (crash.value === 'crash' && !ctx.fail) { log.push(['⚡ server crashes here', 'red']); ctx.crash = true; return; }
          bal.Ravi += a; log.push(['UPDATE accounts SET bal = bal + ' + a + " WHERE name = 'Ravi'", 'text']);
        });
        steps.push(function () {
          if (ctx.crash || ctx.fail) {
            if (t) { bal.Asha = before.Asha; bal.Ravi = before.Ravi; log.push(['ROLLBACK — every change undone', 'amber']); state = 'rolled'; }
            else { log.push([ctx.fail ? 'no transaction: the credit ran anyway' : 'no transaction: the finished update stays', 'red']); state = 'broken'; }
          } else { if (t) log.push(['COMMIT;', 'green']); state = 'ok'; }
        });
      }
      var run = runner(L, function () {
        if (si >= steps.length) return false;
        steps[si++]();
        L.update();
        if (si >= steps.length) return false;
      }, function () { return 0.9; });
      L.on(function () {
        clear(g);
        var total = bal.Asha + bal.Ravi;
        table(L, g, 30, 40, 'accounts', [['name', 90], ['bal', 90]], [['Asha', '₹' + bal.Asha], ['Ravi', '₹' + bal.Ravi]], {
          rh: 36, row: function (i) { return { f: i ? L.color('teal') : L.color('blue'), fo: 0.12 }; }
        });
        T(L, g, 30, 168, 'total = ₹' + total, { a: 'start', size: 18, w: 800, c: total === 800 ? L.color('green') : L.color('red') });
        T(L, g, 30, 194, total === 800 ? 'money conserved' : (total < 800 ? '₹' + (800 - total) + ' vanished' : '₹' + (total - 800) + ' created from nothing'), { a: 'start', size: 15, w: 700, c: total === 800 ? 'var(--muted)' : L.color('red') });
        T(L, g, 260, 28, 'statement log', { a: 'start', size: 14, w: 800, c: 'var(--muted)' });
        log.forEach(function (l, i) { T(L, g, 260, 56 + i * 32, l[0], { a: 'start', size: 14, w: 700, mono: true, c: l[1] === 'text' ? 'var(--text)' : L.color(l[1]) }); });
        if (!log.length) T(L, g, 260, 56, 'press Run transfer', { a: 'start', size: 15, c: 'var(--muted)', it: true });
        oT.set('₹' + total, total === 800 ? 'good' : 'bad');
        oS.set({ idle: '–', running: 'running…', ok: 'committed', rolled: 'rolled back', broken: 'broken' }[state], { ok: 'good', rolled: 'warn', broken: 'bad' }[state] || '');
        if (state === 'broken') L.say('Without a transaction each statement commits on its own, so a failure half-way leaves the books <b>wrong</b>: ₹' + Math.abs(800 - total) + (total < 800 ? ' vanished.' : ' appeared from nowhere.'));
        else if (state === 'rolled') L.say('The transaction was <b>atomic</b>: because it could not finish, the database rolled back the debit too. Total is still ₹800.');
        else if (state === 'ok') L.say('Both updates committed together. Atomicity means you will only ever see <b>both</b> or <b>neither</b>.');
        else L.say('A transfer is two UPDATEs. Set “Crash after debit”, turn the transaction off, and run it.');
      });
    }
  };

  /* ================= Window functions ================= */
  LABS['window-functions'] = {
    title: 'Same rows, new column — pick the window',
    goal: 'Switch the function and PARTITION BY. Tap a row to see exactly which rows its window covers.',
    h: 350,
    build: function (L) {
      var g = L.svg('g'), sel = 2;
      var E = [['Asha', 'Eng', 90], ['Ravi', 'Eng', 75], ['Meena', 'Eng', 75], ['Kabir', 'Eng', 60], ['Ira', 'Ops', 70], ['Om', 'Ops', 55], ['Zoya', 'Ops', 55]];
      var fn = L.select({ label: 'Function', options: [['rn', 'ROW_NUMBER'], ['rk', 'RANK'], ['dr', 'DENSE_RANK'], ['sum', 'running SUM'], ['avg', 'AVG'], ['lag', 'LAG']], value: 'rk' });
      var part = L.check({ label: 'PARTITION BY dept', value: true });
      var oW = L.out('Window size (tapped row)'), oRows = L.out('Rows in / out');
      L.on(function () {
        clear(g);
        var rows = E.slice().sort(function (a, b) { return (part.value ? a[1].localeCompare(b[1]) : 0) || b[2] - a[2]; });
        var out = [], f = fn.value;
        var parts = {}; rows.forEach(function (r) { var k = part.value ? r[1] : 'all'; (parts[k] = parts[k] || []).push(r); });
        rows.forEach(function (r) {
          var P = parts[part.value ? r[1] : 'all'], i = P.indexOf(r), v;
          if (f === 'rn') v = i + 1;
          else if (f === 'rk') v = P.filter(function (x) { return x[2] > r[2]; }).length + 1;
          else if (f === 'dr') v = P.map(function (x) { return x[2]; }).filter(function (s, k, a) { return a.indexOf(s) === k && s > r[2]; }).length + 1;
          else if (f === 'sum') v = P.filter(function (x) { return x[2] >= r[2]; }).reduce(function (s, x) { return s + x[2]; }, 0);
          else if (f === 'avg') v = Math.round(P.reduce(function (s, x) { return s + x[2]; }, 0) / P.length * 10) / 10;
          else v = i ? P[i - 1][2] : null;
          out.push(v);
        });
        var ex = { rn: 'ROW_NUMBER()', rk: 'RANK()', dr: 'DENSE_RANK()', sum: 'SUM(salary)', avg: 'AVG(salary)', lag: 'LAG(salary)' }[f];
        var ov = f === 'avg' ? (part.value ? 'PARTITION BY dept' : '') : (part.value ? 'PARTITION BY dept ' : '') + 'ORDER BY salary DESC';
        sqlLine(L, g, 'SELECT name, dept, salary, ' + ex + ' OVER (' + ov + ') AS x FROM emp;');
        if (sel >= rows.length) sel = 0;
        var sr = rows[sel], SP = parts[part.value ? sr[1] : 'all'], si2 = SP.indexOf(sr);
        var inWin = function (r) {
          if (SP.indexOf(r) === -1) return false;
          if (f === 'sum') return r[2] >= sr[2];
          if (f === 'lag') return SP.indexOf(r) === si2 - 1 || r === sr;
          return true;
        };
        var winN = rows.filter(inWin).length;
        table(L, g, 70, 84, 'emp  →  result keeps every row  (tap a row)', [['name', 100], ['dept', 80], ['salary', 90], ['x', 90]], rows.map(function (r, i) { return [r[0], r[1], r[2], out[i]]; }), {
          rh: 30,
          row: function (i) {
            var r = rows[i], me = i === sel, w = inWin(r), c = {}; c[3] = L.color('purple');
            return { f: me ? L.color('amber') : w ? L.color('blue') : 'var(--surface)', fo: me ? 0.3 : w ? 0.12 : 1, s: me ? L.color('amber') : 'var(--line)', sw: me ? 2 : 1, cell: c, mark: me ? '← this row' : w ? 'in window' : '', markC: me ? L.color('amber') : L.color('blue') };
          },
          click: function (i) { sel = i; L.update(); }
        });
        if (part.value) {
          var y0 = 84 + 30, k = 0;
          Object.keys(parts).forEach(function (p) {
            var n = parts[p].length;
            L.svg('path', { d: 'M ' + 64 + ' ' + (y0 + k * 30 + 4) + ' h -10 v ' + (n * 30 - 8) + ' h 10', style: 'fill:none;stroke:' + L.color('teal') + ';stroke-width:2.5' }, g);
            T(L, g, 50, y0 + k * 30 + n * 15, p, { a: 'end', size: 14, w: 800, c: L.color('teal') });
            k += n;
          });
        }
        oW.set(String(winN)); oRows.set(E.length + ' / ' + rows.length, 'good');
        var why = {
          rn: 'ROW_NUMBER numbers rows 1, 2, 3 … even when salaries tie.',
          rk: 'RANK gives ties the <b>same</b> number and then <b>skips</b> (1, 2, 2, 4).',
          dr: 'DENSE_RANK gives ties the same number <b>without gaps</b> (1, 2, 2, 3).',
          sum: 'Running SUM adds every row from the top of the window down to this one (ties are included together — the default RANGE frame).',
          avg: 'With no ORDER BY the window is the whole ' + (part.value ? 'department' : 'table') + ', so every row gets the same average — yet no rows were collapsed.',
          lag: 'LAG looks one row back inside the window; the first row has nothing before it, so it gets NULL.'
        }[f];
        L.say(why + ' Unlike GROUP BY, all <b>' + rows.length + '</b> rows survive.');
      });
    }
  };

  /* ================= Isolation levels ================= */
  LABS['isolation-levels'] = {
    title: 'Two transactions, one row — what does T1 see?',
    goal: 'Pick an anomaly and an isolation level, then step through the timeline.',
    h: 350,
    build: function (L) {
      var g = L.svg('g'), si = 0;
      var LV = [['RU', 'READ UNCOMMITTED'], ['RC', 'READ COMMITTED'], ['RR', 'REPEATABLE READ'], ['SER', 'SERIALIZABLE']];
      var scen = L.select({ label: 'Scenario', options: [['dirty', 'Dirty read'], ['nonrep', 'Non-repeatable'], ['phantom', 'Phantom']], value: 'dirty' });
      var lvl = L.select({ label: 'Isolation level of T1', options: [['RU', 'Read uncomm.'], ['RC', 'Read comm.'], ['RR', 'Repeatable'], ['SER', 'Serializable']], value: 'RC' });
      L.button('Step ▸', function () { if (si < 4) si++; L.update(); }, { primary: true });
      L.button('Play all', function () { si = 4; L.update(); });
      L.button('Restart', function () { si = 0; L.update(); });
      var oF = L.out('T1 first read'), oS = L.out('T1 second read'), oA = L.out('Anomaly?');
      /* which anomaly each level allows (ANSI SQL definitions) */
      var ALLOW = { RU: { dirty: 1, nonrep: 1, phantom: 1 }, RC: { nonrep: 1, phantom: 1 }, RR: { phantom: 1 }, SER: {} };
      var key = '';
      L.on(function () {
        var k2 = scen.value + lvl.value; if (k2 !== key) { key = k2; si = 0; }
        clear(g);
        var s = scen.value, l = lvl.value, allow = !!ALLOW[l][s], ev;
        if (s === 'dirty') ev = [
          ['T2', 'UPDATE price=200', '100 → 200, not committed'],
          ['T1', 'SELECT price', allow ? 'sees 200 — uncommitted!' : 'sees 100 (committed)'],
          ['T2', 'ROLLBACK', 'price back to 100'],
          ['T1', 'SELECT price', 'sees 100']];
        else if (s === 'nonrep') ev = [
          ['T1', 'SELECT price', 'sees 100'],
          ['T2', 'UPDATE price=200; COMMIT', 'committed'],
          ['T1', 'SELECT price (again)', allow ? 'sees 200 — it changed!' : 'still 100 (snapshot)'],
          ['T1', 'COMMIT', '']];
        else ev = [
          ['T1', 'COUNT(*) WHERE p>50', 'counts 3 rows'],
          ['T2', 'INSERT p=80; COMMIT', 'new matching row'],
          ['T1', 'COUNT(*) again', allow ? 'counts 4 — a phantom!' : 'still counts 3'],
          ['T1', 'COMMIT', '']];
        var reads = s === 'dirty' ? [allow ? '200' : '100', '100'] : s === 'nonrep' ? ['100', allow ? '200' : '100'] : ['3', allow ? '4' : '3'];
        T(L, g, 126, 18, 'T1  (' + LV.filter(function (x) { return x[0] === l; })[0][1] + ')', { size: 14, w: 800, c: L.color('blue') });
        T(L, g, 356, 18, 'T2', { size: 14, w: 800, c: L.color('purple') });
        Ln(L, g, 241, 36, 241, 300, { c: 'var(--line)', w: 1.5, dash: '4 4' });
        ev.forEach(function (e, i) {
          var shown = i < si, x = e[0] === 'T1' ? 24 : 254, y = 40 + i * 66, bad = shown && allow && i === 1 + (s === 'dirty' ? 0 : 1);
          var c = e[0] === 'T1' ? L.color('blue') : L.color('purple');
          R(L, g, x, y, 205, 56, { f: bad ? L.color('red') : c, fo: shown ? (bad ? 0.2 : 0.12) : 0.03, s: bad ? L.color('red') : c, op: shown ? 1 : 0.35, dash: shown ? '' : '5 4' });
          T(L, g, x + 10, y + 18, e[1], { a: 'start', size: 14, w: 800, mono: true, op: shown ? 1 : 0.4 });
          if (shown && e[2]) T(L, g, x + 10, y + 40, e[2], { a: 'start', size: 14, w: 600, c: bad ? L.color('red') : 'var(--muted)' });
          T(L, g, x - 6, y + 28, String(i + 1), { a: 'end', size: 14, w: 800, c: 'var(--muted)' });
        });
        /* the ANSI matrix */
        var mx = 500, my = 44, cw = 62;
        [['dirty', 'dirty'], ['nonrep', 'non-rep'], ['phantom', 'phantom']].forEach(function (a, j) { T(L, g, mx + 95 + j * cw, my - 12, a[1], { size: 13.5, w: 800, c: a[0] === s ? L.color('amber') : 'var(--muted)' }); });
        LV.forEach(function (lv, i) {
          var y = my + i * 44, on = lv[0] === l;
          R(L, g, mx - 10, y, 280, 38, { f: on ? L.color('amber') : 'var(--surface)', fo: on ? 0.16 : 1, s: on ? L.color('amber') : 'var(--line)', sw: on ? 2 : 1 });
          T(L, g, mx, y + 19, lv[0], { a: 'start', size: 15, w: 800, mono: true });
          ['dirty', 'nonrep', 'phantom'].forEach(function (a, j) {
            var ok = !ALLOW[lv[0]][a];
            T(L, g, mx + 95 + j * cw, y + 19, ok ? '✓' : '✕', { size: 18, w: 800, c: ok ? L.color('green') : L.color('red'), op: on || a === s ? 1 : 0.45 });
          });
        });
        T(L, g, mx - 10, my + 4 * 44 + 18, '✓ prevented   ✕ can happen (ANSI)', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
        T(L, g, mx - 10, my + 4 * 44 + 42, 'PostgreSQL’s RR also stops phantoms', { a: 'start', size: 14, w: 500, c: 'var(--muted)' });
        oF.set(si >= 2 || (s !== 'dirty' && si >= 1) ? reads[0] : '–');
        oS.set(si >= (s === 'dirty' ? 4 : 3) ? reads[1] : '–');
        oA.set(si >= 3 ? (allow ? 'yes' : 'no') : '–', si >= 3 ? (allow ? 'bad' : 'good') : '');
        if (si < 4) L.say('Step ' + si + ' of 4. Each box appears when its statement runs. T1’s isolation level decides what it is allowed to see of T2’s work.');
        else L.say(allow ? 'At <b>' + l + '</b> this anomaly is allowed: T1 ' + (s === 'dirty' ? 'read a value that was rolled back.' : s === 'nonrep' ? 'read the same row twice and got different answers.' : 'ran the same query twice and got a different set of rows.') + ' Raise the level to prevent it.'
          : '<b>' + l + '</b> prevents this anomaly — T1 saw a consistent picture. Stronger levels cost more locking or more aborted transactions.');
      });
    }
  };

  /* ================= Normalization ================= */
  LABS['normalization'] = {
    title: 'Update one fact — in one place or many?',
    goal: 'Move Ana to Mumbai in the wide table, then in the normalised design. Try the buggy one-row update.',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), city = { Ana: 'Pune', Ben: 'Delhi', Cai: 'Goa' }, wide = null, touched = 0, msg = null;
      var orders = [['101', 'Ana', 'Book'], ['102', 'Ben', 'Pen'], ['103', 'Ana', 'Lamp'], ['104', 'Cai', 'Mug'], ['105', 'Ana', 'Ink'], ['106', 'Ben', 'Bag']];
      var view = L.select({ label: 'Design', options: [['wide', 'One wide table'], ['norm', 'Normalised (2 tables)']], value: 'wide' });
      var buggy = L.check({ label: 'Buggy update: only the first matching row', value: false });
      var perS = L.slider({ label: 'Orders per customer (scale)', min: 1, max: 1000, value: 2, fmt: function (v) { return v.toLocaleString('en-US'); } });
      L.button('Ana moves to Mumbai', function () {
        if (view.value === 'wide') {
          wide = wide || orders.map(function (o) { return o.concat([city[o[1]]]); });
          touched = 0;
          for (var i = 0; i < wide.length; i++) if (wide[i][1] === 'Ana') { wide[i][3] = 'Mumbai'; touched++; if (buggy.value) break; }
          msg = buggy.value ? 'Only one row was changed: Ana now lives in <b>two cities at once</b>. That is an <b>update anomaly</b>.' : 'Had to change <b>' + touched + '</b> rows — and it gets worse with every order Ana places.';
        } else { city.Ana = 'Mumbai'; touched = 1; msg = 'One row in customers changed. Every order sees the new city through the key — no copies to forget.'; }
        L.update();
      }, { primary: true });
      L.button('Reset', function () { city = { Ana: 'Pune', Ben: 'Delhi', Cai: 'Goa' }; wide = null; touched = 0; msg = null; L.update(); });
      var oC = L.out('Cells stored'), oR = L.out('Redundant cells'), oU = L.out('Rows touched'), oI = L.out('Consistent?');
      var lastView = view.value;
      L.on(function () {
        if (view.value !== lastView) { lastView = view.value; wide = null; touched = 0; msg = null; city = { Ana: 'Pune', Ben: 'Delhi', Cai: 'Goa' }; }
        clear(g);
        var rowsW = wide || orders.map(function (o) { return o.concat([city[o[1]]]); });
        var anaCities = {}; rowsW.forEach(function (r) { if (r[1] === 'Ana') anaCities[r[3]] = 1; });
        var consistent = view.value === 'norm' || Object.keys(anaCities).length === 1;
        if (view.value === 'wide') {
          sqlLine(L, g, "UPDATE orders_wide SET city = 'Mumbai' WHERE customer = 'Ana';");
          table(L, g, 40, 84, 'orders_wide', [['id', 60], ['customer', 110], ['item', 80], ['city', 100]], rowsW, {
            rh: 32,
            row: function (i) { var r = rowsW[i], c = {}; c[3] = r[1] === 'Ana' ? (consistent ? L.color('blue') : L.color('red')) : null; return { f: r[1] === 'Ana' ? L.color(consistent ? 'blue' : 'red') : 'var(--surface)', fo: r[1] === 'Ana' ? 0.1 : 1, cell: c, mark: r[1] === 'Ana' ? 'city copy' : '', markC: consistent ? L.color('blue') : L.color('red') }; }
          });
          T(L, g, 490, 120, 'Ana’s city is stored', { a: 'start', size: 15, w: 700 });
          T(L, g, 490, 146, '3 times — once per order', { a: 'start', size: 15, w: 700, c: L.color('blue') });
          if (!consistent) T(L, g, 490, 186, '✕ Ana: ' + Object.keys(anaCities).join(' and '), { a: 'start', size: 16, w: 800, c: L.color('red') });
        } else {
          sqlLine(L, g, "UPDATE customers SET city = 'Mumbai' WHERE name = 'Ana';");
          table(L, g, 40, 84, 'customers', [['name', 90], ['city', 100]], Object.keys(city).map(function (k) { return [k, city[k]]; }), {
            rh: 32, row: function (i) { return i === 0 ? { f: L.color('blue'), fo: 0.14, cell: { 1: L.color('blue') } } : {}; }
          });
          table(L, g, 380, 84, 'orders', [['id', 60], ['customer', 110], ['item', 80]], orders, { rh: 32, row: function (i) { return orders[i][1] === 'Ana' ? { f: L.color('blue'), fo: 0.06 } : {}; } });
          Ln(L, g, 230, 84 + 32 * 1.5, 380, 84 + 32 * 1.5, { c: L.color('blue'), w: 2, dash: '5 4' });
          T(L, g, 305, 84 + 32 * 1.5 - 12, 'key', { size: 14, w: 800, c: L.color('blue') });
          T(L, g, 40, 232, 'each fact stored once,', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
          T(L, g, 40, 254, 'joined back by the key', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
        }
        /* storage at scale: 3 customers × k orders each */
        var k = perS.value, n = 3 * k, wideCells = n * 4, normCells = 3 * 2 + n * 3, red = n - 3;
        var cells = view.value === 'wide' ? wideCells : normCells;
        T(L, g, 40, 336, 'at ' + k.toLocaleString('en-US') + ' orders per customer: wide = ' + wideCells.toLocaleString('en-US') + ' cells, normalised = ' + normCells.toLocaleString('en-US') + ' cells', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
        oC.set(cells.toLocaleString('en-US')); oR.set(view.value === 'wide' ? red.toLocaleString('en-US') : '0', view.value === 'wide' && red > 0 ? 'warn' : 'good');
        oU.set(touched ? String(touched) : '–'); oI.set(consistent ? 'yes' : 'no', consistent ? 'good' : 'bad');
        L.say(msg || (view.value === 'wide' ? 'The customer’s city is repeated on every order row — that redundancy is where anomalies come from. Move Ana.' : 'Customers and orders are split: the city lives in exactly one row, linked by a key (3NF).'));
      });
    }
  };
})();
