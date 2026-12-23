/* OOP track — hands-on live labs. Engine: LL.renderLab in assets/js/player.js.
 * Each lab runs a tiny object model in JavaScript that mirrors the lesson's Java code. */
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

  /* ======================= Class & object ======================= */
  LABS['class-object'] = {
    title: '1 つの設計図から車を作って走らせよう',
    goal: 'new Car() で車を作り、車をクリックするとそのオブジェクトだけに drive() を呼び出します。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var col = L.select({ label: '次の車の色', options: [['red', 'red'], ['blue', 'blue'], ['green', 'green'], ['amber', 'amber']], value: 'red' });
      var cars = [], msg = '<b>クラス</b>は 1 つ、オブジェクトはまだありません。<code>new Car()</code> を押してください。';
      L.button('new Car()', function () { if (cars.length < 6) { cars.push({ color: col.value, speed: 0 }); msg = 'メモリ上に新しい<b>オブジェクト</b>ができ、<code>color</code> と <code>speed</code> を自分専用に持ちます。'; } else msg = 'このデモでは車は6台までです。'; L.update(); }, { primary: true });
      L.button('明確', function () { cars = []; msg = 'オブジェクトは消えましたが、クラス（設計図）は残っています。'; L.update(); });
      var oN = L.out('オブジェクト数'), oT = L.out('合計速度');
      var C = { red: red, blue: blue, green: green, amber: amber };
      L.on(function () {
        g.innerHTML = '';
        K.R(24, 24, 190, 160, { f: purple, fo: 0.1, s: purple, sw: 2 });
        K.T(40, 52, 'class Car', { fs: 16, w: 800, mono: 1, c: purple });
        ['String color;', 'int speed;', 'void drive()'].forEach(function (l, i) { K.T(40, 84 + i * 26, l, { fs: 14, mono: 1 }); });
        K.T(119, 210, '設計図（1）', { a: 'middle', fs: 14, c: MUTED });
        cars.forEach(function (c, i) {
          var x = 250 + (i % 3) * 180, y = 24 + Math.floor(i / 3) * 140;
          K.Ln(214, 104, x, y + 60, { s: purple, sw: 1, d: '4 4', op: 0.5 });
          var box = K.R(x, y, 164, 124, { f: 'var(--surface)', s: C[c.color], sw: 2.5 });
          K.T(x + 12, y + 24, 'car' + (i + 1) + ' : Car', { fs: 14, w: 800, mono: 1 });
          K.R(x + 12, y + 36, 64, 26, { f: C[c.color], s: 'none', rx: 8 });
          K.C(x + 26, y + 64, 7, { f: '#333', sw: 0 }); K.C(x + 62, y + 64, 7, { f: '#333', sw: 0 });
          K.T(x + 12, y + 92, 'color = "' + c.color + '"', { fs: 14, mono: 1 });
          K.T(x + 12, y + 112, 'speed = ' + c.speed, { fs: 14, mono: 1, w: 700, c: c.speed ? blue : 'var(--text)' });
          K.R(x + 96, y + 36, 56, 26, { f: blue, fo: 0.15, s: blue, rx: 8 });
          K.T(x + 124, y + 54, 'drive', { a: 'middle', fs: 14, w: 700, c: blue });
          box = K.R(x, y, 164, 124, { f: 'transparent', s: 'none' });
          box.style.cursor = 'pointer';
          box.addEventListener('pointerdown', function () { c.speed += 10; msg = '<code>car' + (i + 1) + '.drive()</code> changed <b>only car' + (i + 1) + '</b>: every object keeps its own state.'; L.update(); });
          llKey(box, 'car' + i, 'car' + (i + 1) + '.drive()', function () { c.speed += 10; msg = '<code>car' + (i + 1) + '.drive()</code> で変わったのは <b>car' + (i + 1) + '</b> だけです。各オブジェクトは自分の状態を持っています。'; L.update(); });
        });
        if (!cars.length) K.T(500, 110, 'オブジェクトなし', { a: 'middle', fs: 15, c: MUTED });
        oN.set(cars.length); oT.set(cars.reduce(function (s, c) { return s + c.speed; }, 0));
        L.say(msg);
      });
    }
  };

  /* ======================= Encapsulation ======================= */
  LABS['encapsulation'] = {
    title: 'メソッドで銀行残高を守ろう',
    goal: 'メソッド経由で入金・出金したあと、残高を直接書き換えてみましょう。private をオフにすると、何が起こるかがわかります。',
    h: 300,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var amt = L.slider({ label: '金額', min: 10, max: 1000, step: 10, value: 200, fmt: function (v) { return '₹' + v; } });
      var priv = L.check({ label: 'balance は private', value: true });
      var bal = 500, log = [], msg = 'メソッドを使いましょう。変更はすべてチェックされます。';
      function add(line, ok) { log.unshift([line, ok]); log = log.slice(0, 6); }
      L.button('deposit(amt)', function () { bal += amt.value; add('deposit(' + amt.value + ')  ✓', 1); msg = 'deposit() が金額が正であることを確認してから、残高を更新しました。'; L.update(); });
      L.button('withdraw(amt)', function () {
        if (amt.value > bal) { add('withdraw(' + amt.value + ')  ✗ insufficient funds', 0); msg = 'withdraw() は<b>拒否</b>しました。メソッドが「残高をゼロ未満にしない」というルールを守っています。'; }
        else { bal -= amt.value; add('withdraw(' + amt.value + ')  ✓', 1); msg = 'メソッドが出金を許可しました。'; }
        L.update();
      });
      L.button('acct.balance = −' + '5000', function () {
        if (priv.value) { add('acct.balance = -5000  ✗ compile error: balance has private access', 0); msg = 'コンパイラがブロックします。外部のコードは private フィールドに<b>触れません</b>。'; }
        else { bal = -5000; add('acct.balance = -5000  ⚠ accepted', 0); msg = 'public フィールドなら、誰でも<b>どんな</b>値でも書き込めます。口座は −5000 になり、ルールは1つも実行されませんでした。'; }
        L.update();
      });
      L.button('リセット', function () { bal = 500; log = []; msg = '₹500 の新しい口座です。'; L.update(); });
      var oB = L.out('balance'), oV = L.out('有効な状態？');
      L.on(function () {
        g.innerHTML = '';
        K.R(24, 24, 300, 200, { f: blue, fo: 0.07, s: blue, sw: 2 });
        K.T(40, 52, 'BankAccount', { fs: 16, w: 800, mono: 1, c: blue });
        K.R(60, 74, 228, 62, { f: priv.value ? purple : amber, fo: 0.15, s: priv.value ? purple : amber, sw: 2, rx: 10 });
        K.T(74, 98, (priv.value ? '🔒 private' : '🔓 公開') + ' balance', { fs: 14, w: 700, mono: 1 });
        K.T(74, 124, '₹ ' + bal.toLocaleString(), { fs: 18, w: 800, mono: 1, c: bal < 0 ? red : green });
        K.T(40, 166, '+ deposit(amt)', { fs: 14, mono: 1, c: green }); K.T(40, 190, '+ withdraw(amt)', { fs: 14, mono: 1, c: green });
        K.T(40, 212, '+ getBalance()', { fs: 14, mono: 1, c: green });
        K.T(360, 44, '外部からの呼び出し', { fs: 15, w: 800 });
        log.forEach(function (l, i) { K.T(360, 74 + i * 26, l[0].slice(0, 46), { fs: 14, mono: 1, c: l[1] ? green : red }); });
        if (!log.length) K.T(360, 74, '（まだなし）', { fs: 14, c: MUTED });
        oB.set('₹' + bal.toLocaleString(), bal < 0 ? 'bad' : 'good'); oV.set(bal < 0 ? '壊れている' : 'はい', bal < 0 ? 'bad' : 'good');
        L.say(msg);
      });
    }
  };

  /* ======================= Inheritance: method lookup ======================= */
  LABS['inheritance'] = {
    title: 'メソッドを呼んで、Java がクラスの木をさかのぼって探す様子を見よう',
    goal: 'オブジェクトとメソッドを選びます。検索はオブジェクト自身のクラスから始まり、親へとさかのぼります。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var CL = {
        Animal: { parent: null, x: 400, y: 50, m: { eat: 'えさを噛む', sleep: 'zzz' } },
        Dog: { parent: 'Animal', x: 240, y: 160, m: { bark: 'ワン！', eat: 'ドッグフードを丸のみ' } },
        Cat: { parent: 'Animal', x: 560, y: 160, m: { meow: 'ニャー' } },
        Puppy: { parent: 'Dog', x: 240, y: 270, m: { play: 'ボールを追いかける', bark: 'キャン！' } }
      };
      var obj = L.select({ label: '作成したオブジェクト', options: [['Animal', 'new Animal()'], ['Dog', 'new Dog()'], ['Cat', 'new Cat()'], ['Puppy', 'new Puppy()']], value: 'Puppy' });
      var meth = L.select({ label: '呼び出すメソッド', options: [['eat', 'eat()'], ['sleep', 'sleep()'], ['bark', 'bark()'], ['meow', 'meow()'], ['play', 'play()']], value: 'eat' });
      var oF = L.out('見つかった場所'), oR = L.out('結果'), oS = L.out('検索したクラス');
      L.on(function () {
        g.innerHTML = '';
        var path = [], found = null;
        for (var c = obj.value; c; c = CL[c].parent) { path.push(c); if (CL[c].m[meth.value]) { found = c; break; } }
        Object.keys(CL).forEach(function (n) { var p = CL[n].parent; if (p) K.Ln(CL[n].x, CL[n].y - 24, CL[p].x, CL[p].y + 34, { s: 'var(--line-strong)', sw: 2 }); });
        Object.keys(CL).forEach(function (n) {
          var c = CL[n], on = path.indexOf(n) !== -1, hit = n === found, mine = n === obj.value;
          K.R(c.x - 90, c.y - 24, 180, 58, { f: hit ? green : on ? amber : 'var(--surface)', fo: hit || on ? 0.2 : 1, s: hit ? green : on ? amber : 'var(--line-strong)', sw: hit || on ? 3 : 1.5 });
          K.T(c.x, c.y - 2, n + (mine ? '  ← オブジェクト' : ''), { a: 'middle', fs: 15, w: 800, mono: 1 });
          K.T(c.x, c.y + 22, Object.keys(c.m).map(function (k) { return k + '()'; }).join(' '), { a: 'middle', fs: 14, mono: 1, c: MUTED });
        });
        path.forEach(function (n, i) { K.T(CL[n].x + 100, CL[n].y + 4, String(i + 1), { fs: 15, w: 800, c: amber }); });
        oF.set(found || 'どこにもない', found ? 'good' : 'bad'); oR.set(found ? sm(CL[found].m[meth.value]) : 'コンパイルエラー', found ? '' : 'bad'); oS.set(path.length);
        L.say(!found ? '<b>' + obj.value + '</b> にもその祖先にも <code>' + meth.value + '()</code> がありません。コンパイラはこの呼び出しを拒否します。'
          : found === obj.value ? '<code>' + meth.value + '()</code> が定義されている場所: <b>' + found + '</b>' + (CL[found].parent && CL[CL[found].parent].m[meth.value] ? ' — 親のバージョンを<b>オーバーライド</b>しています。' : '.')
            : '定義がないクラス: ' + path.slice(0, -1).join(', ') + '。そのため Java は <b>' + found + '</b> までさかのぼりました。子はそれを何もせずに<b>継承</b>します。');
      });
    }
  };

  /* ======================= Polymorphism ======================= */
  LABS['polymorphism'] = {
    title: '1 つのループ、多様な図形：draw() の動作はオブジェクトが決める',
    goal: 'List<Shape> に図形を追加してから、ループを実行します。ポリモーフィズムありとなしのコードを比べましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var shapes = ['Circle', 'Square'], run = -1, msg = '図形を追加してから、<b>for (Shape s : shapes) s.draw()</b> を押します。';
      ['Circle', 'Square', 'Triangle', 'Star'].forEach(function (t) { L.button('+ ' + t, function () { if (shapes.length < 7) shapes.push(t); run = -1; msg = t + ' を追加しました。ループのコードは変わりません。'; L.update(); }); });
      L.button('各要素に s.draw()', function () { run = 0; }, { primary: true });
      L.button('明確', function () { shapes = []; run = -1; L.update(); });
      var oN = L.out('形状'), oT = L.out('種類'), oP = L.out('なければ必要な if/else 分岐');
      var COL = { Circle: blue, Square: green, Triangle: amber, Star: purple };
      function shape(t, cx, cy, r, on) {
        var o = { f: COL[t], s: 'none', fo: on ? 0.9 : 0.25 };
        if (t === 'Circle') return K.C(cx, cy, r, { f: COL[t], s: 'none', sw: 0 }).setAttribute('style', 'fill:' + COL[t] + ';fill-opacity:' + o.fo);
        if (t === 'Square') return K.R(cx - r, cy - r, 2 * r, 2 * r, { f: COL[t], s: 'none', fo: o.fo, rx: 3 });
        var n = t === 'Star' ? 10 : 3, d = '';
        for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / n, rr = t === 'Star' && i % 2 ? r * 0.45 : r * 1.1; d += (i ? ' L ' : 'M ') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
        return K.P(d + ' Z', { f: COL[t], s: 'none', fo: o.fo });
      }
      function draw() {
        g.innerHTML = '';
        K.T(24, 34, 'List<Shape> shapes', { fs: 15, w: 800, mono: 1 });
        shapes.forEach(function (t, i) {
          var x = 70 + i * 104, on = run > i;
          shape(t, x, 110, 32, on);
          K.T(x, 172, t, { a: 'middle', fs: 14, w: 700, mono: 1, c: on ? COL[t] : MUTED });
          if (run >= 0 && Math.floor(run) === i) K.T(x, 64, '▼ s.draw()', { a: 'middle', fs: 14, w: 800, c: red });
        });
        var types = shapes.filter(function (t, i) { return shapes.indexOf(t) === i; });
        K.R(24, 200, 360, 104, { f: '#141a2e', s: 'none' });
        ['for (Shape s : shapes)', '    s.draw(); // 1 行、どんな型でも'].forEach(function (l, i) { K.T(40, 232 + i * 24, l, { fs: 14, mono: 1, c: '#e9eefc' }); });
        K.T(40, 290, 'ポリモーフィズムあり', { fs: 14, c: '#7fd6c4' });
        K.R(410, 200, 366, 104, { f: '#2a1414', s: 'none' });
        var lines = types.map(function (t, i) { return (i ? 'else if' : 'if') + ' (s instanceof ' + t + ') …'; });
        lines.slice(0, 3).forEach(function (l, i) { K.T(426, 228 + i * 22, l, { fs: 14, mono: 1, c: '#f4c2bd' }); });
        if (lines.length > 3) K.T(426, 294, '+ ' + (lines.length - 3) + ' 個の分岐', { fs: 14, mono: 1, c: '#f4c2bd' });
        oN.set(shapes.length); oT.set(types.length); oP.set(types.length, types.length > 2 ? 'bad' : '');
        L.say(msg);
      }
      L.on(draw);
      L.loop(function (dt) {
        if (run < 0 || run > shapes.length) return;
        run += dt * 2;
        if (run > shapes.length) { msg = '同じ呼び出し <code>s.draw()</code> でも、各オブジェクトが<b>自分の</b>バージョンを実行しました。実行時に選ばれます（動的ディスパッチ）。'; run = shapes.length + 0.01; }
        draw();
      });
    }
  };

  /* ======================= Overloading ======================= */
  LABS['overloading'] = {
    title: '引数を選んで、コンパイラがどのオーバーロードを選ぶか見よう',
    goal: '引数の型を選びます。コンパイラは完全一致を優先し、次に拡張変換（int → double）を試み、それでもだめならエラーにします。',
    h: 300,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var T = [['none', '—'], ['int', 'int'], ['double', 'double'], ['String', 'String']];
      var a1 = L.select({ label: '引数 1', options: T.slice(1), value: 'int' });
      var a2 = L.select({ label: '引数 2', options: T.slice(1), value: 'double' });
      var a3 = L.select({ label: '引数 3', options: T, value: 'none' });
      var oC = L.out('選ばれたもの'), oK = L.out('決め方');
      var SIG = [['int', 'int'], ['double', 'double'], ['int', 'int', 'int'], ['String', 'String']];
      var SAMPLE = { int: '2', double: '2.5', String: '"hi"' };
      L.on(function () {
        g.innerHTML = '';
        var args = [a1.value, a2.value, a3.value].filter(function (t) { return t !== 'none'; });
        var exact = -1, widen = [];
        SIG.forEach(function (s, i) {
          if (s.length !== args.length) return;
          if (s.every(function (t, k) { return t === args[k]; })) exact = i;
          else if (s.every(function (t, k) { return t === args[k] || (t === 'double' && args[k] === 'int'); })) widen.push(i);
        });
        var pick = exact >= 0 ? exact : widen.length === 1 ? widen[0] : -1;
        K.T(24, 34, 'class Calc', { fs: 15, w: 800, mono: 1, c: purple });
        SIG.forEach(function (s, i) {
          var y = 52 + i * 46, on = i === pick, cand = widen.indexOf(i) !== -1 || i === exact;
          K.R(24, y, 470, 38, { f: on ? green : 'var(--surface)', fo: on ? 0.18 : 1, s: on ? green : cand ? amber : 'var(--line-strong)', sw: on ? 3 : 1.5 });
          K.T(40, y + 25, 'add(' + s.join(', ') + ')', { fs: 15, mono: 1, w: on ? 800 : 500 });
          K.T(480, y + 25, on ? (exact >= 0 ? '完全一致' : '拡張変換により') : s.length !== args.length ? '引数の数が違う' : cand ? '候補' : '型が合わない', { a: 'end', fs: 14, c: on ? green : MUTED });
        });
        K.T(24, 266, 'calc.add(' + args.map(function (t) { return SAMPLE[t]; }).join(', ') + ')', { fs: 17, w: 800, mono: 1, c: pick >= 0 ? 'var(--text)' : red });
        if (pick < 0) K.T(24, 290, 'error: no suitable method found for add(' + args.join(', ') + ')', { fs: 14, mono: 1, c: red });
        oC.set(pick >= 0 ? sm('(' + SIG[pick].join(', ') + ')') : 'none', pick >= 0 ? 'good' : 'bad'); oK.set(pick < 0 ? 'エラー' : exact >= 0 ? '完全一致' : '拡張変換');
        L.say(pick < 0 ? '(' + args.join(', ') + ') を受け付けるオーバーロードはありません。オーバーロードは、コンパイル時に<b>引数の型と数</b>で選ばれます。'
          : exact >= 0 ? '(' + args.join(', ') + ') に完全一致しました。<b>コンパイル時</b>に選ばれます。実行時に決まるオーバーライドとは違います。'
            : '完全一致がないため、Java は int を double に<b>拡張</b>して add(double, double) を選びました。');
      });
    }
  };

  /* ======================= Composition over inheritance ======================= */
  LABS['composition'] = {
    title: '能力を組み合わせて、各設計に必要なクラス数を数えよう',
    goal: '能力をオンにします。継承では組み合わせごとにサブクラスが必要ですが、コンポジションなら部品を差し込むだけです。',
    h: 310,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var AB = ['Fly', 'Swim', 'Quack', 'Glow', 'Dive'];
      var on = AB.map(function (a, i) { return L.check({ label: a + ' 能力', value: i < 3 }); });
      var oI = L.out('サブクラス（継承）'), oC = L.out('部品（コンポジション）');
      L.on(function () {
        g.innerHTML = '';
        var act = AB.filter(function (a, i) { return on[i].value; }), n = act.length, combos = Math.pow(2, n);
        K.T(24, 32, '継承：組み合わせごとに 1 つのサブクラス', { fs: 15, w: 800, c: red });
        var shown = Math.min(combos, 32);
        for (var k = 0; k < shown; k++) {
          var x = 24 + (k % 8) * 48, y = 46 + Math.floor(k / 8) * 40;
          K.R(x, y, 42, 32, { f: red, fo: 0.15, s: red, rx: 5 });
          var name = act.filter(function (a, j) { return k >> j & 1; }).map(function (a) { return a[0]; }).join('') || '∅';
          K.T(x + 21, y + 21, name, { a: 'middle', fs: 14, w: 700, mono: 1 });
        }
        if (combos > 32) K.T(24, 222, '… ' + combos + ' クラス（合計）', { fs: 14, w: 700, c: red });
        K.T(430, 32, 'コンポジション：Duck 1 つ＋部品', { fs: 15, w: 800, c: green });
        K.R(430, 50, 150, 56, { f: blue, fo: 0.15, s: blue }); K.T(505, 84, 'Duck', { a: 'middle', fs: 16, w: 800, mono: 1 });
        act.forEach(function (a, i) {
          var y = 130 + i * 34;
          K.Ln(505, 106, 640, y + 13, { s: green, sw: 1.5 });
          K.R(640, y, 130, 28, { f: green, fo: 0.15, s: green, rx: 6 });
          K.T(705, y + 19, a + '行動（Behaviour）', { a: 'middle', fs: 14, mono: 1 });
        });
        K.T(24, 296, '各能力は、Duck が持つ小さなオブジェクトです。ほかに影響せず、1 つだけ交換したり追加したりできます。', { fs: 14, c: MUTED });
        oI.set(combos, combos > 8 ? 'bad' : ''); oC.set(n + 1, 'good');
        L.say(n === 0 ? '能力がなければ、どちらの設計もクラスは1つで済みます。'
          : 'ユニット数 ' + n + ' 個の独立した能力があると、継承では <b>2<sup>' + n + '</sup> = ' + combos + '</b> 個のサブクラスが必要ですが、コンポジションなら <b>' + (n + 1) + '</b> 個のクラスで済みます。<b>is-a</b> より <b>has-a</b> を選びましょう。');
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

  /* ======================= Constructor ======================= */
  LABS['constructor'] = {
    title: 'new Student(...) を実行して、コンストラクタがオブジェクトを埋める様子を見よう',
    goal: '名前を入力し、年齢とコンストラクタを選んで new を押します。バリデーションをオンにして、年齢 150 を試してみましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var nm = textIn(L, '引数 name', 'Asha');
      var age = L.slider({ label: '引数 age', min: 0, max: 130, step: 1, value: 21 });
      var ctor = L.select({ label: '使うコンストラクタ', options: [['full', 'Student(n, a)'], ['chain', 'Student(n) → this(n, 18)'], ['none', 'なし（デフォルト）']], value: 'full' });
      var val = L.check({ label: 'コンストラクタは 5〜100 の範囲外の年齢を拒否', value: true });
      var objs = [], made = 0, rejected = 0, last = null;
      function create() {
        var n = nm.value.trim(), a = age.value, c = ctor.value, ev = { c: c, n: n, a: a };
        if (c === 'none') { ev.obj = { name: null, age: 0 }; ev.note = 'コンストラクタを書いていないので、Java がデフォルトのコンストラクタを用意し、フィールドは初期値のままです。'; }
        else {
          var fa = c === 'chain' ? 18 : a;
          if (val.value && (fa < 5 || fa > 100)) ev.err = 'IllegalArgumentException: age ' + fa;
          else if (val.value && !n) ev.err = 'IllegalArgumentException: empty name';
          else { ev.obj = { name: n, age: fa }; ev.note = c === 'chain' ? '<code>Student(n)</code> はデフォルトの年齢 18 を <code>this(n, 18)</code> に渡しました。初期化のロジックは1か所にまとまります。' : 'コンストラクタが 2 つの引数を新しいオブジェクトのフィールドにコピーしました。'; }
        }
        if (ev.obj) { made++; objs.push(ev.obj); objs = objs.slice(-3); } else rejected++;
        last = ev;
      }
      L.button('new Student(…)', function () { create(); L.update(); }, { primary: true });
      create();
      L.button('明確', function () { objs = []; made = 0; rejected = 0; last = null; L.update(); });
      var oM = L.out('作成したオブジェクト'), oR = L.out('拒否'), oL = L.out('直近の結果');
      L.on(function () {
        g.innerHTML = '';
        /* the three phases of `new` */
        var ph = [['1 確保', 'name = null, age = 0'], ['2 コンストラクタ実行', last ? (last.c === 'none' ? 'デフォルト：何もしない' : last.c === 'chain' ? 'this(n, 18) → body' : 'name = n; age = a;') : 'Student(String n, int a)'], ['3 参照を返す', last ? (last.err ? '実行されない' : 's → 新しいオブジェクト') : 'Student s = …']];
        ph.forEach(function (p, i) {
          var x = 24 + i * 256, st = !last ? 0 : last.err && i === 1 ? 2 : last.err && i === 2 ? 3 : 1;
          var col = st === 1 ? P.green : st === 2 ? P.red : 'var(--line-strong)';
          K.R(x, 20, 240, 70, { f: st === 1 ? P.green : st === 2 ? P.red : 'var(--surface)', fo: st === 1 || st === 2 ? 0.12 : 1, s: col, sw: st ? 2 : 1.5 });
          K.T(x + 14, 46, p[0], { fs: 15, w: 800 });
          K.T(x + 14, 74, p[1], { fs: 14, mono: 1, c: st === 3 ? 'var(--muted)' : st === 2 ? P.red : 'var(--text)' });
          if (i < 2) arrowE(L, K, x + 242, 55, x + 254, 55, 'var(--muted)');
        });
        if (last && last.err) K.T(400, 120, '✗ ' + last.err + ' — 作りかけのオブジェクトは外に出ません', { a: 'middle', fs: 15, w: 800, c: P.red });
        K.T(24, 152, 'ヒープ上のオブジェクト (最新3件 / 全 ' + made + ')', { fs: 14, w: 700, c: 'var(--muted)' });
        objs.forEach(function (o, i) {
          var x = 24 + i * 256, bad = o.name === null;
          K.R(x, 166, 240, 112, { f: 'var(--surface)', s: bad ? P.amber : P.blue, sw: 2.5 });
          K.T(x + 14, 192, 's' + (made - objs.length + i + 1) + ' : Student', { fs: 15, w: 800, mono: 1 });
          K.T(x + 14, 224, 'name = ' + (o.name === null ? 'null' : '"' + o.name.slice(0, 14) + '"'), { fs: 15, mono: 1, c: o.name === null ? P.amber : 'var(--text)' });
          K.T(x + 14, 254, 'age  = ' + o.age, { fs: 15, mono: 1, c: o.age === 0 ? P.amber : 'var(--text)' });
        });
        if (!objs.length) K.T(400, 226, 'オブジェクトはまだありません — new Student(…) を押してください', { a: 'middle', fs: 15, c: 'var(--muted)' });
        oM.set(made, made ? 'good' : ''); oR.set(rejected, rejected ? 'warn' : '');
        oL.set(!last ? '–' : last.err ? '例外' : last.obj.name === null ? 'デフォルト値' : '有効', !last ? '' : last.err ? 'bad' : last.obj.name === null ? 'warn' : 'good');
        L.say(!last ? 'コンストラクタは <code>new</code> の中で<b>自動的に</b>実行されます。メモリが確保された後、参照を受け取る前のタイミングです。'
          : last.err ? 'コンストラクタが<b>例外を投げた</b>ので、<code>new</code> は戻りませんでした。不正なオブジェクトは存在できません。これがコンストラクタの役目です。'
            : last.obj.name === null ? 'コンストラクタがないため、<code>name = null</code>、<code>age = 0</code> になりました。見た目は有効でも中身が空の Student です。'
              : last.note);
      });
    }
  };

  /* ======================= Abstraction ======================= */
  LABS['abstraction'] = {
    title: 'ボタン 1 つでコーヒーを淹れる？ それとも内部の全手順を呼ぶ？',
    goal: '抽象化された makeCoffee() と、手順をすべて公開した場合を比べます。そのあと、マシンの内部をアップグレードして、何が壊れるか数えましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var mode = L.select({ label: 'クラスが公開するもの', options: [['abs', 'makeCoffee() のみ'], ['raw', 'すべての手順（public）']], value: 'abs' });
      var cl = L.slider({ label: 'マシンを使うクライアントアプリ', min: 1, max: 12, step: 1, value: 4 });
      var lastAbs = true, up = false, seq = [], ok = 0, ruined = 0, log = [], msg = '';
      function req() { return (up ? ['preheat'] : []).concat(['boilWater', 'grindBeans', 'brew']); }
      function addLog(s, good) { log.unshift([s, good]); log = log.slice(0, 7); }
      var bMake = L.button('makeCoffee()', function () { ok++; addLog('makeCoffee()  ✓ ' + req().length + ' 個の private な手順を実行', 1); msg = '呼び出しは1回だけ。マシンが ' + req().join(' → ') + ' を正しい順序で実行してくれました。'; L.update(); }, { primary: true });
      var steps = ['preheat', 'boilWater', 'grindBeans', 'brew'].map(function (s) {
        return L.button(s + '()', function () {
          var r = req(), i = seq.length;
          if (r[i] !== s) { ruined++; addLog(s + '()  ✗ 手順違い、カップが台無し', 0); msg = 'クライアントは <b>' + s + '()</b> を呼びましたが、マシンに必要だったのは <b>' + r[i] + '()</b> でした。詳細が公開されていると、呼び出し側が間違えます。'; seq = []; }
          else { seq.push(s); addLog(s + '()', 1); if (seq.length === r.length) { ok++; addLog('☕ コーヒー完成', 1); seq = []; msg = 'うまくいきました。ただし、クライアントは ' + r.length + ' 個のメソッドとその正確な順序を知る必要がありました。'; } else msg = 'ステップ ' + seq.length + ' / ' + r.length + ' 完了。次: ' + r[seq.length] + '().'; }
          L.update();
        });
      });
      L.button('内部をアップグレード', function () { up = !up; seq = []; msg = up ? '新しいヒーター: マシンはまず <b>preheat()</b> が必要になりました。' : '元のヒーターに戻しました。'; L.update(); });
      L.button('リセット', function () { ok = 0; ruined = 0; seq = []; log = []; msg = ''; L.update(); });
      var oK = L.out('クライアントが知るべきメソッド'), oE = L.out('アップグレード後のクライアント修正'), oC = L.out('成功 / 失敗のカップ数');
      L.on(function () {
        g.innerHTML = '';
        var abs = mode.value === 'abs', r = req();
        if (abs !== lastAbs) { lastAbs = abs; msg = ''; seq = []; }
        bMake.style.display = abs ? '' : 'none';
        steps.forEach(function (b, i) { b.style.display = !abs && (i > 0 || up) ? '' : 'none'; });
        K.R(24, 20, 400, 280, { f: P.blue, fo: 0.06, s: P.blue, sw: 2 });
        K.T(40, 46, 'class CoffeeMachine', { fs: 15, w: 800, mono: 1, c: P.blue });
        K.T(40, 78, 'public', { fs: 14, w: 700, c: P.green });
        var pub = abs ? ['makeCoffee()'] : r.map(function (s) { return s + '()'; });
        pub.forEach(function (s, i) { K.R(40 + (i % 2) * 186, 88 + Math.floor(i / 2) * 36, 176, 30, { f: P.green, fo: 0.15, s: P.green, rx: 8 }); K.T(52 + (i % 2) * 186, 108 + Math.floor(i / 2) * 36, s, { fs: 14, mono: 1, w: 700 }); });
        K.T(40, 186, abs ? 'private（クライアントからは見えない）' : 'private（なし — すべて公開）', { fs: 14, w: 700, c: abs ? P.purple : P.red });
        if (abs) r.forEach(function (s, i) { K.T(52 + (i % 2) * 186, 216 + Math.floor(i / 2) * 26, '🔒 ' + s + '()', { fs: 14, mono: 1, c: 'var(--muted)' }); });
        if (!abs && seq.length) K.T(40, 216, '実行中: ' + seq.join(' → '), { fs: 14, mono: 1, c: P.amber });
        K.T(40, 288, up ? '内部 v2：preheat() を追加' : '内部 v1', { fs: 14, c: up ? P.amber : 'var(--muted)' });
        K.T(452, 46, 'クライアントコードからの呼び出し', { fs: 15, w: 800 });
        log.forEach(function (l, i) { K.T(452, 78 + i * 28, l[0].slice(0, 38), { fs: 14, mono: 1, c: l[1] ? P.green : P.red }); });
        if (!log.length) K.T(452, 78, '（まだなし）', { fs: 14, c: 'var(--muted)' });
        var edits = abs ? 0 : (up ? cl.value : 0);
        oK.set(abs ? 1 : r.length, abs ? 'good' : 'warn');
        oE.set(edits + (abs ? '' : ' / ' + cl.value), edits ? 'bad' : 'good');
        oC.set(ok + ' / ' + ruined, ruined ? 'bad' : ok ? 'good' : '');
        L.say((msg || (abs ? 'クライアントには、何を<b>するか</b>（makeCoffee）だけが見え、<b>どうやって</b>かは見えません。内部をアップグレードしてみましょう。'
          : '内部の手順がすべて公開されています。クライアントは順番どおりに呼ぶ必要があり、しかも ' + cl.value + ' 個のアプリすべてがその詳細に依存しています。'))
          + (up ? (abs ? ' &nbsp;アップグレードのコスト: クライアントの修正 <b>0</b> 件。' : ' &nbsp;アップグレードのコスト: 修正が必要なクライアントアプリ <b>' + cl.value + '</b> 個。') : ''));
      });
    }
  };

  /* ======================= Interface ======================= */
  LABS['interface'] = {
    title: 'Flyable の契約にサインして、編隊に加われるのは誰か見よう',
    goal: 'インターフェースにメソッドを追加して、どのクラスがコンパイルできなくなるか見ましょう。default メソッドなら、すべてが動き続けます。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var con = L.select({ label: 'interface Flyable の宣言', options: [['base', 'fly()'], ['abs', 'fly() + land()'], ['def', 'fly() + default land()']], value: 'base' });
      var dist = L.slider({ label: '飛行距離', min: 10, max: 2000, step: 10, value: 400, fmt: function (v) { return v + ' km'; } });
      var peng = L.check({ label: 'Penguin が「implements Flyable」と宣言', value: false });
      var CLS = [
        { n: 'Bird', sp: 40, fly: 1, land: 1 },
        { n: 'Plane', sp: 850, fly: 1, land: 1 },
        { n: 'Drone', sp: 60, fly: 1, land: 0 },
        { n: 'Penguin', sp: 0, fly: 0, land: 0 }
      ];
      var oC = L.out('コンパイルできるクラス'), oF = L.out('Flyable[] fleet'), oT = L.out('最速の移動');
      L.on(function () {
        g.innerHTML = '';
        var c = con.value, fleet = [], broken = 0;
        K.R(260, 16, 280, 74, { f: P.purple, fo: 0.1, s: P.purple, sw: 2 });
        K.T(400, 40, '«interface» Flyable', { a: 'middle', fs: 15, w: 800, mono: 1, c: P.purple });
        K.T(400, 62, 'void fly();', { a: 'middle', fs: 14, mono: 1 });
        if (c !== 'base') K.T(400, 82, c === 'abs' ? 'void land();' : 'default void land() {…}', { a: 'middle', fs: 14, mono: 1, c: P.amber });
        CLS.forEach(function (k, i) {
          var x = 24 + i * 194, impl = k.n !== 'Penguin' || peng.value, err = '';
          if (impl && !k.fly) err = 'fly() がない';
          else if (impl && c === 'abs' && !k.land) err = 'land() がない';
          if (err) broken++;
          var ok = impl && !err, col = !impl ? 'var(--line-strong)' : ok ? P.green : P.red;
          if (impl) arrowE(L, K, x + 88, 150, 400 + (i - 1.5) * 50, 92, col, '6 4');
          K.R(x, 150, 176, 160, { f: ok ? P.green : err ? P.red : 'var(--surface)', fo: ok || err ? 0.08 : 1, s: col, sw: impl ? 2.5 : 1.5 });
          K.T(x + 14, 176, 'class ' + k.n, { fs: 15, w: 800, mono: 1 });
          K.T(x + 14, 198, impl ? 'implements Flyable' : '（Flyable ではない）', { fs: 14, mono: 1, c: impl ? P.purple : 'var(--muted)' });
          K.T(x + 14, 224, k.fly ? 'fly(): ' + k.sp + ' km/h' : 'fly() なし', { fs: 14, mono: 1, c: k.fly ? 'var(--text)' : 'var(--muted)' });
          K.T(x + 14, 246, k.land ? 'land()：独自' : c === 'def' && impl ? 'land(): default' : 'land() なし', { fs: 14, mono: 1, c: k.land ? 'var(--text)' : c === 'def' && impl ? P.amber : 'var(--muted)' });
          if (err) K.T(x + 14, 290, '✗ ' + err, { fs: 14, w: 700, c: P.red });
          else if (ok) { var h = dist.value / k.sp; fleet.push([k.n, h]); K.T(x + 14, 290, '✓ ' + (h < 1 ? Math.round(h * 60) + ' min' : h.toFixed(1) + ' h'), { fs: 15, w: 800, c: P.green }); }
          else K.T(x + 14, 290, '編隊に入れない', { fs: 14, c: 'var(--muted)' });
        });
        var compiling = 4 - broken;
        oC.set(compiling + ' / 4', broken ? 'bad' : 'good');
        oF.set(broken ? 'ビルド失敗' : fleet.length + ' 個のオブジェクト', broken ? 'bad' : 'good');
        var best = fleet.slice().sort(function (a, b) { return a[1] - b[1]; })[0];
        oT.set(best && !broken ? best[0] + ' ' + (best[1] < 1 ? Math.round(best[1] * 60) + ' min' : best[1].toFixed(1) + ' h') : '–');
        L.say(broken && c === 'abs' && !peng.value ? '抽象メソッド <code>land()</code> を追加すると <b>Drone</b> が壊れます。契約にサインしたすべてのクラスが、これを実装しなければならなくなるからです。<b>default</b> メソッドを試してみましょう。'
          : broken ? '<b>Penguin</b> は契約にサインしたのに <code>fly()</code> がないため、コンパイラが拒否します。インターフェースは必ず守るべき約束です。'
            : c === 'def' ? '<b>default</b> メソッドは全員に予備の <code>land()</code> を与えるので、追加しても何も壊れませんでした。1つのループが <code>f.fly()</code> を呼ぶ相手は ' + fleet.length + ' 個の無関係なクラスです。'
              : 'Bird、Plane、Drone に共通の親クラスはありませんが、1 つの <code>Flyable[]</code> がすべてを保持でき、それぞれに <code>f.fly()</code> が使えます。');
      });
    }
  };

  /* ======================= Generics ======================= */
  LABS['generics'] = {
    title: 'Box<T> に物を入れる — ミスを見つけるのはコンパイラ？ それとも実行時？',
    goal: 'T と値を選んで、put() と get() を実行します。Box<String> と、キャストが必要な raw の Box を比べましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var T = L.select({ label: '宣言した型', options: [['String', 'Box&lt;String&gt;'], ['Integer', 'Box&lt;Integer&gt;'], ['raw', 'raw の Box']], value: 'String' });
      var V = L.select({ label: '入れる値', options: [['s', '"hi"'], ['i', '42'], ['d', '3.14']], value: 's' });
      var VAL = { s: ['String', '"hi"'], i: ['Integer', '42'], d: ['Double', '3.14'] };
      var item = null, lastT = T.value, log = [], comp = 0, crash = 0, casts = 0, stage = null;
      function add(s, tone) { log.unshift([s, tone]); log = log.slice(0, 6); }
      L.button('b.put(value)', function () {
        var v = VAL[V.value], t = T.value;
        if (t === 'raw') { item = v; add('put(' + v[1] + ')  ⚠ unchecked', 'warn'); stage = ['ok', 'raw Box は何でも受け入れる — 何もチェックされない']; }
        else if (v[0] === t) { item = v; add('put(' + v[1] + ')  ✓', 'good'); stage = ['ok', 'T は ' + t + ' 回かかるので、' + v[0] + ' は入る']; }
        else { comp++; add('put(' + v[1] + ')  ✗ javac', 'bad'); stage = ['javac', v[0] + ' cannot be converted to ' + t]; }
        L.update();
      }, { primary: true });
      L.button('String s = b.get()', function () {
        var t = T.value;
        if (t === 'Integer') { comp++; add('String = get()  ✗ javac', 'bad'); stage = ['javac', 'incompatible types: Integer → String']; }
        else if (t === 'String') { add('get() → ' + (item ? item[1] : 'null') + '  ✓', 'good'); stage = ['ok', 'T = String を返す。キャスト不要']; }
        else {
          casts++;
          if (item && item[0] !== 'String') { crash++; add('(String) get()  💥 crash', 'bad'); stage = ['jvm', 'ClassCastException: ' + item[0]]; }
          else { add('(String) get()  ✓ lucky', 'warn'); stage = ['ok', '今回はたまたまキャストが正しかった']; }
        }
        L.update();
      });
      L.button('リセット', function () { item = null; log = []; comp = 0; crash = 0; casts = 0; stage = null; L.update(); });
      var oC = L.out('コンパイル時に検出'), oR = L.out('実行時にクラッシュ'), oK = L.out('書いたキャストの数');
      L.on(function () {
        if (T.value !== lastT) { item = null; lastT = T.value; stage = null; add('new Box' + (T.value === 'raw' ? '()' : '<' + T.value + '>()'), ''); }
        g.innerHTML = '';
        var t = T.value, decl = t === 'raw' ? 'Box' : 'Box<' + t + '>';
        K.R(24, 20, 220, 150, { f: P.amber, fo: 0.08, s: P.amber, sw: 2 });
        K.T(40, 46, decl + ' b', { fs: 15, w: 800, mono: 1, c: P.amber });
        K.R(64, 66, 140, 76, { f: 'var(--surface)', s: 'var(--line-strong)', rx: 6 });
        K.T(134, 112, item ? item[1] : '空', { a: 'middle', fs: 18, w: 800, mono: 1, c: item ? 'var(--text)' : 'var(--muted)' });
        K.T(134, 160, item ? '中身： ' + item[0] : 'item = null', { a: 'middle', fs: 14, c: 'var(--muted)' });
        /* the two gates */
        [['javac', 'コンパイル時', 270], ['jvm', '実行時', 270 + 132]].forEach(function (q) {
          var hit = stage && stage[0] === q[0];
          K.R(q[2], 20, 118, 70, { f: hit ? P.red : 'var(--surface)', fo: hit ? 0.15 : 1, s: hit ? P.red : 'var(--line-strong)', sw: hit ? 2.5 : 1.5 });
          K.T(q[2] + 59, 50, q[0] === 'javac' ? 'javac' : 'JVM', { a: 'middle', fs: 15, w: 800, mono: 1, c: hit ? P.red : 'var(--text)' });
          K.T(q[2] + 59, 74, q[1], { a: 'middle', fs: 14, c: 'var(--muted)' });
        });
        arrowE(L, K, 246, 55, 268, 55, 'var(--muted)'); arrowE(L, K, 390, 55, 400, 55, 'var(--muted)');
        if (stage) { var tl = K.T(270, 120, (stage[0] === 'ok' ? '✓ ' : '✗ ') + stage[1], { fs: 14, w: 700, c: stage[0] === 'ok' ? P.green : P.red }); tl.textContent = tl.textContent.slice(0, 34); }
        K.T(546, 32, '呼び出し', { fs: 15, w: 800 });
        log.forEach(function (l, i) { K.T(546, 60 + i * 26, l[0].slice(0, 28), { fs: 14, mono: 1, c: l[1] === 'good' ? P.green : l[1] === 'bad' ? P.red : l[1] === 'warn' ? P.amber : 'var(--muted)' }); });
        K.R(24, 222, 752, 80, { f: 'var(--surface)', s: 'var(--line)' });
        K.T(40, 250, '型消去のあと、JVM から見えるクラスは 1 つだけです：', { fs: 14, c: 'var(--muted)' });
        K.T(40, 280, 'Box<String>.class == Box<Integer>.class == Box.class  →  true', { fs: 15, w: 700, mono: 1, c: P.purple });
        oC.set(comp, comp ? 'good' : ''); oR.set(crash, crash ? 'bad' : 'good'); oK.set(casts, casts ? 'warn' : 'good');
        L.say(crash ? 'raw の Box は間違った値を受け入れ、ミスはユーザーの目の前の<b>実行時</b>に爆発しました。ジェネリクスなら、これを<b>コンパイル時</b>に移せます。'
          : comp ? 'プログラムが動く前に、コンパイラが拒否しました。これが <code>&lt;T&gt;</code> の効果で、キャストを書く必要もありません。'
            : t === 'raw' ? 'raw の Box は何でも受け付けます。<code>42</code> を入れてから、String として読み戻してみましょう。'
              : '<code>' + esc(decl) + '</code> なら、コンパイラは中身を知っています。<code>get()</code> はキャストなしで ' + t + ' を返します。違う型を入れてみましょう。');
      });
    }
  };

  /* ======================= Dependency inversion ======================= */
  LABS['dependency-inversion'] = {
    title: '通知チャネルを切り替える — 変更が必要なクラスはいくつ？',
    goal: '設計を選んでから、メールから SMS または Slack に切り替えます。依存の矢印がどちらを向くか見ましょう。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g; var P = palE(L);
      var des = L.select({ label: 'デザイン', options: [['before', '✗ 内部で new EmailSender()'], ['after', '✓ MessageSender に依存']], value: 'before' });
      var ch = L.select({ label: '使いたいチャネル', options: [['Email', 'Email'], ['Sms', 'SMS'], ['Slack', 'Slack']], value: 'Email' });
      var mods = L.slider({ label: '通知を送る高レベルのクラス', min: 1, max: 10, step: 1, value: 4 });
      var sent = { Email: 0, Sms: 0, Slack: 0 }, msg = '';
      L.button('全クラスから alert("hi")', function () {
        var c = des.value === 'before' ? 'Email' : ch.value;
        sent[c] += mods.value;
        msg = des.value === 'before' && ch.value !== 'Email' ? '希望は ' + ch.value + 'なのに、どのクラスもまだ <code>new EmailSender()</code> のまま — ' + mods.value + ' 通のメールが送られました。' : mods.value + ' 件の通知を <b>' + c + 'Sender</b> で配信しました。';
        L.update();
      }, { primary: true });
      L.button('カウントをリセット', function () { sent = { Email: 0, Sms: 0, Slack: 0 }; msg = ''; L.update(); });
      var oE = L.out('編集が必要なクラス'), oD = L.out('具象クラスに依存'), oT = L.out('偽物でテストできる？');
      var SX = 590, SY = { Email: 40, Sms: 140, Slack: 240 };
      L.on(function () {
        g.innerHTML = '';
        var after = des.value === 'after', n = mods.value, want = ch.value;
        K.T(24, 22, '上位の方針', { fs: 14, w: 700, c: 'var(--muted)' });
        for (var i = 0; i < n; i++) {
          var y = 32 + i * Math.min(54, 270 / n);
          K.R(24, y, 170, 24, { f: P.blue, fo: 0.1, s: P.blue, rx: 6 });
          K.T(34, y + 17, (i ? 'Module' + (i + 1) : 'Notifier'), { fs: 14, mono: 1, w: 700 });
          if (after) arrowE(L, K, 196, y + 12, 300, 168, P.purple, '');
          else arrowE(L, K, 196, y + 12, SX - 2, SY.Email + 28, want === 'Email' ? 'var(--line-strong)' : P.red, '');
        }
        if (after) {
          K.R(300, 140, 200, 60, { f: P.purple, fo: 0.12, s: P.purple, sw: 2.5 });
          K.T(400, 164, '«interface»', { a: 'middle', fs: 14, c: P.purple });
          K.T(400, 188, 'MessageSender', { a: 'middle', fs: 15, w: 800, mono: 1 });
          ['Email', 'Sms', 'Slack'].forEach(function (s) { arrowE(L, K, SX, SY[s] + 28, 502, 170, 'var(--muted)', '6 4'); });
          K.T(400, 236, 'コンポジションルート：', { a: 'middle', fs: 14, c: 'var(--muted)' });
          K.T(400, 258, 'new Notifier(new ' + want + 'Sender())', { a: 'middle', fs: 14, mono: 1, w: 700, c: P.green });
        } else if (want !== 'Email') {
          K.T(400, 300, '✗ 修正 ' + n + ' クラス：new EmailSender() → new ' + want + 'Sender()', { a: 'middle', fs: 14, w: 700, c: P.red });
        }
        ['Email', 'Sms', 'Slack'].forEach(function (s) {
          var active = after ? s === want : s === 'Email';
          K.R(SX, SY[s], 190, 56, { f: active ? P.green : 'var(--surface)', fo: active ? 0.14 : 1, s: active ? P.green : 'var(--line-strong)', sw: active ? 2.5 : 1.5 });
          K.T(SX + 14, SY[s] + 24, s + 'Sender', { fs: 15, w: 800, mono: 1 });
          K.T(SX + 14, SY[s] + 46, '送信： ' + sent[s], { fs: 14, mono: 1, c: sent[s] ? P.green : 'var(--muted)' });
        });
        K.T(SX, 320, '下位の詳細', { fs: 14, w: 700, c: 'var(--muted)' });
        var edits = after ? 0 : (want === 'Email' ? 0 : n);
        oE.set(after ? 0 : edits, edits ? 'bad' : 'good');
        oD.set(after ? '0 / ' + n : n + ' / ' + n, after ? 'good' : 'bad');
        oT.set(after ? 'はい' : 'いいえ', after ? 'good' : 'bad');
        L.say(msg || (after ? '両側が<b>抽象</b>を指しています。モジュールは MessageSender に依存し、送信側はそれを実装します。切り替え先が ' + want + ' でも、変更は配線の1行だけです。'
          : 'すべてのモジュールが EmailSender を<b>下向き</b>に指しています。 ' + (want === 'Email' ? '今はこれで問題ありません — では SMS を頼んでみましょう。' : '切り替え先が ' + want + ' なら、' + n + ' 個の上位クラスすべてを修正することになります。')));
        msg = '';
      });
    }
  };
})();
