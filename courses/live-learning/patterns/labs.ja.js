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
    title: '3 つのクライアントが Config を要求 — オブジェクトはいくつ存在する？',
    goal: '各クライアントから getInstance() を呼び、設定を変更します。そのあと、public コンストラクタや 2 つのスレッドの競合でパターンを壊してみましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var mode = L.select({ label: 'Config の実装', options: [['single', 'Singleton'], ['new', 'new Config()'], ['racy', '遅延初期化・ロックなし']], value: 'single' });
      var inst = [], refs = [null, null, null], uid = 0, msg = '各クライアントが <code>Config.getInstance()</code> を呼びます。';
      var lastMode = mode.value;
      function get(i, racing) {
        if (mode.value === 'new') { inst.push({ id: ++uid, theme: 'light' }); refs[i] = inst[inst.length - 1]; return; }
        if (!inst.length || (racing && mode.value === 'racy')) { inst.push({ id: ++uid, theme: 'light' }); }
        refs[i] = inst[0];
      }
      ['A', 'B', 'C'].forEach(function (n, i) {
        L.button('クライアント ' + n + ' が Config を取得', function () { get(i); msg = 'クライアント ' + n + ' が持つのは Config #' + refs[i].id + '.'; L.update(); });
      });
      L.button('A が theme = dark に設定', function () { if (!refs[0]) get(0); refs[0].theme = 'dark'; msg = 'Client A が変更したのは<b>自分の</b> Config #' + refs[0].id + '.'; L.update(); }, { primary: true });
      L.button('2 スレッド同時', function () {
        inst = []; refs = [null, null, null];
        if (mode.value === 'racy') { inst.push({ id: ++uid, theme: 'light' }); inst.push({ id: ++uid, theme: 'light' }); refs[0] = inst[0]; refs[1] = inst[1]; msg = '両方のスレッドが、どちらかが代入する前に <code>instance == null</code> を見ました — "シングルトン"が<b>2つ</b>！'; }
        else { get(0); get(1); msg = mode.value === 'new' ? 'public コンストラクタだと、スレッドごとに自分のものを作ります。' : 'synchronized / eager のシングルトンなら、それでも必ず1つです。'; }
        L.update();
      });
      var oN = L.out('Config オブジェクト数'), oS = L.out('クライアントの認識は一致？');
      L.on(function () {
        if (mode.value !== lastMode) { lastMode = mode.value; inst = []; refs = [null, null, null]; msg = '実装を切り替えました。最初からやり直します。'; }
        g.innerHTML = '';
        inst.forEach(function (o, k) {
          var x = 470, y = 30 + k * 64;
          if (k > 3) return;
          K.R(x, y, 300, 52, { f: purple, fo: 0.13, s: purple, sw: 2 });
          K.T(x + 14, y + 22, 'Config #' + o.id, { fs: 15, w: 800, mono: 1 });
          K.T(x + 14, y + 42, 'theme = ' + o.theme, { fs: 14, mono: 1, c: o.theme === 'dark' ? blue : MUTED });
        });
        if (inst.length > 4) K.T(620, 300, '+' + (inst.length - 4) + ' 個のオブジェクト', { a: 'middle', fs: 14, c: red });
        ['A', 'B', 'C'].forEach(function (n, i) {
          var y = 40 + i * 90, r = refs[i];
          K.R(40, y, 150, 56, { f: 'var(--surface)', s: 'var(--line-strong)' });
          K.T(115, y + 25, 'クライアント ' + n, { a: 'middle', fs: 15, w: 800 });
          K.T(115, y + 45, r ? 'テーマ: ' + r.theme : '参照なし', { a: 'middle', fs: 14, c: r && r.theme === 'dark' ? blue : MUTED });
          if (r) { var k = inst.indexOf(r); if (k < 4) K.Ln(190, y + 28, 470, 56 + k * 64, { s: purple, sw: 2 }); }
        });
        var held = refs.filter(Boolean), agree = held.every(function (r) { return r === held[0]; });
        oN.set(inst.length, inst.length > 1 ? 'bad' : 'good'); oS.set(held.length < 2 ? '–' : agree ? 'はい' : 'いいえ', agree ? 'good' : 'bad');
        L.say(msg + (inst.length > 1 ? ' クライアント同士で設定が食い違っています — まさにシングルトンが防ぐバグです。' : held.length > 1 ? ' 全員が<b>1つの</b>オブジェクトを共有するので、1人の変更が全員に見えます。' : ''));
      });
    }
  };

  /* ======================= Observer ======================= */
  LABS['observer'] = {
    title: '温度を変えて、購読者が通知される様子を見よう',
    goal: '各表示機器を購読または購読解除してから、温度を動かします。通知されるのは購読者だけです。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(), fx = K.G(); K.p = g;
      var temp = L.slider({ label: '観測所の温度', min: -10, max: 45, value: 22, fmt: function (v) { return v + ' °C'; } });
      var SUB = [['スマホアプリ', blue], ['壁面ディスプレイ', green], ['ロガー', purple], ['高温アラーム', red]];
      var subs = SUB.map(function (s, i) { return L.check({ label: '購読: ' + s[0], value: i < 3 }); });
      var oN = L.out('送信した通知'), oS = L.out('購読者');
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
        K.T(125, 150, '観測所', { a: 'middle', fs: 15, w: 800 });
        K.T(125, 184, temp.value + ' °C', { a: 'middle', fs: 22, w: 800, mono: 1 });
        SUB.forEach(function (s, i) {
          var y = 30 + i * 72, on = subs[i].value;
          K.Ln(210, 165, 520, y + 28, { s: on ? s[1] : 'var(--line)', sw: on ? 2 : 1.5, d: on ? '' : '5 5' });
          K.R(520, y, 250, 56, { f: on ? s[1] : 'var(--surface)', fo: on ? 0.12 : 1, s: on ? s[1] : 'var(--line-strong)', sw: on ? 2 : 1 });
          K.T(536, y + 24, s[0], { fs: 15, w: 800, c: on ? 'var(--text)' : MUTED });
          var v = seen[i], txt = v === null ? '更新なし' : i === 3 ? (v >= 38 ? '🔔 警報 ' + v + ' °C' : '静か (' + v + ' °C)') : i === 2 ? '記録 ' + v + ' °C' : '表示 ' + v + ' °C';
          K.T(536, y + 44, on ? txt : '購読解除済み — 通知なし', { fs: 14, c: v !== null && v !== temp.value && on ? amber : MUTED });
        });
        oN.set(sent); oS.set(subs.filter(function (s) { return s.value; }).length);
        var stale = SUB.filter(function (s, i) { return !subs[i].value && seen[i] !== null && seen[i] !== temp.value; }).length;
        L.say(stale ? '購読をやめたディスプレイは<b>古い</b>値のままです — ステーションはもう送ってこないからです。'
          : '観測所は、購読者がそれぞれ何をするのかを知りません。リストにいる全員に <code>update(t)</code> を呼ぶだけです。');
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
    title: '実行時にルーティングのストラテジを入れ替えよう',
    goal: '旅行を計画し、別のストラテジを差し込みます。Navigator のコードは変わらず、アルゴリズムだけが変わります。',
    h: 300,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var km = L.slider({ label: '移動距離', min: 0.5, max: 30, step: 0.5, value: 6, fmt: function (v) { return v + ' km'; } });
      var traffic = L.slider({ label: '道路の混雑', min: 0, max: 100, value: 50, fmt: function (v) { return v + '%'; } });
      var st = L.select({ label: 'navigator.setStrategy(…)', options: [['car', 'new Car()'], ['bike', 'new Bike()'], ['walk', 'new Walk()']], value: 'car' });
      var oT = L.out('時間'), oC = L.out('コスト'), oE = L.out('CO₂'), oB = L.out('現在の最速');
      var S = {
        car: { n: '車', col: blue, t: function (d, tr) { return d / (45 * (1 - tr / 100 * 0.75)) * 60 + 6; }, c: function (d) { return d * 9; }, e: function (d) { return d * 170; } },
        bike: { n: '自転車', col: green, t: function (d) { return d / 16 * 60 + 2; }, c: function () { return 0; }, e: function () { return 0; } },
        walk: { n: '徒歩', col: amber, t: function (d) { return d / 5 * 60; }, c: function () { return 0; }, e: function () { return 0; } }
      };
      L.on(function () {
        g.innerHTML = '';
        var d = km.value, tr = traffic.value, times = {};
        Object.keys(S).forEach(function (k) { times[k] = S[k].t(d, tr); });
        var mx = Math.max.apply(null, Object.keys(times).map(function (k) { return times[k]; }));
        K.R(24, 24, 220, 110, { f: purple, fo: 0.1, s: purple, sw: 2 });
        K.T(40, 52, 'Navigator', { fs: 16, w: 800, mono: 1, c: purple });
        K.T(40, 80, 'route = strategy', { fs: 14, mono: 1 }); K.T(40, 102, '   .build(trip);', { fs: 14, mono: 1 });
        K.T(40, 124, '（変更なし）', { fs: 14, c: MUTED });
        Object.keys(S).forEach(function (k, i) {
          var s = S[k], y = 40 + i * 80, on = st.value === k, w = times[k] / mx * 280;
          K.Ln(244, 80, 300, y + 26, { s: on ? s.col : 'var(--line)', sw: on ? 3 : 1.5, d: on ? '' : '5 5' });
          K.R(300, y, 100, 52, { f: s.col, fo: on ? 0.25 : 0.07, s: s.col, sw: on ? 3 : 1 });
          K.T(350, y + 32, s.n, { a: 'middle', fs: 15, w: 800 });
          K.R(410, y + 14, w, 24, { f: s.col, fo: on ? 0.85 : 0.3, s: 'none', rx: 5 });
          K.T(416 + w, y + 32, Math.round(times[k]) + ' 分', { fs: 14, w: 700 });
        });
        var best = Object.keys(times).sort(function (a, b) { return times[a] - times[b]; })[0], s = S[st.value];
        oT.set(Math.round(times[st.value]) + ' 分'); oC.set('₹' + Math.round(s.c(d))); oE.set(Math.round(s.e(d)) + ' g');
        oB.set(S[best].n, best === st.value ? 'good' : 'warn');
        L.say(best === st.value ? '<b>' + s.n + '</b> が最速です：距離 ' + d + ' km、' + tr + '% の交通量。旅程を変えると、別の戦略が勝つかもしれません。'
          : '距離 ' + d + ' km、' + tr + '% の交通量なら、<b>' + S[best].n + '</b> のほうが速いでしょう — 戦略オブジェクトを差し替えるだけで、Navigator は1行も変わりません。');
      });
    }
  };

  /* ======================= Decorator ======================= */
  LABS['decorator'] = {
    title: 'コーヒーを Decorator で包み、cost() が層を通る様子を追おう',
    goal: 'ラッパーを追加・削除します。各 Decorator は、包んだオブジェクトのコストに上乗せします。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var D = [['Milk', 15, blue], ['Sugar', 5, amber], ['Whip', 20, purple], ['ExtraShot', 30, red]];
      var on = D.map(function (d, i) { return L.check({ label: 'new ' + d[0] + '(…)  +₹' + d[1], value: i < 2 }); });
      var oC = L.out('cost()'), oL = L.out('多層防御'), oS = L.out('代わりに必要なサブクラス数');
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
        K.T(x, Math.min(300, y + 10), '合計 ₹' + total, { fs: 17, w: 800, c: green });
        oC.set('₹' + total); oL.set(n); oS.set(Math.pow(2, D.length), 'bad');
        L.say(n ? '各ラッパーも <code>Coffee</code> を実装しているので、呼び出し側には何層あるか分かりません。 ' + n + ' 層、1回の呼び出しで ₹' + total + '.'
          : 'プレーンなコーヒーです。ラップしましょう — 組み合わせごとに新しいサブクラスは要りません (作るとしたら ' + Math.pow(2, D.length) + ').');
      });
    }
  };

  /* ======================= Command with undo ======================= */
  LABS['command'] = {
    title: 'コマンドオブジェクトで入力し、元に戻して、やり直そう',
    goal: '各ボタンは Command を作って実行し、undo スタックに積みます。元に戻すと 1 つ取り出して undo() を呼びます。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var text = '', undo = [], redo = [], msg = 'コマンドボタンを押して、ドキュメントを編集しましょう。';
      function exec(cmd) { cmd.run(); undo.push(cmd); redo = []; msg = '<code>' + cmd.name + '</code> が実行され、undo スタックに積まれました。redo スタックはクリアされました。'; L.update(); }
      function append(s) { return { name: 'Append("' + s + '")', run: function () { text += s; }, undo: function () { text = text.slice(0, -s.length); } }; }
      L.button('"Hello" を追加', function () { exec(append('Hello')); });
      L.button('" world" を追加', function () { exec(append(' world')); });
      L.button('"!" を追加', function () { exec(append('!')); });
      L.button('すべて大文字に', function () { var before; exec({ name: 'UpperCase()', run: function () { before = text; text = text.toUpperCase(); }, undo: function () { text = before; } }); });
      L.button('↶ 元に戻す', function () { var c = undo.pop(); if (c) { c.undo(); redo.push(c); msg = 'Undo で <code>' + c.name + '</code> を取り出し、その <b>undo()</b> を呼びました。'; } else msg = '元に戻す操作はありません。'; L.update(); }, { primary: true });
      L.button('↷ やり直す', function () { var c = redo.pop(); if (c) { c.run(); undo.push(c); msg = 'Redo で <code>' + c.name + '</code> を再実行しました。'; } else msg = 'やり直す操作はありません。'; L.update(); });
      var oU = L.out('undo スタック'), oR = L.out('redo スタック');
      L.on(function () {
        g.innerHTML = '';
        K.R(24, 24, 752, 62, { f: 'var(--surface)', s: 'var(--line-strong)' });
        K.T(40, 63, (text || '（空のドキュメント）').slice(0, 60) + (text ? '▍' : ''), { fs: 20, w: 700, mono: 1, c: text ? 'var(--text)' : MUTED });
        [[undo, 'undo スタック', 40, blue], [redo, 'redo スタック', 420, amber]].forEach(function (s) {
          K.T(s[2], 118, s[1], { fs: 15, w: 800, c: s[3] });
          K.Ln(s[2], 300, s[2] + 330, 300, { s: s[3], sw: 3 });
          s[0].slice(-5).forEach(function (c, i) {
            var y = 262 - i * 36;
            K.R(s[2], y, 330, 30, { f: s[3], fo: i === Math.min(4, s[0].length - 1) ? 0.3 : 0.12, s: s[3], rx: 6 });
            K.T(s[2] + 12, y + 20, c.name, { fs: 14, mono: 1, w: 700 });
          });
          if (s[0].length > 5) K.T(s[2] + 330, 118, '+' + (s[0].length - 5) + ' 件が下に', { a: 'end', fs: 14, c: MUTED });
          if (!s[0].length) K.T(s[2] + 165, 270, '空', { a: 'middle', fs: 14, c: MUTED });
        });
        oU.set(undo.length); oR.set(redo.length);
        L.say(msg);
      });
    }
  };

  /* ======================= Proxy (lazy loading) ======================= */
  LABS['proxy'] = {
    title: '40 枚の HD 画像のギャラリー：すべて読み込む？ それともプロキシ経由で読み込む？',
    goal: 'ギャラリーをスクロールします。プロキシをオンにすると、軽い代役が、最初に表示されるときにだけ本物の画像を読み込みます。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var useProxy = L.check({ label: 'ImageProxy を使う（遅延＋キャッシュ）', value: true });
      var scroll = L.slider({ label: 'スクロール位置', min: 0, max: 32, value: 0, fmt: function (v) { return '行 ' + (Math.floor(v / 8) + 1); } });
      var oM = L.out('メモリ使用量'), oS = L.out('起動時間'), oL = L.out('読み込んだ本物の画像'), oH = L.out('キャッシュヒット');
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
        K.T(24, 300, '赤い枠＝画面に表示中 · 青緑＝メモリ上の本物の HD 画像 · "stub"＝軽いプロキシのみ', { fs: 14, c: MUTED });
        var n = Object.keys(loaded).length;
        var mem = n * MB, start = useProxy.value ? 8 * MS : 40 * MS;
        K.T(590, 50, 'メモリ', { fs: 15, w: 800 });
        K.R(590, 64, 180, 22, { f: 'var(--surface-2)', s: 'none', rx: 11 }); K.R(590, 64, 180 * n / 40, 22, { f: n > 20 ? red : teal, s: 'none', rx: 11 });
        K.T(590, 112, mem.toFixed(0) + ' MB', { fs: 20, w: 800, mono: 1 });
        K.T(590, 160, '立ち上げ', { fs: 15, w: 800 });
        K.T(590, 192, (start / 1000).toFixed(2) + ' s', { fs: 20, w: 800, mono: 1, c: start > 1000 ? red : green });
        oM.set(mem.toFixed(0) + ' MB', n > 20 ? 'bad' : 'good'); oS.set((start / 1000).toFixed(2) + ' s'); oL.set(n + ' / 40'); oH.set(useProxy.value ? hits : '–');
        L.say(useProxy.value ? 'プロキシは同じ <code>Image</code> インターフェースを持つので、ギャラリーのコードは変わりません。でも、読み込まれた実画像は <b>' + n + '</b> 枚だけで、それぞれ1回です。'
          : 'プロキシがないと、40枚すべてを最初に読み込みます： ' + (40 * MB) + ' MB と ' + (40 * MS / 1000).toFixed(1) + ' 秒かかってから、やっと表示されます。');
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
    title: 'ファクトリに図形を頼もう — そのあと新しい種類を追加する',
    goal: '名前で図形を要求します。そのあと Triangle を登録して、ファクトリ 1 か所の編集と、すべての呼び出し箇所の編集を比べましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var type = L.select({ label: 'create(type)', options: [['circle', '"circle"'], ['square', '"square"'], ['triangle', '"triangle"'], ['hexagon', '"hexagon"']], value: 'circle' });
      var reg = L.check({ label: 'Triangle をファクトリに登録', value: false });
      var mode = L.select({ label: 'クライアントコードの書き方', options: [['fac', 'ShapeFactory.create()'], ['new', 'どこでも new X()']], value: 'fac' });
      var sites = L.slider({ label: 'アプリ内で図形を作る箇所', min: 1, max: 30, step: 1, value: 8 });
      var built = [], errs = 0, last = null;
      function create() {
        var t = type.value, fac = mode.value === 'fac', known = t === 'circle' || t === 'square' || (t === 'triangle' && (reg.value || !fac));
        if (known) { built.push(t); built = built.slice(-12); last = { t: t, ok: 1, fac: fac }; } else { errs++; last = { t: t, ok: 0, fac: fac }; }
      }
      L.button('create(type)', function () { create(); L.update(); }, { primary: true });
      L.button('明確', function () { built = []; errs = 0; last = null; L.update(); });
      create(); type.set('square'); create();
      var oB = L.out('作成した図形'), oE = L.out('誤り'), oA = L.out('Triangle 追加に必要な編集'), oK = L.out('クライアントが知っているクラス');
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
        K.T(40, 46, 'クライアント', { fs: 15, w: 800, c: P.blue });
        K.T(40, 76, fac ? 'Shape s =' : 'Shape s = new', { fs: 14, mono: 1 });
        K.T(40, 100, fac ? 'create("' + type.value + '")' : (type.value.charAt(0).toUpperCase() + type.value.slice(1)) + '();', { fs: 14, mono: 1, w: 700 });
        K.T(40, 126, '× ' + n + ' か所の呼び出し', { fs: 14, c: 'var(--muted)' });
        arrowE(L, K, 226, 80, 272, 80, 'var(--muted)');
        K.R(274, 20, 240, 190, { f: P.purple, fo: fac ? 0.1 : 0.03, s: fac ? P.purple : 'var(--line)', sw: 2 });
        K.T(290, 46, 'ShapeFactory', { fs: 15, w: 800, mono: 1, c: fac ? P.purple : 'var(--muted)' });
        var cases = [['circle', 'new Circle()'], ['square', 'new Square()']].concat(reg.value ? [['triangle', 'new Triangle()']] : []).concat([['default', 'throw IAE']]);
        cases.forEach(function (c, i) {
          var hit = fac && last && last.fac && (c[0] === last.t || (c[0] === 'default' && !last.ok)), y = 76 + i * 30;
          if (hit) K.R(282, y - 19, 224, 26, { f: last.ok ? P.green : P.red, fo: 0.18, s: 'none', rx: 6 });
          K.T(290, y, (c[0] === 'default' ? 'default' : '"' + c[0] + '"') + ' → ' + c[1], { fs: 14, mono: 1, c: c[0] === 'triangle' ? P.amber : 'var(--text)' });
        });
        if (!fac) K.T(394, 236, 'ファクトリを迂回：クライアントが直接 new', { a: 'middle', fs: 14, c: P.red });
        K.T(540, 40, '作成したオブジェクト', { fs: 15, w: 800 });
        built.forEach(function (t, i) { shape(t, 566 + (i % 4) * 56, 82 + Math.floor(i / 4) * 62, 20); });
        if (!built.length) K.T(540, 80, '（なし）', { fs: 14, c: 'var(--muted)' });
        if (last && !last.ok) K.T(24, 290, last.fac ? '✗ IllegalArgumentException: unknown shape "' + last.t + '"' : '✗ javac: cannot find symbol: class ' + last.t.charAt(0).toUpperCase() + last.t.slice(1), { fs: 15, w: 700, c: P.red });
        else if (last) K.T(24, 290, '✓ create("' + last.t + '") が返したのは ' + last.t.charAt(0).toUpperCase() + last.t.slice(1) + ' — クライアントには Shape しか見えない', { fs: 15, w: 700, c: P.green });
        var edits = fac ? 1 : n;
        oB.set(built.length, built.length ? 'good' : ''); oE.set(errs, errs ? 'bad' : '');
        oA.set(fac ? '1 ファイル' : edits + ' か所', fac ? 'good' : 'bad');
        oK.set(fac ? '1: Shape' : (reg.value ? 3 : 2) + ' 個の具象クラス', fac ? 'good' : 'warn');
        L.say(last && !last.ok && !last.fac ? 'Hexagon クラスは存在しないため、それを名指しするすべての呼び出し箇所がコンパイルに失敗します。ファクトリなら、未知の名前は<b> 1 か所</b>で拒否されます。' : last && !last.ok ? (last.t === 'triangle' ? 'ファクトリには "triangle" の case がまだありません。<b>Triangle registered</b> にチェックを入れましょう — 1か所を1回直すだけです。' : '未知の名前は、作りかけのオブジェクトを作る代わりに、<b>1か所</b>ではっきり失敗します。')
          : fac ? '呼び出し側は<b>何が</b>必要かを頼み、どの<b>クラス</b>を作るかを知っているのはファクトリだけです。Triangle の追加で触るのは 1 ファイルだけです。'
            : 'ファクトリがないと、 ' + n + ' か所の呼び出しすべてが具象クラスを名指しします — Triangle の追加や Circle の名前変更には ' + n + ' か所の修正が必要です。');
      });
    }
  };

  /* ======================= Adapter ======================= */
  LABS['adapter'] = {
    title: '古いスマホを USB-C ポートで充電しよう',
    goal: 'デバイスを選び、アダプターありまたはなしで接続します。クライアントが知っているのは chargeUsbC() だけで、アダプターが呼び出しを変換します。',
    h: 310,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var dev = L.select({ label: 'デバイス', options: [['new', 'NewPhone'], ['old', 'OldPhone'], ['cam', 'カメラ']], value: 'old' });
      var ad = L.check({ label: 'アダプター経由で接続', value: true });
      var min = L.slider({ label: '充電時間', min: 0, max: 120, step: 5, value: 30, fmt: function (v) { return v + ' 分'; } });
      var D = {
        new: { n: 'NewPhone', m: 'chargeUsbC()', port: 'USB-C', w: 18, wh: 15, native: 1 },
        old: { n: 'OldPhone', m: 'chargeMicro()', port: 'micro-USB', w: 5, wh: 6, native: 0, A: 'MicroAdapter' },
        cam: { n: 'カメラ', m: 'chargeMini()', port: 'mini-USB', w: 2.5, wh: 4, native: 0, A: 'MiniAdapter' }
      };
      var oC = L.out('呼び出しはデバイスに届く？'), oB = L.out('バッテリー'), oF = L.out('満充電まで'), oN = L.out('追加したクラス');
      L.on(function () {
        g.innerHTML = '';
        var d = D[dev.value], via = !d.native && ad.value, works = d.native || via;
        var pct = works ? Math.min(100, d.w * min.value / 60 / d.wh * 100) : 0, full = d.wh / d.w * 60;
        /* client */
        K.R(24, 40, 200, 110, { f: P.blue, fo: 0.08, s: P.blue, sw: 2 });
        K.T(40, 66, 'クライアント', { fs: 15, w: 800, c: P.blue });
        K.T(40, 92, 'UsbC port = …;', { fs: 14, mono: 1 });
        K.T(40, 116, 'port.chargeUsbC();', { fs: 14, mono: 1, w: 700 });
        K.T(40, 140, 'UsbC しか知らない', { fs: 14, c: 'var(--muted)' });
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
          K.T(396, 84, '直結：同じインターフェース', { a: 'middle', fs: 14, c: P.green });
        } else {
          arrowE(L, K, 226, 95, 380, 95, P.red);
          K.T(396, 70, '✗', { a: 'middle', fs: 22, w: 800, c: P.red });
          K.T(396, 124, d.n + ' には chargeUsbC() がない', { a: 'middle', fs: 14, w: 700, c: P.red });
        }
        /* device */
        K.R(568, 30, 208, 220, { f: 'var(--surface)', s: works ? P.green : 'var(--line-strong)', sw: 2 });
        K.T(584, 56, d.n + (d.native ? '' : ' (レガシー)'), { fs: 15, w: 800 });
        K.T(584, 80, d.m, { fs: 14, mono: 1, c: 'var(--muted)' });
        K.T(584, 102, d.port + ' · ' + d.w + ' W · ' + d.wh + ' Wh', { fs: 14, c: 'var(--muted)' });
        K.R(620, 120, 104, 110, { f: 'var(--surface)', s: 'var(--line-strong)', sw: 2, rx: 10 });
        var bh = 102 * pct / 100;
        K.R(624, 226 - bh, 96, bh, { f: pct >= 100 ? P.green : pct > 30 ? P.teal : P.amber, s: 'none', rx: 6 });
        K.T(672, 182, Math.round(pct) + '%', { a: 'middle', fs: 18, w: 800 });
        K.T(24, 290, works ? (via ? '✓ chargeUsbC() → ' + d.A + ' → ' + d.m + ' — 両側とも変更なし' : '✓ NewPhone はすでに UsbC に対応 — アダプター不要')
          : '✗ 型エラー： ' + d.n + ' は UsbC として使えない', { fs: 15, w: 700, c: works ? P.green : P.red });
        oC.set(works ? 'はい' : 'いいえ', works ? 'good' : 'bad');
        oB.set(Math.round(pct) + '%', pct >= 100 ? 'good' : pct ? '' : 'bad');
        oF.set(works ? Math.round(full) + ' 分' : '–');
        oN.set(via ? 'アダプター 1 個' : '0', 'good');
        L.say(!works ? 'クライアントは <code>chargeUsbC()</code> を期待しています。 ' + d.n + ' にあるのは <code>' + d.m + '</code>。どちらも編集できないので、<b>アダプター</b>を書きましょう。'
          : via ? 'アダプターは<b>UsbC を実装</b>し、ラップする相手は ' + d.n + '。一方の呼び出しをもう一方に変換します。 ' + d.w + ' W で ' + d.wh + ' Wh → 満充電まで ' + Math.round(full) + ' 分。'
            : '両側が同じインターフェースなら、そのまま接続できます。アダプターが必要なのは不一致のときだけです。');
      });
    }
  };

  /* ======================= Dependency injection ======================= */
  LABS['dependency-injection'] = {
    title: 'OrderService のテストスイートを実行 — 本物の Mailer？ それとも注入したフェイク？',
    goal: 'OrderService が Mailer を受け取る方法を選んで、テストを実行します。時間と、うっかりメールを送ってしまった実際の顧客数を数えましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var wire = L.select({ label: 'OrderService が Mailer を受け取る方法', options: [['hard', '内部で new SmtpMailer()'], ['inject', 'コンストラクタ注入']], value: 'hard' });
      var which = L.select({ label: 'テストで注入するもの', options: [['fake', 'FakeMailer'], ['smtp', 'SmtpMailer']], value: 'fake' });
      var n = L.slider({ label: 'テストで発注した注文数', min: 1, max: 50, step: 1, value: 10 });
      var net = L.check({ label: 'メールサーバーに到達可能', value: true });
      var runs = [], last = null;
      function run() {
        var m = wire.value === 'hard' ? 'smtp' : which.value, r = { m: m, n: n.value };
        if (m === 'smtp') {
          if (!net.value) { r.ms = 5000; r.sent = 0; r.res = 'error'; r.why = 'MailException: connect timed out'; }
          else { r.ms = n.value * 250; r.sent = n.value; r.res = 'pass'; r.why = '成功 — ただし本物のメールを送信'; }
        } else { r.ms = n.value * 0.05; r.sent = 0; r.res = 'pass'; r.why = 'assert fake.sent == ' + n.value + ' ✓'; }
        last = r; runs.unshift(r); runs = runs.slice(0, 4);
      }
      L.button('テストを実行', function () { run(); L.update(); }, { primary: true });
      L.button('履歴をクリア', function () { runs = []; last = null; L.update(); });
      run();
      var oT = L.out('テスト時間'), oS = L.out('実際に送信されたメール'), oR = L.out('結果');
      function fmt(ms) { return ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : ms >= 1 ? Math.round(ms) + ' ms' : ms.toFixed(2) + ' ms'; }
      L.on(function () {
        g.innerHTML = '';
        var hard = wire.value === 'hard', m = hard ? 'smtp' : which.value;
        L.panel.querySelectorAll('.lab-f')[1].style.opacity = hard ? 0.45 : 1;
        /* composition root → service → mailer */
        if (!hard) {
          K.R(24, 30, 190, 90, { f: P.purple, fo: 0.08, s: P.purple, sw: 2 });
          K.T(40, 56, 'テストのセットアップ', { fs: 15, w: 800, c: P.purple });
          K.T(40, 82, 'new OrderService(', { fs: 14, mono: 1 });
          K.T(52, 104, (m === 'fake' ? 'fake' : 'smtp') + ')', { fs: 14, mono: 1, w: 700 });
          arrowE(L, K, 216, 75, 248, 75, P.purple);
        }
        K.R(250, 30, 270, 90, { f: P.blue, fo: 0.08, s: P.blue, sw: 2 });
        K.T(264, 56, 'OrderService', { fs: 15, w: 800, mono: 1, c: P.blue });
        K.T(264, 82, hard ? 'mailer = new SmtpMailer()' : 'mailer ＝（注入）', { fs: 14, mono: 1, c: hard ? P.red : P.green });
        K.T(264, 106, 'place(order) → mailer.send()', { fs: 14, mono: 1 });
        arrowE(L, K, 522, 75, 562, 75, m === 'smtp' ? P.red : P.green);
        K.R(564, 30, 212, 90, { f: m === 'smtp' ? P.red : P.green, fo: 0.08, s: m === 'smtp' ? P.red : P.green, sw: 2 });
        K.T(578, 56, m === 'smtp' ? 'SmtpMailer' : 'FakeMailer', { fs: 15, w: 800, mono: 1 });
        K.T(578, 82, m === 'smtp' ? 'ネットワーク · 送信ごとに約 250 ms' : 'メモリ上 · 送信回数を数える', { fs: 14, c: 'var(--muted)' });
        K.T(578, 106, m === 'smtp' ? (net.value ? 'サーバー：稼働中' : 'サーバー：停止中') : 'sent = ' + (last && last.m === 'fake' ? last.n : 0), { fs: 14, mono: 1, c: m === 'smtp' && !net.value ? P.red : 'var(--text)' });
        K.T(24, 162, '最近のテスト実行', { fs: 15, w: 800 });
        var max = Math.max.apply(null, runs.map(function (r) { return r.ms; }).concat([1]));
        runs.forEach(function (r, i) {
          var y = 178 + i * 32, w = Math.max(3, 300 * Math.log10(1 + r.ms) / Math.log10(1 + Math.max(max, 5000)));
          var col = r.res === 'error' ? P.red : r.sent ? P.amber : P.green;
          K.T(24, y + 18, (r.m === 'smtp' ? 'Smtp' : 'Fake') + ' × ' + r.n, { fs: 14, mono: 1 });
          K.R(150, y + 4, w, 18, { f: col, s: 'none', rx: 4, fo: 0.85 });
          K.T(160 + w, y + 18, fmt(r.ms) + ' · ' + r.why, { fs: 14, c: col });
        });
        if (!runs.length) K.T(24, 196, '「テストを実行」を押す', { fs: 14, c: 'var(--muted)' });
        oT.set(last ? fmt(last.ms) : '–', !last ? '' : last.ms > 1000 ? 'bad' : last.ms > 50 ? 'warn' : 'good');
        oS.set(last ? last.sent : '–', !last ? '' : last.sent ? 'bad' : 'good');
        oR.set(last ? last.res : '–', !last ? '' : last.res === 'error' ? 'bad' : last.sent ? 'warn' : 'good');
        L.say(hard ? 'OrderService は自分で SmtpMailer を<b>生成</b>するので、どのテストもネットワークにアクセスします' + (net.value ? ' — 実在の顧客にもメールが届きます。' : ' — しかもサーバーが落ちているので、コードと関係ない理由でテストが失敗します。') + ' 注入に切り替えましょう。'
          : m === 'fake' ? '依存関係は<b>注入</b>されています。テストは FakeMailer を渡すので、ネットワークもメールもなく、 ' + fmt(n.value * 0.05) + ' で ' + n.value + ' 件の注文を処理し、送信内容を assert できます。'
            : '注入によって選択が明示的になります。本番の配線は SmtpMailer を渡し、テストはフェイクを渡します。どちらでも OrderService のコードは同じです。');
      });
    }
  };
})();
