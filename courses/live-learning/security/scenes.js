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
    id: 'encryption', title: 'Symmetric vs Asymmetric Encryption', pillar: 'Cryptography', file: 'crypto_demo.py',
    tag: 'One shared key is fast but hard to hand over; a <b>public / private key pair</b> solves the hand-over. Real systems use both.',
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
      I('e-mode', 270, 52, 'SYMMETRIC · one shared key', { w: 260, cls: 'sc-mode blue hidden' }) +
      I('e-netl', 330, 116, 'network', { w: 140, cls: 'sc-note' }) +
      I('e-al', 24, 92, '<div class="hd">👩 Alice</div>' + field('key', 'e-alk', '—') + field('message', 'e-alm', 'meet at 9'), { w: 220, cls: 'card blue hidden' }) +
      I('e-bo', 556, 92, '<div class="hd">👨 Bob</div>' + field('key', 'e-bok', '—') + field('message', 'e-bom', '—'), { w: 220, cls: 'card purple hidden' }) +
      I('e-ev', 290, 170, '<div class="hd">🕵 Eve · copies traffic</div>' + field('sees', 'e-evs', '—') + field('can read?', 'e-evr', '—'), { w: 220, cls: 'card gray hidden' }) +
      I('e-apub', 24, 206, '🔓 Bob’s public key', { w: 220, cls: 'sc-kc green hidden' }) +
      I('e-pub', 556, 206, '🔓 public · share freely', { w: 220, cls: 'sc-kc green hidden' }) +
      I('e-priv', 556, 246, '🔑 private · never leaves', { w: 220, cls: 'sc-kc red hidden' }) +
      I('e-sym', 24, 296, '<div class="hd">Symmetric · AES (Fernet)</div>' +
        '<div class="sc-line">same key locks &amp; unlocks</div><div class="sc-line">fast → bulk data</div>', { w: 360, cls: 'card blue hidden' }) +
      I('e-asym', 416, 296, '<div class="hd">Asymmetric · RSA / ECC</div>' +
        '<div class="sc-line">public locks · only private unlocks</div><div class="sc-line">slow → small data (RSA-2048 ≤ 190 B)</div>', { w: 360, cls: 'card purple hidden' }) +
      moral(398, 'Asymmetric shares the key, symmetric moves the data — the recipe behind HTTPS'),
    steps: [
      { line: [2, 3], say: 'Symmetric encryption: Alice creates <b>one secret key K</b> — the same key will lock and unlock.', run: function (a) {
        a.show('e-mode e-al e-bo e-ev'); on(a, 'e-tap');
        a.set('e-alk', '🔑 K'); a.add('e-al', 'glow');
      }, wait: 2400 },
      { line: 4, say: 'She encrypts <code>meet at 9</code> with K; the network (and Eve) only carry the token <code>gAAAAA…</code>.', run: function (a) {
        a.rm('e-al', 'glow');
        a.send(EA, EB, 'gAAAAA…', 'sc-ct'); toEve(a, 'gAAAAA…', 'sc-ct');
        a.later(800, function () { a.set('e-bom', 'gAAAAA…'); a.set('e-evs', 'gAAAAA…'); a.set('e-evr', 'no ✕'); });
      }, wait: 2600 },
      { line: 5, say: 'Decrypting needs the <b>very same key K</b>, which Bob doesn’t have yet. Symmetric ciphers like AES are fast.', run: function (a) {
        a.set('e-bok', 'needs K ?'); tone(a, 'e-bo', 'amber'); a.show('e-sym');
      }, wait: 2600 },
      { line: 2, say: 'The catch: if K itself crosses the network, Eve copies it and can read <b>everything</b>.', run: function (a) {
        a.set('e-mode', 'KEY-SHARING PROBLEM'); tone(a, 'e-mode', 'amber');
        a.send(EA, EB, '🔑 K', 'sc-key'); toEve(a, '🔑 K', 'sc-key');
        a.later(800, function () { a.set('e-evs', '🔑 K copied'); a.set('e-evr', 'yes ⚠'); tone(a, 'e-ev', 'red'); a.flash('e-ev', 'shake'); });
      }, wait: 2800 },
      { line: [12, 13, 14], say: 'Asymmetric: Bob makes a <b>key pair</b> — a public key anyone may have, a private key that never leaves him.', run: function (a) {
        a.set('e-mode', 'ASYMMETRIC · RSA key pair'); tone(a, 'e-mode', 'purple');
        tone(a, 'e-ev', 'gray'); a.set('e-evs', '—'); a.set('e-evr', '—');
        a.set('e-bom', '—'); a.set('e-bok', '—'); tone(a, 'e-bo', 'purple');
        a.show('e-pub e-priv');
        a.later(500, function () { a.send(EB, EA, '🔓 public', 'sc-pub'); toEve(a, '🔓 public', 'sc-pub'); });
        a.later(1300, function () { a.show('e-apub'); a.set('e-evs', '🔓 public key'); a.set('e-evr', 'harmless'); });
      }, wait: 2900 },
      { line: [15, 16, 17, 18], say: 'Alice locks K with Bob’s <b>public</b> key (RSA-OAEP); Eve sees 256 bytes the public key can’t unlock.', run: function (a) {
        a.add('e-apub', 'glow');
        a.send(EA, EB, '🔒 K · 256 B', 'sc-enc'); toEve(a, '256 B', 'sc-enc');
        a.later(800, function () { a.set('e-bom', '🔒 K (256 B)'); a.set('e-evs', '256 bytes'); a.set('e-evr', 'no ✕'); });
      }, wait: 2800 },
      { line: 19, say: 'Only Bob’s <b>private</b> key can unlock it — now Bob holds K too, and K never travelled in the clear.', run: function (a) {
        a.rm('e-apub', 'glow'); a.add('e-priv', 'glow');
        a.set('e-bok', '🔑 K'); a.set('e-bom', 'K unlocked ✓'); tone(a, 'e-bo', 'green'); a.show('e-asym');
      }, wait: 2800 },
      { line: [21, 22, 23], say: '<b>Hybrid</b>: slow RSA moved one small key; from now on fast AES with K carries every message.', run: function (a) {
        a.rm('e-priv', 'glow');
        a.set('e-mode', 'HYBRID · RSA + AES'); tone(a, 'e-mode', 'green');
        a.send(EA, EB, 'gAAAAA…', 'sc-ct'); toEve(a, 'gAAAAA…', 'sc-ct');
        a.later(800, function () { a.set('e-bom', 'meet at 9 ✓'); a.set('e-evs', 'gAAAAA…'); a.set('e-evr', 'no ✕'); });
      }, wait: 2900 },
      { say: 'Asymmetric crypto solves key exchange; symmetric crypto does the heavy lifting.', run: function (a) {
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
    id: 'password-hashing', title: 'Hashing & Password Storage', pillar: 'Cryptography', file: 'passwords.py',
    tag: 'A hash is a one-way <b>fingerprint</b>. Passwords get a unique <b>salt</b> and a deliberately <b>slow</b> hash.',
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
      I('h-rev', 24, 124, '✕ digest → input: impossible', { w: 264, cls: 'sc-kc red hidden' }) +
      I('h-in2', 24, 158, 'b"Hello"', { w: 120, cls: 'sc-inp hidden' }) +
      box('h-fn2', 164, 150, 124, 48, 'SHA-256', 'same function', 'blue hidden') +
      I('h-o2', 320, 140, '<div class="hd">sha256("Hello") · ' + nDiff + ' of 64 digits differ</div><div class="sc-hex sc-mark" id="h-x2">' + hexHtml(H_HELLO2, H_HELLO) + '</div>', { w: 456, cls: 'card amber hidden' }) +
      I('h-db', 24, 234, '<div class="hd" id="h-dbh">users table · stored password</div>' +
        '<div class="sc-tr sc-th"><span>user</span><span>stored</span><span>cracked</span></div>' +
        dbRow(0, 'alice') + dbRow(1, 'bob') + dbRow(2, 'carol'), { w: 476, cls: 'card gray hidden' }) +
      I('h-rt', 520, 234, '<div class="hd" id="h-rth">precomputed hash table</div>' +
        rtRow(0, H_123, '123456') + rtRow(1, H_QW, 'qwerty') + rtRow(2, H_PW123, 'password123') + rtRow(3, H_SUN, 'sunshine'), { w: 256, cls: 'card red hidden' }) +
      I('h-cost', 520, 234, '<div class="hd">guesses / second · 1 GPU</div>' +
        '<div class="sc-bar red"><span>SHA-256</span><span><span class="sc-trk"><i id="h-b1"></i></span><small>billions</small></span></div>' +
        '<div class="sc-bar green"><span>bcrypt 12</span><span><span class="sc-trk"><i id="h-b2"></i></span><small>thousands</small></span></div>' +
        '<div class="sc-line sc-sub">cost 12 → 2¹² = 4096 rounds</div>', { w: 256, cls: 'card green hidden' }) +
      I('h-login', 520, 234, '<div class="hd">login · checkpw</div>' +
        '<div class="sc-line">"password123"</div>' +
        '<div class="sc-line sc-sub">+ salt read from stored</div>' +
        '<div class="sc-line sc-sub">→ re-hash, compare</div>' +
        '<div class="sc-line sc-good">= stored ✓ login</div>' +
        '<div class="sc-line sc-bad">"password124" ✕</div>', { w: 256, cls: 'card blue hidden' }) +
      moral(398, 'Never store passwords — store salted, slow hashes and compare on login'),
    steps: [
      { line: [3, 4], say: 'A hash turns any input into a fixed 256-bit <b>fingerprint</b>: here <code>sha256("hello")</code>.', run: function (a) {
        a.show('h-in h-fn'); on(a, 'h-a1 h-a2');
        a.later(500, function () { a.show('h-o1'); });
      }, wait: 2600 },
      { line: [5, 6], say: '<b>Avalanche effect</b>: change one letter (<code>h</code> → <code>H</code>) and ' + nDiff + ' of 64 hex digits change.', run: function (a) {
        a.show('h-in2 h-fn2'); on(a, 'h-a3 h-a4');
        a.later(500, function () { a.show('h-o2'); });
      }, wait: 2800 },
      { line: 4, say: 'It is <b>one-way</b>: you can’t turn a digest back into the input — only hash a guess and compare.', run: function (a) {
        a.show('h-rev'); a.flash('h-rev');
      }, wait: 2400 },
      { line: [8, 9, 10, 11], say: 'Bad storage: a fast hash with no salt. Alice and Bob both chose <code>password123</code> → <b>identical</b> hashes.', run: function (a) {
        a.show('h-db');
        a.text('h-r0h', H_PW123.slice(0, 16) + '…'); a.text('h-r1h', H_PW123.slice(0, 16) + '…'); a.text('h-r2h', H_SUN.slice(0, 16) + '…');
        a.add('h-r0 h-r1', 'sc-same'); a.flash('h-r0 h-r1');
      }, wait: 2800 },
      { line: 12, say: 'Whoever steals this table looks the hashes up in a <b>precomputed table</b> of common passwords — cracked instantly.', run: function (a) {
        a.show('h-rt'); a.add('h-t2 h-t3', 'sc-hit');
        a.later(600, function () {
          a.text('h-r0p', 'password123'); a.text('h-r1p', 'password123'); a.text('h-r2p', 'sunshine');
          a.set('h-dbh', 'users table · stolen copy'); tone(a, 'h-db', 'red');
        });
      }, wait: 3000 },
      { line: [14, 15, 16, 17], say: 'Fix: bcrypt adds a <b>random salt</b> per user — same password, different hashes, useless lookup table.', run: function (a) {
        a.rm('h-t2 h-t3', 'sc-hit'); a.add('h-t0 h-t1 h-t2 h-t3', 'sc-miss'); a.set('h-rth', 'lookup table · ✕ no match'); tone(a, 'h-rt', 'gray');
        a.rm('h-r0 h-r1', 'sc-same'); a.add('h-r0 h-r1 h-r2', 'sc-uniq');
        [0, 1, 2].forEach(function (k) { a.set('h-r' + k + 'h', BC[k] + '…'); a.text('h-r' + k + 'p', ''); });
        a.set('h-dbh', 'users table · bcrypt hashes'); tone(a, 'h-db', 'green');
      }, wait: 3000 },
      { line: 15, say: 'It is also <b>slow on purpose</b>: cost 12 = 2¹² rounds, so each guess costs real time.', run: function (a) {
        a.hide('h-rt'); a.show('h-cost');
        a.css('h-b1', 'width', '100%'); a.css('h-b2', 'width', '4%');
      }, wait: 2800 },
      { line: [19, 20], say: 'On login, <code>checkpw</code> reads the salt from the stored value, re-hashes the attempt and compares.', run: function (a) {
        a.hide('h-cost'); a.show('h-login'); a.add('h-r0', 'glow');
      }, wait: 2900 },
      { say: 'Salted, slow hashes turn a stolen table into years of guessing instead of seconds.', run: function (a) {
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
    msg(0, 1, 'ClientHello · key share A · SNI'),
    msg(1, -1, 'ServerHello · key share B'),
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
    id: 'tls-handshake', title: 'HTTPS & the TLS Handshake', pillar: 'Network security', file: 'terminal', lang: 'shell',
    tag: 'In one round trip, TLS 1.3 <b>proves who the server is</b> and agrees on a <b>fresh key</b> nobody else can compute.',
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
      box('t-cl', 20, 54, 130, 48, '🌐 Browser', 'client', 'blue hidden') +
      box('t-sv', 330, 54, 150, 48, 'example.com', 'server :443', 'purple hidden') +
      I('t-rtt', 6, 176, '1 RTT', { w: 50, cls: 'sc-note amber hidden' }) +
      I('t-ec', 500, 54, '<div class="hd">ECDHE key exchange · X25519</div>' +
        '<div class="sc-line">client: secret a → sends A = a·G</div>' +
        '<div class="sc-line" id="t-ec2">server: secret b → sends B = b·G</div>' +
        '<div class="sc-line sc-ghost" id="t-ec3">client a·B  =  b·A server</div>' +
        '<div class="sc-line sc-good sc-ghost" id="t-ec4">→ same shared secret S</div>' +
        '<div class="sc-line sc-sub sc-ghost" id="t-ec5">Eve sees A and B only → no S</div>', { w: 280, cls: 'card amber hidden' }) +
      I('t-ch', 500, 54, '<div class="hd">certificate chain</div>' +
        '<div class="sc-cert" id="t-c0">Example Root CA<small>in the browser’s trust store</small></div>' +
        '<div class="sc-up">↓ signs</div>' +
        '<div class="sc-cert" id="t-c1">Example Intermediate CA<small>issuing CA</small></div>' +
        '<div class="sc-up">↓ signs</div>' +
        '<div class="sc-cert" id="t-c2">example.com<small>key in CertVerify ✓</small></div>' +
        '<div class="row" id="t-chk"><span class="chip green">✓ signatures</span><span class="chip green">✓ name</span><span class="chip green">✓ dates</span></div>', { w: 280, cls: 'card green hidden' }) +
      I('t-ks', 500, 54, '<div class="hd">key schedule · HKDF</div><div class="sc-flow">' +
        '<div class="sc-step">S + hash of all messages</div>' +
        '<div class="sc-step">→ <b>handshake keys</b> (cert, Finished)</div>' +
        '<div class="sc-step">→ <b>application keys</b> (data)</div>' +
        '<div class="sc-line sc-good">client key = server key 🔒</div>' +
        '<div class="sc-line sc-sub">cipher: AES-256-GCM</div></div>', { w: 280, cls: 'card purple hidden' }) +
      I('t-eve', 500, 54, '<div class="hd">🕵 what Eve sees on the wire</div>' +
        '<div class="sc-line sc-sub">http:// (no TLS)</div>' +
        '<div class="sc-wire-bytes sc-leak">POST /login  pw=hunter2</div>' +
        '<div class="sc-line sc-sub">https:// (TLS 1.3)</div>' +
        '<div class="sc-wire-bytes sc-safe">17 03 03 00 4a · 8f 2c e1 …</div>' +
        '<div class="sc-line sc-sub">still visible: IPs, SNI name,</div>' +
        '<div class="sc-line sc-sub">sizes and timing</div>', { w: 280, cls: 'card gray hidden' }) +
      moral(398, 'TLS = a verified identity (certificate) + a fresh shared key (ECDHE) + encryption'),
    steps: [
      { line: [1, 2, 3], say: 'The browser opens with <b>ClientHello</b>: TLS 1.3, its cipher suites, the name (SNI) and an ECDHE key share <b>A</b>.', run: function (a) {
        a.show('t-cl t-sv t-url'); on(a, 't-life0 t-life1');
        a.draw('t-m0'); a.show('t-l0'); tSend(a, 0, 1, 'hello', '');
      }, wait: 2700 },
      { line: 16, say: 'The server picks a cipher and answers with <b>ServerHello</b>, carrying its own key share <b>B</b>.', run: function (a) {
        a.draw('t-m1'); a.show('t-l1'); tSend(a, 1, -1, 'hello', '');
        tCard(a, 't-ec');
      }, wait: 2600 },
      { line: 16, say: '<b>ECDHE</b>: each side mixes its own secret with the other’s share — both reach the <b>same secret S</b>.', run: function (a) {
        a.rm('t-ec3 t-ec4 t-ec5', 'sc-ghost'); a.add('t-ec', 'glow');
      }, wait: 2900 },
      { line: [12, 13, 14], say: 'Already encrypted, the server sends its <b>certificate</b>, a signature proving it holds the key, and Finished.', run: function (a) {
        a.rm('t-ec', 'glow');
        a.draw('t-m2'); a.show('t-l2'); tSend(a, 2, -1, '🔒 cert', 'sc-enc');
      }, wait: 2600 },
      { line: [5, 6, 7, 8, 9, 10], say: 'The browser walks the chain: example.com ← Intermediate CA ← a <b>Root CA it already trusts</b>.', run: function (a) {
        tCard(a, 't-ch'); a.hide('t-chk');
        a.add('t-c2', 'sc-chk');
        a.later(600, function () { a.rm('t-c2', 'sc-chk'); a.add('t-c2', 'sc-ok'); a.add('t-c1', 'sc-chk'); });
        a.later(1200, function () { a.rm('t-c1', 'sc-chk'); a.add('t-c1', 'sc-ok'); a.add('t-c0', 'sc-ok'); a.show('t-chk'); });
      }, wait: 3000 },
      { line: [17, 18], say: 'Both derive the same session keys; after just <b>1 round trip</b> the browser sends Finished and its request.', run: function (a) {
        tCard(a, 't-ks');
        on(a, 't-brk'); a.show('t-rtt');
        a.draw('t-m3'); a.show('t-l3'); tSend(a, 3, 1, '🔒 GET /', 'sc-enc');
      }, wait: 2900 },
      { line: 19, say: 'The response comes back encrypted with AES-256-GCM — and the browser shows the <b>padlock</b>.', run: function (a) {
        a.draw('t-m4'); a.show('t-l4'); tSend(a, 4, -1, '🔒 200 OK', 'ok');
        a.later(700, function () { a.set('t-url', '🔒 https://example.com'); tone(a, 't-url', 'green'); });
      }, wait: 2600 },
      { line: 3, say: 'Eve on the wire: plain HTTP leaks the password; TLS leaves only metadata like IPs, the SNI name and sizes.', run: function (a) {
        tCard(a, 't-eve');
      }, wait: 3000 },
      { say: 'Certificates answer “who?”, ECDHE answers “which key?”, AES-GCM keeps it private.', run: function (a) {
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
    id: 'authentication', title: 'Authentication: Sessions, Tokens & MFA', pillar: 'Identity', file: 'auth.py',
    tag: 'Prove who you are once — <b>password + second factor</b> — then carry that proof in a <b>protected cookie</b> or a <b>signed token</b>.',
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
      I(AB, 20, 54, '<div class="hd" id="a-brh">🌐 Browser · alice</div>' + field('user', 'a-u', 'alice') +
        field('password', 'a-pw', '●●●●●●●●●●●') + field('code', 'a-code', '— — —'), { w: 230, cls: 'card blue hidden' }) +
      box(AS, 300, 54, 200, 56, 'Server', 'POST /login', 'gray hidden') +
      I(AD, 550, 54, '<div class="hd">users · alice</div>' + field('hash', 'a-h', '$2b$12$Qm3v…') + field('totp key', 'a-ts', 'JBSW… shared'), { w: 230, cls: 'card gray hidden' }) +
      I('a-ph', 300, 130, '<div class="hd">📱 Authenticator</div><div class="sc-otp" id="a-otp">' + OTP[0] + '</div>' +
        '<span class="sc-tbar"><i id="a-tb"></i></span><div class="sc-tl" id="a-tl">new code every 30 s</div>', { w: 200, cls: 'card purple hidden' }) +
      I('a-ss', 550, 166, '<div class="hd">sessions (server)</div>' + field('Hk2pQ9vXr4…', 'a-sid', '→ alice'), { w: 230, cls: 'card amber hidden' }) +
      I('a-ck', 20, 244, '<div class="hd">Set-Cookie: sid=Hk2pQ9vXr4…</div>' +
        '<div class="sc-flag"><b>HttpOnly</b><span>JavaScript can’t read it</span></div>' +
        '<div class="sc-flag"><b>Secure</b><span>sent over HTTPS only</span></div>' +
        '<div class="sc-flag"><b>SameSite=Lax</b><span>no cross-site POSTs</span></div>', { w: 370, cls: 'card amber hidden' }) +
      I('a-jwt', 410, 244, '<div class="hd">JWT = header.payload.signature</div>' +
        '<div class="sc-jwt sc-jh">' + JWT_H + '</div>' +
        '<div class="sc-jwt sc-jp" id="a-jp">' + JWT_P.slice(0, 36) + '…</div>' +
        '<div class="sc-jwt sc-js">' + JWT_S + '</div>' +
        '<div class="sc-verdict green" id="a-jv">payload: sub alice · role user</div>', { w: 370, cls: 'card blue hidden' }) +
      moral(398, 'Check the hash, require a second factor, then carry identity in a protected cookie or signed token'),
    steps: [
      { line: [2, 3], say: 'Alice submits her username and password (over HTTPS); the server loads her user row.', run: function (a) {
        a.show(AB + ' ' + AS + ' ' + AD);
        a.send(AB, AS, 'alice + pw', '');
        a.later(750, function () { a.send(AS, AD, 'get alice', ''); status(a, AS, 'blue', 'checking…'); });
      }, wait: 2600 },
      { line: [4, 5], say: 'The server re-hashes the password with the stored salt — it matches ✓. The password itself is never stored.', run: function (a) {
        a.add(AD, 'glow'); tone(a, AD, 'green'); status(a, AS, 'green', 'password ✓');
      }, wait: 2600 },
      { line: [6, 7, 8], say: '<b>MFA</b>: her authenticator derives <b>' + OTP[0] + '</b> from a shared secret + the clock; it changes every 30 s.', run: function (a) {
        a.rm(AD, 'glow'); a.show('a-ph'); a.css('a-tb', 'width', '70%'); a.text('a-tl', '21 s left in window');
        a.later(600, function () { a.set('a-code', OTP[0]); });
        a.later(1200, function () { a.send(AB, AS, OTP[0], ''); });
        a.later(1900, function () { status(a, AS, 'green', 'password ✓ · code ✓'); });
      }, wait: 3000 },
      { line: [10, 11, 12, 13, 14, 15], say: 'Option A: a random <b>session id</b> is stored on the server and set as a cookie with protective flags.', run: function (a) {
        a.show('a-ss');
        a.send(AS, AB, 'Set-Cookie', 'ok');
        a.later(700, function () { a.show('a-ck'); });
      }, wait: 3000 },
      { line: [16, 17, 18, 19], say: 'Option B: a <b>JWT</b> — header.payload.signature, signed with the server’s secret; nothing stored server-side.', run: function (a) {
        a.send(AS, AB, 'JWT', 'ok');
        a.later(700, function () { a.show('a-jwt'); });
      }, wait: 3000 },
      { line: [21, 22, 23], say: 'Edit <code>role</code> to <code>admin</code>: the payload changes, the HMAC no longer matches the signature → <b>rejected</b>.', run: function (a) {
        a.set('a-jp', JWT_P2.slice(0, 36) + '…'); a.add('a-jp', 'sc-tamp');
        a.later(700, function () { a.set('a-jv', '✕ signature mismatch → 401'); tone(a, 'a-jv', 'red'); a.flash('a-jwt', 'shake'); });
      }, wait: 3000 },
      { line: [6, 7, 8, 9], say: 'A <b>stolen password alone fails</b>: Mallory passes the hash check but lacks Alice’s current code → 401.', run: function (a) {
        a.set('a-brh', '🕵 Mallory · stolen pw'); tone(a, AB, 'red');
        a.set('a-code', '??? ???'); a.set('a-otp', OTP[1]); a.css('a-tb', 'width', '100%'); a.text('a-tl', 'new window · code changed');
        status(a, AS, 'gray', 'checking…');
        a.send(AB, AS, 'pw ✓ + ???', 'bad');
        a.later(800, function () { status(a, AS, 'red', 'code ✕ → 401'); a.flash(AS, 'shake'); });
      }, wait: 3000 },
      { say: 'Something you know + something you have, then a credential the browser and server can trust.', run: function (a) {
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
    id: 'sql-injection', title: 'SQL Injection & Parameterized Queries', pillar: 'App security', file: 'login.py',
    tag: 'Gluing input into SQL lets data become <b>code</b>. Placeholders keep input as <b>data</b> — always.',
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
      I('s-q', 270, 54, '<div class="hd" id="s-qh">query string sent to the DB</div><div class="sc-sql" id="s-sql">' + SQL_BAD + '</div>', { w: 510, cls: 'card red hidden' }) +
      I('s-p', 270, 150, '<div class="hd">how the DB reads it · AND binds before OR</div>' +
        '<div class="sc-sql">(name = \'alice\' <span class="sc-kw">AND</span> password = \'\')  → FALSE</div>' +
        '<div class="sc-sql"><span class="sc-kw">OR</span> <span class="sc-inj">\'1\'=\'1\'</span>  → TRUE</div>' +
        '<div class="sc-sql sc-red">FALSE OR TRUE = TRUE for every row</div>', { w: 510, cls: 'card amber hidden' }) +
      I('s-par', 270, 150, '<div class="hd">parameters · sent separately, always data</div>' +
        '<div class="sc-sql">?1 → <span class="sc-val">"alice"</span></div>' +
        '<div class="sc-sql">?2 → <span class="sc-val">"' + INP + '"</span>  (just 11 characters)</div>' +
        '<div class="sc-sql sc-grn">password = that literal text → no match</div>', { w: 510, cls: 'card purple hidden' }) +
      I('s-res', 270, 266, '3 rows match → logged in as alice ⚠<small>no password needed</small>', { w: 510, cls: 'sc-res red hidden' }) +
      I('s-ok', 270, 266, '0 rows → login failed ✓<small>the input never touched the query structure</small>', { w: 510, cls: 'sc-res green hidden' }) +
      I('s-priv', 20, 340, 'app_ro: <span class="chip green">SELECT ✓</span> <span class="chip red">UPDATE ✕</span> <span class="chip red">DROP ✕</span>', { w: 370, cls: 'sc-res gray hidden' }) +
      I('s-orm', 410, 340, 'ORM → parameterized SQL ✓', { w: 370, cls: 'sc-res blue hidden', style: 'padding-top:12px;padding-bottom:12px;' }) +
      moral(398, 'Keep code and data apart: parameterized queries + least privilege'),
    steps: [
      { line: [0, 1], say: 'A login form receives the textbook input <code>' + INP + '</code> as the password.', run: function (a) {
        a.show('s-form s-db'); a.add('s-form', 'glow');
      }, wait: 2400 },
      { line: [3, 4, 5, 6], say: 'String concatenation pastes it into the SQL — its first quote <b>closes</b> the password string early.', run: function (a) {
        a.rm('s-form', 'glow');
        a.send('s-form', [520, 110], INP, 'bad');
        a.later(700, function () { a.show('s-q'); a.flash('s-q'); });
      }, wait: 2800 },
      { line: 7, say: 'The DB parses it: AND binds first, so <code>OR \'1\'=\'1\'</code> stands alone — the WHERE is <b>always true</b>.', run: function (a) {
        a.show('s-p');
      }, wait: 3000 },
      { line: 7, say: 'Every row matches; the app logs in as the first one — <b>alice, without her password</b>.', run: function (a) {
        a.add('s-r0 s-r1 s-r2', 'sc-hit'); tone(a, 's-db', 'red');
        a.later(500, function () { a.show('s-res'); a.flash('s-res', 'shake'); });
      }, wait: 2800 },
      { line: [9, 10, 11], say: 'Fix: a <b>parameterized query</b> — the SQL text with <code>?</code> placeholders is fixed before input arrives.', run: function (a) {
        a.hide('s-p s-res'); a.rm('s-r0 s-r1 s-r2', 'sc-hit'); tone(a, 's-db', 'gray');
        a.set('s-qh', 'query text · fixed, no user data'); a.text('s-sql', SQL_OK); tone(a, 's-q', 'green');
      }, wait: 2800 },
      { line: 12, say: 'Values travel separately as <b>data</b>: the password is compared to that literal text → 0 rows, login fails.', run: function (a) {
        a.show('s-par');
        a.later(600, function () { a.add('s-r0 s-r1 s-r2', 'sc-miss'); a.show('s-ok'); });
      }, wait: 3000 },
      { line: [14, 15], say: '<b>Least privilege</b>: the app’s DB account may only SELECT, so one bug can’t drop or rewrite tables.', run: function (a) {
        a.show('s-priv');
      }, wait: 2600 },
      { line: [16, 17], say: 'ORMs and query builders parameterize for you — never build SQL with string formatting.', run: function (a) {
        a.show('s-orm');
      }, wait: 2600 },
      { say: 'User input is always data, never part of the SQL.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Cross-Site Scripting & Output Encoding ======================= */
  var PAY = '<script>alert(1)</script>';            /* shown only as escaped text */
  var SRC_BAD = E('<p>') + '<span class="sc-inj">' + E(PAY) + '</span>' + E('</p>');
  var SRC_OK = E('<p>') + '<span class="sc-enc">' + E(E(PAY)) + '</span>' + E('</p>');
  S.push({
    id: 'xss', title: 'Cross-Site Scripting & Output Encoding', pillar: 'App security', file: 'comments.py',
    tag: 'If user text reaches the page as raw HTML, a comment can become <b>code in other people’s browsers</b>. Encode it as text.',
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
      I('x-form', 20, 54, '<div class="hd">comment box · public</div><div class="sc-ta">' + E(PAY) + '</div>' +
        '<div class="row"><span class="chip blue">Post</span></div>', { w: 250, cls: 'card blue hidden' }) +
      I('x-sv', 290, 54, '<div class="hd">server · comments</div><div class="sc-line sc-sub">#42 stored as-is</div>' +
        '<div class="sc-line">' + E(PAY) + '</div>', { w: 214, cls: 'card gray hidden' }) +
      I('x-src', 20, 176, '<div class="hd" id="x-srch">HTML the server sends to Bob</div><div class="sc-src" id="x-sl">' + SRC_BAD + '</div>', { w: 484, cls: 'card red hidden' }) +
      I('x-win', 520, 54, '<div class="sc-wbar"><i></i><i></i><i></i><span>example.com/post/7 · Bob</span></div>' +
        '<div class="sc-wbody"><h5>Comments</h5>' +
        '<div class="sc-cm"><b>Ann</b>Great post!</div>' +
        '<div class="sc-cm" id="x-c2"><b>#42</b><span id="x-c2t"></span></div></div>', { w: 260, h: 324, cls: 'sc-win hidden' }) +
      I('x-al', 540, 168, '<b>example.com says</b>1<span class="sc-okb">OK</span>', { w: 220, cls: 'sc-alert hidden' }) +
      I('x-ck', 532, 238, 'document.cookie → "sid=Hk2p…"', { w: 236, cls: 'sc-con red hidden' }) +
      I('x-csp', 532, 280, 'Refused inline script (CSP)', { w: 236, cls: 'sc-con amber hidden' }) +
      I('x-ck2', 532, 322, 'document.cookie → "" ✓', { w: 236, cls: 'sc-con green hidden' }) +
      I('x-f1', 20, 262, '<b>1 · encode output</b><span>&lt; → &amp;lt;   &gt; → &amp;gt;</span>', { w: 236, cls: 'sc-def hidden' }) +
      I('x-f2', 268, 262, '<b>2 · auto-escaping templates</b><span>{{ c.text }} is text</span>', { w: 236, cls: 'sc-def hidden' }) +
      I('x-f3', 20, 322, '<b>3 · CSP header</b><span>script-src \'self\'</span>', { w: 236, cls: 'sc-def hidden' }) +
      I('x-f4', 268, 322, '<b>4 · HttpOnly cookie</b><span>JS can’t read sid</span>', { w: 236, cls: 'sc-def hidden' }) +
      moral(398, 'Treat user input as text: encode output, auto-escape, add CSP and HttpOnly'),
    steps: [
      { line: [0, 1, 2], say: 'Someone posts a comment that contains HTML — the textbook <code>' + E(PAY) + '</code>.', run: function (a) {
        a.show('x-form x-win');
        a.send('x-form', 'x-sv', 'POST', '');
        a.later(700, function () { a.show('x-sv'); });
      }, wait: 2600 },
      { line: 2, say: 'The vulnerable code pastes it into the page as <b>raw HTML</b> — the tag survives intact.', run: function (a) {
        a.show('x-src'); a.flash('x-src');
      }, wait: 2600 },
      { line: 2, say: 'Bob opens the page: his browser treats the tag as <b>code and runs it</b> — a harmless alert stands in here.', run: function (a) {
        a.send('x-src', 'x-win', 'page', '');
        a.later(700, function () { a.add('x-c2', 'sc-pwn'); a.text('x-c2t', ''); a.show('x-al'); });
      }, wait: 2800 },
      { line: 2, say: 'That script runs <b>as Bob, on example.com</b> — it could read his cookies or act in his name.', run: function (a) {
        a.hide('x-al'); a.show('x-ck'); a.flash('x-ck');
      }, wait: 2800 },
      { line: [4, 5, 6, 7, 8], say: 'Fix 1: <b>encode output</b> — <code>&lt;</code> becomes <code>&amp;lt;</code>, so the browser shows text instead of running it.', run: function (a) {
        a.hide('x-ck x-al'); a.rm('x-c2', 'sc-pwn');
        a.set('x-srch', 'HTML sent to Bob · encoded'); a.set('x-sl', SRC_OK); tone(a, 'x-src', 'green');
        a.later(600, function () { a.set('x-c2t', '<code>' + E(PAY) + '</code>'); });
        a.show('x-f1');
      }, wait: 3000 },
      { line: [10, 11, 12], say: 'Fix 2: templates like Jinja2 <b>auto-escape</b> <code>{{ … }}</code> by default — escaping you can’t forget.', run: function (a) {
        a.show('x-f2');
      }, wait: 2600 },
      { line: [14, 15, 16, 17], say: 'Fix 3: a <b>Content-Security-Policy</b> makes the browser refuse inline scripts, even if one slips through.', run: function (a) {
        a.show('x-f3 x-csp');
      }, wait: 2800 },
      { line: [18, 19], say: 'Fix 4: an <b>HttpOnly</b> session cookie is invisible to JavaScript — <code>document.cookie</code> can’t see it.', run: function (a) {
        a.show('x-f4 x-ck2');
      }, wait: 2800 },
      { say: 'Encoding is the fix; CSP and HttpOnly limit the damage if something slips.', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.SEC_SCENES = S;
})();
