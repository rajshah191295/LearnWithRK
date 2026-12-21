/* Cybersecurity track — advanced lessons (OAuth 2.0 + OIDC, signatures & PKI, zero trust).
 * Stage is 800 x 450 px. Step `line` numbers are 0-indexed lines of `code`, looked up from the
 * code text itself (find) so they stay in range. Every step sets its end state directly
 * (a.later runs immediately while fast-forwarding), so deep links land on the same picture as
 * live playback. CSS lives in advanced.css (xsc-*). Defensive, educational framing only. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var path = function (id, d, cls) { return '<path id="' + id + '" class="' + cls + '" d="' + d + '"/>'; };
  var box = function (id, x, y, w, h, title, sub, cls) {
    return I(id, x, y, '<b>' + title + '</b><small id="' + id + '-s">' + sub + '</small>', { w: w, h: h, cls: 'xsc-box ' + (cls || 'gray') });
  };
  var kv = function (id, k, v, cls) { return '<div class="xsc-kv' + (cls ? ' ' + cls : '') + '" id="' + id + '"><i>' + k + '</i><b id="' + id + '-v">' + v + '</b></div>'; };
  /* index of the first code line containing s (keeps step lines tied to the code text) */
  var finder = function (code) {
    var lines = code.split('\n');
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        for (var j = 0; j < lines.length; j++) { if (lines[j].indexOf(arguments[k]) !== -1) { out.push(j); break; } }
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  var S = [];

  /* ======================= A1. OAuth 2.0 + OpenID Connect (Auth Code + PKCE) ======================= */
  /* RFC 7636 example values: SHA-256(verifier), base64url-encoded = challenge */
  var VERIFIER = 'dBjftJeZ4C…', CHALLENGE = 'E9Melhoa2O…', CODE = 'SplxlO…';
  var LANE = [['oa-u', 'ユーザー', 'browser'], ['oa-app', 'アプリ', 'app.example.com'], ['oa-as', '認可サーバー', 'auth.example.com'], ['oa-api', 'API', 'api.example.com']];
  var lx = function (k) { return 10 + 134 * k; };          /* lane box x (w 130) */
  var lc = function (k) { return lx(k) + 65; };            /* lane centre x */
  /* message rows: [from lane, to lane, y, label, dashed (= via browser redirect)] */
  var ROWS = [
    [1, 2, 146, '認可要求 + challenge', true],
    [0, 2, 178, 'ログイン + 同意', false],
    [2, 1, 210, '?code=' + CODE, true],
    [1, 2, 242, 'code + verifier', false],
    [2, 1, 274, 'アクセストークン + ID トークン', false],
    [1, 3, 306, 'Bearer access_token', false]
  ];
  var ATK_Y = 338;
  var arrowD = function (x1, x2, y) { var d = x2 > x1 ? -5 : 5; return 'M ' + (x1 - d) + ' ' + y + ' L ' + (x2 + d) + ' ' + y; };
  var rowLabel = function (k) {
    var r = ROWS[k], mid = (lc(r[0]) + lc(r[1])) / 2, w = 166;
    return I('oa-l' + k, mid - w / 2, r[2] - 21, r[3], { w: w, cls: 'xsc-lbl hidden' });
  };
  var oaCode = [
    'import base64, hashlib, secrets',
    'from urllib.parse import urlencode',
    'import requests',
    'AUTH = "https://auth.example.com"',
    'APP = "https://app.example.com"',
    '',
    '# PKCE: a one-time secret + its hash',
    'verifier = secrets.token_urlsafe(32)',
    'digest = hashlib.sha256(',
    '    verifier.encode()).digest()',
    'challenge = base64.urlsafe_b64encode(',
    '    digest).rstrip(b"=").decode()',
    'state = secrets.token_urlsafe(16)',
    '',
    '# 1) send the browser to the auth server',
    'url = AUTH + "/authorize?" + urlencode({',
    '    "response_type": "code",',
    '    "client_id": "app-123",',
    '    "redirect_uri": APP + "/callback",',
    '    "scope": "openid profile orders:read",',
    '    "state": state,',
    '    "code_challenge": challenge,',
    '    "code_challenge_method": "S256"})',
    '',
    '# 2) user logs in + consents at AUTH',
    '# 3) AUTH redirects: /callback?code=...',
    '#    (check state matches, then:)',
    '# 4) back channel: code + verifier',
    'tok = requests.post(AUTH + "/token",',
    '  data={"grant_type":',
    '            "authorization_code",',
    '        "code": code,',
    '        "redirect_uri": APP + "/callback",',
    '        "client_id": "app-123",',
    '        "code_verifier": verifier}',
    ').json()  # access_token, id_token',
    '# validate id_token: sig, iss, aud, exp',
    '',
    '# 5) call the API with the access token',
    'r = requests.get(',
    '    "https://api.example.com/orders",',
    '    headers={"Authorization":',
    '        "Bearer " + tok["access_token"]})'
  ].join('\n');
  var oaL = finder(oaCode);

  S.push({
    id: 'oauth-oidc', title: 'OAuth 2.0 + OpenID Connect', pillar: 'アイデンティティ', file: 'login.py',
    tag: '<b>認可サーバー</b>を通してログインします。アプリが受け取るのはスコープ付きのトークンで、パスワードは決して渡りません。さらに <b>PKCE</b> により、盗まれた認可コードは役に立たなくなります。',
    code: oaCode,
    html: svg(
      range(4).map(function (k) { return path('oa-ll' + k, 'M ' + lc(k) + ' 120 L ' + lc(k) + ' 356', 'xsc-life'); }).join('') +
      ROWS.map(function (r, k) {
        return wire('oa-w' + k, arrowD(lc(r[0]), lc(r[1]), r[2]), { cls: (r[4] ? 'dashed ' : '') + (k === 1 ? 'xsc-amber' : k >= 4 ? 'xsc-green' : 'xsc-blue') });
      }).join('') +
      wire('oa-wx', arrowD(140, lc(2), ATK_Y), { cls: 'xsc-red' })) +
      LANE.map(function (l, k) { return box(l[0], lx(k), 56, 130, 60, l[1], l[2], k === 2 ? 'purple' : k === 0 ? 'gray' : 'blue'); }).join('') +
      range(ROWS.length).map(rowLabel).join('') +
      I('oa-atk', 10, ATK_Y - 22, '<b>攻撃者</b><small>コードを盗んだ</small>', { w: 130, h: 46, cls: 'xsc-box red hidden' }) +
      I('oa-lx', 168, ATK_Y - 21, 'コードあり、verifier なし', { w: 140, cls: 'xsc-lbl red hidden' }) +
      I('oa-rej', lc(2) + 10, ATK_Y - 13, '✗ invalid_grant', { w: 124, cls: 'xsc-tag red hidden' }) +
      I('oa-ok', lc(3) - 68, 124, '✓ 200 · スコープ OK', { w: 136, cls: 'xsc-tag green hidden' }) +
      I('oa-pk', 556, 56, '<div class="hd">PKCE · アプリ内部</div>' +
        kv('oa-pk-v', 'verifier', VERIFIER, 'xsc-secret') + kv('oa-pk-c', 'challenge', CHALLENGE) + kv('oa-pk-k', 'check', '–'), { w: 232, cls: 'card blue hidden' }) +
      I('oa-cs', 556, 194, '<div class="hd">auth.example.com</div>' +
        '<div class="row xsc-tight"><span class="chip blue xsc-chip">openid</span><span class="chip blue xsc-chip">profile</span><span class="chip amber xsc-chip">orders:read</span></div>' +
        '<div class="xsc-note xsc-good">your password stays here</div>', { w: 232, cls: 'card purple hidden' }) +
      I('oa-tk', 556, 194, '<div class="hd">トークン · アプリが保持</div>' +
        kv('oa-tk-a', 'access', 'orders:read') + kv('oa-tk-e', 'expires', '10 分') + kv('oa-tk-i', 'id_token', 'ログインしたユーザー'), { w: 232, cls: 'card green hidden' }) +
      I('oa-leg', 556, 362, '- - -  ブラウザのリダイレクト経由', { w: 232, cls: 'label hidden' }) +
      moral(394, 'アプリが受け取るのはスコープ付きのトークンで、パスワードではない。PKCE がコードをアプリに結び付ける'),
    steps: [
      { line: oaL('verifier = ', 'digest = ', 'verifier.encode', 'challenge = ', 'digest).rstrip'), say: 'アプリはランダムな <b>code_verifier</b> を生成して手元に保持します。送信されるのは、その SHA-256 ハッシュである <b>code_challenge</b> だけです。', run: function (a) {
        a.show('oa-pk'); a.add('oa-pk', 'glow');
      }, wait: 2600 },
      { line: oaL('# 1)', 'url = AUTH', '"scope"', '"code_challenge"', '"code_challenge_method"'), say: 'ブラウザは、クライアント ID、要求する<b>スコープ</b>、challenge を付けて <b>auth.example.com</b> にリダイレクトされます。', run: function (a) {
        a.rm('oa-pk', 'glow'); a.draw('oa-w0'); a.show('oa-l0 oa-leg');
        a.send('oa-app', 'oa-as', 'challenge', 'xsc-pk');
      }, wait: 2700 },
      { line: oaL('# 2)'), say: 'ユーザーは認可サーバー<b>だけ</b>でパスワードを入力し、アプリが要求したスコープを承認します。', run: function (a) {
        a.draw('oa-w1'); a.show('oa-l1 oa-cs'); a.add('oa-as', 'glow');
        a.send([lc(0), 178], [lc(2), 178], 'password', 'xsc-amb');
        a.later(600, function () { a.add('oa-cs', 'glow'); });
      }, wait: 3000 },
      { line: oaL('# 3)', '(check state'), say: '認可サーバーは、有効期間が短く一度しか使えない<b>認可コード</b>を付けてリダイレクトで戻します。トークンではありません。', run: function (a) {
        a.rm('oa-as oa-cs', 'glow'); a.draw('oa-w2'); a.show('oa-l2');
        a.send('oa-as', 'oa-app', 'code', 'xsc-pk');
      }, wait: 2600 },
      { line: oaL('# 4)', 'tok = requests.post', '"code": code', '"code_verifier"'), say: 'アプリはバックチャネルで、コード<b>と verifier</b> を送ります。サーバーは SHA-256(verifier) = challenge を確認します。', run: function (a) {
        a.draw('oa-w3'); a.show('oa-l3');
        a.send('oa-app', 'oa-as', 'code + verifier', 'xsc-pk');
        a.later(700, function () { a.set('oa-pk-k-v', 'S256(v) = c ✓'); tone(a, 'oa-pk-k', 'green'); a.add('oa-pk', 'glow'); });
      }, wait: 2900 },
      { line: oaL(').json()', '# validate id_token'), say: 'サーバーは<b>アクセストークン</b>（スコープ付き、短命）と、誰がログインしたかを示す OIDC の <b>ID トークン</b>を返します。', run: function (a) {
        a.rm('oa-pk', 'glow'); a.draw('oa-w4'); a.show('oa-l4');
        a.hide('oa-cs'); a.show('oa-tk'); a.add('oa-tk', 'glow');
        a.send('oa-as', 'oa-app', 'tokens', 'ok');
      }, wait: 2900 },
      { line: oaL('# 5)', 'r = requests.get', 'api.example.com/orders', 'headers=', '"Bearer "'), say: 'アプリは <code>Bearer</code> アクセストークンで API を呼び出します。API は署名、有効期限、<b>orders:read</b> スコープを確認します。', run: function (a) {
        a.rm('oa-tk', 'glow'); a.draw('oa-w5'); a.show('oa-l5');
        a.send('oa-app', 'oa-api', 'Bearer …', 'ok');
        a.later(700, function () { a.show('oa-ok'); a.add('oa-api', 'glow'); });
      }, wait: 2800 },
      { line: oaL('"code_verifier"', '"code_challenge"'), say: 'コードを傍受した攻撃者も、verifier がなければ引き換えできません：<b>invalid_grant</b>。', run: function (a) {
        a.rm('oa-api', 'glow'); a.show('oa-atk oa-lx'); a.draw('oa-wx');
        a.send('oa-atk', [lc(2), ATK_Y], 'code', 'bad');
        a.later(700, function () { a.show('oa-rej'); a.flash('oa-rej', 'shake'); });
      }, wait: 3000 },
      { say: 'パスワードは認可サーバーでのみ入力、スコープは最小権限、そして PKCE により盗まれたコードは無効になる。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A2. Digital Signatures & Certificates ======================= */
  /* real SHA-256 digests of the two messages (shortened for display) */
  var H100 = 'ab08a25e…addaff', H900 = 'a705d9e4…f08edb';
  var p1Ids = 'pk-rs pk-rv pk-m pk-h pk-k pk-g pk-sig pk-r pk-vh pk-vk pk-vg pk-res';
  var p1Wires = 'pk-w1 pk-w2 pk-w3 pk-w4 pk-w5 pk-w6 pk-w7 pk-w8';
  var cert = function (id, x, title, f, cls) {
    return I(id, x, 64, '<div class="hd">' + title + '</div>' +
      kv(id + '-s', 'subject', f[0]) + kv(id + '-i', 'issuer', f[1]) + kv(id + '-k', 'key', f[2]) + kv(id + '-e', '有効期限', f[3]),
      { w: 240, cls: 'card ' + cls + ' hidden' });
  };
  var CHECKS = ['chain signatures', '名前 = www.example.com', 'within validity dates', '失効していない（OCSP/CRL）'];
  var pkCode = [
    'from cryptography.exceptions import (',
    '    InvalidSignature)',
    'from cryptography.hazmat.primitives \\',
    '    import hashes',
    'from cryptography.hazmat.primitives \\',
    '    .asymmetric import ec',
    '',
    'msg = b"Pay Bob $100"',
    '',
    '# signer: the private key stays secret',
    'priv = ec.generate_private_key(',
    '    ec.SECP256R1())',
    'sig = priv.sign(  # SHA-256, then sign',
    '    msg, ec.ECDSA(hashes.SHA256()))',
    '',
    '# verifier: needs only the public key',
    'pub = priv.public_key()',
    'try:',
    '    pub.verify(sig, msg,',
    '        ec.ECDSA(hashes.SHA256()))',
    '    print("valid")',
    'except InvalidSignature:',
    '    print("tampered or wrong key")',
    '',
    '# change one character...',
    'pub.verify(sig, b"Pay Bob $900",',
    '    ec.ECDSA(hashes.SHA256()))',
    '# -> raises InvalidSignature',
    '',
    '# certificate = name + public key,',
    '# signed by a CA',
    'from cryptography import x509',
    'pem = open("example.com.pem", "rb").read()',
    'cert = x509.load_pem_x509_certificate(pem)',
    'cert.subject   # CN=www.example.com',
    'cert.issuer    # the intermediate CA',
    'cert.public_key()  # the server key',
    'cert.not_valid_after_utc  # expiry',
    '# leaf was signed by its issuer?',
    'cert.verify_directly_issued_by(ca_cert)',
    '# full chain + revocation: let the TLS',
    '# library and the OS trust store do it'
  ].join('\n');
  var pkL = finder(pkCode);

  S.push({
    id: 'pki-signatures', title: 'デジタル署名と証明書', pillar: 'PKI', file: 'sign.py',
    tag: '<b>秘密鍵</b>で署名し、<b>公開鍵</b>で検証します。そしてその鍵は、<b>CA チェーン</b>が保証しているから信頼できます。',
    code: pkCode,
    html: svg(
      wire('pk-w1', 'M 190 116 L 208 116') +
      wire('pk-w2', 'M 288 152 L 288 192') +
      wire('pk-w3', 'M 190 226 L 208 226') +
      wire('pk-w4', 'M 288 262 L 288 280') +
      wire('pk-w5', 'M 598 116 L 616 116') +
      wire('pk-w6', 'M 696 152 L 696 192') +
      wire('pk-w7', 'M 598 226 L 616 226') +
      wire('pk-w8', 'M 696 262 L 696 280') +
      wire('pk-c1', 'M 258 150 L 278 150') +
      wire('pk-c2', 'M 522 150 L 542 150') +
      wire('pk-c3', 'M 664 248 L 664 220', { cls: 'xsc-green' })) +
      /* --- part 1: sign / verify --- */
      I('pk-rs', 12, 54, '<span class="region-l">署名者 · Alice</span>', { w: 372, h: 290, cls: 'region hidden' }) +
      I('pk-rv', 420, 54, '<span class="region-l">検証者 · 誰でも</span>', { w: 368, h: 290, cls: 'region hidden' }) +
      I('pk-m', 28, 84, '<div class="hd">メッセージ</div><div class="xsc-msg">Pay Bob $100</div>', { w: 162, cls: 'card blue hidden' }) +
      I('pk-h', 210, 84, '<div class="hd">SHA-256</div><div class="xsc-hex" id="pk-h-v">' + H100 + '</div>', { w: 160, cls: 'card gray hidden' }) +
      box('pk-k', 28, 196, 162, 60, 'private key', 'kept secret', 'amber hidden') +
      box('pk-g', 210, 196, 160, 60, 'sign', 'ECDSA P-256', 'amber hidden') +
      I('pk-sig', 210, 282, '署名 · 約 71 B', { w: 160, cls: 'xsc-tag amber hidden' }) +
      I('pk-r', 436, 84, '<div class="hd">受信</div><div class="xsc-msg" id="pk-r-v">Pay Bob $100</div>', { w: 162, cls: 'card blue hidden' }) +
      I('pk-vh', 618, 84, '<div class="hd">SHA-256</div><div class="xsc-hex" id="pk-vh-v">' + H100 + '</div>', { w: 160, cls: 'card gray hidden' }) +
      box('pk-vk', 436, 196, 162, 60, 'public key', 'shared openly', 'green hidden') +
      box('pk-vg', 618, 196, 160, 60, 'verify', '署名 + ハッシュ', 'gray hidden') +
      I('pk-res', 618, 282, '–', { w: 160, cls: 'xsc-tag gray hidden' }) +
      /* --- part 2: certificate chain --- */
      cert('pk-leaf', 16, 'リーフ · サーバー証明書', ['www.example.com', 'Example CA 1', 'EC P-256', '2027-01-15'], 'blue') +
      cert('pk-int', 280, '中間 CA', ['Example CA 1', 'Example Root', 'EC P-384', '2031-06-30'], 'purple') +
      cert('pk-root', 544, 'ルート CA · 自己署名', ['Example Root', 'Example Root', 'EC P-384', '2040-12-31'], 'amber') +
      I('pk-ts', 544, 250, '<div class="hd">トラストストア · OS / ブラウザ</div>' +
        '<div class="row"><span class="chip green xsc-chip" id="pk-ts-r">Example Root</span><span class="chip xsc-chip">+ 約 150 のルート</span></div>', { w: 240, cls: 'card green hidden' }) +
      I('pk-ck', 16, 250, '<div class="hd">クライアントはさらに確認</div><div class="xsc-grid2">' +
        CHECKS.map(function (c, k) { return '<span class="xsc-chk" id="pk-c' + k + 'x">' + c + '</span>'; }).join('') + '</div>', { w: 504, cls: 'card gray hidden' }) +
      moral(394, '秘密鍵で署名し、公開鍵で検証する。CA チェーンが誰の鍵かを示す'),
    steps: [
      { line: pkL('msg = ', 'sig = priv.sign'), say: '署名はまずメッセージのハッシュ化から始まります。SHA-256 で固定長 32 バイトの<b>ダイジェスト</b>が得られます。', run: function (a) {
        a.show('pk-rs pk-m pk-h'); a.draw('pk-w1');
        a.send('pk-m', 'pk-h', 'bytes', 'xsc-pk');
      }, wait: 2400 },
      { line: pkL('# signer', 'priv = ec.generate', 'ec.SECP256R1', 'sig = priv.sign', 'msg, ec.ECDSA'), say: 'ダイジェストは Alice の<b>秘密鍵</b>で署名されます。秘密鍵が彼女のマシンから出ることはありません。', run: function (a) {
        a.show('pk-k pk-g'); a.draw('pk-w2 pk-w3'); a.add('pk-k', 'glow');
        a.later(600, function () { a.draw('pk-w4'); a.show('pk-sig'); a.rm('pk-k', 'glow'); });
      }, wait: 2700 },
      { line: pkL('# verifier', 'pub = priv.public_key'), say: 'メッセージと署名は一緒に送られます。<b>公開鍵</b>があれば誰でも検証できます。', run: function (a) {
        a.show('pk-rv'); a.send('pk-sig', 'pk-r', 'メッセージ + 署名', 'xsc-pk');
        a.later(650, function () { a.show('pk-r pk-vk'); a.add('pk-vk', 'glow'); });
      }, wait: 2600 },
      { line: pkL('pub.verify(sig, msg', 'ec.ECDSA(hashes.SHA256()))', 'print("valid")'), say: '検証者はメッセージを再びハッシュ化し、署名と照合します：<b>有効</b>。', run: function (a) {
        a.rm('pk-vk', 'glow'); a.show('pk-vh pk-vg'); a.draw('pk-w5 pk-w6 pk-w7');
        a.later(600, function () { a.draw('pk-w8'); a.show('pk-res'); a.set('pk-res', '✓ 有効'); tone(a, 'pk-res pk-vg', 'green'); });
      }, wait: 2700 },
      { line: pkL('# change one', 'pub.verify(sig, b"Pay Bob $900"', '# -> raises'), say: '$100 を $900 に変えるとダイジェストがまったく別物になり、検証は失敗します：<b>InvalidSignature</b>。', run: function (a) {
        a.set('pk-r-v', 'Pay Bob $900'); tone(a, 'pk-r', 'red'); a.flash('pk-r', 'shake');
        a.set('pk-vh-v', H900); tone(a, 'pk-vh', 'red');
        a.later(600, function () { a.set('pk-res', '✗ InvalidSignature'); tone(a, 'pk-res pk-vg', 'red'); });
      }, wait: 3000 },
      { line: pkL('# certificate', '# signed by', 'cert.subject', 'cert.public_key'), say: 'では、それは誰の公開鍵でしょうか？ <b>証明書</b>は www.example.com と鍵を結び付け、CA が署名したものです。', run: function (a) {
        a.hide(p1Ids); a.rm(p1Wires, 'drawn');
        a.show('pk-leaf'); a.add('pk-leaf-s pk-leaf-k', 'xsc-pick');
      }, wait: 2800 },
      { line: pkL('cert.issuer', 'verify_directly_issued_by'), say: '発行者をたどります：リーフ → 中間 → トラストストアにすでにある<b>ルート</b>。', run: function (a) {
        a.rm('pk-leaf-s pk-leaf-k', 'xsc-pick');
        a.show('pk-int'); a.draw('pk-c1'); a.add('pk-leaf-i', 'xsc-pick');
        a.later(600, function () { a.show('pk-root pk-ts'); a.draw('pk-c2 pk-c3'); a.add('pk-int-i', 'xsc-pick'); a.add('pk-root', 'glow'); a.flash('pk-ts-r', 'pulse'); });
      }, wait: 3000 },
      { line: pkL('not_valid_after_utc', '# full chain', '# library'), say: 'クライアントは鍵を信頼する前に、名前、<b>有効期限</b>、<b>失効</b>も確認します。', run: function (a) {
        a.rm('pk-root', 'glow'); a.show('pk-ck'); a.add('pk-leaf-e', 'xsc-pick');
        range(CHECKS.length).forEach(function (k) { a.later(k * 280, function () { a.add('pk-c' + k + 'x', 'xsc-ok'); }); });
      }, wait: 3000 },
      { say: '署名は完全性と送信元を証明し、信頼の連鎖は誰の鍵で署名したかを証明する。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A3. Zero Trust & Defense in Depth ======================= */
  var SRV = [['zt-s0', '人事データベース'], ['zt-s1', 'payroll app'], ['zt-s2', 'file share'], ['zt-s3', 'source repo']];
  var sy = function (k) { return 70 + 72 * k; };           /* server y (h 54) */
  var SX = 614;
  var ztIds = 'zt-net zt-fw zt-atk zt-lap zt-pol ' + SRV.map(function (s) { return s[0]; }).join(' ') + ' zt-x0 zt-x1';
  var ztWires = 'zt-ph zt-m0 zt-m1 zt-m2 zt-m3 zt-pa zt-pb zt-pc';
  /* defense in depth: layers and the threat each one stops */
  var LAY = ['WAF', '認証 + MFA', '認可', '暗号化', 'ログ記録'];
  var colX = function (k) { return 214 + 116 * k; };        /* layer column x (w 104) */
  var THR = [['SQLi ペイロード', '✗ ブロック'], ['stolen password', '✗ MFA なし'], ['他のユーザーのレコード', '✗ 403'], ['stolen backup', 'ciphertext'], ['bulk export', '! アラート']];
  var ry = function (k) { return 104 + 48 * k; };
  var dIds = LAY.map(function (_, k) { return 'zt-c' + k; }).join(' ') + ' ' + THR.map(function (_, k) { return 'zt-t' + k; }).join(' ');
  var runThreat = function (a, k) {
    a.later(k % 2 * 500, function () {
      a.draw('zt-r' + k);
      a.send('zt-t' + k, 'zt-b' + k, '', 'bad xsc-dot');
      a.later(800, function () { a.show('zt-b' + k); tone(a, 'zt-t' + k, 'gray'); a.add('zt-t' + k, 'xsc-stopped'); });
    });
  };
  var ztCode = [
    '# castle-and-moat (old): trust the LAN',
    'def old_check(req):',
    '    return req.src_ip in CORP_NET',
    '',
    '# zero trust: verify EVERY request',
    'POLICY = {"payroll": {',
    '    "group": "finance", "mfa": True,',
    '    "device": "compliant"}}',
    '',
    'def authorize(req, resource):',
    '    rule = POLICY.get(resource)',
    '    if rule is None:  # micro-segment',
    '        return deny("no route")',
    '    user = verify_token(req.token)',
    '    if rule["mfa"] and not user.mfa:',
    '        return deny("MFA required")',
    '    dev = posture(req.device_id)  # MDM',
    '    if dev != rule["device"]:',
    '        return deny("device unhealthy")',
    '    if rule["group"] not in user.groups:',
    '        return deny("least privilege")',
    '    audit_log(user, resource, "allow")',
    '    return allow(ttl=300)  # 5 min',
    '',
    '# defense in depth: independent layers',
    '# WAF        -> blocks SQLi payloads',
    '# authN+MFA  -> stolen password fails',
    '# authZ      -> other users\' data: 403',
    '# encryption -> stolen backup unreadable',
    '# logging    -> bulk export = alert'
  ].join('\n');
  var ztL = finder(ztCode);

  S.push({
    id: 'zero-trust', title: 'ゼロトラストと多層防御', pillar: 'アーキテクチャ', file: 'policy.py',
    tag: 'ネットワークを信頼しない：<b>すべてのリクエストを検証</b>します。そして独立した層を重ね、1 つが破られても侵害にならないようにします。',
    code: ztCode,
    html: svg(
      wire('zt-ph', 'M 128 214 L 174 214', { cls: 'xsc-red' }) +
      SRV.map(function (s, k) { return wire('zt-m' + k, 'M 318 214 C 470 214, 470 ' + (sy(k) + 27) + ', ' + (SX - 4) + ' ' + (sy(k) + 27), { cls: 'xsc-red' }); }).join('') +
      wire('zt-pa', 'M 318 214 L 356 214') +
      wire('zt-pb', 'M 582 176 C 598 176, 596 ' + (sy(1) + 27) + ', ' + (SX - 4) + ' ' + (sy(1) + 27), { cls: 'xsc-green' }) +
      wire('zt-pc', 'M 582 176 C 598 176, 596 ' + (sy(0) + 27) + ', ' + (SX - 4) + ' ' + (sy(0) + 27), { cls: 'xsc-red' }) +
      THR.map(function (t, k) { return wire('zt-r' + k, 'M 194 ' + (ry(k) + 16) + ' L ' + (colX(k) + 8) + ' ' + (ry(k) + 16), { marker: 'none', cls: 'xsc-red xsc-track' }); }).join('')) +
      I('zt-net', 150, 54, '<span class="region-l" id="zt-net-l">社内ネットワーク · 内側 = 信頼済み</span>', { w: 638, h: 306, cls: 'region xsc-moat hidden' }) +
      I('zt-fw', 112, 120, 'firewall', { w: 76, cls: 'xsc-tag amber hidden' }) +
      box('zt-atk', 16, 186, 112, 56, 'attacker', 'outside', 'red hidden') +
      box('zt-lap', 176, 186, 142, 56, 'laptop', 'alice', 'blue hidden') +
      SRV.map(function (s, k) { return box(s[0], SX, sy(k), 164, 54, s[1], 'LAN を信頼', 'gray hidden'); }).join('') +
      I('zt-pol', 358, 112, '<div class="hd">policy engine</div>' +
        kv('zt-p-i', 'identity', '–') + kv('zt-p-d', 'device', '–') + kv('zt-p-a', 'access', '–') + kv('zt-p-r', 'decision', '–'), { w: 224, cls: 'card purple hidden' }) +
      I('zt-x0', 592, sy(0) + 12, '✗', { w: 22, cls: 'xsc-x hidden' }) +
      I('zt-x1', 300, 300, '✗ セグメント間の横方向の経路なし', { w: 280, cls: 'xsc-tag red hidden' }) +
      /* defense in depth */
      LAY.map(function (l, k) { return I('zt-c' + k, colX(k), 58, '<div class="xsc-colh">' + l + '</div>', { w: 104, h: 288, cls: 'xsc-col hidden' }); }).join('') +
      THR.map(function (t, k) {
        return I('zt-t' + k, 16, ry(k), t[0], { w: 176, cls: 'xsc-threat red hidden' }) +
          I('zt-b' + k, colX(k) + 6, ry(k) + 2, t[1], { w: 92, cls: 'xsc-tag ' + (k === 3 ? 'blue' : k === 4 ? 'amber' : 'red') + ' hidden' });
      }).join('') +
      moral(394, '決して信頼せず、常に検証する。そして防御を重ね、単一の障害が侵害につながらないようにする'),
    steps: [
      { line: ztL('# castle', 'def old_check', 'req.src_ip'), say: '城と堀モデル：ファイアウォールが境界を守り、ネットワークの<b>内側</b>にあるものはすべて信頼されます。', run: function (a) {
        a.show('zt-net zt-fw zt-atk zt-lap ' + SRV.map(function (s) { return s[0]; }).join(' '));
        a.add('zt-net', 'glow');
      }, wait: 2600 },
      { line: ztL('req.src_ip'), say: 'フィッシングメールがファイアウォールを素通りし、ノート PC が<b>侵害</b>されます。それでもまだ「内側」です。', run: function (a) {
        a.rm('zt-net', 'glow'); a.draw('zt-ph');
        a.send('zt-atk', 'zt-lap', 'phish', 'bad');
        a.later(700, function () { tone(a, 'zt-lap', 'red'); a.text('zt-lap-s', 'compromised'); a.flash('zt-lap', 'shake'); });
      }, wait: 2700 },
      { line: ztL('req.src_ip'), say: 'LAN が信頼されているため、攻撃者はすべてのサーバーへ<b>横展開</b>します。', run: function (a) {
        SRV.forEach(function (s, k) {
          a.later(k * 250, function () { a.draw('zt-m' + k); tone(a, s[0], 'red'); a.text(s[0] + '-s', '到達 ✗'); });
        });
      }, wait: 3000 },
      { line: ztL('# zero trust', 'def authorize', 'rule = POLICY', 'if rule is None', 'deny("no route")'), say: '<b>ゼロトラスト</b>：信頼されたネットワークは存在せず、すべてのアプリがポリシーチェックの背後にある独立したセグメントです。', run: function (a) {
        a.rm(ztWires, 'drawn'); a.hide('zt-fw zt-atk');
        a.rm('zt-net', 'xsc-moat'); a.text('zt-net-l', '信頼されたネットワークなし · すべてのリクエストを検証');
        tone(a, 'zt-lap', 'blue'); a.text('zt-lap-s', 'alice');
        SRV.forEach(function (s) { tone(a, s[0], 'gray'); a.add(s[0], 'xsc-seg'); a.text(s[0] + '-s', 'own segment'); });
        a.show('zt-pol');
      }, wait: 2900 },
      { line: ztL('user = verify_token', 'if rule["mfa"]', 'dev = posture', 'if rule["group"]', 'audit_log', 'return allow'), say: 'Alice のリクエストは、本人確認 + MFA、正常なデバイス、<b>最小権限</b>（給与システムのみ）についてチェックされます。', run: function (a) {
        a.draw('zt-pa'); a.send('zt-lap', 'zt-pol', 'GET payroll', 'xsc-pk');
        a.later(500, function () { a.set('zt-p-i-v', 'alice + MFA ✓'); tone(a, 'zt-p-i', 'green'); });
        a.later(800, function () { a.set('zt-p-d-v', '準拠 ✓'); tone(a, 'zt-p-d', 'green'); });
        a.later(1100, function () { a.set('zt-p-a-v', 'payroll only'); tone(a, 'zt-p-a', 'green'); });
        a.later(1400, function () { a.set('zt-p-r-v', '許可 · 5 分'); tone(a, 'zt-p-r', 'green'); a.draw('zt-pb'); tone(a, 'zt-s1', 'green'); a.text('zt-s1-s', '許可 ✓'); });
      }, wait: 3200 },
      { line: ztL('dev = posture', 'if dev != rule', 'deny("device unhealthy")', 'deny("least privilege")'), say: '侵害されたノート PC から人事データを要求すると、デバイスとアクセスのチェックで失敗します：<b>拒否</b>され、横展開はできません。', run: function (a) {
        tone(a, 'zt-lap', 'red'); a.text('zt-lap-s', 'compromised'); tone(a, 'zt-s1', 'gray'); a.text('zt-s1-s', 'own segment'); a.rm('zt-pb', 'drawn');
        a.send('zt-lap', 'zt-pol', 'GET HR db', 'bad');
        a.later(500, function () { a.set('zt-p-i-v', 'alice ✓'); tone(a, 'zt-p-i', 'green'); a.set('zt-p-d-v', 'マルウェア ✗'); tone(a, 'zt-p-d', 'red'); });
        a.later(800, function () { a.set('zt-p-a-v', '人事 DB ✗'); tone(a, 'zt-p-a', 'red'); });
        a.later(1100, function () { a.set('zt-p-r-v', '拒否 + アラート'); tone(a, 'zt-p-r', 'red'); a.draw('zt-pc'); a.show('zt-x0 zt-x1'); tone(a, 'zt-s0', 'green'); a.text('zt-s0-s', 'protected'); });
      }, wait: 3400 },
      { line: ztL('# defense in depth', '# WAF', '# authN'), say: '<b>多層防御</b>：独立した層がそれぞれ異なる攻撃を食い止めます。', run: function (a) {
        a.hide(ztIds); a.rm(ztWires, 'drawn');
        a.show(dIds);
        runThreat(a, 0); runThreat(a, 1);
      }, wait: 3000 },
      { line: ztL('# authZ', '# encryption', '# logging'), say: '認可は他のユーザーのデータへのアクセスを防ぎ、暗号化は盗まれたバックアップを読めなくし、ログ記録はすり抜けたものを<b>検知</b>します。', run: function (a) {
        runThreat(a, 2);
        a.later(400, function () { runThreat(a, 3); });
        a.later(800, function () { runThreat(a, 4); });
      }, wait: 3400 },
      { say: 'すべてのリクエストを明示的に検証し、最小権限を付与し、どの層も破られうると想定する。', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
