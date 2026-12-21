/* Cybersecurity track — core lessons: how protection works and how to defend.
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`.
 * Every hash, token and code on stage was computed for real (SHA-256, HMAC-SHA256 JWT, RFC 6238 TOTP);
 * every step sets its end state directly (a.later runs immediately while fast-forwarding), so a deep link
 * lands on the same picture as live playback. Payloads shown on stage are always HTML-escaped text.
 * CSS lives in track.css (sc-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* escape text for display on the stage (nothing user-like may ever become live HTML) */
  var E = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var on = function (a, ids) { a.rm(ids, 'sc-off'); };
  /* plain (always present) SVG path */
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var field = function (label, id, val) { return '<div class="field"><i>' + label + '</i><b id="' + id + '">' + val + '</b></div>'; };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'sc-box ' + (cls || 'gray') });
  };
  var status = function (a, id, t, text) { tone(a, id, t); a.set(id + '-s', text); };

  var S = [];

  /* ======================= 1. Symmetric vs Asymmetric Encryption ======================= */
  var EA = [244, 140], EB = [556, 140], EV = [400, 140], EE = [400, 196];
  var toEve = function (a, label, cls) { a.later(380, function () { a.send(EV, EE, label, cls); }); };
  S.push({
    id: 'encryption', title: '共通鍵暗号と公開鍵暗号', pillar: '暗号', file: 'crypto_demo.py',
    tag: '共有する鍵 1 つの方式は高速ですが、鍵の受け渡しが困難です。<b>公開鍵と秘密鍵のペア</b>が受け渡しの問題を解決します。実際のシステムは両方を使います。',
    code: [
      'from cryptography.fernet import Fernet',
      '# 1) symmetric: one key (AES inside)',
      'key = Fernet.generate_key()  # secret!',
      'f = Fernet(key)',
      'token = f.encrypt(b"meet at 9")',
      'f.decrypt(token)         # b"meet at 9"',
      '',
      '# 2) asymmetric: Bob\'s key pair (RSA)',
      'from cryptography.hazmat.primitives \\',
      '    import hashes',
      'from cryptography.hazmat.primitives \\',
      '    .asymmetric import rsa, padding',
      'priv = rsa.generate_private_key(',
      '    public_exponent=65537, key_size=2048)',
      'pub = priv.public_key()  # share freely',
      'oaep = padding.OAEP(',
      '    mgf=padding.MGF1(hashes.SHA256()),',
      '    algorithm=hashes.SHA256(), label=None)',
      'ct = pub.encrypt(key, oaep)    # Alice',
      'key2 = priv.decrypt(ct, oaep)  # Bob only',
      '',
      '# 3) hybrid: RSA moved the key,',
      '#    AES (Fernet) moves the data',
      'Fernet(key2).decrypt(token)  # meet at 9'
    ].join('\n'),
    html: svg(
      path('e-net', 'M 244 140 L 556 140', 'sc-net') +
      path('e-tap', 'M 400 140 L 400 170', 'sc-tap sc-off')) +
      I('e-mode', 270, 52, '共通鍵 · 共有する鍵は 1 つ', { w: 260, cls: 'sc-mode blue hidden' }) +
      I('e-netl', 330, 116, 'network', { w: 140, cls: 'sc-note' }) +
      I('e-al', 24, 92, '<div class="hd">👩 Alice</div>' + field('key', 'e-alk', '—') + field('message', 'e-alm', '9 時に集合'), { w: 220, cls: 'card blue hidden' }) +
      I('e-bo', 556, 92, '<div class="hd">👨 Bob</div>' + field('key', 'e-bok', '—') + field('message', 'e-bom', '—'), { w: 220, cls: 'card purple hidden' }) +
      I('e-ev', 290, 170, '<div class="hd">🕵 Eve · 通信をコピー</div>' + field('sees', 'e-evs', '—') + field('読める？', 'e-evr', '—'), { w: 220, cls: 'card gray hidden' }) +
      I('e-apub', 24, 206, '🔓 Bob の公開鍵', { w: 220, cls: 'sc-kc green hidden' }) +
      I('e-pub', 556, 206, '🔓 公開 · 自由に共有', { w: 220, cls: 'sc-kc green hidden' }) +
      I('e-priv', 556, 246, '🔑 秘密 · 外に出さない', { w: 220, cls: 'sc-kc red hidden' }) +
      I('e-sym', 24, 296, '<div class="hd">共通鍵 · AES (Fernet)</div>' +
        '<div class="sc-line">同じ鍵で施錠 &amp; 解錠</div><div class="sc-line">高速 → 大量データ</div>', { w: 360, cls: 'card blue hidden' }) +
      I('e-asym', 416, 296, '<div class="hd">公開鍵 · RSA / ECC</div>' +
        '<div class="sc-line">公開鍵で施錠 · 秘密鍵だけが解錠</div><div class="sc-line">低速 → 小さなデータ（RSA-2048 ≤ 190 B）</div>', { w: 360, cls: 'card purple hidden' }) +
      moral(398, '公開鍵暗号で鍵を共有し、共通鍵暗号でデータを運ぶ。これが HTTPS の仕組み'),
    steps: [
      { line: [2, 3], say: '共通鍵暗号：Alice は<b>秘密鍵 K を 1 つ</b>作ります。同じ鍵で施錠も解錠もします。', run: function (a) {
        a.show('e-mode e-al e-bo e-ev'); on(a, 'e-tap');
        a.set('e-alk', '🔑 K'); a.add('e-al', 'glow');
      }, wait: 2400 },
      { line: 4, say: '彼女は <code>meet at 9</code> を K で暗号化します。ネットワーク（と Eve）が運ぶのはトークン <code>gAAAAA…</code> だけです。', run: function (a) {
        a.rm('e-al', 'glow');
        a.send(EA, EB, 'gAAAAA…', 'sc-ct'); toEve(a, 'gAAAAA…', 'sc-ct');
        a.later(800, function () { a.set('e-bom', 'gAAAAA…'); a.set('e-evs', 'gAAAAA…'); a.set('e-evr', 'いいえ ✕'); });
      }, wait: 2600 },
      { line: 5, say: '復号には<b>まったく同じ鍵 K</b> が必要ですが、Bob はまだ持っていません。AES のような共通鍵暗号は高速です。', run: function (a) {
        a.set('e-bok', 'K が必要？'); tone(a, 'e-bo', 'amber'); a.show('e-sym');
      }, wait: 2600 },
      { line: 2, say: '問題は、K そのものがネットワークを通ると、Eve がそれをコピーして<b>すべて</b>を読めてしまうことです。', run: function (a) {
        a.set('e-mode', '鍵共有の問題'); tone(a, 'e-mode', 'amber');
        a.send(EA, EB, '🔑 K', 'sc-key'); toEve(a, '🔑 K', 'sc-key');
        a.later(800, function () { a.set('e-evs', '🔑 K がコピーされた'); a.set('e-evr', 'はい ⚠'); tone(a, 'e-ev', 'red'); a.flash('e-ev', 'shake'); });
      }, wait: 2800 },
      { line: [12, 13, 14], say: '公開鍵暗号：Bob は<b>鍵ペア</b>を作ります。誰が持ってもよい公開鍵と、Bob の手元から決して出ない秘密鍵です。', run: function (a) {
        a.set('e-mode', '公開鍵 · RSA 鍵ペア'); tone(a, 'e-mode', 'purple');
        tone(a, 'e-ev', 'gray'); a.set('e-evs', '—'); a.set('e-evr', '—');
        a.set('e-bom', '—'); a.set('e-bok', '—'); tone(a, 'e-bo', 'purple');
        a.show('e-pub e-priv');
        a.later(500, function () { a.send(EB, EA, '🔓 公開', 'sc-pub'); toEve(a, '🔓 公開', 'sc-pub'); });
        a.later(1300, function () { a.show('e-apub'); a.set('e-evs', '🔓 公開鍵'); a.set('e-evr', 'harmless'); });
      }, wait: 2900 },
      { line: [15, 16, 17, 18], say: 'Alice は Bob の<b>公開</b>鍵で K を施錠します（RSA-OAEP）。Eve に見えるのは、公開鍵では解錠できない 256 バイトです。', run: function (a) {
        a.add('e-apub', 'glow');
        a.send(EA, EB, '🔒 K · 256 B', 'sc-enc'); toEve(a, '256 B', 'sc-enc');
        a.later(800, function () { a.set('e-bom', '🔒 K (256 B)'); a.set('e-evs', '256 バイト'); a.set('e-evr', 'いいえ ✕'); });
      }, wait: 2800 },
      { line: 19, say: '解錠できるのは Bob の<b>秘密</b>鍵だけです。これで Bob も K を持ち、K は一度も平文でネットワークを通っていません。', run: function (a) {
        a.rm('e-apub', 'glow'); a.add('e-priv', 'glow');
        a.set('e-bok', '🔑 K'); a.set('e-bom', 'K を解錠 ✓'); tone(a, 'e-bo', 'green'); a.show('e-asym');
      }, wait: 2800 },
      { line: [21, 22, 23], say: '<b>ハイブリッド</b>：低速な RSA が運んだのは小さな鍵 1 つだけ。ここからは K を使った高速な AES がすべてのメッセージを運びます。', run: function (a) {
        a.rm('e-priv', 'glow');
        a.set('e-mode', 'ハイブリッド · RSA + AES'); tone(a, 'e-mode', 'green');
        a.send(EA, EB, 'gAAAAA…', 'sc-ct'); toEve(a, 'gAAAAA…', 'sc-ct');
        a.later(800, function () { a.set('e-bom', '9 時に集合 ✓'); a.set('e-evs', 'gAAAAA…'); a.set('e-evr', 'いいえ ✕'); });
      }, wait: 2900 },
      { say: '公開鍵暗号は鍵交換を解決し、共通鍵暗号が重い処理を担う。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Hashing & Password Storage ======================= */
  /* real digests (verified with node:crypto) */
  var H_HELLO = '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824';  /* sha256("hello") */
  var H_HELLO2 = '185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969'; /* sha256("Hello") */
  var H_PW123 = 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f';  /* sha256("password123") */
  var H_SUN = 'a941a4c4fd0c01cddef61b8be963bf4c1e2b0811c037ce3f1835fddf6ef6c223';    /* sha256("sunshine") */
  var H_123 = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';    /* sha256("123456") */
  var H_QW = '65e84be33532fb784c48129675f9eff3a682b27168c0ea744b2cf58ee02337c5';     /* sha256("qwerty") */
  /* bcrypt: '$2b$12$' + 22-char random salt (+ 31-char hash, elided) */
  var BC = ['$2b$12$Qm3vX9tLwq2Zr7Hc1sNpOe', '$2b$12$8fKd2WmRz.Yt4LbQvH6eJu', '$2b$12$Tz0pLx7cVb3NqR5mWk9dA.'];
  var hexHtml = function (hex, ref) {
    var out = '';
    for (var k = 0; k < 64; k++) {
      out += '<i' + (ref && ref[k] !== hex[k] ? ' class="sc-d"' : '') + '>' + hex[k] + '</i>';
      if (k === 31) out += '<br>';
    }
    return out;
  };
  var nDiff = 0;
  for (var q = 0; q < 64; q++) if (H_HELLO[q] !== H_HELLO2[q]) nDiff++;   /* 61 */
  var dbRow = function (k, user) {
    return '<div class="sc-tr" id="h-r' + k + '"><span>' + user + '</span><code id="h-r' + k + 'h">—</code><em id="h-r' + k + 'p"></em></div>';
  };
  var rtRow = function (k, hex, pw) {
    return '<div class="sc-tr sc-rt" id="h-t' + k + '"><code>' + hex.slice(0, 16) + '…</code><span>' + pw + '</span></div>';
  };
  S.push({
    id: 'password-hashing', title: 'ハッシュとパスワードの保存', pillar: '暗号', file: 'passwords.py',
    tag: 'ハッシュは一方向の<b>指紋</b>です。パスワードには一意の<b>ソルト</b>と、意図的に<b>遅い</b>ハッシュを使います。',
    code: [
      'import bcrypt',
      'from hashlib import sha256',
      '',
      'd = sha256(b"hello").hexdigest()',
      '# "2cf24dba…" 64 hex digits, no way back',
      'sha256(b"Hello").hexdigest()',
      '# "185f8db3…" 61 of 64 digits differ',
      '',
      '# BAD: fast hash, no salt',
      'fast = lambda pw: sha256(pw).hexdigest()',
      'db["alice"] = fast(b"password123")',
      'db["bob"]   = fast(b"password123")',
      '# -> identical hashes, easy table lookup',
      '',
      '# GOOD: random salt + deliberately slow',
      'salt = bcrypt.gensalt(rounds=12)  # 2^12',
      'db["alice"] = bcrypt.hashpw(pw, salt)',
      '# "$2b$12$" + 22-char salt + 31-char hash',
      '',
      '# login: re-hash the attempt, compare',
      'ok = bcrypt.checkpw(attempt, db["alice"])'
    ].join('\n'),
    html: svg(
      path('h-a1', 'M 144 90 L 162 90', 'sc-arr sc-off') + path('h-a2', 'M 288 90 L 318 90', 'sc-arr sc-off') +
      path('h-a3', 'M 144 174 L 162 174', 'sc-arr sc-off') + path('h-a4', 'M 288 174 L 318 174', 'sc-arr sc-off')) +
      I('h-in', 24, 74, 'b"hello"', { w: 120, cls: 'sc-inp hidden' }) +
      box('h-fn', 164, 66, 124, 48, 'SHA-256', 'one-way', 'blue hidden') +
      I('h-o1', 320, 56, '<div class="hd">sha256("hello") · 256 bits</div><div class="sc-hex" id="h-x1">' + hexHtml(H_HELLO) + '</div>', { w: 456, cls: 'card blue hidden' }) +
      I('h-rev', 24, 124, '✕ ダイジェスト → 入力：不可能', { w: 264, cls: 'sc-kc red hidden' }) +
      I('h-in2', 24, 158, 'b"Hello"', { w: 120, cls: 'sc-inp hidden' }) +
      box('h-fn2', 164, 150, 124, 48, 'SHA-256', 'same function', 'blue hidden') +
      I('h-o2', 320, 140, '<div class="hd">sha256("Hello") · 64 桁中 ' + nDiff + ' 桁が異なる</div><div class="sc-hex sc-mark" id="h-x2">' + hexHtml(H_HELLO2, H_HELLO) + '</div>', { w: 456, cls: 'card amber hidden' }) +
      I('h-db', 24, 234, '<div class="hd" id="h-dbh">users テーブル · 保存されたパスワード</div>' +
        '<div class="sc-tr sc-th"><span>user</span><span>stored</span><span>cracked</span></div>' +
        dbRow(0, 'alice') + dbRow(1, 'bob') + dbRow(2, 'carol'), { w: 476, cls: 'card gray hidden' }) +
      I('h-rt', 520, 234, '<div class="hd" id="h-rth">precomputed hash table</div>' +
        rtRow(0, H_123, '123456') + rtRow(1, H_QW, 'qwerty') + rtRow(2, H_PW123, 'password123') + rtRow(3, H_SUN, 'sunshine'), { w: 256, cls: 'card red hidden' }) +
      I('h-cost', 520, 234, '<div class="hd">1 秒あたりの推測回数 · GPU 1 台</div>' +
        '<div class="sc-bar red"><span>SHA-256</span><span><span class="sc-trk"><i id="h-b1"></i></span><small>数十億</small></span></div>' +
        '<div class="sc-bar green"><span>bcrypt 12</span><span><span class="sc-trk"><i id="h-b2"></i></span><small>数千</small></span></div>' +
        '<div class="sc-line sc-sub">コスト 12 → 2¹² = 4096 ラウンド</div>', { w: 256, cls: 'card green hidden' }) +
      I('h-login', 520, 234, '<div class="hd">ログイン · checkpw</div>' +
        '<div class="sc-line">"password123"</div>' +
        '<div class="sc-line sc-sub">+ 保存値からソルトを読む</div>' +
        '<div class="sc-line sc-sub">→ 再ハッシュして比較</div>' +
        '<div class="sc-line sc-good">= 保存値 ✓ ログイン</div>' +
        '<div class="sc-line sc-bad">"password124" ✕</div>', { w: 256, cls: 'card blue hidden' }) +
      moral(398, 'パスワードは保存しない。ソルト付きの遅いハッシュを保存し、ログイン時に比較する'),
    steps: [
      { line: [3, 4], say: 'ハッシュはどんな入力も固定長 256 ビットの<b>指紋</b>に変換します。ここでは <code>sha256("hello")</code> です。', run: function (a) {
        a.show('h-in h-fn'); on(a, 'h-a1 h-a2');
        a.later(500, function () { a.show('h-o1'); });
      }, wait: 2600 },
      { line: [5, 6], say: '<b>アバランシェ効果</b>：1 文字変える（<code>h</code> → <code>H</code>）と、64 桁の 16 進数のうち ' + nDiff + ' 桁が変わります。', run: function (a) {
        a.show('h-in2 h-fn2'); on(a, 'h-a3 h-a4');
        a.later(500, function () { a.show('h-o2'); });
      }, wait: 2800 },
      { line: 4, say: 'ハッシュは<b>一方向</b>です。ダイジェストから入力に戻すことはできず、推測した値をハッシュ化して比較するしかありません。', run: function (a) {
        a.show('h-rev'); a.flash('h-rev');
      }, wait: 2400 },
      { line: [8, 9, 10, 11], say: '悪い保存方法：ソルトなしの高速なハッシュ。Alice と Bob はどちらも <code>password123</code> を選んだため、ハッシュが<b>同一</b>になります。', run: function (a) {
        a.show('h-db');
        a.text('h-r0h', H_PW123.slice(0, 16) + '…'); a.text('h-r1h', H_PW123.slice(0, 16) + '…'); a.text('h-r2h', H_SUN.slice(0, 16) + '…');
        a.add('h-r0 h-r1', 'sc-same'); a.flash('h-r0 h-r1');
      }, wait: 2800 },
      { line: 12, say: 'このテーブルを盗んだ者は、よく使われるパスワードの<b>事前計算テーブル</b>でハッシュを調べます。一瞬で解読されます。', run: function (a) {
        a.show('h-rt'); a.add('h-t2 h-t3', 'sc-hit');
        a.later(600, function () {
          a.text('h-r0p', 'password123'); a.text('h-r1p', 'password123'); a.text('h-r2p', 'sunshine');
          a.set('h-dbh', 'users テーブル · 盗まれたコピー'); tone(a, 'h-db', 'red');
        });
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: '対策：bcrypt はユーザーごとに<b>ランダムなソルト</b>を加えます。同じパスワードでもハッシュが異なり、照合テーブルは役に立ちません。', run: function (a) {
        a.rm('h-t2 h-t3', 'sc-hit'); a.add('h-t0 h-t1 h-t2 h-t3', 'sc-miss'); a.set('h-rth', '照合テーブル · ✕ 一致なし'); tone(a, 'h-rt', 'gray');
        a.rm('h-r0 h-r1', 'sc-same'); a.add('h-r0 h-r1 h-r2', 'sc-uniq');
        [0, 1, 2].forEach(function (k) { a.set('h-r' + k + 'h', BC[k] + '…'); a.text('h-r' + k + 'p', ''); });
        a.set('h-dbh', 'users テーブル · bcrypt ハッシュ'); tone(a, 'h-db', 'green');
      }, wait: 3000 },
      { line: 15, say: 'さらに<b>意図的に遅く</b>作られています。コスト 12 = 2¹² ラウンドなので、1 回の推測ごとに相応の時間がかかります。', run: function (a) {
        a.hide('h-rt'); a.show('h-cost');
        a.css('h-b1', 'width', '100%'); a.css('h-b2', 'width', '4%');
      }, wait: 2800 },
      { line: [19, 20], say: 'ログイン時、<code>checkpw</code> は保存値からソルトを読み取り、入力を再ハッシュして比較します。', run: function (a) {
        a.hide('h-cost'); a.show('h-login'); a.add('h-r0', 'glow');
      }, wait: 2900 },
      { say: 'ソルト付きの遅いハッシュにより、盗まれたテーブルの解読は数秒ではなく何年もかかる作業になる。', run: function (a) {
        a.rm('h-r0', 'glow'); a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. HTTPS & the TLS Handshake ======================= */
  var CX = 85, SX = 405;
  var MY = [140, 186, 232, 278, 324];
  var msg = function (k, dir, label, lcls, wcls) {
    var y = MY[k], d = dir > 0 ? 'M ' + (CX + 2) + ' ' + y + ' L ' + (SX - 4) + ' ' + y : 'M ' + (SX - 2) + ' ' + y + ' L ' + (CX + 4) + ' ' + y;
    return { w: wire('t-m' + k, d, { cls: 'sc-msg ' + (wcls || '') }), l: I('t-l' + k, 95, y - 22, label, { w: 300, cls: 'sc-ml ' + (lcls || '') + ' hidden' }) };
  };
  var TM = [
    msg(0, 1, 'ClientHello · 鍵共有 A · SNI'),
    msg(1, -1, 'ServerHello · 鍵共有 B'),
    msg(2, -1, '🔒 {Certificate · CertVerify · Finished}', 'sc-e', 'sc-encw'),
    msg(3, 1, '🔒 {Finished} + {GET /}', 'sc-e', 'sc-encw'),
    msg(4, -1, '🔒 {HTTP 200 OK · page}', 'sc-a', 'sc-appw')
  ];
  var tSend = function (a, k, dir, label, cls) {
    var y = MY[k];
    if (dir > 0) a.send([CX, y], [SX, y], label, cls); else a.send([SX, y], [CX, y], label, cls);
  };
  var tCard = function (a, id) { a.hide('t-ec t-ch t-ks t-eve'); if (id) a.show(id); };
  S.push({
    id: 'tls-handshake', title: 'HTTPS と TLS ハンドシェイク', pillar: 'ネットワークセキュリティ', file: 'terminal', lang: 'shell',
    tag: 'TLS 1.3 は 1 回のラウンドトリップで、<b>サーバーが誰かを証明</b>し、他の誰にも計算できない<b>新しい鍵</b>に合意します。',
    code: [
      '# open a TLS 1.3 connection, print details',
      'openssl s_client \\',
      '  -connect example.com:443 \\',
      '  -servername example.com -tls1_3',
      '# --- output (trimmed) ---',
      'depth=2 CN = Example Root CA',
      'verify return:1',
      'depth=1 CN = Example Intermediate CA',
      'verify return:1',
      'depth=0 CN = example.com',
      'verify return:1',
      '---',
      'Certificate chain',
      ' 0 s:CN = example.com',
      '   i:CN = Example Intermediate CA',
      '---',
      'Server Temp Key: X25519, 253 bits',
      '    Protocol  : TLSv1.3',
      '    Cipher    : TLS_AES_256_GCM_SHA384',
      'Verify return code: 0 (ok)'
    ].join('\n'),
    html: svg(
      path('t-life0', 'M ' + CX + ' 102 L ' + CX + ' 372', 'sc-life sc-off') +
      path('t-life1', 'M ' + SX + ' 102 L ' + SX + ' 372', 'sc-life sc-off') +
      path('t-brk', 'M 70 ' + MY[0] + ' L 60 ' + MY[0] + ' L 60 ' + MY[2] + ' L 70 ' + MY[2], 'sc-brk sc-off') +
      TM.map(function (m) { return m.w; }).join('')) +
      TM.map(function (m) { return m.l; }).join('') +
      I('t-url', 160, 12, '⋯ https://example.com', { w: 250, cls: 'sc-url gray hidden' }) +
      box('t-cl', 20, 54, 130, 48, '🌐 ブラウザ', 'client', 'blue hidden') +
      box('t-sv', 330, 54, 150, 48, 'example.com', 'サーバー :443', 'purple hidden') +
      I('t-rtt', 6, 176, '1 RTT', { w: 50, cls: 'sc-note amber hidden' }) +
      I('t-ec', 500, 54, '<div class="hd">ECDHE 鍵交換 · X25519</div>' +
        '<div class="sc-line">クライアント：秘密値 a → A = a·G を送信</div>' +
        '<div class="sc-line" id="t-ec2">サーバー：秘密値 b → B = b·G を送信</div>' +
        '<div class="sc-line sc-ghost" id="t-ec3">クライアント a·B  =  b·A サーバー</div>' +
        '<div class="sc-line sc-good sc-ghost" id="t-ec4">→ 同じ共有シークレット S</div>' +
        '<div class="sc-line sc-sub sc-ghost" id="t-ec5">Eve に見えるのは A と B だけ → S は分からない</div>', { w: 280, cls: 'card amber hidden' }) +
      I('t-ch', 500, 54, '<div class="hd">certificate chain</div>' +
        '<div class="sc-cert" id="t-c0">Example Root CA<small>ブラウザのトラストストア内</small></div>' +
        '<div class="sc-up">↓ 署名</div>' +
        '<div class="sc-cert" id="t-c1">Example Intermediate CA<small>発行元 CA</small></div>' +
        '<div class="sc-up">↓ 署名</div>' +
        '<div class="sc-cert" id="t-c2">example.com<small>CertVerify の鍵 ✓</small></div>' +
        '<div class="row" id="t-chk"><span class="chip green">✓ 署名</span><span class="chip green">✓ 名前</span><span class="chip green">✓ 有効期間</span></div>', { w: 280, cls: 'card green hidden' }) +
      I('t-ks', 500, 54, '<div class="hd">鍵スケジュール · HKDF</div><div class="sc-flow">' +
        '<div class="sc-step">S + 全メッセージのハッシュ</div>' +
        '<div class="sc-step">→ <b>ハンドシェイク鍵</b>（証明書、Finished）</div>' +
        '<div class="sc-step">→ <b>アプリケーション鍵</b>（データ）</div>' +
        '<div class="sc-line sc-good">クライアントの鍵 = サーバーの鍵 🔒</div>' +
        '<div class="sc-line sc-sub">暗号：AES-256-GCM</div></div>', { w: 280, cls: 'card purple hidden' }) +
      I('t-eve', 500, 54, '<div class="hd">🕵 通信路上で Eve に見えるもの</div>' +
        '<div class="sc-line sc-sub">http://（TLS なし）</div>' +
        '<div class="sc-wire-bytes sc-leak">POST /login  pw=hunter2</div>' +
        '<div class="sc-line sc-sub">https://（TLS 1.3）</div>' +
        '<div class="sc-wire-bytes sc-safe">17 03 03 00 4a · 8f 2c e1 …</div>' +
        '<div class="sc-line sc-sub">それでも見えるもの：IP、SNI 名、</div>' +
        '<div class="sc-line sc-sub">サイズとタイミング</div>', { w: 280, cls: 'card gray hidden' }) +
      moral(398, 'TLS = 検証された身元（証明書） + 新しい共有鍵（ECDHE） + 暗号化'),
    steps: [
      { line: [1, 2, 3], say: 'ブラウザは <b>ClientHello</b> で始めます：TLS 1.3、対応する暗号スイート、接続先の名前（SNI）、ECDHE の鍵共有 <b>A</b>。', run: function (a) {
        a.show('t-cl t-sv t-url'); on(a, 't-life0 t-life1');
        a.draw('t-m0'); a.show('t-l0'); tSend(a, 0, 1, 'hello', '');
      }, wait: 2700 },
      { line: 16, say: 'サーバーは暗号を選び、自分の鍵共有 <b>B</b> を載せた <b>ServerHello</b> で応答します。', run: function (a) {
        a.draw('t-m1'); a.show('t-l1'); tSend(a, 1, -1, 'hello', '');
        tCard(a, 't-ec');
      }, wait: 2600 },
      { line: 16, say: '<b>ECDHE</b>：双方が自分の秘密値を相手の共有値と組み合わせ、どちらも<b>同じシークレット S</b> にたどり着きます。', run: function (a) {
        a.rm('t-ec3 t-ec4 t-ec5', 'sc-ghost'); a.add('t-ec', 'glow');
      }, wait: 2900 },
      { line: [12, 13, 14], say: 'すでに暗号化された状態で、サーバーは<b>証明書</b>、鍵を持っていることを証明する署名、Finished を送ります。', run: function (a) {
        a.rm('t-ec', 'glow');
        a.draw('t-m2'); a.show('t-l2'); tSend(a, 2, -1, '🔒 証明書', 'sc-enc');
      }, wait: 2600 },
      { line: [5, 6, 7, 8, 9, 10], say: 'ブラウザはチェーンをたどります：example.com ← 中間 CA ← <b>すでに信頼しているルート CA</b>。', run: function (a) {
        tCard(a, 't-ch'); a.hide('t-chk');
        a.add('t-c2', 'sc-chk');
        a.later(600, function () { a.rm('t-c2', 'sc-chk'); a.add('t-c2', 'sc-ok'); a.add('t-c1', 'sc-chk'); });
        a.later(1200, function () { a.rm('t-c1', 'sc-chk'); a.add('t-c1', 'sc-ok'); a.add('t-c0', 'sc-ok'); a.show('t-chk'); });
      }, wait: 3000 },
      { line: [17, 18], say: '双方が同じセッション鍵を導出します。わずか <b>1 ラウンドトリップ</b>で、ブラウザは Finished とリクエストを送ります。', run: function (a) {
        tCard(a, 't-ks');
        on(a, 't-brk'); a.show('t-rtt');
        a.draw('t-m3'); a.show('t-l3'); tSend(a, 3, 1, '🔒 GET /', 'sc-enc');
      }, wait: 2900 },
      { line: 19, say: 'レスポンスは AES-256-GCM で暗号化されて戻り、ブラウザに<b>鍵マーク</b>が表示されます。', run: function (a) {
        a.draw('t-m4'); a.show('t-l4'); tSend(a, 4, -1, '🔒 200 OK', 'ok');
        a.later(700, function () { a.set('t-url', '🔒 https://example.com'); tone(a, 't-url', 'green'); });
      }, wait: 2600 },
      { line: 3, say: '通信路上の Eve：平文の HTTP ではパスワードが漏れます。TLS なら残るのは IP、SNI 名、サイズなどのメタデータだけです。', run: function (a) {
        tCard(a, 't-eve');
      }, wait: 3000 },
      { say: '証明書が「誰か？」に答え、ECDHE が「どの鍵か？」に答え、AES-GCM が内容を秘密に保つ。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. Authentication: Sessions, Tokens & MFA ======================= */
  /* JWT signed with HS256, secret "example-secret", payload {"sub":"alice","role":"user","exp":1767226500} */
  var JWT_H = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9';
  var JWT_P = 'eyJzdWIiOiJhbGljZSIsInJvbGUiOiJ1c2VyIiwiZXhwIjoxNzY3MjI2NTAwfQ';
  var JWT_P2 = 'eyJzdWIiOiJhbGljZSIsInJvbGUiOiJhZG1pbiIsImV4cCI6MTc2NzIyNjUwMH0'; /* role → admin */
  var JWT_S = 'T1opFcSjWo_95XWYzwLebm9azlrvmOUXqlOoSgxOFM4';
  /* RFC 6238 TOTP (SHA-1, 30 s, 6 digits), secret JBSWY3DPEHPK3PXP, at t = 1767225600 and t + 30 */
  var OTP = ['260 025', '307 890'];
  var AB = 'a-br', AS = 'a-sv', AD = 'a-db';
  S.push({
    id: 'authentication', title: '認証：セッション、トークン、MFA', pillar: 'アイデンティティ', file: 'auth.py',
    tag: '<b>パスワード + 第 2 要素</b>で一度だけ本人であることを証明し、その証明を<b>保護された Cookie</b> または<b>署名付きトークン</b>で持ち運びます。',
    code: [
      'import bcrypt, jwt, pyotp, secrets',
      '',
      'def login(user, pw, code, resp):',
      '    row = db.get_user(user)',
      '    if not bcrypt.checkpw(pw, row.hash):',
      '        return 401   # wrong password',
      '    # MFA: 6 digits, new code every 30 s',
      '    totp = pyotp.TOTP(row.totp_secret)',
      '    if not totp.verify(code):',
      '        return 401   # no valid code',
      '    # A) server-side session + cookie',
      '    sid = secrets.token_urlsafe(32)',
      '    sessions[sid] = user',
      '    resp.set_cookie("sid", sid,',
      '        httponly=True, secure=True,',
      '        samesite="Lax")',
      '    # B) or a signed, stateless JWT',
      '    return jwt.encode({"sub": user,',
      '        "role": "user", "exp": now + 900},',
      '        SECRET, algorithm="HS256")',
      '',
      '# every request: signature checked first',
      'claims = jwt.decode(token, SECRET,',
      '    algorithms=["HS256"])  # else error'
    ].join('\n'),
    html: svg() +
      I(AB, 20, 54, '<div class="hd" id="a-brh">🌐 ブラウザ · alice</div>' + field('user', 'a-u', 'alice') +
        field('password', 'a-pw', '●●●●●●●●●●●') + field('code', 'a-code', '— — —'), { w: 230, cls: 'card blue hidden' }) +
      box(AS, 300, 54, 200, 56, 'サーバー', 'POST /login', 'gray hidden') +
      I(AD, 550, 54, '<div class="hd">users · alice</div>' + field('hash', 'a-h', '$2b$12$Qm3v…') + field('totp key', 'a-ts', 'JBSW… 共有'), { w: 230, cls: 'card gray hidden' }) +
      I('a-ph', 300, 130, '<div class="hd">📱 認証アプリ</div><div class="sc-otp" id="a-otp">' + OTP[0] + '</div>' +
        '<span class="sc-tbar"><i id="a-tb"></i></span><div class="sc-tl" id="a-tl">30 秒ごとに新しいコード</div>', { w: 200, cls: 'card purple hidden' }) +
      I('a-ss', 550, 166, '<div class="hd">セッション（サーバー）</div>' + field('Hk2pQ9vXr4…', 'a-sid', '→ alice'), { w: 230, cls: 'card amber hidden' }) +
      I('a-ck', 20, 244, '<div class="hd">Set-Cookie: sid=Hk2pQ9vXr4…</div>' +
        '<div class="sc-flag"><b>HttpOnly</b><span>JavaScript から読めない</span></div>' +
        '<div class="sc-flag"><b>Secure</b><span>HTTPS でのみ送信</span></div>' +
        '<div class="sc-flag"><b>SameSite=Lax</b><span>クロスサイトの POST なし</span></div>', { w: 370, cls: 'card amber hidden' }) +
      I('a-jwt', 410, 244, '<div class="hd">JWT = header.payload.signature</div>' +
        '<div class="sc-jwt sc-jh">' + JWT_H + '</div>' +
        '<div class="sc-jwt sc-jp" id="a-jp">' + JWT_P.slice(0, 36) + '…</div>' +
        '<div class="sc-jwt sc-js">' + JWT_S + '</div>' +
        '<div class="sc-verdict green" id="a-jv">ペイロード：sub alice · role user</div>', { w: 370, cls: 'card blue hidden' }) +
      moral(398, 'ハッシュを確認し、第 2 要素を要求し、その後は保護された Cookie か署名付きトークンで身元を持ち運ぶ'),
    steps: [
      { line: [2, 3], say: 'Alice がユーザー名とパスワードを（HTTPS で）送信し、サーバーは彼女のユーザー行を読み込みます。', run: function (a) {
        a.show(AB + ' ' + AS + ' ' + AD);
        a.send(AB, AS, 'alice + パスワード', '');
        a.later(750, function () { a.send(AS, AD, 'get alice', ''); status(a, AS, 'blue', 'チェック中…'); });
      }, wait: 2600 },
      { line: [4, 5], say: 'サーバーは保存されたソルトでパスワードを再ハッシュし、一致します ✓。パスワードそのものは決して保存されません。', run: function (a) {
        a.add(AD, 'glow'); tone(a, AD, 'green'); status(a, AS, 'green', 'パスワード ✓');
      }, wait: 2600 },
      { line: [6, 7, 8], say: '<b>MFA</b>：彼女の認証アプリは、共有シークレット + 時刻から <b>' + OTP[0] + '</b> を導出します。コードは 30 秒ごとに変わります。', run: function (a) {
        a.rm(AD, 'glow'); a.show('a-ph'); a.css('a-tb', 'width', '70%'); a.text('a-tl', 'この時間枠の残り 21 秒');
        a.later(600, function () { a.set('a-code', OTP[0]); });
        a.later(1200, function () { a.send(AB, AS, OTP[0], ''); });
        a.later(1900, function () { status(a, AS, 'green', 'パスワード ✓ · コード ✓'); });
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14, 15], say: '方式 A：ランダムな<b>セッション ID</b> をサーバーに保存し、保護フラグを付けた Cookie として設定します。', run: function (a) {
        a.show('a-ss');
        a.send(AS, AB, 'Set-Cookie', 'ok');
        a.later(700, function () { a.show('a-ck'); });
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: '方式 B：<b>JWT</b>。header.payload.signature の形で、サーバーのシークレットで署名します。サーバー側には何も保存しません。', run: function (a) {
        a.send(AS, AB, 'JWT', 'ok');
        a.later(700, function () { a.show('a-jwt'); });
      }, wait: 3000 },
      { line: [21, 22, 23], say: '<code>role</code> を <code>admin</code> に書き換えると、ペイロードが変わり、HMAC が署名と一致しなくなります → <b>拒否</b>。', run: function (a) {
        a.set('a-jp', JWT_P2.slice(0, 36) + '…'); a.add('a-jp', 'sc-tamp');
        a.later(700, function () { a.set('a-jv', '✕ 署名の不一致 → 401'); tone(a, 'a-jv', 'red'); a.flash('a-jwt', 'shake'); });
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: '<b>盗んだパスワードだけでは失敗</b>します：Mallory はハッシュの確認を通過しますが、Alice の現在のコードを持っていません → 401。', run: function (a) {
        a.set('a-brh', '🕵 Mallory · 盗んだパスワード'); tone(a, AB, 'red');
        a.set('a-code', '??? ???'); a.set('a-otp', OTP[1]); a.css('a-tb', 'width', '100%'); a.text('a-tl', '新しい時間枠 · コードが変わった');
        status(a, AS, 'gray', 'チェック中…');
        a.send(AB, AS, 'パスワード ✓ + ???', 'bad');
        a.later(800, function () { status(a, AS, 'red', 'コード ✕ → 401'); a.flash(AS, 'shake'); });
      }, wait: 3000 },
      { say: '知っているもの + 持っているもの。その後は、ブラウザとサーバーが信頼できる資格情報を使う。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. SQL Injection & Parameterized Queries ======================= */
  var INP = '\' OR \'1\'=\'1';
  var SQL_BAD = '<span class="sc-kw">SELECT</span> * <span class="sc-kw">FROM</span> users <span class="sc-kw">WHERE</span><br>' +
    'name = <span class="sc-val">\'alice\'</span> <span class="sc-kw">AND</span> password = \'<span class="sc-inj">' + INP + '</span>\'';
  var SQL_OK = '<span class="sc-kw">SELECT</span> * <span class="sc-kw">FROM</span> users <span class="sc-kw">WHERE</span><br>' +
    'name = <span class="sc-ph">?</span> <span class="sc-kw">AND</span> password = <span class="sc-ph">?</span>';
  S.push({
    id: 'sql-injection', title: 'SQL インジェクションとパラメータ化クエリ', pillar: 'アプリケーションセキュリティ', file: 'login.py',
    tag: '入力を SQL に連結すると、データが<b>コード</b>になってしまいます。プレースホルダーを使えば、入力は常に<b>データ</b>のままです。',
    code: [
      'name = form["user"]   # alice',
      'pw   = form["pass"]   # \' OR \'1\'=\'1',
      '',
      '# VULNERABLE: input pasted into SQL text',
      'q = ("SELECT * FROM users WHERE "',
      '     "name = \'" + name + "\' AND "',
      '     "password = \'" + pw + "\'")',
      'rows = db.execute(q).fetchall()',
      '',
      '# FIXED: placeholders; values sent apart',
      'q = ("SELECT * FROM users WHERE "',
      '     "name = ? AND password = ?")',
      'rows = db.execute(q, (name, pw))',
      '',
      '# least privilege: read-only DB account',
      '#   GRANT SELECT ON users TO app_ro;',
      '# ORMs parameterize for you:',
      'User.query.filter_by(name=name).first()'
    ].join('\n'),
    html: svg() +
      I('s-form', 20, 54, '<div class="hd">login form</div>' + field('user', 's-u', 'alice') +
        field('password', 's-pw', '<span class="sc-red">' + INP + '</span>'), { w: 230, cls: 'card blue hidden' }) +
      I('s-db', 20, 186, '<div class="hd">users</div>' +
        '<div class="sc-tr sc-th sc-rt"><span>id · name</span><span>password</span></div>' +
        ['1 · alice', '2 · bob', '3 · carol'].map(function (n, k) {
          return '<div class="sc-tr sc-rt" id="s-r' + k + '"><span>' + n + '</span><span>••••••</span></div>';
        }).join(''), { w: 230, cls: 'card gray hidden' }) +
      I('s-q', 270, 54, '<div class="hd" id="s-qh">DB に送られるクエリ文字列</div><div class="sc-sql" id="s-sql">' + SQL_BAD + '</div>', { w: 510, cls: 'card red hidden' }) +
      I('s-p', 270, 150, '<div class="hd">DB での解釈 · AND は OR より先に結合</div>' +
        '<div class="sc-sql">(name = \'alice\' <span class="sc-kw">AND</span> password = \'\')  → FALSE</div>' +
        '<div class="sc-sql"><span class="sc-kw">OR</span> <span class="sc-inj">\'1\'=\'1\'</span>  → TRUE</div>' +
        '<div class="sc-sql sc-red">FALSE OR TRUE = すべての行で TRUE</div>', { w: 510, cls: 'card amber hidden' }) +
      I('s-par', 270, 150, '<div class="hd">パラメータ · 別送され、常にデータ</div>' +
        '<div class="sc-sql">?1 → <span class="sc-val">"alice"</span></div>' +
        '<div class="sc-sql">?2 → <span class="sc-val">"' + INP + '"</span>  （わずか 11 文字）</div>' +
        '<div class="sc-sql sc-grn">password = その文字列そのもの → 一致なし</div>', { w: 510, cls: 'card purple hidden' }) +
      I('s-res', 270, 266, '3 行が一致 → alice としてログイン ⚠<small>パスワード不要</small>', { w: 510, cls: 'sc-res red hidden' }) +
      I('s-ok', 270, 266, '0 行 → ログイン失敗 ✓<small>入力はクエリの構造に一切触れていない</small>', { w: 510, cls: 'sc-res green hidden' }) +
      I('s-priv', 20, 340, 'app_ro: <span class="chip green">SELECT ✓</span> <span class="chip red">UPDATE ✕</span> <span class="chip red">DROP ✕</span>', { w: 370, cls: 'sc-res gray hidden' }) +
      I('s-orm', 410, 340, 'ORM → パラメータ化 SQL ✓', { w: 370, cls: 'sc-res blue hidden', style: 'padding-top:12px;padding-bottom:12px;' }) +
      moral(398, 'コードとデータを分離する：パラメータ化クエリ + 最小権限'),
    steps: [
      { line: [0, 1], say: 'ログインフォームに、パスワードとして定番の入力 <code>' + INP + '</code> が送られます。', run: function (a) {
        a.show('s-form s-db'); a.add('s-form', 'glow');
      }, wait: 2400 },
      { line: [3, 4, 5, 6], say: '文字列連結によって SQL に貼り付けられ、その最初の引用符がパスワード文字列を早々に<b>閉じて</b>しまいます。', run: function (a) {
        a.rm('s-form', 'glow');
        a.send('s-form', [520, 110], INP, 'bad');
        a.later(700, function () { a.show('s-q'); a.flash('s-q'); });
      }, wait: 2800 },
      { line: 7, say: 'DB はこれを解析します。AND が先に結合されるため、<code>OR \'1\'=\'1\'</code> が独立し、WHERE は<b>常に真</b>になります。', run: function (a) {
        a.show('s-p');
      }, wait: 3000 },
      { line: 7, say: 'すべての行が一致し、アプリは最初の行としてログインします。<b>alice として、彼女のパスワードなしで</b>。', run: function (a) {
        a.add('s-r0 s-r1 s-r2', 'sc-hit'); tone(a, 's-db', 'red');
        a.later(500, function () { a.show('s-res'); a.flash('s-res', 'shake'); });
      }, wait: 2800 },
      { line: [9, 10, 11], say: '対策：<b>パラメータ化クエリ</b>。<code>?</code> プレースホルダーを含む SQL 文は、入力が届く前に確定しています。', run: function (a) {
        a.hide('s-p s-res'); a.rm('s-r0 s-r1 s-r2', 'sc-hit'); tone(a, 's-db', 'gray');
        a.set('s-qh', 'クエリ文 · 固定、ユーザーデータなし'); a.text('s-sql', SQL_OK); tone(a, 's-q', 'green');
      }, wait: 2800 },
      { line: 12, say: '値は<b>データ</b>として別に送られます。パスワードはその文字列そのものと比較され → 0 行、ログインは失敗します。', run: function (a) {
        a.show('s-par');
        a.later(600, function () { a.add('s-r0 s-r1 s-r2', 'sc-miss'); a.show('s-ok'); });
      }, wait: 3000 },
      { line: [14, 15], say: '<b>最小権限</b>：アプリの DB アカウントは SELECT しかできないため、バグが 1 つあってもテーブルを削除・書き換えされることはありません。', run: function (a) {
        a.show('s-priv');
      }, wait: 2600 },
      { line: [16, 17], say: 'ORM やクエリビルダーはパラメータ化を自動で行います。文字列の書式化で SQL を組み立ててはいけません。', run: function (a) {
        a.show('s-orm');
      }, wait: 2600 },
      { say: 'ユーザー入力は常にデータであり、決して SQL の一部ではない。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Cross-Site Scripting & Output Encoding ======================= */
  var PAY = '<script>alert(1)</script>';            /* shown only as escaped text */
  var SRC_BAD = E('<p>') + '<span class="sc-inj">' + E(PAY) + '</span>' + E('</p>');
  var SRC_OK = E('<p>') + '<span class="sc-enc">' + E(E(PAY)) + '</span>' + E('</p>');
  S.push({
    id: 'xss', title: 'クロスサイトスクリプティングと出力エンコーディング', pillar: 'アプリケーションセキュリティ', file: 'comments.py',
    tag: 'ユーザーのテキストが生の HTML としてページに届くと、コメントが<b>他人のブラウザで動くコード</b>になりえます。テキストとしてエンコードしましょう。',
    code: [
      '# VULNERABLE: user text pasted as raw HTML',
      'def show(c):',
      '    return "<p>" + c.text + "</p>"',
      '',
      '# FIX 1: encode the output for HTML',
      'from markupsafe import escape',
      'def show(c):',
      '    return f"<p>{escape(c.text)}</p>"',
      '# "<" becomes "&lt;", ">" becomes "&gt;"',
      '',
      '# FIX 2: templates auto-escape',
      '#   post.html:  <p>{{ c.text }}</p>',
      'render_template("post.html", c=c)',
      '',
      '# FIX 3: CSP: no inline scripts run',
      'h = resp.headers',
      'h["Content-Security-Policy"] = (',
      '    "script-src \'self\'")',
      '# FIX 4: session cookie hidden from JS',
      'resp.set_cookie("sid", sid, httponly=True)'
    ].join('\n'),
    html: svg() +
      I('x-form', 20, 54, '<div class="hd">コメント欄 · 公開</div><div class="sc-ta">' + E(PAY) + '</div>' +
        '<div class="row"><span class="chip blue">投稿</span></div>', { w: 250, cls: 'card blue hidden' }) +
      I('x-sv', 290, 54, '<div class="hd">サーバー · コメント</div><div class="sc-line sc-sub">#42 をそのまま保存</div>' +
        '<div class="sc-line">' + E(PAY) + '</div>', { w: 214, cls: 'card gray hidden' }) +
      I('x-src', 20, 176, '<div class="hd" id="x-srch">サーバーが Bob に送る HTML</div><div class="sc-src" id="x-sl">' + SRC_BAD + '</div>', { w: 484, cls: 'card red hidden' }) +
      I('x-win', 520, 54, '<div class="sc-wbar"><i></i><i></i><i></i><span>example.com/post/7 · Bob</span></div>' +
        '<div class="sc-wbody"><h5>コメント</h5>' +
        '<div class="sc-cm"><b>Ann</b>素晴らしい記事です！</div>' +
        '<div class="sc-cm" id="x-c2"><b>#42</b><span id="x-c2t"></span></div></div>', { w: 260, h: 324, cls: 'sc-win hidden' }) +
      I('x-al', 540, 168, '<b>example.com の表示</b>1<span class="sc-okb">OK</span>', { w: 220, cls: 'sc-alert hidden' }) +
      I('x-ck', 532, 238, 'document.cookie → "sid=Hk2p…"', { w: 236, cls: 'sc-con red hidden' }) +
      I('x-csp', 532, 280, 'インラインスクリプトを拒否（CSP）', { w: 236, cls: 'sc-con amber hidden' }) +
      I('x-ck2', 532, 322, 'document.cookie → "" ✓', { w: 236, cls: 'sc-con green hidden' }) +
      I('x-f1', 20, 262, '<b>1 · 出力をエンコード</b><span>&lt; → &amp;lt;   &gt; → &amp;gt;</span>', { w: 236, cls: 'sc-def hidden' }) +
      I('x-f2', 268, 262, '<b>2 · 自動エスケープするテンプレート</b><span>{{ c.text }} はテキスト</span>', { w: 236, cls: 'sc-def hidden' }) +
      I('x-f3', 20, 322, '<b>3 · CSP ヘッダー</b><span>script-src \'self\'</span>', { w: 236, cls: 'sc-def hidden' }) +
      I('x-f4', 268, 322, '<b>4 · HttpOnly Cookie</b><span>JS から sid を読めない</span>', { w: 236, cls: 'sc-def hidden' }) +
      moral(398, 'ユーザー入力はテキストとして扱う：出力をエンコードし、自動エスケープし、CSP と HttpOnly を加える'),
    steps: [
      { line: [0, 1, 2], say: '誰かが HTML を含むコメントを投稿します。定番の <code>' + E(PAY) + '</code>.', run: function (a) {
        a.show('x-form x-win');
        a.send('x-form', 'x-sv', 'POST', '');
        a.later(700, function () { a.show('x-sv'); });
      }, wait: 2600 },
      { line: 2, say: '脆弱なコードはそれを<b>生の HTML</b> としてページに貼り付けます。タグはそのまま残ります。', run: function (a) {
        a.show('x-src'); a.flash('x-src');
      }, wait: 2600 },
      { line: 2, say: 'Bob がページを開くと、ブラウザはタグを<b>コードとして実行</b>します。ここでは無害なアラートで代用しています。', run: function (a) {
        a.send('x-src', 'x-win', 'page', '');
        a.later(700, function () { a.add('x-c2', 'sc-pwn'); a.text('x-c2t', ''); a.show('x-al'); });
      }, wait: 2800 },
      { line: 2, say: 'そのスクリプトは <b>example.com 上で Bob として</b>実行されます。Cookie を読んだり、Bob になりすまして操作したりできます。', run: function (a) {
        a.hide('x-al'); a.show('x-ck'); a.flash('x-ck');
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 8], say: '対策 1：<b>出力をエンコード</b>します。<code>&lt;</code> は <code>&amp;lt;</code> になるため、ブラウザは実行せずテキストとして表示します。', run: function (a) {
        a.hide('x-ck x-al'); a.rm('x-c2', 'sc-pwn');
        a.set('x-srch', 'Bob に送る HTML · エンコード済み'); a.set('x-sl', SRC_OK); tone(a, 'x-src', 'green');
        a.later(600, function () { a.set('x-c2t', '<code>' + E(PAY) + '</code>'); });
        a.show('x-f1');
      }, wait: 3000 },
      { line: [10, 11, 12], say: '対策 2：Jinja2 のようなテンプレートは <code>{{ … }}</code> をデフォルトで<b>自動エスケープ</b>します。エスケープし忘れることがありません。', run: function (a) {
        a.show('x-f2');
      }, wait: 2600 },
      { line: [14, 15, 16, 17], say: '対策 3：<b>Content-Security-Policy</b> により、たとえすり抜けてもブラウザはインラインスクリプトを拒否します。', run: function (a) {
        a.show('x-f3 x-csp');
      }, wait: 2800 },
      { line: [18, 19], say: '対策 4：<b>HttpOnly</b> のセッション Cookie は JavaScript から見えません。<code>document.cookie</code> でも取得できません。', run: function (a) {
        a.show('x-f4 x-ck2');
      }, wait: 2800 },
      { say: '根本的な対策はエンコード。CSP と HttpOnly は、何かがすり抜けたときの被害を抑える。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.SEC_SCENES = S;
})();
