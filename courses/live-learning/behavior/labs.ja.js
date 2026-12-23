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
    title: 'どの欲求に注意が向く？',
    goal: '各欲求がどれだけ満たされているかを設定します。次に「失業」を押して、注意が脅かされた段階まで下がる様子を見ましょう。',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var NAMES = ['生理的欲求', '安全の欲求', '愛と所属の欲求', '承認欲求', '自己実現欲求'];
      var EX = ['食べ物、水、睡眠', '住まい、収入、健康', '友人、家族', '尊敬、達成', '成長、目的'];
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
      var arrow = k.t(0, 0, '◀ 注意', { w: 700, s: 16, f: C.red });
      var head = k.t(520, 60, '現在の注意', { dim: 1, s: 14 });
      var focusT = k.t(520, 92, '', { w: 800, s: 24 });
      var exT = k.t(520, 120, '', { dim: 1, s: 15 });
      var noteT = k.t(520, 170, '', { s: 15 });
      var sl = NAMES.map(function (n, i) { return L.slider({ label: n, min: 0, max: 100, step: 5, value: [90, 85, 70, 60, 40][i], fmt: function (v) { return v + '%'; } }); });
      L.button('失業', function () { sl[1].set(20); L.update(); });
      L.button('すべて充足', function () { sl.forEach(function (s) { s.set(85); }); L.update(); });
      L.button('リセット', function () { [90, 85, 70, 60, 40].forEach(function (v, i) { sl[i].set(v); }); L.update(); });
      var oF = L.out('注目レベル'), oH = L.out('充足した最上位');
      L.on(function () {
        var v = sl.map(function (s) { return s.value; });
        var focus = 4;
        for (var i = 0; i < 5; i++) if (v[i] < 60) { focus = i; break; }
        var high = -1;
        for (i = 0; i < 5; i++) { if (v[i] >= 60) high = i; else break; }
        bands.forEach(function (b, i) { b.style.fillOpacity = 0.18 + 0.82 * v[i] / 100; });
        labels.forEach(function (t, i) { t.textContent = (i === 4 ? '自己実現' : NAMES[i]) + ' ' + v[i] + '%'; t.style.fill = v[i] < 45 ? 'var(--text)' : '#fff'; });
        focusRing.setAttribute('d', bands[focus].getAttribute('d'));
        var yb = BASE - focus * (BASE - TOP) / 5, yt = BASE - (focus + 1) * (BASE - TOP) / 5;
        arrow.setAttribute('x', AX + wAt(yb) + 10); arrow.setAttribute('y', (yb + yt) / 2 + 6);
        focusT.textContent = NAMES[focus]; focusT.style.fill = COL[focus];
        exT.textContent = EX[focus];
        oF.set(NAMES[focus], focus < 2 && v.slice(focus + 1).some(function (x) { return x >= 60; }) ? 'bad' : '');
        oH.set(high < 0 ? 'none' : NAMES[high]);
        var higherOk = v.slice(focus + 1).filter(function (x) { return x >= 60; }).length;
        k.wrap(noteT, focus === 4 && v[4] >= 60 ? 'すべての階層が満たされています。エネルギーを成長と目的に使えます。' :
          higherOk ? '上位の欲求は満たされていても、 ' + NAMES[focus].toLowerCase() + ' が脅かされているので、注意はそこへ戻ります。' :
          '満たされていない一番下の欲求が、まず注意を引きます。', 30, 21);
        L.say(focus < 4 && higherOk
          ? '<b>' + NAMES[focus] + '</b> が脅かされているので、それが優先されます。満たされた上位の階層が ' + higherOk + '' + (higherOk > 1 ? '' : '') + ' つあってもです。後の研究では欲求は重なり合うとされるので、厳密なはしごではなく、ものの見方として使いましょう。'
          : '注意は、満たされていない最も低い欲求（ここでは60%未満）に向かいます。<b>失業</b>を試してみましょう。');
      });
    }
  };

  /* ======================= Habit loop: build a new routine ======================= */
  LABS['habit-loop'] = {
    title: 'ルーティンを入れ替えて、自動化していく様子を見る',
    goal: 'きっかけ（スマホの通知）と報酬はそのままに、ルーティンを「メモする」に入れ替えます。4つの法則をオンにして、日数を進めましょう。',
    h: 340,
    build: function (L) {
      var k = kit(L), rnd = L.rand(7);
      var NODES = [['きっかけ', 'スマホが鳴る'], ['欲求', '「誰からだろう？」'], ['反応', ''], ['報酬', 'ニュース＋新鮮さ']];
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
      var ch = k.chart(380, 40, 390, 230, 90, 1, '日数', '自動性');
      [0.5, 1].forEach(function (v) { k.line(380, ch.sy(v), 770, ch.sy(v), 'var(--line)', 1, ch.g, '4 4'); k.t(374, ch.sy(v) + 5, k.pct(v), { a: 'end', dim: 1, s: 13, p: ch.g }); });
      var pNew = k.el('path', { fill: 'none', 'stroke-width': 3 }, null, 'stroke:' + C.teal);
      var pOld = k.el('path', { fill: 'none', 'stroke-width': 3, 'stroke-dasharray': '7 5' }, null, 'stroke:' + C.red);
      k.t(390, 300, '— 新しいルーティン', { s: 14, f: C.teal, w: 700 });
      k.t(540, 300, '- - 古いルーティンの引力', { s: 14, f: C.red, w: 700 });
      var laws = ['分かりやすくする', '魅力的にする', '簡単にする', '満足できるようにする'].map(function (n) { return L.check({ label: n, value: false }); });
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
      L.button('+1日', function () { step(); L.update(); }, { primary: true });
      L.button('+1 週間', function () { for (var i = 0; i < 7; i++) step(); L.update(); });
      L.button('+30日', function () { for (var i = 0; i < 30; i++) step(); L.update(); });
      L.button('リセット', function () { reset(); L.update(); });
      var oD = L.out('日'), oA = L.out('自動性'), oO = L.out('古い習慣の引力'), oS = L.out('連続日数');
      var ang = 0;
      L.loop(function (dt) {
        ang += dt * (0.6 + 2.4 * st.nw);
        runner.setAttribute('cx', CX + R * Math.cos(ang - Math.PI / 2)); runner.setAttribute('cy', CY + R * Math.sin(ang - Math.PI / 2));
      });
      L.on(function () {
        var path = function (h) { return h.map(function (v, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(v).toFixed(1); }).join(''); };
        pNew.setAttribute('d', path(st.hN)); pOld.setAttribute('d', path(st.hO));
        resp.textContent = st.nw > st.old ? 'メモする' : 'スマホを確認する';
        resp.style.fill = st.nw > st.old ? C.teal : C.red;
        var on = laws.filter(function (t) { return t.value; }).length;
        oD.set(st.day + ' / 90'); oA.set(k.pct(st.nw), st.nw > 0.8 ? 'good' : ''); oO.set(k.pct(st.old), st.old > 0.6 ? 'bad' : ''); oS.set(st.streak + ' d');
        L.say(st.day === 0 ? '毎日、新しいルーティンを試します。試す確率は、オンにした法則が増えるほど上がります（' + on + '/4 がオン）。説明用のモデルです。'
          : st.nw > 0.9 ? '<b>' + st.done + '</b> 回の反復で、新しいルーティンは自動操縦になります。点がすばやく回ります。（ある研究では中央値は約66日で、幅は大きいです。）'
          : 'Day ' + st.day + '：実行 ' + st.done + ' 回。反復するたびに結びつきが強まり、休んだ日は古いルーティンを強めます。オンの法則：<b>' + on + '/4</b>.');
      });
    }
  };

  /* ======================= Confirmation bias ======================= */
  LABS['cognitive-biases'] = {
    title: '確証バイアス：証拠を選り分け、自分をだます',
    goal: '証拠は50対50に分かれています。すべて受け入れたあと、「反対の証拠を遮断」をオンにして、それでも確信が高まる様子を見ましょう。',
    h: 330,
    build: function (L) {
      var k = kit(L), rnd;
      var cardsG = k.g();
      var ch = k.chart(60, 168, 470, 122, 30, 1, '件の証拠', '主張が正しいという確信');
      k.line(60, ch.sy(0.5), 530, ch.sy(0.5), 'var(--line-strong)', 1, ch.g, '4 4');
      k.t(536, ch.sy(0.5) + 5, '50%', { dim: 1, s: 13 });
      var path = k.el('path', { fill: 'none', 'stroke-width': 3 }, null, 'stroke:' + C.purple);
      k.box(600, 40, 170, 250, { rx: 14 });
      k.t(685, 66, '確信度', { a: 'middle', dim: 1, s: 14 });
      k.box(660, 80, 50, 180, { rx: 8, fill: 'var(--surface-2)' });
      var fill = k.el('rect', { x: 660, width: 50, rx: 8 }, null, 'fill:' + C.purple);
      var bT = k.t(685, 284, '', { a: 'middle', w: 800, s: 18 });
      var block = L.check({ label: '反対の証拠を遮断', value: false });
      var seek = L.check({ label: 'バイアス除去：最も強い反対の事例を探す', value: false });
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
      L.button('次の証拠', function () { next(); L.update(); }, { primary: true });
      L.button('+10', function () { for (var i = 0; i < 10; i++) next(); L.update(); });
      L.button('リセット', function () { reset(); L.update(); });
      var oS = L.out('見た証拠 賛成／反対'), oI = L.out('受け入れた証拠 賛成／反対'), oB = L.out('確信度');
      L.on(function () {
        k.clear(cardsG);
        k.t(60, 30, '最新の証拠', { dim: 1, s: 14, p: cardsG });
        st.cards.slice(-8).forEach(function (c, i) {
          var x = 60 + i * 60;
          k.box(x, 44, 52, 62, { rx: 8, fill: c.forIt ? C.teal : C.red, stroke: 'transparent', op: c.blocked ? 0.25 : 1 }, cardsG);
          k.t(x + 26, 82, c.forIt ? '賛成' : '反対', { a: 'middle', w: 800, s: 15, f: '#fff', p: cardsG });
          if (c.blocked) k.t(x + 26, 124, 'ブロック', { a: 'middle', s: 13, f: C.red, w: 700, p: cardsG });
        });
        path.setAttribute('d', st.hist.map(function (v, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(v).toFixed(1); }).join(''));
        var b = st.hist[st.hist.length - 1];
        fill.setAttribute('y', 80 + 180 * (1 - b)); fill.setAttribute('height', 180 * b);
        bT.textContent = k.pct(b);
        oS.set(st.f + ' / ' + st.a); oI.set(st.fi + ' / ' + st.ai, st.ai < st.a ? 'bad' : ''); oB.set(k.pct(b), b > 0.85 ? 'bad' : '');
        L.say(!st.cards.length ? '確信度は最初、やや賛成側です。証拠を足していきます。賛成と反対はおよそ半々です。'
          : st.ai < st.a ? '賛否が分かれていました（賛成' + st.f + ' 件、反対 ' + st.a + ' 件）。しかし取り入れた反対意見は ' + st.ai + ' 件だけです。そのため、混ざった証拠でも信念は<b>強まります</b>。これが確証バイアスです。'
          : 'すべての証拠を数えれば、確信は証拠が示す位置に落ち着きます。最も強い反対の事例を探すと、判断に偏りが出ません。');
      });
    }
  };

  /* ======================= System 1 vs 2: CRT puzzles ======================= */
  LABS['two-systems'] = {
    title: '速い脳に勝つ：ひっかけ問題3つ',
    goal: 'まず直感の答えを選び、スライダーで確かめます。速い答えは正しく感じられるので、システム2が検証する必要があります。',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var P = {
        bat: { q: 'バットとボールは合わせて$1.10です。バットはボールより$1.00高いです。ボールはいくらでしょう？', min: 0, max: 20, step: 1, gut: 10, ok: 5, fmt: function (v) { return v + '¢'; } },
        mach: { q: '5台の機械が5個の部品を作るのに5分かかります。100台の機械で100個の部品を作るには何分かかるでしょう？', min: 1, max: 100, step: 1, gut: 100, ok: 5, fmt: function (v) { return v + ' 分'; } },
        lily: { q: 'スイレンの葉の面積は毎日2倍になります。48日目に湖全体を覆います。湖の半分が覆われるのは何日目でしょう？', min: 1, max: 48, step: 1, gut: 24, ok: 47, fmt: function (v) { return 'day ' + v; } }
      };
      var cur = 'bat';
      var qT = k.t(30, 36, '', { w: 700, s: 17 });
      var vis = k.g();
      var pick = L.select({ label: 'パズル', options: [['bat', 'バットとボール'], ['mach', '機械'], ['lily', 'スイレン']], value: 'bat' });
      var ans = L.slider({ label: 'あなたの答え', min: 0, max: 20, step: 1, value: 10, fmt: function (v) { return P[cur].fmt(v); } });
      L.button('直感の答え', function () { ans.set(P[cur].gut); L.update(); });
      var oA = L.out('あなたの答え'), oV = L.out('Check（評価）');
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
          k.t(30, 120, 'ボール', { w: 700, p: vis }); k.box(90, 104, v * sc, 24, { fill: C.blue, stroke: 'transparent', rx: 6 }, vis);
          k.t(30, 166, 'バット', { w: 700, p: vis }); k.box(90, 150, (v + 100) * sc, 24, { fill: C.amber, stroke: 'transparent', rx: 6 }, vis);
          k.t(96 + (v + 100) * sc, 168, '$' + ((v + 100) / 100).toFixed(2), { p: vis, w: 700 });
          k.t(96 + v * sc, 122, v + '¢', { p: vis, w: 700 });
          var tot = 2 * v + 100;
          k.t(30, 230, '合計： ' + v + '¢ + $' + ((v + 100) / 100).toFixed(2) + ' = $' + (tot / 100).toFixed(2), { s: 20, w: 800, p: vis, f: tot === 110 ? C.green : C.red });
          k.t(30, 262, '目標の合計$1.10（x + (x + 1.00) = 1.10 → 2x = 0.10）', { dim: 1, s: 15, p: vis });
          check = '$' + (tot / 100).toFixed(2) + (tot === 110 ? ' ✓' : ' ✗');
        } else if (cur === 'mach') {
          var made = 100 * v / 5;
          k.t(30, 110, '1台の機械は5分ごとに1個つくります。', { s: 16, p: vis });
          k.t(30, 140, '100台 × ' + v + ' 分 ÷ 5 = ' + Math.round(made) + ' 個', { s: 18, w: 700, p: vis });
          var W = 680;
          k.box(30, 170, W, 34, { fill: 'var(--surface-2)', rx: 8 }, vis);
          k.box(30, 170, Math.min(W, W * made / 100), 34, { fill: made === 100 ? C.green : made > 100 ? C.red : C.amber, stroke: 'transparent', rx: 8 }, vis);
          if (made > 100) k.t(30 + W - 10, 193, '×' + (made / 100).toFixed(0) + ' 多すぎ', { a: 'end', f: '#fff', w: 700, s: 15, p: vis });
          k.line(30 + W, 160, 30 + W, 214, 'var(--text)', 2, vis);
          k.t(30 + W, 234, '必要：100', { a: 'end', dim: 1, s: 14, p: vis });
          check = Math.round(made) + ' 個' + (made === 100 ? ' ✓' : ' ✗');
        } else {
          var cov = Math.pow(2, v - 48);
          k.el('ellipse', { cx: 400, cy: 185, rx: 300, ry: 90 }, vis, 'fill:' + C.blue + ';fill-opacity:.22');
          k.el('ellipse', { cx: 400, cy: 185, rx: 300 * Math.sqrt(cov), ry: 90 * Math.sqrt(cov) }, vis, 'fill:' + C.green);
          var den = Math.pow(2, 48 - v), lbl = cov >= 0.01 ? k.pct(cov) : '1/' + (den >= 1e6 ? (den / 1e6).toFixed(1) + 'M' : den >= 1e3 ? Math.round(den / 1e3) + 'k' : den);
          k.t(400, 300, 'Day ' + v + ': ' + lbl + ' （湖の被覆率）', { a: 'middle', s: 18, w: 800, p: vis, f: cov === 0.5 ? C.green : 'var(--text)' });
          check = lbl + ' を覆う' + (cov === 0.5 ? ' ✓' : ' ✗');
        }
        oA.set(p.fmt(v), right ? 'good' : (v === p.gut ? 'bad' : ''));
        oV.set(check, right ? 'good' : 'bad');
        L.say(right ? '正解：<b>' + p.fmt(p.ok) + '</b>。システム1の答えをシステム2が確かめました。（米国のトップ大学の学生の半数以上が10¢と答えました。Frederick 2005）'
          : v === p.gut ? 'これが<b>速い</b>答えです。すぐに明らかに思えるときこそ、ゆっくり考えるべきときです。スライダーで確かめましょう。'
          : 'まだです。検算が合うまで調整を続けましょう。');
      });
    }
  };

  /* ======================= Classical conditioning (Rescorla–Wagner) ======================= */
  LABS['conditioning'] = {
    title: 'ベルで犬によだれを垂らさせる',
    goal: 'ベルと食べ物を数回セットにしてから、ベルだけを鳴らします。食べ物なしで鳴らし続けると、消去が見られます。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var alpha = L.slider({ label: '学習率（顕著性）', min: 0.1, max: 0.6, step: 0.05, value: 0.3, fmt: function (v) { return v.toFixed(2); } });
      var bell = k.el('circle', { cx: 80, cy: 80, r: 38 }, null, 'fill:var(--surface);stroke:' + C.amber + ';stroke-width:3');
      k.t(80, 86, 'ベル', { a: 'middle', w: 800 });
      var food = k.el('circle', { cx: 80, cy: 190, r: 38 }, null, 'fill:var(--surface);stroke:' + C.teal + ';stroke-width:3');
      k.t(80, 196, '食', { a: 'middle', w: 800 });
      k.t(200, 40, '唾液分泌', { a: 'middle', dim: 1, s: 14 });
      k.box(175, 54, 50, 200, { rx: 10, fill: 'var(--surface-2)' });
      var drool = k.el('rect', { x: 175, width: 50, rx: 10 }, null, 'fill:' + C.blue);
      var dT = k.t(200, 278, '', { a: 'middle', w: 800, s: 16 });
      var ch = k.chart(290, 40, 470, 220, 30, 1, '試行回数', 'ベル → よだれ（連合）');
      var path = k.el('path', { fill: 'none', 'stroke-width': 3 }, null, 'stroke:' + C.purple);
      var marks = k.g();
      k.t(290, 316, 'モデル：レスコーラ＝ワグナー（1972年）、ΔV = α(λ − V)', { dim: 1, s: 13.5 });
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
      L.button('ベル + 食べ物', function () { trial('pair'); L.update(); }, { primary: true });
      L.button('ベルだけ', function () { trial('bell'); L.update(); });
      L.button('食べ物だけ', function () { last = 'food'; L.update(); });
      L.button('リセット', function () { reset(); L.update(); });
      var oV = L.out('連合強度 V'), oR = L.out('ベルだけへの反応');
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
        L.say(last === 'food' ? '食べ物 → 唾液分泌：<b>無条件</b>反射です。学習は不要です。'
          : last === 'bell' && resp > 0.5 ? '今ではベルだけで犬はよだれを垂らします。これが<b>条件反応</b>です。食べ物なしでベルを鳴らすたびに弱まります（消去）。'
          : last === 'bell' ? 'ベルだけ → ほとんど、または何も起こらない：まだ（または再び）中性刺激です。'
          : last === 'pair' ? '対提示 #' + hist.filter(function (h) { return h.kind === 'pair'; }).length + '：ベルが食べ物を<b>予測</b>し始めます。最初は大きく伸び、だんだん小さくなります。'
          : 'まずベルだけを鳴らします。何も起こりません。次に食べ物と組み合わせます。');
      });
    }
  };

  /* ======================= Asch conformity ======================= */
  LABS['social-influence'] = {
    title: 'アッシュの線分テスト：何人が同調する？',
    goal: '全員が「A」と答えるサクラを加えます（正解はB）。次に、参加者に味方を1人つけます。',
    h: 340,
    build: function (L) {
      var k = kit(L), seed = 3;
      /* approximate rates from Asch’s 1950s variations: 1 actor ~3%, 2 ~13%, 3+ ~32%, with one ally ~5% */
      var rate = function (n, ally) { if (n === 0) return 0.007; if (ally) return 0.055; return n === 1 ? 0.03 : n === 2 ? 0.13 : 0.32; };
      var n = L.slider({ label: '「A」と答えるサクラ', min: 0, max: 12, step: 1, value: 6 });
      var ally = L.check({ label: '味方が1人「B」と答える', value: false });
      L.button('参加者100人で実行', function () { seed++; L.update(); }, { primary: true });
      var oE = L.out('典型的な割合'), oS = L.out('今回の結果');
      /* lines */
      var LEN = { X: 90, A: 60, B: 90, C: 125 };
      k.t(30, 28, 'Xと同じ長さの線はどれ？', { w: 700, s: 16 });
      ['X', 'A', 'B', 'C'].forEach(function (s, i) {
        var x = 60 + i * 70 + (i ? 30 : 0);
        k.el('line', { x1: x, y1: 150, x2: x, y2: 150 - LEN[s], 'stroke-width': 6 }, null, 'stroke:' + (s === 'X' ? 'var(--text)' : C.blue));
        k.t(x, 172, s, { a: 'middle', w: 800 });
      });
      var seats = k.g(), grid = k.g();
      k.t(420, 28, '模擬参加者100人', { w: 700, s: 16 });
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
        k.t(30, 312, N ? N + ' 人のサクラ' + (N > 1 ? '' : '') + ' が「A」と言う' + (a ? '、味方1人が「B」と言う' : '') + ' → その後、参加者が答えます。' : 'プレッシャーなし：参加者は1人で答えます。', { dim: 1, s: 14, p: seats });
        var conf = 0;
        for (i = 0; i < 100; i++) {
          var c = rnd() < r; if (c) conf++;
          k.el('circle', { cx: 432 + (i % 10) * 34, cy: 58 + Math.floor(i / 10) * 26, r: 10 }, grid, 'fill:' + (c ? C.red : C.teal));
        }
        k.t(420, 330, '● 「A」に同調 ● Bと回答', { s: 14, p: grid, dim: 1 });
        oE.set('≈ ' + (r * 100).toFixed(r < 0.05 ? 1 : 0) + '%', r > 0.2 ? 'bad' : r < 0.06 ? 'good' : 'warn');
        oS.set(conf + ' / 100');
        L.say(N === 0 ? '1人のときは、ほとんど誰も間違えません（1%未満）。'
          : a ? '反対意見を持つ<b>味方</b>が1人いると魔法が解け、同調は約5%に下がります。誰かのために、その味方になりましょう。'
          : N >= 3 ? '全員一致のサクラが3人以上いると、明らかに間違った「A」に同調する回答は約<b>3回に1回</b>です。サクラを増やしても、あまり変わりません。'
          : '少人数の集団では人はほとんど流されません。圧力は約3人で急に強まります。（1950年代の米国の学生。文化によって異なります。）');
      });
    }
  };

  /* ======================= Emotions: low road vs high road ======================= */
  LABS['emotions-brain'] = {
    title: '先に感じ、あとで考える：反応のタイミングを測る',
    goal: 'きっかけを選び、反応する前にどれだけ間を置くかを決めます。ゆっくり息をするか、感情に名前をつけてみましょう（タイミングは説明用です）。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var trig = L.select({ label: 'きっかけ', options: [['snake', '道の上の棒'], ['argue', '「あなたはいつも…」']], value: 'argue' });
      var pause = L.slider({ label: '返事の前に間を置く', min: 0, max: 8, step: 0.5, value: 0.5, fmt: function (v) { return v.toFixed(1) + ' s'; } });
      var breath = L.check({ label: 'ゆっくり息、長めに吐く', value: false });
      var name = L.check({ label: '名前をつける：「身構えている」', value: false });
      var oA = L.out('行動した時点の警報'), oR = L.out('あなたの反応');
      var ch = k.chart(60, 60, 700, 210, 10, 1, 'きっかけからの秒数', '警報（扁桃体＋体）');
      k.line(60, ch.sy(0.6), 760, ch.sy(0.6), C.red, 1.5, ch.g, '6 4');
      k.t(756, ch.sy(0.6) - 6, 'ハイジャック領域', { a: 'end', s: 14, f: C.red, w: 700 });
      var hr = k.line(0, 60, 0, 270, C.teal, 2, null, '3 4');
      var hrT = k.t(0, 262, '高い道：「ただの棒」', { s: 14, f: C.teal, w: 700 });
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
        hrT.textContent = trig.value === 'snake' ? '高い道：「ただの棒」' : '高い道：「どういう意味だったのだろう？」';
        var tr = pause.value + 0.3, ar = a(tr), hij = ar > 0.6;
        act.setAttribute('cx', ch.sx(tr)); act.setAttribute('cy', ch.sy(ar));
        actT.setAttribute('x', k.clamp(ch.sx(tr), 90, 720)); actT.setAttribute('y', ch.sy(ar) + 30);
        actT.textContent = hij ? (trig.value === 'snake' ? '飛びのく！' : '言い返す') : 'よく考えた返答';
        actT.style.fill = hij ? C.red : C.green;
        oA.set(k.pct(ar), hij ? 'bad' : 'good');
        oR.set(hij ? (trig.value === 'snake' ? '飛びのく' : '言い返す') : '熟考した', hij ? 'bad' : 'good');
        L.say(hij && trig.value === 'snake' ? '速い低次の経路は、何を見たか分かる前に作動します。本物のヘビなら、その速さが<b>命を救います</b>。'
          : hij ? '警報が鳴っている間に行動してしまい、<b>低い道</b>が理性を追い越しました。もっと長く間を置くか、呼吸するか、感情に名前をつけましょう。'
          : '行動する前に前頭前野のチェックが追いつきました。 ' + (breath.value || name.value ? '呼吸やラベリングで警報が早く収まりました。' : '体が落ち着くにはまだ時間がかかります。'));
      });
    }
  };

  /* ======================= Self-Determination Theory ======================= */
  LABS['motivation-sdt'] = {
    title: '賞品は楽しさを奪う？（過正当化）',
    goal: '自律性、有能感、関係性を設定し、報酬を選んで、報酬の前・最中・後の自由時間の取り組みを比べます。デシとライアンの知見を説明するモデルです。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var au = L.slider({ label: '自律性 —「自分で選んだ」', min: 0, max: 10, step: 1, value: 7 });
      var co = L.slider({ label: '有能感 —「上達している」', min: 0, max: 10, step: 1, value: 7 });
      var re = L.slider({ label: '関係性 —「居場所がある」', min: 0, max: 10, step: 1, value: 6 });
      var task = L.select({ label: 'タスク', options: [['fun', 'おもしろい'], ['dull', '退屈']], value: 'fun' });
      var rew = L.select({ label: '報酬', options: [['none', 'なし'], ['ctrl', '約束された賞品'], ['surp', 'サプライズ／フィードバック']], value: 'ctrl' });
      var oI = L.out('内発的な意欲'), oC = L.out('報酬が終わった後');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var I = (au.value + co.value + re.value) / 30 * (task.value === 'fun' ? 1 : 0.3);
        var during, after;
        if (rew.value === 'ctrl') { during = Math.min(1, 0.45 + 0.6 * I); after = task.value === 'fun' ? I * 0.65 : Math.min(1, I + 0.05); }
        else if (rew.value === 'surp') { during = Math.min(1, I + 0.05); after = Math.min(1, I * 1.05); }
        else { during = I; after = I; }
        var bars = [['前', I, C.blue], ['報酬の最中', during, C.amber], ['報酬が終わった後', after, after < I - 0.02 ? C.red : C.teal]];
        k.t(60, 30, '課題に費やす自由時間の取り組み', { dim: 1, s: 14, p: g });
        k.line(60, 280, 760, 280, 'var(--muted)', 1.5, g);
        bars.forEach(function (b, i) {
          var x = 110 + i * 220, h = 220 * b[1];
          k.box(x, 280 - h, 120, Math.max(1, h), { fill: b[2], stroke: 'transparent', rx: 8 }, g);
          k.t(x + 60, 270 - h, k.pct(b[1]), { a: 'middle', w: 800, s: 18, p: g });
          k.t(x + 60, 304, b[0], { a: 'middle', s: 15, p: g });
        });
        var ch = (after - I) / Math.max(I, 0.01);
        oI.set(k.pct(I)); oC.set((ch >= 0 ? '+' : '') + Math.round(ch * 100) + '%', ch < -0.05 ? 'bad' : ch > 0.02 ? 'good' : '');
        L.say(rew.value === 'ctrl' && task.value === 'fun' ? 'もともと楽しい課題への<b>支配的な</b>賞品：続く間は努力が上がりますが、その後、自由時間の興味は最初より<b>下がります</b>（レッパー、グリーン、ニスベット、1973年）。'
          : rew.value === 'ctrl' ? '<b>退屈な</b>課題では、報酬が役立つことが多いです。押しのけられるほどの内発的な興味がもともと少ないからです。'
          : rew.value === 'surp' ? '予想外の報酬や、情報を伝えるフィードバックはたいてい害にならず、有能感を支えることさえあります。'
          : I < 0.4 ? '自律性、有能感、関係性が低いと、内発的な意欲は育ちません。3つの欲求を高めましょう。'
          : '内発的な意欲は、自律性・有能感・関係性から育ちます。次は約束された賞品を加えてみましょう。');
      });
    }
  };

  /* ======================= Loss aversion: measure your own λ ======================= */
  LABS['loss-aversion'] = {
    title: '自分の損失回避を測る',
    goal: 'どの賭けもコイン投げです。表示された額を得るか、$100を失います。それぞれ受けるか断るかを選ぶと、損失がどれだけ余計に痛いかを推定します。',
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
      k.t(ch.x + ch.w, oy + 20, '利得 $', { a: 'end', dim: 1, s: 13 }); k.t(ch.x + 4, oy + 20, '損失 $', { dim: 1, s: 13 });
      k.t(ox + 6, ch.y + 14, '心地よい', { dim: 1, s: 13 }); k.t(ox + 6, ch.y + ch.h - 4, 'つらい', { dim: 1, s: 13 });
      var vf = k.el('path', { fill: 'none', 'stroke-width': 3 }, null, 'stroke:' + C.purple);
      var mk = k.g();
      L.button('賭けを受ける', function () { if (ans.length < order.length) ans.push(true); L.update(); }, { primary: true });
      L.button('賭けを断る', function () { if (ans.length < order.length) ans.push(false); L.update(); });
      L.button('最初から', function () { reset(); L.update(); });
      var oN = L.out('回答済み'), oL = L.out('あなたのλ（損失 ÷ 利得）');
      function lambda() {
        var acc = [], rej = [];
        ans.forEach(function (a, i) { (a ? acc : rej).push(order[i]); });
        var lo = rej.length ? Math.pow(Math.max.apply(null, rej) / 100, A) : null;
        var hi = acc.length ? Math.pow(Math.min.apply(null, acc) / 100, A) : null;
        if (lo !== null && hi !== null && lo > hi) return { txt: '一貫しない', v: (lo + hi) / 2, mixed: true };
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
          k.t(30, 40, '賭け ' + (ans.length + 1) + ' / ' + order.length, { dim: 1, s: 14, p: card });
          k.box(30, 56, 360, 150, { rx: 16 }, card);
          k.t(210, 100, '公平なコインを投げる', { a: 'middle', dim: 1, s: 15, p: card });
          k.t(120, 150, '獲得 $' + W, { a: 'middle', s: 26, w: 800, f: C.green, p: card });
          k.t(300, 150, '$100を失う', { a: 'middle', s: 26, w: 800, f: C.red, p: card });
          k.t(210, 186, '期待値 +$' + (W / 2 - 50).toFixed(1), { a: 'middle', dim: 1, s: 14, p: card });
          [[W, C.green], [-100, C.red]].forEach(function (p) { k.el('circle', { cx: ox + p[0] * S, cy: k.clamp(oy - v(p[0]) * VS, ch.y, ch.y + ch.h), r: 9 }, mk, 'fill:' + p[1]); });
        } else {
          k.t(30, 60, 'あなたの回答', { w: 700, s: 16, p: card });
          order.map(function (w, i) { return [w, ans[i]]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (p, i) {
            k.t(30 + (i % 2) * 180, 96 + Math.floor(i / 2) * 30, '獲得 $' + p[0] + ': ' + (p[1] ? '受け入れ' : '拒否'), { s: 15, f: p[1] ? C.green : C.red, w: 700, p: card });
          });
          k.t(30, 230, 'どの賭けも期待値はプラスでした。', { dim: 1, s: 14, p: card });
        }
        oN.set(ans.length + ' / ' + order.length);
        oL.set(lam.txt, lam.mixed ? 'warn' : '');
        L.say(!ans.length ? '多くの人は、平均では得なのに、50%で$150を得て50%で$100を失う賭けを断ります。典型的なλは1.5～2.5程度です。'
          : !done ? '価値曲線はここまでの回答から作られています。損失側は利得側より <b>' + lam.v.toFixed(2) + '倍</b>急です。'
          : lam.mixed ? '回答に一貫性がありませんでした（小さな利益を受け入れ、大きな利益を断りました）。よくあることです。フレーミングで選択は変わります。'
          : 'あなたの損失回避 λ ' + lam.txt + '。損失は利得より大きく感じられます。最終的な合計で考えてみましょう：「この賭けを100回受けるか？」');
      });
    }
  };
})();
