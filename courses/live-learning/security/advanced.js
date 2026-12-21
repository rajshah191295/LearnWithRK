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
  var LANE = [['oa-u', 'User', 'browser'], ['oa-app', 'App', 'app.example.com'], ['oa-as', 'Auth server', 'auth.example.com'], ['oa-api', 'API', 'api.example.com']];
  var lx = function (k) { return 10 + 134 * k; };          /* lane box x (w 130) */
  var lc = function (k) { return lx(k) + 65; };            /* lane centre x */
  /* message rows: [from lane, to lane, y, label, dashed (= via browser redirect)] */
  var ROWS = [
    [1, 2, 146, 'authorize + challenge', true],
    [0, 2, 178, 'log in + consent', false],
    [2, 1, 210, '?code=' + CODE, true],
    [1, 2, 242, 'code + verifier', false],
    [2, 1, 274, 'access + ID token', false],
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
    id: 'oauth-oidc', title: 'OAuth 2.0 + OpenID Connect', pillar: 'Identity', file: 'login.py',
    tag: 'Log in through an <b>authorization server</b>: the app gets scoped tokens, never the password — and <b>PKCE</b> makes a stolen code useless.',
    code: oaCode,
    html: svg(
      range(4).map(function (k) { return path('oa-ll' + k, 'M ' + lc(k) + ' 120 L ' + lc(k) + ' 356', 'xsc-life'); }).join('') +
      ROWS.map(function (r, k) {
        return wire('oa-w' + k, arrowD(lc(r[0]), lc(r[1]), r[2]), { cls: (r[4] ? 'dashed ' : '') + (k === 1 ? 'xsc-amber' : k >= 4 ? 'xsc-green' : 'xsc-blue') });
      }).join('') +
      wire('oa-wx', arrowD(140, lc(2), ATK_Y), { cls: 'xsc-red' })) +
      LANE.map(function (l, k) { return box(l[0], lx(k), 56, 130, 60, l[1], l[2], k === 2 ? 'purple' : k === 0 ? 'gray' : 'blue'); }).join('') +
      range(ROWS.length).map(rowLabel).join('') +
      I('oa-atk', 10, ATK_Y - 22, '<b>attacker</b><small>stole the code</small>', { w: 130, h: 46, cls: 'xsc-box red hidden' }) +
      I('oa-lx', 168, ATK_Y - 21, 'code, no verifier', { w: 140, cls: 'xsc-lbl red hidden' }) +
      I('oa-rej', lc(2) + 10, ATK_Y - 13, '✗ invalid_grant', { w: 124, cls: 'xsc-tag red hidden' }) +
      I('oa-ok', lc(3) - 68, 124, '✓ 200 · scope ok', { w: 136, cls: 'xsc-tag green hidden' }) +
      I('oa-pk', 556, 56, '<div class="hd">PKCE · inside the app</div>' +
        kv('oa-pk-v', 'verifier', VERIFIER, 'xsc-secret') + kv('oa-pk-c', 'challenge', CHALLENGE) + kv('oa-pk-k', 'check', '–'), { w: 232, cls: 'card blue hidden' }) +
      I('oa-cs', 556, 194, '<div class="hd">auth.example.com</div>' +
        '<div class="row xsc-tight"><span class="chip blue xsc-chip">openid</span><span class="chip blue xsc-chip">profile</span><span class="chip amber xsc-chip">orders:read</span></div>' +
        '<div class="xsc-note xsc-good">your password stays here</div>', { w: 232, cls: 'card purple hidden' }) +
      I('oa-tk', 556, 194, '<div class="hd">tokens · held by the app</div>' +
        kv('oa-tk-a', 'access', 'orders:read') + kv('oa-tk-e', 'expires', '10 min') + kv('oa-tk-i', 'id_token', 'who logged in'), { w: 232, cls: 'card green hidden' }) +
      I('oa-leg', 556, 362, '- - -  via browser redirect', { w: 232, cls: 'label hidden' }) +
      moral(394, 'The app gets scoped tokens, never the password — PKCE binds the code to the app'),
    steps: [
      { line: oaL('verifier = ', 'digest = ', 'verifier.encode', 'challenge = ', 'digest).rstrip'), say: 'The app creates a random <b>code_verifier</b> and keeps it; only its SHA-256 hash, the <b>code_challenge</b>, will travel.', run: function (a) {
        a.show('oa-pk'); a.add('oa-pk', 'glow');
      }, wait: 2600 },
      { line: oaL('# 1)', 'url = AUTH', '"scope"', '"code_challenge"', '"code_challenge_method"'), say: 'The browser is redirected to <b>auth.example.com</b> with the client id, the requested <b>scopes</b> and the challenge.', run: function (a) {
        a.rm('oa-pk', 'glow'); a.draw('oa-w0'); a.show('oa-l0 oa-leg');
        a.send('oa-app', 'oa-as', 'challenge', 'xsc-pk');
      }, wait: 2700 },
      { line: oaL('# 2)'), say: 'The user types the password <b>only</b> at the auth server and approves the scopes the app asked for.', run: function (a) {
        a.draw('oa-w1'); a.show('oa-l1 oa-cs'); a.add('oa-as', 'glow');
        a.send([lc(0), 178], [lc(2), 178], 'password', 'xsc-amb');
        a.later(600, function () { a.add('oa-cs', 'glow'); });
      }, wait: 3000 },
      { line: oaL('# 3)', '(check state'), say: 'It redirects back with a short-lived, single-use <b>authorization code</b> — not a token.', run: function (a) {
        a.rm('oa-as oa-cs', 'glow'); a.draw('oa-w2'); a.show('oa-l2');
        a.send('oa-as', 'oa-app', 'code', 'xsc-pk');
      }, wait: 2600 },
      { line: oaL('# 4)', 'tok = requests.post', '"code": code', '"code_verifier"'), say: 'On the back channel the app sends the code <b>plus the verifier</b>; the server checks SHA-256(verifier) = challenge.', run: function (a) {
        a.draw('oa-w3'); a.show('oa-l3');
        a.send('oa-app', 'oa-as', 'code + verifier', 'xsc-pk');
        a.later(700, function () { a.set('oa-pk-k-v', 'S256(v) = c ✓'); tone(a, 'oa-pk-k', 'green'); a.add('oa-pk', 'glow'); });
      }, wait: 2900 },
      { line: oaL(').json()', '# validate id_token'), say: 'It returns an <b>access token</b> (scoped, short-lived) and an OIDC <b>ID token</b> saying who logged in.', run: function (a) {
        a.rm('oa-pk', 'glow'); a.draw('oa-w4'); a.show('oa-l4');
        a.hide('oa-cs'); a.show('oa-tk'); a.add('oa-tk', 'glow');
        a.send('oa-as', 'oa-app', 'tokens', 'ok');
      }, wait: 2900 },
      { line: oaL('# 5)', 'r = requests.get', 'api.example.com/orders', 'headers=', '"Bearer "'), say: 'The app calls the API with <code>Bearer</code> access token; the API checks signature, expiry and the <b>orders:read</b> scope.', run: function (a) {
        a.rm('oa-tk', 'glow'); a.draw('oa-w5'); a.show('oa-l5');
        a.send('oa-app', 'oa-api', 'Bearer …', 'ok');
        a.later(700, function () { a.show('oa-ok'); a.add('oa-api', 'glow'); });
      }, wait: 2800 },
      { line: oaL('"code_verifier"', '"code_challenge"'), say: 'An attacker who intercepts the code can’t redeem it without the verifier: <b>invalid_grant</b>.', run: function (a) {
        a.rm('oa-api', 'glow'); a.show('oa-atk oa-lx'); a.draw('oa-wx');
        a.send('oa-atk', [lc(2), ATK_Y], 'code', 'bad');
        a.later(700, function () { a.show('oa-rej'); a.flash('oa-rej', 'shake'); });
      }, wait: 3000 },
      { say: 'Password only at the auth server, least-privilege scopes, and PKCE so the code is useless if stolen.', run: function (a) {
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
      kv(id + '-s', 'subject', f[0]) + kv(id + '-i', 'issuer', f[1]) + kv(id + '-k', 'key', f[2]) + kv(id + '-e', 'valid to', f[3]),
      { w: 240, cls: 'card ' + cls + ' hidden' });
  };
  var CHECKS = ['chain signatures', 'name = www.example.com', 'within validity dates', 'not revoked (OCSP/CRL)'];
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
    id: 'pki-signatures', title: 'Digital Signatures & Certificates', pillar: 'PKI', file: 'sign.py',
    tag: 'Sign with a <b>private key</b>, verify with the <b>public key</b> — and trust that key because a <b>CA chain</b> vouches for it.',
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
      I('pk-rs', 12, 54, '<span class="region-l">signer · Alice</span>', { w: 372, h: 290, cls: 'region hidden' }) +
      I('pk-rv', 420, 54, '<span class="region-l">verifier · anyone</span>', { w: 368, h: 290, cls: 'region hidden' }) +
      I('pk-m', 28, 84, '<div class="hd">message</div><div class="xsc-msg">Pay Bob $100</div>', { w: 162, cls: 'card blue hidden' }) +
      I('pk-h', 210, 84, '<div class="hd">SHA-256</div><div class="xsc-hex" id="pk-h-v">' + H100 + '</div>', { w: 160, cls: 'card gray hidden' }) +
      box('pk-k', 28, 196, 162, 60, 'private key', 'kept secret', 'amber hidden') +
      box('pk-g', 210, 196, 160, 60, 'sign', 'ECDSA P-256', 'amber hidden') +
      I('pk-sig', 210, 282, 'signature · ~71 B', { w: 160, cls: 'xsc-tag amber hidden' }) +
      I('pk-r', 436, 84, '<div class="hd">received</div><div class="xsc-msg" id="pk-r-v">Pay Bob $100</div>', { w: 162, cls: 'card blue hidden' }) +
      I('pk-vh', 618, 84, '<div class="hd">SHA-256</div><div class="xsc-hex" id="pk-vh-v">' + H100 + '</div>', { w: 160, cls: 'card gray hidden' }) +
      box('pk-vk', 436, 196, 162, 60, 'public key', 'shared openly', 'green hidden') +
      box('pk-vg', 618, 196, 160, 60, 'verify', 'sig + hash', 'gray hidden') +
      I('pk-res', 618, 282, '–', { w: 160, cls: 'xsc-tag gray hidden' }) +
      /* --- part 2: certificate chain --- */
      cert('pk-leaf', 16, 'leaf · server cert', ['www.example.com', 'Example CA 1', 'EC P-256', '2027-01-15'], 'blue') +
      cert('pk-int', 280, 'intermediate CA', ['Example CA 1', 'Example Root', 'EC P-384', '2031-06-30'], 'purple') +
      cert('pk-root', 544, 'root CA · self-signed', ['Example Root', 'Example Root', 'EC P-384', '2040-12-31'], 'amber') +
      I('pk-ts', 544, 250, '<div class="hd">trust store · OS / browser</div>' +
        '<div class="row"><span class="chip green xsc-chip" id="pk-ts-r">Example Root</span><span class="chip xsc-chip">+ ~150 roots</span></div>', { w: 240, cls: 'card green hidden' }) +
      I('pk-ck', 16, 250, '<div class="hd">the client also checks</div><div class="xsc-grid2">' +
        CHECKS.map(function (c, k) { return '<span class="xsc-chk" id="pk-c' + k + 'x">' + c + '</span>'; }).join('') + '</div>', { w: 504, cls: 'card gray hidden' }) +
      moral(394, 'Private key signs, public key verifies — the CA chain says whose key it is'),
    steps: [
      { line: pkL('msg = ', 'sig = priv.sign'), say: 'Signing starts by hashing the message: SHA-256 gives a fixed 32-byte <b>digest</b>.', run: function (a) {
        a.show('pk-rs pk-m pk-h'); a.draw('pk-w1');
        a.send('pk-m', 'pk-h', 'bytes', 'xsc-pk');
      }, wait: 2400 },
      { line: pkL('# signer', 'priv = ec.generate', 'ec.SECP256R1', 'sig = priv.sign', 'msg, ec.ECDSA'), say: 'The digest is signed with Alice’s <b>private key</b>, which never leaves her machine.', run: function (a) {
        a.show('pk-k pk-g'); a.draw('pk-w2 pk-w3'); a.add('pk-k', 'glow');
        a.later(600, function () { a.draw('pk-w4'); a.show('pk-sig'); a.rm('pk-k', 'glow'); });
      }, wait: 2700 },
      { line: pkL('# verifier', 'pub = priv.public_key'), say: 'The message and signature travel together; anyone can check them with the <b>public key</b>.', run: function (a) {
        a.show('pk-rv'); a.send('pk-sig', 'pk-r', 'msg + sig', 'xsc-pk');
        a.later(650, function () { a.show('pk-r pk-vk'); a.add('pk-vk', 'glow'); });
      }, wait: 2600 },
      { line: pkL('pub.verify(sig, msg', 'ec.ECDSA(hashes.SHA256()))', 'print("valid")'), say: 'The verifier re-hashes the message and checks the signature against it: <b>valid</b>.', run: function (a) {
        a.rm('pk-vk', 'glow'); a.show('pk-vh pk-vg'); a.draw('pk-w5 pk-w6 pk-w7');
        a.later(600, function () { a.draw('pk-w8'); a.show('pk-res'); a.set('pk-res', '✓ valid'); tone(a, 'pk-res pk-vg', 'green'); });
      }, wait: 2700 },
      { line: pkL('# change one', 'pub.verify(sig, b"Pay Bob $900"', '# -> raises'), say: 'Change $100 to $900 and the digest changes completely, so verification fails: <b>InvalidSignature</b>.', run: function (a) {
        a.set('pk-r-v', 'Pay Bob $900'); tone(a, 'pk-r', 'red'); a.flash('pk-r', 'shake');
        a.set('pk-vh-v', H900); tone(a, 'pk-vh', 'red');
        a.later(600, function () { a.set('pk-res', '✗ InvalidSignature'); tone(a, 'pk-res pk-vg', 'red'); });
      }, wait: 3000 },
      { line: pkL('# certificate', '# signed by', 'cert.subject', 'cert.public_key'), say: 'But whose public key is it? A <b>certificate</b> binds www.example.com to a key, signed by a CA.', run: function (a) {
        a.hide(p1Ids); a.rm(p1Wires, 'drawn');
        a.show('pk-leaf'); a.add('pk-leaf-s pk-leaf-k', 'xsc-pick');
      }, wait: 2800 },
      { line: pkL('cert.issuer', 'verify_directly_issued_by'), say: 'Follow the issuers: leaf → intermediate → a <b>root</b> already in the trust store.', run: function (a) {
        a.rm('pk-leaf-s pk-leaf-k', 'xsc-pick');
        a.show('pk-int'); a.draw('pk-c1'); a.add('pk-leaf-i', 'xsc-pick');
        a.later(600, function () { a.show('pk-root pk-ts'); a.draw('pk-c2 pk-c3'); a.add('pk-int-i', 'xsc-pick'); a.add('pk-root', 'glow'); a.flash('pk-ts-r', 'pulse'); });
      }, wait: 3000 },
      { line: pkL('not_valid_after_utc', '# full chain', '# library'), say: 'The client also checks the name, the <b>expiry</b> and <b>revocation</b> before it trusts the key.', run: function (a) {
        a.rm('pk-root', 'glow'); a.show('pk-ck'); a.add('pk-leaf-e', 'xsc-pick');
        range(CHECKS.length).forEach(function (k) { a.later(k * 280, function () { a.add('pk-c' + k + 'x', 'xsc-ok'); }); });
      }, wait: 3000 },
      { say: 'Signatures prove integrity and origin; the chain of trust proves whose key signed.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= A3. Zero Trust & Defense in Depth ======================= */
  var SRV = [['zt-s0', 'HR database'], ['zt-s1', 'payroll app'], ['zt-s2', 'file share'], ['zt-s3', 'source repo']];
  var sy = function (k) { return 70 + 72 * k; };           /* server y (h 54) */
  var SX = 614;
  var ztIds = 'zt-net zt-fw zt-atk zt-lap zt-pol ' + SRV.map(function (s) { return s[0]; }).join(' ') + ' zt-x0 zt-x1';
  var ztWires = 'zt-ph zt-m0 zt-m1 zt-m2 zt-m3 zt-pa zt-pb zt-pc';
  /* defense in depth: layers and the threat each one stops */
  var LAY = ['WAF', 'AuthN + MFA', 'AuthZ', 'Encryption', 'Logging'];
  var colX = function (k) { return 214 + 116 * k; };        /* layer column x (w 104) */
  var THR = [['SQLi payload', '✗ blocked'], ['stolen password', '✗ no MFA'], ['other user’s record', '✗ 403'], ['stolen backup', 'ciphertext'], ['bulk export', '! alert']];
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
    id: 'zero-trust', title: 'Zero Trust & Defense in Depth', pillar: 'Architecture', file: 'policy.py',
    tag: 'Don’t trust the network: <b>verify every request</b> — and stack independent layers so one failure isn’t a breach.',
    code: ztCode,
    html: svg(
      wire('zt-ph', 'M 128 214 L 174 214', { cls: 'xsc-red' }) +
      SRV.map(function (s, k) { return wire('zt-m' + k, 'M 318 214 C 470 214, 470 ' + (sy(k) + 27) + ', ' + (SX - 4) + ' ' + (sy(k) + 27), { cls: 'xsc-red' }); }).join('') +
      wire('zt-pa', 'M 318 214 L 356 214') +
      wire('zt-pb', 'M 582 176 C 598 176, 596 ' + (sy(1) + 27) + ', ' + (SX - 4) + ' ' + (sy(1) + 27), { cls: 'xsc-green' }) +
      wire('zt-pc', 'M 582 176 C 598 176, 596 ' + (sy(0) + 27) + ', ' + (SX - 4) + ' ' + (sy(0) + 27), { cls: 'xsc-red' }) +
      THR.map(function (t, k) { return wire('zt-r' + k, 'M 194 ' + (ry(k) + 16) + ' L ' + (colX(k) + 8) + ' ' + (ry(k) + 16), { marker: 'none', cls: 'xsc-red xsc-track' }); }).join('')) +
      I('zt-net', 150, 54, '<span class="region-l" id="zt-net-l">corporate network · inside = trusted</span>', { w: 638, h: 306, cls: 'region xsc-moat hidden' }) +
      I('zt-fw', 112, 120, 'firewall', { w: 76, cls: 'xsc-tag amber hidden' }) +
      box('zt-atk', 16, 186, 112, 56, 'attacker', 'outside', 'red hidden') +
      box('zt-lap', 176, 186, 142, 56, 'laptop', 'alice', 'blue hidden') +
      SRV.map(function (s, k) { return box(s[0], SX, sy(k), 164, 54, s[1], 'trusts the LAN', 'gray hidden'); }).join('') +
      I('zt-pol', 358, 112, '<div class="hd">policy engine</div>' +
        kv('zt-p-i', 'identity', '–') + kv('zt-p-d', 'device', '–') + kv('zt-p-a', 'access', '–') + kv('zt-p-r', 'decision', '–'), { w: 224, cls: 'card purple hidden' }) +
      I('zt-x0', 592, sy(0) + 12, '✗', { w: 22, cls: 'xsc-x hidden' }) +
      I('zt-x1', 300, 300, '✗ no lateral path between segments', { w: 280, cls: 'xsc-tag red hidden' }) +
      /* defense in depth */
      LAY.map(function (l, k) { return I('zt-c' + k, colX(k), 58, '<div class="xsc-colh">' + l + '</div>', { w: 104, h: 288, cls: 'xsc-col hidden' }); }).join('') +
      THR.map(function (t, k) {
        return I('zt-t' + k, 16, ry(k), t[0], { w: 176, cls: 'xsc-threat red hidden' }) +
          I('zt-b' + k, colX(k) + 6, ry(k) + 2, t[1], { w: 92, cls: 'xsc-tag ' + (k === 3 ? 'blue' : k === 4 ? 'amber' : 'red') + ' hidden' });
      }).join('') +
      moral(394, 'Never trust, always verify — and layer defenses so no single failure is a breach'),
    steps: [
      { line: ztL('# castle', 'def old_check', 'req.src_ip'), say: 'Castle-and-moat: a firewall guards the edge, and anything <b>inside</b> the network is trusted.', run: function (a) {
        a.show('zt-net zt-fw zt-atk zt-lap ' + SRV.map(function (s) { return s[0]; }).join(' '));
        a.add('zt-net', 'glow');
      }, wait: 2600 },
      { line: ztL('req.src_ip'), say: 'A phishing email walks past the firewall, and the laptop is <b>compromised</b> — but it is still “inside”.', run: function (a) {
        a.rm('zt-net', 'glow'); a.draw('zt-ph');
        a.send('zt-atk', 'zt-lap', 'phish', 'bad');
        a.later(700, function () { tone(a, 'zt-lap', 'red'); a.text('zt-lap-s', 'compromised'); a.flash('zt-lap', 'shake'); });
      }, wait: 2700 },
      { line: ztL('req.src_ip'), say: 'Because the LAN is trusted, the attacker <b>moves laterally</b> to every server.', run: function (a) {
        SRV.forEach(function (s, k) {
          a.later(k * 250, function () { a.draw('zt-m' + k); tone(a, s[0], 'red'); a.text(s[0] + '-s', 'reached ✗'); });
        });
      }, wait: 3000 },
      { line: ztL('# zero trust', 'def authorize', 'rule = POLICY', 'if rule is None', 'deny("no route")'), say: '<b>Zero trust</b>: no trusted network — every app is its own segment behind a policy check.', run: function (a) {
        a.rm(ztWires, 'drawn'); a.hide('zt-fw zt-atk');
        a.rm('zt-net', 'xsc-moat'); a.text('zt-net-l', 'no trusted network · verify every request');
        tone(a, 'zt-lap', 'blue'); a.text('zt-lap-s', 'alice');
        SRV.forEach(function (s) { tone(a, s[0], 'gray'); a.add(s[0], 'xsc-seg'); a.text(s[0] + '-s', 'own segment'); });
        a.show('zt-pol');
      }, wait: 2900 },
      { line: ztL('user = verify_token', 'if rule["mfa"]', 'dev = posture', 'if rule["group"]', 'audit_log', 'return allow'), say: 'Alice’s request is checked for identity + MFA, a healthy device and <b>least privilege</b>: payroll only.', run: function (a) {
        a.draw('zt-pa'); a.send('zt-lap', 'zt-pol', 'GET payroll', 'xsc-pk');
        a.later(500, function () { a.set('zt-p-i-v', 'alice + MFA ✓'); tone(a, 'zt-p-i', 'green'); });
        a.later(800, function () { a.set('zt-p-d-v', 'compliant ✓'); tone(a, 'zt-p-d', 'green'); });
        a.later(1100, function () { a.set('zt-p-a-v', 'payroll only'); tone(a, 'zt-p-a', 'green'); });
        a.later(1400, function () { a.set('zt-p-r-v', 'ALLOW · 5 min'); tone(a, 'zt-p-r', 'green'); a.draw('zt-pb'); tone(a, 'zt-s1', 'green'); a.text('zt-s1-s', 'allowed ✓'); });
      }, wait: 3200 },
      { line: ztL('dev = posture', 'if dev != rule', 'deny("device unhealthy")', 'deny("least privilege")'), say: 'From a compromised laptop, a request for HR data fails the device and access checks: <b>denied</b>, no lateral movement.', run: function (a) {
        tone(a, 'zt-lap', 'red'); a.text('zt-lap-s', 'compromised'); tone(a, 'zt-s1', 'gray'); a.text('zt-s1-s', 'own segment'); a.rm('zt-pb', 'drawn');
        a.send('zt-lap', 'zt-pol', 'GET HR db', 'bad');
        a.later(500, function () { a.set('zt-p-i-v', 'alice ✓'); tone(a, 'zt-p-i', 'green'); a.set('zt-p-d-v', 'malware ✗'); tone(a, 'zt-p-d', 'red'); });
        a.later(800, function () { a.set('zt-p-a-v', 'HR db ✗'); tone(a, 'zt-p-a', 'red'); });
        a.later(1100, function () { a.set('zt-p-r-v', 'DENY + alert'); tone(a, 'zt-p-r', 'red'); a.draw('zt-pc'); a.show('zt-x0 zt-x1'); tone(a, 'zt-s0', 'green'); a.text('zt-s0-s', 'protected'); });
      }, wait: 3400 },
      { line: ztL('# defense in depth', '# WAF', '# authN'), say: '<b>Defense in depth</b>: independent layers, each stopping a different attack.', run: function (a) {
        a.hide(ztIds); a.rm(ztWires, 'drawn');
        a.show(dIds);
        runThreat(a, 0); runThreat(a, 1);
      }, wait: 3000 },
      { line: ztL('# authZ', '# encryption', '# logging'), say: 'AuthZ blocks other users’ data, encryption leaves stolen backups unreadable, logging <b>detects</b> what slips through.', run: function (a) {
        runThreat(a, 2);
        a.later(400, function () { runThreat(a, 3); });
        a.later(800, function () { runThreat(a, 4); });
      }, wait: 3400 },
      { say: 'Verify every request explicitly, grant least privilege, and assume any one layer can fail.', run: function (a) {
        a.show('moral');
      }, wait: 3600 }
    ]
  });

  window.LL_ADVANCED = S;
})();
