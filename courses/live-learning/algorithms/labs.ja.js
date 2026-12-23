/* Algorithms track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Everything on stage is computed live from what the learner types, taps or drags. */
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

  /* ---------- small local toolkit (inline styles beat the stage's default text CSS) ---------- */
  function T(L, p, x, y, s, o) {
    o = o || {};
    var t = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'middle', 'dominant-baseline': 'central' }, p);
    t.textContent = s;
    t.setAttribute('style', 'font-size:' + (o.size || 16) + 'px;font-weight:' + (o.w || 600) + ';fill:' + (o.c || 'var(--text)') +
      (o.mono ? ';font-family:var(--mono)' : '') + (o.op != null ? ';opacity:' + o.op : ''));
    return t;
  }
  function R(L, p, x, y, w, h, o) {
    o = o || {};
    var r = L.svg('rect', { x: x, y: y, width: Math.max(0, w), height: Math.max(0, h), rx: o.rx == null ? 8 : o.rx }, p);
    r.setAttribute('style', 'fill:' + (o.f || 'var(--surface)') + ';stroke:' + (o.s || 'var(--line-strong)') + ';stroke-width:' + (o.sw == null ? 1.5 : o.sw) +
      (o.fo != null ? ';fill-opacity:' + o.fo : '') + (o.op != null ? ';opacity:' + o.op : ''));
    return r;
  }
  function Ln(L, p, x1, y1, x2, y2, o) {
    o = o || {};
    var l = L.svg('line', { x1: x1, y1: y1, x2: x2, y2: y2 }, p);
    l.setAttribute('style', 'stroke:' + (o.c || 'var(--line-strong)') + ';stroke-width:' + (o.w || 2) + (o.dash ? ';stroke-dasharray:' + o.dash : '') + (o.op != null ? ';opacity:' + o.op : ''));
    return l;
  }
  function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function input(L, label, value, onGo) {
    var w = document.createElement('label'); w.className = 'lab-f';
    w.innerHTML = '<span class="lab-l"><span>' + label + '</span></span>';
    var i = document.createElement('input'); i.type = 'text'; i.className = 'lb-in'; i.value = value; i.spellcheck = false;
    i.setAttribute('aria-label', label.replace(/<[^>]+>/g, ''));
    w.appendChild(i); L.panel.appendChild(w);
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); onGo(i.value); } });
    i.addEventListener('change', function () { onGo(i.value); });
    return i;
  }
  function parseNums(s, max, lo, hi) {
    return String(s).split(/[^0-9]+/).filter(Boolean).map(Number)
      .map(function (v) { return Math.max(lo, Math.min(hi, v)); }).slice(0, max);
  }
  /* runs step() every interval() seconds while .on */
  function runner(L, step, interval, done) {
    var st = { on: false, acc: 0 };
    L.loop(function (dt) {
      if (!st.on) return;
      st.acc += dt;
      var iv = interval();
      while (st.acc >= iv && st.on) {
        st.acc -= iv;
        if (step() === false) { st.on = false; if (done) done(); }
      }
    });
    return st;
  }
  var fmt = function (v) { return Math.round(v).toLocaleString('en-US'); };

  /* ================= Linear search ================= */
  LABS['linear-search'] = {
    title: '目的の値を選んで、比較回数を数えよう',
    goal: '箱をタップすると、その値を探します。配列を大きくしてから、存在しない値も試してみましょう。',
    h: 300,
    build: function (L) {
      var seed = 7, arr = [], target = null, i = -1, found = -1, done = false;
      var g = L.svg('g');
      var nS = L.slider({ label: '配列のサイズn', min: 5, max: 14, value: 10 });
      var oCmp = L.out('比較回数'), oPos = L.out('見つかったインデックス'), oWorst = L.out('最悪の場合'), oAvg = L.out('平均（見つかる場合）');
      function make() {
        var r = L.rand(seed), pool = [];
        for (var v = 1; v < 100; v++) pool.push(v);
        for (var k = pool.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), t = pool[k]; pool[k] = pool[j]; pool[j] = t; }
        arr = pool.slice(0, nS.value); target = null; i = -1; found = -1; done = false; run.on = false;
      }
      var run = runner(L, function () {
        i++;
        if (i >= arr.length) { done = true; i = arr.length - 1; L.update(); return false; }
        if (arr[i] === target) { found = i; done = true; L.update(); return false; }
        L.update();
      }, function () { return 0.45; });
      function start(t) { target = t; i = -1; found = -1; done = false; run.acc = 0.3; run.on = true; L.update(); }
      L.button('存在しない値を探す', function () {
        var m = 1; while (arr.indexOf(m) !== -1) m++;
        start(m);
      }, { primary: true });
      L.button('シャッフル', function () { seed++; make(); L.update(); });
      var lastN = nS.value;
      L.on(function () {
        if (nS.value !== lastN) { lastN = nS.value; make(); }
        clear(g);
        var n = arr.length, cw = Math.min(62, 720 / n), x0 = 400 - cw * n / 2, y = 130;
        T(L, g, 400, 40, target == null ? '箱をタップして目的の値を選ぶ' : '目標 = ' + target, { size: 20, w: 800, c: target == null ? 'var(--muted)' : L.color('purple') });
        arr.forEach(function (v, k) {
          var st = { f: 'var(--surface)', s: 'var(--line-strong)' };
          if (k < i || (k === i && found !== k && done)) st = { f: 'var(--surface-2)', s: 'var(--line)' };
          if (k === i && !done) st = { f: L.color('amber'), s: L.color('amber'), fo: 0.25 };
          if (k === found) st = { f: L.color('green'), s: L.color('green'), fo: 0.25, sw: 3 };
          var r = R(L, g, x0 + k * cw + 3, y, cw - 6, 60, { f: st.f, s: st.s, fo: st.fo, sw: st.sw || 1.5 });
          T(L, g, x0 + k * cw + cw / 2, y + 30, String(v), { size: 19, w: 700, mono: true, op: k < i && k !== found ? 0.45 : 1 });
          T(L, g, x0 + k * cw + cw / 2, y + 78, String(k), { size: 14, c: 'var(--muted)', w: 500, mono: true });
          r.style.cursor = 'pointer';
          r.addEventListener('pointerdown', function (e) { e.stopPropagation(); start(v); });
          llKey(r, 'ls' + k, '検索する値 ' + v, function () { start(v); });
        });
        if (i >= 0) {
          var px = x0 + i * cw + cw / 2;
          L.svg('path', { d: 'M' + (px - 9) + ' ' + (y - 22) + ' L' + (px + 9) + ' ' + (y - 22) + ' L' + px + ' ' + (y - 8) + 'Z', style: 'fill:' + L.color('amber') }, g);
        }
        var cmp = i + 1;
        oCmp.set(target == null ? '–' : String(cmp));
        oPos.set(found >= 0 ? String(found) : done ? '見つからない' : '–', found >= 0 ? 'good' : done ? 'bad' : '');
        oWorst.set(n + ' 回'); oAvg.set('≈ ' + ((n + 1) / 2).toFixed(1));
        T(L, g, 400, 262, '確認済み ' + Math.max(0, cmp) + ' / ' + n, { size: 15, c: 'var(--muted)' });
        if (target == null) L.say('1回の比較で見るのは<b>1つ</b>の要素です。左寄りの箱と、右寄りの箱を順にタップしてみましょう。コストは目的の値の位置で決まります。');
        else if (!done) L.say('インデックス <b>' + i + '</b> を確認中： ' + arr[i] + ' ＝ ' + target + '?');
        else if (found >= 0) L.say('発見しました。比較回数 <b>' + cmp + '</b> 回' + (cmp > 1 ? '' : '') + '。見つかる場合の平均は約 n/2 = ' + (n / 2) + '回です。n が2倍なら作業も2倍：<b>O(n)</b>。');
        else L.say('配列にないので、<b>' + n + '</b> 個すべてを確認する必要がありました。見つからないときは常に最悪ケースで、比較は <b>n</b> 回です。');
      });
      make();
    }
  };

  /* ================= Binary search ================= */
  LABS['binary-search'] = {
    title: '探索範囲を自分で半分にしよう',
    goal: '箱をタップしてその値を探します（または「存在しない値」ボタンを使います）。そのあと「想定するn」を10億までドラッグします。',
    h: 320,
    build: function (L) {
      var arr = [], target = null, lo = 0, hi = -1, mid = -1, cmp = 0, found = -1, done = false, trail = [];
      var g = L.svg('g');
      var nS = L.slider({ label: '配列のサイズn', min: 7, max: 31, value: 15 });
      var bigS = L.slider({ label: '想定するn ＝', min: 1, max: 9, value: 6, fmt: function (e) { return '10^' + e; } });
      var oCmp = L.out('比較回数'), oMax = L.out('最大回数 ⌈log₂(n+1)⌉'), oLin = L.out('線形探索の場合'), oBig = L.out('大きなnでの比較：二分探索と線形探索');
      function make() {
        var r = L.rand(nS.value * 13), v = 2; arr = [];
        for (var k = 0; k < nS.value; k++) { arr.push(v); v += 1 + Math.floor(r() * 3); }
        target = null; done = false; found = -1; lo = 0; hi = arr.length - 1; mid = -1; cmp = 0; trail = []; run.on = false;
      }
      var run = runner(L, function () {
        if (lo > hi) { done = true; mid = -1; L.update(); return false; }
        mid = (lo + hi) >> 1; cmp++; trail.push(arr[mid]);
        if (arr[mid] === target) { found = mid; done = true; L.update(); return false; }
        L.update();
        /* the discard happens on the next tick so the learner sees the comparison first */
        if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;
      }, function () { return 0.9; });
      function start(t) { target = t; lo = 0; hi = arr.length - 1; mid = -1; cmp = 0; found = -1; done = false; trail = []; run.acc = 0.6; run.on = true; L.update(); }
      L.button('存在しない値を探す', function () {
        var m = arr[Math.floor(arr.length * 0.7)] + 1; if (arr.indexOf(m) !== -1) m = arr[arr.length - 1] + 1;
        start(m);
      }, { primary: true });
      var lastN = nS.value;
      L.on(function () {
        if (nS.value !== lastN) { lastN = nS.value; make(); }
        clear(g);
        var n = arr.length, cw = 720 / Math.max(n, 12), x0 = 400 - cw * n / 2, y = 120;
        T(L, g, 400, 34, target == null ? 'ソート済みの配列：箱をタップして目的の値を選ぶ' : '目標 = ' + target + (trail.length ? '   ·   確認済み ' + trail.join(' → ') : ''), { size: 18, w: 700, c: target == null ? 'var(--muted)' : L.color('purple') });
        arr.forEach(function (v, k) {
          var out = target != null && (k < lo || k > hi) && k !== found;
          var st = out ? { f: 'var(--surface-2)', s: 'var(--line)' } : { f: 'var(--surface)', s: 'var(--line-strong)' };
          if (k === mid && !done) st = { f: L.color('amber'), s: L.color('amber'), fo: 0.3, sw: 2.5 };
          if (k === found) st = { f: L.color('green'), s: L.color('green'), fo: 0.3, sw: 3 };
          var r = R(L, g, x0 + k * cw + 2, y, cw - 4, 54, { f: st.f, s: st.s, fo: st.fo, sw: st.sw, rx: 6 });
          T(L, g, x0 + k * cw + cw / 2, y + 27, String(v), { size: cw < 30 ? 14 : 17, w: 700, mono: true, op: out ? 0.35 : 1 });
          r.style.cursor = 'pointer';
          r.addEventListener('pointerdown', function (e) { e.stopPropagation(); start(v); });
          llKey(r, 'bs' + k, '検索する値 ' + v, function () { start(v); });
        });
        if (target != null && !done || found >= 0) {
          var lab = function (k, s, c, dy) { if (k < 0 || k >= n) return; T(L, g, x0 + k * cw + cw / 2, y + 76 + dy, s, { size: 15, w: 800, c: c }); };
          if (!done) { lab(lo, 'lo', L.color('blue'), 0); lab(hi, 'hi', L.color('blue'), lo === hi ? 22 : 0); }
          if (mid >= 0) lab(mid, 'mid', L.color('amber'), (mid === lo || mid === hi) ? 44 : 22);
        }
        var maxC = Math.ceil(Math.log2(n + 1)), e = bigS.value, N = Math.pow(10, e);
        oCmp.set(target == null ? '–' : String(cmp), found >= 0 ? 'good' : done ? 'bad' : '');
        oMax.set(String(maxC));
        oLin.set(target == null ? '–' : (found >= 0 ? (found + 1) : n) + ' 回');
        oBig.set(Math.ceil(Math.log2(N + 1)) + ' vs ' + fmt(N));
        T(L, g, 400, 270, 'n = 10^' + e + ':  二分探索は ' + Math.ceil(Math.log2(N + 1)) + ' 回の比較で済みます。線形探索は最大 ' + fmt(N), { size: 15, c: 'var(--muted)', w: 600 });
        if (target == null) L.say('<b>中央</b>との比較のたびに、残りの半分を捨てます。目的の値を選んで、灰色の領域が広がる様子を見ましょう。');
        else if (!done) L.say('中央は <b>' + (mid >= 0 ? arr[mid] : '?') + '</b>. ' + (mid >= 0 ? (arr[mid] < target ? arr[mid] + ' &lt; ' + target + '。よって左半分をすべて捨てます。' : arr[mid] > target ? arr[mid] + ' &gt; ' + target + '。よって右半分をすべて捨てます。' : '') : ''));
        else if (found >= 0) L.say('発見しました。比較回数 <b>' + cmp + '</b> 回' + (cmp > 1 ? '' : '') + ' ― 最大でも ' + maxC + ' 回（n = ' + n + '）。n が2倍になっても増えるのは<b>1</b>ステップだけ：O(log n)。');
        else L.say('lo が hi を越えたので、 ' + target + ' はないと分かりました。比較はわずか <b>' + cmp + '</b> 回で済みました。全件なら ' + n + '.');
      });
      make();
    }
  };

  /* ================= shared sort visualiser (bubble & quick) ================= */
  function presets(kind, n, seed, L) {
    var r = L.rand(seed), a = [];
    for (var k = 0; k < n; k++) a.push(5 + Math.floor(r() * 95));
    if (kind === 'sorted' || kind === 'nearly' || kind === 'reversed') a.sort(function (x, y) { return x - y; });
    if (kind === 'reversed') a.reverse();
    if (kind === 'nearly') { for (var s = 0; s < 2; s++) { var i = Math.floor(r() * (n - 1)), t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }
    return a;
  }
  function sortLab(L, cfg) {
    var base = [], frames = [], fi = 0, seed = 3;
    var g = L.svg('g');
    var extra = cfg.extra ? cfg.extra(L) : null;
    var inp = input(L, '数値を入力（カンマ区切り、最大 ' + cfg.max + ')', '', function (v) {
      var a = parseNums(v, cfg.max, 1, 99); if (a.length >= 2) { base = a; rebuild(); }
    });
    L.button('ランダム', function () { seed++; base = presets('random', cfg.n, seed, L); rebuild(); });
    L.button('ほぼソート済み', function () { seed++; base = presets('nearly', cfg.n, seed, L); rebuild(); });
    L.button('逆順', function () { base = presets('reversed', cfg.n, seed, L); rebuild(); });
    if (cfg.sortedBtn) L.button('ソート済み', function () { base = presets('sorted', cfg.n, seed, L); rebuild(); });
    var spd = L.slider({ label: '速度（ステップ／秒）', min: 1, max: 30, value: 5 });
    var playB = L.button('▶ 再生', function () { if (fi >= frames.length - 1) fi = 0; run.on = !run.on; paintBtn(); }, { primary: true });
    L.button('ステップ関数', function () { run.on = false; if (fi < frames.length - 1) fi++; paintBtn(); L.update(); });
    L.button('リセット', function () { run.on = false; fi = 0; paintBtn(); L.update(); });
    var outs = cfg.outs.map(function (o) { return L.out(o); });
    function paintBtn() { playB.innerHTML = run.on ? '❚❚ 一時停止' : '▶ 再生'; }
    var run = runner(L, function () { if (fi >= frames.length - 1) return false; fi++; L.update(); }, function () { return 1 / spd.value; }, paintBtn);
    function rebuild() {
      inp.value = base.join(', ');
      frames = cfg.trace(base, extra ? extra.value : null, L); fi = 0; run.on = false; paintBtn(); L.update();
    }
    var lastExtra = extra ? extra.value : null;
    L.on(function () {
      if (extra && extra.value !== lastExtra) { lastExtra = extra.value; frames = cfg.trace(base, extra.value, L); fi = 0; run.on = false; paintBtn(); }
      clear(g);
      var f = frames[fi], n = f.a.length, bw = Math.min(56, 720 / n), x0 = 400 - bw * n / 2, yb = 292;
      if (f.range) {
        R(L, g, x0 + f.range[0] * bw, 34, (f.range[1] - f.range[0] + 1) * bw, yb - 30, { f: L.color('blue'), s: 'none', fo: 0.07, rx: 6, sw: 0 });
      }
      f.a.forEach(function (v, k) {
        var c = f.fin && f.fin[k] ? L.color('green') : 'var(--line-strong)';
        if (f.hl && f.hl[k]) c = L.color(f.hl[k]);
        var h = v / 100 * 220;
        R(L, g, x0 + k * bw + 3, yb - h, bw - 6, h, { f: c, s: 'none', sw: 0, rx: 4 });
        if (bw >= 26) T(L, g, x0 + k * bw + bw / 2, yb - h - 12, String(v), { size: 14, w: 700, mono: true });
      });
      Ln(L, g, 30, yb + 1, 770, yb + 1, { c: 'var(--muted)', w: 1.5 });
      T(L, g, 400, yb + 22, f.msg || '', { size: 15, c: 'var(--muted)', w: 600 });
      cfg.report(f, outs, base, frames, fi);
    });
    base = presets('random', cfg.n, seed, L); rebuild();
  }

  /* ================= Bubble sort ================= */
  function bubbleTrace(arr, early) {
    var a = arr.slice(), n = a.length, F = [], cmp = 0, swp = 0, pass = 0;
    var fin = function (from) { var f = []; for (var k = 0; k < n; k++) f.push(k >= from); return f; };
    F.push({ a: a.slice(), fin: fin(n), cmp: 0, swp: 0, pass: 0, msg: '再生またはステップを押してください' });
    for (var i = 0; i < n - 1; i++) {
      pass++; var sw = false;
      for (var j = 0; j < n - 1 - i; j++) {
        cmp++;
        var hl = {}; hl[j] = 'amber'; hl[j + 1] = 'amber';
        F.push({ a: a.slice(), hl: hl, fin: fin(n - i), cmp: cmp, swp: swp, pass: pass, msg: 'パス ' + pass + '：比較 ' + a[j] + ' と ' + a[j + 1] });
        if (a[j] > a[j + 1]) {
          var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swp++; sw = true;
          var h2 = {}; h2[j] = 'red'; h2[j + 1] = 'red';
          F.push({ a: a.slice(), hl: h2, fin: fin(n - i), cmp: cmp, swp: swp, pass: pass, msg: '交換 → ' + a[j] + ', ' + a[j + 1] });
        }
      }
      if (early && !sw) { F.push({ a: a.slice(), fin: fin(0), cmp: cmp, swp: swp, pass: pass, early: true, msg: 'パス ' + pass + ' で交換なし → 整列済みなので早期終了' }); return F; }
    }
    F.push({ a: a.slice(), fin: fin(0), cmp: cmp, swp: swp, pass: pass, msg: 'sorted' });
    return F;
  }
  LABS['bubble-sort'] = {
    title: '自分の数でバブルソートしよう',
    goal: '数を入力するかプリセットを選んで、再生します。「ほぼソート済み」を、早期終了ありとなしで比べましょう。',
    h: 330,
    build: function (L) {
      sortLab(L, {
        n: 10, max: 16,
        extra: function (L) { return L.check({ label: '入れ替えがないパスで早期終了する', value: true }); },
        trace: function (a, early) { return bubbleTrace(a, early); },
        outs: ['比較回数', '入れ替え回数', 'パス数', '最悪の場合 n(n−1)/2'],
        report: function (f, o, base, F, fi) {
          var n = base.length, worst = n * (n - 1) / 2, last = fi === F.length - 1, end = F[F.length - 1];
          o[0].set(String(f.cmp)); o[1].set(String(f.swp)); o[2].set(String(f.pass)); o[3].set(String(worst));
          if (!last) L.say('各パスは左から右へ進み、順序が逆の隣り合う要素を入れ替えます。未ソート部分で最大の値が末尾へ<b>浮かび上がります</b>（緑）。');
          else if (end.early) L.say('完了しました。比較回数 <b>' + end.cmp + '</b> 回（最悪なら ' + worst + '回）。交換のないパスがあれば、リストが整列済みだと証明できます。最良ケースは O(n) です。');
          else L.say('完了：比較 <b>' + end.cmp + '</b> 回、交換 ' + end.swp + ' 回。交換回数 = 順序が逆のペアの数なので、逆順のリストが最悪ケースです：O(n²)。');
        }
      });
    }
  };

  /* ================= Quick sort ================= */
  function quickTrace(arr, rule, L) {
    var a = arr.slice(), n = a.length, F = [], cmp = 0, swp = 0, fin = a.map(function () { return false; }), r = L.rand(11), depth = 0, maxD = 0;
    var snap = function (hl, range, msg) { F.push({ a: a.slice(), hl: hl, fin: fin.slice(), cmp: cmp, swp: swp, range: range, msg: msg, maxD: maxD }); };
    var sw = function (i, j) { if (i !== j) { var t = a[i]; a[i] = a[j]; a[j] = t; swp++; } };
    snap({}, null, '再生またはステップを押してください');
    function qs(lo, hi) {
      if (lo > hi) return;
      if (lo === hi) { fin[lo] = true; return; }
      depth++; maxD = Math.max(maxD, depth);
      var p = hi;
      if (rule === 'first') p = lo;
      else if (rule === 'middle') p = (lo + hi) >> 1;
      else if (rule === 'random') p = lo + Math.floor(r() * (hi - lo + 1));
      else if (rule === 'median3') {
        var m = (lo + hi) >> 1, c = [[a[lo], lo], [a[m], m], [a[hi], hi]].sort(function (x, y) { return x[0] - y[0]; });
        p = c[1][1];
      }
      sw(p, hi);
      var pv = a[hi], i = lo, h0 = {}; h0[hi] = 'purple';
      snap(h0, [lo, hi], 'pivot = ' + pv + ' （範囲の末尾へ移動）');
      for (var j = lo; j < hi; j++) {
        cmp++;
        var h = {}; h[hi] = 'purple'; h[j] = 'amber';
        snap(h, [lo, hi], '比較 ' + a[j] + ' < ピボット ' + pv + '?  ' + (a[j] < pv ? 'はい → 左へ移動' : 'いいえ'));
        if (a[j] < pv) { sw(i, j); i++; }
      }
      sw(i, hi); fin[i] = true;
      var h3 = {}; h3[i] = 'purple';
      snap(h3, [lo, hi], 'ピボット ' + pv + ' が最終位置に着地、インデックス ' + i);
      qs(lo, i - 1); qs(i + 1, hi);
      depth--;
    }
    qs(0, n - 1);
    for (var k = 0; k < n; k++) fin[k] = true;
    snap({}, null, 'sorted');
    return F;
  }
  LABS['quick-sort'] = {
    title: 'ピボットを選んで、クイックソートを崩そう',
    goal: '最後の要素をピボットにして「ソート済み」の入力を試し、同じ入力で3値の中央値に切り替えてみましょう。',
    h: 330,
    build: function (L) {
      sortLab(L, {
        n: 14, max: 24, sortedBtn: true,
        extra: function (L) { return L.select({ label: 'ピボットの選び方', options: [['last', '最後'], ['first', '最初'], ['middle', '中央'], ['median3', '3値の中央値'], ['random', 'ランダム']], value: 'last' }); },
        trace: function (a, rule, L) { return quickTrace(a, rule, L); },
        outs: ['比較回数', '入れ替え回数', '再帰の深さ', 'n·log₂n  vs  n²/2'],
        report: function (f, o, base, F, fi) {
          var n = base.length, nl = Math.round(n * Math.log2(n)), end = F[F.length - 1];
          o[0].set(String(f.cmp)); o[1].set(String(f.swp)); o[2].set(String(f.maxD));
          o[3].set(nl + ' vs ' + Math.round(n * n / 2));
          if (fi < F.length - 1) { L.say('紫色が<b>ピボット</b>です。それより小さいものは左へ移されます。色付きの範囲が、いまパーティション中の部分です。'); return; }
          var bad = end.cmp > n * n / 2 * 0.8;
          o[0].set(String(end.cmp), bad ? 'bad' : 'good');
          L.say(bad ? '痛い：比較 <b>' + end.cmp + '</b> 回。ピボットが常に最小値か最大値だったので、分割ごとに1つしか減りませんでした。O(n²) で、再帰の深さは ' + end.maxD + '.'
            : '<b>' + end.cmp + '</b> 回の比較で、n·log₂n ≈ ' + nl + 'に近い値です。良いピボットは範囲をほぼ半分に分けるので、深さは ≈ log₂n（' + end.maxD + ' ）のままです。');
        }
      });
    }
  };

  /* ================= Merge sort race ================= */
  function mergeTrace(arr) {
    var a = arr.slice(), F = [], cmp = 0;
    F.push({ a: a.slice(), cmp: 0 });
    function ms(lo, hi) {
      if (hi - lo < 1) return;
      var mid = (lo + hi) >> 1; ms(lo, mid); ms(mid + 1, hi);
      var t = [], i = lo, j = mid + 1;
      while (i <= mid && j <= hi) { cmp++; t.push(a[i] <= a[j] ? a[i++] : a[j++]); }
      while (i <= mid) t.push(a[i++]);
      while (j <= hi) t.push(a[j++]);
      for (var k = 0; k < t.length; k++) { a[lo + k] = t[k]; var h = {}; h[lo + k] = 1; F.push({ a: a.slice(), cmp: cmp, hl: h, range: [lo, hi] }); }
    }
    ms(0, a.length - 1);
    return F;
  }
  LABS['merge-sort'] = {
    title: 'マージソートとバブルソートを競争させよう',
    goal: '同じ数、1ステップあたりの速度も同じです。nを増やして、差が爆発する様子を見ましょう。',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), mF = [], bF = [], mi = 0, bi = 0, seed = 5;
      var nS = L.slider({ label: '要素数n', min: 8, max: 64, value: 24 });
      var kind = L.select({ label: '入力', options: [['random', 'ランダム'], ['nearly', 'ほぼソート済み'], ['reversed', '逆順']], value: 'random' });
      var spd = L.slider({ label: '速度（ステップ／秒）', min: 5, max: 200, value: 40 });
      var playB = L.button('▶ 競争を開始', function () { if (mi >= mF.length - 1 && bi >= bF.length - 1) { mi = 0; bi = 0; } run.on = !run.on; paint(); }, { primary: true });
      L.button('新しい数', function () { seed++; build(); });
      var oM = L.out('マージ：比較回数'), oB = L.out('バブル：比較回数'), oMs = L.out('マージ：ステップ数'), oBs = L.out('バブル：ステップ数');
      function paint() { playB.innerHTML = run.on ? '❚❚ 一時停止' : '▶ 競争を開始'; }
      var run = runner(L, function () {
        var more = false;
        if (mi < mF.length - 1) { mi++; more = true; }
        if (bi < bF.length - 1) { bi++; more = true; }
        L.update(); return more ? undefined : false;
      }, function () { return 1 / spd.value; }, paint);
      var key = '';
      function build() {
        var a = presets(kind.value, nS.value, seed, L);
        mF = mergeTrace(a); bF = bubbleTrace(a, true); mi = 0; bi = 0; run.on = false; paint(); L.update();
      }
      function panel(y, label, f, col, done) {
        var n = f.a.length, bw = 720 / n, x0 = 40, h = 120;
        T(L, g, 40, y + 10, label, { a: 'start', size: 16, w: 800, c: col });
        if (done) T(L, g, 760, y + 10, '✓ 整列済み', { a: 'end', size: 16, w: 800, c: L.color('green') });
        f.a.forEach(function (v, k) {
          var hh = v / 100 * h, c = done ? L.color('green') : f.hl && f.hl[k] ? L.color('amber') : col;
          R(L, g, x0 + k * bw + 1, y + 28 + h - hh, Math.max(2, bw - 2), hh, { f: c, s: 'none', sw: 0, rx: 2, fo: done || (f.hl && f.hl[k]) ? 1 : 0.75 });
        });
      }
      L.on(function () {
        var k2 = nS.value + kind.value;
        if (k2 !== key) { key = k2; build(); return; }
        clear(g);
        var m = mF[mi], b = bF[bi];
        panel(14, 'マージソート O(n log n)', m, L.color('blue'), mi === mF.length - 1);
        panel(190, 'バブルソート O(n²)', b, L.color('purple'), bi === bF.length - 1);
        oM.set(fmt(m.cmp)); oB.set(fmt(b.cmp)); oMs.set(fmt(mi)); oBs.set(fmt(bi));
        var n = nS.value, mEnd = mF[mF.length - 1].cmp, bEnd = bF[bF.length - 1].cmp;
        if (mi === mF.length - 1 && bi < bF.length - 1) L.say('マージソートは完了しました。バブルソートはまだ残り <b>' + fmt(bF.length - 1 - bi) + '</b> ステップです。');
        else if (mi === mF.length - 1) L.say('n = ' + n + 'の最終結果：マージ <b>' + fmt(mEnd) + '</b> 回の比較、バブル <b>' + fmt(bEnd) + '</b> (' + (bEnd / Math.max(1, mEnd)).toFixed(1) + '倍）。n を2倍にすると、差もおよそ2倍になります。');
        else L.say('マージソートは要素が1個になるまで分割し、そのあとソート済みの半分同士を<b>マージ</b>します（琥珀色＝いま書き込んだ要素）。バブルソートは、隣り合う要素の入れ替えだけを行います。');
      });
    }
  };

  /* ================= Recursion: the call stack ================= */
  LABS['recursion'] = {
    title: 'コールスタックが積み上がり、戻っていく様子を見よう',
    goal: 'nを選んでfactorial(n)を実行します。そのあと基底ケースをオフにして、もう一度実行してみましょう。',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), states = [], si = 0, LIMIT = 8;
      var nS = L.slider({ label: 'factorial(n)のn', min: 1, max: 8, value: 4 });
      var base = L.check({ label: '基底ケース：if (n == 1) return 1', value: true });
      var spd = L.slider({ label: '速度（ステップ／秒）', min: 1, max: 8, value: 2 });
      var playB = L.button('▶ 実行', function () { if (si >= states.length - 1) si = 0; run.on = !run.on; paint(); }, { primary: true });
      L.button('ステップ関数', function () { run.on = false; if (si < states.length - 1) si++; paint(); L.update(); });
      var oD = L.out('スタックの深さ'), oMax = L.out('最大深度'), oR = L.out('結果'), oCalls = L.out('呼び出し回数');
      function paint() { playB.innerHTML = run.on ? '❚❚ 一時停止' : '▶ 実行'; }
      var run = runner(L, function () { if (si >= states.length - 1) return false; si++; L.update(); }, function () { return 1 / spd.value; }, paint);
      function build() {
        var n = nS.value, hasBase = base.value, stack = [], log = [], calls = 0, S = [];
        var push = function (msg, extra) { S.push({ stack: stack.map(function (f) { return { k: f.k, v: f.v }; }), log: log.slice(-6), calls: calls, msg: msg, overflow: extra === 'of', res: extra && extra.res }); };
        push('準備完了：factorial(' + n + ')');
        var overflow = false;
        function f(k) {
          calls++;
          stack.push({ k: k });
          log.push('呼び出し factorial(' + k + ')');
          if (stack.length > LIMIT) { overflow = true; log.push('StackOverflowError!'); push('基底ケースなし：呼び出しが止まらない', 'of'); return 0; }
          push('factorial(' + k + ') が呼ばれて待機');
          if (hasBase && k === 1) {
            stack[stack.length - 1].v = 1; log.push('factorial(1) = 1   （基底ケース）'); push('基底ケースに到達：これ以上呼ばずに1を返す');
            stack.pop(); return 1;
          }
          var sub = f(k - 1);
          if (overflow) return 0;
          var v = k * sub; stack[stack.length - 1].v = v;
          log.push('factorial(' + k + ') = ' + k + ' × ' + sub + ' = ' + v);
          push('戻り値 ' + k + ' × ' + sub + ' = ' + v + ' を呼び出し元へ');
          stack.pop();
          return v;
        }
        var r = f(n);
        if (!overflow) push('スタックが空：factorial(' + n + ') = ' + r, { res: r });
        states = S; si = 0; run.on = false; paint(); L.update();
      }
      var key = '';
      L.on(function () {
        var k2 = nS.value + '|' + base.value;
        if (k2 !== key) { key = k2; build(); return; }
        clear(g);
        var s = states[si], maxD = 0;
        states.forEach(function (x) { maxD = Math.max(maxD, x.stack.length); });
        R(L, g, 30, 20, 350, 324, { f: 'var(--surface-2)', s: 'var(--line)', fo: 0.5 });
        T(L, g, 46, 36, 'コールスタック', { a: 'start', size: 14, c: 'var(--muted)', w: 700 });
        s.stack.forEach(function (fr, k) {
          var y = 340 - (k + 1) * 32, top = k === s.stack.length - 1, over = k >= LIMIT;
          var col = over ? L.color('red') : fr.v != null ? L.color('green') : top ? L.color('amber') : L.color('blue');
          R(L, g, 48, y, 314, 28, { f: col, s: col, fo: top ? 0.3 : 0.14, sw: top ? 2.5 : 1.5 });
          T(L, g, 62, y + 14, 'factorial(' + fr.k + ')', { a: 'start', size: 16, w: 700, mono: true });
          T(L, g, 348, y + 14, fr.v != null ? '= ' + fr.v : '待機中…', { a: 'end', size: 15, w: 600, c: fr.v != null ? L.color('green') : 'var(--muted)' });
        });
        if (s.overflow) {
          R(L, g, 420, 20, 350, 50, { f: L.color('red'), s: L.color('red'), fo: 0.15 });
          T(L, g, 595, 45, 'StackOverflowError', { size: 19, w: 800, c: L.color('red') });
        }
        T(L, g, 420, s.overflow ? 96 : 38, '何が起きたか', { a: 'start', size: 14, c: 'var(--muted)', w: 700 });
        s.log.forEach(function (line, k) {
          T(L, g, 420, (s.overflow ? 124 : 66) + k * 30, line, { a: 'start', size: 15, w: k === s.log.length - 1 ? 800 : 500, mono: true, c: /Overflow/.test(line) ? L.color('red') : 'var(--text)' });
        });
        oD.set(String(s.stack.length), s.overflow ? 'bad' : ''); oMax.set(String(maxD));
        var end = states[states.length - 1];
        oR.set(si === states.length - 1 ? (end.overflow ? 'クラッシュ' : String(end.res)) : '–', si === states.length - 1 ? (end.overflow ? 'bad' : 'good') : '');
        oCalls.set(String(s.calls));
        if (si === 0) L.say(base.value ? '各呼び出しには<b>スタックフレーム</b>が必要で、小さい呼び出しが戻るのを待ちます。実行を押してください。' : '基底ケースをオフにしました。今度は何が呼び出しを止めるのでしょうか？');
        else if (s.overflow) L.say('基底ケースがないと、n は 1、0、−1 … と減り続け、呼び出しのたびにメモリが尽きるまでフレームが増えます。実際の JVM は数千フレームで諦めます。');
        else L.say(s.msg + '。スタックの深さは <b>' + s.stack.length + '</b> です。再帰の深さ n は、メモリ上に n 個のフレームがあることを意味します。');
      });
    }
  };

  /* ================= BFS on a grid ================= */
  LABS['bfs'] = {
    title: '壁を描いて、BFSに最短経路を見つけさせよう',
    goal: 'グリッド上をドラッグして壁を描き、実行します。同じ迷路でDFSに切り替えて、経路を比べましょう。',
    h: 360,
    build: function (L) {
      var C = 20, Rw = 9, S = 36, X0 = 40, Y0 = 18;
      var wall = [], start = [1, 4], goal = [18, 4], order = [], dist = {}, prev = {}, path = [], shown = 0, done = false;
      for (var k = 0; k < C * Rw; k++) wall.push(false);
      [[6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [12, 3], [12, 4], [12, 5], [12, 6], [12, 7], [12, 8]].forEach(function (p) { wall[p[1] * C + p[0]] = true; });
      var g = L.svg('g');
      var mode = L.select({ label: 'ドラッグで描く', options: [['wall', '壁'], ['erase', '消す'], ['start', 'スタート'], ['goal', 'ゴール']], value: 'wall' });
      var algo = L.select({ label: 'アルゴリズム', options: [['bfs', 'BFS（キュー）'], ['dfs', 'DFS（スタック）']], value: 'bfs' });
      var spd = L.slider({ label: '速度（セル／秒）', min: 5, max: 120, value: 30 });
      var playB = L.button('▶ 実行', function () { compute(); shown = 0; done = false; run.on = true; paint(); }, { primary: true });
      L.button('壁を消去', function () { wall = wall.map(function () { return false; }); reset(); });
      L.button('ランダム迷路', function () { var r = L.rand(Date.now() % 1000); wall = wall.map(function () { return r() < 0.28; }); wall[start[1] * C + start[0]] = false; wall[goal[1] * C + goal[0]] = false; reset(); });
      var oV = L.out('探索したセル'), oP = L.out('経路の長さ'), oF = L.out('最大フロンティア'), oS = L.out('理論上の最短');
      function paint() { playB.innerHTML = run.on ? '実行中…' : '▶ 実行'; }
      var run = runner(L, function () { shown = Math.min(order.length, shown + 1); L.update(); if (shown >= order.length) { done = true; return false; } }, function () { return 1 / spd.value; }, paint);
      var idx = function (x, y) { return y * C + x; };
      function search(kind) {
        var s = idx(start[0], start[1]), gl = idx(goal[0], goal[1]), seen = {}, pv = {}, ord = [], d = {}, fr = [s], maxF = 1;
        seen[s] = true; d[s] = 0;
        while (fr.length) {
          var u = kind === 'bfs' ? fr.shift() : fr.pop();
          ord.push(u);
          if (u === gl) break;
          var ux = u % C, uy = Math.floor(u / C);
          [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (dd) {
            var x = ux + dd[0], y = uy + dd[1];
            if (x < 0 || y < 0 || x >= C || y >= Rw) return;
            var v = idx(x, y);
            if (wall[v] || seen[v]) return;
            seen[v] = true; pv[v] = u; d[v] = d[u] + 1; fr.push(v);
          });
          maxF = Math.max(maxF, fr.length);
        }
        var p = [];
        if (seen[gl]) { for (var c = gl; c !== undefined; c = pv[c]) p.unshift(c); }
        return { order: ord, dist: d, prev: pv, path: p, maxF: maxF };
      }
      var res = null, best = null;
      function compute() { res = search(algo.value); best = search('bfs'); order = res.order; dist = res.dist; path = res.path; }
      function reset() { run.on = false; paint(); compute(); shown = 0; done = false; L.update(); }
      var lastAlgo = algo.value;
      var painting = false;
      function paintAt(x, y) {
        var cx = Math.floor((x - X0) / S), cy = Math.floor((y - Y0) / S);
        if (cx < 0 || cy < 0 || cx >= C || cy >= Rw) return;
        var v = idx(cx, cy), m = mode.value;
        if (m === 'start' || m === 'goal') {
          if (wall[v] || (m === 'start' && v === idx(goal[0], goal[1])) || (m === 'goal' && v === idx(start[0], start[1]))) return;
          if (m === 'start') start = [cx, cy]; else goal = [cx, cy];
        } else {
          if (v === idx(start[0], start[1]) || v === idx(goal[0], goal[1])) return;
          wall[v] = m === 'wall';
        }
        reset();
      }
      L.stage.addEventListener('pointerdown', function (e) { painting = true; L.stage.setPointerCapture(e.pointerId); var p = L.point(e); paintAt(p[0], p[1]); });
      L.stage.addEventListener('pointermove', function (e) { if (!painting) return; var p = L.point(e); paintAt(p[0], p[1]); });
      var stop = function () { painting = false; };
      L.stage.addEventListener('pointerup', stop); L.stage.addEventListener('pointercancel', stop);
      /* keyboard: the engine's crosshair (arrows + Enter) paints one cell; pointer painting is handled above */
      L.click(function (x, y, e) { if (e && e.type === 'keydown') paintAt(x, y); });
      L.stage.style.cursor = 'crosshair';
      L.on(function () {
        if (algo.value !== lastAlgo) { lastAlgo = algo.value; reset(); return; }
        if (!res) compute();
        clear(g);
        var vis = {}, maxD = 1;
        for (var k = 0; k < shown; k++) { vis[order[k]] = true; maxD = Math.max(maxD, dist[order[k]]); }
        var onPath = {};
        if (done) path.forEach(function (c) { onPath[c] = true; });
        for (var y = 0; y < Rw; y++) for (var x = 0; x < C; x++) {
          var v = idx(x, y), f = 'var(--surface)', fo = 1, s = 'var(--line)';
          if (wall[v]) { f = 'var(--text)'; fo = 0.82; }
          else if (onPath[v]) { f = L.color('green'); fo = 0.9; }
          else if (vis[v]) { f = L.color(algo.value === 'bfs' ? 'blue' : 'purple'); fo = 0.15 + 0.5 * (1 - dist[v] / (maxD + 1)); }
          R(L, g, X0 + x * S + 1, Y0 + y * S + 1, S - 2, S - 2, { f: f, fo: fo, s: s, sw: 1, rx: 5 });
          if (vis[v] && !wall[v] && !onPath[v] && algo.value === 'bfs' && shown < 400) T(L, g, X0 + x * S + S / 2, Y0 + y * S + S / 2, String(dist[v]), { size: 14, w: 600, c: 'var(--text)', op: 0.75 });
        }
        var mark = function (p, s, c) {
          R(L, g, X0 + p[0] * S + 3, Y0 + p[1] * S + 3, S - 6, S - 6, { f: c, s: c, rx: 8 });
          T(L, g, X0 + p[0] * S + S / 2, Y0 + p[1] * S + S / 2, s, { size: 16, w: 800, c: '#fff' });
        };
        mark(start, 'S', L.color('red')); mark(goal, 'G', L.color('teal'));
        oV.set(String(shown)); oF.set(String(res.maxF));
        oP.set(done ? (path.length ? String(path.length - 1) : '経路なし') : '–', done ? (path.length && path.length === best.path.length ? 'good' : 'warn') : '');
        oS.set(best.path.length ? String(best.path.length - 1) + ' ステップ' : '到達不能');
        if (!done && shown === 0) L.say('BFSは<b>キュー</b>からセルを取り出すので、距離1のセルをすべて終えてから2、次に3…と、波紋のように広がります。実行を押してください。');
        else if (!done) L.say('探索中… 数字は各セルの S からの距離です。 ' + (algo.value === 'dfs' ? 'DFS はスタックを使うので、まず1本の通路を奥まで進みます。' : '波紋は遠いセルより先に近いセルへ届きます。'));
        else if (!path.length) L.say('壁で G が S から切り離されています。探索は到達できるセルをすべて調べて止まりました。');
        else if (algo.value === 'bfs') L.say('BFS は <b>' + (path.length - 1) + '</b> ステップで G に到達しました。距離 d を終えるまで距離 d+1 を見ないので、最短が保証されます。');
        else L.say('DFS が見つけた経路は <b>' + (path.length - 1) + '</b> ステップ。最短は ' + (best.path.length - 1) + 'です。DFS が見つけるのは<i>ある</i>経路で、最短とは限りません。');
      });
      compute();
    }
  };

  /* ================= Dijkstra ================= */
  LABS['dijkstra'] = {
    title: '道路の重みを変えて、経路が変わる様子を見よう',
    goal: '重みの円をタップしてその道路を選び、スライダーをドラッグします。目的地も好きなものを選べます。',
    h: 360,
    build: function (L) {
      var N = ['A', 'B', 'C', 'D', 'E', 'F'];
      var P = [[80, 180], [270, 70], [270, 290], [500, 70], [500, 290], [710, 180]];
      var E = [[0, 1, 4], [0, 2, 2], [1, 2, 1], [1, 3, 5], [2, 3, 8], [2, 4, 10], [3, 4, 2], [3, 5, 6], [4, 5, 3]];
      var sel = 4, g = L.svg('g');
      var dst = L.select({ label: '目的地', options: [[1, 'B'], [2, 'C'], [3, 'D'], [4, 'E'], [5, 'F']], value: 5 });
      var wS = L.slider({ label: '選択した道路の重み', min: 1, max: 15, value: E[sel][2] });
      var oD = L.out('最短距離'), oP = L.out('経路'), oO = L.out('確定順'), oSel = L.out('選択した道路');
      wS.input.addEventListener('input', function () { E[sel][2] = wS.value; });
      L.button('重みをリセット', function () { [4, 2, 1, 5, 8, 10, 2, 6, 3].forEach(function (w, k) { E[k][2] = w; }); wS.set(E[sel][2]); L.update(); });
      function solve() {
        var d = N.map(function () { return Infinity; }), pv = N.map(function () { return -1; }), done = N.map(function () { return false; }), ord = [];
        d[0] = 0;
        for (var it = 0; it < N.length; it++) {
          var u = -1;
          for (var k = 0; k < N.length; k++) if (!done[k] && (u < 0 || d[k] < d[u])) u = k;
          if (u < 0 || d[u] === Infinity) break;
          done[u] = true; ord.push(u);
          E.forEach(function (e) {
            var v = e[0] === u ? e[1] : e[1] === u ? e[0] : -1;
            if (v >= 0 && d[u] + e[2] < d[v]) { d[v] = d[u] + e[2]; pv[v] = u; }
          });
        }
        return { d: d, pv: pv, ord: ord };
      }
      var lastRoute = '';
      L.on(function () {
        clear(g);
        var s = solve(), t = +dst.value, route = [];
        for (var c = t; c >= 0; c = s.pv[c]) route.unshift(c);
        var onRoute = {}, inTree = {};
        for (var k = 1; k < route.length; k++) onRoute[Math.min(route[k - 1], route[k]) + '-' + Math.max(route[k - 1], route[k])] = true;
        N.forEach(function (_, v) { if (s.pv[v] >= 0) inTree[Math.min(v, s.pv[v]) + '-' + Math.max(v, s.pv[v])] = true; });
        E.forEach(function (e, k) {
          var key = Math.min(e[0], e[1]) + '-' + Math.max(e[0], e[1]), a = P[e[0]], b = P[e[1]];
          Ln(L, g, a[0], a[1], b[0], b[1], { c: onRoute[key] ? L.color('green') : inTree[key] ? L.color('blue') : 'var(--line-strong)', w: onRoute[key] ? 7 : inTree[key] ? 3.5 : 2.5, dash: inTree[key] || onRoute[key] ? '' : '6 6' });
        });
        E.forEach(function (e, k) {
          var a = P[e[0]], b = P[e[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          if (k === 2) mx += 0; /* B–C is vertical */
          var c = L.svg('circle', { cx: mx, cy: my, r: 17 }, g);
          c.setAttribute('style', 'fill:var(--surface);stroke:' + (k === sel ? L.color('amber') : 'var(--line-strong)') + ';stroke-width:' + (k === sel ? 4 : 1.5) + ';cursor:pointer');
          T(L, g, mx, my, String(e[2]), { size: 16, w: 800, mono: true }).style.pointerEvents = 'none';
          c.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); sel = k; wS.set(e[2]); L.update(); });
          llKey(c, 'ed' + k, '重みの辺を選択 ' + e[2], function () { sel = k; wS.set(e[2]); L.update(); });
        });
        N.forEach(function (n, v) {
          var p = P[v], on = route.indexOf(v) !== -1;
          var c = L.svg('circle', { cx: p[0], cy: p[1], r: 26 }, g);
          c.setAttribute('style', 'fill:' + (v === 0 ? L.color('red') : v === t ? L.color('teal') : on ? L.color('green') : 'var(--surface)') + ';stroke:' + (on || v === 0 ? 'none' : 'var(--line-strong)') + ';stroke-width:2');
          T(L, g, p[0], p[1], n, { size: 19, w: 800, c: v === 0 || v === t || on ? '#fff' : 'var(--text)' });
          T(L, g, p[0], p[1] + (p[1] > 180 ? 44 : -44), '距離 ' + (s.d[v] === Infinity ? '∞' : s.d[v]), { size: 15, w: 700, c: L.color('blue') });
        });
        var ed = E[sel];
        oSel.set(N[ed[0]] + '–' + N[ed[1]] + ' = ' + ed[2]);
        oD.set(String(s.d[t]), 'good');
        var rs = route.map(function (v) { return N[v]; }).join('→');
        oP.set(rs);
        oO.set(s.ord.map(function (v) { return N[v]; }).join(' '));
        var changed = lastRoute && lastRoute !== rs;
        lastRoute = rs;
        L.say((changed ? '<b>ルートが変わりました！</b> ' : '') + 'A から ' + N[t] + ' までのコストは <b>' + s.d[t] + '</b>、経路は ' + rs + '。青い道が最短経路木です。Dijkstra は近いノードから順に確定しました： ' + s.ord.map(function (v) { return N[v] + ' (' + s.d[v] + ')'; }).join(', ') + '.');
      });
    }
  };

  /* ================= Dynamic programming: Fibonacci ================= */
  LABS['dynamic-programming'] = {
    title: 'fib(n)は、実際に何回呼び出しを行いますか？',
    goal: 'nをドラッグして、単純な再帰とメモ化を比べます。そのあと、テーブルをボトムアップで埋めましょう。',
    h: 360,
    build: function (L) {
      var g = L.svg('g'), filled = 0;
      var nS = L.slider({ label: 'n', min: 2, max: 40, value: 12 });
      var memo = L.check({ label: 'メモ表を使う', value: false });
      var playB = L.button('▶ テーブルをボトムアップで埋める', function () { filled = 0; run.on = true; }, { primary: true });
      var oF = L.out('fib(n)'), oN = L.out('単純な呼び出し'), oM = L.out('メモ化の呼び出し'), oT = L.out('単純再帰の時間 @ 1呼び出し1 µs');
      var F = [0, 1]; for (var k = 2; k <= 42; k++) F.push(F[k - 1] + F[k - 2]);
      var naive = function (n) { return 2 * F[n + 1] - 1; };
      var memoC = function (n) { return 2 * n - 1; };
      var run = runner(L, function () { filled++; L.update(); if (filled > Math.min(nS.value, 15)) return false; }, function () { return 0.28; });
      var human = function (us) {
        var s = us / 1e6;
        if (s < 1e-3) return Math.round(us) + ' µs';
        if (s < 1) return (s * 1e3).toFixed(1) + ' ms';
        if (s < 120) return s.toFixed(1) + ' s';
        if (s < 7200) return (s / 60).toFixed(1) + ' 分';
        if (s < 172800) return (s / 3600).toFixed(1) + ' h';
        return (s / 86400).toFixed(1) + ' 日';
      };
      var lastN = nS.value;
      L.on(function () {
        if (nS.value !== lastN) { lastN = nS.value; filled = 0; run.on = false; }
        clear(g);
        var n = nS.value, show = Math.min(n, 15), cw = 720 / 16;
        T(L, g, 40, 18, 'メモ表 fib[i]', { a: 'start', size: 14, w: 700, c: 'var(--muted)' });
        for (var i = 0; i <= show; i++) {
          var on = run.on || filled ? i < filled : memo.value;
          var hot = run.on && i === filled - 1;
          R(L, g, 40 + i * cw + 2, 32, cw - 4, 42, { f: hot ? L.color('amber') : on ? L.color('green') : 'var(--surface)', fo: hot ? 0.35 : on ? 0.18 : 1, s: hot ? L.color('amber') : 'var(--line-strong)', rx: 6 });
          T(L, g, 40 + i * cw + cw / 2, 53, on ? String(F[i]) : '?', { size: F[i] > 999 && on ? 13 : 15, w: 700, mono: true, c: on ? 'var(--text)' : 'var(--muted)' });
          T(L, g, 40 + i * cw + cw / 2, 88, String(i), { size: 14, w: 500, mono: true, c: 'var(--muted)' });
        }
        if (n > 15) T(L, g, 770, 53, '…', { size: 18, w: 800 });
        /* log-scale chart of calls for n = 2..40 */
        var cx0 = 80, cx1 = 760, cy0 = 332, cy1 = 140, maxLog = 9;
        var px = function (k) { return cx0 + (k - 2) / 38 * (cx1 - cx0); }, py = function (c) { return cy0 - Math.log10(Math.max(1, c)) / maxLog * (cy0 - cy1); };
        for (var e = 0; e <= maxLog; e += 3) {
          Ln(L, g, cx0, py(Math.pow(10, e)), cx1, py(Math.pow(10, e)), { c: 'var(--line)', w: 1 });
          T(L, g, cx0 - 8, py(Math.pow(10, e)), e === 0 ? '1' : '10^' + e, { a: 'end', size: 14, w: 500, c: 'var(--muted)' });
        }
        T(L, g, cx0, 118, '関数呼び出し回数（対数スケール）', { a: 'start', size: 14, w: 700, c: 'var(--muted)' });
        var dN = '', dM = '';
        for (var k2 = 2; k2 <= 40; k2++) { dN += (dN ? ' L' : 'M') + px(k2).toFixed(1) + ' ' + py(naive(k2)).toFixed(1); dM += (dM ? ' L' : 'M') + px(k2).toFixed(1) + ' ' + py(memoC(k2)).toFixed(1); }
        L.svg('path', { d: dN, style: 'fill:none;stroke:' + L.color('red') + ';stroke-width:' + (memo.value ? 2 : 3.5) + ';opacity:' + (memo.value ? 0.45 : 1) }, g);
        L.svg('path', { d: dM, style: 'fill:none;stroke:' + L.color('green') + ';stroke-width:' + (memo.value ? 3.5 : 2) + ';opacity:' + (memo.value ? 1 : 0.6) }, g);
        Ln(L, g, px(n), cy1, px(n), cy0, { c: 'var(--muted)', w: 1.5, dash: '4 4' });
        [[naive(n), 'red'], [memoC(n), 'green']].forEach(function (p) {
          var c = L.svg('circle', { cx: px(n), cy: py(p[0]), r: 9 }, g);
          c.setAttribute('style', 'fill:' + L.color(p[1]) + ';stroke:var(--surface);stroke-width:3');
        });
        T(L, g, Math.min(px(n) + 14, 640), py(naive(n)) - 2, 'メモなし ' + fmt(naive(n)), { a: 'start', size: 15, w: 800, c: L.color('red') });
        T(L, g, Math.min(px(n) + 14, 640), py(memoC(n)) - 16, 'メモあり ' + memoC(n), { a: 'start', size: 15, w: 800, c: L.color('green') });
        T(L, g, cx1, cy0 + 18, 'n →', { a: 'end', size: 14, c: 'var(--muted)' });
        oF.set(fmt(F[n])); oN.set(fmt(naive(n)), memo.value ? '' : 'bad'); oM.set(String(memoC(n)), memo.value ? 'good' : '');
        oT.set(human(naive(n)));
        if (run.on || (filled && filled <= show)) L.say('ボトムアップ：fib[' + Math.max(0, filled - 1) + '] = fib[' + Math.max(0, filled - 2) + '] + fib[' + Math.max(0, filled - 3) + ']。各要素は、すでにある2つから<b>1回だけ</b>計算されます。');
        else if (memo.value) L.say('メモがあると各 fib(i) は1回だけ計算され、あとは参照されます：<b>' + memoC(n) + '</b> 回の呼び出し（メモなしは ' + fmt(naive(n)) + ' — ' + fmt(naive(n) / memoC(n)) + '分の1）。指数的だったものが線形になりました。');
        else L.say('素朴な再帰は同じ部分問題を何度も計算し直します：fib(' + n + ') の呼び出しは <b>' + fmt(naive(n)) + '</b> 回。n が1増えるごとに作業は約1.6倍になります。メモをオンにしましょう。');
      });
    }
  };
})();
