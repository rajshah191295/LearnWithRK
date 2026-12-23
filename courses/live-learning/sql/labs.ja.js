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
      if (o.click) { bg.style.cursor = 'pointer'; bg.addEventListener('pointerdown', function (e) { e.stopPropagation(); o.click(i, e); }); llKey(bg, String(title) + i, (title || 'table') + '、行 ' + (i + 1), function (e) { o.click(i, e); }); }
      var cx2 = x;
      r.forEach(function (v, j) {
        var nul = v === null;
        var hot = st.cell && st.cell[j];
        T(L, g, cx2 + 8, yy + rh / 2, nul ? 'NULL' : String(v), { a: 'start', size: 15, w: nul || hot ? 800 : 500, mono: true, c: nul ? L.color('amber') : hot ? hot : st.c || 'var(--text)', op: st.op, it: nul });
        cx2 += cols[j][1];
      });
      if (st.mark) T(L, g, x + W + 10, yy + rh / 2, st.mark, { a: 'start', size: 15, w: 800, c: st.markC || 'var(--muted)' });
    });
    if (!rows.length) T(L, g, x + W / 2, y + rh * 1.5, '（該当する行なし）', { size: 14, c: 'var(--muted)', it: true });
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
    title: 'スライダーでWHERE句を書いてみよう',
    goal: '絞り込む列、演算子、値を変え、列のオン／オフを切り替えましょう。クエリと結果がリアルタイムで更新されます。',
    h: 330,
    build: function (L) {
      var g = L.svg('g');
      var col = L.select({ label: 'WHEREの列', options: [['age', 'age'], ['city', 'city']], value: 'age' });
      var op = L.select({ label: '演算子', options: [['>=', '>='], ['<', '<'], ['=', '='], ['<>', '<>']], value: '>=' });
      var ageS = L.slider({ label: 'age の値', min: 15, max: 45, value: 30 });
      var city = L.select({ label: 'city の値', options: [['Pune', 'Pune'], ['Delhi', 'Delhi'], ['Goa', 'Goa']], value: 'Pune' });
      var cN = L.check({ label: 'SELECT name', value: true }), cA = L.check({ label: 'SELECT age', value: false }), cC = L.check({ label: 'SELECT city', value: true });
      var oS = L.out('走査した行数'), oR = L.out('返された行数');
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
            return { f: pass[i] ? L.color('green') : 'var(--surface)', fo: pass[i] ? 0.12 : 1, op: pass[i] ? 1 : 0.55, cell: cell, mark: pass[i] ? '✓ 残る' : '✕', markC: pass[i] ? L.color('green') : L.color('red') };
          }
        });
        var res = USERS.filter(test).map(function (r) { return picked.map(function (c) { return r[c[2]]; }); });
        Ln(L, g, 360, 160, 420, 160, { c: 'var(--muted)', w: 2 });
        L.svg('path', { d: 'M430 160 l-12 -7 v14 z', style: 'fill:var(--muted)' }, g);
        table(L, g, 450, 84, 'result', picked.map(function (c) { return [c[1], c[3]]; }), res, { tc: L.color('green'), row: function () { return { f: L.color('green'), fo: 0.1 }; } });
        oS.set(String(USERS.length)); oR.set(String(res.length), res.length ? 'good' : 'warn');
        T(L, g, 30, 312, (isAge ? 'city の値は無視' : 'age の値は無視') + ' — 絞り込み列： ' + col.value, { a: 'start', size: 14, c: 'var(--muted)', w: 500 });
        L.say('WHERE は全 <b>' + USERS.length + '</b> 行を調べて <b>' + res.length + '</b> 行を残しました。続いて SELECT が残したのは ' + picked.length + ' 列' + (picked.length === 1 ? '' : '') + '. ' +
          (op.value === '>=' && isAge ? '注意：<code>&gt;=</code> は境界を含みます。Eva で 30 と 31 を比べてみましょう。' : '行を先に絞り込み、列は最後に選びます。'));
      });
    }
  };

  /* ================= JOINs (inner & left share one lab) ================= */
  function joinLab(L, def) {
    var g = L.svg('g');
    var users = [[1, 'Ana'], [2, 'Ben'], [3, 'Cai']];
    var orders = [['Book', 1], ['Lamp', 1], ['Pen', 3], ['Mug', 4]];
    var type = L.select({ label: '結合の種類', options: [['INNER', 'INNER'], ['LEFT', 'LEFT'], ['RIGHT', 'RIGHT'], ['FULL', 'FULL']], value: def });
    var anti = L.check({ label: 'WHERE o.item IS NULL を追加', value: false });
    L.button('ユーザーDev（id 4）を追加', function (b) {
      if (users.length === 3) { users.push([4, 'Dev']); b.innerHTML = 'ユーザーDevを削除'; } else { users.pop(); b.innerHTML = 'ユーザーDev（id 4）を追加'; }
      L.update();
    });
    L.button('リセット', function () { orders = [['Book', 1], ['Lamp', 1], ['Pen', 3], ['Mug', 4]]; L.update(); });
    var oR = L.out('結果の行数'), oN = L.out('NULLで埋めた数');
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
      table(L, g, 270, UY, 'orders o（行をタップしてuser_idを変更）', [['item', 70], ['user_id', 80]], orders, {
        row: function (j) { var c = {}; c[1] = L.color('purple'); return { f: oHit[j] ? L.color('blue') : L.color('amber'), fo: oHit[j] ? 0.12 : keepO(j) ? 0.15 : 0, op: keepO(j) ? 1 : 0.45, cell: c }; },
        click: function (j) { orders[j][1] = orders[j][1] % 5 + 1; L.update(); }
      });
      /* match lines: users.id → orders.user_id */
      users.forEach(function (u, i) { orders.forEach(function (o, j) { if (o[1] === u[0]) Ln(L, g, 150, UY + rh * (i + 1.5), 270, UY + rh * (j + 1.5), { c: L.color('blue'), w: 2.5, op: 0.8 }); }); });
      table(L, g, 540, UY, 'result', [['name', 90], ['item', 90]], res, { tc: L.color('green'), row: function (i) { return { f: L.color('green'), fo: res[i][0] === null || res[i][1] === null ? 0.04 : 0.1 }; } });
      var nulls = res.reduce(function (s, r) { return s + (r[0] === null) + (r[1] === null); }, 0);
      oR.set(String(res.length)); oN.set(String(nulls), nulls ? 'warn' : '');
      var lonelyU = users.filter(function (_, i) { return !uHit[i]; }).map(function (u) { return u[1]; }), lonelyO = orders.filter(function (_, j) { return !oHit[j]; }).map(function (o) { return o[0]; });
      T(L, g, 30, 320, '対応のないユーザー： ' + (lonelyU.join(', ') || 'none') + '   ·   対応のない注文： ' + (lonelyO.join(', ') || 'none'), { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
      if (anti.value) L.say(t === 'LEFT' ? 'LEFT JOIN + <code>IS NULL</code> は典型的な<b>アンチ結合</b>です。注文が<b>ない</b>ユーザー（' + (lonelyU.join(', ') || 'none') + ').' : 'IS NULLフィルタは、注文側が欠けている行だけを残します。');
      else if (t === 'INNER') L.say('INNERは<b>両側</b>で一致するペアだけを残します（青い線）。一致しないユーザーと注文（黄色の薄い表示）は消えます。注文のuser_idをタップしてつなぎ替えましょう。');
      else if (t === 'LEFT') L.say('LEFTは<b>すべての</b>ユーザーを残し、一致する注文がない場合、注文の列は<b>NULL</b>になります。Benに注文を追加してみましょう。');
      else if (t === 'RIGHT') L.say('RIGHTはLEFTの鏡像です。<b>注文</b>はすべて残り、ユーザーが存在しない注文の名前はNULLになります。');
      else L.say('FULLは<b>両側</b>の一致しない行を残し、欠けた側をNULLで埋めます。');
    }, 0);
  }
  LABS['inner-join'] = {
    title: '注文をつなぎ替えて、結合を見てみよう',
    goal: '注文のuser_idをタップして、別のユーザーに向けてみましょう。結合の種類も切り替えられます。',
    h: 340,
    build: function (L) { joinLab(L, 'INNER'); }
  };
  LABS['left-join'] = {
    title: '全ユーザーを残し、一度も注文していない人を探そう',
    goal: 'LEFTとINNERを比べ、「IS NULL」をオンにして、注文のないユーザーを一覧にしてみましょう。',
    h: 340,
    build: function (L) { joinLab(L, 'LEFT'); }
  };

  /* ================= GROUP BY ================= */
  LABS['group-by'] = {
    title: 'グループ化し、集計し、HAVINGで絞り込もう',
    goal: 'グループ化する列と集計関数を変えてみましょう。金額をタップすると10加算されます。HAVINGの値を上げると、小さなグループが消えます。',
    h: 340,
    build: function (L) {
      var g = L.svg('g');
      var sales = [['Pune', 'tea', 40], ['Goa', 'tea', 25], ['Pune', 'rice', 10], ['Delhi', 'rice', 30], ['Goa', 'oil', 15], ['Delhi', 'tea', 20], ['Pune', 'oil', 35]];
      var by = L.select({ label: 'GROUP BY', options: [['0', 'city'], ['1', 'product']], value: '0' });
      var agg = L.select({ label: '集約', options: [['COUNT', 'COUNT(*)'], ['SUM', 'SUM'], ['AVG', 'AVG'], ['MAX', 'MAX']], value: 'SUM' });
      var hv = L.slider({ label: 'HAVING 集計値 >', min: 0, max: 100, step: 5, value: 0, fmt: function (v) { return v ? String(v) : 'off'; } });
      L.button('データをリセット', function () { sales = [['Pune', 'tea', 40], ['Goa', 'tea', 25], ['Pune', 'rice', 10], ['Delhi', 'rice', 30], ['Goa', 'oil', 15], ['Delhi', 'tea', 20], ['Pune', 'oil', 35]]; L.update(); });
      var oG = L.out('グループ'), oK = L.out('HAVING後に残った数');
      var COLS = ['blue', 'teal', 'purple', 'amber'];
      L.on(function () {
        clear(g);
        var k = +by.value, groups = {}, order = [];
        sales.forEach(function (r) { if (!groups[r[k]]) { groups[r[k]] = []; order.push(r[k]); } groups[r[k]].push(r[2]); });
        var f = function (a) { switch (agg.value) { case 'COUNT': return a.length; case 'SUM': return a.reduce(function (s, v) { return s + v; }, 0); case 'AVG': return Math.round(a.reduce(function (s, v) { return s + v; }, 0) / a.length * 10) / 10; default: return Math.max.apply(null, a); } };
        var col = by.value === '0' ? 'city' : 'product', ae = agg.value === 'COUNT' ? 'COUNT(*)' : agg.value + '(amount)';
        sqlLine(L, g, 'SELECT ' + col + ', ' + ae + ' FROM sales GROUP BY ' + col + (hv.value ? ' HAVING ' + ae + ' > ' + hv.value : '') + ';');
        var tone = {}; order.forEach(function (v, i) { tone[v] = L.color(COLS[i % 4]); });
        table(L, g, 30, 84, 'sales（行をタップ：amount + 10）', [['city', 76], ['product', 90], ['amount', 80]], sales, {
          row: function (i) { var c = {}; c[k] = tone[sales[i][k]]; return { f: tone[sales[i][k]], fo: 0.12, cell: c }; },
          click: function (i) { sales[i][2] = sales[i][2] >= 90 ? 5 : sales[i][2] + 10; L.update(); }
        });
        var res = order.map(function (v) { return [v, f(groups[v])]; });
        var kept = res.filter(function (r) { return !hv.value || r[1] > hv.value; });
        /* buckets */
        var by0 = 84;
        T(L, g, 330, by0 - 13, 'バケット', { a: 'start', size: 14, w: 800, c: 'var(--muted)' });
        order.forEach(function (v, i) {
          var y = by0 + i * 62, gone = hv.value && f(groups[v]) <= hv.value;
          R(L, g, 330, y, 190, 52, { f: tone[v], fo: 0.12, s: tone[v], op: gone ? 0.4 : 1 });
          T(L, g, 342, y + 15, v + '  (' + groups[v].length + ' 行' + (groups[v].length > 1 ? '' : '') + ')', { a: 'start', size: 14, w: 800, c: tone[v], op: gone ? 0.5 : 1 });
          T(L, g, 342, y + 37, groups[v].join(' · '), { a: 'start', size: 15, w: 600, mono: true, op: gone ? 0.5 : 1 });
          if (gone) T(L, g, 512, y + 26, '✕ HAVING', { a: 'end', size: 14, w: 800, c: L.color('red') });
        });
        table(L, g, 560, 84, 'result', [[col, 100], [agg.value === 'COUNT' ? 'count' : agg.value.toLowerCase(), 90]], kept, { tc: L.color('green'), row: function (i) { return { f: tone[kept[i][0]], fo: 0.14 }; } });
        oG.set(String(res.length)); oK.set(String(kept.length), kept.length < res.length ? 'warn' : '');
        L.say(hv.value ? 'WHERE はグループ化の前に<b>行</b>を絞り込み、HAVING は集計の後に<b>グループ</b>を絞り込みます。除外されたのは ' + (res.length - kept.length) + ' グループ' + (res.length - kept.length === 1 ? '' : '') + ' です。' :
          sales.length + ' 行が <b>' + res.length + '</b> 個のバケットに分かれました（基準 ' + col + '）。各バケットを 1 行にまとめた集計： ' + ae + '.');
      });
    }
  };

  /* ================= Index ================= */
  LABS['index'] = {
    title: 'フルスキャンとB木：テーブルのサイズに関係なく',
    goal: 'テーブルサイズを10億行までドラッグし、インデックスをオンにして、インデックスを使えないクエリも試してみましょう。',
    h: 340,
    build: function (L) {
      var g = L.svg('g');
      var eS = L.slider({ label: 'usersの行数', min: 3, max: 9, value: 6, fmt: function (e) { return '10^' + e; } });
      var idx = L.check({ label: 'CREATE INDEX ON users(name)', value: true });
      var q = L.select({ label: 'クエリ', options: [['eq', "name = 'Eva'"], ['pre', "LIKE 'Ev%'"], ['suf', "LIKE '%va'"], ['fn', "LOWER(name)=…"]], value: 'eq' });
      var fS = L.slider({ label: 'B木のファンアウト（ページあたりのキー数）', min: 50, max: 500, step: 50, value: 200 });
      var oRd = L.out('読み込んだ行／エントリ数'), oD = L.out('木の深さ'), oT = L.out('時間（推定）'), oU = L.out('インデックスを使用？');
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
        T(L, g, 30, 62, idx.value ? 'name の B-tree： ' + depth + ' 段' + (depth > 1 ? '' : '') : 'インデックスなし — 行は挿入順', { a: 'start', size: 14, w: 800, c: 'var(--muted)' });
        if (idx.value) {
          for (var d = 0; d < Math.min(depth, 5); d++) {
            var nodes = Math.min(5, Math.pow(F, d)), y = 78 + d * 44, w = 40, gap = 8, tot = nodes * (w + gap), x0 = 150 - tot / 2;
            for (var k = 0; k < nodes; k++) {
              var on = usable && k === Math.floor(nodes / 2);
              R(L, g, x0 + k * (w + gap), y, w, 28, { f: on ? L.color('amber') : L.color('blue'), fo: on ? 0.4 : 0.12, s: on ? L.color('amber') : L.color('blue'), sw: on ? 2.5 : 1.2, rx: 5 });
            }
            var count = Math.pow(F, d);
            T(L, g, 282, y + 14, d === 0 ? 'ルートページ' : '≈ ' + fmt(Math.min(count, N / F * F)) + ' ページ', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
          }
          if (depth > 5) T(L, g, 150, 78 + 5 * 44 + 8, '⋮', { size: 18, w: 800 });
        } else {
          for (var r2 = 0; r2 < 5; r2++) for (var c2 = 0; c2 < 8; c2++) R(L, g, 40 + c2 * 42, 80 + r2 * 34, 36, 26, { f: L.color('red'), fo: 0.12 + 0.04 * ((r2 + c2) % 3), s: 'none', sw: 0, rx: 4 });
          T(L, g, 200, 262, '全行の読み取りが必要： ' + fmt(N), { size: 15, w: 800, c: L.color('red') });
        }
        /* log-scale bars */
        var bx = 440, bw = 330, lg = function (v) { return Math.log10(Math.max(1, v)) / 9.2 * bw; };
        T(L, g, bx, 62, '読み込んだ行／エントリ数（対数スケール）', { a: 'start', size: 14, w: 800, c: 'var(--muted)' });
        [['フルスキャン', N, 'red'], ['インデックス検索', depth + 1, 'green']].forEach(function (b, i) {
          var y = 96 + i * 70, active = (i === 0) !== usable;
          R(L, g, bx, y, Math.max(6, lg(b[1])), 30, { f: L.color(b[2]), fo: active ? 0.85 : 0.25, s: 'none', sw: 0, rx: 5 });
          T(L, g, bx, y - 12, b[0] + (active ? '  ← このクエリ' : ''), { a: 'start', size: 14, w: 800, c: active ? 'var(--text)' : 'var(--muted)' });
          T(L, g, bx + Math.max(6, lg(b[1])) + 8, y + 15, fmt(b[1]), { a: 'start', size: 15, w: 800, mono: true });
        });
        T(L, g, bx, 260, '各階層で到達範囲 × ' + F + ': ' + F + '^' + depth + ' ≥ ' + fmt(N), { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
        /* ~5 ns per row scanned sequentially (in memory); ~100 µs per random page from SSD */
        var ns = usable ? (depth + 1) * 1e5 : N * 5;
        oRd.set(fmt(read), usable ? 'good' : 'bad'); oD.set(idx.value ? String(depth) : '–'); oT.set(tm(ns)); oU.set(usable ? 'yes' : 'no', usable ? 'good' : 'bad');
        if (!idx.value) L.say('インデックスなし：データベースは全 <b>' + fmt(N) + '</b> 行を読まないと、Eva をすべて見つけたと確信できません。インデックスをオンにしましょう。');
        else if (!usable) L.say(q.value === 'suf' ? '<b>先頭のワイルドカード</b>は、nameでソートされたB木を使えません。「…va」がどこから始まるか分からないので、フルスキャンに戻ります。' : '列を<b>関数</b>で包むと、インデックスから見えなくなります。式にインデックスを作る（関数インデックス）か、正規化した列を保存しましょう。');
        else L.say('B-tree はルート → リーフを <b>' + depth + '</b> 回のページ読み取りで移動します。10^' + eS.value + ' から 10^' + (eS.value + 1) + ' 行に増えると増える段数： ' + (Math.ceil((eS.value + 1) / Math.log10(F)) - depth || 'no') + ' 段' + ((Math.ceil((eS.value + 1) / Math.log10(F)) - depth) === 1 ? '' : '') + ' — O(log n)。');
      });
    }
  };

  /* ================= Transaction ================= */
  LABS['transaction'] = {
    title: '送金して、電源を引き抜いてみよう',
    goal: '2つのUPDATEの間でクラッシュさせて、BEGIN … COMMITありとなしで送金を実行してみましょう。Ashaの残高より多い額も送ってみてください。',
    h: 330,
    build: function (L) {
      var g = L.svg('g'), bal = { Asha: 500, Ravi: 300 }, log = [], state = 'idle', steps = [], si = 0;
      var amt = L.slider({ label: 'Asha → Raviへ送る金額', min: 50, max: 700, step: 50, value: 200, fmt: function (v) { return '₹' + v; } });
      var tx = L.check({ label: 'BEGIN … COMMITで囲む', value: true });
      var crash = L.select({ label: '障害', options: [['none', 'なし'], ['crash', '引き落とし後にクラッシュ']], value: 'crash' });
      L.button('▶ 送金を実行', function () { plan(); run.on = true; }, { primary: true });
      L.button('残高をリセット', function () { bal = { Asha: 500, Ravi: 300 }; log = []; state = 'idle'; run.on = false; L.update(); });
      var oT = L.out('合計金額'), oS = L.out('結果');
      var ctx = {};
      function plan() {
        var a = amt.value, t = tx.value, before = { Asha: bal.Asha, Ravi: bal.Ravi };
        log = []; state = 'running'; si = 0; steps = []; ctx = {};
        if (t) steps.push(function () { log.push(['BEGIN;', 'blue']); });
        steps.push(function () {
          if (bal.Asha - a < 0) { log.push(['UPDATE … Asha − ' + a + '  ✕ CHECK (bal >= 0) 違反', 'red']); ctx.fail = true; return; }
          bal.Asha -= a; log.push(['UPDATE accounts SET bal = bal − ' + a + " WHERE name = 'Asha'", 'text']);
        });
        steps.push(function () {
          if (ctx.fail && t) return;
          if (crash.value === 'crash' && !ctx.fail) { log.push(['⚡ ここでサーバーがクラッシュ', 'red']); ctx.crash = true; return; }
          bal.Ravi += a; log.push(['UPDATE accounts SET bal = bal + ' + a + " WHERE name = 'Ravi'", 'text']);
        });
        steps.push(function () {
          if (ctx.crash || ctx.fail) {
            if (t) { bal.Asha = before.Asha; bal.Ravi = before.Ravi; log.push(['ROLLBACK — 全変更を取り消し', 'amber']); state = 'rolled'; }
            else { log.push([ctx.fail ? 'トランザクションなし：入金はそのまま実行' : 'トランザクションなし：完了した更新は残る', 'red']); state = 'broken'; }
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
        T(L, g, 30, 168, '合計 = ₹' + total, { a: 'start', size: 18, w: 800, c: total === 800 ? L.color('green') : L.color('red') });
        T(L, g, 30, 194, total === 800 ? '合計は保たれている' : (total < 800 ? '₹' + (800 - total) + ' が消えた' : '₹' + (total - 800) + ' が無から発生'), { a: 'start', size: 15, w: 700, c: total === 800 ? 'var(--muted)' : L.color('red') });
        T(L, g, 260, 28, '実行ログ', { a: 'start', size: 14, w: 800, c: 'var(--muted)' });
        log.forEach(function (l, i) { T(L, g, 260, 56 + i * 32, l[0], { a: 'start', size: 14, w: 700, mono: true, c: l[1] === 'text' ? 'var(--text)' : L.color(l[1]) }); });
        if (!log.length) T(L, g, 260, 56, '「送金を実行」を押してください', { a: 'start', size: 15, c: 'var(--muted)', it: true });
        oT.set('₹' + total, total === 800 ? 'good' : 'bad');
        oS.set({ idle: '–', running: '実行中…', ok: 'コミット済み', rolled: 'ロールバック済み', broken: 'broken' }[state], { ok: 'good', rolled: 'warn', broken: 'bad' }[state] || '');
        if (state === 'broken') L.say('トランザクションがないと各文が個別にコミットされるため、途中で失敗すると帳簿が<b>狂います</b>：₹' + Math.abs(800 - total) + (total < 800 ? ' が消えました。' : ' がどこからともなく現れました。'));
        else if (state === 'rolled') L.say('トランザクションは<b>アトミック</b>でした。完了できなかったため、データベースは引き落としも元に戻しました。合計は ₹800 のままです。');
        else if (state === 'ok') L.say('両方の更新が一緒にコミットされました。アトミック性とは、<b>両方</b>か<b>どちらもなし</b>のどちらかしか見えないということです。');
        else L.say('送金は2つのUPDATEです。「引き落とし後にクラッシュ」を選び、トランザクションをオフにして実行してみましょう。');
      });
    }
  };

  /* ================= Window functions ================= */
  LABS['window-functions'] = {
    title: '同じ行に新しい列を追加：ウィンドウを選ぼう',
    goal: '関数とPARTITION BYを切り替えます。行をタップすると、そのウィンドウがどの行を含むかが分かります。',
    h: 350,
    build: function (L) {
      var g = L.svg('g'), sel = 2;
      var E = [['Asha', 'Eng', 90], ['Ravi', 'Eng', 75], ['Meena', 'Eng', 75], ['Kabir', 'Eng', 60], ['Ira', '操作回数', 70], ['Om', '操作回数', 55], ['Zoya', '操作回数', 55]];
      var fn = L.select({ label: '関数', options: [['rn', 'ROW_NUMBER'], ['rk', 'RANK'], ['dr', 'DENSE_RANK'], ['sum', '累計SUM'], ['avg', 'AVG'], ['lag', 'LAG']], value: 'rk' });
      var part = L.check({ label: 'PARTITION BY dept', value: true });
      var oW = L.out('ウィンドウのサイズ（タップした行）'), oRows = L.out('入力／出力の行数');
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
        table(L, g, 70, 84, 'emp → 結果はすべての行を保持（行をタップ）', [['name', 100], ['dept', 80], ['salary', 90], ['x', 90]], rows.map(function (r, i) { return [r[0], r[1], r[2], out[i]]; }), {
          rh: 30,
          row: function (i) {
            var r = rows[i], me = i === sel, w = inWin(r), c = {}; c[3] = L.color('purple');
            return { f: me ? L.color('amber') : w ? L.color('blue') : 'var(--surface)', fo: me ? 0.3 : w ? 0.12 : 1, s: me ? L.color('amber') : 'var(--line)', sw: me ? 2 : 1, cell: c, mark: me ? '← この行' : w ? 'ウィンドウ内' : '', markC: me ? L.color('amber') : L.color('blue') };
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
          rn: 'ROW_NUMBER は、給与が同じでも行に 1, 2, 3 … と番号を振ります。',
          rk: 'RANK は同順位に<b>同じ</b>番号を付け、その後の番号を<b>飛ばします</b>（1, 2, 2, 4）。',
          dr: 'DENSE_RANK は同順位に同じ番号を付け、<b>番号を飛ばしません</b>（1, 2, 2, 3）。',
          sum: '累積 SUM は、ウィンドウの先頭からこの行までのすべての行を足します（同順位はまとめて含まれます。既定の RANGE フレームです）。',
          avg: 'ORDER BY がないと、ウィンドウは ' + (part.value ? 'department' : 'table') + '全体になるので、どの行も同じ平均を得ます。それでも行は 1 つもまとめられていません。',
          lag: 'LAG はウィンドウ内で 1 行前を参照します。最初の行には前の行がないので NULL になります。'
        }[f];
        L.say(why + ' GROUP BY と違い、<b>' + rows.length + '</b> 行すべてが残ります。');
      });
    }
  };

  /* ================= Isolation levels ================= */
  LABS['isolation-levels'] = {
    title: '2つのトランザクション、1つの行：T1には何が見える？',
    goal: '異常と分離レベルを選び、タイムラインを順に進めてみましょう。',
    h: 350,
    build: function (L) {
      var g = L.svg('g'), si = 0;
      var LV = [['RU', 'READ UNCOMMITTED'], ['RC', 'READ COMMITTED'], ['RR', 'REPEATABLE READ'], ['SER', 'SERIALIZABLE']];
      var scen = L.select({ label: 'シナリオ', options: [['dirty', 'ダーティリード'], ['nonrep', '反復不能読み取り'], ['phantom', 'ファントム']], value: 'dirty' });
      var lvl = L.select({ label: 'T1の分離レベル', options: [['RU', 'Read uncomm.'], ['RC', 'Read comm.'], ['RR', 'Repeatable'], ['SER', 'Serializable']], value: 'RC' });
      L.button('ステップ ▸', function () { if (si < 4) si++; L.update(); }, { primary: true });
      L.button('すべて再生', function () { si = 4; L.update(); });
      L.button('最初から', function () { si = 0; L.update(); });
      var oF = L.out('T1の1回目の読み取り'), oS = L.out('T1の2回目の読み取り'), oA = L.out('異常あり？');
      /* which anomaly each level allows (ANSI SQL definitions) */
      var ALLOW = { RU: { dirty: 1, nonrep: 1, phantom: 1 }, RC: { nonrep: 1, phantom: 1 }, RR: { phantom: 1 }, SER: {} };
      var key = '';
      L.on(function () {
        var k2 = scen.value + lvl.value; if (k2 !== key) { key = k2; si = 0; }
        clear(g);
        var s = scen.value, l = lvl.value, allow = !!ALLOW[l][s], ev;
        if (s === 'dirty') ev = [
          ['T2', 'UPDATE price=200', '100 → 200（未コミット）'],
          ['T1', 'SELECT price', allow ? '200 が見える — 未コミット！' : '100 が見える（コミット済み）'],
          ['T2', 'ROLLBACK', 'price が 100 に戻る'],
          ['T1', 'SELECT price', '100 が見える']];
        else if (s === 'nonrep') ev = [
          ['T1', 'SELECT price', '100 が見える'],
          ['T2', 'UPDATE price=200; COMMIT', 'コミット済み'],
          ['T1', 'SELECT price（もう一度）', allow ? '200 が見える — 変わった！' : '100 のまま（スナップショット）'],
          ['T1', 'COMMIT', '']];
        else ev = [
          ['T1', 'COUNT(*) WHERE p>50', '3行を数える'],
          ['T2', 'INSERT p=80; COMMIT', '条件に合う新しい行'],
          ['T1', 'COUNT(*)（もう一度）', allow ? '4 件 — ファントム！' : '今も3行を数える'],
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
        T(L, g, mx - 10, my + 4 * 44 + 18, '✓ 防止 ✕ 発生しうる（ANSI）', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
        T(L, g, mx - 10, my + 4 * 44 + 42, 'PostgreSQLのRRはファントムも防ぐ', { a: 'start', size: 14, w: 500, c: 'var(--muted)' });
        oF.set(si >= 2 || (s !== 'dirty' && si >= 1) ? reads[0] : '–');
        oS.set(si >= (s === 'dirty' ? 4 : 3) ? reads[1] : '–');
        oA.set(si >= 3 ? (allow ? 'yes' : 'no') : '–', si >= 3 ? (allow ? 'bad' : 'good') : '');
        if (si < 4) L.say('ステップ ' + si + ' / 4。各ボックスは、その文が実行されたときに現れます。T1 の分離レベルが、T2 の作業のどこまでを見てよいかを決めます。');
        else L.say(allow ? 'At <b>' + l + '</b> ではこの異常が許されます。T1 は ' + (s === 'dirty' ? 'ロールバックされた値を読みました。' : s === 'nonrep' ? '同じ行を 2 回読んで、異なる答えを得ました。' : '同じクエリを 2 回実行して、異なる行の集合を得ました。') + ' レベルを上げれば防げます。'
          : '<b>' + l + '</b> はこの異常を防ぎます。T1 は一貫した状態を見ました。強いレベルほど、ロックや中断されるトランザクションが増えます。');
      });
    }
  };

  /* ================= Normalization ================= */
  LABS['normalization'] = {
    title: '1つの事実を更新する：1か所か、複数か？',
    goal: '幅の広いテーブルと、正規化した設計のそれぞれで、AnaをMumbaiに引っ越させてみましょう。1行だけを更新するバグのあるパターンも試してください。',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), city = { Ana: 'Pune', Ben: 'Delhi', Cai: 'Goa' }, wide = null, touched = 0, msg = null;
      var orders = [['101', 'Ana', 'Book'], ['102', 'Ben', 'Pen'], ['103', 'Ana', 'Lamp'], ['104', 'Cai', 'Mug'], ['105', 'Ana', 'Ink'], ['106', 'Ben', 'Bag']];
      var view = L.select({ label: 'デザイン', options: [['wide', '幅の広い1つのテーブル'], ['norm', '正規化（2テーブル）']], value: 'wide' });
      var buggy = L.check({ label: 'バグのある更新：最初に一致した1行だけ', value: false });
      var perS = L.slider({ label: '顧客あたりの注文数（スケール）', min: 1, max: 1000, value: 2, fmt: function (v) { return v.toLocaleString('en-US'); } });
      L.button('AnaがMumbaiに引っ越す', function () {
        if (view.value === 'wide') {
          wide = wide || orders.map(function (o) { return o.concat([city[o[1]]]); });
          touched = 0;
          for (var i = 0; i < wide.length; i++) if (wide[i][1] === 'Ana') { wide[i][3] = 'Mumbai'; touched++; if (buggy.value) break; }
          msg = buggy.value ? '1 行だけが変更されました。Ana は<b>同時に 2 つの都市に住んでいる</b>ことになります。これが<b>更新異常</b>です。' : '変更が必要だった行は <b>' + touched + '</b> 行です。Ana が注文するたびに悪化します。';
        } else { city.Ana = 'Mumbai'; touched = 1; msg = 'customersの1行が変わりました。すべての注文がキーを通じて新しい都市を参照するので、更新し忘れるコピーはありません。'; }
        L.update();
      }, { primary: true });
      L.button('リセット', function () { city = { Ana: 'Pune', Ben: 'Delhi', Cai: 'Goa' }; wide = null; touched = 0; msg = null; L.update(); });
      var oC = L.out('保存されているセル数'), oR = L.out('冗長なセル数'), oU = L.out('更新された行数'), oI = L.out('一貫している？');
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
            row: function (i) { var r = rowsW[i], c = {}; c[3] = r[1] === 'Ana' ? (consistent ? L.color('blue') : L.color('red')) : null; return { f: r[1] === 'Ana' ? L.color(consistent ? 'blue' : 'red') : 'var(--surface)', fo: r[1] === 'Ana' ? 0.1 : 1, cell: c, mark: r[1] === 'Ana' ? 'city のコピー' : '', markC: consistent ? L.color('blue') : L.color('red') }; }
          });
          T(L, g, 490, 120, 'Anaの都市の保存数', { a: 'start', size: 15, w: 700 });
          T(L, g, 490, 146, '3回：注文ごとに1回', { a: 'start', size: 15, w: 700, c: L.color('blue') });
          if (!consistent) T(L, g, 490, 186, '✕ Ana: ' + Object.keys(anaCities).join(' and '), { a: 'start', size: 16, w: 800, c: L.color('red') });
        } else {
          sqlLine(L, g, "UPDATE customers SET city = 'Mumbai' WHERE name = 'Ana';");
          table(L, g, 40, 84, 'customers', [['name', 90], ['city', 100]], Object.keys(city).map(function (k) { return [k, city[k]]; }), {
            rh: 32, row: function (i) { return i === 0 ? { f: L.color('blue'), fo: 0.14, cell: { 1: L.color('blue') } } : {}; }
          });
          table(L, g, 380, 84, 'orders', [['id', 60], ['customer', 110], ['item', 80]], orders, { rh: 32, row: function (i) { return orders[i][1] === 'Ana' ? { f: L.color('blue'), fo: 0.06 } : {}; } });
          Ln(L, g, 230, 84 + 32 * 1.5, 380, 84 + 32 * 1.5, { c: L.color('blue'), w: 2, dash: '5 4' });
          T(L, g, 305, 84 + 32 * 1.5 - 12, 'key', { size: 14, w: 800, c: L.color('blue') });
          T(L, g, 40, 232, '各事実は1か所にだけ保存', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
          T(L, g, 40, 254, 'キーで結合して戻す', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
        }
        /* storage at scale: 3 customers × k orders each */
        var k = perS.value, n = 3 * k, wideCells = n * 4, normCells = 3 * 2 + n * 3, red = n - 3;
        var cells = view.value === 'wide' ? wideCells : normCells;
        T(L, g, 40, 336, '' + k.toLocaleString('en-US') + ' 注文/顧客：横長 = ' + wideCells.toLocaleString('en-US') + ' セル、正規化 = ' + normCells.toLocaleString('en-US') + ' セル', { a: 'start', size: 14, w: 600, c: 'var(--muted)' });
        oC.set(cells.toLocaleString('en-US')); oR.set(view.value === 'wide' ? red.toLocaleString('en-US') : '0', view.value === 'wide' && red > 0 ? 'warn' : 'good');
        oU.set(touched ? String(touched) : '–'); oI.set(consistent ? 'yes' : 'no', consistent ? 'good' : 'bad');
        L.say(msg || (view.value === 'wide' ? '顧客の都市がすべての注文行で繰り返されています。この冗長さが異常の原因です。Anaを引っ越させてみましょう。' : '顧客と注文を分割しました。都市はちょうど1行にだけ存在し、キーで結び付いています（第3正規形）。'));
      });
    }
  };
})();
