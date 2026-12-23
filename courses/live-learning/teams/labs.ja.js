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
    title: 'チームを各段階へ導こう',
    goal: '各ラウンドでリーダーシップのスタイルを選びます。合ったスタイルならチームは前進し、合わなければ停滞します。新メンバーも加えてみましょう。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var STG = ['形成期', '混乱期', '統一期', '機能期', '散会期'];
      var FIT = ['指示', 'コーチング', '支援', '委任', '称賛'];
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
      L.button('新メンバー加入', function () { st.s = 0; st.prog = 0; st.last = { join: true }; st.hist.push({ p: 38, s: 0 }); L.update(); });
      L.button('プロジェクト終了', function () { st.s = 4; st.prog = 0; st.last = { end: true }; st.hist.push({ p: 70, s: 4 }); L.update(); });
      L.button('リセット', function () { reset(); L.update(); });
      var oS = L.out('段階'), oP = L.out('パフォーマンス');
      var ch = k.chart(60, 70, 700, 210, 24, 100, 'ラウンド', '成果');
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
        L.say(!lst ? '形成期：礼儀正しいが、目標に確信がない状態。新しいチームにはどのスタイルが必要でしょう？'
          : lst.join ? '新メンバーが加わりました。<b>変化によってチームは</b>形成期に戻ることがあります。もう一度、目標・役割・ルールを示しましょう。'
          : lst.end ? '散会期：区切りをつけ、祝い、別れます。リーダーは<b>仕事を称え</b>、学びを残します。'
          : lst.ok ? '✓ <b>' + lst.style + '</b> が合う段階：' + STG[st.s === 0 ? 0 : (st.prog === 0 && st.s > 0 ? st.s - 1 : st.s)].toLowerCase() + '。スタイルの流れ：指示 → コーチ → 支援 → 委任（指示する → 任せる）。'
          : '✗ <b>' + lst.style + '</b> は合わない段階： ' + STG[st.s] + ' — 成果が下がります。 ' + STG[st.s] + ' に必要なのは：<b>' + FIT[st.s].toLowerCase() + '</b>.');
      });
    }
  };

  /* ======================= Psychological safety ======================= */
  LABS['psychological-safety'] = {
    title: 'あなたのチームはミスについて声を上げていますか？',
    goal: '誰かがミスを認めたときのリーダーの反応と、実践する習慣を選びます。何週間か回して、隠れた問題を観察しましょう。（説明用のモデルです。）',
    h: 330,
    build: function (L) {
      var k = kit(L), rnd;
      var resp = L.select({ label: '誰かがミスを認めたとき、リーダーは…', options: [['blame', '責める'], ['learn', '感謝し、「何を学べるだろう？」と問う']], value: 'blame' });
      var hab = ['仕事を学びの場として位置づける', '自分も完璧でないと認める', '質問し、意見を求める'].map(function (h) { return L.check({ label: h, value: false }); });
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
      L.button('1週間進める', function () { week(); L.update(); }, { primary: true });
      L.button('+5週', function () { for (var i = 0; i < 5; i++) week(); L.update(); });
      L.button('リセット', function () { reset(); L.update(); });
      var oS = L.out('安全の欲求'), oR = L.out('報告されたミス'), oH = L.out('隠れた問題');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var CX = 170, CY = 160;
        k.el('circle', { cx: CX, cy: CY, r: 34 }, g, 'fill:' + C.purple);
        k.t(CX, CY + 5, 'リード', { a: 'middle', f: '#fff', w: 800, s: 15, p: g });
        for (var i = 0; i < 6; i++) {
          var a = i / 6 * Math.PI * 2 - Math.PI / 2, x = CX + 110 * Math.cos(a), y = CY + 110 * Math.sin(a), s = st.speak[i] || 'ok';
          k.el('circle', { cx: x, cy: y, r: 22 }, g, 'fill:' + (s === 'spoke' ? C.green : s === 'silent' ? C.red : C.blue));
          if (s !== 'ok') k.t(x, y + 42, s === 'spoke' ? '「ミスをしました」' : '（沈黙）', { a: 'middle', s: 13.5, p: g, f: s === 'spoke' ? C.green : C.red, w: 700 });
        }
        var ch = k.chart(400, 40, 360, 150, 20, 1, '週', '心理的安全性');
        g.appendChild(ch.g);
        k.el('path', { d: st.hist.map(function (v, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(v).toFixed(1); }).join(''), fill: 'none', 'stroke-width': 3 }, g, 'stroke:' + C.teal);
        k.t(400, 240, '隠れた問題がたまる', { s: 14, dim: 1, p: g });
        var n = Math.min(40, Math.round(st.hid));
        for (i = 0; i < n; i++) k.box(400 + (i % 20) * 18, 300 - Math.floor(i / 20) * 18 - 14, 14, 14, { rx: 3, fill: C.red, stroke: 'transparent' }, g);
        oS.set(k.pct(st.safe), st.safe > 0.65 ? 'good' : st.safe < 0.3 ? 'bad' : 'warn');
        oR.set(st.rep + ''); oH.set(Math.round(st.hid) + '', st.hid > 10 ? 'bad' : '');
        L.say(!st.wk ? '安全性とは、対人関係のリスクを取ってもチームは安全だという共有された信念のことです（エドモンドソン、1999年）。'
          : resp.value === 'blame' && st.safe < 0.3 ? '「認めたら評価が下がる…」 — 非難は<b>沈黙</b>を教え、隠れた問題が大きくなります。'
          : st.safe > 0.65 ? '皆が早めに声を上げるので、問題は小さいうちに直ります。まずリーダーから：学びの機会と捉え、自分の誤りを認め、問いかけます。'
          : '第 ' + st.wk + '：認めたミスへの反応 — ' + (resp.value === 'blame' ? '責めると低下する' : '感謝すると高まる') + ' （心理的安全性）。');
      });
    }
  };

  /* ======================= RACI matrix editor ======================= */
  LABS['raci'] = {
    title: '製品ローンチのRACI表を直そう',
    goal: 'セルをクリックすると R → A → C → I → 空 の順に切り替わります。ルール：タスクごとにAはちょうど1つ、Rは1つ以上、Cは少なめに。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var ROLES = ['スポンサー', 'Dev', 'デザイン', 'マーケ', '営業', '支援'];
      var TASKS = ['リリース日を決める', '機能を開発する', 'ローンチキャンペーン', '料金ページ'];
      var START = [['C', 'C', 'I', 'R', 'I', 'I'], ['A', 'R', 'R', 'R', 'I', ''], ['C', 'C', 'C', 'A', 'R', 'C'], ['A', 'I', 'R', 'C', 'C', 'I']];
      var M = START.map(function (r) { return r.slice(); });
      var CYC = ['', 'R', 'A', 'C', 'I'];
      var COL = { R: C.blue, A: C.red, C: C.amber, I: C.teal };
      var X0 = 170, Y0 = 50, CW = 60, RH = 52;
      var g = k.g();
      L.button('リセット', function () { M = START.map(function (r) { return r.slice(); }); L.update(); });
      var oE = L.out('問題点'), oA = L.out('Aが1つのタスク');
      function issues(row) {
        var c = { R: 0, A: 0, C: 0, I: 0 }; row.forEach(function (v) { if (v) c[v]++; });
        var out = [];
        if (c.A === 0) out.push(['Aなし → 誰も決めない', 'bad']);
        if (c.A > 1) out.push([c.A + ' 個の A → 誰の責任？', 'bad']);
        if (c.R === 0) out.push(['R なし → 誰もやらない', 'bad']);
        if (c.R > 1) out.push([c.R + ' 個の R → 重複か抜け漏れ', 'warn']);
        if (c.C > 2) out.push([c.C + ' 個の C → 合議制の意思決定', 'warn']);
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
            llKey(r, 'm' + i + '-' + j, t + '、列 ' + (j + 1) + ': ' + (v || '空'), function () { M[i][j] = CYC[(CYC.indexOf(M[i][j]) + 1) % CYC.length]; L.update(); });
            var tx = k.t(X0 + j * CW + CW / 2, y + 32, v, { a: 'middle', s: 18, w: 800, f: '#fff', p: g });
            tx.style.pointerEvents = 'none';
          });
          var is = issues(M[i]);
          total += is.length; if (M[i].filter(function (v) { return v === 'A'; }).length === 1) oneA++;
          k.t(X0 + ROLES.length * CW + 16, y + 31, is.length ? is[0][0] : '✓ 責任者が明確', { s: 14, w: 700, p: g, f: is.length ? (is[0][1] === 'bad' ? C.red : C.amber) : C.green });
        });
        k.t(20, 290, 'R 作業を行う · A 成果に責任 · C 事前に相談（双方向）· I 事後に報告（一方向）', { s: 14, dim: 1, p: g });
        oE.set(total + '', total ? 'bad' : 'good'); oA.set(oneA + ' / ' + TASKS.length, oneA === TASKS.length ? 'good' : 'warn');
        L.say(total ? '各行を直しましょう。<b>A</b>と<b>R</b>をそれぞれ1つにし、余分なCはIにします（Iは負担が小さい）。'
          : '✓ 責任者が明確で、抜け漏れも重複作業もありません。');
      });
    }
  };

  /* ======================= Communication channels ======================= */
  LABS['communication-channels'] = {
    title: '経路が爆発的に増える様子を見よう：n(n−1)/2',
    goal: '人を増やすと線が増えていきます。次に、小さなチームに分けてリード同士でつなぎましょう。',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var n = L.slider({ label: '人', min: 2, max: 30, step: 1, value: 10 });
      var split = L.check({ label: '5人ずつのチームに分け、リード同士でつなぐ', value: false });
      var oC = L.out('経路'), oP = L.out('1人あたり（平均）');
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
        k.t(500, 70, '全員が全員と話す', { s: 15, dim: 1, p: g });
        k.t(500, 104, N + ' 人 → ' + full + ' 本の連絡経路', { s: 22, w: 800, p: g });
        if (split.value) {
          k.t(500, 160, '小さなチーム + リード', { s: 15, dim: 1, p: g });
          k.t(500, 194, ch + ' 本の連絡経路', { s: 22, w: 800, p: g, f: C.green });
          k.t(500, 222, Math.round((1 - ch / full) * 100) + '% 削減', { s: 16, w: 700, p: g, f: C.green });
        }
        k.t(500, 290, '人数5倍（3 → 15）', { s: 14, dim: 1, p: g });
        k.t(500, 312, '= 経路35倍（3 → 105）', { s: 14, dim: 1, p: g });
        oC.set(ch + '', ch > 100 ? 'bad' : ch > 40 ? 'warn' : 'good');
        oP.set((2 * ch / N).toFixed(1));
        L.say(split.value ? '明確なインターフェースを持つ小さなチーム：リードがチームをつなぐ（赤）ので、経路ははるかにゆっくり増えます。'
          : N >= 15 ? '<b>Brooks の法則</b>：遅れているプロジェクトに人を足すと、さらに遅れます。新しい人が 1 人入るごとにコミュニケーション経路が ' + (N - 1) + ' 本増え、立ち上がりの時間も必要です。'
          : '経路はチーム人数の<b>2乗</b>で増えます：n(n−1)/2。');
      });
    }
  };

  /* ======================= Scrum sprint simulator ======================= */
  LABS['scrum'] = {
    title: '2週間のスプリントを回そう',
    goal: 'プロダクトオーナーがバックログを並べ終えました。スプリントを計画し、日々を進め、何がインクリメントに入るかを見ましょう。（説明用のモデルです。）',
    h: 340,
    build: function (L) {
      var k = kit(L), rnd;
      var ITEMS = [['ログイン', 5], ['探索', 3], ['チェックアウト', 8], ['プロフィール', 2], ['レビュー', 5], ['ほしい物リスト', 3], ['通知', 2], ['レポート', 8]];
      var cap = L.slider({ label: '計画したキャパシティ（ポイント）', min: 8, max: 26, step: 1, value: 16 });
      var sm = L.check({ label: 'デイリースクラム + スクラムマスターが障害を除去', value: true });
      var retro = L.check({ label: 'レトロスペクティブの結果を実行する', value: true });
      var st;
      function reset() { rnd = L.rand(9); st = { backlog: ITEMS.map(function (i) { return { n: i[0], p: i[1], left: i[1] }; }), sprint: [], day: 0, no: 0, vel: 14, burn: [], done: [], log: '' }; }
      reset();
      function plan() {
        if (st.sprint.length && st.day < 10) return;
        st.no++; st.day = 0; st.burn = []; st.sprint = []; var sum = 0;
        while (st.backlog.length && sum + st.backlog[0].left <= cap.value) { var it = st.backlog.shift(); sum += it.left; st.sprint.push(it); }
        st.burn.push(sum); st.log = 'スプリントプランニング：ゴール + ' + st.sprint.length + ' 項目（' + sum + ' pt）→ スプリントバックログへ。';
      }
      function day() {
        if (!st.sprint.length) plan();
        if (st.day >= 10) return;
        var blocked = rnd() < 0.3, work = st.vel / 10 * (blocked ? (sm.value ? 0.8 : 0.3) : 1);
        for (var i = 0; i < st.sprint.length && work > 0; i++) { var it = st.sprint[i], d = Math.min(it.left, work); it.left -= d; work -= d; }
        st.day++;
        st.burn.push(st.sprint.reduce(function (s, x) { return s + x.left; }, 0));
        st.log = 'Day ' + st.day + ' デイリースクラム： ' + (blocked ? (sm.value ? 'ブロッカーを報告し、すぐ解消。' : 'ブロック中 — 誰も解消しない。') : '順調。');
        if (st.day === 10) {
          var done = st.sprint.filter(function (x) { return x.left < 0.01; }), undone = st.sprint.filter(function (x) { return x.left >= 0.01; });
          st.done = st.done.concat(done.map(function (x) { return x.n; }));
          st.backlog = undone.concat(st.backlog);
          st.log = 'レビュー： ' + done.length + ' 項目がインクリメントに' + (undone.length ? ', ' + undone.length + ' 項目はバックログへ戻る' : '') + '。レトロ： ' + (retro.value ? '改善 1 つ → 次のスプリントが速くなる。' : '変化なし。');
          if (retro.value) st.vel = Math.min(24, st.vel * 1.12);
        }
      }
      L.button('翌日へ', function () { day(); L.update(); }, { primary: true });
      L.button('スプリントを終える', function () { if (!st.sprint.length || st.day >= 10) { plan(); } while (st.day < 10) day(); L.update(); });
      L.button('リセット', function () { reset(); L.update(); });
      var oS = L.out('スプリント · 日'), oD = L.out('完了した項目'), oV = L.out('ベロシティ');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        k.t(20, 26, 'プロダクトバックログ', { s: 14, dim: 1, p: g });
        st.backlog.slice(0, 7).forEach(function (it, i) {
          k.box(20, 36 + i * 34, 170, 28, { rx: 8 }, g);
          k.t(30, 56 + i * 34, it.n, { s: 14, w: 700, p: g }); k.t(180, 56 + i * 34, it.left.toFixed(0) + ' pt', { a: 'end', s: 14, dim: 1, p: g });
        });
        k.t(220, 26, 'スプリント ' + (st.no || 1) + ' のバックログ', { s: 14, dim: 1, p: g });
        st.sprint.forEach(function (it, i) {
          var f = 1 - it.left / it.p;
          k.box(220, 36 + i * 34, 170, 28, { rx: 8 }, g);
          k.box(220, 36 + i * 34, Math.max(0, 170 * f), 28, { rx: 8, fill: f >= 0.999 ? C.green : C.amber, stroke: 'transparent', op: 0.55 }, g);
          k.t(230, 56 + i * 34, it.n, { s: 14, w: 700, p: g }); k.t(380, 56 + i * 34, f >= 0.999 ? '完了' : Math.round(f * 100) + '%', { a: 'end', s: 14, p: g });
        });
        var ch = k.chart(450, 40, 320, 200, 10, 26, '日', '残りポイント（バーンダウン）');
        g.appendChild(ch.g);
        if (st.burn.length) {
          k.line(ch.sx(0), ch.sy(st.burn[0]), ch.sx(10), ch.sy(0), 'var(--line-strong)', 1.5, g, '5 4');
          k.el('path', { d: st.burn.map(function (v, i) { return (i ? 'L' : 'M') + ch.sx(i).toFixed(1) + ' ' + ch.sy(v).toFixed(1); }).join(''), fill: 'none', 'stroke-width': 3 }, g, 'stroke:' + C.red);
        }
        var t = k.t(20, 300, '', { s: 15, w: 700, p: g }); k.wrap(t, st.log || '「翌日へ」を押してください。最初にスプリントプランニングを行います。', 90, 20);
        oS.set((st.no || 1) + ' · ' + st.day + '/10'); oD.set(st.done.length + ''); oV.set(st.vel.toFixed(1) + ' pt');
        L.say('ロール：<b>PO</b>は価値を最大化し（バックログを並べる）、<b>スクラムマスター</b>はコーチングと障害の除去を行い、<b>開発者</b>はインクリメントを作ります。スプリントは1か月以内で、次のスプリントはすぐに始まります。');
      });
    }
  };

  /* ======================= Team decisions ======================= */
  LABS['decision-making'] = {
    title: '誰が決める？ 決定に合う方法を選ぼう',
    goal: '決定の緊急度と、必要な納得感を設定します。グラフは5つの方法を、スピードと納得感の観点で順位づけします。',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var DELEG = '委任型';
      var M = [['独裁型', 5, 1, 'リーダーが単独で決める'], ['相談型', 4, 3, '意見を聞き、リーダーが決める'], ['合意型', 1, 5, '全員の同意が必要'], ['同意型', 3, 4, '強い反対がなければ進める'], [DELEG, 4, 3, '最も近い人・チームが決める']];
      var urg = L.slider({ label: '危機意識', min: 1, max: 5, step: 1, value: 2, fmt: function (v) { return ['', 'none', '低', '中', '高', '危機'][v]; } });
      var buy = L.slider({ label: '必要な納得感', min: 1, max: 5, step: 1, value: 4, fmt: function (v) { return ['', 'none', '低', '中', '高', '全員'][v]; } });
      var near = L.check({ label: '専門性が1つのチームにある', value: false });
      var oB = L.out('最適'), oT = L.out('トレードオフ');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var rows = M.map(function (m) {
          var b = m[2] + (m[0] === DELEG && near.value ? 1.5 : 0), s = m[1];
          return { n: m[0], d: m[3], s: s, b: b, fit: urg.value * s + buy.value * b };
        }).sort(function (a, b) { return b.fit - a.fit; });
        var max = rows[0].fit;
        k.t(20, 26, '適合度 = 緊急度 × スピード + 必要な納得感 × 納得感', { s: 14, dim: 1, p: g });
        rows.forEach(function (r, i) {
          var y = 44 + i * 54;
          k.t(20, y + 22, r.n, { s: 16, w: 800, p: g }); k.t(20, y + 42, r.d, { s: 13.5, dim: 1, p: g });
          k.box(250, y + 6, 430 * r.fit / max, 30, { rx: 8, fill: i === 0 ? C.green : C.blue, stroke: 'transparent', op: i === 0 ? 1 : 0.55 }, g);
          k.t(260, y + 27, '速さ ' + r.s + ' · 納得度 ' + r.b, { s: 14, w: 700, f: '#fff', p: g });
        });
        oB.set(rows[0].n, 'good'); oT.set(urg.value >= buy.value ? '速さ' : 'buy-in');
        L.say('<b>' + rows[0].n + '</b> がここでは最適です。どれを選んでも、役割を最初に決め（DACI：Approver は 1 人）、<b>反対しても決まったらコミット</b>し、記録に残しましょう。');
      });
    }
  };

  /* ======================= Remote overlap ======================= */
  LABS['remote-teams'] = {
    title: 'タイムゾーンをまたぐ重なる時間を探そう',
    goal: '各メンバーの就業時間（現地時間の8時間ぶん）をUTC時計に沿ってドラッグします。全員に共通する時間帯が、ライブ会議を入れられる枠です。',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var TOKYO = '東京';
      var P = [['ロンドン', 0, 9], ['ニューヨーク', -5, 9], ['サンパウロ', -3, 9], ['ベンガルール', 5.5, 9], [TOKYO, 9, 9]];
      var X0 = 150, W = 620, HR = W / 24, Y0 = 50, RH = 42;
      var oO = L.out('共有時間帯'), oN = L.out('初期状態');
      var show = P.map(function (p) { return L.check({ label: '含める ' + p[0], value: p[0] !== TOKYO }); });
      L.button('時間をリセット', function () { P.forEach(function (p) { p[2] = 9; }); L.update(); });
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
      var who = L.select({ label: 'メンバー', options: P.map(function (p, i) { return [i, p[0]]; }), value: 0 });
      var hm = function (v) { return Math.floor(v) + ':' + (v % 1 ? '30' : '00'); };
      var stS = L.slider({ label: '現地の開始時刻', min: 5, max: 14, step: 0.5, value: P[0][2], fmt: hm });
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
          bb.lt.textContent = hh(p[2]) + '–' + hh(p[2] + 8) + ' 現地時間';
          if (on) { used++; for (var q = 0; q < 32; q++) cover[Math.round(s * 4 + q) % 96]++; }
        });
        var best = 0, bs = -1, run = 0, rs = 0;
        for (var r = 0; r < 192; r++) { var q = r % 96; if (cover[q] === used && used) { if (!run) rs = r; run++; if (run > best && run <= 96) { best = run; bs = rs; } } else run = 0; }
        if (best) { ov.setAttribute('x', X0 + (bs % 96) * HR / 4); ov.setAttribute('width', Math.min(96 - (bs % 96), best) * HR / 4); ov.style.display = ''; } else ov.style.display = 'none';
        var hrs = best / 4;
        oO.set(hrs ? hrs + ' h' : 'none', hrs >= 2 ? 'good' : hrs ? 'warn' : 'bad');
        oN.set(hrs >= 2 ? '同期で OK' : '非同期優先', hrs >= 2 ? 'good' : 'warn');
        L.say(!hrs ? '共通の時間がありません。<b>非同期を基本</b>にし（ドキュメント、スレッド、録画動画）、会議の時間は公平に持ち回りにします。'
          : hrs < 2 ? 'ユニットが ' + hrs + ' 時間しか重なりません。議論、1on1、つながりのために<b>その時間を守りましょう</b>。状況報告は会議ではなく文章で行います。'
          : hrs + ' 時間の共通時間帯があります。それを守りつつ、決定事項は担当者と日付を添えて文章で記録しましょう。');
      });
    }
  };

  /* ======================= Five dysfunctions ======================= */
  LABS['five-dysfunctions'] = {
    title: 'チームを土台から築こう',
    goal: '各段は下の段の上に成り立ち、土台以上に健全にはなれません。信頼が低いまま責任を高めるとどうなるか見てみましょう。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var LV = [['信頼', '「間違えました。助けてもらえますか？」'], ['健全な衝突', '人ではなくアイデアを議論する'], ['コミットメント', '明確さ、反対でもコミット'], ['説明責任', '仲間同士で責任を持ち合う'], ['結果', '共有のスコアボードは 1 つ']];
      var sl = LV.map(function (l, i) { return L.slider({ label: l[0], min: 0, max: 100, step: 5, value: [30, 70, 80, 90, 90][i], fmt: function (v) { return v + '%'; } }); });
      var oR = L.out('実効的な成果'), oW = L.out('最も弱い土台');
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
        k.t(600, 130, '破線 = 努力', { s: 14, dim: 1, p: g });
        k.t(600, 150, '弱い段に制限される', { s: 14, dim: 1, p: g });
        k.t(600, 170, '下の層', { s: 14, dim: 1, p: g });
        oR.set(eff[4] + '%', eff[4] >= 70 ? 'good' : eff[4] >= 40 ? 'warn' : 'bad');
        oW.set(LV[root][0], root === 0 && eff[4] < 70 ? 'bad' : '');
        L.say(eff[4] < sl[4].value ? '成果は <b>' + eff[4] + '%</b> に制限されています。原因： ' + LV[root][0].toLowerCase() + '。まず土台を直しましょう。リーダーが弱さを見せて先に動きます。'
          : 'どの段も確かな土台の上に立ち、結果はチームが目指す水準まで高められます。');
      });
    }
  };

  /* ======================= Scaling teams ======================= */
  LABS['scaling-teams'] = {
    title: 'スタートアップから300人まで成長する',
    goal: '人数を増やし、チームの人数を選びます。全員が全員と話す場合と、小さく長く続くチームを約150人未満のユニットにまとめた場合を比べましょう。',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var n = L.slider({ label: '人数', min: 5, max: 300, step: 5, value: 60 });
      var ts = L.slider({ label: 'チームの人数（ピザ2枚）', min: 5, max: 9, step: 1, value: 7 });
      var oL = L.out('構造がない場合の経路数'), oT = L.out('チーム'), oU = L.out('ユニット（約150人未満）');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var N = n.value, T = Math.ceil(N / ts.value), U = Math.ceil(N / 150), lines = N * (N - 1) / 2;
        var perUnit = Math.ceil(T / U), uw = 500 / U;
        for (var u = 0; u < U; u++) {
          var ux = 20 + u * uw;
          k.box(ux + 4, 20, uw - 8, 300, { rx: 14, fill: 'transparent', stroke: C.purple, sw: 2 }, g);
          k.t(ux + uw / 2, 42, 'ユニット ' + (u + 1), { a: 'middle', s: 14, w: 700, f: C.purple, p: g });
          var tIn = Math.min(perUnit, T - u * perUnit), cols = Math.max(1, Math.floor((uw - 20) / 46));
          for (var t = 0; t < tIn; t++) {
            var tx = ux + 14 + (t % cols) * 46, ty = 56 + Math.floor(t / cols) * 46;
            if (ty > 290) break;
            var size = Math.min(ts.value, N - (u * perUnit + t) * ts.value);
            k.box(tx, ty, 40, 40, { rx: 10, fill: [C.blue, C.teal, C.amber, C.red][t % 4], stroke: 'transparent', op: 0.85 }, g);
            k.t(tx + 20, ty + 26, size, { a: 'middle', s: 15, w: 800, f: '#fff', p: g });
          }
        }
        k.t(540, 50, '全員対全員', { s: 14, dim: 1, p: g });
        k.t(540, 80, lines.toLocaleString('en-US') + ' 本の連絡線', { s: 22, w: 800, f: C.red, p: g });
        k.t(540, 130, '1チーム内', { s: 14, dim: 1, p: g });
        k.t(540, 160, (ts.value * (ts.value - 1) / 2) + ' 本ずつ', { s: 22, w: 800, f: C.green, p: g });
        var t1 = k.t(540, 210, '', { s: 14, p: g });
        k.wrap(t1, '各チームは「チーム API」を公開します。やり取りの方法を少なく、明確にするものです。ストリームアラインドチームはフローを担い、プラットフォーム、イネイブリング、コンプリケイテッド・サブシステムの各チームがそれを支えます。', 30, 19);
        oL.set(lines.toLocaleString('en-US'), lines > 1000 ? 'bad' : ''); oT.set(T + ''); oU.set(U + '', U > 1 ? 'warn' : '');
        L.say(N > 150 ? 'ダンバー数の約150（おおよそ）を超えたら、お互いを知っていられるよう、チームを<b>約150人未満のユニット</b>にまとめます。'
          : '6 → 15本、12 → 66、30 → 435。小さく安定したチーム（約5〜9人）なら扱える範囲に収まります。仕事をチームに持っていきましょう。');
      });
    }
  };
})();
