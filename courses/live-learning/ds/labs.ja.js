/* Data Structures track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Every structure here is a real one the learner builds and changes; costs are counted, not scripted. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---------- local toolkit (inline styles beat the stage's default text CSS) ---------- */
  function T(L, p, x, y, s, o) {
    o = o || {};
    var t = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'middle', 'dominant-baseline': 'central' }, p);
    t.textContent = s;
    t.setAttribute('style', 'font-size:' + (o.size || 16) + 'px;font-weight:' + (o.w || 600) + ';fill:' + (o.c || 'var(--text)') +
      (o.mono ? ';font-family:var(--mono)' : '') + (o.op != null ? ';opacity:' + o.op : '') + ';pointer-events:none');
    return t;
  }
  function R(L, p, x, y, w, h, o) {
    o = o || {};
    var r = L.svg('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx == null ? 8 : o.rx }, p);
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
  function Circ(L, p, x, y, r, o) {
    o = o || {};
    var c = L.svg('circle', { cx: x, cy: y, r: r }, p);
    c.setAttribute('style', 'fill:' + (o.f || 'var(--surface)') + ';stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw == null ? 2 : o.sw) + (o.fo != null ? ';fill-opacity:' + o.fo : ''));
    return c;
  }
  function arrow(L, p, x1, y1, x2, y2, c) {
    Ln(L, p, x1, y1, x2 - 8, y2, { c: c || 'var(--muted)', w: 2.2 });
    L.svg('path', { d: 'M' + x2 + ' ' + y2 + ' l-10 -6 v12 z', style: 'fill:' + (c || 'var(--muted)') }, p);
  }
  function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function input(L, label, value, onGo, ph) {
    var w = document.createElement('label'); w.className = 'lab-f';
    w.innerHTML = '<span class="lab-l"><span>' + label + '</span></span>';
    var i = document.createElement('input'); i.type = 'text'; i.className = 'lb-in'; i.value = value; i.spellcheck = false;
    if (ph) i.placeholder = ph;
    i.setAttribute('aria-label', label.replace(/<[^>]+>/g, ''));
    w.appendChild(i); L.panel.appendChild(w);
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); onGo(i.value, i); } });
    return i;
  }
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
  var palette = function (L, k) { return L.color(['blue', 'teal', 'purple', 'amber', 'green', 'red'][k % 6]); };

  /* ================= Array ================= */
  LABS['array'] = {
    title: '読み取り、挿入、削除：ずらす回数を数えよう',
    goal: 'インデックスのスライダーを動かし、先頭付近と末尾付近で「読み取り」と「iに挿入」を比べます。いっぱいにすると、リサイズが見られます。',
    h: 300,
    build: function (L) {
      var g = L.svg('g'), a = [12, 7, 31, 5, 18, 9], cap = 8, hl = {}, last = null, total = 0, r = L.rand(4);
      var iS = L.slider({ label: 'インデックス i', min: 0, max: 6, value: 2 });
      L.button('a[i]を読む', function () {
        var i = iS.value; if (i >= a.length) { last = { msg: 'インデックス ' + i + ' は範囲外です（長さ ' + a.length + '） — ArrayIndexOutOfBounds', cost: 0, bad: true }; L.update(); return; }
        hl = {}; hl[i] = 'green'; last = { msg: 'a[' + i + '] = ' + a[i] + '：アドレスは start + i × size なので1回のジャンプ — iがどこでも<b>O(1)</b>です。', cost: 1 }; total += 1; L.update();
      }, { primary: true });
      L.button('iに挿入', function () {
        var i = Math.min(iS.value, a.length), v = 1 + Math.floor(r() * 49), moved = a.length - i, grew = false;
        if (a.length >= 16) { last = { msg: 'このデモは16個までです。', cost: 0, bad: true }; L.update(); return; }
        if (a.length === cap) { cap *= 2; grew = true; }
        a.splice(i, 0, v); hl = {}; for (var k = i + 1; k < a.length; k++) hl[k] = 'amber'; hl[i] = 'green';
        var cost = moved + 1 + (grew ? a.length - 1 : 0); total += cost;
        last = { msg: (grew ? '<b>満杯！</b> 容量 ' + cap + ' の新しい配列を確保し、 ' + (a.length - 1) + ' 個すべてをコピーしてから、 ' : '') + '' + v + ' を位置 ' + i + ' に挿入し、<b>' + moved + '</b> 個を' + (moved === 1 ? '' : '') + ' 右へずらしました — 先頭付近ではO(n)、末尾なら安価です。', cost: cost };
        L.update();
      });
      L.button('iを削除', function () {
        var i = iS.value; if (i >= a.length || !a.length) { last = { msg: '何もないインデックス： ' + i + '。', cost: 0, bad: true }; L.update(); return; }
        var v = a.splice(i, 1)[0], moved = a.length - i; hl = {}; for (var k = i; k < a.length; k++) hl[k] = 'amber';
        total += moved + 1;
        last = { msg: '削除： ' + v + '; <b>' + moved + '</b> 個を' + (moved === 1 ? '' : '') + ' 左へずらして隙間を詰めました。', cost: moved + 1 }; L.update();
      });
      L.button('リセット', function () { a = [12, 7, 31, 5, 18, 9]; cap = 8; hl = {}; last = null; total = 0; L.update(); });
      var oC = L.out('ステップ数（直前の操作）'), oT = L.out('ステップ数（合計）'), oN = L.out('長さ'), oCap = L.out('容量');
      L.on(function () {
        iS.input.max = a.length; if (iS.value > a.length) iS.set(a.length);
        clear(g);
        var cw = 720 / Math.max(cap, 8), x0 = 400 - cw * cap / 2, y = 110, i = iS.value;
        T(L, g, 400, 34, '1つの連続ブロック · 容量 ' + cap, { size: 15, c: 'var(--muted)' });
        for (var k = 0; k < cap; k++) {
          var used = k < a.length, c = hl[k] && used ? L.color(hl[k]) : null;
          R(L, g, x0 + k * cw + 2, y, cw - 4, 58, { f: c || (used ? 'var(--surface)' : 'var(--surface-2)'), fo: c ? 0.25 : 1, s: c || (used ? 'var(--line-strong)' : 'var(--line)'), dash: used ? '' : '5 4', sw: c ? 2.5 : 1.5, rx: 6 });
          if (used) T(L, g, x0 + k * cw + cw / 2, y + 29, String(a[k]), { size: cw < 50 ? 15 : 19, w: 700, mono: true });
          T(L, g, x0 + k * cw + cw / 2, y + 78, String(k), { size: 14, w: 500, c: 'var(--muted)', mono: true });
        }
        var px = x0 + Math.min(i, cap - 1) * cw + cw / 2;
        L.svg('path', { d: 'M' + (px - 9) + ' ' + (y - 24) + ' h18 l-9 14 z', style: 'fill:' + L.color('purple') }, g);
        T(L, g, px, y - 38, 'i = ' + i, { size: 15, w: 800, c: L.color('purple') });
        T(L, g, 400, 230, 'a[i]のアドレス = start + i × 4バイト   →   a[' + i + '] は start + ' + (i * 4), { size: 15, mono: true, c: 'var(--muted)', w: 500 });
        oC.set(last ? String(last.cost) : '–', last && last.bad ? 'bad' : ''); oT.set(String(total)); oN.set(String(a.length)); oCap.set(String(cap));
        L.say(last ? last.msg : '配列は要素を並べて格納するので、どのインデックスも<b>読み取り</b>は一瞬ですが、<b>挿入</b>するにはその後ろをすべてずらす必要があります。');
      });
    }
  };

  /* ================= Stack ================= */
  LABS['stack'] = {
    title: 'push、pop、そしてスタックで括弧をチェック',
    goal: '手動でpushとpopをしてから、括弧の文字列を入力してチェックを押します。「{[(])}」を試してみましょう。',
    h: 340,
    build: function (L) {
      var g = L.svg('g'), st = [], next = 1, msg = null, chk = null;
      L.button('Push', function () { if (st.length >= 8) { msg = '<b>スタックオーバーフロー</b>：このスタックは8個までです。'; } else { st.push(String(next++)); msg = 'プッシュ： ' + st[st.length - 1] + ' を<b>トップ</b>へ。'; } chk = null; L.update(); }, { primary: true });
      L.button('Pop', function () { msg = st.length ? 'ポップ： ' + st.pop() + ' — <b>最後</b>に入れたものが最初に出ます。' : '<b>アンダーフロー</b>：ポップするものがありません。'; chk = null; L.update(); });
      L.button('Peek', function () { msg = st.length ? 'トップは ' + st[st.length - 1] + ' です（peekは取り除きません）。' : '空のスタックです。'; L.update(); });
      var inp = input(L, 'チェックする括弧', '{[()()]}', function () { startCheck(); });
      var spd = L.slider({ label: '速度（文字/秒）', min: 1, max: 6, value: 2 });
      L.button('▶ 括弧をチェック', function () { startCheck(); });
      var oS = L.out('サイズ'), oTop = L.out('先頭'), oV = L.out('判定'), oOps = L.out('操作回数');
      var ops = 0;
      var pairs = { ')': '(', ']': '[', '}': '{' };
      function startCheck() {
        var s = inp.value.replace(/[^()[\]{}]/g, '').slice(0, 14); inp.value = s;
        st = []; chk = { s: s, i: 0, verdict: null, bad: -1 }; ops = 0; run.on = true; L.update();
      }
      var run = runner(L, function () {
        var c = chk; if (!c || c.verdict) return false;
        if (c.i >= c.s.length) { c.verdict = st.length ? '閉じていない括弧 ' + st[st.length - 1] : 'balanced'; L.update(); return false; }
        var ch = c.s[c.i];
        if (pairs[ch]) {
          ops++;
          if (!st.length || st[st.length - 1] !== pairs[ch]) { c.verdict = 'mismatch at ' + (c.i + 1); c.bad = c.i; L.update(); return false; }
          st.pop();
        } else { st.push(ch); ops++; }
        c.i++; L.update();
      }, function () { return 1 / spd.value; });
      L.on(function () {
        clear(g);
        /* the stack: grows upward */
        R(L, g, 60, 30, 240, 300, { f: 'var(--surface-2)', s: 'var(--line)', fo: 0.5 });
        T(L, g, 180, 318, '底', { size: 14, c: 'var(--muted)' });
        st.forEach(function (v, k) {
          var y = 290 - (k + 1) * 34 + 8, top = k === st.length - 1;
          R(L, g, 80, y, 200, 30, { f: top ? L.color('amber') : L.color('blue'), fo: top ? 0.3 : 0.14, s: top ? L.color('amber') : L.color('blue'), sw: top ? 2.5 : 1.5, rx: 6 });
          T(L, g, 180, y + 15, v, { size: 18, w: 800, mono: true });
          if (top) T(L, g, 300, y + 15, '← top', { a: 'start', size: 15, w: 800, c: L.color('amber') });
        });
        if (!st.length) T(L, g, 180, 170, '空', { size: 16, c: 'var(--muted)' });
        /* the bracket string */
        if (chk) {
          var s = chk.s, cw = Math.min(30, 400 / Math.max(1, s.length)), x0 = 590 - cw * s.length / 2;
          T(L, g, 590, 60, '左から右へスキャン', { size: 14, c: 'var(--muted)', w: 700 });
          for (var k = 0; k < s.length; k++) {
            var col = k === chk.bad ? L.color('red') : k < chk.i ? L.color('green') : k === chk.i && !chk.verdict ? L.color('amber') : null;
            R(L, g, x0 + k * cw + 1, 90, cw - 2, 44, { f: col || 'var(--surface)', fo: col ? 0.22 : 1, s: col || 'var(--line-strong)', rx: 5 });
            T(L, g, x0 + k * cw + cw / 2, 112, s[k], { size: 20, w: 800, mono: true });
          }
          var cur = s[chk.i];
          T(L, g, 590, 175, chk.verdict ? '' : cur ? (pairs[cur] ? '“' + cur + '」はトップの「' + (st[st.length - 1] || '∅') + '”' : '“' + cur + '」は開き括弧 → プッシュ') : '', { size: 16, w: 700 });
          if (chk.verdict) T(L, g, 590, 210, chk.verdict === 'balanced' ? '✓ 対応が取れている' : '✕ ' + chk.verdict, { size: 22, w: 800, c: chk.verdict === 'balanced' ? L.color('green') : L.color('red') });
        } else {
          T(L, g, 590, 150, 'LIFO：後入れ先出し', { size: 18, w: 800, c: L.color('purple') });
          T(L, g, 590, 182, 'pushとpopは先頭にしか触れない → O(1)', { size: 15, c: 'var(--muted)' });
        }
        oS.set(st.length + ' / 8'); oTop.set(st.length ? st[st.length - 1] : '–');
        oV.set(chk && chk.verdict ? (chk.verdict === 'balanced' ? 'balanced' : '不正') : '–', chk && chk.verdict ? (chk.verdict === 'balanced' ? 'good' : 'bad') : '');
        oOps.set(String(ops));
        if (chk && chk.verdict) L.say(chk.verdict === 'balanced' ? 'どの閉じ括弧も<b>トップ</b>の括弧と対応し、最後にスタックが空になりました — だからこの文字列は対応が取れています。コンパイラーやエディターもまさにこれを使います。' : chk.verdict.indexOf('mismatch') === 0 ? '閉じ括弧がスタックのトップにある直近の開き括弧と対応しなかったので、入れ子が壊れています。' : '走査は終わりましたが、開き括弧がスタックに残っています — 閉じられませんでした。');
        else if (chk) L.say('開き括弧は<b>push</b>されます。閉じ括弧は<b>先頭</b>と対応する必要があり、対応したらそれがpopされます。');
        else L.say(msg || 'スタックが触れるのは常に<b>先頭（top）</b>だけです。いくつかpushして、1つpopしましょう。何が出てくるでしょう。');
      });
    }
  };

  /* ================= Queue ================= */
  LABS['queue'] = {
    title: '循環バッファとずらす配列',
    goal: '各モードで何回かenqueueとdequeueを行い、1,000回の操作のベンチマークを実行しましょう。',
    h: 300,
    build: function (L) {
      var g = L.svg('g'), CAP = 8, buf = [], head = 0, size = 0, next = 1, moves = 0, lastCost = 0, msg = null;
      var mode = L.select({ label: '実装', options: [['ring', '循環バッファ'], ['shift', 'dequeue時にずらす']], value: 'ring' });
      L.button('Enqueue', function () {
        if (size === CAP) { msg = '<b>満杯</b>：8つの枠をすべて使っています。'; L.update(); return; }
        var v = next++;
        if (mode.value === 'ring') buf[(head + size) % CAP] = v; else buf[size] = v;
        size++; lastCost = 1; moves += 1; msg = v + ' が<b>末尾</b>に加わりました。'; L.update();
      }, { primary: true });
      L.button('Dequeue', function () {
        if (!size) { msg = '<b>空</b>：デキューするものがありません。'; L.update(); return; }
        var v;
        if (mode.value === 'ring') { v = buf[head]; buf[head] = undefined; head = (head + 1) % CAP; lastCost = 1; }
        else { v = buf[0]; for (var k = 1; k < size; k++) buf[k - 1] = buf[k]; buf[size - 1] = undefined; lastCost = size; }
        size--; moves += lastCost;
        msg = v + ' が<b>先頭</b>から出ました' + (mode.value === 'shift' ? '。' + (lastCost - 1) + ' 個が左へずれて隙間を埋めました。' : '。先頭インデックスが動いただけで、要素のコピーはありません。');
        L.update();
      });
      L.button('1,000回の操作でベンチマーク', function () {
        var rr = L.rand(9), res = {};
        ['ring', 'shift'].forEach(function (m) {
          var n = 0, c = 0;
          for (var k = 0; k < 1000; k++) { if (n < 6 || (rr() < 0.5 && n < 8)) { n++; c++; } else { c += m === 'ring' ? 1 : n; n--; } }
          res[m] = c;
        });
        msg = 'ランダムな1,000回の操作：循環バッファ<b>' + res.ring + '</b>回の要素移動、シフト配列<b>' + res.shift + '</b>。デキューはO(1)対O(n)です。';
        L.update();
      });
      var oS = L.out('サイズ'), oC = L.out('移動回数（直前の操作）'), oT = L.out('移動回数（合計）'), oF = L.out('head → tail');
      var lastMode = mode.value;
      L.on(function () {
        if (mode.value !== lastMode) {
          var items = []; for (var k = 0; k < size; k++) items.push(mode.value === 'shift' ? buf[(head + k) % CAP] : buf[k]);
          buf = []; items.forEach(function (v, k2) { buf[k2] = v; }); head = 0; lastMode = mode.value; moves = 0; msg = '切り替え先： ' + (mode.value === 'ring' ? '循環バッファ' : 'シフト配列') + '。';
        }
        clear(g);
        var cw = 84, x0 = 400 - cw * CAP / 2, y = 120;
        var front = mode.value === 'ring' ? head : 0, rear = mode.value === 'ring' ? (head + size) % CAP : size;
        for (var k = 0; k < CAP; k++) {
          var v = buf[k], used = v !== undefined;
          R(L, g, x0 + k * cw + 3, y, cw - 6, 60, { f: used ? L.color('blue') : 'var(--surface-2)', fo: used ? 0.16 : 1, s: used ? L.color('blue') : 'var(--line)', dash: used ? '' : '5 4', rx: 8 });
          if (used) T(L, g, x0 + k * cw + cw / 2, y + 30, String(v), { size: 20, w: 800, mono: true });
          T(L, g, x0 + k * cw + cw / 2, y + 80, String(k), { size: 14, c: 'var(--muted)', mono: true });
        }
        var mark = function (k, s, c, up) {
          var px = x0 + k * cw + cw / 2;
          T(L, g, px, up ? y - 40 : y + 112, s, { size: 15, w: 800, c: c });
          L.svg('path', { d: up ? 'M' + (px - 8) + ' ' + (y - 24) + ' h16 l-8 12 z' : 'M' + (px - 8) + ' ' + (y + 104 - 8) + ' h16 l-8 -12 z', style: 'fill:' + c }, g);
        };
        if (size) mark(front, '先頭', L.color('green'), true);
        if (size < CAP) mark(rear, '末尾（次）', L.color('amber'), false);
        if (mode.value === 'ring') {
          L.svg('path', { d: 'M ' + (x0 + CAP * cw - 10) + ' ' + (y + 30) + ' C ' + (x0 + CAP * cw + 30) + ' ' + (y + 30) + ', ' + (x0 + CAP * cw + 30) + ' ' + (y - 60) + ', 400 ' + (y - 60) + ' S ' + (x0 - 30) + ' ' + (y + 30) + ', ' + (x0 + 6) + ' ' + (y + 30), style: 'fill:none;stroke:' + L.color('purple') + ';stroke-width:2;stroke-dasharray:6 5;opacity:.7' }, g);
          T(L, g, 400, y - 74, '先頭へ戻る', { size: 14, w: 700, c: L.color('purple') });
        }
        var order = []; for (var j = 0; j < size; j++) order.push(mode.value === 'ring' ? buf[(head + j) % CAP] : buf[j]);
        oS.set(size + ' / ' + CAP); oC.set(String(lastCost), lastCost > 1 ? 'warn' : ''); oT.set(String(moves)); oF.set(order.join(' ') || '–');
        L.say(msg || 'FIFO：先入れ先出し。<b>循環バッファ</b>は先頭のインデックスを動かすだけです。スロットが末尾で折り返すのを見てみましょう。');
      });
    }
  };

  /* ================= Linked list ================= */
  LABS['linked-list'] = {
    title: 'ポインタをたどり、ノードをつなぎ替えよう',
    goal: '位置を選び、挿入、削除、取得を行います。たどった回数を数え、配列ならいくつずらすかと比べましょう。',
    h: 300,
    build: function (L) {
      var g = L.svg('g'), list = [8, 3, 15, 4], r = L.rand(2), last = null, walk = -1, hot = -1, gone = null;
      var iS = L.slider({ label: '位置 i', min: 0, max: 4, value: 2 });
      var go = function (kind) {
        var i = iS.value, n = list.length;
        if (kind === 'head') i = 0;
        if (kind !== 'insert' && kind !== 'head' && i >= n) { last = { m: 'ノードのない位置： ' + i + '。', hops: 0, ptr: 0, bad: true }; L.update(); return; }
        if ((kind === 'insert' || kind === 'head') && n >= 8) { last = { m: 'このデモは8ノードまでです。', hops: 0, ptr: 0, bad: true }; L.update(); return; }
        var hops = Math.max(0, kind === 'get' ? i : i - 1);
        if (kind === 'head') hops = 0;
        gone = null;
        if (kind === 'insert' || kind === 'head') {
          var v = 1 + Math.floor(r() * 49); list.splice(i, 0, v); hot = i; walk = i - 1;
          last = { m: '<b>' + hops + '</b> ホップ' + (hops === 1 ? '' : '') + ' 進んで位置 ' + i + 'の手前のノードへ。<b>2つのポインター</b>を変えて ' + v + ' をつなぎました。何もずらしていません — 配列なら次の数を動かします： ' + (n - i) + ' 個' + (n - i === 1 ? '' : '') + '。', hops: hops, ptr: 2 };
        } else if (kind === 'delete') {
          gone = list.splice(i, 1)[0]; hot = -1; walk = i - 1;
          last = { m: '<b>' + hops + '</b> ホップ' + (hops === 1 ? '' : '') + '、その後、前のノードが ' + gone + ' を飛ばすように指しました — ポインター変更は1回。コストは移動であって、切り離しではありません。', hops: hops, ptr: 1 };
        } else {
          hot = i; walk = i - 1;
          last = { m: 'インデックス計算はできません：位置 ' + i + ' へは head から next ポインターを <b>' + i + '</b>回たどる必要があります — 配列のO(1)と違い、O(n)です。', hops: i, ptr: 0 };
        }
        L.update();
      };
      L.button('先頭への挿入', function () { go('head'); }, { primary: true });
      L.button('iに挿入', function () { go('insert'); });
      L.button('iを削除', function () { go('delete'); });
      L.button('iを取得', function () { go('get'); });
      var oH = L.out('たどった回数'), oN = L.out('長さ'), oP = L.out('ポインタの変更'), oA = L.out('配列ならずらす数');
      L.on(function () {
        iS.input.max = Math.max(0, list.length); if (iS.value > list.length) iS.set(list.length);
        clear(g);
        var n = list.length, bw = 64, gap = n > 6 ? 26 : 34, tot = n * bw + (n - 1) * gap + 70, x0 = Math.max(20, 400 - tot / 2 + 50), y = 120;
        T(L, g, x0 - 30, y - 50, 'head', { size: 15, w: 800, c: L.color('purple') });
        arrow(L, g, x0 - 30, y - 38, x0 + 10, y + 2, L.color('purple'));
        list.forEach(function (v, k) {
          var x = x0 + k * (bw + gap), c = k === hot ? L.color('green') : k <= walk ? L.color('amber') : null;
          R(L, g, x, y, bw, 52, { f: c || 'var(--surface)', fo: c ? 0.25 : 1, s: c || 'var(--line-strong)', sw: c ? 2.5 : 1.5 });
          Ln(L, g, x + bw - 18, y + 4, x + bw - 18, y + 48, { c: 'var(--line)', w: 1.5 });
          T(L, g, x + (bw - 18) / 2, y + 26, String(v), { size: 18, w: 800, mono: true });
          L.svg('circle', { cx: x + bw - 9, cy: y + 26, r: 4, style: 'fill:var(--muted)' }, g);
          if (k < n - 1) arrow(L, g, x + bw - 9, y + 26, x + bw + gap, y + 26);
          else T(L, g, x + bw + 30, y + 26, 'null', { size: 15, w: 700, c: 'var(--muted)', mono: true });
          T(L, g, x + bw / 2, y + 74, String(k), { size: 14, c: 'var(--muted)', mono: true });
        });
        if (gone != null) T(L, g, 400, 240, '切り離したノード ' + gone + ' → ガベージコレクション', { size: 15, w: 700, c: L.color('red') });
        var i = iS.value;
        var px = x0 + Math.min(i, n) * (bw + gap) + bw / 2 - (i >= n ? gap / 2 + bw / 2 - 10 : 0);
        T(L, g, px, y + 102, '▲ i = ' + i, { size: 15, w: 800, c: L.color('blue') });
        oH.set(last ? String(last.hops) : '–', last && last.bad ? 'bad' : '');
        oN.set(String(n));
        oP.set(last ? String(last.ptr) : '–');
        oA.set(String(Math.max(0, n - i)) + ' 個');
        L.say(last ? last.m : '各ノードは値と<b>next</b>ポインタを持ちます。ノードはメモリのどこにあってもよく、矢印だけが順序を表します。');
      });
    }
  };

  /* ================= BST & AVL (shared tree) ================= */
  function height(n) { return n ? n.h : 0; }
  function upd(n) { n.h = 1 + Math.max(height(n.l), height(n.r)); return n; }
  function bf(n) { return height(n.l) - height(n.r); }
  function rotR(y) { var x = y.l; y.l = x.r; x.r = y; upd(y); return upd(x); }
  function rotL(x) { var y = x.r; x.r = y.l; y.l = x; upd(x); return upd(y); }
  function insert(n, v, avl, log, path) {
    if (!n) return { v: v, l: null, r: null, h: 1 };
    path.push(n.v);
    if (v === n.v) { log.dup = true; return n; }
    if (v < n.v) n.l = insert(n.l, v, avl, log, path); else n.r = insert(n.r, v, avl, log, path);
    upd(n);
    if (!avl) return n;
    var b = bf(n);
    if (b > 1 && v < n.l.v) { log.rot.push('右回転：ノード ' + n.v + ' (LL)'); return rotR(n); }
    if (b < -1 && v > n.r.v) { log.rot.push('左回転：ノード ' + n.v + ' (RR)'); return rotL(n); }
    if (b > 1 && v > n.l.v) { log.rot.push('左右回転：ノード ' + n.v + ' (LR)'); n.l = rotL(n.l); return rotR(n); }
    if (b < -1 && v < n.r.v) { log.rot.push('右左回転：ノード ' + n.v + ' (RL)'); n.r = rotR(n.r); return rotL(n); }
    return n;
  }
  function remove(n, v, path) {
    if (!n) return null;
    path.push(n.v);
    if (v < n.v) n.l = remove(n.l, v, path);
    else if (v > n.v) n.r = remove(n.r, v, path);
    else {
      if (!n.l) return n.r;
      if (!n.r) return n.l;
      var s = n.r; while (s.l) s = s.l;
      n.v = s.v; n.r = remove(n.r, s.v, []);
    }
    return upd(n);
  }
  function count(n) { return n ? 1 + count(n.l) + count(n.r) : 0; }
  function drawTree(L, g, root, o) {
    var list = [], i = 0;
    (function walk(n, d) { if (!n) return; walk(n.l, d + 1); n._x = i++; n._d = d; list.push(n); walk(n.r, d + 1); })(root, 0);
    if (!list.length) { T(L, g, 400, 150, '空の木：値を挿入してください', { size: 16, c: 'var(--muted)' }); return; }
    var depth = 0; list.forEach(function (n) { depth = Math.max(depth, n._d); });
    var row = Math.min(62, (o.bottom - o.top) / Math.max(1, depth)), sp = Math.min(70, 740 / list.length), x0 = 400 - sp * (list.length - 1) / 2;
    var X = function (n) { return x0 + n._x * sp; }, Y = function (n) { return o.top + n._d * row; };
    list.forEach(function (n) {
      [n.l, n.r].forEach(function (c) { if (c) { var on = o.path && o.path.indexOf(c.v) !== -1 && o.path.indexOf(n.v) !== -1; Ln(L, g, X(n), Y(n), X(c), Y(c), { c: on ? L.color('amber') : 'var(--line-strong)', w: on ? 4 : 2 }); } });
    });
    var rad = sp < 44 ? 16 : 19;
    list.forEach(function (n) {
      var st = o.style ? o.style(n) : {};
      Circ(L, g, X(n), Y(n), rad, { f: st.f || 'var(--surface)', fo: st.fo, s: st.s || 'var(--line-strong)', sw: st.sw || 2 });
      T(L, g, X(n), Y(n), String(n.v), { size: rad < 19 ? 14 : 16, w: 800, mono: true });
      if (o.badge) { var b = o.badge(n); if (b) T(L, g, X(n) + rad + 4, Y(n) - rad, b.t, { a: 'start', size: 14, w: 800, c: b.c }); }
    });
  }
  function treeLab(L, avlMode) {
    var g = L.svg('g'), root = null, r = L.rand(avlMode ? 21 : 8), path = [], hit = null, last = 'none', cmp = 0, rots = [], totalRot = 0;
    var avl = avlMode ? L.check({ label: '自己平衡（AVL回転）', value: true }) : { value: false };
    var inp = input(L, '値（Enterで挿入）', '', function (v, el) { var n = parseInt(v, 10); if (!isNaN(n)) { ins(Math.max(1, Math.min(99, n))); el.value = ''; } }, 'e.g. 42');
    function ins(v) {
      if (count(root) >= 15) { last = 'このデモは15ノードまでです。'; L.update(); return; }
      var log = { rot: [] }; path = []; root = insert(root, v, avl.value, log, path); hit = v; cmp = path.length; rots = log.rot; totalRot += rots.length;
      last = log.dup ? v + ' はすでに木にあります。' : '挿入： ' + v + '（<b>' + cmp + '</b> 回の比較の後）' + (cmp === 1 ? '' : '') + (rots.length ? ' — その後<b>' + rots[0] + '</b>でバランスを回復しました。' : '。');
      L.update();
    }
    L.button('ランダムに挿入', function () { var v; do { v = 1 + Math.floor(r() * 99); } while (has(root, v)); ins(v); }, { primary: true });
    L.button('1…7を順に挿入', function () { root = null; totalRot = 0; for (var k = 1; k <= 7; k++) { var lg = { rot: [] }; root = insert(root, k, avl.value, lg, []); totalRot += lg.rot.length; } path = []; hit = 7; rots = []; cmp = 0; last = avl.value ? 'ソート済みの入力でも、AVLは<b>' + totalRot + '</b>回の回転でバランスを保ちました。' : 'ソート済みの入力ですべてのノードが右の子になりました。木は<b>連結リスト</b>になり、検索はO(n)です。'; L.update(); });
    L.button('探索', function () { var v = parseInt(inp.value, 10); if (isNaN(v)) { last = '先に値を入力してから、検索を押してください。'; L.update(); return; } path = []; var n = root; cmp = 0; while (n) { path.push(n.v); cmp++; if (v === n.v) break; n = v < n.v ? n.l : n.r; } hit = n ? v : null; rots = []; last = n ? '発見： ' + v + '、<b>' + cmp + '</b>回の比較 — 比較ごとに部分木をまるごと飛ばしました。' : v + ' は木にありません（' + cmp + ' 回の比較で確認）。'; L.update(); });
    if (!avlMode) L.button('削除', function () { var v = parseInt(inp.value, 10); if (isNaN(v) || !has(root, v)) { last = '木にある値を入力してから、削除を押してください。'; L.update(); return; } path = []; root = remove(root, v, path); hit = null; rots = []; cmp = path.length; last = '削除： ' + v + '。子が2つあるノードは<b>中順の後継</b>（右側の最小値）で置き換えます。'; L.update(); });
    L.button('明確', function () { root = null; path = []; hit = null; rots = []; totalRot = 0; last = 'none'; L.update(); });
    function has(n, v) { while (n) { if (n.v === v) return true; n = v < n.v ? n.l : n.r; } return false; }
    [50, 30, 70, 20, 40, 60, 80].forEach(function (v) { root = insert(root, v, avl.value, { rot: [] }, []); });
    var oN = L.out('ノード数'), oH = L.out('高さ'), oI = L.out('最小の高さ'), oC = L.out(avlMode ? '回転数（合計）' : '比較回数');
    var lastAvl = avl.value;
    L.on(function () {
      if (avlMode && avl.value !== lastAvl) {
        lastAvl = avl.value; var vals = []; (function w(n) { if (!n) return; w(n.l); vals.push(n.v); w(n.r); })(root);
        root = null; totalRot = 0; path = []; last = avl.value ? '平衡オン：ソート済みの値を挿入して、回転が形を直すのを見ましょう。' : '平衡オフ：これは単なる二分探索木です。';
        /* rebuild by reinserting in sorted order, so the difference shows immediately */
        vals.forEach(function (v) { var lg = { rot: [] }; root = insert(root, v, avl.value, lg, []); totalRot += lg.rot.length; });
      }
      clear(g);
      drawTree(L, g, root, {
        top: 40, bottom: 300, path: path,
        style: function (n) { return n.v === hit ? { f: L.color('green'), fo: 0.3, s: L.color('green'), sw: 3 } : path.indexOf(n.v) !== -1 ? { f: L.color('amber'), fo: 0.25, s: L.color('amber'), sw: 2.5 } : {}; },
        badge: avlMode ? function (n) { var b = bf(n); return { t: (b > 0 ? '+' : '') + b, c: Math.abs(b) > 1 ? L.color('red') : 'var(--muted)' }; } : null
      });
      var n = count(root), h = root ? root.h : 0, best = Math.ceil(Math.log2(n + 1));
      oN.set(String(n)); oH.set(String(h), h > best + 1 ? 'bad' : h === best ? 'good' : ''); oI.set(String(best));
      oC.set(avlMode ? String(totalRot) : String(cmp));
      if (avlMode) T(L, g, 790, 18, '小さい数字＝平衡係数（左の高さ − 右の高さ）', { a: 'end', size: 14, c: 'var(--muted)', w: 500 });
      L.say(last !== 'none' ? last : avlMode ? 'すべてのノードは、平衡係数を−1から+1の間に保ちます。平衡をオンにして1…7を順に挿入し、次にオフにします。' : '小さい値は<b>左</b>、大きい値は<b>右</b>へ行きます。値を検索すると、琥珀色の経路が行ったすべての比較を示します。');
    });
  }
  LABS['bst'] = {
    title: '自分だけの二分探索木を育てよう',
    goal: '値を入力してEnterを押し、検索や削除をしましょう。次に1…7を順に挿入して、高さを見てみましょう。',
    h: 340,
    build: function (L) { treeLab(L, false); }
  };
  LABS['avl'] = {
    title: '木を偏らせて、回転して戻るのを見よう',
    goal: '平衡をオンにして1…7を順に挿入し、次にオフにします。好きな値を入力して、LR / RLのケースを起こしてみましょう。',
    h: 340,
    build: function (L) { treeLab(L, true); }
  };

  /* ================= Hash map ================= */
  LABS['hash-map'] = {
    title: 'ハッシュ関数を選んで、バケットを見よう',
    goal: '質の悪いハッシュに切り替えて、チェインが伸びるのを見ましょう。バケット数を変え、キーを検索してみましょう。',
    h: 340,
    build: function (L) {
      var g = L.svg('g'), keys = ['fig', 'kiwi', 'lime', 'plum', 'pear', 'apple', 'mango', 'grape', 'lemon', 'melon'], look = null, msg = null;
      var hf = L.select({ label: 'ハッシュ関数', options: [['good', 'FNV-1a（ビットを混ぜる）'], ['len', '単語の長さ'], ['first', '先頭の文字']], value: 'good' });
      var mS = L.slider({ label: 'バケット数 m', min: 3, max: 12, value: 7 });
      var addI = input(L, 'キーを追加（Enter）', '', function (v, el) { v = v.toLowerCase().replace(/[^a-z]/g, '').slice(0, 6); if (!v) return; if (keys.indexOf(v) === -1 && keys.length < 20) keys.push(v); look = v; el.value = ''; msg = '追加：「' + v + '”.'; L.update(); }, '例：peach');
      var lookI = input(L, 'キーを検索（Enter）', '', function (v) { look = v.toLowerCase().replace(/[^a-z]/g, ''); msg = null; L.update(); }, '例：lemon');
      L.button('さらに5個追加', function () { ['date', 'peach', 'guava', 'olive', 'berry', 'cocoa', 'yam', 'okra'].forEach(function (k) { if (keys.indexOf(k) === -1 && keys.length < 15) keys.push(k); }); L.update(); });
      L.button('リセット', function () { keys = keys.slice(0, 10); look = null; msg = null; L.update(); });
      var oLF = L.out('負荷係数 n/m'), oMax = L.out('最長のチェイン'), oAvg = L.out('平均探索回数（ヒット）'), oLk = L.out('検索');
      void addI; void lookI;
      function h(k, m) {
        if (hf.value === 'len') return k.length % m;
        if (hf.value === 'first') return (k.charCodeAt(0) - 97) % m;
        var s = 2166136261; for (var i = 0; i < k.length; i++) { s ^= k.charCodeAt(i); s = Math.imul(s, 16777619) >>> 0; } return s % m;
      }
      L.on(function () {
        clear(g);
        var m = mS.value, b = []; for (var k = 0; k < m; k++) b.push([]);
        keys.forEach(function (k2) { b[h(k2, m)].push(k2); });
        var cw = Math.min(90, 740 / m), x0 = 400 - cw * m / 2, maxC = 0, probes = 0;
        b.forEach(function (c) { maxC = Math.max(maxC, c.length); c.forEach(function (_, i) { probes += i + 1; }); });
        var lb = look ? h(look, m) : -1, lpos = look ? b[lb].indexOf(look) : -1;
        b.forEach(function (chain, k) {
          var x = x0 + k * cw, hot = k === lb;
          R(L, g, x + 3, 20, cw - 6, 34, { f: hot ? L.color('purple') : 'var(--surface-2)', fo: hot ? 0.25 : 1, s: hot ? L.color('purple') : 'var(--line-strong)', rx: 6 });
          T(L, g, x + cw / 2, 37, '[' + k + ']', { size: 15, w: 800, mono: true });
          var rowH = Math.min(30, 270 / Math.max(maxC, 1));
          chain.forEach(function (key, i) {
            var y = 64 + i * rowH, walked = hot && (lpos < 0 || i <= lpos), found = hot && i === lpos;
            if (i === 0) Ln(L, g, x + cw / 2, 54, x + cw / 2, y, { c: 'var(--line-strong)', w: 1.5 });
            R(L, g, x + 5, y, cw - 10, rowH - 4, { f: found ? L.color('green') : walked ? L.color('amber') : palette(L, k), fo: found ? 0.35 : walked ? 0.3 : 0.14, s: found ? L.color('green') : walked ? L.color('amber') : palette(L, k), rx: 5 });
            T(L, g, x + cw / 2, y + (rowH - 4) / 2, key, { size: rowH < 22 ? 13 : 15, w: 700 });
          });
        });
        var n = keys.length;
        oLF.set((n / m).toFixed(2), n / m > 1.5 ? 'warn' : '');
        oMax.set(String(maxC), maxC > Math.ceil(n / m) + 1 ? 'bad' : 'good');
        oAvg.set((probes / Math.max(1, n)).toFixed(2));
        if (look) oLk.set(lpos >= 0 ? 'バケット ' + lb + ', ' + (lpos + 1) + ' 回の探査' + (lpos ? '' : '') : 'なし · ' + b[lb].length + ' 回の探査', lpos >= 0 ? 'good' : 'warn');
        else oLk.set('–');
        if (msg) L.say(msg + ' ハッシュ先はバケット<b>' + h(look, m) + '</b>.');
        else if (look) L.say('hash(「' + look + '」) mod ' + m + ' = <b>' + lb + '</b>。そのバケットへ直接ジャンプし、そのチェーンだけをたどります — ' + (lpos >= 0 ? (lpos + 1) + ' 回の比較です' + (lpos ? '' : '') + '。' : '' + b[lb].length + ' 件すべてを調べてから「なし」と報告します。'));
        else if (hf.value !== 'good') L.say('弱いハッシュは多くのキーを同じバケットに送ります：最長のチェーンは<b>' + maxC + '</b>なので、検索は線形探索に近づきます。');
        else L.say('良いハッシュは ' + n + ' 個のキーを ' + m + ' バケットに分散します — チェーンは短いままなので、get/putは平均<b>O(1)</b>です。実際のマップはn/mが約0.75を超えるとリサイズします。');
      });
    }
  };

  /* ================= Binary heap ================= */
  LABS['heap'] = {
    title: '挿入と取り出し：ヒープが自分で修復する',
    goal: '値を挿入し、先頭を取り出します。木と配列の両方で、上方シフトと下方シフトを見ましょう。',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), a = [4, 9, 7, 15, 12, 10, 20], r = L.rand(5), moved = [], swaps = 0, msg = null;
      var kind = L.select({ label: 'ヒープの種類', options: [['min', '最小ヒープ'], ['max', '最大ヒープ']], value: 'min' });
      var inp = input(L, '値（Enterで挿入）', '', function (v, el) { var n = parseInt(v, 10); if (!isNaN(n)) { push(Math.max(1, Math.min(99, n))); el.value = ''; } }, 'e.g. 3');
      var better = function (x, y) { return kind.value === 'min' ? x < y : x > y; };
      function push(v) {
        if (a.length >= 15) { msg = 'このデモは15個までです。'; L.update(); return; }
        a.push(v); var i = a.length - 1; moved = [i]; swaps = 0;
        while (i > 0) { var p = (i - 1) >> 1; if (better(a[i], a[p])) { var t = a[i]; a[i] = a[p]; a[p] = t; i = p; moved.push(i); swaps++; } else break; }
        msg = '挿入： ' + v + ' を末尾に入れてから<b>上へ移動（sift up）</b>しました。交換回数： ' + swaps + ' 回' + (swaps === 1 ? '' : '') + ' — 最大でも木の高さ、O(log n)です。';
        L.update();
      }
      L.button('ランダムに挿入', function () { push(1 + Math.floor(r() * 99)); }, { primary: true });
      L.button('先頭を取り出す', function () {
        if (!a.length) { msg = 'ヒープは空です。'; L.update(); return; }
        var top = a[0], last = a.pop(); swaps = 0; moved = [];
        if (a.length) {
          a[0] = last; var i = 0; moved = [0];
          for (;;) { var l = 2 * i + 1, rr = 2 * i + 2, b = i; if (l < a.length && better(a[l], a[b])) b = l; if (rr < a.length && better(a[rr], a[b])) b = rr; if (b === i) break; var t = a[i]; a[i] = a[b]; a[b] = t; i = b; moved.push(i); swaps++; }
        }
        msg = '削除： ' + (kind.value === 'min' ? '最小' : '最大') + ' (' + top + '）。最後の要素が根へ移り、<b>下へ移動（sift down）</b>しました。交換回数： ' + swaps + ' 回' + (swaps === 1 ? '' : '') + '。';
        L.update();
      });
      L.button('リセット', function () { a = [4, 9, 7, 15, 12, 10, 20]; kind.set('min'); lastKind = 'min'; moved = []; msg = null; L.update(); });
      var oS = L.out('サイズ'), oT = L.out('先頭'), oH = L.out('高さ'), oW = L.out('スワップ数（直前の操作）');
      void inp;
      var lastKind = kind.value;
      L.on(function () {
        if (kind.value !== lastKind) {
          lastKind = kind.value; var src = a.slice(); a = []; src.forEach(function (v) { a.push(v); var i = a.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (better(a[i], a[p])) { var t = a[i]; a[i] = a[p]; a[p] = t; i = p; } else break; } });
          moved = []; msg = '再構築： ' + kind.value + 'ヒープ。根にあるのは ' + (kind.value === 'min' ? '最小' : '最大') + ' 値です。';
        }
        clear(g);
        var n = a.length, levels = n ? Math.floor(Math.log2(n)) + 1 : 0;
        var pos = function (i) { var d = Math.floor(Math.log2(i + 1)), k = i - (Math.pow(2, d) - 1), cnt = Math.pow(2, d); return [40 + (k + 0.5) * 720 / cnt, 36 + d * 58]; };
        for (var i = 1; i < n; i++) { var p = pos(i), q = pos((i - 1) >> 1); Ln(L, g, q[0], q[1], p[0], p[1], { c: moved.indexOf(i) !== -1 && moved.indexOf((i - 1) >> 1) !== -1 ? L.color('amber') : 'var(--line-strong)', w: moved.indexOf(i) !== -1 && moved.indexOf((i - 1) >> 1) !== -1 ? 4 : 2 }); }
        for (var j = 0; j < n; j++) {
          var pp = pos(j), mv = moved.indexOf(j) !== -1, last = mv && moved[moved.length - 1] === j;
          Circ(L, g, pp[0], pp[1], 19, { f: last ? L.color('green') : mv ? L.color('amber') : j === 0 ? L.color('purple') : 'var(--surface)', fo: last || mv || j === 0 ? 0.28 : 1, s: last ? L.color('green') : mv ? L.color('amber') : j === 0 ? L.color('purple') : 'var(--line-strong)', sw: mv || j === 0 ? 2.8 : 2 });
          T(L, g, pp[0], pp[1], String(a[j]), { size: 15, w: 800, mono: true });
        }
        /* the backing array */
        var cw = Math.min(48, 740 / 15), x0 = 400 - cw * 15 / 2, y = 280;
        T(L, g, x0, y - 14, '配列として格納：iの子は2i+1と2i+2', { a: 'start', size: 14, c: 'var(--muted)', w: 600 });
        for (var k = 0; k < 15; k++) {
          var used = k < n, mv2 = moved.indexOf(k) !== -1;
          R(L, g, x0 + k * cw + 2, y, cw - 4, 36, { f: mv2 ? L.color('amber') : used ? 'var(--surface)' : 'var(--surface-2)', fo: mv2 ? 0.28 : 1, s: mv2 ? L.color('amber') : used ? 'var(--line-strong)' : 'var(--line)', dash: used ? '' : '4 4', rx: 5 });
          if (used) T(L, g, x0 + k * cw + cw / 2, y + 18, String(a[k]), { size: 14, w: 700, mono: true });
          T(L, g, x0 + k * cw + cw / 2, y + 50, String(k), { size: 14, c: 'var(--muted)', mono: true, w: 500 });
        }
        oS.set(n + ' / 15'); oT.set(n ? String(a[0]) : '–', 'good'); oH.set(String(levels)); oW.set(String(swaps));
        L.say(msg || 'どの親も子より ' + (kind.value === 'min' ? '小さい' : '大きい') + ' ので、 ' + (kind.value === 'min' ? '最小値' : '最大値') + ' は常に根（紫）にあります — O(1)で読めます。');
      });
    }
  };

  /* ================= Trie ================= */
  LABS['trie'] = {
    title: 'トライを作って、プレフィックスをオートコンプリートしよう',
    goal: 'プレフィックスを入力すると、経路とすべての補完候補が表示されます。自分の単語も追加してみましょう。',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), words = ['car', 'cart', 'care', 'cat', 'dog', 'dot', 'do'], msg = null;
      var pre = input(L, '検索するプレフィックス（リアルタイム）', 'ca', function () {}, '例：do');
      pre.addEventListener('input', function () { msg = null; L.update(); });
      input(L, '単語を追加（Enter）', '', function (v, el) { v = v.toLowerCase().replace(/[^a-z]/g, '').slice(0, 7); if (!v) return; if (words.indexOf(v) === -1) { if (words.length >= 14) { msg = 'このデモは14語までです。'; } else { words.push(v); msg = '追加：「' + v + '」 — まだ共有されていない文字だけが新しいノードになりました。'; } } el.value = ''; L.update(); }, '例：cast');
      L.button('リセット', function () { words = ['car', 'cart', 'care', 'cat', 'dog', 'dot', 'do']; msg = null; L.update(); });
      var oW = L.out('単語数'), oN = L.out('ノード数'), oL = L.out('入力した文字数'), oM = L.out('補完候補');
      function build() {
        var root = { ch: '', kids: {}, end: false };
        words.forEach(function (w) { var n = root; for (var i = 0; i < w.length; i++) { var c = w[i]; if (!n.kids[c]) n.kids[c] = { ch: c, kids: {}, end: false }; n = n.kids[c]; } n.end = true; });
        return root;
      }
      L.on(function () {
        clear(g);
        var root = build(), p = pre.value.toLowerCase().replace(/[^a-z]/g, '');
        /* layout: leaves get consecutive x slots */
        var leaves = 0, nodes = [], depth = 0;
        (function lay(n, d) {
          n.d = d; depth = Math.max(depth, d); nodes.push(n);
          var ks = Object.keys(n.kids).sort();
          if (!ks.length) { n.x = leaves++; return; }
          ks.forEach(function (k) { lay(n.kids[k], d + 1); });
          n.x = (n.kids[ks[0]].x + n.kids[ks[ks.length - 1]].x) / 2;
        })(root, 0);
        var sp = Math.min(70, 720 / Math.max(1, leaves)), x0 = 400 - sp * (leaves - 1) / 2, row = Math.min(54, 290 / Math.max(1, depth));
        var X = function (n) { return x0 + n.x * sp; }, Y = function (n) { return 30 + n.d * row; };
        /* the prefix path */
        var path = [root], n = root, ok = true;
        for (var i = 0; i < p.length; i++) { n = n.kids[p[i]]; if (!n) { ok = false; break; } path.push(n); }
        var sub = [];
        if (ok) (function col(m) { sub.push(m); Object.keys(m.kids).forEach(function (k) { col(m.kids[k]); }); })(path[path.length - 1]);
        nodes.forEach(function (m) { Object.keys(m.kids).forEach(function (k) { var c = m.kids[k], on = path.indexOf(c) !== -1, s2 = p && ok && sub.indexOf(c) !== -1 && c !== path[path.length - 1]; Ln(L, g, X(m), Y(m), X(c), Y(c), { c: on ? L.color('amber') : s2 ? L.color('green') : 'var(--line-strong)', w: on ? 4.5 : s2 ? 3 : 2 }); }); });
        nodes.forEach(function (m) {
          var on = path.indexOf(m) !== -1 && m !== root, s2 = p && ok && sub.indexOf(m) !== -1 && !on;
          var col = on ? L.color('amber') : s2 ? L.color('green') : null;
          Circ(L, g, X(m), Y(m), m === root ? 10 : 16, { f: col || 'var(--surface)', fo: col ? 0.28 : 1, s: col || 'var(--line-strong)', sw: m.end ? 4 : 2 });
          if (m !== root) T(L, g, X(m), Y(m), m.ch, { size: 16, w: 800, mono: true });
        });
        var found = [];
        if (ok) (function words2(m, s) { if (m.end) found.push(s); Object.keys(m.kids).sort().forEach(function (k) { words2(m.kids[k], s + k); }); })(path[path.length - 1], p);
        var letters = words.reduce(function (s, w) { return s + w.length; }, 0);
        oW.set(String(words.length)); oN.set(String(nodes.length - 1)); oL.set(String(letters)); oM.set(p ? (ok ? String(found.length) : '0') : '–', p ? (found.length ? 'good' : 'bad') : '');
        T(L, g, 780, 340, '太い輪＝単語の終端', { a: 'end', size: 14, c: 'var(--muted)', w: 500 });
        if (msg) L.say(msg + ' ノード数： ' + (nodes.length - 1) + ' · ' + letters + ' 文字分。');
        else if (!p) L.say('共通の接頭辞は<b>1回</b>だけ保存されます： ' + words.length + ' 語、 ' + letters + ' 文字なのに、ノードはわずか ' + (nodes.length - 1) + ' 個です。接頭辞を入力してみましょう。');
        else if (!ok) L.say('「' + p + '」の経路はありません — たどれたのは ' + (path.length - 1) + ' 文字' + (path.length === 2 ? '' : '') + 'までなので、この接頭辞で始まる単語はありません。コストは辞書の大きさではなく、接頭辞の長さです。');
        else L.say('“' + p + '」は<b>' + p.length + '</b>ステップ（黄）かかりました。その下（緑）がすべて補完候補です：<b>' + (found.join(', ') || 'none') + '</b>.');
      });
    }
  };
})();
